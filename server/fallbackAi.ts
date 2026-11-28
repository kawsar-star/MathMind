import { MATH_GLOSSARY_TERMS, GlossaryTermEntry } from '../src/data/mathGlossaryTerms.ts';
import {
  evaluateNumericExpression,
  normalizeBengaliDigits,
  solveMathProblemDeterministic,
  toBnDigits,
  verifyMathAnswer,
} from './mathEngine.ts';

type Lang = 'en' | 'bn';

const DOMAIN_BN_MAP: Record<string, string> = {
  'Number Sense': 'সংখ্যাবোধ',
  'Number Operations': 'সংখ্যার প্রক্রিয়া',
  'Fractions, Decimals and Percentages': 'ভগ্নাংশ, দশমিক ও শতকরা',
  'Algebraic Thinking': 'বীজগাণিতিক চিন্তা',
  Geometry: 'জ্যামিতি',
  Measurement: 'পরিমাপ',
  'Ratio and Proportion': 'অনুপাত ও সমানুপাত',
  'Data Handling and Statistics': 'উপাত্ত ও পরিসংখ্যান',
  Probability: 'সম্ভাবনা',
  'Mathematical Reasoning': 'গাণিতিক যুক্তি',
  'Pattern Recognition': 'প্যাটার্ন ও ধারা',
  'Spatial and Visual Reasoning': 'স্থানিক ও দৃশ্যমান যুক্তি',
};

function domName(domain: string, lang: Lang): string {
  return lang === 'bn' ? DOMAIN_BN_MAP[domain] || domain : domain;
}

function pickLabTool(domain: string): string {
  if (domain.includes('Fraction') || domain.includes('Ratio')) return 'fraction-lab';
  if (domain.includes('Algebra') || domain.includes('Pattern')) return 'algebra-balance';
  if (domain.includes('Geometry') || domain.includes('Measurement') || domain.includes('Spatial')) {
    return 'geometry-board';
  }
  if (domain.includes('Coordinate')) return 'coordinate-plane';
  if (domain.includes('Probability') || domain.includes('Data')) return 'probability-sim';
  return 'number-line';
}

// =========================================================================
// 1. Assessment Error Diagnostician Fallback
// =========================================================================
export function buildDeterministicDiagnosis(params: {
  age: number;
  grade: string;
  curriculum: string;
  language: Lang;
  domainScores: any[];
  responses: any[];
}) {
  const { age, grade, curriculum, language, domainScores, responses } = params;
  const isBn = language === 'bn';

  const total = responses.length;
  const incorrect = responses.filter((r) => !r.isCorrect);
  const correctCount = total - incorrect.length;
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const avgTime =
    total > 0
      ? Math.round(
          responses.reduce((acc, r) => acc + (Number(r.timeSpentSec) || 15), 0) / total
        )
      : 0;

  const normalizedDomains = domainScores
    .map((d) => ({
      domain: String(d?.domain || d?.domainTitle || d?.name || '').trim(),
      score: Number(d?.score ?? d?.accuracy ?? 0),
    }))
    .filter((d) => d.domain.length > 0);
  const sortedDomains = [...normalizedDomains].sort((a, b) => a.score - b.score);
  const weakDomains = sortedDomains.filter((d) => d.score < 70).map((d) => d.domain);
  const strongDomains = sortedDomains
    .filter((d) => d.score >= 75)
    .reverse()
    .map((d) => d.domain);

  // Group errors by domain (strictly from observed responses)
  const errorsByDomain = new Map<string, any[]>();
  for (const r of incorrect) {
    const arr = errorsByDomain.get(r.domain) || [];
    arr.push(r);
    errorsByDomain.set(r.domain, arr);
  }

  const errorFindings = Array.from(errorsByDomain.entries())
    .slice(0, 6)
    .map(([domain, errs]) => {
      const sample = errs[0];
      const errCount = errs.length;
      const confidence: 'low' | 'medium' | 'high' =
        errCount < 3 ? 'low' : errCount < 5 ? 'medium' : 'high';

      // Pick strictly from the 8 allowed categories
      let category = 'Conceptual misconception';
      const subVal = evaluateNumericExpression(String(sample.studentAnswer || ''));
      const expVal = evaluateNumericExpression(String(sample.correctAnswer || ''));
      if ((Number(sample.timeSpentSec) || 15) <= 5) {
        category = 'Careless error';
      } else if (subVal !== null && expVal !== null && Math.abs(Math.abs(subVal) - Math.abs(expVal)) < 1e-6) {
        category = 'Procedural error';
      } else if (subVal !== null && expVal !== null && Math.abs(subVal - expVal) <= 3) {
        category = 'Calculation mistake';
      } else if (domain.includes('Operation') || domain.includes('Fraction')) {
        category = 'Incorrect mathematical operation';
      } else if (domain.includes('Reasoning') || domain.includes('Pattern')) {
        category = 'Logical reasoning error';
      } else if (errCount >= 3) {
        category = 'Missing prerequisite knowledge';
      }

      const evidence = isBn
        ? `প্রশ্ন "${String(sample.prompt || '').slice(0, 90)}..."-এ প্রদত্ত উত্তর "${sample.studentAnswer}" (সঠিক উত্তর: "${sample.correctAnswer}")।`
        : `Item "${String(sample.prompt || '').slice(0, 90)}..." answered "${sample.studentAnswer}" (expected "${sample.correctAnswer}").`;

      const explanation =
        confidence === 'low'
          ? isBn
            ? `${domName(domain, 'bn')} অধ্যায়ে ${toBnDigits(errCount)}টি ভুল পাওয়া গেছে (< ৩টি), তাই গভীর ধারণাগত ঘাটতি নিশ্চিত করতে আরও অনুশীলন যাচাই প্রয়োজন (নিম্ন নিশ্চয়তা)।`
            : `Observed ${errCount} incorrect item(s) in ${domain} (< 3 errors), so confidence is low; additional diagnostic items are recommended before concluding a deep misconception.`
          : isBn
          ? `${domName(domain, 'bn')} অধ্যায়ে একাধিক প্রশ্নে (${toBnDigits(errCount)}টি) ধারাবাহিক ভুল লক্ষ্য করা গেছে। মৌলিক নিয়ম পুনরালোচনা ও ধাপে ধাপে অনুশীলন সহায়ক হবে।`
          : `Observed ${errCount} errors in ${domain} around ${sample.subskill || 'core concepts'}. Reviewing prerequisite steps and solving worked examples will strengthen accuracy.`;

      return {
        category,
        domain,
        subskill: sample.subskill || 'Core Concepts',
        confidence,
        evidence,
        explanation,
      };
    });

  const missingPrerequisites = weakDomains.slice(0, 3).map((d) =>
    isBn
      ? `${domName(d, 'bn')}-এর মৌলিক ধাপ ও সংখ্যাগত ধারণা`
      : `Foundational concepts and step fluency in ${d}`
  );

  const recommendedObjectives = (weakDomains.length ? weakDomains : sortedDomains.slice(0, 2).map((d) => d.domain))
    .slice(0, 4)
    .map((d) =>
      isBn
        ? `${domName(d, 'bn')} অধ্যায়ে সহজ থেকে মধ্যম স্তরের ১০টি প্রশ্ন অনুশীলন ও ম্যাথ ল্যাব যাচাই`
        : `Complete 10 Easy-to-Medium targeted questions and an interactive Math Lab check in ${d}`
    );

  const executiveSummary = isBn
    ? `${grade} (${curriculum}, বয়স ${toBnDigits(age)} বছর)-এর ${toBnDigits(total)}টি প্রশ্নের মূল্যায়নে ${toBnDigits(correctCount)}টি সঠিক উত্তরসহ নির্ভুলতা ${toBnDigits(accuracy)}%। ${
        weakDomains.length > 0
          ? `অগ্রাধিকার ভিত্তিতে অনুশীলন প্রয়োজন: ${weakDomains.slice(0, 3).map((d) => domName(d, 'bn')).join(', ')}।`
          : 'সব অধ্যায়েই ভিত্তি ভালো, এখন চ্যালেঞ্জিং প্রশ্নে অনুশীলন চালিয়ে যাওয়া যায়।'
      }`
    : `Observed curriculum performance for ${grade} (Age ${age}, ${curriculum}): ${correctCount}/${total} correct (${accuracy}% accuracy). ${
        weakDomains.length > 0
          ? `Priority focus areas identified: ${weakDomains.slice(0, 3).join(', ')}.`
          : 'Solid foundational mastery observed across evaluated domains; ready for enrichment challenges.'
      }`;

  const speedAccuracyObservation = isBn
    ? `প্রতি প্রশ্নে গড় সময় ${toBnDigits(avgTime)} সেকেন্ড। ${
        avgTime < 8
          ? 'উত্তর দেওয়ার গতি খুব দ্রুত — প্রশ্ন ভালোভাবে পড়ে যাচাই করলে অসতর্ক ভুল কমবে।'
          : avgTime > 35
          ? 'চিন্তা করে উত্তর দেওয়ার প্রবণতা ভালো; নিয়মিত অনুশীলনে গতি আরও সাবলীল হবে।'
          : 'গতি ও মনোযোগের ভারসাম্য চমৎকার রয়েছে।'
      }`
    : `Average response fluency is ${avgTime}s per item. ${
        avgTime < 8
          ? 'Responses are very rapid — pausing to double-check steps will cut careless slips.'
          : avgTime > 35
          ? 'Careful deliberation observed; guided repetition will build calculation fluency.'
          : 'Healthy balance between response fluency and careful checking.'
      }`;

  const consistencyAssessment = isBn
    ? weakDomains.length === 0
      ? 'সকল অধ্যায়েই পারদর্শিতা ধারাবাহিকভাবে ভালো।'
      : strongDomains.length > 0
      ? `${strongDomains.slice(0, 2).map((d) => domName(d, 'bn')).join(', ')} অধ্যায়ে শক্তিশালী দখল রয়েছে, তবে ${weakDomains.slice(0, 2).map((d) => domName(d, 'bn')).join(', ')} অধ্যায়ে অতিরিক্ত চর্চা প্রয়োজন।`
      : 'বেশিরভাগ অধ্যায়েই ধাপে ধাপে মৌলিক অনুশীলন জোরদার করা প্রয়োজন।'
    : weakDomains.length === 0
    ? 'Performance is consistently strong across all assessed curriculum domains.'
    : strongDomains.length > 0
    ? `Strong consistency in ${strongDomains.slice(0, 2).join(', ')}, paired with targeted improvement opportunities in ${weakDomains.slice(0, 2).join(', ')}.`
    : 'Focusing on foundational concepts across core domains will raise overall consistency.';

  const nextAssessmentRecommendation = isBn
    ? 'দুর্বল অধ্যায়গুলোতে ২ সপ্তাহ নির্দেশিত অনুশীলনের পর পুনরায় ১০–১৫ প্রশ্নের অধ্যায়-ভিত্তিক যাচাই দিন।'
    : 'Complete 2 weeks of targeted remedial practice and Math Lab modeling, then take a focused diagnostic recheck.';

  return {
    executiveSummary,
    strongDomains,
    weakDomains,
    missingPrerequisites,
    speedAccuracyObservation,
    consistencyAssessment,
    errorFindings,
    recommendedObjectives,
    suggestedDurationWeeks: weakDomains.length >= 3 ? 3 : 2,
    nextAssessmentRecommendation,
  };
}

// =========================================================================
// 2. Personalized Remedial Plan Fallback
// =========================================================================
export function buildDeterministicRemedialPlan(params: {
  age: number;
  grade: string;
  overallScore: number;
  domainScores: any[];
  weakDomains: string[];
  language: Lang;
}) {
  const { overallScore, domainScores, weakDomains, language } = params;
  const isBn = language === 'bn';

  const interventionLevel =
    overallScore < 55
      ? ('Level A: Foundational Support' as const)
      : overallScore < 80
      ? ('Level B: Conceptual Reinforcement' as const)
      : ('Level C: Advanced Development' as const);

  const candidateDomains = (
    weakDomains.length > 0
      ? weakDomains.filter(Boolean)
      : [...domainScores]
          .map((d) => ({
            domain: String(d?.domain || d?.domainTitle || d?.name || '').trim(),
            score: Number(d?.score ?? d?.accuracy ?? 0),
          }))
          .filter((d) => d.domain.length > 0)
          .sort((a, b) => a.score - b.score)
          .map((d) => d.domain)
  ).slice(0, 5);

  const finalDomains =
    candidateDomains.length > 0
      ? candidateDomains
      : ['Number Sense', 'Number Operations', 'Fractions, Decimals and Percentages'];

  const objectives = finalDomains.map((dom, idx) => {
    const scoreInfo = domainScores.find(
      (d) => (d?.domain || d?.domainTitle || d?.name) === dom
    );
    const sub = scoreInfo?.weakSubskills?.[0] || 'Core Foundations';
    return {
      id: `obj_${idx + 1}`,
      order: idx + 1,
      domain: dom,
      subskill: sub,
      title: isBn
        ? `${domName(dom, 'bn')} — ধাপে ধাপে অনুশীলন`
        : `${dom} — Guided Mastery Step`,
      prerequisite: isBn ? 'প্রাথমিক সংখ্যা ও মৌলিক ধারণা' : 'Foundational Number & Operation Sense',
      level: interventionLevel,
      explanation: isBn
        ? `${domName(dom, 'bn')} অধ্যায়ের মূল সূত্র ও ধারণাগুলো ছোট ছোট উদাহরণের মাধ্যমে আয়ত্ত করুন এবং ভুলের কারণগুলো সমাধান করুন।`
        : `Strengthen core conceptual understanding in ${dom} (${sub}) using visual models and step-by-step verification.`,
      everydayExample: isBn
        ? 'দৈনন্দিন কেনাকাটা, সময় ও দূরত্ব মাপা এবং সমান ভাগে বণ্টনের হিসাব।'
        : 'Applying numbers, proportions, and shapes in everyday shopping, measuring, and sharing tasks.',
      workedExample: isBn
        ? 'সমস্যাটিকে ছোট অংশে ভাগ করে প্রতিটি ধাপের মান যাচাই করুন এবং ম্যাথ ল্যাবে হাতে-কলমে দেখুন।'
        : 'Break the problem into smaller sub-steps, check units, and verify visually inside the interactive Math Lab.',
      recommendedLabTool: pickLabTool(dom),
      targetMasteryPercent: overallScore < 55 ? 75 : 85,
      estimatedMinutes: 15,
    };
  });

  return {
    interventionLevel,
    rationale: isBn
      ? `সামগ্রিক স্কোর ${toBnDigits(overallScore)}%-এর ওপর ভিত্তি করে দুর্বল অধ্যায়গুলো অগ্রাধিকার অনুযায়ী সাজানো হয়েছে।`
      : `Sequenced from prerequisite gaps upward based on your ${overallScore}% observed assessment performance.`,
    objectives,
  };
}

// =========================================================================
// 3. AI Math Tutor Fallback (3 modes: teach_me, give_hint, check_solution)
// =========================================================================
export function buildDeterministicTutorReply(params: {
  mode: string;
  message: string;
  context: {
    age?: number;
    grade?: string;
    competency?: string;
    curriculum?: string;
    language?: Lang;
  };
}) {
  const { mode, message, context } = params;
  const isBn = context.language === 'bn';
  const trimmed = message.trim();

  // Check if message contains step chain (e.g. "3x + 5 = 20 -> 3x = 25 -> x = 25/3")
  if (mode === 'check_solution' || trimmed.includes('->') || trimmed.includes('=>')) {
    const chain = trimmed
      .replace(/^.*?(?:steps?|work|সমাধান)\s*[:ঃ-]?\s*/i, '')
      .split(/->|=>|\n/)
      .map((s) => s.replace(/[.।]+$/, '').trim())
      .filter((s) => s.includes('='));

    if (chain.length >= 2) {
      const firstEq = solveMathProblemDeterministic(chain[0], context.language || 'en');
      const expectedVal = firstEq.deterministicCheck?.evaluated;

      if (typeof expectedVal === 'number') {
        let firstBadIdx = -1;
        for (let i = 1; i < chain.length; i++) {
          const stepRes = solveMathProblemDeterministic(chain[i], context.language || 'en');
          const stepVal = stepRes.deterministicCheck?.evaluated;
          if (typeof stepVal === 'number' && Math.abs(stepVal - expectedVal) > 1e-4) {
            firstBadIdx = i;
            break;
          }
        }

        if (firstBadIdx === -1) {
          return {
            reply: isBn
              ? `দারুণ! তোমার সবগুলো ধাপ গাণিতিকভাবে সঠিক এবং ভারসাম্য বজায় রেখেছে। চূড়ান্ত মান ${firstEq.finalAnswer} সম্পূর্ণ নির্ভুল।`
              : `Excellent work! Every step in your derivation preserves equality and leads accurately to ${firstEq.finalAnswer}.`,
            followUpQuestion: isBn
              ? 'তুমি কি মূল সমীকরণে মানটি বসিয়ে নিজে শুদ্ধি পরীক্ষা করে দেখবে?'
              : 'Can you verify by substituting your answer back into the original equation?',
            similarPracticeProblem: '$4x - 9 = 19$',
          };
        }

        return {
          reply: isBn
            ? `খুব ভালো প্রচেষ্টা! তোমার **ধাপ ${toBnDigits(firstBadIdx + 1)}** (\`${chain[firstBadIdx]}\`)-এ চিহ্নের বা হিসাবের ভুল হয়েছে। সমীকরণের এক পাশ থেকে কোনো পদ অন্য পাশে নিলে তার চিহ্ন উল্টে যায় (+ থাকলে -, এবং - থাকলে +)।`
            : `Good effort! Your **Step ${firstBadIdx + 1}** (\`${chain[firstBadIdx]}\`) breaks equality. Remember that moving a term across the equals sign requires applying the **inverse operation** (if you had $+5$, subtract $5$ from both sides rather than adding $5$).`,
          followUpQuestion: isBn
            ? `ধাপ ${toBnDigits(firstBadIdx)} থেকে উভয় পক্ষে বিপরীত প্রক্রিয়া প্রয়োগ করলে সঠিক ধাপটি কী হবে?`
            : `Starting from \`${chain[firstBadIdx - 1]}\`, what do you get when you apply the inverse operation to both sides?`,
          detectedMistakeType: 'Procedural error',
          similarPracticeProblem: '$2x + 7 = 15$',
        };
      }
    }
  }

  // Extract inline math expression/equation if present inside natural language prompt
  const eqSnippetMatch = normalizeBengaliDigits(trimmed).match(
    /([0-9a-zA-Z()+\-*/^.\s]+=+[0-9a-zA-Z()+\-*/^.\s]+)/
  );
  const fracSumMatch = normalizeBengaliDigits(trimmed).match(
    /(\d+\/\d+\s*[+\-*/]\s*\d+\/\d+)/
  );

  // Specific conceptual guide for common denominators / fractions
  if (
    /denominator|fraction|ভগ্নাংশ|সমহর|লব|হর/i.test(trimmed) ||
    fracSumMatch
  ) {
    const expr = fracSumMatch ? fracSumMatch[1] : '1/3 + 1/4';
    const solved = solveMathProblemDeterministic(expr, context.language || 'en');
    if (mode === 'give_hint') {
      return {
        reply: isBn
          ? `**ইঙ্গিত:** দুটি ভগ্নাংশের হর ভিন্ন হলে তাদের টুকরোগুলো সমান আকারের থাকে না। আগে হরগুলোর **ল.সা.গু (LCM)** বের করে উভয় ভগ্নাংশকে সমান হরে রূপান্তর করার চেষ্টা করো!`
          : `**Hint:** Fractions with different denominators represent pieces of different sizes. Find the **Least Common Multiple (LCM)** of the denominators so every piece has the same size before adding.`,
        followUpQuestion: isBn
          ? 'হরের সংখ্যাগুলোর সবচেয়ে ছোট সাধারণ গুণিতক (LCM) কত হবে?'
          : 'What is the smallest common multiple of your two denominators?',
      };
    }

    return {
      reply: isBn
        ? `ভগ্নাংশ যোগ বা বিয়োগ করার আগে **সমহর** করা জরুরি কারণ বিভিন্ন হরের ভগ্নাংশ মানে একটি পূর্ণ বস্তুকে ভিন্ন ভিন্ন সংখ্যক সমান ভাগে ভাগ করা। যেমন: $\\frac{1}{3}$ ও $\\frac{1}{4}$ সরাসরি যোগ করা যায় না—প্রথমে উভয়কে $\\frac{4}{12}$ এবং $\\frac{3}{12}$-এ রূপান্তর করলে পাই $\\frac{7}{12}$।${
            fracSumMatch ? `\n\nআপনার প্রদত্ত রাশি \`${expr}\`-এর মান: **${solved.finalAnswer}**` : ''
          }`
        : `We need a **common denominator** because fractions with different denominators cut the whole into differently sized slices! Converting both fractions to equivalent fractions with the same denominator (using their LCM) lets us add the numerators directly — for example, $\\frac{1}{3} + \\frac{1}{4} = \\frac{4}{12} + \\frac{3}{12} = \\frac{7}{12}$.${
            fracSumMatch ? `\n\nFor \`${expr}\`, the exact value is **${solved.finalAnswer}**.` : ''
          }`,
      alternativeMethod: isBn
        ? 'ক্রস-গুণন (Cross-multiplication) বা প্রজাপতি পদ্ধতি: $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$।'
        : 'Butterfly / Cross-multiplication shortcut: $\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$, then simplify.',
      followUpQuestion: isBn
        ? 'এবার নিজে চেষ্টা করে বলো তো $\\frac{1}{2} + \\frac{1}{6}$ সমান কত?'
        : 'Quick check: what is $\\frac{1}{2} + \\frac{1}{6}$ in simplest form?',
      similarPracticeProblem: '$\\frac{2}{5} + \\frac{1}{3}$',
    };
  }

  // If message has a clear equation or arithmetic expression
  if (eqSnippetMatch) {
    const solved = solveMathProblemDeterministic(eqSnippetMatch[1], context.language || 'en');
    if (mode === 'give_hint') {
      const firstStep = solved.steps[0];
      return {
        reply: isBn
          ? `**ইঙ্গিত (উত্তর না দেখে ভাবো):** প্রথমে সমীকরণটি লক্ষ্য করো: ${firstStep?.explanation || 'উভয় পক্ষ সরল করে চলক পদগুলো এক পাশে আনো।'}`
          : `**Guiding Hint:** Look at \`${eqSnippetMatch[1].trim()}\`. ${firstStep?.explanation || 'Try expanding parentheses or isolating the variable term on one side first.'}`,
        followUpQuestion: isBn
          ? 'প্রথম ধাপটি প্রয়োগ করার পর সমীকরণের নতুন রূপটি কী দাঁড়ায়?'
          : 'What does the equation look like after applying just that first step?',
      };
    }

    const stepLines = solved.steps
      .map((s) =>
        isBn
          ? `**ধাপ ${toBnDigits(s.stepNumber)} (${s.title}):** ${s.expression} — ${s.explanation}`
          : `**Step ${s.stepNumber} (${s.title}):** ${s.expression} — ${s.explanation}`
      )
      .join('\n\n');

    return {
      reply: `${stepLines}\n\n**${isBn ? 'চূড়ান্ত ফলাফল' : 'Final Answer'}:** ${solved.finalAnswer}`,
      alternativeMethod: solved.alternativeMethod,
      followUpQuestion: isBn
        ? 'তুমি কি এই সমীকরণের প্রতিটি ধাপ বুঝতে পেরেছ? চাইলে একটি নতুন অঙ্ক দিয়ে পরীক্ষা করতে পারো!'
        : 'Does every step make sense? Try checking by substituting the value back into the original equation!',
      similarPracticeProblem: solved.similarPracticeProblem || '$5x - 8 = 17$',
    };
  }

  // Fallback Socratic guidance for conceptual/general prompts
  const directEval = evaluateNumericExpression(trimmed);
  if (directEval !== null) {
    if (mode === 'give_hint') {
      return {
        reply: isBn
          ? '**ইঙ্গিত:** BODMAS নিয়ম অনুযায়ী প্রথমে বন্ধনীর ভেতরের অংশ, এরপর গুণ/ভাগ এবং শেষে যোগ/বিয়োগ হিসাব করো।'
          : '**Hint:** Follow the order of operations (Brackets → Powers → Multiply/Divide → Add/Subtract) one piece at a time.',
        followUpQuestion: isBn
          ? 'প্রথম কোন অংশটুকুর মান বের করবে?'
          : 'Which inner operation should you evaluate first?',
      };
    }
    return {
      reply: isBn
        ? `রাশি \`${trimmed}\`-এর নির্ভুল গাণিতিক মান হলো **$${toBnDigits(directEval)}$**। নিয়ম অনুযায়ী ধাপে ধাপে বন্ধনী ও অগ্রাধিকারক্রম অনুসরণ করলে এই উত্তর পাওয়া যায়।`
        : `Evaluating \`${trimmed}\` step-by-step using the standard order of operations yields **$${directEval}$**.`,
      followUpQuestion: isBn
        ? 'অন্য কোনো গাণিতিক রাশি বা অধ্যায় নিয়ে প্রশ্ন করতে চাও?'
        : 'Would you like to break down another expression or explore a new topic?',
    };
  }

  if (mode === 'give_hint') {
    return {
      reply: isBn
        ? `**ইঙ্গিত:** "${trimmed.slice(0, 80)}" সমস্যার জন্য প্রথমে প্রশ্নে প্রদত্ত সংখ্যাগুলো ও কী বের করতে হবে তা লিখে ফেলো। অজানা মানটিকে $x$ ধরে একটি ছোট সমীকরণ সাজাও।`
        : `**Hint:** For "${trimmed.slice(0, 80)}", start by listing what quantities are given and assigning a variable ($x$) to what you want to find.`,
      followUpQuestion: isBn
        ? 'অজানা সংখ্যাটি $x$ ধরলে প্রশ্নের শর্ত অনুযায়ী সমীকরণটি কেমন হবে?'
        : 'If you let $x$ be the unknown quantity, how can you write the problem as an equation?',
    };
  }

  return {
    reply: isBn
      ? `আপনার প্রশ্ন "**${trimmed.slice(0, 100)}**" চমৎকার! গণিত শেখার সবচেয়ে কার্যকর উপায় হলো:\n\n১. **মূল ধারণা চেনা:** প্রশ্নটি কোন অধ্যায়ের (সংখ্যা, ভগ্নাংশ, বীজগণিত বা জ্যামিতি) তা নির্ধারণ করা।\n২. **উদাহরণ দিয়ে পরীক্ষা:** ছোট সংখ্যা বসিয়ে নিয়মটি কাজ করছে কি না দেখা।\n৩. **যাচাই করা:** উত্তর বের করে পুনরায় মূল প্রশ্নের শর্তের সাথে মেলানো।\n\nযেকোনো সমীকরণ (যেমন \`3x - 7 = 14\`) বা গাণিতিক রাশি লিখলে আমি সাথে সাথে ধাপে ধাপে ব্যাখ্যা করে দেব!`
      : `Great question on **"${trimmed.slice(0, 100)}"**! To master this concept for ${context.grade || 'your grade'}:\n\n1. **Identify the Core Principle:** Spot which mathematical relationship applies (operations, fractions, algebraic balance, or geometry).\n2. **Test with Simple Numbers:** Try small friendly values to see why the rule holds.\n3. **Verify:** Check units and plug answers back in.\n\nTry sending a specific equation (like \`2(x - 3) = 14\`) or expression and I will walk through every step with you!`,
    followUpQuestion: isBn
      ? 'আপনি কোন নির্দিষ্ট অঙ্ক বা সূত্র নিয়ে অনুশীলন করতে চান?'
      : 'Would you like to try a specific equation or problem on this topic?',
  };
}

// =========================================================================
// 4. Practice / Worksheet Generator Fallback
// =========================================================================
export function buildDeterministicPractice(params: {
  domain: string;
  subskill: string;
  grade: string;
  difficultyTier: 'easy' | 'medium' | 'hard';
  studyMedium: 'bangla_medium' | 'english_version';
  count: number;
  language: Lang;
}) {
  const { domain, subskill, grade, difficultyTier, count, language } = params;
  const isBn = language === 'bn';
  const gradeMatch = normalizeBengaliDigits(grade).match(/\d+/);
  const gradeNum = grade.toLowerCase().includes('pre')
    ? 0
    : gradeMatch
    ? parseInt(gradeMatch[0], 10)
    : 6;

  const questions: any[] = [];
  const mult = difficultyTier === 'easy' ? 1 : difficultyTier === 'medium' ? 2 : 3;

  for (let i = 0; i < count; i++) {
    let promptEn = '';
    let promptBn = '';
    let ansVal = 0;
    let explanationEn = '';
    let explanationBn = '';

    if (gradeNum <= 1) {
      const a = 2 + ((i * 3 + mult) % 8);
      const b = 1 + ((i * 2 + mult) % 7);
      ansVal = a + b;
      promptEn = `Count and add: What is ${a} + ${b}?`;
      promptBn = `হিসাব করো: ${toBnDigits(a)} + ${toBnDigits(b)} = কত?`;
      explanationEn = `Start at ${a} and count forward ${b} steps to reach ${ansVal}.`;
      explanationBn = `${toBnDigits(a)} থেকে পরের ${toBnDigits(b)} ঘর গুনলে ${toBnDigits(ansVal)} পাওয়া যায়।`;
    } else if (domain.includes('Fraction') || domain.includes('Percent') || domain.includes('Ratio')) {
      const pct = [10, 20, 25, 50, 75][(i + mult) % 5];
      const base = (gradeNum <= 5 ? 40 : 80) * (1 + (i % 3));
      ansVal = (pct * base) / 100;
      promptEn = `Find ${pct}% of ${base}.`;
      promptBn = `${toBnDigits(base)} এর ${toBnDigits(pct)}% সমান কত?`;
      explanationEn = `${pct}% of ${base} = (${pct}/100) × ${base} = ${ansVal}.`;
      explanationBn = `${toBnDigits(base)} এর ${toBnDigits(pct)}% = (${toBnDigits(pct)}/১০০) × ${toBnDigits(base)} = ${toBnDigits(ansVal)}।`;
    } else if (domain.includes('Algebra') && gradeNum >= 6) {
      const coef = 2 + ((i + mult) % 4);
      const xVal = 3 + ((i * 2) % 7);
      const addC = 4 + (i % 5);
      const rhs = coef * xVal + addC;
      ansVal = xVal;
      promptEn = `Solve for x: ${coef}x + ${addC} = ${rhs}`;
      promptBn = `সমাধান করো: ${coef}x + ${toBnDigits(addC)} = ${toBnDigits(rhs)} হলে x = কত?`;
      explanationEn = `${coef}x = ${rhs} - ${addC} = ${rhs - addC}, so x = ${xVal}.`;
      explanationBn = `${coef}x = ${toBnDigits(rhs)} - ${toBnDigits(addC)} = ${toBnDigits(rhs - addC)}, তাই x = ${toBnDigits(xVal)}।`;
    } else if (domain.includes('Geometry') || domain.includes('Measurement')) {
      const len = 5 + ((i + mult) % 7);
      const wid = 3 + (i % 5);
      ansVal = i % 2 === 0 ? len * wid : 2 * (len + wid);
      const isArea = i % 2 === 0;
      promptEn = isArea
        ? `Find the area of a rectangle with length ${len} cm and width ${wid} cm.`
        : `Find the perimeter of a rectangle with length ${len} cm and width ${wid} cm.`;
      promptBn = isArea
        ? `একটি আয়তক্ষেত্রের দৈর্ঘ্য ${toBnDigits(len)} সেমি এবং প্রস্থ ${toBnDigits(wid)} সেমি হলে এর ক্ষেত্রফল কত বর্গ সেমি?`
        : `একটি আয়তক্ষেত্রের দৈর্ঘ্য ${toBnDigits(len)} সেমি এবং প্রস্থ ${toBnDigits(wid)} সেমি হলে এর পরিসীমা কত সেমি?`;
      explanationEn = isArea
        ? `Area = length × width = ${len} × ${wid} = ${ansVal}.`
        : `Perimeter = 2 × (${len} + ${wid}) = ${ansVal}.`;
      explanationBn = isArea
        ? `ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ = ${toBnDigits(len)} × ${toBnDigits(wid)} = ${toBnDigits(ansVal)}।`
        : `পরিসীমা = ২ × (${toBnDigits(len)} + ${toBnDigits(wid)}) = ${toBnDigits(ansVal)}।`;
    } else {
      const a = (gradeNum <= 4 ? 12 : 24) + i * 5 * mult;
      const b = (gradeNum <= 4 ? 7 : 13) + i * 3;
      ansVal = i % 2 === 0 ? a + b : a * (2 + (i % 3));
      const factor = 2 + (i % 3);
      promptEn = i % 2 === 0 ? `Compute: ${a} + ${b}` : `Compute: ${a} × ${factor}`;
      promptBn =
        i % 2 === 0
          ? `হিসাব করো: ${toBnDigits(a)} + ${toBnDigits(b)} = কত?`
          : `গুণ করো: ${toBnDigits(a)} × ${toBnDigits(factor)} = কত?`;
      explanationEn =
        i % 2 === 0 ? `${a} + ${b} = ${ansVal}.` : `${a} × ${factor} = ${ansVal}.`;
      explanationBn =
        i % 2 === 0
          ? `${toBnDigits(a)} + ${toBnDigits(b)} = ${toBnDigits(ansVal)}।`
          : `${toBnDigits(a)} × ${toBnDigits(factor)} = ${toBnDigits(ansVal)}।`;
    }

    const optsNum = Array.from(
      new Set([ansVal, ansVal + 2, Math.max(0, ansVal - 2), ansVal + 5])
    );
    while (optsNum.length < 4) optsNum.push(ansVal + optsNum.length * 3);
    const optsEn = optsNum.map((n) => String(n)).sort(() => Math.random() - 0.5);
    const optsBn = optsEn.map((s) => toBnDigits(s));

    questions.push({
      id: `det_q_${Date.now()}_${i}`,
      domain,
      subskill,
      grade,
      difficulty: difficultyTier === 'easy' ? 1 : difficultyTier === 'medium' ? 3 : 4,
      difficultyTier,
      type: 'mcq',
      prompt: promptEn,
      promptBn,
      options: optsEn,
      optionsBn: optsBn,
      correctAnswer: String(ansVal),
      correctAnswerBn: toBnDigits(ansVal),
      explanation: explanationEn,
      explanationBn,
      source: 'curated',
      validationStatus: 'approved',
    });
  }

  return {
    title: isBn
      ? `${domName(domain, 'bn')} — ${grade} অনুশীলন`
      : `${domain} — ${grade} Practice Set`,
    learningObjective: subskill,
    source: 'ai_generated',
    questions,
  };
}

// =========================================================================
// 5. Olympiad Coach Fallback
// =========================================================================
export function buildDeterministicOlympiadCoach(params: {
  action: string;
  category: string;
  difficulty: string;
  problemPrompt?: string;
  expectedAnswer?: string;
  studentAnswer?: string;
  reasoningText?: string;
  hintNumber?: number;
  language: Lang;
}) {
  const {
    action,
    category,
    difficulty,
    expectedAnswer = '',
    studentAnswer = '',
    reasoningText = '',
    hintNumber = 1,
    language,
  } = params;
  const isBn = language === 'bn';

  if (action === 'generate_problem') {
    const k = Math.floor(Math.random() * 5) + 3; // 3..7
    const n = Math.floor(Math.random() * 6) + 8; // 8..13

    if (category.includes('Algebra')) {
      const sumVal = k + 2;
      const ans = sumVal * sumVal - 2;
      return {
        title: isBn
          ? `প্রতিসম বর্গের যোগফল (${toBnDigits(sumVal)})`
          : `Symmetric Square Identity (${sumVal})`,
        prompt: isBn
          ? `যদি $x + \\frac{1}{x} = ${toBnDigits(sumVal)}$ হয়, তবে $x^2 + \\frac{1}{x^2}$-এর মান কত?`
          : `If $x + \\frac{1}{x} = ${sumVal}$, find the exact value of $x^2 + \\frac{1}{x^2}$.`,
        correctAnswer: String(ans),
        hints: isBn
          ? [
              'সরাসরি $x$-এর মান বের করার বদলে প্রদত্ত সমীকরণের উভয় পক্ষকে বর্গ করুন।',
              'মনে করুন $(a + b)^2 = a^2 + 2ab + b^2$। এখানে $2 \\cdot x \\cdot \\frac{1}{x} = 2$।',
              `সুতরাং $${toBnDigits(sumVal)}^2$ থেকে $2$ বিয়োগ করুন।`,
            ]
          : [
              'Avoid solving for $x$ directly! Square both sides of the equation.',
              'Expand $(x + 1/x)^2 = x^2 + 2 + 1/x^2$.',
              `Subtract $2$ from $${sumVal}^2$.`,
            ],
        solution: isBn
          ? `উভয় পক্ষকে বর্গ করলে পাই $\\left(x + \\frac{1}{x}\\right)^2 = ${sumVal * sumVal} \\implies x^2 + 2 + \\frac{1}{x^2} = ${sumVal * sumVal} \\implies x^2 + \\frac{1}{x^2} = ${ans}$।`
          : `Squaring gives $x^2 + 2 + \\frac{1}{x^2} = ${sumVal * sumVal}$, so $x^2 + \\frac{1}{x^2} = ${ans}$.`,
        keyInsight: isBn
          ? 'বীজগাণিতিক প্রতিসম রাশিতে বর্গ বা ঘন করে মধ্যপদ বাতিল করা সবচেয়ে দ্রুত কৌশল।'
          : 'Algebraic symmetry eliminates radicals when squaring reciprocal sums.',
        source: 'curated',
        validationStatus: 'approved',
      };
    }

    if (category.includes('Combinatorics') || category.includes('Counting')) {
      const handshakes = (n * (n - 1)) / 2;
      return {
        title: isBn
          ? `${toBnDigits(n)} বন্ধুর করমর্দন গণনা`
          : `${n}-Friend Handshake Count`,
        prompt: isBn
          ? `একটি গণিত ক্যাম্পে ${toBnDigits(n)} জন শিক্ষার্থী একে অপরের সাথে ঠিক একবার করে করমর্দন করলে মোট কতটি করমর্দন হবে?`
          : `At a math Olympiad camp, ${n} students shake hands with every other student exactly once. How many total handshakes take place?`,
        correctAnswer: String(handshakes),
        hints: isBn
          ? [
              `প্রতিটি শিক্ষার্থী বাকি ${toBnDigits(n - 1)} জনের সাথে করমর্দন করে।`,
              `${toBnDigits(n)} × ${toBnDigits(n - 1)} গুণ করলে প্রতিটি করমর্দন দুইবার করে গোনা হয়।`,
              'সঠিক সংখ্যা পেতে গুণফলকে ২ দিয়ে ভাগ করুন।',
            ]
          : [
              `Each of the ${n} students shakes hands with ${n - 1} others.`,
              `Multiplying ${n} × ${n - 1} counts every handshake twice (A with B and B with A).`,
              'Divide the product by 2.',
            ],
        solution: isBn
          ? `মোট করমর্দন = $\\binom{${n}}{2} = \\frac{${n} \\times ${n - 1}}{2} = ${handshakes}$।`
          : `Total pairs = $\\frac{${n} \\times ${n - 1}}{2} = ${handshakes}$.`,
        keyInsight: isBn
          ? 'অবিন্যস্ত জোড়া গণনায় দ্বিগুণ গণনা এড়াতে ২ দিয়ে ভাগ করতে হয়।'
          : 'Divide ordered pairs by 2 to count unordered handshakes accurately.',
        source: 'curated',
        validationStatus: 'approved',
      };
    }

    if (category.includes('Geometry')) {
      const sides = k + 3; // 6..10
      const diag = (sides * (sides - 3)) / 2;
      return {
        title: isBn
          ? `${toBnDigits(sides)}-ভুজের কর্ণ সংখ্যা`
          : `Diagonals of a ${sides}-Gon`,
        prompt: isBn
          ? `একটি ${toBnDigits(sides)} বাহুবিশিষ্ট উত্তল বহুভুজের মোট কয়টি কর্ণ (Diagonal) আছে?`
          : `How many total diagonals does a convex ${sides}-sided polygon have?`,
        correctAnswer: String(diag),
        hints: isBn
          ? [
              `প্রতিটি শীর্ষবিন্দু থেকে নিজের ও পাশের ২টি শীর্ষ ছাড়া বাকি ${toBnDigits(sides - 3)}টি শীর্ষে কর্ণ টানা যায়।`,
              'প্রতিটি কর্ণের দুই প্রান্ত থেকেই তা একবার করে গোনা হয়।',
              'সূত্র: $\\frac{n(n - 3)}{2}$ প্রয়োগ করুন।',
            ]
          : [
              `From each vertex, you can draw diagonals to ${sides - 3} non-adjacent vertices.`,
              'Every diagonal connects two vertices, so summing over all vertices counts each twice.',
              'Apply the formula $\\frac{n(n - 3)}{2}$.',
            ],
        solution: isBn
          ? `কর্ণ সংখ্যা = $\\frac{${sides}(${sides} - 3)}{2} = \\frac{${sides} \\times ${sides - 3}}{2} = ${diag}$।`
          : `Number of diagonals = $\\frac{${sides}(${sides - 3})}{2} = ${diag}$.`,
        keyInsight: isBn
          ? 'বহুভুজের প্রতিটি শীর্ষ থেকে সংলগ্ন ২টি শীর্ষ ও নিজেকে বাদ দিলে কর্ণের সংখ্যা পাওয়া যায়।'
          : 'Subtract 3 from n (self + 2 adjacent vertices) and divide by 2 for double-counting.',
        source: 'curated',
        validationStatus: 'approved',
      };
    }

    // Default Number Theory / Dynamic Olympiad Problem
    const remCycle = [1, 3, 7, 9];
    const exp = 2020 + k;
    const mod4 = exp % 4;
    const ans = remCycle[mod4];
    return {
      title: isBn
        ? `ঘাত ও শেষ অঙ্কের চক্র ($3^{${exp}}$)`
        : `Power Remainder Cycle ($3^{${exp}}$)`,
      prompt: isBn
        ? `$3^{${exp}}$ সংখ্যাটির একক স্থানের (শেষ) অঙ্কটি কত?`
        : `What is the units (last) digit of $3^{${exp}}$?`,
      correctAnswer: String(ans),
      hints: isBn
        ? [
            '$3^1, 3^2, 3^3, 3^4, 3^5$-এর একক অঙ্কগুলো লিখে চক্রটি খুঁজে বের করুন।',
            'চক্রটি হলো ৩, ৯, ৭, ১ (দৈর্ঘ্য ৪)।',
            `ঘাত ${exp}-কে ৪ দিয়ে ভাগ করে ভাগশেষ নির্ণয় করুন।`,
          ]
        : [
            'List the units digits of $3^1, 3^2, 3^3, 3^4, 3^5$ to spot a cycle.',
            'The cycle $3, 9, 7, 1$ repeats every 4 powers.',
            `Compute the remainder of ${exp} divided by 4.`,
          ],
      solution: isBn
        ? `$3^n$-এর শেষ অঙ্ক ৪ ধাপ পরপর পুনরাবৃত্ত হয় ($3, 9, 7, 1$)। যেহেতু $${exp} \\equiv ${mod4} \\pmod 4$, তাই শেষ অঙ্কটি হলো **${toBnDigits(ans)}**।`
        : `Powers of 3 cycle modulo 10 every 4 steps: $3, 9, 7, 1$. Since $${exp} \\equiv ${mod4} \\pmod 4$, the units digit is **${ans}**.`,
      keyInsight: isBn
        ? 'মডুলার পাটিগণিত (mod 10) বিশাল ঘাতকে ছোট ভাগশেষে পরিণত করে।'
        : 'Modular arithmetic modulo 10 collapses huge exponents to small remainder cycles.',
      source: 'curated',
      validationStatus: 'approved',
    };
  }

  if (action === 'evaluate_reasoning') {
    const check = verifyMathAnswer(studentAnswer, expectedAnswer);
    const len = reasoningText.trim().length;
    const hasMathSteps = /[=+\-*/÷×]|therefore|because|since|তাই|কারণ|সুতরাং/i.test(reasoningText);
    const reasoningScore = check.isEquivalent
      ? len >= 50 && hasMathSteps
        ? 92
        : len >= 20
        ? 75
        : 45
      : len >= 40 && hasMathSteps
      ? 35
      : 15;

    return {
      isCorrect: check.isEquivalent,
      reasoningScore,
      approachFeedback: check.isEquivalent
        ? len < 20
          ? isBn
            ? 'উত্তর সঠিক হয়েছে! তবে পূর্ণ নম্বর পেতে সংক্ষেপে প্রতিটি যুক্তির ধাপ লিখে প্রকাশ করুন।'
            : 'Correct final answer! Write out 1–2 sentences explaining your reasoning steps to earn full Olympiad proof credit.'
          : isBn
          ? 'চমৎকার! আপনার চূড়ান্ত উত্তর সঠিক এবং যুক্তির ধারা স্পষ্ট ও সুসংগঠিত।'
          : 'Well done! Both your final answer and logical explanation are clear and well-structured.'
        : isBn
        ? 'উত্তরটি যাচাইকৃত উত্তরের সাথে মেলেনি। ছোট সংখ্যা দিয়ে নিজের শর্তগুলো পরীক্ষা করে পুনরায় চেষ্টা করুন।'
        : 'Your final answer does not match yet. Test small boundary cases and review the problem constraints.',
      strengths: check.isEquivalent
        ? [isBn ? 'সঠিক চূড়ান্ত মান নির্ণয়' : 'Accurate final calculation']
        : [isBn ? 'সমস্যাটি বিশ্লেষণের চেষ্টা' : 'Structured attempt at the problem'],
      improvements:
        len < 25
          ? [isBn ? 'প্রতিটি ধাপের গাণিতিক কারণ উল্লেখ করুন' : 'Explain why each intermediate step holds']
          : [isBn ? 'সীমান্ত শর্ত (edge cases) যাচাই করুন' : 'Double-check boundary conditions and remainders'],
      alternativeElegantApproach: isBn
        ? `(${category} · ${difficulty}) সমস্যায় মূল অজানা বা অপরিবর্তনীয় বৈশিষ্ট্য (Invariant) চিহ্নিত করে শুরু করলে সমাধান দ্রুত হয়।`
        : `In ${category} (${difficulty}), look for symmetry, invariants, or complementary counting to shorten the derivation.`,
    };
  }

  // Progressive hint fallback
  const hintsByCategory: Record<string, { en: string[]; bn: string[] }> = {
    'Number Theory': {
      en: [
        'Look at remainders (modular arithmetic) or prime factors of the given numbers.',
        'Test the first 3–4 small integer cases to uncover a repeating pattern or invariant.',
        'Check parity (even/odd) or divisibility rules to eliminate impossible cases.',
      ],
      bn: [
        'সংখ্যাগুলোর ভাগশেষ (Modular arithmetic) বা মৌলিক উৎপাদকগুলো আলাদা করে দেখুন।',
        'প্রথম ৩–৪টি ছোট সংখ্যা বসিয়ে কোনো পুনরাবৃত্ত প্যাটার্ন পাওয়া যায় কি না পরীক্ষা করুন।',
        'জোড়-বিজোড় বা বিভাজ্যতার নিয়ম ব্যবহার করে অসম্ভব বিকল্পগুলো বাদ দিন।',
      ],
    },
    Algebra: {
      en: [
        'Look for a symmetric substitution or algebraic identity like $(a+b)^2$ instead of solving blindly.',
        'Group similar terms together or check what happens when you add/multiply the given equations.',
        'Isolate the target expression cleanly using inverse operations.',
      ],
      bn: [
        'সরাসরি সমাধানের আগে $(a+b)^2$-এর মতো প্রতিসম সূত্র ব্যবহার করা যায় কি না দেখুন।',
        'সদৃশ পদগুলো একত্র করুন বা প্রদত্ত সমীকরণগুলো যোগ/গুণ করে কী দাঁড়ায় লক্ষ্য করুন।',
        'উভয় পক্ষে বিপরীত প্রক্রিয়া প্রয়োগ করে কাঙ্ক্ষিত রাশিটি আলাদা করুন।',
      ],
    },
    Geometry: {
      en: [
        'Draw a clean diagram and mark equal angles, right angles, and parallel lines.',
        'Look for congruent or similar triangles, or split the area into simpler shapes.',
        'Connect extra auxiliary lines (like a radius or altitude) to form right triangles.',
      ],
      bn: [
        'পরিষ্কার চিত্র এঁকে সমান কোণ, সমকোণ ও সমান্তরাল রেখাগুলো চিহ্নিত করুন।',
        'সদৃশ বা সর্বসম ত্রিভুজ খুঁজুন অথবা ক্ষেত্রফলকে সহজ আকৃতিতে ভাগ করুন।',
        'প্রয়োজনে একটি লম্ব বা ব্যাসার্ধ যোগ করে সমকোণী ত্রিভুজ তৈরি করুন।',
      ],
    },
  };

  const bank = hintsByCategory[category] || {
    en: [
      'Try solving a smaller version of the same problem first (e.g., n = 2 or 3).',
      'Identify what stays constant (invariant) or count the complement instead.',
      'Combine your sub-results systematically and verify against every condition in the prompt.',
    ],
    bn: [
        'প্রথমে সমস্যাটির একটি ছোট উদাহরণ (যেমন n = ২ বা ৩) নিয়ে সমাধান করে নিয়ম খুঁজুন।',
        'প্রতিটি ধাপে কী অপরিবর্তিত থাকে তা দেখুন অথবা বিপরীত ঘটনাটি গণনা করুন।',
        'প্রাপ্ত আংশিক ফলাফলগুলো একত্র করে প্রশ্নের সব শর্তের সাথে মিলিয়ে দেখুন।',
      ],
  };

  const idx = Math.min(2, Math.max(0, hintNumber - 1));
  const hintText = isBn ? bank.bn[idx] : bank.en[idx];
  const guidingQuestion = isBn
    ? 'এই সূত্রটি ব্যবহার করে পরবর্তী কোন ছোট ধাপটি লিখতে পারেন?'
    : 'Using this idea, what intermediate step can you write down next?';

  return { hintText, guidingQuestion };
}

// =========================================================================
// 6. Teacher Cohort Insights Fallback
// =========================================================================
export function buildDeterministicTeacherInsights(params: {
  cohortName: string;
  studentCount: number;
  metrics: Record<string, any>;
  isSampleData: boolean;
  language: Lang;
}) {
  const { cohortName, studentCount, metrics, language } = params;
  const isBn = language === 'bn';

  const domainAverages: any[] = Array.isArray(metrics?.domainAverages) ? metrics.domainAverages : [];
  const interventionList: any[] = Array.isArray(metrics?.studentsNeedingIntervention)
    ? metrics.studentsNeedingIntervention
    : [];

  const sorted = [...domainAverages].sort((a, b) => (a.avgScore || 0) - (b.avgScore || 0));
  const weakest = sorted[0];
  const secondWeakest = sorted[1];
  const strongest = sorted[sorted.length - 1];

  const sampleSizeNote =
    studentCount < 10
      ? isBn
        ? `সতর্কতা: নমুনার আকার ছোট (n = ${toBnDigits(studentCount)} < ১০)। সিদ্ধান্ত নেওয়ার আগে শিক্ষার্থীর ব্যক্তিগত কাজ পর্যালোচনা করুন।`
        : `Small sample note (n = ${studentCount} < 10): Treat percentages as directional classroom indicators alongside direct student work.`
      : isBn
      ? `পর্যবেক্ষিত দল: n = ${toBnDigits(studentCount)} জন শিক্ষার্থী।`
      : `Observed cohort sample size: n = ${studentCount} students.`;

  const headlineInsight = weakest
    ? isBn
      ? `${cohortName} শ্রেণিতে সবচেয়ে বেশি সহায়তা প্রয়োজন ${domName(weakest.domain, 'bn')} অধ্যায়ে (গড় ${toBnDigits(weakest.avgScore)}%, মানদণ্ডের নিচে ${toBnDigits(weakest.belowBenchmarkPct || 0)}%) এবং ${toBnDigits(interventionList.length)} জন শিক্ষার্থী নিবিড় সহায়তা স্তরে রয়েছে।`
      : `In ${cohortName}, ${weakest.domain} shows the lowest class average (${weakest.avgScore}%, with ${weakest.belowBenchmarkPct || 0}% below benchmark), and ${interventionList.length} student(s) currently need targeted intervention.`
    : isBn
    ? `${cohortName} শ্রেণিতে ${toBnDigits(interventionList.length)} জন শিক্ষার্থীর লক্ষ্যভিত্তিক অনুশীলন প্রয়োজন।`
    : `${cohortName}: ${interventionList.length} student(s) flagged for targeted mathematical support.`;

  const conceptsToReteach = sorted.slice(0, 3).map((d) =>
    isBn
      ? `${domName(d.domain, 'bn')} (গড় ${toBnDigits(d.avgScore)}%) — মূল ধারণা ও সহজ থেকে মধ্যম মানের উদাহরণ পুনরায় অনুশীলন`
      : `${d.domain} (Class Avg ${d.avgScore}%) — Re-teach core foundations with scaffolded worked examples`
  );

  const recommendedActivities = [
    weakest
      ? isBn
        ? `${domName(weakest.domain, 'bn')}-এর জন্য ইন্টারেক্টিভ গণিত ল্যাবে ১০ মিনিটের ভিজ্যুয়াল ডেমো`
        : `Run a 10-minute visual Math Lab session targeting ${weakest.domain}`
      : isBn
      ? 'ম্যাথ ল্যাবে ভিজ্যুয়াল ধারণা চর্চা'
      : 'Use interactive Math Lab visual modeling',
    secondWeakest
      ? isBn
        ? `${domName(secondWeakest.domain, 'bn')}-এ ৫ প্রশ্নের সহজ ওয়ার্কশিট অনুশীলন`
        : `Assign a 5-question Easy-tier ${secondWeakest.domain} reinforcement worksheet`
      : isBn
      ? 'সহজ স্তরের ওয়ার্কশিট অনুশীলন'
      : 'Assign targeted Easy-tier reinforcement worksheets',
  ];

  const groupingStrategy = isBn
    ? `${toBnDigits(interventionList.length)} জন দুর্বল শিক্ষার্থীকে নিয়ে ছোট রিমেডিয়াল দল গঠন করুন এবং মধ্যম স্তরের শিক্ষার্থীদের সাথে পিয়ার-চেকিং অনুশীলন করান।`
    : `Form a focused small-group station for the ${interventionList.length} learner(s) below 65%, while pairing developing learners for peer step-checking.`;

  const enrichmentAdvice = strongest
    ? isBn
      ? `${domName(strongest.domain, 'bn')} অধ্যায়ে এগিয়ে থাকা শিক্ষার্থীদের (গড় ${toBnDigits(strongest.avgScore)}%) অলিম্পিয়াড এরিনা চ্যালেঞ্জ দিন।`
      : `Challenge high-performing learners excelling in ${strongest.domain} (${strongest.avgScore}% avg) with Olympiad Arena reasoning problems.`
    : isBn
    ? 'দক্ষ শিক্ষার্থীদের জন্য অলিম্পিয়াড চ্যালেঞ্জ বরাদ্দ করুন।'
    : 'Assign Olympiad Arena reasoning tasks to learners scoring above benchmark.';

  return {
    headlineInsight,
    sampleSizeNote,
    conceptsToReteach,
    recommendedActivities,
    groupingStrategy,
    enrichmentAdvice,
  };
}

// =========================================================================
// 7. Context-Aware Mathematical Glossary Fallback (264+ NCTB Bilingual Terms)
// =========================================================================
function findMatchingGlossaryEntry(term: string): GlossaryTermEntry | null {
  const lower = term.trim().toLowerCase();
  if (!lower) return null;

  for (const entry of MATH_GLOSSARY_TERMS) {
    if (entry.termEn.toLowerCase() === lower || entry.termBn.trim() === term.trim()) {
      return entry;
    }
    if (entry.aliasesEn?.some((a) => a.toLowerCase() === lower)) return entry;
    if (entry.aliasesBn?.some((b) => b.trim() === term.trim())) return entry;
  }

  for (const entry of MATH_GLOSSARY_TERMS) {
    if (
      entry.termEn.toLowerCase().includes(lower) ||
      lower.includes(entry.termEn.toLowerCase()) ||
      entry.termBn.includes(term.trim()) ||
      term.trim().includes(entry.termBn)
    ) {
      return entry;
    }
  }
  return null;
}

const DOMAIN_FORMULAS: Record<string, { formula: string; exEn: string; exBn: string; workEn: string; workBn: string; mistakeEn: string; mistakeBn: string }> = {
  number: {
    formula: '$\\text{Dividend} = (\\text{Divisor} \\times \\text{Quotient}) + \\text{Remainder}$',
    exEn: 'Counting Taka notes, splitting snacks evenly, or checking odd/even house numbers.',
    exBn: 'টাকার নোট গোনা, সমান ভাগে চকলেট ভাগ করা অথবা জোড়-বিজোড় সংখ্যা চেনা।',
    workEn: 'Consider $24 = 2^3 \\times 3$, where $2$ and $3$ are prime factors.',
    workBn: 'যেমন: $24 = 2^3 \\times 3$, যেখানে $2$ ও $3$ হলো মৌলিক উৎপাদক।',
    mistakeEn: 'Remember $1$ is neither prime nor composite, and $2$ is the only even prime.',
    mistakeBn: 'মনে রাখবেন $1$ মৌলিক বা যৌগিক কোনোটিই নয়, এবং $2$ একমাত্র জোড় মৌলিক সংখ্যা।',
  },
  fractions: {
    formula: '$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}, \\quad p\\% = \\frac{p}{100}$',
    exEn: 'Cutting a pizza into equal slices, measuring $50\\%$ discount on a book, or sharing juice.',
    exBn: 'একটি রুটি বা পিজ্জা সমান ভাগে ভাগ করা, বইয়ে $25\\%$ ছাড় হিসাব করা।',
    workEn: '$\\frac{1}{2} + \\frac{1}{4} = \\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4} = 75\\%$.',
    workBn: '$\\frac{1}{2} + \\frac{1}{4} = \\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4} = 75\\%$।',
    mistakeEn: 'Never add denominators directly when adding fractions (e.g., $\\frac{1}{2}+\\frac{1}{3} \\neq \\frac{2}{5}$).',
    mistakeBn: 'ভগ্নাংশ যোগ করার সময় কখনোই হরগুলো সরাসরি যোগ করবেন না—প্রথমে সমহর করুন।',
  },
  algebra: {
    formula: '$ax + b = c \\implies x = \\frac{c - b}{a}, \\quad (a+b)^2 = a^2 + 2ab + b^2$',
    exEn: 'Finding an unknown ticket price when the total bill and fixed fee are known.',
    exBn: 'মোট খরচ জানা থাকলে একটি অজানা কলম বা টিকিটের দাম $x$ ধরে বের করা।',
    workEn: 'If $3x - 7 = 14$, adding $7$ gives $3x = 21$, so $x = 7$.',
    workBn: '$3x - 7 = 14$ হলে উভয় পক্ষে $7$ যোগ করলে $3x = 21$, অতএব $x = 7$।',
    mistakeEn: 'Always apply inverse operations to BOTH sides of an equation, not just one side.',
    mistakeBn: 'সমীকরণের এক পাশ থেকে অন্য পাশে পদ নেওয়ার সময় চিহ্ন (+ ↔ -) পরিবর্তন করতে ভুলবেন না।',
  },
  geometry: {
    formula: '$\\text{Triangle Area} = \\frac{1}{2}bh, \\quad a^2 + b^2 = c^2$',
    exEn: 'Measuring the fence perimeter around a garden or tiles needed to cover a rectangular floor.',
    exBn: 'বাগানের চারপাশের বেড়ার দৈর্ঘ্য (পরিসীমা) বা ঘরের মেঝের টাইলসের হিসাব (ক্ষেত্রফল)।',
    workEn: 'A triangle with base $8$ cm and height $5$ cm has area $\\frac{1}{2} \\times 8 \\times 5 = 20\\text{ cm}^2$.',
    workBn: '$8$ সেমি ভূমি ও $5$ সেমি উচ্চতার ত্রিভুজের ক্ষেত্রফল $\\frac{1}{2} \\times 8 \\times 5 = 20$ বর্গ সেমি।',
    mistakeEn: 'Do not confuse perimeter (total boundary length) with area (space enclosed inside).',
    mistakeBn: 'পরিসীমা (চারপাশের মোট দৈর্ঘ্য) ও ক্ষেত্রফল (ভেতরের জায়গা) যেন গুলিয়ে না যায় সেদিকে খেয়াল রাখুন।',
  },
  trig_calc: {
    formula: '$\\sin^2\\theta + \\cos^2\\theta = 1, \\quad \\frac{d}{dx}(x^n) = nx^{n-1}$',
    exEn: 'Finding the height of a building or tree from its shadow length and sun elevation angle.',
    exBn: 'ছায়ার দৈর্ঘ্য ও উন্নতি কোণ ব্যবহার করে গাছ বা ভবনের উচ্চতা নির্ণয় করা।',
    workEn: 'In a right triangle with angle $30^\\circ$ and hypotenuse $10$, opposite side $= 10\\sin 30^\\circ = 5$.',
    workBn: '$30^\\circ$ কোণ ও $10$ সেমি অতিভুজবিশিষ্ট সমকোণী ত্রিভুজের বিপরীত বাহু $= 10\\sin 30^\\circ = 5$ সেমি।',
    mistakeEn: 'Verify calculator/problem mode (degrees vs radians) and identify the reference angle carefully.',
    mistakeBn: 'বিপরীত বাহু (লম্ব) ও সন্নিহিত বাহু (ভূমি) নির্ধারণে প্রদত্ত কোণটির অবস্থান ভালোভাবে দেখে নিন।',
  },
  stats_prob: {
    formula: '$\\bar{x} = \\frac{\\sum x_i}{n}, \\quad P(E) = \\frac{\\text{Favorable Outcomes}}{\\text{Total Outcomes}}$',
    exEn: 'Computing average cricket runs across matches or chance of rolling an even number on a die.',
    exBn: 'ক্রিকেট ম্যাচে গড় রান বের করা অথবা ছক্কা নিক্ষেপে জোড় সংখ্যা পাওয়ার সম্ভাবনা নির্ণয়।',
    workEn: 'For data $\\{4, 6, 8, 10\\}$, Mean $= \\frac{4+6+8+10}{4} = 7$.',
    workBn: '$\\{4, 6, 8, 10\\}$ উপাত্তগুলোর গড় $= \\frac{4+6+8+10}{4} = 7$।',
    mistakeEn: 'Always sort numbers in ascending order before finding the Median!',
    mistakeBn: 'মধ্যক (Median) বের করার আগে অবশ্যই উপাত্তগুলোকে ছোট থেকে বড় ক্রমে সাজিয়ে নিতে হবে!',
  },
};

export function buildDeterministicGlossary(params: {
  term: string;
  context?: string;
  sourceLabel?: string;
  grade?: string;
  studyMedium?: string;
  language: Lang;
}) {
  const { term, context = '', sourceLabel = '', grade = 'Grade 6', language } = params;
  const isBn = language === 'bn';
  const entry = findMatchingGlossaryEntry(term);

  const domainId = entry?.domainId || 'number';
  const domainInfo = DOMAIN_FORMULAS[domainId] || DOMAIN_FORMULAS.number;

  const displayTerm = entry ? (isBn ? entry.termBn : entry.termEn) : term.trim();
  const altTerm = entry ? (isBn ? entry.termEn : entry.termBn) : isBn ? term.trim() : 'গাণিতিক ধারণা';
  const domainLabel = entry
    ? isBn
      ? entry.domainBn
      : entry.domainEn
    : isBn
    ? 'গণিত পরিভাষা'
    : 'Mathematics Concept';
  const levelTag = entry?.gradeBand || grade;

  const related = entry
    ? MATH_GLOSSARY_TERMS.filter((g) => g.domainId === entry.domainId && g.id !== entry.id)
        .slice(0, 4)
        .map((g) => (isBn ? g.termBn : g.termEn))
    : isBn
    ? ['ভগ্নাংশ', 'সমীকরণ', 'গুণনীয়ক']
    : ['Equation', 'Fraction', 'Factor'];

  const definition = entry
    ? isBn
      ? `**${entry.termBn}** (${entry.termEn}) হলো এনসিটিবি ${entry.domainBn} অধ্যায়ের একটি গুরুত্বপূর্ণ গাণিতিক ধারণা। ${levelTag} পর্যায়ে সমস্যা বিশ্লেষণ, সূত্র গঠন ও সঠিক হিসাব যাচাইয়ের জন্য এটি নিয়মিত ব্যবহৃত হয়।`
      : `**${entry.termEn}** (${entry.termBn}) is a core concept in ${entry.domainEn} (${levelTag}). It helps organize mathematical relationships, simplify calculations, and reason accurately through problems.`
    : isBn
    ? `**${displayTerm}** গণিতে সংখ্যা, সম্পর্ক বা গাণিতিক প্রক্রিয়া প্রকাশের জন্য ব্যবহৃত একটি ধারণা। ${grade} পর্যায়ের সমস্যায় প্রদত্ত শর্ত অনুযায়ী এর মান বা ভূমিকা বিশ্লেষণ করা হয়।`
    : `**${displayTerm}** is a mathematical concept or term used to represent quantities, operations, or structural relationships in ${grade} problem-solving.`;

  const contextConnection = context
    ? isBn
      ? `${sourceLabel ? `[${sourceLabel}] ` : ''}বর্তমান অংশটিতে "${displayTerm}" ধারণাটি প্রদত্ত তথ্যগুলোর সম্পর্ক বুঝে সঠিক উত্তর নির্ণয়ে সরাসরি ভূমিকা রাখছে।`
      : `In ${sourceLabel || 'this problem'}, "${displayTerm}" directly connects the given values and conditions in "${context.slice(0, 110)}${context.length > 110 ? '...' : ''}" to guide the solution.`
    : isBn
    ? `${grade} স্তরের পাটিগণিত, বীজগণিত ও জ্যামিতিক সমস্যায় এই ধারণাটি মূল ভিত্তি হিসেবে কাজ করে।`
    : `Used across ${grade} textbook exercises and diagnostic questions whenever ${domainLabel.toLowerCase()} relationships appear.`;

  return {
    term: displayTerm,
    termAlt: altTerm,
    domain: domainLabel,
    levelTag,
    definition,
    contextConnection,
    formulaOrRule: domainInfo.formula,
    everydayExample: isBn ? domainInfo.exBn : domainInfo.exEn,
    workedExample: isBn ? domainInfo.workBn : domainInfo.workEn,
    commonMistake: isBn ? domainInfo.mistakeBn : domainInfo.mistakeEn,
    relatedTerms: related,
  };
}

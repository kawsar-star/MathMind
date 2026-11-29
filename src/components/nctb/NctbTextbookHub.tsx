import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  GraduationCap,
  Layers,
  PenTool,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getChaptersForGrade,
  getCreativeQuestionsForGrade,
  getModelTestsForGrade,
  getQuestionsForModelTest,
  getQuestionsForNctbChapter,
  NCTB_CREATIVE_QUESTIONS,
  NCTB_MODEL_TESTS,
  NctbChapter,
  NctbCreativeQuestion,
  NctbModelTestPreset,
  NctbPaperType,
} from '../../data/nctbCurriculumMap';
import { getDomainLabel, toBnNum } from '../../i18n/translations';
import { MathQuestion } from '../../types/mathmind';
import { recordLearningActivity, saveQuizAttempt } from '../../services/firestoreService';
import { requestStepByStepSolve } from '../../services/aiService';
import {
  checkAnswerDeterministic,
  getLocalizedQuestion,
  parseGradeLevel,
} from '../../utils/mathUtils';
import { MathRenderer } from '../common/MathRenderer';
import { QuestionVisualDiagram } from '../common/QuestionVisualDiagram';
import { useToast } from '../common/ToastContext';

type HubTab = 'chapters' | 'model_tests' | 'cq';

interface NctbTextbookHubProps {
  initialTab?: HubTab;
}

const CLASS_LIST = Array.from({ length: 12 }, (_, i) => i + 1);

const CLASS_LABEL_BN: Record<number, string> = {
  1: '১ম শ্রেণি',
  2: '২য় শ্রেণি',
  3: '৩য় শ্রেণি',
  4: '৪র্থ শ্রেণি',
  5: '৫ম শ্রেণি (বৃত্তি)',
  6: '৬ষ্ঠ শ্রেণি',
  7: '৭ম শ্রেণি',
  8: '৮ম শ্রেণি (বৃত্তি)',
  9: '৯ম শ্রেণি (SSC)',
  10: '১০ম শ্রেণি (SSC)',
  11: '১১শ শ্রেণি (HSC)',
  12: '১২শ শ্রেণি (HSC)',
};

function getBoardGradeBand(pct: number, isBn: boolean): { grade: string; note: string } {
  if (pct >= 80) return { grade: 'A+ (৫.০০)', note: isBn ? 'অসাধারণ বোর্ড প্রস্তুতি!' : 'Outstanding Board Readiness!' };
  if (pct >= 70) return { grade: 'A (৪.০০)', note: isBn ? 'খুব ভালো প্রস্তুতি, A+ এর কাছাকাছি।' : 'Strong score, close to A+!' };
  if (pct >= 60) return { grade: 'A- (৩.৫০)', note: isBn ? 'ভালো ভিত্তি, ভুল অধ্যায়গুলো ঝালিয়ে নাও।' : 'Solid base; review missed chapters.' };
  if (pct >= 50) return { grade: 'B (৩.০০)', note: isBn ? 'মধ্যম প্রস্তুতি; সূত্র ও অনুশীলন বাড়াও।' : 'Moderate readiness; practice more sets.' };
  if (pct >= 33) return { grade: 'C/D', note: isBn ? 'পাস মান; দুর্বল অধ্যায়গুলোতে ফোকাস করো।' : 'Passing mark; focus on core concepts.' };
  return { grade: 'F', note: isBn ? 'অধ্যায়ভিত্তিক মূল্যায়ন দিয়ে শুরু করা দরকার।' : 'Review foundational chapter exercises first.' };
}

export const NctbTextbookHub: React.FC<NctbTextbookHubProps> = ({
  initialTab = 'chapters',
}) => {
  const {
    firebaseUser,
    userAccount,
    studentProfile,
    allQuestions,
    quizAttempts,
    language,
  } = useAuth();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const isBn = language === 'bn';

  const profileGradeLevel = Math.max(1, Math.min(12, parseGradeLevel(studentProfile?.grade) || 5));

  const [selectedGrade, setSelectedGrade] = useState<number>(profileGradeLevel);
  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);
  const [paperFilter, setPaperFilter] = useState<'all' | NctbPaperType>('all');
  const [chapterSearch, setChapterSearch] = useState('');

  // Chapter Formula Drawer / Selected Chapter Practice
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [activeChapterQuiz, setActiveChapterQuiz] = useState<{
    chapter: NctbChapter;
    questions: MathQuestion[];
    answers: Record<string, string>;
    submitted: boolean;
  } | null>(null);

  // Timed Model Test Simulator State
  const [showAllGradeTests, setShowAllGradeTests] = useState(false);
  const [activeModelExam, setActiveModelExam] = useState<{
    preset: NctbModelTestPreset;
    questions: MathQuestion[];
    answers: Record<string, string>;
    currentIndex: number;
    secondsLeft: number;
    submitted: boolean;
  } | null>(null);

  // Creative Question (CQ) Interactive State
  const [showAllGradeCqs, setShowAllGradeCqs] = useState(false);
  const [selectedCqId, setSelectedCqId] = useState<string>(NCTB_CREATIVE_QUESTIONS[0].id);
  const [cqInputs, setCqInputs] = useState<Record<string, [string, string, string]>>({});
  const [cqShowSolutions, setCqShowSolutions] = useState<Record<string, boolean>>({});
  const [cqAiFeedback, setCqAiFeedback] = useState<Record<string, string>>({});
  const [cqAiLoadingIdx, setCqAiLoadingIdx] = useState<number | null>(null);

  useEffect(() => {
    setSelectedGrade(profileGradeLevel);
    setPaperFilter('all');
  }, [profileGradeLevel]);

  const chaptersForGrade = useMemo(() => {
    const list = getChaptersForGrade(selectedGrade);
    return list.filter((ch) => {
      if (paperFilter !== 'all' && ch.paper && ch.paper !== paperFilter) return false;
      const q = chapterSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        ch.titleBn.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        ch.summaryBn.toLowerCase().includes(q) ||
        ch.summaryEn.toLowerCase().includes(q)
      );
    });
  }, [selectedGrade, paperFilter, chapterSearch]);

  const completedChapterMap = useMemo(() => {
    const map = new Map<string, number>();
    quizAttempts.forEach((a) => {
      if (a.subskill) {
        const prev = map.get(a.subskill) || 0;
        map.set(a.subskill, Math.max(prev, a.accuracyPercent || 0));
      }
    });
    return map;
  }, [quizAttempts]);

  const visibleModelTests = useMemo(
    () =>
      showAllGradeTests
        ? NCTB_MODEL_TESTS
        : getModelTestsForGrade(selectedGrade),
    [selectedGrade, showAllGradeTests]
  );

  const visibleCreativeQuestions = useMemo(
    () =>
      showAllGradeCqs
        ? NCTB_CREATIVE_QUESTIONS
        : getCreativeQuestionsForGrade(selectedGrade),
    [selectedGrade, showAllGradeCqs]
  );

  useEffect(() => {
    if (visibleCreativeQuestions.length > 0 && !visibleCreativeQuestions.some((c) => c.id === selectedCqId)) {
      setSelectedCqId(visibleCreativeQuestions[0].id);
    }
  }, [visibleCreativeQuestions, selectedCqId]);

  // Countdown timer for Model Test
  useEffect(() => {
    if (!activeModelExam || activeModelExam.submitted) return;
    if (activeModelExam.secondsLeft <= 0) {
      handleSubmitModelExam();
      return;
    }
    const timer = setInterval(() => {
      setActiveModelExam((prev) =>
        prev && !prev.submitted
          ? { ...prev, secondsLeft: Math.max(0, prev.secondsLeft - 1) }
          : prev
      );
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModelExam?.submitted, activeModelExam?.secondsLeft]);

  const formatNum = (val: number | string) => (isBn ? toBnNum(val) : String(val));

  // Launch Chapter MCQ Practice
  const startChapterPractice = (chapter: NctbChapter) => {
    const qs = getQuestionsForNctbChapter(chapter, allQuestions, 8);
    if (qs.length === 0) {
      showToast(
        isBn ? 'এই অধ্যায়ের প্রশ্ন লোড করা যায়নি।' : 'No questions matched this chapter yet.',
        'info'
      );
      return;
    }
    setActiveChapterQuiz({
      chapter,
      questions: qs,
      answers: {},
      submitted: false,
    });
  };

  const submitChapterPractice = async () => {
    if (!activeChapterQuiz) return;
    const { chapter, questions, answers } = activeChapterQuiz;
    let correct = 0;
    questions.forEach((q) => {
      if (checkAnswerDeterministic(answers[q.id] || '', q.correctAnswer, q.correctAnswerBn)) {
        correct++;
      }
    });
    const pct = Math.round((correct / questions.length) * 100);
    const xp = correct * 15 + 15;
    setActiveChapterQuiz((prev) => (prev ? { ...prev, submitted: true } : prev));

    if (firebaseUser) {
      try {
        await saveQuizAttempt(firebaseUser.uid, {
          domain: chapter.domain,
          subskill: chapter.id,
          mode: 'topic',
          score: pct,
          totalQuestions: questions.length,
          accuracyPercent: pct,
          xpEarned: xp,
        });
        await recordLearningActivity({
          uid: firebaseUser.uid,
          fallbackAccount: userAccount,
          hasStudentProfile: Boolean(studentProfile),
          xpGain: xp,
          activityLabel: isBn
            ? `NCTB অধ্যায় ${toBnNum(chapter.chapterNumber)}: ${chapter.titleBn}`
            : `NCTB Ch ${chapter.chapterNumber}: ${chapter.titleEn}`,
          language,
        });
        showToast(
          isBn
            ? `অধ্যায় অনুশীলন সম্পন্ন: ${toBnNum(pct)}% (+${toBnNum(xp)} XP)`
            : `Chapter practice saved: ${pct}% (+${xp} XP)`,
          'success'
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Start Timed Model Test
  const startModelExam = (preset: NctbModelTestPreset) => {
    const targetGrade = Math.max(
      preset.gradeMin,
      Math.min(preset.gradeMax, selectedGrade)
    );
    const qs = getQuestionsForModelTest(preset, targetGrade, allQuestions);
    if (qs.length === 0) return;
    setActiveModelExam({
      preset,
      questions: qs,
      answers: {},
      currentIndex: 0,
      secondsLeft: preset.durationMinutes * 60,
      submitted: false,
    });
  };

  const handleSubmitModelExam = async () => {
    if (!activeModelExam || activeModelExam.submitted) return;
    const { preset, questions, answers } = activeModelExam;
    let correct = 0;
    questions.forEach((q) => {
      if (checkAnswerDeterministic(answers[q.id] || '', q.correctAnswer, q.correctAnswerBn)) {
        correct++;
      }
    });
    const pct = Math.round((correct / questions.length) * 100);
    const xp = correct * 18 + 25;
    setActiveModelExam((prev) => (prev ? { ...prev, submitted: true } : prev));

    if (firebaseUser) {
      try {
        await saveQuizAttempt(firebaseUser.uid, {
          domain: preset.focusDomains[0] || 'Mathematical Reasoning',
          subskill: preset.id,
          mode: 'timed',
          score: pct,
          totalQuestions: questions.length,
          accuracyPercent: pct,
          xpEarned: xp,
        });
        await recordLearningActivity({
          uid: firebaseUser.uid,
          fallbackAccount: userAccount,
          hasStudentProfile: Boolean(studentProfile),
          xpGain: xp,
          activityLabel: isBn ? preset.titleBn : preset.titleEn,
          language,
        });
        showToast(
          isBn
            ? `মডেল টেস্ট সম্পন্ন: ${toBnNum(correct)}/${toBnNum(questions.length)} (${toBnNum(pct)}%) · +${toBnNum(xp)} XP`
            : `Model Test completed: ${correct}/${questions.length} (${pct}%) · +${xp} XP`,
          'success'
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Creative Question (CQ) handlers
  const activeCq: NctbCreativeQuestion =
    visibleCreativeQuestions.find((c) => c.id === selectedCqId) ||
    visibleCreativeQuestions[0] ||
    NCTB_CREATIVE_QUESTIONS[0];

  const activeCqInputs = cqInputs[activeCq.id] || ['', '', ''];

  const handleCqPartInput = (idx: 0 | 1 | 2, val: string) => {
    const next: [string, string, string] = [...activeCqInputs] as [string, string, string];
    next[idx] = val;
    setCqInputs((prev) => ({ ...prev, [activeCq.id]: next }));
  };

  const verifyCqPartWithCoach = async (idx: 0 | 1 | 2) => {
    const part = activeCq.parts[idx];
    const studentVal = activeCqInputs[idx]?.trim() || '';
    const key = `${activeCq.id}_${idx}`;
    setCqAiLoadingIdx(idx);

    const quickExactMatch =
      studentVal.length > 0 &&
      checkAnswerDeterministic(studentVal, part.expectedAnswerHint, part.expectedAnswerHint);

    try {
      const res = await requestStepByStepSolve({
        problem: `${activeCq.stemEn} Question ${part.labelEn}: ${part.promptEn}${
          studentVal ? ` (Student wrote: ${studentVal})` : ''
        }`,
        grade: `Grade ${selectedGrade}`,
        language,
      });
      const stepLines = res.steps
        .slice(0, 3)
        .map((s) => `${s.stepNumber}. ${s.explanation}`)
        .join(' ');
      setCqAiFeedback((prev) => ({
        ...prev,
        [key]: `${
          quickExactMatch
            ? isBn
              ? 'সঠিক উত্তর!'
              : 'Correct answer!'
            : ''
        } ${stepLines} (${isBn ? 'চূড়ান্ত উত্তর:' : 'Final:'} ${res.finalAnswer})`.trim(),
      }));
    } catch {
      setCqAiFeedback((prev) => ({
        ...prev,
        [key]: quickExactMatch
          ? isBn
            ? `চমৎকার! আপনার উত্তর বোর্ড সমাধানের সাথে মিলেছে। (${part.solutionBn})`
            : `Great match! (${part.solutionEn})`
          : isBn
          ? `বোর্ড সমাধান নির্দেশিকা: ${part.solutionBn}`
          : `Board solution guide: ${part.solutionEn}`,
      }));
    } finally {
      setCqAiLoadingIdx(null);
    }
  };

  const completeCreativeQuestion = async () => {
    const matchedParts = activeCq.parts.filter((p, idx) =>
      checkAnswerDeterministic(
        activeCqInputs[idx] || '',
        p.expectedAnswerHint,
        p.expectedAnswerHint
      )
    ).length;
    const accuracy = matchedParts > 0 ? Math.round((matchedParts / 3) * 100) : 70;
    const xp = 35 + matchedParts * 10;

    setCqShowSolutions((prev) => ({ ...prev, [activeCq.id]: true }));

    if (firebaseUser) {
      try {
        await saveQuizAttempt(firebaseUser.uid, {
          domain: 'Mathematical Reasoning',
          subskill: activeCq.id,
          mode: 'challenge',
          score: accuracy,
          totalQuestions: 3,
          accuracyPercent: accuracy,
          xpEarned: xp,
        });
        await recordLearningActivity({
          uid: firebaseUser.uid,
          fallbackAccount: userAccount,
          hasStudentProfile: Boolean(studentProfile),
          xpGain: xp,
          activityLabel: isBn ? `সৃজনশীল (CQ): ${activeCq.titleBn}` : `CQ: ${activeCq.titleEn}`,
          language,
        });
        showToast(
          isBn
            ? `সৃজনশীল (CQ) প্র্যাকটিস সংরক্ষিত হয়েছে (+${toBnNum(xp)} XP)!`
            : `Creative Question (CQ) saved (+${xp} XP)!`,
          'success'
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border glass-panel-3d student-hero-gradient p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {isBn
                ? 'NCTB বোর্ড পাঠ্যবই ম্যাপ · ১ম থেকে ১২শ শ্রেণি'
                : 'NCTB Textbook Chapter Map · Class 1 to 12'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
            {isBn
              ? 'অধ্যায়ভিত্তিক বোর্ড পাঠ্যবই, মডেল টেস্ট ও সৃজনশীল (CQ) স্টুডিও'
              : 'Chapter-by-Chapter Textbook, Board Model Tests & CQ Studio'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {isBn
              ? 'স্কুলের বোর্ড বইয়ের প্রতিটি অধ্যায়ের সাথে মিলিয়ে সরাসরি MCQ অনুশীলন, বৃত্তি ও SSC/HSC মডেল টেস্ট এবং ক-খ-গ সৃজনশীল (CQ) সমাধান করো।'
              : 'Practice directly alongside your NCTB board textbook chapters, Scholarship / SSC / HSC timed model exams, and 10-mark Creative Questions (CQ).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums shrink-0">
          <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isBn ? 'নির্বাচিত শ্রেণি' : 'Selected Class'}
            </div>
            <div className="text-lg font-bold text-cyan-600 dark:text-cyan-400">
              {isBn ? CLASS_LABEL_BN[selectedGrade] : `Class ${selectedGrade}`}
            </div>
          </div>
          <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isBn ? 'মোট অধ্যায়' : 'Chapters'}
            </div>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {formatNum(getChaptersForGrade(selectedGrade).length)}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Class 1–12 Selector + Primary 3-Tab Switcher */}
      <div className="rounded-2xl border glass-panel-3d p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <GraduationCap className="w-4 h-4 text-cyan-500" />
            <span>
              {isBn ? 'শ্রেণি নির্বাচন করুন (১ম – ১২শ):' : 'Select NCTB Class (1–12):'}
            </span>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70">
            {(
              [
                {
                  id: 'chapters',
                  icon: Layers,
                  bn: 'পাঠ্যবই অধ্যায় ম্যাপ',
                  en: 'Chapter Map',
                },
                {
                  id: 'model_tests',
                  icon: Clock,
                  bn: 'বোর্ড ও বৃত্তি মডেল টেস্ট',
                  en: 'Board Model Tests',
                },
                {
                  id: 'cq',
                  icon: PenTool,
                  bn: 'সৃজনশীল (CQ) প্র্যাকটিস',
                  en: 'Creative Questions (CQ)',
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setActiveChapterQuiz(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {isBn ? tab.bn : tab.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Class 1-12 Button Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {CLASS_LIST.map((g) => {
            const isSelected = selectedGrade === g;
            const isProfileClass = profileGradeLevel === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setSelectedGrade(g);
                  setPaperFilter('all');
                  setActiveChapterQuiz(null);
                  setActiveModelExam(null);
                }}
                className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors font-mono tabular-nums ${
                  isSelected
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                    : isProfileClass
                    ? 'border-emerald-500/40 bg-emerald-500/5 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {isBn ? `${toBnNum(g)}ম` : `Cl ${g}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* === TAB 1: CHAPTER MAP & PRACTICE === */}
      {activeTab === 'chapters' && (
        <>
          {activeChapterQuiz ? (
            <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveChapterQuiz(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline mb-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {isBn ? 'অধ্যায় তালিকায় ফিরুন' : 'Back to Chapter Map'}
                  </button>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isBn
                      ? `অধ্যায় ${toBnNum(activeChapterQuiz.chapter.chapterNumber)}: ${activeChapterQuiz.chapter.titleBn}`
                      : `Chapter ${activeChapterQuiz.chapter.chapterNumber}: ${activeChapterQuiz.chapter.titleEn}`}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isBn ? CLASS_LABEL_BN[selectedGrade] : `Class ${selectedGrade}`} ·{' '}
                    {getDomainLabel(activeChapterQuiz.chapter.domain, language)} ·{' '}
                    {formatNum(activeChapterQuiz.questions.length)}{' '}
                    {isBn ? 'টি অধ্যায়ভিত্তিক প্রশ্ন' : 'chapter-matched questions'}
                  </p>
                </div>

                {!activeChapterQuiz.submitted ? (
                  <button
                    type="button"
                    onClick={submitChapterPractice}
                    className="px-4 py-2 rounded-lg text-white text-xs font-semibold glass-btn-3d"
                  >
                    {isBn ? 'অধ্যায় পরীক্ষা জমা দিন' : 'Submit Chapter Quiz'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startChapterPractice(activeChapterQuiz.chapter)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {isBn ? 'নতুন সেট অনুশীলন' : 'Practice New Set'}
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {activeChapterQuiz.questions.map((q, idx) => {
                  const loc = getLocalizedQuestion(q, language);
                  const chosen = activeChapterQuiz.answers[q.id] || '';
                  const isRight =
                    activeChapterQuiz.submitted &&
                    checkAnswerDeterministic(chosen, q.correctAnswer, q.correctAnswerBn);
                  return (
                    <div
                      key={q.id}
                      className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 glass-tile-3d space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                          <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2 tabular-nums">
                            {isBn ? `${toBnNum(idx + 1)}.` : `${idx + 1}.`}
                          </span>
                          <MathRenderer content={loc.prompt} />
                        </div>
                        {activeChapterQuiz.submitted && (
                          <span className="shrink-0">
                            {isRight ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <XCircle className="w-5 h-5 text-rose-500" />
                            )}
                          </span>
                        )}
                      </div>

                      <QuestionVisualDiagram q={q} language={language} />

                      {loc.options && loc.options.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {loc.options.map((opt) => {
                            const selected = chosen === opt;
                            const isCorrectOpt =
                              activeChapterQuiz.submitted &&
                              checkAnswerDeterministic(opt, q.correctAnswer, q.correctAnswerBn);
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={activeChapterQuiz.submitted}
                                onClick={() =>
                                  setActiveChapterQuiz((prev) =>
                                    prev
                                      ? { ...prev, answers: { ...prev.answers, [q.id]: opt } }
                                      : prev
                                  )
                                }
                                className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors ${
                                  isCorrectOpt
                                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                                    : selected
                                    ? activeChapterQuiz.submitted
                                      ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                                      : 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold'
                                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                }`}
                              >
                                <MathRenderer content={opt} />
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          disabled={activeChapterQuiz.submitted}
                          value={chosen}
                          onChange={(e) =>
                            setActiveChapterQuiz((prev) =>
                              prev
                                ? { ...prev, answers: { ...prev.answers, [q.id]: e.target.value } }
                                : prev
                            )
                          }
                          placeholder={isBn ? 'আপনার উত্তর লিখুন...' : 'Type your answer...'}
                          className="w-full max-w-sm px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                        />
                      )}

                      {activeChapterQuiz.submitted && (
                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {isBn ? 'ব্যাখ্যা:' : 'Explanation:'}
                          </span>{' '}
                          <MathRenderer content={loc.explanation} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Filter & Search Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedGrade >= 9 && (
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60">
                      {(selectedGrade <= 10
                        ? [
                            { id: 'all', bn: 'সব অধ্যায়', en: 'All' },
                            { id: 'general', bn: 'সাধারণ গণিত', en: 'General Math' },
                            { id: 'higher', bn: 'উচ্চতর গণিত', en: 'Higher Math' },
                          ]
                        : [
                            { id: 'all', bn: 'সব অধ্যায়', en: 'All' },
                            { id: 'paper1', bn: '১ম পত্র', en: '1st Paper' },
                            { id: 'paper2', bn: '২য় পত্র', en: '2nd Paper' },
                          ]
                      ).map((pf) => (
                        <button
                          key={pf.id}
                          type="button"
                          onClick={() => setPaperFilter(pf.id as 'all' | NctbPaperType)}
                          className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                            paperFilter === pf.id
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {isBn ? pf.bn : pf.en}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={chapterSearch}
                    onChange={(e) => setChapterSearch(e.target.value)}
                    placeholder={
                      isBn ? 'অধ্যায় বা বিষয় খুঁজুন...' : 'Search chapter or topic...'
                    }
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1425] text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 w-56"
                  />
                </div>
              </div>

              {/* Chapter Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {chaptersForGrade.map((ch) => {
                  const bestScore = completedChapterMap.get(ch.id);
                  const isExpanded = expandedChapterId === ch.id;
                  const formulas = isBn ? ch.keyFormulasBn : ch.keyFormulasEn;
                  const linkedCq = NCTB_CREATIVE_QUESTIONS.find((c) => c.chapterId === ch.id);

                  return (
                    <div
                      key={ch.id}
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 glass-panel-3d flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        {/* Clean unboxed editorial metadata row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">
                            {isBn
                              ? `অধ্যায় ${String(ch.chapterNumber).padStart(2, '0').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])}`
                              : `Chapter ${String(ch.chapterNumber).padStart(2, '0')}`}
                            {ch.paperLabelBn &&
                              ` · ${isBn ? ch.paperLabelBn : ch.paperLabelEn}`}
                            {` · ${getDomainLabel(ch.domain, language)}`}
                          </span>
                          <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400 font-semibold">
                            {bestScore !== undefined
                              ? isBn
                                ? `সেরা ${toBnNum(bestScore)}%`
                                : `Best ${bestScore}%`
                              : isBn
                              ? `গুরুত্ব ${toBnNum(ch.boardWeightPercent)}%`
                              : `Weight ${ch.boardWeightPercent}%`}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {isBn ? ch.titleBn : ch.titleEn}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {isBn ? ch.summaryBn : ch.summaryEn}
                        </p>

                        {isExpanded && formulas.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
                            <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                              {isBn ? 'মূল সূত্র ও মনে রাখার তথ্য:' : 'Key Textbook Formulas:'}
                            </div>
                            <ul className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-200">
                              {formulas.map((f, fIdx) => (
                                <li key={fIdx}>• {f}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setExpandedChapterId(isExpanded ? null : ch.id)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50"
                          >
                            {isExpanded
                              ? isBn
                                ? 'সূত্র লুকান'
                                : 'Hide Formulas'
                              : isBn
                              ? 'সূত্র দেখুন'
                              : 'Key Formulas'}
                          </button>

                          {linkedCq && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCqId(linkedCq.id);
                                setActiveTab('cq');
                              }}
                              className="px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                            >
                              {isBn ? 'সৃজনশীল (CQ)' : 'Solve CQ'}
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => startChapterPractice(ch)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold glass-btn-3d"
                        >
                          <Play className="w-3.5 h-3.5" />
                          {isBn ? 'অধ্যায় অনুশীলন' : 'Practice Chapter'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* === TAB 2: BOARD / SCHOLARSHIP / SSC-HSC MODEL TESTS === */}
      {activeTab === 'model_tests' && (
        <>
          {activeModelExam ? (
            <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
              {/* Exam Header + Timer */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <button
                    type="button"
                    onClick={() => setActiveModelExam(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline mb-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {isBn ? 'মডেল টেস্ট তালিকায় ফিরুন' : 'Back to Model Tests'}
                  </button>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isBn ? activeModelExam.preset.titleBn : activeModelExam.preset.titleEn}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isBn
                      ? activeModelExam.preset.boardPatternBn
                      : activeModelExam.preset.boardPatternEn}
                  </p>
                </div>

                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <div
                    className={`px-3.5 py-2 rounded-lg border text-sm font-bold flex items-center gap-2 ${
                      activeModelExam.secondsLeft < 120
                        ? 'border-rose-500/50 bg-rose-500/10 text-rose-500'
                        : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>
                      {formatNum(Math.floor(activeModelExam.secondsLeft / 60))}:
                      {formatNum(String(activeModelExam.secondsLeft % 60).padStart(2, '0'))}
                    </span>
                  </div>
                  {!activeModelExam.submitted && (
                    <button
                      type="button"
                      onClick={handleSubmitModelExam}
                      className="px-4 py-2 rounded-lg text-white text-xs font-semibold glass-btn-amber"
                    >
                      {isBn ? 'পরীক্ষা জমা দিন' : 'Finish & Grade'}
                    </button>
                  )}
                </div>
              </div>

              {activeModelExam.submitted ? (
                (() => {
                  const total = activeModelExam.questions.length;
                  const correct = activeModelExam.questions.filter((q) =>
                    checkAnswerDeterministic(
                      activeModelExam.answers[q.id] || '',
                      q.correctAnswer,
                      q.correctAnswerBn
                    )
                  ).length;
                  const pct = Math.round((correct / total) * 100);
                  const boardResult = getBoardGradeBand(pct, isBn);

                  return (
                    <div className="space-y-6">
                      <div className="p-5 rounded-xl border border-emerald-500/35 bg-emerald-500/5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {isBn ? 'বোর্ড মানের ফলাফল কার্ড' : 'Board Evaluation Report'}
                          </div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                            {isBn
                              ? `গ্রেড: ${boardResult.grade} · স্কোর ${toBnNum(correct)}/${toBnNum(total)} (${toBnNum(pct)}%)`
                              : `Grade: ${boardResult.grade} · Score ${correct}/${total} (${pct}%)`}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                            {boardResult.note}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => startModelExam(activeModelExam.preset)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold glass-btn-3d"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          {isBn ? 'পুনরায় মডেল টেস্ট দিন' : 'Retake Model Test'}
                        </button>
                      </div>

                      <div className="space-y-3">
                        {activeModelExam.questions.map((q, idx) => {
                          const loc = getLocalizedQuestion(q, language);
                          const ans = activeModelExam.answers[q.id] || '';
                          const ok = checkAnswerDeterministic(
                            ans,
                            q.correctAnswer,
                            q.correctAnswerBn
                          );
                          return (
                            <div
                              key={q.id}
                              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2 text-xs font-semibold">
                                <span className="text-slate-900 dark:text-white">
                                  {formatNum(idx + 1)}. <MathRenderer content={loc.prompt} />
                                </span>
                                {ok ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                                )}
                              </div>
                              <div className="text-xs text-slate-600 dark:text-slate-300">
                                {isBn ? 'সঠিক উত্তর:' : 'Correct:'}{' '}
                                <strong className="text-emerald-600 dark:text-emerald-400">
                                  <MathRenderer content={loc.correctAnswer} />
                                </strong>
                                {!ok && ans && (
                                  <span className="ml-3 text-rose-500">
                                    ({isBn ? 'আপনার উত্তর:' : 'Yours:'} {ans})
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                <MathRenderer content={loc.explanation} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Question Navigator */}
                  <div className="lg:col-span-4 space-y-3">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {isBn
                        ? `প্রশ্ন ন্যাভিগেটর (${toBnNum(
                            Object.keys(activeModelExam.answers).length
                          )}/${toBnNum(activeModelExam.questions.length)} উত্তর দেওয়া হয়েছে)`
                        : `Question Palette (${Object.keys(activeModelExam.answers).length}/${
                            activeModelExam.questions.length
                          } answered)`}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 font-mono tabular-nums">
                      {activeModelExam.questions.map((q, idx) => {
                        const isCurr = idx === activeModelExam.currentIndex;
                        const isAns = Boolean(activeModelExam.answers[q.id]?.trim());
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() =>
                              setActiveModelExam((prev) =>
                                prev ? { ...prev, currentIndex: idx } : prev
                              )
                            }
                            className={`py-2 rounded-lg border text-xs font-bold transition-colors ${
                              isCurr
                                ? 'border-cyan-500 bg-cyan-600 text-white'
                                : isAns
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {formatNum(idx + 1)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Exam Question */}
                  {(() => {
                    const q = activeModelExam.questions[activeModelExam.currentIndex];
                    const loc = getLocalizedQuestion(q, language);
                    const chosen = activeModelExam.answers[q.id] || '';
                    return (
                      <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-800 glass-tile-3d space-y-5">
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {isBn
                            ? `প্রশ্ন ${toBnNum(activeModelExam.currentIndex + 1)} / ${toBnNum(
                                activeModelExam.questions.length
                              )}`
                            : `Question ${activeModelExam.currentIndex + 1} of ${
                                activeModelExam.questions.length
                              }`}{' '}
                          · {getDomainLabel(q.domain, language)}
                        </div>

                        <div className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                          <MathRenderer content={loc.prompt} />
                        </div>

                        <QuestionVisualDiagram q={q} language={language} />

                        {loc.options && loc.options.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {loc.options.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setActiveModelExam((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          answers: { ...prev.answers, [q.id]: opt },
                                        }
                                      : prev
                                  )
                                }
                                className={`text-left px-4 py-3 rounded-xl border text-xs transition-colors ${
                                  chosen === opt
                                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold'
                                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                }`}
                              >
                                <MathRenderer content={opt} />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <input
                            type="text"
                            value={chosen}
                            onChange={(e) =>
                              setActiveModelExam((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      answers: { ...prev.answers, [q.id]: e.target.value },
                                    }
                                  : prev
                              )
                            }
                            placeholder={isBn ? 'আপনার উত্তর লিখুন...' : 'Enter answer...'}
                            className="w-full max-w-sm px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                          />
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
                          <button
                            type="button"
                            disabled={activeModelExam.currentIndex === 0}
                            onClick={() =>
                              setActiveModelExam((prev) =>
                                prev
                                  ? { ...prev, currentIndex: Math.max(0, prev.currentIndex - 1) }
                                  : prev
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            {isBn ? 'পূর্ববর্তী' : 'Previous'}
                          </button>

                          {activeModelExam.currentIndex < activeModelExam.questions.length - 1 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveModelExam((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        currentIndex: Math.min(
                                          prev.questions.length - 1,
                                          prev.currentIndex + 1
                                        ),
                                      }
                                    : prev
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                            >
                              {isBn ? 'পরবর্তী প্রশ্ন' : 'Next Question'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleSubmitModelExam}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold glass-btn-amber"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" />
                              {isBn ? 'পরীক্ষা শেষ করুন' : 'Submit Exam'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isBn
                    ? 'সময়সীমা ও বোর্ড/বৃত্তি/SSC-HSC মানের গ্রেডিংসহ পূর্ণাঙ্গ মডেল টেস্ট।'
                    : 'Timed Board, Scholarship, SSC, and HSC model exams with instant GPA-band grading.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllGradeTests((v) => !v)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-cyan-600 dark:text-cyan-400"
                >
                  {showAllGradeTests
                    ? isBn
                      ? 'শুধু বর্তমান শ্রেণির টেস্ট দেখুন'
                      : 'Only Current Class Tests'
                    : isBn
                    ? 'সব শ্রেণির মডেল টেস্ট দেখুন'
                    : 'View All Class Model Tests'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleModelTests.map((mt) => {
                  const pastBest = completedChapterMap.get(mt.id);
                  return (
                    <div
                      key={mt.id}
                      className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 glass-panel-3d flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{isBn ? mt.boardPatternBn : mt.boardPatternEn}</span>
                          {pastBest !== undefined && (
                            <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                              {isBn ? `সেরা ${toBnNum(pastBest)}%` : `Best ${pastBest}%`}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {isBn ? mt.titleBn : mt.titleEn}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {isBn ? mt.subtitleBn : mt.subtitleEn}
                        </p>
                        <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-1">
                          {isBn
                            ? `${toBnNum(mt.questionCount)}টি প্রশ্ন · ${toBnNum(mt.durationMinutes)} মিনিট`
                            : `${mt.questionCount} Questions · ${mt.durationMinutes} Minutes`}
                        </div>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => startModelExam(mt)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold glass-btn-amber"
                        >
                          <Play className="w-3.5 h-3.5" />
                          {isBn ? 'মডেল টেস্ট শুরু করুন' : 'Start Model Test'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* === TAB 3: CREATIVE QUESTIONS (CQ / সৃজনশীল) === */}
      {activeTab === 'cq' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* CQ List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isBn ? 'সৃজনশীল (CQ) প্রশ্নপত্র' : 'Creative Question Set'}
              </span>
              <button
                type="button"
                onClick={() => setShowAllGradeCqs((v) => !v)}
                className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                {showAllGradeCqs
                  ? isBn
                    ? 'শ্রেণি ফিল্টার'
                    : 'Match Class'
                  : isBn
                  ? 'সব শ্রেণির CQ'
                  : 'All CQs'}
              </button>
            </div>

            <div className="space-y-2">
              {visibleCreativeQuestions.map((cq) => {
                const isSelected = cq.id === activeCq.id;
                const doneScore = completedChapterMap.get(cq.id);
                return (
                  <button
                    key={cq.id}
                    type="button"
                    onClick={() => setSelectedCqId(cq.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10'
                        : 'border-slate-200 dark:border-slate-800 glass-tile-3d hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span className="truncate">
                        {isBn ? cq.examSourceBn : cq.examSourceEn}
                      </span>
                      {doneScore !== undefined && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between gap-2">
                      <span className="truncate">{isBn ? cq.titleBn : cq.titleEn}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active CQ Workspace */}
          <div className="lg:col-span-8 p-6 sm:p-7 rounded-2xl border glass-panel-3d space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                  {isBn ? activeCq.examSourceBn : activeCq.examSourceEn} ·{' '}
                  {isBn ? 'পূর্ণমান ১০ (২ + ৪ + ৪)' : 'Total 10 Marks (2 + 4 + 4)'}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {isBn ? activeCq.titleBn : activeCq.titleEn}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCqShowSolutions((prev) => ({
                    ...prev,
                    [activeCq.id]: !prev[activeCq.id],
                  }))
                }
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-cyan-500/50"
              >
                {cqShowSolutions[activeCq.id]
                  ? isBn
                    ? 'সমাধান লুকান'
                    : 'Hide Board Solutions'
                  : isBn
                  ? 'বোর্ড সমাধান ও নম্বর বণ্টন দেখুন'
                  : 'View Board Solutions & Rubric'}
              </button>
            </div>

            {/* Stem (উদ্দীপক) */}
            <div className="p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-1.5">
              <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                {isBn ? 'উদ্দীপক:' : 'Problem Stem:'}
              </div>
              <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                <MathRenderer content={isBn ? activeCq.stemBn : activeCq.stemEn} />
              </p>
            </div>

            {/* Sub-questions ক, খ, গ */}
            <div className="space-y-4">
              {activeCq.parts.map((part, idx) => {
                const pIdx = idx as 0 | 1 | 2;
                const val = activeCqInputs[pIdx] || '';
                const aiKey = `${activeCq.id}_${pIdx}`;
                const feedback = cqAiFeedback[aiKey];
                const showSol = Boolean(cqShowSolutions[activeCq.id]);
                const exactOk =
                  val.trim().length > 0 &&
                  checkAnswerDeterministic(
                    val,
                    part.expectedAnswerHint,
                    part.expectedAnswerHint
                  );

                return (
                  <div
                    key={part.labelEn}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                        <span className="font-mono text-amber-600 dark:text-amber-400 mr-2">
                          {isBn ? `${part.labelBn})` : `${part.labelEn}`}
                        </span>
                        <MathRenderer content={isBn ? part.promptBn : part.promptEn} />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {isBn ? `নম্বর: ${toBnNum(part.marks)}` : `${part.marks} marks`}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={val}
                        onChange={(e) => handleCqPartInput(pIdx, e.target.value)}
                        placeholder={
                          isBn
                            ? 'উত্তর বা চূড়ান্ত মান লিখুন...'
                            : 'Enter answer or final value...'
                        }
                        className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono focus:outline-none focus:border-cyan-500"
                      />

                      <button
                        type="button"
                        onClick={() => verifyCqPartWithCoach(pIdx)}
                        disabled={cqAiLoadingIdx === pIdx}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-semibold disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {cqAiLoadingIdx === pIdx
                          ? isBn
                            ? 'যাচাই হচ্ছে...'
                            : 'Checking...'
                          : isBn
                          ? 'উত্তর ও ধাপ যাচাই'
                          : 'Verify Steps'}
                      </button>
                    </div>

                    {exactOk && (
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isBn ? 'আপনার উত্তর বোর্ড মানের সাথে মিলেছে!' : 'Matches board answer key!'}
                      </div>
                    )}

                    {feedback && (
                      <div className="p-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        <MathRenderer content={feedback} />
                      </div>
                    )}

                    {showSol && (
                      <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {isBn ? 'পূর্ণাঙ্গ সমাধান:' : 'Model Solution:'}
                        </strong>{' '}
                        <MathRenderer content={isBn ? part.solutionBn : part.solutionEn} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={completeCreativeQuestion}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-xs font-semibold glass-btn-3d"
              >
                <Award className="w-4 h-4" />
                {isBn
                  ? 'সৃজনশীল (CQ) সমাধান সম্পন্ন ও সংরক্ষণ (+৩৫ XP)'
                  : 'Complete & Save CQ Practice (+35 XP)'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

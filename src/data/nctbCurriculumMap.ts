import { MathQuestion } from '../types/mathmind';
import { parseGradeLevel } from '../utils/mathUtils';

export type NctbPaperType = 'general' | 'higher' | 'paper1' | 'paper2';

export interface NctbChapter {
  id: string;
  gradeLevel: number; // 1..12
  chapterNumber: number;
  titleBn: string;
  titleEn: string;
  paper?: NctbPaperType;
  paperLabelBn?: string;
  paperLabelEn?: string;
  domain: string;
  keywords: string[];
  boardWeightPercent: number;
  summaryBn: string;
  summaryEn: string;
  keyFormulasBn: string[];
  keyFormulasEn: string[];
}

export interface NctbCreativeSubQuestion {
  labelBn: string; // ক, খ, গ
  labelEn: string; // (a), (b), (c)
  marks: number;
  promptBn: string;
  promptEn: string;
  expectedAnswerHint: string;
  solutionBn: string;
  solutionEn: string;
}

export interface NctbCreativeQuestion {
  id: string;
  chapterId: string;
  gradeMin: number;
  gradeMax: number;
  examSourceBn: string;
  examSourceEn: string;
  titleBn: string;
  titleEn: string;
  stemBn: string;
  stemEn: string;
  parts: [NctbCreativeSubQuestion, NctbCreativeSubQuestion, NctbCreativeSubQuestion];
}

export interface NctbModelTestPreset {
  id: string;
  gradeMin: number;
  gradeMax: number;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  boardPatternBn: string;
  boardPatternEn: string;
  questionCount: number;
  durationMinutes: number;
  focusDomains: string[];
}

function ch(
  gradeLevel: number,
  chapterNumber: number,
  titleBn: string,
  titleEn: string,
  domain: string,
  keywords: string[],
  boardWeightPercent: number,
  summaryBn: string,
  summaryEn: string,
  keyFormulasBn: string[],
  keyFormulasEn: string[],
  paper?: NctbPaperType
): NctbChapter {
  const paperLabels: Record<NctbPaperType, { bn: string; en: string }> = {
    general: { bn: 'সাধারণ গণিত', en: 'General Math' },
    higher: { bn: 'উচ্চতর গণিত', en: 'Higher Math' },
    paper1: { bn: 'উচ্চতর গণিত ১ম পত্র', en: 'Higher Math 1st Paper' },
    paper2: { bn: 'উচ্চতর গণিত ২য় পত্র', en: 'Higher Math 2nd Paper' },
  };
  return {
    id: `nctb-g${gradeLevel}-ch${chapterNumber}${paper ? `-${paper}` : ''}`,
    gradeLevel,
    chapterNumber,
    titleBn,
    titleEn,
    ...(paper
      ? {
          paper,
          paperLabelBn: paperLabels[paper].bn,
          paperLabelEn: paperLabels[paper].en,
        }
      : {}),
    domain,
    keywords,
    boardWeightPercent,
    summaryBn,
    summaryEn,
    keyFormulasBn,
    keyFormulasEn,
  };
}

export const NCTB_CHAPTERS: NctbChapter[] = [
  // === CLASS 1 ===
  ch(1, 1, 'তুলনা ও সংখ্যার ধারণা (১–১০)', 'Comparison & Numbers (1–10)', 'Number Sense', ['compare', 'count', 'number', 'small', 'big'], 18,
    'বস্তু গণনা, কম-বেশি তুলনা ও ১ থেকে ১০ পর্যন্ত সংখ্যা চেনা।',
    'Counting objects, comparing more/less, and reading numbers 1 to 10.',
    ['১ থেকে ১০ ক্রম: ১ < ২ < ৩ < ... < ১০'], ['Counting order: 1 < 2 < 3 < ... < 10']),
  ch(1, 2, 'যোগের ধারণা (১–১০)', 'Concept of Addition (1–10)', 'Number Operations', ['add', 'sum', 'plus', 'total'], 22,
    'একসাথে করা ও বাড়ানো অর্থে এক অঙ্কের যোগ শেখা।',
    'Combining sets and single-digit addition facts.',
    ['যোগফল = প্রথম সংখ্যা + দ্বিতীয় সংখ্যা', 'কোনো সংখ্যার সাথে ০ যোগ করলে সংখ্যাটিই থাকে'],
    ['Sum = Addend 1 + Addend 2', 'a + 0 = a']),
  ch(1, 3, 'বিয়োগের ধারণা (১–১০)', 'Concept of Subtraction (1–10)', 'Number Operations', ['subtract', 'minus', 'left', 'difference'], 20,
    'বাদ দেওয়া ও পার্থক্য বের করার মাধ্যমে বিয়োগ শেখা।',
    'Taking away and finding differences within 10.',
    ['বিয়োগফল = বিয়োজ্য − বিয়োজন', 'a − 0 = a এবং a − a = 0'],
    ['Difference = Minuend − Subtrahend', 'a − 0 = a and a − a = 0']),
  ch(1, 4, 'শূন্য (০) ও ১১–৫০ সংখ্যা', 'Zero (0) & Numbers 11–50', 'Number Sense', ['place', 'tens', 'ones', 'zero'], 16,
    'দশক ও একক গুচ্ছ বানিয়ে ৫০ পর্যন্ত সংখ্যা গঠন ও তুলনা।',
    'Grouping tens and ones to build and compare numbers up to 50.',
    ['১ দশক = ১০টি একক', '২৫ = ২ দশক + ৫ একক'],
    ['1 Ten = 10 Ones', '25 = 2 Tens + 5 Ones']),
  ch(1, 5, 'বাংলাদেশি মুদ্রা ও জ্যামিতিক আকৃতি', 'Bangladeshi Currency & Shapes', 'Geometry', ['shape', 'circle', 'triangle', 'square', 'taka', 'coin'], 24,
    'টাকা-পয়সা চেনা এবং গোল, তিনকোণা, চারকোণা আকৃতি শনাক্ত করা।',
    'Identifying Taka notes/coins and basic circle, triangle, square shapes.',
    ['ত্রিভুজের ৩টি বাহু ও ৩টি কোণ', 'বর্গক্ষেত্রের ৪টি সমান বাহু'],
    ['Triangle has 3 sides & 3 corners', 'Square has 4 equal sides']),

  // === CLASS 2 ===
  ch(2, 1, 'সংখ্যা ও স্থানীয় মান (১–১০০)', 'Numbers & Place Value (1–100)', 'Number Sense', ['place value', 'hundreds', 'tens', 'even', 'odd'], 16,
    '১০০ পর্যন্ত সংখ্যা পড়া, লেখা, জোড়-বিজোড় ও স্থানীয় মান।',
    'Reading, writing, odd/even classification, and place value up to 100.',
    ['জোড় সংখ্যা: ২, ৪, ৬, ৮, ...', 'বিজোড় সংখ্যা: ১, ৩, ৫, ৭, ...'],
    ['Even digits end in 0, 2, 4, 6, 8', 'Odd digits end in 1, 3, 5, 7, 9']),
  ch(2, 2, 'যোগ (হাতে রেখে ও দুই অঙ্কের)', 'Two-Digit Addition with Regrouping', 'Number Operations', ['addition', 'sum', 'carry', 'two-digit'], 20,
    'দুই অঙ্কের সংখ্যা হাতে রেখে যোগ এবং কথার অঙ্ক সমাধান।',
    'Adding 2-digit numbers with carrying and solving word problems.',
    ['এককের যোগফল ≥ ১০ হলে ১ দশক হাতে রাখতে হয়'],
    ['Carry 1 ten when ones sum reaches 10 or more']),
  ch(2, 3, 'বিয়োগ (হাতে রেখে)', 'Subtraction with Borrowing', 'Number Operations', ['subtract', 'borrow', 'difference'], 18,
    'দশকের ঘর থেকে ধার নিয়ে দুই অঙ্কের বিয়োগ ও কথার অঙ্ক।',
    'Subtracting 2-digit numbers using tens borrowing.',
    ['বিয়োজন + বিয়োগফল = বিয়োজ্য (উত্তর যাচাই)'],
    ['Check: Subtrahend + Difference = Minuend']),
  ch(2, 4, 'গুণ ও ভাগের প্রাথমিক ধারণা', 'Intro to Multiplication & Division', 'Number Operations', ['multiply', 'divide', 'times', 'equal', 'share'], 24,
    '১ থেকে ১০ ঘরের নামতা ও সমানভাবে ভাগ করার ধারণা।',
    'Times tables 1–10 and equal-sharing division.',
    ['গুণ হলো বারবার যোগের সংক্ষিপ্ত রূপ', 'ভাজ্য = ভাজক × ভাগফল'],
    ['Multiplication is repeated addition', 'Dividend = Divisor × Quotient']),
  ch(2, 5, 'ভগ্নাংশ ও পরিমাপ (দৈর্ঘ্য, সময়, মুদ্রা)', 'Fractions & Measurement (Time, Currency)', 'Measurement', ['fraction', 'half', 'quarter', 'time', 'clock', 'taka'], 22,
    'অর্ধেক (১/২), এক-চতুর্থাংশ (১/৪), ঘড়ির সময় ও টাকা-পয়সার হিসাব।',
    'Halves (1/2), quarters (1/4), telling time, and Taka calculations.',
    ['১ টাকা = ১০০ পয়সা', '১ দিন = ২৪ ঘণ্টা, ১ ঘণ্টা = ৬০ মিনিট'],
    ['1 Taka = 100 Poisha', '1 Day = 24 Hours, 1 Hour = 60 Minutes']),

  // === CLASS 3 ===
  ch(3, 1, 'সংখ্যা (১০,০০০ পর্যন্ত ও স্থানীয় মান)', 'Numbers up to 10,000 & Place Value', 'Number Sense', ['thousand', 'place', 'order', 'compare'], 14,
    'হাজার ও অযুতের ঘর, সংখ্যা ছোট-বড় সাজানো এবং ক্রমবাচক সংখ্যা।',
    'Thousands place value, ordering, and ordinal numbers.',
    ['১ হাজার = ১০ শতক = ১০০ দশক'], ['1 Thousand = 10 Hundreds = 100 Tens']),
  ch(3, 2, 'যোগ, বিয়োগ, গুণ ও ভাগের ব্যবহার', 'Four Operations & Word Problems', 'Number Operations', ['add', 'subtract', 'multiply', 'divide', 'remainder'], 26,
    'তিন ও চার অঙ্কের যোগ-বিয়োগ এবং ভাগশেষসহ ভাগ সমস্যা।',
    'Multi-digit arithmetic and division with remainders.',
    ['ভাজ্য = ভাজক × ভাগফল + ভাগশেষ (ভাগশেষ < ভাজক)'],
    ['Dividend = Divisor × Quotient + Remainder (Remainder < Divisor)']),
  ch(3, 3, 'ভগ্নাংশ (সমতুল, যোগ ও বিয়োগ)', 'Fractions (Equivalent, Add & Subtract)', 'Fractions, Decimals and Percentages', ['fraction', 'numerator', 'denominator', 'equivalent'], 20,
    'লব ও হর চেনা, সমতুল ভগ্নাংশ এবং সমহর বিশিষ্ট ভগ্নাংশের যোগ-বিয়োগ।',
    'Numerator, denominator, equivalent fractions, and like-denominator arithmetic.',
    ['ভগ্নাংশ = লব / হর', 'সমহর হলে লব সরাসরি যোগ বা বিয়োগ হয়'],
    ['Fraction = Numerator / Denominator', 'Like denominators: add/subtract numerators directly']),
  ch(3, 4, 'পরিমাপ (দৈর্ঘ্য, ওজন, সময়)', 'Measurement (Length, Mass & Time)', 'Measurement', ['meter', 'centimeter', 'gram', 'kilogram', 'hour', 'minute'], 20,
    'মিটার-সেন্টিমিটার, কিলোগ্রাম-গ্রাম এবং সময়ের একক রূপান্তর।',
    'Converting meters/cm, kg/g, and hours/minutes.',
    ['১ মিটার = ১০০ সেমি', '১ কেজি = ১০০০ গ্রাম', '১ মিনিট = ৬০ সেকেন্ড'],
    ['1 m = 100 cm', '1 kg = 1000 g', '1 min = 60 sec']),
  ch(3, 5, 'জ্যামিতি ও উপাত্ত বিন্যাস', 'Geometry & Data Handling', 'Geometry', ['angle', 'right angle', 'triangle', 'quadrilateral', 'tally'], 20,
    'রেখাংশ, সমকোণ-সূক্ষ্মকোণ-স্থূলকোণ, ত্রিভুজ, চতুর্ভুজ এবং ট্যালি চিহ্ন।',
    'Line segments, angles, triangles, quadrilaterals, and tally charts.',
    ['সমকোণ = ৯০°', 'একটি ত্রিভুজের ৩টি কোণ ও ৩টি বাহু থাকে'],
    ['Right angle = 90°', 'Every triangle has 3 sides and 3 angles']),

  // === CLASS 4 ===
  ch(4, 1, 'বড় সংখ্যা ও স্থানীয় মান (কোটি পর্যন্ত)', 'Large Numbers & Place Value', 'Number Sense', ['lakh', 'crore', 'place', 'comparison'], 12,
    'লক্ষ ও নিযুতসহ বড় সংখ্যা পড়া, লেখা ও তুলনা করা।',
    'Reading, writing, and comparing multi-digit numbers up to Crores.',
    ['১ লক্ষ = ১০০ হাজার', '১ কোটি = ১০০ লক্ষ'],
    ['1 Lakh = 100,000', '1 Crore = 100 Lakhs']),
  ch(4, 2, 'গাণিতিক প্রতীক ও খোলা বাক্য', 'Math Symbols & Open Sentences', 'Algebraic Thinking', ['symbol', 'equation', 'sentence', 'bracket'], 14,
    'সম্পর্ক প্রতীক (=, <, >) ও অজানা সংখ্যা বিশিষ্ট খোলা বাক্য সমাধান।',
    'Relation symbols and solving simple open number sentences.',
    ['বন্ধনী থাকলে আগে প্রথম বন্ধনীর () কাজ করতে হয়'],
    ['Evaluate operations inside parentheses () first']),
  ch(4, 3, 'গুণিতক ও গুণনীয়ক (গ.সা.গু ও ল.সা.গু)', 'Factors, Multiples, HCF & LCM', 'Number Operations', ['factor', 'multiple', 'prime', 'hcf', 'lcm', 'gcd'], 22,
    'মৌলিক সংখ্যা চেনা, গ.সা.গু ও ল.সা.গু নির্ণয় ও বাস্তব সমস্যার সমাধান।',
    'Prime numbers, finding HCF/GCD & LCM for word problems.',
    ['গুণনীয়ক সংখ্যাকে নিঃশেষে ভাগ করে', 'দুইটি সংখ্যার গুণফল = গ.সা.গু × ল.সা.গু'],
    ['Factors divide evenly', 'Product of two numbers = HCF × LCM']),
  ch(4, 4, 'সাধারণ ও দশমিক ভগ্নাংশ', 'Common & Decimal Fractions', 'Fractions, Decimals and Percentages', ['fraction', 'decimal', 'mixed', 'improper'], 26,
    'প্রকৃত, অপ্রকৃত, মিশ্র ভগ্নাংশ ও দশমিক সংখ্যার যোগ-বিয়োগ।',
    'Proper, improper, mixed fractions and decimal addition/subtraction.',
    ['অপ্রকৃত ভগ্নাংশে লব ≥ হর', '০.১ = ১/১০, ০.০১ = ১/১০০'],
    ['Improper fraction: Numerator ≥ Denominator', '0.1 = 1/10, 0.01 = 1/100']),
  ch(4, 5, 'পরিমাপ, রেখা-কোণ ও ত্রিভুজ', 'Measurement, Lines, Angles & Triangles', 'Geometry', ['area', 'perimeter', 'angle', 'triangle', 'degree'], 26,
    'পরিসীমা ও ক্ষেত্রফল নির্ণয়, চাঁদার সাহায্যে কোণ মাপা ও ত্রিভুজের প্রকারভেদ।',
    'Perimeter, area of rectangles, protractor angle measurement, and triangles.',
    ['আয়তের ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ', 'পরিসীমা = ২ × (দৈর্ঘ্য + প্রস্থ)'],
    ['Area = Length × Width', 'Perimeter = 2 × (Length + Width)']),

  // === CLASS 5 (Primary Scholarship Focus) ===
  ch(5, 1, 'চার প্রক্রিয়া সম্পর্কিত সমস্যাবলি', 'Four Operations & Order (BODMAS)', 'Number Operations', ['bodmas', 'bracket', 'word problem', 'unitary'], 16,
    'বন্ধনীর নিয়ম (BODMAS) ও ঐকিক নিয়মের মাধ্যমে বহুধাপী সমস্যা সমাধান।',
    'Order of operations with brackets and multi-step unitary problems.',
    ['বন্ধনীর ক্রম: ( ) তারপর { } তারপর [ ]', 'আগে ভাগ, পরে গুণ, শেষে যোগ-বিয়োগ'],
    ['Order: Brackets → Division/Multiplication → Addition/Subtraction']),
  ch(5, 2, 'গুণিতক ও গুণনীয়ক (গ.সা.গু ও ল.সা.গু)', 'HCF & LCM Applications (Scholarship)', 'Number Operations', ['hcf', 'lcm', 'gcd', 'prime', 'remainder'], 16,
    'সর্বাধিক ও ক্ষুদ্রতম ভাগ-বণ্টন সংক্রান্ত গ.সা.গু ও ল.সা.গু-এর বৃত্তি মানের সমস্যা।',
    'Scholarship-level word problems using HCF and LCM.',
    ['সর্ববৃহৎ সংখ্যা বা সমান ভাগে গ.সা.গু', 'ন্যূনতম বা একসাথে মিলিত সময়ে ল.সা.গু'],
    ['Use HCF for greatest equal group; LCM for simultaneous cycles']),
  ch(5, 3, 'ভগ্নাংশ ও দশমিক ভগ্নাংশের গুণ-ভাগ', 'Fractions & Decimals Multiplication/Division', 'Fractions, Decimals and Percentages', ['fraction', 'decimal', 'multiply', 'divide'], 18,
    'ভগ্নাংশের গুণ-ভাগ, "এর" (of) কাজ এবং দশমিক সংখ্যার গুণ-ভাগ।',
    'Multiplying/dividing fractions and decimal numbers.',
    ['ভাগ চিহ্ন গুণে নিলে ভাজক উল্টে যায়: (a/b) ÷ (c/d) = (a/b) × (d/c)'],
    ['Invert divisor to multiply: (a/b) ÷ (c/d) = (a/b) × (d/c)']),
  ch(5, 4, 'গড় ও শতকরা (লাভ-ক্ষতি ও মুনাফা)', 'Average & Percentage (Profit, Loss, Interest)', 'Fractions, Decimals and Percentages', ['average', 'percent', 'profit', 'loss', 'interest'], 20,
    'গড় নির্ণয়, শতকরা রূপান্তর, শতকরা লাভ-ক্ষতি ও সরল মুনাফা।',
    'Mean average, percentage conversion, profit/loss %, and simple interest.',
    ['গড় = রাশিগুলোর যোগফল ÷ রাশির সংখ্যা', 'বার্ষিক মুনাফা I = (আসল × হার × সময়) / ১০০'],
    ['Average = Sum ÷ Count', 'Simple Interest I = (P × R × T) / 100']),
  ch(5, 5, 'জ্যামিতি (চতুর্ভুজ ও বৃত্ত) ও পরিমাপ', 'Geometry (Quadrilaterals, Circle) & Area', 'Geometry', ['triangle', 'parallelogram', 'rhombus', 'circle', 'area'], 18,
    'সামান্তরিক, রম্বস, ট্রাপিজিয়াম, বৃত্তের ব্যাস-ব্যাসার্ধ ও ত্রিভুজের ক্ষেত্রফল।',
    'Parallelogram, rhombus, circle diameter/radius, and triangle area.',
    ['ত্রিভুজের ক্ষেত্রফল = (ভূমি × উচ্চতা) ÷ ২', 'ব্যাস = ২ × ব্যাসার্ধ'],
    ['Triangle Area = (Base × Height) ÷ 2', 'Diameter = 2 × Radius']),
  ch(5, 6, 'সময় ও উপাত্ত বিন্যস্তকরণ', 'Time & Data Organization', 'Data Handling and Statistics', ['leap year', 'decade', 'century', 'histogram', 'data'], 12,
    'অধিবর্ষ (Leap Year), যুগ-শতাব্দী, ২৪ ঘণ্টার সময় ও আয়তলেখ।',
    'Leap years, 24-hour clock conversions, and frequency histograms.',
    ['৪ দিয়ে বিভাজ্য সাল অধিবর্ষ (শতাব্দী হলে ৪০০ দিয়ে বিভাজ্য)'],
    ['Leap year is divisible by 4 (centuries by 400)']),

  // === CLASS 6 ===
  ch(6, 1, 'স্বাভাবিক সংখ্যা ও ভগ্নাংশ (বিভাজ্যতা)', 'Whole Numbers, Divisibility & Fractions', 'Number Operations', ['divisibility', 'prime', 'fraction', 'lcm', 'hcf'], 18,
    '২, ৩, ৪, ৫, ৬, ৯ দ্বারা বিভাজ্যতার নিয়ম এবং মৌলিক-যৌগিক সংখ্যা।',
    'Divisibility rules (2, 3, 4, 5, 6, 9) and HCF/LCM.',
    ['অঙ্কগুলোর যোগফল ৩ দ্বারা বিভাজ্য হলে সংখ্যাটি ৩ দ্বারা বিভাজ্য'],
    ['Divisible by 3 if sum of digits is divisible by 3']),
  ch(6, 2, 'অনুপাত ও শতকরা', 'Ratio & Percentage', 'Ratio and Proportion', ['ratio', 'percent', 'proportion', 'equivalent'], 18,
    'সরল অনুপাত, ব্যস্ত অনুপাত, মিশ্র অনুপাত এবং ঐকিক নিয়মে শতকরা।',
    'Simple, inverse, compound ratios and percentage applications.',
    ['অনুপাত a : b = a/b', 'শতকরা = (অংশ ÷ মোট) × ১০০%'],
    ['Ratio a:b = a/b', 'Percentage = (Part / Whole) × 100%']),
  ch(6, 3, 'পূর্ণসংখ্যা (ঋণাত্মক ও ধনাত্মক সংখ্যা)', 'Integers (Positive & Negative)', 'Number Sense', ['integer', 'negative', 'number line', 'opposite'], 14,
    'সংখ্যারেখায় পূর্ণসংখ্যার অবস্থান, যোগাত্মক বিপরীত ও পূর্ণসংখ্যার যোগ-বিয়োগ।',
    'Number line representation, additive inverses, and integer operations.',
    ['(−a) + a = 0', '−(−a) = +a'],
    ['(−a) + a = 0', '−(−a) = +a']),
  ch(6, 4, 'বীজগণিতীয় রাশি ও সরল সমীকরণ', 'Algebraic Expressions & Simple Equations', 'Algebraic Thinking', ['algebra', 'variable', 'coefficient', 'equation', 'solve'], 26,
    'চলক, সহগ, সূচক, সদৃশ-বিসদৃশ পদ এবং এক চলক বিশিষ্ট সরল সমীকরণ সমাধান।',
    'Variables, coefficients, like terms, and solving linear equations.',
    ['সদৃশ পদ: একই চলক ও ঘাত বিশিষ্ট পদ', 'x + a = b ⇒ x = b − a'],
    ['Combine like terms with identical variables & powers', 'x + a = b ⇒ x = b − a']),
  ch(6, 5, 'জ্যামিতির মৌলিক ধারণা ও তথ্য-উপাত্ত', 'Basic Geometry & Statistics (Mean, Median)', 'Geometry', ['angle', 'supplementary', 'complementary', 'mean', 'median', 'mode'], 24,
    'পূরক ও সম্পূরক কোণ, বিপ্রতীপ কোণ, ত্রিভুজের কোণের সমষ্টি ও গড়-মধ্যক-প্রচুরক।',
    'Complementary/supplementary angles, vertical angles, mean, median & mode.',
    ['পূরক কোণদ্বয়ের সমষ্টি = ৯০°', 'সম্পূরক কোণদ্বয়ের সমষ্টি = ১৮০°', 'ত্রিভুজের তিন কোণের সমষ্টি = ১৮০°'],
    ['Complementary sum = 90°', 'Supplementary sum = 180°', 'Triangle angles sum = 180°']),

  // === CLASS 7 ===
  ch(7, 1, 'মূলদ ও অমূলদ সংখ্যা (বর্গমূল)', 'Rational & Irrational Numbers (Square Roots)', 'Number Sense', ['square', 'root', 'rational', 'irrational'], 16,
    'পূর্ণবর্গ সংখ্যা, ভাগ প্রক্রিয়ায় বর্গমূল নির্ণয় এবং মূলদ-অমূলদ পার্থক্য।',
    'Perfect squares, finding square roots, and rational vs irrational numbers.',
    ['√(a × b) = √a × √b', 'দুইটি বর্গসংখ্যার মধ্যে সম্পর্ক'],
    ['√(a × b) = √a × √b']),
  ch(7, 2, 'সমানুপাত, লাভ-ক্ষতি ও পরিমাপ', 'Proportion, Profit-Loss & Measurement', 'Ratio and Proportion', ['proportion', 'profit', 'loss', 'area', 'volume'], 20,
    'ক্রমিক সমানুপাত, সময়-কাজ, ট্রেন-নৌকা, এবং সামান্তরিক ও ঘনবস্তুর পরিমাপ।',
    'Continued proportion, rate problems, and area/volume mensuration.',
    ['প্রান্তীয় রাশির গুণফল = মধ্যরাশির গুণফল', 'লাভ% = (লাভ ÷ ক্রয়মূল্য) × ১০০'],
    ['Product of extremes = Product of means', 'Profit% = (Profit / Cost) × 100']),
  ch(7, 3, 'বীজগণিতীয় রাশির গুণ, ভাগ ও সূত্রাবলি', 'Algebraic Products, Division & Identities', 'Algebraic Thinking', ['identity', 'expand', 'factor', 'algebra'], 26,
    'বীজগণিতীয় বর্গ সূত্র (a+b)², (a−b)², a²−b² এবং উৎপাদকে বিশ্লেষণ।',
    'Algebraic identities for squares and difference of two squares.',
    ['(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²', 'a² − b² = (a + b)(a − b)'],
    ['(a + b)² = a² + 2ab + b²', '(a − b)² = a² − 2ab + b²', 'a² − b² = (a + b)(a − b)']),
  ch(7, 4, 'বীজগণিতীয় ভগ্নাংশ ও সরল সমীকরণ', 'Algebraic Fractions & Linear Equations', 'Algebraic Thinking', ['fraction', 'equation', 'graph', 'coordinate'], 18,
    'বীজগণিতীয় ভগ্নাংশের লঘিষ্ঠকরণ, যোগ-বিয়োগ ও প্রতিসাম্য বিধি প্রয়োগ।',
    'Simplifying algebraic fractions and solving equations.',
    ['লব ও হরের সাধারণ উৎপাদক বাদ দিয়ে লঘিষ্ঠ আকার হয়'],
    ['Cancel common factors from numerator and denominator']),
  ch(7, 5, 'সমান্তরাল সরলরেখা, ত্রিভুজ ও সর্বসমতা', 'Parallel Lines, Triangles & Congruence', 'Geometry', ['parallel', 'alternate', 'congruent', 'triangle'], 20,
    'একান্তর ও অনুরূপ কোণ, ত্রিভুজের সর্বসমতার শর্ত (SSS, SAS, ASA) এবং ত্রিভুজ অঙ্কন।',
    'Alternate/corresponding angles and triangle congruence criteria.',
    ['দুইটি সমান্তরাল রেখার ছেদক দ্বারা সৃষ্ট একান্তর কোণসমূহ সমান'],
    ['Alternate interior angles between parallel lines are equal']),

  // === CLASS 8 (Junior Scholarship Focus) ===
  ch(8, 1, 'প্যাটার্ন ও গাণিতিক ক্রম', 'Patterns & Number Sequences', 'Pattern and Sequence', ['pattern', 'fibonacci', 'magic square', 'sequence'], 12,
    'মৌলিক সংখ্যা, ফিবোনাচ্চি ধারা, ম্যাজিক বর্গ এবং সংখ্যার বীজগাণিতিক রাশি গঠন।',
    'Fibonacci sequences, magic squares, and general nth term rules.',
    ['স্বাভাবিক সংখ্যার যোগফল = n(n + 1)/2', 'প্রথম n টি বিজোড় সংখ্যার যোগফল = n²'],
    ['Sum of first n integers = n(n + 1)/2', 'Sum of first n odd integers = n²']),
  ch(8, 2, 'মুনাফা (সরল ও চক্রবৃদ্ধি মুনাফা)', 'Profit, Simple & Compound Interest', 'Fractions, Decimals and Percentages', ['interest', 'compound', 'principal', 'profit'], 18,
    'ব্যাংকিং মুনাফা, আসল, মুনাফার হার এবং চক্রবৃদ্ধি মূলধন নির্ণয়।',
    'Simple interest, compound interest, principal, and rate calculations.',
    ['সরল মুনাফা I = Pnr', 'চক্রবৃদ্ধি মূলধন C = P(1 + r)ⁿ'],
    ['Simple Interest I = Pnr', 'Compound Amount C = P(1 + r)ⁿ']),
  ch(8, 3, 'বীজগণিতীয় সূত্রাবলি (ঘন সূত্র ও উৎপাদক)', 'Cubic Identities & Factorization', 'Algebraic Thinking', ['cube', 'factor', 'hcf', 'lcm', 'identity'], 20,
    '(a+b)³, a³+b³, উৎপাদক বিশ্লেষণ, এবং বীজগাণিতিক রাশির গ.সা.গু ও ল.সা.গু।',
    'Cubic algebraic formulas, factorization, and polynomial HCF/LCM.',
    ['(a + b)³ = a³ + 3a²b + 3ab² + b³', 'a³ + b³ = (a + b)(a² − ab + b²)', 'a³ − b³ = (a − b)(a² + ab + b²)'],
    ['(a + b)³ = a³ + 3a²b + 3ab² + b³', 'a³ ± b³ = (a ± b)(a² ∓ ab + b²)']),
  ch(8, 4, 'সরল সহসমীকরণ ও সেট (Set)', 'Simultaneous Equations & Set Theory', 'Algebraic Thinking', ['simultaneous', 'set', 'subset', 'union', 'intersection'], 18,
    'প্রতিস্থাপন ও অপনয়ন পদ্ধতিতে সমীকরণ সমাধান এবং সংযোগ ও ছেদ সেট।',
    'Substitution & elimination methods and Venn diagram set operations.',
    ['n(A ∪ B) = n(A) + n(B) − n(A ∩ B)', 'n উপাদান বিশিষ্ট সেটের উপসেট সংখ্যা = 2ⁿ'],
    ['|A ∪ B| = |A| + |B| − |A ∩ B|', 'Number of subsets = 2ⁿ']),
  ch(8, 5, 'চতুর্ভুজ, পিথাগোরাসের উপপাদ্য ও বৃত্ত', 'Quadrilaterals, Pythagoras & Circle', 'Geometry', ['pythagoras', 'circle', 'circumference', 'area', 'quadrilateral'], 20,
    'সমকোণী ত্রিভুজে পিথাগোরাসের উপপাদ্য, বৃত্তের পরিধি-ক্ষেত্রফল ও চতুর্ভুজের ধর্ম।',
    'Pythagorean theorem, circle circumference & area, quadrilateral properties.',
    ['অতিভুজ² = লম্ব² + ভূমি² (c² = a² + b²)', 'বৃত্তের পরিধি = 2πr, ক্ষেত্রফল = πr²'],
    ['c² = a² + b²', 'Circumference = 2πr, Circle Area = πr²']),
  ch(8, 6, 'তথ্য ও উপাত্ত (গড়, মধ্যক ও পাইচিত্র)', 'Statistics (Mean, Median & Pie Chart)', 'Data Handling and Statistics', ['mean', 'median', 'mode', 'pie chart', 'histogram'], 12,
    'সারণি থেকে গড়, মধ্যক, প্রচুরক ও বৃত্তকলার কোণ বের করে পাইচিত্র অঙ্কন।',
    'Grouped frequency tables, mean, median, and pie-chart angles.',
    ['পাইচিত্রে কেন্দ্রীয় কোণ = (শ্রেণির গণসংখ্যা ÷ মোট গণসংখ্যা) × ৩৬০°'],
    ['Pie chart angle = (Frequency / Total) × 360°']),

  // === CLASS 9–10 (SSC General & Higher Math) ===
  ch(9, 1, 'বাস্তব সংখ্যা, সেট ও ফাংশন', 'Real Numbers, Sets & Functions', 'Algebraic Thinking', ['set', 'function', 'rational', 'domain', 'range'], 12,
    'মূলদ-অমূলদ প্রমাণ, অন্বয়, ডোমেন-রেঞ্জ ও সার্বিক ফাংশন।',
    'Real number proofs, relations, functions, domain & range.',
    ['P(A) এর উপাদান সংখ্যা = 2ⁿ', 'f(x) এক-এক ফাংশন যদি f(a)=f(b) ⇒ a=b'],
    ['|P(A)| = 2ⁿ', 'One-to-one: f(a) = f(b) ⇒ a = b'], 'general'),
  ch(9, 2, 'বীজগাণিতিক রাশি, সূচক ও লগারিদম', 'Algebraic Expressions, Exponents & Logarithms', 'Algebraic Thinking', ['exponent', 'logarithm', 'log', 'power', 'root'], 18,
    'উৎপাদক, ভাগশেষ উপপাদ্য, সূচক বিধি এবং লগারিদমের রূপান্তর।',
    'Remainder theorem, laws of indices, and logarithms.',
    ['aᵐ × aⁿ = aᵐ⁺ⁿ', 'logₐ(MN) = logₐM + logₐN', 'aˣ = N ⇔ x = logₐN'],
    ['aᵐ × aⁿ = aᵐ⁺ⁿ', 'logₐ(MN) = logₐM + logₐN', 'aˣ = N ⇔ x = logₐN'], 'general'),
  ch(9, 3, 'জ্যামিতি ও বৃত্ত (উপপাদ্য ও সম্পাদ্য)', 'Geometry & Circle Theorems (SSC)', 'Geometry', ['circle', 'tangent', 'chord', 'angle', 'cyclic'], 20,
    'বৃত্তের জ্যা, কেন্দ্রস্থ কোণ, বৃত্তস্থ কোণ এবং বৃত্তস্থ চতুর্ভুজের উপপাদ্য।',
    'Chords, central vs inscribed angles, tangents, and cyclic quadrilaterals.',
    ['কেন্দ্রস্থ কোণ = ২ × বৃত্তস্থ কোণ', 'বৃত্তস্থ চতুর্ভুজের বিপরীত কোণদ্বয়ের সমষ্টি ১৮০°'],
    ['Central angle = 2 × Inscribed angle', 'Opposite angles of cyclic quadrilateral sum to 180°'], 'general'),
  ch(9, 4, 'ত্রিকোণমিতিক অনুপাত ও দূরত্ব-উচ্চতা', 'Trigonometry & Heights and Distances', 'Trigonometry', ['sin', 'cos', 'tan', 'angle', 'elevation', 'height'], 20,
    'sin, cos, tan অভেদাবলি এবং উন্নতি-অবনতি কোণের সাহায্যে উচ্চতা নির্ণয়।',
    'Trigonometric identities and elevation/depression word problems.',
    ['sin²θ + cos²θ = 1', 'sec²θ − tan²θ = 1', 'tanθ = লম্ব / ভূমি'],
    ['sin²θ + cos²θ = 1', 'sec²θ − tan²θ = 1', 'tanθ = Opposite / Adjacent'], 'general'),
  ch(9, 5, 'সসীম ধারা (সমান্তর ও গুণোত্তর ধারা)', 'Finite Series (AP & GP)', 'Algebraic Thinking', ['series', 'arithmetic', 'geometric', 'sum', 'term'], 15,
    'সমান্তর ধারার n-তম পদ ও সমষ্টি এবং গুণোত্তর ধারার সূত্র প্রয়োগ।',
    'Arithmetic and geometric progressions, nth term & partial sums.',
    ['সমান্তর: Tₙ = a + (n−1)d, Sₙ = (n/2){2a + (n−1)d}', 'গুণোত্তর: Tₙ = arⁿ⁻¹'],
    ['AP: Tₙ = a + (n−1)d', 'GP: Tₙ = arⁿ⁻¹, Sₙ = a(rⁿ − 1)/(r − 1)'], 'general'),
  ch(9, 6, 'পরিমিতি ও পরিসংখ্যান (মধ্যক, প্রচুরক)', 'Mensuration & SSC Statistics', 'Data Handling and Statistics', ['cylinder', 'cone', 'sphere', 'median', 'mode', 'ogive'], 15,
    'বেলন, কোণক, গোলকের আয়তন-ক্ষেত্রফল ও শ্রেণিবিন্যস্ত উপাত্তের মধ্যক-প্রচুরক।',
    'Cylinders, cones, spheres, and grouped median/mode formulas.',
    ['মধ্যক = L + (n/2 − F_c) × (h / f_m)', 'প্রচুরক = L + {f₁ / (f₁ + f₂)} × h'],
    ['Median = L + (n/2 − F_c)(h / f_m)', 'Mode = L + (f₁/(f₁ + f₂))h'], 'general'),

  // === CLASS 10 (SSC Exam Board Focus — General + Higher Math) ===
  ch(10, 1, 'এক চলকবিশিষ্ট ও দ্বিঘাত সমীকরণ', 'Linear & Quadratic Equations (SSC)', 'Algebraic Thinking', ['quadratic', 'roots', 'discriminant', 'equation'], 16,
    'সমীকরণের মূল, নিশ্চায়ক (b² − 4ac) ও বাস্তব ভিত্তিক সমীকরণ গঠন।',
    'Quadratic formula, discriminants, and modeling word problems.',
    ['x = {−b ± √(b² − 4ac)} / 2a', 'নিশ্চায়ক D = b² − 4ac ≥ 0 হলে মূল বাস্তব'],
    ['x = (−b ± √(b² − 4ac)) / 2a', 'Real roots when b² − 4ac ≥ 0'], 'general'),
  ch(10, 2, 'বৃত্ত, স্পর্শক ও জ্যামিতিক প্রমাণ', 'Circles, Tangents & Geometric Proofs', 'Geometry', ['tangent', 'circle', 'chord', 'triangle', 'similarity'], 18,
    'বৃত্তের স্পর্শক সংক্রান্ত উপপাদ্য ও ত্রিভুজের সদৃশকোণী অনুপাত।',
    'Tangent theorems, secants, and similar triangle ratios.',
    ['স্পর্শক স্পর্শবিন্দুগামী ব্যাসার্ধের ওপর লম্ব'],
    ['Tangent is perpendicular to the radius at the point of contact'], 'general'),
  ch(10, 3, 'ত্রিকোণমিতি ও পরিমিতি (SSC বোর্ড মান)', 'Trigonometry & Mensuration (SSC Board)', 'Trigonometry', ['sin', 'cos', 'tan', 'prism', 'cylinder', 'area'], 20,
    '০°–৯০° কোণের মান, ত্রিকোণমিতিক প্রমাণ এবং ঘনবস্তুর সমগ্রতলের ক্ষেত্রফল।',
    'Standard trigonometric proofs and 3D solid surface area/volume.',
    ['সিলিন্ডারের আয়তন = πr²h', 'সমগ্রতলের ক্ষেত্রফল = 2πr(r + h)'],
    ['Cylinder Volume = πr²h', 'Total Surface Area = 2πr(r + h)'], 'general'),
  ch(10, 4, 'পরিসংখ্যান (অজিভ রেখা ও সংক্ষিপ্ত গড়)', 'Statistics (Ogive & Step-Deviation Mean)', 'Data Handling and Statistics', ['mean', 'median', 'mode', 'cumulative', 'statistics'], 14,
    'সংক্ষিপ্ত পদ্ধতিতে গড়, ক্রমযোজিত গণসংখ্যা বহুভুজ ও অজিভ রেখা।',
    'Assumed-mean method, frequency polygon, and cumulative ogives.',
    ['গড় X̄ = a + (Σfᵢuᵢ / n) × h'],
    ['Step-deviation Mean X̄ = a + (Σfᵢuᵢ / n) × h'], 'general'),
  ch(10, 5, 'স্থানাঙ্ক জ্যামিতি ও সরলরেখার ঢাল', 'Coordinate Geometry & Slope', 'Algebraic Thinking', ['slope', 'distance', 'coordinate', 'line', 'area'], 16,
    'দুই বিন্দুর দূরত্ব, ত্রিভুজের ক্ষেত্রফল, সরলরেখার ঢাল ও সমীকরণ নির্ণয়।',
    'Distance formula, polygon area, slope m, and line equations.',
    ['দূরত্ব d = √{(x₂ − x₁)² + (y₂ − y₁)²}', 'ঢাল m = (y₂ − y₁) / (x₂ − x₁)'],
    ['d = √((x₂ − x₁)² + (y₂ − y₁)²)', 'Slope m = (y₂ − y₁)/(x₂ − x₁)'], 'higher'),
  ch(10, 6, 'দ্বিপদী বিস্তৃতি, অসীম ধারা ও সম্ভাবনা', 'Binomial Expansion, Infinite Series & Probability', 'Probability', ['binomial', 'probability', 'infinite', 'sample space'], 16,
    'প্যাসকেলের ত্রিভুজ ও দ্বিপদী বিস্তৃতি, অসীম গুণোত্তর ধারা ও সম্ভাবনা নির্ণয়।',
    'Binomial theorem, infinite geometric sums, and sample space probability.',
    ['অসীম সমষ্টি S∞ = a / (1 − r) যেখানে |r| < 1', 'P(E) = অনুকূল ফলাফল ÷ সমগ্র সম্ভাব্য ফলাফল'],
    ['S∞ = a / (1 − r) for |r| < 1', 'P(E) = n(E) / n(S)'], 'higher'),

  // === CLASS 11 (HSC Higher Math 1st Paper) ===
  ch(11, 1, 'ম্যাট্রিক্স ও নির্ণায়ক', 'Matrices & Determinants', 'Algebraic Thinking', ['matrix', 'determinant', 'inverse', 'cramer'], 18,
    'ম্যাট্রিক্সের গুণন, বিপরীত ম্যাট্রিক্স (A⁻¹), নির্ণায়কের ধর্ম ও ক্রেমারের নিয়ম।',
    'Matrix algebra, inverse matrices, determinant properties & Cramer’s rule.',
    ['A⁻¹ = adj(A) / |A| (যেখানে |A| ≠ 0)', 'AB ≠ BA (সাধারণত)'],
    ['A⁻¹ = adj(A) / det(A) for det(A) ≠ 0'], 'paper1'),
  ch(11, 2, 'সরলরেখা ও বৃত্ত (স্থানাঙ্ক জ্যামিতি)', 'Straight Lines & Circles (HSC)', 'Geometry', ['line', 'slope', 'circle', 'tangent', 'perpendicular'], 24,
    'লম্ব দূরত্ব, সমান্তরাল-লম্ব রেখার শর্ত, এবং বৃত্তের স্পর্শক ও জ্যা-এর সমীকরণ।',
    'Point-to-line distance, angle between lines, circle equations & tangents.',
    ['x² + y² + 2gx + 2fy + c = 0 বৃত্তের কেন্দ্র (−g, −f), ব্যাসার্ধ √(g² + f² − c)'],
    ['Circle x² + y² + 2gx + 2fy + c = 0 has center (−g, −f), r = √(g² + f² − c)'], 'paper1'),
  ch(11, 3, 'বিন্যাস ও সমাবেশ', 'Permutations & Combinations', 'Combinatorics & Counting', ['permutation', 'combination', 'factorial', 'arrange'], 14,
    'পুনরাবৃত্তিমূলক বিন্যাস, চক্রাকার বিন্যাস, এবং শর্তসাপেক্ষ সমাবেশ (ⁿCᵣ)।',
    'Permutations ⁿPᵣ, circular arrangements, and combinations ⁿCᵣ.',
    ['ⁿPᵣ = n! / (n − r)!', 'ⁿCᵣ = n! / {r!(n − r)!}', 'ⁿCᵣ + ⁿCᵣ₋₁ = ⁿ⁺¹Cᵣ'],
    ['ⁿPᵣ = n!/(n−r)!', 'ⁿCᵣ = n!/(r!(n−r)!)'], 'paper1'),
  ch(11, 4, 'সংযুক্ত কোণের ত্রিকোণমিতিক অনুপাত', 'Trigonometric Ratios of Compound Angles', 'Trigonometry', ['sin', 'cos', 'tan', 'compound', 'triangle'], 16,
    'sin(A±B), cos(A±B), গুণিতক কোণ ও ত্রিভুজের সাইন-কোসাইন সূত্র।',
    'Sum/difference formulas, multiple angles, and sine/cosine laws.',
    ['sin(A + B) = sinA cosB + cosA sinB', 'cos2A = cos²A − sin²A = 1 − 2sin²A'],
    ['sin(A+B) = sinA cosB + cosA sinB', 'cos2A = cos²A − sin²A'], 'paper1'),
  ch(11, 5, 'অন্তরীকরণ (Differentiation)', 'Differential Calculus', 'Calculus Foundations', ['limit', 'derivative', 'differentiation', 'maxima', 'tangent'], 16,
    'লিমিট, মূল নিয়মে অন্তরীকরণ, শৃঙ্খল নিয়ম ও ফাংশনের চরম মান (সর্বোচ্চ/সর্বনিম্ন)।',
    'Limits, first-principle derivatives, chain rule & maxima/minima.',
    ['d/dx (xⁿ) = n xⁿ⁻¹', 'চরম মানের শর্ত: f′(x) = 0'],
    ['d/dx(xⁿ) = nxⁿ⁻¹', 'Extrema occur where f′(x) = 0'], 'paper1'),
  ch(11, 6, 'যোগজীকরণ (Integration)', 'Integral Calculus', 'Calculus Foundations', ['integral', 'antiderivative', 'area', 'definite'], 12,
    'প্রতিস্থাপন ও আংশিক যোগজীকরণ এবং নির্দিষ্ট যোগজের সাহায্যে আবদ্ধ ক্ষেত্রফল।',
    'Indefinite/definite integration, substitution & area under curves.',
    ['∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + c (n ≠ −1)', '∫ₐᵇ f(x)dx = F(b) − F(a)'],
    ['∫xⁿdx = xⁿ⁺¹/(n+1) + C', 'Area = ∫ₐᵇ f(x) dx'], 'paper1'),

  // === CLASS 12 (HSC Higher Math 2nd Paper) ===
  ch(12, 1, 'জটিল সংখ্যা (Complex Numbers)', 'Complex Numbers & Argand Plane', 'Algebraic Thinking', ['complex', 'imaginary', 'modulus', 'argument', 'omega'], 18,
    'কাল্পনিক একক i, মডুলাস ও আর্গুমেন্ট, এককের ঘনমূল (1, ω, ω²) ও জ্যামিতিক সঞ্চারপথ।',
    'Imaginary unit i, modulus/argument, cube roots of unity & loci.',
    ['i² = −1', '1 + ω + ω² = 0 এবং ω³ = 1', '|x + iy| = √(x² + y²)'],
    ['i² = −1', '1 + ω + ω² = 0, ω³ = 1', '|x + iy| = √(x² + y²)'], 'paper2'),
  ch(12, 2, 'বহুপদী ও বহুপদী সমীকরণ', 'Polynomials & Roots Theory', 'Algebraic Thinking', ['polynomial', 'roots', 'quadratic', 'cubic', 'discriminant'], 18,
    'মূল ও সহগের সম্পর্ক, দ্বিঘাত ও ত্রিঘাত সমীকরণের প্রতিসম মূল গঠন।',
    'Relation between roots and coefficients for quadratic/cubic equations.',
    ['ax² + bx + c = 0 হলে α + β = −b/a এবং αβ = c/a'],
    ['For ax² + bx + c = 0: α + β = −b/a, αβ = c/a'], 'paper2'),
  ch(12, 3, 'কণিক (পরাবৃত্ত, উপবৃত্ত, অধিবৃত্ত)', 'Conic Sections (Parabola, Ellipse, Hyperbola)', 'Geometry', ['parabola', 'ellipse', 'hyperbola', 'eccentricity', 'focus'], 20,
    'উৎকেন্দ্রিকতা (e), উপকেন্দ্র, নিয়ামক এবং পরাবৃত্ত-উপবৃত্ত-অধিবৃত্তের আদর্শ সমীকরণ।',
    'Eccentricity e, foci, directrices, and standard conic equations.',
    ['পরাবৃত্ত y² = 4ax (e = 1)', 'উপবৃত্ত x²/a² + y²/b² = 1 (0 < e < 1)', 'অধিবৃত্ত x²/a² − y²/b² = 1 (e > 1)'],
    ['Parabola: y² = 4ax (e=1)', 'Ellipse: x²/a² + y²/b² = 1', 'Hyperbola: x²/a² − y²/b² = 1'], 'paper2'),
  ch(12, 4, 'বিপরীত ত্রিকোণমিতিক ফাংশন ও সমীকরণ', 'Inverse Trigonometric Functions & Equations', 'Trigonometry', ['inverse', 'arctan', 'arcsin', 'trigonometric equation'], 14,
    'sin⁻¹x, tan⁻¹x সূত্রাবলি ও ত্রিকোণমিতিক সমীকরণের সাধারণ সমাধান।',
    'Inverse trig identities and general solutions of trigonometric equations.',
    ['tan⁻¹x + tan⁻¹y = tan⁻¹{(x + y)/(1 − xy)} (xy < 1)', 'sinθ = sinα ⇒ θ = nπ + (−1)ⁿα'],
    ['tan⁻¹x + tan⁻¹y = tan⁻¹((x+y)/(1−xy))', 'sinθ = sinα ⇒ θ = nπ + (−1)ⁿα'], 'paper2'),
  ch(12, 5, 'স্থিতিবিদ্যা ও সমতলে বস্তুকণার গতি', 'Statics & Motion in a Plane', 'Mathematical Reasoning', ['force', 'resultant', 'velocity', 'projectile', 'acceleration'], 16,
    'বলের সামান্তরিক সূত্র, লামির উপপাদ্য এবং প্রক্ষেপকের (Projectile) পাল্লা ও উচ্চতা।',
    'Parallelogram of forces, Lami’s theorem & projectile motion equations.',
    ['লব্ধি R² = P² + Q² + 2PQ cosα', 'প্রাসের পাল্লা R = (u² sin2α) / g'],
    ['Resultant R² = P² + Q² + 2PQcosα', 'Projectile Range R = u²sin(2α)/g'], 'paper2'),
  ch(12, 6, 'বিস্তার পরিমাপ ও সম্ভাবনা', 'Measures of Dispersion & Probability', 'Probability', ['variance', 'standard deviation', 'probability', 'independent'], 14,
    'পরিমিত ব্যবধান, ভেদাঙ্ক, এবং শর্তাধীন ও স্বাধীন ঘটনার সম্ভাবনা।',
    'Standard deviation, variance, conditional & independent probability.',
    ['ভেদাঙ্ক σ² = Σ(xᵢ − x̄)² / n', 'P(A ∩ B) = P(A) · P(B) (স্বাধীন ঘটনা)'],
    ['Variance σ² = Σ(xᵢ − x̄)²/n', 'Independent: P(A∩B) = P(A)P(B)'], 'paper2'),
];

export const NCTB_MODEL_TESTS: NctbModelTestPreset[] = [
  {
    id: 'mt-g1-2-foundation',
    gradeMin: 1,
    gradeMax: 2,
    titleBn: 'প্রাথমিক ভিত্তি মডেল টেস্ট (১ম–২য় শ্রেণি)',
    titleEn: 'Primary Foundation Model Test (Class 1–2)',
    subtitleBn: 'সংখ্যা চেনা, হাতে রেখে যোগ-বিয়োগ, নামতা ও টাকা-সময় যাচাই',
    subtitleEn: 'Numbers, regrouping arithmetic, times tables & currency/time',
    boardPatternBn: 'NCTB প্রাথমিক শ্রেণি মূল্যায়ন প্যাটার্ন',
    boardPatternEn: 'NCTB Early Primary Evaluation Pattern',
    questionCount: 10,
    durationMinutes: 12,
    focusDomains: ['Number Sense', 'Number Operations', 'Geometry', 'Measurement'],
  },
  {
    id: 'mt-g3-4-annual',
    gradeMin: 3,
    gradeMax: 4,
    titleBn: 'বার্ষিক মূল্যায়ন ও প্রস্তুতি মডেল টেস্ট (৩য়–৪র্থ শ্রেণি)',
    titleEn: 'Annual Assessment Prep Model Test (Class 3–4)',
    subtitleBn: 'ভগ্নাংশ, গ.সা.গু-ল.সা.গু, দশমিক ও পরিমাপের পূর্ণাঙ্গ প্রস্তুতি',
    subtitleEn: 'Fractions, HCF/LCM, decimals & measurement',
    boardPatternBn: 'NCTB বার্ষিক পাঠ্যবই মানদণ্ড',
    boardPatternEn: 'NCTB Annual Textbook Standard',
    questionCount: 15,
    durationMinutes: 18,
    focusDomains: ['Number Operations', 'Fractions, Decimals and Percentages', 'Measurement', 'Geometry'],
  },
  {
    id: 'mt-g5-scholarship',
    gradeMin: 5,
    gradeMax: 5,
    titleBn: 'প্রাথমিক বৃত্তি ও সমাপনী মডেল টেস্ট (৫ম শ্রেণি)',
    titleEn: 'Primary Scholarship & Final Model Test (Class 5)',
    subtitleBn: 'ঐকিক নিয়ম, শতকরা-মুনাফা, জ্যামিতি ও বৃত্তির দ্রুত MCQ প্র্যাকটিস',
    subtitleEn: 'Unitary method, percentage, geometry & scholarship MCQs',
    boardPatternBn: 'প্রাথমিক বৃত্তি পরীক্ষা ও সমাপনী বোর্ড প্যাটার্ন',
    boardPatternEn: 'Bangladesh Primary Scholarship Exam Pattern',
    questionCount: 20,
    durationMinutes: 25,
    focusDomains: ['Number Operations', 'Fractions, Decimals and Percentages', 'Geometry', 'Measurement', 'Data Handling and Statistics'],
  },
  {
    id: 'mt-g6-7-summative',
    gradeMin: 6,
    gradeMax: 7,
    titleBn: 'সামষ্টিক মূল্যায়ন মডেল টেস্ট (৬ষ্ঠ–৭ম শ্রেণি)',
    titleEn: 'Junior Summative Model Test (Class 6–7)',
    subtitleBn: 'পূর্ণসংখ্যা, বীজগণিতীয় সূত্রাবলি, সমীকরণ ও ত্রিভুজ সর্বসমতা',
    subtitleEn: 'Integers, algebraic identities, equations & congruence',
    boardPatternBn: 'NCTB মাধ্যমিক ষাণ্মাসিক ও বার্ষিক মানদণ্ড',
    boardPatternEn: 'NCTB Junior Secondary Term Exam Standard',
    questionCount: 20,
    durationMinutes: 25,
    focusDomains: ['Number Sense', 'Ratio and Proportion', 'Algebraic Thinking', 'Geometry'],
  },
  {
    id: 'mt-g8-scholarship',
    gradeMin: 8,
    gradeMax: 8,
    titleBn: 'জুনিয়র বৃত্তি ও জেএসসি মডেল টেস্ট (৮ম শ্রেণি)',
    titleEn: 'Junior Scholarship & JSC Pattern Model Test (Class 8)',
    subtitleBn: 'প্যাটার্ন, চক্রবৃদ্ধি মুনাফা, ঘন সূত্র, সেট, পিথাগোরাস ও বৃত্ত',
    subtitleEn: 'Patterns, compound interest, cubics, sets, Pythagoras & circles',
    boardPatternBn: 'জুনিয়র বৃত্তি ও মাধ্যমিক বোর্ড প্যাটার্ন',
    boardPatternEn: 'Junior Scholarship & Board Exam Pattern',
    questionCount: 25,
    durationMinutes: 30,
    focusDomains: ['Pattern and Sequence', 'Fractions, Decimals and Percentages', 'Algebraic Thinking', 'Geometry', 'Data Handling and Statistics'],
  },
  {
    id: 'mt-g9-10-ssc',
    gradeMin: 9,
    gradeMax: 10,
    titleBn: 'SSC বোর্ড ফাইনাল মডেল টেস্ট (৯ম–১০ম শ্রেণি)',
    titleEn: 'SSC Board Final Model Test (Class 9–10)',
    subtitleBn: 'ঢাকা-রাজশাহী-চট্টগ্রাম বোর্ড মানের সাধারণ ও উচ্চতর গণিত MCQ পরীক্ষা',
    subtitleEn: 'SSC Board-standard General & Higher Math MCQ simulation',
    boardPatternBn: 'এসএসসি (SSC) বোর্ড পরীক্ষা প্যাটার্ন · ৩০ মিনিট',
    boardPatternEn: 'SSC Board Examination Pattern · 30 Min',
    questionCount: 30,
    durationMinutes: 30,
    focusDomains: ['Algebraic Thinking', 'Geometry', 'Trigonometry', 'Data Handling and Statistics', 'Probability'],
  },
  {
    id: 'mt-g11-12-hsc',
    gradeMin: 11,
    gradeMax: 12,
    titleBn: 'HSC উচ্চতর গণিত ও ভর্তি মডেল টেস্ট (১১শ–১২শ শ্রেণি)',
    titleEn: 'HSC Higher Math & Admission Model Test (Class 11–12)',
    subtitleBn: 'ম্যাট্রিক্স, ক্যালকুলাস, কণিক, জটিল সংখ্যা, ত্রিকোণমিতি ও সম্ভাবনা',
    subtitleEn: 'Matrices, calculus, conics, complex numbers & probability',
    boardPatternBn: 'এইচএসসি (HSC) বোর্ড ১ম ও ২য় পত্র সমন্বিত টেস্ট',
    boardPatternEn: 'HSC Board 1st & 2nd Paper Integrated Pattern',
    questionCount: 25,
    durationMinutes: 30,
    focusDomains: ['Algebraic Thinking', 'Calculus Foundations', 'Trigonometry', 'Geometry', 'Combinatorics & Counting', 'Probability'],
  },
];

export const NCTB_CREATIVE_QUESTIONS: NctbCreativeQuestion[] = [
  // Primary (Class 1–4)
  {
    id: 'cq-g3-4-fraction-market',
    chapterId: 'nctb-g4-ch4',
    gradeMin: 1,
    gradeMax: 4,
    examSourceBn: 'প্রাথমিক যোগ্যতাভিত্তিক সৃজনশীল (৩য়–৪র্থ শ্রেণি)',
    examSourceEn: 'Primary Competency-Based Question (Class 3–4)',
    titleBn: 'ভগ্নাংশ ও ফলের ঝুড়ি',
    titleEn: 'Fractions & Fruit Basket',
    stemBn: 'রাহাতের কাছে ৩৬টি আম আছে। সে তার আমগুলোর ১/৩ অংশ বোনকে দিল এবং ১/৪ অংশ বন্ধুকে দিল। বাকি আমগুলো সে নিজের জন্য রাখল।',
    stemEn: 'Rahat has 36 mangoes. He gave 1/3 of them to his sister and 1/4 of them to his friend. He kept the rest for himself.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'রাহাত তার বোনকে মোট কতটি আম দিল?',
        promptEn: 'How many mangoes did Rahat give to his sister?',
        expectedAnswerHint: '12',
        solutionBn: '৩৬ এর ১/৩ অংশ = ৩৬ ÷ ৩ = ১২টি আম।',
        solutionEn: '1/3 of 36 = 36 ÷ 3 = 12 mangoes.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'বোন ও বন্ধুকে মোট কত অংশ আম দেওয়া হলো? (ভগ্নাংশে প্রকাশ করো)',
        promptEn: 'What total fraction of the mangoes did he give away?',
        expectedAnswerHint: '7/12',
        solutionBn: 'মোট দেওয়া অংশ = ১/৩ + ১/৪ = (৪ + ৩)/১২ = ৭/১২ অংশ।',
        solutionEn: 'Total fraction given = 1/3 + 1/4 = (4 + 3)/12 = 7/12.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'রাহাতের কাছে অবশিষ্ট কতটি আম রইল?',
        promptEn: 'How many mangoes are left with Rahat?',
        expectedAnswerHint: '15',
        solutionBn: 'বন্ধুকে দিয়েছে ৩৬ ÷ ৪ = ৯টি। মোট দিয়েছে ১২ + ৯ = ২১টি। অবশিষ্ট = ৩৬ − ২১ = ১৫টি আম।',
        solutionEn: 'Friend got 36 ÷ 4 = 9. Total given = 12 + 9 = 21. Left = 36 − 21 = 15 mangoes.',
      },
    ],
  },
  // Class 5 Scholarship CQ
  {
    id: 'cq-g5-hcf-lcm-bells',
    chapterId: 'nctb-g5-ch2',
    gradeMin: 5,
    gradeMax: 5,
    examSourceBn: 'প্রাথমিক বৃত্তি ও সমাপনী মডেল (৫ম শ্রেণি)',
    examSourceEn: 'Primary Scholarship Pattern (Class 5)',
    titleBn: 'গুণনীয়ক-গুণিতক ও স্কুলের ঘণ্টা',
    titleEn: 'HCF, LCM & School Bells',
    stemBn: 'একটি স্কুলে ৪টি ঘণ্টা যথাক্রমে ১৫, ২০, ২৫ ও ৩০ মিনিট পরপর বাজে। সকাল ৯:০০টায় সব ঘণ্টা একসাথে বেজে ওঠে। অন্যদিকে, ক্লাসে ৭২টি খাতা ও ১০৮টি কলম সমানভাবে শিক্ষার্থীদের মধ্যে ভাগ করে দিতে হবে।',
    stemEn: 'Four school bells ring every 15, 20, 25, and 30 minutes respectively, ringing together at 9:00 AM. Meanwhile, 72 notebooks and 108 pens need to be divided equally among students.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: '১৫, ২০, ২৫ ও ৩০-এর ল.সা.গু কত?',
        promptEn: 'Find the LCM of 15, 20, 25, and 30.',
        expectedAnswerHint: '300',
        solutionBn: 'মৌলিক উৎপাদকে বিশ্লেষণ করে পাই, ল.সা.গু = ২ × ২ × ৩ × ৫ × ৫ = ৩০০ মিনিট।',
        solutionEn: 'Prime factorization gives LCM = 2² × 3 × 5² = 300 minutes.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'সকাল ৯:০০টার পর আবার কখন সব ঘণ্টা একসাথে বাজবে?',
        promptEn: 'At what time will all four bells ring together again?',
        expectedAnswerHint: '2:00 PM',
        solutionBn: '৩০০ মিনিট = ৩০০ ÷ ৬০ = ৫ ঘণ্টা। সকাল ৯:০০টা + ৫ ঘণ্টা = দুপুর ২:০০টা।',
        solutionEn: '300 minutes = 5 hours. 9:00 AM + 5 hours = 2:00 PM.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'সর্বাধিক কতজন শিক্ষার্থীর মধ্যে ৭২টি খাতা ও ১০৮টি কলম সমানভাবে ভাগ করে দেওয়া যাবে?',
        promptEn: 'Among at most how many students can 72 notebooks and 108 pens be equally divided?',
        expectedAnswerHint: '36',
        solutionBn: '৭২ ও ১০৮-এর গ.সা.গু = ৩৬। অর্থাৎ সর্বাধিক ৩৬ জন শিক্ষার্থীকে ২টি খাতা ও ৩টি কলম করে দেওয়া যাবে।',
        solutionEn: 'HCF(72, 108) = 36 students (each receives 2 notebooks and 3 pens).',
      },
    ],
  },
  // Class 6–7 CQ
  {
    id: 'cq-g6-7-algebra-perimeter',
    chapterId: 'nctb-g7-ch3',
    gradeMin: 6,
    gradeMax: 7,
    examSourceBn: 'মাধ্যমিক বার্ষিক মডেল সৃজনশীল (৬ষ্ঠ–৭ম শ্রেণি)',
    examSourceEn: 'Junior Secondary Creative Question (Class 6–7)',
    titleBn: 'আয়তাকার বাগান ও বীজগাণিতিক সূত্র',
    titleEn: 'Rectangular Garden & Algebraic Identities',
    stemBn: 'একটি আয়তাকার বাগানের দৈর্ঘ্য x মিটার এবং প্রস্থ y মিটার, যেখানে x + y = ১৯ এবং xy = ৮৪।',
    stemEn: 'A rectangular garden has length x meters and width y meters, where x + y = 19 and xy = 84.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'বাগানটির পরিসীমা কত মিটার?',
        promptEn: 'What is the perimeter of the garden in meters?',
        expectedAnswerHint: '38',
        solutionBn: 'পরিসীমা = ২(x + y) = ২ × ১৯ = ৩৮ মিটার।',
        solutionEn: 'Perimeter = 2(x + y) = 2 × 19 = 38 meters.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'বীজগণিতীয় সূত্র ব্যবহার করে (x − y)² এবং (x − y)-এর মান নির্ণয় করো (x > y)।',
        promptEn: 'Using algebraic identities, find (x − y)² and (x − y), given x > y.',
        expectedAnswerHint: '5',
        solutionBn: '(x − y)² = (x + y)² − 4xy = ১৯² − ৪(৮৪) = ৩৬১ − ৩৩৬ = ২৫। অতএব x − y = √২৫ = ৫।',
        solutionEn: '(x − y)² = (x + y)² − 4xy = 19² − 4(84) = 361 − 336 = 25 ⇒ x − y = 5.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'বাগানের দৈর্ঘ্য x ও প্রস্থ y নির্ণয় করে x² + y² এর মান বের করো।',
        promptEn: 'Find the length x, width y, and the value of x² + y².',
        expectedAnswerHint: '193',
        solutionBn: 'x + y = ১৯ এবং x − y = ৫ যোগ করে ২x = ২৪ ⇒ x = ১২ মিটার, y = ৭ মিটার। আবার x² + y² = ১২² + ৭² = ১৪৪ + ৪৯ = ১৯৩।',
        solutionEn: 'Adding gives 2x = 24 ⇒ x = 12 m, y = 7 m. Then x² + y² = 12² + 7² = 193.',
      },
    ],
  },
  // Class 8 Junior Scholarship CQ
  {
    id: 'cq-g8-compound-interest',
    chapterId: 'nctb-g8-ch2',
    gradeMin: 8,
    gradeMax: 8,
    examSourceBn: 'জুনিয়র বৃত্তি ও জেএসসি বোর্ড মান (৮ম শ্রেণি)',
    examSourceEn: 'Junior Scholarship Board Standard (Class 8)',
    titleBn: 'সরল ও চক্রবৃদ্ধি মুনাফার তুলনা',
    titleEn: 'Simple vs Compound Interest Comparison',
    stemBn: 'একজন উদ্যোক্তা বার্ষিক ১০% মুনাফায় ২০,০০০ টাকা ২ বছরের জন্য ব্যাংকে বিনিয়োগ করলেন।',
    stemEn: 'An entrepreneur invested 20,000 Taka in a bank for 2 years at 10% annual profit rate.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: '২ বছরে সরল মুনাফা (I) কত টাকা হবে?',
        promptEn: 'What will be the simple profit (I) after 2 years?',
        expectedAnswerHint: '4000',
        solutionBn: 'সরল মুনাফা I = Pnr = ২০,০০০ × ২ × (১০/১০০) = ৪,০০০ টাকা।',
        solutionEn: 'I = Pnr = 20,000 × 2 × 0.10 = 4,000 Taka.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'চক্রবৃদ্ধি মুনাফার হারে ২ বছর পর মোট চক্রবৃদ্ধি মূলধন (C) কত হবে?',
        promptEn: 'Find the compound amount (C) after 2 years.',
        expectedAnswerHint: '24200',
        solutionBn: 'C = P(1 + r)ⁿ = ২০,০০০ × (১ + ০.১)² = ২০,০০০ × ১.২১ = ২৪,২০০ টাকা।',
        solutionEn: 'C = 20,000 × (1.1)² = 20,000 × 1.21 = 24,200 Taka.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: '২ বছর শেষে চক্রবৃদ্ধি মুনাফা ও সরল মুনাফার পার্থক্য নির্ণয় করো।',
        promptEn: 'Find the difference between compound profit and simple profit after 2 years.',
        expectedAnswerHint: '200',
        solutionBn: 'চক্রবৃদ্ধি মুনাফা = ২৪,২০০ − ২০,০০০ = ৪,২০০ টাকা। পার্থক্য = ৪,২০০ − ৪,০০০ = ২০০ টাকা।',
        solutionEn: 'Compound profit = 24,200 − 20,000 = 4,200. Difference = 4,200 − 4,000 = 200 Taka.',
      },
    ],
  },
  // Class 9–10 SSC Board CQ (Trigonometry + Series)
  {
    id: 'cq-g9-10-trig-tower',
    chapterId: 'nctb-g9-ch4-general',
    gradeMin: 9,
    gradeMax: 10,
    examSourceBn: 'SSC ঢাকা বোর্ড অনুরূপ সৃজনশীল (৯ম–১০ম শ্রেণি)',
    examSourceEn: 'SSC Dhaka Board Style Creative Question (Class 9–10)',
    titleBn: 'দূরত্ব-উচ্চতা ও ত্রিকোণমিতিক অভেদ',
    titleEn: 'Heights & Distances + Trig Identities',
    stemBn: 'একটি সোজা নদীর তীরে দাঁড়ানো একটি মিনারের শীর্ষবিন্দুর উন্নতি কোণ নদীর অপর তীরের A বিন্দুতে ৬০°। A বিন্দু থেকে ২৫ মিটার পিছিয়ে গেলে B বিন্দুতে উন্নতি কোণ ৩০° হয়।',
    stemEn: 'From point A on one bank of a river, the angle of elevation to the top of a tower on the opposite bank is 60°. Moving 25 m back to point B makes the angle of elevation 30°.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'শর্তানুযায়ী সংক্ষিপ্ত বিবরণসহ একটি আনুপাতিক চিত্র আঁকো ও tan60° এর মান লেখো।',
        promptEn: 'Sketch the setup parameters and state the exact value of tan 60°.',
        expectedAnswerHint: '√3',
        solutionBn: 'মিনারের উচ্চতা h ও নদীর প্রস্থ x ধরা হলো; B বিন্দু থেকে মিনারের দূরত্ব (x + ২৫) মিটার এবং tan60° = √৩।',
        solutionEn: 'Let tower height = h, river width = x, distance from B = x + 25; tan 60° = √3.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'নদীটির প্রস্থ (x) কত মিটার তা নির্ণয় করো।',
        promptEn: 'Determine the width of the river (x) in meters.',
        expectedAnswerHint: '12.5',
        solutionBn: 'h = x tan60° = x√3 এবং h = (x + ২৫) tan30° = (x + ২৫)/√3। সমীকরণ থেকে 3x = x + ২৫ ⇒ 2x = ২৫ ⇒ x = ১২.৫ মিটার।',
        solutionEn: 'x√3 = (x + 25)/√3 ⇒ 3x = x + 25 ⇒ 2x = 25 ⇒ x = 12.5 meters.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'মিনারটির উচ্চতা (h) এবং B বিন্দু থেকে মিনারের শীর্ষের দূরত্ব নির্ণয় করো (√3 ≈ 1.732)।',
        promptEn: 'Calculate the height of the tower (h) and the slant distance from B to the top.',
        expectedAnswerHint: '21.65',
        solutionBn: 'h = ১২.৫ × √৩ ≈ ২১.৬৫ মিটার। এবং B থেকে শীর্ষের দূরত্ব = h / sin30° = 2h ≈ ৪৩.৩ মিটার।',
        solutionEn: 'h = 12.5√3 ≈ 21.65 m. Slant distance from B = h / sin30° = 2h ≈ 43.3 m.',
      },
    ],
  },
  {
    id: 'cq-g10-finite-series',
    chapterId: 'nctb-g9-ch5-general',
    gradeMin: 9,
    gradeMax: 10,
    examSourceBn: 'SSC বোর্ড সৃজনশীল · বীজগণিত (সসীম ধারা)',
    examSourceEn: 'SSC Board CQ · Finite Series',
    titleBn: 'সমান্তর ও গুণোত্তর ধারার সমন্বিত সমস্যা',
    titleEn: 'Combined Arithmetic & Geometric Series',
    stemBn: 'কোনো সমান্তর ধারার ১২তম পদ ৭৭। অপরদিকে, একটি গুণোত্তর ধারার প্রথম পদ ৩ এবং সাধারণ অনুপাত ২।',
    stemEn: 'The 12th term of an arithmetic series is 77. Separately, a geometric series has first term 3 and common ratio 2.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'সমান্তর ধারার প্রথম পদ a ও সাধারণ অন্তর d হলে, প্রদত্ত শর্তটিকে সমীকরণে প্রকাশ করো।',
        promptEn: 'Express the 12th term condition in terms of first term a and common difference d.',
        expectedAnswerHint: 'a + 11d = 77',
        solutionBn: 'n-তম পদ = a + (n − 1)d ⇒ a + ১১d = ৭৭।',
        solutionEn: 'T₁₂ = a + (12 − 1)d = a + 11d = 77.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'উক্ত সমান্তর ধারার প্রথম ২৩টি পদের সমষ্টি (S₂₃) নির্ণয় করো।',
        promptEn: 'Find the sum of the first 23 terms (S₂₃) of the arithmetic series.',
        expectedAnswerHint: '1771',
        solutionBn: 'S₂₃ = (২৩/২){২a + ২২d} = ২৩(a + ১১d) = ২৩ × ৭৭ = ১৭৭১।',
        solutionEn: 'S₂₃ = (23/2)(2a + 22d) = 23(a + 11d) = 23 × 77 = 1771.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'গুণোত্তর ধারাটির প্রথম কতগুলো পদের সমষ্টি ৭৬৫ হবে?',
        promptEn: 'How many terms of the geometric series sum to 765?',
        expectedAnswerHint: '8',
        solutionBn: '৩(2ⁿ − 1)/(2 − 1) = ৭৬৫ ⇒ 2ⁿ − 1 = ২৫৫ ⇒ 2ⁿ = ২৫৬ = 2⁸ ⇒ n = ৮টি পদ।',
        solutionEn: '3(2ⁿ − 1)/(2 − 1) = 765 ⇒ 2ⁿ = 256 ⇒ n = 8 terms.',
      },
    ],
  },
  // Class 11–12 HSC Higher Math CQ
  {
    id: 'cq-g11-calculus-curve',
    chapterId: 'nctb-g11-ch5-paper1',
    gradeMin: 11,
    gradeMax: 12,
    examSourceBn: 'HSC উচ্চতর গণিত ১ম পত্র · বোর্ড সৃজনশীল',
    examSourceEn: 'HSC Higher Math 1st Paper · Board CQ',
    titleBn: 'বক্ররেখার স্পর্শক, চরম মান ও যোগজীকরণ',
    titleEn: 'Curve Tangents, Extrema & Area Integration',
    stemBn: 'f(x) = x³ − 6x² + 9x + 1 একটি ত্রিঘাত ফাংশন এবং g(x) = 3x² − 12x + 9।',
    stemEn: 'Let f(x) = x³ − 6x² + 9x + 1 be a cubic function and g(x) = 3x² − 12x + 9.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'x = 2 বিন্দুতে f(x) বক্ররেখার স্পর্শকের ঢাল (f′(2)) নির্ণয় করো।',
        promptEn: 'Find the slope of the tangent to y = f(x) at x = 2.',
        expectedAnswerHint: '-3',
        solutionBn: 'f′(x) = 3x² − 12x + 9। x = 2 বসালে f′(2) = ১২ − ২৪ + ৯ = −৩।',
        solutionEn: 'f′(x) = 3x² − 12x + 9 ⇒ f′(2) = 12 − 24 + 9 = −3.',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: 'f(x) ফাংশনের গুরুমান ও লঘুমান নির্ণয় করো।',
        promptEn: 'Find the local maximum and local minimum values of f(x).',
        expectedAnswerHint: '5, 1',
        solutionBn: 'f′(x) = 3(x−1)(x−3) = 0 ⇒ x = 1, 3। f″(x) = 6x − 12। x=1 এ f″(1)=−6 < 0 ⇒ গুরুমান f(1) = 5; x=3 এ f″(3)=6 > 0 ⇒ লঘুমান f(3) = 1।',
        solutionEn: 'Critical points x=1, 3. f″(1) = −6 < 0 ⇒ local max f(1) = 5; f″(3) = 6 > 0 ⇒ local min f(3) = 1.',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'x = 0 থেকে x = 1 পর্যন্ত y = g(x) বক্ররেখা এবং x-অক্ষ দ্বারা আবদ্ধ ক্ষেত্রের ক্ষেত্রফল নির্ণয় করো।',
        promptEn: 'Evaluate the area bounded by y = g(x) and the x-axis from x = 0 to x = 1.',
        expectedAnswerHint: '4',
        solutionBn: '∫₀¹ (3x² − 12x + 9) dx = [x³ − 6x² + 9x]₀¹ = (1 − 6 + 9) − 0 = 4 বর্গ একক।',
        solutionEn: '∫₀¹ (3x² − 12x + 9) dx = [x³ − 6x² + 9x]₀¹ = 1 − 6 + 9 = 4 sq units.',
      },
    ],
  },
  {
    id: 'cq-g12-conic-complex',
    chapterId: 'nctb-g12-ch1-paper2',
    gradeMin: 11,
    gradeMax: 12,
    examSourceBn: 'HSC উচ্চতর গণিত ২য় পত্র · বোর্ড সৃজনশীল',
    examSourceEn: 'HSC Higher Math 2nd Paper · Board CQ',
    titleBn: 'জটিল সংখ্যা ও কণিকের সমন্বিত সমস্যা',
    titleEn: 'Complex Numbers & Conics Board Problem',
    stemBn: 'z = 1 + i√3 একটি জটিল সংখ্যা এবং একটি উপবৃত্তের সমীকরণ 9x² + 25y² = 225।',
    stemEn: 'Let z = 1 + i√3 be a complex number, and consider the ellipse 9x² + 25y² = 225.',
    parts: [
      {
        labelBn: 'ক',
        labelEn: '(a)',
        marks: 2,
        promptBn: 'z জটিল সংখ্যাটির মডুলাস |z| ও মুখ্য আর্গুমেন্ট নির্ণয় করো।',
        promptEn: 'Find the modulus |z| and principal argument of z = 1 + i√3.',
        expectedAnswerHint: '2, π/3',
        solutionBn: '|z| = √(1² + (√3)²) = √4 = 2 এবং arg(z) = tan⁻¹(√3 / 1) = π/3 বা ৬০°।',
        solutionEn: '|z| = √(1 + 3) = 2 and arg(z) = arctan(√3) = π/3 (60°).',
      },
      {
        labelBn: 'খ',
        labelEn: '(b)',
        marks: 4,
        promptBn: '9x² + 25y² = 225 উপবৃত্তটির উৎকেন্দ্রিকতা (e) ও উপকেন্দ্রদ্বয়ের স্থানাঙ্ক নির্ণয় করো।',
        promptEn: 'Find the eccentricity (e) and coordinates of the foci of 9x² + 25y² = 225.',
        expectedAnswerHint: '4/5, (±4, 0)',
        solutionBn: 'x²/25 + y²/9 = 1 ⇒ a = 5, b = 3। e = √(1 − 9/25) = 4/5। উপকেন্দ্র = (±ae, 0) = (±4, 0)।',
        solutionEn: 'x²/25 + y²/9 = 1 ⇒ a=5, b=3. e = √(1 − 9/25) = 4/5. Foci = (±ae, 0) = (±4, 0).',
      },
      {
        labelBn: 'গ',
        labelEn: '(c)',
        marks: 4,
        promptBn: 'ডি ময়ভারের উপপাদ্য ব্যবহার করে z³ এর মান নির্ণয় করো।',
        promptEn: 'Using De Moivre’s theorem, compute z³.',
        expectedAnswerHint: '-8',
        solutionBn: 'z = 2(cos(π/3) + i sin(π/3)) ⇒ z³ = 2³(cos π + i sin π) = 8(−1 + 0) = −8।',
        solutionEn: 'z = 2 cis(π/3) ⇒ z³ = 8 cis(π) = −8.',
      },
    ],
  },
];

export function getChaptersForGrade(gradeLevel: number): NctbChapter[] {
  const safeGrade = Math.max(1, Math.min(12, gradeLevel || 1));
  return NCTB_CHAPTERS.filter((c) => c.gradeLevel === safeGrade);
}

export function getModelTestsForGrade(gradeLevel: number): NctbModelTestPreset[] {
  const safeGrade = Math.max(1, Math.min(12, gradeLevel || 1));
  const matched = NCTB_MODEL_TESTS.filter(
    (m) => safeGrade >= m.gradeMin && safeGrade <= m.gradeMax
  );
  return matched.length > 0 ? matched : NCTB_MODEL_TESTS;
}

export function getCreativeQuestionsForGrade(gradeLevel: number): NctbCreativeQuestion[] {
  const safeGrade = Math.max(1, Math.min(12, gradeLevel || 1));
  const exact = NCTB_CREATIVE_QUESTIONS.filter(
    (cq) => safeGrade >= cq.gradeMin && safeGrade <= cq.gradeMax
  );
  return exact.length > 0 ? exact : NCTB_CREATIVE_QUESTIONS;
}

export function getQuestionsForNctbChapter(
  chapter: NctbChapter,
  pool: MathQuestion[],
  count = 8
): MathQuestion[] {
  const keywords = chapter.keywords.map((k) => k.toLowerCase());
  const scored = pool.map((q) => {
    const qGrade = parseGradeLevel(q.grade);
    const gradeDiff = Math.abs(qGrade - chapter.gradeLevel);
    let score = 0;

    if (gradeDiff === 0) score += 45;
    else if (gradeDiff === 1) score += 28;
    else if (gradeDiff === 2) score += 12;
    else score -= gradeDiff * 4;

    if (q.domain === chapter.domain) score += 40;

    const hay = `${q.subskill} ${q.prompt} ${q.promptBn || ''} ${q.learningObjective || ''}`.toLowerCase();
    for (const kw of keywords) {
      if (hay.includes(kw)) score += 14;
    }
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const topPool = scored.slice(0, Math.max(count * 3, 24)).map((s) => s.q);
  // Light shuffle inside top relevant slice so repeated attempts feel fresh
  const shuffled = [...topPool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function getQuestionsForModelTest(
  preset: NctbModelTestPreset,
  gradeLevel: number,
  pool: MathQuestion[]
): MathQuestion[] {
  const domainSet = new Set(preset.focusDomains);
  const scored = pool.map((q) => {
    const qGrade = parseGradeLevel(q.grade);
    const gradeDiff = Math.abs(qGrade - gradeLevel);
    let score = 0;
    if (gradeDiff === 0) score += 50;
    else if (gradeDiff === 1) score += 30;
    else if (gradeDiff === 2) score += 12;
    else score -= gradeDiff * 5;
    if (domainSet.has(q.domain)) score += 30;
    return { q, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const topPool = scored.slice(0, Math.max(preset.questionCount * 2, 50)).map((s) => s.q);
  for (let i = topPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [topPool[i], topPool[j]] = [topPool[j], topPool[i]];
  }
  return topPool.slice(0, preset.questionCount);
}

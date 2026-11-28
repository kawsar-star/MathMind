import React, { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Banknote,
  BarChart3,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Disc,
  Droplets,
  Filter,
  Flame,
  FlaskConical,
  FlipHorizontal2,
  Footprints,
  Gauge,
  GitBranch,
  Grid3X3,
  Hash,
  Hexagon,
  Landmark,
  Layers,
  LayoutGrid,
  MapPin,
  Orbit,
  PieChart,
  RefreshCw,
  Scale,
  Shapes,
  Sparkles,
  Table2,
  Tag,
  Target,
  Thermometer,
  Triangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toBnNum } from '../../i18n/translations';
import { recordLearningActivity } from '../../services/firestoreService';
import { parseGradeLevel } from '../../utils/mathUtils';
import { useToast } from '../common/ToastContext';
import {
  ClockTimeActivity,
  CoordinateTreasureActivity,
  PlaceValueBuilderActivity,
  TileArchitectActivity,
} from './PlaygroundExtraModules';
import {
  BarGraphBuilderActivity,
  CubeVolumeBuilderActivity,
  MoneyCashierActivity,
  NumberLineJumperActivity,
  PatternSequenceActivity,
  SpinnerProbabilityActivity,
  SymmetryMirrorActivity,
} from './PlaygroundMoreModules';
import {
  CalendarDaysActivity,
  DecimalHundredGridActivity,
  DivisibilitySorterActivity,
  FactorPrimeLabActivity,
  MultiplicationArrayActivity,
  RatioPotionActivity,
  RomanNumeralActivity,
  VennDiagramActivity,
} from './PlaygroundPackA';
import {
  LiquidCapacityActivity,
  MagicSquareActivity,
  PercentageDiscountActivity,
  PolygonAnglesActivity,
  SpeedDistanceTrackActivity,
  ThermometerLabActivity,
  TriangleClassifierActivity,
} from './PlaygroundPackB';

type PlaygroundCategory = 'all' | 'numbers' | 'geometry' | 'measurement' | 'logic';

type PlaygroundActivity =
  | 'balance'
  | 'pizza'
  | 'laser'
  | 'machine'
  | 'tiles'
  | 'placevalue'
  | 'clock'
  | 'coords'
  | 'numberline'
  | 'symmetry'
  | 'probability'
  | 'money'
  | 'bargraph'
  | 'pattern'
  | 'volume'
  | 'array'
  | 'factors'
  | 'decimals'
  | 'ratio'
  | 'roman'
  | 'divisibility'
  | 'venn'
  | 'calendar'
  | 'thermometer'
  | 'capacity'
  | 'triangle'
  | 'polygon'
  | 'speed'
  | 'discount'
  | 'magicsquare';

interface BalanceChallenge {
  id: string;
  titleEn: string;
  titleBn: string;
  promptEn: string;
  promptBn: string;
  leftFixed: number;
  leftMultiplier: number; // 0 for pure arithmetic, > 0 for mystery box x
  rightFixed: number;
  targetX: number;
  blocks: number[];
}

interface PizzaChallenge {
  id: string;
  promptEn: string;
  promptBn: string;
  hintEn: string;
  hintBn: string;
  targetFraction: number; // e.g. 0.75
  exactDenom?: number;
  defaultDenom: number;
}

interface LaserChallenge {
  id: string;
  promptEn: string;
  promptBn: string;
  targetAngle: number;
  tolerance: number;
  hintEn: string;
  hintBn: string;
}

interface MachineRule {
  id: string;
  labelEn: string;
  labelBn: string;
  fn: (n: number) => number;
  options: { id: string; labelEn: string; labelBn: string }[];
  correctOptionId: string;
  predictInput: number;
}

function buildBalanceChallenges(gradeLevel: number): BalanceChallenge[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'bal_1',
        titleEn: 'Equal Weights',
        titleBn: 'সমান ওজন বানাও',
        promptEn: 'Add number blocks to the right pan until both pans balance at 12.',
        promptBn: 'ডান পাল্লায় সংখ্যার ব্লক বসিয়ে উভয় পাল্লায় সমান ১২ তৈরি করো।',
        leftFixed: 12,
        leftMultiplier: 0,
        rightFixed: 5,
        targetX: 7,
        blocks: [1, 2, 5],
      },
      {
        id: 'bal_2',
        titleEn: 'Sum Balance',
        titleBn: 'যোগফলের ভারসাম্য',
        promptEn: 'Left pan has 9 + 6. Make the right pan equal to 15.',
        promptBn: 'বাম পাল্লায় আছে ৯ + ৬। ডান পাল্লায় যোগ করে সমান ১৫ বানাও।',
        leftFixed: 15,
        leftMultiplier: 0,
        rightFixed: 4,
        targetX: 11,
        blocks: [1, 2, 5, 10],
      },
      {
        id: 'bal_3',
        titleEn: 'Double Ten',
        titleBn: 'বিশ বানাও',
        promptEn: 'Balance the scale at 20 starting from 8 on the right pan.',
        promptBn: 'ডান পাল্লায় ৮ থেকে শুরু করে ২০-এ ভারসাম্য আনো।',
        leftFixed: 20,
        leftMultiplier: 0,
        rightFixed: 8,
        targetX: 12,
        blocks: [1, 2, 5, 10],
      },
    ];
  }
  return [
    {
      id: 'bal_alg_1',
      titleEn: 'Find Mystery x',
      titleBn: 'অজানা x খুঁজে বের করো',
      promptEn: 'Left pan: 2x + 3 · Right pan: 11. Adjust mystery x until balanced!',
      promptBn: 'বাম পাল্লায় 2x + ৩ এবং ডান পাল্লায় ১১। x-এর মান বাড়িয়ে/কমিয়ে ভারসাম্য আনো!',
      leftFixed: 3,
      leftMultiplier: 2,
      rightFixed: 11,
      targetX: 4,
      blocks: [1, 2, 5],
    },
    {
      id: 'bal_alg_2',
      titleEn: 'Triple Mystery x',
      titleBn: 'তিন গুণ x সমীকরণ',
      promptEn: 'Left pan: 3x + 2 · Right pan: 17. What value of x balances the beam?',
      promptBn: 'বাম পাল্লায় 3x + ২ এবং ডান পাল্লায় ১৭। x কত হলে পাল্লা সমান হবে?',
      leftFixed: 2,
      leftMultiplier: 3,
      rightFixed: 17,
      targetX: 5,
      blocks: [1, 2, 5],
    },
    {
      id: 'bal_alg_3',
      titleEn: 'Scale Master',
      titleBn: 'সমীকরণ চ্যাম্পিয়ন',
      promptEn: 'Left pan: 4x + 5 · Right pan: 29. Set x to make both sides equal.',
      promptBn: 'বাম পাল্লায় 4x + ৫ এবং ডান পাল্লায় ২৯। সঠিক x বসিয়ে সমতা করো।',
      leftFixed: 5,
      leftMultiplier: 4,
      rightFixed: 29,
      targetX: 6,
      blocks: [1, 2, 5],
    },
  ];
}

function buildPizzaChallenges(gradeLevel: number): PizzaChallenge[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'piz_1',
        promptEn: 'Tap slices to shade exactly 1/2 (half) of the pizza!',
        promptBn: 'পিজ্জার ঠিক ১/২ (অর্ধেক) অংশ রঙ করতে টুকরোগুলোতে ট্যাপ করো!',
        hintEn: 'If there are 4 slices, half means 2 slices.',
        hintBn: '৪টি টুকরোর অর্ধেক মানে ২টি টুকরো বেছে নাও।',
        targetFraction: 0.5,
        defaultDenom: 4,
      },
      {
        id: 'piz_2',
        promptEn: 'Make 3/4 of the pizza (75%)!',
        promptBn: 'পিজ্জার ৩/৪ অংশ (৭৫%) তৈরি করো!',
        hintEn: 'Cut into 4 or 8 slices and select 3 out of 4 (or 6 out of 8).',
        hintBn: '৪ ভাগ করলে ৩টি অথবা ৮ ভাগ করলে ৬টি টুকরো বেছে নাও।',
        targetFraction: 0.75,
        defaultDenom: 4,
      },
      {
        id: 'piz_3',
        promptEn: 'Tap 2/3 of the pizza!',
        promptBn: 'পিজ্জার ২/৩ অংশ রঙ করো!',
        hintEn: 'Set slices to 3 (or 6) and fill two thirds.',
        hintBn: 'টুকরোর সংখ্যা ৩ বা ৬ সেট করে দুই-তৃতীয়াংশ বেছে নাও।',
        targetFraction: 2 / 3,
        defaultDenom: 3,
      },
    ];
  }
  return [
    {
      id: 'piz_h1',
      promptEn: 'Create an equivalent fraction to 1/2 using 8 total slices!',
      promptBn: '৮টি টুকরো ব্যবহার করে ১/২-এর সমতুল্য ভগ্নাংশ তৈরি করো!',
      hintEn: 'Set total slices to 8, then select half of them.',
      hintBn: 'মোট টুকরো ৮ সেট করে ৪টি টুকরোতে ট্যাপ করো।',
      targetFraction: 0.5,
      exactDenom: 8,
      defaultDenom: 8,
    },
    {
      id: 'piz_h2',
      promptEn: 'Shade exactly 60% (3/5) of the pizza!',
      promptBn: 'পিজ্জার ঠিক ৬০% (৩/৫ অংশ) রঙ করো!',
      hintEn: 'Try 5 or 10 slices and compute 60% of the total.',
      hintBn: '৫টি অথবা ১০টি টুকরো নিয়ে তার ৬০% অংশ নির্বাচন করো।',
      targetFraction: 0.6,
      defaultDenom: 5,
    },
    {
      id: 'piz_h3',
      promptEn: 'Build 5/6 of the pizza!',
      promptBn: 'পিজ্জার ৫/৬ অংশ তৈরি করো!',
      hintEn: 'Use 6 or 12 slices and leave only 1/6 unshaded.',
      hintBn: '৬ বা ১২ ভাগ করে কেবল ১/৬ অংশ ফাঁকা রাখো।',
      targetFraction: 5 / 6,
      defaultDenom: 6,
    },
  ];
}

const LASER_CHALLENGES: LaserChallenge[] = [
  {
    id: 'las_1',
    promptEn: 'Aim the laser to form a Right Angle (90°)!',
    promptBn: 'লেজার ঘুরিয়ে ঠিক ৯০° সমকোণ (Right Angle) তৈরি করো!',
    targetAngle: 90,
    tolerance: 3,
    hintEn: 'Point straight upward along the 90° mark.',
    hintBn: '৯০° দাগে ঠিক ওপরের দিকে তাকাও।',
  },
  {
    id: 'las_2',
    promptEn: 'Create a 45° Acute Angle (half of a right angle)!',
    promptBn: '৪৫° সূক্ষ্মকোণ (সমকোণের অর্ধেক) তৈরি করো!',
    targetAngle: 45,
    tolerance: 3,
    hintEn: 'Aim halfway between 0° and 90°.',
    hintBn: '০° এবং ৯০°-এর ঠিক মাঝামাঝি ৪৫°-তে রাখো।',
  },
  {
    id: 'las_3',
    promptEn: 'Find the supplementary angle to 60° (180° − 60°)!',
    promptBn: '৬০°-এর সম্পূরক কোণ (১৮০° − ৬০°) লেজারে দেখাও!',
    targetAngle: 120,
    tolerance: 3,
    hintEn: '180 − 60 = 120°, which is an obtuse angle.',
    hintBn: '১৮০ − ৬০ = ১২০°, এটি একটি স্থূলকোণ।',
  },
  {
    id: 'las_4',
    promptEn: 'Construct a 135° Obtuse Angle!',
    promptBn: '১৩৫° স্থূলকোণ (Obtuse Angle) তৈরি করো!',
    targetAngle: 135,
    tolerance: 3,
    hintEn: '90° + 45° = 135° on the left side of the protractor.',
    hintBn: '৯০° + ৪৫° = ১৩৫° চাঁদার বাম দিকে।',
  },
];

function buildMachineRules(gradeLevel: number): MachineRule[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'mach_1',
        labelEn: 'Add 5 (+ 5)',
        labelBn: '৫ যোগ করো (+ ৫)',
        fn: (n) => n + 5,
        options: [
          { id: 'a', labelEn: 'Input + 3', labelBn: 'ইনপুট + ৩' },
          { id: 'b', labelEn: 'Input + 5', labelBn: 'ইনপুট + ৫' },
          { id: 'c', labelEn: 'Input × 2', labelBn: 'ইনপুট × ২' },
        ],
        correctOptionId: 'b',
        predictInput: 9,
      },
      {
        id: 'mach_2',
        labelEn: 'Double (× 2)',
        labelBn: 'দ্বিগুণ করো (× ২)',
        fn: (n) => n * 2,
        options: [
          { id: 'a', labelEn: 'Input × 2', labelBn: 'ইনপুট × ২' },
          { id: 'b', labelEn: 'Input + 4', labelBn: 'ইনপুট + ৪' },
          { id: 'c', labelEn: 'Input × 3', labelBn: 'ইনপুট × ৩' },
        ],
        correctOptionId: 'a',
        predictInput: 7,
      },
    ];
  }
  return [
    {
      id: 'mach_h1',
      labelEn: 'Double & Add 1 (2n + 1)',
      labelBn: 'দ্বিগুণ + ১ (2n + 1)',
      fn: (n) => 2 * n + 1,
      options: [
        { id: 'a', labelEn: '2n + 1', labelBn: '2n + ১' },
        { id: 'b', labelEn: '3n − 1', labelBn: '3n − ১' },
        { id: 'c', labelEn: 'n + 4', labelBn: 'n + ৪' },
      ],
      correctOptionId: 'a',
      predictInput: 8,
    },
    {
      id: 'mach_h2',
      labelEn: 'Triple Minus 2 (3n − 2)',
      labelBn: 'তিন গুণ − ২ (3n − 2)',
      fn: (n) => 3 * n - 2,
      options: [
        { id: 'a', labelEn: '2n + 3', labelBn: '2n + ৩' },
        { id: 'b', labelEn: '3n − 2', labelBn: '3n − ২' },
        { id: 'c', labelEn: 'n² + 1', labelBn: 'n² + ১' },
      ],
      correctOptionId: 'b',
      predictInput: 6,
    },
    {
      id: 'mach_h3',
      labelEn: 'Square Plus 2 (n² + 2)',
      labelBn: 'বর্গ + ২ (n² + 2)',
      fn: (n) => n * n + 2,
      options: [
        { id: 'a', labelEn: '2n + 4', labelBn: '2n + ৪' },
        { id: 'b', labelEn: 'n² + 2', labelBn: 'n² + ২' },
        { id: 'c', labelEn: 'n³ − 1', labelBn: 'n³ − ১' },
      ],
      correctOptionId: 'b',
      predictInput: 5,
    },
  ];
}

export const InteractiveMathPlayground: React.FC = () => {
  const { firebaseUser, userAccount, studentProfile, language } = useAuth();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const isBn = language === 'bn';
  const gradeLevel = parseGradeLevel(studentProfile?.grade);

  const [activity, setActivity] = useState<PlaygroundActivity>('balance');
  const [category, setCategory] = useState<PlaygroundCategory>('all');
  const [sessionStars, setSessionStars] = useState(0);
  const [comboStreak, setComboStreak] = useState(0);

  const fmt = (n: number | string) => (isBn ? toBnNum(n, 'bn') : String(n));

  const rewardSolve = async (xpGain: number, labelEn: string, labelBn: string) => {
    setSessionStars((s) => s + 1);
    setComboStreak((c) => c + 1);
    if (firebaseUser) {
      try {
        await recordLearningActivity({
          uid: firebaseUser.uid,
          fallbackAccount: userAccount,
          hasStudentProfile: Boolean(studentProfile),
          xpGain,
          activityLabel: isBn ? labelBn : labelEn,
          language,
        });
      } catch {
        // ignore non-blocking reward failure
      }
    }
    showToast(
      isBn
        ? `দারুণ! সঠিক সমাধান (+${toBnNum(xpGain)} XP)`
        : `Awesome! Challenge solved (+${xpGain} XP)`,
      'success'
    );
  };

  const handleMiss = (messageBn: string, messageEn: string) => {
    setComboStreak(0);
    showToast(isBn ? messageBn : messageEn, 'info');
  };

  // =========================================================================
  // 1. Smart Balance Scale State
  // =========================================================================
  const balanceDeck = useMemo(() => buildBalanceChallenges(gradeLevel), [gradeLevel]);
  const [balIdx, setBalIdx] = useState(0);
  const balChallenge = balanceDeck[balIdx % balanceDeck.length];
  const [balX, setBalX] = useState<number>(1);
  const [balAddedRight, setBalAddedRight] = useState<number>(0);
  const [balVerifiedId, setBalVerifiedId] = useState<string | null>(null);

  const leftWeight =
    balChallenge.leftMultiplier > 0
      ? balChallenge.leftMultiplier * balX + balChallenge.leftFixed
      : balChallenge.leftFixed;
  const rightWeight =
    balChallenge.leftMultiplier > 0
      ? balChallenge.rightFixed
      : balChallenge.rightFixed + balAddedRight;
  const weightDiff = rightWeight - leftWeight;
  const tiltDeg = Math.max(-16, Math.min(16, weightDiff * 1.6));
  const isBalanced = leftWeight === rightWeight;

  const checkBalanceWin = async () => {
    if (!isBalanced) {
      setComboStreak(0);
      showToast(
        isBn
          ? `পাল্লা এখনো সমান হয়নি! বাম: ${fmt(leftWeight)}, ডান: ${fmt(rightWeight)}`
          : `Not balanced yet! Left: ${leftWeight}, Right: ${rightWeight}`,
        'info'
      );
      return;
    }
    if (balVerifiedId !== balChallenge.id) {
      setBalVerifiedId(balChallenge.id);
      await rewardSolve(25, 'Interactive Balance Scale', 'দাঁড়িপাল্লা ভারসাম্য চ্যালেঞ্জ');
    }
  };

  const nextBalanceChallenge = () => {
    setBalIdx((i) => (i + 1) % balanceDeck.length);
    setBalX(1);
    setBalAddedRight(0);
    setBalVerifiedId(null);
  };

  // =========================================================================
  // 2. Fraction Pizza Slicer State
  // =========================================================================
  const pizzaDeck = useMemo(() => buildPizzaChallenges(gradeLevel), [gradeLevel]);
  const [pizIdx, setPizIdx] = useState(0);
  const pizChallenge = pizzaDeck[pizIdx % pizzaDeck.length];
  const [pizDenom, setPizDenom] = useState(pizChallenge.defaultDenom);
  const [selectedSlices, setSelectedSlices] = useState<boolean[]>(() =>
    Array(pizChallenge.defaultDenom)
      .fill(false)
      .map((_, i) => i === 0)
  );
  const [pizVerifiedId, setPizVerifiedId] = useState<string | null>(null);

  const selectedCount = selectedSlices.slice(0, pizDenom).filter(Boolean).length;
  const currentPizzaRatio = pizDenom > 0 ? selectedCount / pizDenom : 0;
  const currentPizzaPct = Math.round(currentPizzaRatio * 100);

  const resizePizza = (nextDenom: number) => {
    const clamped = Math.max(2, Math.min(12, nextDenom));
    setPizDenom(clamped);
    setSelectedSlices(Array(clamped).fill(false));
  };

  const toggleSlice = (idx: number) => {
    setSelectedSlices((prev) => {
      const next = [...prev];
      while (next.length < pizDenom) next.push(false);
      next[idx] = !next[idx];
      return next;
    });
  };

  const checkPizzaWin = async () => {
    const ratioMatch = Math.abs(currentPizzaRatio - pizChallenge.targetFraction) < 0.005;
    const denomMatch = !pizChallenge.exactDenom || pizDenom === pizChallenge.exactDenom;
    if (!ratioMatch || !denomMatch) {
      setComboStreak(0);
      showToast(
        isBn
          ? pizChallenge.exactDenom && pizDenom !== pizChallenge.exactDenom
            ? `এই চ্যালেঞ্জে মোট ${fmt(pizChallenge.exactDenom)}টি টুকরো ব্যবহার করতে হবে।`
            : `এখন ${fmt(selectedCount)}/${fmt(pizDenom)} (${fmt(currentPizzaPct)}%) আছে — লক্ষ্য অনুযায়ী পরিবর্তন করো!`
          : pizChallenge.exactDenom && pizDenom !== pizChallenge.exactDenom
          ? `Set total slices to ${pizChallenge.exactDenom} for this challenge.`
          : `Currently ${selectedCount}/${pizDenom} (${currentPizzaPct}%). Adjust slices to match the goal!`,
        'info'
      );
      return;
    }
    if (pizVerifiedId !== pizChallenge.id) {
      setPizVerifiedId(pizChallenge.id);
      await rewardSolve(25, 'Fraction Pizza Slicer', 'ভগ্নাংশ পিজ্জা স্লাইসার');
    }
  };

  const nextPizzaChallenge = () => {
    const nextI = (pizIdx + 1) % pizzaDeck.length;
    const nextC = pizzaDeck[nextI];
    setPizIdx(nextI);
    setPizDenom(nextC.defaultDenom);
    setSelectedSlices(Array(nextC.defaultDenom).fill(false));
    setPizVerifiedId(null);
  };

  // =========================================================================
  // 3. Angle Laser Protractor State
  // =========================================================================
  const [laserIdx, setLaserIdx] = useState(0);
  const laserChallenge = LASER_CHALLENGES[laserIdx % LASER_CHALLENGES.length];
  const [laserAngle, setLaserAngle] = useState<number>(35);
  const [laserVerifiedId, setLaserVerifiedId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingLaser, setDraggingLaser] = useState(false);

  const angleKind =
    laserAngle === 0
      ? { en: 'Zero Angle', bn: 'শূন্য কোণ' }
      : laserAngle < 90
      ? { en: 'Acute Angle', bn: 'সূক্ষ্মকোণ' }
      : laserAngle === 90
      ? { en: 'Right Angle', bn: 'সমকোণ' }
      : laserAngle < 180
      ? { en: 'Obtuse Angle', bn: 'স্থূলকোণ' }
      : { en: 'Straight Angle', bn: 'সরলকোণ' };

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    const el = svgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.84;
    const dx = clientX - cx;
    const dy = cy - clientY;
    const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const clamped = Math.max(0, Math.min(180, Math.round(rawDeg)));
    setLaserAngle(clamped);
  };

  const checkLaserWin = async () => {
    if (Math.abs(laserAngle - laserChallenge.targetAngle) > laserChallenge.tolerance) {
      setComboStreak(0);
      showToast(
        isBn
          ? `বর্তমান কোণ ${fmt(laserAngle)}° — লক্ষ্য ${fmt(laserChallenge.targetAngle)}°-এর কাছাকাছি নিয়ে যাও!`
          : `Current angle is ${laserAngle}° — aim within ±${laserChallenge.tolerance}° of ${laserChallenge.targetAngle}°!`,
        'info'
      );
      return;
    }
    if (laserVerifiedId !== laserChallenge.id) {
      setLaserVerifiedId(laserChallenge.id);
      await rewardSolve(25, 'Angle Laser Protractor', 'কৌণিক লেজার চাঁদা');
    }
  };

  const nextLaserChallenge = () => {
    setLaserIdx((i) => (i + 1) % LASER_CHALLENGES.length);
    setLaserVerifiedId(null);
  };

  // =========================================================================
  // 4. Magic Function Machine State
  // =========================================================================
  const machineDeck = useMemo(() => buildMachineRules(gradeLevel), [gradeLevel]);
  const [machIdx, setMachIdx] = useState(0);
  const machRule = machineDeck[machIdx % machineDeck.length];
  const [machineHistory, setMachineHistory] = useState<{ input: number; output: number }[]>(() => [
    { input: 2, output: machineDeck[0].fn(2) },
    { input: 4, output: machineDeck[0].fn(4) },
  ]);
  const [customIn, setCustomIn] = useState('3');
  const [selectedRuleOpt, setSelectedRuleOpt] = useState<string>('');
  const [predictOut, setPredictOut] = useState<string>('');
  const [machineSolvedId, setMachineSolvedId] = useState<string | null>(null);
  const [machinePulse, setMachinePulse] = useState(false);

  const dropIntoMachine = (val: number) => {
    if (Number.isNaN(val)) return;
    const clamped = Math.max(-50, Math.min(100, Math.round(val)));
    const out = machRule.fn(clamped);
    setMachinePulse(true);
    setTimeout(() => setMachinePulse(false), 380);
    setMachineHistory((prev) => [{ input: clamped, output: out }, ...prev].slice(0, 6));
  };

  const checkMachineWin = async () => {
    const expectedOut = machRule.fn(machRule.predictInput);
    const ruleOk = selectedRuleOpt === machRule.correctOptionId;
    const predictOk = Number(predictOut.trim()) === expectedOut;

    if (!ruleOk || !predictOk) {
      setComboStreak(0);
      showToast(
        isBn
          ? !ruleOk
            ? 'মেশিনে আরও কিছু সংখ্যা ফেলে নিয়মটি যাচাই করে সঠিক সূত্র বেছে নাও।'
            : `সূত্রটি ঠিক আছে! এবার ইনপুট ${fmt(machRule.predictInput)} দিলে আউটপুট কত হবে হিসাব করো।`
          : !ruleOk
          ? 'Test one more input in the machine and pick the matching rule!'
          : `Great rule match! Now calculate the exact output when input = ${machRule.predictInput}.`,
        'info'
      );
      return;
    }

    if (machineSolvedId !== machRule.id) {
      setMachineSolvedId(machRule.id);
      await rewardSolve(30, 'Magic Function Machine', 'ম্যাজিক ফাংশন মেশিন');
    }
  };

  const nextMachineChallenge = () => {
    const nextI = (machIdx + 1) % machineDeck.length;
    const nextR = machineDeck[nextI];
    setMachIdx(nextI);
    setMachineHistory([
      { input: 1, output: nextR.fn(1) },
      { input: 3, output: nextR.fn(3) },
    ]);
    setSelectedRuleOpt('');
    setPredictOut('');
    setMachineSolvedId(null);
  };

  // Activity Selector Tabs (30 Interactive Labs)
  const tabs: {
    id: PlaygroundActivity;
    category: Exclude<PlaygroundCategory, 'all'>;
    labelEn: string;
    labelBn: string;
    icon: React.ComponentType<{ className?: string }>;
    accentCls: string;
  }[] = [
    { id: 'balance', category: 'numbers', labelEn: 'Balance Scale', labelBn: 'দাঁড়িপাল্লা সমতা', icon: Scale, accentCls: 'from-sky-500 to-cyan-500' },
    { id: 'pizza', category: 'numbers', labelEn: 'Fraction Pizza', labelBn: 'ভগ্নাংশ পিজ্জা', icon: PieChart, accentCls: 'from-amber-500 to-orange-500' },
    { id: 'laser', category: 'geometry', labelEn: 'Angle Laser', labelBn: 'কৌণিক লেজার', icon: Compass, accentCls: 'from-violet-500 to-fuchsia-500' },
    { id: 'machine', category: 'logic', labelEn: 'Function Machine', labelBn: 'ফাংশন মেশিন', icon: Cpu, accentCls: 'from-emerald-500 to-teal-500' },
    { id: 'tiles', category: 'geometry', labelEn: 'Area & Perimeter', labelBn: 'ক্ষেত্রফল গ্রিড', icon: Grid3X3, accentCls: 'from-teal-500 to-cyan-500' },
    { id: 'placevalue', category: 'numbers', labelEn: 'Place Value Blocks', labelBn: 'স্থানীয় মান ব্লক', icon: Layers, accentCls: 'from-lime-500 to-emerald-500' },
    { id: 'clock', category: 'measurement', labelEn: 'Clock & Time', labelBn: 'ঘড়ি ও সময়', icon: Clock, accentCls: 'from-indigo-500 to-blue-500' },
    { id: 'coords', category: 'geometry', labelEn: 'Coordinate Hunt', labelBn: 'স্থানাঙ্ক রত্ন', icon: MapPin, accentCls: 'from-rose-500 to-pink-500' },
    { id: 'numberline', category: 'numbers', labelEn: 'Number Line Hop', labelBn: 'সংখ্যারেখা লাফ', icon: Footprints, accentCls: 'from-emerald-500 to-green-500' },
    { id: 'symmetry', category: 'geometry', labelEn: 'Symmetry Mirror', labelBn: 'প্রতিসাম্য আয়না', icon: FlipHorizontal2, accentCls: 'from-fuchsia-500 to-purple-500' },
    { id: 'probability', category: 'logic', labelEn: 'Spinner Lab', labelBn: 'সম্ভাব্যতা চাকা', icon: Disc, accentCls: 'from-amber-500 to-yellow-500' },
    { id: 'money', category: 'measurement', labelEn: 'Taka Cashier', labelBn: 'টাকা ক্যাশিয়ার', icon: Banknote, accentCls: 'from-green-500 to-emerald-600' },
    { id: 'bargraph', category: 'measurement', labelEn: 'Bar Chart Lab', labelBn: 'স্তম্ভচিত্র গ্রাফ', icon: BarChart3, accentCls: 'from-orange-500 to-red-500' },
    { id: 'pattern', category: 'logic', labelEn: 'Pattern Detective', labelBn: 'প্যাটার্ন ধাঁধা', icon: Shapes, accentCls: 'from-cyan-500 to-sky-500' },
    { id: 'volume', category: 'geometry', labelEn: '3D Cube Volume', labelBn: 'ঘনক আয়তন (3D)', icon: Box, accentCls: 'from-blue-500 to-indigo-600' },
    { id: 'array', category: 'numbers', labelEn: 'Multiply Arrays', labelBn: 'গুণের অ্যারে গ্রিড', icon: LayoutGrid, accentCls: 'from-sky-500 to-blue-600' },
    { id: 'factors', category: 'numbers', labelEn: 'Prime & Factors', labelBn: 'মৌলিক ও গুণনীয়ক', icon: GitBranch, accentCls: 'from-violet-500 to-indigo-500' },
    { id: 'decimals', category: 'numbers', labelEn: 'Decimal 100-Grid', labelBn: 'দশমিক শতক গ্রিড', icon: Hash, accentCls: 'from-teal-500 to-emerald-500' },
    { id: 'ratio', category: 'numbers', labelEn: 'Ratio Mixer', labelBn: 'অনুপাত মিক্সার', icon: FlaskConical, accentCls: 'from-pink-500 to-rose-500' },
    { id: 'roman', category: 'numbers', labelEn: 'Roman Numerals', labelBn: 'রোমান সংখ্যা', icon: Landmark, accentCls: 'from-amber-500 to-orange-600' },
    { id: 'divisibility', category: 'numbers', labelEn: 'Divisibility Sort', labelBn: 'বিভাজ্যতা বাছাই', icon: Filter, accentCls: 'from-emerald-500 to-cyan-500' },
    { id: 'venn', category: 'logic', labelEn: 'Venn Sets Lab', labelBn: 'ভেন চিত্র সেট', icon: Orbit, accentCls: 'from-cyan-500 to-teal-500' },
    { id: 'calendar', category: 'measurement', labelEn: 'Calendar Explorer', labelBn: 'ক্যালেন্ডার গণনা', icon: CalendarDays, accentCls: 'from-indigo-500 to-violet-500' },
    { id: 'thermometer', category: 'measurement', labelEn: 'Thermometer Lab', labelBn: 'তাপমাত্রা ল্যাব', icon: Thermometer, accentCls: 'from-rose-500 to-orange-500' },
    { id: 'capacity', category: 'measurement', labelEn: 'Liquid Beaker', labelBn: 'তরলের আয়তন', icon: Droplets, accentCls: 'from-sky-500 to-cyan-600' },
    { id: 'triangle', category: 'geometry', labelEn: 'Triangle Lab', labelBn: 'ত্রিভুজ প্রকারভেদ', icon: Triangle, accentCls: 'from-purple-500 to-violet-600' },
    { id: 'polygon', category: 'geometry', labelEn: 'Polygon Angles', labelBn: 'বহুভুজ ও কোণ', icon: Hexagon, accentCls: 'from-teal-500 to-sky-500' },
    { id: 'speed', category: 'measurement', labelEn: 'Speed & Distance', labelBn: 'গতি ও দূরত্ব', icon: Gauge, accentCls: 'from-blue-500 to-cyan-500' },
    { id: 'discount', category: 'measurement', labelEn: 'Discount Shop', labelBn: 'শতকরা ছাড় শপ', icon: Tag, accentCls: 'from-amber-500 to-rose-500' },
    { id: 'magicsquare', category: 'logic', labelEn: 'Magic Square 3×3', labelBn: 'ম্যাজিক স্কয়ার', icon: Table2, accentCls: 'from-emerald-500 to-lime-500' },
  ];

  const visibleTabs = useMemo(
    () => (category === 'all' ? tabs : tabs.filter((t) => t.category === category)),
    [category]
  );

  // Pizza wedge helper
  const renderPizzaWedges = () => {
    const cx = 130;
    const cy = 130;
    const r = 108;
    const wedges = [];
    for (let i = 0; i < pizDenom; i++) {
      const startAngle = (i * 2 * Math.PI) / pizDenom - Math.PI / 2;
      const endAngle = ((i + 1) * 2 * Math.PI) / pizDenom - Math.PI / 2;
      const x1 = cx + r * Math.cos(startAngle);
      const y1 = cy + r * Math.sin(startAngle);
      const x2 = cx + r * Math.cos(endAngle);
      const y2 = cy + r * Math.sin(endAngle);
      const largeArc = 2 * Math.PI / pizDenom > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
      const midAngle = (startAngle + endAngle) / 2;
      const pepX = cx + r * 0.56 * Math.cos(midAngle);
      const pepY = cy + r * 0.56 * Math.sin(midAngle);
      const active = Boolean(selectedSlices[i]);

      wedges.push(
        <g
          key={i}
          onClick={() => toggleSlice(i)}
          className="cursor-pointer transition-opacity hover:opacity-90"
        >
          <path
            d={d}
            fill={active ? '#f59e0b' : 'rgba(148, 163, 184, 0.14)'}
            stroke={active ? '#b45309' : 'rgba(148, 163, 184, 0.45)'}
            strokeWidth={2.5}
          />
          {active && (
            <circle cx={pepX} cy={pepY} r={pizDenom >= 9 ? 5 : 7.5} fill="#dc2626" opacity={0.85} />
          )}
        </g>
      );
    }
    return wedges;
  };

  // Laser beam coordinates
  const laserRad = (laserAngle * Math.PI) / 180;
  const laserOriginX = 180;
  const laserOriginY = 185;
  const laserLen = 132;
  const laserEndX = laserOriginX + laserLen * Math.cos(laserRad);
  const laserEndY = laserOriginY - laserLen * Math.sin(laserRad);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border glass-panel-3d student-hero-gradient p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            {isBn
              ? 'হাতে-কলমে গণিত · ভিজ্যুয়াল ও ডায়নামিক অনুশীলন'
              : 'Hands-On Discovery · Visual & Dynamic Learning'}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display">
            {isBn ? 'স্মার্ট ইন্টারঅ্যাকটিভ ম্যাথ প্লেগ্রাউন্ড' : 'Smart Interactive Math Playground'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'সংখ্যা, ভগ্নাংশ, জ্যামিতি, পরিমাপ, টাকা, সময়, গ্রাফ ও লজিকসহ মোট ৩০টি ভিজ্যুয়াল ও ইন্টারঅ্যাকটিভ গণিত অনুশীলন।'
              : 'Explore 30 hands-on math tools across Numbers, Geometry, Measurement, Money, Graphs & Logic.'}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isBn ? 'সম্পন্ন চ্যালেঞ্জ' : 'Solved'}
            </div>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {fmt(sessionStars)}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
          <div className="text-right">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {isBn ? 'টানা কম্বো' : 'Combo'}
            </div>
            <div className="text-lg font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
              <Flame className="w-4 h-4" />
              {fmt(comboStreak)}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'all', bn: `সবগুলো (${fmt(30)})`, en: 'All (30)' },
            { id: 'numbers', bn: `সংখ্যা ও বীজগণিত (${fmt(10)})`, en: 'Numbers & Algebra (10)' },
            { id: 'geometry', bn: `জ্যামিতি ও স্থান (${fmt(7)})`, en: 'Geometry & Space (7)' },
            { id: 'measurement', bn: `পরিমাপ, টাকা ও তথ্য (${fmt(8)})`, en: 'Measure, Money & Data (8)' },
            { id: 'logic', bn: `লজিক ও ধাঁধা (${fmt(5)})`, en: 'Logic & Puzzles (5)' },
          ] as { id: PlaygroundCategory; bn: string; en: string }[]
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              category === cat.id
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBn ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      {/* Interactive Activity Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activity === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivity(tab.id)}
              className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                active
                  ? `bg-gradient-to-r ${tab.accentCls} text-white border-transparent shadow-lg`
                  : 'glass-tile-3d text-slate-700 dark:text-slate-200 hover:border-cyan-500/40'
              }`}
            >
              <span
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  active ? 'bg-white/20' : 'bg-slate-200/70 dark:bg-slate-800'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
              </span>
              <span className="text-sm font-semibold truncate">
                {isBn ? tab.labelBn : tab.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* ACTIVITY 1: SMART BALANCE SCALE                                   */}
      {/* ================================================================= */}
      {activity === 'balance' && (
        <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                {isBn
                  ? `চ্যালেঞ্জ ${fmt((balIdx % balanceDeck.length) + 1)} / ${fmt(balanceDeck.length)}`
                  : `Challenge ${(balIdx % balanceDeck.length) + 1} of ${balanceDeck.length}`}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isBn ? balChallenge.titleBn : balChallenge.titleEn}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {isBn ? balChallenge.promptBn : balChallenge.promptEn}
              </p>
            </div>
            <button
              type="button"
              onClick={nextBalanceChallenge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isBn ? 'নতুন চ্যালেঞ্জ' : 'New Challenge'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Live SVG Balance Scale */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
              <svg viewBox="0 0 420 250" className="w-full max-w-md">
                {/* Base & Pillar */}
                <rect x="130" y="218" width="160" height="14" rx="7" fill="#334155" />
                <rect x="203" y="70" width="14" height="150" rx="4" fill="#475569" />
                <circle cx="210" cy="70" r="10" fill={isBalanced ? '#10b981' : '#38bdf8'} />

                {/* Tilting Beam */}
                <motion.g
                  animate={{ rotate: prefersReducedMotion ? 0 : tiltDeg }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                  style={{ originX: '210px', originY: '70px' }}
                >
                  <rect x="55" y="65" width="310" height="10" rx="5" fill="#cbd5e1" />
                  {/* Left Pan */}
                  <line x1="75" y1="75" x2="55" y2="148" stroke="#94a3b8" strokeWidth="2.5" />
                  <line x1="75" y1="75" x2="95" y2="148" stroke="#94a3b8" strokeWidth="2.5" />
                  <path d="M 35 148 Q 75 172 115 148 Z" fill="#0ea5e9" opacity="0.9" />
                  <rect x="44" y="108" width="62" height="36" rx="8" fill="#0284c7" />
                  <text
                    x="75"
                    y="131"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="15"
                    fontWeight="bold"
                  >
                    {fmt(leftWeight)}
                  </text>

                  {/* Right Pan */}
                  <line x1="345" y1="75" x2="325" y2="148" stroke="#94a3b8" strokeWidth="2.5" />
                  <line x1="345" y1="75" x2="365" y2="148" stroke="#94a3b8" strokeWidth="2.5" />
                  <path d="M 305 148 Q 345 172 385 148 Z" fill="#8b5cf6" opacity="0.9" />
                  <rect x="314" y="108" width="62" height="36" rx="8" fill="#7c3aed" />
                  <text
                    x="345"
                    y="131"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="15"
                    fontWeight="bold"
                  >
                    {fmt(rightWeight)}
                  </text>
                </motion.g>
              </svg>

              <p
                className={`text-sm font-semibold mt-1 ${
                  isBalanced ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {isBalanced
                  ? isBn
                    ? 'দারুণ! উভয় পাল্লা এখন সমান ভারসাম্যে আছে!'
                    : 'Balanced! Left side equals Right side!'
                  : leftWeight > rightWeight
                  ? isBn
                    ? `বাম পাল্লা ${fmt(leftWeight - rightWeight)} বেশি ভারী`
                    : `Left side is heavier by ${leftWeight - rightWeight}`
                  : isBn
                  ? `ডান পাল্লা ${fmt(rightWeight - leftWeight)} বেশি ভারী`
                  : `Right side is heavier by ${rightWeight - leftWeight}`}
              </p>
            </div>

            {/* Interactive Weight Controls */}
            <div className="lg:col-span-5 space-y-4">
              {balChallenge.leftMultiplier > 0 ? (
                <div className="p-5 rounded-2xl glass-tile-3d border space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {isBn ? 'রহস্যময় বাক্স x-এর মান' : 'Mystery Box x Value'}
                    </span>
                    <span className="text-xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                      x = {fmt(balX)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    step={1}
                    value={balX}
                    onChange={(e) => setBalX(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setBalX(v)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                          balX === v
                            ? 'bg-cyan-500 text-white border-cyan-500'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50'
                        }`}
                      >
                        {fmt(v)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl glass-tile-3d border space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {isBn ? 'ডান পাল্লায় ওজন যোগ/বিয়োগ' : 'Add / Remove Right Pan Blocks'}
                    </span>
                    <span className="text-base font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
                      {fmt(balChallenge.rightFixed)} + {fmt(balAddedRight)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {balChallenge.blocks.map((b) => (
                      <button
                        key={`add_${b}`}
                        type="button"
                        onClick={() => setBalAddedRight((v) => Math.min(40, v + b))}
                        className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-sm font-bold font-mono hover:bg-emerald-500/25 transition-colors"
                      >
                        +{fmt(b)}
                      </button>
                    ))}
                    {balChallenge.blocks.map((b) => (
                      <button
                        key={`sub_${b}`}
                        type="button"
                        onClick={() => setBalAddedRight((v) => Math.max(0, v - b))}
                        className="px-3.5 py-2 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm font-bold font-mono hover:bg-rose-500/20 transition-colors"
                      >
                        −{fmt(b)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={checkBalanceWin}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isBn ? 'ভারসাম্য যাচাই করো' : 'Check Balance'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBalX(1);
                    setBalAddedRight(0);
                  }}
                  className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {isBn ? 'রিসেট' : 'Reset'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ACTIVITY 2: FRACTION PIZZA SLICER                                 */}
      {/* ================================================================= */}
      {activity === 'pizza' && (
        <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {isBn
                  ? `পিজ্জা মিশন ${fmt((pizIdx % pizzaDeck.length) + 1)} / ${fmt(pizzaDeck.length)}`
                  : `Pizza Mission ${(pizIdx % pizzaDeck.length) + 1} of ${pizzaDeck.length}`}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isBn ? pizChallenge.promptBn : pizChallenge.promptEn}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isBn ? pizChallenge.hintBn : pizChallenge.hintEn}
              </p>
            </div>
            <button
              type="button"
              onClick={nextPizzaChallenge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isBn ? 'পরের পিজ্জা' : 'Next Pizza'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Interactive SVG Pizza */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-2xl bg-slate-950/90 border border-slate-800 p-6">
              <svg viewBox="0 0 260 260" className="w-60 h-60 select-none">
                <circle cx="130" cy="130" r="118" fill="#d97706" opacity="0.28" />
                {renderPizzaWedges()}
              </svg>
              <p className="text-xs text-slate-400 mt-2">
                {isBn
                  ? 'যেকোনো টুকরোয় ক্লিক করে রঙ যোগ বা বাদ দিন'
                  : 'Tap any slice to toggle it on or off'}
              </p>
            </div>

            {/* Live Fraction, Decimal, Percentage & Cut Controls */}
            <div className="lg:col-span-6 space-y-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-4 rounded-xl glass-tile-3d border">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isBn ? 'ভগ্নাংশ' : 'Fraction'}
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                    {fmt(selectedCount)}/{fmt(pizDenom)}
                  </div>
                </div>
                <div className="p-4 rounded-xl glass-tile-3d border">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isBn ? 'দশমিক' : 'Decimal'}
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 mt-1">
                    {fmt(currentPizzaRatio.toFixed(2))}
                  </div>
                </div>
                <div className="p-4 rounded-xl glass-tile-3d border">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isBn ? 'শতকরা' : 'Percent'}
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                    {fmt(currentPizzaPct)}%
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl glass-tile-3d border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {isBn ? 'মোট টুকরোর সংখ্যা (হর)' : 'Total Slices (Denominator)'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => resizePizza(pizDenom - 1)}
                      className="w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-200 dark:hover:bg-slate-800"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono font-bold">{fmt(pizDenom)}</span>
                    <button
                      type="button"
                      onClick={() => resizePizza(pizDenom + 1)}
                      className="w-8 h-8 rounded-lg border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-200 dark:hover:bg-slate-800"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[2, 3, 4, 5, 6, 8, 10, 12].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => resizePizza(d)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border ${
                        pizDenom === d
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {fmt(d)}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={checkPizzaWin}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-amber"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isBn ? 'ভগ্নাংশ যাচাই করো' : 'Verify Pizza Fraction'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ACTIVITY 3: ANGLE LASER PROTRACTOR                                */}
      {/* ================================================================= */}
      {activity === 'laser' && (
        <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
                {isBn
                  ? `কোণ মিশন ${fmt((laserIdx % LASER_CHALLENGES.length) + 1)} / ${fmt(LASER_CHALLENGES.length)}`
                  : `Angle Mission ${(laserIdx % LASER_CHALLENGES.length) + 1} of ${LASER_CHALLENGES.length}`}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isBn ? laserChallenge.promptBn : laserChallenge.promptEn}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isBn ? laserChallenge.hintBn : laserChallenge.hintEn}
              </p>
            </div>
            <button
              type="button"
              onClick={nextLaserChallenge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isBn ? 'পরের কোণ' : 'Next Angle'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
              <svg
                ref={svgRef}
                viewBox="0 0 360 220"
                className="w-full max-w-md touch-none cursor-crosshair select-none"
                onPointerDown={(e) => {
                  setDraggingLaser(true);
                  updateAngleFromPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (draggingLaser) updateAngleFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => setDraggingLaser(false)}
                onPointerLeave={() => setDraggingLaser(false)}
              >
                {/* Semicircle Protractor */}
                <path
                  d="M 48 185 A 132 132 0 0 1 312 185 Z"
                  fill="rgba(139, 92, 246, 0.12)"
                  stroke="rgba(148, 163, 184, 0.4)"
                  strokeWidth="2"
                />
                {/* Tick marks every 15 degrees */}
                {Array.from({ length: 13 }).map((_, idx) => {
                  const deg = idx * 15;
                  const rad = (deg * Math.PI) / 180;
                  const x1 = 180 + 122 * Math.cos(rad);
                  const y1 = 185 - 122 * Math.sin(rad);
                  const x2 = 180 + 132 * Math.cos(rad);
                  const y2 = 185 - 132 * Math.sin(rad);
                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#94a3b8"
                      strokeWidth={deg % 45 === 0 ? 2.5 : 1.2}
                    />
                  );
                })}
                {/* Baseline Ray (0°) */}
                <line x1="180" y1="185" x2="312" y2="185" stroke="#38bdf8" strokeWidth="3.5" />
                {/* Active Laser Ray */}
                <line
                  x1={laserOriginX}
                  y1={laserOriginY}
                  x2={laserEndX}
                  y2={laserEndY}
                  stroke="#f43f5e"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx={laserEndX} cy={laserEndY} r="7" fill="#fb7185" />
                <circle cx={laserOriginX} cy={laserOriginY} r="6" fill="#38bdf8" />
                <text x="180" y="208" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="bold">
                  {fmt(laserAngle)}° · {isBn ? angleKind.bn : angleKind.en}
                </text>
              </svg>
              <p className="text-xs text-slate-400 mt-1">
                {isBn
                  ? 'চাঁদার ওপর আঙুল বা মাউস টেনে লেজার ঘোরান'
                  : 'Drag or tap anywhere on the protractor arc to aim the laser'}
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="p-5 rounded-2xl glass-tile-3d border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {isBn ? 'কোণের পরিমাপ' : 'Measured Angle'}
                  </span>
                  <span className="text-2xl font-bold font-mono tabular-nums text-violet-600 dark:text-violet-400">
                    {fmt(laserAngle)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={laserAngle}
                  onChange={(e) => setLaserAngle(Number(e.target.value))}
                  className="w-full accent-violet-500 cursor-pointer"
                />
                <div className="flex flex-wrap gap-2">
                  {[30, 45, 60, 90, 120, 135, 180].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setLaserAngle(deg)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                        laserAngle === deg
                          ? 'bg-violet-500 text-white border-violet-500'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {fmt(deg)}°
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={checkLaserWin}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-violet"
              >
                <Target className="w-4 h-4" />
                {isBn ? 'কোণ যাচাই করো' : 'Lock & Check Angle'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ACTIVITY 4: MAGIC FUNCTION MACHINE                                */}
      {/* ================================================================= */}
      {activity === 'machine' && (
        <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {isBn
                  ? `মেশিন পাজল ${fmt((machIdx % machineDeck.length) + 1)} / ${fmt(machineDeck.length)}`
                  : `Machine Puzzle ${(machIdx % machineDeck.length) + 1} of ${machineDeck.length}`}
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isBn
                  ? 'রহস্যময় ফাংশন মেশিনের গোপন নিয়ম খুঁজে বের করো!'
                  : 'Crack the Secret Rule Inside the Function Machine!'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {isBn
                  ? 'মেশিনে সংখ্যা ফেলে ইনপুট ও আউটপুট দেখো, সঠিক সূত্র বেছে নাও এবং শেষ প্রশ্নের উত্তর দাও।'
                  : 'Drop numbers into the hopper, observe Input → Output pairs, pick the rule, and predict the final output.'}
              </p>
            </div>
            <button
              type="button"
              onClick={nextMachineChallenge}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {isBn ? 'নতুন মেশিন' : 'Next Machine'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Drop Inputs + Visual Machine */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-center flex-1 p-3 rounded-xl bg-sky-500/15 border border-sky-500/35">
                    <div className="text-[11px] text-sky-300">{isBn ? 'ইনপুট (n)' : 'Input (n)'}</div>
                    <div className="text-2xl font-bold font-mono text-white mt-0.5">
                      {fmt(machineHistory[0]?.input ?? 0)}
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                  <motion.div
                    animate={
                      machinePulse && !prefersReducedMotion
                        ? { scale: [1, 1.08, 1], rotate: [0, 6, -6, 0] }
                        : {}
                    }
                    className="text-center flex-1 p-3 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/25 border border-emerald-400/50"
                  >
                    <Cpu className="w-6 h-6 text-emerald-300 mx-auto" />
                    <div className="text-xs font-bold text-white mt-1">
                      {isBn ? 'গোপন নিয়ম ?' : 'Secret Rule ?'}
                    </div>
                  </motion.div>
                  <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
                  <div className="text-center flex-1 p-3 rounded-xl bg-amber-500/15 border border-amber-500/35">
                    <div className="text-[11px] text-amber-300">{isBn ? 'আউটপুট' : 'Output'}</div>
                    <div className="text-2xl font-bold font-mono text-white mt-0.5">
                      {fmt(machineHistory[0]?.output ?? 0)}
                    </div>
                  </div>
                </div>

                {/* Test Input Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {[1, 2, 3, 4, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => dropIntoMachine(n)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-xs font-mono font-bold text-slate-200 transition-colors"
                    >
                      {isBn ? `দাও ${fmt(n)}` : `Drop ${n}`}
                    </button>
                  ))}
                  <div className="flex items-center gap-1.5 ml-auto">
                    <input
                      type="number"
                      value={customIn}
                      onChange={(e) => setCustomIn(e.target.value)}
                      className="w-16 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                    />
                    <button
                      type="button"
                      onClick={() => dropIntoMachine(Number(customIn))}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white"
                    >
                      {isBn ? 'চালান' : 'Run'}
                    </button>
                  </div>
                </div>

                {/* Observed Input -> Output Table */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                  {machineHistory.map((row, idx) => (
                    <div
                      key={`${row.input}_${idx}`}
                      className="px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-mono tabular-nums flex items-center justify-between text-slate-200"
                    >
                      <span className="text-sky-400">{fmt(row.input)}</span>
                      <span className="text-slate-500">→</span>
                      <span className="text-amber-400 font-bold">{fmt(row.output)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Solve the Rule & Predict */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-2xl glass-tile-3d border space-y-3">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isBn ? '১. মেশিনের গোপন নিয়ম কোনটি?' : '1. Which rule matches the machine?'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {machRule.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRuleOpt(opt.id)}
                      className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                        selectedRuleOpt === opt.id
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
                      }`}
                    >
                      {isBn ? opt.labelBn : opt.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl glass-tile-3d border space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {isBn
                    ? `২. ভবিষ্যদ্বাণী করো: ইনপুট ${fmt(machRule.predictInput)} হলে আউটপুট কত হবে?`
                    : `2. Predict: What is the output when input = ${machRule.predictInput}?`}
                </label>
                <input
                  type="number"
                  value={predictOut}
                  onChange={(e) => setPredictOut(e.target.value)}
                  placeholder={isBn ? 'তোমার উত্তর লিখো...' : 'Enter predicted output...'}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-sm font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="button"
                onClick={checkMachineWin}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
              >
                <Sparkles className="w-4 h-4" />
                {isBn ? 'মেশিন আনলক করো' : 'Unlock Machine'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ACTIVITIES 5-8: EXTRA HANDS-ON MATH MODULES                       */}
      {/* ================================================================= */}
      {activity === 'tiles' && (
        <TileArchitectActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'placevalue' && (
        <PlaceValueBuilderActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'clock' && (
        <ClockTimeActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'coords' && (
        <CoordinateTreasureActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}

      {/* ================================================================= */}
      {/* ACTIVITIES 9-15: MORE HANDS-ON MATH MODULES                       */}
      {/* ================================================================= */}
      {activity === 'numberline' && (
        <NumberLineJumperActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'symmetry' && (
        <SymmetryMirrorActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'probability' && (
        <SpinnerProbabilityActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'money' && (
        <MoneyCashierActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'bargraph' && (
        <BarGraphBuilderActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'pattern' && (
        <PatternSequenceActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}
      {activity === 'volume' && (
        <CubeVolumeBuilderActivity
          isBn={isBn}
          gradeLevel={gradeLevel}
          onSolve={rewardSolve}
          onMiss={handleMiss}
        />
      )}

      {/* ================================================================= */}
      {/* ACTIVITIES 16-30: EXPANDED INTERACTIVE MATH PACKS A & B           */}
      {/* ================================================================= */}
      {activity === 'array' && (
        <MultiplicationArrayActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'factors' && (
        <FactorPrimeLabActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'decimals' && (
        <DecimalHundredGridActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'ratio' && (
        <RatioPotionActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'roman' && (
        <RomanNumeralActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'divisibility' && (
        <DivisibilitySorterActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'venn' && (
        <VennDiagramActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'calendar' && (
        <CalendarDaysActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'thermometer' && (
        <ThermometerLabActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'capacity' && (
        <LiquidCapacityActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'triangle' && (
        <TriangleClassifierActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'polygon' && (
        <PolygonAnglesActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'speed' && (
        <SpeedDistanceTrackActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'discount' && (
        <PercentageDiscountActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
      {activity === 'magicsquare' && (
        <MagicSquareActivity isBn={isBn} gradeLevel={gradeLevel} onSolve={rewardSolve} onMiss={handleMiss} />
      )}
    </div>
  );
};

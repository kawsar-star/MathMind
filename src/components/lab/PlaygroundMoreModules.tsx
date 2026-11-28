import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Banknote,
  BarChart3,
  Box,
  CheckCircle2,
  Disc,
  FlipHorizontal2,
  Footprints,
  RefreshCw,
  Shapes,
  Sparkles,
} from 'lucide-react';
import { toBnNum } from '../../i18n/translations';
import type { ExtraModuleProps } from './PlaygroundExtraModules';

const fmtNum = (n: number | string, isBn: boolean) => (isBn ? toBnNum(n, 'bn') : String(n));

// =========================================================================
// 9. Number Line Frog Jumper
// =========================================================================
interface NumberLineMission {
  id: string;
  min: number;
  max: number;
  start: number;
  target: number;
  promptEn: string;
  promptBn: string;
  hintEn: string;
  hintBn: string;
}

function getNumberLineMissions(gradeLevel: number): NumberLineMission[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'nl_e1',
        min: 0,
        max: 20,
        start: 4,
        target: 13,
        promptEn: 'Start at 4 and jump forward +9 to land on 13!',
        promptBn: '৪ থেকে শুরু করে +৯ লাফ দিয়ে ১৩-তে পৌঁছাও!',
        hintEn: 'Try +5 then +2 +2, or combine jumps cleanly.',
        hintBn: 'যেমন: +৫ দিয়ে ৯-এ গিয়ে তারপর +২ +২ দিয়ে ১৩-তে যাও।',
      },
      {
        id: 'nl_e2',
        min: 0,
        max: 20,
        start: 16,
        target: 7,
        promptEn: 'Start at 16 and hop backward to 7 (16 − 9)!',
        promptBn: '১৬ থেকে পিছনে লাফিয়ে ৭-এ পৌঁছাও (১৬ − ৯)!',
        hintEn: 'Use −5 and −2 buttons to move left on the line.',
        hintBn: 'বামে যেতে −৫ এবং −২ বোতাম ব্যবহার করো।',
      },
      {
        id: 'nl_e3',
        min: 0,
        max: 20,
        start: 3,
        target: 18,
        promptEn: 'Skip-jump by +5 three times from 3 to reach 18!',
        promptBn: '৩ থেকে পরপর ৩ বার +৫ করে লাফ দিয়ে ১৮-তে যাও!',
        hintEn: '3 → 8 → 13 → 18.',
        hintBn: '৩ → ৮ → ১৩ → ১৮।',
      },
    ];
  }
  return [
    {
      id: 'nl_h1',
      min: -10,
      max: 10,
      start: -4,
      target: 5,
      promptEn: 'Integer Leap: Start at −4 and add +9 to reach 5!',
      promptBn: 'পূর্ণসংখ্যার লাফ: −৪ থেকে শুরু করে +৯ যোগ করে ৫-এ যাও!',
      hintEn: 'Jump +4 to pass zero, then +5 more!',
      hintBn: 'শূন্যে পৌঁছাতে +৪ লাফ দাও, তারপর আরও +৫!',
    },
    {
      id: 'nl_h2',
      min: -10,
      max: 10,
      start: 3,
      target: -6,
      promptEn: 'Start at +3 and subtract 9 to land on −6!',
      promptBn: '+৩ থেকে ৯ বিয়োগ করে −৬-এ অবতরণ করো!',
      hintEn: 'Hop −5 then −2 −2 to cross below 0.',
      hintBn: '০-এর নিচে নামতে −৫ তারপর −২ −২ লাফ দাও।',
    },
    {
      id: 'nl_h3',
      min: -10,
      max: 10,
      start: -8,
      target: 4,
      promptEn: 'Reach +4 starting from −8 (+12 total distance)!',
      promptBn: '−৮ থেকে শুরু করে +৪-এ পৌঁছাও (মোট দূরত্ব +১২)!',
      hintEn: 'Two +5 hops plus one +2 hop gets you +12!',
      hintBn: 'দুইবার +৫ এবং একবার +২ দিলে মোট +১২ হয়!',
    },
  ];
}

export const NumberLineJumperActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  gradeLevel,
  onSolve,
  onMiss,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const missions = useMemo(() => getNumberLineMissions(gradeLevel), [gradeLevel]);
  const [idx, setIdx] = useState(0);
  const mission = missions[idx % missions.length];
  const [pos, setPos] = useState(mission.start);
  const [hops, setHops] = useState<{ from: number; to: number }[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const span = mission.max - mission.min;
  const xFor = (val: number) => 28 + ((val - mission.min) / span) * 444;

  const jump = (delta: number) => {
    const next = Math.max(mission.min, Math.min(mission.max, pos + delta));
    if (next === pos) return;
    setHops((prev) => [...prev, { from: pos, to: next }].slice(-8));
    setPos(next);
  };

  const resetMission = (nextIdx: number) => {
    const m = missions[nextIdx % missions.length];
    setIdx(nextIdx % missions.length);
    setPos(m.start);
    setHops([]);
    setSolvedId(null);
  };

  const checkWin = async () => {
    if (pos !== mission.target) {
      onMiss(
        `আপনি এখন ${fmtNum(pos, true)}-তে আছেন — লক্ষ্য ${fmtNum(mission.target, true)}-এ পৌঁছান!`,
        `You are currently at ${pos}. Hop to ${mission.target}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Number Line Jumper', 'সংখ্যারেখা লাফানো');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            {isBn
              ? `সংখ্যারেখা মিশন ${fmtNum((idx % missions.length) + 1, true)} / ${fmtNum(missions.length, true)}`
              : `Number Line Mission ${(idx % missions.length) + 1} of ${missions.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isBn ? mission.hintBn : mission.hintEn}
          </p>
        </div>
        <button
          type="button"
          onClick={() => resetMission(idx + 1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Mission'}
        </button>
      </div>

      {/* Interactive SVG Number Line */}
      <div className="rounded-2xl bg-slate-950/90 border border-slate-800 p-4 overflow-x-auto">
        <svg viewBox="0 0 500 155" className="w-full min-w-[440px] select-none">
          {/* Hop Arcs */}
          {hops.map((h, i) => {
            const x1 = xFor(h.from);
            const x2 = xFor(h.to);
            const mx = (x1 + x2) / 2;
            const arcLift = Math.max(22, Math.abs(x2 - x1) * 0.45);
            const forward = h.to > h.from;
            return (
              <path
                key={`${h.from}_${h.to}_${i}`}
                d={`M ${x1} 92 Q ${mx} ${92 - arcLift} ${x2} 92`}
                fill="none"
                stroke={forward ? '#34d399' : '#fb7185'}
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
            );
          })}

          {/* Axis Line */}
          <line x1="20" y1="96" x2="480" y2="96" stroke="#475569" strokeWidth="3" />

          {/* Ticks & Numbers */}
          {Array.from({ length: span + 1 }).map((_, k) => {
            const val = mission.min + k;
            const x = xFor(val);
            const isZero = val === 0;
            const isTarget = val === mission.target;
            return (
              <g key={val}>
                <line
                  x1={x}
                  y1={isZero || isTarget ? 85 : 90}
                  x2={x}
                  y2={isZero || isTarget ? 107 : 102}
                  stroke={isTarget ? '#fbbf24' : isZero ? '#38bdf8' : '#94a3b8'}
                  strokeWidth={isTarget || isZero ? 2.5 : 1.5}
                />
                <text
                  x={x}
                  y="124"
                  textAnchor="middle"
                  fill={isTarget ? '#fbbf24' : isZero ? '#38bdf8' : '#cbd5e1'}
                  fontSize="10.5"
                  fontWeight={isTarget || val === pos ? 'bold' : 'normal'}
                >
                  {fmtNum(val, isBn)}
                </text>
              </g>
            );
          })}

          {/* Target Flag */}
          <circle cx={xFor(mission.target)} cy={96} r="7" fill="rgba(251,191,36,0.28)" stroke="#fbbf24" strokeWidth="2" />

          {/* Animated Frog / Jumper Marker */}
          <motion.g
            animate={{ x: xFor(pos) }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 18 }}
          >
            <circle cx={0} cy={72} r="13" fill="#10b981" stroke="#ecfdf5" strokeWidth="2.5" />
            <text x={0} y={76} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
              {fmtNum(pos, isBn)}
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Hop Controls & Status */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {[-5, -2, -1, 1, 2, 5].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => jump(delta)}
              className={`px-3.5 py-2 rounded-xl border text-sm font-mono font-bold transition-colors ${
                delta > 0
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-rose-500/12 border-rose-500/30 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20'
              }`}
            >
              {delta > 0 ? `+${fmtNum(delta, isBn)}` : fmtNum(delta, isBn)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPos(mission.start);
              setHops([]);
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {isBn ? 'রিসেট' : 'Reset'}
          </button>
          <button
            type="button"
            onClick={checkWin}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Footprints className="w-4 h-4" />
            {isBn ? 'অবস্থান যাচাই করো' : 'Verify Landing'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 10. Symmetry Mirror Painter (6x6 Split Grid)
// =========================================================================
interface SymmetryPattern {
  id: string;
  nameEn: string;
  nameBn: string;
  leftHalf: number[][]; // 6 rows x 3 cols (0 or 1)
}

const SYM_PATTERNS: SymmetryPattern[] = [
  {
    id: 'sym_butterfly',
    nameEn: 'Butterfly Wing',
    nameBn: 'প্রজাপতির ডানা',
    leftHalf: [
      [1, 0, 0],
      [1, 1, 0],
      [0, 1, 1],
      [0, 1, 1],
      [1, 1, 0],
      [1, 0, 0],
    ],
  },
  {
    id: 'sym_rocket',
    nameEn: 'Space Rocket',
    nameBn: 'মহাকাশ রকেট',
    leftHalf: [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 1],
      [1, 1, 1],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
  {
    id: 'sym_crown',
    nameEn: 'Royal Crown',
    nameBn: 'রাজার মুকুট',
    leftHalf: [
      [1, 0, 1],
      [1, 1, 1],
      [1, 1, 1],
      [0, 1, 1],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
];

export const SymmetryMirrorActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [pIdx, setPIdx] = useState(0);
  const pattern = SYM_PATTERNS[pIdx % SYM_PATTERNS.length];
  const [rightHalf, setRightHalf] = useState<boolean[][]>(() =>
    Array.from({ length: 6 }, () => Array(3).fill(false))
  );
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const toggleRight = (r: number, c: number) => {
    setRightHalf((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row))
    );
  };

  const countMatches = () => {
    let matched = 0;
    let total = 18;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) {
        const expected = pattern.leftHalf[r][2 - c] === 1;
        if (rightHalf[r][c] === expected) matched++;
      }
    }
    return { matched, total };
  };

  const checkWin = async () => {
    const { matched, total } = countMatches();
    if (matched < total) {
      onMiss(
        `${fmtNum(total, true)}টির মধ্যে ${fmtNum(matched, true)}টি ঘর ঠিক আছে — আয়নার রেখা থেকে সমান দূরত্বে রঙ করো!`,
        `${matched} of ${total} mirror cells match. Reflect each left square across the center mirror!`
      );
      return;
    }
    if (solvedId !== pattern.id) {
      setSolvedId(pattern.id);
      await onSolve(25, 'Symmetry Mirror Painter', 'প্রতিসাম্য আয়না চিত্রকর');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-fuchsia-600 dark:text-fuchsia-400">
            {isBn
              ? `প্রতিসাম্য নকশা ${fmtNum((pIdx % SYM_PATTERNS.length) + 1, true)} / ${fmtNum(SYM_PATTERNS.length, true)} · ${pattern.nameBn}`
              : `Symmetry ${(pIdx % SYM_PATTERNS.length) + 1} of ${SYM_PATTERNS.length} · ${pattern.nameEn}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn
              ? 'ডান পাশের ঘরগুলোতে ক্লিক করে বাম পাশের হুবহু আয়না প্রতিবিম্ব আঁকো!'
              : 'Paint the Right Side to Mirror the Left Pattern Exactly!'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setPIdx((i) => (i + 1) % SYM_PATTERNS.length);
            setRightHalf(Array.from({ length: 6 }, () => Array(3).fill(false)));
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের নকশা' : 'Next Pattern'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col items-center">
          <div className="flex items-stretch gap-2.5 w-full max-w-sm">
            {/* Left Template */}
            <div className="grid grid-cols-3 gap-1.5 flex-1">
              {pattern.leftHalf.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`l_${r}_${c}`}
                    className={`aspect-square rounded-lg border ${
                      val === 1
                        ? 'bg-gradient-to-br from-fuchsia-400 to-purple-600 border-fuchsia-300 shadow-sm'
                        : 'bg-slate-900/70 border-slate-800/80'
                    }`}
                  />
                ))
              )}
            </div>

            {/* Mirror Line */}
            <div className="w-1.5 rounded-full bg-gradient-to-b from-cyan-400 via-sky-300 to-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]" />

            {/* Right Interactive Mirror */}
            <div className="grid grid-cols-3 gap-1.5 flex-1">
              {rightHalf.map((row, r) =>
                row.map((active, c) => (
                  <button
                    key={`r_${r}_${c}`}
                    type="button"
                    onClick={() => toggleRight(r, c)}
                    aria-label={`Mirror cell row ${r + 1} col ${c + 1}`}
                    className={`aspect-square rounded-lg border transition-all ${
                      active
                        ? 'bg-gradient-to-br from-cyan-400 to-sky-500 border-cyan-200 shadow-md scale-[1.02]'
                        : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/50'
                    }`}
                  />
                ))
              )}
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {isBn
              ? 'মাঝের নীল রেখাটি আয়না — ডান পাশের ঘরগুলোতে ক্লিক করে প্রতিবিম্ব তৈরি করুন'
              : 'Center blue line is the mirror — click right cells to reflect'}
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl glass-tile-3d border space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isBn ? 'প্রতিসাম্য টিপস' : 'Reflection Tip'}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {isBn
                ? 'আয়নার কাছের ঘরটির প্রতিবিম্ব আয়নার ঠিক পাশের ঘরেই হবে, আর দূরের ঘরটি হবে সবচেয়ে দূরে।'
                : 'A square touching the left of the mirror reflects right next to the mirror on the right side.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={checkWin}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-violet"
            >
              <FlipHorizontal2 className="w-4 h-4" />
              {isBn ? 'প্রতিসাম্য যাচাই করো' : 'Check Symmetry'}
            </button>
            <button
              type="button"
              onClick={() => setRightHalf(Array.from({ length: 6 }, () => Array(3).fill(false)))}
              className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isBn ? 'মুছুন' : 'Clear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 11. Spinner Probability Lab
// =========================================================================
type SpinColor = 'red' | 'sky' | 'amber' | 'emerald';

const SPIN_COLORS: { id: SpinColor; hex: string; nameEn: string; nameBn: string }[] = [
  { id: 'red', hex: '#f43f5e', nameEn: 'Red', nameBn: 'লাল' },
  { id: 'sky', hex: '#0ea5e9', nameEn: 'Blue', nameBn: 'নীল' },
  { id: 'amber', hex: '#f59e0b', nameEn: 'Yellow', nameBn: 'হলুদ' },
  { id: 'emerald', hex: '#10b981', nameEn: 'Green', nameBn: 'সবুজ' },
];

interface ProbMission {
  id: string;
  sectors: number;
  promptEn: string;
  promptBn: string;
  check: (counts: Record<SpinColor, number>, total: number) => boolean;
}

const PROB_MISSIONS: ProbMission[] = [
  {
    id: 'prob_1',
    sectors: 4,
    promptEn: 'Paint the 4-slice wheel so Red has exactly 50% (2/4) chance!',
    promptBn: '৪ ভাগের স্পিনারটি এমনভাবে রঙ করো যেন লাল (Red) ওঠার সম্ভাবনা ঠিক ৫০% (২/৪) হয়!',
    check: (counts, total) => counts.red * 2 === total,
  },
  {
    id: 'prob_2',
    sectors: 6,
    promptEn: 'Make Blue Impossible (0%) and Green have 1/3 (2 slices) chance!',
    promptBn: 'নীল ওঠা অসম্ভব (০%) করো এবং সবুজের সম্ভাবনা ১/৩ (২টি ঘর) তৈরি করো!',
    check: (counts) => counts.sky === 0 && counts.emerald === 2,
  },
  {
    id: 'prob_3',
    sectors: 8,
    promptEn: 'Make Yellow twice as likely as Red (Yellow = 4, Red = 2)!',
    promptBn: 'হলুদ রঙের সম্ভাবনা লালের দ্বিগুণ বানাও (হলুদ = ৪টি, লাল = ২টি)!',
    check: (counts) => counts.amber === 4 && counts.red === 2,
  },
];

export const SpinnerProbabilityActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [mIdx, setMIdx] = useState(0);
  const mission = PROB_MISSIONS[mIdx % PROB_MISSIONS.length];
  const [slices, setSlices] = useState<SpinColor[]>(() =>
    Array.from({ length: mission.sectors }, (_, i) => SPIN_COLORS[i % 4].id)
  );
  const [rotation, setRotation] = useState(0);
  const [lastLanded, setLastLanded] = useState<SpinColor | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<SpinColor, number> = { red: 0, sky: 0, amber: 0, emerald: 0 };
    slices.forEach((s) => {
      c[s]++;
    });
    return c;
  }, [slices]);

  const cycleSlice = (idx: number) => {
    setSlices((prev) =>
      prev.map((col, i) => {
        if (i !== idx) return col;
        const pos = SPIN_COLORS.findIndex((c) => c.id === col);
        return SPIN_COLORS[(pos + 1) % SPIN_COLORS.length].id;
      })
    );
  };

  const spinWheel = () => {
    const winIdx = Math.floor(Math.random() * slices.length);
    const sliceDeg = 360 / slices.length;
    const extra = 720 + (360 - winIdx * sliceDeg - sliceDeg / 2);
    setRotation((r) => r + extra);
    setLastLanded(slices[winIdx]);
  };

  const nextMission = () => {
    const nextI = (mIdx + 1) % PROB_MISSIONS.length;
    const nextM = PROB_MISSIONS[nextI];
    setMIdx(nextI);
    setSlices(Array.from({ length: nextM.sectors }, (_, i) => SPIN_COLORS[i % 4].id));
    setLastLanded(null);
    setSolvedId(null);
  };

  const checkWin = async () => {
    if (!mission.check(counts, slices.length)) {
      onMiss(
        'রঙগুলোর অনুপাত এখনো শর্ত পূরণ করেনি — স্পিনারের টুকরোগুলোতে ক্লিক করে রঙ বদলে দেখো!',
        'Color counts do not match the mission yet — tap wheel sectors to repaint!'
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Spinner Probability Lab', 'সম্ভাব্যতা স্পিনার ল্যাব');
    }
  };

  const n = slices.length;
  const cx = 120;
  const cy = 120;
  const r = 98;

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {isBn
              ? `সম্ভাব্যতা মিশন ${fmtNum((mIdx % PROB_MISSIONS.length) + 1, true)} / ${fmtNum(PROB_MISSIONS.length, true)}`
              : `Probability Mission ${(mIdx % PROB_MISSIONS.length) + 1} of ${PROB_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={nextMission}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের স্পিনার' : 'Next Spinner'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 rounded-2xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col items-center">
          {/* Pointer */}
          <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[16px] border-t-white mb-1" />
          <motion.svg
            viewBox="0 0 240 240"
            className="w-56 h-56 select-none"
            animate={{ rotate: prefersReducedMotion ? 0 : rotation }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          >
            {slices.map((colId, i) => {
              const a1 = (i * 2 * Math.PI) / n - Math.PI / 2;
              const a2 = ((i + 1) * 2 * Math.PI) / n - Math.PI / 2;
              const x1 = cx + r * Math.cos(a1);
              const y1 = cy + r * Math.sin(a1);
              const x2 = cx + r * Math.cos(a2);
              const y2 = cy + r * Math.sin(a2);
              const colObj = SPIN_COLORS.find((c) => c.id === colId) || SPIN_COLORS[0];
              const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
              return (
                <path
                  key={i}
                  d={d}
                  fill={colObj.hex}
                  stroke="#0f172a"
                  strokeWidth="2.5"
                  onClick={() => cycleSlice(i)}
                  className="cursor-pointer hover:opacity-90"
                />
              );
            })}
            <circle cx={cx} cy={cy} r="14" fill="#0f172a" stroke="#e2e8f0" strokeWidth="3" />
          </motion.svg>
          <p className="text-xs text-slate-400 mt-2">
            {isBn
              ? 'রঙ পরিবর্তন করতে চাকার যেকোনো অংশে ক্লিক করুন'
              : 'Tap any wheel slice to cycle its color'}
          </p>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {SPIN_COLORS.map((col) => {
              const cnt = counts[col.id];
              const pct = Math.round((cnt / n) * 100);
              return (
                <div key={col.id} className="p-3.5 rounded-xl glass-tile-3d border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: col.hex }} />
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {isBn ? col.nameBn : col.nameEn}
                    </span>
                  </div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {fmtNum(cnt, isBn)}/{fmtNum(n, isBn)} · {fmtNum(pct, isBn)}%
                  </div>
                </div>
              );
            })}
          </div>

          {lastLanded && (
            <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400">
              {isBn
                ? `সর্বশেষ স্পিন ফলাফল: ${SPIN_COLORS.find((c) => c.id === lastLanded)?.nameBn}`
                : `Last test spin landed on: ${SPIN_COLORS.find((c) => c.id === lastLanded)?.nameEn}`}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={spinWheel}
              className="px-4 py-3 rounded-xl border border-cyan-500/40 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 text-xs font-bold hover:bg-cyan-500/25 inline-flex items-center gap-1.5"
            >
              <Disc className="w-4 h-4" />
              {isBn ? 'চাকা ঘোরান' : 'Test Spin'}
            </button>
            <button
              type="button"
              onClick={checkWin}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-amber"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isBn ? 'সম্ভাব্যতা যাচাই করো' : 'Verify Probability'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 12. Smart Money Cashier (BDT Taka Notes & Coins)
// =========================================================================
interface MoneyMission {
  id: string;
  target: number;
  promptEn: string;
  promptBn: string;
  maxNotes?: number;
}

const TAKA_DENOMS = [1, 2, 5, 10, 20, 50, 100];

const MONEY_MISSIONS: MoneyMission[] = [
  {
    id: 'mon_1',
    target: 18,
    promptEn: 'Customer buys a pen for ৳32 and pays ৳50. Give exact change (৳18)!',
    promptBn: 'একজন ক্রেতা ৩২ টাকার কলম কিনে ৫০ টাকার নোট দিয়েছে। তাকে ঠিক ১৮ টাকা ফেরত দাও!',
  },
  {
    id: 'mon_2',
    target: 67,
    promptEn: 'Make exactly ৳67 on the cashier tray!',
    promptBn: 'ক্যাশ ট্রেতে ঠিক ৳৬৭ তৈরি করো!',
  },
  {
    id: 'mon_3',
    target: 85,
    maxNotes: 3,
    promptEn: 'Pay ৳85 using at most 3 notes/coins!',
    promptBn: 'সর্বোচ্চ ৩টি নোট বা কয়েন ব্যবহার করে ৳৮৫ তৈরি করো!',
  },
];

export const MoneyCashierActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [mIdx, setMIdx] = useState(0);
  const mission = MONEY_MISSIONS[mIdx % MONEY_MISSIONS.length];
  const [tray, setTray] = useState<number[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const total = tray.reduce((acc, v) => acc + v, 0);

  const addDenom = (d: number) => {
    if (tray.length >= 16) return;
    setTray((prev) => [...prev, d]);
  };

  const removeAt = (idx: number) => {
    setTray((prev) => prev.filter((_, i) => i !== idx));
  };

  const checkWin = async () => {
    if (total !== mission.target) {
      onMiss(
        `ট্রেতে এখন ৳${fmtNum(total, true)} আছে — লক্ষ্য ৳${fmtNum(mission.target, true)}!`,
        `Tray currently holds ৳${total}. Adjust notes to reach ৳${mission.target}!`
      );
      return;
    }
    if (mission.maxNotes && tray.length > mission.maxNotes) {
      onMiss(
        `আপনি ${fmtNum(tray.length, true)}টি নোট নিয়েছেন — সর্বোচ্চ ${fmtNum(mission.maxNotes, true)}টি নোট ব্যবহার করুন!`,
        `You used ${tray.length} notes — try again using at most ${mission.maxNotes}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Smart Money Cashier', 'টাকা ও পয়সা ক্যাশিয়ার');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {isBn
              ? `ক্যাশিয়ার মিশন ${fmtNum((mIdx % MONEY_MISSIONS.length) + 1, true)} / ${fmtNum(MONEY_MISSIONS.length, true)}`
              : `Cashier Mission ${(mIdx % MONEY_MISSIONS.length) + 1} of ${MONEY_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setMIdx((i) => (i + 1) % MONEY_MISSIONS.length);
            setTray([]);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের ক্রেতা' : 'Next Customer'}
        </button>
      </div>

      {/* Cashier Tray */}
      <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-400">
            {isBn
              ? `ক্যাশ ট্রে (${fmtNum(tray.length, true)}টি নোট/কয়েন · ক্লিক করলে বাদ যাবে)`
              : `Cash Tray (${tray.length} items · click any note to remove)`}
          </span>
          <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
            ৳{fmtNum(total, isBn)}
          </span>
        </div>

        <div className="min-h-[72px] flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-900/90 border border-slate-800">
          {tray.length === 0 ? (
            <span className="text-xs text-slate-500 mx-auto">
              {isBn ? 'নিচ থেকে নোট বা কয়েনে ক্লিক করে ট্রেতে রাখুন' : 'Click notes or coins below to add'}
            </span>
          ) : (
            tray.map((val, i) => (
              <button
                key={`${val}_${i}`}
                type="button"
                onClick={() => removeAt(i)}
                className={`px-3 py-1.5 font-mono font-bold text-xs shadow-sm transition-transform hover:scale-95 ${
                  val <= 5
                    ? 'rounded-full bg-amber-400/20 border border-amber-400/60 text-amber-300'
                    : 'rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-emerald-300'
                }`}
              >
                ৳{fmtNum(val, isBn)}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Note & Coin Wallet Buttons */}
      <div className="flex flex-wrap gap-2.5">
        {TAKA_DENOMS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => addDenom(d)}
            className={`px-4 py-2.5 font-mono font-bold text-sm border transition-all hover:-translate-y-0.5 ${
              d <= 5
                ? 'rounded-full bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25'
                : 'rounded-xl bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
            }`}
          >
            +৳{fmtNum(d, isBn)}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={checkWin}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
        >
          <Banknote className="w-4 h-4" />
          {isBn ? 'হিসাব বুঝিয়ে দিন' : 'Hand Over Cash'}
        </button>
        <button
          type="button"
          onClick={() => setTray([])}
          className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {isBn ? 'খালি করুন' : 'Clear'}
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 13. Interactive Bar Graph Builder
// =========================================================================
interface BarMission {
  id: string;
  promptEn: string;
  promptBn: string;
  check: (vals: number[]) => boolean;
}

const BAR_LABELS = [
  { en: 'Mango', bn: 'আম', color: 'from-amber-400 to-orange-500' },
  { en: 'Apple', bn: 'আপেল', color: 'from-rose-400 to-red-500' },
  { en: 'Banana', bn: 'কলা', color: 'from-yellow-400 to-amber-500' },
  { en: 'Guava', bn: 'পেয়ারা', color: 'from-emerald-400 to-teal-500' },
];

const BAR_MISSIONS: BarMission[] = [
  {
    id: 'bar_1',
    promptEn: 'Set Mango = 6, Apple = 4, Banana = 8, and Guava = 2!',
    promptBn: 'স্তম্ভচিত্রে আম = ৬, আপেল = ৪, কলা = ৮ এবং পেয়ারা = ২ সেট করো!',
    check: (v) => v[0] === 6 && v[1] === 4 && v[2] === 8 && v[3] === 2,
  },
  {
    id: 'bar_2',
    promptEn: 'Make the Total of all 4 fruits equal 20, with Apple = 7!',
    promptBn: '৪টি ফলের মোট সংখ্যা ২০ করো, যেখানে আপেল ঠিক ৭টি থাকবে!',
    check: (v) => v.reduce((a, b) => a + b, 0) === 20 && v[1] === 7,
  },
  {
    id: 'bar_3',
    promptEn: 'Make the Average (Mean) height of the 4 bars equal to 5!',
    promptBn: '৪টি স্তম্ভের গড় উচ্চতা ঠিক ৫ তৈরি করো (মোট = ২০)!',
    check: (v) => v.reduce((a, b) => a + b, 0) === 20,
  },
];

export const BarGraphBuilderActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [mIdx, setMIdx] = useState(0);
  const mission = BAR_MISSIONS[mIdx % BAR_MISSIONS.length];
  const [values, setValues] = useState<number[]>([3, 5, 2, 4]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const total = values.reduce((a, b) => a + b, 0);
  const avg = (total / 4).toFixed(2);

  const updateBar = (barIdx: number, nextVal: number) => {
    const clamped = Math.max(0, Math.min(10, nextVal));
    setValues((prev) => prev.map((v, i) => (i === barIdx ? clamped : v)));
  };

  const checkWin = async () => {
    if (!mission.check(values)) {
      onMiss(
        `বর্তমান মোট ${fmtNum(total, true)} ও গড় ${fmtNum(avg, true)} — শর্ত অনুযায়ী স্তম্ভগুলো ঠিক করো!`,
        `Current Total = ${total}, Mean = ${avg}. Adjust bar heights to match!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Interactive Bar Graph', 'স্তম্ভচিত্র (Bar Chart) নির্মাতা');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-orange-600 dark:text-orange-400">
            {isBn
              ? `তথ্য ও গ্রাফ মিশন ${fmtNum((mIdx % BAR_MISSIONS.length) + 1, true)} / ${fmtNum(BAR_MISSIONS.length, true)}`
              : `Data Mission ${(mIdx % BAR_MISSIONS.length) + 1} of ${BAR_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setMIdx((i) => (i + 1) % BAR_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের গ্রাফ' : 'Next Chart'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        {/* Visual Interactive Bars */}
        <div className="lg:col-span-8 rounded-2xl bg-slate-950/90 border border-slate-800 p-5">
          <div className="grid grid-cols-4 gap-4 items-end h-56 pt-4">
            {BAR_LABELS.map((item, idx) => {
              const val = values[idx];
              return (
                <div key={item.en} className="flex flex-col items-center h-full justify-end gap-2">
                  <span className="text-sm font-bold font-mono tabular-nums text-white">
                    {fmtNum(val, isBn)}
                  </span>
                  <div className="w-full max-w-[58px] flex-1 bg-slate-900/90 border border-slate-800 rounded-xl p-1 flex items-end">
                    <div
                      className={`w-full rounded-lg bg-gradient-to-t ${item.color} transition-all duration-200`}
                      style={{ height: `${val * 10}%` }}
                    />
                  </div>
                  <div className="text-xs font-semibold text-slate-300">
                    {isBn ? item.bn : item.en}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateBar(idx, val - 1)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBar(idx, val + 1)}
                      className="w-7 h-7 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'মোট (Sum)' : 'Total'}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 mt-1">
                {fmtNum(total, isBn)}
              </div>
            </div>
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'গড় (Mean)' : 'Mean'}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                {fmtNum(avg, isBn)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-amber"
          >
            <BarChart3 className="w-4 h-4" />
            {isBn ? 'স্তম্ভচিত্র যাচাই করো' : 'Verify Bar Chart'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 14. Pattern Sequence Detective
// =========================================================================
interface PatternChallenge {
  id: string;
  promptEn: string;
  promptBn: string;
  sequence: string[]; // '?' for missing slot
  choices: string[];
  answer: string;
  ruleHintEn: string;
  ruleHintBn: string;
}

function getPatternChallenges(gradeLevel: number): PatternChallenge[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'pat_e1',
        promptEn: 'Complete the colorful shape rhythm!',
        promptBn: 'রঙিন আকৃতির ধারার শূন্যস্থানটি পূরণ করো!',
        sequence: ['●', '▲', '■', '●', '▲', '?'],
        choices: ['●', '▲', '■', '◆'],
        answer: '■',
        ruleHintEn: 'Repeating cycle of 3 shapes: Circle, Triangle, Square.',
        ruleHintBn: '৩টি আকৃতির পুনরাবৃত্তি: বৃত্ত, ত্রিভুজ, বর্গ।',
      },
      {
        id: 'pat_e2',
        promptEn: 'Find the missing step in the +3 skip pattern!',
        promptBn: '+৩ করে বাড়া সংখ্যার প্যাটার্নের খালি ঘরটি বের করো!',
        sequence: ['3', '6', '9', '?', '15', '18'],
        choices: ['10', '11', '12', '13'],
        answer: '12',
        ruleHintEn: 'Each tile adds +3 to the previous tile.',
        ruleHintBn: 'প্রতিটি ঘরে আগের সংখ্যার সাথে ৩ যোগ হচ্ছে।',
      },
    ];
  }
  return [
    {
      id: 'pat_h1',
      promptEn: 'Crack the Fibonacci-style growing sequence!',
      promptBn: 'ফিবোনাচ্চি ধারার পরবর্তী সংখ্যাটি বসাও!',
      sequence: ['2', '3', '5', '8', '13', '?'],
      choices: ['18', '20', '21', '24'],
      answer: '21',
      ruleHintEn: 'Add the previous two numbers together: 8 + 13 = ?',
      ruleHintBn: 'আগের দুটি সংখ্যা যোগ করলে পরেরটি পাওয়া যায়: ৮ + ১৩ = ?',
    },
    {
      id: 'pat_h2',
      promptEn: 'Find the missing Square Number in the sequence!',
      promptBn: 'বর্গ সংখ্যার ধারার খালি ঘরটি খুঁজে বের করো!',
      sequence: ['1', '4', '9', '16', '?', '36'],
      choices: ['20', '24', '25', '28'],
      answer: '25',
      ruleHintEn: '1², 2², 3², 4², 5², 6².',
      ruleHintBn: '১², ২², ৩², ৪², ৫², ৬²।',
    },
    {
      id: 'pat_h3',
      promptEn: 'Spot the rotating geometric pattern!',
      promptBn: 'জ্যামিতিক ঘূর্ণন প্যাটার্নের পরের প্রতীকটি বসাও!',
      sequence: ['◆', '★', '◆', '◆', '★', '◆', '◆', '?'],
      choices: ['★', '◆', '▲', '●'],
      answer: '★',
      ruleHintEn: 'Notice the rhythm: 1 Diamond, Star, 2 Diamonds, Star, 2 Diamonds...',
      ruleHintBn: 'ছন্দটি দেখো: ১টি রম্বস, তারা, ২টি রম্বস, তারা, ২টি রম্বস...',
    },
  ];
}

export const PatternSequenceActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  gradeLevel,
  onSolve,
  onMiss,
}) => {
  const deck = useMemo(() => getPatternChallenges(gradeLevel), [gradeLevel]);
  const [idx, setIdx] = useState(0);
  const puzzle = deck[idx % deck.length];
  const [picked, setPicked] = useState<string | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const checkPick = async (choice: string) => {
    setPicked(choice);
    if (choice !== puzzle.answer) {
      onMiss(
        puzzle.ruleHintBn,
        puzzle.ruleHintEn
      );
      return;
    }
    if (solvedId !== puzzle.id) {
      setSolvedId(puzzle.id);
      await onSolve(25, 'Pattern Sequence Detective', 'প্যাটার্ন ও ধারা আবিষ্কারক');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
            {isBn
              ? `প্যাটার্ন ধাঁধা ${fmtNum((idx % deck.length) + 1, true)} / ${fmtNum(deck.length, true)}`
              : `Pattern Puzzle ${(idx % deck.length) + 1} of ${deck.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? puzzle.promptBn : puzzle.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % deck.length);
            setPicked(null);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের ধাঁধা' : 'Next Pattern'}
        </button>
      </div>

      {/* Sequence Strip */}
      <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-center gap-3">
        {puzzle.sequence.map((tok, i) => {
          const isMissing = tok === '?';
          const shown = isMissing && picked ? picked : tok;
          const isNumber = /^\d+$/.test(shown);
          return (
            <div
              key={i}
              className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-xl font-bold font-mono transition-all ${
                isMissing
                  ? picked === puzzle.answer
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 scale-105'
                    : 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-cyan-300'
              }`}
            >
              {isNumber ? fmtNum(shown, isBn) : shown}
            </div>
          );
        })}
      </div>

      {/* Choice Tiles */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <Shapes className="w-4 h-4 text-cyan-500" />
          {isBn ? 'শূন্যস্থানে বসানোর জন্য সঠিক টাইলটি বাছাই করো:' : 'Pick the tile that completes the pattern:'}
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {puzzle.choices.map((ch) => {
            const isNumber = /^\d+$/.test(ch);
            const active = picked === ch;
            const correct = active && ch === puzzle.answer;
            return (
              <button
                key={ch}
                type="button"
                onClick={() => checkPick(ch)}
                className={`py-4 rounded-2xl border text-2xl font-bold font-mono transition-all ${
                  correct
                    ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg'
                    : active
                    ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                    : 'glass-tile-3d text-slate-900 dark:text-white hover:border-cyan-500/60'
                }`}
              >
                {isNumber ? fmtNum(ch, isBn) : ch}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 15. 3D Cube Volume Builder (Isometric Cube Stack)
// =========================================================================
interface VolumeMission {
  id: string;
  promptEn: string;
  promptBn: string;
  check: (l: number, w: number, h: number, vol: number) => boolean;
}

const VOLUME_MISSIONS: VolumeMission[] = [
  {
    id: 'vol_1',
    promptEn: 'Build a box with Volume = 12 cubic units!',
    promptBn: 'ঠিক ১২ ঘন একক আয়তনের একটি ত্রিমাত্রিক বাক্স তৈরি করো!',
    check: (_l, _w, _h, vol) => vol === 12,
  },
  {
    id: 'vol_2',
    promptEn: 'Construct a Perfect Cube (L = W = H) with Volume = 27!',
    promptBn: 'আয়তন = ২৭ এমন একটি নিখুঁত ঘনক (দৈর্ঘ্য = প্রস্থ = উচ্চতা) তৈরি করো!',
    check: (l, w, h, vol) => l === w && w === h && vol === 27,
  },
  {
    id: 'vol_3',
    promptEn: 'Build a tower with Base Area (L × W) = 6 and Volume = 24!',
    promptBn: 'ভূমির ক্ষেত্রফল (দৈর্ঘ্য × প্রস্থ) = ৬ এবং মোট আয়তন = ২৪ তৈরি করো!',
    check: (l, w, _h, vol) => l * w === 6 && vol === 24,
  },
];

export const CubeVolumeBuilderActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [mIdx, setMIdx] = useState(0);
  const mission = VOLUME_MISSIONS[mIdx % VOLUME_MISSIONS.length];
  const [length, setLength] = useState(2);
  const [width, setWidth] = useState(2);
  const [height, setHeight] = useState(2);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const volume = length * width * height;
  const baseArea = length * width;

  // Isometric projection helper for unit cubes in back-to-front painter's order
  const isoCubes = useMemo(() => {
    const list: { x: number; y: number; key: string }[] = [];
    const s = 18;
    const originX = 155;
    const originY = 175;
    for (let z = 0; z < height; z++) {
      for (let x = 0; x < length; x++) {
        for (let y = 0; y < width; y++) {
          const px = originX + (x - y) * s * 0.866;
          const py = originY + (x + y) * s * 0.5 - z * s;
          list.push({ x: px, y: py, key: `${x}_${y}_${z}` });
        }
      }
    }
    return list;
  }, [length, width, height]);

  const checkWin = async () => {
    if (!mission.check(length, width, height, volume)) {
      onMiss(
        `বর্তমান আয়তন ${fmtNum(volume, true)} (ভূমি ${fmtNum(baseArea, true)}) — দৈর্ঘ্য, প্রস্থ ও উচ্চতা পরিবর্তন করে দেখো!`,
        `Current Volume = ${volume} (Base = ${baseArea}). Adjust L, W, or H to match!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(30, '3D Cube Volume Builder', 'ত্রিমাত্রিক ঘনক আয়তন নির্মাতা');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {isBn
              ? `আয়তন মিশন ${fmtNum((mIdx % VOLUME_MISSIONS.length) + 1, true)} / ${fmtNum(VOLUME_MISSIONS.length, true)}`
              : `Volume Mission ${(mIdx % VOLUME_MISSIONS.length) + 1} of ${VOLUME_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setMIdx((i) => (i + 1) % VOLUME_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Box'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Isometric 3D Cubes */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <svg viewBox="0 0 310 240" className="w-full max-w-xs select-none">
            {isoCubes.map((c) => {
              const s = 18;
              const dx = s * 0.866;
              const dy = s * 0.5;
              const top = `${c.x},${c.y - s} ${c.x + dx},${c.y - dy} ${c.x},${c.y} ${c.x - dx},${c.y - dy}`;
              const left = `${c.x - dx},${c.y - dy} ${c.x},${c.y} ${c.x},${c.y + s} ${c.x - dx},${c.y + dy}`;
              const right = `${c.x},${c.y} ${c.x + dx},${c.y - dy} ${c.x + dx},${c.y + dy} ${c.x},${c.y + s}`;
              return (
                <g key={c.key}>
                  <polygon points={top} fill="#38bdf8" stroke="#0f172a" strokeWidth="1" />
                  <polygon points={left} fill="#0284c7" stroke="#0f172a" strokeWidth="1" />
                  <polygon points={right} fill="#0369a1" stroke="#0f172a" strokeWidth="1" />
                </g>
              );
            })}
          </svg>
          <div className="text-sm font-mono tabular-nums text-cyan-300 font-bold">
            {fmtNum(length, isBn)} × {fmtNum(width, isBn)} × {fmtNum(height, isBn)} ={' '}
            {fmtNum(volume, isBn)} {isBn ? 'ঘন একক' : 'cubic units'}
          </div>
        </div>

        {/* Sliders & Volume Metrics */}
        <div className="lg:col-span-6 space-y-4">
          {[
            { label: isBn ? 'দৈর্ঘ্য (L)' : 'Length (L)', val: length, setVal: setLength },
            { label: isBn ? 'প্রস্থ (W)' : 'Width (W)', val: width, setVal: setWidth },
            { label: isBn ? 'উচ্চতা (H)' : 'Height (H)', val: height, setVal: setHeight },
          ].map((dim) => (
            <div key={dim.label} className="p-4 rounded-xl glass-tile-3d border space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">{dim.label}</span>
                <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
                  {fmtNum(dim.val, isBn)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={4}
                step={1}
                value={dim.val}
                onChange={(e) => dim.setVal(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>
          ))}

          <div className="flex items-center justify-between px-4 py-3 rounded-xl glass-tile-3d border text-xs font-mono tabular-nums">
            <span className="text-slate-600 dark:text-slate-300">
              {isBn ? `ভূমি: ${fmtNum(baseArea, true)} বর্গ একক` : `Base Area: ${baseArea}`}
            </span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {isBn ? `আয়তন: ${fmtNum(volume, true)}` : `Volume: ${volume}`}
            </span>
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Box className="w-4 h-4" />
            {isBn ? 'আয়তন যাচাই করো' : 'Verify 3D Box'}
          </button>
        </div>
      </div>
    </div>
  );
};

export { Sparkles };

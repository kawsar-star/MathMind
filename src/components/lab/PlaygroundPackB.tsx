import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Droplets,
  Gauge,
  Hexagon,
  RefreshCw,
  Table2,
  Tag,
  Thermometer,
  Triangle,
} from 'lucide-react';
import { toBnNum } from '../../i18n/translations';
import type { ExtraModuleProps } from './PlaygroundExtraModules';

const fmtNum = (n: number | string, isBn: boolean) => (isBn ? toBnNum(n, 'bn') : String(n));

// =========================================================================
// 24. Thermometer & Negative Temperature Lab
// =========================================================================
interface ThermoMission {
  id: string;
  targetTemp: number;
  promptEn: string;
  promptBn: string;
}

const THERMO_MISSIONS: ThermoMission[] = [
  {
    id: 'thm_1',
    targetTemp: 0,
    promptEn: 'Set the thermometer to the Freezing Point of water (0°C)!',
    promptBn: 'থার্মোমিটারে পানির হিমাঙ্ক (০° সেলসিয়াস) সেট করো!',
  },
  {
    id: 'thm_2',
    targetTemp: -6,
    promptEn: 'A freezer starts at 12°C and cools down by 18°C. Set the final temperature (−6°C)!',
    promptBn: 'তাপমাত্রা ১২° থেকে ১৮° কমে গেলে কত হবে? থার্মোমিটারে −৬° সেট করো!',
  },
  {
    id: 'thm_3',
    targetTemp: 37,
    promptEn: 'Set normal human body temperature (37°C)!',
    promptBn: 'মানবদেহের স্বাভাবিক তাপমাত্রা ৩৭° সেলসিয়াস সেট করো!',
  },
];

export const ThermometerLabActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = THERMO_MISSIONS[idx % THERMO_MISSIONS.length];
  const [temp, setTemp] = useState(20);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const minT = -20;
  const maxT = 50;
  const pct = ((temp - minT) / (maxT - minT)) * 100;

  const checkWin = async () => {
    if (temp !== mission.targetTemp) {
      onMiss(
        `বর্তমান তাপমাত্রা ${fmtNum(temp, true)}°C — লক্ষ্য ${fmtNum(mission.targetTemp, true)}°C!`,
        `Current temperature is ${temp}°C. Target is ${mission.targetTemp}°C!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Thermometer Temperature Lab', 'থার্মোমিটার ও তাপমাত্রা ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {isBn
              ? `তাপমাত্রা মিশন ${fmtNum((idx % THERMO_MISSIONS.length) + 1, true)} / ${fmtNum(THERMO_MISSIONS.length, true)}`
              : `Temperature ${(idx % THERMO_MISSIONS.length) + 1} of ${THERMO_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % THERMO_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Temp'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 flex items-center justify-center gap-6">
          {/* Vertical Thermometer */}
          <div className="relative w-10 h-52 rounded-full bg-slate-900 border-2 border-slate-700 p-1.5 flex items-end">
            <div
              className={`w-full rounded-full transition-all duration-200 ${
                temp <= 0 ? 'bg-sky-400' : temp >= 30 ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{ height: `${Math.max(6, pct)}%` }}
            />
          </div>
          <div className="space-y-1">
            <div className="text-4xl font-bold font-mono tabular-nums text-white">
              {fmtNum(temp, isBn)}°C
            </div>
            <div className="text-xs text-slate-400">
              {temp <= 0
                ? isBn
                  ? 'হিমশীতল (শূন্য বা নিচে)'
                  : 'Freezing or below'
                : temp >= 30
                ? isBn
                  ? 'উষ্ণ অবস্থা'
                  : 'Warm / Hot'
                : isBn
                ? 'স্বাভাবিক তাপমাত্রা'
                : 'Mild temperature'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            {[-10, -5, -1, 1, 5, 10].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setTemp((t) => Math.max(minT, Math.min(maxT, t + d)))}
                className={`py-2.5 rounded-xl border font-mono font-bold text-sm ${
                  d > 0
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-300'
                    : 'bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-sky-300'
                }`}
              >
                {d > 0 ? `+${fmtNum(d, isBn)}°` : `${fmtNum(d, isBn)}°`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Thermometer className="w-4 h-4" />
            {isBn ? 'তাপমাত্রা যাচাই করো' : 'Verify Temperature'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 25. Liquid Measuring Beaker (mL & Liters)
// =========================================================================
interface CapacityMission {
  id: string;
  targetMl: number;
  promptEn: string;
  promptBn: string;
}

const CAPACITY_MISSIONS: CapacityMission[] = [
  { id: 'cap_1', targetMl: 750, promptEn: 'Pour exactly 750 mL (3/4 Liter) into the beaker!', promptBn: 'বিকারে ঠিক ৭৫০ মিলিলিটার (৩/৪ লিটার) পানি ঢালো!' },
  { id: 'cap_2', targetMl: 500, promptEn: 'Measure 0.5 Liter (500 mL)!', promptBn: '০.৫ লিটার (৫০০ মিলি) পরিমাপ করে দেখাও!' },
  { id: 'cap_3', targetMl: 950, promptEn: 'Fill up to 950 mL without overflowing 1 Liter!', promptBn: '১ লিটার না ছাড়িয়ে ঠিক ৯৫০ মিলি পর্যন্ত পূরণ করো!' },
];

export const LiquidCapacityActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = CAPACITY_MISSIONS[idx % CAPACITY_MISSIONS.length];
  const [ml, setMl] = useState(250);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const pour = (delta: number) => {
    setMl((v) => Math.max(0, Math.min(1000, v + delta)));
  };

  const checkWin = async () => {
    if (ml !== mission.targetMl) {
      onMiss(
        `এখন বিকারে ${fmtNum(ml, true)} মিলি আছে — লক্ষ্য ${fmtNum(mission.targetMl, true)} মিলি!`,
        `Beaker currently has ${ml} mL. Target is ${mission.targetMl} mL!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Liquid Measuring Beaker', 'তরলের আয়তন বিকার');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            {isBn
              ? `তরল পরিমাপ ${fmtNum((idx % CAPACITY_MISSIONS.length) + 1, true)} / ${fmtNum(CAPACITY_MISSIONS.length, true)}`
              : `Capacity ${(idx % CAPACITY_MISSIONS.length) + 1} of ${CAPACITY_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % CAPACITY_MISSIONS.length);
            setMl(0);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Beaker'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 flex items-center justify-center gap-6">
          <div className="w-28 h-52 rounded-b-2xl border-4 border-t-0 border-cyan-300/60 bg-slate-900/90 relative overflow-hidden flex items-end">
            <div
              className="w-full bg-gradient-to-t from-sky-500 to-cyan-400/80 transition-all duration-300"
              style={{ height: `${(ml / 1000) * 100}%` }}
            />
          </div>
          <div className="space-y-1 font-mono tabular-nums">
            <div className="text-2xl font-bold text-cyan-400">
              {fmtNum(ml, isBn)} {isBn ? 'মিলি' : 'mL'}
            </div>
            <div className="text-sm text-slate-300">
              = {fmtNum((ml / 1000).toFixed(2), isBn)} {isBn ? 'লিটার' : 'L'}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            {[50, 100, 250, -50, -100, -250].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => pour(d)}
                className={`py-2.5 rounded-xl border text-xs font-mono font-bold ${
                  d > 0
                    ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-600 dark:text-cyan-300'
                    : 'bg-slate-200/50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {d > 0 ? `+${fmtNum(d, isBn)}` : fmtNum(d, isBn)} {isBn ? 'মিলি' : 'mL'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Droplets className="w-4 h-4" />
            {isBn ? 'আয়তন যাচাই করো' : 'Verify Volume'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 26. Triangle Side & Type Classifier Lab
// =========================================================================
interface TriMission {
  id: string;
  promptEn: string;
  promptBn: string;
  check: (a: number, b: number, c: number) => boolean;
}

const TRI_MISSIONS: TriMission[] = [
  {
    id: 'tri_1',
    promptEn: 'Construct an Equilateral Triangle (all 3 sides equal)!',
    promptBn: 'একটি সমবাহু ত্রিভুজ তৈরি করো (তিনটি বাহুই সমান)!',
    check: (a, b, c) => a === b && b === c,
  },
  {
    id: 'tri_2',
    promptEn: 'Construct a Right Triangle using the 3-4-5 rule!',
    promptBn: '৩-৪-৫ সূত্র ব্যবহার করে একটি সমকোণী ত্রিভুজ বানাও!',
    check: (a, b, c) => {
      const s = [a, b, c].sort((x, y) => x - y);
      return s[0] * s[0] + s[1] * s[1] === s[2] * s[2];
    },
  },
  {
    id: 'tri_3',
    promptEn: 'Make an Isosceles Triangle (exactly 2 equal sides) with Perimeter 16!',
    promptBn: 'পরিসীমা ১৬ বিশিষ্ট একটি সমদ্বিবাহু ত্রিভুজ (ঠিক ২টি বাহু সমান) বানাও!',
    check: (a, b, c) =>
      a + b > c && a + c > b && b + c > a && a + b + c === 16 && (a === b || b === c || a === c) && !(a === b && b === c),
  },
];

export const TriangleClassifierActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = TRI_MISSIONS[idx % TRI_MISSIONS.length];
  const [a, setA] = useState(4);
  const [b, setB] = useState(4);
  const [c, setC] = useState(5);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const valid = a + b > c && a + c > b && b + c > a;
  const sorted = [a, b, c].sort((x, y) => x - y);
  const isRight = valid && sorted[0] ** 2 + sorted[1] ** 2 === sorted[2] ** 2;
  const triType = !valid
    ? isBn
      ? 'ত্রিভুজ গঠন সম্ভব নয় (দুই বাহুর যোগফল ৩য় বাহুর চেয়ে বড় হতে হবে)'
      : 'Invalid triangle (a + b must exceed c)'
    : a === b && b === c
    ? isBn
      ? 'সমবাহু ত্রিভুজ (Equilateral)'
      : 'Equilateral Triangle'
    : isRight
    ? isBn
      ? 'সমকোণী ত্রিভুজ (Right Triangle)'
      : 'Right Triangle'
    : a === b || b === c || a === c
    ? isBn
      ? 'সমদ্বিবাহু ত্রিভুজ (Isosceles)'
      : 'Isosceles Triangle'
    : isBn
    ? 'বিষমবাহু ত্রিভুজ (Scalene)'
    : 'Scalene Triangle';

  // Compute SVG vertex C via Law of Cosines on base c
  const triPoints = useMemo(() => {
    if (!valid) return '40,150 220,150 130,150';
    const scale = 24;
    const x1 = 45;
    const y1 = 155;
    const x2 = x1 + c * scale;
    const y2 = y1;
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const x3 = x1 + b * scale * cosA;
    const y3 = y1 - b * scale * sinA;
    return `${x1},${y1} ${x2},${y2} ${x3},${y3}`;
  }, [a, b, c, valid]);

  const checkWin = async () => {
    if (!valid || !mission.check(a, b, c)) {
      onMiss(
        `বর্তমান ধরন: ${triType} — বাহুগুলো শর্ত অনুযায়ী বদলে দেখো!`,
        `Current shape: ${triType}. Adjust sides a, b, c to match the mission!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Triangle Classifier Lab', 'ত্রিভুজ প্রকারভেদ ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
            {isBn
              ? `ত্রিভুজ ল্যাব ${fmtNum((idx % TRI_MISSIONS.length) + 1, true)} / ${fmtNum(TRI_MISSIONS.length, true)}`
              : `Triangle Lab ${(idx % TRI_MISSIONS.length) + 1} of ${TRI_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % TRI_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের ত্রিভুজ' : 'Next Triangle'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <svg viewBox="0 0 280 185" className="w-full max-w-xs">
            <polygon
              points={triPoints}
              fill={valid ? 'rgba(139,92,246,0.28)' : 'rgba(244,63,94,0.25)'}
              stroke={valid ? '#a78bfa' : '#fb7185'}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <p className={`text-xs font-semibold ${valid ? 'text-violet-300' : 'text-rose-400'}`}>
            {triType} · {isBn ? `পরিসীমা ${fmtNum(a + b + c, true)}` : `Perimeter ${a + b + c}`}
          </p>
        </div>

        <div className="lg:col-span-6 space-y-3">
          {[
            { label: isBn ? 'বাহু a' : 'Side a', val: a, setVal: setA },
            { label: isBn ? 'বাহু b' : 'Side b', val: b, setVal: setB },
            { label: isBn ? 'ভূমি c' : 'Base c', val: c, setVal: setC },
          ].map((s) => (
            <div key={s.label} className="p-3.5 rounded-xl glass-tile-3d border space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">{s.label}</span>
                <span className="font-mono font-bold text-violet-500">{fmtNum(s.val, isBn)}</span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                value={s.val}
                onChange={(e) => s.setVal(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-violet"
          >
            <Triangle className="w-4 h-4" />
            {isBn ? 'ত্রিভুজ যাচাই করো' : 'Verify Triangle'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 27. Regular Polygon & Interior Angles Explorer
// =========================================================================
interface PolyMission {
  id: string;
  targetSides: number;
  promptEn: string;
  promptBn: string;
}

const POLY_MISSIONS: PolyMission[] = [
  { id: 'pol_1', targetSides: 6, promptEn: 'Build a Hexagon whose interior angles sum to 720°!', promptBn: 'একটি ষড়ভুজ (Hexagon) তৈরি করো যার অভ্যন্তরীণ কোণের সমষ্টি ৭২০°!' },
  { id: 'pol_2', targetSides: 5, promptEn: 'Construct a Pentagon (5 sides, 540° total angles)!', promptBn: 'পঞ্চভুজ (৫ বাহু, ৫৪০° কোণ সমষ্টি) তৈরি করো!' },
  { id: 'pol_3', targetSides: 8, promptEn: 'Build an Octagon (8 sides, 1080° total angles)!', promptBn: 'অষ্টভুজ (৮ বাহু, ১০৮০° কোণ সমষ্টি) তৈরি করো!' },
];

const POLY_NAMES: Record<number, { en: string; bn: string }> = {
  3: { en: 'Triangle', bn: 'ত্রিভুজ' },
  4: { en: 'Square / Quadrilateral', bn: 'চতুর্ভুজ' },
  5: { en: 'Pentagon', bn: 'পঞ্চভুজ' },
  6: { en: 'Hexagon', bn: 'ষড়ভুজ' },
  7: { en: 'Heptagon', bn: 'সপ্তভুজ' },
  8: { en: 'Octagon', bn: 'অষ্টভুজ' },
};

export const PolygonAnglesActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = POLY_MISSIONS[idx % POLY_MISSIONS.length];
  const [sides, setSides] = useState(4);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const angleSum = (sides - 2) * 180;
  const eachAngle = Math.round(angleSum / sides);

  const pts = useMemo(() => {
    const cx = 110;
    const cy = 110;
    const r = 82;
    return Array.from({ length: sides }, (_, i) => {
      const ang = (i * 2 * Math.PI) / sides - Math.PI / 2;
      return `${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`;
    }).join(' ');
  }, [sides]);

  const checkWin = async () => {
    if (sides !== mission.targetSides) {
      onMiss(
        `এখন ${fmtNum(sides, true)}টি বাহু (${POLY_NAMES[sides].bn}) — কোণের সমষ্টি ${fmtNum(angleSum, true)}°!`,
        `Currently ${sides} sides (${POLY_NAMES[sides].en}, sum ${angleSum}°). Adjust sides!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Polygon Angles Explorer', 'বহুভুজ ও কোণ ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
            {isBn
              ? `বহুভুজ ${fmtNum((idx % POLY_MISSIONS.length) + 1, true)} / ${fmtNum(POLY_MISSIONS.length, true)}`
              : `Polygon ${(idx % POLY_MISSIONS.length) + 1} of ${POLY_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % POLY_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের বহুভুজ' : 'Next Shape'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <svg viewBox="0 0 220 220" className="w-48 h-48">
            <polygon
              points={pts}
              fill="rgba(20,184,166,0.28)"
              stroke="#2dd4bf"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-sm font-bold text-teal-300">
            {isBn ? POLY_NAMES[sides].bn : POLY_NAMES[sides].en}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSides(n)}
                className={`px-4 py-2.5 rounded-xl border font-mono font-bold text-sm ${
                  sides === n
                    ? 'bg-teal-500 text-white border-teal-400'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {fmtNum(n, isBn)} {isBn ? 'বাহু' : 'sides'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'কোণের সমষ্টি' : 'Angle Sum'}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-teal-500 mt-1">
                {fmtNum(angleSum, isBn)}°
              </div>
            </div>
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'প্রতিটি কোণ' : 'Each Angle'}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-cyan-500 mt-1">
                ~{fmtNum(eachAngle, isBn)}°
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Hexagon className="w-4 h-4" />
            {isBn ? 'বহুভুজ যাচাই করো' : 'Verify Polygon'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 28. Speed, Distance & Time Track
// =========================================================================
interface SpeedMission {
  id: string;
  targetDist: number;
  promptEn: string;
  promptBn: string;
}

const SPEED_MISSIONS: SpeedMission[] = [
  { id: 'spd_1', targetDist: 180, promptEn: 'Travel exactly 180 km! Set Speed and Time so Speed × Time = 180.', promptBn: 'ঠিক ১৮০ কিমি দূরত্ব অতিক্রম করো (গতি × সময় = ১৮০)!' },
  { id: 'spd_2', targetDist: 240, promptEn: 'Reach the 240 km checkpoint in 4 hours (choose Speed = 60 km/h)!', promptBn: '৪ ঘণ্টায় ২৪০ কিমি গন্তব্যে পৌঁছাও (সঠিক গতি ও সময় সেট করো)!' },
];

export const SpeedDistanceTrackActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const mission = SPEED_MISSIONS[idx % SPEED_MISSIONS.length];
  const [speed, setSpeed] = useState(40);
  const [hours, setHours] = useState(3);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const dist = speed * hours;
  const maxTrack = 300;

  const checkWin = async () => {
    if (dist !== mission.targetDist) {
      onMiss(
        `বর্তমান দূরত্ব ${fmtNum(dist, true)} কিমি — লক্ষ্য ${fmtNum(mission.targetDist, true)} কিমি!`,
        `Current distance is ${dist} km. Target is ${mission.targetDist} km!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Speed Distance Track', 'গতি, দূরত্ব ও সময় ট্র্যাক');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            {isBn
              ? `গতি ও দূরত্ব ${fmtNum((idx % SPEED_MISSIONS.length) + 1, true)} / ${fmtNum(SPEED_MISSIONS.length, true)}`
              : `Motion Track ${(idx % SPEED_MISSIONS.length) + 1} of ${SPEED_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % SPEED_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের যাত্রা' : 'Next Route'}
        </button>
      </div>

      {/* Track Bar */}
      <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
        <div className="relative h-10 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
          <div
            className="absolute top-0 bottom-0 w-1 bg-amber-400"
            style={{ left: `${(mission.targetDist / maxTrack) * 100}%` }}
          />
          <motion.div
            animate={{ width: `${Math.min(100, (dist / maxTrack) * 100)}%` }}
            transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 18 }}
            className="h-full bg-gradient-to-r from-sky-500 to-cyan-400"
          />
        </div>
        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-300">
          <span>
            {fmtNum(speed, isBn)} {isBn ? 'কিমি/ঘণ্টা' : 'km/h'} × {fmtNum(hours, isBn)}{' '}
            {isBn ? 'ঘণ্টা' : 'hr'} = <strong className="text-cyan-400">{fmtNum(dist, isBn)} {isBn ? 'কিমি' : 'km'}</strong>
          </span>
          <span className="text-amber-400 font-bold">
            {isBn ? `লক্ষ্য: ${fmtNum(mission.targetDist, true)} কিমি` : `Flag: ${mission.targetDist} km`}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl glass-tile-3d border space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span>{isBn ? 'গতিবেগ (কিমি/ঘণ্টা)' : 'Speed (km/h)'}</span>
            <span className="font-mono font-bold text-sky-500">{fmtNum(speed, isBn)}</span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            step={10}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-full accent-sky-500 cursor-pointer"
          />
        </div>
        <div className="p-4 rounded-xl glass-tile-3d border space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span>{isBn ? 'সময় (ঘণ্টা)' : 'Time (hours)'}</span>
            <span className="font-mono font-bold text-cyan-500">{fmtNum(hours, isBn)}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={checkWin}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
      >
        <Gauge className="w-4 h-4" />
        {isBn ? 'দূরত্ব যাচাই করো' : 'Verify Distance'}
      </button>
    </div>
  );
};

// =========================================================================
// 29. Percentage Discount Shop
// =========================================================================
interface DiscountMission {
  id: string;
  basePrice: number;
  targetFinal: number;
  promptEn: string;
  promptBn: string;
}

const DISCOUNT_MISSIONS: DiscountMission[] = [
  {
    id: 'dsc_1',
    basePrice: 200,
    targetFinal: 150,
    promptEn: 'A bag costs ৳200. Apply the right % Discount so the final price is ৳150!',
    promptBn: 'একটি ব্যাগের দাম ৳২০০। কত % ছাড় দিলে দাম ৳১৫০ হবে সেট করো!',
  },
  {
    id: 'dsc_2',
    basePrice: 400,
    targetFinal: 320,
    promptEn: 'Jacket costs ৳400. Choose the discount % that brings it down to ৳320!',
    promptBn: 'জ্যাকেটের দাম ৳৪০০। ছাড় দিয়ে দাম ঠিক ৳৩২০ তৈরি করো!',
  },
];

export const PercentageDiscountActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = DISCOUNT_MISSIONS[idx % DISCOUNT_MISSIONS.length];
  const [pct, setPct] = useState(10);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const saved = Math.round((mission.basePrice * pct) / 100);
  const finalPrice = mission.basePrice - saved;

  const checkWin = async () => {
    if (finalPrice !== mission.targetFinal) {
      onMiss(
        `এখন ${fmtNum(pct, true)}% ছাড়ে দাম ৳${fmtNum(finalPrice, true)} — লক্ষ্য ৳${fmtNum(mission.targetFinal, true)}!`,
        `At ${pct}% off, price is ৳${finalPrice}. Target is ৳${mission.targetFinal}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Percentage Discount Shop', 'শতকরা ছাড় (Discount) শপ');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {isBn
              ? `ডিসকাউন্ট শপ ${fmtNum((idx % DISCOUNT_MISSIONS.length) + 1, true)} / ${fmtNum(DISCOUNT_MISSIONS.length, true)}`
              : `Discount Shop ${(idx % DISCOUNT_MISSIONS.length) + 1} of ${DISCOUNT_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % DISCOUNT_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের পণ্য' : 'Next Item'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center p-5 rounded-2xl bg-slate-950/90 border border-slate-800">
        <div>
          <div className="text-xs text-slate-400">{isBn ? 'আসল দাম' : 'Original'}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-200 mt-1">
            ৳{fmtNum(mission.basePrice, isBn)}
          </div>
        </div>
        <div>
          <div className="text-xs text-amber-400">
            {isBn ? `ছাড় (${fmtNum(pct, true)}%)` : `Saved (${pct}%)`}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">
            −৳{fmtNum(saved, isBn)}
          </div>
        </div>
        <div>
          <div className="text-xs text-emerald-400">{isBn ? 'বিক্রয় মূল্য' : 'Final Price'}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            ৳{fmtNum(finalPrice, isBn)}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {[10, 15, 20, 25, 30, 50].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setPct(d)}
            className={`flex-1 min-w-[72px] py-2.5 rounded-xl border font-mono font-bold text-sm ${
              pct === d
                ? 'bg-amber-500 text-white border-amber-400'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {fmtNum(d, isBn)}%
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={checkWin}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-amber"
      >
        <Tag className="w-4 h-4" />
        {isBn ? 'মূল্য যাচাই করো' : 'Confirm Sale Price'}
      </button>
    </div>
  );
};

// =========================================================================
// 30. Magic Square 3x3 Puzzle (Sum = 15)
// =========================================================================
export const MagicSquareActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  // Base magic square: [8,1,6, 3,5,7, 4,9,2] -> 3 editable cells at indices 1, 5, 7
  const fixedMask = [true, false, true, true, true, false, true, false, true];
  const [cells, setCells] = useState<number[]>([8, 2, 6, 3, 5, 4, 4, 6, 2]);
  const [solved, setSolved] = useState(false);

  const cycleCell = (idx: number) => {
    if (fixedMask[idx]) return;
    setCells((prev) => prev.map((v, i) => (i === idx ? (v % 9) + 1 : v)));
  };

  const rowSums = [
    cells[0] + cells[1] + cells[2],
    cells[3] + cells[4] + cells[5],
    cells[6] + cells[7] + cells[8],
  ];
  const colSums = [
    cells[0] + cells[3] + cells[6],
    cells[1] + cells[4] + cells[7],
    cells[2] + cells[5] + cells[8],
  ];

  const checkWin = async () => {
    const d1 = cells[0] + cells[4] + cells[8];
    const d2 = cells[2] + cells[4] + cells[6];
    const unique9 = new Set(cells).size === 9;
    const all15 = [...rowSums, ...colSums, d1, d2].every((s) => s === 15);
    if (!unique9 || !all15) {
      onMiss(
        'প্রতিটি সারি, কলাম ও কর্ণের যোগফল ১৫ এবং ১–৯ প্রতিটি সংখ্যা একবার করে থাকতে হবে!',
        'Every row, column, and diagonal must sum to 15 using digits 1–9 once each!'
      );
      return;
    }
    if (!solved) {
      setSolved(true);
      await onSolve(35, 'Magic Square 3×3 Puzzle', 'ম্যাজিক স্কয়ার (৩×৩) পাজল');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div>
        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {isBn ? 'লজিক ও ম্যাজিক বর্গ' : 'Classic Logic Puzzle'}
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
          {isBn
            ? 'হলুদ রঙের ঘরগুলোতে ক্লিক করে সংখ্যা বদলাও যেন প্রতিটি সারি ও কলামের যোগফল ১৫ হয়!'
            : 'Tap the glowing cells to cycle digits 1–9 until every Row & Column equals 15!'}
        </h2>
      </div>

      <div className="flex flex-col items-center gap-3 p-5 rounded-2xl bg-slate-950/90 border border-slate-800">
        <div className="grid grid-cols-4 gap-2 max-w-xs w-full items-center">
          {[0, 1, 2].map((r) => (
            <React.Fragment key={r}>
              {[0, 1, 2].map((c) => {
                const idx = r * 3 + c;
                const locked = fixedMask[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={locked}
                    onClick={() => cycleCell(idx)}
                    className={`aspect-square rounded-xl border font-mono font-bold text-xl transition-all ${
                      locked
                        ? 'bg-slate-900 border-slate-800 text-slate-400 cursor-default'
                        : 'bg-amber-500/20 border-amber-400 text-amber-300 hover:scale-105 cursor-pointer'
                    }`}
                  >
                    {fmtNum(cells[idx], isBn)}
                  </button>
                );
              })}
              <div
                className={`text-center font-mono font-bold text-sm ${
                  rowSums[r] === 15 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                = {fmtNum(rowSums[r], isBn)}
              </div>
            </React.Fragment>
          ))}
          {colSums.map((s, c) => (
            <div
              key={c}
              className={`text-center font-mono font-bold text-sm pt-1 ${
                s === 15 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {fmtNum(s, isBn)}
            </div>
          ))}
          <div className="text-center text-xs text-slate-500 font-mono">15</div>
        </div>
      </div>

      <button
        type="button"
        onClick={checkWin}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
      >
        <Table2 className="w-4 h-4" />
        {isBn ? 'ম্যাজিক স্কয়ার যাচাই করো' : 'Verify Magic Square'}
      </button>
    </div>
  );
};

export { CheckCircle2 };

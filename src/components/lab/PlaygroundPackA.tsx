import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Filter,
  FlaskConical,
  GitBranch,
  Hash,
  Landmark,
  LayoutGrid,
  Orbit,
  RefreshCw,
} from 'lucide-react';
import { toBnNum } from '../../i18n/translations';
import type { ExtraModuleProps } from './PlaygroundExtraModules';

const fmtNum = (n: number | string, isBn: boolean) => (isBn ? toBnNum(n, 'bn') : String(n));

// =========================================================================
// 16. Multiplication Array Builder
// =========================================================================
interface ArrayMission {
  id: string;
  promptEn: string;
  promptBn: string;
  check: (r: number, c: number) => boolean;
}

const ARRAY_MISSIONS: ArrayMission[] = [
  {
    id: 'arr_1',
    promptEn: 'Build an array with 4 Rows and 6 Columns (4 × 6 = 24)!',
    promptBn: '৪টি সারি ও ৬টি কলামের গুণের অ্যারে তৈরি করো (৪ × ৬ = ২৪)!',
    check: (r, c) => r === 4 && c === 6,
  },
  {
    id: 'arr_2',
    promptEn: 'Create a Square Number Array with exactly 25 dots!',
    promptBn: 'ঠিক ২৫টি ডট দিয়ে একটি বর্গ সংখ্যার অ্যারে (৫ × ৫) তৈরি করো!',
    check: (r, c) => r === c && r * c === 25,
  },
  {
    id: 'arr_3',
    promptEn: 'Make an array totaling 18 dots with more Columns than Rows!',
    promptBn: 'মোট ১৮টি ডটের অ্যারে বানাও যেখানে কলাম সংখ্যা সারির চেয়ে বেশি!',
    check: (r, c) => r * c === 18 && c > r,
  },
];

export const MultiplicationArrayActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = ARRAY_MISSIONS[idx % ARRAY_MISSIONS.length];
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const total = rows * cols;

  const checkWin = async () => {
    if (!mission.check(rows, cols)) {
      onMiss(
        `বর্তমান অ্যারে ${fmtNum(rows, true)} × ${fmtNum(cols, true)} = ${fmtNum(total, true)} — সারি ও কলাম বদলে দেখো!`,
        `Current array is ${rows} × ${cols} = ${total}. Adjust Rows or Columns!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Multiplication Array', 'গুণের অ্যারে গ্রিড');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            {isBn
              ? `গুণের অ্যারে ${fmtNum((idx % ARRAY_MISSIONS.length) + 1, true)} / ${fmtNum(ARRAY_MISSIONS.length, true)}`
              : `Array Mission ${(idx % ARRAY_MISSIONS.length) + 1} of ${ARRAY_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % ARRAY_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Mission'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-5 flex flex-col items-center">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: total }).map((_, i) => (
              <span
                key={i}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 shadow-sm"
              />
            ))}
          </div>
          <div className="mt-4 text-lg font-bold font-mono tabular-nums text-cyan-300">
            {fmtNum(rows, isBn)} × {fmtNum(cols, isBn)} = {fmtNum(total, isBn)}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {[
            { label: isBn ? 'সারি (Rows)' : 'Rows', val: rows, setVal: setRows },
            { label: isBn ? 'কলাম (Columns)' : 'Columns', val: cols, setVal: setCols },
          ].map((ctl) => (
            <div key={ctl.label} className="p-4 rounded-xl glass-tile-3d border space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">{ctl.label}</span>
                <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                  {fmtNum(ctl.val, isBn)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={9}
                value={ctl.val}
                onChange={(e) => ctl.setVal(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <LayoutGrid className="w-4 h-4" />
            {isBn ? 'অ্যারে যাচাই করো' : 'Verify Array'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 17. Prime & Factor Sieve Board (1..20)
// =========================================================================
interface FactorMission {
  id: string;
  promptEn: string;
  promptBn: string;
  targets: number[];
}

const FACTOR_MISSIONS: FactorMission[] = [
  {
    id: 'fac_1',
    promptEn: 'Select ALL Factors of 12 on the number board!',
    promptBn: 'বোর্ড থেকে ১২-এর সবগুলো গুণনীয়ক (Factors) খুঁজে নির্বাচন করো!',
    targets: [1, 2, 3, 4, 6, 12],
  },
  {
    id: 'fac_2',
    promptEn: 'Find ALL Prime Numbers between 1 and 15!',
    promptBn: '১ থেকে ১৫-এর মধ্যে সবগুলো মৌলিক সংখ্যা (Prime) নির্বাচন করো!',
    targets: [2, 3, 5, 7, 11, 13],
  },
  {
    id: 'fac_3',
    promptEn: 'Pick ALL Common Factors of 16 and 20!',
    promptBn: '১৬ এবং ২০-এর সবগুলো সাধারণ গুণনীয়ক বেছে নাও!',
    targets: [1, 2, 4],
  },
];

export const FactorPrimeLabActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = FACTOR_MISSIONS[idx % FACTOR_MISSIONS.length];
  const [selected, setSelected] = useState<number[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const toggle = (n: number) => {
    setSelected((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));
  };

  const checkWin = async () => {
    const a = [...selected].sort((x, y) => x - y);
    const b = [...mission.targets].sort((x, y) => x - y);
    const match = a.length === b.length && a.every((v, i) => v === b[i]);
    if (!match) {
      onMiss(
        `এখন ${fmtNum(selected.length, true)}টি সংখ্যা বাছাই হয়েছে (প্রয়োজন ${fmtNum(b.length, true)}টি) — আবার পরীক্ষা করে দেখো!`,
        `You picked ${selected.length} numbers (${b.length} required). Double-check each divisor!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Prime & Factor Lab', 'মৌলিক ও গুণনীয়ক ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet-600 dark:text-violet-400">
            {isBn
              ? `উৎপাদক ল্যাব ${fmtNum((idx % FACTOR_MISSIONS.length) + 1, true)} / ${fmtNum(FACTOR_MISSIONS.length, true)}`
              : `Factor Lab ${(idx % FACTOR_MISSIONS.length) + 1} of ${FACTOR_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % FACTOR_MISSIONS.length);
            setSelected([]);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Set'}
        </button>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5 p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
          const active = selected.includes(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => toggle(n)}
              className={`aspect-square rounded-xl border font-mono font-bold text-sm transition-all ${
                active
                  ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white border-violet-300 shadow-md scale-105'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-violet-500/50'
              }`}
            >
              {fmtNum(n, isBn)}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
          {isBn
            ? `নির্বাচিত: ${fmtNum(selected.length, true)}টি`
            : `Selected: ${selected.length}`}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSelected([])}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            {isBn ? 'সব মুছুন' : 'Clear'}
          </button>
          <button
            type="button"
            onClick={checkWin}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold glass-btn-violet"
          >
            <GitBranch className="w-4 h-4" />
            {isBn ? 'সংখ্যাগুলো যাচাই করো' : 'Verify Selection'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 18. Decimal Hundredths Grid (10x10)
// =========================================================================
interface DecimalMission {
  id: string;
  targetHundredths: number;
  promptEn: string;
  promptBn: string;
}

const DECIMAL_MISSIONS: DecimalMission[] = [
  {
    id: 'dec_1',
    targetHundredths: 35,
    promptEn: 'Shade 0.35 (35 hundredths = 35%) on the 100-grid!',
    promptBn: '১০০-ঘরের গ্রিডে ০.৩৫ (৩৫ শতাংশ = ৩৫টি ঘর) রঙ করো!',
  },
  {
    id: 'dec_2',
    targetHundredths: 70,
    promptEn: 'Shade 0.7 (7 tenths = 70 squares)!',
    promptBn: '০.৭ (সাত দশমাংশ = ৭০টি ঘর) রঙ করে দেখাও!',
  },
  {
    id: 'dec_3',
    targetHundredths: 25,
    promptEn: 'Shade 1/4 as a Decimal (0.25)!',
    promptBn: '১/৪ অংশকে দশমিকে (০.২৫) গ্রিডে রঙ করো!',
  },
];

export const DecimalHundredGridActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = DECIMAL_MISSIONS[idx % DECIMAL_MISSIONS.length];
  const [cells, setCells] = useState<boolean[]>(() =>
    Array.from({ length: 100 }, (_, i) => i < 15)
  );
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const count = cells.filter(Boolean).length;
  const decimalStr = (count / 100).toFixed(2);

  const setExact = (n: number) => {
    const clamped = Math.max(0, Math.min(100, n));
    setCells(Array.from({ length: 100 }, (_, i) => i < clamped));
  };

  const checkWin = async () => {
    if (count !== mission.targetHundredths) {
      onMiss(
        `এখন ${fmtNum(decimalStr, true)} (${fmtNum(count, true)}টি ঘর) রঙ করা আছে — লক্ষ্য ০.${fmtNum(mission.targetHundredths, true)}!`,
        `Currently ${decimalStr} (${count} squares). Target is ${(mission.targetHundredths / 100).toFixed(2)}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Decimal Hundredths Grid', 'দশমিক শতক গ্রিড');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
            {isBn
              ? `দশমিক গ্রিড ${fmtNum((idx % DECIMAL_MISSIONS.length) + 1, true)} / ${fmtNum(DECIMAL_MISSIONS.length, true)}`
              : `Decimal Grid ${(idx % DECIMAL_MISSIONS.length) + 1} of ${DECIMAL_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % DECIMAL_MISSIONS.length);
            setExact(0);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের দশমিক' : 'Next Decimal'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <div className="grid grid-cols-10 gap-1 w-full max-w-xs">
            {cells.map((active, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCells((prev) => prev.map((v, k) => (k === i ? !v : v)))}
                className={`aspect-square rounded-[4px] border transition-colors ${
                  active
                    ? 'bg-teal-400 border-teal-200'
                    : 'bg-slate-900 border-slate-800 hover:border-teal-500/50'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="p-3.5 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'দশমিক' : 'Decimal'}
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-teal-500 mt-1">
                {fmtNum(decimalStr, isBn)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'শতাংশ' : 'Percent'}
              </div>
              <div className="text-xl font-bold font-mono tabular-nums text-amber-500 mt-1">
                {fmtNum(count, isBn)}%
              </div>
            </div>
            <div className="p-3.5 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'ভগ্নাংশ' : 'Fraction'}
              </div>
              <div className="text-base font-bold font-mono tabular-nums text-cyan-500 mt-1.5">
                {fmtNum(count, isBn)}/{fmtNum(100, isBn)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: '+0.10', labelBn: '+০.১০', d: 10 },
              { label: '−0.10', labelBn: '−০.১০', d: -10 },
              { label: '+0.01', labelBn: '+০.০১', d: 1 },
              { label: '−0.01', labelBn: '−০.০১', d: -1 },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => setExact(count + b.d)}
                className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold hover:border-teal-500"
              >
                {isBn ? b.labelBn : b.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Hash className="w-4 h-4" />
            {isBn ? 'দশমিক যাচাই করো' : 'Verify Decimal'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 19. Ratio Potion Mixer
// =========================================================================
interface RatioMission {
  id: string;
  promptEn: string;
  promptBn: string;
  check: (red: number, blue: number) => boolean;
}

const RATIO_MISSIONS: RatioMission[] = [
  {
    id: 'rat_1',
    promptEn: 'Mix Red : Blue in the exact ratio 2 : 3 with 10 total drops!',
    promptBn: 'মোট ১০ ফোঁটায় লাল : নীল = ২ : ৩ অনুপাতে শরবত তৈরি করো!',
    check: (r, b) => r === 4 && b === 6,
  },
  {
    id: 'rat_2',
    promptEn: 'Create an equivalent 1 : 2 ratio using 9 total drops!',
    promptBn: 'মোট ৯ ফোঁটা ব্যবহার করে ১ : ২ সমতুল্য অনুপাত তৈরি করো!',
    check: (r, b) => r === 3 && b === 6,
  },
  {
    id: 'rat_3',
    promptEn: 'Make a 3 : 1 ratio where Red is 6 drops!',
    promptBn: 'লাল ৬ ফোঁটা নিয়ে লাল : নীল = ৩ : ১ অনুপাত বানাও!',
    check: (r, b) => r === 6 && b === 2,
  },
];

export const RatioPotionActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = RATIO_MISSIONS[idx % RATIO_MISSIONS.length];
  const [red, setRed] = useState(2);
  const [blue, setBlue] = useState(2);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = red > 0 && blue > 0 ? gcd(red, blue) : 1;
  const simpR = red / g;
  const simpB = blue / g;
  const total = red + blue;

  const checkWin = async () => {
    if (!mission.check(red, blue)) {
      onMiss(
        `বর্তমান অনুপাত ${fmtNum(red, true)} : ${fmtNum(blue, true)} (মোট ${fmtNum(total, true)} ফোঁটা) — লক্ষ্য অনুযায়ী ফোঁটা বদলাও!`,
        `Current mix is ${red} : ${blue} (${total} drops). Adjust Red and Blue drops!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Ratio Potion Mixer', 'অনুপাত ও শরবত মিক্সার');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-pink-600 dark:text-pink-400">
            {isBn
              ? `অনুপাত ল্যাব ${fmtNum((idx % RATIO_MISSIONS.length) + 1, true)} / ${fmtNum(RATIO_MISSIONS.length, true)}`
              : `Ratio Lab ${(idx % RATIO_MISSIONS.length) + 1} of ${RATIO_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % RATIO_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Mix'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Visual Ratio Bar & Drop Display */}
        <div className="lg:col-span-6 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 space-y-4">
          <div className="flex h-12 rounded-xl overflow-hidden border border-slate-700">
            <div
              className="bg-rose-500 flex items-center justify-center text-white font-mono font-bold text-sm transition-all"
              style={{ width: `${total ? (red / total) * 100 : 50}%` }}
            >
              {red > 0 ? fmtNum(red, isBn) : ''}
            </div>
            <div
              className="bg-sky-500 flex items-center justify-center text-white font-mono font-bold text-sm transition-all"
              style={{ width: `${total ? (blue / total) * 100 : 50}%` }}
            >
              {blue > 0 ? fmtNum(blue, isBn) : ''}
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-300">
            <span>
              {isBn
                ? `সরল অনুপাত: ${fmtNum(simpR, true)} : ${fmtNum(simpB, true)}`
                : `Simplified: ${simpR} : ${simpB}`}
            </span>
            <span className="text-emerald-400 font-bold">
              {isBn ? `মোট: ${fmtNum(total, true)} ফোঁটা` : `Total: ${total} drops`}
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {[
            { label: isBn ? 'লাল সিরাপ ফোঁটা' : 'Red Drops', val: red, setVal: setRed, accent: 'accent-rose-500' },
            { label: isBn ? 'নীল পানি ফোঁটা' : 'Blue Drops', val: blue, setVal: setBlue, accent: 'accent-sky-500' },
          ].map((ctl) => (
            <div key={ctl.label} className="p-4 rounded-xl glass-tile-3d border space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700 dark:text-slate-300">{ctl.label}</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {fmtNum(ctl.val, isBn)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={ctl.val}
                onChange={(e) => ctl.setVal(Number(e.target.value))}
                className={`w-full cursor-pointer ${ctl.accent}`}
              />
            </div>
          ))}

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <FlaskConical className="w-4 h-4" />
            {isBn ? 'অনুপাত যাচাই করো' : 'Verify Mixture'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 20. Roman Numeral Forge
// =========================================================================
interface RomanMission {
  id: string;
  target: number;
  promptEn: string;
  promptBn: string;
}

const ROMAN_MISSIONS: RomanMission[] = [
  { id: 'rom_1', target: 14, promptEn: 'Forge the Roman numeral for 14 (XIV)!', promptBn: '১৪ সংখ্যাটির রোমান রূপ (XIV) তৈরি করো!' },
  { id: 'rom_2', target: 29, promptEn: 'Forge the Roman numeral for 29 (XXIX)!', promptBn: '২৯ সংখ্যাটির রোমান রূপ (XXIX) তৈরি করো!' },
  { id: 'rom_3', target: 46, promptEn: 'Forge the Roman numeral for 46 (XLVI)!', promptBn: '৪৬ সংখ্যাটির রোমান রূপ (XLVI) তৈরি করো!' },
];

const ROMAN_VALS: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100 };

function parseRoman(str: string): number {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    const cur = ROMAN_VALS[str[i]] || 0;
    const nxt = ROMAN_VALS[str[i + 1]] || 0;
    sum += cur < nxt ? -cur : cur;
  }
  return sum;
}

export const RomanNumeralActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = ROMAN_MISSIONS[idx % ROMAN_MISSIONS.length];
  const [tokens, setTokens] = useState<string[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const str = tokens.join('');
  const val = parseRoman(str);

  const checkWin = async () => {
    if (val !== mission.target) {
      onMiss(
        `বর্তমান মান ${fmtNum(val, true)} (${str || '—'}) — লক্ষ্য ${fmtNum(mission.target, true)}!`,
        `Current value is ${val} (${str || 'empty'}). Target is ${mission.target}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Roman Numeral Forge', 'রোমান সংখ্যা ফোর্জ');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {isBn
              ? `রোমান সংখ্যা ${fmtNum((idx % ROMAN_MISSIONS.length) + 1, true)} / ${fmtNum(ROMAN_MISSIONS.length, true)}`
              : `Roman Forge ${(idx % ROMAN_MISSIONS.length) + 1} of ${ROMAN_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % ROMAN_MISSIONS.length);
            setTokens([]);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের সংখ্যা' : 'Next Numeral'}
        </button>
      </div>

      <div className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="text-3xl sm:text-4xl font-bold tracking-widest text-amber-300 font-mono min-h-[44px]">
          {str || (isBn ? 'প্রতীক চাপো...' : 'Tap tiles...')}
        </div>
        <div className="text-2xl font-bold font-mono tabular-nums text-cyan-400">
          = {fmtNum(val, isBn)}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        {['I', 'V', 'X', 'L', 'C'].map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => tokens.length < 10 && setTokens((p) => [...p, sym])}
            className="py-3.5 rounded-xl glass-tile-3d border text-center hover:border-amber-500/60 transition-all"
          >
            <div className="text-xl font-bold text-slate-900 dark:text-white font-mono">{sym}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {fmtNum(ROMAN_VALS[sym], isBn)}
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={checkWin}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-amber"
        >
          <Landmark className="w-4 h-4" />
          {isBn ? 'রোমান সংখ্যা যাচাই করো' : 'Verify Roman Numeral'}
        </button>
        <button
          type="button"
          onClick={() => setTokens((p) => p.slice(0, -1))}
          className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
        >
          {isBn ? 'একটি মুছুন' : 'Undo'}
        </button>
        <button
          type="button"
          onClick={() => setTokens([])}
          className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
        >
          {isBn ? 'সব মুছুন' : 'Clear'}
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 21. Divisibility & Multiples Sorter
// =========================================================================
interface DivMission {
  id: string;
  pool: number[];
  promptEn: string;
  promptBn: string;
  predicate: (n: number) => boolean;
}

const DIV_MISSIONS: DivMission[] = [
  {
    id: 'div_1',
    pool: [6, 10, 12, 14, 15, 19, 21, 25, 27, 30, 32, 33],
    promptEn: 'Tap ALL numbers divisible by 3!',
    promptBn: '৩ দিয়ে নিঃশেষে বিভাজ্য সবগুলো সংখ্যায় ক্লিক করো!',
    predicate: (n) => n % 3 === 0,
  },
  {
    id: 'div_2',
    pool: [8, 12, 15, 18, 20, 24, 28, 30, 35, 36, 40, 44],
    promptEn: 'Tap ALL numbers divisible by BOTH 2 and 5 (multiples of 10)!',
    promptBn: '২ এবং ৫ উভয় দিয়েই বিভাজ্য (১০-এর গুণিতক) সংখ্যাগুলো বাছাই করো!',
    predicate: (n) => n % 10 === 0,
  },
];

export const DivisibilitySorterActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = DIV_MISSIONS[idx % DIV_MISSIONS.length];
  const [picked, setPicked] = useState<number[]>([]);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const checkWin = async () => {
    const expected = mission.pool.filter(mission.predicate);
    const a = [...picked].sort((x, y) => x - y);
    const b = [...expected].sort((x, y) => x - y);
    if (a.length !== b.length || !a.every((v, i) => v === b[i])) {
      onMiss(
        `মোট ${fmtNum(b.length, true)}টি সঠিক সংখ্যা আছে (আপনি ${fmtNum(a.length, true)}টি বেছেছেন) — আবার দেখুন!`,
        `There are ${b.length} matching numbers (you picked ${a.length}). Check each card!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Divisibility Sorter', 'বিভাজ্যতা বাছাই ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {isBn
              ? `বিভাজ্যতা ${fmtNum((idx % DIV_MISSIONS.length) + 1, true)} / ${fmtNum(DIV_MISSIONS.length, true)}`
              : `Divisibility ${(idx % DIV_MISSIONS.length) + 1} of ${DIV_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % DIV_MISSIONS.length);
            setPicked([]);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের ধাঁধা' : 'Next Rule'}
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-950/90 border border-slate-800">
        {mission.pool.map((n) => {
          const active = picked.includes(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() =>
                setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]))
              }
              className={`py-4 rounded-xl border font-mono font-bold text-lg transition-all ${
                active
                  ? 'bg-emerald-500 text-white border-emerald-300 shadow-md scale-[1.03]'
                  : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-emerald-500/50'
              }`}
            >
              {fmtNum(n, isBn)}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={checkWin}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
      >
        <Filter className="w-4 h-4" />
        {isBn ? 'বাছাই যাচাই করো' : 'Check Sorted Numbers'}
      </button>
    </div>
  );
};

// =========================================================================
// 22. Interactive Venn Diagram Sorter
// =========================================================================
export const VennDiagramActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const items = [2, 3, 4, 6, 9, 12];
  // Set A = Multiples of 2; Set B = Multiples of 3
  const [zones, setZones] = useState<Record<number, 'none' | 'left' | 'both' | 'right'>>({
    2: 'none',
    3: 'none',
    4: 'none',
    6: 'none',
    9: 'none',
    12: 'none',
  });
  const [activeZone, setActiveZone] = useState<'left' | 'both' | 'right'>('both');
  const [solved, setSolved] = useState(false);

  const checkWin = async () => {
    const ok = items.every((n) => {
      const m2 = n % 2 === 0;
      const m3 = n % 3 === 0;
      const expected = m2 && m3 ? 'both' : m2 ? 'left' : 'right';
      return zones[n] === expected;
    });
    if (!ok) {
      onMiss(
        'সব সংখ্যা সঠিক অংশে বসেনি — ২-এর গুণিতক বামে, ৩-এর গুণিতক ডানে এবং উভয়ের গুণিতক (৬, ১২) মাঝের অংশে বসাও!',
        'Check each number: Multiples of 2 go Left, Multiples of 3 go Right, and multiples of BOTH (6, 12) go in the Center overlap!'
      );
      return;
    }
    if (!solved) {
      setSolved(true);
      await onSolve(30, 'Venn Diagram Sorter', 'ভেন চিত্র সেট ল্যাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div>
        <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
          {isBn ? 'ভেন চিত্র ও সেট তত্ত্ব' : 'Venn Diagram & Sets'}
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
          {isBn
            ? 'প্রথমে একটি অংশ নির্বাচন করে নিচের সংখ্যাগুলোতে ক্লিক করে সাজাও!'
            : 'Choose a Venn Zone below, then tap each number to place it!'}
        </h2>
      </div>

      {/* Zone Selector */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { id: 'left' as const, en: 'Only ×2 (Left)', bn: 'শুধু ২-এর গুণিতক (বাম)', cls: 'border-sky-500 text-sky-600 dark:text-sky-400' },
          { id: 'both' as const, en: 'Both ×2 & ×3 (Overlap)', bn: 'উভয়ের গুণিতক (মাঝে)', cls: 'border-emerald-500 text-emerald-600 dark:text-emerald-400' },
          { id: 'right' as const, en: 'Only ×3 (Right)', bn: 'শুধু ৩-এর গুণিতক (ডান)', cls: 'border-violet-500 text-violet-600 dark:text-violet-400' },
        ].map((z) => (
          <button
            key={z.id}
            type="button"
            onClick={() => setActiveZone(z.id)}
            className={`p-3 rounded-xl border text-xs font-bold transition-all ${
              activeZone === z.id
                ? `${z.cls} bg-slate-900/10 dark:bg-white/10 ring-2 ring-cyan-500/40`
                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {isBn ? z.bn : z.en}
          </button>
        ))}
      </div>

      {/* Visual Venn Display */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-950/90 border border-slate-800 text-center">
        {(['left', 'both', 'right'] as const).map((z) => (
          <div key={z} className="p-3 rounded-xl border border-slate-800 bg-slate-900/80 min-h-[86px]">
            <div className="text-[11px] font-semibold text-slate-400 mb-2">
              {z === 'left'
                ? isBn
                  ? 'শুধু ×২'
                  : 'Only ×2'
                : z === 'both'
                ? isBn
                  ? 'উভয় (A ∩ B)'
                  : 'Both (A ∩ B)'
                : isBn
                ? 'শুধু ×৩'
                : 'Only ×3'}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {items
                .filter((n) => zones[n] === z)
                .map((n) => (
                  <span
                    key={n}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-mono font-bold text-xs"
                  >
                    {fmtNum(n, isBn)}
                  </span>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Number Tokens */}
      <div className="flex flex-wrap items-center gap-2.5">
        {items.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setZones((prev) => ({ ...prev, [n]: activeZone }))}
            className="px-4 py-2.5 rounded-xl glass-tile-3d border font-mono font-bold text-base hover:border-cyan-500"
          >
            {fmtNum(n, isBn)}
          </button>
        ))}
        <button
          type="button"
          onClick={checkWin}
          className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold glass-btn-3d"
        >
          <Orbit className="w-4 h-4" />
          {isBn ? 'ভেন চিত্র যাচাই করো' : 'Verify Venn'}
        </button>
      </div>
    </div>
  );
};

// =========================================================================
// 23. Calendar & Days Explorer
// =========================================================================
interface CalendarMission {
  id: string;
  targetDay: number;
  promptEn: string;
  promptBn: string;
}

const CALENDAR_MISSIONS: CalendarMission[] = [
  {
    id: 'cal_1',
    targetDay: 17,
    promptEn: 'If today is the 7th, click the date 10 days from today!',
    promptBn: 'আজ যদি ৭ তারিখ হয়, তবে আজ থেকে ১০ দিন পরের তারিখে ক্লিক করো!',
  },
  {
    id: 'cal_2',
    targetDay: 11,
    promptEn: 'A science fair is on the 25th. Click the date 2 weeks (14 days) earlier!',
    promptBn: 'বিজ্ঞান মেলা ২৫ তারিখে হলে তার ঠিক ২ সপ্তাহ (১৪ দিন) আগের তারিখে ক্লিক করো!',
  },
  {
    id: 'cal_3',
    targetDay: 22,
    promptEn: 'Click the 3rd Monday of the month (Mondays: 1, 8, 15, 22, 29)!',
    promptBn: 'মাসের ৪র্থ সোমবারে ক্লিক করো (সোমবারগুলো: ১, ৮, ১৫, ২২, ২৯)!',
  },
];

export const CalendarDaysActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [idx, setIdx] = useState(0);
  const mission = CALENDAR_MISSIONS[idx % CALENDAR_MISSIONS.length];
  const [picked, setPicked] = useState<number | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const dayHeaders = isBn
    ? ['সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি', 'রবি']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const pickDate = async (d: number) => {
    setPicked(d);
    if (d !== mission.targetDay) {
      onMiss(
        `আপনি ${fmtNum(d, true)} তারিখে ক্লিক করেছেন — আবার দিন গণনা করে দেখুন!`,
        `You picked day ${d}. Count the days carefully and try again!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Calendar & Days Explorer', 'ক্যালেন্ডার ও দিন গণনা');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {isBn
              ? `ক্যালেন্ডার মিশন ${fmtNum((idx % CALENDAR_MISSIONS.length) + 1, true)} / ${fmtNum(CALENDAR_MISSIONS.length, true)}`
              : `Calendar Mission ${(idx % CALENDAR_MISSIONS.length) + 1} of ${CALENDAR_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % CALENDAR_MISSIONS.length);
            setPicked(null);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের তারিখ' : 'Next Date'}
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 max-w-lg mx-auto space-y-2">
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400">
          {dayHeaders.map((h) => (
            <div key={h} className="py-1">
              {h}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => {
            const isPicked = picked === d;
            const isCorrect = isPicked && d === mission.targetDay;
            return (
              <button
                key={d}
                type="button"
                onClick={() => pickDate(d)}
                className={`py-2.5 rounded-lg border font-mono font-bold text-xs transition-all ${
                  isCorrect
                    ? 'bg-emerald-500 text-white border-emerald-300'
                    : isPicked
                    ? 'bg-rose-500/25 border-rose-500 text-rose-300'
                    : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-indigo-400'
                }`}
              >
                {fmtNum(d, isBn)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-center text-xs text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-1.5 w-full">
        <CalendarDays className="w-4 h-4 text-indigo-400" />
        <span>
          {isBn
            ? 'ক্যালেন্ডারের সঠিক তারিখে ক্লিক করলেই তাৎক্ষণিক উত্তর যাচাই হবে'
            : 'Click any date on the calendar to check immediately'}
        </span>
      </div>
    </div>
  );
};

export { CheckCircle2 };

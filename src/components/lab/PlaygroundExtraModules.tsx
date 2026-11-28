import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Compass, Grid3X3, Layers, RefreshCw, Sparkles } from 'lucide-react';
import { toBnNum } from '../../i18n/translations';

export interface ExtraModuleProps {
  isBn: boolean;
  gradeLevel: number;
  onSolve: (xpGain: number, labelEn: string, labelBn: string) => Promise<void>;
  onMiss: (messageBn: string, messageEn: string) => void;
}

const fmtNum = (n: number | string, isBn: boolean) => (isBn ? toBnNum(n, 'bn') : String(n));

// =========================================================================
// 5. Area & Perimeter Tile Architect (6x8 Grid)
// =========================================================================
const ROWS = 6;
const COLS = 8;

interface TileMission {
  id: string;
  promptEn: string;
  promptBn: string;
  hintEn: string;
  hintBn: string;
  check: (area: number, perimeter: number) => boolean;
}

function getTileMissions(gradeLevel: number): TileMission[] {
  if (gradeLevel <= 3) {
    return [
      {
        id: 'tile_e1',
        promptEn: 'Paint exactly 8 tiles (Area = 8 square units)!',
        promptBn: 'ঠিক ৮টি ঘর রঙ করো (ক্ষেত্রফল = ৮ বর্গ একক)!',
        hintEn: 'Tap any 8 squares on the grid (for example, 2 rows of 4).',
        hintBn: 'গ্রিডের যেকোনো ৮টি বর্গে ক্লিক করো (যেমন: ৪টি করে ২ সারি)।',
        check: (area) => area === 8,
      },
      {
        id: 'tile_e2',
        promptEn: 'Build a shape with Area = 12 square units!',
        promptBn: '১২ বর্গ একক ক্ষেত্রফলবিশিষ্ট একটি আকৃতি তৈরি করো!',
        hintEn: 'Try a 3 × 4 rectangle (3 rows, 4 columns).',
        hintBn: '৩ × ৪ আয়তক্ষেত্র (৩ সারি, ৪ কলাম) বানিয়ে দেখতে পারো।',
        check: (area) => area === 12,
      },
      {
        id: 'tile_e3',
        promptEn: 'Paint a shape whose Perimeter is exactly 10 units!',
        promptBn: 'ঠিক ১০ একক পরিসীমাবিশিষ্ট একটি আকৃতি বানাও!',
        hintEn: 'Try a 2 × 3 rectangle (2+3+2+3 = 10) or a line of 4 tiles (1+4+1+4 = 10).',
        hintBn: '২ × ৩ আয়ত (২+৩+২+৩ = ১০) অথবা ৪টি টানা ঘর (১+৪+১+৪ = ১০) বানাও।',
        check: (area, perimeter) => area > 0 && perimeter === 10,
      },
    ];
  }
  return [
    {
      id: 'tile_h1',
      promptEn: 'Build a shape with Area = 12 AND Perimeter = 14!',
      promptBn: 'এমন একটি আকৃতি বানাও যার ক্ষেত্রফল = ১২ এবং পরিসীমা = ১৪!',
      hintEn: 'A 3 × 4 rectangle has Area 12 and Perimeter 3+4+3+4 = 14.',
      hintBn: 'একটি ৩ × ৪ আয়তক্ষেত্রের ক্ষেত্রফল ১২ এবং পরিসীমা ৩+৪+৩+৪ = ১৪।',
      check: (area, perimeter) => area === 12 && perimeter === 14,
    },
    {
      id: 'tile_h2',
      promptEn: 'Build a shape with Area = 16 and the smallest Perimeter (16)!',
      promptBn: '১৬ বর্গ একক ক্ষেত্রফলে সর্বনিম্ন পরিসীমা (১৬) তৈরি করো!',
      hintEn: 'A 4 × 4 square minimizes perimeter for Area 16.',
      hintBn: '৪ × ৪ বর্গক্ষেত্র বানালে ক্ষেত্রফল ১৬-এর জন্য পরিসীমা সর্বনিম্ন ১৬ হয়।',
      check: (area, perimeter) => area === 16 && perimeter === 16,
    },
    {
      id: 'tile_h3',
      promptEn: 'Create a figure with Area = 9 and Perimeter = 16!',
      promptBn: 'ক্ষেত্রফল = ৯ এবং পরিসীমা = ১৬ এমন আকৃতি তৈরি করো!',
      hintEn: 'Stretch tiles into an L-shape or thin strip instead of a 3×3 square!',
      hintBn: '৩×৩ বর্গ না বানিয়ে লম্বা বা L-আকৃতিতে ৯টি ঘর সাজিয়ে দেখো।',
      check: (area, perimeter) => area === 9 && perimeter === 16,
    },
  ];
}

export const TileArchitectActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  gradeLevel,
  onSolve,
  onMiss,
}) => {
  const missions = useMemo(() => getTileMissions(gradeLevel), [gradeLevel]);
  const [mIdx, setMIdx] = useState(0);
  const mission = missions[mIdx % missions.length];
  const [grid, setGrid] = useState<boolean[]>(() => {
    const arr = Array(ROWS * COLS).fill(false);
    for (let r = 1; r <= 2; r++) for (let c = 2; c <= 4; c++) arr[r * COLS + c] = true;
    return arr;
  });
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    let area = 0;
    let perimeter = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!grid[r * COLS + c]) continue;
        area++;
        if (r === 0 || !grid[(r - 1) * COLS + c]) perimeter++;
        if (r === ROWS - 1 || !grid[(r + 1) * COLS + c]) perimeter++;
        if (c === 0 || !grid[r * COLS + (c - 1)]) perimeter++;
        if (c === COLS - 1 || !grid[r * COLS + (c + 1)]) perimeter++;
      }
    }
    return { area, perimeter };
  }, [grid]);

  const toggle = (idx: number) => {
    setGrid((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const checkWin = async () => {
    if (!mission.check(metrics.area, metrics.perimeter)) {
      onMiss(
        `বর্তমান ক্ষেত্রফল ${fmtNum(metrics.area, true)} ও পরিসীমা ${fmtNum(metrics.perimeter, true)} — লক্ষ্য অনুযায়ী ঘর বদলে দেখো!`,
        `Current Area = ${metrics.area}, Perimeter = ${metrics.perimeter}. Adjust the tiles to match the goal!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Area & Perimeter Architect', 'ক্ষেত্রফল ও পরিসীমা স্থপতি');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
            {isBn
              ? `স্থপতি মিশন ${fmtNum((mIdx % missions.length) + 1, true)} / ${fmtNum(missions.length, true)}`
              : `Architect Mission ${(mIdx % missions.length) + 1} of ${missions.length}`}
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
          onClick={() => {
            setMIdx((i) => (i + 1) % missions.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মিশন' : 'Next Mission'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <div className="grid grid-cols-8 gap-1.5 w-full max-w-md">
            {grid.map((active, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toggle(idx)}
                aria-label={`Grid cell ${idx + 1}`}
                className={`aspect-square rounded-lg border transition-all ${
                  active
                    ? 'bg-gradient-to-br from-teal-400 to-cyan-500 border-teal-200 shadow-md scale-[1.02]'
                    : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/45'
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {isBn ? 'প্রতিটি বর্গে ক্লিক করে আকৃতি আঁকুন বা মুছুন' : 'Click any square to paint or erase'}
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'ক্ষেত্রফল (বর্গ একক)' : 'Area (sq units)'}
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400 mt-1">
                {fmtNum(metrics.area, isBn)}
              </div>
            </div>
            <div className="p-4 rounded-xl glass-tile-3d border">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isBn ? 'পরিসীমা (একক)' : 'Perimeter (units)'}
              </div>
              <div className="text-3xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400 mt-1">
                {fmtNum(metrics.perimeter, isBn)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={checkWin}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isBn ? 'আকৃতি যাচাই করো' : 'Verify Shape'}
            </button>
            <button
              type="button"
              onClick={() => setGrid(Array(ROWS * COLS).fill(false))}
              className="px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isBn ? 'সব মুছুন' : 'Clear'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 6. Place Value & Abacus Block Builder
// =========================================================================
interface PlaceMission {
  id: string;
  target: number;
  promptEn: string;
  promptBn: string;
}

function getPlaceMissions(gradeLevel: number): PlaceMission[] {
  if (gradeLevel <= 2) {
    return [
      { id: 'pv_1', target: 43, promptEn: 'Build the number 43 using Tens & Ones blocks!', promptBn: 'দশক ও এককের ব্লক দিয়ে ৪৩ সংখ্যাটি তৈরি করো!' },
      { id: 'pv_2', target: 76, promptEn: 'Build 76 (7 Tens + 6 Ones)!', promptBn: '৭টি দশক ও ৬টি একক দিয়ে ৭৬ তৈরি করো!' },
      { id: 'pv_3', target: 125, promptEn: 'Build 125 (1 Hundred + 2 Tens + 5 Ones)!', promptBn: '১টি শতক, ২টি দশক ও ৫টি একক দিয়ে ১২৫ বানাও!' },
    ];
  }
  return [
    { id: 'pv_h1', target: 247, promptEn: 'Build 247 in Expanded Form (200 + 40 + 7)!', promptBn: 'বিস্তারিত রূপে ২৪৭ (২০০ + ৪০ + ৭) তৈরি করো!' },
    { id: 'pv_h2', target: 308, promptEn: 'Build 308 (watch out for 0 Tens)!', promptBn: '৩০৮ তৈরি করো (দশকের ঘরে ০ খেয়াল রাখো)!' },
    { id: 'pv_h3', target: 564, promptEn: 'Build 564 using Hundreds, Tens & Ones!', promptBn: 'শতক, দশক ও এককের ব্লক দিয়ে ৫৬৪ তৈরি করো!' },
  ];
}

export const PlaceValueBuilderActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  gradeLevel,
  onSolve,
  onMiss,
}) => {
  const missions = useMemo(() => getPlaceMissions(gradeLevel), [gradeLevel]);
  const [idx, setIdx] = useState(0);
  const mission = missions[idx % missions.length];
  const [hundreds, setHundreds] = useState(1);
  const [tens, setTens] = useState(2);
  const [ones, setOnes] = useState(3);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const total = hundreds * 100 + tens * 10 + ones;

  const checkWin = async () => {
    if (total !== mission.target) {
      onMiss(
        `বর্তমান সংখ্যা ${fmtNum(total, true)} — লক্ষ্য ${fmtNum(mission.target, true)} বানাতে ব্লক যোগ বা কমাও!`,
        `Current total is ${total}. Adjust Hundreds, Tens, or Ones to make ${mission.target}!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Place Value Block Builder', 'স্থানীয় মান ব্লক নির্মাতা');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {isBn
              ? `স্থানীয় মান ${fmtNum((idx % missions.length) + 1, true)} / ${fmtNum(missions.length, true)}`
              : `Place Value ${(idx % missions.length) + 1} of ${missions.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % missions.length);
            setHundreds(0);
            setTens(0);
            setOnes(0);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের সংখ্যা' : 'Next Number'}
        </button>
      </div>

      {/* Live Expanded Form Banner */}
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs sm:text-sm font-mono tabular-nums text-slate-300">
          {fmtNum(hundreds * 100, isBn)} + {fmtNum(tens * 10, isBn)} + {fmtNum(ones, isBn)}
        </div>
        <div className="text-3xl font-bold font-mono tabular-nums text-cyan-400">
          = {fmtNum(total, isBn)}
        </div>
      </div>

      {/* 3 Columns: Hundreds, Tens, Ones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            label: isBn ? 'শতক (১০০)' : 'Hundreds (100)',
            val: hundreds,
            setVal: setHundreds,
            color: 'bg-emerald-500',
            textCls: 'text-emerald-600 dark:text-emerald-400',
            shape: 'w-9 h-9 rounded-md',
          },
          {
            label: isBn ? 'দশক (১০)' : 'Tens (10)',
            val: tens,
            setVal: setTens,
            color: 'bg-sky-500',
            textCls: 'text-sky-600 dark:text-sky-400',
            shape: 'w-3 h-9 rounded-sm',
          },
          {
            label: isBn ? 'একক (১)' : 'Ones (1)',
            val: ones,
            setVal: setOnes,
            color: 'bg-amber-500',
            textCls: 'text-amber-600 dark:text-amber-400',
            shape: 'w-4 h-4 rounded-sm',
          },
        ].map((col) => (
          <div key={col.label} className="p-4 rounded-2xl glass-tile-3d border flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{col.label}</span>
              <span className={`text-xl font-bold font-mono tabular-nums ${col.textCls}`}>
                {fmtNum(col.val, isBn)}
              </span>
            </div>

            <div className="min-h-[64px] flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/70">
              {col.val === 0 ? (
                <span className="text-xs text-slate-500 mx-auto">{isBn ? '০টি ব্লক' : '0 blocks'}</span>
              ) : (
                Array.from({ length: col.val }).map((_, bIdx) => (
                  <span key={bIdx} className={`${col.shape} ${col.color} shadow-sm inline-block`} />
                ))
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => col.setVal((v) => Math.max(0, v - 1))}
                className="flex-1 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => col.setVal((v) => Math.min(9, v + 1))}
                className="flex-1 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 font-bold hover:bg-cyan-500/25"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={checkWin}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
      >
        <Layers className="w-4 h-4" />
        {isBn ? 'সংখ্যা যাচাই করো' : 'Check Place Value'}
      </button>
    </div>
  );
};

// =========================================================================
// 7. Interactive Analog Clock & Elapsed Time Lab
// =========================================================================
interface ClockMission {
  id: string;
  targetHour: number; // 1..12
  targetMin: number; // 0..55 step 5
  promptEn: string;
  promptBn: string;
}

const CLOCK_MISSIONS: ClockMission[] = [
  {
    id: 'clk_1',
    targetHour: 3,
    targetMin: 30,
    promptEn: 'Set the clock to 3:30 (Half past 3)!',
    promptBn: 'ঘড়ির কাঁটা ঘুরিয়ে ৩:৩০ (সাড়ে তিনটা) বাজাও!',
  },
  {
    id: 'clk_2',
    targetHour: 9,
    targetMin: 15,
    promptEn: 'School math quiz begins at 8:45 and starts 30 minutes later. Set the start time (9:15)!',
    promptBn: 'সকাল ৮:৪৫-এর ৩০ মিনিট পর ক্লাস শুরু হলে কয়টা বাজে? ঘড়িতে ৯:১৫ দেখাও!',
  },
  {
    id: 'clk_3',
    targetHour: 6,
    targetMin: 0,
    promptEn: 'Form a Straight Angle (180°) between the clock hands at 6:00!',
    promptBn: 'ঘড়িতে ৬:০০ বাজিয়ে কাঁটা দুটির মধ্যে ১৮০° সরলকোণ তৈরি করো!',
  },
  {
    id: 'clk_4',
    targetHour: 11,
    targetMin: 45,
    promptEn: 'Set the clock to Quarter to 12 (11:45)!',
    promptBn: 'পৌনে বারোটা (১১:৪৫) বাজিয়ে দেখাও!',
  },
];

export const ClockTimeActivity: React.FC<ExtraModuleProps> = ({ isBn, onSolve, onMiss }) => {
  const [cIdx, setCIdx] = useState(0);
  const mission = CLOCK_MISSIONS[cIdx % CLOCK_MISSIONS.length];
  const [totalMinutes, setTotalMinutes] = useState(12 * 60 + 15); // 12:15 default
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const normalized = ((totalMinutes % 720) + 720) % 720;
  const displayHourRaw = Math.floor(normalized / 60);
  const displayHour = displayHourRaw === 0 ? 12 : displayHourRaw;
  const displayMin = normalized % 60;

  const minAngleRad = ((displayMin * 6 - 90) * Math.PI) / 180;
  const hourAngleRad = (((displayHour % 12) * 30 + displayMin * 0.5 - 90) * Math.PI) / 180;

  const formattedClock = `${fmtNum(displayHour, isBn)}:${
    displayMin < 10 ? fmtNum('0', isBn) + fmtNum(displayMin, isBn) : fmtNum(displayMin, isBn)
  }`;

  const checkWin = async () => {
    if (displayHour !== mission.targetHour || displayMin !== mission.targetMin) {
      onMiss(
        `এখন ঘড়িতে ${formattedClock} বাজে — লক্ষ্য সময় বানাতে মিনিট বা ঘণ্টা বোতাম ব্যবহার করো!`,
        `Clock currently shows ${displayHour}:${String(displayMin).padStart(2, '0')}. Adjust hands to match!`
      );
      return;
    }
    if (solvedId !== mission.id) {
      setSolvedId(mission.id);
      await onSolve(25, 'Clock & Elapsed Time', 'ঘড়ি ও সময়ের হিসাব');
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {isBn
              ? `সময় মিশন ${fmtNum((cIdx % CLOCK_MISSIONS.length) + 1, true)} / ${fmtNum(CLOCK_MISSIONS.length, true)}`
              : `Clock Mission ${(cIdx % CLOCK_MISSIONS.length) + 1} of ${CLOCK_MISSIONS.length}`}
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            {isBn ? mission.promptBn : mission.promptEn}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setCIdx((i) => (i + 1) % CLOCK_MISSIONS.length);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের সময়' : 'Next Clock'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 rounded-2xl bg-slate-950/90 border border-slate-800 p-6 flex flex-col items-center">
          <svg viewBox="0 0 240 240" className="w-56 h-56 select-none">
            <circle cx="120" cy="120" r="105" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
            {Array.from({ length: 12 }).map((_, i) => {
              const hr = i + 1;
              const rad = ((hr * 30 - 90) * Math.PI) / 180;
              const tx = 120 + 82 * Math.cos(rad);
              const ty = 120 + 82 * Math.sin(rad) + 5;
              return (
                <text
                  key={hr}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="14"
                  fontWeight="bold"
                >
                  {fmtNum(hr, isBn)}
                </text>
              );
            })}
            {/* Hour Hand */}
            <line
              x1="120"
              y1="120"
              x2={120 + 50 * Math.cos(hourAngleRad)}
              y2={120 + 50 * Math.sin(hourAngleRad)}
              stroke="#fbbf24"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Minute Hand */}
            <line
              x1="120"
              y1="120"
              x2={120 + 74 * Math.cos(minAngleRad)}
              y2={120 + 74 * Math.sin(minAngleRad)}
              stroke="#22d3ee"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="120" cy="120" r="6" fill="#f8fafc" />
          </svg>
          <div className="mt-3 text-2xl font-bold font-mono tabular-nums text-cyan-400">
            {formattedClock}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl glass-tile-3d border space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isBn ? 'কাঁটা ঘোরানোর নিয়ন্ত্রণ' : 'Adjust Clock Hands'}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { labelBn: '+১ ঘণ্টা', labelEn: '+1 Hour', delta: 60 },
                { labelBn: '−১ ঘণ্টা', labelEn: '−1 Hour', delta: -60 },
                { labelBn: '+১৫ মিনিট', labelEn: '+15 Min', delta: 15 },
                { labelBn: '−১৫ মিনিট', labelEn: '−15 Min', delta: -15 },
                { labelBn: '+৫ মিনিট', labelEn: '+5 Min', delta: 5 },
                { labelBn: '−৫ মিনিট', labelEn: '−5 Min', delta: -5 },
              ].map((btn) => (
                <button
                  key={btn.labelEn}
                  type="button"
                  onClick={() => setTotalMinutes((m) => m + btn.delta)}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-cyan-500 hover:bg-cyan-500/10 transition-colors"
                >
                  {isBn ? btn.labelBn : btn.labelEn}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={checkWin}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold glass-btn-3d"
          >
            <Clock className="w-4 h-4" />
            {isBn ? 'সময় যাচাই করো' : 'Check Clock Time'}
          </button>
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 8. Coordinate Treasure Hunt (0..6 x 0..6 Grid)
// =========================================================================
interface CoordMission {
  id: string;
  targetX: number;
  targetY: number;
  promptEn: string;
  promptBn: string;
  hintEn: string;
  hintBn: string;
}

const COORD_MISSIONS: CoordMission[] = [
  {
    id: 'crd_1',
    targetX: 4,
    targetY: 3,
    promptEn: 'Click the treasure hidden at coordinate (4, 3)!',
    promptBn: 'গ্রিডে (৪, ৩) স্থানাঙ্কে লুকানো রত্নটি খুঁজে ক্লিক করো!',
    hintEn: 'Move 4 steps right along X, then 3 steps up along Y.',
    hintBn: 'X-অক্ষ বরাবর ৪ ঘর ডানে এবং Y-অক্ষ বরাবর ৩ ঘর ওপরে যাও।',
  },
  {
    id: 'crd_2',
    targetX: 4,
    targetY: 4,
    promptEn: 'Find the Midpoint between (2, 2) and (6, 6)!',
    promptBn: '(২, ২) এবং (৬, ৬) বিন্দু দুটির ঠিক মধ্যবিন্দুতে ক্লিক করো!',
    hintEn: 'Average X = (2+6)/2, Average Y = (2+6)/2.',
    hintBn: 'X-এর গড় = (২+৬)/২ এবং Y-এর গড় = (২+৬)/২।',
  },
  {
    id: 'crd_3',
    targetX: 5,
    targetY: 1,
    promptEn: 'Reflect point (1, 1) across the vertical line x = 3!',
    promptBn: 'x = ৩ রেখার সাপেক্ষে (১, ১) বিন্দুটির প্রতিবিম্ব বিন্দুতে ক্লিক করো!',
    hintEn: 'Point (1, 1) is 2 units left of x = 3, so jump 2 units right of x = 3.',
    hintBn: '(১, ১) বিন্দুটি x = ৩ থেকে ২ ঘর বামে, তাই ২ ঘর ডানে (৫, ১) হবে।',
  },
];

export const CoordinateTreasureActivity: React.FC<ExtraModuleProps> = ({
  isBn,
  onSolve,
  onMiss,
}) => {
  const [idx, setIdx] = useState(0);
  const mission = COORD_MISSIONS[idx % COORD_MISSIONS.length];
  const [picked, setPicked] = useState<{ x: number; y: number } | null>(null);
  const [solvedId, setSolvedId] = useState<string | null>(null);

  const maxCoord = 6;
  const pad = 34;
  const size = 252;
  const step = (size - pad * 2) / maxCoord;

  const checkPoint = async (x: number, y: number) => {
    setPicked({ x, y });
    if (x === mission.targetX && y === mission.targetY) {
      if (solvedId !== mission.id) {
        setSolvedId(mission.id);
        await onSolve(25, 'Coordinate Treasure Hunt', 'স্থানাঙ্ক রত্ন অনুসন্ধান');
      }
    } else {
      onMiss(
        `আপনি (${fmtNum(x, true)}, ${fmtNum(y, true)}) বিন্দুতে ক্লিক করেছেন — আবার চেষ্টা করো!`,
        `You clicked (${x}, ${y}). Check the X and Y coordinates and try again!`
      );
    }
  };

  return (
    <div className="rounded-2xl border glass-panel-3d p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {isBn
              ? `স্থানাঙ্ক মিশন ${fmtNum((idx % COORD_MISSIONS.length) + 1, true)} / ${fmtNum(COORD_MISSIONS.length, true)}`
              : `Coordinate Mission ${(idx % COORD_MISSIONS.length) + 1} of ${COORD_MISSIONS.length}`}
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
          onClick={() => {
            setIdx((i) => (i + 1) % COORD_MISSIONS.length);
            setPicked(null);
            setSolvedId(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {isBn ? 'পরের মানচিত্র' : 'Next Map'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 rounded-2xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col items-center">
          <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-xs select-none">
            {/* Grid Lines */}
            {Array.from({ length: maxCoord + 1 }).map((_, k) => {
              const px = pad + k * step;
              const py = size - pad - k * step;
              return (
                <g key={k}>
                  <line
                    x1={px}
                    y1={pad}
                    x2={px}
                    y2={size - pad}
                    stroke={k === 0 ? '#38bdf8' : 'rgba(148,163,184,0.28)'}
                    strokeWidth={k === 0 ? 2.5 : 1}
                  />
                  <line
                    x1={pad}
                    y1={py}
                    x2={size - pad}
                    y2={py}
                    stroke={k === 0 ? '#38bdf8' : 'rgba(148,163,184,0.28)'}
                    strokeWidth={k === 0 ? 2.5 : 1}
                  />
                  <text x={px} y={size - pad + 16} textAnchor="middle" fill="#94a3b8" fontSize="10">
                    {fmtNum(k, isBn)}
                  </text>
                  <text x={pad - 14} y={py + 3} textAnchor="middle" fill="#94a3b8" fontSize="10">
                    {fmtNum(k, isBn)}
                  </text>
                </g>
              );
            })}

            {/* Clickable Intersections */}
            {Array.from({ length: maxCoord + 1 }).map((_, gx) =>
              Array.from({ length: maxCoord + 1 }).map((__, gy) => {
                const cx = pad + gx * step;
                const cy = size - pad - gy * step;
                const isPicked = picked?.x === gx && picked?.y === gy;
                const isHit = isPicked && gx === mission.targetX && gy === mission.targetY;
                return (
                  <g
                    key={`${gx}_${gy}`}
                    onClick={() => checkPoint(gx, gy)}
                    className="cursor-pointer"
                  >
                    <circle cx={cx} cy={cy} r={11} fill="transparent" />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isPicked ? 6.5 : 3.5}
                      fill={isHit ? '#10b981' : isPicked ? '#f43f5e' : '#38bdf8'}
                      opacity={isPicked ? 1 : 0.45}
                    />
                  </g>
                );
              })
            )}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl glass-tile-3d border space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isBn ? 'নির্বাচিত স্থানাঙ্ক' : 'Selected Coordinate'}
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
              {picked ? `(${fmtNum(picked.x, isBn)}, ${fmtNum(picked.y, isBn)})` : '(--, --)'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {isBn
                ? 'প্রথম সংখ্যা X-অক্ষ (ডানে) এবং দ্বিতীয় সংখ্যা Y-অক্ষ (ওপরে) নির্দেশ করে।'
                : 'First value moves right along X; second value moves up along Y.'}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-2 w-full">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              {isBn
                ? 'গ্রিডের যেকোনো বিন্দুতে ক্লিক করলেই তাৎক্ষণিক উত্তর যাচাই হবে।'
                : 'Tap any grid intersection dot to check your coordinate immediately.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export { Grid3X3, Compass };

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { toBnNum } from '../../i18n/translations';

export interface HeroMathGraphicsSliderProps {
  language: 'en' | 'bn';
  compact?: boolean;
  onExploreClick?: () => void;
}

interface MathSlide {
  id: string;
  titleEn: string;
  titleBn: string;
  formula: string;
  subtitleEn: string;
  subtitleBn: string;
  accentColor: string;
  renderSvg: () => React.ReactNode;
}

const SLIDES: MathSlide[] = [
  {
    id: 'golden_spiral',
    titleEn: 'Fibonacci & Golden Spiral',
    titleBn: 'ফিবোনাচ্চি ও সোনালি অনুপাত সর্পিল',
    formula: 'φ = (1 + √5) / 2 ≈ 1.618',
    subtitleEn: 'Logarithmic harmony built from nested squares 1, 1, 2, 3, 5, 8, 13',
    subtitleBn: '১, ১, ২, ৩, ৫, ৮, ১৩ বর্গের ভেতর দিয়ে বয়ে যাওয়া প্রকৃতির গাণিতিক সর্পিল',
    accentColor: 'from-amber-400 to-cyan-400',
    renderSvg: () => (
      <svg viewBox="0 0 420 260" className="w-full h-full select-none">
        <defs>
          <linearGradient id="fibGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        {/* Subtle coordinate grid */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`vx_${i}`} x1={i * 32} y1="0" x2={i * 32} y2="260" stroke="rgba(148,163,184,0.08)" />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`hz_${i}`} x1="0" y1={i * 32} x2="420" y2={i * 32} stroke="rgba(148,163,184,0.08)" />
        ))}
        {/* Nested Golden Rectangles */}
        <g transform="translate(55, 22)">
          <rect x="0" y="0" width="192" height="192" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="192" y="0" width="118" height="118" fill="rgba(168,85,247,0.1)" stroke="#a855f7" strokeWidth="1.5" />
          <rect x="237" y="118" width="73" height="73" fill="rgba(251,191,36,0.1)" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="192" y="146" width="45" height="45" fill="rgba(16,185,129,0.12)" stroke="#34d399" strokeWidth="1.5" />
          <rect x="192" y="118" width="28" height="28" fill="rgba(244,63,94,0.12)" stroke="#fb7185" strokeWidth="1.5" />
          {/* Smooth Fibonacci Quarter-Arc Spiral */}
          <path
            d="M 0 192 A 192 192 0 0 1 192 0 A 118 118 0 0 1 310 118 A 73 73 0 0 1 237 191 A 45 45 0 0 1 192 146 A 28 28 0 0 1 220 118"
            fill="none"
            stroke="url(#fibGrad)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="220" cy="134" r="5" fill="#fbbf24" />
          <text x="86" y="102" fill="#7dd3fc" fontSize="14" fontWeight="bold" textAnchor="middle">13²</text>
          <text x="251" y="64" fill="#d8b4fe" fontSize="13" fontWeight="bold" textAnchor="middle">8²</text>
          <text x="273" y="160" fill="#fde68a" fontSize="12" fontWeight="bold" textAnchor="middle">5²</text>
        </g>
      </svg>
    ),
  },
  {
    id: 'pythagoras_proof',
    titleEn: 'Pythagorean Theorem Visual',
    titleBn: 'পিথাগোরাসের উপপাদ্যের ভিজ্যুয়াল প্রমাণ',
    formula: 'a² + b² = c² · 3² + 4² = 5²',
    subtitleEn: 'Squares built on the two legs combine cleanly into the hypotenuse square',
    subtitleBn: 'সমকোণী ত্রিভুজের লম্ব ও ভূমির বর্গের সমষ্টি অতিভুজের বর্গের সমান',
    accentColor: 'from-emerald-400 to-sky-400',
    renderSvg: () => (
      <svg viewBox="0 0 420 260" className="w-full h-full select-none">
        {/* Square on vertical leg a = 3 (60px) */}
        <rect x="98" y="92" width="60" height="60" fill="rgba(16,185,129,0.25)" stroke="#34d399" strokeWidth="2" />
        {/* 3x3 grid lines */}
        <line x1="118" y1="92" x2="118" y2="152" stroke="rgba(52,211,153,0.45)" />
        <line x1="138" y1="92" x2="138" y2="152" stroke="rgba(52,211,153,0.45)" />
        <line x1="98" y1="112" x2="158" y2="112" stroke="rgba(52,211,153,0.45)" />
        <line x1="98" y1="132" x2="158" y2="132" stroke="rgba(52,211,153,0.45)" />

        {/* Square on horizontal leg b = 4 (80px) */}
        <rect x="158" y="152" width="80" height="80" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="2" />
        {[1, 2, 3].map((k) => (
          <g key={k}>
            <line x1={158 + k * 20} y1="152" x2={158 + k * 20} y2="232" stroke="rgba(56,189,248,0.4)" />
            <line x1="158" y1={152 + k * 20} x2="238" y2={152 + k * 20} stroke="rgba(56,189,248,0.4)" />
          </g>
        ))}

        {/* Square on hypotenuse c = 5 (rotated) */}
        <polygon
          points="158,92 238,152 298,72 218,12"
          fill="rgba(251,191,36,0.24)"
          stroke="#fbbf24"
          strokeWidth="2.5"
        />

        {/* Central Right Triangle */}
        <polygon points="158,92 158,152 238,152" fill="rgba(244,63,94,0.35)" stroke="#fb7185" strokeWidth="2.5" />
        <rect x="158" y="140" width="12" height="12" fill="none" stroke="#f8fafc" strokeWidth="1.5" />

        <text x="128" y="126" fill="#6ee7b7" fontSize="13" fontWeight="bold" textAnchor="middle">a²=9</text>
        <text x="198" y="196" fill="#7dd3fc" fontSize="13" fontWeight="bold" textAnchor="middle">b²=16</text>
        <text x="228" y="85" fill="#fde68a" fontSize="14" fontWeight="bold" textAnchor="middle">c²=25</text>
      </svg>
    ),
  },
  {
    id: 'platonic_solids',
    titleEn: '3D Polyhedra & Euler Formula',
    titleBn: 'ত্রিমাত্রিক ঘনবস্তু ও অয়লারের সূত্র',
    formula: 'V − E + F = 2',
    subtitleEn: 'Isometric cube, octahedron, and tetrahedron floating in spatial geometry',
    subtitleBn: 'বহুতলক জ্যামিতির শীর্ষবিন্দু, ধার ও তলের অবিচ্ছেদ্য গাণিতিক সম্পর্ক',
    accentColor: 'from-cyan-400 to-indigo-400',
    renderSvg: () => (
      <svg viewBox="0 0 420 260" className="w-full h-full select-none">
        {/* Isometric Cube (left) */}
        <g transform="translate(110, 125)">
          <polygon points="0,-52 45,-26 0,0 -45,-26" fill="rgba(56,189,248,0.38)" stroke="#7dd3fc" strokeWidth="2" />
          <polygon points="-45,-26 0,0 0,52 -45,26" fill="rgba(2,132,199,0.45)" stroke="#7dd3fc" strokeWidth="2" />
          <polygon points="0,0 45,-26 45,26 0,52" fill="rgba(99,102,241,0.45)" stroke="#a5b4fc" strokeWidth="2" />
          <circle cx="0" cy="-52" r="4" fill="#fff" />
          <circle cx="45" cy="-26" r="4" fill="#fff" />
          <circle cx="-45" cy="-26" r="4" fill="#fff" />
          <circle cx="0" cy="0" r="4" fill="#38bdf8" />
        </g>

        {/* Octahedron (right) */}
        <g transform="translate(295, 125)">
          <polygon points="0,-64 -52,0 0,14" fill="rgba(168,85,247,0.32)" stroke="#c084fc" strokeWidth="2" />
          <polygon points="0,-64 52,0 0,14" fill="rgba(236,72,153,0.28)" stroke="#f472b6" strokeWidth="2" />
          <polygon points="0,64 -52,0 0,14" fill="rgba(99,102,241,0.35)" stroke="#818cf8" strokeWidth="2" />
          <polygon points="0,64 52,0 0,14" fill="rgba(16,185,129,0.28)" stroke="#34d399" strokeWidth="2" />
          <line x1="-52" y1="0" x2="52" y2="0" stroke="rgba(255,255,255,0.3)" strokeDasharray="4 4" />
          <circle cx="0" cy="-64" r="4" fill="#fde047" />
          <circle cx="0" cy="64" r="4" fill="#fde047" />
          <circle cx="-52" cy="0" r="4" fill="#34d399" />
          <circle cx="52" cy="0" r="4" fill="#34d399" />
        </g>

        <text x="110" y="214" fill="#93c5fd" fontSize="11.5" fontWeight="bold" textAnchor="middle">
          Cube: V=8, E=12, F=6
        </text>
        <text x="295" y="214" fill="#e9d5ff" fontSize="11.5" fontWeight="bold" textAnchor="middle">
          Octahedron: V=6, E=12, F=8
        </text>
      </svg>
    ),
  },
  {
    id: 'sine_cosine_waves',
    titleEn: 'Unit Circle & Harmonic Waves',
    titleBn: 'একক বৃত্ত ও সাইন-কোসাইন তরঙ্গ',
    formula: 'sin²θ + cos²θ = 1',
    subtitleEn: 'Circular rotation projected cleanly into smooth periodic wave motion',
    subtitleBn: 'বৃত্তাকার ঘূর্ণন থেকে সৃষ্ট ছন্দময় ত্রিকোণমিতিক তরঙ্গের সম্পর্ক',
    accentColor: 'from-cyan-400 to-fuchsia-400',
    renderSvg: () => {
      const ptsSin = Array.from({ length: 60 }, (_, i) => {
        const x = 158 + i * 4;
        const y = 128 - Math.sin((i / 59) * Math.PI * 3.2) * 58;
        return `${x},${y}`;
      }).join(' ');
      const ptsCos = Array.from({ length: 60 }, (_, i) => {
        const x = 158 + i * 4;
        const y = 128 - Math.cos((i / 59) * Math.PI * 3.2) * 58;
        return `${x},${y}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          <line x1="20" y1="128" x2="405" y2="128" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
          <line x1="82" y1="36" x2="82" y2="220" stroke="rgba(148,163,184,0.35)" strokeWidth="1.5" />
          <circle cx="82" cy="128" r="58" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" strokeWidth="2" />
          {/* Radius at 45 deg */}
          <line x1="82" y1="128" x2="123" y2="87" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="123" y1="87" x2="158" y2="87" stroke="rgba(251,191,36,0.5)" strokeDasharray="4 3" />
          <circle cx="123" cy="87" r="5" fill="#fbbf24" />
          <polyline points={ptsSin} fill="none" stroke="#22d3ee" strokeWidth="3.5" strokeLinecap="round" />
          <polyline points={ptsCos} fill="none" stroke="#e879f9" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="290" y="52" fill="#22d3ee" fontSize="12" fontWeight="bold">y = sin(θ)</text>
          <text x="290" y="212" fill="#e879f9" fontSize="12" fontWeight="bold">y = cos(θ)</text>
        </svg>
      );
    },
  },
  {
    id: 'pascals_triangle',
    titleEn: "Pascal's Binomial Triangle",
    titleBn: 'প্যাসকেলের ত্রিভুজ ও দ্বিপদী ধারা',
    formula: 'C(n, k) = C(n−1, k−1) + C(n−1, k)',
    subtitleEn: 'Every node equals the sum of the two glowing nodes right above it',
    subtitleBn: 'প্রতিটি সংখ্যা তার ঠিক ওপরের দুটি সংখ্যার যোগফল থেকে জন্ম নেয়',
    accentColor: 'from-violet-400 to-amber-400',
    renderSvg: () => {
      const rows = [
        [1],
        [1, 1],
        [1, 2, 1],
        [1, 3, 3, 1],
        [1, 4, 6, 4, 1],
        [1, 5, 10, 10, 5, 1],
      ];
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          {rows.map((row, r) =>
            row.map((val, c) => {
              const cx = 210 + (c - (row.length - 1) / 2) * 46;
              const cy = 36 + r * 36;
              const isOdd = val % 2 === 1;
              return (
                <g key={`${r}_${c}`}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r="15"
                    fill={isOdd ? 'rgba(139,92,246,0.35)' : 'rgba(16,185,129,0.3)'}
                    stroke={isOdd ? '#a78bfa' : '#34d399'}
                    strokeWidth="2"
                  />
                  <text x={cx} y={cy + 4} textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="bold">
                    {val}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      );
    },
  },
  {
    id: 'polar_rose',
    titleEn: 'Polar Rose Symmetry Curve',
    titleBn: 'পোলার গোলাপ ও প্রতিসাম্য বক্ররেখা',
    formula: 'r = a · cos(4θ)',
    subtitleEn: '8 harmonic petals plotted across concentric polar rings and degree axes',
    subtitleBn: 'পোলার স্থানাঙ্কে কোসাইন ফাংশন থেকে তৈরি নিখুঁত ৮-পাপড়ির ফুল',
    accentColor: 'from-pink-400 to-rose-400',
    renderSvg: () => {
      const points = Array.from({ length: 181 }, (_, i) => {
        const theta = (i * 2 * Math.PI) / 180;
        const rad = 92 * Math.cos(4 * theta);
        const x = 210 + rad * Math.cos(theta);
        const y = 130 + rad * Math.sin(theta);
        return `${x},${y}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          {[32, 64, 96].map((r) => (
            <circle key={r} cx="210" cy="130" r={r} fill="none" stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
          ))}
          <line x1="90" y1="130" x2="330" y2="130" stroke="rgba(148,163,184,0.28)" />
          <line x1="210" y1="18" x2="210" y2="242" stroke="rgba(148,163,184,0.28)" />
          <polygon points={points} fill="rgba(244,63,94,0.22)" stroke="#fb7185" strokeWidth="2.5" />
          <circle cx="210" cy="130" r="5" fill="#fde047" />
        </svg>
      );
    },
  },
  {
    id: 'parabola_calculus',
    titleEn: 'Quadratic Parabola & Area',
    titleBn: 'দ্বিঘাত পরাবৃত্ত ও ক্ষেত্রফল বিশ্লেষণ',
    formula: 'f(x) = x² · ∫₀² x² dx = 8/3',
    subtitleEn: 'Symmetric curve, tangent slope, and Riemann integration rectangles',
    subtitleBn: 'কার্তেসীয় তলে পরাবৃত্তের প্রতিসাম্য, স্পর্শক ও বক্ররেখার নিচের ক্ষেত্রফল',
    accentColor: 'from-sky-400 to-emerald-400',
    renderSvg: () => {
      const pts = Array.from({ length: 41 }, (_, i) => {
        const xVal = (i - 20) / 8; // -2.5 .. +2.5
        const px = 210 + xVal * 58;
        const py = 205 - xVal * xVal * 26;
        return `${px},${py}`;
      }).join(' ');
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          <line x1="40" y1="205" x2="380" y2="205" stroke="#64748b" strokeWidth="2" />
          <line x1="210" y1="24" x2="210" y2="235" stroke="#64748b" strokeWidth="2" />
          {/* Riemann bars */}
          {[0.4, 0.8, 1.2, 1.6].map((xv, idx) => {
            const h = xv * xv * 26;
            return (
              <rect
                key={idx}
                x={210 + xv * 58 - 18}
                y={205 - h}
                width="20"
                height={h}
                fill="rgba(16,185,129,0.25)"
                stroke="#34d399"
              />
            );
          })}
          <polyline points={pts} fill="none" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" />
          {/* Tangent Line at x = 1.2 */}
          <line x1="215" y1="220" x2="345" y2="75" stroke="#fbbf24" strokeWidth="2" strokeDasharray="5 3" />
          <circle cx="280" cy="148" r="5.5" fill="#fbbf24" />
        </svg>
      );
    },
  },
  {
    id: 'graph_network',
    titleEn: 'Euler Graph Network K₅',
    titleBn: 'গ্রাফ তত্ত্ব ও নেটওয়ার্ক টপোলজি',
    formula: 'K₅ · 5 Vertices · 10 Edges',
    subtitleEn: 'Every vertex connects directly to every other node in balanced symmetry',
    subtitleBn: 'গ্রাফ তত্ত্বে ৫টি শীর্ষবিন্দু ও ১০টি ধারের সম্পূর্ণ প্রতিসম নেটওয়ার্ক',
    accentColor: 'from-cyan-400 to-purple-400',
    renderSvg: () => {
      const verts = Array.from({ length: 5 }, (_, i) => {
        const ang = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        return { x: 210 + 92 * Math.cos(ang), y: 135 + 92 * Math.sin(ang) };
      });
      const edges: [number, number][] = [];
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) edges.push([i, j]);
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          <circle cx="210" cy="135" r="92" fill="none" stroke="rgba(148,163,184,0.18)" />
          {edges.map(([i, j], idx) => (
            <line
              key={idx}
              x1={verts[i].x}
              y1={verts[i].y}
              x2={verts[j].x}
              y2={verts[j].y}
              stroke={Math.abs(i - j) === 1 || Math.abs(i - j) === 4 ? '#38bdf8' : '#c084fc'}
              strokeWidth="2.2"
              opacity="0.85"
            />
          ))}
          {verts.map((v, idx) => (
            <g key={idx}>
              <circle cx={v.x} cy={v.y} r="12" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.5" />
              <text x={v.x} y={v.y + 4} textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">
                V{idx + 1}
              </text>
            </g>
          ))}
        </svg>
      );
    },
  },
  {
    id: 'sierpinski_fractal',
    titleEn: 'Sierpinski Fractal Triangle',
    titleBn: 'সিয়ারপিনস্কি ফ্র্যাক্টাল ত্রিভুজ',
    formula: 'D = ln(3) / ln(2) ≈ 1.585',
    subtitleEn: 'Self-similar recursive triangles repeating cleanly at deeper scales',
    subtitleBn: 'অসীম স্ব-সদৃশ জ্যামিতিক প্যাটার্ন যা প্রতিটি স্তরে ৩টি ক্ষুদ্র ত্রিভুজ গড়ে',
    accentColor: 'from-fuchsia-400 to-cyan-400',
    renderSvg: () => {
      const renderTris = (x: number, y: number, s: number, depth: number): React.ReactNode[] => {
        const h = (Math.sqrt(3) / 2) * s;
        if (depth === 0) {
          return [
            <polygon
              key={`${x}_${y}_${s}`}
              points={`${x},${y} ${x - s / 2},${y + h} ${x + s / 2},${y + h}`}
              fill="rgba(56,189,248,0.28)"
              stroke="#e879f9"
              strokeWidth="1.2"
            />,
          ];
        }
        return [
          ...renderTris(x, y, s / 2, depth - 1),
          ...renderTris(x - s / 4, y + h / 2, s / 2, depth - 1),
          ...renderTris(x + s / 4, y + h / 2, s / 2, depth - 1),
        ];
      };
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          {renderTris(210, 26, 224, 3)}
        </svg>
      );
    },
  },
  {
    id: 'bell_curve_stats',
    titleEn: 'Gaussian Normal Distribution',
    titleBn: 'সম্ভাব্যতা ও নরমাল বণ্টন বক্ররেখা',
    formula: '68% · 95% · 99.7% Rule',
    subtitleEn: 'Probability density bell curve paired with live frequency distribution bars',
    subtitleBn: 'তথ্য-উপাত্ত ও সম্ভাব্যতা বিজ্ঞানের বিখ্যাত ঘণ্টা-আকৃতির বক্ররেখা',
    accentColor: 'from-emerald-400 to-amber-400',
    renderSvg: () => {
      const bellPts = Array.from({ length: 61 }, (_, i) => {
        const z = (i - 30) / 10; // -3 .. 3
        const px = 210 + z * 54;
        const py = 205 - Math.exp(-0.5 * z * z) * 148;
        return `${px},${py}`;
      }).join(' ');
      const bars = [-2.2, -1.5, -0.8, -0.1, 0.6, 1.3, 2.0];
      return (
        <svg viewBox="0 0 420 260" className="w-full h-full select-none">
          <line x1="36" y1="205" x2="384" y2="205" stroke="#64748b" strokeWidth="2" />
          {bars.map((z, i) => {
            const h = Math.exp(-0.5 * z * z) * 140;
            return (
              <rect
                key={i}
                x={210 + z * 54 - 14}
                y={205 - h}
                width="28"
                height={h}
                rx="4"
                fill="rgba(56,189,248,0.24)"
                stroke="#38bdf8"
              />
            );
          })}
          <polyline points={bellPts} fill="none" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="210" y1="45" x2="210" y2="205" stroke="#34d399" strokeDasharray="4 4" strokeWidth="2" />
          <text x="210" y="226" textAnchor="middle" fill="#6ee7b7" fontSize="12" fontWeight="bold">
            μ (Mean)
          </text>
        </svg>
      );
    },
  },
];

export const HeroMathGraphicsSlider: React.FC<HeroMathGraphicsSliderProps> = ({
  language,
  compact = false,
  onExploreClick,
}) => {
  const isBn = language === 'bn';
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = SLIDES[index];
  const fmt = (n: number) => (isBn ? toBnNum(n, 'bn') : String(n));

  const prevSlide = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative rounded-2xl overflow-hidden border border-cyan-500/30 bg-[#080F21] text-white shadow-[0_24px_60px_-20px_rgba(14,165,233,0.35)] flex flex-col justify-between ${
        compact ? 'min-h-[290px]' : 'h-full min-h-[360px]'
      }`}
    >
      {/* Top Bar: Counter + Formula + Play/Pause */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-3.5 pb-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono font-bold tabular-nums text-cyan-300">
            {fmt(index + 1)} / {fmt(SLIDES.length)}
          </span>
          <span className="text-slate-600">·</span>
          <span className="text-xs font-mono text-amber-300 truncate">{current.formula}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onExploreClick && (
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-[11px] font-semibold text-cyan-200 transition-colors"
            >
              <Sparkles className="w-3 h-3" />
              {isBn ? 'প্লেগ্রাউন্ড' : 'Explore'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? (isBn ? 'চালান' : 'Play slider') : isBn ? 'থামান' : 'Pause slider'}
            className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition-colors"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Animated Vector Canvas */}
      <div className={`relative flex-1 flex items-center justify-center px-3 ${compact ? 'h-48' : 'min-h-[235px]'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.28 }}
            className="w-full h-full flex items-center justify-center"
          >
            {current.renderSvg()}
          </motion.div>
        </AnimatePresence>

        {/* Left / Right Nav Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label={isBn ? 'আগের গ্রাফিক' : 'Previous math graphic'}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-cyan-600/80 border border-white/15 flex items-center justify-center text-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label={isBn ? 'পরের গ্রাফিক' : 'Next math graphic'}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-900/75 hover:bg-cyan-600/80 border border-white/15 flex items-center justify-center text-white transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Caption & 10-Slide Progress Selector */}
      <div className="relative z-10 px-4 py-3.5 bg-gradient-to-t from-black/85 via-slate-950/75 to-transparent space-y-2.5">
        <div>
          <h3 className={`text-sm sm:text-base font-bold bg-gradient-to-r ${current.accentColor} bg-clip-text text-transparent`}>
            {isBn ? current.titleBn : current.titleEn}
          </h3>
          <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
            {isBn ? current.subtitleBn : current.subtitleEn}
          </p>
        </div>

        {/* 10 Clickable Slide Bars */}
        <div className="grid grid-cols-10 gap-1.5" role="tablist" aria-label="Math graphics slides">
          {SLIDES.map((s, i) => {
            const active = i === index;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${isBn ? s.titleBn : s.titleEn}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  active ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.85)]' : 'bg-white/20 hover:bg-white/40'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

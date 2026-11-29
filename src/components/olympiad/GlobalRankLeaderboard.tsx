import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Crown,
  Flame,
  Globe2,
  Lock,
  Medal,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import {
  Language,
  OlympiadDivisionCode,
  OlympiadLeaderboardEntry,
} from '../../types/mathmind';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNum(val: number | string): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export interface RankDeltaInfo {
  rankChange: number;
  xpGain: number;
  timestamp: number;
}

export interface UserOlympiadStats {
  solvedCount: number;
  totalAttempts: number;
  bestReasoningScore: number;
  avgReasoningScore: number;
  totalOlympiadXp: number;
  streak: number;
  lastCategory?: string;
}

interface GlobalRankLeaderboardProps {
  language: Language;
  entries: OlympiadLeaderboardEntry[];
  loading: boolean;
  errorMessage: string | null;
  recentDeltas: Record<string, RankDeltaInfo>;
  currentUserId?: string;
  isGuest: boolean;
  emailVerified: boolean;
  userDisplayName: string;
  userGrade: string;
  userDivision: OlympiadDivisionCode;
  userDivisionLabel: string;
  userStats: UserOlympiadStats;
  compact?: boolean;
  onExpandFull?: () => void;
  onSwitchToArena?: () => void;
  onSyncNow?: () => Promise<void>;
  syncing?: boolean;
}

type SortMetric = 'xp' | 'solved' | 'proof';
type ScopeMode = 'all' | 'division';

const DIVISION_LABELS: Record<OlympiadDivisionCode, { en: string; bn: string }> = {
  g0_2: { en: 'Pre–Gr 2', bn: 'প্রি–২য়' },
  g3_5: { en: 'Gr 3–5', bn: '৩য়–৫ম' },
  g6_8: { en: 'Gr 6–8', bn: '৬ষ্ঠ–৮ম' },
  g9_10: { en: 'Gr 9–10', bn: '৯ম–১০ম' },
  g11_12: { en: 'Gr 11–12', bn: '১১শ–১২শ' },
};

function getTimestampMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'object') {
    const obj = value as { toMillis?: () => number; seconds?: number };
    if (typeof obj.toMillis === 'function') return obj.toMillis();
    if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  }
  return 0;
}

function formatRelativeTime(value: unknown, language: Language): string {
  const ms = getTimestampMillis(value);
  if (!ms) return language === 'bn' ? 'এইমাত্র' : 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 45) return language === 'bn' ? 'এইমাত্র' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return language === 'bn' ? `${toBnNum(diffMin)} মি. আগে` : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return language === 'bn' ? `${toBnNum(diffHr)} ঘ. আগে` : `${diffHr}h ago`;
  }
  const diffDays = Math.floor(diffHr / 24);
  return language === 'bn' ? `${toBnNum(diffDays)} দি. আগে` : `${diffDays}d ago`;
}

function getInitials(name: string): string {
  const parts = (name || 'MM').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export const GlobalRankLeaderboard: React.FC<GlobalRankLeaderboardProps> = ({
  language,
  entries,
  loading,
  errorMessage,
  recentDeltas,
  currentUserId,
  isGuest,
  emailVerified,
  userDisplayName,
  userGrade,
  userDivision,
  userDivisionLabel,
  userStats,
  compact = false,
  onExpandFull,
  onSwitchToArena,
  onSyncNow,
  syncing = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [scope, setScope] = useState<ScopeMode>('all');
  const [metric, setMetric] = useState<SortMetric>('xp');
  const [searchTerm, setSearchTerm] = useState('');

  const canUseLiveBoard = Boolean(currentUserId && !isGuest && emailVerified);

  const mergedEntries = useMemo(() => {
    const list = [...entries];
    if (canUseLiveBoard && currentUserId && userStats.totalAttempts > 0) {
      const idx = list.findIndex((e) => e.userId === currentUserId);
      const localOverlay: OlympiadLeaderboardEntry = {
        userId: currentUserId,
        displayName: userDisplayName || 'MathMind Scholar',
        grade: userGrade || 'General',
        division: userDivision,
        solvedCount: userStats.solvedCount,
        totalAttempts: userStats.totalAttempts,
        bestReasoningScore: userStats.bestReasoningScore,
        avgReasoningScore: userStats.avgReasoningScore,
        totalOlympiadXp: userStats.totalOlympiadXp,
        streak: userStats.streak,
        lastCategory: userStats.lastCategory,
        updatedAt: idx >= 0 ? list[idx].updatedAt : Date.now(),
      };
      if (idx >= 0) {
        // Keep whichever snapshot has equal or fresher XP
        if ((localOverlay.totalOlympiadXp || 0) >= (list[idx].totalOlympiadXp || 0)) {
          list[idx] = localOverlay;
        }
      } else {
        list.push(localOverlay);
      }
    }
    return list;
  }, [
    entries,
    canUseLiveBoard,
    currentUserId,
    userDisplayName,
    userGrade,
    userDivision,
    userStats,
  ]);

  const rankedEntries = useMemo(() => {
    const filteredByScope =
      scope === 'division'
        ? mergedEntries.filter((e) => e.division === userDivision)
        : mergedEntries;

    const sorted = [...filteredByScope].sort((a, b) => {
      if (metric === 'solved') {
        if ((b.solvedCount || 0) !== (a.solvedCount || 0)) {
          return (b.solvedCount || 0) - (a.solvedCount || 0);
        }
        return (b.totalOlympiadXp || 0) - (a.totalOlympiadXp || 0);
      }
      if (metric === 'proof') {
        if ((b.bestReasoningScore || 0) !== (a.bestReasoningScore || 0)) {
          return (b.bestReasoningScore || 0) - (a.bestReasoningScore || 0);
        }
        if ((b.avgReasoningScore || 0) !== (a.avgReasoningScore || 0)) {
          return (b.avgReasoningScore || 0) - (a.avgReasoningScore || 0);
        }
        return (b.totalOlympiadXp || 0) - (a.totalOlympiadXp || 0);
      }
      if ((b.totalOlympiadXp || 0) !== (a.totalOlympiadXp || 0)) {
        return (b.totalOlympiadXp || 0) - (a.totalOlympiadXp || 0);
      }
      if ((b.solvedCount || 0) !== (a.solvedCount || 0)) {
        return (b.solvedCount || 0) - (a.solvedCount || 0);
      }
      return (b.bestReasoningScore || 0) - (a.bestReasoningScore || 0);
    });

    return sorted.map((entry, idx) => ({
      entry,
      rank: idx + 1,
    }));
  }, [mergedEntries, scope, metric, userDivision]);

  const visibleRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rankedEntries;
    return rankedEntries.filter(
      ({ entry }) =>
        entry.displayName.toLowerCase().includes(q) ||
        entry.grade.toLowerCase().includes(q) ||
        (entry.lastCategory || '').toLowerCase().includes(q)
    );
  }, [rankedEntries, searchTerm]);

  const userStanding = useMemo(() => {
    if (!currentUserId) return null;
    return rankedEntries.find(({ entry }) => entry.userId === currentUserId) || null;
  }, [rankedEntries, currentUserId]);

  const nextRankTarget = useMemo(() => {
    if (!userStanding || userStanding.rank <= 1) return null;
    const above = rankedEntries[userStanding.rank - 2];
    if (!above) return null;
    const xpGap = Math.max(
      1,
      (above.entry.totalOlympiadXp || 0) - (userStanding.entry.totalOlympiadXp || 0) + 1
    );
    return {
      rank: above.rank,
      name: above.entry.displayName,
      xpGap,
      targetXp: above.entry.totalOlympiadXp,
    };
  }, [rankedEntries, userStanding]);

  const formatNum = (n: number) => (language === 'bn' ? toBnNum(n) : n.toLocaleString());

  // Compact Live Strip inside Arena View
  if (compact) {
    const topThree = rankedEntries.slice(0, 3);
    return (
      <div className="rounded-2xl border glass-panel-3d p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
              <Globe2 className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  {language === 'bn' ? 'গ্লোবাল অলিম্পিয়াড র‍্যাংক' : 'Global Olympiad Rank'}
                </h3>
                {canUseLiveBoard && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <span
                      className={`w-1.5 h-1.5 rounded-full bg-emerald-500 ${
                        prefersReducedMotion ? '' : 'animate-pulse'
                      }`}
                    />
                    {language === 'bn' ? 'লাইভ' : 'LIVE'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {canUseLiveBoard
                  ? language === 'bn'
                    ? `${formatNum(rankedEntries.length)} জন প্রতিযোগী · সমাধান জমা দিলেই র‍্যাংক রিয়েল-টাইম আপডেট হয়`
                    : `${formatNum(rankedEntries.length)} live competitors · standings update automatically on every submission`
                  : language === 'bn'
                  ? 'গ্লোবাল র‍্যাংকিংয়ে যোগ দিতে গুগল দিয়ে সাইন ইন করুন (বর্তমান সেশন সংরক্ষিত আছে)'
                  : 'Sign in with Google to sync live Global Rank standings across all learners'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {userStanding && (
              <div className="px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-xs font-mono font-bold text-cyan-700 dark:text-cyan-300 tabular-nums">
                {language === 'bn'
                  ? `আপনার র‍্যাংক #${toBnNum(userStanding.rank)}`
                  : `Your Rank #${userStanding.rank}`}
              </div>
            )}
            {onExpandFull && (
              <button
                type="button"
                onClick={onExpandFull}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-white text-xs font-semibold glass-btn-amber whitespace-nowrap"
              >
                <Trophy className="w-3.5 h-3.5" />
                {language === 'bn' ? 'পূর্ণ গ্লোবাল র‍্যাংক' : 'Full Leaderboard'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {canUseLiveBoard && topThree.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {topThree.map(({ entry, rank }) => {
              const isMe = entry.userId === currentUserId;
              const delta = recentDeltas[entry.userId];
              return (
                <div
                  key={entry.userId}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    isMe
                      ? 'border-cyan-500/60 bg-cyan-500/10'
                      : rank === 1
                      ? 'border-amber-500/40 bg-amber-500/5'
                      : 'border-slate-200 dark:border-slate-800 glass-tile-3d'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                        rank === 1
                          ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40'
                          : rank === 2
                          ? 'bg-slate-400/20 text-slate-600 dark:text-slate-300 border border-slate-400/40'
                          : 'bg-orange-500/20 text-orange-500 border border-orange-500/40'
                      }`}
                    >
                      #{language === 'bn' ? toBnNum(rank) : rank}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{entry.displayName}</span>
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 text-[10px] font-semibold">
                            {language === 'bn' ? 'আপনি' : 'YOU'}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {DIVISION_LABELS[entry.division]?.[language] || entry.grade} ·{' '}
                        {language === 'bn'
                          ? `${toBnNum(entry.solvedCount)}টি সমাধান`
                          : `${entry.solvedCount} solved`}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      {formatNum(entry.totalOlympiadXp)} XP
                    </div>
                    {delta && delta.xpGain > 0 ? (
                      <div className="text-[10px] font-semibold text-emerald-500">
                        +{formatNum(delta.xpGain)} XP
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {language === 'bn'
                          ? `যুক্তি ${toBnNum(entry.bestReasoningScore)}`
                          : `Proof ${entry.bestReasoningScore}`}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {canUseLiveBoard
                ? loading
                  ? language === 'bn'
                    ? 'লাইভ গ্লোবাল র‍্যাংক লোড হচ্ছে...'
                    : 'Connecting to live Global Rank standings...'
                  : language === 'bn'
                  ? 'এখনো কোনো স্কোর প্রকাশিত হয়নি — প্রথম চ্যালেঞ্জ সমাধান করে গ্লোবাল র‍্যাংকে ১ম হোন!'
                  : 'Be the first scholar on the live Global Rank board by solving a challenge!'
                : language === 'bn'
                ? `আপনার লোকাল স্কোর: ${toBnNum(userStats.totalOlympiadXp)} XP · ${toBnNum(
                    userStats.solvedCount
                  )}টি সমাধান · সেরা যুক্তি ${toBnNum(userStats.bestReasoningScore)}/১০০`
                : `Your local session: ${userStats.totalOlympiadXp} XP · ${userStats.solvedCount} solved · Best proof ${userStats.bestReasoningScore}/100`}
            </div>
            {canUseLiveBoard && onSyncNow && userStats.totalAttempts > 0 && (
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {language === 'bn' ? 'আমার স্কোর প্রকাশ করুন' : 'Publish My Score'}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // Full Global Rank Leaderboard View
  const podiumTop3 = visibleRows.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header + Live Controls */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl border glass-panel-3d p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                  {language === 'bn'
                    ? 'গ্লোবাল অলিম্পিয়াড র‍্যাংকিং ও লাইভ লিডারবোর্ড'
                    : 'Global Olympiad Rank & Live Standings'}
                </h2>
                {canUseLiveBoard ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <span
                      className={`w-2 h-2 rounded-full bg-emerald-500 ${
                        prefersReducedMotion ? '' : 'animate-pulse'
                      }`}
                    />
                    {language === 'bn' ? 'রিয়েল-টাইম লাইভ' : 'REAL-TIME LIVE'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    <Lock className="w-3 h-3" />
                    {language === 'bn' ? 'অতিথি প্রিভিউ' : 'LOCAL SESSION'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {language === 'bn'
                  ? 'সব ডিভিশনের শীর্ষ গণিতবিদদের সাথে সরাসরি প্রতিযোগিতা করুন — প্রতিটি সঠিক সমাধান ও যুক্তির মান তাৎক্ষণিকভাবে র‍্যাংকে যুক্ত হয়।'
                  : 'Compete live with top Olympiad scholars — every verified solution, proof score, and streak updates standings in real time.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canUseLiveBoard && onSyncNow && (
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {syncing
                  ? language === 'bn'
                    ? 'সিঙ্ক হচ্ছে...'
                    : 'Syncing...'
                  : language === 'bn'
                  ? 'আমার র‍্যাংক সিঙ্ক করুন'
                  : 'Sync My Standing'}
              </button>
            )}

            {onSwitchToArena && (
              <button
                type="button"
                onClick={onSwitchToArena}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold glass-btn-3d"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {language === 'bn' ? 'সমস্যা সমাধানে ফিরুন' : 'Back to Challenges'}
              </button>
            )}
          </div>
        </div>

        {/* Your Live Standing Card */}
        <div className="p-4 sm:p-5 rounded-xl border border-cyan-500/35 bg-cyan-500/5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex flex-col items-center justify-center shrink-0 font-mono">
              <span className="text-[10px] text-cyan-600 dark:text-cyan-300 uppercase">
                {language === 'bn' ? 'র‍্যাংক' : 'Rank'}
              </span>
              <span className="text-lg font-extrabold text-cyan-700 dark:text-cyan-200 tabular-nums leading-none">
                {userStanding
                  ? `#${language === 'bn' ? toBnNum(userStanding.rank) : userStanding.rank}`
                  : '—'}
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {userDisplayName}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                {userDivisionLabel} · {userGrade}
              </div>
              {nextRankTarget ? (
                <div className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium mt-0.5 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 shrink-0" />
                  <span>
                    {language === 'bn'
                      ? `#${toBnNum(nextRankTarget.rank)} (${nextRankTarget.name}) অতিক্রম করতে আরও ${toBnNum(
                          nextRankTarget.xpGap
                        )} XP প্রয়োজন`
                      : `+${nextRankTarget.xpGap} XP to overtake #${nextRankTarget.rank} (${nextRankTarget.name})`}
                  </span>
                </div>
              ) : userStanding && userStanding.rank === 1 ? (
                <div className="text-[11px] text-amber-500 font-semibold mt-0.5 flex items-center gap-1">
                  <Crown className="w-3 h-3 shrink-0" />
                  <span>
                    {language === 'bn'
                      ? 'আপনি এখন গ্লোবাল শীর্ষস্থানে আছেন!'
                      : 'You hold the #1 Global Standing!'}
                  </span>
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {language === 'bn'
                    ? 'প্রথম অলিম্পিয়াড সমাধান জমা দিলেই গ্লোবাল র‍্যাংকে স্থান পাবেন।'
                    : 'Submit your first Olympiad solution to claim a live global rank.'}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono tabular-nums">
            <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {language === 'bn' ? 'অলিম্পিয়াড XP' : 'Olympiad XP'}
              </div>
              <div className="text-base font-bold text-amber-600 dark:text-amber-400">
                {formatNum(userStats.totalOlympiadXp)}
              </div>
            </div>
            <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {language === 'bn' ? 'সমাধানকৃত' : 'Solved'}
              </div>
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                {formatNum(userStats.solvedCount)}
              </div>
            </div>
            <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {language === 'bn' ? 'সেরা যুক্তি' : 'Best Proof'}
              </div>
              <div className="text-base font-bold text-cyan-600 dark:text-cyan-400">
                {language === 'bn'
                  ? `${toBnNum(userStats.bestReasoningScore)}/১০০`
                  : `${userStats.bestReasoningScore}/100`}
              </div>
            </div>
            <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                {language === 'bn' ? 'দৈনিক স্ট্রিক' : 'Streak'}
              </div>
              <div className="text-base font-bold text-orange-500 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                {formatNum(userStats.streak)}
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Metric Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                scope === 'all'
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {language === 'bn'
                ? `সকল ডিভিশন (${toBnNum(mergedEntries.length)})`
                : `All Divisions (${mergedEntries.length})`}
            </button>
            <button
              type="button"
              onClick={() => setScope('division')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                scope === 'division'
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {language === 'bn'
                ? `আমার ডিভিশন (${DIVISION_LABELS[userDivision].bn})`
                : `My Division (${DIVISION_LABELS[userDivision].en})`}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
              {(
                [
                  { id: 'xp', en: 'Olympiad XP', bn: 'অলিম্পিয়াড XP' },
                  { id: 'solved', en: 'Solved', bn: 'সমাধান' },
                  { id: 'proof', en: 'Proof Score', bn: 'যুক্তি স্কোর' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMetric(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                    metric === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {language === 'bn' ? tab.bn : tab.en}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={
                  language === 'bn' ? 'শিক্ষার্থী খুঁজুন...' : 'Search scholar...'
                }
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1425] text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500 w-44"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Guest / Unverified Notice */}
      {!canUseLiveBoard && (
        <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-amber-500 shrink-0" />
            <p className="text-xs text-slate-700 dark:text-slate-200">
              {language === 'bn'
                ? 'অতিথি মোডে আপনার ফলাফল কেবল এই ডিভাইসে সংরক্ষিত থাকে। বিশ্বের অন্যান্য শিক্ষার্থীদের সাথে লাইভ গ্লোবাল র‍্যাংকে প্রতিযোগিতা করতে গুগল অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                : 'In Guest Mode, your Olympiad progress stays local to this browser. Sign in with a verified Google account to view and compete on the real-time Global Rank leaderboard.'}
            </p>
          </div>
        </div>
      )}

      {errorMessage && canUseLiveBoard && (
        <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300">
          {language === 'bn'
            ? 'লাইভ গ্লোবাল র‍্যাংকিং সংযোগে সাময়িক সমস্যা হয়েছে। পুনরায় চেষ্টা করা হচ্ছে...'
            : 'Live Global Rank connection encountered an issue. Please verify your network or sign-in status.'}
        </div>
      )}

      {/* Top 3 Podium */}
      {canUseLiveBoard && podiumTop3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {podiumTop3.map(({ entry, rank }) => {
            const isMe = entry.userId === currentUserId;
            const orderClass =
              rank === 1
                ? 'md:order-2 md:-translate-y-2 border-amber-400/60 bg-gradient-to-b from-amber-500/15 to-amber-500/5'
                : rank === 2
                ? 'md:order-1 border-slate-400/50 bg-gradient-to-b from-slate-400/15 to-slate-400/5'
                : 'md:order-3 border-orange-500/45 bg-gradient-to-b from-orange-500/15 to-orange-500/5';
            const RankIcon = rank === 1 ? Crown : rank === 2 ? Medal : Award;
            const iconColor =
              rank === 1
                ? 'text-amber-500'
                : rank === 2
                ? 'text-slate-500 dark:text-slate-300'
                : 'text-orange-500';
            const delta = recentDeltas[entry.userId];

            return (
              <motion.div
                key={entry.userId}
                layout={!prefersReducedMotion}
                className={`p-5 rounded-2xl border glass-tile-3d space-y-3 ${orderClass} ${
                  isMe ? 'ring-2 ring-cyan-500/50' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <RankIcon className={`w-5 h-5 ${iconColor}`} />
                    <span className={`font-mono text-sm font-extrabold ${iconColor} tabular-nums`}>
                      #{language === 'bn' ? toBnNum(rank) : rank}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {delta && delta.xpGain > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-mono text-[10px] font-bold">
                        +{formatNum(delta.xpGain)} XP
                      </span>
                    )}
                    {isMe && (
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">
                        {language === 'bn' ? 'আপনি' : 'YOU'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-900/80 dark:bg-slate-800 border border-slate-700 text-white font-mono font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(entry.displayName)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {entry.displayName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {DIVISION_LABELS[entry.division]?.[language] || entry.division} · {entry.grade}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800 font-mono tabular-nums text-center">
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">XP</div>
                    <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      {formatNum(entry.totalOlympiadXp)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {language === 'bn' ? 'সমাধান' : 'Solved'}
                    </div>
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatNum(entry.solvedCount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {language === 'bn' ? 'যুক্তি' : 'Proof'}
                    </div>
                    <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {formatNum(entry.bestReasoningScore)}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Full Live Standings Table */}
      <div className="rounded-2xl border glass-panel-3d overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <Users className="w-4 h-4 text-cyan-500" />
            <span>
              {language === 'bn'
                ? `লাইভ মেধাতালিকা (${toBnNum(visibleRows.length)} জন)`
                : `Live Global Standings (${visibleRows.length} scholars)`}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {language === 'bn' ? 'স্বয়ংক্রিয় রিয়েল-টাইম আপডেট' : 'Auto-updating stream'}
          </span>
        </div>

        {canUseLiveBoard && loading && visibleRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {language === 'bn'
              ? 'লাইভ গ্লোবাল র‍্যাংকিং লোড হচ্ছে...'
              : 'Loading live Global Rank standings...'}
          </div>
        ) : !canUseLiveBoard ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            {language === 'bn'
              ? 'সাইন ইন করার পর এখানে সকল শিক্ষার্থীর রিয়েল-টাইম র‍্যাংক দেখতে পাবেন।'
              : 'Sign in with Google to view live multi-student rankings here.'}
          </div>
        ) : visibleRows.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {searchTerm
                ? language === 'bn'
                  ? 'এই নামে কোনো প্রতিযোগী পাওয়া যায়নি।'
                  : 'No competitor matched your search filter.'
                : language === 'bn'
                ? 'এই ডিভিশনে এখনো কোনো প্রকাশিত স্কোর নেই। আপনি প্রথম সমাধান জমা দিয়ে #১ স্থান দখল করুন!'
                : 'No entries in this division yet. Solve a challenge to claim the #1 rank!'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {visibleRows.map(({ entry, rank }) => {
              const isMe = entry.userId === currentUserId;
              const delta = recentDeltas[entry.userId];
              const isFreshGain = Boolean(delta && delta.xpGain > 0);
              return (
                <div
                  key={entry.userId}
                  className={`px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors ${
                    isMe
                      ? 'bg-cyan-500/10'
                      : isFreshGain
                      ? 'bg-emerald-500/10'
                      : 'hover:bg-slate-100/60 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 tabular-nums ${
                        rank === 1
                          ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40'
                          : rank === 2
                          ? 'bg-slate-400/20 text-slate-600 dark:text-slate-300 border border-slate-400/40'
                          : rank === 3
                          ? 'bg-orange-500/20 text-orange-500 border border-orange-500/40'
                          : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      #{language === 'bn' ? toBnNum(rank) : rank}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {entry.displayName}
                        </span>
                        {isMe && (
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">
                            {language === 'bn' ? 'আপনি' : 'YOU'}
                          </span>
                        )}
                        {delta && delta.rankChange > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 font-mono text-[10px] font-bold">
                            ▲ +{formatNum(delta.rankChange)}
                          </span>
                        )}
                        {delta && delta.xpGain > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-300 font-mono text-[10px] font-bold">
                            +{formatNum(delta.xpGain)} XP
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span>{DIVISION_LABELS[entry.division]?.[language] || entry.division}</span>
                        <span>·</span>
                        <span>{entry.grade}</span>
                        {entry.lastCategory && (
                          <>
                            <span>·</span>
                            <span className="truncate">{entry.lastCategory}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>{formatRelativeTime(entry.updatedAt, language)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 font-mono tabular-nums text-right ml-auto">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {language === 'bn' ? 'সমাধান' : 'Solved'}
                      </div>
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {formatNum(entry.solvedCount)}/{formatNum(entry.totalAttempts)}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {language === 'bn' ? 'সেরা যুক্তি' : 'Best Proof'}
                      </div>
                      <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                        {formatNum(entry.bestReasoningScore)}/
                        {language === 'bn' ? '১০০' : '100'}
                      </div>
                    </div>

                    <div className="hidden sm:block">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {language === 'bn' ? 'স্ট্রিক' : 'Streak'}
                      </div>
                      <div className="text-xs font-bold text-orange-500 flex items-center justify-end gap-1">
                        <Flame className="w-3 h-3" />
                        {formatNum(entry.streak)}
                      </div>
                    </div>

                    <div className="min-w-[78px]">
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {language === 'bn' ? 'অলিম্পিয়াড XP' : 'Total XP'}
                      </div>
                      <div className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                        {formatNum(entry.totalOlympiadXp)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

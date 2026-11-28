import {
  AssessmentRecord,
  CompetencyCategory,
  Language,
  NotificationItem,
  OlympiadAttempt,
  QuizAttempt,
  RemedialPlan,
  StudentProfile,
  ThemeMode,
  UserAccount,
  WorksheetDoc,
} from '../types/mathmind';

export const GUEST_UID = 'guest_local_learner';
const STORAGE_KEY = 'mathmind_guest_workspace_v1';
export const GUEST_UPDATED_EVENT = 'mathmind-guest-updated';

export interface GuestWorkspaceState {
  active: boolean;
  userAccount: UserAccount;
  studentProfile: StudentProfile | null;
  assessments: AssessmentRecord[];
  remedialPlans: RemedialPlan[];
  quizAttempts: QuizAttempt[];
  olympiadAttempts: OlympiadAttempt[];
  worksheets: WorksheetDoc[];
  notifications: NotificationItem[];
}

export function isGuestUid(uid?: string | null): boolean {
  return Boolean(uid && (uid === GUEST_UID || uid.startsWith('guest_')));
}

function defaultAccount(lang: Language, theme: ThemeMode, displayName?: string): UserAccount {
  const now = Date.now();
  return {
    uid: GUEST_UID,
    displayName: (displayName || '').trim() || (lang === 'bn' ? 'অতিথি শিক্ষার্থী' : 'Guest Learner'),
    role: 'student',
    preferredLanguage: lang,
    studyMedium: lang === 'bn' ? 'bangla_medium' : 'english_version',
    theme,
    onboardingCompleted: false,
    xp: 0,
    streak: 0,
    longestStreak: 0,
    streakDates: [],
    createdAt: now,
    updatedAt: now,
  };
}

function notifyGuestChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(GUEST_UPDATED_EVENT));
  }
}

export function readGuestWorkspace(): GuestWorkspaceState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GuestWorkspaceState;
  } catch {
    return null;
  }
}

export function writeGuestWorkspace(state: GuestWorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
  notifyGuestChanged();
}

export function enterGuestWorkspace(
  lang: Language,
  theme: ThemeMode,
  displayName?: string
): GuestWorkspaceState {
  const existing = readGuestWorkspace();
  if (existing) {
    const updated: GuestWorkspaceState = {
      ...existing,
      active: true,
      userAccount: {
        ...existing.userAccount,
        preferredLanguage: lang,
        studyMedium: lang === 'bn' ? 'bangla_medium' : 'english_version',
        theme,
        updatedAt: Date.now(),
      },
    };
    writeGuestWorkspace(updated);
    return updated;
  }
  const fresh: GuestWorkspaceState = {
    active: true,
    userAccount: defaultAccount(lang, theme, displayName),
    studentProfile: null,
    assessments: [],
    remedialPlans: [],
    quizAttempts: [],
    olympiadAttempts: [],
    worksheets: [],
    notifications: [],
  };
  writeGuestWorkspace(fresh);
  return fresh;
}

export function exitGuestWorkspace(): void {
  const existing = readGuestWorkspace();
  if (!existing) return;
  writeGuestWorkspace({ ...existing, active: false });
}

export function guestUpsertStudentProfile(
  profile: Omit<StudentProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  isNew: boolean
): void {
  const ws = readGuestWorkspace() || enterGuestWorkspace(profile.preferredLanguage, 'dark', profile.name);
  const now = Date.now();
  const nextProfile: StudentProfile = {
    ...(ws.studentProfile || {}),
    ...profile,
    id: GUEST_UID,
    userId: GUEST_UID,
    createdAt: isNew ? now : ws.studentProfile?.createdAt || now,
    updatedAt: now,
  };
  writeGuestWorkspace({
    ...ws,
    studentProfile: nextProfile,
    userAccount: {
      ...ws.userAccount,
      displayName: profile.name,
      preferredLanguage: profile.preferredLanguage,
      ...(profile.studyMedium ? { studyMedium: profile.studyMedium } : {}),
      onboardingCompleted: true,
      updatedAt: now,
    },
  });
}

export function guestUpdateAssessmentSummary(
  overallScore: number,
  competencyCategory?: CompetencyCategory
): void {
  const ws = readGuestWorkspace();
  if (!ws || !ws.studentProfile) return;
  writeGuestWorkspace({
    ...ws,
    studentProfile: {
      ...ws.studentProfile,
      overallScore: Math.max(0, Math.min(100, Math.round(overallScore))),
      ...(competencyCategory ? { competencyCategory } : {}),
      updatedAt: Date.now(),
    },
  });
}

export function guestUpdateUserPreferences(
  updates: Partial<
    Pick<
      UserAccount,
      | 'preferredLanguage'
      | 'studyMedium'
      | 'theme'
      | 'xp'
      | 'streak'
      | 'longestStreak'
      | 'lastActiveDate'
      | 'streakDates'
    >
  >
): void {
  const ws = readGuestWorkspace();
  if (!ws) return;
  writeGuestWorkspace({
    ...ws,
    userAccount: {
      ...ws.userAccount,
      ...updates,
      updatedAt: Date.now(),
    },
  });
}

export function guestSaveAssessment(
  id: string,
  assessment: Omit<AssessmentRecord, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): string {
  const ws = readGuestWorkspace() || enterGuestWorkspace('en', 'dark');
  const now = Date.now();
  const idx = existingId ? ws.assessments.findIndex((a) => a.id === existingId) : -1;
  let nextAssessments = [...ws.assessments];
  if (idx >= 0) {
    nextAssessments[idx] = {
      ...nextAssessments[idx],
      ...assessment,
      updatedAt: now,
    };
  } else {
    nextAssessments = [
      {
        ...assessment,
        id,
        userId: GUEST_UID,
        createdAt: now,
        updatedAt: now,
      },
      ...nextAssessments,
    ].slice(0, 20);
  }
  writeGuestWorkspace({ ...ws, assessments: nextAssessments });
  return id;
}

export function guestSaveRemedialPlan(
  id: string,
  plan: Omit<RemedialPlan, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): string {
  const ws = readGuestWorkspace() || enterGuestWorkspace('en', 'dark');
  const now = Date.now();
  const idx = existingId ? ws.remedialPlans.findIndex((p) => p.id === existingId) : -1;
  let nextPlans = [...ws.remedialPlans];
  if (idx >= 0) {
    nextPlans[idx] = {
      ...nextPlans[idx],
      overallProgress: plan.overallProgress,
      objectives: plan.objectives,
      interventionLevel: plan.interventionLevel,
      updatedAt: now,
    };
  } else {
    nextPlans = [
      {
        ...plan,
        id,
        userId: GUEST_UID,
        createdAt: now,
        updatedAt: now,
      },
      ...nextPlans,
    ].slice(0, 10);
  }
  writeGuestWorkspace({ ...ws, remedialPlans: nextPlans });
  return id;
}

export function guestSaveQuizAttempt(
  id: string,
  attempt: Omit<QuizAttempt, 'id' | 'userId' | 'createdAt'>
): string {
  const ws = readGuestWorkspace() || enterGuestWorkspace('en', 'dark');
  const row: QuizAttempt = {
    ...attempt,
    id,
    userId: GUEST_UID,
    createdAt: Date.now(),
  };
  writeGuestWorkspace({
    ...ws,
    quizAttempts: [row, ...ws.quizAttempts].slice(0, 30),
  });
  return id;
}

export function guestSaveOlympiadAttempt(
  id: string,
  attempt: Omit<OlympiadAttempt, 'id' | 'userId' | 'createdAt'>
): string {
  const ws = readGuestWorkspace() || enterGuestWorkspace('en', 'dark');
  const row: OlympiadAttempt = {
    ...attempt,
    id,
    userId: GUEST_UID,
    createdAt: Date.now(),
  };
  writeGuestWorkspace({
    ...ws,
    olympiadAttempts: [row, ...ws.olympiadAttempts].slice(0, 30),
  });
  return id;
}

export function guestSaveWorksheetDoc(
  id: string,
  wsDoc: Omit<WorksheetDoc, 'id' | 'ownerId' | 'createdAt'>
): string {
  const ws = readGuestWorkspace() || enterGuestWorkspace('en', 'dark');
  const row: WorksheetDoc = {
    ...wsDoc,
    id,
    ownerId: GUEST_UID,
    createdAt: Date.now(),
  };
  writeGuestWorkspace({
    ...ws,
    worksheets: [row, ...ws.worksheets].slice(0, 25),
  });
  return id;
}

export function guestCreateNotification(
  id: string,
  item: Omit<NotificationItem, 'id' | 'userId' | 'createdAt'>
): void {
  const ws = readGuestWorkspace();
  if (!ws) return;
  const row: NotificationItem = {
    ...item,
    id,
    userId: GUEST_UID,
    createdAt: Date.now(),
  };
  writeGuestWorkspace({
    ...ws,
    notifications: [row, ...ws.notifications].slice(0, 20),
  });
}

export function guestMarkNotificationRead(id: string): boolean {
  const ws = readGuestWorkspace();
  if (!ws || !ws.active) return false;
  const found = ws.notifications.some((n) => n.id === id);
  if (!found) return true;
  writeGuestWorkspace({
    ...ws,
    notifications: ws.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
  });
  return true;
}

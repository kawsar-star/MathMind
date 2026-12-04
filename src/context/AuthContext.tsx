import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  limit,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  ensureAuthPersistence,
  FirestoreErrorInfo,
  googleProvider,
  OperationType,
  sortByCreatedAtDesc,
  testFirestoreConnection,
} from '../firebase/config';
import { ensureDailyStreakReminderNotification } from '../services/firestoreService';
import {
  enterGuestWorkspace,
  exitGuestWorkspace,
  GUEST_UPDATED_EVENT,
  GuestWorkspaceState,
  isGuestUid,
  readGuestWorkspace,
} from '../services/guestStorage';
import {
  AssessmentRecord,
  AuditLog,
  ClassRoom,
  CurriculumConfig,
  Language,
  MathQuestion,
  NotificationItem,
  OlympiadAttempt,
  QuizAttempt,
  RemedialPlan,
  StudentProfile,
  StudyMedium,
  SystemSettings,
  ThemeMode,
  UserAccount,
  UserRole,
  WorksheetDoc,
} from '../types/mathmind';
import {
  CURATED_QUESTION_BANK,
  DEFAULT_AGE_BANDS,
  DEFAULT_MASTERY_THRESHOLDS,
} from '../data/domainsAndCurriculum';

export interface AuthBootstrapErrorInfo {
  code: string;
  message: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  userAccount: UserAccount | null;
  studentProfile: StudentProfile | null;
  assessments: AssessmentRecord[];
  remedialPlans: RemedialPlan[];
  quizAttempts: QuizAttempt[];
  olympiadAttempts: OlympiadAttempt[];
  worksheets: WorksheetDoc[];
  notifications: NotificationItem[];
  customQuestions: MathQuestion[];
  allQuestions: MathQuestion[];
  classes: ClassRoom[];
  curricula: CurriculumConfig[];
  systemSettings: SystemSettings;
  auditLogs: AuditLog[];
  allUsers: UserAccount[];
  authReady: boolean;
  authBootstrapping: boolean;
  authBootstrapError: AuthBootstrapErrorInfo | null;
  authRedirectError: unknown | null;
  clearAuthRedirectError: () => void;
  retryAuthBootstrap: () => Promise<void>;
  studentDataLoaded: boolean;
  firestoreOnline: boolean;
  activePortal: UserRole;
  setActivePortal: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  studyMedium: StudyMedium;
  setStudyMedium: (medium: StudyMedium) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  isGuestMode: boolean;
  enterGuestMode: (displayName?: string) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleRedirect: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function logSnapshotFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): { code: string; message: string } {
  const errObj = error as { code?: string; message?: string } | null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore listener error:', JSON.stringify(errInfo));
  return {
    code: errObj?.code || 'firestore/error',
    message: errInfo.error,
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [remedialPlans, setRemedialPlans] = useState<RemedialPlan[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [olympiadAttempts, setOlympiadAttempts] = useState<OlympiadAttempt[]>([]);
  const [worksheets, setWorksheets] = useState<WorksheetDoc[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [customQuestions, setCustomQuestions] = useState<MathQuestion[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [curricula, setCurricula] = useState<CurriculumConfig[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [allUsers, setAllUsers] = useState<UserAccount[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    ...DEFAULT_MASTERY_THRESHOLDS,
    ageBands: DEFAULT_AGE_BANDS,
    updatedBy: 'system',
  });

  const [authReady, setAuthReady] = useState(false);
  const [bootstrappedUid, setBootstrappedUid] = useState<string | null>(null);
  const [authBootstrapError, setAuthBootstrapError] = useState<AuthBootstrapErrorInfo | null>(null);
  const [authRedirectError, setAuthRedirectError] = useState<unknown | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [assessmentsLoaded, setAssessmentsLoaded] = useState(false);
  const [firestoreOnline, setFirestoreOnline] = useState(true);
  const signInInFlightRef = useRef(false);
  const bootstrapSequenceRef = useRef(0);

  const initialStoredLang: Language = (() => {
    try {
      return window.localStorage.getItem('mathmind_lang') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  })();

  const [activePortal, setActivePortal] = useState<UserRole>('student');
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [language, setLanguageState] = useState<Language>(initialStoredLang);
  const [studyMedium, setStudyMediumState] = useState<StudyMedium>(
    initialStoredLang === 'bn' ? 'bangla_medium' : 'english_version'
  );
  const [theme, setThemeState] = useState<ThemeMode>('dark');

  const applyGuestState = (ws: GuestWorkspaceState) => {
    const syntheticUser = {
      uid: ws.userAccount.uid,
      displayName: ws.userAccount.displayName,
      email: 'guest@mathmind.local',
      emailVerified: false,
      isAnonymous: true,
    } as unknown as User;
    setFirebaseUser(syntheticUser);
    setIsGuestMode(true);
    setBootstrappedUid(ws.userAccount.uid);
    setAuthBootstrapError(null);
    setUserAccount(ws.userAccount);
    setStudentProfile(ws.studentProfile);
    setAssessments(ws.assessments);
    setRemedialPlans(ws.remedialPlans);
    setQuizAttempts(ws.quizAttempts);
    setOlympiadAttempts(ws.olympiadAttempts);
    setWorksheets(ws.worksheets);
    setNotifications(ws.notifications);
    setActivePortal('student');
    if (ws.userAccount.preferredLanguage) setLanguageState(ws.userAccount.preferredLanguage);
    if (ws.userAccount.studyMedium) {
      setStudyMediumState(ws.userAccount.studyMedium);
    }
    if (ws.userAccount.theme) setThemeState(ws.userAccount.theme);
    setProfileLoaded(true);
    setAssessmentsLoaded(true);
    setAuthReady(true);
  };

  // Keep <html> dark class synchronized
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Keep localStorage language preference synchronized for ErrorBoundary
  useEffect(() => {
    try {
      window.localStorage.setItem('mathmind_lang', language);
    } catch {
      // ignore storage restriction
    }
  }, [language]);

  // Startup persistence, redirect-result recovery & Firestore connection check
  useEffect(() => {
    ensureAuthPersistence().then(() => {
      getRedirectResult(auth).catch((err) => {
        console.error('Redirect sign-in error:', err);
        setAuthRedirectError(err);
      });
    });
    testFirestoreConnection().then((res) => {
      setFirestoreOnline(!res.offlineError);
    });
  }, []);

  const bootstrapSignedInUser = useCallback(async (user: User) => {
    const seq = ++bootstrapSequenceRef.current;
    setAuthBootstrapError(null);
    setBootstrappedUid(null);
    setProfileLoaded(false);
    setAssessmentsLoaded(false);

    if (!user.emailVerified) {
      setAuthBootstrapError({
        code: 'auth/email-not-verified',
        message:
          'Your sign-in account does not have a verified email address, which is required by security rules.',
      });
      setAuthReady(true);
      return;
    }

    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (bootstrapSequenceRef.current !== seq) return;

      const isBootstrappedAdmin =
        user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() && user.emailVerified;

      if (!snap.exists()) {
        const initialRole: UserRole = isBootstrappedAdmin ? 'super_admin' : 'student';
        let chosenLang: Language = 'en';
        try {
          if (window.localStorage.getItem('mathmind_lang') === 'bn') chosenLang = 'bn';
        } catch {
          // ignore storage restriction
        }
        const chosenMedium: StudyMedium =
          chosenLang === 'bn' ? 'bangla_medium' : 'english_version';
        const safeDisplayName =
          (user.displayName || '').trim().slice(0, 120) || 'MathMind Learner';
        const newAccount: Omit<UserAccount, 'createdAt' | 'updatedAt'> = {
          uid: user.uid,
          displayName: safeDisplayName,
          role: initialRole,
          preferredLanguage: chosenLang,
          studyMedium: chosenMedium,
          theme: 'dark',
          onboardingCompleted: false,
          xp: 0,
          streak: 0,
          longestStreak: 0,
          streakDates: [],
        };
        await setDoc(userRef, {
          ...newAccount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (bootstrapSequenceRef.current !== seq) return;

        // Store PII strictly in isolated private subcollection
        await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
          uid: user.uid,
          email: user.email || 'unknown@mathmind.local',
          guardianConsent: false,
          updatedAt: serverTimestamp(),
        });
        if (bootstrapSequenceRef.current !== seq) return;

        setUserAccount(newAccount as UserAccount);
        setActivePortal(initialRole);
        setLanguageState(chosenLang);
        setStudyMediumState(chosenMedium);
      } else {
        const data = snap.data() as UserAccount;
        setUserAccount(data);
        setActivePortal(data.role);
        const resolvedLang = data.preferredLanguage || 'en';
        setLanguageState(resolvedLang);
        setStudyMediumState(
          data.studyMedium || (resolvedLang === 'bn' ? 'bangla_medium' : 'english_version')
        );
        setThemeState(data.theme || 'dark');

        // Backfill isolated PII doc if a prior session created users/{uid} without private/info
        const privateRef = doc(db, 'users', user.uid, 'private', 'info');
        getDoc(privateRef)
          .then((pSnap) => {
            if (!pSnap.exists()) {
              return setDoc(privateRef, {
                uid: user.uid,
                email: user.email || 'unknown@mathmind.local',
                guardianConsent: false,
                updatedAt: serverTimestamp(),
              });
            }
          })
          .catch((err) => console.warn('Non-blocking private info sync skipped:', err));
      }

      if (bootstrapSequenceRef.current !== seq) return;
      setBootstrappedUid(user.uid);
      setFirestoreOnline(true);
    } catch (err) {
      if (bootstrapSequenceRef.current !== seq) return;
      const errObj = err as { code?: string; message?: string } | null;
      console.error('Auth bootstrap error:', err);
      setAuthBootstrapError({
        code: errObj?.code || 'bootstrap/error',
        message: err instanceof Error ? err.message : String(err),
      });
    } finally {
      if (bootstrapSequenceRef.current === seq) {
        setAuthReady(true);
      }
    }
  }, []);

  // Auth listener & user bootstrap
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        bootstrapSequenceRef.current += 1;
        const guestWs = readGuestWorkspace();
        if (guestWs?.active) {
          applyGuestState(guestWs);
          return;
        }
        setFirebaseUser(null);
        setBootstrappedUid(null);
        setAuthBootstrapError(null);
        setIsGuestMode(false);
        setUserAccount(null);
        setStudentProfile(null);
        setAssessments([]);
        setRemedialPlans([]);
        setQuizAttempts([]);
        setOlympiadAttempts([]);
        setWorksheets([]);
        setNotifications([]);
        setClasses([]);
        setAuditLogs([]);
        setAllUsers([]);
        setProfileLoaded(false);
        setAssessmentsLoaded(false);
        setAuthReady(true);
        return;
      }

      setIsGuestMode(false);
      exitGuestWorkspace();
      setFirebaseUser(user);
      await bootstrapSignedInUser(user);
    });
    return () => unsub();
  }, [bootstrapSignedInUser]);

  const retryAuthBootstrap = useCallback(async () => {
    if (!firebaseUser || isGuestMode || isGuestUid(firebaseUser.uid)) return;
    await bootstrapSignedInUser(firebaseUser);
  }, [bootstrapSignedInUser, firebaseUser, isGuestMode]);

  // Sync Guest Workspace changes reactively
  useEffect(() => {
    if (!isGuestMode) return;
    const onGuestSync = () => {
      const ws = readGuestWorkspace();
      if (ws?.active) {
        applyGuestState(ws);
      }
    };
    window.addEventListener(GUEST_UPDATED_EVENT, onGuestSync);
    return () => window.removeEventListener(GUEST_UPDATED_EVENT, onGuestSync);
  }, [isGuestMode]);

  // Live Firestore subscriptions ONLY after auth bootstrap completes for the signed-in user
  useEffect(() => {
    if (
      !authReady ||
      !firebaseUser ||
      isGuestMode ||
      isGuestUid(firebaseUser.uid) ||
      bootstrappedUid !== firebaseUser.uid ||
      authBootstrapError
    ) {
      return;
    }

    const uid = firebaseUser.uid;
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        doc(db, 'users', uid),
        (snap) => {
          if (snap.exists()) {
            const acct = snap.data() as UserAccount;
            setUserAccount(acct);
            if (acct.preferredLanguage) setLanguageState(acct.preferredLanguage);
            if (acct.studyMedium) {
              setStudyMediumState(acct.studyMedium);
            } else if (acct.preferredLanguage) {
              setStudyMediumState(
                acct.preferredLanguage === 'bn' ? 'bangla_medium' : 'english_version'
              );
            }
            if (acct.theme) setThemeState(acct.theme);
          }
        },
        (err) => {
          const info = logSnapshotFirestoreError(err, OperationType.GET, `users/${uid}`);
          setAuthBootstrapError(info);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'studentProfiles', uid),
        (snap) => {
          if (snap.exists()) {
            const prof = { id: snap.id, ...(snap.data() as Omit<StudentProfile, 'id'>) };
            setStudentProfile(prof);
            if (prof.studyMedium) {
              setStudyMediumState(prof.studyMedium);
            }
          } else {
            setStudentProfile(null);
          }
          setProfileLoaded(true);
        },
        (err) => {
          setProfileLoaded(true);
          logSnapshotFirestoreError(err, OperationType.GET, `studentProfiles/${uid}`);
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'assessments'), where('userId', '==', uid), limit(30)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AssessmentRecord, 'id'>) }));
          setAssessments(sortByCreatedAtDesc(rows).slice(0, 20));
          setAssessmentsLoaded(true);
        },
        (err) => {
          setAssessmentsLoaded(true);
          logSnapshotFirestoreError(err, OperationType.LIST, 'assessments');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'remedialPlans'), where('userId', '==', uid), limit(20)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RemedialPlan, 'id'>) }));
          setRemedialPlans(sortByCreatedAtDesc(rows).slice(0, 10));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'remedialPlans');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'quizAttempts'), where('userId', '==', uid), limit(40)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuizAttempt, 'id'>) }));
          setQuizAttempts(sortByCreatedAtDesc(rows).slice(0, 30));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'quizAttempts');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'olympiadAttempts'), where('userId', '==', uid), limit(40)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OlympiadAttempt, 'id'>) }));
          setOlympiadAttempts(sortByCreatedAtDesc(rows).slice(0, 30));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'olympiadAttempts');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'worksheets'), where('ownerId', '==', uid), limit(35)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorksheetDoc, 'id'>) }));
          setWorksheets(sortByCreatedAtDesc(rows).slice(0, 25));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'worksheets');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'notifications'), where('userId', '==', uid), limit(30)),
        (snap) => {
          const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }));
          setNotifications(sortByCreatedAtDesc(rows).slice(0, 20));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'notifications');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(
          collection(db, 'questions'),
          where('validationStatus', 'in', ['approved', 'pending_review']),
          limit(80)
        ),
        (snap) => {
          setCustomQuestions(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MathQuestion, 'id'>) })));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'questions');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'curricula'), where('status', 'in', ['active', 'draft']), limit(20)),
        (snap) => {
          setCurricula(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CurriculumConfig, 'id'>) })));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'curricula');
        }
      )
    );

    unsubs.push(
      onSnapshot(
        doc(db, 'systemSettings', 'global'),
        (snap) => {
          if (snap.exists()) {
            setSystemSettings(snap.data() as SystemSettings);
          }
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.GET, 'systemSettings/global');
        }
      )
    );

    // Teacher & Admin scoped collections
    const isAdminUser =
      firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
      firebaseUser.emailVerified;
    unsubs.push(
      onSnapshot(
        isAdminUser
          ? query(collection(db, 'classes'), limit(30))
          : query(collection(db, 'classes'), where('teacherId', '==', uid), limit(30)),
        (snap) => {
          setClasses(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClassRoom, 'id'>) })));
        },
        (err) => {
          logSnapshotFirestoreError(err, OperationType.LIST, 'classes');
        }
      )
    );

    if (isAdminUser) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'users'), limit(50)),
          (snap) => {
            setAllUsers(snap.docs.map((d) => d.data() as UserAccount));
          },
          (err) => {
            logSnapshotFirestoreError(err, OperationType.LIST, 'users');
          }
        )
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40)),
          (snap) => {
            setAuditLogs(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) })));
          },
          (err) => {
            logSnapshotFirestoreError(err, OperationType.LIST, 'auditLogs');
          }
        )
      );
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, firebaseUser, isGuestMode, bootstrappedUid, authBootstrapError]);

  // Daily motivational streak reminder check (once per day per user)
  useEffect(() => {
    if (!authReady || !firebaseUser || !userAccount) return;
    if (!isGuestMode && bootstrappedUid !== firebaseUser.uid) return;
    if (activePortal !== 'student') return;
    ensureDailyStreakReminderNotification(
      firebaseUser.uid,
      userAccount,
      notifications,
      language
    ).catch((err) => console.warn('Daily streak reminder skipped:', err));
  }, [
    authReady,
    bootstrappedUid,
    firebaseUser,
    isGuestMode,
    userAccount,
    activePortal,
    notifications,
    language,
  ]);

  const enterGuestMode = (displayName?: string) => {
    const ws = enterGuestWorkspace(language, theme, displayName);
    applyGuestState(ws);
  };

  // Call signInWithPopup immediately inside the click gesture so Safari/mobile popup blockers allow it
  const signInWithGoogle = async () => {
    if (signInInFlightRef.current) return;
    signInInFlightRef.current = true;
    try {
      await signInWithPopup(auth, googleProvider);
    } finally {
      signInInFlightRef.current = false;
    }
  };

  // Optional fallback for top-level mobile browsers when popups are blocked
  const signInWithGoogleRedirect = async () => {
    await ensureAuthPersistence();
    await signInWithRedirect(auth, googleProvider);
  };

  const logout = async () => {
    if (isGuestMode || isGuestUid(firebaseUser?.uid)) {
      exitGuestWorkspace();
      setIsGuestMode(false);
      setBootstrappedUid(null);
      setAuthBootstrapError(null);
      setFirebaseUser(null);
      setUserAccount(null);
      setStudentProfile(null);
      setAssessments([]);
      setRemedialPlans([]);
      setQuizAttempts([]);
      setOlympiadAttempts([]);
      setWorksheets([]);
      setNotifications([]);
      setProfileLoaded(false);
      setAssessmentsLoaded(false);
      return;
    }
    setBootstrappedUid(null);
    setAuthBootstrapError(null);
    await signOut(auth);
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    setStudyMediumState(lang === 'bn' ? 'bangla_medium' : 'english_version');
  };

  const setStudyMedium = (medium: StudyMedium) => {
    setStudyMediumState(medium);
    setLanguageState(medium === 'bangla_medium' ? 'bn' : 'en');
  };

  const setTheme = (t: ThemeMode) => {
    setThemeState(t);
  };

  const allQuestions = [...CURATED_QUESTION_BANK, ...customQuestions];
  const authBootstrapping = Boolean(
    firebaseUser && !isGuestMode && bootstrappedUid !== firebaseUser.uid && !authBootstrapError
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userAccount,
        studentProfile,
        assessments,
        remedialPlans,
        quizAttempts,
        olympiadAttempts,
        worksheets,
        notifications,
        customQuestions,
        allQuestions,
        classes,
        curricula,
        systemSettings,
        auditLogs,
        allUsers,
        authReady,
        authBootstrapping,
        authBootstrapError,
        authRedirectError,
        clearAuthRedirectError: () => setAuthRedirectError(null),
        retryAuthBootstrap,
        studentDataLoaded: profileLoaded && assessmentsLoaded,
        firestoreOnline,
        activePortal,
        setActivePortal,
        language,
        setLanguage,
        studyMedium,
        setStudyMedium,
        theme,
        setTheme,
        isGuestMode,
        enterGuestMode,
        signInWithGoogle,
        signInWithGoogleRedirect,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

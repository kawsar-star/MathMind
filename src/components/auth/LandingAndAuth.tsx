import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Globe,
  Layers,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { firebaseRuntimeInfo } from '../../firebase/config';
import { t } from '../../i18n/translations';
import { AmbientGlassBackdrop, GlassSurface3D } from '../common/GlassSurface3D';
import { HeroMathGraphicsSlider } from '../common/HeroMathGraphicsSlider';
import { useToast } from '../common/ToastContext';

interface AuthErrorDiagnostic {
  code: string;
  title: string;
  summary: string;
  steps: string[];
  rawMessage: string;
  canOfferRedirect?: boolean;
}

function buildAuthDiagnostic(
  err: unknown,
  language: 'en' | 'bn',
  hostname: string,
  inIframe: boolean
): AuthErrorDiagnostic {
  const errObj = err as { code?: string; message?: string } | null;
  const rawMessage =
    err instanceof Error
      ? err.message
      : errObj?.message || 'Sign-in was cancelled or failed.';
  const codeMatch = rawMessage.match(/\((auth\/[a-z-]+)\)/i);
  const code = errObj?.code || codeMatch?.[1] || 'auth/unknown';
  const isBn = language === 'bn';

  if (code === 'auth/unauthorized-domain') {
    return {
      code,
      title: isBn
        ? 'ডোমেইনটি Firebase-এ অনুমোদিত নয় (auth/unauthorized-domain)'
        : 'Hosting Domain Not Authorized in Firebase (auth/unauthorized-domain)',
      summary: isBn
        ? `আপনার সাইট "${hostname}" থেকে Google Sign-In চালু করতে এই ডোমেইনটি Firebase Authentication-এ অনুমোদন করতে হবে অথবা আপনার নিজস্ব ফ্রি Firebase Spark প্রজেক্ট যুক্ত করতে হবে।`
        : `Google Sign-In is blocked from "${hostname}" because this domain is not listed in Firebase Authentication → Authorized domains.`,
      steps: isBn
        ? [
            `আপনার Firebase Console খুলুন → Authentication → Settings → Authorized domains → "${hostname}" যোগ করুন।`,
            `যদি এটি ডিফল্ট AI Studio Starter প্রজেক্ট (${firebaseRuntimeInfo.projectId}) হয়, তবে console.firebase.google.com থেকে ফ্রি Firebase Spark প্রজেক্ট তৈরি করে Google Sign-In ও Firestore চালু করুন এবং firestore.rules ডিপ্লয় করুন।`,
          ]
        : [
            `Open Firebase Console → Authentication → Settings → Authorized domains and add "${hostname}".`,
            `If using a custom Firebase project, verify VITE_FIREBASE_* environment variables and firestore.rules deployment.`,
          ],
      rawMessage,
    };
  }

  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/operation-not-supported-in-this-environment'
  ) {
    return {
      code,
      title: isBn
        ? 'ব্রাউজার লগইন পপ-আপ ব্লক করেছে (auth/popup-blocked)'
        : 'Sign-In Popup Blocked by Browser (auth/popup-blocked)',
      summary: isBn
        ? inIframe
          ? 'এমবেডেড প্রিভিউ ফ্রেম বা মোবাইল ব্রাউজার Google Sign-In পপ-আপ আটকে দিয়েছে। পপ-আপ Allow করুন অথবা নিচের লিংক থেকে নতুন ব্রাউজার ট্যাবে অ্যাপটি খুলে লগইন করুন।'
          : 'আপনার ব্রাউজার Google Sign-In পপ-আপ উইন্ডো আটকে দিয়েছে। পপ-আপ Allow করুন অথবা নিচের "পপ-আপ ছাড়াই লগইন" বাটনে ক্লিক করুন।'
        : inIframe
        ? 'Your browser blocked the Google Sign-In popup inside the embedded frame. Allow popups or open the app in a full browser tab to sign in.'
        : 'Your browser blocked the Google Sign-In popup window. Allow popups or use Redirect Sign-In below.',
      steps: isBn
        ? [
            'ব্রাউজার অ্যাড্রেস বারের popup blocked আইকনে ক্লিক করে Always allow নির্বাচন করুন।',
            inIframe
              ? 'অথবা নিচের "নতুন ট্যাবে খুলে লগইন করুন" বাটনে ক্লিক করুন (মোবাইল ও ইন-অ্যাপ ব্রাউজারে এটি সবচেয়ে নির্ভরযোগ্য)।'
              : 'অথবা নিচের "পপ-আপ ছাড়াই লগইন করুন (Redirect)" বাটনে ক্লিক করুন।',
          ]
        : [
            'Click the popup-blocked icon in your browser address bar and select Always allow.',
            inIframe
              ? 'Or open the app in a new full browser tab using the button below.'
              : 'Or click "Sign In with Redirect" below to avoid popups.',
          ],
      rawMessage,
      canOfferRedirect: !inIframe,
    };
  }

  if (code === 'auth/web-storage-unsupported' || code === 'auth/internal-error') {
    return {
      code,
      title: isBn
        ? `ব্রাউজার কুকি বা স্টোরেজ সীমাবদ্ধতা (${code})`
        : `Browser Cookie or Storage Restriction (${code})`,
      summary: isBn
        ? inIframe
          ? 'প্রাইভেসি মোড বা থার্ড-পার্টি কুকি বন্ধ থাকায় এমবেডেড ফ্রেমে Google লগইন সম্পন্ন হয়নি। নতুন ট্যাবে খুলে লগইন করলে এই সমস্যা থাকবে না।'
          : 'থার্ড-পার্টি কুকি বা প্রাইভেসি এক্সটেনশন Google Sign-In সেশন আটকে দিয়েছে। কুকি Allow করুন অথবা অতিথি মোডে চালিয়ে যান।'
        : inIframe
        ? 'Strict third-party cookie or storage blocking in this embedded frame prevented Google Sign-In. Opening in a full tab resolves this.'
        : 'Third-party cookies or privacy extensions blocked the Google Sign-In session. Allow cookies for this site or try Redirect Sign-In.',
      steps: isBn
        ? [
            'Incognito/Private মোডে থাকলে সাধারণ ব্রাউজার উইন্ডোতে খুলুন অথবা browser settings থেকে third-party cookies সাময়িকভাবে Allow করুন।',
            inIframe
              ? 'নিচের "নতুন ট্যাবে খুলে লগইন করুন" বাটনে ক্লিক করলে সরাসরি মূল ডোমেইনে লগইন করতে পারবেন।'
              : 'নিচের "পপ-আপ ছাড়াই লগইন করুন" বাটনে চেষ্টা করুন।',
          ]
        : [
            'Allow site cookies / storage (or exit strict Incognito blocking) and retry.',
            inIframe
              ? 'Use "Open in New Tab to Sign In" below to sign in outside the embedded frame.'
              : 'Try "Sign In with Redirect" below.',
          ],
      rawMessage,
      canOfferRedirect: !inIframe,
    };
  }

  if (code === 'auth/network-request-failed') {
    return {
      code,
      title: isBn
        ? 'নেটওয়ার্ক সংযোগ ত্রুটি (auth/network-request-failed)'
        : 'Network Connection Error (auth/network-request-failed)',
      summary: isBn
        ? 'Google Authentication সার্ভারে পৌঁছানো যাচ্ছে না। আপনার ইন্টারনেট সংযোগ, VPN বা ফায়ারওয়াল যাচাই করে আবার চেষ্টা করুন।'
        : 'Unable to reach Google Authentication servers. Please check your internet connection, VPN, or ad-blocker and retry.',
      steps: isBn
        ? ['ইন্টারনেট সংযোগ পরীক্ষা করুন বা Ad-blocker / VPN সাময়িকভাবে বন্ধ করে আবার চেষ্টা করুন।']
        : ['Verify your internet connection or temporarily pause strict ad-blockers/VPNs and retry.'],
      rawMessage,
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      title: isBn
        ? 'Firebase-এ Google Sign-In চালু নেই (auth/operation-not-allowed)'
        : 'Google Sign-In Provider Disabled (auth/operation-not-allowed)',
      summary: isBn
        ? 'সংযুক্ত Firebase প্রজেক্টে Google Sign-In পদ্ধতি এখনো সক্রিয় করা হয়নি।'
        : 'Google Sign-In is not enabled in the connected Firebase project.',
      steps: isBn
        ? ['Firebase Console → Authentication → Sign-in method → Add new provider → Google নির্বাচন করে Enable করুন।']
        : ['Go to Firebase Console → Authentication → Sign-in method → Google and click Enable.'],
      rawMessage,
    };
  }

  if (code === 'auth/user-disabled') {
    return {
      code,
      title: isBn
        ? 'অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে (auth/user-disabled)'
        : 'Account Disabled (auth/user-disabled)',
      summary: isBn
        ? 'এই Google অ্যাকাউন্টটির অ্যাক্সেস প্রশাসকের দ্বারা স্থগিত করা হয়েছে।'
        : 'This account has been disabled in Firebase Authentication.',
      steps: [],
      rawMessage,
    };
  }

  if (code === 'auth/invalid-api-key' || code === 'auth/configuration-not-found') {
    return {
      code,
      title: isBn
        ? `Firebase কনফিগারেশন ত্রুটি (${code})`
        : `Invalid Firebase Configuration (${code})`,
      summary: isBn
        ? 'প্রজেক্টের Firebase Key বা Auth কনফিগারেশন সম্পূর্ণ নয়।'
        : 'The Firebase Web SDK keys configured for this environment appear incomplete or invalid.',
      steps: isBn
        ? ['Environment variables-এ VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN ও VITE_FIREBASE_PROJECT_ID যাচাই করুন।']
        : ['Verify VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, and VITE_FIREBASE_PROJECT_ID and redeploy.'],
      rawMessage,
    };
  }

  return {
    code,
    title: isBn ? `সাইন-ইন সম্পন্ন করা যায়নি (${code})` : `Could Not Complete Sign-In (${code})`,
    summary: rawMessage,
    steps: [],
    rawMessage,
    canOfferRedirect: !inIframe,
  };
}

export const LandingAndAuth: React.FC = () => {
  const {
    signInWithGoogle,
    signInWithGoogleRedirect,
    authRedirectError,
    clearAuthRedirectError,
    enterGuestMode,
    firestoreOnline,
    language,
    setLanguage,
    theme,
    setTheme,
  } = useAuth();
  const { showToast } = useToast();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorDiagnostic | null>(null);
  const [copiedHost, setCopiedHost] = useState(false);

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : 'your-site.netlify.app';
  const currentHref = typeof window !== 'undefined' ? window.location.href : '#';
  const inIframe =
    typeof window !== 'undefined'
      ? (() => {
          try {
            return window.self !== window.top;
          } catch {
            return true;
          }
        })()
      : false;

  useEffect(() => {
    if (!authRedirectError) return;
    const diagnostic = buildAuthDiagnostic(authRedirectError, language, currentHostname, inIframe);
    setAuthError(diagnostic);
    showToast(diagnostic.title, 'error');
    clearAuthRedirectError();
  }, [authRedirectError, clearAuthRedirectError, currentHostname, inIframe, language, showToast]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      showToast(language === 'bn' ? 'ম্যাথমাইন্ড এআই-তে প্রবেশ সফল হয়েছে' : 'Signed in to MATHMIND AI', 'success');
    } catch (err) {
      const errObj = err as { code?: string } | null;
      const code = errObj?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast(
          language === 'bn'
            ? 'Google লগইন পপ-আপ বন্ধ হয়েছে — আবার চেষ্টা করুন অথবা অতিথি মোড ব্যবহার করুন।'
            : 'Google Sign-In popup closed — please retry or use Guest Mode.',
          'info'
        );
        return;
      }
      const diagnostic = buildAuthDiagnostic(err, language, currentHostname, inIframe);
      setAuthError(diagnostic);
      showToast(diagnostic.title, 'error');
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      const diagnostic = buildAuthDiagnostic(err, language, currentHostname, inIframe);
      setAuthError(diagnostic);
      showToast(diagnostic.title, 'error');
      setSigningIn(false);
    }
  };

  const handleGuestEntry = () => {
    enterGuestMode(language === 'bn' ? 'অতিথি শিক্ষার্থী' : 'Guest Learner');
    showToast(
      language === 'bn'
        ? 'অতিথি মোডে প্রবেশ সফল হয়েছে! আপনার অগ্রগতি এই ব্রাউজারে সংরক্ষিত থাকবে।'
        : 'Entered Guest Mode! Your progress saves locally in this browser.',
      'success'
    );
  };

  const handleCopyHostname = async () => {
    try {
      await navigator.clipboard.writeText(currentHostname);
      setCopiedHost(true);
      setTimeout(() => setCopiedHost(false), 2000);
    } catch {
      showToast(currentHostname, 'info');
    }
  };

  const isBn = language === 'bn';
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col">
      <AmbientGlassBackdrop />

      {/* Three-Zone Top Bar Contract */}
      <header className="w-full border-b border-slate-200/75 dark:border-slate-800/70 glass-chrome sticky top-0 z-30 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.1)] dark:shadow-[0_8px_28px_-12px_rgba(2,6,23,0.7)]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 font-display"
          >
            {t(language, 'brand')}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#engine" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0">
              {isBn ? 'অ্যাডাপ্টিভ ইঞ্জিন' : 'Adaptive Engine'}
            </a>
            <a href="#remedial" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0">
              {isBn ? 'সংশোধনমূলক এআই' : 'Remedial AI'}
            </a>
            <a href="#olympiad" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0">
              {isBn ? 'অলিম্পিয়াড এরিনা' : 'Olympiad Arena'}
            </a>
            <a href="#portals" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0">
              {isBn ? 'শিক্ষক ও অভিভাবক পোর্টাল' : 'Educator Portals'}
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleGuestEntry}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {isBn ? 'অতিথি প্রবেশ' : 'Guest Mode'}
            </button>
            <button
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-sm font-semibold glass-btn-3d whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {signingIn ? (isBn ? 'সংযুক্ত হচ্ছে...' : 'Connecting...') : t(language, 'signInGoogle')}
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Split */}
      <main id="top" className="relative z-10 flex-1">
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-16">
          {/* Workspace utility strip below header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
            <p className="text-xs font-medium text-indigo-700 dark:text-cyan-300">
              {isBn
                ? 'অ্যাডাপ্টিভ গণিত বিশ্লেষণ · ১২টি ডোমেইন · এনসিটিবি ও আন্তর্জাতিক পাঠ্যক্রম'
                : 'Adaptive Mathematics Intelligence · 12 Domains · NCTB & International Curricula'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-violet-300/70 dark:border-violet-700/60 bg-violet-500/10 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition-colors whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-violet-500" />
                {language === 'en' ? 'বাংলা / EN' : 'EN / বাংলা'}
              </button>
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                aria-label={isBn ? 'থিম পরিবর্তন করুন' : 'Toggle color theme'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300/70 dark:border-amber-700/50 bg-amber-500/10 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
                {theme === 'dark' ? (isBn ? 'লাইট' : 'Light') : isBn ? 'ডার্ক' : 'Dark'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold tracking-wide text-cyan-600 dark:text-cyan-400 mb-3">
                {isBn
                  ? 'অ্যাডাপ্টিভ মূল্যায়ন · দক্ষতা অর্জন · অলিম্পিয়াড প্রস্তুতি'
                  : 'Adaptive Diagnostics · Remedial Mastery · Olympiad Training'}
              </p>
              <h1
                className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-5 font-display"
                style={{ textWrap: 'balance' }}
              >
                {isBn
                  ? 'গাণিতিক সম্ভাবনা আবিষ্কার করুন। শেখার ঘাটতি দূর করুন।'
                  : 'Discover Mathematical Potential. Diagnose Learning Gaps.'}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                {isBn
                  ? 'ম্যাথমাইন্ড এআই ১২টি গাণিতিক ডোমেইনে শিক্ষার্থীর ধারণাগত দক্ষতা পরিমাপ করে, উত্তরের প্রমাণ থেকে মূল ভুলগুলো চিহ্নিত করে, ব্যক্তিগত শেখার পথ তৈরি করে এবং প্রাথমিক পর্যায় থেকে অলিম্পিয়াড পর্যন্ত পথনির্দেশ করে।'
                  : 'MATHMIND AI measures conceptual understanding across 12 mathematical domains, isolates root misconceptions with evidence from actual responses, builds personalized remedial paths, and coaches learners from foundational fluency to Olympiad proof.'}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold text-sm glass-btn-3d disabled:opacity-60 whitespace-nowrap"
                >
                  {signingIn ? (isBn ? 'প্রবেশ করছে...' : 'Signing in...') : t(language, 'signInGoogle')}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleGuestEntry}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm glass-btn-3d whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  {isBn ? 'লগইন ছাড়াই শুরু করুন (অতিথি)' : 'Continue as Guest (Free · No Login)'}
                </button>
                <a
                  href="#engine"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl glass-tile-3d border border-indigo-400/40 text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:border-indigo-500 whitespace-nowrap"
                >
                  {isBn ? 'প্ল্যাটফর্মের সুবিধাসমূহ দেখুন' : 'Explore Platform Architecture'}
                </a>
              </div>

              {(!firestoreOnline || authError) && (
                <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-left">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {authError
                            ? authError.title
                            : language === 'bn'
                            ? 'Firebase Firestore সংযোগ অফলাইন বা কনফিগারেশন সমস্যা'
                            : 'Firebase Firestore Connection Offline'}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                          {authError
                            ? authError.summary
                            : language === 'bn'
                            ? `Firebase প্রজেক্ট (${firebaseRuntimeInfo.projectId})-এ সংযোগ করা যাচ্ছে না। আপনার ইন্টারনেট বা Firestore ডাটাবেস সেটআপ যাচাই করুন।`
                            : `Unable to reach Firestore on project "${firebaseRuntimeInfo.projectId}". Check Firestore database initialization and network access.`}
                        </p>
                      </div>
                    </div>
                    {authError && (
                      <button
                        type="button"
                        onClick={() => setAuthError(null)}
                        className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 shrink-0"
                        aria-label={isBn ? 'ত্রুটি বার্তা বন্ধ করুন' : 'Dismiss error'}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {authError?.code === 'auth/unauthorized-domain' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 px-3 py-2">
                      <span className="text-xs font-mono text-slate-800 dark:text-cyan-300 break-all">
                        {currentHostname}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyHostname}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 dark:bg-slate-800 text-white text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
                      >
                        {copiedHost ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            {language === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            {language === 'bn' ? 'ডোমেইন কপি করুন' : 'Copy Domain'}
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {authError && authError.steps.length > 0 && (
                    <ol className="mt-3 space-y-1.5 pl-4 list-decimal text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {authError.steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  )}

                  <div className="mt-3 pt-3 border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {authError?.canOfferRedirect && (
                        <button
                          type="button"
                          onClick={handleRedirectSignIn}
                          disabled={signingIn}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {isBn ? 'পপ-আপ ছাড়াই লগইন করুন (Redirect)' : 'Sign In with Redirect'}
                        </button>
                      )}
                      {inIframe && authError && (
                        <a
                          href={currentHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {isBn ? 'নতুন ট্যাবে খুলে লগইন করুন' : 'Open in New Tab to Sign In'}
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleGuestEntry}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isBn ? 'অতিথি হিসেবে প্রবেশ করুন' : 'Enter as Guest Now'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>

            <div className="lg:col-span-6">
              <HeroMathGraphicsSlider language={language} />
            </div>
          </div>

          {/* 4-column capability strip in full-width row below hero split */}
          <div id="engine" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
            <GlassSurface3D delay={0.04} className="p-5 rounded-2xl border-cyan-500/25 bg-gradient-to-br from-sky-500/8 to-transparent">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 flex items-center justify-center mb-3">
                <Compass className="w-5 h-5 text-sky-500" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                {isBn ? '১২-ডোমেইন অ্যাডাপ্টিভ ইঞ্জিন' : '12-Domain Adaptive Engine'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isBn
                  ? 'সংখ্যাবোধ থেকে স্থানিক যুক্তি পর্যন্ত ৫টি স্তরে শিক্ষার্থীর দক্ষতা অনুযায়ী প্রশ্নের মান স্বয়ংক্রিয়ভাবে সমন্বয় হয়।'
                  : 'Difficulty adapts dynamically across 5 levels from Number Sense to Spatial Reasoning.'}
              </p>
            </GlassSurface3D>
            <GlassSurface3D delay={0.08} className="p-5 rounded-2xl border-violet-500/25 bg-gradient-to-br from-violet-500/8 to-transparent">
              <div id="remedial">
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center mb-3">
                  <Brain className="w-5 h-5 text-violet-500" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                  {isBn ? 'এআই ভুল নির্ণায়ক' : 'AI Error Diagnostician'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isBn
                    ? 'উত্তরের প্রমাণ উল্লেখ করে ধারণাগত, প্রক্রিয়াগত ও হিসাবের ভুলগুলো আলাদাভাবে চিহ্নিত করে।'
                    : 'Classifies conceptual vs procedural vs calculation gaps with cited response evidence.'}
                </p>
              </div>
            </GlassSurface3D>
            <GlassSurface3D delay={0.12} className="p-5 rounded-2xl border-emerald-500/25 bg-gradient-to-br from-emerald-500/8 to-transparent">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center mb-3">
                <Layers className="w-5 h-5 text-emerald-500" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                {isBn ? 'ইন্টারেক্টিভ গণিত ল্যাব' : 'Interactive Math Lab'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isBn
                  ? 'হাতে-কলমে শেখার জন্য বীজগণিতের দাঁড়িপাল্লা, ভগ্নাংশ বার, জ্যামিতি বোর্ড ও সম্ভাবনা সিমুলেটর।'
                  : 'Hands-on algebra balance scales, fraction bars, geometry boards, and probability sims.'}
              </p>
            </GlassSurface3D>
            <GlassSurface3D delay={0.16} className="p-5 rounded-2xl border-amber-500/25 bg-gradient-to-br from-amber-500/8 to-transparent">
              <div id="olympiad">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center mb-3">
                  <Trophy className="w-5 h-5 text-amber-500" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                  {isBn ? 'গণিত অলিম্পিয়াড এরিনা' : 'Math Olympiad Arena'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isBn
                    ? 'প্রতিযোগিতামূলক গণিতের জন্য ধাপে ধাপে এআই ইঙ্গিত ও যুক্তির মান যাচাই সুবিধা।'
                    : 'Progressive AI coach hints and reasoning-quality scoring across 9 competition categories.'}
                </p>
              </div>
            </GlassSurface3D>
          </div>

          {/* Educator & Institutional Security Section */}
          <section id="portals" className="mt-14 p-6 rounded-2xl border glass-panel-3d flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isBn
                    ? '৫টি আলাদা পোর্টাল · শিক্ষার্থীর গোপনীয়তা সর্বাগ্রে'
                    : 'Five Role-Isolated Portals · Child Privacy First'}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                {isBn
                  ? 'শিক্ষার্থী, শিক্ষক, অভিভাবক, স্কুল প্রধান ও অ্যাডমিনদের জন্য তৈরি'
                  : 'Built for Students, Teachers, Parents, School Leaders, and Curriculum Admins'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {isBn
                  ? 'প্রতিটি শিক্ষার্থীর তথ্য কঠোর ফায়ারবেস নিরাপত্তা নিয়ম, পৃথক ডেটা সংরক্ষণ এবং স্বচ্ছ বিশ্লেষণী রিপোর্ট দ্বারা সুরক্ষিত।'
                  : 'Every student record is protected by strict Firestore security rules, isolated PII storage, deterministic math verification, and transparent benchmark reporting.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleGuestEntry}
                className="px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-sm font-semibold hover:bg-emerald-500/20 transition-all whitespace-nowrap"
              >
                {isBn ? 'অতিথি হিসেবে শুরু করুন' : 'Start as Guest'}
              </button>
              <button
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 transition-all hover:-translate-y-0.5 shadow-lg whitespace-nowrap"
              >
                {isBn ? 'ওয়ার্কস্পেস চালু করুন' : 'Launch Workspace'}
              </button>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
};

import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Cloud,
    CloudOff,
    Flag,
    Lock,
    Maximize2,
    ShieldAlert,
    ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AtsBrandLogo } from '@/components/ats-logo';
import { GlassButton, GlassSlideToConfirm } from '@/components/liquid-glass';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogIcon,
    GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { Button } from '@/components/ui/button';
import { GLASS_BTN_SUCCESS } from '@/lib/liquid-glass-theme';

interface OptionItem {
    key: string;
    text: string;
}

interface QuestionItem {
    id: number;
    department: string;
    category: string;
    difficulty: string;
    marks: number;
    question_text: string;
    options: OptionItem[];
}

interface Props {
    attempt: {
        ulid: string;
        department: string;
        total_marks: number;
        passing_percentage: number;
        time_limit_minutes: number;
        violations_count: number;
        expires_at: string;
        server_now: string;
        remaining_seconds: number;
        saved_answers: Record<string, string>;
    };
    proctoring: {
        strict_proctoring: boolean;
        max_violations: number;
        auto_submit_on_cheat: boolean;
        candidate_email: string;
    };
    questions: QuestionItem[];
}

function getCsrfToken(): string {
    const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]',
    );
    if (meta?.content) {
        return meta.content;
    }
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

export default function PortalAssessment({
    attempt,
    proctoring,
    questions,
}: Props) {
    const draftKey = `ats_exam_draft_${attempt.ulid}`;

    // Merge server-saved answers with any offline local draft
    const [answers, setAnswers] = useState<Record<string, string>>(() => {
        const base: Record<string, string> = {
            ...attempt.saved_answers,
        };
        if (typeof window !== 'undefined') {
            try {
                const raw = window.localStorage.getItem(draftKey);
                if (raw) {
                    const localDraft = JSON.parse(raw) as Record<
                        string,
                        string
                    >;
                    return { ...base, ...localDraft };
                }
            } catch {
                // Ignore corrupt draft
            }
        }
        return base;
    });

    const [flaggedIds, setFlaggedIds] = useState<number[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [examStarted, setExamStarted] = useState(false);
    const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [syncState, setSyncState] = useState<'saved' | 'saving' | 'offline'>(
        'saved',
    );

    // Server-authoritative clock offset (cannot be paused by tab sleep, refresh, or local clock tampering)
    const serverOffsetMsRef = useRef<number>(
        new Date(attempt.server_now).getTime() - Date.now(),
    );
    const expiresAtMs = useMemo(
        () => new Date(attempt.expires_at).getTime(),
        [attempt.expires_at],
    );

    const computeRemainingSeconds = useCallback((): number => {
        const estimatedServerNow = Date.now() + serverOffsetMsRef.current;
        return Math.max(
            0,
            Math.floor((expiresAtMs - estimatedServerNow) / 1000),
        );
    }, [expiresAtMs]);

    const [secondsLeft, setSecondsLeft] = useState<number>(() =>
        Math.min(attempt.remaining_seconds, computeRemainingSeconds()),
    );

    const [violationsCount, setViolationsCount] = useState(
        attempt.violations_count,
    );
    const [warningMessage, setWarningMessage] = useState<string | null>(null);
    const [privacyShieldActive, setPrivacyShieldActive] = useState(false);

    const submittedRef = useRef(false);
    const answersRef = useRef(answers);
    const lastViolationAtRef = useRef(0);

    useEffect(() => {
        answersRef.current = answers;
        try {
            window.localStorage.setItem(draftKey, JSON.stringify(answers));
        } catch {
            // Ignore quota errors
        }
    }, [answers, draftKey]);

    const submitNow = useCallback(() => {
        if (submittedRef.current) {
            return;
        }
        submittedRef.current = true;
        setSubmitting(true);
        setConfirmSubmitOpen(false);
        try {
            window.localStorage.removeItem(draftKey);
        } catch {
            // Ignore
        }
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        }
        router.post(`/portal/assessment/${attempt.ulid}/submit`, {
            answers: answersRef.current,
        });
    }, [attempt.ulid, draftKey]);

    // Persist answers to server in real time so even a sudden disconnect preserves every answer
    const syncAnswersToServer = useCallback(
        async (nextAnswers: Record<string, string>) => {
            if (submittedRef.current) {
                return;
            }
            if (!navigator.onLine) {
                setSyncState('offline');
                return;
            }
            setSyncState('saving');
            try {
                const res = await fetch(
                    `/portal/assessment/${attempt.ulid}/save`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json',
                            'X-CSRF-TOKEN': getCsrfToken(),
                            'X-XSRF-TOKEN': getCsrfToken(),
                        },
                        credentials: 'same-origin',
                        body: JSON.stringify({ answers: nextAnswers }),
                    },
                );
                if (!res.ok) {
                    setSyncState('offline');
                    return;
                }
                const data = (await res.json()) as {
                    submitted?: boolean;
                    expired?: boolean;
                };
                if (data.submitted || data.expired) {
                    submittedRef.current = true;
                    router.visit('/portal');
                    return;
                }
                setSyncState('saved');
            } catch {
                setSyncState('offline');
            }
        },
        [attempt.ulid],
    );

    // Network online/offline listeners — flush answers or auto-submit if time ran out while offline
    useEffect(() => {
        const handleOnline = () => {
            if (computeRemainingSeconds() <= 0) {
                submitNow();
            } else {
                void syncAnswersToServer(answersRef.current);
            }
        };
        const handleOffline = () => {
            setSyncState('offline');
        };
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [computeRemainingSeconds, submitNow, syncAnswersToServer]);

    // Unpausable server-anchored countdown timer (runs continuously — even on instruction screen)
    useEffect(() => {
        const tick = () => {
            const rem = computeRemainingSeconds();
            setSecondsLeft(rem);
            if (rem <= 0 && !submittedRef.current) {
                submitNow();
            }
        };
        tick();
        const timer = window.setInterval(tick, 500);
        return () => window.clearInterval(timer);
    }, [computeRemainingSeconds, submitNow]);

    // Periodic heartbeat auto-save every 20 seconds
    useEffect(() => {
        const heartbeat = window.setInterval(() => {
            if (!submittedRef.current) {
                void syncAnswersToServer(answersRef.current);
            }
        }, 20000);
        return () => window.clearInterval(heartbeat);
    }, [syncAnswersToServer]);

    const triggerViolation = useCallback(
        (type: string, message: string, obscureScreen = false) => {
            if (
                !proctoring.strict_proctoring ||
                submittedRef.current ||
                !examStarted
            ) {
                return;
            }

            const now = Date.now();
            if (now - lastViolationAtRef.current < 1500) {
                return;
            }
            lastViolationAtRef.current = now;

            setWarningMessage(message);
            if (obscureScreen) {
                setPrivacyShieldActive(true);
                setTimeout(() => setPrivacyShieldActive(false), 2600);
            }

            fetch(`/portal/assessment/${attempt.ulid}/violation`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                    'X-XSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify({
                    type,
                    message,
                    answers: answersRef.current,
                }),
            })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (!data) {
                        return;
                    }
                    setViolationsCount(data.violations_count ?? 0);
                    if (data.auto_submitted) {
                        submittedRef.current = true;
                        router.visit('/portal');
                    }
                })
                .catch(() => {});
        },
        [attempt.ulid, examStarted, proctoring.strict_proctoring],
    );

    // Strict anti-cheat listeners
    useEffect(() => {
        if (!proctoring.strict_proctoring || !examStarted) {
            return;
        }

        const handleCopyCutPaste = (e: ClipboardEvent) => {
            e.preventDefault();
            triggerViolation(
                'copy_attempt',
                'Copy/Paste is strictly disabled during the proctored assessment.',
            );
        };

        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            triggerViolation(
                'context_menu',
                'Right-click context menu is disabled during the assessment.',
            );
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key.toLowerCase();
            const isScreenshotShortcut =
                e.key === 'PrintScreen' ||
                (e.metaKey &&
                    e.shiftKey &&
                    ['s', '3', '4', '5'].includes(key)) ||
                (e.ctrlKey && e.shiftKey && key === 's');

            if (isScreenshotShortcut) {
                e.preventDefault();
                navigator.clipboard?.writeText('').catch(() => {});
                triggerViolation(
                    'screenshot_attempt',
                    'Screenshot attempt detected and blocked. Screen obscured & logged for HR review.',
                    true,
                );
                return;
            }

            const isDevToolsShortcut =
                e.key === 'F12' ||
                (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key)) ||
                (e.metaKey && e.altKey && ['i', 'j', 'c'].includes(key)) ||
                (e.ctrlKey &&
                    ['u', 'p', 's', 'c', 'v', 'x', 'a'].includes(key)) ||
                (e.metaKey &&
                    ['u', 'p', 's', 'c', 'v', 'x', 'a'].includes(key));

            if (isDevToolsShortcut) {
                e.preventDefault();
                triggerViolation(
                    key === 'c' || key === 'v' || key === 'x' || key === 'a'
                        ? 'copy_attempt'
                        : 'devtools_attempt',
                    `Blocked restricted shortcut (${e.key.toUpperCase()}). Incident logged.`,
                    key === 'p' || e.key === 'F12',
                );
            }
        };

        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.key === 'PrintScreen') {
                navigator.clipboard?.writeText('').catch(() => {});
                triggerViolation(
                    'screenshot_attempt',
                    'PrintScreen screenshot attempt detected and logged.',
                    true,
                );
            }
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                triggerViolation(
                    'tab_switch',
                    'Tab switch or minimized browser detected. Stay on the exam tab.',
                    true,
                );
            }
        };

        const handleWindowBlur = () => {
            triggerViolation(
                'window_blur',
                'Exam window lost focus (possible external app or snipping tool).',
                true,
            );
        };

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement && !submittedRef.current) {
                triggerViolation(
                    'fullscreen_exit',
                    'Exited fullscreen mode. Return to fullscreen immediately.',
                );
            }
        };

        document.addEventListener('copy', handleCopyCutPaste);
        document.addEventListener('cut', handleCopyCutPaste);
        document.addEventListener('paste', handleCopyCutPaste);
        document.addEventListener('contextmenu', handleContextMenu);
        window.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('keyup', handleKeyUp, true);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleWindowBlur);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            document.removeEventListener('copy', handleCopyCutPaste);
            document.removeEventListener('cut', handleCopyCutPaste);
            document.removeEventListener('paste', handleCopyCutPaste);
            document.removeEventListener('contextmenu', handleContextMenu);
            window.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('keyup', handleKeyUp, true);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            );
            window.removeEventListener('blur', handleWindowBlur);
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange,
            );
        };
    }, [examStarted, proctoring.strict_proctoring, triggerViolation]);

    const enterProctoredExam = async () => {
        if (proctoring.strict_proctoring) {
            try {
                if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                }
            } catch {
                // Proceed even if browser blocks fullscreen API
            }
        }
        setExamStarted(true);
    };

    const selectAnswer = (questionId: number, optionKey: string) => {
        const next = { ...answers, [String(questionId)]: optionKey };
        setAnswers(next);
        void syncAnswersToServer(next);
    };

    const toggleFlag = (questionId: number) => {
        setFlaggedIds((prev) =>
            prev.includes(questionId)
                ? prev.filter((id) => id !== questionId)
                : [...prev, questionId],
        );
    };

    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    const formattedClock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = Math.max(0, questions.length - answeredCount);
    const progressPercent =
        questions.length > 0
            ? Math.round((answeredCount / questions.length) * 100)
            : 0;
    const activeQuestion = questions[currentIndex] ?? questions[0];

    return (
        <div
            className="relative min-h-screen bg-[#F4F7FB] pb-16 text-slate-900 select-none"
            style={{
                backgroundImage:
                    'radial-gradient(circle at 12% 0%, color-mix(in srgb, var(--ats-accent, #2563EB) 10%, transparent) 0%, transparent 45%), radial-gradient(circle at 88% 10%, rgba(15, 23, 42, 0.05) 0%, transparent 40%)',
            }}
            onDragStart={(e) => e.preventDefault()}
        >
            <Head title={`${attempt.department} Assessment — Proctored`} />

            {/* Subtle Anti-Screenshot Diagonal Watermark */}
            {proctoring.strict_proctoring && examStarted && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-20 overflow-hidden opacity-[0.04]"
                >
                    <div className="grid h-full w-full -rotate-12 grid-cols-3 gap-12 p-10">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex items-center justify-center font-mono text-xs font-bold tracking-wider text-slate-900"
                            >
                                {proctoring.candidate_email} ·{' '}
                                {attempt.ulid.slice(-8)}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Privacy Blackout Shield on Screenshot / Tab-Switch Detection */}
            {privacyShieldActive && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-6 text-center text-white backdrop-blur-xl">
                    <div className="max-w-md space-y-3 rounded-2xl border border-rose-500/40 bg-rose-950/60 p-6">
                        <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
                        <h2 className="text-lg font-bold">
                            Security Violation Detected
                        </h2>
                        <p className="text-xs text-rose-100">
                            {warningMessage ??
                                'Screenshots, copying, and switching tabs are strictly prohibited. This incident has been logged.'}
                        </p>
                        <p className="font-mono text-xs font-bold text-rose-300">
                            Violations: {violationsCount} /{' '}
                            {proctoring.max_violations}
                        </p>
                    </div>
                </div>
            )}

            {/* Sticky Top Brand Bar — Matching /apply & Candidate Portal */}
            <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <AtsBrandLogo variant="light" size="sm" />
                        <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline-block">
                            {attempt.department} Assessment
                        </span>
                        {examStarted && (
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                    syncState === 'offline'
                                        ? 'bg-amber-50 text-amber-700'
                                        : 'bg-emerald-50 text-emerald-700'
                                }`}
                            >
                                {syncState === 'offline' ? (
                                    <>
                                        <CloudOff className="h-3 w-3" /> Offline
                                        (Cached)
                                    </>
                                ) : (
                                    <>
                                        <Cloud className="h-3 w-3" />{' '}
                                        {syncState === 'saving'
                                            ? 'Saving...'
                                            : 'Auto-Saved'}
                                    </>
                                )}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2.5">
                        {proctoring.strict_proctoring && examStarted && (
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-bold ${
                                    violationsCount > 0
                                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                }`}
                            >
                                {violationsCount > 0 ? (
                                    <ShieldAlert className="h-3.5 w-3.5" />
                                ) : (
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                )}
                                Strikes: {violationsCount}/
                                {proctoring.max_violations}
                            </span>
                        )}

                        <div
                            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-mono text-sm font-extrabold shadow-xs ${
                                secondsLeft < 120
                                    ? 'animate-pulse bg-rose-600 text-white'
                                    : secondsLeft < 300
                                      ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                                      : 'bg-[#0B1220] text-white'
                            }`}
                        >
                            <Clock className="h-4 w-4" />
                            {formattedClock}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Container (Spacious max-w-6xl matching /apply executive layout) */}
            <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
                {/* Executive Dark Hero Banner — Exact Same Format as /apply */}
                <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#101E35] to-[#132A4A] px-6 py-7 text-white shadow-xl shadow-slate-900/15 sm:px-9 sm:py-8">
                    <div
                        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
                        style={{
                            backgroundColor: 'var(--ats-accent, #2563EB)',
                        }}
                    />
                    <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-200 backdrop-blur-xs">
                                <Lock className="h-3 w-3 text-emerald-400" />
                                {proctoring.strict_proctoring
                                    ? 'Proctored Role Skills Assessment'
                                    : 'Role Skills Assessment'}
                            </div>
                            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                {attempt.department} Skills Assessment
                            </h1>
                            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                                {examStarted
                                    ? 'Select the best answer for each question. You can jump to any question at any time, flag items for review, and your answers auto-save continuously.'
                                    : 'Review the assessment rules below before entering fullscreen exam mode. Your server timer is live and cannot be paused.'}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                                    Time Left
                                </p>
                                <p className="mt-0.5 font-mono text-xl font-extrabold text-amber-300">
                                    {formattedClock}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                                    Progress
                                </p>
                                <p className="mt-0.5 font-mono text-xl font-extrabold text-white">
                                    {answeredCount}/{questions.length}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                                    Pass Mark
                                </p>
                                <p className="mt-0.5 font-mono text-xl font-extrabold text-emerald-300">
                                    {attempt.passing_percentage}%
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Subtle Hero Progress Bar */}
                    {examStarted && (
                        <div className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                                className="h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${progressPercent}%`,
                                    backgroundColor:
                                        'var(--ats-accent, #38BDF8)',
                                }}
                            />
                        </div>
                    )}
                </div>

                {/* ========================================================= */}
                {/* PRE-EXAM INSTRUCTION BRIEFING CARD                        */}
                {/* ========================================================= */}
                {!examStarted && (
                    <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                        <div className="grid gap-4 sm:grid-cols-4">
                            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center">
                                <p className="text-[11px] font-semibold text-slate-500">
                                    Questions
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">
                                    {questions.length}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center">
                                <p className="text-[11px] font-semibold text-slate-500">
                                    Total Marks
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">
                                    {attempt.total_marks}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center">
                                <p className="text-[11px] font-semibold text-slate-500">
                                    Duration
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">
                                    {attempt.time_limit_minutes} min
                                </p>
                            </div>
                            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-center">
                                <p className="text-[11px] font-semibold text-emerald-700">
                                    Passing Score
                                </p>
                                <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-700">
                                    {attempt.passing_percentage}%
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 text-xs text-slate-700 sm:text-sm">
                            <p className="text-xs font-bold tracking-wider text-slate-900 uppercase">
                                Assessment Instructions &amp; Exam Rules
                            </p>
                            <ul className="space-y-3">
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>
                                        <strong>
                                            Free Question Navigation:
                                        </strong>{' '}
                                        Jump to any question at any time using
                                        the Question Navigator panel, revise
                                        answers, or flag questions to revisit
                                        before submitting.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                    <span>
                                        <strong>
                                            Unpausable Server Timer &amp;
                                            Auto-Submit:
                                        </strong>{' '}
                                        The countdown runs directly from our
                                        server and never pauses. Every answer
                                        auto-saves immediately—when time hits
                                        00:00 or if your connection drops, your
                                        saved answers are graded automatically
                                        with no confirmation needed.
                                    </span>
                                </li>
                                {proctoring.strict_proctoring && (
                                    <li className="flex items-start gap-3">
                                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                                        <span>
                                            <strong>
                                                Strict Anti-Cheat Lock:
                                            </strong>{' '}
                                            Fullscreen mode is required.
                                            Screenshots, copying,
                                            right-clicking, DevTools, and
                                            switching tabs are blocked and
                                            logged. Reaching{' '}
                                            <strong>
                                                {proctoring.max_violations}{' '}
                                                violation(s)
                                            </strong>{' '}
                                            {proctoring.auto_submit_on_cheat
                                                ? 'automatically locks & submits your exam.'
                                                : 'flags your exam for HR review.'}
                                        </span>
                                    </li>
                                )}
                            </ul>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                            <p className="text-xs text-slate-500">
                                Signed in as{' '}
                                <strong className="text-slate-700">
                                    {proctoring.candidate_email}
                                </strong>
                            </p>
                            <button
                                type="button"
                                onClick={enterProctoredExam}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #2563EB)',
                                }}
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-8 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:-translate-y-0.5 hover:brightness-110"
                            >
                                <Maximize2 className="h-4 w-4" />
                                {proctoring.strict_proctoring
                                    ? 'Enter Fullscreen & Begin Assessment'
                                    : 'Begin Assessment'}
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
                    </section>
                )}

                {/* ========================================================= */}
                {/* ACTIVE EXAM WORKSPACE                                     */}
                {/* ========================================================= */}
                {examStarted && activeQuestion && (
                    <>
                        {/* Live Anti-Cheat Warning Banner */}
                        {warningMessage && (
                            <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-5 py-3.5 text-xs font-semibold text-rose-800 shadow-xs">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                                    <span>{warningMessage}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setWarningMessage(null)}
                                    className="text-[11px] underline"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}

                        {/* 2-Column Exam Workspace: Focused Question + Interactive Question Navigator */}
                        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                            {/* Left: Active Question Stage */}
                            <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span
                                            className="rounded-lg px-3 py-1 font-mono text-xs font-bold text-white"
                                            style={{
                                                backgroundColor:
                                                    'var(--ats-accent, #2563EB)',
                                            }}
                                        >
                                            Question {currentIndex + 1} /{' '}
                                            {questions.length}
                                        </span>
                                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                            {activeQuestion.category}
                                        </span>
                                        <span className="font-mono text-[11px] font-semibold text-slate-400">
                                            {activeQuestion.marks}{' '}
                                            {activeQuestion.marks === 1
                                                ? 'mark'
                                                : 'marks'}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            toggleFlag(activeQuestion.id)
                                        }
                                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                            flaggedIds.includes(
                                                activeQuestion.id,
                                            )
                                                ? 'border-amber-300 bg-amber-50 text-amber-800'
                                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        <Flag className="h-3.5 w-3.5" />
                                        {flaggedIds.includes(activeQuestion.id)
                                            ? 'Flagged for Review'
                                            : 'Flag for Review'}
                                    </button>
                                </div>

                                <h2 className="mt-6 text-base leading-relaxed font-bold text-slate-900 sm:text-lg">
                                    {activeQuestion.question_text}
                                </h2>

                                <div className="mt-6 space-y-3">
                                    {activeQuestion.options.map((opt) => {
                                        const selected =
                                            answers[
                                                String(activeQuestion.id)
                                            ] === opt.key;
                                        return (
                                            <button
                                                key={opt.key}
                                                type="button"
                                                onClick={() =>
                                                    selectAnswer(
                                                        activeQuestion.id,
                                                        opt.key,
                                                    )
                                                }
                                                className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left text-sm transition-all ${
                                                    selected
                                                        ? 'border-[var(--ats-accent,#2563EB)] bg-sky-50/70 font-semibold text-slate-900 ring-2 ring-[var(--ats-accent,#2563EB)]/20'
                                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50/80'
                                                }`}
                                            >
                                                <span
                                                    style={
                                                        selected
                                                            ? {
                                                                  backgroundColor:
                                                                      'var(--ats-accent, #2563EB)',
                                                              }
                                                            : undefined
                                                    }
                                                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                                                        selected
                                                            ? 'text-white'
                                                            : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {opt.key}
                                                </span>
                                                <span className="flex-1 leading-snug">
                                                    {opt.text}
                                                </span>
                                                {selected && (
                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Previous / Next Controls */}
                                <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={currentIndex === 0}
                                        onClick={() =>
                                            setCurrentIndex((i) =>
                                                Math.max(0, i - 1),
                                            )
                                        }
                                        className="h-10 rounded-xl px-4 text-xs font-semibold"
                                    >
                                        <ChevronLeft className="mr-1 h-4 w-4" />
                                        Previous
                                    </Button>

                                    {currentIndex < questions.length - 1 ? (
                                        <button
                                            type="button"
                                            style={{
                                                backgroundColor:
                                                    'var(--ats-accent, #2563EB)',
                                            }}
                                            onClick={() =>
                                                setCurrentIndex((i) =>
                                                    Math.min(
                                                        questions.length - 1,
                                                        i + 1,
                                                    ),
                                                )
                                            }
                                            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-5 text-xs font-bold text-white shadow-xs transition hover:brightness-110"
                                        >
                                            Next Question
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                setConfirmSubmitOpen(true)
                                            }
                                            className="h-10 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700"
                                        >
                                            <CheckCircle2 className="mr-1.5 h-4 w-4" />
                                            Review &amp; Submit Exam
                                        </Button>
                                    )}
                                </div>
                            </section>

                            {/* Right Rail: Interactive Jump-to-Any-Question Navigator */}
                            <aside className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm lg:sticky lg:top-20">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                                    <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
                                        Question Navigator
                                    </h3>
                                    <span className="font-mono text-xs font-bold text-slate-900">
                                        {answeredCount}/{questions.length}
                                    </span>
                                </div>

                                {/* Live Status Counters */}
                                <div className="mt-3.5 grid grid-cols-3 gap-2 text-center text-[11px]">
                                    <div className="rounded-xl bg-emerald-50 py-2">
                                        <p className="font-mono text-sm font-bold text-emerald-700">
                                            {answeredCount}
                                        </p>
                                        <p className="text-emerald-700/80">
                                            Answered
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-amber-50 py-2">
                                        <p className="font-mono text-sm font-bold text-amber-700">
                                            {flaggedIds.length}
                                        </p>
                                        <p className="text-amber-700/80">
                                            Flagged
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-slate-100 py-2">
                                        <p className="font-mono text-sm font-bold text-slate-700">
                                            {unansweredCount}
                                        </p>
                                        <p className="text-slate-500">Left</p>
                                    </div>
                                </div>

                                {/* Numbered Clickable Question Palette */}
                                <div className="mt-4 grid grid-cols-5 gap-2">
                                    {questions.map((q, idx) => {
                                        const isCurrent = idx === currentIndex;
                                        const isAnswered = Boolean(
                                            answers[String(q.id)],
                                        );
                                        const isFlagged = flaggedIds.includes(
                                            q.id,
                                        );

                                        let tileClass =
                                            'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100';
                                        if (isFlagged) {
                                            tileClass =
                                                'border-amber-300 bg-amber-100 text-amber-900 font-bold';
                                        } else if (isAnswered) {
                                            tileClass =
                                                'border-emerald-500 bg-emerald-600 text-white font-bold';
                                        }

                                        return (
                                            <button
                                                key={q.id}
                                                type="button"
                                                onClick={() =>
                                                    setCurrentIndex(idx)
                                                }
                                                className={`flex h-9 items-center justify-center rounded-xl border font-mono text-xs transition ${tileClass} ${
                                                    isCurrent
                                                        ? 'ring-2 ring-[var(--ats-accent,#2563EB)] ring-offset-2'
                                                        : ''
                                                }`}
                                            >
                                                {idx + 1}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
                                    <GlassButton
                                        type="button"
                                        size="md"
                                        material="tinted"
                                        onClick={() =>
                                            setConfirmSubmitOpen(true)
                                        }
                                        disabled={submitting}
                                        icon={<CheckCircle2 />}
                                        iconPosition="start"
                                        className={`w-full ${GLASS_BTN_SUCCESS}`}
                                    >
                                        {submitting
                                            ? 'Submitting…'
                                            : 'Submit Final Exam'}
                                    </GlassButton>
                                    <p className="mt-2 text-center text-[10px] text-slate-400">
                                        Auto-submits automatically at 00:00 with
                                        no confirmation.
                                    </p>
                                </div>
                            </aside>
                        </div>
                    </>
                )}
            </main>

            {/* Manual Early Submit Confirmation Liquid Glass Alert Dialog */}
            <GlassDialog
                alert
                open={confirmSubmitOpen}
                onOpenChange={setConfirmSubmitOpen}
            >
                <GlassDialogContent>
                    <GlassDialogIcon>
                        <CheckCircle2 className="size-6 text-emerald-500" />
                    </GlassDialogIcon>
                    <GlassDialogTitle>
                        Submit Final Assessment?
                    </GlassDialogTitle>
                    <GlassDialogDescription>
                        You have answered {answeredCount} of {questions.length}{' '}
                        questions
                        {unansweredCount > 0
                            ? ` (${unansweredCount} unanswered).`
                            : '.'}{' '}
                        Once submitted, your score will be graded immediately.
                    </GlassDialogDescription>

                    <div className="mt-4">
                        <GlassSlideToConfirm
                            size="sm"
                            pendingLabel="Grading"
                            successLabel="Submitted"
                            fillClassName="bg-emerald-500/20"
                            onConfirm={async () => {
                                submitNow();
                            }}
                        >
                            Slide to submit final exam
                        </GlassSlideToConfirm>
                    </div>

                    <GlassDialogFooter>
                        <GlassDialogClose>Continue Reviewing</GlassDialogClose>
                        <GlassDialogClose
                            variant="solid"
                            disabled={submitting}
                            onClick={submitNow}
                        >
                            {submitting ? 'Grading…' : 'Submit Now'}
                        </GlassDialogClose>
                    </GlassDialogFooter>
                </GlassDialogContent>
            </GlassDialog>
        </div>
    );
}

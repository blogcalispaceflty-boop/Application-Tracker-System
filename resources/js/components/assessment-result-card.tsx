import {
    AlertTriangle,
    ArrowRight,
    Award,
    CalendarCheck,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    FileSignature,
    Play,
    RotateCcw,
    ShieldAlert,
    ShieldCheck,
    Target,
    TrendingUp,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export interface AssessmentResultAttempt {
    ulid?: string;
    department?: string;
    total_marks: number;
    scored_marks: number;
    percentage: number;
    passed: boolean;
    violations_count: number;
    flagged_for_cheating: boolean;
    auto_submitted_for_cheating: boolean;
    submitted_at: string | null;
}

interface AssessmentResultCardProps {
    attempt: AssessmentResultAttempt;
    passingPercentage: number;
    position?: string;
    bankReady?: boolean;
    interviewUnlocked?: boolean;
    nextStepLabel?: string;
    onRetake?: () => void;
    onContinueToInterview?: () => void;
}

export function AssessmentResultCard({
    attempt,
    passingPercentage,
    position,
    bankReady = true,
    interviewUnlocked = false,
    nextStepLabel = 'Continue to Offer Letter',
    onRetake,
    onContinueToInterview,
}: AssessmentResultCardProps) {
    const [animatedPercent, setAnimatedPercent] = useState(0);
    const [activeView, setActiveView] = useState<'overview' | 'next-steps'>(
        'overview',
    );
    const [detailsExpanded, setDetailsExpanded] = useState(false);

    useEffect(() => {
        const frame = window.requestAnimationFrame(() => {
            setAnimatedPercent(Math.min(100, Math.max(0, attempt.percentage)));
        });

        return () => window.cancelAnimationFrame(frame);
    }, [attempt.percentage]);

    const passed = attempt.passed;
    const autoLocked = attempt.auto_submitted_for_cheating;
    const delta = attempt.percentage - passingPercentage;
    const missedMarks = Math.max(0, attempt.total_marks - attempt.scored_marks);

    // SVG radial gauge geometry
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const dashOffset =
        circumference - (animatedPercent / 100) * circumference;

    const ringStroke = passed
        ? '#10B981'
        : autoLocked
          ? '#F59E0B'
          : '#F43F5E';

    const bannerGradient = passed
        ? 'from-emerald-500/15 via-teal-500/10 to-sky-500/10 border-emerald-200/80 dark:border-emerald-500/30'
        : autoLocked
          ? 'from-amber-500/15 via-orange-500/10 to-rose-500/10 border-amber-200/80 dark:border-amber-500/30'
          : 'from-rose-500/12 via-orange-500/8 to-amber-500/10 border-rose-200/80 dark:border-rose-500/30';

    const statusBadgeClass = passed
        ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/25'
        : autoLocked
          ? 'bg-amber-500 text-white shadow-sm shadow-amber-500/25'
          : 'bg-rose-500 text-white shadow-sm shadow-rose-500/25';

    return (
        <div
            className={`overflow-hidden rounded-2xl border bg-gradient-to-br transition-all duration-300 ${bannerGradient}`}
        >
            {/* Top Hero Row */}
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                {/* Animated Radial Gauge + Verdict */}
                <div className="flex items-center gap-5">
                    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                        <svg
                            className="h-28 w-28 -rotate-90"
                            viewBox="0 0 120 120"
                            aria-hidden="true"
                        >
                            <circle
                                cx="60"
                                cy="60"
                                r={radius}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="9"
                                className="text-slate-200/80 dark:text-slate-700/60"
                            />
                            <circle
                                cx="60"
                                cy="60"
                                r={radius}
                                fill="none"
                                stroke={ringStroke}
                                strokeWidth="9"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={dashOffset}
                                className="transition-[stroke-dashoffset] duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span
                                className={`font-mono text-2xl font-black tracking-tight tabular-nums ${
                                    passed
                                        ? 'text-emerald-700 dark:text-emerald-300'
                                        : autoLocked
                                          ? 'text-amber-700 dark:text-amber-300'
                                          : 'text-rose-700 dark:text-rose-300'
                                }`}
                            >
                                {attempt.percentage}%
                            </span>
                            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                {attempt.scored_marks}/{attempt.total_marks} pts
                            </span>
                        </div>
                    </div>

                    <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase ${statusBadgeClass}`}
                            >
                                {passed ? (
                                    <>
                                        <Award className="h-3.5 w-3.5" />
                                        Passed
                                    </>
                                ) : autoLocked ? (
                                    <>
                                        <ShieldAlert className="h-3.5 w-3.5" />
                                        Auto-Locked
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-3.5 w-3.5" />
                                        Not Passed
                                    </>
                                )}
                            </span>
                            {attempt.submitted_at && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/70 dark:bg-slate-900/60 dark:text-slate-300 dark:ring-slate-700">
                                    <Clock className="h-3 w-3 text-slate-400" />
                                    {attempt.submitted_at}
                                </span>
                            )}
                        </div>

                        <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                            {passed
                                ? 'Congratulations! You Passed the Assessment'
                                : autoLocked
                                  ? 'Assessment Auto-Submitted Due to Proctoring Violations'
                                  : `You Were ${Math.abs(delta)}% Away from Passing`}
                        </h3>

                        <p className="max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {passed
                                ? `Strong performance${position ? ` for ${position}` : ''} — you beat the ${passingPercentage}% benchmark by ${delta}%. Your result has been shared with the hiring team.`
                                : autoLocked
                                  ? `Your exam reached the maximum proctoring strike limit (${attempt.violations_count} violation${attempt.violations_count === 1 ? '' : 's'}) and was automatically locked for HR review.`
                                  : `You scored ${attempt.scored_marks} out of ${attempt.total_marks} (${attempt.percentage}%). A minimum score of ${passingPercentage}% is required to advance. You can review and retake a fresh randomized exam.`}
                        </p>
                    </div>
                </div>

                {/* Primary Interactive CTA */}
                <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                    {passed && interviewUnlocked && onContinueToInterview && (
                        <button
                            type="button"
                            onClick={onContinueToInterview}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-md shadow-emerald-600/25 transition hover:-translate-y-0.5 hover:bg-emerald-700"
                        >
                            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                            {nextStepLabel}
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    )}

                    {!passed && !autoLocked && onRetake && (
                        <button
                            type="button"
                            onClick={onRetake}
                            disabled={!bankReady}
                            style={{
                                backgroundColor: 'var(--ats-accent, #2563EB)',
                            }}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-50"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Retake Randomized Exam
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setDetailsExpanded((prev) => !prev)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-white/80 px-3 py-1.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200/80 transition hover:bg-white dark:bg-slate-900/60 dark:text-slate-200 dark:ring-slate-700"
                    >
                        {detailsExpanded
                            ? 'Hide Breakdown'
                            : 'Interactive Breakdown'}
                        {detailsExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Interactive Benchmark Progress Bar (Always visible) */}
            <div className="border-t border-white/60 bg-white/75 px-5 py-4 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-950/40">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        <Target className="h-3.5 w-3.5 text-slate-400" />
                        Score vs. Passing Benchmark ({passingPercentage}%)
                    </span>
                    <span
                        className={`font-mono font-bold ${
                            passed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                        }`}
                    >
                        {passed
                            ? `+${delta}% above pass mark`
                            : `${Math.abs(delta)}% below pass mark`}
                    </span>
                </div>

                <div className="relative mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                    <div
                        style={{ width: `${animatedPercent}%` }}
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${
                            passed
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                : autoLocked
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                                  : 'bg-gradient-to-r from-rose-500 to-orange-400'
                        }`}
                    />
                    {/* Passing threshold marker */}
                    <div
                        style={{ left: `${passingPercentage}%` }}
                        title={`Passing Threshold: ${passingPercentage}%`}
                        className="absolute top-0 bottom-0 w-0.5 bg-slate-900/80 dark:bg-white/90"
                    />
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    <span>0%</span>
                    <span>Passing Mark: {passingPercentage}%</span>
                    <span>100%</span>
                </div>
            </div>

            {/* Expandable Interactive Details & Next-Steps Switcher */}
            {detailsExpanded && (
                <div className="border-t border-slate-200/70 bg-white/90 px-5 py-4 sm:px-6 dark:border-slate-800 dark:bg-slate-950/60">
                    <div className="mb-4 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveView('overview')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                activeView === 'overview'
                                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                        >
                            Score Metrics
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveView('next-steps')}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                activeView === 'next-steps'
                                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                        >
                            What Happens Next
                        </button>
                    </div>

                    {activeView === 'overview' ? (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Correct Marks
                                </p>
                                <p className="mt-1 font-mono text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                                    {attempt.scored_marks} /{' '}
                                    {attempt.total_marks}
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Missed Marks
                                </p>
                                <p className="mt-1 font-mono text-base font-extrabold text-slate-800 dark:text-slate-200">
                                    {missedMarks}
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Department
                                </p>
                                <p className="mt-1 truncate text-xs font-bold text-slate-800 dark:text-slate-200">
                                    {attempt.department || position || 'General'}
                                </p>
                            </div>
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Proctoring Status
                                </p>
                                {attempt.flagged_for_cheating ||
                                attempt.violations_count > 0 ? (
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                                        <AlertTriangle className="h-3.5 w-3.5" />
                                        {attempt.violations_count} Violation(s)
                                    </p>
                                ) : (
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                        <ShieldCheck className="h-3.5 w-3.5" />
                                        Verified Clean
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-3">
                            {passed ? (
                                <>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-3 dark:border-emerald-500/20 dark:bg-emerald-950/30">
                                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                1. Score Verified
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                Your passing score is attached
                                                to your hiring profile.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                        <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                2. Interview Scheduling
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                HR will schedule an in-person or
                                                video interview in Step 3.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                        <FileSignature className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                3. Offer &amp; Onboarding
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                Following a successful
                                                interview, your offer unlocks
                                                here.
                                            </p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                        <Target className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                1. Aim for {passingPercentage}%+
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                Review role fundamentals before
                                                starting your next attempt.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                2. Stay in Fullscreen
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                Avoid switching tabs or windows
                                                to keep proctoring clean.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                                        <Play className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                                        <div className="text-xs">
                                            <p className="font-bold text-slate-900 dark:text-white">
                                                3. Fresh Question Set
                                            </p>
                                            <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                                Each retake draws a new
                                                randomized set of questions.
                                            </p>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}


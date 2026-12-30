import { Head, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Lock,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface Props {
    valid: boolean;
    token: string;
    candidateName: string | null;
    candidateEmail: string | null;
    position: string | null;
}

export default function SetupPassword({
    valid,
    token,
    candidateName,
    candidateEmail,
    position,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(`/portal/setup-password/${token}`);
    };

    return (
        <div className="ats-page relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-[#EEF3F8] to-slate-200/70 px-4 py-10 dark:from-[#070B12] dark:via-[#0B111E] dark:to-[#070A12]">
            <Head title="Candidate Portal Setup — ApplicantTrack ATS" />

            {/* Subtle Ambient Accent Glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
            />

            <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-900/10">
                {/* Executive Dark Header Banner (Matches /apply) */}
                <div className="relative overflow-hidden bg-gradient-to-r from-[#081726] via-[#0B293D] to-[#0B3B49] px-7 py-7 text-white">
                    <img
                        src="/images/ats/hero-banner.webp"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
                    />
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-extrabold tracking-[-0.02em] text-white">
                            ApplicantTrack <span className="text-amber-400">ATS</span>
                        </span>
                        <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs ${
                                valid
                                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                                    : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                            }`}
                        >
                            {valid ? (
                                <>
                                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                    Application Approved
                                </>
                            ) : (
                                <>
                                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                    Link Expired
                                </>
                            )}
                        </span>
                    </div>

                    <h1 className="relative z-10 mt-4 text-2xl font-extrabold tracking-tight">
                        {valid
                            ? `Welcome, ${candidateName ?? 'Candidate'}`
                            : 'Invite Link Expired'}
                    </h1>
                    <p className="relative z-10 mt-1 text-xs leading-relaxed text-slate-300">
                        {valid
                            ? `Set your password to activate your Candidate Portal and begin your proctored skills assessment for ${position ?? 'your applied role'}.`
                            : 'This one-time password setup link is invalid or has already been used. Please contact HR for a fresh invite link.'}
                    </p>
                </div>

                {/* Card Body */}
                <div className="p-7">
                    {valid ? (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Verified Email Pill */}
                            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 ring-1 ring-slate-200">
                                    <Mail className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                        Portal Login Email
                                    </p>
                                    <p className="truncate font-mono text-xs font-bold text-slate-900">
                                        {candidateEmail}
                                    </p>
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold text-slate-700"
                                >
                                    Create Password *
                                </Label>
                                <div className="relative">
                                    <Lock
                                        className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <PasswordInput
                                        id="password"
                                        required
                                        minLength={8}
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder="Minimum 8 characters"
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-sm shadow-2xs transition focus-visible:border-[var(--ats-accent,#2563EB)] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[var(--ats-accent,#2563EB)]/15 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-white dark:focus-visible:bg-slate-900"
                                    />
                                </div>
                                {errors.password && (
                                    <p className="text-xs font-medium text-rose-600">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="text-xs font-semibold text-slate-700"
                                >
                                    Confirm Password *
                                </Label>
                                <div className="relative">
                                    <Lock
                                        className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <PasswordInput
                                        id="password_confirmation"
                                        required
                                        minLength={8}
                                        value={data.password_confirmation}
                                        onChange={(e) =>
                                            setData('password_confirmation', e.target.value)
                                        }
                                        placeholder="Re-enter your password"
                                        className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-10 text-sm shadow-2xs transition focus-visible:border-[var(--ats-accent,#2563EB)] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[var(--ats-accent,#2563EB)]/15 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-white dark:focus-visible:bg-slate-900"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
                                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition-all hover:-translate-y-0.5 hover:opacity-95 disabled:pointer-events-none disabled:opacity-60"
                            >
                                {processing ? (
                                    <Spinner />
                                ) : (
                                    <>
                                        <span>Activate Account &amp; Open Portal</span>
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                                    </>
                                )}
                            </button>

                            <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] font-medium text-slate-500">
                                <ShieldCheck
                                    className="h-3.5 w-3.5 text-emerald-600"
                                    aria-hidden="true"
                                />
                                One-time encrypted invite · Instant access to your Candidate Portal
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4 text-center">
                            <p className="text-xs leading-relaxed text-slate-600">
                                Already set your password? Sign in directly with your email and password to access your Candidate Portal.
                            </p>
                            <a
                                href="/"
                                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
                                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-md transition hover:opacity-95"
                            >
                                Go to Sign In
                                <ArrowRight className="h-4 w-4" />
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

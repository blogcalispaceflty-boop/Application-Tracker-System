import { Head, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Lock,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import { GlassActionButton, GlassButton } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import {
    GLASS_BTN_PRIMARY,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';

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

    const activateAccount = () =>
        new Promise<void>((resolve, reject) => {
            post(`/portal/setup-password/${token}`, {
                onSuccess: () => {
                    toast.success('Account activated! Opening your portal.');
                    resolve();
                },
                onError: () => {
                    toast.error('Please check your password fields.');
                    reject(new Error('Activation failed'));
                },
            });
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void activateAccount().catch(() => {});
    };

    return (
        <div className="ats-page relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-[#EEF3F8] to-slate-200/70 px-4 py-10 dark:from-[#070B12] dark:via-[#0B111E] dark:to-[#070A12]">
            <Head title="Candidate Portal Setup — ApplicantTrack ATS" />

            {/* Ambient colour glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl"
            />

            <div className="ats-surface relative z-10 w-full max-w-lg overflow-hidden rounded-3xl shadow-2xl shadow-slate-900/10 dark:shadow-black/50">
                {/* Executive Dark Header Banner */}
                <div className="relative overflow-hidden bg-gradient-to-r from-[#081726] via-[#0B293D] to-[#0B3B49] px-7 py-7 text-white">
                    <img
                        src="/images/ats/hero-banner.webp"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
                    />
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold tracking-[-0.02em] text-white">
                                ApplicantTrack{' '}
                                <span className="text-amber-400">ATS</span>
                            </span>
                        </div>
                        <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                valid
                                    ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300'
                                    : 'border-rose-400/30 bg-rose-500/15 text-rose-200'
                            }`}
                        >
                            {valid ? (
                                <>
                                    <CheckCircle2
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
                                    Application Approved
                                </>
                            ) : (
                                <>
                                    <AlertTriangle
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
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
                            <div className="flex items-center gap-3 rounded-2xl border border-black/8 bg-black/[0.03] px-4 py-3 text-xs dark:border-white/10 dark:bg-white/[0.04]">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 ring-1 ring-black/10 dark:bg-neutral-800 dark:text-slate-300 dark:ring-white/10">
                                    <Mail
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                        Portal Login Email
                                    </p>
                                    <p className="truncate font-mono text-xs font-bold text-slate-900 dark:text-white">
                                        {candidateEmail}
                                    </p>
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Create Password *
                                </Label>
                                <PasswordInput
                                    id="password"
                                    required
                                    minLength={8}
                                    size="lg"
                                    value={data.password}
                                    onChange={(e) =>
                                        setData('password', e.target.value)
                                    }
                                    start={<Lock />}
                                    placeholder="Minimum 8 characters"
                                    className="w-full"
                                />
                                {errors.password && (
                                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                >
                                    Confirm Password *
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    required
                                    minLength={8}
                                    size="lg"
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    start={<Lock />}
                                    placeholder="Re-enter your password"
                                    className="w-full"
                                />
                            </div>

                            <GlassActionButton
                                type="button"
                                size="lg"
                                material="tinted"
                                disabled={processing}
                                pendingLabel="Activating"
                                successLabel="Activated"
                                errorLabel="Try again"
                                onAction={activateAccount}
                                sweep={{
                                    from: 'center',
                                    colors: getActiveSweepColors(),
                                }}
                                className={`w-full ${GLASS_BTN_PRIMARY}`}
                            >
                                Activate Account &amp; Open Portal
                            </GlassActionButton>

                            <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                <ShieldCheck
                                    className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                                    aria-hidden="true"
                                />
                                One-time encrypted invite · Instant access to
                                your Candidate Portal
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4 text-center">
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                Already set your password? Sign in directly with
                                your email and password to access your Candidate
                                Portal.
                            </p>
                            <GlassButton
                                asChild
                                size="lg"
                                material="tinted"
                                icon={<ArrowRight />}
                                className={`w-full ${GLASS_BTN_PRIMARY}`}
                            >
                                <a href="/">Go to Sign In</a>
                            </GlassButton>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

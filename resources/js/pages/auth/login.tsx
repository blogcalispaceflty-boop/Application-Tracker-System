import { Head, Link, useForm } from '@inertiajs/react';
import { CheckCircle2, Lock, Mail, ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import { GlassActionButton } from '@/components/liquid-glass';
import { Checkbox } from '@/components/liquid-glass/controls/Checkbox';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_PRIMARY,
    GLASS_INPUT_OPTICS,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const { glassMode } = useAtsTheme();
    const { data, setData, post, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submitLogin = () =>
        new Promise<void>((resolve, reject) => {
            post(store.url(), {
                onSuccess: () => {
                    reset('password');
                    toast.success('Welcome back to ApplicantTrack ATS.');
                    resolve();
                },
                onError: () => {
                    reset('password');
                    toast.error('Please check your email and password.');
                    reject(new Error('Authentication failed'));
                },
            });
        });

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void submitLogin().catch(() => {});
    };

    return (
        <>
            <Head title="Sign In — ApplicantTrack ATS" />

            {status && (
                <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-950/35 dark:text-emerald-200">
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                    <span>{status}</span>
                </div>
            )}

            <form
                onSubmit={handleFormSubmit}
                className="flex flex-col gap-5"
                noValidate
            >
                <div className="space-y-4">
                    {/* Email Input — 48px pill matching PasswordInput */}
                    <div className="space-y-2">
                        <Label
                            htmlFor="email"
                            className="text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
                        >
                            Email Address
                        </Label>
                        <GlassInput
                            id="email"
                            type="email"
                            name="email"
                            required
                            autoFocus
                            clearable={false}
                            optics={GLASS_INPUT_OPTICS}
                            tabIndex={1}
                            autoComplete="email"
                            placeholder="you@company.com"
                            size="lg"
                            start={<Mail />}
                            value={data.email}
                            onValueChange={(value) => setData('email', value)}
                            className="w-full"
                        />
                        <InputError message={errors.email} />
                    </div>

                    {/* Password Input — 48px pill matching Email */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="password"
                                className="text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
                            >
                                Password
                            </Label>
                            {canResetPassword && (
                                <Link
                                    href={request()}
                                    className="text-xs font-semibold text-[var(--ats-accent,#2563EB)] transition hover:opacity-80 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ats-accent,#2563EB)]"
                                    tabIndex={5}
                                >
                                    Forgot password?
                                </Link>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            name="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            size="lg"
                            start={<Lock />}
                            value={data.password}
                            onValueChange={(value) =>
                                setData('password', value)
                            }
                            className="w-full"
                        />
                        <InputError message={errors.password} />
                    </div>

                    {/* Remember Me — Liquid Glass Checkbox renders its own label */}
                    <div className="pt-0.5">
                        <Checkbox
                            checked={data.remember}
                            onChange={(checked) => setData('remember', checked)}
                            label="Keep me signed in"
                            size="sm"
                        />
                    </div>

                    {/* Primary Liquid Glass Action Button with Full-Screen Sweep */}
                    <div className="space-y-3 pt-1.5">
                        <GlassActionButton
                            type="button"
                            tabIndex={4}
                            data-test="login-button"
                            size="lg"
                            material="tinted"
                            pendingLabel="Signing in"
                            successLabel="Welcome"
                            errorLabel="Try again"
                            onAction={submitLogin}
                            sweep={
                                glassMode
                                    ? {
                                          from: 'center',
                                          colors: getActiveSweepColors(),
                                      }
                                    : undefined
                            }
                            className={`w-full ${GLASS_BTN_PRIMARY}`}
                        >
                            Sign in to Workspace
                        </GlassActionButton>

                        <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                            <ShieldCheck className="size-3.5 text-emerald-500" />
                            <span>
                                256-bit TLS encrypted · HR Admin &amp; Candidate
                                Portal
                            </span>
                        </p>
                    </div>
                </div>
            </form>
        </>
    );
}

Login.layout = {
    title: 'Welcome back',
    description: 'Sign in with your HR Admin or Candidate Portal credentials.',
};

import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import { GlassActionButton } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Label } from '@/components/ui/label';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_PRIMARY,
    GLASS_INPUT_OPTICS,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    const { glassMode } = useAtsTheme();
    const { data, setData, post, errors } = useForm({
        email: '',
    });

    const sendResetLink = () =>
        new Promise<void>((resolve, reject) => {
            post(email.url(), {
                onSuccess: () => {
                    toast.success('Password reset link sent to your email.');
                    resolve();
                },
                onError: () => {
                    toast.error('Please enter a valid account email address.');
                    reject(new Error('Reset link request failed'));
                },
            });
        });

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void sendResetLink().catch(() => {});
    };

    return (
        <>
            <Head title="Forgot password — ApplicantTrack ATS" />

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
                        autoComplete="email"
                        autoFocus
                        clearable={false}
                        optics={GLASS_INPUT_OPTICS}
                        size="lg"
                        start={<Mail />}
                        placeholder="you@company.com"
                        value={data.email}
                        onValueChange={(value) => setData('email', value)}
                        className="w-full"
                    />
                    <InputError message={errors.email} />
                </div>

                <GlassActionButton
                    type="button"
                    size="lg"
                    material="tinted"
                    pendingLabel="Sending link"
                    successLabel="Link sent"
                    errorLabel="Try again"
                    onAction={sendResetLink}
                    data-test="email-password-reset-link-button"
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
                    Email password reset link
                </GlassActionButton>

                <div className="flex justify-center pt-1">
                    <Link
                        href={login()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-[var(--ats-accent,#2563EB)] dark:text-slate-400 dark:hover:text-white"
                    >
                        <ArrowLeft className="size-3.5" />
                        Back to sign in
                    </Link>
                </div>
            </form>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Reset your password',
    description:
        'Enter the email associated with your account and we will send a secure reset link.',
};

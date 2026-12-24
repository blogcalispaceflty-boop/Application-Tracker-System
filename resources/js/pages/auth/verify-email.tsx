import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, LogOut, MailCheck } from 'lucide-react';
import { GlassActionButton, GlassButton } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    const { glassMode } = useAtsTheme();
    const { post } = useForm({});

    const resendVerification = () =>
        new Promise<void>((resolve, reject) => {
            post(send.url(), {
                onSuccess: () => {
                    toast.success('Verification email sent.');
                    resolve();
                },
                onError: () => {
                    toast.error('Could not resend verification email.');
                    reject(new Error('Verification resend failed'));
                },
            });
        });

    return (
        <>
            <Head title="Email verification — ApplicantTrack ATS" />

            <div className="space-y-5">
                <div className="flex items-start gap-3 rounded-2xl border border-black/[0.07] bg-slate-50/90 p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ats-accent,#2563EB)]/12 text-[var(--ats-accent,#2563EB)]">
                        <MailCheck className="size-4" />
                    </span>
                    <div className="space-y-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        <p className="font-semibold text-slate-900 dark:text-white">
                            Check your inbox
                        </p>
                        <p>
                            We sent a verification link to your email address.
                            Click the link to activate your account.
                        </p>
                    </div>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-950/35 dark:text-emerald-200">
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                        <span>
                            A new verification link has been sent to the email
                            address you provided during registration.
                        </span>
                    </div>
                )}

                <div className="flex flex-col gap-3">
                    <GlassActionButton
                        type="button"
                        size="lg"
                        material="tinted"
                        pendingLabel="Sending"
                        successLabel="Email sent"
                        errorLabel="Try again"
                        onAction={resendVerification}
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
                        Resend verification email
                    </GlassActionButton>

                    <GlassButton
                        type="button"
                        size="md"
                        material="clear"
                        iconPosition="start"
                        icon={<LogOut className="size-4" />}
                        onClick={() => router.post(logout.url())}
                        className={`w-full ${GLASS_BTN_SUBTLE}`}
                    >
                        Log out
                    </GlassButton>
                </div>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Verify your email',
    description:
        'One quick step before entering your ApplicantTrack ATS workspace.',
};

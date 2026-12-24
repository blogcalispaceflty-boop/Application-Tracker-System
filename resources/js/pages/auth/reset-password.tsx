import { Head, useForm } from '@inertiajs/react';
import { Lock, Mail } from 'lucide-react';
import InputError from '@/components/input-error';
import { GlassActionButton } from '@/components/liquid-glass';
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
import { update } from '@/routes/password';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({ token, email, passwordRules }: Props) {
    const { glassMode } = useAtsTheme();
    const { data, setData, post, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submitReset = () =>
        new Promise<void>((resolve, reject) => {
            post(update.url(), {
                onSuccess: () => {
                    reset('password', 'password_confirmation');
                    toast.success('Your password has been updated.');
                    resolve();
                },
                onError: () => {
                    reset('password', 'password_confirmation');
                    toast.error('Please check your new password fields.');
                    reject(new Error('Password reset failed'));
                },
            });
        });

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void submitReset().catch(() => {});
    };

    return (
        <>
            <Head title="Reset password — ApplicantTrack ATS" />

            <form
                onSubmit={handleFormSubmit}
                className="flex flex-col gap-4"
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
                        autoComplete="email"
                        value={data.email}
                        clearable={false}
                        optics={GLASS_INPUT_OPTICS}
                        size="lg"
                        start={<Mail />}
                        className="w-full opacity-80"
                        readOnly
                    />
                    <InputError message={errors.email} />
                </div>

                <div className="space-y-2">
                    <Label
                        htmlFor="password"
                        className="text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
                    >
                        New Password
                    </Label>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        size="lg"
                        className="w-full"
                        autoFocus
                        start={<Lock />}
                        placeholder="Create a strong password"
                        passwordrules={passwordRules}
                        value={data.password}
                        onValueChange={(value) => setData('password', value)}
                    />
                    <InputError message={errors.password} />
                </div>

                <div className="space-y-2">
                    <Label
                        htmlFor="password_confirmation"
                        className="text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-200"
                    >
                        Confirm New Password
                    </Label>
                    <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        autoComplete="new-password"
                        size="lg"
                        className="w-full"
                        start={<Lock />}
                        placeholder="Re-enter your new password"
                        passwordrules={passwordRules}
                        value={data.password_confirmation}
                        onValueChange={(value) =>
                            setData('password_confirmation', value)
                        }
                    />
                    <InputError message={errors.password_confirmation} />
                </div>

                <div className="pt-2">
                    <GlassActionButton
                        type="button"
                        size="lg"
                        material="tinted"
                        pendingLabel="Updating"
                        successLabel="Updated"
                        errorLabel="Try again"
                        onAction={submitReset}
                        data-test="reset-password-button"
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
                        Reset password
                    </GlassActionButton>
                </div>
            </form>
        </>
    );
}

ResetPassword.layout = {
    title: 'Choose a new password',
    description:
        'Enter and confirm your new password to regain access to your workspace.',
};

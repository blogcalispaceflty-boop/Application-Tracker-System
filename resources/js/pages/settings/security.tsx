import { Head, useForm } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { GlassActionButton } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import {
    GLASS_BTN_PRIMARY,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';

// oxfmt-ignore
type Props = {
    passwordRules: string;
};

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const { data, setData, put, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = () =>
        new Promise<void>((resolve, reject) => {
            put(SecurityController.update.url(), {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    toast.success('Password updated securely.');
                    resolve();
                },
                onError: (errs) => {
                    reset('password', 'password_confirmation', 'current_password');
                    if (errs.password) {
                        passwordInput.current?.focus();
                    }
                    if (errs.current_password) {
                        currentPasswordInput.current?.focus();
                    }
                    toast.error('Could not update password. Please check the fields.');
                    reject(new Error('Password update failed'));
                },
            });
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void updatePassword().catch(() => {});
    };

    return (
        <>
            <Head title="Security settings" />

            <section className="ats-surface space-y-6 p-6 sm:p-7">
                <Heading
                    variant="small"
                    title="Update password"
                    description="Ensure your account is using a long, random password to stay secure"
                />

                <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
                    <div className="grid gap-2">
                        <Label htmlFor="current_password">
                            Current password
                        </Label>

                        <PasswordInput
                            id="current_password"
                            ref={currentPasswordInput}
                            name="current_password"
                            value={data.current_password}
                            onValueChange={(value) =>
                                setData('current_password', value)
                            }
                            className="w-full"
                            autoComplete="current-password"
                            start={<Lock />}
                            placeholder="Current password"
                        />

                        <InputError message={errors.current_password} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password">New password</Label>

                        <PasswordInput
                            id="password"
                            ref={passwordInput}
                            name="password"
                            value={data.password}
                            onValueChange={(value) =>
                                setData('password', value)
                            }
                            className="w-full"
                            autoComplete="new-password"
                            start={<Lock />}
                            placeholder="New password"
                            passwordrules={props.passwordRules}
                        />

                        <InputError message={errors.password} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password_confirmation">
                            Confirm password
                        </Label>

                        <PasswordInput
                            id="password_confirmation"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            onValueChange={(value) =>
                                setData('password_confirmation', value)
                            }
                            className="w-full"
                            autoComplete="new-password"
                            start={<Lock />}
                            placeholder="Confirm password"
                            passwordrules={props.passwordRules}
                        />

                        <InputError message={errors.password_confirmation} />
                    </div>

                    <div className="flex items-center gap-4 pt-1">
                        <GlassActionButton
                            type="button"
                            material="tinted"
                            pendingLabel="Updating"
                            successLabel="Updated"
                            errorLabel="Try again"
                            resetAfter={2200}
                            onAction={updatePassword}
                            sweep={{
                                from: 'bottom',
                                colors: getActiveSweepColors(),
                            }}
                            className={GLASS_BTN_PRIMARY}
                            data-test="update-password-button"
                        >
                            Update Password
                        </GlassActionButton>
                    </div>
                </form>
            </section>
        </>
    );
}

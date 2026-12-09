import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Mail, User } from 'lucide-react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { GlassActionButton } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Label } from '@/components/ui/label';
import {
    GLASS_BTN_PRIMARY,
    getActiveSweepColors,
} from '@/lib/liquid-glass-theme';
import { send } from '@/routes/verification';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const { data, setData, patch, errors } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const saveProfile = () =>
        new Promise<void>((resolve, reject) => {
            patch(ProfileController.update.url(), {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Profile updated successfully.');
                    resolve();
                },
                onError: () => {
                    toast.error('Please fix the highlighted profile fields.');
                    reject(new Error('Profile update failed'));
                },
            });
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        void saveProfile().catch(() => {});
    };

    return (
        <>
            <Head title="Profile settings" />

            <section className="ats-surface space-y-6 p-6 sm:p-7">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your name and email address"
                />

                <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Name</Label>

                        <GlassInput
                            id="name"
                            className="w-full"
                            clearable={false}
                            value={data.name}
                            onValueChange={(value) => setData('name', value)}
                            name="name"
                            required
                            autoComplete="name"
                            start={<User />}
                            placeholder="Full name"
                        />

                        <InputError className="mt-1" message={errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>

                        <GlassInput
                            id="email"
                            type="email"
                            className="w-full"
                            clearable={false}
                            value={data.email}
                            onValueChange={(value) => setData('email', value)}
                            name="email"
                            required
                            autoComplete="username"
                            start={<Mail />}
                            placeholder="Email address"
                        />

                        <InputError className="mt-1" message={errors.email} />
                    </div>

                    {mustVerifyEmail && auth.user.email_verified_at === null && (
                        <div>
                            <p className="-mt-2 text-sm text-muted-foreground">
                                Your email address is unverified.{' '}
                                <Link
                                    href={send()}
                                    as="button"
                                    className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                >
                                    Click here to re-send the verification
                                    email.
                                </Link>
                            </p>

                            {status === 'verification-link-sent' && (
                                <div className="mt-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                    A new verification link has been sent to
                                    your email address.
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center gap-4 pt-1">
                        <GlassActionButton
                            type="button"
                            material="tinted"
                            pendingLabel="Saving"
                            successLabel="Saved"
                            errorLabel="Try again"
                            resetAfter={2200}
                            onAction={saveProfile}
                            sweep={{
                                from: 'bottom',
                                colors: getActiveSweepColors(),
                            }}
                            className={GLASS_BTN_PRIMARY}
                            data-test="update-profile-button"
                        >
                            Save Changes
                        </GlassActionButton>
                    </div>
                </form>
            </section>

            <section className="ats-surface p-6 sm:p-7">
                <DeleteUser />
            </section>
        </>
    );
}

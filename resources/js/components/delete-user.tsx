import { Form } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogIcon,
    GlassDialogTitle,
    GlassDialogTrigger,
} from '@/components/liquid-glass/glass-dialog';
import PasswordInput from '@/components/password-input';
import { Label } from '@/components/ui/label';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import { GLASS_BTN_DANGER } from '@/lib/liquid-glass-theme';
import RegularDeleteUser from '@/regular/components/delete-user';

export default function DeleteUser() {
    const { glassMode } = useAtsTheme();
    const passwordInput = useRef<HTMLInputElement>(null);

    if (!glassMode) {
        return <RegularDeleteUser />;
    }

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Delete account"
                description="Delete your account and all of its resources"
            />
            <div className="space-y-4 rounded-2xl border border-rose-200/80 bg-rose-50/80 p-5 dark:border-rose-500/20 dark:bg-rose-950/20">
                <div className="relative space-y-0.5 text-rose-700 dark:text-rose-200">
                    <p className="font-semibold">Warning</p>
                    <p className="text-sm opacity-90">
                        Please proceed with caution, this cannot be undone.
                    </p>
                </div>

                <GlassDialog alert>
                    <GlassDialogTrigger
                        material="tinted"
                        className={GLASS_BTN_DANGER}
                        data-test="delete-user-button"
                    >
                        Delete Account
                    </GlassDialogTrigger>
                    <GlassDialogContent>
                        <GlassDialogIcon>
                            <AlertTriangle className="size-6 text-rose-500" />
                        </GlassDialogIcon>
                        <GlassDialogTitle>
                            Delete your account permanently?
                        </GlassDialogTitle>
                        <GlassDialogDescription>
                            All of your resources and data will be permanently
                            removed. Enter your password to confirm.
                        </GlassDialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="mt-4 space-y-4"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password"
                                            className="sr-only"
                                        >
                                            Password
                                        </Label>

                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            ref={passwordInput}
                                            placeholder="Password"
                                            autoComplete="current-password"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <GlassDialogFooter>
                                        <GlassDialogClose
                                            onClick={() =>
                                                resetAndClearErrors()
                                            }
                                        >
                                            Cancel
                                        </GlassDialogClose>
                                        <GlassDialogClose
                                            type="submit"
                                            variant="solid"
                                            disabled={processing}
                                            data-test="confirm-delete-user-button"
                                        >
                                            Delete Account
                                        </GlassDialogClose>
                                    </GlassDialogFooter>
                                </>
                            )}
                        </Form>
                    </GlassDialogContent>
                </GlassDialog>
            </div>
        </div>
    );
}

import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { GLASS_BTN_SUBTLE } from '@/lib/liquid-glass-theme';
import { toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { permissions } from '@/routes/ats';
import { dashboard as candidatePortal } from '@/routes/portal';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { Auth } from '@/types';

const settingsItems = [
    {
        value: 'profile',
        title: 'Profile',
        href: editProfile(),
        icon: UserRound,
    },
    {
        value: 'security',
        title: 'Security',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    {
        value: 'appearance',
        title: 'Appearance',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const isCandidate = auth.user.role === 'candidate';

    const activeTab =
        settingsItems.find((item) => isCurrentUrl(item.href))?.value ??
        'profile';

    return (
        <div className="min-h-full">
            <AtsHeroBanner
                title="Account Settings"
                subtitle="Manage your profile, password, and Liquid Glass display preferences."
                badge="Settings"
                actions={
                    isCandidate ? (
                        <GlassButton
                            asChild
                            size="md"
                            tint={0.35}
                            icon={<ArrowLeft />}
                            iconPosition="start"
                        >
                            <Link href={candidatePortal()}>
                                Candidate Portal
                            </Link>
                        </GlassButton>
                    ) : (
                        <GlassButton asChild size="md" tint={0.35}>
                            <Link href={permissions()}>Workspace Settings</Link>
                        </GlassButton>
                    )
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-6 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <GlassTabs
                        aria-label="Account settings sections"
                        value={activeTab}
                        onValueChange={(val) => {
                            const target = settingsItems.find(
                                (item) => item.value === val,
                            );
                            if (target) {
                                router.visit(toUrl(target.href));
                            }
                        }}
                        options={settingsItems.map((item) => ({
                            value: item.value,
                            label: item.title,
                        }))}
                    />

                    <div className="sm:hidden">
                        {isCandidate ? (
                            <GlassButton
                                asChild
                                size="md"
                                material="tinted"
                                icon={<ArrowLeft />}
                                iconPosition="start"
                                className={GLASS_BTN_SUBTLE}
                            >
                                <Link href={candidatePortal()}>Portal</Link>
                            </GlassButton>
                        ) : (
                            <GlassButton
                                asChild
                                size="md"
                                material="tinted"
                                className={GLASS_BTN_SUBTLE}
                            >
                                <Link href={permissions()}>Permissions</Link>
                            </GlassButton>
                        )}
                    </div>
                </div>

                <div className="min-w-0 space-y-4">{children}</div>
            </div>
        </div>
    );
}

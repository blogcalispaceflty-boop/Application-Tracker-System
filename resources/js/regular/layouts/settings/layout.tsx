import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Palette, ShieldCheck, UserRound } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { permissions } from '@/routes/ats';
import { dashboard as candidatePortal } from '@/routes/portal';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { Auth } from '@/types';

const settingsItems = [
    { title: 'Profile', href: editProfile(), icon: UserRound },
    { title: 'Security', href: editSecurity(), icon: ShieldCheck },
    { title: 'Appearance', href: editAppearance(), icon: Palette },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { auth } = usePage<{ auth: Auth }>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const isCandidate = auth.user.role === 'candidate';

    return (
        <div
            className={
                isCandidate
                    ? 'ats-page ats-canvas min-h-screen text-slate-900 dark:text-slate-100'
                    : 'min-h-full'
            }
        >
            <AtsHeroBanner
                title="Account Settings"
                subtitle="Manage your profile, password, and display preferences."
            />

            <div className="ats-enter mx-auto grid w-full max-w-[1560px] gap-4 px-5 py-5 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
                <nav
                    className="ats-surface flex flex-wrap items-start gap-1 p-2 lg:flex-col"
                    aria-label="Account settings"
                >
                    {settingsItems.map(({ title, href, icon: Icon }) => {
                        const current = isCurrentUrl(href);

                        return (
                            <Link
                                key={toUrl(href)}
                                href={href}
                                aria-current={current ? 'page' : undefined}
                                className={cn(
                                    'flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:w-full',
                                    current
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-foreground hover:bg-muted',
                                )}
                            >
                                <Icon
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {title}
                            </Link>
                        );
                    })}
                    {isCandidate ? (
                        <Link
                            href={candidatePortal()}
                            className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:w-full"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Candidate Portal
                        </Link>
                    ) : (
                        <Link
                            href={permissions()}
                            className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:w-full"
                        >
                            Workspace Settings
                        </Link>
                    )}
                </nav>
                <div className="min-w-0 space-y-4">{children}</div>
            </div>
        </div>
    );
}

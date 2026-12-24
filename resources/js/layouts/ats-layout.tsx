import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    Archive,
    Bell,
    Briefcase,
    ChevronDown,
    ClipboardCheck,
    ExternalLink,
    FileSignature,
    FileSpreadsheet,
    Home,
    Inbox,
    LogOut,
    Menu,
    Moon,
    Palette,
    Search,
    Settings,
    Sun,
    UserCog,
    UserPlus,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { AtsBrandLogo } from '@/components/ats-logo';
import { NavBadge, toLifecycleCounts } from '@/components/ats-nav-badge';
import type { LifecycleCounts } from '@/components/ats-nav-badge';
import { GlassButton } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import {
    GlassPopover,
    GlassPopoverContent,
    GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover';
import { toast } from '@/components/liquid-glass/glass-toast';
import { NotificationPanel } from '@/components/notification-panel';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_DANGER,
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
    sweepThemeChange,
    sweepVisit,
} from '@/lib/liquid-glass-theme';
import RegularAtsLayout, {
    AtsHeroBanner as RegularAtsHeroBanner,
} from '@/regular/layouts/ats-layout';

interface SharedAuthUser {
    name?: string;
    email?: string;
}

interface PagePropsWithAuth {
    auth?: {
        user?: SharedAuthUser | null;
    };
    lifecycle?: Partial<LifecycleCounts>;
    [key: string]: unknown;
}

interface LiveNotificationItem {
    id: string;
    title: string;
    subtitle: string;
    stage: string;
    source: string;
    time: string;
    href: string;
}

const READ_STORAGE_KEY = 'ats_read_notifications';
const DISMISSED_STORAGE_KEY = 'ats_dismissed_notifications';

function ThemeModeButtonContent() {
    const { mode } = useAtsTheme();

    return (
        <span className="inline-flex items-center gap-1.5">
            {mode === 'light' ? (
                <Sun className="size-4 text-amber-500" />
            ) : (
                <Moon className="size-4 text-sky-400" />
            )}
            <span className="hidden text-xs font-semibold uppercase md:inline">
                {mode === 'amoled' ? 'AMOLED' : mode}
            </span>
        </span>
    );
}

export function AtsHeroBanner({
    title,
    subtitle,
    badge,
    actions,
}: {
    title: string;
    subtitle: string;
    badge?: string;
    actions?: ReactNode;
}) {
    const { glassMode } = useAtsTheme();

    if (!glassMode) {
        return (
            <RegularAtsHeroBanner
                title={title}
                subtitle={subtitle}
                badge={badge}
                actions={actions}
            />
        );
    }

    return (
        <div className="relative h-28 overflow-hidden bg-[#081726] sm:h-32">
            <img
                src="/images/ats/hero-banner.webp"
                alt="Applicant Tracking System"
                className="absolute inset-0 h-full w-full scale-[1.01] object-cover object-center"
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'linear-gradient(90deg, color-mix(in srgb, var(--ats-sidebar-bg) 95%, transparent) 0%, color-mix(in srgb, var(--ats-sidebar-bg) 80%, var(--ats-accent) 20%) 55%, color-mix(in srgb, var(--ats-accent) 28%, transparent) 100%)',
                }}
            />
            <div
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{
                    background:
                        'linear-gradient(90deg, var(--ats-accent-pill), transparent 75%)',
                }}
            />

            <div className="relative mx-auto flex h-full max-w-[1560px] items-center justify-between gap-4 px-5 sm:px-6">
                <div
                    className="max-w-2xl border-l-[3px] pl-4"
                    style={{ borderColor: 'var(--ats-accent-pill)' }}
                >
                    {badge && (
                        <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase shadow-[0_1px_0_rgba(255,255,255,0.25)_inset]">
                            <span
                                className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                                aria-hidden="true"
                            />
                            {badge}
                        </span>
                    )}
                    <h1 className="text-xl font-bold tracking-tight text-balance text-white drop-shadow-xs sm:text-2xl">
                        {title}
                    </h1>
                    <p className="mt-0.5 text-xs text-slate-200/90 sm:text-[13px]">
                        {subtitle}
                    </p>
                </div>

                {actions && (
                    <div className="hidden shrink-0 items-center gap-2 sm:flex">
                        {actions}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function AtsLayout({ children }: PropsWithChildren) {
    const { glassMode } = useAtsTheme();

    if (!glassMode) {
        return <RegularAtsLayout>{children}</RegularAtsLayout>;
    }

    return <LiquidGlassAtsLayout>{children}</LiquidGlassAtsLayout>;
}

function LiquidGlassAtsLayout({ children }: PropsWithChildren) {
    const page = usePage<PagePropsWithAuth>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const lifecycle = page.props.lifecycle;
    const { mode, cycleMode } = useAtsTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [onboardingOpen, setOnboardingOpen] = useState(true);
    const [notifications, setNotifications] = useState<LiveNotificationItem[]>(
        [],
    );
    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const [liveCounts, setLiveCounts] = useState<LifecycleCounts>(() =>
        toLifecycleCounts(lifecycle),
    );

    useEffect(() => {
        if (lifecycle) {
            setLiveCounts(toLifecycleCounts(lifecycle));
        }
    }, [lifecycle]);

    const [readIds, setReadIds] = useState<string[]>(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const raw = window.localStorage.getItem(READ_STORAGE_KEY);
            return raw ? (JSON.parse(raw) as string[]) : [];
        } catch {
            return [];
        }
    });

    const [dismissedIds, setDismissedIds] = useState<string[]>(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const raw = window.localStorage.getItem(DISMISSED_STORAGE_KEY);
            return raw ? (JSON.parse(raw) as string[]) : [];
        } catch {
            return [];
        }
    });

    const lastSeenIdRef = useRef<number | null>(null);

    const fetchLiveNotifications = useCallback(async (showToast = false) => {
        setLoadingNotifications(true);
        try {
            const response = await fetch('/notifications/live', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            if (!response.ok) {
                return;
            }
            const json = (await response.json()) as {
                items?: Array<
                    LiveNotificationItem & {
                        numeric_id?: number;
                        unread?: boolean;
                    }
                >;
                latest_id?: number;
                lifecycle?: Partial<LifecycleCounts>;
            };
            if (Array.isArray(json.items)) {
                setNotifications(json.items);

                const latestId = json.latest_id ?? 0;
                if (
                    lastSeenIdRef.current !== null &&
                    latestId > lastSeenIdRef.current
                ) {
                    const fresh = json.items.filter(
                        (item) =>
                            (item.numeric_id ?? 0) >
                            (lastSeenIdRef.current ?? 0),
                    );
                    fresh.slice(0, 2).forEach((item) => {
                        toast.info(item.title, {
                            description: item.subtitle,
                        });
                    });
                }
                lastSeenIdRef.current = latestId;

                if (showToast) {
                    toast.success(
                        'Notifications & counts synced in real time.',
                    );
                }
            }
            if (json.lifecycle) {
                setLiveCounts(toLifecycleCounts(json.lifecycle));
            }
        } catch {
            // Silent retry on next poll interval
        } finally {
            setLoadingNotifications(false);
        }
    }, []);

    useEffect(() => {
        void fetchLiveNotifications(false);
        const timer = window.setInterval(() => {
            void fetchLiveNotifications(false);
        }, 8000);

        return () => window.clearInterval(timer);
    }, [fetchLiveNotifications]);

    const persistReadIds = (next: string[]) => {
        setReadIds(next);
        try {
            window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next));
        } catch {
            // Ignore storage quota errors
        }
    };

    const persistDismissedIds = (next: string[]) => {
        setDismissedIds(next);
        try {
            window.localStorage.setItem(
                DISMISSED_STORAGE_KEY,
                JSON.stringify(next),
            );
        } catch {
            // Ignore storage quota errors
        }
    };

    const visibleNotifications = notifications.filter(
        (item) => !dismissedIds.includes(item.id),
    );

    const markRead = (id: string) => {
        if (!readIds.includes(id)) {
            persistReadIds([...readIds, id]);
        }
    };

    const markAllRead = () => {
        const allIds = Array.from(
            new Set([...readIds, ...visibleNotifications.map((n) => n.id)]),
        );
        persistReadIds(allIds);
        toast.success('All notifications marked as read.');
    };

    const dismissNotification = (id: string) => {
        if (!dismissedIds.includes(id)) {
            persistDismissedIds([...dismissedIds, id]);
        }
    };

    const clearAllNotifications = () => {
        const allIds = Array.from(
            new Set([...dismissedIds, ...notifications.map((n) => n.id)]),
        );
        persistDismissedIds(allIds);
        toast.success('All notifications cleared.');
    };

    const unreadCount = visibleNotifications.filter(
        (item) => !readIds.includes(item.id),
    ).length;

    const userName = user?.name ?? 'Emma Thomas';
    const initials = userName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const isExact = (path: string) => currentUrl === path;
    const isPrefix = (prefix: string) =>
        currentUrl === prefix ||
        currentUrl.startsWith(`${prefix}/`) ||
        currentUrl.startsWith(`${prefix}?`);

    const navItemClass = (active: boolean) =>
        `group relative flex h-10 items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            active
                ? 'bg-white/[0.13] text-white shadow-[0_2px_10px_-2px_rgba(0,0,0,0.35)] ring-1 ring-white/15'
                : 'text-slate-300/90 hover:bg-white/[0.07] hover:text-white'
        }`;

    const activeAccentBar = (
        <span
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r-full"
            style={{ backgroundColor: 'var(--ats-accent-pill, #38BDF8)' }}
        />
    );

    const sidebarContent = (
        <div className="ats-sidebar relative flex h-full flex-col text-slate-200">
            {/* Subtle top ambient accent synced to active theme */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 opacity-25"
                style={{
                    background:
                        'linear-gradient(180deg, var(--ats-accent, #2563EB) 0%, transparent 100%)',
                }}
            />

            {/* Brand Header */}
            <Link
                href="/dashboard"
                className="relative flex h-[72px] items-center overflow-hidden border-b border-white/10 px-4 transition-colors hover:bg-white/[0.04]"
            >
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -left-8 h-24 w-36 rounded-full opacity-25 blur-2xl"
                    style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
                />
                <AtsBrandLogo variant="dark" subtitle="Talent & HR Suite" />
            </Link>

            {/* Navigation */}
            <nav
                aria-label="Main navigation"
                className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
            >
                <div>
                    <Link
                        href="/dashboard"
                        className={navItemClass(isExact('/dashboard'))}
                    >
                        {isExact('/dashboard') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Home
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Dashboard</span>
                        </span>
                    </Link>
                </div>

                {/* RECRUITMENT */}
                <div className="space-y-1">
                    <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-400/80 uppercase">
                        Recruitment
                    </p>
                    <Link
                        href="/job-openings"
                        className={navItemClass(isPrefix('/job-openings'))}
                    >
                        {isPrefix('/job-openings') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Briefcase
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Requisitions</span>
                        </span>
                        <span className="ats-accent-pill rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums">
                            {liveCounts.open_roles}
                        </span>
                    </Link>
                    <a
                        href="/screening-form"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={navItemClass(isPrefix('/screening-form'))}
                    >
                        <span className="flex items-center gap-2.5">
                            <FileSpreadsheet
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Screening Forms</span>
                        </span>
                        <ExternalLink
                            className="h-3.5 w-3.5 text-slate-400/80 group-hover:text-white"
                            aria-hidden="true"
                        />
                    </a>
                    <Link
                        href="/assessments"
                        className={navItemClass(isPrefix('/assessments'))}
                    >
                        {isPrefix('/assessments') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <ClipboardCheck
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Assessments</span>
                        </span>
                        <NavBadge
                            count={
                                liveCounts.assessment_pending +
                                liveCounts.assessment_completed
                            }
                            highlight={liveCounts.assessment_completed > 0}
                            title={`${liveCounts.assessment_pending} awaiting candidate · ${liveCounts.assessment_completed} completed, ready for review`}
                        />
                    </Link>
                    <Link
                        href="/interviews"
                        className={navItemClass(isPrefix('/interviews'))}
                    >
                        {isPrefix('/interviews') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Inbox
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Applications</span>
                        </span>
                        <NavBadge
                            count={liveCounts.new_applications}
                            highlight={liveCounts.new_applications > 0}
                            title={`${liveCounts.new_applications} new application(s) awaiting review · ${liveCounts.interview_pending} interview(s) scheduled`}
                        />
                    </Link>
                    <Link
                        href="/offers"
                        className={navItemClass(isPrefix('/offers'))}
                    >
                        {isPrefix('/offers') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <FileSignature
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Offer Management</span>
                        </span>
                        <NavBadge
                            count={liveCounts.offer_pending}
                            title={`${liveCounts.offer_pending} offer(s) awaiting candidate signature`}
                        />
                    </Link>
                </div>

                {/* ONBOARDING */}
                <div className="space-y-1">
                    <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-400/80 uppercase">
                        Onboarding
                    </p>
                    <div className="flex items-center justify-between gap-1">
                        <Link
                            href="/onboarding"
                            className={`flex-1 ${navItemClass(isExact('/onboarding'))}`}
                        >
                            {isExact('/onboarding') && activeAccentBar}
                            <span className="flex items-center gap-2.5">
                                <UserPlus
                                    className="h-4 w-4"
                                    style={{
                                        color: 'var(--ats-accent-pill, #38BDF8)',
                                    }}
                                    aria-hidden="true"
                                />
                                <span>Employee Onboarding</span>
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOnboardingOpen((prev) => !prev)}
                            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                            aria-expanded={onboardingOpen}
                            aria-label="Toggle onboarding checklist"
                        >
                            <ChevronDown
                                className={`h-3.5 w-3.5 transition-transform duration-150 ${onboardingOpen ? '' : '-rotate-90'}`}
                                aria-hidden="true"
                            />
                        </button>
                    </div>

                    {onboardingOpen && (
                        <div className="ml-4 space-y-0.5 border-l border-white/15 pl-3">
                            <Link
                                href="/onboarding/checklist"
                                className={navItemClass(
                                    isPrefix('/onboarding/checklist'),
                                )}
                            >
                                <span>Document Checklist</span>
                                <span className="ats-accent-pill rounded-full px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap tabular-nums">
                                    {liveCounts.onboarding}
                                </span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* HR OPERATIONS */}
                <div className="space-y-1">
                    <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-400/80 uppercase">
                        Operations
                    </p>
                    <Link
                        href="/hr-operations"
                        className={navItemClass(isPrefix('/hr-operations'))}
                    >
                        {isPrefix('/hr-operations') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Activity
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>HR Operations</span>
                        </span>
                    </Link>
                    <Link
                        href="/offboarding"
                        className={navItemClass(isPrefix('/offboarding'))}
                    >
                        {isPrefix('/offboarding') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Archive
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Offboarding</span>
                        </span>
                    </Link>
                    <Link
                        href="/users"
                        className={navItemClass(isPrefix('/users'))}
                    >
                        {isPrefix('/users') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <UserCog
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>User Management</span>
                        </span>
                    </Link>
                </div>
            </nav>

            {/* Executive Sidebar Footer */}
            <div className="border-t border-white/10 bg-black/15 p-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-2.5">
                    <div className="flex items-center gap-2.5 px-1 pb-2.5">
                        <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold text-white shadow-xs"
                            style={{
                                background:
                                    'linear-gradient(135deg, var(--ats-accent, #2563EB), color-mix(in srgb, var(--ats-accent, #2563EB) 60%, #020617))',
                            }}
                        >
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1 leading-tight">
                            <p className="truncate text-xs font-bold text-white">
                                {userName}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-slate-400">
                                {user?.email ?? 'HR Administrator'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-white/10 pt-2.5">
                        <GlassButton
                            asChild
                            size="sm"
                            material="tinted"
                            icon={<Settings />}
                            iconPosition="start"
                            className="flex-1 border border-white/15 bg-slate-800 text-white shadow-[0_4px_12px_-4px_rgba(0,0,0,0.5)]"
                        >
                            <Link href="/settings/profile">Settings</Link>
                        </GlassButton>
                        <GlassButton
                            size="sm"
                            material="tinted"
                            icon={<LogOut />}
                            iconPosition="start"
                            className={`flex-1 ${GLASS_BTN_DANGER}`}
                            onClick={() => router.post('/logout')}
                        >
                            Log Out
                        </GlassButton>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="ats-shell ats-canvas flex h-screen overflow-hidden text-slate-900 dark:text-slate-100">
            {/* Desktop Fixed Sidebar */}
            <aside className="hidden h-full w-[280px] shrink-0 border-r border-white/8 shadow-xl lg:block">
                {sidebarContent}
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-slate-950/60"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-[280px] shadow-2xl">
                        {sidebarContent}
                    </aside>
                    <div className="relative z-10 m-3">
                        <GlassButton
                            size="md"
                            material="tinted"
                            aria-label="Close navigation"
                            className={`w-10 !px-0 ${GLASS_BTN_SUBTLE}`}
                            onClick={() => setMobileOpen(false)}
                        >
                            <X />
                        </GlassButton>
                    </div>
                </div>
            )}

            {/* Main Content Column (Pinned Header + Independent Scrollable Main) */}
            <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
                {/* Fixed Top Header — Compact 40px Liquid Glass Control Row */}
                <header className="ats-header z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <GlassButton
                            size="md"
                            material="tinted"
                            aria-label="Open navigation"
                            className={`w-10 !px-0 lg:hidden ${GLASS_BTN_SUBTLE}`}
                            onClick={() => setMobileOpen(true)}
                        >
                            <Menu className="size-4" />
                        </GlassButton>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const q = searchQuery.trim();
                                router.visit(
                                    q
                                        ? `/employees?search=${encodeURIComponent(q)}`
                                        : '/employees',
                                );
                            }}
                            className="w-full max-w-md"
                        >
                            <GlassInput
                                id="global-ats-search"
                                type="search"
                                size="md"
                                clearable={false}
                                optics={GLASS_INPUT_OPTICS}
                                start={<Search className="size-4" />}
                                value={searchQuery}
                                onValueChange={setSearchQuery}
                                placeholder="Search candidates, roles, or employees..."
                                className="w-full"
                            />
                        </form>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        {/* Theme Mode Switcher — Compact 40px Liquid Glass Button */}
                        <GlassButton
                            size="md"
                            material="tinted"
                            aria-label={`Switch theme (current: ${mode})`}
                            className={`hidden !px-3.5 sm:inline-flex ${GLASS_BTN_SUBTLE}`}
                            onClick={(e) => {
                                sweepThemeChange(
                                    () => {
                                        const next = cycleMode();
                                        toast.success(
                                            `Theme: ${next === 'amoled' ? 'AMOLED Pure Black' : next === 'dark' ? 'Dark Mode' : 'Light Mode'}`,
                                        );
                                    },
                                    { control: e.currentTarget },
                                );
                            }}
                        >
                            <ThemeModeButtonContent />
                        </GlassButton>

                        {/* Notifications Popover — Perfect 40x40 Circle with External Corner Badge */}
                        <div className="relative inline-flex">
                            <GlassPopover
                                open={notificationsOpen}
                                onOpenChange={(open) => {
                                    setNotificationsOpen(open);
                                    if (open) {
                                        void fetchLiveNotifications(false);
                                    }
                                }}
                            >
                                <GlassPopoverTrigger
                                    aria-label={
                                        unreadCount > 0
                                            ? `${unreadCount} unread ATS notifications`
                                            : 'ATS notifications'
                                    }
                                    className={`!h-10 !w-10 !rounded-full !px-0 ${GLASS_BTN_SUBTLE}`}
                                >
                                    <Bell className="size-4" />
                                </GlassPopoverTrigger>
                                <GlassPopoverContent
                                    side="bottom"
                                    align="end"
                                    sideOffset={10}
                                    className="w-[400px] max-w-[calc(100vw-2rem)]"
                                >
                                    <NotificationPanel
                                        items={visibleNotifications}
                                        readIds={readIds}
                                        loading={loadingNotifications}
                                        onRefresh={() =>
                                            void fetchLiveNotifications(true)
                                        }
                                        onMarkRead={markRead}
                                        onMarkAllRead={markAllRead}
                                        onDismiss={dismissNotification}
                                        onClearAll={clearAllNotifications}
                                        onClose={() =>
                                            setNotificationsOpen(false)
                                        }
                                    />
                                </GlassPopoverContent>
                            </GlassPopover>
                            {unreadCount > 0 && (
                                <span
                                    role="status"
                                    aria-atomic="true"
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                    className="pointer-events-none absolute -top-1 -right-1 z-10 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold text-white tabular-nums ring-2 ring-white dark:ring-slate-900"
                                >
                                    {unreadCount}
                                </span>
                            )}
                        </div>

                        {/* User Account Liquid Glass Popover — Compact 40px (reliable click on desktop & mobile) */}
                        <GlassPopover
                            open={profileOpen}
                            onOpenChange={setProfileOpen}
                        >
                            <GlassPopoverTrigger
                                aria-label="Account menu"
                                className={`!h-10 gap-2 !px-2.5 ${GLASS_BTN_SUBTLE}`}
                            >
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#081726] to-[#0F3D5E] text-[10px] font-bold text-white">
                                    {initials}
                                </span>
                                <span className="hidden max-w-[115px] truncate text-[13px] font-semibold sm:inline">
                                    {userName}
                                </span>
                                <ChevronDown className="size-3.5 opacity-60" />
                            </GlassPopoverTrigger>
                            <GlassPopoverContent
                                side="bottom"
                                align="end"
                                sideOffset={10}
                                className="w-64"
                            >
                                <div className="flex items-center gap-2.5 border-b border-black/[0.07] pb-3 dark:border-white/[0.1]">
                                    <span
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                                        style={{
                                            backgroundColor:
                                                'var(--ats-accent, #2563EB)',
                                        }}
                                    >
                                        {initials}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-xs font-bold">
                                            {userName}
                                        </p>
                                        <p className="truncate text-[11px] opacity-65">
                                            {user?.email ?? 'Recruiting & HR'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-2 flex flex-col gap-0.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            router.visit('/settings/profile');
                                        }}
                                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold transition hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                                    >
                                        <Settings className="size-4 opacity-75" />
                                        Settings &amp; Security
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            router.visit(
                                                '/settings/appearance',
                                            );
                                        }}
                                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold transition hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                                    >
                                        <Palette className="size-4 opacity-75" aria-hidden="true" />
                                        Appearance &amp; Theme
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            setProfileOpen(false);
                                            sweepVisit('/screening-form', {
                                                control: e.currentTarget,
                                            });
                                        }}
                                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold transition hover:bg-black/[0.06] dark:hover:bg-white/[0.1]"
                                    >
                                        <ClipboardCheck className="size-4 opacity-75" />
                                        Public Apply Form
                                    </button>
                                </div>

                                <div className="mt-2 border-t border-black/[0.07] pt-2 dark:border-white/[0.1]">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setProfileOpen(false);
                                            router.post('/logout');
                                        }}
                                        className="flex h-9 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                                    >
                                        <LogOut className="size-4" />
                                        Sign Out
                                    </button>
                                </div>
                            </GlassPopoverContent>
                        </GlassPopover>
                    </div>
                </header>

                {/* Independently Scrollable Page Body */}
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>
        </div>
    );
}

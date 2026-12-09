import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    Archive,
    Bell,
    Briefcase,
    Calendar,
    Check,
    CheckCircle2,
    ChevronDown,
    ClipboardCheck,
    Compass,
    FileSignature,
    FileSpreadsheet,
    HelpCircle,
    Home,
    LogOut,
    Menu,
    Moon,
    RefreshCw,
    Search,
    Settings,
    ShieldCheck,
    Sparkles,
    Sun,
    UserPlus,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { AtsBrandLogo } from '@/components/ats-logo';
import {
    GlassButton,
    GlassButtonGroup,
    GlassButtonGroupItem,
    GlassButtonGroupSeparator,
} from '@/components/liquid-glass';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogIcon,
    GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import {
    GlassMenu,
    GlassMenuContent,
    GlassMenuGroup,
    GlassMenuItem,
    GlassMenuLabel,
    GlassMenuSeparator,
    GlassMenuTrigger,
} from '@/components/liquid-glass/glass-menu';
import {
    GlassPopover,
    GlassPopoverClose,
    GlassPopoverContent,
    GlassPopoverTitle,
    GlassPopoverTrigger,
} from '@/components/liquid-glass/glass-popover';
import {
    GlassSearch,
    type GlassSearchItem,
    type GlassSearchLayer,
} from '@/components/liquid-glass/glass-search';
import { toast } from '@/components/liquid-glass/glass-toast';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_DANGER,
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
    sweepThemeChange,
    sweepVisit,
} from '@/lib/liquid-glass-theme';

interface SharedAuthUser {
    name?: string;
    email?: string;
}

interface LifecycleCounts {
    open_roles: number;
    applications: number;
    screening: number;
    assessment: number;
    interview: number;
    offer: number;
    onboarding: number;
    active_employees: number;
    total_candidates: number;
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
    return (
        <div className="relative h-28 overflow-hidden bg-[#081726] sm:h-32">
            <img
                src="/images/ats/hero-banner.jpg"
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
                        <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-sky-200 uppercase">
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

const MODULE_SEARCH_ITEMS: GlassSearchItem[] = [
    {
        value: '/dashboard',
        label: 'Pipeline Dashboard',
        description: 'Live recruitment overview & candidate stages',
        keywords: ['home', 'overview', 'candidates', 'applications'],
    },
    {
        value: '/job-openings',
        label: 'Requisitions',
        description: 'Open roles, hiring managers & portal feeds',
        keywords: ['jobs', 'openings', 'roles'],
    },
    {
        value: '/apply',
        label: 'Screening Forms',
        description: 'Public employment application form',
        keywords: ['apply', 'screening', 'form'],
    },
    {
        value: '/assessments',
        label: 'Assessments',
        description: 'Proctored skills tests & question bank',
        keywords: ['tests', 'exams', 'questions'],
    },
    {
        value: '/interviews',
        label: 'Interviews',
        description: 'Schedules, panels & scorecards',
        keywords: ['calendar', 'schedule', 'interviewers'],
    },
    {
        value: '/offers',
        label: 'Offer Management',
        description: 'Offer letters, compensation & e-signatures',
        keywords: ['offer', 'contract', 'compensation'],
    },
    {
        value: '/onboarding',
        label: 'Employee Onboarding',
        description: 'New hire provisioning & milestones',
        keywords: ['new hire', 'welcome'],
    },
    {
        value: '/onboarding/checklist',
        label: 'Document Checklist',
        description: 'I-9, W-4 & compliance verification',
        keywords: ['documents', 'checklist', 'compliance'],
    },
    {
        value: '/settings/profile',
        label: 'Account Settings',
        description: 'Profile, security & Liquid Glass appearance',
        keywords: ['profile', 'appearance', 'theme', 'password'],
    },
    {
        value: '/permissions',
        label: 'Workspace Permissions',
        description: 'Roles, access control & audit policies',
        keywords: ['rbac', 'roles', 'security'],
    },
];

export default function AtsLayout({ children }: PropsWithChildren) {
    const page = usePage<PagePropsWithAuth>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const lifecycle = page.props.lifecycle;
    const { mode, cycleMode, glassMode } = useAtsTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const [onboardingOpen, setOnboardingOpen] = useState(true);
    const [notifications, setNotifications] = useState<LiveNotificationItem[]>(
        [],
    );
    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const [liveCounts, setLiveCounts] = useState<LifecycleCounts>({
        open_roles: lifecycle?.open_roles ?? 0,
        applications: lifecycle?.applications ?? 0,
        screening: lifecycle?.screening ?? 0,
        assessment: lifecycle?.assessment ?? 0,
        interview: lifecycle?.interview ?? 0,
        offer: lifecycle?.offer ?? 0,
        onboarding: lifecycle?.onboarding ?? 0,
        active_employees: lifecycle?.active_employees ?? 0,
        total_candidates: lifecycle?.total_candidates ?? 0,
    });

    useEffect(() => {
        if (lifecycle) {
            setLiveCounts({
                open_roles: lifecycle.open_roles ?? 0,
                applications: lifecycle.applications ?? 0,
                screening: lifecycle.screening ?? 0,
                assessment: lifecycle.assessment ?? 0,
                interview: lifecycle.interview ?? 0,
                offer: lifecycle.offer ?? 0,
                onboarding: lifecycle.onboarding ?? 0,
                active_employees: lifecycle.active_employees ?? 0,
                total_candidates: lifecycle.total_candidates ?? 0,
            });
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
                setLiveCounts({
                    open_roles: json.lifecycle.open_roles ?? 0,
                    applications: json.lifecycle.applications ?? 0,
                    screening: json.lifecycle.screening ?? 0,
                    assessment: json.lifecycle.assessment ?? 0,
                    interview: json.lifecycle.interview ?? 0,
                    offer: json.lifecycle.offer ?? 0,
                    onboarding: json.lifecycle.onboarding ?? 0,
                    active_employees: json.lifecycle.active_employees ?? 0,
                    total_candidates: json.lifecycle.total_candidates ?? 0,
                });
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

    const markRead = (id: string) => {
        if (!readIds.includes(id)) {
            persistReadIds([...readIds, id]);
        }
    };

    const markAllRead = () => {
        const allIds = Array.from(
            new Set([...readIds, ...notifications.map((n) => n.id)]),
        );
        persistReadIds(allIds);
        toast.success('All notifications marked as read.');
    };

    const unreadCount = notifications.filter(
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

    const searchLayers = useMemo<GlassSearchLayer[]>(
        () => [
            {
                value: 'modules',
                label: 'Modules',
                icon: <Compass className="size-4" />,
                items: MODULE_SEARCH_ITEMS,
            },
            {
                value: 'pipeline',
                label: 'Pipeline',
                icon: <Briefcase className="size-4" />,
                search: async (query) => {
                    const trimmed = query.trim();
                    if (!trimmed) {
                        return [];
                    }
                    return [
                        {
                            value: `search:${trimmed}`,
                            label: `Search candidates for "${trimmed}"`,
                            description: 'Filter live recruitment pipeline',
                        },
                    ];
                },
            },
            {
                value: 'actions',
                label: 'Actions',
                icon: <Sparkles className="size-4" />,
                items: [
                    {
                        value: 'action:theme',
                        label: 'Switch Light / Dark / AMOLED Theme',
                        description: `Current mode: ${mode}`,
                        keywords: ['dark', 'light', 'amoled', 'appearance'],
                    },
                    {
                        value: 'action:sync',
                        label: 'Sync Real-Time Notifications',
                        description: 'Refresh pipeline counts and alerts',
                        keywords: ['refresh', 'notifications', 'sync'],
                    },
                    {
                        value: 'action:endpoints',
                        label: 'View Live System Endpoints',
                        description: 'Portal webhooks & public apply links',
                        keywords: ['api', 'webhook', 'status', 'help'],
                    },
                ],
            },
        ],
        [mode],
    );

    const handleSearchAction = useCallback(
        (item: GlassSearchItem) => {
            if (item.value.startsWith('search:')) {
                const q = item.value.slice('search:'.length);
                router.get(
                    '/dashboard',
                    { search: q },
                    { preserveState: true },
                );
                return;
            }
            if (item.value === 'action:theme') {
                const next = cycleMode();
                toast.success(
                    `Theme: ${next === 'amoled' ? 'AMOLED Pure Black' : next === 'dark' ? 'Dark Mode' : 'Light Mode'}`,
                );
                return;
            }
            if (item.value === 'action:sync') {
                void fetchLiveNotifications(true);
                return;
            }
            if (item.value === 'action:endpoints') {
                setHelpOpen(true);
                return;
            }
            router.visit(item.value);
        },
        [cycleMode, fetchLiveNotifications],
    );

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
                    <Link
                        href="/apply"
                        className={navItemClass(isPrefix('/apply'))}
                    >
                        <span className="flex items-center gap-2.5">
                            <FileSpreadsheet
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Screening Forms</span>
                        </span>
                    </Link>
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
                    </Link>
                    <Link
                        href="/interviews"
                        className={navItemClass(isPrefix('/interviews'))}
                    >
                        {isPrefix('/interviews') && activeAccentBar}
                        <span className="flex items-center gap-2.5">
                            <Calendar
                                className="h-4 w-4 text-slate-400 group-hover:text-white"
                                aria-hidden="true"
                            />
                            <span>Interviews</span>
                        </span>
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
                {/* Fixed Top Header — Exact Original Header in Regular UI, Liquid Glass Header in Glass Mode */}
                <header className="ats-header z-30 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                        {glassMode ? (
                            <>
                                <GlassButton
                                    size="lg"
                                    material="tinted"
                                    aria-label="Open navigation"
                                    className={`w-12 !px-0 lg:hidden ${GLASS_BTN_SUBTLE}`}
                                    onClick={() => setMobileOpen(true)}
                                >
                                    <Menu />
                                </GlassButton>

                                <GlassSearch
                                    label="Search workspace"
                                    placeholder="Search modules, candidates, or actions..."
                                    layers={searchLayers}
                                    onAction={handleSearchAction}
                                    optics={GLASS_INPUT_OPTICS}
                                    className="w-full max-w-md"
                                />
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    aria-label="Open navigation"
                                    onClick={() => setMobileOpen(true)}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-white/10"
                                >
                                    <Menu className="h-5 w-5" />
                                </button>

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
                                    className="relative w-full max-w-md"
                                >
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <input
                                        id="global-ats-search"
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search candidates, roles, properties, or employees..."
                                        className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/90 pr-14 pl-10 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-[var(--ats-accent,#0369A1)] focus:bg-white focus:ring-2 focus:ring-[var(--ats-accent,#0369A1)]/15 focus:outline-none dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:focus:bg-slate-900"
                                    />
                                    <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                                        ⌘K
                                    </kbd>
                                </form>
                            </>
                        )}
                    </div>

                    {glassMode ? (
                        <div className="flex shrink-0 items-center gap-2">
                            {/* Quick Workspace Controls in One Liquid Glass Toolbar — 48px matching Search & Menus */}
                            <GlassButtonGroup
                                aria-label="Workspace controls"
                                size="lg"
                                className={`hidden sm:inline-flex ${GLASS_BTN_SUBTLE}`}
                            >
                                <GlassButtonGroupItem
                                    aria-label={`Switch theme (current: ${mode})`}
                                    className="gap-1.5"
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
                                    {mode === 'light' ? (
                                        <Sun className="size-4 text-amber-500" />
                                    ) : (
                                        <Moon className="size-4 text-sky-400" />
                                    )}
                                    <span className="hidden text-xs font-semibold uppercase md:inline">
                                        {mode === 'amoled' ? 'AMOLED' : mode}
                                    </span>
                                </GlassButtonGroupItem>
                                <GlassButtonGroupSeparator />
                                <GlassButtonGroupItem
                                    aria-label="Interviews schedule"
                                    onClick={() => router.visit('/interviews')}
                                >
                                    <Calendar />
                                </GlassButtonGroupItem>
                                <GlassButtonGroupItem
                                    aria-label="Portal API and System Status"
                                    onClick={() => setHelpOpen(true)}
                                >
                                    <HelpCircle />
                                </GlassButtonGroupItem>
                            </GlassButtonGroup>

                            {/* Live Real-Time Notifications Popover */}
                            <GlassPopover
                                onOpenChange={(open) => {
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
                                    className={`relative h-12 w-12 !px-0 ${GLASS_BTN_SUBTLE}`}
                                >
                                    <Bell />
                                    {unreadCount > 0 && (
                                        <span
                                            role="status"
                                            aria-atomic="true"
                                            className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums"
                                        >
                                            {unreadCount}
                                        </span>
                                    )}
                                </GlassPopoverTrigger>
                                <GlassPopoverContent
                                    over="edge"
                                    side="bottom"
                                    align="end"
                                    className="w-96 max-w-[calc(100vw-2rem)]"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <GlassPopoverTitle>
                                                Real-Time Alerts
                                            </GlassPopoverTitle>
                                            {unreadCount > 0 && (
                                                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-600 tabular-nums dark:text-rose-300">
                                                    {unreadCount} New
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void fetchLiveNotifications(
                                                        true,
                                                    )
                                                }
                                                className="rounded-full p-1.5 opacity-70 transition hover:bg-black/8 hover:opacity-100 dark:hover:bg-white/12"
                                                aria-label="Refresh notifications"
                                            >
                                                <RefreshCw
                                                    className={`size-3.5 ${loadingNotifications ? 'animate-spin' : ''}`}
                                                />
                                            </button>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={markAllRead}
                                                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-blue-600 transition hover:bg-blue-500/10 dark:text-sky-400"
                                                >
                                                    <Check className="size-3" />
                                                    Read all
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-3 max-h-72 space-y-1 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <p className="px-2 py-6 text-center text-xs opacity-60">
                                                No recent ATS notifications yet.
                                            </p>
                                        ) : (
                                            notifications.map((item) => {
                                                const isUnread =
                                                    !readIds.includes(item.id);
                                                return (
                                                    <Link
                                                        key={item.id}
                                                        href={item.href}
                                                        onClick={() =>
                                                            markRead(item.id)
                                                        }
                                                        className={`block rounded-2xl px-3 py-2 transition hover:bg-black/6 dark:hover:bg-white/10 ${
                                                            isUnread
                                                                ? 'bg-blue-500/10'
                                                                : ''
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-1.5">
                                                            {isUnread && (
                                                                <span
                                                                    className="h-2 w-2 shrink-0 rounded-full bg-sky-500"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                            <span className="truncate text-xs font-semibold">
                                                                {item.title}
                                                            </span>
                                                        </div>
                                                        <p className="mt-0.5 truncate text-[11px] opacity-75">
                                                            {item.subtitle}
                                                        </p>
                                                        <div className="mt-1 flex items-center gap-1.5 text-[10px] opacity-55">
                                                            <span className="font-semibold">
                                                                {item.source}
                                                            </span>
                                                            <span>•</span>
                                                            <span>
                                                                {item.time}
                                                            </span>
                                                        </div>
                                                    </Link>
                                                );
                                            })
                                        )}
                                    </div>

                                    <div className="mt-3 flex justify-end">
                                        <GlassPopoverClose>
                                            Done
                                        </GlassPopoverClose>
                                    </div>
                                </GlassPopoverContent>
                            </GlassPopover>

                            {/* User Account Liquid Glass Menu */}
                            <GlassMenu>
                                <GlassMenuTrigger
                                    className={`h-12 gap-2.5 px-3.5 ${GLASS_BTN_SUBTLE}`}
                                >
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#081726] to-[#0F3D5E] text-[11px] font-bold text-white">
                                        {initials}
                                    </span>
                                    <span className="hidden max-w-[120px] truncate text-sm font-semibold sm:inline">
                                        {userName}
                                    </span>
                                    <ChevronDown className="size-4 opacity-60" />
                                </GlassMenuTrigger>
                                <GlassMenuContent side="bottom" align="end">
                                    <GlassMenuGroup>
                                        <GlassMenuLabel>
                                            {user?.email ?? 'Recruiting & HR'}
                                        </GlassMenuLabel>
                                        <GlassMenuItem
                                            onSelect={() =>
                                                router.visit(
                                                    '/settings/profile',
                                                )
                                            }
                                        >
                                            <Settings className="size-4" />
                                            Settings &amp; Security
                                        </GlassMenuItem>
                                        <GlassMenuItem
                                            onSelect={() =>
                                                router.visit(
                                                    '/settings/appearance',
                                                )
                                            }
                                        >
                                            <Sparkles className="size-4" />
                                            Appearance &amp; Theme
                                        </GlassMenuItem>
                                        <GlassMenuItem
                                            onSelect={() =>
                                                sweepVisit('/apply')
                                            }
                                        >
                                            <ClipboardCheck className="size-4" />
                                            Public Apply Form
                                        </GlassMenuItem>
                                    </GlassMenuGroup>
                                    <GlassMenuSeparator />
                                    <GlassMenuItem
                                        destructive
                                        onSelect={() => router.post('/logout')}
                                    >
                                        <LogOut className="size-4" />
                                        Sign Out
                                    </GlassMenuItem>
                                </GlassMenuContent>
                            </GlassMenu>
                        </div>
                    ) : (
                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
                            {/* Original Quick Light / Dark / AMOLED Mode Switcher */}
                            <button
                                type="button"
                                onClick={() => {
                                    const next = cycleMode();
                                    toast.success(
                                        `Theme: ${next === 'amoled' ? 'AMOLED Pure Black' : next === 'dark' ? 'Dark Mode' : 'Light Mode'}`,
                                    );
                                }}
                                title={`Theme: ${mode} (click to cycle Light / Dark / AMOLED)`}
                                aria-label="Cycle Light, Dark, and AMOLED theme"
                                className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
                            >
                                {mode === 'light' ? (
                                    <Sun
                                        className="h-4 w-4 text-amber-500"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <Moon
                                        className="h-4 w-4 text-sky-400"
                                        aria-hidden="true"
                                    />
                                )}
                                <span className="hidden uppercase md:inline">
                                    {mode === 'amoled' ? 'AMOLED' : mode}
                                </span>
                            </button>

                            {/* Original Live Real-Time Notifications Dropdown */}
                            <DropdownMenu
                                onOpenChange={(open) => {
                                    if (open) {
                                        void fetchLiveNotifications(false);
                                    }
                                }}
                            >
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label={
                                            unreadCount > 0
                                                ? `${unreadCount} unread ATS notifications`
                                                : 'ATS notifications'
                                        }
                                        className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:outline-none dark:text-slate-300 dark:hover:bg-white/10"
                                    >
                                        <Bell
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                        {unreadCount > 0 && (
                                            <span
                                                role="status"
                                                aria-atomic="true"
                                                className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums"
                                            >
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-96 rounded-2xl p-2"
                                >
                                    <DropdownMenuLabel className="flex items-center justify-between px-2 py-1.5">
                                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                                            Real-Time Alerts
                                        </span>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    void fetchLiveNotifications(
                                                        true,
                                                    );
                                                }}
                                                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10"
                                                title="Refresh notifications"
                                                aria-label="Refresh notifications"
                                            >
                                                <RefreshCw
                                                    className={`h-3.5 w-3.5 ${loadingNotifications ? 'animate-spin' : ''}`}
                                                    aria-hidden="true"
                                                />
                                            </button>
                                            {unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        markAllRead();
                                                    }}
                                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#0369A1] transition hover:bg-sky-50"
                                                >
                                                    <Check
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    Mark all read
                                                </button>
                                            )}
                                        </div>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <div className="max-h-80 overflow-y-auto">
                                        {notifications.length === 0 ? (
                                            <p className="px-3 py-6 text-center text-xs text-slate-500">
                                                No recent ATS notifications yet.
                                            </p>
                                        ) : (
                                            notifications.map((item) => {
                                                const isUnread =
                                                    !readIds.includes(item.id);
                                                return (
                                                    <DropdownMenuItem
                                                        key={item.id}
                                                        asChild
                                                        className={`my-0.5 rounded-lg ${
                                                            isUnread
                                                                ? 'bg-sky-50/60 dark:bg-sky-500/10'
                                                                : ''
                                                        }`}
                                                    >
                                                        <Link
                                                            href={item.href}
                                                            onClick={() =>
                                                                markRead(
                                                                    item.id,
                                                                )
                                                            }
                                                            className="flex items-start justify-between gap-2 px-2.5 py-2"
                                                        >
                                                            <div className="min-w-0 flex-1 space-y-0.5">
                                                                <div className="flex items-center gap-1.5">
                                                                    {isUnread && (
                                                                        <span
                                                                            className="h-2 w-2 shrink-0 rounded-full bg-sky-500"
                                                                            aria-hidden="true"
                                                                        />
                                                                    )}
                                                                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                                                                        {
                                                                            item.title
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">
                                                                    {
                                                                        item.subtitle
                                                                    }
                                                                </p>
                                                                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                                                    <span className="font-semibold text-slate-500">
                                                                        {
                                                                            item.source
                                                                        }
                                                                    </span>
                                                                    <span>
                                                                        •
                                                                    </span>
                                                                    <span>
                                                                        {
                                                                            item.time
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </Link>
                                                    </DropdownMenuItem>
                                                );
                                            })
                                        )}
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Link
                                href="/interviews"
                                aria-label="Interviews & Offers"
                                className="hidden rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-white/10"
                            >
                                <Calendar
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </Link>

                            <button
                                type="button"
                                onClick={() => setHelpOpen(true)}
                                aria-label="Portal API and System Status"
                                className="hidden rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 sm:inline-flex dark:text-slate-300 dark:hover:bg-white/10"
                            >
                                <HelpCircle
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </button>

                            <div
                                className="mx-1 hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-700"
                                aria-hidden="true"
                            />

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition hover:bg-slate-100 dark:hover:bg-white/10"
                                    >
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#081726] to-[#0F3D5E] text-xs font-bold text-white">
                                            {initials}
                                        </span>
                                        <span className="hidden max-w-[120px] truncate text-sm font-semibold text-slate-800 sm:inline dark:text-slate-100">
                                            {userName}
                                        </span>
                                        <ChevronDown className="h-4 w-4 text-slate-400" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-56 rounded-2xl p-1.5"
                                >
                                    <DropdownMenuLabel className="text-xs font-medium text-slate-500">
                                        {user?.email ?? 'Recruiting & HR'}
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        asChild
                                        className="rounded-lg"
                                    >
                                        <Link
                                            href="/settings/profile"
                                            className="flex items-center gap-2"
                                        >
                                            <Settings
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            Settings &amp; Security
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        asChild
                                        className="rounded-lg"
                                    >
                                        <Link
                                            href="/settings/appearance"
                                            className="flex items-center gap-2"
                                        >
                                            <Sparkles
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            Appearance &amp; Theme
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        asChild
                                        className="rounded-lg"
                                    >
                                        <Link
                                            href="/apply"
                                            className="flex items-center gap-2"
                                        >
                                            <ClipboardCheck
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            Public Apply Form
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => router.post('/logout')}
                                        className="flex items-center gap-2 rounded-lg text-rose-600"
                                    >
                                        <LogOut
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Sign Out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    )}
                </header>

                {/* Independently Scrollable Page Body */}
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>

            {/* Portal API & System Status Liquid Glass Dialog */}
            <GlassDialog open={helpOpen} onOpenChange={setHelpOpen}>
                <GlassDialogContent className="w-[min(32rem,calc(100vw-2rem))]">
                    <GlassDialogIcon>
                        <ShieldCheck className="size-6 text-emerald-500" />
                    </GlassDialogIcon>
                    <GlassDialogTitle>Live System Endpoints</GlassDialogTitle>
                    <GlassDialogDescription>
                        Real-time Redis cache, secured multi-portal API base,
                        and public Employment Application links.
                    </GlassDialogDescription>
                    <div className="mt-3 min-h-0 space-y-2.5 overflow-y-auto text-xs">
                        <div className="rounded-2xl border border-black/8 bg-black/[0.03] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                            <p className="font-semibold">
                                Public Employment Application Form
                            </p>
                            <p className="mt-0.5 font-mono opacity-75">
                                /apply?requisition=REQ-2027-001
                            </p>
                        </div>
                        <div className="rounded-2xl border border-black/8 bg-black/[0.03] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                            <p className="font-semibold">
                                Open Requisitions Feed (External Portals)
                            </p>
                            <p className="mt-0.5 font-mono opacity-75">
                                GET /api/v1/portals/requisitions
                            </p>
                        </div>
                        <div className="rounded-2xl border border-black/8 bg-black/[0.03] p-3 dark:border-white/10 dark:bg-white/[0.04]">
                            <p className="font-semibold">
                                Signed Portal Application Webhook (HMAC-SHA256)
                            </p>
                            <p className="mt-0.5 font-mono opacity-75">
                                POST /api/v1/portals/
                                {'{indeed|linkedin|ziprecruiter}'}/applications
                            </p>
                        </div>
                        <div className="flex items-center gap-1.5 pt-1 font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            Encrypted PII &amp; Audit Logging Active
                        </div>
                    </div>
                    <GlassDialogFooter>
                        <GlassDialogClose>Close</GlassDialogClose>
                        <GlassDialogClose
                            variant="solid"
                            onClick={() => {
                                setHelpOpen(false);
                                sweepVisit('/apply');
                            }}
                        >
                            Open Apply Form
                        </GlassDialogClose>
                    </GlassDialogFooter>
                </GlassDialogContent>
            </GlassDialog>
        </div>
    );
}

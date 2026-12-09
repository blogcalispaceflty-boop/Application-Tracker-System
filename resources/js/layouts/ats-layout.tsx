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
    Sun,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { toast } from 'sonner';
import { AtsBrandLogo } from '@/components/ats-logo';
import { Button } from '@/components/ui/button';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
                        <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase backdrop-blur-xs">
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
    const page = usePage<PagePropsWithAuth>();
    const currentUrl = page.url;
    const user = page.props.auth?.user;
    const lifecycle = page.props.lifecycle;
    const { mode, cycleMode } = useAtsTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [helpOpen, setHelpOpen] = useState(false);
    const [onboardingOpen, setOnboardingOpen] = useState(true);
    const [employeesOpen, setEmployeesOpen] = useState(true);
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

    const handleGlobalSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            '/dashboard',
            { search: searchQuery },
            { preserveState: true },
        );
    };

    const navItemClass = (active: boolean) =>
        `group relative flex items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${active
            ? 'bg-white/14 text-white shadow-xs ring-1 ring-white/15'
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

            {/* Brand Header — Executive Glassy Header with Theme Glow */}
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

            {/* Navigation — Complete 01–09 ATS & HRIS Architecture */}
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

                {/* EMPLOYEE MANAGEMENT */}
                {/* <div className="space-y-1.5">
                    <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-400/80 uppercase">
                        Employee Management
                    </p>
                    <button
                        type="button"
                        onClick={() => setEmployeesOpen((prev) => !prev)}
                        aria-expanded={employeesOpen}
                        style={
                            isPrefix('/employees')
                                ? {
                                      backgroundColor:
                                          'var(--ats-accent, #0F766E)',
                                  }
                                : undefined
                        }
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                            isPrefix('/employees')
                                ? 'text-white shadow-sm'
                                : 'bg-white/[0.06] text-slate-200 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        <span className="flex items-center gap-2.5">
                            <Users className="h-4 w-4" aria-hidden="true" />
                            <span>Employees</span>
                        </span>
                        <ChevronDown
                            className={`h-4 w-4 transition-transform duration-150 ${employeesOpen ? '' : '-rotate-90'}`}
                            aria-hidden="true"
                        />
                    </button>

                    {employeesOpen && (
                        <div className="ml-3.5 space-y-0.5 border-l border-white/15 pl-3">
                            <Link
                                href="/employees"
                                className={navItemClass(isExact('/employees'))}
                            >
                                <span>Employee Directory</span>
                            </Link>
                            <Link
                                href="/employees/profiles"
                                className={navItemClass(
                                    isPrefix('/employees/profiles'),
                                )}
                            >
                                <span>Employee Profiles</span>
                            </Link>
                            <Link
                                href="/employees/property-assignments"
                                className={navItemClass(
                                    isPrefix('/employees/property-assignments'),
                                )}
                            >
                                <span>Property Assignments</span>
                            </Link>
                            <Link
                                href="/employees/attendance"
                                className={navItemClass(
                                    isPrefix('/employees/attendance'),
                                )}
                            >
                                <span>Time &amp; Attendance</span>
                            </Link>
                            <Link
                                href="/employees/time-off"
                                className={navItemClass(
                                    isPrefix('/employees/time-off'),
                                )}
                            >
                                <span>Time Off Requests</span>
                            </Link>
                            <Link
                                href="/employees/training"
                                className={navItemClass(
                                    isPrefix('/employees/training'),
                                )}
                            >
                                <span>Training &amp; Compliance</span>
                            </Link>
                            <Link
                                href="/employees/performance"
                                className={navItemClass(
                                    isPrefix('/employees/performance'),
                                )}
                            >
                                <span>Performance Management</span>
                            </Link>
                            <Link
                                href="/employees/documents"
                                className={navItemClass(
                                    isPrefix('/employees/documents'),
                                )}
                            >
                                <span>Employee Documents</span>
                            </Link>
                        </div>
                    )}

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
                </div> */}
            </nav>

            {/* Executive Sidebar Footer: User Card + Settings & Log Out Pills */}
            <div className="border-t border-white/10 bg-black/15 p-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 backdrop-blur-xs">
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

                    <div className="grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2">
                        <Link
                            href="/settings/profile"
                            className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition ${isPrefix('/permissions') ||
                                    isPrefix('/settings')
                                    ? 'bg-white/15 text-white ring-1 ring-white/20'
                                    : 'bg-white/[0.06] text-slate-200 hover:bg-white/12 hover:text-white'
                                }`}
                        >
                            <Settings
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            <span>Settings</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/12 px-2.5 py-2 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/25 hover:text-white"
                        >
                            <LogOut
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            <span>Log Out</span>
                        </button>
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
                        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
                        onClick={() => setMobileOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-[280px] shadow-2xl">
                        {sidebarContent}
                    </aside>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close navigation"
                        className="relative z-10 m-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg"
                    >
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
            )}

            {/* Main Content Column (Pinned Header + Independent Scrollable Main) */}
            <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
                {/* Fixed Top Header */}
                <header className="ats-header z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b px-4 backdrop-blur-md sm:px-6">
                    <div className="flex flex-1 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation"
                            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
                        >
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        </button>

                        <form
                            onSubmit={handleGlobalSearch}
                            className="relative w-full max-w-md"
                        >
                            <label
                                htmlFor="global-ats-search"
                                className="sr-only"
                            >
                                Search candidates, roles, properties, or
                                employees
                            </label>
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                id="global-ats-search"
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search candidates, roles, properties, or employees..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/90 pr-14 pl-10 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-[#0369A1] focus:bg-white focus:ring-2 focus:ring-[#0369A1]/15 focus:outline-none"
                            />
                            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-block">
                                ⌘K
                            </kbd>
                        </form>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                        {/* Quick Light / Dark / AMOLED Mode Switcher */}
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

                        {/* Live Real-Time Notifications Dropdown */}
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
                                    className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:outline-none"
                                >
                                    <Bell
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                    {unreadCount > 0 && (
                                        <span
                                            role="status"
                                            aria-atomic="true"
                                            className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-white"
                                        >
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-96 rounded-xl p-1.5"
                            >
                                <DropdownMenuLabel className="flex items-center justify-between gap-2 px-2.5 py-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-slate-900">
                                            Real-Time ATS Alerts
                                        </span>
                                        {unreadCount > 0 && (
                                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-rose-700 tabular-nums">
                                                {unreadCount} New
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                void fetchLiveNotifications(
                                                    true,
                                                );
                                            }}
                                            className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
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
                                            const isUnread = !readIds.includes(
                                                item.id,
                                            );
                                            return (
                                                <DropdownMenuItem
                                                    key={item.id}
                                                    asChild
                                                    className={`my-0.5 rounded-lg ${isUnread
                                                            ? 'bg-sky-50/60'
                                                            : ''
                                                        }`}
                                                >
                                                    <Link
                                                        href={item.href}
                                                        onClick={() =>
                                                            markRead(item.id)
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
                                                                <span className="truncate text-xs font-semibold text-slate-900">
                                                                    {item.title}
                                                                </span>
                                                            </div>
                                                            <p className="truncate text-[11px] text-slate-600">
                                                                {item.subtitle}
                                                            </p>
                                                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                                                <span className="font-semibold text-slate-500">
                                                                    {
                                                                        item.source
                                                                    }
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    {item.time}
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
                            className="hidden rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 sm:inline-flex"
                        >
                            <Calendar className="h-5 w-5" aria-hidden="true" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => setHelpOpen(true)}
                            aria-label="Portal API and System Status"
                            className="hidden rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 sm:inline-flex"
                        >
                            <HelpCircle
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </button>

                        <div
                            className="mx-1 hidden h-6 w-px bg-slate-200 sm:block"
                            aria-hidden="true"
                        />

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#0369A1] focus-visible:outline-none"
                                >
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#081726] to-[#0F3D5E] text-xs font-bold text-white shadow-xs">
                                        {initials}
                                    </div>
                                    <div className="hidden leading-tight sm:block">
                                        <p className="text-sm font-semibold text-slate-900">
                                            {userName}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            Recruiting &amp; HR
                                        </p>
                                    </div>
                                    <ChevronDown
                                        className="h-4 w-4 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className="w-52 rounded-xl p-1.5"
                            >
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
                                        />{' '}
                                        Settings &amp; Security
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
                                        />{' '}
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
                                    />{' '}
                                    Sign Out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Independently Scrollable Page Body */}
                <main className="flex-1 overflow-y-auto">{children}</main>
            </div>

            {/* Portal API & System Status Modal */}
            <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
                <DialogContent className="rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <ShieldCheck
                                className="h-5 w-5 text-emerald-600"
                                aria-hidden="true"
                            />
                            Applicant Tracking System (ATS) — Live System
                            Endpoints
                        </DialogTitle>
                        <DialogDescription>
                            Real-time Redis cache, secured multi-portal API
                            base, and public Employment Application links.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 text-xs">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="font-semibold text-slate-900">
                                Public Employment Application Form
                            </p>
                            <p className="mt-0.5 font-mono text-slate-600">
                                /apply?requisition=REQ-2027-001
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="font-semibold text-slate-900">
                                Open Requisitions Feed (External Portals)
                            </p>
                            <p className="mt-0.5 font-mono text-slate-600">
                                GET /api/v1/portals/requisitions
                            </p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="font-semibold text-slate-900">
                                Signed Portal Application Webhook (HMAC-SHA256)
                            </p>
                            <p className="mt-0.5 font-mono text-slate-600">
                                POST /api/v1/portals/
                                {'{indeed|linkedin|ziprecruiter}'}/applications
                            </p>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                            <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                                <CheckCircle2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />{' '}
                                Encrypted PII &amp; Audit Logging Active
                            </span>
                            <Button
                                asChild
                                size="sm"
                                className="bg-[#081726] text-white"
                            >
                                <Link
                                    href="/apply"
                                    onClick={() => setHelpOpen(false)}
                                >
                                    Open Apply Form
                                </Link>
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

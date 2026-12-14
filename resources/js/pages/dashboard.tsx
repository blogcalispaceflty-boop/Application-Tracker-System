import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Globe,
    Layers,
    Mail,
    MapPin,
    MoreHorizontal,
    Search,
    TrendingUp,
    UserCheck,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlassFilterDropdown } from '@/components/glass-filter-dropdown';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import {
    GlassDropdownMenu,
    GlassDropdownMenuContent,
    GlassDropdownMenuItem,
    GlassDropdownMenuSeparator,
    GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import {
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';
import { dashboard } from '@/routes';
import { stage as updateApplicationStage } from '@/routes/ats/applications';
import { checklist } from '@/routes/ats/onboarding';

interface PipelineRow {
    ulid: string;
    candidate_name: string;
    candidate_email: string;
    candidate_initials: string;
    position: string;
    property_name: string;
    property_location: string;
    stage: string;
    stage_label: string;
    status: string;
    status_label: string;
    source_portal: string;
    next_action: string;
    next_action_date: string | null;
    resume_url: string | null;
}

interface PropertyItem {
    id: number;
    name: string;
    city: string;
    state: string;
}

interface PortalSourceItem {
    name: string;
    count: number;
    pct: number;
    color: string;
}

interface Props {
    lifecycle: {
        open_roles: number;
        applications: number;
        screening: number;
        assessment: number;
        interview: number;
        offer: number;
        onboarding: number;
        active_employees: number;
        total_candidates: number;
    };
    pipeline: PipelineRow[];
    pagination: {
        total: number;
        from: number | null;
        to: number | null;
        previous: string | null;
        next: string | null;
    };
    statuses: { value: string; label: string }[];
    requisitionTitle: string | null;
    portalSources: PortalSourceItem[];
    properties: PropertyItem[];
    positions: string[];
    filters: {
        position: string;
        property_id: number | null;
        stage?: string;
        status: string;
        requisition_id: number | null;
        search: string;
    };
}

const STAGE_STYLES: Record<string, { badge: string; dot: string }> = {
    application: {
        badge: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80',
        dot: 'bg-sky-500',
    },
    screening: {
        badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80',
        dot: 'bg-indigo-500',
    },
    assessment: {
        badge: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200/80',
        dot: 'bg-cyan-500',
    },
    interview: {
        badge: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
        dot: 'bg-amber-500',
    },
    offer: {
        badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/80',
        dot: 'bg-blue-500',
    },
    onboarding: {
        badge: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/80',
        dot: 'bg-orange-500',
    },
    active_employee: {
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
        dot: 'bg-emerald-500',
    },
};

const PORTAL_BADGE: Record<string, string> = {
    indeed: 'bg-blue-50 text-blue-700 border-blue-200',
    linkedin: 'bg-sky-50 text-sky-800 border-sky-200',
    ziprecruiter: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    career_site: 'bg-slate-100 text-slate-700 border-slate-200',
};

const AVATAR_TONES = [
    'bg-gradient-to-br from-sky-100 to-blue-100 text-blue-800',
    'bg-gradient-to-br from-amber-100 to-orange-100 text-amber-900',
    'bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-900',
    'bg-gradient-to-br from-violet-100 to-indigo-100 text-indigo-900',
    'bg-gradient-to-br from-rose-100 to-pink-100 text-rose-900',
];

const MOVE_STAGES = [
    { value: 'screening', label: 'Move to Screening' },
    { value: 'assessment', label: 'Move to Assessment' },
    { value: 'interview', label: 'Move to Interview' },
    { value: 'offer', label: 'Move to Offer Preparation' },
] as const;

const KANBAN_COLUMNS = [
    { key: 'application', title: 'New Applications', accent: 'bg-sky-500' },
    {
        key: 'assessment',
        title: 'Screening & Assessment',
        accent: 'bg-cyan-500',
    },
    { key: 'interview', title: 'Interviews', accent: 'bg-amber-500' },
    { key: 'offer', title: 'Offer Stage', accent: 'bg-blue-500' },
    { key: 'onboarding', title: 'Onboarding', accent: 'bg-emerald-500' },
    {
        key: 'active_employee',
        title: 'Active Employees',
        accent: 'bg-teal-600',
    },
] as const;

export default function Dashboard({
    lifecycle,
    pipeline,
    pagination,
    statuses,
    requisitionTitle,
    portalSources,
    properties,
    positions,
    filters,
}: Props) {
    const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
    const [pipelineSearch, setPipelineSearch] = useState(filters.search ?? '');

    useEffect(() => {
        setPipelineSearch(filters.search ?? '');
    }, [filters.search]);

    const totalCandidates = lifecycle.total_candidates;
    const pctOf = (value: number) =>
        totalCandidates > 0
            ? Math.min(100, Math.round((value / totalCandidates) * 100))
            : 0;

    const funnelStages = [
        {
            key: '',
            label: 'Open Roles',
            value: lifecycle.open_roles,
            pct: lifecycle.open_roles > 0 ? 100 : 0,
            conversion: `${lifecycle.open_roles} Active`,
            icon: Briefcase,
            barColor: 'from-slate-700 to-slate-900',
        },
        {
            key: 'application',
            label: 'Applied',
            value: lifecycle.applications,
            pct: pctOf(lifecycle.applications),
            conversion: `${pctOf(lifecycle.applications)}%`,
            icon: FileText,
            barColor: 'from-sky-500 to-blue-600',
        },
        {
            key: 'screening',
            label: 'Screened',
            value: lifecycle.screening,
            pct: pctOf(lifecycle.screening),
            conversion: `${pctOf(lifecycle.screening)}%`,
            icon: Search,
            barColor: 'from-indigo-500 to-blue-600',
        },
        {
            key: 'assessment',
            label: 'Assessed',
            value: lifecycle.assessment,
            pct: pctOf(lifecycle.assessment),
            conversion: `${pctOf(lifecycle.assessment)}%`,
            icon: Layers,
            barColor: 'from-cyan-500 to-teal-600',
        },
        {
            key: 'interview',
            label: 'Interview',
            value: lifecycle.interview,
            pct: pctOf(lifecycle.interview),
            conversion: `${pctOf(lifecycle.interview)}%`,
            icon: Calendar,
            barColor: 'from-amber-400 to-orange-500',
        },
        {
            key: 'offer',
            label: 'Offer',
            value: lifecycle.offer,
            pct: pctOf(lifecycle.offer),
            conversion: `${pctOf(lifecycle.offer)}%`,
            icon: Mail,
            barColor: 'from-blue-500 to-indigo-600',
        },
        {
            key: 'onboarding',
            label: 'Onboarding',
            value: lifecycle.onboarding,
            pct: pctOf(lifecycle.onboarding),
            conversion: `${pctOf(lifecycle.onboarding)}%`,
            icon: UserPlus,
            barColor: 'from-orange-500 to-amber-600',
        },
        {
            key: 'active_employee',
            label: 'Active Staff',
            value: lifecycle.active_employees,
            pct: lifecycle.active_employees > 0 ? 100 : 0,
            conversion: `${lifecycle.active_employees} Active`,
            icon: UserCheck,
            barColor: 'from-emerald-500 to-teal-600',
        },
    ];

    const applyFilter = (next: Partial<typeof filters>) => {
        router.get(
            dashboard.url(),
            {
                ...filters,
                ...next,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleStageMove = (
        ulid: string,
        candidateName: string,
        stage: string,
        label: string,
    ) => {
        router.patch(
            updateApplicationStage.url(ulid),
            { stage },
            {
                preserveScroll: true,
                onSuccess: () => toast.success(`${candidateName}: ${label}`),
                onError: (errors) =>
                    toast.error(
                        errors.stage ?? 'Could not update the application.',
                    ),
            },
        );
    };

    const hasActiveFilters = Boolean(
        filters.position ||
        filters.property_id ||
        filters.stage ||
        filters.search ||
        filters.status ||
        filters.requisition_id,
    );

    return (
        <div className="w-full">
            <Head title="Recruitment & HR Command Center" />

            {/* Full-Width Cinematic Hero */}
            <AtsHeroBanner
                badge="Live"
                title="Recruitment & HR Workflow"
                subtitle="Real-time talent acquisition, portal ingestion, onboarding readiness, and workforce operations."
                actions={
                    <>
                        <GlassButton
                            asChild
                            size="md"
                            tint={0.28}
                            icon={<Briefcase />}
                            iconPosition="start"
                            className="!text-white"
                        >
                            <Link href="/job-openings">Job Openings</Link>
                        </GlassButton>
                        <GlassButton
                            asChild
                            size="md"
                            tint={0.28}
                            icon={<UserPlus />}
                            iconPosition="start"
                            className="!text-white"
                        >
                            <Link href="/onboarding">Onboarding</Link>
                        </GlassButton>
                    </>
                }
            />

            {/* Balanced Executive Container (max-w-[1560px]) */}
            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* ROW 1: 4 Liquid Glass Executive Bento KPI Cards */}
                <section
                    aria-label="Key recruitment metrics"
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <Link
                        href="/job-openings"
                        className="ats-glass-card group relative block overflow-hidden p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--ats-accent)] focus-visible:outline-none"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                                    Open Requisitions
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                    {lifecycle.open_roles}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/12 text-blue-700 ring-1 ring-blue-500/20 transition group-hover:bg-blue-500/20 dark:text-sky-300">
                                <Briefcase
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-800 dark:text-emerald-300">
                                <TrendingUp
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                />{' '}
                                {properties.length} Locations
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 group-hover:text-[#0369A1] dark:text-slate-200">
                                Manage →
                            </span>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => applyFilter({ stage: '' })}
                        className="ats-glass-card group relative block w-full overflow-hidden p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--ats-accent)] focus-visible:outline-none"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                                    Active Candidates
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                    {totalCandidates}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/12 text-sky-700 ring-1 ring-sky-500/20 transition group-hover:bg-sky-500/20 dark:text-sky-300">
                                <Users
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-sky-800 dark:text-sky-300">
                                <Globe
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                />{' '}
                                {lifecycle.applications} New
                            </span>
                            <span className="text-[11px] font-semibold text-slate-700 group-hover:text-[#0369A1] dark:text-slate-200">
                                Filter →
                            </span>
                        </div>
                    </button>

                    <Link
                        href="/interviews"
                        className="ats-glass-card group relative block overflow-hidden p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--ats-accent)] focus-visible:outline-none"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                                    Interviews &amp; Offers
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                    {lifecycle.interview + lifecycle.offer}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/12 text-amber-700 ring-1 ring-amber-500/20 transition group-hover:bg-amber-500/20 dark:text-amber-300">
                                <Award
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-900 dark:text-amber-300">
                                {lifecycle.interview} Interviews •{' '}
                                {lifecycle.offer} Offers
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-700 group-hover:text-[#0369A1] dark:text-slate-200">
                                Evaluate{' '}
                                <ArrowUpRight
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                            </span>
                        </div>
                    </Link>

                    <Link
                        href="/employees"
                        className="ats-glass-card group relative block overflow-hidden p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[var(--ats-accent)] focus-visible:outline-none"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
                                    Active Workforce
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-950 tabular-nums dark:text-white">
                                    {lifecycle.active_employees}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/20 transition group-hover:bg-emerald-500/20 dark:text-emerald-300">
                                <UserCheck
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-800 dark:text-emerald-300">
                                <CheckCircle2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                />{' '}
                                {lifecycle.onboarding} Onboarding
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-700 group-hover:text-[#0369A1] dark:text-slate-200">
                                Directory{' '}
                                <ArrowUpRight
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                            </span>
                        </div>
                    </Link>
                </section>

                {/* ROW 2: Balanced 12-Column Analytics Bento — 4x2 Funnel Grid (8 cols) + Portal Sources & Property Card (4 cols) */}
                <section className="grid gap-5 xl:grid-cols-12">
                    {/* Interactive 8-Stage Conversion Funnel (Clean 4x2 Bento Grid — zero cramped labels) */}
                    <div className="ats-surface flex flex-col justify-between p-5 xl:col-span-8">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-[15px] font-bold tracking-tight text-slate-950 dark:text-white">
                                    Hiring &amp; Employee Conversion Funnel
                                </h2>
                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                    Click any stage to filter the live Candidate
                                    Pipeline below.
                                </p>
                            </div>
                            {hasActiveFilters && (
                                <GlassButton
                                    type="button"
                                    size="sm"
                                    material="tinted"
                                    icon={<X />}
                                    iconPosition="start"
                                    className={GLASS_BTN_SUBTLE}
                                    onClick={() =>
                                        applyFilter({
                                            position: '',
                                            property_id: null,
                                            stage: '',
                                            search: '',
                                            status: '',
                                            requisition_id: null,
                                        })
                                    }
                                >
                                    Reset Filters
                                </GlassButton>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {funnelStages.map((stage) => {
                                const Icon = stage.icon;
                                const isSelected =
                                    stage.key !== '' &&
                                    filters.stage === stage.key;
                                return (
                                    <button
                                        key={stage.label}
                                        type="button"
                                        onClick={() =>
                                            applyFilter({
                                                stage:
                                                    stage.key === '' ||
                                                        isSelected
                                                        ? ''
                                                        : stage.key,
                                            })
                                        }
                                        className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition ${isSelected
                                                ? 'border-[var(--ats-accent)] bg-sky-50/80 ring-2 ring-[var(--ats-accent)]/25 dark:bg-sky-500/15'
                                                : 'border-white/70 bg-white/55 hover:border-[var(--ats-accent)]/40 hover:bg-white/85 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-700 shadow-2xs ring-1 ring-slate-200/70">
                                                <Icon
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-slate-600 ring-1 ring-slate-200/70">
                                                {stage.conversion}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-baseline justify-between gap-2">
                                            <p className="text-xs font-semibold text-slate-700">
                                                {stage.label}
                                            </p>
                                            <p className="text-xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                                                {stage.value}
                                            </p>
                                        </div>

                                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                                            <div
                                                className={`h-full rounded-full bg-gradient-to-r ${stage.barColor}`}
                                                style={{
                                                    width: `${stage.pct}%`,
                                                }}
                                            />
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right 4 Cols: Liquid Glass Portal Source Attribution + Property Card */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
                        <div className="ats-glass-card p-5">
                            <div className="mb-3.5 flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                                        Portal Application Sources
                                    </h3>
                                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                        Direct API v1 &amp; Career Site
                                        ingestion
                                    </p>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-emerald-800 ring-1 ring-emerald-200 dark:text-emerald-300">
                                    HMAC Verified
                                </span>
                            </div>

                            <div className="space-y-3">
                                {portalSources.map((src) => (
                                    <div key={src.name} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-800 dark:text-slate-100">
                                                {src.name}
                                            </span>
                                            <span className="font-bold text-slate-950 tabular-nums dark:text-white">
                                                {src.pct}%{' '}
                                                <span className="font-medium text-slate-600 dark:text-slate-300">
                                                    ({src.count})
                                                </span>
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                                            <div
                                                className={`h-full rounded-full ${src.color}`}
                                                style={{ width: `${src.pct}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="group relative overflow-hidden rounded-[28px] border border-white/25 shadow-md">
                            <img
                                src="/images/ats/property-palm-terrace.jpg"
                                alt="ATS Communities"
                                className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#081726]/90 via-[#081726]/40 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                                <div className="min-w-0">
                                    <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-300 uppercase">
                                        <Building2
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        ATS Locations
                                    </p>
                                    <p className="truncate text-sm font-semibold text-white">
                                        Active Sites &amp; Portfolio Communities
                                    </p>
                                </div>
                                <GlassButton
                                    asChild
                                    size="sm"
                                    tint={0.28}
                                    icon={<ArrowUpRight />}
                                    iconPosition="end"
                                    className="!text-white"
                                >
                                    <Link href="/onboarding">Onboarding</Link>
                                </GlassButton>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ROW 3: Full-Width Candidate Pipeline (Table + Kanban Board Switcher) */}
                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                                    Candidate Pipeline
                                </h2>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-slate-800 tabular-nums dark:text-slate-200">
                                    {pagination.total} applications
                                </span>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                                <span>
                                    {requisitionTitle
                                        ? `Opening: ${requisitionTitle}`
                                        : 'Applications from the careers form and connected job portals.'}
                                </span>
                                {filters.requisition_id && (
                                    <GlassButton
                                        type="button"
                                        size="sm"
                                        material="tinted"
                                        icon={<X />}
                                        iconPosition="start"
                                        className={GLASS_BTN_SUBTLE}
                                        onClick={() =>
                                            applyFilter({
                                                requisition_id: null,
                                            })
                                        }
                                    >
                                        Clear opening
                                    </GlassButton>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    applyFilter({
                                        search: pipelineSearch.trim(),
                                    });
                                }}
                                className="w-full sm:w-56"
                            >
                                <GlassInput
                                    id="dashboard-pipeline-search"
                                    type="search"
                                    size="md"
                                    clearable
                                    clearLabel="Clear candidate search"
                                    optics={GLASS_INPUT_OPTICS}
                                    start={<Search className="size-4" />}
                                    value={pipelineSearch}
                                    onValueChange={(next) => {
                                        setPipelineSearch(next);
                                        if (next === '' && filters.search) {
                                            applyFilter({ search: '' });
                                        }
                                    }}
                                    placeholder="Filter candidates..."
                                    className="w-full"
                                />
                            </form>

                            {/* Liquid Glass Segmented View Toggle (Table vs Board) */}
                            <GlassTabs
                                aria-label="Pipeline view mode"
                                size="md"
                                value={viewMode}
                                onValueChange={(v) =>
                                    setViewMode(v as 'table' | 'board')
                                }
                                options={[
                                    { value: 'table', label: 'Table' },
                                    { value: 'board', label: 'Board' },
                                ]}
                            />

                            <GlassFilterDropdown
                                ariaLabel="Filter by position"
                                placeholder="All Positions"
                                value={filters.position || '__all__'}
                                onValueChange={(v) => {
                                    const next = v === '__all__' ? '' : v;
                                    if (next !== filters.position) {
                                        applyFilter({ position: next });
                                    }
                                }}
                                className="w-44"
                                options={[
                                    {
                                        value: '__all__',
                                        label: 'All Positions',
                                    },
                                    ...Array.from(
                                        new Set(
                                            (positions ?? []).filter(Boolean),
                                        ),
                                    ).map((pos) => ({
                                        value: pos,
                                        label: pos,
                                    })),
                                ]}
                            />

                            <GlassFilterDropdown
                                ariaLabel="Filter by status"
                                placeholder="All Statuses"
                                value={filters.status || '__all__'}
                                onValueChange={(v) => {
                                    const next = v === '__all__' ? '' : v;
                                    if (next !== filters.status) {
                                        applyFilter({ status: next });
                                    }
                                }}
                                className="w-40"
                                options={[
                                    { value: '__all__', label: 'All Statuses' },
                                    ...(statuses ?? [])
                                        .filter((s) => Boolean(s.value))
                                        .map(({ value, label }) => ({
                                            value,
                                            label,
                                        })),
                                ]}
                            />

                            <GlassFilterDropdown
                                ariaLabel="Filter by property"
                                placeholder="All Properties"
                                value={
                                    filters.property_id
                                        ? String(filters.property_id)
                                        : '__all__'
                                }
                                onValueChange={(v) => {
                                    const next =
                                        v === '__all__' ? null : Number(v);
                                    if (next !== filters.property_id) {
                                        applyFilter({ property_id: next });
                                    }
                                }}
                                className="w-44"
                                options={[
                                    {
                                        value: '__all__',
                                        label: 'All Properties',
                                    },
                                    ...(properties ?? []).map((prop) => ({
                                        value: String(prop.id),
                                        label: prop.name,
                                    })),
                                ]}
                            />
                        </div>
                    </div>

                    {viewMode === 'table' ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <th className="px-6 py-3.5">
                                            Candidate
                                        </th>
                                        <th className="px-4 py-3.5">
                                            Role &amp; Source
                                        </th>
                                        <th className="px-4 py-3.5">
                                            Property / Location
                                        </th>
                                        <th className="px-4 py-3.5">Stage</th>
                                        <th className="px-4 py-3.5">Status</th>
                                        <th className="px-4 py-3.5">
                                            Next Action
                                        </th>
                                        <th className="px-6 py-3.5 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pipeline.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-12 text-center text-sm text-slate-500"
                                            >
                                                No candidates match the active
                                                filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        pipeline.map((row, index) => {
                                            const st =
                                                STAGE_STYLES[row.stage] ??
                                                STAGE_STYLES.application;
                                            return (
                                                <tr
                                                    key={row.ulid}
                                                    className="transition-colors hover:bg-sky-50/35"
                                                >
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3.5">
                                                            {row.candidate_email ===
                                                                'jordan.martinez@email.com' ? (
                                                                <img
                                                                    src="/images/ats/jordan-martinez.jpg"
                                                                    alt={
                                                                        row.candidate_name
                                                                    }
                                                                    className="h-10 w-10 shrink-0 rounded-full object-cover shadow-xs ring-2 ring-white"
                                                                />
                                                            ) : (
                                                                <div
                                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-2xs ${AVATAR_TONES[
                                                                        index %
                                                                        AVATAR_TONES.length
                                                                        ]
                                                                        }`}
                                                                >
                                                                    {
                                                                        row.candidate_initials
                                                                    }
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <p className="truncate font-semibold text-slate-900">
                                                                    {
                                                                        row.candidate_name
                                                                    }
                                                                </p>
                                                                <p className="truncate text-xs text-slate-500">
                                                                    {
                                                                        row.candidate_email
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <p className="font-semibold text-slate-800">
                                                            {row.position}
                                                        </p>
                                                        <span
                                                            className={`mt-1 inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap uppercase ${PORTAL_BADGE[
                                                                row
                                                                    .source_portal
                                                                ] ??
                                                                PORTAL_BADGE.career_site
                                                                }`}
                                                        >
                                                            {row.source_portal.replace(
                                                                '_',
                                                                ' ',
                                                            )}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <p className="flex items-center gap-1.5 font-medium text-slate-800">
                                                            <MapPin
                                                                className="h-3.5 w-3.5 shrink-0 text-slate-400"
                                                                aria-hidden="true"
                                                            />
                                                            {row.property_name}
                                                        </p>
                                                        <p className="pl-5 text-xs text-slate-500">
                                                            {
                                                                row.property_location
                                                            }
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${st.badge}`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
                                                                aria-hidden="true"
                                                            />
                                                            {row.stage_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-emerald-700">
                                                            <Clock
                                                                className="h-3 w-3 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                            {row.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-4 text-xs font-medium text-slate-700">
                                                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                                            <Calendar
                                                                className="h-3.5 w-3.5 text-slate-400"
                                                                aria-hidden="true"
                                                            />
                                                            {row.next_action}
                                                        </span>
                                                        {row.next_action !==
                                                            '—' &&
                                                            row.next_action_date && (
                                                                <span className="mt-1 block text-xs text-slate-500">
                                                                    Due{' '}
                                                                    {
                                                                        row.next_action_date
                                                                    }
                                                                </span>
                                                            )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="inline-flex items-center gap-2">
                                                            <Link
                                                                href={`/interviews/${row.ulid}`}
                                                                className="inline-flex h-8 items-center rounded-full border border-black/10 bg-white/90 px-3.5 text-xs font-semibold text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:border-[var(--ats-accent)] hover:text-[var(--ats-accent)] dark:border-white/15 dark:bg-slate-800/90 dark:text-white"
                                                            >
                                                                View
                                                            </Link>
                                                            <GlassDropdownMenu>
                                                                <GlassDropdownMenuTrigger
                                                                    aria-label={`More actions for ${row.candidate_name}`}
                                                                    className={`h-8 w-8 !px-0 ${GLASS_BTN_SUBTLE}`}
                                                                >
                                                                    <MoreHorizontal
                                                                        className="h-4 w-4"
                                                                        aria-hidden="true"
                                                                    />
                                                                </GlassDropdownMenuTrigger>
                                                                <GlassDropdownMenuContent align="end">
                                                                    <GlassDropdownMenuItem
                                                                        onSelect={() =>
                                                                            router.visit(
                                                                                `/interviews/${row.ulid}`,
                                                                            )
                                                                        }
                                                                    >
                                                                        Interview
                                                                        &amp;
                                                                        Offer
                                                                    </GlassDropdownMenuItem>
                                                                    {row.resume_url && (
                                                                        <GlassDropdownMenuItem
                                                                            onSelect={() => {
                                                                                if (
                                                                                    row.resume_url
                                                                                ) {
                                                                                    window.open(
                                                                                        row.resume_url,
                                                                                        '_blank',
                                                                                        'noopener,noreferrer',
                                                                                    );
                                                                                }
                                                                            }}
                                                                        >
                                                                            Download
                                                                            Resume
                                                                        </GlassDropdownMenuItem>
                                                                    )}
                                                                    {(row.stage ===
                                                                        'onboarding' ||
                                                                        row.stage ===
                                                                        'active_employee') && (
                                                                            <GlassDropdownMenuItem
                                                                                onSelect={() =>
                                                                                    router.visit(
                                                                                        checklist(
                                                                                            row.ulid,
                                                                                        )
                                                                                            .url,
                                                                                    )
                                                                                }
                                                                            >
                                                                                Onboarding
                                                                                Checklist
                                                                            </GlassDropdownMenuItem>
                                                                        )}
                                                                    <GlassDropdownMenuSeparator />
                                                                    {![
                                                                        'onboarding',
                                                                        'active_employee',
                                                                    ].includes(
                                                                        row.stage,
                                                                    ) &&
                                                                        ![
                                                                            'rejected',
                                                                            'withdrawn',
                                                                        ].includes(
                                                                            row.status,
                                                                        ) &&
                                                                        MOVE_STAGES.filter(
                                                                            (
                                                                                item,
                                                                            ) =>
                                                                                item.value !==
                                                                                row.stage,
                                                                        ).map(
                                                                            (
                                                                                ms,
                                                                            ) => (
                                                                                <GlassDropdownMenuItem
                                                                                    key={
                                                                                        ms.value
                                                                                    }
                                                                                    onSelect={() =>
                                                                                        handleStageMove(
                                                                                            row.ulid,
                                                                                            row.candidate_name,
                                                                                            ms.value,
                                                                                            ms.label,
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        ms.label
                                                                                    }
                                                                                </GlassDropdownMenuItem>
                                                                            ),
                                                                        )}
                                                                </GlassDropdownMenuContent>
                                                            </GlassDropdownMenu>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        /* Modern Full-Width Liquid Glass Kanban Board View */
                        <div className="grid gap-4 p-5 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
                            {KANBAN_COLUMNS.map((col) => {
                                const cards = pipeline.filter((item) =>
                                    col.key === 'assessment'
                                        ? item.stage === 'assessment' ||
                                        item.stage === 'screening'
                                        : item.stage === col.key,
                                );
                                return (
                                    <div
                                        key={col.key}
                                        className="flex flex-col rounded-2xl border border-white/65 bg-white/55 p-3 dark:border-white/10 dark:bg-white/[0.03]"
                                    >
                                        <div className="mb-3 flex items-center justify-between px-1">
                                            <span className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                                                <span
                                                    className={`h-2 w-2 rounded-full ${col.accent}`}
                                                    aria-hidden="true"
                                                />
                                                {col.title}
                                            </span>
                                            <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums ring-1 ring-slate-200/80 dark:bg-white/10 dark:text-slate-200 dark:ring-white/15">
                                                {cards.length}
                                            </span>
                                        </div>

                                        <div className="space-y-2.5">
                                            {cards.length === 0 ? (
                                                <p className="rounded-xl border border-dashed border-slate-300/80 py-6 text-center text-xs text-slate-400 dark:border-white/15">
                                                    No candidates
                                                </p>
                                            ) : (
                                                cards.map((card) => (
                                                    <Link
                                                        key={card.ulid}
                                                        href={`/interviews/${card.ulid}`}
                                                        className="block rounded-2xl border border-white/75 bg-white/85 p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-[var(--ats-accent)] hover:shadow-md dark:border-white/12 dark:bg-slate-800/85 dark:hover:bg-slate-800"
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            {card.candidate_email ===
                                                                'jordan.martinez@email.com' ? (
                                                                <img
                                                                    src="/images/ats/jordan-martinez.jpg"
                                                                    alt={
                                                                        card.candidate_name
                                                                    }
                                                                    className="h-8 w-8 rounded-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                                                                    {
                                                                        card.candidate_initials
                                                                    }
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <p className="truncate text-xs font-bold text-slate-900">
                                                                    {
                                                                        card.candidate_name
                                                                    }
                                                                </p>
                                                                <p className="truncate text-[11px] text-slate-500">
                                                                    {
                                                                        card.position
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                                                            <span className="truncate">
                                                                {
                                                                    card.property_name
                                                                }
                                                            </span>
                                                            <span className="font-semibold text-emerald-700">
                                                                {
                                                                    card.status_label
                                                                }
                                                            </span>
                                                        </div>
                                                    </Link>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    {pagination.from !== null && (
                        <nav
                            aria-label="Pipeline pages"
                            className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4"
                        >
                            <p
                                className="text-sm text-slate-500"
                                aria-live="polite"
                            >
                                Showing {pagination.from}–{pagination.to} of{' '}
                                {pagination.total}
                            </p>
                            <div className="flex gap-2">
                                {pagination.previous && (
                                    <GlassButton
                                        asChild
                                        size="sm"
                                        material="tinted"
                                        className={GLASS_BTN_SUBTLE}
                                    >
                                        <Link
                                            href={pagination.previous}
                                            preserveState
                                            preserveScroll
                                        >
                                            Previous
                                        </Link>
                                    </GlassButton>
                                )}
                                {pagination.next && (
                                    <GlassButton
                                        asChild
                                        size="sm"
                                        material="tinted"
                                        className={GLASS_BTN_SUBTLE}
                                    >
                                        <Link
                                            href={pagination.next}
                                            preserveState
                                            preserveScroll
                                        >
                                            Next
                                        </Link>
                                    </GlassButton>
                                )}
                            </div>
                        </nav>
                    )}
                </section>
            </div>
        </div>
    );
}

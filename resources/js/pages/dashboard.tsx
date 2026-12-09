import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpRight,
    Award,
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Columns3,
    FileText,
    Globe,
    Layers,
    LayoutList,
    Mail,
    MapPin,
    MoreHorizontal,
    Plus,
    Search,
    TrendingUp,
    UserCheck,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AtsHeroBanner } from '@/layouts/ats-layout';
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
                badge="Live Redis & Multi-Portal Command Center"
                title="Recruitment & HR Workflow"
                subtitle="Real-time talent acquisition, portal ingestion, onboarding readiness, and workforce operations."
                actions={
                    <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="rounded-xl border-white/25 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20 hover:text-white"
                    >
                        <Link href="/job-openings">
                            <Briefcase
                                className="mr-1.5 h-4 w-4"
                                aria-hidden="true"
                            />
                            Job Openings
                        </Link>
                    </Button>
                }
            />

            {/* Balanced Executive Container (max-w-[1360px]) */}
            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* ROW 1: 4 Crisp Executive Bento KPI Cards */}
                <section
                    aria-label="Key recruitment metrics"
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                >
                    <Link
                        href="/job-openings"
                        className="ats-surface ats-surface-interactive group relative overflow-hidden p-4 text-left"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Open Requisitions
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081726] tabular-nums">
                                    {lifecycle.open_roles}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition group-hover:bg-blue-100">
                                <Briefcase
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-700">
                                <TrendingUp
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                />{' '}
                                {properties.length} Locations
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-[#0369A1]">
                                Manage →
                            </span>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => applyFilter({ stage: '' })}
                        className="ats-surface ats-surface-interactive group relative overflow-hidden p-4 text-left"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Active Candidates
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081726] tabular-nums">
                                    {totalCandidates}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100 transition group-hover:bg-sky-100">
                                <Users
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-sky-700">
                                <Globe className="h-3 w-3" aria-hidden="true" />{' '}
                                {lifecycle.applications} New
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400 group-hover:text-[#0369A1]">
                                Filter →
                            </span>
                        </div>
                    </button>

                    <Link
                        href="/interviews"
                        className="ats-surface ats-surface-interactive group relative overflow-hidden p-4 text-left"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Interviews &amp; Offers
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081726] tabular-nums">
                                    {lifecycle.interview + lifecycle.offer}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-100 transition group-hover:bg-amber-100">
                                <Award
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-amber-800">
                                {lifecycle.interview} Interviews •{' '}
                                {lifecycle.offer} Offers
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400 group-hover:text-[#0369A1]">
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
                        className="ats-surface ats-surface-interactive group relative overflow-hidden p-4 text-left"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    Active Workforce
                                </p>
                                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#081726] tabular-nums">
                                    {lifecycle.active_employees}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 transition group-hover:bg-emerald-100">
                                <UserCheck
                                    className="h-4.5 w-4.5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-700">
                                <CheckCircle2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                />{' '}
                                {lifecycle.onboarding} Onboarding
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400 group-hover:text-[#0369A1]">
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
                                <h2 className="text-[15px] font-bold tracking-tight text-slate-900">
                                    Hiring &amp; Employee Conversion Funnel
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Click any stage to filter the live Candidate
                                    Pipeline below.
                                </p>
                            </div>
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-8 rounded-lg text-xs"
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
                                    <X
                                        className="mr-1 h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />{' '}
                                    Reset Filters
                                </Button>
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
                                        className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                                            isSelected
                                                ? 'border-[#0369A1] bg-sky-50/70 ring-2 ring-[#0369A1]/20'
                                                : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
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

                    {/* Right 4 Cols: Multi-Portal Source Attribution + Property Card */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
                        <div className="ats-surface p-5">
                            <div className="mb-3.5 flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Portal Application Sources
                                    </h3>
                                    <p className="text-[11px] text-slate-500">
                                        Direct API v1 &amp; Career Site
                                        ingestion
                                    </p>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold whitespace-nowrap text-emerald-700 ring-1 ring-emerald-200">
                                    HMAC Verified
                                </span>
                            </div>

                            <div className="space-y-3">
                                {portalSources.map((src) => (
                                    <div key={src.name} className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold text-slate-700">
                                                {src.name}
                                            </span>
                                            <span className="font-bold text-slate-900 tabular-nums">
                                                {src.pct}%{' '}
                                                <span className="font-normal text-slate-400">
                                                    ({src.count})
                                                </span>
                                            </span>
                                        </div>
                                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className={`h-full rounded-full ${src.color}`}
                                                style={{ width: `${src.pct}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="group relative overflow-hidden rounded-2xl border border-slate-200 shadow-xs">
                            <img
                                src="/images/ats/property-palm-terrace.jpg"
                                alt="ATS Communities"
                                className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#081726]/90 via-[#081726]/40 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white">
                                <div>
                                    <p className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-amber-300 uppercase">
                                        <Building2
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        ATS Locations
                                    </p>
                                    <p className="text-sm font-semibold">
                                        Active Sites &amp; Portfolio Communities
                                    </p>
                                </div>
                                <Link
                                    href="/onboarding"
                                    className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white backdrop-blur-xs transition hover:bg-white/25"
                                >
                                    Onboarding →
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ROW 3: Full-Width Candidate Pipeline (Table + Kanban Board Switcher) */}
                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-base font-bold tracking-tight text-slate-900">
                                    Candidate Pipeline
                                </h2>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-slate-700 tabular-nums">
                                    {pagination.total} applications
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {requisitionTitle
                                    ? `Opening: ${requisitionTitle}`
                                    : 'Applications from the careers form and connected job portals.'}
                                {filters.requisition_id && (
                                    <button
                                        type="button"
                                        className="ml-2 underline"
                                        onClick={() =>
                                            applyFilter({
                                                requisition_id: null,
                                            })
                                        }
                                    >
                                        Clear opening filter
                                    </button>
                                )}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Segmented View Toggle (Table vs Board) */}
                            <div
                                role="group"
                                aria-label="Pipeline view mode"
                                className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
                            >
                                <button
                                    type="button"
                                    onClick={() => setViewMode('table')}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        viewMode === 'table'
                                            ? 'bg-white text-[#081726] shadow-2xs'
                                            : 'text-slate-500 hover:text-slate-900'
                                    }`}
                                >
                                    <LayoutList
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    Table
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('board')}
                                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        viewMode === 'board'
                                            ? 'bg-white text-[#081726] shadow-2xs'
                                            : 'text-slate-500 hover:text-slate-900'
                                    }`}
                                >
                                    <Columns3
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    Board
                                </button>
                            </div>

                            <select
                                aria-label="Filter by position"
                                value={filters.position}
                                onChange={(e) =>
                                    applyFilter({ position: e.target.value })
                                }
                                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#0369A1] focus:outline-none"
                            >
                                <option value="">All Positions</option>
                                {positions.map((pos) => (
                                    <option key={pos} value={pos}>
                                        {pos}
                                    </option>
                                ))}
                            </select>

                            <select
                                aria-label="Filter by application status"
                                value={filters.status}
                                onChange={(e) =>
                                    applyFilter({ status: e.target.value })
                                }
                                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                            >
                                <option value="">All Statuses</option>
                                {statuses.map(({ value, label }) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            <select
                                aria-label="Filter by property"
                                value={filters.property_id ?? ''}
                                onChange={(e) =>
                                    applyFilter({
                                        property_id: e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    })
                                }
                                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-[#0369A1] focus:outline-none"
                            >
                                <option value="">All Properties</option>
                                {properties.map((prop) => (
                                    <option key={prop.id} value={prop.id}>
                                        {prop.name}
                                    </option>
                                ))}
                            </select>

                            <Button
                                asChild
                                size="sm"
                                className="rounded-xl bg-[#081726] text-white hover:bg-[#133252]"
                            >
                                <Link href="/apply">
                                    <Plus
                                        className="mr-1 h-4 w-4"
                                        aria-hidden="true"
                                    />{' '}
                                    Add Candidate
                                </Link>
                            </Button>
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
                                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-2xs ${
                                                                        AVATAR_TONES[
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
                                                            className={`mt-1 inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap uppercase ${
                                                                PORTAL_BADGE[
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
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <Button
                                                                asChild
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 rounded-lg px-3 text-xs font-semibold"
                                                            >
                                                                <Link
                                                                    href={`/interviews/${row.ulid}`}
                                                                >
                                                                    View
                                                                </Link>
                                                            </Button>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger
                                                                    asChild
                                                                >
                                                                    <button
                                                                        type="button"
                                                                        aria-label={`Actions for ${row.candidate_name}`}
                                                                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                                                                    >
                                                                        <MoreHorizontal
                                                                            className="h-4 w-4"
                                                                            aria-hidden="true"
                                                                        />
                                                                    </button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent
                                                                    align="end"
                                                                    className="w-52 rounded-xl"
                                                                >
                                                                    <DropdownMenuLabel>
                                                                        Candidate
                                                                        Actions
                                                                    </DropdownMenuLabel>
                                                                    <DropdownMenuItem
                                                                        asChild
                                                                    >
                                                                        <Link
                                                                            href={`/interviews/${row.ulid}`}
                                                                        >
                                                                            Interview
                                                                            &amp;
                                                                            Offer
                                                                        </Link>
                                                                    </DropdownMenuItem>
                                                                    {row.resume_url && (
                                                                        <DropdownMenuItem
                                                                            asChild
                                                                        >
                                                                            <a
                                                                                href={
                                                                                    row.resume_url
                                                                                }
                                                                            >
                                                                                Download
                                                                                Resume
                                                                            </a>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {(row.stage ===
                                                                        'onboarding' ||
                                                                        row.stage ===
                                                                            'active_employee') && (
                                                                        <DropdownMenuItem
                                                                            asChild
                                                                        >
                                                                            <Link
                                                                                href={checklist(
                                                                                    row.ulid,
                                                                                )}
                                                                            >
                                                                                Onboarding
                                                                                Checklist
                                                                            </Link>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    <DropdownMenuSeparator />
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
                                                                                <DropdownMenuItem
                                                                                    key={
                                                                                        ms.value
                                                                                    }
                                                                                    onClick={() =>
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
                                                                                </DropdownMenuItem>
                                                                            ),
                                                                        )}
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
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
                        /* Modern Full-Width Kanban Board View */
                        <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-5">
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
                                        className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3"
                                    >
                                        <div className="mb-3 flex items-center justify-between px-1">
                                            <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                                                <span
                                                    className={`h-2 w-2 rounded-full ${col.accent}`}
                                                    aria-hidden="true"
                                                />
                                                {col.title}
                                            </span>
                                            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums ring-1 ring-slate-200">
                                                {cards.length}
                                            </span>
                                        </div>

                                        <div className="space-y-2.5">
                                            {cards.length === 0 ? (
                                                <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                                                    No candidates
                                                </p>
                                            ) : (
                                                cards.map((card) => (
                                                    <Link
                                                        key={card.ulid}
                                                        href={`/interviews/${card.ulid}`}
                                                        className="block rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-[#0369A1] hover:shadow-sm"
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
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={pagination.previous}
                                            preserveState
                                            preserveScroll
                                        >
                                            Previous
                                        </Link>
                                    </Button>
                                )}
                                {pagination.next && (
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={pagination.next}
                                            preserveState
                                            preserveScroll
                                        >
                                            Next
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </nav>
                    )}
                </section>
            </div>
        </div>
    );
}

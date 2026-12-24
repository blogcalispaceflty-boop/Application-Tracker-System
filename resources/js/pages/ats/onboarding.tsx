import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileText,
    MapPin,
    Search,
    UserCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { GlassFilterDropdown } from '@/components/glass-filter-dropdown';
import { GlassButton } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';
import { checklist } from '@/routes/ats/onboarding';

interface OnboardingRow {
    ulid: string;
    name: string;
    initials: string;
    avatar_url: string | null;
    email: string;
    phone: string;
    position: string;
    property_name: string;
    verified_docs: number;
    submitted_docs: number;
    required_docs: number;
    progress_percent: number;
    hr_review: string;
    projected_start: string;
    offer_signed: boolean;
    offer_document_url: string | null;
}

interface Props {
    lifecycle: {
        onboarding: number;
        active_employees: number;
        offer: number;
    };
    rows: OnboardingRow[];
}

export default function Onboarding({ lifecycle, rows }: Props) {
    const initialStatus =
        typeof window !== 'undefined'
            ? (new URLSearchParams(window.location.search).get('status') ?? '')
            : '';

    const [search, setSearch] = useState('');
    const [positionFilter, setPositionFilter] = useState('');
    const [propertyFilter, setPropertyFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState(initialStatus);

    const uniquePositions = Array.from(new Set(rows.map((r) => r.position)));
    const uniqueProperties = Array.from(
        new Set(rows.map((r) => r.property_name)),
    );

    const filteredRows = rows.filter((r) => {
        const term = search.trim().toLowerCase();
        const matchesSearch =
            !term ||
            r.name.toLowerCase().includes(term) ||
            r.email.toLowerCase().includes(term) ||
            r.position.toLowerCase().includes(term) ||
            r.property_name.toLowerCase().includes(term);
        const matchesPosition =
            !positionFilter || r.position === positionFilter;
        const matchesProperty =
            !propertyFilter || r.property_name === propertyFilter;
        const matchesStatus = !statusFilter || r.hr_review === statusFilter;

        return (
            matchesSearch && matchesPosition && matchesProperty && matchesStatus
        );
    });

    const pendingDocsCount = rows.filter(
        (r) => r.hr_review === 'Pending Docs',
    ).length;
    const inReviewCount = rows.filter(
        (r) =>
            r.hr_review === 'In Review' ||
            r.hr_review === 'Re-Upload Requested',
    ).length;
    const approvedCount = rows.filter((r) => r.hr_review === 'Approved').length;

    const kpis = [
        {
            label: 'Active Onboarding',
            value: rows.length,
            meta: 'Live queue',
            tone: 'text-sky-700',
            icon: Users,
            bg: 'bg-sky-50 text-sky-700',
            filter: '',
        },
        {
            label: 'Awaiting Docs',
            value: pendingDocsCount,
            meta: 'Candidate upload pending',
            tone: 'text-slate-500',
            icon: FileText,
            bg: 'bg-slate-100 text-slate-700',
            filter: 'Pending Docs',
        },
        {
            label: 'Needs HR Review',
            value: inReviewCount,
            meta: 'Uploaded docs to verify',
            tone: 'text-amber-600',
            icon: Clock,
            bg: 'bg-amber-50 text-amber-700',
            filter: 'In Review',
        },
        {
            label: 'Docs Cleared',
            value: approvedCount,
            meta: 'Ready to activate',
            tone: 'text-emerald-600',
            icon: CheckCircle2,
            bg: 'bg-emerald-50 text-emerald-700',
            filter: 'Approved',
        },
        {
            label: 'Active Employees',
            value: lifecycle.active_employees,
            meta: 'Completed onboarding',
            tone: 'text-indigo-700',
            icon: UserCheck,
            bg: 'bg-indigo-50 text-indigo-700',
            filter: '',
        },
    ];

    const positionCounts = uniquePositions.map((pos) => ({
        title: pos,
        count: `${rows.filter((r) => r.position === pos).length} Onboarding`,
    }));

    return (
        <div>
            <Head title="Employee Onboarding" />

            <AtsHeroBanner
                badge="Stage 05 · Compliance & Start Readiness"
                title="Employee Onboarding"
                subtitle="Track real uploaded compliance paperwork, review candidate documents, and promote cleared hires to Active Employee."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Top 5 Real-Time Interactive KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {kpis.map((kpi) => {
                        const Icon = kpi.icon;
                        const active =
                            statusFilter !== '' && statusFilter === kpi.filter;
                        return (
                            <button
                                key={kpi.label}
                                type="button"
                                onClick={() =>
                                    setStatusFilter(
                                        statusFilter === kpi.filter
                                            ? ''
                                            : kpi.filter,
                                    )
                                }
                                className={`ats-surface ats-surface-interactive flex items-center gap-3.5 p-4 text-left ${
                                    active ? 'ring-2 ring-[#0369A1]' : ''
                                }`}
                            >
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${kpi.bg}`}
                                >
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-slate-500">
                                        {kpi.label}
                                    </p>
                                    <p className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                                        {kpi.value}
                                    </p>
                                    <p
                                        className={`truncate text-[11px] font-semibold ${kpi.tone}`}
                                    >
                                        {kpi.meta}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Main Split: Position Breakdown | Real Onboarding Table */}
                <div className="grid gap-5 lg:grid-cols-12">
                    <aside className="space-y-4 lg:col-span-3">
                        <div className="ats-surface p-4">
                            <h2 className="mb-3 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                Onboarding by Role
                            </h2>
                            <div className="space-y-2">
                                {positionCounts.length === 0 ? (
                                    <p className="py-5 text-center text-xs text-slate-400">
                                        No candidates currently in Onboarding.
                                    </p>
                                ) : (
                                    positionCounts.map((pos) => {
                                        const selected =
                                            positionFilter === pos.title;
                                        return (
                                            <button
                                                key={pos.title}
                                                type="button"
                                                onClick={() =>
                                                    setPositionFilter(
                                                        selected
                                                            ? ''
                                                            : pos.title,
                                                    )
                                                }
                                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${
                                                    selected
                                                        ? 'border-sky-500 bg-sky-50/70'
                                                        : 'border-slate-100 bg-slate-50/70 hover:border-slate-300 hover:bg-white'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100/80 text-amber-800">
                                                        <Building2 className="h-4 w-4" />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-slate-900">
                                                            {pos.title}
                                                        </p>
                                                        <p className="text-[11px] text-slate-500">
                                                            {pos.count}
                                                        </p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-slate-400" />
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </aside>

                    <section className="ats-surface overflow-hidden lg:col-span-9">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Active Onboarding Queue (
                                    {filteredRows.length})
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Candidates appear here automatically after
                                    signing their Offer Letter. Review uploaded
                                    documents or activate cleared hires.
                                </p>
                            </div>
                            <GlassButton
                                asChild
                                size="sm"
                                material="tinted"
                                className={GLASS_BTN_SUBTLE}
                            >
                                <Link href="/employees">
                                    View Active Employees →
                                </Link>
                            </GlassButton>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 bg-slate-50/50 px-5 py-3.5">
                            <div className="min-w-[220px] flex-1">
                                <GlassInput
                                    type="search"
                                    size="md"
                                    clearable={false}
                                    optics={GLASS_INPUT_OPTICS}
                                    value={search}
                                    onValueChange={setSearch}
                                    start={<Search />}
                                    placeholder="Search by candidate, email, role, or property..."
                                    className="w-full"
                                    aria-label="Search onboarding candidates"
                                />
                            </div>
                            {uniqueProperties.length > 0 && (
                                <GlassFilterDropdown
                                    ariaLabel="Filter by location"
                                    placeholder="All Locations"
                                    value={propertyFilter || '__all__'}
                                    onValueChange={(v) =>
                                        setPropertyFilter(
                                            v === '__all__' ? '' : v,
                                        )
                                    }
                                    className="w-44"
                                    options={[
                                        {
                                            value: '__all__',
                                            label: 'All Locations',
                                        },
                                        ...uniqueProperties.map((p) => ({
                                            value: p,
                                            label: p,
                                        })),
                                    ]}
                                />
                            )}
                            <GlassFilterDropdown
                                ariaLabel="Filter by review status"
                                placeholder="All Review Statuses"
                                value={statusFilter || '__all__'}
                                onValueChange={(v) =>
                                    setStatusFilter(v === '__all__' ? '' : v)
                                }
                                className="w-48"
                                options={[
                                    {
                                        value: '__all__',
                                        label: 'All Review Statuses',
                                    },
                                    {
                                        value: 'Awaiting Signature',
                                        label: 'Awaiting Signature',
                                    },
                                    {
                                        value: 'Pending Docs',
                                        label: 'Pending Docs',
                                    },
                                    { value: 'In Review', label: 'In Review' },
                                    {
                                        value: 'Re-Upload Requested',
                                        label: 'Re-Upload Requested',
                                    },
                                    { value: 'Approved', label: 'Approved' },
                                ]}
                            />
                        </div>

                        {filteredRows.length === 0 ? (
                            <div className="px-6 py-16 text-center">
                                <CheckCircle2 className="mx-auto h-10 w-10 text-slate-300" />
                                <h3 className="mt-3 text-sm font-bold text-slate-900">
                                    No candidates in Onboarding right now
                                </h3>
                                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                    Once a candidate digitally signs their Offer
                                    Letter in the Candidate Portal, they move
                                    into Onboarding here automatically.
                                </p>
                                <div className="mt-4 flex justify-center gap-2">
                                    <GlassButton
                                        asChild
                                        size="sm"
                                        material="tinted"
                                        className={GLASS_BTN_PRIMARY}
                                    >
                                        <Link href="/interviews">
                                            Open Candidate Pipeline
                                        </Link>
                                    </GlassButton>
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                New Hire
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Role &amp; Location
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Docs Progress
                                            </th>
                                            <th className="px-4 py-3.5">
                                                HR Review
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Start Date
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredRows.map((row) => (
                                            <tr
                                                key={row.ulid}
                                                className="hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        {row.avatar_url ? (
                                                            <img
                                                                src={
                                                                    row.avatar_url
                                                                }
                                                                alt={row.name}
                                                                className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-slate-100"
                                                            />
                                                        ) : (
                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B3B49] text-xs font-bold text-white">
                                                                {row.initials}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="truncate font-bold text-slate-900">
                                                                {row.name}
                                                            </p>
                                                            <p className="truncate text-[11px] text-slate-500">
                                                                {row.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="font-semibold text-slate-800">
                                                        {row.position}
                                                    </p>
                                                    <p className="flex items-center gap-1 text-[11px] text-slate-500">
                                                        <MapPin className="h-3 w-3" />
                                                        {row.property_name}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <div className="w-36">
                                                        <div className="flex justify-between font-mono text-[11px] font-semibold">
                                                            <span className="text-slate-700">
                                                                {
                                                                    row.verified_docs
                                                                }
                                                                /
                                                                {
                                                                    row.submitted_docs
                                                                }{' '}
                                                                Verified
                                                            </span>
                                                            <span className="text-slate-400">
                                                                {
                                                                    row.progress_percent
                                                                }
                                                                %
                                                            </span>
                                                        </div>
                                                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                                            <div
                                                                className="h-full rounded-full bg-emerald-500 transition-all"
                                                                style={{
                                                                    width: `${row.progress_percent}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                                            row.hr_review ===
                                                            'Approved'
                                                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                                : row.hr_review ===
                                                                    'Re-Upload Requested'
                                                                  ? 'bg-rose-50 text-rose-700 ring-rose-200'
                                                                  : row.hr_review ===
                                                                      'In Review'
                                                                    ? 'bg-amber-50 text-amber-800 ring-amber-200'
                                                                    : 'bg-slate-100 text-slate-600 ring-slate-200'
                                                        }`}
                                                    >
                                                        {row.hr_review ===
                                                            'Re-Upload Requested' && (
                                                            <AlertTriangle className="h-3 w-3" />
                                                        )}
                                                        {row.hr_review}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 font-medium text-slate-600">
                                                    <span className="inline-flex items-center gap-1">
                                                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                        {row.projected_start}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {row.offer_document_url && (
                                                            <a
                                                                href={
                                                                    row.offer_document_url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                                            >
                                                                <FileText className="h-3.5 w-3.5 text-sky-600" />
                                                                Offer PDF
                                                            </a>
                                                        )}
                                                        <Link
                                                            href={checklist(
                                                                row.ulid,
                                                            )}
                                                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                                        >
                                                            Review Checklist
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

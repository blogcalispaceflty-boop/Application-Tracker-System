import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileCheck2,
    FileText,
    Search,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassFilterDropdown } from '@/components/glass-filter-dropdown';
import { GlassButton } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import {
    GLASS_BTN_PRIMARY,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';

interface EmployeeSummary {
    ulid: string;
    employee_code: string;
    name: string;
    avatar_url: string | null;
    email: string;
    position: string;
    department: string;
    property_name: string;
    compensation: string;
    verified_docs: number;
    total_docs: number;
    offer_document_url: string | null;
    hire_date: string;
}

interface AuditLogEntry {
    id: number;
    action: string;
    time: string;
    timestamp: string;
}

interface Props {
    employees: EmployeeSummary[];
    metrics: {
        active_staff: number;
        verified_docs: number;
        pending_doc_reviews: number;
        recent_events: number;
    };
    recentAuditLogs: AuditLogEntry[];
}

export default function HrOperations({
    employees,
    metrics,
    recentAuditLogs,
}: Props) {
    const [search, setSearch] = useState('');
    const [propertyFilter, setPropertyFilter] = useState('');

    const properties = useMemo(
        () => Array.from(new Set(employees.map((e) => e.property_name))).sort(),
        [employees],
    );

    const filteredEmployees = useMemo(() => {
        const term = search.trim().toLowerCase();
        return employees.filter((emp) => {
            if (propertyFilter && emp.property_name !== propertyFilter) {
                return false;
            }
            if (!term) {
                return true;
            }
            return (
                emp.name.toLowerCase().includes(term) ||
                emp.employee_code.toLowerCase().includes(term) ||
                emp.position.toLowerCase().includes(term) ||
                emp.property_name.toLowerCase().includes(term)
            );
        });
    }, [employees, propertyFilter, search]);

    const kpis = [
        {
            label: 'Active Workforce',
            value: metrics.active_staff,
            meta: 'Active employees on roster',
            icon: Users,
            tone: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Verified Compliance Docs',
            value: metrics.verified_docs,
            meta: 'Approved by HR',
            icon: FileCheck2,
            tone: 'bg-sky-50 text-sky-700',
        },
        {
            label: 'Pending Doc Reviews',
            value: metrics.pending_doc_reviews,
            meta: 'Awaiting HR sign-off',
            icon: Clock,
            tone: 'bg-amber-50 text-amber-700',
        },
        {
            label: 'Recent HR Audit Events',
            value: metrics.recent_events,
            meta: 'Logged system actions',
            icon: ShieldCheck,
            tone: 'bg-indigo-50 text-indigo-700',
        },
    ];

    return (
        <div>
            <Head title="HR Operations Center" />

            <AtsHeroBanner
                badge="Module 08 · HR Operations"
                title="HR Operations Center"
                subtitle="Monitor active staff compliance readiness, document verification health, and live HR audit events across every location."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* 4 Real HR Operations KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpis.map((kpi) => {
                        const Icon = kpi.icon;
                        return (
                            <div
                                key={kpi.label}
                                className="ats-surface flex items-center justify-between p-5"
                            >
                                <div>
                                    <p className="text-xs font-semibold text-slate-500">
                                        {kpi.label}
                                    </p>
                                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                                        {kpi.value}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-400">
                                        {kpi.meta}
                                    </p>
                                </div>
                                <div
                                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${kpi.tone}`}
                                >
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                    {/* Left 8 cols: Active Workforce Compliance Roster */}
                    <section className="ats-surface overflow-hidden lg:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Active Workforce Operations Roster (
                                    {filteredEmployees.length})
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Live compliance status, compensation, and
                                    offer records for active employees.
                                </p>
                            </div>
                            <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
                                <GlassInput
                                    type="search"
                                    size="md"
                                    clearable={false}
                                    optics={GLASS_INPUT_OPTICS}
                                    value={search}
                                    onValueChange={setSearch}
                                    start={<Search />}
                                    placeholder="Search staff, EMP ID, role..."
                                    className="w-full sm:w-64"
                                    aria-label="Search staff"
                                />
                                {properties.length > 0 && (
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
                                            ...properties.map((p) => ({
                                                value: p,
                                                label: p,
                                            })),
                                        ]}
                                    />
                                )}
                            </div>
                        </div>

                        {filteredEmployees.length === 0 ? (
                            <div className="px-6 py-16 text-center">
                                <Activity className="mx-auto h-10 w-10 text-slate-300" />
                                <h3 className="mt-3 text-sm font-bold text-slate-900">
                                    No active employees match your filter
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Activate onboarded candidates to populate
                                    the HR Operations roster.
                                </p>
                                <div className="mt-4">
                                    <GlassButton
                                        asChild
                                        size="sm"
                                        material="tinted"
                                        className={GLASS_BTN_PRIMARY}
                                    >
                                        <Link href="/employees">
                                            Open Employee Directory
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
                                                Employee
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Role &amp; Location
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Compensation
                                            </th>
                                            <th className="px-4 py-3.5">
                                                Compliance Docs
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredEmployees.map((emp) => (
                                            <tr
                                                key={emp.ulid}
                                                className="hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <p className="font-bold text-slate-900">
                                                        {emp.name}
                                                    </p>
                                                    <p className="font-mono text-[11px] text-slate-400">
                                                        {emp.employee_code} ·
                                                        Hired {emp.hire_date}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="font-semibold text-slate-800">
                                                        {emp.position}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {emp.property_name} ·{' '}
                                                        {emp.department}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5 font-semibold text-emerald-700">
                                                    {emp.compensation}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        {emp.verified_docs}/
                                                        {emp.total_docs}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        {emp.offer_document_url && (
                                                            <a
                                                                href={
                                                                    emp.offer_document_url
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
                                                            href={`/interviews/${emp.ulid}`}
                                                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B3B49] px-3 text-[11px] font-semibold text-white hover:bg-[#082c36]"
                                                        >
                                                            Record
                                                            <ExternalLink className="h-3 w-3" />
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

                    {/* Right 4 cols: Real Live HR Audit Feed */}
                    <aside className="ats-surface p-5 lg:col-span-4">
                        <h2 className="text-sm font-bold text-slate-900">
                            Recent HR Audit Activity
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Immutable log of latest HR &amp; candidate lifecycle
                            actions.
                        </p>
                        {recentAuditLogs.length === 0 ? (
                            <p className="py-10 text-center text-xs text-slate-400">
                                No recorded audit events yet.
                            </p>
                        ) : (
                            <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4 text-xs">
                                {recentAuditLogs.map((log) => (
                                    <li key={log.id}>
                                        <p className="font-bold text-slate-900">
                                            {log.action}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            {log.time} · {log.timestamp}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </aside>
                </div>
            </div>
        </div>
    );
}

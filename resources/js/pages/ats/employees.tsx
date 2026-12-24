import { Head, Link } from '@inertiajs/react';
import {
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    ExternalLink,
    FileText,
    LayoutGrid,
    List,
    Lock,
    Mail,
    MapPin,
    Phone,
    Search,
    UserCheck,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { GLASS_BTN_PRIMARY, GLASS_BTN_SUBTLE } from '@/lib/liquid-glass-theme';

interface EmployeeRecord {
    ulid: string;
    employee_code: string;
    name: string;
    avatar_url: string | null;
    email: string;
    phone: string;
    position: string;
    department: string;
    employment_type: string;
    compensation: string;
    property_name: string;
    property_location: string;
    hire_date: string;
    offer_document_url: string | null;
    verified_docs: number;
    total_docs: number;
}

interface Props {
    employees: EmployeeRecord[];
    onboardingCount?: number;
}

const AVATAR_TONES = [
    'from-sky-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-violet-500 to-purple-600',
    'from-cyan-500 to-blue-600',
];

function EmployeeAvatar({
    name,
    avatarUrl,
    size = 'md',
}: {
    name: string;
    avatarUrl: string | null;
    size?: 'sm' | 'md' | 'lg';
}) {
    const initials = name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    const toneIndex =
        name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
        AVATAR_TONES.length;
    const sizeCls =
        size === 'lg'
            ? 'h-16 w-16 text-lg'
            : size === 'sm'
              ? 'h-9 w-9 text-xs'
              : 'h-11 w-11 text-sm';

    if (avatarUrl) {
        return (
            <img
                src={avatarUrl}
                alt={name}
                className={`${sizeCls} shrink-0 rounded-2xl object-cover ring-2 ring-slate-100`}
            />
        );
    }

    return (
        <div
            className={`${sizeCls} flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${AVATAR_TONES[toneIndex]} font-bold text-white shadow-xs`}
        >
            {initials}
        </div>
    );
}

export default function Employees({ employees, onboardingCount = 0 }: Props) {
    const [searchQuery, setSearchQuery] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [typeFilter, setTypeFilter] = useState('All');
    const [viewMode, setViewMode] = useState<'split' | 'grid'>('split');
    const [selectedUlid, setSelectedUlid] = useState<string>(
        employees[0]?.ulid ?? '',
    );

    const departments = useMemo(
        () => Array.from(new Set(employees.map((e) => e.department))).sort(),
        [employees],
    );
    const propertiesCount = useMemo(
        () => new Set(employees.map((e) => e.property_name)).size,
        [employees],
    );
    const employmentTypes = useMemo(
        () =>
            Array.from(new Set(employees.map((e) => e.employment_type))).sort(),
        [employees],
    );

    const filteredEmployees = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();
        return employees.filter((emp) => {
            if (
                departmentFilter !== 'All' &&
                emp.department !== departmentFilter
            ) {
                return false;
            }
            if (typeFilter !== 'All' && emp.employment_type !== typeFilter) {
                return false;
            }
            if (!term) {
                return true;
            }
            return (
                emp.name.toLowerCase().includes(term) ||
                emp.employee_code.toLowerCase().includes(term) ||
                emp.email.toLowerCase().includes(term) ||
                emp.position.toLowerCase().includes(term) ||
                emp.property_name.toLowerCase().includes(term) ||
                emp.department.toLowerCase().includes(term)
            );
        });
    }, [departmentFilter, employees, searchQuery, typeFilter]);

    const selected =
        filteredEmployees.find((e) => e.ulid === selectedUlid) ??
        filteredEmployees[0] ??
        null;

    return (
        <div>
            <Head title="Employee Directory" />

            <AtsHeroBanner
                badge="Employee Management · Directory"
                title="Employee Directory"
                subtitle="Search active employees, review location assignments, inspect verified onboarding paperwork, and open full employee profiles."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* 4 Executive Status KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Active Employees
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-extrabold text-emerald-600">
                                {employees.length}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Cleared &amp; on payroll
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                            <UserCheck className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>

                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Active Properties
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-extrabold text-slate-900">
                                {propertiesCount}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Staffed work locations
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                            <MapPin className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>

                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Departments
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-extrabold text-slate-900">
                                {departments.length}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Across active workforce
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                            <Building2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>

                    <Link
                        href="/onboarding"
                        className="ats-surface ats-surface-interactive flex items-center justify-between p-5"
                    >
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                In Onboarding Queue
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-extrabold text-amber-600">
                                {onboardingCount}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-sky-700">
                                View onboarding →
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                            <Clock className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </Link>
                </div>

                {employees.length === 0 ? (
                    <div className="ats-surface px-6 py-16 text-center">
                        <Users
                            className="mx-auto h-10 w-10 text-slate-300"
                            aria-hidden="true"
                        />
                        <h2 className="mt-3 text-base font-bold text-slate-900">
                            No active employees yet
                        </h2>
                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                            Once a candidate completes onboarding and HR clicks{' '}
                            <strong>Activate Employee</strong>, their permanent
                            employee profile appears here automatically.
                        </p>
                        <div className="mt-5 flex justify-center gap-2">
                            <GlassButton
                                asChild
                                size="md"
                                material="tinted"
                                className={GLASS_BTN_PRIMARY}
                            >
                                <Link href="/interviews">Open Candidates</Link>
                            </GlassButton>
                            <GlassButton
                                asChild
                                size="md"
                                material="tinted"
                                className={GLASS_BTN_SUBTLE}
                            >
                                <Link href="/onboarding">View Onboarding</Link>
                            </GlassButton>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Search, Department Chips, Employment Type & View Mode Toolbar */}
                        <section className="ats-surface flex flex-wrap items-center justify-between gap-3 p-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDepartmentFilter('All')}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        departmentFilter === 'All'
                                            ? 'bg-[#0B3B49] text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                    }`}
                                >
                                    All ({employees.length})
                                </button>
                                {departments.map((dept) => (
                                    <button
                                        key={dept}
                                        type="button"
                                        onClick={() =>
                                            setDepartmentFilter(dept)
                                        }
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            departmentFilter === dept
                                                ? 'bg-[#0B3B49] text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                        }`}
                                    >
                                        {dept}
                                    </button>
                                ))}
                            </div>

                            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                                <div className="relative flex-1 sm:w-64 sm:flex-none">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search name, EMP ID, role, property..."
                                        className="h-9 rounded-xl pl-9 text-xs"
                                    />
                                </div>

                                {employmentTypes.length > 1 && (
                                    <select
                                        value={typeFilter}
                                        onChange={(e) =>
                                            setTypeFilter(e.target.value)
                                        }
                                        className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                                    >
                                        <option value="All">All Types</option>
                                        {employmentTypes.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                )}

                                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('split')}
                                        aria-label="Master-detail view"
                                        className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition ${
                                            viewMode === 'split'
                                                ? 'bg-white text-slate-900 shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        <List className="h-3.5 w-3.5" />
                                        Directory
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('grid')}
                                        aria-label="Grid cards view"
                                        className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition ${
                                            viewMode === 'grid'
                                                ? 'bg-white text-slate-900 shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        <LayoutGrid className="h-3.5 w-3.5" />
                                        Cards
                                    </button>
                                </div>
                            </div>
                        </section>

                        {filteredEmployees.length === 0 ? (
                            <div className="ats-surface px-6 py-12 text-center text-xs text-slate-500">
                                No employees match &ldquo;{searchQuery}&rdquo;.
                                Try clearing your search or department filter.
                            </div>
                        ) : viewMode === 'grid' ? (
                            /* Grid Cards View */
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {filteredEmployees.map((emp) => (
                                    <article
                                        key={emp.ulid}
                                        className="ats-surface flex flex-col justify-between p-5"
                                    >
                                        <div>
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3">
                                                    <EmployeeAvatar
                                                        name={emp.name}
                                                        avatarUrl={
                                                            emp.avatar_url
                                                        }
                                                        size="md"
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-slate-900">
                                                            {emp.name}
                                                        </p>
                                                        <p className="font-mono text-[11px] text-slate-400">
                                                            {emp.employee_code}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                    Active
                                                </span>
                                            </div>

                                            <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                                                <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                                                    <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                                                    {emp.position} ·{' '}
                                                    {emp.department}
                                                </p>
                                                <p className="flex items-center gap-1.5">
                                                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                                    {emp.property_name} (
                                                    {emp.property_location})
                                                </p>
                                                <p className="flex items-center gap-1.5">
                                                    <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                                                    {emp.compensation} ·{' '}
                                                    {emp.employment_type}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                                            <span className="text-[11px] text-slate-400">
                                                Hired {emp.hire_date}
                                            </span>
                                            <div className="flex items-center gap-1.5">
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
                                                    href={`/employees/profiles/${emp.ulid}`}
                                                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0B3B49] px-3 text-[11px] font-semibold text-white hover:bg-[#082c36]"
                                                >
                                                    Full Record
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            /* Master-Detail Directory View */
                            <div className="grid gap-5 lg:grid-cols-12">
                                <aside className="ats-surface p-4 lg:col-span-4">
                                    <div className="mb-3 flex items-center justify-between px-1">
                                        <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                            Employee Directory (
                                            {filteredEmployees.length})
                                        </h2>
                                    </div>
                                    <div className="max-h-[580px] space-y-2 overflow-y-auto pr-1">
                                        {filteredEmployees.map((emp) => (
                                            <button
                                                key={emp.ulid}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedUlid(emp.ulid)
                                                }
                                                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                                    selected?.ulid === emp.ulid
                                                        ? 'border-sky-500 bg-sky-50/70 ring-1 ring-sky-500/20'
                                                        : 'border-slate-200/80 bg-white hover:bg-slate-50'
                                                }`}
                                            >
                                                <EmployeeAvatar
                                                    name={emp.name}
                                                    avatarUrl={emp.avatar_url}
                                                    size="sm"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-xs font-bold text-slate-900">
                                                            {emp.name}
                                                        </p>
                                                        <span className="shrink-0 font-mono text-[10px] font-semibold text-slate-400">
                                                            {emp.employee_code}
                                                        </span>
                                                    </div>
                                                    <p className="truncate text-[11px] text-slate-500">
                                                        {emp.position} ·{' '}
                                                        {emp.property_name}
                                                    </p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </aside>

                                {selected && (
                                    <section className="ats-surface space-y-5 p-6 lg:col-span-8">
                                        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                                            <div className="flex items-center gap-4">
                                                <EmployeeAvatar
                                                    name={selected.name}
                                                    avatarUrl={
                                                        selected.avatar_url
                                                    }
                                                    size="lg"
                                                />
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h2 className="text-xl font-extrabold text-slate-900">
                                                            {selected.name}
                                                        </h2>
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                            <CheckCircle2 className="h-3 w-3" />
                                                            Active Employee
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 font-mono text-xs text-slate-400">
                                                        {selected.employee_code}{' '}
                                                        · Hired{' '}
                                                        {selected.hire_date}
                                                    </p>
                                                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                                                        <span className="flex items-center gap-1">
                                                            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                                                            {selected.position}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                                                            {
                                                                selected.department
                                                            }
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                                            {
                                                                selected.property_name
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {selected.offer_document_url && (
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-9 rounded-xl text-xs font-semibold"
                                                    >
                                                        <a
                                                            href={
                                                                selected.offer_document_url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            <FileText className="mr-1.5 h-3.5 w-3.5 text-sky-600" />
                                                            Signed Offer PDF
                                                        </a>
                                                    </Button>
                                                )}
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    className="h-9 rounded-xl bg-[#0B3B49] text-xs font-semibold text-white hover:bg-[#082c36]"
                                                >
                                                    <Link
                                                        href={`/employees/profiles/${selected.ulid}`}
                                                    >
                                                        Open Employee Profile
                                                        <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        </div>

                                        <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <Mail className="h-3.5 w-3.5" />{' '}
                                                    Email Address
                                                </dt>
                                                <dd className="mt-1 truncate font-bold text-slate-900">
                                                    <a
                                                        href={`mailto:${selected.email}`}
                                                        className="hover:underline"
                                                    >
                                                        {selected.email}
                                                    </a>
                                                </dd>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <Phone className="h-3.5 w-3.5" />{' '}
                                                    Phone Number
                                                </dt>
                                                <dd className="mt-1 font-bold text-slate-900">
                                                    {selected.phone ||
                                                        'Not provided'}
                                                </dd>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <DollarSign className="h-3.5 w-3.5" />{' '}
                                                    Compensation
                                                </dt>
                                                <dd className="mt-1 font-bold text-emerald-700">
                                                    {selected.compensation}
                                                </dd>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <Briefcase className="h-3.5 w-3.5" />{' '}
                                                    Employment Type
                                                </dt>
                                                <dd className="mt-1 font-bold text-slate-900">
                                                    {selected.employment_type}
                                                </dd>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <MapPin className="h-3.5 w-3.5" />{' '}
                                                    Assigned Location
                                                </dt>
                                                <dd className="mt-1 font-bold text-slate-900">
                                                    {selected.property_name} (
                                                    {selected.property_location}
                                                    )
                                                </dd>
                                            </div>
                                            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                                                <dt className="flex items-center gap-1 text-slate-500">
                                                    <Calendar className="h-3.5 w-3.5" />{' '}
                                                    Compliance Docs
                                                </dt>
                                                <dd className="mt-1 font-mono font-bold text-slate-900">
                                                    {selected.verified_docs} /{' '}
                                                    {selected.total_docs}{' '}
                                                    Verified
                                                </dd>
                                            </div>
                                        </dl>
                                    </section>
                                )}
                            </div>
                        )}
                    </>
                )}

                <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-slate-800">
                    <Lock
                        className="h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                    />
                    <p>
                        <strong>HR Compliance Notice:</strong> Employee records
                        contain confidential PII (I-9, payroll, tax forms,
                        signed offers) encrypted at rest and restricted to
                        authorized HR users.
                    </p>
                </div>
            </div>
        </div>
    );
}

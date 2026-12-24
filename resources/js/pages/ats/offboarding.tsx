import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Archive,
    FileText,
    Lock,
    RotateCcw,
    Search,
    UserMinus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassButton, GlassSlideToConfirm } from '@/components/liquid-glass';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogIcon,
    GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import {
    GLASS_BTN_DANGER,
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';

interface EmployeeRow {
    ulid: string;
    employee_code: string;
    name: string;
    email: string;
    position: string;
    property_name: string;
    hire_date?: string;
    status_label?: string;
    archived_at?: string;
    offer_document_url: string | null;
}

interface Props {
    activeEmployees: EmployeeRow[];
    archived: EmployeeRow[];
}

export default function Offboarding({ activeEmployees, archived }: Props) {
    const [search, setSearch] = useState('');
    const [offboardTarget, setOffboardTarget] = useState<EmployeeRow | null>(
        null,
    );
    const [processing, setProcessing] = useState(false);
    const [restoringUlid, setRestoringUlid] = useState<string | null>(null);

    const filteredActive = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) {
            return activeEmployees;
        }
        return activeEmployees.filter(
            (e) =>
                e.name.toLowerCase().includes(term) ||
                e.employee_code.toLowerCase().includes(term) ||
                e.position.toLowerCase().includes(term) ||
                e.property_name.toLowerCase().includes(term),
        );
    }, [activeEmployees, search]);

    const filteredArchived = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) {
            return archived;
        }
        return archived.filter(
            (e) =>
                e.name.toLowerCase().includes(term) ||
                e.employee_code.toLowerCase().includes(term) ||
                e.position.toLowerCase().includes(term) ||
                e.property_name.toLowerCase().includes(term),
        );
    }, [archived, search]);

    const confirmOffboard = () =>
        new Promise<void>((resolve, reject) => {
            if (!offboardTarget) {
                resolve();
                return;
            }
            setProcessing(true);
            router.patch(
                `/applications/${offboardTarget.ulid}/stage`,
                { stage: 'active_employee', status: 'withdrawn' },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toast.success(
                            `${offboardTarget.name} offboarded and moved to Archived Vault.`,
                        );
                        setOffboardTarget(null);
                        resolve();
                    },
                    onError: () => {
                        toast.error(
                            'Could not offboard employee. Please try again.',
                        );
                        reject(new Error('Offboard failed'));
                    },
                    onFinish: () => setProcessing(false),
                },
            );
        });

    const handleRestore = (emp: EmployeeRow) => {
        setRestoringUlid(emp.ulid);
        router.patch(
            `/applications/${emp.ulid}/stage`,
            { stage: 'active_employee', status: 'completed' },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(`${emp.name} restored to Active Employees.`),
                onError: () =>
                    toast.error(
                        'Could not restore employee. Please try again.',
                    ),
                onFinish: () => setRestoringUlid(null),
            },
        );
    };

    return (
        <div>
            <Head title="Offboarding & Archived Records" />

            <AtsHeroBanner
                badge="Archive"
                title="Offboarding & Archived Employment Records"
                subtitle="Initiate employee separations safely with confirmation, revoke active status, and maintain an encrypted long-term archive."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Top KPI Cards + Liquid Glass Search */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Active Employees Eligible
                            </p>
                            <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                                {activeEmployees.length}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                            <UserMinus className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Archived Employment Records
                            </p>
                            <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                                {archived.length}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                            <Archive className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center p-5">
                        <GlassInput
                            type="search"
                            clearable={false}
                            optics={GLASS_INPUT_OPTICS}
                            value={search}
                            onValueChange={setSearch}
                            placeholder="Search active or archived employees..."
                            start={<Search />}
                            className="w-full"
                            aria-label="Search active or archived employees"
                        />
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    {/* Left: Active Employees Eligible for Separation */}
                    <section className="ats-surface p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Initiate Separation ({filteredActive.length}
                                    )
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Offboarding removes the employee from active
                                    rosters and archives their records.
                                </p>
                            </div>
                        </div>
                        {filteredActive.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No active employees to offboard.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {filteredActive.map((emp) => (
                                    <div
                                        key={emp.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-slate-900">
                                                {emp.name}{' '}
                                                <span className="font-mono text-[11px] font-normal text-slate-400">
                                                    ({emp.employee_code})
                                                </span>
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {emp.position} ·{' '}
                                                {emp.property_name}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <GlassButton
                                                asChild
                                                size="sm"
                                                material="tinted"
                                                className={GLASS_BTN_SUBTLE}
                                            >
                                                <Link
                                                    href={`/interviews/${emp.ulid}`}
                                                >
                                                    Record
                                                </Link>
                                            </GlassButton>
                                            <GlassButton
                                                type="button"
                                                size="sm"
                                                material="tinted"
                                                icon={<UserMinus />}
                                                iconPosition="start"
                                                className={GLASS_BTN_DANGER}
                                                onClick={() =>
                                                    setOffboardTarget(emp)
                                                }
                                            >
                                                Offboard
                                            </GlassButton>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Right: Archived Employment Records Vault */}
                    <section className="ats-surface p-5">
                        <div className="mb-3">
                            <h2 className="text-base font-bold text-slate-900">
                                Archived Employment Records Vault (
                                {filteredArchived.length})
                            </h2>
                            <p className="text-xs text-slate-500">
                                Retained historical records for compliance,
                                audits, and rehire eligibility.
                            </p>
                        </div>
                        {filteredArchived.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No archived employment records yet.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 text-xs">
                                {filteredArchived.map((rec) => (
                                    <div
                                        key={rec.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate font-bold text-slate-900">
                                                {rec.name}{' '}
                                                <span className="font-mono font-normal text-slate-400">
                                                    ({rec.employee_code})
                                                </span>
                                            </p>
                                            <p className="truncate text-slate-500">
                                                {rec.position} ·{' '}
                                                {rec.property_name} · Archived{' '}
                                                {rec.archived_at}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {rec.offer_document_url && (
                                                <GlassButton
                                                    asChild
                                                    size="sm"
                                                    material="tinted"
                                                    icon={<FileText />}
                                                    iconPosition="start"
                                                    className={GLASS_BTN_SUBTLE}
                                                >
                                                    <a
                                                        href={
                                                            rec.offer_document_url
                                                        }
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        Offer
                                                    </a>
                                                </GlassButton>
                                            )}
                                            <GlassButton
                                                type="button"
                                                size="sm"
                                                material="tinted"
                                                icon={<RotateCcw />}
                                                iconPosition="start"
                                                disabled={
                                                    restoringUlid === rec.ulid
                                                }
                                                onClick={() =>
                                                    handleRestore(rec)
                                                }
                                                className={GLASS_BTN_SUBTLE}
                                            >
                                                {restoringUlid === rec.ulid
                                                    ? 'Restoring…'
                                                    : 'Restore'}
                                            </GlassButton>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                                <Lock
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                                Archived
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {/* Liquid Glass Alert Dialog + Slide to Confirm for Offboarding */}
            <GlassDialog
                alert
                open={offboardTarget !== null}
                onOpenChange={(open) => {
                    if (!open && !processing) {
                        setOffboardTarget(null);
                    }
                }}
            >
                <GlassDialogContent>
                    <GlassDialogIcon>
                        <AlertTriangle className="size-6 text-rose-500" />
                    </GlassDialogIcon>
                    <GlassDialogTitle>
                        Offboard &amp; Archive Employee?
                    </GlassDialogTitle>
                    <GlassDialogDescription>
                        This will remove {offboardTarget?.name} (
                        {offboardTarget?.employee_code}) from Active Employees
                        and move their compliance and offer records into the
                        Archived Vault. You can restore them later if rehired.
                    </GlassDialogDescription>

                    <div className="mt-4">
                        <GlassSlideToConfirm
                            size="sm"
                            pendingLabel="Archiving"
                            successLabel="Archived"
                            fillClassName="bg-rose-500/20"
                            onConfirm={confirmOffboard}
                        >
                            Slide to offboard &amp; archive
                        </GlassSlideToConfirm>
                    </div>

                    <GlassDialogFooter>
                        <GlassDialogClose disabled={processing}>
                            Cancel
                        </GlassDialogClose>
                        <GlassDialogClose
                            variant="solid"
                            disabled={processing}
                            onClick={() => void confirmOffboard()}
                        >
                            {processing ? 'Archiving…' : 'Offboard & Archive'}
                        </GlassDialogClose>
                    </GlassDialogFooter>
                </GlassDialogContent>
            </GlassDialog>
        </div>
    );
}

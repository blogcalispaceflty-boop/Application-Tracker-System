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
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { AtsHeroBanner } from '@/layouts/ats-layout';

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
    const [offboardTarget, setOffboardTarget] = useState<EmployeeRow | null>(null);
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

    const confirmOffboard = () => {
        if (!offboardTarget) {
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
                    toast.success(`${offboardTarget.name} offboarded and moved to Archived Vault.`);
                    setOffboardTarget(null);
                },
                onError: () => {
                    toast.error('Could not offboard employee. Please try again.');
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const handleRestore = (emp: EmployeeRow) => {
        setRestoringUlid(emp.ulid);
        router.patch(
            `/applications/${emp.ulid}/stage`,
            { stage: 'active_employee', status: 'completed' },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => toast.success(`${emp.name} restored to Active Employees.`),
                onError: () => toast.error('Could not restore employee. Please try again.'),
                onFinish: () => setRestoringUlid(null),
            },
        );
    };

    return (
        <div>
            <Head title="Offboarding & Archived Records" />

            <AtsHeroBanner
                badge="Module 09 · Offboarding & Retention"
                title="Offboarding & Archived Employment Records"
                subtitle="Initiate employee separations safely with confirmation, revoke active status, and maintain an encrypted long-term archive."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Top KPI Cards + Search */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Active Employees Eligible
                            </p>
                            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-900">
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
                            <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-slate-900">
                                {archived.length}
                            </p>
                        </div>
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                            <Archive className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center p-5">
                        <div className="relative w-full">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <Input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search active or archived employees..."
                                className="h-10 rounded-xl pl-9 text-xs"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    {/* Left: Active Employees Eligible for Separation */}
                    <section className="ats-surface p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Initiate Separation ({filteredActive.length})
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Offboarding removes the employee from active rosters and archives their records.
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
                                                {emp.position} · {emp.property_name}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Link
                                                href={`/interviews/${emp.ulid}`}
                                                className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                Record
                                            </Link>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="h-8 rounded-lg border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                                                onClick={() => setOffboardTarget(emp)}
                                            >
                                                <UserMinus className="mr-1.5 h-3.5 w-3.5" />
                                                Offboard &amp; Archive
                                            </Button>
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
                                Archived Employment Records Vault ({filteredArchived.length})
                            </h2>
                            <p className="text-xs text-slate-500">
                                Retained historical records for compliance, audits, and rehire eligibility.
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
                                                {rec.position} · {rec.property_name} · Archived{' '}
                                                {rec.archived_at}
                                            </p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {rec.offer_document_url && (
                                                <a
                                                    href={rec.offer_document_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                                >
                                                    <FileText className="h-3 w-3 text-sky-600" />
                                                    Offer
                                                </a>
                                            )}
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={restoringUlid === rec.ulid}
                                                onClick={() => handleRestore(rec)}
                                                className="h-7 rounded-lg px-2 text-[11px] font-semibold text-slate-700"
                                            >
                                                <RotateCcw className="mr-1 h-3 w-3" />
                                                {restoringUlid === rec.ulid ? 'Restoring...' : 'Restore'}
                                            </Button>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                                                <Lock className="h-3 w-3" aria-hidden="true" />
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

            {/* Confirmation Dialog for Offboarding */}
            <Dialog
                open={offboardTarget !== null}
                onOpenChange={(open) => {
                    if (!open && !processing) {
                        setOffboardTarget(null);
                    }
                }}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <DialogTitle>Offboard &amp; Archive Employee?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed">
                            This will remove{' '}
                            <strong className="text-slate-900">{offboardTarget?.name}</strong> (
                            {offboardTarget?.employee_code}) from Active Employees and move their
                            compliance &amp; offer records into the Archived Vault. You can restore
                            them later if rehired.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-2 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => setOffboardTarget(null)}
                            className="rounded-xl text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            disabled={processing}
                            onClick={confirmOffboard}
                            className="rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                            {processing ? 'Archiving...' : 'Confirm Offboard & Archive'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

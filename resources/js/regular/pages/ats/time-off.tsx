import { Head, Link, router } from '@inertiajs/react';
import { Calendar, CheckCircle2, Clock, Plus, XCircle } from 'lucide-react';
import { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { AtsHeroBanner } from '@/layouts/ats-layout';

interface EmployeeOption {
    ulid: string;
    employee_code: string;
    name: string;
}

interface TimeOffRow {
    ulid: string;
    application_ulid: string;
    employee_code: string;
    employee_name: string;
    property_name: string;
    leave_type: string;
    start_date: string;
    end_date: string;
    hours: number;
    status: string;
    reason: string;
    reviewer: string | null;
}

interface Props {
    employees: EmployeeOption[];
    requests: TimeOffRow[];
    stats: {
        pending: number;
        approved: number;
        denied: number;
        approved_hours: number;
    };
}

export default function TimeOffRequests({ employees, requests, stats }: Props) {
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        application_ulid: employees[0]?.ulid ?? '',
        leave_type: 'pto',
        start_date: new Date().toISOString().slice(0, 10),
        end_date: new Date().toISOString().slice(0, 10),
        hours: '8',
        reason: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/employees/time-off',
            { ...form, hours: Number(form.hours) },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Time off request created.');
                    setOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const review = (ulid: string, status: 'approved' | 'denied') => {
        router.patch(
            `/employees/time-off/${ulid}`,
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => toast.success(`Request ${status} and employee notified.`),
            },
        );
    };

    return (
        <div>
            <Head title="Time Off Requests" />
            <AtsHeroBanner
                badge="Employee Management · Leave"
                title="Time Off Requests"
                subtitle="Review PTO, sick leave, and holiday requests with instant portal notifications and real-time balance tracking."
                actions={
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => setOpen(true)}
                        disabled={employees.length === 0}
                        style={{ backgroundColor: 'var(--ats-accent, #0F766E)' }}
                        className="h-9 rounded-xl text-xs font-bold text-white"
                    >
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        New Request
                    </Button>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { label: 'Pending Approval', value: stats.pending, icon: Clock },
                        { label: 'Approved Requests', value: stats.approved, icon: CheckCircle2 },
                        { label: 'Denied Requests', value: stats.denied, icon: XCircle },
                        { label: 'Approved Hours (YTD)', value: `${stats.approved_hours}h`, icon: Calendar },
                    ].map((kpi) => {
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
                                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900">
                                        {kpi.value}
                                    </p>
                                </div>
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                                    <Icon className="h-5 w-5" />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <section className="ats-surface p-5">
                    <h2 className="mb-4 text-base font-bold text-slate-900">
                        All Time Off Requests ({requests.length})
                    </h2>
                    {requests.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No time off requests submitted yet.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100 text-xs">
                            {requests.map((req) => (
                                <div
                                    key={req.ulid}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <Link
                                            href={`/employees/profiles/${req.application_ulid}`}
                                            className="font-bold text-slate-900 hover:underline"
                                        >
                                            {req.employee_name}
                                        </Link>{' '}
                                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                                            {req.leave_type} · {req.hours} hrs
                                        </span>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            {req.start_date} – {req.end_date} · {req.property_name}
                                            {req.reason ? ` · "${req.reason}"` : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {req.status === 'pending' ? (
                                            <>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() => review(req.ulid, 'approved')}
                                                    className="h-8 rounded-lg bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => review(req.ulid, 'denied')}
                                                    className="h-8 rounded-lg text-xs text-rose-700"
                                                >
                                                    Deny
                                                </Button>
                                            </>
                                        ) : (
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    req.status === 'approved'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-rose-50 text-rose-700'
                                                }`}
                                            >
                                                {req.status}
                                                {req.reviewer ? ` · ${req.reviewer}` : ''}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>New Time Off Request</DialogTitle>
                        <DialogDescription className="text-xs">
                            Log a PTO, Sick, or Holiday request for an employee.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Employee</Label>
                            <select
                                value={form.application_ulid}
                                onChange={(e) =>
                                    setForm({ ...form, application_ulid: e.target.value })
                                }
                                required
                                className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
                            >
                                {employees.map((e) => (
                                    <option key={e.ulid} value={e.ulid}>
                                        {e.name} ({e.employee_code})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Leave Type</Label>
                                <select
                                    value={form.leave_type}
                                    onChange={(e) =>
                                        setForm({ ...form, leave_type: e.target.value })
                                    }
                                    className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
                                >
                                    <option value="pto">PTO</option>
                                    <option value="sick">Sick</option>
                                    <option value="holiday">Holiday</option>
                                    <option value="unpaid">Unpaid</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Hours</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="240"
                                    value={form.hours}
                                    onChange={(e) => setForm({ ...form, hours: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Start Date</Label>
                                <Input
                                    type="date"
                                    value={form.start_date}
                                    onChange={(e) =>
                                        setForm({ ...form, start_date: e.target.value })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>End Date</Label>
                                <Input
                                    type="date"
                                    value={form.end_date}
                                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Reason</Label>
                            <Input
                                value={form.reason}
                                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Submit Request
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}


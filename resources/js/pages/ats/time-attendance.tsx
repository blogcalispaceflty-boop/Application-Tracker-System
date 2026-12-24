import { Head, Link, router } from '@inertiajs/react';
import { getLocalDateInputValue } from '@/lib/date';
import { CheckCircle2, Clock, Plus, Search, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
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

interface AttendanceRecord {
    ulid: string;
    application_ulid: string;
    employee_code: string;
    employee_name: string;
    property_name: string;
    work_date: string;
    clock_in: string;
    clock_out: string;
    hours_worked: number;
    status: string;
    notes: string;
}

interface Props {
    employees: EmployeeOption[];
    records: AttendanceRecord[];
    stats: {
        total_entries: number;
        present_count: number;
        late_count: number;
        total_hours: number;
    };
}

export default function TimeAttendance({ employees, records, stats }: Props) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        application_ulid: employees[0]?.ulid ?? '',
        work_date: getLocalDateInputValue(),
        clock_in: '09:00 AM',
        clock_out: '05:30 PM',
        hours_worked: '8',
        status: 'present',
        notes: '',
    });

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) {
            return records;
        }
        return records.filter(
            (r) =>
                r.employee_name.toLowerCase().includes(term) ||
                r.employee_code.toLowerCase().includes(term) ||
                r.property_name.toLowerCase().includes(term) ||
                r.status.toLowerCase().includes(term),
        );
    }, [records, search]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/employees/attendance',
            { ...form, hours_worked: Number(form.hours_worked) },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Attendance entry recorded.');
                    setOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <div>
            <Head title="Time & Attendance" />
            <AtsHeroBanner
                badge="Employee Management · Attendance"
                title="Time & Attendance"
                subtitle="Track daily shifts, clock-in/clock-out logs, punctuality, and total verified hours across your workforce."
                actions={
                    <GlassButton
                        type="button"
                        size="sm"
                        tint={0.3}
                        icon={<Plus />}
                        iconPosition="start"
                        onClick={() => setOpen(true)}
                        disabled={employees.length === 0}
                        className="text-white"
                    >
                        Log Attendance
                    </GlassButton>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Shift Logs',
                            value: stats.total_entries,
                            icon: Clock,
                        },
                        {
                            label: 'Present Shifts',
                            value: stats.present_count,
                            icon: CheckCircle2,
                        },
                        {
                            label: 'Late Arrivals',
                            value: stats.late_count,
                            icon: Timer,
                        },
                        {
                            label: 'Total Hours Logged',
                            value: `${stats.total_hours}h`,
                            icon: Clock,
                        },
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
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-base font-bold text-slate-900">
                            Attendance Log ({filtered.length})
                        </h2>
                        <div className="flex items-center gap-2">
                            <div className="relative w-64">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search employee or status..."
                                    className="h-9 rounded-xl pl-8 text-xs"
                                />
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setOpen(true)}
                                disabled={employees.length === 0}
                                className="h-9 rounded-xl text-xs sm:hidden"
                            >
                                <Plus className="mr-1 h-3.5 w-3.5" /> Log
                            </Button>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No attendance records yet. Click &ldquo;Log
                            Attendance&rdquo; to record a shift.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="py-2.5 pr-4">
                                            Employee
                                        </th>
                                        <th className="py-2.5 pr-4">Date</th>
                                        <th className="py-2.5 pr-4">
                                            Clock In / Out
                                        </th>
                                        <th className="py-2.5 pr-4">Hours</th>
                                        <th className="py-2.5 pr-4">Status</th>
                                        <th className="py-2.5">Notes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((rec) => (
                                        <tr
                                            key={rec.ulid}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="py-3 pr-4">
                                                <Link
                                                    href={`/employees/profiles/${rec.application_ulid}`}
                                                    className="font-bold text-slate-900 hover:underline"
                                                >
                                                    {rec.employee_name}
                                                </Link>
                                                <p className="text-[11px] text-slate-500">
                                                    {rec.employee_code} ·{' '}
                                                    {rec.property_name}
                                                </p>
                                            </td>
                                            <td className="py-3 pr-4 font-medium text-slate-700">
                                                {rec.work_date}
                                            </td>
                                            <td className="py-3 pr-4 font-mono text-slate-700">
                                                {rec.clock_in} – {rec.clock_out}
                                            </td>
                                            <td className="py-3 pr-4 font-mono font-bold text-slate-900">
                                                {rec.hours_worked}h
                                            </td>
                                            <td className="py-3 pr-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                        rec.status === 'present'
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : rec.status ===
                                                                'late'
                                                              ? 'bg-amber-50 text-amber-800'
                                                              : rec.status ===
                                                                  'remote'
                                                                ? 'bg-sky-50 text-sky-700'
                                                                : 'bg-rose-50 text-rose-700'
                                                    }`}
                                                >
                                                    {rec.status.replace(
                                                        '_',
                                                        ' ',
                                                    )}
                                                </span>
                                            </td>
                                            <td className="py-3 text-slate-500">
                                                {rec.notes || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Log Employee Attendance</DialogTitle>
                        <DialogDescription className="text-xs">
                            Record a verified shift entry for an active
                            employee.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Employee</Label>
                            <select
                                value={form.application_ulid}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        application_ulid: e.target.value,
                                    })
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
                                <Label>Work Date</Label>
                                <Input
                                    type="date"
                                    value={form.work_date}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            work_date: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Status</Label>
                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            status: e.target.value,
                                        })
                                    }
                                    className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
                                >
                                    <option value="present">Present</option>
                                    <option value="late">Late</option>
                                    <option value="remote">Remote</option>
                                    <option value="on_leave">On Leave</option>
                                    <option value="absent">Absent</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Clock In</Label>
                                <Input
                                    value={form.clock_in}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            clock_in: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Clock Out</Label>
                                <Input
                                    value={form.clock_out}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            clock_out: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Hours Worked</Label>
                            <Input
                                type="number"
                                step="0.5"
                                min="0"
                                max="24"
                                value={form.hours_worked}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        hours_worked: e.target.value,
                                    })
                                }
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Notes</Label>
                            <Input
                                value={form.notes}
                                onChange={(e) =>
                                    setForm({ ...form, notes: e.target.value })
                                }
                                placeholder="Optional shift notes..."
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Save Entry
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import { CheckCircle2, Clock, GraduationCap, Plus, Search } from 'lucide-react';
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

interface TrainingRow {
    ulid: string;
    application_ulid: string;
    employee_code: string;
    employee_name: string;
    property_name: string;
    title: string;
    category: string;
    status: string;
    due_date: string | null;
    completed_at: string | null;
    notes: string;
}

interface Props {
    employees: EmployeeOption[];
    trainings: TrainingRow[];
    stats: {
        total: number;
        completed: number;
        in_progress: number;
        not_started: number;
    };
}

export default function TrainingCompliance({
    employees,
    trainings,
    stats,
}: Props) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        application_ulid: employees[0]?.ulid ?? '',
        title: '',
        category: 'Compliance',
        status: 'not_started',
        due_date: '',
        notes: '',
    });

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) {
            return trainings;
        }
        return trainings.filter(
            (t) =>
                t.employee_name.toLowerCase().includes(term) ||
                t.title.toLowerCase().includes(term) ||
                t.category.toLowerCase().includes(term),
        );
    }, [trainings, search]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post('/employees/trainings', form, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success('Training module assigned.');
                setForm({
                    application_ulid: employees[0]?.ulid ?? '',
                    title: '',
                    category: 'Compliance',
                    status: 'not_started',
                    due_date: '',
                    notes: '',
                });
                setOpen(false);
            },
            onFinish: () => setSubmitting(false),
        });
    };

    const setStatus = (ulid: string, status: string) => {
        router.patch(
            `/employees/trainings/${ulid}`,
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => toast.success('Training status updated.'),
            },
        );
    };

    return (
        <div>
            <Head title="Training & Compliance" />
            <AtsHeroBanner
                badge="Employee Management · Compliance"
                title="Training & Compliance"
                subtitle="Assign mandatory onboarding, Fair Housing, safety, and systems training and track completion status."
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
                        Assign Training
                    </GlassButton>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Assigned',
                            value: stats.total,
                            icon: GraduationCap,
                        },
                        {
                            label: 'Completed',
                            value: stats.completed,
                            icon: CheckCircle2,
                        },
                        {
                            label: 'In Progress',
                            value: stats.in_progress,
                            icon: Clock,
                        },
                        {
                            label: 'Not Started',
                            value: stats.not_started,
                            icon: GraduationCap,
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
                            Assigned Training Modules ({filtered.length})
                        </h2>
                        <div className="relative w-64">
                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <Input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search employee or module..."
                                className="h-9 rounded-xl pl-8 text-xs"
                            />
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No training assignments yet. Click &ldquo;Assign
                            Training&rdquo; to add one.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100 text-xs">
                            {filtered.map((tr) => (
                                <div
                                    key={tr.ulid}
                                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                                >
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-900">
                                            {tr.title}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            <Link
                                                href={`/employees/profiles/${tr.application_ulid}`}
                                                className="font-semibold text-slate-700 hover:underline"
                                            >
                                                {tr.employee_name}
                                            </Link>{' '}
                                            · {tr.category} · {tr.property_name}
                                            {tr.due_date
                                                ? ` · Due ${tr.due_date}`
                                                : ''}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {tr.status !== 'in_progress' &&
                                            tr.status !== 'completed' && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setStatus(
                                                            tr.ulid,
                                                            'in_progress',
                                                        )
                                                    }
                                                    className="h-7 rounded-lg text-[11px]"
                                                >
                                                    Start
                                                </Button>
                                            )}
                                        {tr.status !== 'completed' ? (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    setStatus(
                                                        tr.ulid,
                                                        'completed',
                                                    )
                                                }
                                                className="h-7 rounded-lg bg-emerald-600 text-[11px] text-white hover:bg-emerald-700"
                                            >
                                                Mark Completed
                                            </Button>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                <CheckCircle2 className="h-3 w-3" />{' '}
                                                Completed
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
                        <DialogTitle>
                            Assign Training &amp; Compliance
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Assign a required course or certification to an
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
                        <div className="space-y-1">
                            <Label>Training Module Title</Label>
                            <Input
                                value={form.title}
                                onChange={(e) =>
                                    setForm({ ...form, title: e.target.value })
                                }
                                placeholder="e.g., Yardi System Training, Annual Fair Housing"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Category</Label>
                                <Input
                                    value={form.category}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            category: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Due Date</Label>
                                <Input
                                    type="date"
                                    value={form.due_date}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            due_date: e.target.value,
                                        })
                                    }
                                />
                            </div>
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
                                Assign Module
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

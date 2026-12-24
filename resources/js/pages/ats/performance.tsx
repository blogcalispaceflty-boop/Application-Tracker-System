import { Head, Link, router } from '@inertiajs/react';
import { Award, Plus, Star, Users } from 'lucide-react';
import { useState } from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Label } from '@/components/ui/label';
import { AtsHeroBanner } from '@/layouts/ats-layout';

interface EmployeeOption {
    ulid: string;
    employee_code: string;
    name: string;
}

interface ReviewRow {
    ulid: string;
    application_ulid: string;
    employee_code: string;
    employee_name: string;
    position: string;
    property_name: string;
    review_period: string;
    rating: number;
    status: string;
    summary: string;
    goals: string;
    reviewer: string;
    reviewed_at: string;
}

interface Props {
    employees: EmployeeOption[];
    reviews: ReviewRow[];
    stats: {
        total: number;
        avg_rating: number;
        high_performers: number;
        active_employees: number;
    };
}

export default function PerformanceManagement({
    employees,
    reviews,
    stats,
}: Props) {
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        application_ulid: employees[0]?.ulid ?? '',
        review_period: 'Q1 2027',
        rating: 5,
        status: 'submitted',
        summary: '',
        goals: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post('/employees/performance', form, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success('Performance review recorded.');
                setForm({
                    application_ulid: employees[0]?.ulid ?? '',
                    review_period: 'Q1 2027',
                    rating: 5,
                    status: 'submitted',
                    summary: '',
                    goals: '',
                });
                setOpen(false);
            },
            onFinish: () => setSubmitting(false),
        });
    };

    return (
        <div>
            <Head title="Performance Management" />
            <AtsHeroBanner
                badge="Employee Management · Performance"
                title="Performance Management"
                subtitle="Conduct quarterly and annual employee evaluations, track 5-star ratings, and align development goals."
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
                        New Review
                    </GlassButton>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            label: 'Total Reviews',
                            value: stats.total,
                            icon: Award,
                        },
                        {
                            label: 'Average Rating',
                            value: `${stats.avg_rating} / 5`,
                            icon: Star,
                        },
                        {
                            label: 'High Performers (4–5★)',
                            value: stats.high_performers,
                            icon: Award,
                        },
                        {
                            label: 'Active Workforce',
                            value: stats.active_employees,
                            icon: Users,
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
                    <h2 className="mb-4 text-base font-bold text-slate-900">
                        Performance Reviews ({reviews.length})
                    </h2>
                    {reviews.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No performance reviews recorded yet. Click
                            &ldquo;New Review&rdquo; to evaluate an employee.
                        </p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {reviews.map((rev) => (
                                <div
                                    key={rev.ulid}
                                    className="rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <Link
                                                href={`/employees/profiles/${rev.application_ulid}`}
                                                className="text-sm font-bold text-slate-900 hover:underline"
                                            >
                                                {rev.employee_name}
                                            </Link>
                                            <p className="text-[11px] text-slate-500">
                                                {rev.position} ·{' '}
                                                {rev.property_name} ·{' '}
                                                {rev.review_period}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-0.5">
                                            {Array.from({ length: 5 }).map(
                                                (_, i) => (
                                                    <Star
                                                        key={i}
                                                        className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                                                    />
                                                ),
                                            )}
                                        </div>
                                    </div>
                                    <p className="mt-3 leading-relaxed text-slate-700">
                                        {rev.summary}
                                    </p>
                                    {rev.goals && (
                                        <p className="mt-2 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-600">
                                            <strong>Next-Period Goals:</strong>{' '}
                                            {rev.goals}
                                        </p>
                                    )}
                                    <p className="mt-2.5 text-[10px] text-slate-400">
                                        Reviewed by {rev.reviewer} ·{' '}
                                        {rev.reviewed_at}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <GlassDialog open={open} onOpenChange={setOpen}>
                <GlassDialogContent className="w-[min(30rem,calc(100vw-2rem))]">
                    <GlassDialogTitle>
                        Create Performance Review
                    </GlassDialogTitle>
                    <GlassDialogDescription>
                        Record a rating, feedback summary, and next-period
                        goals.
                    </GlassDialogDescription>
                    <form
                        onSubmit={handleSubmit}
                        className="mt-4 min-h-0 space-y-3.5 overflow-y-auto text-xs"
                    >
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
                                className="flex h-10 w-full rounded-xl border border-black/10 bg-white/80 px-3 text-xs dark:border-white/15 dark:bg-white/10"
                            >
                                {employees.map((e) => (
                                    <option key={e.ulid} value={e.ulid}>
                                        {e.name} ({e.employee_code})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <Label>Review Period</Label>
                            <GlassInput
                                size="sm"
                                value={form.review_period}
                                onValueChange={(v) =>
                                    setForm({ ...form, review_period: v })
                                }
                                className="w-full"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label>Rating ({form.rating} / 5)</Label>
                                <div className="flex items-center gap-0.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            className={`h-4 w-4 ${star <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                        />
                                    ))}
                                </div>
                            </div>
                            <RangeSlider
                                label="Performance rating"
                                min={1}
                                max={5}
                                step={1}
                                value={form.rating}
                                onChange={(val) =>
                                    setForm({ ...form, rating: val })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Review Summary</Label>
                            <textarea
                                value={form.summary}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        summary: e.target.value,
                                    })
                                }
                                rows={3}
                                required
                                className="w-full rounded-2xl border border-black/10 bg-white/80 p-3 text-xs dark:border-white/15 dark:bg-white/10"
                                placeholder="Key achievements, strengths, and areas for growth..."
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Goals (Optional)</Label>
                            <GlassInput
                                size="sm"
                                value={form.goals}
                                onValueChange={(v) =>
                                    setForm({ ...form, goals: v })
                                }
                                className="w-full"
                                placeholder="Targets for the next review cycle..."
                            />
                        </div>
                        <GlassDialogFooter>
                            <GlassDialogClose>Cancel</GlassDialogClose>
                            <GlassDialogClose
                                type="submit"
                                variant="solid"
                                disabled={submitting}
                            >
                                Save Review
                            </GlassDialogClose>
                        </GlassDialogFooter>
                    </form>
                </GlassDialogContent>
            </GlassDialog>
        </div>
    );
}

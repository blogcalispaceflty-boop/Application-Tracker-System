import { Head, Link, router } from '@inertiajs/react';
import { Building2, MapPin, Pencil, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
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

interface PropertyRow {
    id: number;
    name: string;
    code: string;
    city: string;
    state: string;
    address: string;
    image_url: string;
    assigned_employees_count: number;
    open_requisitions_count: number;
}

interface AssignmentRow {
    ulid: string;
    employee_code: string;
    name: string;
    position: string;
    department: string;
    reports_to: string;
    work_location: string;
    property_id: number | null;
    property_name: string;
    property_city: string;
    assigned_since: string;
}

interface Props {
    properties: PropertyRow[];
    assignments: AssignmentRow[];
}

export default function PropertyAssignments({
    properties,
    assignments,
}: Props) {
    const [search, setSearch] = useState('');
    const [propertyFilter, setPropertyFilter] = useState('all');
    const [editing, setEditing] = useState<AssignmentRow | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        property_id: '',
        department: '',
        reports_to: '',
        work_location: '',
    });

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return assignments.filter((row) => {
            if (
                propertyFilter !== 'all' &&
                String(row.property_id) !== propertyFilter
            ) {
                return false;
            }
            if (!term) {
                return true;
            }
            return (
                row.name.toLowerCase().includes(term) ||
                row.employee_code.toLowerCase().includes(term) ||
                row.property_name.toLowerCase().includes(term) ||
                row.position.toLowerCase().includes(term)
            );
        });
    }, [assignments, search, propertyFilter]);

    const openReassign = (row: AssignmentRow) => {
        setEditing(row);
        setForm({
            property_id: row.property_id ? String(row.property_id) : '',
            department: row.department,
            reports_to: row.reports_to,
            work_location: row.work_location,
        });
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editing) {
            return;
        }
        setSubmitting(true);
        router.patch(
            `/employees/${editing.ulid}/profile`,
            {
                position_applied_for: editing.position,
                property_id: form.property_id ? Number(form.property_id) : null,
                department: form.department,
                reports_to: form.reports_to,
                work_location: form.work_location,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success(
                        `${editing.name}'s property assignment updated.`,
                    );
                    setEditing(null);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <div>
            <Head title="Property Assignments" />
            <AtsHeroBanner
                badge="Employee Management · Properties"
                title="Property Assignments"
                subtitle="Manage employee placements across properties, reporting managers, departments, and onsite work locations."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Property Portfolio Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {properties.map((prop) => (
                        <button
                            key={prop.id}
                            type="button"
                            onClick={() =>
                                setPropertyFilter((prev) =>
                                    prev === String(prop.id)
                                        ? 'all'
                                        : String(prop.id),
                                )
                            }
                            className={`ats-surface overflow-hidden text-left transition ${
                                propertyFilter === String(prop.id)
                                    ? 'ring-2 ring-[var(--ats-accent,#0F766E)]'
                                    : 'hover:bg-slate-50/70'
                            }`}
                        >
                            <img
                                src={
                                    prop.image_url ||
                                    '/images/ats/property-palm-terrace.jpg'
                                }
                                alt={prop.name}
                                className="h-28 w-full object-cover"
                            />
                            <div className="p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-900">
                                            {prop.name}
                                        </p>
                                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                                            <MapPin className="h-3 w-3" />
                                            {prop.city}, {prop.state}
                                        </p>
                                    </div>
                                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                                        {prop.code}
                                    </span>
                                </div>
                                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                                        <Users className="h-3.5 w-3.5 text-emerald-600" />
                                        {prop.assigned_employees_count} Assigned
                                    </span>
                                    <span className="text-[11px] text-slate-400">
                                        {prop.open_requisitions_count} Open
                                        Roles
                                    </span>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Assignments Table */}
                <section className="ats-surface p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Active Employee Assignments ({filtered.length})
                            </h2>
                            <p className="text-xs text-slate-500">
                                Click any property card above to filter or
                                reassign an employee below.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative w-64">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search employee or property..."
                                    className="h-9 rounded-xl pl-8 text-xs"
                                />
                            </div>
                            {propertyFilter !== 'all' && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setPropertyFilter('all')}
                                    className="h-9 rounded-xl text-xs"
                                >
                                    Clear Filter
                                </Button>
                            )}
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No active employee property assignments match your
                            filter.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="py-2.5 pr-4">
                                            Employee
                                        </th>
                                        <th className="py-2.5 pr-4">
                                            Property
                                        </th>
                                        <th className="py-2.5 pr-4">
                                            Department
                                        </th>
                                        <th className="py-2.5 pr-4">
                                            Reports To
                                        </th>
                                        <th className="py-2.5 pr-4">
                                            Assigned Since
                                        </th>
                                        <th className="py-2.5 text-right">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((row) => (
                                        <tr
                                            key={row.ulid}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="py-3 pr-4">
                                                <Link
                                                    href={`/employees/profiles/${row.ulid}`}
                                                    className="font-bold text-slate-900 hover:underline"
                                                >
                                                    {row.name}
                                                </Link>
                                                <p className="text-[11px] text-slate-500">
                                                    {row.employee_code} ·{' '}
                                                    {row.position}
                                                </p>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                                                    <Building2 className="h-3.5 w-3.5 text-slate-400" />
                                                    {row.property_name}
                                                </span>
                                                <p className="text-[11px] text-slate-400">
                                                    {row.work_location}
                                                </p>
                                            </td>
                                            <td className="py-3 pr-4 text-slate-700">
                                                {row.department}
                                            </td>
                                            <td className="py-3 pr-4 text-slate-700">
                                                {row.reports_to}
                                            </td>
                                            <td className="py-3 pr-4 text-slate-500">
                                                {row.assigned_since}
                                            </td>
                                            <td className="py-3 text-right">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        openReassign(row)
                                                    }
                                                    className="h-8 rounded-lg text-[11px] font-semibold"
                                                >
                                                    <Pencil className="mr-1 h-3 w-3" />
                                                    Reassign
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            <Dialog
                open={editing !== null}
                onOpenChange={(o) => !o && setEditing(null)}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Update Property Assignment</DialogTitle>
                        <DialogDescription className="text-xs">
                            Reassign {editing?.name} to a different property or
                            manager.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSave} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Property</Label>
                            <select
                                value={form.property_id}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        property_id: e.target.value,
                                    })
                                }
                                className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
                            >
                                <option value="">Corporate / Unassigned</option>
                                {properties.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name} ({p.code})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <Label>Department</Label>
                            <Input
                                value={form.department}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        department: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Reports To</Label>
                            <Input
                                value={form.reports_to}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        reports_to: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Work Location</Label>
                            <Input
                                value={form.work_location}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        work_location: e.target.value,
                                    })
                                }
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditing(null)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Assignment'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

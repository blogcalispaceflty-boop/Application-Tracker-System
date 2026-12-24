import { Head, Link, useForm } from '@inertiajs/react';
import {
    Briefcase,
    Building2,
    CheckCircle2,
    MapPin,
    Plus,
    Users,
} from 'lucide-react';
import { useState } from 'react';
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

interface PropertyOption {
    id: number;
    name: string;
    city: string;
    state: string;
}

interface RequisitionSummary {
    id: number;
    code: string;
    title: string;
    department: string;
    property_name: string;
    compensation_range: string;
    status: string;
}

interface Props {
    properties: PropertyOption[];
    requisitions: RequisitionSummary[];
}

export default function WorkforcePlanning({ properties, requisitions }: Props) {
    const [reqModalOpen, setReqModalOpen] = useState(false);
    const [locModalOpen, setLocModalOpen] = useState(false);

    const reqForm = useForm({
        property_id: properties[0]?.id ?? 0,
        title: '',
        department: 'Operations',
        employment_type: 'Full-time',
        compensation_range: '',
        requires_driving: false,
        publish_to_portals: true,
        description: '',
    });

    const locForm = useForm({
        name: '',
        city: '',
        state: 'CA',
        address: '',
    });

    const handleCreateLocation = (e: React.FormEvent) => {
        e.preventDefault();
        locForm.post('/properties', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Location created successfully.');
                locForm.reset();
                setLocModalOpen(false);
            },
        });
    };

    const handleCreateRequisition = (e: React.FormEvent) => {
        e.preventDefault();
        reqForm.post('/job-openings', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Job requisition created and published.');
                reqForm.reset();
                setReqModalOpen(false);
            },
        });
    };

    return (
        <div>
            <Head title="01 • Workforce Planning" />

            <AtsHeroBanner
                badge="Module 01 • Workforce Planning"
                title="Workforce Planning & Requisitions"
                subtitle="Create locations, plan headcount, and approve open job requisitions."
                actions={
                    <div className="flex items-center gap-2">
                        <GlassButton
                            type="button"
                            size="sm"
                            tint={0.28}
                            icon={<MapPin />}
                            iconPosition="start"
                            onClick={() => setLocModalOpen(true)}
                            className="text-white"
                        >
                            Add Location
                        </GlassButton>
                        <GlassButton
                            type="button"
                            size="sm"
                            material="tinted"
                            icon={<Plus />}
                            iconPosition="start"
                            disabled={properties.length === 0}
                            onClick={() => {
                                if (
                                    properties[0] &&
                                    reqForm.data.property_id === 0
                                ) {
                                    reqForm.setData(
                                        'property_id',
                                        properties[0].id,
                                    );
                                }
                                setReqModalOpen(true);
                            }}
                            className="bg-amber-400 text-[#081726]"
                        >
                            New Requisition
                        </GlassButton>
                    </div>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Active Locations
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {properties.length}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <Building2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Open Requisitions
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {
                                    requisitions.filter(
                                        (r) => r.status === 'open',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                            <Briefcase className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Total Planned Roles
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {requisitions.length}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                            <Users className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                {/* Real Requisitions Table */}
                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Approved Job Requisitions
                            </h2>
                            <p className="text-xs text-slate-500">
                                Real requisitions stored in your database.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="rounded-xl text-xs"
                                onClick={() => setLocModalOpen(true)}
                            >
                                + Add Location
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="rounded-xl text-xs"
                            >
                                <Link href="/job-openings">
                                    View Recruitment &amp; Sourcing →
                                </Link>
                            </Button>
                        </div>
                    </div>

                    {requisitions.length === 0 ? (
                        <div className="px-6 py-12 text-center">
                            <Briefcase
                                className="mx-auto h-8 w-8 text-slate-300"
                                aria-hidden="true"
                            />
                            <p className="mt-3 text-sm font-semibold text-slate-800">
                                No requisitions created yet
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {properties.length === 0
                                    ? 'Start by adding your first Location, then create a Job Requisition.'
                                    : 'Create your first Job Requisition to open applications and portal feeds.'}
                            </p>
                            <div className="mt-4 flex justify-center gap-2">
                                {properties.length === 0 ? (
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="bg-[#081726] text-white"
                                        onClick={() => setLocModalOpen(true)}
                                    >
                                        <MapPin
                                            className="mr-1.5 h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Add First Location
                                    </Button>
                                ) : (
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="bg-[#081726] text-white"
                                        onClick={() => {
                                            reqForm.setData(
                                                'property_id',
                                                properties[0].id,
                                            );
                                            setReqModalOpen(true);
                                        }}
                                    >
                                        <Plus
                                            className="mr-1.5 h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        Create First Requisition
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <th className="px-5 py-3">Code</th>
                                        <th className="px-4 py-3">
                                            Role &amp; Department
                                        </th>
                                        <th className="px-4 py-3">Location</th>
                                        <th className="px-4 py-3">Budget</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {requisitions.map((req) => (
                                        <tr
                                            key={req.id}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-700">
                                                {req.code}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-semibold text-slate-900">
                                                    {req.title}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {req.department}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                                                {req.property_name}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                                                {req.compensation_range}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                    <CheckCircle2
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    {req.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>

            {/* Add Location Modal */}
            <Dialog open={locModalOpen} onOpenChange={setLocModalOpen}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add Location / Property</DialogTitle>
                        <DialogDescription>
                            Add an active site or office location for
                            requisitions and employee assignments.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateLocation} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="loc-name">Location Name *</Label>
                            <Input
                                id="loc-name"
                                required
                                value={locForm.data.name}
                                onChange={(e) =>
                                    locForm.setData('name', e.target.value)
                                }
                                placeholder="e.g., Downtown Headquarters"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="loc-city">City *</Label>
                                <Input
                                    id="loc-city"
                                    required
                                    value={locForm.data.city}
                                    onChange={(e) =>
                                        locForm.setData('city', e.target.value)
                                    }
                                    placeholder="Los Angeles"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="loc-state">State *</Label>
                                <Input
                                    id="loc-state"
                                    required
                                    value={locForm.data.state}
                                    onChange={(e) =>
                                        locForm.setData('state', e.target.value)
                                    }
                                    placeholder="CA"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setLocModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={locForm.processing}
                                className="bg-[#081726] text-white"
                            >
                                {locForm.processing
                                    ? 'Saving...'
                                    : 'Save Location'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Create Requisition Modal */}
            <Dialog open={reqModalOpen} onOpenChange={setReqModalOpen}>
                <DialogContent className="rounded-2xl sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Create Job Requisition</DialogTitle>
                        <DialogDescription>
                            Approved requisitions appear immediately in
                            Recruitment &amp; Sourcing and the public
                            application form.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleCreateRequisition}
                        className="space-y-4"
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="hc-title">Role Title *</Label>
                                <Input
                                    id="hc-title"
                                    required
                                    value={reqForm.data.title}
                                    onChange={(e) =>
                                        reqForm.setData('title', e.target.value)
                                    }
                                    placeholder="e.g., Operations Manager"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="hc-prop">Location *</Label>
                                <select
                                    id="hc-prop"
                                    value={reqForm.data.property_id}
                                    onChange={(e) =>
                                        reqForm.setData(
                                            'property_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    {properties.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.city}, {p.state})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="hc-dept">Department</Label>
                                <Input
                                    id="hc-dept"
                                    value={reqForm.data.department}
                                    onChange={(e) =>
                                        reqForm.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="hc-comp">
                                    Compensation Range
                                </Label>
                                <Input
                                    id="hc-comp"
                                    value={reqForm.data.compensation_range}
                                    onChange={(e) =>
                                        reqForm.setData(
                                            'compensation_range',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="$24.00 - $28.00/hour"
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="hc-desc">
                                Description / Justification
                            </Label>
                            <textarea
                                id="hc-desc"
                                rows={3}
                                value={reqForm.data.description}
                                onChange={(e) =>
                                    reqForm.setData(
                                        'description',
                                        e.target.value,
                                    )
                                }
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setReqModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={reqForm.processing}
                                className="bg-[#081726] text-white"
                            >
                                {reqForm.processing
                                    ? 'Creating...'
                                    : 'Create Requisition'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

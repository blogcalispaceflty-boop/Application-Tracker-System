import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Briefcase,
    Building2,
    Car,
    CheckCircle2,
    Copy,
    ExternalLink,
    Globe,
    ImagePlus,
    LayoutGrid,
    List,
    MapPin,
    PauseCircle,
    Pencil,
    Plus,
    Power,
    Search,
    Trash2,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

interface RequisitionItem {
    id: number;
    ulid: string;
    property_id: number;
    code: string;
    title: string;
    department: string;
    employment_type: string;
    compensation_range: string;
    status: string;
    requires_driving: boolean;
    publish_to_portals: boolean;
    description: string;
    applications_count: number;
    property_name: string;
    property_location: string;
    apply_url: string;
    pipeline_url: string;
}

interface PropertyOption {
    id: number;
    name: string;
    city: string;
    state: string;
}

interface Props {
    requisitions: RequisitionItem[];
    properties: PropertyOption[];
}

export default function JobOpenings({ requisitions, properties }: Props) {
    const [search, setSearch] = useState('');
    const [propertyFilter, setPropertyFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>(
        'all',
    );
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [propertyModalOpen, setPropertyModalOpen] = useState(false);
    const [propertyImageFile, setPropertyImageFile] = useState<File | null>(
        null,
    );
    const [propertyImagePreview, setPropertyImagePreview] = useState<
        string | null
    >(null);
    const [savingProperty, setSavingProperty] = useState(false);
    const [propertyForm, setPropertyForm] = useState({
        name: '',
        city: '',
        state: 'CA',
        address: '',
    });
    const [editingReq, setEditingReq] = useState<RequisitionItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<RequisitionItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        property_id: properties[0]?.id ?? 1,
        title: '',
        department: 'Property Management',
        employment_type: 'Full-time',
        compensation_range: '$24.00 - $28.00/hour',
        requires_driving: true,
        publish_to_portals: true,
        description: '',
    });

    const openCount = useMemo(
        () => requisitions.filter((r) => r.status === 'open').length,
        [requisitions],
    );
    const closedCount = useMemo(
        () => requisitions.filter((r) => r.status !== 'open').length,
        [requisitions],
    );
    const totalApplicants = useMemo(
        () => requisitions.reduce((sum, r) => sum + r.applications_count, 0),
        [requisitions],
    );

    const filtered = useMemo(() => {
        return requisitions.filter((req) => {
            const matchesSearch =
                req.title.toLowerCase().includes(search.toLowerCase()) ||
                req.code.toLowerCase().includes(search.toLowerCase()) ||
                req.department.toLowerCase().includes(search.toLowerCase()) ||
                req.property_name.toLowerCase().includes(search.toLowerCase());
            const matchesProperty =
                !propertyFilter || req.property_name === propertyFilter;
            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'open'
                    ? req.status === 'open'
                    : req.status !== 'open');

            return matchesSearch && matchesProperty && matchesStatus;
        });
    }, [requisitions, search, propertyFilter, statusFilter]);

    const openCreateModal = () => {
        setEditingReq(null);
        form.setData({
            property_id: properties[0]?.id ?? 1,
            title: '',
            department: 'Property Management',
            employment_type: 'Full-time',
            compensation_range: '$24.00 - $28.00/hour',
            requires_driving: true,
            publish_to_portals: true,
            description: '',
        });
        setDialogOpen(true);
    };

    const openEditModal = (req: RequisitionItem) => {
        setEditingReq(req);
        form.setData({
            property_id: req.property_id,
            title: req.title,
            department: req.department,
            employment_type: req.employment_type,
            compensation_range:
                req.compensation_range === 'Competitive'
                    ? ''
                    : req.compensation_range,
            requires_driving: req.requires_driving,
            publish_to_portals: req.publish_to_portals,
            description: req.description,
        });
        setDialogOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingReq) {
            form.patch(`/job-openings/${editingReq.ulid}`, {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(`Updated job opening "${form.data.title}".`);
                    setDialogOpen(false);
                    setEditingReq(null);
                },
            });
            return;
        }

        form.post('/job-openings', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'New job opening created and synced to Career Site & Portal API.',
                );
                form.reset();
                setDialogOpen(false);
            },
        });
    };

    const handleToggleStatus = (req: RequisitionItem) => {
        const nextLabel = req.status === 'open' ? 'Disabled' : 'Enabled';
        router.patch(
            `/job-openings/${req.ulid}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(`${req.title} is now ${nextLabel}.`),
            },
        );
    };

    const handleDelete = (req: RequisitionItem) => {
        setDeleteTarget(req);
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(`/job-openings/${deleteTarget.ulid}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Deleted ${deleteTarget.title}.`);
                setDeleteTarget(null);
            },
            onFinish: () => setDeleting(false),
        });
    };

    const handleCopyLink = (url: string, title: string) => {
        void navigator.clipboard?.writeText(url);
        toast.success(`Copied direct apply link for ${title}.`);
    };

    const handlePropertyImageChange = (file: File | null) => {
        setPropertyImageFile(file);
        if (file) {
            setPropertyImagePreview(URL.createObjectURL(file));
        } else {
            setPropertyImagePreview(null);
        }
    };

    const handleCreateProperty = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProperty(true);
        const fd = new FormData();
        fd.append('name', propertyForm.name);
        fd.append('city', propertyForm.city);
        fd.append('state', propertyForm.state);
        if (propertyForm.address) {
            fd.append('address', propertyForm.address);
        }
        if (propertyImageFile) {
            fd.append('image', propertyImageFile);
        }

        router.post('/properties', fd, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success(`Property "${propertyForm.name}" added.`);
                setPropertyForm({
                    name: '',
                    city: '',
                    state: 'CA',
                    address: '',
                });
                setPropertyImageFile(null);
                setPropertyImagePreview(null);
                setPropertyModalOpen(false);
            },
            onError: () => {
                toast.error(
                    'Could not add property. Check required fields and image size (max 5 MB).',
                );
            },
            onFinish: () => setSavingProperty(false),
        });
    };

    return (
        <div>
            <Head title="Job Openings & Requisitions" />

            <AtsHeroBanner
                badge="Stage 02 · Recruitment & Sourcing"
                title="Job Openings & Requisitions"
                subtitle="Publish, enable/disable, edit, and manage open positions synced to your public Career Site and external job portals."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href="/apply"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                        >
                            <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            Public Apply Form
                        </a>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setPropertyModalOpen(true)}
                            className="h-9 rounded-xl border border-white/20 bg-white/15 font-semibold text-white shadow-xs hover:bg-white/25"
                        >
                            <Building2
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            Add Property
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={openCreateModal}
                            className="h-9 rounded-xl bg-amber-400 font-bold text-[#081726] shadow-sm hover:bg-amber-300"
                        >
                            <Plus
                                className="mr-1.5 h-4 w-4"
                                aria-hidden="true"
                            />
                            Create Job Opening
                        </Button>
                    </div>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Top Status KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Total Openings
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
                                {requisitions.length}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                All created requisitions
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                            <Briefcase className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>

                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Active / Enabled
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-600">
                                {openCount}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Live on /apply form
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <CheckCircle2
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </div>

                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Disabled / Closed
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-600">
                                {closedCount}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Hidden from public form
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                            <PauseCircle
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </div>

                    <div className="ats-surface flex items-center justify-between p-5">
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                Total Applicants
                            </p>
                            <p className="mt-1.5 font-mono text-2xl font-bold text-indigo-600">
                                {totalApplicants}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                                Across all requisitions
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                            <Users className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                {/* Filter & View Switcher Toolbar */}
                <div className="ats-surface flex flex-col justify-between gap-3 p-4 lg:flex-row lg:items-center">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                            {(
                                [
                                    {
                                        id: 'all',
                                        label: `All (${requisitions.length})`,
                                    },
                                    {
                                        id: 'open',
                                        label: `Enabled (${openCount})`,
                                    },
                                    {
                                        id: 'closed',
                                        label: `Disabled (${closedCount})`,
                                    },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setStatusFilter(tab.id)}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        statusFilter === tab.id
                                            ? 'bg-[#0B3B49] text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="relative w-60">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search title, code, property..."
                                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 text-xs focus:border-[#0369A1] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <select
                            aria-label="Filter openings by property"
                            value={propertyFilter}
                            onChange={(e) => setPropertyFilter(e.target.value)}
                            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                        >
                            <option value="">All Properties</option>
                            {properties.map((p) => (
                                <option key={p.id} value={p.name}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                    viewMode === 'table'
                                        ? 'bg-[#0B3B49] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <List className="h-3.5 w-3.5" />
                                Table
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('cards')}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                    viewMode === 'cards'
                                        ? 'bg-[#0B3B49] text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                <LayoutGrid className="h-3.5 w-3.5" />
                                Cards
                            </button>
                        </div>
                    </div>
                </div>

                {/* Requisition Table (Default) or Cards Grid or Empty State */}
                {filtered.length === 0 ? (
                    <div className="ats-surface px-6 py-14 text-center">
                        <Briefcase
                            className="mx-auto h-9 w-9 text-slate-300"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-semibold text-slate-800">
                            No matching job openings found
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {properties.length === 0
                                ? 'Add a Location in Workforce Planning first, then publish your first Job Opening.'
                                : 'Create a new Job Opening or adjust your active filters.'}
                        </p>
                        <div className="mt-4 flex justify-center gap-2">
                            {properties.length === 0 ? (
                                <Button
                                    asChild
                                    size="sm"
                                    className="bg-[#081726] text-white"
                                >
                                    <Link href="/workforce-planning">
                                        Go to Workforce Planning
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    size="sm"
                                    className="bg-[#081726] text-white"
                                    onClick={openCreateModal}
                                >
                                    <Plus
                                        className="mr-1.5 h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Create Job Opening
                                </Button>
                            )}
                        </div>
                    </div>
                ) : viewMode === 'table' ? (
                    <section className="ats-surface overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    <tr>
                                        <th className="px-5 py-3.5">
                                            Requisition &amp; Role
                                        </th>
                                        <th className="px-5 py-3.5">
                                            Property / Location
                                        </th>
                                        <th className="px-5 py-3.5">
                                            Type &amp; Compensation
                                        </th>
                                        <th className="px-5 py-3.5">Status</th>
                                        <th className="px-5 py-3.5 text-center">
                                            Applicants
                                        </th>
                                        <th className="px-5 py-3.5 text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filtered.map((req) => {
                                        const isOpen = req.status === 'open';
                                        return (
                                            <tr
                                                key={req.ulid}
                                                className={`transition-colors hover:bg-slate-50/80 ${
                                                    !isOpen ? 'opacity-70' : ''
                                                }`}
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                                                            {req.code}
                                                        </span>
                                                        <span className="font-semibold text-slate-900">
                                                            {req.title}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                                        {req.department}
                                                        {req.requires_driving
                                                            ? ' · Driving Required'
                                                            : ''}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-medium text-slate-800">
                                                        {req.property_name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {req.property_location}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-medium text-slate-800">
                                                        {req.employment_type}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {req.compensation_range}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                                                                isOpen
                                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                                    : 'bg-slate-100 text-slate-600 ring-slate-200'
                                                            }`}
                                                        >
                                                            {isOpen ? (
                                                                <CheckCircle2 className="h-3 w-3" />
                                                            ) : (
                                                                <PauseCircle className="h-3 w-3" />
                                                            )}
                                                            {isOpen
                                                                ? 'Enabled'
                                                                : 'Disabled'}
                                                        </span>
                                                        {isOpen &&
                                                            req.publish_to_portals && (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">
                                                                    <Globe className="h-3 w-3" />
                                                                    Portals
                                                                </span>
                                                            )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-center">
                                                    <Link
                                                        href={req.pipeline_url}
                                                        aria-label={`View applications for ${req.title}`}
                                                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 font-mono text-xs font-bold text-[#081726] hover:bg-blue-100"
                                                    >
                                                        <Users className="h-3 w-3" />
                                                        {req.applications_count}
                                                    </Link>
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                handleToggleStatus(
                                                                    req,
                                                                )
                                                            }
                                                            title={
                                                                isOpen
                                                                    ? 'Disable opening'
                                                                    : 'Enable opening'
                                                            }
                                                            className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold ${
                                                                isOpen
                                                                    ? 'text-amber-700 hover:bg-amber-50'
                                                                    : 'text-emerald-700 hover:bg-emerald-50'
                                                            }`}
                                                        >
                                                            <Power className="mr-1 h-3 w-3" />
                                                            {isOpen
                                                                ? 'Disable'
                                                                : 'Enable'}
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="outline"
                                                            onClick={() =>
                                                                handleCopyLink(
                                                                    req.apply_url,
                                                                    req.title,
                                                                )
                                                            }
                                                            title="Copy direct apply link"
                                                            className="h-8 w-8 rounded-lg"
                                                        >
                                                            <Copy className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    req,
                                                                )
                                                            }
                                                            title="Edit job opening"
                                                            className="h-8 w-8 rounded-lg"
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="outline"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    req,
                                                                )
                                                            }
                                                            title="Delete job opening"
                                                            className="h-8 w-8 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {filtered.map((req) => {
                            const isOpen = req.status === 'open';
                            return (
                                <article
                                    key={req.ulid}
                                    className={`ats-surface ats-surface-interactive flex flex-col justify-between p-5 ${
                                        !isOpen ? 'opacity-75' : ''
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                                                        {req.code}
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                                                            isOpen
                                                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                                : 'bg-slate-100 text-slate-600 ring-slate-200'
                                                        }`}
                                                    >
                                                        {isOpen ? (
                                                            <CheckCircle2 className="h-3 w-3" />
                                                        ) : (
                                                            <PauseCircle className="h-3 w-3" />
                                                        )}
                                                        {isOpen
                                                            ? 'Enabled'
                                                            : 'Disabled'}
                                                    </span>
                                                    {isOpen &&
                                                        req.publish_to_portals && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                                                                <Globe className="h-3 w-3" />
                                                                Portals Live
                                                            </span>
                                                        )}
                                                </div>
                                                <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900">
                                                    {req.title}
                                                </h2>
                                            </div>

                                            <Link
                                                href={req.pipeline_url}
                                                aria-label={`View applications for ${req.title}`}
                                                className="rounded-xl bg-blue-50 px-3 py-2 text-center hover:bg-blue-100"
                                            >
                                                <p className="text-lg leading-none font-extrabold text-[#081726] tabular-nums">
                                                    {req.applications_count}
                                                </p>
                                                <p className="mt-1 text-[10px] font-semibold text-slate-500 uppercase">
                                                    Applicants
                                                </p>
                                            </Link>
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                                            <span className="flex items-center gap-1 font-medium">
                                                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                                {req.property_name} (
                                                {req.property_location})
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                                                {req.employment_type} ·{' '}
                                                {req.compensation_range}
                                            </span>
                                            {req.requires_driving && (
                                                <span className="flex items-center gap-1 text-amber-700">
                                                    <Car className="h-3.5 w-3.5" />
                                                    Driving Required
                                                </span>
                                            )}
                                        </div>

                                        {req.description && (
                                            <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                                {req.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                handleToggleStatus(req)
                                            }
                                            className={`h-8 rounded-lg text-xs font-semibold ${
                                                isOpen
                                                    ? 'text-amber-700 hover:bg-amber-50'
                                                    : 'text-emerald-700 hover:bg-emerald-50'
                                            }`}
                                        >
                                            <Power className="mr-1.5 h-3.5 w-3.5" />
                                            {isOpen
                                                ? 'Disable Opening'
                                                : 'Enable Opening'}
                                        </Button>

                                        <div className="flex items-center gap-1.5">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    handleCopyLink(
                                                        req.apply_url,
                                                        req.title,
                                                    )
                                                }
                                                className="h-8 rounded-lg text-xs"
                                            >
                                                <Copy className="mr-1 h-3.5 w-3.5" />
                                                Copy Link
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    openEditModal(req)
                                                }
                                                className="h-8 rounded-lg text-xs"
                                            >
                                                <Pencil className="mr-1 h-3.5 w-3.5" />
                                                Edit
                                            </Button>
                                            <Button
                                                type="button"
                                                size="icon"
                                                variant="outline"
                                                onClick={() =>
                                                    handleDelete(req)
                                                }
                                                className="h-8 w-8 rounded-lg text-rose-600 hover:bg-rose-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Create / Edit Job Opening Modal */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>
                            {editingReq
                                ? `Edit ${editingReq.code}`
                                : 'Create Job Opening'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingReq
                                ? 'Update requisition details, property assignment, or compensation.'
                                : 'Publish a new requisition to your public Apply Form and External Portal API.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="req-title">
                                    Position Title *
                                </Label>
                                <Input
                                    id="req-title"
                                    required
                                    value={form.data.title}
                                    onChange={(e) =>
                                        form.setData('title', e.target.value)
                                    }
                                    placeholder="e.g. Property Manager"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="req-property">
                                    Property / Location *
                                </Label>
                                <select
                                    id="req-property"
                                    value={form.data.property_id}
                                    onChange={(e) =>
                                        form.setData(
                                            'property_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                >
                                    {properties.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.city}, {p.state})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="req-dept">Department *</Label>
                                <Input
                                    id="req-dept"
                                    required
                                    value={form.data.department}
                                    onChange={(e) =>
                                        form.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="req-type">Type *</Label>
                                <select
                                    id="req-type"
                                    value={form.data.employment_type}
                                    onChange={(e) =>
                                        form.setData(
                                            'employment_type',
                                            e.target.value,
                                        )
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                >
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Contract">Contract</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="req-comp">Compensation</Label>
                                <Input
                                    id="req-comp"
                                    value={form.data.compensation_range}
                                    onChange={(e) =>
                                        form.setData(
                                            'compensation_range',
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="req-desc">Role Summary</Label>
                            <textarea
                                id="req-desc"
                                rows={3}
                                value={form.data.description}
                                onChange={(e) =>
                                    form.setData('description', e.target.value)
                                }
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                                placeholder="Key responsibilities and qualifications..."
                            />
                        </div>

                        <div className="flex flex-wrap gap-6 pt-1">
                            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                <Checkbox
                                    checked={form.data.requires_driving}
                                    onCheckedChange={(v) =>
                                        form.setData(
                                            'requires_driving',
                                            v === true,
                                        )
                                    }
                                />
                                Driving / Valid License Required
                            </label>
                            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                                <Checkbox
                                    checked={form.data.publish_to_portals}
                                    onCheckedChange={(v) =>
                                        form.setData(
                                            'publish_to_portals',
                                            v === true,
                                        )
                                    }
                                />
                                Publish to External Portals API
                            </label>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={form.processing}
                                className="bg-[#0B3B49] text-white hover:bg-[#082c36]"
                            >
                                {form.processing
                                    ? 'Saving...'
                                    : editingReq
                                      ? 'Save Changes'
                                      : 'Publish Opening'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Property Modal (with optional Property Image) */}
            <Dialog
                open={propertyModalOpen}
                onOpenChange={setPropertyModalOpen}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-sky-600" />
                            Add Property
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            Create a new property location for job requisitions
                            and employee assignments. If no image is uploaded,
                            the default property photo is used.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleCreateProperty}
                        className="space-y-3.5 text-xs"
                    >
                        {/* Property Image Upload + Preview */}
                        <div className="space-y-1.5">
                            <Label>Property Image (Optional)</Label>
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
                                <img
                                    src={
                                        propertyImagePreview ||
                                        '/images/ats/property-palm-terrace.jpg'
                                    }
                                    alt="Property preview"
                                    className="h-16 w-24 shrink-0 rounded-lg object-cover ring-1 ring-slate-200"
                                />
                                <div className="min-w-0 flex-1 space-y-1">
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 shadow-xs hover:bg-slate-50">
                                        <ImagePlus className="h-3.5 w-3.5 text-sky-600" />
                                        {propertyImageFile
                                            ? 'Change Image'
                                            : 'Upload Photo'}
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            onChange={(e) =>
                                                handlePropertyImageChange(
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                        />
                                    </label>
                                    <p className="truncate text-[10px] text-slate-400">
                                        {propertyImageFile
                                            ? propertyImageFile.name
                                            : 'JPG, PNG, or WEBP up to 5 MB (optional)'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <Label>Property Name *</Label>
                            <Input
                                value={propertyForm.name}
                                onChange={(e) =>
                                    setPropertyForm({
                                        ...propertyForm,
                                        name: e.target.value,
                                    })
                                }
                                placeholder="e.g., Palm Terrace Apartments"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="col-span-2 space-y-1">
                                <Label>City *</Label>
                                <Input
                                    value={propertyForm.city}
                                    onChange={(e) =>
                                        setPropertyForm({
                                            ...propertyForm,
                                            city: e.target.value,
                                        })
                                    }
                                    placeholder="Los Angeles"
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>State *</Label>
                                <Input
                                    value={propertyForm.state}
                                    onChange={(e) =>
                                        setPropertyForm({
                                            ...propertyForm,
                                            state: e.target.value,
                                        })
                                    }
                                    placeholder="CA"
                                    maxLength={10}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Street Address (Optional)</Label>
                            <Input
                                value={propertyForm.address}
                                onChange={(e) =>
                                    setPropertyForm({
                                        ...propertyForm,
                                        address: e.target.value,
                                    })
                                }
                                placeholder="1234 Sunset Blvd"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={savingProperty}
                                onClick={() => setPropertyModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={savingProperty}>
                                {savingProperty ? 'Adding...' : 'Add Property'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Job Opening Confirmation Modal */}
            <Dialog
                open={deleteTarget !== null}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setDeleteTarget(null);
                    }
                }}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                            <AlertTriangle
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                        <DialogTitle>Delete Job Opening?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed">
                            Are you sure you want to permanently delete{' '}
                            <strong className="text-slate-900">
                                {deleteTarget?.title} ({deleteTarget?.code})
                            </strong>
                            ? It will immediately be removed from your Career
                            Site and Portal API.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-2 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={deleting}
                            onClick={() => setDeleteTarget(null)}
                            className="rounded-xl text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            disabled={deleting}
                            onClick={confirmDelete}
                            className="rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                            <Trash2
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            {deleting ? 'Deleting...' : 'Delete Opening'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

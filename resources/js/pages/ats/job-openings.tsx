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
import { GlassFilterDropdown } from '@/components/glass-filter-dropdown';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { PropertyMultiSelect } from '@/components/property-multi-select';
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
import { withDollarSign } from '@/lib/currency';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';

interface RequisitionPropertySummary {
    id: number;
    name: string;
    code: string;
    city: string;
    state: string;
}

interface RequisitionItem {
    id: number;
    ulid: string;
    property_id: number;
    property_ids: number[];
    properties: RequisitionPropertySummary[];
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
    ulid: string;
    code: string;
    name: string;
    address: string;
    city: string;
    state: string;
    zip_code: string;
    is_active: boolean;
    image_url: string | null;
    requisitions_count: number;
    open_requisitions_count: number;
    applications_count: number;
}

interface Props {
    requisitions: RequisitionItem[];
    properties: PropertyOption[];
}

export default function JobOpenings({ requisitions, properties }: Props) {
    const [activeSection, setActiveSection] = useState<
        'positions' | 'properties'
    >('positions');
    const [search, setSearch] = useState('');
    const [propertyFilter, setPropertyFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>(
        'all',
    );
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [propertySearch, setPropertySearch] = useState('');
    const [propertyStatusFilter, setPropertyStatusFilter] = useState<
        'all' | 'active' | 'inactive'
    >('all');
    const [editingProperty, setEditingProperty] =
        useState<PropertyOption | null>(null);
    const [deletePropertyTarget, setDeletePropertyTarget] =
        useState<PropertyOption | null>(null);
    const [deletingProperty, setDeletingProperty] = useState(false);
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
        zip_code: '',
    });
    const [editingReq, setEditingReq] = useState<RequisitionItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<RequisitionItem | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const form = useForm({
        property_ids: [] as number[],
        title: '',
        department: 'Property Management',
        employment_type: '',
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

    const activePropertiesCount = useMemo(
        () => properties.filter((p) => p.is_active).length,
        [properties],
    );
    const inactivePropertiesCount = useMemo(
        () => properties.filter((p) => !p.is_active).length,
        [properties],
    );

    const filteredProperties = useMemo(() => {
        const query = propertySearch.trim().toLowerCase();
        return properties.filter((p) => {
            const matchesSearch =
                !query ||
                p.name.toLowerCase().includes(query) ||
                (p.code ?? '').toLowerCase().includes(query) ||
                p.city.toLowerCase().includes(query) ||
                p.state.toLowerCase().includes(query) ||
                (p.address ?? '').toLowerCase().includes(query);
            const matchesStatus =
                propertyStatusFilter === 'all' ||
                (propertyStatusFilter === 'active'
                    ? p.is_active
                    : !p.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [properties, propertySearch, propertyStatusFilter]);

    const filtered = useMemo(() => {
        return requisitions.filter((req) => {
            const matchesSearch =
                req.title.toLowerCase().includes(search.toLowerCase()) ||
                req.code.toLowerCase().includes(search.toLowerCase()) ||
                req.department.toLowerCase().includes(search.toLowerCase()) ||
                req.property_name.toLowerCase().includes(search.toLowerCase());
            const matchesProperty =
                !propertyFilter ||
                (req.property_ids?.length > 0
                    ? req.property_ids.includes(Number(propertyFilter))
                    : String(req.property_id) === propertyFilter);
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
            property_ids: [],
            title: '',
            department: 'Property Management',
            employment_type: '',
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
            property_ids:
                req.property_ids && req.property_ids.length > 0
                    ? req.property_ids
                    : [req.property_id],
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
        if (
            form.data.property_ids.length === 0 ||
            form.data.employment_type === ''
        ) {
            toast.error(
                'Please select at least one property and an employment type.',
            );
            return;
        }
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

    const resetPropertyForm = () => {
        setEditingProperty(null);
        setPropertyForm({
            name: '',
            city: '',
            state: 'CA',
            address: '',
            zip_code: '',
        });
        setPropertyImageFile(null);
        setPropertyImagePreview(null);
    };

    const openCreatePropertyModal = () => {
        resetPropertyForm();
        setPropertyModalOpen(true);
    };

    const openEditPropertyModal = (property: PropertyOption) => {
        setEditingProperty(property);
        setPropertyForm({
            name: property.name,
            city: property.city,
            state: property.state,
            address: property.address ?? '',
            zip_code: property.zip_code ?? '',
        });
        setPropertyImageFile(null);
        setPropertyImagePreview(property.image_url);
        setPropertyModalOpen(true);
    };

    const handlePropertyImageChange = (file: File | null) => {
        setPropertyImageFile(file);
        if (file) {
            setPropertyImagePreview(URL.createObjectURL(file));
        } else {
            setPropertyImagePreview(editingProperty?.image_url ?? null);
        }
    };

    const handleSaveProperty = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingProperty(true);
        const fd = new FormData();
        fd.append('name', propertyForm.name);
        fd.append('city', propertyForm.city);
        fd.append('state', propertyForm.state);
        fd.append('address', propertyForm.address);
        fd.append('zip_code', propertyForm.zip_code);
        if (propertyImageFile) {
            fd.append('image', propertyImageFile);
        }

        const isEditing = editingProperty !== null;
        const url = isEditing
            ? `/properties/${editingProperty.id}`
            : '/properties';
        if (isEditing) {
            fd.append('_method', 'PATCH');
        }

        router.post(url, fd, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? `Property "${propertyForm.name}" updated.`
                        : `Property "${propertyForm.name}" added.`,
                );
                resetPropertyForm();
                setPropertyModalOpen(false);
            },
            onError: (errors) => {
                const firstError = Object.values(errors)[0];
                toast.error(
                    firstError ??
                        `Could not ${isEditing ? 'update' : 'add'} property. Check required fields and image size (max 5 MB).`,
                );
            },
            onFinish: () => setSavingProperty(false),
        });
    };

    const handleToggleProperty = (property: PropertyOption) => {
        const nextLabel = property.is_active ? 'Inactive' : 'Active';
        router.patch(
            `/properties/${property.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(`${property.name} is now ${nextLabel}.`),
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        firstError ?? 'Could not update property status.',
                    );
                },
            },
        );
    };

    const confirmDeleteProperty = () => {
        if (!deletePropertyTarget) {
            return;
        }
        setDeletingProperty(true);
        router.delete(`/properties/${deletePropertyTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    `Deleted property "${deletePropertyTarget.name}".`,
                );
                setDeletePropertyTarget(null);
            },
            onError: (errors) =>
                toast.error(errors.property ?? 'Could not delete property.'),
            onFinish: () => setDeletingProperty(false),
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
                        <GlassButton
                            asChild
                            size="md"
                            material="tinted"
                            icon={<ExternalLink />}
                            iconPosition="start"
                            className="border border-white/15 bg-slate-900/80 text-white"
                        >
                            <a href="/screening-form" target="_blank" rel="noreferrer">
                                Public Apply
                            </a>
                        </GlassButton>
                        <GlassButton
                            type="button"
                            size="md"
                            material="tinted"
                            icon={<Building2 />}
                            iconPosition="start"
                            onClick={openCreatePropertyModal}
                            className="border border-white/15 bg-slate-900/80 text-white"
                        >
                            Add Property
                        </GlassButton>
                        <GlassButton
                            type="button"
                            size="md"
                            material="tinted"
                            icon={<Plus />}
                            iconPosition="start"
                            onClick={openCreateModal}
                            className={GLASS_BTN_PRIMARY}
                        >
                            New Opening
                        </GlassButton>
                    </div>
                }
            />

            <div className="mx-auto flex w-full max-w-[1560px] flex-wrap justify-end gap-2 px-5 pt-4 sm:hidden">
                <GlassButton
                    type="button"
                    size="md"
                    material="tinted"
                    icon={<Building2 />}
                    iconPosition="start"
                    onClick={openCreatePropertyModal}
                    className={GLASS_BTN_SUBTLE}
                >
                    Add Property
                </GlassButton>
                <GlassButton
                    type="button"
                    size="md"
                    material="tinted"
                    icon={<Plus />}
                    iconPosition="start"
                    onClick={openCreateModal}
                    className={GLASS_BTN_PRIMARY}
                >
                    New Opening
                </GlassButton>
            </div>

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
                                Live on /screening-form form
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

                {/* Top-Level Section Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <GlassTabs
                        aria-label="Job openings and properties sections"
                        size="md"
                        value={activeSection}
                        onValueChange={(v) =>
                            setActiveSection(v as 'positions' | 'properties')
                        }
                        options={[
                            {
                                value: 'positions',
                                label: `Positions (${requisitions.length})`,
                            },
                            {
                                value: 'properties',
                                label: `Properties (${properties.length})`,
                            },
                        ]}
                    />
                </div>

                {activeSection === 'positions' ? (
                    <>
                        {/* Unified 40px Liquid Glass Filter & View Toolbar */}
                <div className="ats-surface flex flex-col justify-between gap-3 p-3.5 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
                        <GlassInput
                            type="search"
                            size="md"
                            clearable={false}
                            optics={GLASS_INPUT_OPTICS}
                            value={search}
                            onValueChange={setSearch}
                            start={<Search />}
                            placeholder="Search title, code, or property..."
                            className="w-full min-w-[220px] sm:w-72"
                            aria-label="Search job openings"
                        />

                        <GlassTabs
                            aria-label="Filter openings by status"
                            size="md"
                            value={statusFilter}
                            onValueChange={(v) =>
                                setStatusFilter(v as 'all' | 'open' | 'closed')
                            }
                            options={[
                                {
                                    value: 'all',
                                    label: `All (${requisitions.length})`,
                                },
                                {
                                    value: 'open',
                                    label: `Enabled (${openCount})`,
                                },
                                {
                                    value: 'closed',
                                    label: `Disabled (${closedCount})`,
                                },
                            ]}
                        />

                        <GlassFilterDropdown
                            ariaLabel="Filter openings by property"
                            placeholder="All Properties"
                            icon={<Building2 className="size-3.5" />}
                            value={propertyFilter || '__all__'}
                            onValueChange={(v) =>
                                setPropertyFilter(v === '__all__' ? '' : v)
                            }
                            className="w-full sm:w-48"
                            options={[
                                { value: '__all__', label: 'All Properties' },
                                ...properties.map((p) => ({
                                    value: String(p.id),
                                    label: p.is_active
                                        ? p.name
                                        : `${p.name} (Inactive)`,
                                })),
                            ]}
                        />
                    </div>

                    <div className="flex shrink-0 items-center">
                        <GlassTabs
                            aria-label="Job openings view mode"
                            size="md"
                            value={viewMode}
                            onValueChange={(v) =>
                                setViewMode(v as 'table' | 'cards')
                            }
                            options={[
                                { value: 'table', label: 'Table' },
                                { value: 'cards', label: 'Cards' },
                            ]}
                        />
                    </div>
                </div>

                {/* Requisition Table (Default) or Cards Grid or Empty State */}
                {filtered.length === 0 ? (
                    <div className="ats-surface px-6 py-14 text-center">
                        <Briefcase
                            className="mx-auto h-9 w-9 text-slate-300"
                            aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                            No matching job openings found
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {properties.length === 0
                                ? 'Add a Location in Workforce Planning first, then publish your first Job Opening.'
                                : 'Create a new Job Opening or adjust your active filters.'}
                        </p>
                        <div className="mt-5 flex justify-center gap-2">
                            {properties.length === 0 ? (
                                <GlassButton
                                    asChild
                                    size="md"
                                    material="tinted"
                                    className={GLASS_BTN_PRIMARY}
                                >
                                    <Link href="/workforce-planning">
                                        Go to Workforce Planning
                                    </Link>
                                </GlassButton>
                            ) : (
                                <GlassButton
                                    type="button"
                                    size="md"
                                    material="tinted"
                                    icon={<Plus />}
                                    iconPosition="start"
                                    className={GLASS_BTN_PRIMARY}
                                    onClick={openCreateModal}
                                >
                                    Create Job Opening
                                </GlassButton>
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
                                        <th className="sticky right-0 border-l border-slate-100 bg-white px-5 py-3.5 text-right dark:border-slate-800 dark:bg-slate-900">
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
                                                className={`group transition-colors hover:bg-slate-50/80 ${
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
                                                        {withDollarSign(
                                                            req.compensation_range,
                                                        )}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${isOpen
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
                                                <td className="sticky right-0 border-l border-slate-100 bg-white px-5 py-3.5 text-right group-hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:group-hover:bg-slate-800/80">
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
                                                            aria-label="Copy direct apply link"
                                                            title="Copy direct apply link"
                                                            className="h-8 w-8 rounded-lg"
                                                        >
                                                            <Copy className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    req,
                                                                )
                                                            }
                                                            aria-label="Edit job opening"
                                                            title="Edit job opening"
                                                            className="h-8 rounded-lg px-2.5 text-[11px] font-semibold"
                                                        >
                                                            <Pencil className="mr-1 h-3 w-3" />
                                                            Edit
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
                                                            aria-label="Delete job opening"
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
                                    className={`ats-surface ats-surface-interactive flex flex-col justify-between p-5 ${!isOpen ? 'opacity-75' : ''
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
                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${isOpen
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
                                                {withDollarSign(
                                                    req.compensation_range,
                                                )}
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
                                            className={`h-8 rounded-lg text-xs font-semibold ${isOpen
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
                    </>
                ) : (
                    <>
                        {/* Properties Filter Toolbar */}
                        <div className="ats-surface flex flex-col justify-between gap-3 p-3.5 lg:flex-row lg:items-center">
                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
                                <GlassInput
                                    type="search"
                                    size="md"
                                    clearable={false}
                                    optics={GLASS_INPUT_OPTICS}
                                    value={propertySearch}
                                    onValueChange={setPropertySearch}
                                    start={<Search />}
                                    placeholder="Search name, code, city, state, or address..."
                                    className="w-full min-w-[220px] sm:w-80"
                                    aria-label="Search properties"
                                />

                                <GlassTabs
                                    aria-label="Filter properties by status"
                                    size="md"
                                    value={propertyStatusFilter}
                                    onValueChange={(v) =>
                                        setPropertyStatusFilter(
                                            v as 'all' | 'active' | 'inactive',
                                        )
                                    }
                                    options={[
                                        {
                                            value: 'all',
                                            label: `All (${properties.length})`,
                                        },
                                        {
                                            value: 'active',
                                            label: `Active (${activePropertiesCount})`,
                                        },
                                        {
                                            value: 'inactive',
                                            label: `Inactive (${inactivePropertiesCount})`,
                                        },
                                    ]}
                                />
                            </div>

                            <div className="flex shrink-0 items-center gap-2.5">
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                                    {filteredProperties.length} of{' '}
                                    {properties.length}
                                </span>
                                <GlassButton
                                    type="button"
                                    size="md"
                                    material="tinted"
                                    icon={<Plus />}
                                    iconPosition="start"
                                    onClick={openCreatePropertyModal}
                                    className={GLASS_BTN_PRIMARY}
                                >
                                    Add Property
                                </GlassButton>
                            </div>
                        </div>

                        {/* Properties Table or Empty State */}
                        {filteredProperties.length === 0 ? (
                            <div className="ats-surface px-6 py-14 text-center">
                                <Building2
                                    className="mx-auto h-9 w-9 text-slate-300"
                                    aria-hidden="true"
                                />
                                <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {properties.length === 0
                                        ? 'No properties added yet'
                                        : 'No matching properties found'}
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {properties.length === 0
                                        ? 'Add your first property location to organize job openings and applications.'
                                        : 'Try adjusting your search query or status filter.'}
                                </p>
                                <div className="mt-5 flex justify-center gap-2">
                                    {properties.length === 0 ? (
                                        <GlassButton
                                            type="button"
                                            size="md"
                                            material="tinted"
                                            icon={<Plus />}
                                            iconPosition="start"
                                            className={GLASS_BTN_PRIMARY}
                                            onClick={openCreatePropertyModal}
                                        >
                                            Add Property
                                        </GlassButton>
                                    ) : (
                                        <GlassButton
                                            type="button"
                                            size="md"
                                            material="tinted"
                                            className={GLASS_BTN_SUBTLE}
                                            onClick={() => {
                                                setPropertySearch('');
                                                setPropertyStatusFilter('all');
                                            }}
                                        >
                                            Reset filters
                                        </GlassButton>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <section className="ats-surface overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                            <tr>
                                                <th className="px-5 py-3.5">
                                                    Property
                                                </th>
                                                <th className="px-5 py-3.5">
                                                    Location
                                                </th>
                                                <th className="px-5 py-3.5">
                                                    Openings
                                                </th>
                                                <th className="px-5 py-3.5 text-center">
                                                    Applications
                                                </th>
                                                <th className="px-5 py-3.5">
                                                    Status
                                                </th>
                                                <th className="sticky right-0 border-l border-slate-100 bg-white px-5 py-3.5 text-right dark:border-slate-800 dark:bg-slate-900">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {filteredProperties.map((p) => {
                                                const hasRecords =
                                                    p.requisitions_count > 0 ||
                                                    p.applications_count > 0;
                                                return (
                                                    <tr
                                                        key={p.ulid || p.id}
                                                        className={`group transition-colors hover:bg-slate-50/80 ${
                                                            !p.is_active
                                                                ? 'opacity-70'
                                                                : ''
                                                        }`}
                                                    >
                                                        <td className="px-5 py-3.5">
                                                            <div className="flex items-center gap-3">
                                                                {p.image_url ? (
                                                                    <img
                                                                        src={
                                                                            p.image_url
                                                                        }
                                                                        alt={
                                                                            p.name
                                                                        }
                                                                        className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                                                                    />
                                                                ) : (
                                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-900">
                                                                        <Building2
                                                                            className="h-5 w-5"
                                                                            aria-hidden="true"
                                                                        />
                                                                    </div>
                                                                )}
                                                                <div className="min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                                            {
                                                                                p.name
                                                                            }
                                                                        </span>
                                                                        {p.code && (
                                                                            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                                                {
                                                                                    p.code
                                                                                }
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {p.address && (
                                                                        <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                                                            {
                                                                                p.address
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-5 py-3.5 text-slate-700 dark:text-slate-300">
                                                            {p.city}, {p.state}
                                                            {p.zip_code
                                                                ? ` ${p.zip_code}`
                                                                : ''}
                                                        </td>
                                                        <td className="px-5 py-3.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setPropertyFilter(
                                                                        String(
                                                                            p.id,
                                                                        ),
                                                                    );
                                                                    setActiveSection(
                                                                        'positions',
                                                                    );
                                                                }}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 tabular-nums transition-colors hover:bg-sky-50 hover:text-sky-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-sky-950/60 dark:hover:text-sky-300"
                                                                title={`View job openings for ${p.name}`}
                                                            >
                                                                <Briefcase
                                                                    className="h-3 w-3"
                                                                    aria-hidden="true"
                                                                />
                                                                {
                                                                    p.open_requisitions_count
                                                                }{' '}
                                                                open /{' '}
                                                                {
                                                                    p.requisitions_count
                                                                }{' '}
                                                                total
                                                            </button>
                                                        </td>
                                                        <td className="px-5 py-3.5 text-center font-mono text-xs font-bold text-slate-800 tabular-nums dark:text-slate-200">
                                                            {
                                                                p.applications_count
                                                            }
                                                        </td>
                                                        <td className="px-5 py-3.5">
                                                            <span
                                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ring-1 ${
                                                                    p.is_active
                                                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                                        : 'bg-slate-100 text-slate-600 ring-slate-200'
                                                                }`}
                                                            >
                                                                {p.is_active ? (
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                ) : (
                                                                    <PauseCircle className="h-3 w-3" />
                                                                )}
                                                                {p.is_active
                                                                    ? 'Active'
                                                                    : 'Inactive'}
                                                            </span>
                                                        </td>
                                                        <td className="sticky right-0 border-l border-slate-100 bg-white px-5 py-3.5 text-right group-hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:group-hover:bg-slate-800/80">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        handleToggleProperty(
                                                                            p,
                                                                        )
                                                                    }
                                                                    title={
                                                                        p.is_active
                                                                            ? 'Disable property'
                                                                            : 'Enable property'
                                                                    }
                                                                    className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold ${
                                                                        p.is_active
                                                                            ? 'text-amber-700 hover:bg-amber-50'
                                                                            : 'text-emerald-700 hover:bg-emerald-50'
                                                                    }`}
                                                                >
                                                                    <Power className="mr-1 h-3 w-3" />
                                                                    {p.is_active
                                                                        ? 'Disable'
                                                                        : 'Enable'}
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        openEditPropertyModal(
                                                                            p,
                                                                        )
                                                                    }
                                                                    aria-label={`Edit ${p.name}`}
                                                                    title="Edit property"
                                                                    className="h-8 rounded-lg px-2.5 text-[11px] font-semibold"
                                                                >
                                                                    <Pencil className="mr-1 h-3 w-3" />
                                                                    Edit
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    size="icon"
                                                                    variant="outline"
                                                                    disabled={
                                                                        hasRecords
                                                                    }
                                                                    onClick={() =>
                                                                        setDeletePropertyTarget(
                                                                            p,
                                                                        )
                                                                    }
                                                                    aria-label={`Delete ${p.name}`}
                                                                    title={
                                                                        hasRecords
                                                                            ? 'Remove or reassign openings and applications first, or disable this property.'
                                                                            : 'Delete property'
                                                                    }
                                                                    className="h-8 w-8 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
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
                        )}
                    </>
                )}
            </div>

            {/* Create / Edit Job Opening Modal */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent
                    onOpenAutoFocus={(e) => e.preventDefault()}
                    className="max-w-lg rounded-2xl"
                >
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
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label htmlFor="req-title">
                                    Position Title{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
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
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label>
                                    Properties / Locations{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </Label>
                                <PropertyMultiSelect
                                    properties={properties}
                                    selectedIds={form.data.property_ids}
                                    onChange={(nextIds) =>
                                        form.setData('property_ids', nextIds)
                                    }
                                    placeholder="Search & select one or more properties..."
                                />
                                <p className="text-[11px] text-slate-500">
                                    Select one or more properties for roles that
                                    cover multiple locations (e.g., managers
                                    working across properties).
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="req-dept">
                                    Department{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </Label>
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
                                <Label htmlFor="req-type">
                                    Type{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </Label>
                                <select
                                    id="req-type"
                                    required
                                    value={form.data.employment_type}
                                    onChange={(e) =>
                                        form.setData(
                                            'employment_type',
                                            e.target.value,
                                        )
                                    }
                                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                                >
                                    <option value="">
                                        -- Select employment type --
                                    </option>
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

            {/* Add / Edit Property Modal (with optional Property Image) */}
            <Dialog
                open={propertyModalOpen}
                onOpenChange={(open) => {
                    if (!open && !savingProperty) {
                        resetPropertyForm();
                    }
                    setPropertyModalOpen(open);
                }}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-sky-600" />
                            {editingProperty ? 'Edit Property' : 'Add Property'}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            {editingProperty
                                ? 'Update property location details or upload a new property photo.'
                                : 'Create a new property location for job requisitions and employee assignments. If no image is uploaded, the default property photo is used.'}
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSaveProperty}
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
                                        {propertyImageFile ||
                                        propertyImagePreview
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
                            <Label htmlFor="prop-name">
                                Property Name{' '}
                                <span
                                    className="text-rose-500"
                                    aria-hidden="true"
                                >
                                    *
                                </span>
                            </Label>
                            <Input
                                id="prop-name"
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
                        <div className="grid grid-cols-6 gap-3">
                            <div className="col-span-3 space-y-1">
                                <Label htmlFor="prop-city">
                                    City{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </Label>
                                <Input
                                    id="prop-city"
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
                            <div className="col-span-1 space-y-1">
                                <Label htmlFor="prop-state">
                                    State{' '}
                                    <span
                                        className="text-rose-500"
                                        aria-hidden="true"
                                    >
                                        *
                                    </span>
                                </Label>
                                <Input
                                    id="prop-state"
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
                            <div className="col-span-2 space-y-1">
                                <Label htmlFor="prop-zip">ZIP Code</Label>
                                <Input
                                    id="prop-zip"
                                    value={propertyForm.zip_code}
                                    onChange={(e) =>
                                        setPropertyForm({
                                            ...propertyForm,
                                            zip_code: e.target.value,
                                        })
                                    }
                                    placeholder="90028"
                                    maxLength={20}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="prop-address">
                                Street Address (Optional)
                            </Label>
                            <Input
                                id="prop-address"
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
                                onClick={() => {
                                    resetPropertyForm();
                                    setPropertyModalOpen(false);
                                }}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={savingProperty}>
                                {savingProperty
                                    ? editingProperty
                                        ? 'Saving...'
                                        : 'Adding...'
                                    : editingProperty
                                      ? 'Save Changes'
                                      : 'Add Property'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Property Confirmation Modal */}
            <Dialog
                open={deletePropertyTarget !== null}
                onOpenChange={(open) => {
                    if (!open && !deletingProperty) {
                        setDeletePropertyTarget(null);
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
                        <DialogTitle>Delete Property?</DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed">
                            Are you sure you want to permanently delete{' '}
                            <strong className="text-slate-900">
                                {deletePropertyTarget?.name}
                                {deletePropertyTarget?.code
                                    ? ` (${deletePropertyTarget.code})`
                                    : ''}
                            </strong>
                            ? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="mt-2 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={deletingProperty}
                            onClick={() => setDeletePropertyTarget(null)}
                            className="rounded-xl text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            disabled={deletingProperty}
                            onClick={confirmDeleteProperty}
                            className="rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                            <Trash2
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            {deletingProperty
                                ? 'Deleting...'
                                : 'Delete Property'}
                        </Button>
                    </div>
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

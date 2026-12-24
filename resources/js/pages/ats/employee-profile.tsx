import { Head, Link, router } from '@inertiajs/react';
import { getLocalDateInputValue } from '@/lib/date';
import {
    ArrowRight,
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    Download,
    Edit3,
    Eye,
    FileText,
    GraduationCap,
    Lock,
    MapPin,
    MessageSquare,
    MoreHorizontal,
    Pencil,
    Plus,
    Star,
    Upload,
    User,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AtsHeroBanner } from '@/layouts/ats-layout';

interface EmployeeOption {
    ulid: string;
    employee_code: string;
    name: string;
    position: string;
    property_name: string;
}

interface PropertyOption {
    id: number;
    name: string;
    code: string;
    city: string | null;
    state: string | null;
}

interface EmployeeDocument {
    ulid: string;
    document_type: string;
    original_name: string;
    status: string;
    file_ext: string;
    uploaded_at: string;
    view_url: string;
    download_url: string;
}

interface EmployeeDetail {
    ulid: string;
    employee_code: string;
    name: string;
    email: string;
    phone: string;
    avatar_url: string | null;
    position: string;
    department: string;
    reports_to: string;
    work_location: string;
    employment_type: string;
    employment_status: string;
    hire_date: string;
    hire_date_iso: string;
    pay_rate: string;
    hr_notes: string;
    property_id: number | null;
    property: {
        id: number | null;
        name: string;
        code: string;
        city: string;
        state: string;
        address: string;
        image_url: string;
        assigned_since: string;
    };
    offer_document_url: string | null;
    documents: EmployeeDocument[];
    trainings: Array<{
        ulid: string;
        title: string;
        category: string;
        status: string;
        due_date: string | null;
        completed_at: string | null;
        notes: string | null;
    }>;
    time_off_summary: {
        pto_available: number;
        sick_available: number;
        holiday_taken: number;
    };
    time_off_requests: Array<{
        ulid: string;
        leave_type: string;
        start_date: string;
        end_date: string;
        hours: number;
        status: string;
        reason: string | null;
        reviewer: string | null;
    }>;
    attendances: Array<{
        ulid: string;
        work_date: string;
        clock_in: string;
        clock_out: string;
        hours_worked: number;
        status: string;
        notes: string | null;
    }>;
    performance_reviews: Array<{
        ulid: string;
        review_period: string;
        rating: number;
        status: string;
        summary: string;
        goals: string | null;
        reviewer: string;
        reviewed_at: string;
    }>;
    activities: Array<{
        id: number;
        action: string;
        actor: string;
        time: string;
        time_ago: string;
    }>;
}

interface Props {
    employees: EmployeeOption[];
    employee: EmployeeDetail | null;
    properties: PropertyOption[];
}

type ProfileTab =
    | 'overview'
    | 'documents'
    | 'assignment'
    | 'training'
    | 'performance'
    | 'time_off'
    | 'activity';

const TABS: Array<{ id: ProfileTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Employment Documents' },
    { id: 'assignment', label: 'Property Assignment' },
    { id: 'training', label: 'Training' },
    { id: 'performance', label: 'Performance' },
    { id: 'time_off', label: 'Time Off' },
    { id: 'activity', label: 'Activity' },
];

export default function EmployeeProfile({
    employees,
    employee,
    properties,
}: Props) {
    const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
    const [previewDoc, setPreviewDoc] = useState<EmployeeDocument | null>(null);

    // Modals
    const [editOpen, setEditOpen] = useState(false);
    const [messageOpen, setMessageOpen] = useState(false);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [timeOffOpen, setTimeOffOpen] = useState(false);
    const [trainingOpen, setTrainingOpen] = useState(false);
    const [noteOpen, setNoteOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Edit Profile state
    const [editForm, setEditForm] = useState({
        position_applied_for: employee?.position ?? '',
        department: employee?.department ?? 'Operations',
        reports_to: employee?.reports_to ?? 'Regional Property Manager',
        work_location: employee?.work_location ?? '',
        property_id: employee?.property_id ? String(employee.property_id) : '',
        hired_at: employee?.hire_date_iso ?? '',
        hr_notes: employee?.hr_notes ?? '',
    });

    // Message state
    const [msgSubject, setMsgSubject] = useState('');
    const [msgBody, setMsgBody] = useState('');

    // Upload Document state
    const [docType, setDocType] = useState('Employment Agreement');
    const [docFile, setDocFile] = useState<File | null>(null);

    // Time Off state
    const [toForm, setToForm] = useState({
        leave_type: 'pto',
        start_date: getLocalDateInputValue(),
        end_date: getLocalDateInputValue(),
        hours: '8',
        reason: '',
    });

    // Training state
    const [trForm, setTrForm] = useState({
        title: '',
        category: 'Compliance',
        status: 'not_started',
        due_date: '',
        notes: '',
    });

    // Note state
    const [noteText, setNoteText] = useState(employee?.hr_notes ?? '');

    if (!employee) {
        return (
            <div>
                <Head title="Employee Profiles" />
                <AtsHeroBanner
                    badge="Employee Management"
                    title="Employee Management"
                    subtitle="Manage employee profiles, assignments, compliance, performance, and operational records."
                />
                <div className="mx-auto max-w-[1560px] px-5 py-12 text-center">
                    <div className="ats-surface mx-auto max-w-md p-8">
                        <User className="mx-auto h-10 w-10 text-slate-300" />
                        <h2 className="mt-3 text-base font-bold text-slate-900">
                            No Active Employees Yet
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Activate a candidate from Employee Onboarding to
                            view and manage their complete employee profile
                            here.
                        </p>
                        <Button asChild className="mt-4 rounded-xl text-xs">
                            <Link href="/onboarding">
                                Go to Employee Onboarding
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const initials = employee.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.patch(
            `/employees/${employee.ulid}/profile`,
            {
                ...editForm,
                property_id: editForm.property_id
                    ? Number(editForm.property_id)
                    : null,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Employee profile updated.');
                    setEditOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleSaveNote = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.patch(
            `/employees/${employee.ulid}/profile`,
            {
                position_applied_for: employee.position,
                hr_notes: noteText,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('HR note saved to employee file.');
                    setNoteOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            `/employees/${employee.ulid}/message`,
            { subject: msgSubject, message: msgBody },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success(`Message sent to ${employee.name}'s portal.`);
                    setMsgSubject('');
                    setMsgBody('');
                    setMessageOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleUploadDocument = (e: React.FormEvent) => {
        e.preventDefault();
        if (!docFile) {
            return;
        }
        setSubmitting(true);
        const formData = new FormData();
        formData.append('document_type', docType);
        formData.append('document', docFile);
        router.post(`/employees/${employee.ulid}/documents`, formData, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success(`${docType} uploaded to employee file.`);
                setDocFile(null);
                setUploadOpen(false);
            },
            onError: () =>
                toast.error(
                    'Upload failed. Ensure file is PDF/DOC/JPG/PNG under 10 MB.',
                ),
            onFinish: () => setSubmitting(false),
        });
    };

    const handleAssignTraining = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/employees/trainings',
            {
                application_ulid: employee.ulid,
                ...trForm,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Training assigned.');
                    setTrForm({
                        title: '',
                        category: 'Compliance',
                        status: 'not_started',
                        due_date: '',
                        notes: '',
                    });
                    setTrainingOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleRequestTimeOff = (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        router.post(
            '/employees/time-off',
            {
                application_ulid: employee.ulid,
                ...toForm,
                hours: Number(toForm.hours),
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Time off request submitted.');
                    setTimeOffOpen(false);
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const updateTrainingStatus = (ulid: string, status: string) => {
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

    const reviewTimeOff = (ulid: string, status: 'approved' | 'denied') => {
        router.patch(
            `/employees/time-off/${ulid}`,
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => toast.success(`Time off request ${status}.`),
            },
        );
    };

    return (
        <div>
            <Head title={`${employee.name} · Employee Profile`} />

            <AtsHeroBanner
                badge="Employee Management"
                title="Employee Management"
                subtitle="Manage employee profiles, assignments, compliance, performance, and operational records."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Breadcrumb & Employee Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Link
                            href="/employees"
                            className="hover:text-slate-900"
                        >
                            Employees
                        </Link>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-slate-900">Employee Profile</span>
                    </div>

                    {employees.length > 1 && (
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-slate-500">
                                Switch Employee:
                            </span>
                            <select
                                value={employee.ulid}
                                onChange={(e) =>
                                    router.get(
                                        `/employees/profiles/${e.target.value}`,
                                    )
                                }
                                className="h-8 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 shadow-xs"
                            >
                                {employees.map((opt) => (
                                    <option key={opt.ulid} value={opt.ulid}>
                                        {opt.name} ({opt.employee_code})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Employee Profile Header Card (matching reference) */}
                <section className="ats-surface p-5 sm:p-6">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            {employee.avatar_url ? (
                                <img
                                    src={employee.avatar_url}
                                    alt={employee.name}
                                    className="h-20 w-20 shrink-0 rounded-2xl object-cover ring-2 ring-slate-200/80"
                                />
                            ) : (
                                <div
                                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold text-white shadow-sm"
                                    style={{
                                        background:
                                            'linear-gradient(135deg, var(--ats-accent, #0F766E), color-mix(in srgb, var(--ats-accent, #0F766E) 65%, #020617))',
                                    }}
                                >
                                    {initials}
                                </div>
                            )}

                            <div className="min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                        {employee.name}
                                    </h2>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        {employee.employment_status}
                                    </span>
                                </div>

                                <p className="font-mono text-xs font-medium text-slate-500">
                                    Employee ID: {employee.employee_code}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-600">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                                        {employee.position}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                        {employee.property.name}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                                        {employee.department}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                    <span className="inline-flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-slate-400" />
                                        Manager:{' '}
                                        <strong className="text-slate-700">
                                            {employee.reports_to}
                                        </strong>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                        Hire Date:{' '}
                                        <strong className="text-slate-700">
                                            {employee.hire_date}
                                        </strong>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setEditOpen(true)}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #0F766E)',
                                }}
                                className="h-9 rounded-xl px-4 text-xs font-bold text-white hover:brightness-110"
                            >
                                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                                Edit Profile
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setMessageOpen(true)}
                                className="h-9 rounded-xl px-4 text-xs font-semibold"
                            >
                                <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
                                Message
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="outline"
                                        className="h-9 w-9 rounded-xl"
                                        aria-label="More employee actions"
                                    >
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-48"
                                >
                                    {employee.offer_document_url && (
                                        <DropdownMenuItem asChild>
                                            <a
                                                href={
                                                    employee.offer_document_url
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <FileText className="mr-2 h-3.5 w-3.5" />
                                                View Signed Offer PDF
                                            </a>
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={`/interviews/${employee.ulid}`}
                                        >
                                            <Eye className="mr-2 h-3.5 w-3.5" />
                                            Applicant History
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/offboarding">
                                            <Lock className="mr-2 h-3.5 w-3.5 text-rose-600" />
                                            Offboarding &amp; Archive
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    {/* 7-Tab Navigation Bar */}
                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                        {TABS.map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    style={
                                        isActive
                                            ? {
                                                  backgroundColor:
                                                      'var(--ats-accent, #0F766E)',
                                              }
                                            : undefined
                                    }
                                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                                        isActive
                                            ? 'text-white shadow-xs'
                                            : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* TAB 1: OVERVIEW (3-Column Executive Bento) */}
                {activeTab === 'overview' && (
                    <div className="grid gap-5 lg:grid-cols-12">
                        {/* Left: Employee Details */}
                        <section className="ats-surface p-5 lg:col-span-4">
                            <div className="mb-4 flex items-center gap-2">
                                <User className="h-4 w-4 text-slate-500" />
                                <h3 className="text-sm font-bold text-slate-900">
                                    Employee Details
                                </h3>
                            </div>
                            <dl className="divide-y divide-slate-100 text-xs">
                                {[
                                    ['Full Name', employee.name],
                                    ['Employee ID', employee.employee_code],
                                    ['Job Title', employee.position],
                                    ['Department', employee.department],
                                    [
                                        'Property Assignment',
                                        employee.property.name,
                                    ],
                                    ['Reports To', employee.reports_to],
                                    [
                                        'Employment Status',
                                        employee.employment_status,
                                    ],
                                    ['Hire Date', employee.hire_date],
                                    [
                                        'Employment Type',
                                        employee.employment_type,
                                    ],
                                    ['Work Location', employee.work_location],
                                    ['Compensation', employee.pay_rate],
                                ].map(([label, val]) => (
                                    <div
                                        key={label}
                                        className="flex items-center justify-between gap-3 py-2.5"
                                    >
                                        <dt className="font-medium text-slate-500">
                                            {label}
                                        </dt>
                                        <dd className="text-right font-semibold text-slate-900">
                                            {label === 'Employment Status' ? (
                                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                                                    {val}
                                                </span>
                                            ) : (
                                                val
                                            )}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </section>

                        {/* Center: Quick Actions + Property Assignment */}
                        <div className="space-y-5 lg:col-span-4">
                            <section className="ats-surface p-5">
                                <div className="mb-3.5 flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-emerald-600" />
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Quick Actions
                                    </h3>
                                </div>
                                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                                    <button
                                        type="button"
                                        onClick={() => setUploadOpen(true)}
                                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3.5 text-center text-[11px] font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                    >
                                        <Upload className="h-4 w-4 text-emerald-700" />
                                        <span>Upload Document</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTimeOffOpen(true)}
                                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3.5 text-center text-[11px] font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                    >
                                        <Calendar className="h-4 w-4 text-sky-600" />
                                        <span>Request Time Off</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTrainingOpen(true)}
                                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3.5 text-center text-[11px] font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                    >
                                        <GraduationCap className="h-4 w-4 text-amber-600" />
                                        <span>Assign Training</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNoteText(employee.hr_notes);
                                            setNoteOpen(true);
                                        }}
                                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-3.5 text-center text-[11px] font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                                    >
                                        <Edit3 className="h-4 w-4 text-violet-600" />
                                        <span>Add Note</span>
                                    </button>
                                </div>
                            </section>

                            <section className="ats-surface p-5">
                                <div className="mb-3.5 flex items-center gap-2">
                                    <Building2 className="h-4 w-4 text-slate-500" />
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Property Assignment
                                    </h3>
                                </div>
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <img
                                        src={
                                            employee.property.image_url ||
                                            '/images/ats/property-palm-terrace.jpg'
                                        }
                                        alt={employee.property.name}
                                        className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32"
                                    />
                                    <div className="min-w-0 flex-1 space-y-1 text-xs">
                                        <p className="text-sm font-extrabold text-slate-900">
                                            {employee.property.name}
                                        </p>
                                        <p className="inline-flex items-center gap-1 text-slate-500">
                                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                                            {employee.property.city},{' '}
                                            {employee.property.state}
                                        </p>
                                        <p className="text-slate-600">
                                            {employee.department}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            Assigned Since:{' '}
                                            <strong className="text-slate-700">
                                                {
                                                    employee.property
                                                        .assigned_since
                                                }
                                            </strong>
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setActiveTab('assignment')
                                            }
                                            className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50"
                                        >
                                            View Assignment Details
                                            <ArrowRight className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>
                            </section>

                            {employee.hr_notes && (
                                <section className="ats-surface p-4">
                                    <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                        HR Confidential Notes
                                    </p>
                                    <p className="mt-1.5 text-xs leading-relaxed whitespace-pre-wrap text-slate-700">
                                        {employee.hr_notes}
                                    </p>
                                </section>
                            )}
                        </div>

                        {/* Right: Training & Compliance + Time Off Summary */}
                        <div className="space-y-5 lg:col-span-4">
                            <section className="ats-surface p-5">
                                <div className="mb-3 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <GraduationCap className="h-4 w-4 text-slate-500" />
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Training &amp; Compliance
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setTrainingOpen(true)}
                                        className="text-[11px] font-bold text-sky-600 hover:underline"
                                    >
                                        + Assign
                                    </button>
                                </div>
                                {employee.trainings.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-slate-400">
                                        No training modules assigned yet.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-slate-100 text-xs">
                                        {employee.trainings
                                            .slice(0, 5)
                                            .map((tr) => (
                                                <div
                                                    key={tr.ulid}
                                                    className="flex items-center justify-between gap-2 py-2.5"
                                                >
                                                    <span className="truncate font-semibold text-slate-800">
                                                        {tr.title}
                                                    </span>
                                                    <span
                                                        className={`inline-flex shrink-0 items-center gap-1 font-bold ${
                                                            tr.status ===
                                                            'completed'
                                                                ? 'text-emerald-700'
                                                                : tr.status ===
                                                                    'in_progress'
                                                                  ? 'text-amber-600'
                                                                  : 'text-slate-500'
                                                        }`}
                                                    >
                                                        {tr.status ===
                                                        'completed' ? (
                                                            <>
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                Completed
                                                            </>
                                                        ) : tr.status ===
                                                          'in_progress' ? (
                                                            <>
                                                                <Clock className="h-3.5 w-3.5" />
                                                                In Progress
                                                            </>
                                                        ) : tr.due_date ? (
                                                            `Due ${tr.due_date}`
                                                        ) : (
                                                            'Not Started'
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                    </div>
                                )}
                            </section>

                            <section className="ats-surface p-5">
                                <div className="mb-3.5 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-slate-500" />
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Time Off Summary (YTD)
                                        </h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('time_off')}
                                        className="text-[11px] font-bold text-sky-600 hover:underline"
                                    >
                                        View All
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 divide-x divide-slate-100 text-center">
                                    <div className="px-2">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            PTO
                                        </p>
                                        <p className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                                            {employee.time_off_summary.pto_available.toFixed(
                                                1,
                                            )}{' '}
                                            <span className="text-xs font-semibold text-slate-500">
                                                hrs
                                            </span>
                                        </p>
                                        <p className="text-[10px] text-slate-400">
                                            Available
                                        </p>
                                    </div>
                                    <div className="px-2">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Sick
                                        </p>
                                        <p className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                                            {employee.time_off_summary.sick_available.toFixed(
                                                1,
                                            )}{' '}
                                            <span className="text-xs font-semibold text-slate-500">
                                                hrs
                                            </span>
                                        </p>
                                        <p className="text-[10px] text-slate-400">
                                            Available
                                        </p>
                                    </div>
                                    <div className="px-2">
                                        <p className="text-[11px] font-semibold text-slate-500">
                                            Holiday
                                        </p>
                                        <p className="mt-1 font-mono text-lg font-extrabold text-slate-900">
                                            {employee.time_off_summary.holiday_taken.toFixed(
                                                1,
                                            )}{' '}
                                            <span className="text-xs font-semibold text-slate-500">
                                                hrs
                                            </span>
                                        </p>
                                        <p className="text-[10px] text-slate-400">
                                            Taken
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                )}

                {/* TAB 2: EMPLOYMENT DOCUMENTS */}
                {activeTab === 'documents' && (
                    <section className="ats-surface p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Employment Documents (
                                    {employee.documents.length})
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Encrypted onboarding &amp; HR compliance
                                    files for {employee.name}.
                                </p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setUploadOpen(true)}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #0F766E)',
                                }}
                                className="h-9 rounded-xl text-xs font-bold text-white"
                            >
                                <Upload className="mr-1.5 h-3.5 w-3.5" />
                                Upload Document
                            </Button>
                        </div>
                        {employee.documents.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No documents in this employee&apos;s vault yet.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                                {employee.documents.map((doc) => (
                                    <div
                                        key={doc.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900">
                                                {doc.document_type}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {doc.original_name} ·{' '}
                                                {doc.uploaded_at}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                    doc.status === 'verified'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-amber-50 text-amber-800'
                                                }`}
                                            >
                                                {doc.status}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPreviewDoc(doc)
                                                }
                                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Eye className="h-3 w-3 text-sky-600" />
                                                View
                                            </button>
                                            <a
                                                href={doc.download_url}
                                                className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                <Download className="h-3 w-3" />
                                                Download
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 3: PROPERTY ASSIGNMENT */}
                {activeTab === 'assignment' && (
                    <section className="ats-surface p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Property Assignment Details
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Current property placement, reporting
                                    structure, and work location.
                                </p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setEditOpen(true)}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #0F766E)',
                                }}
                                className="h-9 rounded-xl text-xs font-bold text-white"
                            >
                                Reassign Property
                            </Button>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <img
                                src={
                                    employee.property.image_url ||
                                    '/images/ats/property-palm-terrace.jpg'
                                }
                                alt={employee.property.name}
                                className="h-56 w-full rounded-2xl object-cover"
                            />
                            <dl className="divide-y divide-slate-100 text-xs">
                                {[
                                    ['Property Name', employee.property.name],
                                    ['Property Code', employee.property.code],
                                    [
                                        'Location',
                                        `${employee.property.city}, ${employee.property.state}`,
                                    ],
                                    ['Department', employee.department],
                                    ['Reports To', employee.reports_to],
                                    ['Work Location', employee.work_location],
                                    [
                                        'Assigned Since',
                                        employee.property.assigned_since,
                                    ],
                                ].map(([k, v]) => (
                                    <div
                                        key={k}
                                        className="flex justify-between py-2.5"
                                    >
                                        <dt className="text-slate-500">{k}</dt>
                                        <dd className="font-bold text-slate-900">
                                            {v}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </section>
                )}

                {/* TAB 4: TRAINING */}
                {activeTab === 'training' && (
                    <section className="ats-surface p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-base font-bold text-slate-900">
                                Training &amp; Compliance (
                                {employee.trainings.length})
                            </h3>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setTrainingOpen(true)}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #0F766E)',
                                }}
                                className="h-9 rounded-xl text-xs font-bold text-white"
                            >
                                <Plus className="mr-1.5 h-3.5 w-3.5" />
                                Assign Training
                            </Button>
                        </div>
                        {employee.trainings.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No training assigned yet.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-xs">
                                {employee.trainings.map((tr) => (
                                    <div
                                        key={tr.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                {tr.title}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {tr.category}
                                                {tr.due_date
                                                    ? ` · Due ${tr.due_date}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            {tr.status !== 'in_progress' &&
                                                tr.status !== 'completed' && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            updateTrainingStatus(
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
                                                        updateTrainingStatus(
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
                )}

                {/* TAB 5: PERFORMANCE */}
                {activeTab === 'performance' && (
                    <section className="ats-surface p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">
                                Performance Reviews (
                                {employee.performance_reviews.length})
                            </h3>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="h-8 rounded-xl text-xs"
                            >
                                <Link href="/employees/performance">
                                    Manage All Reviews
                                </Link>
                            </Button>
                        </div>
                        {employee.performance_reviews.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No performance reviews recorded for{' '}
                                {employee.name} yet.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {employee.performance_reviews.map((rev) => (
                                    <div
                                        key={rev.ulid}
                                        className="rounded-xl border border-slate-200 bg-white p-4 text-xs"
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <p className="font-bold text-slate-900">
                                                {rev.review_period} · Reviewed
                                                by {rev.reviewer}
                                            </p>
                                            <div className="flex items-center gap-0.5 text-amber-500">
                                                {Array.from({ length: 5 }).map(
                                                    (_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-200'}`}
                                                        />
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                        <p className="mt-2 text-slate-700">
                                            {rev.summary}
                                        </p>
                                        {rev.goals && (
                                            <p className="mt-1.5 text-[11px] text-slate-500">
                                                <strong>Goals:</strong>{' '}
                                                {rev.goals}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 6: TIME OFF */}
                {activeTab === 'time_off' && (
                    <section className="ats-surface p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-base font-bold text-slate-900">
                                Time Off Requests (
                                {employee.time_off_requests.length})
                            </h3>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setTimeOffOpen(true)}
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #0F766E)',
                                }}
                                className="h-9 rounded-xl text-xs font-bold text-white"
                            >
                                <Plus className="mr-1.5 h-3.5 w-3.5" />
                                Request Time Off
                            </Button>
                        </div>
                        {employee.time_off_requests.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No time off requests on file.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-xs">
                                {employee.time_off_requests.map((req) => (
                                    <div
                                        key={req.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900 uppercase">
                                                {req.leave_type} · {req.hours}{' '}
                                                hrs
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                {req.start_date} –{' '}
                                                {req.end_date}
                                                {req.reason
                                                    ? ` · ${req.reason}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {req.status === 'pending' ? (
                                                <>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() =>
                                                            reviewTimeOff(
                                                                req.ulid,
                                                                'approved',
                                                            )
                                                        }
                                                        className="h-7 rounded-lg bg-emerald-600 text-[11px] text-white hover:bg-emerald-700"
                                                    >
                                                        Approve
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            reviewTimeOff(
                                                                req.ulid,
                                                                'denied',
                                                            )
                                                        }
                                                        className="h-7 rounded-lg text-[11px] text-rose-700"
                                                    >
                                                        Deny
                                                    </Button>
                                                </>
                                            ) : (
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                        req.status ===
                                                        'approved'
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-rose-50 text-rose-700'
                                                    }`}
                                                >
                                                    {req.status}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 7: ACTIVITY */}
                {activeTab === 'activity' && (
                    <section className="ats-surface p-5">
                        <h3 className="mb-4 text-base font-bold text-slate-900">
                            Audit &amp; Activity Log (
                            {employee.activities.length})
                        </h3>
                        {employee.activities.length === 0 ? (
                            <p className="py-12 text-center text-xs text-slate-400">
                                No activity events recorded yet.
                            </p>
                        ) : (
                            <div className="divide-y divide-slate-100 text-xs">
                                {employee.activities.map((ev) => (
                                    <div
                                        key={ev.id}
                                        className="flex items-center justify-between gap-3 py-2.5"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-900 capitalize">
                                                {ev.action}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                By {ev.actor}
                                            </p>
                                        </div>
                                        <span className="font-mono text-[11px] text-slate-400">
                                            {ev.time}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {/* Bottom HR Confidential Notice Bar (matching reference) */}
                <div className="flex items-center gap-2.5 rounded-2xl border border-teal-200/80 bg-teal-50/70 px-4 py-3 text-xs text-teal-900">
                    <Lock
                        className="h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                    />
                    <p>
                        <strong>HR Notice:</strong> This employee file contains
                        sensitive and confidential records (e.g., I-9, SSN,
                        payroll, benefits, and personal information) and is
                        restricted to authorized HR users only.
                    </p>
                </div>
            </div>

            {/* Edit Profile Modal */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Edit Employee Profile</DialogTitle>
                        <DialogDescription className="text-xs">
                            Update role, department, property assignment, and
                            manager for {employee.name}.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSaveProfile}
                        className="space-y-3 text-xs"
                    >
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label>Job Title</Label>
                                <Input
                                    value={editForm.position_applied_for}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            position_applied_for:
                                                e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Department</Label>
                                <Input
                                    value={editForm.department}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            department: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Property Assignment</Label>
                                <select
                                    value={editForm.property_id}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            property_id: e.target.value,
                                        })
                                    }
                                    className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
                                >
                                    <option value="">
                                        Corporate / Unassigned
                                    </option>
                                    {properties.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Reports To</Label>
                                <Input
                                    value={editForm.reports_to}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            reports_to: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Work Location</Label>
                                <Input
                                    value={editForm.work_location}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            work_location: e.target.value,
                                        })
                                    }
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Hire Date</Label>
                                <Input
                                    type="date"
                                    value={editForm.hired_at}
                                    onChange={(e) =>
                                        setEditForm({
                                            ...editForm,
                                            hired_at: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Message Modal */}
            <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Message {employee.name}</DialogTitle>
                        <DialogDescription className="text-xs">
                            Sends a real-time notification directly to the
                            employee&apos;s portal.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleSendMessage}
                        className="space-y-3 text-xs"
                    >
                        <div className="space-y-1">
                            <Label>Subject</Label>
                            <Input
                                value={msgSubject}
                                onChange={(e) => setMsgSubject(e.target.value)}
                                placeholder="e.g., Schedule Update or Benefits Reminder"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>Message</Label>
                            <textarea
                                value={msgBody}
                                onChange={(e) => setMsgBody(e.target.value)}
                                rows={4}
                                required
                                className="w-full rounded-lg border border-slate-200 p-2.5 text-xs"
                                placeholder="Write your message..."
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setMessageOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                {submitting ? 'Sending...' : 'Send Message'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Upload Document Modal */}
            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Upload Employment Document</DialogTitle>
                        <DialogDescription className="text-xs">
                            Adds a verified HR file directly to {employee.name}
                            &apos;s encrypted vault.
                        </DialogDescription>
                    </DialogHeader>
                    <form
                        onSubmit={handleUploadDocument}
                        className="space-y-3 text-xs"
                    >
                        <div className="space-y-1">
                            <Label>Document Type</Label>
                            <Input
                                value={docType}
                                onChange={(e) => setDocType(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>File (PDF, DOC, JPG, PNG)</Label>
                            <Input
                                type="file"
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                onChange={(e) =>
                                    setDocFile(e.target.files?.[0] ?? null)
                                }
                                required
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setUploadOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting || !docFile}
                            >
                                {submitting
                                    ? 'Uploading...'
                                    : 'Upload Document'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Assign Training Modal */}
            <Dialog open={trainingOpen} onOpenChange={setTrainingOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Assign Training Module</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={handleAssignTraining}
                        className="space-y-3 text-xs"
                    >
                        <div className="space-y-1">
                            <Label>Training Title</Label>
                            <Input
                                value={trForm.title}
                                onChange={(e) =>
                                    setTrForm({
                                        ...trForm,
                                        title: e.target.value,
                                    })
                                }
                                placeholder="e.g., Leasing & Fair Housing"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Category</Label>
                                <Input
                                    value={trForm.category}
                                    onChange={(e) =>
                                        setTrForm({
                                            ...trForm,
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
                                    value={trForm.due_date}
                                    onChange={(e) =>
                                        setTrForm({
                                            ...trForm,
                                            due_date: e.target.value,
                                        })
                                    }
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setTrainingOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Assign Training
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Request Time Off Modal */}
            <Dialog open={timeOffOpen} onOpenChange={setTimeOffOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Log / Request Time Off</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={handleRequestTimeOff}
                        className="space-y-3 text-xs"
                    >
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <Label>Leave Type</Label>
                                <select
                                    value={toForm.leave_type}
                                    onChange={(e) =>
                                        setToForm({
                                            ...toForm,
                                            leave_type: e.target.value,
                                        })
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
                                <Label>Total Hours</Label>
                                <Input
                                    type="number"
                                    min="1"
                                    max="240"
                                    value={toForm.hours}
                                    onChange={(e) =>
                                        setToForm({
                                            ...toForm,
                                            hours: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Start Date</Label>
                                <Input
                                    type="date"
                                    value={toForm.start_date}
                                    onChange={(e) =>
                                        setToForm({
                                            ...toForm,
                                            start_date: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>End Date</Label>
                                <Input
                                    type="date"
                                    value={toForm.end_date}
                                    onChange={(e) =>
                                        setToForm({
                                            ...toForm,
                                            end_date: e.target.value,
                                        })
                                    }
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <Label>Reason / Notes</Label>
                            <Input
                                value={toForm.reason}
                                onChange={(e) =>
                                    setToForm({
                                        ...toForm,
                                        reason: e.target.value,
                                    })
                                }
                                placeholder="Optional notes..."
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setTimeOffOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Submit Request
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add HR Note Modal */}
            <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>HR Confidential Note</DialogTitle>
                    </DialogHeader>
                    <form
                        onSubmit={handleSaveNote}
                        className="space-y-3 text-xs"
                    >
                        <textarea
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            rows={5}
                            className="w-full rounded-lg border border-slate-200 p-2.5 text-xs"
                            placeholder="Record private HR notes for this employee..."
                        />
                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setNoteOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={submitting}>
                                Save Note
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Document Preview Modal */}
            <Dialog
                open={previewDoc !== null}
                onOpenChange={(o) => !o && setPreviewDoc(null)}
            >
                <DialogContent className="max-w-4xl rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>{previewDoc?.document_type}</DialogTitle>
                        <DialogDescription className="text-xs">
                            {previewDoc?.original_name}
                        </DialogDescription>
                    </DialogHeader>
                    {previewDoc && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                            {['jpg', 'jpeg', 'png', 'webp'].includes(
                                previewDoc.file_ext,
                            ) ? (
                                <img
                                    src={previewDoc.view_url}
                                    alt={previewDoc.original_name}
                                    className="mx-auto max-h-[70vh] w-auto object-contain"
                                />
                            ) : (
                                <iframe
                                    src={previewDoc.view_url}
                                    title={previewDoc.original_name}
                                    className="h-[70vh] w-full"
                                />
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

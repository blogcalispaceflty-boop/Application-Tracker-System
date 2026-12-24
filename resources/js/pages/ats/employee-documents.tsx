import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    Download,
    Eye,
    FileText,
    Search,
    Upload,
} from 'lucide-react';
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

interface DocRow {
    ulid: string;
    application_ulid: string;
    employee_code: string;
    employee_name: string;
    property_name: string;
    document_type: string;
    original_name: string;
    status: string;
    file_ext: string;
    uploaded_at: string;
    view_url: string;
    download_url: string;
}

interface Props {
    employees: EmployeeOption[];
    documents: DocRow[];
    stats: {
        total: number;
        verified: number;
        pending: number;
        rejected: number;
    };
}

export default function EmployeeDocuments({
    employees,
    documents,
    stats,
}: Props) {
    const [search, setSearch] = useState('');
    const [employeeFilter, setEmployeeFilter] = useState('all');
    const [previewDoc, setPreviewDoc] = useState<DocRow | null>(null);
    const [uploadOpen, setUploadOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [targetUlid, setTargetUlid] = useState(employees[0]?.ulid ?? '');
    const [docType, setDocType] = useState('Employment Agreement');
    const [docFile, setDocFile] = useState<File | null>(null);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return documents.filter((d) => {
            if (
                employeeFilter !== 'all' &&
                d.application_ulid !== employeeFilter
            ) {
                return false;
            }
            if (!term) {
                return true;
            }
            return (
                d.employee_name.toLowerCase().includes(term) ||
                d.document_type.toLowerCase().includes(term) ||
                d.original_name.toLowerCase().includes(term)
            );
        });
    }, [documents, search, employeeFilter]);

    const handleUpload = (e: React.FormEvent) => {
        e.preventDefault();
        if (!docFile || !targetUlid) {
            return;
        }
        setSubmitting(true);
        const fd = new FormData();
        fd.append('document_type', docType);
        fd.append('document', docFile);
        router.post(`/employees/${targetUlid}/documents`, fd, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success('Document uploaded to employee vault.');
                setDocFile(null);
                setUploadOpen(false);
            },
            onError: () =>
                toast.error(
                    'Upload failed. Ensure PDF/DOC/JPG/PNG under 10 MB.',
                ),
            onFinish: () => setSubmitting(false),
        });
    };

    const updateStatus = (ulid: string, status: 'verified' | 'rejected') => {
        router.patch(
            `/documents/${ulid}/status`,
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(
                        status === 'verified'
                            ? 'Document verified.'
                            : 'Re-upload requested.',
                    ),
            },
        );
    };

    return (
        <div>
            <Head title="Employee Documents" />
            <AtsHeroBanner
                badge="Employee Management · Vault"
                title="Employee Documents"
                subtitle="Central encrypted repository of I-9 forms, photo IDs, employment agreements, and compliance records across all active employees."
                actions={
                    <GlassButton
                        type="button"
                        size="sm"
                        tint={0.3}
                        icon={<Upload />}
                        iconPosition="start"
                        onClick={() => setUploadOpen(true)}
                        disabled={employees.length === 0}
                        className="text-white"
                    >
                        Upload Document
                    </GlassButton>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: 'Total Employee Files',
                            value: stats.total,
                            icon: FileText,
                        },
                        {
                            label: 'Verified by HR',
                            value: stats.verified,
                            icon: CheckCircle2,
                        },
                        {
                            label: 'Pending Review',
                            value: stats.pending,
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
                            Encrypted Employee Document Vault ({filtered.length}
                            )
                        </h2>
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={employeeFilter}
                                onChange={(e) =>
                                    setEmployeeFilter(e.target.value)
                                }
                                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                            >
                                <option value="all">All Employees</option>
                                {employees.map((e) => (
                                    <option key={e.ulid} value={e.ulid}>
                                        {e.name}
                                    </option>
                                ))}
                            </select>
                            <div className="relative w-60">
                                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search document or employee..."
                                    className="h-9 rounded-xl pl-8 text-xs"
                                />
                            </div>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <p className="py-12 text-center text-xs text-slate-400">
                            No employee documents match your filter.
                        </p>
                    ) : (
                        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white text-xs">
                            {filtered.map((doc) => (
                                <div
                                    key={doc.ulid}
                                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                                >
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-900">
                                            {doc.document_type}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            <Link
                                                href={`/employees/profiles/${doc.application_ulid}`}
                                                className="font-semibold text-slate-700 hover:underline"
                                            >
                                                {doc.employee_name}
                                            </Link>{' '}
                                            · {doc.original_name} ·{' '}
                                            {doc.uploaded_at}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                doc.status === 'verified'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : doc.status === 'rejected'
                                                      ? 'bg-rose-50 text-rose-700'
                                                      : 'bg-amber-50 text-amber-800'
                                            }`}
                                        >
                                            {doc.status}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setPreviewDoc(doc)}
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
                                        {doc.status !== 'verified' && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    updateStatus(
                                                        doc.ulid,
                                                        'verified',
                                                    )
                                                }
                                                className="h-7 rounded-lg bg-emerald-600 text-[11px] text-white hover:bg-emerald-700"
                                            >
                                                Approve
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Upload Employee Document</DialogTitle>
                        <DialogDescription className="text-xs">
                            Upload a verified HR compliance document directly to
                            an employee&apos;s file.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleUpload} className="space-y-3 text-xs">
                        <div className="space-y-1">
                            <Label>Employee</Label>
                            <select
                                value={targetUlid}
                                onChange={(e) => setTargetUlid(e.target.value)}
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
                            <Label>Document Type</Label>
                            <Input
                                value={docType}
                                onChange={(e) => setDocType(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <Label>File</Label>
                            <Input
                                type="file"
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                onChange={(e) =>
                                    setDocFile(e.target.files?.[0] ?? null)
                                }
                                required
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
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
                                {submitting ? 'Uploading...' : 'Upload'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={previewDoc !== null}
                onOpenChange={(o) => !o && setPreviewDoc(null)}
            >
                <DialogContent className="max-w-4xl rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>{previewDoc?.document_type}</DialogTitle>
                        <DialogDescription className="text-xs">
                            {previewDoc?.employee_name} ·{' '}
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

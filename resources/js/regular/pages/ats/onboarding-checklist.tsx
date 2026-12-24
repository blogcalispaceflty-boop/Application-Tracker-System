import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Bell,
    Briefcase,
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Download,
    Eye,
    FileText,
    Lock,
    Mail,
    MapPin,
    Phone,
    Plus,
    Save,
    Send,
    UserCheck,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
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
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { stage as updateApplicationStage } from '@/routes/ats/applications';

interface CandidateDocumentItem {
    ulid: string;
    document_type: string;
    original_name: string;
    file_ext: string;
    status: string;
    uploaded_at: string;
    view_url: string;
    download_url: string;
}

interface CandidateListItem {
    ulid: string;
    name: string;
    position: string;
    stage_label: string;
}

interface CandidateDetail {
    ulid: string;
    name: string;
    initials: string;
    avatar_url: string | null;
    position: string;
    property_name: string;
    email: string;
    phone: string;
    stage: string;
    stage_label: string;
    start_date: string;
    offer_signed: boolean;
    offer_document_url: string | null;
    required_documents: string[];
    activation_blockers: string[];
    documents: CandidateDocumentItem[];
    activity_logs: Array<{ id: number; action: string; time: string }>;
}

interface Props {
    documentCatalog: string[];
    candidateList: CandidateListItem[];
    candidate: CandidateDetail | null;
}

type ChecklistTab =
    | 'Onboarding Checklist'
    | 'Encrypted Onboarding Documents'
    | 'Activity Log';

export default function OnboardingChecklist({
    documentCatalog,
    candidateList,
    candidate,
}: Props) {
    const [activeTab, setActiveTab] = useState<ChecklistTab>(
        'Onboarding Checklist',
    );
    const [selectedDocs, setSelectedDocs] = useState<string[]>(
        candidate?.required_documents ?? [],
    );
    const [catalog, setCatalog] = useState<string[]>(documentCatalog);
    const [customDocName, setCustomDocName] = useState('');
    const [savingDocs, setSavingDocs] = useState(false);
    const [sendingReminder, setSendingReminder] = useState(false);
    const [reminderNote, setReminderNote] = useState('');
    const [previewDoc, setPreviewDoc] = useState<CandidateDocumentItem | null>(
        null,
    );

    const savedDocsKey = JSON.stringify(candidate?.required_documents ?? []);
    const catalogKey = JSON.stringify(documentCatalog);

    useEffect(() => {
        setSelectedDocs(candidate?.required_documents ?? []);
        setCatalog(documentCatalog);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [candidate?.ulid, savedDocsKey, catalogKey]);

    // Auto-refresh uploaded documents, statuses & activity logs without wiping unsaved checkbox edits
    useEffect(() => {
        const timer = window.setInterval(() => {
            if (
                document.visibilityState === 'visible' &&
                !previewDoc &&
                !savingDocs &&
                !sendingReminder
            ) {
                router.reload({
                    only: candidate
                        ? ['candidate', 'candidateList', 'documentCatalog']
                        : ['candidateList'],
                });
            }
        }, 8000);
        return () => window.clearInterval(timer);
    }, [candidate?.ulid, previewDoc, savingDocs, sendingReminder]);

    if (!candidate) {
        return (
            <div>
                <Head title="Onboarding Checklist" />
                <AtsHeroBanner
                    badge="New Hire Readiness"
                    title="Onboarding Checklist"
                    subtitle="Select required compliance documents for each hire, send live reminders, and review uploaded files."
                />
                <div className="ats-enter mx-auto w-full max-w-[1560px] px-5 py-10 sm:px-6">
                    <div className="ats-surface px-6 py-16 text-center">
                        <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />
                        <h2 className="mt-3 text-base font-bold text-slate-900">
                            No candidates in Offer or Onboarding yet
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Once a candidate reaches the Offer or Onboarding
                            stage, you can configure their required documents
                            and verify their encrypted uploads here.
                        </p>
                        <div className="mt-5 flex justify-center gap-2">
                            <Button
                                asChild
                                size="sm"
                                className="rounded-xl bg-[#081726] text-white"
                            >
                                <Link href="/onboarding">
                                    Go to Onboarding Queue
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="rounded-xl"
                            >
                                <Link href="/interviews">
                                    Open Candidate Pipeline
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const toggleRequiredDoc = (docName: string) => {
        setSelectedDocs((prev) =>
            prev.includes(docName)
                ? prev.filter((d) => d !== docName)
                : [...prev, docName],
        );
    };

    const handleAddCustomDoc = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = customDocName.trim();
        if (!trimmed) {
            return;
        }
        if (!catalog.includes(trimmed)) {
            setCatalog((prev) => [...prev, trimmed]);
        }
        if (!selectedDocs.includes(trimmed)) {
            setSelectedDocs((prev) => [...prev, trimmed]);
        }
        setCustomDocName('');
    };

    const handleSaveRequiredDocs = () => {
        if (selectedDocs.length === 0) {
            toast.error('Select at least one required onboarding document.');
            return;
        }
        setSavingDocs(true);
        router.patch(
            `/applications/${candidate.ulid}/required-documents`,
            { required_documents: selectedDocs },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(
                        `Saved ${selectedDocs.length} required document(s) & synced to ${candidate.name}'s Candidate Portal.`,
                    ),
                onError: (errors) =>
                    toast.error(
                        Object.values(errors)[0] ??
                            'Could not update the checklist.',
                    ),
                onFinish: () => setSavingDocs(false),
            },
        );
    };

    const handleSendReminder = () => {
        setSendingReminder(true);
        router.post(
            `/applications/${candidate.ulid}/onboarding-reminder`,
            { message: reminderNote },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success(
                        `Live document reminder sent to ${candidate.name}!`,
                    );
                    setReminderNote('');
                },
                onFinish: () => setSendingReminder(false),
            },
        );
    };

    const handleDocumentApproval = (
        docUlid: string,
        status: 'verified' | 'rejected',
    ) => {
        router.patch(
            `/documents/${docUlid}/status`,
            { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(
                        status === 'verified'
                            ? 'Document approved & candidate notified.'
                            : 'Re-upload requested & candidate notified.',
                    ),
            },
        );
    };

    const handleActivateEmployee = () => {
        router.patch(
            updateApplicationStage.url(candidate.ulid),
            { stage: 'active_employee' },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(
                        `${candidate.name} is now an active employee.`,
                    ),
                onError: (errors) =>
                    toast.error(
                        errors.stage ?? 'Could not activate the employee.',
                    ),
            },
        );
    };

    const getDocStatus = (docName: string) => {
        const match = candidate.documents.find(
            (d) => d.document_type === docName,
        );
        if (!match) {
            return {
                label: 'Not Uploaded',
                tone: 'bg-slate-100 text-slate-600',
                doc: null,
            };
        }
        if (match.status === 'verified') {
            return {
                label: 'Approved',
                tone: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
                doc: match,
            };
        }
        if (match.status === 'rejected') {
            return {
                label: 'Re-Upload Requested',
                tone: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
                doc: match,
            };
        }
        return {
            label: 'Uploaded · Review',
            tone: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
            doc: match,
        };
    };

    const verifiedRequiredCount = selectedDocs.filter(
        (docName) => getDocStatus(docName).label === 'Approved',
    ).length;
    const allRequiredApproved =
        selectedDocs.length > 0 && verifiedRequiredCount === selectedDocs.length;
    const progressPercent =
        selectedDocs.length > 0
            ? Math.round((verifiedRequiredCount / selectedDocs.length) * 100)
            : 0;

    return (
        <div>
            <Head title={`Onboarding Checklist — ${candidate.name}`} />

            <AtsHeroBanner
                badge="New Hire Readiness & Compliance"
                title="Onboarding Checklist"
                subtitle="Select the exact documents required for this candidate, send real-time reminders, and verify their encrypted uploads."
                actions={
                    candidateList.length > 1 ? (
                        <select
                            value={candidate.ulid}
                            onChange={(e) =>
                                router.get(
                                    `/onboarding/checklist/${e.target.value}`,
                                )
                            }
                            className="h-9 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur-xs"
                        >
                            {candidateList.map((c) => (
                                <option
                                    key={c.ulid}
                                    value={c.ulid}
                                    className="text-slate-900"
                                >
                                    {c.name} ({c.stage_label})
                                </option>
                            ))}
                        </select>
                    ) : undefined
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Candidate Header with Real Avatar + Live Verified Progress */}
                <section className="ats-surface p-6">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-4">
                            {candidate.avatar_url ? (
                                <img
                                    src={candidate.avatar_url}
                                    alt={candidate.name}
                                    className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-slate-200"
                                />
                            ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#0B3B49] text-lg font-bold text-white">
                                    {candidate.initials}
                                </div>
                            )}
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-2xl font-extrabold text-slate-900">
                                        {candidate.name}
                                    </h2>
                                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-800 ring-1 ring-sky-200">
                                        {candidate.stage_label}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                                        <Briefcase className="h-3.5 w-3.5" />{' '}
                                        {candidate.position}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                        <MapPin className="h-3.5 w-3.5" />{' '}
                                        {candidate.property_name}
                                    </span>
                                </div>
                                <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />{' '}
                                        Start:{' '}
                                        <strong className="text-slate-700">
                                            {candidate.start_date}
                                        </strong>
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Mail className="h-3.5 w-3.5" />{' '}
                                        {candidate.email}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Phone className="h-3.5 w-3.5" />{' '}
                                        {candidate.phone}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="w-full rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 lg:w-80">
                            <div className="flex items-center justify-between text-xs font-bold">
                                <span className="text-slate-900">
                                    Document Verification — {progressPercent}%
                                </span>
                                <span className="font-mono text-emerald-700">
                                    {verifiedRequiredCount}/
                                    {selectedDocs.length} Approved
                                </span>
                            </div>
                            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                                <div
                                    className="h-full rounded-full bg-emerald-600 transition-all"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-2 text-[11px]">
                                <span className="text-emerald-900">
                                    {candidate.documents.length} file(s)
                                    uploaded
                                </span>
                                {candidate.offer_document_url && (
                                    <a
                                        href={candidate.offer_document_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="font-bold text-sky-700 hover:underline"
                                    >
                                        View Offer PDF →
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 3 Clean Tabs */}
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                        {(
                            [
                                {
                                    id: 'Onboarding Checklist',
                                    label: 'Onboarding Checklist',
                                    count: selectedDocs.length,
                                },
                                {
                                    id: 'Encrypted Onboarding Documents',
                                    label: 'Encrypted Onboarding Documents',
                                    count: candidate.documents.length,
                                },
                                {
                                    id: 'Activity Log',
                                    label: 'Activity Log',
                                    count: candidate.activity_logs.length,
                                },
                            ] as const
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                                    activeTab === tab.id
                                        ? 'bg-[#0B3B49] text-white'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                                        activeTab === tab.id
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-200/70 text-slate-700'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Main Split: Active Tab Content + Right HR Reminder & Actions */}
                <div className="grid gap-5 lg:grid-cols-12">
                    <section className="ats-surface p-6 lg:col-span-8">
                        {/* TAB 1: HR SELECTABLE REQUIRED DOCUMENTS CHECKLIST */}
                        {activeTab === 'Onboarding Checklist' && (
                            <div className="space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            Required Documents for Candidate
                                            Portal
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            Check the documents you want{' '}
                                            <strong>{candidate.name}</strong> to
                                            upload in Step 5 of their Candidate
                                            Portal, then click Save.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={savingDocs}
                                        onClick={handleSaveRequiredDocs}
                                        className="h-9 rounded-xl bg-[#0B3B49] px-4 text-xs font-semibold text-white hover:bg-[#082c36]"
                                    >
                                        <Save className="mr-1.5 h-3.5 w-3.5" />
                                        {savingDocs
                                            ? 'Saving...'
                                            : 'Save Required Documents'}
                                    </Button>
                                </div>

                                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                                    {catalog.map((docName) => {
                                        const isRequired =
                                            selectedDocs.includes(docName);
                                        const st = getDocStatus(docName);
                                        return (
                                            <div
                                                key={docName}
                                                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition ${
                                                    isRequired
                                                        ? 'bg-white'
                                                        : 'bg-slate-50/50 opacity-70'
                                                }`}
                                            >
                                                <label className="flex cursor-pointer items-center gap-3">
                                                    <Checkbox
                                                        checked={isRequired}
                                                        onCheckedChange={() =>
                                                            toggleRequiredDoc(
                                                                docName,
                                                            )
                                                        }
                                                    />
                                                    <FileText className="h-4 w-4 text-slate-400" />
                                                    <span className="text-xs font-bold text-slate-900">
                                                        {docName}
                                                    </span>
                                                </label>
                                                <div className="flex items-center gap-2">
                                                    {isRequired ? (
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.tone}`}
                                                        >
                                                            {st.label ===
                                                            'Approved' ? (
                                                                <CheckCircle2 className="h-3 w-3" />
                                                            ) : st.label ===
                                                              'Re-Upload Requested' ? (
                                                                <AlertTriangle className="h-3 w-3" />
                                                            ) : (
                                                                <Clock className="h-3 w-3" />
                                                            )}
                                                            {st.label}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[11px] text-slate-400">
                                                            Not required
                                                        </span>
                                                    )}
                                                    {st.doc && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPreviewDoc(
                                                                    st.doc,
                                                                )
                                                            }
                                                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                                                        >
                                                            <Eye className="h-3 w-3 text-sky-600" />
                                                            View
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Add Custom Document Requirement */}
                                <form
                                    onSubmit={handleAddCustomDoc}
                                    className="flex flex-wrap items-center gap-2"
                                >
                                    <Input
                                        type="text"
                                        maxLength={64}
                                        value={customDocName}
                                        onChange={(e) =>
                                            setCustomDocName(e.target.value)
                                        }
                                        placeholder="Add custom required document (e.g. Driver License, CPR Certificate)..."
                                        className="h-9 flex-1 rounded-xl text-xs"
                                    />
                                    <Button
                                        type="submit"
                                        size="sm"
                                        variant="outline"
                                        className="h-9 rounded-xl text-xs font-semibold"
                                    >
                                        <Plus className="mr-1 h-3.5 w-3.5" />
                                        Add Document
                                    </Button>
                                </form>
                            </div>
                        )}

                        {/* TAB 2: REAL ENCRYPTED ONBOARDING DOCUMENTS VAULT */}
                        {activeTab === 'Encrypted Onboarding Documents' && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                                            <Lock className="h-4 w-4 text-emerald-600" />
                                            Encrypted Onboarding Documents (
                                            {candidate.documents.length})
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            Real files uploaded by{' '}
                                            {candidate.name}. Preview, download,
                                            approve, or request a re-upload.
                                        </p>
                                    </div>
                                </div>

                                {candidate.documents.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center text-xs text-slate-500">
                                        No documents uploaded by{' '}
                                        {candidate.name} yet. Use{' '}
                                        <strong>Send Document Reminder</strong>{' '}
                                        on the right to notify them.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                                        {candidate.documents.map((doc) => (
                                            <div
                                                key={doc.ulid}
                                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                        <FileText className="h-4 w-4" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-slate-900">
                                                            {doc.document_type}
                                                        </p>
                                                        <p className="truncate text-[11px] text-slate-400">
                                                            {doc.original_name}{' '}
                                                            · {doc.uploaded_at}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                                            doc.status ===
                                                            'verified'
                                                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                                : doc.status ===
                                                                    'rejected'
                                                                  ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                                                  : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                                        }`}
                                                    >
                                                        {doc.status}
                                                    </span>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            setPreviewDoc(doc)
                                                        }
                                                        className="h-8 rounded-lg text-xs font-semibold"
                                                    >
                                                        <Eye className="mr-1 h-3.5 w-3.5 text-sky-600" />
                                                        View
                                                    </Button>
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-lg text-xs"
                                                    >
                                                        <a
                                                            href={
                                                                doc.download_url
                                                            }
                                                        >
                                                            <Download className="mr-1 h-3.5 w-3.5" />
                                                            Download
                                                        </a>
                                                    </Button>
                                                    {doc.status !==
                                                        'verified' && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={() =>
                                                                handleDocumentApproval(
                                                                    doc.ulid,
                                                                    'verified',
                                                                )
                                                            }
                                                            className="h-8 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                                                        >
                                                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                                            Approve
                                                        </Button>
                                                    )}
                                                    {doc.status !==
                                                        'rejected' && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                handleDocumentApproval(
                                                                    doc.ulid,
                                                                    'rejected',
                                                                )
                                                            }
                                                            className="h-8 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                        >
                                                            <XCircle className="mr-1 h-3.5 w-3.5" />
                                                            Re-Upload
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TAB 3: REAL AUDIT LOG */}
                        {activeTab === 'Activity Log' && (
                            <div className="space-y-4">
                                <h3 className="text-base font-bold text-slate-900">
                                    Onboarding Activity &amp; Reminder History
                                </h3>
                                {candidate.activity_logs.length === 0 ? (
                                    <p className="text-xs text-slate-400">
                                        No recorded onboarding events yet.
                                    </p>
                                ) : (
                                    <ol className="space-y-3 border-l-2 border-emerald-200 pl-4 text-xs">
                                        {candidate.activity_logs.map((log) => (
                                            <li key={log.id}>
                                                <p className="font-bold text-slate-900">
                                                    {log.action}
                                                </p>
                                                <p className="text-slate-500">
                                                    {log.time}
                                                </p>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Right 4 cols: Real Send Reminder Card + Activate Employee */}
                    <aside className="space-y-4 lg:col-span-4">
                        <section className="ats-surface space-y-3 p-5">
                            <div className="flex items-center gap-2">
                                {allRequiredApproved ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : (
                                    <Bell className="h-4 w-4 text-amber-600" />
                                )}
                                <h3 className="text-sm font-bold text-slate-900">
                                    {allRequiredApproved
                                        ? 'All Documents Approved'
                                        : 'Send Document Reminder'}
                                </h3>
                            </div>
                            {allRequiredApproved ? (
                                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>
                                        All {selectedDocs.length} required
                                        onboarding document
                                        {selectedDocs.length === 1 ? '' : 's'}{' '}
                                        have been uploaded and approved. No
                                        reminder is needed.
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <p className="text-xs text-slate-500">
                                        Sends an instant real-time notification
                                        to <strong>{candidate.name}</strong>{' '}
                                        listing any missing required onboarding
                                        documents.
                                    </p>
                                    <textarea
                                        rows={3}
                                        value={reminderNote}
                                        onChange={(e) =>
                                            setReminderNote(e.target.value)
                                        }
                                        placeholder="Optional custom reminder message (leave blank to auto-list missing required documents)..."
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                                    />
                                    <Button
                                        type="button"
                                        disabled={sendingReminder}
                                        onClick={handleSendReminder}
                                        className="h-10 w-full rounded-xl bg-amber-600 text-xs font-bold text-white hover:bg-amber-700"
                                    >
                                        <Send className="mr-1.5 h-3.5 w-3.5" />
                                        {sendingReminder
                                            ? 'Sending Reminder...'
                                            : 'Send Document Reminder'}
                                    </Button>
                                </>
                            )}
                        </section>

                        <section className="ats-surface space-y-3 p-5">
                            <h3 className="text-sm font-bold text-slate-900">
                                Final Onboarding Clearance
                            </h3>
                            <p className="text-xs text-slate-500">
                                Once all required documents are approved,
                                promote this hire to{' '}
                                <strong>Active Employee</strong>.
                            </p>
                            {candidate.stage === 'active_employee' ? (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                    Already Active Employee
                                </div>
                            ) : (
                                <>
                                    {candidate.activation_blockers.length >
                                        0 && (
                                        <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
                                            {candidate.activation_blockers.map(
                                                (blocker) => (
                                                    <li key={blocker}>
                                                        {blocker}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                    <Button
                                        type="button"
                                        disabled={
                                            candidate.activation_blockers
                                                .length > 0
                                        }
                                        onClick={handleActivateEmployee}
                                        className="h-10 w-full rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                                    >
                                        <UserCheck className="mr-1.5 h-4 w-4" />
                                        Clear &amp; Activate Employee
                                    </Button>
                                </>
                            )}
                            <Button
                                asChild
                                variant="outline"
                                className="h-9 w-full rounded-xl text-xs font-semibold"
                            >
                                <Link href={`/interviews/${candidate.ulid}`}>
                                    Open Full Candidate Profile →
                                </Link>
                            </Button>
                        </section>
                    </aside>
                </div>
            </div>

            {/* In-App Document Preview & Quick Approval Modal */}
            <Dialog
                open={previewDoc !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewDoc(null);
                    }
                }}
            >
                <DialogContent className="max-w-4xl rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex flex-wrap items-center justify-between gap-2 pr-6">
                            <span>{previewDoc?.document_type}</span>
                            {previewDoc && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {previewDoc.status !== 'verified' && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => {
                                                handleDocumentApproval(
                                                    previewDoc.ulid,
                                                    'verified',
                                                );
                                                setPreviewDoc(null);
                                            }}
                                            className="h-8 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                                        >
                                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                            Approve
                                        </Button>
                                    )}
                                    {previewDoc.status !== 'rejected' && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                handleDocumentApproval(
                                                    previewDoc.ulid,
                                                    'rejected',
                                                );
                                                setPreviewDoc(null);
                                            }}
                                            className="h-8 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                        >
                                            <XCircle className="mr-1 h-3.5 w-3.5" />
                                            Re-Upload
                                        </Button>
                                    )}
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="outline"
                                        className="h-8 rounded-lg text-xs"
                                    >
                                        <a href={previewDoc.download_url}>
                                            <Download className="mr-1 h-3.5 w-3.5" />
                                            Download
                                        </a>
                                    </Button>
                                </div>
                            )}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            {previewDoc?.original_name}
                            {previewDoc?.uploaded_at
                                ? ` · Uploaded ${previewDoc.uploaded_at}`
                                : ''}
                        </DialogDescription>
                    </DialogHeader>
                    {previewDoc && (
                        <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                            {['jpg', 'jpeg', 'png', 'webp'].includes(
                                previewDoc.file_ext,
                            ) ? (
                                <img
                                    src={previewDoc.view_url}
                                    alt={previewDoc.original_name}
                                    className="mx-auto max-h-[70vh] w-auto object-contain"
                                />
                            ) : previewDoc.file_ext === 'pdf' ? (
                                <iframe
                                    src={previewDoc.view_url}
                                    title={previewDoc.original_name}
                                    className="h-[70vh] w-full"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                                    <FileText className="h-10 w-10 text-slate-400" />
                                    <p className="text-xs font-semibold text-slate-700">
                                        Browser preview is not supported for .
                                        {previewDoc.file_ext || 'file'} files.
                                    </p>
                                    <Button
                                        asChild
                                        size="sm"
                                        className="rounded-xl text-xs"
                                    >
                                        <a href={previewDoc.download_url}>
                                            <Download className="mr-1.5 h-3.5 w-3.5" />
                                            Download to Review
                                        </a>
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}

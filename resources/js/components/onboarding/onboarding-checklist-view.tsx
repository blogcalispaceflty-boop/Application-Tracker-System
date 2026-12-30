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
    ExternalLink,
    Eye,
    FileSignature,
    FileText,
    Lock,
    Mail,
    MapPin,
    Phone,
    Plus,
    Save,
    Search,
    Send,
    ShieldCheck,
    UserCheck,
    XCircle,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import { Checkbox as GlassCheckbox } from '@/components/liquid-glass/controls/Checkbox';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import {
    DigitalFormBadge,
    PacketPicker,
    VISIBLE_ONBOARDING_DOCUMENTS,
} from '@/components/onboarding/packet-picker';
import type {
    DigitalFormInfo,
    OnboardingPacket,
} from '@/components/onboarding/packet-picker';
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
import {
    GLASS_BTN_DARK,
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    GLASS_BTN_SUCCESS,
    GLASS_INPUT_OPTICS,
} from '@/lib/liquid-glass-theme';
import { stage as updateApplicationStage } from '@/routes/ats/applications';

export interface CandidateDocumentItem {
    ulid: string;
    document_type: string;
    original_name: string;
    file_ext: string;
    status: string;
    review_note?: string | null;
    uploaded_at: string;
    view_url: string;
    download_url: string;
    status_url?: string;
    kind?: 'upload' | 'form';
    needs_employer_signature?: boolean;
}

export interface CandidateListItem {
    ulid: string;
    name: string;
    position: string;
    stage_label: string;
}

export interface CandidateDetail {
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
    employer_signed_forms?: string[];
    onboarding_packet: string | null;
    suggested_packet: string | null;
    activation_blockers: string[];
    documents: CandidateDocumentItem[];
    activity_logs: Array<{ id: number; action: string; time: string }>;
}

export interface OnboardingChecklistProps {
    documentCatalog: string[];
    packets?: OnboardingPacket[];
    digitalForms?: DigitalFormInfo[];
    candidateList: CandidateListItem[];
    candidate: CandidateDetail | null;
}

interface ViewProps extends OnboardingChecklistProps {
    glass?: boolean;
    notify: {
        success: (message: string) => void;
        error: (message: string) => void;
    };
    candidateSwitcher?: ReactNode;
}

type ChecklistTab =
    | 'Onboarding Checklist'
    | 'Encrypted Onboarding Documents'
    | 'Activity Log';

type DocFilter = 'all' | 'selected' | 'digital' | 'pending';

export function OnboardingChecklistView({
    documentCatalog,
    packets = [],
    digitalForms = [],
    candidate,
    glass = false,
    notify,
    candidateSwitcher,
}: ViewProps) {
    const [activeTab, setActiveTab] = useState<ChecklistTab>(
        'Onboarding Checklist',
    );
    const [selectedDocs, setSelectedDocs] = useState<string[]>(
        candidate?.required_documents ?? [],
    );
    const [catalog, setCatalog] = useState<string[]>(documentCatalog);
    const [selectedPacket, setSelectedPacket] = useState<string | null>(
        candidate?.onboarding_packet ?? null,
    );
    const [docFilter, setDocFilter] = useState<DocFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [customDocName, setCustomDocName] = useState('');
    const [savingDocs, setSavingDocs] = useState(false);
    const [sendingReminder, setSendingReminder] = useState(false);
    const [reminderNote, setReminderNote] = useState('');
    const [previewDoc, setPreviewDoc] = useState<CandidateDocumentItem | null>(
        null,
    );
    const [rejectTarget, setRejectTarget] =
        useState<CandidateDocumentItem | null>(null);
    const [rejectNote, setRejectNote] = useState('');
    const [rejectError, setRejectError] = useState('');
    const [submittingReject, setSubmittingReject] = useState(false);

    const savedDocsKey = JSON.stringify(candidate?.required_documents ?? []);
    const catalogKey = JSON.stringify(documentCatalog);

    useEffect(() => {
        setSelectedDocs(candidate?.required_documents ?? []);
        setCatalog(documentCatalog);
        setSelectedPacket(candidate?.onboarding_packet ?? null);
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

    const digitalFormByName = useMemo(
        () => new Map(digitalForms.map((form) => [form.document_type, form])),
        [digitalForms],
    );

    if (!candidate) {
        return (
            <div>
                <Head title="Onboarding Checklist" />
                <AtsHeroBanner
                    badge="New Hire Readiness"
                    title="Onboarding Checklist"
                    subtitle="Select role-specific onboarding packets, manage digital e-sign forms, and verify candidate documents."
                />
                <div className="ats-enter mx-auto w-full max-w-[1560px] px-5 py-10 sm:px-6">
                    <div className="ats-surface px-6 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                            <ClipboardCheck className="h-7 w-7" />
                        </div>
                        <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                            No candidates in Offer or Onboarding yet
                        </h2>
                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                            Once a candidate reaches the Offer or Onboarding
                            stage, you can configure their required documents
                            and verify their digital forms &amp; uploads here.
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

    const formUrl = (docName: string) => {
        const form = digitalFormByName.get(docName);

        return form
            ? `/applications/${candidate.ulid}/onboarding-forms/${form.key}`
            : null;
    };

    const getDocStatus = (docName: string) => {
        const match = candidate.documents.find(
            (d) => d.document_type === docName,
        );
        if (!match) {
            return {
                key: 'missing' as const,
                label: 'Pending',
                tone: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                doc: null,
            };
        }
        if (match.status === 'verified') {
            return {
                key: 'approved' as const,
                label: 'Approved',
                tone: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800',
                doc: match,
            };
        }
        if (match.status === 'rejected') {
            return {
                key: 'rejected' as const,
                label: 'Re-Upload Requested',
                tone: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800',
                doc: match,
            };
        }
        if (match.needs_employer_signature) {
            return {
                key: 'company_sign' as const,
                label: 'Company Sign Needed',
                tone: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800',
                doc: match,
            };
        }

        return {
            key: 'review' as const,
            label: 'Ready for Review',
            tone: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800',
            doc: match,
        };
    };

    const toggleRequiredDoc = (docName: string) => {
        setSelectedDocs((prev) =>
            prev.includes(docName)
                ? prev.filter((d) => d !== docName)
                : [...prev, docName],
        );
    };

    const handleApplyPacket = (packet: OnboardingPacket) => {
        setSelectedPacket(packet.key);
        setSelectedDocs(packet.documents);
        setCatalog((prev) => [
            ...packet.documents,
            ...prev.filter((doc) => !packet.documents.includes(doc)),
        ]);
        setDocFilter('selected');
        notify.success(
            `Loaded ${packet.documents.length} documents for ${packet.group}. Click "Save & Send Document List" to send to ${candidate.name}.`,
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
            notify.error('Select at least one required onboarding document.');
            return;
        }
        setSavingDocs(true);
        router.patch(
            `/applications/${candidate.ulid}/required-documents`,
            {
                required_documents: selectedDocs,
                onboarding_packet: selectedPacket,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    notify.success(
                        `Sent ${selectedDocs.length} required document(s) to ${candidate.name}'s Candidate Portal.`,
                    ),
                onError: (errors) =>
                    notify.error(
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
                    notify.success(
                        `Live document reminder sent to ${candidate.name}!`,
                    );
                    setReminderNote('');
                },
                onError: (errors) =>
                    notify.error(
                        Object.values(errors)[0] ??
                            'Could not send reminder.',
                    ),
                onFinish: () => setSendingReminder(false),
            },
        );
    };

    const handleDocumentApproval = (
        docUlid: string,
        status: 'verified' | 'rejected',
        note?: string,
    ) => {
        const target = candidate.documents.find((d) => d.ulid === docUlid);
        if (status === 'rejected') {
            setSubmittingReject(true);
        }
        router.patch(
            target?.status_url ?? `/documents/${docUlid}/status`,
            status === 'rejected' ? { status, note: note?.trim() ?? '' } : { status },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    notify.success(
                        status === 'verified'
                            ? 'Document approved & candidate notified.'
                            : 'Changes requested with note & candidate notified.',
                    );
                    if (status === 'rejected') {
                        setRejectTarget(null);
                        setRejectNote('');
                        setRejectError('');
                    }
                },
                onError: (errors) => {
                    const msg =
                        errors.note ??
                        Object.values(errors)[0] ??
                        'Could not update the document status.';
                    if (status === 'rejected') {
                        setRejectError(msg);
                    }
                    notify.error(msg);
                },
                onFinish: () => {
                    if (status === 'rejected') {
                        setSubmittingReject(false);
                    }
                },
            },
        );
    };

    const openRejectModal = (doc: CandidateDocumentItem) => {
        setRejectTarget(doc);
        setRejectNote(doc.review_note ?? '');
        setRejectError('');
    };

    const submitRejection = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectTarget) {
            return;
        }
        if (rejectNote.trim() === '') {
            setRejectError(
                'Please enter a comment explaining why this document is rejected.',
            );
            return;
        }
        handleDocumentApproval(rejectTarget.ulid, 'rejected', rejectNote);
    };

    const handleActivateEmployee = () => {
        router.patch(
            updateApplicationStage.url(candidate.ulid),
            { stage: 'active_employee' },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    notify.success(
                        `${candidate.name} is now an active employee.`,
                    ),
                onError: (errors) =>
                    notify.error(
                        errors.stage ?? 'Could not activate the employee.',
                    ),
            },
        );
    };

    const hasUnsavedChanges =
        JSON.stringify([...selectedDocs].sort()) !==
            JSON.stringify([...candidate.required_documents].sort()) ||
        selectedPacket !== candidate.onboarding_packet;

    const savedRequiredCount = candidate.required_documents.length;
    const submittedCount = selectedDocs.filter((docName) => {
        const st = getDocStatus(docName);
        return st.doc !== null && st.key !== 'rejected';
    }).length;
    const verifiedRequiredCount = selectedDocs.filter(
        (docName) => getDocStatus(docName).key === 'approved',
    ).length;
    const allRequiredApproved =
        savedRequiredCount > 0 &&
        !hasUnsavedChanges &&
        verifiedRequiredCount === selectedDocs.length;
    const progressPercent =
        selectedDocs.length > 0
            ? Math.round((verifiedRequiredCount / selectedDocs.length) * 100)
            : 0;

    const visibleCatalog = useMemo(() => {
        if (!VISIBLE_ONBOARDING_DOCUMENTS) {
            return catalog;
        }
        const allowed = new Set(VISIBLE_ONBOARDING_DOCUMENTS);
        return catalog.filter((docName) => allowed.has(docName));
    }, [catalog]);

    const digitalCountInCatalog = visibleCatalog.filter((d) =>
        digitalFormByName.has(d),
    ).length;
    const pendingSelectedCount = selectedDocs.filter(
        (d) => getDocStatus(d).key !== 'approved',
    ).length;

    const filteredCatalog = visibleCatalog.filter((docName) => {
        if (
            searchQuery.trim() !== '' &&
            !docName.toLowerCase().includes(searchQuery.trim().toLowerCase())
        ) {
            return false;
        }
        if (docFilter === 'selected') {
            return selectedDocs.includes(docName);
        }
        if (docFilter === 'digital') {
            return digitalFormByName.has(docName);
        }
        if (docFilter === 'pending') {
            return (
                selectedDocs.includes(docName) &&
                getDocStatus(docName).key !== 'approved'
            );
        }
        return true;
    });

    return (
        <div>
            <Head title={`Onboarding Checklist — ${candidate.name}`} />

            <AtsHeroBanner
                badge="New Hire Readiness & Digital Compliance"
                title="Onboarding Checklist"
                subtitle="Choose a position-wise packet, send digital e-sign & upload requirements to the candidate, and verify completed documents."
                actions={candidateSwitcher}
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Candidate Profile + Readiness Progress Card */}
                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-col justify-between gap-5 p-6 lg:flex-row lg:items-center">
                        <div className="flex items-start gap-4 sm:items-center">
                            {candidate.avatar_url ? (
                                <img
                                    src={candidate.avatar_url}
                                    alt={candidate.name}
                                    className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-slate-700"
                                />
                            ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B3B49] to-sky-800 text-lg font-extrabold text-white shadow-sm">
                                    {candidate.initials}
                                </div>
                            )}

                            <div className="min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                                        {candidate.name}
                                    </h2>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-800 ring-1 ring-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800">
                                        {candidate.stage_label}
                                    </span>
                                    {candidate.offer_signed && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                                            <ShieldCheck className="h-3 w-3" />
                                            Offer Signed
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        <Briefcase className="h-3.5 w-3.5 text-slate-500" />
                                        {candidate.position}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                                        {candidate.property_name}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        <Calendar className="h-3.5 w-3.5 text-slate-500" />
                                        Start:{' '}
                                        <strong>{candidate.start_date}</strong>
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                    <span className="inline-flex items-center gap-1">
                                        <Mail className="h-3.5 w-3.5" />
                                        {candidate.email}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Phone className="h-3.5 w-3.5" />
                                        {candidate.phone}
                                    </span>
                                    {candidate.offer_document_url && (
                                        <a
                                            href={candidate.offer_document_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline dark:text-sky-400"
                                        >
                                            View Offer PDF
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Compact KPI + Progress Card */}
                        <div className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 lg:w-[340px] dark:border-slate-800 dark:bg-slate-900/60">
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="rounded-xl bg-white px-2 py-2 ring-1 ring-slate-200/70 dark:bg-slate-950/60 dark:ring-slate-800">
                                    <p className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                                        {selectedDocs.length}
                                    </p>
                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                                        Selected
                                    </p>
                                </div>
                                <div className="rounded-xl bg-white px-2 py-2 ring-1 ring-slate-200/70 dark:bg-slate-950/60 dark:ring-slate-800">
                                    <p className="font-mono text-base font-extrabold text-sky-700 dark:text-sky-400">
                                        {submittedCount}
                                    </p>
                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                                        Submitted
                                    </p>
                                </div>
                                <div className="rounded-xl bg-white px-2 py-2 ring-1 ring-slate-200/70 dark:bg-slate-950/60 dark:ring-slate-800">
                                    <p className="font-mono text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                                        {verifiedRequiredCount}
                                    </p>
                                    <p className="text-[10px] font-semibold text-slate-500 uppercase">
                                        Approved
                                    </p>
                                </div>
                            </div>

                            <div className="mt-3">
                                <div className="flex items-center justify-between text-[11px] font-bold">
                                    <span className="text-slate-700 dark:text-slate-300">
                                        {selectedDocs.length === 0
                                            ? 'No documents selected yet'
                                            : allRequiredApproved
                                              ? 'Ready for Activation'
                                              : 'Verification Progress'}
                                    </span>
                                    <span className="font-mono text-emerald-700 dark:text-emerald-400">
                                        {progressPercent}%
                                    </span>
                                </div>
                                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#0B3B49] to-emerald-500 transition-all duration-300"
                                        style={{
                                            width: `${progressPercent}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Clean Segmented Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/40">
                        {glass ? (
                            <GlassTabs
                                aria-label="Onboarding checklist sections"
                                size="md"
                                value={activeTab}
                                onValueChange={(v) =>
                                    setActiveTab(v as ChecklistTab)
                                }
                                options={[
                                    {
                                        value: 'Onboarding Checklist',
                                        label: `Onboarding Checklist (${selectedDocs.length})`,
                                    },
                                    {
                                        value: 'Encrypted Onboarding Documents',
                                        label: `Submitted Documents (${candidate.documents.length})`,
                                    },
                                    {
                                        value: 'Activity Log',
                                        label: `Activity Log (${candidate.activity_logs.length})`,
                                    },
                                ]}
                            />
                        ) : (
                            <div className="flex flex-wrap gap-1.5">
                                {(
                                    [
                                        {
                                            id: 'Onboarding Checklist',
                                            label: 'Onboarding Checklist',
                                            count: selectedDocs.length,
                                        },
                                        {
                                            id: 'Encrypted Onboarding Documents',
                                            label: 'Submitted Documents',
                                            count: candidate.documents.length,
                                        },
                                        {
                                            id: 'Activity Log',
                                            label: 'Activity Log',
                                            count: candidate.activity_logs
                                                .length,
                                        },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                                            activeTab === tab.id
                                                ? 'bg-[#0B3B49] text-white shadow-xs'
                                                : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                                                activeTab === tab.id
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {hasUnsavedChanges && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                                Unsaved checklist changes — click Save &amp;
                                Send
                            </span>
                        )}
                    </div>
                </section>

                {/* Main Split: Left 8 cols Workspace + Right 4 cols Actions */}
                <div className="grid gap-5 lg:grid-cols-12">
                    <section className="ats-surface p-6 lg:col-span-8">
                        {/* TAB 1: HR SELECTABLE REQUIRED DOCUMENTS CHECKLIST */}
                        {activeTab === 'Onboarding Checklist' && (
                            <div className="space-y-5">
                                <PacketPicker
                                    packets={packets}
                                    digitalForms={digitalForms}
                                    position={candidate.position}
                                    activePacket={selectedPacket}
                                    suggestedPacket={candidate.suggested_packet}
                                    onApply={handleApplyPacket}
                                    glass={glass}
                                />

                                {/* Section Header + Save Bar */}
                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                            Required Documents Checklist
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {selectedDocs.length === 0
                                                ? `No documents are visible to ${candidate.name} yet. Load a packet or check documents below, then click Save & Send.`
                                                : `${selectedDocs.length} document${selectedDocs.length === 1 ? '' : 's'} checked for ${candidate.name}'s Candidate Portal.`}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {selectedDocs.length > 0 &&
                                            (glass ? (
                                                <GlassButton
                                                    type="button"
                                                    size="sm"
                                                    material="tinted"
                                                    disabled={savingDocs}
                                                    onClick={() =>
                                                        setSelectedDocs([])
                                                    }
                                                    className={GLASS_BTN_SUBTLE}
                                                >
                                                    Uncheck All
                                                </GlassButton>
                                            ) : (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={savingDocs}
                                                    onClick={() =>
                                                        setSelectedDocs([])
                                                    }
                                                    className="h-9 rounded-xl px-3 text-xs font-semibold"
                                                >
                                                    Uncheck All
                                                </Button>
                                            ))}
                                        {glass ? (
                                            <GlassButton
                                                type="button"
                                                size="sm"
                                                material="tinted"
                                                disabled={
                                                    savingDocs ||
                                                    selectedDocs.length === 0
                                                }
                                                icon={
                                                    <Save className="h-3.5 w-3.5" />
                                                }
                                                onClick={handleSaveRequiredDocs}
                                                className={GLASS_BTN_PRIMARY}
                                            >
                                                {savingDocs
                                                    ? 'Sending...'
                                                    : 'Save & Send Document List'}
                                            </GlassButton>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                disabled={
                                                    savingDocs ||
                                                    selectedDocs.length === 0
                                                }
                                                onClick={handleSaveRequiredDocs}
                                                className="h-9 rounded-xl bg-[#0B3B49] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#082c36]"
                                            >
                                                <Save className="mr-1.5 h-3.5 w-3.5" />
                                                {savingDocs
                                                    ? 'Sending...'
                                                    : 'Save & Send Document List'}
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Filter Pills + Quick Search */}
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    {glass ? (
                                        <GlassTabs
                                            aria-label="Filter checklist documents"
                                            size="sm"
                                            value={docFilter}
                                            onValueChange={(v) =>
                                                setDocFilter(v as DocFilter)
                                            }
                                            options={[
                                                {
                                                    value: 'all',
                                                    label: `All (${visibleCatalog.length})`,
                                                },
                                                {
                                                    value: 'selected',
                                                    label: `Selected (${selectedDocs.length})`,
                                                },
                                                {
                                                    value: 'digital',
                                                    label: `Digital (${digitalCountInCatalog})`,
                                                },
                                                {
                                                    value: 'pending',
                                                    label: `Pending (${pendingSelectedCount})`,
                                                },
                                            ]}
                                        />
                                    ) : (
                                        <div className="flex flex-wrap gap-1.5">
                                            {(
                                                [
                                                    {
                                                        id: 'all',
                                                        label: `All (${visibleCatalog.length})`,
                                                    },
                                                    {
                                                        id: 'selected',
                                                        label: `Selected (${selectedDocs.length})`,
                                                    },
                                                    {
                                                        id: 'digital',
                                                        label: `Digital Forms (${digitalCountInCatalog})`,
                                                    },
                                                    {
                                                        id: 'pending',
                                                        label: `Pending (${pendingSelectedCount})`,
                                                    },
                                                ] as const
                                            ).map((pill) => (
                                                <button
                                                    key={pill.id}
                                                    type="button"
                                                    onClick={() =>
                                                        setDocFilter(pill.id)
                                                    }
                                                    className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                                        docFilter === pill.id
                                                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                                >
                                                    {pill.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {glass ? (
                                        <GlassInput
                                            type="search"
                                            size="sm"
                                            clearable={false}
                                            optics={GLASS_INPUT_OPTICS}
                                            value={searchQuery}
                                            onValueChange={setSearchQuery}
                                            placeholder="Filter documents..."
                                            start={<Search />}
                                            className="w-full sm:w-56"
                                            aria-label="Filter documents"
                                        />
                                    ) : (
                                        <div className="relative w-full sm:w-56">
                                            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                            <Input
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) =>
                                                    setSearchQuery(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Filter documents..."
                                                className="h-8 rounded-xl pl-8 text-xs"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Document List */}
                                <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/40">
                                    {filteredCatalog.length === 0 ? (
                                        <div className="px-6 py-10 text-center text-xs text-slate-500">
                                            No documents match the current
                                            filter.
                                        </div>
                                    ) : (
                                        filteredCatalog.map((docName) => {
                                            const isRequired =
                                                selectedDocs.includes(docName);
                                            const st = getDocStatus(docName);
                                            const digitalUrl = formUrl(docName);

                                            return (
                                                <div
                                                    key={docName}
                                                    className={`flex flex-wrap items-center justify-between gap-3 border-l-3 px-4 py-3 transition ${
                                                        isRequired
                                                            ? 'border-l-[#0B3B49] bg-white dark:border-l-sky-500 dark:bg-slate-950/60'
                                                            : 'border-l-transparent bg-slate-50/40 opacity-75 hover:opacity-100 dark:bg-slate-900/20'
                                                    }`}
                                                >
                                                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                                                        {glass ? (
                                                            <GlassCheckbox
                                                                size="sm"
                                                                checked={
                                                                    isRequired
                                                                }
                                                                onChange={() =>
                                                                    toggleRequiredDoc(
                                                                        docName,
                                                                    )
                                                                }
                                                            />
                                                        ) : (
                                                            <Checkbox
                                                                checked={
                                                                    isRequired
                                                                }
                                                                onCheckedChange={() =>
                                                                    toggleRequiredDoc(
                                                                        docName,
                                                                    )
                                                                }
                                                            />
                                                        )}
                                                        <span
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                                                digitalUrl
                                                                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300'
                                                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                                            }`}
                                                        >
                                                            {digitalUrl ? (
                                                                <FileSignature className="h-4 w-4" />
                                                            ) : (
                                                                <FileText className="h-4 w-4" />
                                                            )}
                                                        </span>
                                                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                            <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                                {docName}
                                                            </span>
                                                            {digitalUrl && (
                                                                <DigitalFormBadge />
                                                            )}
                                                        </div>
                                                    </label>

                                                    <div className="flex items-center gap-2">
                                                        {isRequired ? (
                                                            <span
                                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.tone}`}
                                                            >
                                                                {st.key ===
                                                                'approved' ? (
                                                                    <CheckCircle2 className="h-3 w-3" />
                                                                ) : st.key ===
                                                                  'rejected' ? (
                                                                    <AlertTriangle className="h-3 w-3" />
                                                                ) : (
                                                                    <Clock className="h-3 w-3" />
                                                                )}
                                                                {st.label}
                                                            </span>
                                                        ) : (
                                                            <span className="text-[11px] text-slate-400">
                                                                Unchecked
                                                            </span>
                                                        )}

                                                        {digitalUrl ? (
                                                            <a
                                                                href={
                                                                    digitalUrl
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className={`inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition ${
                                                                    st.key ===
                                                                    'company_sign'
                                                                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                                                        : 'border border-indigo-200 bg-indigo-50/50 text-indigo-700 hover:bg-indigo-100/70 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300'
                                                                }`}
                                                            >
                                                                {st.key ===
                                                                'company_sign' ? (
                                                                    <>
                                                                        <FileSignature className="h-3 w-3" />
                                                                        Sign Company Part
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Eye className="h-3 w-3" />
                                                                        {st.doc
                                                                            ? 'Open Signed'
                                                                            : 'Preview'}
                                                                    </>
                                                                )}
                                                            </a>
                                                        ) : (
                                                            st.doc && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setPreviewDoc(
                                                                            st.doc,
                                                                        )
                                                                    }
                                                                    className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                                                >
                                                                    <Eye className="h-3 w-3 text-sky-600" />
                                                                    View
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Add Custom Document Requirement */}
                                <form
                                    onSubmit={handleAddCustomDoc}
                                    className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-900/30"
                                >
                                    {glass ? (
                                        <>
                                            <GlassInput
                                                size="sm"
                                                clearable={false}
                                                optics={GLASS_INPUT_OPTICS}
                                                value={customDocName}
                                                onValueChange={(v) =>
                                                    setCustomDocName(
                                                        v.slice(0, 64),
                                                    )
                                                }
                                                placeholder="Add custom document (e.g. Driver License, CPR Certificate)..."
                                                className="min-w-0 flex-1"
                                                aria-label="Add custom document"
                                            />
                                            <GlassButton
                                                type="submit"
                                                size="sm"
                                                material="tinted"
                                                icon={
                                                    <Plus className="h-3.5 w-3.5" />
                                                }
                                                className={GLASS_BTN_SUBTLE}
                                            >
                                                Add Document
                                            </GlassButton>
                                        </>
                                    ) : (
                                        <>
                                            <Input
                                                type="text"
                                                maxLength={64}
                                                value={customDocName}
                                                onChange={(e) =>
                                                    setCustomDocName(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Add custom document (e.g. Driver License, CPR Certificate)..."
                                                className="h-9 flex-1 rounded-xl bg-white text-xs dark:bg-slate-950"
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
                                        </>
                                    )}
                                </form>
                            </div>
                        )}

                        {/* TAB 2: SUBMITTED DIGITAL FORMS & ENCRYPTED UPLOADS */}
                        {activeTab === 'Encrypted Onboarding Documents' && (
                            <div className="space-y-4">
                                <div>
                                    <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                                        <Lock className="h-4 w-4 text-emerald-600" />
                                        Submitted Documents (
                                        {candidate.documents.length})
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Signed digital forms and encrypted files
                                        submitted by {candidate.name}. Review,
                                        counter-sign, approve, or request
                                        changes.
                                    </p>
                                </div>

                                {candidate.documents.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/40">
                                        No documents submitted by{' '}
                                        {candidate.name} yet.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                                        {candidate.documents.map((doc) => (
                                            <div
                                                key={doc.ulid}
                                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span
                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                                            doc.kind === 'form'
                                                                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                                                                : 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                                                        }`}
                                                    >
                                                        {doc.kind === 'form' ? (
                                                            <FileSignature className="h-4 w-4" />
                                                        ) : (
                                                            <FileText className="h-4 w-4" />
                                                        )}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <p className="truncate font-bold text-slate-900 dark:text-white">
                                                                {
                                                                    doc.document_type
                                                                }
                                                            </p>
                                                            {doc.kind ===
                                                                'form' && (
                                                                <DigitalFormBadge />
                                                            )}
                                                        </div>
                                                        <p className="truncate text-[11px] text-slate-400">
                                                            {doc.original_name}{' '}
                                                            · {doc.uploaded_at}
                                                        </p>
                                                        {doc.status ===
                                                            'rejected' &&
                                                            doc.review_note && (
                                                                <p className="mt-1 rounded-md bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800">
                                                                    <strong>
                                                                        HR Note:
                                                                    </strong>{' '}
                                                                    {
                                                                        doc.review_note
                                                                    }
                                                                </p>
                                                            )}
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
                                                                  : doc.needs_employer_signature
                                                                    ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                                                                    : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                                        }`}
                                                    >
                                                        {doc.needs_employer_signature
                                                            ? 'Company Sign Needed'
                                                            : doc.status}
                                                    </span>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() =>
                                                            doc.kind === 'form'
                                                                ? window.open(
                                                                      doc.view_url,
                                                                      '_blank',
                                                                  )
                                                                : setPreviewDoc(
                                                                      doc,
                                                                  )
                                                        }
                                                        className="h-8 rounded-lg text-xs font-semibold"
                                                    >
                                                        <Eye className="mr-1 h-3.5 w-3.5 text-sky-600" />
                                                        {doc.kind === 'form'
                                                            ? 'Open Form'
                                                            : 'View'}
                                                    </Button>
                                                    {doc.kind !== 'form' && (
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
                                                    )}
                                                    {doc.status !==
                                                        'verified' &&
                                                        !doc.needs_employer_signature && (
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
                                                                openRejectModal(
                                                                    doc,
                                                                )
                                                            }
                                                            className="h-8 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                        >
                                                            <XCircle className="mr-1 h-3.5 w-3.5" />
                                                            {doc.kind === 'form'
                                                                ? 'Request Changes'
                                                                : 'Re-Upload'}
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
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                    Onboarding Activity &amp; Audit History
                                </h3>
                                {candidate.activity_logs.length === 0 ? (
                                    <p className="text-xs text-slate-400">
                                        No recorded onboarding events yet.
                                    </p>
                                ) : (
                                    <ol className="space-y-3 border-l-2 border-emerald-200 pl-4 text-xs dark:border-emerald-900">
                                        {candidate.activity_logs.map((log) => (
                                            <li
                                                key={log.id}
                                                className="relative"
                                            >
                                                <p className="font-bold text-slate-900 dark:text-white">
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

                    {/* Right 4 cols: Reminder Card + Final Clearance Card */}
                    <aside className="space-y-4 lg:col-span-4">
                        <section className="ats-surface space-y-3.5 p-5">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span
                                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                            allRequiredApproved
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : 'bg-amber-50 text-amber-600'
                                        }`}
                                    >
                                        {allRequiredApproved ? (
                                            <CheckCircle2 className="h-4 w-4" />
                                        ) : (
                                            <Bell className="h-4 w-4" />
                                        )}
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                        {allRequiredApproved
                                            ? 'All Documents Approved'
                                            : 'Send Document Reminder'}
                                    </h3>
                                </div>
                                {!allRequiredApproved &&
                                    savedRequiredCount > 0 && (
                                        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-800">
                                            {pendingSelectedCount} pending
                                        </span>
                                    )}
                            </div>

                            {allRequiredApproved ? (
                                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                    <span>
                                        All {selectedDocs.length} required
                                        onboarding document
                                        {selectedDocs.length === 1 ? '' : 's'}{' '}
                                        have been approved.
                                    </span>
                                </div>
                            ) : savedRequiredCount === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/40">
                                    Select and save the candidate&apos;s
                                    required documents first before sending a
                                    reminder.
                                </div>
                            ) : (
                                <>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Notify <strong>{candidate.name}</strong>{' '}
                                        in real time about any pending digital
                                        forms or uploads.
                                    </p>
                                    <textarea
                                        rows={3}
                                        value={reminderNote}
                                        onChange={(e) =>
                                            setReminderNote(e.target.value)
                                        }
                                        placeholder="Optional custom note (leave blank to auto-list pending documents)..."
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    />
                                    {glass ? (
                                        <GlassButton
                                            type="button"
                                            size="md"
                                            material="tinted"
                                            disabled={sendingReminder}
                                            icon={
                                                <Send className="h-3.5 w-3.5" />
                                            }
                                            onClick={handleSendReminder}
                                            className="w-full bg-amber-600 text-white shadow-[0_6px_18px_-6px_rgba(217,119,6,0.45)]"
                                        >
                                            {sendingReminder
                                                ? 'Sending Reminder...'
                                                : 'Send Document Reminder'}
                                        </GlassButton>
                                    ) : (
                                        <Button
                                            type="button"
                                            disabled={sendingReminder}
                                            onClick={handleSendReminder}
                                            className="h-10 w-full rounded-xl bg-amber-600 text-xs font-bold text-white shadow-xs hover:bg-amber-700"
                                        >
                                            <Send className="mr-1.5 h-3.5 w-3.5" />
                                            {sendingReminder
                                                ? 'Sending Reminder...'
                                                : 'Send Document Reminder'}
                                        </Button>
                                    )}
                                </>
                            )}
                        </section>

                        <section className="ats-surface space-y-3.5 p-5">
                            <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <UserCheck className="h-4 w-4" />
                                </span>
                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                    Final Onboarding Clearance
                                </h3>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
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
                                        <ul className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300">
                                            {candidate.activation_blockers
                                                .slice(0, 6)
                                                .map((blocker) => (
                                                    <li
                                                        key={blocker}
                                                        className="flex items-start gap-2"
                                                    >
                                                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                                                        <span>{blocker}</span>
                                                    </li>
                                                ))}
                                            {candidate.activation_blockers
                                                .length > 6 && (
                                                <li className="pl-3.5 text-[11px] font-semibold text-slate-400">
                                                    +
                                                    {candidate
                                                        .activation_blockers
                                                        .length - 6}{' '}
                                                    more item(s) remaining
                                                </li>
                                            )}
                                        </ul>
                                    )}
                                    {glass ? (
                                        <GlassButton
                                            type="button"
                                            size="md"
                                            material="tinted"
                                            disabled={
                                                candidate.activation_blockers
                                                    .length > 0
                                            }
                                            icon={
                                                <UserCheck className="h-4 w-4" />
                                            }
                                            onClick={handleActivateEmployee}
                                            className={`w-full ${GLASS_BTN_SUCCESS}`}
                                        >
                                            Clear &amp; Activate Employee
                                        </GlassButton>
                                    ) : (
                                        <Button
                                            type="button"
                                            disabled={
                                                candidate.activation_blockers
                                                    .length > 0
                                            }
                                            onClick={handleActivateEmployee}
                                            className="h-10 w-full rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-xs hover:bg-emerald-700"
                                        >
                                            <UserCheck className="mr-1.5 h-4 w-4" />
                                            Clear &amp; Activate Employee
                                        </Button>
                                    )}
                                </>
                            )}

                            {glass ? (
                                <GlassButton
                                    asChild
                                    size="md"
                                    material="tinted"
                                    className={`w-full ${GLASS_BTN_DARK}`}
                                >
                                    <Link href={`/interviews/${candidate.ulid}`}>
                                        Open Full Candidate Profile →
                                    </Link>
                                </GlassButton>
                            ) : (
                                <Button
                                    asChild
                                    variant="outline"
                                    className="h-9 w-full rounded-xl text-xs font-semibold"
                                >
                                    <Link href={`/interviews/${candidate.ulid}`}>
                                        Open Full Candidate Profile →
                                    </Link>
                                </Button>
                            )}
                        </section>
                    </aside>
                </div>
            </div>

            {/* Request Changes / Rejection Comment Modal */}
            <Dialog
                open={rejectTarget !== null}
                onOpenChange={(open) => {
                    if (!open && !submittingReject) {
                        setRejectTarget(null);
                        setRejectError('');
                    }
                }}
            >
                <DialogContent className="max-w-md rounded-2xl">
                    <DialogHeader>
                        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                            <XCircle className="h-5 w-5" />
                        </div>
                        <DialogTitle>
                            {rejectTarget?.kind === 'form'
                                ? 'Request Changes on Digital Form'
                                : 'Reject & Request Re-Upload'}
                        </DialogTitle>
                        <DialogDescription className="text-xs leading-relaxed">
                            Explain to <strong>{candidate.name}</strong> why{' '}
                            <strong>{rejectTarget?.document_type}</strong> was
                            rejected and what needs to be fixed. Your note will
                            be sent directly to the candidate.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitRejection} className="mt-2 space-y-3">
                        <div>
                            <label
                                htmlFor="hr-reject-note"
                                className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200"
                            >
                                Rejection Reason / Comment{' '}
                                <span className="text-rose-600">*</span>
                            </label>
                            <textarea
                                id="hr-reject-note"
                                rows={3}
                                maxLength={500}
                                value={rejectNote}
                                onChange={(e) => {
                                    setRejectNote(e.target.value);
                                    if (rejectError) {
                                        setRejectError('');
                                    }
                                }}
                                placeholder="e.g. Please re-upload a clearer copy showing all four corners, or correct your SSN / emergency contact..."
                                className={`w-full rounded-xl border bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white ${
                                    rejectError
                                        ? 'border-rose-400 focus:border-rose-500'
                                        : 'border-slate-300 focus:border-sky-500 dark:border-slate-700'
                                }`}
                            />
                            {rejectError && (
                                <p className="mt-1 text-[11px] font-semibold text-rose-600">
                                    {rejectError}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={submittingReject}
                                onClick={() => setRejectTarget(null)}
                                className="h-9 rounded-xl text-xs font-semibold"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={
                                    submittingReject || !rejectNote.trim()
                                }
                                className="h-9 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
                            >
                                {submittingReject
                                    ? 'Sending...'
                                    : 'Send Back with Note'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* In-App File Preview & Quick Approval Modal */}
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
                                                const docToReject = previewDoc;
                                                setPreviewDoc(null);
                                                openRejectModal(docToReject);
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


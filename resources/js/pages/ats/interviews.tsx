import { checklist } from '@/routes/ats/onboarding';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    Award,
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Copy,
    Download,
    ExternalLink,
    Eye,
    FileCheck2,
    FileText,
    Globe,
    GraduationCap,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    Search,
    Send,
    Settings,
    ShieldCheck,
    Star,
    Trash2,
    Upload,
    User,
    UserCheck,
    Users,
    Video,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlassTabs } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import { SignaturePad } from '@/components/signature-pad';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { withDollarSign } from '@/lib/currency';

interface ViolationLog {
    type: string;
    message: string;
    timestamp: string;
}

interface AssessmentSummary {
    department: string | null;
    scored_marks: number;
    total_marks: number;
    percentage: number;
    passed: boolean;
    submitted: boolean;
    submitted_at: string | null;
    violations_count: number;
    flagged_for_cheating: boolean;
    violation_logs?: ViolationLog[];
}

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

interface CategoryScoreItem {
    category: string;
    scored: number;
    total: number;
    percent: number;
}

interface ActivityLogItem {
    id: number;
    action: string;
    time: string;
}

interface InterviewEvaluationItem {
    id: number;
    user_id: number;
    evaluator_name: string;
    evaluator_role: string;
    rating: number;
    recommendation: 'strong_hire' | 'hire' | 'hold' | 'reject' | null;
    hr_notes: string | null;
    evaluated_at: string | null;
    is_current_user: boolean;
}

interface InterviewItem {
    ulid: string;
    interview_type: 'in_person' | 'video';
    scheduled_at: string;
    scheduled_at_iso: string;
    location_or_link: string;
    interviewer_name: string;
    instructions: string | null;
    status: 'scheduled' | 'completed' | 'cancelled';
    rating: number | null;
    average_rating: number | null;
    evaluations_count: number;
    recommendation: 'strong_hire' | 'hire' | 'hold' | 'reject' | null;
    hr_notes: string | null;
    evaluated_at: string | null;
    evaluations: InterviewEvaluationItem[];
    current_user_evaluation: InterviewEvaluationItem | null;
}

interface LatestInterviewSummary {
    interview_type: 'in_person' | 'video';
    scheduled_at: string;
    status: string;
    rating: number | null;
    recommendation: string | null;
}

interface OfferLetterDetail {
    ulid: string;
    company_name: string;
    company_address: string;
    company_logo_url: string | null;
    candidate_name: string;
    position_title: string;
    property_name: string;
    employment_type: string;
    compensation: string;
    pay_frequency: string;
    start_date: string;
    start_date_formatted: string;
    expiration_date: string;
    reporting_to: string;
    benefits_summary: string;
    letter_body: string;
    hr_signer_name: string;
    hr_signer_title: string;
    hr_signature_data: string | null;
    attachment_name: string | null;
    attachment_url: string | null;
    document_url: string;
    status: string;
    sent_at: string | null;
    signed_at: string | null;
    signature_type: string | null;
    signature_name: string | null;
    signature_data: string | null;
    signature_hash: string | null;
}

interface CandidateDetail {
    ulid: string;
    candidate_name: string;
    initials: string;
    avatar_url: string | null;
    email: string;
    phone: string;
    location: string;
    position: string;
    property_name: string;
    property_address: string;
    stage: string;
    stage_label: string;
    status: string;
    status_label: string;
    source_portal: string;
    salary: string;
    skill_tags: string[];
    start_date: string;
    applied_at: string;
    offer_approved: boolean;
    offer_approved_at: string | null;
    offer_signature: string | null;
    offer_letter: OfferLetterDetail | null;
    applicant_signature: string | null;
    applicant_signature_data: string | null;
    application_signed_at: string | null;
    willing_to_work_overtime: boolean;
    legally_authorized_us: boolean;
    has_valid_drivers_license: boolean;
    employment_type: string;
    invite_url: string | null;
    has_portal_account: boolean;
    interview_cleared?: boolean;
    assessment: AssessmentSummary | null;
    category_breakdown: CategoryScoreItem[];
    activity_logs: ActivityLogItem[];
    educations: Array<{
        id: number;
        level: string;
        institution: string;
        degree: string;
    }>;
    employments: Array<{
        id: number;
        company: string;
        title: string;
        dates: string;
    }>;
    references: Array<{
        id: number;
        name: string;
        relationship: string;
        phone: string;
    }>;
    documents: CandidateDocumentItem[];
    interviews: InterviewItem[];
}

interface CandidateListItem {
    ulid: string;
    name: string;
    initials: string;
    avatar_url: string | null;
    email: string;
    phone: string;
    position: string;
    property_name: string;
    property_address: string;
    stage: string;
    stage_label: string;
    status: string;
    status_label: string;
    source_portal: string;
    applied_at: string;
    assessment: AssessmentSummary | null;
    latest_interview: LatestInterviewSummary | null;
}

interface Props {
    selected: CandidateDetail | null;
    candidateList: CandidateListItem[];
    flashInviteLink?: string | null;
    indeedEnabled?: boolean;
}

const AVATAR_TONES = [
    'from-sky-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-600',
    'from-violet-500 to-purple-600',
    'from-rose-500 to-pink-600',
    'from-cyan-500 to-blue-600',
];

function CandidateAvatar({
    name,
    initials,
    avatarUrl,
    size = 'sm',
}: {
    name: string;
    initials: string;
    avatarUrl: string | null;
    size?: 'sm' | 'lg';
}) {
    const toneIndex =
        name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
        AVATAR_TONES.length;
    const sizeClass =
        size === 'lg'
            ? 'h-20 w-20 text-xl ring-4 ring-slate-100'
            : 'h-10 w-10 text-xs ring-2 ring-slate-100';

    if (avatarUrl) {
        return (
            <img
                src={avatarUrl}
                alt={name}
                className={`${sizeClass} shrink-0 rounded-full object-cover shadow-xs`}
            />
        );
    }

    return (
        <div
            aria-label={name}
            className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${AVATAR_TONES[toneIndex]} font-bold tracking-wide text-white shadow-xs`}
        >
            {initials || name.slice(0, 2).toUpperCase()}
        </div>
    );
}

type EvalTab =
    | 'Overview'
    | 'Assessment'
    | 'Documents & Approvals'
    | 'Activity Timeline';

const stageRankMap: Record<string, number> = {
    application: 1,
    screening: 1,
    interview: 2,
    assessment: 3,
    offer: 4,
    onboarding: 5,
    active_employee: 6,
};

export default function Interviews({
    selected,
    candidateList,
    flashInviteLink = null,
    indeedEnabled = false,
}: Props) {
    const tabStorageKey = selected ? `ats_eval_tab_${selected.ulid}` : null;
    const [activeTab, setActiveTabState] = useState<EvalTab>(() => {
        if (typeof window !== 'undefined' && tabStorageKey) {
            const saved = window.sessionStorage.getItem(tabStorageKey);
            if (
                saved === 'Overview' ||
                saved === 'Assessment' ||
                saved === 'Documents & Approvals' ||
                saved === 'Activity Timeline'
            ) {
                return saved;
            }
        }
        return 'Overview';
    });

    const setActiveTab = (tab: EvalTab) => {
        setActiveTabState(tab);
        if (typeof window !== 'undefined' && tabStorageKey) {
            window.sessionStorage.setItem(tabStorageKey, tab);
        }
    };
    const [activeStageTab, setActiveStageTab] = useState<number>(() =>
        selected ? (stageRankMap[selected.stage] ?? 1) : 1,
    );
    useEffect(() => {
        if (selected) {
            setActiveStageTab(stageRankMap[selected.stage] ?? 1);
            if (
                selected.status === 'rejected' &&
                activeTab === 'Documents & Approvals'
            ) {
                setActiveTabState('Overview');
            }
        }
    }, [selected?.ulid, selected?.status, selected?.stage]);
    const [searchQuery, setSearchQuery] = useState('');
    const [stageFilter, setStageFilter] = useState('All');
    const [sourceTab, setSourceTab] = useState<'all' | 'indeed'>('all');
    const [deleteTarget, setDeleteTarget] = useState<{
        ulid: string;
        name: string;
    } | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [sendingInvite, setSendingInvite] = useState(false);
    const [previewDoc, setPreviewDoc] = useState<CandidateDocumentItem | null>(
        null,
    );

    // Interview Scheduling Modal state
    const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
    const [scheduleError, setScheduleError] = useState('');
    const [interviewType, setInterviewType] = useState<'in_person' | 'video'>(
        'in_person',
    );
    const [scheduledAt, setScheduledAt] = useState(() => {
        const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
        tomorrow.setHours(10, 0, 0, 0);
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}T${pad(tomorrow.getHours())}:${pad(tomorrow.getMinutes())}`;
    });
    const [locationOrLink, setLocationOrLink] = useState('');
    const [interviewerName, setInterviewerName] = useState('');
    const [interviewInstructions, setInterviewInstructions] = useState('');
    const [scheduling, setScheduling] = useState(false);

    // Interview 5-Star Evaluation state (scoped to the currently logged-in HR/Admin)
    const activeInterview = selected?.interviews[0] ?? null;
    const myInterviewEval = activeInterview?.current_user_evaluation ?? null;
    const [evalRating, setEvalRating] = useState<number>(
        myInterviewEval?.rating ?? 0,
    );
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [evalRecommendation, setEvalRecommendation] = useState<
        'strong_hire' | 'hire' | 'hold' | 'reject'
    >(myInterviewEval?.recommendation ?? 'hire');
    const [evalNotes, setEvalNotes] = useState<string>(
        myInterviewEval?.hr_notes ?? '',
    );
    const [savingEval, setSavingEval] = useState(false);
    const [editingEval, setEditingEval] = useState(false);

    // Offer Letter Studio Modal state
    const [offerModalOpen, setOfferModalOpen] = useState(false);
    const [sendingOffer, setSendingOffer] = useState(false);
    const [offerCompanyName, setOfferCompanyName] = useState(
        'Excel Residential Services',
    );
    const [offerCompanyAddress, setOfferCompanyAddress] = useState('');
    const [offerPositionTitle, setOfferPositionTitle] = useState('');
    const [offerPropertyName, setOfferPropertyName] = useState('');
    const [offerEmploymentType, setOfferEmploymentType] = useState('');
    const [offerCompensation, setOfferCompensation] = useState('');
    const [offerPayFrequency, setOfferPayFrequency] = useState('');
    const [offerStartDate, setOfferStartDate] = useState('');
    const [offerExpirationDate, setOfferExpirationDate] = useState('');
    const [offerReportingTo, setOfferReportingTo] = useState('');
    const [offerBenefits, setOfferBenefits] = useState('');
    const [offerLetterBody, setOfferLetterBody] = useState('');
    const [offerHrSignerName, setOfferHrSignerName] = useState('');
    const [offerHrSignerTitle, setOfferHrSignerTitle] = useState('');
    const [offerHrSignature, setOfferHrSignature] = useState<string | null>(
        null,
    );
    const [offerLogoFile, setOfferLogoFile] = useState<File | null>(null);
    const [offerLogoPreview, setOfferLogoPreview] = useState<string | null>(
        null,
    );
    const [offerLogoError, setOfferLogoError] = useState<string | null>(null);
    const [offerFieldErrors, setOfferFieldErrors] = useState<
        Partial<Record<'pay_frequency' | 'employment_type', string>>
    >({});
    const [offerPdfFile, setOfferPdfFile] = useState<File | null>(null);

    const openOfferStudio = () => {
        if (!selected) {
            return;
        }
        const selectedRank = stageRankMap[selected.stage] ?? 1;
        const selectedAssessmentCleared = Boolean(
            selected.assessment?.passed || selectedRank >= 4,
        );
        const selectedInterviewCleared = Boolean(
            activeInterview?.status === 'completed' || selectedRank >= 4,
        );
        const selectedRejected = Boolean(
            selected.status === 'rejected' ||
                selected.status === 'withdrawn' ||
                (activeInterview?.status === 'completed' &&
                    activeInterview?.recommendation === 'reject'),
        );
        if (
            selectedRejected ||
            !selectedAssessmentCleared ||
            !selectedInterviewCleared ||
            selected.offer_approved
        ) {
            return;
        }
        const existing = selected.offer_letter;
        const defaultBody = `Dear ${selected.candidate_name},\n\nWe are pleased to extend this formal offer of employment for the position of ${selected.position} at ${selected.property_name}. Based on your skills assessment and interview performance, we are confident you will make an immediate impact on our team.\n\nThis is an at-will employment offer subject to standard onboarding verification and completion of required employment documentation. Please review the compensation, schedule, and terms outlined above and affix your digital signature below to accept this offer.\n\nWe look forward to welcoming you to our team!`;

        setOfferCompanyName(
            existing?.company_name || 'Excel Residential Services',
        );
        setOfferCompanyAddress(
            existing?.company_address || selected.property_address || '',
        );
        setOfferPositionTitle(existing?.position_title || selected.position);
        setOfferPropertyName(existing?.property_name || selected.property_name);
        setOfferEmploymentType(existing?.employment_type ?? '');
        setOfferCompensation(existing?.compensation ?? '');
        setOfferPayFrequency(existing?.pay_frequency ?? '');
        setOfferStartDate(existing?.start_date || '');
        setOfferExpirationDate(existing?.expiration_date || '');
        setOfferReportingTo(existing?.reporting_to ?? '');
        setOfferBenefits(existing?.benefits_summary ?? '');
        setOfferLetterBody(existing?.letter_body || defaultBody);
        setOfferHrSignerName(existing?.hr_signer_name ?? '');
        setOfferHrSignerTitle(existing?.hr_signer_title ?? '');
        setOfferHrSignature(null);
        setOfferLogoFile(null);
        setOfferLogoPreview(existing?.company_logo_url ?? null);
        setOfferLogoError(null);
        setOfferFieldErrors({});
        setOfferPdfFile(null);
        setOfferModalOpen(true);
    };

    const handleSendOfferLetter = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected) {
            return;
        }
        if (!offerLogoFile && !offerLogoPreview) {
            const msg =
                'Please select a company logo before sending the offer letter.';
            setOfferLogoError(msg);
            toast.error(msg);
            return;
        }
        const fieldErrors: Partial<
            Record<'pay_frequency' | 'employment_type', string>
        > = {};
        if (!offerPayFrequency) {
            fieldErrors.pay_frequency = 'Please select a pay frequency.';
        }
        if (!offerEmploymentType) {
            fieldErrors.employment_type = 'Please select an employment type.';
        }
        if (Object.keys(fieldErrors).length > 0) {
            setOfferFieldErrors(fieldErrors);
            toast.error('Please select pay frequency and employment type.');
            return;
        }
        setOfferLogoError(null);
        setOfferFieldErrors({});
        setSendingOffer(true);
        const fd = new FormData();
        fd.append('company_name', offerCompanyName);
        fd.append('company_address', offerCompanyAddress);
        fd.append('position_title', offerPositionTitle);
        fd.append('property_name', offerPropertyName);
        fd.append('employment_type', offerEmploymentType);
        fd.append('compensation', offerCompensation);
        fd.append('pay_frequency', offerPayFrequency);
        if (offerStartDate) {
            fd.append('start_date', offerStartDate);
        }
        if (offerExpirationDate) {
            fd.append('expiration_date', offerExpirationDate);
        }
        fd.append('reporting_to', offerReportingTo);
        fd.append('benefits_summary', offerBenefits);
        fd.append('letter_body', offerLetterBody);
        fd.append('hr_signer_name', offerHrSignerName);
        fd.append('hr_signer_title', offerHrSignerTitle);
        if (offerHrSignature) {
            fd.append('hr_signature_data', offerHrSignature);
        }
        if (offerLogoFile) {
            fd.append('company_logo', offerLogoFile);
        }
        if (offerPdfFile) {
            fd.append('attachment_pdf', offerPdfFile);
        }

        router.post(`/applications/${selected.ulid}/offer-letter`, fd, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success(
                    'Offer letter published. Share the portal setup link if the candidate needs an account.',
                );
                setOfferModalOpen(false);
            },
            onError: (errors) => {
                if (errors.company_logo) {
                    setOfferLogoError(errors.company_logo);
                }
                setOfferFieldErrors({
                    pay_frequency: errors.pay_frequency,
                    employment_type: errors.employment_type,
                });
                toast.error(
                    errors.offer ??
                        Object.values(errors)[0] ??
                        'Could not send the offer letter.',
                );
            },
            onFinish: () => setSendingOffer(false),
        });
    };

    useEffect(() => {
        const latest = selected?.interviews[0] ?? null;
        const mine = latest?.current_user_evaluation ?? null;
        setEvalRating(mine?.rating ?? 0);
        setEvalRecommendation(mine?.recommendation ?? 'hire');
        setEvalNotes(mine?.hr_notes ?? '');
        setEditingEval(false);
    }, [
        selected?.ulid,
        selected?.interviews[0]?.ulid,
        selected?.interviews[0]?.current_user_evaluation?.evaluated_at,
    ]);

    const openScheduleModal = (requestedMode?: 'in_person' | 'video') => {
        const scheduled =
            activeInterview?.status === 'scheduled' ? activeInterview : null;
        const mode = requestedMode ?? scheduled?.interview_type ?? 'in_person';
        const reusableDetails =
            scheduled?.interview_type === mode ? scheduled : null;

        setScheduleError('');
        setInterviewType(mode);
        setScheduledAt(scheduled?.scheduled_at_iso ?? '');
        setInterviewerName(scheduled?.interviewer_name ?? '');
        setLocationOrLink(
            reusableDetails?.location_or_link ??
                (mode === 'in_person'
                    ? selected?.property_address ||
                      selected?.property_name ||
                      ''
                    : ''),
        );
        setInterviewInstructions(
            reusableDetails
                ? (reusableDetails.instructions ?? '')
                : mode === 'in_person'
                  ? 'Please bring a valid photo ID and arrive 10 minutes before your scheduled time at the front leasing office.'
                  : 'Please test your camera and microphone 5 minutes before joining the video call.',
        );
        setScheduleModalOpen(true);
    };

    const handleScheduleInterview = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selected) {
            return;
        }
        setScheduling(true);
        setScheduleError('');
        const form = new FormData(e.currentTarget);
        form.set('interview_type', interviewType);
        router.post(`/applications/${selected.ulid}/interviews`, form, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success(
                    interviewType === 'in_person'
                        ? 'In-Person Office Visit scheduled & candidate notified.'
                        : 'Online Video Interview scheduled & candidate notified.',
                );
                setScheduleModalOpen(false);
            },
            onError: (errors) => {
                setScheduleError(
                    Object.values(errors)[0] ??
                        'Could not schedule the interview.',
                );
            },
            onFinish: () => setScheduling(false),
        });
    };

    const handleSaveEvaluation = (
        decision: 'save_only' | 'offer' | 'reject',
        onSaved?: () => void,
    ) => {
        if (!activeInterview) {
            return;
        }
        if (evalRating < 1 || evalRating > 5) {
            toast.error('Please select a 1 to 5 star rating before saving.');
            return;
        }
        setSavingEval(true);
        router.patch(
            `/interviews/${activeInterview.ulid}/evaluate`,
            {
                rating: evalRating,
                recommendation: evalRecommendation,
                hr_notes: evalNotes,
                decision,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setEditingEval(false);
                    onSaved?.();
                    if (decision === 'offer') {
                        toast.success(
                            'Evaluation saved. Compose and send the offer letter when ready.',
                        );
                    } else if (decision === 'reject') {
                        toast.success(
                            'Evaluation saved & candidate status updated.',
                        );
                    } else {
                        toast.success(
                            'Interview star rating & HR notes saved.',
                        );
                    }
                },
                onFinish: () => setSavingEval(false),
            },
        );
    };

    // Real-time live polling (updates candidate stage, assessment score, offer signature & uploaded documents automatically)
    useEffect(() => {
        const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                router.reload({
                    only: selected ? ['selected'] : ['candidateList'],
                });
            }
        }, 10000);
        return () => window.clearInterval(timer);
    }, [selected]);

    const handleSendAssessmentInvite = (ulid: string, name: string) => {
        if (sendingInvite) {
            return;
        }
        setSendingInvite(true);
        router.post(
            `/applications/${ulid}/approve-invite`,
            {},
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () =>
                    toast.success(
                        `Assessment invite link generated & unlocked for ${name}.`,
                    ),
                onError: (errors) =>
                    toast.error(
                        errors.assessment ??
                            'Could not send assessment invite.',
                    ),
                onFinish: () => setSendingInvite(false),
            },
        );
    };

    const handleCopyInviteLink = (url: string) => {
        void navigator.clipboard?.writeText(url);
        toast.success('Candidate Portal invite link copied.');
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

    const confirmDeleteCandidate = () => {
        if (!deleteTarget) {
            return;
        }
        setDeleting(true);
        router.delete(`/applications/${deleteTarget.ulid}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    `Deleted ${deleteTarget.name} and all associated records.`,
                );
                setDeleteTarget(null);
            },
            onFinish: () => setDeleting(false),
        });
    };

    const deleteModal = (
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
                        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <DialogTitle>
                        Delete Candidate &amp; All Records?
                    </DialogTitle>
                    <DialogDescription className="text-xs leading-relaxed">
                        This will permanently remove{' '}
                        <strong className="text-slate-900">
                            {deleteTarget?.name}
                        </strong>{' '}
                        and all associated data: application form, skills
                        assessment attempts, uploaded onboarding documents,
                        notifications, and candidate portal login. This action
                        cannot be undone.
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
                        onClick={confirmDeleteCandidate}
                        className="rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                        <Trash2
                            className="mr-1.5 h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        {deleting ? 'Deleting...' : 'Permanently Delete'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );

    // =========================================================================
    // VIEW A: ALL CANDIDATES TABLE (/interviews)
    // =========================================================================
    if (!selected) {
        const activeSourceTab = indeedEnabled ? sourceTab : 'all';
        const indeedCandidates = candidateList.filter(
            (c) => c.source_portal === 'indeed',
        );
        const scopedCandidates =
            activeSourceTab === 'indeed' ? indeedCandidates : candidateList;

        const stages = Array.from(
            new Set(scopedCandidates.map((c) => c.stage_label)),
        );
        const filteredCandidates = scopedCandidates.filter((c) => {
            const matchesStage =
                stageFilter === 'All' || c.stage_label === stageFilter;
            if (!matchesStage) {
                return false;
            }
            if (!searchQuery.trim()) {
                return true;
            }
            const term = searchQuery.toLowerCase();
            return (
                c.name.toLowerCase().includes(term) ||
                c.email.toLowerCase().includes(term) ||
                c.position.toLowerCase().includes(term) ||
                c.property_name.toLowerCase().includes(term)
            );
        });

        const passedCount = scopedCandidates.filter(
            (c) => c.assessment?.passed,
        ).length;
        const interviewStageCount = scopedCandidates.filter(
            (c) => c.stage === 'interview' || c.stage === 'offer',
        ).length;

        return (
            <div>
                <Head title="Applications & Selection" />
                <AtsHeroBanner
                    badge="Stage 04 · Applications & Selection"
                    title="Applications & Candidate Selection"
                    subtitle="Live candidate pipeline table. Click any candidate to open their real-time evaluation, assessment breakdown, offer controls, and document approvals."
                    actions={
                        <Link
                            href="/permissions?tab=portals"
                            title="Manage Indeed & Portal Integration Settings"
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                        >
                            <Settings
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            Indeed Settings
                        </Link>
                    }
                />

                <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                    {/* Applications Source Tabs + Settings Gear */}
                    <div className="ats-surface flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                        <div
                            role="tablist"
                            aria-label="Application source tabs"
                            className="flex flex-wrap items-center gap-2"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeSourceTab === 'all'}
                                onClick={() => {
                                    setSourceTab('all');
                                    setStageFilter('All');
                                }}
                                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                    activeSourceTab === 'all'
                                        ? 'bg-[#0B3B49] text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                }`}
                            >
                                All Applications
                                <span
                                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                        activeSourceTab === 'all'
                                            ? 'bg-white/20 text-white'
                                            : 'bg-white text-slate-700'
                                    }`}
                                >
                                    {candidateList.length}
                                </span>
                            </button>

                            {indeedEnabled && (
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeSourceTab === 'indeed'}
                                    onClick={() => {
                                        setSourceTab('indeed');
                                        setStageFilter('All');
                                    }}
                                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                        activeSourceTab === 'indeed'
                                            ? 'bg-blue-700 text-white shadow-xs'
                                            : 'bg-blue-50 text-blue-800 ring-1 ring-blue-200 hover:bg-blue-100/80'
                                    }`}
                                >
                                    <Globe
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    Indeed
                                    <span
                                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                            activeSourceTab === 'indeed'
                                                ? 'bg-white/20 text-white'
                                                : 'bg-white text-blue-700'
                                        }`}
                                    >
                                        {indeedCandidates.length}
                                    </span>
                                </button>
                            )}
                        </div>

                        <Link
                            href="/permissions?tab=portals"
                            title="Configure Indeed & Job Portal Integrations"
                            aria-label="Configure Indeed & Job Portal Integrations"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Settings
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="ats-surface flex items-center justify-between p-5">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Total Candidates
                                </p>
                                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
                                    {candidateList.length}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                <User className="h-5 w-5" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="ats-surface flex items-center justify-between p-5">
                            <div>
                                <p className="text-xs font-semibold text-slate-500">
                                    Passed Assessment
                                </p>
                                <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-600">
                                    {passedCount}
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
                                    In Interview / Offer Stage
                                </p>
                                <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900">
                                    {interviewStageCount}
                                </p>
                            </div>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                                <Calendar
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                    </div>

                    {scopedCandidates.length === 0 ? (
                        <div className="ats-surface px-6 py-16 text-center">
                            {activeSourceTab === 'indeed' ? (
                                <>
                                    <Globe
                                        className="mx-auto h-10 w-10 text-blue-300"
                                        aria-hidden="true"
                                    />
                                    <h2 className="mt-3 text-base font-bold text-slate-900">
                                        No Indeed applications received yet
                                    </h2>
                                    <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                        Indeed integration is enabled. Once
                                        candidates apply via your Indeed Apply
                                        webhook, they will appear here
                                        automatically.
                                    </p>
                                    <div className="mt-5 flex justify-center gap-2">
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                            className="rounded-xl"
                                        >
                                            <Link href="/permissions?tab=portals">
                                                <Settings className="mr-1.5 h-3.5 w-3.5" />
                                                View Indeed Webhook Settings
                                            </Link>
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <Calendar
                                        className="mx-auto h-10 w-10 text-slate-300"
                                        aria-hidden="true"
                                    />
                                    <h2 className="mt-3 text-base font-bold text-slate-900">
                                        No candidates yet
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Once an applicant submits the Employment
                                        Application Form, they will appear here
                                        automatically.
                                    </p>
                                    <div className="mt-5 flex justify-center gap-2">
                                        <Button
                                            asChild
                                            size="sm"
                                            className="bg-[#081726] text-white"
                                        >
                                            <Link href="/screening-form">
                                                Open Application Form
                                            </Link>
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <section className="ats-surface overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setStageFilter('All')}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                            stageFilter === 'All'
                                                ? 'bg-[#0B3B49] text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                        }`}
                                    >
                                        All ({scopedCandidates.length})
                                    </button>
                                    {stages.map((st) => (
                                        <button
                                            key={st}
                                            type="button"
                                            onClick={() => setStageFilter(st)}
                                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                                stageFilter === st
                                                    ? 'bg-[#0B3B49] text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                            }`}
                                        >
                                            {st}
                                        </button>
                                    ))}
                                </div>
                                <div className="relative w-full sm:w-72">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Search candidate, position, property..."
                                        className="h-9 rounded-lg pl-9 text-xs"
                                    />
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                Candidate
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Position &amp; Property
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Stage
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Assessment Score
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Interview &amp; Rating
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Applied
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredCandidates.map((row) => (
                                            <tr
                                                key={row.ulid}
                                                onClick={() =>
                                                    router.get(
                                                        `/interviews/${row.ulid}`,
                                                    )
                                                }
                                                className="cursor-pointer transition-colors hover:bg-slate-50/80"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <CandidateAvatar
                                                            name={row.name}
                                                            initials={
                                                                row.initials
                                                            }
                                                            avatarUrl={
                                                                row.avatar_url
                                                            }
                                                            size="sm"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-slate-900">
                                                                {row.name}
                                                            </p>
                                                            <p className="truncate text-[11px] text-slate-500">
                                                                {row.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-medium text-slate-800">
                                                        {row.position}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {row.property_name}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                                            {row.stage_label}
                                                        </span>
                                                        {row.status ===
                                                            'rejected' && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
                                                                <XCircle className="h-3 w-3" />
                                                                Rejected
                                                            </span>
                                                        )}
                                                        {row.status ===
                                                            'withdrawn' && (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                                                Withdrawn
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {row.assessment &&
                                                    row.assessment.submitted ? (
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            <span
                                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                                                                    row
                                                                        .assessment
                                                                        .passed
                                                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                                                }`}
                                                            >
                                                                {
                                                                    row
                                                                        .assessment
                                                                        .scored_marks
                                                                }
                                                                /
                                                                {
                                                                    row
                                                                        .assessment
                                                                        .total_marks
                                                                }{' '}
                                                                (
                                                                {
                                                                    row
                                                                        .assessment
                                                                        .percentage
                                                                }
                                                                %)
                                                            </span>
                                                            {row.assessment
                                                                .flagged_for_cheating && (
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                                                    <AlertTriangle className="h-3 w-3" />
                                                                    Flagged
                                                                </span>
                                                            )}
                                                        </div>
                                                    ) : row.assessment ? (
                                                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                                                            In Progress
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            Not taken
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {row.latest_interview ? (
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-1.5">
                                                                <span
                                                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                                        row
                                                                            .latest_interview
                                                                            .interview_type ===
                                                                        'in_person'
                                                                            ? 'bg-indigo-50 text-indigo-700'
                                                                            : 'bg-sky-50 text-sky-700'
                                                                    }`}
                                                                >
                                                                    {row
                                                                        .latest_interview
                                                                        .interview_type ===
                                                                    'in_person'
                                                                        ? 'Office Visit'
                                                                        : 'Video Call'}
                                                                </span>
                                                                {row
                                                                    .latest_interview
                                                                    .rating !==
                                                                    null && (
                                                                    <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-bold text-amber-600">
                                                                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                                                                        {
                                                                            row
                                                                                .latest_interview
                                                                                .rating
                                                                        }
                                                                        /5
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-[11px] text-slate-500">
                                                                {
                                                                    row
                                                                        .latest_interview
                                                                        .scheduled_at
                                                                }
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            Not scheduled
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-slate-500">
                                                    {row.applied_at}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <a
                                                            href={`/applications/${row.ulid}/pdf`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            onClick={(e) =>
                                                                e.stopPropagation()
                                                            }
                                                            title="View Application PDF"
                                                            aria-label={`View application PDF for ${row.name}`}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                                        >
                                                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                                            PDF
                                                        </a>
                                                        <Link
                                                            href={`/interviews/${row.ulid}`}
                                                            onClick={(e) =>
                                                                e.stopPropagation()
                                                            }
                                                            className="inline-flex items-center gap-1 rounded-lg bg-[#0B3B49] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#082c36]"
                                                        >
                                                            Open Evaluation
                                                            <ChevronRight className="h-3.5 w-3.5" />
                                                        </Link>
                                                        <Button
                                                            type="button"
                                                            size="icon"
                                                            variant="outline"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setDeleteTarget(
                                                                    {
                                                                        ulid: row.ulid,
                                                                        name: row.name,
                                                                    },
                                                                );
                                                            }}
                                                            title="Delete candidate and all records"
                                                            className="h-8 w-8 rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}
                </div>
                {deleteModal}
            </div>
        );
    }

    // =========================================================================
    // VIEW B: REAL-TIME CANDIDATE EVALUATION & APPROVAL WORKSPACE (/interviews/{ulid})
    // =========================================================================
    const candidate = selected;
    const currentIndex = candidateList.findIndex(
        (c) => c.ulid === candidate.ulid,
    );
    const prevCandidate =
        currentIndex > 0 ? candidateList[currentIndex - 1] : null;
    const nextCandidate =
        currentIndex >= 0 && currentIndex < candidateList.length - 1
            ? candidateList[currentIndex + 1]
            : null;

    const currentRank = stageRankMap[candidate.stage] ?? 1;
    const interviewCleared = Boolean(
        activeInterview?.status === 'completed' || currentRank >= 4,
    );
    const assessmentClearedOrBeyond = Boolean(
        candidate.assessment?.passed || currentRank >= 4,
    );
    const isRejected = Boolean(
        candidate.status === 'rejected' ||
            (activeInterview?.status === 'completed' &&
                activeInterview?.recommendation === 'reject'),
    );
    const isClosed = isRejected || candidate.status === 'withdrawn';
    const canSendOffer = Boolean(
        !isClosed &&
            interviewCleared &&
            assessmentClearedOrBeyond &&
            !candidate.offer_approved,
    );
    const offerLockReason = isRejected
        ? 'This candidate was rejected in the interview. An offer letter cannot be sent.'
        : candidate.status === 'withdrawn'
          ? 'This application has been withdrawn.'
          : candidate.offer_approved
            ? 'Offer has already been signed by the candidate.'
            : !interviewCleared
              ? 'Complete the interview step before sending an offer.'
              : !assessmentClearedOrBeyond
                ? 'Complete and pass the assessment step before sending an offer.'
                : '';
    const verifiedDocsCount = candidate.documents.filter(
        (d) => d.status === 'verified',
    ).length;

    const pipelineSteps = [
        {
            rank: 1,
            title: 'Application',
            meta: candidate.applied_at
                ? `Applied ${candidate.applied_at}`
                : 'Submitted',
        },
        {
            rank: 2,
            title: 'Interview',
            meta:
                isRejected && currentRank === 2
                    ? 'Rejected'
                    : interviewCleared
                      ? activeInterview?.evaluations_count
                          ? `${activeInterview.average_rating ?? activeInterview.rating ?? 0}/5 (${activeInterview.evaluations_count} review${activeInterview.evaluations_count === 1 ? '' : 's'})`
                          : 'Cleared'
                      : currentRank === 2
                        ? 'Active Stage'
                        : 'Upcoming',
        },
        {
            rank: 3,
            title: 'Assessment',
            meta:
                candidate.assessment && candidate.assessment.submitted
                    ? `${candidate.assessment.scored_marks}/${candidate.assessment.total_marks} (${candidate.assessment.percentage}%)`
                    : currentRank === 3
                      ? 'Invite Active'
                      : currentRank > 3
                        ? 'Cleared'
                        : 'Pending',
        },
        {
            rank: 4,
            title: 'Offer & Sign',
            meta: candidate.offer_approved
                ? 'Signed by Candidate'
                : currentRank === 4
                  ? 'Awaiting E-Sign'
                  : currentRank > 4
                    ? 'Accepted'
                    : 'Locked',
        },
        {
            rank: 5,
            title: 'Onboarding',
            meta:
                candidate.documents.length > 0
                    ? `${verifiedDocsCount}/${candidate.documents.length} Docs Verified`
                    : currentRank === 5
                      ? 'Awaiting Docs'
                      : 'Locked',
        },
        {
            rank: 6,
            title: 'Active Employee',
            meta: currentRank >= 6 ? 'Active' : 'Pending Clearance',
        },
    ];

    const visiblePipelineSteps = isRejected
        ? pipelineSteps.filter((step) => step.rank <= currentRank)
        : pipelineSteps;

    const stepperGridCols =
        visiblePipelineSteps.length === 1
            ? 'lg:grid-cols-1'
            : visiblePipelineSteps.length === 2
              ? 'lg:grid-cols-2'
              : visiblePipelineSteps.length === 3
                ? 'lg:grid-cols-3'
                : visiblePipelineSteps.length === 4
                  ? 'lg:grid-cols-4'
                  : visiblePipelineSteps.length === 5
                    ? 'lg:grid-cols-5'
                    : 'lg:grid-cols-6';

    const tabs: Array<{ id: EvalTab; label: string; count?: number }> = [
        { id: 'Overview', label: 'Overview & Approvals' },
        { id: 'Assessment', label: 'Skills Assessment' },
        ...(!isRejected || currentRank >= 5
            ? [
                  {
                      id: 'Documents & Approvals' as EvalTab,
                      label: 'Documents & Approvals',
                      count: candidate.documents.length,
                  },
              ]
            : []),
        {
            id: 'Activity Timeline',
            label: 'Activity Timeline',
            count: candidate.activity_logs.length,
        },
    ];

    return (
        <div>
            <Head
                title={`Candidate Evaluation — ${candidate.candidate_name}`}
            />

            <AtsHeroBanner
                badge="Candidate Evaluation"
                title="Interview & Offer Management"
                subtitle="Real-time candidate tracking, skills assessment results, stage approvals, offer issuance, and onboarding document verification."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/interviews"
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                        >
                            <ArrowLeft
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            All Candidates
                        </Link>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                                setDeleteTarget({
                                    ulid: candidate.ulid,
                                    name: candidate.candidate_name,
                                })
                            }
                            className="h-9 rounded-xl border border-rose-400/30 bg-rose-500/20 text-xs font-semibold text-rose-100 hover:bg-rose-600 hover:text-white"
                        >
                            <Trash2
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                            Delete Candidate
                        </Button>
                    </div>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Active Invite Link Banner */}
                {(flashInviteLink || candidate.invite_url) &&
                    !candidate.assessment?.passed && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-emerald-900">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>Candidate Portal setup link</span>
                            <code className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] text-emerald-800">
                                {flashInviteLink ?? candidate.invite_url}
                            </code>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() =>
                                handleCopyInviteLink(
                                    (flashInviteLink ?? candidate.invite_url)!,
                                )
                            }
                            className="h-8 rounded-xl bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                            Copy Invite Link
                        </Button>
                    </div>
                )}

                {/* Candidate Identity Header + Clean 4-Tab Bar */}
                <section className="ats-surface overflow-hidden p-6">
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                            <CandidateAvatar
                                name={candidate.candidate_name}
                                initials={candidate.initials}
                                avatarUrl={candidate.avatar_url}
                                size="lg"
                            />
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                        {candidate.candidate_name}
                                    </h2>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                            isRejected
                                                ? 'bg-slate-100 text-slate-600 ring-slate-200'
                                                : 'bg-sky-50 text-sky-800 ring-sky-200'
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${isRejected ? 'bg-slate-400' : 'bg-sky-500'}`}
                                        />
                                        {candidate.stage_label}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                            isRejected
                                                ? 'bg-rose-50 text-rose-700 ring-rose-200'
                                                : candidate.status ===
                                                    'withdrawn'
                                                  ? 'bg-slate-100 text-slate-700 ring-slate-200'
                                                  : candidate.status ===
                                                        'completed' ||
                                                      candidate.status ===
                                                          'offer_accepted'
                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                    : 'bg-amber-50 text-amber-700 ring-amber-200'
                                        }`}
                                    >
                                        {isRejected && (
                                            <XCircle
                                                className="h-3 w-3"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {isRejected
                                            ? 'Rejected'
                                            : candidate.status_label}
                                    </span>
                                </div>
                                <p className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                                    <Briefcase className="h-4 w-4 text-slate-400" />
                                    {candidate.position} —{' '}
                                    {candidate.property_name}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Mail className="h-3.5 w-3.5" />{' '}
                                        {candidate.email}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Phone className="h-3.5 w-3.5" />{' '}
                                        {candidate.phone}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5" />{' '}
                                        {candidate.location}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {candidate.assessment &&
                                    candidate.assessment.submitted ? (
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ring-1 ${
                                                candidate.assessment.passed
                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                    : 'bg-rose-50 text-rose-700 ring-rose-200'
                                            }`}
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Assessment:{' '}
                                            {candidate.assessment.scored_marks}/
                                            {candidate.assessment.total_marks} (
                                            {candidate.assessment.percentage}%)
                                            ·{' '}
                                            {candidate.assessment.passed
                                                ? 'Passed'
                                                : 'Failed'}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                                            <Clock className="h-3.5 w-3.5" />
                                            Assessment:{' '}
                                            {candidate.assessment
                                                ? 'In Progress'
                                                : 'Not Taken'}
                                        </span>
                                    )}
                                    {activeInterview?.rating !== null &&
                                        activeInterview?.rating !==
                                            undefined && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                                                Interview:{' '}
                                                {activeInterview.rating}/5
                                            </span>
                                        )}
                                    {candidate.assessment
                                        ?.flagged_for_cheating && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                                            <AlertTriangle className="h-3.5 w-3.5" />
                                            {
                                                candidate.assessment
                                                    .violations_count
                                            }{' '}
                                            Violation(s)
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Controls: Smart Stage-Aware Primary Action + Candidate Switcher */}
                        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
                            {!assessmentClearedOrBeyond &&
                                    !isClosed &&
                                    candidate.interview_cleared && (
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={sendingInvite}
                                    onClick={() =>
                                        handleSendAssessmentInvite(
                                            candidate.ulid,
                                            candidate.candidate_name,
                                        )
                                    }
                                    className="h-9 rounded-xl bg-[#0B3B49] px-3.5 text-xs font-semibold text-white hover:bg-[#082c36]"
                                >
                                    {sendingInvite ? (
                                        <>
                                            <Loader2
                                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                aria-hidden="true"
                                            />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-1.5 h-3.5 w-3.5" />
                                            {candidate.has_portal_account
                                                ? 'Re-Send Assessment Link'
                                                : 'Send Assessment Link'}
                                        </>
                                    )}
                                </Button>
                            )}

                            {!interviewCleared && !isClosed && (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => openScheduleModal()}
                                    className="h-9 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white hover:bg-amber-700"
                                >
                                    <Calendar className="mr-1.5 h-3.5 w-3.5" />
                                    {activeInterview?.status === 'scheduled'
                                        ? 'Reschedule Interview'
                                        : 'Schedule Interview'}
                                </Button>
                            )}

                            {canSendOffer && (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={openOfferStudio}
                                    className="h-9 rounded-xl bg-[#0B3B49] px-3.5 text-xs font-semibold text-white hover:bg-[#082c36]"
                                >
                                    <Award className="mr-1.5 h-3.5 w-3.5" />
                                    {candidate.offer_letter
                                        ? 'Edit & Re-Send Offer'
                                        : 'Compose & Send Offer'}
                                </Button>
                            )}

                            {candidate.offer_letter && (
                                <Button
                                    asChild
                                    size="sm"
                                    variant="outline"
                                    className="h-9 rounded-xl px-3.5 text-xs font-semibold"
                                >
                                    <a
                                        href={
                                            candidate.offer_letter.document_url
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <FileText className="mr-1.5 h-3.5 w-3.5 text-sky-600" />
                                        {candidate.offer_approved
                                            ? 'Signed Offer PDF'
                                            : 'Preview Offer PDF'}
                                    </a>
                                </Button>
                            )}

                            {candidate.stage === 'onboarding' && (
                                <Button
                                    asChild
                                    size="sm"
                                    className="h-9 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                                >
                                    <Link href={checklist(candidate.ulid)}>
                                        <UserCheck className="mr-1.5 h-3.5 w-3.5" />
                                        Review Onboarding Checklist
                                    </Link>
                                </Button>
                            )}

                            {/* Compact Candidate Index + Prev/Next Switcher */}
                            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    disabled={!prevCandidate}
                                    title={
                                        prevCandidate
                                            ? `Previous: ${prevCandidate.name}`
                                            : 'First candidate'
                                    }
                                    onClick={() =>
                                        prevCandidate &&
                                        router.get(
                                            `/interviews/${prevCandidate.ulid}`,
                                        )
                                    }
                                    className="h-8 w-8 rounded-lg"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <span className="px-1.5 font-mono text-[11px] font-semibold text-slate-500">
                                    {currentIndex + 1}/{candidateList.length}
                                </span>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    disabled={!nextCandidate}
                                    title={
                                        nextCandidate
                                            ? `Next: ${nextCandidate.name}`
                                            : 'Last candidate'
                                    }
                                    onClick={() =>
                                        nextCandidate &&
                                        router.get(
                                            `/interviews/${nextCandidate.ulid}`,
                                        )
                                    }
                                    className="h-8 w-8 rounded-lg"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Liquid Glass 4-Tab Bar */}
                    <div className="mt-5 overflow-x-auto border-t border-slate-100 pt-4">
                        <GlassTabs
                            aria-label="Candidate evaluation tabs"
                            value={activeTab}
                            onValueChange={(value) =>
                                setActiveTab(value as EvalTab)
                            }
                            options={tabs.map((tab) => ({
                                value: tab.id,
                                label:
                                    tab.count !== undefined
                                        ? `${tab.label} (${tab.count})`
                                        : tab.label,
                            }))}
                        />
                    </div>
                </section>

                {/* ========================================================= */}
                {/* TAB 1: OVERVIEW & REAL-TIME STAGE APPROVALS               */}
                {/* ========================================================= */}
                {activeTab === 'Overview' && (
                    <div className="space-y-5">
                        {/* Live 6-Stage Candidate Progress Stepper */}
                        <section className="ats-surface px-6 py-5">
                            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                        Live Candidate Lifecycle Progress
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        {isRejected
                                            ? 'Application closed — candidate rejected'
                                            : 'Click any stage to inspect or approve'}
                                    </p>
                                </div>
                                <span className="text-xs font-semibold text-slate-600">
                                    {isRejected ? (
                                        <>
                                            Stage {currentRank} ·{' '}
                                            <strong className="text-rose-700">
                                                Rejected
                                            </strong>
                                        </>
                                    ) : (
                                        <>
                                            Stage {currentRank} of 6 ·{' '}
                                            <strong className="text-slate-900">
                                                {candidate.stage_label}
                                            </strong>
                                        </>
                                    )}
                                </span>
                            </div>
                            <div
                                role="tablist"
                                aria-label="Candidate lifecycle stages"
                                className={`grid gap-3 sm:grid-cols-2 ${stepperGridCols}`}
                            >
                                {visiblePipelineSteps.map((step) => {
                                    const isRejectedStep =
                                        isRejected && step.rank === currentRank;
                                    const isDone =
                                        !isRejectedStep &&
                                        (currentRank > step.rank ||
                                            (step.rank === 6 &&
                                                currentRank === 6) ||
                                            (step.rank === 4 &&
                                                candidate.offer_approved));
                                    const isCurrent =
                                        !isDone &&
                                        !isRejectedStep &&
                                        currentRank === step.rank;
                                    const isSelected =
                                        activeStageTab === step.rank;
                                    const isLocked =
                                        !isDone &&
                                        !isCurrent &&
                                        !isRejectedStep &&
                                        step.rank > currentRank;

                                    return (
                                        <button
                                            key={step.title}
                                            type="button"
                                            role="tab"
                                            aria-selected={isSelected}
                                            onClick={() =>
                                                setActiveStageTab(step.rank)
                                            }
                                            className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none ${
                                                isRejectedStep
                                                    ? 'border-rose-300 bg-rose-50/70 ring-1 ring-rose-200'
                                                    : isSelected
                                                      ? 'border-sky-500 bg-sky-50/70 shadow-xs ring-2 ring-sky-400/35 dark:border-sky-400 dark:bg-sky-500/15'
                                                      : isDone
                                                        ? 'border-emerald-200/80 bg-emerald-50/40 hover:border-emerald-300'
                                                        : isCurrent
                                                          ? 'border-amber-300 bg-amber-50/70 hover:border-amber-400'
                                                          : isLocked
                                                            ? 'border-slate-200/70 bg-slate-50/40 opacity-75 hover:opacity-100'
                                                            : 'border-slate-200/70 bg-slate-50/40 opacity-75 hover:opacity-100'
                                            }`}
                                        >
                                            <div
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                                    isRejectedStep
                                                        ? 'bg-rose-600 text-white'
                                                        : isDone
                                                          ? 'bg-emerald-600 text-white'
                                                          : isCurrent
                                                            ? 'bg-amber-500 text-white ring-4 ring-amber-200/70'
                                                            : isSelected
                                                              ? 'bg-sky-600 text-white'
                                                              : 'bg-slate-200 text-slate-500'
                                                }`}
                                            >
                                                {isRejectedStep ? (
                                                    <XCircle
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : isDone ? (
                                                    <CheckCircle2
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                ) : isLocked ? (
                                                    <Lock
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    step.rank
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-bold text-slate-900">
                                                    {step.title}
                                                </p>
                                                <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                                                    {step.meta}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Step-Wise Workspace Panels */}
                        {activeStageTab === 1 && (
                            <div role="tabpanel" className="space-y-5">
                                <section className="ats-surface flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Step 1 · Application Review
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            Review the submitted details below, then
                                            schedule the interview. The skills assessment
                                            unlocks after the interview is cleared.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {interviewCleared || currentRank >= 2 ? (
                                            <>
                                                <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 text-xs font-semibold text-emerald-800">
                                                    <CheckCircle2
                                                        className="h-4 w-4 shrink-0 text-emerald-600"
                                                        aria-hidden="true"
                                                    />
                                                    Application Reviewed
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setActiveStageTab(2)
                                                    }
                                                    className="h-9 rounded-xl text-xs font-semibold"
                                                >
                                                    Next: Interview
                                                </Button>
                                            </>
                                        ) : isClosed ? null : (
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => openScheduleModal()}
                                                className="h-9 rounded-xl bg-[#0B3B49] text-xs font-semibold text-white hover:bg-[#082c36]"
                                            >
                                                <Calendar
                                                    className="mr-1.5 h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                                {activeInterview?.status === 'scheduled'
                                                    ? 'Reschedule Interview'
                                                    : 'Approve & Schedule Interview'}
                                            </Button>
                                        )}
                                    </div>
                                </section>

                                {/* Real Candidate Application Details */}
                                <section className="ats-surface space-y-5 p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Submitted Application Details
                                        </h3>
                                        <a
                                            href={`/applications/${candidate.ulid}/pdf`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                        >
                                            <FileText className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                                            View Application PDF
                                            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                                        </a>
                                    </div>

                                    <dl className="grid gap-3 text-xs sm:grid-cols-2">
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                            <dt className="text-slate-500">
                                                Target Compensation
                                            </dt>
                                            <dd className="mt-0.5 font-bold text-slate-900">
                                                {withDollarSign(
                                                    candidate.salary,
                                                )}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                            <dt className="text-slate-500">
                                                Available Start Date
                                            </dt>
                                            <dd className="mt-0.5 font-bold text-slate-900">
                                                {candidate.start_date}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                            <dt className="text-slate-500">
                                                Source Channel
                                            </dt>
                                            <dd className="mt-0.5 font-bold text-slate-900 uppercase">
                                                {candidate.source_portal.replace(
                                                    '_',
                                                    ' ',
                                                )}
                                            </dd>
                                        </div>
                                        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                                            <dt className="text-slate-500">
                                                Work Eligibility
                                            </dt>
                                            <dd className="mt-0.5 font-bold text-slate-900">
                                                {candidate.legally_authorized_us
                                                    ? 'Authorized (US)'
                                                    : 'Requires Review'}
                                                {candidate.has_valid_drivers_license
                                                    ? ' · Valid License'
                                                    : ''}
                                            </dd>
                                        </div>
                                    </dl>

                                    {/* Applicant Application E-Signature */}
                                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                                        <p className="flex items-center gap-1.5 font-bold text-slate-700">
                                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                                            Application E-Signature
                                        </p>
                                        {candidate.applicant_signature_data ||
                                        candidate.applicant_signature ? (
                                            <div className="mt-2 space-y-1.5">
                                                {candidate.applicant_signature_data && (
                                                    <img
                                                        data-signature-surface=""
                                                        src={
                                                            candidate.applicant_signature_data
                                                        }
                                                        alt="Applicant signature"
                                                        className="max-h-16 w-auto rounded-lg border border-slate-200 bg-white object-contain p-1"
                                                    />
                                                )}
                                                <p className="font-semibold text-slate-900">
                                                    {candidate.applicant_signature ||
                                                        candidate.candidate_name}
                                                </p>
                                                <p className="text-[11px] text-slate-500">
                                                    {candidate.application_signed_at
                                                        ? `Signed ${candidate.application_signed_at}`
                                                        : 'Signed date unavailable'}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="mt-1 text-slate-400">
                                                No application signature on file
                                            </p>
                                        )}
                                    </div>

                                    {/* Real Education, Work History & References */}
                                    <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                        <div>
                                            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                                                Work History (
                                                {candidate.employments.length})
                                            </p>
                                            {candidate.employments.length ===
                                            0 ? (
                                                <p className="text-xs text-slate-400">
                                                    None provided
                                                </p>
                                            ) : (
                                                <ul className="space-y-2 text-xs">
                                                    {candidate.employments.map(
                                                        (emp) => (
                                                            <li
                                                                key={emp.id}
                                                                className="rounded-lg bg-slate-50 p-2.5"
                                                            >
                                                                <p className="font-semibold text-slate-900">
                                                                    {emp.title}
                                                                </p>
                                                                <p className="text-[11px] text-slate-500">
                                                                    {
                                                                        emp.company
                                                                    }
                                                                    {emp.dates
                                                                        ? ` · ${emp.dates}`
                                                                        : ''}
                                                                </p>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>

                                        <div>
                                            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                                <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                                                Education (
                                                {candidate.educations.length})
                                            </p>
                                            {candidate.educations.length ===
                                            0 ? (
                                                <p className="text-xs text-slate-400">
                                                    None provided
                                                </p>
                                            ) : (
                                                <ul className="space-y-2 text-xs">
                                                    {candidate.educations.map(
                                                        (ed) => (
                                                            <li
                                                                key={ed.id}
                                                                className="rounded-lg bg-slate-50 p-2.5"
                                                            >
                                                                <p className="font-semibold text-slate-900">
                                                                    {
                                                                        ed.institution
                                                                    }
                                                                </p>
                                                                <p className="text-[11px] text-slate-500">
                                                                    {ed.level}
                                                                    {ed.degree
                                                                        ? ` · ${ed.degree}`
                                                                        : ''}
                                                                </p>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    </div>

                                    {candidate.references.length > 0 && (
                                        <div className="border-t border-slate-100 pt-4">
                                            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                                <Users className="h-3.5 w-3.5 text-slate-400" />
                                                Professional References (
                                                {candidate.references.length})
                                            </p>
                                            <div className="grid gap-2 sm:grid-cols-3">
                                                {candidate.references.map(
                                                    (ref) => (
                                                        <div
                                                            key={ref.id}
                                                            className="rounded-lg bg-slate-50 p-2.5 text-xs"
                                                        >
                                                            <p className="font-semibold text-slate-900">
                                                                {ref.name}
                                                            </p>
                                                            <p className="text-[11px] text-slate-500">
                                                                {
                                                                    ref.relationship
                                                                }{' '}
                                                                · {ref.phone}
                                                            </p>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}

                        {activeStageTab === 3 && (
                            <div role="tabpanel" className="space-y-5">
                                <section className="ats-surface space-y-5 p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-sm font-bold text-slate-900">
                                                Step 3 · Skills Assessment
                                            </h3>
                                            <p className="text-xs text-slate-500">
                                                Track the candidate&apos;s
                                                assessment invite, completion
                                                status, and proctoring score.
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                                candidate.assessment
                                                    ?.submitted &&
                                                candidate.assessment.passed
                                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                    : candidate.assessment
                                                            ?.submitted
                                                      ? 'bg-rose-50 text-rose-700 ring-rose-200'
                                                      : candidate.assessment
                                                        ? 'bg-amber-50 text-amber-800 ring-amber-200'
                                                        : currentRank >= 2 ||
                                                            candidate.invite_url
                                                          ? 'bg-sky-50 text-sky-700 ring-sky-200'
                                                          : 'bg-slate-100 text-slate-600 ring-slate-200'
                                            }`}
                                        >
                                            {candidate.assessment?.submitted &&
                                            candidate.assessment.passed
                                                ? 'Passed'
                                                : candidate.assessment
                                                        ?.submitted
                                                  ? 'Failed'
                                                  : candidate.assessment
                                                    ? 'In Progress'
                                                    : currentRank >= 2 ||
                                                        candidate.invite_url
                                                      ? 'Invite Sent'
                                                      : 'Not Unlocked'}
                                        </span>
                                    </div>

                                    {candidate.assessment?.submitted ? (
                                        <div className="space-y-4">
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                                    <p className="text-xs text-slate-500">
                                                        Assessment Score
                                                    </p>
                                                    <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                                                        {
                                                            candidate.assessment
                                                                .scored_marks
                                                        }{' '}
                                                        /{' '}
                                                        {
                                                            candidate.assessment
                                                                .total_marks
                                                        }{' '}
                                                        <span className="text-sm font-semibold text-slate-600">
                                                            (
                                                            {
                                                                candidate
                                                                    .assessment
                                                                    .percentage
                                                            }
                                                            %)
                                                        </span>
                                                    </p>
                                                </div>
                                                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                                    <p className="text-xs text-slate-500">
                                                        Proctoring Status
                                                    </p>
                                                    <p
                                                        className={`mt-1 flex items-center gap-1.5 text-sm font-bold ${
                                                            candidate.assessment
                                                                .violations_count ===
                                                            0
                                                                ? 'text-emerald-700'
                                                                : 'text-rose-700'
                                                        }`}
                                                    >
                                                        {candidate.assessment
                                                            .violations_count ===
                                                        0 ? (
                                                            <>
                                                                <ShieldCheck
                                                                    className="h-4 w-4 text-emerald-600"
                                                                    aria-hidden="true"
                                                                />
                                                                Clean
                                                            </>
                                                        ) : (
                                                            <>
                                                                <AlertTriangle
                                                                    className="h-4 w-4 text-rose-600"
                                                                    aria-hidden="true"
                                                                />
                                                                {
                                                                    candidate
                                                                        .assessment
                                                                        .violations_count
                                                                }{' '}
                                                                Violation(s)
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setActiveTab(
                                                            'Assessment',
                                                        )
                                                    }
                                                    className="h-9 rounded-xl text-xs font-semibold"
                                                >
                                                    View Full Assessment
                                                    Breakdown
                                                </Button>
                                                {assessmentClearedOrBeyond && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() =>
                                                            setActiveStageTab(4)
                                                        }
                                                        className="h-9 rounded-xl bg-[#0B3B49] text-xs font-semibold text-white hover:bg-[#082c36]"
                                                    >
                                                        Next: Offer &amp; Sign →
                                                    </Button>
                                                )}
                                                {!candidate.assessment
                                                    .passed && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={sendingInvite}
                                                        onClick={() =>
                                                            handleSendAssessmentInvite(
                                                                candidate.ulid,
                                                                candidate.candidate_name,
                                                            )
                                                        }
                                                        className="h-9 rounded-xl text-xs font-semibold"
                                                    >
                                                        {sendingInvite ? (
                                                            <>
                                                                <Loader2
                                                                    className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                                    aria-hidden="true"
                                                                />
                                                                Sending
                                                                Assessment
                                                                Link...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Send
                                                                    className="mr-1.5 h-3.5 w-3.5 text-sky-600"
                                                                    aria-hidden="true"
                                                                />
                                                                Re-Send Invite
                                                            </>
                                                        )}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ) : currentRank >= 2 ||
                                      candidate.invite_url ? (
                                        <div className="space-y-4 rounded-2xl border border-dashed border-sky-200 bg-sky-50/40 p-6 text-center">
                                            <Clock
                                                className="mx-auto h-8 w-8 text-sky-400"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">
                                                    Awaiting Candidate
                                                    Submission
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    The skills assessment invite
                                                    is active. Scores will
                                                    appear here automatically
                                                    once submitted.
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-center gap-2">
                                                {candidate.invite_url &&
                                                    !candidate.assessment
                                                        ?.passed && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                handleCopyInviteLink(
                                                                    candidate.invite_url!,
                                                                )
                                                            }
                                                            className="h-9 rounded-xl bg-white text-xs font-semibold"
                                                        >
                                                            <Copy
                                                                className="mr-1.5 h-3.5 w-3.5 text-sky-600"
                                                                aria-hidden="true"
                                                            />
                                                            Copy Invite Link
                                                        </Button>
                                                    )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={sendingInvite}
                                                    onClick={() =>
                                                        handleSendAssessmentInvite(
                                                            candidate.ulid,
                                                            candidate.candidate_name,
                                                        )
                                                    }
                                                    className="h-9 rounded-xl bg-white text-xs font-semibold"
                                                >
                                                    {sendingInvite ? (
                                                        <>
                                                            <Loader2
                                                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                                aria-hidden="true"
                                                            />
                                                            Sending Assessment
                                                            Link...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Send
                                                                className="mr-1.5 h-3.5 w-3.5 text-sky-600"
                                                                aria-hidden="true"
                                                            />
                                                            Re-Send Invite
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                                            <Lock
                                                className="mx-auto h-8 w-8 text-slate-300"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">
                                                    Assessment Not Unlocked Yet
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {candidate.interview_cleared
                                                        ? 'The interview is cleared. Send the skills assessment invite link to the candidate.'
                                                        : 'The skills assessment unlocks after the interview (Step 2) is completed with a Hire recommendation.'}
                                                </p>
                                            </div>
                                            <div>
                                                {candidate.interview_cleared ? (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        disabled={sendingInvite || isClosed}
                                                        onClick={() =>
                                                            handleSendAssessmentInvite(
                                                                candidate.ulid,
                                                                candidate.candidate_name,
                                                            )
                                                        }
                                                        className="h-9 rounded-xl bg-[#0B3B49] text-xs font-semibold text-white hover:bg-[#082c36]"
                                                    >
                                                        {sendingInvite ? (
                                                            <>
                                                                <Loader2
                                                                    className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                                    aria-hidden="true"
                                                                />
                                                                Sending Assessment Link...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Send
                                                                    className="mr-1.5 h-3.5 w-3.5"
                                                                    aria-hidden="true"
                                                                />
                                                                Send Assessment Link
                                                            </>
                                                        )}
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setActiveStageTab(2)}
                                                        className="h-9 rounded-xl text-xs font-semibold"
                                                    >
                                                        <Calendar
                                                            className="mr-1.5 h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Go to Interview
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </section>
                            </div>
                        )}

                        {activeStageTab === 2 && (
                            <div role="tabpanel" className="space-y-5">
                                        {/* Interview Scheduling & 5-Star HR Evaluation Card */}
                                        <section className="ats-surface p-6">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <h3 className="text-sm font-bold text-slate-900">
                                                        Step 2 · Interview Selection &amp; HR
                                                        5-Star Evaluation
                                                    </h3>
                                                    <p className="text-xs text-slate-500">
                                                        Schedule an In-Person Office
                                                        Visit or Online Video Interview.
                                                        Multiple HR/Admin reviewers can
                                                        each record their own star
                                                        rating and remark.
                                                    </p>
                                                </div>
                                                {!interviewCleared && !isClosed && (
                                                    <div className="flex flex-wrap gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openScheduleModal(
                                                                    'in_person',
                                                                )
                                                            }
                                                            className="h-8 rounded-lg text-xs font-semibold"
                                                        >
                                                            <Building2 className="mr-1.5 h-3.5 w-3.5 text-indigo-600" />
                                                            Office Visit
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() =>
                                                                openScheduleModal(
                                                                    'video',
                                                                )
                                                            }
                                                            className="h-8 rounded-lg text-xs font-semibold"
                                                        >
                                                            <Video className="mr-1.5 h-3.5 w-3.5 text-sky-600" />
                                                            Video Interview
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>

                                            {!activeInterview ? (
                                                <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center">
                                                    <Calendar className="mx-auto h-8 w-8 text-slate-300" />
                                                    <p className="mt-2 text-xs font-semibold text-slate-700">
                                                        {candidate.assessment?.passed
                                                            ? 'Candidate passed the assessment! Ready to schedule an interview.'
                                                            : 'No interview scheduled yet.'}
                                                    </p>
                                                    <p className="mt-1 text-[11px] text-slate-500">
                                                        Choose In-Person Office Visit or
                                                        Online Video Interview above.
                                                        The candidate will be notified
                                                        immediately in their portal.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="mt-4 space-y-4">
                                                    {/* Scheduled Interview Details Banner */}
                                                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                                                    activeInterview.interview_type ===
                                                                    'in_person'
                                                                        ? 'bg-indigo-100 text-indigo-800'
                                                                        : 'bg-sky-100 text-sky-800'
                                                                }`}
                                                            >
                                                                {activeInterview.interview_type ===
                                                                'in_person' ? (
                                                                    <>
                                                                        <Building2 className="h-3.5 w-3.5" />
                                                                        In-Person Office
                                                                        Visit
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Video className="h-3.5 w-3.5" />
                                                                        Online Video
                                                                        Interview
                                                                    </>
                                                                )}
                                                            </span>
                                                            <span className="text-xs font-semibold text-slate-700">
                                                                {
                                                                    activeInterview.scheduled_at
                                                                }
                                                            </span>
                                                        </div>
                                                        <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                                                            <div>
                                                                <span className="text-slate-500">
                                                                    Interviewer:
                                                                </span>{' '}
                                                                <strong className="text-slate-900">
                                                                    {
                                                                        activeInterview.interviewer_name
                                                                    }
                                                                </strong>
                                                            </div>
                                                            <div className="truncate">
                                                                <span className="text-slate-500">
                                                                    {activeInterview.interview_type ===
                                                                    'in_person'
                                                                        ? 'Office Address:'
                                                                        : 'Meeting Link:'}
                                                                </span>{' '}
                                                                {activeInterview.interview_type ===
                                                                'video' ? (
                                                                    <a
                                                                        href={
                                                                            activeInterview.location_or_link
                                                                        }
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline"
                                                                    >
                                                                        Join Call
                                                                        <ExternalLink className="h-3 w-3" />
                                                                    </a>
                                                                ) : (
                                                                    <strong className="text-slate-900">
                                                                        {
                                                                            activeInterview.location_or_link
                                                                        }
                                                                    </strong>
                                                                )}
                                                            </div>
                                                        </div>
                                                        {activeInterview.instructions && (
                                                            <p className="mt-2 text-[11px] text-slate-600">
                                                                <strong>
                                                                    Instructions:
                                                                </strong>{' '}
                                                                {
                                                                    activeInterview.instructions
                                                                }
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Previous Interviewer Ratings & Remarks (Multi-HR / Admin) */}
                                                    {activeInterview.evaluations
                                                        .length > 0 && (
                                                        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4">
                                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                                <p className="text-xs font-bold text-slate-900">
                                                                    Interviewer
                                                                    Ratings &amp;
                                                                    Remarks (
                                                                    {
                                                                        activeInterview
                                                                            .evaluations
                                                                            .length
                                                                    }
                                                                    )
                                                                </p>
                                                                {activeInterview.average_rating !==
                                                                    null && (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                                                                        <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                                                                        Avg:{' '}
                                                                        {
                                                                            activeInterview.average_rating
                                                                        }
                                                                        /5
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="space-y-2.5">
                                                                {activeInterview.evaluations.map(
                                                                    (ev) => (
                                                                        <div
                                                                            key={`${ev.id}-${ev.user_id}`}
                                                                            className={`rounded-xl border p-3.5 ${
                                                                                ev.is_current_user
                                                                                    ? 'border-sky-200 bg-sky-50/50'
                                                                                    : 'border-slate-200/80 bg-white'
                                                                            }`}
                                                                        >
                                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                <div className="flex flex-wrap items-center gap-2">
                                                                                    <span className="text-xs font-bold text-slate-900">
                                                                                        {
                                                                                            ev.evaluator_name
                                                                                        }
                                                                                    </span>
                                                                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                                                        {
                                                                                            ev.evaluator_role
                                                                                        }
                                                                                    </span>
                                                                                    {ev.is_current_user && (
                                                                                        <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                                                                                            You
                                                                                        </span>
                                                                                    )}
                                                                                    {ev.recommendation && (
                                                                                        <span
                                                                                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                                                                ev.recommendation ===
                                                                                                'reject'
                                                                                                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                                                                                    : ev.recommendation ===
                                                                                                        'hold'
                                                                                                      ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                                                                                      : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                                                            }`}
                                                                                        >
                                                                                            {ev.recommendation.replace(
                                                                                                '_',
                                                                                                ' ',
                                                                                            )}
                                                                                        </span>
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex items-center gap-1.5">
                                                                                    <div className="flex items-center gap-0.5">
                                                                                        {[
                                                                                            1,
                                                                                            2,
                                                                                            3,
                                                                                            4,
                                                                                            5,
                                                                                        ].map(
                                                                                            (
                                                                                                star,
                                                                                            ) => (
                                                                                                <Star
                                                                                                    key={
                                                                                                        star
                                                                                                    }
                                                                                                    className={`h-3.5 w-3.5 ${
                                                                                                        star <=
                                                                                                        ev.rating
                                                                                                            ? 'fill-amber-400 text-amber-500'
                                                                                                            : 'text-slate-300'
                                                                                                    }`}
                                                                                                />
                                                                                            ),
                                                                                        )}
                                                                                    </div>
                                                                                    <span className="font-mono text-[11px] font-bold text-slate-800">
                                                                                        {
                                                                                            ev.rating
                                                                                        }
                                                                                        /5
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                            {ev.hr_notes ? (
                                                                                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                                                                                    {
                                                                                        ev.hr_notes
                                                                                    }
                                                                                </p>
                                                                            ) : (
                                                                                <p className="mt-1.5 text-[11px] italic text-slate-400">
                                                                                    No written remark provided.
                                                                                </p>
                                                                            )}
                                                                            {ev.evaluated_at && (
                                                                                <p className="mt-1.5 text-[10px] text-slate-400">
                                                                                    Recorded{' '}
                                                                                    {
                                                                                        ev.evaluated_at
                                                                                    }
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Current Logged-In Reviewer's Evaluation Summary OR Form */}
                                                    {activeInterview.current_user_evaluation &&
                                                    !editingEval ? (
                                                        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5">
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                                        Your Evaluation Recorded
                                                                    </span>
                                                                    {currentRank >=
                                                                        4 && (
                                                                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-[11px] font-bold text-sky-800">
                                                                            <Award className="h-3.5 w-3.5" />
                                                                            {candidate.offer_approved
                                                                                ? 'Offer Signed'
                                                                                : candidate.offer_letter
                                                                                  ? 'Offer Sent'
                                                                                  : 'Offer Preparation'}
                                                                        </span>
                                                                    )}
                                                                    {activeInterview
                                                                        .current_user_evaluation
                                                                        .recommendation && (
                                                                        <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 uppercase ring-1 ring-slate-200">
                                                                            {activeInterview.current_user_evaluation.recommendation.replace(
                                                                                '_',
                                                                                ' ',
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    onClick={() =>
                                                                        setEditingEval(
                                                                            true,
                                                                        )
                                                                    }
                                                                    className="h-8 rounded-lg bg-white text-xs font-semibold"
                                                                >
                                                                    Edit My Rating &amp;
                                                                    Remark
                                                                </Button>
                                                            </div>

                                                            <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                                                <div className="flex items-center gap-0.5">
                                                                    {[
                                                                        1, 2, 3, 4, 5,
                                                                    ].map((star) => (
                                                                        <Star
                                                                            key={star}
                                                                            className={`h-5 w-5 ${
                                                                                star <=
                                                                                activeInterview
                                                                                    .current_user_evaluation!
                                                                                    .rating
                                                                                    ? 'fill-amber-400 text-amber-500'
                                                                                    : 'text-slate-300'
                                                                            }`}
                                                                        />
                                                                    ))}
                                                                </div>
                                                                <span className="font-mono text-xs font-bold text-slate-900">
                                                                    {
                                                                        activeInterview
                                                                            .current_user_evaluation
                                                                            .rating
                                                                    }{' '}
                                                                    / 5 Stars
                                                                </span>
                                                                {activeInterview
                                                                    .current_user_evaluation
                                                                    .evaluated_at && (
                                                                    <span className="text-[11px] text-slate-500">
                                                                        · Recorded{' '}
                                                                        {
                                                                            activeInterview
                                                                                .current_user_evaluation
                                                                                .evaluated_at
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {activeInterview
                                                                .current_user_evaluation
                                                                .hr_notes && (
                                                                <p className="mt-3 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                                                                    {
                                                                        activeInterview
                                                                            .current_user_evaluation
                                                                            .hr_notes
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="rounded-2xl border border-slate-200 p-4">
                                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                                <label className="text-xs font-bold text-slate-800">
                                                                    Your HR Interview
                                                                    Rating (1–5 Stars)
                                                                </label>
                                                                {editingEval && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setEditingEval(
                                                                                false,
                                                                            )
                                                                        }
                                                                        className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                                                                    >
                                                                        Cancel
                                                                    </button>
                                                                )}
                                                            </div>

                                                            <div className="mt-2.5 flex flex-wrap items-center gap-3">
                                                                <div className="flex items-center gap-1">
                                                                    {[
                                                                        1, 2, 3, 4, 5,
                                                                    ].map((star) => {
                                                                        const filled =
                                                                            star <=
                                                                            (hoverRating ||
                                                                                evalRating);
                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    star
                                                                                }
                                                                                type="button"
                                                                                onMouseEnter={() =>
                                                                                    setHoverRating(
                                                                                        star,
                                                                                    )
                                                                                }
                                                                                onMouseLeave={() =>
                                                                                    setHoverRating(
                                                                                        0,
                                                                                    )
                                                                                }
                                                                                onClick={() =>
                                                                                    setEvalRating(
                                                                                        star,
                                                                                    )
                                                                                }
                                                                                aria-label={`Rate ${star} out of 5 stars`}
                                                                                className="rounded-lg p-1 transition-transform hover:scale-110"
                                                                            >
                                                                                <Star
                                                                                    className={`h-7 w-7 transition-colors ${
                                                                                        filled
                                                                                            ? 'fill-amber-400 text-amber-500'
                                                                                            : 'text-slate-300'
                                                                                    }`}
                                                                                />
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                                                                    {evalRating === 0
                                                                        ? 'Select stars'
                                                                        : [
                                                                              '',
                                                                              '1 / 5 · Poor',
                                                                              '2 / 5 · Below Expectations',
                                                                              '3 / 5 · Meets Expectations',
                                                                              '4 / 5 · Strong Candidate',
                                                                              '5 / 5 · Exceptional Hire',
                                                                          ][evalRating]}
                                                                </span>
                                                            </div>

                                                            {/* Hiring Recommendation Pills */}
                                                            <div className="mt-4">
                                                                <label className="text-xs font-bold text-slate-800">
                                                                    Hiring
                                                                    Recommendation
                                                                </label>
                                                                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                                                    {(
                                                                        [
                                                                            {
                                                                                id: 'strong_hire',
                                                                                label: 'Strong Hire',
                                                                                tone: 'border-emerald-500 bg-emerald-50 text-emerald-800',
                                                                            },
                                                                            {
                                                                                id: 'hire',
                                                                                label: 'Hire',
                                                                                tone: 'border-sky-500 bg-sky-50 text-sky-800',
                                                                            },
                                                                            {
                                                                                id: 'hold',
                                                                                label: 'Hold / Backup',
                                                                                tone: 'border-amber-500 bg-amber-50 text-amber-800',
                                                                            },
                                                                            {
                                                                                id: 'reject',
                                                                                label: 'Do Not Hire',
                                                                                tone: 'border-rose-500 bg-rose-50 text-rose-800',
                                                                            },
                                                                        ] as const
                                                                    ).map((rec) => (
                                                                        <button
                                                                            key={rec.id}
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setEvalRecommendation(
                                                                                    rec.id,
                                                                                )
                                                                            }
                                                                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                                                                                evalRecommendation ===
                                                                                rec.id
                                                                                    ? `${rec.tone} ring-2 ring-offset-1`
                                                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                                            }`}
                                                                        >
                                                                            {rec.label}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>

                                                            {/* HR Notes */}
                                                            <div className="mt-4">
                                                                <label className="text-xs font-bold text-slate-800">
                                                                    HR Interview Notes
                                                                    &amp; Observations
                                                                </label>
                                                                <textarea
                                                                    rows={3}
                                                                    value={evalNotes}
                                                                    onChange={(e) =>
                                                                        setEvalNotes(
                                                                            e.target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    placeholder="Record communication skills, property management knowledge, cultural fit, and key takeaways..."
                                                                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Action Buttons */}
                                                            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                                                                {currentRank < 4 &&
                                                                    candidate.status !==
                                                                        'rejected' &&
                                                                    candidate.status !==
                                                                        'withdrawn' && (
                                                                    <Button
                                                                        type="button"
                                                                        size="sm"
                                                                        variant="outline"
                                                                        disabled={
                                                                            savingEval
                                                                        }
                                                                        onClick={() =>
                                                                            handleSaveEvaluation(
                                                                                'reject',
                                                                            )
                                                                        }
                                                                        className="h-9 rounded-xl border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                                                                    >
                                                                        <XCircle className="mr-1.5 h-3.5 w-3.5" />
                                                                        Save &amp;
                                                                        Reject
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    variant="outline"
                                                                    disabled={
                                                                        savingEval
                                                                    }
                                                                    onClick={() =>
                                                                        handleSaveEvaluation(
                                                                            'save_only',
                                                                        )
                                                                    }
                                                                    className="h-9 rounded-xl text-xs font-semibold"
                                                                >
                                                                    {editingEval
                                                                        ? 'Update Rating & Notes'
                                                                        : 'Save Rating & Notes'}
                                                                </Button>
                                                                {currentRank < 4 &&
                                                                    candidate.status !==
                                                                        'withdrawn' &&
                                                                    evalRecommendation !==
                                                                        'reject' &&
                                                                    evalRecommendation !==
                                                                        'hold' && (
                                                                    <Button
                                                                        type="button"
                                                                        size="sm"
                                                                        disabled={
                                                                            savingEval
                                                                        }
                                                                        onClick={() =>
                                                                            assessmentClearedOrBeyond
                                                                                    ? handleSaveEvaluation(
                                                                                          'offer',
                                                                                      )
                                                                                    : handleSaveEvaluation(
                                                                                          'save_only',
                                                                                          () =>
                                                                                              handleSendAssessmentInvite(
                                                                                                  candidate.ulid,
                                                                                                  candidate.candidate_name,
                                                                                              ),
                                                                                      )
                                                                        }
                                                                        className="h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                                                                    >
                                                                        <Award className="mr-1.5 h-3.5 w-3.5" />
                                                                        {assessmentClearedOrBeyond
                                                                            ? 'Save & Prepare Offer'
                                                                            : 'Save & Unlock Assessment'}
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </section>
                            </div>
                        )}

                        {activeStageTab === 4 && (!isRejected || currentRank >= 4) && (
                            <div role="tabpanel" className="space-y-5">
                                {!canSendOffer &&
                                !candidate.offer_letter &&
                                !candidate.offer_approved ? (
                                    <section className="ats-surface px-6 py-12 text-center">
                                        {isRejected ? (
                                            <XCircle
                                                className="mx-auto h-8 w-8 text-rose-400"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Lock
                                                className="mx-auto h-8 w-8 text-slate-300"
                                                aria-hidden="true"
                                            />
                                        )}
                                        <h3 className="mt-3 text-sm font-bold text-slate-900">
                                            {isRejected
                                                ? 'Offer Unavailable — Candidate Rejected'
                                                : 'Step 4 Locked — Offer & E-Signature'}
                                        </h3>
                                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                            {offerLockReason}
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                setActiveStageTab(
                                                    !interviewCleared ? 2 : 3,
                                                )
                                            }
                                            className="mt-4 h-9 rounded-xl text-xs font-semibold"
                                        >
                                            {!interviewCleared
                                                ? 'Go to Step 2: Interview'
                                                : 'Go to Step 3: Assessment'}
                                        </Button>
                                    </section>
                                ) : (
                                    <>
                                        {/* Employment Offer & E-Signature Card */}
                                        <section className="ats-surface p-6">
                                            <div className="flex items-center justify-between gap-2">
                                                <h3 className="text-sm font-bold text-slate-900">
                                                    Employment Offer &amp; E-Signature
                                                </h3>
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                                        candidate.offer_approved
                                                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                                            : candidate.offer_letter ||
                                                                candidate.stage ===
                                                                    'offer'
                                                              ? 'bg-amber-50 text-amber-800 ring-amber-200'
                                                              : 'bg-slate-100 text-slate-600 ring-slate-200'
                                                    }`}
                                                >
                                                    {candidate.offer_approved
                                                        ? 'Digitally Signed'
                                                        : candidate.offer_letter
                                                          ? 'Pending E-Sign'
                                                          : 'Not Sent'}
                                                </span>
                                            </div>

                                            {candidate.offer_letter
                                                ?.company_logo_url && (
                                                <img
                                                    src={
                                                        candidate.offer_letter
                                                            .company_logo_url
                                                    }
                                                    alt={
                                                        candidate.offer_letter
                                                            .company_name
                                                    }
                                                    className="mt-3 max-h-10 w-auto object-contain"
                                                />
                                            )}

                                            <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                                                {withDollarSign(
                                                    candidate.offer_letter
                                                        ?.compensation ||
                                                        candidate.salary,
                                                )}
                                                {candidate.offer_letter
                                                    ?.pay_frequency && (
                                                    <span className="ml-1.5 text-xs font-semibold text-slate-400">
                                                        (
                                                        {
                                                            candidate.offer_letter
                                                                .pay_frequency
                                                        }
                                                        )
                                                    </span>
                                                )}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {candidate.offer_letter
                                                    ?.position_title ||
                                                    candidate.position}{' '}
                                                ·{' '}
                                                {candidate.offer_letter
                                                    ?.employment_type ||
                                                    candidate.employment_type}{' '}
                                                · Start:{' '}
                                                {candidate.offer_letter
                                                    ?.start_date_formatted ||
                                                    candidate.start_date}
                                            </p>

                                            {candidate.offer_letter
                                                ?.attachment_name && (
                                                <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px]">
                                                    <span className="flex items-center gap-1.5 truncate font-semibold text-slate-700">
                                                        <FileText className="h-3.5 w-3.5 text-sky-600" />
                                                        {
                                                            candidate.offer_letter
                                                                .attachment_name
                                                        }
                                                    </span>
                                                    {candidate.offer_letter
                                                        .attachment_url && (
                                                        <a
                                                            href={
                                                                candidate.offer_letter
                                                                    .attachment_url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="shrink-0 font-bold text-sky-700 hover:underline"
                                                        >
                                                            View PDF
                                                        </a>
                                                    )}
                                                </div>
                                            )}

                                            {candidate.offer_approved ? (
                                                <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900">
                                                    <div>
                                                        E-signed by{' '}
                                                        <strong>
                                                            {candidate.offer_signature}
                                                        </strong>{' '}
                                                        on{' '}
                                                        <strong>
                                                            {
                                                                candidate.offer_approved_at
                                                            }
                                                        </strong>
                                                        .
                                                    </div>
                                                    {candidate.offer_letter
                                                        ?.signature_type === 'drawn' &&
                                                        candidate.offer_letter
                                                            .signature_data && (
                                                            <div
                                                                data-signature-surface=""
                                                                className="rounded-lg border border-emerald-200/80 bg-white p-2"
                                                            >
                                                                <img
                                                                    src={
                                                                        candidate
                                                                            .offer_letter
                                                                            .signature_data
                                                                    }
                                                                    alt="Employee digital signature"
                                                                    className="max-h-14 w-auto object-contain"
                                                                />
                                                            </div>
                                                        )}
                                                </div>
                                            ) : null}

                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {candidate.offer_letter && (
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-9 rounded-xl px-4 text-xs font-semibold"
                                                    >
                                                        <a
                                                            href={
                                                                candidate.offer_letter
                                                                    .document_url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            <FileText className="mr-1.5 h-3.5 w-3.5 text-sky-600" />
                                                            {candidate.offer_approved
                                                                ? 'View / Print Signed PDF'
                                                                : 'Preview Offer PDF'}
                                                        </a>
                                                    </Button>
                                                )}
                                                {!isClosed && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        disabled={!canSendOffer}
                                                        title={
                                                            offerLockReason ||
                                                            undefined
                                                        }
                                                        onClick={
                                                            openOfferStudio
                                                        }
                                                        className="h-9 rounded-xl bg-[#0B3B49] px-4 text-xs font-semibold text-white hover:bg-[#082c36] disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <Send className="mr-1.5 h-3.5 w-3.5" />
                                                        {candidate.offer_letter
                                                            ? 'Edit & Re-Send Offer'
                                                            : 'Compose & Send Offer Letter'}
                                                    </Button>
                                                )}
                                            </div>
                                            {!canSendOffer && offerLockReason && (
                                                <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                                                    {offerLockReason}
                                                </p>
                                            )}
                                        </section>
                                    </>
                                )}
                            </div>
                        )}

                        {activeStageTab === 5 && (!isRejected || currentRank >= 5) && (
                            <div role="tabpanel" className="space-y-5">
                                {!candidate.offer_approved &&
                                currentRank < 5 ? (
                                    <section className="ats-surface px-6 py-12 text-center">
                                        <Lock
                                            className="mx-auto h-8 w-8 text-slate-300"
                                            aria-hidden="true"
                                        />
                                        <h3 className="mt-3 text-sm font-bold text-slate-900">
                                            Step 5 Locked — Awaiting Signed
                                            Offer
                                        </h3>
                                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                            Onboarding documents and checklist
                                            verification unlock once the
                                            candidate has digitally signed the
                                            employment offer.
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setActiveStageTab(4)}
                                            className="mt-4 h-9 rounded-xl text-xs font-semibold"
                                        >
                                            Go to Step 4: Offer
                                        </Button>
                                    </section>
                                ) : (
                                    <>
                                        {/* Onboarding Documents Quick Verification */}
                                        <section className="ats-surface p-6">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <h3 className="text-sm font-bold text-slate-900">
                                                        Onboarding Documents
                                                    </h3>
                                                    <p className="text-xs text-slate-500">
                                                        {verifiedDocsCount} of{' '}
                                                        {candidate.documents.length}{' '}
                                                        verified
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Button
                                                        asChild
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-8 rounded-lg text-xs font-semibold"
                                                    >
                                                        <Link href={checklist(candidate.ulid)}>
                                                            <UserCheck className="mr-1.5 h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                                                            Open Onboarding Checklist
                                                        </Link>
                                                    </Button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'Documents & Approvals',
                                                            )
                                                        }
                                                        className="text-xs font-semibold text-sky-700 hover:underline"
                                                    >
                                                        Manage All →
                                                    </button>
                                                </div>
                                            </div>

                                            {candidate.documents.length === 0 ? (
                                                <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-center text-xs text-slate-500">
                                                    No documents uploaded yet.
                                                </p>
                                            ) : (
                                                <div className="mt-4 space-y-2">
                                                    {candidate.documents
                                                        .slice(0, 4)
                                                        .map((doc) => (
                                                            <div
                                                                key={doc.ulid}
                                                                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs"
                                                            >
                                                                <span className="truncate font-semibold text-slate-800">
                                                                    {doc.document_type}
                                                                </span>
                                                                <div className="flex shrink-0 items-center gap-1.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setPreviewDoc(
                                                                                doc,
                                                                            )
                                                                        }
                                                                        className="inline-flex h-6 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
                                                                    >
                                                                        <Eye className="h-3 w-3 text-sky-600" />
                                                                        View
                                                                    </button>
                                                                    <span
                                                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                                            doc.status ===
                                                                            'verified'
                                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                                : doc.status ===
                                                                                    'rejected'
                                                                                  ? 'bg-rose-50 text-rose-700'
                                                                                  : 'bg-amber-50 text-amber-800'
                                                                        }`}
                                                                    >
                                                                        {doc.status}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                </div>
                                            )}
                                        </section>
                                    </>
                                )}
                            </div>
                        )}

                        {activeStageTab === 6 && (!isRejected || currentRank >= 6) && (
                            <div role="tabpanel" className="space-y-5">
                                {currentRank < 6 ? (
                                    <section className="ats-surface px-6 py-12 text-center">
                                        <Lock
                                            className="mx-auto h-8 w-8 text-slate-300"
                                            aria-hidden="true"
                                        />
                                        <h3 className="mt-3 text-sm font-bold text-slate-900">
                                            Pending Onboarding Clearance
                                        </h3>
                                        <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                            Complete and verify all required
                                            onboarding documents before the
                                            candidate transitions to an active
                                            employee.
                                        </p>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setActiveStageTab(5)}
                                            className="mt-4 h-9 rounded-xl text-xs font-semibold"
                                        >
                                            Go to Step 5: Onboarding
                                        </Button>
                                    </section>
                                ) : (
                                    <section className="ats-surface border-emerald-200 bg-emerald-50/40 p-8 text-center">
                                        <CheckCircle2
                                            className="mx-auto h-10 w-10 text-emerald-600"
                                            aria-hidden="true"
                                        />
                                        <h3 className="mt-3 text-base font-bold text-emerald-950">
                                            Active Employee
                                        </h3>
                                        <p className="mx-auto mt-1 max-w-md text-xs text-emerald-800">
                                            {candidate.candidate_name} has
                                            completed onboarding and is active
                                            in HR Operations.
                                        </p>
                                        <Button
                                            asChild
                                            size="sm"
                                            className="mt-4 h-9 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                                        >
                                            <Link
                                                href={`/employees/profiles/${candidate.ulid}`}
                                            >
                                                <UserCheck
                                                    className="mr-1.5 h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                                View Employee Profile
                                            </Link>
                                        </Button>
                                    </section>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ========================================================= */}
                {/* TAB 2: REAL SKILLS ASSESSMENT BREAKDOWN                   */}
                {/* ========================================================= */}
                {activeTab === 'Assessment' && (
                    <section className="ats-surface space-y-6 p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Proctored Skills Assessment Results
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {candidate.assessment?.department
                                        ? `Department Bank: ${candidate.assessment.department}${candidate.assessment.submitted_at ? ` · Submitted ${candidate.assessment.submitted_at}` : ''}`
                                        : `Role: ${candidate.position}`}
                                </p>
                            </div>

                            {candidate.assessment &&
                            candidate.assessment.submitted ? (
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full px-3.5 py-1 font-mono text-xs font-bold ${
                                            candidate.assessment.passed
                                                ? 'bg-emerald-100 text-emerald-800'
                                                : 'bg-rose-100 text-rose-800'
                                        }`}
                                    >
                                        {candidate.assessment.scored_marks}/
                                        {candidate.assessment.total_marks} (
                                        {candidate.assessment.percentage}% ·{' '}
                                        {candidate.assessment.passed
                                            ? 'Passed'
                                            : 'Failed'}
                                        )
                                    </span>
                                    {candidate.assessment
                                        .flagged_for_cheating ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                                            <AlertTriangle className="h-3.5 w-3.5" />
                                            {
                                                candidate.assessment
                                                    .violations_count
                                            }{' '}
                                            Violation(s)
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                            <ShieldCheck className="h-3.5 w-3.5" />
                                            Proctoring Clean
                                        </span>
                                    )}
                                </div>
                            ) : !candidate.interview_cleared ? (
                                <span
                                    title="Complete the interview with a Hire recommendation first"
                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 dark:bg-white/10 dark:text-slate-300 dark:ring-white/15"
                                >
                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                    Awaiting Interview
                                </span>
                            ) : (
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={sendingInvite}
                                    onClick={() =>
                                        handleSendAssessmentInvite(
                                            candidate.ulid,
                                            candidate.candidate_name,
                                        )
                                    }
                                    className="h-9 rounded-xl bg-[#0B3B49] px-4 text-xs font-semibold text-white hover:bg-[#082c36]"
                                >
                                    {sendingInvite ? (
                                        <>
                                            <Loader2
                                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                aria-hidden="true"
                                            />
                                            Sending Assessment Link...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-1.5 h-3.5 w-3.5" />
                                            Send Assessment Link
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>

                        {candidate.category_breakdown.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                                <Award className="mx-auto h-9 w-9 text-slate-300" />
                                <p className="mt-3 text-sm font-semibold text-slate-800">
                                    No completed assessment results yet
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Once the candidate submits their timed test,
                                    their real topic-by-topic accuracy and
                                    proctoring logs will appear here
                                    automatically.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {candidate.category_breakdown.map((item) => (
                                    <div
                                        key={item.category}
                                        className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
                                    >
                                        <div className="flex justify-between text-xs font-bold">
                                            <span className="text-slate-900">
                                                {item.category}
                                            </span>
                                            <span
                                                className={`font-mono ${
                                                    item.percent >= 70
                                                        ? 'text-emerald-700'
                                                        : 'text-rose-700'
                                                }`}
                                            >
                                                {item.scored}/{item.total} (
                                                {item.percent}%)
                                            </span>
                                        </div>
                                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/70">
                                            <div
                                                className={`h-full rounded-full ${
                                                    item.percent >= 70
                                                        ? 'bg-emerald-600'
                                                        : 'bg-rose-500'
                                                }`}
                                                style={{
                                                    width: `${item.percent}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {candidate.assessment?.violation_logs &&
                            candidate.assessment.violation_logs.length > 0 && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                                    <p className="text-xs font-bold text-rose-800">
                                        Anti-Cheat Proctoring Violation Log (
                                        {
                                            candidate.assessment.violation_logs
                                                .length
                                        }
                                        )
                                    </p>
                                    <ul className="mt-2 space-y-1 text-xs text-rose-700">
                                        {candidate.assessment.violation_logs.map(
                                            (v, i) => (
                                                <li
                                                    key={i}
                                                    className="font-mono text-[11px]"
                                                >
                                                    [{v.type}] {v.message}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                </div>
                            )}
                    </section>
                )}

                {/* ========================================================= */}
                {/* TAB 3: REAL DOCUMENTS & HR APPROVAL / REJECTION           */}
                {/* ========================================================= */}
                {activeTab === 'Documents & Approvals' && (
                    <section className="ats-surface p-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Uploaded Candidate Documents (
                                    {candidate.documents.length})
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Review, download, approve, or request
                                    re-upload. Candidate receives instant live
                                    notifications.
                                </p>
                            </div>
                        </div>

                        {candidate.documents.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                                <FileText className="mx-auto h-9 w-9 text-slate-300" />
                                <p className="mt-3 text-sm font-semibold text-slate-800">
                                    No documents uploaded yet
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Document uploads unlock for the candidate
                                    automatically after they e-sign their
                                    Employment Offer.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
                                {candidate.documents.map((doc) => (
                                    <div
                                        key={doc.ulid}
                                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                <FileCheck2 className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {doc.document_type}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {doc.original_name}
                                                    {doc.uploaded_at
                                                        ? ` · Uploaded ${doc.uploaded_at}`
                                                        : ''}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                                    doc.status === 'verified'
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
                                                <a href={doc.download_url}>
                                                    <Download className="mr-1 h-3.5 w-3.5" />
                                                    Download
                                                </a>
                                            </Button>
                                            {doc.status !== 'verified' && (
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
                                            {doc.status !== 'rejected' && (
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
                    </section>
                )}

                {/* ========================================================= */}
                {/* TAB 4: REAL IMMUTABLE AUDIT TIMELINE                      */}
                {/* ========================================================= */}
                {activeTab === 'Activity Timeline' && (
                    <section className="ats-surface p-6">
                        <h3 className="mb-4 text-base font-bold text-slate-900">
                            Immutable ATS Audit &amp; Activity Timeline
                        </h3>
                        {candidate.activity_logs.length === 0 ? (
                            <p className="text-xs text-slate-500">
                                No recorded audit events for this candidate yet.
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
                    </section>
                )}
            </div>

            {/* Schedule Interview Modal (In-Person Office Visit OR Online Video Interview) */}
            <Dialog
                open={scheduleModalOpen}
                onOpenChange={setScheduleModalOpen}
            >
                <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-lg overflow-y-auto rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Schedule Candidate Interview</DialogTitle>
                        <DialogDescription className="text-xs">
                            Invite <strong>{candidate.candidate_name}</strong>{' '}
                            for an In-Person Office Visit or an Online Video
                            Interview. They will see the details immediately in
                            their Candidate Portal.
                        </DialogDescription>
                    </DialogHeader>

                    <form
                        onSubmit={handleScheduleInterview}
                        className="mt-2 space-y-4"
                    >
                        {scheduleError && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                            >
                                {scheduleError}
                            </p>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                aria-pressed={interviewType === 'in_person'}
                                onClick={() => {
                                    if (interviewType === 'in_person') return;
                                    setInterviewInstructions('');
                                    setInterviewType('in_person');
                                    setLocationOrLink(
                                        candidate.property_address ||
                                            candidate.property_name ||
                                            '',
                                    );
                                }}
                                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition ${
                                    interviewType === 'in_person'
                                        ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                                        : 'border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <Building2 className="h-5 w-5 text-indigo-600" />
                                <p className="text-xs font-bold text-slate-900">
                                    In-Person Office Visit
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Candidate visits property or corporate
                                    office
                                </p>
                            </button>
                            <button
                                type="button"
                                aria-pressed={interviewType === 'video'}
                                onClick={() => {
                                    if (interviewType === 'video') return;
                                    setInterviewInstructions('');
                                    setInterviewType('video');
                                    setLocationOrLink('');
                                }}
                                className={`flex flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition ${
                                    interviewType === 'video'
                                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-500/20'
                                        : 'border-slate-200 hover:bg-slate-50'
                                }`}
                            >
                                <Video className="h-5 w-5 text-sky-600" />
                                <p className="text-xs font-bold text-slate-900">
                                    Online Video Interview
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Zoom, Google Meet, or Microsoft Teams link
                                </p>
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="interview-scheduled_at"
                                    className="text-xs font-semibold text-slate-700"
                                >
                                    Date &amp; Time *
                                </label>
                                <Input
                                    id="interview-scheduled_at"
                                    name="scheduled_at"
                                    type="datetime-local"
                                    required
                                    value={scheduledAt}
                                    onChange={(e) =>
                                        setScheduledAt(e.target.value)
                                    }
                                    className="mt-1 h-10 rounded-xl text-xs"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="interview-interviewer_name"
                                    className="text-xs font-semibold text-slate-700"
                                >
                                    Interviewer Name *
                                </label>
                                <Input
                                    id="interview-interviewer_name"
                                    name="interviewer_name"
                                    type="text"
                                    required
                                    value={interviewerName}
                                    onChange={(e) =>
                                        setInterviewerName(e.target.value)
                                    }
                                    placeholder="e.g. Emma Thomas, HR Director"
                                    className="mt-1 h-10 rounded-xl text-xs"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="interview-location_or_link"
                                className="text-xs font-semibold text-slate-700"
                            >
                                {interviewType === 'in_person'
                                    ? 'Office / Property Address *'
                                    : 'Video Meeting URL *'}
                            </label>
                            <Input
                                id="interview-location_or_link"
                                name="location_or_link"
                                type={
                                    interviewType === 'video' ? 'url' : 'text'
                                }
                                required
                                value={locationOrLink}
                                onChange={(e) =>
                                    setLocationOrLink(e.target.value)
                                }
                                placeholder={
                                    interviewType === 'in_person'
                                        ? 'e.g. 420 Palm Terrace Blvd, Suite 100, Los Angeles, CA'
                                        : 'https://meet.google.com/abc-defg-hij'
                                }
                                className="mt-1 h-10 rounded-xl text-xs"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="interview-instructions"
                                className="text-xs font-semibold text-slate-700"
                            >
                                Candidate Instructions (Optional)
                            </label>
                            <textarea
                                id="interview-instructions"
                                name="instructions"
                                rows={2}
                                value={interviewInstructions}
                                onChange={(e) =>
                                    setInterviewInstructions(e.target.value)
                                }
                                placeholder="Parking details, documents to bring, or call prep instructions..."
                                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setScheduleModalOpen(false)}
                                className="rounded-xl text-xs"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={scheduling}
                                className="rounded-xl bg-[#0B3B49] text-xs font-semibold text-white hover:bg-[#082c36]"
                            >
                                {scheduling ? (
                                    <>
                                        <Loader2
                                            className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                            aria-hidden="true"
                                        />
                                        Scheduling...
                                    </>
                                ) : (
                                    <>
                                        <Send className="mr-1.5 h-3.5 w-3.5" />
                                        Send Interview Invitation
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Admin HR In-App Document Preview & Quick Approval Modal */}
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

            {/* Branded Offer Letter Studio Modal — Full-Width Split-Screen Editor + Live Preview */}
            <Dialog open={offerModalOpen} onOpenChange={setOfferModalOpen}>
                <DialogContent className="flex h-[94vh] w-[96vw] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-[96vw]">
                    {/* Simple, Clean Minimal Header */}
                    <div className="shrink-0 border-b border-slate-200 bg-white px-6 py-4">
                        <DialogHeader className="text-left">
                            <DialogTitle className="text-base font-bold text-slate-900">
                                Official Offer Letter Studio —{' '}
                                {candidate.candidate_name}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500">
                                {candidate.position} · {candidate.property_name}
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <form
                        onSubmit={handleSendOfferLetter}
                        className="grid min-h-0 flex-1 lg:grid-cols-12"
                    >
                        {/* Left 7 Cols: Structured Editor */}
                        <div className="space-y-5 overflow-y-auto p-6 lg:col-span-7">
                            {/* Section 1: Company Branding & Logo */}
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                                <p className="mb-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                    1. Company Letterhead &amp; Logo
                                </p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Company Name *
                                        </label>
                                        <Input
                                            type="text"
                                            required
                                            value={offerCompanyName}
                                            onChange={(e) =>
                                                setOfferCompanyName(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl bg-white text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Company Address
                                        </label>
                                        <Input
                                            type="text"
                                            value={offerCompanyAddress}
                                            onChange={(e) =>
                                                setOfferCompanyAddress(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Street, City, State"
                                            className="mt-1 h-9 rounded-xl bg-white text-xs"
                                        />
                                    </div>
                                </div>
                                <div className="mt-3">
                                    <p className="mb-1.5 text-xs font-semibold text-slate-700">
                                        Company Logo{' '}
                                        <span className="text-rose-500">*</span>
                                    </p>
                                    <div className="flex flex-wrap items-center gap-3">
                                        {offerLogoPreview ? (
                                            <img
                                                src={offerLogoPreview}
                                                alt="Company logo preview"
                                                className="h-11 max-w-36 rounded-xl border border-slate-200 bg-white object-contain p-1.5"
                                            />
                                        ) : (
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-xl border border-dashed bg-white ${offerLogoError ? 'border-rose-400 text-rose-400' : 'border-slate-300 text-slate-400'}`}
                                            >
                                                <Building2 className="h-5 w-5" />
                                            </div>
                                        )}
                                        <label
                                            className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border bg-white px-3.5 text-xs font-semibold shadow-2xs transition hover:bg-slate-50 ${offerLogoError ? 'border-rose-400 text-rose-700 ring-1 ring-rose-200' : 'border-slate-200 text-slate-700'}`}
                                        >
                                            <Upload
                                                className={`h-3.5 w-3.5 ${offerLogoError ? 'text-rose-500' : 'text-sky-600'}`}
                                            />
                                            {offerLogoFile
                                                ? `Logo: ${offerLogoFile.name}`
                                                : offerLogoPreview
                                                  ? 'Change Company Logo (PNG / JPG)'
                                                  : 'Upload Company Logo (PNG / JPG)'}
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const f =
                                                        e.target.files?.[0] ??
                                                        null;
                                                    setOfferLogoFile(f);
                                                    if (f) {
                                                        setOfferLogoPreview(
                                                            URL.createObjectURL(
                                                                f,
                                                            ),
                                                        );
                                                        setOfferLogoError(null);
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>
                                    {offerLogoError && (
                                        <p
                                            role="alert"
                                            className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600"
                                        >
                                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                            {offerLogoError}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 2: Role & Compensation */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-4">
                                <p className="mb-3 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                    2. Role, Pay Rate &amp; Key Dates
                                </p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Position Title *
                                        </label>
                                        <Input
                                            type="text"
                                            required
                                            value={offerPositionTitle}
                                            onChange={(e) =>
                                                setOfferPositionTitle(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Work Location / Property
                                        </label>
                                        <Input
                                            type="text"
                                            value={offerPropertyName}
                                            onChange={(e) =>
                                                setOfferPropertyName(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Compensation / Pay Rate *
                                        </label>
                                        <Input
                                            type="text"
                                            required
                                            value={offerCompensation}
                                            onChange={(e) =>
                                                setOfferCompensation(
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. $28.50/hour or $68,000/yr"
                                            className="mt-1 h-9 rounded-xl text-xs font-semibold"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-semibold text-slate-700">
                                                Pay Frequency{' '}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <select
                                                required
                                                value={offerPayFrequency}
                                                onChange={(e) => {
                                                    setOfferPayFrequency(
                                                        e.target.value,
                                                    );
                                                    setOfferFieldErrors(
                                                        (prev) => ({
                                                            ...prev,
                                                            pay_frequency:
                                                                undefined,
                                                        }),
                                                    );
                                                }}
                                                className={`mt-1 h-9 w-full rounded-xl border bg-white px-2.5 text-xs ${offerFieldErrors.pay_frequency ? 'border-rose-400 ring-1 ring-rose-200' : 'border-slate-200'}`}
                                            >
                                                <option value="">
                                                    -- Select pay frequency --
                                                </option>
                                                <option value="Hourly">
                                                    Hourly
                                                </option>
                                                <option value="Bi-Weekly">
                                                    Bi-Weekly
                                                </option>
                                                <option value="Monthly">
                                                    Monthly
                                                </option>
                                                <option value="Annual Salary">
                                                    Annual
                                                </option>
                                            </select>
                                            {offerFieldErrors.pay_frequency && (
                                                <p
                                                    role="alert"
                                                    className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600"
                                                >
                                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                                    {
                                                        offerFieldErrors.pay_frequency
                                                    }
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-slate-700">
                                                Type{' '}
                                                <span className="text-rose-500">
                                                    *
                                                </span>
                                            </label>
                                            <select
                                                required
                                                value={offerEmploymentType}
                                                onChange={(e) => {
                                                    setOfferEmploymentType(
                                                        e.target.value,
                                                    );
                                                    setOfferFieldErrors(
                                                        (prev) => ({
                                                            ...prev,
                                                            employment_type:
                                                                undefined,
                                                        }),
                                                    );
                                                }}
                                                className={`mt-1 h-9 w-full rounded-xl border bg-white px-2.5 text-xs ${offerFieldErrors.employment_type ? 'border-rose-400 ring-1 ring-rose-200' : 'border-slate-200'}`}
                                            >
                                                <option value="">
                                                    -- Select employment type --
                                                </option>
                                                <option value="Full-time">
                                                    Full-time
                                                </option>
                                                <option value="Part-time">
                                                    Part-time
                                                </option>
                                                <option value="Contract">
                                                    Contract
                                                </option>
                                            </select>
                                            {offerFieldErrors.employment_type && (
                                                <p
                                                    role="alert"
                                                    className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600"
                                                >
                                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                                    {
                                                        offerFieldErrors.employment_type
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Start Date
                                        </label>
                                        <Input
                                            type="date"
                                            value={offerStartDate}
                                            onChange={(e) =>
                                                setOfferStartDate(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            Offer Valid Until
                                        </label>
                                        <Input
                                            type="date"
                                            value={offerExpirationDate}
                                            onChange={(e) =>
                                                setOfferExpirationDate(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="text-xs font-semibold text-slate-700">
                                            Reporting Manager
                                        </label>
                                        <Input
                                            type="text"
                                            value={offerReportingTo}
                                            onChange={(e) =>
                                                setOfferReportingTo(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Letter Body, Benefits & Optional PDF */}
                            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                                <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                    3. Offer Letter Terms, Signatory &amp;
                                    Optional PDF
                                </p>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Full Offer Letter Body *
                                    </label>
                                    <textarea
                                        required
                                        rows={6}
                                        value={offerLetterBody}
                                        onChange={(e) =>
                                            setOfferLetterBody(e.target.value)
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Benefits &amp; Additional Terms
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={offerBenefits}
                                        onChange={(e) =>
                                            setOfferBenefits(e.target.value)
                                        }
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
                                    />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            HR Signatory Name
                                        </label>
                                        <Input
                                            type="text"
                                            value={offerHrSignerName}
                                            onChange={(e) =>
                                                setOfferHrSignerName(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-700">
                                            HR Signatory Title
                                        </label>
                                        <Input
                                            type="text"
                                            value={offerHrSignerTitle}
                                            onChange={(e) =>
                                                setOfferHrSignerTitle(
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 h-9 rounded-xl text-xs"
                                        />
                                    </div>
                                </div>

                                {/* HR Hand-drawn Signature */}
                                <div className="space-y-2">
                                    <SignaturePad
                                        id="offer_hr_signature"
                                        label="Authorized HR signature"
                                        signerName={offerHrSignerName}
                                        onChange={setOfferHrSignature}
                                    />
                                    {candidate.offer_letter?.hr_signature_data &&
                                        !offerHrSignature && (
                                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2">
                                                <img
                                                    data-signature-surface=""
                                                    src={
                                                        candidate.offer_letter
                                                            .hr_signature_data
                                                    }
                                                    alt="Saved HR signature"
                                                    className="max-h-10 w-auto rounded-md bg-white object-contain p-0.5"
                                                />
                                                <span className="text-[11px] text-slate-500">
                                                    Saved signature will be
                                                    reused unless you draw a new
                                                    one
                                                </span>
                                            </div>
                                        )}
                                </div>

                                {/* Optional Custom PDF Attachment Dropzone */}
                                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-xs transition hover:bg-slate-100/70">
                                    <span className="flex items-center gap-2 font-semibold text-slate-700">
                                        <FileText className="h-4 w-4 text-rose-600" />
                                        {offerPdfFile
                                            ? `Attached PDF: ${offerPdfFile.name}`
                                            : candidate.offer_letter
                                                    ?.attachment_name
                                              ? `Current PDF: ${candidate.offer_letter.attachment_name}`
                                              : 'Attach Custom PDF Offer Letter (Optional)'}
                                    </span>
                                    <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200">
                                        Browse PDF
                                    </span>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        className="hidden"
                                        onChange={(e) =>
                                            setOfferPdfFile(
                                                e.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </label>
                            </div>
                        </div>

                        {/* Right 5 Cols: Live Official Letterhead Preview + Send Footer */}
                        <div className="flex flex-col border-t border-slate-200 bg-slate-100/80 lg:col-span-5 lg:border-t-0 lg:border-l">
                            <div className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-5 py-3">
                                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                                    Live Letterhead Preview
                                </span>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                    PDF Ready
                                </span>
                            </div>

                            <div className="flex-1 overflow-y-auto p-5">
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[11px] text-slate-800 shadow-sm">
                                    {/* Miniature Letterhead */}
                                    <div className="flex items-start justify-between gap-2 border-b-2 border-slate-900 pb-3">
                                        <div>
                                            {offerLogoPreview && (
                                                <img
                                                    src={offerLogoPreview}
                                                    alt="Logo"
                                                    className="mb-1.5 max-h-8 w-auto object-contain"
                                                />
                                            )}
                                            <p className="text-xs font-extrabold text-slate-900">
                                                {offerCompanyName ||
                                                    'Company Name'}
                                            </p>
                                            {offerCompanyAddress && (
                                                <p className="text-[10px] text-slate-400">
                                                    {offerCompanyAddress}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right text-[10px] text-slate-500">
                                            <p className="font-bold text-slate-800">
                                                OFFER LETTER
                                            </p>
                                            <p>{candidate.candidate_name}</p>
                                        </div>
                                    </div>

                                    {/* Pay & Terms Strip */}
                                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[10px]">
                                        <div>
                                            <p className="text-slate-400">
                                                Position
                                            </p>
                                            <p className="font-bold text-slate-900">
                                                {offerPositionTitle ||
                                                    candidate.position}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400">
                                                Compensation
                                            </p>
                                            <p className="font-bold text-emerald-700">
                                                {offerCompensation
                                                    ? withDollarSign(
                                                          offerCompensation,
                                                      )
                                                    : 'TBD'}{' '}
                                                (
                                                {offerPayFrequency})
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400">
                                                Location
                                            </p>
                                            <p className="font-semibold text-slate-700">
                                                {offerPropertyName ||
                                                    candidate.property_name}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400">
                                                Start Date
                                            </p>
                                            <p className="font-semibold text-slate-700">
                                                {offerStartDate || 'TBD'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Live Body */}
                                    <div className="mt-3 max-h-56 overflow-y-auto text-[11px] leading-relaxed whitespace-pre-wrap text-slate-600">
                                        {offerLetterBody}
                                    </div>

                                    {offerBenefits && (
                                        <div className="mt-3 rounded-lg border-l-2 border-sky-500 bg-sky-50/50 px-2.5 py-2 text-[10px] text-slate-600">
                                            <strong className="text-slate-800">
                                                Benefits:
                                            </strong>{' '}
                                            {offerBenefits}
                                        </div>
                                    )}

                                    {/* Signatures */}
                                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-[10px]">
                                        <div>
                                            {(offerHrSignature ??
                                                candidate.offer_letter
                                                    ?.hr_signature_data) && (
                                                <img
                                                    data-signature-surface=""
                                                    src={
                                                        offerHrSignature ??
                                                        candidate.offer_letter
                                                            ?.hr_signature_data ??
                                                        undefined
                                                    }
                                                    alt="HR signature"
                                                    className="mb-1 max-h-10 w-auto rounded-md bg-white object-contain p-1"
                                                />
                                            )}
                                            <p className="font-serif text-sm text-slate-900 italic">
                                                {offerHrSignerName ||
                                                    'HR Representative'}
                                            </p>
                                            <p className="text-slate-500">
                                                {offerHrSignerTitle ||
                                                    'Human Resources'}
                                            </p>
                                        </div>
                                        <div className="border-b border-dashed border-slate-300 pb-1 text-slate-400 italic">
                                            Employee Digital Signature
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sticky Send Footer */}
                            <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setOfferModalOpen(false)}
                                    className="rounded-xl text-xs"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={sendingOffer}
                                    className="rounded-xl bg-[#0B3B49] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#082c36]"
                                >
                                    {sendingOffer ? (
                                        <>
                                            <Loader2
                                                className="mr-1.5 h-3.5 w-3.5 animate-spin"
                                                aria-hidden="true"
                                            />
                                            Sending Offer...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="mr-1.5 h-3.5 w-3.5" />
                                            Send Official Offer Letter
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {deleteModal}
        </div>
    );
}

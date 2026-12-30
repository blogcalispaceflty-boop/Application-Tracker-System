import { approve as approveOffer } from '@/routes/portal/offer';
import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    Award,
    Bell,
    Briefcase,
    Building2,
    Calendar,
    Camera,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    Download,
    ExternalLink,
    Eye,
    FileCheck2,
    FileSignature,
    FileText,
    Lock,
    LogOut,
    MapPin,
    Play,
    Save,
    ShieldAlert,
    ShieldCheck,
    Upload,
    User as UserIcon,
    UserCheck,
    Video,
    X,
    XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AssessmentResultCard } from '@/components/assessment-result-card';
import { AtsBrandLogo } from '@/components/ats-logo';
import { GlassButton } from '@/components/liquid-glass';
import {
    GlassDialog,
    GlassDialogClose,
    GlassDialogContent,
    GlassDialogDescription,
    GlassDialogFooter,
    GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog';
import { toast } from '@/components/liquid-glass/glass-toast';
import { SignaturePad } from '@/components/signature-pad';
import { getCsrfHeaders } from '@/lib/csrf';
import { withDollarSign } from '@/lib/currency';

interface ProfileData {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip_code: string;
    emergency_contact_name: string;
    emergency_contact_phone: string;
    bio: string;
    avatar_url: string | null;
}

interface Props {
    userName: string;
    userEmail: string;
    profile: ProfileData;
    application: {
        ulid: string;
        position: string;
        property_name: string;
        stage: string;
        stage_label: string;
        status: string;
        status_label: string;
        compensation: string;
        start_date: string;
        offer_approved: boolean;
        offer_approved_at: string | null;
        offer_signature: string | null;
    } | null;
    steps: {
        application_approved: boolean;
        assessment_unlocked: boolean;
        assessment_passed: boolean;
        interview_unlocked: boolean;
        offer_unlocked: boolean;
        offer_approved: boolean;
        documents_unlocked: boolean;
        employee_active: boolean;
    };
    assessmentConfig: {
        total_marks: number;
        question_count: number;
        time_limit_minutes: number;
        passing_percentage: number;
        strict_proctoring: boolean;
        max_violations: number;
        bank_ready: boolean;
    };
    latestAttempt: {
        ulid: string;
        department: string | null;
        scored_marks: number;
        total_marks: number;
        percentage: number;
        passed: boolean;
        violations_count: number;
        flagged_for_cheating: boolean;
        auto_submitted_for_cheating: boolean;
        submitted_at: string | null;
        in_progress: boolean;
    } | null;
    latestInterview: {
        ulid: string;
        interview_type: 'in_person' | 'video';
        scheduled_date: string;
        scheduled_time: string;
        location_or_link: string;
        interviewer_name: string;
        instructions: string | null;
        status: 'scheduled' | 'completed' | 'cancelled';
        outcome:
            | 'rejected'
            | 'hold'
            | 'cleared'
            | 'under_review'
            | 'scheduled';
        evaluated_at: string | null;
    } | null;
    offerLetter: {
        ulid: string;
        company_name: string;
        company_address: string | null;
        company_logo_url: string | null;
        candidate_name: string;
        position_title: string;
        property_name: string | null;
        employment_type: string;
        compensation: string;
        pay_frequency: string;
        start_date: string;
        expiration_date: string | null;
        reporting_to: string | null;
        benefits_summary: string | null;
        letter_body: string;
        hr_signer_name: string | null;
        hr_signer_title: string | null;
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
    } | null;
    requiredDocuments: string[];
    digitalForms?: Record<
        string,
        { form_key: string; fill_url: string; status: string }
    >;
    documents: Array<{
        ulid: string;
        document_type: string;
        original_name: string;
        file_ext: string;
        status: string;
        review_note?: string | null;
        uploaded_at: string | null;
        view_url: string;
        download_url: string;
    }>;
    initialStep?: number | null;
}

const PORTAL_RELOAD_PROPS = [
    'application',
    'steps',
    'assessmentConfig',
    'latestAttempt',
    'latestInterview',
    'offerLetter',
    'requiredDocuments',
    'digitalForms',
    'documents',
    'profile',
];

function getDefaultActiveStep(steps: Props['steps']): number {
    if (steps.employee_active) {
        return 6;
    }
    if (steps.documents_unlocked) {
        return 5;
    }
    if (steps.offer_unlocked) {
        return 4;
    }
    if (steps.assessment_unlocked) {
        return 3;
    }
    if (steps.interview_unlocked) {
        return 2;
    }
    return 1;
}

export default function CandidatePortalDashboard({
    userName,
    userEmail,
    profile,
    application,
    steps,
    assessmentConfig,
    latestAttempt,
    latestInterview,
    offerLetter,
    requiredDocuments,
    digitalForms = {},
    documents,
    initialStep,
}: Props) {
    const [activeStep, setActiveStep] = useState<number>(() => {
        if (
            typeof initialStep === 'number' &&
            initialStep >= 1 &&
            initialStep <= 6
        ) {
            return initialStep;
        }
        if (typeof window !== 'undefined') {
            const param = Number(
                new URLSearchParams(window.location.search).get('step'),
            );
            if (Number.isInteger(param) && param >= 1 && param <= 6) {
                return param;
            }
        }
        return getDefaultActiveStep(steps);
    });

    useEffect(() => {
        if (
            typeof initialStep === 'number' &&
            initialStep >= 1 &&
            initialStep <= 6
        ) {
            setActiveStep(initialStep);
        }
    }, [initialStep]);
    const [showProfile, setShowProfile] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState<
        Array<{
            id: number;
            title: string;
            message: string;
            type: string;
            unread: boolean;
            time: string;
        }>
    >([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const lastSeenNotifIdRef = useRef<number | null>(null);

    const [uploadingType, setUploadingType] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [draggingType, setDraggingType] = useState<string | null>(null);
    const [previewDoc, setPreviewDoc] = useState<
        Props['documents'][number] | null
    >(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        profile.avatar_url,
    );

    const offerForm = useForm<{
        offer_signature: string;
        signature_data: string;
    }>({
        offer_signature: userName,
        signature_data: '',
    });

    const [consentChecked, setConsentChecked] = useState(false);

    const profileForm = useForm<{
        name: string;
        phone: string;
        address: string;
        city: string;
        state: string;
        zip_code: string;
        emergency_contact_name: string;
        emergency_contact_phone: string;
        bio: string;
        avatar: File | null;
    }>({
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        city: profile.city,
        state: profile.state,
        zip_code: profile.zip_code,
        emergency_contact_name: profile.emergency_contact_name,
        emergency_contact_phone: profile.emergency_contact_phone,
        bio: profile.bio,
        avatar: null,
    });

    // Live real-time notifications & automatic step refresh every 8 seconds
    const fetchCandidateNotifications = useCallback(async () => {
        try {
            const res = await fetch('/portal/notifications/live', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            if (!res.ok) {
                return;
            }
            const json = (await res.json()) as {
                items?: Array<{
                    id: number;
                    title: string;
                    message: string;
                    type: string;
                    unread: boolean;
                    time: string;
                }>;
                unread_count?: number;
                latest_id?: number;
            };
            if (Array.isArray(json.items)) {
                setNotifications(json.items);
                setUnreadCount(json.unread_count ?? 0);

                const latestId = json.latest_id ?? 0;
                if (
                    lastSeenNotifIdRef.current !== null &&
                    latestId > lastSeenNotifIdRef.current
                ) {
                    const fresh = json.items.filter(
                        (item) => item.id > (lastSeenNotifIdRef.current ?? 0),
                    );
                    fresh.slice(0, 2).forEach((item) => {
                        toast.success(item.title, {
                            description: item.message,
                        });
                    });
                    router.reload({
                        only: PORTAL_RELOAD_PROPS,
                    });
                }
                lastSeenNotifIdRef.current = latestId;
            }
        } catch {
            // Silent retry on next poll
        }
    }, []);

    useEffect(() => {
        void fetchCandidateNotifications();
        const timer = window.setInterval(() => {
            void fetchCandidateNotifications();
        }, 8000);
        return () => window.clearInterval(timer);
    }, [fetchCandidateNotifications]);

    const markCandidateNotifRead = async (id?: number) => {
        try {
            const res = await fetch('/portal/notifications/read', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    ...getCsrfHeaders(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(id !== undefined ? { id } : {}),
            });
            if (!res.ok) {
                toast.error('Could not mark notifications as read.');
                return;
            }
            if (id !== undefined) {
                setNotifications((prev) =>
                    prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
                );
                setUnreadCount((prev) => Math.max(0, prev - 1));
            } else {
                setUnreadCount(0);
                setNotifications((prev) =>
                    prev.map((n) => ({ ...n, unread: false })),
                );
                toast.success('All notifications marked as read.');
            }
        } catch {
            toast.error('Network error while updating notifications.');
        }
    };

    const clearCandidateNotifications = async (id?: number) => {
        try {
            const res = await fetch('/portal/notifications/clear', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    ...getCsrfHeaders(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(id !== undefined ? { id } : {}),
            });
            if (!res.ok) {
                toast.error('Could not clear notifications.');
                return;
            }
            if (id !== undefined) {
                setNotifications((prev) => {
                    const target = prev.find((n) => n.id === id);
                    if (target?.unread) {
                        setUnreadCount((c) => Math.max(0, c - 1));
                    }
                    return prev.filter((n) => n.id !== id);
                });
            } else {
                setNotifications([]);
                setUnreadCount(0);
                toast.success('All notifications cleared.');
            }
        } catch {
            toast.error('Network error while clearing notifications.');
        }
    };

    const completedStepsCount = [
        steps.application_approved,
        steps.assessment_passed,
        steps.offer_unlocked,
        steps.offer_approved,
        steps.documents_unlocked && documents.length > 0,
        steps.employee_active,
    ].filter(Boolean).length;
    const progressPct = Math.round((completedStepsCount / 6) * 100);

    const initials = userName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    const handleStartAssessment = () => {
        router.post('/portal/assessment/start');
    };

    const handleApproveOffer = (e: React.FormEvent) => {
        e.preventDefault();
        if (!consentChecked) {
            toast.error(
                'Please confirm your legal e-signature consent before signing.',
            );
            return;
        }
        if (!offerForm.data.signature_data) {
            const message = 'Please draw your signature in the box.';
            offerForm.setError('signature_data', message);
            toast.error(message);
            return;
        }
        offerForm.post(approveOffer.url(), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'Offer digitally signed! Onboarding Document Upload is now unlocked.',
                );
            },
            onError: (errors: Record<string, string>) =>
                toast.error(
                    errors.offer ??
                        errors.offer_signature ??
                        errors.signature_data ??
                        'Could not sign the offer.',
                ),
        });
    };

    const handleUploadForType = (targetType: string, file: File | null) => {
        if (!file || uploadingType !== null) {
            return;
        }
        setUploadingType(targetType);
        setUploadProgress(15);
        const formData = new FormData();
        formData.append('document_type', targetType);
        formData.append('document', file);
        router.post('/portal/documents', formData, {
            preserveScroll: true,
            preserveState: true,
            onProgress: (progress) => {
                if (progress?.percentage) {
                    setUploadProgress(progress.percentage);
                }
            },
            onSuccess: () =>
                toast.success(`${targetType} uploaded securely & sent to HR.`),
            onError: () =>
                toast.error(
                    'Upload failed. Ensure file is PDF, DOC, JPG, or PNG under 10 MB.',
                ),
            onFinish: () => {
                setUploadingType(null);
                setUploadProgress(0);
            },
        });
    };

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();
        profileForm.post('/portal/profile', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Profile updated successfully.');
                setShowProfile(false);
            },
        });
    };

    const stepTiles = [
        {
            id: 1,
            title: 'Application',
            icon: Briefcase,
            unlocked: true,
            done: steps.application_approved,
        },
        {
            id: 2,
            title: 'Interview',
            icon: Calendar,
            unlocked: steps.interview_unlocked,
            done: steps.assessment_unlocked || steps.offer_unlocked,
        },
        {
            id: 3,
            title: 'Assessment',
            icon: ClipboardCheck,
            unlocked: steps.assessment_unlocked,
            done: steps.assessment_passed,
        },
        {
            id: 4,
            title: 'Offer Letter',
            icon: FileSignature,
            unlocked: steps.offer_unlocked,
            done: steps.offer_approved,
        },
        {
            id: 5,
            title: 'Documents',
            icon: FileText,
            unlocked: steps.documents_unlocked,
            done:
                steps.employee_active ||
                (steps.documents_unlocked && documents.length > 0),
        },
        {
            id: 6,
            title: 'Active Employee',
            icon: UserCheck,
            unlocked: steps.employee_active,
            done: steps.employee_active,
        },
    ];

    const visibleStepTiles = stepTiles.filter((t) => t.unlocked);
    const highestUnlockedStep =
        visibleStepTiles[visibleStepTiles.length - 1]?.id ?? 1;
    const safeActiveStep = visibleStepTiles.some((t) => t.id === activeStep)
        ? activeStep
        : highestUnlockedStep;

    useEffect(() => {
        if (!visibleStepTiles.some((t) => t.id === activeStep)) {
            setActiveStep(highestUnlockedStep);
        }
    }, [activeStep, highestUnlockedStep, visibleStepTiles.length]);

    return (
        <div className="ats-page relative min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-100 via-[#EEF3F8] to-slate-200/70 pb-16 text-slate-900 dark:from-[#070B12] dark:via-[#0B111E] dark:to-[#070A12] dark:text-slate-100">
            <Head title="Candidate Portal — ApplicantTrack ATS" />

            {/* Subtle Ambient Accent Glows (Matches /apply) */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
            />

            {/* Full-Width Slim Executive Top Bar (No Welcome / Journey clutter in Header) */}
            <header className="relative z-20 w-full border-b border-slate-200/80 bg-white shadow-xs">
                <div className="relative bg-gradient-to-r from-[#081726] via-[#0B293D] to-[#0B3B49] px-4 py-3 text-white sm:px-8 lg:px-10">
                    <img
                        src="/images/ats/hero-banner.webp"
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-luminosity"
                    />

                    {/* Top Utility Row — Brand on Left, Bell + Profile + Sign Out on Right */}
                    <div className="relative z-20 flex items-center justify-between gap-2">
                        <AtsBrandLogo
                            variant="dark"
                            size="sm"
                            subtitle="Candidate Portal"
                        />

                        <div className="flex items-center gap-2">
                            {/* Live Notification Bell (Right Side) */}
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!notifOpen) {
                                            void fetchCandidateNotifications();
                                        }
                                        setNotifOpen((p) => !p);
                                    }}
                                    aria-label="Notifications"
                                    className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur-xs transition hover:bg-white/20"
                                >
                                    <Bell className="h-4 w-4" />
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>

                                {notifOpen && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none"
                                            onClick={() => setNotifOpen(false)}
                                        />
                                        <div className="fixed inset-x-4 top-16 z-50 mx-auto max-w-sm overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-xl shadow-slate-900/15 sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mx-0 sm:mt-2 sm:w-[360px]">
                                            {/* Simple Minimal Header */}
                                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs font-bold text-slate-900">
                                                        Notifications
                                                    </span>
                                                    {unreadCount > 0 && (
                                                        <span className="rounded-full bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                                            {unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {unreadCount > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void markCandidateNotifRead()
                                                            }
                                                            className="text-[11px] font-semibold text-sky-700 transition hover:text-sky-900"
                                                        >
                                                            Mark all read
                                                        </button>
                                                    )}
                                                    {notifications.length >
                                                        0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                void clearCandidateNotifications()
                                                            }
                                                            className="text-[11px] font-semibold text-slate-500 transition hover:text-rose-600"
                                                        >
                                                            Clear all
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Clean Notification List */}
                                            <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                                                {notifications.length === 0 ? (
                                                    <div className="px-5 py-9 text-center">
                                                        <Bell className="mx-auto h-5 w-5 text-slate-300" />
                                                        <p className="mt-2 text-xs font-semibold text-slate-600">
                                                            No notifications yet
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                                            HR updates will
                                                            appear here
                                                            automatically.
                                                        </p>
                                                    </div>
                                                ) : (
                                                    notifications.map((n) => (
                                                        <div
                                                            key={n.id}
                                                            onClick={() => {
                                                                if (n.unread) {
                                                                    void markCandidateNotifRead(
                                                                        n.id,
                                                                    );
                                                                }
                                                            }}
                                                            className={`flex items-start gap-2.5 px-4 py-3 transition-colors hover:bg-slate-50 ${
                                                                n.unread
                                                                    ? 'cursor-pointer bg-sky-50/40'
                                                                    : 'bg-white'
                                                            }`}
                                                        >
                                                            <span
                                                                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                                                    n.unread
                                                                        ? 'bg-sky-500'
                                                                        : 'bg-slate-200'
                                                                }`}
                                                            />
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-baseline justify-between gap-2">
                                                                    <p className="truncate text-xs font-semibold text-slate-900">
                                                                        {
                                                                            n.title
                                                                        }
                                                                    </p>
                                                                    <span className="shrink-0 text-[10px] text-slate-400">
                                                                        {n.time}
                                                                    </span>
                                                                </div>
                                                                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                                                                    {n.message}
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                aria-label="Dismiss notification"
                                                                title="Dismiss"
                                                                onClick={(
                                                                    e,
                                                                ) => {
                                                                    e.stopPropagation();
                                                                    void clearCandidateNotifications(
                                                                        n.id,
                                                                    );
                                                                }}
                                                                className="mt-0.5 shrink-0 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Profile Toggle */}
                            <GlassButton
                                size="sm"
                                material={showProfile ? 'tinted' : 'clear'}
                                tint={0.28}
                                icon={<UserIcon />}
                                iconPosition="start"
                                onClick={() => {
                                    const next = !showProfile;
                                    setShowProfile(next);
                                    if (next) {
                                        router.reload({
                                            only: [
                                                'profile',
                                                'application',
                                                'steps',
                                            ],
                                        });
                                    }
                                }}
                                className={
                                    showProfile
                                        ? 'bg-amber-400 text-[#081726]'
                                        : 'text-white'
                                }
                            >
                                <span className="hidden sm:inline">
                                    My Profile
                                </span>
                            </GlassButton>

                            {/* Sign Out */}
                            <GlassButton
                                size="sm"
                                tint={0.28}
                                icon={<LogOut />}
                                iconPosition="start"
                                onClick={() => router.post('/logout')}
                                aria-label="Sign Out"
                                className="text-white"
                            >
                                <span className="hidden sm:inline">
                                    Sign Out
                                </span>
                            </GlassButton>
                        </div>
                    </div>
                </div>
            </header>

            <div className="relative z-10 flex w-full flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-8 sm:py-6 lg:flex-row lg:items-start lg:px-10">
                {/* Left Sidebar on Desktop / Compact Horizontal Scrollable Tabs on Mobile */}
                <aside className="w-full shrink-0 lg:sticky lg:top-6 lg:w-72">
                    <nav
                        aria-label="Hiring steps"
                        className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-3.5"
                    >
                        <div className="mb-2 flex items-center justify-between px-1.5 lg:mb-2.5 lg:px-2">
                            <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                Your Hiring Steps
                            </p>
                            <span className="font-mono text-[11px] font-bold text-slate-600">
                                {visibleStepTiles.length}/6 Open
                            </span>
                        </div>

                        <ol className="flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
                            {visibleStepTiles.map((tile) => {
                                const Icon = tile.icon;
                                const isActive =
                                    !showProfile && safeActiveStep === tile.id;
                                return (
                                    <li
                                        key={tile.id}
                                        className="shrink-0 lg:shrink"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowProfile(false);
                                                setActiveStep(tile.id);
                                                router.reload({
                                                    only: PORTAL_RELOAD_PROPS,
                                                });
                                            }}
                                            style={
                                                isActive
                                                    ? {
                                                          backgroundColor:
                                                              'var(--ats-accent, #2563EB)',
                                                      }
                                                    : undefined
                                            }
                                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all lg:w-full lg:gap-3 lg:py-2.5 ${
                                                isActive
                                                    ? 'text-white shadow-sm'
                                                    : tile.done
                                                      ? 'bg-emerald-50/80 text-emerald-900 hover:bg-emerald-100/80'
                                                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 lg:bg-transparent'
                                            }`}
                                        >
                                            <span
                                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg lg:h-8 lg:w-8 ${
                                                    isActive
                                                        ? 'bg-white/20 text-white'
                                                        : tile.done
                                                          ? 'bg-emerald-600 text-white'
                                                          : 'bg-white text-slate-600 lg:bg-slate-100'
                                                }`}
                                            >
                                                {tile.done ? (
                                                    <CheckCircle2 className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                                ) : (
                                                    <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                                                )}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-xs leading-tight font-bold whitespace-nowrap lg:truncate">
                                                    {tile.id}. {tile.title}
                                                </p>
                                                <p
                                                    className={`mt-0.5 hidden text-[10px] font-medium lg:block ${
                                                        isActive
                                                            ? 'text-white/80'
                                                            : tile.done
                                                              ? 'text-emerald-700'
                                                              : 'text-slate-400'
                                                    }`}
                                                >
                                                    {tile.done
                                                        ? 'Completed'
                                                        : 'Action Required'}
                                                </p>
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>

                        <div className="mt-3 hidden border-t border-slate-100 pt-3 lg:block">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowProfile(true);
                                    router.reload({
                                        only: [
                                            'profile',
                                            'application',
                                            'steps',
                                        ],
                                    });
                                }}
                                style={
                                    showProfile
                                        ? {
                                              backgroundColor:
                                                  'var(--ats-accent, #2563EB)',
                                          }
                                        : undefined
                                }
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                                    showProfile
                                        ? 'text-white shadow-sm'
                                        : 'text-slate-700 hover:bg-slate-100'
                                }`}
                            >
                                <span
                                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                        showProfile
                                            ? 'bg-white/20 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    <UserIcon className="h-4 w-4" />
                                </span>
                                <span className="text-xs font-bold">
                                    My Profile
                                </span>
                            </button>
                        </div>

                        {visibleStepTiles.length < 6 && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] text-slate-500">
                                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                                <span>
                                    Next step appears automatically once enabled
                                    by HR.
                                </span>
                            </div>
                        )}
                    </nav>
                </aside>

                {/* Right Full-Width Content Workspace */}
                <main className="min-w-0 flex-1 space-y-5">
                    {/* Proper Candidate / Accepted Employee Dashboard Overview Card */}
                    {!showProfile && (
                        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3.5">
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt={userName}
                                            className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-slate-200"
                                        />
                                    ) : (
                                        <div
                                            style={{
                                                backgroundColor:
                                                    'var(--ats-accent, #2563EB)',
                                            }}
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-xs"
                                        >
                                            {initials}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                                                Welcome, {userName}
                                            </h1>
                                            {application && (
                                                <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200">
                                                    {application.stage_label}
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-0.5 truncate text-xs text-slate-500">
                                            {application
                                                ? `${application.position} · ${application.property_name}`
                                                : userEmail}
                                        </p>
                                    </div>
                                </div>

                                {/* Journey Progress Widget */}
                                <div className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 sm:w-56">
                                    <div className="flex items-center justify-between text-[11px] font-bold">
                                        <span className="text-slate-600">
                                            Hiring Journey
                                        </span>
                                        <span className="font-mono text-slate-900 tabular-nums">
                                            {completedStepsCount}/6 (
                                            {progressPct}%)
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                        <div
                                            className="h-full rounded-full transition-all duration-300"
                                            style={{
                                                width: `${progressPct}%`,
                                                backgroundColor:
                                                    'var(--ats-accent, #2563EB)',
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Accepted Offer → Full Employee Onboarding Dashboard KPI Strip */}
                            {steps.offer_approved && (
                                <div className="mt-5 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2 xl:grid-cols-4">
                                    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-3.5">
                                        <p className="text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                                            Offer Status
                                        </p>
                                        <p className="mt-1 text-sm font-extrabold text-emerald-900">
                                            Signed &amp; Accepted
                                        </p>
                                        {offerLetter && (
                                            <a
                                                href={offerLetter.document_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline"
                                            >
                                                <Download className="h-3 w-3" />
                                                Download Signed PDF
                                            </a>
                                        )}
                                    </div>
                                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Approved Compensation
                                        </p>
                                        <p className="mt-1 text-sm font-extrabold text-slate-900">
                                            {withDollarSign(
                                                offerLetter?.compensation ||
                                                    application?.compensation,
                                            )}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            {offerLetter?.pay_frequency ||
                                                'Per Offer Letter'}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Start Date
                                        </p>
                                        <p className="mt-1 text-sm font-extrabold text-slate-900">
                                            {offerLetter?.start_date ||
                                                application?.start_date}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            {offerLetter?.property_name ||
                                                application?.property_name}
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                            Onboarding Docs
                                        </p>
                                        <p className="mt-1 font-mono text-sm font-extrabold text-slate-900">
                                            {
                                                documents.filter(
                                                    (d) =>
                                                        d.status === 'verified',
                                                ).length
                                            }{' '}
                                            / {documents.length} Verified
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setActiveStep(5)}
                                            className="mt-1 text-[11px] font-bold text-sky-700 hover:underline"
                                        >
                                            Manage Documents →
                                        </button>
                                    </div>
                                </div>
                            )}
                        </section>
                    )}

                    {/* ========================================================= */}
                    {/* PROFILE EDITOR VIEW                                       */}
                    {/* ========================================================= */}
                    {showProfile ? (
                        <form
                            onSubmit={handleSaveProfile}
                            className="max-w-3xl space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">
                                        My Personal Profile
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Keep your photo, phone, address, and
                                        emergency contact up to date for HR.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowProfile(false)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to Steps
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt={profileForm.data.name}
                                        className="h-16 w-16 rounded-full border border-slate-200 object-cover shadow-xs"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-lg font-bold text-slate-600">
                                        {initials}
                                    </div>
                                )}
                                <div>
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                        <Camera className="h-3.5 w-3.5" />
                                        Upload Profile Photo
                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file =
                                                    e.target.files?.[0] ?? null;
                                                profileForm.setData(
                                                    'avatar',
                                                    file,
                                                );
                                                if (file) {
                                                    setAvatarPreview(
                                                        URL.createObjectURL(
                                                            file,
                                                        ),
                                                    );
                                                }
                                            }}
                                        />
                                    </label>
                                    <p className="mt-1 text-[11px] text-slate-400">
                                        JPG, PNG, or WEBP up to 4 MB.
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={profileForm.data.name}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        disabled
                                        value={profile.email}
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs text-slate-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        value={profileForm.data.phone}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'phone',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Street Address
                                    </label>
                                    <input
                                        type="text"
                                        value={profileForm.data.address}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'address',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        City
                                    </label>
                                    <input
                                        type="text"
                                        value={profileForm.data.city}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'city',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        State
                                    </label>
                                    <input
                                        type="text"
                                        value={profileForm.data.state}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'state',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        ZIP Code
                                    </label>
                                    <input
                                        type="text"
                                        value={profileForm.data.zip_code}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'zip_code',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Emergency Contact Name
                                    </label>
                                    <input
                                        type="text"
                                        value={
                                            profileForm.data
                                                .emergency_contact_name
                                        }
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'emergency_contact_name',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700">
                                        Emergency Contact Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={
                                            profileForm.data
                                                .emergency_contact_phone
                                        }
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'emergency_contact_phone',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3.5 text-xs text-slate-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700">
                                    Bio / Notes for HR
                                </label>
                                <textarea
                                    rows={3}
                                    value={profileForm.data.bio}
                                    onChange={(e) =>
                                        profileForm.setData(
                                            'bio',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-900"
                                />
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                    className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4" />
                                    {profileForm.processing
                                        ? 'Saving...'
                                        : 'Save Profile'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        /* ========================================================= */
                        /* FOCUSED SINGLE-STEP CARD (ZERO CLUTTER, ZERO DUPLICATION) */
                        /* ========================================================= */
                        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                            {/* STEP 1: APPLICATION APPROVED */}
                            {safeActiveStep === 1 && (
                                <div className="space-y-6">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                <CheckCircle2 className="h-3.5 w-3.5" />{' '}
                                                Step 1 Complete
                                            </span>
                                            <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
                                                Application Approved by HR
                                            </h2>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Your digital employment
                                                application has been reviewed
                                                and approved.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-3">
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Applied Role
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-900">
                                                {application?.position ?? '—'}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Location / Property
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-900">
                                                {application?.property_name ??
                                                    '—'}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Projected Start
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-slate-900">
                                                {application?.start_date ??
                                                    'TBD'}
                                            </p>
                                        </div>
                                    </div>

                                    {steps.interview_unlocked &&
                                    !steps.assessment_unlocked &&
                                    !steps.offer_unlocked ? (
                                        <div className="flex justify-end border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                onClick={() => setActiveStep(2)}
                                                style={{
                                                    backgroundColor:
                                                        'var(--ats-accent, #2563EB)',
                                                }}
                                                className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md transition hover:opacity-95"
                                            >
                                                Continue to Interview
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : steps.assessment_unlocked &&
                                      !steps.assessment_passed ? (
                                        <div className="flex justify-end border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                onClick={() => setActiveStep(3)}
                                                style={{
                                                    backgroundColor:
                                                        'var(--ats-accent, #2563EB)',
                                                }}
                                                className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md transition hover:opacity-95"
                                            >
                                                Continue to Assessment
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : highestUnlockedStep > 1 ? (
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Application Approved
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setActiveStep(
                                                        highestUnlockedStep,
                                                    )
                                                }
                                                style={{
                                                    backgroundColor:
                                                        'var(--ats-accent, #2563EB)',
                                                }}
                                                className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                                            >
                                                Go to Current Step
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : null}
                                </div>
                            )}

                            {/* STEP 3: PROCTORED SKILLS ASSESSMENT */}
                            {safeActiveStep === 3 && (
                                <div className="space-y-6">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                                                Step 3 · Role-Matched Skills
                                                Assessment
                                            </span>
                                            <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
                                                {assessmentConfig.total_marks}
                                                -Mark Proctored Exam
                                            </h2>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Randomized MCQs tailored to{' '}
                                                {application?.position ??
                                                    'your role'}
                                                . Server timer runs continuously
                                                and auto-submits at 00:00.
                                            </p>
                                        </div>
                                        {steps.assessment_passed ? (
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                <CheckCircle2 className="h-4 w-4" />{' '}
                                                Passed
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleStartAssessment}
                                                disabled={
                                                    !assessmentConfig.bank_ready
                                                }
                                                style={{
                                                    backgroundColor:
                                                        'var(--ats-accent, #2563EB)',
                                                }}
                                                className="inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-50"
                                            >
                                                <Play className="h-4 w-4" />
                                                {latestAttempt?.in_progress
                                                    ? 'Resume Timed Exam'
                                                    : latestAttempt
                                                      ? 'Retake Randomized Exam'
                                                      : 'Start Proctored Exam'}
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-sm">
                                            <div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/60">
                                                <ClipboardCheck className="h-4 w-4" />
                                            </div>
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Questions
                                            </p>
                                            <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                                                {
                                                    assessmentConfig.question_count
                                                }
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-sm">
                                            <div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/60">
                                                <Award className="h-4 w-4" />
                                            </div>
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Total Marks
                                            </p>
                                            <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                                                {assessmentConfig.total_marks}
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-sm">
                                            <div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/60">
                                                <Clock className="h-4 w-4" />
                                            </div>
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Time Limit
                                            </p>
                                            <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                                                {
                                                    assessmentConfig.time_limit_minutes
                                                }{' '}
                                                min
                                            </p>
                                        </div>
                                        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-sm">
                                            <div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60">
                                                <CheckCircle2 className="h-4 w-4" />
                                            </div>
                                            <p className="text-[11px] font-semibold text-slate-500">
                                                Passing
                                            </p>
                                            <p className="mt-1 font-mono text-lg font-bold text-emerald-700">
                                                {
                                                    assessmentConfig.passing_percentage
                                                }
                                                %
                                            </p>
                                        </div>
                                    </div>

                                    {assessmentConfig.strict_proctoring && (
                                        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-900">
                                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                                            <p>
                                                <strong>
                                                    Strict Anti-Cheat Enabled:
                                                </strong>{' '}
                                                Fullscreen mode, screenshot
                                                &amp; copy lock, and tab-switch
                                                tracking are enforced (max{' '}
                                                <strong>
                                                    {
                                                        assessmentConfig.max_violations
                                                    }{' '}
                                                    strikes
                                                </strong>
                                                ).
                                            </p>
                                        </div>
                                    )}

                                    {latestAttempt &&
                                        latestAttempt.submitted_at && (
                                            <AssessmentResultCard
                                                attempt={{
                                                    ...latestAttempt,
                                                    department:
                                                        latestAttempt.department ??
                                                        undefined,
                                                }}
                                                passingPercentage={
                                                    assessmentConfig.passing_percentage
                                                }
                                                position={application?.position}
                                                bankReady={
                                                    assessmentConfig.bank_ready
                                                }
                                                interviewUnlocked={
                                                    steps.offer_unlocked
                                                }
                                                nextStepLabel="Continue to Offer Letter"
                                                onRetake={handleStartAssessment}
                                                onContinueToInterview={() =>
                                                    setActiveStep(4)
                                                }
                                            />
                                        )}
                                </div>
                            )}

                            {/* STEP 2: INTERVIEW & SELECTION */}
                            {safeActiveStep === 2 && (
                                <div className="space-y-6">
                                    {!steps.interview_unlocked ? (
                                        <div className="py-8 text-center">
                                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                                <Lock className="h-7 w-7" />
                                            </div>
                                            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                                                Step 2 Locked
                                            </h2>
                                            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                                                Once HR approves your
                                                application, your In-Person
                                                Office Visit or Online
                                                Video Interview.
                                            </p>
                                        </div>
                                    ) : latestInterview ? (
                                        <div className="space-y-5">
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                                                latestInterview.interview_type ===
                                                                'in_person'
                                                                    ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                                                                    : 'bg-sky-50 text-sky-700 ring-1 ring-sky-200'
                                                            }`}
                                                        >
                                                            {latestInterview.interview_type ===
                                                            'in_person' ? (
                                                                <>
                                                                    <Building2 className="h-3.5 w-3.5" />
                                                                    In-Person
                                                                    Office Visit
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Video className="h-3.5 w-3.5" />
                                                                    Online Video
                                                                    Interview
                                                                </>
                                                            )}
                                                        </span>
                                                        {(application?.status ===
                                                            'rejected' ||
                                                            latestInterview.outcome ===
                                                                'rejected') && (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
                                                                <XCircle className="h-3.5 w-3.5" />
                                                                Rejected
                                                            </span>
                                                        )}
                                                        {application?.status !==
                                                            'rejected' &&
                                                            latestInterview.outcome ===
                                                                'hold' && (
                                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
                                                                    <Clock className="h-3.5 w-3.5" />
                                                                    On Hold
                                                                </span>
                                                            )}
                                                        {application?.status !==
                                                            'rejected' &&
                                                            latestInterview.outcome !==
                                                                'hold' &&
                                                            latestInterview.outcome !==
                                                                'rejected' &&
                                                            steps.offer_unlocked && (
                                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                                    Cleared
                                                                </span>
                                                            )}
                                                    </div>
                                                    <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
                                                        {application?.status ===
                                                            'rejected' ||
                                                        latestInterview.outcome ===
                                                            'rejected'
                                                            ? 'Interview Completed — Not Selected'
                                                            : latestInterview.outcome ===
                                                                'hold'
                                                              ? 'Interview Completed — On Hold'
                                                              : steps.offer_unlocked
                                                                ? 'Interview Completed & Cleared!'
                                                                : latestInterview.status ===
                                                                    'completed'
                                                                  ? 'Interview Completed — Under HR Review'
                                                                  : 'Your Interview Is Scheduled'}
                                                    </h2>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {application?.status ===
                                                            'rejected' ||
                                                        latestInterview.outcome ===
                                                            'rejected'
                                                            ? 'Thank you for taking the time to interview with us. Unfortunately, we will not be moving forward with your application at this time.'
                                                            : latestInterview.outcome ===
                                                                'hold'
                                                              ? 'Thank you for interviewing with us. Your application is currently on hold while HR completes the final review. We will notify you here once there is an update.'
                                                              : steps.offer_unlocked
                                                                ? 'Congratulations! You have cleared the interview stage. Open your offer letter in Step 4 to review and sign.'
                                                                : latestInterview.status ===
                                                                    'completed'
                                                                  ? 'Thank you for attending your interview. HR is reviewing your feedback and will notify you here with the next steps.'
                                                                  : latestInterview.interview_type ===
                                                                      'in_person'
                                                                    ? 'Please visit our office at the address below for your in-person interview.'
                                                                    : 'Join your online video interview using the secure meeting link below.'}
                                                    </p>
                                                </div>
                                                {steps.offer_unlocked ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveStep(4)
                                                        }
                                                        style={{
                                                            backgroundColor:
                                                                'var(--ats-accent, #2563EB)',
                                                        }}
                                                        className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-md"
                                                    >
                                                        Open Offer Letter
                                                        <ArrowRight className="h-4 w-4" />
                                                    </button>
                                                ) : steps.assessment_unlocked ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setActiveStep(3)
                                                        }
                                                        style={{
                                                            backgroundColor:
                                                                'var(--ats-accent, #2563EB)',
                                                        }}
                                                        className="inline-flex h-10 items-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-md"
                                                    >
                                                        Continue to Assessment
                                                        <ArrowRight className="h-4 w-4" />
                                                    </button>
                                                ) : null}
                                            </div>

                                            {(application?.status ===
                                                'rejected' ||
                                                latestInterview.outcome ===
                                                    'rejected') && (
                                                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-800">
                                                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                                                    <div>
                                                        <p className="font-bold text-rose-900">
                                                            Status: Rejected
                                                        </p>
                                                        <p className="mt-0.5 text-rose-700">
                                                            HR has updated your
                                                            interview outcome.
                                                            Thank you for your
                                                            interest in{' '}
                                                            {application?.position ??
                                                                'this role'}
                                                            .
                                                            {latestInterview.evaluated_at
                                                                ? ` Updated ${latestInterview.evaluated_at}.`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {application?.status !==
                                                'rejected' &&
                                                latestInterview.outcome ===
                                                    'hold' && (
                                                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-800">
                                                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                                                        <div>
                                                            <p className="font-bold text-amber-900">
                                                                Status: On Hold
                                                            </p>
                                                            <p className="mt-0.5 text-amber-700">
                                                                Your application
                                                                is currently on
                                                                hold while HR
                                                                reviews other
                                                                candidates and
                                                                finalizes next
                                                                steps. You will
                                                                be notified here
                                                                as soon as there
                                                                is an update.
                                                                {latestInterview.evaluated_at
                                                                    ? ` Updated ${latestInterview.evaluated_at}.`
                                                                    : ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                            <div className="grid gap-3 sm:grid-cols-3">
                                                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                                    <p className="text-[11px] font-semibold text-slate-500">
                                                        Date
                                                    </p>
                                                    <p className="mt-1 text-sm font-bold text-slate-900">
                                                        {
                                                            latestInterview.scheduled_date
                                                        }
                                                    </p>
                                                </div>
                                                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                                    <p className="text-[11px] font-semibold text-slate-500">
                                                        Time
                                                    </p>
                                                    <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                                                        {
                                                            latestInterview.scheduled_time
                                                        }
                                                    </p>
                                                </div>
                                                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                                                    <p className="text-[11px] font-semibold text-slate-500">
                                                        Interviewer
                                                    </p>
                                                    <p className="mt-1 text-sm font-bold text-slate-900">
                                                        {
                                                            latestInterview.interviewer_name
                                                        }
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                                {latestInterview.interview_type ===
                                                'in_person' ? (
                                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                                        <div className="flex items-start gap-3">
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                                                                <MapPin className="h-5 w-5" />
                                                            </div>
                                                            <div>
                                                                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Office Visit
                                                                    Location
                                                                </p>
                                                                <p className="mt-0.5 text-sm font-bold text-slate-900">
                                                                    {
                                                                        latestInterview.location_or_link
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <a
                                                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(latestInterview.location_or_link)}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-bold text-slate-700 hover:bg-slate-100"
                                                        >
                                                            Open in Maps
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                        </a>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                                        <div className="flex items-start gap-3">
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                                <Video className="h-5 w-5" />
                                                            </div>
                                                            <div>
                                                                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                                                    Online Video
                                                                    Meeting Room
                                                                </p>
                                                                <p className="mt-0.5 text-xs font-semibold break-all text-sky-700">
                                                                    {
                                                                        latestInterview.location_or_link
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <a
                                                            href={
                                                                latestInterview.location_or_link
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            style={{
                                                                backgroundColor:
                                                                    'var(--ats-accent, #2563EB)',
                                                            }}
                                                            className="inline-flex h-11 items-center gap-2 rounded-xl px-5 text-xs font-bold text-white shadow-md transition hover:brightness-110"
                                                        >
                                                            <Video className="h-4 w-4" />
                                                            Join Video Interview
                                                            <ExternalLink className="h-3.5 w-3.5" />
                                                        </a>
                                                    </div>
                                                )}

                                                {latestInterview.instructions && (
                                                    <div className="mt-4 rounded-xl border border-amber-200/70 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                                                        <strong>
                                                            HR Instructions:
                                                        </strong>{' '}
                                                        {
                                                            latestInterview.instructions
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="py-6 text-center">
                                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 ring-1 ring-sky-200">
                                                <Clock className="h-7 w-7" />
                                            </div>
                                            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                                                {steps.offer_unlocked
                                                    ? 'Interview Cleared!'
                                                    : steps.assessment_unlocked
                                                      ? 'Interview Cleared — Proceed to Assessment'
                                                      : 'Application Approved — Awaiting Interview Schedule'}
                                            </h2>
                                            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                                                {steps.offer_unlocked
                                                    ? 'Congratulations! You cleared the interview stage and your Employment Offer is ready in Step 4.'
                                                    : steps.assessment_unlocked
                                                      ? 'Your skills assessment is now unlocked in Step 3. Complete it to move forward to your offer.'
                                                      : 'HR will schedule your In-Person Office Visit or Online Video Interview shortly and notify you here in real time.'}
                                            </p>
                                            {steps.offer_unlocked ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveStep(4)
                                                    }
                                                    style={{
                                                        backgroundColor:
                                                            'var(--ats-accent, #2563EB)',
                                                    }}
                                                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md"
                                                >
                                                    Open Offer Letter
                                                    <ArrowRight className="h-4 w-4" />
                                                </button>
                                            ) : steps.assessment_unlocked ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveStep(3)
                                                    }
                                                    style={{
                                                        backgroundColor:
                                                            'var(--ats-accent, #2563EB)',
                                                    }}
                                                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-xs font-bold text-white shadow-md"
                                                >
                                                    Continue to Assessment
                                                    <ArrowRight className="h-4 w-4" />
                                                </button>
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* STEP 4: OFFER LETTER & DIGITAL E-SIGNATURE */}
                            {safeActiveStep === 4 && (
                                <div className="space-y-6">
                                    {!steps.offer_unlocked ? (
                                        <div className="py-8 text-center">
                                            <Lock className="mx-auto h-10 w-10 text-slate-300" />
                                            <h2 className="mt-3 text-lg font-bold text-slate-900">
                                                Employment Offer Locked
                                            </h2>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Unlocks automatically once HR
                                                selects you and issues your
                                                official offer letter.
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Top Action Bar */}
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <div>
                                                    <h2 className="text-xl font-extrabold text-slate-900">
                                                        Official Employment
                                                        Offer Letter
                                                    </h2>
                                                    <p className="text-xs text-slate-500">
                                                        Review your complete
                                                        offer terms and affix
                                                        your digital signature
                                                        below.
                                                    </p>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {offerLetter && (
                                                        <a
                                                            href={
                                                                offerLetter.document_url
                                                            }
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
                                                        >
                                                            <Download className="h-3.5 w-3.5 text-sky-600" />
                                                            {steps.offer_approved
                                                                ? 'Download / Print Signed PDF'
                                                                : 'Print / Save PDF'}
                                                        </a>
                                                    )}
                                                    {steps.offer_approved && (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                            <Award className="h-4 w-4" />{' '}
                                                            Digitally Signed
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Branded Official Letterhead Sheet */}
                                            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                                                {/* Letterhead Header with Company Logo */}
                                                <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
                                                    <div>
                                                        {offerLetter?.company_logo_url && (
                                                            <img
                                                                src={
                                                                    offerLetter.company_logo_url
                                                                }
                                                                alt={
                                                                    offerLetter.company_name
                                                                }
                                                                className="mb-2.5 max-h-14 w-auto object-contain"
                                                            />
                                                        )}
                                                        <h3 className="text-lg font-extrabold tracking-tight text-slate-900">
                                                            {offerLetter?.company_name ||
                                                                application?.property_name ||
                                                                'ApplicantTrack ATS'}
                                                        </h3>
                                                        {offerLetter?.company_address && (
                                                            <p className="mt-0.5 text-xs text-slate-500">
                                                                {
                                                                    offerLetter.company_address
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="text-left text-xs text-slate-500 sm:text-right">
                                                        <p>
                                                            <strong className="text-slate-800">
                                                                Prepared For:
                                                            </strong>{' '}
                                                            {offerLetter?.candidate_name ||
                                                                userName}
                                                        </p>
                                                        {offerLetter?.sent_at && (
                                                            <p className="mt-0.5">
                                                                <strong className="text-slate-800">
                                                                    Offer Date:
                                                                </strong>{' '}
                                                                {
                                                                    offerLetter.sent_at
                                                                }
                                                            </p>
                                                        )}
                                                        {offerLetter?.expiration_date && (
                                                            <p className="mt-0.5">
                                                                <strong className="text-slate-800">
                                                                    Valid Until:
                                                                </strong>{' '}
                                                                {
                                                                    offerLetter.expiration_date
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Compensation & Role Terms Grid */}
                                                <div className="mt-5 grid gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-3">
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Position Title
                                                        </p>
                                                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                                                            {offerLetter?.position_title ||
                                                                application?.position}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Compensation / Pay
                                                        </p>
                                                        <p className="mt-0.5 text-sm font-extrabold text-emerald-700">
                                                            {withDollarSign(
                                                                offerLetter?.compensation ||
                                                                    application?.compensation,
                                                            )}
                                                            {offerLetter?.pay_frequency
                                                                ? ` (${offerLetter.pay_frequency})`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Employment Type
                                                        </p>
                                                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                                                            {offerLetter?.employment_type ||
                                                                'Full-time'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Work Location
                                                        </p>
                                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                                            {offerLetter?.property_name ||
                                                                application?.property_name}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Start Date
                                                        </p>
                                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                                            {offerLetter?.start_date ||
                                                                application?.start_date}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Reporting To
                                                        </p>
                                                        <p className="mt-0.5 text-xs font-semibold text-slate-800">
                                                            {offerLetter?.reporting_to ||
                                                                'Hiring Manager'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Full Offer Letter Body */}
                                                {offerLetter?.letter_body && (
                                                    <div className="mt-5 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                                                        {
                                                            offerLetter.letter_body
                                                        }
                                                    </div>
                                                )}

                                                {offerLetter?.benefits_summary && (
                                                    <div className="mt-5 rounded-xl border-l-4 border-sky-500 bg-sky-50/50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                                                        <strong className="text-slate-900">
                                                            Benefits &amp;
                                                            Additional Terms:
                                                        </strong>{' '}
                                                        {
                                                            offerLetter.benefits_summary
                                                        }
                                                    </div>
                                                )}

                                                {/* Optional Attached Custom PDF Viewer */}
                                                {offerLetter?.attachment_url && (
                                                    <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                            <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                                                                <FileText className="h-4 w-4 text-rose-600" />
                                                                Attached Offer
                                                                Document:{' '}
                                                                {
                                                                    offerLetter.attachment_name
                                                                }
                                                            </span>
                                                            <a
                                                                href={
                                                                    offerLetter.attachment_url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                                                            >
                                                                Open Full PDF
                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                            </a>
                                                        </div>
                                                        <iframe
                                                            src={
                                                                offerLetter.attachment_url
                                                            }
                                                            title={
                                                                offerLetter.attachment_name ||
                                                                'Offer Letter PDF'
                                                            }
                                                            className="h-80 w-full rounded-xl border border-slate-200 bg-white"
                                                        />
                                                    </div>
                                                )}

                                                {/* Employer Signatory */}
                                                {offerLetter?.hr_signer_name && (
                                                    <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-600">
                                                        <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                            Authorized Employer
                                                            Representative
                                                        </p>
                                                        {offerLetter.hr_signature_data && (
                                                            <img
                                                                data-signature-surface=""
                                                                src={
                                                                    offerLetter.hr_signature_data
                                                                }
                                                                alt="Employer signature"
                                                                className="mt-1 h-12 rounded-md bg-white object-contain p-1"
                                                            />
                                                        )}
                                                        <p className="mt-1 font-serif text-xl text-slate-900 italic">
                                                            {
                                                                offerLetter.hr_signer_name
                                                            }
                                                        </p>
                                                        <p className="font-semibold text-slate-800">
                                                            {
                                                                offerLetter.hr_signer_name
                                                            }
                                                            {offerLetter.hr_signer_title
                                                                ? ` · ${offerLetter.hr_signer_title}`
                                                                : ''}
                                                        </p>
                                                    </div>
                                                )}
                                            </article>

                                            {/* Signed Confirmation OR Interactive Digital Signature Pad */}
                                            {steps.offer_approved ? (
                                                <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-xs text-emerald-900">
                                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                                        <div>
                                                            <p className="font-bold text-emerald-900">
                                                                Digitally Signed
                                                                &amp; Accepted
                                                            </p>
                                                            <p className="mt-0.5 text-emerald-800">
                                                                Signed by{' '}
                                                                <strong>
                                                                    {
                                                                        application?.offer_signature
                                                                    }
                                                                </strong>{' '}
                                                                on{' '}
                                                                <strong>
                                                                    {
                                                                        application?.offer_approved_at
                                                                    }
                                                                </strong>
                                                            </p>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setActiveStep(5)
                                                            }
                                                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                                                        >
                                                            Upload Onboarding
                                                            Docs
                                                            <ArrowRight className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                    {offerLetter?.signature_data && (
                                                            <div
                                                                data-signature-surface=""
                                                                className="inline-block rounded-xl border border-emerald-200 bg-white p-2.5"
                                                            >
                                                                <img
                                                                    src={
                                                                        offerLetter.signature_data
                                                                    }
                                                                    alt="Your digital signature"
                                                                    className="max-h-16 w-auto object-contain"
                                                                />
                                                            </div>
                                                        )}
                                                    {offerLetter?.signature_hash && (
                                                        <p className="font-mono text-[10px] break-all text-emerald-700/90">
                                                            Verification
                                                            SHA-256:{' '}
                                                            {
                                                                offerLetter.signature_hash
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <form
                                                    onSubmit={
                                                        handleApproveOffer
                                                    }
                                                    className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 sm:p-6"
                                                >
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div>
                                                            <h3 className="text-sm font-bold text-slate-900">
                                                                Digital
                                                                Signature
                                                                Acceptance
                                                            </h3>
                                                            <p className="text-xs text-slate-500">
                                                                Draw your
                                                                signature with
                                                                your
                                                                mouse/finger and
                                                                enter your full
                                                                legal name
                                                                below.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <SignaturePad
                                                        id="offer_signature_pad"
                                                        label="Draw your signature"
                                                        signerName={
                                                            offerForm.data
                                                                .offer_signature
                                                        }
                                                        error={
                                                            offerForm.errors
                                                                .signature_data
                                                        }
                                                        disabled={
                                                            offerForm.processing
                                                        }
                                                        onChange={(
                                                            dataUrl: string | null,
                                                        ) => {
                                                            offerForm.setData(
                                                                'signature_data',
                                                                dataUrl ?? '',
                                                            );
                                                            if (dataUrl) {
                                                                offerForm.clearErrors(
                                                                    'signature_data',
                                                                );
                                                            }
                                                        }}
                                                    />

                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-700">
                                                            Full Legal Name *
                                                        </label>
                                                        <input
                                                            type="text"
                                                            required
                                                            value={
                                                                offerForm.data
                                                                    .offer_signature
                                                            }
                                                            onChange={(e) =>
                                                                offerForm.setData(
                                                                    'offer_signature',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900"
                                                        />
                                                    </div>

                                                    <label className="flex items-start gap-2.5 text-xs text-slate-600">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                consentChecked
                                                            }
                                                            onChange={(e) =>
                                                                setConsentChecked(
                                                                    e.target
                                                                        .checked,
                                                                )
                                                            }
                                                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                                                        />
                                                        <span>
                                                            I have read and
                                                            accept the terms of
                                                            this Employment
                                                            Offer Letter and
                                                            agree that my
                                                            electronic signature
                                                            above is legally
                                                            binding.
                                                        </span>
                                                    </label>

                                                    <div className="flex justify-end">
                                                        <button
                                                            type="submit"
                                                            disabled={
                                                                offerForm.processing
                                                            }
                                                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:opacity-50"
                                                        >
                                                            <FileSignature className="h-4 w-4" />
                                                            {offerForm.processing
                                                                ? 'Signing Offer...'
                                                                : 'Accept & Digitally Sign Offer Letter'}
                                                        </button>
                                                    </div>
                                                </form>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {/* STEP 5: ONBOARDING DOCUMENTS UPLOAD */}
                            {safeActiveStep === 5 && (
                                <div className="space-y-6">
                                    {!steps.documents_unlocked ? (
                                        <div className="py-8 text-center">
                                            <Lock className="mx-auto h-10 w-10 text-slate-300" />
                                            <h2 className="mt-3 text-lg font-bold text-slate-900">
                                                Onboarding Documents Locked
                                            </h2>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Document uploads strictly unlock
                                                after you review and e-sign your
                                                Employment Offer in Step 4.
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                                                        <ShieldCheck className="h-3.5 w-3.5" />{' '}
                                                        Encrypted Vault ·
                                                        Real-Time HR Sync
                                                    </span>
                                                    <h2 className="mt-2.5 text-xl font-extrabold text-slate-900">
                                                        Required Onboarding
                                                        Documents
                                                    </h2>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        Upload or drop each
                                                        HR-requested document
                                                        directly in the list
                                                        below (PDF, DOC, DOCX,
                                                        JPG, PNG up to 10 MB).
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2.5">
                                                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right">
                                                        <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                            Uploaded
                                                        </p>
                                                        <p className="font-mono text-sm font-extrabold text-slate-900">
                                                            {
                                                                requiredDocuments.filter(
                                                                    (
                                                                        typeLabel,
                                                                    ) =>
                                                                        documents.some(
                                                                            (
                                                                                d,
                                                                            ) =>
                                                                                d.document_type ===
                                                                                typeLabel,
                                                                        ),
                                                                ).length
                                                            }{' '}
                                                            /{' '}
                                                            {
                                                                requiredDocuments.length
                                                            }
                                                        </p>
                                                    </div>
                                                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2 text-right">
                                                        <p className="text-[10px] font-semibold tracking-wider text-emerald-700 uppercase">
                                                            Verified by HR
                                                        </p>
                                                        <p className="font-mono text-sm font-extrabold text-emerald-700">
                                                            {
                                                                requiredDocuments.filter(
                                                                    (
                                                                        typeLabel,
                                                                    ) =>
                                                                        documents.some(
                                                                            (
                                                                                d,
                                                                            ) =>
                                                                                d.document_type ===
                                                                                    typeLabel &&
                                                                                d.status ===
                                                                                    'verified',
                                                                        ),
                                                                ).length
                                                            }{' '}
                                                            /{' '}
                                                            {
                                                                requiredDocuments.length
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Required Documents List View */}
                                            {(() => {
                                                const missingRequired =
                                                    requiredDocuments.filter(
                                                        (typeLabel) =>
                                                            !documents.some(
                                                                (d) =>
                                                                    d.document_type ===
                                                                    typeLabel,
                                                            ),
                                                    );
                                                if (
                                                    documents.length === 0 ||
                                                    missingRequired.length === 0
                                                ) {
                                                    return null;
                                                }
                                                return (
                                                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
                                                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                                        <div>
                                                            <p className="font-bold">
                                                                New / Pending
                                                                Checklist Item
                                                                {missingRequired.length ===
                                                                1
                                                                    ? ''
                                                                    : 's'}
                                                            </p>
                                                            <p className="mt-0.5 text-amber-800">
                                                                Please upload:{' '}
                                                                <strong>
                                                                    {missingRequired.join(
                                                                        ', ',
                                                                    )}
                                                                </strong>
                                                                .
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                            {requiredDocuments.length === 0 ? (
                                                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
                                                    <Clock className="mx-auto h-9 w-9 text-slate-300" />
                                                    <h3 className="mt-3 text-sm font-bold text-slate-900">
                                                        Awaiting Onboarding Document List
                                                    </h3>
                                                    <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                                                        HR is preparing your required onboarding documents. Once HR selects and sends your checklist, your documents will appear here.
                                                    </p>
                                                </div>
                                            ) : (
                                            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                                                <div className="hidden grid-cols-[minmax(0,1fr)_140px_auto] items-center gap-4 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase sm:grid">
                                                    <span>Document</span>
                                                    <span>Status</span>
                                                    <span className="text-right">
                                                        Action
                                                    </span>
                                                </div>

                                                <div className="divide-y divide-slate-100">
                                                    {requiredDocuments.map(
                                                        (typeLabel, idx) => {
                                                            const existing =
                                                                documents.find(
                                                                    (d) =>
                                                                        d.document_type ===
                                                                        typeLabel,
                                                                );
                                                            const isUploadingThis =
                                                                uploadingType ===
                                                                typeLabel;
                                                            const isDraggingThis =
                                                                draggingType ===
                                                                typeLabel;

                                                            return (
                                                                <div
                                                                    key={
                                                                        typeLabel
                                                                    }
                                                                    onDragOver={(
                                                                        e,
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        setDraggingType(
                                                                            typeLabel,
                                                                        );
                                                                    }}
                                                                    onDragLeave={() =>
                                                                        setDraggingType(
                                                                            (
                                                                                prev,
                                                                            ) =>
                                                                                prev ===
                                                                                typeLabel
                                                                                    ? null
                                                                                    : prev,
                                                                        )
                                                                    }
                                                                    onDrop={(
                                                                        e,
                                                                    ) => {
                                                                        e.preventDefault();
                                                                        setDraggingType(
                                                                            null,
                                                                        );
                                                                        const dropped =
                                                                            e
                                                                                .dataTransfer
                                                                                .files?.[0] ??
                                                                            null;
                                                                        if (
                                                                            dropped
                                                                        ) {
                                                                            handleUploadForType(
                                                                                typeLabel,
                                                                                dropped,
                                                                            );
                                                                        }
                                                                    }}
                                                                    className={`flex flex-col gap-3 px-4 py-3.5 text-xs transition sm:grid sm:grid-cols-[minmax(0,1fr)_140px_auto] sm:items-center sm:gap-4 ${
                                                                        isDraggingThis
                                                                            ? 'bg-sky-50/80 ring-2 ring-[var(--ats-accent,#2563EB)] ring-inset'
                                                                            : 'hover:bg-slate-50/60'
                                                                    }`}
                                                                >
                                                                    {/* Document Info */}
                                                                    <div className="flex min-w-0 items-center gap-3">
                                                                        <span
                                                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                                                                existing?.status ===
                                                                                'verified'
                                                                                    ? 'bg-emerald-50 text-emerald-600'
                                                                                    : existing?.status ===
                                                                                        'rejected'
                                                                                      ? 'bg-rose-50 text-rose-600'
                                                                                      : existing
                                                                                        ? 'bg-amber-50 text-amber-600'
                                                                                        : 'bg-slate-100 text-slate-500'
                                                                            }`}
                                                                        >
                                                                            {existing?.status ===
                                                                            'verified' ? (
                                                                                <FileCheck2 className="h-4 w-4" />
                                                                            ) : existing?.status ===
                                                                              'rejected' ? (
                                                                                <AlertTriangle className="h-4 w-4" />
                                                                            ) : existing ? (
                                                                                <Clock className="h-4 w-4" />
                                                                            ) : (
                                                                                <FileText className="h-4 w-4" />
                                                                            )}
                                                                        </span>
                                                                        <div className="min-w-0 flex-1">
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-mono text-[10px] font-bold text-slate-400">
                                                                                    {String(
                                                                                        idx +
                                                                                            1,
                                                                                    ).padStart(
                                                                                        2,
                                                                                        '0',
                                                                                    )}
                                                                                </span>
                                                                                <p className="truncate font-bold text-slate-900">
                                                                                    {
                                                                                        typeLabel
                                                                                    }
                                                                                </p>
                                                                            </div>
                                                                            {isUploadingThis ? (
                                                                                <div className="mt-1.5 flex items-center gap-2">
                                                                                    <div className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-200">
                                                                                        <div
                                                                                            className="h-full rounded-full transition-all duration-200"
                                                                                            style={{
                                                                                                width: `${uploadProgress}%`,
                                                                                                backgroundColor:
                                                                                                    'var(--ats-accent, #2563EB)',
                                                                                            }}
                                                                                        />
                                                                                    </div>
                                                                                    <span className="font-mono text-[10px] font-semibold text-slate-600">
                                                                                        {
                                                                                            uploadProgress
                                                                                        }
                                                                                        %
                                                                                    </span>
                                                                                </div>
                                                                            ) : existing ? (
                                                                                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                                                                    {
                                                                                        existing.original_name
                                                                                    }
                                                                                    {existing.uploaded_at
                                                                                        ? ` · ${existing.uploaded_at}`
                                                                                        : ''}
                                                                                </p>
                                                                            ) : (
                                                                                <p className="mt-0.5 truncate text-[11px] text-slate-400">
                                                                                    Required
                                                                                    by
                                                                                    HR
                                                                                    ·
                                                                                    Click
                                                                                    Upload
                                                                                    or
                                                                                    drop
                                                                                    file
                                                                                    here
                                                                                </p>
                                                                            )}
                                                                            {existing?.status === 'rejected' && existing.review_note && (
                                                                                <p className="mt-1 rounded-md bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700 ring-1 ring-rose-200">
                                                                                    <strong>HR Note:</strong> {existing.review_note}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    {/* Status Badge */}
                                                                    <div>
                                                                        {existing ? (
                                                                            <span
                                                                                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                                                                    existing.status ===
                                                                                    'verified'
                                                                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                                                        : existing.status ===
                                                                                            'rejected'
                                                                                          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                                                                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                                                                }`}
                                                                            >
                                                                                {existing.status ===
                                                                                'rejected'
                                                                                    ? 'Re-Upload Needed'
                                                                                    : existing.status ===
                                                                                        'verified'
                                                                                      ? 'Approved by HR'
                                                                                      : 'Pending Review'}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 uppercase">
                                                                                Not
                                                                                Uploaded
                                                                            </span>
                                                                        )}
                                                                    </div>

                                                                    {/* Row Actions */}
                                                                    <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                                                                        {digitalForms[typeLabel] ? (
                                                                            <a
                                                                                href={digitalForms[typeLabel].fill_url}
                                                                                style={
                                                                                    ['not_started', 'draft', 'rejected'].includes(digitalForms[typeLabel].status)
                                                                                        ? { backgroundColor: 'var(--ats-accent, #2563EB)' }
                                                                                        : undefined
                                                                                }
                                                                                className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold transition ${
                                                                                    ['not_started', 'draft', 'rejected'].includes(digitalForms[typeLabel].status)
                                                                                        ? 'text-white shadow-xs hover:brightness-110'
                                                                                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                                                }`}
                                                                            >
                                                                                <FileSignature className="h-3.5 w-3.5" />
                                                                                {{
                                                                                    not_started: 'Fill & Sign',
                                                                                    draft: 'Continue & Sign',
                                                                                    rejected: 'Review & Re-Sign',
                                                                                }[digitalForms[typeLabel].status] ?? 'View Signed Form'}
                                                                            </a>
                                                                        ) : (
                                                                        <>
                                                                        {existing && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setPreviewDoc(
                                                                                        existing,
                                                                                    )
                                                                                }
                                                                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                                                            >
                                                                                <Eye className="h-3.5 w-3.5 text-sky-600" />
                                                                                View
                                                                            </button>
                                                                        )}
                                                                        {existing?.status !==
                                                                            'verified' && (
                                                                            <label
                                                                                style={
                                                                                    !existing ||
                                                                                    existing.status ===
                                                                                        'rejected'
                                                                                        ? {
                                                                                              backgroundColor:
                                                                                                  'var(--ats-accent, #2563EB)',
                                                                                          }
                                                                                        : undefined
                                                                                }
                                                                                className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold transition ${
                                                                                    uploadingType !==
                                                                                    null
                                                                                        ? 'pointer-events-none opacity-50'
                                                                                        : ''
                                                                                } ${
                                                                                    !existing ||
                                                                                    existing.status ===
                                                                                        'rejected'
                                                                                        ? 'text-white shadow-xs hover:brightness-110'
                                                                                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                                                                }`}
                                                                            >
                                                                                <Upload className="h-3.5 w-3.5" />
                                                                                {isUploadingThis
                                                                                    ? 'Uploading...'
                                                                                    : existing?.status ===
                                                                                        'rejected'
                                                                                      ? 'Re-Upload'
                                                                                      : existing
                                                                                        ? 'Replace'
                                                                                        : 'Upload'}
                                                                                <input
                                                                                    type="file"
                                                                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                                                    className="hidden"
                                                                                    disabled={
                                                                                        uploadingType !==
                                                                                        null
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) => {
                                                                                        const picked =
                                                                                            e
                                                                                                .target
                                                                                                .files?.[0] ??
                                                                                            null;
                                                                                        if (
                                                                                            picked
                                                                                        ) {
                                                                                            handleUploadForType(
                                                                                                typeLabel,
                                                                                                picked,
                                                                                            );
                                                                                        }
                                                                                        e.target.value =
                                                                                            '';
                                                                                    }}
                                                                                />
                                                                            </label>
                                                                        )}
                                                                        </>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            </div>
                                            )}

                                            {/* Additional Uploaded Documents (outside the current required list, if any) */}
                                            {documents.some(
                                                (doc) =>
                                                    !requiredDocuments.includes(
                                                        doc.document_type,
                                                    ),
                                            ) && (
                                                <div>
                                                    <p className="mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                                        Additional Uploaded
                                                        Documents
                                                    </p>
                                                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                                                        {documents
                                                            .filter(
                                                                (doc) =>
                                                                    !requiredDocuments.includes(
                                                                        doc.document_type,
                                                                    ),
                                                            )
                                                            .map((doc) => (
                                                                <div
                                                                    key={
                                                                        doc.ulid
                                                                    }
                                                                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs transition hover:bg-slate-50/60"
                                                                >
                                                                    <div className="flex min-w-0 items-center gap-3">
                                                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                                            <FileText className="h-4 w-4" />
                                                                        </span>
                                                                        <div className="min-w-0">
                                                                            <p className="truncate font-bold text-slate-900">
                                                                                {
                                                                                    doc.document_type
                                                                                }
                                                                            </p>
                                                                            <p className="truncate text-[11px] text-slate-400">
                                                                                {
                                                                                    doc.original_name
                                                                                }
                                                                                {doc.uploaded_at
                                                                                    ? ` · ${doc.uploaded_at}`
                                                                                    : ''}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        <span
                                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                                                                                doc.status ===
                                                                                'verified'
                                                                                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                                                                    : doc.status ===
                                                                                        'rejected'
                                                                                      ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                                                                                      : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                                                                            }`}
                                                                        >
                                                                            {doc.status ===
                                                                            'rejected'
                                                                                ? 'Re-Upload Needed'
                                                                                : doc.status ===
                                                                                    'verified'
                                                                                  ? 'Approved by HR'
                                                                                  : 'Pending Review'}
                                                                        </span>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setPreviewDoc(
                                                                                    doc,
                                                                                )
                                                                            }
                                                                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
                                                                        >
                                                                            <Eye className="h-3.5 w-3.5 text-sky-600" />
                                                                            View
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}

                            {/* STEP 6: ACTIVE EMPLOYEE CLEARANCE */}
                            {safeActiveStep === 6 && (
                                <div className="py-8 text-center">
                                    <div
                                        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                                            steps.employee_active
                                                ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200'
                                                : 'bg-slate-100 text-slate-400'
                                        }`}
                                    >
                                        {steps.employee_active ? (
                                            <UserCheck className="h-8 w-8" />
                                        ) : (
                                            <Lock className="h-8 w-8" />
                                        )}
                                    </div>
                                    <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                                        {steps.employee_active
                                            ? 'Welcome to the Team — Active Employee!'
                                            : 'Pending Final HR Clearance'}
                                    </h2>
                                    <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                                        {steps.employee_active
                                            ? `All onboarding paperwork has been verified for ${application?.position} at ${application?.property_name}.`
                                            : 'Once HR reviews and approves all your uploaded onboarding documents, your employee profile will be activated here.'}
                                    </p>
                                </div>
                            )}
                        </section>
                    )}
                </main>
            </div>

            {/* Candidate In-App Document Preview Liquid Glass Dialog */}
            <GlassDialog
                open={previewDoc !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewDoc(null);
                    }
                }}
            >
                <GlassDialogContent className="w-[min(56rem,calc(100vw-2rem))]">
                    <GlassDialogTitle>
                        {previewDoc?.document_type ?? 'Document Preview'}
                    </GlassDialogTitle>
                    <GlassDialogDescription>
                        {previewDoc?.original_name}
                        {previewDoc?.uploaded_at
                            ? ` · Uploaded ${previewDoc.uploaded_at}`
                            : ''}
                    </GlassDialogDescription>
                    {previewDoc && (
                        <div className="mt-3 min-h-0 overflow-y-auto rounded-2xl border border-black/8 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.03]">
                            {['jpg', 'jpeg', 'png', 'webp'].includes(
                                previewDoc.file_ext,
                            ) ? (
                                <img
                                    src={previewDoc.view_url}
                                    alt={previewDoc.original_name}
                                    className="mx-auto max-h-[65vh] w-auto object-contain"
                                />
                            ) : previewDoc.file_ext === 'pdf' ? (
                                <iframe
                                    src={previewDoc.view_url}
                                    title={previewDoc.original_name}
                                    className="h-[65vh] w-full"
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                                    <FileText className="h-10 w-10 text-slate-400" />
                                    <p className="text-xs font-semibold">
                                        Inline preview is not supported for .
                                        {previewDoc.file_ext || 'file'} files in
                                        the browser.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                    <GlassDialogFooter>
                        <GlassDialogClose>Close</GlassDialogClose>
                    </GlassDialogFooter>
                </GlassDialogContent>
            </GlassDialog>
        </div>
    );
}

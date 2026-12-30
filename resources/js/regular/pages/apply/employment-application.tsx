import { Head, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Briefcase,
    Car,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    FileCheck2,
    GraduationCap,
    Lock,
    Plus,
    ShieldCheck,
    Trash2,
    Upload,
    User,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { SignaturePad } from '@/components/signature-pad';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
    getStepForField,
    validateApplicationStep,
} from '@/lib/application-validation';
import { withDollarSign } from '@/lib/currency';

interface RequisitionOption {
    id: number;
    code: string;
    title: string;
    department: string;
    employment_type: string;
    compensation_range: string | null;
    requires_driving: boolean;
    property_name: string | null;
    property_location: string | null;
}

interface EducationEntry {
    level: string;
    institution_name_location: string;
    graduated: boolean;
    credits_earned: string;
    degree_type: string;
    major: string;
    minor: string;
    gpa: string;
}

interface EmploymentEntry {
    company_name: string;
    telephone: string;
    address: string;
    supervisor_name: string;
    may_contact: boolean;
    employed_from: string;
    employed_to: string;
    last_job_title: string;
    key_accomplishments: string;
    reason_for_leaving: string;
}

interface ReferenceEntry {
    name: string;
    address: string;
    phone: string;
    relationship: string;
}

interface Props {
    companyName: string;
    requisitions: RequisitionOption[];
    selectedRequisition: RequisitionOption | null;
    sourcePortal: string;
    submittedUlid: string | null;
}

const STEPS = [
    { id: 1, title: 'Personal & Role', icon: User },
    { id: 2, title: 'Additional Details', icon: Car },
    { id: 3, title: 'Education & Skills', icon: GraduationCap },
    { id: 4, title: 'Work History', icon: Briefcase },
    { id: 5, title: 'References & Resume', icon: Users },
    { id: 6, title: 'Acknowledgment', icon: FileCheck2 },
] as const;

const SKILL_PRESETS = [
    'Yardi Voyager',
    'Leasing & Marketing',
    'Fair Housing Certified',
    'Bilingual (Spanish)',
    'Property Management',
    'Resident Relations',
    'AppFolio / RealPage',
    'Maintenance & Make-Ready',
];

const EDUCATION_LEVELS = [
    { value: 'high_school', label: 'High School' },
    { value: 'college_university', label: 'College or University' },
    { value: 'technical_ged', label: 'Technical / GED' },
    {
        value: 'licenses_certifications',
        label: 'Licenses / Certification / Other Skills',
    },
];

const emptyEducation = (level = ''): EducationEntry => ({
    level,
    institution_name_location: '',
    graduated: true,
    credits_earned: '',
    degree_type: '',
    major: '',
    minor: '',
    gpa: '',
});

const emptyEmployment = (): EmploymentEntry => ({
    company_name: '',
    telephone: '',
    address: '',
    supervisor_name: '',
    may_contact: true,
    employed_from: '',
    employed_to: '',
    last_job_title: '',
    key_accomplishments: '',
    reason_for_leaving: '',
});

const emptyReference = (): ReferenceEntry => ({
    name: '',
    address: '',
    phone: '',
    relationship: '',
});

const RequiredMark = () => (
    <span className="ml-0.5 text-rose-500" aria-hidden="true">
        *
    </span>
);

export default function EmploymentApplication({
    companyName,
    requisitions,
    selectedRequisition,
    sourcePortal,
    submittedUlid,
}: Props) {
    const [step, setStep] = useState<number>(1);

    const { data, setData, post, processing, errors, setError, clearErrors } =
        useForm({
        job_requisition_id: (selectedRequisition?.id ?? null) as number | null,
        company_name: companyName,
        position_applied_for: selectedRequisition?.title ?? '',
        source_portal: sourcePortal || 'career_site',
        how_heard_about_company: '',

        // Step 1: Personal Data & Availability
        salary_expectations: '',
        first_name: '',
        middle_name: '',
        last_name: '',
        street_address: '',
        city: '',
        state: 'CA',
        zip_code: '',
        phone: '',
        email: '',
        is_under_18: false,
        age_if_under_18: '',
        has_schedule_restrictions: false,
        schedule_restrictions_explanation: '',
        available_out_of_town: false,
        willing_to_work_overtime: true,
        available_start_date: '',
        worked_for_company_before: false,
        previous_company_dates: '',
        legally_authorized_us: true,
        requires_visa_sponsorship: false,

        // Step 2: Driving Record & Remarks
        has_valid_drivers_license: false,
        drivers_license_state: '',
        drivers_license_number: '',
        has_traffic_violations: false,
        traffic_violations_explanation: '',
        has_reliable_vehicle: false,
        has_california_insurance: false,
        other_remarks: '',

        // Step 3: Education & Skills
        skill_tags: [] as string[],
        educations: [
            emptyEducation(),
            emptyEducation(),
        ] as EducationEntry[],

        // Step 4: Employment History & Conduct
        employments: [emptyEmployment()] as EmploymentEntry[],
        ever_discharged_or_resigned: false,
        discharged_explanation: '',
        disciplinary_action_last_12_months: false,
        disciplinary_explanation: '',
        performance_eval_last_12_months: false,
        performance_eval_score_details: '',
        has_non_compete_agreement: false,
        non_compete_explanation: '',

        // Step 5: References, Military & Resume
        references: [
            emptyReference(),
            emptyReference(),
            emptyReference(),
        ] as ReferenceEntry[],
        military_branch: '',
        military_duration: '',
        military_rank_at_discharge: '',
        military_discharge_date: '',
        military_relevant_skills: '',
        resume: null as File | null,

        // Step 6: Legal Acknowledgment & Signature
        california_waive_public_records: false,
        acknowledgment_accepted: false,
        applicant_signature: '',
        applicant_signature_data: '',
    });

    const fieldErrors = errors as Record<string, string>;

    const FieldError = ({ name }: { name: string }) =>
        fieldErrors[name] ? (
            <p
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
                <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                />
                <span>{fieldErrors[name]}</span>
            </p>
        ) : null;

    const errorBorder = (name: string): string =>
        fieldErrors[name] ? 'border-rose-500 focus-visible:ring-rose-500' : '';

    const applyFieldErrors = (nextErrors: Record<string, string>) => {
        clearErrors();
        Object.entries(nextErrors).forEach(([key, message]) => {
            setError(key as keyof typeof data, message);
        });
    };

    const scrollToField = (field: string) => {
        if (typeof window === 'undefined') {
            return;
        }
        window.setTimeout(() => {
            const el = document.getElementById(field);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                if (
                    'focus' in el &&
                    typeof (el as HTMLElement).focus === 'function'
                ) {
                    (el as HTMLElement).focus({ preventScroll: true });
                }
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }, 50);
    };

    const getValidationData = () => ({
        ...data,
        job_requisition_id: data.job_requisition_id ?? '',
    });

    const activeRequisition = requisitions.find(
        (req) => req.id === data.job_requisition_id,
    );

    const handleRequisitionChange = (requisitionId: string) => {
        if (fieldErrors.job_requisition_id) {
            clearErrors('job_requisition_id');
        }
        if (requisitionId === '') {
            setData('job_requisition_id', null);
            setData('position_applied_for', '');
            if (fieldErrors.position_applied_for) {
                clearErrors('position_applied_for');
            }
            return;
        }
        const id = Number(requisitionId);
        const found = requisitions.find((req) => req.id === id);
        setData('job_requisition_id', id);
        if (found) {
            if (fieldErrors.position_applied_for) {
                clearErrors('position_applied_for');
            }
            setData('position_applied_for', found.title);
        }
    };

    const toggleSkill = (skill: string) => {
        const exists = data.skill_tags.includes(skill);
        setData(
            'skill_tags',
            exists
                ? data.skill_tags.filter((item) => item !== skill)
                : [...data.skill_tags, skill],
        );
    };

    const updateEducation = <K extends keyof EducationEntry>(
        index: number,
        field: K,
        value: EducationEntry[K],
    ) => {
        const next = [...data.educations];
        next[index] = { ...next[index], [field]: value };
        setData('educations', next);
    };

    const updateEmployment = <K extends keyof EmploymentEntry>(
        index: number,
        field: K,
        value: EmploymentEntry[K],
    ) => {
        const next = [...data.employments];
        next[index] = { ...next[index], [field]: value };
        setData('employments', next);
    };

    const updateReference = <K extends keyof ReferenceEntry>(
        index: number,
        field: K,
        value: ReferenceEntry[K],
    ) => {
        const next = [...data.references];
        next[index] = { ...next[index], [field]: value };
        setData('references', next);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const validationData = getValidationData();
        for (let s = 1; s <= STEPS.length; s += 1) {
            const stepErrors = validateApplicationStep(s, validationData);
            if (Object.keys(stepErrors).length > 0) {
                applyFieldErrors(stepErrors);
                setStep(s);
                const count = Object.keys(stepErrors).length;
                const firstMsg = Object.values(stepErrors)[0];
                toast.error(
                    count === 1
                        ? '1 required field is missing'
                        : `${count} required fields are missing`,
                    { description: firstMsg },
                );
                scrollToField(Object.keys(stepErrors)[0]);
                return;
            }
        }
        post('/screening-form', {
            forceFormData: true,
            preserveScroll: true,
            onError: (serverErrors) => {
                const keys = Object.keys(serverErrors);
                if (keys.length > 0) {
                    const targetStep = Math.min(
                        ...keys.map((key) => getStepForField(key)),
                    );
                    setStep(targetStep);
                    scrollToField(keys[0]);
                }
                toast.error(
                    'Please review the highlighted fields before submitting.',
                );
            },
        });
    };

    const goToStep = (nextStep: number) => {
        if (nextStep > step) {
            const validationData = getValidationData();
            for (let s = step; s < nextStep; s += 1) {
                const stepErrors = validateApplicationStep(s, validationData);
                if (Object.keys(stepErrors).length > 0) {
                    applyFieldErrors(stepErrors);
                    if (s !== step) {
                        setStep(s);
                    }
                    const count = Object.keys(stepErrors).length;
                    const firstMsg = Object.values(stepErrors)[0];
                    toast.error(
                        count === 1
                            ? '1 required field is missing'
                            : `${count} required fields are missing`,
                        { description: firstMsg },
                    );
                    scrollToField(Object.keys(stepErrors)[0]);
                    return;
                }
            }
        }
        setStep(nextStep);
        if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const progressPercent = Math.round((step / STEPS.length) * 100);
    const currentStepMeta = STEPS[step - 1] ?? STEPS[0];
    const errorList = Object.entries(errors);

    return (
        <div className="ats-page relative min-h-screen overflow-x-hidden bg-gradient-to-br from-slate-100 via-[#EEF3F8] to-slate-200/70 pb-28 text-slate-900 sm:pb-14 dark:from-[#070B12] dark:via-[#0B111E] dark:to-[#070A12] dark:text-slate-100">
            <Head title={`Employment Application — ${companyName}`} />

            {/* Subtle Ambient Accent Glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -left-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
            />

            <main className="relative z-10 mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
                {submittedUlid ? (
                    <Card className="mx-auto mt-6 max-w-2xl overflow-hidden rounded-3xl border-emerald-200/80 bg-white shadow-xl shadow-slate-900/5">
                        <div className="h-2 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                        <CardHeader className="pt-8 text-center">
                            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-8 w-8" />
                            </div>
                            <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
                                Application Received
                            </CardTitle>
                            <CardDescription className="text-sm sm:text-base">
                                Thank you for applying. Our recruiting team has
                                received your digital application in real time.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5 pb-8 text-center">
                            <div className="mx-auto inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 px-7 py-4">
                                <span className="text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                                    Application Tracking Reference
                                </span>
                                <code className="mt-1.5 font-mono text-base font-bold text-[#081726] sm:text-lg">
                                    {submittedUlid}
                                </code>
                            </div>
                            <p className="mx-auto max-w-lg text-xs leading-relaxed text-slate-600 sm:text-sm">
                                Keep this reference ID for your records. Once HR
                                approves your application, you will receive a
                                one-time portal link to set your password and
                                take your skills assessment.
                            </p>
                            <div className="pt-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-11 rounded-xl px-6 font-semibold"
                                    onClick={() =>
                                        window.location.assign('/screening-form')
                                    }
                                >
                                    Submit Another Application
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : requisitions.length === 0 ? (
                    <Card className="mx-auto mt-10 max-w-xl overflow-hidden rounded-3xl border-slate-200/80 bg-white shadow-xl shadow-slate-900/5">
                        <div className="h-2 w-full bg-gradient-to-r from-[#081726] to-[#0B3B49]" />
                        <CardHeader className="pt-8 text-center">
                            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 ring-1 ring-slate-200">
                                <Briefcase
                                    className="h-7 w-7"
                                    aria-hidden="true"
                                />
                            </div>
                            <CardTitle className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                                No Open Positions Available
                            </CardTitle>
                            <CardDescription className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                There are currently no open positions accepting
                                applications. Please check back soon for new
                                career opportunities.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-3 pb-8 text-center">
                            <div className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                                <ShieldCheck
                                    className="h-3.5 w-3.5 text-emerald-600"
                                    aria-hidden="true"
                                />
                                Equal Opportunity Employer
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                className="mt-2 h-10 rounded-xl px-6 text-xs font-semibold"
                                onClick={() => window.location.reload()}
                            >
                                Refresh Open Positions
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-6"
                    >
                        {/* Executive Application Header Card + Integrated 6-Step Progress Stepper */}
                        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-lg shadow-slate-900/5">
                            <div className="relative overflow-hidden bg-gradient-to-r from-[#081726] via-[#0B293D] to-[#0B3B49] px-5 py-6 text-white sm:px-7">
                                <div
                                    aria-hidden="true"
                                    className="ats-auth-hero pointer-events-none absolute inset-0 bg-cover bg-center opacity-15 mix-blend-luminosity"
                                />
                                <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-extrabold tracking-[-0.02em] text-white">
                                                ApplicantTrack{' '}
                                                <span className="text-amber-400">
                                                    ATS
                                                </span>
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur-xs">
                                                <ShieldCheck
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                                Encrypted Form
                                            </span>
                                        </div>
                                        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                                            Employment Application
                                        </h1>
                                        <p className="mt-0.5 text-xs text-slate-300">
                                            {activeRequisition
                                                ? `${activeRequisition.title} · ${activeRequisition.property_name ?? 'All Locations'} · Step ${step} of ${STEPS.length}`
                                                : `Step ${step} of ${STEPS.length} — ${currentStepMeta.title}`}
                                        </p>
                                    </div>

                                    <div className="min-w-36 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur-xs">
                                        <div className="flex items-center justify-between text-[11px] font-semibold">
                                            <span className="text-slate-200">
                                                Completion
                                            </span>
                                            <span className="font-mono text-amber-300 tabular-nums">
                                                {progressPercent}%
                                            </span>
                                        </div>
                                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                                            <div
                                                className="h-full rounded-full bg-amber-400 transition-all duration-300"
                                                style={{
                                                    width: `${progressPercent}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Interactive 6-Step Stepper — Full Unclipped Labels */}
                            <nav
                                aria-label="Application steps"
                                className="bg-white px-4 py-4 sm:px-6"
                            >
                                <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                                    {STEPS.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = step === item.id;
                                        const isCompleted = step > item.id;
                                        return (
                                            <li key={item.id} className="flex">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        goToStep(item.id)
                                                    }
                                                    style={
                                                        isActive
                                                            ? {
                                                                  backgroundColor:
                                                                      'var(--ats-accent, #2563EB)',
                                                              }
                                                            : undefined
                                                    }
                                                    className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-xl px-2.5 py-3 text-center transition-all ${
                                                        isActive
                                                            ? 'text-white shadow-sm'
                                                            : isCompleted
                                                              ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200/80 hover:bg-emerald-100'
                                                              : 'bg-slate-50 text-slate-600 ring-1 ring-slate-200/60 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    <span
                                                        className={`flex h-7 w-7 items-center justify-center rounded-full ${
                                                            isActive
                                                                ? 'bg-white/20 text-white'
                                                                : isCompleted
                                                                  ? 'bg-emerald-600 text-white'
                                                                  : 'bg-white text-slate-500 ring-1 ring-slate-200'
                                                        }`}
                                                    >
                                                        {isCompleted ? (
                                                            <CheckCircle2
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Icon
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </span>
                                                    <span className="text-[11px] leading-tight font-semibold">
                                                        {item.title}
                                                    </span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </nav>
                        </div>

                        {errorList.length > 0 && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>
                                    Please review the highlighted fields
                                </AlertTitle>
                                <AlertDescription>
                                    <ul className="mt-1 list-disc pl-4 text-xs">
                                        {errorList.map(([field, message]) => (
                                            <li key={field}>
                                                <button
                                                    type="button"
                                                    className="text-left underline-offset-2 hover:underline"
                                                    onClick={() => {
                                                        const targetStep =
                                                            getStepForField(
                                                                field,
                                                            );
                                                        if (
                                                            targetStep !== step
                                                        ) {
                                                            setStep(targetStep);
                                                        }
                                                        scrollToField(field);
                                                    }}
                                                >
                                                    {message}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* STEP 1: PERSONAL DATA & AVAILABILITY */}
                        {step === 1 && (
                            <div className="space-y-6">
                                <Alert className="border-slate-200 bg-white">
                                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                                    <AlertTitle className="text-slate-900">
                                        Equal Employment Opportunity &amp; ADA
                                        Notice
                                    </AlertTitle>
                                    <AlertDescription className="text-xs leading-relaxed text-slate-600">
                                        Our Company fully subscribes to the
                                        principles of Equal Employment
                                        Opportunity and complies with the
                                        Americans with Disabilities Act (ADA)
                                        and all applicable federal, state, and
                                        local laws. Reasonable accommodation is
                                        available upon request during the
                                        application process. To the extent
                                        required by applicable law, the Company
                                        maintains a smoke-free workplace.
                                    </AlertDescription>
                                </Alert>

                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Position &amp; Property Selection
                                        </CardTitle>
                                        <CardDescription>
                                            Select an open requisition or
                                            specify the position you are
                                            applying for.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="job_requisition_id">
                                                Open Requisition
                                                <RequiredMark />
                                            </Label>
                                            <select
                                                id="job_requisition_id"
                                                value={
                                                    data.job_requisition_id ??
                                                    ''
                                                }
                                                onChange={(e) =>
                                                    handleRequisitionChange(
                                                        e.target.value,
                                                    )
                                                }
                                                className={`flex h-9 w-full rounded-md border bg-background px-3 py-1 text-sm shadow-xs ${
                                                    fieldErrors.job_requisition_id
                                                        ? 'border-rose-500 focus-visible:ring-rose-500'
                                                        : 'border-input'
                                                }`}
                                            >
                                                <option value="">
                                                    -- Select an open position --
                                                </option>
                                                {requisitions.map((req) => (
                                                    <option
                                                        key={req.id}
                                                        value={req.id}
                                                    >
                                                        {req.title} —{' '}
                                                        {req.property_name ??
                                                            'Corporate'}{' '}
                                                        ({req.code})
                                                    </option>
                                                ))}
                                            </select>
                                            <FieldError name="job_requisition_id" />
                                            {activeRequisition && (
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {activeRequisition.property_location && (
                                                        <Badge variant="secondary">
                                                            {
                                                                activeRequisition.property_location
                                                            }
                                                        </Badge>
                                                    )}
                                                    {activeRequisition.compensation_range && (
                                                        <Badge variant="outline">
                                                            {withDollarSign(
                                                                activeRequisition.compensation_range,
                                                            )}
                                                        </Badge>
                                                    )}
                                                    {activeRequisition.requires_driving && (
                                                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                                                            Driving Required
                                                        </Badge>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="position_applied_for">
                                                Position Applied For
                                                <RequiredMark />
                                            </Label>
                                            <Input
                                                id="position_applied_for"
                                                required
                                                className={errorBorder(
                                                    'position_applied_for',
                                                )}
                                                value={
                                                    data.position_applied_for
                                                }
                                                onChange={(e) => {
                                                    if (
                                                        fieldErrors.position_applied_for
                                                    ) {
                                                        clearErrors(
                                                            'position_applied_for',
                                                        );
                                                    }
                                                    setData(
                                                        'position_applied_for',
                                                        e.target.value,
                                                    );
                                                }}
                                                placeholder="e.g., Leasing Agent, Property Manager"
                                            />
                                            <FieldError name="position_applied_for" />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="salary_expectations">
                                                Salary Expectations
                                            </Label>
                                            <Input
                                                id="salary_expectations"
                                                value={data.salary_expectations}
                                                onChange={(e) =>
                                                    setData(
                                                        'salary_expectations',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="e.g., $24.00/hour or $75,000/year"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="how_heard_about_company">
                                                How did you learn of the
                                                Company?
                                            </Label>
                                            <Input
                                                id="how_heard_about_company"
                                                value={
                                                    data.how_heard_about_company
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'how_heard_about_company',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Indeed, LinkedIn, Employee Referral, Career Site..."
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>Personal Data</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid gap-4 sm:grid-cols-3">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="first_name">
                                                    First Name
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="first_name"
                                                    required
                                                    className={errorBorder(
                                                        'first_name',
                                                    )}
                                                    value={data.first_name}
                                                    onChange={(e) => {
                                                        if (
                                                            fieldErrors.first_name
                                                        ) {
                                                            clearErrors(
                                                                'first_name',
                                                            );
                                                        }
                                                        setData(
                                                            'first_name',
                                                            e.target.value,
                                                        );
                                                    }}
                                                />
                                                <FieldError name="first_name" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="middle_name">
                                                    Middle Name
                                                </Label>
                                                <Input
                                                    id="middle_name"
                                                    value={data.middle_name}
                                                    onChange={(e) =>
                                                        setData(
                                                            'middle_name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="last_name">
                                                    Last Name
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="last_name"
                                                    required
                                                    className={errorBorder(
                                                        'last_name',
                                                    )}
                                                    value={data.last_name}
                                                    onChange={(e) => {
                                                        if (
                                                            fieldErrors.last_name
                                                        ) {
                                                            clearErrors(
                                                                'last_name',
                                                            );
                                                        }
                                                        setData(
                                                            'last_name',
                                                            e.target.value,
                                                        );
                                                    }}
                                                />
                                                <FieldError name="last_name" />
                                            </div>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="email">
                                                    Email Address
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    required
                                                    className={errorBorder(
                                                        'email',
                                                    )}
                                                    value={data.email}
                                                    onChange={(e) => {
                                                        if (fieldErrors.email) {
                                                            clearErrors(
                                                                'email',
                                                            );
                                                        }
                                                        setData(
                                                            'email',
                                                            e.target.value,
                                                        );
                                                    }}
                                                />
                                                <FieldError name="email" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="phone">
                                                    Telephone
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="phone"
                                                    required
                                                    className={errorBorder(
                                                        'phone',
                                                    )}
                                                    value={data.phone}
                                                    onChange={(e) => {
                                                        if (fieldErrors.phone) {
                                                            clearErrors(
                                                                'phone',
                                                            );
                                                        }
                                                        setData(
                                                            'phone',
                                                            e.target.value,
                                                        );
                                                    }}
                                                    placeholder="(562) 555-7842"
                                                />
                                                <FieldError name="phone" />
                                            </div>
                                        </div>

                                        <div className="grid gap-4 sm:grid-cols-4">
                                            <div className="space-y-1.5 sm:col-span-2">
                                                <Label htmlFor="street_address">
                                                    Street Address
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="street_address"
                                                    required
                                                    className={errorBorder(
                                                        'street_address',
                                                    )}
                                                    value={data.street_address}
                                                    onChange={(e) => {
                                                        if (
                                                            fieldErrors.street_address
                                                        ) {
                                                            clearErrors(
                                                                'street_address',
                                                            );
                                                        }
                                                        setData(
                                                            'street_address',
                                                            e.target.value,
                                                        );
                                                    }}
                                                />
                                                <FieldError name="street_address" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label htmlFor="city">
                                                    City
                                                    <RequiredMark />
                                                </Label>
                                                <Input
                                                    id="city"
                                                    required
                                                    className={errorBorder(
                                                        'city',
                                                    )}
                                                    value={data.city}
                                                    onChange={(e) => {
                                                        if (fieldErrors.city) {
                                                            clearErrors('city');
                                                        }
                                                        setData(
                                                            'city',
                                                            e.target.value,
                                                        );
                                                    }}
                                                />
                                                <FieldError name="city" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="state">
                                                        State
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="state"
                                                        required
                                                        className={errorBorder(
                                                            'state',
                                                        )}
                                                        value={data.state}
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.state
                                                            ) {
                                                                clearErrors(
                                                                    'state',
                                                                );
                                                            }
                                                            setData(
                                                                'state',
                                                                e.target.value,
                                                            );
                                                        }}
                                                    />
                                                    <FieldError name="state" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="zip_code">
                                                        Zip
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="zip_code"
                                                        required
                                                        className={errorBorder(
                                                            'zip_code',
                                                        )}
                                                        value={data.zip_code}
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.zip_code
                                                            ) {
                                                                clearErrors(
                                                                    'zip_code',
                                                                );
                                                            }
                                                            setData(
                                                                'zip_code',
                                                                e.target.value,
                                                            );
                                                        }}
                                                    />
                                                    <FieldError name="zip_code" />
                                                </div>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-1.5">
                                                <Label htmlFor="available_start_date">
                                                    When will you be able to
                                                    start work?
                                                </Label>
                                                <Input
                                                    id="available_start_date"
                                                    type="date"
                                                    value={
                                                        data.available_start_date
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'available_start_date',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>

                                            <div className="space-y-2 pt-1">
                                                <label className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={
                                                            data.is_under_18
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'is_under_18',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        I am under 18 years of
                                                        age (child labor law
                                                        verification only)
                                                    </span>
                                                </label>
                                                {data.is_under_18 && (
                                                    <div className="space-y-1">
                                                        <Label htmlFor="age_if_under_18">
                                                            Age
                                                            <RequiredMark />
                                                        </Label>
                                                        <Input
                                                            id="age_if_under_18"
                                                            type="number"
                                                            min={14}
                                                            max={17}
                                                            className={errorBorder(
                                                                'age_if_under_18',
                                                            )}
                                                            value={
                                                                data.age_if_under_18
                                                            }
                                                            onChange={(e) => {
                                                                if (
                                                                    fieldErrors.age_if_under_18
                                                                ) {
                                                                    clearErrors(
                                                                        'age_if_under_18',
                                                                    );
                                                                }
                                                                setData(
                                                                    'age_if_under_18',
                                                                    e.target
                                                                        .value,
                                                                );
                                                            }}
                                                            placeholder="Specify age (14-17)"
                                                        />
                                                        <FieldError name="age_if_under_18" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-3 rounded-lg bg-slate-50 p-4">
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <label className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={
                                                            data.available_out_of_town
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'available_out_of_town',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        Available for
                                                        out-of-town work
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={
                                                            data.willing_to_work_overtime
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'willing_to_work_overtime',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        Willing to work
                                                        overtime, if required
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={
                                                            data.has_schedule_restrictions
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'has_schedule_restrictions',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        There are days, shifts,
                                                        or hours I cannot work *
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={
                                                            data.worked_for_company_before
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'worked_for_company_before',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        Previously applied or
                                                        worked for the Company
                                                    </span>
                                                </label>
                                            </div>

                                            {data.has_schedule_restrictions && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="schedule_restrictions_explanation">
                                                        Please explain schedule
                                                        restrictions
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="schedule_restrictions_explanation"
                                                        className={errorBorder(
                                                            'schedule_restrictions_explanation',
                                                        )}
                                                        value={
                                                            data.schedule_restrictions_explanation
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.schedule_restrictions_explanation
                                                            ) {
                                                                clearErrors(
                                                                    'schedule_restrictions_explanation',
                                                                );
                                                            }
                                                            setData(
                                                                'schedule_restrictions_explanation',
                                                                e.target.value,
                                                            );
                                                        }}
                                                    />
                                                    <FieldError name="schedule_restrictions_explanation" />
                                                </div>
                                            )}

                                            {data.worked_for_company_before && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="previous_company_dates">
                                                        Previous application /
                                                        employment dates
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="previous_company_dates"
                                                        className={errorBorder(
                                                            'previous_company_dates',
                                                        )}
                                                        value={
                                                            data.previous_company_dates
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.previous_company_dates
                                                            ) {
                                                                clearErrors(
                                                                    'previous_company_dates',
                                                                );
                                                            }
                                                            setData(
                                                                'previous_company_dates',
                                                                e.target.value,
                                                            );
                                                        }}
                                                    />
                                                    <FieldError name="previous_company_dates" />
                                                </div>
                                            )}

                                            <p className="text-xs text-slate-500">
                                                *Note: It is not necessary for
                                                you to identify unavailability
                                                for work because of religious
                                                observance or practice or any
                                                other protected classification.
                                                Subsequent to any job offer, we
                                                will consider whether a
                                                reasonable accommodation can be
                                                made.
                                            </p>
                                        </div>

                                        <div className="space-y-3 rounded-lg border border-slate-200 p-4">
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.legally_authorized_us
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'legally_authorized_us',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        Legally authorized to
                                                        work in the United
                                                        States
                                                    </span>
                                                </label>
                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.requires_visa_sponsorship
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'requires_visa_sponsorship',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        Require employment visa
                                                        sponsorship (e.g., H-1B)
                                                        now or in future
                                                    </span>
                                                </label>
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                Federal Immigration and Reform
                                                Control Act of 1986 Notice: A
                                                DHS Employment Eligibility
                                                Verification (Form I-9) must be
                                                completed within three (3)
                                                business days of beginning work
                                                as a condition of employment.
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* STEP 2: DRIVING RECORD & REMARKS */}
                        {step === 2 && (
                            <Card className="bg-white">
                                <CardHeader>
                                    <CardTitle>
                                        {activeRequisition?.requires_driving
                                            ? 'Driving Record & Additional Remarks'
                                            : 'Additional Remarks'}
                                    </CardTitle>
                                    <CardDescription>
                                        {activeRequisition?.requires_driving
                                            ? 'Provide your driving information for this role.'
                                            : 'Share any other information relevant to your application.'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    {activeRequisition?.requires_driving && (
                                        <>
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.has_valid_drivers_license
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'has_valid_drivers_license',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        I hold a valid /
                                                        unexpired Driver&apos;s
                                                        License
                                                    </span>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.has_reliable_vehicle
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'has_reliable_vehicle',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        I own/have a reliable
                                                        vehicle for work &amp;
                                                        daily commute
                                                    </span>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.has_california_insurance
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'has_california_insurance',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        I have current
                                                        California Insurance
                                                        covering both me and my
                                                        vehicle
                                                    </span>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm font-medium">
                                                    <Checkbox
                                                        checked={
                                                            data.has_traffic_violations
                                                        }
                                                        onCheckedChange={(
                                                            checked,
                                                        ) =>
                                                            setData(
                                                                'has_traffic_violations',
                                                                checked ===
                                                                    true,
                                                            )
                                                        }
                                                    />
                                                    <span>
                                                        I have had traffic
                                                        tickets/violations
                                                        (excluding parking)
                                                    </span>
                                                </label>
                                            </div>

                                            {data.has_valid_drivers_license && (
                                                <div className="grid gap-4 rounded-lg bg-slate-50 p-4 sm:grid-cols-2">
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="drivers_license_state">
                                                            Issuing State
                                                        </Label>
                                                        <Input
                                                            id="drivers_license_state"
                                                            value={
                                                                data.drivers_license_state
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'drivers_license_state',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="CA"
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label
                                                            htmlFor="drivers_license_number"
                                                            className="flex items-center gap-1.5"
                                                        >
                                                            <span>
                                                                Driver&apos;s
                                                                License Number
                                                            </span>
                                                            <Lock className="h-3.5 w-3.5 text-emerald-600" />
                                                        </Label>
                                                        <Input
                                                            id="drivers_license_number"
                                                            value={
                                                                data.drivers_license_number
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    'drivers_license_number',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Encrypted on submission"
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {data.has_traffic_violations && (
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="traffic_violations_explanation">
                                                        Traffic Violations
                                                        Explanation
                                                    </Label>
                                                    <textarea
                                                        id="traffic_violations_explanation"
                                                        rows={3}
                                                        value={
                                                            data.traffic_violations_explanation
                                                        }
                                                        onChange={(e) =>
                                                            setData(
                                                                'traffic_violations_explanation',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs"
                                                    />
                                                </div>
                                            )}
                                        </>
                                    )}

                                    <div className="space-y-1.5">
                                        <Label htmlFor="other_remarks">
                                            Other Remarks / Notes
                                        </Label>
                                        <textarea
                                            id="other_remarks"
                                            rows={4}
                                            value={data.other_remarks}
                                            onChange={(e) =>
                                                setData(
                                                    'other_remarks',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Share any additional information relevant to your candidacy..."
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs"
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* STEP 3: EDUCATION & SKILLS */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Relevant Property Management Skills
                                        </CardTitle>
                                        <CardDescription>
                                            Select skills that match your
                                            background so recruiters can match
                                            you faster.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex flex-wrap gap-2">
                                        {SKILL_PRESETS.map((skill) => {
                                            const active =
                                                data.skill_tags.includes(skill);
                                            return (
                                                <button
                                                    key={skill}
                                                    type="button"
                                                    onClick={() =>
                                                        toggleSkill(skill)
                                                    }
                                                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                                        active
                                                            ? 'border-[#0B1F33] bg-[#0B1F33] text-white'
                                                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    {active ? '✓ ' : '+ '}
                                                    {skill}
                                                </button>
                                            );
                                        })}
                                    </CardContent>
                                </Card>

                                <Card className="bg-white">
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle>
                                                Education, Licenses &amp;
                                                Certifications
                                            </CardTitle>
                                            <CardDescription>
                                                Describe educational degrees,
                                                licenses, training, or
                                                experience relevant to the job.
                                            </CardDescription>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                setData('educations', [
                                                    ...data.educations,
                                                    emptyEducation(),
                                                ])
                                            }
                                        >
                                            <Plus className="mr-1 h-4 w-4" />{' '}
                                            Add Entry
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {data.educations.map((edu, index) => (
                                            <div
                                                key={index}
                                                className="space-y-3 rounded-lg border border-slate-200 p-4"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <select
                                                        value={edu.level}
                                                        required={
                                                            edu.institution_name_location.trim() !==
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            updateEducation(
                                                                index,
                                                                'level',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="h-9 rounded-md border border-input bg-background px-3 text-sm font-medium"
                                                    >
                                                        <option value="">
                                                            -- Select level --
                                                        </option>
                                                        {EDUCATION_LEVELS.map(
                                                            (lvl) => (
                                                                <option
                                                                    key={
                                                                        lvl.value
                                                                    }
                                                                    value={
                                                                        lvl.value
                                                                    }
                                                                >
                                                                    {lvl.label}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                    {data.educations.length >
                                                        1 && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                setData(
                                                                    'educations',
                                                                    data.educations.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            index,
                                                                    ),
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4 text-rose-600" />
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Institution Name,
                                                            City &amp; State
                                                        </Label>
                                                        <Input
                                                            value={
                                                                edu.institution_name_location
                                                            }
                                                            onChange={(e) =>
                                                                updateEducation(
                                                                    index,
                                                                    'institution_name_location',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="e.g., CSU Long Beach, Long Beach, CA"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Degree / Certificate
                                                            Received or Expected
                                                        </Label>
                                                        <Input
                                                            value={
                                                                edu.degree_type
                                                            }
                                                            onChange={(e) =>
                                                                updateEducation(
                                                                    index,
                                                                    'degree_type',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="e.g., B.S., Diploma, CAM Certification"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-4">
                                                    <div className="flex items-center pt-5">
                                                        <label className="flex items-center gap-2 text-sm">
                                                            <Checkbox
                                                                checked={
                                                                    edu.graduated
                                                                }
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    updateEducation(
                                                                        index,
                                                                        'graduated',
                                                                        checked ===
                                                                            true,
                                                                    )
                                                                }
                                                            />
                                                            <span>
                                                                Graduated
                                                            </span>
                                                        </label>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>Major</Label>
                                                        <Input
                                                            value={edu.major}
                                                            onChange={(e) =>
                                                                updateEducation(
                                                                    index,
                                                                    'major',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Minor / Credits
                                                        </Label>
                                                        <Input
                                                            value={
                                                                edu.graduated
                                                                    ? edu.minor
                                                                    : edu.credits_earned
                                                            }
                                                            onChange={(e) =>
                                                                updateEducation(
                                                                    index,
                                                                    edu.graduated
                                                                        ? 'minor'
                                                                        : 'credits_earned',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>GPA</Label>
                                                        <Input
                                                            value={edu.gpa}
                                                            onChange={(e) =>
                                                                updateEducation(
                                                                    index,
                                                                    'gpa',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="3.6"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* STEP 4: EMPLOYMENT HISTORY & CONDUCT DISCLOSURES */}
                        {step === 4 && (
                            <div className="space-y-6">
                                <Card className="bg-white">
                                    <CardHeader className="flex flex-row items-center justify-between">
                                        <div>
                                            <CardTitle>
                                                Employment History (Up to 10
                                                Years)
                                            </CardTitle>
                                            <CardDescription>
                                                Start with your most recent
                                                employer. You may include
                                                verified volunteer work and
                                                military assignments.
                                            </CardDescription>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                setData('employments', [
                                                    ...data.employments,
                                                    emptyEmployment(),
                                                ])
                                            }
                                        >
                                            <Plus className="mr-1 h-4 w-4" />{' '}
                                            Add Employer
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-5">
                                        {data.employments.map((emp, index) => (
                                            <div
                                                key={index}
                                                className="space-y-3 rounded-lg border border-slate-200 p-4"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <Badge variant="secondary">
                                                        Employer #{index + 1}
                                                    </Badge>
                                                    {data.employments.length >
                                                        1 && (
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() =>
                                                                setData(
                                                                    'employments',
                                                                    data.employments.filter(
                                                                        (
                                                                            _,
                                                                            i,
                                                                        ) =>
                                                                            i !==
                                                                            index,
                                                                    ),
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4 text-rose-600" />
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-3">
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Company Name
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.company_name
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'company_name',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Last Job Title
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.last_job_title
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'last_job_title',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>Telephone</Label>
                                                        <Input
                                                            value={
                                                                emp.telephone
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'telephone',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-3">
                                                    <div className="space-y-1 sm:col-span-2">
                                                        <Label>Address</Label>
                                                        <Input
                                                            value={emp.address}
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'address',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Supervisor Name
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.supervisor_name
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'supervisor_name',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-3">
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Employed From
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.employed_from
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'employed_from',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="MM/YYYY"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Employed To
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.employed_to
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'employed_to',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="MM/YYYY or Present"
                                                        />
                                                    </div>
                                                    <div className="flex items-center pt-5">
                                                        <label className="flex items-center gap-2 text-sm">
                                                            <Checkbox
                                                                checked={
                                                                    emp.may_contact
                                                                }
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    updateEmployment(
                                                                        index,
                                                                        'may_contact',
                                                                        checked ===
                                                                            true,
                                                                    )
                                                                }
                                                            />
                                                            <span>
                                                                May we contact?
                                                            </span>
                                                        </label>
                                                    </div>
                                                </div>

                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Key Accomplishments
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.key_accomplishments
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'key_accomplishments',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label>
                                                            Reason(s) for
                                                            Leaving
                                                        </Label>
                                                        <Input
                                                            value={
                                                                emp.reason_for_leaving
                                                            }
                                                            onChange={(e) =>
                                                                updateEmployment(
                                                                    index,
                                                                    'reason_for_leaving',
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Employment Background &amp;
                                            Agreements
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                <Checkbox
                                                    checked={
                                                        data.ever_discharged_or_resigned
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'ever_discharged_or_resigned',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <span>
                                                    Have you ever been
                                                    discharged or asked to
                                                    resign from employment?
                                                </span>
                                            </label>
                                            {data.ever_discharged_or_resigned && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="discharged_explanation">
                                                        Explanation
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="discharged_explanation"
                                                        className={errorBorder(
                                                            'discharged_explanation',
                                                        )}
                                                        value={
                                                            data.discharged_explanation
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.discharged_explanation
                                                            ) {
                                                                clearErrors(
                                                                    'discharged_explanation',
                                                                );
                                                            }
                                                            setData(
                                                                'discharged_explanation',
                                                                e.target.value,
                                                            );
                                                        }}
                                                        placeholder="Please explain..."
                                                    />
                                                    <FieldError name="discharged_explanation" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                <Checkbox
                                                    checked={
                                                        data.disciplinary_action_last_12_months
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'disciplinary_action_last_12_months',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <span>
                                                    Did you receive any
                                                    disciplinary action in your
                                                    last 12 months of active
                                                    employment?
                                                </span>
                                            </label>
                                            {data.disciplinary_action_last_12_months && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="disciplinary_explanation">
                                                        Explanation
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="disciplinary_explanation"
                                                        className={errorBorder(
                                                            'disciplinary_explanation',
                                                        )}
                                                        value={
                                                            data.disciplinary_explanation
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.disciplinary_explanation
                                                            ) {
                                                                clearErrors(
                                                                    'disciplinary_explanation',
                                                                );
                                                            }
                                                            setData(
                                                                'disciplinary_explanation',
                                                                e.target.value,
                                                            );
                                                        }}
                                                        placeholder="Please explain..."
                                                    />
                                                    <FieldError name="disciplinary_explanation" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                <Checkbox
                                                    checked={
                                                        data.performance_eval_last_12_months
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'performance_eval_last_12_months',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <span>
                                                    Were you given a performance
                                                    evaluation within the last
                                                    12 months of active
                                                    employment?
                                                </span>
                                            </label>
                                            {data.performance_eval_last_12_months && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="performance_eval_score_details">
                                                        Evaluation Score Details
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="performance_eval_score_details"
                                                        className={errorBorder(
                                                            'performance_eval_score_details',
                                                        )}
                                                        value={
                                                            data.performance_eval_score_details
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.performance_eval_score_details
                                                            ) {
                                                                clearErrors(
                                                                    'performance_eval_score_details',
                                                                );
                                                            }
                                                            setData(
                                                                'performance_eval_score_details',
                                                                e.target.value,
                                                            );
                                                        }}
                                                        placeholder="Range of scores used and your score (e.g., 4.6 out of 5)"
                                                    />
                                                    <FieldError name="performance_eval_score_details" />
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="flex items-center gap-2 text-sm font-medium">
                                                <Checkbox
                                                    checked={
                                                        data.has_non_compete_agreement
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'has_non_compete_agreement',
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                                <span>
                                                    Have you signed any
                                                    non-competition or
                                                    non-solicitation agreement
                                                    that might restrict you from
                                                    working for the Company?
                                                </span>
                                            </label>
                                            {data.has_non_compete_agreement && (
                                                <div className="space-y-1">
                                                    <Label htmlFor="non_compete_explanation">
                                                        Explanation
                                                        <RequiredMark />
                                                    </Label>
                                                    <Input
                                                        id="non_compete_explanation"
                                                        className={errorBorder(
                                                            'non_compete_explanation',
                                                        )}
                                                        value={
                                                            data.non_compete_explanation
                                                        }
                                                        onChange={(e) => {
                                                            if (
                                                                fieldErrors.non_compete_explanation
                                                            ) {
                                                                clearErrors(
                                                                    'non_compete_explanation',
                                                                );
                                                            }
                                                            setData(
                                                                'non_compete_explanation',
                                                                e.target.value,
                                                            );
                                                        }}
                                                        placeholder="Please explain (a copy may be requested if considered for hire)"
                                                    />
                                                    <FieldError name="non_compete_explanation" />
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* STEP 5: REFERENCES, MILITARY & RESUME */}
                        {step === 5 && (
                            <div className="space-y-6">
                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Professional References
                                        </CardTitle>
                                        <CardDescription>
                                            List three individuals unrelated to
                                            you with whom you have worked who
                                            know your qualifications.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {data.references.map((ref, index) => (
                                            <div
                                                key={index}
                                                className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-4"
                                            >
                                                <Input
                                                    placeholder={`Reference #${index + 1} Name`}
                                                    value={ref.name}
                                                    onChange={(e) =>
                                                        updateReference(
                                                            index,
                                                            'name',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <Input
                                                    placeholder="Address / City"
                                                    value={ref.address}
                                                    onChange={(e) =>
                                                        updateReference(
                                                            index,
                                                            'address',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <Input
                                                    placeholder="Phone"
                                                    value={ref.phone}
                                                    onChange={(e) =>
                                                        updateReference(
                                                            index,
                                                            'phone',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <Input
                                                    placeholder="Relationship"
                                                    value={ref.relationship}
                                                    onChange={(e) =>
                                                        updateReference(
                                                            index,
                                                            'relationship',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Military Service (Optional)
                                        </CardTitle>
                                        <CardDescription>
                                            Complete only if you served in the
                                            military.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="grid gap-3 sm:grid-cols-4">
                                            <div className="space-y-1">
                                                <Label>Branch of Service</Label>
                                                <Input
                                                    value={data.military_branch}
                                                    onChange={(e) =>
                                                        setData(
                                                            'military_branch',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Years / Months</Label>
                                                <Input
                                                    value={
                                                        data.military_duration
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'military_duration',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Rank at Discharge</Label>
                                                <Input
                                                    value={
                                                        data.military_rank_at_discharge
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'military_rank_at_discharge',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label>Date of Discharge</Label>
                                                <Input
                                                    type="date"
                                                    value={
                                                        data.military_discharge_date
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'military_discharge_date',
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <Label>
                                                Relevant Military Skills,
                                                Training, or Experience
                                            </Label>
                                            <textarea
                                                rows={3}
                                                value={
                                                    data.military_relevant_skills
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        'military_relevant_skills',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white">
                                    <CardHeader>
                                        <CardTitle>
                                            Resume / Supporting Document
                                            (Optional)
                                        </CardTitle>
                                        <CardDescription>
                                            Upload PDF, DOC, or DOCX (max 10
                                            MB). Stored securely in private HR
                                            document storage.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-[#0B1F33]">
                                            <Upload className="mb-2 h-6 w-6 text-slate-500" />
                                            <span className="text-sm font-medium text-slate-700">
                                                {data.resume
                                                    ? data.resume.name
                                                    : 'Click to select your resume file'}
                                            </span>
                                            <span className="mt-1 text-xs text-slate-500">
                                                PDF, DOC, DOCX up to 10 MB
                                            </span>
                                            <input
                                                type="file"
                                                accept=".pdf,.doc,.docx"
                                                className="hidden"
                                                onChange={(e) =>
                                                    setData(
                                                        'resume',
                                                        e.target.files?.[0] ??
                                                            null,
                                                    )
                                                }
                                            />
                                        </label>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* STEP 6: APPLICANT'S ACKNOWLEDGMENT & DIGITAL SIGNATURE */}
                        {step === 6 && (
                            <Card className="bg-white">
                                <CardHeader>
                                    <CardTitle>
                                        Applicant&apos;s Acknowledgment &amp;
                                        Digital Signature
                                    </CardTitle>
                                    <CardDescription>
                                        Please read carefully before signing and
                                        submitting your application.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-5">
                                    <div className="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
                                        <p>
                                            I certify that the answers given
                                            herein and during the entire
                                            application process (including but
                                            not limited to information provided
                                            in resumes, attachments to this
                                            application, interviews or
                                            otherwise) are true and complete to
                                            the best of my knowledge.
                                        </p>
                                        <p>
                                            I understand that any
                                            misrepresentations, omissions of
                                            facts or incomplete answers during
                                            the application process may
                                            disqualify me from further
                                            consideration for employment, and if
                                            employed, may be cause for my
                                            dismissal at any time without prior
                                            notice.
                                        </p>
                                        <p className="font-semibold text-slate-900">
                                            I consent to and authorize the
                                            Company to contact my former
                                            employers, references, and any and
                                            all other persons and organizations
                                            for information bearing upon my
                                            qualifications for employment, and
                                            hereby waive any actions which I may
                                            have against either party(ies) for
                                            providing a good faith reference.
                                        </p>
                                        <p>
                                            I EXPRESSLY AGREE AND UNDERSTAND
                                            THAT, IF EMPLOYED, MY EMPLOYMENT IS
                                            NOT FOR A SPECIFIC TERM, IS BASED ON
                                            MUTUAL CONSENT AND MAY BE TERMINATED
                                            BY ME OR THE COMPANY WITH OR WITHOUT
                                            NOTICE OR CAUSE AT ANY TIME (AT-WILL
                                            EMPLOYMENT). My at-will employment
                                            status may only be altered in
                                            writing signed by the Owner,
                                            President, Vice President, or CEO of
                                            the Company.
                                        </p>
                                        <p>
                                            I understand that I may be required
                                            to qualify for employment based on
                                            additional employment criteria, such
                                            as job-related tests, a
                                            driver&apos;s examination, or
                                            pre-employment drug/alcohol testing,
                                            and authorize lawful release of
                                            results as required.
                                        </p>
                                    </div>

                                    <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
                                        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-800">
                                            <Checkbox
                                                checked={
                                                    data.california_waive_public_records
                                                }
                                                onCheckedChange={(checked) =>
                                                    setData(
                                                        'california_waive_public_records',
                                                        checked === true,
                                                    )
                                                }
                                            />
                                            <span>
                                                <strong>
                                                    CALIFORNIA APPLICANTS ONLY:
                                                </strong>{' '}
                                                I understand the Company may
                                                obtain, without using the
                                                services of a third-party
                                                investigative consumer reporting
                                                agency, public records
                                                pertaining to my character,
                                                general reputation, personal
                                                characteristics or mode of
                                                living during its evaluation of
                                                my application. By checking this
                                                box, I waive my right to receive
                                                copies of public records
                                                obtained by the Company.
                                            </span>
                                        </label>
                                    </div>

                                    <div>
                                        <label className="flex items-start gap-2.5 text-sm font-medium text-slate-900">
                                            <Checkbox
                                                id="acknowledgment_accepted"
                                                checked={
                                                    data.acknowledgment_accepted
                                                }
                                                onCheckedChange={(checked) => {
                                                    if (
                                                        fieldErrors.acknowledgment_accepted
                                                    ) {
                                                        clearErrors(
                                                            'acknowledgment_accepted',
                                                        );
                                                    }
                                                    setData(
                                                        'acknowledgment_accepted',
                                                        checked === true,
                                                    );
                                                }}
                                            />
                                            <span>
                                                I have read, understood, and
                                                agree to the Applicant&apos;s
                                                Acknowledgment above.
                                                <RequiredMark />
                                            </span>
                                        </label>
                                        <FieldError name="acknowledgment_accepted" />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="applicant_signature">
                                                Full Legal Name
                                                <RequiredMark />
                                            </Label>
                                            <Input
                                                id="applicant_signature"
                                                required
                                                className={errorBorder(
                                                    'applicant_signature',
                                                )}
                                                value={data.applicant_signature}
                                                onChange={(e) => {
                                                    if (
                                                        fieldErrors.applicant_signature
                                                    ) {
                                                        clearErrors(
                                                            'applicant_signature',
                                                        );
                                                    }
                                                    setData(
                                                        'applicant_signature',
                                                        e.target.value,
                                                    );
                                                }}
                                                placeholder="e.g., Jordan Martinez"
                                            />
                                            <FieldError name="applicant_signature" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label>Date Signed</Label>
                                            <div className="flex h-9 items-center rounded-md border border-slate-200 bg-slate-50 px-3">
                                                <span className="text-xs text-slate-500">
                                                    {new Date().toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <SignaturePad
                                        id="applicant_signature_data"
                                        label="Draw your signature"
                                        signerName={data.applicant_signature}
                                        error={errors.applicant_signature_data}
                                        onChange={(url: string | null) => {
                                            if (
                                                url &&
                                                fieldErrors.applicant_signature_data
                                            ) {
                                                clearErrors(
                                                    'applicant_signature_data',
                                                );
                                            }
                                            setData(
                                                'applicant_signature_data',
                                                url ?? '',
                                            );
                                        }}
                                    />
                                    {data.applicant_signature_data === '' && (
                                        <p className="text-xs text-slate-500">
                                            Draw your signature above to enable
                                            submission.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Sticky Mobile-Friendly Bottom Navigation Controls */}
                        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 px-4 py-3.5 shadow-lg backdrop-blur-md sm:static sm:rounded-2xl sm:border sm:bg-white sm:px-6 sm:py-4 sm:shadow-xs sm:backdrop-blur-none">
                            <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={step === 1}
                                    className="h-11 rounded-xl px-5 font-semibold"
                                    onClick={() =>
                                        goToStep(Math.max(1, step - 1))
                                    }
                                >
                                    <ChevronLeft
                                        className="mr-1 h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    Previous
                                </Button>

                                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                    Step {step} of {STEPS.length}
                                </span>

                                {step < STEPS.length ? (
                                    <button
                                        type="button"
                                        style={{
                                            backgroundColor:
                                                'var(--ats-accent, #2563EB)',
                                        }}
                                        className="inline-flex h-11 items-center gap-1.5 rounded-xl px-6 text-sm font-semibold text-white shadow-md shadow-slate-900/15 transition-all hover:-translate-y-0.5 hover:opacity-95"
                                        onClick={() =>
                                            goToStep(
                                                Math.min(
                                                    STEPS.length,
                                                    step + 1,
                                                ),
                                            )
                                        }
                                    >
                                        Next Step
                                        <ChevronRight
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </button>
                                ) : (
                                    <Button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            requisitions.length === 0
                                        }
                                        className="h-11 rounded-xl bg-emerald-600 px-6 font-semibold text-white shadow-md hover:bg-emerald-700"
                                    >
                                        {processing
                                            ? 'Submitting...'
                                            : 'Sign & Submit Application'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}

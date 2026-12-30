import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileSignature,
    PenLine,
    Printer,
    RotateCcw,
    Save,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DocumentFormProvider, readValue } from '@/components/onboarding-forms/paper';
import type { AuditCertificateData, FormValues, Party } from '@/components/onboarding-forms/paper';
import { ONBOARDING_FORM_COMPONENTS } from '@/components/onboarding-forms/registry';
import { SignaturePad } from '@/components/signature-pad';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type SubmissionStatus = 'not_started' | 'draft' | 'submitted' | 'verified' | 'rejected';

interface Props {
    viewer: Party;
    form: {
        key: string;
        title: string;
        document_type: string;
        has_employer_section: boolean;
        variant: 'employee' | 'contractor';
    };
    candidate: {
        name: string;
        position: string;
        property_name: string | null;
        packet_label: string | null;
    };
    submission: {
        status: SubmissionStatus;
        employee_data: FormValues;
        employee_signature_data: string | null;
        employee_signed_name: string | null;
        employee_signed_at: string | null;
        employer_data: FormValues;
        employer_signature_data: string | null;
        employer_signed_name: string | null;
        employer_signed_at: string | null;
        review_note: string | null;
        reviewed_at: string | null;
        audit: AuditCertificateData | null;
    };
    required_fields: Record<Party, string[]>;
    today: string;
    access: {
        can_edit_employee: boolean;
        can_edit_employer: boolean;
        can_review: boolean;
        save_url: string;
        status_url?: string;
        back_url: string;
    };
}

const STATUS_META: Record<SubmissionStatus, { label: string; tone: string }> = {
    not_started: { label: 'Not started', tone: 'bg-slate-100 text-slate-700' },
    draft: { label: 'Draft saved', tone: 'bg-sky-100 text-sky-800' },
    submitted: { label: 'Signed · Awaiting HR review', tone: 'bg-amber-100 text-amber-900' },
    verified: { label: 'Completed · Approved by HR', tone: 'bg-emerald-100 text-emerald-800' },
    rejected: { label: 'Changes requested', tone: 'bg-rose-100 text-rose-800' },
};

export default function OnboardingFormShow({
    viewer,
    form,
    candidate,
    submission,
    required_fields: requiredFields,
    today,
    access,
}: Props) {
    const [employeeData, setEmployeeData] = useState<FormValues>(() => ({ ...submission.employee_data }));
    const [employerData, setEmployerData] = useState<FormValues>(() => ({ ...submission.employer_data }));
    const [signatures, setSignatures] = useState<Record<Party, string | null>>({
        employee: submission.employee_signature_data,
        employer: submission.employer_signature_data,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [signingParty, setSigningParty] = useState<Party | null>(null);
    const [draftSignature, setDraftSignature] = useState<string | null>(null);
    const [reviewNote, setReviewNote] = useState('');
    const [showReturnPanel, setShowReturnPanel] = useState(false);

    const FormComponent = ONBOARDING_FORM_COMPONENTS[form.key];
    const editable: Record<Party, boolean> = {
        employee: access.can_edit_employee,
        employer: access.can_edit_employer,
    };
    const activeParty: Party | null = editable.employee ? 'employee' : editable.employer ? 'employer' : null;
    const statusMeta = STATUS_META[submission.status];

    const missingFields = useMemo(() => {
        if (!activeParty) {
            return [];
        }
        const data = activeParty === 'employee' ? employeeData : employerData;
        const missing = requiredFields[activeParty].filter((name) => readValue(data, name).trim() === '');
        if (
            activeParty === 'employee' &&
            form.key === 'personal-data-sheet' &&
            readValue(data, 'hispanic_latino') === 'no' &&
            readValue(data, 'race') === ''
        ) {
            missing.push('race');
        }
        if (activeParty === 'employee' && form.key === 'form-w9') {
            if (readValue(data, 'tax_classification') === 'llc' && readValue(data, 'llc_tax_code').trim() === '') {
                missing.push('llc_tax_code');
            }
            if (readValue(data, 'tax_classification') === 'other' && readValue(data, 'other_classification').trim() === '') {
                missing.push('other_classification');
            }
            if (readValue(data, 'ssn').trim() === '' && readValue(data, 'ein').trim() === '') {
                missing.push('ssn');
            }
        }
        if (!signatures[activeParty]) {
            missing.push('__signature');
        }

        return missing;
    }, [activeParty, employeeData, employerData, requiredFields, signatures, form.key]);

    const totalRequired = activeParty ? requiredFields[activeParty].length + 1 : 0;
    const completed = Math.max(totalRequired - missingFields.length, 0);

    const isRequired = (party: Party, name: string): boolean => {
        if (name === '__signature') {
            return true;
        }
        if (requiredFields[party].includes(name)) {
            return true;
        }
        if (
            party === 'employee' &&
            form.key === 'personal-data-sheet' &&
            name === 'race' &&
            readValue(employeeData, 'hispanic_latino') === 'no'
        ) {
            return true;
        }
        if (party === 'employee' && form.key === 'form-w9') {
            if (name === 'llc_tax_code' && readValue(employeeData, 'tax_classification') === 'llc') {
                return true;
            }
            if (name === 'other_classification' && readValue(employeeData, 'tax_classification') === 'other') {
                return true;
            }
            if (name === 'ssn' && readValue(employeeData, 'ein').trim() === '') {
                return true;
            }
            if (name === 'ein' && readValue(employeeData, 'ssn').trim() === '') {
                return true;
            }
        }

        return false;
    };

    const buildMissingErrors = (): Record<string, string> => {
        const next: Record<string, string> = {};
        for (const field of missingFields) {
            if (field === '__signature') {
                next.signature_data = 'Signature is required';
            } else {
                next[`data.${field}`] = 'Required';
            }
        }

        return next;
    };

    const setValue = (party: Party, name: string, value: string) => {
        const update = (prev: FormValues): FormValues => {
            const [base, index] = name.split('.');
            if (index !== undefined) {
                const current = prev[base];
                const list = Array.isArray(current) ? [...current] : ['', '', '', ''];
                list[Number(index)] = value;

                return { ...prev, [base]: list };
            }

            return { ...prev, [name]: value };
        };
        if (party === 'employee') {
            setEmployeeData(update);
        } else {
            setEmployerData(update);
        }
        setErrors((prev) => {
            const next = { ...prev };
            delete next[`data.${name}`];
            if (name === 'hispanic_latino' && value === 'yes') {
                delete next['data.race'];
            }
            if (name === 'ssn' || name === 'ein') {
                delete next['data.ssn'];
                delete next['data.ein'];
            }
            if (name === 'tax_classification') {
                delete next['data.llc_tax_code'];
                delete next['data.other_classification'];
            }

            return next;
        });
    };

    const focusNextMissing = () => {
        const next = missingFields[0];
        if (!next || !activeParty) {
            return;
        }
        if (next === '__signature') {
            setSigningParty(activeParty);

            return;
        }
        const el = document.querySelector<HTMLElement>(`[data-ob-field="${activeParty}:${next}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => el?.focus(), 250);
    };

    const handleErrors = (errs: Record<string, string>) => {
        setErrors(errs);
        setNotice(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const saveEmployee = (intent: 'draft' | 'submit') => {
        if (intent === 'submit' && missingFields.length > 0) {
            setErrors(buildMissingErrors());
            setNotice(`Please complete ${missingFields.length} remaining required item(s). Use "Next" to jump to each one.`);
            focusNextMissing();

            return;
        }
        setProcessing(true);
        router.post(
            access.save_url,
            { intent, data: employeeData, signature_data: signatures.employee },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setErrors({});
                    setNotice(intent === 'draft' ? 'Draft saved. You can come back and finish anytime.' : null);
                },
                onError: handleErrors,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const signEmployer = () => {
        if (missingFields.length > 0) {
            setErrors(buildMissingErrors());
            setNotice('Complete every company field and add your signature before signing.');
            focusNextMissing();

            return;
        }
        setProcessing(true);
        router.post(
            access.save_url,
            { data: employerData, signature_data: signatures.employer },
            {
                preserveScroll: true,
                preserveState: false,
                onError: handleErrors,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const review = (status: 'verified' | 'rejected') => {
        if (!access.status_url) {
            return;
        }
        if (status === 'rejected' && reviewNote.trim() === '') {
            setErrors((prev) => ({
                ...prev,
                note: 'Please enter a comment explaining why changes are requested.',
            }));

            return;
        }
        setProcessing(true);
        router.patch(
            access.status_url,
            { status, note: status === 'rejected' ? reviewNote.trim() : null },
            {
                preserveScroll: true,
                preserveState: false,
                onError: handleErrors,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const adoptSignature = () => {
        if (!signingParty || !draftSignature) {
            return;
        }
        setSignatures((prev) => ({ ...prev, [signingParty]: draftSignature }));
        setErrors((prev) => {
            const next = { ...prev };
            delete next.signature_data;

            return next;
        });
        setSigningParty(null);
        setDraftSignature(null);
    };

    const needsEmployerSignature = form.has_employer_section && !submission.employer_signed_at;
    const errorList = Object.values(errors);

    return (
        <div className="ob-desk min-h-screen bg-slate-200 pb-16 text-slate-900">
            <Head title={`${form.title} — ${candidate.name}`} />

            {/* Toolbar */}
            <div className="ob-no-print sticky top-0 z-40 border-b border-sky-900/40 bg-[#0b2545] text-white shadow-lg">
                <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={access.back_url}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-white/20"
                        >
                            <ArrowLeft className="h-4 w-4" /> Back
                        </Link>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="truncate text-sm font-bold">{form.title}</h1>
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${statusMeta.tone}`}>
                                    {statusMeta.label}
                                </span>
                                {form.variant === 'contractor' && (
                                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                                        Independent Contractor
                                    </span>
                                )}
                            </div>
                            <p className="truncate text-[11px] text-sky-100/80">
                                {candidate.name} · {candidate.position}
                                {candidate.property_name ? ` · ${candidate.property_name}` : ''}
                                {candidate.packet_label ? ` · ${candidate.packet_label}` : ''}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-white/20"
                        >
                            <Printer className="h-4 w-4" /> Print / PDF
                        </button>

                        {editable.employee && (
                            <>
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={() => saveEmployee('draft')}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-white/20 disabled:opacity-50"
                                >
                                    <Save className="h-4 w-4" /> Save Draft
                                </button>
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={() => saveEmployee('submit')}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-400 px-4 text-xs font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
                                >
                                    <FileSignature className="h-4 w-4" />
                                    {processing ? 'Submitting…' : 'Finish & Submit'}
                                </button>
                            </>
                        )}

                        {editable.employer && (
                            <button
                                type="button"
                                disabled={processing}
                                onClick={signEmployer}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-amber-400 px-4 text-xs font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
                            >
                                <FileSignature className="h-4 w-4" /> Sign Company Portion
                            </button>
                        )}

                        {access.can_review && submission.status !== 'verified' && (
                            <>
                                <button
                                    type="button"
                                    disabled={processing || needsEmployerSignature}
                                    title={needsEmployerSignature ? 'Sign the company portion first' : undefined}
                                    onClick={() => review('verified')}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-500 px-4 text-xs font-bold text-white hover:bg-emerald-400 disabled:opacity-50"
                                >
                                    <CheckCircle2 className="h-4 w-4" /> Approve
                                </button>
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={() => setShowReturnPanel((v) => !v)}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-rose-500/80 disabled:opacity-50"
                                >
                                    <XCircle className="h-4 w-4" /> Request Changes
                                </button>
                            </>
                        )}
                        {access.can_review && submission.status === 'verified' && (
                            <button
                                type="button"
                                disabled={processing}
                                onClick={() => setShowReturnPanel((v) => !v)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold hover:bg-white/20 disabled:opacity-50"
                            >
                                <RotateCcw className="h-4 w-4" /> Re-open for Changes
                            </button>
                        )}
                    </div>
                </div>

                {/* Guided signing bar (DocuSign style) */}
                {activeParty && (
                    <div className="border-t border-white/10 bg-[#0e2f57]">
                        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs">
                            <div className="flex items-center gap-3">
                                <PenLine className="h-4 w-4 text-amber-300" />
                                <span className="text-sky-50">
                                    {activeParty === 'employee'
                                        ? 'Fill in your details directly on the document, then click Finish & Submit.'
                                        : 'Complete the COMPANY section on the document and sign it.'}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <div className="h-1.5 w-32 overflow-hidden rounded-full bg-white/15">
                                        <div
                                            className="h-full rounded-full bg-amber-300 transition-all"
                                            style={{ width: `${totalRequired ? (completed / totalRequired) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <span className="font-mono text-[11px] text-sky-100">
                                        {completed}/{totalRequired} required
                                    </span>
                                </div>
                                {missingFields.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={focusNextMissing}
                                        className="inline-flex h-7 items-center gap-1 rounded-md bg-amber-300 px-2.5 text-[11px] font-bold text-slate-900 hover:bg-amber-200"
                                    >
                                        Next <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="ob-no-print mx-auto max-w-[816px] space-y-3 px-2 pt-5">
                {submission.status === 'rejected' && submission.review_note && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>
                            <strong>HR requested changes:</strong> {submission.review_note}
                        </span>
                    </div>
                )}
                {submission.status === 'submitted' && viewer === 'employee' && (
                    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                        <Clock className="h-4 w-4" /> You signed this document on {submission.employee_signed_at}. HR is reviewing it.
                    </div>
                )}
                {submission.status === 'verified' && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                        <ShieldCheck className="h-4 w-4" /> Completed and approved by HR{submission.reviewed_at ? ` on ${submission.reviewed_at}` : ''}.
                    </div>
                )}
                {viewer === 'employer' &&
                    (submission.status === 'not_started' ||
                        submission.status === 'draft') && (
                        <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs text-slate-700">
                            <Clock className="h-4 w-4 shrink-0" />
                            <span>
                                {candidate.name} has not signed this document
                                yet.
                                {form.has_employer_section
                                    ? ' The Company (Employer) portion unlocks once the employee signs.'
                                    : ' This is a preview of the blank form.'}
                            </span>
                        </div>
                    )}
                {notice && (
                    <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-900">
                        {notice}
                    </div>
                )}
                {errorList.length > 0 && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                        <p className="font-bold">Please fix the following:</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4">
                            {errorList.slice(0, 8).map((message) => (
                                <li key={message}>{message}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {showReturnPanel && (
                    <div className="space-y-2 rounded-xl border border-slate-300 bg-white p-4">
                        <p className="text-xs font-bold text-slate-900">
                            Send back to {candidate.name} to review &amp; re-sign{' '}
                            <span className="text-rose-600">*</span>
                        </p>
                        <textarea
                            rows={3}
                            maxLength={500}
                            value={reviewNote}
                            onChange={(e) => {
                                setReviewNote(e.target.value);
                                if (errors.note) {
                                    setErrors((prev) => {
                                        const next = { ...prev };
                                        delete next.note;
                                        return next;
                                    });
                                }
                            }}
                            placeholder="Explain why you are requesting changes (required)…"
                            className={`w-full rounded-lg border px-3 py-2 text-xs focus:outline-none ${
                                errors.note
                                    ? 'border-rose-400 focus:border-rose-500'
                                    : 'border-slate-300 focus:border-sky-500'
                            }`}
                        />
                        {errors.note && (
                            <p className="text-[11px] font-semibold text-rose-600">
                                {errors.note}
                            </p>
                        )}
                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowReturnPanel(false)}
                                className="h-8 rounded-lg border border-slate-300 px-3 text-xs font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={processing || !reviewNote.trim()}
                                onClick={() => review('rejected')}
                                className="h-8 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                                Send Back with Note
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* The document itself */}
            <div className="overflow-x-auto px-2 pt-4">
                {FormComponent ? (
                    <DocumentFormProvider
                        value={{
                            variant: form.variant,
                            employeeData,
                            employerData,
                            setValue,
                            editable,
                            isRequired,
                            errors,
                            audit: submission.audit,
                            signatures: {
                                employee: {
                                    data: signatures.employee,
                                    date: submission.employee_signed_at && !editable.employee
                                        ? submission.employee_signed_at
                                        : signatures.employee && editable.employee
                                          ? today
                                          : submission.employee_signed_at,
                                    pending: editable.employee,
                                },
                                employer: {
                                    data: signatures.employer,
                                    date: submission.employer_signed_at && !editable.employer
                                        ? submission.employer_signed_at
                                        : signatures.employer && editable.employer
                                          ? today
                                          : submission.employer_signed_at,
                                    pending: editable.employer,
                                },
                            },
                            onRequestSignature: (party) => {
                                setDraftSignature(null);
                                setSigningParty(party);
                            },
                        }}
                    >
                        <FormComponent />
                    </DocumentFormProvider>
                ) : (
                    <p className="text-center text-sm text-slate-600">This form is not available.</p>
                )}
            </div>

            <Dialog
                open={signingParty !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSigningParty(null);
                    }
                }}
            >
                <DialogContent className="max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Adopt your signature</DialogTitle>
                        <DialogDescription className="text-xs">
                            By signing, you agree this electronic signature is the legal equivalent of your
                            handwritten signature on the {form.title}. The date is recorded automatically.
                        </DialogDescription>
                    </DialogHeader>
                    <SignaturePad
                        id="onboarding-form-signature"
                        label="Draw your signature"
                        signerName={
                            signingParty === 'employer'
                                ? readValue(employerData, 'print_name')
                                : readValue(employeeData, 'print_name') || readValue(employeeData, 'full_name') || candidate.name
                        }
                        onChange={setDraftSignature}
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setSigningParty(null)}
                            className="h-9 rounded-lg border border-slate-300 px-4 text-xs font-semibold"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            disabled={!draftSignature}
                            onClick={adoptSignature}
                            className="h-9 rounded-lg bg-[#0b2545] px-4 text-xs font-bold text-white disabled:opacity-40"
                        >
                            Adopt &amp; Sign
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

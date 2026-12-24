export interface ApplicationValidationData {
    job_requisition_id: string | number;
    position_applied_for: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    street_address: string;
    city: string;
    state: string;
    zip_code: string;
    is_under_18: boolean;
    age_if_under_18: string | number;
    has_schedule_restrictions: boolean;
    schedule_restrictions_explanation: string;
    worked_for_company_before: boolean;
    previous_company_dates: string;
    educations?: Array<{
        level?: string;
        institution_name_location?: string;
    }>;
    ever_discharged_or_resigned: boolean;
    discharged_explanation: string;
    disciplinary_action_last_12_months: boolean;
    disciplinary_explanation: string;
    performance_eval_last_12_months: boolean;
    performance_eval_score_details: string;
    has_non_compete_agreement: boolean;
    non_compete_explanation: string;
    acknowledgment_accepted: boolean;
    applicant_signature: string;
    applicant_signature_data: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (value: string | number | null | undefined): boolean =>
    String(value ?? '').trim() === '';

/**
 * Validate required fields for a single step of the employment application,
 * mirroring App\Http\Requests\StoreEmploymentApplicationRequest.
 */
export function validateApplicationStep(
    step: number,
    data: ApplicationValidationData,
): Record<string, string> {
    const errors: Record<string, string> = {};

    if (step === 1) {
        if (isBlank(data.job_requisition_id)) {
            errors.job_requisition_id = 'Please select an open position.';
        }
        if (isBlank(data.position_applied_for)) {
            errors.position_applied_for = 'Position applied for is required.';
        }
        if (isBlank(data.first_name)) {
            errors.first_name = 'First name is required.';
        }
        if (isBlank(data.last_name)) {
            errors.last_name = 'Last name is required.';
        }
        if (isBlank(data.email)) {
            errors.email = 'Email address is required.';
        } else if (!EMAIL_REGEX.test(data.email.trim())) {
            errors.email = 'Please enter a valid email address.';
        }
        if (isBlank(data.phone)) {
            errors.phone = 'Telephone number is required.';
        }
        if (isBlank(data.street_address)) {
            errors.street_address = 'Street address is required.';
        }
        if (isBlank(data.city)) {
            errors.city = 'City is required.';
        }
        if (isBlank(data.state)) {
            errors.state = 'State is required.';
        }
        if (isBlank(data.zip_code)) {
            errors.zip_code = 'ZIP code is required.';
        }
        if (data.is_under_18) {
            const age = Number(data.age_if_under_18);
            if (isBlank(data.age_if_under_18)) {
                errors.age_if_under_18 = 'Please enter your age.';
            } else if (!Number.isInteger(age) || age < 14 || age > 17) {
                errors.age_if_under_18 = 'Age must be between 14 and 17.';
            }
        }
        if (
            data.has_schedule_restrictions &&
            isBlank(data.schedule_restrictions_explanation)
        ) {
            errors.schedule_restrictions_explanation =
                'Please explain the days or hours you cannot work.';
        }
        if (
            data.worked_for_company_before &&
            isBlank(data.previous_company_dates)
        ) {
            errors.previous_company_dates =
                'Please enter your previous application or employment dates.';
        }
    }

    if (step === 3 && Array.isArray(data.educations)) {
        data.educations.forEach((edu, index) => {
            if (!isBlank(edu.institution_name_location) && isBlank(edu.level)) {
                errors[`educations.${index}.level`] =
                    'Please select an education level for this institution.';
            }
        });
    }

    if (step === 4) {
        if (
            data.ever_discharged_or_resigned &&
            isBlank(data.discharged_explanation)
        ) {
            errors.discharged_explanation = 'Please provide an explanation.';
        }
        if (
            data.disciplinary_action_last_12_months &&
            isBlank(data.disciplinary_explanation)
        ) {
            errors.disciplinary_explanation = 'Please provide an explanation.';
        }
        if (
            data.performance_eval_last_12_months &&
            isBlank(data.performance_eval_score_details)
        ) {
            errors.performance_eval_score_details =
                'Please provide your evaluation score details.';
        }
        if (
            data.has_non_compete_agreement &&
            isBlank(data.non_compete_explanation)
        ) {
            errors.non_compete_explanation =
                'Please explain the non-compete agreement.';
        }
    }

    if (step === 6) {
        if (!data.acknowledgment_accepted) {
            errors.acknowledgment_accepted =
                'You must accept the acknowledgment above to submit.';
        }
        if (data.applicant_signature.trim().length < 2) {
            errors.applicant_signature =
                'Please enter your full legal name (at least 2 characters).';
        }
        if (
            !data.applicant_signature_data.startsWith('data:image/png;base64,')
        ) {
            errors.applicant_signature_data =
                'Please draw your signature in the signature box.';
        }
    }

    return errors;
}

const STEP_2_FIELDS = new Set([
    'has_valid_drivers_license',
    'drivers_license_state',
    'drivers_license_number',
    'has_traffic_violations',
    'traffic_violations_explanation',
    'has_reliable_vehicle',
    'has_california_insurance',
    'other_remarks',
]);

const STEP_4_FIELDS = new Set([
    'ever_discharged_or_resigned',
    'discharged_explanation',
    'disciplinary_action_last_12_months',
    'disciplinary_explanation',
    'performance_eval_last_12_months',
    'performance_eval_score_details',
    'has_non_compete_agreement',
    'non_compete_explanation',
]);

const STEP_5_FIELDS = new Set([
    'military_branch',
    'military_duration',
    'military_rank_at_discharge',
    'military_discharge_date',
    'military_relevant_skills',
    'resume',
]);

const STEP_6_FIELDS = new Set([
    'california_waive_public_records',
    'acknowledgment_accepted',
    'applicant_signature',
    'applicant_signature_data',
]);

/**
 * Map a Laravel validation error key back to its step number (1–6).
 */
export function getStepForField(field: string): number {
    if (STEP_2_FIELDS.has(field)) {
        return 2;
    }
    if (field === 'skill_tags' || field.startsWith('skill_tags.') || field === 'educations' || field.startsWith('educations.')) {
        return 3;
    }
    if (STEP_4_FIELDS.has(field) || field === 'employments' || field.startsWith('employments.')) {
        return 4;
    }
    if (STEP_5_FIELDS.has(field) || field === 'references' || field.startsWith('references.')) {
        return 5;
    }
    if (STEP_6_FIELDS.has(field)) {
        return 6;
    }

    return 1;
}


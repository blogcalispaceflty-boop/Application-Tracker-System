<?php

namespace App\Http\Requests;

use App\Models\JobRequisition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmploymentApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) config('ats.documents.max_kb', 10240);
        $requiresDriving = (bool) JobRequisition::query()
            ->whereKey($this->integer('job_requisition_id'))
            ->where('status', 'open')
            ->value('requires_driving');
        $excludeDriving = Rule::excludeIf(! $requiresDriving);

        return [
            // Position & Portal Source (must belong to an active open requisition)
            'job_requisition_id' => [
                'required',
                'integer',
                Rule::exists('job_requisitions', 'id')->where('status', 'open'),
            ],
            'company_name' => ['nullable', 'string', 'max:150'],
            'position_applied_for' => ['required', 'string', 'max:150'],
            'source_portal' => ['nullable', 'string', 'max:64'],
            'how_heard_about_company' => ['nullable', 'string', 'max:150'],

            // Step 1: Personal Data & Availability
            'salary_expectations' => ['nullable', 'string', 'max:100'],
            'first_name' => ['required', 'string', 'max:100'],
            'middle_name' => ['nullable', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'street_address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:32'],
            'zip_code' => ['required', 'string', 'max:20'],
            'phone' => ['required', 'string', 'max:40'],
            'email' => ['required', 'email:rfc', 'max:255'],
            'is_under_18' => ['boolean'],
            'age_if_under_18' => ['nullable', 'required_if:is_under_18,true', 'integer', 'min:14', 'max:17'],
            'has_schedule_restrictions' => ['boolean'],
            'schedule_restrictions_explanation' => ['nullable', 'required_if:has_schedule_restrictions,true', 'string', 'max:1000'],
            'available_out_of_town' => ['boolean'],
            'willing_to_work_overtime' => ['boolean'],
            'available_start_date' => ['nullable', 'date'],
            'worked_for_company_before' => ['boolean'],
            'previous_company_dates' => ['nullable', 'required_if:worked_for_company_before,true', 'string', 'max:255'],
            'legally_authorized_us' => ['required', 'boolean'],
            'requires_visa_sponsorship' => ['required', 'boolean'],

            // Step 2: Driving Record & Remarks
            'has_valid_drivers_license' => [$excludeDriving, 'nullable', 'boolean'],
            'drivers_license_state' => [$excludeDriving, 'nullable', 'string', 'max:32'],
            'drivers_license_number' => [$excludeDriving, 'nullable', 'string', 'max:64'],
            'has_traffic_violations' => [$excludeDriving, 'nullable', 'boolean'],
            'traffic_violations_explanation' => [$excludeDriving, 'nullable', 'string', 'max:1000'],
            'has_reliable_vehicle' => [$excludeDriving, 'nullable', 'boolean'],
            'has_california_insurance' => [$excludeDriving, 'nullable', 'boolean'],
            'other_remarks' => ['nullable', 'string', 'max:2000'],

            // Step 3: Education & Skills
            'skill_tags' => ['nullable', 'array'],
            'skill_tags.*' => ['string', 'max:64'],
            'educations' => ['nullable', 'array', 'max:10'],
            'educations.*.level' => ['nullable', 'required_with:educations.*.institution_name_location', 'string', 'max:64'],
            'educations.*.institution_name_location' => ['nullable', 'string', 'max:255'],
            'educations.*.graduated' => ['nullable', 'boolean'],
            'educations.*.credits_earned' => ['nullable', 'string', 'max:64'],
            'educations.*.degree_type' => ['nullable', 'string', 'max:100'],
            'educations.*.major' => ['nullable', 'string', 'max:100'],
            'educations.*.minor' => ['nullable', 'string', 'max:100'],
            'educations.*.gpa' => ['nullable', 'string', 'max:32'],

            // Step 4: Employment History & Conduct
            'employments' => ['nullable', 'array', 'max:10'],
            'employments.*.company_name' => ['nullable', 'string', 'max:150'],
            'employments.*.telephone' => ['nullable', 'string', 'max:40'],
            'employments.*.address' => ['nullable', 'string', 'max:255'],
            'employments.*.supervisor_name' => ['nullable', 'string', 'max:120'],
            'employments.*.may_contact' => ['nullable', 'boolean'],
            'employments.*.employed_from' => ['nullable', 'string', 'max:32'],
            'employments.*.employed_to' => ['nullable', 'string', 'max:32'],
            'employments.*.last_job_title' => ['nullable', 'string', 'max:150'],
            'employments.*.key_accomplishments' => ['nullable', 'string', 'max:1500'],
            'employments.*.reason_for_leaving' => ['nullable', 'string', 'max:500'],
            'ever_discharged_or_resigned' => ['boolean'],
            'discharged_explanation' => ['nullable', 'required_if:ever_discharged_or_resigned,true', 'string', 'max:1000'],
            'disciplinary_action_last_12_months' => ['boolean'],
            'disciplinary_explanation' => ['nullable', 'required_if:disciplinary_action_last_12_months,true', 'string', 'max:1000'],
            'performance_eval_last_12_months' => ['boolean'],
            'performance_eval_score_details' => ['nullable', 'required_if:performance_eval_last_12_months,true', 'string', 'max:255'],
            'has_non_compete_agreement' => ['boolean'],
            'non_compete_explanation' => ['nullable', 'required_if:has_non_compete_agreement,true', 'string', 'max:1000'],

            // Step 5: References, Military & Resume
            'references' => ['nullable', 'array', 'max:5'],
            'references.*.name' => ['nullable', 'string', 'max:120'],
            'references.*.address' => ['nullable', 'string', 'max:255'],
            'references.*.phone' => ['nullable', 'string', 'max:40'],
            'references.*.relationship' => ['nullable', 'string', 'max:100'],
            'military_branch' => ['nullable', 'string', 'max:100'],
            'military_duration' => ['nullable', 'string', 'max:100'],
            'military_rank_at_discharge' => ['nullable', 'string', 'max:100'],
            'military_discharge_date' => ['nullable', 'date'],
            'military_relevant_skills' => ['nullable', 'string', 'max:1500'],
            'resume' => ['nullable', 'file', 'mimes:pdf,doc,docx', "max:{$maxKb}"],

            // Step 6: Legal Acknowledgment & Digital Signature
            'california_waive_public_records' => ['boolean'],
            'acknowledgment_accepted' => ['accepted'],
            'applicant_signature' => ['required', 'string', 'min:2', 'max:150'],
            'applicant_signature_data' => ['required', 'string', 'starts_with:data:image/png;base64,', 'max:500000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'applicant_signature_data.required' => 'Please draw your signature in the signature box.',
            'applicant_signature_data.starts_with' => 'Please draw your signature in the signature box.',
        ];
    }
}

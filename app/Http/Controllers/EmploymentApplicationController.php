<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmploymentApplicationRequest;
use App\Services\Applications\ApplicationIngestionService;
use App\Services\Cache\AtsCacheService;
use App\Services\Portals\DTOs\CanonicalApplicationData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmploymentApplicationController extends Controller
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
        private readonly ApplicationIngestionService $ingestionService,
    ) {}

    public function create(Request $request): Response
    {
        $requisitions = collect($this->cacheService->getOpenRequisitions())->map(
            fn (array $req): array => [
                'id' => $req['id'],
                'code' => $req['code'],
                'title' => $req['title'],
                'department' => $req['department'],
                'employment_type' => $req['employment_type'],
                'compensation_range' => $req['compensation_range'],
                'requires_driving' => $req['requires_driving'],
                'property_name' => $req['property_name'] ?? ($req['property']['name'] ?? null),
                'property_location' => $req['property_location'] ?? ($req['property'] !== null
                    ? "{$req['property']['city']}, {$req['property']['state']}"
                    : null),
            ],
        )->values()->all();

        $selectedCode = $request->query('requisition');
        $selectedRequisition = is_string($selectedCode)
            ? collect($requisitions)->firstWhere('code', $selectedCode)
            : null;

        return Inertia::render('apply/employment-application', [
            'companyName' => (string) config('ats.company_name'),
            'requisitions' => $requisitions,
            'selectedRequisition' => $selectedRequisition,
            'sourcePortal' => is_string($request->query('source')) ? $request->query('source') : 'career_site',
            'submittedUlid' => $request->session()->get('submitted_application_ulid'),
        ]);
    }

    public function store(StoreEmploymentApplicationRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $canonical = new CanonicalApplicationData(
            sourcePortal: (string) ($validated['source_portal'] ?? 'career_site'),
            externalApplicationId: null,
            firstName: (string) $validated['first_name'],
            middleName: $validated['middle_name'] ?? null,
            lastName: (string) $validated['last_name'],
            email: (string) $validated['email'],
            phone: $validated['phone'] ?? null,
            streetAddress: $validated['street_address'] ?? null,
            city: $validated['city'] ?? null,
            state: $validated['state'] ?? null,
            zipCode: $validated['zip_code'] ?? null,
            positionAppliedFor: (string) $validated['position_applied_for'],
            jobRequisitionId: isset($validated['job_requisition_id']) ? (int) $validated['job_requisition_id'] : null,
            skillTags: (array) ($validated['skill_tags'] ?? []),
            attributes: [
                'company_name' => $validated['company_name'] ?? (string) config('ats.company_name'),
                'how_heard_about_company' => $validated['how_heard_about_company'] ?? null,
                'salary_expectations' => $validated['salary_expectations'] ?? null,
                'is_under_18' => (bool) ($validated['is_under_18'] ?? false),
                'age_if_under_18' => $validated['age_if_under_18'] ?? null,
                'has_schedule_restrictions' => (bool) ($validated['has_schedule_restrictions'] ?? false),
                'schedule_restrictions_explanation' => $validated['schedule_restrictions_explanation'] ?? null,
                'available_out_of_town' => (bool) ($validated['available_out_of_town'] ?? false),
                'willing_to_work_overtime' => (bool) ($validated['willing_to_work_overtime'] ?? false),
                'available_start_date' => $validated['available_start_date'] ?? null,
                'worked_for_company_before' => (bool) ($validated['worked_for_company_before'] ?? false),
                'previous_company_dates' => $validated['previous_company_dates'] ?? null,
                'legally_authorized_us' => (bool) $validated['legally_authorized_us'],
                'requires_visa_sponsorship' => (bool) $validated['requires_visa_sponsorship'],
                'has_valid_drivers_license' => $validated['has_valid_drivers_license'] ?? null,
                'drivers_license_state' => $validated['drivers_license_state'] ?? null,
                'drivers_license_number' => $validated['drivers_license_number'] ?? null,
                'has_traffic_violations' => $validated['has_traffic_violations'] ?? null,
                'traffic_violations_explanation' => $validated['traffic_violations_explanation'] ?? null,
                'has_reliable_vehicle' => $validated['has_reliable_vehicle'] ?? null,
                'has_california_insurance' => $validated['has_california_insurance'] ?? null,
                'other_remarks' => $validated['other_remarks'] ?? null,
                'ever_discharged_or_resigned' => (bool) ($validated['ever_discharged_or_resigned'] ?? false),
                'discharged_explanation' => $validated['discharged_explanation'] ?? null,
                'disciplinary_action_last_12_months' => (bool) ($validated['disciplinary_action_last_12_months'] ?? false),
                'disciplinary_explanation' => $validated['disciplinary_explanation'] ?? null,
                'performance_eval_last_12_months' => (bool) ($validated['performance_eval_last_12_months'] ?? false),
                'performance_eval_score_details' => $validated['performance_eval_score_details'] ?? null,
                'has_non_compete_agreement' => (bool) ($validated['has_non_compete_agreement'] ?? false),
                'non_compete_explanation' => $validated['non_compete_explanation'] ?? null,
                'military_branch' => $validated['military_branch'] ?? null,
                'military_duration' => $validated['military_duration'] ?? null,
                'military_rank_at_discharge' => $validated['military_rank_at_discharge'] ?? null,
                'military_discharge_date' => $validated['military_discharge_date'] ?? null,
                'military_relevant_skills' => $validated['military_relevant_skills'] ?? null,
                'california_waive_public_records' => (bool) ($validated['california_waive_public_records'] ?? false),
                'acknowledgment_accepted' => true,
                'applicant_signature' => (string) $validated['applicant_signature'],
                'applicant_signature_data' => (string) $validated['applicant_signature_data'],
            ],
            educations: (array) ($validated['educations'] ?? []),
            employments: (array) ($validated['employments'] ?? []),
            references: (array) ($validated['references'] ?? []),
        );

        $application = $this->ingestionService->ingest(
            $canonical,
            $request->file('resume'),
            $request->ip(),
            $request->userAgent(),
        );

        return to_route('apply.create')
            ->with('submitted_application_ulid', $application->ulid);
    }
}

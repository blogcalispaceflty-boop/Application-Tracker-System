<?php

namespace App\Models;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Services\Formatting\CurrencyFormatter;
use Database\Factories\ApplicationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * @property ApplicationStage $stage
 * @property ApplicationStatus $status
 * @property Carbon|null $next_action_date
 * @property Carbon|null $available_start_date
 * @property Carbon|null $portal_invite_expires_at
 * @property Carbon|null $offer_approved_by_candidate_at
 * @property Carbon|null $hired_at
 * @property array<int, string>|null $required_documents
 */
#[Fillable([
    'ulid',
    'candidate_id',
    'user_id',
    'job_requisition_id',
    'property_id',
    'company_name',
    'position_applied_for',
    'department',
    'reports_to',
    'work_location',
    'hired_at',
    'hr_notes',
    'stage',
    'status',
    'source_portal',
    'external_application_id',
    'portal_invite_token',
    'portal_invite_expires_at',
    'how_heard_about_company',
    'next_action',
    'next_action_date',
    'salary_expectations',
    'is_under_18',
    'age_if_under_18',
    'has_schedule_restrictions',
    'schedule_restrictions_explanation',
    'available_out_of_town',
    'willing_to_work_overtime',
    'available_start_date',
    'worked_for_company_before',
    'previous_company_dates',
    'legally_authorized_us',
    'requires_visa_sponsorship',
    'has_valid_drivers_license',
    'drivers_license_state',
    'drivers_license_number',
    'has_traffic_violations',
    'traffic_violations_explanation',
    'has_reliable_vehicle',
    'has_california_insurance',
    'other_remarks',
    'ever_discharged_or_resigned',
    'discharged_explanation',
    'disciplinary_action_last_12_months',
    'disciplinary_explanation',
    'performance_eval_last_12_months',
    'performance_eval_score_details',
    'has_non_compete_agreement',
    'non_compete_explanation',
    'military_branch',
    'military_duration',
    'military_rank_at_discharge',
    'military_discharge_date',
    'military_relevant_skills',
    'resume_disk',
    'resume_path',
    'resume_original_name',
    'california_waive_public_records',
    'acknowledgment_accepted',
    'applicant_signature',
    'applicant_signature_data',
    'signed_at',
    'offer_approved_by_candidate_at',
    'offer_signature',
    'required_documents',
    'onboarding_packet',
    'signature_ip',
    'signature_user_agent',
    'acknowledgment_hash',
    'raw_portal_metadata',
])]
#[Hidden(['drivers_license_number', 'signature_ip', 'signature_user_agent', 'applicant_signature_data'])]
class Application extends Model
{
    public const DEFAULT_ONBOARDING_DOCUMENTS = [
        'Government Photo ID',
        'Form I-9 (Employment Eligibility)',
        'Form W-4 (Federal Tax)',
        'Direct Deposit Form',
        'Signed Employee Handbook',
    ];

    /** @use HasFactory<ApplicationFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (Application $application): void {
            if (empty($application->ulid)) {
                $application->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'stage' => ApplicationStage::class,
            'status' => ApplicationStatus::class,
            'next_action_date' => 'date',
            'available_start_date' => 'date',
            'military_discharge_date' => 'date',
            'signed_at' => 'datetime',
            'portal_invite_expires_at' => 'datetime',
            'offer_approved_by_candidate_at' => 'datetime',
            'hired_at' => 'date',
            'is_under_18' => 'boolean',
            'has_schedule_restrictions' => 'boolean',
            'available_out_of_town' => 'boolean',
            'willing_to_work_overtime' => 'boolean',
            'worked_for_company_before' => 'boolean',
            'legally_authorized_us' => 'boolean',
            'requires_visa_sponsorship' => 'boolean',
            'has_valid_drivers_license' => 'boolean',
            'drivers_license_number' => 'encrypted',
            'has_traffic_violations' => 'boolean',
            'has_reliable_vehicle' => 'boolean',
            'has_california_insurance' => 'boolean',
            'ever_discharged_or_resigned' => 'boolean',
            'disciplinary_action_last_12_months' => 'boolean',
            'performance_eval_last_12_months' => 'boolean',
            'has_non_compete_agreement' => 'boolean',
            'california_waive_public_records' => 'boolean',
            'acknowledgment_accepted' => 'boolean',
            'required_documents' => 'array',
            'raw_portal_metadata' => 'array',
        ];
    }

    /**
     * Always present the expected pay with a dollar sign.
     *
     * @return Attribute<string|null, string|null>
     */
    protected function salaryExpectations(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
            set: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
        );
    }

    /**
     * @return BelongsTo<Candidate, $this>
     */
    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Candidate::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<AssessmentAttempt, $this>
     */
    public function assessmentAttempts(): HasMany
    {
        return $this->hasMany(AssessmentAttempt::class)->latest();
    }

    /**
     * @return HasMany<CandidateDocument, $this>
     */
    public function candidateDocuments(): HasMany
    {
        return $this->hasMany(CandidateDocument::class)->latest()->orderByDesc('id');
    }

    /**
     * @return HasMany<OnboardingFormSubmission, $this>
     */
    public function onboardingFormSubmissions(): HasMany
    {
        return $this->hasMany(OnboardingFormSubmission::class);
    }

    /** @return list<string> */
    public function onboardingDocumentTypes(): array
    {
        return array_values($this->required_documents ?? []);
    }

    /**
     * Latest record per required document — uploaded files and signed digital forms alike.
     * Unsigned digital-form drafts are not counted.
     *
     * @return Collection<int, CandidateDocument|OnboardingFormSubmission>
     */
    public function latestRequiredDocuments(): Collection
    {
        $requiredTypes = $this->onboardingDocumentTypes();

        $signedForms = $this->onboardingFormSubmissions
            ->where('status', '!=', OnboardingFormSubmission::STATUS_DRAFT)
            ->whereIn('document_type', $requiredTypes);

        $uploads = $this->candidateDocuments
            ->whereIn('document_type', $requiredTypes)
            ->whereNotIn('document_type', $signedForms->pluck('document_type')->all());

        return collect([...$signedForms->all(), ...$uploads->all()])
            ->unique('document_type')
            ->values();
    }

    /** @return list<string> */
    public function onboardingBlockers(): array
    {
        $blockers = [];

        if ($this->stage !== ApplicationStage::Onboarding || $this->isClosed()) {
            $blockers[] = 'The application must be open and in onboarding.';
        }

        if ($this->offer_approved_by_candidate_at === null) {
            $blockers[] = 'The candidate must sign the offer.';
        }

        $requiredTypes = $this->onboardingDocumentTypes();

        if ($requiredTypes === []) {
            $blockers[] = 'Select and send the required onboarding documents.';

            return $blockers;
        }

        $verified = $this->latestRequiredDocuments()->where('status', 'verified')->pluck('document_type')->all();

        foreach (array_diff($requiredTypes, $verified) as $type) {
            $blockers[] = "Verify {$type}.";
        }

        return $blockers;
    }

    /**
     * Hiring order is Application → Interview → Assessment → Offer: the skills assessment unlocks
     * only once the latest interview is completed with a Hire / Strong Hire recommendation.
     */
    public function hasClearedInterview(): bool
    {
        $latestInterview = $this->interviews->first();

        return $latestInterview !== null
            && $latestInterview->status === 'completed'
            && in_array($latestInterview->recommendation, ['hire', 'strong_hire'], true);
    }

    public function isClosed(): bool
    {
        return in_array($this->status, [ApplicationStatus::Rejected, ApplicationStatus::Withdrawn], true);
    }

    /**
     * @return HasMany<Interview, $this>
     */
    public function interviews(): HasMany
    {
        return $this->hasMany(Interview::class)->latest('scheduled_at');
    }

    /**
     * @return HasOne<OfferLetter, $this>
     */
    public function offerLetter(): HasOne
    {
        return $this->hasOne(OfferLetter::class)->latestOfMany();
    }

    /**
     * @return BelongsTo<JobRequisition, $this>
     */
    public function jobRequisition(): BelongsTo
    {
        return $this->belongsTo(JobRequisition::class);
    }

    /**
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * @return HasMany<ApplicationEducation, $this>
     */
    public function educations(): HasMany
    {
        return $this->hasMany(ApplicationEducation::class);
    }

    /**
     * @return HasMany<ApplicationEmployment, $this>
     */
    public function employments(): HasMany
    {
        return $this->hasMany(ApplicationEmployment::class)->orderBy('sort_order');
    }

    /**
     * @return HasMany<ApplicationReference, $this>
     */
    public function references(): HasMany
    {
        return $this->hasMany(ApplicationReference::class);
    }

    /**
     * @return HasMany<EmployeeTraining, $this>
     */
    public function trainings(): HasMany
    {
        return $this->hasMany(EmployeeTraining::class)->latest();
    }

    /**
     * @return HasMany<EmployeeTimeOffRequest, $this>
     */
    public function timeOffRequests(): HasMany
    {
        return $this->hasMany(EmployeeTimeOffRequest::class)->latest();
    }

    /**
     * @return HasMany<EmployeeAttendance, $this>
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(EmployeeAttendance::class)->latest('work_date');
    }

    /**
     * @return HasMany<EmployeePerformanceReview, $this>
     */
    public function performanceReviews(): HasMany
    {
        return $this->hasMany(EmployeePerformanceReview::class)->latest('reviewed_at');
    }
}

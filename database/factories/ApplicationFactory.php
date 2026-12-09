<?php

namespace Database\Factories;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\JobRequisition;
use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Application>
 */
class ApplicationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'candidate_id' => Candidate::factory(),
            'job_requisition_id' => JobRequisition::factory(),
            'property_id' => Property::factory(),
            'company_name' => 'Applicant Tracking System',
            'position_applied_for' => 'Leasing Agent',
            'stage' => ApplicationStage::Application,
            'status' => ApplicationStatus::New,
            'source_portal' => 'career_site',
            'external_application_id' => null,
            'how_heard_about_company' => 'Company Website',
            'salary_expectations' => '$24.00/hour',
            'legally_authorized_us' => true,
            'requires_visa_sponsorship' => false,
            'acknowledgment_accepted' => true,
            'applicant_signature' => fake()->name(),
            'signed_at' => now(),
        ];
    }
}

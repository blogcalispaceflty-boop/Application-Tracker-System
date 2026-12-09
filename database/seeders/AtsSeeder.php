<?php

namespace Database\Seeders;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\JobRequisition;
use App\Models\PortalIntegration;
use App\Models\Property;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class AtsSeeder extends Seeder
{
    /**
     * Seed Excel Residential properties, open requisitions, and external portal integrations.
     */
    public function run(): void
    {
        $palmTerrace = Property::query()->firstOrCreate(
            ['code' => 'EXL-PT'],
            [
                'name' => 'Palm Terrace',
                'address' => '1200 Palm Terrace Blvd',
                'city' => 'Long Beach',
                'state' => 'CA',
                'zip_code' => '90802',
                'is_active' => true,
            ],
        );

        $crestMission = Property::query()->firstOrCreate(
            ['code' => 'EXL-CM'],
            [
                'name' => 'Crest & Mission',
                'address' => '450 Mission Ave',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'zip_code' => '90012',
                'is_active' => true,
            ],
        );

        $alamedaGateway = Property::query()->firstOrCreate(
            ['code' => 'EXL-AG'],
            [
                'name' => 'Alameda Terrace & Gateway',
                'address' => '810 Alameda St',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'zip_code' => '90021',
                'is_active' => true,
            ],
        );

        $phoenixProperty = Property::query()->firstOrCreate(
            ['code' => 'EXL-PHX'],
            [
                'name' => 'Excel Phoenix Residences',
                'address' => '2100 N Central Ave',
                'city' => 'Phoenix',
                'state' => 'AZ',
                'zip_code' => '85004',
                'is_active' => true,
            ],
        );

        $requisitions = [
            [
                'code' => 'REQ-2027-001',
                'property_id' => $palmTerrace->id,
                'title' => 'Leasing Agent',
                'department' => 'Leasing Operations',
                'employment_type' => 'Full-time',
                'compensation_range' => '$22.00 - $26.00/hour',
                'requires_driving' => true,
                'description' => 'Manage residential leasing inquiries, property tours, Yardi Voyager entries, and Fair Housing compliant move-ins.',
            ],
            [
                'code' => 'REQ-2027-002',
                'property_id' => $crestMission->id,
                'title' => 'Property Manager',
                'department' => 'Operations',
                'employment_type' => 'Full-time',
                'compensation_range' => '$72,000 - $85,000/year',
                'requires_driving' => true,
                'description' => 'Oversee day-to-day residential property operations, occupancy goals, resident relations, and compliance.',
            ],
            [
                'code' => 'REQ-2027-003',
                'property_id' => $alamedaGateway->id,
                'title' => 'PM Intern - Floater',
                'department' => 'Operations',
                'employment_type' => 'Full-time',
                'compensation_range' => '$20.00 - $23.00/hour',
                'requires_driving' => true,
                'description' => 'Support multiple Excel Residential communities across Los Angeles with leasing, renewals, and resident coordination.',
            ],
            [
                'code' => 'REQ-2027-004',
                'property_id' => $phoenixProperty->id,
                'title' => 'Leasing Agent',
                'department' => 'Leasing Operations',
                'employment_type' => 'Full-time',
                'compensation_range' => '$21.00 - $25.00/hour',
                'requires_driving' => false,
                'description' => 'Drive occupancy, conduct tours, and deliver exceptional resident customer service in Phoenix, AZ.',
            ],
        ];

        foreach ($requisitions as $requisition) {
            JobRequisition::query()->firstOrCreate(
                ['code' => $requisition['code']],
                $requisition,
            );
        }

        $portals = [
            ['slug' => 'indeed', 'name' => 'Indeed Apply', 'driver' => 'indeed'],
            ['slug' => 'linkedin', 'name' => 'LinkedIn Apply Connect', 'driver' => 'linkedin'],
            ['slug' => 'ziprecruiter', 'name' => 'ZipRecruiter', 'driver' => 'generic'],
            ['slug' => 'career_site', 'name' => 'Company Career Site', 'driver' => 'generic'],
        ];

        foreach ($portals as $portal) {
            PortalIntegration::query()->firstOrCreate(
                ['slug' => $portal['slug']],
                [
                    'name' => $portal['name'],
                    'driver' => $portal['driver'],
                    'webhook_secret' => 'excel-ats-dev-secret-'.$portal['slug'],
                    'is_active' => true,
                ],
            );
        }

        $reqLeasingPalm = JobRequisition::query()->where('code', 'REQ-2027-001')->first();
        $reqManagerCrest = JobRequisition::query()->where('code', 'REQ-2027-002')->first();
        $reqInternAlameda = JobRequisition::query()->where('code', 'REQ-2027-003')->first();
        $reqLeasingPhoenix = JobRequisition::query()->where('code', 'REQ-2027-004')->first();

        $sampleApplications = [
            [
                'first_name' => 'Jordan',
                'last_name' => 'Martinez',
                'email' => 'jordan.martinez@email.com',
                'phone' => '(562) 555-7842',
                'city' => 'Long Beach',
                'state' => 'CA',
                'skills' => ['Yardi Experience', 'Leasing & Marketing', 'Bilingual (Spanish)'],
                'requisition' => $reqLeasingPalm,
                'property' => $palmTerrace,
                'position' => 'Leasing Agent',
                'stage' => ApplicationStage::Offer,
                'status' => ApplicationStatus::InProgress,
                'source' => 'linkedin',
                'salary' => '$24.00/hour',
                'next_action' => 'Pending Candidate Signature',
                'next_action_date' => '2027-01-08',
            ],
            [
                'first_name' => 'Claudia',
                'last_name' => 'Sainz',
                'email' => 'claudia.sainz@email.com',
                'phone' => '(310) 555-0198',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'skills' => ['Property Management', 'Yardi Voyager', 'Fair Housing Certified'],
                'requisition' => $reqManagerCrest,
                'property' => $crestMission,
                'position' => 'Property Manager',
                'stage' => ApplicationStage::Onboarding,
                'status' => ApplicationStatus::InProgress,
                'source' => 'indeed',
                'salary' => '$82,000/year',
                'next_action' => 'Docs Due 12/03',
                'next_action_date' => '2026-12-03',
            ],
            [
                'first_name' => 'Angela',
                'last_name' => 'Bennett',
                'email' => 'angela.b@email.com',
                'phone' => '(562) 555-0048',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'skills' => ['Leasing & Marketing', 'Resident Relations'],
                'requisition' => $reqInternAlameda,
                'property' => $alamedaGateway,
                'position' => 'PM Intern - Floater',
                'stage' => ApplicationStage::Offer,
                'status' => ApplicationStatus::OfferAccepted,
                'source' => 'career_site',
                'salary' => '$22.00/hour',
                'next_action' => 'Start 12/09',
                'next_action_date' => '2026-12-09',
            ],
            [
                'first_name' => 'Kiyana',
                'last_name' => 'Howard',
                'email' => 'kiyana.h@email.com',
                'phone' => '(310) 555-0662',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'skills' => ['Property Management', 'Yardi Experience'],
                'requisition' => $reqManagerCrest,
                'property' => $alamedaGateway,
                'position' => 'Property Manager',
                'stage' => ApplicationStage::Interview,
                'status' => ApplicationStatus::InProgress,
                'source' => 'indeed',
                'salary' => '$80,000/year',
                'next_action' => 'Interview 12/02',
                'next_action_date' => '2026-12-02',
            ],
            [
                'first_name' => 'Sarah',
                'last_name' => 'Lazear',
                'email' => 'sarah.l@email.com',
                'phone' => '(323) 555-0194',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'skills' => ['Fair Housing Certified', 'Property Management'],
                'requisition' => $reqManagerCrest,
                'property' => $palmTerrace,
                'position' => 'Property Manager',
                'stage' => ApplicationStage::Assessment,
                'status' => ApplicationStatus::Completed,
                'source' => 'linkedin',
                'salary' => '$78,000/year',
                'next_action' => 'Review Results',
                'next_action_date' => '2026-12-05',
            ],
            [
                'first_name' => 'Crystal',
                'last_name' => 'Vazquez',
                'email' => 'crystal.v@email.com',
                'phone' => '(602) 555-0411',
                'city' => 'Phoenix',
                'state' => 'AZ',
                'skills' => ['Leasing & Marketing', 'Bilingual (Spanish)'],
                'requisition' => $reqLeasingPhoenix,
                'property' => $phoenixProperty,
                'position' => 'Leasing Agent',
                'stage' => ApplicationStage::Application,
                'status' => ApplicationStatus::New,
                'source' => 'ziprecruiter',
                'salary' => '$23.00/hour',
                'next_action' => 'Screen by 12/01',
                'next_action_date' => '2026-12-01',
            ],
        ];

        foreach ($sampleApplications as $sample) {
            $candidate = Candidate::query()->firstOrCreate(
                ['email' => $sample['email']],
                [
                    'ulid' => (string) Str::ulid(),
                    'first_name' => $sample['first_name'],
                    'last_name' => $sample['last_name'],
                    'phone' => $sample['phone'],
                    'city' => $sample['city'],
                    'state' => $sample['state'],
                    'skill_tags' => $sample['skills'],
                ],
            );

            Application::query()->firstOrCreate(
                [
                    'candidate_id' => $candidate->id,
                    'position_applied_for' => $sample['position'],
                ],
                [
                    'ulid' => (string) Str::ulid(),
                    'job_requisition_id' => $sample['requisition']?->id,
                    'property_id' => $sample['property']->id,
                    'company_name' => 'Applicant Tracking System',
                    'stage' => $sample['stage'],
                    'status' => $sample['status'],
                    'source_portal' => $sample['source'],
                    'salary_expectations' => $sample['salary'],
                    'next_action' => $sample['next_action'],
                    'next_action_date' => $sample['next_action_date'],
                    'legally_authorized_us' => true,
                    'requires_visa_sponsorship' => false,
                    'acknowledgment_accepted' => true,
                    'applicant_signature' => $sample['first_name'].' '.$sample['last_name'],
                    'signed_at' => now()->subDays(3),
                ],
            );
        }
    }
}

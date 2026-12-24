<?php

use App\Events\ApplicationReceived;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\JobRequisition;
use App\Models\Property;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;

test('public employment application form renders with open requisitions', function (): void {
    $property = Property::factory()->create(['name' => 'Palm Terrace', 'city' => 'Long Beach', 'state' => 'CA']);
    $requisition = JobRequisition::factory()->create([
        'property_id' => $property->id,
        'code' => 'REQ-2027-001',
        'title' => 'Leasing Agent',
        'status' => 'open',
    ]);

    $response = $this->get('/screening-form?requisition=REQ-2027-001&source=indeed');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('apply/employment-application')
        ->where('sourcePortal', 'indeed')
        ->where('selectedRequisition.id', $requisition->id)
        ->has('requisitions', 1)
    );
});

test('applicant can submit complete digitized employment application with encrypted pii and resume', function (): void {
    Event::fake([ApplicationReceived::class]);
    Storage::fake('local');

    $property = Property::factory()->create(['name' => 'Palm Terrace']);
    $requisition = JobRequisition::factory()->create([
        'property_id' => $property->id,
        'title' => 'Leasing Agent',
    ]);

    $payload = [
        'job_requisition_id' => $requisition->id,
        'position_applied_for' => 'Leasing Agent',
        'source_portal' => 'career_site',
        'how_heard_about_company' => 'LinkedIn',
        'salary_expectations' => '$24.00/hour',
        'first_name' => 'Jordan',
        'middle_name' => 'A',
        'last_name' => 'Martinez',
        'street_address' => '123 Ocean Blvd',
        'city' => 'Long Beach',
        'state' => 'CA',
        'zip_code' => '90802',
        'phone' => '(562) 555-7842',
        'email' => 'jordan.martinez@example.com',
        'is_under_18' => false,
        'has_schedule_restrictions' => false,
        'available_out_of_town' => true,
        'willing_to_work_overtime' => true,
        'available_start_date' => '2027-01-08',
        'worked_for_company_before' => false,
        'legally_authorized_us' => true,
        'requires_visa_sponsorship' => false,
        'has_valid_drivers_license' => true,
        'drivers_license_state' => 'CA',
        'drivers_license_number' => 'D9988776',
        'has_traffic_violations' => false,
        'has_reliable_vehicle' => true,
        'has_california_insurance' => true,
        'other_remarks' => 'Experienced in Yardi Voyager and Fair Housing compliance.',
        'skill_tags' => ['Yardi Voyager', 'Bilingual (Spanish)'],
        'educations' => [
            [
                'level' => 'college_university',
                'institution_name_location' => 'CSU Long Beach, CA',
                'graduated' => true,
                'degree_type' => 'B.S.',
                'major' => 'Business Administration',
                'gpa' => '3.7',
            ],
        ],
        'employments' => [
            [
                'company_name' => 'Pacific Coast Properties',
                'telephone' => '(562) 555-0100',
                'address' => '400 Pine Ave, Long Beach, CA',
                'supervisor_name' => 'Maria Lopez',
                'may_contact' => true,
                'employed_from' => '01/2023',
                'employed_to' => 'Present',
                'last_job_title' => 'Leasing Consultant',
                'key_accomplishments' => 'Maintained 98% occupancy.',
                'reason_for_leaving' => 'Career growth',
            ],
        ],
        'ever_discharged_or_resigned' => false,
        'disciplinary_action_last_12_months' => false,
        'performance_eval_last_12_months' => true,
        'performance_eval_score_details' => '4.8 / 5.0',
        'has_non_compete_agreement' => false,
        'references' => [
            [
                'name' => 'Maria Lopez',
                'address' => 'Long Beach, CA',
                'phone' => '(562) 555-0101',
                'relationship' => 'Former Manager',
            ],
        ],
        'california_waive_public_records' => true,
        'acknowledgment_accepted' => true,
        'applicant_signature' => 'Jordan A Martinez',
        'applicant_signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'resume' => UploadedFile::fake()->create('jordan-martinez-resume.pdf', 120, 'application/pdf'),
    ];

    $response = $this->post('/screening-form', $payload);

    $response->assertRedirect(route('apply.create'));
    $response->assertSessionHas('submitted_application_ulid');

    $application = Application::query()->with(['candidate', 'educations', 'employments', 'references'])->firstOrFail();

    expect($application->candidate->email)->toBe('jordan.martinez@example.com');
    expect($application->property_id)->toBe($property->id);
    expect($application->educations)->toHaveCount(1);
    expect($application->employments)->toHaveCount(1);
    expect($application->references)->toHaveCount(1);
    expect($application->acknowledgment_hash)->not->toBeNull();
    expect($application->drivers_license_number)->toBe('D9988776');

    // Confirm driver's license number is encrypted in raw database storage
    $rawLicense = DB::table('applications')->where('id', $application->id)->value('drivers_license_number');
    expect($rawLicense)->not->toBe('D9988776');

    // Confirm private resume stored and audit log created
    Storage::disk('local')->assertExists((string) $application->resume_path);
    expect(AuditLog::query()->where('action', 'application.ingested')->where('auditable_id', $application->id)->exists())->toBeTrue();

    Event::assertDispatched(ApplicationReceived::class);
});

test('employment application rejects submission when no open requisition is selected', function (): void {
    $response = $this->post('/screening-form', [
        'position_applied_for' => 'Leasing Agent',
        'first_name' => 'Jordan',
        'last_name' => 'Martinez',
        'street_address' => '123 Ocean Blvd',
        'city' => 'Long Beach',
        'state' => 'CA',
        'zip_code' => '90802',
        'phone' => '(562) 555-7842',
        'email' => 'jordan@example.com',
        'legally_authorized_us' => true,
        'requires_visa_sponsorship' => false,
        'acknowledgment_accepted' => true,
        'applicant_signature' => 'Jordan Martinez',
        'applicant_signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    ]);

    $response->assertSessionHasErrors(['job_requisition_id']);
    expect(Application::query()->count())->toBe(0);
});

test('employment application rejects submission without acknowledgment acceptance', function (): void {
    $requisition = JobRequisition::factory()->create(['status' => 'open']);

    $response = $this->post('/screening-form', [
        'job_requisition_id' => $requisition->id,
        'position_applied_for' => 'Leasing Agent',
        'first_name' => 'Jordan',
        'last_name' => 'Martinez',
        'street_address' => '123 Ocean Blvd',
        'city' => 'Long Beach',
        'state' => 'CA',
        'zip_code' => '90802',
        'phone' => '(562) 555-7842',
        'email' => 'jordan@example.com',
        'legally_authorized_us' => true,
        'requires_visa_sponsorship' => false,
        'acknowledgment_accepted' => false,
        'applicant_signature' => 'Jordan Martinez',
        'applicant_signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    ]);

    $response->assertSessionHasErrors(['acknowledgment_accepted']);
    expect(Application::query()->count())->toBe(0);
});

test('applications for non-driving roles discard unused driving details', function (): void {
    $opening = JobRequisition::factory()->create(['requires_driving' => false]);

    $this->post(route('apply.store'), [
        'job_requisition_id' => $opening->id,
        'position_applied_for' => $opening->title,
        'first_name' => 'Casey',
        'last_name' => 'Applicant',
        'street_address' => '100 Example Avenue',
        'city' => 'Example City',
        'state' => 'CA',
        'zip_code' => '90001',
        'phone' => '555-010-0200',
        'email' => 'casey@example.com',
        'legally_authorized_us' => true,
        'requires_visa_sponsorship' => false,
        'acknowledgment_accepted' => true,
        'applicant_signature' => 'Casey Applicant',
        'applicant_signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'has_valid_drivers_license' => true,
        'drivers_license_number' => 'TEST-LICENSE',
        'drivers_license_state' => 'CA',
        'other_remarks' => 'Available for weekday shifts.',
    ])->assertSessionHasNoErrors();

    $application = $opening->applications()->sole();

    expect($application->drivers_license_number)->toBeNull();
    expect($application->has_valid_drivers_license)->toBeNull();
    expect($application->other_remarks)->toBe('Available for weekday shifts.');
});

<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Interview;
use App\Models\JobRequisition;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

const DRAWN_SIGNATURE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/**
 * @return array<string, mixed>
 */
function drawnSignatureApplicationPayload(JobRequisition $requisition): array
{
    return [
        'job_requisition_id' => $requisition->id,
        'position_applied_for' => $requisition->title,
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
        'salary_expectations' => '24.50/hour',
    ];
}

test('employment application requires a hand-drawn signature', function (): void {
    $requisition = JobRequisition::factory()->create(['status' => 'open', 'requires_driving' => false]);

    $this->post(route('apply.store'), drawnSignatureApplicationPayload($requisition))
        ->assertSessionHasErrors(['applicant_signature_data']);

    $this->post(route('apply.store'), drawnSignatureApplicationPayload($requisition) + ['applicant_signature_data' => 'Casey Applicant'])
        ->assertSessionHasErrors(['applicant_signature_data']);

    expect(Application::query()->count())->toBe(0);
});

test('drawn application signature is stored and pay gets a dollar sign', function (): void {
    $requisition = JobRequisition::factory()->create(['status' => 'open', 'requires_driving' => false]);

    $this->post(route('apply.store'), drawnSignatureApplicationPayload($requisition) + ['applicant_signature_data' => DRAWN_SIGNATURE_PNG])
        ->assertSessionHasNoErrors();

    $application = Application::query()->sole();
    expect($application->applicant_signature_data)->toBe(DRAWN_SIGNATURE_PNG)
        ->and($application->salary_expectations)->toBe('$24.50/hour')
        ->and($application->getRawOriginal('salary_expectations'))->toBe('$24.50/hour')
        ->and($application->signed_at)->not->toBeNull();
});

test('offer can only be signed with a drawn signature and keeps the hr signature', function (): void {
    Storage::fake((string) config('ats.documents.disk', 'local'));
    $candidate = User::factory()->create(['role' => 'candidate']);
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Offer,
        'status' => ApplicationStatus::InProgress,
    ]);

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), [
            'company_name' => 'Property Services',
            'position_title' => 'Leasing Agent',
            'employment_type' => 'Full-time',
            'compensation' => '28.50/hour',
            'pay_frequency' => 'Hourly',
            'letter_body' => 'We are pleased to offer you this position.',
            'hr_signer_name' => 'Emma Thomas',
            'hr_signature_data' => DRAWN_SIGNATURE_PNG,
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertSessionHasNoErrors();

    $offer = $application->refresh()->offerLetter;
    expect($offer->compensation)->toBe('$28.50/hour')
        ->and($offer->hr_signature_data)->toBe(DRAWN_SIGNATURE_PNG);

    $this->actingAs($candidate)
        ->post(route('portal.offer.approve'), ['offer_signature' => 'Candidate Name'])
        ->assertSessionHasErrors(['signature_data']);

    expect($application->refresh()->offer_approved_by_candidate_at)->toBeNull();

    $this->actingAs($candidate)
        ->post(route('portal.offer.approve'), ['offer_signature' => 'Candidate Name', 'signature_data' => DRAWN_SIGNATURE_PNG])
        ->assertRedirect(route('portal.dashboard'));

    $offer->refresh();
    expect($offer->signature_type)->toBe('drawn')
        ->and($offer->signature_data)->toBe(DRAWN_SIGNATURE_PNG);

    $this->actingAs($recruiter)
        ->get(route('portal.offers.document', $offer->ulid))
        ->assertOk()
        ->assertSee('$28.50/hour', false)
        ->assertSee('alt="Employer Signature"', false);
});

test('sending an offer is blocked before the assessment stage is cleared', function (): void {
    Storage::fake((string) config('ats.documents.disk', 'local'));
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->create([
        'stage' => ApplicationStage::Assessment,
        'status' => ApplicationStatus::InProgress,
    ]);

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), [
            'company_name' => 'Property Services',
            'position_title' => 'Leasing Agent',
            'employment_type' => 'Full-time',
            'compensation' => '28.50/hour',
            'pay_frequency' => 'Hourly',
            'letter_body' => 'Offer body.',
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertSessionHasErrors(['offer']);

    expect($application->refresh()->offerLetter)->toBeNull();
});

test('sending a new offer requires a company logo and editing preserves an existing logo', function (): void {
    Storage::fake((string) config('ats.documents.disk', 'local'));
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->create([
        'stage' => ApplicationStage::Offer,
        'status' => ApplicationStatus::InProgress,
    ]);

    $payload = [
        'company_name' => 'Property Services',
        'position_title' => 'Leasing Agent',
        'employment_type' => 'Full-time',
        'compensation' => '25/hour',
        'pay_frequency' => 'Hourly',
        'letter_body' => 'We are pleased to offer you this position.',
    ];

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), $payload)
        ->assertSessionHasErrors(['company_logo']);

    expect($application->refresh()->offerLetter)->toBeNull();

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), $payload + [
            'company_logo' => UploadedFile::fake()->image('company-logo.png', 200, 80),
        ])
        ->assertSessionHasNoErrors();

    $logoPath = $application->refresh()->offerLetter?->company_logo_path;
    expect($logoPath)->not->toBeNull();

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), array_replace($payload, [
            'compensation' => '27/hour',
        ]))
        ->assertSessionHasNoErrors();

    expect($application->refresh()->offerLetter?->company_logo_path)->toBe($logoPath)
        ->and($application->offerLetter?->compensation)->toBe('$27/hour');
});

test('rejecting an interview updates application status and blocks sending an offer', function (): void {
    Storage::fake((string) config('ats.documents.disk', 'local'));
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->create([
        'stage' => ApplicationStage::Interview,
        'status' => ApplicationStatus::InProgress,
        'next_action' => 'Conduct interview',
        'next_action_date' => now()->addDay(),
    ]);
    $interview = Interview::query()->create([
        'application_id' => $application->id,
        'interview_type' => 'video',
        'scheduled_at' => now()->addDay(),
        'location_or_link' => 'https://meet.example.com/test',
        'interviewer_name' => 'Alex Rivera',
        'status' => 'scheduled',
    ]);

    $this->actingAs($recruiter)
        ->patch("/interviews/{$interview->ulid}/evaluate", [
            'rating' => 2,
            'recommendation' => 'reject',
            'hr_notes' => 'Not a fit.',
            'decision' => 'reject',
        ])
        ->assertSessionHasNoErrors();

    $application->refresh();
    expect($application->status)->toBe(ApplicationStatus::Rejected)
        ->and($application->next_action)->toBe('Rejected at interview')
        ->and($application->next_action_date)->toBeNull();

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), [
            'company_name' => 'Property Services',
            'position_title' => 'Leasing Agent',
            'employment_type' => 'Full-time',
            'compensation' => '25/hour',
            'pay_frequency' => 'Hourly',
            'letter_body' => 'Offer body.',
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertSessionHasErrors(['offer']);

    expect($application->refresh()->offerLetter)->toBeNull();
});

test('changing a rejected interview evaluation to hire reopens the application and notifies the candidate', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Interview,
        'status' => ApplicationStatus::Rejected,
        'next_action' => 'Rejected at interview',
    ]);
    $interview = Interview::query()->create([
        'application_id' => $application->id,
        'interview_type' => 'video',
        'scheduled_at' => now()->subDay(),
        'location_or_link' => 'https://meet.example.com/test',
        'interviewer_name' => 'Alex Rivera',
        'status' => 'completed',
        'rating' => 2,
        'recommendation' => 'reject',
        'evaluated_at' => now()->subHour(),
    ]);

    $this->actingAs($recruiter)
        ->patch("/interviews/{$interview->ulid}/evaluate", [
            'rating' => 4,
            'recommendation' => 'hire',
            'hr_notes' => 'Reconsidered after follow-up.',
            'decision' => 'save_only',
        ])
        ->assertSessionHasNoErrors();

    $application->refresh();
    expect($application->status)->toBe(ApplicationStatus::InProgress)
        ->and($application->next_action)->toBe('Review interview & prepare offer');

    $this->assertDatabaseHas('portal_notifications', [
        'application_id' => $application->id,
        'title' => 'Application Status Updated',
    ]);
});

test('re-uploading a candidate document of the same type replaces the old file without increasing the count', function (): void {
    $disk = (string) config('ats.documents.disk', 'local');
    Storage::fake($disk);

    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Onboarding,
        'status' => ApplicationStatus::OfferAccepted,
        'offer_approved_by_candidate_at' => now(),
    ]);

    $this->actingAs($candidate)
        ->post(route('portal.documents.upload'), [
            'document_type' => 'Government Photo ID',
            'document' => UploadedFile::fake()->create('id-v1.pdf', 100, 'application/pdf'),
        ])
        ->assertRedirect(route('portal.dashboard'));

    $first = $application->candidateDocuments()->firstOrFail();
    $firstPath = $first->path;
    $first->update(['status' => 'rejected']);
    Storage::disk($disk)->assertExists($firstPath);

    $this->actingAs($candidate)
        ->post(route('portal.documents.upload'), [
            'document_type' => 'Government Photo ID',
            'document' => UploadedFile::fake()->create('id-v2.pdf', 120, 'application/pdf'),
        ])
        ->assertRedirect(route('portal.dashboard'));

    $docs = $application->candidateDocuments()->get();
    expect($docs)->toHaveCount(1)
        ->and($docs->first()->original_name)->toBe('id-v2.pdf')
        ->and($docs->first()->status)->toBe('submitted');

    Storage::disk($disk)->assertMissing($firstPath);
    Storage::disk($disk)->assertExists($docs->first()->path);

    $this->actingAs($candidate)
        ->post(route('portal.documents.upload'), [
            'document_type' => 'W-4 Form',
            'document' => UploadedFile::fake()->create('w4.pdf', 80, 'application/pdf'),
        ])
        ->assertRedirect(route('portal.dashboard'));

    expect($application->candidateDocuments()->count())->toBe(2);
});

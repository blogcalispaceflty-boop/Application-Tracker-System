<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\JobRequisition;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('recruiters can page through applications for one opening and filter by status', function (): void {
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $opening = JobRequisition::factory()->create();
    $oldest = Application::factory()->for($opening)->create(['created_at' => now()->subDay()]);
    Application::factory()->count(25)->for($opening)->create();
    $withdrawn = Application::factory()->for($opening)->create(['status' => ApplicationStatus::Withdrawn]);
    Application::factory()->create(['position_applied_for' => $oldest->position_applied_for]);

    $this->actingAs($recruiter)
        ->get(route('dashboard', ['requisition_id' => $opening->id, 'status' => 'new', 'page' => 2]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pagination.total', 26)
            ->where('pagination.from', 26)
            ->where('pagination.next', null)
            ->has('pipeline', 1)
            ->where('pipeline.0.ulid', $oldest->ulid));

    $this->get(route('dashboard', ['requisition_id' => $opening->id, 'status' => 'withdrawn']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('pipeline', 1)
            ->where('pipeline.0.ulid', $withdrawn->ulid));
});

test('staff can retrieve an application resume from private storage', function (): void {
    Storage::fake('local')->put('resumes/candidate.pdf', 'Resume content');
    $application = Application::factory()->create([
        'resume_disk' => 'local',
        'resume_path' => 'resumes/candidate.pdf',
        'resume_original_name' => 'candidate.pdf',
    ]);

    $this->actingAs(User::factory()->create())
        ->get(route('ats.applications.resume', $application->ulid))
        ->assertDownload('candidate.pdf');

    $this->actingAs(User::factory()->create(['role' => 'candidate']))
        ->get(route('ats.applications.resume', $application->ulid))
        ->assertForbidden();
});

test('candidates cannot access the staff workflow', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);

    $this->actingAs($candidate)->get(route('dashboard'))->assertForbidden();
    $this->get(route('portal.dashboard'))->assertOk();
});

test('the offer handoff requires a current official letter and preserves signed terms', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $recruiter = User::factory()->create(['role' => 'recruiter']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Offer,
        'status' => ApplicationStatus::InProgress,
    ]);
    $letter = [
        'company_name' => 'Property Services',
        'position_title' => 'Leasing Agent',
        'employment_type' => 'Full-time',
        'compensation' => '$25/hour',
        'pay_frequency' => 'Hourly',
        'letter_body' => 'We are pleased to offer you this position.',
    ];

    $this->actingAs($candidate)
        ->post(route('portal.offer.approve'), ['offer_signature' => 'Candidate Name', 'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='])
        ->assertSessionHasErrors('offer');

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), $letter + [
            'expiration_date' => today()->subDay()->toDateString(),
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($candidate)
        ->post(route('portal.offer.approve'), ['offer_signature' => 'Candidate Name', 'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='])
        ->assertSessionHasErrors(['offer' => 'This offer has expired. Contact your recruiter for an updated offer.']);

    expect($application->refresh()->stage)->toBe(ApplicationStage::Offer);
    expect($application->offer_approved_by_candidate_at)->toBeNull();

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), $letter + ['expiration_date' => today()->toDateString()])
        ->assertSessionHasNoErrors();

    $this->actingAs($candidate)
        ->post(route('portal.offer.approve'), ['offer_signature' => 'Candidate Name', 'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='])
        ->assertRedirect(route('portal.dashboard'));

    $offer = $application->refresh()->offerLetter;
    expect($application->stage)->toBe(ApplicationStage::Onboarding);
    expect($offer->status)->toBe('signed');

    $this->actingAs($recruiter)
        ->post(route('ats.offer-letter.store', $application->ulid), array_replace($letter, ['compensation' => '$15/hour']))
        ->assertSessionHasErrors('offer');

    expect($offer->refresh()->compensation)->toBe('$25/hour');
});

test('clearance uses the latest submission for each required document and activates the employee once', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Onboarding,
        'status' => ApplicationStatus::OfferAccepted,
        'offer_approved_by_candidate_at' => now(),
        'required_documents' => ['Signed Handbook'],
    ]);

    $attributes = [
        'user_id' => $candidate->id,
        'document_type' => 'Signed Handbook',
        'original_name' => 'handbook.pdf',
        'disk' => 'local',
    ];
    $application->candidateDocuments()->create($attributes + ['path' => 'old.pdf', 'status' => 'verified']);
    $replacement = $application->candidateDocuments()->create($attributes + ['path' => 'new.pdf', 'status' => 'submitted']);

    $this->actingAs(User::factory()->create())
        ->get(route('ats.onboarding'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('rows.0.required_docs', 1)
            ->where('rows.0.verified_docs', 0)
            ->where('rows.0.hr_review', 'In Review'));

    $stageUrl = route('ats.applications.stage', $application->ulid);
    $this->patch($stageUrl, ['stage' => 'active_employee'])
        ->assertSessionHasErrors(['stage' => 'Verify Signed Handbook.']);

    expect($application->refresh()->hired_at)->toBeNull();

    $this->patch(route('ats.documents.status', $replacement->ulid), ['status' => 'verified'])
        ->assertSessionHasNoErrors();
    $this->patch($stageUrl, ['stage' => 'active_employee'])->assertSessionHasNoErrors();
    $this->patch($stageUrl, ['stage' => 'active_employee'])->assertSessionHasNoErrors();

    $application->refresh();
    expect($application->stage)->toBe(ApplicationStage::ActiveEmployee);
    expect($application->status)->toBe(ApplicationStatus::Completed);
    expect($application->hired_at?->toDateString())->toBe(today()->toDateString());
    $this->assertDatabaseCount('audit_logs', 2);
});

test('rescheduling updates the same interview and its pipeline due date', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = Application::factory()->for($candidate, 'user')->create();
    $scheduleUrl = route('ats.interviews.schedule', $application->ulid);
    $appointment = [
        'interview_type' => 'in_person',
        'scheduled_at' => now()->addDay()->toDateTimeString(),
        'location_or_link' => 'Leasing office',
        'interviewer_name' => 'Taylor Morgan',
    ];

    $this->actingAs(User::factory()->create())
        ->post($scheduleUrl, $appointment)
        ->assertSessionHasNoErrors();
    $interview = $application->interviews()->firstOrFail();

    $newDate = now()->addWeek();
    $this->post($scheduleUrl, array_replace($appointment, ['scheduled_at' => $newDate->toDateTimeString()]))
        ->assertSessionHasNoErrors();

    expect($application->interviews()->count())->toBe(1);
    expect($interview->refresh()->scheduled_at->toDateTimeString())->toBe($newDate->toDateTimeString());
    expect($application->refresh()->next_action_date->toDateString())->toBe($newDate->toDateString());
    $this->assertDatabaseHas('portal_notifications', ['application_id' => $application->id, 'title' => 'In-Person Office Visit Rescheduled']);
});

test('a first offer gives an applicant without a portal account an invitation and shows the persisted offer status', function (): void {
    $application = Application::factory()->create(['stage' => ApplicationStage::Offer]);
    $this->actingAs(User::factory()->create())
        ->get(route('ats.offers'))
        ->assertInertia(fn (Assert $page) => $page->where('offers.0.offer_status', 'Ready to Compose'));

    $this->post(route('ats.offer-letter.store', $application->ulid), [
        'company_name' => 'Property Services',
        'position_title' => 'Leasing Agent',
        'employment_type' => 'Full-time',
        'compensation' => '$25/hour',
        'pay_frequency' => 'Hourly',
        'letter_body' => 'We are pleased to offer you this position.',
        'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
    ])->assertSessionHasNoErrors();

    $this->get(route('ats.offers'))
        ->assertInertia(fn (Assert $page) => $page->where('offers.0.offer_status', 'Pending Signature'));
    $token = $application->refresh()->portal_invite_token;
    expect($token)->not->toBeNull();

    auth()->logout();
    $this->post(route('portal.setup-password.store', $token), [
        'password' => 'candidate-test-password',
        'password_confirmation' => 'candidate-test-password',
    ])->assertRedirect(route('portal.dashboard'));

    $this->get(route('portal.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('application.ulid', $application->ulid)
            ->where('steps.offer_unlocked', true)
            ->where('offerLetter.status', 'sent'));
});

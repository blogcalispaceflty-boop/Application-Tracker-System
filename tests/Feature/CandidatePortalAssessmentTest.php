<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\Candidate;
use App\Models\CandidateDocument;
use App\Models\Interview;
use App\Models\OfferLetter;
use App\Models\PortalNotification;
use App\Models\Property;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can configure 30-mark assessment settings, manage MCQ bank, and import/export CSV', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->post('/assessments/settings', [
            'total_marks' => 30,
            'question_count' => 30,
            'time_limit_minutes' => 30,
            'passing_percentage' => 70,
            'hard_percentage' => 40,
            'shuffle_questions' => true,
            'shuffle_options' => true,
        ])
        ->assertRedirect();

    $settings = AssessmentSetting::current();
    expect($settings->total_marks)->toBe(30);
    expect($settings->time_limit_minutes)->toBe(30);
    expect($settings->hard_percentage)->toBe(40);

    $this->actingAs($admin)
        ->post('/assessments/questions', [
            'category' => 'Compliance',
            'difficulty' => 'hard',
            'question_text' => 'Within how many business days must Form I-9 be completed?',
            'option_a' => '1 business day',
            'option_b' => '3 business days',
            'option_c' => '7 business days',
            'option_d' => '14 business days',
            'correct_option' => 'B',
            'marks' => 1,
        ])
        ->assertRedirect();

    expect(AssessmentQuestion::query()->count())->toBe(1);

    $csvContent = implode("\n", [
        'category,difficulty,question_text,option_a,option_b,option_c,option_d,correct_option,marks',
        'Fair Housing,hard,"Which federal act prohibits housing discrimination?","ADA","FHA","OSHA","FLSA",B,1',
        'Operations,medium,"What is the first step in emergency maintenance?","Ignore","Assess safety","Bill tenant","Wait",B,1',
    ]);

    $csvFile = UploadedFile::fake()->createWithContent('questions.csv', $csvContent);

    $this->actingAs($admin)
        ->post('/assessments/questions/import', ['file' => $csvFile])
        ->assertRedirect();

    expect(AssessmentQuestion::query()->count())->toBe(3);

    $exportResponse = $this->actingAs($admin)
        ->get('/assessments/questions/export');

    $exportResponse->assertOk();
    expect($exportResponse->streamedContent())->toContain('Fair Housing');
});

test('approved candidate sets password, completes randomized timed assessment, approves offer, and unlocks document upload', function () {
    Storage::fake('local');

    $admin = User::factory()->create();
    $property = Property::query()->create([
        'code' => 'ATS-01',
        'name' => 'Central Operations Hub',
        'city' => 'Austin',
        'state' => 'TX',
        'is_active' => true,
    ]);

    $candidate = Candidate::query()->create([
        'first_name' => 'Taylor',
        'last_name' => 'Morgan',
        'email' => 'taylor.morgan@example.com',
        'phone' => '555-0199',
    ]);

    $application = Application::query()->create([
        'candidate_id' => $candidate->id,
        'property_id' => $property->id,
        'position_applied_for' => 'Property Operations Specialist',
        'stage' => ApplicationStage::Application,
        'status' => ApplicationStatus::New,
        'source_portal' => 'direct',
    ]);

    // Seed 6 MCQ questions (3 hard, 3 medium) and configure a 4-question assessment
    AssessmentSetting::current()->update([
        'total_marks' => 4,
        'question_count' => 4,
        'time_limit_minutes' => 30,
        'passing_percentage' => 75,
        'hard_percentage' => 50,
        'shuffle_questions' => true,
        'shuffle_options' => true,
    ]);

    foreach (['hard', 'hard', 'hard', 'medium', 'medium', 'medium'] as $idx => $difficulty) {
        AssessmentQuestion::query()->create([
            'category' => 'General',
            'difficulty' => $difficulty,
            'question_text' => "Sample assessment question #{$idx}",
            'option_a' => 'Option A',
            'option_b' => 'Option B',
            'option_c' => 'Option C',
            'option_d' => 'Option D',
            'correct_option' => 'B',
            'marks' => 1,
            'is_active' => true,
        ]);
    }

    // 1. Admin approves application and generates one-time invite token
    completedHireInterviewFor($application);

    $this->actingAs($admin)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertRedirect();

    $application->refresh();
    expect($application->stage)->toBe(ApplicationStage::Assessment);
    expect($application->portal_invite_token)->not->toBeNull();
    $token = (string) $application->portal_invite_token;

    // 2. Candidate visits password setup page and sets password
    $this->post('/logout');

    $this->get("/portal/setup-password/{$token}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/setup-password')
            ->where('valid', true)
            ->where('candidateEmail', 'taylor.morgan@example.com')
        );

    $this->post("/portal/setup-password/{$token}", [
        'password' => 'SecurePass123!',
        'password_confirmation' => 'SecurePass123!',
    ])->assertRedirect('/portal');

    $candidateUser = User::query()->where('email', 'taylor.morgan@example.com')->firstOrFail();
    expect($candidateUser->role)->toBe('candidate');

    // 3. Candidate opens portal dashboard: assessment unlocked, documents strictly locked
    $this->actingAs($candidateUser)
        ->get('/portal')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/dashboard')
            ->where('steps.assessment_unlocked', true)
            ->where('steps.documents_unlocked', false)
        );

    // 4. Attempting to upload a document BEFORE offer approval must return 403 Forbidden
    $this->actingAs($candidateUser)
        ->post('/portal/documents', [
            'document_type' => 'Government Photo ID',
            'document' => UploadedFile::fake()->create('id.pdf', 120, 'application/pdf'),
        ])
        ->assertForbidden();

    // 5. Candidate starts timed randomized MCQ assessment
    $startResponse = $this->actingAs($candidateUser)
        ->post('/portal/assessment/start');

    $attempt = AssessmentAttempt::query()->where('user_id', $candidateUser->id)->firstOrFail();
    $startResponse->assertRedirect("/portal/assessment/{$attempt->ulid}");
    expect($attempt->question_ids)->toHaveCount(4);

    // View exam page and ensure correct_option is never exposed to client
    $this->actingAs($candidateUser)
        ->get("/portal/assessment/{$attempt->ulid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('portal/assessment')
            ->has('questions', 4)
            ->missing('questions.0.correct_option')
        );

    // Submit all correct answers ('B')
    $answers = [];
    foreach ($attempt->question_ids as $qid) {
        $answers[(string) $qid] = 'B';
    }

    $this->actingAs($candidateUser)
        ->post("/portal/assessment/{$attempt->ulid}/submit", ['answers' => $answers])
        ->assertRedirect('/portal');

    $attempt->refresh();
    $application->refresh();
    expect($attempt->passed)->toBeTrue();
    expect($attempt->scored_marks)->toBe(4);
    expect($application->stage)->toBe(ApplicationStage::Assessment);

    // 6. HR advances candidate to Offer stage -> Candidate approves & e-signs Offer
    $this->actingAs($admin)
        ->post(route('ats.offer-letter.store', $application->ulid), [
            'company_name' => 'Property Services',
            'position_title' => $application->position_applied_for,
            'employment_type' => 'Full-time',
            'compensation' => '$25/hour',
            'pay_frequency' => 'Hourly',
            'letter_body' => 'We are pleased to offer you this position.',
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertRedirect();

    $this->actingAs($candidateUser)
        ->post('/portal/offer/approve', [
            'offer_signature' => 'Taylor Morgan',
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])
        ->assertRedirect('/portal');

    $application->refresh();
    expect($application->stage)->toBe(ApplicationStage::Onboarding);
    expect($application->offer_approved_by_candidate_at)->not->toBeNull();
    expect($application->offer_signature)->toBe('Taylor Morgan');

    // 7. Now Onboarding Document Upload is unlocked and succeeds
    $this->actingAs($candidateUser)
        ->post('/portal/documents', [
            'document_type' => 'Government Photo ID',
            'document' => UploadedFile::fake()->create('drivers-license.pdf', 120, 'application/pdf'),
        ])
        ->assertRedirect('/portal');

    expect(CandidateDocument::query()->where('application_id', $application->id)->count())->toBe(1);
});

test('candidate can update profile with avatar and anti-cheat auto-submits when violations reach limit', function () {
    Storage::fake('local');

    $property = Property::query()->create([
        'code' => 'ATS-02',
        'name' => 'Westside Plaza',
        'city' => 'Denver',
        'state' => 'CO',
        'is_active' => true,
    ]);

    $candidate = Candidate::query()->create([
        'first_name' => 'Alex',
        'last_name' => 'Rivera',
        'email' => 'alex.rivera@example.com',
        'phone' => '555-0100',
    ]);

    $user = User::factory()->create([
        'name' => 'Alex Rivera',
        'email' => 'alex.rivera@example.com',
        'role' => 'candidate',
    ]);

    $application = Application::query()->create([
        'candidate_id' => $candidate->id,
        'property_id' => $property->id,
        'user_id' => $user->id,
        'position_applied_for' => 'Property Manager',
        'stage' => ApplicationStage::Assessment,
        'status' => ApplicationStatus::InProgress,
        'source_portal' => 'direct',
    ]);

    // Update candidate/employee profile
    $this->actingAs($user)
        ->post('/portal/profile', [
            'name' => 'Alex M. Rivera',
            'phone' => '555-9999',
            'city' => 'Denver',
            'state' => 'CO',
            'emergency_contact_name' => 'Sam Rivera',
            'emergency_contact_phone' => '555-8888',
            'avatar' => UploadedFile::fake()->image('avatar.png', 200, 200),
        ])
        ->assertRedirect('/portal');

    $user->refresh();
    expect($user->name)->toBe('Alex M. Rivera');
    expect($user->phone)->toBe('555-9999');
    expect($user->avatar_path)->not->toBeNull();

    // Seed department-specific questions and configure 2-strike anti-cheat limit
    AssessmentSetting::current()->update([
        'total_marks' => 2,
        'question_count' => 2,
        'time_limit_minutes' => 30,
        'passing_percentage' => 50,
        'hard_percentage' => 50,
        'max_violations' => 2,
        'auto_submit_on_cheat' => true,
        'strict_proctoring' => true,
    ]);

    foreach (['Property Manager', 'Property Manager', 'Leasing Specialist'] as $idx => $dept) {
        AssessmentQuestion::query()->create([
            'department' => $dept,
            'category' => 'Operations',
            'difficulty' => $idx === 0 ? 'hard' : 'medium',
            'question_text' => "{$dept} question #{$idx}",
            'option_a' => 'A',
            'option_b' => 'B',
            'option_c' => 'C',
            'option_d' => 'D',
            'correct_option' => 'A',
            'marks' => 1,
            'is_active' => true,
        ]);
    }

    $this->actingAs($user)->post('/portal/assessment/start')->assertRedirect();
    $attempt = AssessmentAttempt::query()->where('user_id', $user->id)->firstOrFail();
    expect($attempt->department)->toBe('Property Manager');

    // Strike 1: screenshot attempt
    $this->actingAs($user)
        ->postJson("/portal/assessment/{$attempt->ulid}/violation", [
            'type' => 'screenshot_attempt',
            'message' => 'PrintScreen blocked',
        ])
        ->assertOk()
        ->assertJson([
            'violations_count' => 1,
            'flagged_for_cheating' => true,
            'auto_submitted' => false,
        ]);

    // Strike 2: tab switch -> reaches max_violations (2) and auto-submits & disqualifies
    $this->actingAs($user)
        ->postJson("/portal/assessment/{$attempt->ulid}/violation", [
            'type' => 'tab_switch',
            'message' => 'Switched browser tab',
        ])
        ->assertOk()
        ->assertJson([
            'violations_count' => 2,
            'flagged_for_cheating' => true,
            'auto_submitted' => true,
        ]);

    $attempt->refresh();
    expect($attempt->auto_submitted_for_cheating)->toBeTrue();
    expect($attempt->passed)->toBeFalse();
    expect($attempt->submitted_at)->not->toBeNull();
});

test('hr can schedule an interview and prepare an offer after a 5-star evaluation', function () {
    $hr = User::factory()->create(['role' => 'admin']);
    $candidateUser = User::factory()->create(['role' => 'candidate']);

    $property = Property::query()->create([
        'code' => 'ATS-09',
        'name' => 'Palm Terrace',
        'address' => '420 Palm Terrace Blvd',
        'city' => 'Los Angeles',
        'state' => 'CA',
        'is_active' => true,
    ]);

    $candidate = Candidate::query()->create([
        'first_name' => 'Jordan',
        'last_name' => 'Ellis',
        'email' => 'jordan.ellis@example.com',
        'phone' => '555-0199',
    ]);

    $application = Application::query()->create([
        'candidate_id' => $candidate->id,
        'property_id' => $property->id,
        'user_id' => $candidateUser->id,
        'position_applied_for' => 'Leasing Specialist',
        'stage' => ApplicationStage::Screening,
        'status' => ApplicationStatus::InProgress,
        'source_portal' => 'direct',
    ]);

    // 1. Before HR enables Interview, Step 2 is locked on Candidate Portal
    $this->actingAs($candidateUser)
        ->get('/portal')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('steps.interview_unlocked', false)
            ->where('latestInterview', null)
        );

    // 2. HR schedules an Online Video Interview
    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/interviews", [
            'interview_type' => 'video',
            'scheduled_at' => now()->addDays(2)->format('Y-m-d H:i:s'),
            'location_or_link' => 'https://meet.google.com/ats-test-call',
            'interviewer_name' => 'Emma Thomas',
            'instructions' => 'Please join 5 minutes early.',
        ])
        ->assertRedirect();

    $application->refresh();
    $interview = Interview::query()->where('application_id', $application->id)->firstOrFail();
    expect($application->stage)->toBe(ApplicationStage::Interview);
    expect($interview->interview_type)->toBe('video');
    expect(PortalNotification::query()->where('user_id', $candidateUser->id)->count())->toBe(1);

    // 3. Candidate Portal now unlocks Step 3 and displays the Video Interview details
    $this->actingAs($candidateUser)
        ->get('/portal')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('steps.interview_unlocked', true)
            ->where('steps.offer_unlocked', false)
            ->where('latestInterview.interview_type', 'video')
            ->where('latestInterview.interviewer_name', 'Emma Thomas')
            ->where('latestInterview.location_or_link', 'https://meet.google.com/ats-test-call')
        );

    // 4. HR evaluates the interview. Order is Application → Interview → Assessment → Offer,
    //    so without a passed assessment the candidate stays at Interview and the assessment unlocks next.
    $this->actingAs($hr)
        ->patch("/interviews/{$interview->ulid}/evaluate", [
            'rating' => 5,
            'recommendation' => 'strong_hire',
            'hr_notes' => 'Outstanding leasing experience and communication.',
            'decision' => 'offer',
        ])
        ->assertRedirect();

    $interview->refresh();
    $application->refresh();
    expect($interview->rating)->toBe(5);
    expect($interview->recommendation)->toBe('strong_hire');
    expect($interview->status)->toBe('completed');
    expect($application->stage)->toBe(ApplicationStage::Interview);
    expect($application->next_action)->toBe('Send skills assessment');
    expect($application->hasClearedInterview())->toBeTrue();
    expect(PortalNotification::query()->where('user_id', $candidateUser->id)->count())->toBe(1);
});

test('hr can compose and attach a branded offer letter with logo and pdf, and candidate can digitally sign it', function () {
    Storage::fake('local');

    $hr = User::factory()->create(['role' => 'admin']);
    $candidateUser = User::factory()->create(['role' => 'candidate']);

    $property = Property::query()->create([
        'code' => 'ATS-10',
        'name' => 'Harbor View',
        'city' => 'San Diego',
        'state' => 'CA',
        'is_active' => true,
    ]);

    $candidate = Candidate::query()->create([
        'first_name' => 'Morgan',
        'last_name' => 'Blake',
        'email' => 'morgan.blake@example.com',
        'phone' => '555-0188',
    ]);

    $application = Application::query()->create([
        'candidate_id' => $candidate->id,
        'property_id' => $property->id,
        'user_id' => $candidateUser->id,
        'position_applied_for' => 'Property Manager',
        'stage' => ApplicationStage::Interview,
        'status' => ApplicationStatus::InProgress,
        'source_portal' => 'direct',
    ]);

    // 1. HR sends branded Offer Letter with company logo and attached custom PDF
    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/offer-letter", [
            'company_name' => 'Excel Residential Services',
            'company_address' => '100 Harbor Way, San Diego, CA',
            'position_title' => 'Property Manager',
            'property_name' => 'Harbor View',
            'employment_type' => 'Full-time',
            'compensation' => '$72,000/yr',
            'pay_frequency' => 'Annual Salary',
            'start_date' => now()->addWeeks(2)->format('Y-m-d'),
            'reporting_to' => 'Regional Director',
            'benefits_summary' => 'Full health, dental, 401(k)',
            'letter_body' => 'We are pleased to offer you the position of Property Manager at Harbor View.',
            'hr_signer_name' => 'Emma Thomas',
            'hr_signer_title' => 'Director of HR',
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
            'attachment_pdf' => UploadedFile::fake()->create('official-offer.pdf', 120, 'application/pdf'),
        ])
        ->assertRedirect();

    $offer = OfferLetter::query()->where('application_id', $application->id)->firstOrFail();
    $application->refresh();

    expect($application->stage)->toBe(ApplicationStage::Offer);
    expect($offer->company_logo_path)->not->toBeNull();
    expect($offer->attachment_path)->not->toBeNull();
    expect($offer->status)->toBe('sent');

    // 2. Candidate views Offer Letter and digitally signs with drawn signature
    $this->actingAs($candidateUser)
        ->post('/portal/offer/approve', [
            'offer_signature' => 'Morgan Blake',
            'signature_type' => 'drawn',
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ])
        ->assertRedirect('/portal');

    $offer->refresh();
    $application->refresh();

    expect($offer->status)->toBe('signed');
    expect($offer->signature_type)->toBe('drawn');
    expect($offer->signature_name)->toBe('Morgan Blake');
    expect($offer->signature_hash)->not->toBeNull();
    expect($application->stage)->toBe(ApplicationStage::Onboarding);

    // 3. Both Candidate and Admin HR can open the official signed PDF document view
    $this->actingAs($candidateUser)
        ->get("/portal/offer-letters/{$offer->ulid}/document")
        ->assertOk()
        ->assertSee('Morgan Blake')
        ->assertSee('$72,000/yr')
        ->assertSee($offer->signature_hash);

    $this->actingAs($hr)
        ->get("/portal/offer-letters/{$offer->ulid}/document")
        ->assertOk()
        ->assertSee('Digitally Signed');
});

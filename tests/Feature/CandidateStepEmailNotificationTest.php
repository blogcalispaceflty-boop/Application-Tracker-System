<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Mail\AssessmentInviteMail;
use App\Mail\CandidateStepNotificationMail;
use App\Models\Application;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\Candidate;
use App\Models\User;
use App\Services\Assessments\AssessmentEngineService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

const STEP_EMAIL_SIGNATURE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test('candidate receives email notifications across assessment, interview, offer, sign, onboarding, and active employee steps', function (): void {
    Mail::fake();
    Storage::fake((string) config('ats.documents.disk', 'local'));

    $hr = User::factory()->create(['role' => 'admin']);
    $candidateUser = User::factory()->create([
        'role' => 'candidate',
        'email' => 'jordan.candidate@example.com',
        'name' => 'Jordan Candidate',
    ]);
    $candidateRecord = Candidate::factory()->create([
        'first_name' => 'Jordan',
        'last_name' => 'Candidate',
        'email' => 'jordan.candidate@example.com',
    ]);
    $application = Application::factory()->create([
        'candidate_id' => $candidateRecord->id,
        'user_id' => $candidateUser->id,
        'position_applied_for' => 'Leasing Specialist',
        'stage' => ApplicationStage::Application,
        'status' => ApplicationStatus::New,
        'required_documents' => ['Government Photo ID'],
    ]);

    // 1. Assessment invitation sends AssessmentInviteMail only (no duplicate step email)
    completedHireInterviewFor($application);

    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertSessionHasNoErrors();

    Mail::assertSent(AssessmentInviteMail::class, 1);
    Mail::assertNotSent(CandidateStepNotificationMail::class);

    // 2. Completing assessment sends result email
    AssessmentSetting::current()->update([
        'question_count' => 1,
        'total_marks' => 2,
        'passing_percentage' => 50,
    ]);
    $question = AssessmentQuestion::query()->create([
        'department' => 'Leasing',
        'category' => 'General',
        'question_text' => 'Sample question?',
        'option_a' => 'Yes',
        'option_b' => 'No',
        'option_c' => 'Maybe',
        'option_d' => 'N/A',
        'correct_option' => 'A',
        'marks' => 2,
        'difficulty' => 'easy',
        'is_active' => true,
    ]);
    $engine = app(AssessmentEngineService::class);
    $attempt = $engine->startOrResumeAttempt($application->refresh(), $candidateUser);
    $engine->submitAttempt($attempt, [$question->id => 'A']);

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && str_contains($mail->headline, 'Assessment Passed');
    });

    // 3. Scheduling interview sends interview email
    $this->actingAs($hr)
        ->post(route('ats.interviews.schedule', $application->ulid), [
            'interview_type' => 'video',
            'scheduled_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
            'location_or_link' => 'https://meet.example.com/jordan',
            'interviewer_name' => 'Sam Manager',
        ])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && str_contains($mail->headline, 'Scheduled')
            && ($mail->details['Interviewer'] ?? null) === 'Sam Manager';
    });

    // 4. Sending offer letter sends offer email
    $this->actingAs($hr)
        ->post(route('ats.offer-letter.store', $application->ulid), [
            'company_name' => 'Excel Residential Services',
            'position_title' => 'Leasing Specialist',
            'employment_type' => 'Full-time',
            'compensation' => '26/hour',
            'pay_frequency' => 'Hourly',
            'letter_body' => 'We are pleased to offer you this role.',
            'company_logo' => UploadedFile::fake()->image('logo.png', 200, 80),
        ])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && $mail->headline === 'Official Offer Letter Ready to Sign'
            && $mail->actionLabel === 'Log In & Sign Offer Letter'
            && str_contains($mail->body, 'log in')
            && str_contains($mail->actionUrl, 'step=4')
            && ($mail->details['Portal Login Email'] ?? null) === 'jordan.candidate@example.com'
            && ($mail->details['Compensation'] ?? null) === '$26/hour';
    });

    // 5. Candidate signing offer sends offer signed / onboarding unlocked email
    $this->actingAs($candidateUser)
        ->post(route('portal.offer.approve'), [
            'offer_signature' => 'Jordan Candidate',
            'signature_data' => STEP_EMAIL_SIGNATURE_PNG,
        ])
        ->assertRedirect(route('portal.dashboard'));

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && $mail->headline === 'Offer Signed — Onboarding Unlocked';
    });

    // 6. Updating onboarding checklist & approving document sends emails
    $this->actingAs($hr)
        ->patch("/applications/{$application->ulid}/required-documents", [
            'required_documents' => ['Government Photo ID', 'W-4 Form'],
        ])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && $mail->headline === 'New Required Document Added';
    });

    $idDoc = $application->candidateDocuments()->create([
        'user_id' => $candidateUser->id,
        'document_type' => 'Government Photo ID',
        'original_name' => 'id.pdf',
        'disk' => 'local',
        'path' => 'id.pdf',
        'status' => 'submitted',
    ]);
    $w4Doc = $application->candidateDocuments()->create([
        'user_id' => $candidateUser->id,
        'document_type' => 'W-4 Form',
        'original_name' => 'w4.pdf',
        'disk' => 'local',
        'path' => 'w4.pdf',
        'status' => 'submitted',
    ]);

    $this->actingAs($hr)
        ->patch(route('ats.documents.status', $idDoc->ulid), ['status' => 'verified'])
        ->assertSessionHasNoErrors();
    $this->actingAs($hr)
        ->patch(route('ats.documents.status', $w4Doc->ulid), ['status' => 'verified'])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && $mail->headline === 'Document Approved: Government Photo ID';
    });

    // 7. Activating employee sends active employee welcome email
    $this->actingAs($hr)
        ->patch(route('ats.applications.stage', $application->ulid), [
            'stage' => ApplicationStage::ActiveEmployee->value,
        ])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, function (CandidateStepNotificationMail $mail): bool {
        return $mail->hasTo('jordan.candidate@example.com')
            && $mail->headline === 'Welcome Aboard — Active Employee Status Activated';
    });
});

test('disabling email notifications in settings suppresses candidate emails while keeping portal notifications', function (): void {
    Mail::fake();

    $hr = User::factory()->create(['role' => 'admin']);
    $candidateUser = User::factory()->create([
        'role' => 'candidate',
        'email' => 'silent.candidate@example.com',
    ]);
    $candidateRecord = Candidate::factory()->create([
        'email' => 'silent.candidate@example.com',
    ]);
    $application = Application::factory()->create([
        'candidate_id' => $candidateRecord->id,
        'user_id' => $candidateUser->id,
        'position_applied_for' => 'Maintenance Tech',
        'stage' => ApplicationStage::Application,
        'status' => ApplicationStatus::New,
    ]);

    $this->actingAs($hr)
        ->patch(route('ats.permissions.email-notifications'), [
            'email_notifications_enabled' => false,
        ])
        ->assertSessionHasNoErrors();

    completedHireInterviewFor($application);

    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertSessionHas('invite_email_status', 'disabled');

    $this->actingAs($hr)
        ->post(route('ats.interviews.schedule', $application->ulid), [
            'interview_type' => 'video',
            'scheduled_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
            'location_or_link' => 'https://meet.example.com/silent',
            'interviewer_name' => 'Sam Manager',
        ])
        ->assertSessionHasNoErrors();

    Mail::assertNothingSent();
    $this->assertDatabaseHas('portal_notifications', [
        'application_id' => $application->id,
        'audience' => 'candidate',
        'title' => 'Online Video Interview Scheduled',
    ]);

    $this->actingAs($hr)
        ->patch(route('ats.permissions.email-notifications'), [
            'email_notifications_enabled' => true,
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($hr)
        ->post(route('ats.interviews.schedule', $application->ulid), [
            'interview_type' => 'video',
            'scheduled_at' => now()->addDays(3)->format('Y-m-d\TH:i'),
            'location_or_link' => 'https://meet.example.com/silent-2',
            'interviewer_name' => 'Sam Manager',
        ])
        ->assertSessionHasNoErrors();

    Mail::assertSent(CandidateStepNotificationMail::class, 1);
});

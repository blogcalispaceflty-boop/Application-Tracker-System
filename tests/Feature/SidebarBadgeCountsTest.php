<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\Interview;
use App\Models\User;

/**
 * @param  array<string, mixed>  $attributes
 */
function badgeApplication(ApplicationStage $stage, array $attributes = []): Application
{
    return Application::factory()->create([
        'stage' => $stage,
        'status' => ApplicationStatus::InProgress,
        ...$attributes,
    ]);
}

function submittedAttempt(Application $application, User $user, bool $submitted = true): void
{
    AssessmentAttempt::query()->create([
        'application_id' => $application->id,
        'user_id' => $user->id,
        'question_ids' => [],
        'started_at' => now()->subMinutes(20),
        'expires_at' => now()->addMinutes(10),
        'submitted_at' => $submitted ? now() : null,
    ]);
}

test('sidebar badges count only applications still waiting at each step', function (): void {
    $user = User::factory()->create();

    // Applications: new + screening count, rejected does not.
    badgeApplication(ApplicationStage::Application, ['status' => ApplicationStatus::New]);
    badgeApplication(ApplicationStage::Screening);
    badgeApplication(ApplicationStage::Application, ['status' => ApplicationStatus::Rejected]);

    // Assessment unlocked, candidate has not finished yet.
    $unlocked = badgeApplication(ApplicationStage::Assessment);
    submittedAttempt($unlocked, $user, submitted: false);

    // Assessment completed (failed, stays in assessment) and completed (passed, auto-advanced).
    submittedAttempt(badgeApplication(ApplicationStage::Assessment), $user);
    submittedAttempt(badgeApplication(ApplicationStage::Interview, ['status' => ApplicationStatus::Completed]), $user);

    // Interview already scheduled: no longer an assessment item.
    $interviewing = badgeApplication(ApplicationStage::Interview);
    submittedAttempt($interviewing, $user);
    Interview::query()->create([
        'application_id' => $interviewing->id,
        'interview_type' => 'video',
        'scheduled_at' => now()->addDay(),
        'location_or_link' => 'https://meet.example.test/room',
        'interviewer_name' => 'Emma Thomas',
        'status' => 'scheduled',
    ]);

    // Offer awaiting signature vs signed.
    badgeApplication(ApplicationStage::Offer);
    badgeApplication(ApplicationStage::Offer, ['offer_approved_by_candidate_at' => now()]);

    $this->actingAs($user)
        ->getJson('/notifications/live')
        ->assertOk()
        ->assertJsonPath('lifecycle.new_applications', 2)
        ->assertJsonPath('lifecycle.assessment_pending', 1)
        ->assertJsonPath('lifecycle.assessment_completed', 2)
        ->assertJsonPath('lifecycle.interview_pending', 1)
        ->assertJsonPath('lifecycle.offer_pending', 1);
});

test('new application badge clears once hr unlocks the assessment', function (): void {
    $user = User::factory()->create();
    $application = badgeApplication(ApplicationStage::Application, ['status' => ApplicationStatus::New]);

    $this->actingAs($user)
        ->getJson('/notifications/live')
        ->assertJsonPath('lifecycle.new_applications', 1)
        ->assertJsonPath('lifecycle.assessment_pending', 0);

    completedHireInterviewFor($application);

    $this->actingAs($user)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertRedirect();

    $this->actingAs($user)
        ->getJson('/notifications/live')
        ->assertJsonPath('lifecycle.new_applications', 0)
        ->assertJsonPath('lifecycle.assessment_pending', 1);
});

<?php

use App\Enums\ApplicationStage;
use App\Models\Application;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('the assessment invite stays locked until the interview is cleared with a hire recommendation', function (string $status, ?string $recommendation): void {
    $application = Application::factory()->create(['stage' => ApplicationStage::Interview]);
    $application->interviews()->create([
        'interview_type' => 'in_person',
        'scheduled_at' => now()->subDay(),
        'location_or_link' => 'Leasing Office',
        'interviewer_name' => 'Hiring Manager',
        'status' => $status,
        'recommendation' => $recommendation,
    ]);

    $this->actingAs(User::factory()->create(['role' => 'hr']))
        ->post(route('ats.applications.approve-invite', $application->ulid))
        ->assertSessionHasErrors('assessment');

    expect($application->refresh()->stage)->toBe(ApplicationStage::Interview)
        ->and($application->portal_invite_token)->toBeNull();
})->with([
    'interview only scheduled' => ['scheduled', null],
    'completed but on hold' => ['completed', 'hold'],
    'completed but rejected' => ['completed', 'reject'],
]);

test('a fresh application cannot skip the interview to unlock the assessment', function (): void {
    $application = Application::factory()->create(['stage' => ApplicationStage::Application]);

    $this->actingAs(User::factory()->create(['role' => 'hr']))
        ->post(route('ats.applications.approve-invite', $application->ulid))
        ->assertSessionHasErrors('assessment');

    expect($application->refresh()->stage)->toBe(ApplicationStage::Application);
});

test('after a hire interview the assessment unlocks and the interview page reports it as cleared', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $application = Application::factory()->create(['stage' => ApplicationStage::Interview]);

    $this->actingAs($hr)
        ->get(route('ats.interviews', $application->ulid))
        ->assertInertia(fn (Assert $page) => $page->where('selected.interview_cleared', false));

    completedHireInterviewFor($application);

    $this->actingAs($hr)
        ->get(route('ats.interviews', $application->ulid))
        ->assertInertia(fn (Assert $page) => $page->where('selected.interview_cleared', true));

    $this->actingAs($hr)
        ->post(route('ats.applications.approve-invite', $application->ulid))
        ->assertSessionHasNoErrors();

    expect($application->refresh()->stage)->toBe(ApplicationStage::Assessment)
        ->and($application->portal_invite_token)->not->toBeNull();
});

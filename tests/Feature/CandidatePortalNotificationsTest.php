<?php

use App\Enums\ApplicationStage;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\PortalNotification;
use App\Models\User;

test('candidate can mark individual and all notifications read and clear only their own', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $otherCandidate = User::factory()->create(['role' => 'candidate']);

    $application = Application::factory()->for($candidate, 'user')->create();
    $otherApplication = Application::factory()->for($otherCandidate, 'user')->create();

    PortalNotification::notifyCandidate($application, 'First', 'Message 1');
    PortalNotification::notifyCandidate($application, 'Second', 'Message 2');
    PortalNotification::notifyCandidate($otherApplication, 'Other', 'Message 3');

    $first = PortalNotification::query()->where('title', 'First')->firstOrFail();
    $second = PortalNotification::query()->where('title', 'Second')->firstOrFail();
    $other = PortalNotification::query()->where('title', 'Other')->firstOrFail();

    // Mark single read
    $this->actingAs($candidate)
        ->postJson('/portal/notifications/read', ['id' => $first->id])
        ->assertOk()
        ->assertJson(['ok' => true]);

    expect($first->refresh()->read_at)->not->toBeNull()
        ->and($second->refresh()->read_at)->toBeNull()
        ->and($other->refresh()->read_at)->toBeNull();

    // Mark all read
    $this->actingAs($candidate)
        ->postJson('/portal/notifications/read')
        ->assertOk();

    expect($second->refresh()->read_at)->not->toBeNull()
        ->and($other->refresh()->read_at)->toBeNull();

    // Clear single
    $this->actingAs($candidate)
        ->postJson('/portal/notifications/clear', ['id' => $first->id])
        ->assertOk();

    expect(PortalNotification::query()->find($first->id))->toBeNull()
        ->and(PortalNotification::query()->find($second->id))->not->toBeNull();

    // Cannot clear another candidate's notification
    $this->actingAs($candidate)
        ->postJson('/portal/notifications/clear', ['id' => $other->id])
        ->assertOk();

    expect(PortalNotification::query()->find($other->id))->not->toBeNull();

    // Clear all own notifications
    $this->actingAs($candidate)
        ->postJson('/portal/notifications/clear')
        ->assertOk();

    expect(PortalNotification::query()->find($second->id))->toBeNull()
        ->and(PortalNotification::query()->find($other->id))->not->toBeNull();
});

test('submitting an assessment keeps candidate on step 2 to view their result', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Assessment,
    ]);
    $attempt = AssessmentAttempt::query()->create([
        'application_id' => $application->id,
        'user_id' => $candidate->id,
        'question_ids' => [],
        'started_at' => now()->subMinutes(5),
        'expires_at' => now()->addMinutes(25),
    ]);

    $this->actingAs($candidate)
        ->post("/portal/assessment/{$attempt->ulid}/submit", ['answers' => []])
        ->assertRedirect('/portal')
        ->assertSessionHas('portal_step', 2);

    $this->actingAs($candidate)
        ->withSession(['portal_step' => 2])
        ->get('/portal')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('portal/dashboard')
            ->where('initialStep', 2)
        );
});

<?php

use App\Enums\ApplicationStage;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentQuestion;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('staff can edit an existing assessment question', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $question = AssessmentQuestion::query()->create([
        'department' => 'Leasing',
        'category' => 'General',
        'difficulty' => 'easy',
        'question_text' => 'Old question?',
        'option_a' => 'A1',
        'option_b' => 'B1',
        'option_c' => 'C1',
        'option_d' => 'D1',
        'correct_option' => 'A',
        'marks' => 1,
    ]);

    $this->actingAs($hr)
        ->patch("/assessments/questions/{$question->id}", [
            'department' => 'Operations',
            'category' => 'Safety',
            'difficulty' => 'hard',
            'question_text' => 'Updated question?',
            'option_a' => 'A2',
            'option_b' => 'B2',
            'option_c' => 'C2',
            'option_d' => 'D2',
            'correct_option' => 'C',
            'marks' => 3,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($question->refresh()->question_text)->toBe('Updated question?')
        ->and($question->department)->toBe('Operations')
        ->and($question->difficulty)->toBe('hard')
        ->and($question->correct_option)->toBe('C')
        ->and($question->marks)->toBe(3);
});

test('once a candidate passes, the invite link is disabled and retaking or re-inviting is blocked', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $question = AssessmentQuestion::query()->create([
        'department' => 'General',
        'category' => 'General',
        'difficulty' => 'easy',
        'question_text' => '2+2?',
        'option_a' => '3',
        'option_b' => '4',
        'option_c' => '5',
        'option_d' => '6',
        'correct_option' => 'B',
        'marks' => 1,
        'is_active' => true,
    ]);

    $application = Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Assessment,
        'portal_invite_token' => 'existing-active-token-123',
        'portal_invite_expires_at' => now()->addDays(5),
    ]);

    $attempt = AssessmentAttempt::query()->create([
        'application_id' => $application->id,
        'user_id' => $candidate->id,
        'question_ids' => [$question->id],
        'started_at' => now()->subMinutes(5),
        'expires_at' => now()->addMinutes(25),
    ]);

    $this->actingAs($candidate)
        ->post("/portal/assessment/{$attempt->ulid}/submit", [
            'answers' => [$question->id => 'B'],
        ])
        ->assertRedirect('/portal');

    $application->refresh();
    expect($attempt->refresh()->passed)->toBeTrue()
        ->and($application->portal_invite_token)->toBeNull()
        ->and($application->portal_invite_expires_at)->toBeNull();

    $this->actingAs($hr)
        ->get('/assessments')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('candidates.0.invite_url', null)
        );

    $this->actingAs($hr)
        ->get("/interviews/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selected.invite_url', null)
        );

    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertSessionHasErrors(['assessment']);

    $this->actingAs($candidate)
        ->post('/portal/assessment/start')
        ->assertRedirect('/portal')
        ->assertSessionHas('portal_step', 2)
        ->assertSessionHasErrors(['assessment']);
});

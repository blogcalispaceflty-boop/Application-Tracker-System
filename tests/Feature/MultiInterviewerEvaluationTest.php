<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\Interview;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('screening-form route renders and legacy apply route redirects', function (): void {
    $this->get('/apply')->assertRedirect('/screening-form');
    $this->get('/screening-form')->assertOk();
});

test('multiple hr admins can submit separate interview ratings and remarks and each sees their own plus previous remarks', function (): void {
    $hrOne = User::factory()->create(['role' => 'admin', 'name' => 'Alice Admin']);
    $hrTwo = User::factory()->create(['role' => 'recruiter', 'name' => 'Bob Recruiter']);

    $application = Application::factory()->create([
        'stage' => ApplicationStage::Interview,
        'status' => ApplicationStatus::InProgress,
    ]);
    $interview = Interview::query()->create([
        'application_id' => $application->id,
        'scheduled_by_user_id' => $hrOne->id,
        'interview_type' => 'video',
        'scheduled_at' => now()->addDay(),
        'location_or_link' => 'https://meet.example.com/panel',
        'interviewer_name' => 'Alice Admin',
        'status' => 'scheduled',
    ]);

    // First HR admin evaluates
    $this->actingAs($hrOne)
        ->patch("/interviews/{$interview->ulid}/evaluate", [
            'rating' => 5,
            'recommendation' => 'strong_hire',
            'hr_notes' => 'Excellent communication and leasing experience.',
            'decision' => 'save_only',
        ])
        ->assertSessionHasNoErrors();

    // Second HR admin logs in: sees Alice's remark in evaluations, and current_user_evaluation is null
    $this->actingAs($hrTwo)
        ->get("/interviews/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selected.interviews.0.evaluations_count', 1)
            ->where('selected.interviews.0.evaluations.0.evaluator_name', 'Alice Admin')
            ->where('selected.interviews.0.evaluations.0.rating', 5)
            ->where('selected.interviews.0.evaluations.0.hr_notes', 'Excellent communication and leasing experience.')
            ->where('selected.interviews.0.evaluations.0.is_current_user', false)
            ->where('selected.interviews.0.current_user_evaluation', null));

    // Second HR admin submits their own rating and remark
    $this->actingAs($hrTwo)
        ->patch("/interviews/{$interview->ulid}/evaluate", [
            'rating' => 4,
            'recommendation' => 'hire',
            'hr_notes' => 'Solid technical answers, good culture fit.',
            'decision' => 'save_only',
        ])
        ->assertSessionHasNoErrors();

    // Second HR admin now sees both evaluations, average 4.5, and their own current_user_evaluation
    $this->actingAs($hrTwo)
        ->get("/interviews/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selected.interviews.0.evaluations_count', 2)
            ->where('selected.interviews.0.average_rating', 4.5)
            ->where('selected.interviews.0.current_user_evaluation.evaluator_name', 'Bob Recruiter')
            ->where('selected.interviews.0.current_user_evaluation.rating', 4)
            ->where('selected.interviews.0.current_user_evaluation.hr_notes', 'Solid technical answers, good culture fit.'));

    // First HR admin still sees their own remark as current_user_evaluation
    $this->actingAs($hrOne)
        ->get("/interviews/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('selected.interviews.0.evaluations_count', 2)
            ->where('selected.interviews.0.current_user_evaluation.evaluator_name', 'Alice Admin')
            ->where('selected.interviews.0.current_user_evaluation.rating', 5)
            ->where('selected.interviews.0.current_user_evaluation.hr_notes', 'Excellent communication and leasing experience.'));
});


<?php

use App\Models\Application;
use App\Models\Candidate;
use App\Models\JobRequisition;
use App\Models\Property;
use App\Models\User;

test('authenticated hr user can view all five ats screens', function (): void {
    $user = User::factory()->create();
    $property = Property::factory()->create(['name' => 'Palm Terrace']);
    $requisition = JobRequisition::factory()->create(['property_id' => $property->id, 'title' => 'Leasing Agent']);
    $candidate = Candidate::factory()->create(['first_name' => 'Jordan', 'last_name' => 'Martinez']);
    $application = Application::factory()->create([
        'candidate_id' => $candidate->id,
        'job_requisition_id' => $requisition->id,
        'property_id' => $property->id,
        'position_applied_for' => 'Leasing Agent',
    ]);

    $this->actingAs($user)
        ->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('dashboard')
            ->has('pipeline', 1)
            ->has('lifecycle')
        );

    $this->actingAs($user)
        ->get('/job-openings')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('ats/job-openings')
            ->has('requisitions', 1)
        );

    $this->actingAs($user)
        ->post('/job-openings', [
            'property_id' => $property->id,
            'title' => 'Assistant Property Manager',
            'department' => 'Operations',
            'employment_type' => 'Full-time',
            'compensation_range' => '$26.00/hour',
            'requires_driving' => true,
            'publish_to_portals' => true,
        ])
        ->assertRedirect();

    expect(JobRequisition::query()->count())->toBe(2);

    $this->actingAs($user)
        ->getJson('/notifications/live')
        ->assertOk()
        ->assertJsonStructure(['items', 'checked_at']);

    $this->actingAs($user)
        ->get("/interviews/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('ats/interviews')
            ->where('selected.ulid', $application->ulid)
        );

    $this->actingAs($user)
        ->get('/onboarding')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/onboarding'));

    $this->actingAs($user)
        ->get("/onboarding/checklist/{$application->ulid}")
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/onboarding-checklist'));

    $this->actingAs($user)
        ->get('/employees')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/employees'));

    $this->actingAs($user)
        ->get('/workforce-planning')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/workforce-planning'));

    $this->actingAs($user)
        ->get('/assessments')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/assessments'));

    $this->actingAs($user)
        ->get('/offers')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/offers'));

    $this->actingAs($user)
        ->get('/hr-operations')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/hr-operations'));

    $this->actingAs($user)
        ->get('/offboarding')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/offboarding'));

    $this->actingAs($user)
        ->get('/permissions')
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('ats/settings-permissions'));

    $this->actingAs($user)
        ->patch("/applications/{$application->ulid}/stage", [
            'stage' => 'interview',
        ])
        ->assertRedirect();

    expect($application->fresh()->stage->value)->toBe('interview');
});

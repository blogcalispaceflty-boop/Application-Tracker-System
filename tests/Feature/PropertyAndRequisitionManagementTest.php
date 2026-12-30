<?php

use App\Models\Application;
use App\Models\JobRequisition;
use App\Models\Property;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('staff can view all properties with counts on the requisitions page', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $active = Property::factory()->create(['name' => 'Alpha Court', 'is_active' => true]);
    $inactive = Property::factory()->create(['name' => 'Zeta Plaza', 'is_active' => false]);
    $openReq = JobRequisition::factory()->create(['property_id' => $active->id, 'status' => 'open']);
    JobRequisition::factory()->create(['property_id' => $active->id, 'status' => 'closed']);
    Application::factory()->create(['property_id' => $active->id, 'job_requisition_id' => $openReq->id]);

    $this->actingAs($hr)
        ->get('/job-openings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ats/job-openings')
            ->has('properties', 2)
            ->where('properties.0.id', $active->id)
            ->where('properties.0.requisitions_count', 2)
            ->where('properties.0.open_requisitions_count', 1)
            ->where('properties.0.applications_count', 1)
            ->where('properties.1.id', $inactive->id)
            ->where('properties.1.is_active', false)
        );
});

test('staff can create, edit, toggle, and delete a property when empty', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);

    $this->actingAs($hr)
        ->post('/properties', [
            'name' => 'Sunset Villas',
            'address' => '500 Sunset Blvd',
            'city' => 'Los Angeles',
            'state' => 'ca',
            'zip_code' => '90028',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $property = Property::query()->where('name', 'Sunset Villas')->firstOrFail();
    expect($property->state)->toBe('CA')
        ->and($property->zip_code)->toBe('90028')
        ->and($property->is_active)->toBeTrue();

    $this->actingAs($hr)
        ->patch("/properties/{$property->id}", [
            'name' => 'Sunset Gardens',
            'address' => '502 Sunset Blvd',
            'city' => 'Santa Monica',
            'state' => 'ca',
            'zip_code' => '90401',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($property->refresh()->name)->toBe('Sunset Gardens')
        ->and($property->city)->toBe('Santa Monica');

    $this->actingAs($hr)
        ->patch("/properties/{$property->id}/toggle")
        ->assertRedirect();

    expect($property->refresh()->is_active)->toBeFalse();

    $this->actingAs($hr)
        ->delete("/properties/{$property->id}")
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(Property::query()->find($property->id))->toBeNull();
});

test('deleting a property with job openings or applications is blocked', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $withOpening = Property::factory()->create();
    JobRequisition::factory()->create(['property_id' => $withOpening->id]);

    $this->actingAs($hr)
        ->delete("/properties/{$withOpening->id}")
        ->assertSessionHasErrors(['property']);

    expect(Property::query()->find($withOpening->id))->not->toBeNull();

    $withApp = Property::factory()->create();
    Application::factory()->create(['property_id' => $withApp->id, 'job_requisition_id' => null]);

    $this->actingAs($hr)
        ->delete("/properties/{$withApp->id}")
        ->assertSessionHasErrors(['property']);

    expect(Property::query()->find($withApp->id))->not->toBeNull();
});

test('staff can edit, toggle, and delete a job opening', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $p1 = Property::factory()->create();
    $p2 = Property::factory()->create();
    $req = JobRequisition::factory()->create(['property_id' => $p1->id, 'title' => 'Leasing Agent', 'status' => 'open']);

    $this->actingAs($hr)
        ->patch("/job-openings/{$req->ulid}", [
            'property_id' => $p2->id,
            'title' => 'Senior Leasing Agent',
            'department' => 'Leasing',
            'employment_type' => 'Full-time',
            'compensation_range' => '28/hour',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($req->refresh()->title)->toBe('Senior Leasing Agent')
        ->and($req->property_id)->toBe($p2->id)
        ->and($req->compensation_range)->toBe('$28/hour');

    $this->actingAs($hr)
        ->patch("/job-openings/{$req->ulid}/toggle")
        ->assertRedirect();

    expect($req->refresh()->status)->toBe('closed');

    $this->actingAs($hr)
        ->delete("/job-openings/{$req->ulid}")
        ->assertRedirect();

    expect(JobRequisition::query()->find($req->id))->toBeNull();
});

test('staff can assign multiple properties to a job opening and both properties reflect it', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $p1 = Property::factory()->create(['name' => 'Alpha Court', 'city' => 'Los Angeles', 'state' => 'CA']);
    $p2 = Property::factory()->create(['name' => 'Sunset Villas', 'city' => 'Santa Monica', 'state' => 'CA']);
    $p3 = Property::factory()->create(['name' => 'Harbor Point', 'city' => 'Long Beach', 'state' => 'CA']);

    $this->actingAs($hr)
        ->post('/job-openings', [
            'property_ids' => [$p1->id, $p2->id],
            'title' => 'Regional Property Manager',
            'department' => 'Property Management',
            'employment_type' => 'Full-time',
            'compensation_range' => '85000/year',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $req = JobRequisition::query()->where('title', 'Regional Property Manager')->firstOrFail();
    expect($req->property_id)->toBe($p1->id)
        ->and($req->properties()->pluck('properties.id')->all())->toEqualCanonicalizing([$p1->id, $p2->id]);

    // Both properties show the open requisition count on /job-openings
    $this->actingAs($hr)
        ->get('/job-openings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('requisitions.0.property_ids', [$p1->id, $p2->id])
            ->where('requisitions.0.property_name', 'Alpha Court, Sunset Villas')
            ->where('properties.0.open_requisitions_count', 1)
            ->where('properties.2.open_requisitions_count', 1)
        );

    // Secondary property cannot be deleted while attached to the opening
    $this->actingAs($hr)
        ->delete("/properties/{$p2->id}")
        ->assertSessionHasErrors(['property']);

    // Public screening form lists both properties on the opening
    $this->get('/screening-form')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('requisitions.0.property_name', 'Alpha Court, Sunset Villas')
        );

    // Updating to a different pair of properties syncs cleanly
    $this->actingAs($hr)
        ->patch("/job-openings/{$req->ulid}", [
            'property_ids' => [$p2->id, $p3->id],
            'title' => 'Regional Property Manager',
            'department' => 'Property Management',
            'employment_type' => 'Full-time',
            'compensation_range' => '90000/year',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($req->refresh()->property_id)->toBe($p2->id)
        ->and($req->properties()->pluck('properties.id')->all())->toEqualCanonicalizing([$p2->id, $p3->id]);
});

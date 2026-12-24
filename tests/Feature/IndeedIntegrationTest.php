<?php

use App\Models\Application;
use App\Models\PortalIntegration;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can enable and disable indeed integration from settings and it toggles the indeed tab in applications', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);

    // Initially disabled
    $this->actingAs($admin)
        ->get(route('ats.interviews'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('indeedEnabled', false));

    // Enable Indeed from settings
    $this->actingAs($admin)
        ->patch(route('ats.permissions.indeed.update'), [
            'is_active' => true,
        ])
        ->assertSessionHasNoErrors();

    $portal = PortalIntegration::query()->where('driver', 'indeed')->first();
    expect($portal)->not->toBeNull()
        ->and($portal->is_active)->toBeTrue()
        ->and($portal->webhook_secret)->not->toBeEmpty();

    $originalSecret = $portal->webhook_secret;

    // Applications page now reports indeedEnabled = true
    $this->actingAs($admin)
        ->get(route('ats.interviews'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('indeedEnabled', true));

    // Create an Indeed application and check both Applications and Settings counts
    Application::factory()->create(['source_portal' => 'indeed']);

    $this->actingAs($admin)
        ->get(route('ats.permissions', ['tab' => 'portals']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('initialTab', 'portals')
            ->where('indeed.enabled', true)
            ->where('indeed.received_count', 1));

    // Regenerate secret
    $this->actingAs($admin)
        ->patch(route('ats.permissions.indeed.update'), [
            'is_active' => true,
            'regenerate_secret' => true,
        ])
        ->assertSessionHasNoErrors();

    expect($portal->refresh()->webhook_secret)->not->toBe($originalSecret);

    // Disable Indeed
    $this->actingAs($admin)
        ->patch(route('ats.permissions.indeed.update'), [
            'is_active' => false,
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($admin)
        ->get(route('ats.interviews'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('indeedEnabled', false));
});

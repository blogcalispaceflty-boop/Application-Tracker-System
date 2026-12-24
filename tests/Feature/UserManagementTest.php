<?php

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

test('staff can view user management and candidates are forbidden', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);
    $candidate = User::factory()->create(['role' => 'candidate']);

    $this->actingAs($candidate)
        ->get('/users')
        ->assertForbidden();

    $this->actingAs($admin)
        ->get('/users')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ats/users')
            ->has('users', 2)
            ->has('roles', 4)
            ->has('lifecycle')
        );
});

test('staff can create a user with an assigned role and password', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)
        ->post('/users', [
            'name' => 'Alex Morgan',
            'email' => 'ALEX@example.com',
            'phone' => '555-019-2834',
            'role' => 'recruiter',
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $created = User::query()->where('email', 'alex@example.com')->firstOrFail();

    expect($created->name)->toBe('Alex Morgan')
        ->and($created->role)->toBe('recruiter')
        ->and($created->phone)->toBe('555-019-2834')
        ->and($created->email_verified_at)->not->toBeNull()
        ->and(Hash::check('StrongPass123!', $created->password))->toBeTrue();

    expect(AuditLog::query()->where('action', 'user.created')->where('auditable_id', $created->id)->exists())->toBeTrue();
});

test('creating a user validates duplicate email and invalid role', function (): void {
    $admin = User::factory()->create(['role' => 'admin', 'email' => 'taken@example.com']);

    $this->actingAs($admin)
        ->post('/users', [
            'name' => 'Dup',
            'email' => 'taken@example.com',
            'role' => 'super_root',
            'password' => 'StrongPass123!',
            'password_confirmation' => 'StrongPass123!',
        ])
        ->assertSessionHasErrors(['email', 'role']);
});

test('staff can edit a user and assign a new role but cannot demote self to candidate', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);
    $target = User::factory()->create(['role' => 'recruiter', 'name' => 'Old Name']);

    $this->actingAs($admin)
        ->patch("/users/{$target->id}", [
            'name' => 'New Name',
            'email' => 'new@example.com',
            'phone' => '555-010-9999',
            'role' => 'hr',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($target->refresh()->name)->toBe('New Name')
        ->and($target->email)->toBe('new@example.com')
        ->and($target->role)->toBe('hr');

    $this->actingAs($admin)
        ->patch("/users/{$admin->id}", [
            'name' => $admin->name,
            'email' => $admin->email,
            'role' => 'candidate',
        ])
        ->assertSessionHasErrors(['role']);

    expect($admin->refresh()->role)->toBe('admin');
});

test('staff can change a user password', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);
    $target = User::factory()->create(['password' => 'OldPassword123!']);

    $this->actingAs($admin)
        ->patch("/users/{$target->id}/password", [
            'password' => 'NewPassword456!',
            'password_confirmation' => 'Mismatch456!',
        ])
        ->assertSessionHasErrors(['password']);

    $this->actingAs($admin)
        ->patch("/users/{$target->id}/password", [
            'password' => 'NewPassword456!',
            'password_confirmation' => 'NewPassword456!',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(Hash::check('NewPassword456!', $target->refresh()->password))->toBeTrue();
});

test('staff can delete another user but cannot delete themselves', function (): void {
    $admin = User::factory()->create(['role' => 'admin']);
    $target = User::factory()->create(['role' => 'recruiter']);

    $this->actingAs($admin)
        ->delete("/users/{$admin->id}")
        ->assertSessionHasErrors(['user']);

    expect(User::query()->find($admin->id))->not->toBeNull();

    $this->actingAs($admin)
        ->delete("/users/{$target->id}")
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(User::query()->find($target->id))->toBeNull();
});

<?php

use App\Models\User;

test('authenticated user can save and merge ui preferences', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->patchJson(route('ui-preferences.update'), [
        'mode' => 'dark',
        'accent' => 'emerald',
        'glass_mode' => true,
    ]);

    $response
        ->assertOk()
        ->assertJson([
            'ui_preferences' => [
                'mode' => 'dark',
                'accent' => 'emerald',
                'glass_mode' => true,
            ],
        ]);

    $user->refresh();
    expect($user->ui_preferences)->toMatchArray([
        'mode' => 'dark',
        'accent' => 'emerald',
        'glass_mode' => true,
    ]);

    $second = $this->actingAs($user)->patchJson(route('ui-preferences.update'), [
        'glass_mode' => false,
    ]);

    $second->assertOk();
    $user->refresh();
    expect($user->ui_preferences)->toMatchArray([
        'mode' => 'dark',
        'accent' => 'emerald',
        'glass_mode' => false,
    ]);
});

test('guests cannot update ui preferences', function () {
    $this->patchJson(route('ui-preferences.update'), [
        'mode' => 'dark',
    ])->assertUnauthorized();
});

test('invalid ui preferences are rejected', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->patchJson(route('ui-preferences.update'), [
        'mode' => 'invalid-mode',
        'accent' => 'not-a-palette',
        'glass_mode' => 'not-a-bool',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['mode', 'accent', 'glass_mode']);
});

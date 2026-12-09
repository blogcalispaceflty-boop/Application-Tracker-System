<?php

namespace Database\Factories;

use App\Models\PortalIntegration;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PortalIntegration>
 */
class PortalIntegrationFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'slug' => fake()->unique()->slug(1),
            'name' => fake()->company().' Portal',
            'driver' => 'generic',
            'webhook_secret' => Str::random(40),
            'is_active' => true,
            'settings' => [],
        ];
    }
}

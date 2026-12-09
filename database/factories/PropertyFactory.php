<?php

namespace Database\Factories;

use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Property>
 */
class PropertyFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'name' => fake()->streetName().' Residences',
            'code' => strtoupper(fake()->unique()->lexify('EXL-???')),
            'address' => fake()->streetAddress(),
            'city' => fake()->city(),
            'state' => 'CA',
            'zip_code' => fake()->postcode(),
            'is_active' => true,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\JobRequisition;
use App\Models\Property;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<JobRequisition>
 */
class JobRequisitionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'property_id' => Property::factory(),
            'title' => fake()->randomElement(['Leasing Agent', 'Property Manager', 'PM Intern - Floater', 'Maintenance Technician']),
            'code' => strtoupper(fake()->unique()->bothify('REQ-2027-###')),
            'department' => 'Operations',
            'employment_type' => 'Full-time',
            'compensation_range' => '$24.00 - $28.00/hour',
            'status' => 'open',
            'requires_driving' => true,
            'publish_to_portals' => true,
            'description' => fake()->paragraph(),
        ];
    }
}

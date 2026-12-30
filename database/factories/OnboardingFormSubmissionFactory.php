<?php

namespace Database\Factories;

use App\Models\Application;
use App\Models\OnboardingFormSubmission;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<OnboardingFormSubmission>
 */
class OnboardingFormSubmissionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'application_id' => Application::factory(),
            'form_key' => 'meal-rest-period-policy',
            'variant' => 'employee',
            'document_type' => 'Meal and Rest Period Policy',
            'status' => OnboardingFormSubmission::STATUS_DRAFT,
            'employee_data' => ['print_name' => fake()->name()],
        ];
    }

    /**
     * The employee has filled and e-signed their portion.
     */
    public function employeeSigned(): static
    {
        return $this->state(fn (array $attributes): array => [
            'status' => OnboardingFormSubmission::STATUS_SUBMITTED,
            'employee_signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
            'employee_signed_name' => fake()->name(),
            'employee_signed_at' => now(),
        ]);
    }

    /**
     * Use the Driver & Vehicle Information form, which has an employer (company) portion.
     */
    public function driverVehicle(): static
    {
        return $this->state(fn (array $attributes): array => [
            'form_key' => 'driver-vehicle-information',
            'document_type' => 'Driver & Vehicle Information',
        ]);
    }
}

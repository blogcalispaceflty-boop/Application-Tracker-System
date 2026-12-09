<?php

namespace App\Services\Portals\Drivers;

use App\Services\Portals\Contracts\PortalAdapterInterface;
use App\Services\Portals\DTOs\CanonicalApplicationData;
use Illuminate\Support\Arr;

class GenericPortalAdapter implements PortalAdapterInterface
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function normalize(string $portalSlug, array $payload): CanonicalApplicationData
    {
        return new CanonicalApplicationData(
            sourcePortal: $portalSlug,
            externalApplicationId: isset($payload['external_id']) ? (string) $payload['external_id'] : null,
            firstName: (string) Arr::get($payload, 'first_name', 'Applicant'),
            middleName: Arr::get($payload, 'middle_name'),
            lastName: (string) Arr::get($payload, 'last_name', 'Unknown'),
            email: strtolower(trim((string) Arr::get($payload, 'email', ''))),
            phone: Arr::get($payload, 'phone'),
            streetAddress: Arr::get($payload, 'street_address'),
            city: Arr::get($payload, 'city'),
            state: Arr::get($payload, 'state'),
            zipCode: Arr::get($payload, 'zip_code'),
            positionAppliedFor: (string) Arr::get($payload, 'position_applied_for', 'General Application'),
            requisitionCode: Arr::get($payload, 'requisition_code'),
            skillTags: array_values(array_filter((array) Arr::get($payload, 'skill_tags', []))),
            attributes: array_filter([
                'how_heard_about_company' => Arr::get($payload, 'how_heard_about_company', ucfirst($portalSlug)),
                'salary_expectations' => Arr::get($payload, 'salary_expectations'),
                'available_start_date' => Arr::get($payload, 'available_start_date'),
                'legally_authorized_us' => (bool) Arr::get($payload, 'legally_authorized_us', true),
                'requires_visa_sponsorship' => (bool) Arr::get($payload, 'requires_visa_sponsorship', false),
                'other_remarks' => Arr::get($payload, 'other_remarks'),
            ], fn (mixed $value): bool => $value !== null),
            educations: (array) Arr::get($payload, 'educations', []),
            employments: (array) Arr::get($payload, 'employments', []),
            references: (array) Arr::get($payload, 'references', []),
            rawMetadata: $payload,
        );
    }
}

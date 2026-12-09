<?php

namespace App\Services\Portals\Drivers;

use App\Services\Portals\Contracts\PortalAdapterInterface;
use App\Services\Portals\DTOs\CanonicalApplicationData;
use Illuminate\Support\Arr;

class LinkedInPortalAdapter implements PortalAdapterInterface
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function normalize(string $portalSlug, array $payload): CanonicalApplicationData
    {
        $candidate = (array) Arr::get($payload, 'candidate', []);

        return new CanonicalApplicationData(
            sourcePortal: $portalSlug,
            externalApplicationId: isset($payload['applicationId']) ? (string) $payload['applicationId'] : null,
            firstName: (string) Arr::get($candidate, 'givenName', 'Applicant'),
            middleName: Arr::get($candidate, 'middleName'),
            lastName: (string) Arr::get($candidate, 'familyName', 'Unknown'),
            email: strtolower(trim((string) Arr::get($candidate, 'emailAddress', ''))),
            phone: Arr::get($candidate, 'phoneNumber'),
            streetAddress: Arr::get($candidate, 'location.street'),
            city: Arr::get($candidate, 'location.city'),
            state: Arr::get($candidate, 'location.region'),
            zipCode: Arr::get($candidate, 'location.postalCode'),
            positionAppliedFor: (string) Arr::get($payload, 'jobPosting.title', 'General Application'),
            requisitionCode: Arr::get($payload, 'jobPosting.requisitionCode'),
            skillTags: array_values(array_filter((array) Arr::get($candidate, 'skills', []))),
            attributes: [
                'how_heard_about_company' => 'LinkedIn',
                'salary_expectations' => Arr::get($payload, 'screening.salaryExpectations'),
                'legally_authorized_us' => (bool) Arr::get($payload, 'screening.legallyAuthorizedUs', true),
                'requires_visa_sponsorship' => (bool) Arr::get($payload, 'screening.requiresVisaSponsorship', false),
                'other_remarks' => Arr::get($candidate, 'summary'),
            ],
            rawMetadata: $payload,
        );
    }
}

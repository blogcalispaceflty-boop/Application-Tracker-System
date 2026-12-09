<?php

namespace App\Services\Portals\Drivers;

use App\Services\Portals\Contracts\PortalAdapterInterface;
use App\Services\Portals\DTOs\CanonicalApplicationData;
use Illuminate\Support\Arr;

class IndeedPortalAdapter implements PortalAdapterInterface
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function normalize(string $portalSlug, array $payload): CanonicalApplicationData
    {
        $applicant = (array) Arr::get($payload, 'applicant', []);
        $fullName = trim((string) Arr::get($applicant, 'fullName', ''));
        [$firstName, $lastName] = $this->splitName($fullName);

        return new CanonicalApplicationData(
            sourcePortal: $portalSlug,
            externalApplicationId: isset($payload['id']) ? (string) $payload['id'] : null,
            firstName: (string) Arr::get($applicant, 'firstName', $firstName),
            middleName: Arr::get($applicant, 'middleName'),
            lastName: (string) Arr::get($applicant, 'lastName', $lastName),
            email: strtolower(trim((string) Arr::get($applicant, 'email', ''))),
            phone: Arr::get($applicant, 'phoneNumber'),
            streetAddress: Arr::get($applicant, 'address.street'),
            city: Arr::get($applicant, 'address.city'),
            state: Arr::get($applicant, 'address.state'),
            zipCode: Arr::get($applicant, 'address.postalCode'),
            positionAppliedFor: (string) Arr::get($payload, 'job.jobTitle', 'General Application'),
            requisitionCode: Arr::get($payload, 'job.jobId'),
            skillTags: array_values(array_filter((array) Arr::get($applicant, 'skills', []))),
            attributes: [
                'how_heard_about_company' => 'Indeed',
                'salary_expectations' => Arr::get($payload, 'questions.salaryExpectations'),
                'legally_authorized_us' => (bool) Arr::get($payload, 'questions.legallyAuthorizedUs', true),
                'requires_visa_sponsorship' => (bool) Arr::get($payload, 'questions.requiresVisaSponsorship', false),
                'other_remarks' => Arr::get($applicant, 'coverLetter'),
            ],
            rawMetadata: $payload,
        );
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function splitName(string $fullName): array
    {
        $parts = preg_split('/\s+/', $fullName, 2) ?: [];

        return [
            $parts[0] ?? 'Applicant',
            $parts[1] ?? 'Unknown',
        ];
    }
}

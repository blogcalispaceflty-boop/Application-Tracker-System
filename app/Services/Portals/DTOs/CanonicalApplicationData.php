<?php

namespace App\Services\Portals\DTOs;

readonly class CanonicalApplicationData
{
    /**
     * @param  array<int, string>  $skillTags
     * @param  array<int, array<string, mixed>>  $educations
     * @param  array<int, array<string, mixed>>  $employments
     * @param  array<int, array<string, mixed>>  $references
     * @param  array<string, mixed>  $attributes
     * @param  array<string, mixed>  $rawMetadata
     */
    public function __construct(
        public string $sourcePortal,
        public ?string $externalApplicationId,
        public string $firstName,
        public ?string $middleName,
        public string $lastName,
        public string $email,
        public ?string $phone,
        public ?string $streetAddress,
        public ?string $city,
        public ?string $state,
        public ?string $zipCode,
        public string $positionAppliedFor,
        public ?string $requisitionCode = null,
        public ?int $jobRequisitionId = null,
        public ?int $propertyId = null,
        public array $skillTags = [],
        public array $attributes = [],
        public array $educations = [],
        public array $employments = [],
        public array $references = [],
        public array $rawMetadata = [],
    ) {}
}

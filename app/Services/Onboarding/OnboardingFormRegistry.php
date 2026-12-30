<?php

namespace App\Services\Onboarding;

use App\Models\Application;

/**
 * Definitions of onboarding documents that are filled & e-signed digitally
 * (instead of uploaded). Each form mirrors the original paper PDF exactly.
 *
 * Yellow-highlighted PDF fields  => employee portion (required employee rules).
 * Green-highlighted PDF fields   => employer portion (required employer rules).
 * Un-highlighted PDF fields      => optional.
 *
 * Common documents (identical across every position packet) are defined only once here.
 *
 * @phpstan-type FormDefinition array{
 *     key: string,
 *     title: string,
 *     document_type: string,
 *     has_employer_section: bool,
 *     employee_rules: array<string, list<string>>,
 *     employer_rules: array<string, list<string>>
 * }
 */
class OnboardingFormRegistry
{
    public const VARIANT_EMPLOYEE = 'employee';

    public const VARIANT_CONTRACTOR = 'contractor';

    /**
     * @return array<string, FormDefinition>
     */
    public function all(): array
    {
        return [
            'personal-data-sheet' => [
                'key' => 'personal-data-sheet',
                'title' => 'Personal Data Sheet',
                'document_type' => 'Personal Data Sheet',
                'has_employer_section' => false,
                'employee_rules' => [
                    'worksite_name' => ['nullable', 'string', 'max:150'],
                    'full_name' => ['required', 'string', 'max:150'],
                    'ssn' => ['required', 'string', 'regex:/^\d{3}-?\d{2}-?\d{4}$/'],
                    'birth_date' => ['required', 'date', 'before:today'],
                    'street_1' => ['required', 'string', 'max:150'],
                    'street_2' => ['nullable', 'string', 'max:150'],
                    'city' => ['required', 'string', 'max:100'],
                    'county' => ['required', 'string', 'max:100'],
                    'state' => ['required', 'string', 'max:50'],
                    'zip' => ['required', 'string', 'max:15'],
                    'home_email' => ['required', 'email', 'max:150'],
                    'business_email' => ['nullable', 'email', 'max:150'],
                    'primary_phone' => ['required', 'string', 'max:30'],
                    'secondary_phone' => ['nullable', 'string', 'max:30'],
                    'work_in_state' => ['nullable', 'string', 'max:50'],
                    'local_taxes' => ['required', 'in:yes,no'],
                    'lived_in' => ['nullable', 'array', 'max:4'],
                    'lived_in.*' => ['nullable', 'string', 'max:100'],
                    'worked_in' => ['nullable', 'array', 'max:4'],
                    'worked_in.*' => ['nullable', 'string', 'max:100'],
                    'gender' => ['required', 'in:male,female'],
                    'maiden_name' => ['nullable', 'string', 'max:100'],
                    'marital_status' => ['required', 'in:single,married,divorced,widowed,common_law'],
                    'hispanic_latino' => ['required', 'in:yes,no'],
                    'race' => ['nullable', 'required_if:hispanic_latino,no', 'in:white,black,asian,american_indian,two_or_more,pacific_islander'],
                    'emergency_1_name' => ['required', 'string', 'max:150'],
                    'emergency_1_primary_phone' => ['required', 'string', 'max:30'],
                    'emergency_1_secondary_phone' => ['nullable', 'string', 'max:30'],
                    'emergency_1_relationship' => ['required', 'string', 'max:60'],
                    'emergency_2_name' => ['nullable', 'string', 'max:150'],
                    'emergency_2_primary_phone' => ['nullable', 'string', 'max:30'],
                    'emergency_2_secondary_phone' => ['nullable', 'string', 'max:30'],
                    'emergency_2_relationship' => ['nullable', 'string', 'max:60'],
                    'notes' => ['nullable', 'string', 'max:500'],
                ],
                'employer_rules' => [],
            ],
            'driver-vehicle-information' => [
                'key' => 'driver-vehicle-information',
                'title' => 'Driver & Vehicle Information',
                'document_type' => 'Driver & Vehicle Information',
                'has_employer_section' => true,
                'employee_rules' => [
                    'first_name' => ['required', 'string', 'max:80'],
                    'middle_name' => ['nullable', 'string', 'max:80'],
                    'last_name' => ['required', 'string', 'max:80'],
                    'street_address' => ['required', 'string', 'max:150'],
                    'apt_no' => ['nullable', 'string', 'max:20'],
                    'city' => ['required', 'string', 'max:100'],
                    'state' => ['required', 'string', 'max:50'],
                    'zip' => ['required', 'string', 'max:15'],
                    'phone' => ['required', 'string', 'max:30'],
                    'email' => ['required', 'email', 'max:150'],
                    'vehicle_year' => ['required', 'string', 'max:10'],
                    'vehicle_make' => ['required', 'string', 'max:60'],
                    'vehicle_model' => ['required', 'string', 'max:60'],
                    'vin' => ['required', 'string', 'max:30'],
                    'print_name' => ['required', 'string', 'max:150'],
                ],
                'employer_rules' => [
                    'print_name' => ['required', 'string', 'max:150'],
                    'title' => ['required', 'string', 'max:100'],
                    'additional_notes' => ['nullable', 'string', 'max:500'],
                ],
            ],
            'meal-rest-period-policy' => [
                'key' => 'meal-rest-period-policy',
                'title' => 'Meal and Rest Period Policy',
                'document_type' => 'Meal and Rest Period Policy',
                'has_employer_section' => false,
                'employee_rules' => [
                    'print_name' => ['required', 'string', 'max:150'],
                ],
                'employer_rules' => [],
            ],
            'melrose-ic-agreement' => [
                'key' => 'melrose-ic-agreement',
                'title' => 'Independent Contractor – Service Agreement (Melrose)',
                'document_type' => 'Melrose Independent Contractor Agreement',
                'has_employer_section' => true,
                'employee_rules' => [
                    'contractor_print_name' => ['required', 'string', 'max:150'],
                ],
                'employer_rules' => [
                    'contractor_name' => ['required', 'string', 'max:150'],
                    'hourly_rate' => ['required', 'string', 'max:40'],
                    'notice_name' => ['required', 'string', 'max:150'],
                    'notice_address' => ['required', 'string', 'max:250'],
                    'print_name' => ['required', 'string', 'max:150'],
                    'title' => ['required', 'string', 'max:100'],
                ],
            ],
            'melrose-yearly-memo' => [
                'key' => 'melrose-yearly-memo',
                'title' => 'Yearly Memorandum (4444 N. 7th Avenue LLC)',
                'document_type' => 'Melrose Yearly Memorandum',
                'has_employer_section' => false,
                'employee_rules' => [
                    'initials' => ['nullable', 'array', 'max:48'],
                    'initials.*' => ['nullable', 'string', 'max:8'],
                    'property_name' => ['required', 'string', 'max:150'],
                    'print_name' => ['required', 'string', 'max:150'],
                    'comments' => ['nullable', 'string', 'max:1000'],
                ],
                'employer_rules' => [],
            ],
            'melrose-policy-memo' => [
                'key' => 'melrose-policy-memo',
                'title' => 'Property Operation Policy and Guidelines (4444 N. 7th Avenue LLC)',
                'document_type' => 'Melrose Property Operation Policy & Guidelines',
                'has_employer_section' => false,
                'employee_rules' => [
                    'property_name' => ['required', 'string', 'max:150'],
                    'print_name' => ['required', 'string', 'max:150'],
                ],
                'employer_rules' => [],
            ],
            'form-w9' => [
                'key' => 'form-w9',
                'title' => 'Form W-9 (Request for Taxpayer Identification Number and Certification)',
                'document_type' => 'Form W-9 (Taxpayer ID)',
                'has_employer_section' => false,
                'employee_rules' => [
                    'name' => ['required', 'string', 'max:150'],
                    'business_name' => ['nullable', 'string', 'max:150'],
                    'tax_classification' => ['required', 'in:individual,c_corp,s_corp,partnership,trust_estate,llc,other'],
                    'llc_tax_code' => ['nullable', 'required_if:tax_classification,llc', 'in:C,S,P,c,s,p'],
                    'other_classification' => ['nullable', 'required_if:tax_classification,other', 'string', 'max:80'],
                    'exempt_payee_code' => ['nullable', 'string', 'max:20'],
                    'fatca_code' => ['nullable', 'string', 'max:20'],
                    'address' => ['required', 'string', 'max:150'],
                    'city_state_zip' => ['required', 'string', 'max:150'],
                    'requester_info' => ['nullable', 'string', 'max:250'],
                    'account_numbers' => ['nullable', 'string', 'max:150'],
                    'ssn' => ['nullable', 'required_without:ein', 'regex:/^\d{3}-?\d{2}-?\d{4}$/'],
                    'ein' => ['nullable', 'required_without:ssn', 'regex:/^\d{2}-?\d{7}$/'],
                ],
                'employer_rules' => [],
            ],
        ];
    }

    /**
     * @return FormDefinition|null
     */
    public function find(string $key): ?array
    {
        return $this->all()[$key] ?? null;
    }

    /**
     * @return FormDefinition|null
     */
    public function findByDocumentType(string $documentType): ?array
    {
        foreach ($this->all() as $form) {
            if (strcasecmp($form['document_type'], trim($documentType)) === 0) {
                return $form;
            }
        }

        return null;
    }

    public function isDigital(string $documentType): bool
    {
        return $this->findByDocumentType($documentType) !== null;
    }

    /**
     * @return list<string>
     */
    public function documentTypes(): array
    {
        return array_values(array_map(fn (array $form): string => $form['document_type'], $this->all()));
    }

    /**
     * Relax every rule to "nullable" so an unfinished draft can be saved.
     *
     * @param  array<string, list<string>>  $rules
     * @return array<string, list<string>>
     */
    public function draftRules(array $rules): array
    {
        return array_map(function (array $fieldRules): array {
            $relaxed = array_values(array_filter(
                $fieldRules,
                fn (string $rule): bool => $rule !== 'required' && ! str_starts_with($rule, 'required_'),
            ));

            return in_array('nullable', $relaxed, true) ? $relaxed : ['nullable', ...$relaxed];
        }, $rules);
    }

    /**
     * Pre-fill values for the employee portion from the application record.
     *
     * @return array<string, mixed>
     */
    public function employeeDefaults(string $key, Application $application): array
    {
        $candidate = $application->candidate;
        $fullName = $candidate?->fullName() ?? '';

        return match ($key) {
            'personal-data-sheet' => [
                'worksite_name' => $application->property->name ?? '',
                'full_name' => $fullName,
                'street_1' => $candidate->street_address ?? '',
                'city' => $candidate->city ?? '',
                'state' => $candidate->state ?? '',
                'zip' => $candidate->zip_code ?? '',
                'home_email' => $candidate->email ?? '',
                'primary_phone' => $candidate->phone ?? '',
                'lived_in' => ['', '', '', ''],
                'worked_in' => ['', '', '', ''],
            ],
            'driver-vehicle-information' => [
                'first_name' => $candidate->first_name ?? '',
                'middle_name' => $candidate->middle_name ?? '',
                'last_name' => $candidate->last_name ?? '',
                'street_address' => $candidate->street_address ?? '',
                'city' => $candidate->city ?? '',
                'state' => $candidate->state ?? '',
                'zip' => $candidate->zip_code ?? '',
                'phone' => $candidate->phone ?? '',
                'email' => $candidate->email ?? '',
                'print_name' => $fullName,
            ],
            'meal-rest-period-policy' => [
                'print_name' => $fullName,
            ],
            'melrose-ic-agreement' => [
                'contractor_print_name' => $fullName,
            ],
            'melrose-yearly-memo' => [
                'property_name' => $application->property->name ?? 'Melrose Apartments',
                'print_name' => $fullName,
                'initials' => array_fill(0, 48, ''),
                'comments' => '',
            ],
            'melrose-policy-memo' => [
                'property_name' => $application->property->name ?? 'Melrose Apartments',
                'print_name' => $fullName,
            ],
            'form-w9' => [
                'name' => $fullName,
                'address' => $candidate->street_address ?? '',
                'city_state_zip' => trim(($candidate->city ?? '').($candidate?->state ? ', '.$candidate->state : '').($candidate?->zip_code ? ' '.$candidate->zip_code : '')),
                'requester_info' => trim(($application->company_name ?: '').($application->property?->name ? ' — '.$application->property->name : '')),
            ],
            default => [],
        };
    }

    /**
     * Pre-fill values for the employer portion from the application & offer record.
     *
     * @return array<string, mixed>
     */
    public function employerDefaults(string $key, Application $application): array
    {
        $candidate = $application->candidate;
        $fullName = $candidate?->fullName() ?? '';
        $addressParts = array_filter([
            $candidate->street_address ?? '',
            trim(($candidate->city ?? '').($candidate?->state ? ', '.$candidate->state : '').($candidate?->zip_code ? ' '.$candidate->zip_code : '')),
        ]);

        return match ($key) {
            'melrose-ic-agreement' => [
                'contractor_name' => $fullName,
                'hourly_rate' => $application->offerLetter->compensation ?? '$0.00',
                'notice_name' => $fullName,
                'notice_address' => implode(', ', $addressParts),
                'print_name' => 'MS. MAGGIE SATISH',
                'title' => 'HR Manager',
            ],
            default => [],
        };
    }
}

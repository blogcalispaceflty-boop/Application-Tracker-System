<?php

namespace App\Services\Onboarding;

use App\Models\Application;

/**
 * Position-wise onboarding packets, mirroring the HR "Documents" folder
 * (Manager - Assistant Manager / Manager / Maintenance Cleaner / Leasing Agent / Corp / Off-Site IC).
 *
 * Every packet lists its documents in the exact paper order. Documents shared across packets
 * (Personal Data Sheet, Driver & Vehicle Information, Meal and Rest Period Policy, W-4, I-9, ...)
 * use the same document name everywhere, so a common digital form is built once and reused.
 *
 * @phpstan-type Packet array{
 *     key: string,
 *     group: string,
 *     company: string,
 *     label: string,
 *     agreement: string,
 *     variant: string,
 *     documents: list<string>
 * }
 */
class OnboardingPacketCatalog
{
    public const PERSONAL_DATA_SHEET = 'Personal Data Sheet';

    public const DRIVER_VEHICLE = 'Driver & Vehicle Information';

    public const MEAL_REST = 'Meal and Rest Period Policy';

    public const W4 = 'Form W-4 (Federal Tax)';

    public const I9 = 'Form I-9 (Employment Eligibility)';

    public const W9 = 'Form W-9 (Taxpayer ID)';

    public const DIRECT_DEPOSIT = 'Direct Deposit Form';

    public const CONTINGENT_OFFER = 'Contingent Offer of Employment';

    public const ARBITRATION = 'Mutual Agreement to Arbitrate';

    public const JOB_DESCRIPTION = 'Job Description';

    public const NOTICE_TO_EMPLOYEE = 'Notice to Employee';

    public const WORKERS_COMP = "Workers' Compensation";

    public const EMPLOYEE_ACK = 'Employee Acknowledgement Form';

    public const AGREEMENT_HANDBOOK_ACK = 'Acknowledgement - Employment Agreement & Handbook';

    public const BASIC_POLICIES_ACK = 'Acknowledgement - Basic Employment Policies';

    public const HANDBOOK_ACK = 'Acknowledgement of Receipt - Handbook';

    public const HEALTH_ADDENDUM = 'Addendum on Health Insurance Coverage';

    public const HELMSMAN_MPN = 'Helmsman Management Services - First Health MPN';

    public const AETNA = 'Aetna Health Insurance';

    public const HARTFORD = 'The Hartford Life Insurance';

    public const YEARLY_MEMO = 'Yearly Memorandum';

    public const MEMO_POLICY_LETTER = 'Memorandum - Property Operations Policy (Letter)';

    public const MEMO_CREDIT_CHECK = 'Memorandum - Credit Check Application';

    public const MEMO_POLICY_GUIDELINES = 'Memorandum - Property Operation Policy & Guidelines';

    public const MEMO_PERFORMANCE = 'Memorandum - Property Operations & Performance';

    public const IC_AGREEMENT = 'Independent Contractor Agreement';

    public const MELROSE_IC_AGREEMENT = 'Melrose Independent Contractor Agreement';

    public const MELROSE_YEARLY_MEMO = 'Melrose Yearly Memorandum';

    public const MELROSE_POLICY_MEMO = 'Melrose Property Operation Policy & Guidelines';

    /**
     * @return array<string, Packet>
     */
    public function packets(): array
    {
        $tprEmployeeTail = [
            self::ARBITRATION, self::JOB_DESCRIPTION, self::PERSONAL_DATA_SHEET, self::W4, self::I9,
            self::NOTICE_TO_EMPLOYEE, self::WORKERS_COMP, self::EMPLOYEE_ACK, self::AGREEMENT_HANDBOOK_ACK,
            self::DRIVER_VEHICLE, self::MEAL_REST, self::AETNA, self::HARTFORD, self::DIRECT_DEPOSIT,
            self::YEARLY_MEMO, self::MEMO_POLICY_LETTER, self::MEMO_CREDIT_CHECK, self::MEMO_PERFORMANCE,
        ];

        $excelEmployeeCore = [
            self::W4, self::PERSONAL_DATA_SHEET, self::MEAL_REST, self::DRIVER_VEHICLE, self::DIRECT_DEPOSIT,
            self::I9, self::NOTICE_TO_EMPLOYEE, self::BASIC_POLICIES_ACK, self::HANDBOOK_ACK, self::HELMSMAN_MPN,
        ];

        $reliantEmployeeTail = [
            self::ARBITRATION, self::JOB_DESCRIPTION, self::PERSONAL_DATA_SHEET, self::W4, self::I9,
            self::NOTICE_TO_EMPLOYEE, self::WORKERS_COMP, self::AGREEMENT_HANDBOOK_ACK, self::DRIVER_VEHICLE, self::MEAL_REST,
        ];

        $contractorCore = [self::IC_AGREEMENT, self::ARBITRATION, self::W9, self::PERSONAL_DATA_SHEET, self::MEAL_REST, self::DRIVER_VEHICLE];

        $list = [
            $this->packet('tpr-ee-onsite', 'Manager / Assistant Manager', 'Triumph (TPR)', 'Employee · Onsite', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                ['Employee Agreement - Onsite', ...$tprEmployeeTail]),
            $this->packet('tpr-ee-offsite', 'Manager / Assistant Manager', 'Triumph (TPR)', 'Employee · Off-Site', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                [self::CONTINGENT_OFFER, ...$tprEmployeeTail]),
            $this->packet('tpr-ic-onsite', 'Manager / Assistant Manager', 'Triumph (TPR)', 'Independent Contractor · Onsite', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [...$contractorCore, self::YEARLY_MEMO, self::MEMO_POLICY_LETTER, self::MEMO_CREDIT_CHECK, self::MEMO_PERFORMANCE]),

            $this->packet('excel-manager-ee-onsite', 'Manager', 'Excel', 'Employee · Onsite (Rent Credit)', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                ['Employee Manager Agreement - Onsite (Rent Credit)', self::ARBITRATION, self::JOB_DESCRIPTION, ...$excelEmployeeCore,
                    self::YEARLY_MEMO, self::MEMO_POLICY_GUIDELINES, self::MEMO_PERFORMANCE]),
            $this->packet('excel-manager-ee-offsite', 'Manager', 'Excel', 'Employee · Off-Site', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                [self::CONTINGENT_OFFER, self::ARBITRATION, self::HEALTH_ADDENDUM, self::JOB_DESCRIPTION, ...$excelEmployeeCore,
                    self::YEARLY_MEMO, self::MEMO_POLICY_GUIDELINES, self::MEMO_PERFORMANCE]),

            $this->packet('excel-maintenance-ee-onsite', 'Maintenance / Cleaner', 'Excel', 'Employee · Onsite', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                ['Employee Maintenance Agreement - Onsite', self::ARBITRATION, 'Exhibit A', self::JOB_DESCRIPTION, ...$excelEmployeeCore]),
            $this->packet('excel-maintenance-ee-offsite', 'Maintenance / Cleaner', 'Excel', 'Employee · Off-Site', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                [self::CONTINGENT_OFFER, self::ARBITRATION, self::HEALTH_ADDENDUM, self::JOB_DESCRIPTION, ...$excelEmployeeCore]),
            $this->packet('reliant-maintenance-ee-onsite', 'Maintenance / Cleaner', 'Reliant', 'Employee · Onsite (Rent Credit)', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                ['Employee Maintenance Agreement (Rent Credit)', ...$reliantEmployeeTail]),
            $this->packet('reliant-maintenance-ee-offsite', 'Maintenance / Cleaner', 'Reliant', 'Employee · Off-Site', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                [self::CONTINGENT_OFFER, ...$reliantEmployeeTail]),
            $this->packet('reliant-maintenance-ic', 'Maintenance / Cleaner', 'Reliant', 'Independent Contractor', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                $contractorCore),

            $this->packet('excel-leasing-ic-offsite', 'Leasing Agent', 'Excel', 'Independent Contractor · Off-Site', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                $contractorCore),
            $this->packet('tpr-leasing-ic', 'Leasing Agent', 'Triumph (TPR)', 'Independent Contractor', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [...$contractorCore, 'Appendix A']),

            $this->packet('excel-corp-ee', 'Corporate Office', 'Excel', 'Employee', OnboardingFormRegistry::VARIANT_EMPLOYEE,
                [self::CONTINGENT_OFFER, self::ARBITRATION, self::JOB_DESCRIPTION, self::HEALTH_ADDENDUM, self::PERSONAL_DATA_SHEET,
                    self::DRIVER_VEHICLE, self::DIRECT_DEPOSIT, self::NOTICE_TO_EMPLOYEE, self::BASIC_POLICIES_ACK, self::HANDBOOK_ACK]),
            $this->packet('excel-corp-ic', 'Corporate Office', 'Excel', 'Independent Contractor', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [self::IC_AGREEMENT, self::ARBITRATION, self::JOB_DESCRIPTION, self::W9, self::PERSONAL_DATA_SHEET, self::MEAL_REST, self::DRIVER_VEHICLE]),

            $this->packet('excel-ic-offsite', 'Off-Site Contractor (Manager · Maintenance · Cleaner · Leasing)', 'Excel', 'Independent Contractor · Off-Site', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [...$contractorCore, self::YEARLY_MEMO, self::MEMO_PERFORMANCE]),

            $this->packet('melrose-manager-ic-offsite', 'Melrose · Manager', 'Melrose (4444 N. 7th Ave LLC)', 'Independent Contractor · Off-Site (Manager)', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [self::MELROSE_IC_AGREEMENT, self::W9, self::PERSONAL_DATA_SHEET, self::MEAL_REST, self::DRIVER_VEHICLE, self::MELROSE_YEARLY_MEMO, self::MELROSE_POLICY_MEMO]),
            $this->packet('melrose-maintenance-ic-offsite', 'Melrose · Maintenance', 'Melrose (4444 N. 7th Ave LLC)', 'Independent Contractor · Off-Site (Maintenance)', OnboardingFormRegistry::VARIANT_CONTRACTOR,
                [self::MELROSE_IC_AGREEMENT, self::W9, self::PERSONAL_DATA_SHEET, self::MEAL_REST, self::DRIVER_VEHICLE]),
        ];

        $packets = [];
        foreach ($list as $packet) {
            $packets[$packet['key']] = $packet;
        }

        return $packets;
    }

    /**
     * @return Packet|null
     */
    public function find(?string $key): ?array
    {
        return $key !== null ? ($this->packets()[$key] ?? null) : null;
    }

    /**
     * @return list<string>
     */
    public function keys(): array
    {
        return array_keys($this->packets());
    }

    /**
     * Form variant (employee / independent contractor) used for an application's digital forms.
     */
    public function variantFor(Application $application): string
    {
        return $this->find($application->onboarding_packet)['variant'] ?? OnboardingFormRegistry::VARIANT_EMPLOYEE;
    }

    /**
     * Suggest the packet that matches the position (and company) the candidate applied for.
     */
    public function suggestFor(Application $application): ?string
    {
        $position = strtolower((string) $application->position_applied_for);
        $company = strtolower((string) $application->company_name);
        $propertyName = strtolower((string) ($application->property->name ?? ''));
        $isMelrose = str_contains($company, 'melrose') || str_contains($company, '4444') || str_contains($propertyName, 'melrose');
        $isTriumph = str_contains($company, 'triumph') || str_contains($company, 'tpr');
        $isReliant = str_contains($company, 'reliant');

        if ($isMelrose) {
            return match (true) {
                str_contains($position, 'maintenance'), str_contains($position, 'clean'), str_contains($position, 'porter'),
                str_contains($position, 'janitor'), str_contains($position, 'technician') => 'melrose-maintenance-ic-offsite',
                default => 'melrose-manager-ic-offsite',
            };
        }

        $corporateKeywords = ['corporate', 'compliance', 'payroll', 'human resources', 'paralegal', 'accounts payable', 'office admin', 'supervisor'];
        foreach ($corporateKeywords as $keyword) {
            if (str_contains($position, $keyword)) {
                return 'excel-corp-ee';
            }
        }

        return match (true) {
            str_contains($position, 'assistant manager') => 'tpr-ee-onsite',
            str_contains($position, 'manager') => $isTriumph ? 'tpr-ee-onsite' : 'excel-manager-ee-onsite',
            str_contains($position, 'maintenance'), str_contains($position, 'clean'), str_contains($position, 'porter'),
            str_contains($position, 'janitor'), str_contains($position, 'technician') => $isReliant ? 'reliant-maintenance-ee-onsite' : 'excel-maintenance-ee-onsite',
            str_contains($position, 'leasing') => $isTriumph ? 'tpr-leasing-ic' : 'excel-leasing-ic-offsite',
            default => null,
        };
    }

    /**
     * @param  list<string>  $documents
     * @return Packet
     */
    private function packet(string $key, string $group, string $company, string $agreement, string $variant, array $documents): array
    {
        return [
            'key' => $key,
            'group' => $group,
            'company' => $company,
            'label' => "{$company} — {$agreement}",
            'agreement' => $agreement,
            'variant' => $variant,
            'documents' => array_values(array_unique($documents)),
        ];
    }
}

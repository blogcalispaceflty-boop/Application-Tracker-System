<?php

namespace App\Enums;

enum ApplicationStage: string
{
    case Application = 'application';
    case Screening = 'screening';
    case Assessment = 'assessment';
    case Interview = 'interview';
    case Offer = 'offer';
    case Onboarding = 'onboarding';
    case ActiveEmployee = 'active_employee';

    public function label(): string
    {
        return match ($this) {
            self::Application => 'Application',
            self::Screening => 'Screening',
            self::Assessment => 'Assessment',
            self::Interview => 'Interview',
            self::Offer => 'Offer',
            self::Onboarding => 'Onboarding',
            self::ActiveEmployee => 'Active Employee',
        };
    }
}

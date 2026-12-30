import type { ComponentType } from 'react';
import { DriverVehicleInformation } from '@/components/onboarding-forms/driver-vehicle-information';
import { FormW9 } from '@/components/onboarding-forms/form-w9';
import { MealRestPeriodPolicy } from '@/components/onboarding-forms/meal-rest-period-policy';
import { MelroseIcAgreement } from '@/components/onboarding-forms/melrose-ic-agreement';
import { MelrosePolicyMemo } from '@/components/onboarding-forms/melrose-policy-memo';
import { MelroseYearlyMemo } from '@/components/onboarding-forms/melrose-yearly-memo';
import { PersonalDataSheet } from '@/components/onboarding-forms/personal-data-sheet';

/**
 * Digital onboarding forms, keyed by the server-side form key
 * (see App\Services\Onboarding\OnboardingFormRegistry).
 */
export const ONBOARDING_FORM_COMPONENTS: Record<string, ComponentType> = {
    'personal-data-sheet': PersonalDataSheet,
    'driver-vehicle-information': DriverVehicleInformation,
    'meal-rest-period-policy': MealRestPeriodPolicy,
    'melrose-ic-agreement': MelroseIcAgreement,
    'melrose-yearly-memo': MelroseYearlyMemo,
    'melrose-policy-memo': MelrosePolicyMemo,
    'form-w9': FormW9,
};


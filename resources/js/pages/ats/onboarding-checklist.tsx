import { router } from '@inertiajs/react';
import { GlassSelect } from '@/components/liquid-glass/glass-select';
import { toast } from '@/components/liquid-glass/glass-toast';
import { OnboardingChecklistView } from '@/components/onboarding/onboarding-checklist-view';
import type { OnboardingChecklistProps } from '@/components/onboarding/onboarding-checklist-view';

export default function OnboardingChecklist(props: OnboardingChecklistProps) {
    const candidateSwitcher =
        props.candidate && props.candidateList.length > 1 ? (
            <GlassSelect
                label={<span className="sr-only">Select candidate</span>}
                value={props.candidate.ulid}
                onValueChange={(v) => {
                    if (v) {
                        router.get(`/onboarding/checklist/${v}`);
                    }
                }}
                className="glass-select-inline w-60"
                options={props.candidateList.map((c) => ({
                    value: c.ulid,
                    label: `${c.name} (${c.stage_label})`,
                }))}
            />
        ) : undefined;

    return (
        <OnboardingChecklistView
            {...props}
            glass
            notify={toast}
            candidateSwitcher={candidateSwitcher}
        />
    );
}

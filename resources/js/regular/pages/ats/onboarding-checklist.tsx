import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import { OnboardingChecklistView } from '@/components/onboarding/onboarding-checklist-view';
import type { OnboardingChecklistProps } from '@/components/onboarding/onboarding-checklist-view';

export default function OnboardingChecklist(props: OnboardingChecklistProps) {
    const candidateSwitcher =
        props.candidate && props.candidateList.length > 1 ? (
            <select
                aria-label="Select candidate"
                value={props.candidate.ulid}
                onChange={(e) => {
                    if (e.target.value) {
                        router.get(`/onboarding/checklist/${e.target.value}`);
                    }
                }}
                className="h-9 w-60 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white backdrop-blur-sm focus:outline-none"
            >
                {props.candidateList.map((c) => (
                    <option
                        key={c.ulid}
                        value={c.ulid}
                        className="text-slate-900"
                    >
                        {c.name} ({c.stage_label})
                    </option>
                ))}
            </select>
        ) : undefined;

    return (
        <OnboardingChecklistView
            {...props}
            glass={false}
            notify={toast}
            candidateSwitcher={candidateSwitcher}
        />
    );
}

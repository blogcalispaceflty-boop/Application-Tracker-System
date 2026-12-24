export interface LifecycleCounts {
    open_roles: number;
    applications: number;
    screening: number;
    assessment: number;
    interview: number;
    offer: number;
    onboarding: number;
    active_employees: number;
    total_candidates: number;
    new_applications: number;
    assessment_pending: number;
    assessment_completed: number;
    interview_pending: number;
    offer_pending: number;
}

/**
 * Normalise a (possibly partial) lifecycle payload from the server into a
 * complete counts object with zero defaults.
 */
export function toLifecycleCounts(
    source?: Partial<LifecycleCounts> | null,
): LifecycleCounts {
    return {
        open_roles: source?.open_roles ?? 0,
        applications: source?.applications ?? 0,
        screening: source?.screening ?? 0,
        assessment: source?.assessment ?? 0,
        interview: source?.interview ?? 0,
        offer: source?.offer ?? 0,
        onboarding: source?.onboarding ?? 0,
        active_employees: source?.active_employees ?? 0,
        total_candidates: source?.total_candidates ?? 0,
        new_applications: source?.new_applications ?? 0,
        assessment_pending: source?.assessment_pending ?? 0,
        assessment_completed: source?.assessment_completed ?? 0,
        interview_pending: source?.interview_pending ?? 0,
        offer_pending: source?.offer_pending ?? 0,
    };
}

/**
 * Sidebar count pill. Hidden at zero so it only appears while work is waiting
 * at that step; `highlight` pulses it for items that need HR action now.
 */
export function NavBadge({
    count,
    title,
    highlight = false,
}: {
    count: number;
    title?: string;
    highlight?: boolean;
}) {
    if (count <= 0) {
        return null;
    }

    return (
        <span
            title={title}
            aria-label={title}
            className="relative inline-flex items-center"
        >
            {highlight && (
                <span
                    aria-hidden="true"
                    className="absolute inset-0 animate-ping rounded-full bg-emerald-400/40"
                />
            )}
            <span
                className={`relative rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap tabular-nums ${
                    highlight ? 'bg-emerald-500 text-white' : 'ats-accent-pill'
                }`}
            >
                {count > 99 ? '99+' : count}
            </span>
        </span>
    );
}

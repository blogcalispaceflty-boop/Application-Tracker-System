export default function AppLogo() {
    return (
        <div className="grid flex-1 text-left leading-none">
            <div className="flex items-baseline gap-1">
                <span className="truncate text-[15px] font-extrabold tracking-[-0.03em]">
                    ApplicantTrack
                </span>
                <span className="text-[11px] font-black tracking-[0.08em] text-brand-primary">
                    ATS
                </span>
            </div>
            <span className="mt-0.5 truncate text-[9px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                Talent &amp; HR Suite
            </span>
        </div>
    );
}

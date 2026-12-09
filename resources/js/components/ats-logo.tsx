export function AtsLogoMark({ className = 'h-9 w-9' }: { className?: string }) {
    return (
        <span
            className={`${className} relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm ring-1 ring-white/20 transition-colors duration-200`}
            style={{
                background:
                    'linear-gradient(135deg, var(--ats-accent, #2563EB) 0%, color-mix(in srgb, var(--ats-accent, #2563EB) 68%, #020617) 100%)',
                boxShadow:
                    '0 6px 16px -4px color-mix(in srgb, var(--ats-accent, #2563EB) 55%, transparent)',
            }}
            aria-hidden="true"
        >
            {/* Subtle top glass sheen */}
            <span
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%)',
                }}
            />
            <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative h-[68%] w-[68%]"
            >
                {/* Sculpted Modern Geometric 'A' / Ascending Talent Ribbon */}
                <path
                    d="M14.3 5.4C15.05 3.85 16.95 3.85 17.7 5.4L26.8 24.4C27.4 25.65 26.48 27.1 25.1 27.1H21.75C20.95 27.1 20.22 26.64 19.88 25.92L16 17.55L12.12 25.92C11.78 26.64 11.05 27.1 10.25 27.1H6.9C5.52 27.1 4.6 25.65 5.2 24.4L14.3 5.4Z"
                    fill="#FFFFFF"
                />
                {/* Floating Theme-Accent Apex Diamond / Talent Spark */}
                <circle
                    cx="16"
                    cy="24.2"
                    r="2.6"
                    style={{ fill: 'var(--ats-accent-pill, #38BDF8)' }}
                />
            </svg>
        </span>
    );
}

export function AtsBrandLogo({
    variant = 'dark',
    subtitle,
    size = 'md',
}: {
    variant?: 'dark' | 'light';
    subtitle?: string;
    size?: 'sm' | 'md';
}) {
    const isDarkBg = variant === 'dark';
    const markSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

    return (
        <div className="flex items-center gap-2.5">
            <AtsLogoMark className={markSize} />
            <div className="min-w-0 leading-none">
                <div className="flex items-baseline gap-1.5">
                    <span
                        className={`truncate font-extrabold tracking-[-0.03em] ${
                            size === 'sm' ? 'text-[14px]' : 'text-[16px]'
                        } ${isDarkBg ? 'text-white' : 'text-slate-900'}`}
                    >
                        ApplicantTrack
                    </span>
                    <span
                        className={`font-black tracking-[0.08em] transition-colors duration-200 ${
                            size === 'sm' ? 'text-[11px]' : 'text-[12px]'
                        }`}
                        style={{
                            color: isDarkBg
                                ? 'var(--ats-accent-pill, #38BDF8)'
                                : 'var(--ats-accent, #2563EB)',
                        }}
                    >
                        ATS
                    </span>
                </div>
                {subtitle && (
                    <p
                        className={`mt-1 truncate text-[9px] font-semibold tracking-[0.2em] uppercase ${
                            isDarkBg ? 'text-slate-400' : 'text-slate-500'
                        }`}
                    >
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}

import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Contrast,
    FileCheck2,
    Layers,
    Moon,
    ShieldCheck,
    Sparkles,
    Sun,
} from 'lucide-react';
import { AtsLogoMark } from '@/components/ats-logo';
import {
    GlassButton,
    GlassButtonGroup,
    GlassButtonGroupItem,
    GlassCard,
} from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_SUBTLE,
    sweepThemeChange,
    sweepVisit,
} from '@/lib/liquid-glass-theme';
import RegularAuthSimpleLayout from '@/regular/layouts/auth/auth-simple-layout';
import type { AuthLayoutProps } from '@/types';

const SHOWCASE_PILLARS = [
    {
        icon: Layers,
        label: '01–09 Suite',
        caption: 'Hiring to HRIS',
    },
    {
        icon: ShieldCheck,
        label: 'Proctored',
        caption: 'Live assessments',
    },
    {
        icon: FileCheck2,
        label: 'E-Sign Ready',
        caption: 'Instant offers',
    },
] as const;

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { mode, cycleMode, glassMode, setGlassMode } = useAtsTheme();

    if (!glassMode) {
        return (
            <RegularAuthSimpleLayout title={title} description={description}>
                {children}
            </RegularAuthSimpleLayout>
        );
    }

    return (
        <div className="ats-auth-backdrop relative flex min-h-svh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F4F7FC] via-[#EAF1FB] to-[#E0EAF8] px-4 py-5 sm:px-6 sm:py-7 dark:from-[#060912] dark:via-[#0A1122] dark:to-[#060913]">
            {/* Multi-layer ambient lighting for Liquid Glass refraction (auto-hidden in Regular UI mode) */}
            <div
                aria-hidden="true"
                className="ats-glass-ambient pointer-events-none absolute -top-40 -left-32 h-[480px] w-[480px] rounded-full opacity-28 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="ats-glass-ambient pointer-events-none absolute -right-36 -bottom-40 h-[480px] w-[480px] rounded-full bg-cyan-400/25 blur-3xl dark:bg-indigo-500/20"
            />
            <div
                aria-hidden="true"
                className="ats-glass-ambient pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300/15 blur-3xl dark:bg-blue-500/10"
            />

            {/* Minimal Apple-inspired Top Bar */}
            <header className="relative z-20 mx-auto flex w-full max-w-[1060px] items-center justify-between gap-3">
                <Link
                    href="/"
                    className="group inline-flex items-center gap-2.5 leading-none transition hover:opacity-90"
                >
                    <AtsLogoMark className="h-9 w-9" />
                    <div>
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-[17px] font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white">
                                ApplicantTrack
                            </span>
                            <span
                                className="text-[11px] font-black tracking-[0.08em]"
                                style={{
                                    color: 'var(--ats-accent, #2563EB)',
                                }}
                            >
                                ATS
                            </span>
                        </div>
                        <p className="mt-0.5 text-[9.5px] font-semibold tracking-[0.2em] text-slate-500 uppercase dark:text-slate-400">
                            Talent &amp; HR Suite
                        </p>
                    </div>
                </Link>

                <GlassButtonGroup
                    size="sm"
                    aria-label="Display preferences"
                >
                    <GlassButtonGroupItem asChild>
                        <button
                            type="button"
                            onClick={(e) =>
                                sweepThemeChange(
                                    () => {
                                        cycleMode();
                                    },
                                    { control: e.currentTarget },
                                )
                            }
                            aria-label={`Switch theme mode (currently ${mode})`}
                            className="gap-1.5"
                        >
                            {mode === 'light' ? (
                                <Sun className="size-3.5 text-amber-500" />
                            ) : mode === 'amoled' ? (
                                <Contrast className="size-3.5 text-sky-400" />
                            ) : (
                                <Moon className="size-3.5 text-indigo-400" />
                            )}
                            <span className="capitalize">{mode}</span>
                        </button>
                    </GlassButtonGroupItem>

                    <GlassButtonGroupItem asChild>
                        <button
                            type="button"
                            onClick={() => {
                                const next = !glassMode;
                                setGlassMode(next);
                                toast.success(
                                    next
                                        ? 'Liquid Glass UI enabled.'
                                        : 'Switched to Regular UI mode.',
                                );
                            }}
                            aria-label={
                                glassMode
                                    ? 'Switch to Regular UI'
                                    : 'Enable Liquid Glass UI'
                            }
                            className="gap-1.5"
                        >
                            {glassMode ? (
                                <Sparkles className="size-3.5 text-[var(--ats-accent,#2563EB)]" />
                            ) : (
                                <Layers className="size-3.5 text-slate-500 dark:text-slate-300" />
                            )}
                            <span className="hidden sm:inline">
                                {glassMode ? 'Glass' : 'Regular'}
                            </span>
                        </button>
                    </GlassButtonGroupItem>
                </GlassButtonGroup>
            </header>

            {/* Centered Flagship Split Auth Surface */}
            <main className="relative z-10 mx-auto my-auto flex w-full max-w-[1060px] items-center justify-center py-6">
                <div className="ats-surface ats-enter grid w-full overflow-hidden rounded-[30px] border border-black/[0.08] shadow-[0_24px_70px_-24px_rgba(15,23,42,0.18)] lg:grid-cols-12 dark:border-white/[0.1] dark:shadow-[0_28px_80px_-24px_rgba(0,0,0,0.65)]">
                    {/* Left Column: Focused Auth Form */}
                    <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-12">
                        <div>
                            <div className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.07] bg-slate-100/80 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.06] dark:text-slate-300">
                                <span
                                    className="size-1.5 rounded-full"
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                />
                                Workspace Authentication
                            </div>

                            <div className="mt-5 space-y-1.5">
                                <h1 className="text-[26px] leading-tight font-bold tracking-[-0.025em] text-slate-900 sm:text-[28px] dark:text-white">
                                    {title}
                                </h1>
                                {description && (
                                    <p className="text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                                        {description}
                                    </p>
                                )}
                            </div>

                            <div className="mt-7">{children}</div>
                        </div>

                        {/* Footer Public Apply Callout */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-5 dark:border-white/[0.08]">
                            <div>
                                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                    Applying for an open position?
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Submit your application directly without an
                                    account.
                                </p>
                            </div>
                            <GlassButton
                                size="sm"
                                material="clear"
                                iconPosition="end"
                                icon={<ArrowRight className="size-3.5" />}
                                onClick={(e) =>
                                    sweepVisit('/apply', {
                                        control: e.currentTarget,
                                    })
                                }
                                className={GLASS_BTN_SUBTLE}
                            >
                                Apply Now
                            </GlassButton>
                        </div>
                    </div>

                    {/* Right Column: Full-Bleed Editorial Image Panel with Liquid Glass Showcase */}
                    <div className="relative hidden min-h-[580px] flex-col justify-between overflow-hidden p-6 lg:col-span-6 lg:flex">
                        <img
                            src="/images/ats/hero-banner.jpg"
                            alt="ApplicantTrack ATS Workspace"
                            className="absolute inset-0 h-full w-full object-cover object-center"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#071324]/92 via-[#091a30]/45 to-[#071324]/20"
                        />

                        {/* Top Floating Security Indicator */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                            <GlassCard
                                tint={0.42}
                                blur={8}
                                className="ats-auth-glass-card rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-3.5 text-emerald-400" />
                                    All Systems Operational
                                </span>
                            </GlassCard>

                            <GlassCard
                                tint={0.42}
                                blur={8}
                                className="ats-auth-glass-card rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white"
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck className="size-3.5 text-sky-300" />
                                    AES-256 Encrypted
                                </span>
                            </GlassCard>
                        </div>

                        {/* Bottom Liquid Glass Editorial Stack */}
                        <div className="relative z-10 space-y-3">
                            <GlassCard
                                tint={0.44}
                                blur={10}
                                className="ats-auth-glass-card rounded-[24px] p-5 text-white"
                            >
                                <p className="text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                                    Unified Recruiting &amp; HRIS Platform
                                </p>
                                <h2 className="mt-1.5 text-[19px] leading-snug font-bold tracking-[-0.015em] text-white">
                                    Smart hiring, proctored assessments &amp;
                                    effortless onboarding.
                                </h2>
                                <p className="mt-2 text-xs leading-relaxed text-slate-100/90">
                                    Built for high-velocity recruiting teams and
                                    candidates — real-time pipeline visibility,
                                    automated e-signatures, and encrypted
                                    document compliance.
                                </p>
                            </GlassCard>

                            <div className="grid grid-cols-3 gap-2.5">
                                {SHOWCASE_PILLARS.map((pillar) => {
                                    const Icon = pillar.icon;
                                    return (
                                        <GlassCard
                                            key={pillar.label}
                                            tint={0.42}
                                            blur={8}
                                            className="ats-auth-glass-card rounded-2xl p-3 text-white"
                                        >
                                            <Icon className="size-4 text-sky-300" />
                                            <p className="mt-2 text-xs font-bold tracking-tight text-white">
                                                {pillar.label}
                                            </p>
                                            <p className="mt-0.5 text-[10.5px] text-slate-200/80">
                                                {pillar.caption}
                                            </p>
                                        </GlassCard>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Minimal Bottom Copyright / Trust Strip */}
            <footer className="relative z-10 mx-auto flex w-full max-w-[1060px] items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>&copy; {new Date().getFullYear()} ApplicantTrack ATS</span>
                <span>Protected by enterprise RBAC &amp; encrypted PII</span>
            </footer>
        </div>
    );
}

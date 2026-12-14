import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Contrast,
    Moon,
    ShieldCheck,
    Sparkles,
    Sun,
} from 'lucide-react';
import { AtsLogoMark } from '@/components/ats-logo';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { mode, cycleMode, setGlassMode } = useAtsTheme();

    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-[#EEF3F8] to-slate-200/80 px-4 py-10 sm:px-6 dark:from-[#070B12] dark:via-[#0B111E] dark:to-[#070A12]">
            {/* Subtle Ambient Glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: 'var(--ats-accent, #2563EB)' }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
            />

            {/* Floating Top-Right Mode Switcher */}
            <div className="fixed top-4 right-4 z-20 flex items-center gap-2">
                <button
                    type="button"
                    onClick={cycleMode}
                    title={`Theme mode: ${mode} (click to switch)`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                    {mode === 'light' ? (
                        <Sun className="h-3.5 w-3.5 text-amber-500" />
                    ) : mode === 'amoled' ? (
                        <Contrast className="h-3.5 w-3.5 text-sky-400" />
                    ) : (
                        <Moon className="h-3.5 w-3.5 text-indigo-400" />
                    )}
                    <span className="capitalize">{mode}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setGlassMode(true)}
                    title="Enable Liquid Glass UI"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                    <Sparkles className="h-3.5 w-3.5 text-[var(--ats-accent,#2563EB)]" />
                    <span>Liquid Glass</span>
                </button>
            </div>

            {/* Centered Modern Split Card */}
            <div className="ats-surface relative z-10 grid w-full max-w-[980px] overflow-hidden rounded-3xl border border-slate-200/80 shadow-2xl shadow-slate-900/10 lg:grid-cols-12 dark:border-slate-800/80 dark:shadow-black/50">
                {/* Left Column: Clean Auth Form */}
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-11">
                    <div>
                        {/* Brand Logo */}
                        <Link href="/" className="inline-flex items-center gap-2.5 leading-none">
                            <AtsLogoMark className="h-9 w-9" />
                            <div>
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-lg font-extrabold tracking-[-0.03em] text-slate-900 dark:text-white">
                                        ApplicantTrack
                                    </span>
                                    <span
                                        className="text-xs font-black tracking-[0.08em]"
                                        style={{ color: 'var(--ats-accent, #2563EB)' }}
                                    >
                                        ATS
                                    </span>
                                </div>
                                <p className="mt-1 text-[9.5px] font-semibold tracking-[0.2em] text-slate-400 uppercase">
                                    Talent &amp; HR Suite
                                </p>
                            </div>
                        </Link>

                        {/* Heading */}
                        <div className="mt-8 space-y-1.5">
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    {description}
                                </p>
                            )}
                        </div>

                        {/* Form Content */}
                        <div className="mt-7">{children}</div>
                    </div>

                    {/* Footer Link */}
                    <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span>Looking for an open role?</span>
                        <Link
                            href="/apply"
                            className="inline-flex items-center gap-1 font-semibold transition hover:opacity-80"
                            style={{ color: 'var(--ats-accent, #2563EB)' }}
                        >
                            Public Apply Form
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                {/* Right Column: Full-Bleed Editorial Image Panel */}
                <div className="relative hidden min-h-[540px] overflow-hidden lg:col-span-6 lg:block">
                    <img
                        src="/images/ats/hero-banner.jpg"
                        alt="ApplicantTrack ATS Workspace"
                        className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#081726]/95 via-[#081726]/45 to-[#081726]/20"
                    />

                    {/* Top Floating Security Pill */}
                    <div className="relative z-10 flex justify-end p-6">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Enterprise Encrypted ATS
                        </span>
                    </div>

                    {/* Bottom Glass Editorial Caption */}
                    <div className="absolute inset-x-6 bottom-6 z-10 rounded-2xl border border-white/15 bg-black/45 p-5 text-white backdrop-blur-md">
                        <p className="text-[10px] font-bold tracking-[0.18em] text-amber-300 uppercase">
                            01–09 Complete Hiring &amp; HRIS
                        </p>
                        <h2 className="mt-1.5 text-lg font-bold leading-snug tracking-tight">
                            Smart hiring, proctored assessments &amp; effortless onboarding.
                        </h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-200/85">
                            Built for modern recruiting teams and candidates — real-time pipeline updates, automated e-signatures, and secure document verification.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

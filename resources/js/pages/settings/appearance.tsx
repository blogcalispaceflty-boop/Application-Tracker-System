import { Head } from '@inertiajs/react';
import { Check, Layers, Sparkles } from 'lucide-react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { GlassButton } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import { ACCENT_OPTIONS, useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    SWEEP_PALETTES,
    sweepThemeChange,
} from '@/lib/liquid-glass-theme';

export default function Appearance() {
    const { accent, setAccent, glassMode, setGlassMode } = useAtsTheme();

    const handleGlassToggle = (
        next: boolean,
        control?: Element | null,
    ) => {
        if (next === glassMode) {
            return;
        }
        sweepThemeChange(
            () => {
                setGlassMode(next);
                toast.success(
                    next
                        ? 'Liquid Glass UI enabled.'
                        : 'Switched to Regular UI mode.',
                );
            },
            {
                control,
                forceSweep: next,
            },
        );
    };

    return (
        <>
            <Head title="Display mode" />

            <section className="ats-surface space-y-8 p-6 sm:p-7">
                <div className="space-y-4">
                    <Heading
                        variant="small"
                        title="Appearance settings"
                        description="Choose how the Liquid Glass workspace looks on this browser."
                    />
                    <AppearanceTabs />
                </div>

                {/* Interface Style: Liquid Glass UI vs Regular UI */}
                <div className="space-y-4 border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Heading
                            variant="small"
                            title="Interface style"
                            description="Toggle Liquid Glass refraction and sweep animations, or switch to a crisp Regular UI."
                        />
                        <GlassButton
                            size="sm"
                            material={glassMode ? 'clear' : 'tinted'}
                            iconPosition="start"
                            icon={
                                glassMode ? (
                                    <Layers className="size-3.5" />
                                ) : (
                                    <Sparkles className="size-3.5" />
                                )
                            }
                            onClick={(e) =>
                                handleGlassToggle(!glassMode, e.currentTarget)
                            }
                            className={
                                glassMode ? GLASS_BTN_SUBTLE : GLASS_BTN_PRIMARY
                            }
                        >
                            {glassMode
                                ? 'Switch to Regular UI'
                                : 'Enable Liquid Glass'}
                        </GlassButton>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                        <button
                            type="button"
                            onClick={(e) =>
                                handleGlassToggle(true, e.currentTarget)
                            }
                            className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all duration-150 ${
                                glassMode
                                    ? 'border-[var(--ats-accent,#2563EB)] bg-[var(--ats-accent,#2563EB)]/[0.05] ring-1 ring-[var(--ats-accent,#2563EB)]/40 dark:bg-white/[0.06]'
                                    : 'border-black/[0.08] bg-white/80 hover:border-black/20 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-white/20'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--ats-accent,#2563EB)]/12 text-[var(--ats-accent,#2563EB)]">
                                    <Sparkles className="size-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                        Liquid Glass UI
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        Authentic WebGL2 glass refraction,
                                        ambient depth, and sweep transitions.
                                    </p>
                                </div>
                            </div>
                            {glassMode && (
                                <span
                                    className="flex size-6 shrink-0 items-center justify-center rounded-full text-white"
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                >
                                    <Check className="size-3.5" />
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={(e) =>
                                handleGlassToggle(false, e.currentTarget)
                            }
                            className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition-all duration-150 ${
                                !glassMode
                                    ? 'border-[var(--ats-accent,#2563EB)] bg-[var(--ats-accent,#2563EB)]/[0.05] ring-1 ring-[var(--ats-accent,#2563EB)]/40 dark:bg-white/[0.06]'
                                    : 'border-black/[0.08] bg-white/80 hover:border-black/20 dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-white/20'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-200">
                                    <Layers className="size-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                        Regular UI (Glass Off)
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                        Clean, solid surfaces with crisp borders
                                        and zero glass effects or sweeps.
                                    </p>
                                </div>
                            </div>
                            {!glassMode && (
                                <span
                                    className="flex size-6 shrink-0 items-center justify-center rounded-full text-white"
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                >
                                    <Check className="size-3.5" />
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                <div className="space-y-4 border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <Heading
                        variant="small"
                        title="Accent palette"
                        description="Personalize the workspace accent, sidebar ambiance, and sweep transitions."
                    />

                    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                        {ACCENT_OPTIONS.map((opt) => {
                            const active = accent === opt.id;
                            return (
                                <button
                                    key={opt.id}
                                    type="button"
                                    onClick={(e) => {
                                        sweepThemeChange(
                                            () => {
                                                setAccent(opt.id);
                                                toast.success(
                                                    `Accent switched to ${opt.name}`,
                                                );
                                            },
                                            {
                                                control: e.currentTarget,
                                                colors: SWEEP_PALETTES[opt.id],
                                            },
                                        );
                                    }}
                                    className={`group flex flex-col gap-3 rounded-2xl border p-4 text-left transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[var(--ats-accent,#2563EB)] focus-visible:outline-none ${
                                        active
                                            ? 'border-[var(--ats-accent,#2563EB)] bg-[var(--ats-accent,#2563EB)]/[0.05] shadow-[0_6px_20px_-8px_color-mix(in_srgb,var(--ats-accent,#2563EB)_35%,transparent)] ring-1 ring-[var(--ats-accent,#2563EB)]/40 dark:bg-white/[0.06]'
                                            : 'border-black/[0.08] bg-white/80 hover:border-black/20 hover:shadow-sm dark:border-white/[0.09] dark:bg-white/[0.03] dark:hover:border-white/20'
                                    }`}
                                >
                                    {/* Clean 3-Tone Swatch Bar */}
                                    <div className="flex h-10 w-full overflow-hidden rounded-xl ring-1 ring-black/10 dark:ring-white/10">
                                        <span
                                            className="w-1/3"
                                            style={{
                                                backgroundColor: opt.sidebar,
                                            }}
                                        />
                                        <span
                                            className="flex-1"
                                            style={{
                                                backgroundColor: opt.accent,
                                            }}
                                        />
                                        <span
                                            className="w-10"
                                            style={{
                                                backgroundColor: opt.pill,
                                            }}
                                        />
                                    </div>

                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="size-2.5 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            opt.accent,
                                                    }}
                                                />
                                                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                    {opt.name}
                                                </p>
                                            </div>
                                            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                                {opt.description}
                                            </p>
                                        </div>

                                        {active && (
                                            <span
                                                className="flex size-6 shrink-0 items-center justify-center rounded-full text-white shadow-xs"
                                                style={{
                                                    backgroundColor: opt.accent,
                                                }}
                                            >
                                                <Check className="size-3.5" />
                                            </span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>
        </>
    );
}

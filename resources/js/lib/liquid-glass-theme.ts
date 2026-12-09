import { router } from '@inertiajs/react';
import { flushSync } from 'react-dom';
import { setGlassTempo, type GlassOptics } from '@/components/liquid-glass';
import {
    sweepFrom,
    sweepPage,
    type SweepFrom,
} from '@/components/liquid-glass/glass-sweep';
import type { AtsAccentTheme } from '@/hooks/use-ats-theme';

/**
 * Centralized Liquid Glass design tokens, button material presets,
 * sweep palettes, and transition helpers for the entire ATS & HRIS suite.
 */

export const GLASS_BTN_PRIMARY =
    'bg-[var(--ats-accent,#2563EB)] text-white shadow-[0_6px_20px_-6px_color-mix(in_srgb,var(--ats-accent,#2563EB)_55%,transparent)]';

export const GLASS_BTN_DARK =
    'bg-neutral-900 text-white shadow-[0_6px_18px_-6px_rgba(15,23,42,0.35)] dark:bg-white dark:text-neutral-950';

export const GLASS_BTN_SUBTLE =
    'border border-black/[0.08] bg-white/85 text-neutral-900 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-4px_rgba(15,23,42,0.08)] dark:border-white/[0.12] dark:bg-white/[0.10] dark:text-white dark:shadow-[0_1px_0_rgba(255,255,255,0.06)]';

export const GLASS_BTN_DANGER =
    'bg-rose-600 text-white shadow-[0_6px_18px_-6px_rgba(225,29,72,0.45)]';

export const GLASS_BTN_SUCCESS =
    'bg-emerald-600 text-white shadow-[0_6px_18px_-6px_rgba(5,150,105,0.45)]';

/** Subtle shadow + crisp light/dark tint optics for GlassInput & GlassSearch so inputs never look dark in light mode */
export const GLASS_INPUT_OPTICS: GlassOptics = {
    tintColor: '#ffffff',
    shadow: 0.35,
    shadowSoftness: 2.2,
    shadowOffset: 1,
    dark: {
        tintColor: '#1e293b',
        tint: 0.68,
    },
};

export const GLASS_PANEL =
    'rounded-3xl border border-black/[0.07] bg-white/90 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_28px_-8px_rgba(15,23,42,0.06)] dark:border-white/[0.08] dark:bg-neutral-900/85 dark:shadow-[0_1px_0_rgba(255,255,255,0.04)]';

export const GLASS_PANEL_SUBTLE =
    'rounded-2xl border border-black/[0.06] bg-neutral-50/90 dark:border-white/[0.07] dark:bg-white/[0.03]';

export const SWEEP_PALETTES: Record<
    AtsAccentTheme,
    readonly [string, string, string, string]
> = {
    sapphire: ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'],
    emerald: ['#065f46', '#10b981', '#6ee7b7', '#d1fae5'],
    violet: ['#3730a3', '#6366f1', '#a5b4fc', '#e0e7ff'],
    teal: ['#115e59', '#0d9488', '#5eead4', '#ccfbf1'],
    coral: ['#9f1239', '#f43f5e', '#fda4af', '#ffe4e6'],
    gold: ['#92400e', '#d97706', '#fcd34d', '#fef3c7'],
    custom: ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff'],
};

export function getActiveSweepColors(): readonly [
    string,
    string,
    string,
    string,
] {
    if (typeof document === 'undefined') {
        return SWEEP_PALETTES.sapphire;
    }
    const accent = (document.documentElement.dataset.atsAccent ??
        'sapphire') as AtsAccentTheme;
    return SWEEP_PALETTES[accent] ?? SWEEP_PALETTES.sapphire;
}

export function isGlassModeEnabled(): boolean {
    if (typeof document === 'undefined') {
        return true;
    }
    return document.documentElement.dataset.glassMode !== 'off';
}

export function initializeLiquidGlass(): void {
    setGlassTempo('quick');
}

/**
 * Performs an Apple-inspired Liquid Glass Sweep transition when navigating
 * across major screens (e.g., Sign In -> Dashboard, Welcome -> Apply/Portal).
 * Falls back cleanly to standard Inertia navigation if sweep cannot play
 * or if Glass Mode is disabled.
 */
export function sweepVisit(
    href: string,
    options?: {
        control?: Element | null;
        from?: SweepFrom;
        colors?: readonly string[] | null;
    },
): void {
    const change = () => {
        router.visit(href);
    };

    if (!isGlassModeEnabled()) {
        change();
        return;
    }

    const origin = options?.control ? sweepFrom(options.control) : undefined;
    const at =
        origin?.at ??
        (typeof window !== 'undefined'
            ? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
            : { x: 0, y: 0 });
    const started = sweepPage({
        at,
        from: options?.from ?? 'center',
        colors: options?.colors ?? getActiveSweepColors(),
        work: Promise.resolve(),
        change,
    });

    if (!started) {
        change();
    }
}

/**
 * Plays a crisp full-screen Liquid Glass Sweep ring radiating out from the
 * clicked theme button while switching Light / Dark / AMOLED mode or accent.
 * When Glass Mode is disabled, applies the change immediately without animation.
 */
export function sweepThemeChange(
    applyChange: () => void,
    options?: {
        control?: Element | null;
        from?: SweepFrom;
        colors?: readonly string[] | null;
        forceSweep?: boolean;
    },
): void {
    if (!options?.forceSweep && !isGlassModeEnabled()) {
        applyChange();
        return;
    }

    const change = () => {
        flushSync(() => {
            applyChange();
        });
    };

    const origin = options?.control ? sweepFrom(options.control) : undefined;
    const at =
        origin?.at ??
        (typeof window !== 'undefined'
            ? { x: window.innerWidth / 2, y: window.innerHeight / 2 }
            : { x: 0, y: 0 });

    const started = sweepPage({
        at,
        under: null,
        from: options?.from ?? 'center',
        colors: options?.colors ?? getActiveSweepColors(),
        tune: { gather: 120, beat: 0 },
        work: Promise.resolve(),
        change,
    });

    if (!started) {
        applyChange();
    }
}

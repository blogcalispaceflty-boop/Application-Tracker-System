import { useCallback, useEffect, useState } from 'react';
import type { UserUiPreferences } from '@/types/auth';

export type AtsThemeMode = 'light' | 'dark' | 'amoled' | 'system';
export type AtsAccentTheme =
    | 'sapphire'
    | 'emerald'
    | 'violet'
    | 'coral'
    | 'teal'
    | 'gold'
    | 'custom';

export interface CustomThemeColors {
    accent: string;
    sidebar: string;
    pill: string;
}

const MODE_KEY = 'ats_theme_mode';
const ACCENT_KEY = 'ats_theme_accent';
const CUSTOM_KEY = 'ats_theme_custom';
const GLASS_KEY = 'ats_glass_mode';
const USER_KEY = 'ats_theme_user_id';

let activeAuthUserId: number | null = null;

function readXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function persistUiPreferencesToServer(patch: Partial<UserUiPreferences>): void {
    if (typeof window === 'undefined' || activeAuthUserId === null) {
        return;
    }

    const xsrf = readXsrfToken();
    void fetch('/settings/ui-preferences', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(xsrf ? { 'X-XSRF-TOKEN': xsrf } : {}),
        },
        body: JSON.stringify(patch),
    }).catch(() => {
        // Non-blocking background persistence; local state already applied
    });
}

export function getStoredGlassMode(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    return window.localStorage.getItem(GLASS_KEY) === 'on';
}

export function applyGlassMode(enabled: boolean): void {
    if (typeof document === 'undefined') {
        return;
    }
    document.documentElement.dataset.glassMode = enabled ? 'on' : 'off';
}

/**
 * Syncs per-user UI preferences from the authenticated user's database record
 * whenever they log in or switch accounts. Defaults to Regular UI (glass_mode = false)
 * unless the user explicitly enabled Liquid Glass.
 */
export function syncUserUiPreferences(
    userId: number | null,
    prefs?: UserUiPreferences | null,
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const previousUserId = activeAuthUserId;
    activeAuthUserId = userId;

    if (userId === null) {
        if (previousUserId !== null) {
            window.localStorage.removeItem(USER_KEY);
        }
        return;
    }

    const storedUserId = window.localStorage.getItem(USER_KEY);
    const switchedUser = storedUserId !== String(userId) || previousUserId !== userId;

    if (!switchedUser) {
        return;
    }

    const nextMode: AtsThemeMode = prefs?.mode ?? 'light';
    const nextAccent: AtsAccentTheme = prefs?.accent ?? 'sapphire';
    const nextGlass = prefs?.glass_mode === true;
    const nextCustom: CustomThemeColors =
        prefs?.custom_colors ?? DEFAULT_CUSTOM_COLORS;

    window.localStorage.setItem(USER_KEY, String(userId));
    window.localStorage.setItem(MODE_KEY, nextMode);
    window.localStorage.setItem(ACCENT_KEY, nextAccent);
    window.localStorage.setItem(GLASS_KEY, nextGlass ? 'on' : 'off');
    window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(nextCustom));

    applyAtsTheme(nextMode, nextAccent, nextCustom);
    applyGlassMode(nextGlass);
    window.dispatchEvent(new Event(THEME_SYNC_EVENT));
}

export const DEFAULT_CUSTOM_COLORS: CustomThemeColors = {
    accent: '#2563EB',
    sidebar: '#0B1221',
    pill: '#38BDF8',
};

export const ACCENT_OPTIONS: ReadonlyArray<{
    id: Exclude<AtsAccentTheme, 'custom'>;
    name: string;
    accent: string;
    sidebar: string;
    pill: string;
    description: string;
}> = [
        {
            id: 'sapphire',
            name: 'Midnight Sapphire',
            accent: '#2563EB',
            sidebar: '#0B1221',
            pill: '#38BDF8',
            description: 'Crisp sapphire blue & deep midnight navy',
        },
        {
            id: 'emerald',
            name: 'Obsidian Emerald',
            accent: '#10B981',
            sidebar: '#0A1412',
            pill: '#34D399',
            description: 'Modern emerald green & obsidian slate',
        },
        {
            id: 'violet',
            name: 'Carbon Violet',
            accent: '#6366F1',
            sidebar: '#11101D',
            pill: '#A5B4FC',
            description: 'Electric indigo & sleek carbon dark',
        },
        {
            id: 'teal',
            name: 'Nordic Teal',
            accent: '#0D9488',
            sidebar: '#0B1A1F',
            pill: '#2DD4BF',
            description: 'Refined aqua teal & deep fjord slate',
        },
        {
            id: 'coral',
            name: 'Graphite Coral',
            accent: '#F43F5E',
            sidebar: '#141218',
            pill: '#FB7185',
            description: 'Vibrant sunset coral & dark graphite',
        },
        {
            id: 'gold',
            name: 'Onyx Champagne',
            accent: '#D97706',
            sidebar: '#121110',
            pill: '#FBBF24',
            description: 'Warm luxury gold & deep onyx black',
        },
    ];

function getStoredCustomColors(): CustomThemeColors {
    if (typeof window === 'undefined') {
        return DEFAULT_CUSTOM_COLORS;
    }
    try {
        const raw = window.localStorage.getItem(CUSTOM_KEY);
        if (!raw) {
            return DEFAULT_CUSTOM_COLORS;
        }
        const parsed = JSON.parse(raw) as Partial<CustomThemeColors>;
        return {
            accent: parsed.accent || DEFAULT_CUSTOM_COLORS.accent,
            sidebar: parsed.sidebar || DEFAULT_CUSTOM_COLORS.sidebar,
            pill: parsed.pill || DEFAULT_CUSTOM_COLORS.pill,
        };
    } catch {
        return DEFAULT_CUSTOM_COLORS;
    }
}

export function applyAtsTheme(
    mode: AtsThemeMode,
    accent: AtsAccentTheme,
    customColors?: CustomThemeColors,
): void {
    if (typeof document === 'undefined') {
        return;
    }

    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    root.classList.remove('dark', 'amoled');

    if (mode === 'amoled') {
        root.classList.add('dark', 'amoled');
    } else if (mode === 'dark' || (mode === 'system' && prefersDark)) {
        root.classList.add('dark');
    }

    root.dataset.atsAccent = accent;

    const palette =
        accent === 'custom'
            ? (customColors ?? getStoredCustomColors())
            : (ACCENT_OPTIONS.find((item) => item.id === accent) ?? ACCENT_OPTIONS[0]);

    root.style.setProperty('--ats-accent', palette.accent);
    root.style.setProperty('--ats-accent-pill', palette.pill);

    if (mode === 'amoled') {
        root.style.setProperty('--ats-sidebar-bg', '#000000');
    } else {
        root.style.setProperty('--ats-sidebar-bg', palette.sidebar);
    }
}

export function initializeAtsTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    const storedMode = (window.localStorage.getItem(MODE_KEY) as AtsThemeMode | null) ?? 'light';
    const storedAccent = (window.localStorage.getItem(ACCENT_KEY) as AtsAccentTheme | null) ?? 'sapphire';
    const storedCustom = getStoredCustomColors();
    const storedGlass = getStoredGlassMode();

    applyAtsTheme(storedMode, storedAccent, storedCustom);
    applyGlassMode(storedGlass);
}

const THEME_SYNC_EVENT = 'ats-theme-changed';

export function useAtsTheme() {
    // Deterministic SSR-safe defaults; hydrated from localStorage on mount in useEffect
    // (app.blade.php inline script already applies classes/CSS vars before first paint).
    const [mode, setModeState] = useState<AtsThemeMode>('light');
    const [accent, setAccentState] = useState<AtsAccentTheme>('sapphire');
    const [customColors, setCustomColorsState] = useState<CustomThemeColors>(
        DEFAULT_CUSTOM_COLORS,
    );
    const [glassMode, setGlassModeState] = useState<boolean>(false);

    useEffect(() => {
        const handleSync = () => {
            const nextMode =
                (window.localStorage.getItem(MODE_KEY) as AtsThemeMode | null) ?? 'light';
            const nextAccent =
                (window.localStorage.getItem(ACCENT_KEY) as AtsAccentTheme | null) ?? 'sapphire';
            const nextCustom = getStoredCustomColors();
            const nextGlass = getStoredGlassMode();
            setModeState(nextMode);
            setAccentState(nextAccent);
            setCustomColorsState(nextCustom);
            setGlassModeState(nextGlass);
            applyAtsTheme(nextMode, nextAccent, nextCustom);
            applyGlassMode(nextGlass);
        };

        handleSync();

        window.addEventListener(THEME_SYNC_EVENT, handleSync);
        window.addEventListener('storage', handleSync);
        return () => {
            window.removeEventListener(THEME_SYNC_EVENT, handleSync);
            window.removeEventListener('storage', handleSync);
        };
    }, []);

    const setMode = useCallback(
        (next: AtsThemeMode) => {
            const currentAccent =
                (window.localStorage.getItem(ACCENT_KEY) as AtsAccentTheme | null) ?? accent;
            const currentCustom = getStoredCustomColors();
            setModeState(next);
            window.localStorage.setItem(MODE_KEY, next);
            applyAtsTheme(next, currentAccent, currentCustom);
            window.dispatchEvent(new Event(THEME_SYNC_EVENT));
            persistUiPreferencesToServer({ mode: next });
        },
        [accent],
    );

    const setAccent = useCallback(
        (next: AtsAccentTheme) => {
            const currentMode =
                (window.localStorage.getItem(MODE_KEY) as AtsThemeMode | null) ?? mode;
            const currentCustom = getStoredCustomColors();
            setAccentState(next);
            window.localStorage.setItem(ACCENT_KEY, next);
            applyAtsTheme(currentMode, next, currentCustom);
            window.dispatchEvent(new Event(THEME_SYNC_EVENT));
            persistUiPreferencesToServer({ accent: next });
        },
        [mode],
    );

    const updateCustomColors = useCallback(
        (next: CustomThemeColors) => {
            const currentMode =
                (window.localStorage.getItem(MODE_KEY) as AtsThemeMode | null) ?? mode;
            setCustomColorsState(next);
            setAccentState('custom');
            window.localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
            window.localStorage.setItem(ACCENT_KEY, 'custom');
            applyAtsTheme(currentMode, 'custom', next);
            window.dispatchEvent(new Event(THEME_SYNC_EVENT));
            persistUiPreferencesToServer({
                accent: 'custom',
                custom_colors: next,
            });
        },
        [mode],
    );

    const cycleMode = useCallback(() => {
        const order: AtsThemeMode[] = ['light', 'dark', 'amoled'];
        const next = order[(order.indexOf(mode) + 1) % order.length] ?? 'light';
        setMode(next);
        return next;
    }, [mode, setMode]);

    const setGlassMode = useCallback((enabled: boolean) => {
        setGlassModeState(enabled);
        window.localStorage.setItem(GLASS_KEY, enabled ? 'on' : 'off');
        applyGlassMode(enabled);
        window.dispatchEvent(new Event(THEME_SYNC_EVENT));
        persistUiPreferencesToServer({ glass_mode: enabled });
    }, []);

    const toggleGlassMode = useCallback(() => {
        const next = !getStoredGlassMode();
        setGlassMode(next);
        return next;
    }, [setGlassMode]);

    return {
        mode,
        accent,
        customColors,
        glassMode,
        setMode,
        setAccent,
        updateCustomColors,
        cycleMode,
        setGlassMode,
        toggleGlassMode,
    };
}

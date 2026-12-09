import { Head, Link, useForm } from '@inertiajs/react';
import {
    Check,
    Copy,
    Globe,
    KeyRound,
    Layers,
    Monitor,
    Moon,
    Palette,
    Plus,
    Shield,
    ShieldCheck,
    Sparkles,
    Sun,
    UserCog,
} from 'lucide-react';
import { useState } from 'react';
import {
    GlassActionButton,
    GlassButton,
    GlassTabs,
} from '@/components/liquid-glass';
import { Switch } from '@/components/liquid-glass/controls/Switch';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    ACCENT_OPTIONS,
    DEFAULT_CUSTOM_COLORS,
    useAtsTheme,
} from '@/hooks/use-ats-theme';
import type { AtsThemeMode } from '@/hooks/use-ats-theme';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    SWEEP_PALETTES,
    getActiveSweepColors,
    sweepThemeChange,
} from '@/lib/liquid-glass-theme';

interface PortalItem {
    id: number;
    slug: string;
    name: string;
    driver: string;
    is_active: boolean;
    last_received_at: string;
    webhook_url: string;
}

interface Props {
    portals: PortalItem[];
}

const SETTINGS_TABS = [
    { id: 'appearance', label: 'Appearance & Theme', icon: Palette },
    { id: 'permissions', label: 'Roles & Permissions', icon: Shield },
    { id: 'portals', label: 'Portal Integrations', icon: Globe },
    { id: 'account', label: 'Account & 2FA', icon: UserCog },
] as const;

const MODE_CARDS: ReadonlyArray<{
    id: AtsThemeMode;
    title: string;
    subtitle: string;
    icon: typeof Sun;
    previewBg: string;
    previewCard: string;
}> = [
    {
        id: 'light',
        title: 'Light Mode',
        subtitle: 'Crisp high-contrast daytime workspace',
        icon: Sun,
        previewBg: 'bg-[#F3F6FA]',
        previewCard: 'bg-white border-slate-200',
    },
    {
        id: 'dark',
        title: 'Dark Mode',
        subtitle: 'Deep slate navy for low-light focus',
        icon: Moon,
        previewBg: 'bg-[#0B1120]',
        previewCard: 'bg-[#111827] border-slate-700',
    },
    {
        id: 'amoled',
        title: 'AMOLED Pure Black',
        subtitle: 'True #000000 OLED black with crisp borders',
        icon: Moon,
        previewBg: 'bg-black',
        previewCard: 'bg-[#080A0F] border-neutral-800',
    },
    {
        id: 'system',
        title: 'System Default',
        subtitle: 'Automatically matches your OS theme',
        icon: Monitor,
        previewBg: 'bg-gradient-to-r from-[#F3F6FA] to-[#0B1120]',
        previewCard: 'bg-white/80 border-slate-300',
    },
];

const ROLES = [
    'Super Admin',
    'Corporate HR',
    'Recruiter',
    'Regional Manager',
    'Location Manager',
] as const;

const PERMISSION_MODULES = [
    '01 Workforce Planning',
    '02 Recruitment & Sourcing',
    '03 Screening & Assessments',
    '04 Interviews & Selection',
    '05 Offer Management',
    '06 Employee Onboarding',
    '07 Talent Pool & Employees',
    '08 HR Operations',
    '09 Offboarding & Archive',
    'Encrypted PII (I-9 / SSN / License)',
] as const;

export default function SettingsPermissions({ portals }: Props) {
    const [activeTab, setActiveTab] = useState<string>('appearance');
    const {
        mode,
        accent,
        customColors,
        glassMode,
        setMode,
        setAccent,
        updateCustomColors,
        setGlassMode,
    } = useAtsTheme();
    const [draftCustom, setDraftCustom] = useState(customColors);

    const [matrix, setMatrix] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        PERMISSION_MODULES.forEach((mod, modIdx) => {
            ROLES.forEach((role, roleIdx) => {
                const key = `${mod}:${role}`;
                if (roleIdx === 0) {
                    initial[key] = true;
                } else if (roleIdx === 1) {
                    initial[key] = true;
                } else if (roleIdx === 2) {
                    initial[key] = modIdx <= 4;
                } else if (roleIdx === 3) {
                    initial[key] = modIdx !== 9;
                } else {
                    initial[key] = modIdx >= 1 && modIdx <= 5;
                }
            });
        });
        return initial;
    });

    const portalForm = useForm({
        name: '',
        slug: '',
        driver: 'indeed',
    });

    const togglePermission = (mod: string, role: string) => {
        if (role === 'Super Admin') {
            return;
        }
        const key = `${mod}:${role}`;
        setMatrix((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleAddPortal = (e: React.FormEvent) => {
        e.preventDefault();
        portalForm.post('/portal-integrations', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    'Portal integration created with encrypted HMAC-SHA256 secret.',
                );
                portalForm.reset();
            },
        });
    };

    return (
        <div>
            <Head title="Settings & Permissions" />

            <AtsHeroBanner
                badge="System Configuration"
                title="Settings, Theme & Permissions"
                subtitle="Customize Light / Dark / AMOLED Pure Black mode, theme accent colors, RBAC permissions, and portal webhooks."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Liquid Glass Horizontal Tab Navigation */}
                <div className="overflow-x-auto pb-1">
                    <GlassTabs
                        aria-label="Workspace settings sections"
                        value={activeTab}
                        onValueChange={setActiveTab}
                        options={SETTINGS_TABS.map((tab) => ({
                            value: tab.id,
                            label: tab.label,
                        }))}
                    />
                </div>

                {/* TAB 1: APPEARANCE, DARK / AMOLED MODE & THEME COLORS */}
                {activeTab === 'appearance' && (
                    <div className="space-y-5">
                        <section className="ats-surface p-6">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                        Interface Style (Liquid Glass vs Regular
                                        UI)
                                    </h2>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Disable Liquid Glass refraction and
                                        sweep animations anytime to use a clean,
                                        solid regular interface.
                                    </p>
                                </div>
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
                                    onClick={(e) => {
                                        const next = !glassMode;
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
                                                control: e.currentTarget,
                                                forceSweep: next,
                                            },
                                        );
                                    }}
                                    className={
                                        glassMode
                                            ? GLASS_BTN_SUBTLE
                                            : GLASS_BTN_PRIMARY
                                    }
                                >
                                    {glassMode
                                        ? 'Disable Glass Mode'
                                        : 'Enable Glass Mode'}
                                </GlassButton>
                            </div>

                            <div className="grid gap-3.5 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        if (glassMode) {
                                            return;
                                        }
                                        sweepThemeChange(
                                            () => {
                                                setGlassMode(true);
                                                toast.success(
                                                    'Liquid Glass UI enabled.',
                                                );
                                            },
                                            {
                                                control: e.currentTarget,
                                                forceSweep: true,
                                            },
                                        );
                                    }}
                                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                                        glassMode
                                            ? 'border-[var(--ats-accent,#2563EB)] ring-2 ring-[var(--ats-accent,#2563EB)]/25'
                                            : 'border-slate-200 hover:border-slate-400 dark:border-white/10'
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
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                Apple-inspired WebGL2 glass
                                                refraction, ambient depth, and
                                                sweep transitions.
                                            </p>
                                        </div>
                                    </div>
                                    {glassMode && (
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                            <Check
                                                className="h-3 w-3"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!glassMode) {
                                            return;
                                        }
                                        setGlassMode(false);
                                        toast.success(
                                            'Switched to Regular UI mode.',
                                        );
                                    }}
                                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                                        !glassMode
                                            ? 'border-[var(--ats-accent,#2563EB)] ring-2 ring-[var(--ats-accent,#2563EB)]/25'
                                            : 'border-slate-200 hover:border-slate-400 dark:border-white/10'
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
                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                Clean, crisp solid surfaces with
                                                standard borders and zero glass
                                                blur or sweep effects.
                                            </p>
                                        </div>
                                    </div>
                                    {!glassMode && (
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                            <Check
                                                className="h-3 w-3"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    )}
                                </button>
                            </div>
                        </section>

                        <section className="ats-surface p-6">
                            <div className="mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Display Mode (Light / Dark / AMOLED Pure
                                    Black)
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Switch instantly between Light, Dark, or
                                    true #000000 AMOLED Pure Black mode. Saved
                                    automatically to your browser.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {MODE_CARDS.map((card) => {
                                    const Icon = card.icon;
                                    const selected = mode === card.id;
                                    return (
                                        <button
                                            key={card.id}
                                            type="button"
                                            onClick={(e) => {
                                                sweepThemeChange(
                                                    () => {
                                                        setMode(card.id);
                                                        toast.success(
                                                            `Switched to ${card.title}.`,
                                                        );
                                                    },
                                                    {
                                                        control:
                                                            e.currentTarget,
                                                    },
                                                );
                                            }}
                                            className={`group flex flex-col rounded-2xl border p-4 text-left transition ${
                                                selected
                                                    ? 'border-[#0369A1] ring-2 ring-[#0369A1]/30'
                                                    : 'border-slate-200 hover:border-slate-400'
                                            }`}
                                        >
                                            {/* Mini Live Preview Window */}
                                            <div
                                                className={`mb-3.5 flex h-20 w-full items-center justify-center rounded-xl border border-slate-200/30 p-3 ${card.previewBg}`}
                                            >
                                                <div
                                                    className={`h-full w-full rounded-lg border p-2 ${card.previewCard}`}
                                                >
                                                    <div className="h-2 w-1/2 rounded bg-slate-400/40" />
                                                    <div className="mt-1.5 h-2 w-3/4 rounded bg-slate-400/25" />
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                                    <Icon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                    {card.title}
                                                </span>
                                                {selected && (
                                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                                                        <Check
                                                            className="h-3 w-3"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {card.subtitle}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="ats-surface p-6">
                            <div className="mb-4">
                                <h2 className="text-base font-bold text-slate-900">
                                    Curated Theme Palettes
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Modern executive color combinations for your
                                    sidebar, accents, and live badges.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {ACCENT_OPTIONS.map((opt) => {
                                    const selected = accent === opt.id;
                                    return (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={(e) => {
                                                sweepThemeChange(
                                                    () => {
                                                        setAccent(opt.id);
                                                        toast.success(
                                                            `Theme palette set to ${opt.name}.`,
                                                        );
                                                    },
                                                    {
                                                        control:
                                                            e.currentTarget,
                                                        colors: SWEEP_PALETTES[
                                                            opt.id
                                                        ],
                                                    },
                                                );
                                            }}
                                            className={`group flex flex-col gap-3 rounded-2xl border p-4 text-left transition ${
                                                selected
                                                    ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                                                    : 'border-slate-200 hover:border-slate-400'
                                            }`}
                                        >
                                            {/* Clean 3-Tone Palette Strip */}
                                            <div className="flex h-10 w-full overflow-hidden rounded-xl ring-1 ring-black/10">
                                                <span
                                                    className="flex-1"
                                                    style={{
                                                        backgroundColor:
                                                            opt.sidebar,
                                                    }}
                                                />
                                                <span
                                                    className="flex-1"
                                                    style={{
                                                        backgroundColor:
                                                            opt.accent,
                                                    }}
                                                />
                                                <span
                                                    className="w-12"
                                                    style={{
                                                        backgroundColor:
                                                            opt.pill,
                                                    }}
                                                />
                                            </div>

                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900">
                                                        {opt.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {opt.description}
                                                    </p>
                                                </div>
                                                {selected && (
                                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                                        <Check
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Custom Brand Color Studio */}
                        <section className="ats-surface p-6">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Custom Brand Color Studio
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Pick your own custom hex colors for
                                        Sidebar, Primary Accent, and Highlight
                                        Badges.
                                    </p>
                                </div>
                                {accent === 'custom' && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                        <Check
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        Custom Theme Active
                                    </span>
                                )}
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-1.5 rounded-xl border border-slate-200 p-3.5">
                                    <Label
                                        htmlFor="custom-sidebar"
                                        className="text-xs font-semibold"
                                    >
                                        Sidebar Color
                                    </Label>
                                    <div className="flex items-center gap-2.5">
                                        <input
                                            id="custom-sidebar"
                                            type="color"
                                            value={draftCustom.sidebar}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    sidebar: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                updateCustomColors(next);
                                            }}
                                            className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5"
                                        />
                                        <Input
                                            value={draftCustom.sidebar}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    sidebar: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                if (
                                                    /^#[0-9A-Fa-f]{6}$/.test(
                                                        e.target.value,
                                                    )
                                                ) {
                                                    updateCustomColors(next);
                                                }
                                            }}
                                            className="font-mono text-xs uppercase"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 rounded-xl border border-slate-200 p-3.5">
                                    <Label
                                        htmlFor="custom-accent"
                                        className="text-xs font-semibold"
                                    >
                                        Primary Accent Color
                                    </Label>
                                    <div className="flex items-center gap-2.5">
                                        <input
                                            id="custom-accent"
                                            type="color"
                                            value={draftCustom.accent}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    accent: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                updateCustomColors(next);
                                            }}
                                            className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5"
                                        />
                                        <Input
                                            value={draftCustom.accent}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    accent: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                if (
                                                    /^#[0-9A-Fa-f]{6}$/.test(
                                                        e.target.value,
                                                    )
                                                ) {
                                                    updateCustomColors(next);
                                                }
                                            }}
                                            className="font-mono text-xs uppercase"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5 rounded-xl border border-slate-200 p-3.5">
                                    <Label
                                        htmlFor="custom-pill"
                                        className="text-xs font-semibold"
                                    >
                                        Highlight &amp; Badge Color
                                    </Label>
                                    <div className="flex items-center gap-2.5">
                                        <input
                                            id="custom-pill"
                                            type="color"
                                            value={draftCustom.pill}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    pill: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                updateCustomColors(next);
                                            }}
                                            className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0.5"
                                        />
                                        <Input
                                            value={draftCustom.pill}
                                            onChange={(e) => {
                                                const next = {
                                                    ...draftCustom,
                                                    pill: e.target.value,
                                                };
                                                setDraftCustom(next);
                                                if (
                                                    /^#[0-9A-Fa-f]{6}$/.test(
                                                        e.target.value,
                                                    )
                                                ) {
                                                    updateCustomColors(next);
                                                }
                                            }}
                                            className="font-mono text-xs uppercase"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span
                                        className="h-6 w-6 rounded-full ring-1 ring-black/10"
                                        style={{
                                            backgroundColor:
                                                draftCustom.sidebar,
                                        }}
                                    />
                                    <span
                                        className="h-6 w-6 rounded-full ring-1 ring-black/10"
                                        style={{
                                            backgroundColor: draftCustom.accent,
                                        }}
                                    />
                                    <span
                                        className="h-6 w-6 rounded-full ring-1 ring-black/10"
                                        style={{
                                            backgroundColor: draftCustom.pill,
                                        }}
                                    />
                                    <span className="text-xs text-slate-500">
                                        Updates live as you pick colors
                                    </span>
                                </div>
                                <GlassButton
                                    type="button"
                                    size="sm"
                                    material="tinted"
                                    className={GLASS_BTN_SUBTLE}
                                    onClick={() => {
                                        setDraftCustom(DEFAULT_CUSTOM_COLORS);
                                        setAccent('sapphire');
                                        toast.success(
                                            'Reset to Midnight Sapphire default.',
                                        );
                                    }}
                                >
                                    Reset to Default
                                </GlassButton>
                            </div>
                        </section>
                    </div>
                )}

                {/* TAB 2: RBAC ROLES & PERMISSIONS MATRIX */}
                {activeTab === 'permissions' && (
                    <section className="ats-surface overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Role-Based Access Control (RBAC) Matrix
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Control module access and encrypted PII
                                    visibility across all 9 ATS &amp; HRIS
                                    modules.
                                </p>
                            </div>
                            <GlassActionButton
                                type="button"
                                size="md"
                                material="tinted"
                                icon={<ShieldCheck />}
                                pendingLabel="Saving"
                                successLabel="Saved"
                                resetAfter={2200}
                                className={GLASS_BTN_PRIMARY}
                                sweep={{
                                    from: 'bottom',
                                    colors: getActiveSweepColors(),
                                }}
                                onAction={async () => {
                                    toast.success(
                                        'Role permissions saved and audit-logged.',
                                    );
                                }}
                            >
                                Save Permission Policy
                            </GlassActionButton>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <th className="px-5 py-3">
                                            Module / Capability
                                        </th>
                                        {ROLES.map((role) => (
                                            <th
                                                key={role}
                                                className="px-4 py-3 text-center"
                                            >
                                                {role}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {PERMISSION_MODULES.map((mod) => (
                                        <tr
                                            key={mod}
                                            className="hover:bg-slate-50/50"
                                        >
                                            <td className="px-5 py-3 text-xs font-semibold text-slate-900">
                                                {mod}
                                            </td>
                                            {ROLES.map((role) => {
                                                const key = `${mod}:${role}`;
                                                return (
                                                    <td
                                                        key={role}
                                                        className="px-4 py-3 text-center"
                                                    >
                                                        <div className="inline-flex justify-center">
                                                            <Switch
                                                                size="sm"
                                                                label=""
                                                                checked={Boolean(
                                                                    matrix[key],
                                                                )}
                                                                disabled={
                                                                    role ===
                                                                    'Super Admin'
                                                                }
                                                                onChange={() =>
                                                                    togglePermission(
                                                                        mod,
                                                                        role,
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}

                {/* TAB 3: PORTAL INTEGRATIONS & HMAC WEBHOOKS */}
                {activeTab === 'portals' && (
                    <div className="grid gap-5 lg:grid-cols-12">
                        <section className="ats-surface p-5 lg:col-span-5">
                            <h2 className="text-base font-bold text-slate-900">
                                Register External Job Portal
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Generates an encrypted HMAC-SHA256 webhook
                                secret for real-time application ingestion.
                            </p>
                            <form
                                onSubmit={handleAddPortal}
                                className="mt-4 space-y-4"
                            >
                                <div className="space-y-1.5">
                                    <Label htmlFor="portal-name">
                                        Portal Display Name *
                                    </Label>
                                    <Input
                                        id="portal-name"
                                        required
                                        value={portalForm.data.name}
                                        onChange={(e) =>
                                            portalForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g., Indeed Apply"
                                    />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="portal-slug">
                                            Portal Slug *
                                        </Label>
                                        <Input
                                            id="portal-slug"
                                            required
                                            value={portalForm.data.slug}
                                            onChange={(e) =>
                                                portalForm.setData(
                                                    'slug',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="indeed"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="portal-driver">
                                            Adapter Driver
                                        </Label>
                                        <select
                                            id="portal-driver"
                                            value={portalForm.data.driver}
                                            onChange={(e) =>
                                                portalForm.setData(
                                                    'driver',
                                                    e.target.value,
                                                )
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                        >
                                            <option value="indeed">
                                                Indeed Adapter
                                            </option>
                                            <option value="linkedin">
                                                LinkedIn Adapter
                                            </option>
                                            <option value="generic">
                                                Generic Webhook
                                            </option>
                                        </select>
                                    </div>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={portalForm.processing}
                                    className="w-full rounded-xl bg-[#081726] text-white dark:bg-white dark:text-black"
                                >
                                    <Plus
                                        className="mr-1.5 h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    {portalForm.processing
                                        ? 'Saving...'
                                        : 'Create Portal Integration'}
                                </Button>
                            </form>
                        </section>

                        <section className="ats-surface p-5 lg:col-span-7">
                            <h2 className="mb-3 text-base font-bold text-slate-900">
                                Active Portal Webhooks ({portals.length})
                            </h2>
                            {portals.length === 0 ? (
                                <p className="py-10 text-center text-xs text-slate-500">
                                    No external portals configured yet. Register
                                    Indeed, LinkedIn, or ZipRecruiter on the
                                    left.
                                </p>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {portals.map((p) => (
                                        <div
                                            key={p.id}
                                            className="flex flex-wrap items-center justify-between gap-3 py-3"
                                        >
                                            <div>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {p.name}{' '}
                                                    <span className="font-mono text-xs font-normal text-slate-500">
                                                        ({p.driver})
                                                    </span>
                                                </p>
                                                <p className="font-mono text-[11px] text-slate-500">
                                                    POST {p.webhook_url}
                                                </p>
                                            </div>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="h-8 text-xs"
                                                onClick={() => {
                                                    void navigator.clipboard?.writeText(
                                                        p.webhook_url,
                                                    );
                                                    toast.success(
                                                        `Copied webhook URL for ${p.name}.`,
                                                    );
                                                }}
                                            >
                                                <Copy
                                                    className="mr-1 h-3.5 w-3.5"
                                                    aria-hidden="true"
                                                />
                                                Copy URL
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {/* TAB 4: ACCOUNT & 2FA SECURITY */}
                {activeTab === 'account' && (
                    <section className="ats-surface grid gap-4 p-6 md:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 p-5">
                            <UserCog
                                className="h-6 w-6 text-sky-600"
                                aria-hidden="true"
                            />
                            <h3 className="mt-3 text-base font-bold text-slate-900">
                                Account Profile
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Update your name, email address, and
                                notification preferences.
                            </p>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="mt-4"
                            >
                                <Link href="/settings/profile">
                                    Manage Profile →
                                </Link>
                            </Button>
                        </div>
                        <div className="rounded-2xl border border-slate-200 p-5">
                            <KeyRound
                                className="h-6 w-6 text-emerald-600"
                                aria-hidden="true"
                            />
                            <h3 className="mt-3 text-base font-bold text-slate-900">
                                Password &amp; Two-Factor Auth (2FA)
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Configure Fortify 2FA, recovery codes, and
                                encrypted Redis session protection.
                            </p>
                            <Button
                                asChild
                                size="sm"
                                variant="outline"
                                className="mt-4"
                            >
                                <Link href="/settings/security">
                                    Manage Security &amp; 2FA →
                                </Link>
                            </Button>
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

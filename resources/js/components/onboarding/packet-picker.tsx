import {
    Building2,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    FileSignature,
    FileUp,
    PackageCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { GlassButton } from '@/components/liquid-glass';
import { GLASS_BTN_PRIMARY } from '@/lib/liquid-glass-theme';

export interface OnboardingPacket {
    key: string;
    group: string;
    company: string;
    label: string;
    agreement: string;
    variant: 'employee' | 'contractor';
    documents: string[];
}

export interface DigitalFormInfo {
    key: string;
    document_type: string;
    has_employer_section: boolean;
}

interface PacketPickerProps {
    packets: OnboardingPacket[];
    digitalForms: DigitalFormInfo[];
    position: string;
    activePacket: string | null;
    suggestedPacket: string | null;
    onApply: (packet: OnboardingPacket) => void;
    glass?: boolean;
}

/**
 * Temporary visibility filters requested by HR:
 * - Only show Manager packets for now (set to false to re-enable all positions).
 * - Only show Personal Data Sheet & Driver & Vehicle Information (set to null to show all documents).
 */
export const ONLY_MANAGER_PACKETS = true;

export const VISIBLE_ONBOARDING_DOCUMENTS: readonly string[] | null = [
    'Personal Data Sheet',
    'Driver & Vehicle Information',
];

function normalizeCategory(group: string): string {
    if (group.startsWith('Melrose')) {
        return 'Melrose';
    }
    if (group.startsWith('Off-Site Contractor')) {
        return 'Off-Site IC';
    }

    return group;
}

/**
 * Two-step position-wise onboarding packet picker:
 * 1) Separated Role / Property category tabs (auto-focused on the candidate's matched role)
 * 2) Clean, scannable packet cards showing company, agreement type, and digital vs upload counts.
 */
export function PacketPicker({
    packets,
    digitalForms,
    position,
    activePacket,
    suggestedPacket,
    onApply,
    glass = false,
}: PacketPickerProps) {
    const filteredPackets = useMemo(() => {
        const scoped = ONLY_MANAGER_PACKETS
            ? packets.filter(
                  (p) =>
                      p.group.toLowerCase().includes('manager') &&
                      !p.group.startsWith('Off-Site Contractor'),
              )
            : packets;

        if (!VISIBLE_ONBOARDING_DOCUMENTS) {
            return scoped;
        }

        const allowed = new Set(VISIBLE_ONBOARDING_DOCUMENTS);
        return scoped.map((p) => ({
            ...p,
            documents: p.documents.filter((d) => allowed.has(d)),
        }));
    }, [packets]);

    const categories = useMemo(() => {
        const map = new Map<string, OnboardingPacket[]>();
        filteredPackets.forEach((packet) => {
            const cat = normalizeCategory(packet.group);
            map.set(cat, [...(map.get(cat) ?? []), packet]);
        });

        return [...map.entries()];
    }, [filteredPackets]);

    const initialPacketKey =
        filteredPackets.find((p) => p.key === (activePacket ?? suggestedPacket))
            ?.key ??
        filteredPackets[0]?.key ??
        '';
    const initialPacket =
        filteredPackets.find((p) => p.key === initialPacketKey) ??
        filteredPackets[0] ??
        null;

    const [selectedCategory, setSelectedCategory] = useState<string>(
        initialPacket ? normalizeCategory(initialPacket.group) : (categories[0]?.[0] ?? ''),
    );
    const [choice, setChoice] = useState<string>(initialPacketKey);
    const [showPreview, setShowPreview] = useState(false);

    useEffect(() => {
        const nextKey = activePacket ?? suggestedPacket ?? '';
        if (!nextKey) {
            return;
        }
        const match = filteredPackets.find((p) => p.key === nextKey);
        if (match) {
            setChoice(match.key);
            setSelectedCategory(normalizeCategory(match.group));
        }
    }, [activePacket, suggestedPacket, filteredPackets]);

    const visiblePackets = useMemo(() => {
        return (
            categories.find(([cat]) => cat === selectedCategory)?.[1] ??
            categories[0]?.[1] ??
            []
        );
    }, [categories, selectedCategory]);

    const chosen = filteredPackets.find((p) => p.key === choice) ?? null;
    const suggested =
        filteredPackets.find((p) => p.key === suggestedPacket) ?? null;
    const active = filteredPackets.find((p) => p.key === activePacket) ?? null;

    const digitalNames = useMemo(
        () => new Set(digitalForms.map((f) => f.document_type)),
        [digitalForms],
    );

    const countBreakdown = (packet: OnboardingPacket) => {
        const digital = packet.documents.filter((d) =>
            digitalNames.has(d),
        ).length;

        return { digital, uploads: packet.documents.length - digital };
    };

    const handleCategoryChange = (cat: string) => {
        setSelectedCategory(cat);
        const items = categories.find(([c]) => c === cat)?.[1] ?? [];
        if (items.length > 0 && !items.some((p) => p.key === choice)) {
            setChoice(items[0].key);
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3.5 dark:border-slate-800 dark:bg-slate-950/40">
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B3B49] text-white shadow-xs">
                        <PackageCheck className="h-4 w-4" />
                    </span>
                    <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            Position Onboarding Packet
                        </h4>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Applied for{' '}
                            <strong className="text-slate-800 dark:text-slate-200">
                                {position}
                            </strong>
                            {active ? (
                                <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Loaded: {active.company} ·{' '}
                                    {active.agreement}
                                </span>
                            ) : (
                                ' · Step 1: pick a role group · Step 2: choose a packet'
                            )}
                        </p>
                    </div>
                </div>

                {suggested && suggested.key !== activePacket && (
                    glass ? (
                        <GlassButton
                            type="button"
                            size="sm"
                            material="tinted"
                            icon={<PackageCheck className="h-3.5 w-3.5" />}
                            onClick={() => {
                                setSelectedCategory(
                                    normalizeCategory(suggested.group),
                                );
                                setChoice(suggested.key);
                                onApply(suggested);
                            }}
                            className="bg-amber-500 text-white shadow-[0_6px_18px_-6px_rgba(245,158,11,0.45)]"
                        >
                            Apply Suggested ({suggested.company})
                        </GlassButton>
                    ) : (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedCategory(
                                    normalizeCategory(suggested.group),
                                );
                                setChoice(suggested.key);
                                onApply(suggested);
                            }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-[11px] font-bold text-white shadow-xs transition hover:bg-amber-600"
                        >
                            <PackageCheck className="h-3.5 w-3.5" />
                            Apply Suggested ({suggested.company})
                        </button>
                    )
                )}
            </div>

            <div className="space-y-4 p-4">
                {/* Step 1: Separated Role / Property Category Tabs */}
                <div>
                    <p className="mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        1. Select Position / Property Group
                    </p>
                    <div
                        role="tablist"
                        aria-label="Position packet groups"
                        className="flex flex-wrap gap-1.5"
                    >
                        {categories.map(([cat, items]) => {
                            const isSelected = cat === selectedCategory;
                            const hasSuggested = items.some(
                                (p) => p.key === suggestedPacket,
                            );
                            const hasActive = items.some(
                                (p) => p.key === activePacket,
                            );

                            return (
                                <button
                                    key={cat}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() => handleCategoryChange(cat)}
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                                        isSelected
                                            ? 'bg-[#0B3B49] text-white shadow-xs dark:bg-sky-600'
                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <span>{cat}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                                            isSelected
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                        }`}
                                    >
                                        {items.length}
                                    </span>
                                    {hasSuggested && !isSelected && (
                                        <span
                                            title="Suggested for this candidate"
                                            className="h-1.5 w-1.5 rounded-full bg-amber-500"
                                        />
                                    )}
                                    {hasActive && !isSelected && (
                                        <span
                                            title="Currently loaded packet"
                                            className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Step 2: Clean Separated Packet Cards for Selected Group */}
                <div>
                    <p className="mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        2. Choose Agreement Packet ({selectedCategory})
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                        {visiblePackets.map((packet) => {
                            const isSelected = packet.key === choice;
                            const isSuggested = packet.key === suggestedPacket;
                            const isActive = packet.key === activePacket;
                            const { digital, uploads } = countBreakdown(packet);

                            return (
                                <button
                                    key={packet.key}
                                    type="button"
                                    onClick={() => setChoice(packet.key)}
                                    className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                                        isSelected
                                            ? 'border-[#0B3B49] bg-sky-50/60 ring-2 ring-[#0B3B49]/15 dark:border-sky-400 dark:bg-sky-950/30 dark:ring-sky-400/20'
                                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-slate-700'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B3B49] dark:text-sky-400">
                                                    <Building2 className="h-3 w-3 shrink-0" />
                                                    {packet.company}
                                                </span>
                                                {isSuggested && (
                                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-bold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                                                        Suggested
                                                    </span>
                                                )}
                                                {isActive && (
                                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9.5px] font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                                                        Active
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs font-extrabold text-slate-900 dark:text-white">
                                                {packet.agreement}
                                            </p>
                                        </div>
                                        <span
                                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                                                isSelected
                                                    ? 'border-[#0B3B49] bg-[#0B3B49] text-white dark:border-sky-400 dark:bg-sky-500'
                                                    : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                                            }`}
                                        >
                                            {isSelected && (
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                            )}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5 text-[10.5px] dark:border-slate-800">
                                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-indigo-300">
                                            <FileSignature className="h-3 w-3" />
                                            {digital} Digital
                                        </span>
                                        {uploads > 0 && (
                                            <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                                                <FileUp className="h-3 w-3" />
                                                {uploads} Upload
                                                {uploads === 1 ? '' : 's'}
                                            </span>
                                        )}
                                        <span className="ml-auto rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                            {packet.documents.length} total
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Action Footer + Collapsible Included Docs Preview */}
                {chosen && (
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-950/50">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 dark:text-white">
                                    Selected: {chosen.company} —{' '}
                                    {chosen.agreement}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setShowPreview((v) => !v)}
                                    className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-400"
                                >
                                    {showPreview ? (
                                        <>
                                            Hide included documents
                                            <ChevronUp className="h-3.5 w-3.5" />
                                        </>
                                    ) : (
                                        <>
                                            Preview all{' '}
                                            {chosen.documents.length} included
                                            documents
                                            <ChevronDown className="h-3.5 w-3.5" />
                                        </>
                                    )}
                                </button>
                            </div>

                            {glass ? (
                                <GlassButton
                                    type="button"
                                    size="md"
                                    material="tinted"
                                    icon={<PackageCheck className="h-4 w-4" />}
                                    onClick={() => onApply(chosen)}
                                    className={GLASS_BTN_PRIMARY}
                                >
                                    Load Packet ({chosen.documents.length} Docs)
                                </GlassButton>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => onApply(chosen)}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0B3B49] px-4 text-xs font-bold text-white shadow-xs transition hover:bg-[#082c36]"
                                >
                                    <PackageCheck className="h-3.5 w-3.5" />
                                    Load Packet ({chosen.documents.length} Docs)
                                </button>
                            )}
                        </div>

                        {showPreview && (
                            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3 dark:border-slate-800">
                                {chosen.documents.map((doc, index) => (
                                    <span
                                        key={doc}
                                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold ${
                                            digitalNames.has(doc)
                                                ? 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:ring-indigo-800'
                                                : 'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700'
                                        }`}
                                    >
                                        <span className="font-mono text-[9px] opacity-55">
                                            {index + 1}.
                                        </span>
                                        {digitalNames.has(doc) && (
                                            <FileSignature className="h-3 w-3" />
                                        )}
                                        {doc}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

/** Small badge marking a checklist item that is filled & e-signed online. */
export function DigitalFormBadge() {
    return (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 ring-1 ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800">
            <FileSignature className="h-3 w-3" /> Digital Form
        </span>
    );
}

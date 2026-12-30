import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface MultiSelectPropertyOption {
    id: number;
    name: string;
    city: string;
    state: string;
    is_active: boolean;
}

interface PropertyMultiSelectProps {
    properties: MultiSelectPropertyOption[];
    selectedIds: number[];
    onChange: (nextIds: number[]) => void;
    placeholder?: string;
}

export function PropertyMultiSelect({
    properties,
    selectedIds,
    onChange,
    placeholder = 'Select one or more properties...',
}: PropertyMultiSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement | null>(null);
    const searchInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!open) {
            return;
        }
        searchInputRef.current?.focus();

        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    const selectedProperties = useMemo(
        () => properties.filter((p) => selectedIds.includes(p.id)),
        [properties, selectedIds],
    );

    const filteredProperties = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            return properties;
        }
        return properties.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.city.toLowerCase().includes(q) ||
                p.state.toLowerCase().includes(q),
        );
    }, [properties, query]);

    const toggleId = (id: number) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter((item) => item !== id));
        } else {
            onChange([...selectedIds, id]);
        }
    };

    const removeId = (id: number, e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(selectedIds.filter((item) => item !== id));
    };

    return (
        <div ref={containerRef} className="relative">
            {/* Dropdown Trigger */}
            <div
                role="button"
                tabIndex={0}
                aria-expanded={open}
                aria-haspopup="listbox"
                onClick={() => setOpen((prev) => !prev)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpen((prev) => !prev);
                    }
                }}
                className="flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-slate-300 bg-[#ffffff] px-2.5 py-1.5 text-sm shadow-xs transition hover:border-slate-400 focus:border-[var(--ats-accent,#2563EB)] focus:ring-2 focus:ring-[var(--ats-accent,#2563EB)]/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
            >
                <div className="flex flex-1 flex-wrap items-center gap-1.5">
                    {selectedProperties.length === 0 ? (
                        <span className="px-1 text-sm text-slate-400 dark:text-slate-400">
                            {placeholder}
                        </span>
                    ) : (
                        selectedProperties.map((p) => (
                            <span
                                key={p.id}
                                className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-800 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-200"
                            >
                                <span className="max-w-[180px] truncate">
                                    {p.name}
                                </span>
                                <button
                                    type="button"
                                    aria-label={`Remove ${p.name}`}
                                    onClick={(e) => removeId(p.id, e)}
                                    className="rounded-sm p-0.5 text-sky-700 transition hover:bg-sky-200/70 dark:text-sky-300 dark:hover:bg-sky-400/20"
                                >
                                    <X className="h-3 w-3" aria-hidden="true" />
                                </button>
                            </span>
                        ))
                    )}
                </div>

                <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                />
            </div>

            {/* Dropdown Panel */}
            {open && (
                <div
                    role="listbox"
                    aria-multiselectable="true"
                    className="absolute right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-[#ffffff] shadow-xl shadow-slate-900/15 dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-black/60"
                >
                    {/* Search Bar */}
                    <div className="border-b border-slate-200/80 p-2 dark:border-slate-800">
                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search properties by name, city, or state..."
                                className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[var(--ats-accent,#2563EB)] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
                            />
                            {query && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setQuery('')}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                >
                                    <X className="h-3 w-3" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        <div className="mt-2 flex items-center justify-between px-0.5 text-[11px]">
                            <span className="font-semibold text-slate-500 dark:text-slate-400">
                                {selectedIds.length} selected
                            </span>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        onChange(
                                            properties
                                                .filter((p) => p.is_active)
                                                .map((p) => p.id),
                                        )
                                    }
                                    className="font-semibold text-[#0369A1] hover:underline dark:text-sky-400"
                                >
                                    Select all active
                                </button>
                                {selectedIds.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => onChange([])}
                                        className="font-semibold text-slate-500 hover:underline dark:text-slate-300"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Property Options List */}
                    <div className="max-h-52 overflow-y-auto p-1.5">
                        {filteredProperties.length === 0 ? (
                            <p className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                                No matching properties found.
                            </p>
                        ) : (
                            filteredProperties.map((p) => {
                                const isSelected = selectedIds.includes(p.id);
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => toggleId(p.id)}
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${isSelected
                                                ? 'bg-sky-50 text-slate-900 dark:bg-sky-500/15 dark:text-slate-100'
                                                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/80'
                                            }`}
                                    >
                                        <span className="min-w-0">
                                            <span className="block truncate font-semibold">
                                                {p.name}
                                                {!p.is_active
                                                    ? ' (Inactive)'
                                                    : ''}
                                            </span>
                                            <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                {p.city}, {p.state}
                                            </span>
                                        </span>
                                        <span
                                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${isSelected
                                                    ? 'border-[var(--ats-accent,#2563EB)] bg-[var(--ats-accent,#2563EB)] text-white'
                                                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                                                }`}
                                        >
                                            {isSelected && (
                                                <Check
                                                    className="h-3 w-3"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

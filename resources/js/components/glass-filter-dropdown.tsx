import { Check, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    GlassDropdownMenu,
    GlassDropdownMenuContent,
    GlassDropdownMenuItem,
    GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu';
import { GLASS_BTN_SUBTLE } from '@/lib/liquid-glass-theme';

export interface GlassFilterOption {
    value: string;
    label: string;
}

export function GlassFilterDropdown({
    value,
    onValueChange,
    options,
    placeholder,
    icon,
    ariaLabel,
    className = '',
}: {
    value: string;
    onValueChange: (value: string) => void;
    options: GlassFilterOption[];
    placeholder: string;
    icon?: ReactNode;
    ariaLabel: string;
    className?: string;
}) {
    const selected = options.find((opt) => opt.value === value);
    const label = selected?.label ?? placeholder;

    return (
        <GlassDropdownMenu>
            <GlassDropdownMenuTrigger
                aria-label={ariaLabel}
                className={`h-10 justify-between gap-2 px-4 text-xs font-semibold ${GLASS_BTN_SUBTLE} ${className}`}
            >
                <span className="flex min-w-0 items-center gap-2">
                    {icon && (
                        <span className="shrink-0 opacity-60">{icon}</span>
                    )}
                    <span className="truncate">{label}</span>
                </span>
                <ChevronDown className="size-3.5 shrink-0 opacity-55" />
            </GlassDropdownMenuTrigger>
            <GlassDropdownMenuContent align="start" className="min-w-48">
                {options.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                        <GlassDropdownMenuItem
                            key={opt.value}
                            onSelect={() => onValueChange(opt.value)}
                            className="justify-between text-xs"
                        >
                            <span className="truncate">{opt.label}</span>
                            {isSelected && (
                                <Check className="size-3.5 shrink-0 text-[var(--ats-accent,#2563EB)]" />
                            )}
                        </GlassDropdownMenuItem>
                    );
                })}
            </GlassDropdownMenuContent>
        </GlassDropdownMenu>
    );
}


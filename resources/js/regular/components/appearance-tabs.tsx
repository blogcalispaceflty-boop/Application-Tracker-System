import type { LucideIcon } from 'lucide-react';
import { Circle, Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { AtsThemeMode } from '@/hooks/use-ats-theme';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { mode, setMode } = useAtsTheme();

    const tabs: { value: AtsThemeMode; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'amoled', icon: Circle, label: 'AMOLED' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div
            className={cn(
                'inline-flex flex-wrap gap-1 rounded-xl bg-muted p-1',
                className,
            )}
            role="group"
            aria-label="Display mode"
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <button
                    key={value}
                    type="button"
                    aria-pressed={mode === value}
                    onClick={() => setMode(value)}
                    className={cn(
                        'flex min-h-10 items-center rounded-lg px-3.5 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                        mode === value
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    <Icon className="-ml-1 size-4" aria-hidden="true" />
                    <span className="ml-1.5 text-sm">{label}</span>
                </button>
            ))}
        </div>
    );
}

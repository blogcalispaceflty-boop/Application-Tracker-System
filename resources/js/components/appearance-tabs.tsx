import type { HTMLAttributes } from 'react';
import { useRef } from 'react';
import { GlassTabs } from '@/components/liquid-glass';
import type { AtsThemeMode } from '@/hooks/use-ats-theme';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import { sweepThemeChange } from '@/lib/liquid-glass-theme';
import { cn } from '@/lib/utils';
import RegularAppearanceToggleTab from '@/regular/components/appearance-tabs';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { mode, setMode, glassMode } = useAtsTheme();
    const containerRef = useRef<HTMLDivElement>(null);

    if (!glassMode) {
        return (
            <RegularAppearanceToggleTab className={className} {...props} />
        );
    }

    return (
        <div
            ref={containerRef}
            className={cn('inline-flex', className)}
            {...props}
        >
            <GlassTabs
                aria-label="Display mode"
                value={mode}
                onValueChange={(value) =>
                    sweepThemeChange(() => setMode(value as AtsThemeMode), {
                        control: containerRef.current,
                    })
                }
                options={[
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'amoled', label: 'AMOLED' },
                    { value: 'system', label: 'System' },
                ]}
            />
        </div>
    );
}

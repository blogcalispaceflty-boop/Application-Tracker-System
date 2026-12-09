import type { HTMLAttributes } from 'react';
import { useRef } from 'react';
import { GlassTabs } from '@/components/liquid-glass';
import type { AtsThemeMode } from '@/hooks/use-ats-theme';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import { sweepThemeChange } from '@/lib/liquid-glass-theme';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { mode, setMode } = useAtsTheme();
    const containerRef = useRef<HTMLDivElement>(null);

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

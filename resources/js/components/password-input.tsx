import { Eye, EyeOff } from 'lucide-react';
import type { Ref } from 'react';
import { useState } from 'react';
import {
    GlassInput,
    type GlassInputProps,
} from '@/components/liquid-glass/glass-input';
import { GLASS_INPUT_OPTICS } from '@/lib/liquid-glass-theme';
import { cn } from '@/lib/utils';

export default function PasswordInput({
    className,
    ref,
    start,
    size = 'md',
    ...props
}: Omit<GlassInputProps, 'type' | 'end'> & {
    ref?: Ref<HTMLInputElement>;
}) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <GlassInput
            type={showPassword ? 'text' : 'password'}
            clearable={false}
            size={size}
            optics={GLASS_INPUT_OPTICS}
            start={start}
            className={cn('w-full', className)}
            ref={ref}
            end={
                <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center justify-center rounded-full p-1 opacity-70 transition hover:opacity-100 focus-visible:ring-2 focus-visible:ring-[#3291FF] focus-visible:outline-none"
                    aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                    }
                    tabIndex={-1}
                >
                    {showPassword ? (
                        <EyeOff className="size-4" />
                    ) : (
                        <Eye className="size-4" />
                    )}
                </button>
            }
            {...props}
        />
    );
}

import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast as sonnerToast } from 'sonner';
import { toast as glassToast } from '@/components/liquid-glass/glass-toast';
import { isGlassModeEnabled } from '@/lib/liquid-glass-theme';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            const activeToast = isGlassModeEnabled() ? glassToast : sonnerToast;

            if (data.type === 'success') {
                activeToast.success(data.message);
            } else if (data.type === 'error') {
                activeToast.error(data.message);
            } else if (data.type === 'warning') {
                activeToast.warning(data.message);
            } else {
                activeToast.info(data.message);
            }
        });
    }, []);
}

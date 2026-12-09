import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from '@/components/liquid-glass/glass-toast';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            const data = flash?.toast as FlashToast | undefined;

            if (!data) {
                return;
            }

            if (data.type === 'success') {
                toast.success(data.message);
            } else if (data.type === 'error') {
                toast.error(data.message);
            } else if (data.type === 'warning') {
                toast.warning(data.message);
            } else {
                toast.info(data.message);
            }
        });
    }, []);
}

import { useAtsTheme } from '@/hooks/use-ats-theme';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    const { mode } = useAtsTheme();

    useFlashToast();

    return (
        <Sonner
            theme={mode === 'light' ? 'light' : 'dark'}
            className="toaster group ats-toaster"
            position="bottom-right"
            closeButton
            toastOptions={{
                classNames: {
                    toast: 'ats-toast-card',
                    title: 'ats-toast-title',
                    description: 'ats-toast-description',
                    actionButton: 'ats-toast-action',
                    cancelButton: 'ats-toast-cancel',
                    closeButton: 'ats-toast-close',
                },
            }}
            {...props}
        />
    );
}

export { Toaster };

import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeAtsTheme } from '@/hooks/use-ats-theme';
import AppLayout from '@/layouts/app-layout';
import AtsLayout from '@/layouts/ats-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import type { Auth } from '@/types';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name, page) => {
        switch (true) {
            case name === 'welcome' ||
                name.startsWith('apply/') ||
                name.startsWith('portal/'):
                return null;
            case name === 'dashboard' || name.startsWith('ats/'):
                return AtsLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return (page.props.auth as Auth | undefined)?.user.role ===
                    'candidate'
                    ? SettingsLayout
                    : [AtsLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// Restore saved ATS light / dark / AMOLED mode and accent theme on load
initializeAtsTheme();

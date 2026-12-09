import { createInertiaApp } from '@inertiajs/react';
import { GlassToaster } from '@/components/liquid-glass/glass-toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeAtsTheme } from '@/hooks/use-ats-theme';
import AppLayout from '@/layouts/app-layout';
import AtsLayout from '@/layouts/ats-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { initializeLiquidGlass } from '@/lib/liquid-glass-theme';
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
                <GlassToaster
                    side="bottom"
                    align="end"
                    maxVisible={3}
                    offset={20}
                    title="Notifications"
                />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#0a6cff',
    },
});

// Restore saved ATS light / dark / AMOLED mode, accent theme, and Liquid Glass tempo on load
initializeAtsTheme();
initializeLiquidGlass();

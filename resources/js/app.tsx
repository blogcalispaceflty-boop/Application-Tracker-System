import {
    createInertiaApp,
    router,
    type ResolvedComponent,
} from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { GlassToaster } from '@/components/liquid-glass/glass-toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
    initializeAtsTheme,
    syncUserUiPreferences,
    useAtsTheme,
} from '@/hooks/use-ats-theme';
import AppLayout from '@/layouts/app-layout';
import AtsLayout from '@/layouts/ats-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { initializeLiquidGlass } from '@/lib/liquid-glass-theme';
import type { Auth } from '@/types';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

type PageModule = {
    default: ResolvedComponent;
};

const glassPages = import.meta.glob<PageModule>('./pages/**/*.tsx');
const regularPages = import.meta.glob<PageModule>('./regular/pages/**/*.tsx');
const dualPageCache = new Map<string, ResolvedComponent>();

async function resolveDualPage(name: string): Promise<ResolvedComponent> {
    const cached = dualPageCache.get(name);
    if (cached) {
        return cached;
    }

    const glassLoader = glassPages[`./pages/${name}.tsx`];
    const regularLoader = regularPages[`./regular/pages/${name}.tsx`];

    if (!glassLoader) {
        throw new Error(`Page not found: ./pages/${name}.tsx`);
    }

    const [glassMod, regularMod] = await Promise.all([
        glassLoader(),
        regularLoader ? regularLoader() : Promise.resolve(null),
    ]);

    const GlassPage = glassMod.default;
    const RegularPage = regularMod?.default ?? null;

    const DualPage: ResolvedComponent = function DualPage(
        props: Record<string, unknown>,
    ) {
        const { glassMode } = useAtsTheme();
        const authUser = (props.auth as Auth | undefined)?.user ?? null;

        useEffect(() => {
            syncUserUiPreferences(
                authUser?.id ?? null,
                authUser?.ui_preferences ?? null,
            );
        }, [authUser?.id, authUser?.ui_preferences]);

        if (!glassMode && RegularPage) {
            return <RegularPage {...props} />;
        }
        return <GlassPage {...props} />;
    };

    DualPage.layout = GlassPage.layout;
    dualPageCache.set(name, DualPage);

    return DualPage;
}

function ActiveToaster() {
    const { glassMode } = useAtsTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    if (!glassMode) {
        return <Toaster position="bottom-right" richColors />;
    }

    return (
        <GlassToaster
            side="bottom"
            align="end"
            maxVisible={3}
            offset={20}
            title="Notifications"
        />
    );
}

const globalState = globalThis as typeof globalThis & {
    __atsInertiaBooted?: boolean;
};

if (!globalState.__atsInertiaBooted) {
    globalState.__atsInertiaBooted = true;

    void createInertiaApp({
        title: (title) => (title ? `${title} - ${appName}` : appName),
        resolve: resolveDualPage,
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
        withApp(app: ReactNode) {
            return (
                <TooltipProvider delayDuration={0}>
                    {app}
                    <ActiveToaster />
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

    // Keep per-user UI preferences synced across Inertia login/logout navigations
    router.on('success', (event) => {
        const authUser =
            (event.detail.page.props.auth as Auth | undefined)?.user ?? null;
        syncUserUiPreferences(
            authUser?.id ?? null,
            authUser?.ui_preferences ?? null,
        );
    });
}

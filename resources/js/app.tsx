import {
    createInertiaApp,
    router,
    type ResolvedComponent,
} from '@inertiajs/react';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import {
    getStoredGlassMode,
    initializeAtsTheme,
    syncUserUiPreferences,
    useAtsTheme,
} from '@/hooks/use-ats-theme';
import AuthLayout from '@/layouts/auth-layout';
import type { Auth } from '@/types';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const AppLayout = lazy(() => import('@/layouts/app-layout'));
const AtsLayout = lazy(() => import('@/layouts/ats-layout'));
const SettingsLayout = lazy(() => import('@/layouts/settings/layout'));
const GlassToaster = lazy(async () => {
    const [toaster, { setGlassTempo }] = await Promise.all([
        import('@/components/liquid-glass/glass-toast'),
        import('@/components/liquid-glass/engine'),
    ]);
    setGlassTempo('quick');

    return toaster;
});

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

    const startInGlass = !regularLoader || getStoredGlassMode();
    const initialPage = (await (startInGlass ? glassLoader() : regularLoader())).default;
    const GlassPage = startInGlass ? initialPage : lazy(glassLoader);
    const RegularPage = regularLoader
        ? startInGlass ? lazy(regularLoader) : initialPage
        : null;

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

        const Page = !glassMode && RegularPage ? RegularPage : GlassPage;

        return <Page {...props} />;
    };

    DualPage.layout = initialPage.layout;
    dualPageCache.set(name, DualPage);

    return DualPage;
}

function ActiveToaster() {
    const { glassMode, mode } = useAtsTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    if (!glassMode) {
        return (
            <Toaster
                position="bottom-right"
                richColors
                theme={mode === 'light' ? 'light' : 'dark'}
            />
        );
    }

    return (
        <Suspense>
            <GlassToaster
                side="bottom"
                align="end"
                maxVisible={3}
                offset={20}
                title="Notifications"
            />
        </Suspense>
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
                    name.startsWith('portal/') ||
                    name.startsWith('onboarding-forms/'):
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
                    <Suspense>{app}</Suspense>
                    <ActiveToaster />
                </TooltipProvider>
            );
        },
        progress: {
            color: '#0a6cff',
        },
    });

    // Restore saved ATS light / dark / AMOLED mode and accent theme on load.
    initializeAtsTheme();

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

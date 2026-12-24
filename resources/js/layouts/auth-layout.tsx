import { lazy, Suspense } from 'react';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import RegularAuthLayout from '@/regular/layouts/auth/auth-simple-layout';

const GlassAuthLayout = lazy(() => import('@/layouts/auth/auth-simple-layout'));

export default function AuthLayout({
    title = '',
    description = '',
    children,
}: {
    title?: string;
    description?: string;
    children: React.ReactNode;
}) {
    const { glassMode } = useAtsTheme();
    const Layout = glassMode ? GlassAuthLayout : RegularAuthLayout;

    return (
        <Suspense>
            <Layout title={title} description={description}>
                {children}
            </Layout>
        </Suspense>
    );
}

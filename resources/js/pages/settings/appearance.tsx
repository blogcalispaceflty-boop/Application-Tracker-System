import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';

export default function Appearance() {
    return (
        <>
            <Head title="Display mode" />

            <section className="ats-surface space-y-6 p-5 sm:p-6">
                <Heading
                    variant="small"
                    title="Appearance settings"
                    description="Choose how the workspace looks on this browser."
                />
                <AppearanceTabs />
            </section>
        </>
    );
}

import { Head } from '@inertiajs/react';
import { Check, Layers, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { useAtsTheme } from '@/hooks/use-ats-theme';

export default function Appearance() {
    const { glassMode, setGlassMode } = useAtsTheme();

    const enableGlass = () => {
        setGlassMode(true);
        toast.success('Liquid Glass UI enabled.');
    };

    return (
        <>
            <Head title="Display mode" />

            <section className="ats-surface space-y-6 p-5 sm:p-6">
                <div className="space-y-4">
                    <Heading
                        variant="small"
                        title="Appearance settings"
                        description="Choose how the workspace looks on this browser."
                    />
                    <AppearanceTabs />
                </div>

                <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Heading
                            variant="small"
                            title="Interface style"
                            description="Switch between Regular UI and Apple-inspired Liquid Glass UI."
                        />
                        <Button
                            type="button"
                            size="sm"
                            onClick={enableGlass}
                            style={{
                                backgroundColor: 'var(--ats-accent, #2563EB)',
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl text-white hover:opacity-95"
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Enable Liquid Glass UI
                        </Button>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-2">
                        <button
                            type="button"
                            onClick={enableGlass}
                            className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                                glassMode
                                    ? 'border-[#0369A1] ring-2 ring-[#0369A1]/30'
                                    : 'border-slate-200 hover:border-slate-400 dark:border-slate-800'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-sky-400">
                                    <SlidersHorizontal className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                        Liquid Glass UI
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        WebGL2 glass refraction, fluid controls,
                                        and sweep animations.
                                    </p>
                                </div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setGlassMode(false)}
                            className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                                !glassMode
                                    ? 'border-[#0369A1] ring-2 ring-[#0369A1]/30'
                                    : 'border-slate-200 hover:border-slate-400 dark:border-slate-800'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                    <Layers className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                        Regular UI (Classic)
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Clean, classic ATS interface with crisp
                                        solid surfaces.
                                    </p>
                                </div>
                            </div>
                            {!glassMode && (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                                    <Check className="h-3 w-3" />
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </section>
        </>
    );
}

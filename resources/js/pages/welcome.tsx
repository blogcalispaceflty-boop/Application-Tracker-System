import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Briefcase,
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    FileSignature,
    Moon,
    ShieldCheck,
    Sun,
    UserPlus,
} from 'lucide-react';
import { AtsBrandLogo } from '@/components/ats-logo';
import { GlassButton, GlassCard } from '@/components/liquid-glass';
import {
    GlassAccordion,
    GlassAccordionContent,
    GlassAccordionItem,
    GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion';
import { useAtsTheme } from '@/hooks/use-ats-theme';
import {
    GLASS_BTN_PRIMARY,
    GLASS_BTN_SUBTLE,
    sweepThemeChange,
    sweepVisit,
} from '@/lib/liquid-glass-theme';
import { dashboard, login } from '@/routes';
import type { Auth } from '@/types';

const CAPABILITIES = [
    {
        icon: Briefcase,
        title: 'Multi-Portal Requisitions',
        description:
            'Publish roles across Indeed, LinkedIn, and ZipRecruiter with real-time HMAC-verified application ingestion.',
    },
    {
        icon: ClipboardCheck,
        title: 'Proctored Assessments',
        description:
            'Automated skills evaluations with timed sessions, anti-tab-switch monitoring, and instant scoring.',
    },
    {
        icon: Calendar,
        title: 'Structured Interviews',
        description:
            'Coordinate panel interviews, hiring manager scorecards, and live candidate stage progression.',
    },
    {
        icon: FileSignature,
        title: 'Digital Offers & Onboarding',
        description:
            'Send e-signature offer letters and transition accepted candidates seamlessly into I-9 & W-4 onboarding.',
    },
];

const FAQ_ITEMS = [
    {
        value: 'apply',
        question: 'How do candidates apply for open positions?',
        answer: 'Candidates can submit an application directly through the Public Employment Application Form without creating an account first. Once submitted, they receive portal access to track progress, take assessments, and sign offers.',
    },
    {
        value: 'security',
        question: 'How is candidate PII and compliance data protected?',
        answer: 'Sensitive candidate fields, SSNs, and uploaded onboarding documents are encrypted at rest with full audit trails and role-based access control.',
    },
    {
        value: 'themes',
        question: 'Does the workspace support Light, Dark, and AMOLED modes?',
        answer: 'Yes. Every screen, dialog, search bar, and interactive Liquid Glass control adapts dynamically to Light, Dark, AMOLED Pure Black, and custom accent palettes.',
    },
];

export default function Welcome() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const { mode, cycleMode } = useAtsTheme();

    return (
        <>
            <Head title="ApplicantTrack ATS — Modern Talent & HR Suite" />

            <div className="relative min-h-screen overflow-hidden bg-[#f2f5fa] text-slate-900 dark:bg-[#070b14] dark:text-slate-100">
                {/* Ambient colour mesh so clear Liquid Glass bends colour */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
                >
                    <span className="absolute -top-32 -left-24 size-[520px] rounded-full bg-blue-500/20 blur-3xl dark:bg-blue-600/20" />
                    <span className="absolute top-1/3 -right-32 size-[480px] rounded-full bg-cyan-400/20 blur-3xl dark:bg-sky-500/15" />
                    <span className="absolute -bottom-40 left-1/3 size-[520px] rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-600/15" />
                </div>

                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-white/70 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#090e1a]/75">
                    <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
                        <Link href="/" className="shrink-0">
                            <AtsBrandLogo
                                variant={mode === 'light' ? 'light' : 'dark'}
                                subtitle="Talent & HR Suite"
                            />
                        </Link>

                        <nav className="flex items-center gap-2">
                            <GlassButton
                                size="md"
                                material="tinted"
                                aria-label="Switch theme mode"
                                className={`w-10 !px-0 ${GLASS_BTN_SUBTLE}`}
                                onClick={(e) =>
                                    sweepThemeChange(
                                        () => {
                                            cycleMode();
                                        },
                                        { control: e.currentTarget },
                                    )
                                }
                            >
                                {mode === 'light' ? (
                                    <Sun className="text-amber-500" />
                                ) : (
                                    <Moon className="text-sky-400" />
                                )}
                            </GlassButton>

                            <GlassButton
                                size="md"
                                material="tinted"
                                className={GLASS_BTN_SUBTLE}
                                onClick={(e) =>
                                    sweepVisit('/screening-form', {
                                        control: e.currentTarget,
                                    })
                                }
                            >
                                Apply Now
                            </GlassButton>

                            {auth.user ? (
                                <GlassButton
                                    size="md"
                                    material="tinted"
                                    icon={<ArrowRight />}
                                    className={GLASS_BTN_PRIMARY}
                                    onClick={(e) =>
                                        sweepVisit(dashboard().url, {
                                            control: e.currentTarget,
                                        })
                                    }
                                >
                                    Dashboard
                                </GlassButton>
                            ) : (
                                <GlassButton
                                    size="md"
                                    material="tinted"
                                    icon={<ArrowRight />}
                                    className={GLASS_BTN_PRIMARY}
                                    onClick={(e) =>
                                        sweepVisit(login().url, {
                                            control: e.currentTarget,
                                        })
                                    }
                                >
                                    Sign In
                                </GlassButton>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="mx-auto max-w-6xl space-y-20 px-5 py-14 sm:px-8 sm:py-20">
                    <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#081726] p-8 text-white shadow-2xl sm:p-14">
                        <img
                            src="/images/ats/hero-banner.webp"
                            alt="ApplicantTrack ATS Hero"
                            className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-55"
                        />
                        <div
                            aria-hidden="true"
                            className="absolute inset-0 -z-10 bg-gradient-to-br from-[#081726]/95 via-[#0b2340]/80 to-[#0a6cff]/45"
                        />

                        <div className="grid items-center gap-10 lg:grid-cols-12">
                            <div className="space-y-6 lg:col-span-7">
                                <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-sky-200 uppercase">
                                        <span
                                            className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                                            aria-hidden="true"
                                        />
                                        01–09 Recruiting &amp; HRIS Platform
                                    </span>
                                </div>

                                <h1 className="text-3xl leading-[1.08] font-extrabold tracking-tight text-balance sm:text-5xl">
                                    Hiring &amp; onboarding, sculpted in{' '}
                                    <span className="bg-gradient-to-r from-sky-300 via-white to-cyan-200 bg-clip-text text-transparent">
                                        Liquid Glass.
                                    </span>
                                </h1>

                                <p className="max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                                    Manage job requisitions, proctored
                                    assessments, structured interviews, digital
                                    offer letters, and employee onboarding from
                                    one unified, high-clarity workspace.
                                </p>

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <GlassButton
                                        size="lg"
                                        tint={0.3}
                                        icon={<ArrowRight />}
                                        onClick={(e) =>
                                            sweepVisit(
                                                auth.user
                                                    ? dashboard().url
                                                    : login().url,
                                                { control: e.currentTarget },
                                            )
                                        }
                                    >
                                        {auth.user
                                            ? 'Open Workspace'
                                            : 'Sign In to ATS'}
                                    </GlassButton>
                                    <GlassButton
                                        size="lg"
                                        tint={0.18}
                                        icon={<UserPlus />}
                                        iconPosition="start"
                                        onClick={(e) =>
                                            sweepVisit('/screening-form', {
                                                control: e.currentTarget,
                                            })
                                        }
                                    >
                                        Candidate Application
                                    </GlassButton>
                                </div>
                            </div>

                            {/* Featured GlassCard Status Panel over Hero Image */}
                            <div className="lg:col-span-5">
                                <GlassCard
                                    tint={0.42}
                                    blur={10}
                                    className="rounded-3xl p-6 text-white"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-sky-200 uppercase">
                                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                                            Enterprise Suite
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                                            <ShieldCheck className="size-3.5" />
                                            Encrypted
                                        </span>
                                    </div>

                                    <div className="mt-5 space-y-3">
                                        {[
                                            'Real-time Pipeline & Stage Sync',
                                            'Proctored Candidate Assessments',
                                            'One-Click Digital Offer E-Sign',
                                            'Automated I-9 & W-4 Onboarding',
                                        ].map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex items-center gap-2.5 rounded-2xl bg-white/8 px-3.5 py-2.5 text-xs font-medium text-white/95"
                                            >
                                                <CheckCircle2 className="size-4 shrink-0 text-emerald-300" />
                                                <span>{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </GlassCard>
                            </div>
                        </div>
                    </section>

                    {/* Capabilities Grid */}
                    <section className="space-y-6">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-xs font-bold tracking-[0.16em] text-[var(--ats-accent,#2563EB)] uppercase">
                                End-to-End Lifecycle
                            </p>
                            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Every recruiting workflow in one refined system
                            </h2>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {CAPABILITIES.map(
                                ({ icon: Icon, title, description }) => (
                                    <div
                                        key={title}
                                        className="ats-surface ats-surface-interactive p-6"
                                    >
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-[var(--ats-accent,#2563EB)]/12 text-[var(--ats-accent,#2563EB)]">
                                            <Icon className="size-5" />
                                        </div>
                                        <h3 className="mt-4 text-base font-bold tracking-tight">
                                            {title}
                                        </h3>
                                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                            {description}
                                        </p>
                                    </div>
                                ),
                            )}
                        </div>
                    </section>

                    {/* FAQ Section using Liquid Glass Accordion Tiles */}
                    <section className="relative overflow-hidden rounded-[2rem] border border-black/[0.06] bg-gradient-to-br from-blue-50/90 via-white/90 to-cyan-50/80 p-7 sm:p-10 dark:border-white/[0.08] dark:from-[#0c1428] dark:via-[#0b1120] dark:to-[#0d1b2a]">
                        <div className="mb-6 max-w-2xl space-y-1.5">
                            <p className="text-xs font-bold tracking-[0.16em] text-[var(--ats-accent,#2563EB)] uppercase">
                                Frequently Asked Questions
                            </p>
                            <h2 className="text-2xl font-extrabold tracking-tight">
                                Built for recruiting clarity &amp; speed
                            </h2>
                        </div>

                        <GlassAccordion
                            variant="tiles"
                            defaultValue={['apply']}
                            collapsible
                        >
                            {FAQ_ITEMS.map((item) => (
                                <GlassAccordionItem
                                    key={item.value}
                                    value={item.value}
                                >
                                    <GlassAccordionTrigger>
                                        {item.question}
                                    </GlassAccordionTrigger>
                                    <GlassAccordionContent>
                                        <p className="text-sm leading-relaxed opacity-85">
                                            {item.answer}
                                        </p>
                                    </GlassAccordionContent>
                                </GlassAccordionItem>
                            ))}
                        </GlassAccordion>
                    </section>
                </main>

                <footer className="border-t border-black/[0.06] py-8 text-center text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                    ApplicantTrack ATS · Enterprise Talent Acquisition &amp;
                    Onboarding Suite
                </footer>
            </div>
        </>
    );
}

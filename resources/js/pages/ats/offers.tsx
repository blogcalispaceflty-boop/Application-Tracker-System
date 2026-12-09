import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Clock, FileSignature } from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { GLASS_BTN_SUBTLE } from '@/lib/liquid-glass-theme';

interface OfferRow {
    ulid: string;
    candidate_name: string;
    email: string;
    position: string;
    property_name: string;
    compensation: string;
    employment_type: string;
    offer_status: string;
    expires_on: string | null;
    workspace_url: string;
    start_date: string;
}

interface Props {
    offers: OfferRow[];
}

export default function Offers({ offers }: Props) {
    const [statusTab, setStatusTab] = useState('all');

    const filteredOffers = useMemo(() => {
        if (statusTab === 'all') {
            return offers;
        }
        if (statusTab === 'ready') {
            return offers.filter((o) => o.offer_status === 'Ready to Compose');
        }
        if (statusTab === 'pending') {
            return offers.filter((o) => o.offer_status === 'Pending Signature');
        }
        return offers.filter((o) => o.offer_status === 'Signed');
    }, [offers, statusTab]);

    return (
        <div>
            <Head title="05 • Offer Management" />

            <AtsHeroBanner
                badge="Offers"
                title="Offer Management & E-Signatures"
                subtitle="Compose official offer letters and track signatures and deadlines."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Ready to Compose
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {
                                    offers.filter(
                                        (offer) =>
                                            offer.offer_status ===
                                            'Ready to Compose',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                            <FileSignature
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Offers Signed
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
                                {
                                    offers.filter(
                                        (offer) =>
                                            offer.offer_status === 'Signed',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <CheckCircle2
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </div>
                    <div className="ats-surface flex items-center justify-between p-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Awaiting Signature
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {
                                    offers.filter(
                                        (offer) =>
                                            offer.offer_status ===
                                            'Pending Signature',
                                    ).length
                                }
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Clock className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </div>
                </div>

                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
                        <div>
                            <h2 className="text-base font-bold text-slate-900">
                                Employment Offers
                            </h2>
                            <p className="text-xs text-slate-500">
                                Open an offer to compose its letter, update an
                                unsigned offer, or view the signed copy.
                            </p>
                        </div>
                        <GlassTabs
                            aria-label="Filter offers by status"
                            value={statusTab}
                            onValueChange={setStatusTab}
                            options={[
                                { value: 'all', label: 'All' },
                                { value: 'ready', label: 'Ready' },
                                { value: 'pending', label: 'Pending' },
                                { value: 'signed', label: 'Signed' },
                            ]}
                        />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                    <th className="px-5 py-3">Candidate</th>
                                    <th className="px-4 py-3">
                                        Role &amp; Location
                                    </th>
                                    <th className="px-4 py-3">Compensation</th>
                                    <th className="px-4 py-3">Offer Status</th>
                                    <th className="px-4 py-3">Sign By</th>
                                    <th className="px-4 py-3">Start Date</th>
                                    <th className="px-5 py-3 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredOffers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-12 text-center text-xs text-slate-500"
                                        >
                                            No offers match this filter yet.
                                            Move an interviewed candidate to the
                                            Offer stage to generate and track
                                            their offer here.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOffers.map((offer) => (
                                        <tr
                                            key={offer.ulid}
                                            className="hover:bg-slate-50/70"
                                        >
                                            <td className="px-5 py-3.5">
                                                <p className="font-semibold text-slate-900">
                                                    {offer.candidate_name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {offer.email}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-medium text-slate-800">
                                                    {offer.position}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {offer.property_name}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                                                {offer.compensation}
                                                <span className="block text-[11px] font-normal text-slate-500">
                                                    {offer.employment_type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-slate-700">
                                                    {offer.offer_status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                                                {offer.expires_on ?? '—'}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                                                {offer.start_date}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <GlassButton
                                                    asChild
                                                    size="sm"
                                                    material="tinted"
                                                    className={GLASS_BTN_SUBTLE}
                                                >
                                                    <Link
                                                        href={
                                                            offer.workspace_url
                                                        }
                                                    >
                                                        Open Offer
                                                    </Link>
                                                </GlassButton>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
}

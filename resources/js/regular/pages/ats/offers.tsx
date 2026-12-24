import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    ExternalLink,
    FileSignature,
    MapPin,
    Search,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AtsHeroBanner } from '@/layouts/ats-layout';
import { withDollarSign } from '@/lib/currency';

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

const STATUS_TABS = [
    { value: 'all', label: 'All' },
    { value: 'ready', label: 'Ready' },
    { value: 'pending', label: 'Pending' },
    { value: 'signed', label: 'Signed' },
] as const;

const AVATAR_TONES = [
    'bg-gradient-to-br from-sky-100 to-blue-200 text-blue-800 ring-blue-200/80',
    'bg-gradient-to-br from-emerald-100 to-teal-200 text-emerald-800 ring-emerald-200/80',
    'bg-gradient-to-br from-violet-100 to-indigo-200 text-indigo-800 ring-indigo-200/80',
    'bg-gradient-to-br from-amber-100 to-orange-200 text-amber-800 ring-amber-200/80',
    'bg-gradient-to-br from-rose-100 to-pink-200 text-rose-800 ring-rose-200/80',
];

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return '?';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
        hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
    }
    return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

function renderStatusBadge(status: string) {
    if (status === 'Signed') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {status}
            </span>
        );
    }

    if (status === 'Pending Signature') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-amber-700 ring-1 ring-amber-200">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {status}
            </span>
        );
    }

    if (status === 'Ready to Compose') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-sky-700 ring-1 ring-sky-200">
                <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
                {status}
            </span>
        );
    }

    if (status === 'Expired' || status === 'Declined') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-rose-700 ring-1 ring-rose-200">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {status}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-slate-700 ring-1 ring-slate-200">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {status}
        </span>
    );
}

export default function Offers({ offers }: Props) {
    const [statusTab, setStatusTab] = useState('all');
    const [search, setSearch] = useState('');

    const counts = useMemo(() => {
        const ready = offers.filter(
            (offer) => offer.offer_status === 'Ready to Compose',
        ).length;
        const signed = offers.filter(
            (offer) => offer.offer_status === 'Signed',
        ).length;
        const pending = offers.filter(
            (offer) => offer.offer_status === 'Pending Signature',
        ).length;
        const total = offers.length;
        const signedRate = total > 0 ? Math.round((signed / total) * 100) : 0;

        return { ready, signed, pending, total, signedRate };
    }, [offers]);

    const filteredOffers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return offers.filter((offer) => {
            if (
                statusTab === 'ready' &&
                offer.offer_status !== 'Ready to Compose'
            ) {
                return false;
            }
            if (
                statusTab === 'pending' &&
                offer.offer_status !== 'Pending Signature'
            ) {
                return false;
            }
            if (statusTab === 'signed' && offer.offer_status !== 'Signed') {
                return false;
            }

            if (query !== '') {
                const haystack = [
                    offer.candidate_name,
                    offer.email,
                    offer.position,
                    offer.property_name,
                ]
                    .join(' ')
                    .toLowerCase();

                return haystack.includes(query);
            }

            return true;
        });
    }, [offers, statusTab, search]);

    const hasActiveFilters = statusTab !== 'all' || search.trim() !== '';

    const toggleStatusFilter = (target: 'ready' | 'signed' | 'pending') => {
        setStatusTab((current) => (current === target ? 'all' : target));
    };

    const resetFilters = () => {
        setStatusTab('all');
        setSearch('');
    };

    return (
        <div>
            <Head title="05 • Offer Management" />

            <AtsHeroBanner
                badge="Module 05 • Offer Management"
                title="Offer Management & E-Signatures"
                subtitle="Compose official offer letters and track signatures and deadlines."
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <button
                        type="button"
                        onClick={() => toggleStatusFilter('ready')}
                        aria-pressed={statusTab === 'ready'}
                        className={`ats-surface group flex cursor-pointer items-center justify-between border-t-2 border-t-sky-500 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            statusTab === 'ready'
                                ? 'bg-sky-50/40 ring-2 ring-sky-500/40'
                                : ''
                        }`}
                    >
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Ready to Compose
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {counts.ready}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                                {statusTab === 'ready'
                                    ? 'Filtered • click to show all'
                                    : 'Needs offer letter draft'}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 transition group-hover:scale-105">
                            <FileSignature
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => toggleStatusFilter('pending')}
                        aria-pressed={statusTab === 'pending'}
                        className={`ats-surface group flex cursor-pointer items-center justify-between border-t-2 border-t-amber-500 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            statusTab === 'pending'
                                ? 'bg-amber-50/40 ring-2 ring-amber-500/40'
                                : ''
                        }`}
                    >
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Awaiting Signature
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-amber-700 tabular-nums">
                                {counts.pending}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                                {statusTab === 'pending'
                                    ? 'Filtered • click to show all'
                                    : 'Sent to candidate'}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 transition group-hover:scale-105">
                            <Clock className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => toggleStatusFilter('signed')}
                        aria-pressed={statusTab === 'signed'}
                        className={`ats-surface group flex cursor-pointer items-center justify-between border-t-2 border-t-emerald-500 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            statusTab === 'signed'
                                ? 'bg-emerald-50/40 ring-2 ring-emerald-500/40'
                                : ''
                        }`}
                    >
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                Offers Signed
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-emerald-700 tabular-nums">
                                {counts.signed}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                                {statusTab === 'signed'
                                    ? 'Filtered • click to show all'
                                    : 'Completed e-signatures'}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:scale-105">
                            <CheckCircle2
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setStatusTab('all')}
                        aria-pressed={statusTab === 'all'}
                        className={`ats-surface group flex cursor-pointer items-center justify-between border-t-2 border-t-indigo-500 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                            statusTab === 'all'
                                ? 'bg-indigo-50/30 ring-2 ring-indigo-500/30'
                                : ''
                        }`}
                    >
                        <div>
                            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                All Active Offers
                            </p>
                            <p className="mt-1 text-2xl font-extrabold text-[#081726] tabular-nums">
                                {counts.total}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">
                                {counts.total > 0
                                    ? `${counts.signedRate}% acceptance rate`
                                    : 'No active offers yet'}
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 transition group-hover:scale-105">
                            <FileSignature className="h-5 w-5" aria-hidden="true" />
                        </div>
                    </button>
                </div>

                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-slate-900">
                                    Employment Offers
                                </h2>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                                    {filteredOffers.length} of {offers.length}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500">
                                Open an offer to compose its letter, update an
                                unsigned offer, or view the signed copy.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative w-full sm:w-64">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search candidate, role, property..."
                                    aria-label="Search employment offers"
                                    className="h-9 rounded-lg border-slate-200 bg-white pl-9 text-xs"
                                />
                            </div>
                            <div
                                role="tablist"
                                aria-label="Filter offers by status"
                                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 p-1"
                            >
                                {STATUS_TABS.map((tab) => {
                                    const active = statusTab === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() =>
                                                setStatusTab(tab.value)
                                            }
                                            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition ${
                                                active
                                                    ? 'bg-white text-slate-900 shadow-xs'
                                                    : 'text-slate-600 hover:text-slate-900'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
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
                                            className="px-5 py-12 text-center"
                                        >
                                            <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-8">
                                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/70">
                                                    {hasActiveFilters ? (
                                                        <Search
                                                            className="h-5 w-5"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <FileSignature
                                                            className="h-5 w-5"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </div>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    {hasActiveFilters
                                                        ? 'No matching offers found'
                                                        : 'No active offers yet'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {hasActiveFilters
                                                        ? 'Try adjusting your search query or status filter to view other offers.'
                                                        : 'Move an interviewed candidate to the Offer stage to generate and track their offer here.'}
                                                </p>
                                                {hasActiveFilters && (
                                                    <div className="mt-4">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            className="h-8 rounded-lg text-xs"
                                                            onClick={
                                                                resetFilters
                                                            }
                                                        >
                                                            Reset filters
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredOffers.map((offer) => (
                                        <tr
                                            key={offer.ulid}
                                            className="transition-colors hover:bg-slate-50/80"
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${getAvatarTone(
                                                            offer.candidate_name,
                                                        )}`}
                                                        aria-hidden="true"
                                                    >
                                                        {getInitials(
                                                            offer.candidate_name,
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="truncate font-semibold text-slate-900">
                                                            {
                                                                offer.candidate_name
                                                            }
                                                        </p>
                                                        <p className="truncate text-xs text-slate-500">
                                                            {offer.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <p className="font-medium text-slate-800">
                                                    {offer.position}
                                                </p>
                                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                                    <MapPin
                                                        className="h-3 w-3 shrink-0 text-slate-400"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="truncate">
                                                        {offer.property_name}
                                                    </span>
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                                                {withDollarSign(
                                                    offer.compensation,
                                                ) || '—'}
                                                <span className="block text-[11px] font-normal text-slate-500">
                                                    {offer.employment_type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3.5">
                                                {renderStatusBadge(
                                                    offer.offer_status,
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700 tabular-nums">
                                                {offer.expires_on ?? '—'}
                                            </td>
                                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700 tabular-nums">
                                                {offer.start_date}
                                            </td>
                                            <td className="px-5 py-3.5 text-right">
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 rounded-lg text-xs"
                                                >
                                                    <Link
                                                        href={
                                                            offer.workspace_url
                                                        }
                                                    >
                                                        Open Offer
                                                        <ExternalLink
                                                            className="ml-1.5 h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    </Link>
                                                </Button>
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

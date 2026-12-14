import { Link } from '@inertiajs/react';
import {
    Bell,
    Briefcase,
    Calendar,
    Check,
    CheckCircle2,
    ClipboardCheck,
    FileSignature,
    RefreshCw,
    Trash2,
    UserPlus,
    X,
} from 'lucide-react';
import { useState } from 'react';

export interface NotificationPanelItem {
    id: string;
    title: string;
    subtitle: string;
    source: string;
    time: string;
    href: string;
}

interface NotificationPanelProps {
    items: NotificationPanelItem[];
    readIds: string[];
    loading: boolean;
    onRefresh: () => void;
    onMarkRead: (id: string) => void;
    onMarkAllRead: () => void;
    onDismiss: (id: string) => void;
    onClearAll: () => void;
    onClose?: () => void;
}

function getNotificationIcon(item: NotificationPanelItem) {
    const key = `${item.source} ${item.title} ${item.subtitle}`.toLowerCase();

    if (key.includes('offer') || key.includes('hire')) {
        return FileSignature;
    }

    if (key.includes('interview')) {
        return Calendar;
    }

    if (key.includes('assess') || key.includes('exam') || key.includes('test')) {
        return ClipboardCheck;
    }

    if (key.includes('onboard')) {
        return UserPlus;
    }

    if (key.includes('apply') || key.includes('job') || key.includes('role')) {
        return Briefcase;
    }

    return Bell;
}

export function NotificationPanel({
    items,
    readIds,
    loading,
    onRefresh,
    onMarkRead,
    onMarkAllRead,
    onDismiss,
    onClearAll,
    onClose,
}: NotificationPanelProps) {
    const [tab, setTab] = useState<'all' | 'unread'>('all');

    const unreadItems = items.filter((item) => !readIds.includes(item.id));
    const visibleItems = tab === 'unread' ? unreadItems : items;

    return (
        <div className="flex flex-col">
            {/* Clean Modern Header */}
            <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5">
                    <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{
                            backgroundColor: 'var(--ats-accent, #2563EB)',
                        }}
                    >
                        <Bell className="size-4" />
                    </span>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white">
                                Notifications
                            </h3>
                            {unreadItems.length > 0 && (
                                <span
                                    className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white tabular-nums"
                                    style={{
                                        backgroundColor:
                                            'var(--ats-accent, #2563EB)',
                                    }}
                                >
                                    {unreadItems.length}
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Recruiting &amp; HR updates
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onRefresh}
                        title="Refresh notifications"
                        aria-label="Refresh notifications"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-black/[0.06] hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.1] dark:hover:text-white"
                    >
                        <RefreshCw
                            className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
                        />
                    </button>
                    {unreadItems.length > 0 && (
                        <button
                            type="button"
                            onClick={onMarkAllRead}
                            style={{ color: 'var(--ats-accent, #2563EB)' }}
                            className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                        >
                            <Check className="size-3.5" />
                            Mark read
                        </button>
                    )}
                </div>
            </div>

            {/* Filter Tabs: All vs Unread */}
            <div className="mb-3 flex items-center justify-between gap-2 border-y border-black/[0.06] py-2 dark:border-white/[0.08]">
                <div className="inline-flex rounded-xl bg-black/[0.05] p-0.5 dark:bg-white/[0.07]">
                    <button
                        type="button"
                        onClick={() => setTab('all')}
                        className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition ${
                            tab === 'all'
                                ? 'bg-white text-slate-900 shadow-2xs dark:bg-white/15 dark:text-white'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                    >
                        All ({items.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('unread')}
                        className={`rounded-lg px-3 py-1 text-[11px] font-semibold transition ${
                            tab === 'unread'
                                ? 'bg-white text-slate-900 shadow-2xs dark:bg-white/15 dark:text-white'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                        }`}
                    >
                        Unread ({unreadItems.length})
                    </button>
                </div>

                {items.length > 0 && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                    >
                        <Trash2 className="size-3" />
                        Clear all
                    </button>
                )}
            </div>

            {/* Separated Notification Cards */}
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-0.5">
                {visibleItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/10 px-4 py-9 text-center dark:border-white/10">
                        <span
                            className="flex h-11 w-11 items-center justify-center rounded-2xl"
                            style={{
                                backgroundColor:
                                    'color-mix(in srgb, var(--ats-accent, #2563EB) 12%, transparent)',
                                color: 'var(--ats-accent, #2563EB)',
                            }}
                        >
                            <CheckCircle2 className="size-5" />
                        </span>
                        <p className="mt-3 text-xs font-bold text-slate-900 dark:text-white">
                            {tab === 'unread'
                                ? 'No unread notifications'
                                : 'No notifications'}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {tab === 'unread'
                                ? 'You have read all recent updates.'
                                : 'New candidate activity and offers will show here.'}
                        </p>
                    </div>
                ) : (
                    visibleItems.map((item) => {
                        const isUnread = !readIds.includes(item.id);
                        const ItemIcon = getNotificationIcon(item);

                        return (
                            <div
                                key={item.id}
                                style={
                                    isUnread
                                        ? {
                                              backgroundColor:
                                                  'color-mix(in srgb, var(--ats-accent, #2563EB) 7%, transparent)',
                                              borderColor:
                                                  'color-mix(in srgb, var(--ats-accent, #2563EB) 22%, transparent)',
                                          }
                                        : undefined
                                }
                                className={`group relative flex items-start gap-3 rounded-2xl border p-3 transition-all ${
                                    isUnread
                                        ? ''
                                        : 'border-black/[0.07] bg-white/75 hover:border-black/15 hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/15 dark:hover:bg-white/[0.06]'
                                }`}
                            >
                                <Link
                                    href={item.href}
                                    onClick={() => {
                                        onMarkRead(item.id);
                                        onClose?.();
                                    }}
                                    className="flex min-w-0 flex-1 items-start gap-3"
                                >
                                    <span
                                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                                        style={{
                                            backgroundColor: isUnread
                                                ? 'var(--ats-accent, #2563EB)'
                                                : 'color-mix(in srgb, var(--ats-accent, #2563EB) 12%, transparent)',
                                            color: isUnread
                                                ? '#ffffff'
                                                : 'var(--ats-accent, #2563EB)',
                                        }}
                                    >
                                        <ItemIcon className="size-4" />
                                    </span>

                                    <div className="min-w-0 flex-1 pr-5">
                                        <div className="flex items-center gap-1.5">
                                            {isUnread && (
                                                <span
                                                    className="h-2 w-2 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            'var(--ats-accent, #2563EB)',
                                                    }}
                                                    aria-hidden="true"
                                                />
                                            )}
                                            <p className="truncate text-[12.5px] font-semibold text-slate-900 dark:text-white">
                                                {item.title}
                                            </p>
                                        </div>
                                        <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                                            {item.subtitle}
                                        </p>
                                        <div className="mt-2 flex items-center gap-2 text-[10.5px]">
                                            {item.source &&
                                                item.source.toLowerCase() !==
                                                    'live' && (
                                                    <span
                                                        className="rounded-md px-1.5 py-0.5 font-semibold"
                                                        style={{
                                                            backgroundColor:
                                                                'color-mix(in srgb, var(--ats-accent, #2563EB) 12%, transparent)',
                                                            color: 'var(--ats-accent, #2563EB)',
                                                        }}
                                                    >
                                                        {item.source}
                                                    </span>
                                                )}
                                            <span className="text-slate-400 dark:text-slate-500">
                                                {item.time}
                                            </span>
                                        </div>
                                    </div>
                                </Link>

                                {/* Individual Remove / Dismiss Button */}
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onDismiss(item.id);
                                    }}
                                    title="Remove notification"
                                    aria-label={`Remove notification: ${item.title}`}
                                    className="absolute top-2.5 right-2.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 opacity-75 transition hover:bg-black/[0.08] hover:text-slate-700 hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 dark:hover:bg-white/[0.12] dark:hover:text-white"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}


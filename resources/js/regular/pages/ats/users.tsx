import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
    Briefcase,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Mail,
    Pencil,
    Phone,
    Search,
    ShieldCheck,
    Trash2,
    User,
    UserCog,
    UserPlus,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AtsHeroBanner } from '@/layouts/ats-layout';

type UserRole = 'admin' | 'hr' | 'recruiter' | 'candidate';

interface ManagedUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    phone: string | null;
    initials: string;
    email_verified: boolean;
    created_at: string;
}

interface RoleOption {
    value: UserRole;
    label: string;
    description: string;
}

interface Props {
    users: ManagedUser[];
    roles: RoleOption[];
}

interface PageProps {
    auth?: {
        user?: { id: number } | null;
    };
    [key: string]: unknown;
}

const ROLE_META: Record<
    UserRole,
    {
        label: string;
        badgeClass: string;
        avatarClass: string;
        icon: typeof ShieldCheck;
    }
> = {
    admin: {
        label: 'Administrator',
        badgeClass:
            'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30',
        avatarClass:
            'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
        icon: ShieldCheck,
    },
    hr: {
        label: 'HR Manager',
        badgeClass:
            'bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30',
        avatarClass:
            'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
        icon: UserCog,
    },
    recruiter: {
        label: 'Recruiter',
        badgeClass:
            'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
        avatarClass:
            'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
        icon: Briefcase,
    },
    candidate: {
        label: 'Candidate',
        badgeClass:
            'bg-slate-100 text-slate-700 ring-1 ring-slate-200 dark:bg-slate-700/50 dark:text-slate-300 dark:ring-slate-600',
        avatarClass:
            'bg-slate-100 text-slate-600 dark:bg-slate-700/60 dark:text-slate-300',
        icon: User,
    },
};

export default function UserManagement({ users, roles }: Props) {
    const currentUserId = usePage<PageProps>().props.auth?.user?.id ?? null;

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('all');

    const [createOpen, setCreateOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
    const [passwordUser, setPasswordUser] = useState<ManagedUser | null>(null);
    const [deletingUser, setDeletingUser] = useState<ManagedUser | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [showCreatePw, setShowCreatePw] = useState(false);
    const [showChangePw, setShowChangePw] = useState(false);

    const createForm = useForm({
        name: '',
        email: '',
        phone: '',
        role: '' as UserRole | '',
        password: '',
        password_confirmation: '',
    });

    const editForm = useForm({
        name: '',
        email: '',
        phone: '',
        role: '' as UserRole | '',
    });

    const passwordForm = useForm({
        password: '',
        password_confirmation: '',
    });

    const counts = useMemo(() => {
        return {
            total: users.length,
            admin: users.filter((u) => u.role === 'admin').length,
            staff: users.filter(
                (u) => u.role === 'hr' || u.role === 'recruiter',
            ).length,
            candidate: users.filter((u) => u.role === 'candidate').length,
        };
    }, [users]);

    const filteredUsers = useMemo(() => {
        const term = search.trim().toLowerCase();
        return users.filter((u) => {
            const matchesRole =
                roleFilter === 'all' ||
                (roleFilter === 'staff'
                    ? u.role === 'hr' || u.role === 'recruiter'
                    : u.role === roleFilter);
            if (!matchesRole) {
                return false;
            }
            if (!term) {
                return true;
            }
            return (
                u.name.toLowerCase().includes(term) ||
                u.email.toLowerCase().includes(term) ||
                (u.phone ?? '').toLowerCase().includes(term)
            );
        });
    }, [users, search, roleFilter]);

    const openCreate = () => {
        createForm.reset();
        createForm.clearErrors();
        setShowCreatePw(false);
        setCreateOpen(true);
    };

    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/users', {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                createForm.reset();
                toast.success('User created successfully.');
            },
            onError: () => {
                toast.error('Please fix the highlighted fields.');
            },
        });
    };

    const openEdit = (user: ManagedUser) => {
        editForm.setData({
            name: user.name,
            email: user.email,
            phone: user.phone ?? '',
            role: user.role,
        });
        editForm.clearErrors();
        setEditingUser(user);
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editingUser) {
            return;
        }
        editForm.patch(`/users/${editingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingUser(null);
                toast.success('User updated successfully.');
            },
            onError: () => {
                toast.error('Unable to update user. Check the fields below.');
            },
        });
    };

    const openPassword = (user: ManagedUser) => {
        passwordForm.reset();
        passwordForm.clearErrors();
        setShowChangePw(false);
        setPasswordUser(user);
    };

    const submitPassword = (e: FormEvent) => {
        e.preventDefault();
        if (!passwordUser) {
            return;
        }
        passwordForm.patch(`/users/${passwordUser.id}/password`, {
            preserveScroll: true,
            onSuccess: () => {
                setPasswordUser(null);
                passwordForm.reset();
                toast.success(`Password updated for ${passwordUser.name}.`);
            },
            onError: () => {
                toast.error('Please check the new password fields.');
            },
        });
    };

    const confirmDelete = () => {
        if (!deletingUser) {
            return;
        }
        setDeleting(true);
        router.delete(`/users/${deletingUser.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`${deletingUser.name} was deleted.`);
                setDeletingUser(null);
            },
            onError: (errors) => {
                toast.error(
                    errors.user ?? 'Unable to delete this user account.',
                );
            },
            onFinish: () => setDeleting(false),
        });
    };

    const kpis = [
        {
            key: 'all',
            label: 'Total Users',
            value: counts.total,
            sub: 'All registered accounts',
            icon: Users,
            iconBg: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
            ring: 'ring-slate-400',
        },
        {
            key: 'admin',
            label: 'Administrators',
            value: counts.admin,
            sub: 'Full system access',
            icon: ShieldCheck,
            iconBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
            ring: 'ring-indigo-500',
        },
        {
            key: 'staff',
            label: 'HR & Recruiters',
            value: counts.staff,
            sub: 'Hiring team staff',
            icon: UserCog,
            iconBg: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
            ring: 'ring-sky-500',
        },
        {
            key: 'candidate',
            label: 'Candidates',
            value: counts.candidate,
            sub: 'Portal-only accounts',
            icon: User,
            iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
            ring: 'ring-emerald-500',
        },
    ];

    const filterTabs = [
        { value: 'all', label: 'All' },
        { value: 'admin', label: 'Admin' },
        { value: 'hr', label: 'HR' },
        { value: 'recruiter', label: 'Recruiter' },
        { value: 'candidate', label: 'Candidate' },
    ];

    const selectedCreateRole = roles.find(
        (r) => r.value === createForm.data.role,
    );
    const selectedEditRole = roles.find((r) => r.value === editForm.data.role);

    return (
        <div>
            <Head title="User Management" />

            <AtsHeroBanner
                badge="Administration"
                title="User Management"
                subtitle="Create team accounts, assign roles, update details, and reset passwords."
                actions={
                    <Button
                        type="button"
                        onClick={openCreate}
                        className="rounded-xl text-white"
                        style={{
                            backgroundColor: 'var(--ats-accent, #2563EB)',
                        }}
                    >
                        <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Add User
                    </Button>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                <div className="flex justify-end sm:hidden">
                    <Button
                        type="button"
                        size="sm"
                        onClick={openCreate}
                        className="rounded-xl text-white"
                        style={{
                            backgroundColor: 'var(--ats-accent, #2563EB)',
                        }}
                    >
                        <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        Add User
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpis.map((card) => {
                        const Icon = card.icon;
                        const active = roleFilter === card.key;
                        return (
                            <button
                                key={card.key}
                                type="button"
                                onClick={() =>
                                    setRoleFilter(active ? 'all' : card.key)
                                }
                                className={`ats-surface flex items-center justify-between p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                                    active ? `ring-2 ${card.ring}` : ''
                                }`}
                            >
                                <div>
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                        {card.label}
                                    </p>
                                    <p className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
                                        {card.value}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                        {card.sub}
                                    </p>
                                </div>
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
                                >
                                    <Icon
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </div>
                            </button>
                        );
                    })}
                </div>

                <section className="ats-surface overflow-hidden">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                    Accounts &amp; Roles
                                </h2>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                                    {filteredUsers.length} of {users.length}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                Manage login access across administrators, HR
                                managers, recruiters, and candidates.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <div className="relative w-full sm:w-64">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search name, email, phone..."
                                    aria-label="Search users"
                                    className="h-9 pl-9 text-xs"
                                />
                            </div>
                            <div
                                role="tablist"
                                aria-label="Filter users by role"
                                className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
                            >
                                {filterTabs.map((tab) => {
                                    const active =
                                        (roleFilter === 'staff'
                                            ? 'all'
                                            : roleFilter) === tab.value;
                                    return (
                                        <button
                                            key={tab.value}
                                            type="button"
                                            role="tab"
                                            aria-selected={active}
                                            onClick={() =>
                                                setRoleFilter(tab.value)
                                            }
                                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                                active
                                                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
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
                                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                                    <th className="px-5 py-3">User</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Phone</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Created</th>
                                    <th className="px-5 py-3 text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-12 text-center"
                                        >
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                                <Users
                                                    className="h-6 w-6"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                                                No matching users
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                Try adjusting your search or
                                                role filter.
                                            </p>
                                            {(search || roleFilter !== 'all') && (
                                                <div className="mt-4">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSearch('');
                                                            setRoleFilter('all');
                                                        }}
                                                    >
                                                        Reset filters
                                                    </Button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => {
                                        const meta =
                                            ROLE_META[user.role] ??
                                            ROLE_META.candidate;
                                        const RoleIcon = meta.icon;
                                        const isSelf =
                                            user.id === currentUserId;

                                        return (
                                            <tr
                                                key={user.id}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <span
                                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${meta.avatarClass}`}
                                                            aria-hidden="true"
                                                        >
                                                            {user.initials}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <p className="truncate font-semibold text-slate-900 dark:text-white">
                                                                    {user.name}
                                                                </p>
                                                                {isSelf && (
                                                                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-slate-900">
                                                                        You
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                                                                <Mail
                                                                    className="h-3 w-3 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                                {user.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
                                                    >
                                                        <RoleIcon
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        {meta.label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                                                    {user.phone ? (
                                                        <span className="inline-flex items-center gap-1">
                                                            <Phone
                                                                className="h-3 w-3 text-slate-400"
                                                                aria-hidden="true"
                                                            />
                                                            {user.phone}
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    {user.email_verified ? (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                            <CheckCircle2
                                                                className="h-3 w-3"
                                                                aria-hidden="true"
                                                            />
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                                                            Unverified
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                                                    {user.created_at}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                openEdit(user)
                                                            }
                                                            className="h-8 rounded-lg text-xs"
                                                        >
                                                            <Pencil
                                                                className="mr-1 h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            aria-label={`Change password for ${user.name}`}
                                                            title="Change password"
                                                            onClick={() =>
                                                                openPassword(
                                                                    user,
                                                                )
                                                            }
                                                            className="h-8 w-8 rounded-lg p-0"
                                                        >
                                                            <KeyRound
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            disabled={isSelf}
                                                            aria-label={`Delete ${user.name}`}
                                                            title={
                                                                isSelf
                                                                    ? 'You cannot delete your own account'
                                                                    : 'Delete user'
                                                            }
                                                            onClick={() =>
                                                                setDeletingUser(
                                                                    user,
                                                                )
                                                            }
                                                            className="h-8 w-8 rounded-lg p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                                                        >
                                                            <Trash2
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>

            {/* Create User Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Create New User</DialogTitle>
                        <DialogDescription>
                            Add a new user account and assign their role. The
                            account is verified immediately and ready to sign
                            in.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitCreate} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-create-name">
                                    Full Name <span className="text-rose-500" aria-hidden="true">*</span>
                                </Label>
                                <Input
                                    id="reg-create-name"
                                    value={createForm.data.name}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jordan Taylor"
                                    required
                                />
                                {createForm.errors.name && (
                                    <p className="text-xs text-rose-600">
                                        {createForm.errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-create-phone">Phone</Label>
                                <Input
                                    id="reg-create-phone"
                                    type="tel"
                                    value={createForm.data.phone}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'phone',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="(555) 123-4567"
                                />
                                {createForm.errors.phone && (
                                    <p className="text-xs text-rose-600">
                                        {createForm.errors.phone}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reg-create-email">
                                Email Address <span className="text-rose-500" aria-hidden="true">*</span>
                            </Label>
                            <Input
                                id="reg-create-email"
                                type="email"
                                value={createForm.data.email}
                                onChange={(e) =>
                                    createForm.setData('email', e.target.value)
                                }
                                placeholder="jordan@company.com"
                                required
                            />
                            {createForm.errors.email && (
                                <p className="text-xs text-rose-600">
                                    {createForm.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reg-create-role">Role <span className="text-rose-500" aria-hidden="true">*</span></Label>
                            <select
                                id="reg-create-role"
                                required
                                value={createForm.data.role}
                                onChange={(e) =>
                                    createForm.setData(
                                        'role',
                                        e.target.value as UserRole | '',
                                    )
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">-- Select a role --</option>
                                {roles.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            {selectedCreateRole && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {selectedCreateRole.description}
                                </p>
                            )}
                            {createForm.errors.role && (
                                <p className="text-xs text-rose-600">
                                    {createForm.errors.role}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-create-password">
                                    Password <span className="text-rose-500" aria-hidden="true">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="reg-create-password"
                                        type={
                                            showCreatePw ? 'text' : 'password'
                                        }
                                        value={createForm.data.password}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className="pr-9"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowCreatePw((prev) => !prev)
                                        }
                                        aria-label={
                                            showCreatePw
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showCreatePw ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                {createForm.errors.password && (
                                    <p className="text-xs text-rose-600">
                                        {createForm.errors.password}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-create-password-confirm">
                                    Confirm Password <span className="text-rose-500" aria-hidden="true">*</span>
                                </Label>
                                <Input
                                    id="reg-create-password-confirm"
                                    type={showCreatePw ? 'text' : 'password'}
                                    value={
                                        createForm.data.password_confirmation
                                    }
                                    onChange={(e) =>
                                        createForm.setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={createForm.processing}
                                className="text-white"
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #2563EB)',
                                }}
                            >
                                {createForm.processing
                                    ? 'Creating...'
                                    : 'Create User'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog
                open={editingUser !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingUser(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update profile information and role permissions for{' '}
                            {editingUser?.name}.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitEdit} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-edit-name">
                                    Full Name <span className="text-rose-500" aria-hidden="true">*</span>
                                </Label>
                                <Input
                                    id="reg-edit-name"
                                    value={editForm.data.name}
                                    onChange={(e) =>
                                        editForm.setData('name', e.target.value)
                                    }
                                    required
                                />
                                {editForm.errors.name && (
                                    <p className="text-xs text-rose-600">
                                        {editForm.errors.name}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="reg-edit-phone">Phone</Label>
                                <Input
                                    id="reg-edit-phone"
                                    type="tel"
                                    value={editForm.data.phone}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'phone',
                                            e.target.value,
                                        )
                                    }
                                />
                                {editForm.errors.phone && (
                                    <p className="text-xs text-rose-600">
                                        {editForm.errors.phone}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reg-edit-email">
                                Email Address <span className="text-rose-500" aria-hidden="true">*</span>
                            </Label>
                            <Input
                                id="reg-edit-email"
                                type="email"
                                value={editForm.data.email}
                                onChange={(e) =>
                                    editForm.setData('email', e.target.value)
                                }
                                required
                            />
                            {editForm.errors.email && (
                                <p className="text-xs text-rose-600">
                                    {editForm.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reg-edit-role">Role <span className="text-rose-500" aria-hidden="true">*</span></Label>
                            <select
                                id="reg-edit-role"
                                value={editForm.data.role}
                                onChange={(e) =>
                                    editForm.setData(
                                        'role',
                                        e.target.value as UserRole,
                                    )
                                }
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {roles.map((role) => (
                                    <option
                                        key={role.value}
                                        value={role.value}
                                        disabled={
                                            editingUser?.id === currentUserId &&
                                            role.value === 'candidate'
                                        }
                                    >
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            {selectedEditRole && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {selectedEditRole.description}
                                </p>
                            )}
                            {editForm.errors.role && (
                                <p className="text-xs text-rose-600">
                                    {editForm.errors.role}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingUser(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={editForm.processing}
                                className="text-white"
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #2563EB)',
                                }}
                            >
                                {editForm.processing
                                    ? 'Saving...'
                                    : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Change Password Dialog */}
            <Dialog
                open={passwordUser !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPasswordUser(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Change Password</DialogTitle>
                        <DialogDescription>
                            Set a new password for{' '}
                            <span className="font-semibold text-slate-900 dark:text-white">
                                {passwordUser?.name}
                            </span>{' '}
                            ({passwordUser?.email}).
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitPassword} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="reg-change-password">
                                New Password <span className="text-rose-500" aria-hidden="true">*</span>
                            </Label>
                            <div className="relative">
                                <Input
                                    id="reg-change-password"
                                    type={showChangePw ? 'text' : 'password'}
                                    value={passwordForm.data.password}
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="pr-9"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowChangePw((prev) => !prev)
                                    }
                                    aria-label={
                                        showChangePw
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    {showChangePw ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                            {passwordForm.errors.password && (
                                <p className="text-xs text-rose-600">
                                    {passwordForm.errors.password}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="reg-change-password-confirm">
                                Confirm New Password <span className="text-rose-500" aria-hidden="true">*</span>
                            </Label>
                            <Input
                                id="reg-change-password-confirm"
                                type={showChangePw ? 'text' : 'password'}
                                value={passwordForm.data.password_confirmation}
                                onChange={(e) =>
                                    passwordForm.setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                required
                            />
                        </div>

                        <DialogFooter className="gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setPasswordUser(null)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={passwordForm.processing}
                                className="text-white"
                                style={{
                                    backgroundColor:
                                        'var(--ats-accent, #2563EB)',
                                }}
                            >
                                {passwordForm.processing
                                    ? 'Updating...'
                                    : 'Update Password'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deletingUser !== null}
                onOpenChange={(open) => {
                    if (!open && !deleting) {
                        setDeletingUser(null);
                    }
                }}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete User Account?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to permanently delete{' '}
                            <strong>{deletingUser?.name}</strong> (
                            {deletingUser?.email})? They will immediately lose
                            access to the system. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={deleting}
                            onClick={() => setDeletingUser(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleting}
                            onClick={confirmDelete}
                        >
                            {deleting ? 'Deleting...' : 'Delete User'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}


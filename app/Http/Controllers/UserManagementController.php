<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use App\Services\Cache\AtsCacheService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserManagementController extends Controller
{
    /**
     * @var array<int, string>
     */
    public const ROLES = ['admin', 'hr', 'recruiter', 'candidate'];

    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    public function index(): Response
    {
        $users = User::query()
            ->latest('id')
            ->get()
            ->map(function (User $user): array {
                $parts = preg_split('/\s+/', trim($user->name)) ?: [];
                $initials = collect($parts)
                    ->filter()
                    ->map(fn (string $part): string => strtoupper(substr($part, 0, 1)))
                    ->take(2)
                    ->implode('') ?: 'U';

                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'phone' => $user->phone,
                    'initials' => $initials,
                    'email_verified' => $user->email_verified_at !== null,
                    'created_at' => $user->created_at?->format('M j, Y') ?? '',
                ];
            })
            ->values()
            ->all();

        return Inertia::render('ats/users', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'users' => $users,
            'roles' => [
                ['value' => 'admin', 'label' => 'Administrator', 'description' => 'Full ATS, user management, and configuration access'],
                ['value' => 'hr', 'label' => 'HR Manager', 'description' => 'Manage requisitions, offers, onboarding, and employees'],
                ['value' => 'recruiter', 'label' => 'Recruiter', 'description' => 'Screen applications, assessments, and interviews'],
                ['value' => 'candidate', 'label' => 'Candidate', 'description' => 'Candidate self-service portal only (no ATS access)'],
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class, 'email')],
            'role' => ['required', 'string', Rule::in(self::ROLES)],
            'phone' => ['nullable', 'string', 'max:40'],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        $user = new User([
            'name' => trim((string) $validated['name']),
            'email' => strtolower(trim((string) $validated['email'])),
            'role' => (string) $validated['role'],
            'phone' => isset($validated['phone']) && trim((string) $validated['phone']) !== ''
                ? trim((string) $validated['phone'])
                : null,
            'password' => (string) $validated['password'],
        ]);
        $user->email_verified_at = now();
        $user->save();

        $this->recordAudit($request, 'user.created', $user->id, [
            'email' => $user->email,
            'role' => $user->role,
        ]);

        return back();
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique(User::class, 'email')->ignore($user->id)],
            'role' => ['required', 'string', Rule::in(self::ROLES)],
            'phone' => ['nullable', 'string', 'max:40'],
        ]);

        $actor = $request->user();
        if ($actor !== null && $actor->id === $user->id && $validated['role'] === 'candidate') {
            throw ValidationException::withMessages([
                'role' => 'You cannot change your own role to Candidate because it would remove your ATS access.',
            ]);
        }

        $previousRole = $user->role;

        $user->update([
            'name' => trim((string) $validated['name']),
            'email' => strtolower(trim((string) $validated['email'])),
            'role' => (string) $validated['role'],
            'phone' => isset($validated['phone']) && trim((string) $validated['phone']) !== ''
                ? trim((string) $validated['phone'])
                : null,
        ]);

        $this->recordAudit($request, 'user.updated', $user->id, [
            'email' => $user->email,
            'role_from' => $previousRole,
            'role_to' => $user->role,
        ]);

        return back();
    }

    public function updatePassword(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        $user->update([
            'password' => (string) $validated['password'],
        ]);

        $this->recordAudit($request, 'user.password_changed', $user->id, [
            'email' => $user->email,
        ]);

        return back();
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        if ($actor !== null && $actor->id === $user->id) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete your own account.',
            ]);
        }

        $deletedId = $user->id;
        $deletedEmail = $user->email;
        $deletedRole = $user->role;

        $user->delete();

        $this->recordAudit($request, 'user.deleted', $deletedId, [
            'email' => $deletedEmail,
            'role' => $deletedRole,
        ]);

        return back();
    }

    /**
     * @param  array<string, mixed>  $metadata
     */
    private function recordAudit(Request $request, string $action, int $targetUserId, array $metadata): void
    {
        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => $action,
            'auditable_type' => User::class,
            'auditable_id' => $targetUserId,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => $metadata,
        ]);
    }
}

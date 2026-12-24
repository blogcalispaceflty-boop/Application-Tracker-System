<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\CandidateDocument;
use App\Models\EmployeeAttendance;
use App\Models\EmployeePerformanceReview;
use App\Models\EmployeeTimeOffRequest;
use App\Models\EmployeeTraining;
use App\Models\PortalNotification;
use App\Models\Property;
use App\Services\Cache\AtsCacheService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class EmployeeManagementController extends Controller
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    public function profiles(?Application $application = null): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'user', 'property', 'jobRequisition', 'offerLetter'])
            ->latest()
            ->get();

        $selected = $application !== null
            ? $activeEmployees->firstWhere('id', $application->id)
            : $activeEmployees->first();

        if ($selected === null && $application !== null) {
            $selected = $application->loadMissing(['candidate', 'user', 'property', 'jobRequisition', 'offerLetter']);
        }

        $selectedPayload = null;
        if ($selected !== null) {
            $selected->loadMissing([
                'candidate',
                'user',
                'property',
                'jobRequisition',
                'offerLetter',
                'candidateDocuments',
                'trainings.assigner',
                'timeOffRequests.reviewer',
                'attendances',
                'performanceReviews.reviewer',
            ]);

            $approvedPto = (float) $selected->timeOffRequests
                ->where('status', 'approved')
                ->where('leave_type', 'pto')
                ->sum('hours');
            $approvedSick = (float) $selected->timeOffRequests
                ->where('status', 'approved')
                ->where('leave_type', 'sick')
                ->sum('hours');
            $approvedHoliday = (float) $selected->timeOffRequests
                ->where('status', 'approved')
                ->where('leave_type', 'holiday')
                ->sum('hours');

            $activities = AuditLog::query()
                ->with('user')
                ->where('auditable_type', Application::class)
                ->where('auditable_id', $selected->id)
                ->latest()
                ->limit(25)
                ->get()
                ->map(fn (AuditLog $log): array => [
                    'id' => $log->id,
                    'action' => str_replace(['.', '_'], [' · ', ' '], $log->action),
                    'actor' => $log->user->name ?? 'System',
                    'time' => $log->created_at->format('M j, Y g:i A'),
                    'time_ago' => $log->created_at->diffForHumans(),
                ])
                ->values()
                ->all();

            $property = $selected->property;
            $offerLetter = $selected->offerLetter;
            $hireDate = $selected->hired_at
                ?? ($offerLetter !== null ? $offerLetter->start_date : null)
                ?? $selected->offer_approved_by_candidate_at
                ?? $selected->updated_at;

            $selectedPayload = [
                'ulid' => $selected->ulid,
                'employee_code' => sprintf('EXL-EMP-%05d', $selected->id),
                'name' => $selected->candidate !== null ? $selected->candidate->fullName() : 'Employee',
                'email' => $selected->candidate->email ?? '',
                'phone' => $selected->candidate->phone ?? 'Not provided',
                'avatar_url' => $selected->user?->avatar_path !== null
                    ? route('portal.avatar.show', ['user' => $selected->user->id])
                    : null,
                'position' => $selected->position_applied_for,
                'department' => $selected->department ?: ($selected->jobRequisition->department ?? 'Operations'),
                'reports_to' => $selected->reports_to ?: 'Regional Property Manager',
                'work_location' => $selected->work_location ?: ('Onsite — '.($property->name ?? 'Corporate')),
                'employment_type' => $selected->jobRequisition->employment_type ?? 'Full-Time',
                'employment_status' => $selected->status === ApplicationStatus::Withdrawn ? 'Archived' : 'Active',
                'hire_date' => $hireDate?->format('F j, Y') ?? 'Pending',
                'hire_date_iso' => $hireDate?->format('Y-m-d') ?? now()->format('Y-m-d'),
                'pay_rate' => ($offerLetter !== null ? $offerLetter->compensation : null) ?? $selected->salary_expectations ?? 'Standard',
                'hr_notes' => $selected->hr_notes ?? '',
                'property_id' => $selected->property_id,
                'property' => [
                    'id' => $property->id ?? null,
                    'name' => $property->name ?? 'Corporate',
                    'code' => $property->code ?? 'CORP',
                    'city' => $property->city ?? 'Los Angeles',
                    'state' => $property->state ?? 'CA',
                    'address' => $property->address ?? 'Corporate HQ',
                    'image_url' => $property !== null && ! empty($property->image_path)
                        ? route('ats.properties.image', ['property' => $property->id])
                        : '/images/ats/property-palm-terrace.jpg',
                    'assigned_since' => $hireDate?->format('F j, Y') ?? 'Active',
                ],
                'offer_document_url' => $selected->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $selected->offerLetter->ulid])
                    : null,
                'documents' => $selected->candidateDocuments
                    ->map(fn (CandidateDocument $doc): array => [
                        'ulid' => $doc->ulid,
                        'document_type' => $doc->document_type,
                        'original_name' => $doc->original_name,
                        'status' => $doc->status,
                        'file_ext' => strtolower(pathinfo($doc->original_name, PATHINFO_EXTENSION)),
                        'uploaded_at' => $doc->created_at?->format('M j, Y') ?? '',
                        'view_url' => route('portal.documents.view', ['document' => $doc->ulid]),
                        'download_url' => route('portal.documents.download', ['document' => $doc->ulid]),
                    ])
                    ->values()
                    ->all(),
                'trainings' => $selected->trainings
                    ->map(fn (EmployeeTraining $t): array => [
                        'ulid' => $t->ulid,
                        'title' => $t->title,
                        'category' => $t->category,
                        'status' => $t->status,
                        'due_date' => $t->due_date?->format('M j, Y'),
                        'completed_at' => $t->completed_at?->format('M j, Y'),
                        'notes' => $t->notes,
                    ])
                    ->values()
                    ->all(),
                'time_off_summary' => [
                    'pto_available' => max(0, round(80 - $approvedPto, 1)),
                    'sick_available' => max(0, round(40 - $approvedSick, 1)),
                    'holiday_taken' => round($approvedHoliday, 1),
                ],
                'time_off_requests' => $selected->timeOffRequests
                    ->map(fn (EmployeeTimeOffRequest $r): array => [
                        'ulid' => $r->ulid,
                        'leave_type' => $r->leave_type,
                        'start_date' => $r->start_date->format('M j, Y'),
                        'end_date' => $r->end_date->format('M j, Y'),
                        'hours' => $r->hours,
                        'status' => $r->status,
                        'reason' => $r->reason,
                        'reviewer' => $r->reviewer->name ?? null,
                    ])
                    ->values()
                    ->all(),
                'attendances' => $selected->attendances
                    ->take(15)
                    ->map(fn (EmployeeAttendance $a): array => [
                        'ulid' => $a->ulid,
                        'work_date' => $a->work_date->format('M j, Y'),
                        'clock_in' => $a->clock_in ?? '—',
                        'clock_out' => $a->clock_out ?? '—',
                        'hours_worked' => $a->hours_worked,
                        'status' => $a->status,
                        'notes' => $a->notes,
                    ])
                    ->values()
                    ->all(),
                'performance_reviews' => $selected->performanceReviews
                    ->map(fn (EmployeePerformanceReview $p): array => [
                        'ulid' => $p->ulid,
                        'review_period' => $p->review_period,
                        'rating' => $p->rating,
                        'status' => $p->status,
                        'summary' => $p->summary,
                        'goals' => $p->goals,
                        'reviewer' => $p->reviewer->name ?? 'HR Manager',
                        'reviewed_at' => $p->reviewed_at?->format('M j, Y') ?? $p->created_at?->format('M j, Y') ?? '',
                    ])
                    ->values()
                    ->all(),
                'activities' => $activities,
            ];
        }

        return Inertia::render('ats/employee-profile', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'employee' => $selectedPayload,
            'properties' => Property::query()->orderBy('name')->get(['id', 'name', 'code', 'city', 'state']),
        ]);
    }

    public function propertyAssignments(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'user', 'property', 'jobRequisition', 'offerLetter'])
            ->latest()
            ->get();

        $properties = Property::query()
            ->withCount('requisitions')
            ->orderBy('name')
            ->get()
            ->map(fn (Property $p): array => [
                'id' => $p->id,
                'name' => $p->name,
                'code' => $p->code,
                'city' => $p->city ?? 'Los Angeles',
                'state' => $p->state ?? 'CA',
                'address' => $p->address ?? '',
                'image_url' => ! empty($p->image_path)
                    ? route('ats.properties.image', ['property' => $p->id])
                    : '/images/ats/property-palm-terrace.jpg',
                'assigned_employees_count' => $activeEmployees->where('property_id', $p->id)->count(),
                'open_requisitions_count' => (int) ($p->requisitions_count ?? 0),
            ])
            ->values()
            ->all();

        $assignments = $activeEmployees
            ->map(function (Application $app): array {
                $offerLetter = $app->offerLetter;
                $hireDate = $app->hired_at
                    ?? ($offerLetter !== null ? $offerLetter->start_date : null)
                    ?? $app->updated_at;

                return [
                    'ulid' => $app->ulid,
                    'employee_code' => sprintf('EXL-EMP-%05d', $app->id),
                    'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Employee',
                    'position' => $app->position_applied_for,
                    'department' => $app->department ?: ($app->jobRequisition->department ?? 'Operations'),
                    'reports_to' => $app->reports_to ?: 'Regional Property Manager',
                    'work_location' => $app->work_location ?: ('Onsite — '.($app->property->name ?? 'Corporate')),
                    'property_id' => $app->property_id,
                    'property_name' => $app->property->name ?? 'Unassigned',
                    'property_city' => $app->property !== null ? trim(($app->property->city ?? '').', '.($app->property->state ?? ''), ', ') : '',
                    'assigned_since' => $hireDate?->format('M j, Y') ?? '',
                ];
            })
            ->values()
            ->all();

        return Inertia::render('ats/property-assignments', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'properties' => $properties,
            'assignments' => $assignments,
        ]);
    }

    public function attendance(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'property'])
            ->latest()
            ->get();

        $records = EmployeeAttendance::query()
            ->with(['application.candidate', 'application.property'])
            ->latest('work_date')
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn (EmployeeAttendance $a): array => [
                'ulid' => $a->ulid,
                'application_ulid' => $a->application !== null ? $a->application->ulid : '',
                'employee_code' => $a->application !== null ? sprintf('EXL-EMP-%05d', $a->application->id) : '—',
                'employee_name' => $a->application?->candidate !== null ? $a->application->candidate->fullName() : 'Employee',
                'property_name' => $a->application?->property->name ?? 'Corporate',
                'work_date' => $a->work_date->format('M j, Y'),
                'clock_in' => $a->clock_in ?? '—',
                'clock_out' => $a->clock_out ?? '—',
                'hours_worked' => $a->hours_worked,
                'status' => $a->status,
                'notes' => $a->notes ?? '',
            ])
            ->values()
            ->all();

        return Inertia::render('ats/time-attendance', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'records' => $records,
            'stats' => [
                'total_entries' => EmployeeAttendance::query()->count(),
                'present_count' => EmployeeAttendance::query()->where('status', 'present')->count(),
                'late_count' => EmployeeAttendance::query()->where('status', 'late')->count(),
                'total_hours' => round((float) EmployeeAttendance::query()->sum('hours_worked'), 1),
            ],
        ]);
    }

    public function timeOff(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'property'])
            ->latest()
            ->get();

        $requests = EmployeeTimeOffRequest::query()
            ->with(['application.candidate', 'application.property', 'reviewer'])
            ->latest()
            ->limit(100)
            ->get()
            ->map(fn (EmployeeTimeOffRequest $r): array => [
                'ulid' => $r->ulid,
                'application_ulid' => $r->application !== null ? $r->application->ulid : '',
                'employee_code' => $r->application !== null ? sprintf('EXL-EMP-%05d', $r->application->id) : '—',
                'employee_name' => $r->application?->candidate !== null ? $r->application->candidate->fullName() : 'Employee',
                'property_name' => $r->application?->property->name ?? 'Corporate',
                'leave_type' => $r->leave_type,
                'start_date' => $r->start_date->format('M j, Y'),
                'end_date' => $r->end_date->format('M j, Y'),
                'hours' => $r->hours,
                'status' => $r->status,
                'reason' => $r->reason ?? '',
                'reviewer' => $r->reviewer->name ?? null,
            ])
            ->values()
            ->all();

        return Inertia::render('ats/time-off', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'requests' => $requests,
            'stats' => [
                'pending' => EmployeeTimeOffRequest::query()->where('status', 'pending')->count(),
                'approved' => EmployeeTimeOffRequest::query()->where('status', 'approved')->count(),
                'denied' => EmployeeTimeOffRequest::query()->where('status', 'denied')->count(),
                'approved_hours' => round((float) EmployeeTimeOffRequest::query()->where('status', 'approved')->sum('hours'), 1),
            ],
        ]);
    }

    public function training(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'property'])
            ->latest()
            ->get();

        $trainings = EmployeeTraining::query()
            ->with(['application.candidate', 'application.property', 'assigner'])
            ->latest()
            ->limit(150)
            ->get()
            ->map(fn (EmployeeTraining $t): array => [
                'ulid' => $t->ulid,
                'application_ulid' => $t->application !== null ? $t->application->ulid : '',
                'employee_code' => $t->application !== null ? sprintf('EXL-EMP-%05d', $t->application->id) : '—',
                'employee_name' => $t->application?->candidate !== null ? $t->application->candidate->fullName() : 'Employee',
                'property_name' => $t->application?->property->name ?? 'Corporate',
                'title' => $t->title,
                'category' => $t->category,
                'status' => $t->status,
                'due_date' => $t->due_date?->format('M j, Y'),
                'completed_at' => $t->completed_at?->format('M j, Y'),
                'notes' => $t->notes ?? '',
            ])
            ->values()
            ->all();

        return Inertia::render('ats/training-compliance', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'trainings' => $trainings,
            'stats' => [
                'total' => EmployeeTraining::query()->count(),
                'completed' => EmployeeTraining::query()->where('status', 'completed')->count(),
                'in_progress' => EmployeeTraining::query()->where('status', 'in_progress')->count(),
                'not_started' => EmployeeTraining::query()->where('status', 'not_started')->count(),
            ],
        ]);
    }

    public function performance(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'property'])
            ->latest()
            ->get();

        $reviews = EmployeePerformanceReview::query()
            ->with(['application.candidate', 'application.property', 'reviewer'])
            ->latest('reviewed_at')
            ->latest('id')
            ->limit(100)
            ->get()
            ->map(fn (EmployeePerformanceReview $p): array => [
                'ulid' => $p->ulid,
                'application_ulid' => $p->application !== null ? $p->application->ulid : '',
                'employee_code' => $p->application !== null ? sprintf('EXL-EMP-%05d', $p->application->id) : '—',
                'employee_name' => $p->application?->candidate !== null ? $p->application->candidate->fullName() : 'Employee',
                'position' => $p->application !== null ? $p->application->position_applied_for : '',
                'property_name' => $p->application?->property->name ?? 'Corporate',
                'review_period' => $p->review_period,
                'rating' => $p->rating,
                'status' => $p->status,
                'summary' => $p->summary,
                'goals' => $p->goals ?? '',
                'reviewer' => $p->reviewer->name ?? 'HR Manager',
                'reviewed_at' => $p->reviewed_at?->format('M j, Y') ?? $p->created_at?->format('M j, Y') ?? '',
            ])
            ->values()
            ->all();

        $avgRating = EmployeePerformanceReview::query()->avg('rating');

        return Inertia::render('ats/performance', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'reviews' => $reviews,
            'stats' => [
                'total' => EmployeePerformanceReview::query()->count(),
                'avg_rating' => $avgRating !== null ? round((float) $avgRating, 1) : 0.0,
                'high_performers' => EmployeePerformanceReview::query()->where('rating', '>=', 4)->count(),
                'active_employees' => $activeEmployees->count(),
            ],
        ]);
    }

    public function documents(): Response
    {
        $activeEmployees = $this->activeEmployeesQuery()
            ->with(['candidate', 'property'])
            ->latest()
            ->get();

        $activeIds = $activeEmployees->pluck('id');

        $documents = CandidateDocument::query()
            ->with(['application.candidate', 'application.property'])
            ->whereIn('application_id', $activeIds)
            ->latest()
            ->get()
            ->map(fn (CandidateDocument $doc): array => [
                'ulid' => $doc->ulid,
                'application_ulid' => $doc->application !== null ? $doc->application->ulid : '',
                'employee_code' => $doc->application !== null ? sprintf('EXL-EMP-%05d', $doc->application->id) : '—',
                'employee_name' => $doc->application?->candidate !== null ? $doc->application->candidate->fullName() : 'Employee',
                'property_name' => $doc->application?->property->name ?? 'Corporate',
                'document_type' => $doc->document_type,
                'original_name' => $doc->original_name,
                'status' => $doc->status,
                'file_ext' => strtolower(pathinfo($doc->original_name, PATHINFO_EXTENSION)),
                'uploaded_at' => $doc->created_at?->format('M j, Y') ?? '',
                'view_url' => route('portal.documents.view', ['document' => $doc->ulid]),
                'download_url' => route('portal.documents.download', ['document' => $doc->ulid]),
            ])
            ->values()
            ->all();

        return Inertia::render('ats/employee-documents', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $this->mapEmployeeOptions($activeEmployees),
            'documents' => $documents,
            'stats' => [
                'total' => count($documents),
                'verified' => collect($documents)->where('status', 'verified')->count(),
                'pending' => collect($documents)->where('status', 'uploaded')->count(),
                'rejected' => collect($documents)->where('status', 'rejected')->count(),
            ],
        ]);
    }

    public function updateProfile(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'position_applied_for' => ['required', 'string', 'max:150'],
            'department' => ['nullable', 'string', 'max:120'],
            'reports_to' => ['nullable', 'string', 'max:150'],
            'work_location' => ['nullable', 'string', 'max:180'],
            'property_id' => ['nullable', 'integer', 'exists:properties,id'],
            'hired_at' => ['nullable', 'date'],
            'hr_notes' => ['nullable', 'string', 'max:4000'],
        ]);

        $application->update([
            'position_applied_for' => $validated['position_applied_for'],
            'department' => $validated['department'] ?? $application->department,
            'reports_to' => $validated['reports_to'] ?? $application->reports_to,
            'work_location' => $validated['work_location'] ?? $application->work_location,
            'property_id' => $validated['property_id'] ?? $application->property_id,
            'hired_at' => $validated['hired_at'] ?? $application->hired_at,
            'hr_notes' => $validated['hr_notes'] ?? $application->hr_notes,
        ]);

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'employee.profile_updated',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return back();
    }

    public function sendMessage(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:140'],
            'message' => ['required', 'string', 'max:1000'],
        ]);

        PortalNotification::notifyCandidate(
            $application,
            (string) $validated['subject'],
            (string) $validated['message'],
            'info',
            '/portal',
        );

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'employee.message_sent',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => ['subject' => $validated['subject']],
        ]);

        return back();
    }

    public function uploadDocument(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', 'string', 'max:120'],
            'document' => ['required', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png', 'max:10240'],
        ]);

        /** @var UploadedFile $file */
        $file = $request->file('document');
        $documentType = trim((string) $validated['document_type']);
        $storedPath = $file->store("candidate-documents/{$application->ulid}", 'local');

        if ($storedPath === false) {
            throw ValidationException::withMessages(['document' => 'The document could not be stored. Try uploading it again.']);
        }

        /** @var list<array{disk: string, path: string}> $oldFiles */
        $oldFiles = [];

        try {
            DB::transaction(function () use ($request, $application, $documentType, $file, $storedPath, &$oldFiles): void {
                $existingDocs = CandidateDocument::query()
                    ->where('application_id', $application->id)
                    ->where('document_type', $documentType)
                    ->get(['id', 'disk', 'path']);

                foreach ($existingDocs as $existingDoc) {
                    if ($existingDoc->path !== '') {
                        $oldFiles[] = [
                            'disk' => $existingDoc->disk !== '' ? $existingDoc->disk : 'local',
                            'path' => $existingDoc->path,
                        ];
                    }
                }

                if ($existingDocs->isNotEmpty()) {
                    CandidateDocument::query()
                        ->whereIn('id', $existingDocs->pluck('id'))
                        ->delete();
                }

                CandidateDocument::query()->create([
                    'application_id' => $application->id,
                    'user_id' => $request->user()?->id,
                    'document_type' => $documentType,
                    'original_name' => $file->getClientOriginalName(),
                    'disk' => 'local',
                    'path' => $storedPath,
                    'size_bytes' => $file->getSize() ?: 0,
                    'status' => 'verified',
                ]);

                AuditLog::query()->create([
                    'user_id' => $request->user()?->id,
                    'action' => 'employee.document_uploaded',
                    'auditable_type' => Application::class,
                    'auditable_id' => $application->id,
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                    'metadata' => ['document_type' => $documentType],
                ]);
            });
        } catch (\Throwable $exception) {
            Storage::disk('local')->delete($storedPath);

            throw $exception;
        }

        foreach ($oldFiles as $oldFile) {
            Storage::disk($oldFile['disk'])->delete($oldFile['path']);
        }

        return back();
    }

    public function storeTraining(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'application_ulid' => ['required', 'string', 'exists:applications,ulid'],
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:80'],
            'status' => ['required', 'in:not_started,in_progress,completed'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $application = Application::query()->where('ulid', $validated['application_ulid'])->firstOrFail();

        EmployeeTraining::query()->create([
            'application_id' => $application->id,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'status' => $validated['status'],
            'due_date' => $validated['due_date'] ?? null,
            'completed_at' => $validated['status'] === 'completed' ? now() : null,
            'assigned_by' => $request->user()?->id,
            'notes' => $validated['notes'] ?? null,
        ]);

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'employee.training_assigned',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => ['title' => $validated['title']],
        ]);

        return back();
    }

    public function updateTrainingStatus(Request $request, EmployeeTraining $training): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:not_started,in_progress,completed'],
        ]);

        $training->update([
            'status' => $validated['status'],
            'completed_at' => $validated['status'] === 'completed' ? now() : null,
        ]);

        return back();
    }

    public function storeTimeOff(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'application_ulid' => ['required', 'string', 'exists:applications,ulid'],
            'leave_type' => ['required', 'in:pto,sick,holiday,unpaid'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'hours' => ['required', 'numeric', 'min:1', 'max:240'],
            'reason' => ['nullable', 'string', 'max:1000'],
        ]);

        $application = Application::query()->where('ulid', $validated['application_ulid'])->firstOrFail();

        EmployeeTimeOffRequest::query()->create([
            'application_id' => $application->id,
            'leave_type' => $validated['leave_type'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'hours' => (float) $validated['hours'],
            'status' => 'pending',
            'reason' => $validated['reason'] ?? null,
        ]);

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'employee.time_off_requested',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return back();
    }

    public function reviewTimeOff(Request $request, EmployeeTimeOffRequest $timeOff): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:approved,denied'],
        ]);

        $timeOff->update([
            'status' => $validated['status'],
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        $timeOff->loadMissing('application');
        if ($timeOff->application !== null) {
            PortalNotification::notifyCandidate(
                $timeOff->application,
                'Time Off Request '.ucfirst((string) $validated['status']),
                sprintf(
                    'Your %s request (%s – %s, %s hrs) was %s by HR.',
                    strtoupper($timeOff->leave_type),
                    $timeOff->start_date->format('M j'),
                    $timeOff->end_date->format('M j, Y'),
                    $timeOff->hours,
                    $validated['status'],
                ),
                $validated['status'] === 'approved' ? 'success' : 'warning',
                '/portal',
            );
        }

        return back();
    }

    public function storeAttendance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'application_ulid' => ['required', 'string', 'exists:applications,ulid'],
            'work_date' => ['required', 'date'],
            'clock_in' => ['nullable', 'string', 'max:20'],
            'clock_out' => ['nullable', 'string', 'max:20'],
            'hours_worked' => ['required', 'numeric', 'min:0', 'max:24'],
            'status' => ['required', 'in:present,late,remote,absent,on_leave'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $application = Application::query()->where('ulid', $validated['application_ulid'])->firstOrFail();

        EmployeeAttendance::query()->create([
            'application_id' => $application->id,
            'work_date' => $validated['work_date'],
            'clock_in' => $validated['clock_in'] ?? null,
            'clock_out' => $validated['clock_out'] ?? null,
            'hours_worked' => (float) $validated['hours_worked'],
            'status' => $validated['status'],
            'notes' => $validated['notes'] ?? null,
        ]);

        return back();
    }

    public function storePerformance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'application_ulid' => ['required', 'string', 'exists:applications,ulid'],
            'review_period' => ['required', 'string', 'max:60'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'status' => ['required', 'in:draft,submitted,acknowledged'],
            'summary' => ['required', 'string', 'max:2000'],
            'goals' => ['nullable', 'string', 'max:2000'],
        ]);

        $application = Application::query()->where('ulid', $validated['application_ulid'])->firstOrFail();

        EmployeePerformanceReview::query()->create([
            'application_id' => $application->id,
            'reviewer_id' => $request->user()?->id,
            'review_period' => $validated['review_period'],
            'rating' => (int) $validated['rating'],
            'status' => $validated['status'],
            'summary' => $validated['summary'],
            'goals' => $validated['goals'] ?? null,
            'reviewed_at' => now()->toDateString(),
        ]);

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'employee.performance_reviewed',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => ['period' => $validated['review_period'], 'rating' => $validated['rating']],
        ]);

        return back();
    }

    /**
     * @return Builder<Application>
     */
    private function activeEmployeesQuery()
    {
        return Application::query()
            ->where('stage', ApplicationStage::ActiveEmployee->value)
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value]);
    }

    /**
     * @param  Collection<int, Application>  $employees
     * @return array<int, array<string, mixed>>
     */
    private function mapEmployeeOptions(Collection $employees): array
    {
        return $employees
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'employee_code' => sprintf('EXL-EMP-%05d', $app->id),
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Employee',
                'position' => $app->position_applied_for,
                'property_name' => $app->property->name ?? 'Corporate',
            ])
            ->values()
            ->all();
    }
}

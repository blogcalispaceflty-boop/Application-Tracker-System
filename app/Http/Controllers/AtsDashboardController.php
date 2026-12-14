<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\AuditLog;
use App\Models\CandidateDocument;
use App\Models\Interview;
use App\Models\JobRequisition;
use App\Models\OfferLetter;
use App\Models\PortalIntegration;
use App\Models\PortalNotification;
use App\Models\Property;
use App\Services\Cache\AtsCacheService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AtsDashboardController extends Controller
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    public function dashboard(Request $request): Response
    {
        $position = is_string($request->query('position')) ? $request->query('position') : '';
        $propertyId = is_numeric($request->query('property_id')) ? (int) $request->query('property_id') : null;
        $stage = is_string($request->query('stage')) ? $request->query('stage') : '';
        $search = is_string($request->query('search')) ? trim($request->query('search')) : '';
        $status = is_string($request->query('status')) ? ApplicationStatus::tryFrom($request->query('status')) : null;
        $requisitionId = (int) $request->query('requisition_id', 0);

        $query = Application::query()
            ->with(['candidate', 'property', 'jobRequisition'])
            ->latest()
            ->orderByDesc('id');

        if ($requisitionId > 0) {
            $query->where('job_requisition_id', $requisitionId);
        }

        if ($status !== null) {
            $query->where('status', $status);
        }

        if ($position !== '') {
            $query->where('position_applied_for', $position);
        }

        if ($propertyId !== null) {
            $query->where('property_id', $propertyId);
        }

        if ($stage !== '') {
            $query->where('stage', $stage);
        }

        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder->where('position_applied_for', 'like', "%{$search}%")
                    ->orWhereHas('candidate', function ($candidateQuery) use ($search): void {
                        $candidateQuery->where('first_name', 'like', "%{$search}%")
                            ->orWhere('last_name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    })
                    ->orWhereHas('property', function ($propertyQuery) use ($search): void {
                        $propertyQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('city', 'like', "%{$search}%");
                    });
            });
        }

        $page = $query->paginate(25)->withQueryString();
        $pipeline = $page->getCollection()->map(fn (Application $app): array => [
            'ulid' => $app->ulid,
            'candidate_name' => $app->candidate !== null ? $app->candidate->fullName() : 'Unknown Candidate',
            'candidate_email' => $app->candidate->email ?? '',
            'candidate_initials' => $this->initials($app->candidate?->first_name, $app->candidate?->last_name),
            'position' => $app->position_applied_for,
            'property_name' => $app->property->name ?? 'Multiple Properties',
            'property_location' => $app->property !== null ? "{$app->property->city}, {$app->property->state}" : 'Los Angeles, CA',
            'stage' => $app->stage->value,
            'stage_label' => $app->stage->label(),
            'status' => $app->status->value,
            'status_label' => $app->status->label(),
            'source_portal' => $app->source_portal,
            'next_action' => $app->isClosed() || $app->stage === ApplicationStage::ActiveEmployee
                ? '—'
                : ($app->next_action ?? 'Review application'),
            'next_action_date' => $app->next_action_date?->format('m/d'),
            'resume_url' => $app->resume_path !== null ? route('ats.applications.resume', $app->ulid) : null,
        ])->values()->all();

        $properties = Property::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'state'])
            ->all();

        $positions = Application::query()
            ->select('position_applied_for')
            ->distinct()
            ->orderBy('position_applied_for')
            ->pluck('position_applied_for')
            ->all();

        $portalTotals = Application::query()
            ->selectRaw('source_portal, count(*) as aggregate')
            ->groupBy('source_portal')
            ->pluck('aggregate', 'source_portal')
            ->map(fn (mixed $c): int => (int) $c)
            ->all();

        $totalPortalApps = array_sum($portalTotals);
        $portalLabels = [
            'indeed' => ['name' => 'Indeed Apply', 'color' => 'bg-blue-600'],
            'linkedin' => ['name' => 'LinkedIn Connect', 'color' => 'bg-sky-500'],
            'career_site' => ['name' => 'Career Site', 'color' => 'bg-teal-600'],
            'ziprecruiter' => ['name' => 'ZipRecruiter', 'color' => 'bg-amber-500'],
        ];

        $portalSources = collect($portalLabels)->map(function (array $meta, string $slug) use ($portalTotals, $totalPortalApps): array {
            $count = $portalTotals[$slug] ?? 0;
            $pct = $totalPortalApps > 0 ? (int) round(($count / $totalPortalApps) * 100) : 0;

            return [
                'name' => $meta['name'],
                'count' => $count,
                'pct' => $pct,
                'color' => $meta['color'],
            ];
        })->values()->all();

        return Inertia::render('dashboard', [
            'lifecycle' => $this->cacheService->getLifecycleCounts($propertyId),
            'pipeline' => $pipeline,
            'pagination' => [
                'total' => $page->total(),
                'from' => $page->firstItem(),
                'to' => $page->lastItem(),
                'previous' => $page->previousPageUrl(),
                'next' => $page->nextPageUrl(),
            ],
            'statuses' => array_map(fn (ApplicationStatus $status): array => [
                'value' => $status->value,
                'label' => $status->label(),
            ], ApplicationStatus::cases()),
            'requisitionTitle' => $requisitionId > 0 ? JobRequisition::find($requisitionId)?->title : null,
            'portalSources' => $portalSources,
            'properties' => $properties,
            'positions' => $positions,
            'filters' => [
                'position' => $position,
                'property_id' => $propertyId,
                'stage' => $stage,
                'search' => $search,
                'status' => $status?->value ?? '',
                'requisition_id' => $requisitionId ?: null,
            ],
        ]);
    }

    public function updateStage(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'stage' => ['required', Rule::enum(ApplicationStage::class)],
            'status' => ['nullable', Rule::enum(ApplicationStatus::class)],
        ]);

        $newStage = ApplicationStage::from($validated['stage']);
        $updated = DB::transaction(function () use ($request, $application, $newStage, $validated): bool {
            $application = Application::query()->lockForUpdate()->findOrFail($application->id);
            $previousStage = $application->stage;

            if ($newStage === $previousStage && ! isset($validated['status'])) {
                return false;
            }

            if ($previousStage === ApplicationStage::ActiveEmployee || $application->isClosed()
                || ($previousStage === ApplicationStage::Onboarding && $newStage !== ApplicationStage::ActiveEmployee)
                || $newStage === ApplicationStage::Onboarding) {
                throw ValidationException::withMessages(['stage' => 'Use the offer and onboarding steps to manage this application.']);
            }

            if ($newStage === ApplicationStage::ActiveEmployee && ($blockers = $application->onboardingBlockers()) !== []) {
                throw ValidationException::withMessages(['stage' => implode(' ', $blockers)]);
            }

            $application->update([
                'stage' => $newStage,
                'status' => $newStage === ApplicationStage::ActiveEmployee
                    ? ApplicationStatus::Completed
                    : ($validated['status'] ?? ApplicationStatus::InProgress),
                'next_action' => match ($newStage) {
                    ApplicationStage::Screening => 'Review applicant',
                    ApplicationStage::Assessment => 'Check assessment progress',
                    ApplicationStage::Interview => 'Schedule or review interview',
                    ApplicationStage::Offer => 'Prepare offer letter',
                    default => null,
                },
                'next_action_date' => null,
                'hired_at' => $newStage === ApplicationStage::ActiveEmployee ? today() : $application->hired_at,
            ]);

            AuditLog::query()->create([
                'user_id' => $request->user()?->id,
                'action' => $newStage === ApplicationStage::ActiveEmployee ? 'onboarding.employee_activated' : 'application.stage_updated',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'metadata' => ['from' => $previousStage->value, 'to' => $newStage->value],
            ]);

            return true;
        });

        if (! $updated) {
            return back();
        }

        $this->cacheService->invalidateApplicationMetrics($application->property_id);

        if ($newStage === ApplicationStage::Offer) {
            return back();
        }

        $candidateMsg = match ($newStage) {
            ApplicationStage::Assessment => "Your application for {$application->position_applied_for} was approved! Open Assessment to begin.",
            ApplicationStage::Interview => "Great news! You have advanced to Interview & Selection for {$application->position_applied_for}.",
            ApplicationStage::ActiveEmployee => 'Congratulations! HR has cleared your onboarding and activated your employee profile.',
            default => "Your application stage was updated to {$newStage->label()}.",
        };

        PortalNotification::notifyCandidate(
            $application,
            "Stage Updated: {$newStage->label()}",
            $candidateMsg,
            $newStage === ApplicationStage::Offer || $newStage === ApplicationStage::ActiveEmployee ? 'success' : 'info',
            '/portal',
        );

        return back();
    }

    public function downloadResume(Application $application): StreamedResponse
    {
        abort_if($application->resume_disk === null || $application->resume_path === null, 404);
        $disk = Storage::disk($application->resume_disk);
        abort_unless($disk->exists($application->resume_path), 404);

        return $disk->download($application->resume_path, $application->resume_original_name ?? 'resume');
    }

    public function destroyApplication(Request $request, Application $application): RedirectResponse
    {
        $application->loadMissing(['candidate', 'user', 'candidateDocuments']);
        $propertyId = $application->property_id;
        $candidateName = $application->candidate !== null ? $application->candidate->fullName() : 'Candidate';
        $applicationId = $application->id;

        DB::transaction(function () use ($application): void {
            foreach ($application->candidateDocuments as $doc) {
                if (Storage::disk($doc->disk)->exists($doc->path)) {
                    Storage::disk($doc->disk)->delete($doc->path);
                }
            }

            if ($application->resume_path !== null && $application->resume_disk !== null) {
                if (Storage::disk($application->resume_disk)->exists($application->resume_path)) {
                    Storage::disk($application->resume_disk)->delete($application->resume_path);
                }
            }

            PortalNotification::query()
                ->where('application_id', $application->id)
                ->delete();

            $candidateUser = $application->user;
            if ($candidateUser !== null && $candidateUser->isCandidate()) {
                if ($candidateUser->avatar_path !== null) {
                    $disk = (string) config('ats.documents.disk', 'local');
                    if (Storage::disk($disk)->exists($candidateUser->avatar_path)) {
                        Storage::disk($disk)->delete($candidateUser->avatar_path);
                    }
                }
                PortalNotification::query()
                    ->where('user_id', $candidateUser->id)
                    ->delete();
            }

            $application->assessmentAttempts()->delete();
            $application->candidateDocuments()->delete();
            $application->educations()->delete();
            $application->employments()->delete();
            $application->references()->delete();

            $candidate = $application->candidate;
            $application->delete();

            if ($candidate !== null && $candidate->applications()->count() === 0) {
                $candidate->delete();
            }

            if ($candidateUser !== null && $candidateUser->isCandidate()) {
                $candidateUser->delete();
            }
        });

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'candidate.deleted_all_records',
            'auditable_type' => Application::class,
            'auditable_id' => $applicationId,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => ['candidate_name' => $candidateName],
        ]);

        $this->cacheService->invalidateApplicationMetrics($propertyId);

        return to_route('ats.interviews');
    }

    public function updateDocumentStatus(Request $request, CandidateDocument $document): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:submitted,verified,rejected'],
        ]);

        $newStatus = (string) $validated['status'];
        DB::transaction(function () use ($document, $newStatus): void {
            Application::query()->lockForUpdate()->findOrFail($document->application_id);
            $document->update(['status' => $newStatus]);
        });

        $document->loadMissing('application');
        if ($document->application !== null) {
            $statusLabel = match ($newStatus) {
                'verified' => 'Approved',
                'rejected' => 'Needs Re-Upload',
                default => 'Submitted',
            };

            PortalNotification::notifyCandidate(
                $document->application,
                "Document {$statusLabel}: {$document->document_type}",
                $newStatus === 'verified'
                    ? "HR has verified and approved your {$document->document_type}."
                    : "HR requested a re-upload for your {$document->document_type}. Please upload a clear copy in Documents.",
                $newStatus === 'verified' ? 'success' : 'warning',
                '/portal',
            );

            AuditLog::query()->create([
                'user_id' => $request->user()?->id,
                'action' => "document.{$newStatus}",
                'auditable_type' => Application::class,
                'auditable_id' => $document->application->id,
                'metadata' => [
                    'document_type' => $document->document_type,
                    'original_name' => $document->original_name,
                ],
            ]);
        }

        return back();
    }

    public function jobOpenings(): Response
    {
        $requisitions = JobRequisition::query()
            ->with('property')
            ->withCount('applications')
            ->latest()
            ->get()
            ->map(fn (JobRequisition $req): array => [
                'id' => $req->id,
                'ulid' => $req->ulid,
                'property_id' => $req->property_id,
                'code' => $req->code,
                'title' => $req->title,
                'department' => $req->department,
                'employment_type' => $req->employment_type,
                'compensation_range' => $req->compensation_range ?? 'Competitive',
                'status' => $req->status,
                'requires_driving' => $req->requires_driving,
                'publish_to_portals' => $req->publish_to_portals,
                'description' => $req->description ?? '',
                'applications_count' => $req->applications_count,
                'property_name' => $req->property->name ?? 'Corporate',
                'property_location' => $req->property !== null
                    ? "{$req->property->city}, {$req->property->state}"
                    : 'Los Angeles, CA',
                'apply_url' => route('apply.create', ['requisition' => $req->code]),
                'pipeline_url' => route('dashboard', ['requisition_id' => $req->id]),
            ])
            ->values()
            ->all();

        $properties = Property::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'state'])
            ->all();

        return Inertia::render('ats/job-openings', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'requisitions' => $requisitions,
            'properties' => $properties,
        ]);
    }

    public function storeJobOpening(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'property_id' => ['required', 'integer', 'exists:properties,id'],
            'title' => ['required', 'string', 'max:150'],
            'department' => ['required', 'string', 'max:100'],
            'employment_type' => ['required', 'string', 'max:64'],
            'compensation_range' => ['nullable', 'string', 'max:100'],
            'requires_driving' => ['boolean'],
            'publish_to_portals' => ['boolean'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        $nextNumber = JobRequisition::query()->count() + 1;
        $code = sprintf('REQ-%s-%03d', now()->format('Y'), $nextNumber);

        while (JobRequisition::query()->where('code', $code)->exists()) {
            $nextNumber++;
            $code = sprintf('REQ-%s-%03d', now()->format('Y'), $nextNumber);
        }

        JobRequisition::query()->create([
            'property_id' => (int) $validated['property_id'],
            'title' => (string) $validated['title'],
            'code' => $code,
            'department' => (string) $validated['department'],
            'employment_type' => (string) $validated['employment_type'],
            'compensation_range' => $validated['compensation_range'] ?? null,
            'status' => 'open',
            'requires_driving' => (bool) ($validated['requires_driving'] ?? false),
            'publish_to_portals' => (bool) ($validated['publish_to_portals'] ?? true),
            'description' => $validated['description'] ?? null,
        ]);

        $this->cacheService->invalidateRequisitionLookups();
        $this->cacheService->invalidateApplicationMetrics((int) $validated['property_id']);

        return back();
    }

    public function updateJobOpening(Request $request, JobRequisition $requisition): RedirectResponse
    {
        $validated = $request->validate([
            'property_id' => ['required', 'integer', 'exists:properties,id'],
            'title' => ['required', 'string', 'max:150'],
            'department' => ['required', 'string', 'max:100'],
            'employment_type' => ['required', 'string', 'max:64'],
            'compensation_range' => ['nullable', 'string', 'max:100'],
            'requires_driving' => ['boolean'],
            'publish_to_portals' => ['boolean'],
            'description' => ['nullable', 'string', 'max:2000'],
        ]);

        $requisition->update([
            'property_id' => (int) $validated['property_id'],
            'title' => (string) $validated['title'],
            'department' => (string) $validated['department'],
            'employment_type' => (string) $validated['employment_type'],
            'compensation_range' => $validated['compensation_range'] ?? null,
            'requires_driving' => (bool) ($validated['requires_driving'] ?? false),
            'publish_to_portals' => (bool) ($validated['publish_to_portals'] ?? true),
            'description' => $validated['description'] ?? null,
        ]);

        $this->cacheService->invalidateRequisitionLookups();
        $this->cacheService->invalidateApplicationMetrics((int) $validated['property_id']);

        return back();
    }

    public function toggleJobOpeningStatus(JobRequisition $requisition): RedirectResponse
    {
        $newStatus = $requisition->status === 'open' ? 'closed' : 'open';
        $requisition->update(['status' => $newStatus]);

        $this->cacheService->invalidateRequisitionLookups();
        $this->cacheService->invalidateApplicationMetrics($requisition->property_id);

        return back();
    }

    public function destroyJobOpening(JobRequisition $requisition): RedirectResponse
    {
        $propertyId = $requisition->property_id;
        $requisition->delete();

        $this->cacheService->invalidateRequisitionLookups();
        $this->cacheService->invalidateApplicationMetrics($propertyId);

        return back();
    }

    public function interviews(Request $request, ?Application $application = null): Response
    {
        $allApplications = Application::query()
            ->with(['candidate', 'property', 'jobRequisition', 'assessmentAttempts', 'interviews', 'user'])
            ->latest()
            ->get();

        $selected = $application;
        $selected?->loadMissing(['candidate', 'property', 'jobRequisition', 'assessmentAttempts', 'candidateDocuments', 'interviews', 'offerLetter', 'user', 'educations', 'employments', 'references']);

        $formatAttempt = static function (Application $app): ?array {
            $latest = $app->assessmentAttempts->first();
            if ($latest === null) {
                return null;
            }

            return [
                'department' => $latest->department,
                'scored_marks' => $latest->scored_marks,
                'total_marks' => $latest->total_marks,
                'percentage' => $latest->percentage,
                'passed' => $latest->passed,
                'submitted' => $latest->submitted_at !== null,
                'submitted_at' => $latest->submitted_at?->format('M j, Y g:i A'),
                'violations_count' => $latest->violations_count,
                'flagged_for_cheating' => $latest->flagged_for_cheating,
                'violation_logs' => $latest->violation_logs ?? [],
            ];
        };

        $resolveAvatarUrl = static function (Application $app): ?string {
            if ($app->user !== null && $app->user->avatar_path !== null) {
                return route('portal.avatar.show', ['user' => $app->user->id]);
            }

            return null;
        };

        $categoryBreakdown = [];
        $activityLogs = [];

        if ($selected !== null) {
            $latestAttempt = $selected->assessmentAttempts->first();
            if ($latestAttempt !== null && $latestAttempt->submitted_at !== null && $latestAttempt->question_ids !== []) {
                $questionsMap = AssessmentQuestion::query()
                    ->whereIn('id', $latestAttempt->question_ids)
                    ->get()
                    ->keyBy('id');
                $savedAnswers = $latestAttempt->answers ?? [];
                /** @var array<string, array{category: string, scored: int, total: int}> $byCategory */
                $byCategory = [];

                foreach ($latestAttempt->question_ids as $qid) {
                    /** @var AssessmentQuestion|null $q */
                    $q = $questionsMap->get($qid);
                    if ($q === null) {
                        continue;
                    }
                    $cat = $q->category;
                    if (! isset($byCategory[$cat])) {
                        $byCategory[$cat] = ['category' => $cat, 'scored' => 0, 'total' => 0];
                    }
                    $byCategory[$cat]['total'] += (int) $q->marks;
                    $choice = strtoupper(trim((string) ($savedAnswers[$qid] ?? $savedAnswers[(string) $qid] ?? '')));
                    if ($choice === strtoupper($q->correct_option)) {
                        $byCategory[$cat]['scored'] += (int) $q->marks;
                    }
                }

                foreach ($byCategory as $row) {
                    $pct = $row['total'] > 0 ? (int) round(($row['scored'] / $row['total']) * 100) : 0;
                    $categoryBreakdown[] = [
                        'category' => $row['category'],
                        'scored' => $row['scored'],
                        'total' => $row['total'],
                        'percent' => $pct,
                    ];
                }
            }

            $activityLogs = AuditLog::query()
                ->where('auditable_type', Application::class)
                ->where('auditable_id', $selected->id)
                ->latest()
                ->limit(20)
                ->get()
                ->map(fn (AuditLog $log): array => [
                    'id' => $log->id,
                    'action' => ucwords(str_replace(['.', '_'], ' ', $log->action)),
                    'time' => $log->created_at->format('M j, Y g:i A'),
                ])
                ->values()
                ->all();
        }

        return Inertia::render('ats/interviews', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'flashInviteLink' => $request->session()->get('invite_link'),
            'selected' => $selected !== null ? [
                'ulid' => $selected->ulid,
                'candidate_name' => $selected->candidate !== null ? $selected->candidate->fullName() : 'Candidate',
                'initials' => $this->initials($selected->candidate?->first_name, $selected->candidate?->last_name),
                'avatar_url' => $resolveAvatarUrl($selected),
                'email' => $selected->candidate->email ?? '',
                'phone' => $selected->candidate->phone ?? 'Not provided',
                'location' => $selected->candidate !== null && $selected->candidate->city !== null
                    ? "{$selected->candidate->city}, {$selected->candidate->state}"
                    : 'Not specified',
                'position' => $selected->position_applied_for,
                'property_name' => $selected->property->name ?? 'Corporate',
                'property_address' => $selected->property !== null
                    ? trim(implode(', ', array_filter([$selected->property->address, $selected->property->city, $selected->property->state])))
                    : '',
                'stage' => $selected->stage->value,
                'stage_label' => $selected->stage->label(),
                'status_label' => $selected->status->label(),
                'source_portal' => $selected->source_portal,
                'salary' => $selected->salary_expectations ?? ($selected->jobRequisition->compensation_range ?? 'Not specified'),
                'skill_tags' => $selected->candidate->skill_tags ?? [],
                'start_date' => $selected->available_start_date?->format('F j, Y') ?? 'TBD',
                'applied_at' => $selected->created_at?->format('M j, Y') ?? '',
                'offer_approved' => $selected->offer_approved_by_candidate_at !== null,
                'offer_approved_at' => $selected->offer_approved_by_candidate_at?->format('M j, Y g:i A'),
                'offer_signature' => $selected->offer_signature,
                'offer_letter' => $selected->offerLetter !== null ? [
                    'ulid' => $selected->offerLetter->ulid,
                    'company_name' => $selected->offerLetter->company_name,
                    'company_address' => $selected->offerLetter->company_address ?? '',
                    'company_logo_url' => $selected->offerLetter->company_logo_path !== null
                        ? route('portal.offers.logo', ['offer' => $selected->offerLetter->ulid])
                        : null,
                    'candidate_name' => $selected->offerLetter->candidate_name,
                    'position_title' => $selected->offerLetter->position_title,
                    'property_name' => $selected->offerLetter->property_name ?? '',
                    'employment_type' => $selected->offerLetter->employment_type,
                    'compensation' => $selected->offerLetter->compensation,
                    'pay_frequency' => $selected->offerLetter->pay_frequency,
                    'start_date' => $selected->offerLetter->start_date?->format('Y-m-d') ?? '',
                    'start_date_formatted' => $selected->offerLetter->start_date?->format('F j, Y') ?? 'TBD',
                    'expiration_date' => $selected->offerLetter->expiration_date?->format('Y-m-d') ?? '',
                    'reporting_to' => $selected->offerLetter->reporting_to ?? '',
                    'benefits_summary' => $selected->offerLetter->benefits_summary ?? '',
                    'letter_body' => $selected->offerLetter->letter_body,
                    'hr_signer_name' => $selected->offerLetter->hr_signer_name ?? '',
                    'hr_signer_title' => $selected->offerLetter->hr_signer_title ?? '',
                    'attachment_name' => $selected->offerLetter->attachment_original_name,
                    'attachment_url' => $selected->offerLetter->attachment_path !== null
                        ? route('portal.offers.attachment', ['offer' => $selected->offerLetter->ulid])
                        : null,
                    'document_url' => route('portal.offers.document', ['offer' => $selected->offerLetter->ulid]),
                    'status' => $selected->offerLetter->status,
                    'sent_at' => $selected->offerLetter->sent_at?->format('M j, Y g:i A'),
                    'signed_at' => $selected->offerLetter->signed_at?->format('M j, Y g:i A'),
                    'signature_type' => $selected->offerLetter->signature_type,
                    'signature_name' => $selected->offerLetter->signature_name,
                    'signature_data' => $selected->offerLetter->signature_data,
                    'signature_hash' => $selected->offerLetter->signature_hash,
                ] : null,
                'willing_to_work_overtime' => (bool) $selected->willing_to_work_overtime,
                'legally_authorized_us' => (bool) $selected->legally_authorized_us,
                'has_valid_drivers_license' => (bool) $selected->has_valid_drivers_license,
                'employment_type' => $selected->jobRequisition->employment_type ?? 'Full-time',
                'invite_url' => $selected->portal_invite_token !== null
                    ? route('portal.setup-password', ['token' => $selected->portal_invite_token])
                    : null,
                'has_portal_account' => $selected->user_id !== null,
                'assessment' => $formatAttempt($selected),
                'category_breakdown' => $categoryBreakdown,
                'activity_logs' => $activityLogs,
                'educations' => $selected->educations->map(fn ($e): array => [
                    'id' => $e->id,
                    'level' => ucwords(str_replace('_', ' ', (string) $e->level)),
                    'institution' => (string) $e->institution_name_location,
                    'degree' => (string) ($e->degree_type ?? $e->major ?? ''),
                ])->values()->all(),
                'employments' => $selected->employments->map(fn ($emp): array => [
                    'id' => $emp->id,
                    'company' => (string) $emp->company_name,
                    'title' => (string) $emp->last_job_title,
                    'dates' => trim(((string) ($emp->employed_from ?? '')).' – '.((string) ($emp->employed_to ?? 'Present')), ' –'),
                ])->values()->all(),
                'references' => $selected->references->map(fn ($ref): array => [
                    'id' => $ref->id,
                    'name' => (string) $ref->name,
                    'relationship' => (string) ($ref->relationship ?? ''),
                    'phone' => (string) ($ref->phone ?? ''),
                ])->values()->all(),
                'documents' => $selected->candidateDocuments->map(fn (CandidateDocument $doc): array => [
                    'ulid' => $doc->ulid,
                    'document_type' => $doc->document_type,
                    'original_name' => $doc->original_name,
                    'file_ext' => strtolower(pathinfo($doc->original_name, PATHINFO_EXTENSION)),
                    'status' => $doc->status,
                    'uploaded_at' => $doc->created_at?->format('M j, Y g:i A') ?? '',
                    'view_url' => route('portal.documents.view', ['document' => $doc->ulid]),
                    'download_url' => route('portal.documents.download', ['document' => $doc->ulid]),
                ])->values()->all(),
                'interviews' => $selected->interviews->map(fn (Interview $iv): array => [
                    'ulid' => $iv->ulid,
                    'interview_type' => $iv->interview_type,
                    'scheduled_at' => $iv->scheduled_at->format('M j, Y g:i A'),
                    'scheduled_at_iso' => $iv->scheduled_at->format('Y-m-d\TH:i'),
                    'location_or_link' => $iv->location_or_link,
                    'interviewer_name' => $iv->interviewer_name,
                    'instructions' => $iv->instructions,
                    'status' => $iv->status,
                    'rating' => $iv->rating,
                    'recommendation' => $iv->recommendation,
                    'hr_notes' => $iv->hr_notes,
                    'evaluated_at' => $iv->evaluated_at?->format('M j, Y g:i A'),
                ])->values()->all(),
            ] : null,
            'candidateList' => $allApplications->map(function (Application $app) use ($formatAttempt, $resolveAvatarUrl): array {
                $latestIv = $app->interviews->first();

                return [
                    'ulid' => $app->ulid,
                    'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Candidate',
                    'initials' => $this->initials($app->candidate?->first_name, $app->candidate?->last_name),
                    'avatar_url' => $resolveAvatarUrl($app),
                    'email' => $app->candidate->email ?? '',
                    'phone' => $app->candidate->phone ?? '',
                    'position' => $app->position_applied_for,
                    'property_name' => $app->property->name ?? 'Corporate',
                    'stage' => $app->stage->value,
                    'stage_label' => $app->stage->label(),
                    'status_label' => $app->status->label(),
                    'source_portal' => $app->source_portal,
                    'applied_at' => $app->created_at?->format('M j, Y') ?? '',
                    'assessment' => $formatAttempt($app),
                    'latest_interview' => $latestIv !== null ? [
                        'interview_type' => $latestIv->interview_type,
                        'scheduled_at' => $latestIv->scheduled_at->format('M j, g:i A'),
                        'status' => $latestIv->status,
                        'rating' => $latestIv->rating,
                        'recommendation' => $latestIv->recommendation,
                    ] : null,
                ];
            })->values()->all(),
        ]);
    }

    public function scheduleInterview(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'interview_type' => ['required', 'string', Rule::in(['in_person', 'video'])],
            'scheduled_at' => ['required', 'date'],
            'location_or_link' => ['required', 'string', 'max:500'],
            'interviewer_name' => ['required', 'string', 'max:150'],
            'instructions' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($request, $application, $validated): void {
            $application = Application::query()->lockForUpdate()->findOrFail($application->id);

            if ($application->isClosed() || in_array($application->stage, [
                ApplicationStage::Offer,
                ApplicationStage::Onboarding,
                ApplicationStage::ActiveEmployee,
            ], true)) {
                throw ValidationException::withMessages(['interview' => 'Interviews can be scheduled while the application is open and before the offer stage.']);
            }

            $interview = $application->interviews()->where('status', 'scheduled')->first();
            $rescheduled = $interview !== null;
            $interview ??= $application->interviews()->make();
            $interview->fill([
                'scheduled_by_user_id' => $request->user()?->id,
                'interview_type' => (string) $validated['interview_type'],
                'scheduled_at' => $validated['scheduled_at'],
                'location_or_link' => trim((string) $validated['location_or_link']),
                'interviewer_name' => trim((string) $validated['interviewer_name']),
                'instructions' => isset($validated['instructions']) && trim((string) $validated['instructions']) !== ''
                    ? trim((string) $validated['instructions'])
                    : null,
                'status' => 'scheduled',
            ]);

            $interview->save();

            $application->update([
                'stage' => ApplicationStage::Interview,
                'status' => ApplicationStatus::InProgress,
                'next_action' => 'Conduct interview',
                'next_action_date' => $interview->scheduled_at->toDateString(),
            ]);

            AuditLog::query()->create([
                'user_id' => $request->user()?->id,
                'action' => $rescheduled ? 'interview.rescheduled' : 'interview.scheduled',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'metadata' => [
                    'interview_ulid' => $interview->ulid,
                    'interview_type' => $interview->interview_type,
                    'scheduled_at' => $interview->scheduled_at->toIso8601String(),
                    'interviewer_name' => $interview->interviewer_name,
                ],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            $modeLabel = $interview->interview_type === 'in_person'
                ? 'In-Person Office Visit'
                : 'Online Video Interview';

            if ($application->user_id !== null) {
                $when = $interview->scheduled_at->format('M j, Y \a\t g:i A');
                $details = $interview->interview_type === 'in_person'
                    ? "Location: {$interview->location_or_link}"
                    : 'Open your Candidate Portal to join the video interview link.';

                PortalNotification::notifyCandidate(
                    $application,
                    $rescheduled ? "{$modeLabel} Rescheduled" : "{$modeLabel} Scheduled",
                    "Your {$modeLabel} for {$application->position_applied_for} with {$interview->interviewer_name} is set for {$when}. {$details}",
                    'interview',
                    route('portal.dashboard'),
                );
            }
        });

        $this->cacheService->invalidateApplicationMetrics($application->property_id);

        return back();
    }

    public function evaluateInterview(Request $request, Interview $interview): RedirectResponse
    {
        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'recommendation' => ['required', 'string', Rule::in(['strong_hire', 'hire', 'hold', 'reject'])],
            'hr_notes' => ['nullable', 'string', 'max:2000'],
            'decision' => ['nullable', 'string', Rule::in(['save_only', 'offer', 'reject'])],
        ]);

        $interview->update([
            'rating' => (int) $validated['rating'],
            'recommendation' => (string) $validated['recommendation'],
            'hr_notes' => isset($validated['hr_notes']) && trim((string) $validated['hr_notes']) !== ''
                ? trim((string) $validated['hr_notes'])
                : null,
            'status' => 'completed',
            'evaluated_at' => now(),
        ]);

        $application = $interview->application;
        $decision = (string) ($validated['decision'] ?? 'save_only');

        if ($application !== null) {
            AuditLog::query()->create([
                'user_id' => $request->user()?->id,
                'action' => 'interview.evaluated',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'metadata' => [
                    'interview_ulid' => $interview->ulid,
                    'rating' => $interview->rating,
                    'recommendation' => $interview->recommendation,
                    'decision' => $decision,
                ],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            if ($decision === 'offer' && $application->stage === ApplicationStage::Interview && ! $application->isClosed()) {
                $application->update([
                    'stage' => ApplicationStage::Offer,
                    'status' => ApplicationStatus::InProgress,
                    'next_action' => 'Prepare offer letter',
                    'next_action_date' => null,
                ]);
            } elseif ($decision === 'reject' && $application->stage === ApplicationStage::Interview && ! $application->isClosed()) {
                $application->update([
                    'status' => ApplicationStatus::Rejected,
                ]);

                if ($application->user_id !== null) {
                    PortalNotification::notifyCandidate(
                        $application,
                        'Application Status Updated',
                        "Thank you for interviewing for {$application->position_applied_for}. Your application status has been updated by HR.",
                        'stage',
                        route('portal.dashboard'),
                    );
                }
            }

            $this->cacheService->invalidateApplicationMetrics($application->property_id);
        }

        return back();
    }

    public function storeOfferLetter(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'company_name' => ['required', 'string', 'max:150'],
            'company_address' => ['nullable', 'string', 'max:255'],
            'position_title' => ['required', 'string', 'max:150'],
            'property_name' => ['nullable', 'string', 'max:150'],
            'employment_type' => ['required', 'string', 'max:64'],
            'compensation' => ['required', 'string', 'max:120'],
            'pay_frequency' => ['required', 'string', 'max:64'],
            'start_date' => ['nullable', 'date'],
            'expiration_date' => ['nullable', 'date'],
            'reporting_to' => ['nullable', 'string', 'max:150'],
            'benefits_summary' => ['nullable', 'string', 'max:2000'],
            'letter_body' => ['required', 'string', 'max:12000'],
            'hr_signer_name' => ['nullable', 'string', 'max:150'],
            'hr_signer_title' => ['nullable', 'string', 'max:150'],
            'company_logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:4096'],
            'attachment_pdf' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ]);

        DB::transaction(function () use ($request, $application, $validated): void {
            $application = Application::query()->lockForUpdate()->findOrFail($application->id);

            $disk = (string) config('ats.documents.disk', 'local');
            $existing = $application->offerLetter;

            if ($application->isClosed() || $application->offer_approved_by_candidate_at !== null
                || $existing?->status === 'signed' || $application->stage === ApplicationStage::ActiveEmployee) {
                throw ValidationException::withMessages(['offer' => 'The offer can only be edited while the application is open and the offer is unsigned.']);
            }

            $logoPath = $existing?->company_logo_path;
            $logoFile = $request->file('company_logo');
            if ($logoFile !== null) {
                $logoName = 'offer-logo-'.Str::uuid().'.'.strtolower($logoFile->getClientOriginalExtension() ?: 'png');
                $storedLogo = $logoFile->storeAs('private/ats-offer-logos', $logoName, ['disk' => $disk]);
                if ($storedLogo !== false) {
                    $logoPath = $storedLogo;
                }
            }

            $attachmentDisk = $existing?->attachment_disk;
            $attachmentPath = $existing?->attachment_path;
            $attachmentOriginal = $existing?->attachment_original_name;
            $pdfFile = $request->file('attachment_pdf');
            if ($pdfFile !== null) {
                $pdfName = 'offer-pdf-'.Str::uuid().'.pdf';
                $storedPdf = $pdfFile->storeAs('private/ats-offer-pdfs', $pdfName, ['disk' => $disk]);
                if ($storedPdf !== false) {
                    $attachmentDisk = $disk;
                    $attachmentPath = $storedPdf;
                    $attachmentOriginal = $pdfFile->getClientOriginalName();
                }
            }

            $application->loadMissing('candidate');
            $candidateFullName = $application->candidate !== null
                ? $application->candidate->fullName()
                : 'Candidate';

            $offer = OfferLetter::query()->updateOrCreate(
                ['application_id' => $application->id],
                [
                    'created_by_user_id' => $request->user()?->id,
                    'company_name' => trim((string) $validated['company_name']),
                    'company_address' => isset($validated['company_address']) ? trim((string) $validated['company_address']) : null,
                    'company_logo_path' => $logoPath,
                    'candidate_name' => $candidateFullName,
                    'position_title' => trim((string) $validated['position_title']),
                    'property_name' => isset($validated['property_name']) ? trim((string) $validated['property_name']) : null,
                    'employment_type' => (string) $validated['employment_type'],
                    'compensation' => trim((string) $validated['compensation']),
                    'pay_frequency' => (string) $validated['pay_frequency'],
                    'start_date' => $validated['start_date'] ?? null,
                    'expiration_date' => $validated['expiration_date'] ?? null,
                    'reporting_to' => isset($validated['reporting_to']) ? trim((string) $validated['reporting_to']) : null,
                    'benefits_summary' => isset($validated['benefits_summary']) ? trim((string) $validated['benefits_summary']) : null,
                    'letter_body' => (string) $validated['letter_body'],
                    'hr_signer_name' => isset($validated['hr_signer_name']) ? trim((string) $validated['hr_signer_name']) : null,
                    'hr_signer_title' => isset($validated['hr_signer_title']) ? trim((string) $validated['hr_signer_title']) : null,
                    'attachment_disk' => $attachmentDisk,
                    'attachment_path' => $attachmentPath,
                    'attachment_original_name' => $attachmentOriginal,
                    'status' => 'sent',
                    'sent_at' => now(),
                ],
            );

            if ($application->user_id === null && ($application->portal_invite_expires_at === null || $application->portal_invite_expires_at->isPast())) {
                $application->portal_invite_token = Str::random(64);
                $application->portal_invite_expires_at = now()->addDays(7);
            }

            $application->update([
                'stage' => ApplicationStage::Offer,
                'status' => ApplicationStatus::InProgress,
                'next_action_date' => $validated['expiration_date'] ?? null,
                'next_action' => 'Review & Sign Offer Letter',
            ]);

            AuditLog::query()->create([
                'user_id' => $request->user()?->id,
                'action' => 'offer_letter.sent',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'metadata' => [
                    'offer_ulid' => $offer->ulid,
                    'compensation' => $offer->compensation,
                    'has_pdf_attachment' => $attachmentPath !== null,
                ],
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            if ($application->user_id !== null) {
                PortalNotification::notifyCandidate(
                    $application,
                    'Official Offer Letter Ready to Sign',
                    "Your official Employment Offer Letter for {$offer->position_title} ({$offer->compensation}) is ready in your Candidate Portal. Review and digitally sign it to unlock onboarding.",
                    'offer',
                    route('portal.dashboard'),
                );
            }
        });

        $this->cacheService->invalidateApplicationMetrics($application->property_id);

        return back();
    }

    public function onboarding(): Response
    {
        $applications = Application::query()
            ->with(['candidate', 'property', 'candidateDocuments', 'offerLetter', 'user'])
            ->where('stage', ApplicationStage::Onboarding->value)
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest()
            ->get();

        $rows = $applications->map(function (Application $app): array {
            $docs = $app->latestRequiredDocuments();
            $totalDocs = $docs->count();
            $verifiedDocs = $docs->where('status', 'verified')->count();
            $requiredTarget = count($app->onboardingDocumentTypes());
            $percent = (int) round(($verifiedDocs / $requiredTarget) * 100);

            $hrReview = match (true) {
                $app->offer_approved_by_candidate_at === null => 'Awaiting Signature',
                $docs->contains('status', 'rejected') => 'Re-Upload Requested',
                $docs->contains('status', 'submitted') => 'In Review',
                $verifiedDocs === $requiredTarget => 'Approved',
                default => 'Pending Docs',
            };

            $startDate = $app->offerLetter?->start_date?->format('M j, Y')
                ?? $app->available_start_date?->format('M j, Y')
                ?? 'TBD';

            return [
                'ulid' => $app->ulid,
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'New Hire',
                'initials' => $this->initials($app->candidate?->first_name, $app->candidate?->last_name),
                'avatar_url' => $app->user !== null && $app->user->avatar_path !== null
                    ? route('portal.avatar.show', ['user' => $app->user->id])
                    : null,
                'email' => $app->candidate->email ?? '',
                'phone' => $app->candidate->phone ?? 'Not provided',
                'position' => $app->position_applied_for,
                'property_name' => $app->property->name ?? 'Corporate',
                'verified_docs' => $verifiedDocs,
                'submitted_docs' => $totalDocs,
                'required_docs' => $requiredTarget,
                'progress_percent' => min(100, $percent),
                'hr_review' => $hrReview,
                'projected_start' => $startDate,
                'offer_signed' => $app->offer_approved_by_candidate_at !== null,
                'offer_document_url' => $app->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $app->offerLetter->ulid])
                    : null,
            ];
        })->values()->all();

        return Inertia::render('ats/onboarding', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'rows' => $rows,
        ]);
    }

    public function storeProperty(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'city' => ['required', 'string', 'max:100'],
            'state' => ['required', 'string', 'max:32'],
            'address' => ['nullable', 'string', 'max:255'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $next = Property::query()->count() + 1;
        $code = sprintf('LOC-%03d', $next);

        while (Property::query()->where('code', $code)->exists()) {
            $next++;
            $code = sprintf('LOC-%03d', $next);
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            /** @var UploadedFile $imageFile */
            $imageFile = $request->file('image');
            $imagePath = $imageFile->store('properties', 'local');
        }

        Property::query()->create([
            'name' => (string) $validated['name'],
            'code' => $code,
            'address' => $validated['address'] ?? null,
            'city' => (string) $validated['city'],
            'state' => strtoupper((string) $validated['state']),
            'image_path' => $imagePath,
            'is_active' => true,
        ]);

        $this->cacheService->invalidateRequisitionLookups();

        return back();
    }

    public function showPropertyImage(Property $property): StreamedResponse
    {
        abort_if(empty($property->image_path) || ! Storage::disk('local')->exists($property->image_path), 404);

        return Storage::disk('local')->response($property->image_path);
    }

    public function onboardingChecklist(?Application $application = null): Response
    {
        $onboardingCandidates = Application::query()
            ->with(['candidate', 'property'])
            ->whereIn('stage', [ApplicationStage::Onboarding->value, ApplicationStage::Offer->value, ApplicationStage::ActiveEmployee->value])
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest()
            ->get();

        $selected = $application ?? $onboardingCandidates->firstWhere('stage', ApplicationStage::Onboarding)
            ?? $onboardingCandidates->first();

        $selected?->loadMissing(['candidate', 'property', 'candidateDocuments', 'offerLetter', 'user']);

        $documentCatalog = [
            'Government Photo ID',
            'Form I-9 (Employment Eligibility)',
            'Form W-4 (Federal Tax)',
            'State Tax Form',
            'Direct Deposit Form',
            'Signed Employee Handbook',
            'Background Check Authorization',
            'Emergency Contact Form',
        ];

        $requiredDocs = $selected?->onboardingDocumentTypes() ?? Application::DEFAULT_ONBOARDING_DOCUMENTS;

        $activityLogs = $selected !== null
            ? AuditLog::query()
                ->where('auditable_type', Application::class)
                ->where('auditable_id', $selected->id)
                ->latest()
                ->limit(15)
                ->get()
                ->map(fn (AuditLog $log): array => [
                    'id' => $log->id,
                    'action' => ucwords(str_replace(['.', '_'], ' ', $log->action)),
                    'time' => $log->created_at->format('M j, Y g:i A'),
                ])
                ->values()
                ->all()
            : [];

        return Inertia::render('ats/onboarding-checklist', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'documentCatalog' => array_values(array_unique([...$documentCatalog, ...$requiredDocs])),
            'candidateList' => $onboardingCandidates->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Candidate',
                'position' => $app->position_applied_for,
                'stage_label' => $app->stage->label(),
            ])->values()->all(),
            'candidate' => $selected !== null ? [
                'ulid' => $selected->ulid,
                'name' => $selected->candidate !== null ? $selected->candidate->fullName() : 'Candidate',
                'initials' => $this->initials($selected->candidate?->first_name, $selected->candidate?->last_name),
                'avatar_url' => $selected->user !== null && $selected->user->avatar_path !== null
                    ? route('portal.avatar.show', ['user' => $selected->user->id])
                    : null,
                'position' => $selected->position_applied_for,
                'property_name' => $selected->property->name ?? 'Unassigned',
                'email' => $selected->candidate->email ?? '',
                'phone' => $selected->candidate->phone ?? 'Not provided',
                'stage' => $selected->stage->value,
                'stage_label' => $selected->stage->label(),
                'start_date' => $selected->offerLetter?->start_date?->format('F j, Y')
                    ?? $selected->available_start_date?->format('F j, Y')
                    ?? 'TBD',
                'offer_signed' => $selected->offer_approved_by_candidate_at !== null,
                'offer_document_url' => $selected->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $selected->offerLetter->ulid])
                    : null,
                'required_documents' => $requiredDocs,
                'activation_blockers' => $selected->stage === ApplicationStage::ActiveEmployee ? [] : $selected->onboardingBlockers(),
                'documents' => $selected->candidateDocuments->map(fn (CandidateDocument $doc): array => [
                    'ulid' => $doc->ulid,
                    'document_type' => $doc->document_type,
                    'original_name' => $doc->original_name,
                    'file_ext' => strtolower(pathinfo($doc->original_name, PATHINFO_EXTENSION)),
                    'status' => $doc->status,
                    'uploaded_at' => $doc->created_at?->format('M j, Y g:i A') ?? '',
                    'view_url' => route('portal.documents.view', ['document' => $doc->ulid]),
                    'download_url' => route('portal.documents.download', ['document' => $doc->ulid]),
                ])->values()->all(),
                'activity_logs' => $activityLogs,
            ] : null,
        ]);
    }

    public function updateRequiredDocuments(Request $request, Application $application): RedirectResponse
    {
        $validated = $request->validate([
            'required_documents' => ['required', 'array', 'min:1'],
            'required_documents.*' => ['required', 'string', 'max:64'],
        ]);

        $docs = array_values(array_unique(array_map(
            static fn (mixed $item): string => trim((string) $item),
            $validated['required_documents'],
        )));

        DB::transaction(function () use ($application, $docs): void {
            $application = Application::query()->lockForUpdate()->findOrFail($application->id);
            if ($application->stage === ApplicationStage::ActiveEmployee || $application->isClosed()) {
                throw ValidationException::withMessages(['required_documents' => 'This checklist is closed.']);
            }

            $application->update(['required_documents' => $docs]);
        });

        AuditLog::query()->create([
            'actor_user_id' => $request->user()?->id,
            'action' => 'onboarding.required_documents_updated',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'metadata' => ['required_documents' => $docs],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        if ($application->user_id !== null) {
            PortalNotification::notifyCandidate(
                $application,
                'Required Onboarding Documents Updated',
                'HR updated your required onboarding document checklist ('.count($docs).' documents). Open Step 5 in your Candidate Portal to upload them.',
                'document',
                route('portal.dashboard'),
            );
        }

        return back();
    }

    public function sendOnboardingReminder(Request $request, Application $application): RedirectResponse
    {
        $application->loadMissing(['candidateDocuments', 'candidate']);

        $requiredDocs = $application->onboardingDocumentTypes();
        $uploadedTypes = $application->latestRequiredDocuments()
            ->whereIn('status', ['submitted', 'verified'])
            ->pluck('document_type')
            ->all();

        $missing = array_values(array_diff($requiredDocs, $uploadedTypes));
        $customNote = is_string($request->input('message')) ? trim($request->input('message')) : '';

        $body = $customNote !== ''
            ? $customNote
            : ($missing !== []
                ? 'Reminder from HR: Please upload your pending onboarding documents: '.implode(', ', $missing).'.'
                : 'Reminder from HR: Please check your Candidate Portal to complete any remaining onboarding items.');

        if ($application->user_id !== null) {
            PortalNotification::notifyCandidate(
                $application,
                'HR Onboarding Document Reminder',
                $body,
                'document',
                route('portal.dashboard'),
            );
        }

        AuditLog::query()->create([
            'actor_user_id' => $request->user()?->id,
            'action' => 'onboarding.reminder_sent',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'metadata' => ['missing_documents' => $missing],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return back();
    }

    public function employees(): Response
    {
        $employees = Application::query()
            ->with(['candidate', 'property', 'jobRequisition', 'user', 'offerLetter', 'candidateDocuments'])
            ->where('stage', ApplicationStage::ActiveEmployee->value)
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest()
            ->get()
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'employee_code' => sprintf('EMP-%05d', $app->id),
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Employee',
                'avatar_url' => $app->user !== null && $app->user->avatar_path !== null
                    ? route('portal.avatar.show', ['user' => $app->user->id])
                    : null,
                'email' => $app->candidate->email ?? '',
                'phone' => $app->candidate->phone ?? '',
                'position' => $app->position_applied_for,
                'department' => $app->jobRequisition->department ?? 'Operations',
                'employment_type' => $app->offerLetter->employment_type ?? ($app->jobRequisition->employment_type ?? 'Full-time'),
                'compensation' => $app->offerLetter->compensation ?? ($app->salary_expectations ?? 'Per Offer'),
                'property_name' => $app->property->name ?? 'Corporate',
                'property_location' => $app->property !== null ? "{$app->property->city}, {$app->property->state}" : 'Remote',
                'hire_date' => $app->updated_at?->format('F j, Y') ?? now()->format('F j, Y'),
                'offer_document_url' => $app->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $app->offerLetter->ulid])
                    : null,
                'verified_docs' => $app->candidateDocuments->where('status', 'verified')->count(),
                'total_docs' => $app->candidateDocuments->count(),
            ])
            ->values()
            ->all();

        $onboardingCount = Application::query()
            ->where('stage', ApplicationStage::Onboarding->value)
            ->count();

        return Inertia::render('ats/employees', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $employees,
            'onboardingCount' => $onboardingCount,
        ]);
    }

    public function workforcePlanning(): Response
    {
        $properties = Property::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'city', 'state'])
            ->all();

        $openRequisitions = JobRequisition::query()
            ->with('property')
            ->latest()
            ->get()
            ->map(fn (JobRequisition $req): array => [
                'id' => $req->id,
                'code' => $req->code,
                'title' => $req->title,
                'department' => $req->department,
                'property_name' => $req->property->name ?? 'Corporate',
                'compensation_range' => $req->compensation_range ?? 'Competitive',
                'status' => $req->status,
            ])
            ->values()
            ->all();

        return Inertia::render('ats/workforce-planning', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'properties' => $properties,
            'requisitions' => $openRequisitions,
        ]);
    }

    public function assessments(Request $request): Response
    {
        $settings = AssessmentSetting::current();

        $questions = AssessmentQuestion::query()
            ->latest()
            ->get()
            ->map(fn (AssessmentQuestion $q): array => [
                'id' => $q->id,
                'department' => $q->department,
                'category' => $q->category,
                'difficulty' => $q->difficulty,
                'question_text' => $q->question_text,
                'option_a' => $q->option_a,
                'option_b' => $q->option_b,
                'option_c' => $q->option_c,
                'option_d' => $q->option_d,
                'correct_option' => $q->correct_option,
                'marks' => $q->marks,
                'is_active' => $q->is_active,
            ])
            ->values()
            ->all();

        $questionCountsByDept = AssessmentQuestion::query()
            ->selectRaw('department, COUNT(*) as total')
            ->groupBy('department')
            ->pluck('total', 'department')
            ->all();

        $openPositions = JobRequisition::query()
            ->orderBy('title')
            ->get(['title', 'department', 'status']);

        $departmentNames = collect(array_keys($questionCountsByDept))
            ->merge($openPositions->pluck('title'))
            ->merge($openPositions->pluck('department'))
            ->map(fn (mixed $name): string => trim((string) $name))
            ->filter()
            ->unique()
            ->sort()
            ->values();

        $departments = $departmentNames->map(fn (string $name): array => [
            'name' => $name,
            'question_count' => (int) ($questionCountsByDept[$name] ?? 0),
            'is_open_position' => $openPositions->contains(
                fn (JobRequisition $req): bool => $req->status === 'open'
                    && (strcasecmp($req->title, $name) === 0 || strcasecmp($req->department, $name) === 0),
            ),
        ])->values()->all();

        $applications = Application::query()
            ->with(['candidate', 'property', 'assessmentAttempts'])
            ->latest()
            ->limit(25)
            ->get()
            ->map(function (Application $app): array {
                $latestAttempt = $app->assessmentAttempts->first();

                return [
                    'ulid' => $app->ulid,
                    'candidate_name' => $app->candidate !== null ? $app->candidate->fullName() : 'Candidate',
                    'email' => $app->candidate->email ?? '',
                    'position' => $app->position_applied_for,
                    'property_name' => $app->property->name ?? 'Corporate',
                    'source_portal' => $app->source_portal,
                    'stage' => $app->stage->label(),
                    'invite_url' => $app->portal_invite_token !== null
                        ? route('portal.setup-password', ['token' => $app->portal_invite_token])
                        : null,
                    'has_portal_account' => $app->user_id !== null,
                    'attempt' => $latestAttempt !== null ? [
                        'department' => $latestAttempt->department,
                        'scored_marks' => $latestAttempt->scored_marks,
                        'total_marks' => $latestAttempt->total_marks,
                        'percentage' => $latestAttempt->percentage,
                        'passed' => $latestAttempt->passed,
                        'submitted' => $latestAttempt->submitted_at !== null,
                        'violations_count' => $latestAttempt->violations_count,
                        'flagged_for_cheating' => $latestAttempt->flagged_for_cheating,
                        'auto_submitted_for_cheating' => $latestAttempt->auto_submitted_for_cheating,
                        'violation_logs' => $latestAttempt->violation_logs ?? [],
                    ] : null,
                ];
            })
            ->values()
            ->all();

        return Inertia::render('ats/assessments', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'settings' => [
                'total_marks' => $settings->total_marks,
                'question_count' => $settings->question_count,
                'time_limit_minutes' => $settings->time_limit_minutes,
                'passing_percentage' => $settings->passing_percentage,
                'hard_percentage' => $settings->hard_percentage,
                'shuffle_questions' => $settings->shuffle_questions,
                'shuffle_options' => $settings->shuffle_options,
                'max_violations' => $settings->max_violations,
                'auto_submit_on_cheat' => $settings->auto_submit_on_cheat,
                'strict_proctoring' => $settings->strict_proctoring,
            ],
            'departments' => $departments,
            'questions' => $questions,
            'candidates' => $applications,
            'flashInviteLink' => $request->session()->get('invite_link'),
        ]);
    }

    public function offers(): Response
    {
        $applications = Application::query()
            ->with(['candidate', 'property', 'jobRequisition', 'offerLetter'])
            ->where(function ($q): void {
                $q->whereIn('stage', [ApplicationStage::Offer->value, ApplicationStage::Onboarding->value, ApplicationStage::ActiveEmployee->value])
                    ->orWhereHas('offerLetter');
            })
            ->latest()
            ->get()
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'candidate_name' => $app->candidate !== null ? $app->candidate->fullName() : 'Candidate',
                'email' => $app->candidate->email ?? '',
                'position' => $app->offerLetter->position_title ?? $app->position_applied_for,
                'property_name' => $app->offerLetter->property_name ?? ($app->property->name ?? 'Corporate'),
                'compensation' => $app->offerLetter->compensation ?? ($app->salary_expectations ?? 'Not specified'),
                'employment_type' => $app->offerLetter->employment_type ?? ($app->jobRequisition->employment_type ?? 'Full-time'),
                'offer_status' => match (true) {
                    $app->offer_approved_by_candidate_at !== null => 'Signed',
                    $app->isClosed() => $app->status->label(),
                    $app->offerLetter === null => 'Ready to Compose',
                    $app->offerLetter->status === 'declined' => 'Declined',
                    $app->offerLetter->expiration_date?->lt(today()) => 'Expired',
                    default => 'Pending Signature',
                },
                'expires_on' => $app->offerLetter?->expiration_date?->format('M j, Y'),
                'workspace_url' => route('ats.interviews', $app->ulid),
                'start_date' => $app->offerLetter?->start_date?->format('M j, Y')
                    ?? $app->available_start_date?->format('M j, Y')
                    ?? 'TBD',
            ])
            ->values()
            ->all();

        return Inertia::render('ats/offers', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'offers' => $applications,
        ]);
    }

    public function hrOperations(): Response
    {
        $employees = Application::query()
            ->with(['candidate', 'property', 'jobRequisition', 'offerLetter', 'candidateDocuments', 'user'])
            ->where('stage', ApplicationStage::ActiveEmployee->value)
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest()
            ->get()
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'employee_code' => sprintf('EMP-%05d', $app->id),
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Employee',
                'avatar_url' => $app->user !== null && $app->user->avatar_path !== null
                    ? route('portal.avatar.show', ['user' => $app->user->id])
                    : null,
                'email' => $app->candidate->email ?? '',
                'position' => $app->position_applied_for,
                'department' => $app->jobRequisition->department ?? 'Operations',
                'property_name' => $app->property->name ?? 'Corporate',
                'compensation' => $app->offerLetter->compensation ?? ($app->salary_expectations ?? 'Per Offer'),
                'verified_docs' => $app->candidateDocuments->where('status', 'verified')->count(),
                'total_docs' => $app->candidateDocuments->count(),
                'offer_document_url' => $app->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $app->offerLetter->ulid])
                    : null,
                'hire_date' => $app->updated_at?->format('M j, Y') ?? '',
            ])
            ->values()
            ->all();

        $pendingDocReviews = CandidateDocument::query()
            ->where('status', 'submitted')
            ->count();

        $verifiedDocsTotal = CandidateDocument::query()
            ->where('status', 'verified')
            ->count();

        $recentAuditLogs = AuditLog::query()
            ->latest()
            ->limit(12)
            ->get()
            ->map(fn (AuditLog $log): array => [
                'id' => $log->id,
                'action' => ucwords(str_replace(['.', '_'], ' ', $log->action)),
                'time' => $log->created_at->diffForHumans(),
                'timestamp' => $log->created_at->format('M j, Y g:i A'),
            ])
            ->values()
            ->all();

        return Inertia::render('ats/hr-operations', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'employees' => $employees,
            'metrics' => [
                'active_staff' => count($employees),
                'verified_docs' => $verifiedDocsTotal,
                'pending_doc_reviews' => $pendingDocReviews,
                'recent_events' => count($recentAuditLogs),
            ],
            'recentAuditLogs' => $recentAuditLogs,
        ]);
    }

    public function offboarding(): Response
    {
        $activeEmployees = Application::query()
            ->with(['candidate', 'property', 'offerLetter', 'user'])
            ->where('stage', ApplicationStage::ActiveEmployee->value)
            ->whereNotIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest()
            ->get()
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'employee_code' => sprintf('EMP-%05d', $app->id),
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Employee',
                'email' => $app->candidate->email ?? '',
                'position' => $app->position_applied_for,
                'property_name' => $app->property->name ?? 'Corporate',
                'hire_date' => $app->updated_at?->format('M j, Y') ?? '',
                'offer_document_url' => $app->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $app->offerLetter->ulid])
                    : null,
            ])
            ->values()
            ->all();

        $archived = Application::query()
            ->with(['candidate', 'property', 'offerLetter'])
            ->whereIn('status', [ApplicationStatus::Withdrawn->value, ApplicationStatus::Rejected->value])
            ->latest('updated_at')
            ->get()
            ->map(fn (Application $app): array => [
                'ulid' => $app->ulid,
                'employee_code' => sprintf('EMP-%05d', $app->id),
                'name' => $app->candidate !== null ? $app->candidate->fullName() : 'Former Employee',
                'email' => $app->candidate->email ?? '',
                'position' => $app->position_applied_for,
                'property_name' => $app->property->name ?? 'Corporate',
                'status_label' => $app->status->label(),
                'archived_at' => $app->updated_at?->format('M j, Y') ?? '',
                'offer_document_url' => $app->offerLetter !== null
                    ? route('portal.offers.document', ['offer' => $app->offerLetter->ulid])
                    : null,
            ])
            ->values()
            ->all();

        return Inertia::render('ats/offboarding', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'activeEmployees' => $activeEmployees,
            'archived' => $archived,
        ]);
    }

    public function settingsPermissions(): Response
    {
        $portals = PortalIntegration::query()
            ->latest()
            ->get()
            ->map(fn (PortalIntegration $portal): array => [
                'id' => $portal->id,
                'slug' => $portal->slug,
                'name' => $portal->name,
                'driver' => $portal->driver,
                'is_active' => $portal->is_active,
                'last_received_at' => $portal->last_received_at?->diffForHumans() ?? 'Never',
                'webhook_url' => url("/api/v1/portals/{$portal->slug}/applications"),
            ])
            ->values()
            ->all();

        return Inertia::render('ats/settings-permissions', [
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'portals' => $portals,
        ]);
    }

    public function storePortalIntegration(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['required', 'alpha_dash', 'max:64', 'unique:portal_integrations,slug'],
            'driver' => ['required', 'in:indeed,linkedin,generic'],
        ]);

        PortalIntegration::query()->create([
            'name' => (string) $validated['name'],
            'slug' => strtolower((string) $validated['slug']),
            'driver' => (string) $validated['driver'],
            'webhook_secret' => Str::random(40),
            'is_active' => true,
        ]);

        return back();
    }

    public function liveNotifications(): JsonResponse
    {
        $notifications = PortalNotification::query()
            ->where('audience', 'admin')
            ->latest('id')
            ->limit(15)
            ->get();

        $unreadCount = PortalNotification::query()
            ->where('audience', 'admin')
            ->whereNull('read_at')
            ->count();

        $items = $notifications->map(fn (PortalNotification $n): array => [
            'id' => (string) $n->id,
            'numeric_id' => $n->id,
            'title' => $n->title,
            'subtitle' => $n->message,
            'type' => $n->type,
            'stage' => ucfirst($n->type),
            'source' => ucfirst(str_replace('_', ' ', (string) $n->type)),
            'unread' => $n->read_at === null,
            'time' => $n->created_at?->diffForHumans() ?? 'Just now',
            'href' => $n->action_url ?? '/dashboard',
        ])->values()->all();

        return response()->json([
            'items' => $items,
            'unread_count' => $unreadCount,
            'latest_id' => $notifications->first()->id ?? 0,
            'lifecycle' => $this->cacheService->getLifecycleCounts(),
            'checked_at' => now()->toIso8601String(),
        ]);
    }

    public function markNotificationsRead(): JsonResponse
    {
        PortalNotification::query()
            ->where('audience', 'admin')
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['ok' => true]);
    }

    private function initials(?string $first, ?string $last): string
    {
        $f = $first !== null && $first !== '' ? strtoupper(substr($first, 0, 1)) : 'C';
        $l = $last !== null && $last !== '' ? strtoupper(substr($last, 0, 1)) : 'A';

        return $f.$l;
    }
}

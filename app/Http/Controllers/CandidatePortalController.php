<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\AuditLog;
use App\Models\CandidateDocument;
use App\Models\OfferLetter;
use App\Models\OnboardingFormSubmission;
use App\Models\PortalNotification;
use App\Models\User;
use App\Services\Assessments\AssessmentEngineService;
use App\Services\Cache\AtsCacheService;
use App\Services\Onboarding\OnboardingFormRegistry;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CandidatePortalController extends Controller
{
    public function __construct(
        private readonly AssessmentEngineService $assessmentEngine,
        private readonly AtsCacheService $cacheService,
        private readonly OnboardingFormRegistry $formRegistry,
    ) {}

    public function showSetupPassword(string $token): Response
    {
        $application = Application::query()
            ->with(['candidate', 'property'])
            ->where('portal_invite_token', $token)
            ->where('portal_invite_expires_at', '>', now())
            ->first();

        return Inertia::render('portal/setup-password', [
            'valid' => $application !== null,
            'token' => $token,
            'candidateName' => $application?->candidate !== null ? $application->candidate->fullName() : null,
            'candidateEmail' => $application?->candidate->email ?? null,
            'position' => $application->position_applied_for ?? null,
        ]);
    }

    public function storeSetupPassword(Request $request, string $token): RedirectResponse
    {
        $application = Application::query()
            ->with('candidate')
            ->where('portal_invite_token', $token)
            ->where('portal_invite_expires_at', '>', now())
            ->firstOrFail();

        $validated = $request->validate([
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $email = $application->candidate->email ?? '';
        $name = $application->candidate !== null ? $application->candidate->fullName() : 'Candidate';

        $existingAccount = User::query()->where('email', $email)->first();
        abort_if($email === '' || $application->isClosed() || ($existingAccount !== null && ! $existingAccount->isCandidate()), 403);

        $user = User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'role' => 'candidate',
                'phone' => $application->candidate->phone ?? null,
                'password' => Hash::make((string) $validated['password']),
                'email_verified_at' => now(),
            ],
        );

        $application->update([
            'user_id' => $user->id,
            'portal_invite_token' => null,
            'portal_invite_expires_at' => null,
        ]);

        Auth::login($user);

        return to_route('portal.dashboard');
    }

    public function dashboard(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $application = Application::query()
            ->with(['candidate', 'property', 'jobRequisition', 'assessmentAttempts', 'candidateDocuments', 'onboardingFormSubmissions', 'interviews', 'offerLetter'])
            ->where('user_id', $user->id)
            ->latest()
            ->first();

        if ($application !== null) {
            $this->assessmentEngine->finalizeExpiredAttempts($application);
            $application->load('assessmentAttempts');
        }

        $settings = AssessmentSetting::current();
        $activeQuestionCount = AssessmentQuestion::query()->where('is_active', true)->count();

        $latestAttempt = $application?->assessmentAttempts->first();
        $latestInterview = $application?->interviews->first();
        $offerLetter = $application?->offerLetter;
        $assessmentPassed = $application?->assessmentAttempts->contains('passed', true) ?? false;

        $stageOrder = [
            ApplicationStage::Application->value => 1,
            ApplicationStage::Screening->value => 1,
            ApplicationStage::Interview->value => 2,
            ApplicationStage::Assessment->value => 3,
            ApplicationStage::Offer->value => 4,
            ApplicationStage::Onboarding->value => 5,
            ApplicationStage::ActiveEmployee->value => 6,
        ];

        $currentStageRank = $application !== null ? $stageOrder[$application->stage->value] : 0;
        $offerApproved = $application?->offer_approved_by_candidate_at !== null;

        return Inertia::render('portal/dashboard', [
            'initialStep' => $request->session()->get('portal_step') ?? ($request->integer('step') ?: null),
            'userName' => $user->name,
            'userEmail' => $user->email,
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone ?? ($application?->candidate->phone ?? ''),
                'address' => $user->address ?? ($application?->candidate->street_address ?? ''),
                'city' => $user->city ?? ($application?->candidate->city ?? ''),
                'state' => $user->state ?? ($application?->candidate->state ?? ''),
                'zip_code' => $user->zip_code ?? ($application?->candidate->zip_code ?? ''),
                'emergency_contact_name' => $user->emergency_contact_name ?? '',
                'emergency_contact_phone' => $user->emergency_contact_phone ?? '',
                'bio' => $user->bio ?? '',
                'avatar_url' => $user->avatar_path !== null ? route('portal.avatar.show', ['user' => $user->id]) : null,
            ],
            'application' => $application !== null ? [
                'ulid' => $application->ulid,
                'position' => $application->position_applied_for,
                'property_name' => $application->property->name ?? 'Assigned Location',
                'stage' => $application->stage->value,
                'stage_label' => $application->stage->label(),
                'status' => $application->status->value,
                'status_label' => $application->status->label(),
                'compensation' => $application->salary_expectations ?? ($application->jobRequisition->compensation_range ?? 'Per Offer Letter'),
                'start_date' => $application->available_start_date?->format('F j, Y') ?? 'TBD',
                'offer_approved' => $offerApproved,
                'offer_approved_at' => $application->offer_approved_by_candidate_at?->format('M j, Y g:i A'),
                'offer_signature' => $application->offer_signature,
            ] : null,
            'steps' => [
                'application_approved' => $currentStageRank >= 2,
                'interview_unlocked' => $currentStageRank >= 2 || $latestInterview !== null,
                'assessment_unlocked' => $currentStageRank >= 3 || $latestAttempt !== null || $application?->portal_invite_token !== null,
                'assessment_passed' => $assessmentPassed,
                'offer_unlocked' => $currentStageRank >= 4 && (
                    $offerApproved || ($offerLetter?->status === 'sent' && ! $application?->isClosed())
                ),
                'offer_approved' => $offerApproved,
                'documents_unlocked' => $offerApproved && $currentStageRank >= 5 && ! $application?->isClosed(),
                'employee_active' => $currentStageRank >= 6,
            ],
            'assessmentConfig' => [
                'total_marks' => $settings->total_marks,
                'question_count' => $settings->question_count,
                'time_limit_minutes' => $settings->time_limit_minutes,
                'passing_percentage' => $settings->passing_percentage,
                'strict_proctoring' => $settings->strict_proctoring,
                'max_violations' => $settings->max_violations,
                'bank_ready' => $activeQuestionCount > 0,
            ],
            'latestAttempt' => $latestAttempt !== null ? [
                'ulid' => $latestAttempt->ulid,
                'department' => $latestAttempt->department,
                'scored_marks' => $latestAttempt->scored_marks,
                'total_marks' => $latestAttempt->total_marks,
                'percentage' => $latestAttempt->percentage,
                'passed' => $latestAttempt->passed,
                'violations_count' => $latestAttempt->violations_count,
                'flagged_for_cheating' => $latestAttempt->flagged_for_cheating,
                'auto_submitted_for_cheating' => $latestAttempt->auto_submitted_for_cheating,
                'submitted_at' => $latestAttempt->submitted_at?->format('M j, Y g:i A'),
                'in_progress' => $latestAttempt->submitted_at === null && $latestAttempt->expires_at->isFuture(),
            ] : null,
            'latestInterview' => $latestInterview !== null ? [
                'ulid' => $latestInterview->ulid,
                'interview_type' => $latestInterview->interview_type,
                'scheduled_date' => $latestInterview->scheduled_at->format('l, F j, Y'),
                'scheduled_time' => $latestInterview->scheduled_at->format('g:i A'),
                'location_or_link' => $latestInterview->location_or_link,
                'interviewer_name' => $latestInterview->interviewer_name,
                'instructions' => $latestInterview->instructions,
                'status' => $latestInterview->status,
                'outcome' => match (true) {
                    $application?->status === ApplicationStatus::Rejected
                        || ($latestInterview->status === 'completed' && $latestInterview->recommendation === 'reject') => 'rejected',
                    $latestInterview->status === 'completed' && $latestInterview->recommendation === 'hold' => 'hold',
                    $currentStageRank >= 4 => 'cleared',
                    $latestInterview->status === 'completed' => 'under_review',
                    default => 'scheduled',
                },
                'evaluated_at' => $latestInterview->evaluated_at?->format('M j, Y g:i A'),
            ] : null,
            'offerLetter' => $offerLetter !== null ? [
                'ulid' => $offerLetter->ulid,
                'company_name' => $offerLetter->company_name,
                'company_address' => $offerLetter->company_address,
                'company_logo_url' => $offerLetter->company_logo_path !== null
                    ? route('portal.offers.logo', ['offer' => $offerLetter->ulid])
                    : null,
                'candidate_name' => $offerLetter->candidate_name,
                'position_title' => $offerLetter->position_title,
                'property_name' => $offerLetter->property_name,
                'employment_type' => $offerLetter->employment_type,
                'compensation' => $offerLetter->compensation,
                'pay_frequency' => $offerLetter->pay_frequency,
                'start_date' => $offerLetter->start_date?->format('F j, Y') ?? 'TBD',
                'expiration_date' => $offerLetter->expiration_date?->format('F j, Y'),
                'reporting_to' => $offerLetter->reporting_to,
                'benefits_summary' => $offerLetter->benefits_summary,
                'letter_body' => $offerLetter->letter_body,
                'hr_signer_name' => $offerLetter->hr_signer_name,
                'hr_signer_title' => $offerLetter->hr_signer_title,
                'hr_signature_data' => $offerLetter->hr_signature_data,
                'attachment_name' => $offerLetter->attachment_original_name,
                'attachment_url' => $offerLetter->attachment_path !== null
                    ? route('portal.offers.attachment', ['offer' => $offerLetter->ulid])
                    : null,
                'document_url' => route('portal.offers.document', ['offer' => $offerLetter->ulid]),
                'status' => $offerLetter->status,
                'sent_at' => $offerLetter->sent_at?->format('F j, Y'),
                'signed_at' => $offerLetter->signed_at?->format('M j, Y g:i A'),
                'signature_type' => $offerLetter->signature_type,
                'signature_name' => $offerLetter->signature_name,
                'signature_data' => $offerLetter->signature_data,
                'signature_hash' => $offerLetter->signature_hash,
            ] : null,
            'requiredDocuments' => $application?->onboardingDocumentTypes() ?? [],
            'digitalForms' => $this->digitalFormsFor($application),
            'documents' => $application !== null ? [
                ...$application->onboardingFormSubmissions
                    ->where('status', '!=', OnboardingFormSubmission::STATUS_DRAFT)
                    ->map(fn (OnboardingFormSubmission $form): array => [
                        'ulid' => $form->ulid,
                        'document_type' => $form->document_type,
                        'original_name' => 'Digital form · e-signed',
                        'file_ext' => 'form',
                        'status' => $form->status,
                        'review_note' => $form->review_note,
                        'uploaded_at' => $form->employee_signed_at?->format('M j, Y g:i A'),
                        'view_url' => route('portal.onboarding-forms.show', ['formKey' => $form->form_key]),
                        'download_url' => route('portal.onboarding-forms.show', ['formKey' => $form->form_key]),
                    ])->values()->all(),
                ...$application->candidateDocuments->map(fn (CandidateDocument $doc): array => [
                    'ulid' => $doc->ulid,
                    'document_type' => $doc->document_type,
                    'original_name' => $doc->original_name,
                    'file_ext' => strtolower(pathinfo($doc->original_name, PATHINFO_EXTENSION)),
                    'status' => $doc->status,
                    'review_note' => $doc->review_note,
                    'uploaded_at' => $doc->created_at?->format('M j, Y g:i A'),
                    'view_url' => route('portal.documents.view', ['document' => $doc->ulid]),
                    'download_url' => route('portal.documents.download', ['document' => $doc->ulid]),
                ])->values()->all(),
            ] : [],
        ]);
    }

    /**
     * Required checklist items that are filled & e-signed online instead of uploaded.
     *
     * @return array<string, array{form_key: string, fill_url: string, status: string}>
     */
    private function digitalFormsFor(?Application $application): array
    {
        if ($application === null) {
            return [];
        }

        $registry = $this->formRegistry;
        $forms = [];

        foreach ($application->onboardingDocumentTypes() as $documentType) {
            $form = $registry->findByDocumentType($documentType);
            if ($form === null) {
                continue;
            }

            $forms[$documentType] = [
                'form_key' => $form['key'],
                'fill_url' => route('portal.onboarding-forms.show', ['formKey' => $form['key']]),
                'status' => $application->onboardingFormSubmissions->firstWhere('document_type', $form['document_type'])->status ?? 'not_started',
            ];
        }

        return $forms;
    }

    public function updateProfile(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:60'],
            'zip_code' => ['nullable', 'string', 'max:20'],
            'emergency_contact_name' => ['nullable', 'string', 'max:120'],
            'emergency_contact_phone' => ['nullable', 'string', 'max:40'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ]);

        $updateData = [
            'name' => (string) $validated['name'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? null,
            'state' => $validated['state'] ?? null,
            'zip_code' => $validated['zip_code'] ?? null,
            'emergency_contact_name' => $validated['emergency_contact_name'] ?? null,
            'emergency_contact_phone' => $validated['emergency_contact_phone'] ?? null,
            'bio' => $validated['bio'] ?? null,
        ];

        $avatarFile = $request->file('avatar');
        if ($avatarFile !== null) {
            $disk = (string) config('ats.documents.disk', 'local');
            $filename = 'avatar-'.$user->id.'-'.Str::random(8).'.'.strtolower($avatarFile->getClientOriginalExtension() ?: 'png');
            $path = $avatarFile->storeAs('private/ats-avatars', $filename, ['disk' => $disk]);
            if ($path !== false) {
                $updateData['avatar_path'] = $path;
            }
        }

        $user->update($updateData);

        // Sync contact details with the candidate's ATS record if linked
        $application = Application::query()->with('candidate')->where('user_id', $user->id)->latest()->first();
        if ($application?->candidate !== null) {
            $nameParts = explode(' ', trim($user->name), 2);
            $application->candidate->update([
                'first_name' => $nameParts[0] ?: $application->candidate->first_name,
                'last_name' => $nameParts[1] ?? $application->candidate->last_name,
                'phone' => $user->phone ?? $application->candidate->phone,
                'street_address' => $user->address ?? $application->candidate->street_address,
                'city' => $user->city ?? $application->candidate->city,
                'state' => $user->state ?? $application->candidate->state,
                'zip_code' => $user->zip_code ?? $application->candidate->zip_code,
            ]);
        }

        return to_route('portal.dashboard');
    }

    public function showAvatar(Request $request, User $user): StreamedResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        abort_unless($viewer->id === $user->id || $viewer->can('access-ats'), 403);
        abort_if($user->avatar_path === null, 404);

        $disk = (string) config('ats.documents.disk', 'local');
        abort_unless(Storage::disk($disk)->exists($user->avatar_path), 404);

        return Storage::disk($disk)->response($user->avatar_path);
    }

    public function liveNotifications(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $applicationIds = Application::query()
            ->where('user_id', $user->id)
            ->pluck('id')
            ->all();

        $notifications = PortalNotification::query()
            ->where('audience', 'candidate')
            ->where(function ($q) use ($user, $applicationIds): void {
                $q->where('user_id', $user->id);
                if ($applicationIds !== []) {
                    $q->orWhereIn('application_id', $applicationIds);
                }
            })
            ->latest('id')
            ->limit(15)
            ->get();

        $unreadCount = $notifications->whereNull('read_at')->count();

        $items = $notifications->map(fn (PortalNotification $n): array => [
            'id' => $n->id,
            'title' => $n->title,
            'message' => $n->message,
            'type' => $n->type,
            'unread' => $n->read_at === null,
            'time' => $n->created_at?->diffForHumans() ?? 'Just now',
        ])->values()->all();

        return response()->json([
            'items' => $items,
            'unread_count' => $unreadCount,
            'latest_id' => $notifications->first()->id ?? 0,
        ]);
    }

    public function markNotificationsRead(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['nullable', 'integer'],
        ]);

        $query = $this->candidateNotificationsQuery($user)->whereNull('read_at');

        if (isset($validated['id'])) {
            $query->whereKey((int) $validated['id']);
        }

        $query->update(['read_at' => now()]);

        return response()->json(['ok' => true]);
    }

    public function clearNotifications(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $validated = $request->validate([
            'id' => ['nullable', 'integer'],
        ]);

        $query = $this->candidateNotificationsQuery($user);

        if (isset($validated['id'])) {
            $query->whereKey((int) $validated['id']);
        }

        $query->delete();

        return response()->json(['ok' => true]);
    }

    /**
     * @return Builder<PortalNotification>
     */
    private function candidateNotificationsQuery(User $user): Builder
    {
        $applicationIds = Application::query()
            ->where('user_id', $user->id)
            ->pluck('id')
            ->all();

        return PortalNotification::query()
            ->where('audience', 'candidate')
            ->where(function ($q) use ($user, $applicationIds): void {
                $q->where('user_id', $user->id);
                if ($applicationIds !== []) {
                    $q->orWhereIn('application_id', $applicationIds);
                }
            });
    }

    public function viewDocument(Request $request, CandidateDocument $document): StreamedResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        abort_unless($document->user_id === $viewer->id || $viewer->can('access-ats'), 403);
        abort_unless(Storage::disk($document->disk)->exists($document->path), 404);

        return Storage::disk($document->disk)->response($document->path, $document->original_name);
    }

    public function downloadDocument(Request $request, CandidateDocument $document): StreamedResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        abort_unless($document->user_id === $viewer->id || $viewer->can('access-ats'), 403);
        abort_unless(Storage::disk($document->disk)->exists($document->path), 404);

        return Storage::disk($document->disk)->download($document->path, $document->original_name);
    }

    public function showOfferLogo(Request $request, OfferLetter $offer): StreamedResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        $offer->loadMissing('application');
        abort_unless($offer->application?->user_id === $viewer->id || $viewer->can('access-ats'), 403);
        abort_if($offer->company_logo_path === null, 404);

        $disk = (string) config('ats.documents.disk', 'local');
        abort_unless(Storage::disk($disk)->exists($offer->company_logo_path), 404);

        return Storage::disk($disk)->response($offer->company_logo_path);
    }

    public function viewOfferAttachment(Request $request, OfferLetter $offer): StreamedResponse
    {
        /** @var User $viewer */
        $viewer = $request->user();
        $offer->loadMissing('application');
        abort_unless($offer->application?->user_id === $viewer->id || $viewer->can('access-ats'), 403);
        abort_if($offer->attachment_path === null, 404);

        $disk = $offer->attachment_disk ?? (string) config('ats.documents.disk', 'local');
        abort_unless(Storage::disk($disk)->exists($offer->attachment_path), 404);

        return Storage::disk($disk)->response($offer->attachment_path, $offer->attachment_original_name ?? 'offer-letter.pdf');
    }

    public function printOfferLetter(Request $request, OfferLetter $offer): View
    {
        /** @var User $viewer */
        $viewer = $request->user();
        $offer->loadMissing('application');
        abort_unless($offer->application?->user_id === $viewer->id || $viewer->can('access-ats'), 403);

        $logoDataUri = null;
        if ($offer->company_logo_path !== null) {
            $disk = (string) config('ats.documents.disk', 'local');
            if (Storage::disk($disk)->exists($offer->company_logo_path)) {
                $raw = Storage::disk($disk)->get($offer->company_logo_path);
                $mime = Storage::disk($disk)->mimeType($offer->company_logo_path) ?: 'image/png';
                if ($raw !== null) {
                    $logoDataUri = 'data:'.$mime.';base64,'.base64_encode($raw);
                }
            }
        }

        $attachmentUrl = $offer->attachment_path !== null
            ? route('portal.offers.attachment', ['offer' => $offer->ulid])
            : null;

        return view('offer-letter-pdf', [
            'offer' => $offer,
            'logoDataUri' => $logoDataUri,
            'attachmentUrl' => $attachmentUrl,
        ]);
    }

    public function startAssessment(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $application = Application::query()
            ->with('jobRequisition')
            ->where('user_id', $user->id)
            ->latest()
            ->firstOrFail();

        if ($application->assessmentAttempts()->where('passed', true)->exists()) {
            return to_route('portal.dashboard')
                ->with('portal_step', 3)
                ->withErrors(['assessment' => 'You have already passed this assessment.']);
        }

        if (AssessmentQuestion::query()->where('is_active', true)->count() === 0) {
            return back()->withErrors(['assessment' => 'Assessment questions are being prepared by HR. Please try again shortly.']);
        }

        $attempt = $this->assessmentEngine->startOrResumeAttempt($application, $user);

        return to_route('portal.assessment.show', ['attempt' => $attempt->ulid]);
    }

    public function showAssessment(Request $request, AssessmentAttempt $attempt): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($attempt->user_id === $user->id, 403);

        if ($attempt->submitted_at !== null) {
            return to_route('portal.dashboard')->with('portal_step', 3);
        }

        if ($attempt->expires_at->isPast()) {
            /** @var array<int|string, string> $saved */
            $saved = $attempt->answers ?? [];
            $this->assessmentEngine->submitAttempt($attempt, $saved);

            return to_route('portal.dashboard')->with('portal_step', 3);
        }

        $settings = AssessmentSetting::current();

        $questionsMap = AssessmentQuestion::query()
            ->whereIn('id', $attempt->question_ids)
            ->get()
            ->keyBy('id');

        $optionOrders = $attempt->option_orders ?? [];
        $questions = [];

        foreach ($attempt->question_ids as $qid) {
            /** @var AssessmentQuestion|null $q */
            $q = $questionsMap->get($qid);
            if ($q === null) {
                continue;
            }

            $order = $optionOrders[$qid] ?? $optionOrders[(string) $qid] ?? ['A', 'B', 'C', 'D'];
            $optionTextMap = [
                'A' => $q->option_a,
                'B' => $q->option_b,
                'C' => $q->option_c,
                'D' => $q->option_d,
            ];

            $options = [];
            foreach ($order as $letter) {
                if (array_key_exists($letter, $optionTextMap)) {
                    $options[] = [
                        'key' => $letter,
                        'text' => $optionTextMap[$letter],
                    ];
                }
            }

            $questions[] = [
                'id' => $q->id,
                'department' => $q->department,
                'category' => $q->category,
                'difficulty' => $q->difficulty,
                'marks' => $q->marks,
                'question_text' => $q->question_text,
                'options' => $options,
            ];
        }

        return Inertia::render('portal/assessment', [
            'attempt' => [
                'ulid' => $attempt->ulid,
                'department' => $attempt->department ?? 'Skills Assessment',
                'total_marks' => $attempt->total_marks,
                'passing_percentage' => $settings->passing_percentage,
                'time_limit_minutes' => $settings->time_limit_minutes,
                'violations_count' => $attempt->violations_count,
                'expires_at' => $attempt->expires_at->toIso8601String(),
                'server_now' => now()->toIso8601String(),
                'remaining_seconds' => max(0, (int) now()->diffInSeconds($attempt->expires_at, false)),
                'saved_answers' => $attempt->answers ?? [],
            ],
            'proctoring' => [
                'strict_proctoring' => $settings->strict_proctoring,
                'max_violations' => $settings->max_violations,
                'auto_submit_on_cheat' => $settings->auto_submit_on_cheat,
                'candidate_email' => $user->email,
            ],
            'questions' => $questions,
        ]);
    }

    public function saveAnswers(Request $request, AssessmentAttempt $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($attempt->user_id === $user->id, 403);

        if ($attempt->submitted_at !== null) {
            return response()->json(['submitted' => true]);
        }

        /** @var array<int|string, string> $rawAnswers */
        $rawAnswers = (array) $request->input('answers', []);
        $cleanAnswers = [];
        foreach ($rawAnswers as $qid => $choice) {
            $upper = strtoupper(trim((string) $choice));
            if (in_array($upper, ['A', 'B', 'C', 'D'], true)) {
                $cleanAnswers[(string) $qid] = $upper;
            }
        }

        if ($attempt->expires_at->isPast()) {
            $this->assessmentEngine->submitAttempt($attempt, $cleanAnswers);

            return response()->json(['submitted' => true, 'expired' => true]);
        }

        $attempt->update(['answers' => $cleanAnswers]);

        return response()->json([
            'saved' => true,
            'remaining_seconds' => max(0, (int) now()->diffInSeconds($attempt->expires_at, false)),
        ]);
    }

    public function logViolation(Request $request, AssessmentAttempt $attempt): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($attempt->user_id === $user->id, 403);

        $validated = $request->validate([
            'type' => ['required', 'string', 'max:64'],
            'message' => ['required', 'string', 'max:255'],
            'answers' => ['nullable', 'array'],
        ]);

        /** @var array<int|string, string> $answers */
        $answers = (array) ($validated['answers'] ?? []);

        $result = $this->assessmentEngine->recordViolation(
            $attempt,
            (string) $validated['type'],
            (string) $validated['message'],
            $answers,
        );

        return response()->json($result);
    }

    public function submitAssessment(Request $request, AssessmentAttempt $attempt): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($attempt->user_id === $user->id, 403);

        /** @var array<int|string, string> $answers */
        $answers = (array) $request->input('answers', []);
        $this->assessmentEngine->submitAttempt($attempt, $answers);

        return to_route('portal.dashboard')->with('portal_step', 3);
    }

    public function approveOffer(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $application = Application::query()
            ->where('user_id', $user->id)
            ->latest()
            ->firstOrFail();

        $validated = $request->validate([
            'offer_signature' => ['required', 'string', 'min:2', 'max:150'],
            'signature_data' => ['required', 'string', 'starts_with:data:image/png;base64,', 'max:500000'],
        ], [
            'signature_data.required' => 'Please draw your signature in the signature box.',
            'signature_data.starts_with' => 'Please draw your signature in the signature box.',
        ]);

        $signed = DB::transaction(function () use ($request, $user, $application, $validated): bool {
            $application = Application::query()->lockForUpdate()->findOrFail($application->id);

            if ($application->offer_approved_by_candidate_at !== null) {
                return false;
            }

            $offerLetter = $application->offerLetter;
            if ($application->stage !== ApplicationStage::Offer || $application->isClosed() || $offerLetter?->status !== 'sent') {
                throw ValidationException::withMessages(['offer' => 'An official offer is not available for signature.']);
            }

            if ($offerLetter->expiration_date?->lt(today())) {
                throw ValidationException::withMessages(['offer' => 'This offer has expired. Contact your recruiter for an updated offer.']);
            }

            $signedAt = now();
            $signatureName = trim((string) $validated['offer_signature']);
            $signatureData = (string) $validated['signature_data'];

            $application->update([
                'offer_approved_by_candidate_at' => $signedAt,
                'offer_signature' => $signatureName,
                'stage' => ApplicationStage::Onboarding,
                'status' => ApplicationStatus::OfferAccepted,
                'next_action' => 'Verify onboarding documents',
                'next_action_date' => $offerLetter->start_date,
            ]);

            $hashPayload = implode('|', [
                $offerLetter->ulid,
                $application->ulid,
                $signatureName,
                hash('sha256', $signatureData),
                $signedAt->toIso8601String(),
                (string) $request->ip(),
            ]);

            $offerLetter->update([
                'status' => 'signed',
                'signed_at' => $signedAt,
                'signature_type' => 'drawn',
                'signature_name' => $signatureName,
                'signature_data' => $signatureData,
                'signature_ip' => $request->ip(),
                'signature_hash' => hash('sha256', $hashPayload),
            ]);

            AuditLog::query()->create([
                'user_id' => $user->id,
                'action' => 'offer.approved_by_candidate',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            PortalNotification::notifyAdmin(
                "Offer E-Signed: {$user->name}",
                "{$user->name} approved and e-signed their Employment Offer for {$application->position_applied_for}.",
                'success',
                route('ats.onboarding.checklist', $application->ulid),
                $application->id,
            );

            PortalNotification::notifyCandidate(
                $application,
                'Offer Signed — Onboarding Unlocked',
                "Thank you for signing your official Employment Offer for {$application->position_applied_for}. Step 5 (Onboarding Documents) is now unlocked in your Candidate Portal.",
                'success',
                route('portal.dashboard', ['step' => 5]),
                actionLabel: 'Upload Onboarding Documents',
                emailDetails: array_filter([
                    'Compensation' => (string) $offerLetter->compensation,
                    'Start Date' => $offerLetter->start_date?->format('F j, Y') ?? '',
                    'Signed At' => $signedAt->format('M j, Y \a\t g:i A'),
                ]),
            );

            return true;
        });

        if ($signed) {
            $this->cacheService->invalidateApplicationMetrics($application->property_id);
        }

        return to_route('portal.dashboard');
    }

    public function uploadDocument(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $application = Application::query()
            ->where('user_id', $user->id)
            ->latest()
            ->firstOrFail();

        abort_unless(
            $application->offer_approved_by_candidate_at !== null && ! $application->isClosed(),
            403,
            'Documents upload unlocks only after you approve the Employment Offer.',
        );

        $maxKb = (int) config('ats.documents.max_kb', 10240);

        $validated = $request->validate([
            'document_type' => ['required', 'string', 'max:64'],
            'document' => ['required', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png', "max:{$maxKb}"],
        ]);

        $file = $request->file('document');
        if ($file === null) {
            return back();
        }

        $disk = (string) config('ats.documents.disk', 'local');
        $directory = (string) config('ats.documents.directory', 'private/ats-documents');
        $filename = Str::uuid().'.'.strtolower($file->getClientOriginalExtension() ?: 'pdf');
        $path = $file->storeAs($directory, $filename, ['disk' => $disk]);

        if ($path === false) {
            throw ValidationException::withMessages(['document' => 'The document could not be stored. Try uploading it again.']);
        }

        $documentType = trim((string) $validated['document_type']);
        /** @var list<array{disk: string, path: string}> $oldFiles */
        $oldFiles = [];

        try {
            DB::transaction(function () use ($application, $user, $documentType, $file, $disk, $path, &$oldFiles): void {
                $application = Application::query()->lockForUpdate()->findOrFail($application->id);
                abort_if($application->isClosed() || $application->offer_approved_by_candidate_at === null, 403);

                $existingDocs = CandidateDocument::query()
                    ->where('application_id', $application->id)
                    ->where('document_type', $documentType)
                    ->get(['id', 'disk', 'path']);

                foreach ($existingDocs as $existingDoc) {
                    if ($existingDoc->path !== '') {
                        $oldFiles[] = [
                            'disk' => $existingDoc->disk !== '' ? $existingDoc->disk : $disk,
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
                    'user_id' => $user->id,
                    'document_type' => $documentType,
                    'original_name' => $file->getClientOriginalName(),
                    'disk' => $disk,
                    'path' => $path,
                    'status' => 'submitted',
                ]);

                PortalNotification::notifyAdmin(
                    "Document Uploaded: {$user->name}",
                    "{$user->name} uploaded {$documentType} ({$file->getClientOriginalName()}).",
                    'info',
                    route('ats.onboarding.checklist', $application->ulid),
                    $application->id,
                );
            });
        } catch (\Throwable $exception) {
            Storage::disk($disk)->delete($path);

            throw $exception;
        }

        foreach ($oldFiles as $oldFile) {
            Storage::disk($oldFile['disk'])->delete($oldFile['path']);
        }

        return to_route('portal.dashboard');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\AuditLog;
use App\Models\OnboardingFormSubmission;
use App\Models\PortalNotification;
use App\Models\User;
use App\Services\Onboarding\OnboardingFormRegistry;
use App\Services\Onboarding\OnboardingPacketCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * DocuSign-style digital onboarding documents: the candidate fills & e-signs the employee portion
 * in the portal, HR completes the employer portion and approves / returns the document.
 *
 * @phpstan-import-type FormDefinition from OnboardingFormRegistry
 */
class OnboardingFormController extends Controller
{
    private const SIGNATURE_RULES = ['required', 'string', 'starts_with:data:image/png;base64,', 'max:600000'];

    public function __construct(
        private readonly OnboardingFormRegistry $registry,
        private readonly OnboardingPacketCatalog $packets,
    ) {}

    public function portalShow(Request $request, string $formKey): Response
    {
        $application = $this->candidateApplication($request);
        $form = $this->requiredForm($application, $formKey);
        $submission = $this->submissionFor($application, $form);

        $canEdit = $submission === null
            || in_array($submission->status, [OnboardingFormSubmission::STATUS_DRAFT, OnboardingFormSubmission::STATUS_REJECTED], true);

        return Inertia::render('onboarding-forms/show', $this->pageProps($application, $form, $submission, 'employee', [
            'can_edit_employee' => $canEdit,
            'can_edit_employer' => false,
            'can_review' => false,
            'save_url' => route('portal.onboarding-forms.save', ['formKey' => $form['key']]),
            'back_url' => route('portal.dashboard', ['step' => 5]),
        ]));
    }

    public function portalSave(Request $request, string $formKey): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $application = $this->candidateApplication($request);
        $form = $this->requiredForm($application, $formKey);
        $isDraft = $request->input('intent') === 'draft';

        $fieldRules = $isDraft ? $this->registry->draftRules($form['employee_rules']) : $form['employee_rules'];
        $validated = $request->validate([
            'data' => ['array'],
            ...$this->prefixRules('data', $fieldRules),
            'signature_data' => $isDraft ? ['nullable', 'string', 'max:600000'] : self::SIGNATURE_RULES,
        ], [], $this->attributeNames($fieldRules));

        $employeeData = $this->onlyDefinedFields($validated['data'] ?? [], $form['employee_rules']);

        DB::transaction(function () use ($application, $form, $employeeData, $validated, $isDraft, $request): void {
            Application::query()->lockForUpdate()->findOrFail($application->id);

            $submission = OnboardingFormSubmission::query()->firstOrNew([
                'application_id' => $application->id,
                'document_type' => $form['document_type'],
            ]);

            if ($submission->exists && ! in_array($submission->status, [OnboardingFormSubmission::STATUS_DRAFT, OnboardingFormSubmission::STATUS_REJECTED], true)) {
                throw ValidationException::withMessages(['form' => 'This document is already signed and is with HR for review.']);
            }

            $submission->fill([
                'form_key' => $form['key'],
                'variant' => $this->packets->variantFor($application),
                'employee_data' => $employeeData,
            ]);

            if (! $isDraft) {
                $submission->fill([
                    'status' => OnboardingFormSubmission::STATUS_SUBMITTED,
                    'employee_signature_data' => (string) $validated['signature_data'],
                    'employee_signed_name' => (string) ($employeeData['print_name'] ?? $employeeData['contractor_print_name'] ?? $employeeData['full_name'] ?? $employeeData['name'] ?? $application->candidate?->fullName() ?? ''),
                    'employee_signed_at' => now(),
                    'employee_signature_ip' => $request->ip(),
                    'employee_signature_user_agent' => substr((string) $request->userAgent(), 0, 255),
                    'employer_signature_data' => null,
                    'employer_signed_name' => null,
                    'employer_signed_by' => null,
                    'employer_signed_at' => null,
                    'reviewed_by' => null,
                    'reviewed_at' => null,
                    'review_note' => null,
                ]);
            } elseif (! $submission->exists) {
                $submission->status = OnboardingFormSubmission::STATUS_DRAFT;
            }

            $submission->save();
        });

        if ($isDraft) {
            return back();
        }

        PortalNotification::notifyAdmin(
            "Document Signed: {$user->name}",
            "{$user->name} filled and e-signed the {$form['document_type']}.",
            'info',
            route('ats.onboarding-forms.show', ['application' => $application->ulid, 'formKey' => $form['key']]),
            $application->id,
        );

        $this->audit($request, $application, 'onboarding_form.employee_signed', $form);

        return to_route('portal.dashboard', ['step' => 5]);
    }

    public function staffShow(Application $application, string $formKey): Response
    {
        $form = $this->formOrFail($formKey);
        $application->loadMissing(['candidate', 'property', 'offerLetter']);
        $submission = $this->submissionFor($application, $form);
        $employeeSigned = $submission?->isEmployeeSigned() ?? false;
        $isOpen = $submission !== null && $submission->status === OnboardingFormSubmission::STATUS_SUBMITTED;

        return Inertia::render('onboarding-forms/show', $this->pageProps($application, $form, $submission, 'employer', [
            'can_edit_employee' => false,
            'can_edit_employer' => $form['has_employer_section'] && $employeeSigned && $isOpen && ! $application->isClosed(),
            'can_review' => $employeeSigned && $submission->status !== OnboardingFormSubmission::STATUS_REJECTED,
            'save_url' => route('ats.onboarding-forms.employer-sign', ['application' => $application->ulid, 'formKey' => $form['key']]),
            'status_url' => route('ats.onboarding-forms.status', ['application' => $application->ulid, 'formKey' => $form['key']]),
            'back_url' => route('ats.onboarding.checklist', ['application' => $application->ulid]),
        ]));
    }

    public function staffEmployerSign(Request $request, Application $application, string $formKey): RedirectResponse
    {
        $form = $this->formOrFail($formKey);
        abort_unless($form['has_employer_section'], 404);

        $validated = $request->validate([
            'data' => ['array'],
            ...$this->prefixRules('data', $form['employer_rules']),
            'signature_data' => self::SIGNATURE_RULES,
        ], [], $this->attributeNames($form['employer_rules']));

        $employerData = $this->onlyDefinedFields($validated['data'] ?? [], $form['employer_rules']);

        DB::transaction(function () use ($application, $form, $employerData, $validated, $request): void {
            Application::query()->lockForUpdate()->findOrFail($application->id);
            $submission = OnboardingFormSubmission::query()
                ->where('application_id', $application->id)
                ->where('document_type', $form['document_type'])
                ->first();

            if ($submission === null || $submission->status !== OnboardingFormSubmission::STATUS_SUBMITTED) {
                throw ValidationException::withMessages(['form' => 'The employee must sign this document before the company portion can be completed.']);
            }

            $submission->update([
                'employer_data' => $employerData,
                'employer_signature_data' => (string) $validated['signature_data'],
                'employer_signed_name' => (string) ($employerData['print_name'] ?? $request->user()->name ?? ''),
                'employer_signed_by' => $request->user()?->id,
                'employer_signed_at' => now(),
            ]);
        });

        $this->audit($request, $application, 'onboarding_form.employer_signed', $form);

        return back();
    }

    public function staffUpdateStatus(Request $request, Application $application, string $formKey): RedirectResponse
    {
        $form = $this->formOrFail($formKey);
        $validated = $request->validate([
            'status' => ['required', 'in:verified,rejected'],
            'note' => ['required_if:status,rejected', 'nullable', 'string', 'max:500'],
        ], [
            'note.required_if' => 'Please enter a comment explaining why changes are requested.',
        ]);
        $newStatus = (string) $validated['status'];
        $reviewNote = isset($validated['note']) ? trim((string) $validated['note']) : null;
        if ($newStatus === OnboardingFormSubmission::STATUS_REJECTED && ($reviewNote === null || $reviewNote === '')) {
            throw ValidationException::withMessages(['note' => 'Please enter a comment explaining why changes are requested.']);
        }

        DB::transaction(function () use ($application, $form, $newStatus, $reviewNote, $request): void {
            Application::query()->lockForUpdate()->findOrFail($application->id);
            $submission = OnboardingFormSubmission::query()
                ->where('application_id', $application->id)
                ->where('document_type', $form['document_type'])
                ->first();

            if ($submission === null || ! $submission->isEmployeeSigned()) {
                throw ValidationException::withMessages(['status' => 'The employee has not signed this document yet.']);
            }

            if ($newStatus === OnboardingFormSubmission::STATUS_VERIFIED && $form['has_employer_section'] && ! $submission->isEmployerSigned()) {
                throw ValidationException::withMessages(['status' => 'Complete and sign the company (employer) portion before approving.']);
            }

            $submission->update([
                'status' => $newStatus,
                'reviewed_by' => $request->user()?->id,
                'reviewed_at' => now(),
                'review_note' => $newStatus === OnboardingFormSubmission::STATUS_REJECTED ? $reviewNote : null,
            ]);
        });

        PortalNotification::notifyCandidate(
            $application,
            $newStatus === OnboardingFormSubmission::STATUS_VERIFIED
                ? "Document Approved: {$form['document_type']}"
                : "Changes Requested: {$form['document_type']}",
            $newStatus === OnboardingFormSubmission::STATUS_VERIFIED
                ? "HR has reviewed and approved your signed {$form['document_type']}."
                : "HR asked you to review and re-sign your {$form['document_type']}.".(! empty($validated['note']) ? ' Note: '.$validated['note'] : ''),
            $newStatus === OnboardingFormSubmission::STATUS_VERIFIED ? 'success' : 'warning',
            route('portal.onboarding-forms.show', ['formKey' => $form['key']]),
            actionLabel: $newStatus === OnboardingFormSubmission::STATUS_VERIFIED ? 'View Document' : 'Review & Re-Sign',
        );

        $this->audit($request, $application, "onboarding_form.{$newStatus}", $form);

        return back();
    }

    private function candidateApplication(Request $request): Application
    {
        /** @var User $user */
        $user = $request->user();

        $application = Application::query()
            ->with(['candidate', 'property'])
            ->where('user_id', $user->id)
            ->latest()
            ->firstOrFail();

        abort_unless(
            $application->offer_approved_by_candidate_at !== null && ! $application->isClosed(),
            403,
            'Onboarding documents unlock only after you approve the Employment Offer.',
        );

        return $application;
    }

    /**
     * @return FormDefinition
     */
    private function formOrFail(string $formKey): array
    {
        $form = $this->registry->find($formKey);
        abort_if($form === null, 404);

        return $form;
    }

    /**
     * Candidates may only open digital forms that HR placed on their checklist.
     *
     * @return FormDefinition
     */
    private function requiredForm(Application $application, string $formKey): array
    {
        $form = $this->formOrFail($formKey);
        abort_unless(in_array($form['document_type'], $application->onboardingDocumentTypes(), true), 404);

        return $form;
    }

    /**
     * @param  FormDefinition  $form
     */
    private function submissionFor(Application $application, array $form): ?OnboardingFormSubmission
    {
        return OnboardingFormSubmission::query()
            ->where('application_id', $application->id)
            ->where('document_type', $form['document_type'])
            ->first();
    }

    /**
     * @param  FormDefinition  $form
     * @param  array<string, mixed>  $access
     * @return array<string, mixed>
     */
    private function pageProps(Application $application, array $form, ?OnboardingFormSubmission $submission, string $viewer, array $access): array
    {
        $employeeData = $submission->employee_data ?? [];
        if ($access['can_edit_employee'] === true) {
            $employeeData = [...$this->registry->employeeDefaults($form['key'], $application), ...array_filter($employeeData, fn (mixed $value): bool => $value !== null)];
        }

        $employerData = $submission->employer_data ?? [];
        if ($access['can_edit_employer'] === true) {
            $employerData = [...$this->registry->employerDefaults($form['key'], $application), ...array_filter($employerData, fn (mixed $value): bool => $value !== null)];
        }

        $packet = $this->packets->find($application->onboarding_packet);

        return [
            'viewer' => $viewer,
            'form' => [
                'key' => $form['key'],
                'title' => $form['title'],
                'document_type' => $form['document_type'],
                'has_employer_section' => $form['has_employer_section'],
                'variant' => $submission->variant ?? $this->packets->variantFor($application),
            ],
            'candidate' => [
                'name' => $application->candidate?->fullName() ?? 'Candidate',
                'position' => $application->position_applied_for,
                'property_name' => $application->property->name ?? null,
                'packet_label' => $packet !== null ? "{$packet['group']} · {$packet['label']}" : null,
            ],
            'submission' => [
                'status' => $submission->status ?? 'not_started',
                'employee_data' => (object) $employeeData,
                'employee_signature_data' => $submission?->employee_signature_data,
                'employee_signed_name' => $submission?->employee_signed_name,
                'employee_signed_at' => $submission?->employee_signed_at?->format('m/d/Y'),
                'employer_data' => (object) $employerData,
                'employer_signature_data' => $submission?->employer_signature_data,
                'employer_signed_name' => $submission?->employer_signed_name,
                'employer_signed_at' => $submission?->employer_signed_at?->format('m/d/Y'),
                'review_note' => $submission?->review_note,
                'reviewed_at' => $submission?->reviewed_at?->format('M j, Y g:i A'),
                'audit' => $submission !== null && $submission->isEmployeeSigned() ? [
                    'document_id' => $submission->ulid,
                    'document_title' => $form['title'],
                    'employee_name' => $submission->employee_signed_name ?: ($application->candidate?->fullName() ?? 'Employee'),
                    'employee_signed_at' => $submission->employee_signed_at?->format('Y-m-d H:i:s T'),
                    'employee_ip' => $submission->employee_signature_ip ?? 'recorded',
                    'employer_name' => $submission->employer_signed_name,
                    'employer_signed_at' => $submission->employer_signed_at?->format('Y-m-d H:i:s T'),
                    'sha256' => $submission->auditHash(),
                ] : null,
            ],
            'required_fields' => [
                'employee' => $this->requiredFieldNames($form['employee_rules']),
                'employer' => $this->requiredFieldNames($form['employer_rules']),
            ],
            'today' => now()->format('m/d/Y'),
            'access' => $access,
        ];
    }

    /**
     * @param  array<string, list<string>>  $rules
     * @return array<string, list<string>>
     */
    private function prefixRules(string $prefix, array $rules): array
    {
        $prefixed = [];
        foreach ($rules as $field => $fieldRules) {
            $prefixed["{$prefix}.{$field}"] = array_map(
                function (string $rule) use ($prefix): string {
                    if (str_starts_with($rule, 'required_if:')) {
                        return 'required_if:'.$prefix.'.'.substr($rule, 12);
                    }
                    if (str_starts_with($rule, 'required_without:')) {
                        return 'required_without:'.$prefix.'.'.substr($rule, 17);
                    }

                    return $rule;
                },
                $fieldRules,
            );
        }

        return $prefixed;
    }

    /**
     * @param  array<string, list<string>>  $rules
     * @return list<string>
     */
    private function requiredFieldNames(array $rules): array
    {
        return array_keys(array_filter($rules, fn (array $fieldRules): bool => in_array('required', $fieldRules, true)));
    }

    /**
     * @param  array<string, list<string>>  $rules
     * @return array<string, string>
     */
    private function attributeNames(array $rules): array
    {
        $names = [];
        foreach (array_keys($rules) as $field) {
            $names["data.{$field}"] = str_replace(['_', '.*'], [' ', ''], $field);
        }

        return $names;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<string, list<string>>  $rules
     * @return array<string, mixed>
     */
    private function onlyDefinedFields(array $data, array $rules): array
    {
        $allowed = array_filter(array_keys($rules), fn (string $field): bool => ! str_contains($field, '.'));

        return array_intersect_key($data, array_flip($allowed));
    }

    /**
     * @param  FormDefinition  $form
     */
    private function audit(Request $request, Application $application, string $action, array $form): void
    {
        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => $action,
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'metadata' => ['document_type' => $form['document_type'], 'form_key' => $form['key']],
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);
    }
}

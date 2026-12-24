<?php

namespace App\Services\Applications;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Events\ApplicationReceived;
use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Candidate;
use App\Models\JobRequisition;
use App\Models\PortalNotification;
use App\Services\Cache\AtsCacheService;
use App\Services\Portals\DTOs\CanonicalApplicationData;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ApplicationIngestionService
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    public function ingest(
        CanonicalApplicationData $data,
        ?UploadedFile $resume = null,
        ?string $ipAddress = null,
        ?string $userAgent = null,
    ): Application {
        /** @var Application $application */
        $application = DB::transaction(function () use ($data, $resume, $ipAddress, $userAgent): Application {
            $requisition = $this->resolveRequisition($data);
            $propertyId = $data->propertyId ?? $requisition?->property_id;

            $candidate = Candidate::query()->updateOrCreate(
                ['email' => strtolower(trim($data->email))],
                array_filter([
                    'first_name' => $data->firstName,
                    'middle_name' => $data->middleName,
                    'last_name' => $data->lastName,
                    'phone' => $data->phone,
                    'street_address' => $data->streetAddress,
                    'city' => $data->city,
                    'state' => $data->state,
                    'zip_code' => $data->zipCode,
                    'skill_tags' => $data->skillTags !== [] ? $data->skillTags : null,
                ], fn (mixed $value): bool => $value !== null),
            );

            $resumeMeta = $this->storeResume($resume);

            $applicationAttributes = array_merge($data->attributes, $resumeMeta, [
                'candidate_id' => $candidate->id,
                'job_requisition_id' => $requisition?->id,
                'property_id' => $propertyId,
                'company_name' => $data->attributes['company_name'] ?? (string) config('ats.company_name'),
                'position_applied_for' => $data->positionAppliedFor ?: ($requisition->title ?? 'General Application'),
                'stage' => ApplicationStage::Application,
                'status' => ApplicationStatus::New,
                'source_portal' => $data->sourcePortal,
                'external_application_id' => $data->externalApplicationId,
                'next_action' => 'Initial Screening',
                'next_action_date' => now()->addDays(2)->toDateString(),
                'signature_ip' => $ipAddress,
                'signature_user_agent' => $userAgent !== null ? Str::limit($userAgent, 250, '') : null,
                'raw_portal_metadata' => $data->rawMetadata !== [] ? $data->rawMetadata : null,
            ]);

            if (! empty($applicationAttributes['acknowledgment_accepted']) && ! empty($applicationAttributes['applicant_signature'])) {
                $applicationAttributes['signed_at'] = now();
                $applicationAttributes['acknowledgment_hash'] = hash('sha256', implode('|', [
                    $candidate->email,
                    $applicationAttributes['position_applied_for'],
                    $applicationAttributes['applicant_signature'],
                    hash('sha256', (string) ($applicationAttributes['applicant_signature_data'] ?? '')),
                    $applicationAttributes['signed_at']->toIso8601String(),
                ]));
            }

            $application = Application::query()->create($applicationAttributes);

            foreach ($data->educations as $education) {
                if (empty($education['institution_name_location'])) {
                    continue;
                }

                $application->educations()->create([
                    'level' => (string) ($education['level'] ?? 'other'),
                    'institution_name_location' => (string) $education['institution_name_location'],
                    'graduated' => isset($education['graduated']) ? (bool) $education['graduated'] : null,
                    'credits_earned' => $education['credits_earned'] ?? null,
                    'degree_type' => $education['degree_type'] ?? null,
                    'major' => $education['major'] ?? null,
                    'minor' => $education['minor'] ?? null,
                    'gpa' => $education['gpa'] ?? null,
                ]);
            }

            foreach ($data->employments as $index => $employment) {
                if (empty($employment['company_name']) || empty($employment['last_job_title'])) {
                    continue;
                }

                $application->employments()->create([
                    'company_name' => (string) $employment['company_name'],
                    'telephone' => $employment['telephone'] ?? null,
                    'address' => $employment['address'] ?? null,
                    'supervisor_name' => $employment['supervisor_name'] ?? null,
                    'may_contact' => (bool) ($employment['may_contact'] ?? true),
                    'employed_from' => $employment['employed_from'] ?? null,
                    'employed_to' => $employment['employed_to'] ?? null,
                    'last_job_title' => (string) $employment['last_job_title'],
                    'key_accomplishments' => $employment['key_accomplishments'] ?? null,
                    'reason_for_leaving' => $employment['reason_for_leaving'] ?? null,
                    'sort_order' => $index,
                ]);
            }

            foreach ($data->references as $reference) {
                if (empty($reference['name']) || empty($reference['phone'])) {
                    continue;
                }

                $application->references()->create([
                    'name' => (string) $reference['name'],
                    'address' => $reference['address'] ?? null,
                    'phone' => (string) $reference['phone'],
                    'relationship' => (string) ($reference['relationship'] ?? 'Professional'),
                ]);
            }

            AuditLog::query()->create([
                'user_id' => null,
                'action' => 'application.ingested',
                'auditable_type' => Application::class,
                'auditable_id' => $application->id,
                'ip_address' => $ipAddress,
                'user_agent' => $userAgent !== null ? Str::limit($userAgent, 250, '') : null,
                'metadata' => [
                    'source_portal' => $application->source_portal,
                    'external_application_id' => $application->external_application_id,
                    'property_id' => $application->property_id,
                    'job_requisition_id' => $application->job_requisition_id,
                ],
            ]);

            return $application;
        });

        $this->cacheService->invalidateApplicationMetrics($application->property_id);
        ApplicationReceived::dispatch($application);

        $loaded = $application->load(['candidate', 'property', 'jobRequisition', 'educations', 'employments', 'references']);
        $candidateName = $loaded->candidate !== null ? $loaded->candidate->fullName() : 'New Applicant';

        PortalNotification::notifyAdmin(
            "New Application: {$candidateName}",
            "{$candidateName} applied for {$loaded->position_applied_for} via ".ucfirst(str_replace('_', ' ', $loaded->source_portal)).'.',
            'info',
            "/interviews/{$loaded->ulid}",
            $loaded->id,
        );

        return $loaded;
    }

    private function resolveRequisition(CanonicalApplicationData $data): ?JobRequisition
    {
        if ($data->jobRequisitionId !== null) {
            return JobRequisition::query()->find($data->jobRequisitionId);
        }

        if ($data->requisitionCode !== null) {
            return JobRequisition::query()->where('code', $data->requisitionCode)->first();
        }

        return null;
    }

    /**
     * @return array{resume_disk?: string, resume_path?: string, resume_original_name?: string}
     */
    private function storeResume(?UploadedFile $resume): array
    {
        if ($resume === null) {
            return [];
        }

        $disk = (string) config('ats.documents.disk', 'local');
        $directory = (string) config('ats.documents.directory', 'private/ats-documents');
        $extension = $resume->getClientOriginalExtension() ?: 'pdf';
        $filename = Str::uuid().'.'.strtolower($extension);

        $path = $resume->storeAs($directory, $filename, ['disk' => $disk]);

        if ($path === false) {
            return [];
        }

        return [
            'resume_disk' => $disk,
            'resume_path' => $path,
            'resume_original_name' => $resume->getClientOriginalName(),
        ];
    }
}

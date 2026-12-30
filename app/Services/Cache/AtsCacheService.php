<?php

namespace App\Services\Cache;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\JobRequisition;
use Illuminate\Support\Facades\Cache;

class AtsCacheService
{
    /**
     * Lifecycle stage totals plus "needs attention" counts used by sidebar badges.
     * Badge counts exclude rejected/withdrawn applications and drop to zero once
     * the application moves on to the next step.
     *
     * @return array<string, int>
     */
    public function getLifecycleCounts(?int $propertyId = null): array
    {
        $scope = $propertyId !== null ? (string) $propertyId : 'all';
        $key = $this->key("dashboard:lifecycle:v2:{$scope}");

        return Cache::flexible(
            $key,
            [
                (int) config('ats.cache.kpi_fresh_seconds', 60),
                (int) config('ats.cache.kpi_stale_seconds', 300),
            ],
            function () use ($propertyId): array {
                $requisitionsQuery = JobRequisition::query()->where('status', 'open');
                $applicationsQuery = Application::query();

                if ($propertyId !== null) {
                    $requisitionsQuery->where(function ($query) use ($propertyId): void {
                        $query->where('property_id', $propertyId)
                            ->orWhereHas('properties', fn ($q) => $q->where('properties.id', $propertyId));
                    });
                    $applicationsQuery->where('property_id', $propertyId);
                }

                $stageCounts = $applicationsQuery
                    ->selectRaw('stage, count(*) as aggregate')
                    ->groupBy('stage')
                    ->pluck('aggregate', 'stage')
                    ->map(fn (mixed $count): int => (int) $count)
                    ->all();

                $openApplications = fn () => Application::query()
                    ->whereNotIn('status', [ApplicationStatus::Rejected->value, ApplicationStatus::Withdrawn->value])
                    ->when($propertyId !== null, fn ($query) => $query->where('property_id', $propertyId));

                $assessmentAwaitingCandidate = $openApplications()
                    ->where('stage', ApplicationStage::Assessment->value)
                    ->whereDoesntHave('assessmentAttempts', fn ($query) => $query->whereNotNull('submitted_at'))
                    ->count();

                $assessmentCompleted = $openApplications()
                    ->whereIn('stage', [ApplicationStage::Assessment->value, ApplicationStage::Interview->value])
                    ->whereHas('assessmentAttempts', fn ($query) => $query->whereNotNull('submitted_at'))
                    ->whereDoesntHave('interviews')
                    ->count();

                return [
                    'open_roles' => $requisitionsQuery->count(),
                    'new_applications' => $openApplications()
                        ->whereIn('stage', [ApplicationStage::Application->value, ApplicationStage::Screening->value])
                        ->count(),
                    'assessment_pending' => $assessmentAwaitingCandidate,
                    'assessment_completed' => $assessmentCompleted,
                    'interview_pending' => $openApplications()
                        ->where('stage', ApplicationStage::Interview->value)
                        ->whereHas('interviews', fn ($query) => $query->where('status', 'scheduled'))
                        ->count(),
                    'offer_pending' => $openApplications()
                        ->where('stage', ApplicationStage::Offer->value)
                        ->whereNull('offer_approved_by_candidate_at')
                        ->count(),
                    'applications' => $stageCounts[ApplicationStage::Application->value] ?? 0,
                    'screening' => $stageCounts[ApplicationStage::Screening->value] ?? 0,
                    'assessment' => $stageCounts[ApplicationStage::Assessment->value] ?? 0,
                    'interview' => $stageCounts[ApplicationStage::Interview->value] ?? 0,
                    'offer' => $stageCounts[ApplicationStage::Offer->value] ?? 0,
                    'onboarding' => $stageCounts[ApplicationStage::Onboarding->value] ?? 0,
                    'active_employees' => $stageCounts[ApplicationStage::ActiveEmployee->value] ?? 0,
                    'total_candidates' => array_sum($stageCounts),
                ];
            },
        );
    }

    /**
     * Cache open requisitions as plain scalar arrays (safe under Laravel 13's
     * strict cache deserialization policy and faster in Redis).
     *
     * @return array<int, array{
     *     id: int,
     *     ulid: string,
     *     code: string,
     *     title: string,
     *     department: string,
     *     employment_type: string,
     *     compensation_range: string|null,
     *     requires_driving: bool,
     *     publish_to_portals: bool,
     *     description: string|null,
     *     property: array{name: string, code: string, city: string, state: string}|null
     * }>
     */
    public function getOpenRequisitions(): array
    {
        $key = $this->key('lookups:open_requisitions:v3');

        return Cache::remember(
            $key,
            (int) config('ats.cache.lookup_ttl_seconds', 3600),
            fn (): array => JobRequisition::query()
                ->with(['property', 'properties'])
                ->where('status', 'open')
                ->orderBy('title')
                ->get()
                ->map(function (JobRequisition $req): array {
                    $assigned = $req->assignedProperties();

                    return [
                        'id' => $req->id,
                        'ulid' => $req->ulid,
                        'code' => $req->code,
                        'title' => $req->title,
                        'department' => $req->department,
                        'employment_type' => $req->employment_type,
                        'compensation_range' => $req->compensation_range,
                        'requires_driving' => $req->requires_driving,
                        'publish_to_portals' => $req->publish_to_portals,
                        'description' => $req->description,
                        'property_name' => $req->propertyDisplayName(),
                        'property_location' => $req->propertyLocationSummary(),
                        'properties' => $assigned->map(fn ($property): array => [
                            'id' => $property->id,
                            'name' => $property->name,
                            'code' => $property->code,
                            'city' => $property->city,
                            'state' => $property->state,
                        ])->values()->all(),
                        'property' => $req->property !== null ? [
                            'name' => $req->property->name,
                            'code' => $req->property->code,
                            'city' => $req->property->city,
                            'state' => $req->property->state,
                        ] : null,
                    ];
                })
                ->values()
                ->all(),
        );
    }

    public function invalidateApplicationMetrics(?int $propertyId = null): void
    {
        Cache::forget($this->key('dashboard:lifecycle:v2:all'));

        if ($propertyId !== null) {
            Cache::forget($this->key("dashboard:lifecycle:v2:{$propertyId}"));
        }
    }

    public function invalidateRequisitionLookups(): void
    {
        Cache::forget($this->key('lookups:open_requisitions:v2'));
        Cache::forget($this->key('lookups:open_requisitions:v3'));
    }

    public function reservePortalIdempotencyKey(string $portalSlug, string $externalId): bool
    {
        $key = $this->key("portal:idempotency:{$portalSlug}:{$externalId}");

        return Cache::add($key, now()->toIso8601String(), (int) config('ats.cache.idempotency_ttl_seconds', 86400));
    }

    private function key(string $suffix): string
    {
        $prefix = (string) config('ats.cache.prefix', 'ats:v1');

        return "{$prefix}:{$suffix}";
    }
}

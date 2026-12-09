<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\PortalWebhookStatus;
use App\Http\Controllers\Controller;
use App\Jobs\IngestPortalApplicationJob;
use App\Models\Application;
use App\Models\PortalIntegration;
use App\Models\PortalWebhookLog;
use App\Services\Cache\AtsCacheService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PortalApplicationController extends Controller
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    /**
     * Expose open requisitions feed for external job portals (cached in Redis).
     */
    public function requisitions(): JsonResponse
    {
        $requisitions = collect($this->cacheService->getOpenRequisitions())
            ->filter(fn (array $req): bool => $req['publish_to_portals'])
            ->values()
            ->map(fn (array $req): array => [
                'ulid' => $req['ulid'],
                'code' => $req['code'],
                'title' => $req['title'],
                'department' => $req['department'],
                'employment_type' => $req['employment_type'],
                'compensation_range' => $req['compensation_range'],
                'requires_driving' => $req['requires_driving'],
                'description' => $req['description'],
                'property' => $req['property'],
                'apply_url' => route('apply.create', ['requisition' => $req['code']]),
            ]);

        return response()->json([
            'company' => config('ats.company_name'),
            'count' => $requisitions->count(),
            'data' => $requisitions,
        ]);
    }

    /**
     * Receive a signed application webhook from an external portal and queue real-time ingestion.
     */
    public function ingest(Request $request, string $portal): JsonResponse
    {
        /** @var PortalIntegration|null $integration */
        $integration = $request->attributes->get('portal_integration');

        /** @var array<string, mixed> $payload */
        $payload = $request->json()->all();

        $webhookLog = PortalWebhookLog::query()->create([
            'portal_integration_id' => $integration?->id,
            'portal_slug' => strtolower($portal),
            'external_id' => $payload['id'] ?? $payload['applicationId'] ?? $payload['external_id'] ?? null,
            'status' => PortalWebhookStatus::Received,
            'request_ip' => $request->ip(),
            'headers' => [
                'x-portal-timestamp' => $request->header('X-Portal-Timestamp'),
                'x-portal-webhook-id' => $request->header('X-Portal-Webhook-Id'),
            ],
            'payload' => $payload,
        ]);

        IngestPortalApplicationJob::dispatch($webhookLog->id);

        return response()->json([
            'status' => 'accepted',
            'tracking_id' => $webhookLog->ulid,
            'portal' => $webhookLog->portal_slug,
        ], Response::HTTP_ACCEPTED);
    }

    /**
     * Return non-PII status for a submitted application by ULID.
     */
    public function status(Application $application): JsonResponse
    {
        return response()->json([
            'application_ulid' => $application->ulid,
            'position_applied_for' => $application->position_applied_for,
            'stage' => $application->stage->value,
            'stage_label' => $application->stage->label(),
            'status' => $application->status->value,
            'status_label' => $application->status->label(),
            'source_portal' => $application->source_portal,
            'submitted_at' => $application->created_at?->toIso8601String(),
        ]);
    }
}

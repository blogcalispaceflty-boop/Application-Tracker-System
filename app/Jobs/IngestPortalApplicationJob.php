<?php

namespace App\Jobs;

use App\Enums\PortalWebhookStatus;
use App\Models\Application;
use App\Models\PortalWebhookLog;
use App\Services\Applications\ApplicationIngestionService;
use App\Services\Cache\AtsCacheService;
use App\Services\Portals\PortalManager;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Cache;
use Throwable;

class IngestPortalApplicationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /**
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [10, 60, 300];
    }

    public function __construct(public int $webhookLogId) {}

    public function handle(
        PortalManager $portalManager,
        ApplicationIngestionService $ingestionService,
        AtsCacheService $cacheService,
    ): void {
        $webhookLog = PortalWebhookLog::query()
            ->with('portalIntegration')
            ->find($this->webhookLogId);

        if ($webhookLog === null || $webhookLog->status === PortalWebhookStatus::Processed) {
            return;
        }

        try {
            $driver = $webhookLog->portalIntegration->driver ?? 'generic';
            $adapter = $portalManager->driver($driver);
            $canonicalData = $adapter->normalize($webhookLog->portal_slug, $webhookLog->payload);

            if ($canonicalData->email === '') {
                throw new \InvalidArgumentException('Portal payload is missing a valid applicant email.');
            }

            $externalId = $canonicalData->externalApplicationId;

            if ($externalId !== null && $externalId !== '') {
                $lockKey = config('ats.cache.prefix', 'ats:v1').":lock:ingest:{$webhookLog->portal_slug}:{$externalId}";

                $processed = Cache::lock($lockKey, 15)->block(5, function () use (
                    $webhookLog,
                    $canonicalData,
                    $externalId,
                    $ingestionService,
                    $cacheService,
                ): bool {
                    $existing = Application::query()
                        ->where('source_portal', $webhookLog->portal_slug)
                        ->where('external_application_id', $externalId)
                        ->first();

                    if ($existing !== null || ! $cacheService->reservePortalIdempotencyKey($webhookLog->portal_slug, $externalId)) {
                        $webhookLog->update([
                            'external_id' => $externalId,
                            'status' => PortalWebhookStatus::Duplicate,
                            'application_id' => $existing?->id,
                            'processed_at' => now(),
                        ]);

                        return false;
                    }

                    $application = $ingestionService->ingest(
                        $canonicalData,
                        null,
                        $webhookLog->request_ip,
                        'portal-webhook:'.$webhookLog->portal_slug,
                    );

                    $webhookLog->update([
                        'external_id' => $externalId,
                        'status' => PortalWebhookStatus::Processed,
                        'application_id' => $application->id,
                        'processed_at' => now(),
                    ]);

                    return true;
                });

                if (! $processed) {
                    return;
                }
            } else {
                $application = $ingestionService->ingest(
                    $canonicalData,
                    null,
                    $webhookLog->request_ip,
                    'portal-webhook:'.$webhookLog->portal_slug,
                );

                $webhookLog->update([
                    'status' => PortalWebhookStatus::Processed,
                    'application_id' => $application->id,
                    'processed_at' => now(),
                ]);
            }

            $webhookLog->portalIntegration?->update([
                'last_received_at' => now(),
            ]);
        } catch (Throwable $exception) {
            $webhookLog->update([
                'status' => PortalWebhookStatus::Failed,
                'error_message' => $exception->getMessage(),
            ]);

            throw $exception;
        }
    }
}

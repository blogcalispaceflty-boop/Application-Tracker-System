<?php

namespace App\Models;

use App\Enums\PortalWebhookStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * @property PortalWebhookStatus $status
 * @property array<string, mixed> $payload
 * @property array<string, mixed>|null $headers
 */
#[Fillable([
    'ulid',
    'portal_integration_id',
    'portal_slug',
    'external_id',
    'status',
    'request_ip',
    'headers',
    'payload',
    'application_id',
    'error_message',
    'processed_at',
])]
class PortalWebhookLog extends Model
{
    protected static function booted(): void
    {
        static::creating(function (PortalWebhookLog $log): void {
            if (empty($log->ulid)) {
                $log->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => PortalWebhookStatus::class,
            'headers' => 'array',
            'payload' => 'array',
            'processed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<PortalIntegration, $this>
     */
    public function portalIntegration(): BelongsTo
    {
        return $this->belongsTo(PortalIntegration::class);
    }

    /**
     * @return BelongsTo<Application, $this>
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }
}

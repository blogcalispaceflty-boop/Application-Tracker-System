<?php

namespace App\Models;

use Database\Factories\PortalIntegrationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property Carbon|null $last_received_at
 */
#[Fillable([
    'ulid',
    'slug',
    'name',
    'driver',
    'webhook_secret',
    'is_active',
    'settings',
    'last_received_at',
])]
#[Hidden(['webhook_secret'])]
class PortalIntegration extends Model
{
    /** @use HasFactory<PortalIntegrationFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (PortalIntegration $integration): void {
            if (empty($integration->ulid)) {
                $integration->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'webhook_secret' => 'encrypted',
            'is_active' => 'boolean',
            'settings' => 'array',
            'last_received_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<PortalWebhookLog, $this>
     */
    public function webhookLogs(): HasMany
    {
        return $this->hasMany(PortalWebhookLog::class);
    }
}

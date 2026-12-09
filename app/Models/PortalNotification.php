<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $audience
 * @property int|null $user_id
 * @property int|null $application_id
 * @property string $type
 * @property string $title
 * @property string $message
 * @property string|null $action_url
 * @property Carbon|null $read_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'audience',
    'user_id',
    'application_id',
    'type',
    'title',
    'message',
    'action_url',
    'read_at',
])]
class PortalNotification extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'read_at' => 'datetime',
        ];
    }

    public static function notifyAdmin(
        string $title,
        string $message,
        string $type = 'info',
        ?string $actionUrl = null,
        ?int $applicationId = null,
    ): self {
        return self::query()->create([
            'audience' => 'admin',
            'application_id' => $applicationId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action_url' => $actionUrl,
        ]);
    }

    public static function notifyCandidate(
        Application $application,
        string $title,
        string $message,
        string $type = 'info',
        ?string $actionUrl = '/portal',
    ): self {
        return self::query()->create([
            'audience' => 'candidate',
            'user_id' => $application->user_id,
            'application_id' => $application->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action_url' => $actionUrl,
        ]);
    }
}

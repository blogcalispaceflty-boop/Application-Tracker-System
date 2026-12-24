<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $key
 * @property string|null $value
 */
#[Fillable(['key', 'value'])]
class AppSetting extends Model
{
    public const EMAIL_NOTIFICATIONS_ENABLED = 'email_notifications_enabled';

    public static function getValue(string $key, ?string $default = null): ?string
    {
        $record = self::query()->where('key', $key)->first();

        return $record !== null ? $record->value : $default;
    }

    public static function setValue(string $key, ?string $value): self
    {
        return self::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value],
        );
    }

    public static function emailNotificationsEnabled(): bool
    {
        $value = self::getValue(self::EMAIL_NOTIFICATIONS_ENABLED, '1');

        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    public static function setEmailNotificationsEnabled(bool $enabled): void
    {
        self::setValue(self::EMAIL_NOTIFICATIONS_ENABLED, $enabled ? '1' : '0');
    }
}

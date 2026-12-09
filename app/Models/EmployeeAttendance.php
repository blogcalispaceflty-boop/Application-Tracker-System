<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property Carbon $work_date
 */
class EmployeeAttendance extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'ulid',
        'application_id',
        'work_date',
        'clock_in',
        'clock_out',
        'hours_worked',
        'status',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'work_date' => 'date',
            'hours_worked' => 'float',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $attendance): void {
            if (empty($attendance->ulid)) {
                $attendance->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return BelongsTo<Application, $this>
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property Carbon $scheduled_at
 * @property Carbon|null $evaluated_at
 */
#[Fillable([
    'ulid',
    'application_id',
    'scheduled_by_user_id',
    'interview_type',
    'scheduled_at',
    'location_or_link',
    'interviewer_name',
    'instructions',
    'status',
    'rating',
    'recommendation',
    'hr_notes',
    'evaluated_at',
])]
class Interview extends Model
{
    protected static function booted(): void
    {
        static::creating(function (Interview $interview): void {
            if (empty($interview->ulid)) {
                $interview->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'evaluated_at' => 'datetime',
            'rating' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Application, $this>
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function scheduledBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'scheduled_by_user_id');
    }

    /**
     * @return HasMany<InterviewEvaluation, $this>
     */
    public function evaluations(): HasMany
    {
        return $this->hasMany(InterviewEvaluation::class)
            ->orderByDesc('evaluated_at')
            ->orderByDesc('id');
    }
}

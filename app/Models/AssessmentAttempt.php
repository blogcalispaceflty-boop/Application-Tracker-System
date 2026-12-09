<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property array<int, int> $question_ids
 * @property array<int|string, array<int, string>>|null $option_orders
 * @property array<int|string, string>|null $answers
 * @property array<int, array{type: string, message: string, timestamp: string}>|null $violation_logs
 * @property Carbon $started_at
 * @property Carbon $expires_at
 * @property Carbon|null $submitted_at
 */
#[Fillable([
    'ulid',
    'application_id',
    'user_id',
    'department',
    'question_ids',
    'option_orders',
    'answers',
    'total_marks',
    'scored_marks',
    'percentage',
    'passed',
    'violations_count',
    'violation_logs',
    'flagged_for_cheating',
    'auto_submitted_for_cheating',
    'started_at',
    'expires_at',
    'submitted_at',
])]
class AssessmentAttempt extends Model
{
    protected static function booted(): void
    {
        static::creating(function (AssessmentAttempt $attempt): void {
            if (empty($attempt->ulid)) {
                $attempt->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'question_ids' => 'array',
            'option_orders' => 'array',
            'answers' => 'array',
            'violation_logs' => 'array',
            'passed' => 'boolean',
            'flagged_for_cheating' => 'boolean',
            'auto_submitted_for_cheating' => 'boolean',
            'started_at' => 'datetime',
            'expires_at' => 'datetime',
            'submitted_at' => 'datetime',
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
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

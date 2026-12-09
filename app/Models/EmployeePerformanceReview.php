<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property Carbon|null $reviewed_at
 */
class EmployeePerformanceReview extends Model
{
    /**
     * @var list<string>
     */
    protected $fillable = [
        'ulid',
        'application_id',
        'reviewer_id',
        'review_period',
        'rating',
        'status',
        'summary',
        'goals',
        'reviewed_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rating' => 'integer',
            'reviewed_at' => 'date',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (self $review): void {
            if (empty($review->ulid)) {
                $review->ulid = (string) Str::ulid();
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

    /**
     * @return BelongsTo<User, $this>
     */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }
}

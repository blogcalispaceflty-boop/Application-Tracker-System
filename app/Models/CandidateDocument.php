<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

#[Fillable([
    'ulid',
    'application_id',
    'user_id',
    'document_type',
    'original_name',
    'disk',
    'path',
    'status',
    'review_note',
])]
class CandidateDocument extends Model
{
    protected static function booted(): void
    {
        static::creating(function (CandidateDocument $doc): void {
            if (empty($doc->ulid)) {
                $doc->ulid = (string) Str::ulid();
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
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}

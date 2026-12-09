<?php

namespace App\Models;

use Database\Factories\JobRequisitionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable([
    'ulid',
    'property_id',
    'title',
    'code',
    'department',
    'employment_type',
    'compensation_range',
    'status',
    'requires_driving',
    'publish_to_portals',
    'description',
])]
class JobRequisition extends Model
{
    /** @use HasFactory<JobRequisitionFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (JobRequisition $requisition): void {
            if (empty($requisition->ulid)) {
                $requisition->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'requires_driving' => 'boolean',
            'publish_to_portals' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * @return HasMany<Application, $this>
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }
}

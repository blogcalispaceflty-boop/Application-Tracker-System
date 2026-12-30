<?php

namespace App\Models;

use Database\Factories\PropertyFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable(['ulid', 'name', 'code', 'address', 'city', 'state', 'zip_code', 'image_path', 'is_active'])]
class Property extends Model
{
    /** @use HasFactory<PropertyFactory> */
    use HasFactory;

    protected static function booted(): void
    {
        static::creating(function (Property $property): void {
            if (empty($property->ulid)) {
                $property->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<JobRequisition, $this>
     */
    public function requisitions(): HasMany
    {
        return $this->hasMany(JobRequisition::class);
    }

    /**
     * Requisitions assigned to this property via the multi-property pivot table.
     *
     * @return BelongsToMany<JobRequisition, $this>
     */
    public function assignedRequisitions(): BelongsToMany
    {
        return $this->belongsToMany(JobRequisition::class, 'job_requisition_property')
            ->withTimestamps();
    }

    /**
     * @return HasMany<Application, $this>
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }
}

<?php

namespace App\Models;

use App\Services\Formatting\CurrencyFormatter;
use Database\Factories\JobRequisitionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;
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
     * Always present the pay range with a dollar sign.
     *
     * @return Attribute<string|null, string|null>
     */
    protected function compensationRange(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
            set: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
        );
    }

    /**
     * @return BelongsTo<Property, $this>
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * All properties where this requisition operates (supports multi-property roles).
     *
     * @return BelongsToMany<Property, $this>
     */
    public function properties(): BelongsToMany
    {
        return $this->belongsToMany(Property::class, 'job_requisition_property')
            ->withTimestamps()
            ->orderBy('name');
    }

    /**
     * Returns all assigned properties, falling back to the primary property if pivot is empty.
     *
     * @return Collection<int, Property>
     */
    public function assignedProperties(): Collection
    {
        $assigned = $this->relationLoaded('properties')
            ? $this->properties
            : $this->properties()->get();

        if ($assigned->isNotEmpty()) {
            return $assigned->values();
        }

        if ($this->property !== null) {
            return collect([$this->property]);
        }

        return collect();
    }

    public function propertyDisplayName(): string
    {
        $names = $this->assignedProperties()
            ->pluck('name')
            ->filter()
            ->unique()
            ->values();

        return $names->isNotEmpty() ? $names->implode(', ') : 'Corporate';
    }

    public function propertyLocationSummary(): string
    {
        $locations = $this->assignedProperties()
            ->map(fn (Property $property): string => trim("{$property->city}, {$property->state}", ', '))
            ->filter()
            ->unique()
            ->values();

        return $locations->isNotEmpty() ? $locations->implode(' · ') : 'Los Angeles, CA';
    }

    /**
     * @return HasMany<Application, $this>
     */
    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }
}

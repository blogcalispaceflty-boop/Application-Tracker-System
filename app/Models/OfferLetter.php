<?php

namespace App\Models;

use App\Services\Formatting\CurrencyFormatter;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property Carbon|null $start_date
 * @property Carbon|null $expiration_date
 * @property Carbon|null $sent_at
 * @property Carbon|null $signed_at
 */
#[Fillable([
    'ulid',
    'application_id',
    'created_by_user_id',
    'company_name',
    'company_address',
    'company_logo_path',
    'candidate_name',
    'position_title',
    'property_name',
    'employment_type',
    'compensation',
    'pay_frequency',
    'start_date',
    'expiration_date',
    'reporting_to',
    'benefits_summary',
    'letter_body',
    'hr_signer_name',
    'hr_signer_title',
    'hr_signature_data',
    'attachment_disk',
    'attachment_path',
    'attachment_original_name',
    'status',
    'sent_at',
    'signed_at',
    'signature_type',
    'signature_name',
    'signature_data',
    'signature_ip',
    'signature_hash',
])]
class OfferLetter extends Model
{
    protected static function booted(): void
    {
        static::creating(function (OfferLetter $offer): void {
            if (empty($offer->ulid)) {
                $offer->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'expiration_date' => 'date',
            'sent_at' => 'datetime',
            'signed_at' => 'datetime',
        ];
    }

    /**
     * Always present the pay value with a dollar sign.
     *
     * @return Attribute<string|null, string|null>
     */
    protected function compensation(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
            set: fn (?string $value): ?string => CurrencyFormatter::withDollarSign($value),
        );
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
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }
}

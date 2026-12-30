<?php

namespace App\Models;

use Database\Factories\OnboardingFormSubmissionFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * A digitally filled & e-signed onboarding document (e.g. Personal Data Sheet).
 *
 * Status flow: draft → submitted (employee signed) → verified | rejected (HR review).
 *
 * @property array<string, mixed>|null $employee_data
 * @property array<string, mixed>|null $employer_data
 * @property Carbon|null $employee_signed_at
 * @property Carbon|null $employer_signed_at
 * @property Carbon|null $reviewed_at
 */
#[Fillable([
    'ulid',
    'application_id',
    'form_key',
    'variant',
    'document_type',
    'status',
    'employee_data',
    'employee_signature_data',
    'employee_signed_name',
    'employee_signed_at',
    'employee_signature_ip',
    'employee_signature_user_agent',
    'employer_data',
    'employer_signature_data',
    'employer_signed_name',
    'employer_signed_by',
    'employer_signed_at',
    'reviewed_by',
    'reviewed_at',
    'review_note',
])]
#[Hidden(['employee_data', 'employer_data', 'employee_signature_ip', 'employee_signature_user_agent'])]
class OnboardingFormSubmission extends Model
{
    /** @use HasFactory<OnboardingFormSubmissionFactory> */
    use HasFactory;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_SUBMITTED = 'submitted';

    public const STATUS_VERIFIED = 'verified';

    public const STATUS_REJECTED = 'rejected';

    protected static function booted(): void
    {
        static::creating(function (OnboardingFormSubmission $submission): void {
            if (empty($submission->ulid)) {
                $submission->ulid = (string) Str::ulid();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'employee_data' => 'encrypted:array',
            'employer_data' => 'encrypted:array',
            'employee_signed_at' => 'datetime',
            'employer_signed_at' => 'datetime',
            'reviewed_at' => 'datetime',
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
    public function employerSigner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'employer_signed_by');
    }

    public function isDraft(): bool
    {
        return $this->status === self::STATUS_DRAFT;
    }

    public function isEmployeeSigned(): bool
    {
        return $this->employee_signed_at !== null && $this->status !== self::STATUS_DRAFT;
    }

    public function isEmployerSigned(): bool
    {
        return $this->employer_signed_at !== null;
    }

    /**
     * Deterministic SHA-256 verification digest for the Digital Signature Audit Certificate.
     */
    public function auditHash(): ?string
    {
        if (! $this->isEmployeeSigned()) {
            return null;
        }

        return hash('sha256', implode('|', [
            $this->ulid,
            $this->application_id,
            $this->document_type,
            (string) $this->employee_signed_name,
            (string) $this->employee_signed_at?->toIso8601String(),
            (string) $this->employee_signature_ip,
            (string) $this->employer_signed_name,
            (string) $this->employer_signed_at?->toIso8601String(),
        ]));
    }
}

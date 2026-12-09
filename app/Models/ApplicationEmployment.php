<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'application_id',
    'company_name',
    'telephone',
    'address',
    'supervisor_name',
    'may_contact',
    'employed_from',
    'employed_to',
    'last_job_title',
    'key_accomplishments',
    'reason_for_leaving',
    'sort_order',
])]
class ApplicationEmployment extends Model
{
    protected $table = 'application_employments';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'may_contact' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Application, $this>
     */
    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class);
    }
}

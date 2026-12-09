<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'application_id',
    'level',
    'institution_name_location',
    'graduated',
    'credits_earned',
    'degree_type',
    'major',
    'minor',
    'gpa',
])]
class ApplicationEducation extends Model
{
    protected $table = 'application_educations';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'graduated' => 'boolean',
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

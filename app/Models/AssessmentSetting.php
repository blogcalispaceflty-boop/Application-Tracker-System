<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'total_marks',
    'question_count',
    'time_limit_minutes',
    'passing_percentage',
    'hard_percentage',
    'shuffle_questions',
    'shuffle_options',
    'max_violations',
    'auto_submit_on_cheat',
    'strict_proctoring',
])]
class AssessmentSetting extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'shuffle_questions' => 'boolean',
            'shuffle_options' => 'boolean',
            'auto_submit_on_cheat' => 'boolean',
            'strict_proctoring' => 'boolean',
        ];
    }

    public static function current(): self
    {
        return self::query()->firstOrCreate([], [
            'total_marks' => 30,
            'question_count' => 30,
            'time_limit_minutes' => 30,
            'passing_percentage' => 70,
            'hard_percentage' => 40,
            'shuffle_questions' => true,
            'shuffle_options' => true,
            'max_violations' => 3,
            'auto_submit_on_cheat' => true,
            'strict_proctoring' => true,
        ]);
    }
}

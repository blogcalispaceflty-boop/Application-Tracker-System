<?php

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UiPreferenceUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'mode' => ['sometimes', 'string', Rule::in(['light', 'dark', 'amoled', 'system'])],
            'accent' => ['sometimes', 'string', Rule::in(['sapphire', 'emerald', 'violet', 'coral', 'teal', 'gold', 'custom'])],
            'glass_mode' => ['sometimes', 'boolean'],
            'custom_colors' => ['sometimes', 'array'],
            'custom_colors.accent' => ['required_with:custom_colors', 'string', 'max:32'],
            'custom_colors.sidebar' => ['required_with:custom_colors', 'string', 'max:32'],
            'custom_colors.pill' => ['required_with:custom_colors', 'string', 'max:32'],
        ];
    }
}

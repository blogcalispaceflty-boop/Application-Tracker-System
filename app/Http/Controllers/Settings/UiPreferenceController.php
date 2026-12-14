<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UiPreferenceUpdateRequest;
use Illuminate\Http\JsonResponse;

class UiPreferenceController extends Controller
{
    public function update(UiPreferenceUpdateRequest $request): JsonResponse
    {
        $user = $request->user();
        $current = is_array($user->ui_preferences) ? $user->ui_preferences : [];
        $merged = array_merge($current, $request->validated());

        $user->forceFill([
            'ui_preferences' => $merged,
        ])->save();

        return response()->json([
            'ui_preferences' => $merged,
        ]);
    }
}

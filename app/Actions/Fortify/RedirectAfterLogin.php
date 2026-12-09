<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Http\Request;
use Laravel\Fortify\Http\Responses\LoginResponse;
use Symfony\Component\HttpFoundation\Response;

class RedirectAfterLogin extends LoginResponse
{
    /** @param Request $request */
    public function toResponse(mixed $request): Response
    {
        $user = $request->user();

        if (! $request->wantsJson() && $user instanceof User && $user->isCandidate()) {
            $request->session()->forget('url.intended');

            return to_route('portal.dashboard');
        }

        return parent::toResponse($request);
    }
}

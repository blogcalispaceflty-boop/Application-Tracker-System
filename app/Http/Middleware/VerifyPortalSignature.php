<?php

namespace App\Http\Middleware;

use App\Models\PortalIntegration;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class VerifyPortalSignature
{
    /**
     * Verify HMAC-SHA256 webhook signature, timestamp freshness, and replay nonce.
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $portalSlug = strtolower((string) $request->route('portal', ''));

        $integration = PortalIntegration::query()
            ->where('slug', $portalSlug)
            ->where('is_active', true)
            ->first();

        if ($integration === null) {
            return response()->json([
                'message' => 'Portal integration not found or inactive.',
            ], Response::HTTP_NOT_FOUND);
        }

        $timestamp = (string) $request->header('X-Portal-Timestamp', '');
        $signature = (string) $request->header('X-Portal-Signature', '');

        if ($timestamp === '' || ! ctype_digit($timestamp) || $signature === '') {
            return response()->json([
                'message' => 'Missing required portal signature headers.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $tolerance = (int) config('ats.portals.webhook_tolerance_seconds', 300);
        if (abs(now()->getTimestamp() - (int) $timestamp) > $tolerance) {
            return response()->json([
                'message' => 'Portal webhook timestamp outside allowed window.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $expectedSignature = hash_hmac(
            'sha256',
            "{$timestamp}.{$request->getContent()}",
            (string) $integration->webhook_secret,
        );

        if (! hash_equals($expectedSignature, $signature)) {
            return response()->json([
                'message' => 'Invalid portal webhook signature.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $webhookNonce = (string) $request->header('X-Portal-Webhook-Id', $signature);
        $replayKey = config('ats.cache.prefix', 'ats:v1').":portal:nonce:{$portalSlug}:{$webhookNonce}";
        $replayTtl = (int) config('ats.portals.replay_nonce_ttl_seconds', 600);

        if (! Cache::add($replayKey, true, $replayTtl)) {
            return response()->json([
                'message' => 'Duplicate portal webhook replay detected.',
            ], Response::HTTP_CONFLICT);
        }

        $request->attributes->set('portal_integration', $integration);

        return $next($request);
    }
}

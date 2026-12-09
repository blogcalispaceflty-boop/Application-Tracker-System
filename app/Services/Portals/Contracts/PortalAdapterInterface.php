<?php

namespace App\Services\Portals\Contracts;

use App\Services\Portals\DTOs\CanonicalApplicationData;

interface PortalAdapterInterface
{
    /**
     * Normalize an external portal payload into canonical ATS application data.
     *
     * @param  array<string, mixed>  $payload
     */
    public function normalize(string $portalSlug, array $payload): CanonicalApplicationData;
}

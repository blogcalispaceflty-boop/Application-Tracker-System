<?php

namespace App\Services\Portals;

use App\Services\Portals\Contracts\PortalAdapterInterface;
use App\Services\Portals\Drivers\GenericPortalAdapter;
use App\Services\Portals\Drivers\IndeedPortalAdapter;
use App\Services\Portals\Drivers\LinkedInPortalAdapter;

class PortalManager
{
    public function driver(string $driver): PortalAdapterInterface
    {
        return match (strtolower($driver)) {
            'indeed' => new IndeedPortalAdapter,
            'linkedin' => new LinkedInPortalAdapter,
            default => new GenericPortalAdapter,
        };
    }
}

<?php

use App\Http\Controllers\Api\V1\PortalApplicationController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    Route::get('portals/requisitions', [PortalApplicationController::class, 'requisitions'])
        ->middleware('throttle:portal-webhooks')
        ->name('portals.requisitions');

    Route::post('portals/{portal}/applications', [PortalApplicationController::class, 'ingest'])
        ->middleware(['throttle:portal-webhooks', 'portal.signature'])
        ->name('portals.applications.ingest');

    Route::get('applications/{application:ulid}/status', [PortalApplicationController::class, 'status'])
        ->middleware('throttle:portal-webhooks')
        ->name('applications.status');
});

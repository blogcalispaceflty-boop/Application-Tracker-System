<?php

return [
    'company_name' => env('ATS_COMPANY_NAME', 'Applicant Tracking System'),

    'cache' => [
        'prefix' => env('ATS_CACHE_PREFIX', 'ats:v1'),
        'kpi_fresh_seconds' => (int) env('ATS_CACHE_KPI_FRESH', 60),
        'kpi_stale_seconds' => (int) env('ATS_CACHE_KPI_STALE', 300),
        'lookup_ttl_seconds' => (int) env('ATS_CACHE_LOOKUP_TTL', 3600),
        'idempotency_ttl_seconds' => (int) env('ATS_IDEMPOTENCY_TTL', 86400),
    ],

    'documents' => [
        'disk' => env('ATS_DOCUMENTS_DISK', 'local'),
        'directory' => 'private/ats-documents',
        'max_kb' => 10240,
    ],

    'portals' => [
        'webhook_tolerance_seconds' => (int) env('PORTAL_WEBHOOK_TOLERANCE_SECONDS', 300),
        'replay_nonce_ttl_seconds' => 600,
    ],
];

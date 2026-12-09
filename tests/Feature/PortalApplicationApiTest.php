<?php

use App\Enums\PortalWebhookStatus;
use App\Events\ApplicationReceived;
use App\Models\Application;
use App\Models\JobRequisition;
use App\Models\PortalIntegration;
use App\Models\PortalWebhookLog;
use App\Models\Property;
use Illuminate\Support\Facades\Event;

function signPortalPayload(string $secret, int $timestamp, string $rawJson): string
{
    return hash_hmac('sha256', "{$timestamp}.{$rawJson}", $secret);
}

test('external portals can fetch open requisitions feed from api v1', function (): void {
    $property = Property::factory()->create(['name' => 'Crest & Mission', 'city' => 'Los Angeles', 'state' => 'CA']);
    JobRequisition::factory()->create([
        'property_id' => $property->id,
        'code' => 'REQ-2027-002',
        'title' => 'Property Manager',
        'status' => 'open',
        'publish_to_portals' => true,
    ]);

    $response = $this->getJson('/api/v1/portals/requisitions');

    $response->assertOk()
        ->assertJsonPath('count', 1)
        ->assertJsonPath('data.0.code', 'REQ-2027-002')
        ->assertJsonPath('data.0.property.name', 'Crest & Mission');
});

test('indeed portal webhook ingests application with valid hmac signature and broadcasts event', function (): void {
    Event::fake([ApplicationReceived::class]);

    $property = Property::factory()->create(['name' => 'Palm Terrace']);
    $requisition = JobRequisition::factory()->create([
        'property_id' => $property->id,
        'code' => 'REQ-2027-001',
        'title' => 'Leasing Agent',
    ]);

    $secret = 'super-secret-indeed-key-2027';
    PortalIntegration::factory()->create([
        'slug' => 'indeed',
        'name' => 'Indeed Apply',
        'driver' => 'indeed',
        'webhook_secret' => $secret,
        'is_active' => true,
    ]);

    $payload = [
        'id' => 'indeed-app-9001',
        'job' => [
            'jobId' => 'REQ-2027-001',
            'jobTitle' => 'Leasing Agent',
        ],
        'applicant' => [
            'fullName' => 'Claudia Sainz',
            'email' => 'claudia.sainz@example.com',
            'phoneNumber' => '(310) 555-0198',
            'address' => [
                'city' => 'Los Angeles',
                'state' => 'CA',
                'postalCode' => '90012',
            ],
            'skills' => ['Yardi Voyager', 'Property Management'],
        ],
        'questions' => [
            'salaryExpectations' => '$78,000/year',
            'legallyAuthorizedUs' => true,
            'requiresVisaSponsorship' => false,
        ],
    ];

    $rawJson = json_encode($payload, JSON_THROW_ON_ERROR);
    $timestamp = now()->timestamp;
    $signature = signPortalPayload($secret, $timestamp, $rawJson);

    $response = $this->call(
        'POST',
        '/api/v1/portals/indeed/applications',
        [],
        [],
        [],
        [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_PORTAL_TIMESTAMP' => (string) $timestamp,
            'HTTP_X_PORTAL_SIGNATURE' => $signature,
            'HTTP_X_PORTAL_WEBHOOK_ID' => 'wh-indeed-9001',
        ],
        $rawJson,
    );

    $response->assertStatus(202)
        ->assertJsonPath('status', 'accepted')
        ->assertJsonPath('portal', 'indeed');

    $application = Application::query()->with('candidate')->firstOrFail();
    expect($application->candidate->email)->toBe('claudia.sainz@example.com');
    expect($application->job_requisition_id)->toBe($requisition->id);
    expect($application->property_id)->toBe($property->id);
    expect($application->source_portal)->toBe('indeed');
    expect($application->external_application_id)->toBe('indeed-app-9001');

    $log = PortalWebhookLog::query()->firstOrFail();
    expect($log->status)->toBe(PortalWebhookStatus::Processed);
    expect($log->application_id)->toBe($application->id);

    Event::assertDispatched(ApplicationReceived::class);

    // Verify status tracking endpoint returns non-PII summary
    $statusResponse = $this->getJson("/api/v1/applications/{$application->ulid}/status");
    $statusResponse->assertOk()
        ->assertJsonPath('application_ulid', $application->ulid)
        ->assertJsonPath('stage', 'application')
        ->assertJsonPath('source_portal', 'indeed');
});

test('portal webhook rejects invalid signature and replay attacks', function (): void {
    $secret = 'linkedin-secret-key';
    PortalIntegration::factory()->create([
        'slug' => 'linkedin',
        'driver' => 'linkedin',
        'webhook_secret' => $secret,
        'is_active' => true,
    ]);

    $payload = [
        'applicationId' => 'li-app-500',
        'candidate' => [
            'givenName' => 'Sarah',
            'familyName' => 'Lazear',
            'emailAddress' => 'sarah.lazear@example.com',
        ],
        'jobPosting' => [
            'title' => 'Property Manager',
        ],
    ];

    $rawJson = json_encode($payload, JSON_THROW_ON_ERROR);
    $timestamp = now()->timestamp;

    // 1. Invalid signature -> 401
    $badResponse = $this->call(
        'POST',
        '/api/v1/portals/linkedin/applications',
        [],
        [],
        [],
        [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_PORTAL_TIMESTAMP' => (string) $timestamp,
            'HTTP_X_PORTAL_SIGNATURE' => 'invalid-signature',
            'HTTP_X_PORTAL_WEBHOOK_ID' => 'wh-li-bad',
        ],
        $rawJson,
    );
    $badResponse->assertUnauthorized();

    // 2. Valid signature -> 202
    $signature = signPortalPayload($secret, $timestamp, $rawJson);
    $headers = [
        'CONTENT_TYPE' => 'application/json',
        'HTTP_ACCEPT' => 'application/json',
        'HTTP_X_PORTAL_TIMESTAMP' => (string) $timestamp,
        'HTTP_X_PORTAL_SIGNATURE' => $signature,
        'HTTP_X_PORTAL_WEBHOOK_ID' => 'wh-li-replay-test',
    ];

    $firstResponse = $this->call('POST', '/api/v1/portals/linkedin/applications', [], [], [], $headers, $rawJson);
    $firstResponse->assertStatus(202);

    // 3. Replaying same webhook ID -> 409 Conflict
    $replayResponse = $this->call('POST', '/api/v1/portals/linkedin/applications', [], [], [], $headers, $rawJson);
    $replayResponse->assertConflict();
});

<?php

use App\Models\Application;
use App\Models\Candidate;
use App\Models\User;

test('staff can view the 6-page employment application pdf view and candidates are forbidden', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidateUser = User::factory()->create(['role' => 'candidate']);
    $candidate = Candidate::factory()->create([
        'first_name' => 'Lisett',
        'last_name' => 'Cruz',
        'email' => 'lisett@example.com',
        'city' => 'Long Beach',
        'state' => 'CA',
    ]);
    $png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    $application = Application::factory()->create([
        'candidate_id' => $candidate->id,
        'company_name' => 'Excel Property Management',
        'position_applied_for' => 'Leasing Agent',
        'salary_expectations' => '25.00/hour',
        'applicant_signature' => 'Lisett Cruz',
        'applicant_signature_data' => $png,
        'signed_at' => now(),
        'acknowledgment_accepted' => true,
        'california_waive_public_records' => true,
    ]);

    $this->actingAs($candidateUser)
        ->get("/applications/{$application->ulid}/pdf")
        ->assertForbidden();

    $this->actingAs($hr)
        ->get("/applications/{$application->ulid}/pdf")
        ->assertOk()
        ->assertSee('EMPLOYMENT APPLICATION')
        ->assertSee('Excel Property Management')
        ->assertSee('Leasing Agent')
        ->assertSee('$25.00/hour', false)
        ->assertSee('Lisett')
        ->assertSee('Cruz')
        ->assertSee('Page 1 of 6')
        ->assertSee('Page 6 of 6')
        ->assertSee('alt="Applicant Signature"', false)
        ->assertSee($png, false);
});

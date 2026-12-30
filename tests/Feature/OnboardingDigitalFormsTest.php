<?php

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\OnboardingFormSubmission;
use App\Models\PortalNotification;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

const SIGNATURE_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

function onboardingApplicationFor(User $candidate, array $attributes = []): Application
{
    return Application::factory()->for($candidate, 'user')->create([
        'stage' => ApplicationStage::Onboarding,
        'status' => ApplicationStatus::OfferAccepted,
        'offer_approved_by_candidate_at' => now(),
        'required_documents' => ['Personal Data Sheet', 'Driver & Vehicle Information', 'Meal and Rest Period Policy'],
        ...$attributes,
    ]);
}

/**
 * @return array<string, mixed>
 */
function completePersonalDataSheet(): array
{
    return [
        'full_name' => 'Lisett M Cruz',
        'ssn' => '123-45-6789',
        'birth_date' => '1990-04-12',
        'street_1' => '12 Ocean Blvd',
        'city' => 'Long Beach',
        'county' => 'Los Angeles',
        'state' => 'CA',
        'zip' => '90802',
        'home_email' => 'lisett@example.com',
        'primary_phone' => '562-555-0101',
        'local_taxes' => 'no',
        'gender' => 'female',
        'marital_status' => 'single',
        'hispanic_latino' => 'yes',
        'emergency_1_name' => 'Maria Cruz',
        'emergency_1_primary_phone' => '562-555-0199',
        'emergency_1_relationship' => 'Mother',
        'unexpected_field' => 'ignored',
    ];
}

test('candidate fills and e-signs the personal data sheet with sensitive data encrypted at rest', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate);

    $this->actingAs($candidate)
        ->get(route('portal.onboarding-forms.show', 'personal-data-sheet'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('onboarding-forms/show')
            ->where('access.can_edit_employee', true)
            ->where('form.variant', 'employee'));

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'personal-data-sheet'), [
            'intent' => 'submit',
            'data' => completePersonalDataSheet(),
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertRedirect(route('portal.dashboard', ['step' => 5]));

    $submission = OnboardingFormSubmission::query()->where('application_id', $application->id)->sole();
    expect($submission->status)->toBe(OnboardingFormSubmission::STATUS_SUBMITTED)
        ->and($submission->employee_data['ssn'])->toBe('123-45-6789')
        ->and($submission->employee_data)->not->toHaveKey('unexpected_field')
        ->and($submission->employee_signed_at)->not->toBeNull()
        ->and(DB::table('onboarding_form_submissions')->value('employee_data'))->not->toContain('123-45-6789')
        ->and(PortalNotification::query()->where('audience', 'admin')->where('title', 'like', 'Document Signed%')->exists())->toBeTrue();

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'personal-data-sheet'), [
            'intent' => 'submit',
            'data' => completePersonalDataSheet(),
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasErrors('form');
});

test('a draft can be saved partially but signing requires every employee field and a signature', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate);

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'personal-data-sheet'), [
            'intent' => 'draft',
            'data' => ['full_name' => 'Lisett Cruz'],
        ])
        ->assertSessionHasNoErrors();

    expect($application->onboardingFormSubmissions()->sole()->status)->toBe(OnboardingFormSubmission::STATUS_DRAFT);

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'personal-data-sheet'), [
            'intent' => 'submit',
            'data' => [...completePersonalDataSheet(), 'ssn' => '', 'hispanic_latino' => 'no'],
        ])
        ->assertSessionHasErrors(['data.ssn', 'data.race', 'signature_data']);
});

test('candidates can only open digital forms on their checklist after signing the offer', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    onboardingApplicationFor($candidate, ['required_documents' => ['Personal Data Sheet']]);

    $this->actingAs($candidate)
        ->get(route('portal.onboarding-forms.show', 'driver-vehicle-information'))
        ->assertNotFound();

    $unsigned = User::factory()->create(['role' => 'candidate']);
    onboardingApplicationFor($unsigned, ['offer_approved_by_candidate_at' => null]);

    $this->actingAs($unsigned)
        ->get(route('portal.onboarding-forms.show', 'personal-data-sheet'))
        ->assertForbidden();
});

test('hr must sign the company portion before approving the driver and vehicle form', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $application = onboardingApplicationFor(User::factory()->create(['role' => 'candidate']), [
        'required_documents' => ['Driver & Vehicle Information'],
    ]);
    OnboardingFormSubmission::factory()->driverVehicle()->employeeSigned()->for($application)->create();
    $statusUrl = route('ats.onboarding-forms.status', [$application->ulid, 'driver-vehicle-information']);

    $this->actingAs($hr)->patch($statusUrl, ['status' => 'verified'])->assertSessionHasErrors('status');

    $this->actingAs($hr)
        ->post(route('ats.onboarding-forms.employer-sign', [$application->ulid, 'driver-vehicle-information']), [
            'data' => ['print_name' => 'Hannah Reed', 'title' => 'HR Manager'],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($hr)->patch($statusUrl, ['status' => 'verified'])->assertSessionHasNoErrors();

    $submission = $application->onboardingFormSubmissions()->sole();
    expect($submission->status)->toBe(OnboardingFormSubmission::STATUS_VERIFIED)
        ->and($submission->employer_data['title'])->toBe('HR Manager')
        ->and($submission->employer_signed_by)->toBe($hr->id)
        ->and($submission->auditHash())->toHaveLength(64)
        ->and($application->refresh()->onboardingBlockers())->not->toContain('Verify Driver & Vehicle Information.');

    $this->actingAs($hr)
        ->get(route('ats.onboarding-forms.show', [$application->ulid, 'driver-vehicle-information']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('submission.audit.employer_name', 'Hannah Reed')
            ->where('submission.audit.sha256', $submission->auditHash()));
});

test('candidates cannot use the hr review endpoints', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate);

    $this->actingAs($candidate)
        ->patch(route('ats.onboarding-forms.status', [$application->ulid, 'personal-data-sheet']), ['status' => 'verified'])
        ->assertForbidden();
});

test('hr saves a position packet and contractor packets use independent contractor wording', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, ['position_applied_for' => 'Leasing Agent']);
    $url = route('ats.applications.required-documents', $application->ulid);

    $this->actingAs($hr)
        ->patch($url, ['required_documents' => ['Personal Data Sheet'], 'onboarding_packet' => 'not-a-packet'])
        ->assertSessionHasErrors('onboarding_packet');

    $this->actingAs($hr)
        ->patch($url, [
            'required_documents' => ['Independent Contractor Agreement', 'Meal and Rest Period Policy'],
            'onboarding_packet' => 'excel-leasing-ic-offsite',
        ])
        ->assertSessionHasNoErrors();

    expect($application->refresh()->onboarding_packet)->toBe('excel-leasing-ic-offsite');

    $this->actingAs($candidate)
        ->get(route('portal.onboarding-forms.show', 'meal-rest-period-policy'))
        ->assertInertia(fn (Assert $page) => $page->where('form.variant', 'contractor'));
});

test('the onboarding checklist suggests the packet for the applied position', function (string $position, string $company, ?string $expectedPacket): void {
    $application = onboardingApplicationFor(User::factory()->create(['role' => 'candidate']), [
        'position_applied_for' => $position,
        'company_name' => $company,
    ]);

    $this->actingAs(User::factory()->create(['role' => 'hr']))
        ->get(route('ats.onboarding.checklist', $application->ulid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('candidate.suggested_packet', $expectedPacket)
            ->has('packets', 17));
})->with([
    'assistant manager' => ['Assistant Manager', 'Excel Property Management', 'tpr-ee-onsite'],
    'excel manager' => ['Property Manager', 'Excel Property Management', 'excel-manager-ee-onsite'],
    'reliant maintenance' => ['Maintenance Technician', 'Reliant Maintenance Services', 'reliant-maintenance-ee-onsite'],
    'triumph leasing' => ['Leasing Agent', 'Triumph Residential', 'tpr-leasing-ic'],
    'corporate' => ['Compliance Specialist', 'Excel Property Management', 'excel-corp-ee'],
    'melrose manager' => ['Manager', 'Melrose Apartments', 'melrose-manager-ic-offsite'],
    'melrose maintenance' => ['Maintenance Technician', '4444 N. 7th Avenue LLC', 'melrose-maintenance-ic-offsite'],
    'unknown' => ['Chef', 'Excel Property Management', null],
]);

test('no onboarding documents are pre-checked or shown to the candidate until hr selects and sends them', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, ['required_documents' => null]);

    $this->actingAs($hr)
        ->get(route('ats.onboarding.checklist', $application->ulid))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('candidate.required_documents', [])
            ->where('candidate.activation_blockers', ['Select and send the required onboarding documents.']));

    $this->actingAs($candidate)
        ->get(route('portal.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('requiredDocuments', []));

    $this->actingAs($hr)
        ->patch(route('ats.applications.required-documents', $application->ulid), [
            'required_documents' => ['Personal Data Sheet'],
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($candidate)
        ->get(route('portal.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('requiredDocuments', ['Personal Data Sheet']));
});

test('melrose independent contractor agreement supports contractor signing, company counter-signing, and audit certificate', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, [
        'onboarding_packet' => 'melrose-manager-ic-offsite',
        'required_documents' => [
            'Melrose Independent Contractor Agreement',
            'Melrose Yearly Memorandum',
            'Melrose Property Operation Policy & Guidelines',
        ],
    ]);

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'melrose-ic-agreement'), [
            'intent' => 'submit',
            'data' => ['contractor_print_name' => 'Deepak Tiwari'],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertRedirect(route('portal.dashboard', ['step' => 5]));

    $this->actingAs($hr)
        ->post(route('ats.onboarding-forms.employer-sign', [$application->ulid, 'melrose-ic-agreement']), [
            'data' => [
                'contractor_name' => 'Deepak Tiwari',
                'hourly_rate' => '$28.00',
                'notice_name' => 'Deepak Tiwari',
                'notice_address' => '4444 N. 7th Ave, Phoenix, AZ 85013',
                'print_name' => 'MS. MAGGIE SATISH',
                'title' => 'HR Manager',
            ],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasNoErrors();

    $this->actingAs($hr)
        ->patch(route('ats.onboarding-forms.status', [$application->ulid, 'melrose-ic-agreement']), ['status' => 'verified'])
        ->assertSessionHasNoErrors();

    $submission = $application->onboardingFormSubmissions()->where('form_key', 'melrose-ic-agreement')->sole();
    expect($submission->status)->toBe(OnboardingFormSubmission::STATUS_VERIFIED)
        ->and($submission->employer_data['hourly_rate'])->toBe('$28.00')
        ->and($submission->auditHash())->toHaveLength(64);
});

test('employee signs first and the company portion unlocks only after employee signature', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, [
        'required_documents' => ['Melrose Independent Contractor Agreement'],
    ]);

    $this->actingAs($hr)
        ->get(route('ats.onboarding-forms.show', [$application->ulid, 'melrose-ic-agreement']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.can_edit_employer', false));

    $this->actingAs($hr)
        ->post(route('ats.onboarding-forms.employer-sign', [$application->ulid, 'melrose-ic-agreement']), [
            'data' => [
                'contractor_name' => 'Deepak Tiwari',
                'hourly_rate' => '$30.00',
                'notice_name' => 'Deepak Tiwari',
                'notice_address' => '4444 N. 7th Ave, Phoenix, AZ 85013',
                'print_name' => 'MS. MAGGIE SATISH',
                'title' => 'HR Manager',
            ],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasErrors('form');

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'melrose-ic-agreement'), [
            'intent' => 'submit',
            'data' => ['contractor_print_name' => 'Deepak Tiwari'],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertRedirect(route('portal.dashboard', ['step' => 5]));

    $this->actingAs($hr)
        ->get(route('ats.onboarding-forms.show', [$application->ulid, 'melrose-ic-agreement']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('access.can_edit_employer', true));

    $this->actingAs($hr)
        ->post(route('ats.onboarding-forms.employer-sign', [$application->ulid, 'melrose-ic-agreement']), [
            'data' => [
                'contractor_name' => 'Deepak Tiwari',
                'hourly_rate' => '$30.00',
                'notice_name' => 'Deepak Tiwari',
                'notice_address' => '4444 N. 7th Ave, Phoenix, AZ 85013',
                'print_name' => 'MS. MAGGIE SATISH',
                'title' => 'HR Manager',
            ],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasNoErrors();

    $submission = $application->onboardingFormSubmissions()->where('form_key', 'melrose-ic-agreement')->sole();
    expect($submission->status)->toBe(OnboardingFormSubmission::STATUS_SUBMITTED)
        ->and($submission->isEmployerSigned())->toBeTrue()
        ->and($submission->employer_data['hourly_rate'])->toBe('$30.00')
        ->and($submission->employee_signed_name)->toBe('Deepak Tiwari');
});

test('hr must include a comment when requesting changes or rejecting a digital form or uploaded document', function (): void {
    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, [
        'required_documents' => ['Meal and Rest Period Policy', 'Form W-9 (Taxpayer ID)'],
    ]);
    OnboardingFormSubmission::factory()->employeeSigned()->for($application)->create();
    $upload = $application->candidateDocuments()->create([
        'user_id' => $candidate->id,
        'document_type' => 'Form W-9 (Taxpayer ID)',
        'original_name' => 'w9.pdf',
        'disk' => 'local',
        'path' => 'private/w9.pdf',
        'status' => 'submitted',
    ]);

    $formStatusUrl = route('ats.onboarding-forms.status', [$application->ulid, 'meal-rest-period-policy']);
    $docStatusUrl = route('ats.documents.status', $upload->ulid);

    $this->actingAs($hr)->patch($formStatusUrl, ['status' => 'rejected'])->assertSessionHasErrors('note');
    $this->actingAs($hr)->patch($docStatusUrl, ['status' => 'rejected'])->assertSessionHasErrors('note');

    $this->actingAs($hr)
        ->patch($formStatusUrl, ['status' => 'rejected', 'note' => 'Please print your full legal name.'])
        ->assertSessionHasNoErrors();

    $this->actingAs($hr)
        ->patch($docStatusUrl, ['status' => 'rejected', 'note' => 'Scan is blurry, please re-upload.'])
        ->assertSessionHasNoErrors();

    expect($application->onboardingFormSubmissions()->sole()->review_note)->toBe('Please print your full legal name.')
        ->and($upload->refresh()->review_note)->toBe('Scan is blurry, please re-upload.');
});

test('candidate can fill and e-sign form w-9 with either ssn or ein encrypted at rest', function (): void {
    $candidate = User::factory()->create(['role' => 'candidate']);
    $application = onboardingApplicationFor($candidate, [
        'onboarding_packet' => 'melrose-manager-ic-offsite',
        'required_documents' => ['Form W-9 (Taxpayer ID)'],
    ]);

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'form-w9'), [
            'intent' => 'submit',
            'data' => [
                'name' => 'Deepak Tiwari',
                'tax_classification' => 'individual',
                'address' => '4444 N. 7th Ave',
                'city_state_zip' => 'Phoenix, AZ 85013',
            ],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertSessionHasErrors(['data.ssn', 'data.ein']);

    $this->actingAs($candidate)
        ->post(route('portal.onboarding-forms.save', 'form-w9'), [
            'intent' => 'submit',
            'data' => [
                'name' => 'Deepak Tiwari',
                'tax_classification' => 'individual',
                'address' => '4444 N. 7th Ave',
                'city_state_zip' => 'Phoenix, AZ 85013',
                'ssn' => '123-45-6789',
            ],
            'signature_data' => SIGNATURE_PNG,
        ])
        ->assertRedirect(route('portal.dashboard', ['step' => 5]));

    $submission = $application->onboardingFormSubmissions()->where('form_key', 'form-w9')->sole();
    expect($submission->status)->toBe(OnboardingFormSubmission::STATUS_SUBMITTED)
        ->and($submission->employee_data['ssn'])->toBe('123-45-6789')
        ->and(DB::table('onboarding_form_submissions')->where('id', $submission->id)->value('employee_data'))->not->toContain('123-45-6789')
        ->and($submission->auditHash())->toHaveLength(64);
});

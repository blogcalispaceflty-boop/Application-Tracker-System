<?php

use App\Enums\ApplicationStage;
use App\Mail\AssessmentInviteMail;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\User;
use Illuminate\Support\Facades\Mail;

test('approving an application sends the assessment invite link by email', function (): void {
    Mail::fake();

    $hr = User::factory()->create(['role' => 'hr']);
    $candidate = Candidate::factory()->create([
        'first_name' => 'Jordan',
        'last_name' => 'Lee',
        'email' => 'jordan.lee@example.com',
    ]);
    $application = Application::factory()->create([
        'candidate_id' => $candidate->id,
        'position_applied_for' => 'Leasing Agent',
        'stage' => ApplicationStage::Application,
    ]);

    completedHireInterviewFor($application);

    $this->actingAs($hr)
        ->post("/applications/{$application->ulid}/approve-invite")
        ->assertRedirect()
        ->assertSessionHas('invite_email_status', 'sent')
        ->assertSessionHas('invite_link');

    $application->refresh();
    $expectedUrl = route('portal.setup-password', ['token' => $application->portal_invite_token]);

    Mail::assertSent(AssessmentInviteMail::class, function (AssessmentInviteMail $mail) use ($expectedUrl): bool {
        return $mail->hasTo('jordan.lee@example.com')
            && $mail->inviteUrl === $expectedUrl
            && $mail->positionTitle === 'Leasing Agent'
            && str_contains($mail->render(), $expectedUrl);
    });
});

<?php

namespace App\Models;

use App\Mail\CandidateStepNotificationMail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * @property int $id
 * @property string $audience
 * @property int|null $user_id
 * @property int|null $application_id
 * @property string $type
 * @property string $title
 * @property string $message
 * @property string|null $action_url
 * @property Carbon|null $read_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'audience',
    'user_id',
    'application_id',
    'type',
    'title',
    'message',
    'action_url',
    'read_at',
])]
class PortalNotification extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'read_at' => 'datetime',
        ];
    }

    public static function notifyAdmin(
        string $title,
        string $message,
        string $type = 'info',
        ?string $actionUrl = null,
        ?int $applicationId = null,
    ): self {
        return self::query()->create([
            'audience' => 'admin',
            'application_id' => $applicationId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action_url' => $actionUrl,
        ]);
    }

    /**
     * @param  array<string, string>  $emailDetails
     */
    public static function notifyCandidate(
        Application $application,
        string $title,
        string $message,
        string $type = 'info',
        ?string $actionUrl = '/portal',
        bool $sendEmail = true,
        ?string $actionLabel = null,
        array $emailDetails = [],
    ): self {
        $notification = self::query()->create([
            'audience' => 'candidate',
            'user_id' => $application->user_id,
            'application_id' => $application->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action_url' => $actionUrl,
        ]);

        if ($sendEmail && AppSetting::emailNotificationsEnabled()) {
            DB::afterCommit(static function () use ($application, $title, $message, $actionUrl, $actionLabel, $emailDetails): void {
                $application->loadMissing(['candidate', 'user']);

                $recipientEmail = trim((string) ($application->candidate?->email ?: $application->user?->email ?: ''));
                if ($recipientEmail === '') {
                    return;
                }

                $candidateName = $application->candidate !== null
                    ? $application->candidate->fullName()
                    : ($application->user?->name ?: 'Candidate');
                $positionTitle = (string) ($application->position_applied_for ?: 'Your Application');
                $companyName = (string) ($application->company_name ?: config('ats.company_name', config('app.name')));
                $stepLabel = $application->stage->label();

                $rawUrl = $actionUrl ?: '/portal';
                $absoluteUrl = str_starts_with($rawUrl, 'http://') || str_starts_with($rawUrl, 'https://')
                    ? $rawUrl
                    : url($rawUrl);

                $details = array_filter(array_merge([
                    'Position' => $positionTitle,
                    'Current Stage' => $stepLabel,
                ], $emailDetails), static fn (mixed $value): bool => is_string($value) && trim($value) !== '');

                try {
                    Mail::to($recipientEmail)->send(new CandidateStepNotificationMail(
                        candidateName: $candidateName,
                        positionTitle: $positionTitle,
                        companyName: $companyName,
                        stepLabel: $stepLabel,
                        headline: $title,
                        body: $message,
                        actionUrl: $absoluteUrl,
                        actionLabel: $actionLabel ?: 'Open Candidate Portal',
                        details: $details,
                    ));
                } catch (Throwable $exception) {
                    Log::error('Failed to send candidate step notification email.', [
                        'application_id' => $application->id,
                        'email' => $recipientEmail,
                        'title' => $title,
                        'error' => $exception->getMessage(),
                    ]);
                }
            });
        }

        return $notification;
    }
}

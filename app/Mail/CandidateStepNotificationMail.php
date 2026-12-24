<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CandidateStepNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  array<string, string>  $details
     */
    public function __construct(
        public readonly string $candidateName,
        public readonly string $positionTitle,
        public readonly string $companyName,
        public readonly string $stepLabel,
        public readonly string $headline,
        public readonly string $body,
        public readonly string $actionUrl,
        public readonly string $actionLabel = 'Open Candidate Portal',
        public readonly array $details = [],
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "{$this->headline} — {$this->positionTitle}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.candidate-step-notification',
        );
    }

    /**
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}

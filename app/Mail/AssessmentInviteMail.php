<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AssessmentInviteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $candidateName,
        public readonly string $positionTitle,
        public readonly string $companyName,
        public readonly string $inviteUrl,
        public readonly string $expiresAtFormatted,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Skills Assessment Invitation — {$this->positionTitle}",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.assessment-invite',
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

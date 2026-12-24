<x-mail::message>
# Hello {{ $candidateName }},

Congratulations! Your application for **{{ $positionTitle }}** at **{{ $companyName }}** has been approved to move forward to the **Skills Assessment** stage.

Please use the button below to set up your Candidate Portal password and complete your assessment.

<x-mail::button :url="$inviteUrl" color="primary">
Open Assessment Portal
</x-mail::button>

<x-mail::panel>
**Position:** {{ $positionTitle }}<br>
**Link Expires:** {{ $expiresAtFormatted }}
</x-mail::panel>

If the button above does not work, copy and paste this link into your browser:

{{ $inviteUrl }}

Best regards,<br>
**{{ $companyName }} Hiring Team**
</x-mail::message>

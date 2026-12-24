<x-mail::message>
# Hello {{ $candidateName }},

**{{ $headline }}**

{{ $body }}

@if($details !== [])
<x-mail::panel>
@foreach($details as $label => $value)
**{{ $label }}:** {{ $value }}@if(! $loop->last)<br>@endif
@endforeach
</x-mail::panel>
@endif

<x-mail::button :url="$actionUrl" color="primary">
{{ $actionLabel }}
</x-mail::button>

If the button above does not work, copy and paste this link into your browser:

{{ $actionUrl }}

Best regards,<br>
**{{ $companyName }} Hiring Team**
</x-mail::message>

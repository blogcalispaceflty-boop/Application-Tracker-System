<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Employment Offer Letter — {{ $offer->candidate_name }}</title>
    <style>
        @page { size: letter; margin: 0.65in; }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            padding: 32px 20px 64px;
            background: #f1f5f9;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0f172a;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }
        .toolbar {
            max-width: 820px;
            margin: 0 auto 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            background: #0b1220;
            color: #ffffff;
            padding: 12px 18px;
            border-radius: 14px;
            box-shadow: 0 10px 25px rgba(15, 23, 42, 0.18);
        }
        .toolbar-title { font-size: 13px; font-weight: 700; }
        .toolbar-sub { font-size: 11px; color: #cbd5e1; margin-top: 2px; }
        .toolbar-actions { display: flex; gap: 8px; }
        .btn {
            border: 0;
            border-radius: 10px;
            padding: 9px 16px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .btn-primary { background: #2563eb; color: #ffffff; }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary { background: rgba(255, 255, 255, 0.14); color: #ffffff; }
        .sheet {
            max-width: 820px;
            margin: 0 auto;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            padding: 48px 54px;
            box-shadow: 0 16px 40px -12px rgba(15, 23, 42, 0.12);
        }
        .letterhead {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 24px;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 20px;
            margin-bottom: 28px;
        }
        .logo {
            max-height: 58px;
            max-width: 190px;
            object-fit: contain;
            margin-bottom: 8px;
            display: block;
        }
        .company-name { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; margin: 0; }
        .company-address { font-size: 12px; color: #64748b; margin-top: 4px; }
        .doc-meta { text-align: right; font-size: 12px; color: #475569; }
        .doc-badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            margin-bottom: 6px;
        }
        .badge-signed { background: #dcfce7; color: #166534; }
        .badge-sent { background: #fef3c7; color: #92400e; }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
            margin: 22px 0 26px;
            padding: 16px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
        }
        .summary-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
        .summary-value { font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 3px; }
        .letter-body {
            font-size: 13.5px;
            line-height: 1.75;
            color: #1e293b;
            white-space: pre-wrap;
        }
        .benefits-box {
            margin-top: 22px;
            padding: 14px 16px;
            border-left: 3px solid #2563eb;
            background: #f8fafc;
            border-radius: 0 10px 10px 0;
            font-size: 12.5px;
            line-height: 1.6;
        }
        .signatures {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 32px;
            margin-top: 40px;
            padding-top: 24px;
            border-top: 1px solid #e2e8f0;
        }
        .sig-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 12px; }
        .sig-box {
            min-height: 76px;
            display: flex;
            align-items: flex-end;
            border-bottom: 1.5px solid #0f172a;
            padding-bottom: 8px;
            margin-bottom: 8px;
        }
        .sig-img { max-height: 64px; max-width: 240px; object-fit: contain; }
        .sig-typed {
            font-family: "Brush Script MT", "Segoe Script", Georgia, cursive;
            font-size: 28px;
            color: #0f172a;
            line-height: 1.1;
        }
        .sig-meta { font-size: 12px; color: #334155; }
        .sig-meta strong { color: #0f172a; }
        .certificate {
            margin-top: 28px;
            padding: 12px 14px;
            border-radius: 10px;
            background: #f0fdf4;
            border: 1px solid #bbf7d0;
            font-size: 11px;
            color: #166534;
            line-height: 1.5;
        }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; word-break: break-all; }
        @media print {
            body { background: #ffffff; padding: 0; }
            .toolbar { display: none !important; }
            .sheet { border: 0; border-radius: 0; box-shadow: none; padding: 0; max-width: none; }
        }
    </style>
</head>
<body>
    <div class="toolbar">
        <div>
            <div class="toolbar-title">Official Employment Offer Letter — {{ $offer->candidate_name }}</div>
            <div class="toolbar-sub">Use your browser&apos;s &ldquo;Save as PDF&rdquo; destination to download the official PDF copy.</div>
        </div>
        <div class="toolbar-actions">
            @if($attachmentUrl)
                <a href="{{ $attachmentUrl }}" target="_blank" class="btn btn-secondary">View Attached PDF</a>
            @endif
            <button type="button" onclick="window.print()" class="btn btn-primary">Print / Save as PDF</button>
        </div>
    </div>

    <article class="sheet">
        <header class="letterhead">
            <div>
                @if($logoDataUri)
                    <img src="{{ $logoDataUri }}" alt="{{ $offer->company_name }}" class="logo">
                @endif
                <h1 class="company-name">{{ $offer->company_name }}</h1>
                @if($offer->company_address)
                    <div class="company-address">{{ $offer->company_address }}</div>
                @endif
            </div>
            <div class="doc-meta">
                <div class="doc-badge {{ $offer->status === 'signed' ? 'badge-signed' : 'badge-sent' }}">
                    {{ $offer->status === 'signed' ? 'Digitally Signed' : 'Pending Signature' }}
                </div>
                <div><strong>Offer Date:</strong> {{ ($offer->sent_at ?? $offer->created_at)?->format('F j, Y') }}</div>
                @if($offer->expiration_date)
                    <div><strong>Valid Until:</strong> {{ $offer->expiration_date->format('F j, Y') }}</div>
                @endif
                <div><strong>Ref ID:</strong> <span class="mono">{{ $offer->ulid }}</span></div>
            </div>
        </header>

        <p style="font-size: 13.5px; margin: 0 0 10px;">
            <strong>Prepared For:</strong> {{ $offer->candidate_name }}
        </p>

        <section class="summary-grid">
            <div>
                <div class="summary-label">Position Title</div>
                <div class="summary-value">{{ $offer->position_title }}</div>
            </div>
            <div>
                <div class="summary-label">Compensation &amp; Pay</div>
                <div class="summary-value">{{ $offer->compensation }} ({{ $offer->pay_frequency }})</div>
            </div>
            <div>
                <div class="summary-label">Employment Type</div>
                <div class="summary-value">{{ $offer->employment_type }}</div>
            </div>
            <div>
                <div class="summary-label">Work Location</div>
                <div class="summary-value">{{ $offer->property_name ?: 'Assigned Property' }}</div>
            </div>
            <div>
                <div class="summary-label">Start Date</div>
                <div class="summary-value">{{ $offer->start_date?->format('F j, Y') ?? 'To Be Confirmed' }}</div>
            </div>
            <div>
                <div class="summary-label">Reporting To</div>
                <div class="summary-value">{{ $offer->reporting_to ?: 'Hiring Manager' }}</div>
            </div>
        </section>

        <div class="letter-body">{{ $offer->letter_body }}</div>

        @if($offer->benefits_summary)
            <div class="benefits-box">
                <strong>Benefits &amp; Additional Terms:</strong><br>
                {{ $offer->benefits_summary }}
            </div>
        @endif

        <section class="signatures">
            <div>
                <div class="sig-title">Employer Representative</div>
                <div class="sig-box">
                    @if($offer->hr_signature_data)
                        <img src="{{ $offer->hr_signature_data }}" alt="Employer Signature" class="sig-img">
                    @else
                        <span class="sig-typed">{{ $offer->hr_signer_name ?: 'Human Resources' }}</span>
                    @endif
                </div>
                <div class="sig-meta">
                    <strong>{{ $offer->hr_signer_name ?: 'Human Resources' }}</strong><br>
                    {{ $offer->hr_signer_title ?: 'Human Resources Department' }}<br>
                    {{ $offer->company_name }}
                </div>
            </div>

            <div>
                <div class="sig-title">Employee Digital Acceptance</div>
                <div class="sig-box">
                    @if($offer->status === 'signed')
                        @if($offer->signature_type === 'drawn' && $offer->signature_data)
                            <img src="{{ $offer->signature_data }}" alt="Employee Signature" class="sig-img">
                        @else
                            <span class="sig-typed">{{ $offer->signature_name }}</span>
                        @endif
                    @else
                        <span style="font-size: 12px; color: #94a3b8; font-style: italic;">Awaiting employee digital signature</span>
                    @endif
                </div>
                <div class="sig-meta">
                    <strong>{{ $offer->signature_name ?: $offer->candidate_name }}</strong><br>
                    @if($offer->signed_at)
                        Signed on {{ $offer->signed_at->format('F j, Y \a\t g:i A') }}
                    @else
                        Pending Signature
                    @endif
                </div>
            </div>
        </section>

        @if($offer->status === 'signed' && $offer->signature_hash)
            <div class="certificate">
                <strong>Digital Signature Audit Certificate:</strong>
                This employment offer was electronically accepted and signed by <strong>{{ $offer->signature_name }}</strong>
                on <strong>{{ $offer->signed_at?->format('Y-m-d H:i:s T') }}</strong>
                from IP <span class="mono">{{ $offer->signature_ip ?? 'recorded' }}</span>.<br>
                Verification SHA-256: <span class="mono">{{ $offer->signature_hash }}</span>
            </div>
        @endif
    </article>
</body>
</html>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    @php
        $candidate = $application->candidate;
        $fullName = $candidate !== null ? $candidate->fullName() : 'Applicant';
        $sigFontDiskPath = public_path('fonts/GreatVibes-Regular.ttf');
        $hasSigFont = is_file($sigFontDiskPath);
    @endphp
    <title>Employment Application - {{ $fullName }}</title>
    <style>
        @if($hasSigFont)
        @font-face {
            font-family: 'Great Vibes';
            font-style: normal;
            font-weight: 400;
            src: url("{{ asset('fonts/GreatVibes-Regular.ttf') }}") format('truetype');
        }
        @endif

        @page {
            size: letter portrait;
            margin: 26pt 36pt 24pt 36pt;
        }
        * {
            box-sizing: border-box;
        }
        body {
            font-family: Helvetica, Arial, sans-serif;
            font-size: 9.2pt;
            color: #1e293b;
            line-height: 1.42;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
        }

        /* Screen preview: centered US Letter pages on slate desk + floating print bar */
        .toolbar {
            display: none;
        }
        @media screen {
            body {
                background-color: #e2e8f0;
                padding: 20px 16px 56px;
            }
            .toolbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                position: sticky;
                top: 12px;
                z-index: 50;
                max-width: 612pt;
                margin: 0 auto 18px;
                background: #0b2545;
                color: #ffffff;
                padding: 11px 16px;
                border-radius: 12px;
                box-shadow: 0 10px 25px rgba(15, 23, 42, 0.22);
                border: 1px solid rgba(96, 165, 250, 0.35);
            }
            .toolbar-title {
                font-size: 13px;
                font-weight: 700;
                letter-spacing: 0.2px;
            }
            .toolbar-sub {
                font-size: 11px;
                color: #bfdbfe;
                margin-top: 2px;
            }
            .toolbar-actions {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-shrink: 0;
            }
            .btn {
                border: 0;
                border-radius: 8px;
                padding: 8px 14px;
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }
            .btn-primary {
                background: #2563eb;
                color: #ffffff;
            }
            .btn-primary:hover {
                background: #1d4ed8;
            }
            .btn-ghost {
                background: rgba(255, 255, 255, 0.14);
                color: #ffffff;
            }
            .btn-ghost:hover {
                background: rgba(255, 255, 255, 0.22);
            }
            .pdf-sheet {
                width: 612pt;
                min-height: 792pt;
                margin: 0 auto 20px;
                padding: 26pt 36pt 24pt 36pt;
                background: #ffffff;
                box-shadow: 0 8px 28px rgba(15, 23, 42, 0.14);
                border: 1px solid #cbd5e1;
            }
        }

        /* Exact 6-page US Letter canvas (612pt x 792pt minus 50pt vertical margins = 742pt) */
        .pdf-page {
            position: relative;
            width: 100%;
            height: 736pt;
        }
        .page-break {
            page-break-before: always;
            break-before: page;
        }
        @media print {
            body {
                background: #ffffff !important;
                padding: 0 !important;
            }
            .toolbar {
                display: none !important;
            }
            .pdf-sheet {
                width: 100%;
                min-height: 0;
                margin: 0;
                padding: 0;
                background: #ffffff;
                box-shadow: none;
                border: 0;
            }
        }

        /* Real-world executive footer pinned flush to the true bottom of every Letter page */
        .page-footer {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            border-top: 0.8pt solid #cbd5e1;
            padding-top: 5pt;
        }
        .page-footer-table {
            width: 100%;
            border-collapse: collapse;
        }
        .page-footer-left {
            font-size: 7.6pt;
            color: #64748b;
            letter-spacing: 0.2pt;
        }
        .page-footer-right {
            text-align: right;
            font-size: 8.2pt;
            font-weight: bold;
            color: #0b2545;
        }

        /* Executive Page 1 Header Banner */
        .hero-banner {
            background-color: #0b2545;
            color: #ffffff;
            padding: 13pt 16pt 11pt 16pt;
            border-bottom: 3pt solid #2563eb;
            margin-bottom: 8pt;
        }
        .hero-table {
            width: 100%;
            border-collapse: collapse;
        }
        .hero-title {
            font-size: 15.5pt;
            font-weight: bold;
            letter-spacing: 1.4pt;
            color: #ffffff;
            text-transform: uppercase;
            margin: 0;
            line-height: 1.15;
        }
        .hero-sub {
            font-size: 8.2pt;
            color: #bfdbfe;
            letter-spacing: 0.5pt;
            margin-top: 3pt;
        }
        .hero-meta {
            text-align: right;
            vertical-align: middle;
        }
        .hero-pill {
            display: inline-block;
            border: 1pt solid #60a5fa;
            background-color: #133863;
            color: #ffffff;
            font-size: 7.8pt;
            font-weight: bold;
            letter-spacing: 0.7pt;
            text-transform: uppercase;
            padding: 4pt 9pt;
        }
        .hero-date {
            font-size: 7.4pt;
            color: #cbd5e1;
            margin-top: 4pt;
        }

        .print-notice {
            text-align: center;
            font-size: 8.4pt;
            font-weight: bold;
            letter-spacing: 0.8pt;
            color: #334155;
            background-color: #f1f5f9;
            border: 0.6pt solid #cbd5e1;
            padding: 4pt 8pt;
            margin-bottom: 10pt;
        }

        /* Subtle EEO Notice Callout */
        .eeo-box {
            background-color: #f8fafc;
            border: 0.7pt solid #e2e8f0;
            border-left: 3pt solid #0b2545;
            padding: 8pt 11pt;
            margin-bottom: 13pt;
            font-size: 8.3pt;
            line-height: 1.44;
            color: #334155;
        }

        /* Executive Section Heading Bars */
        .section-bar {
            background-color: #f1f5f9;
            border-left: 4pt solid #0b2545;
            border-bottom: 1.2pt solid #0b2545;
            padding: 5pt 9pt;
            margin: 12pt 0 9pt 0;
        }
        .section-bar-top {
            margin-top: 0;
        }
        .section-title {
            font-size: 10.2pt;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.7pt;
            color: #0b2545;
            margin: 0;
        }
        .section-sub {
            font-size: 8pt;
            font-weight: normal;
            color: #475569;
            text-transform: none;
            letter-spacing: 0;
        }

        /* Candidate-entered data strictly in royal blue ink */
        .ans {
            color: #1d4ed8;
            font-weight: bold;
        }

        /* Form fill lines */
        table.line-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 9pt;
        }
        table.line-table td {
            padding: 0;
            vertical-align: bottom;
        }
        .lbl {
            width: 1%;
            white-space: nowrap;
            font-weight: bold;
            font-size: 8.9pt;
            color: #0f172a;
            padding-right: 5pt !important;
            padding-bottom: 1pt !important;
        }
        .lbl-reg {
            width: 1%;
            white-space: nowrap;
            font-weight: normal;
            font-size: 8.9pt;
            color: #1e293b;
            padding-right: 5pt !important;
            padding-bottom: 1pt !important;
        }
        .lbl-gap {
            width: 1%;
            white-space: nowrap;
            font-weight: bold;
            font-size: 8.9pt;
            color: #0f172a;
            padding-left: 10pt !important;
            padding-right: 5pt !important;
            padding-bottom: 1pt !important;
        }
        .lbl-reg-gap {
            width: 1%;
            white-space: nowrap;
            font-weight: normal;
            font-size: 8.9pt;
            color: #1e293b;
            padding-left: 10pt !important;
            padding-right: 5pt !important;
            padding-bottom: 1pt !important;
        }
        .fill {
            border-bottom: 0.9pt solid #475569;
            color: #1d4ed8;
            font-weight: bold;
            font-size: 9.4pt;
            padding: 0 5pt 2pt 5pt !important;
            height: 15pt;
            line-height: 1.15;
        }
        .sub-caption {
            font-size: 7.6pt;
            font-weight: bold;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.4pt;
            padding-top: 2pt !important;
        }

        /* Sharp aligned Checkboxes */
        .yn-inline {
            white-space: nowrap;
        }
        .cb-box {
            display: inline-block;
            width: 13pt;
            height: 13pt;
            border: 1.3pt solid #475569;
            border-radius: 2pt;
            background-color: #ffffff;
            text-align: center;
            line-height: 11.5pt;
            font-family: 'DejaVu Sans', 'Segoe UI Symbol', 'Arial Unicode MS', sans-serif;
            font-size: 10.5pt;
            font-weight: bold;
            color: #1d4ed8;
            vertical-align: middle;
            margin-right: 3pt;
        }
        .cb-box-checked {
            border: 1.4pt solid #1d4ed8;
            background-color: #eff6ff;
        }
        .cb-label {
            font-size: 9pt;
            font-weight: bold;
            color: #1e293b;
            vertical-align: middle;
        }
        .cb-label-checked {
            color: #1d4ed8;
        }
        .edu-check-cell {
            text-align: center;
            vertical-align: middle !important;
            font-family: 'DejaVu Sans', 'Segoe UI Symbol', 'Arial Unicode MS', sans-serif;
            font-size: 13pt;
            font-weight: bold;
            color: #1d4ed8;
        }

        /* Ruled writing lines */
        .ruled-line {
            width: 100%;
            border-bottom: 0.9pt solid #475569;
            min-height: 18pt;
            padding: 2pt 5pt 2pt 5pt;
            color: #1d4ed8;
            font-weight: bold;
            font-size: 9.2pt;
            margin-bottom: 3pt;
        }

        .q-row {
            margin-bottom: 9pt;
            font-size: 9pt;
            color: #1e293b;
        }
        .q-row-sm {
            margin-bottom: 5pt;
            font-size: 8.8pt;
            color: #1e293b;
        }

        .note-callout {
            background-color: #f8fafc;
            border: 0.6pt solid #e2e8f0;
            border-left: 2.5pt solid #64748b;
            padding: 6.5pt 9pt;
            font-size: 8.1pt;
            color: #334155;
            line-height: 1.4;
            margin: 8pt 0 10pt 0;
        }
        .note-p {
            font-size: 8.4pt;
            color: #334155;
            line-height: 1.42;
            margin: 4pt 0 8pt 0;
        }

        /* Executive Data Tables (Education & References) */
        table.form-grid {
            width: 100%;
            border-collapse: collapse;
            margin: 6pt 0 10pt 0;
        }
        table.form-grid th {
            background-color: #0b2545;
            color: #ffffff;
            border: 0.7pt solid #0b2545;
            padding: 5pt 4pt;
            font-size: 7.7pt;
            font-weight: bold;
            text-align: center;
            vertical-align: middle;
            line-height: 1.25;
        }
        table.form-grid th.sub-th {
            background-color: #1e3a5f;
            font-size: 7.4pt;
            padding: 3pt 3pt;
        }
        table.form-grid td {
            border: 0.7pt solid #94a3b8;
            padding: 5pt 5pt;
            font-size: 8.3pt;
            vertical-align: top;
            background-color: #ffffff;
        }
        table.form-grid tr.alt-row td {
            background-color: #f8fafc;
        }
        table.edu-grid td {
            height: 28pt;
            padding: 3.5pt 4.5pt;
        }
        table.ref-grid td {
            height: 25pt;
            vertical-align: middle;
        }
        .edu-level-title {
            font-weight: bold;
            color: #0f172a;
            font-size: 8.1pt;
            display: block;
            margin-bottom: 2pt;
        }
        .edu-val {
            color: #1d4ed8;
            font-weight: bold;
            font-size: 8.5pt;
        }

        /* Employer Cards (Pages 3 & 4) */
        .emp-card {
            border: 0.8pt solid #cbd5e1;
            border-top: 2.2pt solid #0b2545;
            background-color: #ffffff;
            padding: 5.5pt 9pt 5pt 9pt;
            margin-bottom: 7pt;
        }
        .emp-card-hdr {
            font-size: 7.4pt;
            font-weight: bold;
            letter-spacing: 0.6pt;
            text-transform: uppercase;
            color: #1d4ed8;
            margin-bottom: 4pt;
            border-bottom: 0.5pt solid #e2e8f0;
            padding-bottom: 2pt;
        }
        .emp-line {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 3.5pt;
        }
        .emp-line td {
            padding: 0;
            vertical-align: bottom;
            font-size: 8.5pt;
        }
        .emp-line .fill {
            height: 13.5pt;
            font-size: 9pt;
            padding: 0 4pt 1.5pt 4pt !important;
        }

        /* Handwritten Blue Ink / Drawn Canvas Signature Block */
        .sig-card {
            background-color: #f8fafc;
            border: 0.8pt solid #cbd5e1;
            border-left: 3.5pt solid #1d4ed8;
            padding: 12pt 14pt 11pt 14pt;
            margin-top: 14pt;
        }
        .sig-line-wrap {
            border-bottom: 1.1pt solid #334155;
            height: 36pt;
            vertical-align: bottom;
            padding: 0 6pt 2pt 6pt !important;
        }
        .sig-x {
            font-family: Helvetica, Arial, sans-serif;
            font-size: 11pt;
            font-weight: bold;
            color: #94a3b8;
            margin-right: 8pt;
            vertical-align: 4pt;
        }
        .sig-img {
            max-height: 32pt;
            max-width: 240pt;
            object-fit: contain;
            vertical-align: bottom;
        }
        .sig-handwriting {
            font-family: 'Great Vibes', 'Brush Script MT', 'Segoe Script', 'Snell Roundhand', cursive;
            font-style: normal;
            font-weight: 400;
            font-size: 26pt;
            line-height: 0.9;
            color: #1e3a8a;
        }
        .sig-caption {
            font-size: 7.3pt;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 0.5pt;
            padding-top: 3pt !important;
        }

        /* Page 6 Acknowledgment styling */
        .ack-banner {
            text-align: center;
            background-color: #0b2545;
            color: #ffffff;
            padding: 9pt 12pt;
            border-bottom: 2.5pt solid #2563eb;
            margin-bottom: 14pt;
        }
        .ack-banner-title {
            font-size: 12.5pt;
            font-weight: bold;
            letter-spacing: 1.2pt;
            text-transform: uppercase;
            margin: 0;
        }
        .ack-p {
            font-size: 8.7pt;
            line-height: 1.46;
            margin: 0 0 8.5pt 0;
            text-align: left;
            color: #1e293b;
        }
        .ack-caps {
            font-size: 8.1pt;
            line-height: 1.44;
            margin: 0 0 8.5pt 0;
            text-align: left;
            color: #0f172a;
            background-color: #f8fafc;
            border: 0.6pt solid #e2e8f0;
            padding: 6.5pt 9pt;
        }
        .ca-box {
            background-color: #eff6ff;
            border: 0.8pt solid #bfdbfe;
            border-left: 3pt solid #1d4ed8;
            padding: 8pt 10pt;
            margin: 12pt 0 14pt 0;
            font-size: 8.5pt;
            line-height: 1.45;
            color: #1e293b;
        }
    </style>
</head>
<body>
    @php
        $cb = static function (bool $checked): string {
            $cls = $checked ? 'cb-box cb-box-checked' : 'cb-box';
            $mark = $checked ? '&#10004;' : '&nbsp;';
            return '<span class="' . $cls . '">' . $mark . '</span>';
        };

        $yn = static function (mixed $val) use ($cb): string {
            $yesChecked = $val === true || $val === 1 || $val === '1' || strcasecmp((string) $val, 'Yes') === 0;
            $noChecked = $val === false || $val === 0 || $val === '0' || strcasecmp((string) $val, 'No') === 0;
            $yesCls = $yesChecked ? 'cb-label cb-label-checked' : 'cb-label';
            $noCls = $noChecked ? 'cb-label cb-label-checked' : 'cb-label';

            return '<span class="yn-inline">'
                . $cb($yesChecked) . '<span class="' . $yesCls . '">Yes</span>'
                . '&nbsp;&nbsp;&nbsp;&nbsp;'
                . $cb($noChecked) . '<span class="' . $noCls . '">No</span>'
                . '</span>';
        };

        $f = static function (mixed $val): string {
            $clean = trim((string) ($val ?? ''));
            return $clean !== '' ? e($clean) : '&nbsp;';
        };

        $splitLines = static function (mixed $text, int $totalLines, int $charsPerLine = 88): array {
            $clean = trim((string) ($text ?? ''));
            $out = [];
            if ($clean !== '') {
                $wrapped = explode("\n", wordwrap(str_replace(["\r\n", "\r"], "\n", $clean), $charsPerLine, "\n", true));
                foreach ($wrapped as $idx => $line) {
                    if ($idx < $totalLines - 1) {
                        $out[] = $line;
                    } else {
                        $out[$totalLines - 1] = isset($out[$totalLines - 1])
                            ? $out[$totalLines - 1] . ' ' . $line
                            : $line;
                    }
                }
            }
            while (count($out) < $totalLines) {
                $out[] = '';
            }
            return $out;
        };

        $defaultLevels = [
            'High School',
            'College or University',
            'Technical/GED',
            'Licenses / Certification / Other Skills / Training',
        ];
        $rawEdu = $application->educations->values();
        $educationRows = [];
        foreach ($defaultLevels as $i => $lvl) {
            $row = $rawEdu->get($i);
            $educationRows[] = [
                'level' => $row !== null && trim((string) $row->level) !== '' ? ucwords(str_replace('_', ' ', (string) $row->level)) : $lvl,
                'institution' => trim((string) ($row->institution_name_location ?? '')),
                'graduated' => $row?->graduated === null ? null : (bool) $row->graduated,
                'credits_earned' => trim((string) ($row->credits_earned ?? '')),
                'degree_type' => trim((string) ($row->degree_type ?? '')),
                'major' => trim((string) ($row->major ?? '')),
                'minor' => trim((string) ($row->minor ?? '')),
                'gpa' => trim((string) ($row->gpa ?? '')),
            ];
        }

        $rawEmp = $application->employments->sortBy('sort_order')->values();
        $employers = [];
        for ($i = 0; $i < max(4, $rawEmp->count()); $i++) {
            $emp = $rawEmp->get($i);
            $employers[] = [
                'company_name' => trim((string) ($emp->company_name ?? '')),
                'telephone' => trim((string) ($emp->telephone ?? '')),
                'address' => trim((string) ($emp->address ?? '')),
                'supervisor_name' => trim((string) ($emp->supervisor_name ?? '')),
                'may_contact' => $emp?->may_contact,
                'date_from' => trim((string) ($emp->employed_from ?? '')),
                'date_to' => trim((string) ($emp->employed_to ?? '')),
                'last_job_title' => trim((string) ($emp->last_job_title ?? '')),
                'key_accomplishments' => trim((string) ($emp->key_accomplishments ?? '')),
                'reason_for_leaving' => trim((string) ($emp->reason_for_leaving ?? '')),
            ];
        }
        $page3Employers = array_slice($employers, 0, 2);
        $page4Employers = array_slice($employers, 2, 2);
        $extraEmployers = array_values(array_filter(array_slice($employers, 4), static function (array $e): bool {
            return trim(implode('', array_filter($e, static fn ($v) => is_string($v)))) !== '';
        }));

        $rawRef = $application->references->values();
        $references = [];
        for ($i = 0; $i < max(3, $rawRef->count()); $i++) {
            $ref = $rawRef->get($i);
            $references[] = [
                'name' => trim((string) ($ref->name ?? '')),
                'address' => trim((string) ($ref->address ?? '')),
                'phone' => trim((string) ($ref->phone ?? '')),
                'relationship' => trim((string) ($ref->relationship ?? '')),
            ];
        }

        $companyDisplay = $application->company_name ?: config('ats.company_name', config('app.name'));
        $submittedDateDisplay = $application->signed_at?->format('Y-m-d')
            ?? $application->created_at?->format('Y-m-d')
            ?? '';
        $signatureData = is_string($application->applicant_signature_data) && str_starts_with($application->applicant_signature_data, 'data:image/')
            ? $application->applicant_signature_data
            : null;
        $signatureName = trim((string) ($application->applicant_signature ?? ''));
        $totalPages = empty($extraEmployers) ? 6 : 7;
    @endphp

    {{-- Floating Print / Save PDF Toolbar (hidden when printing) --}}
    <div class="toolbar">
        <div>
            <div class="toolbar-title">Employment Application &mdash; {{ $fullName }}</div>
            <div class="toolbar-sub">Application #{{ $application->id }} &bull; {{ $application->position_applied_for }} &bull; {{ $totalPages }} Pages (US Letter)</div>
        </div>
        <div class="toolbar-actions">
            <button type="button" class="btn btn-ghost" onclick="window.close()">Close</button>
            <button type="button" class="btn btn-primary" onclick="window.print()">Print / Save as PDF</button>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 1 OF {{ $totalPages }}
    ===================================================================== --}}
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="hero-banner">
                <table class="hero-table">
                    <tr>
                        <td>
                            <div class="hero-title">EMPLOYMENT APPLICATION</div>
                            <div class="hero-sub">Official Digital Employment Application Record &bull; Human Resources</div>
                        </td>
                        <td class="hero-meta">
                            <span class="hero-pill">Application #{{ $application->id }}</span>
                            @if($submittedDateDisplay !== '')
                                <div class="hero-date">Filed: {{ $submittedDateDisplay }}</div>
                            @endif
                        </td>
                    </tr>
                </table>
            </div>

            <div class="print-notice">(PLEASE PRINT AND COMPLETELY ANSWER ALL QUESTIONS)</div>

            <div class="eeo-box">
                <strong>Our Company ("The Company")</strong> fully subscribes to the principles of <strong style="padding-left: 2px;">Equal Employment Opportunity</strong>. It is our policy to provide employment, compensation, and other benefits related to employment based on qualifications, without regard to race, color, religion, national origin, age, sex, veteran status, genetic information, disability, or any other basis prohibited by federal, state or local law. In accordance with requirements of the <strong style="padding-left: 2px; padding-right: 2px;">Americans with Disabilities Act</strong> and applicable federal, state and/or local laws, it is our policy to provide reasonable accommodation upon request during the application process to applicants in order that they may be given a full and fair opportunity to be considered for employment. As an <strong style="padding-left: 2px;">Equal Opportunity Employer</strong>, we intend to comply fully with applicable federal, state and/or local employment laws and the information requested on this application will only be used for purposes consistent with those laws. To the extent required by applicable law, the Company maintains a smoke-free workplace.
            </div>

            <table class="line-table" style="margin-top: 8pt; margin-bottom: 10pt;">
                <tr>
                    <td class="lbl">COMPANY:</td>
                    <td class="fill" style="width: 99%;">{!! $f($companyDisplay) !!}</td>
                </tr>
            </table>
            <table class="line-table" style="margin-bottom: 14pt;">
                <tr>
                    <td class="lbl">POSITION APPLIED FOR:</td>
                    <td class="fill" style="width: 48%;">{!! $f($application->position_applied_for) !!}</td>
                    <td class="lbl-gap">DATE:</td>
                    <td class="fill" style="width: 24%; white-space: nowrap;">{!! $f($submittedDateDisplay) !!}</td>
                </tr>
            </table>

            <div class="section-bar">
                <div class="section-title">PERSONAL DATA</div>
            </div>

            <table class="line-table" style="margin-bottom: 11pt;">
                <tr>
                    <td class="lbl">Salary Expectations:</td>
                    <td class="fill" style="width: 36%;">{!! $f($application->salary_expectations) !!}</td>
                    <td></td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 10pt;">
                <tr>
                    <td class="lbl">Name:</td>
                    <td class="fill" style="width: 31%;">{!! $f($candidate?->last_name) !!}</td>
                    <td style="width: 2%;"></td>
                    <td class="fill" style="width: 28%;">{!! $f($candidate?->middle_name) !!}</td>
                    <td style="width: 2%;"></td>
                    <td class="fill" style="width: 31%;">{!! $f($candidate?->first_name) !!}</td>
                </tr>
                <tr>
                    <td></td>
                    <td class="sub-caption" style="padding-left: 5pt;">Last</td>
                    <td></td>
                    <td class="sub-caption" style="padding-left: 5pt;">Middle</td>
                    <td></td>
                    <td class="sub-caption" style="padding-left: 5pt;">First</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 11pt;">
                <tr>
                    <td class="lbl">Street Address:</td>
                    <td class="fill" style="width: 99%;">{!! $f($candidate?->street_address) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 11pt;">
                <tr>
                    <td class="lbl">City:</td>
                    <td class="fill" style="width: 46%;">{!! $f($candidate?->city) !!}</td>
                    <td class="lbl-gap">State:</td>
                    <td class="fill" style="width: 15%;">{!! $f($candidate?->state) !!}</td>
                    <td class="lbl-gap">Zip Code:</td>
                    <td class="fill" style="width: 18%;">{!! $f($candidate?->zip_code) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 13pt;">
                <tr>
                    <td class="lbl">Telephone:</td>
                    <td class="fill" style="width: 38%;">{!! $f($candidate?->phone) !!}</td>
                    <td class="lbl-gap">Email:</td>
                    <td class="fill" style="width: 48%;">{!! $f($candidate?->email) !!}</td>
                </tr>
            </table>

            <div class="q-row" style="margin-bottom: 11pt;">
                <table class="line-table" style="margin-bottom: 2pt;">
                    <tr>
                        <td class="lbl-reg">If you are under 18 years of age, please specify your age:</td>
                        <td class="fill" style="width: 14%;">{!! $f($application->is_under_18 ? $application->age_if_under_18 : null) !!}</td>
                        <td style="padding-left: 6pt; font-size: 8.3pt; color: #475569; white-space: nowrap;">(This information will be used only</td>
                    </tr>
                </table>
                <div style="font-size: 8.3pt; color: #475569;">for child labor law purposes.)</div>
            </div>

            <div class="q-row" style="margin-bottom: 10pt;">
                Are there any days, shifts or hours you will not work? * &nbsp;&nbsp; {!! $yn($application->has_schedule_restrictions) !!}
            </div>

            <table class="line-table" style="margin-bottom: 12pt;">
                <tr>
                    <td class="lbl-reg">If yes, please explain:</td>
                    <td class="fill" style="width: 99%;">{!! $f($application->schedule_restrictions_explanation) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 10pt;">
                <tr>
                    <td class="lbl-reg" style="width: 48%;">Are you available for out of town work? *</td>
                    <td style="width: 52%;">{!! $yn($application->available_out_of_town) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 12pt;">
                <tr>
                    <td class="lbl-reg" style="width: 48%;">Will you work overtime, if required? *</td>
                    <td style="width: 52%;">{!! $yn($application->willing_to_work_overtime) !!}</td>
                </tr>
            </table>

            <div class="note-callout" style="margin-top: 12pt;">
                <strong>*Note:</strong> It is not necessary for you to identify unavailability for work because of religious observance or practice or any other protected classification. Subsequent to any job offer, we will consider whether a reasonable accommodation can be made.
            </div>

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 1 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 2 OF {{ $totalPages }}
    ===================================================================== --}}
    <div class="page-break"></div>
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="section-bar section-bar-top">
                <div class="section-title">AVAILABILITY &amp; WORK AUTHORIZATION</div>
            </div>

            <table class="line-table" style="margin-bottom: 13pt;">
                <tr>
                    <td class="lbl-reg">When will you be able to start work?</td>
                    <td class="fill" style="width: 99%;">{!! $f($application->available_start_date?->format('Y-m-d')) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 13pt;">
                <tr>
                    <td class="lbl-reg">How did you learn of the Company?</td>
                    <td class="fill" style="width: 99%;">{!! $f($application->how_heard_about_company) !!}</td>
                </tr>
            </table>

            <div class="q-row" style="margin-bottom: 11pt;">
                Have you ever applied or worked for the Company before? &nbsp;&nbsp; {!! $yn($application->worked_for_company_before) !!}
            </div>

            <table class="line-table" style="margin-bottom: 13pt;">
                <tr>
                    <td class="lbl-reg">If yes, provide dates:</td>
                    <td class="fill" style="width: 99%;">{!! $f($application->previous_company_dates) !!}</td>
                </tr>
            </table>

            <div class="q-row" style="margin-bottom: 12pt;">
                Are you legally authorized to work in the United States? &nbsp;&nbsp; {!! $yn($application->legally_authorized_us) !!}
            </div>

            <div class="q-row" style="margin-bottom: 11pt;">
                <div>Will you now or in the future require sponsorship for employment visa status (e.g., H-1B Visa status)?</div>
                <div style="margin-top: 6pt;">{!! $yn($application->requires_visa_sponsorship) !!}</div>
            </div>

            <div class="note-callout" style="margin-bottom: 18pt;">
                <strong style="padding-right: 2px;">Note:</strong> The Federal Immigration and Reform and Control Act of 1986 requires that a <strong style="padding-left: 2px; padding-right: 2px;">DHS Employment Eligibility Verification "Form I-9"</strong> be completed for every new hire and that within three (3) business days of beginning work, every new hire must present to the employer documentation establishing his/her identity and authorization to work. This federal requirement must be satisfied as a condition of employment.
            </div>

            <div class="section-bar">
                <div class="section-title">DRIVING RECORD <span class="section-sub">&nbsp;(If driving is required for the job you are applying for, please present the items below when requested.)</span></div>
            </div>

            <table class="line-table" style="margin-bottom: 12pt;">
                <tr>
                    <td class="lbl-reg">Do you have a valid/unexpired Driver's License?</td>
                    <td style="width: 1%; white-space: nowrap; padding-left: 4pt; padding-right: 8pt;">{!! $yn($application->has_valid_drivers_license) !!}</td>
                    <td class="lbl-reg">State:</td>
                    <td class="fill" style="width: 10%;">{!! $f($application->drivers_license_state) !!}</td>
                    <td class="lbl-reg-gap">License No:</td>
                    <td class="fill">{!! $f($application->drivers_license_number) !!}</td>
                </tr>
            </table>

            <div class="q-row" style="margin-bottom: 10pt;">
                Have you had any <strong style="padding-left: 2px; padding-right: 2px;">traffic</strong> (excluding parking) tickets/violations? &nbsp;&nbsp; {!! $yn($application->has_traffic_violations) !!}
            </div>

            @php $trafficLines = $splitLines($application->traffic_violations_explanation, 3, 86); @endphp
            <table class="line-table" style="margin-bottom: 4pt;">
                <tr>
                    <td class="lbl-reg">If yes, please explain:</td>
                    <td class="fill" style="width: 99%;">{!! $f($trafficLines[0]) !!}</td>
                </tr>
            </table>
            <div class="ruled-line">{!! $f($trafficLines[1]) !!}</div>
            <div class="ruled-line" style="margin-bottom: 15pt;">{!! $f($trafficLines[2]) !!}</div>

            <div class="q-row" style="margin-bottom: 12pt;">
                Do you own/have a reliable <strong style="padding-left: 2px; padding-right: 2px;">vehicle</strong> which you can use for work and for your daily commute? &nbsp;&nbsp; {!! $yn($application->has_reliable_vehicle) !!}
            </div>

            <div class="q-row" style="margin-bottom: 16pt;">
                Do you have a current <strong style="padding-left: 2px; padding-right: 2px;">California Insurance</strong> covering both you and your vehicle? &nbsp;&nbsp; {!! $yn($application->has_california_insurance) !!}
            </div>

            <div class="section-bar">
                <div class="section-title">OTHER REMARKS / NOTES</div>
            </div>

            @php $remarkLines = $splitLines($application->other_remarks, 5, 92); @endphp
            @foreach($remarkLines as $rLine)
                <div class="ruled-line" style="min-height: 21pt;">{!! $f($rLine) !!}</div>
            @endforeach

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 2 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 3 OF {{ $totalPages }}
    ===================================================================== --}}
    <div class="page-break"></div>
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="section-bar section-bar-top">
                <div class="section-title">EDUCATION</div>
            </div>
            <div style="font-size: 8.4pt; color: #475569; margin-bottom: 6pt;">
                Describe any educational degrees, skills, training or experience you believe are relevant to the job applied for:
            </div>

            <table class="form-grid edu-grid">
                <thead>
                    <tr>
                        <th rowspan="2" style="width: 24%;">Name, City and State of<br>Educational Institution</th>
                        <th colspan="2" style="width: 11%;">Graduated</th>
                        <th rowspan="2" style="width: 12%;">If no,<br>Degree<br>Credits<br>Earned</th>
                        <th rowspan="2" style="width: 14%;">Type of<br>Degree<br>Received or<br>Expected</th>
                        <th rowspan="2" style="width: 13%;">Major</th>
                        <th rowspan="2" style="width: 12%;">Minor</th>
                        <th rowspan="2" style="width: 14%;">Grade Point /<br>Overall GPA</th>
                    </tr>
                    <tr>
                        <th class="sub-th" style="width: 5.5%;">Yes</th>
                        <th class="sub-th" style="width: 5.5%;">No</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($educationRows as $idx => $edu)
                        <tr class="{{ $idx % 2 === 1 ? 'alt-row' : '' }}">
                            <td>
                                <span class="edu-level-title">{{ $edu['level'] }}</span>
                                @if($edu['institution'] !== '')
                                    <span class="edu-val">{{ $edu['institution'] }}</span>
                                @endif
                            </td>
                            <td class="edu-check-cell">{!! $edu['graduated'] === true ? '&#10004;' : '' !!}</td>
                            <td class="edu-check-cell">{!! $edu['graduated'] === false ? '&#10004;' : '' !!}</td>
                            <td class="ans">{{ $edu['credits_earned'] }}</td>
                            <td class="ans">{{ $edu['degree_type'] }}</td>
                            <td class="ans">{{ $edu['major'] }}</td>
                            <td class="ans">{{ $edu['minor'] }}</td>
                            <td class="ans">{{ $edu['gpa'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <div class="section-bar" style="margin-top: 10pt;">
                <div class="section-title">EMPLOYMENT HISTORY</div>
            </div>
            <p class="note-p" style="margin-bottom: 9pt;">
                <strong>Please complete for all Full-Time or Part-Time Employment <u style="padding-left: 2px;">beginning with your most recent employer</u>.</strong> You may include as part of your Employment History any verified work performed on a volunteer basis. All applicants should start with their most recent job, include military assignments and voluntary employment and provide ten (10) years of history (a separate sheet may be attached). You must explain any gaps in your employment history.
            </p>

            @foreach($page3Employers as $idx => $emp)
                <div class="emp-card">
                    <div class="emp-card-hdr">Employer {{ $idx + 1 }} {{ $idx === 0 ? '— Most Recent' : '' }}</div>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Company Name:</td>
                            <td class="fill" style="width: 48%;">{!! $f($emp['company_name']) !!}</td>
                            <td class="lbl-reg-gap">Telephone:</td>
                            <td class="fill">{!! $f($emp['telephone']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Address:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['address']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Name of Supervisor:</td>
                            <td class="fill">{!! $f($emp['supervisor_name']) !!}</td>
                            <td class="lbl-reg-gap">May we contact:</td>
                            <td style="width: 1%; white-space: nowrap;">{!! $yn($emp['may_contact']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Dates Employed: From</td>
                            <td class="fill" style="width: 15%;">{!! $f($emp['date_from']) !!}</td>
                            <td class="lbl-reg-gap">To</td>
                            <td class="fill" style="width: 15%;">{!! $f($emp['date_to']) !!}</td>
                            <td class="lbl-reg-gap">Last Job Title:</td>
                            <td class="fill">{!! $f($emp['last_job_title']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Key Accomplishments:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['key_accomplishments']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line" style="margin-bottom: 0;">
                        <tr>
                            <td class="lbl-reg">Reason/s for leaving:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['reason_for_leaving']) !!}</td>
                        </tr>
                    </table>
                </div>
            @endforeach

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 3 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 4 OF {{ $totalPages }}
    ===================================================================== --}}
    <div class="page-break"></div>
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="section-bar section-bar-top">
                <div class="section-title">EMPLOYMENT HISTORY <span class="section-sub">&nbsp;(Continued)</span></div>
            </div>

            @foreach($page4Employers as $idx => $emp)
                <div class="emp-card">
                    <div class="emp-card-hdr">Employer {{ $idx + 3 }}</div>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Company Name:</td>
                            <td class="fill" style="width: 48%;">{!! $f($emp['company_name']) !!}</td>
                            <td class="lbl-reg-gap">Telephone:</td>
                            <td class="fill">{!! $f($emp['telephone']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Address:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['address']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Name of Supervisor:</td>
                            <td class="fill">{!! $f($emp['supervisor_name']) !!}</td>
                            <td class="lbl-reg-gap">May we contact:</td>
                            <td style="width: 1%; white-space: nowrap;">{!! $yn($emp['may_contact']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Dates Employed: From</td>
                            <td class="fill" style="width: 15%;">{!! $f($emp['date_from']) !!}</td>
                            <td class="lbl-reg-gap">To</td>
                            <td class="fill" style="width: 15%;">{!! $f($emp['date_to']) !!}</td>
                            <td class="lbl-reg-gap">Last Job Title:</td>
                            <td class="fill">{!! $f($emp['last_job_title']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line">
                        <tr>
                            <td class="lbl-reg">Key Accomplishments:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['key_accomplishments']) !!}</td>
                        </tr>
                    </table>
                    <table class="emp-line" style="margin-bottom: 0;">
                        <tr>
                            <td class="lbl-reg">Reason/s for leaving:</td>
                            <td class="fill" style="width: 99%;">{!! $f($emp['reason_for_leaving']) !!}</td>
                        </tr>
                    </table>
                </div>
            @endforeach

            <div class="section-bar" style="margin-top: 10pt;">
                <div class="section-title">ADDITIONAL EMPLOYMENT QUESTIONS</div>
            </div>

            <div class="q-row-sm">
                Have you ever been discharged or asked to resign from employment? &nbsp;&nbsp; {!! $yn($application->ever_discharged_or_resigned) !!}
            </div>
            <div style="font-size: 8.6pt; color: #475569; margin-bottom: 2pt;">If yes, please explain:</div>
            @php $dischLines = $splitLines($application->discharged_explanation, 2, 92); @endphp
            <div class="ruled-line">{!! $f($dischLines[0]) !!}</div>
            <div class="ruled-line" style="margin-bottom: 12pt;">{!! $f($dischLines[1]) !!}</div>

            <div class="q-row-sm">
                Did you receive any disciplinary action in your last 12 months of active employment at your previous employer?
            </div>
            @php $discLines = $splitLines($application->disciplinary_explanation, 2, 74); @endphp
            <table class="line-table" style="margin-bottom: 4pt;">
                <tr>
                    <td style="width: 1%; white-space: nowrap; padding-right: 10pt;">{!! $yn($application->disciplinary_action_last_12_months) !!}</td>
                    <td class="lbl-reg">If yes, please explain:</td>
                    <td class="fill" style="width: 99%;">{!! $f($discLines[0]) !!}</td>
                </tr>
            </table>
            <div class="ruled-line" style="margin-bottom: 12pt;">{!! $f($discLines[1]) !!}</div>

            <div class="q-row-sm">
                Were you given a performance evaluation within the last 12 months of active employment? &nbsp;&nbsp; {!! $yn($application->performance_eval_last_12_months) !!}
            </div>
            <table class="line-table" style="margin-bottom: 12pt;">
                <tr>
                    <td class="lbl-reg">If yes, what was the range of scores used and what was your score?</td>
                    <td class="fill" style="width: 99%;">{!! $f($application->performance_eval_score_details) !!}</td>
                </tr>
            </table>

            <div class="q-row-sm">
                Have you signed any non-competition or non-solicitation agreement or any other kind of agreement with any other employer that might restrict you from working for the Company (you will be required to furnish a copy of the agreement if you are being considered for hire)?
            </div>
            <div style="margin: 5pt 0 6pt 0;">{!! $yn($application->has_non_compete_agreement) !!}</div>
            @php $ncLines = $splitLines($application->non_compete_explanation, 2, 82); @endphp
            <table class="line-table" style="margin-bottom: 4pt;">
                <tr>
                    <td class="lbl-reg">If yes, please explain:</td>
                    <td class="fill" style="width: 99%;">{!! $f($ncLines[0]) !!}</td>
                </tr>
            </table>
            <div class="ruled-line">{!! $f($ncLines[1]) !!}</div>

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 4 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 5 OF {{ $totalPages }}
    ===================================================================== --}}
    <div class="page-break"></div>
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="section-bar section-bar-top">
                <div class="section-title">PROFESSIONAL REFERENCES <span class="section-sub">&nbsp;(Please list three individuals unrelated to you with whom you have worked who know your qualifications for this position.)</span></div>
            </div>

            <table class="form-grid ref-grid">
                <thead>
                    <tr>
                        <th style="width: 25%;">NAME</th>
                        <th style="width: 39%;">ADDRESS</th>
                        <th style="width: 16%;">PHONE</th>
                        <th style="width: 20%;">RELATIONSHIP</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($references as $idx => $ref)
                        <tr class="{{ $idx % 2 === 1 ? 'alt-row' : '' }}">
                            <td class="ans">{{ $ref['name'] }}</td>
                            <td class="ans">{{ $ref['address'] }}</td>
                            <td class="ans">{{ $ref['phone'] }}</td>
                            <td class="ans">{{ $ref['relationship'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>

            <div class="section-bar" style="margin-top: 20pt;">
                <div class="section-title">MILITARY <span class="section-sub">&nbsp;(Complete only if you served in the military.)</span></div>
            </div>

            <table class="line-table" style="margin-bottom: 12pt;">
                <tr>
                    <td class="lbl-reg">Branch of Service:</td>
                    <td class="fill" style="width: 36%;">{!! $f($application->military_branch) !!}</td>
                    <td class="lbl-reg-gap">Number of Years / Months of Service:</td>
                    <td class="fill">{!! $f($application->military_duration) !!}</td>
                </tr>
            </table>

            <table class="line-table" style="margin-bottom: 13pt;">
                <tr>
                    <td class="lbl-reg">Rank at Discharge:</td>
                    <td class="fill" style="width: 36%;">{!! $f($application->military_rank_at_discharge) !!}</td>
                    <td class="lbl-reg-gap">Date of Discharge:</td>
                    <td class="fill">{!! $f($application->military_discharge_date?->format('Y-m-d')) !!}</td>
                </tr>
            </table>

            <div style="font-size: 8.9pt; color: #1e293b; margin-bottom: 5pt;">
                Describe any military skills, training or experience you believe are relevant to the job you applied for:
            </div>
            @php $milLines = $splitLines($application->military_relevant_skills, 3, 92); @endphp
            @foreach($milLines as $mLine)
                <div class="ruled-line" style="min-height: 22pt;">{!! $f($mLine) !!}</div>
            @endforeach

            <div class="sig-card" style="margin-top: 28pt;">
                <table class="line-table" style="margin-bottom: 12pt;">
                    <tr>
                        <td class="lbl" style="padding-bottom: 4pt !important;">Applicant's Signature:</td>
                        <td class="sig-line-wrap" style="width: 99%;">
                            <span class="sig-x">X</span>
                            @if($signatureData !== null)
                                <img src="{{ $signatureData }}" alt="Applicant Signature" class="sig-img">
                            @elseif($signatureName !== '')
                                <span class="sig-handwriting">{{ $signatureName }}</span>
                            @else
                                &nbsp;
                            @endif
                        </td>
                    </tr>
                    <tr>
                        <td></td>
                        <td class="sig-caption">
                            Electronic Handwritten Signature
                            @if($signatureData !== null && $signatureName !== '')
                                &mdash; {{ $signatureName }}
                            @endif
                        </td>
                    </tr>
                </table>

                <table class="line-table" style="margin-bottom: 0;">
                    <tr>
                        <td class="lbl">Date:</td>
                        <td class="fill" style="width: 32%;">{!! $f($submittedDateDisplay) !!}</td>
                        <td></td>
                    </tr>
                </table>
            </div>

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 5 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- =====================================================================
         PAGE 6 OF {{ $totalPages }}: APPLICANT'S ACKNOWLEDGMENT
    ===================================================================== --}}
    <div class="page-break"></div>
    <div class="pdf-sheet">
        <div class="pdf-page">
            <div class="ack-banner">
                <div class="ack-banner-title">APPLICANT'S ACKNOWLEDGMENT</div>
            </div>

            <p class="ack-p">
                I certify that the answers given herein and during the entire application process (including but not limited to information provided in resumes, attachments to this application, interviews or otherwise (if applicable)) are true and complete to the best of my knowledge.
            </p>

            <p class="ack-p">
                I understand that any misrepresentations, omissions of facts or incomplete answers during the application process may disqualify me from further consideration for employment. I further understand that, if employed, any misrepresentations or omissions of facts during the application process may be cause for my dismissal at any time without prior notice.
            </p>

            <p class="ack-p">
                <strong>I consent to and authorize the Company to contact my former employers, references, and any and all other persons and organizations for information bearing upon my qualifications for employment.</strong>
            </p>

            <p class="ack-p">
                <strong>I further authorize the listed employers, schools and personal references to give the Company (without further notice to me) any and all information about my previous employment and education, along with any other pertinent information they may have and hereby waive any actions which I may have against either party(ies) for providing a good faith reference.</strong>
            </p>

            <p class="ack-caps">
                I EXPRESSLY AGREE AND UNDERSTAND THAT, IF EMPLOYED, MY EMPLOYMENT IS NOT FOR A SPECIFIC TERM, IS BASED ON MUTUAL CONSENT AND MAY BE TERMINATED BY ME OR THE COMPANY WITH OR WITHOUT NOTICE OR CAUSE AT ANY TIME. I FURTHER UNDERSTAND THAT NO ORAL PROMISE, EMPLOYER POLICY, CUSTOM, BUSINESS PRACTICE OR OTHER PROCEDURE (INCLUDING THE BASIC EMPLOYMENT POLICIES, PERSONNEL HANDBOOK OR ANY PERSONNEL MANUALS) CONSTITUTES AN EMPLOYMENT CONTRACT OR MODIFICATION OF THE AT-WILL EMPLOYMENT RELATIONSHIP BETWEEN ME AND THE COMPANY.
            </p>

            <p class="ack-caps">
                I ALSO UNDERSTAND THAT MY AT-WILL EMPLOYMENT STATUS WITH THE COMPANY MAY ONLY BE ALTERED IN AN INDIVIDUAL CASE OR GENERALLY IN A WRITING SIGNED BY THE OWNER, PRESIDENT OR CEO OF THE COMPANY AND THAT MY AT-WILL STATUS WITH COMPANY VICE PRESIDENT MAY ONLY BE ALTERED IN AN INDIVIDUAL CASE OR GENERALLY IN A WRITING SIGNED BY THE PRESIDENT OR VICE PRESIDENT OF THE COMPANY.
            </p>

            <p class="ack-p">
                I understand that I may be required to qualify for employment based on additional employment criteria. For example, I may be required to take job-related tests; take a driver's examination or take a preemployment drug test. If I am offered employment or start work before any required test is completed, I understand that my employment is contingent on a satisfactory result on all required tests. I authorize the Company to release the results of my pre-employment drug/alcohol test (if any), any information on this application and any relevant information about me to each other and to other clients for whom I have applied for employment, and release the Company, and its clients from any and all claims related to the lawful release of this information. I further authorize the release of any background check results and of any drug/alcohol test to any state or federal authority requesting such information and in response to a valid subpoena or other legal document.
            </p>

            <div class="ca-box">
                <strong>CALIFORNIA APPLICANTS ONLY:</strong> I understand the Company may obtain, without using the services of a third party investigative consumer reporting agency, public records pertaining to my character, general reputation, personal characteristics or mode of living during its evaluation of my application for employment and, if employed, during my employment. By checking the following box, I waive my right to receive copies of public records obtained by the Company.
                &nbsp;&nbsp;{!! $cb((bool) $application->california_waive_public_records) !!}
            </div>

            <div class="sig-card" style="margin-top: 14pt;">
                <table class="line-table" style="margin-bottom: 0;">
                    <tr>
                        <td class="lbl" style="padding-bottom: 4pt !important;">Applicant's Signature:</td>
                        <td class="sig-line-wrap" style="width: 46%;">
                            <span class="sig-x">X</span>
                            @if($signatureData !== null)
                                <img src="{{ $signatureData }}" alt="Applicant Signature" class="sig-img">
                            @elseif($signatureName !== '')
                                <span class="sig-handwriting">{{ $signatureName }}</span>
                            @else
                                &nbsp;
                            @endif
                        </td>
                        <td class="lbl-gap" style="padding-bottom: 4pt !important;">Date:</td>
                        <td class="fill" style="width: 24%; height: 36pt; padding-bottom: 4pt !important; white-space: nowrap;">{!! $f($submittedDateDisplay) !!}</td>
                    </tr>
                    <tr>
                        <td></td>
                        <td class="sig-caption">
                            Electronic Handwritten Signature
                            @if($signatureData !== null && $signatureName !== '')
                                &mdash; {{ $signatureName }}
                            @endif
                        </td>
                        <td></td>
                        <td class="sig-caption">Date Signed</td>
                    </tr>
                </table>
                @if(!empty($application->acknowledgment_hash))
                    <div style="margin-top: 8pt; font-size: 6.8pt; color: #64748b; word-break: break-all;">
                        <strong>Audit SHA-256:</strong> {{ $application->acknowledgment_hash }}
                        @if($application->signed_at)
                            &bull; Signed {{ $application->signed_at->format('M j, Y g:i A') }}
                        @endif
                    </div>
                @endif
            </div>

            <div class="page-footer">
                <table class="page-footer-table">
                    <tr>
                        <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                        <td class="page-footer-right">Page 6 of {{ $totalPages }}</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    {{-- Optional Addendum Page ONLY if candidate manually added 5+ filled employers --}}
    @if(!empty($extraEmployers))
        <div class="page-break"></div>
        <div class="pdf-sheet">
            <div class="pdf-page">
                <div class="section-bar section-bar-top">
                    <div class="section-title">ADDITIONAL EMPLOYMENT HISTORY <span class="section-sub">&nbsp;(Continued)</span></div>
                </div>
                @foreach($extraEmployers as $idx => $emp)
                    <div class="emp-card">
                        <div class="emp-card-hdr">Employer {{ $idx + 5 }}</div>
                        <table class="emp-line">
                            <tr>
                                <td class="lbl-reg">Company Name:</td>
                                <td class="fill" style="width: 48%;">{!! $f($emp['company_name']) !!}</td>
                                <td class="lbl-reg-gap">Telephone:</td>
                                <td class="fill">{!! $f($emp['telephone']) !!}</td>
                            </tr>
                        </table>
                        <table class="emp-line">
                            <tr>
                                <td class="lbl-reg">Address:</td>
                                <td class="fill" style="width: 99%;">{!! $f($emp['address']) !!}</td>
                            </tr>
                        </table>
                        <table class="emp-line">
                            <tr>
                                <td class="lbl-reg">Name of Supervisor:</td>
                                <td class="fill">{!! $f($emp['supervisor_name']) !!}</td>
                                <td class="lbl-reg-gap">May we contact:</td>
                                <td style="width: 1%; white-space: nowrap;">{!! $yn($emp['may_contact']) !!}</td>
                            </tr>
                        </table>
                        <table class="emp-line">
                            <tr>
                                <td class="lbl-reg">Dates Employed: From</td>
                                <td class="fill" style="width: 15%;">{!! $f($emp['date_from']) !!}</td>
                                <td class="lbl-reg-gap">To</td>
                                <td class="fill" style="width: 15%;">{!! $f($emp['date_to']) !!}</td>
                                <td class="lbl-reg-gap">Last Job Title:</td>
                                <td class="fill">{!! $f($emp['last_job_title']) !!}</td>
                            </tr>
                        </table>
                        <table class="emp-line">
                            <tr>
                                <td class="lbl-reg">Key Accomplishments:</td>
                                <td class="fill" style="width: 99%;">{!! $f($emp['key_accomplishments']) !!}</td>
                            </tr>
                        </table>
                        <table class="emp-line" style="margin-bottom: 0;">
                            <tr>
                                <td class="lbl-reg">Reason/s for leaving:</td>
                                <td class="fill" style="width: 99%;">{!! $f($emp['reason_for_leaving']) !!}</td>
                            </tr>
                        </table>
                    </div>
                @endforeach

                <div class="page-footer">
                    <table class="page-footer-table">
                        <tr>
                            <td class="page-footer-left">Confidential &mdash; Employment Application Record (#{{ $application->id }})</td>
                            <td class="page-footer-right">Page 7 of {{ $totalPages }}</td>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
    @endif
</body>
</html>


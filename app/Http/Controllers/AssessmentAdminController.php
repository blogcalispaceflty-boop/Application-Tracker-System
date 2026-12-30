<?php

namespace App\Http\Controllers;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Mail\AssessmentInviteMail;
use App\Models\Application;
use App\Models\AppSetting;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\AuditLog;
use App\Models\PortalNotification;
use App\Services\Assessments\DocxQuestionParser;
use App\Services\Cache\AtsCacheService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class AssessmentAdminController extends Controller
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
        private readonly DocxQuestionParser $docxParser,
    ) {}

    public function updateSettings(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'total_marks' => ['required', 'integer', 'min:1', 'max:500'],
            'question_count' => ['required', 'integer', 'min:1', 'max:200'],
            'time_limit_minutes' => ['required', 'integer', 'min:5', 'max:180'],
            'passing_percentage' => ['required', 'integer', 'min:1', 'max:100'],
            'hard_percentage' => ['required', 'integer', 'min:0', 'max:100'],
            'shuffle_questions' => ['boolean'],
            'shuffle_options' => ['boolean'],
            'max_violations' => ['integer', 'min:1', 'max:20'],
            'auto_submit_on_cheat' => ['boolean'],
            'strict_proctoring' => ['boolean'],
        ]);

        AssessmentSetting::current()->update([
            'total_marks' => (int) $validated['total_marks'],
            'question_count' => (int) $validated['question_count'],
            'time_limit_minutes' => (int) $validated['time_limit_minutes'],
            'passing_percentage' => (int) $validated['passing_percentage'],
            'hard_percentage' => (int) $validated['hard_percentage'],
            'shuffle_questions' => (bool) ($validated['shuffle_questions'] ?? true),
            'shuffle_options' => (bool) ($validated['shuffle_options'] ?? true),
            'max_violations' => (int) ($validated['max_violations'] ?? 3),
            'auto_submit_on_cheat' => (bool) ($validated['auto_submit_on_cheat'] ?? true),
            'strict_proctoring' => (bool) ($validated['strict_proctoring'] ?? true),
        ]);

        return back();
    }

    public function storeQuestion(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'department' => ['nullable', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:100'],
            'difficulty' => ['required', 'in:easy,medium,hard'],
            'question_text' => ['required', 'string', 'max:2000'],
            'option_a' => ['required', 'string', 'max:255'],
            'option_b' => ['required', 'string', 'max:255'],
            'option_c' => ['required', 'string', 'max:255'],
            'option_d' => ['required', 'string', 'max:255'],
            'correct_option' => ['required', 'in:A,B,C,D'],
            'marks' => ['required', 'integer', 'min:1', 'max:10'],
        ]);

        $validated['department'] = trim((string) ($validated['department'] ?? '')) ?: 'General';

        AssessmentQuestion::query()->create($validated);

        return back();
    }

    public function updateQuestion(Request $request, AssessmentQuestion $question): RedirectResponse
    {
        $validated = $request->validate([
            'department' => ['nullable', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:100'],
            'difficulty' => ['required', 'in:easy,medium,hard'],
            'question_text' => ['required', 'string', 'max:2000'],
            'option_a' => ['required', 'string', 'max:255'],
            'option_b' => ['required', 'string', 'max:255'],
            'option_c' => ['required', 'string', 'max:255'],
            'option_d' => ['required', 'string', 'max:255'],
            'correct_option' => ['required', 'in:A,B,C,D'],
            'marks' => ['required', 'integer', 'min:1', 'max:10'],
        ]);

        $validated['department'] = trim((string) ($validated['department'] ?? '')) ?: 'General';

        $question->update($validated);

        return back();
    }

    public function destroyQuestion(AssessmentQuestion $question): RedirectResponse
    {
        $question->delete();

        return back();
    }

    /**
     * Bulk import MCQ questions from CSV or structured Skills Assessment DOCX.
     * CSV Columns: department,category,difficulty,question_text,option_a,option_b,option_c,option_d,correct_option,marks
     * (Also supports legacy 9-column CSV without department, applying the selected default department.)
     */
    public function importCsv(Request $request): RedirectResponse
    {
        $request->validate([
            'department' => ['nullable', 'string', 'max:120'],
            'file' => ['required', 'file', 'mimes:csv,txt,docx', 'max:10240'],
        ]);

        $file = $request->file('file');
        if ($file === null) {
            return back();
        }

        $defaultDepartment = trim((string) $request->input('department', '')) ?: 'General';
        $extension = strtolower($file->getClientOriginalExtension());

        if ($extension === 'docx') {
            $rows = $this->docxParser->parse($file->getRealPath(), $defaultDepartment);
            foreach ($rows as $row) {
                AssessmentQuestion::query()->create($row);
            }

            return back();
        }

        $handle = fopen($file->getRealPath(), 'r');
        if ($handle === false) {
            return back();
        }

        $headerSkipped = false;
        $hasDepartmentColumn = false;

        while (($row = fgetcsv($handle)) !== false) {
            if (! $headerSkipped) {
                $headerSkipped = true;
                $firstCol = strtolower(trim((string) ($row[0] ?? '')));
                if (str_contains($firstCol, 'department')) {
                    $hasDepartmentColumn = true;

                    continue;
                }
                if (str_contains($firstCol, 'category')) {
                    $hasDepartmentColumn = false;

                    continue;
                }
            }

            $offset = $hasDepartmentColumn ? 1 : 0;
            if (count($row) < (8 + $offset) || trim((string) ($row[2 + $offset] ?? '')) === '') {
                continue;
            }

            $dept = $hasDepartmentColumn ? (trim((string) $row[0]) ?: $defaultDepartment) : $defaultDepartment;
            $difficulty = strtolower(trim((string) $row[1 + $offset]));
            if (! in_array($difficulty, ['easy', 'medium', 'hard'], true)) {
                $difficulty = 'medium';
            }

            $correct = strtoupper(trim((string) $row[7 + $offset]));
            if (! in_array($correct, ['A', 'B', 'C', 'D'], true)) {
                $correct = 'A';
            }

            AssessmentQuestion::query()->create([
                'department' => $dept,
                'category' => trim((string) $row[$offset]) ?: 'General',
                'difficulty' => $difficulty,
                'question_text' => trim((string) $row[2 + $offset]),
                'option_a' => trim((string) $row[3 + $offset]),
                'option_b' => trim((string) $row[4 + $offset]),
                'option_c' => trim((string) $row[5 + $offset]),
                'option_d' => trim((string) $row[6 + $offset]),
                'correct_option' => $correct,
                'marks' => isset($row[8 + $offset]) && is_numeric($row[8 + $offset]) ? max(1, (int) $row[8 + $offset]) : 1,
                'is_active' => true,
            ]);
        }

        fclose($handle);

        return back();
    }

    /**
     * Export the MCQ question bank (optionally filtered by department) as CSV.
     */
    public function exportCsv(Request $request): StreamedResponse
    {
        $department = trim((string) $request->query('department', ''));

        $query = AssessmentQuestion::query()->orderBy('department')->orderBy('id');
        if ($department !== '' && $department !== 'All') {
            $query->where('department', $department);
        }

        $questions = $query->get();

        return response()->streamDownload(function () use ($questions): void {
            $output = fopen('php://output', 'w');
            if ($output === false) {
                return;
            }

            fputcsv($output, [
                'department',
                'category',
                'difficulty',
                'question_text',
                'option_a',
                'option_b',
                'option_c',
                'option_d',
                'correct_option',
                'marks',
            ]);

            if ($questions->isEmpty()) {
                fputcsv($output, [
                    'Property Manager',
                    'Compliance',
                    'hard',
                    'Within how many business days must a new hire complete Form I-9 Employment Eligibility Verification?',
                    '1 business day',
                    '3 business days',
                    '7 business days',
                    '14 business days',
                    'B',
                    1,
                ]);
            } else {
                foreach ($questions as $q) {
                    fputcsv($output, [
                        $q->department,
                        $q->category,
                        $q->difficulty,
                        $q->question_text,
                        $q->option_a,
                        $q->option_b,
                        $q->option_c,
                        $q->option_d,
                        $q->correct_option,
                        $q->marks,
                    ]);
                }
            }

            fclose($output);
        }, 'ats-assessment-questions.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    /**
     * Approve a candidate's application and generate their one-time Password Setup & Portal Invite link.
     */
    public function approveAndInvite(Request $request, Application $application): RedirectResponse
    {
        if ($application->assessmentAttempts()->where('passed', true)->exists()) {
            return back()->withErrors([
                'assessment' => 'This candidate has already passed the assessment. The invite link is disabled.',
            ]);
        }

        if (! $application->hasClearedInterview()) {
            return back()->withErrors([
                'assessment' => 'The skills assessment unlocks after the interview is completed with a Hire recommendation.',
            ]);
        }

        $token = Str::random(64);
        $expiresAt = now()->addDays(7);

        $application->loadMissing('candidate');

        $application->update([
            'stage' => ApplicationStage::Assessment,
            'status' => ApplicationStatus::InProgress,
            'portal_invite_token' => $token,
            'portal_invite_expires_at' => $expiresAt,
            'next_action' => 'Complete Skills Assessment',
        ]);

        $inviteUrl = route('portal.setup-password', ['token' => $token]);
        $candidateEmail = trim((string) ($application->candidate->email ?? ''));
        $emailStatus = 'missing';
        $emailError = null;

        if (! AppSetting::emailNotificationsEnabled()) {
            $emailStatus = 'disabled';
        } elseif ($candidateEmail !== '') {
            try {
                Mail::to($candidateEmail)->send(new AssessmentInviteMail(
                    candidateName: $application->candidate !== null ? $application->candidate->fullName() : 'Candidate',
                    positionTitle: (string) $application->position_applied_for,
                    companyName: (string) ($application->company_name ?: config('ats.company_name', config('app.name'))),
                    inviteUrl: $inviteUrl,
                    expiresAtFormatted: $expiresAt->format('F j, Y \a\t g:i A'),
                ));
                $emailStatus = 'sent';
            } catch (Throwable $e) {
                $emailStatus = 'failed';
                $emailError = $e->getMessage();
                Log::error('Failed to send assessment invite email.', [
                    'application_id' => $application->id,
                    'email' => $candidateEmail,
                    'error' => $emailError,
                ]);
            }
        }

        AuditLog::query()->create([
            'user_id' => $request->user()?->id,
            'action' => 'application.approved_for_assessment',
            'auditable_type' => Application::class,
            'auditable_id' => $application->id,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => [
                'email' => $candidateEmail ?: null,
                'email_status' => $emailStatus,
            ],
        ]);

        $this->cacheService->invalidateApplicationMetrics($application->property_id);

        PortalNotification::notifyCandidate(
            $application,
            'Assessment Unlocked!',
            "HR approved your application for {$application->position_applied_for}. Open Assessment to complete your timed test.",
            'success',
            '/portal',
            sendEmail: false,
        );

        return back()
            ->with('invite_link', $inviteUrl)
            ->with('invite_email_status', $emailStatus)
            ->with('invite_email_error', $emailError);
    }
}

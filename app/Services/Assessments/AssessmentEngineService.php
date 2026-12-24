<?php

namespace App\Services\Assessments;

use App\Enums\ApplicationStage;
use App\Enums\ApplicationStatus;
use App\Models\Application;
use App\Models\AssessmentAttempt;
use App\Models\AssessmentQuestion;
use App\Models\AssessmentSetting;
use App\Models\AuditLog;
use App\Models\PortalNotification;
use App\Models\User;
use App\Services\Cache\AtsCacheService;
use Illuminate\Support\Collection;

class AssessmentEngineService
{
    public function __construct(
        private readonly AtsCacheService $cacheService,
    ) {}

    /**
     * Resolve the best matching question-bank department for the candidate's applied position.
     */
    public function resolveDepartmentForApplication(Application $application): ?string
    {
        $availableDepartments = AssessmentQuestion::query()
            ->where('is_active', true)
            ->distinct()
            ->pluck('department')
            ->filter()
            ->values()
            ->all();

        if ($availableDepartments === []) {
            return null;
        }

        $candidates = array_filter([
            trim($application->position_applied_for),
            trim((string) ($application->jobRequisition->title ?? '')),
            trim((string) ($application->jobRequisition->department ?? '')),
        ]);

        foreach ($candidates as $target) {
            $lowerTarget = strtolower($target);
            foreach ($availableDepartments as $dept) {
                $lowerDept = strtolower((string) $dept);
                if ($lowerTarget === $lowerDept || str_contains($lowerTarget, $lowerDept) || str_contains($lowerDept, $lowerTarget)) {
                    return (string) $dept;
                }
            }
        }

        return null;
    }

    /**
     * Automatically submit & grade any expired unsubmitted attempts using their auto-saved answers.
     * Guarantees server-side auto-submission even if the candidate lost internet or closed the browser.
     */
    public function finalizeExpiredAttempts(Application $application): void
    {
        $expired = AssessmentAttempt::query()
            ->where('application_id', $application->id)
            ->whereNull('submitted_at')
            ->where('expires_at', '<=', now())
            ->get();

        foreach ($expired as $attempt) {
            /** @var array<int|string, string> $saved */
            $saved = $attempt->answers ?? [];
            $this->submitAttempt($attempt, $saved);
        }
    }

    /**
     * Start a new randomized, difficulty-balanced MCQ attempt (or resume active unexpired attempt).
     */
    public function startOrResumeAttempt(Application $application, User $user): AssessmentAttempt
    {
        $this->finalizeExpiredAttempts($application);

        $activeAttempt = AssessmentAttempt::query()
            ->where('application_id', $application->id)
            ->where('user_id', $user->id)
            ->whereNull('submitted_at')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if ($activeAttempt !== null) {
            return $activeAttempt;
        }

        $settings = AssessmentSetting::current();
        $department = $this->resolveDepartmentForApplication($application);
        $selectedQuestions = $this->pickShuffledQuestions($settings, $department);

        $questionIds = $selectedQuestions->pluck('id')->map(fn (mixed $id): int => (int) $id)->values()->all();
        $totalMarks = (int) $selectedQuestions->sum('marks');

        $optionOrders = [];
        foreach ($questionIds as $qid) {
            $opts = ['A', 'B', 'C', 'D'];
            if ($settings->shuffle_options) {
                shuffle($opts);
            }
            $optionOrders[(string) $qid] = $opts;
        }

        return AssessmentAttempt::query()->create([
            'application_id' => $application->id,
            'user_id' => $user->id,
            'department' => $department ?? $application->position_applied_for,
            'question_ids' => $questionIds,
            'option_orders' => $optionOrders,
            'answers' => [],
            'total_marks' => $totalMarks > 0 ? $totalMarks : $settings->total_marks,
            'scored_marks' => 0,
            'percentage' => 0,
            'passed' => false,
            'violations_count' => 0,
            'violation_logs' => [],
            'flagged_for_cheating' => false,
            'auto_submitted_for_cheating' => false,
            'started_at' => now(),
            'expires_at' => now()->addMinutes($settings->time_limit_minutes),
        ]);
    }

    /**
     * Record a strict anti-cheat proctoring violation and optionally auto-submit when strikes exceed limit.
     *
     * @param  array<int|string, string>  $currentAnswers
     * @return array{violations_count: int, max_violations: int, flagged_for_cheating: bool, auto_submitted: bool}
     */
    public function recordViolation(
        AssessmentAttempt $attempt,
        string $type,
        string $message,
        array $currentAnswers = [],
    ): array {
        $settings = AssessmentSetting::current();
        $maxViolations = max(1, (int) $settings->max_violations);

        if ($attempt->submitted_at !== null) {
            return [
                'violations_count' => (int) $attempt->violations_count,
                'max_violations' => $maxViolations,
                'flagged_for_cheating' => (bool) $attempt->flagged_for_cheating,
                'auto_submitted' => (bool) $attempt->auto_submitted_for_cheating,
            ];
        }

        $logs = $attempt->violation_logs ?? [];
        $logs[] = [
            'type' => $type,
            'message' => $message,
            'timestamp' => now()->toIso8601String(),
        ];

        $count = count($logs);
        $flagged = $count >= $maxViolations || in_array($type, ['screenshot_attempt', 'devtools_attempt'], true);

        $attempt->update([
            'violations_count' => $count,
            'violation_logs' => $logs,
            'flagged_for_cheating' => $flagged,
        ]);

        AuditLog::query()->create([
            'user_id' => $attempt->user_id,
            'action' => 'assessment.proctoring_violation',
            'auditable_type' => AssessmentAttempt::class,
            'auditable_id' => $attempt->id,
            'metadata' => [
                'type' => $type,
                'message' => $message,
                'violations_count' => $count,
            ],
        ]);

        $autoSubmitted = false;
        if ($settings->auto_submit_on_cheat && $count >= $maxViolations) {
            $attempt->update(['auto_submitted_for_cheating' => true]);
            $this->submitAttempt($attempt, $currentAnswers, true);
            $autoSubmitted = true;
        }

        return [
            'violations_count' => $count,
            'max_violations' => $maxViolations,
            'flagged_for_cheating' => $flagged,
            'auto_submitted' => $autoSubmitted,
        ];
    }

    /**
     * Grade a candidate's submitted MCQ answers and update their pipeline stage if passed.
     *
     * @param  array<int|string, string>  $submittedAnswers
     */
    public function submitAttempt(
        AssessmentAttempt $attempt,
        array $submittedAnswers,
        bool $disqualifiedForCheating = false,
    ): AssessmentAttempt {
        if ($attempt->submitted_at !== null) {
            return $attempt;
        }

        $settings = AssessmentSetting::current();
        $questions = AssessmentQuestion::query()
            ->whereIn('id', $attempt->question_ids)
            ->get()
            ->keyBy('id');

        $scoredMarks = 0;
        $totalMarks = 0;
        $normalizedAnswers = [];

        foreach ($attempt->question_ids as $questionId) {
            /** @var AssessmentQuestion|null $question */
            $question = $questions->get($questionId);
            if ($question === null) {
                continue;
            }

            $totalMarks += (int) $question->marks;
            $rawChoice = $submittedAnswers[$questionId] ?? $submittedAnswers[(string) $questionId] ?? '';
            $choice = strtoupper(trim((string) $rawChoice));
            if (in_array($choice, ['A', 'B', 'C', 'D'], true)) {
                $normalizedAnswers[(string) $questionId] = $choice;
                if ($choice === strtoupper($question->correct_option)) {
                    $scoredMarks += (int) $question->marks;
                }
            }
        }

        $percentage = $totalMarks > 0 ? (int) round(($scoredMarks / $totalMarks) * 100) : 0;
        $passed = ! $disqualifiedForCheating && $percentage >= $settings->passing_percentage;

        $attempt->update([
            'answers' => $normalizedAnswers,
            'total_marks' => $totalMarks,
            'scored_marks' => $scoredMarks,
            'percentage' => $percentage,
            'passed' => $passed,
            'submitted_at' => now(),
        ]);

        $application = $attempt->application;
        if ($application !== null && $passed && in_array($application->stage, [ApplicationStage::Application, ApplicationStage::Screening, ApplicationStage::Assessment], true)) {
            $application->update([
                'stage' => ApplicationStage::Interview,
                'status' => ApplicationStatus::Completed,
                'next_action' => 'Schedule Interview',
                'portal_invite_token' => null,
                'portal_invite_expires_at' => null,
            ]);
        }

        if ($application !== null) {
            $this->cacheService->invalidateApplicationMetrics($application->property_id);

            $candidateName = $application->candidate !== null ? $application->candidate->fullName() : 'Candidate';
            $statusWord = $disqualifiedForCheating
                ? 'Auto-Locked (Cheating)'
                : ($passed ? 'Passed' : 'Failed');

            PortalNotification::notifyAdmin(
                "Assessment {$statusWord}: {$candidateName}",
                "{$candidateName} scored {$scoredMarks}/{$totalMarks} ({$percentage}%) for {$application->position_applied_for}.",
                $disqualifiedForCheating ? 'warning' : ($passed ? 'success' : 'info'),
                "/interviews/{$application->ulid}",
                $application->id,
            );

            $candidateHeadline = $passed
                ? 'Assessment Passed — Interview Stage Unlocked'
                : 'Assessment Completed — Results Ready';
            $candidateMessage = $passed
                ? "Congratulations! You passed the skills assessment for {$application->position_applied_for} with a score of {$scoredMarks}/{$totalMarks} ({$percentage}%). HR will schedule your interview next."
                : "You completed the skills assessment for {$application->position_applied_for} with a score of {$scoredMarks}/{$totalMarks} ({$percentage}%). Open your Candidate Portal to review your results and next steps.";

            PortalNotification::notifyCandidate(
                $application,
                $candidateHeadline,
                $candidateMessage,
                $passed ? 'success' : 'info',
                route('portal.dashboard', ['step' => $passed ? 3 : 2]),
                actionLabel: $passed ? 'View Interview Stage' : 'View Assessment Results',
                emailDetails: [
                    'Score' => "{$scoredMarks} / {$totalMarks} ({$percentage}%)",
                    'Result' => $passed ? 'Passed' : 'Did Not Pass',
                ],
            );
        }

        AuditLog::query()->create([
            'user_id' => $attempt->user_id,
            'action' => 'assessment.submitted',
            'auditable_type' => AssessmentAttempt::class,
            'auditable_id' => $attempt->id,
            'metadata' => [
                'scored_marks' => $scoredMarks,
                'total_marks' => $totalMarks,
                'percentage' => $percentage,
                'passed' => $passed,
                'violations_count' => $attempt->violations_count,
                'flagged_for_cheating' => $attempt->flagged_for_cheating,
            ],
        ]);

        return $attempt->fresh() ?? $attempt;
    }

    /**
     * Select tough (hard) + medium/easy questions randomly from the target department bank.
     *
     * @return Collection<int, AssessmentQuestion>
     */
    private function pickShuffledQuestions(AssessmentSetting $settings, ?string $department = null): Collection
    {
        $limit = max(1, (int) $settings->question_count);
        $hardTarget = (int) round($limit * ($settings->hard_percentage / 100));

        $baseQuery = AssessmentQuestion::query()->where('is_active', true);
        if ($department !== null && $department !== '') {
            $deptCount = (clone $baseQuery)->where('department', $department)->count();
            if ($deptCount > 0) {
                $baseQuery->where('department', $department);
            }
        }

        $hardQuestions = (clone $baseQuery)
            ->where('difficulty', 'hard')
            ->inRandomOrder()
            ->limit($hardTarget)
            ->get();

        $remainingNeeded = max(0, $limit - $hardQuestions->count());
        $otherQuestions = (clone $baseQuery)
            ->whereNotIn('id', $hardQuestions->pluck('id')->all())
            ->inRandomOrder()
            ->limit($remainingNeeded)
            ->get();

        $combined = $hardQuestions->concat($otherQuestions);

        return $settings->shuffle_questions ? $combined->shuffle()->values() : $combined->values();
    }
}

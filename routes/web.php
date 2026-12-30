<?php

use App\Http\Controllers\AssessmentAdminController;
use App\Http\Controllers\AtsDashboardController;
use App\Http\Controllers\CandidatePortalController;
use App\Http\Controllers\EmployeeManagementController;
use App\Http\Controllers\EmploymentApplicationController;
use App\Http\Controllers\OnboardingFormController;
use App\Http\Controllers\UserManagementController;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

Route::get('/', function (Request $request): InertiaResponse|RedirectResponse {
    /** @var User|null $user */
    $user = $request->user();
    if ($user !== null) {
        return $user->isCandidate()
            ? to_route('portal.dashboard')
            : to_route('dashboard');
    }

    return Inertia::render('auth/login', [
        'canResetPassword' => Route::has('password.request'),
        'status' => $request->session()->get('status'),
    ]);
})->name('home');

Route::redirect('apply', '/screening-form');

Route::get('screening-form', [EmploymentApplicationController::class, 'create'])
    ->name('apply.create');

Route::post('screening-form', [EmploymentApplicationController::class, 'store'])
    ->middleware('throttle:public-application')
    ->name('apply.store');

// Candidate Password Setup (one-time invite link after application approval)
Route::get('portal/setup-password/{token}', [CandidatePortalController::class, 'showSetupPassword'])
    ->name('portal.setup-password');
Route::post('portal/setup-password/{token}', [CandidatePortalController::class, 'storeSetupPassword'])
    ->name('portal.setup-password.store');

// Candidate Step-by-Step Portal (authenticated candidates & employees)
Route::middleware(['auth'])->prefix('portal')->name('portal.')->group(function (): void {
    Route::get('/', [CandidatePortalController::class, 'dashboard'])->name('dashboard');
    Route::post('profile', [CandidatePortalController::class, 'updateProfile'])->name('profile.update');
    Route::get('avatar/{user}', [CandidatePortalController::class, 'showAvatar'])->name('avatar.show');
    Route::get('notifications/live', [CandidatePortalController::class, 'liveNotifications'])->name('notifications.live');
    Route::post('notifications/read', [CandidatePortalController::class, 'markNotificationsRead'])->name('notifications.read');
    Route::post('notifications/clear', [CandidatePortalController::class, 'clearNotifications'])->name('notifications.clear');
    Route::post('assessment/start', [CandidatePortalController::class, 'startAssessment'])->name('assessment.start');
    Route::get('assessment/{attempt:ulid}', [CandidatePortalController::class, 'showAssessment'])->name('assessment.show');
    Route::post('assessment/{attempt:ulid}/save', [CandidatePortalController::class, 'saveAnswers'])->name('assessment.save');
    Route::post('assessment/{attempt:ulid}/violation', [CandidatePortalController::class, 'logViolation'])->name('assessment.violation');
    Route::post('assessment/{attempt:ulid}/submit', [CandidatePortalController::class, 'submitAssessment'])->name('assessment.submit');
    Route::post('offer/approve', [CandidatePortalController::class, 'approveOffer'])->name('offer.approve');
    Route::post('documents', [CandidatePortalController::class, 'uploadDocument'])->name('documents.upload');
    Route::get('documents/{document:ulid}/view', [CandidatePortalController::class, 'viewDocument'])->name('documents.view');
    Route::get('documents/{document:ulid}/download', [CandidatePortalController::class, 'downloadDocument'])->name('documents.download');
    Route::get('offer-letters/{offer:ulid}/logo', [CandidatePortalController::class, 'showOfferLogo'])->name('offers.logo');
    Route::get('offer-letters/{offer:ulid}/attachment', [CandidatePortalController::class, 'viewOfferAttachment'])->name('offers.attachment');
    Route::get('offer-letters/{offer:ulid}/document', [CandidatePortalController::class, 'printOfferLetter'])->name('offers.document');
    Route::get('onboarding-forms/{formKey}', [OnboardingFormController::class, 'portalShow'])->name('onboarding-forms.show');
    Route::post('onboarding-forms/{formKey}', [OnboardingFormController::class, 'portalSave'])->name('onboarding-forms.save');
});

Route::middleware(['auth', 'verified', 'can:access-ats'])->group(function () {
    Route::get('dashboard', [AtsDashboardController::class, 'dashboard'])->name('dashboard');
    Route::get('notifications/live', [AtsDashboardController::class, 'liveNotifications'])->name('ats.notifications.live');
    Route::post('notifications/read', [AtsDashboardController::class, 'markNotificationsRead'])->name('ats.notifications.read');
    Route::get('workforce-planning', [AtsDashboardController::class, 'workforcePlanning'])->name('ats.workforce-planning');
    Route::post('properties', [AtsDashboardController::class, 'storeProperty'])->name('ats.properties.store');
    Route::patch('properties/{property}', [AtsDashboardController::class, 'updateProperty'])->name('ats.properties.update');
    Route::patch('properties/{property}/toggle', [AtsDashboardController::class, 'togglePropertyStatus'])->name('ats.properties.toggle');
    Route::delete('properties/{property}', [AtsDashboardController::class, 'destroyProperty'])->name('ats.properties.destroy');
    Route::get('properties/{property}/image', [AtsDashboardController::class, 'showPropertyImage'])->name('ats.properties.image');
    Route::get('job-openings', [AtsDashboardController::class, 'jobOpenings'])->name('ats.job-openings');
    Route::post('job-openings', [AtsDashboardController::class, 'storeJobOpening'])->name('ats.job-openings.store');
    Route::patch('job-openings/{requisition:ulid}', [AtsDashboardController::class, 'updateJobOpening'])->name('ats.job-openings.update');
    Route::patch('job-openings/{requisition:ulid}/toggle', [AtsDashboardController::class, 'toggleJobOpeningStatus'])->name('ats.job-openings.toggle');
    Route::delete('job-openings/{requisition:ulid}', [AtsDashboardController::class, 'destroyJobOpening'])->name('ats.job-openings.destroy');

    // Admin Assessment Control Center (30-mark MCQ bank, timer, CSV import/export, approve & invite)
    Route::get('assessments', [AtsDashboardController::class, 'assessments'])->name('ats.assessments');
    Route::post('assessments/settings', [AssessmentAdminController::class, 'updateSettings'])->name('ats.assessments.settings');
    Route::post('assessments/questions', [AssessmentAdminController::class, 'storeQuestion'])->name('ats.assessments.questions.store');
    Route::patch('assessments/questions/{question}', [AssessmentAdminController::class, 'updateQuestion'])->name('ats.assessments.questions.update');
    Route::delete('assessments/questions/{question}', [AssessmentAdminController::class, 'destroyQuestion'])->name('ats.assessments.questions.destroy');
    Route::post('assessments/questions/import', [AssessmentAdminController::class, 'importCsv'])->name('ats.assessments.questions.import');
    Route::get('assessments/questions/export', [AssessmentAdminController::class, 'exportCsv'])->name('ats.assessments.questions.export');
    Route::post('applications/{application:ulid}/approve-invite', [AssessmentAdminController::class, 'approveAndInvite'])->name('ats.applications.approve-invite');

    Route::patch('applications/{application:ulid}/stage', [AtsDashboardController::class, 'updateStage'])->name('ats.applications.stage');
    Route::get('applications/{application:ulid}/pdf', [AtsDashboardController::class, 'viewApplicationPdf'])->name('ats.applications.pdf');
    Route::get('applications/{application:ulid}/resume', [AtsDashboardController::class, 'downloadResume'])->name('ats.applications.resume');
    Route::delete('applications/{application:ulid}', [AtsDashboardController::class, 'destroyApplication'])->name('ats.applications.destroy');
    Route::post('applications/{application:ulid}/interviews', [AtsDashboardController::class, 'scheduleInterview'])->name('ats.interviews.schedule');
    Route::post('applications/{application:ulid}/offer-letter', [AtsDashboardController::class, 'storeOfferLetter'])->name('ats.offer-letter.store');
    Route::patch('applications/{application:ulid}/required-documents', [AtsDashboardController::class, 'updateRequiredDocuments'])->name('ats.applications.required-documents');
    Route::post('applications/{application:ulid}/onboarding-reminder', [AtsDashboardController::class, 'sendOnboardingReminder'])->name('ats.applications.onboarding-reminder');
    Route::get('applications/{application:ulid}/onboarding-forms/{formKey}', [OnboardingFormController::class, 'staffShow'])->name('ats.onboarding-forms.show');
    Route::post('applications/{application:ulid}/onboarding-forms/{formKey}/employer-sign', [OnboardingFormController::class, 'staffEmployerSign'])->name('ats.onboarding-forms.employer-sign');
    Route::patch('applications/{application:ulid}/onboarding-forms/{formKey}/status', [OnboardingFormController::class, 'staffUpdateStatus'])->name('ats.onboarding-forms.status');
    Route::patch('interviews/{interview:ulid}/evaluate', [AtsDashboardController::class, 'evaluateInterview'])->name('ats.interviews.evaluate');
    Route::patch('documents/{document:ulid}/status', [AtsDashboardController::class, 'updateDocumentStatus'])->name('ats.documents.status');
    Route::get('interviews/{application:ulid?}', [AtsDashboardController::class, 'interviews'])->name('ats.interviews');
    Route::get('offers', [AtsDashboardController::class, 'offers'])->name('ats.offers');
    Route::get('onboarding', [AtsDashboardController::class, 'onboarding'])->name('ats.onboarding');
    Route::get('onboarding/checklist/{application:ulid?}', [AtsDashboardController::class, 'onboardingChecklist'])->name('ats.onboarding.checklist');
    Route::get('employees', [AtsDashboardController::class, 'employees'])->name('ats.employees');
    Route::get('employees/profiles/{application:ulid?}', [EmployeeManagementController::class, 'profiles'])->name('ats.employees.profiles');
    Route::get('employees/property-assignments', [EmployeeManagementController::class, 'propertyAssignments'])->name('ats.employees.property-assignments');
    Route::get('employees/attendance', [EmployeeManagementController::class, 'attendance'])->name('ats.employees.attendance');
    Route::get('employees/time-off', [EmployeeManagementController::class, 'timeOff'])->name('ats.employees.time-off');
    Route::get('employees/training', [EmployeeManagementController::class, 'training'])->name('ats.employees.training');
    Route::get('employees/performance', [EmployeeManagementController::class, 'performance'])->name('ats.employees.performance');
    Route::get('employees/documents', [EmployeeManagementController::class, 'documents'])->name('ats.employees.documents');

    Route::patch('employees/{application:ulid}/profile', [EmployeeManagementController::class, 'updateProfile'])->name('ats.employees.profile.update');
    Route::post('employees/{application:ulid}/message', [EmployeeManagementController::class, 'sendMessage'])->name('ats.employees.message');
    Route::post('employees/{application:ulid}/documents', [EmployeeManagementController::class, 'uploadDocument'])->name('ats.employees.documents.upload');
    Route::post('employees/trainings', [EmployeeManagementController::class, 'storeTraining'])->name('ats.employees.trainings.store');
    Route::patch('employees/trainings/{training:ulid}', [EmployeeManagementController::class, 'updateTrainingStatus'])->name('ats.employees.trainings.update');
    Route::post('employees/time-off', [EmployeeManagementController::class, 'storeTimeOff'])->name('ats.employees.time-off.store');
    Route::patch('employees/time-off/{timeOff:ulid}', [EmployeeManagementController::class, 'reviewTimeOff'])->name('ats.employees.time-off.review');
    Route::post('employees/attendance', [EmployeeManagementController::class, 'storeAttendance'])->name('ats.employees.attendance.store');
    Route::post('employees/performance', [EmployeeManagementController::class, 'storePerformance'])->name('ats.employees.performance.store');

    Route::get('hr-operations', [AtsDashboardController::class, 'hrOperations'])->name('ats.hr-operations');
    Route::get('offboarding', [AtsDashboardController::class, 'offboarding'])->name('ats.offboarding');
    Route::get('users', [UserManagementController::class, 'index'])->name('ats.users');
    Route::post('users', [UserManagementController::class, 'store'])->name('ats.users.store');
    Route::patch('users/{user}', [UserManagementController::class, 'update'])->name('ats.users.update');
    Route::patch('users/{user}/password', [UserManagementController::class, 'updatePassword'])->name('ats.users.password');
    Route::delete('users/{user}', [UserManagementController::class, 'destroy'])->name('ats.users.destroy');
    Route::get('permissions', [AtsDashboardController::class, 'settingsPermissions'])->name('ats.permissions');
    Route::patch('permissions/email-notifications', [AtsDashboardController::class, 'updateEmailNotificationSettings'])->name('ats.permissions.email-notifications');
    Route::patch('permissions/indeed', [AtsDashboardController::class, 'updateIndeedIntegration'])->name('ats.permissions.indeed.update');
    Route::post('portal-integrations', [AtsDashboardController::class, 'storePortalIntegration'])->name('ats.portals.store');
    Route::patch('portal-integrations/{portal}/toggle', [AtsDashboardController::class, 'togglePortalIntegration'])->name('ats.portals.toggle');
});

require __DIR__.'/settings.php';

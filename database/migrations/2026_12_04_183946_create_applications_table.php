<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('candidate_id')->constrained()->cascadeOnDelete();
            $table->foreignId('job_requisition_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('property_id')->nullable()->constrained()->nullOnDelete();

            // Pipeline & Portal Attribution
            $table->string('company_name')->default('Navkar | Excel Residential');
            $table->string('position_applied_for');
            $table->string('stage', 32)->default('application')->index();
            $table->string('status', 32)->default('new')->index();
            $table->string('source_portal', 64)->default('career_site')->index();
            $table->string('external_application_id')->nullable();
            $table->string('how_heard_about_company')->nullable();
            $table->string('next_action')->nullable();
            $table->date('next_action_date')->nullable();

            // Page 1-2: Personal Data, Availability & Work Authorization
            $table->string('salary_expectations')->nullable();
            $table->boolean('is_under_18')->default(false);
            $table->unsignedTinyInteger('age_if_under_18')->nullable();
            $table->boolean('has_schedule_restrictions')->default(false);
            $table->text('schedule_restrictions_explanation')->nullable();
            $table->boolean('available_out_of_town')->default(false);
            $table->boolean('willing_to_work_overtime')->default(false);
            $table->date('available_start_date')->nullable();
            $table->boolean('worked_for_company_before')->default(false);
            $table->string('previous_company_dates')->nullable();
            $table->boolean('legally_authorized_us')->default(true);
            $table->boolean('requires_visa_sponsorship')->default(false);

            // Page 2: Driving Record (license number encrypted at rest via model cast)
            $table->boolean('has_valid_drivers_license')->nullable();
            $table->string('drivers_license_state', 32)->nullable();
            $table->text('drivers_license_number')->nullable();
            $table->boolean('has_traffic_violations')->nullable();
            $table->text('traffic_violations_explanation')->nullable();
            $table->boolean('has_reliable_vehicle')->nullable();
            $table->boolean('has_california_insurance')->nullable();
            $table->text('other_remarks')->nullable();

            // Page 4: Conduct, Performance & Restrictive Covenants
            $table->boolean('ever_discharged_or_resigned')->default(false);
            $table->text('discharged_explanation')->nullable();
            $table->boolean('disciplinary_action_last_12_months')->default(false);
            $table->text('disciplinary_explanation')->nullable();
            $table->boolean('performance_eval_last_12_months')->default(false);
            $table->string('performance_eval_score_details')->nullable();
            $table->boolean('has_non_compete_agreement')->default(false);
            $table->text('non_compete_explanation')->nullable();

            // Page 5: Military Service (Optional)
            $table->string('military_branch')->nullable();
            $table->string('military_duration')->nullable();
            $table->string('military_rank_at_discharge')->nullable();
            $table->date('military_discharge_date')->nullable();
            $table->text('military_relevant_skills')->nullable();

            // Resume & Attachments (private disk)
            $table->string('resume_disk')->nullable();
            $table->string('resume_path')->nullable();
            $table->string('resume_original_name')->nullable();

            // Page 5-6: Applicant Acknowledgment & Auditable E-Signature
            $table->boolean('california_waive_public_records')->default(false);
            $table->boolean('acknowledgment_accepted')->default(false);
            $table->string('applicant_signature')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->string('signature_ip', 45)->nullable();
            $table->string('signature_user_agent')->nullable();
            $table->string('acknowledgment_hash', 64)->nullable();

            $table->json('raw_portal_metadata')->nullable();
            $table->timestamps();

            $table->unique(['source_portal', 'external_application_id'], 'applications_portal_external_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};

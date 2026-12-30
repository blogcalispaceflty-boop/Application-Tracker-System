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
        Schema::create('onboarding_form_submissions', function (Blueprint $table): void {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->string('form_key', 64);
            $table->string('variant', 32)->default('employee');
            $table->string('document_type', 64)->index();
            $table->string('status', 32)->default('draft');

            // Employee (candidate) portion — encrypted at rest because it contains SSN / DOB / contacts.
            $table->text('employee_data')->nullable();
            $table->longText('employee_signature_data')->nullable();
            $table->string('employee_signed_name')->nullable();
            $table->timestamp('employee_signed_at')->nullable();
            $table->string('employee_signature_ip', 45)->nullable();
            $table->string('employee_signature_user_agent')->nullable();

            // Employer (HR / company) portion.
            $table->text('employer_data')->nullable();
            $table->longText('employer_signature_data')->nullable();
            $table->string('employer_signed_name')->nullable();
            $table->foreignId('employer_signed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('employer_signed_at')->nullable();

            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->string('review_note', 500)->nullable();
            $table->timestamps();

            $table->unique(['application_id', 'document_type']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('onboarding_form_submissions');
    }
};

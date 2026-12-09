<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->after('candidate_id')->constrained()->nullOnDelete();
            $table->string('portal_invite_token', 80)->nullable()->unique()->after('external_application_id');
            $table->timestamp('portal_invite_expires_at')->nullable()->after('portal_invite_token');
            $table->timestamp('offer_approved_by_candidate_at')->nullable()->after('signed_at');
            $table->string('offer_signature', 150)->nullable()->after('offer_approved_by_candidate_at');
        });

        Schema::create('assessment_settings', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('total_marks')->default(30);
            $table->unsignedSmallInteger('question_count')->default(30);
            $table->unsignedSmallInteger('time_limit_minutes')->default(30);
            $table->unsignedTinyInteger('passing_percentage')->default(70);
            $table->unsignedTinyInteger('hard_percentage')->default(40);
            $table->boolean('shuffle_questions')->default(true);
            $table->boolean('shuffle_options')->default(true);
            $table->timestamps();
        });

        Schema::create('assessment_questions', function (Blueprint $table) {
            $table->id();
            $table->string('category', 100)->default('General')->index();
            $table->string('difficulty', 16)->default('medium')->index(); // easy, medium, hard
            $table->text('question_text');
            $table->string('option_a');
            $table->string('option_b');
            $table->string('option_c');
            $table->string('option_d');
            $table->string('correct_option', 1); // A, B, C, D
            $table->unsignedTinyInteger('marks')->default(1);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('assessment_attempts', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->json('question_ids');
            $table->json('option_orders')->nullable();
            $table->json('answers')->nullable();
            $table->unsignedSmallInteger('total_marks')->default(30);
            $table->unsignedSmallInteger('scored_marks')->default(0);
            $table->unsignedTinyInteger('percentage')->default(0);
            $table->boolean('passed')->default(false);
            $table->timestamp('started_at');
            $table->timestamp('expires_at');
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('candidate_documents', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('document_type', 64)->index();
            $table->string('original_name');
            $table->string('disk', 32)->default('local');
            $table->string('path');
            $table->string('status', 32)->default('submitted');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidate_documents');
        Schema::dropIfExists('assessment_attempts');
        Schema::dropIfExists('assessment_questions');
        Schema::dropIfExists('assessment_settings');

        Schema::table('applications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
            $table->dropColumn([
                'portal_invite_token',
                'portal_invite_expires_at',
                'offer_approved_by_candidate_at',
                'offer_signature',
            ]);
        });
    }
};

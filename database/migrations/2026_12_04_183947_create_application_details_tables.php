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
        Schema::create('application_educations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->string('level', 64); // high_school, college_university, technical_ged, licenses_certifications
            $table->string('institution_name_location');
            $table->boolean('graduated')->nullable();
            $table->string('credits_earned', 64)->nullable();
            $table->string('degree_type')->nullable();
            $table->string('major')->nullable();
            $table->string('minor')->nullable();
            $table->string('gpa', 32)->nullable();
            $table->timestamps();
        });

        Schema::create('application_employments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->string('company_name');
            $table->string('telephone', 40)->nullable();
            $table->string('address')->nullable();
            $table->string('supervisor_name')->nullable();
            $table->boolean('may_contact')->default(true);
            $table->string('employed_from', 32)->nullable();
            $table->string('employed_to', 32)->nullable();
            $table->string('last_job_title');
            $table->text('key_accomplishments')->nullable();
            $table->text('reason_for_leaving')->nullable();
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('application_references', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('address')->nullable();
            $table->string('phone', 40);
            $table->string('relationship');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('application_references');
        Schema::dropIfExists('application_employments');
        Schema::dropIfExists('application_educations');
    }
};

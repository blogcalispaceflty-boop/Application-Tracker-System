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
        Schema::create('interviews', function (Blueprint $table): void {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('scheduled_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('interview_type', 32); // in_person | video
            $table->dateTime('scheduled_at');
            $table->string('location_or_link', 500);
            $table->string('interviewer_name', 150);
            $table->text('instructions')->nullable();
            $table->string('status', 32)->default('scheduled'); // scheduled | completed | cancelled
            $table->unsignedTinyInteger('rating')->nullable(); // 1..5 stars
            $table->string('recommendation', 32)->nullable(); // strong_hire | hire | hold | reject
            $table->text('hr_notes')->nullable();
            $table->timestamp('evaluated_at')->nullable();
            $table->timestamps();

            $table->index(['application_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('interviews');
    }
};

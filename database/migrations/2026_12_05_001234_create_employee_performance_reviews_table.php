<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_performance_reviews', function (Blueprint $table): void {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained('applications')->cascadeOnDelete();
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('review_period', 60);
            $table->unsignedTinyInteger('rating')->default(4);
            $table->string('status', 30)->default('submitted');
            $table->text('summary');
            $table->text('goals')->nullable();
            $table->date('reviewed_at')->nullable();
            $table->timestamps();

            $table->index(['application_id', 'reviewed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_performance_reviews');
    }
};

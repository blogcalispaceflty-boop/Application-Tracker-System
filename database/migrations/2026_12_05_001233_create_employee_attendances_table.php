<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_attendances', function (Blueprint $table): void {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained('applications')->cascadeOnDelete();
            $table->date('work_date');
            $table->string('clock_in', 20)->nullable();
            $table->string('clock_out', 20)->nullable();
            $table->decimal('hours_worked', 5, 2)->default(0);
            $table->string('status', 30)->default('present');
            $table->string('notes', 255)->nullable();
            $table->timestamps();

            $table->index(['application_id', 'work_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_attendances');
    }
};

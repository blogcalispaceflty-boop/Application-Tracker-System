<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('applications', function (Blueprint $table): void {
            $table->string('department', 120)->nullable()->after('position_applied_for');
            $table->string('reports_to', 150)->nullable()->after('department');
            $table->string('work_location', 180)->nullable()->after('reports_to');
            $table->date('hired_at')->nullable()->after('work_location');
            $table->text('hr_notes')->nullable()->after('hired_at');
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table): void {
            $table->dropColumn(['department', 'reports_to', 'work_location', 'hired_at', 'hr_notes']);
        });
    }
};

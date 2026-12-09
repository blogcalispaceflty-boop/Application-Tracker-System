<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assessment_questions', function (Blueprint $table): void {
            $table->string('department', 120)->default('General')->after('id')->index();
        });

        Schema::table('assessment_settings', function (Blueprint $table): void {
            $table->unsignedInteger('max_violations')->default(3)->after('shuffle_options');
            $table->boolean('auto_submit_on_cheat')->default(true)->after('max_violations');
            $table->boolean('strict_proctoring')->default(true)->after('auto_submit_on_cheat');
        });

        Schema::table('assessment_attempts', function (Blueprint $table): void {
            $table->string('department', 120)->nullable()->after('user_id');
            $table->unsignedInteger('violations_count')->default(0)->after('passed');
            $table->json('violation_logs')->nullable()->after('violations_count');
            $table->boolean('flagged_for_cheating')->default(false)->after('violation_logs');
            $table->boolean('auto_submitted_for_cheating')->default(false)->after('flagged_for_cheating');
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('phone', 40)->nullable()->after('role');
            $table->string('avatar_path', 255)->nullable()->after('phone');
            $table->string('address', 255)->nullable()->after('avatar_path');
            $table->string('city', 100)->nullable()->after('address');
            $table->string('state', 60)->nullable()->after('city');
            $table->string('zip_code', 20)->nullable()->after('state');
            $table->string('emergency_contact_name', 120)->nullable()->after('zip_code');
            $table->string('emergency_contact_phone', 40)->nullable()->after('emergency_contact_name');
            $table->text('bio')->nullable()->after('emergency_contact_phone');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'phone',
                'avatar_path',
                'address',
                'city',
                'state',
                'zip_code',
                'emergency_contact_name',
                'emergency_contact_phone',
                'bio',
            ]);
        });

        Schema::table('assessment_attempts', function (Blueprint $table): void {
            $table->dropColumn([
                'department',
                'violations_count',
                'violation_logs',
                'flagged_for_cheating',
                'auto_submitted_for_cheating',
            ]);
        });

        Schema::table('assessment_settings', function (Blueprint $table): void {
            $table->dropColumn([
                'max_violations',
                'auto_submit_on_cheat',
                'strict_proctoring',
            ]);
        });

        Schema::table('assessment_questions', function (Blueprint $table): void {
            $table->dropColumn(['department']);
        });
    }
};

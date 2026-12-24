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
        Schema::table('applications', function (Blueprint $table) {
            $table->longText('applicant_signature_data')->nullable()->after('applicant_signature');
        });

        Schema::table('offer_letters', function (Blueprint $table) {
            $table->longText('hr_signature_data')->nullable()->after('hr_signer_title');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn('applicant_signature_data');
        });

        Schema::table('offer_letters', function (Blueprint $table) {
            $table->dropColumn('hr_signature_data');
        });
    }
};

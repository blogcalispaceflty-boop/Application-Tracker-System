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
        Schema::create('offer_letters', function (Blueprint $table): void {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('company_name', 150);
            $table->string('company_address', 255)->nullable();
            $table->string('company_logo_path', 500)->nullable();
            $table->string('candidate_name', 150);
            $table->string('position_title', 150);
            $table->string('property_name', 150)->nullable();
            $table->string('employment_type', 64)->default('Full-time');
            $table->string('compensation', 120);
            $table->string('pay_frequency', 64)->default('Annual');
            $table->date('start_date')->nullable();
            $table->date('expiration_date')->nullable();
            $table->string('reporting_to', 150)->nullable();
            $table->text('benefits_summary')->nullable();
            $table->longText('letter_body');
            $table->string('hr_signer_name', 150)->nullable();
            $table->string('hr_signer_title', 150)->nullable();
            $table->string('attachment_disk', 32)->nullable();
            $table->string('attachment_path', 500)->nullable();
            $table->string('attachment_original_name', 255)->nullable();
            $table->string('status', 32)->default('sent'); // sent | signed | declined
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->string('signature_type', 32)->nullable(); // drawn | typed
            $table->string('signature_name', 150)->nullable();
            $table->longText('signature_data')->nullable();
            $table->string('signature_ip', 64)->nullable();
            $table->string('signature_hash', 128)->nullable();
            $table->timestamps();

            $table->index(['application_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('offer_letters');
    }
};

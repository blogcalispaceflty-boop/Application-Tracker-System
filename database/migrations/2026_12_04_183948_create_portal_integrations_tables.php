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
        Schema::create('portal_integrations', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->string('slug', 64)->unique(); // indeed, linkedin, ziprecruiter, career_site
            $table->string('name');
            $table->string('driver', 64)->default('generic');
            $table->text('webhook_secret'); // encrypted at rest
            $table->boolean('is_active')->default(true)->index();
            $table->json('settings')->nullable();
            $table->timestamp('last_received_at')->nullable();
            $table->timestamps();
        });

        Schema::create('portal_webhook_logs', function (Blueprint $table) {
            $table->id();
            $table->ulid('ulid')->unique();
            $table->foreignId('portal_integration_id')->nullable()->constrained()->nullOnDelete();
            $table->string('portal_slug', 64)->index();
            $table->string('external_id')->nullable()->index();
            $table->string('status', 32)->default('received')->index(); // received, processed, duplicate, failed
            $table->string('request_ip', 45)->nullable();
            $table->json('headers')->nullable();
            $table->json('payload');
            $table->foreignId('application_id')->nullable()->constrained()->nullOnDelete();
            $table->text('error_message')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('portal_webhook_logs');
        Schema::dropIfExists('portal_integrations');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_requisition_property', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('job_requisition_id')->constrained('job_requisitions')->cascadeOnDelete();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['job_requisition_id', 'property_id'], 'job_req_property_unique');
        });

        $now = now();
        $rows = DB::table('job_requisitions')
            ->whereNotNull('property_id')
            ->select(['id', 'property_id'])
            ->get()
            ->map(static fn (object $row): array => [
                'job_requisition_id' => $row->id,
                'property_id' => $row->property_id,
                'created_at' => $now,
                'updated_at' => $now,
            ])
            ->all();

        if ($rows !== []) {
            DB::table('job_requisition_property')->insertOrIgnore($rows);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('job_requisition_property');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('candidate_pairs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained('elections')->cascadeOnDelete();
            $table->foreignId('owner_user_id')->constrained('users')->cascadeOnDelete();
            $table->string('scope', 20)->default('bem')->index();
            $table->string('department_name', 120)->nullable()->index();
            $table->unsignedInteger('ballot_number')->nullable();
            $table->string('pair_name', 140)->nullable();
            $table->string('president_name', 120);
            $table->string('president_nim', 40)->nullable();
            $table->string('president_batch', 10)->nullable();
            $table->string('president_program', 120)->nullable();
            $table->string('president_department', 120)->nullable();
            $table->string('vice_president_name', 120);
            $table->string('vice_president_nim', 40)->nullable();
            $table->string('vice_president_batch', 10)->nullable();
            $table->string('vice_president_program', 120)->nullable();
            $table->string('vice_president_department', 120)->nullable();
            $table->string('photo_path', 255)->nullable();
            $table->text('vision')->nullable();
            $table->json('missions')->nullable();
            $table->json('work_programs')->nullable();
            $table->string('registration_status', 30)->default('draft')->index();
            $table->text('verification_notes')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('candidate_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('candidate_pair_id')->constrained('candidate_pairs')->cascadeOnDelete();
            $table->string('document_type', 60);
            $table->string('original_filename', 255);
            $table->string('stored_path', 255);
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('file_size');
            $table->string('review_status', 30)->default('pending');
            $table->text('review_note')->nullable();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('candidate_documents');
        Schema::dropIfExists('candidate_pairs');
    }
};

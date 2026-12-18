<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('elections', function (Blueprint $table) {
            $table->id();
            $table->string('title', 160);
            $table->string('period_label', 60);
            $table->string('theme_title', 255);
            $table->timestamp('voting_start_at')->nullable();
            $table->timestamp('voting_end_at')->nullable();
            $table->boolean('is_voting_open')->default(false);
            $table->boolean('is_results_published')->default(false);
            $table->timestamp('results_published_at')->nullable();
            $table->foreignId('results_published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('scheduled_announcement_at')->nullable();
            $table->text('official_note')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('election_stages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained('elections')->cascadeOnDelete();
            $table->unsignedInteger('order_number');
            $table->string('title', 140);
            $table->string('period_label', 80);
            $table->timestamp('start_at')->nullable();
            $table->timestamp('end_at')->nullable();
            $table->text('description')->nullable();
            $table->string('status', 20)->default('upcoming')->index();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('election_stages');
        Schema::dropIfExists('elections');
    }
};

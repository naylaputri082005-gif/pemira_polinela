<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug', 200)->unique();
            $table->string('category', 60)->index();
            $table->text('summary');
            $table->json('content');
            $table->string('published_by_name', 120);
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_pinned')->default(false);
            $table->boolean('is_published')->default(true)->index();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('documentations', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('category', 60)->index();
            $table->string('date_label', 60);
            $table->string('location', 160);
            $table->text('description');
            $table->string('cover_image_path', 255)->nullable();
            $table->json('gallery_paths')->nullable();
            $table->unsignedInteger('photo_count')->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_published')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 32)->unique();
            $table->string('reporter_name', 120)->nullable();
            $table->string('nim', 40)->nullable();
            $table->string('email', 160);
            $table->string('category', 60)->index();
            $table->string('subject', 180);
            $table->text('message');
            $table->boolean('is_anonymous')->default(false);
            $table->string('status', 30)->default('open')->index();
            $table->text('resolution_note')->nullable();
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('handled_at')->nullable();
            $table->timestamps();
        });

        Schema::create('committee_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 180);
            $table->string('category', 60);
            $table->text('summary');
            $table->string('status', 30)->default('submitted');
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('actor_role', 40)->nullable();
            $table->string('action', 100)->index();
            $table->string('target_type', 80)->nullable();
            $table->unsignedBigInteger('target_id')->nullable();
            $table->json('metadata')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down()
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('committee_reports');
        Schema::dropIfExists('complaints');
        Schema::dropIfExists('documentations');
        Schema::dropIfExists('announcements');
    }
};

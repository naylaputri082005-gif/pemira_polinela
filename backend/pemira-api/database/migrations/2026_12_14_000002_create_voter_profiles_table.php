<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('voter_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained('elections')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->boolean('is_eligible')->default(true)->index();
            $table->boolean('has_voted')->default(false)->index();
            $table->timestamp('voted_at')->nullable();
            $table->string('participation_receipt', 64)->nullable()->unique();
            $table->timestamps();

            $table->unique(['election_id', 'user_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('voter_profiles');
    }
};

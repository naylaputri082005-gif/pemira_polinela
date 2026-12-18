<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel ballots secara struktural memisahkan suara dari identitas pemilih.
     * Tidak ada kolom user_id ataupun voter_profile_id di tabel ini.
     */
    public function up()
    {
        Schema::create('ballots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('election_id')->constrained('elections')->cascadeOnDelete();
            $table->foreignId('candidate_pair_id')->constrained('candidate_pairs')->restrictOnDelete();
            $table->string('cast_hash', 64)->unique();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['election_id', 'candidate_pair_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('ballots');
    }
};

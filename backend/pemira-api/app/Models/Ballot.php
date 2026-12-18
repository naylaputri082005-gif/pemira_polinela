<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Surat suara anonim tanpa kolom identitas pemilih.
 */
class Ballot extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'election_id',
        'candidate_pair_id',
        'cast_hash',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function election(): BelongsTo
    {
        return $this->belongsTo(Election::class);
    }

    public function candidatePair(): BelongsTo
    {
        return $this->belongsTo(CandidatePair::class);
    }
}

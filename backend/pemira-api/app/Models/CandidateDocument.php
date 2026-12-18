<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CandidateDocument extends Model
{
    protected $fillable = [
        'candidate_pair_id',
        'document_type',
        'original_filename',
        'stored_path',
        'mime_type',
        'file_size',
        'review_status',
        'review_note',
        'reviewed_by',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    public function candidatePair(): BelongsTo
    {
        return $this->belongsTo(CandidatePair::class);
    }
}

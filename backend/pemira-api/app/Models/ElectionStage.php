<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ElectionStage extends Model
{
    protected $fillable = [
        'election_id',
        'order_number',
        'title',
        'period_label',
        'start_at',
        'end_at',
        'description',
        'status',
    ];

    protected $casts = [
        'order_number' => 'integer',
        'start_at' => 'datetime',
        'end_at' => 'datetime',
    ];

    public function election(): BelongsTo
    {
        return $this->belongsTo(Election::class);
    }
}

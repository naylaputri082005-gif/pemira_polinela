<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Complaint extends Model
{
    protected $fillable = [
        'ticket_code',
        'reporter_name',
        'nim',
        'email',
        'category',
        'subject',
        'message',
        'is_anonymous',
        'status',
        'resolution_note',
        'handled_by',
        'handled_at',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'handled_at' => 'datetime',
    ];
}

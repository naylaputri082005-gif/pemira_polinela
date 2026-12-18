<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'category',
        'summary',
        'content',
        'published_by_name',
        'author_id',
        'is_pinned',
        'is_published',
        'published_at',
    ];

    protected $casts = [
        'content' => 'array',
        'is_pinned' => 'boolean',
        'is_published' => 'boolean',
        'published_at' => 'datetime',
    ];
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Documentation extends Model
{
    protected $fillable = [
        'title',
        'category',
        'date_label',
        'location',
        'description',
        'cover_image_path',
        'gallery_paths',
        'photo_count',
        'created_by',
        'is_published',
    ];

    protected $casts = [
        'gallery_paths' => 'array',
        'photo_count' => 'integer',
        'is_published' => 'boolean',
    ];
}

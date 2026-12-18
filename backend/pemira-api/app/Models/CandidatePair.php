<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CandidatePair extends Model
{
    public const STATUS_DRAFT = 'draft';
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_REVISION_REQUIRED = 'revision_required';
    public const STATUS_VERIFIED = 'verified';
    public const STATUS_APPROVED = 'approved';
    public const STATUS_REJECTED = 'rejected';

    protected $fillable = [
        'election_id',
        'owner_user_id',
        'scope',
        'department_name',
        'ballot_number',
        'pair_name',
        'president_name',
        'president_nim',
        'president_batch',
        'president_program',
        'president_department',
        'vice_president_name',
        'vice_president_nim',
        'vice_president_batch',
        'vice_president_program',
        'vice_president_department',
        'photo_path',
        'vision',
        'missions',
        'work_programs',
        'registration_status',
        'verification_notes',
        'verified_by',
        'verified_at',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'ballot_number' => 'integer',
        'missions' => 'array',
        'work_programs' => 'array',
        'verified_at' => 'datetime',
        'approved_at' => 'datetime',
    ];

    public function election(): BelongsTo
    {
        return $this->belongsTo(Election::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(CandidateDocument::class);
    }

    public function ballots(): HasMany
    {
        return $this->hasMany(Ballot::class);
    }
}

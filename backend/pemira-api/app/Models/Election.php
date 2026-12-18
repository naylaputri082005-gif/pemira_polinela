<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Election extends Model
{
    protected $fillable = [
        'title',
        'period_label',
        'theme_title',
        'voting_start_at',
        'voting_end_at',
        'is_voting_open',
        'is_results_published',
        'results_published_at',
        'results_published_by',
        'scheduled_announcement_at',
        'official_note',
        'is_active',
    ];

    protected $casts = [
        'voting_start_at' => 'datetime',
        'voting_end_at' => 'datetime',
        'is_voting_open' => 'boolean',
        'is_results_published' => 'boolean',
        'results_published_at' => 'datetime',
        'scheduled_announcement_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function stages(): HasMany
    {
        return $this->hasMany(ElectionStage::class)->orderBy('order_number');
    }

    public function candidatePairs(): HasMany
    {
        return $this->hasMany(CandidatePair::class);
    }

    public function voterProfiles(): HasMany
    {
        return $this->hasMany(VoterProfile::class);
    }

    public function ballots(): HasMany
    {
        return $this->hasMany(Ballot::class);
    }

    public function isVotingCurrentlyOpen(): bool
    {
        if (! $this->is_active || ! $this->is_voting_open) {
            return false;
        }

        $now = now();
        if ($this->voting_start_at && $now->lt($this->voting_start_at)) {
            return false;
        }
        if ($this->voting_end_at && $now->gt($this->voting_end_at)) {
            return false;
        }

        return true;
    }
}

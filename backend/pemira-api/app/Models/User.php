<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'role_id',
        'name',
        'email',
        'nim_or_nip',
        'department',
        'study_program',
        'batch_year',
        'is_active',
        'last_login_at',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'email_verified_at' => 'datetime',
        'last_login_at' => 'datetime',
    ];

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function voterProfiles(): HasMany
    {
        return $this->hasMany(VoterProfile::class);
    }

    public function candidatePair(): HasOne
    {
        return $this->hasOne(CandidatePair::class, 'owner_user_id');
    }

    public function hasRole(string ...$roleSlugs): bool
    {
        $slug = $this->role?->slug;
        return $slug !== null && in_array($slug, $roleSlugs, true);
    }

    public function hasPermission(string $permissionSlug): bool
    {
        $role = $this->role;
        if (! $role) {
            return false;
        }

        return $role->permissions()->where('slug', $permissionSlug)->exists();
    }
}

<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;

class AuditLogger
{
    public static function log(
        string $action,
        ?User $actor = null,
        ?string $targetType = null,
        ?int $targetId = null,
        array $metadata = [],
        ?Request $request = null
    ): void {
        // Guardrail: never persist sensitive ballot choice keys in audit metadata.
        unset($metadata['candidate_pair_id'], $metadata['choice'], $metadata['password']);

        AuditLog::create([
            'actor_id' => $actor?->id,
            'actor_role' => $actor?->role?->slug,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'metadata' => empty($metadata) ? null : $metadata,
            'ip_address' => $request?->ip(),
            'user_agent' => $request ? substr((string) $request->userAgent(), 0, 255) : null,
            'created_at' => now(),
        ]);
    }
}

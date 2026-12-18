<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Election;
use App\Models\User;
use App\Models\VoterProfile;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:160'],
            'password' => ['required', 'string', 'min:6'],
            'portal' => ['nullable', 'string', 'in:voting,admin,committee,candidate'],
        ]);

        $identifier = trim($validated['identifier']);

        $user = User::with('role.permissions')
            ->where('email', $identifier)
            ->orWhere('nim_or_nip', $identifier)
            ->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            AuditLogger::log(
                'auth.login_failed',
                null,
                User::class,
                $user?->id,
                ['identifier' => $identifier],
                $request
            );

            return response()->json([
                'message' => 'Kredensial login tidak valid.',
            ], 401);
        }

        if (! $user->is_active) {
            return response()->json([
                'message' => 'Akun Anda belum aktif atau dinonaktifkan.',
            ], 403);
        }

        $portalRoleMap = [
            'voting' => 'voter',
            'admin' => 'admin',
            'committee' => 'committee',
            'candidate' => 'candidate',
        ];

        if (! empty($validated['portal'])) {
            $expectedRole = $portalRoleMap[$validated['portal']] ?? null;
            if ($expectedRole && $user->role?->slug !== $expectedRole) {
                AuditLogger::log(
                    'auth.portal_mismatch',
                    $user,
                    User::class,
                    $user->id,
                    ['portal' => $validated['portal']],
                    $request
                );

                return response()->json([
                    'message' => 'Akun ini tidak memiliki akses ke portal tersebut.',
                ], 403);
            }
        }

        $user->forceFill(['last_login_at' => now()])->save();

        $tokenName = ($validated['portal'] ?? $user->role?->slug ?? 'api') . '-token';
        $token = $user->createToken($tokenName, [$user->role?->slug ?? 'user'])->plainTextToken;

        AuditLogger::log(
            'auth.login_success',
            $user,
            User::class,
            $user->id,
            ['portal' => $validated['portal'] ?? 'default'],
            $request
        );

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => $this->serializeUser($user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user && $user->currentAccessToken()) {
            $user->currentAccessToken()->delete();
            AuditLogger::log('auth.logout', $user, User::class, $user->id, [], $request);
        }

        return response()->json([
            'message' => 'Berhasil keluar dari sesi.',
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('role.permissions');
        $payload = ['user' => $this->serializeUser($user)];

        if ($user->hasRole('voter')) {
            $election = Election::where('is_active', true)->first();
            $profile = $election
                ? VoterProfile::where('election_id', $election->id)
                    ->where('user_id', $user->id)
                    ->first()
                : null;

            $payload['voter_status'] = [
                'is_eligible' => (bool) ($profile?->is_eligible ?? false),
                'has_voted' => (bool) ($profile?->has_voted ?? false),
                'voted_at' => $profile?->voted_at?->toIso8601String(),
                'participation_receipt' => $profile?->participation_receipt,
            ];
        }

        return response()->json($payload);
    }

    private function serializeUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'nim_or_nip' => $user->nim_or_nip,
            'department' => $user->department,
            'study_program' => $user->study_program,
            'batch_year' => $user->batch_year,
            'role' => $user->role?->slug,
            'role_name' => $user->role?->name,
            'permissions' => $user->role
                ? $user->role->permissions->pluck('slug')->values()->all()
                : [],
        ];
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ballot;
use App\Models\CandidatePair;
use App\Models\Election;
use App\Models\VoterProfile;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class VotingController extends Controller
{
    public function status(Request $request): JsonResponse
    {
        $election = Election::where('is_active', true)->first();
        if (! $election) {
            return response()->json([
                'message' => 'Tidak ada pemilihan aktif saat ini.',
                'is_voting_open' => false,
                'is_eligible' => false,
                'has_voted' => false,
            ]);
        }

        $profile = VoterProfile::where('election_id', $election->id)
            ->where('user_id', $request->user()->id)
            ->first();

        return response()->json([
            'election' => [
                'id' => $election->id,
                'title' => $election->title,
                'period_label' => $election->period_label,
                'voting_start_at' => $election->voting_start_at?->toIso8601String(),
                'voting_end_at' => $election->voting_end_at?->toIso8601String(),
            ],
            'is_voting_open' => $election->isVotingCurrentlyOpen(),
            'is_voting_flag' => (bool) $election->is_voting_open,
            'is_eligible' => (bool) ($profile?->is_eligible ?? false),
            'has_voted' => (bool) ($profile?->has_voted ?? false),
            'voted_at' => $profile?->voted_at?->toIso8601String(),
            'participation_receipt' => $profile?->participation_receipt,
        ]);
    }

    public function candidates(Request $request): JsonResponse
    {
        $election = Election::where('is_active', true)->first();
        if (! $election) {
            return response()->json(['candidates' => []]);
        }

        $candidates = CandidatePair::where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->where('scope', 'bem')
            ->orderBy('ballot_number')
            ->get()
            ->map(fn (CandidatePair $pair) => [
                'id' => $pair->id,
                'ballot_number' => $pair->ballot_number,
                'pair_name' => $pair->pair_name,
                'president_name' => $pair->president_name,
                'president_program' => $pair->president_program,
                'president_batch' => $pair->president_batch,
                'president_department' => $pair->president_department,
                'vice_president_name' => $pair->vice_president_name,
                'vice_president_program' => $pair->vice_president_program,
                'vice_president_batch' => $pair->vice_president_batch,
                'vice_president_department' => $pair->vice_president_department,
                'photo_path' => $pair->photo_path,
                'photo_version' => $pair->updated_at?->timestamp,
                'vision' => $pair->vision,
                'missions' => $pair->missions ?? [],
                'work_programs' => $pair->work_programs ?? [],
            ]);

        return response()->json([
            'candidates' => $candidates,
        ]);
    }

    public function candidatePhoto(int $id)
    {
        $election = Election::where('is_active', true)->firstOrFail();
        $pair = CandidatePair::where('id', $id)
            ->where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->firstOrFail();

        if (! $pair->photo_path || ! Storage::disk('local')->exists($pair->photo_path)) {
            return response()->json(['message' => 'Foto pasangan calon belum tersedia.'], 404);
        }

        return Storage::disk('local')->response($pair->photo_path, null, [
            'Cache-Control' => 'no-cache, must-revalidate',
        ]);
    }

    public function cast(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'candidate_pair_id' => ['required', 'integer'],
        ]);

        $user = $request->user();
        $election = Election::where('is_active', true)->first();

        if (! $election || ! $election->isVotingCurrentlyOpen()) {
            return response()->json([
                'message' => 'Pemungutan suara sedang tidak dibuka.',
            ], 403);
        }

        $candidate = CandidatePair::where('id', $validated['candidate_pair_id'])
            ->where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->first();

        if (! $candidate) {
            return response()->json([
                'message' => 'Pasangan calon tidak valid atau belum disahkan.',
            ], 422);
        }

        $outcome = DB::transaction(function () use ($election, $user, $candidate) {
            $profile = VoterProfile::where('election_id', $election->id)
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->first();

            if (! $profile || ! $profile->is_eligible) {
                return ['error' => 'Anda tidak terdaftar sebagai pemilih sah (DPT).', 'status' => 403];
            }

            if ($profile->has_voted) {
                return ['error' => 'Hak pilih Anda sudah digunakan sebelumnya.', 'status' => 409];
            }

            $receipt = 'VOTE-' . strtoupper(Str::random(10));
            $castHash = hash('sha256', Str::uuid()->toString() . '|' . microtime(true));

            $profile->forceFill([
                'has_voted' => true,
                'voted_at' => now(),
                'participation_receipt' => $receipt,
            ])->save();

            // Simpan surat suara secara anonim tanpa referensi user_id maupun voter_profile_id.
            Ballot::create([
                'election_id' => $election->id,
                'candidate_pair_id' => $candidate->id,
                'cast_hash' => $castHash,
                'created_at' => now(),
            ]);

            return [
                'status' => 201,
                'receipt' => $receipt,
                'voted_at' => $profile->voted_at->toIso8601String(),
            ];
        });

        if (isset($outcome['error'])) {
            AuditLogger::log(
                'voting.cast_rejected',
                $user,
                Election::class,
                $election->id,
                ['reason' => $outcome['error']],
                $request
            );

            return response()->json(['message' => $outcome['error']], $outcome['status']);
        }

        // Catat hanya status partisipasi, tidak pernah menyimpan pilihan kandidat.
        AuditLogger::log(
            'voting.ballot_cast',
            $user,
            Election::class,
            $election->id,
            ['receipt' => $outcome['receipt']],
            $request
        );

        return response()->json([
            'message' => 'Suara Anda berhasil diterima dan tercatat secara rahasia.',
            'has_voted' => true,
            'voted_at' => $outcome['voted_at'],
            'participation_receipt' => $outcome['receipt'],
        ], 201);
    }
}

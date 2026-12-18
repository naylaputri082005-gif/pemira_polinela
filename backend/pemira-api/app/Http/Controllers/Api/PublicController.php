<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Ballot;
use App\Models\CandidatePair;
use App\Models\Complaint;
use App\Models\Documentation;
use App\Models\Election;
use App\Models\VoterProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PublicController extends Controller
{
    public function overview(): JsonResponse
    {
        $election = $this->activeElection();

        return response()->json([
            'election' => $election ? [
                'id' => $election->id,
                'title' => $election->title,
                'period_label' => $election->period_label,
                'theme_title' => $election->theme_title,
                'is_voting_open' => $election->isVotingCurrentlyOpen(),
                'is_results_published' => (bool) $election->is_results_published,
            ] : null,
            'countdown' => $this->countdownPayload($election),
            'stages' => $election ? $election->stages()->get() : [],
            'candidates' => $election ? $this->approvedCandidates($election->id) : [],
            'announcements' => Announcement::where('is_published', true)
                ->orderByDesc('is_pinned')
                ->orderByDesc('published_at')
                ->limit(6)
                ->get(),
            'documentations' => Documentation::where('is_published', true)
                ->latest()
                ->limit(6)
                ->get(),
        ]);
    }

    public function countdown(): JsonResponse
    {
        return response()->json($this->countdownPayload($this->activeElection()));
    }

    public function stages(): JsonResponse
    {
        $election = $this->activeElection();
        return response()->json([
            'stages' => $election ? $election->stages()->get() : [],
        ]);
    }

    public function candidates(Request $request): JsonResponse
    {
        $election = $this->activeElection();
        if (! $election) {
            return response()->json(['candidates' => []]);
        }

        $scope = $request->query('scope');
        $department = $request->query('department');

        $query = CandidatePair::where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->orderBy('ballot_number');

        if ($scope) {
            $query->where('scope', $scope);
        }
        if ($department) {
            $query->where('department_name', $department);
        }

        return response()->json([
            'candidates' => $query->get()->map(fn (CandidatePair $pair) => $this->serializePublicCandidate($pair)),
        ]);
    }

    public function candidatePhoto(int $id)
    {
        $election = $this->activeElection();
        if (! $election) {
            return response()->json(['message' => 'Tidak ada pemilihan aktif.'], 404);
        }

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

    public function announcements(Request $request): JsonResponse
    {
        $query = Announcement::where('is_published', true)
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at');

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        return response()->json([
            'announcements' => $query->get(),
        ]);
    }

    public function documentations(Request $request): JsonResponse
    {
        $query = Documentation::where('is_published', true)->latest();

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        return response()->json([
            'documentations' => $query->get(),
        ]);
    }

    public function storeComplaint(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'is_anonymous' => ['sometimes', 'boolean'],
            'reporter_name' => ['nullable', 'string', 'max:120'],
            'nim' => ['nullable', 'string', 'max:40'],
            'email' => ['required', 'email', 'max:160'],
            'category' => ['required', 'string', 'in:Verifikasi DPT,Teknis Voting,Pelanggaran Kampanye,Aspirasi Umum'],
            'subject' => ['required', 'string', 'min:5', 'max:180'],
            'message' => ['required', 'string', 'min:15', 'max:3000'],
        ]);

        $isAnonymous = (bool) ($validated['is_anonymous'] ?? false);

        if (! $isAnonymous && (empty(trim((string) ($validated['reporter_name'] ?? ''))) || empty(trim((string) ($validated['nim'] ?? ''))))) {
            return response()->json([
                'message' => 'Nama lengkap dan NIM wajib diisi kecuali memilih mode anonim.',
            ], 422);
        }

        do {
            $ticketCode = 'PMR-' . now()->format('Y') . '-' . strtoupper(Str::random(4));
        } while (Complaint::where('ticket_code', $ticketCode)->exists());

        $complaint = Complaint::create([
            'ticket_code' => $ticketCode,
            'reporter_name' => $isAnonymous ? null : trim((string) $validated['reporter_name']),
            'nim' => $isAnonymous ? null : trim((string) $validated['nim']),
            'email' => $validated['email'],
            'category' => $validated['category'],
            'subject' => $validated['subject'],
            'message' => $validated['message'],
            'is_anonymous' => $isAnonymous,
            'status' => 'open',
        ]);

        return response()->json([
            'message' => 'Pengaduan atau aspirasi berhasil dicatat.',
            'ticket_code' => $complaint->ticket_code,
            'status' => $complaint->status,
        ], 201);
    }

    public function results(): JsonResponse
    {
        $election = $this->activeElection();

        if (! $election || ! $election->is_results_published) {
            return response()->json([
                'is_published' => false,
                'published_at' => null,
                'scheduled_announcement_at' => $election?->scheduled_announcement_at?->toIso8601String(),
                'official_note' => $election?->official_note
                    ?? 'Hasil resmi baru dapat ditampilkan setelah masa pemungutan suara ditutup dan disahkan oleh Admin KPRM POLINELA.',
                'candidates' => [],
            ]);
        }

        $totalRegistered = VoterProfile::where('election_id', $election->id)
            ->where('is_eligible', true)
            ->count();

        $totalVotesCast = Ballot::where('election_id', $election->id)->count();

        $tallies = Ballot::where('election_id', $election->id)
            ->selectRaw('candidate_pair_id, COUNT(*) as total_votes')
            ->groupBy('candidate_pair_id')
            ->pluck('total_votes', 'candidate_pair_id');

        $candidates = CandidatePair::where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->orderBy('ballot_number')
            ->get()
            ->map(function (CandidatePair $pair) use ($tallies, $totalVotesCast) {
                $votes = (int) ($tallies[$pair->id] ?? 0);
                $percentage = $totalVotesCast > 0 ? round(($votes / $totalVotesCast) * 100, 2) : 0.0;

                return [
                    'candidate_pair_id' => $pair->id,
                    'scope' => $pair->scope,
                    'department_name' => $pair->department_name,
                    'ballot_number' => $pair->ballot_number,
                    'pair_name' => $pair->pair_name,
                    'president_name' => $pair->president_name,
                    'vice_president_name' => $pair->vice_president_name,
                    'votes' => $votes,
                    'percentage' => $percentage,
                ];
            });

        return response()->json([
            'is_published' => true,
            'published_at' => $election->results_published_at?->toIso8601String(),
            'scheduled_announcement_at' => $election->scheduled_announcement_at?->toIso8601String(),
            'official_note' => $election->official_note,
            'total_registered_voters' => $totalRegistered,
            'total_votes_cast' => $totalVotesCast,
            'turnout_percentage' => $totalRegistered > 0 ? round(($totalVotesCast / $totalRegistered) * 100, 2) : 0.0,
            'candidates' => $candidates,
        ]);
    }

    private function activeElection(): ?Election
    {
        return Election::where('is_active', true)->first();
    }

    private function countdownPayload(?Election $election): array
    {
        $isCurrentlyOpen = $election ? $election->isVotingCurrentlyOpen() : false;

        return [
            'target_label' => $isCurrentlyOpen
                ? 'Pemungutan Suara Sedang Berlangsung'
                : 'Menuju Hari Pemungutan Suara',
            'target_iso_date' => $election?->voting_start_at?->toIso8601String(),
            'voting_end_iso_date' => $election?->voting_end_at?->toIso8601String(),
            'is_voting_open' => $isCurrentlyOpen,
            'source_status' => 'api-synced',
        ];
    }

    private function approvedCandidates(int $electionId)
    {
        return CandidatePair::where('election_id', $electionId)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->orderBy('ballot_number')
            ->get()
            ->map(fn (CandidatePair $pair) => $this->serializePublicCandidate($pair));
    }

    private function serializePublicCandidate(CandidatePair $pair): array
    {
        return [
            'id' => $pair->id,
            'scope' => $pair->scope,
            'department_name' => $pair->department_name,
            'ballot_number' => $pair->ballot_number,
            'pair_name' => $pair->pair_name,
            'president_name' => $pair->president_name,
            'president_batch' => $pair->president_batch,
            'president_program' => $pair->president_program,
            'president_department' => $pair->president_department,
            'vice_president_name' => $pair->vice_president_name,
            'vice_president_batch' => $pair->vice_president_batch,
            'vice_president_program' => $pair->vice_president_program,
            'vice_president_department' => $pair->vice_president_department,
            'has_photo' => (bool) ($pair->photo_path && Storage::disk('local')->exists($pair->photo_path)),
            'photo_version' => $pair->updated_at?->timestamp,
            'vision' => $pair->vision,
            'missions' => $pair->missions ?? [],
            'work_programs' => $pair->work_programs ?? [],
        ];
    }
}

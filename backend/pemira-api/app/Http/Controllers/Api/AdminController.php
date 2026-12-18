<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\AuditLog;
use App\Models\Ballot;
use App\Models\CandidatePair;
use App\Models\CommitteeReport;
use App\Models\Complaint;
use App\Models\Election;
use App\Models\ElectionStage;
use App\Models\Role;
use App\Models\User;
use App\Models\VoterProfile;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $election = Election::where('is_active', true)->first();

        $totalVoters = $election
            ? VoterProfile::where('election_id', $election->id)->where('is_eligible', true)->count()
            : 0;
        $totalVoted = $election
            ? VoterProfile::where('election_id', $election->id)->where('has_voted', true)->count()
            : 0;

        return response()->json([
            'election' => $election ? array_merge($election->toArray(), [
                'is_voting_currently_open' => $election->isVotingCurrentlyOpen(),
            ]) : null,
            'summary' => [
                'total_eligible_voters' => $totalVoters,
                'total_voted' => $totalVoted,
                'turnout_percentage' => $totalVoters > 0 ? round(($totalVoted / $totalVoters) * 100, 2) : 0.0,
                'total_committee_accounts' => User::whereHas('role', fn ($q) => $q->where('slug', Role::COMMITTEE))->count(),
                'total_candidate_pairs' => $election ? CandidatePair::where('election_id', $election->id)->count() : 0,
                'open_complaints' => Complaint::whereIn('status', ['open', 'in_review'])->count(),
            ],
        ]);
    }

    public function voters(): JsonResponse
    {
        $voters = User::with(['role', 'voterProfiles'])
            ->whereHas('role', fn ($q) => $q->where('slug', Role::VOTER))
            ->orderBy('name')
            ->get();

        return response()->json(['voters' => $voters]);
    }

    public function storeVoter(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'nim_or_nip' => ['required', 'string', 'max:40', 'unique:users,nim_or_nip'],
            'department' => ['required', 'string', 'max:120'],
            'study_program' => ['required', 'string', 'max:120'],
            'batch_year' => ['required', 'string', 'max:10'],
            'password' => ['required', 'string', 'min:8'],
            'is_eligible' => ['sometimes', 'boolean'],
        ]);

        $voterRole = Role::where('slug', Role::VOTER)->firstOrFail();

        $user = User::create([
            'role_id' => $voterRole->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'nim_or_nip' => $validated['nim_or_nip'],
            'department' => $validated['department'],
            'study_program' => $validated['study_program'],
            'batch_year' => $validated['batch_year'],
            'is_active' => true,
            'password' => Hash::make($validated['password']),
        ]);

        if ($election = Election::where('is_active', true)->first()) {
            VoterProfile::create([
                'election_id' => $election->id,
                'user_id' => $user->id,
                'is_eligible' => $validated['is_eligible'] ?? true,
            ]);
        }

        AuditLogger::log('admin.voter_created', $request->user(), User::class, $user->id, [], $request);

        return response()->json([
            'message' => 'Akun pemilih berhasil dibuat.',
            'voter' => $user->load('voterProfiles'),
        ], 201);
    }

    public function updateVoter(Request $request, int $id): JsonResponse
    {
        $voter = User::whereHas('role', fn ($q) => $q->where('slug', Role::VOTER))->findOrFail($id);

        $validated = $request->validate([
            'is_active' => ['sometimes', 'boolean'],
            'is_eligible' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('is_active', $validated)) {
            $voter->update(['is_active' => $validated['is_active']]);
        }

        if (array_key_exists('is_eligible', $validated)) {
            $election = Election::where('is_active', true)->first();
            if ($election) {
                VoterProfile::updateOrCreate(
                    ['election_id' => $election->id, 'user_id' => $voter->id],
                    ['is_eligible' => $validated['is_eligible']]
                );
            }
        }

        AuditLogger::log('admin.voter_updated', $request->user(), User::class, $voter->id, $validated, $request);

        return response()->json([
            'message' => 'Status pemilih berhasil diperbarui.',
            'voter' => $voter->fresh('voterProfiles'),
        ]);
    }

    public function committeeUsers(): JsonResponse
    {
        $committee = User::with('role')
            ->whereHas('role', fn ($q) => $q->where('slug', Role::COMMITTEE))
            ->get();

        return response()->json(['committee_users' => $committee]);
    }

    public function storeCommitteeUser(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'nim_or_nip' => ['required', 'string', 'max:40', 'unique:users,nim_or_nip'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $committeeRole = Role::where('slug', Role::COMMITTEE)->firstOrFail();

        $user = User::create([
            'role_id' => $committeeRole->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'nim_or_nip' => $validated['nim_or_nip'],
            'is_active' => true,
            'password' => Hash::make($validated['password']),
        ]);

        AuditLogger::log('admin.committee_created', $request->user(), User::class, $user->id, [], $request);

        return response()->json([
            'message' => 'Akun panitia berhasil dibuat.',
            'user' => $user,
        ], 201);
    }

    public function storeCandidateAccount(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'nim_or_nip' => ['required', 'string', 'max:40', 'unique:users,nim_or_nip'],
            'password' => ['required', 'string', 'min:8'],
            'scope' => ['required', 'string', 'in:bem,jurusan'],
            'department_name' => ['nullable', 'string', 'max:120'],
            'president_name' => ['required', 'string', 'max:120'],
            'vice_president_name' => ['required', 'string', 'max:120'],
        ]);

        $candidateRole = Role::where('slug', Role::CANDIDATE)->firstOrFail();
        $election = Election::where('is_active', true)->firstOrFail();

        $user = User::create([
            'role_id' => $candidateRole->id,
            'name' => $validated['name'],
            'email' => $validated['email'],
            'nim_or_nip' => $validated['nim_or_nip'],
            'is_active' => true,
            'password' => Hash::make($validated['password']),
        ]);

        $pair = CandidatePair::create([
            'election_id' => $election->id,
            'owner_user_id' => $user->id,
            'scope' => $validated['scope'],
            'department_name' => $validated['department_name'] ?? null,
            'president_name' => $validated['president_name'],
            'vice_president_name' => $validated['vice_president_name'],
            'registration_status' => CandidatePair::STATUS_DRAFT,
        ]);

        AuditLogger::log('admin.candidate_account_created', $request->user(), CandidatePair::class, $pair->id, [], $request);

        return response()->json([
            'message' => 'Akun pendaftaran kandidat berhasil diaktifkan.',
            'user' => $user,
            'candidate_pair' => $pair,
        ], 201);
    }

    public function candidates(): JsonResponse
    {
        $election = Election::where('is_active', true)->first();
        if (! $election) {
            return response()->json(['candidates' => []]);
        }

        $candidates = CandidatePair::with(['owner:id,name,email,nim_or_nip', 'documents'])
            ->where('election_id', $election->id)
            ->orderByRaw('ballot_number IS NULL, ballot_number ASC')
            ->latest()
            ->get();

        return response()->json(['candidates' => $candidates]);
    }

    public function resultsOverview(): JsonResponse
    {
        $election = Election::where('is_active', true)->first();
        if (! $election) {
            return response()->json(['election' => null, 'candidates' => []]);
        }

        $tallies = Ballot::where('election_id', $election->id)
            ->selectRaw('candidate_pair_id, COUNT(*) as total_votes')
            ->groupBy('candidate_pair_id')
            ->pluck('total_votes', 'candidate_pair_id');

        $totalVotesCast = Ballot::where('election_id', $election->id)->count();
        $totalEligible = VoterProfile::where('election_id', $election->id)
            ->where('is_eligible', true)
            ->count();

        $candidates = CandidatePair::where('election_id', $election->id)
            ->where('registration_status', CandidatePair::STATUS_APPROVED)
            ->orderBy('ballot_number')
            ->get()
            ->map(function (CandidatePair $pair) use ($tallies, $totalVotesCast) {
                $votes = (int) ($tallies[$pair->id] ?? 0);
                return [
                    'id' => $pair->id,
                    'scope' => $pair->scope,
                    'department_name' => $pair->department_name,
                    'ballot_number' => $pair->ballot_number,
                    'pair_name' => $pair->pair_name,
                    'president_name' => $pair->president_name,
                    'vice_president_name' => $pair->vice_president_name,
                    'votes' => $votes,
                    'percentage' => $totalVotesCast > 0 ? round(($votes / $totalVotesCast) * 100, 2) : 0.0,
                ];
            });

        return response()->json([
            'is_results_published' => (bool) $election->is_results_published,
            'results_published_at' => $election->results_published_at?->toIso8601String(),
            'total_eligible_voters' => $totalEligible,
            'total_votes_cast' => $totalVotesCast,
            'turnout_percentage' => $totalEligible > 0 ? round(($totalVotesCast / $totalEligible) * 100, 2) : 0.0,
            'candidates' => $candidates,
        ]);
    }

    public function approveCandidate(Request $request, int $id): JsonResponse
    {
        $pair = CandidatePair::findOrFail($id);

        $validated = $request->validate([
            'ballot_number' => ['required', 'integer', 'min:1', 'max:99'],
            'pair_name' => ['nullable', 'string', 'max:140'],
            'decision' => ['required', 'string', 'in:approved,rejected'],
        ]);

        if ($validated['decision'] === CandidatePair::STATUS_APPROVED && $pair->registration_status !== CandidatePair::STATUS_VERIFIED) {
            return response()->json([
                'message' => 'Kandidat harus berstatus verified oleh panitia sebelum disahkan admin.',
            ], 422);
        }

        $pair->update([
            'ballot_number' => $validated['ballot_number'],
            'pair_name' => $validated['pair_name'] ?? $pair->pair_name,
            'registration_status' => $validated['decision'],
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        AuditLogger::log(
            'admin.candidate_approval_updated',
            $request->user(),
            CandidatePair::class,
            $pair->id,
            ['decision' => $validated['decision'], 'ballot_number' => $validated['ballot_number']],
            $request
        );

        return response()->json([
            'message' => 'Keputusan pengesahan kandidat berhasil disimpan.',
            'candidate_pair' => $pair->fresh(),
        ]);
    }

    public function stages(): JsonResponse
    {
        $election = Election::where('is_active', true)->first();
        return response()->json([
            'stages' => $election ? $election->stages()->get() : [],
        ]);
    }

    public function updateStage(Request $request, int $id): JsonResponse
    {
        $stage = ElectionStage::findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:140'],
            'period_label' => ['sometimes', 'string', 'max:80'],
            'start_at' => ['nullable', 'date'],
            'end_at' => ['nullable', 'date'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'string', 'in:completed,active,upcoming'],
        ]);

        $stage->update($validated);

        AuditLogger::log('admin.stage_updated', $request->user(), ElectionStage::class, $stage->id, $validated, $request);

        return response()->json([
            'message' => 'Tahapan pemilihan berhasil diperbarui.',
            'stage' => $stage->fresh(),
        ]);
    }

    public function updateElectionSettings(Request $request): JsonResponse
    {
        $election = Election::where('is_active', true)->firstOrFail();

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:180'],
            'period_label' => ['sometimes', 'string', 'max:80'],
            'theme_title' => ['sometimes', 'string', 'max:255'],
            'voting_start_at' => ['nullable', 'date'],
            'voting_end_at' => ['nullable', 'date'],
            'is_voting_open' => ['sometimes', 'boolean'],
            'force_open_now' => ['sometimes', 'boolean'],
            'scheduled_announcement_at' => ['nullable', 'date'],
            'official_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $payload = collect($validated)->except(['force_open_now'])->toArray();
        if ($request->boolean('force_open_now')) {
            $now = now();
            $payload['is_voting_open'] = true;
            $payload['voting_start_at'] = $now;
            if (! $election->voting_end_at || $election->voting_end_at->lte($now)) {
                $payload['voting_end_at'] = $now->copy()->addHours(8);
            }
        }

        $election->update($payload);
        $fresh = $election->fresh();

        AuditLogger::log('admin.election_settings_updated', $request->user(), Election::class, $election->id, $payload, $request);

        return response()->json([
            'message' => 'Konfigurasi jadwal & masa voting berhasil diperbarui.',
            'election' => array_merge($fresh->toArray(), [
                'is_voting_currently_open' => $fresh->isVotingCurrentlyOpen(),
            ]),
        ]);
    }

    public function publishResults(Request $request): JsonResponse
    {
        $election = Election::where('is_active', true)->firstOrFail();

        $validated = $request->validate([
            'is_results_published' => ['required', 'boolean'],
            'official_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $isPublished = (bool) $validated['is_results_published'];

        $election->update([
            'is_results_published' => $isPublished,
            'results_published_at' => $isPublished ? now() : null,
            'results_published_by' => $isPublished ? $request->user()->id : null,
            'official_note' => $validated['official_note'] ?? $election->official_note,
        ]);

        AuditLogger::log(
            'admin.results_publication_toggled',
            $request->user(),
            Election::class,
            $election->id,
            ['is_results_published' => $isPublished],
            $request
        );

        $tallies = Ballot::where('election_id', $election->id)
            ->selectRaw('candidate_pair_id, COUNT(*) as total_votes')
            ->groupBy('candidate_pair_id')
            ->pluck('total_votes', 'candidate_pair_id');

        return response()->json([
            'message' => $isPublished
                ? 'Hasil pemilihan resmi telah dipublikasikan ke portal informasi.'
                : 'Publikasi hasil pemilihan ditutup.',
            'is_results_published' => $election->is_results_published,
            'aggregate_tallies' => $tallies,
        ]);
    }

    public function announcements(): JsonResponse
    {
        return response()->json([
            'announcements' => Announcement::latest()->get(),
        ]);
    }

    public function storeAnnouncement(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'in:Jadwal,Kandidat,Teknis Voting,Hasil'],
            'summary' => ['required', 'string', 'max:1000'],
            'content' => ['required', 'array', 'min:1'],
            'content.*' => ['required', 'string'],
            'is_pinned' => ['sometimes', 'boolean'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $announcement = Announcement::create([
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']) . '-' . strtolower(Str::random(4)),
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'content' => $validated['content'],
            'published_by_name' => $request->user()->name,
            'author_id' => $request->user()->id,
            'is_pinned' => $validated['is_pinned'] ?? false,
            'is_published' => $validated['is_published'] ?? true,
            'published_at' => now(),
        ]);

        AuditLogger::log('admin.announcement_created', $request->user(), Announcement::class, $announcement->id, [], $request);

        return response()->json([
            'message' => 'Pengumuman resmi berhasil dibuat.',
            'announcement' => $announcement,
        ], 201);
    }

    public function complaints(): JsonResponse
    {
        return response()->json([
            'complaints' => Complaint::latest()->get(),
        ]);
    }

    public function committeeReports(): JsonResponse
    {
        return response()->json([
            'reports' => CommitteeReport::with('author:id,name,email')->latest()->get(),
        ]);
    }

    public function auditLogs(): JsonResponse
    {
        return response()->json([
            'audit_logs' => AuditLog::with('actor:id,name,email')->orderByDesc('id')->limit(200)->get(),
        ]);
    }

    public function roles(): JsonResponse
    {
        return response()->json([
            'roles' => Role::with('permissions')->get(),
        ]);
    }
}

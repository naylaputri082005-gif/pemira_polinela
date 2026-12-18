<?php

namespace Tests\Feature;

use App\Models\Ballot;
use App\Models\CandidatePair;
use App\Models\Election;
use App\Models\Role;
use App\Models\User;
use App\Models\VoterProfile;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PemiraApiSecurityTest extends TestCase
{
    use RefreshDatabase;

    private Election $election;
    private User $admin;
    private User $committee;
    private User $candidateUser;
    private User $voter;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $adminRole = Role::where('slug', Role::ADMIN)->firstOrFail();
        $committeeRole = Role::where('slug', Role::COMMITTEE)->firstOrFail();
        $candidateRole = Role::where('slug', Role::CANDIDATE)->firstOrFail();
        $voterRole = Role::where('slug', Role::VOTER)->firstOrFail();

        $this->admin = User::create([
            'role_id' => $adminRole->id,
            'name' => 'Test Admin',
            'email' => 'admin@test.local',
            'nim_or_nip' => 'ADM1',
            'is_active' => true,
            'password' => Hash::make('Secret123!'),
        ]);

        $this->committee = User::create([
            'role_id' => $committeeRole->id,
            'name' => 'Test Committee',
            'email' => 'panitia@test.local',
            'nim_or_nip' => 'PAN1',
            'is_active' => true,
            'password' => Hash::make('Secret123!'),
        ]);

        $this->candidateUser = User::create([
            'role_id' => $candidateRole->id,
            'name' => 'Test Candidate',
            'email' => 'kandidat@test.local',
            'nim_or_nip' => 'KND1',
            'is_active' => true,
            'password' => Hash::make('Secret123!'),
        ]);

        $this->voter = User::create([
            'role_id' => $voterRole->id,
            'name' => 'Test Voter',
            'email' => 'voter@test.local',
            'nim_or_nip' => '24753099',
            'is_active' => true,
            'password' => Hash::make('Secret123!'),
        ]);

        $this->election = Election::create([
            'title' => 'PEMIRA Test 2026',
            'period_label' => '2026',
            'theme_title' => 'Tema Uji',
            'voting_start_at' => now()->subHour(),
            'voting_end_at' => now()->addHour(),
            'is_voting_open' => true,
            'is_results_published' => false,
            'is_active' => true,
        ]);

        VoterProfile::create([
            'election_id' => $this->election->id,
            'user_id' => $this->voter->id,
            'is_eligible' => true,
            'has_voted' => false,
        ]);
    }

    public function test_ballots_table_has_no_user_or_voter_foreign_key(): void
    {
        $this->assertFalse(Schema::hasColumn('ballots', 'user_id'));
        $this->assertFalse(Schema::hasColumn('ballots', 'voter_profile_id'));
    }

    public function test_rbac_blocks_cross_portal_access_and_portal_mismatch_login(): void
    {
        $this->postJson('/api/auth/login', [
            'identifier' => '24753099',
            'password' => 'Secret123!',
            'portal' => 'admin',
        ])->assertStatus(403);

        $voterToken = $this->postJson('/api/auth/login', [
            'identifier' => '24753099',
            'password' => 'Secret123!',
            'portal' => 'voting',
        ])->assertOk()->json('token');

        $this->withToken($voterToken)
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);

        $this->withToken($voterToken)
            ->getJson('/api/committee/dashboard')
            ->assertStatus(403);
    }

    public function test_candidate_verification_approval_voting_and_locked_results_flow(): void
    {
        Storage::fake('local');

        $pair = CandidatePair::create([
            'election_id' => $this->election->id,
            'owner_user_id' => $this->candidateUser->id,
            'scope' => 'bem',
            'president_name' => 'Calon Ketua',
            'vice_president_name' => 'Calon Wakil',
            'registration_status' => CandidatePair::STATUS_DRAFT,
        ]);

        // 1. Kandidat melengkapi profil, upload dokumen, dan submit
        $candToken = $this->candidateUser->createToken('test', ['candidate'])->plainTextToken;

        $this->withToken($candToken)
            ->putJson('/api/candidate/profile', [
                'president_name' => 'Calon Ketua Sah',
                'president_nim' => '23750001',
                'president_batch' => '2023',
                'president_program' => 'D4 TRPL',
                'president_department' => 'Teknologi Informasi',
                'vice_president_name' => 'Calon Wakil Sah',
                'vice_president_nim' => '24750002',
                'vice_president_batch' => '2024',
                'vice_president_program' => 'D3 MI',
                'vice_president_department' => 'Teknologi Informasi',
                'vision' => 'Visi membangun kampus vokasi unggul.',
                'missions' => ['Misi satu', 'Misi dua'],
            ])->assertOk();

        $this->withToken($candToken)
            ->post('/api/candidate/documents', [
                'document_type' => 'ktm_ketua',
                'file' => UploadedFile::fake()->create('ktm.pdf', 100, 'application/pdf'),
            ])->assertCreated();

        $this->withToken($candToken)
            ->postJson('/api/candidate/submit')
            ->assertOk()
            ->assertJsonPath('candidate_pair.registration_status', 'submitted');

        // 2. Panitia memverifikasi berkas kandidat
        $this->app->make('auth')->forgetGuards();
        $commToken = $this->committee->createToken('test', ['committee'])->plainTextToken;
        $this->withToken($commToken)
            ->postJson("/api/committee/candidates/{$pair->id}/verify", [
                'decision' => 'verified',
                'verification_notes' => 'Berkas lengkap.',
            ])->assertOk()
            ->assertJsonPath('candidate.registration_status', 'verified');

        // 3. Admin mengesahkan pasangan calon
        $this->app->make('auth')->forgetGuards();
        $adminToken = $this->admin->createToken('test', ['admin'])->plainTextToken;
        $this->withToken($adminToken)
            ->postJson("/api/admin/candidates/{$pair->id}/approve", [
                'ballot_number' => 1,
                'decision' => 'approved',
            ])->assertOk()
            ->assertJsonPath('candidate_pair.registration_status', 'approved');

        // 4. Sebelum hasil dipublikasikan, endpoint publik terkunci
        $this->getJson('/api/public/results')
            ->assertOk()
            ->assertJsonPath('is_published', false)
            ->assertJsonCount(0, 'candidates');

        // 5. Pemilih memberikan suara sekali; percobaan kedua ditolak 409
        $this->app->make('auth')->forgetGuards();
        $voterToken = $this->voter->createToken('test', ['voter'])->plainTextToken;
        $this->withToken($voterToken)
            ->postJson('/api/voting/cast', [
                'candidate_pair_id' => $pair->id,
            ])->assertCreated()
            ->assertJsonPath('has_voted', true);

        $this->withToken($voterToken)
            ->postJson('/api/voting/cast', [
                'candidate_pair_id' => $pair->id,
            ])->assertStatus(409);

        $this->assertEquals(1, Ballot::count());

        // Pastikan audit log mencatat partisipasi tanpa menyimpan candidate_pair_id
        $this->assertDatabaseHas('audit_logs', [
            'actor_id' => $this->voter->id,
            'action' => 'voting.ballot_cast',
        ]);
        $log = \App\Models\AuditLog::where('action', 'voting.ballot_cast')->first();
        $this->assertArrayNotHasKey('candidate_pair_id', $log->metadata ?? []);

        // 6. Admin membuka publikasi hasil resmi, lalu publik dapat melihat rekapitulasi
        $this->app->make('auth')->forgetGuards();
        $this->withToken($adminToken)
            ->postJson('/api/admin/results/publish', [
                'is_results_published' => true,
            ])->assertOk()
            ->assertJsonPath('is_results_published', true);

        $this->getJson('/api/public/results')
            ->assertOk()
            ->assertJsonPath('is_published', true)
            ->assertJsonPath('total_votes_cast', 1)
            ->assertJsonPath('candidates.0.votes', 1);
    }

    public function test_public_complaint_creates_ticket(): void
    {
        $this->postJson('/api/public/complaints', [
            'is_anonymous' => false,
            'reporter_name' => 'Andi Mahasiswa',
            'nim' => '24753055',
            'email' => 'andi@student.polinela.ac.id',
            'category' => 'Verifikasi DPT',
            'subject' => 'Status DPT belum muncul',
            'message' => 'Mohon bantuan pengecekan NIM saya pada daftar pemilih tetap.',
        ])->assertCreated()
            ->assertJsonStructure(['message', 'ticket_code', 'status']);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Ballot;
use App\Models\CandidatePair;
use App\Models\Complaint;
use App\Models\Election;
use App\Models\ElectionStage;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FullEcosystemIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private Election $election;
    private ElectionStage $votingStage;
    private User $admin;
    private User $committee;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $adminRole = Role::where('slug', Role::ADMIN)->firstOrFail();
        $committeeRole = Role::where('slug', Role::COMMITTEE)->firstOrFail();

        $this->admin = User::create([
            'role_id' => $adminRole->id,
            'name' => 'Admin KPRM Integrasi',
            'email' => 'admin.e2e@pemira-polinela.test',
            'nim_or_nip' => 'ADM-E2E-01',
            'is_active' => true,
            'password' => Hash::make('AdminIntegrasi2026!'),
        ]);

        $this->committee = User::create([
            'role_id' => $committeeRole->id,
            'name' => 'Panitia KPRM Integrasi',
            'email' => 'panitia.e2e@pemira-polinela.test',
            'nim_or_nip' => 'PAN-E2E-01',
            'is_active' => true,
            'password' => Hash::make('PanitiaIntegrasi2026!'),
        ]);

        $this->election = Election::create([
            'title' => 'PEMIRA POLINELA 2026',
            'period_label' => '2026',
            'theme_title' => 'Demokrasi Kampus Vokasi Berintegritas',
            'voting_start_at' => now()->addDays(2),
            'voting_end_at' => now()->addDays(3),
            'scheduled_announcement_at' => now()->addDays(4),
            'is_voting_open' => false,
            'is_results_published' => false,
            'is_active' => true,
        ]);

        $this->votingStage = ElectionStage::create([
            'election_id' => $this->election->id,
            'order_number' => 1,
            'code' => 'TAHAP 01',
            'title' => 'Pemungutan Suara Online',
            'period_label' => '20 Desember 2026',
            'status' => 'upcoming',
        ]);
    }

    public function test_full_five_portal_ecosystem_integration_flow(): void
    {
        Storage::fake('local');

        // 1. Admin login & mengaktifkan akun undangan kandidat + akun pemilih
        $adminLogin = $this->postJson('/api/auth/login', [
            'identifier' => 'admin.e2e@pemira-polinela.test',
            'password' => 'AdminIntegrasi2026!',
            'portal' => 'admin',
        ])->assertOk();
        $adminToken = $adminLogin->json('token');

        $this->app->make('auth')->forgetGuards();
        $createdCandidate = $this->withToken($adminToken)->postJson('/api/admin/candidate-accounts', [
            'name' => 'Tim Paslon Integrasi',
            'email' => 'paslon.e2e@pemira-polinela.test',
            'nim_or_nip' => 'KND-E2E-01',
            'password' => 'KandidatIntegrasi2026!',
            'scope' => 'bem',
            'president_name' => 'Raka Pratama',
            'vice_president_name' => 'Nadia Putri',
        ])->assertCreated();
        $pairId = $createdCandidate->json('candidate_pair.id');

        $this->withToken($adminToken)->postJson('/api/admin/voters', [
            'name' => 'Mahasiswa Pemilih Uji',
            'email' => 'voter.e2e@student.polinela.ac.id',
            'nim_or_nip' => '24753999',
            'department' => 'Teknologi Informasi',
            'study_program' => 'D3 Manajemen Informatika',
            'batch_year' => '2024',
            'password' => 'PemilihIntegrasi2026!',
            'is_eligible' => true,
        ])->assertCreated();

        // 2. Kandidat login di portal pendaftaran, melengkapi profil, mengunggah foto & berkas, lalu mengirim pendaftaran
        $this->app->make('auth')->forgetGuards();
        $candidateLogin = $this->postJson('/api/auth/login', [
            'identifier' => 'KND-E2E-01',
            'password' => 'KandidatIntegrasi2026!',
            'portal' => 'candidate',
        ])->assertOk();
        $candidateToken = $candidateLogin->json('token');

        $this->app->make('auth')->forgetGuards();
        $this->withToken($candidateToken)->putJson('/api/candidate/profile', [
            'pair_name' => 'Paslon Sinergi Vokasi',
            'president_name' => 'Raka Pratama',
            'president_nim' => '23753011',
            'president_batch' => '2023',
            'president_program' => 'D4 Teknologi Rekayasa Internet',
            'president_department' => 'Teknologi Informasi',
            'vice_president_name' => 'Nadia Putri',
            'vice_president_nim' => '23754022',
            'vice_president_batch' => '2023',
            'vice_president_program' => 'D4 Akuntansi Bisnis Digital',
            'vice_president_department' => 'Ekonomi dan Bisnis',
            'vision' => 'Mewujudkan BEM POLINELA yang transparan, kolaboratif, dan berdampak nyata bagi mahasiswa.',
            'missions' => [
                'Membangun kanal aspirasi digital terpadu.',
                'Menguatkan kolaborasi ormawa lintas jurusan.',
            ],
            'work_programs' => [
                'Polinela Aspirasi Hub',
                'Festival Inovasi Mahasiswa Vokasi',
            ],
        ])->assertOk();

        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $fakePhoto = UploadedFile::fake()->createWithContent('paslon-sinergi.png', $tinyPng);
        $fakePdf = UploadedFile::fake()->createWithContent('ktm-ketua.pdf', "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");

        $this->withToken($candidateToken)->post('/api/candidate/photo', [
            'photo' => $fakePhoto,
        ], ['Accept' => 'application/json'])->assertOk();

        $this->withToken($candidateToken)->post('/api/candidate/documents', [
            'document_type' => 'ktm_ketua',
            'file' => $fakePdf,
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->withToken($candidateToken)->postJson('/api/candidate/submit')
            ->assertOk()
            ->assertJsonPath('candidate_pair.registration_status', 'submitted');

        // Sebelum disahkan admin, kandidat belum boleh muncul di endpoint publik
        $this->getJson('/api/public/candidates')
            ->assertOk()
            ->assertJsonCount(0, 'candidates');

        // 3. Panitia login dan memverifikasi berkas pendaftaran kandidat
        $this->app->make('auth')->forgetGuards();
        $committeeLogin = $this->postJson('/api/auth/login', [
            'identifier' => 'panitia.e2e@pemira-polinela.test',
            'password' => 'PanitiaIntegrasi2026!',
            'portal' => 'committee',
        ])->assertOk();
        $committeeToken = $committeeLogin->json('token');

        $this->app->make('auth')->forgetGuards();
        $this->withToken($committeeToken)->postJson("/api/committee/candidates/{$pairId}/verify", [
            'decision' => 'verified',
            'verification_notes' => 'Berkas persyaratan dan foto resmi memenuhi ketentuan.',
        ])->assertOk()
            ->assertJsonPath('candidate.registration_status', 'verified');

        // 4. Admin mengesahkan paslon, memperbarui jadwal tahapan menjadi aktif, dan membuka masa voting
        $this->app->make('auth')->forgetGuards();
        $this->withToken($adminToken)->postJson("/api/admin/candidates/{$pairId}/approve", [
            'ballot_number' => 1,
            'pair_name' => 'Paslon Sinergi Vokasi',
            'decision' => 'approved',
        ])->assertOk()
            ->assertJsonPath('candidate_pair.registration_status', 'approved')
            ->assertJsonPath('candidate_pair.ballot_number', 1);

        $this->withToken($adminToken)->patchJson("/api/admin/stages/{$this->votingStage->id}", [
            'status' => 'active',
        ])->assertOk()
            ->assertJsonPath('stage.status', 'active');

        $this->withToken($adminToken)->patchJson('/api/admin/election-settings', [
            'is_voting_open' => true,
            'voting_start_at' => now()->subMinutes(30)->toIso8601String(),
            'voting_end_at' => now()->addHours(6)->toIso8601String(),
        ])->assertOk()
            ->assertJsonPath('election.is_voting_open', true);

        // 5. Portal Informasi publik otomatis menampilkan jadwal aktif, paslon sah, dan foto paslon
        $overview = $this->getJson('/api/public/overview')
            ->assertOk()
            ->assertJsonPath('stages.0.status', 'active')
            ->assertJsonPath('countdown.is_voting_open', true)
            ->assertJsonPath('candidates.0.id', $pairId)
            ->assertJsonPath('candidates.0.has_photo', true)
            ->assertJsonPath('election.is_results_published', false);

        $this->assertNotEmpty($overview->json('countdown.target_iso_date'));

        $this->get("/api/public/candidates/{$pairId}/photo")
            ->assertOk();

        // Publik belum dapat melihat hasil sebelum admin melakukan publikasi resmi
        $this->getJson('/api/public/results')
            ->assertOk()
            ->assertJsonPath('is_published', false)
            ->assertJsonCount(0, 'candidates');

        // 6. Pemilih login di portal voting, melihat paslon sah, dan memberikan suara (anti-double-vote)
        $this->app->make('auth')->forgetGuards();
        $voterLogin = $this->postJson('/api/auth/login', [
            'identifier' => '24753999',
            'password' => 'PemilihIntegrasi2026!',
            'portal' => 'voting',
        ])->assertOk();
        $voterToken = $voterLogin->json('token');

        $this->app->make('auth')->forgetGuards();
        $this->withToken($voterToken)->getJson('/api/voting/candidates')
            ->assertOk()
            ->assertJsonPath('candidates.0.id', $pairId);

        $this->withToken($voterToken)->postJson('/api/voting/cast', [
            'candidate_pair_id' => $pairId,
        ])->assertCreated()
            ->assertJsonPath('has_voted', true);

        $this->withToken($voterToken)->postJson('/api/voting/cast', [
            'candidate_pair_id' => $pairId,
        ])->assertStatus(409);

        $this->assertSame(1, Ballot::count());

        // 7. Mahasiswa mengirim pengaduan melalui Portal Informasi -> ditindaklanjuti Panitia -> terpantau Admin
        $complaintResponse = $this->postJson('/api/public/complaints', [
            'is_anonymous' => false,
            'reporter_name' => 'Mahasiswa Pemilih Uji',
            'nim' => '24753999',
            'email' => 'voter.e2e@student.polinela.ac.id',
            'category' => 'Teknis Voting',
            'subject' => 'Konfirmasi tanda terima hak pilih',
            'message' => 'Saya ingin memastikan status hak pilih sudah tercatat selesai di sistem.',
        ])->assertCreated();
        $ticketCode = $complaintResponse->json('ticket_code');
        $complaint = Complaint::where('ticket_code', $ticketCode)->firstOrFail();

        $this->app->make('auth')->forgetGuards();
        $this->withToken($committeeToken)->patchJson("/api/committee/complaints/{$complaint->id}", [
            'status' => 'resolved',
            'resolution_note' => 'Status hak pilih telah terverifikasi tercatat selesai pada sistem.',
        ])->assertOk()
            ->assertJsonPath('complaint.status', 'resolved');

        $this->app->make('auth')->forgetGuards();
        $this->withToken($adminToken)->getJson('/api/admin/complaints')
            ->assertOk()
            ->assertJsonFragment([
                'ticket_code' => $ticketCode,
                'status' => 'resolved',
            ]);

        // 8. Admin mempublikasikan hasil resmi -> hasil terbuka di Portal Informasi publik
        $this->withToken($adminToken)->postJson('/api/admin/results/publish', [
            'is_results_published' => true,
            'official_note' => 'Hasil resmi PEMIRA POLINELA 2026 disahkan oleh KPRM.',
        ])->assertOk()
            ->assertJsonPath('is_results_published', true);

        $this->getJson('/api/public/results')
            ->assertOk()
            ->assertJsonPath('is_published', true)
            ->assertJsonPath('total_votes_cast', 1)
            ->assertJsonPath('total_registered_voters', 1)
            ->assertJsonPath('candidates.0.candidate_pair_id', $pairId)
            ->assertJsonPath('candidates.0.votes', 1);
    }
}

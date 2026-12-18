<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\CandidatePair;
use App\Models\Documentation;
use App\Models\Election;
use App\Models\ElectionStage;
use App\Models\Role;
use App\Models\User;
use App\Models\VoterProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoPemiraSeeder extends Seeder
{
    public function run()
    {
        $adminRole = Role::where('slug', Role::ADMIN)->firstOrFail();
        $committeeRole = Role::where('slug', Role::COMMITTEE)->firstOrFail();
        $candidateRole = Role::where('slug', Role::CANDIDATE)->firstOrFail();
        $voterRole = Role::where('slug', Role::VOTER)->firstOrFail();

        $admin = User::updateOrCreate(
            ['email' => 'admin@pemira-polinela.test'],
            [
                'role_id' => $adminRole->id,
                'name' => 'Admin KPRM POLINELA',
                'nim_or_nip' => 'ADM-001',
                'is_active' => true,
                'password' => Hash::make('AdminPemira2026!'),
            ]
        );

        User::updateOrCreate(
            ['email' => 'panitia@pemira-polinela.test'],
            [
                'role_id' => $committeeRole->id,
                'name' => 'Panitia Verifikasi KPRM',
                'nim_or_nip' => 'PAN-001',
                'is_active' => true,
                'password' => Hash::make('PanitiaPemira2026!'),
            ]
        );

        $candUser1 = User::updateOrCreate(
            ['email' => 'paslon1@pemira-polinela.test'],
            [
                'role_id' => $candidateRole->id,
                'name' => 'Akun Kandidat Paslon 01',
                'nim_or_nip' => 'KND-001',
                'is_active' => true,
                'password' => Hash::make('KandidatPemira2026!'),
            ]
        );

        $candUser2 = User::updateOrCreate(
            ['email' => 'paslon2@pemira-polinela.test'],
            [
                'role_id' => $candidateRole->id,
                'name' => 'Akun Kandidat Paslon 02',
                'nim_or_nip' => 'KND-002',
                'is_active' => true,
                'password' => Hash::make('KandidatPemira2026!'),
            ]
        );

        $candUser3 = User::updateOrCreate(
            ['email' => 'paslon3@pemira-polinela.test'],
            [
                'role_id' => $candidateRole->id,
                'name' => 'Akun Kandidat Uji Revisi',
                'nim_or_nip' => 'KND-003',
                'is_active' => true,
                'password' => Hash::make('KandidatPemira2026!'),
            ]
        );

        $voter1 = User::updateOrCreate(
            ['email' => '24753001@student.polinela.test'],
            [
                'role_id' => $voterRole->id,
                'name' => 'Mahasiswa Pemilih 1',
                'nim_or_nip' => '24753001',
                'department' => 'Teknologi Informasi',
                'study_program' => 'D3 Manajemen Informatika',
                'batch_year' => '2024',
                'is_active' => true,
                'password' => Hash::make('Pemilih2026!'),
            ]
        );

        $election = Election::updateOrCreate(
            ['period_label' => 'PEMIRA POLINELA 2026'],
            [
                'title' => 'Pemilihan Raya Mahasiswa Politeknik Negeri Lampung 2026',
                'theme_title' => 'Wujudkan Kepemimpinan Mahasiswa yang Transparan, Berintegritas, dan Partisipatif',
                'voting_start_at' => now()->addDays(6)->setTime(8, 0),
                'voting_end_at' => now()->addDays(6)->setTime(16, 0),
                'is_voting_open' => false,
                'is_results_published' => false,
                'scheduled_announcement_at' => now()->addDays(7)->setTime(10, 0),
                'official_note' => 'Hasil resmi baru dapat ditampilkan setelah masa pemungutan suara ditutup dan disahkan oleh Admin KPRM POLINELA.',
                'is_active' => true,
            ]
        );

        VoterProfile::updateOrCreate(
            ['election_id' => $election->id, 'user_id' => $voter1->id],
            ['is_eligible' => true, 'has_voted' => false]
        );

        $stages = [
            [1, 'Sosialisasi & Penetapan DPT', '1 – 6 Desember 2026', 'completed'],
            [2, 'Pendaftaran & Verifikasi Kandidat', '7 – 12 Desember 2026', 'active'],
            [3, 'Penetapan Paslon & Masa Kampanye', '13 – 18 Desember 2026', 'upcoming'],
            [4, 'Pemungutan Suara Online', '20 Desember 2026 (08.00 – 16.00 WIB)', 'upcoming'],
            [5, 'Rekapitulasi & Pengumuman Hasil Resmi', '21 Desember 2026', 'upcoming'],
        ];

        foreach ($stages as [$order, $title, $periodLabel, $status]) {
            ElectionStage::updateOrCreate(
                ['election_id' => $election->id, 'order_number' => $order],
                [
                    'title' => $title,
                    'period_label' => $periodLabel,
                    'status' => $status,
                ]
            );
        }

        CandidatePair::updateOrCreate(
            ['election_id' => $election->id, 'owner_user_id' => $candUser1->id],
            [
                'scope' => 'bem',
                'ballot_number' => 1,
                'pair_name' => 'Pasangan Calon Nomor Urut 1',
                'president_name' => 'Raka Pratama (Data Simulasi)',
                'president_nim' => '23751001',
                'president_batch' => '2023',
                'president_program' => 'D4 Teknologi Rekayasa Kimia Industri',
                'president_department' => 'Teknologi Pertanian',
                'vice_president_name' => 'Nadia Kusuma (Data Simulasi)',
                'vice_president_nim' => '24753012',
                'vice_president_batch' => '2024',
                'vice_president_program' => 'D3 Manajemen Informatika',
                'vice_president_department' => 'Teknologi Informasi',
                'photo_path' => 'private/candidates/seed/pair-1.jpg',
                'vision' => 'Mewujudkan BEM POLINELA sebagai ruang kolaborasi inklusif yang mendorong prestasi akademik, kewirausahaan vokasi, dan advokasi mahasiswa yang responsif.',
                'missions' => [
                    'Membangun pusat layanan aspirasi digital terpadu antar-HMJ dan UKM.',
                    'Mengoptimalkan inkubator kewirausahaan dan sertifikasi kompetensi mahasiswa.',
                ],
                'registration_status' => CandidatePair::STATUS_APPROVED,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ]
        );

        CandidatePair::updateOrCreate(
            ['election_id' => $election->id, 'owner_user_id' => $candUser3->id],
            [
                'scope' => 'bem',
                'pair_name' => 'Bakal Paslon Simulasi Revisi',
                'president_name' => 'Fajar Ramadhan (Data Simulasi)',
                'president_nim' => '23753015',
                'president_batch' => '2023',
                'president_program' => 'D4 Teknologi Rekayasa Perangkat Lunak',
                'president_department' => 'Teknologi Informasi',
                'vice_president_name' => 'Nisa Aulia (Data Simulasi)',
                'vice_president_nim' => '24754022',
                'vice_president_batch' => '2024',
                'vice_president_program' => 'D4 Akuntansi Perpajakan',
                'vice_president_department' => 'Ekonomi dan Bisnis',
                'vision' => 'Membangun ekosistem kemahasiswaan vokasi yang transparan dan kolaboratif.',
                'missions' => [
                    'Meningkatkan keterbukaan informasi program kerja BEM.',
                    'Mendorong kolaborasi riset terapan lintas jurusan.',
                ],
                'work_programs' => [
                    'Klinik Aspirasi Mahasiswa Terpadu',
                    'Pekan Inovasi Vokasi POLINELA',
                ],
                'registration_status' => CandidatePair::STATUS_REVISION_REQUIRED,
                'verification_notes' => 'Mohon unggah foto pasangan calon terbaru serta lengkapi dokumen KTM Ketua dan Surat Pernyataan.',
            ]
        );

        CandidatePair::updateOrCreate(
            ['election_id' => $election->id, 'owner_user_id' => $candUser2->id],
            [
                'scope' => 'bem',
                'ballot_number' => 2,
                'pair_name' => 'Pasangan Calon Nomor Urut 2',
                'president_name' => 'Dimas Saputra (Data Simulasi)',
                'president_nim' => '23754008',
                'president_batch' => '2023',
                'president_program' => 'D4 Agribisnis Pangan',
                'president_department' => 'Ekonomi dan Bisnis',
                'vice_president_name' => 'Siti Rahmawati (Data Simulasi)',
                'vice_president_nim' => '24754019',
                'vice_president_batch' => '2024',
                'vice_president_program' => 'D4 Akuntansi Perpajakan',
                'vice_president_department' => 'Ekonomi dan Bisnis',
                'photo_path' => 'private/candidates/seed/pair-2.jpg',
                'vision' => 'Menjadikan organisasi mahasiswa Politeknik Negeri Lampung pelopor inovasi teknologi terapan dan pengabdian masyarakat yang berdampak luas.',
                'missions' => [
                    'Memperluas jejaring riset terapan dan magang industri berbasis jurusan.',
                    'Mendorong digitalisasi administrasi organisasi kemahasiswaan.',
                ],
                'registration_status' => CandidatePair::STATUS_APPROVED,
                'approved_by' => $admin->id,
                'approved_at' => now(),
            ]
        );

        CandidatePair::updateOrCreate(
            ['election_id' => $election->id, 'owner_user_id' => $candUser3->id],
            [
                'scope' => 'bem',
                'pair_name' => 'Bakal Paslon Simulasi Revisi',
                'president_name' => 'Fajar Ramadhan (Data Simulasi)',
                'president_nim' => '23753015',
                'president_batch' => '2023',
                'president_program' => 'D4 Teknologi Rekayasa Perangkat Lunak',
                'president_department' => 'Teknologi Informasi',
                'vice_president_name' => 'Nisa Aulia (Data Simulasi)',
                'vice_president_nim' => '24754022',
                'vice_president_batch' => '2024',
                'vice_president_program' => 'D4 Akuntansi Perpajakan',
                'vice_president_department' => 'Ekonomi dan Bisnis',
                'vision' => 'Membangun ekosistem kemahasiswaan vokasi yang transparan dan kolaboratif.',
                'missions' => [
                    'Meningkatkan keterbukaan informasi program kerja BEM.',
                    'Mendorong kolaborasi riset terapan lintas jurusan.',
                ],
                'work_programs' => [
                    'Klinik Aspirasi Mahasiswa Terpadu',
                    'Pekan Inovasi Vokasi POLINELA',
                ],
                'registration_status' => CandidatePair::STATUS_REVISION_REQUIRED,
                'verification_notes' => 'Mohon unggah foto pasangan calon terbaru serta lengkapi dokumen KTM Ketua dan Surat Pernyataan.',
            ]
        );

        Announcement::updateOrCreate(
            ['slug' => 'jadwal-verifikasi-berkas-bakal-paslon-2026'],
            [
                'title' => 'Jadwal Resmi Pemeriksaan & Perbaikan Berkas Bakal Pasangan Calon 2026',
                'category' => 'Kandidat',
                'summary' => 'Bakal pasangan calon yang telah mengunggah dokumen melalui portal pendaftaran diminta memantau status verifikasi secara berkala.',
                'content' => [
                    'Komisi Pemilihan Raya Mahasiswa (KPRM) POLINELA menginformasikan bahwa tahap pemeriksaan kelengkapan administrasi bakal pasangan calon sedang berlangsung.',
                    'Calon kandidat yang menerima catatan kekurangan berkas dapat langsung melakukan perbaikan dokumen melalui portal resmi.',
                ],
                'published_by_name' => 'Panitia Verifikasi KPRM POLINELA',
                'author_id' => $admin->id,
                'is_pinned' => true,
                'is_published' => true,
                'published_at' => now(),
            ]
        );

        Documentation::updateOrCreate(
            ['title' => 'Rapat Pleno Pembentukan KPRM & Penetapan Tata Tertib'],
            [
                'category' => 'Sosialisasi',
                'date_label' => '28 November 2026',
                'location' => 'Aula Gedung Serba Guna POLINELA',
                'description' => 'Pembahasan draf peraturan pemilihan raya bersama perwakilan Majelis Permusyawaratan Mahasiswa dan himpunan jurusan.',
                'photo_count' => 14,
                'created_by' => $admin->id,
                'is_published' => true,
            ]
        );
    }
}

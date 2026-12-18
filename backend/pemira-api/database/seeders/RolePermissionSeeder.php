<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run()
    {
        $permissions = [
            'manage_users' => 'Mengelola akun mahasiswa, panitia, dan kandidat',
            'manage_elections' => 'Mengatur jadwal, countdown, dan masa voting',
            'approve_candidates' => 'Mengesahkan pasangan calon dan nomor urut',
            'publish_results' => 'Membuka dan menutup publikasi hasil resmi',
            'view_audit_logs' => 'Melihat log aktivitas sistem',
            'verify_candidates' => 'Memeriksa berkas pendaftaran kandidat',
            'manage_documentations' => 'Mengelola dokumentasi kegiatan',
            'handle_complaints' => 'Menindaklanjuti pengaduan mahasiswa',
            'submit_candidate_profile' => 'Mengisi formulir & berkas kandidat',
            'cast_ballot' => 'Memberikan suara pada masa voting',
        ];

        $permissionModels = [];
        foreach ($permissions as $slug => $name) {
            $permissionModels[$slug] = Permission::updateOrCreate(
                ['slug' => $slug],
                ['name' => $name]
            );
        }

        $roleConfigs = [
            Role::ADMIN => [
                'name' => 'Administrator Sistem',
                'description' => 'Pusat kendali penuh konfigurasi, jadwal, pengesahan kandidat, dan publikasi hasil (tanpa akses pilihan individu).',
                'permissions' => ['manage_users', 'manage_elections', 'approve_candidates', 'publish_results', 'view_audit_logs'],
            ],
            Role::COMMITTEE => [
                'name' => 'Panitia Pelaksana',
                'description' => 'Verifikasi dokumen kandidat, pengelolaan dokumentasi, tindak lanjut pengaduan, dan pelaporan.',
                'permissions' => ['verify_candidates', 'manage_documentations', 'handle_complaints'],
            ],
            Role::CANDIDATE => [
                'name' => 'Pasangan Calon Kandidat',
                'description' => 'Akun undangan resmi untuk pengisian biodata, visi-misi, dan dokumen persyaratan.',
                'permissions' => ['submit_candidate_profile'],
            ],
            Role::VOTER => [
                'name' => 'Mahasiswa Pemilih (DPT)',
                'description' => 'Pemilih terdaftar dengan hak satu suara.',
                'permissions' => ['cast_ballot'],
            ],
        ];

        foreach ($roleConfigs as $slug => $cfg) {
            $role = Role::updateOrCreate(
                ['slug' => $slug],
                ['name' => $cfg['name'], 'description' => $cfg['description']]
            );

            $ids = collect($cfg['permissions'])
                ->map(fn (string $p) => $permissionModels[$p]->id)
                ->all();

            $role->permissions()->sync($ids);
        }
    }
}

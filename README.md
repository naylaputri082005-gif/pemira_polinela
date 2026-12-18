# Sistem Informasi PEMIRA POLINELA

Sistem Informasi Pemilihan Raya Mahasiswa (PEMIRA) **Politeknik Negeri Lampung** berbasis arsitektur terpisah **5 portal web Next.js** yang terintegrasi ke **1 REST API Laravel 9 + Sanctum** dan basis data relasional **MySQL (`pemira_polinela`)** berstandar 3NF.

## Arsitektur & Struktur Proyek

```text
pemirapolinela/
├── backend/pemira-api/               # REST API Laravel 9 + Sanctum + MySQL (Port 8000)
├── frontend/
│   ├── information/                  # Portal Informasi Publik (Port 3000)
│   ├── admin/                        # Portal Admin KPRM (Port 3001 - RBAC: admin)
│   ├── candidate-registration/       # Portal Pendaftaran Kandidat (Port 3002 - RBAC: candidate)
│   ├── committee/                    # Portal Panitia Verifikasi (Port 3003 - RBAC: committee)
│   └── voting/                       # Portal E-Voting Mahasiswa (Port 3004 - RBAC: voter)
└── documentation/                    # Dokumentasi arsitektur, API, skema DB, laporan PDF & lampiran screenshot
```

## Fitur Keamanan Utama

- **Ballot Anonymity**: Tabel `ballots` secara struktural dipisahkan dari `users` dan `voter_profiles` (tanpa kolom `user_id` maupun `voter_profile_id`).
- **Transaksi Atomik & Anti Double-Voting**: `DB::transaction()` dengan `lockForUpdate()` serta trigger database `trg_voter_profiles_prevent_revote`.
- **RBAC & Portal Matching**: Token Laravel Sanctum dibatasi per peran (`admin`, `committee`, `candidate`, `voter`) dan diverifikasi lewat middleware `RoleMiddleware`.
- **Private File Storage**: Foto dan dokumen persyaratan kandidat disimpan di disk privat (`storage/app/private/`) dan hanya dapat diakses melalui endpoint terotorisasi.
- **Rate Limiting & Audit Log**: Pembatasan laju pada login, voting, dan pengaduan; setiap aktivitas sensitif dicatat ke `audit_logs` tanpa menyimpan pilihan suara maupun kata sandi.

## Keamanan Repositori

File sensitif dan runtime berikut **dikecualikan** melalui `.gitignore` dan tidak disertakan di repositori ini:

- `.env` dan seluruh `.env.local` (gunakan `.env.example` sebagai acuan konfigurasi)
- Kunci privat, sertifikat (`*.key`, `*.pem`, `*.crt`), dan dump basis data (`*.sql`, `*.sqlite`, `*.db`)
- Dokumen & foto privat kandidat (`backend/pemira-api/storage/app/private/`)
- File log, cache, session (`storage/logs/`, `storage/framework/`)
- Dependensi dan build artifact (`vendor/`, `node_modules/`, `.next/`)

> **Catatan:** Data pada `DemoPemiraSeeder.php` hanya ditujukan untuk pengujian lokal/simulasi. Segera ganti seluruh kredensial bawaan sebelum melakukan deployment ke server produksi.

## Panduan Menjalankan Secara Lokal

### 1. Backend API (`backend/pemira-api`)

```bash
cd backend/pemira-api
composer install
cp .env.example .env
php artisan key:generate
# Sesuaikan konfigurasi DB_DATABASE=pemira_polinela pada file .env
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

### 2. Frontend (5 Portal Next.js)

Salin `.env.example` menjadi `.env.local` pada masing-masing folder di bawah `frontend/`, lalu jalankan:

```bash
# Terminal 1 - Informasi (Port 3000)
cd frontend/information && npm install && npm run dev

# Terminal 2 - Admin (Port 3001)
cd frontend/admin && npm install && npm run dev

# Terminal 3 - Pendaftaran Kandidat (Port 3002)
cd frontend/candidate-registration && npm install && npm run dev

# Terminal 4 - Panitia (Port 3003)
cd frontend/committee && npm install && npm run dev

# Terminal 5 - E-Voting (Port 3004)
cd frontend/voting && npm install && npm run dev
```

## Tim Pengembang

- **Nayla Putri Syafira A** (NPM `24781019`)
- **Nadiya Ghefira El Firsi** (NPM `24781018`)

Mata Kuliah Pemrograman Basis Data — Politeknik Negeri Lampung (2026).

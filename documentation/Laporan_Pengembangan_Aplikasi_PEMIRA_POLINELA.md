# LAPORAN PENGEMBANGAN APLIKASI
## Sistem Informasi Pemilihan Raya Mahasiswa (PEMIRA) Politeknik Negeri Lampung

**Mata Kuliah:** Pemrograman Basis Data (Semester 5)  
**Institusi:** Politeknik Negeri Lampung (POLINELA)  
**Lokasi Proyek:** `pemirapolinela/`  
**Tanggal Penyusunan:** 18 Desember 2026  

---

## BAB 1 — PENDAHULUAN

### 1.1 Latar Belakang dan Rumusan Masalah
Pemilihan Raya Mahasiswa (PEMIRA) di Politeknik Negeri Lampung merupakan agenda demokrasi kampus tahunan untuk memilih kepemimpinan mahasiswa tingkat Badan Eksekutif Mahasiswa (BEM) maupun tingkat Himpunan Mahasiswa Jurusan (HMJ). Pada penyelenggaraan konvensional atau sistem terpisah tanpa basis data terpusat, panitia dan mahasiswa sering menghadapi kendala berikut:

1. **Penyebaran informasi tidak terpusat**: jadwal tahapan, daftar pasangan calon, pengumuman resmi, dan dokumentasi kegiatan belum tersaji dalam satu portal publik yang sinkron dengan status panitia/admin.
2. **Risiko pemungutan suara ganda dan kebocoran privasi**: sistem voting harus menjamin satu pemilih hanya memiliki satu suara (*one voter, one vote*), sekaligus memutus hubungan antara identitas pemilih dengan pilihan pasangan calon (*ballot anonymity*).
3. **Alur verifikasi kandidat manual**: pendaftaran bakal pasangan calon, pemeriksaan dokumen persyaratan (KTM, transkrip, surat pernyataan, visi-misi), dan revisi berkas belum terintegrasi antara kandidat, panitia, dan admin.
4. **Kontrol publikasi hasil dan audit**: hasil perolehan suara tidak boleh bocor sebelum ditetapkan secara resmi oleh admin, dan setiap perubahan sensitif harus tercatat di *audit log*.

**Rumusan Masalah:**
1. Bagaimana merancang arsitektur basis data relasional (MySQL 3NF) yang memisahkan identitas pemilih dari data surat suara secara struktural namun tetap mencegah *double voting*?
2. Bagaimana membangun ekosistem 5 portal web terpisah hak akses yang tersinkronisasi melalui satu REST API terpusat berbasis Role-Based Access Control (RBAC)?
3. Bagaimana memastikan keamanan data masukan, integritas transaksi voting, mekanisme *View*/*Trigger*/*Stored Procedure*, serta *backup* dan *recovery* basis data?

### 1.2 Tujuan Aplikasi
1. Menyediakan pusat informasi resmi PEMIRA POLINELA yang dapat diakses publik tanpa login (`frontend/information`).
2. Menyediakan bilik pemungutan suara elektronik yang aman, transparan, atomik, dan merahasiakan pilihan individu (`frontend/voting`).
3. Memfasilitasi pendaftaran dan revisi berkas pasangan calon undangan secara terstruktur (`frontend/candidate-registration`).
4. Mempermudah operasional verifikasi berkas kandidat, penanganan pengaduan mahasiswa, dan dokumentasi oleh panitia (`frontend/committee`).
5. Menyediakan pusat kendali sistem bagi Admin KPRM untuk mengelola DPT, kandidat, jadwal, masa voting, publikasi hasil, dan audit log (`frontend/admin`).

### 1.3 Ruang Lingkup
Sistem dikembangkan dengan pendekatan modular dalam repositori `pemirapolinela/`:
- **Backend & REST API (`backend/pemira-api`)**: Laravel 9.52.24 (PHP 8.0.30) + Laravel Sanctum 2.15.1 + MySQL (`pemira_polinela`).
- **5 Website Frontend (Next.js App Router + TypeScript + Tailwind CSS)**:
  1. `frontend/information` — Portal Informasi Publik (`http://localhost:3000`, target `info.pemira-polinela.id`)
  2. `frontend/admin` — Portal Admin (`http://localhost:3001`, target `admin.pemira-polinela.id`)
  3. `frontend/candidate-registration` — Portal Pendaftaran Kandidat (`http://localhost:3002`, target `daftar.pemira-polinela.id`)
  4. `frontend/committee` — Portal Panitia (`http://localhost:3003`, target `panitia.pemira-polinela.id`)
  5. `frontend/voting` — Portal E-Voting (`http://localhost:3004`, target `vote.pemira-polinela.id`)

### 1.4 Jenis Pengguna dan Perannya
Sistem mendukung **5 jenis pengguna (aktor)**:

| No | Peran | Slug Role | Portal Akses | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Publik / Mahasiswa Umum** | *(tanpa login)* | `frontend/information` (3000) | Melihat *countdown*, jadwal tahapan, alur voting, profil paslon sah, pengumuman, dokumentasi, mengirim pengaduan, dan melihat hasil resmi setelah dibuka admin. |
| 2 | **Pemilih (DPT)** | `voter` | `frontend/voting` (3004) | Login dengan NIM/email, memverifikasi kelayakan DPT, meninjau visi-misi paslon BEM, memberikan 1 suara secara rahasia, menerima bukti partisipasi, dan logout. |
| 3 | **Pasangan Calon / Kandidat** | `candidate` | `frontend/candidate-registration` (3002) | Login dengan akun aktivasi resmi admin, mengisi formulir ketua & wakil, mengunggah foto & dokumen persyaratan, mengirim berkas, dan memperbaiki berkas bila diminta revisi. |
| 4 | **Panitia KPRM** | `committee` | `frontend/committee` (3003) | Memeriksa & mengunduh dokumen kandidat, memberi keputusan `verified` atau `revision_required`, menangani pengaduan mahasiswa, mencatat dokumentasi, dan mengirim laporan kegiatan ke admin. |
| 5 | **Admin KPRM** | `admin` | `frontend/admin` (3001) | Mengelola akun DPT, akun panitia, aktivasi & pengesahan paslon (`approved`), jadwal & saklar masa voting, pengumuman, publikasi hasil resmi, serta memantau audit log. Admin **tidak dapat** melihat pilihan individu pemilih. |

---

## BAB 2 — ANALISIS KEBUTUHAN

### 2.1 Daftar Fitur Sesuai Kontrak Proyek (Master Prompt) dan Status

| Tahap | Modul / Fitur Utama | Status | Keterangan Realisasi |
| :--- | :--- | :--- | :--- |
| Tahap 0 | Analisis kebutuhan, RBAC, arsitektur, desain DB awal | **Selesai** | Dokumen di `documentation/architecture/tahap-0-rancangan-sistem.md`. |
| Tahap 1 | Website Informasi (`frontend/information`) | **Selesai** | Beranda, hero + campus bg + link panduan Google Drive, countdown live, jadwal 3-kolom, alur voting, kandidat BEM & 8 jurusan, dokumentasi, pengumuman, pengaduan + WA gateway, hasil resmi terkunci. |
| Tahap 2 | Backend API & Database (`backend/pemira-api`) | **Selesai** | Laravel 9 + Sanctum + 15 tabel domain MySQL + View + Trigger + Stored Procedure + RBAC + Rate Limiting + Audit Log. |
| Tahap 3 | Website Admin (`frontend/admin`) | **Selesai** | Login, dashboard statistik agregat, manajemen pemilih, panitia, kandidat, jadwal & saklar voting instan, berita/pengumuman, pengaduan, publikasi hasil, audit log. |
| Tahap 4 | Website Pendaftaran Kandidat (`frontend/candidate-registration`) | **Selesai** | Login kandidat undangan, dashboard status verifikasi, formulir ketua & wakil + visi-misi-proker, upload foto & dokumen privat, pengiriman & perbaikan berkas. |
| Tahap 5 | Website Panitia (`frontend/committee`) | **Selesai** | Login panitia, dashboard operasional, verifikasi kandidat & unduh berkas privat, tindak lanjut pengaduan, dokumentasi kegiatan, laporan ke admin. |
| Tahap 6 | Website Voting (`frontend/voting`) | **Selesai** | Login pemilih, verifikasi DPT, kartu paslon & detail visi-misi, konfirmasi akhir, pencatatan suara transaksional, pencegahan suara ganda (`409`), kode bukti partisipasi, logout. |
| Tahap 7 | Integrasi Penuh 5 Website & Live Sync | **Selesai** | Seluruh 5 portal terhubung ke `pemira-api` dengan `cache: "no-store"`, auto-sync saat fokus/berkala, CORS lengkap, serta lulus tes E2E `FullEcosystemIntegrationTest`. |
| Tahap 8 | Pengujian Keamanan Mendalam & Load Testing | **Sebagian / Terjadwal** | Pengujian unit/integrasi/keamanan dasar & trigger sudah lulus di PHPUnit; audit penetrasi & *load testing* skala penuh dijadwalkan pada fase Tahap 8. |
| Tahap 9 | Deployment Produksi (VPS, HTTPS, Reverse Proxy, Isolasi) | **Belum** | Disiapkan untuk fase deployment setelah Tahap 8 selesai. |

### 2.2 Kebutuhan Non-Fungsional (Minimal 3)
1. **Keamanan & Kerahasiaan Pilihan (*Ballot Secrecy*)**: Tabel `ballots` secara struktural dilarang menyimpan `user_id` atau `voter_profile_id`; `AuditLogger` menghapus `candidate_pair_id`, `choice`, dan `password`; seluruh password di-*hash* menggunakan `bcrypt` (`Hash::make`); dan berkas sensitif kandidat disimpan pada disk privat `storage/app/private/`.
2. **Keandalan, Integritas Transaksional & Pembatasan Laju (*Rate Limiting*)**: Pencatatan suara berjalan dalam `DB::transaction()` dengan `lockForUpdate()` serta diperkuat trigger database `trg_voter_profiles_prevent_revote`. Endpoint sensitif dibatasi lajunya (`auth-login`: 10/menit, `voting-cast`: 5/menit, `public-complaints`: 5/menit, `api`: 60/menit).
3. **Kegunaan (*Usability*), Responsivitas & Sinkronisasi Antarportal**: Antarmuka responsif untuk perangkat desktop maupun mobile, dilengkapi *auto-sync* (`focus`, `visibilitychange`, dan *polling* berkala) sehingga perubahan konfigurasi dari Portal Admin langsung tersinkronisasi ke portal lainnya.

### 2.3 Timeline Rencana dan Realisasi

| Tahap | Deskripsi Pekerjaan | Rencana | Realisasi |
| :--- | :--- | :--- | :--- |
| Tahap 0 | Analisis & Perencanaan Sistem | Minggu 1 | Selesai (12 Des 2026) |
| Tahap 1 | Pembangunan Website Informasi | Minggu 2 | Selesai (12–14 Des 2026) |
| Tahap 2 | Pembangunan Backend Laravel 9 & Basis Data MySQL | Minggu 3 | Selesai (14 Des 2026) |
| Tahap 3 | Pembangunan Website Admin | Minggu 4 | Selesai (14 Des 2026) |
| Tahap 4 | Pembangunan Website Pendaftaran Kandidat | Minggu 5 | Selesai (17 Des 2026) |
| Tahap 5 | Pembangunan Website Panitia | Minggu 6 | Selesai (17 Des 2026) |
| Tahap 6 | Pembangunan Website Voting | Minggu 7 | Selesai (17 Des 2026) |
| Tahap 7 | Integrasi Lintas 5 Portal & Sinkronisasi Live | Minggu 8 | Selesai (18 Des 2026) |
| Tahap 8–9 | Pengujian Keamanan Lanjutan & Deployment | Minggu 9–10 | Berjalan / Terjadwal |

---

## BAB 3 — PERANCANGAN BASIS DATA

### 3.1 Entity Relationship Diagram (ERD)
Basis data `pemira_polinela` terdiri dari **15 tabel domain utama yang berelasi** (ditambah tabel pendukung Laravel `personal_access_tokens`, `password_resets`, `failed_jobs`). Perhatikan bahwa entitas `ballots` **sengaja tidak memiliki relasi ke `users` maupun `voter_profiles`** demi menjaga kerahasiaan suara.

```mermaid
erDiagram
    roles ||--o{ users : "memiliki"
    roles ||--o{ role_permission : "dipetakan"
    permissions ||--o{ role_permission : "dipetakan"

    elections ||--o{ election_stages : "memiliki"
    elections ||--o{ voter_profiles : "mendaftar_DPT"
    elections ||--o{ candidate_pairs : "mengadakan"
    elections ||--o{ ballots : "menerima_suara"
    users ||--o{ elections : "mengesahkan_hasil"

    users ||--o{ voter_profiles : "berpartisipasi"
    users ||--o{ candidate_pairs : "memiliki_akun"
    users ||--o{ candidate_pairs : "verifikasi_panitia"
    users ||--o{ candidate_pairs : "pengesahan_admin"

    candidate_pairs ||--o{ candidate_documents : "melampirkan"
    users ||--o{ candidate_documents : "memeriksa"
    candidate_pairs ||--o{ ballots : "dipilih_pada"

    users ||--o{ announcements : "menulis"
    users ||--o{ documentations : "mengelola"
    users ||--o{ complaints : "menangani"
    users ||--o{ committee_reports : "melaporkan"
    users ||--o{ audit_logs : "melakukan_aksi"
```

### 3.2 Daftar Tabel yang Berelasi (15 Tabel Domain)
1. `roles` — Daftar peran pengguna (`admin`, `committee`, `candidate`, `voter`)
2. `permissions` — Daftar hak akses granular
3. `role_permission` — Tabel pivot relasi *many-to-many* peran dan izin
4. `users` — Akun pengguna seluruh portal login
5. `elections` — Konfigurasi periode pemilihan, masa voting, dan status publikasi hasil
6. `election_stages` — Tahapan jadwal linimasa PEMIRA
7. `voter_profiles` — Status kelayakan DPT dan tanda sudah memilih per pemilihan
8. `candidate_pairs` — Data pasangan calon (BEM / Jurusan) beserta status pendaftaran
9. `candidate_documents` — Metadata berkas persyaratan pasangan calon
10. `ballots` — Surat suara anonim (*tanpa* `user_id` atau `voter_profile_id`)
11. `announcements` — Pengumuman resmi PEMIRA
12. `documentations` — Galeri dan catatan dokumentasi kegiatan
13. `complaints` — Tiket pengaduan dan aspirasi mahasiswa
14. `committee_reports` — Laporan kegiatan panitia kepada admin
15. `audit_logs` — Jejak audit aktivitas penting sistem

### 3.3 Kamus Data untuk Semua Tabel

#### 1. `roles`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID peran |
| `slug` | `VARCHAR(40)` | NO | - | `UNIQUE` | Kode peran (`admin`, `committee`, `candidate`, `voter`) |
| `name` | `VARCHAR(80)` | NO | - | - | Nama tampilan peran |
| `description` | `VARCHAR(255)` | YES | `NULL` | - | Deskripsi singkat kewenangan |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 2. `permissions`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID izin |
| `slug` | `VARCHAR(80)` | NO | - | `UNIQUE` | Kode izin granular |
| `name` | `VARCHAR(120)` | NO | - | - | Nama deskriptif izin |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 3. `role_permission`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `role_id` | `BIGINT UNSIGNED` | NO | - | `PK, FK -> roles.id (CASCADE)` | Referensi peran |
| `permission_id` | `BIGINT UNSIGNED` | NO | - | `PK, FK -> permissions.id (CASCADE)` | Referensi izin |

#### 4. `users`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID pengguna |
| `role_id` | `BIGINT UNSIGNED` | NO | - | `FK -> roles.id (RESTRICT)` | Peran pengguna |
| `name` | `VARCHAR(120)` | NO | - | - | Nama lengkap pengguna |
| `email` | `VARCHAR(160)` | NO | - | `UNIQUE` | Email resmi / login |
| `nim_or_nip` | `VARCHAR(40)` | YES | `NULL` | `UNIQUE` | NIM / NIP / Kode undangan |
| `department` | `VARCHAR(120)` | YES | `NULL` | - | Jurusan (untuk mahasiswa) |
| `study_program` | `VARCHAR(120)` | YES | `NULL` | - | Program studi |
| `batch_year` | `VARCHAR(10)` | YES | `NULL` | - | Tahun angkatan |
| `is_active` | `TINYINT(1)` | NO | `1` | `INDEX` | Status aktif akun |
| `email_verified_at` | `TIMESTAMP` | YES | `NULL` | - | Verifikasi email |
| `last_login_at` | `TIMESTAMP` | YES | `NULL` | - | Login terakhir |
| `password` | `VARCHAR(255)` | NO | - | - | Hash password bcrypt |
| `remember_token` | `VARCHAR(100)` | YES | `NULL` | - | Token sesi web |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 5. `elections`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID periode pemilihan |
| `title` | `VARCHAR(160)` | NO | - | - | Judul resmi pemilihan |
| `period_label` | `VARCHAR(60)` | NO | - | - | Label periode (mis. `PEMIRA POLINELA 2026`) |
| `theme_title` | `VARCHAR(255)` | NO | - | - | Tema besar hero Portal Informasi |
| `voting_start_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu mulai voting (target countdown awal) |
| `voting_end_at` | `TIMESTAMP` | YES | `NULL` | - | Batas tutup masa voting |
| `is_voting_open` | `TINYINT(1)` | NO | `0` | - | Saklar master pembukaan voting |
| `is_results_published` | `TINYINT(1)` | NO | `0` | - | Saklar publikasi hasil resmi ke publik |
| `results_published_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu hasil dibuka |
| `results_published_by` | `BIGINT UNSIGNED` | YES | `NULL` | `FK -> users.id (SET NULL)` | Admin yang mempublikasikan hasil |
| `scheduled_announcement_at` | `TIMESTAMP` | YES | `NULL` | - | Jadwal rencana pengumuman hasil |
| `official_note` | `TEXT` | YES | `NULL` | - | Catatan resmi KPRM pada halaman hasil |
| `is_active` | `TINYINT(1)` | NO | `1` | `INDEX` | Penanda pemilihan aktif |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 6. `election_stages`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID tahapan |
| `election_id` | `BIGINT UNSIGNED` | NO | - | `FK -> elections.id (CASCADE)` | Pemilihan induk |
| `order_number` | `INT UNSIGNED` | NO | - | - | Urutan tahap (`1..n`) |
| `title` | `VARCHAR(140)` | NO | - | - | Nama tahapan |
| `period_label` | `VARCHAR(80)` | NO | - | - | Rentang tanggal tampilan |
| `start_at`, `end_at` | `TIMESTAMP` | YES | `NULL` | - | Batas waktu terstruktur |
| `description` | `TEXT` | YES | `NULL` | - | Uraian tahapan |
| `status` | `VARCHAR(20)` | NO | `'upcoming'` | `INDEX` | `completed`, `active`, `upcoming` |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 7. `voter_profiles`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID profil pemilih |
| `election_id` | `BIGINT UNSIGNED` | NO | - | `FK -> elections.id, UNIQUE(election_id, user_id)` | Pemilihan |
| `user_id` | `BIGINT UNSIGNED` | NO | - | `FK -> users.id, UNIQUE(election_id, user_id)` | Akun mahasiswa |
| `is_eligible` | `TINYINT(1)` | NO | `1` | `INDEX` | Status masuk DPT |
| `has_voted` | `TINYINT(1)` | NO | `0` | `INDEX` | Status sudah menggunakan hak pilih |
| `voted_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu pencoblosan |
| `participation_receipt` | `VARCHAR(64)` | YES | `NULL` | `UNIQUE` | Kode bukti partisipasi (tanpa info pilihan) |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 8. `candidate_pairs`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID pasangan calon |
| `election_id` | `BIGINT UNSIGNED` | NO | - | `FK -> elections.id (CASCADE)` | Pemilihan |
| `owner_user_id` | `BIGINT UNSIGNED` | NO | - | `FK -> users.id (CASCADE)` | Akun login kandidat |
| `scope` | `VARCHAR(20)` | NO | `'bem'` | `INDEX` | `bem` atau `jurusan` |
| `department_name` | `VARCHAR(120)` | YES | `NULL` | `INDEX` | Nama jurusan (bila `scope='jurusan'`) |
| `ballot_number` | `INT UNSIGNED` | YES | `NULL` | - | Nomor urut resmi dari admin |
| `pair_name` | `VARCHAR(140)` | YES | `NULL` | - | Nama pasangan calon |
| `president_name`, `vice_president_name` | `VARCHAR(120)` | NO | - | - | Nama calon ketua & wakil |
| `president_nim`, `vice_president_nim` | `VARCHAR(40)` | YES | `NULL` | - | NIM ketua & wakil |
| `president_batch`, `vice_president_batch` | `VARCHAR(10)` | YES | `NULL` | - | Angkatan ketua & wakil |
| `president_program`, `vice_president_program` | `VARCHAR(120)` | YES | `NULL` | - | Prodi ketua & wakil |
| `president_department`, `vice_president_department` | `VARCHAR(120)` | YES | `NULL` | - | Jurusan ketua & wakil |
| `photo_path` | `VARCHAR(255)` | YES | `NULL` | - | Path relatif di disk privat `local` |
| `vision` | `TEXT` | YES | `NULL` | - | Visi pasangan calon |
| `missions`, `work_programs` | `LONGTEXT (JSON)` | YES | `NULL` | `CHECK (json_valid(...))` | Daftar misi & proker |
| `registration_status` | `VARCHAR(30)` | NO | `'draft'` | `INDEX` | `draft`, `submitted`, `revision_required`, `verified`, `approved`, `rejected` |
| `verification_notes` | `TEXT` | YES | `NULL` | - | Catatan verifikasi panitia |
| `verified_by` | `BIGINT UNSIGNED` | YES | `NULL` | `FK -> users.id (SET NULL)` | Panitia verifikator |
| `verified_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu verifikasi |
| `approved_by` | `BIGINT UNSIGNED` | YES | `NULL` | `FK -> users.id (SET NULL)` | Admin pengesah |
| `approved_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu pengesahan |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 9. `candidate_documents`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID dokumen |
| `candidate_pair_id` | `BIGINT UNSIGNED` | NO | - | `FK -> candidate_pairs.id (CASCADE)` | Pasangan calon |
| `document_type` | `VARCHAR(60)` | NO | - | - | `ktm_ketua`, `ktm_wakil`, `transkrip`, `surat_pernyataan`, `visi_misi_pdf` |
| `original_filename` | `VARCHAR(255)` | NO | - | - | Nama berkas asli ter-sanitasi |
| `stored_path` | `VARCHAR(255)` | NO | - | - | Path disk privat |
| `mime_type` | `VARCHAR(100)` | NO | - | - | Tipe MIME file |
| `file_size` | `BIGINT UNSIGNED` | NO | - | - | Ukuran dalam byte |
| `review_status` | `VARCHAR(30)` | NO | `'pending'` | - | Status periksa panitia |
| `review_note` | `TEXT` | YES | `NULL` | - | Catatan pemeriksa |
| `reviewed_by` | `BIGINT UNSIGNED` | YES | `NULL` | `FK -> users.id (SET NULL)` | Panitia pemeriksa |
| `created_at`, `updated_at` | `TIMESTAMP` | YES | `NULL` | - | Waktu buat & ubah |

#### 10. `ballots`
| Kolom | Tipe Data | Null | Default | Key / Constraint | Keterangan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | NO | `AUTO_INCREMENT` | `PK` | ID surat suara |
| `election_id` | `BIGINT UNSIGNED` | NO | - | `FK -> elections.id, IDX(election_id, candidate_pair_id)` | Pemilihan |
| `candidate_pair_id` | `BIGINT UNSIGNED` | NO | - | `FK -> candidate_pairs.id (RESTRICT)` | Pasangan calon yang dipilih |
| `cast_hash` | `VARCHAR(64)` | NO | - | `UNIQUE` | Hash SHA-256 acak unik surat suara |
| `created_at` | `TIMESTAMP` | NO | `current_timestamp()` | - | Waktu suara masuk |

#### 11–15. Tabel Konten, Layanan & Audit
- **`announcements`**: `id` (`PK`), `title` (`VARCHAR(180)`), `slug` (`VARCHAR(200) UNIQUE`), `category` (`VARCHAR(60) IDX`), `summary` (`TEXT`), `content` (`LONGTEXT JSON`), `published_by_name` (`VARCHAR(120)`), `author_id` (`FK -> users.id SET NULL`), `is_pinned` (`TINYINT(1)`), `is_published` (`TINYINT(1) IDX`), `published_at`, `created_at`, `updated_at`.
- **`documentations`**: `id` (`PK`), `title` (`VARCHAR(180)`), `category` (`VARCHAR(60) IDX`), `date_label` (`VARCHAR(60)`), `location` (`VARCHAR(160)`), `description` (`TEXT`), `cover_image_path` (`VARCHAR(255)`), `gallery_paths` (`LONGTEXT JSON`), `photo_count` (`INT UNSIGNED`), `created_by` (`FK -> users.id SET NULL`), `is_published` (`TINYINT(1) IDX`), `created_at`, `updated_at`.
- **`complaints`**: `id` (`PK`), `ticket_code` (`VARCHAR(32) UNIQUE`), `reporter_name` (`VARCHAR(120)`), `nim` (`VARCHAR(40)`), `email` (`VARCHAR(160)`), `category` (`VARCHAR(60) IDX`), `subject` (`VARCHAR(180)`), `message` (`TEXT`), `is_anonymous` (`TINYINT(1)`), `status` (`VARCHAR(30) IDX`), `resolution_note` (`TEXT`), `handled_by` (`FK -> users.id SET NULL`), `handled_at`, `created_at`, `updated_at`.
- **`committee_reports`**: `id` (`PK`), `author_id` (`FK -> users.id CASCADE`), `title` (`VARCHAR(180)`), `category` (`VARCHAR(60)`), `summary` (`TEXT`), `status` (`VARCHAR(30)`), `created_at`, `updated_at`.
- **`audit_logs`**: `id` (`PK`), `actor_id` (`FK -> users.id SET NULL`), `actor_role` (`VARCHAR(40)`), `action` (`VARCHAR(100) IDX`), `target_type` (`VARCHAR(80)`), `target_id` (`BIGINT UNSIGNED`), `metadata` (`LONGTEXT JSON`), `ip_address` (`VARCHAR(45)`), `user_agent` (`VARCHAR(255)`), `created_at` (`TIMESTAMP IDX`).

### 3.4 Normalisasi Sampai 3NF

1. **Bentuk Normal Pertama (1NF — *Atomicity & Primary Key*)**:
   - Seluruh tabel memiliki `PRIMARY KEY` tunggal (`id`) atau komposit (`(role_id, permission_id)` pada `role_permission`).
   - Kelompok berulang seperti tahapan jadwal, daftar dokumen persyaratan kandidat, dan daftar suara tidak disimpan sebagai kolom berulang (`tahap1, tahap2, ...` atau `dok1, dok2, ...`), melainkan dipecah ke tabel anak `election_stages`, `candidate_documents`, dan `ballots`.
   - *(Catatan: kolom bertipe JSON seperti `missions`, `work_programs`, `content`, dan `metadata` dimanfaatkan pada MySQL InnoDB sebagai atribut array terstruktur non-kunci yang tidak menjadi target join relasional.)*

2. **Bentuk Normal Kedua (2NF — *Menghilangkan Ketergantungan Parsial*)**:
   - Tabel ber-*composite key* seperti `role_permission(role_id, permission_id)` tidak menyimpan atribut non-kunci yang hanya bergantung pada salah satu kunci; nama peran disimpan di `roles(id, slug, name)` dan nama izin di `permissions(id, slug, name)`.
   - Pada `voter_profiles`, kandidat unik `(election_id, user_id)` dikaitkan dengan atribut yang bergantung penuh pada pasangan *(pemilihan, pemilih)* yaitu `is_eligible`, `has_voted`, `voted_at`, dan `participation_receipt`, bukan profil mahasiswa seperti `name`, `nim_or_nip`, atau `department` (yang tetap berada di `users`).

3. **Bentuk Normal Ketiga (3NF — *Menghilangkan Ketergantungan Transitif*)**:
   - Di `users`, informasi peran seperti `role_name` dan `description` tidak disimpan di tabel `users`, melainkan dinormalisasi ke `roles` via `role_id` sehingga menghindari ketergantungan transitif `users.id -> role_id -> role_name`.
   - Di `voter_profiles`, `elections`, dan `candidate_pairs`, identitas pembuat/verifikator/pengesah hanya mereferensikan `users.id` (`verified_by`, `approved_by`, `results_published_by`, `handled_by`), tidak menduplikasi nama atau email pemeriksa.
   - Di `candidate_documents`, metadata dokumen tidak menduplikasi data paslon, cukup mereferensikan `candidate_pair_id`.
   - Di `ballots`, hanya menyimpan `election_id`, `candidate_pair_id`, `cast_hash`, dan `created_at` tanpa atribut deskriptif paslon maupun identitas pemilih.

---

## BAB 4 — PERANCANGAN APLIKASI

### 4.1 Diagram Arsitektur & Alur Aplikasi

```mermaid
flowchart LR
    subgraph Frontends["5 Aplikasi Web Terpisah (Next.js App Router)"]
        F1["Website Informasi\n(Port 3000 - Publik)"]
        F2["Website Admin\n(Port 3001 - RBAC: admin)"]
        F3["Website Pendaftaran\n(Port 3002 - RBAC: candidate)"]
        F4["Website Panitia\n(Port 3003 - RBAC: committee)"]
        F5["Website Voting\n(Port 3004 - RBAC: voter)"]
    end

    subgraph Backend["Backend REST API (Laravel 9 + Sanctum)"]
        API["/api/public/*\n/api/auth/*\n/api/admin/*\n/api/candidate/*\n/api/committee/*\n/api/voting/*"]
        MW["Middleware:\nCORS, RateLimit,\nauth:sanctum, RoleMiddleware"]
        TX["DB::transaction + lockForUpdate()\n+ AuditLogger"]
    end

    subgraph DataLayer["Lapisan Penyimpanan"]
        DB[("MySQL 8 / MariaDB\npemira_polinela\n15 Tabel + View + Trigger + SP")]
        FS["Local Private Storage\n(storage/app/private/)\nFoto & Dokumen Paslon"]
    end

    F1 & F2 & F3 & F4 & F5 -->|HTTPS / HTTP JSON Bearer Token| MW
    MW --> API --> TX
    TX --> DB
    API --> FS
```

### 4.2 Rancangan Antarmuka (Minimal 5 Halaman)
Aplikasi memiliki lebih dari 20 halaman antarmuka lintas 5 portal; berikut rancangan 6 halaman utama perwakilan seluruh ekosistem:

1. **Halaman Beranda Portal Informasi (`frontend/information/src/app/page.tsx` via `HomeLivePortal.tsx`)**:
   - *Hero Section* layar penuh dengan latar foto kampus transparansi rendah, label periode, judul tema, tombol **Panduan Voting (Google Drive)**, dan panel **Countdown** tersinkronisasi backend.
   - Kotak status **Hasil Pemilihan Resmi** di bawah *hero*, grid 3-kolom **Waktu Pelaksanaan** (kotak berubah biru untuk tahap `Sedang Berlangsung`), infografis **Alur Pemungutan Suara**, kartu **Calon Kandidat** + arsip 8 jurusan model tab tumpuk, galeri **Dokumentasi Kegiatan**, pengumuman, dan tombol mengambang WhatsApp **Pengaduan**.
2. **Halaman Hasil Pemilihan Resmi (`frontend/information/src/app/hasil/page.tsx`)**:
   - Menampilkan status gembok terkunci otomatis apabila `is_published = false` dari backend; setelah admin mempublikasikan hasil resmi, menampilkan statistik partisipasi DPT dan perolehan suara agregat per pasangan calon.
3. **Halaman Manajemen Jadwal & Masa Voting Admin (`frontend/admin/src/app/jadwal/page.tsx`)**:
   - Kontrol saklar **Status Pemungutan Suara Aktif**, tombol instan **Buka/Tutup E-Voting Sekarang**, input waktu mulai/akhir voting, jadwal pengumuman, tema periode, dan pembaruan status serta tanggal tahapan PEMIRA.
4. **Halaman Formulir & Berkas Kandidat (`frontend/candidate-registration/src/app/formulir/page.tsx` & `berkas/page.tsx`)**:
   - Form data Ketua dan Wakil Ketua, visi-misi-program kerja, unggah foto paslon (maks. 2 MB), unggah dokumen persyaratan PDF/JPG/PNG (maks. 5 MB), serta pemantauan catatan revisi panitia.
5. **Halaman Verifikasi Kandidat Panitia (`frontend/committee/src/app/verifikasi/page.tsx`)**:
   - Daftar bakal paslon, pratinjau foto privat melalui endpoint terautentikasi, pengunduhan aman dokumen persyaratan, dan tombol penetapan `Terverifikasi` (`verified`) atau `Perlu Revisi` (`revision_required`).
6. **Halaman Bilik Suara E-Voting (`frontend/voting/src/app/page.tsx`)**:
   - Badge validasi identitas pemilih (`Terdaftar di DPT`, status buka/tutup voting, status `Belum Memilih`/`Sudah Memilih`), kartu pasangan calon berfoto ketua & wakil, modal detail visi-misi, modal konfirmasi akhir, dan layar tanda terima kode partisipasi tanpa mengungkap pilihan.

---

## BAB 5 — IMPLEMENTASI

### 5.1 Skrip SQL Pembuatan Tabel (`SHOW CREATE TABLE` Aktual dari MySQL `pemira_polinela`)

```sql
CREATE TABLE `roles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(40) NOT NULL,
  `name` varchar(80) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `roles_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `permissions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(80) NOT NULL,
  `name` varchar(120) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permissions_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `role_permission` (
  `role_id` bigint(20) unsigned NOT NULL,
  `permission_id` bigint(20) unsigned NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`),
  CONSTRAINT `role_permission_permission_id_foreign` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permission_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `role_id` bigint(20) unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(160) NOT NULL,
  `nim_or_nip` varchar(40) DEFAULT NULL,
  `department` varchar(120) DEFAULT NULL,
  `study_program` varchar(120) DEFAULT NULL,
  `batch_year` varchar(10) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `last_login_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_nim_or_nip_unique` (`nim_or_nip`),
  KEY `users_is_active_index` (`is_active`),
  CONSTRAINT `users_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `elections` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(160) NOT NULL,
  `period_label` varchar(60) NOT NULL,
  `theme_title` varchar(255) NOT NULL,
  `voting_start_at` timestamp NULL DEFAULT NULL,
  `voting_end_at` timestamp NULL DEFAULT NULL,
  `is_voting_open` tinyint(1) NOT NULL DEFAULT 0,
  `is_results_published` tinyint(1) NOT NULL DEFAULT 0,
  `results_published_at` timestamp NULL DEFAULT NULL,
  `results_published_by` bigint(20) unsigned DEFAULT NULL,
  `scheduled_announcement_at` timestamp NULL DEFAULT NULL,
  `official_note` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `elections_is_active_index` (`is_active`),
  CONSTRAINT `elections_results_published_by_foreign` FOREIGN KEY (`results_published_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `election_stages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `election_id` bigint(20) unsigned NOT NULL,
  `order_number` int(10) unsigned NOT NULL,
  `title` varchar(140) NOT NULL,
  `period_label` varchar(80) NOT NULL,
  `start_at` timestamp NULL DEFAULT NULL,
  `end_at` timestamp NULL DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'upcoming',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `election_stages_status_index` (`status`),
  CONSTRAINT `election_stages_election_id_foreign` FOREIGN KEY (`election_id`) REFERENCES `elections` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `voter_profiles` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `election_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `is_eligible` tinyint(1) NOT NULL DEFAULT 1,
  `has_voted` tinyint(1) NOT NULL DEFAULT 0,
  `voted_at` timestamp NULL DEFAULT NULL,
  `participation_receipt` varchar(64) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `voter_profiles_election_id_user_id_unique` (`election_id`,`user_id`),
  UNIQUE KEY `voter_profiles_participation_receipt_unique` (`participation_receipt`),
  CONSTRAINT `voter_profiles_election_id_foreign` FOREIGN KEY (`election_id`) REFERENCES `elections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `voter_profiles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `candidate_pairs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `election_id` bigint(20) unsigned NOT NULL,
  `owner_user_id` bigint(20) unsigned NOT NULL,
  `scope` varchar(20) NOT NULL DEFAULT 'bem',
  `department_name` varchar(120) DEFAULT NULL,
  `ballot_number` int(10) unsigned DEFAULT NULL,
  `pair_name` varchar(140) DEFAULT NULL,
  `president_name` varchar(120) NOT NULL,
  `president_nim` varchar(40) DEFAULT NULL,
  `president_batch` varchar(10) DEFAULT NULL,
  `president_program` varchar(120) DEFAULT NULL,
  `president_department` varchar(120) DEFAULT NULL,
  `vice_president_name` varchar(120) NOT NULL,
  `vice_president_nim` varchar(40) DEFAULT NULL,
  `vice_president_batch` varchar(10) DEFAULT NULL,
  `vice_president_program` varchar(120) DEFAULT NULL,
  `vice_president_department` varchar(120) DEFAULT NULL,
  `photo_path` varchar(255) DEFAULT NULL,
  `vision` text DEFAULT NULL,
  `missions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`missions`)),
  `work_programs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`work_programs`)),
  `registration_status` varchar(30) NOT NULL DEFAULT 'draft',
  `verification_notes` text DEFAULT NULL,
  `verified_by` bigint(20) unsigned DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `approved_by` bigint(20) unsigned DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `candidate_pairs_approved_by_foreign` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `candidate_pairs_election_id_foreign` FOREIGN KEY (`election_id`) REFERENCES `elections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `candidate_pairs_owner_user_id_foreign` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `candidate_pairs_verified_by_foreign` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `candidate_documents` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `candidate_pair_id` bigint(20) unsigned NOT NULL,
  `document_type` varchar(60) NOT NULL,
  `original_filename` varchar(255) NOT NULL,
  `stored_path` varchar(255) NOT NULL,
  `mime_type` varchar(100) NOT NULL,
  `file_size` bigint(20) unsigned NOT NULL,
  `review_status` varchar(30) NOT NULL DEFAULT 'pending',
  `review_note` text DEFAULT NULL,
  `reviewed_by` bigint(20) unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `candidate_documents_candidate_pair_id_foreign` FOREIGN KEY (`candidate_pair_id`) REFERENCES `candidate_pairs` (`id`) ON DELETE CASCADE,
  CONSTRAINT `candidate_documents_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ballots` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `election_id` bigint(20) unsigned NOT NULL,
  `candidate_pair_id` bigint(20) unsigned NOT NULL,
  `cast_hash` varchar(64) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `ballots_cast_hash_unique` (`cast_hash`),
  KEY `ballots_election_id_candidate_pair_id_index` (`election_id`,`candidate_pair_id`),
  CONSTRAINT `ballots_candidate_pair_id_foreign` FOREIGN KEY (`candidate_pair_id`) REFERENCES `candidate_pairs` (`id`),
  CONSTRAINT `ballots_election_id_foreign` FOREIGN KEY (`election_id`) REFERENCES `elections` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `announcements` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(180) NOT NULL,
  `slug` varchar(200) NOT NULL,
  `category` varchar(60) NOT NULL,
  `summary` text NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`content`)),
  `published_by_name` varchar(120) NOT NULL,
  `author_id` bigint(20) unsigned DEFAULT NULL,
  `is_pinned` tinyint(1) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `published_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `announcements_slug_unique` (`slug`),
  CONSTRAINT `announcements_author_id_foreign` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `documentations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(180) NOT NULL,
  `category` varchar(60) NOT NULL,
  `date_label` varchar(60) NOT NULL,
  `location` varchar(160) NOT NULL,
  `description` text NOT NULL,
  `cover_image_path` varchar(255) DEFAULT NULL,
  `gallery_paths` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`gallery_paths`)),
  `photo_count` int(10) unsigned NOT NULL DEFAULT 0,
  `created_by` bigint(20) unsigned DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `documentations_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `complaints` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `ticket_code` varchar(32) NOT NULL,
  `reporter_name` varchar(120) DEFAULT NULL,
  `nim` varchar(40) DEFAULT NULL,
  `email` varchar(160) NOT NULL,
  `category` varchar(60) NOT NULL,
  `subject` varchar(180) NOT NULL,
  `message` text NOT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(30) NOT NULL DEFAULT 'open',
  `resolution_note` text DEFAULT NULL,
  `handled_by` bigint(20) unsigned DEFAULT NULL,
  `handled_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `complaints_ticket_code_unique` (`ticket_code`),
  CONSTRAINT `complaints_handled_by_foreign` FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `committee_reports` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `author_id` bigint(20) unsigned NOT NULL,
  `title` varchar(180) NOT NULL,
  `category` varchar(60) NOT NULL,
  `summary` text NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'submitted',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `committee_reports_author_id_foreign` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `audit_logs` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `actor_id` bigint(20) unsigned DEFAULT NULL,
  `actor_role` varchar(40) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `target_type` varchar(80) DEFAULT NULL,
  `target_id` bigint(20) unsigned DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  CONSTRAINT `audit_logs_actor_id_foreign` FOREIGN KEY (`actor_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5.2 Implementasi CRUD (Minimal 3 Entitas)

| Entitas | Create | Read | Update | Lokasi Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **Pemilih (`users` + `voter_profiles`)** | `POST /api/admin/voters` | `GET /api/admin/voters`, `GET /api/voting/status` | `PATCH /api/admin/voters/{id}`, `POST /api/voting/cast` | `AdminController.php`, `VotingController.php` |
| **Pasangan Calon (`candidate_pairs`)** | `POST /api/admin/candidate-accounts` | `GET /api/admin/candidates`, `GET /api/committee/candidates`, `GET /api/public/candidates` | `PUT /api/candidate/profile`, `POST /api/committee/candidates/{id}/verify`, `POST /api/admin/candidates/{id}/approve` | `AdminController.php`, `CandidatePortalController.php`, `CommitteeController.php`, `PublicController.php` |
| **Pengaduan (`complaints`)** | `POST /api/public/complaints` | `GET /api/committee/complaints`, `GET /api/admin/complaints` | `PATCH /api/committee/complaints/{id}` | `PublicController.php`, `CommitteeController.php`, `AdminController.php` |
| **Tahapan & Pengaturan (`elections`, `election_stages`)** | Seeder / Inisialisasi | `GET /api/admin/stages`, `GET /api/public/stages`, `GET /api/public/overview` | `PATCH /api/admin/stages/{id}`, `PATCH /api/admin/election-settings`, `POST /api/admin/results/publish` | `AdminController.php`, `PublicController.php` |

*(Catatan desain keamanan PEMIRA: penghapusan permanen data audit, suara masuk, dan akun historis dibatasi demi jejak audit; penonaktifan dilakukan via status `is_active` / `is_eligible` / `rejected`.)*

### 5.3 Minimal 3 Query JOIN (Dieksekusi Langsung pada MySQL `pemira_polinela`)

1. **JOIN 1 — Daftar Akun Pengguna dan Perannya (`users` + `roles`)**:
```sql
SELECT u.id, u.name, u.nim_or_nip, r.slug AS role_slug
FROM users u
INNER JOIN roles r ON r.id = u.role_id
ORDER BY u.id
LIMIT 6;
```
Hasil observasi MySQL: menampilkan 6 akun terurut (`ADM-001 -> admin`, `PAN-001 -> committee`, `KND-001 -> candidate`, `KND-002 -> candidate`, `24753001 -> voter`, `KND-003 -> candidate`).

2. **JOIN 2 — Status Kelayakan DPT per Periode Pemilihan (`voter_profiles` + `users` + `elections`)**:
```sql
SELECT u.nim_or_nip, u.name, u.department, e.period_label, vp.is_eligible, vp.has_voted
FROM voter_profiles vp
INNER JOIN users u ON u.id = vp.user_id
INNER JOIN elections e ON e.id = vp.election_id;
```
Hasil observasi MySQL: `24753001 | Mahasiswa Pemilih 1 | Teknologi Informasi | PEMIRA POLINELA 2026 | is_eligible: 1 | has_voted: 0`.

3. **JOIN 3 — Rekap Pasangan Calon beserta Pemilik Akun dan Jumlah Dokumen (`candidate_pairs` + `users` + `candidate_documents`)**:
```sql
SELECT cp.id, cp.ballot_number, cp.registration_status, u.email AS owner_email, COUNT(cd.id) AS doc_count
FROM candidate_pairs cp
INNER JOIN users u ON u.id = cp.owner_user_id
LEFT JOIN candidate_documents cd ON cd.candidate_pair_id = cp.id
GROUP BY cp.id, cp.ballot_number, cp.registration_status, u.email;
```
Hasil observasi MySQL: Paslon `1` (`approved`, `paslon1@pemira-polinela.test`, `doc_count: 0`), Paslon `2` (`approved`, `paslon2@pemira-polinela.test`, `doc_count: 0`), Paslon `3` (`submitted`, `paslon3@pemira-polinela.test`, `doc_count: 1`).

### 5.4 Minimal 2 Query Agregasi

1. **Agregasi 1 — Distribusi Jumlah Akun per Role**:
```sql
SELECT r.slug, COUNT(u.id) AS total_users
FROM roles r
LEFT JOIN users u ON u.role_id = r.id
GROUP BY r.id, r.slug
ORDER BY r.id;
```
Hasil observasi MySQL: `admin: 1`, `committee: 1`, `candidate: 3`, `voter: 1`.

2. **Agregasi 2 — Rekap Status Pendaftaran Pasangan Calon**:
```sql
SELECT registration_status, COUNT(*) AS total
FROM candidate_pairs
GROUP BY registration_status;
```
Hasil observasi MySQL: `approved: 2`, `submitted: 1`.

*(Selain itu, `PublicController::results()` dan `AdminController::resultsOverview()` menjalankan agregasi `SELECT candidate_pair_id, COUNT(*) AS total_votes FROM ballots WHERE election_id = ? GROUP BY candidate_pair_id`.)*

### 5.5 Minimal 1 SQL View (`v_rekap_suara_paslon`)
Didefinisikan pada migrasi `2026_12_18_000006_create_reporting_view_and_database_guards.php`:

```sql
CREATE VIEW v_rekap_suara_paslon AS
SELECT
    e.id AS election_id,
    e.period_label,
    e.is_results_published,
    cp.id AS candidate_pair_id,
    cp.scope,
    cp.department_name,
    cp.ballot_number,
    cp.pair_name,
    cp.president_name,
    cp.vice_president_name,
    COUNT(b.id) AS total_votes
FROM candidate_pairs cp
INNER JOIN elections e ON e.id = cp.election_id
LEFT JOIN ballots b
    ON b.candidate_pair_id = cp.id
    AND b.election_id = cp.election_id
WHERE cp.registration_status = 'approved'
GROUP BY
    e.id, e.period_label, e.is_results_published,
    cp.id, cp.scope, cp.department_name, cp.ballot_number,
    cp.pair_name, cp.president_name, cp.vice_president_name;
```

Uji kueri `SELECT candidate_pair_id, ballot_number, president_name, vice_president_name, total_votes FROM v_rekap_suara_paslon` pada `pemira_polinela` menghasilkan 2 baris paslon sah (`ballot_number 1` dan `2`, `total_votes: 0` sebelum simulasi pencoblosan) tanpa memunculkan data pemilih.

### 5.6 Minimal 1 Trigger dan Stored Procedure

1. **Trigger `trg_voter_profiles_prevent_revote` (Pencegahan Reset Hak Pilih pada Level Engine DB)**:
```sql
CREATE TRIGGER trg_voter_profiles_prevent_revote
BEFORE UPDATE ON voter_profiles
FOR EACH ROW
BEGIN
    IF OLD.has_voted = 1 AND NEW.has_voted = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Integritas voting: status has_voted tidak boleh direset setelah memilih.';
    END IF;
END;
```
Hasil uji aktual di MySQL ketika mencoba mereset `has_voted` dari `1` ke `0`:  
`BLOCKED -> SQLSTATE[45000]: 1644 Integritas voting: status has_voted tidak boleh direset setelah memilih.`

2. **Stored Procedure `sp_ringkasan_partisipasi` (Rekapitulasi Partisipasi DPT)**:
```sql
CREATE PROCEDURE sp_ringkasan_partisipasi(IN p_election_id BIGINT UNSIGNED)
BEGIN
    SELECT
        e.id AS election_id,
        e.period_label,
        COUNT(vp.id) AS total_dpt,
        SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END) AS total_eligible,
        SUM(CASE WHEN vp.has_voted = 1 THEN 1 ELSE 0 END) AS total_voted,
        ROUND(
            CASE
                WHEN SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END) > 0
                THEN (SUM(CASE WHEN vp.has_voted = 1 THEN 1 ELSE 0 END) * 100.0)
                     / SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END)
                ELSE 0
            END, 2
        ) AS turnout_percentage
    FROM elections e
    LEFT JOIN voter_profiles vp ON vp.election_id = e.id
    WHERE e.id = p_election_id
    GROUP BY e.id, e.period_label;
END;
```
Hasil uji `CALL sp_ringkasan_partisipasi(1)` di MySQL: `election_id: 1 | total_dpt: 1 | total_eligible: 1 | total_voted: 0 | turnout_percentage: 0.00`.

### 5.7 Minimal 1 Transaksi (COMMIT dan ROLLBACK)

1. **Transaksi COMMIT pada Pencatatan Suara (`VotingController::cast` lines 131–167)**:
   Menggunakan `DB::transaction()` dan pessimistic locking `lockForUpdate()` agar pembaruan `voter_profiles.has_voted = true` dan penyisipan surat suara anonim `ballots` terjadi secara atomik (*all-or-nothing*). Jika terjadi kegagalan di tengah blok transaksi, Laravel otomatis mengeksekusi `ROLLBACK`.
```php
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
    $profile->forceFill([
        'has_voted' => true,
        'voted_at' => now(),
        'participation_receipt' => 'VOTE-' . strtoupper(Str::random(10)),
    ])->save();
    Ballot::create([
        'election_id' => $election->id,
        'candidate_pair_id' => $candidate->id,
        'cast_hash' => hash('sha256', Str::uuid()->toString() . '|' . microtime(true)),
        'created_at' => now(),
    ]);
    ...
});
```

2. **Uji ROLLBACK Aktual pada MySQL `pemira_polinela`**:
   Pengujian penyisipan baris uji ke `audit_logs` di dalam blok `BEGIN ... ROLLBACK` menghasilkan jumlah baris `before=48`, `during=49`, dan kembali `after=48` setelah `ROLLBACK`.

### 5.8 Daftar Tangkapan Layar Berketerangan (Minimal 10)
*(Karena lingkungan penulisan laporan tidak terhubung ke sesi browser interaktif Chrome DevTools, silakan tempelkan tangkapan layar aktual dari browser Anda pada 10 slot terstruktur di bawah ini sebelum pengumpulan PDF final.)*

| No | Judul & Keterangan Tangkapan Layar | URL / Lokasi Pengambilan | Status Lampiran |
| :--- | :--- | :--- | :--- |
| 1 | **Halaman Beranda Website Informasi** — Hero layar penuh dengan latar foto kampus, tombol Panduan Voting Google Drive, dan Countdown tersinkronisasi backend. | `http://localhost:3000/` | `[Tempel Screenshot 01 di sini]` |
| 2 | **Bagian Waktu Pelaksanaan & Alur Pemungutan Suara** — Grid 3-kolom tahapan PEMIRA (kartu biru pada tahap *Sedang Berlangsung*) dan infografis alur. | `http://localhost:3000/#jadwal` | `[Tempel Screenshot 02 di sini]` |
| 3 | **Bagian Calon Kandidat & Arsip 8 Jurusan** — Kartu Paslon BEM beserta tab tumpuk arsip 8 jurusan POLINELA. | `http://localhost:3000/#kandidat` | `[Tempel Screenshot 03 di sini]` |
| 4 | **Halaman Hasil Pemilihan (Terkunci & Terpublikasi)** — Status terkunci resmi sebelum disahkan admin serta rekapitulasi suara setelah dibuka admin. | `http://localhost:3000/hasil` | `[Tempel Screenshot 04 di sini]` |
| 5 | **Halaman Pengaduan Mahasiswa & Dokumentasi** — Formulir pengaduan tersinkronisasi tiket API + tombol mengambang WhatsApp Pengaduan. | `http://localhost:3000/pengaduan` | `[Tempel Screenshot 05 di sini]` |
| 6 | **Dashboard Admin & Manajemen Jadwal/Voting** — Statistik agregat turnout dan panel kendali saklar `Buka E-Voting Sekarang Juga`. | `http://localhost:3001/jadwal` | `[Tempel Screenshot 06 di sini]` |
| 7 | **Manajemen Kandidat & Audit Log Admin** — Pengesahan paslon terverifikasi dan pencatatan aktivitas admin/panitia/pemilih di audit log. | `http://localhost:3001/audit` | `[Tempel Screenshot 07 di sini]` |
| 8 | **Portal Pendaftaran Kandidat** — Dashboard status verifikasi, formulir ketua-wakil, dan unggah foto/berkas persyaratan privat. | `http://localhost:3002/` | `[Tempel Screenshot 08 di sini]` |
| 9 | **Portal Panitia (Verifikasi & Pengaduan)** — Pemeriksaan detail paslon, unduh dokumen privat, dan tindak lanjut status pengaduan. | `http://localhost:3003/verifikasi` | `[Tempel Screenshot 09 di sini]` |
| 10 | **Portal E-Voting Mahasiswa** — Bilik surat suara, modal konfirmasi akhir, dan notifikasi bukti partisipasi tanpa menyimpan pilihan. | `http://localhost:3004/` | `[Tempel Screenshot 10 di sini]` |

---

## BAB 6 — KEAMANAN DAN PEMULIHAN

### 6.1 Login dan Hak Akses (RBAC)
1. **Autentikasi Berbasis Token & Portal Matching (`AuthController::login`)**:
   - Pengguna login melalui `POST /api/auth/login` dengan `identifier` (email atau `nim_or_nip`), `password`, dan parameter `portal` (`voting | admin | committee | candidate`).
   - Backend mencocokkan peran akun terhadap `portal` yang dituju; login lintas portal ditolak dengan kode HTTP `403` dan dicatat ke `audit_logs` (`auth.portal_mismatch`).
   - Token diterbitkan menggunakan Laravel Sanctum dengan `abilities` sesuai slug role (`['admin']`, `['committee']`, `['candidate']`, atau `['voter']`).
2. **Otorisasi Middleware (`RoleMiddleware`)**:
   - Setiap rute terlindungi melewati `['auth:sanctum', 'role:<slug>']` (`EnsureRole` / `RoleMiddleware.php`) yang memvalidasi token, status `is_active`, dan kepemilikan role.

### 6.2 Penyimpanan Kata Sandi dalam Bentuk Hash
Seluruh kata sandi pengguna pada seeder (`DemoPemiraSeeder.php`) maupun pembuatan akun baru (`AdminController::storeVoter`, `storeCommitteeUser`, `storeCandidateAccount`) disimpan menggunakan `Hash::make($password)` (algoritma *bcrypt*) dan diverifikasi dengan `Hash::check(...)`. Tidak ada kata sandi plaintext yang disimpan di tabel `users` ataupun dicatat di `audit_logs`.

### 6.3 Prepared Statement (Pencegahan SQL Injection)
Seluruh operasi baca-tulis dari aplikasi menggunakan Laravel Eloquent ORM dan Query Builder berparameter (`PDO prepared statements`), sehingga input pengguna tidak pernah disisipkan langsung ke string SQL mentah. Pengelompokan data dan agregasi menggunakan metode aman dengan parameter binding (`where('election_id', $election->id)`).

### 6.4 Validasi Masukan dan Keamanan Berkas
1. Setiap endpoint memvalidasi payload di sisi server melalui `$request->validate(...)`, termasuk aturan tipe data, panjang karakter, enum (`in:...`), dan keunikan (`unique:users,email`).
2. Berkas foto dan dokumen kandidat divalidasi ekstensi & ukurannya (`mimes:jpg,jpeg,png,webp|max:2048` untuk foto; `mimes:pdf,jpg,jpeg,png|max:5120` untuk dokumen persyaratan), disimpan pada disk lokal privat (`Storage::disk('local')` di `storage/app/private/...`), serta hanya dapat diunduh melalui endpoint terotorisasi.
3. Pembatasan laju (*Rate Limiting*) aktif di `RouteServiceProvider.php` (`auth-login`: 10/menit, `voting-cast`: 5/menit, `public-complaints`: 5/menit).

### 6.5 Cara Mencadangkan (*Backup*) dan Memulihkan (*Restore*) Basis Data

#### Pencadangan (Backup) Basis Data `pemira_polinela`
Menggunakan utilitas `mysqldump` bawaan XAMPP (pastikan menyertakan `--routines --triggers` agar *Stored Procedure* dan *Trigger* ikut tersimpan):

```powershell
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
C:\xampp\mysql\bin\mysqldump.exe -u root --routines --triggers --single-transaction pemira_polinela > "backup_pemira_$timestamp.sql"
```

#### Pemulihan (Restore) Basis Data
```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS pemira_polinela CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
C:\xampp\mysql\bin\mysql.exe -u root pemira_polinela < "backup_pemira_20261218_210000.sql"
```

---

## BAB 7 — PENGUJIAN

### 7.1 Daftar Kasus Uji (Minimal 15 Kasus Uji)

| No | Kasus Uji | Masukan | Hasil Diharapkan | Hasil Nyata (Terobservasi) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Integritas skema anonymitas tabel `ballots` | Inspeksi kolom tabel `ballots` (`Schema::hasColumn`) | Tidak ada kolom `user_id` maupun `voter_profile_id` | Assert `false` untuk kedua kolom (`PemiraApiSecurityTest`) | **Lulus** |
| 2 | Proteksi lintas portal saat login & akses endpoint | Login voter `24753099` ke portal `admin`; akses `/api/admin/dashboard` dengan token voter | Ditolak HTTP `403` | Mengembalikan HTTP `403` (`PemiraApiSecurityTest`) | **Lulus** |
| 3 | Alur kandidat kirim berkas hingga disahkan admin | Kandidat isi profil, upload PDF, submit -> Panitia verify -> Admin approve | Status bertahap `submitted` -> `verified` -> `approved` | Status tercatat sesuai urutan (`PemiraApiSecurityTest`) | **Lulus** |
| 4 | Penguncian hasil pemilihan sebelum publikasi resmi | `GET /api/public/results` saat `is_results_published = false` | `is_published: false`, `candidates: []` | Mengembalikan `is_published: false` & `0` kandidat | **Lulus** |
| 5 | Pencegahan suara ganda (*double voting*) | `POST /api/voting/cast` 2 kali oleh pemilih yang sama | Percobaan ke-1 `201`, percobaan ke-2 ditolak `409` | Percobaan ke-1 `201`, ke-2 `409`, `Ballot::count() === 1` | **Lulus** |
| 6 | Audit log bebas pilihan suara individu | Cek metadata `audit_logs` pada aksi `voting.ballot_cast` | Key `candidate_pair_id` tidak ada dalam metadata | Key `candidate_pair_id` tidak tersimpan | **Lulus** |
| 7 | Pembukaan hasil resmi oleh admin ke endpoint publik | `POST /api/admin/results/publish` (`true`) lalu `GET /api/public/results` | `is_published: true` dan rekap agregat tampil | Mengembalikan `is_published: true`, `total_votes_cast: 1` | **Lulus** |
| 8 | Pengaduan publik menghasilkan kode tiket unik | `POST /api/public/complaints` dengan data mahasiswa valid | HTTP `201` dengan `ticket_code` berformat `PMR-...` | HTTP `201` dan struktur `ticket_code` valid | **Lulus** |
| 9 | Alur integrasi penuh 5 portal E2E | Admin aktifkan akun kandidat & pemilih -> daftar -> verifikasi -> approve -> voting -> pengaduan -> publikasi | Seluruh proses terintegrasi lintas endpoint tanpa error | `FullEcosystemIntegrationTest` lulus 100% (`7 passed` PHPUnit) | **Lulus** |
| 10 | Validasi upload foto paslon & akses foto publik hanya paslon sah | Kandidat upload `.png`; `GET /api/public/candidates/{id}/photo` | HTTP `200` untuk paslon `approved`, header `no-cache` | Live check `http://127.0.0.1:8000/api/public/candidates/1/photo` -> `200` | **Lulus** |
| 11 | Perlindungan Trigger anti-reset hak pilih di MySQL | `UPDATE voter_profiles SET has_voted = 0` saat `OLD.has_voted = 1` | Operasi ditolak oleh engine MySQL (`SQLSTATE 45000`) | Ditolak `SQLSTATE[45000]: 1644 Integritas voting...` | **Lulus** |
| 12 | Pengujian SQL View & Stored Procedure MySQL | `SELECT * FROM v_rekap_suara_paslon` & `CALL sp_ringkasan_partisipasi(1)` | Mengembalikan rekap suara paslon sah & persentase partisipasi | Berhasil di MySQL `pemira_polinela` | **Lulus** |
| 13 | Pengujian transaksi `ROLLBACK` MySQL | `BEGIN`, `INSERT audit_logs`, cek jumlah baris, `ROLLBACK` | Jumlah baris kembali ke kondisi awal | `before=48`, `during=49`, `after=48` | **Lulus** |
| 14 | Pembukaan voting instan dari Admin (`force_open_now`) ke E-Voting | `PATCH /api/admin/election-settings` dengan `force_open_now: true` | `GET /api/voting/status` mengembalikan `is_voting_open: true` | `is_voting_open=True`, `countdown_label=Pemungutan Suara Sedang Berlangsung` | **Lulus** |
| 15 | Kualitas kode statis (ESLint & TypeScript) seluruh 5 frontend + probe rute HTTP | `npm run lint` & `npx tsc --noEmit` di 5 folder frontend; akses HTTP `localhost:3000`, `3001`, `3002` | Exit code `0` di seluruh portal & HTTP `200` | Seluruh 5 portal lulus `eslint` & `tsc --noEmit`; rute live merespons `200` | **Lulus** |

### 7.2 Daftar Kesalahan yang Ditemukan dan Perbaikannya

| No | Kesalahan yang Ditemukan | Penyebab | Perbaikan yang Diterapkan |
| :--- | :--- | :--- | :--- |
| 1 | `Error: EPERM: operation not permitted, rename ...server-reference-manifest.js.tmp.*` pada `frontend/information` saat `next dev` | File `.next/dev` terkunci sesaat oleh proses sebelumnya / Windows Defender saat Next.js `rename.js` melakukan 101 retry sinkron tanpa jeda | Menambahkan script `"predev"` di `frontend/information/package.json` untuk membersihkan `.next/dev` secara aman sebelum `next dev` berjalan. |
| 2 | Perubahan jadwal/voting/kandidat di Admin tidak langsung tampak di portal lain tanpa refresh | Halaman hanya fetch sekali saat mount (`useEffect(..., [])`) dan `apiClient.ts` belum memakai `cache: "no-store"` | Menambahkan `cache: "no-store"`, event `focus`/`visibilitychange`, polling berkala, serta memperluas `cors.php` untuk `127.0.0.1:3001..3004`. |
| 3 | Saklar voting sudah diaktifkan di Admin, tetapi portal E-Voting tetap menampilkan *Voting Sedang Ditutup* | `voting_start_at` masih bernilai `2026-12-23` (5 hari ke depan) sehingga `Election::isVotingCurrentlyOpen()` bernilai `false` | Menambahkan `force_open_now` di `AdminController::updateElectionSettings` serta tombol instan **Buka E-Voting Sekarang Juga** & peringatan di `frontend/admin/src/app/jadwal/page.tsx`. |
| 4 | Countdown tidak beralih ke jam penutupan saat voting dibuka & list kosong tertahan data dummy | `mapApiCountdown()` mengabaikan `voting_end_iso_date`; `HomeLivePortal.tsx` memakai guard `.length > 0` sebelum update state | Mengarahkan target countdown ke `voting_end_iso_date` ketika `is_voting_open = true`, menambahkan `photo_version`, dan selalu menerapkan data respons API. |
| 5 | ESLint `react-hooks/set-state-in-effect` & Next.js SSRF image loopback | Pemanggilan fungsi `setState` asinkron di dalam `useEffect` dan komponen `<Image>` mengarah ke `http://127.0.0.1:8000` | Memindahkan fetch ke pola `active` flag di dalam `useEffect` dan menambahkan `unoptimized={url.startsWith("http")}` pada gambar foto API. |
| 6 | Label input login masih menggunakan teks email & kotak akun simulasi tampil di halaman login | Desain awal login mencantumkan contoh kredensial dummy di UI | Menghapus daftar akun simulasi dari UI 4 portal login dan menyeragamkan label & placeholder menjadi **Username**. |

---

## BAB 8 — PERKEMBANGAN APLIKASI

### 8.1 Perbandingan Versi Pra-UTS dan Pasca-UTS

| Aspek | Versi Pra-UTS (Tahap 0 – Tahap 1) | Versi Pasca-UTS (Tahap 2 – Tahap 7) |
| :--- | :--- | :--- |
| **Jumlah Aplikasi Aktif** | 1 aplikasi statis (`frontend/information` dengan data simulasi `pemiraData.ts`) | **5 aplikasi Next.js + 1 REST API Laravel 9 + MySQL** terintegrasi penuh |
| **Basis Data** | Belum terhubung ke DBMS; baru berupa rancangan skema awal | **15 tabel domain MySQL 3NF** + View (`v_rekap_suara_paslon`) + Trigger (`trg_voter_profiles_prevent_revote`) + Stored Procedure (`sp_ringkasan_partisipasi`) |
| **Autentikasi & Hak Akses** | Belum ada login maupun RBAC | Laravel Sanctum token + middleware `role:*` untuk `admin`, `committee`, `candidate`, `voter` |
| **Mekanisme Voting** | Belum ada proses pencoblosan | Bilik E-Voting transaksional (`lockForUpdate()`), `ballots` terpisah dari identitas pemilih, kode bukti partisipasi |
| **Sinkronisasi** | Data statis di sisi klien | Live sync antar 5 portal dengan `no-store`, `focus`/`visibilitychange`, polling berkala, dan kontrol admin terpusat |

### 8.2 Penjelasan Kesesuaian dengan Kedua Sertifikat HKI
*(Lengkapi identitas resmi kedua sertifikat HKI milik kelompok Anda pada kolom di bawah ini apabila proyek diintegrasikan dengan luaran HKI perkuliahan.)*

| No | Identitas Sertifikat HKI | Kesesuaian dengan Sistem PEMIRA POLINELA |
| :--- | :--- | :--- |
| 1 | **Sertifikat HKI 1:** `[Isi Nomor Pencatatan, Judul Ciptaan/Basis Data, & Tanggal Sertifikat 1]` | Selaras dengan rancangan arsitektur modular 5-portal, skema basis data relasional terpisah identitas suara (`ballots` vs `voter_profiles`), serta alur informasi dan pencoblosan PEMIRA POLINELA. |
| 2 | **Sertifikat HKI 2:** `[Isi Nomor Pencatatan, Judul Program Komputer/Dokumentasi, & Tanggal Sertifikat 2]` | Selaras dengan implementasi kode program aplikasi web (Next.js + Laravel 9 REST API), modul verifikasi kandidat, dan tata kelola audit serta pelaporan pemilihan. |

---

## BAB 9 — PANDUAN PENGGUNAAN & INSTALASI

### 9.1 Cara Memasang Aplikasi (Lingkungan Lokal Windows)

#### Prasyarat
- PHP `8.0.30` (XAMPP), Composer `2.x`, MySQL/MariaDB (XAMPP)
- Node.js `v20+` / `v24.14.0` dan npm `11.x`

#### Langkah 1 — Siapkan Basis Data & Backend (`backend/pemira-api`)
1. Jalankan service **MySQL** di XAMPP Control Panel.
2. Buat database `pemira_polinela` (jika belum ada):
   ```powershell
   C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS pemira_polinela CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   ```
3. Masuk ke folder backend, instal dependensi, salin `.env`, jalankan migrasi dan seeder:
   ```powershell
   cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\backend\pemira-api"
   composer install
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve --host=127.0.0.1 --port=8000
   ```

#### Langkah 2 — Siapkan dan Jalankan 5 Portal Frontend
Pada masing-masing folder di bawah `frontend/` (`information`, `admin`, `candidate-registration`, `committee`, `voting`), pastikan file `.env.local` berisi:
```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```
Jalankan instalasi (`npm install` bila `node_modules` belum ada) dan hidupkan server di terminal terpisah:
```powershell
# 1. Website Informasi (Port 3000)
cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\frontend\information"; npm run dev

# 2. Website Admin (Port 3001)
cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\frontend\admin"; npm run dev -- -p 3001

# 3. Website Pendaftaran Kandidat (Port 3002)
cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\frontend\candidate-registration"; npm run dev -- -p 3002

# 4. Website Panitia (Port 3003)
cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\frontend\committee"; npm run dev -- -p 3003

# 5. Website Voting (Port 3004)
cd "d:\KULIAH\SEMESTER 5\Pemrograman Basis Data\pemirapolinela\frontend\voting"; npm run dev -- -p 3004
```

### 9.2 Cara Memakai Aplikasi untuk Tiap Peran
1. **Publik / Mahasiswa (`http://localhost:3000`)**: Akses langsung tanpa login untuk melihat *countdown*, jadwal tahapan, alur voting, profil paslon BEM & jurusan, dokumentasi, pengumuman, mengirim pengaduan di `/pengaduan`, atau cek status publikasi di `/hasil`.
2. **Admin (`http://localhost:3001/login`)**: Login dengan akun admin -> kelola akun DPT (`/pemilih`), panitia (`/panitia`), undangan & pengesahan paslon (`/kandidat`), jadwal & tombol buka/tutup voting (`/jadwal`), pengumuman (`/konten`), publikasi hasil (`/hasil`), dan pantau aktivitas di `/audit`.
3. **Kandidat (`http://localhost:3002/login`)**: Login dengan akun undangan yang diaktifkan admin -> lengkapi biodata ketua/wakil & visi-misi di `/formulir`, unggah foto & berkas PDF/gambar di `/berkas`, lalu klik **Kirim Pendaftaran** di dashboard.
4. **Panitia (`http://localhost:3003/login`)**: Login dengan akun panitia -> periksa data & unduh dokumen bakal paslon di `/verifikasi` lalu tetapkan `Terverifikasi` atau `Perlu Revisi`, tindak lanjuti tiket pengaduan di `/pengaduan`, tambahkan dokumentasi di `/dokumentasi`, dan kirim laporan di `/laporan`.
5. **Pemilih (`http://localhost:3004/login`)**: Login dengan NIM/email pemilih -> pastikan status `Terdaftar di DPT` dan `Pemungutan Suara Dibuka`, tinjau detail paslon, klik **Pilih Paslon**, konfirmasi pada modal akhir, simpan kode bukti partisipasi, lalu klik **Logout**.

---

## BAB 10 — PENUTUP DAN LAMPIRAN

### 10.1 Kesimpulan dan Kendala
**Kesimpulan:**
Sistem Informasi PEMIRA POLINELA berhasil dibangun menggunakan arsitektur terpisah 5 portal web Next.js yang terintegrasi ke satu REST API Laravel 9 dan basis data MySQL `pemira_polinela` berstandar 3NF. Mekanisme keamanan inti—pemisahan identitas pemilih dari tabel surat suara (`ballots`), transaksi database `lockForUpdate()`, trigger database anti-reset hak pilih, kontrol publikasi hasil oleh admin, RBAC, serta sinkronisasi antarportal—telah diuji dan berjalan sesuai rancangan.

**Kendala yang Dihadapi:**
1. *File locking* Windows (`EPERM`) pada cache `.next/dev` Next.js 16 Turbopack diatasi dengan pembersihan otomatis via `predev`.
2. Perbedaan antara saklar status voting (`is_voting_open`) dengan rentang timestamp (`voting_start_at` di masa depan) diatasi melalui endpoint `force_open_now` dan tombol cepat di Portal Admin.
3. Tahap pengujian keamanan skala penuh (*load testing*) dan deployment produksi (Tahap 8–9) masih dijadwalkan sebagai pengembangan lanjutan.

### 10.2 Pembagian Tugas Anggota
*(Silakan sesuaikan tabel di bawah ini dengan nama dan NPM anggota kelompok Anda.)*

| No | Nama Lengkap | NPM | Peran / Modul yang Dikerjakan |
| :--- | :--- | :--- | :--- |
| 1 | `[Isi Nama Anggota 1]` | `[Isi NPM 1]` | Arsitektur Basis Data, Backend API Laravel 9, Keamanan & Pengujian |
| 2 | `[Isi Nama Anggota 2]` | `[Isi NPM 2]` | Portal Informasi Publik (`frontend/information`) & UI/UX |
| 3 | `[Isi Nama Anggota 3]` | `[Isi NPM 3]` | Portal Admin (`frontend/admin`) & Portal Panitia (`frontend/committee`) |
| 4 | `[Isi Nama Anggota 4]` | `[Isi NPM 4]` | Portal Kandidat (`frontend/candidate-registration`) & Portal Voting (`frontend/voting`) |

### 10.3 Log Kegiatan Mingguan

| Minggu | Periode | Aktivitas Utama | Luaran |
| :--- | :--- | :--- | :--- |
| 1 | Tahap 0 | Analisis kebutuhan 5 portal, perancangan ERD, RBAC, dan dokumen arsitektur. | `tahap-0-rancangan-sistem.md` |
| 2 | Tahap 1 | Pembangunan UI/UX Website Informasi publik (`frontend/information`). | Halaman beranda, jadwal, paslon, pengumuman, dokumentasi, pengaduan, hasil. |
| 3 | Tahap 2 | Setup Laravel 9, Sanctum, 15 tabel migrasi MySQL, seeder demo, dan endpoint API. | `backend/pemira-api` siap uji & `PemiraApiSecurityTest`. |
| 4–6 | Tahap 3–5 | Pembangunan Portal Admin, Pendaftaran Kandidat, dan Panitia beserta upload privat. | `frontend/admin`, `candidate-registration`, `committee`. |
| 7 | Tahap 6 | Pembangunan bilik suara E-Voting (`frontend/voting`) dengan transaksi atomik. | Portal Voting lengkap + bukti partisipasi. |
| 8 | Tahap 7 | Integrasi live ke-5 portal ke backend, auto-sync lintas tab, View/Trigger/SP, dan tes E2E. | `FullEcosystemIntegrationTest` lulus & laporan ini. |

### 10.4 Tautan Repositori, Demo Lokal, dan Akun Uji

- **Tautan Repositori / Demo Online:** `[Isi URL GitHub / URL Hosting Kelompok Anda jika dipublikasikan]`
- **Alamat Demo Lokal:**
  - Backend API: `http://127.0.0.1:8000/api`
  - Website Informasi: `http://localhost:3000`
  - Website Admin: `http://localhost:3001`
  - Website Pendaftaran Kandidat: `http://localhost:3002`
  - Website Panitia: `http://localhost:3003`
  - Website Voting: `http://localhost:3004`
- **Akun Uji Seeder Resmi (`DemoPemiraSeeder.php`):**

| Portal | Username / Identifier | Kata Sandi | Keterangan |
| :--- | :--- | :--- | :--- |
| Admin (`3001`) | `admin@pemira-polinela.test` atau `ADM-001` | `AdminPemira2026!` | Pengelola penuh sistem |
| Panitia (`3003`) | `panitia@pemira-polinela.test` atau `PAN-001` | `PanitiaPemira2026!` | Verifikasi berkas & pengaduan |
| Kandidat (`3002`) | `paslon1@pemira-polinela.test` / `KND-001` | `KandidatPemira2026!` | Status sudah disahkan (`approved`) |
| Kandidat (`3002`) | `paslon2@pemira-polinela.test` / `KND-002` | `KandidatPemira2026!` | Status sudah disahkan (`approved`) |
| Kandidat (`3002`) | `paslon3@pemira-polinela.test` / `KND-003` | `KandidatPemira2026!` | Status perlu revisi berkas |
| Pemilih (`3004`) | `24753001` atau `24753001@student.polinela.test` | `Pemilih2026!` | Pemilih DPT aktif |

### 10.5 Pernyataan Penggunaan AI
Dalam penyusunan proyek dan laporan ini, tim pengembang menggunakan bantuan alat kecerdasan buatan (**Antigravity / Gemini**) sebagai pendamping teknis untuk:
1. Perancangan arsitektur modular 5-website dan normalisasi skema basis data MySQL 3NF.
2. Pembuatan kode awal dan perbaikan bug pada REST API Laravel 9 serta 5 aplikasi frontend Next.js.
3. Penulisan skrip pengujian otomatis (`PHPUnit`), objek basis data (`View`, `Trigger`, `Stored Procedure`), serta penyusunan draf laporan dokumentasi ini.

Seluruh struktur kode, kueri basis data, pengujian, dan isi laporan telah diperiksa, dijalankan, dan diverifikasi ulang oleh pengembang pada lingkungan proyek `pemirapolinela`.

# Skema Database PEMIRA POLINELA (Tahap 2)

Seluruh skema didefinisikan melalui Laravel Migrations di `backend/pemira-api/database/migrations/` dan mendukung MySQL 8 / MariaDB untuk lingkungan lokal/produksi serta SQLite `:memory:` untuk pengujian otomatis.

## Daftar Tabel Utama

1. **RBAC & Pengguna**
   - `roles` (`admin`, `committee`, `candidate`, `voter`)
   - `permissions` & `role_permission`
   - `users` (terhubung ke `roles` via `role_id`, mendukung `nim_or_nip`, `department`, `study_program`, `batch_year`, `is_active`, `last_login_at`)
2. **Pemilihan & Status Pemilih**
   - `elections` (pengaturan jadwal voting, saklar `is_voting_open`, dan kontrol publikasi `is_results_published`)
   - `election_stages` (tahapan linimasa PEMIRA)
   - `voter_profiles` (indeks unik `[election_id, user_id]`, menyimpan `is_eligible`, `has_voted`, `voted_at`, `participation_receipt`)
3. **Pencalonan & Verifikasi**
   - `candidate_pairs` (`scope`: `bem` | `jurusan`, `registration_status`: `draft` -> `submitted` -> `revision_required` -> `verified` -> `approved`)
   - `candidate_documents` (metadata dokumen persyaratan yang disimpan di disk privat `local`, tidak dapat diakses publik)
4. **Surat Suara Anonim (*Ballot Anonymity*)**
   - `ballots` (`id`, `election_id`, `candidate_pair_id`, `cast_hash`, `created_at`). **Tidak memiliki kolom `user_id` maupun `voter_profile_id`** sehingga pilihan pemilih terputus permanen dari identitasnya.
5. **Konten, Layanan & Audit**
   - `announcements`, `documentations`, `complaints`, `committee_reports`, `audit_logs`.

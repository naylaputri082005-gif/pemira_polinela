# Spesifikasi Endpoint REST API PEMIRA POLINELA (`backend/pemira-api`)

Base URL lokal: `http://127.0.0.1:8000/api`

## 1. Kesehatan & Autentikasi
- `GET /health` — Cek status layanan API.
- `POST /auth/login` — Login (`identifier`: email atau NIM/NIP, `password`, opsional `portal`: `voting|admin|committee|candidate`). Rate-limit 10/menit.
- `POST /auth/logout` — Revoke Bearer token aktif (`auth:sanctum`).
- `GET /auth/me` — Profil pengguna aktif, role, permission, dan status pemilih jika `voter`.

## 2. Portal Informasi Publik (`/public/*` — Tanpa Login)
- `GET /public/overview` — Ringkasan pemilihan, countdown, tahapan, paslon sah, pengumuman, dokumentasi.
- `GET /public/countdown` — Target jadwal & status `is_voting_open` dari backend.
- `GET /public/stages` — Daftar tahapan PEMIRA.
- `GET /public/candidates` — Pasangan calon berstatus `approved` (filter opsional `?scope=bem|jurusan&department=...`).
- `GET /public/announcements` — Daftar pengumuman resmi terpublikasi.
- `GET /public/documentations` — Galeri dokumentasi kegiatan terpublikasi.
- `POST /public/complaints` — Pengiriman pengaduan/aspirasi (rate-limit 5/menit), menghasilkan `ticket_code`.
- `GET /public/results` — Statistik hasil resmi; **terkunci** (`is_published: false`, `candidates: []`) hingga Admin mengaktifkan publikasi.

## 3. Portal Voting (`/voting/*` — Middleware `auth:sanctum`, `role:voter`)
- `GET /voting/status` — Status masa voting, kelayakan DPT, dan `has_voted`.
- `GET /voting/candidates` — Daftar pasangan calon sah.
- `POST /voting/cast` — Pengiriman suara atomik dalam transaksi database + `lockForUpdate()`. Menolak suara ganda (`409`).

## 4. Portal Pendaftaran Kandidat (`/candidate/*` — Middleware `auth:sanctum`, `role:candidate`)
- `GET /candidate/profile`, `PUT /candidate/profile`
- `POST /candidate/photo`, `POST /candidate/documents`, `GET /candidate/documents/{documentId}/download`
- `POST /candidate/submit`

## 5. Portal Panitia (`/committee/*` — Middleware `auth:sanctum`, `role:committee`)
- `GET /committee/dashboard`, `GET /committee/candidates`, `GET /committee/candidates/{id}`, `GET /committee/documents/{documentId}/download`
- `POST /committee/candidates/{id}/verify` (`verified` | `revision_required`)
- `GET /committee/complaints`, `PATCH /committee/complaints/{id}`
- `GET /committee/documentations`, `POST /committee/documentations`
- `GET /committee/reports`, `POST /committee/reports`

## 6. Portal Admin (`/admin/*` — Middleware `auth:sanctum`, `role:admin`)
- `GET /admin/dashboard` (hanya statistik agregat partisipasi, tanpa detail pilihan individu)
- `GET /admin/voters`, `POST /admin/voters`, `PATCH /admin/voters/{id}`
- `GET /admin/committee`, `POST /admin/committee`
- `POST /admin/candidate-accounts`, `POST /admin/candidates/{id}/approve`
- `GET /admin/stages`, `PATCH /admin/stages/{id}`, `PATCH /admin/election-settings`
- `POST /admin/results/publish`
- `GET /admin/announcements`, `POST /admin/announcements`
- `GET /admin/complaints`, `GET /admin/committee-reports`, `GET /admin/audit-logs`, `GET /admin/roles`

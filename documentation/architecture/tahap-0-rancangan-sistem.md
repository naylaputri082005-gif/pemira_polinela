# Dokumen Rancangan Sistem — Tahap 0 (Keputusan Final)
## Sistem Informasi Pemilihan Raya (PEMIRA) POLINELA

Dokumen ini mencatat hasil analisis kebutuhan, arsitektur, keamanan, dan keputusan teknologi yang disepakati sebagai dasar pembangunan **Tahap 1 s.d. Tahap 9**.

---

## 1. Keputusan Teknologi & Lingkungan

| Lapisan | Teknologi Disepakati | Catatan Lingkungan Lokal |
| :--- | :--- | :--- |
| **5 Aplikasi Frontend** (`info`, `vote`, `admin`, `panitia`, `daftar`) | **Next.js (App Router, TypeScript) + Tailwind CSS** | Node.js `v24.14.0` & npm `11.9.0` sudah terpasang dan siap digunakan. |
| **Backend & REST API** (`pemira-api`) | **Laravel REST API** (Tahap 2) | PHP terdeteksi `8.0.30` (`C:\xampp\php\php.exe`) + Composer. Untuk Laravel 11/12 di Tahap 2, PHP XAMPP perlu ditingkatkan ke PHP 8.2+ (atau memakai versi kompatibel). |
| **Database** | **MySQL** (Tahap 2) | Disiapkan melalui paket XAMPP / server MySQL lokal. |
| **Identitas Visual** | **Placeholder Logo SVG Resmi Sementara** | Dapat diganti sewaktu-waktu dengan file logo resmi POLINELA/PEMIRA di folder `public/images/`. |

---

## 2. Struktur Repositori Modular

```text
pemirapolinela/
|-- frontend/
|   |-- information/             # Tahap 1: Portal Informasi Publik (info.pemira-polinela.id)
|   |-- voting/                  # Tahap 6: Website Voting (vote.pemira-polinela.id)
|   |-- admin/                   # Tahap 3: Website Admin (admin.pemira-polinela.id)
|   |-- candidate-registration/  # Tahap 4: Website Pendaftaran Kandidat (daftar.pemira-polinela.id)
|   |-- committee/               # Tahap 5: Website Panitia (panitia.pemira-polinela.id)
|-- backend/
|   |-- pemira-api/              # Tahap 2: REST API Terpusat
|-- database/
|   |-- migrations/
|   |-- seeders/
|-- documentation/
    |-- architecture/
    |-- database/
    |-- api/
    |-- security/
```

---

## 3. Ringkasan Prinsip Arsitektur & Keamanan Inti

1. **Tidak Ada Akses Database Langsung dari Frontend**: Semua 5 aplikasi Next.js berkomunikasi secara eksklusif melalui Backend REST API (`pemira-api`).
2. **Pemisahan Identitas Pemilih dan Surat Suara (*Ballot Anonymity*)**: Tabel status hak pilih (`voter_profiles.has_voted`) diperbarui secara atomik dalam transaksi database yang sama saat menyimpan suara anonim (`ballots` tanpa `user_id`), sehingga pemilih hanya bisa memilih 1 kali dan tidak seorang pun (termasuk admin/panitia) dapat menelusuri pilihan individu.
3. **Kontrol Publikasi Hasil oleh Backend**: Website Informasi tidak boleh menampilkan angka perolehan suara sebelum backend mengembalikan status publikasi resmi aktif (`is_results_published = true`) yang disahkan admin.
4. **Least Privilege & RBAC**: Akun panitia, admin, kandidat, dan pemilih memiliki ruang lingkup peran serta endpoint terpisah.

> Referensi lengkap rancangan awal (diagram arsitektur, user flow, matriks RBAC, rancangan tabel ERD awal, dan roadmap Tahap 0–9) tersimpan di dokumen rancangan sistem Tahap 0.

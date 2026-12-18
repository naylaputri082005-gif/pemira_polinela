import {
  AnnouncementItem,
  CandidatePairSummary,
  CountdownConfig,
  DepartmentCandidateGroup,
  DocumentationItem,
  ElectionArchiveItem,
  ElectionResultsPayload,
  ElectionStage,
} from "@/types/pemira";

/**
 * Data dummy terstruktur untuk Tahap 1 (Website Informasi PEMIRA POLINELA).
 * Seluruh tipe data mengikuti kontrak API yang akan dihubungkan pada Tahap 7.
 */
export const ELECTION_META = {
  periodLabel: "PEMIRA POLINELA 2026",
  themeTitle: "Wujudkan Kepemimpinan Mahasiswa yang Transparan, Berintegritas, dan Partisipatif",
  institutionName: "Politeknik Negeri Lampung",
  organizerName: "Komisi Pemilihan Raya Mahasiswa (KPRM) POLINELA",
  officialEmail: "kprm.pemira@polinela.ac.id",
  whatsappComplaintUrl:
    "https://wa.me/6281200000000?text=Halo%20Panitia%20PEMIRA%20POLINELA%2C%20saya%20ingin%20menyampaikan%20pengaduan%2Faspirasi.",
  votingGuideDriveUrl:
    "https://drive.google.com/drive/folders/1fto9FI4FULORYwDPc5KVRKsVl8mvI8wW?usp=drive_link",
  secretariatAddress: "Gedung Pusat Kegiatan Mahasiswa (PKM) Lt. 2, Jl. Soekarno-Hatta No. 10, Rajabasa, Bandar Lampung",
};

export const COUNTDOWN_CONFIG: CountdownConfig = {
  targetLabel: "Menuju Hari Pemungutan Suara",
  targetDescription:
    "Waktu hitung mundur disinkronkan dengan jadwal resmi pada server backend PEMIRA POLINELA.",
  // Tanggal target dummy di masa depan (akan diganti timestamp resmi dari GET /api/public/countdown)
  targetIsoDate: "2026-12-20T08:00:00+07:00",
  sourceStatus: "mock-ready-for-api",
  votingPortalUrl: "https://vote.pemira-polinela.id",
  isVotingOpen: false,
};

export const ELECTION_STAGES: ElectionStage[] = [
  {
    id: "stage-1",
    order: 1,
    title: "Sosialisasi & Penetapan DPT",
    periodLabel: "1 – 6 Desember 2026",
    startAt: "2026-12-01T08:00:00+07:00",
    endAt: "2026-12-06T17:00:00+07:00",
    description:
      "Penyampaian tata tertib PEMIRA kepada seluruh jurusan serta pemutakhiran Daftar Pemilih Tetap (DPT) mahasiswa aktif POLINELA.",
    status: "completed",
  },
  {
    id: "stage-2",
    order: 2,
    title: "Pendaftaran & Verifikasi Kandidat",
    periodLabel: "7 – 12 Desember 2026",
    startAt: "2026-12-07T08:00:00+07:00",
    endAt: "2026-12-12T23:59:00+07:00",
    description:
      "Pengumpulan dokumen persyaratan melalui portal pendaftaran kandidat dan pemeriksaan berkas oleh panitia verifikator.",
    status: "active",
  },
  {
    id: "stage-3",
    order: 3,
    title: "Penetapan Paslon & Masa Kampanye",
    periodLabel: "13 – 18 Desember 2026",
    startAt: "2026-12-13T08:00:00+07:00",
    endAt: "2026-12-18T21:00:00+07:00",
    description:
      "Pengundian nomor urut pasangan calon, penyampaian visi-misi terbuka, dan debat publik antar pasangan calon.",
    status: "upcoming",
  },
  {
    id: "stage-4",
    order: 4,
    title: "Pemungutan Suara Online",
    periodLabel: "20 Desember 2026 (08.00 – 16.00 WIB)",
    startAt: "2026-12-20T08:00:00+07:00",
    endAt: "2026-12-20T16:00:00+07:00",
    description:
      "Mahasiswa memberikan hak pilih secara daring melalui portal resmi vote.pemira-polinela.id dengan prinsip satu pemilih satu suara.",
    status: "upcoming",
  },
  {
    id: "stage-5",
    order: 5,
    title: "Rekapitulasi & Pengumuman Hasil Resmi",
    periodLabel: "21 Desember 2026",
    startAt: "2026-12-21T10:00:00+07:00",
    endAt: "2026-12-21T16:00:00+07:00",
    description:
      "Pengesahan berita acara hasil pemilihan oleh pimpinan panitia dan pembukaan statistik hasil resmi pada portal informasi.",
    status: "upcoming",
  },
];

export const VOTING_FLOW_STEPS = [
  {
    stepNumber: "01",
    phase: "Login",
    title: "Masuk & Verifikasi Identitas",
    description:
      "Buka portal vote.pemira-polinela.id lalu masuk menggunakan kredensial mahasiswa resmi. Sistem backend memverifikasi status keaktifan Anda pada Daftar Pemilih Tetap (DPT).",
    securityNote: "Validasi hak pilih dilakukan sepenuhnya oleh server backend.",
  },
  {
    stepNumber: "02",
    phase: "Voting",
    title: "Tinjau Paslon & Konfirmasi Pilihan",
    description:
      "Baca profil, visi, misi, serta program kerja setiap pasangan calon. Pilih satu pasangan calon dan pastikan pilihan Anda pada halaman konfirmasi akhir sebelum mengirim suara.",
    securityNote: "Identitas pemilih dipisahkan dari data surat suara secara atomik.",
  },
  {
    stepNumber: "03",
    phase: "Logout",
    title: "Terima Notifikasi & Keluar Aman",
    description:
      "Setelah suara tercatat, sistem menandai hak pilih Anda telah digunakan dan menampilkan notifikasi penerimaan suara tanpa memperlihatkan isi pilihan. Akhiri sesi dengan menekan tombol Logout.",
    securityNote: "Sesi ditutup aman untuk mencegah penyalahgunaan akun di perangkat bersama.",
  },
];

export const CANDIDATE_PAIRS_PREVIEW: CandidatePairSummary[] = [
  {
    id: "paslon-1",
    ballotNumber: 1,
    pairName: "Sinergi Vokasi Maju",
    presidentName: "Raka Pratama (Data Simulasi)",
    presidentBatch: "2023",
    presidentProgram: "D4 Teknologi Rekayasa Kimia Industri",
    presidentDepartment: "Jurusan Teknologi Pertanian",
    presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
    vicePresidentName: "Nadia Kusuma (Data Simulasi)",
    vicePresidentBatch: "2024",
    vicePresidentProgram: "D3 Manajemen Informatika",
    vicePresidentDepartment: "Jurusan Teknologi Informasi",
    vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
    tagline: "Kolaboratif, Adaptif, dan Berorientasi Karya Mahasiswa Vokasi",
    vision:
      "Mewujudkan BEM POLINELA sebagai ruang kolaborasi inklusif yang mendorong prestasi akademik, kewirausahaan vokasi, dan advokasi mahasiswa yang responsif.",
    missions: [
      "Membangun pusat layanan aspirasi digital terpadu antar-HMJ dan UKM.",
      "Mengoptimalkan inkubator kewirausahaan dan sertifikasi kompetensi mahasiswa.",
      "Menjaga transparansi program kerja serta serapan anggaran kemahasiswaan.",
    ],
    accentColor: "#1E5AA8",
  },
  {
    id: "paslon-2",
    ballotNumber: 2,
    pairName: "POLINELA Berdaya",
    presidentName: "Dimas Saputra (Data Simulasi)",
    presidentBatch: "2023",
    presidentProgram: "D4 Agribisnis Pangan",
    presidentDepartment: "Jurusan Ekonomi dan Bisnis",
    presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
    vicePresidentName: "Siti Rahmawati (Data Simulasi)",
    vicePresidentBatch: "2024",
    vicePresidentProgram: "D4 Akuntansi Perpajakan",
    vicePresidentDepartment: "Jurusan Ekonomi dan Bisnis",
    vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
    tagline: "Progresif dalam Inovasi, Nyata dalam Pengabdian Kampus",
    vision:
      "Menjadikan organisasi mahasiswa Politeknik Negeri Lampung pelopor inovasi teknologi terapan dan pengabdian masyarakat yang berdampak luas.",
    missions: [
      "Memperluas jejaring riset terapan dan magang industri berbasis jurusan.",
      "Mendorong digitalisasi administrasi organisasi kemahasiswaan.",
      "Memperkuat solidaritas mahasiswa lintas program studi melalui forum rutin.",
    ],
    accentColor: "#0B2545",
  },
];

export const DEPARTMENT_CANDIDATE_GROUPS: DepartmentCandidateGroup[] = [
  {
    id: "btp",
    departmentName: "Budidaya Tanaman Pangan",
    candidates: [
      {
        id: "btp-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Fajar Nugroho (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Produksi Tanaman Pangan",
        presidentDepartment: "Budidaya Tanaman Pangan",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Aulia Putri (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Perbenihan",
        vicePresidentDepartment: "Budidaya Tanaman Pangan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Bersama Menguatkan Inovasi Pangan Kampus",
        vision:
          "Mewujudkan HMJ Budidaya Tanaman Pangan yang aktif dalam riset agronomi terapan dan solidaritas mahasiswa.",
        missions: [
          "Menyelenggarakan pelatihan budidaya presisi dan seminar agroteknologi berkala.",
          "Meningkatkan pendampingan akademik serta kegiatan praktikum lapang mahasiswa baru.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "btp-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Bagus Santoso (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Produksi Tanaman Pangan",
        presidentDepartment: "Budidaya Tanaman Pangan",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Larasati Dewi (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Hortikultura",
        vicePresidentDepartment: "Budidaya Tanaman Pangan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Sinergi Mahasiswa Pertanian Vokasi",
        vision:
          "Menjadikan himpunan sebagai wadah pengembangan kompetensi, kewirausahaan tani muda, dan pengabdian desa binaan.",
        missions: [
          "Mengoptimalkan unit usaha hidroponik dan kebun praktik mahasiswa.",
          "Membuka forum aspirasi rutin antara mahasiswa dan pengelola jurusan.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "btperk",
    departmentName: "Budidaya Tanaman Perkebunan",
    candidates: [
      {
        id: "btperk-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Hendra Wijaya (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Produksi Tanaman Perkebunan",
        presidentDepartment: "Budidaya Tanaman Perkebunan",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Salsa Maharani (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Pengelolaan Perkebunan",
        vicePresidentDepartment: "Budidaya Tanaman Perkebunan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Tangguh di Lapangan, Unggul dalam Karya",
        vision:
          "Membangun HMJ Budidaya Tanaman Perkebunan yang profesional, kolaboratif, dan siap menghadapi tantangan industri perkebunan berkelanjutan.",
        missions: [
          "Memfasilitasi kuliah tamu bersama praktisi perkebunan nasional.",
          "Menguatkan budaya literasi ilmiah dan lomba karya tulis mahasiswa.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "btperk-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Reza Mahendra (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Pengelolaan Perkebunan Kopi",
        presidentDepartment: "Budidaya Tanaman Perkebunan",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Dina Kartika (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Produksi Tanaman Perkebunan",
        vicePresidentDepartment: "Budidaya Tanaman Perkebunan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Berdaya Saing dari Kebun Kampus",
        vision:
          "Mendorong partisipasi aktif seluruh angkatan dalam pengembangan keterampilan teknis dan kepemimpinan mahasiswa perkebunan.",
        missions: [
          "Menyediakan informasi magang dan sertifikasi kompetensi terstruktur.",
          "Menjalin kolaborasi lintas himpunan untuk kegiatan pengabdian masyarakat.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "tp",
    departmentName: "Teknologi Pertanian",
    candidates: [
      {
        id: "tp-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Raka Pratama (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Rekayasa Kimia Industri",
        presidentDepartment: "Teknologi Pertanian",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Melati Anggraini (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Pangan",
        vicePresidentDepartment: "Teknologi Pertanian",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Inovasi Proses dan Rekayasa Vokasi",
        vision:
          "Menjadikan HMJ Teknologi Pertanian pusat inovasi rekayasa pangan, mekanisasi, dan teknologi industri kreatif mahasiswa.",
        missions: [
          "Mengadakan inkubasi produk olahan pangan unggulan daerah.",
          "Memperkuat solidaritas program studi di lingkungan Teknologi Pertanian.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "tp-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Ilham Kurniawan (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Mekanisasi Pertanian",
        presidentDepartment: "Teknologi Pertanian",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Tari Wulandari (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Pengembangan Produk Agroindustri",
        vicePresidentDepartment: "Teknologi Pertanian",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Kreatif dalam Teknologi, Nyata dalam Aksi",
        vision:
          "Mewujudkan organisasi jurusan yang responsif terhadap kebutuhan akademik, laboratorium, dan pengembangan minat bakat.",
        missions: [
          "Membangun bank materi praktikum dan pelatihan software teknik.",
          "Menghadirkan pekan inovasi teknologi tepat guna antar-mahasiswa.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "peternakan",
    departmentName: "Peternakan",
    candidates: [
      {
        id: "ptk-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Bayu Setiawan (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Produksi Ternak",
        presidentDepartment: "Peternakan",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Nisa Amalia (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Produksi Ternak",
        vicePresidentDepartment: "Peternakan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Solidaritas Mahasiswa Peternakan Unggul",
        vision:
          "Menguatkan peran HMJ Peternakan dalam peningkatan wawasan agribisnis peternakan modern dan kesejahteraan mahasiswa.",
        missions: [
          "Menyelenggarakan workshop manajemen pakan dan kesehatan ternak.",
          "Mengaktifkan program pengabdian peternak rakyat bersama dosen.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "ptk-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Arif Rahman (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Pembenihan Ikan & Ternak",
        presidentDepartment: "Peternakan",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Vina Permata (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Produksi Ternak",
        vicePresidentDepartment: "Peternakan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Mandiri, Edukatif, dan Progresif",
        vision:
          "Menciptakan lingkungan himpunan yang inklusif untuk pengembangan prestasi dan jiwa wirausaha muda peternakan.",
        missions: [
          "Memfasilitasi kelompok studi ilmiah mahasiswa peternakan.",
          "Menjaga komunikasi terbuka antara mahasiswa dan jajaran jurusan.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "ekbis",
    departmentName: "Ekonomi dan Bisnis",
    candidates: [
      {
        id: "ekb-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Gilang Ramadhan (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Akuntansi Perpajakan",
        presidentDepartment: "Ekonomi dan Bisnis",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Siti Rahmawati (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Pengelolaan Agribisnis",
        vicePresidentDepartment: "Ekonomi dan Bisnis",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Profesional, Akuntabel, dan Inovatif",
        vision:
          "Menjadikan HMJ Ekonomi dan Bisnis pelopor tata kelola organisasi modern dan pusat pengembangan wirausaha digital mahasiswa.",
        missions: [
          "Mengadakan sertifikasi brevet pajak dan pelatihan bisnis digital.",
          "Menjalankan transparansi laporan kegiatan dan keuangan himpunan.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "ekb-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Dimas Saputra (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Agribisnis Pangan",
        presidentDepartment: "Ekonomi dan Bisnis",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Rani Puspita (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Perjalanan Wisata",
        vicePresidentDepartment: "Ekonomi dan Bisnis",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Sinergi Bisnis Vokasi Berkelanjutan",
        vision:
          "Mendorong mahasiswa Ekonomi dan Bisnis aktif berkarya melalui kompetisi bisnis nasional dan jejaring alumni.",
        missions: [
          "Membentuk klinik proposal PKM dan kompetisi kewirausahaan.",
          "Memperluas jejaring kemitraan UMKM dan industri pariwisata daerah.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "teknik",
    departmentName: "Teknik",
    candidates: [
      {
        id: "tek-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Yoga Pratama (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Rekayasa Konstruksi Jalan dan Jembatan",
        presidentDepartment: "Teknik",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Maya Sari (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Teknik Sumberdaya Lahan dan Lingkungan",
        vicePresidentDepartment: "Teknik",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Solid dalam Rekayasa, Unggul dalam Karya",
        vision:
          "Membangun HMJ Teknik yang solid, berprestasi di bidang rekayasa infrastruktur, serta aktif mengawal aspirasi mahasiswa.",
        missions: [
          "Menyelenggarakan pelatihan CAD, BIM, dan manajemen proyek lapangan.",
          "Menguatkan budaya diskusi keteknikan dan solidaritas antar-angkatan.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "tek-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Taufik Hidayat (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Rekayasa Elektronika",
        presidentDepartment: "Teknik",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Putri Lestari (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Rekayasa Konstruksi Jalan dan Jembatan",
        vicePresidentDepartment: "Teknik",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Presisi dalam Rencana, Nyata dalam Eksekusi",
        vision:
          "Mewujudkan himpunan teknik yang adaptif terhadap teknologi otomasi dan pembangunan berkelanjutan.",
        missions: [
          "Memfasilitasi tim lomba robotika, jembatan, dan inovasi energi.",
          "Mengoptimalkan layanan advokasi fasilitas bengkel dan laboratorium.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "perikanan",
    departmentName: "Perikanan dan Kelautan",
    candidates: [
      {
        id: "pkl-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Aditya Putra (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Budidaya Perikanan",
        presidentDepartment: "Perikanan dan Kelautan",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Citra Ayu (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Pembenihan Ikan",
        vicePresidentDepartment: "Perikanan dan Kelautan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Lestari Bahari, Jaya Vokasi Perikanan",
        vision:
          "Menjadikan HMJ Perikanan dan Kelautan motor penggerak inovasi akuakultur ramah lingkungan dan konservasi pesisir.",
        missions: [
          "Menggelar aksi bersih pesisir dan edukasi budidaya berkelanjutan.",
          "Meningkatkan keterampilan teknis mahasiswa melalui kelas riset perikanan.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "pkl-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Naufal Azmi (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D3 Perikanan Tangkap",
        presidentDepartment: "Perikanan dan Kelautan",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Intan Cahyani (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Budidaya Perikanan",
        vicePresidentDepartment: "Perikanan dan Kelautan",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Bersatu Membangun Maritim Unggul",
        vision:
          "Membangun kebersamaan mahasiswa Perikanan dan Kelautan yang aktif, kreatif, dan berorientasi prestasi vokasi.",
        missions: [
          "Memfasilitasi pendampingan sertifikasi kelautan dan kewirausahaan hasil laut.",
          "Menjalin kolaborasi aktif dengan komunitas nelayan dan alumni.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
  {
    id: "ti",
    departmentName: "Teknologi Informasi",
    candidates: [
      {
        id: "ti-1",
        ballotNumber: 1,
        pairName: "Pasangan Calon Nomor Urut 1",
        presidentName: "Farhan Alfarizi (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Rekayasa Perangkat Lunak",
        presidentDepartment: "Teknologi Informasi",
        presidentPhotoUrl: "/images/candidates/paslon-1-ketua.jpg",
        vicePresidentName: "Nadia Kusuma (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D3 Manajemen Informatika",
        vicePresidentDepartment: "Teknologi Informasi",
        vicePresidentPhotoUrl: "/images/candidates/paslon-1-wakil.jpg",
        tagline: "Inovasi Digital untuk Kampus Cerdas",
        vision:
          "Menjadikan HMJ Teknologi Informasi pusat pengembangan talenta rekayasa perangkat lunak, keamanan siber, dan kolaborasi teknologi mahasiswa.",
        missions: [
          "Menyelenggarakan bootcamp pengembangan web, cloud, dan keamanan siber.",
          "Membangun komunitas riset dan persiapan kompetisi Gemastik serta KMIPN.",
        ],
        accentColor: "#1E5AA8",
      },
      {
        id: "ti-2",
        ballotNumber: 2,
        pairName: "Pasangan Calon Nomor Urut 2",
        presidentName: "Kevin Pratama (Data Simulasi)",
        presidentBatch: "2023",
        presidentProgram: "D4 Teknologi Rekayasa Internet",
        presidentDepartment: "Teknologi Informasi",
        presidentPhotoUrl: "/images/candidates/paslon-2-ketua.jpg",
        vicePresidentName: "Anisa Fitri (Data Simulasi)",
        vicePresidentBatch: "2024",
        vicePresidentProgram: "D4 Teknologi Rekayasa Perangkat Lunak",
        vicePresidentDepartment: "Teknologi Informasi",
        vicePresidentPhotoUrl: "/images/candidates/paslon-2-wakil.jpg",
        tagline: "Konektivitas, Karya, dan Integritas",
        vision:
          "Menciptakan ekosistem organisasi TI yang suportif bagi seluruh mahasiswa dalam berkarya dan berinovasi di era AI.",
        missions: [
          "Menghadirkan program mentoring proyek terbuka dan portofolio GitHub.",
          "Memperkuat sinergi antar-angkatan serta advokasi kebutuhan laboratorium.",
        ],
        accentColor: "#0B2545",
      },
    ],
  },
];

export const ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "ann-1",
    slug: "pembukaan-verifikasi-berkas-bakal-paslon-2026",
    title: "Jadwal Resmi Pemeriksaan & Perbaikan Berkas Bakal Pasangan Calon 2026",
    category: "Kandidat",
    publishedAt: "11 Desember 2026",
    publishedBy: "Panitia Verifikasi KPRM POLINELA",
    summary:
      "Bakal pasangan calon yang telah mengunggah dokumen melalui portal pendaftaran diminta memantau status verifikasi secara berkala hingga 12 Desember 2026.",
    content: [
      "Komisi Pemilihan Raya Mahasiswa (KPRM) POLINELA menginformasikan bahwa tahap pemeriksaan kelengkapan administrasi bakal pasangan calon sedang berlangsung.",
      "Calon kandidat yang menerima catatan kekurangan berkas dapat langsung melakukan perbaikan dokumen melalui portal resmi daftar.pemira-polinela.id sebelum batas waktu penutupan verifikasi.",
      "Penetapan pasangan calon resmi dan pengundian nomor urut akan dilaksanakan secara terbuka pada 13 Desember 2026 di Gedung PKM Politeknik Negeri Lampung.",
    ],
    isPinned: true,
  },
  {
    id: "ann-2",
    slug: "pemutakhiran-data-dpt-mahasiswa-aktif",
    title: "Pengumuman Penetapan Daftar Pemilih Tetap (DPT) & Kanal Pengaduan Data",
    category: "Jadwal",
    publishedAt: "8 Desember 2026",
    publishedBy: "Divisi Data & Pemilih KPRM",
    summary:
      "Mahasiswa aktif Politeknik Negeri Lampung yang belum terdata atau mengalami kendala status pemilih dapat melaporkan melalui halaman Pengaduan & Aspirasi.",
    content: [
      "Daftar Pemilih Tetap (DPT) untuk PEMIRA POLINELA 2026 telah disusun berdasarkan data mahasiswa aktif semester berjalan.",
      "Apabila terdapat mahasiswa aktif yang namanya belum masuk atau terdapat kesalahan data jurusan/NIM, silakan mengajukan laporan melalui menu Pengaduan & Aspirasi dengan melampirkan NIM resmi.",
      "Validasi hak pilih saat hari pemungutan suara dilakukan secara ketat melalui sistem backend agar hanya pemilih sah yang dapat memberikan satu suara.",
    ],
  },
  {
    id: "ann-3",
    slug: "panduan-keamanan-voting-daring",
    title: "Panduan Teknis & Jaminan Kerahasiaan Suara pada Pemungutan Suara Online",
    category: "Teknis Voting",
    publishedAt: "5 Desember 2026",
    publishedBy: "Tim Teknis & Keamanan Sistem PEMIRA",
    summary:
      "Sistem voting PEMIRA memisahkan identitas pemilih dari pilihan suara di tingkat basis data guna menjamin asas langsung, umum, bebas, dan rahasia.",
    content: [
      "Proses pemungutan suara dilaksanakan secara daring melalui alamat resmi vote.pemira-polinela.id pada tanggal 20 Desember 2026 pukul 08.00 – 16.00 WIB.",
      "Pastikan Anda hanya mengakses tautan resmi PEMIRA POLINELA dan tidak membagikan kredensial akun kepada pihak mana pun.",
      "Setelah menekan tombol konfirmasi pilihan, sistem mencatat partisipasi Anda tanpa menyimpan relasi antara identitas mahasiswa dan pasangan calon yang dipilih.",
    ],
  },
  {
    id: "ann-4",
    slug: "ketentuan-publikasi-hasil-resmi-pemira",
    title: "Ketentuan Pembukaan Hasil Pemilihan & Transparansi Rekapitulasi",
    category: "Hasil",
    publishedAt: "3 Desember 2026",
    publishedBy: "Ketua KPRM POLINELA",
    summary:
      "Halaman hasil pemilihan hanya akan dibuka oleh backend setelah masa pemungutan suara berakhir dan berita acara pengesahan ditetapkan oleh admin.",
    content: [
      "Untuk menjaga ketertiban dan objektivitas proses pemungutan suara, tidak ada hitung cepat (real count) publik selama masa voting berlangsung.",
      "Statistik resmi perolehan suara serta tingkat partisipasi per jurusan baru dapat diakses publik pada halaman Hasil Pemilihan setelah pengumuman resmi disahkan pada 21 Desember 2026.",
    ],
  },
];

export const DOCUMENTATION_ITEMS: DocumentationItem[] = [
  {
    id: "doc-1",
    title: "Rapat Pleno Pembentukan KPRM & Penetapan Tata Tertib",
    category: "Sosialisasi",
    dateLabel: "28 November 2026",
    location: "Aula Gedung Serba Guna POLINELA",
    description:
      "Pembahasan draf peraturan pemilihan raya bersama perwakilan Majelis Permusyawaratan Mahasiswa dan himpunan jurusan.",
    photoCount: 14,
    coverImageUrl: "/images/documentation/doc-pleno.jpg",
    galleryImages: [
      "/images/documentation/doc-pleno.jpg",
      "/images/documentation/doc-sosialisasi.jpg",
      "/images/documentation/doc-bimtek.jpg",
      "/images/documentation/doc-debat.jpg",
    ],
    themeTone: "navy",
  },
  {
    id: "doc-2",
    title: "Sosialisasi Tata Cara Pendaftaran Kandidat Lintas Jurusan",
    category: "Pendaftaran",
    dateLabel: "4 Desember 2026",
    location: "Ruang Sidang Utama PKM Lt. 2",
    description:
      "Penjelasan teknis pengisian biodata, dokumen persyaratan, serta mekanisme unggah berkas di portal pendaftaran kandidat.",
    photoCount: 18,
    coverImageUrl: "/images/documentation/doc-sosialisasi.jpg",
    galleryImages: [
      "/images/documentation/doc-sosialisasi.jpg",
      "/images/documentation/doc-pleno.jpg",
      "/images/documentation/doc-debat.jpg",
      "/images/documentation/doc-bimtek.jpg",
    ],
    themeTone: "blue",
  },
  {
    id: "doc-3",
    title: "Bimbingan Teknis Verifikasi Dokumen untuk Panitia",
    category: "Persiapan Teknis",
    dateLabel: "9 Desember 2026",
    location: "Laboratorium Komputer Terpadu",
    description:
      "Pelatihan alur pemeriksaan berkas pendaftaran, standar validasi dokumen, serta pencatatan aktivitas panitia pada sistem.",
    photoCount: 11,
    coverImageUrl: "/images/documentation/doc-bimtek.jpg",
    galleryImages: [
      "/images/documentation/doc-bimtek.jpg",
      "/images/documentation/doc-sosialisasi.jpg",
      "/images/documentation/doc-pleno.jpg",
      "/images/documentation/doc-debat.jpg",
    ],
    themeTone: "teal",
  },
  {
    id: "doc-4",
    title: "Persiapan Panggung Debat Terbuka & Uji Publik Paslon",
    category: "Debat & Uji Publik",
    dateLabel: "11 Desember 2026",
    location: "GSG Politeknik Negeri Lampung",
    description:
      "Koordinasi panelis akademisi, format sesi tanya jawab, dan fasilitas siaran publik agar mahasiswa dapat menilai gagasan calon.",
    photoCount: 9,
    coverImageUrl: "/images/documentation/doc-debat.jpg",
    galleryImages: [
      "/images/documentation/doc-debat.jpg",
      "/images/documentation/doc-pleno.jpg",
      "/images/documentation/doc-sosialisasi.jpg",
      "/images/documentation/doc-bimtek.jpg",
    ],
    themeTone: "gold",
  },
];

export const ELECTION_ARCHIVES: ElectionArchiveItem[] = [
  {
    year: "2025",
    title: "PEMIRA POLINELA Periode 2025/2026",
    turnoutRate: "78,4%",
    totalVoters: 4820,
    summary:
      "Diselenggarakan secara hybrid dengan peningkatan partisipasi mahasiswa sebesar 6,2% dibandingkan tahun sebelumnya.",
  },
  {
    year: "2024",
    title: "PEMIRA POLINELA Periode 2024/2025",
    turnoutRate: "72,2%",
    totalVoters: 4510,
    summary:
      "Memperkenalkan sistem verifikasi daftar pemilih terintegrasi lintas program studi diploma dan sarjana terapan.",
  },
];

/**
 * Contoh payload hasil pemilihan dari backend.
 * Secara default `isPublished` bernilai false agar hasil terkunci sebelum pengumuman resmi.
 */
export const MOCK_ELECTION_RESULTS: ElectionResultsPayload = {
  isPublished: false,
  publishedAt: null,
  officialNote:
    "Hasil resmi baru dapat ditampilkan setelah masa pemungutan suara ditutup dan disahkan oleh Admin KPRM POLINELA.",
  scheduledAnnouncementLabel: "21 Desember 2026, Pukul 10.00 WIB",
  totalRegisteredVoters: 5120,
  totalVotesCast: 4147,
  validVotes: 4147,
  turnoutPercentage: 81.0,
  candidates: [
    {
      candidatePairId: "paslon-1",
      ballotNumber: 1,
      pairName: "Sinergi Vokasi Maju",
      presidentName: "Raka Pratama (Data Simulasi)",
      vicePresidentName: "Nadia Kusuma (Data Simulasi)",
      votes: 2281,
      percentage: 55.0,
    },
    {
      candidatePairId: "paslon-2",
      ballotNumber: 2,
      pairName: "POLINELA Berdaya",
      presidentName: "Dimas Saputra (Data Simulasi)",
      vicePresidentName: "Siti Rahmawati (Data Simulasi)",
      votes: 1866,
      percentage: 45.0,
    },
  ],
};

/**
 * Mapping kategori laporan → instansi pemerintah penanggung jawab.
 * Hardcoded di frontend karena data instansi tidak tersimpan di database.
 *
 * Kategori aktif di sistem: Bencana, Drainase, Fasilitas Umum,
 *                           Infrastruktur, Keamanan, Kebersihan, Penerangan
 */

export const INSTANSI_MAP = {
  // ── By ID Kategori ──────────────────────────────────────────────────────
  'KAT-01': {
    id: 'KAT-01',
    nama: 'Dinas Pekerjaan Umum',
    singkatan: 'Dinas PU',
    icon: '🏗️',
    color: '#ea580c',
    bg: 'linear-gradient(135deg, #fff7ed, #ffedd5)',
    border: '#fed7aa',
    kategoris: ['Infrastruktur'],
    deskripsi: 'Bertanggung jawab atas pembangunan, pemeliharaan, dan perbaikan infrastruktur jalan, jembatan, serta fasilitas publik di wilayah kota.',
    tugas: ['Perbaikan jalan rusak', 'Pemeliharaan jembatan', 'Pembangunan infrastruktur publik', 'Penanganan longsor & kerusakan fasilitas'],
  },
  'KAT-02': {
    id: 'KAT-02',
    nama: 'Dinas Perhubungan',
    singkatan: 'Dishub',
    icon: '💡',
    color: '#2563eb',
    bg: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
    border: '#bfdbfe',
    kategoris: ['Penerangan'],
    deskripsi: 'Mengelola sistem transportasi, penerangan jalan umum, dan kelancaran lalu lintas di seluruh wilayah kota.',
    tugas: ['Perbaikan lampu jalan', 'Pengelolaan rambu lalu lintas', 'Pengaturan transportasi publik', 'Pemeliharaan penerangan jalan'],
  },
  'KAT-03': {
    id: 'KAT-03',
    nama: 'Dinas Lingkungan Hidup',
    singkatan: 'DLH',
    icon: '🌿',
    color: '#16a34a',
    bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
    border: '#bbf7d0',
    kategoris: ['Kebersihan'],
    deskripsi: 'Menangani pengelolaan sampah, kebersihan lingkungan, serta pelestarian ruang terbuka hijau di wilayah kota.',
    tugas: ['Pengangkutan sampah', 'Pembersihan saluran irigasi', 'Pengelolaan taman kota', 'Penanganan pencemaran lingkungan'],
  },
  'KAT-04': {
    id: 'KAT-04',
    nama: 'Dinas PU & Penataan Ruang',
    singkatan: 'DPUPR',
    icon: '🌊',
    color: '#0891b2',
    bg: 'linear-gradient(135deg, #ecfeff, #cffafe)',
    border: '#a5f3fc',
    kategoris: ['Drainase'],
    deskripsi: 'Bertanggung jawab atas sistem drainase, pengelolaan air, serta penataan ruang kota agar bebas dari genangan dan banjir.',
    tugas: ['Perbaikan saluran drainase', 'Penanganan banjir & genangan', 'Penataan kawasan', 'Normalisasi sungai & selokan'],
  },
  'KAT-05': {
    id: 'KAT-05',
    nama: 'Dinas Perumahan Rakyat',
    singkatan: 'Disperum',
    icon: '🏛️',
    color: '#7c3aed',
    bg: 'linear-gradient(135deg, #f5f3ff, #ede9fe)',
    border: '#ddd6fe',
    kategoris: ['Fasilitas Umum'],
    deskripsi: 'Mengelola fasilitas umum, taman bermain, ruang publik, serta infrastruktur perumahan rakyat di wilayah kota.',
    tugas: ['Pemeliharaan fasilitas umum', 'Perbaikan taman & ruang publik', 'Pengelolaan prasarana perumahan', 'Renovasi fasilitas sosial'],
  },
  'KAT-BEN': {
    id: 'KAT-BEN',
    nama: 'Badan Penanggulangan Bencana Daerah',
    singkatan: 'BPBD',
    icon: '🚨',
    color: '#dc2626',
    bg: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
    border: '#fecdd3',
    kategoris: ['Bencana'],
    deskripsi: 'Bertanggung jawab dalam penanggulangan bencana daerah meliputi pencegahan, kesiapsiagaan, penanganan darurat, dan pemulihan pasca bencana.',
    tugas: ['Penanganan darurat bencana', 'Evakuasi korban bencana', 'Koordinasi bantuan bencana', 'Rehabilitasi pascabencana'],
  },
  'KAT-KMN': {
    id: 'KAT-KMN',
    nama: 'Satuan Polisi Pamong Praja',
    singkatan: 'Satpol PP',
    icon: '🛡️',
    color: '#1e3a5f',
    bg: 'linear-gradient(135deg, #f0f4ff, #e0e7ff)',
    border: '#c7d2fe',
    kategoris: ['Keamanan'],
    deskripsi: 'Menegakkan peraturan daerah dan menjaga ketentraman serta ketertiban umum di wilayah kota.',
    tugas: ['Penegakan peraturan daerah', 'Penertiban ketertiban umum', 'Patroli keamanan lingkungan', 'Penanganan gangguan keamanan'],
  },

  // ── By nama_kategori (lowercase alias) ──────────────────────────────────
  'infrastruktur':  'KAT-01',
  'penerangan':     'KAT-02',
  'kebersihan':     'KAT-03',
  'drainase':       'KAT-04',
  'fasilitas umum': 'KAT-05',
  'bencana':        'KAT-BEN',
  'keamanan':       'KAT-KMN',
  'jalan rusak':    'KAT-01',
  'lampu jalan':    'KAT-02',
};

/**
 * Ambil info instansi berdasarkan id_kategori atau nama_kategori.
 */
export const getInstansi = (idKategori, namaKategori) => {
  // Coba by ID langsung
  if (idKategori && INSTANSI_MAP[idKategori] && typeof INSTANSI_MAP[idKategori] === 'object') {
    return INSTANSI_MAP[idKategori];
  }
  // Coba by nama (alias ke ID)
  if (namaKategori) {
    const key = namaKategori.toLowerCase().trim();
    const ref = INSTANSI_MAP[key];
    if (ref && typeof ref === 'string')  return INSTANSI_MAP[ref];
    if (ref && typeof ref === 'object')  return ref;
  }
  return null;
};

/**
 * Daftar semua instansi untuk section dashboard.
 * Satu card per instansi, tiap instansi bisa menangani beberapa kategori.
 */
export const KATEGORI_INSTANSI_LIST = [
  INSTANSI_MAP['KAT-01'],   // Dinas PU   — Infrastruktur
  INSTANSI_MAP['KAT-02'],   // Dishub     — Penerangan
  INSTANSI_MAP['KAT-03'],   // DLH        — Kebersihan
  INSTANSI_MAP['KAT-04'],   // DPUPR      — Drainase
  INSTANSI_MAP['KAT-05'],   // Disperum   — Fasilitas Umum
  INSTANSI_MAP['KAT-BEN'],  // BPBD       — Bencana
  INSTANSI_MAP['KAT-KMN'],  // Satpol PP  — Keamanan
];

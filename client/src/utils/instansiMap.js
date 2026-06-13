/**
 * Mapping kategori laporan → instansi pemerintah penanggung jawab.
 * Hardcoded di frontend karena data instansi tidak tersimpan di database.
 */

export const INSTANSI_MAP = {
  // By ID
  'KAT-01': {
    nama: 'Dinas Pekerjaan Umum',
    singkatan: 'Dinas PU',
    icon: '🏗️',
    deskripsi: 'Bertanggung jawab atas pembangunan, pemeliharaan, dan perbaikan infrastruktur jalan, jembatan, serta fasilitas publik di wilayah kota.',
    tugas: ['Perbaikan jalan rusak', 'Pemeliharaan jembatan', 'Pembangunan infrastruktur publik', 'Penanganan longsor & kerusakan fasilitas'],
  },
  'KAT-02': {
    nama: 'Dinas Perhubungan',
    singkatan: 'Dishub',
    icon: '💡',
    deskripsi: 'Mengelola sistem transportasi, penerangan jalan umum, dan kelancaran lalu lintas di seluruh wilayah kota.',
    tugas: ['Perbaikan lampu jalan', 'Pengelolaan rambu lalu lintas', 'Pengaturan transportasi publik', 'Pemeliharaan penerangan jalan'],
  },
  'KAT-03': {
    nama: 'Dinas Lingkungan Hidup',
    singkatan: 'DLH',
    icon: '🌿',
    deskripsi: 'Menangani pengelolaan sampah, kebersihan lingkungan, serta pelestarian ruang terbuka hijau di wilayah kota.',
    tugas: ['Pengangkutan sampah', 'Pembersihan saluran irigasi', 'Pengelolaan taman kota', 'Penanganan pencemaran lingkungan'],
  },
  'KAT-04': {
    nama: 'Dinas PU & Penataan Ruang',
    singkatan: 'DPUPR',
    icon: '🌊',
    deskripsi: 'Bertanggung jawab atas sistem drainase, pengelolaan air, serta penataan ruang kota agar bebas dari genangan dan banjir.',
    tugas: ['Perbaikan saluran drainase', 'Penanganan banjir & genangan', 'Penataan kawasan', 'Normalisasi sungai & selokan'],
  },
  'KAT-05': {
    nama: 'Dinas Perumahan Rakyat',
    singkatan: 'Disperum',
    icon: '🏛️',
    deskripsi: 'Mengelola fasilitas umum, taman bermain, ruang publik, serta infrastruktur perumahan rakyat di wilayah kota.',
    tugas: ['Pemeliharaan fasilitas umum', 'Perbaikan taman & ruang publik', 'Pengelolaan prasarana perumahan', 'Renovasi fasilitas sosial'],
  },

  // By nama_kategori (lowercase alias)
  'infrastruktur':  'KAT-01',
  'penerangan':     'KAT-02',
  'kebersihan':     'KAT-03',
  'drainase':       'KAT-04',
  'fasilitas umum': 'KAT-05',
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
    if (ref && typeof ref === 'string') return INSTANSI_MAP[ref];
    if (ref && typeof ref === 'object') return ref;
  }
  return null;
};

/**
 * Daftar semua kategori + instansinya (untuk section dashboard).
 */
export const KATEGORI_INSTANSI_LIST = [
  { kategori: 'Infrastruktur',  id: 'KAT-01', ...INSTANSI_MAP['KAT-01'] },
  { kategori: 'Penerangan',     id: 'KAT-02', ...INSTANSI_MAP['KAT-02'] },
  { kategori: 'Kebersihan',     id: 'KAT-03', ...INSTANSI_MAP['KAT-03'] },
  { kategori: 'Drainase',       id: 'KAT-04', ...INSTANSI_MAP['KAT-04'] },
  { kategori: 'Fasilitas Umum', id: 'KAT-05', ...INSTANSI_MAP['KAT-05'] },
];

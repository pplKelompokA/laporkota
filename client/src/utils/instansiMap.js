/**
 * Mapping kategori laporan → instansi pemerintah penanggung jawab.
 * Hardcoded di frontend karena data instansi tidak tersimpan di database.
 * Key: id_kategori ATAU nama_kategori (case-insensitive lookup via getInstansi()).
 */

export const INSTANSI_MAP = {
  // By ID
  'KAT-01': { nama: 'Dinas Pekerjaan Umum',          singkatan: 'Dinas PU',  icon: '🏗️' },
  'KAT-02': { nama: 'Dinas Perhubungan',              singkatan: 'Dishub',    icon: '💡' },
  'KAT-03': { nama: 'Dinas Lingkungan Hidup',         singkatan: 'DLH',       icon: '🌿' },
  'KAT-04': { nama: 'Dinas PU & Penataan Ruang',      singkatan: 'DPUPR',     icon: '🌊' },
  'KAT-05': { nama: 'Dinas Perumahan Rakyat',         singkatan: 'Disperum',  icon: '🏛️' },

  // By nama_kategori (alias)
  'infrastruktur':  { nama: 'Dinas Pekerjaan Umum',          singkatan: 'Dinas PU',  icon: '🏗️' },
  'penerangan':     { nama: 'Dinas Perhubungan',              singkatan: 'Dishub',    icon: '💡' },
  'kebersihan':     { nama: 'Dinas Lingkungan Hidup',         singkatan: 'DLH',       icon: '🌿' },
  'drainase':       { nama: 'Dinas PU & Penataan Ruang',      singkatan: 'DPUPR',     icon: '🌊' },
  'fasilitas umum': { nama: 'Dinas Perumahan Rakyat',         singkatan: 'Disperum',  icon: '🏛️' },
  'jalan rusak':    { nama: 'Dinas Pekerjaan Umum',           singkatan: 'Dinas PU',  icon: '🏗️' },
  'lampu jalan':    { nama: 'Dinas Perhubungan',              singkatan: 'Dishub',    icon: '💡' },
};

/**
 * Ambil info instansi berdasarkan id_kategori atau nama_kategori.
 * @param {string} idKategori  - e.g. "KAT-01"
 * @param {string} namaKategori - e.g. "Infrastruktur"
 * @returns {{ nama: string, singkatan: string, icon: string } | null}
 */
export const getInstansi = (idKategori, namaKategori) => {
  if (idKategori && INSTANSI_MAP[idKategori]) return INSTANSI_MAP[idKategori];
  if (namaKategori) {
    const key = namaKategori.toLowerCase().trim();
    if (INSTANSI_MAP[key]) return INSTANSI_MAP[key];
  }
  return null;
};

/**
 * Daftar semua kategori dengan instansinya (untuk ditampilkan di section dashboard).
 */
export const KATEGORI_INSTANSI_LIST = [
  { kategori: 'Infrastruktur',  id: 'KAT-01', ...INSTANSI_MAP['KAT-01'] },
  { kategori: 'Penerangan',     id: 'KAT-02', ...INSTANSI_MAP['KAT-02'] },
  { kategori: 'Kebersihan',     id: 'KAT-03', ...INSTANSI_MAP['KAT-03'] },
  { kategori: 'Drainase',       id: 'KAT-04', ...INSTANSI_MAP['KAT-04'] },
  { kategori: 'Fasilitas Umum', id: 'KAT-05', ...INSTANSI_MAP['KAT-05'] },
];

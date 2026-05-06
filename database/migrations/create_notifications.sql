-- ============================================================
-- Tabel: notifications
-- Deskripsi: Menyimpan notifikasi web untuk admin dan petugas
-- PBI-07: notifikasi laporan terbaru di web
-- ============================================================

CREATE TABLE IF NOT EXISTS notifications (
  id_notifikasi  VARCHAR(50)  PRIMARY KEY,
  id_user        VARCHAR(50)  NOT NULL,
  id_laporan     VARCHAR(50)  NULL,
  judul_notifikasi VARCHAR(100) NOT NULL,
  pesan          VARCHAR(255) NOT NULL,
  jenis_notifikasi VARCHAR(50) DEFAULT 'laporan_baru',
  -- jenis_notifikasi: 'laporan_baru' | 'status_update' | 'tugas_baru' | 'umum'
  status_baca    BOOLEAN      DEFAULT FALSE,
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (id_user)    REFERENCES users(id_user)    ON DELETE CASCADE,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE SET NULL
);

-- Index untuk mempercepat query per user
CREATE INDEX IF NOT EXISTS idx_notifications_user
  ON notifications (id_user, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_unread
  ON notifications (id_user, status_baca);
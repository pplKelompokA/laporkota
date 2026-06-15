import React, { useState } from 'react';
import { ChevronDown, BookOpen, HelpCircle, UserPlus, MapPin, Bell, CheckCircle, Phone, List, Tag, Lightbulb } from 'lucide-react';
import './PanduanFAQ.css';

const steps = [
  {
    no: 1,
    icon: UserPlus,
    title: 'Daftar & Login',
    desc: 'Buat akun warga menggunakan nomor HP dan password. Setelah itu login untuk mengakses seluruh fitur LaporKota.',
    color: '#3b82f6',
    bg: '#eff6ff',
  },
  {
    no: 2,
    icon: MapPin,
    title: 'Buat Laporan',
    desc: 'Klik menu "Buat Laporan", isi judul, pilih kategori, aktifkan GPS untuk koordinat lokasi, lalu kirim laporan.',
    color: '#8b5cf6',
    bg: '#f5f3ff',
  },
  {
    no: 3,
    icon: Bell,
    title: 'Pantau Status',
    desc: 'Cek menu "Riwayat Laporan" untuk melihat status terkini laporan Anda beserta timeline perkembangannya.',
    color: '#f59e0b',
    bg: '#fffbeb',
  },
  {
    no: 4,
    icon: CheckCircle,
    title: 'Laporan Selesai',
    desc: 'Petugas akan mengunggah bukti perbaikan setelah selesai. Status laporan akan berubah menjadi "Selesai".',
    color: '#10b981',
    bg: '#f0fdf4',
  },
];

const statuses = [
  { dot: '#f59e0b', label: 'Menunggu',    desc: 'Laporan baru masuk, belum diproses' },
  { dot: '#3b82f6', label: 'Diverifikasi', desc: 'Admin sudah memverifikasi laporan' },
  { dot: '#8b5cf6', label: 'Diproses',    desc: 'Petugas sedang menangani laporan' },
  { dot: '#10b981', label: 'Selesai',     desc: 'Laporan sudah selesai ditangani' },
  { dot: '#ef4444', label: 'Ditolak',     desc: 'Laporan tidak dapat ditindaklanjuti' },
  { dot: '#6b7280', label: 'Dibatalkan',  desc: 'Laporan dibatalkan oleh pelapor' },
];

const faqs = [
  {
    q: 'Berapa lama laporan saya akan diproses?',
    a: 'Rata-rata laporan diverifikasi dalam 1x24 jam oleh admin. Setelah diverifikasi, petugas lapangan akan segera ditugaskan untuk menangani laporan Anda.',
  },
  {
    q: 'Mengapa lokasi GPS saya tidak muncul?',
    a: 'Pastikan Anda mengizinkan akses lokasi di browser. Klik ikon gembok di address bar lalu pilih Izinkan Lokasi. Jika masih gagal, coba refresh halaman dan klik tombol "Ambil Lokasi Saya" kembali.',
  },
  {
    q: 'Apakah foto wajib dilampirkan saat membuat laporan?',
    a: 'Ya, foto wajib dilampirkan agar petugas dapat melihat kondisi lapangan secara langsung dan laporan dapat diproses lebih cepat.',
  },
  {
    q: 'Bisa satu akun membuat berapa laporan?',
    a: 'Tidak ada batasan. Anda dapat membuat laporan sebanyak yang diperlukan. Setiap laporan akan diproses secara terpisah dan independen.',
  },
  {
    q: 'Apakah saya bisa mengedit atau membatalkan laporan yang sudah dibuat?',
    a: 'Ya, Anda bisa mengedit atau membatalkan laporan Anda selama statusnya masih "Menunggu". Jika laporan sudah diproses atau selesai, laporan tidak bisa diubah atau dibatalkan.',
  },
  {
    q: 'Apakah data pribadi saya aman?',
    a: 'Data pribadi Anda disimpan dengan aman dan hanya digunakan untuk keperluan penanganan laporan. Informasi Anda tidak akan dibagikan kepada pihak ketiga.',
  },
];

export default function PanduanFAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (i) => setOpenIndex(openIndex === i ? null : i);

  return (
    <div className="panduan-page">

      {/* Hero */}
      <div className="panduan-hero">
        <div className="panduan-hero-badge">
          <BookOpen size={13} /> Panduan & FAQ
        </div>
        <h1>Cara Menggunakan LaporKota</h1>
        <p>
          Panduan lengkap untuk warga dalam melaporkan kerusakan fasilitas umum,
          memantau status laporan, dan memahami alur kerja sistem LaporKota.
        </p>
      </div>

      {/* Steps */}
      <h2 className="panduan-section-title">
        <List size={18} style={{ color: '#3b82f6' }} /> Langkah-Langkah Membuat Laporan
      </h2>
      <div className="steps-grid">
        {steps.map((s) => {
          const StepIcon = s.icon;
          return (
            <div className="step-card" key={s.no}>
              <div className="step-number" style={{ background: s.color }}>
                {s.no}
              </div>
              <div className="step-icon-wrap" style={{ background: s.bg, color: s.color }}>
                <StepIcon size={18} strokeWidth={1.8} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Status */}
      <h2 className="panduan-section-title">
        <Tag size={16} style={{ color: '#8b5cf6' }} /> Arti Status Laporan
      </h2>
      <div className="status-grid">
        {statuses.map((s) => (
          <div className="status-pill" key={s.label}>
            <div className="status-dot" style={{ background: s.dot }} />
            <div className="status-pill-text">
              <span className="status-pill-label">{s.label}</span>
              <span className="status-pill-desc">{s.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tips */}
      <h2 className="panduan-section-title">
        <Lightbulb size={16} style={{ color: '#f59e0b' }} /> Tips Laporan Cepat Diproses
      </h2>
      <div className="tips-box">
        <h3>Agar laporan Anda ditangani lebih cepat:</h3>
        <ul className="tips-list">
          <li>Tulis judul yang jelas dan spesifik — sebutkan lokasi di judul jika bisa</li>
          <li>Lampirkan foto yang menunjukkan kondisi kerusakan secara jelas</li>
          <li>Aktifkan GPS agar koordinat lokasi akurat dan petugas mudah menemukan lokasi</li>
          <li>Pilih kategori yang tepat agar laporan diteruskan ke petugas yang sesuai bidangnya</li>
          <li>Pastikan koneksi internet stabil saat mengirim laporan agar tidak gagal upload</li>
        </ul>
      </div>

      {/* FAQ */}
      <h2 className="panduan-section-title">
        <HelpCircle size={18} style={{ color: '#3b82f6' }} /> Pertanyaan yang Sering Ditanyakan
      </h2>
      <div className="faq-list">
        {faqs.map((faq, i) => (
          <div className="faq-item" key={i}>
            <button className="faq-question" onClick={() => toggle(i)}>
              <span className="faq-q-text">
                <span className="faq-q-icon">Q</span>
                {faq.q}
              </span>
              <ChevronDown
                size={18}
                className={`faq-chevron ${openIndex === i ? 'open' : ''}`}
              />
            </button>
            <div className={`faq-answer ${openIndex === i ? 'open' : ''}`}>
              <div className="faq-answer-inner">{faq.a}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Contact */}
      <div className="contact-box">
        <div className="contact-icon">
          <Phone size={22} strokeWidth={1.8} />
        </div>
        <div>
          <h3>Butuh Bantuan Lebih Lanjut?</h3>
          <p>
            Jika pertanyaan Anda tidak ada di FAQ ini, silakan hubungi tim LaporKota
            melalui kantor kelurahan setempat atau email resmi pemerintah daerah Anda.
          </p>
        </div>
      </div>

    </div>
  );
}

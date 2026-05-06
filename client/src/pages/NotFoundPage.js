import React from 'react';

export default function NotFoundPage() {

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f2942 0%, #1a4a6e 60%, #1e6091 100%)',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      padding: '24px',
      textAlign: 'center',
    }}>
      {/* 404 Number */}
      <div style={{
        fontSize: 'clamp(80px, 20vw, 160px)',
        fontWeight: 900,
        lineHeight: 1,
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(108,160,182,0.6))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '8px',
        letterSpacing: '-4px',
        userSelect: 'none',
      }}>
        404
      </div>

      {/* Icon */}
      <div style={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '24px',
        border: '1.5px solid rgba(255,255,255,0.2)',
      }}>
        <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="rgba(255,255,255,0.8)" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>

      {/* Text */}
      <h1 style={{ fontSize: 24, fontWeight: 700, color: 'white', margin: '0 0 10px' }}>
        Halaman Tidak Ditemukan
      </h1>
      <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.6)', margin: '0 0 36px', maxWidth: 360, lineHeight: 1.6 }}>
        Halaman yang kamu cari tidak ada atau sudah dipindahkan.
        Cek kembali URL yang kamu masukkan.
      </p>

    </div>
  );
}

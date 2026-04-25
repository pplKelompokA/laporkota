import { useState, useEffect } from "react";

export default function WaModal({ form, onClose }) {
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 9) {
      alert("Masukkan nomor WhatsApp yang valid.");
      return;
    }
    
    setIsSubmitting(true);

    try {
      const res = await fetch("http://localhost:5000/api/laporan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...form, phone }),
      });
      
      if (!res.ok) {
        throw new Error("Failed to submit");
      }
      
      const data = await res.json();
      
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {!success ? (
          <>
            <h3 className="title" style={{ fontSize: "1.5rem" }}>Kirim Laporan</h3>
            <p className="subtitle" style={{ marginBottom: "1.5rem" }}>
              Masukkan nomor WhatsApp Anda. Kami akan mengirimkan notifikasi mengenai status laporan ini.
            </p>

            <form onSubmit={handleSend}>
              <div className="form-group">
                <label className="form-label">Nomor WhatsApp</label>
                <div className="phone-input-wrapper">
                  <span className="phone-prefix">+62</span>
                  <input
                    type="tel"
                    className="phone-input"
                    placeholder="81234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={isSubmitting}>
                {isSubmitting ? (
                  "Mengirim..."
                ) : (
                  <>
                    Kirim Sekarang
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                  </>
                )}
              </button>
              
              <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
                Batal
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <div style={{ 
              width: "64px", 
              height: "64px", 
              background: "rgba(16, 185, 129, 0.2)", 
              borderRadius: "50%", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center",
              margin: "0 auto 1.5rem auto",
              color: "var(--success)"
            }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <h3 className="title" style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Laporan Terkirim!</h3>
            <p className="subtitle" style={{ marginBottom: "0" }}>
              Terima kasih atas laporan Anda. Kami akan mengabari statusnya melalui WhatsApp.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
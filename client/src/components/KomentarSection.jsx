import React, { useEffect, useState } from "react";
import axios from "axios";

const KomentarSection = ({ id_laporan }) => {
  const [komentarList, setKomentarList] = useState([]); // ✅ harus array
  const [isiKomentar, setIsiKomentar] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔥 Ambil komentar
  const fetchKomentar = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/komentar/${id_laporan}`
      );

      console.log("DATA KOMENTAR:", res.data);

      // 🔥 handle berbagai bentuk response
      if (Array.isArray(res.data)) {
        setKomentarList(res.data);
      } else if (Array.isArray(res.data.data)) {
        setKomentarList(res.data.data);
      } else {
        setKomentarList([]);
      }
    } catch (err) {
      console.error("Gagal fetch komentar:", err);
      setKomentarList([]);
    }
  };

  useEffect(() => {
    fetchKomentar();
  }, [id_laporan]);

  // 🔥 Kirim komentar (tanpa login)
  const handleSubmit = async () => {
    if (!isiKomentar.trim()) return;

    try {
      setLoading(true);

      await axios.post("http://localhost:5000/api/komentar", {
        id_laporan,
        isi_komentar: isiKomentar,
        nama: "Anonim",
      });

      setIsiKomentar("");
      fetchKomentar(); // refresh list
    } catch (err) {
      console.error("Gagal kirim komentar:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: "10px" }}>
      
      {/* INPUT */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
        <input
          type="text"
          placeholder="Tulis komentar..."
          value={isiKomentar}
          onChange={(e) => setIsiKomentar(e.target.value)}
          style={{
            flex: 1,
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: "8px 12px",
            borderRadius: "6px",
            background: "#2563eb",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Kirim
        </button>
      </div>

      {/* LIST KOMENTAR */}
      <div>
        {Array.isArray(komentarList) && komentarList.length > 0 ? (
          komentarList.map((item) => (
            <div
              key={item.id_komentar}
              style={{
                padding: "8px",
                borderBottom: "1px solid #eee",
                fontSize: "14px",
              }}
            >
              <strong>{item.nama || "Anonim"}</strong>
              <div>{item.isi_komentar}</div>
            </div>
          ))
        ) : (
          <p style={{ fontSize: "13px", color: "#888" }}>
            Belum ada komentar
          </p>
        )}
      </div>
    </div>
  );
};

export default KomentarSection;
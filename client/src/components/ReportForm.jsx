import { useState } from "react";
import WaModal from "./WAModal";

export default function ReportForm() {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    deskripsi: "",
    kategori: "",
  });

  return (
    <div>
      <h2>Buat Laporan</h2>

      <input
        placeholder="Deskripsi"
        onChange={(e) =>
          setForm({ ...form, deskripsi: e.target.value })
        }
      />

      <br />

      <input
        placeholder="Kategori"
        onChange={(e) =>
          setForm({ ...form, kategori: e.target.value })
        }
      />

      <br /><br />

      <button onClick={() => setShowModal(true)}>
        Buat Laporan
      </button>

      {showModal && (
        <WaModal form={form} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
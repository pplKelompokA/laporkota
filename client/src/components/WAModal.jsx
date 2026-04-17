import { useState } from "react";

export default function WaModal({ form, onClose }) {
  const [phone, setPhone] = useState("");

  const handleSend = async () => {
    const res = await fetch("http://localhost:5000/api/laporan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...form, phone }),
    });

    const data = await res.json();
    alert(data.message);
    onClose();
  };

  return (
    <div style={{ background: "#00000088", position: "fixed", inset: 0 }}>
      <div style={{ background: "white", padding: 20, margin: "100px auto", width: 300 }}>
        <h3>Nomor WhatsApp</h3>

        <div>
          +62
          <input
            placeholder="812xxxx"
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <br />

        <button onClick={handleSend}>Kirim</button>
        <button onClick={onClose}>Batal</button>
      </div>
    </div>
  );
}
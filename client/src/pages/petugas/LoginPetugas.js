import React, { useState } from "react";
import "./LoginPetugas.css";

export default function LoginPetugas({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.success) {
        // Simpan token dan user ke localStorage
        localStorage.setItem("token", data.data?.token || "");
        localStorage.setItem("user", JSON.stringify(data.data?.user || data.user));
        onLogin(data.data?.user || data.user);
      } else {
        setError(data.message || "Login gagal. Periksa email dan password.");
      }
    } catch (err) {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-petugas-wrapper">
      <div className="login-petugas-card">
        <div className="login-petugas-logo">
          <span>LaporKota</span>
        </div>
        <h2>Login Petugas</h2>
        <p>Masuk ke dashboard pengelolaan laporan</p>

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="email@petugas.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="login-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import "./LoginAdminPetugas.css";
import { Eye, EyeOff, LogIn, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginAdminPetugas({ onLogin }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        login(data.user, data.token); // Use AuthContext
        localStorage.setItem("petugas", JSON.stringify(data.user));
        if (onLogin) onLogin(data.user);
        
        if (data.user.role === 'ROLE-03') {
          navigate('/admin');
        } else if (data.user.role === 'ROLE-02') {
          navigate('/petugas');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Panel */}
      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo-icon">
            <ShieldCheck size={28} />
          </div>
          <span className="login-logo-text">LaporKota</span>
        </div>
        <div className="login-hero-text">
          <h1>Portal Petugas</h1>
          <p>Masuk untuk mengelola dan menindaklanjuti laporan warga secara efisien.</p>
        </div>
        <div className="login-deco-circles">
          <div className="deco-circle deco-1" />
          <div className="deco-circle deco-2" />
          <div className="deco-circle deco-3" />
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="login-right">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Masuk ke Akun</h2>
            <p>Gunakan kredensial petugas Anda</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="contoh@petugas.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="login-password-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error">
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <span className="login-spinner" />
              ) : (
                <>
                  <LogIn size={16} /> Masuk
                </>
              )}
            </button>
          </form>

          <div className="login-hint">
            <p>Akun demo:</p>
            <ul>
              <li>rafayel@petugas.com / petugas123</li>
              <li>budi@petugas.com / petugas456</li>
              <li>siti@petugas.com / petugas789</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from "react";
import PetugasDashboard from "./pages/petugas/PetugasDashboard";
import LoginAdminPetugas from "./pages/auth/LoginAdminPetugas";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("petugas");
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem("petugas");
    setUser(null);
  };

  if (!user) {
    return <LoginAdminPetugas onLogin={handleLogin} />;
  }

  return <PetugasDashboard user={user} onLogout={handleLogout} />;
}

export default App;
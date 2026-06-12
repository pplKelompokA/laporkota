const jwt = require("jsonwebtoken");
// Dummy Middleware untuk Bypass Login sementara
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token tidak ada" });

  try {
    const decoded = jwt.verify(token, "secret"); // sesuaikan
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Token tidak valid" });
  }
  // Kita pura-pura menganggap user yang sedang login adalah admin (agar lonceng notif jalan)
  req.user = { 
    id_user: 'USR-001', 
    role: 'admin' 
  };
  next();
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Langsung loloskan saja tanpa cek role untuk tahap testing ini
    next();
  };
};

module.exports = { verifyToken, authorizeRoles };
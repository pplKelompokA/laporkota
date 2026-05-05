// Dummy Middleware untuk Bypass Login sementara
const verifyToken = (req, res, next) => {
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
require('dotenv').config();
const express = require("express");
const http = require('http');
const { Server } = require('socket.io');
const path = require("path");
const cors = require("cors");
const jwt = require('jsonwebtoken');

const app = express();
const server = http.createServer(app); // Menggunakan http server agar Socket.io bisa menempel

// ── Import routes ──────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const laporanRoutes = require("./routes/laporan");
const notificationRoutes = require('./routes/notifikasi');
const userRoutes = require('./routes/userRoutes'); 
const loginLogRoutes = require('./routes/loginLogRoutes');

// ── Middleware ─────────────────────────────────────────────
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files for Uploads
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Inisialisasi DB & tabel
require("./config/db");

// ── Socket.io setup (Diselamatkan dari lokal) ─────────────────
const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
});

const userSocketMap = {};

// Middleware Socket.io untuk Auth
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  
  if (!token) return next(new Error('Authentication error: token diperlukan'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = decoded; // simpan data user ke socket
    next();
  } catch (err) {
    next(new Error('Authentication error: token tidak valid'));
  }
});

io.on('connection', (socket) => {
  if (!socket.user) {
    console.log("Socket ditolak karena user tidak terautentikasi");
    socket.disconnect();
    return;
  }

  const { id_user, role } = socket.user;
  userSocketMap[id_user] = socket.id;

  if (role === 'admin' || role === 'petugas') {
    socket.join(role);
    socket.join(`user_${id_user}`);
    console.log(`Staff ${id_user} (${role}) terhubung ke socket.`);
  }

  socket.join(`user_${id_user}`);

  socket.on('disconnect', () => {
    delete userSocketMap[id_user];
    console.log(`User ${id_user} disconnect dari socket.`);
  });
});

// Export agar bisa dipakai di controller laporan/notifikasi
module.exports.io = io;
module.exports.userSocketMap = userSocketMap;

<<<<<<< HEAD
// ── Routes ─────────────────────────────────────────────────
const laporanRoutes = require("./routes/laporan");
const notificationRoutes = require('./routes/notifikasi');
const komentarRoutes = require("./routes/komentar");

=======
// ── Routes Integration (Gabungan Lokal + Main) ───────────────
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes); // Rute manajemen user milikmu
app.use('/api/login-logs', loginLogRoutes);
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
app.use("/api/laporan", laporanRoutes);
app.use("/api/reports", laporanRoutes); // Duplikasi fallback dari branch main
app.use('/api/notifications', notificationRoutes);
app.use("/api/komentar", komentarRoutes);

// Rute tambahan bawaan dari branch main tim
app.use("/api/kategori", require("./routes/kategori"));
app.use("/api/petugas",  require("./routes/petugas"));
app.use("/api/assign", require("./routes/assignRoutes"));
app.use("/api/laporan-admin", require("./routes/laporan-admin"));
app.use("/api/statistik", require("./routes/statistikRoutes"));
app.use("/api/export", require("./routes/exportRoutes"));

// Fallback paths to support both paths
app.use("/laporan", laporanRoutes);
app.use("/kategori", require("./routes/kategori"));
app.use("/petugas", require("./routes/petugas"));
app.use("/statistik", require("./routes/statistikRoutes"));

// ── Serve Static Files & Fallback ke React build ───────────
app.use(express.static(path.join(__dirname, "client/build")));

app.get(/^.*$/, (req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"), (err) => {
        if (err) {
            // Memberikan respon kustom yang aman jika folder build belum siap
            res.status(200).send("Server Backend jalan. Jika sedang development, pastikan membuka port 3000 bukan port 5000.");
        }
    });
});

const PORT = process.env.PORT || 5000;

// CRISITCAL: Pastikan menggunakan server.listen, BUKAN app.listen agar Socket.io aktif!
server.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});

const express = require("express");
const http = require('http');
const { Server } = require('socket.io');
const path = require("path");
const cors = require("cors");
const jwt = require('jsonwebtoken'); // ← TAMBAHKAN INI (WAJIB)
require("dotenv").config();

const app = express();
const server = http.createServer(app);

// ── Middleware ─────────────────────────────────────────────
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


// ── Socket.io setup ───────────────────────────────────────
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
  socket.user = { 
    id_user: 'USR-001', 
    role: 'admin' 
  };
  next();
  // TIPS: Kalau kamu belum buat sistem Login, sementara bagian ini bisa di-comment 
  // agar socket bisa konek tanpa token.
  // if (!token) return next(new Error('Authentication error: token diperlukan'));

  // try {
  //   const decoded = jwt.verify(token, process.env.JWT_SECRET);
  //   socket.user = decoded;
  //   next();
  // } catch (err) {
  //   next(new Error('Authentication error: token tidak valid'));
  // }
});

io.on('connection', (socket) => {
  const { id_user, role } = socket.user;
  userSocketMap[id_user] = socket.id;

  if (role === 'admin' || role === 'petugas') {
    socket.join(role);
    socket.join(`user_${id_user}`);
    console.log(`Staff ${id_user} (${role}) terhubung ke socket.`);
  }

  socket.on('disconnect', () => {
    delete userSocketMap[id_user];
  });
});

// Export agar bisa dipakai di controller
module.exports.io = io;
module.exports.userSocketMap = userSocketMap;

// ── Routes ─────────────────────────────────────────────────
const laporanRoutes = require("./routes/laporan");
const notificationRoutes = require('./routes/notifikasi');
const komentarRoutes = require("./routes/komentar");

app.use("/api/laporan", laporanRoutes);
app.use('/api/notifications', notificationRoutes);
app.use("/api/komentar", komentarRoutes);

// ── Serve Static Files ─────────────────────────────────────
app.use(express.static(path.join(__dirname, "client/build")));

app.use((req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"), (err) => {
        if (err) {
            res.status(500).send("Server Backend jalan, tapi folder build React belum ada. Jika sedang development, pastikan membuka port 3000 (Vite/React Server) bukan port 5000.");
        }
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});

/*
 * ─────────────────────────────────────────────────────────────
 * CARA PAKAI io DI laporanController (untuk emit notifikasi):
 *
 * const { io, userSocketMap } = require('../server');
 * const Notification = require('../models/Notification');
 *
 * // Setelah laporan berhasil disimpan:
 * const created = await Notification.createForRoles(
 *   'Laporan Baru Masuk',
 *   `Laporan "${judul_laporan}" telah disubmit dan menunggu verifikasi.`,
 *   'laporan_baru',
 *   id_laporan
 * );
 *
 * // Emit realtime ke setiap penerima yang sedang online
 * for (const notif of created) {
 *   io.to(`user_${notif.id_user}`).emit('new_notification', {
 *     id_notifikasi: notif.id_notifikasi,
 *     judul: 'Laporan Baru Masuk',
 *     pesan: `Laporan "${judul_laporan}" menunggu verifikasi.`,
 *     jenis: 'laporan_baru',
 *   });
 * }
 * ─────────────────────────────────────────────────────────────
 */
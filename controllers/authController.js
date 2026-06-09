const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { nama_lengkap, nomor_whatsapp, password, confirmPassword } = req.body;

        // Validasi
        if (!nama_lengkap || !nomor_whatsapp || !password || !confirmPassword) {
            return res.status(400).json({ message: "Semua field wajib diisi." });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ message: "Konfirmasi password tidak cocok." });
        }

        // Cek duplikat
        const existingUser = await User.findByWhatsApp(nomor_whatsapp);
        if (existingUser) {
            return res.status(400).json({ message: "Nomor WhatsApp sudah terdaftar." });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Simpan
        await User.create({
            nama_lengkap,
            nomor_whatsapp,
            password: hashedPassword
        });

        res.status(201).json({ success: true, message: "Registrasi berhasil! Silakan login." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { nomor_whatsapp, password } = req.body;

        if (!nomor_whatsapp || !password) {
            return res.status(400).json({ message: "Nomor WhatsApp dan password wajib diisi." });
        }

        const user = await User.findByWhatsApp(nomor_whatsapp);
        if (!user) {
            return res.status(400).json({ message: "Nomor WhatsApp tidak terdaftar." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Password salah." });
        }

        // Buat token
        const token = jwt.sign(
            { id: user.id, nama: user.nama_lengkap, role: user.role },
            process.env.JWT_SECRET || "secret",
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                nama: user.nama_lengkap,
                nomor_whatsapp: user.nomor_whatsapp,
                role: user.role
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    register,
    login,
    getMe
};

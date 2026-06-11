const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { 
            nama_lengkap, 
            nomor_whatsapp, 
            password, 
            confirmPassword,
            nama,
            nomorWhatsApp,
            konfirmasiPassword
        } = req.body;

        const final_nama = nama_lengkap || nama;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;
        const final_confirm = confirmPassword || konfirmasiPassword;

        if (!final_nama || !final_whatsapp || !password || !final_confirm) {
            return res.status(400).json({ message: "Semua field wajib diisi." });
        }

        if (password !== final_confirm) {
            return res.status(400).json({ message: "Konfirmasi password tidak cocok." });
        }

        const existingUser = await User.findByWhatsApp(final_whatsapp);
        if (existingUser) {
            return res.status(400).json({ message: "Nomor WhatsApp sudah terdaftar." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            nama: final_nama,
            no_hp: final_whatsapp,
            password: hashedPassword
        });

        res.status(201).json({ success: true, message: "Registrasi berhasil! Silakan login." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { nomor_whatsapp, nomorWhatsApp, email, password } = req.body;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;

        if (!final_whatsapp && !email) {
            return res.status(400).json({ message: "Email atau Nomor WhatsApp wajib diisi." });
        }
        if (!password) {
            return res.status(400).json({ message: "Password wajib diisi." });
        }

        let user = null;
        if (email) {
            user = await User.findByEmail(email);
        } else {
            user = await User.findByWhatsApp(final_whatsapp);
        }

        if (!user) {
            return res.status(400).json({ message: "Akun tidak terdaftar." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Password salah." });
        }

        const token = jwt.sign(
            { id: user.id_user, nama: user.nama, role: user.id_role },
            process.env.JWT_SECRET || "secret",
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id_user,
                nama: user.nama,
                nomor_whatsapp: user.no_hp,
                role: user.id_role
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

const logout = async (req, res) => {
    try {
        res.json({ success: true, message: "Logout berhasil." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    register,
    login,
    getMe,
    logout
};

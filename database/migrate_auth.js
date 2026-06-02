const db = require('./database');
const bcrypt = require('bcryptjs');

async function migrate() {
    try {
        console.log("Mulai migrasi password...");
        const [users] = await db.query("SELECT id_user, email, password FROM users WHERE email LIKE '%petugas%'");
        for (const user of users) {
            if (user.password && user.password.length < 50) {
                const hashed = await bcrypt.hash(user.password, 10);
                await db.query("UPDATE users SET password = ? WHERE id_user = ?", [hashed, user.id_user]);
                console.log(`Password petugas ${user.email} berhasil di-hash.`);
            } else {
                console.log(`Password petugas ${user.email} sepertinya sudah di-hash.`);
            }
        }
        
        console.log("Mengecek akun admin...");
        const [admins] = await db.query("SELECT * FROM users WHERE id_role = 'ROLE-03'");
        if (admins.length === 0) {
            const adminPass = await bcrypt.hash('admin123', 10);
            const id_user = 'USR-ADM-' + Date.now();
            await db.query(
                "INSERT INTO users (id_user, id_role, nama, email, no_hp, password, status_akun) VALUES (?, ?, ?, ?, ?, ?, 'aktif')",
                [id_user, 'ROLE-03', 'Administrator Utama', 'admin@laporkota.com', '081111111111', adminPass]
            );
            console.log("Akun admin berhasil dibuat (admin@laporkota.com / admin123).");
        } else {
            console.log("Akun admin sudah ada.");
        }
        
        console.log("Migrasi selesai!");
    } catch (err) {
        console.error("Gagal melakukan migrasi:", err);
    } finally {
        process.exit();
    }
}

migrate();

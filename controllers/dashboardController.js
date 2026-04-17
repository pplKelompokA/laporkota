const db = require("../database");

exports.getDashboardStats = async (req, res) => {
  try {
    const [users] = await db.query("SELECT COUNT(*) as total FROM users");
    const [reports] = await db.query("SELECT COUNT(*) as total FROM laporan");

    res.json({
      users: users[0].total,
      reports: reports[0].total
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "error" });
  }
};
const express = require('express');
const router = express.Router();

const { getLogs, getStats } = require('../controllers/loginLogController');
const { verifyToken, authorizeRoles } = require('../middleware/auth');

const adminOnly = [verifyToken, authorizeRoles('admin')];
router.get('/stats', ...adminOnly, getStats);
router.get('/', ...adminOnly, getLogs);

module.exports = router;
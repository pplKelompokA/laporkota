/**
 * Socket.io Helper untuk Real-time Dashboard Updates
 *
 * File ini berisi helper functions untuk emit Socket.io events
 * ketika ada perubahan data yang relevan dengan dashboard
 */

/**
 * Emit dashboard update ketika laporan baru ditambahkan
 * @param {Object} io - Socket.io instance
 * @param {Object} reportData - Data laporan baru
 */
const emitNewReport = (io, reportData) => {
    io.to('dashboard').emit('dashboard:update', {
        type: 'new_report',
        data: reportData,
        timestamp: new Date()
    });

    console.log('📤 Emitted: new_report');
};

/**
 * Emit dashboard update ketika status laporan berubah
 * @param {Object} io - Socket.io instance
 * @param {String} reportId - ID laporan
 * @param {String} newStatus - Status baru
 * @param {Object} reportData - Data laporan
 */
const emitStatusChange = (io, reportId, newStatus, reportData) => {
    io.to('dashboard').emit('dashboard:update', {
        type: 'status_change',
        reportId: reportId,
        newStatus: newStatus,
        data: reportData,
        timestamp: new Date()
    });

    io.to(`report:${reportId}`).emit('report:update', {
        type: 'status_change',
        newStatus: newStatus,
        data: reportData,
        timestamp: new Date()
    });

    console.log(`📤 Emitted: status_change for report ${reportId} to ${newStatus}`);
};

/**
 * Emit dashboard update ketika komentar baru ditambahkan
 * @param {Object} io - Socket.io instance
 * @param {String} reportId - ID laporan
 * @param {Object} commentData - Data komentar
 */
const emitNewComment = (io, reportId, commentData) => {
    io.to('dashboard').emit('dashboard:update', {
        type: 'new_comment',
        reportId: reportId,
        data: commentData,
        timestamp: new Date()
    });

    io.to(`report:${reportId}`).emit('report:update', {
        type: 'new_comment',
        data: commentData,
        timestamp: new Date()
    });

    console.log(`📤 Emitted: new_comment for report ${reportId}`);
};

/**
 * Emit dashboard update ketika dukungan/vote ditambahkan
 * @param {Object} io - Socket.io instance
 * @param {String} reportId - ID laporan
 * @param {Number} newVoteCount - Jumlah vote terbaru
 */
const emitVoteUpdate = (io, reportId, newVoteCount) => {
    io.to('dashboard').emit('dashboard:update', {
        type: 'vote_update',
        reportId: reportId,
        voteCount: newVoteCount,
        timestamp: new Date()
    });

    io.to(`report:${reportId}`).emit('report:update', {
        type: 'vote_update',
        voteCount: newVoteCount,
        timestamp: new Date()
    });

    console.log(`📤 Emitted: vote_update for report ${reportId} - ${newVoteCount} votes`);
};

/**
 * Emit dashboard refresh signal
 * @param {Object} io - Socket.io instance
 */
const emitDashboardRefresh = (io) => {
    io.to('dashboard').emit('dashboard:refresh', {
        message: 'Dashboard data should be refreshed',
        timestamp: new Date()
    });

    console.log('📤 Emitted: dashboard:refresh');
};

/**
 * Broadcast alert ke semua admin
 * @param {Object} io - Socket.io instance
 * @param {Object} alertData - Data alert
 */
const broadcastAlert = (io, alertData) => {
    io.emit('alert:broadcast', {
        ...alertData,
        timestamp: new Date()
    });

    console.log('📤 Broadcasted: alert:', alertData.message);
};

module.exports = {
    emitNewReport,
    emitStatusChange,
    emitNewComment,
    emitVoteUpdate,
    emitDashboardRefresh,
    broadcastAlert
};

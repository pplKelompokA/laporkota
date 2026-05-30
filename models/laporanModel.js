// Assign petugas ke laporan
const assignPetugas = (idLaporan, idPetugas, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = ?, status = 'Diproses' WHERE id = ?",
        [idPetugas, idLaporan],
        callback
    );
};

// Unassign petugas dari laporan
const unassignPetugas = (idLaporan, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = NULL WHERE id = ?",
        [idLaporan],
        callback
    );
};
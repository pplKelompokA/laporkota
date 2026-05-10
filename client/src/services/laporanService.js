export const getAllLaporan = async () => {
  const response = await fetch("/api/laporan");
  return response.json();
};

export const ambilTugas = async (idLaporan, idUser) => {
  const response = await fetch(`/api/laporan/${idLaporan}/ambil`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id_user: idUser,
    }),
  });

  return response.json();
};
/**
 * Menghitung jarak antara dua koordinat menggunakan rumus Haversine.
 * @param {number} lat1 - Latitude titik pertama (derajat)
 * @param {number} lon1 - Longitude titik pertama (derajat)
 * @param {number} lat2 - Latitude titik kedua (derajat)
 * @param {number} lon2 - Longitude titik kedua (derajat)
 * @returns {number} Jarak dalam kilometer (dibulatkan 1 desimal)
 */
export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // radius bumi dalam km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // 1 desimal
};

/**
 * Format jarak ke string yang human-readable.
 * @param {number} km
 * @returns {string}
 */
export const formatDistance = (km) => {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
};

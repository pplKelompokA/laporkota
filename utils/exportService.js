// src/utils/exportService.js
// Utilitas frontend untuk memanggil endpoint export dan memicu unduhan file.

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

/**
 * Mengubah objek filter menjadi query string.
 * Nilai null/undefined/string kosong dilewati.
 * @param {Object} filters
 * @returns {string} e.g. "?dateFrom=2024-01-01&status=selesai"
 */
function filtersToQueryString(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "" && value !== "semua") {
      params.append(key, value);
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Mengunduh file dari URL sebagai attachment.
 * Menggunakan Blob agar berfungsi di semua browser modern.
 * @param {string} url
 * @param {string} filename - Nama file default jika header Content-Disposition tidak tersedia
 */
async function downloadFile(url, filename) {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      // Sertakan token autentikasi jika diperlukan:
      // Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP ${response.status}: Gagal mengunduh file`);
  }

  // Ambil nama file dari header Content-Disposition jika ada
  const disposition = response.headers.get("Content-Disposition");
  let resolvedFilename = filename;
  if (disposition) {
    const match = disposition.match(/filename="?([^";\n]+)"?/i);
    if (match) resolvedFilename = match[1];
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);

  // Trigger unduhan
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = resolvedFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(objectUrl);
}

/**
 * Export data statistik sebagai file Excel (.xlsx).
 * @param {Object} filters - Filter aktif dari dashboard
 */
export async function exportExcel(filters = {}) {
  const qs = filtersToQueryString(filters);
  const url = `${BASE_URL}/api/export/excel${qs}`;
  const timestamp = new Date().toISOString().slice(0, 10);
  await downloadFile(url, `laporkota-statistik-${timestamp}.xlsx`);
}

/**
 * Export data statistik sebagai file PDF (.pdf).
 * @param {Object} filters - Filter aktif dari dashboard
 */
export async function exportPDF(filters = {}) {
  const qs = filtersToQueryString(filters);
  const url = `${BASE_URL}/api/export/pdf${qs}`;
  const timestamp = new Date().toISOString().slice(0, 10);
  await downloadFile(url, `laporkota-statistik-${timestamp}.pdf`);
}

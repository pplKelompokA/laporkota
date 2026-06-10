// client/src/services/loginLogService.js
// API calls untuk log aktivitas login

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const authHeader = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

/**
 * Ambil daftar log login dengan filter & pagination
 * @param {{
 *   status?:    'berhasil'|'gagal',
 *   email?:     string,
 *   date_from?: string,  'YYYY-MM-DD'
 *   date_to?:   string,  'YYYY-MM-DD'
 *   page?:      number,
 *   limit?:     number,
 * }} params
 */
export const getLoginLogs = async (params = {}) => {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  ).toString();

  const res  = await fetch(`${API_URL}/api/login-logs${query ? `?${query}` : ''}`, {
    headers: authHeader(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal mengambil log.');
  return json; // { data, total, page, totalPages, limit }
};

/**
 * Ambil statistik ringkasan login
 */
export const getLoginLogStats = async () => {
  const res  = await fetch(`${API_URL}/api/login-logs/stats`, {
    headers: authHeader(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal mengambil statistik.');
  return json.data;
};
// client/src/services/userService.js
// API calls untuk manajemen user (admin & petugas)

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const authHeader = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

/**
 * Tambah user baru (admin atau petugas)
 * @param {{ nama, email, password, role, no_hp?, alamat? }} data
 */
export const createUser = async (data) => {
  const res  = await fetch(`${API_URL}/api/users`, {
    method:  'POST',
    headers: authHeader(),
    body:    JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal membuat akun.');
  return json.data;
};

/**
 * Ambil semua user
 * @param {{ role?: string, status?: string }} filters
 */
export const getAllUsers = async (filters = {}) => {
  const params = new URLSearchParams(
    Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
  ).toString();
  const res  = await fetch(`${API_URL}/api/users${params ? `?${params}` : ''}`, {
    headers: authHeader(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal mengambil data user.');
  return json; // { success, total, data }
};

/**
 * Update status akun (aktif / nonaktif)
 * @param {string} id_user
 * @param {'aktif'|'nonaktif'} status_akun
 */
export const updateUserStatus = async (id_user, status_akun) => {
  const res  = await fetch(`${API_URL}/api/users/${id_user}/status`, {
    method:  'PATCH',
    headers: authHeader(),
    body:    JSON.stringify({ status_akun }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal mengubah status akun.');
  return json;
};

/**
 * Hapus user permanen
 * @param {string} id_user
 */
export const deleteUser = async (id_user) => {
  const res  = await fetch(`${API_URL}/api/users/${id_user}`, {
    method:  'DELETE',
    headers: authHeader(),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Gagal menghapus akun.');
  return json;
};
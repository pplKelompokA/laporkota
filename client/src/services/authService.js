// client/src/services/authService.js
// Semua API call yang berhubungan dengan autentikasi

const API_URL = process.env.REACT_APP_API_URL || '';

/**
 * Login admin / petugas
 * @param {string} email
 * @param {string} password
 * @returns {{ token: string, user: object }}
 */
export const loginUser = async (identifier, password, type = 'admin') => {
  const payload = type === 'warga' 
    ? { nomor_whatsapp: identifier, password } 
    : { email: identifier, password };

  const res = await fetch(`${API_URL}/api/auth/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok) {
    // Lempar pesan error dari backend langsung
    throw new Error(data.message || 'Login gagal. Coba lagi.');
  }

  return data.data; // { token, user }
};

/**
 * Logout — invalidasi token di server
 */
export const logoutUser = async () => {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method:  'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch (error) {
    console.error('Failed to logout from server, but clearing local session:', error);
  }

  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

/**
 * Ambil data user yang sedang login (validasi token masih aktif)
 * @returns {object} user
 */
export const getMe = async () => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Tidak ada token.');

  const res  = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();

  if (!res.ok) throw new Error(data.message);
  return data.data;
};
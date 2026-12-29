const getApiBase = () => {
  if (import.meta.env.VITE_API_BASE) return import.meta.env.VITE_API_BASE;
  if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost') {
    return `http://${window.location.hostname}:3001/api`;
  }
  return 'http://localhost:3001/api';
};

const API_BASE = getApiBase();

/**
 * Helper to resolve static asset paths (e.g. /uploads/tanam/...) to full reachable URLs
 */
export function getAssetUrl(pathOrUrl) {
  if (!pathOrUrl) return '';
  if (
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://') ||
    pathOrUrl.startsWith('data:') ||
    pathOrUrl.startsWith('blob:') ||
    // Foto bawaan situs ada di frontend/public/foto, bukan di backend.
    pathOrUrl.startsWith('/foto/')
  ) {
    return pathOrUrl;
  }
  const defaultBackend = (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost')
    ? `http://${window.location.hostname}:3001`
    : 'http://localhost:3001';
  const backendBase = (import.meta.env.VITE_API_BASE || `${defaultBackend}/api`).replace(/\/api\/?$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${backendBase}${cleanPath}`;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);

  let data;
  try {
    data = await response.json();
  } catch (err) {
    data = null;
  }

  if (!response.ok) {
    const errorMsg = data && data.error ? data.error : `Request gagal (${response.status})`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function getWilayah() {
  return request('/wilayah');
}

export function getTanam() {
  return request('/tanam');
}

export function getStats() {
  return request('/stats');
}


// ── Admin Authentication ───────────────────────────────────
export function adminLogin(username, password) {
  return request('/admin/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });
}

export function getAdminProfile(token) {
  return request('/admin/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function downloadDatabaseBackup(token) {
  const res = await fetch(`${API_BASE}/admin/backup/download`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Gagal mengunduh backup database');
  }
  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  let filename = 'backup_festival_pohon.sql';
  const match = disposition.match(/filename="?([^"]+)"?/);
  if (match && match[1]) filename = match[1];

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export function triggerDatabaseBackup(token) {
  return request('/admin/backup', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// ==========================================
// Admin Team Accounts & Curation
// ==========================================
const adminJson = (token, method, body) => ({
  method,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export function getAdminTeams(token) {
  return request('/admin/teams', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

/** Daftarkan satu kelompok peserta; respons memuat `credentials` (sandi hanya tampil sekali). */
export function createAdminTeam(token, team) {
  return request('/admin/teams', adminJson(token, 'POST', team));
}

/** Daftarkan banyak kelompok sekaligus (semua atau tidak sama sekali). */
export function createAdminTeamsBulk(token, teams) {
  return request('/admin/teams/bulk', adminJson(token, 'POST', { teams }));
}

/** Buat ulang tiga akun fasilitator (Guo1, Guo2, BatuBusuak) dengan sandi bawaan. */
export function generateAdminFasilitator(token) {
  return request('/admin/teams/fasilitator/generate', adminJson(token, 'POST', {}));
}

export function updateAdminTeam(token, id, changes) {
  return request(`/admin/teams/${id}`, adminJson(token, 'PUT', changes));
}

export function resetAdminTeamPassword(token, id, password = '') {
  return request(`/admin/teams/${id}/reset-password`, adminJson(token, 'POST', password ? { password } : {}));
}

export function deleteAdminTeam(token, id) {
  return request(`/admin/teams/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function timLogin(username, password) {
  return request('/tim/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });
}

// Sinyal lemah bisa membuat permintaan menggantung tanpa pernah gagal; hentikan setelah batas ini.
const BATAS_MUAT_MS = 30000;
const BATAS_UNGGAH_MS = 120000;

const batasWaktu = (ms) => {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
};

/** Gagal karena jaringan (tidak ada jawaban server), bukan karena ditolak server. */
export const isNetworkError = (err) => !err?.status;

export function getTimProfile(timToken) {
  return request('/tim/me', {
    signal: batasWaktu(BATAS_MUAT_MS),
    headers: {
      Authorization: `Bearer ${timToken}`,
    },
  });
}

export function getTimPlantingPoints(timToken) {
  return request('/tim/titik-tanam', {
    signal: batasWaktu(BATAS_MUAT_MS),
    headers: {
      Authorization: `Bearer ${timToken}`,
    },
  });
}

async function uploadTimPlantingPoint(timToken, path, method, formData, fallbackError) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    signal: batasWaktu(BATAS_UNGGAH_MS),
    headers: {
      Authorization: `Bearer ${timToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.error || fallbackError);
    error.status = response.status;
    error.retryAfter = Number(response.headers.get('Retry-After')) || 0;
    throw error;
  }
  // Jawaban yang terpotong dianggap gagal jaringan, bukan berhasil.
  return response.json();
}

export function submitTimPlantingPoint(timToken, formData) {
  return uploadTimPlantingPoint(
    timToken,
    '/tim/titik-tanam',
    'POST',
    formData,
    'Gagal mengirim titik penanaman'
  );
}

export function updateTimPlantingPoint(timToken, id, formData) {
  return uploadTimPlantingPoint(
    timToken,
    `/tim/titik-tanam/${id}`,
    'PUT',
    formData,
    'Gagal memperbarui titik penanaman'
  );
}

export function deleteTimPlantingPoint(timToken, id) {
  return request(`/tim/titik-tanam/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${timToken}`,
    },
  });
}

// ==========================================
// Berita & Konten Publik & Admin
// ==========================================
export function getNews(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.search) searchParams.append('search', params.search);
  if (params.kategori && params.kategori !== 'Semua') searchParams.append('kategori', params.kategori);
  if (params.page) searchParams.append('page', params.page);
  if (params.limit) searchParams.append('limit', params.limit);
  const query = searchParams.toString();
  return request(`/berita${query ? `?${query}` : ''}`);
}

export function getNewsCategories() {
  return request('/berita/kategori');
}

export function getNewsHeadline() {
  return request('/berita/headline');
}

export function getNewsDetail(slugOrId) {
  return request(`/berita/${slugOrId}`);
}

// Komentar pembaca, hanya untuk berita tulisan sendiri.
export function getNewsComments(slugOrId) {
  return request(`/berita/${encodeURIComponent(slugOrId)}/komentar`);
}

export function postNewsComment(slugOrId, { nama, isi, situs = '' }) {
  return request(`/berita/${encodeURIComponent(slugOrId)}/komentar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nama, isi, situs }),
  });
}

// Isi otomatis kartu berita dari link media lain (judul, ringkasan, foto, nama media, tanggal).
export function previewAdminNewsLink(token, url) {
  return request('/berita/admin/pratinjau-tautan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ url }),
  });
}

export function getAdminNewsComments(token, id) {
  return request(`/berita/admin/${id}/komentar`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function deleteAdminNewsComment(token, komentarId) {
  return request(`/berita/admin/komentar/${komentarId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

// Admin News Endpoints
export function getAdminNews(token, params = {}) {
  const searchParams = new URLSearchParams();
  if (params.status && params.status !== 'all') searchParams.append('status', params.status);
  if (params.kategori && params.kategori !== 'Semua') searchParams.append('kategori', params.kategori);
  if (params.search) searchParams.append('search', params.search);
  const query = searchParams.toString();
  return request(`/berita/admin/list${query ? `?${query}` : ''}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function createAdminNews(token, articleData) {
  return request('/berita/admin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(articleData),
  });
}

export function updateAdminNews(token, id, articleData) {
  return request(`/berita/admin/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(articleData),
  });
}

export function updateAdminNewsStatus(token, id, status) {
  return request(`/berita/admin/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
}

export function toggleAdminNewsFeature(token, id, is_featured) {
  return request(`/berita/admin/${id}/feature`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ is_featured: is_featured ? 1 : 0 }),
  });
}

export function deleteAdminNews(token, id, force = false) {
  return request(`/berita/admin/${id}?force=${force ? 'true' : 'false'}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function uploadAdminNewsImage(token, formData) {
  const response = await fetch(`${API_BASE}/berita/admin/upload-image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Gagal mengunggah gambar berita');
  }
  return data;
}

export function createAdminNewsCategory(token, categoryData) {
  return request('/berita/admin/kategori', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  });
}

export function updateAdminNewsCategory(token, id, categoryData) {
  return request(`/berita/admin/kategori/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  });
}

export function deleteAdminNewsCategory(token, id) {
  return request(`/berita/admin/kategori/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}


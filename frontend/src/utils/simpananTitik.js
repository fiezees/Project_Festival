/**
 * Penyimpanan titik tanam di ponsel (IndexedDB), dipakai Portal Tim saat tidak ada sinyal.
 *
 *  titik   : titik yang belum sampai ke server, lengkap dengan fotonya
 *  cuplikan: data tim terakhir dari server, supaya riwayat tetap terlihat tanpa sinyal
 *
 * Foto disimpan sebagai ArrayBuffer karena Safari lama tidak andal menyimpan Blob.
 */
const NAMA_DB = 'fth-portal-tim';
const VERSI_DB = 1;

let dbPromise = null;

function bukaDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Browser ini tidak mendukung penyimpanan di ponsel.'));
      return;
    }
    const permintaan = indexedDB.open(NAMA_DB, VERSI_DB);
    permintaan.onupgradeneeded = () => {
      const db = permintaan.result;
      if (!db.objectStoreNames.contains('titik')) db.createObjectStore('titik', { keyPath: 'uuid' });
      if (!db.objectStoreNames.contains('cuplikan')) db.createObjectStore('cuplikan', { keyPath: 'timId' });
    };
    permintaan.onsuccess = () => {
      const db = permintaan.result;
      db.onversionchange = () => { db.close(); dbPromise = null; };
      db.onclose = () => { dbPromise = null; };
      resolve(db);
    };
    permintaan.onerror = () => reject(permintaan.error);
    permintaan.onblocked = () => reject(new Error('Penyimpanan sedang dipakai tab lain.'));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

/** Jalankan satu transaksi. Selesai hanya setelah data benar-benar tertulis. */
async function transaksi(toko, mode, kerja) {
  const db = await bukaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(toko, mode);
    const permintaan = kerja(tx.objectStore(toko));
    tx.oncomplete = () => resolve(permintaan?.result);
    tx.onerror = () => reject(tx.error || permintaan?.error);
    tx.onabort = () => reject(tx.error || new Error('Penyimpanan dibatalkan browser.'));
  });
}

export const semuaTitik = () => transaksi('titik', 'readonly', (s) => s.getAll());
export const ambilTitik = (uuid) => transaksi('titik', 'readonly', (s) => s.get(uuid));
export const simpanTitik = (titik) => transaksi('titik', 'readwrite', (s) => s.put(titik));
export const hapusTitik = (uuid) => transaksi('titik', 'readwrite', (s) => s.delete(uuid));

export const simpanCuplikan = (timId, data) =>
  transaksi('cuplikan', 'readwrite', (s) => s.put({ timId, ...data, disimpanPada: new Date().toISOString() }));
export const ambilCuplikan = (timId) => transaksi('cuplikan', 'readonly', (s) => s.get(timId));

export function buatUuid() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

export async function fotoKeSimpanan(file) {
  if (!file) return null;
  return { buffer: await file.arrayBuffer(), type: file.type || 'image/jpeg', name: file.name || 'foto.jpg' };
}

export const simpananKeFile = (foto) => (foto ? new File([foto.buffer], foto.name, { type: foto.type }) : null);

/** Minta browser tidak menghapus data ini saat ruang ponsel menipis. */
export function mintaPenyimpananTetap() {
  try {
    navigator.storage?.persist?.().catch(() => {});
  } catch {
    // Tidak didukung browser ini.
  }
}

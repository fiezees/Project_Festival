import { useCallback, useEffect, useRef, useState } from 'react';
import { submitTimPlantingPoint, updateTimPlantingPoint, isNetworkError } from '../../services/api';
import { semuaTitik, ambilTitik, simpanTitik, hapusTitik, simpananKeFile } from '../../utils/simpananTitik';

const JEDA_COBA_LAGI_MS = 30000;
// Isian atau fotonya yang salah; mengirim ulang tanpa diperbaiki tidak akan berhasil.
// 409: ID pohon sudah dipakai titik lain.
const DITOLAK = new Set([400, 409, 413, 415, 422]);

/** Catatan yang tersimpan → FormData untuk server. */
export function keFormData(titik, { untukUbah = false } = {}) {
  const form = new FormData();
  for (const [kunci, nilai] of Object.entries(titik.data)) form.append(kunci, nilai);
  form.append('client_uuid', titik.uuid);
  form.append('dicatat_pada', titik.dicatatPada);
  if (titik.akurasi != null) form.append('akurasi_gps', titik.akurasi);
  for (const [kolom, foto] of [['foto_before', titik.fotoBefore], ['foto_after', titik.fotoAfter]]) {
    if (foto) form.append(kolom, simpananKeFile(foto));
    else if (untukUbah) form.append(`clear_${kolom}`, 'true');
  }
  return form;
}

/** Hanya satu tab yang boleh mengirim dalam satu waktu. */
async function denganKunci(kerja) {
  if (!navigator.locks) return kerja();
  return navigator.locks.request('fth-kirim-titik', { ifAvailable: true }, (kunci) => (kunci ? kerja() : undefined));
}

/**
 * Antrean titik yang dicatat di ponsel: menyimpan, menampilkan, dan mengirimkannya satu per satu
 * begitu ada sinyal.
 *
 * status: 'diam' | 'mengirim' | 'gagal' (belum tersambung ke server) | 'sesi' (perlu masuk lagi)
 *         | 'ramai' (server meminta jeda)
 */
export default function useAntreanTitik({ timId, token, onTerkirim, onSelesai }) {
  const [daftar, setDaftar] = useState([]);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [status, setStatus] = useState('diam');
  const [progres, setProgres] = useState(null); // { uuid, ke, dari }

  const fotoUrl = useRef(new Map());
  const sibuk = useRef(false);
  const ulangi = useRef(false);
  const tundaSampai = useRef(0);
  const sedangDiedit = useRef(null);
  const sesi = useRef({ timId, token });
  const panggil = useRef({ onTerkirim, onSelesai });
  const tokenDitolak = useRef('');

  useEffect(() => {
    sesi.current = { timId, token };
    panggil.current = { onTerkirim, onSelesai };
  });

  const urlFoto = useCallback((titik, jenis, dipakai) => {
    const foto = titik[jenis];
    if (!foto) return null;
    const kunci = `${titik.uuid}:${jenis}:${titik.versi}`;
    dipakai.add(kunci);
    if (!fotoUrl.current.has(kunci)) {
      fotoUrl.current.set(kunci, URL.createObjectURL(new Blob([foto.buffer], { type: foto.type })));
    }
    return fotoUrl.current.get(kunci);
  }, []);

  const muat = useCallback(async () => {
    let semua;
    try {
      semua = await semuaTitik();
    } catch (err) {
      console.warn('Catatan di ponsel tidak terbaca:', err);
      return [];
    }
    const milikTim = semua
      .filter((t) => t.timId === sesi.current.timId)
      .sort((a, b) => b.dicatatPada.localeCompare(a.dicatatPada));

    const dipakai = new Set();
    // Bentuknya sama dengan titik dari server supaya galeri dan panel detail bisa memakainya langsung.
    const tampil = milikTim.map((t) => ({
      ...t.data,
      id: `lokal-${t.uuid}`,
      uuid: t.uuid,
      lokal: true,
      kirim: t.status,
      pesanTolak: t.error || '',
      dicatat_pada: t.dicatatPada,
      akurasi_gps_m: t.akurasi,
      foto_before_url: urlFoto(t, 'fotoBefore', dipakai),
      foto_after_url: urlFoto(t, 'fotoAfter', dipakai),
    }));
    for (const [kunci, url] of fotoUrl.current) {
      if (!dipakai.has(kunci)) {
        URL.revokeObjectURL(url);
        fotoUrl.current.delete(kunci);
      }
    }
    setDaftar(tampil);
    return milikTim;
  }, [urlFoto]);

  /** Kirim satu titik: 'terkirim' | 'lewati' | 'server' (gangguan server) | 'berhenti' (antrean dihentikan). */
  const kirimSatu = useCallback(async (titik, tokenKirim) => {
    try {
      let hasil = await submitTimPlantingPoint(tokenKirim, keFormData(titik));
      // Sudah pernah sampai, lalu diubah di ponsel sebelum jawabannya diterima: susulkan perubahannya.
      if (hasil.duplicate && titik.diubah) {
        hasil = await updateTimPlantingPoint(tokenKirim, hasil.id, keFormData(titik, { untukUbah: true }));
      }
      const kini = await ambilTitik(titik.uuid);
      if (kini && kini.versi === titik.versi) await hapusTitik(titik.uuid);
      if (sesi.current.timId === titik.timId) panggil.current.onTerkirim?.(hasil.point);
      return 'terkirim';
    } catch (err) {
      if (isNetworkError(err)) { setStatus('gagal'); return 'berhenti'; }
      if (err.status === 401 || err.status === 403) {
        tokenDitolak.current = tokenKirim;
        setStatus('sesi');
        return 'berhenti';
      }
      if (err.status === 429) {
        tundaSampai.current = Date.now() + Math.max(err.retryAfter, 60) * 1000;
        setStatus('ramai');
        return 'berhenti';
      }
      const kini = await ambilTitik(titik.uuid);
      if (!kini || kini.versi !== titik.versi) return 'lewati';
      if (DITOLAK.has(err.status)) {
        await simpanTitik({ ...kini, status: 'ditolak', error: err.message });
        return 'lewati';
      }
      // Gangguan server: coba lagi nanti, setelah titik lain, supaya satu titik tidak menahan semuanya.
      await simpanTitik({ ...kini, gagalServer: (kini.gagalServer || 0) + 1 });
      return 'server';
    }
  }, []);

  const kirim = useCallback(async ({ paksa = false } = {}) => {
    const { timId: tim, token: tokenKirim } = sesi.current;
    if (!tim || !tokenKirim || tokenDitolak.current === tokenKirim) return;
    if (!paksa && (!navigator.onLine || Date.now() < tundaSampai.current)) return;
    if (sibuk.current) { ulangi.current = true; return; }

    sibuk.current = true;
    let terkirim = 0;
    try {
      await denganKunci(async () => {
        do {
          ulangi.current = false;
          const antre = (await muat())
            .filter((t) => t.status === 'menunggu' && t.uuid !== sedangDiedit.current)
            .sort((a, b) => (a.gagalServer || 0) - (b.gagalServer || 0) || a.dicatatPada.localeCompare(b.dicatatPada));
          if (antre.length === 0) { setStatus('diam'); return; }

          setStatus('mengirim');
          let gagalBeruntun = 0;
          for (const [i, { uuid }] of antre.entries()) {
            if (sesi.current.timId !== tim || sesi.current.token !== tokenKirim) return;
            // Baca ulang: titik bisa baru saja diedit, dihapus, atau dibuka di form.
            const titik = await ambilTitik(uuid);
            if (!titik || titik.status !== 'menunggu' || uuid === sedangDiedit.current) continue;

            setProgres({ uuid, ke: i + 1, dari: antre.length });
            const hasil = await kirimSatu(titik, tokenKirim);
            if (hasil === 'berhenti') return;
            if (hasil === 'terkirim') terkirim += 1;
            gagalBeruntun = hasil === 'server' ? gagalBeruntun + 1 : 0;
            await muat();
            if (gagalBeruntun >= 2) { setStatus('gagal'); return; }
          }
          setStatus(gagalBeruntun ? 'gagal' : 'diam');
        } while (ulangi.current);
      });
    } catch (err) {
      console.error('Pengiriman titik terhenti:', err);
      setStatus('gagal');
    } finally {
      sibuk.current = false;
      setProgres(null);
      await muat();
      if (terkirim > 0) panggil.current.onSelesai?.(terkirim);
    }
  }, [kirimSatu, muat]);

  const simpan = useCallback(async (titik) => {
    await simpanTitik(titik);
    sedangDiedit.current = null;
    await muat();
    kirim();
  }, [kirim, muat]);

  const hapus = useCallback(async (uuid) => {
    await hapusTitik(uuid);
    await muat();
  }, [muat]);

  /** Tahan pengiriman satu titik selama terbuka di form edit. */
  const tahan = useCallback((uuid) => { sedangDiedit.current = uuid; }, []);

  useEffect(() => {
    tokenDitolak.current = '';
    setStatus('diam');
    if (!timId) { setDaftar([]); return undefined; }
    muat().then(() => kirim());
    const urls = fotoUrl.current;
    return () => {
      for (const url of urls.values()) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, [timId, token, kirim, muat]);

  const adaAntrean = daftar.some((t) => t.kirim === 'menunggu');
  useEffect(() => {
    const coba = () => { if (document.visibilityState === 'visible') kirim(); };
    const saatOnline = () => { setOnline(true); kirim(); };
    const saatOffline = () => setOnline(false);
    window.addEventListener('online', saatOnline);
    window.addEventListener('offline', saatOffline);
    document.addEventListener('visibilitychange', coba);
    const jadwal = adaAntrean ? setInterval(coba, JEDA_COBA_LAGI_MS) : null;
    return () => {
      window.removeEventListener('online', saatOnline);
      window.removeEventListener('offline', saatOffline);
      document.removeEventListener('visibilitychange', coba);
      clearInterval(jadwal);
    };
  }, [adaAntrean, kirim]);

  return { daftar, online, status, progres, simpan, hapus, tahan, kirim };
}

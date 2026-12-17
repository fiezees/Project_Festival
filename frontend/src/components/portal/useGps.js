import { useCallback, useEffect, useRef, useState } from 'react';

const CUKUP_TELITI_M = 10;
const TANPA_PERBAIKAN_MS = 20000;
const BATAS_MS = 120000;

/**
 * Membaca GPS terus-menerus dan memakai bacaan yang paling teliti. GPS bekerja tanpa internet,
 * tetapi tanpa sinyal seluler bacaan pertamanya bisa perlu satu dua menit, jadi satu kali baca
 * dengan batas waktu pendek tidak cukup di lapangan.
 *
 * onTitik({ latitude, longitude, akurasi }) dipanggil setiap kali ada bacaan yang lebih teliti.
 */
export default function useGps(onTitik) {
  const [membaca, setMembaca] = useState(false);
  const [akurasi, setAkurasi] = useState(null);
  const [detik, setDetik] = useState(0);
  const [pesan, setPesan] = useState('');
  const aktif = useRef(null);
  const panggil = useRef(onTitik);
  useEffect(() => { panggil.current = onTitik; });

  const berhenti = useCallback(() => {
    if (!aktif.current) return;
    navigator.geolocation.clearWatch(aktif.current.watch);
    clearInterval(aktif.current.jam);
    aktif.current = null;
    setMembaca(false);
  }, []);

  const mulai = useCallback(() => {
    berhenti();
    setPesan('');
    setDetik(0);
    setAkurasi(null);
    if (!navigator.geolocation) {
      setPesan('Perangkat ini tidak mendukung GPS. Isi latitude dan longitude secara manual.');
      return;
    }

    const mulaiPada = Date.now();
    const bacaan = { terbaik: Infinity, membaikPada: 0, watch: null, jam: null };
    aktif.current = bacaan;
    setMembaca(true);

    bacaan.jam = setInterval(() => {
      const kini = Date.now();
      setDetik(Math.round((kini - mulaiPada) / 1000));
      const adaHasil = bacaan.terbaik < Infinity;
      if (adaHasil && kini - bacaan.membaikPada > TANPA_PERBAIKAN_MS) berhenti();
      else if (kini - mulaiPada > BATAS_MS) {
        if (!adaHasil) setPesan('GPS belum menangkap satelit. Pindah ke tempat yang lebih terbuka, lalu coba lagi.');
        berhenti();
      }
    }, 1000);

    bacaan.watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (aktif.current !== bacaan || coords.accuracy >= bacaan.terbaik) return;
        bacaan.terbaik = coords.accuracy;
        bacaan.membaikPada = Date.now();
        const dibulatkan = Math.max(1, Math.round(coords.accuracy));
        setAkurasi(dibulatkan);
        panggil.current({
          latitude: coords.latitude.toFixed(6),
          longitude: coords.longitude.toFixed(6),
          akurasi: dibulatkan,
        });
        if (coords.accuracy <= CUKUP_TELITI_M) berhenti();
      },
      (err) => {
        // Satelit belum tertangkap: biarkan terus mencoba sampai batas waktu.
        if (aktif.current !== bacaan || err.code !== err.PERMISSION_DENIED) return;
        setPesan('Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser, lalu coba lagi.');
        berhenti();
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: BATAS_MS }
    );
  }, [berhenti]);

  useEffect(() => berhenti, [berhenti]);

  return { membaca, akurasi, detik, pesan, mulai, berhenti };
}

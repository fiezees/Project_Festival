import { useCallback, useEffect, useRef, useState } from 'react';
import { BATAS_SAMPEL, rataRataBacaan } from './gpsRata';
import { infoPerangkat, statusIzinLokasi } from './perangkat';

/** Akurasi yang dikejar. Di bawah ini HP biasa jarang bisa lebih baik lagi. */
const TARGET_M = 5;
/** Setelah target tercapai, kumpulkan bacaan sekian lama untuk dirata-rata. */
const LAMA_RATA_MS = 20000;
/** Berhenti bila akurasi tidak membaik lagi selama ini (mis. di bawah tajuk rapat). */
const TANPA_PERBAIKAN_MS = 30000;
/** Tanpa sinyal, satelit pertama bisa butuh lebih dari satu menit. */
const BATAS_MS = 180000;

const bulat = (m) => Math.max(1, Math.round(m));

/**
 * Membaca GPS terus-menerus. GPS bekerja tanpa internet, tetapi tanpa sinyal seluler bacaan
 * pertamanya lebih lama dan masih kasar, jadi satu kali baca tidak cukup di lapangan.
 *
 * Koordinat di form diperbarui setiap ada bacaan baru dengan rata-rata bacaan yang teliti.
 * onTitik({ latitude, longitude, akurasi }) — akurasi = bacaan tunggal terbaik (perkiraan aman).
 */
export default function useGps(onTitik) {
  const [membaca, setMembaca] = useState(false);
  const [akurasi, setAkurasi] = useState(null);
  const [jumlah, setJumlah] = useState(0);
  const [detik, setDetik] = useState(0);
  const [sisaRata, setSisaRata] = useState(null); // detik tersisa untuk merata-rata
  // Kode masalah untuk PanduanLokasi: tidak-didukung | in-app | izin-situs | lokasi-mati | tanpa-satelit.
  const [masalah, setMasalah] = useState(null);
  const aktif = useRef(null);
  const panggil = useRef(onTitik);
  useEffect(() => { panggil.current = onTitik; });

  const berhenti = useCallback(() => {
    if (!aktif.current) return;
    navigator.geolocation.clearWatch(aktif.current.watch);
    clearInterval(aktif.current.jam);
    aktif.current = null;
    setMembaca(false);
    setSisaRata(null);
  }, []);

  const mulai = useCallback(() => {
    berhenti();
    setMasalah(null);
    setDetik(0);
    setAkurasi(null);
    setJumlah(0);
    if (!navigator.geolocation) {
      setMasalah('tidak-didukung');
      return;
    }

    const mulaiPada = Date.now();
    const bacaan = { sampel: [], terbaik: Infinity, membaikPada: 0, targetPada: 0, watch: null, jam: null };
    aktif.current = bacaan;
    setMembaca(true);

    bacaan.jam = setInterval(() => {
      const kini = Date.now();
      setDetik(Math.round((kini - mulaiPada) / 1000));
      if (bacaan.targetPada) {
        const sisa = LAMA_RATA_MS - (kini - bacaan.targetPada);
        setSisaRata(Math.max(0, Math.ceil(sisa / 1000)));
        if (sisa <= 0) berhenti();
      } else if (bacaan.sampel.length > 0 && kini - bacaan.membaikPada > TANPA_PERBAIKAN_MS) {
        berhenti();
      } else if (kini - mulaiPada > BATAS_MS) {
        if (bacaan.sampel.length === 0) setMasalah('tanpa-satelit');
        berhenti();
      }
    }, 1000);

    bacaan.watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (aktif.current !== bacaan) return;
        bacaan.sampel.push({ latitude: coords.latitude, longitude: coords.longitude, akurasi: coords.accuracy });
        if (bacaan.sampel.length > BATAS_SAMPEL) bacaan.sampel.shift();
        if (coords.accuracy < bacaan.terbaik - 0.5) {
          bacaan.terbaik = coords.accuracy;
          bacaan.membaikPada = Date.now();
        }
        if (!bacaan.targetPada && bacaan.terbaik <= TARGET_M) bacaan.targetPada = Date.now();

        const rata = rataRataBacaan(bacaan.sampel);
        setAkurasi(bulat(rata.terbaik));
        setJumlah(rata.jumlah);
        panggil.current({
          latitude: rata.latitude.toFixed(6),
          longitude: rata.longitude.toFixed(6),
          akurasi: bulat(rata.terbaik),
        });
      },
      async (err) => {
        if (aktif.current !== bacaan) return;
        if (err.code === err.TIMEOUT) {
          // Satelit belum tertangkap sampai batas waktu.
          if (bacaan.sampel.length === 0) setMasalah('tanpa-satelit');
          berhenti();
          return;
        }
        // Gangguan sesaat setelah bacaan pertama: biarkan terus membaca.
        if (err.code === err.POSITION_UNAVAILABLE && bacaan.sampel.length > 0) return;
        berhenti();
        if (err.code === err.POSITION_UNAVAILABLE) {
          setMasalah('lokasi-mati');
          return;
        }
        // Ditolak: bisa karena izin situs diblokir, atau karena Lokasi HP / izin aplikasi browser mati.
        if (infoPerangkat()?.inApp) {
          setMasalah('in-app');
          return;
        }
        setMasalah((await statusIzinLokasi()) === 'denied' ? 'izin-situs' : 'lokasi-mati');
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: BATAS_MS }
    );
  }, [berhenti]);

  useEffect(() => berhenti, [berhenti]);

  return { membaca, akurasi, jumlah, detik, sisaRata, masalah, mulai, berhenti };
}

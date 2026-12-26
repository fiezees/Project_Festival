import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { LogOut, RefreshCw, X } from 'lucide-react';
import {
  timLogin, getTimProfile, getTimPlantingPoints,
  submitTimPlantingPoint, updateTimPlantingPoint, deleteTimPlantingPoint,
  getAssetUrl, isNetworkError
} from '../services/api';
import { processAndCompressImage } from '../utils/imageOptimizer';
import { validatePointGeofence } from '../utils/geofence';
import {
  semuaTitik, ambilTitik, simpanCuplikan, ambilCuplikan,
  buatUuid, fotoKeSimpanan, mintaPenyimpananTetap
} from '../utils/simpananTitik';
import {
  KODE_POHON_SAH, LOKASI_OPTIONS, POHON_OPTIONS, jenisTanaman, kawasanAkun, kunciCari, normalKodePohon, pointLabel, statusOf,
} from '../components/portal/portalUtils';
import useAntreanTitik, { keFormData } from '../components/portal/useAntreanTitik';
import useSiapOffline from '../components/portal/useSiapOffline';
import SyncBar from '../components/portal/SyncBar';
import LogoutDialog from '../components/portal/LogoutDialog';
import PortalLogin from '../components/portal/PortalLogin';
import PortalMasthead from '../components/portal/PortalMasthead';
import PlantingGallery from '../components/portal/PlantingGallery';
import PointDetail from '../components/portal/PointDetail';
import PointForm from '../components/portal/PointForm';
import PhotoViewer from '../components/portal/PhotoViewer';
import '../components/portal/portal.css';

const ISIAN_AWAL = {
  // ID pohon tidak pernah diisi ulang dari titik sebelumnya: setiap pohon punya kartu sendiri.
  kode_pohon: '',
  lokasi_id: LOKASI_OPTIONS[0].id,
  lokasi_nama: LOKASI_OPTIONS[0].nama,
  jenis_pohon: POHON_OPTIONS[0],
  umur_tanam_bulan: 1,
  jangka_hidup_tahun: jenisTanaman(POHON_OPTIONS[0]).hidup,
};

/**
 * Isian awal titik baru. Zona mengikuti kawasan akun fasilitator (Guo1 → Guo 1, dst.);
 * jenis dan umur tanam memakai isian terakhir, karena pohon berikutnya biasanya sejenis.
 */
function isianTerakhir(timUser) {
  const akun = kawasanAkun(timUser);
  const awal = akun ? { ...ISIAN_AWAL, lokasi_id: akun.id, lokasi_nama: akun.nama } : ISIAN_AWAL;
  try {
    const simpanan = JSON.parse(localStorage.getItem('fth_tim_isian') || 'null');
    if (simpanan?.timId !== timUser?.id) return awal;
    // Kawasan atau jenis yang sudah tidak ada di daftar tidak dipakai lagi.
    const { lokasi_id: lokasiId, jenis_pohon: jenisPohon, umur_tanam_bulan: umur } = simpanan.isian;
    const lokasi = akun ? null : LOKASI_OPTIONS.find((o) => o.id === lokasiId);
    const jenis = jenisTanaman(jenisPohon);
    return {
      ...awal,
      ...(lokasi && { lokasi_id: lokasi.id, lokasi_nama: lokasi.nama }),
      ...(jenis && { jenis_pohon: jenis.nama, jangka_hidup_tahun: jenis.hidup }),
      ...(umur !== undefined && { umur_tanam_bulan: umur }),
    };
  } catch {
    return awal;
  }
}

/** "-0,9085" → -0.9085. NaN bila bukan koordinat yang sah. */
function bacaKoordinat(nilai, batas) {
  const teks = String(nilai).trim().replace(',', '.');
  const angka = teks === '' ? NaN : Number(teks);
  return Math.abs(angka) <= batas ? angka : NaN;
}

const pesanGagal = (err, cadangan) =>
  isNetworkError(err)
    ? 'Tidak tersambung ke server. Titik yang sudah terkirim hanya bisa diubah saat ada internet.'
    : err.message || cadangan;

export default function PortalTimPage({ onNavigateHome }) {
  // Auth state
  const [timToken, setTimToken] = useState(() => localStorage.getItem('fth_tim_token') || '');
  const [timUser, setTimUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fth_tim_user') || 'null');
    } catch {
      return null;
    }
  });

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [profileData, setProfileData] = useState(null);
  const [pointsList, setPointsList] = useState([]);
  const [loadingPoints, setLoadingPoints] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // Add / Edit Point Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formBaseline, setFormBaseline] = useState('');
  const [editingPoint, setEditingPoint] = useState(null);
  const [clearExistingBefore, setClearExistingBefore] = useState(false);
  const [clearExistingAfter, setClearExistingAfter] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [gpsAccuracy, setGpsAccuracy] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    latitude: '',
    longitude: '',
    ...ISIAN_AWAL,
  });

  const [fotoBeforeFile, setFotoBeforeFile] = useState(null);
  const [fotoBeforePreview, setFotoBeforePreview] = useState('');
  const [fotoAfterFile, setFotoAfterFile] = useState(null);
  const [fotoAfterPreview, setFotoAfterPreview] = useState('');

  // Auto-compression & format normalization states
  const [optimizingBefore, setOptimizingBefore] = useState(false);
  const [optimizingAfter, setOptimizingAfter] = useState(false);
  const [beforeStats, setBeforeStats] = useState(null);
  const [afterStats, setAfterStats] = useState(null);

  // Geofence confirmation state
  const [overrideOutOfZone, setOverrideOutOfZone] = useState(false);

  // Evaluasi geofence realtime
  const geofenceCheck = useMemo(() => {
    if (!formData.latitude || !formData.longitude) return null;
    const lat = bacaKoordinat(formData.latitude, 90);
    const lng = bacaKoordinat(formData.longitude, 180);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return validatePointGeofence(lat, lng, formData.lokasi_id);
  }, [formData.latitude, formData.longitude, formData.lokasi_id]);

  const speciesOptions = useMemo(() => {
    if (formData.jenis_pohon && !POHON_OPTIONS.includes(formData.jenis_pohon)) {
      return [formData.jenis_pohon, ...POHON_OPTIONS];
    }
    return POHON_OPTIONS;
  }, [formData.jenis_pohon]);

  const locationOptions = useMemo(() => {
    if (formData.lokasi_id && !LOKASI_OPTIONS.some((o) => o.id === formData.lokasi_id)) {
      return [
        { id: formData.lokasi_id, nama: formData.lokasi_nama || formData.lokasi_id },
        ...LOKASI_OPTIONS,
      ];
    }
    return LOKASI_OPTIONS;
  }, [formData.lokasi_id, formData.lokasi_nama]);

  // Panel detail & penampil foto ('before' | 'after')
  const [detailId, setDetailId] = useState(null);
  const [viewerKind, setViewerKind] = useState(null);
  const [filter, setFilter] = useState('all');
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);

  // Titik yang dicatat di ponsel dan belum sampai ke server
  const timId = timUser?.id;
  const [dataPada, setDataPada] = useState(null); // waktu cuplikan bila data server belum termuat
  const [sesiBerakhir, setSesiBerakhir] = useState(false);
  const [tertahan, setTertahan] = useState([]);
  const sesiAktif = useRef(timToken);
  const jamNotice = useRef(null);
  const kesiapan = useSiapOffline();

  const beriTahu = useCallback((pesan) => {
    clearTimeout(jamNotice.current);
    setActionNotice(pesan);
    jamNotice.current = setTimeout(() => setActionNotice(''), 6000);
  }, []);

  // diam: penyegaran latar (saat aplikasi dibuka lagi), tanpa animasi muat dan tanpa pesan galat.
  const loadTeamData = useCallback(async ({ diam = false } = {}) => {
    if (!diam) {
      setLoadingPoints(true);
      setLoadError('');
    }
    const masihSesiIni = () => sesiAktif.current === timToken;
    try {
      const [profRes, pointsRes] = await Promise.all([
        getTimProfile(timToken),
        getTimPlantingPoints(timToken),
      ]);
      if (!masihSesiIni()) return;
      const titik = pointsRes.data || [];
      setProfileData(profRes);
      setPointsList(titik);
      setDataPada(null);
      setSesiBerakhir(false);
      // Perpanjang masa login di perangkat ini. Disimpan untuk pembukaan berikutnya; token yang
      // sedang dipakai tetap berlaku, jadi state tidak perlu diganti.
      if (profRes.token_baru) localStorage.setItem('fth_tim_token', profRes.token_baru);
      simpanCuplikan(timId, { profil: profRes, titik }).catch((err) => console.warn('Cuplikan tidak tersimpan:', err));
    } catch (err) {
      if (!masihSesiIni()) return;
      console.error('Error loading team data:', err);
      // Jangan keluarkan tim secara paksa: di lapangan mereka tetap harus bisa mencatat.
      if (err.status === 401 || err.status === 403) setSesiBerakhir(true);
      else if (!diam && navigator.onLine) setLoadError('Data tim belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.');
    } finally {
      if (masihSesiIni() && !diam) setLoadingPoints(false);
    }
  }, [timToken, timId]);

  const antrean = useAntreanTitik({
    timId,
    token: timToken,
    onTerkirim: (titik) => {
      setPointsList((lama) => [titik, ...lama.filter((p) => p.id !== titik.id)]);
      setDetailId((id) => (id === `lokal-${titik.client_uuid}` ? titik.id : id));
    },
    onSelesai: (jumlah) => {
      beriTahu(`${jumlah} titik terkirim dan sudah tayang di peta.`);
      loadTeamData();
    },
  });

  // Titik di ponsel selalu lebih baru daripada salinannya di server (kalau ada).
  const semuaPoin = useMemo(() => {
    const lokal = antrean.daftar.map((t) => (t.uuid === antrean.progres?.uuid ? { ...t, kirim: 'mengirim' } : t));
    const uuidLokal = new Set(lokal.map((t) => t.uuid));
    return [...lokal, ...pointsList.filter((p) => !p.client_uuid || !uuidLokal.has(p.client_uuid))];
  }, [antrean.daftar, antrean.progres, pointsList]);
  const detailPoint = semuaPoin.find((p) => p.id === detailId) || null;

  // Tampilkan data terakhir yang tersimpan lebih dulu; tanpa sinyal, inilah yang terlihat.
  useEffect(() => {
    sesiAktif.current = timToken;
    if (!timToken || !timId) return undefined;
    mintaPenyimpananTetap();
    let batal = false;
    ambilCuplikan(timId)
      .then((cuplikan) => {
        if (batal || !cuplikan) return;
        setProfileData((kini) => kini || cuplikan.profil);
        setPointsList((kini) => (kini.length > 0 ? kini : cuplikan.titik));
        setDataPada(cuplikan.disimpanPada);
      })
      .catch(() => {})
      .finally(() => { if (!batal) loadTeamData(); });
    return () => { batal = true; };
  }, [timToken, timId, loadTeamData]);

  // Aplikasi dibuka lagi (pindah dari aplikasi lain / layar dinyalakan): ambil data terbaru,
  // termasuk titik yang ditambah atau diubah dari perangkat lain dengan akun yang sama.
  useEffect(() => {
    if (!timToken) return undefined;
    let terakhir = Date.now();
    const segarkan = () => {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return;
      if (Date.now() - terakhir < 15000) return;
      terakhir = Date.now();
      loadTeamData({ diam: true });
    };
    document.addEventListener('visibilitychange', segarkan);
    window.addEventListener('focus', segarkan);
    const jam = setInterval(segarkan, 60000);
    return () => {
      document.removeEventListener('visibilitychange', segarkan);
      window.removeEventListener('focus', segarkan);
      clearInterval(jam);
    };
  }, [timToken, loadTeamData]);

  // Sinyal kembali: segarkan data server
  const onlineSebelumnya = useRef(antrean.online);
  useEffect(() => {
    if (antrean.online && !onlineSebelumnya.current && timToken) loadTeamData();
    onlineSebelumnya.current = antrean.online;
  }, [antrean.online, timToken, loadTeamData]);

  // Halaman masuk: beri tahu bila masih ada titik yang tertahan di ponsel ini
  useEffect(() => {
    if (timToken) return;
    semuaTitik()
      .then((semua) => {
        const perTim = new Map();
        for (const t of semua) {
          const tim = perTim.get(t.timId) || { timId: t.timId, namaTim: t.namaTim, jumlah: 0 };
          tim.jumlah += 1;
          perTim.set(t.timId, tim);
        }
        setTertahan([...perTim.values()]);
      })
      .catch(() => {});
  }, [timToken]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await timLogin(loginForm.username, loginForm.password);
      setTimToken(res.token);
      setTimUser(res.team);
      localStorage.setItem('fth_tim_token', res.token);
      localStorage.setItem('fth_tim_user', JSON.stringify(res.team));
      setLoginForm({ username: '', password: '' });
    } catch (err) {
      setLoginError(
        isNetworkError(err)
          ? 'Tidak tersambung ke server. Masuk perlu internet; setelah masuk, portal bisa dipakai tanpa sinyal.'
          : err.message || 'Login gagal. Periksa username dan kata sandi tim Anda.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setTimToken('');
    setTimUser(null);
    setProfileData(null);
    setPointsList([]);
    setDetailId(null);
    setViewerKind(null);
    setIsModalOpen(false);
    setKonfirmasiKeluar(false);
    setSesiBerakhir(false);
    setDataPada(null);
    setFilter('all');
    localStorage.removeItem('fth_tim_token');
    localStorage.removeItem('fth_tim_user');
  };

  const mintaKeluar = () => {
    if (antrean.daftar.length > 0 || !antrean.online) setKonfirmasiKeluar(true);
    else handleLogout();
  };

  const handleKoordinat = (koordinat, akurasi) => {
    setFormData((prev) => ({ ...prev, ...koordinat }));
    setGpsAccuracy(akurasi);
    setFormError('');
  };

  const handleFileChange = async (e, type) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setFormError('');

    if (type === 'before') {
      setClearExistingBefore(false);
      setOptimizingBefore(true);
      try {
        const result = await processAndCompressImage(file, 1280, 0.82);
        setFotoBeforeFile(result.file);
        setFotoBeforePreview(result.previewUrl);
        setBeforeStats(result);
      } catch (err) {
        console.error('Error optimizing before photo:', err);
        setFotoBeforeFile(file);
        setFotoBeforePreview(URL.createObjectURL(file));
      } finally {
        setOptimizingBefore(false);
      }
    } else {
      setClearExistingAfter(false);
      setOptimizingAfter(true);
      try {
        const result = await processAndCompressImage(file, 1280, 0.82);
        setFotoAfterFile(result.file);
        setFotoAfterPreview(result.previewUrl);
        setAfterStats(result);
      } catch (err) {
        console.error('Error optimizing after photo:', err);
        setFotoAfterFile(file);
        setFotoAfterPreview(URL.createObjectURL(file));
      } finally {
        setOptimizingAfter(false);
      }
    }
  };

  const resetModalMediaState = () => {
    setFotoBeforeFile(null);
    setFotoAfterFile(null);
    setBeforeStats(null);
    setAfterStats(null);
    setOptimizingBefore(false);
    setOptimizingAfter(false);
    setClearExistingBefore(false);
    setClearExistingAfter(false);
    setOverrideOutOfZone(false);
    setFormError('');
    setGpsAccuracy(null);
  };

  const handleOpenAddModal = () => {
    setEditingPoint(null);
    const initial = { latitude: '', longitude: '', ...isianTerakhir(timUser) };
    setFormData(initial);
    setFormBaseline(JSON.stringify(initial));
    setFotoBeforePreview('');
    setFotoAfterPreview('');
    resetModalMediaState();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (pt) => {
    const matchedLoc = LOKASI_OPTIONS.find((o) => o.id === pt.lokasi_id);
    if (pt.lokal) antrean.tahan(pt.uuid);
    setDetailId(null);
    setEditingPoint(pt);
    const initial = {
      kode_pohon: pt.kode_pohon || '',
      latitude: pt.latitude != null ? String(pt.latitude) : '',
      longitude: pt.longitude != null ? String(pt.longitude) : '',
      lokasi_id: pt.lokasi_id || ISIAN_AWAL.lokasi_id,
      lokasi_nama: pt.lokasi_nama || matchedLoc?.nama || ISIAN_AWAL.lokasi_nama,
      jenis_pohon: pt.jenis_pohon || ISIAN_AWAL.jenis_pohon,
      umur_tanam_bulan: pt.umur_tanam_bulan ?? 1,
      jangka_hidup_tahun: pt.jangka_hidup_tahun ?? 50,
    };
    setFormData(initial);
    setFormBaseline(JSON.stringify(initial));
    setFotoBeforePreview(pt.foto_before_url ? getAssetUrl(pt.foto_before_url) : '');
    setFotoAfterPreview(pt.foto_after_url ? getAssetUrl(pt.foto_after_url) : '');
    resetModalMediaState();
    setGpsAccuracy(pt.akurasi_gps_m ?? null);
    setIsModalOpen(true);
  };

  const tutupForm = () => {
    setIsModalOpen(false);
    setEditingPoint(null);
    antrean.tahan(null);
    antrean.kirim();
  };

  /** Titik baru (atau titik yang belum terkirim) → catatan untuk disimpan di ponsel. */
  const susunTitikLokal = async (data) => {
    const lama = editingPoint ? await ambilTitik(editingPoint.uuid) : null;
    const foto = async (file, tersimpan, dihapus) =>
      file ? fotoKeSimpanan(file) : dihapus ? null : tersimpan || null;
    return {
      uuid: editingPoint?.uuid || buatUuid(),
      timId,
      namaTim: timUser.nama_tim,
      data,
      akurasi: gpsAccuracy,
      dicatatPada: editingPoint?.dicatat_pada || new Date().toISOString(),
      fotoBefore: await foto(fotoBeforeFile, lama?.fotoBefore, clearExistingBefore),
      fotoAfter: await foto(fotoAfterFile, lama?.fotoAfter, clearExistingAfter),
      status: 'menunggu',
      error: '',
      gagalServer: 0,
      versi: (lama?.versi || 0) + 1,
      diubah: Boolean(editingPoint),
    };
  };

  const simpanDiPonsel = async (data) => {
    const titik = await susunTitikLokal(data);
    try {
      await antrean.simpan(titik);
      beriTahu(
        navigator.onLine && !sesiBerakhir && antrean.status !== 'sesi'
          ? 'Titik tersimpan. Sedang dikirim ke server.'
          : navigator.onLine
            ? 'Titik tersimpan di ponsel. Masuk lagi untuk mengirimnya.'
            : 'Titik tersimpan di ponsel. Dikirim otomatis saat ada sinyal.'
      );
    } catch (err) {
      // Memori ponsel penuh atau browser menolak menyimpan: kirim langsung selagi ada internet.
      console.error('Titik tidak tersimpan di ponsel:', err);
      try {
        await submitTimPlantingPoint(timToken, keFormData(titik));
      } catch (kirimErr) {
        throw isNetworkError(kirimErr)
          ? new Error('Titik belum tersimpan. Memori ponsel penuh atau browser menolak menyimpan data, dan server tidak tersambung. Kosongkan memori ponsel, lalu tekan simpan lagi.')
          : kirimErr;
      }
      beriTahu('Titik tanam terkirim dan sudah tayang di peta.');
      loadTeamData();
    }
    localStorage.setItem('fth_tim_isian', JSON.stringify({
      timId,
      isian: {
        lokasi_id: data.lokasi_id,
        lokasi_nama: data.lokasi_nama,
        jenis_pohon: data.jenis_pohon,
        umur_tanam_bulan: data.umur_tanam_bulan,
        jangka_hidup_tahun: data.jangka_hidup_tahun,
      },
    }));
  };

  const handleSubmitPoint = async (e) => {
    e.preventDefault();
    setFormError('');

    const kodePohon = normalKodePohon(formData.kode_pohon);
    if (!kodePohon) {
      setFormError('ID pohon wajib diisi. Salin ID dari kartu laminasi yang dipasang di pohon ini.');
      return;
    }
    if (!KODE_POHON_SAH.test(kodePohon) || kodePohon.length > 40) {
      setFormError('ID pohon hanya boleh berisi huruf, angka, tanda hubung (-), titik, atau garis miring.');
      return;
    }
    const kembar = semuaPoin.find(
      (p) => p.id !== editingPoint?.id && kunciCari(p.kode_pohon) === kunciCari(kodePohon)
    );
    if (kembar) {
      setFormError(`ID pohon ${kembar.kode_pohon} sudah dipakai titik lain di daftar Anda. Periksa lagi kartu laminasinya.`);
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      setFormError('Koordinat GPS wajib diisi. Tekan “Ambil lokasi saya” atau isi manual.');
      return;
    }
    const latitude = bacaKoordinat(formData.latitude, 90);
    const longitude = bacaKoordinat(formData.longitude, 180);
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setFormError('Koordinat tidak valid. Contoh yang benar: latitude -0.908500, longitude 100.453200.');
      return;
    }

    // Titik lama yang koordinatnya tidak diubah sudah pernah dikonfirmasi; jangan minta konfirmasi ulang
    // hanya karena tim melengkapi foto.
    const coordsUnchanged =
      editingPoint &&
      latitude === Number(editingPoint.latitude) &&
      longitude === Number(editingPoint.longitude) &&
      formData.lokasi_id === editingPoint.lokasi_id;

    if (geofenceCheck && geofenceCheck.status === 'out_of_bounds' && !overrideOutOfZone && !coordsUnchanged) {
      setFormError(`Titik ini ${geofenceCheck.distanceFormatted} di luar zona ${geofenceCheck.zoneName}. Centang konfirmasi di bagian Koordinat bila lokasi ini sudah disetujui panitia.`);
      return;
    }

    const hasBefore = Boolean(fotoBeforeFile) || Boolean(editingPoint?.foto_before_url && !clearExistingBefore);
    const hasAfter = Boolean(fotoAfterFile) || Boolean(editingPoint?.foto_after_url && !clearExistingAfter);
    if (!hasBefore && !hasAfter) {
      setFormError('Unggah minimal satu foto: foto Before (saat ditanam) atau foto After (setelah 6 bulan).');
      return;
    }

    const data = {
      ...formData,
      kode_pohon: kodePohon,
      latitude,
      longitude,
      umur_tanam_bulan: formData.umur_tanam_bulan === '' ? ISIAN_AWAL.umur_tanam_bulan : formData.umur_tanam_bulan,
      // Estimasi hidup selalu mengikuti jenis tanaman; jenis lama memakai nilai tersimpannya.
      jangka_hidup_tahun: jenisTanaman(formData.jenis_pohon)?.hidup || formData.jangka_hidup_tahun || ISIAN_AWAL.jangka_hidup_tahun,
    };

    setIsSubmitting(true);
    try {
      if (!editingPoint || editingPoint.lokal) {
        await simpanDiPonsel(data);
      } else {
        const formPayload = new FormData();
        for (const [kolom, nilai] of Object.entries(data)) formPayload.append(kolom, nilai);
        if (gpsAccuracy != null) formPayload.append('akurasi_gps', gpsAccuracy);
        if (fotoBeforeFile) formPayload.append('foto_before', fotoBeforeFile);
        else if (clearExistingBefore) formPayload.append('clear_foto_before', 'true');
        if (fotoAfterFile) formPayload.append('foto_after', fotoAfterFile);
        else if (clearExistingAfter) formPayload.append('clear_foto_after', 'true');

        await updateTimPlantingPoint(timToken, editingPoint.id, formPayload);
        beriTahu(`Titik ${kodePohon} diperbarui dan langsung tampil di peta.`);
        loadTeamData();
      }
      setIsModalOpen(false);
      setEditingPoint(null);
    } catch (err) {
      const diServer = editingPoint && !editingPoint.lokal;
      setFormError(diServer ? pesanGagal(err, 'Gagal menyimpan titik penanaman.') : err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePoint = async (point) => {
    if (point.lokal) {
      await antrean.hapus(point.uuid);
      setDetailId(null);
      beriTahu('Titik yang belum terkirim dihapus dari ponsel.');
      return;
    }
    try {
      await deleteTimPlantingPoint(timToken, point.id);
    } catch (err) {
      throw new Error(pesanGagal(err, 'Coba lagi.'));
    }
    setDetailId(null);
    beriTahu(`Titik ${pointLabel(point)} dihapus.`);
    loadTeamData();
  };

  const clearPhoto = (type) => {
    if (type === 'before') {
      setFotoBeforeFile(null);
      setFotoBeforePreview('');
      setBeforeStats(null);
      if (editingPoint?.foto_before_url) setClearExistingBefore(true);
    } else {
      setFotoAfterFile(null);
      setFotoAfterPreview('');
      setAfterStats(null);
      if (editingPoint?.foto_after_url) setClearExistingAfter(true);
    }
  };

  if (!timToken || !timUser) {
    return (
      <PortalLogin
        form={loginForm}
        onChange={setLoginForm}
        onSubmit={handleLogin}
        loading={loginLoading}
        error={loginError}
        tertahan={tertahan}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const countStatus = (status) => semuaPoin.filter((p) => statusOf(p) === status).length;
  const stats = {
    total_submitted: semuaPoin.length,
    total_lokal: countStatus('lokal'),
    total_tayang: countStatus('tayang'),
  };

  const isDirty =
    JSON.stringify(formData) !== formBaseline ||
    Boolean(fotoBeforeFile || fotoAfterFile || clearExistingBefore || clearExistingAfter);

  return (
    <div className="pt-root">
      <header className="pt-header">
        <div className="pt-wrap pt-header__inner">
          <button type="button" className="pt-brand" onClick={onNavigateHome} aria-label="User, kembali ke beranda festival">
            <img src="/logo-festival.png" alt="" />
            User
          </button>
          <div className="pt-header__actions">
            <button type="button" className="pt-textbtn" onClick={() => { loadTeamData(); antrean.kirim({ paksa: true }); }} disabled={loadingPoints}>
              <RefreshCw aria-hidden="true" className={loadingPoints ? 'is-spinning' : undefined} />
              <span>Segarkan</span>
            </button>
            <button type="button" className="pt-textbtn" onClick={mintaKeluar}>
              <LogOut aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <PortalMasthead
          namaTim={timUser.nama_tim}
          lokasi={profileData?.team?.lokasi || timUser.lokasi}
          ketua={timUser.nama_ketua}
          jumlahAnggota={profileData?.team?.anggota?.length || 0}
          stats={stats}
          kesiapan={kesiapan}
          onAdd={handleOpenAddModal}
        />
        <SyncBar
          antrean={antrean}
          sesiBerakhir={sesiBerakhir || antrean.status === 'sesi'}
          onMasukLagi={handleLogout}
          onLihatDitolak={() => setFilter('lokal')}
        />
        <PlantingGallery
          points={semuaPoin}
          dataPada={dataPada}
          filter={filter}
          onFilter={setFilter}
          loading={loadingPoints}
          error={loadError || (!antrean.online && !profileData ? 'Riwayat lama belum bisa dimuat tanpa internet. Anda tetap bisa mencatat titik baru.' : '')}
          onRetry={loadTeamData}
          onOpen={setDetailId}
          onEdit={handleOpenEditModal}
        />
      </main>

      <footer className="pt-footer">
        <div className="pt-wrap">Festival Tanam Hulu 2026, Perkumpulan Galapagos</div>
      </footer>

      <div role="status">
        {actionNotice && (
          <div className="pt-toast">
            <p>{actionNotice}</p>
            <button type="button" className="pt-iconbtn" onClick={() => setActionNotice('')} aria-label="Tutup pemberitahuan"><X /></button>
          </div>
        )}
      </div>

      {detailPoint && (
        <PointDetail
          key={detailPoint.id}
          point={detailPoint}
          order={semuaPoin.length - semuaPoin.indexOf(detailPoint)}
          onClose={() => setDetailId(null)}
          onEdit={handleOpenEditModal}
          onView={setViewerKind}
          onDelete={handleDeletePoint}
        />
      )}
      {detailPoint && viewerKind && (
        <PhotoViewer point={detailPoint} initialKind={viewerKind} onClose={() => setViewerKind(null)} />
      )}

      {konfirmasiKeluar && (
        <LogoutDialog
          jumlah={antrean.daftar.length}
          online={antrean.online}
          onBatal={() => setKonfirmasiKeluar(false)}
          onKeluar={handleLogout}
        />
      )}

      {isModalOpen && (
        <PointForm
          editingPoint={editingPoint}
          formData={formData}
          setFormData={setFormData}
          locationOptions={locationOptions}
          kawasanAkun={kawasanAkun(timUser)}
          speciesOptions={speciesOptions}
          onSubmit={handleSubmitPoint}
          onClose={tutupForm}
          isDirty={isDirty}
          isSubmitting={isSubmitting}
          error={formError}
          akurasi={gpsAccuracy}
          onKoordinat={handleKoordinat}
          geofence={{ check: geofenceCheck, override: overrideOutOfZone, onOverride: (value) => { setOverrideOutOfZone(value); setFormError(''); } }}
          before={{
            preview: fotoBeforePreview,
            stats: beforeStats,
            optimizing: optimizingBefore,
            onFile: (e) => handleFileChange(e, 'before'),
            onClear: () => clearPhoto('before'),
          }}
          after={{
            preview: fotoAfterPreview,
            stats: afterStats,
            optimizing: optimizingAfter,
            onFile: (e) => handleFileChange(e, 'after'),
            onClear: () => clearPhoto('after'),
          }}
        />
      )}
    </div>
  );
}

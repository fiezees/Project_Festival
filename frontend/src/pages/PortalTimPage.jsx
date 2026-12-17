import React, { useState, useEffect, useMemo } from 'react';
import { LogOut, RefreshCw, X } from 'lucide-react';
import {
  timLogin, getTimProfile, getTimPlantingPoints,
  submitTimPlantingPoint, updateTimPlantingPoint, deleteTimPlantingPoint,
  getAssetUrl
} from '../services/api';
import { processAndCompressImage } from '../utils/imageOptimizer';
import { validatePointGeofence } from '../utils/geofence';
import { LOKASI_OPTIONS, POHON_OPTIONS, formatPointCode } from '../components/portal/portalUtils';
import PortalLogin from '../components/portal/PortalLogin';
import PortalMasthead from '../components/portal/PortalMasthead';
import PlantingGallery from '../components/portal/PlantingGallery';
import PointDetail from '../components/portal/PointDetail';
import PointForm from '../components/portal/PointForm';
import PhotoViewer from '../components/portal/PhotoViewer';
import '../components/portal/portal.css';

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
  const [gettingGps, setGettingGps] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    latitude: '',
    longitude: '',
    lokasi_id: 'batu-busuak',
    lokasi_nama: 'Batu Busuak, Pauh',
    jenis_pohon: 'Trembesi (Albizia saman)',
    umur_tanam_bulan: 3,
    jangka_hidup_tahun: 50,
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
    return validatePointGeofence(formData.latitude, formData.longitude, formData.lokasi_id);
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
  const detailPoint = pointsList.find((p) => p.id === detailId) || null;

  // Fetch data on login
  useEffect(() => {
    if (timToken) {
      loadTeamData();
    }
  }, [timToken]);

  const loadTeamData = async () => {
    setLoadingPoints(true);
    setLoadError('');
    try {
      const [profRes, pointsRes] = await Promise.all([
        getTimProfile(timToken),
        getTimPlantingPoints(timToken),
      ]);
      setProfileData(profRes);
      setPointsList(pointsRes.data || []);
    } catch (err) {
      console.error('Error loading team data:', err);
      if (err.status === 401 || err.message?.includes('Token')) {
        handleLogout();
      } else {
        setLoadError('Data tim belum bisa dimuat. Periksa koneksi internet, lalu coba lagi.');
      }
    } finally {
      setLoadingPoints(false);
    }
  };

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
      setLoginError(err.message || 'Login gagal. Periksa username dan kata sandi tim Anda.');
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
    localStorage.removeItem('fth_tim_token');
    localStorage.removeItem('fth_tim_user');
  };

  // Get current device GPS coordinates
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setFormError('Perangkat ini tidak mendukung GPS. Isi latitude dan longitude secara manual.');
      return;
    }

    setGettingGps(true);
    setFormError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setFormData((prev) => ({ ...prev, latitude: lat, longitude: lng }));
        setGpsAccuracy(Math.round(pos.coords.accuracy));
        setGettingGps(false);
      },
      (err) => {
        setGettingGps(false);
        console.warn('GPS Error:', err);
        setFormError(`Gagal membaca GPS: ${err.message}. Pastikan izin lokasi aktif di browser ponsel.`);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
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
    const initial = {
      latitude: '',
      longitude: '',
      lokasi_id: 'batu-busuak',
      lokasi_nama: 'Batu Busuak, Pauh',
      jenis_pohon: 'Trembesi (Albizia saman)',
      umur_tanam_bulan: 1,
      jangka_hidup_tahun: 50,
    };
    setFormData(initial);
    setFormBaseline(JSON.stringify(initial));
    setFotoBeforePreview('');
    setFotoAfterPreview('');
    resetModalMediaState();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (pt) => {
    const matchedLoc = LOKASI_OPTIONS.find((o) => o.id === pt.lokasi_id);
    setDetailId(null);
    setEditingPoint(pt);
    const initial = {
      latitude: pt.latitude != null ? String(pt.latitude) : '',
      longitude: pt.longitude != null ? String(pt.longitude) : '',
      lokasi_id: pt.lokasi_id || 'batu-busuak',
      lokasi_nama: pt.lokasi_nama || matchedLoc?.nama || 'Batu Busuak, Pauh',
      jenis_pohon: pt.jenis_pohon || 'Trembesi (Albizia saman)',
      umur_tanam_bulan: pt.umur_tanam_bulan ?? 1,
      jangka_hidup_tahun: pt.jangka_hidup_tahun ?? 50,
    };
    setFormData(initial);
    setFormBaseline(JSON.stringify(initial));
    setFotoBeforePreview(pt.foto_before_url ? getAssetUrl(pt.foto_before_url) : '');
    setFotoAfterPreview(pt.foto_after_url ? getAssetUrl(pt.foto_after_url) : '');
    resetModalMediaState();
    setIsModalOpen(true);
  };

  const handleSubmitPoint = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.latitude || !formData.longitude) {
      setFormError('Koordinat GPS wajib diisi. Tekan “Ambil lokasi saya” atau isi manual.');
      return;
    }

    // Titik lama yang koordinatnya tidak diubah sudah pernah dikonfirmasi; jangan minta konfirmasi ulang
    // hanya karena tim melengkapi foto.
    const coordsUnchanged =
      editingPoint &&
      Number(formData.latitude) === Number(editingPoint.latitude) &&
      Number(formData.longitude) === Number(editingPoint.longitude) &&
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

    setIsSubmitting(true);
    try {
      const formPayload = new FormData();
      formPayload.append('latitude', formData.latitude);
      formPayload.append('longitude', formData.longitude);
      formPayload.append('lokasi_id', formData.lokasi_id);
      formPayload.append('lokasi_nama', formData.lokasi_nama);
      formPayload.append('jenis_pohon', formData.jenis_pohon);
      formPayload.append('umur_tanam_bulan', formData.umur_tanam_bulan);
      formPayload.append('jangka_hidup_tahun', formData.jangka_hidup_tahun);
      if (fotoBeforeFile) {
        formPayload.append('foto_before', fotoBeforeFile);
      } else if (editingPoint && clearExistingBefore) {
        formPayload.append('clear_foto_before', 'true');
      }
      if (fotoAfterFile) {
        formPayload.append('foto_after', fotoAfterFile);
      } else if (editingPoint && clearExistingAfter) {
        formPayload.append('clear_foto_after', 'true');
      }

      if (editingPoint) {
        await updateTimPlantingPoint(timToken, editingPoint.id, formPayload);
        setActionNotice(
          `Titik ${formatPointCode(editingPoint.id)} diperbarui. Menunggu verifikasi ulang panitia.`
        );
      } else {
        await submitTimPlantingPoint(timToken, formPayload);
        setActionNotice('Titik tanam terkirim. Menunggu verifikasi panitia.');
      }

      setIsModalOpen(false);
      setEditingPoint(null);
      setTimeout(() => setActionNotice(''), 6000);
      loadTeamData();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan titik penanaman.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePoint = async (pointId) => {
    await deleteTimPlantingPoint(timToken, pointId);
    setDetailId(null);
    setActionNotice(`Titik ${formatPointCode(pointId)} dihapus.`);
    setTimeout(() => setActionNotice(''), 4000);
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
        onNavigateHome={onNavigateHome}
      />
    );
  }

  const countStatus = (status) => pointsList.filter((p) => p.status_verifikasi === status).length;
  const rawStats = profileData?.stats || {
    target_pohon: timUser.target_pohon,
    total_submitted: pointsList.length,
    total_approved: countStatus('approved'),
    total_pending: countStatus('pending'),
  };
  const stats = { ...rawStats, target_pohon: Number(rawStats.target_pohon) || 10 };

  const isDirty =
    JSON.stringify(formData) !== formBaseline ||
    Boolean(fotoBeforeFile || fotoAfterFile || clearExistingBefore || clearExistingAfter);

  return (
    <div className="pt-root">
      <header className="pt-header">
        <div className="pt-wrap pt-header__inner">
          <button type="button" className="pt-brand" onClick={onNavigateHome} aria-label="Portal Tim, kembali ke beranda festival">
            <img src="/logo-festival.png" alt="" />
            Portal Tim
          </button>
          <div className="pt-header__actions">
            <button type="button" className="pt-textbtn" onClick={loadTeamData} disabled={loadingPoints}>
              <RefreshCw aria-hidden="true" className={loadingPoints ? 'is-spinning' : undefined} />
              <span>Segarkan</span>
            </button>
            <button type="button" className="pt-textbtn" onClick={handleLogout}>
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
          onAdd={handleOpenAddModal}
        />
        <PlantingGallery
          points={pointsList}
          loading={loadingPoints}
          error={loadError}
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
          order={pointsList.length - pointsList.indexOf(detailPoint)}
          onClose={() => setDetailId(null)}
          onEdit={handleOpenEditModal}
          onView={setViewerKind}
          onDelete={handleDeletePoint}
        />
      )}
      {detailPoint && viewerKind && (
        <PhotoViewer point={detailPoint} initialKind={viewerKind} onClose={() => setViewerKind(null)} />
      )}

      {isModalOpen && (
        <PointForm
          editingPoint={editingPoint}
          formData={formData}
          setFormData={setFormData}
          locationOptions={locationOptions}
          speciesOptions={speciesOptions}
          onSubmit={handleSubmitPoint}
          onClose={() => setIsModalOpen(false)}
          isDirty={isDirty}
          isSubmitting={isSubmitting}
          error={formError}
          gps={{ loading: gettingGps, accuracy: gpsAccuracy, onLocate: handleGetCurrentLocation }}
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

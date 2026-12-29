import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock, User, LogOut, Search, RefreshCw, CheckCircle2, Clock, AlertCircle,
  Trash2, Eye, ExternalLink, ArrowLeft, X, Save, Database, Users,
  Newspaper, Pin, Archive, Plus, Edit, Upload, Tag, MessageSquare, PenLine, Link2, Wand2
} from 'lucide-react';
import { 
  adminLogin, getAdminProfile, downloadDatabaseBackup,
  getAssetUrl,
  getAdminNews, createAdminNews, updateAdminNews, updateAdminNewsStatus,
  toggleAdminNewsFeature, deleteAdminNews, uploadAdminNewsImage,
  getNewsCategories, createAdminNewsCategory, updateAdminNewsCategory, deleteAdminNewsCategory,
  previewAdminNewsLink
} from '../services/api';
import { optimizeImageForWeb } from '../utils/imageOptimizer';
import TeamManager from '../components/admin/TeamManager';
import KomentarAdminModal from '../components/admin/KomentarAdminModal';
import { KATEGORI_BERITA } from '../data/berita';

// published_at dari API → 'YYYY-MM-DD' (tanggal setempat) untuk input tanggal.
function keTanggalIso(nilai) {
  if (!nilai) return '';
  const d = new Date(nilai);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function AdminPage({ onNavigateHome }) {
  // Auth state
  const [token, setToken] = useState(() => localStorage.getItem('fth_admin_token') || '');
  const [adminUser, setAdminUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('fth_admin_user') || 'null');
    } catch {
      return null;
    }
  });

  // Login form state
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');
  const [backingUp, setBackingUp] = useState(false);

  // Admin Tabs: 'teams' | 'news'
  const [activeAdminTab, setActiveAdminTab] = useState('teams');
  const [teamCount, setTeamCount] = useState(0);

  // News & Articles Management State
  const [adminNewsList, setAdminNewsList] = useState([]);
  const [adminNewsStats, setAdminNewsStats] = useState({ total: 0, published: 0, draft: 0, archived: 0, totalViews: 0 });
  const [loadingNews, setLoadingNews] = useState(false);
  const [newsFilterStatus, setNewsFilterStatus] = useState('all');
  const [newsFilterCategory, setNewsFilterCategory] = useState('Semua');
  const [newsSearchQuery, setNewsSearchQuery] = useState('');
  const [newsCategories, setNewsCategories] = useState([]);

  // News Editor Modal
  const [newsEditorModalOpen, setNewsEditorModalOpen] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [newsFormData, setNewsFormData] = useState({
    judul: '',
    ringkasan: '',
    konten: '',
    kategori: KATEGORI_BERITA[0].nama,
    penulis: '',
    gambar_url: '',
    waktu_baca: '',
    status: 'published',
    is_featured: 0,
    sumber_url: '',
    sumber_nama: '',
    tanggal_terbit: '',
  });
  const [newsThumbFile, setNewsThumbFile] = useState(null);
  const [newsThumbPreview, setNewsThumbPreview] = useState('');
  const [newsThumbMode, setNewsThumbMode] = useState('file'); // 'file' | 'url'
  const [optimizingNewsThumb, setOptimizingNewsThumb] = useState(false);
  const [newsThumbStats, setNewsThumbStats] = useState(null);
  const [savingNews, setSavingNews] = useState(false);
  // Jenis berita di editor: 'sendiri' (artikel lengkap di situs, ada komentar) atau
  // 'tautan' (kartu yang membuka berita asli di media lain / Instagram).
  const [newsJenis, setNewsJenis] = useState('sendiri');
  const [newsSumberAwal, setNewsSumberAwal] = useState('');
  const [ambilTautan, setAmbilTautan] = useState({ memuat: false, jenis: null, pesan: '' });

  // News Category Management Modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ nama: '', deskripsi: '', warna_badge: '#2E8068' });
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [savingCategory, setSavingCategory] = useState(false);

  // Live Article Reader Preview Modal & Delete
  const [previewNewsModal, setPreviewNewsModal] = useState(null);
  const [deleteNewsConfirmId, setDeleteNewsConfirmId] = useState(null);
  // Moderasi komentar pembaca (hanya berita tulisan sendiri).
  const [komentarModalArt, setKomentarModalArt] = useState(null);
  const tutupKomentarModal = useCallback(() => setKomentarModalArt(null), []);
  const perbaruiJumlahKomentar = useCallback((id, n) => {
    setAdminNewsList((daftar) => daftar.map((a) => (a.id === id ? { ...a, jumlah_komentar: n } : a)));
  }, []);

  // Handle ESC key to close open modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewNewsModal) setPreviewNewsModal(null);
        else if (newsEditorModalOpen) setNewsEditorModalOpen(false);
        else if (categoryModalOpen) setCategoryModalOpen(false);
        else if (deleteNewsConfirmId) setDeleteNewsConfirmId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewNewsModal, newsEditorModalOpen, categoryModalOpen, deleteNewsConfirmId]);

  const handleLogout = () => {
    setToken('');
    setAdminUser(null);
    localStorage.removeItem('fth_admin_token');
    localStorage.removeItem('fth_admin_user');
  };

  // Login admin bertahan sampai tombol keluar ditekan: setiap kali halaman admin dibuka, masa
  // berlakunya diperpanjang. Hanya keluar otomatis bila server menolak sesi ini (sandi admin
  // diganti atau akun dinonaktifkan), bukan karena sinyal putus.
  useEffect(() => {
    if (!token) return undefined;
    let batal = false;
    getAdminProfile(token)
      .then((res) => {
        if (batal) return;
        if (res.token_baru) localStorage.setItem('fth_admin_token', res.token_baru);
        if (res.user) {
          setAdminUser(res.user);
          localStorage.setItem('fth_admin_user', JSON.stringify(res.user));
        }
      })
      .catch((err) => {
        if (batal) return;
        if (err.status === 401 || err.status === 403) {
          setToken('');
          setAdminUser(null);
          localStorage.removeItem('fth_admin_token');
          localStorage.removeItem('fth_admin_user');
        }
      });
    return () => { batal = true; };
  }, [token]);

  // Fetch news list & stats for admin
  const fetchAdminNews = async () => {
    if (!token) return;
    try {
      setLoadingNews(true);
      const res = await getAdminNews(token, {
        status: newsFilterStatus,
        kategori: newsFilterCategory,
        search: newsSearchQuery,
      });
      if (res && res.data) {
        setAdminNewsList(res.data);
        if (res.stats) setAdminNewsStats(res.stats);
      }
    } catch (err) {
      console.warn('Gagal mengambil daftar berita admin:', err);
    } finally {
      setLoadingNews(false);
    }
  };

  const fetchAdminNewsCategories = async () => {
    try {
      const res = await getNewsCategories();
      if (res && res.data) {
        setNewsCategories(res.data);
      }
    } catch (err) {
      console.warn('Gagal mengambil kategori berita:', err);
    }
  };

  // Load data according to active tab
  useEffect(() => {
    if (token) {
      if (activeAdminTab === 'news') {
        fetchAdminNews();
        fetchAdminNewsCategories();
      }
    }
  }, [token, activeAdminTab, newsFilterStatus, newsFilterCategory, newsSearchQuery]);

  // Open Create News Modal
  const handleOpenCreateNews = () => {
    setEditingNewsId(null);
    setNewsFormData({
      judul: '',
      ringkasan: '',
      konten: '',
      kategori: newsCategories[0]?.nama || KATEGORI_BERITA[0].nama,
      penulis: adminUser?.nama_lengkap || 'Admin Redaksi',
      gambar_url: '',
      waktu_baca: '',
      status: 'published',
      is_featured: 0,
      sumber_url: '',
      sumber_nama: '',
      tanggal_terbit: '',
    });
    setNewsThumbFile(null);
    setNewsThumbPreview('');
    setNewsThumbStats(null);
    setNewsThumbMode('file');
    setNewsJenis('sendiri');
    setNewsSumberAwal('');
    setAmbilTautan({ memuat: false, jenis: null, pesan: '' });
    setNewsEditorModalOpen(true);
  };

  // Open Edit News Modal
  const handleOpenEditNews = (article) => {
    setEditingNewsId(article.id);
    setNewsFormData({
      judul: article.judul || '',
      ringkasan: article.ringkasan || '',
      konten: article.konten || '',
      kategori: article.kategori || KATEGORI_BERITA[0].nama,
      penulis: article.penulis || adminUser?.nama_lengkap || 'Admin Redaksi',
      gambar_url: article.gambar_url || '',
      waktu_baca: article.waktu_baca || '',
      status: article.status || 'published',
      is_featured: article.is_featured || 0,
      sumber_url: article.sumber_url || '',
      sumber_nama: article.sumber_nama || '',
      tanggal_terbit: keTanggalIso(article.published_at),
    });
    setNewsThumbFile(null);
    setNewsThumbPreview(article.gambar_url ? getAssetUrl(article.gambar_url) : '');
    setNewsThumbStats(null);
    setNewsThumbMode(article.gambar_url?.startsWith('http') ? 'url' : 'file');
    setNewsJenis(article.sumber_url ? 'tautan' : 'sendiri');
    setNewsSumberAwal(article.sumber_url || '');
    setAmbilTautan({ memuat: false, jenis: null, pesan: '' });
    setNewsEditorModalOpen(true);
  };

  // Isi otomatis dari link: judul, ringkasan, foto (diunduh ke server), nama media, tanggal, penulis.
  const handleAmbilDariTautan = async () => {
    const link = newsFormData.sumber_url.trim();
    if (!/^https?:\/\//i.test(link)) {
      setAmbilTautan({ memuat: false, jenis: 'galat', pesan: 'Tempel link lengkap yang diawali http:// atau https:// terlebih dulu.' });
      return;
    }
    setAmbilTautan({ memuat: true, jenis: null, pesan: '' });
    try {
      const { data: d } = await previewAdminNewsLink(token, link);
      setNewsFormData((lama) => ({
        ...lama,
        judul: d.judul || lama.judul,
        ringkasan: d.ringkasan || lama.ringkasan,
        sumber_nama: d.sumber_nama || lama.sumber_nama,
        tanggal_terbit: d.tanggal_terbit || lama.tanggal_terbit,
        penulis: d.penulis || d.sumber_nama || lama.penulis,
        gambar_url: d.gambar_url || lama.gambar_url,
      }));
      if (d.gambar_url) {
        setNewsThumbFile(null);
        setNewsThumbStats(null);
        setNewsThumbPreview(getAssetUrl(d.gambar_url));
        setNewsThumbMode(d.gambar_tersimpan ? 'file' : 'url');
      }
      const kurang = [!d.tanggal_terbit && 'tanggal terbit', !d.gambar_url && 'foto', !d.ringkasan && 'ringkasan'].filter(Boolean);
      setAmbilTautan({
        memuat: false,
        jenis: 'ok',
        pesan: `Terisi dari ${d.sumber_nama}. Periksa judul, ringkasan, dan tanggal sebelum menyimpan${
          kurang.length ? `; ${kurang.join(', ')} tidak ditemukan, isi manual` : ''
        }.`,
      });
    } catch (err) {
      setAmbilTautan({ memuat: false, jenis: 'galat', pesan: err.message || 'Gagal membaca link. Isi data secara manual.' });
    }
  };

  // Handle image file selection with Universal Image Optimizer
  const handleNewsThumbChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setOptimizingNewsThumb(true);
      const optimized = await optimizeImageForWeb(file, {
        maxDimension: 1280,
        quality: 0.82,
      });

      setNewsThumbFile(optimized.file);
      setNewsThumbPreview(optimized.previewUrl);
      setNewsThumbStats(optimized.stats);
    } catch (err) {
      console.warn('Image optimization fallback:', err);
      setNewsThumbFile(file);
      setNewsThumbPreview(URL.createObjectURL(file));
      setNewsThumbStats(null);
    } finally {
      setOptimizingNewsThumb(false);
    }
  };

  // Save News (Create or Update)
  const handleSaveNews = async (overrideStatus = null) => {
    const dariTautan = newsJenis === 'tautan';
    if (dariTautan && !/^https?:\/\//i.test(newsFormData.sumber_url.trim())) {
      alert('Link berita asli wajib diisi (diawali http:// atau https://).');
      return;
    }
    if (!newsFormData.judul.trim()) {
      alert('Judul berita wajib diisi.');
      return;
    }
    // Berita dari media lain cukup ringkasan; isi lengkapnya ada di tautan asli.
    const kontenFinal = dariTautan
      ? newsFormData.konten.trim() || newsFormData.ringkasan.trim()
      : newsFormData.konten.trim();
    if (kontenFinal.length < 10) {
      alert(dariTautan
        ? 'Ringkasan wajib diisi (minimal 10 karakter).'
        : 'Konten berita wajib diisi (minimal 10 karakter).');
      return;
    }

    try {
      setSavingNews(true);
      let finalImageUrl = newsFormData.gambar_url;

      // Upload optimized thumbnail file if provided
      if (newsThumbFile) {
        const uploadData = new FormData();
        uploadData.append('image', newsThumbFile);
        const uploadRes = await uploadAdminNewsImage(token, uploadData);
        if (uploadRes && uploadRes.url) {
          finalImageUrl = uploadRes.url;
        }
      }

      const finalStatus = overrideStatus || newsFormData.status || 'published';
      const payload = {
        ...newsFormData,
        konten: kontenFinal,
        gambar_url: finalImageUrl,
        status: finalStatus,
        // Tulisan sendiri tidak punya link sumber; menyimpannya di tab ini melepas link lama.
        ...(dariTautan
          ? { sumber_url: newsFormData.sumber_url.trim() }
          : { sumber_url: '', sumber_nama: '', tanggal_terbit: '' }),
      };

      if (editingNewsId) {
        await updateAdminNews(token, editingNewsId, payload);
        setActionSuccessMsg(`Artikel "${newsFormData.judul}" berhasil diperbarui!`);
      } else {
        await createAdminNews(token, payload);
        setActionSuccessMsg(`Artikel baru "${newsFormData.judul}" berhasil diterbitkan!`);
      }

      setNewsEditorModalOpen(false);
      fetchAdminNews();
    } catch (err) {
      alert(`Gagal menyimpan artikel: ${err.message}`);
    } finally {
      setSavingNews(false);
    }
  };

  // Toggle Featured / Headline Pin
  const handleToggleFeatureNews = async (article) => {
    try {
      const nextFeatured = article.is_featured ? 0 : 1;
      await toggleAdminNewsFeature(token, article.id, nextFeatured);
      setActionSuccessMsg(
        nextFeatured
          ? `Artikel "${article.judul}" disematkan sebagai Berita Utama (Headline)!`
          : `Status Headline "${article.judul}" dilepas.`
      );
      fetchAdminNews();
    } catch (err) {
      alert(`Gagal mengubah headline: ${err.message}`);
    }
  };

  // Change News Status (Published / Draft / Archived)
  const handleChangeNewsStatus = async (article, newStatus) => {
    try {
      await updateAdminNewsStatus(token, article.id, newStatus);
      setActionSuccessMsg(`Status artikel "${article.judul}" diubah menjadi "${newStatus}".`);
      fetchAdminNews();
    } catch (err) {
      alert(`Gagal mengubah status: ${err.message}`);
    }
  };

  // Delete / Archive News
  const handleDeleteNews = async (id, force = false) => {
    try {
      await deleteAdminNews(token, id, force);
      setActionSuccessMsg(
        force ? 'Artikel berhasil dihapus permanen.' : 'Artikel dipindahkan ke Arsip.'
      );
      setDeleteNewsConfirmId(null);
      fetchAdminNews();
    } catch (err) {
      alert(`Gagal menghapus artikel: ${err.message}`);
    }
  };

  // Category Actions
  const handleSaveCategory = async () => {
    if (!categoryForm.nama.trim()) {
      alert('Nama kategori wajib diisi.');
      return;
    }

    try {
      setSavingCategory(true);
      if (editingCategoryId) {
        await updateAdminNewsCategory(token, editingCategoryId, categoryForm);
        setActionSuccessMsg(`Kategori "${categoryForm.nama}" berhasil diperbarui.`);
      } else {
        await createAdminNewsCategory(token, categoryForm);
        setActionSuccessMsg(`Kategori "${categoryForm.nama}" berhasil ditambahkan.`);
      }
      setCategoryForm({ nama: '', deskripsi: '', warna_badge: '#2E8068' });
      setEditingCategoryId(null);
      fetchAdminNewsCategories();
    } catch (err) {
      alert(`Gagal menyimpan kategori: ${err.message}`);
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!confirm(`Hapus kategori "${name}"?`)) return;
    try {
      await deleteAdminNewsCategory(token, id);
      setActionSuccessMsg(`Kategori "${name}" berhasil dihapus.`);
      fetchAdminNewsCategories();
    } catch (err) {
      alert(`Gagal menghapus kategori: ${err.message}`);
    }
  };

  // Download database backup (.sql)
  const handleDownloadBackup = async () => {
    setBackingUp(true);
    try {
      const filename = await downloadDatabaseBackup(token);
      showNotification(`File backup database (${filename}) berhasil dibuat dan diunduh.`);
    } catch (err) {
      alert(`Gagal mengunduh backup database: ${err.message}`);
    } finally {
      setBackingUp(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const res = await adminLogin(loginForm.username, loginForm.password);
      setToken(res.token);
      setAdminUser(res.user);
      localStorage.setItem('fth_admin_token', res.token);
      localStorage.setItem('fth_admin_user', JSON.stringify(res.user));
    } catch (err) {
      console.error('Login error:', err);
      setLoginError(err.message || 'Login gagal. Periksa username dan password.');
    } finally {
      setLoginLoading(false);
    }
  };

  const showNotification = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const d = new Date(dateString);
      return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(d);
    } catch {
      return dateString;
    }
  };

  // ─────────────────────────────────────────────────────────────
  // VIEW 1: Login Portal (If not authenticated)
  // ─────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F7F5EF] flex flex-col justify-center items-center p-4">
        {/* Back to Home Button */}
        <div className="absolute top-6 left-6">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2 text-sm font-semibold text-[#063F35] bg-white hover:bg-gray-100 border border-gray-200 px-4 py-2 rounded-lg shadow-sm transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Website</span>
          </button>
        </div>

        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-20 h-20 mx-auto mb-3 bg-white rounded-full p-1.5 shadow-md border-2 border-[#F4B91F]/40 flex items-center justify-center overflow-hidden">
              <img src="/logo-festival.png" alt="Logo Festival Tanam Hulu" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-2xl font-bold text-[#063F35]">
              Panel Administrasi Panitia
            </h1>
            <p className="text-sm text-gray-600">
              Masuk untuk mengelola akun fasilitator dan berita Festival Tanam Hulu 2026
            </p>
          </div>

          {loginError && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Username Admin
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="Masukkan username admin"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:outline-none focus:border-[#2E8068] focus:ring-1 focus:ring-[#2E8068]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:outline-none focus:border-[#2E8068] focus:ring-1 focus:ring-[#2E8068]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-lg active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {loginLoading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // VIEW 2: Admin Dashboard (When Authenticated)
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F4F2EB] text-[#1a1a1a]">
      
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#063F35] text-white border-b border-emerald-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Title & Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white p-1 shadow-sm border border-[#F4B91F]/50 flex items-center justify-center overflow-hidden shrink-0">
                <img src="/logo-festival.png" alt="Logo Festival" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold leading-tight flex items-center gap-2">
                  <span>Panel Administrasi</span>
                  <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 text-[#F4B91F] px-2 py-0.5 rounded">
                    Panitia
                  </span>
                </h1>
                <p className="text-xs text-white/70">
                  Akun Fasilitator, Titik Tanam &amp; Berita
                </p>
              </div>
            </div>

            {/* Actions & User Info */}
            <div className="flex items-center gap-3">
              <button
                onClick={onNavigateHome}
                className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Lihat Website</span>
              </button>

              <button
                onClick={handleDownloadBackup}
                disabled={backingUp}
                title="Unduh backup database MySQL (.sql) instan"
                className="flex items-center gap-1.5 text-xs font-semibold text-emerald-100 hover:text-white bg-emerald-800/80 hover:bg-emerald-700/90 border border-emerald-600/40 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <Database className={`w-3.5 h-3.5 ${backingUp ? 'animate-pulse' : ''}`} />
                <span className="hidden sm:inline">{backingUp ? 'Membuat...' : 'Backup DB'}</span>
              </button>

              <div className="hidden md:flex items-center gap-2 text-xs bg-emerald-950/60 border border-white/10 px-3 py-1.5 rounded-lg">
                <User className="w-3.5 h-3.5 text-[#F4B91F]" />
                <span className="font-medium">{adminUser?.nama_lengkap || 'Administrator'}</span>
              </div>

              <button
                onClick={handleLogout}
                title="Keluar"
                className="flex items-center gap-1.5 text-xs font-semibold bg-red-600/90 hover:bg-red-700 text-white px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Success toast notification */}
        {actionSuccessMsg && (
          <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl shadow-sm animate-fade-in">
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{actionSuccessMsg}</span>
            </div>
            <button 
              onClick={() => setActionSuccessMsg('')} 
              className="text-emerald-700 hover:text-emerald-900 text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* Navigation Tabs (Akun Fasilitator / Berita) */}
        <div className="flex items-center gap-2 border-b border-gray-200 pb-2 overflow-x-auto text-xs sm:text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveAdminTab('teams')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeAdminTab === 'teams'
                ? 'bg-[#063F35] text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 bg-white border border-gray-200'
            }`}
          >
            <Users className="w-4 h-4 text-[#F4B91F]" />
            <span>Akun Fasilitator</span>
            {teamCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-mono">
                {teamCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveAdminTab('news')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeAdminTab === 'news'
                ? 'bg-[#063F35] text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 bg-white border border-gray-200'
            }`}
          >
            <Newspaper className="w-4 h-4 text-[#F4B91F]" />
            <span>Manajemen Berita</span>
            {adminNewsStats.total > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-mono">
                {adminNewsStats.total}
              </span>
            )}
          </button>
        </div>

        {/* TAB 1: AKUN FASILITATOR (Guo1, Guo2, BatuBusuak) */}
        {activeAdminTab === 'teams' && (
          <TeamManager
            token={token}
            notify={showNotification}
            onUnauthorized={() => {
              handleLogout();
              setLoginError('Sesi login telah berakhir. Silakan masuk kembali.');
            }}
            onCountChange={setTeamCount}
          />
        )}

        {/* TAB 4: NEWS & ARTICLES MANAGEMENT */}
        {activeAdminTab === 'news' && (
          <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <div
                onClick={() => setNewsFilterStatus('all')}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  newsFilterStatus === 'all'
                    ? 'bg-white border-[#063F35] shadow-md ring-2 ring-[#063F35]/20'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-xs font-semibold text-gray-500 uppercase">Total Artikel</div>
                <div className="text-2xl font-black text-[#063F35] mt-1">{adminNewsStats.total}</div>
                <div className="text-[11px] text-gray-400 mt-1">Semua status berita</div>
              </div>

              <div
                onClick={() => setNewsFilterStatus('published')}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  newsFilterStatus === 'published'
                    ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-xs font-semibold text-emerald-700 uppercase flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Diterbitkan</span>
                </div>
                <div className="text-2xl font-black text-emerald-800 mt-1">{adminNewsStats.published}</div>
                <div className="text-[11px] text-gray-400 mt-1">Tayang di portal publik</div>
              </div>

              <div
                onClick={() => setNewsFilterStatus('draft')}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  newsFilterStatus === 'draft'
                    ? 'bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-xs font-semibold text-amber-700 uppercase flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Draf</span>
                </div>
                <div className="text-2xl font-black text-amber-800 mt-1">{adminNewsStats.draft}</div>
                <div className="text-[11px] text-gray-400 mt-1">Belum dipublikasi</div>
              </div>

              <div
                onClick={() => setNewsFilterStatus('archived')}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  newsFilterStatus === 'archived'
                    ? 'bg-white border-slate-500 shadow-md ring-2 ring-slate-500/20'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-xs font-semibold text-slate-700 uppercase flex items-center gap-1">
                  <Archive className="w-3.5 h-3.5" />
                  <span>Diarsipkan</span>
                </div>
                <div className="text-2xl font-black text-slate-700 mt-1">{adminNewsStats.archived}</div>
                <div className="text-[11px] text-gray-400 mt-1">Disembunyikan / ditarik</div>
              </div>

              <div className="p-4 rounded-xl border bg-white border-gray-200 col-span-2 sm:col-span-1">
                <div className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#2E8068]" />
                  <span>Total Pembaca</span>
                </div>
                <div className="text-2xl font-black text-[#063F35] mt-1">{adminNewsStats.totalViews || 0}</div>
                <div className="text-[11px] text-gray-400 mt-1">Akumulasi pembaca artikel</div>
              </div>
            </div>

            {/* Toolbar: Search, Filters, Category Modal & New Article */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                {/* Search */}
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={newsSearchQuery}
                    onChange={(e) => setNewsSearchQuery(e.target.value)}
                    placeholder="Cari judul, ringkasan, atau penulis..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:border-[#063F35] focus:bg-white"
                  />
                  {newsSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setNewsSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Status Filter */}
                <select
                  value={newsFilterStatus}
                  onChange={(e) => setNewsFilterStatus(e.target.value)}
                  className="text-xs bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:border-[#063F35] cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="published">Diterbitkan (Live)</option>
                  <option value="draft">Draf</option>
                  <option value="archived">Diarsipkan</option>
                </select>

                {/* Category Filter */}
                <select
                  value={newsFilterCategory}
                  onChange={(e) => setNewsFilterCategory(e.target.value)}
                  className="text-xs bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:outline-none focus:border-[#063F35] cursor-pointer"
                >
                  <option value="Semua">Semua Kategori</option>
                  {newsCategories.map((c) => (
                    <option key={c.id} value={c.nama}>
                      {c.nama} ({c.jumlah_berita || 0})
                    </option>
                  ))}
                </select>

                {/* Reset Filters */}
                {(newsSearchQuery || newsFilterStatus !== 'all' || newsFilterCategory !== 'Semua') && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewsSearchQuery('');
                      setNewsFilterStatus('all');
                      setNewsFilterCategory('Semua');
                    }}
                    className="text-xs text-rose-600 hover:text-rose-800 font-medium px-2 py-1"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors cursor-pointer"
                  title="Kelola kategori artikel berita"
                >
                  <Tag className="w-3.5 h-3.5 text-gray-600" />
                  <span>Kategori Berita</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenCreateNews}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#F4B91F] bg-[#063F35] hover:bg-[#084f43] rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Berita</span>
                </button>
              </div>
            </div>

            {/* News List */}
            {loadingNews ? (
              <div className="p-12 text-center bg-white rounded-xl border border-gray-200">
                <RefreshCw className="w-8 h-8 text-[#063F35] animate-spin mx-auto mb-2" />
                <p className="text-xs text-gray-500">Memuat daftar berita...</p>
              </div>
            ) : adminNewsList.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-xl border border-gray-200 space-y-3">
                <Newspaper className="w-12 h-12 text-gray-300 mx-auto" />
                <h4 className="text-base font-bold text-gray-800">Belum Ada Artikel Berita</h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Belum ada berita yang sesuai dengan filter pencarian ini. Buat berita pertama Anda untuk dipublikasikan ke portal publik!
                </p>
                <button
                  type="button"
                  onClick={handleOpenCreateNews}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#F4B91F] bg-[#063F35] hover:bg-[#084f43] rounded-lg shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tulis Berita Sekarang</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {adminNewsList.map((art) => {
                  return (
                    <div
                      key={art.id}
                      className={`bg-white rounded-xl border transition-all p-4 hover:shadow-md flex flex-col sm:flex-row gap-4 ${
                        art.is_featured
                          ? 'border-amber-300 ring-1 ring-amber-300/60 bg-amber-50/20'
                          : art.status === 'archived'
                          ? 'border-gray-200 opacity-75 bg-gray-50/50'
                          : 'border-gray-200'
                      }`}
                    >
                      {/* Thumbnail with fallbacks */}
                      <div className="relative w-full sm:w-44 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                        <img
                          src={getAssetUrl(art.gambar_url) || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80'}
                          alt={art.judul}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80';
                          }}
                        />
                        {Boolean(art.is_featured) && (
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-amber-950 font-bold text-[10px] shadow-sm flex items-center gap-1">
                            <Pin className="w-3 h-3 fill-current" />
                            <span>Headline</span>
                          </div>
                        )}
                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-mono flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>{art.views_count || 0}</span>
                        </div>
                      </div>

                      {/* Content Info */}
                      <div className="flex-1 flex flex-col justify-between space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            {/* Category Badge */}
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white uppercase tracking-wider"
                              style={{ backgroundColor: art.kategori_warna || '#2E8068' }}
                            >
                              {art.kategori || 'Berita'}
                            </span>

                            {/* Status Badge */}
                            {art.status === 'published' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                ● Diterbitkan
                              </span>
                            ) : art.status === 'draft' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                                ⏳ Draf
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-200 text-gray-700">
                                📁 Diarsipkan
                              </span>
                            )}

                            <span className="text-[11px] text-gray-400">
                              {formatDate(art.created_at)}
                            </span>
                          </div>

                          <h3 className="font-bold text-gray-900 text-base leading-snug hover:text-[#063F35] transition-colors">
                            {art.judul}
                          </h3>

                          <p className="text-xs text-gray-600 line-clamp-2 mt-1 leading-relaxed">
                            {art.ringkasan || (art.konten ? art.konten.slice(0, 140) + '...' : '-')}
                          </p>
                          {art.sumber_url && (
                            <a
                              href={art.sumber_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block mt-1 text-[11px] font-semibold text-[#2E8068] underline underline-offset-2"
                            >
                              Link asli: {art.sumber_nama || art.sumber_url} ↗
                            </a>
                          )}
                        </div>

                        {/* Meta & Action Controls */}
                        <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-3 text-gray-500 text-[11px]">
                            <span>Penulis: <strong className="text-gray-700">{art.penulis || 'Redaksi'}</strong></span>
                            {art.waktu_baca && (
                              <span>• {art.waktu_baca}</span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {/* Komentar pembaca: hanya untuk berita tulisan sendiri */}
                            {!art.sumber_url && (
                              <button
                                type="button"
                                onClick={() => setKomentarModalArt(art)}
                                className="px-2.5 py-1 text-xs font-semibold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                title="Lihat dan moderasi komentar pembaca"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-sky-700" />
                                <span>Komentar ({Number(art.jumlah_komentar) || 0})</span>
                              </button>
                            )}

                            {/* Live Preview Button */}
                            <button
                              type="button"
                              onClick={() => setPreviewNewsModal(art)}
                              className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              title="Lihat tampilan artikel seperti yang dilihat pengunjung"
                            >
                              <Eye className="w-3.5 h-3.5 text-gray-600" />
                              <span>Pratinjau</span>
                            </button>

                            {/* Pin / Headline Toggle Button */}
                            <button
                              type="button"
                              onClick={() => handleToggleFeatureNews(art)}
                              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                                art.is_featured
                                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                                  : 'bg-white hover:bg-amber-50 text-gray-600 border border-gray-200'
                              }`}
                              title={art.is_featured ? 'Lepas status headline' : 'Jadikan berita utama di beranda'}
                            >
                              <Pin className={`w-3.5 h-3.5 ${art.is_featured ? 'fill-current text-amber-700' : 'text-gray-400'}`} />
                              <span>{art.is_featured ? 'Headline Aktif' : 'Pin Headline'}</span>
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenEditNews(art)}
                              className="px-2.5 py-1 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Edit</span>
                            </button>

                            {/* Status Toggle / Archive Action */}
                            {art.status === 'published' ? (
                              <button
                                type="button"
                                onClick={() => handleChangeNewsStatus(art, 'archived')}
                                className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                title="Sembunyikan artikel dari publik tanpa menghapusnya"
                              >
                                <Archive className="w-3.5 h-3.5 text-gray-500" />
                                <span>Arsipkan</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleChangeNewsStatus(art, 'published')}
                                className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                                title="Terbitkan artikel ini agar tayang kembali ke publik"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Terbitkan</span>
                              </button>
                            )}

                            {/* Delete Confirmation Button */}
                            <button
                              type="button"
                              onClick={() => setDeleteNewsConfirmId(art)}
                              className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Hapus atau kelola arsip artikel ini"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>


      {/* ─────────────────────────────────────────────────────────────
          MODAL 1: News Editor (Create / Edit Article with Universal Image Optimizer)
      ───────────────────────────────────────────────────────────── */}
      {newsEditorModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in text-left"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingNews) setNewsEditorModalOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#063F35] flex items-center justify-center font-bold">
                  <Newspaper className="w-5 h-5 text-[#2E8068]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#063F35]">
                    {editingNewsId ? 'Edit Berita' : 'Tambah Berita'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {newsJenis === 'tautan'
                      ? 'Bagikan liputan media lain atau unggahan Instagram tentang Festival Tanam Hulu'
                      : 'Publikasikan kabar terbaru aksi pelestarian ke portal publik Festival Tanam Hulu'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNewsEditorModalOpen(false)}
                disabled={savingNews}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="overflow-y-auto flex-1 p-6 space-y-4 text-xs sm:text-sm">
              {/* Jenis berita: tulisan sendiri atau link ke media lain */}
              <div role="tablist" aria-label="Jenis berita" className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-2xl">
                {[
                  ['sendiri', PenLine, 'Tulis sendiri', 'Artikel lengkap di situs, ada kolom komentar'],
                  ['tautan', Link2, 'Dari link media / Instagram', 'Kartu membuka berita asli di tab baru'],
                ].map(([jenis, Ikon, judul, ket]) => (
                  <button
                    key={jenis}
                    type="button"
                    role="tab"
                    aria-selected={newsJenis === jenis}
                    onClick={() => setNewsJenis(jenis)}
                    className={`flex items-start gap-2.5 px-3.5 py-3 rounded-xl text-left transition-all cursor-pointer ${
                      newsJenis === jenis
                        ? 'bg-white shadow-sm ring-1 ring-[#063F35]/15'
                        : 'text-gray-500 hover:bg-white/60'
                    }`}
                  >
                    <Ikon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${newsJenis === jenis ? 'text-[#2E8068]' : 'text-gray-400'}`} />
                    <span>
                      <span className={`block text-xs sm:text-sm font-bold ${newsJenis === jenis ? 'text-[#063F35]' : 'text-gray-600'}`}>{judul}</span>
                      <span className="block text-[11px] text-gray-500 mt-0.5 leading-snug">{ket}</span>
                    </span>
                  </button>
                ))}
              </div>

              {newsJenis === 'tautan' ? (
                /* Link berita asli + isi otomatis */
                <div className="rounded-xl border border-[#2E8068]/25 bg-[#2E8068]/5 p-4 space-y-2.5">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Link berita asli <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={newsFormData.sumber_url}
                      onChange={(e) => setNewsFormData({ ...newsFormData, sumber_url: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAmbilDariTautan();
                        }
                      }}
                      placeholder="https://sumbar.antaranews.com/berita/... atau https://www.instagram.com/p/..."
                      className="flex-1 px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35] text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAmbilDariTautan}
                      disabled={ambilTautan.memuat || !newsFormData.sumber_url.trim()}
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {ambilTautan.memuat ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                      <span>{ambilTautan.memuat ? 'Membaca link…' : 'Ambil dari link'}</span>
                    </button>
                  </div>
                  {ambilTautan.pesan ? (
                    <p
                      role={ambilTautan.jenis === 'galat' ? 'alert' : 'status'}
                      className={`text-[11px] font-semibold px-3 py-2 rounded-lg ${
                        ambilTautan.jenis === 'galat'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {ambilTautan.pesan}
                    </p>
                  ) : (
                    <p className="text-[11px] text-gray-500">
                      Tempel link lalu klik <strong>Ambil dari link</strong>: judul, ringkasan, foto, nama media, dan tanggal terisi otomatis.
                      Instagram biasanya tidak bisa dibaca otomatis; isi datanya secara manual.
                    </p>
                  )}
                </div>
              ) : (
                newsSumberAwal && (
                  <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Berita ini sebelumnya terhubung ke {newsFormData.sumber_nama || newsSumberAwal}. Menyimpan di tab ini menjadikannya
                    tulisan sendiri dan melepas link tersebut.
                  </p>
                )
              )}

              {/* Judul Berita */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Judul {newsJenis === 'tautan' ? 'Berita' : 'Artikel'} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newsFormData.judul}
                  onChange={(e) => setNewsFormData({ ...newsFormData, judul: e.target.value })}
                  placeholder={newsJenis === 'tautan' ? 'Judul sesuai berita aslinya' : 'Contoh: Ratusan Bibit Beringin Ditanam di Hulu Sungai Batang Kuranji'}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl font-bold text-gray-900 text-sm focus:outline-none focus:border-[#063F35] focus:bg-white"
                />
              </div>

              {/* Kategori & Penulis Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-gray-700 uppercase">
                      Kategori Berita <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setCategoryModalOpen(true)}
                      className="text-[11px] text-[#2E8068] hover:underline font-semibold"
                    >
                      + Kelola Kategori
                    </button>
                  </div>
                  <select
                    value={newsFormData.kategori}
                    onChange={(e) => setNewsFormData({ ...newsFormData, kategori: e.target.value })}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35] cursor-pointer"
                  >
                    {newsCategories.map((c) => (
                      <option key={c.id} value={c.nama}>
                        {c.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    {newsJenis === 'tautan' ? 'Penulis / Redaksi Media' : 'Nama Penulis / Redaksi'}
                  </label>
                  <input
                    type="text"
                    value={newsFormData.penulis}
                    onChange={(e) => setNewsFormData({ ...newsFormData, penulis: e.target.value })}
                    placeholder={newsJenis === 'tautan' ? 'Contoh: ANTARA Sumbar' : 'Contoh: Tim Humas Perkumpulan Galapagos'}
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35]"
                  />
                </div>
              </div>

              {newsJenis === 'tautan' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Media</label>
                    <input
                      type="text"
                      value={newsFormData.sumber_nama}
                      onChange={(e) => setNewsFormData({ ...newsFormData, sumber_nama: e.target.value })}
                      placeholder="Contoh: ANTARA Sumbar, Instagram @galapagos"
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Tanggal Terbit</label>
                    <input
                      type="date"
                      value={newsFormData.tanggal_terbit}
                      onChange={(e) => setNewsFormData({ ...newsFormData, tanggal_terbit: e.target.value })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35]"
                    />
                  </div>
                </div>
              )}

              {/* Ringkasan Singkat / Lead */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  {newsJenis === 'tautan' ? (
                    <>Ringkasan di Kartu <span className="text-rose-500">*</span></>
                  ) : (
                    'Ringkasan / Sinopsis Artikel (Excerpt)'
                  )}
                </label>
                <textarea
                  value={newsFormData.ringkasan}
                  onChange={(e) => setNewsFormData({ ...newsFormData, ringkasan: e.target.value })}
                  rows={newsJenis === 'tautan' ? 3 : 2}
                  placeholder={
                    newsJenis === 'tautan'
                      ? 'Ringkasan 1-2 kalimat dengan kata-kata sendiri, tampil di kartu berita...'
                      : 'Ringkasan singkat 1-2 kalimat yang tampil di kartu berita dan pratinjau media sosial...'
                  }
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35] resize-none text-xs leading-relaxed"
                />
              </div>

              {/* Konten Lengkap Berita (hanya tulisan sendiri) */}
              {newsJenis === 'sendiri' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-gray-700 uppercase">
                      Konten Lengkap Berita <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-gray-400">
                      {(newsFormData.konten || '').trim().split(/\s+/).filter(Boolean).length} kata
                    </span>
                  </div>
                  <textarea
                    value={newsFormData.konten}
                    onChange={(e) => setNewsFormData({ ...newsFormData, konten: e.target.value })}
                    rows={10}
                    placeholder="Tulis isi berita secara lengkap di sini. Gunakan paragraf baru dengan menekan Enter dua kali..."
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35] leading-relaxed font-sans text-xs sm:text-sm"
                  />
                </div>
              )}

              {/* Thumbnail / Gambar Sampul */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase">
                    Foto Sampul / Thumbnail Berita
                  </label>

                  <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-gray-300 self-start">
                    <button
                      type="button"
                      onClick={() => setNewsThumbMode('file')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        newsThumbMode === 'file'
                          ? 'bg-[#063F35] text-white shadow-xs'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Unggah File
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewsThumbMode('url')}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        newsThumbMode === 'url'
                          ? 'bg-[#063F35] text-white shadow-xs'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Tautan URL
                    </button>
                  </div>
                </div>

                {newsThumbMode === 'file' ? (
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-dashed border-gray-300 hover:border-[#063F35] rounded-xl cursor-pointer transition-colors group">
                        <Upload className="w-5 h-5 text-gray-400 group-hover:text-[#063F35]" />
                        <span className="text-xs font-semibold text-gray-700 group-hover:text-[#063F35]">
                          Pilih foto (JPG, PNG, WEBP, HEIC dari HP/Kamera)
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleNewsThumbChange}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {optimizingNewsThumb && (
                      <div className="flex items-center gap-2 text-xs text-emerald-700 animate-pulse bg-emerald-50 p-2 rounded-lg">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Mengompresi dan merapikan format foto otomatis untuk performa web terbaik...</span>
                      </div>
                    )}

                    {newsThumbStats && (
                      <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center justify-between">
                        <span>
                          Ukuran awal: <strong>{(newsThumbStats.originalSize / 1024).toFixed(0)} KB</strong> → Terkompres: <strong>{(newsThumbStats.compressedSize / 1024).toFixed(0)} KB</strong>
                        </span>
                        <span className="font-bold bg-emerald-200 px-1.5 py-0.5 rounded text-emerald-900">
                          Hemat {newsThumbStats.compressionRatio}%
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <input
                      type="text"
                      value={newsFormData.gambar_url}
                      onChange={(e) => {
                        setNewsFormData({ ...newsFormData, gambar_url: e.target.value });
                        setNewsThumbPreview(e.target.value);
                      }}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#063F35]"
                    />
                  </div>
                )}

                {/* Pratinjau Thumbnail Terpilih */}
                {(newsThumbPreview || newsFormData.gambar_url) && (
                  <div className="relative w-full sm:w-60 h-32 rounded-lg overflow-hidden border border-gray-200 bg-black/5 mt-2">
                    <img
                      src={newsThumbPreview || getAssetUrl(newsFormData.gambar_url)}
                      alt="Pratinjau Thumbnail"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Opsi Penerbitan & Waktu Baca */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                {/* Waktu Baca */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-gray-700 uppercase">
                      Estimasi Waktu Baca
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const wordCount = (newsFormData.konten || '').trim().split(/\s+/).filter(Boolean).length;
                        const minutes = Math.max(1, Math.ceil(wordCount / 180));
                        setNewsFormData({ ...newsFormData, waktu_baca: `${minutes} menit baca` });
                      }}
                      className="text-[11px] text-emerald-800 hover:underline font-semibold"
                    >
                      ⚡ Hitung Otomatis
                    </button>
                  </div>
                  <input
                    type="text"
                    value={newsFormData.waktu_baca}
                    onChange={(e) => setNewsFormData({ ...newsFormData, waktu_baca: e.target.value })}
                    placeholder="Contoh: 3 menit baca"
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#063F35]"
                  />
                </div>

                {/* Status Publikasi */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Status Publikasi
                  </label>
                  <select
                    value={newsFormData.status}
                    onChange={(e) => setNewsFormData({ ...newsFormData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#063F35] cursor-pointer"
                  >
                    <option value="published">Diterbitkan (Langsung Live)</option>
                    <option value="draft">Simpan sebagai Draf</option>
                    <option value="archived">Arsipkan</option>
                  </select>
                </div>

                {/* Checkbox Headline / Featured */}
                <div className="sm:col-span-2 pt-2 border-t border-gray-200">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(newsFormData.is_featured)}
                      onChange={(e) =>
                        setNewsFormData({ ...newsFormData, is_featured: e.target.checked ? 1 : 0 })
                      }
                      className="w-4 h-4 text-[#063F35] rounded border-gray-300 focus:ring-[#063F35]"
                    />
                    <span className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <Pin className="w-3.5 h-3.5 text-amber-500 fill-current" />
                      <span>Sematkan sebagai Berita Utama / Headline di Halaman Depan & Berita</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50 flex items-center justify-between flex-shrink-0">
              <button
                type="button"
                onClick={() => setNewsEditorModalOpen(false)}
                disabled={savingNews}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Batal
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveNews('draft')}
                  disabled={savingNews}
                  className="px-4 py-2 bg-white hover:bg-gray-100 text-gray-800 border border-gray-300 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Simpan Draf
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveNews('published')}
                  disabled={savingNews || optimizingNewsThumb}
                  className="flex items-center gap-1.5 px-5 py-2 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {savingNews ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingNewsId ? 'Simpan Perubahan' : 'Terbitkan'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 2: Category Management Modal
      ───────────────────────────────────────────────────────────── */}
      {categoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in text-left"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingCategory) setCategoryModalOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#063F35] flex items-center justify-center font-bold">
                  <Tag className="w-4 h-4 text-[#2E8068]" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#063F35]">Kelola Kategori Berita</h3>
                  <p className="text-xs text-gray-500">Kategori membantu pengunjung memfilter artikel berita</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1 p-6 space-y-5 text-xs sm:text-sm">
              {/* Form Input Kategori Baru / Edit */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <span className="font-bold text-gray-800 text-xs block uppercase">
                  {editingCategoryId ? '✏️ Edit Kategori' : '➕ Tambah Kategori Baru'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                      Nama Kategori
                    </label>
                    <input
                      type="text"
                      value={categoryForm.nama}
                      onChange={(e) => setCategoryForm({ ...categoryForm, nama: e.target.value })}
                      placeholder="Contoh: Edukasi, Aksi Lapangan"
                      className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#063F35]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                      Warna Badge
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={categoryForm.warna_badge}
                        onChange={(e) => setCategoryForm({ ...categoryForm, warna_badge: e.target.value })}
                        className="w-9 h-8 p-0.5 rounded border border-gray-300 cursor-pointer bg-white"
                      />
                      <input
                        type="text"
                        value={categoryForm.warna_badge}
                        onChange={(e) => setCategoryForm({ ...categoryForm, warna_badge: e.target.value })}
                        className="flex-1 px-2.5 py-1.5 bg-white border border-gray-300 rounded-lg font-mono text-xs text-gray-800 uppercase"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Deskripsi Singkat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={categoryForm.deskripsi}
                    onChange={(e) => setCategoryForm({ ...categoryForm, deskripsi: e.target.value })}
                    placeholder="Deskripsi tema artikel kategori ini"
                    className="w-full px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#063F35]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  {editingCategoryId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategoryId(null);
                        setCategoryForm({ nama: '', deskripsi: '', warna_badge: '#2E8068' });
                      }}
                      className="px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs font-semibold"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveCategory}
                    disabled={savingCategory}
                    className="px-4 py-1.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] font-bold rounded-lg text-xs transition-all active:scale-95 disabled:opacity-50"
                  >
                    {savingCategory ? 'Menyimpan...' : editingCategoryId ? 'Simpan Perubahan' : 'Tambah Kategori'}
                  </button>
                </div>
              </div>

              {/* Daftar Kategori */}
              <div>
                <span className="font-bold text-gray-800 text-xs block uppercase mb-2">
                  Daftar Kategori Terdaftar ({newsCategories.length})
                </span>
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden bg-white">
                  {newsCategories.map((c) => (
                    <div key={c.id} className="p-3 flex items-center justify-between gap-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white uppercase"
                          style={{ backgroundColor: c.warna_badge || '#2E8068' }}
                        >
                          {c.nama}
                        </span>
                        {c.deskripsi && (
                          <span className="text-xs text-gray-500 hidden sm:inline">• {c.deskripsi}</span>
                        )}
                        <span className="text-[11px] text-gray-400 font-mono">
                          ({c.jumlah_berita || 0} artikel)
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategoryId(c.id);
                            setCategoryForm({
                              nama: c.nama,
                              deskripsi: c.deskripsi || '',
                              warna_badge: c.warna_badge || '#2E8068',
                            });
                          }}
                          className="p-1 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded"
                          title="Edit kategori"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(c.id, c.nama)}
                          className="p-1 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="Hapus kategori"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setCategoryModalOpen(false)}
                className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 3: Reader Live Preview Modal
      ───────────────────────────────────────────────────────────── */}
      {previewNewsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs animate-fade-in text-left"
          onClick={() => setPreviewNewsModal(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs bg-[#063F35] text-[#F4B91F] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Pratinjau Pembaca Publik
                </span>
                <span className="text-xs text-gray-500 hidden sm:inline">• Sesuai tampilan web publik</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewNewsModal(null)}
                className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto flex-1 p-6 sm:p-8 space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider"
                    style={{ backgroundColor: previewNewsModal.kategori_warna || '#2E8068' }}
                  >
                    {previewNewsModal.kategori || 'Berita'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(previewNewsModal.created_at)}
                  </span>
                  {previewNewsModal.waktu_baca && (
                    <span className="text-xs text-gray-400">• {previewNewsModal.waktu_baca}</span>
                  )}
                  {Boolean(previewNewsModal.is_featured) && (
                    <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      📌 Berita Utama
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-gray-900 leading-tight">
                  {previewNewsModal.judul}
                </h1>

                <p className="text-xs text-gray-500">
                  Ditulis oleh: <strong className="text-gray-800">{previewNewsModal.penulis || 'Redaksi'}</strong>
                </p>
              </div>

              {/* Cover Photo */}
              <div className="w-full h-64 sm:h-80 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
                <img
                  src={getAssetUrl(previewNewsModal.gambar_url) || 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200&auto=format&fit=crop&q=80'}
                  alt={previewNewsModal.judul}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Excerpt */}
              {previewNewsModal.ringkasan && (
                <div className="p-4 rounded-xl bg-emerald-50/60 border-l-4 border-[#2E8068] text-gray-800 font-medium text-sm leading-relaxed italic">
                  "{previewNewsModal.ringkasan}"
                </div>
              )}

              {/* Content Body */}
              <div className="text-gray-800 text-sm sm:text-base leading-relaxed space-y-4">
                {(previewNewsModal.konten || '').split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  const targetArt = previewNewsModal;
                  setPreviewNewsModal(null);
                  handleOpenEditNews(targetArt);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-xl text-xs transition-colors"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit Artikel Ini</span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewNewsModal(null)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-xl text-xs transition-colors"
              >
                Tutup Pratinjau
              </button>
            </div>
          </div>
        </div>
      )}

      {komentarModalArt && (
        <KomentarAdminModal
          article={komentarModalArt}
          token={token}
          onClose={tutupKomentarModal}
          onJumlah={(n) => perbaruiJumlahKomentar(komentarModalArt.id, n)}
        />
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL 4: Delete / Archive Confirmation Modal
      ───────────────────────────────────────────────────────────── */}
      {deleteNewsConfirmId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-fade-in text-left"
          onClick={() => setDeleteNewsConfirmId(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h4 className="text-base font-bold text-gray-900">Hapus atau Arsipkan Berita?</h4>
              <p className="text-xs text-gray-600">
                Anda memilih artikel: <strong className="text-gray-900">"{deleteNewsConfirmId.judul}"</strong>
              </p>
              <p className="text-[11px] text-gray-500 pt-1">
                Pilih <strong>Arsipkan</strong> untuk menyembunyikan artikel dari publik tanpa menghapusnya, atau <strong>Hapus Permanen</strong> untuk menghapusnya selamanya dari database.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteNewsConfirmId(null)}
                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => handleDeleteNews(deleteNewsConfirmId.id, false)}
                className="flex-1 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Arsipkan</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteNews(deleteNewsConfirmId.id, true)}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Permanen</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

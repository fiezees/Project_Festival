import React, { useState, useEffect } from 'react';
import { 
  Lock, User, LogOut, Search, Filter, RefreshCw, 
  FileText, Download, CheckCircle2, Clock, XCircle, AlertCircle, 
  Trash2, Eye, ExternalLink, ArrowLeft, Mail,
  MessageCircle, X, FileSpreadsheet, CheckSquare, Save, ChevronDown,
  Database, Key, Users, Sprout, Check, Copy, Compass, AlertTriangle,
  Newspaper, Pin, Archive, Plus, Edit, BookOpen, Upload, Tag
} from 'lucide-react';
import { 
  adminLogin, getAdminProposals, updateProposalStatus, 
  deleteProposal, fetchProposalPreviewBlobUrl, downloadProposalFile,
  updateProposalNotes, bulkUpdateProposalStatus, downloadDatabaseBackup,
  generateTeamAccount, getAdminTeams, getAdminPlantingPoints, verifyPlantingPoint,
  getAssetUrl,
  getAdminNews, createAdminNews, updateAdminNews, updateAdminNewsStatus,
  toggleAdminNewsFeature, deleteAdminNews, uploadAdminNewsImage,
  getNewsCategories, createAdminNewsCategory, updateAdminNewsCategory, deleteAdminNewsCategory
} from '../services/api';
import { validatePointGeofence } from '../utils/geofence';
import { optimizeImageForWeb } from '../utils/imageOptimizer';

// Dynamic WhatsApp Templates by Status (Energik, Natural, & Rapi)
function getWhatsAppTemplate(proposal, type = null) {
  if (!proposal) return '';
  const ketua = proposal.nama_ketua || 'Kak';
  const tim = proposal.nama_tim || '';
  const regId = proposal.nomor_registrasi || '-';
  const st = type || (proposal.status || 'Menunggu');

  switch (st) {
    case 'Diterima':
      return `*KONFIRMASI PENDAFTARAN: DITERIMA*\n*Festival Tanam Hulu 2026 — Perkumpulan Galapagos*\n\nHalo Kak *${ketua}* & tim *"${tim}"*,\n\nSelamat! Setelah verifikasi kelengkapan berkas oleh panitia, pendaftaran tim Anda (No. Reg: *${regId}*) dinyatakan *DITERIMA* untuk mengikuti Festival Tanam Hulu 2026.\n\nMohon konfirmasi kesiapan tim Anda untuk tahap persiapan aksi lapangan dan technical meeting berikutnya. Terima kasih atas partisipasi dan komitmennya menjaga hulu sungai kita.\n\nSalam lestari,\n*Panitia Festival Tanam Hulu 2026*`;
    case 'Ditinjau':
      return `*INFORMASI VERIFIKASI BERKAS*\n*Festival Tanam Hulu 2026 — Perkumpulan Galapagos*\n\nHalo Kak *${ketua}* dari tim *"${tim}"*,\n\nBerkas pendaftaran tim Anda (No. Reg: *${regId}*) sedang diperiksa kelengkapannya oleh panitia.\n\nMohon pastikan kontak WhatsApp ini tetap aktif apabila panitia memerlukan informasi tambahan.\n\nSalam lestari,\n*Panitia Festival Tanam Hulu 2026*`;
    case 'Ditolak':
      return `*PEMBERITAHUAN STATUS PENDAFTARAN*\n*Festival Tanam Hulu 2026 — Perkumpulan Galapagos*\n\nHalo Kak *${ketua}* & seluruh tim *"${tim}"*,\n\nTerima kasih atas partisipasi tim Anda melalui pendaftaran No. Reg: *${regId}*. Setelah pemeriksaan persyaratan, pendaftaran tim Anda belum dapat diterima pada periode ini.\n\nMari terus bergerak bersama menjaga kelestarian lingkungan dan bumi kita.\n\nSalam lestari,\n*Panitia Festival Tanam Hulu 2026*`;
    case 'Revisi':
      return `*KONFIRMASI KELENGKAPAN BERKAS*\n*Festival Tanam Hulu 2026 — Perkumpulan Galapagos*\n\nHalo Kak *${ketua}* dari tim *"${tim}"*,\n\nTerkait pendaftaran tim Anda (No. Reg: *${regId}*), terdapat beberapa data atau berkas yang perlu dikonfirmasi atau dilengkapi.\n\nMohon membalas pesan ini agar panitia dapat memandu proses penyesuaian berkasnya. Terima kasih banyak.\n\nSalam hangat,\n*Panitia Festival Tanam Hulu 2026*`;
    default:
      return `Halo Kak *${ketua}* dari tim *"${tim}"*,\n\nKami dari Panitia Festival Tanam Hulu 2026 ingin mengonfirmasi terkait pendaftaran proposal tim Anda (No. Reg: *${regId}*). Mohon informasikan jika pesan ini telah diterima. Terima kasih.\n\nSalam lestari,\n*Panitia Festival Tanam Hulu 2026*`;
  }
}

// Helper to format WhatsApp URL with country code & dynamic template
function getWhatsAppLink(phone, proposal = null, templateType = null) {
  if (!phone) return '#';
  let cleaned = String(phone).replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  }
  
  const msg = proposal ? getWhatsAppTemplate(proposal, templateType) : '';
  return `https://wa.me/${cleaned}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
}

// Helper to format Email mailto link with pre-filled subject and body
function getEmailMailto(email, proposal = null) {
  if (!email) return '#';
  let subject = 'Festival Tanam Hulu 2026 - Konfirmasi Pendaftaran Proposal';
  let body = '';
  
  if (proposal) {
    subject = `[Festival Tanam Hulu 2026] Pendaftaran Proposal: ${proposal.nama_tim || ''} (${proposal.nomor_registrasi || ''})`;
    body = `Halo ${proposal.nama_ketua || 'Ketua Tim'},\n\nTerima kasih telah mendaftarkan proposal untuk Tim "${proposal.nama_tim || ''}" dalam ajang Festival Tanam Hulu 2026.\n\nDetail Pendaftaran:\n- Nomor Registrasi : ${proposal.nomor_registrasi || '-'}\n- Nama Tim         : ${proposal.nama_tim || '-'}\n- Status Saat Ini   : ${proposal.status || 'Menunggu'}\n\nJika ada dokumen perbaikan atau informasi yang ingin dikonfirmasi, silakan membalas email ini.\n\nSalam lestari,\nPanitia Festival Tanam Hulu 2026`;
  }
  
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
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
  const [proposals, setProposals] = useState([]);
  const [stats, setStats] = useState({ total: 0, menunggu: 0, ditinjau: 0, diterima: 0, ditolak: 0 });
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // Detail Modal & Preview Modal state
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [previewPdfProposal, setPreviewPdfProposal] = useState(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState('');
  const [previewBlobLoading, setPreviewBlobLoading] = useState(false);
  const [previewBlobError, setPreviewBlobError] = useState('');
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  // Bulk actions & Admin internal notes
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStatusUpdating, setBulkStatusUpdating] = useState(false);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [backingUp, setBackingUp] = useState(false);

  // Admin Tabs: 'proposals' | 'teams' | 'curation'
  const [activeAdminTab, setActiveAdminTab] = useState('proposals');

  // Team Account Generation State
  const [teamModalProposal, setTeamModalProposal] = useState(null);
  const [generatedAccount, setGeneratedAccount] = useState(null);
  const [generatingAccount, setGeneratingAccount] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  // Teams list tab state
  const [adminTeamsList, setAdminTeamsList] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  // Planting points curation tab state
  const [adminPointsList, setAdminPointsList] = useState([]);
  const [loadingAdminPoints, setLoadingAdminPoints] = useState(false);
  const [pointsFilter, setPointsFilter] = useState('Semua');
  const [verifyingPointId, setVerifyingPointId] = useState(null);
  const [previewCurPhoto, setPreviewCurPhoto] = useState(null);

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
    kategori: 'Persiapan',
    penulis: '',
    gambar_url: '',
    waktu_baca: '',
    status: 'published',
    is_featured: 0,
  });
  const [newsThumbFile, setNewsThumbFile] = useState(null);
  const [newsThumbPreview, setNewsThumbPreview] = useState('');
  const [newsThumbMode, setNewsThumbMode] = useState('file'); // 'file' | 'url'
  const [optimizingNewsThumb, setOptimizingNewsThumb] = useState(false);
  const [newsThumbStats, setNewsThumbStats] = useState(null);
  const [savingNews, setSavingNews] = useState(false);

  // News Category Management Modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ nama: '', deskripsi: '', warna_badge: '#2E8068' });
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [savingCategory, setSavingCategory] = useState(false);

  // Live Article Reader Preview Modal & Delete
  const [previewNewsModal, setPreviewNewsModal] = useState(null);
  const [deleteNewsConfirmId, setDeleteNewsConfirmId] = useState(null);

  // Close export dropdown when clicking outside
  useEffect(() => {
    if (!exportDropdownOpen) return;
    const handleOutsideClick = () => setExportDropdownOpen(false);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [exportDropdownOpen]);

  // Helper to open detail modal and sync note
  const handleOpenDetail = (item) => {
    setSelectedProposal(item);
    setAdminNoteInput(item.catatan_admin || '');
  };

  // Helper to open PDF preview modal and sync note
  const handleOpenPreview = (item) => {
    setPreviewPdfProposal(item);
    setAdminNoteInput(item.catatan_admin || '');
  };

  // Load authenticated blob URL for PDF preview and clean up on close/change
  useEffect(() => {
    let active = true;
    let currentBlobUrl = '';

    if (!previewPdfProposal || !token) {
      setPreviewBlobUrl('');
      setPreviewBlobError('');
      setPreviewBlobLoading(false);
      return;
    }

    const fileName = (previewPdfProposal.nama_file || previewPdfProposal.file_path || '').toLowerCase();
    if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      setPreviewBlobUrl('');
      setPreviewBlobError('');
      setPreviewBlobLoading(false);
      return;
    }

    setPreviewBlobLoading(true);
    setPreviewBlobError('');
    fetchProposalPreviewBlobUrl(token, previewPdfProposal.id)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        currentBlobUrl = url;
        setPreviewBlobUrl(url);
      })
      .catch((err) => {
        if (active) setPreviewBlobError(err.message || 'Gagal memuat pratinjau berkas.');
      })
      .finally(() => {
        if (active) setPreviewBlobLoading(false);
      });

    return () => {
      active = false;
      if (currentBlobUrl) URL.revokeObjectURL(currentBlobUrl);
    };
  }, [previewPdfProposal?.id, token]);

  const handleDownloadProposal = async (item) => {
    if (!item || !token) return;
    try {
      await downloadProposalFile(token, item.id, item.nama_file || `proposal_${item.id}.pdf`);
    } catch (err) {
      alert(err.message || 'Gagal mengunduh berkas proposal.');
    }
  };

  // Handle ESC key to close open modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (previewNewsModal) setPreviewNewsModal(null);
        else if (newsEditorModalOpen) setNewsEditorModalOpen(false);
        else if (categoryModalOpen) setCategoryModalOpen(false);
        else if (deleteNewsConfirmId) setDeleteNewsConfirmId(null);
        else if (previewCurPhoto) setPreviewCurPhoto(null);
        else if (teamModalProposal) setTeamModalProposal(null);
        else if (previewPdfProposal) setPreviewPdfProposal(null);
        else if (selectedProposal) setSelectedProposal(null);
        else if (deleteConfirmId) setDeleteConfirmId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    previewNewsModal, newsEditorModalOpen, categoryModalOpen, deleteNewsConfirmId,
    previewCurPhoto, teamModalProposal, previewPdfProposal, selectedProposal, deleteConfirmId
  ]);

  const handleLogout = () => {
    setToken('');
    setAdminUser(null);
    localStorage.removeItem('fth_admin_token');
    localStorage.removeItem('fth_admin_user');
  };

  const fetchProposals = async (customQuery = null) => {
    setLoadingData(true);
    setDataError('');
    try {
      const q = customQuery !== null ? customQuery : searchQuery;
      const res = await getAdminProposals(token, { q, status: statusFilter });
      setProposals(res.data || []);
      if (res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Fetch proposals error:', err);
      if (err.status === 401) {
        handleLogout();
        setLoginError('Sesi login telah berakhir. Silakan masuk kembali.');
      } else {
        setDataError(err.message || 'Gagal memuat data pendaftar.');
      }
    } finally {
      setLoadingData(false);
    }
  };

  // Fetch admin teams
  const fetchAdminTeams = async () => {
    setLoadingTeams(true);
    try {
      const res = await getAdminTeams(token);
      setAdminTeamsList(res.data || []);
    } catch (err) {
      console.error('Fetch teams error:', err);
    } finally {
      setLoadingTeams(false);
    }
  };

  // Fetch curation points
  const fetchAdminPoints = async (status = '') => {
    setLoadingAdminPoints(true);
    try {
      const res = await getAdminPlantingPoints(token, status === 'Semua' ? '' : status);
      setAdminPointsList(res.data || []);
    } catch (err) {
      console.error('Fetch admin points error:', err);
    } finally {
      setLoadingAdminPoints(false);
    }
  };

  // Load proposals when logged in or filters change
  useEffect(() => {
    if (token) {
      fetchProposals();
    }
  }, [token, statusFilter]);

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
      if (activeAdminTab === 'teams') {
        fetchAdminTeams();
      } else if (activeAdminTab === 'curation') {
        fetchAdminPoints(pointsFilter);
      } else if (activeAdminTab === 'news') {
        fetchAdminNews();
        fetchAdminNewsCategories();
      }
    }
  }, [token, activeAdminTab, pointsFilter, newsFilterStatus, newsFilterCategory, newsSearchQuery]);

  // Open Create News Modal
  const handleOpenCreateNews = () => {
    setEditingNewsId(null);
    setNewsFormData({
      judul: '',
      ringkasan: '',
      konten: '',
      kategori: newsCategories[0]?.nama || 'Persiapan',
      penulis: adminUser?.nama_lengkap || 'Admin Redaksi',
      gambar_url: '',
      waktu_baca: '',
      status: 'published',
      is_featured: 0,
    });
    setNewsThumbFile(null);
    setNewsThumbPreview('');
    setNewsThumbStats(null);
    setNewsThumbMode('file');
    setNewsEditorModalOpen(true);
  };

  // Open Edit News Modal
  const handleOpenEditNews = (article) => {
    setEditingNewsId(article.id);
    setNewsFormData({
      judul: article.judul || '',
      ringkasan: article.ringkasan || '',
      konten: article.konten || '',
      kategori: article.kategori || 'Persiapan',
      penulis: article.penulis || adminUser?.nama_lengkap || 'Admin Redaksi',
      gambar_url: article.gambar_url || '',
      waktu_baca: article.waktu_baca || '',
      status: article.status || 'published',
      is_featured: article.is_featured || 0,
    });
    setNewsThumbFile(null);
    setNewsThumbPreview(article.gambar_url ? getAssetUrl(article.gambar_url) : '');
    setNewsThumbStats(null);
    setNewsThumbMode(article.gambar_url?.startsWith('http') ? 'url' : 'file');
    setNewsEditorModalOpen(true);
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
    if (!newsFormData.judul.trim()) {
      alert('Judul berita wajib diisi.');
      return;
    }
    if (!newsFormData.konten.trim()) {
      alert('Konten berita wajib diisi.');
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
        gambar_url: finalImageUrl,
        status: finalStatus,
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

  // Open team account generator modal
  const handleOpenTeamModal = async (proposal) => {
    setTeamModalProposal(proposal);
    setGeneratedAccount(null);
    setCopiedAccount(false);
    setGeneratingAccount(true);

    try {
      const res = await generateTeamAccount(token, proposal.id);
      setGeneratedAccount(res.team);
    } catch (err) {
      alert(`Gagal membuat akun tim: ${err.message}`);
      setTeamModalProposal(null);
    } finally {
      setGeneratingAccount(false);
    }
  };

  // Verify planting point
  const handleVerifyPoint = async (pointId, newStatus, note = '') => {
    setVerifyingPointId(pointId);
    try {
      await verifyPlantingPoint(token, pointId, newStatus, note);
      setAdminPointsList((prev) =>
        prev.map((pt) =>
          pt.id === pointId
            ? { ...pt, status_verifikasi: newStatus, catatan_verifikasi: note || null }
            : pt
        )
      );
      showNotification(`Titik penanaman berhasil diverifikasi menjadi "${newStatus}".`);
    } catch (err) {
      alert(`Gagal verifikasi titik tanam: ${err.message}`);
    } finally {
      setVerifyingPointId(null);
    }
  };

  // Save admin internal notes
  const handleSaveAdminNote = async (proposalId) => {
    if (!proposalId) return;
    setIsSavingNote(true);
    try {
      await updateProposalNotes(token, proposalId, adminNoteInput);
      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? { ...p, catatan_admin: adminNoteInput } : p))
      );
      if (selectedProposal && selectedProposal.id === proposalId) {
        setSelectedProposal((prev) => ({ ...prev, catatan_admin: adminNoteInput }));
      }
      if (previewPdfProposal && previewPdfProposal.id === proposalId) {
        setPreviewPdfProposal((prev) => ({ ...prev, catatan_admin: adminNoteInput }));
      }
      showNotification('Catatan reviewer berhasil disimpan.');
    } catch (err) {
      alert(`Gagal menyimpan catatan: ${err.message}`);
    } finally {
      setIsSavingNote(false);
    }
  };

  // Bulk row selection
  const toggleSelectAll = () => {
    if (selectedIds.length === proposals.length && proposals.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(proposals.map((p) => p.id));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Ubah status ${selectedIds.length} proposal terpilih menjadi "${newStatus}"?`)) return;

    setBulkStatusUpdating(true);
    try {
      await bulkUpdateProposalStatus(token, selectedIds, newStatus);
      setProposals((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: newStatus } : p))
      );
      fetchProposals();
      showNotification(`Berhasil mengubah status ${selectedIds.length} proposal menjadi "${newStatus}".`);
      setSelectedIds([]);
    } catch (err) {
      alert(`Gagal mengubah status massal: ${err.message}`);
    } finally {
      setBulkStatusUpdating(false);
    }
  };

  // Helper to escape HTML characters for XML/Spreadsheet
  const escapeHtml = (val) => {
    if (val === null || val === undefined) return '-';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // Export to Native Excel (.xls) - Formats cleanly into separate columns in WPS Office & MS Excel
  const handleExportExcel = (onlySelected = false) => {
    const list = onlySelected
      ? proposals.filter((p) => selectedIds.includes(p.id))
      : proposals;

    if (!list || list.length === 0) {
      alert('Tidak ada data pendaftaran untuk diekspor.');
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const dateFormatted = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const getStatusStyle = (status) => {
      switch (status) {
        case 'Diterima':
          return 'background-color: #dcfce7; color: #166534; font-weight: bold; text-align: center;';
        case 'Ditinjau':
          return 'background-color: #e0f2fe; color: #075985; font-weight: bold; text-align: center;';
        case 'Ditolak':
          return 'background-color: #ffe4e6; color: #9f1239; font-weight: bold; text-align: center;';
        default:
          return 'background-color: #fef3c7; color: #92400e; font-weight: bold; text-align: center;';
      }
    };

    const tableRows = list
      .map(
        (item, index) => `
        <tr>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px 8px;">${index + 1}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px 8px; mso-number-format: '\\@'; font-weight: bold; color: #063F35;">${escapeHtml(item.nomor_registrasi)}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px; font-weight: 600;">${escapeHtml(item.nama_tim)}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px;">${escapeHtml(item.nama_ketua)}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px; color: #1e40af;">${escapeHtml(item.email)}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px 8px; mso-number-format: '\\@'; font-weight: 500;">${escapeHtml(item.telepon)}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px; ${getStatusStyle(item.status)}">${escapeHtml(item.status)}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px; color: #475569;">${escapeHtml(item.nama_file || '-')}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px;">${escapeHtml(item.catatan || '-')}</td>
          <td style="border: 1px solid #cbd5e1; padding: 6px 8px; background-color: #fafaf9;">${escapeHtml(item.catatan_admin || '-')}</td>
          <td style="text-align: center; border: 1px solid #cbd5e1; padding: 6px 8px; font-size: 9pt; color: #64748b;">${escapeHtml(formatDate(item.created_at))}</td>
        </tr>`
      )
      .join('');

    const excelTemplate = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Data Pendaftar Festival</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          body { font-family: Calibri, 'Segoe UI', Arial, sans-serif; }
          table { border-collapse: collapse; width: 100%; }
          th {
            background-color: #063F35;
            color: #ffffff;
            font-weight: bold;
            font-size: 10.5pt;
            padding: 9px 10px;
            border: 1px solid #042822;
            text-align: left;
          }
          th.center { text-align: center; }
          td {
            font-size: 9.5pt;
            font-family: Calibri, 'Segoe UI', Arial, sans-serif;
            vertical-align: middle;
          }
        </style>
      </head>
      <body>
        <table>
          <thead>
            <tr>
              <th colspan="11" style="background-color: #063F35; color: #F4B91F; font-size: 13pt; font-weight: bold; padding: 12px; text-align: center; border: 1px solid #042822;">
                FESTIVAL POHON RIAU 2026 - REKAPITULASI PENDAFTARAN &amp; PROPOSAL
              </th>
            </tr>
            <tr>
              <td colspan="11" style="background-color: #f1f5f9; font-size: 9pt; color: #475569; padding: 6px 10px; border: 1px solid #cbd5e1; font-style: italic;">
                Waktu Unduh: ${dateFormatted} WIB | Total: ${list.length} Tim Pendaftar | Filter: ${statusFilter}
              </td>
            </tr>
            <tr>
              <th class="center" style="width: 45px;">No</th>
              <th class="center" style="width: 140px;">No. Registrasi</th>
              <th style="width: 200px;">Nama Tim</th>
              <th style="width: 160px;">Nama Ketua</th>
              <th style="width: 220px;">Email Kontak</th>
              <th class="center" style="width: 140px;">No. WhatsApp</th>
              <th class="center" style="width: 110px;">Status</th>
              <th style="width: 210px;">Nama File Proposal</th>
              <th style="width: 230px;">Catatan Pendaftar</th>
              <th style="width: 230px;">Catatan Reviewer / Admin</th>
              <th class="center" style="width: 150px;">Waktu Pendaftaran</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelTemplate], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Pendaftar_Festival_Pohon_${todayStr}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification(`Berhasil mengekspor ${list.length} data pendaftar ke file Excel (.xls).`);
  };

  // Export to CSV with semicolon separator and UTF-8 BOM (Windows Indonesian locale compatible)
  const handleExportCsv = (onlySelected = false) => {
    const list = onlySelected
      ? proposals.filter((p) => selectedIds.includes(p.id))
      : proposals;

    if (!list || list.length === 0) {
      alert('Tidak ada data pendaftaran untuk diekspor.');
      return;
    }

    const headers = [
      'No',
      'No. Registrasi',
      'Nama Tim',
      'Nama Ketua',
      'Email Kontak',
      'No. WhatsApp / Telepon',
      'Status Pendaftaran',
      'Nama File Proposal',
      'Catatan Pendaftar',
      'Catatan Reviewer / Admin',
      'Waktu Pendaftaran',
    ];

    const escapeCsv = (val, forceText = false) => {
      if (val === null || val === undefined) return '""';
      const clean = String(val).replace(/"/g, '""');
      if (forceText) {
        return `="""${clean}"""`;
      }
      return `"${clean}"`;
    };

    const csvRows = [
      'sep=;',
      headers.map((h) => `"${h}"`).join(';'),
      ...list.map((item, index) =>
        [
          index + 1,
          escapeCsv(item.nomor_registrasi, true),
          escapeCsv(item.nama_tim),
          escapeCsv(item.nama_ketua),
          escapeCsv(item.email),
          escapeCsv(item.telepon, true),
          escapeCsv(item.status),
          escapeCsv(item.nama_file || '-'),
          escapeCsv(item.catatan || '-'),
          escapeCsv(item.catatan_admin || '-'),
          escapeCsv(formatDate(item.created_at)),
        ].join(';')
      ),
    ];

    const csvContent = '\uFEFF' + csvRows.join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Pendaftar_Festival_Pohon_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification(`Berhasil mengekspor ${list.length} data pendaftar ke file CSV (Pemisah Titik Koma).`);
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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProposals();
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

  const handleFillDemoCreds = () => {
    setLoginForm({ username: 'admin', password: 'adminfestival2026' });
  };

  const handleStatusChange = async (proposalId, newStatus) => {
    setStatusUpdatingId(proposalId);
    setActionSuccessMsg('');
    try {
      await updateProposalStatus(token, proposalId, newStatus);
      // Update locally
      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? { ...p, status: newStatus } : p))
      );
      if (selectedProposal && selectedProposal.id === proposalId) {
        setSelectedProposal((prev) => ({ ...prev, status: newStatus }));
      }
      if (previewPdfProposal && previewPdfProposal.id === proposalId) {
        setPreviewPdfProposal((prev) => ({ ...prev, status: newStatus }));
      }
      // Refresh stats
      fetchProposals();
      showNotification(`Status pendaftaran berhasil diubah menjadi "${newStatus}"`);
    } catch (err) {
      alert(`Gagal mengubah status: ${err.message}`);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const handleDelete = async (proposalId) => {
    try {
      await deleteProposal(token, proposalId);
      setProposals((prev) => prev.filter((p) => p.id !== proposalId));
      if (selectedProposal && selectedProposal.id === proposalId) {
        setSelectedProposal(null);
      }
      if (previewPdfProposal && previewPdfProposal.id === proposalId) {
        setPreviewPdfProposal(null);
      }
      setDeleteConfirmId(null);
      fetchProposals();
      showNotification('Data pendaftaran berhasil dihapus');
    } catch (err) {
      alert(`Gagal menghapus pendaftaran: ${err.message}`);
    }
  };

  const showNotification = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(''), 4000);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Diterima':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Diterima
          </span>
        );
      case 'Ditinjau':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300">
            <Clock className="w-3.5 h-3.5" />
            Ditinjau
          </span>
        );
      case 'Ditolak':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5" />
            Ditolak
          </span>
        );
      case 'Menunggu':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5" />
            Menunggu
          </span>
        );
    }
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
              Masuk untuk mengelola pendaftar & dokumen proposal Festival Tanam Hulu 2026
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

          {/* Quick Demo Credentials Helper */}
          <div className="bg-[#F7F5EF] border border-[#e5e7eb] rounded-xl p-4 text-xs text-gray-600 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#063F35]">Akun Pengelola Bawaan:</span>
              <button
                type="button"
                onClick={handleFillDemoCreds}
                className="text-xs text-[#2E8068] hover:text-[#063F35] font-bold underline cursor-pointer"
              >
                Gunakan Otomatis
              </button>
            </div>
            <div className="font-mono text-[11px] bg-white p-2 rounded border border-gray-200">
              Username: <span className="font-bold text-[#063F35]">admin</span> | Password: <span className="font-bold text-[#063F35]">adminfestival2026</span>
            </div>
          </div>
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
                  Data Pendaftar &amp; Berkas Proposal Tim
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

        {/* Navigation Tabs (Proposals / Teams / Curation) */}
        <div className="flex items-center gap-2 border-b border-gray-200 pb-2 overflow-x-auto text-xs sm:text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveAdminTab('proposals')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeAdminTab === 'proposals'
                ? 'bg-[#063F35] text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 bg-white border border-gray-200'
            }`}
          >
            <FileText className="w-4 h-4 text-[#F4B91F]" />
            <span>Proposal Pendaftar</span>
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-mono">
              {stats.total}
            </span>
          </button>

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
            <span>Akun 10 Tim Penanam</span>
            {adminTeamsList.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-white/20 text-white font-mono">
                {adminTeamsList.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveAdminTab('curation')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
              activeAdminTab === 'curation'
                ? 'bg-[#063F35] text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 bg-white border border-gray-200'
            }`}
          >
            <Sprout className="w-4 h-4 text-[#F4B91F]" />
            <span>Verifikasi Titik Tanam</span>
            {adminPointsList.filter((p) => p.status_verifikasi === 'pending').length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] bg-amber-400 text-amber-950 font-mono font-bold animate-pulse">
                {adminPointsList.filter((p) => p.status_verifikasi === 'pending').length} Baru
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

        {/* TAB 1: PROPOSALS */}
        {activeAdminTab === 'proposals' && (
          <div className="space-y-6">
        {/* Stats Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          
          <div 
            onClick={() => setStatusFilter('Semua')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'Semua' 
                ? 'bg-white border-[#063F35] shadow-md ring-2 ring-[#063F35]/20' 
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs font-semibold text-gray-500 uppercase">Total Pendaftar</div>
            <div className="text-2xl font-black text-[#063F35] mt-1">{stats.total}</div>
            <div className="text-[11px] text-gray-400 mt-1">Semua Proposal Masuk</div>
          </div>

          <div 
            onClick={() => setStatusFilter('Menunggu')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'Menunggu' 
                ? 'bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20' 
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs font-semibold text-amber-600 uppercase flex items-center justify-between">
              <span>Menunggu</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-amber-700 mt-1">{stats.menunggu}</div>
            <div className="text-[11px] text-gray-400 mt-1">Perlu diverifikasi</div>
          </div>

          <div 
            onClick={() => setStatusFilter('Ditinjau')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'Ditinjau' 
                ? 'bg-white border-sky-500 shadow-md ring-2 ring-sky-500/20' 
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs font-semibold text-sky-600 uppercase flex items-center justify-between">
              <span>Ditinjau</span>
              <Eye className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-sky-700 mt-1">{stats.ditinjau}</div>
            <div className="text-[11px] text-gray-400 mt-1">Dalam proses review</div>
          </div>

          <div 
            onClick={() => setStatusFilter('Diterima')}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'Diterima' 
                ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20' 
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs font-semibold text-emerald-600 uppercase flex items-center justify-between">
              <span>Diterima</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-emerald-700 mt-1">{stats.diterima}</div>
            <div className="text-[11px] text-gray-400 mt-1">Proposal disetujui</div>
          </div>

          <div 
            onClick={() => setStatusFilter('Ditolak')}
            className={`col-span-2 sm:col-span-1 p-4 rounded-xl border transition-all cursor-pointer ${
              statusFilter === 'Ditolak' 
                ? 'bg-white border-rose-500 shadow-md ring-2 ring-rose-500/20' 
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="text-xs font-semibold text-rose-600 uppercase flex items-center justify-between">
              <span>Ditolak</span>
              <XCircle className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-rose-700 mt-1">{stats.ditolak}</div>
            <div className="text-[11px] text-gray-400 mt-1">Belum memenuhi syarat</div>
          </div>

        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="w-full md:w-96 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tim, ketua, email, no. registrasi..."
              className="w-full pl-10 pr-20 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:outline-none focus:border-[#2E8068] focus:ring-1 focus:ring-[#2E8068]"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="w-4 h-4" />
            </div>
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-1 bg-[#063F35] text-white text-xs font-semibold rounded-md hover:bg-[#084f43] transition-colors"
            >
              Cari
            </button>
          </form>

          {/* Filters & Refresh */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:bg-white focus:outline-none focus:border-[#2E8068]"
              >
                <option value="Semua">Semua Status</option>
                <option value="Menunggu">Status: Menunggu</option>
                <option value="Ditinjau">Status: Ditinjau</option>
                <option value="Diterima">Status: Diterima</option>
                <option value="Ditolak">Status: Ditolak</option>
              </select>
            </div>

            {/* Export Dropdown Group */}
            <div className="relative inline-flex items-center rounded-lg shadow-sm border border-emerald-300 bg-emerald-50">
              <button
                type="button"
                onClick={() => handleExportExcel(false)}
                disabled={loadingData || proposals.length === 0}
                className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 px-3 py-2 rounded-l-lg transition-colors cursor-pointer disabled:opacity-50"
                title="Ekspor ke Excel (.xls) - Format rapi berkolom otomatis untuk WPS Office & MS Excel"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Ekspor Excel (.xls)</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExportDropdownOpen(!exportDropdownOpen);
                }}
                disabled={loadingData || proposals.length === 0}
                className="px-2 py-2 hover:bg-emerald-100 border-l border-emerald-200 text-emerald-800 rounded-r-lg transition-colors cursor-pointer disabled:opacity-50"
                title="Pilihan format ekspor lain (CSV)"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportDropdownOpen && (
                <div 
                  className="absolute right-0 top-full mt-1.5 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-30 animate-fade-in text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                    Pilih Format Ekspor
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleExportExcel(false);
                      setExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-emerald-50 text-gray-700 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                      XLS
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Format Excel (.xls)</div>
                      <div className="text-[10px] text-emerald-700 font-medium">★ Rekomendasi (WPS &amp; Excel Rapi)</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleExportCsv(false);
                      setExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 text-gray-700 flex items-center gap-2.5 transition-colors border-t border-gray-100 cursor-pointer"
                  >
                    <div className="w-6 h-6 rounded-md bg-gray-100 text-gray-600 flex items-center justify-center flex-shrink-0 font-bold text-[10px]">
                      CSV
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900">Format CSV (.csv)</div>
                      <div className="text-[10px] text-gray-500">Pemisah titik-koma (Windows ID)</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => fetchProposals()}
              disabled={loadingData}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 px-3 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
          </div>

        </div>

        {/* Floating Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="bg-[#063F35] text-white p-3.5 rounded-xl shadow-lg flex flex-wrap items-center justify-between gap-3 animate-fade-in border border-[#F4B91F]/30">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <CheckSquare className="w-4 h-4 text-[#F4B91F]" />
              <span><strong>{selectedIds.length}</strong> proposal pendaftar dipilih</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-gray-300 text-[11px] hidden md:inline">Ubah Status Terpilih:</span>
              {['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak'].map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={bulkStatusUpdating}
                  onClick={() => handleBulkStatusChange(st)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                    st === 'Diterima'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : st === 'Ditinjau'
                      ? 'bg-sky-600 hover:bg-sky-700 text-white'
                      : st === 'Ditolak'
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-amber-500 hover:bg-amber-600 text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleExportExcel(true)}
                className="flex items-center gap-1.5 px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded-md text-[11px] font-semibold cursor-pointer transition-colors"
                title="Ekspor data proposal terpilih ke Excel (.xls)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#F4B91F]" />
                <span>Ekspor Terpilih (.xls)</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1 bg-black/40 hover:bg-black/60 text-gray-200 rounded-md text-[11px] cursor-pointer transition-colors"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Proposals Data Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          
          {dataError && (
            <div className="p-4 bg-red-50 text-red-700 text-sm border-b border-red-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{dataError}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  <th className="py-3.5 px-3 w-10 text-center">
                    <input 
                      type="checkbox"
                      aria-label="Pilih semua proposal"
                      checked={proposals.length > 0 && selectedIds.length === proposals.length}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-[#063F35] focus:ring-[#063F35] cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-4">No. Registrasi</th>
                  <th className="py-3.5 px-4">Nama Tim & Catatan</th>
                  <th className="py-3.5 px-4">Ketua & Kontak</th>
                  <th className="py-3.5 px-4">Waktu Daftar</th>
                  <th className="py-3.5 px-4">Dokumen</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loadingData ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <RefreshCw className="w-6 h-6 animate-spin text-[#063F35]" />
                        <span className="text-sm">Memuat data pendaftar proposal...</span>
                      </div>
                    </td>
                  </tr>
                ) : proposals.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-gray-500">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <FileText className="w-10 h-10 text-gray-300" />
                        <span className="font-semibold text-gray-700">Belum ada proposal pendaftar</span>
                        <p className="text-xs text-gray-400">
                          {searchQuery || statusFilter !== 'Semua' 
                            ? 'Tidak ada data yang sesuai dengan filter pencarian.' 
                            : 'Ketika peserta mendaftar melalui form proposal di website, datanya akan langsung muncul di sini.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  proposals.map((item) => (
                    <tr 
                      key={item.id} 
                      className={`transition-colors ${
                        selectedIds.includes(item.id) 
                          ? 'bg-emerald-50/60 hover:bg-emerald-50/80' 
                          : 'hover:bg-gray-50/80'
                      }`}
                    >
                      {/* Checkbox Kolom */}
                      <td className="py-3.5 px-3 text-center">
                        <input 
                          type="checkbox"
                          aria-label={`Pilih proposal ${item.nama_tim}`}
                          checked={selectedIds.includes(item.id)}
                          onChange={() => toggleSelectRow(item.id)}
                          className="rounded border-gray-300 text-[#063F35] focus:ring-[#063F35] cursor-pointer"
                        />
                      </td>

                      {/* Nomor Registrasi */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold bg-gray-100 text-[#063F35] px-2.5 py-1 rounded border border-gray-300">
                          {item.nomor_registrasi}
                        </span>
                      </td>

                      {/* Nama Tim */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{item.nama_tim}</div>
                        {item.catatan ? (
                          <div className="text-xs text-gray-500 line-clamp-1 max-w-xs mt-0.5">
                            "{item.catatan}"
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400 italic">Tanpa catatan</span>
                        )}
                        {item.catatan_admin && (
                          <div className="text-[11px] text-amber-700 font-medium line-clamp-1 max-w-xs mt-0.5 flex items-center gap-1">
                            <span>📝</span>
                            <span>{item.catatan_admin}</span>
                          </div>
                        )}
                      </td>

                      {/* Ketua & Kontak */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-900">{item.nama_ketua}</div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs mt-1">
                          <a 
                            href={getEmailMailto(item.email, item)} 
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors cursor-pointer group"
                            title={`Klik untuk mengirim email langsung ke ${item.email}`}
                          >
                            <Mail className="w-3 h-3 text-blue-500 group-hover:scale-110 transition-transform" />
                            <span className="truncate max-w-[120px] font-medium">{item.email}</span>
                          </a>
                          <a 
                            href={getWhatsAppLink(item.telepon, item)} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-mono font-medium transition-colors cursor-pointer group"
                            title={`Klik untuk chat WhatsApp langsung ke ${item.telepon} (Pesan otomatis sesuai status: ${item.status})`}
                          >
                            <MessageCircle className="w-3 h-3 text-emerald-600 group-hover:scale-110 transition-transform" />
                            <span>{item.telepon}</span>
                          </a>
                        </div>
                      </td>

                      {/* Waktu Daftar */}
                      <td className="py-3.5 px-4 text-xs text-gray-600 whitespace-nowrap">
                        {formatDate(item.created_at)}
                      </td>

                      {/* Dokumen Proposal */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.file_path ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenPreview(item)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#063F35] text-xs font-bold border border-emerald-200 transition-all hover:shadow-2xs active:scale-95 cursor-pointer group"
                              title="Klik untuk pratinjau (preview) pop-up langsung PDF dokumen ini"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#2E8068] group-hover:scale-110 transition-transform" />
                              <span className="max-w-[95px] truncate">{item.nama_file || 'Preview PDF'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadProposal(item)}
                              className="p-1.5 text-gray-400 hover:text-[#063F35] hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                              title="Unduh file ke perangkat"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Tidak ada berkas</span>
                        )}
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="relative inline-block text-left">
                          <select
                            value={item.status}
                            disabled={statusUpdatingId === item.id}
                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                            className="text-xs font-semibold rounded-lg pl-2 pr-6 py-1 bg-white border border-gray-300 shadow-sm cursor-pointer focus:outline-none focus:border-[#2E8068]"
                          >
                            <option value="Menunggu">🟡 Menunggu</option>
                            <option value="Ditinjau">🔵 Ditinjau</option>
                            <option value="Diterima">🟢 Diterima</option>
                            <option value="Ditolak">🔴 Ditolak</option>
                          </select>
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          {/* Detail button */}
                          <button
                            onClick={() => handleOpenDetail(item)}
                            className="p-1.5 text-gray-600 hover:text-[#063F35] hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                            title="Lihat Detail Lengkap"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Team account button if accepted */}
                          {item.status === 'Diterima' && (
                            <button
                              type="button"
                              onClick={() => handleOpenTeamModal(item)}
                              className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                              title="Buat / Kelola Akun Tim Penanaman"
                            >
                              <Key className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete button */}
                          <button
                            onClick={() => setDeleteConfirmId(item.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                            title="Hapus Pendaftaran"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="py-3 px-4 bg-gray-50/70 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <div>
              Menampilkan <strong>{proposals.length}</strong> data pendaftaran
            </div>
            <div>
              Diperbarui secara real-time dari database <code className="bg-gray-200 px-1 py-0.5 rounded text-gray-700">pendaftaran_proposal</code>
            </div>
          </div>

        </div>
        </div>
        )}

        {/* TAB 2: AKUN 10 TIM PENANAM */}
        {activeAdminTab === 'teams' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-[#063F35]">
                    Manajemen Akun 10 Tim Penanam Terpilih
                  </h2>
                  <p className="text-xs text-gray-500">
                    Daftar tim yang telah diberikan kredensial login Portal Tim (#tim) untuk menginput koordinat GPS &amp; foto aksi di lapangan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchAdminTeams}
                  disabled={loadingTeams}
                  className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingTeams ? 'animate-spin' : ''}`} />
                  <span>Segarkan</span>
                </button>
              </div>

              {adminTeamsList.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-xl space-y-2">
                  <Users className="w-10 h-10 text-gray-400 mx-auto" />
                  <h4 className="text-sm font-bold text-gray-700">Belum Ada Akun Tim yang Dibuat</h4>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Untuk membuat akun tim, buka tab <strong>"Proposal Pendaftar"</strong>, ubah status proposal terpilih menjadi <strong>"Diterima"</strong>, lalu klik ikon kunci <Key className="w-3.5 h-3.5 inline text-amber-600" /> pada baris proposal.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  {adminTeamsList.map((tm) => (
                    <div key={tm.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white transition-all space-y-3 shadow-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                            {tm.nomor_registrasi}
                          </span>
                          <h4 className="text-sm font-black text-[#063F35] mt-1">{tm.nama_tim}</h4>
                          <p className="text-xs text-gray-500">Ketua: {tm.nama_ketua}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Aktif
                        </span>
                      </div>

                      {/* Planting Progress */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600">
                          <span>Progres Penanaman</span>
                          <span className="text-emerald-700 font-bold">{tm.total_approved || 0}/{tm.target_pohon} Pohon</span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-600 h-full rounded-full transition-all"
                            style={{ width: `${Math.min(100, Math.round(((tm.total_approved || 0) / (tm.target_pohon || 10)) * 100))}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-gray-400">
                          <span>Menunggu verifikasi: {tm.total_pending || 0}</span>
                          <span>Total input: {tm.total_planted || 0}</span>
                        </div>
                      </div>

                      {/* Account Credentials / Action */}
                      <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-xs">
                        <div className="font-mono text-[11px] text-gray-600">
                          User: <strong className="text-gray-900">{tm.username}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenTeamModal(tm)}
                          className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          <Key className="w-3 h-3 text-amber-600" />
                          <span>Kredensial</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: VERIFIKASI TITIK TANAM WEBGIS */}
        {activeAdminTab === 'curation' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-[#063F35]">
                    Verifikasi Titik Tanam WebGIS
                  </h2>
                  <p className="text-xs text-gray-500">
                    Periksa koordinat GPS dan bukti foto aksi penanaman tim sebelum titik resmi diterbitkan ke peta WebGIS publik.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={pointsFilter}
                    onChange={(e) => setPointsFilter(e.target.value)}
                    className="text-xs font-semibold bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-700 focus:bg-white focus:outline-none"
                  >
                    <option value="Semua">Semua Titik</option>
                    <option value="pending">⏳ Menunggu Verifikasi</option>
                    <option value="approved">✅ Disetujui (Tayang)</option>
                    <option value="rejected">⚠️ Perlu Revisi</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => fetchAdminPoints(pointsFilter)}
                    disabled={loadingAdminPoints}
                    className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingAdminPoints ? 'animate-spin' : ''}`} />
                    <span>Segarkan</span>
                  </button>
                </div>
              </div>

              {adminPointsList.length === 0 ? (
                <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-xl space-y-2">
                  <Sprout className="w-10 h-10 text-gray-400 mx-auto" />
                  <h4 className="text-sm font-bold text-gray-700">Tidak Ada Titik Tanam Ditemukan</h4>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Belum ada data titik tanam yang cocok dengan filter ini. Titik tanam akan masuk saat 10 tim menginput melalui Portal Tim (#tim).
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  {adminPointsList.map((pt) => {
                    const geo = validatePointGeofence(pt.latitude, pt.longitude, pt.lokasi_id || pt.lokasi_nama);
                    return (
                    <div 
                      key={pt.id} 
                      className={`p-4 rounded-xl border bg-white shadow-xs space-y-3 transition-all ${
                        geo.status === 'out_of_bounds' 
                          ? 'border-rose-300 ring-1 ring-rose-200' 
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                              #TP-{String(pt.id).padStart(3, '0')}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                              {pt.nama_tim || pt.nama_peserta}
                            </span>
                            {pt.status_verifikasi === 'pending' && pt.updated_at && (
                              <span className="text-[10px] font-bold text-sky-800 bg-sky-100 border border-sky-200 px-2 py-0.5 rounded-full">
                                Pembaruan • Verifikasi Ulang
                              </span>
                            )}
                            {geo.status === 'out_of_bounds' && (
                              <span className="text-[10px] font-black text-rose-800 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Di Luar Zona ({geo.distanceFormatted})</span>
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-black text-[#063F35] mt-1">{pt.jenis_pohon}</h4>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Compass className="w-3 h-3 text-gray-400" />
                            <span>{pt.lokasi_nama}</span>
                          </p>
                        </div>
                        <div>
                          {pt.status_verifikasi === 'approved' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Disetujui
                            </span>
                          ) : pt.status_verifikasi === 'rejected' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                              Ditolak
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Geofence Alert Banner if point is far outside zone */}
                      {geo.status === 'out_of_bounds' && (
                        <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-[11px] text-rose-900 space-y-1">
                          <div className="flex items-center gap-1.5 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                            <span>Peringatan Geofence (Titik Di Luar Zona Konservasi)</span>
                          </div>
                          <p className="text-rose-800 leading-relaxed text-[10px]">
                            Titik ini terdeteksi berada <strong>{geo.distanceFormatted}</strong> di luar batas resmi polygon {pt.lokasi_nama}. Kemungkinan direkam dari rumah/kosan, bukan di hulu sungai lokasi penanaman.
                          </p>
                        </div>
                      )}

                      {/* Before / After Photos (Portrait 3:4) */}
                      <div className="grid grid-cols-2 gap-2">
                        <div 
                          onClick={() => pt.foto_before_url && setPreviewCurPhoto(pt.foto_before_url)}
                          className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[3/4] border border-gray-200 cursor-pointer group shadow-xs"
                          title="Klik untuk melihat foto saat pertama ditanam penuh"
                        >
                          <img 
                            src={getAssetUrl(pt.foto_before_url)}
                            alt="Before (Awal Tanam)"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400" fill="%23f1f5f9"><rect width="300" height="400" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="12" fill="%2394a3b8">🌱 Foto Belum Tersedia</text></svg>';
                            }}
                          />
                          <span className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded">Before · Awal</span>
                          <span className="absolute top-1.5 right-1.5 bg-black/50 text-white text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                        </div>
                        {pt.foto_after_url ? (
                          <div
                            onClick={() => setPreviewCurPhoto(pt.foto_after_url)}
                            className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[3/4] border border-gray-200 cursor-pointer group shadow-xs"
                            title="Klik untuk melihat foto perkembangan 6 bulan penuh"
                          >
                            <img
                              src={getAssetUrl(pt.foto_after_url)}
                              alt="After (6 Bulan)"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400" fill="%23f1f5f9"><rect width="300" height="400" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="12" fill="%2394a3b8">🌱 Foto Belum Tersedia</text></svg>';
                              }}
                            />
                            <span className="absolute bottom-1.5 left-1.5 bg-emerald-950/85 backdrop-blur-xs text-[#F4B91F] text-[9px] font-bold px-1.5 py-0.5 rounded">After · 6 Bln</span>
                            <span className="absolute top-1.5 right-1.5 bg-black/50 text-white text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">🔍</span>
                          </div>
                        ) : (
                          <div className="relative rounded-lg bg-slate-50 aspect-[3/4] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-2.5 text-center gap-1">
                            <Clock className="w-5 h-5 text-slate-400" />
                            <span className="text-[10px] font-bold text-slate-600 leading-tight">
                              After (6 Bulan)
                            </span>
                            <span className="text-[9px] text-slate-500 leading-snug">
                              Menunggu pembaruan 6 bulan oleh tim
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Coordinates */}
                      <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${pt.latitude},${pt.longitude}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-[11px] font-mono text-emerald-700 hover:underline"
                          title="Buka titik koordinat di Google Maps (Citra Satelit)"
                        >
                          <Compass className="w-3.5 h-3.5" />
                          <span>{pt.latitude}, {pt.longitude}</span>
                          <ExternalLink className="w-3 h-3 text-gray-400" />
                        </a>
                        <span className="text-[10px] text-gray-400">
                          {pt.updated_at ? `Diperbarui ${formatDate(pt.updated_at)}` : formatDate(pt.created_at)}
                        </span>
                      </div>

                      {/* Catatan verifikasi */}
                      {pt.catatan_verifikasi && (
                        <div className="p-2 bg-amber-50 rounded-lg text-[11px] text-amber-900 border border-amber-200">
                          Catatan: {pt.catatan_verifikasi}
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="pt-2 flex items-center justify-end gap-1.5 border-t border-gray-100">
                        {pt.status_verifikasi !== 'approved' && (
                          <button
                            type="button"
                            disabled={verifyingPointId === pt.id}
                            onClick={() => handleVerifyPoint(pt.id, 'approved')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-xs font-bold transition-colors cursor-pointer"
                          >
                            Setujui
                          </button>
                        )}
                        {pt.status_verifikasi !== 'rejected' && (
                          <button
                            type="button"
                            disabled={verifyingPointId === pt.id}
                            onClick={() => {
                              const defaultReason = geo.status === 'out_of_bounds'
                                ? `Ditolak: Koordinat terdeteksi berjarak ${geo.distanceFormatted} di luar batas resmi ${pt.lokasi_nama}. Mohon catat titik saat berada di lokasi penanaman langsung.`
                                : (pt.catatan_verifikasi || '');
                              const note = prompt('Masukkan catatan revisi / penolakan untuk tim:', defaultReason);
                              if (note !== null) handleVerifyPoint(pt.id, 'rejected', note);
                            }}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-md text-xs font-bold transition-colors cursor-pointer"
                          >
                            Tolak/Revisi
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                </div>
              )}
            </div>
          </div>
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
                  <span>Tulis Berita Baru</span>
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
          MODAL: Detail Proposal Lengkap
      ───────────────────────────────────────────────────────────── */}
      {selectedProposal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProposal(null);
          }}
        >
          <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[88vh] sm:max-h-[85vh] overflow-hidden text-left border border-gray-100 animate-scale-up">
            
            {/* Modal Header (Fixed) */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0 bg-white">
              <div>
                <span className="font-mono text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded">
                  {selectedProposal.nomor_registrasi}
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-[#063F35] mt-1.5">
                  {selectedProposal.nama_tim}
                </h3>
                <p className="text-xs text-gray-500">
                  Diajukan pada {formatDate(selectedProposal.created_at)}
                </p>
              </div>

              <button
                onClick={() => setSelectedProposal(null)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4 text-xs sm:text-sm">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                <div>
                  <span className="text-[11px] text-gray-500 block uppercase font-semibold">Ketua / Penanggung Jawab</span>
                  <span className="font-medium text-gray-900">{selectedProposal.nama_ketua}</span>
                </div>
                <div>
                  <span className="text-[11px] text-gray-500 block uppercase font-semibold">Status Pendaftaran</span>
                  <div className="mt-1">{getStatusBadge(selectedProposal.status)}</div>
                </div>
                <div>
                  <span className="text-[11px] text-gray-500 block uppercase font-semibold mb-1">Email Kontak</span>
                  <a 
                    href={getEmailMailto(selectedProposal.email, selectedProposal)} 
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-medium transition-all group"
                    title={`Klik untuk kirim email langsung ke ${selectedProposal.email}`}
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
                    <span className="break-all">{selectedProposal.email}</span>
                  </a>
                </div>
                <div>
                  <span className="text-[11px] text-gray-500 block uppercase font-semibold mb-1">WhatsApp / Telepon</span>
                  <a 
                    href={getWhatsAppLink(selectedProposal.telepon, selectedProposal)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-mono text-xs font-bold transition-all group"
                    title={`Klik untuk chat WhatsApp langsung ke ${selectedProposal.telepon} (Template otomatis sesuai status saat ini: ${selectedProposal.status})`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span>{selectedProposal.telepon}</span>
                  </a>

                  {/* Template Cepat WhatsApp Sesuai Status */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px]">
                    <span className="text-gray-400 text-[10px]">Pesan Cepat:</span>
                    <a
                      href={getWhatsAppLink(selectedProposal.telepon, selectedProposal, 'Diterima')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-1.5 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-medium transition-colors"
                      title="Kirim draf WhatsApp ucapan selamat lolos berkas (Diterima)"
                    >
                      ✓ Lolos
                    </a>
                    <a
                      href={getWhatsAppLink(selectedProposal.telepon, selectedProposal, 'Ditinjau')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-1.5 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 font-medium transition-colors"
                      title="Kirim draf WhatsApp info proses peninjauan"
                    >
                      ⏳ Ditinjau
                    </a>
                    <a
                      href={getWhatsAppLink(selectedProposal.telepon, selectedProposal, 'Revisi')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-1.5 py-0.5 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 font-medium transition-colors"
                      title="Kirim draf WhatsApp permintaan perbaikan berkas"
                    >
                      ✏️ Revisi
                    </a>
                    <a
                      href={getWhatsAppLink(selectedProposal.telepon, selectedProposal, 'Ditolak')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-1.5 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 font-medium transition-colors"
                      title="Kirim draf WhatsApp pemberitahuan penolakan santun"
                    >
                      ✕ Ditolak
                    </a>
                  </div>
                </div>
              </div>

              {/* Catatan Tim */}
              <div>
                <span className="text-[11px] text-gray-500 block uppercase font-semibold mb-1">Catatan / Ringkasan Aksi Peserta</span>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-800 text-xs sm:text-sm whitespace-pre-line leading-relaxed">
                  {selectedProposal.catatan || 'Tidak ada catatan tambahan yang dilampirkan oleh pendaftar.'}
                </div>
              </div>

              {/* Catatan Internal Panitia / Reviewer */}
              <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-amber-900 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                    <span>Catatan Internal Panitia / Reviewer</span>
                  </span>
                  {isSavingNote && <span className="text-[10px] text-amber-700 animate-pulse font-semibold">Menyimpan...</span>}
                </div>
                <textarea
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Tulis catatan tindak lanjut internal atau catatan perbaikan (hanya dapat dilihat oleh admin)..."
                  className="w-full bg-white border border-amber-300 rounded-lg p-2.5 text-xs sm:text-sm text-gray-800 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 resize-none h-20 placeholder:text-gray-400"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleSaveAdminNote(selectedProposal.id)}
                    disabled={isSavingNote}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Simpan Catatan Reviewer</span>
                  </button>
                </div>
              </div>

              {/* Berkas Proposal */}
              <div>
                <span className="text-[11px] text-gray-500 block uppercase font-semibold mb-1">Berkas Dokumen Proposal</span>
                {selectedProposal.file_path ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <FileText className="w-8 h-8 text-[#2E8068] flex-shrink-0" />
                      <div className="overflow-hidden">
                        <div className="font-bold text-gray-900 text-xs sm:text-sm truncate" title={selectedProposal.nama_file}>
                          {selectedProposal.nama_file || 'Proposal.pdf'}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {selectedProposal.file_size ? `${(selectedProposal.file_size / 1024 / 1024).toFixed(2)} MB` : 'Dokumen Terlampir'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setPreviewPdfProposal(selectedProposal)}
                        className="flex items-center gap-1.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
                        title="Buka pratinjau PDF langsung dalam bentuk jendela pop up"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview PDF (Pop-up)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadProposal(selectedProposal)}
                        className="flex items-center gap-1 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                        title="Unduh File Berkas"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Unduh</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-400 text-xs italic">
                    Pendaftar tidak mengunggah file dokumen proposal.
                  </div>
                )}
              </div>

              {/* Status Action Selector */}
              <div className="pt-1">
                <span className="text-[11px] text-gray-500 block uppercase font-semibold mb-1.5">Ubah Status Pendaftaran Ini</span>
                <div className="flex flex-wrap gap-2">
                  {['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedProposal.id, st)}
                      disabled={selectedProposal.status === st}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedProposal.status === st
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300'
                          : st === 'Diterima'
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : st === 'Ditinjau'
                          ? 'bg-sky-600 hover:bg-sky-700 text-white'
                          : st === 'Ditolak'
                          ? 'bg-rose-600 hover:bg-rose-700 text-white'
                          : 'bg-amber-500 hover:bg-amber-600 text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Footer (Fixed) */}
            <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex justify-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setSelectedProposal(null)}
                className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold transition-colors"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: Preview PDF Pop-up Langsung (Modal Dialog)
      ───────────────────────────────────────────────────────────── */}
      {previewPdfProposal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/75 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPdfProposal(null);
          }}
        >
          <div className="relative w-full max-w-5xl h-[92vh] max-h-[96vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 animate-scale-up text-left">
            
            {/* Pop-up Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-200 bg-gray-50 flex-shrink-0">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#063F35] flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-[#2E8068]" />
                </div>
                <div className="overflow-hidden">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold bg-[#063F35] text-[#F4B91F] px-2 py-0.5 rounded">
                      {previewPdfProposal.nomor_registrasi}
                    </span>
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base truncate max-w-xs sm:max-w-md">
                      {previewPdfProposal.nama_file || 'Dokumen Proposal'}
                    </h3>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    Tim: <strong className="text-gray-700">{previewPdfProposal.nama_tim}</strong> • Ketua: {previewPdfProposal.nama_ketua}
                    {previewPdfProposal.file_size ? ` • ${(previewPdfProposal.file_size / 1024 / 1024).toFixed(2)} MB` : ''}
                  </p>
                </div>
              </div>

              {/* Action Controls in Header */}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {/* Quick WA button */}
                <a
                  href={getWhatsAppLink(previewPdfProposal.telepon, previewPdfProposal)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors"
                  title="Hubungi Ketua Tim via WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Hubungi WA</span>
                </a>

                {/* Quick Email button */}
                <a
                  href={getEmailMailto(previewPdfProposal.email, previewPdfProposal)}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors"
                  title="Kirim Email ke Kontak Pendaftar"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Kirim Email</span>
                </a>

                {/* Open In New Tab */}
                {previewBlobUrl && (
                  <a
                    href={previewBlobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-xs font-medium transition-colors"
                    title="Buka pratinjau di tab baru peramban"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tab Baru</span>
                  </a>
                )}

                {/* Download button */}
                <button
                  type="button"
                  onClick={() => handleDownloadProposal(previewPdfProposal)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                  title="Unduh berkas fisik"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Unduh</span>
                </button>

                {/* Close button */}
                <button
                  type="button"
                  onClick={() => setPreviewPdfProposal(null)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer ml-1"
                  title="Tutup Pratinjau (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Pop-up Body: PDF Iframe / Viewer */}
            <div className="relative flex-1 w-full h-full bg-gray-100 flex flex-col overflow-hidden">
              {(() => {
                const fileName = (previewPdfProposal.nama_file || previewPdfProposal.file_path || '').toLowerCase();
                const isDoc = fileName.endsWith('.doc') || fileName.endsWith('.docx');

                if (isDoc) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4 max-w-md mx-auto">
                      <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-gray-900">Berkas Microsoft Word (.doc/.docx)</h4>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                          Dokumen berformat Word tidak dapat dipratinjau langsung di peramban web tanpa pengaya. Anda dapat mengunduh berkas ini langsung ke komputer atau membukanya di Microsoft Office / Google Docs.
                        </p>
                      </div>
                      <div className="flex gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadProposal(previewPdfProposal)}
                          className="flex items-center gap-1.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                          <span>Unduh Dokumen Sekarang</span>
                        </button>
                      </div>
                    </div>
                  );
                }

                if (previewBlobLoading) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-gray-500">
                      Memuat pratinjau dokumen PDF secara aman...
                    </div>
                  );
                }

                if (previewBlobError || !previewBlobUrl) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <p className="text-xs text-rose-600 font-semibold">
                        {previewBlobError || 'Pratinjau PDF belum tersedia.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDownloadProposal(previewPdfProposal)}
                        className="flex items-center gap-1.5 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Unduh Dokumen</span>
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="w-full h-full flex flex-col bg-gray-100">
                    <iframe
                      src={`${previewBlobUrl}#toolbar=1&navpanes=0`}
                      title={previewPdfProposal.nama_file || 'Pratinjau Proposal PDF'}
                      className="w-full h-full flex-1 border-0"
                    />
                  </div>
                );
              })()}
            </div>

            {/* Catatan Reviewer dalam Pratinjau PDF */}
            <div className="px-4 sm:px-6 py-2 bg-amber-50/90 border-t border-amber-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-amber-900 flex-shrink-0">
                <FileText className="w-3.5 h-3.5 text-amber-700" />
                <span>Catatan Reviewer:</span>
              </div>
              <input
                type="text"
                value={adminNoteInput}
                onChange={(e) => setAdminNoteInput(e.target.value)}
                placeholder="Tulis catatan tindak lanjut administratif untuk pendaftaran ini (hanya dapat dibaca admin)..."
                className="flex-1 bg-white border border-amber-300 rounded-lg px-3 py-1 text-xs text-gray-800 focus:outline-none focus:border-amber-500 placeholder:text-gray-400"
              />
              <button
                type="button"
                onClick={() => handleSaveAdminNote(previewPdfProposal.id)}
                disabled={isSavingNote}
                className="flex items-center justify-center gap-1.5 px-3 py-1 bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] font-bold rounded-lg text-[11px] cursor-pointer flex-shrink-0 transition-all active:scale-95 disabled:opacity-50"
              >
                <Save className="w-3 h-3" />
                <span>{isSavingNote ? 'Menyimpan...' : 'Simpan Catatan'}</span>
              </button>
            </div>

            {/* Pop-up Footer: Quick Summary & Status Changer */}
            <div className="px-4 sm:px-6 py-2.5 bg-gray-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600 flex-shrink-0">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-gray-700">Status Proposal:</span>
                {getStatusBadge(previewPdfProposal.status)}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-gray-500 hidden sm:inline">Ubah Status:</span>
                {['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(previewPdfProposal.id, st)}
                    disabled={previewPdfProposal.status === st}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      previewPdfProposal.status === st
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : st === 'Diterima'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : st === 'Ditinjau'
                        ? 'bg-sky-600 hover:bg-sky-700 text-white'
                        : st === 'Ditolak'
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPreviewPdfProposal(null)}
                  className="ml-2 px-3 py-1 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md text-[11px] font-bold cursor-pointer transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: Konfirmasi Hapus Data
      ───────────────────────────────────────────────────────────── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900">Hapus Data Pendaftaran?</h4>
            <p className="text-xs text-gray-600">
              Tindakan ini akan menghapus data pendaftaran dan file proposal secara permanen dari server dan database.
            </p>
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODAL: Generate / Kelola Akun Tim
      ───────────────────────────────────────────────────────────── */}
      {teamModalProposal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setTeamModalProposal(null)}
        >
          <div 
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-gray-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#063F35]">Akun Portal Tim Penanaman</h3>
                  <p className="text-xs text-gray-500">{teamModalProposal.nama_tim}</p>
                </div>
              </div>
              <button 
                onClick={() => setTeamModalProposal(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 font-bold"
              >
                ✕
              </button>
            </div>

            {generatingAccount ? (
              <div className="py-8 text-center space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin text-emerald-600 mx-auto" />
                <p className="text-xs text-gray-600">Menyiapkan kredensial akun tim...</p>
              </div>
            ) : generatedAccount ? (
              <div className="space-y-4 text-xs">
                <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-200 space-y-2.5">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-bold block">Tautan Portal Tim:</span>
                    <a 
                      href={`${window.location.origin}/#tim`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="font-mono text-xs text-emerald-800 hover:text-emerald-950 font-bold underline flex items-center gap-1"
                    >
                      <span>{window.location.origin}/#tim</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-emerald-200/60 font-mono">
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-bold block">Username:</span>
                      <span className="text-sm font-black text-gray-900">{generatedAccount.username}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase font-bold block">Kata Sandi:</span>
                      <span className="text-sm font-black text-emerald-700">{generatedAccount.plainPassword}</span>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Message Preview */}
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    Pratinjau Pesan WhatsApp (Energik &amp; Natural):
                  </span>
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl font-mono text-[11px] text-gray-700 max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed select-all">
                    {generatedAccount.waMessage}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedAccount.waMessage || `Username: ${generatedAccount.username}\nPassword: ${generatedAccount.plainPassword}`);
                      setCopiedAccount(true);
                      setTimeout(() => setCopiedAccount(false), 3000);
                    }}
                    className="flex-1 py-2.5 px-3 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {copiedAccount ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedAccount ? 'Pesan Tersalin!' : 'Salin Pesan WA'}</span>
                  </button>

                  <a
                    href={generatedAccount.waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors text-center"
                  >
                    <MessageCircle className="w-4 h-4 text-[#F4B91F]" />
                    <span>Kirim ke WA</span>
                  </a>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* MODAL: Fullsize Curation Photo Viewer */}
      {previewCurPhoto && (
        <div 
          onClick={() => setPreviewCurPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in cursor-zoom-out"
        >
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <img 
              src={getAssetUrl(previewCurPhoto)} 
              alt="Foto Verifikasi Lokasi"
              className="w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" 
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="%231e293b"><rect width="600" height="400" fill="%231e293b"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="%2394a3b8">🌱 Foto Belum Dapat Ditampilkan</text></svg>';
              }}
            />
            <button
              onClick={() => setPreviewCurPhoto(null)}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/60 text-white font-bold flex items-center justify-center hover:bg-black cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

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
                    {editingNewsId ? 'Edit Artikel Berita' : 'Tulis Berita Baru'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Publikasikan kabar terbaru aksi pelestarian ke portal publik Festival Tanam Hulu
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
              {/* Judul Berita */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Judul Artikel <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newsFormData.judul}
                  onChange={(e) => setNewsFormData({ ...newsFormData, judul: e.target.value })}
                  placeholder="Contoh: Ratusan Bibit Beringin Ditanam di Hulu Sungai Batang Kuranji"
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
                    Nama Penulis / Redaksi
                  </label>
                  <input
                    type="text"
                    value={newsFormData.penulis}
                    onChange={(e) => setNewsFormData({ ...newsFormData, penulis: e.target.value })}
                    placeholder="Contoh: Tim Humas Perkumpulan Galapagos"
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35]"
                  />
                </div>
              </div>

              {/* Ringkasan Singkat / Lead */}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Ringkasan / Sinopsis Artikel (Excerpt)
                </label>
                <textarea
                  value={newsFormData.ringkasan}
                  onChange={(e) => setNewsFormData({ ...newsFormData, ringkasan: e.target.value })}
                  rows={2}
                  placeholder="Ringkasan singkat 1-2 kalimat yang tampil di kartu berita dan pratinjau media sosial..."
                  className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-gray-800 focus:outline-none focus:border-[#063F35] resize-none text-xs leading-relaxed"
                />
              </div>

              {/* Konten Lengkap Berita */}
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
                      <span>{editingNewsId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}</span>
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

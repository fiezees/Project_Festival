import React, { useEffect, useMemo, useState } from 'react';
import {
  Users, KeyRound, Pencil, Trash2, Power, PowerOff, RefreshCw, Search, MapPin, Copy, Check,
  MessageCircle, X, Download, Sprout, Phone, UserRound, ShieldAlert, Wand2,
} from 'lucide-react';
import {
  getAdminTeams, generateAdminFasilitator, updateAdminTeam, resetAdminTeamPassword, deleteAdminTeam,
} from '../../services/api';

/*
 * Tab "Akun Fasilitator" di Panel Admin.
 * Akun halaman User kini dipegang fasilitator, satu untuk tiap blok tanam:
 * Guo1 (FTH1), Guo2 (FTH2), dan BatuBusuak (FTH3). Tombol "Generate Akun
 * Fasilitator" membuat ketiganya, atau mengembalikan sandinya ke bawaan bila
 * sudah ada. Kata sandi hanya tampil sekali, karena database hanya menyimpan hash-nya.
 */

const AKUN_FASILITATOR = ['guo1', 'guo2', 'batubusuak'];
const isFasilitator = (team) => AKUN_FASILITATOR.includes(String(team.username || '').toLowerCase());

const inputCls =
  'w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 focus:bg-white focus:outline-none focus:border-[#2E8068] focus:ring-1 focus:ring-[#2E8068]';
const labelCls = 'block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1';

function Modal({ title, subtitle, icon: Icon, onClose, children, wide = false, dismissible = true }) {
  useEffect(() => {
    if (!dismissible) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, dismissible]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      onClick={dismissible ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-white rounded-2xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} shadow-2xl border border-gray-200 my-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 className="text-base font-black text-[#063F35]">{title}</h3>
              {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 shrink-0 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Form: data fasilitator pemegang akun
// ─────────────────────────────────────────────────────────────────────────────
function FasilitatorFormModal({ team, onClose, onSubmit, saving }) {
  const [form, setForm] = useState(() => ({
    nama_ketua: team.nama_ketua || '',
    telepon: team.telepon || '',
    catatan: team.catatan || '',
  }));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      nama_ketua: form.nama_ketua.trim(),
      telepon: form.telepon.trim(),
      catatan: form.catatan.trim(),
    });
  };

  return (
    <Modal title="Ubah Data Fasilitator" subtitle={`${team.nama_tim} · ${team.username}`} icon={Pencil} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs">
          <div>
            <span className={labelCls}>Username</span>
            <span className="font-mono font-black text-gray-900">{team.username}</span>
          </div>
          <div>
            <span className={labelCls}>Kawasan</span>
            <span className="font-semibold text-gray-900">{team.lokasi || '–'}</span>
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="fas-nama">Nama fasilitator</label>
          <input id="fas-nama" value={form.nama_ketua} onChange={set('nama_ketua')} placeholder="mis. Andi Saputra" className={inputCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="fas-wa">No. WhatsApp fasilitator</label>
          <input id="fas-wa" value={form.telepon} onChange={set('telepon')} placeholder="08xx" inputMode="tel" className={inputCls} />
        </div>
        <div>
          <label className={labelCls} htmlFor="fas-catatan">Catatan panitia</label>
          <textarea id="fas-catatan" rows={3} value={form.catatan} onChange={set('catatan')} placeholder="opsional" className={inputCls} />
        </div>
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer">
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-bold bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] shadow-sm cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kredensial: tampil sekali setelah generate / reset sandi
// ─────────────────────────────────────────────────────────────────────────────
function CredentialsModal({ items, onClose }) {
  const [copied, setCopied] = useState(null);

  const copy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2500);
    } catch {
      window.prompt('Salin teks berikut:', text);
    }
  };

  const summary = items
    .map(({ team, credentials }) =>
      `${team.nama_tim}${team.lokasi ? ` (${team.lokasi})` : ''}\nUsername: ${credentials.username}\nKata sandi: ${credentials.password}`
    )
    .join('\n\n');

  const downloadCsv = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Akun', 'Kawasan', 'Nama Fasilitator', 'Username', 'Kata Sandi', 'Link'],
      ...items.map(({ team, credentials }) => [
        team.nama_tim, team.lokasi, team.nama_ketua, credentials.username, credentials.password, credentials.portalUrl,
      ]),
    ];
    const csv = '﻿sep=;\r\n' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Akun_Fasilitator_Festival_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      title={items.length > 1 ? `${items.length} Akun Fasilitator Siap` : 'Akun Fasilitator Siap'}
      subtitle="Kirim ke tiap fasilitator sekarang."
      icon={KeyRound}
      onClose={onClose}
      wide={items.length > 1}
      dismissible={false}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Kata sandi lama langsung tidak berlaku. Bila ada fasilitator yang lupa sandi, tekan{' '}
            <strong>Reset Sandi</strong> atau <strong>Generate Akun Fasilitator</strong> lagi.
          </span>
        </div>

        <div className={`grid gap-3 ${items.length > 1 ? 'sm:grid-cols-3' : ''} max-h-[55vh] overflow-y-auto pr-1`}>
          {items.map(({ team, credentials }) => (
            <div key={credentials.username} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/60 space-y-3">
              <div>
                <p className="font-black text-sm text-[#063F35]">{team.nama_tim}</p>
                {team.lokasi && <p className="text-[11px] text-gray-500">{team.lokasi}</p>}
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-bold block">Username</span>
                  <span className="text-sm font-black text-gray-900 break-all">{credentials.username}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-bold block">Kata sandi</span>
                  <span className="text-sm font-black text-emerald-700">{credentials.password}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copy(credentials.username, credentials.waMessage)}
                  className="flex-1 py-2 px-2 bg-white hover:bg-gray-100 border border-gray-200 text-gray-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied === credentials.username ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === credentials.username ? 'Tersalin' : 'Salin Pesan'}
                </button>
                <a
                  href={credentials.waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#F4B91F]" />
                  {team.telepon ? 'Kirim WA' : 'Pilih Kontak'}
                </a>
              </div>
            </div>
          ))}
        </div>

        {items.length === 1 && (
          <details className="text-xs">
            <summary className="cursor-pointer font-bold text-gray-600">Lihat isi pesan WhatsApp</summary>
            <pre className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-xl font-mono text-[11px] text-gray-700 max-h-48 overflow-y-auto whitespace-pre-wrap">
              {items[0].credentials.waMessage}
            </pre>
          </details>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-gray-100">
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => copy('__all', summary)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer"
              >
                {copied === '__all' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                Salin Semua Akun
              </button>
              <button
                type="button"
                onClick={downloadCsv}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Unduh (.csv)
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-sm font-bold bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kartu satu akun
// ─────────────────────────────────────────────────────────────────────────────
function AkunCard({ team, busy, onEdit, onResetPassword, onToggleActive, onDelete }) {
  const fasilitator = isFasilitator(team);

  return (
    <div className={`flex flex-col rounded-2xl border bg-white shadow-xs transition-all ${team.is_active ? 'border-gray-200' : 'border-dashed border-gray-300 opacity-75'}`}>
      <div className="p-4 space-y-3 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-sm font-black text-[#063F35] leading-snug">{team.nama_tim}</h4>
            {team.lokasi && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="w-3 h-3 shrink-0 text-emerald-600" /> {team.lokasi}
              </p>
            )}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${team.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
              {team.is_active ? 'Aktif' : 'Nonaktif'}
            </span>
            {!fasilitator && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800" title="Akun dari masa pendaftaran kelompok peserta">
                Akun lama
              </span>
            )}
          </div>
        </div>

        <div className="space-y-1.5 text-[12px] text-gray-700">
          <p className="font-mono text-[11px] text-gray-600">
            User: <strong className="text-gray-900">{team.username}</strong>
          </p>
          <p className="flex items-center gap-1.5">
            <UserRound className="w-3.5 h-3.5 text-gray-400" />
            {team.nama_ketua || <span className="italic text-gray-400">Nama fasilitator belum diisi</span>}
          </p>
          {team.telepon && (
            <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gray-400" /> {team.telepon}</p>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600">
          <span className="flex items-center gap-1"><Sprout className="w-3 h-3 text-emerald-600" /> Pohon terdata</span>
          <span className="text-sm text-emerald-700 font-bold">{team.total_planted}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 border-t border-gray-100 text-[11px] font-bold">
        <button type="button" onClick={onEdit} disabled={busy} className="flex flex-col items-center gap-0.5 py-2.5 text-gray-600 hover:bg-gray-50 hover:text-[#063F35] cursor-pointer disabled:opacity-40">
          <Pencil className="w-3.5 h-3.5" /> Ubah
        </button>
        <button type="button" onClick={onResetPassword} disabled={busy} className="flex flex-col items-center gap-0.5 py-2.5 text-amber-700 hover:bg-amber-50 cursor-pointer disabled:opacity-40">
          <KeyRound className="w-3.5 h-3.5" /> Reset Sandi
        </button>
        <button type="button" onClick={onToggleActive} disabled={busy} className="flex flex-col items-center gap-0.5 py-2.5 text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-40">
          {team.is_active ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5 text-emerald-600" />}
          {team.is_active ? 'Nonaktifkan' : 'Aktifkan'}
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={busy || team.total_planted > 0}
          title={team.total_planted > 0 ? 'Sudah mencatat titik tanam — nonaktifkan saja' : 'Hapus akun'}
          className="flex flex-col items-center gap-0.5 py-2.5 text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Trash2 className="w-3.5 h-3.5" /> Hapus
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab utama
// ─────────────────────────────────────────────────────────────────────────────
export default function TeamManager({ token, notify, onUnauthorized, onCountChange }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [formTeam, setFormTeam] = useState(null);
  const [credentials, setCredentials] = useState(null); // [{ team, credentials }]

  const handleError = (err, fallback) => {
    if (err.status === 401) {
      onUnauthorized?.();
      return;
    }
    alert(err.message || fallback);
  };

  const fetchTeams = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminTeams(token);
      setTeams(res.data || []);
    } catch (err) {
      if (err.status === 401) onUnauthorized?.();
      else setError(err.message || 'Gagal memuat daftar akun.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    onCountChange?.(teams.length);
  }, [teams.length, onCountChange]);

  const replaceTeam = (team) => setTeams((list) => list.map((t) => (t.id === team.id ? team : t)));

  const handleGenerate = async () => {
    const adaAkun = teams.some(isFasilitator);
    const pesan = adaAkun
      ? 'Generate ulang akun fasilitator Guo1, Guo2, dan BatuBusuak?\nKata sandinya dikembalikan ke FTH1, FTH2, FTH3 dan sandi lama langsung tidak berlaku.'
      : 'Buat akun fasilitator Guo1, Guo2, dan BatuBusuak dengan kata sandi FTH1, FTH2, FTH3?';
    if (!window.confirm(pesan)) return;
    setGenerating(true);
    try {
      const res = await generateAdminFasilitator(token);
      const hasil = res.results || [];
      setTeams((list) => {
        const ids = new Set(hasil.map((r) => r.team.id));
        return [...hasil.map((r) => r.team), ...list.filter((t) => !ids.has(t.id))];
      });
      setCredentials(hasil);
      notify?.(res.message);
    } catch (err) {
      handleError(err, 'Gagal membuat akun fasilitator.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitForm = async (payload) => {
    setSaving(true);
    try {
      const res = await updateAdminTeam(token, formTeam.id, payload);
      replaceTeam(res.team);
      notify?.(res.message);
      setFormTeam(null);
    } catch (err) {
      handleError(err, 'Gagal menyimpan data fasilitator.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (team) => {
    const bawaan = isFasilitator(team) ? '\nKata sandi dikembalikan ke bawaan akun ini.' : '';
    if (!window.confirm(`Buat kata sandi baru untuk "${team.nama_tim}" (${team.username})?\nKata sandi lama langsung tidak berlaku.${bawaan}`)) return;
    setBusyId(team.id);
    try {
      const res = await resetAdminTeamPassword(token, team.id);
      if (res.team) replaceTeam(res.team);
      setCredentials([{ team: res.team || team, credentials: res.credentials }]);
    } catch (err) {
      handleError(err, 'Gagal membuat kata sandi baru.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleActive = async (team) => {
    const next = !team.is_active;
    if (!next && !window.confirm(`Nonaktifkan akun "${team.nama_tim}"? Akun ini tidak bisa masuk ke halaman User sampai diaktifkan lagi.`)) return;
    setBusyId(team.id);
    try {
      const res = await updateAdminTeam(token, team.id, { is_active: next });
      replaceTeam(res.team);
      notify?.(`Akun "${team.nama_tim}" ${next ? 'diaktifkan' : 'dinonaktifkan'}.`);
    } catch (err) {
      handleError(err, 'Gagal mengubah status akun.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (team) => {
    if (!window.confirm(`Hapus akun "${team.nama_tim}" (${team.username})? Tindakan ini tidak bisa dibatalkan.`)) return;
    setBusyId(team.id);
    try {
      await deleteAdminTeam(token, team.id);
      setTeams((list) => list.filter((t) => t.id !== team.id));
      notify?.(`Akun "${team.nama_tim}" dihapus.`);
    } catch (err) {
      handleError(err, 'Gagal menghapus akun.');
    } finally {
      setBusyId(null);
    }
  };

  // Akun fasilitator di depan (Guo1, Guo2, BatuBusuak), akun lama di belakang.
  const urut = useMemo(() => {
    const posisi = (t) => {
      const i = AKUN_FASILITATOR.indexOf(String(t.username || '').toLowerCase());
      return i === -1 ? AKUN_FASILITATOR.length : i;
    };
    return [...teams].sort((a, b) => posisi(a) - posisi(b));
  }, [teams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return urut;
    return urut.filter((t) =>
      [t.nama_tim, t.lokasi, t.username, t.nama_ketua, t.telepon]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [urut, query]);

  const summary = useMemo(() => {
    const fasilitator = teams.filter(isFasilitator);
    return {
      fasilitator: fasilitator.length,
      aktif: fasilitator.filter((t) => t.is_active).length,
      lama: teams.length - fasilitator.length,
      terdata: teams.reduce((s, t) => s + t.total_planted, 0),
    };
  }, [teams]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-[#063F35]">Akun Fasilitator</h2>
            <p className="text-xs text-gray-500 max-w-xl">
              Akun halaman User dipegang fasilitator, satu untuk tiap blok tanam: <strong>Guo1</strong>,{' '}
              <strong>Guo2</strong>, dan <strong>BatuBusuak</strong>. Fasilitator mencatat titik tanam peserta beserta
              foto dan koordinat GPS.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="flex items-center gap-1.5 text-xs font-bold text-[#F4B91F] bg-[#063F35] hover:bg-[#084f43] px-3.5 py-2 rounded-lg shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Wand2 className="w-4 h-4" /> {generating ? 'Membuat…' : 'Generate Akun Fasilitator'}
            </button>
            <button
              type="button"
              onClick={fetchTeams}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Segarkan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ['Akun fasilitator', `${summary.fasilitator}/${AKUN_FASILITATOR.length}`, Users],
            ['Akun aktif', `${summary.aktif}/${summary.fasilitator}`, KeyRound],
            ['Akun lama', summary.lama, UserRound],
            ['Pohon terdata', summary.terdata.toLocaleString('id-ID'), Sprout],
          ].map(([label, value, Icon]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <Icon className="w-3.5 h-3.5 text-emerald-600" /> {label}
              </div>
              <div className="mt-1 text-xl font-black text-[#063F35]">{value}</div>
            </div>
          ))}
        </div>

        {summary.lama > 0 && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Ada {summary.lama} akun lama dari masa pendaftaran kelompok peserta. Nonaktifkan atau hapus bila tidak
              dipakai lagi; titik tanam yang sudah dicatat tetap tersimpan.
            </span>
          </div>
        )}

        {teams.length > 3 && (
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari akun, kawasan, nama fasilitator…"
              className={`${inputCls} pl-9`}
            />
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {teams.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl p-10 text-center border-2 border-dashed border-gray-200 space-y-3">
          <Users className="w-10 h-10 text-gray-400 mx-auto" />
          <h4 className="text-sm font-bold text-gray-700">Belum ada akun fasilitator</h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Tekan <strong>Generate Akun Fasilitator</strong> untuk membuat akun Guo1, Guo2, dan BatuBusuak dengan kata
            sandi FTH1, FTH2, dan FTH3.
          </p>
        </div>
      ) : filtered.length === 0 && query ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 text-sm text-gray-500">
          Tidak ada akun yang cocok dengan “{query}”.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((team) => (
            <AkunCard
              key={team.id}
              team={team}
              busy={busyId === team.id}
              onEdit={() => setFormTeam(team)}
              onResetPassword={() => handleResetPassword(team)}
              onToggleActive={() => handleToggleActive(team)}
              onDelete={() => handleDelete(team)}
            />
          ))}
        </div>
      )}

      {formTeam && (
        <FasilitatorFormModal
          team={formTeam}
          saving={saving}
          onClose={() => setFormTeam(null)}
          onSubmit={handleSubmitForm}
        />
      )}
      {credentials && (
        <CredentialsModal items={credentials} onClose={() => setCredentials(null)} />
      )}
    </div>
  );
}

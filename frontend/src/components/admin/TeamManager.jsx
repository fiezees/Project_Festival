import React, { useEffect, useMemo, useState } from 'react';
import {
  Users, UserPlus, ClipboardPaste, KeyRound, Pencil, Trash2, Power, PowerOff,
  RefreshCw, Search, MapPin, Copy, Check, MessageCircle, X, Download, Sprout,
  Phone, UserRound, ShieldAlert, Info, ChevronDown, ChevronUp, ListChecks,
} from 'lucide-react';
import {
  getAdminTeams, createAdminTeam, createAdminTeamsBulk, updateAdminTeam,
  resetAdminTeamPassword, deleteAdminTeam,
} from '../../services/api';
import { parseTeamList, parseMemberLines, capitalizeWords } from '../../utils/parseTeamList';

/*
 * Tab "Tim Peserta" di Panel Admin.
 * Admin mendaftarkan kelompok peserta (satu per satu, atau tempel daftar dari
 * WhatsApp), dan sistem langsung membuat akun Portal Tim untuk tiap kelompok.
 * Kata sandi hanya tampil sekali (saat dibuat / di-reset), karena database
 * hanya menyimpan hash-nya.
 */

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
// Form: daftarkan / ubah satu kelompok
// ─────────────────────────────────────────────────────────────────────────────
function TeamFormModal({ team, onClose, onSubmit, saving }) {
  const isEdit = Boolean(team);
  const [form, setForm] = useState(() => ({
    nama_tim: team?.nama_tim || '',
    lokasi: team?.lokasi || '',
    nama_ketua: team?.nama_ketua || '',
    telepon: team?.telepon || '',
    target_pohon: team?.target_pohon || 10,
    anggotaText: (team?.anggota || []).join('\n'),
    catatan: team?.catatan || '',
    username: '',
    password: '',
  }));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const anggota = parseMemberLines(form.anggotaText);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      nama_tim: form.nama_tim.trim(),
      lokasi: form.lokasi.trim(),
      nama_ketua: form.nama_ketua.trim(),
      telepon: form.telepon.trim(),
      target_pohon: Number(form.target_pohon) || 10,
      anggota,
      catatan: form.catatan.trim(),
    };
    if (!isEdit) {
      payload.username = form.username.trim();
      payload.password = form.password;
    }
    onSubmit(payload);
  };

  return (
    <Modal
      title={isEdit ? 'Ubah Data Kelompok' : 'Daftarkan Kelompok Peserta'}
      subtitle={isEdit ? team.nama_tim : 'Akun Portal Tim dibuat otomatis setelah disimpan.'}
      icon={isEdit ? Pencil : UserPlus}
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div>
            <label className={labelCls}>Nama kelompok *</label>
            <input required minLength={2} value={form.nama_tim} onChange={set('nama_tim')} placeholder="mis. POKDAN BIOFLOK 1" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Lokasi / kampung</label>
            <input value={form.lokasi} onChange={set('lokasi')} placeholder="mis. Bukik Kadik (Bukik Lagan)" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Ketua / narahubung</label>
              <input value={form.nama_ketua} onChange={set('nama_ketua')} placeholder="opsional" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>No. WhatsApp</label>
              <input value={form.telepon} onChange={set('telepon')} placeholder="08xx (opsional)" inputMode="tel" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Target pohon</label>
            <input type="number" min={1} max={60000} required value={form.target_pohon} onChange={set('target_pohon')} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Catatan panitia</label>
            <textarea rows={2} value={form.catatan} onChange={set('catatan')} placeholder="opsional" className={inputCls} />
          </div>

          {!isEdit && (
            <div className="rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-gray-600 cursor-pointer"
              >
                Atur username / kata sandi sendiri
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showAdvanced && (
                <div className="grid grid-cols-2 gap-3 px-3 pb-3">
                  <div>
                    <label className={labelCls}>Username</label>
                    <input value={form.username} onChange={set('username')} placeholder="otomatis: FTH1, FTH2, …" className={`${inputCls} font-mono`} />
                  </div>
                  <div>
                    <label className={labelCls}>Kata sandi</label>
                    <input value={form.password} onChange={set('password')} placeholder="otomatis: TANAM1, TANAM2, …" minLength={6} className={`${inputCls} font-mono`} />
                  </div>
                  <p className="col-span-2 text-[11px] text-gray-500">
                    Kosongkan agar sistem memberi nomor urut berikutnya: username FTH1, FTH2, … dengan kata sandi TANAM1, TANAM2, … (nomor sama).
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <label className={labelCls}>
            Anggota kelompok <span className="normal-case font-semibold text-emerald-700">({anggota.length} orang)</span>
          </label>
          <textarea
            value={form.anggotaText}
            onChange={set('anggotaText')}
            rows={14}
            placeholder={'Satu nama per baris, boleh bernomor:\n1. Sabir Munir\n2. Yulidar\n3. Del Dahlia'}
            className={`${inputCls} flex-1 min-h-[220px] leading-relaxed`}
          />
          <p className="mt-1 text-[11px] text-gray-500">Nomor urut otomatis dibuang dan huruf awal nama dirapikan.</p>
        </div>

        <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer">
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg text-sm font-bold bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] shadow-sm cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Menyimpan…' : isEdit ? 'Simpan Perubahan' : 'Daftarkan & Buat Akun'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Impor: tempel daftar kelompok dari WhatsApp
// ─────────────────────────────────────────────────────────────────────────────
function ImportModal({ onClose, onSubmit, saving }) {
  const [text, setText] = useState('');
  const [drafts, setDrafts] = useState(null);

  const handleParse = () => {
    setDrafts(parseTeamList(text).map((t) => ({ ...t, target_pohon: 10 })));
  };

  const updateDraft = (idx, key, value) =>
    setDrafts((list) => list.map((d, i) => (i === idx ? { ...d, [key]: value } : d)));

  const totalMembers = (drafts || []).reduce((sum, d) => sum + d.anggota.length, 0);

  return (
    <Modal
      title="Tempel Daftar Kelompok"
      subtitle="Salin pesan berisi daftar kelompok & anggota (mis. dari WhatsApp), lalu tempel di sini."
      icon={ClipboardPaste}
      onClose={onClose}
      wide
    >
      {!drafts ? (
        <div className="space-y-3">
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={14}
            placeholder={'POKDAN BIOFLOK 1\nBukik kadik (bukik Lagan)\n1. Sabir munir\n2. Yulidar\n…\n\nPOKDAN BERKAH 2\n(Guo)\n1. Dio pranata\n…'}
            className={`${inputCls} font-mono text-xs leading-relaxed`}
          />
          <div className="flex items-start gap-2 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Format yang dikenali: <strong>nama kelompok</strong>, baris <strong>lokasi</strong> (boleh dalam kurung),
              lalu <strong>daftar anggota bernomor</strong>. Kalimat pembuka seperti “Ini yaa kak..” otomatis diabaikan.
              Hasilnya bisa diperiksa dan diubah sebelum disimpan.
            </span>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer">
              Batal
            </button>
            <button
              type="button"
              onClick={handleParse}
              disabled={!text.trim()}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-bold bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] cursor-pointer disabled:opacity-50"
            >
              <ListChecks className="w-4 h-4" /> Baca Daftar
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {drafts.length === 0 ? (
            <div className="p-6 text-center rounded-xl border-2 border-dashed border-gray-200 text-sm text-gray-600">
              Tidak ada kelompok yang terbaca. Pastikan tiap kelompok diikuti daftar anggota bernomor (1., 2., 3., …).
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-700">
                Terbaca <strong>{drafts.length} kelompok</strong> dengan total <strong>{totalMembers} anggota</strong>.
                Periksa nama, lokasi, dan target pohon sebelum mendaftarkan.
              </p>
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
                {drafts.map((d, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50/60 space-y-3">
                    <div className="flex items-start gap-2">
                      <div className="grid flex-1 gap-2 sm:grid-cols-[1.4fr_1.2fr_0.6fr]">
                        <div>
                          <label className={labelCls}>Nama kelompok</label>
                          <input value={d.nama_tim} onChange={(e) => updateDraft(idx, 'nama_tim', e.target.value)} className={inputCls} />
                        </div>
                        <div>
                          <label className={labelCls}>Lokasi</label>
                          <input value={d.lokasi} onChange={(e) => updateDraft(idx, 'lokasi', e.target.value)} className={inputCls} />
                        </div>
                        <div>
                          <label className={labelCls}>Target</label>
                          <input type="number" min={1} max={60000} value={d.target_pohon} onChange={(e) => updateDraft(idx, 'target_pohon', e.target.value)} className={inputCls} />
                        </div>
                      </div>
                      <button
                        type="button"
                        title="Jangan daftarkan kelompok ini"
                        onClick={() => setDrafts((list) => list.filter((_, i) => i !== idx))}
                        className="mt-5 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div>
                      <span className={labelCls}>{d.anggota.length} anggota</span>
                      <div className="flex flex-wrap gap-1.5">
                        {d.anggota.map((nama, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-white border border-gray-200 text-xs text-gray-700">
                            {nama}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-gray-100">
            <button type="button" onClick={() => setDrafts(null)} className="px-4 py-2 rounded-lg text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer">
              ← Ubah teks
            </button>
            <button
              type="button"
              disabled={saving || drafts.length === 0}
              onClick={() =>
                onSubmit(
                  drafts.map((d) => ({
                    nama_tim: d.nama_tim.trim(),
                    lokasi: capitalizeWords(d.lokasi || ''),
                    target_pohon: Number(d.target_pohon) || 10,
                    anggota: d.anggota,
                  }))
                )
              }
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-bold bg-[#063F35] hover:bg-[#084f43] text-[#F4B91F] cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              {saving ? 'Mendaftarkan…' : `Daftarkan ${drafts.length} Kelompok & Buat Akun`}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Kredensial: tampil sekali setelah daftar / reset sandi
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
      ['Nama Kelompok', 'Lokasi', 'Username', 'Kata Sandi', 'Link Portal', 'Jumlah Anggota'],
      ...items.map(({ team, credentials }) => [
        team.nama_tim, team.lokasi, credentials.username, credentials.password, credentials.portalUrl, team.anggota?.length ?? 0,
      ]),
    ];
    const csv = '﻿sep=;\r\n' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `Akun_Tim_Festival_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      title={items.length > 1 ? `${items.length} Akun Portal Tim Siap` : 'Akun Portal Tim Siap'}
      subtitle="Kirim ke tiap kelompok sekarang."
      icon={KeyRound}
      onClose={onClose}
      wide={items.length > 1}
      dismissible={false}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Kata sandi <strong>hanya tampil sekali</strong>. Setelah jendela ini ditutup, sandi tidak bisa dilihat lagi;
            gunakan <strong>Reset Sandi</strong> bila ada kelompok yang lupa.
          </span>
        </div>

        <div className={`grid gap-3 ${items.length > 1 ? 'sm:grid-cols-2' : ''} max-h-[55vh] overflow-y-auto pr-1`}>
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
                  {team.telepon ? 'Kirim WA' : 'Pilih Kontak WA'}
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
// Kartu satu kelompok
// ─────────────────────────────────────────────────────────────────────────────
function TeamCard({ team, busy, onEdit, onResetPassword, onToggleActive, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const target = team.target_pohon || 1;
  const pct = Math.min(100, Math.round((team.total_approved / target) * 100));
  const shownMembers = expanded ? team.anggota : team.anggota.slice(0, 6);
  const hiddenCount = team.anggota.length - shownMembers.length;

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
          <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${team.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'}`}>
            {team.is_active ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-600">
          <span className="font-mono">
            User: <strong className="text-gray-900">{team.username}</strong>
          </span>
          {team.nama_ketua && (
            <span className="flex items-center gap-1"><UserRound className="w-3 h-3" /> {team.nama_ketua}</span>
          )}
          {team.telepon && (
            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {team.telepon}</span>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 mb-1.5">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {team.anggota.length} anggota</span>
            {team.anggota.length > 6 && (
              <button type="button" onClick={() => setExpanded((v) => !v)} className="text-emerald-700 hover:underline cursor-pointer">
                {expanded ? 'Ringkas' : 'Lihat semua'}
              </button>
            )}
          </div>
          {team.anggota.length === 0 ? (
            <p className="text-[11px] italic text-gray-400">Belum ada anggota dicatat.</p>
          ) : (
            <div className="flex flex-wrap gap-1">
              {shownMembers.map((nama, i) => (
                <span key={i} className="px-2 py-0.5 rounded-full bg-gray-100 text-[11px] text-gray-700">{nama}</span>
              ))}
              {hiddenCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[11px] font-bold text-emerald-700">+{hiddenCount} lainnya</span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600">
            <span className="flex items-center gap-1"><Sprout className="w-3 h-3 text-emerald-600" /> Pohon terverifikasi</span>
            <span className="text-emerald-700 font-bold">{team.total_approved}/{team.target_pohon}</span>
          </div>
          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-600 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-400">
            <span>Menunggu verifikasi: {team.total_pending}</span>
            <span>Total input: {team.total_planted}</span>
          </div>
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
          title={team.total_planted > 0 ? 'Sudah mencatat titik tanam — nonaktifkan saja' : 'Hapus kelompok'}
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

  const [formTeam, setFormTeam] = useState(undefined); // undefined = closed, null = new, object = edit
  const [importOpen, setImportOpen] = useState(false);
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
      else setError(err.message || 'Gagal memuat daftar kelompok.');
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

  const handleSubmitForm = async (payload) => {
    setSaving(true);
    try {
      if (formTeam) {
        const res = await updateAdminTeam(token, formTeam.id, payload);
        replaceTeam(res.team);
        notify?.(res.message);
      } else {
        const res = await createAdminTeam(token, payload);
        setTeams((list) => [res.team, ...list]);
        setCredentials([{ team: res.team, credentials: res.credentials }]);
        notify?.(res.message);
      }
      setFormTeam(undefined);
    } catch (err) {
      handleError(err, 'Gagal menyimpan data kelompok.');
    } finally {
      setSaving(false);
    }
  };

  const handleImport = async (drafts) => {
    setSaving(true);
    try {
      const res = await createAdminTeamsBulk(token, drafts);
      setTeams((list) => [...res.results.map((r) => r.team), ...list]);
      setCredentials(res.results);
      setImportOpen(false);
      notify?.(res.message);
    } catch (err) {
      handleError(err, 'Gagal mendaftarkan kelompok.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (team) => {
    const legacyUsername = !/^fth[0-9]+$/i.test(team.username || '');
    const renameNote = legacyUsername ? `\nUsername "${team.username}" juga diganti ke format FTH (nomor urut berikutnya).` : '';
    if (!window.confirm(`Buat kata sandi baru untuk "${team.nama_tim}"?\nKata sandi lama langsung tidak berlaku.${renameNote}`)) return;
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
    if (!next && !window.confirm(`Nonaktifkan akun "${team.nama_tim}"? Kelompok ini tidak bisa masuk ke Portal Tim sampai diaktifkan lagi.`)) return;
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
    if (!window.confirm(`Hapus kelompok "${team.nama_tim}" beserta ${team.anggota.length} data anggotanya? Tindakan ini tidak bisa dibatalkan.`)) return;
    setBusyId(team.id);
    try {
      await deleteAdminTeam(token, team.id);
      setTeams((list) => list.filter((t) => t.id !== team.id));
      notify?.(`Kelompok "${team.nama_tim}" dihapus.`);
    } catch (err) {
      handleError(err, 'Gagal menghapus kelompok.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter((t) =>
      [t.nama_tim, t.lokasi, t.username, t.nama_ketua, ...t.anggota]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [teams, query]);

  const summary = useMemo(() => ({
    kelompok: teams.length,
    anggota: teams.reduce((s, t) => s + t.anggota.length, 0),
    aktif: teams.filter((t) => t.is_active).length,
    terverifikasi: teams.reduce((s, t) => s + t.total_approved, 0),
    target: teams.reduce((s, t) => s + (t.target_pohon || 0), 0),
  }), [teams]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & actions */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-[#063F35]">Tim Peserta Festival</h2>
            <p className="text-xs text-gray-500 max-w-xl">
              Daftarkan kelompok peserta beserta anggotanya. Setiap kelompok otomatis mendapat akun Portal Tim
              untuk mencatat titik tanam beserta foto dan koordinat GPS.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-[#063F35] bg-[#F4B91F] hover:bg-[#e3a918] px-3.5 py-2 rounded-lg shadow-sm cursor-pointer"
            >
              <ClipboardPaste className="w-4 h-4" /> Tempel dari WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setFormTeam(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-[#F4B91F] bg-[#063F35] hover:bg-[#084f43] px-3.5 py-2 rounded-lg shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" /> Daftarkan Kelompok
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
            ['Kelompok terdaftar', summary.kelompok, Users],
            ['Total anggota', summary.anggota, UserRound],
            ['Akun aktif', `${summary.aktif}/${summary.kelompok}`, KeyRound],
            ['Pohon terverifikasi', `${summary.terverifikasi.toLocaleString('id-ID')} / ${summary.target.toLocaleString('id-ID')}`, Sprout],
          ].map(([label, value, Icon]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-gray-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <Icon className="w-3.5 h-3.5 text-emerald-600" /> {label}
              </div>
              <div className="mt-1 text-xl font-black text-[#063F35]">{value}</div>
            </div>
          ))}
        </div>

        {teams.length > 0 && (
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kelompok, lokasi, anggota, username…"
              className={`${inputCls} pl-9`}
            />
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      )}

      {/* Team list */}
      {teams.length === 0 && !loading ? (
        <div className="bg-white rounded-2xl p-10 text-center border-2 border-dashed border-gray-200 space-y-3">
          <Users className="w-10 h-10 text-gray-400 mx-auto" />
          <h4 className="text-sm font-bold text-gray-700">Belum ada kelompok terdaftar</h4>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Klik <strong>Tempel dari WhatsApp</strong> untuk mendaftarkan banyak kelompok sekaligus dari pesan daftar anggota,
            atau <strong>Daftarkan Kelompok</strong> untuk mengisi satu per satu.
          </p>
        </div>
      ) : filtered.length === 0 && query ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 text-sm text-gray-500">
          Tidak ada kelompok yang cocok dengan “{query}”.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((team) => (
            <TeamCard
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

      {formTeam !== undefined && (
        <TeamFormModal
          team={formTeam}
          saving={saving}
          onClose={() => setFormTeam(undefined)}
          onSubmit={handleSubmitForm}
        />
      )}
      {importOpen && (
        <ImportModal saving={saving} onClose={() => setImportOpen(false)} onSubmit={handleImport} />
      )}
      {credentials && (
        <CredentialsModal items={credentials} onClose={() => setCredentials(null)} />
      )}
    </div>
  );
}

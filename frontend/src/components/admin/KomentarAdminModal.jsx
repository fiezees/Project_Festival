import React, { useEffect, useState } from 'react';
import { MessageSquare, Trash2, RefreshCw, X } from 'lucide-react';
import { getAdminNewsComments, deleteAdminNewsComment } from '../../services/api';

function waktu(nilai) {
  const d = new Date(String(nilai || '').replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Moderasi komentar satu berita: lihat semua komentar dan hapus yang melanggar. */
export default function KomentarAdminModal({ article, token, onClose, onJumlah }) {
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');
  const [konfirmasiId, setKonfirmasiId] = useState(null);
  const [menghapusId, setMenghapusId] = useState(null);

  useEffect(() => {
    let aktif = true;
    getAdminNewsComments(token, article.id)
      .then((res) => aktif && setDaftar(res?.data || []))
      .catch((err) => aktif && setGalat(err.message || 'Gagal memuat komentar.'))
      .finally(() => aktif && setMemuat(false));
    return () => {
      aktif = false;
    };
  }, [token, article.id]);

  useEffect(() => {
    const tutup = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', tutup);
    return () => window.removeEventListener('keydown', tutup);
  }, [onClose]);

  const hapus = async (id) => {
    setMenghapusId(id);
    setGalat('');
    try {
      await deleteAdminNewsComment(token, id);
      const sisa = daftar.filter((k) => k.id !== id);
      setDaftar(sisa);
      onJumlah?.(sisa.length);
    } catch (err) {
      setGalat(err.message || 'Gagal menghapus komentar.');
    } finally {
      setMenghapusId(null);
      setKonfirmasiId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 animate-fade-in text-left"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="komentar-admin-judul"
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[88vh] overflow-hidden border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-200 bg-gray-50">
          <div className="min-w-0">
            <p id="komentar-admin-judul" className="flex items-center gap-1.5 text-sm font-bold text-[#063F35]">
              <MessageSquare className="w-4 h-4" />
              Komentar Pembaca ({memuat ? '…' : daftar.length})
            </p>
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{article.judul}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 flex-shrink-0 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-600 flex items-center justify-center"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-3">
          <p className="text-[11px] text-gray-500">
            Komentar langsung tayang di halaman berita. Hapus komentar yang kasar, menyesatkan, atau berisi promosi.
          </p>

          {galat && <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{galat}</p>}

          {memuat ? (
            <div className="py-10 text-center">
              <RefreshCw className="w-6 h-6 text-[#063F35] animate-spin mx-auto mb-2" />
              <p className="text-xs text-gray-500">Memuat komentar...</p>
            </div>
          ) : daftar.length === 0 ? (
            <p className="py-10 text-center text-xs text-gray-500">Belum ada komentar pada berita ini.</p>
          ) : (
            <ul className="space-y-2">
              {daftar.map((k) => (
                <li key={k.id} className="p-3 rounded-xl border border-gray-200 bg-white">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs">
                        <strong className="text-gray-900">{k.nama}</strong>
                        <span className="text-gray-400"> • {waktu(k.created_at)}</span>
                      </p>
                      <p className="text-sm text-gray-700 mt-1 whitespace-pre-line break-words">{k.isi}</p>
                    </div>
                    {konfirmasiId === k.id ? (
                      <div className="flex flex-shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => hapus(k.id)}
                          disabled={menghapusId === k.id}
                          className="px-2.5 py-1 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg disabled:opacity-60"
                        >
                          {menghapusId === k.id ? 'Menghapus…' : 'Hapus'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setKonfirmasiId(null)}
                          className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setKonfirmasiId(k.id)}
                        className="p-1.5 flex-shrink-0 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        title="Hapus komentar ini"
                        aria-label={`Hapus komentar dari ${k.nama}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

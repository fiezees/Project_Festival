/**
 * DATA ASLI — situs profil Galapagos.
 *
 * Isi dengan data resmi dari sekretariat. Setiap isian yang dibiarkan kosong
 * ('') membuat elemennya disembunyikan otomatis di beranda dan footer, jadi
 * tidak ada data contoh yang tampil ke pengunjung.
 */
export const DATA_ASLI = {
  whatsapp: '',           // nomor WhatsApp sekretariat, contoh format: '+62 812-0000-0000'
  telepon: '',            // telepon kantor (bila berbeda dari WhatsApp)
  email: '',              // contoh format: 'nama@domain.id'
  // Akun resmi Perkumpulan (bio: "Perkumpulan Legal Akte Notaris M Ishaq, SH & SK KUMHAM
  // AHU-0004267.AH.01.07.2019 · Anggota Alumni SMAN 1 Pdg ...").
  instagram: 'https://www.instagram.com/galapagos.indonesia/',
  facebook: '',           // link lengkap, contoh: 'https://facebook.com/halaman'
  pendaftaranRelawan: '', // link formulir atau WhatsApp, contoh: 'https://wa.me/62812...'
  caraMendukung: '',      // teks penjelasan cara mendukung, atau link lengkap
  jumlahNagari: '',       // angka, contoh: '24'
};

/** Pesan awal saat calon relawan membuka WhatsApp sekretariat. */
export const PESAN_RELAWAN = 'Halo Galapagos, saya ingin jadi relawan.';

/** Nomor WhatsApp (format bebas) → tautan wa.me, opsional dengan pesan awal. */
export const waHref = (nomor, pesan) => {
  let digits = nomor.replace(/\D/g, '');
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  return `https://wa.me/${digits}${pesan ? `?text=${encodeURIComponent(pesan)}` : ''}`;
};

/** Link pendaftaran relawan: formulir bila ada, selain itu WhatsApp sekretariat. */
export const linkRelawan = () => DATA_ASLI.pendaftaranRelawan
  || (DATA_ASLI.whatsapp ? waHref(DATA_ASLI.whatsapp, PESAN_RELAWAN) : '');

/** Nama akun dari link Instagram, mis. '@sispala.galapagos'. */
export const igHandle = (url) => {
  const m = url.match(/instagram\.com\/([^/?#]+)/i);
  return m ? `@${m[1]}` : 'Instagram';
};

/** Nomor telepon → tautan tel: (hanya angka dan tanda +). */
export const telHref = (tel) => `tel:${tel.replace(/[^\d+]/g, '')}`;

/** Benar bila isian berupa tautan web. */
export const isUrl = (v) => /^https?:\/\//i.test(v);

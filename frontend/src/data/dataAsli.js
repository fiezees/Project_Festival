/**
 * DATA ASLI — situs profil Galapagos.
 *
 * Isi dengan data resmi dari sekretariat. Setiap isian yang dibiarkan kosong
 * ('') membuat elemennya disembunyikan otomatis di beranda dan footer, jadi
 * tidak ada data contoh yang tampil ke pengunjung.
 */
export const DATA_ASLI = {
  telepon: '',            // contoh format: '+62 812-0000-0000'
  email: '',              // contoh format: 'nama@domain.id'
  instagram: '',          // link lengkap, contoh: 'https://instagram.com/akun'
  facebook: '',           // link lengkap, contoh: 'https://facebook.com/halaman'
  pendaftaranRelawan: '', // link formulir atau WhatsApp, contoh: 'https://wa.me/62812...'
  caraMendukung: '',      // teks penjelasan cara mendukung, atau link lengkap
  jumlahNagari: '',       // angka, contoh: '24'
};

/** Nomor telepon → tautan tel: (hanya angka dan tanda +). */
export const telHref = (tel) => `tel:${tel.replace(/[^\d+]/g, '')}`;

/** Benar bila isian berupa tautan web. */
export const isUrl = (v) => /^https?:\/\//i.test(v);

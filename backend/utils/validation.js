const { z } = require('zod');

/**
 * Removes dangerous HTML tags/attributes while keeping plain text / safe formatting intact.
 */
function sanitizePlainText(value, maxLen = 5000) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeArticleContent(value, maxLen = 100000) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<\s*(script|iframe|object|embed|style|link|meta|base)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|iframe|object|embed|link|meta|base)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, '')
    .replace(/javascript\s*:/gi, '')
    .trim()
    .slice(0, maxLen);
}

function parsePositiveInt(val) {
  if (typeof val === 'number' && Number.isInteger(val) && val > 0) return val;
  if (typeof val === 'string' && /^\d+$/.test(val.trim())) {
    const parsed = Number(val.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0) return parsed;
  }
  return null;
}

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username wajib diisi').max(80),
  password: z.string().min(1, 'Kata sandi wajib diisi').max(200),
});

/** "  fth  0123 " → "FTH 0123" */
function normalKodePohon(teks) {
  return String(teks ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
}

const plantingPointSchema = z.object({
  latitude: z.coerce
    .number({ invalid_type_error: 'Latitude wajib berupa angka' })
    .min(-90, 'Latitude tidak valid')
    .max(90, 'Latitude tidak valid'),
  longitude: z.coerce
    .number({ invalid_type_error: 'Longitude wajib berupa angka' })
    .min(-180, 'Longitude tidak valid')
    .max(180, 'Longitude tidak valid'),
  lokasi_id: z.string().trim().min(1).max(40).optional().default('batu-busuak'),
  lokasi_nama: z.string().trim().min(1).max(120).optional().default('Batu Busuak, Lambung Bukit'),
  jenis_pohon: z.string().trim().min(1).max(80).optional().default('Trembesi'),
  umur_tanam_bulan: z.coerce.number().int().min(0).max(1200).optional().default(1),
  jangka_hidup_tahun: z.coerce.number().int().min(1).max(1000).optional().default(40),
  clear_foto_before: z.union([z.boolean(), z.string()]).optional(),
  clear_foto_after: z.union([z.boolean(), z.string()]).optional(),
  // Dikirim Portal Tim untuk titik yang disimpan dulu di ponsel. Nilai yang aneh diabaikan saja,
  // supaya catatan lapangan tidak tertahan karena keterangan tambahan.
  client_uuid: z.string().uuid().optional().catch(undefined),
  dicatat_pada: z.coerce
    .date()
    .refine((d) => d.getTime() > Date.UTC(2020, 0, 1) && d.getTime() < Date.now() + 10 * 60 * 1000)
    .optional()
    .catch(undefined),
  akurasi_gps: z.coerce.number().min(0).max(100000).optional().catch(undefined),
  // ID pohon dari kartu laminasi, mis. "FTH-0123". Huruf besar, spasi dirapikan.
  kode_pohon: z.preprocess(
    (v) => (typeof v === 'string' ? normalKodePohon(v) || undefined : v),
    z
      .string()
      .max(40, 'ID pohon maksimal 40 karakter.')
      .regex(/^[A-Z0-9][A-Z0-9 ._/-]*$/, 'ID pohon hanya boleh berisi huruf, angka, tanda hubung (-), titik, atau garis miring.')
      .optional()
  ),
});

const optionalText = (max) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() : v),
    z.string().max(max).nullable().optional(),
  ).transform((v) => (v ? v : null));

const teamFieldShapes = {
  nama_tim: z.string().trim().min(2, 'Nama kelompok minimal 2 karakter').max(150),
  lokasi: optionalText(150),
  nama_ketua: optionalText(150),
  telepon: z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() : v),
    z.string().max(50)
      .regex(/^[0-9+\-\s()]*$/, 'Nomor WhatsApp hanya boleh berisi angka dan tanda penghubung')
      .nullable().optional(),
  ).transform((v) => (v ? v : null)),
  target_pohon: z.coerce.number().int().min(1, 'Target pohon minimal 1').max(60000),
  catatan: optionalText(2000),
  anggota: z
    .array(z.string().trim().min(1).max(120))
    .max(200, 'Maksimal 200 anggota per kelompok'),
};

const teamFieldsSchema = z.object({
  ...teamFieldShapes,
  target_pohon: teamFieldShapes.target_pohon.optional().default(10),
  anggota: teamFieldShapes.anggota.optional().default([]),
});

const teamCreateSchema = teamFieldsSchema.extend({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{4,60}$/, 'Username 4-60 karakter: huruf kecil, angka, titik, minus, atau garis bawah')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  password: z
    .string()
    .min(6, 'Kata sandi minimal 6 karakter')
    .max(100)
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

// PATCH semantics: only the fields that are sent are changed (no defaults here).
const teamUpdateSchema = z.object(teamFieldShapes).partial().extend({
  is_active: z.union([z.boolean(), z.number(), z.string()]).optional(),
});

const teamBulkCreateSchema = z.object({
  teams: z.array(teamCreateSchema).min(1, 'Tidak ada kelompok untuk didaftarkan').max(100),
});

const teamResetPasswordSchema = z.object({
  password: z
    .string()
    .min(6, 'Kata sandi minimal 6 karakter')
    .max(100)
    .optional()
    .or(z.literal('').transform(() => undefined)),
});

// Tanpa nilai bawaan: dipakai juga untuk pembaruan sebagian, yang tidak boleh menimpa kolom yang tidak dikirim.
const beritaFields = {
  judul: z.string().trim().min(3, 'Judul berita minimal 3 karakter').max(255),
  ringkasan: z.string().trim().max(1000).optional(),
  konten: z.string().trim().min(10, 'Konten artikel berita minimal 10 karakter').max(100000),
  gambar_url: z.string().trim().max(500).nullable().optional(),
  kategori: z.string({ error: 'Kategori berita wajib dipilih' }).trim().min(1, 'Kategori berita wajib dipilih').max(100),
  penulis: z.string().trim().min(1).max(150),
  waktu_baca: z.string().trim().max(50).optional(),
  status: z.enum(['published', 'draft', 'archived']),
  is_featured: z.union([z.boolean(), z.number(), z.string()]),
  // Berita dari media lain: kartu berita membuka tautan aslinya.
  sumber_url: z
    .union([
      z.literal(''),
      z.string().trim().max(500).url('Link berita asli tidak valid').regex(/^https?:\/\//i, 'Link berita asli harus diawali http:// atau https://'),
    ])
    .nullable()
    .optional(),
  sumber_nama: z.string().trim().max(150).nullable().optional(),
  // Tanggal terbit asli (YYYY-MM-DD), terutama untuk berita dari media lain.
  tanggal_terbit: z
    .union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal terbit tidak valid')])
    .nullable()
    .optional()
    .transform((v) => (v ? `${v} 08:00:00` : undefined)),
};

const beritaCreateSchema = z.object({
  ...beritaFields,
  penulis: beritaFields.penulis.optional().default('Tim Redaksi Festival'),
  status: beritaFields.status.optional().default('published'),
  is_featured: beritaFields.is_featured.optional().default(0),
});

const beritaUpdateSchema = z.object(beritaFields).partial();

// Komentar pembaca pada berita tulisan sendiri. `situs` adalah jebakan bot: kolom tersembunyi
// yang dibiarkan kosong oleh manusia.
const komentarSchema = z.object({
  nama: z.string({ error: 'Nama wajib diisi' }).trim().min(2, 'Nama minimal 2 karakter').max(60, 'Nama maksimal 60 karakter'),
  isi: z.string({ error: 'Komentar wajib diisi' }).trim().min(3, 'Komentar minimal 3 karakter').max(1000, 'Komentar maksimal 1.000 karakter'),
  situs: z.string().max(200).optional(),
});

module.exports = {
  sanitizePlainText,
  sanitizeArticleContent,
  parsePositiveInt,
  loginSchema,
  plantingPointSchema,
  normalKodePohon,
  teamCreateSchema,
  teamUpdateSchema,
  teamBulkCreateSchema,
  teamResetPasswordSchema,
  beritaCreateSchema,
  beritaUpdateSchema,
  komentarSchema,
};

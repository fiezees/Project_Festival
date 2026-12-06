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

const proposalCreateSchema = z.object({
  nama_tim: z.string().trim().min(2, 'Nama tim minimal 2 karakter').max(150),
  nama_ketua: z.string().trim().min(2, 'Nama ketua minimal 2 karakter').max(150),
  email: z.string().trim().email('Format email tidak valid').max(150),
  telepon: z
    .string()
    .trim()
    .min(6, 'Nomor telepon tidak valid')
    .max(50)
    .regex(/^[0-9+\-\s()]+$/, 'Nomor telepon hanya boleh berisi angka dan tanda penghubung'),
  catatan: z.string().trim().max(2000).optional().default(''),
});

const proposalStatusSchema = z.object({
  status: z.enum(['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak']),
  catatan_admin: z.string().trim().max(2000).nullable().optional(),
});

const proposalBulkStatusSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(200),
  status: z.enum(['Menunggu', 'Ditinjau', 'Diterima', 'Ditolak']),
});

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
  lokasi_nama: z.string().trim().min(1).max(120).optional().default('Batu Busuak'),
  jenis_pohon: z.string().trim().min(1).max(80).optional().default('Trembesi'),
  umur_tanam_bulan: z.coerce.number().int().min(0).max(1200).optional().default(1),
  jangka_hidup_tahun: z.coerce.number().int().min(1).max(1000).optional().default(40),
  clear_foto_after: z.union([z.boolean(), z.string()]).optional(),
});

const generateTeamSchema = z.object({
  proposal_id: z.coerce.number().int().positive('proposal_id tidak valid'),
  target_pohon: z.coerce.number().int().min(1).max(10000).optional().default(10),
  custom_password: z.string().max(100).optional().default(''),
});

const verifyPointSchema = z.object({
  status_verifikasi: z.enum(['approved', 'rejected', 'pending']),
  catatan_verifikasi: z.string().trim().max(2000).nullable().optional(),
});

const beritaCreateSchema = z.object({
  judul: z.string().trim().min(3, 'Judul berita minimal 3 karakter').max(255),
  ringkasan: z.string().trim().max(1000).optional(),
  konten: z.string().trim().min(10, 'Konten artikel berita minimal 10 karakter').max(100000),
  gambar_url: z.string().trim().max(500).nullable().optional(),
  kategori: z.string().trim().min(1).max(100).optional().default('Umum'),
  penulis: z.string().trim().min(1).max(150).optional().default('Tim Redaksi Festival'),
  waktu_baca: z.string().trim().max(50).optional(),
  status: z.enum(['published', 'draft', 'archived']).optional().default('published'),
  is_featured: z.union([z.boolean(), z.number(), z.string()]).optional().default(0),
});

const beritaUpdateSchema = beritaCreateSchema.partial();

module.exports = {
  sanitizePlainText,
  sanitizeArticleContent,
  parsePositiveInt,
  loginSchema,
  proposalCreateSchema,
  proposalStatusSchema,
  proposalBulkStatusSchema,
  plantingPointSchema,
  generateTeamSchema,
  verifyPointSchema,
  beritaCreateSchema,
  beritaUpdateSchema,
};

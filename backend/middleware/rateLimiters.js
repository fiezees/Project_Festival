const rateLimit = require('express-rate-limit');

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  // Hanya percobaan dengan kredensial salah (4xx) yang dihitung. Login berhasil
  // dan gangguan server (5xx, mis. database mati) tidak mengunci pengguna.
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode < 400 || res.statusCode >= 500,
  message: {
    error: 'Terlalu banyak percobaan login dari jaringan Anda. Harap tunggu 15 menit sebelum mencoba lagi.',
  },
});

const uploadRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak aktivitas unggah dalam waktu singkat. Harap tunggu sebentar lalu ulangi.',
  },
});

// Portal Tim: titik yang dicatat tanpa sinyal terkirim sekaligus begitu ada sinyal, dan beberapa
// tim bisa memakai satu hotspot. Batas dihitung per akun tim, jadi pasang setelah requireTimAuth.
const timUploadRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `tim-${req.tim.id}`,
  message: {
    error: 'Terlalu banyak titik dikirim dalam waktu singkat. Harap tunggu sebentar lalu ulangi.',
  },
});

// Komentar berita: cukup longgar untuk diskusi (satu sekolah bisa berbagi satu IP), cukup
// ketat untuk menahan banjir spam. Hanya komentar yang berhasil terkirim yang dihitung.
const komentarRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 10,
  skipFailedRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak komentar dari jaringan Anda. Harap tunggu beberapa menit lalu kirim lagi.',
  },
});

const apiGlobalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak permintaan ke server. Harap coba beberapa saat lagi.',
  },
});

module.exports = {
  loginRateLimiter,
  uploadRateLimiter,
  timUploadRateLimiter,
  komentarRateLimiter,
  apiGlobalLimiter,
};

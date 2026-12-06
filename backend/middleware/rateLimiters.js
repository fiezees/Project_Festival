const rateLimit = require('express-rate-limit');

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  message: {
    error: 'Terlalu banyak percobaan login dari jaringan Anda. Harap tunggu 15 menit sebelum mencoba lagi.',
  },
});

const proposalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Terlalu banyak pengiriman berkas proposal dari jaringan Anda. Harap tunggu beberapa menit sebelum mendaftar kembali.',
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
  proposalRateLimiter,
  uploadRateLimiter,
  apiGlobalLimiter,
};

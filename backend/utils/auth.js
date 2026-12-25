const crypto = require('crypto');

const DEV_FALLBACK_SECRET = 'festival_tanam_hulu_dev_only_secret_change_in_prod';
const PBKDF2_ITERATIONS = 210000;
const LEGACY_PBKDF2_ITERATIONS = 10000;
const TOKEN_TTL_SECONDS = Number(process.env.JWT_TTL_SECONDS) || 24 * 60 * 60; // 24 hours

// Sesi login User (tim) dan Admin: tetap masuk sampai pengguna menekan Keluar. Token berlaku
// 400 hari dan diperpanjang setiap kali halaman dibuka (lihat GET /me), jadi praktis tidak habis.
const SESI_TTL_SECONDS = 400 * 24 * 60 * 60;

// Sidik kata sandi di dalam token: bila admin mengganti kata sandi, sesi lama ikut berakhir.
function sidikSandi(passwordHash) {
  return crypto.createHash('sha256').update(String(passwordHash || '')).digest('base64url').slice(0, 16);
}

/** true bila token masih cocok dengan kata sandi sekarang (token lama tanpa sidik tetap diterima). */
function sesiCocok(payload, passwordHash) {
  return !payload.sv || payload.sv === sidikSandi(passwordHash);
}

function getJwtSecret() {
  const envSecret = process.env.JWT_SECRET ? process.env.JWT_SECRET.trim() : '';
  const isProd = process.env.NODE_ENV === 'production';

  if (envSecret.length >= 32) {
    return envSecret;
  }

  if (isProd) {
    throw new Error(
      'FATAL: JWT_SECRET wajib diset minimal 32 karakter pada environment production.'
    );
  }

  if (!getJwtSecret._warned) {
    console.warn(
      '[AUTH WARNING] JWT_SECRET belum diset atau < 32 karakter. Menggunakan secret khusus development lokal.'
    );
    getJwtSecret._warned = true;
  }
  return envSecret || DEV_FALLBACK_SECRET;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto
    .pbkdf2Sync(String(password), salt, PBKDF2_ITERATIONS, 64, 'sha512')
    .toString('hex');
  return {
    salt,
    hash: `v2$${PBKDF2_ITERATIONS}$${hash}`,
  };
}

function verifyPassword(password, salt, storedHash) {
  try {
    if (!password || !salt || !storedHash) return false;

    let iterations = LEGACY_PBKDF2_ITERATIONS;
    let expectedHex = storedHash;

    if (String(storedHash).startsWith('v2$')) {
      const parts = String(storedHash).split('$');
      if (parts.length !== 3) return false;
      iterations = parseInt(parts[1], 10);
      expectedHex = parts[2];
      if (!Number.isFinite(iterations) || iterations < 10000) return false;
    }

    const derivedHex = crypto
      .pbkdf2Sync(String(password), salt, iterations, 64, 'sha512')
      .toString('hex');

    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const derivedBuf = Buffer.from(derivedHex, 'hex');
    if (expectedBuf.length === 0 || expectedBuf.length !== derivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, derivedBuf);
  } catch {
    return false;
  }
}

function generateToken(payload, ttlSeconds = TOKEN_TTL_SECONDS) {
  const secret = getJwtSecret();
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + ttlSeconds,
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, bodyB64, signatureB64] = parts;
  if (!headerB64 || !bodyB64 || !signatureB64) return null;

  try {
    const header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      return null;
    }

    const secret = getJwtSecret();
    const expectedSigB64 = crypto
      .createHmac('sha256', secret)
      .update(`${headerB64}.${bodyB64}`)
      .digest('base64url');

    const sigBuf = Buffer.from(signatureB64);
    const expectedBuf = Buffer.from(expectedSigB64);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(bodyB64, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || now > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

module.exports = {
  SESI_TTL_SECONDS,
  sidikSandi,
  sesiCocok,
  getJwtSecret,
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
};

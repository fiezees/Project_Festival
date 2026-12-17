require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const pool = require('./db');
const { getJwtSecret } = require('./utils/auth');
const { getUploadRoot, ensureDir } = require('./utils/storagePaths');
const { apiGlobalLimiter } = require('./middleware/rateLimiters');
const wilayahRoutes = require('./routes/wilayah');
const tanamRoutes = require('./routes/tanam');
const statsRoutes = require('./routes/stats');
const adminAuthRoutes = require('./routes/auth');
const adminTeamsRoutes = require('./routes/adminTeams');
const portalTimRoutes = require('./routes/portalTim');
const beritaRoutes = require('./routes/berita');
const initDatabase = require('./init_db');
const { performDatabaseBackup } = require('./utils/backupService');

// Validate JWT secret early (fails fast in NODE_ENV=production if missing/weak)
getJwtSecret();

const app = express();
const port = Number(process.env.PORT) || 3001;
const isProduction = process.env.NODE_ENV === 'production';

// Trust first reverse proxy (Railway / Cloudflare / Nginx) so req.ip & rate limiters work accurately
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(compression());

const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://localhost:4173',
  ...(process.env.FRONTEND_ORIGIN
    ? process.env.FRONTEND_ORIGIN.split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean)
    : []),
]);

const isLocalNetwork = (origin) => {
  return /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin);
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin header (server-to-server, Railway health checks, curl)
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      if (!isProduction && isLocalNetwork(normalizedOrigin)) {
        return callback(null, true);
      }

      if (process.env.ALLOW_VERCEL_PREVIEWS === 'true' && normalizedOrigin.endsWith('.vercel.app')) {
        return callback(null, true);
      }

      if (process.env.ALLOW_RAILWAY_PREVIEWS === 'true' && normalizedOrigin.endsWith('.up.railway.app')) {
        return callback(null, true);
      }

      return callback(new Error(`CORS: origin ${origin} tidak diizinkan`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Retry-After'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const uploadRoot = ensureDir(getUploadRoot());

// Pendaftaran proposal sudah ditiadakan: berkas proposal lama tidak boleh lagi diakses publik.
app.use('/uploads/proposals', (req, res) => res.status(404).json({ error: 'Berkas tidak ditemukan.' }));

// Serve uploaded static assets safely with caching
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  },
  express.static(uploadRoot, {
    maxAge: '7d',
    dotfiles: 'deny',
    index: false,
  })
);

// Railway / Load Balancer Health Check
app.get('/healthz', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (err) {
    return res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'festival-pohon-api',
    health: '/healthz',
  });
});

app.use('/api', apiGlobalLimiter);
app.use('/api/wilayah', wilayahRoutes);
app.use('/api/tanam', tanamRoutes.router);
app.use('/api/stats', statsRoutes);
app.use('/api/admin', adminAuthRoutes);
app.use('/api/admin', adminTeamsRoutes);
app.use('/api/tim', portalTimRoutes);
app.use('/api/berita', beritaRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
});

app.use((err, req, res, next) => {
  if (err && String(err.message || '').startsWith('CORS:')) {
    return res.status(403).json({ error: 'Akses ditolak oleh kebijakan CORS' });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ error: 'Terjadi kesalahan internal pada server' });
});

// Auto initialize tables on server startup. If MySQL is not up yet (e.g. XAMPP
// started after the API), keep retrying so migrations still run once it is.
const DB_INIT_RETRY_MS = 10000;
function initDatabaseWithRetry(attempt = 1) {
  initDatabase()
    .then(() => {
      if (attempt > 1) console.log(`[DB] Database terhubung & siap (percobaan ke-${attempt}).`);
    })
    .catch((err) => {
      const reason = err.code || err.message;
      if (attempt === 1) {
        console.warn(`[DB Init Warning] Database belum siap (${reason}). Mencoba lagi tiap ${DB_INIT_RETRY_MS / 1000} detik...`);
      }
      setTimeout(() => initDatabaseWithRetry(attempt + 1), DB_INIT_RETRY_MS);
    });
}
initDatabaseWithRetry();

// Automated Daily Database Backup Scheduler
function startBackupScheduler() {
  setTimeout(async () => {
    try {
      console.log('⏰ [Scheduler] Memeriksa backup otomatis database...');
      const res = await performDatabaseBackup();
      console.log(`✅ [Scheduler] Backup database otomatis tersimpan: ${res.filename}`);
    } catch (err) {
      console.warn('⚠️ [Scheduler] Backup otomatis awal ditangguhkan:', err.message);
    }
  }, 20000);

  setInterval(async () => {
    try {
      console.log('⏰ [Scheduler] Menjalankan backup otomatis 24 jam...');
      const res = await performDatabaseBackup();
      console.log(`✅ [Scheduler] Backup berkala selesai: ${res.filename}`);
    } catch (err) {
      console.warn('⚠️ [Scheduler] Gagal backup berkala:', err.message);
    }
  }, 24 * 60 * 60 * 1000);
}

app.listen(port, '0.0.0.0', () => {
  console.log(`API listening on http://localhost:${port}`);
  startBackupScheduler();
});

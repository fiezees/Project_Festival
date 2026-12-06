const path = require('path');
const fs = require('fs');

const DEFAULT_UPLOAD_ROOT = path.resolve(__dirname, '..', 'uploads');
const DEFAULT_BACKUP_DIR = path.resolve(__dirname, '..', 'backups');

function getUploadRoot() {
  const configured = process.env.UPLOAD_DIR && process.env.UPLOAD_DIR.trim();
  return path.resolve(configured || DEFAULT_UPLOAD_ROOT);
}

function getTanamUploadDir() {
  return path.join(getUploadRoot(), 'tanam');
}

// Folder lama berkas proposal (fitur pendaftaran proposal sudah dihapus; hanya dipakai untuk membersihkannya).
function getProposalsUploadDir() {
  return path.join(getUploadRoot(), 'proposals');
}

function getBeritaUploadDir() {
  return path.join(getUploadRoot(), 'berita');
}

function getBackupDir() {
  const configured = process.env.BACKUP_DIR && process.env.BACKUP_DIR.trim();
  return path.resolve(configured || DEFAULT_BACKUP_DIR);
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

/**
 * Safely resolves a filename inside baseDir, preventing path traversal.
 */
function resolveSafeFile(baseDir, fileName) {
  if (!fileName || typeof fileName !== 'string') return null;
  const baseResolved = path.resolve(baseDir);
  const safeName = path.basename(fileName);
  const targetPath = path.resolve(baseResolved, safeName);
  if (!targetPath.startsWith(baseResolved + path.sep) && targetPath !== baseResolved) {
    return null;
  }
  return targetPath;
}

module.exports = {
  getUploadRoot,
  getTanamUploadDir,
  getProposalsUploadDir,
  getBeritaUploadDir,
  getBackupDir,
  ensureDir,
  resolveSafeFile,
};

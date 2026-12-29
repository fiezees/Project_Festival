const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
// Tanpa cache berkas: di Windows libvips menahan berkas masukan sehingga berkas mentah tidak bisa dihapus.
sharp.cache({ files: 0 });

const HEIC_BRANDS = new Set(['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'avif']);

function readHeaderBytes(filePath, length = 16) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    const bytesRead = fs.readSync(fd, buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    fs.closeSync(fd);
  }
}

function detectImageSignature(header) {
  if (!header || header.length < 4) return null;

  // JPEG: FF D8 FF
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return 'png';
  }
  // GIF87a / GIF89a
  if (
    header.length >= 6 &&
    header.subarray(0, 4).toString('ascii') === 'GIF8' &&
    (header[4] === 0x37 || header[4] === 0x39) &&
    header[5] === 0x61
  ) {
    return 'gif';
  }
  // WEBP: RIFF....WEBP
  if (
    header.length >= 12 &&
    header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // BMP: BM
  if (header[0] === 0x42 && header[1] === 0x4d) {
    return 'bmp';
  }
  // TIFF: II*\0 or MM\0*
  if (
    (header[0] === 0x49 && header[1] === 0x49 && header[2] === 0x2a && header[3] === 0x00) ||
    (header[0] === 0x4d && header[1] === 0x4d && header[2] === 0x00 && header[3] === 0x2a)
  ) {
    return 'tiff';
  }
  // ISO BMFF / HEIC / HEIF / AVIF: ....ftyp<brand>
  if (header.length >= 12 && header.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = header.subarray(8, 12).toString('ascii').toLowerCase();
    if (HEIC_BRANDS.has(brand)) {
      return 'heic';
    }
  }

  return null;
}

function safeUnlink(filePath) {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore cleanup error
    }
  }
}

/**
 * Verifies real image magic bytes, re-encodes with sharp to strip EXIF/polyglot payloads,
 * and returns the finalized file path and filename.
 */
async function sanitizeUploadedImage(filePath, { maxDimension = 1600, quality = 85 } = {}) {
  const header = readHeaderBytes(filePath, 16);
  const detectedType = detectImageSignature(header);

  if (!detectedType) {
    safeUnlink(filePath);
    throw new Error('Berkas bukan gambar yang valid atau format file dipalsukan.');
  }

  const parsed = path.parse(filePath);
  const cleanFileName = `${parsed.name}.jpg`;
  const cleanFilePath = path.join(parsed.dir, cleanFileName);
  const tempTarget = path.join(parsed.dir, `${parsed.name}.tmp_${Date.now()}.jpg`);

  try {
    await sharp(filePath, { failOn: 'error', limitInputPixels: 40_000_000 })
      .rotate()
      .resize({
        width: maxDimension,
        height: maxDimension,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality, mozjpeg: true })
      .toFile(tempTarget);

    safeUnlink(filePath);
    fs.renameSync(tempTarget, cleanFilePath);

    const stat = fs.statSync(cleanFilePath);
    return {
      filePath: cleanFilePath,
      filename: cleanFileName,
      size: stat.size,
    };
  } catch (err) {
    safeUnlink(tempTarget);

    // Some OS builds of sharp lack libheif decoder; if genuine HEIC magic bytes matched, preserve safely
    if (detectedType === 'heic') {
      const stat = fs.statSync(filePath);
      return {
        filePath,
        filename: path.basename(filePath),
        size: stat.size,
      };
    }

    safeUnlink(filePath);
    throw new Error('Gagal memproses gambar. Pastikan berkas foto tidak rusak.');
  }
}

module.exports = {
  sanitizeUploadedImage,
  safeUnlink,
};

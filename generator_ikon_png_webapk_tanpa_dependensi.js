/**
 * =========================================================================
 * GENERATOR IKON PNG OTOMATIS UNTUK WEBAPK ANDROID & iOS (api/icon.js)
 * =========================================================================
 * Chrome Android WAJIB menerima ikon format image/png (minimal 192x192 &
 * 512x512) agar bersedia membuat WebAPK asli.
 *
 * Endpoint ini menghasilkan file PNG RGBA valid menggunakan modul bawaan
 * Node.js (zlib) tanpa package tambahan, lalu di-cache penuh oleh CDN Vercel.
 *
 * Route (via vercel.json):
 *   /icon-192.png          -> /api/icon?size=192&maskable=0
 *   /icon-512.png          -> /api/icon?size=512&maskable=0
 *   /icon-maskable-512.png -> /api/icon?size=512&maskable=1
 *   /apple-touch-icon.png  -> /api/icon?size=180&maskable=1
 */

const zlib = require('zlib');

// Cache buffer PNG di memori instance serverless agar render hanya sekali
const ICON_CACHE = {};

// Tabel CRC32 IEEE 802.3 untuk validasi chunk PNG
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(typeStr, dataBuf) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcInput = Buffer.concat([typeBuf, dataBuf]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

// Signed Distance Function untuk persegi panjang bersudut membulat
function sdRoundedBox(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - hx + r;
  const qy = Math.abs(py - cy) - hy + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

// Porter-Duff source-over alpha blending ke buffer RGBA
function blendPixel(raw, idx, sr, sg, sb, sa) {
  if (sa <= 0) return;
  const da = raw[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  raw[idx] = Math.round((sr * sa + raw[idx] * da * (1 - sa)) / outA);
  raw[idx + 1] = Math.round((sg * sa + raw[idx + 1] * da * (1 - sa)) / outA);
  raw[idx + 2] = Math.round((sb * sa + raw[idx + 2] * da * (1 - sa)) / outA);
  raw[idx + 3] = Math.round(outA * 255);
}

function generateKopiKitaPng(size, maskable) {
  const cacheKey = `${size}_${maskable ? 'm' : 'a'}`;
  if (ICON_CACHE[cacheKey]) return ICON_CACHE[cacheKey];

  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(rowStride * size);
  const aa = 1.35 / size;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * rowStride;
    raw[rowOffset] = 0; // PNG Filter Type 0 (None)
    const py = (y + 0.5) / size;

    for (let x = 0; x < size; x++) {
      const px = (x + 0.5) / size;
      const idx = rowOffset + 1 + x * 4;

      // 1. Latar Belakang Teal Gelap (#0a5c5b)
      let bgAlpha = 1;
      if (!maskable) {
        const bgDist = sdRoundedBox(px, py, 0.5, 0.5, 0.48, 0.48, 0.21);
        bgAlpha = clamp01(0.5 - bgDist / aa);
      }
      if (bgAlpha <= 0) continue;
      blendPixel(raw, idx, 10, 92, 91, bgAlpha);

      // 2. Aksen lingkaran lembut kuning (#facc15) di kanan atas
      const glowDist = Math.hypot(px - 0.77, py - 0.23) - 0.13;
      const glowAlpha = clamp01(0.5 - glowDist / aa) * 0.18 * bgAlpha;
      if (glowAlpha > 0) blendPixel(raw, idx, 250, 204, 21, glowAlpha);

      // 3. Badan cangkir kopi (berada aman di dalam safe zone 80% maskable)
      const cupRadius = py < 0.55 ? 0.022 : 0.075;
      const cupDist = sdRoundedBox(px, py, 0.46, 0.56, 0.155, 0.14, cupRadius);
      const cupFillA = clamp01(0.5 - cupDist / aa) * 0.36;
      if (cupFillA > 0) blendPixel(raw, idx, 21, 195, 164, cupFillA);

      // 4. Gagang cangkir di sisi kanan (#ffffff)
      if (px >= 0.605) {
        const handleRing = Math.abs(Math.hypot(px - 0.625, py - 0.55) - 0.078) - 0.02;
        const handleA = clamp01(0.5 - handleRing / aa);
        if (handleA > 0) blendPixel(raw, idx, 255, 255, 255, handleA);
      }

      // 5. Garis tepi cangkir putih tebal (#ffffff)
      const cupStrokeA = clamp01(0.5 - (Math.abs(cupDist) - 0.021) / aa);
      if (cupStrokeA > 0) blendPixel(raw, idx, 255, 255, 255, cupStrokeA);

      // 6. Tatakan cangkir kuning (#facc15)
      const saucerDist = sdRoundedBox(px, py, 0.485, 0.76, 0.205, 0.02, 0.02);
      const saucerA = clamp01(0.5 - saucerDist / aa);
      if (saucerA > 0) blendPixel(raw, idx, 250, 204, 21, saucerA);

      // 7. Tiga garis uap kopi hangat (#facc15)
      const s1 = sdRoundedBox(px, py, 0.37, 0.32, 0.017, 0.046, 0.017);
      const s2 = sdRoundedBox(px, py, 0.46, 0.305, 0.017, 0.056, 0.017);
      const s3 = sdRoundedBox(px, py, 0.55, 0.32, 0.017, 0.046, 0.017);
      const steamDist = Math.min(s1, s2, s3);
      const steamA = clamp01(0.5 - steamDist / aa);
      if (steamA > 0) blendPixel(raw, idx, 250, 204, 21, steamA);
    }
  }

  // Susun file PNG lengkap: Signature + IHDR + IDAT + IEND
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);
  ihdrData.writeUInt32BE(size, 4);
  ihdrData[8] = 8; // Bit depth: 8-bit
  ihdrData[9] = 6; // Color type: RGBA
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const pngBuffer = Buffer.concat([
    signature,
    makePngChunk('IHDR', ihdrData),
    makePngChunk('IDAT', compressed),
    makePngChunk('IEND', Buffer.alloc(0))
  ]);

  ICON_CACHE[cacheKey] = pngBuffer;
  return pngBuffer;
}

module.exports = function handler(req, res) {
  try {
    const rawSize = parseInt(req.query && req.query.size ? req.query.size : '192', 10);
    const allowedSizes = [180, 192, 512];
    const size = allowedSizes.includes(rawSize) ? rawSize : 192;
    const maskable = req.query && (req.query.maskable === '1' || req.query.maskable === 'true');

    const png = generateKopiKitaPng(size, maskable);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    res.status(200).send(png);
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Gagal membuat ikon PNG.' });
  }
};
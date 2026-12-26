// Ilustrasi kanvas untuk bagian "Mengenal Hulu": lanskap DAS, empat tahap galodo, dan potongan
// lereng dengan tiga strata akar. Semua digambar pada resolusi tetap; ukurannya mengikuti CSS.

function kotakBulat(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

function poly(x, pts, fill, stroke = null, lw = 1) {
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}

function garis(x, pts, color, w = 2) {
  x.beginPath();
  pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  x.strokeStyle = color;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.stroke();
}

function lingkaran(x, a, b, r, c) {
  x.beginPath();
  x.arc(a, b, r, 0, Math.PI * 2);
  x.fillStyle = c;
  x.fill();
}

function teks(x, t, a, b, size = 22, c = '#f7f6ed', weight = 700) {
  x.font = `${weight} ${size}px Arial, sans-serif`;
  x.fillStyle = c;
  x.fillText(t, a, b);
}

// Label ikut membesar saat kanvas tampil kecil (layar HP), supaya tetap terbaca. Faktornya diatur
// oleh setiap fungsi gambar lewat skalaLabel() sebelum label digambar.
let k = 1;
function skalaLabel(c) {
  const lebar = c.clientWidth || c.width;
  k = Math.min(2.3, Math.max(1, 11 / ((17 * lebar) / c.width)));
}

function label(x, t, a, b, w, bg = '#f5f4e8', color = '#244637') {
  const size = 17 * k;
  x.font = `700 ${size}px Arial, sans-serif`;
  const lebar = Math.max(w, x.measureText(t).width + 24 * k);
  const tinggi = 36 * k;
  const ax = Math.max(6, Math.min(a, x.canvas.width - lebar - 6));
  x.fillStyle = bg;
  kotakBulat(x, ax, b, lebar, tinggi, 7 * k);
  x.fill();
  teks(x, t, ax + 12 * k, b + tinggi * 0.67, size, color, 700);
}

function gradasi(x, a, b, c, d, stops) {
  const g = x.createLinearGradient(a, b, c, d);
  stops.forEach((s) => g.addColorStop(...s));
  return g;
}

function pohon(x, a, b, h, shade = 0) {
  const cols = ['#244e38', '#3d704b', '#568458', '#6e9761'];
  x.fillStyle = '#5c4a35';
  x.fillRect(a - 2, b - h * 0.49, 5, h * 0.49);
  const c = cols[shade % 4];
  lingkaran(x, a, b - h * 0.72, h * 0.23, c);
  lingkaran(x, a - h * 0.13, b - h * 0.6, h * 0.19, c);
  lingkaran(x, a + h * 0.15, b - h * 0.58, h * 0.18, c);
  lingkaran(x, a + h * 0.03, b - h * 0.89, h * 0.15, cols[(shade + 1) % 4]);
}

function rumah(x, a, b, s, roof = '#b9724a') {
  x.fillStyle = '#e7d9b8';
  x.fillRect(a, b, s, s * 0.62);
  poly(x, [[a - 4, b], [a + s * 0.5, b - s * 0.41], [a + s + 4, b]], roof);
  x.fillStyle = '#6f817e';
  x.fillRect(a + s * 0.2, b + s * 0.2, s * 0.17, s * 0.22);
  x.fillRect(a + s * 0.65, b + s * 0.2, s * 0.17, s * 0.22);
}

// Angka acak yang selalu sama untuk n yang sama, supaya gambar tidak berubah tiap digambar ulang.
const acak = (n) => Math.abs(Math.sin(n * 96.219 + 1.711) * 10000) % 1;

export function gambarDas(c) {
  skalaLabel(c);
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.clearRect(0, 0, W, H);
  x.fillStyle = gradasi(x, 0, 0, 0, H, [[0, '#d4e5df'], [1, '#e9e5cc']]);
  x.fillRect(0, 0, W, H);
  lingkaran(x, 1060, 120, 67, '#e7d3a4');
  poly(x, [[0, 343], [135, 156], [228, 245], [420, 77], [600, 268], [800, 164], [990, 350], [1280, 240], [1280, H], [0, H]], '#99b6a9');
  poly(x, [[0, 360], [144, 247], [250, 305], [407, 177], [528, 258], [640, 222], [760, 420], [950, 346], [1280, 360], [1280, H], [0, H]], '#6b9380');
  poly(x, [[0, 470], [105, 395], [235, 315], [348, 323], [458, 405], [542, 386], [705, 466], [790, 484], [1030, 528], [1280, 567], [1280, H], [0, H]], '#3a7254');
  poly(x, [[0, 586], [180, 433], [344, 441], [424, 507], [530, 493], [645, 555], [800, 535], [920, 607], [1280, 604], [1280, H], [0, H]], '#79a168');
  poly(x, [[0, 644], [160, 532], [315, 558], [470, 604], [610, 584], [730, 640], [920, 630], [1280, 640], [1280, H], [0, H]], '#95ad74');

  x.beginPath();
  x.moveTo(440, 300);
  x.bezierCurveTo(430, 395, 596, 420, 545, 494);
  x.bezierCurveTo(590, 558, 800, 522, 753, 592);
  x.bezierCurveTo(780, 648, 990, 650, 1130, 710);
  x.lineTo(1250, 780);
  x.lineTo(1030, 780);
  x.bezierCurveTo(990, 741, 731, 700, 700, 622);
  x.bezierCurveTo(694, 574, 500, 560, 505, 507);
  x.bezierCurveTo(570, 430, 404, 390, 430, 300);
  x.fillStyle = '#568f9c';
  x.fill();
  garis(x, [[440, 315], [437, 350], [451, 386]], '#c8e1df', 5);

  for (let i = 0; i < 76; i++) {
    const a = 20 + acak(i + 21) * 665;
    let b = 395 + acak(i + 95) * 215;
    if (a > 180 && a < 510 && b < 428) b += 85;
    if (a > 475 && a < 610 && b > 480 && b < 560) continue;
    pohon(x, a, b, 33 + acak(i + 135) * 70, i % 4);
  }
  for (let i = 0; i < 18; i++) {
    const a = 838 + acak(i + 212) * 410, b = 520 + acak(i + 250) * 57;
    rumah(x, a, b, 28 + acak(i + 215) * 15, ['#a96645', '#68837c', '#91644a'][i % 3]);
  }
  garis(x, [[806, 628], [918, 603], [1280, 663]], '#e6d8b3', 7);
  garis(x, [[930, 584], [978, 651], [1086, 672]], '#e6d8b3', 5);

  label(x, 'HULU • Bukit Barisan', 60, 75, 235);
  garis(x, [[174, 112], [214, 186], [264, 226]], '#385948', 2);
  label(x, 'ALIRAN SUNGAI', 460, 397, 184);
  garis(x, [[550, 435], [546, 474]], '#385948', 2);
  label(x, 'HILIR • Kota Padang', 965, 460, 235);
  garis(x, [[1083, 497], [1083, 550]], '#385948', 2);
}

export function gambarGalodo(c, step) {
  skalaLabel(c);
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.clearRect(0, 0, W, H);
  x.fillStyle = gradasi(x, 0, 0, 0, H, [[0, '#b9cdd0'], [1, '#e3e6d0']]);
  x.fillRect(0, 0, W, H);
  poly(x, [[0, 270], [190, 95], [410, 260], [620, 178], [850, 340], [1000, 282], [1000, H], [0, H]], '#90a998');
  poly(x, [[0, 375], [100, 260], [235, 185], [370, 245], [485, 395], [650, 415], [790, 439], [1000, 458], [1000, H], [0, H]], '#6f8d64');
  poly(x, [[0, 468], [150, 318], [240, 274], [365, 300], [510, 435], [684, 454], [1000, 495], [1000, 580], [0, 580]], '#a6a577');

  const tanah = [[0, 470], [180, 315], [300, 305], [395, 375], [450, 450], [540, 480], [675, 485], [820, 500], [1000, 510]];
  poly(x, [...tanah, [1000, H], [0, H]], '#a77e56');
  garis(x, tanah, '#567a50', 8);

  for (let i = 0; i < 17; i++) {
    const a = 12 + acak(i + 31) * 350;
    const b = 455 - Math.min(a, 200) * 0.71 + acak(i + 51) * 32 + (a > 270 ? (a - 270) * 0.4 : 0);
    if (step > 0 && a > 230) continue;
    pohon(x, a, b, 48 + acak(i + 74) * 40, i % 4);
  }
  for (let i = 0; i < 7; i++) rumah(x, 745 + i * 34, 441 + Math.floor(i / 4) * 17, 25, ['#b66b4c', '#7a8e8a'][i % 2]);
  for (let i = 0; i < 20; i++) {
    const a = 20 + acak(i + 12) * 950, b = 55 + acak(i + 25) * 220;
    garis(x, [[a, b], [a - 17, b + 38]], '#618b9cbb', 3);
  }

  x.beginPath();
  x.moveTo(310, 311);
  x.bezierCurveTo(403, 359, 420, 470, 540, 478);
  x.bezierCurveTo(710, 489, 855, 492, 1000, 510);
  x.lineTo(1000, 540);
  x.bezierCurveTo(755, 513, 643, 518, 530, 506);
  x.bezierCurveTo(410, 496, 365, 386, 296, 331);
  x.fillStyle = '#659eac';
  x.fill();

  if (step === 0) {
    for (let i = 0; i < 23; i++) {
      const a = 50 + acak(i + 620) * 360, b = 355 + acak(i + 80) * 110;
      garis(x, [[a, b - 28], [a - 2, b + 4]], '#72b3ca', 3);
      poly(x, [[a - 7, b - 2], [a + 3, b + 9], [a + 6, b - 2]], '#72b3ca');
    }
    label(x, 'Air meresap ke tanah', 100, 235, 225);
    garis(x, [[212, 271], [240, 345]], '#395749', 2);
  }
  if (step >= 1) {
    poly(x, [[236, 276], [296, 280], [365, 320], [430, 398], [503, 450], [545, 474], [499, 518], [418, 497], [348, 440], [303, 358]], '#a27752', '#724d37', 3);
    for (let i = 0; i < 35; i++) {
      const a = 310 + acak(i + 131) * 230, b = 392 + acak(i + 235) * 112;
      lingkaran(x, a, b, 4 + acak(i + 119) * 13, ['#705545', '#c1a184', '#8e725b'][i % 3]);
    }
    garis(x, [[259, 309], [316, 361], [378, 419]], '#f4e6bc', 5);
    poly(x, [[365, 400], [385, 431], [351, 421]], '#f4e6bc');
    if (step === 1) {
      label(x, 'Material longsoran', 267, 218, 195);
      garis(x, [[365, 254], [351, 336]], '#395749', 2);
    }
  }
  if (step === 2) {
    poly(x, [[320, 373], [376, 403], [431, 438], [529, 457], [551, 493], [488, 495], [430, 471], [363, 422]], '#548d9f');
    poly(x, [[495, 510], [507, 460], [539, 443], [574, 468], [600, 513]], '#704b34');
    for (let i = 0; i < 20; i++) {
      const a = 508 + acak(i + 222) * 74, b = 475 + acak(i + 345) * 32;
      lingkaran(x, a, b, 6 + acak(i + 127) * 8, '#ac8b66');
    }
    label(x, 'Air tertahan', 326, 340, 150);
    garis(x, [[401, 376], [448, 441]], '#395749', 2);
    label(x, 'Bendungan alami', 574, 397, 187);
    garis(x, [[604, 433], [557, 464]], '#395749', 2);
  }
  if (step === 3) {
    poly(x, [[440, 460], [570, 468], [631, 488], [738, 470], [850, 486], [1000, 477], [1000, 550], [794, 548], [660, 528], [549, 520], [470, 501]], '#966c44');
    garis(x, [[485, 481], [600, 498], [728, 496], [847, 509], [962, 512]], '#e3ca90', 5);
    poly(x, [[943, 493], [981, 513], [943, 530]], '#e3ca90');
    for (let i = 0; i < 32; i++) {
      const a = 535 + acak(i + 82) * 440, b = 478 + acak(i + 64) * 62;
      lingkaran(x, a, b, 3 + acak(i + 122) * 7, '#654c38');
    }
    label(x, 'Arus berlumpur ke hilir', 640, 359, 260);
    garis(x, [[770, 395], [788, 475]], '#395749', 2);
  }
}

function cabangAkar(x, a, b, depth, spread, color, w, seed) {
  x.strokeStyle = color;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(a, b);
  const mid = a + (acak(seed) - 0.5) * spread * 0.4;
  x.quadraticCurveTo(mid, b + depth * 0.45, a + spread * 0.18, b + depth);
  x.stroke();
  for (let i = 0; i < 7; i++) {
    const z = (i + 1) / 9, px = a + (mid - a) * z, py = b + depth * z, side = i % 2 ? 1 : -1;
    garis(x, [
      [px, py],
      [px + side * spread * (0.3 + acak(i + seed) * 0.4), py + depth * 0.21],
      [px + side * spread * (0.42 + acak(i + seed + 10) * 0.3), Math.min(b + depth + 8, py + depth * 0.34)],
    ], color, Math.max(2, w * 0.52));
  }
}

export function gambarAkar(c, layer) {
  skalaLabel(c);
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.clearRect(0, 0, W, H);
  x.fillStyle = gradasi(x, 0, 0, 0, 340, [[0, '#e2ecdf'], [1, '#bdd2ba']]);
  x.fillRect(0, 0, W, H);
  const permukaan = [[0, 230], [160, 214], [320, 241], [480, 252], [660, 278], [850, 306], [1040, 328]];
  poly(x, [...permukaan, [1040, H], [0, H]], '#b78a63');
  poly(x, [...permukaan, [1040, 394], [850, 372], [660, 344], [480, 318], [320, 307], [160, 280], [0, 296]], '#8c6945');
  poly(x, [[0, 296], [160, 280], [320, 307], [480, 318], [660, 344], [850, 372], [1040, 394], [1040, 540], [850, 518], [660, 490], [480, 464], [320, 453], [160, 426], [0, 442]], '#ad815a');
  poly(x, [[0, 442], [160, 426], [320, 453], [480, 464], [660, 490], [850, 518], [1040, 540], [1040, H], [0, H]], '#c9a27c');
  garis(x, permukaan, '#6a9354', 11);
  for (let i = 0; i < 140; i++) {
    const a = acak(i + 257) * 1040, b = 310 + acak(i + 378) * 370;
    if (b < 300 + a * 0.07) continue;
    lingkaran(x, a, b, 1 + acak(i + 126) * 4, '#6b4d3428');
  }

  const redup = '#b4a08b';
  for (let i = 0; i < 3; i++) {
    const a = 190 + i * 106, b = 219 + i * 6;
    pohon(x, a, b, 190 - i * 24, i % 2);
    cabangAkar(x, a, b + 2, 345 - i * 21, 83, layer === 0 ? '#fce1a6' : redup, layer === 0 ? 7 : 4, 21 + i);
  }
  for (let i = 0; i < 5; i++) {
    const a = 555 + i * 28, b = 271 + i * 4;
    garis(x, [[a, b], [a - 6, b - 91], [a + 6, b - 126]], '#4c724e', 5);
    for (let j = 0; j < 4; j++) {
      garis(x, [[a, b - 22 - j * 18], [a - 19, b - 42 - j * 18]], '#577f4e', 7);
      garis(x, [[a, b - 32 - j * 18], [a + 19, b - 52 - j * 18]], '#77965a', 7);
    }
    cabangAkar(x, a, b, 130 + i * 8, 31, layer === 1 ? '#fff0c4' : redup, layer === 1 ? 5 : 3, 40 + i);
  }
  for (let i = 0; i < 9; i++) {
    const a = 782 + i * 20, b = 299 + i * 2;
    for (let j = -2; j <= 2; j++) garis(x, [[a, b], [a + j * 7, b - 30 - Math.abs(j) * 5]], '#4a7b49', 4);
    cabangAkar(x, a, b, 50 + acak(i + 22) * 13, 12, layer === 2 ? '#fff0c4' : redup, layer === 2 ? 4 : 2, 70 + i);
  }

  const kedalaman = [
    { t: 'AKAR >1 m', x: 60, y: 490, w: 143 },
    { t: '30–100 cm', x: 529, y: 447, w: 142 },
    { t: '0–30 cm', x: 823, y: 371, w: 130 },
  ];
  kedalaman.forEach((g, i) => label(x, g.t, g.x, g.y, g.w, layer === i ? '#f8e1a7' : '#efe8d6', '#55422a'));
  label(x, 'STRATA ATAS', 100, 34, 155, '#f7f9ef', '#385a45');
  label(x, 'MENENGAH', 500, 93, 145, '#f7f9ef', '#385a45');
  label(x, 'BAWAH', 820, 202, 100, '#f7f9ef', '#385a45');
}

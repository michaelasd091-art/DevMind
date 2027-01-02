// Gera as imagens de compartilhamento (og.png 1200×630) e o favicon (favicon.png 512×512)
// sem dependências externas: decodifica e codifica PNG com o zlib nativo do Node.
// Composição: fundo em gradiente + captura do app + título desenhado com fonte bitmap.
// Uso: node scripts/make-images.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { deflateSync, inflateSync } from "node:zlib";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "public", "img");
mkdirSync(outDir, { recursive: true });

/* ---------------- PNG: decodificar (8 bits, RGB/RGBA) ---------------- */
function decodePng(buf) {
  let p = 8;
  let w = 0, h = 0, ct = 0, bd = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString("ascii", p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      bd = data[8];
      ct = data[9];
    } else if (type === "IDAT") idat.push(data);
    p += 12 + len;
  }
  if (bd !== 8 || (ct !== 2 && ct !== 6)) throw new Error("PNG não suportado: ct=" + ct + " bd=" + bd);
  const bpp = ct === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const out = Buffer.alloc(w * h * 4);
  const prev = Buffer.alloc(stride);
  const cur = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, y * (stride + 1) + 1 + stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = line[x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      cur[x] = v & 255;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      out[o] = cur[x * bpp];
      out[o + 1] = cur[x * bpp + 1];
      out[o + 2] = cur[x * bpp + 2];
      out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255;
    }
    cur.copy(prev);
  }
  return { w, h, data: out };
}

/* ---------------- PNG: codificar (RGBA 8 bits) ---------------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(img) {
  const { w, h, data } = img;
  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------------- Canvas em memória ---------------- */
function canvas(w, h) {
  return { w, h, data: Buffer.alloc(w * h * 4) };
}
function px(c, x, y, r, g, b, a = 1) {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h || a <= 0) return;
  const o = (y * c.w + x) * 4;
  if (a >= 1) {
    c.data[o] = r; c.data[o + 1] = g; c.data[o + 2] = b; c.data[o + 3] = 255;
  } else {
    const da = c.data[o + 3] / 255;
    const oa = a + da * (1 - a);
    c.data[o] = (r * a + c.data[o] * da * (1 - a)) / oa;
    c.data[o + 1] = (g * a + c.data[o + 1] * da * (1 - a)) / oa;
    c.data[o + 2] = (b * a + c.data[o + 2] * da * (1 - a)) / oa;
    c.data[o + 3] = Math.round(oa * 255);
  }
}
function rect(c, x, y, w, h, r, g, b, a = 1) {
  for (let yy = Math.max(0, y); yy < Math.min(c.h, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(c.w, x + w); xx++) px(c, xx, yy, r, g, b, a);
}
function roundRect(c, x, y, w, h, rad, r, g, b, a = 1) {
  for (let yy = 0; yy < h; yy++)
    for (let xx = 0; xx < w; xx++) {
      const dx = Math.max(rad - xx, 0, xx - (w - 1 - rad));
      const dy = Math.max(rad - yy, 0, yy - (h - 1 - rad));
      if (dx * dx + dy * dy > rad * rad) continue;
      px(c, x + xx, y + yy, r, g, b, a);
    }
}
function blend(c, x, y, src, alpha = 1, scale = 1) {
  const sw = Math.round(src.w * scale), sh = Math.round(src.h * scale);
  for (let yy = 0; yy < sh; yy++)
    for (let xx = 0; xx < sw; xx++) {
      // vizinho mais próximo (pixel art)
      const sx = Math.min(src.w - 1, Math.floor(xx / scale));
      const sy = Math.min(src.h - 1, Math.floor(yy / scale));
      const o = (sy * src.w + sx) * 4;
      const a = (src.data[o + 3] / 255) * alpha;
      px(c, x + xx, y + yy, src.data[o], src.data[o + 1], src.data[o + 2], a);
    }
}

/* ---------------- Fonte bitmap 5×7 (maiúsculas, números e alguns sinais) ---------------- */
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  5: ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  6: ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  7: ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  8: ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  9: ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "00110", "00100", "01000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "/": ["00001", "00001", "00010", "00100", "01000", "10000", "10000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};
function textWidth(str, scale, gap = 1) {
  return str.length * (5 * scale + gap * scale) - gap * scale;
}
function drawText(c, str, x, y, scale, color, alpha = 1) {
  let cx = x;
  for (const ch of str.toUpperCase()) {
    const g = FONT[ch] || FONT[" "];
    for (let ry = 0; ry < 7; ry++)
      for (let rx = 0; rx < 5; rx++)
        if (g[ry][rx] === "1") rect(c, cx + rx * scale, y + ry * scale, scale, scale, color[0], color[1], color[2], alpha);
    cx += 6 * scale;
  }
}

/* ---------------- Cena: imagem Open Graph 1200×630 ---------------- */
const shot = decodePng(readFileSync(join(outDir, "shot-inicio.png")));
const bot = decodePng(readFileSync(join(outDir, "bot.png")));
const og = canvas(1200, 630);

// Fundo: gradiente escuro com brilho violeta à direita e verde-água no canto inferior esquerdo.
for (let y = 0; y < og.h; y++) {
  for (let x = 0; x < og.w; x++) {
    const t = (x / og.w) * 0.35 + (y / og.h) * 0.65;
    let r = 21 - 7 * t, g = 21 - 7 * t, b = 29 - 8 * t;
    const dv = Math.hypot((x - 900) / 520, (y - 150) / 340);
    const gl = Math.max(0, 1 - dv) ** 2 * 0.42;
    r += 124 * gl; g += 92 * gl; b += 255 * gl;
    const dt = Math.hypot((x - 80) / 420, (y - 610) / 300);
    const gt = Math.max(0, 1 - dt) ** 2 * 0.2;
    r += 60 * gt; g += 220 * gt; b += 200 * gt;
    const o = (y * og.w + x) * 4;
    og.data[o] = Math.min(255, r | 0);
    og.data[o + 1] = Math.min(255, g | 0);
    og.data[o + 2] = Math.min(255, b | 0);
    og.data[o + 3] = 255;
  }
}

// Moldura do celular à direita com a captura da tela inicial.
const phW = 286, phH = Math.round((phW * shot.h) / shot.w);
const phX = 842, phY = Math.round((630 - phH) / 2);
roundRect(og, phX - 10, phY - 10, phW + 20, phH + 20, 34, 10, 10, 16, 1);
blend(og, phX, phY, shot, 1, phW / shot.w);
// Recorte arredondado grosseiro nos cantos superiores/inferiores da tela.
for (let yy = 0; yy < 28; yy++)
  for (let xx = 0; xx < 28; xx++) {
    const d = Math.hypot(28 - xx, 28 - yy);
    if (d > 28) {
      px(og, phX + xx, phY + yy, 10, 10, 16, 1);
      px(og, phX + phW - 1 - xx, phY + yy, 10, 10, 16, 1);
      px(og, phX + xx, phY + phH - 1 - yy, 10, 10, 16, 1);
      px(og, phX + phW - 1 - xx, phY + phH - 1 - yy, 10, 10, 16, 1);
    }
  }

// Marca: robô pixelado + nome.
blend(og, 72, 60, bot, 1, 0.62);
drawText(og, "DEVMIND", 72 + Math.round(bot.w * 0.62) + 18, 70, 5, [246, 245, 252]);

// Título em três linhas com escala 7.
const lines = [
  ["APRENDA", [246, 245, 252]],
  ["PYTHON E", [201, 180, 255]],
  ["JAVASCRIPT", [142, 240, 228]],
];
let ty = 190;
for (const [line, color] of lines) {
  drawText(og, line, 72, ty, 7, color);
  ty += 7 * 7 + 22;
}

// Subtítulo (escala 3).
drawText(og, "NO ANDROID.", 72, ty + 10, 3, [195, 192, 214]);
drawText(og, "MESMO SEM INTERNET.", 72, ty + 10 + 7 * 3 + 14, 3, [195, 192, 214]);

// Selos na base.
const chips = [
  ["ANDROID 9+", [154, 242, 231], [80, 220, 202]],
  ["GRATIS", [216, 202, 255], [182, 152, 255]],
  ["OPEN SOURCE", [216, 202, 255], [182, 152, 255]],
];
let chx = 72;
const chy = 540;
for (const [label, fg, bg] of chips) {
  const tw = textWidth(label, 2);
  const cw = tw + 36;
  roundRect(og, chx, chy, cw, 44, 22, bg[0], bg[1], bg[2], 0.16);
  roundRect(og, chx, chy, cw, 2, 1, bg[0], bg[1], bg[2], 0.5);
  drawText(og, label, chx + 18, chy + 15, 2, fg);
  chx += cw + 12;
}

writeFileSync(join(outDir, "og.png"), encodePng(og));

/* ---------------- Favicon 512×512: avatar do robô em círculo violeta ---------------- */
// Recorta o avatar circular de dentro do sprite: a área escura central vai de
// aproximadamente x 20..268 e y 22..170 no PNG original (280×180).
// Avatar circular do header da tela inicial: centro ≈ (644, 66), raio 32 em shot-inicio.png.
const avatar = (() => {
  const cx0 = 644, cy0 = 66, rad0 = 31;
  const w = rad0 * 2, h = rad0 * 2;
  const out = { w, h, data: Buffer.alloc(w * h * 4) };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const dx = x - rad0 + 0.5, dy = y - rad0 + 0.5;
      const o = (y * w + x) * 4;
      if (Math.hypot(dx, dy) > rad0) continue;
      const sx = cx0 - rad0 + x, sy = cy0 - rad0 + y;
      const s = (sy * shot.w + sx) * 4;
      out.data[o] = shot.data[s];
      out.data[o + 1] = shot.data[s + 1];
      out.data[o + 2] = shot.data[s + 2];
      out.data[o + 3] = 255;
    }
  return out;
})();

const fav = canvas(512, 512);
// Fundo transparente nos cantos: círculo com gradiente violeta.
const fc = 256;
const grad = (x, y) => {
  const t = (x + y - 40) / 970;
  const r = 104 - 52 * t, g = 70 - 40 * t, b = 214 - 104 * t;
  const d = Math.hypot((x - 370) / 300, (y - 120) / 220);
  const gl = Math.max(0, 1 - d) ** 2 * 0.4;
  return [Math.min(255, r + 168 * gl) | 0, Math.min(255, g + 130 * gl) | 0, Math.min(255, b + 255 * gl) | 0];
};
for (let y = 0; y < 512; y++)
  for (let x = 0; x < 512; x++) {
    if (Math.hypot(x + 0.5 - fc, y + 0.5 - fc) > 252) continue;
    const [r, g, b] = grad(x, y);
    px(fav, x, y, r, g, b, 1);
  }
// Avatar do robô ampliado para 400px de diâmetro (vizinho mais próximo preserva o pixel art).
const avSize = 400;
for (let y = 0; y < avSize; y++)
  for (let x = 0; x < avSize; x++) {
    const u = x / avSize, v = y / avSize;
    const sx = Math.min(avatar.w - 1, Math.floor(u * avatar.w));
    const sy = Math.min(avatar.h - 1, Math.floor(v * avatar.h));
    const s = (sy * avatar.w + sx) * 4;
    if (avatar.data[s + 3] === 0) continue;
    px(fav, fc - avSize / 2 + x, fc - avSize / 2 + y, avatar.data[s], avatar.data[s + 1], avatar.data[s + 2], 1);
  }
writeFileSync(join(outDir, "favicon.png"), encodePng(fav));

console.log("Imagens geradas:", join(outDir, "og.png"), join(outDir, "favicon.png"));

// 使い方: node png.js make <file> [w h noise]  /  node png.js check <file>
const fs = require('fs'), zlib = require('zlib');
function crcT() { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
const T = crcT();
const crc = (b) => { let x = 0xffffffff; for (const v of b) x = T[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const [, , cmd, file, W = '720', H = '626'] = process.argv;
if (cmd === 'make') {
  const w = +W, h = +H, raw = Buffer.alloc((w * 4 + 1) * h, 0);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * (w * 4 + 1) + 1 + x * 4; if (Math.abs(y - h / 2 - 80 * Math.sin(x / 40)) < 6) { raw[i] = 232; raw[i + 1] = 96; raw[i + 2] = 76; raw[i + 3] = 255; } }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
} else {
  const b = fs.readFileSync(file);
  const out = { bytes: b.length, png: b[0] === 0x89 && b[1] === 0x50 };
  if (out.png) {
    out.width = b.readUInt32BE(16); out.height = b.readUInt32BE(20); out.colorType = b[25]; out.hasAlpha = b[25] === 6 || b[25] === 4;
    // 角の透明度を調べる（IDAT を展開）
    try {
      let p = 8, idat = [];
      while (p < b.length) { const len = b.readUInt32BE(p), ty = b.toString('ascii', p + 4, p + 8); if (ty === 'IDAT') idat.push(b.subarray(p + 8, p + 8 + len)); p += 12 + len; }
      const raw = zlib.inflateSync(Buffer.concat(idat));
      const bpp = out.colorType === 6 ? 4 : out.colorType === 2 ? 3 : 0;
      if (bpp === 4 && b[24] === 8) out.cornerAlpha = raw[1 + 3];
    } catch (e) { out.decodeNote = String(e.message).slice(0, 80); }
  }
  console.log(JSON.stringify(out));
}

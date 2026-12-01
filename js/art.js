'use strict';
/* Pixel-art toolkit: palette, pen, outline, ground textures. All art in this build is drawn by this code. */
(function () {
  const C = G.C = {
    ink: '#2a1a2e', plum: '#4b3147', plum2: '#6b4a5e', black: '#1a1220',
    white: '#fff9ea', cream: '#f6ead0', cream2: '#ead9b4', cream3: '#d9c59a',
    sand1: '#f0dba6', sand2: '#e4c888', sand3: '#d3b06c', sand4: '#bb9455', sand5: '#9a7444',
    stone1: '#ece2cb', stone2: '#d8cdb4', stone3: '#bcb099', stone4: '#998e7e', stone5: '#746a62',
    ochre1: '#f2cd7a', ochre2: '#dfa94f', ochre3: '#bf8538', ochre4: '#96622a',
    rose1: '#efc7aa', rose2: '#dda485', rose3: '#c07e63', rose4: '#9a5b49',
    terra1: '#dc7850', terra2: '#bb563b', terra3: '#8e3d2d', terra4: '#662a24',
    red1: '#d54b42', red2: '#aa3034', red3: '#7b2230',
    teal1: '#93d6c6', teal2: '#49a79b', teal3: '#2c7d7a', teal4: '#1d5661', teal5: '#143c48',
    blue1: '#add9ec', blue2: '#64a3d2', blue3: '#3d72aa', blue4: '#2b4c7e', navy: '#1f2c52',
    green1: '#b0d36f', green2: '#7bb052', green3: '#4e8d45', green4: '#30683a', green5: '#1f4631',
    wood1: '#dca56b', wood2: '#bd804b', wood3: '#965c31', wood4: '#6d3f25', wood5: '#47291a',
    gold1: '#ffe391', gold2: '#f5c24d', gold3: '#d2932c', gold4: '#a06a1e',
    grey1: '#e5e0d8', grey2: '#c0b9b1', grey3: '#948d89', grey4: '#676165', grey5: '#403b45',
    water1: '#a6e0ee', water2: '#66b9d8', water3: '#3f90bd', water4: '#2c6c9a', water5: '#234f7a',
    brick1: '#c9765a', brick2: '#a9553f', brick3: '#843d30', brick4: '#5f2a26',
    skin: ['#f3cfa6', '#e0ad7c', '#c58a58', '#9c623b', '#6f4328', '#4f2e1d']
  };

  /* colour helpers */
  const hex2 = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const toHex = a => '#' + a.map(v => G.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  G.mix = (a, b, t) => { const A = hex2(a), B = hex2(b); return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); };
  G.dk = (a, t) => G.mix(a, '#2a1a2e', t == null ? .25 : t);
  G.lt = (a, t) => G.mix(a, '#fff6dc', t == null ? .25 : t);

  G.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    c.getContext('2d').imageSmoothingEnabled = false;
    return c;
  };

  class Pen {
    constructor(w, h) { this.c = G.canvas(w, h); this.g = this.c.getContext('2d'); this.w = this.c.width; this.h = this.c.height; }
    r(x, y, w, h, col) { if (w <= 0 || h <= 0) return this; this.g.fillStyle = col; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
    p(x, y, col) { return this.r(x, y, 1, 1, col); }
    hl(x, y, w, col) { return this.r(x, y, w, 1, col); }
    vl(x, y, h, col) { return this.r(x, y, 1, h, col); }
    clr(x, y, w, h) { this.g.clearRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
    /* bevelled box */
    box(x, y, w, h, base, light, dark) {
      this.r(x, y, w, h, base);
      if (light) { this.hl(x, y, w, light); this.vl(x, y, h, light); }
      if (dark) { this.hl(x, y + h - 1, w, dark); this.vl(x + w - 1, y, h, dark); }
      return this;
    }
    ell(cx, cy, rx, ry, col) {
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        const t = 1 - ((y - cy) * (y - cy)) / (ry * ry || 1); if (t < 0) continue;
        const hw = rx * Math.sqrt(t);
        const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
        this.r(x0, y, x1 - x0 + 1, 1, col);
      }
      return this;
    }
    line(x0, y0, x1, y1, col) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (; ;) { this.p(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
      return this;
    }
    /* random speckles: n as density 0..1 */
    spk(x, y, w, h, col, dens, rand) {
      const n = Math.round(w * h * dens);
      this.g.fillStyle = col;
      for (let i = 0; i < n; i++) this.g.fillRect(Math.floor(x + rand() * w), Math.floor(y + rand() * h), 1, 1);
      return this;
    }
    /* pixel map: rows of chars, legend char -> colour ('.'/' ' transparent) */
    map(x, y, rows, legend) {
      for (let j = 0; j < rows.length; j++) {
        const row = rows[j];
        for (let i = 0; i < row.length; i++) {
          const col = legend[row[i]];
          if (col) this.p(x + i, y + j, col);
        }
      }
      return this;
    }
    img(src, x, y) { this.g.drawImage(src.c || src, Math.round(x), Math.round(y)); return this; }
    flipX() { const o = new Pen(this.w, this.h); o.g.translate(this.w, 0); o.g.scale(-1, 1); o.g.drawImage(this.c, 0, 0); return o; }
  }
  G.Pen = Pen;

  /* 1px outline around opaque pixels. Returns canvas grown by 1px on each side. */
  G.outline = function (src, col, opts) {
    src = src.c || src;
    const w = src.width, h = src.height, W = w + 2, H = h + 2;
    const out = G.canvas(W, H), g = out.getContext('2d');
    const d = src.getContext('2d').getImageData(0, 0, w, h).data;
    const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
    g.fillStyle = col || C.ink;
    const corners = !opts || opts.corners !== false;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (A(x, y) > 60) continue;
      let near = A(x - 1, y) > 60 || A(x + 1, y) > 60 || A(x, y - 1) > 60 || A(x, y + 1) > 60;
      if (!near && corners === 'full') near = A(x - 1, y - 1) > 60 || A(x + 1, y - 1) > 60 || A(x - 1, y + 1) > 60 || A(x + 1, y + 1) > 60;
      if (near) g.fillRect(x + 1, y + 1, 1, 1);
    }
    g.drawImage(src, 1, 1);
    return out;
  };
  G.silhouette = function (src, col) {
    src = src.c || src;
    const out = G.canvas(src.width, src.height), g = out.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, out.width, out.height);
    return out;
  };
  G.scaleUp = function (src, k) {
    src = src.c || src;
    const out = G.canvas(src.width * k, src.height * k), g = out.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, out.width, out.height);
    return out;
  };

  /* ---------------- ground textures (drawn straight onto a map's ground pen) ---------------- */
  const T = 16;
  const GT = G.ground = {};
  GT.sand = function (p, x, y, w, h, rand, tone) {
    const base = tone === 'dark' ? '#dcc083' : C.sand2;
    p.r(x, y, w, h, base);
    p.spk(x, y, w, h, C.sand1, .07, rand).spk(x, y, w, h, C.sand3, .05, rand).spk(x, y, w, h, '#edd59c', .04, rand);
    const n = Math.round(w * h / 900);
    for (let i = 0; i < n; i++) { // pebbles
      const px = Math.floor(x + rand() * (w - 3)), py = Math.floor(y + rand() * (h - 2));
      p.r(px, py, 2, 1, C.stone3).p(px, py + 1, C.sand4).p(px + 1, py + 1, C.sand4);
    }
    for (let i = 0; i < n / 2; i++) { // faint ruts
      const px = Math.floor(x + rand() * (w - 12)), py = Math.floor(y + rand() * h), len = 5 + Math.floor(rand() * 9);
      p.hl(px, py, Math.min(len, x + w - px), 'rgba(155,116,68,.22)');
    }
  };
  GT.slabs = function (p, x, y, w, h, rand, o) {
    o = o || {};
    const sw = o.sw || 16, sh = o.sh || 8, cols = o.cols || [C.stone1, C.stone2, '#e3d8bf', '#dfd3b8'];
    p.r(x, y, w, h, o.seam || C.stone3);
    for (let j = 0, yy = y; yy < y + h; yy += sh, j++) {
      const off = (j % 2) ? -Math.floor(sw / 2) : 0;
      for (let xx = x + off; xx < x + w; xx += sw) {
        const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + sw - 1), y1 = Math.min(y + h, yy + sh - 1);
        if (x1 <= x0) continue;
        const col = cols[Math.floor(rand() * cols.length)];
        p.r(x0, yy, x1 - x0, y1 - yy, col);
        p.hl(x0, yy, x1 - x0, 'rgba(255,255,255,.25)');
        if (rand() < .25) p.spk(x0, yy, x1 - x0, y1 - yy, C.stone3, .04, rand);
      }
    }
  };
  GT.cobble = function (p, x, y, w, h, rand) {
    p.r(x, y, w, h, C.stone4);
    for (let yy = y; yy < y + h; yy += 5) {
      let xx = x - Math.floor(rand() * 4);
      while (xx < x + w) {
        const cw = 4 + Math.floor(rand() * 4);
        const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + cw - 1), y1 = Math.min(y + h, yy + 4);
        if (x1 > x0) { const col = [C.stone1, C.stone2, C.stone3, '#cfc3aa'][Math.floor(rand() * 4)]; p.r(x0, yy, x1 - x0, y1 - yy, col); p.hl(x0, yy, x1 - x0, 'rgba(255,255,255,.22)'); }
        xx += cw;
      }
    }
  };
  /* patterned plaza: diamonds in two tones */
  GT.plaza = function (p, x, y, w, h, rand) {
    p.r(x, y, w, h, C.stone2);
    for (let ty = 0; ty * T < h; ty++) for (let tx = 0; tx * T < w; tx++) {
      const ox = x + tx * T, oy = y + ty * T, alt = (tx + ty) % 2 === 0;
      p.r(ox, oy, T, T, alt ? C.stone1 : '#e5d9be');
      const dc = alt ? C.rose1 : C.ochre1;
      for (let i = 0; i < 6; i++) p.hl(ox + 7 - i, oy + 2 + i, 2 + i * 2, dc);
      for (let i = 0; i < 6; i++) p.hl(ox + 2 + i, oy + 8 + i, 12 - i * 2, dc);
      p.hl(ox, oy, T, C.stone3).vl(ox, oy, T, C.stone3);
      if (rand() < .2) p.spk(ox + 1, oy + 1, 14, 14, C.stone3, .03, rand);
    }
  };
  GT.wood = function (p, x, y, w, h, rand, o) {
    o = o || {};
    const cols = o.cols || ['#c98a52', '#c4844d', '#cf9159', '#be7e48'], seam = o.seam || '#9c6236', ph = o.ph || 6;
    p.r(x, y, w, h, cols[0]);
    for (let j = 0, yy = y; yy < y + h; yy += ph, j++) {
      let xx = x - Math.floor(rand() * 20);
      while (xx < x + w) {
        const len = 22 + Math.floor(rand() * 22);
        const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + len), y1 = Math.min(y + h, yy + ph);
        if (x1 > x0) {
          p.r(x0, yy, x1 - x0, y1 - yy, cols[Math.floor(rand() * cols.length)]);
          p.hl(x0, y1 - 1, x1 - x0, seam);
          if (xx >= x) p.vl(xx, yy, y1 - yy - 1, seam);
          if (rand() < .5) p.hl(x0 + 2 + Math.floor(rand() * 6), yy + 2, Math.min(6, x1 - x0 - 4), 'rgba(255,220,170,.35)');
        }
        xx += len;
      }
    }
  };
  /* Egyptian-style patterned cement tile */
  GT.cement = function (p, x, y, w, h, rand, o) {
    o = o || {};
    const a = o.a || C.cream, b = o.b || C.teal2, c = o.c || C.terra1;
    const M = [
      '................', '.b....aaaa....b.', '..b..a....a..b..', '...ba......ab...', '...ab......ba...', '..a..b....b..a..', '.a....b..b....a.', '.a.....cc.....a.',
      '.a.....cc.....a.', '.a....b..b....a.', '..a..b....b..a..', '...ab......ba...', '...ba......ab...', '..b..a....a..b..', '.b....aaaa....b.', '................'];
    for (let ty = 0; ty * T < h; ty++) for (let tx = 0; tx * T < w; tx++) {
      const ox = x + tx * T, oy = y + ty * T;
      p.r(ox, oy, T, T, a);
      p.map(ox, oy, M, { b: b, a: '#e4d3ac', c: c });
      p.hl(ox, oy + 15, T, '#d6c49c').vl(ox + 15, oy, T, '#d6c49c');
    }
  };
  GT.checker = function (p, x, y, w, h, rand, o) {
    o = o || {};
    const a = o.a || '#eef0dc', b = o.b || '#a9c9a0', s = o.s || 16;
    for (let yy = 0; yy < h; yy += s) for (let xx = 0; xx < w; xx += s) {
      const alt = ((xx / s) + (yy / s)) % 2 === 0;
      p.r(x + xx, y + yy, Math.min(s, w - xx), Math.min(s, h - yy), alt ? a : b);
      p.hl(x + xx, y + yy, Math.min(s, w - xx), 'rgba(255,255,255,.25)');
    }
  };
  /* prayer-hall carpet: rows of niches, each row two tiles deep. dir: 'up' rows face the top wall, 'right' rows face the right wall */
  GT.carpet = function (p, x, y, w, h, rand, o) {
    o = o || {};
    const base = o.base || '#9e3b3b', dark = o.dark || '#7c2b32', line = o.line || '#e3b660', lite = o.lite || '#b54c45';
    p.r(x, y, w, h, base);
    p.spk(x, y, w, h, lite, .06, rand).spk(x, y, w, h, dark, .05, rand);
    if (o.dir === 'right') {
      for (let xx = x + w - 32; xx >= x; xx -= 32) {
        p.vl(xx, y, h, line).vl(xx + 1, y, h, dark);
        for (let yy = y + 2; yy + 12 <= y + h; yy += 16) { // niche pointing right
          p.r(xx + 6, yy, 14, 12, dark); p.r(xx + 8, yy + 1, 12, 10, base);
          p.vl(xx + 21, yy + 2, 8, line).vl(xx + 22, yy + 4, 4, line).hl(xx + 7, yy, 13, line).hl(xx + 7, yy + 11, 13, line);
        }
      }
    } else {
      for (let yy = y; yy < y + h; yy += 32) {
        p.hl(x, yy + 31, w, line).hl(x, yy + 30, w, dark);
        for (let xx = x + 2; xx + 12 <= x + w; xx += 16) { // niche pointing up
          p.r(xx, yy + 8, 12, 16, dark); p.r(xx + 1, yy + 9, 10, 14, base);
          p.hl(xx + 2, yy + 6, 8, line).hl(xx + 4, yy + 5, 4, line).vl(xx, yy + 8, 15, line).vl(xx + 11, yy + 8, 15, line);
        }
      }
    }
  };
  GT.zellige = function (p, x, y, w, h, rand) {
    const cols = [C.blue3, C.teal3, C.cream, C.gold2, C.blue2, C.green3];
    p.r(x, y, w, h, C.cream);
    for (let yy = 0; yy < h; yy += 8) for (let xx = 0; xx < w; xx += 8) {
      const ox = x + xx, oy = y + yy, k = ((xx / 8) + (yy / 8) * 2) % 4;
      p.r(ox, oy, 8, 8, C.cream);
      p.r(ox + 3, oy, 2, 8, cols[k % 2 ? 0 : 1]).r(ox, oy + 3, 8, 2, cols[k % 2 ? 0 : 1]);
      p.r(ox + 2, oy + 2, 4, 4, cols[(k + 3) % 6 === 2 ? 3 : (k % 2 ? 4 : 5)]);
      p.r(ox + 3, oy + 3, 2, 2, C.cream);
      p.p(ox, oy, C.terra2).p(ox + 7, oy, C.terra2).p(ox, oy + 7, C.terra2).p(ox + 7, oy + 7, C.terra2);
    }
  };
  GT.grass = function (p, x, y, w, h, rand, o) {
    o = o || {};
    p.r(x, y, w, h, o.base || '#6fa74c');
    p.spk(x, y, w, h, C.green2, .12, rand).spk(x, y, w, h, C.green3, .08, rand).spk(x, y, w, h, C.green1, .03, rand);
    const n = Math.round(w * h / 260);
    for (let i = 0; i < n; i++) { const px = Math.floor(x + rand() * (w - 2)), py = Math.floor(y + rand() * (h - 3)); p.vl(px, py, 2, C.green4).p(px + 1, py, C.green4); }
    if (!o.plain) for (let i = 0; i < n / 5; i++) { const px = Math.floor(x + rand() * (w - 2)), py = Math.floor(y + rand() * (h - 2)); p.p(px, py, rand() < .5 ? C.white : C.gold1); }
  };
  GT.dirt = function (p, x, y, w, h, rand) {
    p.r(x, y, w, h, '#b98d5e'); p.spk(x, y, w, h, '#c79c6b', .1, rand).spk(x, y, w, h, '#a57a4e', .08, rand);
  };
  GT.concrete = function (p, x, y, w, h, rand) {
    p.r(x, y, w, h, '#c9c4ba'); p.spk(x, y, w, h, '#d6d1c7', .08, rand).spk(x, y, w, h, '#b6b0a6', .06, rand);
    for (let xx = x + 23; xx < x + w; xx += 24) p.vl(xx, y, h, '#aaa49b');
  };
  /* four water frames, tiled 32x32 */
  GT.waterFrames = (function () {
    let cache = null;
    return function () {
      if (cache) return cache;
      cache = [];
      for (let f = 0; f < 4; f++) {
        const p = new Pen(32, 32), rand = G.rng(77);
        p.r(0, 0, 32, 32, C.water3);
        p.spk(0, 0, 32, 32, C.water4, .06, rand);
        for (let i = 0; i < 9; i++) {
          const bx = Math.floor(rand() * 32), by = Math.floor(rand() * 32), len = 3 + Math.floor(rand() * 5);
          const sx = (bx + f * 2 + (i % 2 ? f : 0)) % 32;
          for (let k = 0; k < len; k++) p.p((sx + k) % 32, by, i % 3 === 0 ? C.water1 : C.water2);
        }
        cache.push(p.c);
      }
      return cache;
    };
  })();

  /* soft radial light used in the light buffer */
  const lightCache = {};
  G.lightSprite = function (r, color) {
    const key = r + color;
    if (lightCache[key]) return lightCache[key];
    const c = G.canvas(r * 2, r * 2), g = c.getContext('2d');
    const gr = g.createRadialGradient(r, r, 0, r, r, r);
    gr.addColorStop(0, color); gr.addColorStop(.45, color.replace(/[\d.]+\)$/, m => (parseFloat(m) * .55) + ')')); gr.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
    return (lightCache[key] = c);
  };
})();

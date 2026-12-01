'use strict';
/* Prop sprites. Each painter returns {c, w, h, solid:[x,y,w,h] | null}; coordinates are before the 1px outline. */
(function () {
  const C = G.C, Pen = G.Pen;
  const R = G.propPainters = {};
  const cache = new Map();
  function fin(p, solid, extra) {
    const o = { c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid };
    if (extra) Object.assign(o, extra);
    return o;
  }
  G.prop = function (name, opts) {
    const key = name + (opts ? JSON.stringify(opts) : '');
    if (cache.has(key)) return cache.get(key);
    if (!R[name]) throw new Error('no prop ' + name);
    const s = R[name](opts || {});
    cache.set(key, s);
    return s;
  };

  /* ---------------- outdoor / street ---------------- */
  R.palm = function (o) {
    const p = new Pen(60, 84), rand = G.rng(o.seed || 3);
    const cx = 30, cy = 26;
    for (let y = 82; y > cy; y--) { // trunk, slightly leaning
      const t = (82 - y) / (82 - cy), x = Math.round(cx - 2 + Math.sin(t * 2.2) * 2), w = t < .15 ? 6 : 5;
      p.r(x, y, w, 1, C.wood3).p(x, y, C.wood2).p(x + w - 1, y, C.wood4);
      if (y % 3 === 0) p.hl(x, y, w, C.wood4);
    }
    const fr = [[-2.9, 26, .020], [-2.4, 28, .012], [-1.9, 24, .004], [-1.3, 24, .004], [-.8, 28, .012], [-.25, 26, .020], [.3, 20, .03], [2.85, 20, .03], [-1.6, 20, 0]];
    for (const [a, len, droop] of fr) {
      for (let t = 0; t < len; t++) {
        const x = cx + Math.cos(a) * t, y = cy + Math.sin(a) * t * .62 + droop * t * t * 1.3;
        const col = t > len * .7 ? C.green2 : t > len * .35 ? C.green3 : C.green4;
        p.r(x - 1, y, 3, 2, col);
        if (t % 2 === 0 && t > 3) { p.p(x + (Math.cos(a) > 0 ? -1 : 1), y + 2, C.green4); p.p(x, y - 1, C.green2); }
        if (t % 3 === 0 && t > 4) p.r(x - 2, y + 2, 1, 2, C.green4).r(x + 2, y + 2, 1, 2, C.green3);
      }
    }
    p.ell(cx, cy + 2, 5, 3, C.green5);
    p.r(cx - 5, cy + 4, 3, 4, C.ochre3).r(cx + 3, cy + 4, 3, 5, C.ochre3).p(cx - 4, cy + 5, C.ochre1).p(cx + 4, cy + 5, C.ochre1);
    return fin(p, [26, 76, 9, 7], { tall: true });
  };
  R.tree = function (o) {
    const p = new Pen(56, 62), rand = G.rng(o.seed || 9), a = o.autumn;
    const g1 = a ? '#e9b24a' : C.green2, g2 = a ? '#d9813a' : C.green3, g3 = a ? '#b85c33' : C.green4, g0 = a ? '#f5d77c' : C.green1;
    p.r(25, 40, 6, 21, C.wood4).vl(25, 40, 21, C.wood3).vl(30, 42, 19, C.wood5).r(23, 58, 10, 3, C.wood4);
    p.ell(28, 24, 26, 20, g3).ell(26, 21, 23, 17, g2).ell(22, 17, 15, 10, g1);
    for (let i = 0; i < 26; i++) { const x = 6 + rand() * 44, y = 6 + rand() * 32; p.r(x, y, 3, 2, rand() < .5 ? g1 : g3); }
    for (let i = 0; i < 9; i++) { const x = 10 + rand() * 26, y = 6 + rand() * 14; p.r(x, y, 2, 1, g0); }
    return fin(p, [23, 54, 10, 7], { tall: true });
  };
  R.bush = function (o) {
    const p = new Pen(20, 14), rand = G.rng(o.seed || 2);
    p.ell(10, 8, 9, 6, C.green4).ell(9, 7, 8, 5, C.green3).ell(7, 5, 5, 3, C.green2);
    if (o.flower) for (let i = 0; i < 6; i++) p.r(2 + rand() * 15, 2 + rand() * 8, 2, 2, o.flower);
    return fin(p, [1, 8, 18, 6]);
  };
  R.lamp = function () {
    const p = new Pen(12, 46);
    p.r(5, 10, 2, 34, C.grey5).vl(5, 10, 34, C.grey4).r(3, 43, 6, 3, C.grey5).r(4, 41, 4, 2, C.grey4);
    p.r(2, 2, 8, 8, C.grey5).r(3, 3, 6, 6, C.gold1).r(4, 4, 4, 4, C.white).r(1, 1, 10, 1, C.grey5).r(4, 0, 4, 1, C.grey5);
    return fin(p, [3, 41, 6, 5], { tall: true, light: { x: 6, y: 6, r: 62, col: 'rgba(255,214,140,.95)' } });
  };
  R.bench = function (o) {
    const p = new Pen(34, 18), w = o.stone ? C.stone2 : C.wood2, d = o.stone ? C.stone4 : C.wood4, l = o.stone ? C.stone1 : C.wood1;
    p.r(0, 0, 34, 4, w).hl(0, 0, 34, l).hl(0, 3, 34, d);          // back rest
    p.r(1, 4, 2, 4, d).r(31, 4, 2, 4, d).r(16, 4, 2, 4, d);
    p.r(0, 8, 34, 5, w).hl(0, 8, 34, l).hl(0, 12, 34, d).hl(0, 10, 34, d);
    p.r(2, 13, 2, 5, d).r(30, 13, 2, 5, d);
    return fin(p, [0, 6, 34, 9]);
  };
  R.planter = function () { // stone ring around the palm, seat height
    const p = new Pen(64, 30);
    p.ell(32, 17, 31, 12, C.stone4).ell(32, 15, 31, 12, C.stone2).ell(32, 14, 26, 9, C.stone1).ell(32, 14, 21, 7, '#8a6a48').ell(32, 14, 19, 6, '#9b7a55');
    p.spk(14, 9, 36, 10, '#7a5c3e', .1, G.rng(4));
    return fin(p, [3, 6, 58, 20]);
  };
  R.zeer = function () { // shaded public water jars
    const p = new Pen(36, 44);
    p.r(2, 8, 2, 34, C.wood4).r(32, 8, 2, 34, C.wood4);
    p.r(0, 2, 36, 7, C.sand4); for (let x = 0; x < 36; x += 2) p.vl(x, 2 + (x % 4 ? 0 : 1), 7, x % 4 ? C.sand3 : C.sand5); p.hl(0, 8, 36, C.wood5);
    p.r(4, 30, 28, 3, C.wood3).hl(4, 30, 28, C.wood1).r(6, 33, 2, 9, C.wood4).r(28, 33, 2, 9, C.wood4);
    for (const x of [11, 25]) {
      p.ell(x, 23, 6, 8, C.terra2).ell(x - 1, 22, 5, 7, C.terra1).r(x - 4, 14, 8, 2, C.terra3).r(x - 3, 13, 6, 1, C.wood2);
      p.r(x - 3, 19, 1, 5, '#eea07c'); p.r(x - 2, 31, 4, 1, C.terra3);
    }
    p.r(16, 26, 4, 4, C.grey2).vl(16, 26, 4, C.grey1).p(20, 27, C.grey3);
    return fin(p, [2, 34, 32, 9]);
  };
  R.juice = function () { // sugar-cane juice cart with umbrella
    const p = new Pen(52, 58);
    p.r(25, 6, 2, 30, C.wood4);
    for (let i = 0; i < 7; i++) { const col = i % 2 ? C.cream : C.green3; p.r(2 + i * 7, 6 - (i === 3 ? 2 : (i === 2 || i === 4) ? 1 : 0), 7, 7 + (i === 3 ? 2 : 0), col); }
    p.hl(2, 12, 49, C.green5); for (let i = 0; i < 7; i++) p.r(3 + i * 7, 13, 5, 2, i % 2 ? C.cream2 : C.green4);
    p.r(6, 30, 40, 16, C.green3).hl(6, 30, 40, C.green2).hl(6, 45, 40, C.green5).vl(45, 31, 14, C.green4);
    p.r(8, 35, 36, 3, C.gold2).r(8, 41, 36, 1, C.green5);
    p.r(4, 28, 44, 3, C.wood2).hl(4, 28, 44, C.wood1).hl(4, 30, 44, C.wood4);
    p.r(9, 22, 3, 6, C.blue1).r(13, 22, 3, 6, C.blue1).r(17, 23, 3, 5, C.green1).p(9, 22, C.white).p(13, 22, C.white);
    p.r(30, 17, 12, 11, C.grey3).r(31, 18, 10, 9, C.grey2).ell(36, 22, 3, 3, C.grey4).p(36, 22, C.grey1).r(42, 20, 4, 2, C.grey4);
    for (let i = 0; i < 4; i++) { p.r(46 + (i % 2), 8 + i, 2, 30 - i, i % 2 ? C.green2 : C.green1); p.hl(46 + (i % 2), 16 + i * 4, 2, C.green4); }
    p.ell(14, 50, 6, 6, C.grey5).ell(14, 50, 4, 4, C.grey3).ell(14, 50, 1, 1, C.grey5).ell(38, 50, 6, 6, C.grey5).ell(38, 50, 4, 4, C.grey3).ell(38, 50, 1, 1, C.grey5);
    return fin(p, [4, 40, 44, 14]);
  };
  R.breadrack = function (o) {
    const p = new Pen(26, 34), n = o.n == null ? 9 : o.n;
    p.r(0, 2, 2, 32, C.wood4).r(24, 2, 2, 32, C.wood4).vl(0, 2, 32, C.wood3);
    let k = 0;
    for (let s = 0; s < 3; s++) {
      const y = 6 + s * 9;
      p.r(1, y, 24, 2, C.wood2).hl(1, y, 24, C.wood1);
      for (let x = 2; x < 24; x += 2) p.vl(x, y, 2, C.wood3);
      for (let i = 0; i < 3; i++) if (k++ < n) { p.ell(5 + i * 8, y - 2, 3, 2, C.ochre3).ell(5 + i * 8, y - 3, 3, 2, '#e7bd7a').p(4 + i * 8, y - 4, '#f6dba2'); }
    }
    return fin(p, [0, 26, 26, 8]);
  };
  /* trestle table; stock 0..3 shows goods being set out */
  R.stall = function (o) {
    const p = new Pen(52, 26), s = o.stock == null ? 3 : o.stock;
    p.r(3, 14, 3, 12, C.wood4).r(46, 14, 3, 12, C.wood4).r(4, 19, 44, 2, C.wood4);
    p.r(0, 8, 52, 7, o.cloth || C.blue3).hl(0, 8, 52, G.lt(o.cloth || C.blue3, .3)); for (let x = 2; x < 52; x += 6) p.r(x, 11, 3, 4, C.cream);
    p.hl(0, 14, 52, G.dk(o.cloth || C.blue3, .3));
    const stacks = [[3, C.terra1], [11, C.teal2], [19, C.ochre2], [27, C.blue2], [35, C.green2], [43, C.red1]];
    const n = [0, 2, 4, 6][s];
    for (let i = 0; i < n; i++) {
      const [x, col] = stacks[i], hgt = 3 + (i * 7 % 3);
      for (let k = 0; k < hgt; k++) p.r(x, 7 - k, 7, 1, k % 2 ? G.dk(col, .15) : col);
      p.r(x + 1, 7 - hgt + 1, 5, 1, C.white).r(x + 2, 6 - hgt + 1, 3, 1, G.lt(col, .3));
    }
    if (s >= 2) { p.r(48, 2, 3, 6, C.grey3).vl(48, 0, 3, C.blue3).vl(49, 1, 2, C.red1).vl(50, 0, 3, C.ink); }
    return fin(p, [0, 12, 52, 12]);
  };
  R.crate = function (o) {
    const p = new Pen(16, 15), k = o.kind;
    p.r(0, 4, 16, 11, C.wood2).hl(0, 4, 16, C.wood1).hl(0, 14, 16, C.wood4).vl(0, 4, 11, C.wood1).vl(15, 4, 11, C.wood4);
    p.hl(1, 8, 14, C.wood3).hl(1, 11, 14, C.wood3).vl(5, 5, 9, C.wood3).vl(10, 5, 9, C.wood3);
    p.r(1, 2, 14, 3, C.wood5);
    if (k === 'kitab') { const cs = [C.red1, C.teal2, C.ochre2, C.blue3, C.green3]; for (let i = 0; i < 5; i++) { p.r(2 + i * 2.6, 0, 2, 4, cs[i]).p(2 + i * 2.6, 1, C.cream); } }
    else if (k === 'qalam') { for (let i = 0; i < 6; i++) { p.vl(2 + i * 2, 0 + (i % 2), 4, [C.blue3, C.red1, C.ink][i % 3]).p(2 + i * 2, 0 + (i % 2), C.gold2); } }
    else if (k === 'daftar') { p.r(2, 1, 12, 3, C.teal2).hl(2, 1, 12, C.teal1).r(4, 2, 5, 1, C.white).r(2, 0, 12, 1, C.cream); }
    else if (k === 'empty') p.r(2, 3, 12, 2, C.wood4);
    return fin(p, o.loose ? null : [0, 7, 16, 8]);
  };
  R.bike = function (o) {
    const p = new Pen(34, 26);
    p.ell(7, 18, 6, 6, C.grey5).ell(7, 18, 4, 4, C.cream2).ell(7, 18, 1, 1, C.grey5);
    p.ell(26, 18, 6, 6, C.grey5).ell(26, 18, 4, 4, C.cream2).ell(26, 18, 1, 1, C.grey5);
    p.line(7, 18, 14, 9, C.red2).line(14, 9, 24, 9, C.red2).line(24, 9, 26, 18, C.red2).line(14, 9, 17, 18, C.red2).line(17, 18, 7, 18, C.red2).line(17, 18, 24, 9, C.red2);
    p.r(12, 7, 5, 2, C.ink).r(23, 5, 2, 5, C.grey4).r(22, 4, 5, 1, C.ink);
    if (o.tray) { p.r(4, 2, 16, 3, C.wood2).hl(4, 2, 16, C.wood1); for (let i = 0; i < 3; i++) p.ell(7 + i * 5, 1, 2, 1, '#e7bd7a'); }
    return fin(p, [4, 19, 26, 6]);
  };
  R.pot = function (o) {
    const p = new Pen(14, 22), k = o.k || 0;
    p.r(3, 13, 8, 8, C.terra2).r(2, 12, 10, 2, C.terra1).vl(3, 14, 7, C.terra1).hl(4, 20, 6, C.terra3);
    if (k === 0) { p.ell(7, 7, 6, 6, C.green4).ell(6, 6, 5, 5, C.green3).ell(5, 4, 3, 2, C.green2); p.p(9, 5, C.red1).p(4, 8, C.red1).p(8, 9, C.red1); }
    else if (k === 1) { for (let i = 0; i < 5; i++) p.line(7, 12, 2 + i * 2.5, 1 + Math.abs(i - 2) * 2, i % 2 ? C.green3 : C.green2); }
    else { p.ell(7, 8, 5, 5, C.green3).ell(6, 6, 3, 3, C.green1); p.r(4, 3, 2, 2, C.white).r(9, 6, 2, 2, C.white).r(6, 9, 2, 2, C.gold1); }
    return fin(p, [2, 15, 10, 6]);
  };
  R.cat = function (o) { // curled, seen from above/behind: no face
    const p = new Pen(13, 8), col = o.col || C.ochre2, d = G.dk(col, .25);
    p.ell(6, 5, 5, 3, col).ell(5, 4, 3, 2, G.lt(col, .2)).r(10, 4, 3, 2, d).p(12, 3, d);
    p.p(1, 2, d).p(3, 1, d).r(1, 3, 3, 2, col); p.hl(5, 5, 4, d);
    return fin(p, null);
  };
  R.ball = function () { const p = new Pen(6, 6); p.ell(2.5, 2.5, 2.5, 2.5, C.white).p(2, 2, C.red1).p(3, 3, C.blue3).p(1, 3, C.grey2).p(4, 1, C.grey2); return fin(p, null); };
  R.chair = function (o) {
    const p = new Pen(12, 18), c = o.c || C.wood2, d = G.dk(c, .3), l = G.lt(c, .25);
    if (o.back) { p.r(1, 0, 10, 9, c).hl(1, 0, 10, l).r(3, 2, 6, 5, d).r(1, 9, 10, 4, c).hl(1, 12, 10, d).r(1, 13, 2, 5, d).r(9, 13, 2, 5, d); }
    else { p.r(1, 2, 10, 2, c).hl(1, 2, 10, l).r(1, 4, 1, 5, d).r(10, 4, 1, 5, d).r(4, 4, 1, 5, d).r(7, 4, 1, 5, d).r(0, 8, 12, 4, c).hl(0, 8, 12, l).hl(0, 11, 12, d).r(1, 12, 2, 6, d).r(9, 12, 2, 6, d); }
    return fin(p, [1, 9, 10, 7]);
  };
  R.suitcase = function () { const p = new Pen(14, 13); p.r(0, 3, 14, 10, C.terra2).hl(0, 3, 14, C.terra1).hl(0, 12, 14, C.terra3).vl(4, 3, 10, C.terra3).vl(9, 3, 10, C.terra3).r(5, 0, 4, 3, C.wood5).r(6, 1, 2, 2, C.terra2).r(1, 6, 2, 2, C.gold2); return fin(p, [0, 6, 14, 7]); };
  R.sign = function (o) { // blank board; Arabic text is drawn crisp on the overlay
    const w = o.w || 40, h = o.h || 16, p = new Pen(w, h), base = o.col || C.cream;
    p.r(0, 0, w, h, G.dk(base, .35)).r(1, 1, w - 2, h - 2, base).hl(1, 1, w - 2, G.lt(base, .35)).hl(1, h - 2, w - 2, G.dk(base, .18));
    p.p(2, 2, C.grey4).p(w - 3, 2, C.grey4).p(2, h - 3, C.grey4).p(w - 3, h - 3, C.grey4);
    return fin(p, null);
  };
  R.pigeon = function () { const p = new Pen(6, 5); p.r(1, 1, 4, 3, C.grey3).r(0, 2, 2, 2, C.grey2).p(5, 1, C.grey4).p(2, 4, C.terra1); return fin(p, null); };
  R.sack = function (o) { const p = new Pen(14, 14), c = o.c || C.cream3; p.ell(7, 8, 6, 6, G.dk(c, .2)).ell(6, 7, 5, 5, c).r(5, 0, 4, 3, c).hl(4, 3, 6, C.wood4); p.spk(2, 4, 10, 8, G.dk(c, .15), .1, G.rng(3)); return fin(p, [1, 8, 12, 6]); };
  R.basket = function (o) { const p = new Pen(12, 10); p.r(1, 4, 10, 6, C.ochre3).hl(1, 4, 10, C.ochre1); for (let x = 2; x < 11; x += 2) p.vl(x, 5, 5, C.ochre4); if (o.bread) { p.ell(4, 3, 2, 1, '#e7bd7a').ell(8, 3, 2, 1, '#e7bd7a').ell(6, 2, 2, 1, '#f1d090'); } return fin(p, null); };
  R.stones = function () { const p = new Pen(18, 8); for (const [x, y, w] of [[1, 4, 4], [6, 5, 3], [10, 3, 5], [15, 5, 3], [4, 1, 3]]) { p.r(x, y, w, 2, C.stone4).hl(x, y, w, C.stone2); } return fin(p, null); };
  R.railing = function (o) { const w = o.w || 48, p = new Pen(w, 14); p.r(0, 2, w, 2, C.grey5).hl(0, 2, w, C.grey3).r(0, 8, w, 1, C.grey5); for (let x = 1; x < w; x += 6) p.r(x, 2, 2, 12, C.grey5).vl(x, 2, 12, C.grey4); return fin(p, [0, 9, w, 5]); };

  /* ---------------- interiors ---------------- */
  R.bed = function (o) {
    const p = new Pen(30, 44), q = o.c || C.teal2;
    p.r(0, 0, 30, 6, C.wood3).hl(0, 0, 30, C.wood1).r(2, 2, 26, 3, C.wood4);
    p.r(0, 6, 30, 36, C.wood4).r(1, 6, 28, 34, C.cream);
    p.r(4, 8, 22, 8, C.white).hl(4, 15, 22, C.cream3).hl(4, 8, 22, '#ffffff');
    p.r(1, 18, 28, 22, q).hl(1, 18, 28, G.lt(q, .3));
    for (let y = 20; y < 40; y += 6) for (let x = 2; x < 28; x += 6) p.r(x + ((y / 6 | 0) % 2 ? 3 : 0), y, 3, 3, ((x + y) % 4 < 2) ? C.cream : C.terra1);
    p.r(0, 40, 30, 4, C.wood3).hl(0, 40, 30, C.wood1).hl(0, 43, 30, C.wood5);
    return fin(p, [0, 6, 30, 38]);
  };
  R.desk = function (o) {
    const w = o.w || 34, p = new Pen(w, 26);
    p.r(0, 6, w, 6, C.wood2).hl(0, 6, w, C.wood1).hl(0, 11, w, C.wood4);
    p.r(1, 12, 3, 14, C.wood4).r(w - 4, 12, 3, 14, C.wood4).r(4, 12, w - 8, 5, C.wood3).r(w / 2 - 2, 14, 4, 1, C.gold2);
    if (o.items === 'study') { p.r(4, 2, 9, 5, C.white).vl(8, 2, 5, C.grey2).hl(5, 4, 3, C.grey3).r(18, 3, 7, 3, C.teal2).r(19, 1, 7, 3, C.terra1).r(27, 0, 4, 7, C.blue3).vl(28, -1, 2, C.gold2).vl(30, 0, 2, C.red1); }
    if (o.items === 'cards') { for (let i = 0; i < 3; i++) { p.r(5 + i * 9, 2, 7, 5, C.cream).hl(5 + i * 9, 6, 7, C.cream3).r(7 + i * 9, 3, 3, 2, C.teal4); } }
    if (o.items === 'teacher') { p.r(3, 1, 8, 6, C.terra2).hl(3, 1, 8, C.terra1).r(14, 3, 8, 4, C.white).r(26, 0, 4, 7, C.grey3).vl(27, -1, 2, C.blue3); }
    return fin(p, [0, 8, w, 14]);
  };
  R.stool = function () { const p = new Pen(10, 10); p.r(0, 0, 10, 4, C.wood2).hl(0, 0, 10, C.wood1).hl(0, 3, 10, C.wood4).r(1, 4, 2, 6, C.wood4).r(7, 4, 2, 6, C.wood4); return fin(p, [0, 2, 10, 6]); };
  R.shelf = function (o) { // bookcase; kind: books | goods | mushaf | boards
    const w = o.w || 34, h = o.h || 40, p = new Pen(w, h), rand = G.rng(o.seed || 12);
    p.r(0, 0, w, h, C.wood4).r(1, 1, w - 2, h - 3, C.wood5).hl(0, 0, w, C.wood2);
    const rows = Math.floor((h - 6) / 11);
    for (let r = 0; r < rows; r++) {
      const y = 2 + r * 11;
      p.r(1, y + 10, w - 2, 2, C.wood3).hl(1, y + 10, w - 2, C.wood2);
      let x = 2;
      if (o.kind === 'empty' || (o.fill != null && r >= o.fill)) continue;
      if (o.kind === 'mushaf') { while (x < w - 5) { p.r(x, y + 3, 4, 7, [C.green4, C.teal4, C.red3][Math.floor(rand() * 3)]).p(x + 1, y + 5, C.gold2).p(x + 2, y + 5, C.gold2); x += 5; } continue; }
      if (o.kind === 'boards') { while (x < w - 7) { p.r(x, y + 2, 6, 8, [C.wood1, C.ochre1, C.cream2][Math.floor(rand() * 3)]).vl(x, y + 2, 8, C.cream); x += 8; } continue; }
      if (o.kind === 'kitab') { while (x < w - 3) { const bw = 2 + Math.floor(rand() * 2), bh = 6 + Math.floor(rand() * 3); p.r(x, y + 10 - bh, bw, bh, [C.red1, C.teal2, C.ochre2, C.blue3, C.green3, C.terra2][Math.floor(rand() * 6)]).p(x, y + 12 - bh, C.cream); x += bw + (rand() < .15 ? 2 : 0); } continue; }
      if (o.kind === 'qalam') { while (x < w - 6) { p.r(x, y + 5, 5, 5, C.grey3).hl(x, y + 5, 5, C.grey1); p.vl(x + 1, y + 2, 3, C.blue3).vl(x + 2, y + 1, 4, C.red1).vl(x + 3, y + 2, 3, C.ink); x += 7; } continue; }
      if (o.kind === 'daftar') { while (x < w - 8) { const n = 2 + Math.floor(rand() * 3); for (let k = 0; k < n; k++) p.r(x, y + 8 - k * 2, 7, 2, k % 2 ? C.teal2 : C.blue2).hl(x, y + 8 - k * 2, 7, C.cream); x += 9; } continue; }
      while (x < w - 3) {
        const bw = 2 + Math.floor(rand() * 2), bh = 5 + Math.floor(rand() * 4);
        p.r(x, y + 10 - bh, bw, bh, [C.red2, C.teal3, C.ochre2, C.blue3, C.green3, C.plum2, C.terra2][Math.floor(rand() * 7)]);
        x += bw + (rand() < .2 ? 3 : 0);
      }
    }
    return fin(p, [0, h - 12, w, 12]);
  };
  R.wardrobe = function () { const p = new Pen(26, 42); p.r(0, 0, 26, 42, C.wood3).hl(0, 0, 26, C.wood1).r(2, 3, 10, 34, C.wood2).r(14, 3, 10, 34, C.wood2).r(3, 4, 8, 32, C.wood3).r(15, 4, 8, 32, C.wood3).r(11, 19, 1, 4, C.gold2).r(14, 19, 1, 4, C.gold2).hl(0, 39, 26, C.wood5).r(0, 40, 26, 2, C.wood4); return fin(p, [0, 30, 26, 12]); };
  R.rug = function (o) {
    const w = o.w || 44, h = o.h || 28, p = new Pen(w, h), a = o.a || C.terra1, b = o.b || C.cream, c = o.c || C.teal3;
    p.r(0, 0, w, h, a).r(2, 2, w - 4, h - 4, b).r(4, 4, w - 8, h - 8, a);
    for (let x = 6; x < w - 8; x += 8) for (let y = 6; y < h - 8; y += 8) { p.r(x + 2, y, 2, 6, c).r(x, y + 2, 6, 2, c).p(x + 2, y + 2, b).p(x + 3, y + 3, b); }
    for (let x = 1; x < w; x += 2) { p.p(x, 0, b); p.p(x, h - 1, b); }
    return { c: p.c, w, h, solid: null, flat: true };
  };
  R.mat = function (o) { const w = o.w || 16, p = new Pen(w, 7); p.r(0, 0, w, 7, o.c || C.terra2).r(1, 1, w - 2, 5, G.lt(o.c || C.terra2, .2)).r(3, 3, w - 6, 1, o.c || C.terra2); return { c: p.c, w, h: 7, solid: null, flat: true }; };
  R.stove = function () { const p = new Pen(16, 20); p.r(0, 4, 16, 16, C.grey1).hl(0, 4, 16, C.white).hl(0, 19, 16, C.grey3).r(2, 9, 12, 8, C.grey2).r(3, 10, 10, 6, C.grey4).r(2, 6, 2, 1, C.grey4).r(6, 6, 2, 1, C.grey4).r(10, 6, 2, 1, C.grey4); p.r(4, 0, 8, 5, C.teal3).hl(4, 0, 8, C.teal1).r(12, 1, 3, 1, C.teal3).r(7, -1, 2, 1, C.ink); return fin(p, [0, 8, 16, 12]); };
  R.board = function (o) { // classroom board, chalk lines; Arabic drawn on overlay
    const w = o.w || 64, p = new Pen(w, 24);
    p.r(0, 0, w, 22, C.wood3).r(2, 2, w - 4, 18, '#2f5a4a').hl(2, 2, w - 4, '#3d6e5b').r(0, 22, w, 2, C.wood2).r(6, 21, 6, 1, C.white).r(w - 14, 21, 5, 1, C.terra1);
    return fin(p, null);
  };
  R.schooldesk = function () { // two-seat desk with bench (pupils sit below it, facing up)
    const p = new Pen(34, 14);
    p.r(0, 0, 34, 7, C.wood2).hl(0, 0, 34, C.wood1).hl(0, 6, 34, C.wood4).r(1, 7, 2, 7, C.wood4).r(31, 7, 2, 7, C.wood4).r(3, 7, 28, 3, C.wood3);
    return fin(p, [0, 1, 34, 10]);
  };
  R.benchlow = function () { const p = new Pen(34, 8); p.r(0, 0, 34, 4, C.wood3).hl(0, 0, 34, C.wood1).hl(0, 3, 34, C.wood5).r(2, 4, 2, 4, C.wood5).r(30, 4, 2, 4, C.wood5); return { c: G.outline(p.c), w: 34, h: 8, solid: null }; };
  R.counter = function (o) {
    const w = o.w || 50, p = new Pen(w, 24);
    p.r(0, 2, w, 6, C.wood1).hl(0, 2, w, '#eec08a').hl(0, 7, w, C.wood3).r(0, 8, w, 16, C.wood3).hl(0, 23, w, C.wood5);
    for (let x = 2; x < w - 4; x += 12) p.r(x, 10, 9, 11, C.wood2).r(x + 1, 11, 7, 9, C.wood3);
    if (o.items === 'shop') { p.r(4, -2, 10, 4, C.terra2).hl(4, -2, 10, C.terra1).r(5, -1, 8, 1, C.cream).r(w - 14, -3, 8, 5, C.grey4).r(w - 13, -2, 6, 2, C.teal1).r(22, 0, 7, 2, C.cream).r(23, -1, 7, 2, C.white); }
    return fin(p, [0, 6, w, 16]);
  };
  R.workbench = function (o) {
    const p = new Pen(44, 26);
    p.r(0, 6, 44, 6, C.wood2).hl(0, 6, 44, C.wood1).hl(0, 11, 44, C.wood4).r(1, 12, 3, 14, C.wood4).r(40, 12, 3, 14, C.wood4).r(4, 18, 36, 2, C.wood4);
    p.r(4, -2, 12, 9, C.grey4).r(5, -1, 10, 2, C.grey2).r(9, -5, 2, 5, C.grey5).r(6, -6, 8, 2, C.grey3).r(6, 3, 8, 3, C.cream); // press
    p.r(22, 3, 9, 3, C.teal2).r(22, 2, 9, 1, C.cream).r(34, 1, 2, 6, C.grey3).r(37, 4, 5, 2, C.red2);
    if (o.book) p.r(24, 0, 7, 3, C.terra1).hl(24, 0, 7, C.gold2);
    return fin(p, [0, 8, 44, 14]);
  };
  R.hooks = function (o) { // key board on a wall; item in 'has' is drawn
    const p = new Pen(30, 16), has = o.has || [];
    p.r(0, 0, 30, 16, C.wood3).r(1, 1, 28, 14, C.wood2).hl(1, 1, 28, C.wood1);
    for (let i = 0; i < 3; i++) p.r(4 + i * 9, 3, 2, 2, C.grey5);
    if (has.includes('miftah')) { p.r(4, 5, 2, 6, C.gold2).r(3, 10, 4, 3, C.gold2).p(4, 11, C.wood2).p(6, 7, C.gold2).p(6, 9, C.gold2); }
    if (has.includes('qalam')) { p.vl(13, 5, 8, C.blue3).vl(14, 5, 8, C.blue3).p(13, 13, C.ink).r(13, 5, 2, 1, C.gold2); }
    if (has.includes('maqass')) { p.line(21, 5, 24, 12, C.grey2).line(24, 5, 21, 12, C.grey2).ell(21, 13, 1, 1, C.red1).ell(24, 13, 1, 1, C.red1); }
    return fin(p, null);
  };
  R.basin = function () { // Bellwether wudu basin on the wall
    const p = new Pen(26, 26);
    p.r(1, 8, 24, 10, C.white).hl(1, 8, 24, '#ffffff').hl(1, 17, 24, C.grey2).r(4, 10, 18, 6, C.grey1).r(6, 11, 14, 4, C.water1).r(11, 2, 4, 7, C.grey3).r(9, 2, 8, 2, C.grey2).r(12, 6, 2, 3, C.grey4);
    p.r(10, 18, 6, 8, C.grey2).vl(10, 18, 8, C.grey1);
    return fin(p, [1, 14, 24, 12]);
  };
  R.tap = function (o) { // Egyptian wudu station: wall tap, drain channel, low stool handled separately
    const p = new Pen(16, 20);
    p.r(0, 0, 16, 12, C.teal3).hl(0, 0, 16, C.teal2); for (let x = 0; x < 16; x += 4) p.vl(x, 0, 12, C.teal4); for (let y = 3; y < 12; y += 4) p.hl(0, y, 16, C.teal4);
    p.r(6, 3, 4, 2, C.gold2).r(7, 5, 2, 3, C.gold3).r(5, 2, 6, 1, C.gold1);
    p.r(0, 12, 16, 3, C.stone2).hl(0, 12, 16, C.stone1).r(0, 15, 16, 5, C.stone4).r(1, 15, 14, 4, C.grey4).r(2, 16, 12, 2, o.on ? C.water2 : C.grey5);
    if (o.on) p.vl(7, 8, 8, C.water1).vl(8, 8, 8, C.water2);
    return fin(p, [0, 0, 16, 18]);
  };
  R.shoerack = function (o) { const w = o.w || 30, p = new Pen(w, 22), rand = G.rng(8); p.r(0, 0, w, 22, C.wood3).r(1, 1, w - 2, 19, C.wood5).hl(0, 0, w, C.wood1); for (let r = 0; r < 3; r++) { p.hl(1, 6 + r * 7, w - 2, C.wood2); for (let x = 2; x < w - 5; x += 6) if (rand() < .7) p.r(x, 3 + r * 7, 4, 3, [C.wood4, C.grey5, C.terra3, C.blue4, C.cream3][Math.floor(rand() * 5)]); } return fin(p, [0, 12, w, 10]); };
  R.pillar = function (o) { const p = new Pen(14, 52), a = o.a || C.stone1; p.r(1, 0, 12, 4, C.stone2).r(3, 4, 8, 42, a).vl(3, 4, 42, C.white).vl(9, 4, 42, C.stone2).vl(10, 4, 42, C.stone3).r(1, 46, 12, 3, C.stone2).r(0, 49, 14, 3, C.stone3).hl(0, 49, 14, C.stone1); for (let y = 10; y < 44; y += 9) p.hl(3, y, 8, C.stone2); return fin(p, [1, 44, 12, 8], { tall: true }); };
  R.minbar = function () { const p = new Pen(26, 46); p.r(14, 0, 12, 10, C.wood3).r(16, 2, 8, 8, C.wood5).r(13, 10, 13, 4, C.wood2).hl(13, 10, 13, C.wood1); for (let i = 0; i < 5; i++) { p.r(1 + i * 2.5, 38 - i * 6, 25 - i * 2.5, 8, C.wood3).hl(1 + i * 2.5, 38 - i * 6, 25 - i * 2.5, C.wood1).r(3 + i * 2.5, 40 - i * 6, 4, 4, C.teal3); } p.r(13, 14, 2, 24, C.wood4).r(24, 14, 2, 30, C.wood4); return fin(p, [0, 30, 26, 16], { tall: true }); };
  R.radiator = function () { const p = new Pen(26, 14); p.r(0, 2, 26, 10, C.grey1).hl(0, 2, 26, C.white); for (let x = 1; x < 26; x += 3) p.vl(x, 3, 9, C.grey3); p.r(1, 12, 2, 2, C.grey4).r(23, 12, 2, 2, C.grey4); return fin(p, [0, 6, 26, 8]); };
  R.lowtable = function (o) { const p = new Pen(36, 16); p.r(0, 2, 36, 7, C.wood2).hl(0, 2, 36, C.wood1).hl(0, 8, 36, C.wood4).r(2, 9, 3, 7, C.wood4).r(31, 9, 3, 7, C.wood4); if (o.cards) for (let i = 0; i < 3; i++) { p.r(5 + i * 10, 0, 7, 5, C.cream).hl(5 + i * 10, 4, 7, C.cream3); p.r(7 + i * 10, 1, 3, 2, C.teal4); } if (o.tea) { p.r(26, 0, 5, 4, C.teal3).p(31, 1, C.teal3).r(20, 2, 3, 3, C.white); } return fin(p, [0, 4, 36, 10]); };
  R.coatrack = function () { const p = new Pen(30, 18); p.r(0, 0, 30, 3, C.wood3).hl(0, 0, 30, C.wood1); for (let i = 0; i < 4; i++) p.r(3 + i * 7, 3, 2, 2, C.grey4); p.r(2, 5, 6, 12, C.blue4).r(3, 5, 4, 2, C.blue3).r(16, 5, 6, 10, C.terra3).r(17, 5, 4, 2, C.terra2); return fin(p, null); };
  R.plaque = function (o) { const p = new Pen(16, 10); p.r(0, 0, 16, 10, C.wood4).r(1, 1, 14, 8, o.c || C.green4).line(4, 5, 11, 5, C.gold1).line(9, 3, 11, 5, C.gold1).line(9, 7, 11, 5, C.gold1); return fin(p, null); };
  R.worktable = function (o) { // Morocco studio table, shows the round board when present
    const p = new Pen(52, 30);
    p.r(0, 8, 52, 7, C.wood1).hl(0, 8, 52, '#f0c592').hl(0, 14, 52, C.wood3).r(2, 15, 3, 15, C.wood4).r(47, 15, 3, 15, C.wood4).r(5, 22, 42, 2, C.wood4);
    p.r(3, 5, 6, 4, C.grey3).r(4, 3, 1, 3, C.wood4).r(40, 3, 3, 6, C.blue3).r(44, 4, 3, 5, C.red1).r(36, 5, 3, 4, C.gold2).r(41, 2, 1, 2, C.wood5);
    if (o.board) { const b = o.board; p.ell(24, 8, 10, 6, C.wood4).ell(24, 7, 10, 6, b === 'raw' ? '#e9cf9c' : C.cream); if (b !== 'raw') { p.vl(24, 1, 13, C.wood4).hl(14, 7, 21, C.wood4); } if (b === 'painted') { p.r(15, 3, 9, 4, C.terra1).r(25, 8, 9, 4, C.teal2).r(25, 3, 9, 4, C.gold2).r(15, 8, 9, 4, C.blue2).vl(24, 1, 13, C.wood4).hl(14, 7, 21, C.wood4); } }
    return fin(p, [0, 10, 52, 16]);
  };
  R.roundboard = function (o) { const p = new Pen(18, 12); p.ell(9, 6, 8, 5, C.wood4).ell(9, 5, 8, 5, C.cream); p.r(2, 2, 7, 3, C.terra1).r(10, 6, 7, 3, C.teal2).r(10, 2, 7, 3, C.gold2).r(2, 6, 7, 3, C.blue2).vl(9, 0, 11, C.wood4).hl(1, 5, 17, C.wood4); return fin(p, null); };
  R.teatray = function () { const p = new Pen(18, 10); p.ell(9, 6, 8, 3, C.grey3).ell(9, 5, 8, 3, C.grey1); p.r(6, 0, 5, 5, C.grey2).p(11, 2, C.grey3).p(8, -1, C.grey4).r(2, 3, 2, 3, C.green2).r(13, 3, 2, 3, C.green2); return fin(p, null); };
  R.drawing = function () { const p = new Pen(14, 12); p.r(0, 0, 14, 12, C.white).r(1, 1, 12, 10, '#fdf6e0'); p.r(3, 6, 3, 4, C.red1).r(8, 4, 3, 6, C.blue3).hl(2, 10, 10, C.green3).ell(10, 3, 1, 1, C.gold2); return fin(p, null); };
  R.orange = function () { const p = new Pen(40, 48), rand = G.rng(21); p.r(18, 30, 4, 17, C.wood4).vl(18, 30, 17, C.wood3); p.ell(20, 18, 18, 16, C.green5).ell(19, 16, 16, 13, C.green4).ell(16, 12, 10, 7, C.green3); for (let i = 0; i < 9; i++) p.r(5 + rand() * 28, 6 + rand() * 22, 3, 3, '#f08a2a'); return fin(p, [15, 41, 10, 7], { tall: true }); };
  R.shutter = function (o) { // school cash window; open 0..1
    const p = new Pen(30, 30), op = o.open || 0;
    p.r(0, 0, 30, 30, C.stone3).r(2, 2, 26, 22, C.wood5);
    if (op > 0) { p.r(3, 3 + Math.round(21 * (1 - op)), 24, Math.round(21 * op), '#3a2c36'); if (op > .8) { p.r(5, 14, 20, 9, C.wood3).hl(5, 14, 20, C.wood1).r(18, 10, 5, 4, C.grey4).r(8, 12, 6, 2, C.cream); } }
    const sh = Math.round(21 * (1 - op)); p.r(3, 3, 24, sh, C.green4); for (let y = 4; y < 3 + sh; y += 3) p.hl(3, y, 24, C.green5);
    p.r(1, 24, 28, 3, C.stone1).hl(1, 26, 28, C.stone4);
    return fin(p, null);
  };
  R.gate = function () { const p = new Pen(48, 44); p.r(0, 6, 48, 38, C.stone2).r(2, 8, 44, 36, C.stone1); for (let i = 0; i < 16; i++) { const y = 8 + Math.max(0, 8 - Math.sqrt(64 - Math.pow(Math.min(8, Math.abs(i - 7.5)), 2))); } p.r(8, 14, 32, 30, C.teal4).ell(24, 15, 16, 9, C.teal4).r(9, 15, 15, 29, C.teal3).r(25, 15, 14, 29, C.teal3).vl(24, 8, 36, C.teal5); for (let y = 18; y < 42; y += 8) { p.r(11, y, 11, 5, C.teal4).r(27, y, 11, 5, C.teal4); } p.r(21, 28, 2, 3, C.gold2).r(26, 28, 2, 3, C.gold2); p.r(0, 2, 48, 5, C.terra2).hl(0, 2, 48, C.terra1); for (let x = 0; x < 48; x += 4) p.r(x, 0, 3, 3, C.terra2); return fin(p, [0, 30, 48, 14], { tall: true }); };
  R.coins = function (o) { // illustrated Credits stack (also used in the wallet)
    const p = new Pen(14, 14), n = Math.min(4, o.n == null ? 3 : o.n);
    if (n === 0) { p.ell(7, 11, 5, 2, 'rgba(120,100,80,.35)'); return { c: p.c, w: 14, h: 14, solid: null }; }
    for (let i = 0; i < n; i++) { const y = 11 - i * 2.5; p.ell(7, y, 5, 2, C.gold4).ell(7, y - 1, 5, 2, C.gold2).ell(6, y - 1.5, 3, 1, C.gold1); }
    return fin(p, null);
  };
  R.coin = function () { const p = new Pen(5, 5); p.ell(2, 2, 2, 2, C.gold2).p(1, 1, C.gold1).p(3, 3, C.gold4); return fin(p, null); };
  R.key = function () { const p = new Pen(9, 5); p.ell(2, 2, 2, 2, C.gold2).p(2, 2, 'rgba(0,0,0,0)').hl(4, 2, 5, C.gold2).p(7, 3, C.gold2).p(8, 3, C.gold2).p(2, 2, C.gold4); return fin(p, null); };
  R.envelope = function () { const p = new Pen(8, 6); p.r(0, 0, 8, 6, C.white).line(0, 0, 4, 3, C.grey3).line(7, 0, 4, 3, C.grey3); return fin(p, null); };
  R.paper = function () { const p = new Pen(7, 8); p.r(0, 0, 7, 8, C.white).hl(1, 2, 5, C.grey3).hl(1, 4, 5, C.grey3).hl(1, 6, 3, C.grey3); return fin(p, null); };
  R.book = function (o) { const p = new Pen(8, 7); p.r(0, 0, 8, 7, o.c || C.terra2).r(1, 1, 6, 1, C.gold2).vl(0, 0, 7, G.dk(o.c || C.terra2, .3)); return fin(p, null); };
  R.pen = function () { const p = new Pen(8, 3); p.r(0, 1, 6, 1, C.blue3).p(6, 1, C.grey2).p(7, 1, C.ink).p(0, 0, C.gold2); return fin(p, null); };
  R.notebook = function () { const p = new Pen(7, 8); p.r(0, 0, 7, 8, C.teal2).r(1, 1, 5, 2, C.white).vl(0, 0, 8, C.teal4); return fin(p, null); };
  R.loaf = function () { const p = new Pen(8, 5); p.ell(3.5, 2.5, 3.5, 2, '#e7bd7a').p(2, 1, '#f6dba2').p(5, 3, C.ochre3); return fin(p, null); };
  R.breadtray = function () { const p = new Pen(20, 6); p.r(0, 3, 20, 3, C.wood2).hl(0, 3, 20, C.wood1).hl(0, 5, 20, C.wood4); for (let i = 0; i < 4; i++) p.ell(3 + i * 5, 2, 2, 1.5, '#e7bd7a'); return fin(p, null); };
  R.stack = function () { const p = new Pen(10, 8); for (let k = 0; k < 4; k++) p.r(0, 6 - k * 2, 10, 2, k % 2 ? C.teal2 : C.terra1).hl(0, 6 - k * 2, 10, C.cream); return fin(p, null); };
  R.glass = function () { const p = new Pen(4, 6); p.r(0, 0, 4, 6, C.green1).hl(0, 0, 4, '#ffffff').vl(3, 1, 5, C.green2); return fin(p, null); };
  R.scissors = function () { const p = new Pen(7, 8); p.line(1, 0, 5, 5, C.grey2).line(5, 0, 1, 5, C.grey2).ell(1, 6, 1, 1, C.red1).ell(5, 6, 1, 1, C.red1); return fin(p, null); };
  R.stone = function () { const p = new Pen(4, 3); p.r(0, 0, 4, 3, C.stone4).hl(0, 0, 3, C.stone2); return fin(p, null); };
  R.letter = function () { const p = new Pen(9, 7); p.r(0, 0, 9, 7, C.cream).hl(0, 6, 9, C.cream3).r(3, 2, 3, 3, C.teal4); return fin(p, null); };
})();

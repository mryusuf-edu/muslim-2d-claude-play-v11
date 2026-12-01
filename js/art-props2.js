'use strict';
/* Props and people for Bellwether, Missouri (Stage 02). Same rules as art-props.js: every pixel is painted here. */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters;
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  const MARK = G.MARKS = {
    diamond: { col: '#c8413b', name: 'Lives & Letters', glyph: '◆' }, square: { col: '#3d72aa', name: 'History', glyph: '■' },
    circle: { col: '#4e8d45', name: 'Nature', glyph: '●' }, triangle: { col: '#d2932c', name: 'Languages', glyph: '▲' }
  };
  function mark(p, x, y, k) { // a 5x5 shelf mark
    const c = MARK[k].col;
    if (k === 'diamond') p.p(x + 2, y, c).r(x + 1, y + 1, 3, 1, c).r(x, y + 2, 5, 1, c).r(x + 1, y + 3, 3, 1, c).p(x + 2, y + 4, c);
    else if (k === 'square') p.r(x, y, 5, 5, c);
    else if (k === 'circle') p.r(x + 1, y, 3, 5, c).r(x, y + 1, 5, 3, c);
    else p.p(x + 2, y, c).r(x + 1, y + 1, 3, 2, c).r(x, y + 3, 5, 2, c);
  }

  /* ---------------- street ---------------- */
  R.mower = function (o) {
    const p = new Pen(24, 20), c = o.col || C.red1, d = G.dk(c, .3);
    p.line(2, 2, 12, 12, C.grey5).line(3, 2, 13, 12, C.grey4).r(0, 1, 5, 2, C.grey5);
    p.r(8, 10, 14, 6, c).hl(8, 10, 14, G.lt(c, .3)).hl(8, 15, 14, d).r(12, 6, 7, 5, C.grey4).hl(12, 6, 7, C.grey2).r(14, 4, 3, 2, C.grey5);
    p.ell(10, 17, 2.4, 2.4, C.grey5).ell(20, 17, 2.4, 2.4, C.grey5).p(10, 17, C.grey2).p(20, 17, C.grey2);
    return fin(p, [7, 12, 16, 7]);
  };
  R.fence = function (o) {
    const w = o.w || 48, p = new Pen(w, 15);
    p.r(0, 5, w, 2, '#e9e4d6').r(0, 10, w, 2, '#d6d0c0');
    for (let x = 1; x < w - 1; x += 4) p.r(x, 2, 3, 13, '#fbf7ee').p(x + 1, 1, '#fbf7ee').vl(x + 2, 3, 12, '#d6d0c0');
    return fin(p, [0, 9, w, 5]);
  };
  R.shed = function () {
    const p = new Pen(46, 50);
    for (let y = 0; y < 18; y++) p.r(2 + Math.max(0, 6 - y) * 1, y, 42 - Math.max(0, 6 - y) * 2, 1, y % 3 ? '#6f6a72' : '#57525c');
    p.hl(2, 17, 42, C.grey5);
    p.r(4, 18, 38, 30, C.wood2); for (let x = 4; x < 42; x += 5) p.vl(x, 18, 30, C.wood3); p.hl(4, 18, 38, C.wood4);
    p.r(15, 24, 16, 24, C.wood3).vl(15, 24, 24, C.wood1).vl(30, 24, 24, C.wood5).r(27, 36, 2, 2, C.gold2).r(4, 46, 38, 2, C.wood4);
    p.r(33, 23, 6, 6, '#4a5b78').hl(33, 23, 6, C.cream);
    return fin(p, [2, 26, 42, 22], { tall: true });
  };
  R.mailbox = function () { const p = new Pen(12, 22); p.r(1, 2, 10, 13, C.blue3).ell(6, 3, 5, 3, C.blue3).hl(2, 2, 8, C.blue1).r(3, 6, 6, 2, C.navy).r(2, 15, 2, 7, C.navy).r(8, 15, 2, 7, C.navy).r(3, 10, 6, 3, C.white); return fin(p, [1, 14, 10, 8]); };
  R.hydrant = function () { const p = new Pen(8, 13); p.r(2, 3, 4, 9, C.red1).r(1, 1, 6, 3, C.red1).hl(2, 0, 4, C.red2).r(0, 5, 8, 3, C.red2).vl(2, 3, 9, '#ef7a6a').r(1, 11, 6, 2, C.red3); return fin(p, [1, 8, 6, 5]); };
  R.car = function (o) {
    const p = new Pen(46, 22), c = o.col || '#6d8fb3', d = G.dk(c, .3), l = G.lt(c, .35);
    p.r(1, 9, 44, 8, c).hl(1, 9, 44, l).hl(1, 16, 44, d).r(9, 2, 26, 8, c).hl(9, 2, 26, l);
    p.r(11, 4, 10, 5, '#33405e').r(23, 4, 10, 5, '#33405e').hl(11, 4, 10, '#8fb5d8').hl(23, 4, 10, '#8fb5d8');
    p.r(0, 12, 2, 3, C.gold1).r(44, 12, 2, 3, C.red2).r(1, 17, 44, 1, C.grey5);
    p.ell(10, 18, 3.4, 3.4, C.black).ell(36, 18, 3.4, 3.4, C.black).ell(10, 18, 1.4, 1.4, C.grey2).ell(36, 18, 1.4, 1.4, C.grey2);
    return fin(p, [0, 11, 46, 11]);
  };
  R.busstop = function () { const p = new Pen(10, 36); p.r(4, 8, 2, 28, C.grey4).vl(4, 8, 28, C.grey2).r(0, 0, 10, 9, C.blue4).r(1, 1, 8, 7, C.white).r(3, 3, 4, 3, C.blue3).r(3, 34, 4, 2, C.grey5); return fin(p, [3, 30, 4, 6], { tall: true }); };
  R.bins = function () { const p = new Pen(20, 17); for (const [x, c] of [[0, '#4e6b5a'], [10, '#5a6470']]) { p.r(x + 1, 4, 8, 13, c).hl(x + 1, 4, 8, G.lt(c, .3)).r(x, 2, 10, 3, G.dk(c, .2)).vl(x + 3, 6, 9, G.dk(c, .2)).vl(x + 6, 6, 9, G.dk(c, .2)); } return fin(p, [0, 10, 20, 7]); };
  R.booktable = function (o) {
    const p = new Pen(36, 22), n = o.n == null ? 3 : o.n;
    p.r(0, 8, 36, 5, C.wood2).hl(0, 8, 36, C.wood1).hl(0, 12, 36, C.wood4).r(2, 13, 3, 9, C.wood4).r(31, 13, 3, 9, C.wood4);
    const cs = [C.terra1, C.teal3, C.ochre2, C.blue3, C.green3, C.red2];
    if (n > 0) for (let i = 0; i < 6; i++) p.r(3 + i * 5, 3 + (i % 2), 4, 6 - (i % 2), cs[i]).vl(3 + i * 5, 3 + (i % 2), 6 - (i % 2), G.lt(cs[i], .3));
    if (n > 1) p.r(24, 0, 9, 3, C.cream).hl(24, 3, 9, C.wood4);
    return fin(p, [0, 10, 36, 10]);
  };
  R.crates2 = function () { // produce crates outside the market
    const p = new Pen(30, 18);
    for (const [x, col] of [[0, '#d1493f'], [15, '#7bb052']]) { p.r(x, 6, 14, 12, C.wood2).hl(x, 6, 14, C.wood1).hl(x, 12, 14, C.wood4).r(x, 17, 14, 1, C.wood5); for (let i = 0; i < 4; i++) p.ell(x + 2.5 + i * 3, 5 + (i % 2), 2, 2, col); p.p(x + 3, 4, G.lt(col, .4)); }
    return fin(p, [0, 8, 30, 10]);
  };
  R.flowerbed = function (o) { const w = o.w || 40, p = new Pen(w, 10), r = G.rng(o.seed || 5); p.r(0, 3, w, 7, '#6a4a34').hl(0, 3, w, '#8a6a4a'); for (let x = 1; x < w - 2; x += 3) { p.r(x, 1 + (x % 2), 2, 4, C.green3); p.p(x + (x % 2), (x % 2), [C.gold1, '#e85fa0', C.white, C.red1][Math.floor(r() * 4)]); } return fin(p, null); };
  R.cutstrip = function (o) { const w = o.w || 60, p = new Pen(w, 9), r = G.rng(7); p.r(0, 0, w, 9, '#9cc66a'); p.spk(0, 0, w, 9, '#b4d67c', .12, r).spk(0, 0, w, 9, '#86b65a', .08, r); p.hl(0, 0, w, '#86b65a').hl(0, 8, w, '#86b65a'); return { c: p.c, w, h: 9, solid: null, flat: true }; };
  R.leaves = function (o) { const w = o.w || 60, h = o.h || 30, p = new Pen(w, h), r = G.rng(o.seed || 3); for (let i = 0; i < w * h / 26; i++) p.r(Math.floor(r() * (w - 3)), Math.floor(r() * (h - 2)), 3, 2, ['#e9b24a', '#d9813a', '#b85c33'][Math.floor(r() * 3)]); return { c: p.c, w, h, solid: null, flat: true }; };
  R.notice = function (o) { const p = new Pen(14, 10); p.r(0, 0, 14, 10, C.white).r(0, 0, 14, 3, o.col || C.red2).hl(2, 5, 10, C.grey3).hl(2, 7, 7, C.grey3); return { c: G.outline(p.c), w: 14, h: 10, solid: null }; };
  R.slot = function () { const p = new Pen(16, 12); p.r(0, 0, 16, 12, C.gold3).r(1, 1, 14, 10, C.gold2).hl(1, 1, 14, C.gold1).r(3, 5, 10, 3, '#2a1a1e').hl(3, 4, 10, C.gold4); return { c: G.outline(p.c), w: 16, h: 12, solid: null }; };

  /* ---------------- library ---------------- */
  R.markshelf = function (o) {
    const w = o.w || 44, h = 46, p = new Pen(w, h), rand = G.rng(o.seed || 2);
    p.r(0, 6, w, h - 6, C.wood4).r(1, 7, w - 2, h - 9, C.wood5).hl(0, 6, w, C.wood2);
    for (let r = 0; r < 3; r++) {
      const y = 8 + r * 12; p.r(1, y + 10, w - 2, 2, C.wood3).hl(1, y + 10, w - 2, C.wood2);
      let x = 2; while (x < w - 5) { const bw = 2 + Math.floor(rand() * 3), bh = 7 + Math.floor(rand() * 3), col = [C.terra1, C.teal3, C.ochre2, C.blue3, C.green3, C.red2, C.cream2, C.plum2][Math.floor(rand() * 8)]; if (!(o.gap && r === 1 && x > w / 2 - 4 && x < w / 2 + 3)) p.r(x, y + 10 - bh, bw, bh, col).vl(x, y + 10 - bh, bh, G.lt(col, .3)); x += bw + (rand() < .15 ? 2 : 0); }
    }
    p.r(w / 2 - 7, 0, 14, 9, C.wood3).r(w / 2 - 6, 1, 12, 7, C.cream).hl(w / 2 - 6, 1, 12, C.white); mark(p, w / 2 - 2.5, 2, o.mark || 'diamond');
    return fin(p, [0, 10, w, h - 12]);
  };
  R.cart = function (o) {
    const p = new Pen(24, 22), n = o.n == null ? 5 : o.n, cs = [C.terra1, C.teal3, C.ochre2, C.blue3, C.green3, C.red2];
    p.r(1, 6, 22, 2, C.grey3).r(1, 14, 22, 2, C.grey3).r(1, 4, 2, 15, C.grey4).r(21, 4, 2, 15, C.grey4).hl(1, 6, 22, C.grey1).hl(1, 14, 22, C.grey1);
    p.ell(4, 20, 1.8, 1.8, C.grey5).ell(20, 20, 1.8, 1.8, C.grey5);
    for (let i = 0; i < n; i++) { const top = i < 3; p.r(4 + (i % 3) * 5, top ? 0 : 8, 4, 6, cs[i % 6]).vl(4 + (i % 3) * 5, top ? 0 : 8, 6, G.lt(cs[i % 6], .3)); }
    return fin(p, [0, 12, 24, 9]);
  };
  R.markbook = function (o) { const p = new Pen(9, 11), c = o.c || C.cream2; p.r(0, 0, 9, 11, c).vl(0, 0, 11, G.dk(c, .3)).hl(1, 0, 8, G.lt(c, .3)).r(8, 1, 1, 9, C.white); if (o.mark) mark(p, 2, 3, o.mark); else p.r(2, 4, 5, 3, C.white).hl(2, 5, 5, C.grey3); return { c: G.outline(p.c), w: 9, h: 11, solid: null }; };
  R.readtable = function () {
    const p = new Pen(42, 26);
    p.r(0, 8, 42, 6, C.wood2).hl(0, 8, 42, C.wood1).hl(0, 13, 42, C.wood4).r(2, 14, 3, 12, C.wood4).r(37, 14, 3, 12, C.wood4).r(5, 14, 32, 3, C.wood3);
    p.r(30, 5, 6, 3, C.gold3).r(32, 1, 2, 5, C.gold3).r(27, -1 + 1, 12, 3, C.green3).hl(27, 0, 12, C.green1).r(28, 3, 10, 1, C.gold1);
    p.r(8, 4, 12, 5, C.white).vl(14, 4, 5, C.grey2).hl(9, 6, 4, C.grey3).hl(15, 6, 4, C.grey3);
    return fin(p, [0, 10, 42, 14], { light: { x: 33, y: 8, r: 34, col: 'rgba(210,255,200,.9)' } });
  };
  R.bookbin = function () { const p = new Pen(16, 17); p.r(1, 4, 14, 13, C.blue4).hl(1, 4, 14, C.blue2).r(0, 2, 16, 3, C.blue3).r(3, 0, 4, 3, C.terra1).r(8, 1, 5, 2, C.ochre2).vl(4, 7, 9, C.navy).vl(11, 7, 9, C.navy); return fin(p, [0, 9, 16, 8]); };
  R.lectern = function () { const p = new Pen(14, 24); p.r(1, 0, 12, 5, C.wood2).hl(1, 0, 12, C.wood1).r(3, 5, 8, 17, C.wood3).vl(3, 5, 17, C.wood2).vl(10, 5, 17, C.wood5).r(1, 22, 12, 2, C.wood4).r(3, 1, 7, 3, C.white); return fin(p, [1, 16, 12, 8]); };
  R.poster = function (o) { const p = new Pen(16, 20); p.r(0, 0, 16, 20, C.wood4).r(1, 1, 14, 18, o.col || C.cream).r(3, 3, 10, 5, o.band || C.teal3).hl(3, 11, 10, C.grey3).hl(3, 13, 8, C.grey3).hl(3, 15, 9, C.grey3); return { c: G.outline(p.c), w: 16, h: 20, solid: null }; };
  R.seatrow = function (o) { const n = o.n || 3, p = new Pen(n * 14, 16); for (let i = 0; i < n; i++) { const x = i * 14 + 1; p.r(x, 0, 11, 9, '#5a6f8a').hl(x, 0, 11, '#7f95b0').r(x + 2, 2, 7, 5, '#48597a').r(x, 9, 11, 4, '#5a6f8a').hl(x, 12, 11, '#3a4864').r(x + 1, 13, 2, 3, C.grey5).r(x + 8, 13, 2, 3, C.grey5); } return fin(p, null); };

  /* ---------------- apartment ---------------- */
  R.boxes = function (o) {
    const n = o.n || 2, p = new Pen(20, 24), c = '#c9a06a', d = '#a67f4c';
    const box = (x, y, w, h) => { p.r(x, y, w, h, c).hl(x, y, w, '#e0bd88').hl(x, y + h - 1, w, d).vl(x + w - 1, y, h, d).r(x + w / 2 - 1, y, 2, h, '#e8d8b0').hl(x + 2, y + 4, 4, d); };
    box(0, 10, 13, 13); if (n > 1) box(9, 14, 11, 9); if (n > 2) box(3, 0, 11, 10);
    return fin(p, [0, 14, 20, 9]);
  };
  R.halltable = function (o) {
    const p = new Pen(22, 20);
    p.r(0, 6, 22, 4, C.wood2).hl(0, 6, 22, C.wood1).hl(0, 9, 22, C.wood4).r(2, 10, 2, 10, C.wood4).r(18, 10, 2, 10, C.wood4).r(4, 10, 14, 4, C.wood3).r(10, 11, 2, 1, C.gold2);
    if (o.item === 'envelope') p.r(4, 3, 9, 4, C.cream).line(4, 3, 8, 5, C.cream3).line(12, 3, 8, 5, C.cream3);
    if (o.item === 'program') p.r(4, 1, 7, 6, C.teal2).hl(4, 1, 7, C.teal1).r(5, 3, 5, 1, C.white).r(12, 3, 6, 4, C.cream);
    if (o.keys) p.r(15, 4, 3, 2, C.gold2).p(18, 5, C.gold3);
    return fin(p, [0, 8, 22, 8]);
  };
  R.kitchen = function () {
    const p = new Pen(38, 28);
    p.r(0, 8, 38, 6, '#d9d2c2').hl(0, 8, 38, C.white).hl(0, 13, 38, '#a8a092').r(0, 14, 38, 14, '#8fa7a0').hl(0, 14, 38, '#6f8780');
    for (let x = 1; x < 38; x += 12) p.r(x, 16, 11, 10, '#a3bab3').r(x + 8, 20, 2, 2, C.grey5);
    p.r(4, 2, 8, 6, C.grey3).hl(4, 2, 8, C.grey1).r(11, 4, 3, 1, C.grey4).r(6, 0, 4, 2, C.grey5); // kettle
    p.r(18, 5, 4, 3, C.white).r(24, 5, 4, 3, C.white).p(22, 6, C.white).p(28, 6, C.white); // two cups
    p.r(30, 3, 6, 5, C.terra2).hl(30, 3, 6, C.terra1);
    return fin(p, [0, 10, 38, 16]);
  };
  R.collartray = function () { const p = new Pen(22, 16); p.r(0, 6, 22, 10, C.wood3).hl(0, 6, 22, C.wood1).hl(0, 15, 22, C.wood5); p.r(2, 2, 18, 5, C.grey3).hl(2, 2, 18, C.grey1); for (let i = 0; i < 3; i++) { p.ell(5 + i * 6, 4, 2, 2, C.grey5); p.p(5 + i * 6, 4, C.grey2); } return fin(p, [0, 8, 22, 8]); };
  R.tincup = function () { const p = new Pen(6, 6); p.r(0, 1, 5, 5, C.white).hl(0, 1, 5, C.grey1).r(5, 2, 1, 2, C.white).r(1, 0, 3, 1, C.terra1); return { c: G.outline(p.c), w: 6, h: 6, solid: null }; };

  /* ---------------- people ---------------- */
  const mk = G.mkLook;
  Object.assign(G.looks, {
    ellis: mk('ellis', { skin: 5, hair: { c: '#bdb8b2', style: 'short' }, hat: { t: 'flat', c: '#8a7a55' }, beard: '#c9c4bc', top: { t: 'shirt', c: '#5c7f4f' }, vest: '#6b4a34', bottom: '#4a4038', shoes: '#3a2a22' }),
    whitlow: mk('whitlow', { skin: 0, hair: { c: '#9a9590', style: 'short' }, top: { t: 'shirt', c: '#f1ead8' }, vest: '#7b4a3a', bottom: '#4a4450', shoes: '#33282a' }),
    amos: mk('amos', { skin: 3, hair: { c: '#2a2024', style: 'bald' }, beard: '#3a3034', top: { t: 'shirt', c: '#3f7a5a' }, apron: '#d9c59a', bottom: '#3c3a48', shoes: '#33282a' }),
    sal: mk('sal', { skin: 1, hair: { c: '#55504e', style: 'short' }, top: { t: 'shirt', c: '#f0e4c8' }, apron: '#b9553a', bottom: '#5a4a40', shoes: '#33282a' }),
    dale: mk('dale', { skin: 2, hair: { c: '#6a4a34', style: 'short' }, hat: { t: 'flat', c: '#3d5a8a' }, top: { t: 'shirt', c: '#8fb1d6' }, bottom: '#3d4a66', shoes: '#2a2022', bag: '#3d5a8a' }),
    theo: mk('theo', { skin: 4, size: 'child', hair: { c: '#1f1719', style: 'curly' }, top: { t: 'shirt', c: '#d1493f' }, bottom: '#3d4a66', shoes: '#f1ece0' }),
    idris: mk('idris', { skin: 5, hair: { c: '#1f1719', style: 'short' }, hat: { t: 'kufi', c: '#3f6a8a' }, beard: '#1f1719', top: { t: 'shirt', c: '#b9a27a' }, bottom: '#4a4450', shoes: '#33282a' }),
    hamza: mk('hamza', { skin: 1, hair: { c: '#3a2a26', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, top: { t: 'shirt', c: '#7a6a9a' }, bottom: '#3c3a48', shoes: '#33282a' }),
    bilal: mk('bilal', { skin: 3, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#ffffff' }, beard: '#3a3034', top: { t: 'robe', c: '#e9e4d6' }, shoes: '#5a4030' })
  });
})();

/* ---------- Stage 03: growing up (Detroit home and school, Chicago, the university) ---------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook;
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  R.crib = function (o) {
    const p = new Pen(24, 22);
    p.r(0, 8, 24, 10, C.wood2).hl(0, 8, 24, C.wood1).r(1, 18, 2, 4, C.wood4).r(21, 18, 2, 4, C.wood4);
    for (let x = 1; x < 24; x += 3) p.vl(x, 2, 7, C.wood3); p.hl(0, 2, 24, C.wood1);
    p.r(2, 9, 20, 5, C.white).r(3, 10, 13, 4, o.blanket || '#9cc7e0').hl(3, 10, 13, '#c3e0f0').r(17, 10, 4, 3, '#f1e4c8'); // blanket and a small pillow: the baby is not drawn
    return fin(p, [0, 12, 24, 8]);
  };
  R.armchair = function (o) { const p = new Pen(18, 22), c = o.c || '#7a8f6a', d = G.dk(c, .25); p.r(1, 0, 16, 12, c).hl(1, 0, 16, G.lt(c, .3)).r(0, 8, 4, 10, d).r(14, 8, 4, 10, d).r(3, 11, 12, 6, G.lt(c, .12)).hl(3, 16, 12, d).r(1, 18, 3, 4, C.wood4).r(14, 18, 3, 4, C.wood4); return fin(p, [0, 12, 18, 8]); };
  R.sofa = function (o) { const p = new Pen(36, 20), c = o.c || '#b9805a', d = G.dk(c, .25); p.r(0, 0, 36, 10, c).hl(0, 0, 36, G.lt(c, .3)).r(0, 6, 5, 10, d).r(31, 6, 5, 10, d).r(4, 9, 28, 6, G.lt(c, .12)).vl(18, 9, 6, d).hl(4, 14, 28, d).r(1, 16, 3, 4, C.wood4).r(32, 16, 3, 4, C.wood4); return fin(p, [0, 10, 36, 8]); };
  R.dtable = function (o) {
    const p = new Pen(36, 24);
    p.r(0, 8, 36, 6, C.wood2).hl(0, 8, 36, C.wood1).hl(0, 13, 36, C.wood4).r(2, 14, 3, 10, C.wood4).r(31, 14, 3, 10, C.wood4);
    p.ell(11, 7, 5, 2, C.terra2).ell(9, 5, 2, 2, C.red1).ell(12, 4, 2, 2, C.gold2).ell(14, 5, 2, 2, C.green2); // fruit bowl
    if (o.bag) p.r(23, 1, 7, 8, '#c9a06a').hl(23, 1, 7, '#e0bd88').hl(23, 3, 7, '#a67f4c');
    if (o.letter) p.r(22, 5, 9, 4, C.cream).line(22, 5, 26, 7, C.cream3).line(30, 5, 26, 7, C.cream3);
    return fin(p, [0, 10, 36, 12]);
  };
  R.tingame = function (o) { // a biscuit tin and a board of wooden counters on the floor
    const p = new Pen(26, 12);
    p.r(0, 2, 16, 9, '#e9dcc0').hl(0, 2, 16, C.white).hl(0, 10, 16, C.cream3); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.r(2 + i * 3.5, 4 + j * 3, 2, 2, (i + j) % 2 ? C.red1 : C.blue3);
    p.r(18, 4, 8, 7, '#3d72aa').hl(18, 4, 8, '#64a3d2').r(19, 6, 6, 2, C.gold2);
    return { c: G.outline(p.c), w: 26, h: 12, solid: null };
  };
  R.tin = function () { const p = new Pen(8, 7); p.r(0, 0, 8, 7, '#3d72aa').hl(0, 0, 8, '#64a3d2').r(1, 2, 6, 2, C.gold2); return { c: G.outline(p.c), w: 8, h: 7, solid: null }; };
  R.van = function () {
    const p = new Pen(64, 34);
    p.r(0, 2, 44, 24, '#f1ece0').hl(0, 2, 44, C.white).hl(0, 25, 44, '#c9c2b2').r(4, 8, 30, 8, C.terra1).r(5, 10, 28, 1, C.white).r(5, 13, 20, 1, C.white);
    p.r(44, 10, 18, 16, '#d1493f').hl(44, 10, 18, '#ef7a6a').r(48, 12, 11, 7, '#33405e').hl(48, 12, 11, '#8fb5d8').r(62, 20, 2, 3, C.gold1).r(0, 26, 62, 2, C.grey5);
    p.ell(11, 29, 4.5, 4.5, C.black).ell(50, 29, 4.5, 4.5, C.black).ell(11, 29, 2, 2, C.grey2).ell(50, 29, 2, 2, C.grey2);
    return fin(p, [0, 18, 64, 14], { tall: true });
  };
  R.hoop = function () { const p = new Pen(18, 46); p.r(8, 12, 2, 34, C.grey4).vl(8, 12, 34, C.grey2).r(6, 44, 6, 2, C.grey5).r(1, 0, 16, 12, C.white).r(2, 1, 14, 10, '#e9e4d6').r(6, 5, 6, 5, C.white).hl(6, 5, 6, C.red1).vl(6, 5, 5, C.red1).vl(11, 5, 5, C.red1).r(5, 11, 8, 2, C.terra1); for (let i = 0; i < 4; i++) p.vl(6 + i * 2, 13, 4, C.grey2); return fin(p, [7, 40, 4, 6], { tall: true }); };
  R.chairstack = function (o) { const n = o.n || 4, p = new Pen(12, 10 + n * 3); for (let i = 0; i < n; i++) p.r(1, i * 3, 10, 3, i % 2 ? '#5a6f8a' : '#6a7f9a').hl(1, i * 3, 10, '#8fa3bd'); p.r(1, n * 3, 2, 10, C.grey5).r(9, n * 3, 2, 10, C.grey5); return fin(p, [0, n * 3, 12, 10]); };
  R.foldchair = function () { const p = new Pen(10, 14); p.r(1, 0, 8, 6, '#5a6f8a').hl(1, 0, 8, '#8fa3bd').r(0, 6, 10, 3, '#5a6f8a').r(1, 9, 2, 5, C.grey5).r(7, 9, 2, 5, C.grey5); return fin(p, null); };
  R.cafetable = function () {
    const p = new Pen(34, 22);
    for (const x of [0, 26]) p.r(x, 4, 8, 6, C.wood3).hl(x, 4, 8, C.wood1).r(x, 10, 8, 3, C.wood2).r(x + 1, 13, 2, 6, C.wood4).r(x + 5, 13, 2, 6, C.wood4);
    p.ell(17, 9, 9, 4, '#e9e4d6').ell(17, 8, 9, 4, C.white).r(16, 11, 2, 9, C.grey4).r(13, 20, 8, 2, C.grey5);
    if (true) p.r(12, 5, 5, 3, C.terra2).r(19, 6, 4, 2, C.blue2);
    return fin(p, [9, 10, 16, 10]);
  };
  R.clockpost = function () { const p = new Pen(12, 44); p.r(5, 12, 2, 30, C.grey5).vl(5, 12, 30, C.grey3).r(3, 41, 6, 3, C.grey5).ell(6, 6, 6, 6, C.grey5).ell(6, 6, 4.5, 4.5, C.white).vl(6, 3, 4, C.ink).hl(6, 6, 3, C.ink); return fin(p, [3, 38, 6, 6], { tall: true }); };
  R.stage = function (o) { const w = o.w || 112, p = new Pen(w, 26); p.r(0, 0, w, 16, '#8a6a4a').hl(0, 0, w, '#b08a62'); for (let x = 0; x < w; x += 12) p.vl(x, 1, 15, '#7a5a3c'); p.r(0, 16, w, 8, '#5f452e').hl(0, 16, w, '#4a3524').r(w / 2 - 10, 16, 20, 4, '#8a6a4a').r(w / 2 - 12, 20, 24, 4, '#8a6a4a').hl(w / 2 - 12, 20, 24, '#b08a62'); return { c: G.outline(p.c), w, h: 26, solid: [0, 0, w, 14], flat: false }; };
  R.banner = function (o) { const w = o.w || 96, p = new Pen(w, 16); p.r(2, 0, 2, 16, C.grey4).r(w - 4, 0, 2, 16, C.grey4).r(0, 1, w, 11, o.c || '#3d5a8a').hl(0, 1, w, G.lt(o.c || '#3d5a8a', .3)).hl(0, 11, w, G.dk(o.c || '#3d5a8a', .3)); return { c: G.outline(p.c), w, h: 16, solid: null }; };
  R.album = function () { const p = new Pen(12, 9); p.r(0, 0, 12, 9, '#7a4a5a').hl(0, 0, 12, '#a06a7c').r(2, 2, 8, 5, C.cream).r(11, 1, 1, 7, C.white); return { c: G.outline(p.c), w: 12, h: 9, solid: null }; };
  R.gradcap = function () { const p = new Pen(10, 6); p.r(0, 1, 10, 2, C.ink).r(2, 3, 6, 3, C.ink).p(9, 3, C.gold2).p(9, 4, C.gold2); return { c: p.c, w: 10, h: 6, solid: null }; };

  const dan = o => Object.assign({ skin: 3, hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#e0a62e' }, bottom: '#3a5a7c' }, o);
  Object.assign(G.looks, {
    danielKid: mk('danielKid', dan({ size: 'child', shoes: '#f1ece0', bag: '#2c7d7a' })),
    danielTeen: mk('danielTeen', dan({ size: 'teen', shoes: '#f1ece0', bag: '#2c7d7a' })),
    ruth: mk('ruth', { skin: 3, hair: { c: '#2a1c1a', style: 'long' }, top: { t: 'robe', c: '#8a5a7a' }, vest: '#e9dcc0', shoes: '#4a3328' }),
    ruth50: mk('ruth50', { skin: 3, hair: { c: '#77706c', style: 'long' }, top: { t: 'robe', c: '#5a6f8a' }, vest: '#e9dcc0', shoes: '#4a3328' }),
    marcus50: mk('marcus50', { skin: 4, hair: { c: '#8f8a86', style: 'short' }, hat: { t: 'flat', c: '#5b6470' }, beard: '#a8a29c', top: { t: 'shirt', c: '#2f4a6e' }, bottom: '#4a4038', shoes: '#2e2422' }),
    hale: mk('hale', { skin: 1, hair: { c: '#6a4a2a', style: 'long' }, top: { t: 'robe', c: '#4f83b8' }, shoes: '#33282a' }),
    brandt: mk('brandt', { skin: 0, hair: { c: '#9a9590', style: 'short' }, top: { t: 'shirt', c: '#f1ead8' }, vest: '#6b5a4a', bottom: '#4a4450', shoes: '#33282a' }),
    eli: mk('eli', { skin: 2, size: 'child', hair: { c: '#3a2a20', style: 'short' }, top: { t: 'shirt', c: '#5aa84f' }, bottom: '#4a4450', shoes: '#f1ece0' }),
    eliDad: mk('eliDad', { skin: 2, hair: { c: '#3a2a20', style: 'short' }, beard: '#3a2a20', top: { t: 'shirt', c: '#7a6a9a' }, bottom: '#3c3a48', shoes: '#33282a' }),
    kid1: mk('kid1', { skin: 4, size: 'child', hair: { c: '#1f1719', style: 'curly' }, top: { t: 'shirt', c: '#d1493f' }, bottom: '#3d4a66', shoes: '#f1ece0' }),
    kid2: mk('kid2', { skin: 0, size: 'child', hair: { c: '#b98a4a', style: 'short' }, top: { t: 'shirt', c: '#64a3d2' }, bottom: '#5a4a40', shoes: '#33282a' }),
    kid3: mk('kid3', { skin: 1, size: 'child', hair: { c: '#3a2a20', style: 'long' }, top: { t: 'robe', c: '#dfa94f' }, shoes: '#f1ece0' }),
    dev: mk('dev', { skin: 4, size: 'teen', hair: { c: '#1f1719', style: 'short' }, top: { t: 'shirt', c: '#d1493f' }, bottom: '#3d4a66', shoes: '#f1ece0' }),
    teen1: mk('teen1', { skin: 1, size: 'teen', hair: { c: '#6a4a2a', style: 'short' }, top: { t: 'shirt', c: '#64a3d2' }, bottom: '#4a4450', shoes: '#33282a' }),
    teen2: mk('teen2', { skin: 2, size: 'teen', hair: { c: '#2a2024', style: 'curly' }, top: { t: 'shirt', c: '#7bb052' }, bottom: '#3c3a48', shoes: '#f1ece0' }),
    cam: mk('cam', { skin: 5, hair: { c: '#1f1719', style: 'short' }, top: { t: 'shirt', c: '#4f83b8' }, bottom: '#4a4038', shoes: '#f1ece0', bag: '#8a5a3a' }),
    jonah: mk('jonah', { skin: 1, hair: { c: '#8a5a2a', style: 'curly' }, top: { t: 'shirt', c: '#7bb052' }, bottom: '#3d4a66', shoes: '#33282a' }),
    pryce: mk('pryce', { skin: 2, hair: { c: '#55504e', style: 'short' }, top: { t: 'shirt', c: '#e9e4d6' }, vest: '#4a5a6a', bottom: '#3c3a48', shoes: '#33282a' }),
    stu1: mk('stu1', { skin: 0, hair: { c: '#b98a4a', style: 'short' }, top: { t: 'shirt', c: '#d1493f' }, bottom: '#3d4a66', shoes: '#33282a', bag: '#3d5a8a' }),
    stu2: mk('stu2', { skin: 4, hair: { c: '#1f1719', style: 'curly' }, top: { t: 'shirt', c: '#7a6a9a' }, bottom: '#4a4038', shoes: '#f1ece0' }),
    stu3: mk('stu3', { skin: 2, hair: { c: '#3a2a20', style: 'long' }, top: { t: 'robe', c: '#3f9a8a' }, shoes: '#33282a', bag: '#8a5a3a' }),
    dean: mk('dean', { skin: 1, hair: { c: '#c9c4bc', style: 'short' }, top: { t: 'robe', c: '#2a2a3a' }, shoes: '#2a2022' })
  });
})();

/* ---------- Stage 04: Madinah ---------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook;
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  R.splitpalm = function () { // one base, two trunks: the landmark where the grove path turns
    const p = new Pen(76, 88), crown = (cx, cy) => {
      for (const [a, len, droop] of [[-2.9, 24, .02], [-2.3, 26, .012], [-1.7, 22, .004], [-1.2, 22, .004], [-.7, 26, .012], [-.2, 24, .02], [.4, 18, .03], [2.8, 18, .03]]) for (let t = 0; t < len; t++) { const x = cx + Math.cos(a) * t, y = cy + Math.sin(a) * t * .62 + droop * t * t * 1.3; p.r(x - 1, y, 3, 2, t > len * .7 ? C.green2 : t > len * .35 ? C.green3 : C.green4); }
      p.ell(cx, cy + 2, 5, 3, C.green5); p.r(cx - 4, cy + 4, 3, 4, C.ochre3).r(cx + 2, cy + 4, 3, 5, C.ochre3);
    };
    for (let y = 86; y > 56; y--) p.r(35, y, 7, 1, C.wood3).p(35, y, C.wood2).p(41, y, C.wood4);
    for (let y = 56; y > 26; y--) { const t = (56 - y) / 30; p.r(Math.round(35 - t * 14), y, 5, 1, C.wood3).p(Math.round(35 - t * 14), y, C.wood2); p.r(Math.round(37 + t * 14), y, 5, 1, C.wood3).p(Math.round(41 + t * 14), y, C.wood4); if (y % 3 === 0) { p.hl(Math.round(35 - t * 14), y, 5, C.wood4); p.hl(Math.round(37 + t * 14), y, 5, C.wood4); } }
    crown(23, 24); crown(53, 24);
    return fin(p, [32, 80, 12, 7], { tall: true });
  };
  R.well = function () { const p = new Pen(26, 22); p.ell(13, 14, 12, 7, C.stone4).ell(13, 12, 12, 7, C.stone2).ell(13, 12, 8, 4, '#2a3a4a').ell(12, 11, 5, 2, '#3f6a8a'); for (let i = 0; i < 6; i++) p.vl(3 + i * 4, 12, 6, C.stone3); p.r(2, 2, 2, 11, C.wood4).r(22, 2, 2, 11, C.wood4).r(1, 1, 24, 2, C.wood3); return fin(p, [1, 9, 24, 12]); };
  R.datestall = function (o) {
    const p = new Pen(40, 24);
    p.r(0, 8, 40, 6, C.wood2).hl(0, 8, 40, C.wood1).hl(0, 13, 40, C.wood4).r(2, 14, 3, 10, C.wood4).r(35, 14, 3, 10, C.wood4);
    for (let i = 0; i < 4; i++) { p.r(2 + i * 9, 3, 8, 6, C.wood3).r(3 + i * 9, 2, 6, 3, ['#5a2f1e', '#7a3f22', '#3f2416', '#8a4a26'][i]).hl(3 + i * 9, 2, 6, '#a05a30'); }
    p.r(30, -1 + 1, 2, 8, C.grey4).r(27, 1, 8, 1, C.grey3).r(26, 5, 4, 2, C.gold3).r(32, 5, 4, 2, C.gold3);
    return fin(p, [0, 10, 40, 12]);
  };
  R.datebag = function () { const p = new Pen(8, 8); p.r(0, 2, 8, 6, '#c9a06a').hl(0, 2, 8, '#e0bd88').r(2, 0, 4, 3, '#5a2f1e').hl(0, 7, 8, '#a67f4c'); return { c: G.outline(p.c), w: 8, h: 8, solid: null }; };
  R.floorcloth = function (o) { // a meal spread on the floor: cloth, bread, bowls
    const p = new Pen(44, 26), c = o.c || '#e9dcc0';
    p.r(0, 0, 44, 26, c).r(1, 1, 42, 24, G.lt(c, .2)); for (let x = 2; x < 42; x += 6) p.r(x, 1, 3, 1, C.terra1).r(x, 24, 3, 1, C.terra1);
    p.ell(12, 9, 5, 3, '#e7bd7a').ell(11, 8, 4, 2, '#f1d49a').ell(30, 9, 5, 3, '#e7bd7a').ell(22, 16, 4, 3, C.terra2).ell(22, 15, 3, 2, '#d98a4e').ell(33, 18, 3, 2, C.white).ell(10, 18, 3, 2, C.white);
    if (o.dates) p.ell(22, 7, 3, 2, '#5a2f1e').p(21, 6, '#8a4a26');
    return { c: G.outline(p.c), w: 44, h: 26, solid: null, flat: true };
  };
  Object.assign(G.looks, {
    maryam: mk('maryam', { skin: 2, hair: { c: '#2a2024', style: 'none' }, hat: { t: 'scarf', c: '#7f9fb0' }, top: { t: 'robe', c: '#8a6f9a' }, shoes: '#4a3328' }),
    sami: mk('sami', { skin: 3, size: 'tot', hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#5aa84f' }, bottom: '#3a5a7c', shoes: '#f1ece0' }),
    salih: mk('salih', { skin: 3, hair: { c: '#e6e2da', style: 'short' }, hat: { t: 'turban', c: '#ffffff', c2: '#d9d2c2' }, beard: '#eeeae2', top: { t: 'robe', c: '#f1ead9' }, vest: '#6b5a4a', shoes: '#6a4a36' }),
    bakr: mk('bakr', { skin: 4, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#d8cdb4' }, beard: '#2a2024', top: { t: 'robe', c: '#c9b28a' }, shoes: '#5a4030' }),
    zayd: mk('zayd', { skin: 3, size: 'child', hair: { c: '#221a1c', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, top: { t: 'robe', c: '#9fb7c9' }, shoes: '#5a4030' }),
    hamid: mk('hamid', { skin: 2, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'turban', c: '#ffffff', c2: '#c8413b' }, beard: '#55504e', top: { t: 'robe', c: '#e9e4d6' }, shoes: '#5a4030' }),
    anas: mk('anas', { skin: 4, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#ffffff' }, beard: '#2a2024', top: { t: 'robe', c: '#b9c9a8' }, shoes: '#5a4030' }),
    mahdi: mk('mahdi', { skin: 1, hair: { c: '#3a2a26', style: 'short' }, hat: { t: 'kufi', c: '#3f6a8a' }, top: { t: 'robe', c: '#d9c9b0' }, shoes: '#5a4030' })
  });
})();

/* ---------------- Morocco, the old quarter (Stage 05) ---------------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook, SK = C.skin, INDIGO = '#3b4f8f';
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  /* a small child carried on his father's shoulders. Drawn like every other person: no face. */
  R.rider = function (o) {
    const L = G.looks[o.look || 'sami'], skin = SK[L.skin], hc = L.hair.c, top = L.top.c, bot = L.bottom || '#3a5a7c', shoe = L.shoes || '#f1ece0', d = o.dir || 'down';
    const p = new Pen(14, 25), fin2 = c => ({ c: G.outline(c), w: 14, h: 25, solid: null, dy: 10 });
    if (d === 'left' || d === 'right') {
      p.r(4, 2, 7, 7, skin).r(3, 0, 8, 3, hc).r(3, 1, 3, 6, hc);                  // head, hair to the back
      p.r(4, 9, 6, 7, top).vl(4, 10, 6, G.dk(top, .22)).r(8, 12, 3, 2, skin);       // back, and a hand on his father's head
      p.r(8, 14, 3, 8, bot).vl(10, 14, 8, G.dk(bot, .25)).r(8, 22, 4, 3, shoe);     // the near leg, down past the shoulder
      return fin2(d === 'left' ? p.flipX().c : p.c);
    }
    if (d === 'up') { p.r(3, 1, 8, 7, hc).r(4, 0, 6, 9, hc).r(3, 9, 8, 8, top).vl(10, 10, 7, G.dk(top, .22)).hl(3, 16, 8, G.dk(top, .22)); }
    else {
      p.r(3, 2, 8, 6, skin).r(4, 1, 6, 8, skin).r(3, 0, 8, 3, hc).r(2, 1, 10, 2, hc).vl(2, 3, 2, hc).vl(11, 3, 2, hc);
      p.r(3, 9, 8, 5, top).vl(10, 10, 4, G.dk(top, .22)).r(5, 13, 4, 2, skin);       // hands resting on his father's hair
      p.r(1, 11, 3, 11, bot).r(10, 11, 3, 11, bot).vl(3, 12, 10, G.dk(bot, .25)).vl(10, 12, 10, G.dk(bot, .25)).r(1, 22, 3, 3, shoe).r(10, 22, 3, 3, shoe);
    }
    return fin2(p.c);
  };
  R.fountain = function () { // an eight-sided tiled basin
    const p = new Pen(38, 28);
    p.ell(19, 17, 18, 10, C.stone4).ell(19, 15, 18, 10, C.stone1).ell(19, 15, 15, 8, C.water3).ell(18, 14, 11, 5, C.water2).ell(16, 13, 5, 2, C.water1);
    for (let i = 0; i < 9; i++) p.r(2 + i * 4, 18 + Math.round(Math.sin(i / 8 * Math.PI) * 5), 3, 3, i % 2 ? C.blue3 : C.gold2);
    p.r(17, 6, 4, 9, C.stone2).ell(19, 6, 5, 2, C.stone1).ell(19, 5, 3, 1, C.water1).vl(19, 1, 4, C.water1).p(17, 3, C.water1).p(21, 3, C.water1);
    return fin(p, [1, 10, 36, 16]);
  };
  R.gatepost = function () { const p = new Pen(10, 28); p.r(1, 6, 8, 22, '#f2e4c2').vl(1, 6, 22, '#fbf2d8').vl(8, 6, 22, '#d8c69c').r(0, 3, 10, 4, C.terra2).hl(0, 3, 10, C.terra1).r(3, 0, 4, 3, C.gold2).r(0, 25, 10, 3, '#b9a57c'); return fin(p, [0, 18, 10, 10]); };
  R.clothrail = function (o) { // a seller's rail of hanging cloth; the indigo length is at the near end
    const p = new Pen(38, 30), cols = [INDIGO, '#b9553a', '#e9dcc0', '#3f9a8a', '#dfa94f', '#7a5a8a'];
    p.r(1, 2, 2, 26, C.wood4).r(35, 2, 2, 26, C.wood4).r(0, 2, 38, 2, C.wood3).r(0, 27, 5, 3, C.wood5).r(33, 27, 5, 3, C.wood5);
    for (let i = 0; i < 6; i++) { const x = 4 + i * 5, h = 16 + (i % 3) * 2, c = cols[i]; p.r(x, 4, 5, h, c).vl(x, 4, h, G.lt(c, .22)).vl(x + 4, 4, h, G.dk(c, .25)).hl(x, 4 + h - 1, 5, G.dk(c, .3)).r(x + 1, 3, 3, 2, C.grey4); }
    if (o.sold) p.clr(4, 4, 5, 18).r(5, 3, 3, 2, C.grey4);
    return fin(p, [0, 22, 38, 8]);
  };
  R.clothspread = function () { // market day: folded lengths laid out on a low trestle
    const p = new Pen(36, 18), cols = ['#e9dcc0', '#b9553a', INDIGO, '#3f9a8a', '#dfa94f'];
    p.r(0, 6, 36, 6, C.wood2).hl(0, 6, 36, C.wood1).hl(0, 11, 36, C.wood4).r(2, 12, 3, 6, C.wood4).r(31, 12, 3, 6, C.wood4);
    for (let i = 0; i < 5; i++) { const c = cols[i]; p.r(2 + i * 7, 2, 6, 5, c).hl(2 + i * 7, 2, 6, G.lt(c, .3)).hl(2 + i * 7, 4, 6, G.dk(c, .2)); }
    return fin(p, [0, 8, 36, 10]);
  };
  R.producecart = function () {
    const p = new Pen(38, 26);
    p.r(2, 9, 32, 8, C.wood2).hl(2, 9, 32, C.wood1).hl(2, 16, 32, C.wood4).r(0, 12, 3, 2, C.wood4).r(34, 11, 4, 2, C.wood4);
    for (let i = 0; i < 7; i++) p.ell(6 + i * 4, 7 - (i % 2), 2.4, 2.4, i < 4 ? '#f08a2a' : C.green2);
    for (let i = 0; i < 6; i++) p.ell(8 + i * 4, 4, 2, 2, i < 3 ? '#f5a13c' : C.green3);
    p.ell(9, 21, 4.4, 4.4, C.wood5).ell(9, 21, 2, 2, C.wood2).ell(29, 21, 4.4, 4.4, C.wood5).ell(29, 21, 2, 2, C.wood2);
    return fin(p, [1, 14, 36, 11]);
  };
  R.lentiltin = function (o) { const p = new Pen(10, 12); p.r(1, 2, 8, 10, '#8fa7b8').vl(1, 2, 10, '#b8cbd8').vl(8, 2, 10, '#6c8597').r(0, 0, 10, 3, '#6c8597').hl(0, 0, 10, '#b8cbd8').r(3, 5, 4, 4, o.full ? '#c96f3a' : '#dfe6ea'); return { c: G.outline(p.c), w: 10, h: 12, solid: null }; };
  R.breadbasket = function () { const p = new Pen(12, 9); p.ell(6, 6, 6, 3, C.wood3).ell(6, 5, 5, 2, C.wood2).ell(4, 3, 3, 2, '#e7bd7a').ell(8, 3, 3, 2, '#f1d49a'); return { c: G.outline(p.c), w: 12, h: 9, solid: null }; };
  R.shirt = function () { const p = new Pen(10, 8); p.r(0, 1, 10, 7, INDIGO).hl(0, 1, 10, G.lt(INDIGO, .3)).hl(0, 4, 10, G.dk(INDIGO, .25)).r(4, 0, 2, 2, G.lt(INDIGO, .2)); return { c: G.outline(p.c), w: 10, h: 8, solid: null }; };
  R.cushions = function (o) { const p = new Pen(68, 10), cs = ['#bb563b', '#3f9a8a', '#dfa94f', '#7a5a8a']; for (let i = 0; i < (o.n || 4); i++) p.ell(7 + i * 13, 5, 6, 4, cs[i % 4]).ell(6 + i * 13, 4, 4, 2, G.lt(cs[i % 4], .3)); return { c: G.outline(p.c), w: 68, h: 10, solid: null, flat: true }; };
  R.slateboard = function () { // the circle's low board: three letters' worth of blank lines, no text
    const p = new Pen(30, 22); p.r(0, 0, 30, 18, C.wood4).r(2, 2, 26, 14, '#2f4a3f'); for (const y of [5, 9, 13]) p.hl(4, y, 22, '#4e6a5c'); p.r(3, 18, 2, 4, C.wood5).r(25, 18, 2, 4, C.wood5); return fin(p, [0, 14, 30, 8]);
  };
  const dan = { skin: 3, hair: { c: '#241a1c', style: 'curly' }, beard: '#241a1c', top: { t: 'robe', c: '#dba23a' }, shoes: '#8a5a34' };
  Object.assign(G.looks, {
    daniel31i: mk('daniel31i', Object.assign({}, dan, { vest: INDIGO })),
    danieli: mk('danieli', Object.assign({}, G.looks.daniel, { id: 'danieli', vest: INDIGO })),
    sami6: mk('sami6', { skin: 3, size: 'child', hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#5aa84f' }, bottom: '#3a5a7c', shoes: '#f1ece0' }),
    rachid: mk('rachid', { skin: 2, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, beard: '#2a2024', top: { t: 'robe', c: '#6f8f7a' }, vest: '#4a5a52', shoes: '#5a4030' }),
    brahim: mk('brahim', { skin: 3, hair: { c: '#8f8a86', style: 'short' }, hat: { t: 'turban', c: '#e9c860', c2: '#c9a640' }, beard: '#b9b4ac', top: { t: 'robe', c: '#5a6fa8' }, apron: '#e9dcc0', shoes: '#6a4a36' }),
    hakim: mk('hakim', { skin: 2, size: 'teen', hair: { c: '#221a1c', style: 'short' }, top: { t: 'shirt', c: '#d98a4e' }, bottom: '#4a4450', shoes: '#f1ece0' }),
    ckid1: mk('ckid1', { skin: 2, size: 'child', hair: { c: '#221a1c', style: 'short' }, top: { t: 'shirt', c: '#c8413b' }, bottom: '#3d4a66', shoes: '#f1ece0' }),
    ckid2: mk('ckid2', { skin: 4, size: 'child', hair: { c: '#1f1719', style: 'curly' }, hat: { t: 'kufi', c: '#f4efe2' }, top: { t: 'shirt', c: '#3f9a8a' }, bottom: '#4b3a34', shoes: '#5a4030' }),
    ckid3: mk('ckid3', { skin: 1, size: 'child', hair: { c: '#3a2a26', style: 'long' }, top: { t: 'robe', c: '#dfa94f' }, shoes: '#5a4030' }),
    pdad: mk('pdad', { skin: 2, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#d8cdb4' }, top: { t: 'robe', c: '#9fb7c9' }, shoes: '#5a4030' }),
    ptot: mk('ptot', { skin: 2, size: 'tot', hair: { c: '#2a2024', style: 'short' }, top: { t: 'shirt', c: '#e0a62e' }, bottom: '#4a4450', shoes: '#f1ece0' }),
    mkt1: mk('mkt1', { skin: 1, hair: { c: '#55504e', style: 'short' }, hat: { t: 'turban', c: '#f2ecdc' }, beard: '#77706c', top: { t: 'robe', c: '#b9a27a' }, shoes: '#5a4030' }),
    mkt2: mk('mkt2', { skin: 4, hair: { c: '#1f1719', style: 'short' }, hat: { t: 'kufi', c: '#3f6a8a' }, top: { t: 'robe', c: '#e9e4d6' }, shoes: '#33282a', bag: '#8a5a3a' })
  });
})();

/* ---------------- the first Ramadan, Bellwether (Stage 06) ---------------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters;
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  const glass = (p, x, y, full) => { p.r(x, y, 4, 6, '#dbeef5').vl(x, y, 6, '#ffffff').r(x + 1, y + (full ? 1 : 4), 2, full ? 5 : 2, C.water2); };
  const dates = (p, x, y) => { p.ell(x + 3, y + 2, 4, 2, C.white).ell(x + 2, y + 1, 1, 1, '#5a2f1e').ell(x + 4, y + 2, 1, 1, '#7a3f22').ell(x + 3, y + 1, 1, 1, '#3f2416'); };
  R.mealtable = function (o) { // a small kitchen table; what is on it follows the day
    const p = new Pen(36, 24), k = o.set || 'empty';
    p.r(0, 8, 36, 6, C.wood2).hl(0, 8, 36, C.wood1).hl(0, 13, 36, C.wood4).r(2, 14, 3, 10, C.wood4).r(31, 14, 3, 10, C.wood4).r(5, 14, 26, 2, C.wood3);
    if (k === 'suhoor') { glass(p, 6, 2, true); p.ell(18, 6, 6, 3, '#e7bd7a').ell(17, 5, 4, 2, '#f1d49a'); if (o.dates) dates(p, 26, 4); }
    else if (k === 'after') { glass(p, 6, 2, false); p.ell(18, 6, 5, 2, C.white).ell(18, 6, 3, 1, C.grey1); }
    else if (k === 'iftar') { glass(p, 6, 2, true); dates(p, 15, 4); }
    else if (k === 'bowl') { glass(p, 6, 2, false); dates(p, 13, 4); p.ell(27, 6, 5, 3, C.terra2).ell(27, 4, 5, 2, '#e9dcc0').r(26, 1, 2, 2, C.terra3); }
    return fin(p, [0, 10, 36, 12]);
  };
  R.coveredbowl = function () { const p = new Pen(11, 9); p.ell(5, 6, 5, 3, C.terra2).ell(5, 3, 5, 2, '#e9dcc0').r(4, 0, 2, 2, C.terra3); return { c: G.outline(p.c), w: 11, h: 9, solid: null }; };
  R.plate = function () { const p = new Pen(11, 6); p.ell(5, 3, 5, 2, C.white).ell(4, 2, 1, 1, '#5a2f1e').ell(6, 3, 1, 1, '#7a3f22').ell(5, 2, 1, 1, '#3f2416').hl(1, 5, 9, C.grey2); return { c: G.outline(p.c), w: 11, h: 6, solid: null }; };
  R.eidtable = function (o) { // a long folding table with a cloth, laid for breakfast
    const p = new Pen(84, 24);
    p.r(0, 7, 84, 9, '#f3ead6').hl(0, 7, 84, '#ffffff').hl(0, 15, 84, '#cdbfa0'); for (let x = 2; x < 84; x += 8) p.r(x, 14, 4, 2, C.teal2);
    p.r(3, 16, 3, 8, C.grey5).r(40, 16, 3, 8, C.grey5).r(78, 16, 3, 8, C.grey5);
    for (let i = 0; i < 6; i++) { const x = 5 + i * 13; p.ell(x + 4, 10, 4, 2, C.white); if (i % 2) p.ell(x + 4, 9, 2, 1, '#e7bd7a'); else { p.ell(x + 3, 9, 1, 1, '#5a2f1e').ell(x + 5, 10, 1, 1, '#7a3f22'); } }
    p.r(38, 1, 7, 7, '#b8cbd8').r(36, 3, 2, 3, '#8fa7b8').r(45, 4, 3, 2, '#8fa7b8').hl(38, 1, 7, '#dfe9ee').r(40, 0, 3, 1, '#6c8597');   // teapot
    p.r(60, 3, 9, 5, C.wood2).ell(64, 3, 4, 2, '#f08a2a').ell(62, 2, 2, 1, '#f5a13c');                                                   // fruit
    return fin(p, [0, 9, 84, 13]);
  };
})();

/* ---------------- Hajj (Stage 07): schematic, compressed, original geometry. Not a travel map. ---------------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook, IH = '#f0e9d4';
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  R.kaaba = function () { // roof seen from above, one wall below it; a band, a door, and a silver frame at the Black Stone corner
    const p = new Pen(50, 60), k = '#17131a', k2 = '#241e2a', g = C.gold2;
    p.r(0, 0, 50, 16, k2).hl(0, 0, 50, '#3a3242').vl(0, 0, 16, '#3a3242').hl(0, 15, 50, '#0f0c12');
    p.r(0, 16, 50, 44, k).vl(0, 16, 44, k2).r(48, 16, 2, 44, '#0f0c12');
    p.r(0, 26, 50, 5, g).hl(0, 26, 50, C.gold1).hl(0, 30, 50, C.gold4); for (let x = 2; x < 50; x += 5) p.r(x, 27, 3, 3, C.gold4);
    p.r(31, 38, 10, 22, g).r(32, 39, 8, 21, C.gold3).vl(36, 39, 21, C.gold4).hl(31, 38, 10, C.gold1);
    p.r(46, 50, 4, 6, '#d9dde2').r(47, 51, 2, 4, '#3a3242');
    p.r(0, 58, 50, 2, '#6f6a72');
    return fin(p, [0, 22, 50, 38], { tall: true });
  };
  R.haramMinaret = function () { // a short, plain minaret for the gateway; kept low so it never stands over the courtyard
    const p = new Pen(16, 84), a = '#f2e4c2', l = '#fbf2d8', d = '#cdbb98';
    p.r(3, 34, 10, 50, a).vl(3, 34, 50, l).r(11, 34, 2, 50, d); for (let y = 42; y < 84; y += 9) p.hl(3, y, 10, d);
    p.r(1, 28, 14, 6, l).hl(1, 33, 14, d); for (let x = 1; x < 15; x += 3) p.vl(x, 24, 4, C.wood4); p.hl(1, 24, 14, C.wood3);
    p.r(5, 12, 6, 13, a).vl(5, 12, 13, l).r(7, 16, 2, 5, '#3a2c36'); p.ell(8, 10, 4, 4, d).ell(7.5, 9, 3, 3, l); p.r(7, 0, 2, 6, C.gold3).p(7, 0, C.gold1);
    return fin(p, [2, 74, 12, 10], { tall: true });
  };
  R.hijr = function () { // the low curved wall on the north side
    const p = new Pen(38, 16), w = '#f3ead6', d = '#cdbfa0';
    for (let x = 0; x < 38; x++) { const t = (x - 18.5) / 18.5, y = Math.round(13 - Math.sqrt(Math.max(0, 1 - t * t)) * 12); p.r(x, y, 1, 3, w).p(x, y + 3, d); }
    p.r(0, 11, 3, 5, w).r(35, 11, 3, 5, w);
    return fin(p, [0, 0, 38, 16]);
  };
  R.safa = function () { const p = new Pen(46, 24), a = '#b98a5a', b = '#96683e'; p.ell(23, 16, 22, 8, b).ell(22, 13, 19, 8, a).ell(14, 10, 8, 4, '#d0a676').ell(30, 12, 9, 4, '#a87a4c'); for (let x = 2; x < 46; x += 6) p.r(x, 20, 2, 4, C.grey3); p.r(1, 19, 44, 1, C.grey2); return fin(p, [1, 8, 44, 14]); };
  R.marwah = function () { const p = new Pen(56, 24), a = '#8f8378', b = '#6f6259'; p.ell(28, 15, 27, 9, b).ell(27, 12, 24, 8, a).ell(15, 10, 9, 4, '#a89c90').ell(38, 11, 11, 4, '#7d7167'); for (let x = 2; x < 56; x += 6) p.r(x, 20, 2, 4, C.grey3); p.r(1, 19, 54, 1, C.grey2); return fin(p, [1, 8, 54, 14]); };
  R.greenlamp = function () { const p = new Pen(6, 20); p.r(2, 6, 2, 14, C.grey4).r(0, 0, 6, 7, '#3fbf6a').hl(0, 0, 6, '#9af0b6').r(1, 2, 4, 3, '#d8ffe4'); return fin(p, null, { light: { x: 3, y: 3, r: 22, col: 'rgba(120,255,170,.9)' } }); };
  R.tent = function (o) { // a white conical tent of the Mina camp
    const p = new Pen(40, 40), w = '#f6f1e4', d = '#d9d0bc';
    for (let y = 0; y < 22; y++) { const hw = 3 + y * .8; p.r(20 - hw, y, hw * 2, 1, y % 5 === 4 ? d : w); }
    p.r(2, 22, 36, 16, w).vl(2, 22, 16, '#ffffff').r(36, 22, 2, 16, d).hl(2, 37, 36, d);
    p.r(16, 26, 8, 12, o.open ? '#5a4a52' : d).vl(20, 26, 12, o.open ? '#3a2c36' : '#bfb49c'); p.r(19, 0, 2, 2, C.gold3);
    return fin(p, [2, 26, 36, 13], { tall: true });
  };
  R.canopy = function () { const p = new Pen(52, 34), c = '#e9dfc9'; p.r(2, 8, 2, 26, C.wood4).r(48, 8, 2, 26, C.wood4).r(0, 0, 52, 10, c).hl(0, 0, 52, '#ffffff').hl(0, 9, 52, '#bfb49c'); for (let x = 0; x < 52; x += 8) p.r(x, 10, 4, 2, '#bfb49c'); return fin(p, null); };
  R.sleepmat = function (o) { const p = new Pen(22, 10), c = o.c || '#8fa7b8'; p.r(0, 0, 22, 10, c).r(1, 1, 20, 8, G.lt(c, .2)).r(0, 0, 5, 10, G.dk(c, .2)); return { c: G.outline(p.c), w: 22, h: 10, solid: null, flat: true }; };
  R.lantern = function () { const p = new Pen(7, 11); p.r(1, 2, 5, 7, C.gold1).r(2, 3, 3, 5, '#fff6dc').r(0, 9, 7, 2, C.grey5).r(2, 0, 3, 2, C.grey5); return fin(p, null, { light: { x: 3, y: 5, r: 40, col: 'rgba(255,214,140,.95)' } }); };
  R.bagrow = function () { const p = new Pen(30, 14), cs = ['#5a6f8a', '#8a5a3a', '#4e8d45']; for (let i = 0; i < 3; i++) p.r(i * 10, 4 + (i % 2), 9, 10 - (i % 2), cs[i]).hl(i * 10, 4 + (i % 2), 9, G.lt(cs[i], .25)).r(i * 10 + 3, 2 + (i % 2), 3, 2, C.grey5); return fin(p, [0, 6, 30, 8]); };
  R.jamrah = function () { // a tall stone wall rising from a low basin. No stones, no throwing, no score.
    const p = new Pen(30, 54), s = '#b9b3aa', d = '#8f8880', l = '#d6d0c6';
    p.r(8, 0, 14, 44, s).vl(8, 0, 44, l).r(20, 0, 2, 44, d); for (let y = 6; y < 44; y += 8) p.hl(9, y, 12, d);
    p.ell(15, 46, 14, 7, d).ell(15, 44, 14, 6, l).ell(15, 44, 11, 4, '#6f6a66');
    return fin(p, [1, 38, 28, 15], { tall: true });
  };
  R.rail = function (o) { const w = o.w || 48, p = new Pen(w, 10); p.r(0, 2, w, 2, C.grey2).r(0, 7, w, 2, C.grey3); for (let x = 0; x < w; x += 8) p.r(x, 0, 2, 10, C.grey4); return fin(p, [0, 4, w, 6]); };
  const parcel = (p, x, y) => { p.r(x, y, 9, 6, '#c9a06a').hl(x, y, 9, '#e0bd88').vl(x + 4, y, 6, '#8a5a3a').hl(x, y + 3, 9, '#8a5a3a'); };
  R.parcel = function () { const p = new Pen(9, 6); parcel(p, 0, 0); return { c: G.outline(p.c), w: 9, h: 6, solid: null }; };
  R.parceltable = function (o) { const p = new Pen(64, 24), n = o.n == null ? 6 : o.n; p.r(0, 8, 64, 6, '#d9d2c2').hl(0, 8, 64, C.white).hl(0, 13, 64, '#a8a092').r(3, 14, 3, 10, C.grey5).r(58, 14, 3, 10, C.grey5); for (let i = 0; i < n; i++) parcel(p, 3 + (i % 6) * 10, i < 6 ? 3 : -2); return fin(p, [0, 10, 64, 12]); };
  R.barberchair = function () { const p = new Pen(18, 26); p.r(3, 0, 12, 12, '#7a3f3f').hl(3, 0, 12, '#a85a5a').r(2, 12, 14, 5, '#8a4a4a').hl(2, 12, 14, '#b56a6a').r(0, 9, 3, 6, C.grey3).r(15, 9, 3, 6, C.grey3).r(8, 17, 2, 6, C.grey4).r(4, 23, 10, 3, C.grey5); return fin(p, [2, 14, 14, 11]); };
  R.clothtable = function (o) { const p = new Pen(30, 18); p.r(0, 6, 30, 6, C.wood2).hl(0, 6, 30, C.wood1).hl(0, 11, 30, C.wood4).r(2, 12, 3, 6, C.wood4).r(25, 12, 3, 6, C.wood4); if (o.cloth !== false) { p.r(7, 1, 16, 6, IH).hl(7, 1, 16, '#ffffff').hl(7, 4, 16, '#cdbfa0').hl(7, 6, 16, '#cdbfa0'); } return fin(p, [0, 8, 30, 10]); };
  R.travelbag = function () { const p = new Pen(14, 14); p.r(0, 4, 14, 10, '#5a6f8a').hl(0, 4, 14, '#8fa3bd').r(4, 1, 6, 4, C.grey5).r(5, 2, 4, 2, '#5a6f8a').r(2, 8, 10, 1, '#3d4a66').r(6, 7, 2, 3, C.gold2); return fin(p, [0, 8, 14, 6]); };
  const grey = '#b9b4ac';
  const d57 = { skin: 3, hair: { c: grey, style: 'curly' }, beard: grey, top: { t: 'robe', c: '#c9a24a' }, shoes: '#8a5a34' };
  const ih = (id, skin, hair, beard) => mk(id, { skin, hair: { c: hair, style: hair === 'bald' ? 'bald' : 'short' }, beard, top: { t: 'robe', c: IH }, shoes: '#b9a27a' });
  Object.assign(G.looks, {
    daniel57: mk('daniel57', d57), daniel57i: mk('daniel57i', Object.assign({}, d57, { vest: '#3b4f8f' })),
    danielIhram: mk('danielIhram', Object.assign({}, d57, { top: { t: 'robe', c: IH }, shoes: '#b9a27a' })),
    maryam57: mk('maryam57', { skin: 2, hair: { c: '#2a2024', style: 'none' }, hat: { t: 'scarf', c: '#b8a9c9' }, top: { t: 'robe', c: '#6f7f9a' }, shoes: '#4a3328' }),
    sami31: mk('sami31', { skin: 3, hair: { c: '#241a1c', style: 'curly' }, beard: '#241a1c', top: { t: 'shirt', c: '#5aa84f' }, bottom: '#3a5a7c', shoes: '#4a3328' }),
    yasinI: ih('yasinI', 2, '#e6e2da', '#eeeae2'), hakimI: ih('hakimI', 2, '#221a1c', '#221a1c'), guideI: ih('guideI', 4, '#55504e', '#77706c'),
    pil1: ih('pil1', 1, '#2a2024', null), pil2: ih('pil2', 4, 'bald', '#2a2024'), pil3: ih('pil3', 3, '#8f8a86', '#b9b4ac'), pil4: ih('pil4', 5, '#1f1719', '#1f1719'), pil5: ih('pil5', 2, '#3a2a26', null),
    yasin60: mk('yasin60', { skin: 2, hair: { c: '#e6e2da', style: 'short' }, hat: { t: 'kufi', c: '#d8cdb4' }, beard: '#eeeae2', top: { t: 'robe', c: '#9fb7c9' }, shoes: '#5a4030' }),
    hakim45: mk('hakim45', { skin: 2, hair: { c: '#221a1c', style: 'short' }, beard: '#221a1c', top: { t: 'robe', c: '#d98a4e' }, shoes: '#5a4030' }),
    guide: mk('guide', { skin: 4, hair: { c: '#55504e', style: 'short' }, hat: { t: 'kufi', c: '#ffffff' }, beard: '#77706c', top: { t: 'robe', c: '#e9e4d6' }, vest: '#4a5a52', shoes: '#5a4030' }),
    barber: mk('barber', { skin: 3, hair: { c: '#2a2024', style: 'short' }, top: { t: 'shirt', c: '#f1ead8' }, apron: '#3d72aa', bottom: '#4a4450', shoes: '#33282a' }),
    hadyman: mk('hadyman', { skin: 4, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'baker', c: '#fbf7ee' }, top: { t: 'shirt', c: '#fbf7ee' }, apron: '#e9dfc9', bottom: '#6a6470', shoes: '#33282a' })
  });
})();

/* ---------------- the middle and later years, Morocco (Stage 08) ---------------- */
(function () {
  const C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook, IND = '#3b4f8f';
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? [0, p.h - 6, p.w, 6] : solid }, extra || {});
  const parcel = (p, x, y) => { p.r(x, y, 7, 6, '#c9a06a').hl(x, y, 7, '#e0bd88').vl(x + 3, y, 6, '#8a5a3a').hl(x, y + 3, 7, '#8a5a3a'); };
  R.pantryshelf = function (o) { // open shelves; n parcels on them, some set aside in a paper bag
    const p = new Pen(32, 38), n = o.n == null ? 3 : o.n;
    p.r(0, 0, 32, 38, C.wood4).r(2, 2, 28, 33, C.wood5).hl(0, 0, 32, C.wood2); for (const y of [12, 23, 34]) p.r(1, y, 30, 2, C.wood3).hl(1, y, 30, C.wood2);
    for (let i = 0; i < n; i++) parcel(p, 3 + (i % 3) * 9, i < 3 ? 6 : 17);
    if (o.bag) { p.r(20, 25, 9, 9, '#d9c59a').hl(20, 25, 9, '#ead9b4').r(22, 23, 5, 3, '#bfa97a'); p.r(23, 29, 3, 2, C.terra2); }
    p.r(4, 27, 8, 6, '#8fa7b8').r(13, 28, 5, 5, '#b9553a');
    return fin(p, [0, 26, 32, 12], { tall: true });
  };
  R.delivbox = function (o) { const p = new Pen(22, 16); p.r(0, 4, 22, 12, '#b98a5a').hl(0, 4, 22, '#d0a676').vl(0, 4, 12, '#d0a676').r(20, 4, 2, 12, '#8a5a3a'); if (o.open) { p.r(0, 0, 9, 5, '#a87a4c').r(13, 0, 9, 5, '#a87a4c').r(2, 5, 18, 3, '#3a2c36'); if (o.n) { parcel(p, 3, 4); if (o.n > 1) parcel(p, 12, 4); } } else { p.vl(11, 4, 12, '#8a5a3a').r(8, 6, 6, 3, '#e9dcc0'); } return fin(p, [0, 6, 22, 10]); };
  R.stocksheet = function (o) { const p = new Pen(30, 18); p.r(0, 6, 30, 6, C.wood2).hl(0, 6, 30, C.wood1).hl(0, 11, 30, C.wood4).r(2, 12, 3, 6, C.wood4).r(25, 12, 3, 6, C.wood4); p.r(8, 1, 12, 7, C.white).hl(9, 3, 9, C.grey3).hl(9, 5, 7, C.grey3); if (o.marked) p.hl(9, 3, 9, C.teal3).r(17, 5, 2, 2, C.red1); p.r(22, 3, 2, 5, C.blue3); return fin(p, [0, 8, 30, 10]); };
  R.paperbag = function () { const p = new Pen(9, 11); p.r(0, 2, 9, 9, '#d9c59a').hl(0, 2, 9, '#ead9b4').r(2, 0, 5, 3, '#bfa97a').r(3, 6, 3, 2, C.terra2); return { c: G.outline(p.c), w: 9, h: 11, solid: null }; };
  R.keyhook = function (o) { const p = new Pen(12, 10); p.r(0, 0, 12, 3, C.wood3).hl(0, 0, 12, C.wood1); p.r(2, 3, 1, 2, C.grey4).r(9, 3, 1, 2, C.grey4); if (o.key !== false) p.r(8, 5, 3, 3, C.gold2).r(9, 8, 1, 2, C.gold3); return { c: G.outline(p.c), w: 12, h: 10, solid: null }; };
  R.gametable = function (o) { // a low table with a board game; pieces follow the scene
    const p = new Pen(30, 20); p.r(0, 8, 30, 5, C.wood2).hl(0, 8, 30, C.wood1).hl(0, 12, 30, C.wood4).r(2, 13, 3, 7, C.wood4).r(25, 13, 3, 7, C.wood4);
    p.r(6, 3, 18, 7, '#e9dcc0').hl(6, 3, 18, C.white); for (let i = 0; i < 6; i++) p.r(7 + i * 3, 4 + (i % 2) * 3, 2, 2, i % 2 ? C.terra2 : C.teal3);
    if (o.piece) p.r(20, 1, 3, 3, C.gold2); if (o.tea) { p.r(1, 4, 4, 5, '#dbeef5').r(2, 5, 2, 3, '#b9553a'); }
    return fin(p, [0, 10, 30, 10]);
  };
  R.scorecard = function (o) { const p = new Pen(12, 9); p.r(0, 0, 12, 9, C.white).hl(1, 2, 10, C.grey3).hl(1, 4, 10, C.grey3).hl(1, 6, 7, C.grey3); if (o.torn) { p.clr(5, 0, 2, 9).p(5, 2, C.white).p(6, 5, C.white); } else if (o.taped) p.r(5, 0, 2, 9, '#f5e7a8'); return { c: G.outline(p.c), w: 12, h: 9, solid: null }; };
  R.teaglass = function () { const p = new Pen(5, 7); p.r(0, 0, 5, 7, '#dbeef5').r(1, 2, 3, 4, '#b9553a').hl(0, 0, 5, C.white); return { c: G.outline(p.c), w: 5, h: 7, solid: null }; };
  R.bunting = function (o) { const w = o.w || 96, p = new Pen(w, 12), cs = [C.teal2, C.gold2, C.terra1, C.blue2, '#e85fa0']; for (let x = 0; x < w; x++) p.p(x, 1 + Math.round(Math.sin(x / w * Math.PI) * 3), C.grey5); for (let k = 0, x = 3; x < w - 6; x += 9, k++) { const y = 2 + Math.round(Math.sin(x / w * Math.PI) * 3); p.r(x, y, 6, 2, cs[k % 5]).r(x + 1, y + 2, 4, 2, cs[k % 5]).r(x + 2, y + 4, 2, 2, cs[k % 5]); } return { c: p.c, w, h: 12, solid: null }; };
  const grey = '#b9b4ac', white = '#f1ece6';
  const robe = (id, skin, hair, beard, c, extra) => mk(id, Object.assign({ skin, hair: { c: hair, style: 'short' }, beard, top: { t: 'robe', c }, shoes: '#5a4030' }, extra || {}));
  const kid = (id, skin, size, c, extra) => mk(id, Object.assign({ skin, size, hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c }, bottom: '#3a5a7c', shoes: '#f1ece0' }, extra || {}));
  const d85 = { skin: 3, hair: { c: white, style: 'curly' }, beard: white, top: { t: 'robe', c: '#bfa05a' }, shoes: '#8a5a34', cane: true };
  Object.assign(G.looks, {
    daniel85: mk('daniel85', d85), daniel85i: mk('daniel85i', Object.assign({}, d85, { vest: IND })),
    sami16: kid('sami16', 3, 'teen', '#5aa84f'), ilyas3: kid('ilyas3', 3, 'tot', '#d98a4e'),
    ilyas12: kid('ilyas12', 3, 'teen', '#d98a4e'), zaki9: kid('zaki9', 2, 'child', '#64a3d2'),
    ilyas18: kid('ilyas18', 3, 'adult', '#d98a4e'), zaki15: kid('zaki15', 2, 'teen', '#64a3d2'),
    zaki20: mk('zaki20', { skin: 2, hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#64a3d2' }, bottom: '#4a4450', shoes: '#33282a', bag: '#8a5a3a' }),
    ilyas33: mk('ilyas33', { skin: 3, hair: { c: '#241a1c', style: 'curly' }, beard: '#241a1c', top: { t: 'shirt', c: '#d98a4e' }, vest: '#4a4038', bottom: '#4a4450', shoes: '#33282a' }),
    sami57: mk('sami57', { skin: 3, hair: { c: grey, style: 'curly' }, beard: grey, top: { t: 'robe', c: '#5f8f5a' }, shoes: '#4a3328' }),
    sami74: mk('sami74', { skin: 3, hair: { c: white, style: 'curly' }, beard: white, top: { t: 'robe', c: '#5f8f5a' }, shoes: '#4a3328' }),
    ilyas61: mk('ilyas61', { skin: 3, hair: { c: grey, style: 'curly' }, beard: grey, top: { t: 'robe', c: '#c98a5a' }, shoes: '#4a3328' }),
    zaki58: mk('zaki58', { skin: 2, hair: { c: grey, style: 'curly' }, beard: grey, top: { t: 'robe', c: '#6f9fc0' }, shoes: '#4a3328' }),
    zaki41: mk('zaki41', { skin: 2, hair: { c: '#241a1c', style: 'curly' }, beard: '#241a1c', top: { t: 'robe', c: '#6f9fc0' }, shoes: '#4a3328' }),
    bashir7: kid('bashir7', 2, 'child', '#dfa94f'), bashir15: kid('bashir15', 2, 'teen', '#dfa94f'), bashir24: mk('bashir24', { skin: 2, hair: { c: '#241a1c', style: 'curly' }, top: { t: 'robe', c: '#dfa94f' }, shoes: '#4a3328' }),
    newkid: kid('newkid', 4, 'child', '#3f9a8a'), gkid1: kid('gkid1', 3, 'child', '#c8413b'), gkid2: kid('gkid2', 2, 'child', '#7a5a8a'), gkid3: kid('gkid3', 1, 'tot', '#5aa84f'), little: kid('little', 3, 'tot', '#e0a62e'),
    jalal: robe('jalal', 4, '#2a2024', '#2a2024', '#8f9aa8', { hat: { t: 'kufi', c: '#d8cdb4' } }), jalalson: kid('jalalson', 4, 'child', '#b9553a'),
    anas: robe('anas', 1, '#2a2024', '#2a2024', '#e9e4d6', { hat: { t: 'kufi', c: '#ffffff' }, vest: '#5a4a6a' }),
    circ1: robe('circ1', 3, '#55504e', '#77706c', '#b9a27a', { hat: { t: 'kufi', c: '#f4efe2' } }), circ2: robe('circ2', 2, '#2a2024', null, '#9fb7a9'),
    rachidOld: robe('rachidOld', 2, grey, grey, '#6f8f7a', { hat: { t: 'kufi', c: '#f4efe2' }, vest: '#4a5a52' })
  });
})();

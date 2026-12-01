'use strict';
/* Buildings (street facades with visible flat roofs), garden walls, minaret, and interior rooms. */
(function () {
  const C = G.C, Pen = G.Pen, T = 16;
  const WALLS = {
    lime: { base: '#e9dcbc', light: '#f6ecd2', dark: '#cdbd98', dark2: '#b3a17c', roof: '#d3c4a2', blocks: true },
    ochre: { base: '#e8bb62', light: '#f5d488', dark: '#c99644', dark2: '#a97a35', roof: '#d6c29a' },
    rose: { base: '#e5ad8e', light: '#f3c9ae', dark: '#c98a6c', dark2: '#a76d55', roof: '#d8c4a4' },
    cream: { base: '#f2e4c2', light: '#fbf2d8', dark: '#d8c69c', dark2: '#b9a57c', roof: '#d9cbaa' },
    teal: { base: '#8cc4b6', light: '#b0dccd', dark: '#68a498', dark2: '#4d857c', roof: '#d3c4a2' },
    brick: { base: '#b9634b', light: '#cf7e63', dark: '#96483a', dark2: '#733630', roof: '#8a8580', brick: true },
    white: { base: '#f6f1e4', light: '#ffffff', dark: '#dcd4c0', dark2: '#beb49e', roof: '#d9d0bc' }
  };
  G.WALLS = WALLS;

  function wallTexture(p, x, y, w, h, pal, rand) {
    p.r(x, y, w, h, pal.base);
    if (pal.blocks) {
      for (let j = 0, yy = y; yy < y + h; yy += 8, j++) {
        p.hl(x, yy + 7, w, pal.dark);
        for (let xx = x - (j % 2 ? 8 : 0); xx < x + w; xx += 16) {
          if (xx >= x) p.vl(xx, yy, Math.min(8, y + h - yy), pal.dark);
          if (rand() < .3) p.r(Math.max(x, xx + 1), yy, Math.min(15, x + w - Math.max(x, xx + 1)), 7, rand() < .5 ? pal.light : '#e1d2ae');
        }
      }
    } else if (pal.brick) {
      for (let j = 0, yy = y; yy < y + h; yy += 4, j++) {
        p.hl(x, yy + 3, w, pal.dark2);
        for (let xx = x - (j % 2 ? 4 : 0); xx < x + w; xx += 8) { if (xx >= x) p.vl(xx, yy, 3, pal.dark2); if (rand() < .22) p.r(Math.max(x, xx + 1), yy, Math.min(7, x + w - Math.max(x, xx + 1)), 3, rand() < .5 ? pal.light : pal.dark); }
      }
    } else {
      p.spk(x, y, w, h, pal.light, .05, rand).spk(x, y, w, h, pal.dark, .03, rand);
      const n = Math.round(w * h / 1500);
      for (let i = 0; i < n; i++) { // weathered patches showing brick
        const px = Math.floor(x + 3 + rand() * (w - 12)), py = Math.floor(y + 8 + rand() * (h - 18)), pw = 4 + Math.floor(rand() * 5);
        p.r(px, py, pw, 3, pal.dark).r(px + 1, py + 1, pw - 2, 1, '#c98a6c');
      }
      for (let i = 0; i < n; i++) { const px = Math.floor(x + rand() * w); p.vl(px, y + 4, 6 + Math.floor(rand() * 10), 'rgba(120,90,60,.16)'); }
    }
  }

  /* o: {tw, floors, roof, wall, seed, ground:[...], upper:[[...]], awning, roofItems, sign, parapet} */
  G.facade = function (o) {
    const W = o.tw * T, roofH = (o.roof == null ? 2 : o.roof) * T, FH0 = 38, FH = 26, floors = o.floors || 2;
    const wallH = FH0 + (floors - 1) * FH + 6, H = roofH + wallH, wy = roofH;
    const p = new Pen(W, H), rand = G.rng(o.seed || 1), pal = WALLS[o.wall || 'lime'];
    const lights = [], signs = [], doors = [];
    // --- flat roof seen from above ---
    if (roofH > 0) {
      p.r(0, 0, W, roofH, pal.roof); p.spk(0, 0, W, roofH, G.dk(pal.roof, .12), .06, rand).spk(0, 0, W, roofH, G.lt(pal.roof, .2), .04, rand);
      p.r(0, 0, W, 3, pal.light).hl(0, 3, W, pal.dark).r(0, 0, 3, roofH, pal.light).vl(3, 3, roofH - 3, pal.dark).r(W - 3, 0, 3, roofH, pal.base).vl(W - 4, 3, roofH - 3, 'rgba(0,0,0,.08)');
      for (const it of (o.roofItems || [])) {
        const x = it.x * T, y = (it.y == null ? .5 : it.y) * T;
        if (it.t === 'tank') { p.ell(x + 7, y + 9, 7, 5, C.grey4).r(x, y + 2, 15, 7, C.grey2).ell(x + 7, y + 2, 7, 3, C.grey1).vl(x, y + 2, 7, C.grey1).vl(x + 14, y + 2, 7, C.grey3); }
        else if (it.t === 'dish') { p.ell(x + 6, y + 6, 6, 5, C.grey3).ell(x + 5, y + 5, 5, 4, C.grey1).r(x + 5, y + 5, 2, 2, C.grey4).vl(x + 6, y + 10, 4, C.grey5); }
        else if (it.t === 'laundry') { const w = (it.w || 3) * T; p.hl(x, y + 3, w, C.grey5).vl(x, y, 12, C.wood4).vl(x + w - 1, y, 12, C.wood4); const cs = [C.white, C.blue2, C.red1, C.cream, C.teal2, C.ochre1]; for (let k = 0, xx = x + 3; xx < x + w - 8; xx += 7 + (k % 2) * 2, k++) p.r(xx, y + 4, 5 + (k % 2), 6 + (k % 3), cs[k % cs.length]).hl(xx, y + 4, 5 + (k % 2), 'rgba(255,255,255,.4)'); }
        else if (it.t === 'pots') { for (let k = 0; k < (it.n || 3); k++) { p.r(x + k * 8, y + 6, 5, 5, C.terra2).ell(x + k * 8 + 2, y + 4, 3, 3, k % 2 ? C.green3 : C.green2); } }
        else if (it.t === 'loft') { p.r(x, y, 18, 12, C.wood3).r(x + 1, y + 1, 16, 4, C.wood2); for (let k = 0; k < 4; k++) p.r(x + 2 + k * 4, y + 6, 2, 3, C.wood5); p.r(x - 1, y - 2, 20, 3, C.wood4); }
        else if (it.t === 'dome') { const r = it.r || 14; p.ell(x + r, y + r + 2, r, r * .72, G.dk(pal.light, .12)).ell(x + r - 1, y + r, r - 1, r * .72 - 1, pal.light).ell(x + r - 4, y + r - 3, r * .45, r * .3, '#ffffff'); p.r(x + r - 1, y + r * .28 - 4, 2, 5, C.gold3).p(x + r - 1, y + r * .28 - 5, C.gold1); }
        else if (it.t === 'chimney') { p.r(x, y, 10, 14, pal.dark).r(x - 1, y - 2, 12, 3, pal.dark2).r(x + 2, y, 6, 2, C.grey5); }
        else if (it.t === 'vent') { p.r(x, y + 4, 12, 8, C.grey2).hl(x, y + 4, 12, C.grey1); for (let k = 0; k < 3; k++) p.hl(x + 1, y + 6 + k * 2, 10, C.grey4); }
      }
      p.r(0, roofH - 3, W, 3, pal.light).hl(0, roofH - 4, W, 'rgba(0,0,0,.10)');
    }
    // --- wall ---
    wallTexture(p, 0, wy, W, wallH, pal, rand);
    p.r(0, wy, W, 4, pal.light).hl(0, wy + 4, W, pal.dark2).hl(0, wy + 5, W, 'rgba(0,0,0,.10)');
    if (o.parapet === 'crenel') for (let x = 0; x < W; x += 8) p.r(x + 1, wy - 3, 5, 3, pal.light).hl(x + 1, wy - 3, 5, '#ffffff');
    p.r(0, H - 5, W, 5, pal.dark2).hl(0, H - 5, W, pal.dark);
    p.vl(0, wy, wallH, pal.light).r(W - 2, wy, 2, wallH, pal.dark);
    if (floors > 1) for (let f = 1; f < floors; f++) { const y = H - FH0 - (f - 1) * FH - 2; p.hl(0, y, W, pal.dark).hl(0, y + 1, W, pal.light); }

    const win = (x, y, w) => {
      const k = w.kind || 'shutter', col = w.col || C.teal3, cd = G.dk(col, .3), cl = G.lt(col, .25);
      if (k === 'shutter') {
        p.r(x, y, 14, 16, pal.dark2).r(x + 1, y + 1, 12, 14, '#33405e').r(x + 5, y + 1, 4, 14, '#27324e');
        p.r(x + 1, y + 1, 4, 14, col).r(x + 9, y + 1, 4, 14, col); for (let yy = y + 2; yy < y + 15; yy += 2) { p.hl(x + 1, yy, 4, cd); p.hl(x + 9, yy, 4, cd); }
        p.vl(x + 1, y + 1, 14, cl); p.r(x - 1, y + 16, 16, 2, pal.light).hl(x - 1, y + 18, 16, pal.dark2);
        if (w.box) { p.r(x, y + 14, 14, 3, C.terra2); for (let i = 0; i < 5; i++) p.r(x + 1 + i * 3, y + 11 + (i % 2), 2, 3, i % 2 ? C.green2 : C.green3); p.p(x + 4, y + 11, C.red1).p(x + 10, y + 12, '#e85fa0'); }
        lights.push({ x: x + 5, y: y + 1, w: 4, h: 14, lit: w.lit !== false });
      } else if (k === 'mash') { // projecting wooden lattice bay
        p.r(x - 1, y - 2, 18, 3, C.wood4).r(x, y + 1, 16, 17, C.wood3).r(x + 1, y + 2, 14, 15, C.wood5);
        for (let yy = y + 2; yy < y + 17; yy += 3) for (let xx = x + 1; xx < x + 15; xx += 3) { p.p(xx + 1, yy, C.wood2).p(xx, yy + 1, C.wood2).p(xx + 2, yy + 1, C.wood2).p(xx + 1, yy + 2, C.wood2); }
        p.r(x - 1, y + 18, 18, 2, C.wood4).r(x + 1, y + 20, 2, 3, C.wood5).r(x + 13, y + 20, 2, 3, C.wood5);
        lights.push({ x: x + 1, y: y + 2, w: 14, h: 15, lit: w.lit !== false, soft: true });
      } else if (k === 'arch') {
        p.r(x, y + 4, 12, 14, pal.dark2).ell(x + 5.5, y + 5, 6, 5, pal.dark2); p.r(x + 1, y + 5, 10, 12, '#33405e').ell(x + 5.5, y + 5, 5, 4, w.glass || C.blue2);
        p.vl(x + 5, y + 2, 15, pal.dark2).hl(x + 1, y + 10, 10, pal.dark2); p.r(x - 1, y + 18, 14, 2, pal.light);
        lights.push({ x: x + 1, y: y + 5, w: 10, h: 12, lit: w.lit !== false });
      } else if (k === 'sash') { // American sash window
        p.r(x, y, 14, 18, '#f1ece0').r(x + 1, y + 1, 12, 16, '#4a5b78').r(x + 1, y + 8, 12, 2, '#f1ece0').vl(x + 6, y + 1, 16, '#f1ece0').vl(x + 7, y + 1, 16, '#f1ece0');
        p.r(x - 1, y + 18, 16, 2, '#f1ece0').hl(x - 1, y + 20, 16, pal.dark2);
        lights.push({ x: x + 1, y: y + 1, w: 12, h: 16, lit: w.lit !== false });
      } else { p.r(x, y, 8, 10, pal.dark2).r(x + 1, y + 1, 6, 8, '#33405e').hl(x + 1, y + 5, 6, pal.dark2); lights.push({ x: x + 1, y: y + 1, w: 6, h: 8, lit: w.lit !== false }); }
    };
    const door = (x, d) => {
      const k = d.kind || 'wood', col = d.col || C.wood3, cd = G.dk(col, .3), cl = G.lt(col, .22), by = H - 3;
      if (k === 'wood' || k === 'arch') {
        const w = 16, h = 28, y = by - h; doors.push({ k, x, y, w, h, col });
        p.r(x - 2, y - 2, w + 4, h + 2, pal.dark2); if (k === 'arch') { p.ell(x + w / 2 - .5, y, w / 2 + 1.5, 6, pal.dark2).ell(x + w / 2 - .5, y, w / 2, 5, cd); }
        p.r(x, y, w, h, col).vl(x, y, h, cl).vl(x + w / 2 - 1, y, h, cd).vl(x + w / 2, y, h, cd).vl(x + w - 1, y, h, cd);
        for (const yy of [y + 3, y + 15]) { p.r(x + 2, yy, 4, 9, cd).r(x + w / 2 + 2, yy, 4, 9, cd).vl(x + 2, yy, 9, G.dk(cd, .2)).vl(x + w / 2 + 2, yy, 9, G.dk(cd, .2)); }
        p.r(x + w / 2 - 3, y + 13, 2, 2, C.gold2).r(x + w / 2 + 1, y + 13, 2, 2, C.gold2);
        p.r(x - 3, by, w + 6, 3, C.stone1).hl(x - 3, by + 2, w + 6, C.stone4).hl(x - 3, by, w + 6, '#ffffff');
        if (d.plate) signs.push({ x: x + w / 2, y: y - 9, w: 22, h: 10, text: d.plate, size: 7, board: C.cream, ink: C.ink });
        if (d.plate) { p.r(x + w / 2 - 11, y - 14, 22, 10, C.wood4).r(x + w / 2 - 10, y - 13, 20, 8, C.cream); }
      } else if (k === 'shop') { // open shopfront: dark interior, shelves, rolled shutter
        const w = (d.w || 2) * T, h = 30, y = by - h;
        p.r(x - 2, y - 4, w + 4, h + 4, pal.dark2).r(x, y, w, h, '#3a2c36').r(x, y - 3, w, 4, C.grey3); for (let xx = x; xx < x + w; xx += 2) p.vl(xx, y - 3, 4, C.grey4);
        for (let r = 0; r < 2; r++) { p.r(x + 2, y + 8 + r * 9, w - 4, 1, C.wood3); for (let xx = x + 3; xx < x + w - 4; xx += 4) p.r(xx, y + 4 + r * 9 + (xx % 3), 3, 4 - (xx % 3), d.goods ? d.goods[(xx + r) % d.goods.length] : [C.terra1, C.teal2, C.ochre2, C.blue2][(xx + r) % 4]); }
        p.r(x, y + h - 9, w, 9, 'rgba(60,40,50,.6)'); p.r(x - 3, by, w + 6, 3, C.stone1).hl(x - 3, by + 2, w + 6, C.stone4);
        lights.push({ x, y, w, h, lit: true, soft: true, shop: true });
      } else if (k === 'serve') { // bakery serving window with counter and oven glow
        const w = (d.w || 3) * T, h = 20, y = by - 26;
        p.r(x - 2, y - 2, w + 4, h + 4, pal.dark2).r(x, y, w, h, '#40262a');
        p.r(x + w - 16, y + 3, 12, 12, '#2a1a1e').ell(x + w - 10, y + 10, 5, 4, '#f08a2a').ell(x + w - 10, y + 11, 3, 2, C.gold1).r(x + w - 17, y + 2, 14, 2, C.brick2);
        for (let i = 0; i < 4; i++) p.ell(x + 6 + i * 6, y + 14 - (i % 2) * 2, 3, 2, '#e7bd7a');
        p.r(x - 3, y + h, w + 6, 4, C.wood2).hl(x - 3, y + h, w + 6, C.wood1).hl(x - 3, y + h + 3, w + 6, C.wood4);
        lights.push({ x, y, w, h, lit: true, soft: true, shop: true, warm: true });
      } else if (k === 'masjid') { // pointed arch with striped stonework, open doorway
        const w = 28, h = 34, y = by - h, cx = x + w / 2;
        for (let i = 0; i < 9; i++) { const yy = y - 12 + i * 2; const hw = Math.min(w / 2 + 4, 3 + i * 2.1); p.r(cx - hw, yy, hw * 2, 2, i % 2 ? C.terra1 : C.cream); }
        for (let yy = y + 6, i = 0; yy < by; yy += 4, i++) { p.r(x - 4, yy, 4, 4, i % 2 ? C.terra1 : C.cream).r(x + w, yy, 4, 4, i % 2 ? C.terra1 : C.cream); }
        for (let i = 0; i < 8; i++) { const yy = y - 6 + i * 2; const hw = Math.min(w / 2, 2 + i * 1.9); p.r(cx - hw, yy, hw * 2, 2, '#3a2c36'); }
        p.r(x, y + 10, w, h - 10, '#3a2c36'); p.r(x + 3, by - 12, w - 6, 12, 'rgba(158,59,59,.9)').hl(x + 3, by - 12, w - 6, '#c8824a');
        p.r(x, y + 8, 5, h - 8, C.wood3).r(x + w - 5, y + 8, 5, h - 8, C.wood3).vl(x, y + 8, h - 8, C.wood1).vl(x + w - 1, y + 8, h - 8, C.wood5); // folded-back door leaves
        p.r(x - 7, by, w + 14, 2, C.stone1).r(x - 9, by + 2, w + 18, 2, C.stone2).hl(x - 9, by + 3, w + 18, C.stone4);
        lights.push({ x, y: y + 4, w, h: h - 4, lit: true, soft: true, shop: true });
      } else if (k === 'glass') { // American storefront-style door with transom
        const w = 16, h = 28, y = by - h; doors.push({ k, x, y, w, h, col });
        p.r(x - 2, y - 6, w + 4, h + 6, '#f1ece0').r(x, y - 4, w, 3, '#4a5b78').r(x, y, w, h, col).r(x + 2, y + 2, w - 4, 12, '#4a5b78').r(x + 2, y + 16, w - 4, 10, cd).r(x + w - 4, y + 14, 2, 2, C.gold2);
        p.r(x - 3, by, w + 6, 3, '#c9c4ba').hl(x - 3, by + 2, w + 6, '#8f8a82');
        lights.push({ x: x + 2, y: y + 2, w: w - 4, h: 12, lit: true });
      }
    };
    for (const g of (o.ground || [])) {
      const x = Math.round(g.x * T);
      if (g.t === 'door') door(x, g);
      else if (g.t === 'win') win(x, H - FH0 + 6, g);
      else if (g.t === 'vine') { const vr = G.rng(g.seed || 4); for (let i = 0; i < 60; i++) { const vx = x + vr() * (g.w || 1.5) * T, vy = wy + 4 + vr() * (wallH - 12) * (g.hf || 1); p.r(vx, vy, 2, 2, vr() < .55 ? '#d94f8c' : vr() < .5 ? C.green3 : C.green4); } }
      else if (g.t === 'pipe') p.r(x, wy + 6, 2, wallH - 8, C.grey3).vl(x, wy + 6, wallH - 8, C.grey1);
      else if (g.t === 'ac') { p.r(x, wy + 12, 12, 8, C.grey1).hl(x, wy + 12, 12, '#ffffff').r(x + 1, wy + 15, 10, 4, C.grey3).hl(x, wy + 19, 12, C.grey4); }
      else if (g.t === 'lantern') { p.r(x, H - FH0 + 2, 6, 2, C.grey5).r(x + 1, H - FH0 + 4, 4, 6, C.gold1).r(x + 2, H - FH0 + 5, 2, 3, C.white).hl(x, H - FH0 + 10, 6, C.grey5); lights.push({ x: x - 1, y: H - FH0 + 3, w: 8, h: 8, lit: true, lamp: true }); }
    }
    (o.upper || []).forEach((row, i) => {
      const y = H - FH0 - (i + 1) * FH + 5;
      for (const w of row) {
        const x = Math.round(w.x * T);
        if (w.t === 'balcony') { const bw = (w.w || 2) * T; p.r(x, y + 13, bw, 8, C.grey5); for (let xx = x; xx < x + bw; xx += 3) p.vl(xx, y + 13, 8, C.grey4); p.r(x - 1, y + 12, bw + 2, 2, C.stone1).r(x - 1, y + 21, bw + 2, 2, C.stone3); if (w.clothes) { p.r(x + 3, y + 14, 5, 6, C.white).r(x + 10, y + 14, 6, 5, C.blue2).r(x + 18, y + 14, 4, 6, C.red1); } }
        else win(x, y, w);
      }
    });
    if (o.awning) {
      const a = o.awning, x = Math.round(a.x * T), w = Math.round(a.w * T), y = H - FH0 - 1, c1 = a.c1 || C.terra1, c2 = a.c2 || C.cream;
      for (let xx = 0; xx < w; xx += 6) { const col = (xx / 6) % 2 ? c2 : c1; p.r(x + xx, y, Math.min(6, w - xx), 9, col); p.r(x + xx, y + 9, Math.min(6, w - xx), 2, G.dk(col, .18)); p.r(x + xx + 1, y + 11, Math.min(4, w - xx - 1), 1, G.dk(col, .18)); }
      p.hl(x, y, w, G.lt(c1, .4)).r(x, y + 12, w, 3, 'rgba(60,35,45,.22)');
    }
    if (o.sign) { // board painted here; lettering drawn crisp on the overlay
      const s = o.sign, x = Math.round(s.x * T), w = Math.round((s.w || 3) * T), h = s.h || 14, y = s.y != null ? s.y : (H - FH0 - 15);
      const b = s.col || C.cream;
      p.r(x, y, w, h, G.dk(b, .4)).r(x + 1, y + 1, w - 2, h - 2, b).hl(x + 1, y + 1, w - 2, G.lt(b, .3)).hl(x + 1, y + h - 2, w - 2, G.dk(b, .15));
      signs.push({ x: x + w / 2, y: y + h / 2, w, h, text: s.text, size: s.size || 9, ink: s.ink || C.ink, word: s.word, latin: s.latin });
      if (s.icon === 'arch') { p.r(x + 3, y + 4, 6, h - 6, s.ink || C.white).ell(x + 5.5, y + 5, 3, 3, s.ink || C.white).r(x + 5, y + 7, 2, h - 9, b); }
    }
    return { c: G.outline(p.c), w: W, h: H, solid: null, lights, signs, doors, building: true };
  };

  G.minaret = function () {
    const p = new Pen(26, 132), pal = WALLS.cream, rand = G.rng(41);
    wallTexture(p, 4, 78, 18, 54, WALLS.lime, rand); p.vl(4, 78, 54, '#f6ecd2').r(20, 78, 2, 54, '#cdbd98');
    p.r(2, 74, 22, 5, pal.light).hl(2, 79, 22, pal.dark2); for (let x = 2; x < 24; x += 4) p.r(x, 70, 3, 4, pal.light);
    p.r(7, 36, 12, 38, pal.base).vl(7, 36, 38, pal.light).r(16, 36, 3, 38, pal.dark); for (let y = 40; y < 72; y += 8) p.hl(7, y, 12, pal.dark);
    p.r(10, 48, 5, 9, '#3a2c36').ell(12, 48, 2.5, 2, '#3a2c36');
    p.r(3, 31, 20, 5, pal.light).hl(3, 36, 20, pal.dark2); for (let x = 3; x < 23; x += 3) p.vl(x, 26, 5, C.wood4); p.hl(3, 26, 20, C.wood3);
    p.r(9, 14, 8, 14, pal.base).vl(9, 14, 14, pal.light).r(15, 14, 2, 14, pal.dark); p.r(11, 18, 4, 6, '#3a2c36');
    p.ell(12.5, 12, 6, 6, pal.dark).ell(12, 11, 5, 5, pal.light).ell(10.5, 9, 2, 2, '#ffffff');
    p.r(12, 0, 1, 6, C.gold3).r(11, 2, 3, 2, C.gold2);
    return { c: G.outline(p.c), w: 26, h: 132, solid: null, tall: true, building: true, lights: [{ x: 10, y: 48, w: 5, h: 9, lit: true }, { x: 11, y: 18, w: 4, h: 6, lit: true }] };
  };

  /* low garden wall with clay cap; o.tw tiles wide */
  G.gardenWall = function (o) {
    const W = o.tw * T, H = 30, p = new Pen(W, H), rand = G.rng(o.seed || 6), pal = WALLS[o.wall || 'cream'];
    wallTexture(p, 0, 8, W, 22, pal, rand);
    p.r(0, 4, W, 5, C.terra2).hl(0, 4, W, C.terra1).hl(0, 8, W, C.terra3); for (let x = 0; x < W; x += 6) p.vl(x, 4, 5, C.terra3);
    p.r(0, H - 4, W, 4, pal.dark2);
    for (const v of (o.vines || [])) { const vr = G.rng(v.seed || 3); for (let i = 0; i < 46; i++) { const vx = v.x * T + vr() * (v.w || 2) * T, vy = 1 + vr() * 18; p.r(vx, vy, 2, 2, vr() < .5 ? (v.col || '#d94f8c') : vr() < .5 ? C.green3 : C.green4); } }
    return { c: G.outline(p.c), w: W, h: H, solid: null, building: true };
  };
  /* stone arch spanning an alley; drawn above walkers */
  G.archway = function (o) {
    const W = o.tw * T, H = 40, p = new Pen(W, H), pal = WALLS.lime, rand = G.rng(8);
    wallTexture(p, 0, 0, W, 18, pal, rand); p.r(0, 0, W, 3, pal.light).hl(0, 17, W, pal.dark2);
    for (let x = 0; x < W; x++) { const t = (x - W / 2) / (W / 2 - 3), a = Math.abs(t) < 1 ? Math.sqrt(1 - t * t) : 0; const cut = Math.round(a * 9); if (cut > 0) p.clr(x, 18 - cut, 1, cut); }
    p.r(0, 18, 4, 22, pal.base).vl(0, 18, 22, pal.light).r(W - 4, 18, 4, 22, pal.dark);
    return { c: G.outline(p.c), w: W, h: H, solid: null, building: true };
  };
  G.laundryLine = function (o) {
    const W = o.w, p = new Pen(W, 14), cs = [C.white, C.blue2, C.red1, C.cream, C.teal2, C.ochre1, '#e85fa0'];
    for (let x = 0; x < W; x++) p.p(x, 1 + Math.round(Math.sin(x / W * Math.PI) * 2), C.grey5);
    for (let k = 0, x = 4; x < W - 8; x += 8, k++) { const y = 2 + Math.round(Math.sin(x / W * Math.PI) * 2); p.r(x, y, 5 + (k % 2), 7 + (k % 3), cs[k % cs.length]).hl(x, y, 5 + (k % 2), 'rgba(255,255,255,.5)'); }
    return { c: p.c, w: W, h: 14, solid: null };
  };

  /* ---------------- interior rooms, cut-away style ----------------
     room: {x,y,w,h (floor rect, tiles), floor, fo (floor opts), wall:'cream'|colour, wallH (tiles), windows:[{x,w,kind}], doors:[{side,at,w}], open:[sides without wall] } */
  const WALLCOL = { cream: ['#f3e3c0', '#e6d2a6', '#c9b384'], rose: ['#efc9ae', '#e2b193', '#c48e73'], teal: ['#bfe0d2', '#a3cdbd', '#7fae9f'], sage: ['#d5dfc0', '#c2cfa9', '#9fae86'], white: ['#f7f2e6', '#e9e1cf', '#cbbfa6'], ochre: ['#f1d594', '#e3c078', '#c39c56'], brick: ['#c77a5e', '#b3644c', '#8f4a3a'] };
  G.paintRoom = function (p, r, rand, grid) {
    const X = r.x * T, Y = r.y * T, W = r.w * T, H = r.h * T, wh = (r.wallH == null ? 2 : r.wallH) * T;
    const fl = G.ground[r.floor || 'wood'];
    p.g.save(); p.g.beginPath(); p.g.rect(X, Y, W, H); p.g.clip(); fl(p, X, Y, W, H, rand, r.fo); p.g.restore();
    const wc = WALLCOL[r.wall || 'cream'];
    const open = r.open || [];
    // back wall
    if (!open.includes('top')) {
      p.r(X, Y - wh, W, wh, wc[0]); p.spk(X, Y - wh, W, wh, wc[1], .04, rand);
      if (r.wall === 'brick') for (let yy = Y - wh; yy < Y; yy += 4) { p.hl(X, yy + 3, W, wc[2]); for (let xx = X - ((yy / 4) % 2 ? 4 : 0); xx < X + W; xx += 8) if (xx >= X) p.vl(xx, yy, 3, wc[2]); }
      if (r.dado) { p.r(X, Y - 14, W, 14, r.dado).hl(X, Y - 14, W, G.lt(r.dado, .3)); }
      p.r(X, Y - 4, W, 4, wc[2]).hl(X, Y - 4, W, wc[1]);              // baseboard
      p.r(X, Y, W, 3, 'rgba(60,35,45,.16)');                          // contact shadow on floor
      p.r(X - 4, Y - wh - 6, W + 8, 6, C.plum).hl(X - 4, Y - wh - 6, W + 8, C.plum2); // wall cap
    }
    // side and bottom walls (cut-away, thick plum line with a pale inner face)
    const side = (sx) => { p.r(sx, Y - wh - 6, 4, H + wh + 6, C.plum).vl(sx, Y - wh - 6, H + wh + 6, C.plum2); };
    if (!open.includes('left')) side(X - 4);
    if (!open.includes('right')) side(X + W);
    if (!open.includes('bottom')) { p.r(X - 4, Y + H, W + 8, 8, C.plum).r(X - 4, Y + H, W + 8, 3, wc[1]).hl(X - 4, Y + H, W + 8, wc[0]).hl(X - 4, Y + H + 3, W + 8, C.plum2); }
    // doors: gaps
    for (const d of (r.doors || [])) {
      const dw = (d.w || 1) * T;
      if (d.side === 'bottom') { const dx = X + d.at * T; fl(p, dx, Y + H, dw, 8, rand, r.fo); p.r(dx - 2, Y + H, 2, 8, C.plum).r(dx + dw, Y + H, 2, 8, C.plum); p.r(dx + 1, Y + H + 2, dw - 2, 5, d.mat || C.terra2).r(dx + 2, Y + H + 3, dw - 4, 3, G.lt(d.mat || C.terra2, .2)); }
      else if (d.side === 'top') { const dx = X + d.at * T; p.r(dx - 2, Y - wh, dw + 4, wh, wc[2]); p.r(dx, Y - wh + 4, dw, wh - 4, d.dark === false ? wc[1] : '#3a2c36'); if (d.leaf) { p.r(dx, Y - wh + 4, dw, wh - 4, d.leaf).vl(dx, Y - wh + 4, wh - 4, G.lt(d.leaf, .25)).vl(dx + dw - 1, Y - wh + 4, wh - 4, G.dk(d.leaf, .3)).r(dx + dw - 5, Y - 12, 2, 2, C.gold2); } }
      else if (d.side === 'left') { const dy = Y + d.at * T; fl(p, X - 4, dy, 4, dw, rand, r.fo); }
      else if (d.side === 'right') { const dy = Y + d.at * T; fl(p, X + W, dy, 4, dw, rand, r.fo); }
    }
    // windows on the back wall
    const wins = [];
    for (const w of (r.windows || [])) {
      const ww = (w.w || 2) * T - 6, wx = X + w.x * T + 3, wy = Y - wh + 5, hh = wh - 14;
      const fr = w.frame || C.wood3;
      p.r(wx - 2, wy - 2, ww + 4, hh + 4, fr).hl(wx - 2, wy - 2, ww + 4, G.lt(fr, .3)).r(wx, wy, ww, hh, '#bfe3f0');
      if (w.kind === 'arch') { p.r(wx, wy, ww, 4, C.teal2).r(wx + 2, wy + 1, ww - 4, 2, C.gold1); }
      if (w.view === 'leaves') { const vr = G.rng(w.x * 7 + 3); for (let i = 0; i < ww * hh / 9; i++) p.r(wx + vr() * (ww - 2), wy + vr() * (hh - 2), 3, 2, vr() < .5 ? C.green2 : C.green3); }
      if (w.view === 'brick') { for (let yy = wy + hh / 2; yy < wy + hh; yy += 3) p.hl(wx, yy, ww, C.brick1); p.r(wx, wy + hh / 2, ww, 1, C.brick3); }
      if (w.view === 'roofs') { p.r(wx, wy + hh - 6, ww, 6, '#e3cfa2').r(wx + 3, wy + hh - 10, 8, 4, '#d7b98a').r(wx + ww - 10, wy + hh - 9, 7, 3, '#e9dcbc'); }
      p.vl(wx + Math.floor(ww / 2), wy, hh, fr); p.hl(wx, wy + Math.floor(hh / 2), ww, fr);
      p.r(wx - 3, wy + hh + 2, ww + 6, 2, G.lt(fr, .25)).hl(wx - 3, wy + hh + 4, ww + 6, G.dk(fr, .3));
      if (w.curtain) { p.r(wx - 2, wy - 2, 4, hh + 3, w.curtain).r(wx + ww - 2, wy - 2, 4, hh + 3, w.curtain).vl(wx + 1, wy, hh, G.dk(w.curtain, .2)); }
      wins.push({ x: wx, y: wy, w: ww, h: hh, floorY: Y, face: w.face || r.face || 'S' });
    }
    // collision: floor tiles walkable
    if (grid) for (let ty = r.y; ty < r.y + r.h; ty++) for (let tx = r.x; tx < r.x + r.w; tx++) grid.set(tx, ty, 0);
    return wins;
  };
})();

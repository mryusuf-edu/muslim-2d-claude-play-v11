'use strict';
/* Bellwether, Missouri (ages 22 to 24): Linden Street, Daniel's apartment, the public library with Hall B. Original layout. */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  G.WALLS.brick2 = { base: '#a8705a', light: '#c08a72', dark: '#8a5846', dark2: '#6a4238', roof: '#6f6a72', brick: true };
  G.WALLS.paint = { base: '#efe9da', light: '#ffffff', dark: '#d5cebf', dark2: '#a9a294', roof: '#77727a' };

  /* rooftops and treetops of the blocks behind, seen from above */
  function townBack(p, x, y, w, h, rand) {
    p.r(x, y, w, h, '#7d9163');
    let yy = y;
    while (yy < y + h) {
      const bh = 36 + Math.floor(rand() * 30); let xx = x;
      while (xx < x + w) {
        const bw = 50 + Math.floor(rand() * 60), x1 = Math.min(x + w, xx + bw), y1 = Math.min(y + h, yy + bh), ww = x1 - xx - 6, hh = y1 - yy - 6;
        if (ww > 20 && hh > 14 && rand() < .7) {
          const col = ['#8a8580', '#7b767e', '#96705e', '#6f7a84', '#9a938a'][Math.floor(rand() * 5)];
          p.r(xx + 3, yy + 3, ww, hh, col); p.spk(xx + 3, yy + 3, ww, hh, G.dk(col, .15), .06, rand);
          p.hl(xx + 3, yy + 3, ww, G.lt(col, .3)).hl(xx + 3, y1 - 4, ww, G.dk(col, .35)).hl(xx + 3, Math.floor((yy + y1) / 2), ww, G.dk(col, .2)).vl(x1 - 4, yy + 3, hh, G.dk(col, .3));
          if (rand() < .5) p.r(xx + 8 + rand() * (ww - 16), yy + 7, 6, 6, '#96483a').hl(xx + 8, yy + 7, 1, '#b9634b');
        } else if (ww > 16 && hh > 12) {
          for (let k = 0; k < 3; k++) { const cx = xx + 12 + rand() * Math.max(1, ww - 18), cy = yy + 10 + rand() * Math.max(1, hh - 14); p.ell(cx, cy, 12, 9, C.green4).ell(cx - 2, cy - 2, 9, 6, C.green3).ell(cx - 4, cy - 4, 5, 3, C.green2); }
        }
        xx = x1;
      }
      yy += bh;
    }
  }

  G.buildBwStreet = function () {
    const m = new G.GameMap('bw_street', 62, 30, { name: 'Linden Street', outdoor: true, ch: 'bellwether', seed: 71 });
    const p = m.pen, r = m.rand, W = m.W;
    townBack(p, 0, 0, W, 13 * T, r);
    const flag = { sw: 16, sh: 16, cols: ['#cfcac0', '#c8c3b9', '#d4cfc5', '#c3beb4'] };
    GT.slabs(p, 0, 13 * T, W, 2 * T, r, flag); GT.slabs(p, 0, 19 * T, W, 2 * T, r, flag);
    p.r(0, 15 * T, W, 4 * T, '#5c5a62'); p.spk(0, 15 * T, W, 4 * T, '#6a6870', .08, r).spk(0, 15 * T, W, 4 * T, '#4e4c55', .06, r);
    p.r(0, 15 * T, W, 2, '#a9a49b').r(0, 19 * T - 2, W, 2, '#a9a49b');
    for (let x = 6; x < W; x += 26) p.r(x, 17 * T - 1, 14, 2, '#d9c46a');
    for (let x = 25 * T + 4; x < 28 * T + 6; x += 8) p.r(x, 15 * T + 3, 5, 4 * T - 6, '#d8d4cc'); // crossing by the library
    p.r(25 * T, 13 * T, 3 * T + 8, 6, '#e3ded2').hl(25 * T, 13 * T + 6, 3 * T + 8, '#a9a49b'); // library step
    // service alley and the little walled garden
    p.r(17 * T, 9 * T, 3 * T, 4 * T, '#8f8a80'); p.spk(17 * T, 9 * T, 3 * T, 4 * T, '#a39d92', .1, r);
    GT.grass(p, 40 * T, 8 * T, 5 * T, 5 * T, r);
    // south side: Ellis's yard, Linden Green, the lot
    GT.grass(p, 0, 21 * T, W, 9 * T, r);
    for (let y = 21 * T + 4; y < 27 * T; y += 16) p.r(4 * T, y, 13 * T, 8, 'rgba(255,255,255,.07)');
    p.r(3 * T + 12, 21 * T, 3, 6 * T, '#f1ece0').r(17 * T, 21 * T, 3, 6 * T, '#f1ece0'); for (let y = 21 * T; y < 27 * T; y += 5) { p.r(3 * T + 11, y, 5, 2, '#fbf7ee'); p.r(17 * T - 1, y, 5, 2, '#fbf7ee'); }
    GT.slabs(p, 21 * T, 23 * T, 20 * T, T, r, flag); GT.slabs(p, 30 * T, 21 * T, T, 2 * T, r, flag);
    p.r(44 * T, 21 * T, 15 * T, 5 * T, '#66646c'); p.spk(44 * T, 21 * T, 15 * T, 5 * T, '#74727a', .08, r); for (let x = 45 * T; x < 59 * T; x += 3 * T) p.r(x, 21 * T + 2, 2, 2 * T, '#d8d4cc');
    p.r(0, 27 * T, W, 12, C.green5); for (let x = 0; x < W; x += 9) p.ell(x + 4, 27 * T + 2, 6, 4, x % 2 ? C.green4 : '#285a34');
    townBack(p, 0, 27 * T + 12, W, 3 * T - 12, r);
    m.walk(0, 13, 62, 8); m.walk(4, 21, 13, 6); m.walk(21, 21, 20, 6); m.walk(44, 21, 15, 5);

    const F = G.facade, bld = (o, tx) => m.put(F(o), tx, 12, { id: o.id });
    const sash = xs => xs.map(x => ({ x, kind: 'sash' }));
    bld({ id: 'b_market', tw: 7, floors: 2, roof: 3, wall: 'paint', seed: 81,
      ground: [{ t: 'door', x: .6, kind: 'shop', w: 3, goods: [C.red1, C.green2, C.ochre2, C.cream] }, { t: 'win', x: 4.8, kind: 'sash' }], awning: { x: .3, w: 3.6, c1: C.green3, c2: C.cream },
      sign: { x: 4.1, w: 2.7, h: 10, text: 'MARKET', size: 4.6, col: C.green4, ink: '#fff3cf', latin: true }, upper: [sash([.9, 3.1, 5.2])], roofItems: [{ t: 'vent', x: 1, y: 1 }, { t: 'chimney', x: 5, y: .8 }] }, 0);
    bld({ id: 'b_home', tw: 10, floors: 3, roof: 3, wall: 'brick', seed: 82,
      ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'win', x: 2.6, kind: 'sash' }, { t: 'door', x: 4.5, kind: 'glass', col: C.teal3 }, { t: 'win', x: 6.6, kind: 'sash' }, { t: 'win', x: 8.4, kind: 'sash' }],
      upper: [sash([.8, 2.6, 4.6, 6.6, 8.4]), sash([.8, 2.6, 4.6, 6.6, 8.4])], roofItems: [{ t: 'vent', x: 1.2, y: 1 }, { t: 'chimney', x: 7.6, y: .8 }, { t: 'dish', x: 4.4, y: 1.2 }] }, 7);
    bld({ id: 'b_library', tw: 14, floors: 2, roof: 3, wall: 'lime', seed: 83,
      ground: [{ t: 'win', x: .8, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 2.6, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 4.4, kind: 'arch', glass: C.blue1 }, { t: 'door', x: 6, kind: 'wood', col: C.wood3 }, { t: 'door', x: 7, kind: 'wood', col: C.wood3 }, { t: 'win', x: 8.8, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 12.4, kind: 'arch', glass: C.blue1 }],
      sign: { x: 4.6, w: 4.8, h: 11, text: 'PUBLIC LIBRARY', size: 4.6, col: '#4a4450', ink: '#fff3cf', latin: true },
      upper: [[.8, 2.6, 4.4, 6.5, 8.8, 10.6, 12.4].map(x => ({ x, kind: 'arch', glass: C.blue1 }))], roofItems: [{ t: 'vent', x: 2, y: 1 }, { t: 'vent', x: 10, y: 1.2 }] }, 20);
    bld({ id: 'b_books', tw: 6, floors: 2, roof: 3, wall: 'brick2', seed: 84,
      ground: [{ t: 'win', x: .6, kind: 'sash' }, { t: 'door', x: 2.5, kind: 'wood', col: C.green3 }, { t: 'win', x: 4.4, kind: 'sash' }], awning: { x: .2, w: 5.6, c1: C.green4, c2: C.cream },
      sign: { x: 1.3, w: 3.4, h: 10, text: 'BOOKS', size: 5, col: C.cream, ink: C.green5, latin: true }, upper: [sash([.8, 2.6, 4.3])], roofItems: [{ t: 'chimney', x: 1, y: .8 }] }, 34);
    m.put(G.gardenWall({ tw: 5, wall: 'brick', seed: 6, vines: [{ x: 1, w: 3 }] }), 40, 12);
    bld({ id: 'b_masjid', tw: 12, floors: 2, roof: 3, wall: 'white', seed: 85,
      ground: [{ t: 'win', x: .8, kind: 'arch', glass: C.gold2 }, { t: 'win', x: 2.6, kind: 'arch', glass: C.teal2 }, { t: 'lantern', x: 4.5 }, { t: 'door', x: 5.2, kind: 'arch', col: C.teal4 }, { t: 'lantern', x: 6.7 }, { t: 'win', x: 8.2, kind: 'arch', glass: C.teal2 }, { t: 'win', x: 10, kind: 'arch', glass: C.gold2 }],
      sign: { x: 3.5, w: 4.8, h: 11, text: 'BELLWETHER MASJID', size: 4.1, col: C.teal4, ink: '#fff9ea', latin: true }, upper: [sash([1, 3, 8.2, 10])], roofItems: [{ t: 'vent', x: 2, y: 1 }] }, 45);
    bld({ id: 'b_east', tw: 5, floors: 2, roof: 3, wall: 'brick', seed: 86, ground: [{ t: 'win', x: .7, kind: 'sash' }, { t: 'door', x: 2.2, kind: 'wood', col: C.blue4 }, { t: 'win', x: 3.7, kind: 'sash' }], upper: [sash([.7, 2.2, 3.7])], roofItems: [{ t: 'chimney', x: 3, y: .8 }] }, 57);
    m.signs.push({ x: 12 * T, y: 13 * T - 38, text: '214', size: 4.4, ink: '#fff3cf', latin: true });

    const door = (px, w, to, o) => { m.grid.rect(px, 194, w, 14, 0); m.warps.push(Object.assign({ x: px, y: 194, w, h: 9, to }, o || {})); };
    door(184, 16, { map: 'bw_apartment', spot: 'door' }, { id: 'home' });
    door(418, 28, { map: 'bw_library', spot: 'door' }, { id: 'library', pushY: 6 });
    door(803, 16, { map: 'bellwether', spot: 'door' }, { id: 'masjid', pushY: 6 });
    m.spot('from_home', 11.5, 13, 'down'); m.spot('from_library', 26.5, 13.2, 'down'); m.spot('from_masjid', 50.2, 13, 'down'); m.spot('arrive', 11.5, 14.6, 'up');

    // seasonal trees: autumn in Daniel's first months here, green afterwards
    m.trees = [];
    const tree = (x, y, seed, o) => m.trees.push({ e: m.put(G.prop('tree', { seed, autumn: true }), x, y, o), seed });
    tree(17.2, 12, 4, { shadow: false }); tree(40.9, 12, 7, { shadow: false, dy: -8 }); tree(22.4, 26, 3); tree(33.6, 26, 9); tree(38.4, 22, 5, { dy: 4 }); tree(5.1, 26, 8); tree(59.2, 26, 2);
    m.leaves = [m.put(G.prop('leaves', { w: 90, h: 34, seed: 3 }), 22, 25, { flat: true }), m.put(G.prop('leaves', { w: 70, h: 26, seed: 5 }), 4.4, 26, { flat: true }), m.put(G.prop('leaves', { w: 64, h: 18, seed: 8 }), 15, 14, { flat: true }), m.put(G.prop('leaves', { w: 60, h: 20, seed: 9 }), 38, 20, { flat: true })];

    // north side
    m.put('bins', 18.2, 12, { dy: 0 }); m.put('hydrant', 19.4, 14, { dy: 2 }); m.put('mailbox', 33.1, 13, { dy: 6, id: 'mailbox' }); m.put('busstop', 43.6, 14, { dy: 4, id: 'busstop' });
    m.put(G.prop('bench', {}), 41, 13, { dy: 4, id: 'bench_n' });
    m.put('crates2', 4.3, 13, { dy: 2 }); m.put(G.prop('pot', { k: 1 }), 48.6, 13, { dy: -2 }); m.put(G.prop('pot', { k: 1 }), 52.4, 13, { dy: -2 });
    m.put(G.prop('booktable', { n: 3 }), 35.1, 13, { dy: 9, id: 'booktable' });
    m.put('slot', 30.7, 12, { dy: -9, id: 'slot', solid: false });
    m.put(G.prop('notice', {}), 26.55, 12, { dy: -20, id: 'lib_notice', solid: false, hidden: true });
    m.put(G.prop('notice', {}), 36.6, 12, { dy: -20, id: 'shop_notice', solid: false, hidden: true });
    m.put(G.prop('poster', { band: C.teal3 }), 29, 12, { dy: -8, id: 'conf_poster', solid: false, hidden: true });
    m.put('lamp', 7.2, 13, { dy: 2 }); m.put('lamp', 24.4, 13, { dy: 2 }); m.put('lamp', 44.6, 13, { dy: 2 }); m.put('lamp', 56.8, 13, { dy: 2 }); m.put('lamp', 20, 20, { dy: 4 }); m.put('lamp', 42, 20, { dy: 4 });
    m.put(G.prop('car', { col: '#6d8fb3' }), 36.6, 15, { dy: 12 }); m.put(G.prop('car', { col: '#b9634b' }), 21.4, 15, { dy: 12 });   // v1.2: parked at the kerb like the other one (it stood in the traffic lane at the edge of the street and read as stuck)
    // Ellis's yard
    m.put(G.prop('fence', { w: 86 }), 3.7, 20, { dy: 7 }); m.put(G.prop('fence', { w: 96 }), 11, 20, { dy: 7 });
    m.put('shed', 14, 24, { dy: 2, id: 'shed' });
    m.put('collartray', 11.6, 23, { dy: 0, id: 'tray' });
    m.put(G.prop('mower', {}), 9.4, 23, { dy: 2, id: 'mower', solid: false });
    m.put(G.prop('flowerbed', { w: 70, seed: 4 }), 4.4, 21, { dy: 4, id: 'bed_e', solid: false, flat: true });
    m.strips = [0, 1, 2].map(i => m.put(G.prop('cutstrip', { w: 150 }), 4.4, 24 + i, { dy: -3, hidden: true }));
    // Linden Green
    m.put(G.prop('bench', {}), 24.6, 22, { dy: 6, id: 'bench_g1' }); m.put(G.prop('bench', {}), 35, 22, { dy: 6, id: 'bench_g2' });
    m.put(G.prop('flowerbed', { w: 60, seed: 9 }), 26.2, 25, { solid: false, flat: true }); m.put(G.prop('bush', { seed: 4, flower: C.white }), 39.4, 26); m.put(G.prop('bush', { seed: 6 }), 21.3, 22);
    // the lot
    m.put(G.prop('car', { col: '#8a8f6a' }), 45.3, 22, { dy: 10 }); m.put(G.prop('car', { col: '#d8d4cc' }), 54.3, 22, { dy: 10 }); m.put('bins', 57.6, 25, {});

    m.spot('sal', 2.3, 13.2, 'down'); m.spot('sal2', 5.6, 13.6, 'down'); m.spot('amos', 37.6, 13.3, 'down'); m.spot('amos_door', 37, 13, 'down'); m.spot('slot', 31.2, 13.2, 'up');
    m.spot('ellis', 10.6, 23.1, 'right'); m.spot('ellis_gate', 10.2, 21.6, 'up'); m.spot('ellis_bed', 6.4, 21.9, 'up'); m.spot('mow_a', 5, 24.3, 'right'); m.spot('mow_b', 13, 24.3, 'left'); m.spot('tray_d', 12.4, 23.9, 'up'); m.spot('gate_d', 10.2, 20.2, 'down');
    m.spot('kareem_door', 51.6, 13.4, 'down');
    for (const [i, x] of [[0, 3.5], [1, 11.5], [2, 26.6], [3, 37], [4, 50.3], [5, 59.5]]) m.spot('dale' + i, x, 14.2, 'up');
    m.spot('theo0', 2, 16.4, 'right'); m.spot('theo1', 60, 16.4, 'left'); m.spot('theo2', 30.5, 23.4, 'down');
    m.spot('bus', 43, 14.4, 'up');
    m.lamps.push({ x: 51 * T, y: 12 * T, r: 60, col: 'rgba(255,214,150,.9)', night: true });
    m.zone(0, 15, 1, 4, { label: 'The road out of town', act: async () => { await G.ui.say(G.player, 'The highway is that way. Not today.', { thought: true }); } });
    m.zone(61, 15, 1, 4, { label: 'East Bellwether', act: async () => { await G.ui.say(G.player, 'More of Bellwether. This block is enough for now.', { thought: true }); } });
    m.places = [{ id: 'home', name: '214 Linden · Daniel’s apartment', x: 11.5, y: 11.6 }, { id: 'market', name: 'Corner market', x: 2.6, y: 11.6 }, { id: 'library', name: 'Public library', x: 26.6, y: 11.6 }, { id: 'books', name: 'Green Door Books', x: 37, y: 11.6 },
      { id: 'masjid', name: 'Bellwether Masjid', x: 50.4, y: 11.6 }, { id: 'ellis', name: 'Ellis’s yard', x: 10.2, y: 20.4 }, { id: 'green', name: 'Linden Green', x: 30.5, y: 21 }];
    return G.world.add(m);
  };

  /* Daniel's apartment, third floor. Drawn with EAST at the top: morning sun comes through the back wall. */
  G.buildBwApartment = function () {
    const m = new G.GameMap('bw_apartment', 16, 11, { name: 'Daniel’s apartment', outdoor: false, ch: 'bellwether', seed: 72, up: 'E' });
    m.wins = G.paintRoom(m.pen, { x: 2, y: 3, w: 12, h: 6, floor: 'wood', wall: 'cream', face: 'E',
      windows: [{ x: 3.6, w: 2, view: 'brick', frame: '#f1ece0', curtain: '#c9d8e6' }, { x: 8.8, w: 2, view: 'leaves', frame: '#f1ece0', curtain: '#c9d8e6' }],
      doors: [{ side: 'bottom', at: 5, w: 1 }, { side: 'top', at: .3, w: 1, leaf: '#f1ece0' }] }, m.rand, m.grid);
    m.put(G.prop('rug', { w: 52, h: 30, a: C.blue3, b: C.cream, c: C.gold2 }), 7.2, 7, { dy: -6 });
    m.put(G.prop('bed', { c: C.blue2 }), 2.1, 5, { id: 'bed', dy: 10 });
    m.put(G.prop('desk', { items: 'study', w: 34 }), 5.5, 3, { id: 'desk', dy: 8 });
    m.put(G.prop('chair', { back: true }), 6.2, 4, { dy: 8, solid: false });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 9 }), 8.2, 3, { id: 'shelf', dy: 4 });
    m.put('kitchen', 10.9, 4, { id: 'kitchen', dy: -2 });
    m.put(G.prop('boxes', { n: 3 }), 11.2, 7, { id: 'box1', dy: 0 }); m.put(G.prop('boxes', { n: 2 }), 12.5, 8, { id: 'box2', dy: -2 }); m.put(G.prop('boxes', { n: 2 }), 9.6, 8, { id: 'box3', dy: -2 });
    m.put(G.prop('halltable', { keys: true }), 4.4, 8, { id: 'hall', dy: -2 });
    m.put(G.prop('pot', { k: 1 }), 2.3, 8, { dy: -2 });
    m.lamps.push({ x: 8 * T, y: 5 * T, r: 80, col: 'rgba(255,205,140,.9)', night: true }, { x: 6.5 * T, y: 3.4 * T, r: 34, col: 'rgba(255,225,170,.9)', night: true });
    m.spot('door', 7, 8, 'up'); m.spot('bedside', 4.4, 5, 'left'); m.spot('desk', 6.5, 4.5, 'up'); m.spot('shelf', 9, 4.4, 'up'); m.spot('kitchen', 12, 5.2, 'up'); m.spot('hall', 5.9, 7.9, 'left');
    m.warp(7, 9, 1, 1, { map: 'bw_street', spot: 'from_home' }, { id: 'out' }); m.grid.set(7, 9, 0);
    return G.world.add(m);
  };

  /* The public library: the reading room, and Hall B through the doorway on the right. North is up; the street side is the bottom wall. */
  G.buildBwLibrary = function () {
    const m = new G.GameMap('bw_library', 29, 14, { name: 'Bellwether Public Library', outdoor: false, ch: 'bellwether', seed: 73, up: 'N' });
    const p = m.pen;
    G.paintRoom(p, { x: 2, y: 3, w: 16, h: 9, floor: 'wood', fo: { cols: ['#c99a62', '#c39258', '#cfa26c', '#bd8c52'], seam: '#96703f' }, wall: 'cream', dado: '#8a6a4a', doors: [{ side: 'bottom', at: 7, w: 1 }, { side: 'right', at: 4, w: 2 }] }, m.rand, m.grid);
    G.paintRoom(p, { x: 20, y: 3, w: 7, h: 9, floor: 'checker', fo: { a: '#ece7da', b: '#d3ccbc' }, wall: 'white', dado: '#3d72aa', doors: [{ side: 'left', at: 4, w: 2 }] }, m.rand, m.grid);
    GT.wood(p, 18 * T, 7 * T, 2 * T, 2 * T, m.rand); m.walk(18, 7, 2, 2);
    p.r(18 * T, 7 * T - 4, 2 * T, 4, C.plum).r(18 * T, 9 * T, 2 * T, 4, C.plum);
    for (const wx of [3, 12]) { p.r(wx * T, 12 * T + 1, 3 * T, 3, '#bfe3f0').hl(wx * T, 12 * T + 1, 3 * T, '#ffffff'); m.wins.push({ x: wx * T, y: 0, w: 3 * T, h: 0, floorY: 12 * T, face: 'S', up: true }); }
    const marks = ['diamond', 'square', 'circle', 'triangle'];
    marks.forEach((k, i) => m.put(G.prop('markshelf', { mark: k, seed: 3 + i }), 2.3 + i * 3.1, 3, { id: 'sh_' + k, dy: 4 }));
    m.put(G.prop('poster', { band: C.terra2 }), 15.4, 2, { dy: -4, solid: false, id: 'board' });
    m.put(G.prop('pot', { k: 1 }), 16.9, 3, { dy: 8 });
    m.put('readtable', 2.5, 8, { id: 'readtable', dy: 0 }); m.put(G.prop('chair', { back: true }), 3.4, 9, { dy: 2, solid: false });
    m.put(G.prop('cart', { n: 5 }), 7.4, 7, { id: 'cart', dy: 0 });
    m.put(G.prop('counter', { w: 50, items: 'shop' }), 11.7, 10, { id: 'counter', dy: -2 });
    m.put('bookbin', 7.4, 11, { id: 'bin', dy: -2 });
    m.put('lectern', 22.9, 4, { id: 'lectern', dy: 8 });
    m.put(G.prop('seatrow', { n: 3 }), 21.2, 8, { id: 'row1', dy: 0, solid: false }); m.put(G.prop('seatrow', { n: 3 }), 21.2, 10, { id: 'row2', dy: 0, solid: false });
    p.r(22 * T + 2, 1 * T + 6, 40, 12, C.wood4).r(22 * T + 3, 1 * T + 7, 38, 10, C.cream);
    m.signs.push({ x: 22 * T + 22, y: 1 * T + 12, text: 'HALL B', size: 5, ink: C.ink, latin: true });
    m.lamps.push({ x: 9 * T, y: 7 * T, r: 120, col: 'rgba(255,225,170,.9)', always: true, a: .45 }, { x: 23.5 * T, y: 7 * T, r: 80, col: 'rgba(235,240,255,.9)', always: true, a: .45 });
    m.spot('door', 9, 11, 'up'); m.spot('whitlow', 13.2, 8.9, 'down'); m.spot('counter_front', 13.2, 10.9, 'up'); m.spot('cart', 8.6, 7.5, 'left'); m.spot('seat', 3.9, 8.8, 'up'); m.spot('whitlow_check', 6.7, 4.3, 'up');
    marks.forEach((k, i) => m.spot('s_' + k, 3.4 + i * 3.1, 4.2, 'up'));
    m.spot('hall_in', 19, 7.6, 'right'); m.spot('speaker', 23.3, 4.2, 'down'); m.spot('bilal_after', 21, 5.4, 'down'); m.spot('host', 20.6, 9.4, 'right');
    [21.1, 21.98, 22.86].forEach((x, i) => { m.spot('seat_a' + i, x, 8.15, 'up'); m.spot('seat_b' + i, x, 10.15, 'up'); });   // the centre of each seat in the rows at 21.2, a little down so the chair back covers the sitter
    m.warp(9, 12, 1, 1, { map: 'bw_street', spot: 'from_library' }, { id: 'out' }); m.grid.set(9, 12, 0);
    return G.world.add(m);
  };
})();

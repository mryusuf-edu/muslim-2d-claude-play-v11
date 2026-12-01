'use strict';
/* The short connected scenes: Detroit riverside (age 6), the Bellwether masjid (age 24), School Lane in Morocco (age 31). */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  G.WALLS.moroc = { base: '#f6f1e4', light: '#ffffff', dark: '#dcd4c0', dark2: '#beb49e', roof: '#4f9a6a' };

  /* a tiled washing station: taps on its left face */
  G.tapBlock = function (col, tapCol) {
    const tb = new G.Pen(18, 52), c = col || C.teal3, d = G.dk(c, .25), l = G.lt(c, .35);
    tb.r(4, 0, 14, 52, c).r(4, 0, 14, 3, l); for (let y = 3; y < 52; y += 6) tb.hl(4, y, 14, d); for (let x = 8; x < 18; x += 5) tb.vl(x, 3, 49, d);
    tb.r(0, 6, 4, 44, C.stone4).r(1, 7, 3, 42, '#5a6f78');
    for (const y of [10, 26, 42]) tb.r(2, y, 4, 2, tapCol || C.gold2).r(1, y + 2, 2, 2, G.dk(tapCol || C.gold2, .25));
    return { c: G.outline(tb.c), w: 18, h: 52, solid: [0, 4, 18, 48] };
  };

  G.buildDetroit = function () {
    const m = new G.GameMap('detroit', 26, 15, { name: 'By the river, Detroit', outdoor: true, ch: 'detroit', seed: 51 });
    const p = m.pen, r = m.rand, W = m.W;
    GT.grass(p, 0, 0, W, m.H, r);
    p.r(0, 0, W, 5 * T, C.water3);
    // riverwalk and the little stone shore
    GT.concrete(p, 0, 5 * T, W, 2 * T, r); p.hl(0, 5 * T, W, '#e6e1d8').hl(0, 7 * T - 1, W, '#9d978e');
    p.r(10 * T, 4 * T - 2, 6 * T, T + 2, '#b7ab98'); p.spk(10 * T, 4 * T - 2, 6 * T, T + 2, '#d4c9b6', .16, r).spk(10 * T, 4 * T - 2, 6 * T, T + 2, '#8f8576', .12, r);
    for (let i = 0; i < 26; i++) { const x = 10 * T + 3 + Math.floor(r() * (6 * T - 8)), y = 4 * T + Math.floor(r() * 12); p.r(x, y, 3, 2, C.stone4).hl(x, y, 2, C.stone2); }
    p.r(10 * T, 5 * T - 2, 6 * T, 3, '#9d978e').hl(10 * T, 5 * T - 2, 6 * T, '#e6e1d8');
    // gravel path up from the street
    for (let y = 7 * T; y < 15 * T; y += 2) { const cx = 13 * T + Math.sin((y - 7 * T) / 34) * 22; p.r(cx - 12, y, 24, 2, '#cdbb98'); }
    p.spk(11 * T, 7 * T, 5 * T, 8 * T, '#e3d4b4', .05, r);
    for (let i = 0; i < 40; i++) { const x = Math.floor(r() * W), y = 7 * T + Math.floor(r() * 8 * T); p.r(x, y, 3, 2, ['#e9b24a', '#d9813a', '#b85c33'][Math.floor(r() * 3)]); } // fallen leaves
    m.water.push({ x: 0, y: 0, w: 10 * T, h: 5 * T, edge: false }, { x: 10 * T, y: 0, w: 6 * T, h: 4 * T - 2 }, { x: 16 * T, y: 0, w: 10 * T, h: 5 * T });
    m.walk(0, 5, 26, 10); m.grid.rect(10 * T, 4 * T, 6 * T, T, 0);
    m.put(G.prop('railing', { w: 160 }), 0, 5, { dy: -4 }); m.put(G.prop('railing', { w: 160 }), 16, 5, { dy: -4 });
    m.put(G.prop('tree', { seed: 3, autumn: true }), 2, 10); m.put(G.prop('tree', { seed: 5, autumn: true }), 20.5, 9); m.put(G.prop('tree', { seed: 8, autumn: true }), 7, 13); m.put(G.prop('tree', { seed: 9 }), 17, 13);
    m.put(G.prop('bench', {}), 4.6, 7, { dy: 2 }); m.put('lamp', 9, 6, { dy: 4 }); m.put('lamp', 16.6, 6, { dy: 4 });
    m.put(G.prop('bush', { seed: 3 }), 22.5, 12); m.put(G.prop('bush', { seed: 5, flower: C.white }), 1, 13);
    m.put('stones', 11, 4, { id: 'stones', dy: 2, flat: true });
    m.spot('start', 13, 12, 'up'); m.spot('dad', 13.6, 4.4, 'up'); m.spot('beside', 12.4, 4.5, 'up'); m.spot('stones', 11.4, 4.6, 'up'); m.spot('dad_meet', 13.2, 6.2, 'down');
    m.zone(11, 14, 5, 1, { label: 'Home is that way', act: async () => { await G.ui.say(G.player, 'Dad said we go home when the street lamps come on.', { thought: true }); } });
    m.fixedAmbient = '#ffe9c0';
    return G.world.add(m);
  };

  G.buildBellwether = function () {
    const m = new G.GameMap('bellwether', 24, 15, { name: 'Bellwether masjid', outdoor: false, ch: 'bellwether', seed: 52, up: 'Qiblah' });
    const p = m.pen;
    G.paintRoom(p, { x: 2, y: 5, w: 5, h: 6, floor: 'checker', fo: { a: '#f1ece0', b: '#b9cfc0' }, wall: 'brick', doors: [{ side: 'bottom', at: 1, w: 1, mat: '#4a5b78' }, { side: 'right', at: 3, w: 2 }] }, m.rand, m.grid);
    m.wins = G.paintRoom(p, { x: 9, y: 4, w: 13, h: 8, floor: 'carpet', fo: { dir: 'up', base: '#3f7f6a', dark: '#2f6654', line: '#e3c77a', lite: '#4f9079' }, wall: 'white', dado: '#d9e4d4', face: 'E',
      windows: [{ x: 1.5, w: 2, frame: '#f1ece0', view: 'brick' }, { x: 9.5, w: 2, frame: '#f1ece0', view: 'brick' }], doors: [{ side: 'left', at: 4, w: 2 }] }, m.rand, m.grid);
    GT.wood(p, 7 * T, 8 * T, 2 * T, 2 * T, m.rand); m.walk(7, 8, 2, 2);
    p.r(7 * T, 8 * T - 4, 2 * T, 4, C.plum).r(7 * T, 10 * T, 2 * T, 4, C.plum);
    m.put('coatrack', 3.8, 4, { dy: 0, solid: false });
    m.put(G.prop('shoerack', { w: 26 }), 2.1, 6, { dy: 6 });
    m.put(G.tapBlock('#dfe8e6', C.grey3), 5.85, 7, { id: 'taps', dy: -4 });
    m.put('stool', 4.75, 6, { dy: 6, solid: false });
    m.put(G.prop('plaque', {}), 15, 3, { dy: -8, solid: false });
    m.put(G.prop('shelf', { w: 30, h: 36, kind: 'kitab', seed: 5 }), 12.4, 4, { dy: 2, id: 'shelf' });
    m.put(G.prop('radiator', {}), 19.9, 4, { dy: 6 });
    m.put(G.prop('lowtable', { cards: true }), 10, 11, { id: 'table', dy: -2 });
    m.put(G.prop('pot', { k: 1 }), 20.9, 11, { dy: -2 });
    m.signs.push({ x: 13.35 * T, y: 2 * T + 1, text: 'كِتَابٌ', size: 6, ink: C.ink }, { x: 4.9 * T, y: 11 * T + 12, text: 'بَابٌ', size: 6, ink: C.ink });
    p.r(4.9 * T - 12, 11 * T + 6, 24, 12, C.wood4).r(4.9 * T - 11, 11 * T + 7, 22, 10, C.cream);
    p.r(12.4 * T + 2, 2 * T - 5, 26, 11, C.wood4).r(12.4 * T + 3, 2 * T - 4, 24, 9, C.cream);
    m.lamps.push({ x: 15.5 * T, y: 8 * T, r: 130, col: 'rgba(255,220,165,.95)', always: true, a: .85 }, { x: 4.5 * T, y: 8 * T, r: 70, col: 'rgba(235,240,235,.9)', always: true, a: .8 }, { x: 11 * T, y: 10.5 * T, r: 40, col: 'rgba(255,214,140,.9)', always: true, a: .7 });
    m.spot('door', 3, 10, 'up'); m.spot('tap', 4.9, 6.2, 'right'); m.spot('tap_k', 4.4, 8.2, 'up');
    m.spot('kareem', 11.4, 9.6, 'down'); m.spot('table_d', 11.3, 11.2, 'up'); m.spot('greet', 9.6, 8.8, 'left');
    m.spot('pray_k', 15, 7.2, 'up'); m.spot('pray_d', 16.2, 7.2, 'up'); m.spot('watch', 13, 9.4, 'right'); m.spot('shelf', 13.3, 5.2, 'up');
    m.spot('idris', 18.6, 9.8, 'left'); m.spot('hamza', 19.6, 6.6, 'up'); m.spot('idris_near', 13.2, 10.4, 'left'); m.spot('stand_d', 12.6, 10.6, 'up');
    m.warp(3, 11, 1, 1, { map: 'bw_street', spot: 'from_masjid' }, { id: 'out', when: () => !G.state.back }); m.grid.set(3, 11, 0);
    return G.world.add(m);
  };

  G.buildMorocco = function () {
    const m = new G.GameMap('morocco', 30, 17, { name: 'School Lane, Morocco', outdoor: true, ch: 'morocco', seed: 53 });
    const p = m.pen, r = m.rand, W = m.W;
    p.r(0, 0, W, m.H, '#cdbb98');
    // rooftops behind
    for (let x = 0; x < W; x += 96) { const col = ['#e9e2d0', '#e3dac4', '#efe8d8'][(x / 96) % 3]; p.r(x, 0, 94, 9 * T, col); p.r(x, 0, 94, 3, '#ffffff').vl(x + 93, 0, 9 * T, '#cbbfa6'); p.spk(x, 0, 94, 9 * T, '#d8cdb4', .04, r); }
    GT.slabs(p, 0, 9 * T + 8, W, T + 8, r);
    GT.cobble(p, 0, 11 * T, W, 3 * T, r);
    GT.slabs(p, 0, 14 * T, W, T, r);
    GT.grass(p, 0, 15 * T, W, 2 * T, r);
    m.walk(0, 10, 30, 5); m.grid.rect(0, 9 * T + 8, W, 8, 0);
    // the studio, cut away
    p.r(1 * T + 4, 2 * T - 8, 11 * T + 8, 8 * T, C.plum);
    m.wins = G.paintRoom(p, { x: 2, y: 4, w: 10, h: 5, floor: 'cement', fo: { a: '#f2ead2', b: C.blue3, c: C.gold2 }, wall: 'white', dado: '#3d72aa', face: 'E',
      windows: [{ x: 5.5, w: 2, kind: 'arch', frame: C.wood3, view: 'leaves' }], doors: [{ side: 'bottom', at: 4, w: 1, mat: C.terra2 }] }, r, m.grid);
    m.grid.rect(6 * T, 9 * T, T, 8, 0);
    m.put(G.prop('worktable', {}), 2.4, 6, { id: 'worktable', dy: 4 });
    m.put(G.prop('stool', {}), 3.4, 7, { dy: 0, solid: false });
    m.put(G.prop('shelf', { w: 34, h: 36, kind: 'boards', seed: 6 }), 9.7, 4, { id: 'stock', dy: 2 });
    m.put('drawing', 4.3, 3, { dy: -4, solid: false, id: 'drawing' });
    m.put(G.prop('lowtable', { tea: true }), 9.2, 8, { dy: -4 });
    m.put(G.prop('rug', { w: 40, h: 22, a: C.red2, b: C.cream, c: C.blue3 }), 6.6, 7, { dy: 2 });
    m.put(G.prop('pot', { k: 2 }), 2.2, 8, { dy: -2 });
    // the school next door
    m.put(G.facade({ tw: 14, floors: 1, roof: 2, wall: 'moroc', seed: 61,
      ground: [{ t: 'win', x: .9, kind: 'arch', glass: C.blue2 }, { t: 'door', x: 3.2, kind: 'arch', col: C.green4 }, { t: 'win', x: 5.6, kind: 'arch', glass: C.blue2 }, { t: 'vine', x: 11.6, w: 2, seed: 7 }],
      sign: { x: 2.25, w: 2.9, h: 9, y: 29, text: 'SCHOOL', size: 5, col: C.green4, ink: '#fff3cf', latin: true }, roofItems: [{ t: 'pots', x: 1, y: .8, n: 3 }, { t: 'pots', x: 9, y: .8, n: 4 }] }), 14, 9, { id: 'school', dy: 8 });
    m.block(14, 2, 14, 7); m.grid.rect(14 * T, 9 * T, 14 * T, 8, 1);
    m.put(G.prop('shutter', { open: 0 }), 22.3, 9, { id: 'cashwin', dy: -4, solid: false, base: 10 * T + 9 });
    m.put('orange', 12.2, 10, { dy: 4 }); m.put('orange', 27.6, 10, { dy: 4 });
    m.put(G.prop('bench', { stone: true }), 24.6, 14, { dy: -4 });
    m.put('lamp', 13.9, 14, { dy: 4 }); m.put(G.prop('pot', { k: 0 }), 16.4, 10, { dy: -4 }); m.put(G.prop('pot', { k: 2 }), 19.2, 10, { dy: -4 });
    m.put(G.gardenWall({ tw: 30, wall: 'white', seed: 9, vines: [{ x: 3, w: 4 }, { x: 18, w: 5, col: '#f08a2a' }] }), 0, 16);
    m.zone(29, 10, 1, 5, { label: 'The orchard masjid', act: async () => { await G.ui.say(G.player, 'The orchard masjid is past the corner. It is not part of this build yet.', { thought: true }); } });
    m.spot('start', 4.6, 7.4, 'up'); m.spot('table', 4.4, 6.9, 'up'); m.spot('door_in', 6.5, 8.4, 'up'); m.spot('door_out', 6.5, 10.4, 'down'); m.spot('guest', 6.4, 7.2, 'left'); m.spot('stock', 10.6, 5.2, 'up');
    m.spot('gate', 17.9, 10.3, 'down'); m.spot('office', 23.2, 10.4, 'up'); m.spot('office_d', 22.3, 10.5, 'right'); m.spot('driss_wait', 20.4, 10.3, 'down');
    m.lamps.push({ x: 7 * T, y: 6 * T, r: 80, col: 'rgba(255,214,150,.9)', night: true });
    m.places = [{ id: 'studio', name: 'Daniel’s studio', x: 7, y: 3 }, { id: 'school', name: 'The school', x: 18, y: 8.6 }, { id: 'office', name: 'School cash window', x: 23.2, y: 9 }];
    return G.world.add(m);
  };
})();

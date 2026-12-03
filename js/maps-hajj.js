'use strict';
/* Hajj at 57 (imagined years). Seven small places, each one screen or two: the sanctuary in Makkah with its courtyard,
   gateway and the Safa–Marwah passage; a lodging room; the Mina camp; the plain of Arafah; the night ground at Muzdalifah;
   the Jamarat terrace; a yard where parcels are handed out.
   Original, deliberately compressed game geometry, following v1.1.3's art notes (js/hajj-data.js). Not a travel map.
   People are faceless. No animal, slaughter, stone-throwing or score is drawn. */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  const marble = { sw: 16, sh: 16, cols: ['#f6f1e4', '#efe8d8', '#fbf7ee', '#eae3d2'] };
  const slopes = (p, W, y0, h, cols) => { cols.forEach((c, k) => { for (let x = -20; x < W + 20; x += 46 + k * 14) { const hh = h * (.55 + ((x * 7 + k * 31) % 40) / 90); for (let i = 0; i < 44 + k * 14; i++) { const t = i / (44 + k * 14), yy = Math.sin(t * Math.PI) * hh; p.r(x + i, y0 + h - yy + k * 3, 1, yy + 4, c); } } }); };

  G.buildHjHaram = function () {
    const m = new G.GameMap('hj_haram', 26, 25, { name: 'Masjid al-Haram, Makkah', outdoor: true, ch: 'hajj', seed: 121 });
    const p = m.pen, r = m.rand, W = m.W;
    p.r(0, 0, W, m.H, '#cfc3aa');
    p.r(0, 0, W, 3 * T, '#e6d2a6'); slopes(p, W, 0, 2.4 * T, ['#b79a72', '#a3855f', '#8f7452']);
    for (let x = 4; x < W; x += 22) p.r(x, 2 * T + 2 + (x % 3) * 3, 16, 14 - (x % 3) * 3, ['#e9e2d0', '#ded3bc', '#efe8d8'][x % 3]).r(x + 3, 2 * T + 8, 3, 4, '#8f8378');
    // the mosque's roofed arcades, seen from above
    p.r(0, 3 * T, W, 14 * T + 8, '#e3dac4'); p.spk(0, 3 * T, W, 14 * T + 8, '#d3c8ae', .05, r);
    for (let x = 0; x < W; x += 32) p.vl(x, 3 * T, 14 * T + 8, '#cfc3aa');
    // the courtyard
    GT.slabs(p, T, 4 * T, 15 * T, 12 * T, r, marble); m.walk(1, 4, 15, 12);
    for (let x = T; x < 16 * T; x += 12) { p.r(x + 2, 4 * T - 7, 8, 7, '#b9ae96').ell(x + 6, 4 * T - 7, 4, 3, '#b9ae96').r(x + 4, 4 * T - 5, 4, 5, '#6f6259'); }
    p.r(T - 4, 4 * T, 4, 12 * T, '#cdbfa0').r(16 * T, 4 * T, 4, 12 * T, '#cdbfa0').r(T - 4, 16 * T, 15 * T + 8, 4, '#cdbfa0');
    // v1.1: the east side is the roofed Masʿa, entered by an archway from the courtyard (the long walk itself is hj_masa, js/hajj-v11.js)
    p.r(18 * T - 4, 4 * T, 5 * T + 8, 12 * T, '#d9cfb8'); p.spk(18 * T - 4, 4 * T, 5 * T + 8, 12 * T, '#cdbfa0', .06, r);
    for (let y = 4 * T + 6; y < 16 * T - 8; y += 20) p.r(18 * T, y, 5 * T, 2, '#cdbfa0').r(18 * T, y + 2, 5 * T, 1, '#efe8d8');
    p.r(18 * T - 4, 4 * T, 4, 12 * T, '#cdbfa0').r(23 * T, 4 * T, 4, 12 * T, '#cdbfa0');
    GT.slabs(p, 16 * T, 12 * T, 2 * T + 6, 2 * T, r, marble); m.walk(16, 12, 2, 2);
    p.r(18 * T - 6, 12 * T - 10, 12, 2 * T + 14, '#6f6259').ell(18 * T, 12 * T - 10, 6, 5, '#6f6259').r(18 * T - 8, 12 * T - 12, 3, 2 * T + 16, '#efe8d8').r(18 * T + 5, 12 * T - 12, 3, 2 * T + 16, '#efe8d8');
    GT.slabs(p, 18 * T - 4, 12 * T, 8, 2 * T, r, marble);
    p.r(18 * T + 10, 12 * T - 2, 58, 13, '#3f7a5a').r(18 * T + 11, 12 * T - 1, 56, 11, '#2f6349');
    m.signs.push({ x: 18 * T + 39, y: 12 * T + 7, text: 'SAFA · MARWAH', size: 4.4, ink: '#fff3cf', latin: true });
    // the gateway between the two minarets, and the street
    GT.slabs(p, 7 * T, 16 * T, 3 * T, 2 * T, r, marble); m.walk(7, 16, 3, 2);
    GT.cobble(p, 0, 18 * T, W, 6 * T, r); m.walk(0, 18, 26, 6);
    p.r(0, 18 * T, 7 * T, 3, '#b9ae96').r(10 * T, 18 * T, 16 * T, 3, '#b9ae96');
    for (let x = 6; x < W; x += 58) { p.r(x, 24 * T, 46, 16, ['#e8bb62', '#e5ad8e', '#e9dcbc'][(x / 58 | 0) % 3]); for (let i = 0; i < 46; i += 6) p.r(x + i, 24 * T - 4, 3, 5, i % 12 ? C.cream : C.terra1); }
    m.put('kaaba', 6.4, 10, { id: 'kaaba' });
    m.put('hijr', 6.75, 6, { id: 'hijr', dy: 4 });
    for (const [x, y] of [[17.2, 11], [17.2, 14]]) m.put('greenlamp', x, y, { solid: false });
    m.put('haramMinaret', 5.7, 18, { dy: 2 }); m.put('haramMinaret', 10.3, 18, { dy: 2 });
    m.put('lamp', 2.4, 19, { dy: 2 }); m.put('lamp', 22.4, 19, { dy: 2 }); m.put(G.prop('pot', { k: 2 }), 12.4, 18, { dy: 4 }); m.put(G.prop('bench', { stone: true }), 15.2, 18, { dy: 6 });
    m.spot('start', 8.2, 22.2, 'up'); m.spot('gate', 8.2, 17.6, 'up'); m.spot('inside', 8.2, 15.2, 'up'); m.spot('stone', 9.9, 11.3, 'up'); m.spot('turn', 16.6, 12.6, 'right');
    m.spot('masa', 16.4, 12.6, 'right'); m.spot('from_masa', 16.4, 12.6, 'left'); m.spot('homeward', 8.2, 15.4, 'down');
    m.walk(18, 12, 1, 2); m.warp(18, 12, 1, 2, { map: 'hj_masa', spot: 'from_haram' }, { id: 'masa', pass: true });
    m.spot('g1', 6.6, 21.6, 'up'); m.spot('g2', 9.8, 21.9, 'up'); m.spot('g3', 7.2, 23, 'up');
    m.orbit = [[166, 186], [171, 150], [166, 108], [142, 88], [112, 88], [88, 108], [83, 150], [90, 186], [127, 198]];
    m.places = [{ id: 'gate', name: 'The gateway between the minarets', x: 8.5, y: 15 }, { id: 'kaaba', name: 'The courtyard', x: 7.9, y: 8.6 }, { id: 'masa', name: 'The way to Safa and Marwah', x: 17, y: 11 }];
    return G.world.add(m);
  };

  G.buildHjLodging = function () {
    const m = new G.GameMap('hj_lodging', 16, 11, { name: 'The group’s lodging, Makkah', outdoor: false, ch: 'hajj', seed: 122, up: 'N' });
    m.wins = G.paintRoom(m.pen, { x: 2, y: 3, w: 12, h: 6, floor: 'cement', fo: { a: '#efe8d8', b: '#9fb7a9', c: '#dfa94f' }, wall: 'cream', windows: [{ x: 5, w: 2, view: 'roofs', frame: '#f1ece0', curtain: '#e9dcc0' }], doors: [{ side: 'bottom', at: 5, w: 1 }] }, m.rand, m.grid);
    m.put(G.prop('bed', { c: '#9fb7a9' }), 2.1, 6, { id: 'bed', dy: 0 }); m.put(G.prop('bed', { c: '#c9b28a' }), 2.1, 8, { dy: 0 });
    m.put(G.prop('clothtable', {}), 5, 4, { id: 'cloth', dy: 2 });
    m.put('barberchair', 11.2, 6, { id: 'chair', dy: 2 }); m.put(G.prop('shelf', { w: 24, h: 30, seed: 5 }), 12.2, 3, { dy: 6 });
    m.put('bagrow', 8.2, 4, { dy: -2 }); m.put(G.prop('rug', { w: 48, h: 26, a: C.teal3, b: C.cream, c: C.gold2 }), 6.4, 7, { dy: 0 });
    m.lamps.push({ x: 8 * T, y: 5.5 * T, r: 84, col: 'rgba(255,205,140,.9)', night: true });
    m.spot('door', 7, 8, 'up'); m.spot('start', 7, 7.4, 'up'); m.spot('chair_d', 10.4, 6.4, 'right'); m.spot('barber', 12.7, 6.2, 'left'); m.spot('cloth_d', 5.9, 5.1, 'up');
    m.spot('g1', 8.6, 5.4, 'down'); m.spot('g2', 9.6, 7.6, 'left'); m.spot('g3', 4.6, 7.2, 'right');
    m.warp(7, 9, 1, 1, { map: 'hj_lodging', spot: 'door' }, { id: 'out', when: () => false }); m.grid.set(7, 9, 0);
    return G.world.add(m);
  };

  const open = (id, name, seed, paint) => { const m = new G.GameMap(id, 24, 14, { name, outdoor: true, ch: 'hajj', seed }); paint(m, m.pen, m.rand, m.W); return G.world.add(m); };

  G.buildHjMina = () => open('hj_mina', 'The Mina camp', 123, (m, p, r, W) => {
    GT.sand(p, 0, 0, W, m.H, r, 'dark'); p.r(0, 0, W, 2 * T, '#e6d2a6'); slopes(p, W, 0, 2 * T, ['#b79a72', '#a3855f']);
    for (const y of [6, 10]) { p.r(0, y * T + 6, W, 2 * T, '#e4cf9c'); p.spk(0, y * T + 6, W, 2 * T, '#d3b06c', .04, r); }
    m.walk(0, 6, 24, 2); m.walk(0, 10, 24, 3); m.walk(11, 8, 2, 2);
    for (let i = 0; i < 6; i++) { m.put(G.prop('tent', {}), .4 + i * 4, 5, { dy: 4 }); if (i !== 2) m.put(G.prop('tent', { open: i === 3 }), .4 + i * 4, 9, { dy: 6, id: i === 3 ? 'ourtent' : undefined }); }
    for (let i = 0; i < 5; i++) m.put(G.prop('tent', {}), 2.4 + i * 4, 2, { dy: 4, shadow: false });
    m.put('bagrow', 14.9, 10, { dy: 6 }); m.put('lantern', 16.9, 10, { dy: 6 }); m.put(G.prop('sleepmat', {}), 13.2, 11, { dy: 2, solid: false });
    m.spot('start', 1.4, 11.2, 'right'); m.spot('group', 13.9, 10.9, 'left'); m.spot('g1', 15.2, 11.3, 'left'); m.spot('g2', 16.2, 10.6, 'down'); m.spot('g3', 14.9, 12, 'up');
    m.places = [{ id: 'tent', name: 'The group’s tent', x: 14, y: 9 }];
  });

  G.buildHjArafah = () => open('hj_arafah', 'The plain of ʿArafah', 124, (m, p, r, W) => {
    GT.sand(p, 0, 0, W, m.H, r); p.r(0, 0, W, 3 * T, '#ead9b4'); slopes(p, W, 4, 2.6 * T, ['#c9b28a', '#b79a72', '#a3855f']);
    for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = 3.4 * T + (i * 7) % 14; p.r(x, y, 5, 3, '#f6f1e4').p(x + 2, y - 1, '#f6f1e4'); }   // far tents
    for (let i = 0; i < 18; i++) p.r((i * 97) % W, 5 * T + (i * 41) % (8 * T), 3, 2, '#a89a6a');
    m.walk(0, 5, 24, 9);
    m.put('canopy', 10.4, 8, { id: 'canopy', dy: 6 }); m.put(G.prop('sleepmat', { c: '#b9553a' }), 10.8, 8, { dy: 8, solid: false }); m.put(G.prop('sleepmat', { c: '#3f9a8a' }), 12.4, 8, { dy: 8, solid: false });
    m.put('canopy', 2.2, 7, { dy: 0 }); m.put('canopy', 18.6, 6, { dy: 6 }); m.put('bagrow', 13.9, 8, { dy: 4 });
    m.spot('start', 11.6, 12.6, 'up'); m.spot('group', 11.8, 9.6, 'up'); /* v1.2: a step further from Omar and Yasin, so beside the marker the prompt is still the group’s */ m.spot('g1', 10.9, 8.4, 'down'); m.spot('g2', 12.9, 8.5, 'down'); m.spot('g3', 14.4, 9.3, 'left'); m.spot('far1', 3.4, 7.4, 'down'); m.spot('far2', 19.9, 7, 'down');
  });

  G.buildHjMuzdalifah = () => open('hj_muzdalifah', 'Muzdalifah, under the open sky', 125, (m, p, r, W) => {
    GT.sand(p, 0, 0, W, m.H, r, 'dark'); p.r(0, 0, W, 3 * T, '#cbb98e'); slopes(p, W, 6, 2.2 * T, ['#a3855f', '#8f7452']);
    m.walk(0, 5, 24, 9);
    for (const [x, y, c] of [[8.4, 8, '#8fa7b8'], [10, 8, '#b9553a'], [11.6, 8, '#3f9a8a'], [13.2, 8, '#dfa94f'], [3, 7, '#8fa7b8'], [4.6, 7, '#7a5a8a'], [18, 9, '#3f9a8a'], [19.6, 9, '#b9553a'], [5, 11, '#dfa94f'], [16.4, 11.6, '#8fa7b8']]) m.put(G.prop('sleepmat', { c }), x, y, { dy: 0, solid: false });
    m.put('lantern', 10.9, 9, { id: 'lamp', dy: 2 }); m.put('lantern', 3.9, 8, { dy: 0 }); m.put('lantern', 18.9, 10, { dy: 0 }); m.put('bagrow', 14.9, 8, { dy: 2 });
    m.spot('start', 11.4, 12.4, 'up'); m.spot('group', 11.2, 9.9, 'up'); m.spot('g1', 9, 8.3, 'down'); m.spot('g2', 12.2, 8.3, 'down'); m.spot('g3', 13.8, 8.3, 'down'); m.spot('mat_d', 10.6, 8.3, 'down');
  });

  G.buildHjJamarat = () => open('hj_jamarat', 'The Jamarat, Mina', 126, (m, p, r, W) => {
    p.r(0, 0, W, m.H, '#cfc3aa'); p.r(0, 0, W, 3 * T, '#e6d2a6'); slopes(p, W, 2, 2.4 * T, ['#b79a72', '#a3855f']);
    GT.slabs(p, 0, 4 * T, W, 10 * T, r); m.walk(0, 7, 24, 6);
    p.r(0, 4 * T, W, 3, '#b9ae96');
    [3.2, 10.9, 18.6].forEach((x, i) => m.put('jamrah', x, 7, { id: 'j' + (i + 1), dy: 6 }));
    m.put(G.prop('rail', { w: 380 }), .1, 13, { dy: 4 });
    m.spot('start', 1.2, 10.6, 'right'); m.spot('j1', 4.2, 9.6, 'up'); m.spot('j2', 11.9, 9.6, 'up'); m.spot('j3', 19.6, 9.6, 'up'); m.spot('g1', 2.4, 11.6, 'right'); m.spot('g2', 1.6, 12.2, 'right'); m.spot('g3', 3.2, 12.3, 'right');
    m.places = [{ id: 'j1', name: 'The first Jamrah', x: 4.2, y: 6 }, { id: 'j2', name: 'The middle Jamrah', x: 11.9, y: 6 }, { id: 'j3', name: 'Jamrat al-ʿAqabah', x: 19.6, y: 6 }];
  });

  G.buildHjHady = () => open('hj_hady', 'The distribution yard, Mina', 127, (m, p, r, W) => {
    GT.sand(p, 0, 0, W, m.H, r, 'dark'); p.r(0, 0, W, 4 * T, '#e3dac4'); for (let x = 0; x < W; x += 40) p.vl(x, 0, 4 * T, '#cfc3aa'); p.r(0, 4 * T - 4, W, 4, '#b9ae96');
    GT.slabs(p, 2 * T, 5 * T, 20 * T, 8 * T, r); m.walk(1, 5, 22, 8);
    m.put(G.prop('parceltable', { n: 9 }), 6.4, 7, { id: 'ptable', dy: 2 }); m.put(G.prop('parceltable', { n: 0 }), 15.4, 7, { id: 'rtable', dy: 2 });
    m.put('canopy', 6.9, 6, { dy: -2, solid: false }); m.put(G.prop('crate', { kind: 'empty' }), 3.2, 8, { dy: 0 }); m.put(G.prop('crate', { kind: 'empty' }), 20.4, 8, { dy: 0 }); m.put('lamp', 12.4, 6, { dy: 0 });
    m.spot('start', 12, 11.8, 'up'); m.spot('table_d', 8.4, 8.4, 'up'); m.spot('worker', 8.2, 6.4, 'down'); m.spot('give_d', 17.4, 8.4, 'up'); m.spot('helper', 17.3, 6.4, 'down'); m.spot('g1', 10.8, 11, 'up'); m.spot('g2', 13.4, 11.2, 'up'); m.spot('g3', 14.6, 10.4, 'left');
  });
})();

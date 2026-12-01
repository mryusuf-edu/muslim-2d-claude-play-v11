'use strict';
/* Madinah (age 27): the Palm Grove quarter with its two walks to the neighbourhood masjid, the apartment, the masjid. Original layout.
   The masjid here is an invented neighbourhood masjid. The Prophet's Mosque is not depicted. */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  const flag = { sw: 16, sh: 16, cols: ['#e6d9bd', '#dfd0b0', '#ead9b4', '#e2cfa6'] };

  G.buildMadStreet = function () {
    const m = new G.GameMap('mad_street', 60, 30, { name: 'The Palm Grove quarter', outdoor: true, ch: 'madinah', seed: 81 });
    const p = m.pen, r = m.rand, W = m.W;
    GT.sand(p, 0, 0, W, m.H, r);
    // the grove floor, with three irrigation channels
    p.r(12 * T, 2 * T, 30 * T, 12 * T, '#c7a468'); p.spk(12 * T, 2 * T, 30 * T, 12 * T, '#b38e56', .08, r).spk(12 * T, 2 * T, 30 * T, 12 * T, C.green3, .015, r);
    for (const y of [4.6, 8.6, 12.6]) p.r(12 * T, y * T, 30 * T, 3, C.water3).hl(12 * T, y * T, 30 * T, C.water1);
    const path = (tx, ty, tw, th) => { GT.sand(p, tx * T, ty * T, tw * T, th * T, r); m.walk(tx, ty, tw, th); };
    path(0, 9, 12, 2); path(10, 6, 2, 17); path(11, 6, 23, 2); path(25, 6, 2, 6); path(25, 10, 17, 2);
    GT.plaza(p, 41 * T, 10 * T, 19 * T, 4 * T, r); m.walk(41, 10, 19, 4);
    GT.slabs(p, 41 * T, 14 * T, 3 * T, 6 * T, r, flag); m.walk(41, 14, 3, 6);
    GT.slabs(p, 8 * T, 20 * T, 36 * T, 3 * T, r, flag); m.walk(8, 20, 36, 3);
    p.r(8 * T, 20 * T, 36 * T, 3 * T, 'rgba(60,35,45,.10)'); // the lane is shaded
    for (let x = 12 * T; x < 41 * T; x += 26) p.r(x, 20 * T + 2, 14, 3 * T - 4, 'rgba(60,35,45,.06)');

    const F = G.facade, sh = C.green3;
    m.put(F({ tw: 9, floors: 2, roof: 3, wall: 'cream', seed: 101, ground: [{ t: 'win', x: .8, col: sh }, { t: 'lantern', x: 3.25 }, { t: 'door', x: 4, kind: 'arch', col: C.wood3 }, { t: 'win', x: 6.6, col: sh, box: true }],
      upper: [[{ x: .8, col: sh }, { x: 3.4, kind: 'mash' }, { x: 6.6, col: sh }]], roofItems: [{ t: 'tank', x: 1, y: 1 }, { t: 'laundry', x: 3.4, y: 1.6, w: 4 }] }), 1, 8, { id: 'b_home' });
    m.put(F({ tw: 8, floors: 2, roof: 3, wall: 'ochre', seed: 102, ground: [{ t: 'door', x: .8, kind: 'shop', w: 3, goods: ['#5a2f1e', '#7a3f22', '#8a4a26'] }, { t: 'win', x: 5.4, col: sh }], awning: { x: .5, w: 3.8, c1: C.green3, c2: C.cream },
      upper: [[{ x: 1, col: sh }, { x: 4, col: sh, box: true }, { x: 6.2, kind: 'mash' }]], roofItems: [{ t: 'pots', x: 1, y: 2, n: 4 }] }), 13, 19, { id: 'b_dates' });
    m.put(F({ tw: 8, floors: 2, roof: 3, wall: 'rose', seed: 103, ground: [{ t: 'door', x: .8, kind: 'shop', w: 3 }, { t: 'door', x: 5.4, kind: 'wood', col: C.teal4 }], awning: { x: .5, w: 3.8, c1: C.blue3, c2: C.cream },
      upper: [[{ x: 1, col: C.blue3 }, { x: 3.6, col: C.blue3 }, { x: 6, col: C.blue3, box: true }]], roofItems: [{ t: 'laundry', x: 1, y: 1.4, w: 4 }, { t: 'dish', x: 6, y: 1 }] }), 22, 19, { id: 'b_cloth' });
    m.put(F({ tw: 9, floors: 2, roof: 3, wall: 'lime', seed: 104, ground: [{ t: 'win', x: .8, col: C.terra2 }, { t: 'door', x: 4.6, kind: 'shop', w: 3.4, goods: [C.terra1, C.ochre2, C.cream] }], awning: { x: 4.2, w: 4.4, c1: C.red1, c2: C.white },
      upper: [[{ x: 1, col: C.terra2 }, { x: 3.6, kind: 'mash' }, { x: 6.6, col: C.terra2 }]], roofItems: [{ t: 'tank', x: 6, y: 1 }] }), 31, 19, { id: 'b_last' });
    m.put(F({ tw: 13, floors: 2, roof: 3, wall: 'white', seed: 105, parapet: 'crenel',
      ground: [{ t: 'win', x: 1, kind: 'arch', glass: C.teal2 }, { t: 'win', x: 3, kind: 'arch', glass: C.gold2 }, { t: 'lantern', x: 4.75 }, { t: 'door', x: 5.6, kind: 'masjid' }, { t: 'lantern', x: 7.9 }, { t: 'win', x: 9, kind: 'arch', glass: C.gold2 }, { t: 'win', x: 11, kind: 'arch', glass: C.teal2 }],
      upper: [[{ x: 1, kind: 'arch', glass: C.gold2 }, { x: 3, kind: 'arch', glass: C.teal2 }, { x: 9, kind: 'arch', glass: C.teal2 }, { x: 11, kind: 'arch', glass: C.gold2 }]],
      sign: { x: 5.15, w: 2.6, h: 13, y: 46, text: 'مَسْجِدٌ', size: 9, col: C.green4, ink: '#fff9ea', word: 'masjid' } }), 44, 9, { id: 'b_masjid' });
    m.put(G.minaret(), 57.6, 9, { id: 'minaret' });
    const door = (px, py, w, to, o) => { m.grid.rect(px, py, w, 14, 0); m.warps.push(Object.assign({ x: px, y: py, w, h: 9, to }, o || {})); };
    door(80, 130, 16, { map: 'mad_home', spot: 'door' }, { id: 'home' });
    door(796, 144, 24, { map: 'mad_masjid', spot: 'door' }, { id: 'masjid', pushY: 6 });

    for (const [x, s] of [[12.2, 3], [16.2, 5], [20.2, 8], [29.4, 6], [36.6, 4], [39.6, 9]]) m.put(G.prop('palm', { seed: s }), x, 5, { shadow: false });
    for (const [x, s] of [[12.2, 7], [16.2, 2], [20.2, 9], [28.6, 3], [32.4, 5], [36.2, 8]]) m.put(G.prop('palm', { seed: s }), x, 9, {});
    for (const [x, s] of [[12.4, 4], [16.4, 6], [20.4, 3], [24.4, 9], [28.4, 2], [32.4, 7], [36.4, 5]]) m.put(G.prop('palm', { seed: s }), x, 13, {});
    m.put('splitpalm', 23.2, 5, { id: 'splitpalm' });
    m.put('well', 32.6, 7, { id: 'well', dy: -8 });
    m.put('datestall', 16.6, 20, { id: 'datestall', dy: 2 }); m.put(G.prop('stall', { stock: 2 }), 25.4, 20, { dy: 0 }); m.put(G.prop('crate', { kind: 'empty' }), 30.2, 20, { dy: -2 }); m.put(G.prop('sack', {}), 38.4, 20, { dy: -2 });
    m.put('lamp', 12.4, 20, { dy: 2 }); m.put('lamp', 30.6, 22, { dy: 6 }); m.put('lamp', 43.4, 13, { dy: 4 }); m.put('lamp', 58.2, 13, { dy: 4 }); m.put('lamp', 9.4, 9, { dy: 0 });
    m.put(G.prop('bench', { stone: true }), 53.4, 13, { id: 'bench', dy: 0 }); m.put(G.prop('pot', { k: 2 }), 47, 10, { dy: -4 }); m.put(G.prop('pot', { k: 2 }), 52.6, 10, { dy: -4 });
    m.put(G.gardenWall({ tw: 60, wall: 'cream', seed: 7, vines: [{ x: 6, w: 4 }, { x: 22, w: 5, col: '#e85fa0' }, { x: 40, w: 4 }, { x: 52, w: 4, col: '#e85fa0' }] }), 0, 24);
    for (const [x, s] of [[4, 3], [18, 6], [33, 8], [47, 5], [56, 2]]) m.put(G.prop('palm', { seed: s }), x, 28, { shadow: false });
    m.spot('arrive', 5.4, 9.6, 'down'); m.spot('from_home', 5, 9.2, 'down'); m.spot('salih_home', 7.6, 9.9, 'left');
    m.spot('grove_in', 12, 6.6, 'right'); m.spot('salih_palm', 24.2, 6.7, 'right'); m.spot('palm_turn', 25.5, 7.4, 'down'); m.spot('well_spot', 31.4, 6.8, 'right'); m.spot('grove_out', 40, 10.6, 'right');
    m.spot('fore', 44, 11.4, 'right'); m.spot('salih_door', 48.4, 10.9, 'right'); m.spot('masjid_front', 50, 11.2, 'up'); m.spot('from_masjid', 50, 10.6, 'down'); m.spot('wait_d', 48.2, 11.9, 'left');
    m.spot('lane_w', 12, 21, 'right'); m.spot('salih_lane', 22.6, 21.3, 'left'); m.spot('awning', 38.6, 21.4, 'right'); m.spot('passage', 42, 17, 'up'); m.spot('bakr', 19.8, 20.7, 'down'); m.spot('zayd', 19, 7, 'down'); m.spot('salih_stall', 18.2, 21.6, 'up');
    m.zone(0, 9, 1, 2, { label: 'The road to the university', act: async () => { await G.ui.say(G.player, 'Lectures are that way, and the long road to the Haram. This quarter is where we live.', { thought: true }); } });
    m.places = [{ id: 'home', name: 'The apartment', x: 5.5, y: 7.6 }, { id: 'grove', name: 'The date grove', x: 18, y: 5 }, { id: 'palm', name: 'The split palm', x: 25.5, y: 5.4 }, { id: 'lane', name: 'The shaded lane', x: 24, y: 19.4 }, { id: 'awning', name: 'The last awning', x: 37.5, y: 19.4 }, { id: 'masjid', name: 'The neighbourhood masjid', x: 50.6, y: 8.6 }];
    return G.world.add(m);
  };

  G.buildMadHome = function () {
    const m = G.familyRoom('mad_home', 'The apartment by the grove', 'madinah', 83, { wall: 'white', floor: 'cement', fo: { a: '#f2ead2', b: '#9fb7a9', c: '#dfa94f' }, curtain: '#d9c9e0', view: 'leaves', out: { map: 'mad_street', spot: 'from_home' } });
    m.put(G.prop('rug', { w: 64, h: 36, a: C.terra2, b: C.cream, c: C.teal3 }), 4.6, 8, { dy: -8 });
    m.put(G.prop('floorcloth', {}), 5.3, 7, { id: 'meal', dy: 2, solid: false });
    m.put('kitchen', 2.6, 4, { id: 'counter', dy: -2 });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 12 }), 8.6, 3, { id: 'shelf', dy: 4 });
    m.put(G.prop('bed', { c: C.teal2 }), 11, 6, { id: 'bed', dy: 0 });
    m.put('basin', 12.3, 8, { id: 'basin', dy: -2 });
    m.put(G.prop('suitcase', {}), 9.9, 8, { id: 'cases', dy: -2 });
    m.spot('maryam', 4.6, 5.4, 'down'); m.spot('maryam_meal', 4.8, 7.1, 'right'); m.spot('sami', 7.4, 5.6, 'down'); m.spot('sami_meal', 6.6, 8, 'up'); m.spot('meal_d', 8.5, 7.1, 'left'); m.spot('bedside', 10.3, 6.4, 'right'); m.spot('basin', 11.6, 8.1, 'right');
    return G.world.add(m);
  };

  /* drawn with the qiblah at the top, like the other prayer halls */
  G.buildMadMasjid = function () {
    const m = new G.GameMap('mad_masjid', 24, 15, { name: 'The neighbourhood masjid', outdoor: false, ch: 'madinah', seed: 84, up: 'Qiblah' });
    const p = m.pen;
    G.paintRoom(p, { x: 2, y: 5, w: 5, h: 6, floor: 'zellige', wall: 'white', dado: '#2c7d7a', doors: [{ side: 'bottom', at: 1, w: 1, mat: '#6b4a5e' }, { side: 'right', at: 3, w: 2 }] }, m.rand, m.grid);
    m.wins = G.paintRoom(p, { x: 9, y: 4, w: 13, h: 8, floor: 'carpet', fo: { dir: 'up', base: '#8a3d3a', dark: '#6f2f30', line: '#e3c77a', lite: '#a04a44' }, wall: 'white', dado: '#e3d3ac', face: 'E',
      windows: [{ x: 1.5, w: 2, kind: 'arch', frame: C.wood4 }, { x: 9.5, w: 2, kind: 'arch', frame: C.wood4 }], doors: [{ side: 'left', at: 4, w: 2 }] }, m.rand, m.grid);
    GT.slabs(p, 7 * T, 8 * T, 2 * T, 2 * T, m.rand); m.walk(7, 8, 2, 2);
    p.r(7 * T, 8 * T - 4, 2 * T, 4, C.plum).r(7 * T, 10 * T, 2 * T, 4, C.plum);
    const mx = 15 * T;
    p.r(mx - 2, 2 * T - 2, 20, 34, C.wood4); p.r(mx, 2 * T, 16, 32, '#2c7d7a'); p.ell(mx + 7.5, 2 * T + 2, 8, 6, '#2c7d7a');
    p.r(mx + 3, 2 * T + 6, 10, 26, '#1d5661'); p.ell(mx + 7.5, 2 * T + 8, 5, 4, '#1d5661'); p.r(mx + 6, 2 * T + 12, 4, 10, C.gold2);
    m.put(G.prop('minbar', {}), 16.6, 4, { dy: 10 });
    m.put(G.prop('shelf', { w: 28, h: 34, kind: 'mushaf', seed: 3 }), 9.3, 4, { dy: 2, id: 'mushaf' });
    m.put(G.prop('shoerack', { w: 26 }), 2.1, 6, { dy: 6 });
    m.put(G.tapBlock(C.teal3, C.gold2), 5.85, 7, { id: 'taps', dy: -4 });
    m.put('stool', 4.75, 6, { dy: 6, solid: false });
    m.lamps.push({ x: 15.5 * T, y: 8 * T, r: 130, col: 'rgba(255,220,165,.95)', always: true, a: .7 }, { x: 4.5 * T, y: 8 * T, r: 70, col: 'rgba(235,240,235,.9)', always: true, a: .6 });
    m.spot('door', 3, 10, 'up'); m.spot('tap', 4.9, 6.2, 'right'); m.spot('tap_wait', 4.4, 8.4, 'up'); m.spot('hall_in', 10, 8.6, 'right'); m.spot('imam', 15.4, 4.9, 'up');
    [12.9, 13.9, 14.9, 15.9, 16.9].forEach((x, i) => m.spot('row' + i, x, 6.6, 'up'));
    m.warp(3, 11, 1, 1, { map: 'mad_street', spot: 'from_masjid' }, { id: 'out' }); m.grid.set(3, 11, 0);
    return G.world.add(m);
  };
})();

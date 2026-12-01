'use strict';
/* Palm Lane, Egypt: the street, Daniel's room, Hassan's shop, the classroom and the masjid. Original layout. */
(function () {
  const C = G.C, T = 16, GT = G.ground;

  /* rooftops seen from above, used behind the street fronts */
  function roofscape(p, x, y, w, h, rand) {
    p.r(x, y, w, h, '#bfae8c');
    let yy = y;
    while (yy < y + h) {
      const bh = 40 + Math.floor(rand() * 40); let xx = x;
      while (xx < x + w) {
        const bw = 56 + Math.floor(rand() * 72), col = ['#d3c4a2', '#d9cbaa', '#cdbb98', '#d6c29a', '#c9b792', '#dccfb2'][Math.floor(rand() * 6)];
        const x1 = Math.min(x + w, xx + bw), y1 = Math.min(y + h, yy + bh);
        p.r(xx, yy, x1 - xx, y1 - yy, col); p.spk(xx, yy, x1 - xx, y1 - yy, G.dk(col, .12), .05, rand);
        p.r(xx, yy, x1 - xx, 3, G.lt(col, .35)).r(xx, yy, 3, y1 - yy, G.lt(col, .3)).hl(xx, y1 - 1, x1 - xx, G.dk(col, .3)).vl(x1 - 1, yy, y1 - yy, G.dk(col, .3)).hl(xx + 3, yy + 3, x1 - xx - 4, 'rgba(0,0,0,.10)');
        const it = rand();
        if (x1 - xx > 40 && y1 - yy > 30) {
          const ix = xx + 8 + Math.floor(rand() * (x1 - xx - 30)), iy = yy + 8 + Math.floor(rand() * (y1 - yy - 26));
          if (it < .25) { p.r(ix, iy + 2, 15, 7, C.grey2).ell(ix + 7, iy + 2, 7, 3, C.grey1).ell(ix + 7, iy + 9, 7, 3, C.grey4); }
          else if (it < .45) { p.ell(ix + 6, iy + 6, 6, 5, C.grey3).ell(ix + 5, iy + 5, 5, 4, C.grey1); }
          else if (it < .7) { p.hl(ix, iy + 2, 30, C.grey5); for (let k = 0; k < 4; k++) p.r(ix + 2 + k * 7, iy + 3, 5, 6 + (k % 2), [C.white, C.blue2, C.red1, C.teal2][k]); }
          else if (it < .85) { for (let k = 0; k < 3; k++) { p.r(ix + k * 8, iy + 5, 5, 5, C.terra2); p.ell(ix + k * 8 + 2, iy + 3, 3, 3, C.green3); } }
        }
        xx = x1;
      }
      yy += bh;
    }
  }

  G.buildEgyptStreet = function () {
    const m = new G.GameMap('egypt_street', 66, 32, { name: 'Palm Lane', outdoor: true, ch: 'egypt', seed: 11 });
    const p = m.pen, r = m.rand, W = m.W;
    roofscape(p, 0, 0, W, 18 * T, r);
    // school courtyard and alley
    GT.slabs(p, 14 * T, 5 * T, 21 * T, 5 * T, r, { sw: 16, sh: 16, cols: ['#e6d9bd', '#dfd0b0', '#ead9b4', '#e2cfa6'] });
    p.r(14 * T, 5 * T, 21 * T, 3, 'rgba(60,35,45,.15)');
    GT.slabs(p, 22 * T, 10 * T, 3 * T, 8 * T, r, { sw: 16, sh: 16, cols: ['#e0d2b2', '#d9caa8', '#e4d3ac', '#dcc9a0'] });
    p.r(22 * T, 10 * T, 5, 8 * T, 'rgba(60,35,45,.20)').r(25 * T - 3, 10 * T, 3, 8 * T, 'rgba(60,35,45,.10)').r(22 * T, 10 * T, 3 * T, 8 * T, 'rgba(60,35,45,.07)');
    // street
    GT.sand(p, 0, 19 * T, W, 6 * T, r);
    GT.sand(p, 0, 20 * T + 6, 42 * T, 3 * T + 4, r, 'dark');
    for (let i = 0; i < 34; i++) { const x = Math.floor(r() * (41 * T)), y = 20 * T + 8 + Math.floor(r() * (3 * T)); p.r(x, y, 10 + r() * 18, 1, 'rgba(155,116,68,.25)'); }
    for (let i = 0; i < 12; i++) { const x = Math.floor(r() * (40 * T)), y = 19 * T + 4 + Math.floor(r() * (5 * T + 6)); p.r(x, y, 9, 5, C.stone2).hl(x, y, 9, C.stone1).hl(x, y + 4, 9, C.stone4); }
    GT.slabs(p, 0, 18 * T, W, T, r);
    GT.slabs(p, 0, 25 * T, W, T, r);
    p.hl(0, 19 * T - 1, W, C.stone4).hl(0, 25 * T, W, C.stone4);
    GT.plaza(p, 42 * T, 18 * T, 24 * T, 8 * T, r);
    p.r(42 * T - 2, 19 * T, 2, 6 * T, C.stone4);
    p.r(0, 25 * T + 9, W, 7, 'rgba(60,35,45,.14)');
    // garden beyond the wall
    GT.grass(p, 0, 26 * T, W, 6 * T, r);
    for (let i = 0; i < 9; i++) GT.dirt(p, Math.floor(r() * 60) * T, 29 * T + Math.floor(r() * 2) * T, 30 + r() * 30, 8, r);
    m.walk(0, 18, 66, 8); m.walk(14, 5, 21, 5); m.walk(22, 10, 3, 8);

    const F = G.facade, sh = C.teal3;
    const bld = (o, tx, by) => m.put(F(o), tx, by == null ? 17 : by, { id: o.id });
    bld({ id: 'b_west', tw: 4, floors: 2, roof: 4, wall: 'lime', seed: 21, ground: [{ t: 'win', x: .5, col: C.green3 }, { t: 'door', x: 2.3, kind: 'wood', col: C.wood4 }], upper: [[{ x: .5, col: C.green3 }, { x: 2.5, col: C.green3, box: true }]], roofItems: [{ t: 'tank', x: 1, y: 1 }, { t: 'pots', x: .6, y: 2.6, n: 3 }] }, 0);
    bld({ id: 'b_home', tw: 10, floors: 3, roof: 3, wall: 'rose', seed: 22,
      ground: [{ t: 'win', x: .7, col: sh }, { t: 'lantern', x: 2.75 }, { t: 'door', x: 3.5, kind: 'arch', col: C.wood3 }, { t: 'win', x: 5.7, col: sh }, { t: 'win', x: 8, col: sh, box: true }],
      upper: [[{ x: .8, col: sh, box: true }, { x: 3.5, col: sh }, { t: 'balcony', x: 2.9, w: 2.3, clothes: true }, { x: 6.2, col: sh }, { x: 8.4, col: sh, box: true }], [{ x: .8, kind: 'mash' }, { x: 3.5, col: sh }, { x: 6.2, col: sh, box: true }, { x: 8.4, col: sh }]],
      roofItems: [{ t: 'laundry', x: .8, y: .7, w: 4 }, { t: 'tank', x: 6, y: .5 }, { t: 'dish', x: 8.3, y: 1.3 }, { t: 'pots', x: 5.4, y: 2, n: 2 }] }, 4);
    bld({ id: 'b_bakery', tw: 8, floors: 2, roof: 4, wall: 'ochre', seed: 23,
      ground: [{ t: 'door', x: 1, kind: 'serve', w: 3 }, { t: 'door', x: 5.6, kind: 'wood', col: C.wood4 }, { t: 'pipe', x: 7.55 }], awning: { x: .6, w: 3.8, c1: C.terra1, c2: C.cream },
      upper: [[{ x: 1, col: C.green3 }, { x: 3.4, col: C.green3, box: true }, { x: 5.9, col: C.green3 }]], roofItems: [{ t: 'chimney', x: 5.6, y: 1.6 }, { t: 'pots', x: .8, y: 2.8, n: 4 }, { t: 'vent', x: 2, y: .9 }] }, 14);
    bld({ id: 'b_shop', tw: 10, floors: 2, roof: 4, wall: 'cream', seed: 24,
      ground: [{ t: 'door', x: .8, kind: 'shop', w: 3 }, { t: 'door', x: 4.9, kind: 'wood', col: C.blue3 }, { t: 'win', x: 7.9, kind: 'arch', glass: C.teal2 }], awning: { x: 6.3, w: 3.5, c1: C.blue3, c2: C.cream },
      sign: { x: .5, w: 5.8, h: 15, text: 'كِتَابٌ · قَلَمٌ · دَفْتَرٌ', size: 8.5, col: '#1d5661', ink: '#fff3cf' },
      upper: [[{ x: .8, col: C.blue3 }, { x: 3, kind: 'mash' }, { x: 5.6, col: C.blue3, box: true }, { x: 8, col: C.blue3 }]], roofItems: [{ t: 'loft', x: 1, y: 1.2 }, { t: 'laundry', x: 4.4, y: 2, w: 4 }, { t: 'tank', x: 8.2, y: .6 }] }, 25);
    bld({ id: 'b_narrow', tw: 3, floors: 2, roof: 4, wall: 'teal', seed: 25, ground: [{ t: 'door', x: 1, kind: 'wood', col: C.terra3 }], upper: [[{ x: .95, kind: 'mash' }]], roofItems: [{ t: 'pots', x: .4, y: 2.2, n: 3 }] }, 35);
    bld({ id: 'b_fathi', tw: 4, floors: 3, roof: 3, wall: 'lime', seed: 26, ground: [{ t: 'door', x: 1.2, kind: 'arch', col: C.green4 }, { t: 'vine', x: 2.7, w: 1.2, seed: 9 }], upper: [[{ x: .4, col: C.green3 }, { x: 2.6, col: C.green3, box: true }], [{ x: 1.4, kind: 'mash' }]], roofItems: [{ t: 'dish', x: .6, y: 1 }, { t: 'laundry', x: 1.2, y: 1.9, w: 2.5 }] }, 38);
    bld({ id: 'b_masjid', tw: 13, floors: 2, roof: 4, wall: 'lime', seed: 27, parapet: 'crenel',
      ground: [{ t: 'win', x: 1, kind: 'arch', glass: C.teal2 }, { t: 'win', x: 3, kind: 'arch', glass: C.gold2 }, { t: 'lantern', x: 4.75 }, { t: 'door', x: 5.6, kind: 'masjid' }, { t: 'lantern', x: 7.9 }, { t: 'win', x: 9, kind: 'arch', glass: C.gold2 }, { t: 'win', x: 11, kind: 'arch', glass: C.teal2 }],
      upper: [[{ x: 1, kind: 'arch', glass: C.gold2 }, { x: 3, kind: 'arch', glass: C.teal2 }, { x: 9, kind: 'arch', glass: C.teal2 }, { x: 11, kind: 'arch', glass: C.gold2 }]],
      sign: { x: 5.15, w: 2.6, h: 13, y: 62, text: 'مَسْجِدٌ', size: 9, col: C.red2, ink: '#fff9ea', word: 'masjid' }, roofItems: [{ t: 'dome', x: 4.9, y: .1, r: 20 }] }, 42);
    m.put(G.minaret(), 55.2, 17, { id: 'minaret' });
    bld({ id: 'b_east', tw: 9, floors: 2, roof: 4, wall: 'ochre', seed: 28, ground: [{ t: 'win', x: .8, col: C.blue3 }, { t: 'door', x: 3, kind: 'wood', col: C.teal4 }, { t: 'win', x: 5.4, col: C.blue3, box: true }, { t: 'vine', x: 7, w: 1.8, hf: .8, seed: 5 }], upper: [[{ x: .8, kind: 'mash' }, { x: 3.2, col: C.blue3 }, { x: 5.8, col: C.blue3 }, { t: 'balcony', x: 5.3, w: 2 }]], roofItems: [{ t: 'tank', x: 1, y: 1 }, { t: 'laundry', x: 3, y: .9, w: 4 }, { t: 'pots', x: 6.2, y: 2.7, n: 3 }] }, 57);
    // the language school on the courtyard
    bld({ id: 'b_school', tw: 16, floors: 1, roof: 1, wall: 'white', seed: 29,
      ground: [{ t: 'win', x: .9, kind: 'arch', glass: C.teal2 }, { t: 'win', x: 2.5, kind: 'arch', glass: C.teal2 }, { t: 'door', x: 7, kind: 'arch', col: C.teal3 }, { t: 'win', x: 10.9, kind: 'arch', glass: C.teal2 }, { t: 'win', x: 13.3, kind: 'arch', glass: C.teal2 }, { t: 'vine', x: 14.7, w: 1.2, seed: 2 }],
      sign: { x: 4, w: 2.8, h: 11, y: 27, text: 'ARABIC', size: 5.2, col: C.teal4, ink: '#fff3cf', latin: true }, roofItems: [] }, 16, 4);
    // door thresholds
    const door = (px, py, w, to, o) => { m.grid.rect(px, py, w, 14, 0); m.warps.push(Object.assign({ x: px, y: py, w, h: 9, to }, o || {})); };
    door(120, 274, 16, { map: 'egypt_room', spot: 'door' }, { id: 'home' });
    door(478, 274, 18, { map: 'egypt_shop', spot: 'door' }, { id: 'shop' });
    door(764, 272, 24, { map: 'egypt_masjid', spot: 'door' }, { id: 'masjid' });
    door(368, 66, 16, { map: 'egypt_class', spot: 'door' }, { id: 'school' });
    m.spot('from_home', 8, 18, 'down'); m.spot('from_shop', 30, 18, 'down'); m.spot('from_masjid', 48, 18, 'down'); m.spot('from_school', 23, 5, 'down');
    m.spot('arrive', 3, 21, 'right');

    // south garden wall, palms and trees behind it
    m.put(G.gardenWall({ tw: 66, wall: 'cream', seed: 4, vines: [{ x: 5, w: 3 }, { x: 16, w: 4, col: '#e85fa0' }, { x: 29, w: 3 }, { x: 44, w: 5, col: '#e85fa0' }, { x: 58, w: 3 }] }), 0, 27);
    for (const [x, s] of [[6, 3], [20, 5], [34, 8], [52, 6], [62, 4]]) m.put(G.prop('palm', { seed: s }), x, 29 + (s % 2), { shadow: false });
    for (const [x, s] of [[12, 2], [27, 7], [41, 9], [57, 3]]) m.put(G.prop('tree', { seed: s }), x, 30, { shadow: false });
    for (const [x, f] of [[2, '#e85fa0'], [16, null], [24, C.gold1], [38, null], [47, '#e85fa0'], [60, C.white]]) m.put(G.prop('bush', { seed: x, flower: f }), x, 28);
    m.put(G.prop('cat', { col: C.ochre2 }), 15.2, 26, { dy: -5, id: 'cat' });

    // street furniture
    m.put('lamp', 13.4, 18, { dy: 2 }); m.put('lamp', 34.6, 18, { dy: 2 }); m.put('lamp', 56.6, 18, { dy: 2 }); m.put('lamp', 28, 25, { dy: 4 }); m.put('lamp', 45, 25, { dy: 4 }); m.put('lamp', 63, 25, { dy: 4 });
    m.put(G.prop('chair', {}), 10.3, 18, { id: 'sayyid_chair', dy: -2 });
    m.put(G.prop('pot', { k: 0 }), 6.6, 18, { dy: -2 }); m.put(G.prop('pot', { k: 2 }), 9.2, 18, { dy: -2 }); m.put(G.prop('pot', { k: 1 }), 37.9, 18, { dy: -2 }); m.put(G.prop('pot', { k: 0 }), 41, 18, { dy: -2 });
    m.put(G.prop('pot', { k: 2 }), 46.6, 18, { dy: -2 }); m.put(G.prop('pot', { k: 2 }), 50.3, 18, { dy: -2 });
    // bakery front: racks and a small table
    m.put(G.prop('breadrack', { n: 3 }), 19.3, 18, { id: 'rack', dy: -1 });
    m.put(G.prop('sack', {}), 21, 18, { dy: -3 });
    // stationer's stall under the blue awning
    m.put(G.prop('stall', { stock: 0 }), 31.3, 18, { id: 'stall', dy: -1 });
    m.put(G.prop('crate', { kind: 'empty' }), 25.4, 18, { dy: -1 });
    // shaded water jars
    m.put('zeer', 35.4, 18, { id: 'zeer', dy: 3 });
    // the square
    m.put('planter', 48.4, 23, { id: 'planter', dy: 2 });
    m.put(G.prop('palm', { seed: 12 }), 48.55, 22, { dy: 6, solid: false });
    m.put('juice', 57, 23, { id: 'juicecart' });
    m.put(G.prop('bench', { stone: true }), 62.6, 21, { id: 'bench_e' });
    m.put(G.prop('bench', {}), 43.2, 25, { id: 'bench_s', dy: -6 });
    m.put('bike', 1.2, 18, { dy: 0, id: 'bike_parked' });
    m.pigeons = [];
    for (const [x, y] of [[53.5, 20.4], [54.3, 21], [52.6, 21.2]]) m.pigeons.push(m.put('pigeon', x, y, { flat: false, shadow: false }));
    // bread smoke from the bakery chimney through the morning
    m.draw = function (ctx, cam, time) {
      const min = G.timeMin(); if (min < 300 || min > 700) return;
      for (let i = 0; i < 5; i++) { const t = ((time / 1500) + i / 5) % 1, x = 318 + Math.sin(t * 6 + i) * 3 - cam.x, y = 176 - t * 26 - cam.y; ctx.globalAlpha = (1 - t) * .5; ctx.fillStyle = '#f3ead8'; ctx.fillRect(Math.round(x), Math.round(y), 2 + Math.round(t * 3), 2 + Math.round(t * 2)); }
      ctx.globalAlpha = 1;
    };
    // courtyard
    m.put(G.prop('tree', { seed: 14 }), 29.5, 8, { id: 'court_tree' });
    m.put(G.prop('bench', {}), 16.2, 9, { dy: -8 });
    m.put(G.prop('pot', { k: 1 }), 21.6, 5, { dy: 2 }); m.put(G.prop('pot', { k: 0 }), 25, 5, { dy: 2 });
    // overhead: alley arch and washing line
    m.put(G.archway({ tw: 3 }), 22, 17, { over: true });
    m.put(G.laundryLine({ w: 48 }), 22, 13, { over: true });
    // west edge: the main road is not part of this build
    m.zone(0, 19, 1, 6, { label: 'The main road', act: async () => { await G.ui.say(G.player, 'The main road. The rest of the city is for a later build.', { thought: true }); } });
    m.places = [
      { id: 'home', name: 'Daniel’s building', x: 8, y: 16.5 }, { id: 'bakery', name: 'Bakery', x: 17.5, y: 16.5 }, { id: 'shop', name: 'Hassan’s stationery', x: 30, y: 16.5 },
      { id: 'school', name: 'Language school', x: 23.5, y: 3.4 }, { id: 'masjid', name: 'Masjid', x: 48.5, y: 16.5 }, { id: 'square', name: 'The square', x: 50, y: 23.5 }, { id: 'juice', name: 'Sabri’s juice cart', x: 58.5, y: 23 }, { id: 'zeer', name: 'Water jars', x: 36.5, y: 18 }
    ];
    return G.world.add(m);
  };

  /* --- Daniel's room, third floor. This room is drawn with EAST at the top: morning sun comes through the back wall. --- */
  G.buildEgyptRoom = function () {
    const m = new G.GameMap('egypt_room', 16, 11, { name: 'Daniel’s room', outdoor: false, ch: 'egypt', seed: 31, up: 'E' });
    m.wins = G.paintRoom(m.pen, { x: 2, y: 3, w: 12, h: 6, floor: 'cement', wall: 'rose', face: 'E',
      windows: [{ x: 4, w: 2, view: 'roofs', curtain: '#f1ead8', frame: C.teal3 }, { x: 9, w: 2, view: 'roofs', curtain: '#f1ead8', frame: C.teal3 }],
      doors: [{ side: 'bottom', at: 5, w: 1 }, { side: 'top', at: 2.35, w: 1, leaf: C.teal3 }] }, m.rand, m.grid);
    m.put(G.prop('rug', { w: 52, h: 30 }), 7.4, 7, { dy: -6 });
    m.put(G.prop('bed', { c: C.teal2 }), 2.1, 5, { id: 'bed', dy: 10 });
    m.put(G.prop('desk', { items: 'study', w: 34 }), 5.95, 3, { id: 'desk', dy: 8 });
    m.put(G.prop('chair', { back: true }), 6.6, 4, { dy: 8, solid: false });
    m.put(G.prop('shelf', { w: 30, h: 38, seed: 4 }), 8.6, 3, { id: 'shelf', dy: 4 });
    m.put(G.prop('lowtable', { tea: true }), 11.4, 4, { dy: 6, id: 'teatable' });
    m.put(G.prop('pot', { k: 1 }), 13.05, 3, { dy: 8 });
    m.put(G.prop('stove', {}), 12.9, 8, { dy: -1 });
    m.put(G.prop('mat', { w: 14, c: C.teal3 }), 2.4, 8, { dy: -4 });
    m.lamps.push({ x: 8 * T, y: 5 * T, r: 80, col: 'rgba(255,205,140,.9)', night: true }, { x: 6.9 * T, y: 3.4 * T, r: 34, col: 'rgba(255,225,170,.9)', night: true });
    m.spot('door', 7, 8, 'up'); m.spot('bedside', 4.4, 5, 'left'); m.spot('desk', 6.9, 4.5, 'up'); m.spot('wash', 4.85, 3.2, 'up');
    m.warp(7, 9, 1, 1, { map: 'egypt_street', spot: 'from_home' }, { id: 'out' });
    m.grid.set(7, 9, 0);
    return G.world.add(m);
  };

  /* --- Hassan's shop: the street side (south) is the bottom wall, so daylight enters from below. --- */
  G.buildEgyptShop = function () {
    const m = new G.GameMap('egypt_shop', 18, 11, { name: 'Hassan’s stationery', outdoor: false, ch: 'egypt', seed: 32, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 14, h: 6, floor: 'wood', fo: { cols: ['#d9b27a', '#d3aa70', '#deb983', '#cfa468'], seam: '#a9824f' }, wall: 'cream', dado: '#cfe0cf',
      doors: [{ side: 'bottom', at: 5, w: 1 }, { side: 'top', at: 12.6, w: 1, leaf: C.wood3 }] }, m.rand, m.grid);
    // shopfront glass in the bottom wall, left of the door
    m.pen.r(3 * T, 9 * T + 1, 3 * T + 8, 3, '#bfe3f0').hl(3 * T, 9 * T + 1, 3 * T + 8, '#ffffff');
    m.wins.push({ x: 3 * T, y: 0, w: 3 * T + 8, h: 0, floorY: 9 * T, face: 'S', up: true }, { x: 7 * T, y: 0, w: T, h: 0, floorY: 9 * T, face: 'S', up: true });
    const sh = (kind, tx) => m.put(G.prop('shelf', { w: 42, h: 40, kind: 'empty', seed: tx }), tx, 3, { id: 'shelf_' + kind, dy: 4 });
    sh('kitab', 2.2); sh('qalam', 5.2); sh('daftar', 8.2);
    m.put(G.prop('hooks', { has: ['miftah', 'qalam', 'maqass'] }), 11.05, 2, { id: 'hooks', dy: 0, solid: false });
    m.put(G.prop('counter', { w: 50, items: 'shop' }), 2.2, 7, { id: 'counter', dy: -2 });
    m.put(G.prop('workbench', {}), 12.8, 6, { id: 'bench', dy: 6 });
    m.put(G.prop('stool', {}), 13.6, 7, { dy: 4 });
    m.put(G.prop('sack', { c: '#d9c59a' }), 2.3, 8, { dy: -2 });
    m.lamps.push({ x: 9 * T, y: 5.5 * T, r: 96, col: 'rgba(255,214,150,.95)', always: true, a: .55 }, { x: 4 * T, y: 6 * T, r: 50, col: 'rgba(255,214,150,.9)', night: true });
    m.spot('door', 7, 8, 'up'); m.spot('counter_front', 4, 7.9, 'up'); m.spot('hassan', 3.8, 5.9, 'down'); m.spot('bench', 13.4, 6.9, 'up'); m.spot('hooks', 11.9, 3.2, 'up'); m.spot('store', 15.1, 3.2, 'up');
    m.spot('inspect1', 3.5, 4, 'up'); m.spot('inspect2', 6.5, 4, 'up'); m.spot('inspect3', 9.5, 4, 'up'); m.spot('cust', 6.2, 7.2, 'left');
    m.warp(7, 9, 1, 1, { map: 'egypt_street', spot: 'from_shop' }, { id: 'out' });
    m.grid.set(7, 9, 0);
    return G.world.add(m);
  };

  G.buildEgyptClass = function () {
    const m = new G.GameMap('egypt_class', 18, 12, { name: 'Classroom', outdoor: false, ch: 'egypt', seed: 33, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 14, h: 7, floor: 'cement', fo: { a: '#f2ead2', b: '#7fae9f', c: '#dfa94f' }, wall: 'sage', doors: [{ side: 'bottom', at: 5.5, w: 1 }] }, m.rand, m.grid);
    for (const wx of [3, 12]) { m.pen.r(wx * T, 10 * T + 1, 2 * T, 3, '#bfe3f0').hl(wx * T, 10 * T + 1, 2 * T, '#ffffff'); m.wins.push({ x: wx * T, y: 0, w: 2 * T, h: 0, floorY: 10 * T, face: 'S', up: true }); }
    m.put(G.prop('board', { w: 72 }), 6.75, 2, { id: 'board', dy: -3, solid: false });
    m.put(G.prop('desk', { items: 'teacher', w: 34 }), 2.4, 4, { id: 'tdesk', dy: 2 });
    m.put(G.prop('shelf', { w: 30, h: 38, seed: 7 }), 13.9, 3, { dy: 4 });
    m.put(G.prop('pot', { k: 1 }), 12.6, 3, { dy: 8 });
    for (const [x, y, id] of [[4.2, 6, 'd1'], [9.6, 6, 'd2'], [4.2, 8, 'd3'], [9.6, 8, 'd4']]) m.put('schooldesk', x, y, { id });
    m.lamps.push({ x: 9 * T, y: 6 * T, r: 110, col: 'rgba(255,225,170,.9)', always: true, a: .4 });
    m.signs.push({ x: 8.9 * T + 4, y: 1 * T + 12, text: 'مَا هٰذَا؟', size: 9, ink: '#f3efe2', when: () => G.state && G.state.flags.classBoard });
    m.spot('door', 8, 9, 'up'); m.spot('teacher', 8.8, 3.6, 'down'); m.spot('teacher_desk', 4.4, 3.6, 'down');
    m.spot('seat_yunus', 4.9, 6.75, 'up'); m.spot('seat_daniel', 5.9, 6.75, 'up'); m.spot('seat_x1', 10.2, 6.75, 'up'); m.spot('seat_x2', 11.2, 8.75, 'up'); m.spot('by_seat', 6.9, 7.2, 'left');
    m.warp(7.5, 10, 1, 1, { map: 'egypt_street', spot: 'from_school' }, { id: 'out' });
    m.grid.rect(7.5 * T, 10 * T, T, T, 0);
    return G.world.add(m);
  };

  /* --- the masjid. The prayer hall is drawn with the qiblah at the top; the entry passage turns the visitor. --- */
  G.buildEgyptMasjid = function () {
    const m = new G.GameMap('egypt_masjid', 25, 16, { name: 'The masjid', outdoor: false, ch: 'egypt', seed: 34, up: 'Qiblah' });
    const p = m.pen;
    G.paintRoom(p, { x: 2, y: 5, w: 6, h: 8, floor: 'zellige', wall: 'white', dado: '#2c7d7a', doors: [{ side: 'bottom', at: 1, w: 2, mat: '#6b4a5e' }, { side: 'right', at: 3, w: 2 }] }, m.rand, m.grid);
    m.wins = G.paintRoom(p, { x: 9, y: 4, w: 14, h: 9, floor: 'carpet', fo: { dir: 'up' }, wall: 'white', dado: '#e3d3ac', face: 'E',
      windows: [{ x: 1, w: 2, kind: 'arch', frame: C.wood4 }, { x: 11, w: 2, kind: 'arch', frame: C.wood4 }], doors: [{ side: 'left', at: 4, w: 2 }] }, m.rand, m.grid);
    // passage between the wudu court and the hall
    GT.slabs(p, 8 * T, 8 * T, T, 2 * T, m.rand); m.walk(8, 8, 1, 2);
    p.r(8 * T, 8 * T - 4, T, 4, C.plum).r(8 * T, 10 * T, T, 4, C.plum);
    // mihrab niche on the qiblah wall
    const mx = 15.5 * T;
    p.r(mx - 2, 2 * T - 2, 20, 34, C.wood4); p.r(mx, 2 * T, 16, 32, '#2c7d7a'); p.ell(mx + 7.5, 2 * T + 2, 8, 6, '#2c7d7a');
    for (let i = 0; i < 7; i++) p.r(mx + i * 2.4, 2 * T - 6 + Math.abs(3 - i) * 1.3, 2, 3, i % 2 ? C.terra1 : C.cream);
    p.r(mx + 3, 2 * T + 6, 10, 26, '#1d5661'); p.ell(mx + 7.5, 2 * T + 8, 5, 4, '#1d5661'); p.r(mx + 6, 2 * T + 12, 4, 10, C.gold2).r(mx + 7, 2 * T + 10, 2, 2, C.gold1);
    m.put(G.prop('minbar', {}), 17.1, 4, { dy: 10 });
    m.put(G.prop('shelf', { w: 28, h: 34, kind: 'mushaf', seed: 3 }), 9.3, 4, { dy: 2, id: 'mushaf' });
    m.put(G.prop('pillar', {}), 11.6, 9, { dy: 0 }); m.put(G.prop('pillar', {}), 19.6, 9, { dy: 0 });
    m.put(G.prop('shoerack', { w: 30 }), 2.1, 9, { dy: 6, id: 'shoes' });
    // ablution block in the court: taps on its left face, stools beside it
    const tb = new G.Pen(18, 52);
    tb.r(4, 0, 14, 52, C.teal3).r(4, 0, 14, 3, C.teal1); for (let y = 3; y < 52; y += 6) tb.hl(4, y, 14, C.teal4); for (let x = 8; x < 18; x += 5) tb.vl(x, 3, 49, C.teal4);
    tb.r(0, 6, 4, 44, C.stone4).r(1, 7, 3, 42, '#5a6f78');
    for (const y of [10, 26, 42]) tb.r(2, y, 4, 2, C.gold2).r(1, y + 2, 2, 2, C.gold3);
    m.put({ c: G.outline(tb.c), w: 18, h: 52, solid: [0, 4, 18, 48] }, 5.3, 7, { id: 'taps', dy: -4 });
    for (const [i, y] of [[0, 5], [1, 6], [2, 7]]) m.put('stool', 4.45, y, { id: 'stool' + i, dy: i === 0 ? 2 : i === 1 ? 2 : 2, solid: false });
    m.put(G.prop('pot', { k: 1 }), 2.2, 12, { dy: 0 });
    m.lamps.push({ x: 16 * T, y: 8 * T, r: 120, col: 'rgba(255,220,160,.95)', always: true, a: .5 }, { x: 5 * T, y: 9 * T, r: 70, col: 'rgba(220,240,235,.9)', always: true, a: .4 }, { x: 16 * T, y: 3 * T, r: 44, col: 'rgba(255,214,140,.95)', night: true });
    m.spot('door', 3.5, 12, 'up'); m.spot('tap', 4.35, 6.1, 'right'); m.spot('hall_in', 10, 9, 'right'); m.spot('imam', 16, 4.9, 'up');
    const xs = [12.5, 13.5, 14.5, 15.5, 16.5, 17.5, 18.5];
    xs.forEach((x, i) => m.spot('row' + i, x, 6.3, 'up'));
    xs.forEach((x, i) => m.spot('rowb' + i, x, 8.3, 'up'));
    m.spot('alone', 13.5, 8.3, 'up'); m.spot('shoes', 3.4, 10.2, 'up');
    m.warp(3, 13, 2, 1, { map: 'egypt_street', spot: 'from_masjid' }, { id: 'out' });
    m.grid.set(3, 13, 0); m.grid.set(4, 13, 0);
    return G.world.add(m);
  };
})();

'use strict';
/* Morocco, the old quarter (ages 29 and 31): the home street, the walled family park, the market square,
   the family home, and the circle room in the school. The street runs east into School Lane (maps.js). Original layout. */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  const flag = { sw: 16, sh: 16, cols: ['#e6d9bd', '#dfd0b0', '#ead9b4', '#e2cfa6'] };
  const roofs = (p, r, x0, y0, w, h) => { for (let x = x0; x < x0 + w; x += 96) { const col = ['#e9e2d0', '#e3dac4', '#efe8d8'][Math.round(x / 96) % 3], ww = Math.min(94, x0 + w - x); p.r(x, y0, ww, h, col); p.r(x, y0, ww, 3, '#ffffff').vl(x + ww - 1, y0, h, '#cbbfa6'); p.spk(x, y0, ww, h, '#d8cdb4', .04, r); } };

  G.buildMorTown = function () {
    const m = new G.GameMap('mor_town', 56, 28, { name: 'The old quarter, Morocco', outdoor: true, ch: 'morocco', seed: 91 });
    const p = m.pen, r = m.rand, W = m.W;
    p.r(0, 0, W, m.H, '#cdbb98');
    roofs(p, r, 0, 0, W, 9 * T); roofs(p, r, 26 * T, 13 * T, 2 * T, 13 * T); roofs(p, r, 26 * T, 23 * T, 30 * T, 3 * T);
    // the street
    GT.slabs(p, 0, 9 * T, W, T, r); GT.cobble(p, 0, 10 * T, W, 3 * T, r); m.walk(0, 9, 56, 4);
    // the yard between two houses
    GT.dirt(p, 18 * T, 4 * T, 2 * T, 5 * T, r);
    // the family park: a walled garden with a tiled fountain, fruit trees and one long view over the south wall
    GT.slabs(p, 2 * T, 13 * T, 24 * T, 2 * T, r);
    GT.grass(p, 3 * T, 15 * T, 22 * T, 10 * T, r);
    GT.sand(p, 13 * T, 13 * T, 2 * T, 5 * T, r); GT.plaza(p, 11 * T, 18 * T, 6 * T, 3 * T, r); GT.sand(p, 13 * T, 21 * T, 2 * T, 3 * T, r);
    GT.sand(p, 4 * T, 19 * T, 7 * T, T, r); GT.sand(p, 17 * T, 19 * T, 7 * T, T, r);
    for (const x of [2 * T + 8, 25 * T]) { p.r(x, 13 * T + 8, 8, 12 * T, '#f2e4c2').vl(x, 13 * T + 8, 12 * T, '#fbf2d8').vl(x + 7, 13 * T + 8, 12 * T, '#b9a57c'); for (let y = 13 * T + 8; y < 25 * T + 8; y += 6) p.r(x + 2, y, 4, 2, C.terra2); }
    m.walk(13, 13, 2, 2); m.walk(3, 15, 22, 9);
    // beyond the south wall: an orchard running down to the dry river, seen only from high up
    GT.grass(p, 0, 26 * T, 26 * T, 2 * T, r);
    for (let i = 0; i < 12; i++) { const x = 12 + i * 34, y = 26 * T + 8 + (i % 2) * 8; p.ell(x, y, 9, 6, C.green5).ell(x - 1, y - 2, 7, 4, C.green4).p(x - 3, y - 2, '#f08a2a').p(x + 3, y, '#f08a2a').p(x, y + 2, '#f5a13c'); }
    p.r(0, 27 * T + 10, 26 * T, 6, '#d9c59a').hl(0, 27 * T + 10, 26 * T, '#ead9b4');
    // the market square
    GT.plaza(p, 28 * T, 13 * T, 27 * T, 10 * T, r); m.walk(28, 13, 27, 10);
    p.r(28 * T, 13 * T, 27 * T, 2, 'rgba(60,35,45,.10)');

    const F = G.facade, sh = C.blue3;
    m.put(F({ tw: 9, floors: 2, roof: 3, wall: 'white', seed: 111, ground: [{ t: 'win', x: .8, col: sh, box: true }, { t: 'lantern', x: 3.25 }, { t: 'door', x: 4, kind: 'arch', col: C.blue3 }, { t: 'win', x: 6.6, col: sh }],
      upper: [[{ x: .8, col: sh }, { x: 3.4, kind: 'mash' }, { x: 6.6, col: sh }]], roofItems: [{ t: 'laundry', x: 1, y: 1.4, w: 4 }, { t: 'pots', x: 6, y: 2, n: 3 }] }), 2, 8, { id: 'b_home' });
    m.put(F({ tw: 7, floors: 2, roof: 3, wall: 'rose', seed: 112, ground: [{ t: 'win', x: .8, col: C.teal3 }, { t: 'door', x: 3, kind: 'wood', col: C.teal4 }, { t: 'win', x: 5, col: C.teal3, box: true }],
      upper: [[{ x: .8, col: C.teal3 }, { x: 4.8, col: C.teal3 }]], roofItems: [{ t: 'tank', x: 4, y: 1 }] }), 11, 8, { id: 'b_next' });
    m.put(G.gardenWall({ tw: 2, wall: 'cream', seed: 12 }), 18, 8, {}); m.put('orange', 17.8, 7, { shadow: false });
    m.put(F({ tw: 9, floors: 2, roof: 3, wall: 'ochre', seed: 113, ground: [{ t: 'door', x: .8, kind: 'shop', w: 3.4, goods: ['#3b4f8f', '#b9553a', '#e9dcc0', '#3f9a8a'] }, { t: 'win', x: 5.4, col: C.blue4 }, { t: 'win', x: 7.2, col: C.blue4 }],
      awning: { x: .5, w: 4.2, c1: '#3b4f8f', c2: C.cream }, upper: [[{ x: 1, col: C.blue4 }, { x: 4, kind: 'mash' }, { x: 6.8, col: C.blue4 }]],
      sign: { x: 5.2, w: 3.2, h: 10, text: 'CLOTH', size: 5, col: '#3b4f8f', ink: '#fff3cf', latin: true }, roofItems: [{ t: 'laundry', x: 1, y: 1.6, w: 5 }] }), 20, 8, { id: 'b_cloth' });
    m.put(F({ tw: 8, floors: 2, roof: 3, wall: 'lime', seed: 114, ground: [{ t: 'win', x: .8, col: C.green3 }, { t: 'door', x: 3.6, kind: 'shop', w: 3.4, goods: [C.terra1, C.ochre2, C.green2, C.cream] }],
      awning: { x: 3.3, w: 4.2, c1: C.green3, c2: C.cream }, upper: [[{ x: 1, col: C.green3, box: true }, { x: 3.6, col: C.green3 }, { x: 6, kind: 'mash' }]],
      sign: { x: .5, w: 2.9, h: 10, text: 'GROCER', size: 5, col: C.green4, ink: '#fff3cf', latin: true }, roofItems: [{ t: 'pots', x: 1, y: 2, n: 4 }] }), 29, 8, { id: 'b_grocer' });
    m.put(F({ tw: 9, floors: 2, roof: 3, wall: 'cream', seed: 115, ground: [{ t: 'win', x: .8, col: C.terra2 }, { t: 'door', x: 4, kind: 'wood', col: C.wood3 }, { t: 'win', x: 6.6, col: C.terra2, box: true }],
      upper: [[{ x: .8, col: C.terra2 }, { x: 3.6, col: C.terra2 }, { x: 6.6, kind: 'mash' }]], roofItems: [{ t: 'dish', x: 2, y: 1 }, { t: 'laundry', x: 4, y: 1.5, w: 4 }] }), 37, 8, { id: 'b_house' });
    m.put(F({ tw: 10, floors: 2, roof: 3, wall: 'moroc', seed: 116, ground: [{ t: 'win', x: 1, kind: 'arch', glass: C.blue2 }, { t: 'win', x: 3, kind: 'arch', glass: C.blue2 }, { t: 'door', x: 5, kind: 'arch', col: C.green4 }, { t: 'vine', x: 7.2, w: 2.4, seed: 5 }],
      upper: [[{ x: 1, kind: 'arch', glass: C.blue2 }, { x: 4.6, kind: 'arch', glass: C.blue2 }, { x: 8, kind: 'arch', glass: C.blue2 }]], roofItems: [{ t: 'pots', x: 2, y: 2, n: 5 }] }), 46, 8, { id: 'b_corner' });
    const door = (px, py, w, to, o) => { m.grid.rect(px, py, w, 14, 0); m.warps.push(Object.assign({ x: px, y: py, w, h: 9, to }, o || {})); };
    door(96, 130, 16, { map: 'mor_home', spot: 'door' }, { id: 'home' });
    m.warp(55, 9, 1, 4, { map: 'morocco', spot: 'from_town' }, { id: 'lane', pass: true });

    // the park wall, its gate, and what grows inside
    m.put(G.gardenWall({ tw: 11, wall: 'cream', seed: 21, vines: [{ x: 1.5, w: 3 }, { x: 7, w: 3, col: '#f08a2a' }] }), 2, 14, {});
    m.put(G.gardenWall({ tw: 11, wall: 'cream', seed: 22, vines: [{ x: 2, w: 3, col: '#f08a2a' }, { x: 7.5, w: 3 }] }), 15, 14, {});
    m.put('gatepost', 12.4, 14, {}); m.put('gatepost', 15, 14, {});
    m.put(G.gardenWall({ tw: 24, wall: 'cream', seed: 23, vines: [{ x: 1, w: 3 }, { x: 18, w: 4, col: '#e85fa0' }] }), 2, 25, { id: 'southwall' });
    m.put('fountain', 12.35, 19, { id: 'fountain', dy: 4 });
    for (const [x, y] of [[3.4, 22], [6.6, 23], [9.4, 22], [16.8, 22], [19.6, 23], [22.4, 22]]) m.put('orange', x, y, {});
    m.put(G.prop('tree', { seed: 4 }), 3, 17, {}); m.put(G.prop('tree', { seed: 7 }), 21.6, 17, {});
    m.put(G.prop('bench', {}), 6.9, 19, { id: 'pbench', dy: -6 }); m.put(G.prop('bench', {}), 17.4, 19, { id: 'pbench2', dy: -6 });
    m.put(G.prop('pot', { k: 2 }), 11.2, 15, { dy: 0 }); m.put(G.prop('pot', { k: 2 }), 16.4, 15, { dy: 0 });
    // the street
    m.put(G.prop('clothrail', {}), 25.3, 9, { id: 'rail', dy: 4 });
    m.put('clothspread', 20.7, 9, { id: 'spread', dy: 9, hidden: true });
    m.put(G.prop('crate', { kind: 'empty' }), 30, 9, { dy: 2 }); m.put(G.prop('sack', {}), 31.2, 9, { dy: 2 }); m.put(G.prop('sack', { c: '#c9a06a' }), 32.2, 9, { dy: 3 });
    m.put('lamp', 11.2, 12, { dy: 6 }); m.put('lamp', 36.6, 12, { dy: 6 }); m.put('lamp', 52.6, 12, { dy: 6 });
    m.put(G.prop('pot', { k: 0 }), 3.2, 9, { dy: -2 }); m.put(G.prop('pot', { k: 2 }), 9.6, 9, { dy: -2 }); m.put(G.prop('pot', { k: 0 }), 44.6, 9, { dy: -2 });
    // the square: two stalls that stand all week, and what market day adds
    m.put(G.prop('stall', { stock: 1, cloth: C.terra2 }), 30, 21, { id: 'stall_a' }); m.put(G.prop('stall', { stock: 1, cloth: C.teal3 }), 46.5, 21, { id: 'stall_b' });
    m.put('producecart', 33.4, 16, { id: 'cart', hidden: true }); m.put(G.prop('stall', { stock: 3, cloth: C.ochre2 }), 42, 15, { id: 'stall_c', hidden: true });
    m.put(G.prop('sack', {}), 39, 20, { id: 'sack_a', hidden: true }); m.put(G.prop('sack', { c: '#c9a06a' }), 40, 20, { id: 'sack_b', hidden: true, dy: 2 }); m.put(G.prop('crate', { kind: 'empty' }), 37.4, 21, { id: 'crate_a', hidden: true });
    m.put('orange', 28.4, 15, {}); m.put('orange', 52, 15, {}); m.put(G.prop('bench', { stone: true }), 38.6, 22, { id: 'mbench', dy: -2 }); m.put('lamp', 41.6, 18, { dy: 4 });
    for (const id of ['spread', 'cart', 'stall_c', 'sack_a', 'sack_b', 'crate_a']) { const e = m.spots['@' + id]; if (e.sol) m.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], 0); }

    m.spot('arrive', 6.6, 9.9, 'up'); m.spot('from_home', 6, 9.2, 'down'); m.spot('from_lane', 53.6, 10.8, 'left'); m.spot('hakim', 7.5, 9.5, 'left');
    m.spot('brahim', 23.4, 9.5, 'down'); m.spot('grocer', 33, 9.6, 'down');
    m.spot('gate', 13.5, 13.2, 'down'); m.spot('park_in', 13.5, 15.6, 'down'); m.spot('trees', 13.5, 20.3, 'down'); m.spot('wall_view', 13.5, 23.1, 'down');
    m.spot('pdad', 21, 19.2, 'left'); m.spot('ptot', 22.3, 19.5, 'left'); m.spot('bench_sit', 8, 19.4, 'down');
    m.spot('m1', 35.2, 17.6, 'up'); m.spot('m2', 44.6, 16.6, 'up'); m.spot('m3', 40.6, 19.4, 'left'); m.spot('square', 40, 14, 'down');
    m.zone(0, 9, 1, 4, { label: 'The road out of town', act: async () => { await G.ui.say(G.player, 'The bus road, and the orchards past the dry river. Our street is this one.', { thought: true }); } });
    m.places = [{ id: 'home', name: 'The family home', x: 6.5, y: 7.6 }, { id: 'cloth', name: 'The cloth seller', x: 24.5, y: 7.6 }, { id: 'grocer', name: 'The grocer', x: 33, y: 7.6 }, { id: 'park', name: 'The family park', x: 14, y: 16 }, { id: 'wall', name: 'The park wall', x: 14, y: 21.6 }, { id: 'square', name: 'The market square', x: 41, y: 16.5 }];
    return G.world.add(m);
  };

  G.buildMorHome = function () {
    const m = G.familyRoom('mor_home', 'The family home', 'morocco', 92, { wall: 'white', floor: 'cement', fo: { a: '#f2ead2', b: C.blue3, c: C.gold2 }, dado: '#3d72aa', curtain: '#e9dcc0', view: 'leaves', out: { map: 'mor_town', spot: 'from_home' } });
    const p = m.pen;
    m.put(G.prop('rug', { w: 64, h: 36, a: C.blue3, b: C.cream, c: C.terra2 }), 4.6, 8, { dy: -8 });
    m.put(G.prop('floorcloth', {}), 5.3, 7, { id: 'meal', dy: 2, solid: false });
    m.put('kitchen', 2.3, 4, { id: 'counter', dy: -2 });
    m.put(G.prop('lentiltin', {}), 3.9, 3, { id: 'tin', dy: 5, solid: false, base: 4 * T });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 14 }), 5.4, 3, { id: 'shelf', dy: 4 });
    m.put('wardrobe', 7.4, 3, { id: 'wardrobe', dy: 6 });
    m.put(G.prop('bed', { c: C.blue2 }), 11, 6, { id: 'bed', dy: 0 });
    m.put(G.prop('desk', { items: 'study', w: 30 }), 9.4, 4, { id: 'drawer', dy: 2 });
    m.put('basin', 12.3, 8, { id: 'basin', dy: -2 });
    // schoolbooks and a pair of small shoes inside the door
    p.r(6 * T + 2, 8 * T + 6, 4, 2, '#c9453d').r(6 * T + 2, 8 * T + 10, 4, 2, '#c9453d').r(5 * T + 4, 8 * T + 4, 8, 3, C.blue3).r(5 * T + 5, 8 * T + 2, 8, 3, C.ochre2).hl(5 * T + 4, 8 * T + 7, 8, 'rgba(60,35,45,.25)');
    m.spot('maryam', 4.6, 5.4, 'down'); m.spot('maryam_meal', 4.8, 7.1, 'right'); m.spot('sami', 3.5, 7.9, 'right'); m.spot('sami_meal', 6.6, 8, 'up'); m.spot('meal_d', 8.5, 7.1, 'left');
    m.spot('bedside', 10.3, 6.4, 'right'); m.spot('basin', 11.6, 8.1, 'right'); m.spot('in', 7, 7.4, 'up');
    return G.world.add(m);
  };

  /* the room in the school where the small children's circle meets after lessons */
  G.buildMorSchool = function () {
    const m = new G.GameMap('mor_school', 18, 12, { name: 'The circle room', outdoor: false, ch: 'morocco', seed: 93, up: 'N' });
    m.wins = G.paintRoom(m.pen, { x: 2, y: 3, w: 14, h: 7, floor: 'cement', fo: { a: '#f2ead2', b: '#4f9a6a', c: C.gold2 }, wall: 'white', dado: '#4f9a6a',
      windows: [{ x: 1.4, w: 2, kind: 'arch', frame: C.wood3, view: 'leaves' }, { x: 10.6, w: 2, kind: 'arch', frame: C.wood3, view: 'leaves' }], doors: [{ side: 'bottom', at: 6.5, w: 1, mat: C.green4 }] }, m.rand, m.grid);
    m.put(G.prop('rug', { w: 104, h: 46, a: C.green4, b: C.cream, c: C.gold2 }), 5.2, 8, { dy: -2 });
    m.put('slateboard', 7.5, 4, { id: 'slate', dy: 8 });
    m.put(G.prop('cushions', { n: 5 }), 6.3, 7, { dy: 2, solid: false });
    m.put(G.prop('shelf', { w: 30, h: 36, seed: 9 }), 13.6, 3, { id: 'books', dy: 4 });
    m.put(G.prop('lowtable', { cards: true }), 2.6, 5, { id: 'cards', dy: 2 });
    m.put(G.prop('pot', { k: 2 }), 2.3, 9, { dy: -2 }); m.put('coatrack', 11.2, 4, { dy: -4, solid: false });
    m.lamps.push({ x: 9 * T, y: 6 * T, r: 110, col: 'rgba(255,225,170,.9)', always: true, a: .4 });
    m.spot('door', 8.5, 9, 'up'); m.spot('rachid', 11.6, 6.2, 'left'); m.spot('show', 11, 7.7, 'left'); m.spot('guest', 9.6, 8.4, 'up');
    [6.25, 7.06, 7.88, 8.69, 9.5].forEach((x, i) => m.spot('c' + i, x, 7.05, 'up'));
    m.warp(8.5, 10, 1, 1, { map: 'morocco', spot: 'from_school' }, { id: 'out' }); m.grid.rect(8.5 * T, 10 * T, T, T, 0);
    return G.world.add(m);
  };

  /* School Lane (built in maps.js) gains a way west into the town and a door into the school */
  G.joinSchoolLane = function () {
    const m = G.world.maps.morocco;
    m.zones = m.zones.filter(z => z.x !== 0);
    m.warp(0, 10, 1, 5, { map: 'mor_town', spot: 'from_lane' }, { id: 'town', pass: true });
    m.grid.rect(14 * T, 9 * T + 8, 14 * T, 12, 1);                      // no walking behind the foot of the school wall
    m.grid.rect(275, 152, 16, 16, 0); m.warps.push({ x: 275, y: 152, w: 16, h: 9, to: { map: 'mor_school', spot: 'door' }, id: 'school' });
    m.spot('from_town', 1.8, 12, 'right'); m.spot('from_school', 17.2, 10.3, 'down'); m.spot('gate', 19.2, 10.4, 'down');
    m.places.push({ id: 'circle', name: 'The circle room door', x: 17.7, y: 8.6 });
  };
})();

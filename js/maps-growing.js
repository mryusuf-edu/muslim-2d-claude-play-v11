'use strict';
/* Growing up: a home and a classroom in Detroit, Maple Street near Chicago, and Cedar Bluff University. Original layouts. */
(function () {
  const C = G.C, T = 16, GT = G.ground;
  const sash = xs => xs.map(x => ({ x, kind: 'sash' }));
  const flag = { sw: 16, sh: 16, cols: ['#cfcac0', '#c8c3b9', '#d4cfc5', '#c3beb4'] };

  /* a family room, 12 x 6 tiles, door in the bottom wall. Drawn with EAST at the top. */
  G.familyRoom = room;
  function room(id, name, ch, seed, o) {
    const m = new G.GameMap(id, 16, 11, { name, outdoor: false, ch, seed, up: 'E' });
    m.wins = G.paintRoom(m.pen, { x: 2, y: 3, w: 12, h: 6, floor: o.floor || 'wood', fo: o.fo, wall: o.wall || 'cream', dado: o.dado, face: 'E',
      windows: [{ x: 3.4, w: 2, view: o.view || 'leaves', frame: '#f1ece0', curtain: o.curtain || '#e6d3b0' }, { x: 8.6, w: 2, view: o.view || 'leaves', frame: '#f1ece0', curtain: o.curtain || '#e6d3b0' }], doors: [{ side: 'bottom', at: 5, w: 1 }] }, m.rand, m.grid);
    m.lamps.push({ x: 8 * T, y: 5.5 * T, r: 84, col: 'rgba(255,205,140,.9)', night: true });
    m.spot('door', 7, 8, 'up');
    m.warp(7, 9, 1, 1, o.out, { id: 'out', when: o.when }); m.grid.set(7, 9, 0);
    return m;
  }

  G.buildDetHome = function () {
    const m = room('det_home', 'The family home, Detroit', 'detroit', 61, { wall: 'rose', curtain: '#c9d8e6', out: { map: 'det_home', spot: 'door' }, when: () => false });
    m.put(G.prop('rug', { w: 56, h: 30, a: C.terra2, b: C.cream, c: C.teal3 }), 6, 7, { dy: -4 });
    m.put(G.prop('crib', {}), 5.3, 4, { id: 'crib', dy: 8 });
    m.put(G.prop('armchair', {}), 7.6, 4, { id: 'armchair', dy: 8 });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 2 }), 11.9, 3, { id: 'shelf', dy: 4 });
    m.put(G.prop('sofa', {}), 2.3, 7, { id: 'sofa', dy: 2 });
    m.put(G.prop('dtable', { letter: true }), 9.6, 7, { id: 'table', dy: 4 });
    m.put(G.prop('boxes', { n: 3 }), 2.4, 4, { id: 'box_a', dy: 10 }); m.put(G.prop('boxes', { n: 2 }), 12.4, 8, { id: 'box_car', dy: -2 });
    m.spot('crib_mom', 5.2, 5.4, 'right'); m.spot('dad_chair', 7.65, 4.8, 'down'); m.spot('dad_stand', 8.9, 5.3, 'left'); m.spot('crib_view', 6.1, 5.6, 'up');
    m.spot('mom', 9, 7.9, 'right'); m.spot('dad', 10.6, 6.1, 'down'); m.spot('table', 10.7, 8.1, 'up'); m.spot('box', 11.8, 8.1, 'right'); m.spot('window', 5, 6, 'up');
    return G.world.add(m);
  };

  /* a classroom with coat hooks along the right of the back wall; used in Detroit and again on Maple Street */
  function classroom(id, name, ch, seed, wall, out) {
    const m = new G.GameMap(id, 18, 12, { name, outdoor: false, ch, seed, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 14, h: 7, floor: 'cement', fo: { a: '#f2ead2', b: '#9fb7c9', c: '#dfa94f' }, wall, doors: [{ side: 'bottom', at: 5.5, w: 1 }] }, m.rand, m.grid);
    for (const wx of [3, 12]) { m.pen.r(wx * T, 10 * T + 1, 2 * T, 3, '#bfe3f0').hl(wx * T, 10 * T + 1, 2 * T, '#ffffff'); m.wins.push({ x: wx * T, y: 0, w: 2 * T, h: 0, floorY: 10 * T, face: 'S', up: true }); }
    m.put(G.prop('board', { w: 64 }), 5.2, 2, { id: 'board', dy: -3, solid: false });
    m.put(G.prop('desk', { items: 'teacher', w: 34 }), 2.4, 4, { id: 'tdesk', dy: 2 });
    for (const x of [10.6, 12.2, 13.8]) m.put('coatrack', x, 4, { dy: -4, solid: false });
    for (const [x, y, k] of [[4.2, 6, 'd1'], [8.4, 6, 'd2'], [4.2, 8, 'd3'], [8.4, 8, 'd4']]) m.put('schooldesk', x, y, { id: k });
    m.lamps.push({ x: 9 * T, y: 6 * T, r: 110, col: 'rgba(255,225,170,.9)', always: true, a: .4 });
    m.spot('door', 7.5, 9, 'up'); m.spot('teacher', 11.2, 5.6, 'right'); m.spot('teacher_board', 7.2, 3.7, 'down'); m.spot('hook_d', 12.9, 5, 'up'); m.spot('hook_k', 14.5, 5, 'up'); m.spot('hook_e', 11.4, 5, 'up');
    m.spot('seat_d', 5.9, 6.75, 'up'); m.spot('seat_e', 4.9, 6.75, 'up'); m.spot('by_door', 7.3, 8.9, 'up'); m.spot('mid', 7.3, 7.1, 'up');
    m.warp(7.5, 10, 1, 1, out, { id: 'out' }); m.grid.rect(7.5 * T, 10 * T, T, T, 0);
    return m;
  }
  /* v1.2 · Room 4 in Detroit is its own room (the review: "this classroom looks the same as the last one"). A first-grade room:
     a wooden floor, a story rug with cushions, two low tables, the coat hooks on the LEFT of the back wall, the board on the right.
     Maple Street keeps the room with rows of desks and its hooks on the right. Spot names are the ones the scenes already use. */
  G.buildDetSchool = function () {
    const m = new G.GameMap('det_school', 18, 12, { name: 'Room 4, Detroit', outdoor: false, ch: 'detroit', seed: 62, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 14, h: 7, floor: 'wood', fo: { cols: ['#d9b27a', '#d2a96e', '#dfba86', '#cba064'], seam: '#a67c48' }, wall: 'teal', dado: '#e9c860', doors: [{ side: 'bottom', at: 5.5, w: 1 }] }, m.rand, m.grid);
    for (const wx of [3, 12]) { m.pen.r(wx * T, 10 * T + 1, 2 * T, 3, '#bfe3f0').hl(wx * T, 10 * T + 1, 2 * T, '#ffffff'); m.wins.push({ x: wx * T, y: 0, w: 2 * T, h: 0, floorY: 10 * T, face: 'S', up: true }); }
    for (const x of [2.5, 4.1, 5.7]) m.put('coatrack', x, 4, { dy: -4, solid: false });
    m.put(G.prop('board', { w: 56 }), 10.2, 2, { id: 'board', dy: -3, solid: false });
    m.put(G.prop('desk', { items: 'teacher', w: 34 }), 12.6, 4, { id: 'tdesk', dy: 2 });
    m.put(G.prop('rug', { w: 72, h: 40, a: '#c8413b', b: '#f3ead2', c: '#3d72aa' }), 3, 8, { dy: -2 });
    m.put('cushions', 3.4, 7, { dy: -2, solid: false }); m.put('cushions', 5.6, 9, { dy: -8, solid: false });
    m.put('lowtable', 10.6, 7, { id: 'lt1', dy: 0 }); m.put('lowtable', 12.4, 9, { id: 'lt2', dy: -4 });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 31 }), 8, 3, { dy: 4 }); m.put(G.prop('pot', { k: 1 }), 15.1, 9, { dy: 2 });
    m.lamps.push({ x: 9 * T, y: 6 * T, r: 110, col: 'rgba(255,225,170,.9)', always: true, a: .4 });
    m.spot('door', 7.5, 9, 'up'); m.spot('by_door', 7.3, 8.9, 'up'); m.spot('mid', 7.3, 7.1, 'up');
    m.spot('hook_e', 2.9, 5, 'up'); m.spot('hook_d', 4.5, 5, 'up'); m.spot('hook_k', 6.1, 5, 'up');
    m.spot('teacher', 9.4, 5.9, 'left'); m.spot('teacher_board', 11.6, 3.8, 'down');
    m.warp(7.5, 10, 1, 1, { map: 'det_school', spot: 'door' }, { id: 'out' }); m.grid.rect(7.5 * T, 10 * T, T, T, 0);
    m.warps[0].when = () => false;
    return G.world.add(m);
  };

  /* ---------------- Maple Street, near Chicago ---------------- */
  G.buildChiStreet = function () {
    const m = new G.GameMap('chi_street', 50, 26, { name: 'Maple Street', outdoor: true, ch: 'chicago', seed: 63 });
    const p = m.pen, r = m.rand, W = m.W;
    GT.grass(p, 0, 0, W, 11 * T, r);
    GT.slabs(p, 0, 11 * T, W, 2 * T, r, flag); GT.slabs(p, 0, 17 * T, W, 2 * T, r, flag);
    p.r(0, 13 * T, W, 4 * T, '#5c5a62'); p.spk(0, 13 * T, W, 4 * T, '#6a6870', .08, r).spk(0, 13 * T, W, 4 * T, '#4e4c55', .06, r);
    p.r(0, 13 * T, W, 2, '#a9a49b').r(0, 17 * T - 2, W, 2, '#a9a49b'); for (let x = 6; x < W; x += 26) p.r(x, 15 * T - 1, 14, 2, '#d9c46a');
    GT.grass(p, 0, 19 * T, W, 7 * T, r);
    // the recreation court
    p.r(17 * T, 19 * T + 6, 17 * T, 5 * T + 6, '#7d8a8f'); p.spk(17 * T, 19 * T + 6, 17 * T, 5 * T + 6, '#8c999e', .08, r);
    p.r(17 * T + 4, 19 * T + 10, 17 * T - 8, 2, '#e9e4d6').r(17 * T + 4, 25 * T, 17 * T - 8, 2, '#e9e4d6').r(17 * T + 4, 19 * T + 10, 2, 5 * T, '#e9e4d6').r(34 * T - 6, 19 * T + 10, 2, 5 * T, '#e9e4d6').r(25 * T + 7, 19 * T + 10, 2, 5 * T, '#e9e4d6');
    for (let a = 0; a < 40; a++) { const t = a / 39 * Math.PI - Math.PI / 2; p.r(19 * T + Math.cos(t) * 30, 22 * T + 4 + Math.sin(t) * 30, 2, 2, '#e9e4d6'); p.r(32 * T - Math.cos(t) * 30, 22 * T + 4 + Math.sin(t) * 30, 2, 2, '#e9e4d6'); }
    p.r(0, 25 * T + 6, W, 10, C.green5);
    m.walk(0, 11, 50, 8); m.walk(17, 19, 17, 6);
    const F = G.facade, bld = (o, tx) => m.put(F(o), tx, 10, { id: o.id });
    bld({ id: 'b_school', tw: 14, floors: 2, roof: 3, wall: 'brick', seed: 91, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'win', x: 2.6, kind: 'sash' }, { t: 'win', x: 4.4, kind: 'sash' }, { t: 'door', x: 6, kind: 'wood', col: C.blue4 }, { t: 'door', x: 7, kind: 'wood', col: C.blue4 }, { t: 'win', x: 8.8, kind: 'sash' }, { t: 'win', x: 10.6, kind: 'sash' }, { t: 'win', x: 12.4, kind: 'sash' }],
      sign: { x: 3.9, w: 6.2, h: 11, text: 'MAPLE STREET SCHOOL', size: 4.2, col: '#f1ece0', ink: C.navy, latin: true }, upper: [sash([.8, 2.6, 4.4, 6.5, 8.8, 10.6, 12.4])], roofItems: [{ t: 'vent', x: 3, y: 1 }, { t: 'chimney', x: 11, y: .8 }] }, 0);
    bld({ id: 'b_home', tw: 7, floors: 2, roof: 3, wall: 'paint', seed: 92, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'door', x: 3, kind: 'wood', col: C.terra2 }, { t: 'win', x: 5, kind: 'sash' }], upper: [sash([.8, 3, 5])], roofItems: [{ t: 'chimney', x: 1, y: .8 }] }, 16);
    bld({ id: 'b_eli', tw: 7, floors: 2, roof: 3, wall: 'teal', seed: 93, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'door', x: 3, kind: 'wood', col: C.wood3 }, { t: 'win', x: 5, kind: 'sash' }], upper: [sash([.8, 3, 5])], roofItems: [{ t: 'chimney', x: 5, y: .8 }] }, 27);
    bld({ id: 'b_far', tw: 7, floors: 2, roof: 3, wall: 'ochre', seed: 94, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'door', x: 3, kind: 'wood', col: C.green4 }, { t: 'win', x: 5, kind: 'sash' }], upper: [sash([.8, 3, 5])] }, 39);
    const door = (px, w, to, o) => { m.grid.rect(px, 162, w, 14, 0); m.warps.push(Object.assign({ x: px, y: 162, w, h: 9, to }, o || {})); };
    door(98, 28, { map: 'chi_school', spot: 'door' }, { id: 'school', pushY: 6 });
    door(304, 16, { map: 'chi_home', spot: 'door' }, { id: 'home' });
    door(480, 16, { map: 'chi_eli', spot: 'door' }, { id: 'eli', pushY: 6 });
    m.spot('from_school', 6.5, 11.2, 'down'); m.spot('from_home', 19, 11, 'down'); m.spot('from_eli', 30, 11, 'down');
    for (const [x, y, s] of [[14.6, 10, 3], [24.4, 10, 5], [35.4, 10, 8], [47, 10, 2], [8, 23, 9], [40, 23, 4], [46, 21, 6]]) m.put(G.prop('tree', { seed: s }), x, y, { shadow: y < 12 ? false : undefined });
    m.put('lamp', 15.4, 11, { dy: 2 }); m.put('lamp', 36, 11, { dy: 2 }); m.put('lamp', 16, 18, { dy: 4 }); m.put('lamp', 35, 18, { dy: 4 });
    m.put('mailbox', 23.6, 11, { dy: 6 }); m.put('hydrant', 34.6, 12, { dy: 2 });
    m.put('hoop', 17.6, 22, { id: 'hoop', dy: 6 }); m.put('hoop', 32.6, 22, { dy: 6 });
    m.put(G.prop('bench', {}), 23.6, 19, { id: 'bench', dy: 4 });
    m.put('van', 26.6, 13, { id: 'van', dy: 12, hidden: true });
    m.put('ball', 25.4, 22, { id: 'ball', dy: 0, solid: false, hidden: true });
    m.put(G.prop('car', { col: '#8a8f6a' }), 41, 16, { dy: 2 });
    m.spot('court', 25.2, 21.6, 'down'); m.spot('court_e', 23.4, 21.6, 'right'); m.spot('court_d', 27, 21.6, 'left'); m.spot('fence_a', 33.2, 20.6, 'left'); m.spot('fence_b', 33.2, 22.6, 'left'); m.spot('eli_door', 30, 11.4, 'down'); m.spot('eli_dad', 31.2, 11.6, 'down'); m.spot('school_gate', 8.6, 12, 'down'); m.spot('walk_a', 8, 11.9, 'right'); m.spot('walk_b', 6.2, 12.3, 'right'); m.spot('walk_c', 9.6, 12.3, 'right');
    m.zone(0, 13, 1, 4, { label: 'Toward the city', act: async () => { await G.ui.say(G.player, 'The train into Chicago runs past the end of the street.', { thought: true }); } });
    m.zone(49, 13, 1, 4, { label: 'The far end of Maple Street', act: async () => { await G.ui.say(G.player, 'More houses, then the highway.', { thought: true }); } });
    m.places = [{ id: 'school', name: 'Maple Street School', x: 7, y: 9.6 }, { id: 'home', name: 'Home', x: 19.5, y: 9.6 }, { id: 'eli', name: 'Eli’s house', x: 30.5, y: 9.6 }, { id: 'court', name: 'The court', x: 25, y: 19 }];
    return G.world.add(m);
  };
  G.buildChiSchool = function () {
    const m = classroom('chi_school', 'Mr. Brandt’s room', 'chicago', 64, 'sage', { map: 'chi_street', spot: 'from_school' });
    m.put(G.prop('chairstack', { n: 4 }), 2.6, 9, { id: 'stack', dy: 0, hidden: true });
    /* v1.2: the second chair stood under Mr. Brandt’s feet, and from in front of it only he could be spoken to */
    m.chairs = [[6.9, 5.2], [14.2, 6.4], [12.6, 8], [2.9, 6.2]].map(([x, y], i) => m.put('foldchair', x, y, { id: 'chair' + i, dy: 4, solid: false, hidden: true }));
    m.spot('stack', 3.9, 9.2, 'left');
    return G.world.add(m);
  };
  G.buildChiHome = function () {
    const m = room('chi_home', 'The kitchen at home', 'chicago', 65, { wall: 'ochre', floor: 'checker', fo: { a: '#f1ece0', b: '#c9d8c0' }, out: { map: 'chi_street', spot: 'from_home' } });
    m.put('kitchen', 2.6, 4, { id: 'counter', dy: -2 });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 6 }), 11.9, 3, { id: 'shelf', dy: 4 });
    m.put(G.prop('dtable', { bag: true }), 7.4, 7, { id: 'table', dy: 2 });
    m.put(G.prop('boxes', { n: 2 }), 12.4, 8, { id: 'box', dy: -2 });
    m.put(G.prop('pot', { k: 1 }), 2.3, 8, { dy: -2 });
    m.spot('mom', 4.4, 5.4, 'down'); m.spot('mom_table', 6.7, 7.6, 'right'); m.spot('table', 8.5, 8, 'up'); m.spot('dad', 11, 7.5, 'left');
    return G.world.add(m);
  };
  G.buildChiEli = function () {
    const m = room('chi_eli', 'Eli’s front room', 'chicago', 66, { wall: 'teal', out: { map: 'chi_street', spot: 'from_eli' } });
    m.put(G.prop('rug', { w: 64, h: 34, a: C.blue3, b: C.cream, c: C.gold2 }), 5.6, 8, { dy: -8 });
    m.put(G.prop('sofa', { c: '#6a8f8a' }), 2.4, 4, { dy: 10 }); m.put(G.prop('shelf', { w: 28, h: 38, seed: 8 }), 11.9, 3, { dy: 4 });
    m.put('tingame', 6.9, 7, { id: 'game', dy: -2, solid: false });
    m.spot('eli', 6.4, 6.6, 'right'); m.spot('d_floor', 9.1, 6.6, 'left'); m.spot('k1', 7.3, 5.4, 'down'); m.spot('k2', 8.4, 7.9, 'up'); m.spot('k3', 6, 7.9, 'up');
    return G.world.add(m);
  };

  /* ---------------- Cedar Bluff University ---------------- */
  G.buildUniCampus = function () {
    const m = new G.GameMap('uni_campus', 52, 26, { name: 'Cedar Bluff University', outdoor: true, ch: 'university', seed: 67 });
    const p = m.pen, r = m.rand, W = m.W;
    GT.grass(p, 0, 0, W, m.H, r);
    GT.slabs(p, 0, 11 * T, W, 2 * T, r, flag);
    GT.slabs(p, 7 * T, 13 * T, 2 * T, 12 * T, r, flag); GT.slabs(p, 0, 22 * T, W, T + 8, r, flag); GT.slabs(p, 37 * T, 13 * T, 2 * T, 9 * T, r, flag);
    GT.plaza(p, 18 * T, 14 * T, 13 * T, 6 * T, r); p.r(18 * T, 14 * T, 13 * T, 2, '#a9a49b').r(18 * T, 20 * T - 2, 13 * T, 2, '#a9a49b');
    p.r(0, 25 * T, W, T, C.green5);
    m.walk(0, 11, 52, 14);
    const F = G.facade, bld = (o, tx) => m.put(F(o), tx, 10, { id: o.id });
    bld({ id: 'b_lib', tw: 14, floors: 2, roof: 3, wall: 'lime', seed: 95, ground: [{ t: 'win', x: .8, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 2.6, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 4.4, kind: 'arch', glass: C.blue1 }, { t: 'door', x: 6, kind: 'wood', col: C.wood3 }, { t: 'door', x: 7, kind: 'wood', col: C.wood3 }, { t: 'win', x: 8.8, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 10.6, kind: 'arch', glass: C.blue1 }, { t: 'win', x: 12.4, kind: 'arch', glass: C.blue1 }],
      sign: { x: 5.2, w: 3.6, h: 11, text: 'LIBRARY', size: 4.8, col: '#4a4450', ink: '#fff3cf', latin: true }, upper: [[.8, 2.6, 4.4, 6.5, 8.8, 10.6, 12.4].map(x => ({ x, kind: 'arch', glass: C.blue1 }))] }, 1);
    bld({ id: 'b_union', tw: 12, floors: 2, roof: 3, wall: 'brick', seed: 96, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'win', x: 2.6, kind: 'sash' }, { t: 'door', x: 5.4, kind: 'glass', col: C.teal4 }, { t: 'win', x: 8, kind: 'sash' }, { t: 'win', x: 9.8, kind: 'sash' }],
      sign: { x: 3.6, w: 4.8, h: 11, text: 'STUDENT UNION', size: 4.4, col: C.cream, ink: C.navy, latin: true }, upper: [sash([.8, 2.6, 5.4, 8, 9.8])], roofItems: [{ t: 'vent', x: 2, y: 1 }] }, 18);
    bld({ id: 'b_hall', tw: 11, floors: 3, roof: 3, wall: 'brick2', seed: 97, ground: [{ t: 'win', x: .8, kind: 'sash' }, { t: 'win', x: 2.6, kind: 'sash' }, { t: 'door', x: 5, kind: 'wood', col: C.green4 }, { t: 'win', x: 7.4, kind: 'sash' }, { t: 'win', x: 9.2, kind: 'sash' }],
      sign: { x: 3.4, w: 4.2, h: 10, text: 'HOLLIS HALL', size: 4.2, col: C.cream, ink: C.green5, latin: true }, upper: [sash([.8, 2.6, 5, 7.4, 9.2]), sash([.8, 2.6, 5, 7.4, 9.2])] }, 34);
    m.grid.rect(114, 162, 28, 14, 0); m.warps.push({ x: 114, y: 162, w: 28, h: 9, to: { map: 'uni_library', spot: 'door' }, id: 'library', pushY: 6 });
    m.spot('from_library', 7.5, 11.2, 'down'); m.spot('arrive', 39, 11.6, 'down'); m.spot('union_door', 23.9, 11.4, 'down'); m.spot('hall_door', 39.4, 11.4, 'down'); m.spot('jonah', 41.4, 12.2, 'left'); m.spot('quad', 15, 17, 'down'); m.spot('union_out', 25.6, 12.4, 'down');
    for (const [x, y, s] of [[16.2, 10, 3], [31.4, 10, 5], [47.5, 10, 8], [3, 17, 9], [12, 20, 4], [33.5, 18, 6], [50.4, 13, 2], [49, 23, 7]]) m.put(G.prop('tree', { seed: s }), x, y, { shadow: y < 12 ? false : undefined });
    m.put('clockpost', 15.8, 14, { dy: 6 }); m.put('lamp', 5.4, 11, { dy: 2 }); m.put('lamp', 32.6, 11, { dy: 2 }); m.put('lamp', 17, 21, { dy: 4 }); m.put('lamp', 31.6, 21, { dy: 4 });
    m.put(G.prop('bench', {}), 10.2, 15, { id: 'bench1', dy: 2 }); m.put(G.prop('bench', {}), 41, 23, { id: 'bench2', dy: -2 });
    m.tables = [[19.6, 16], [24, 18], [27.6, 16]].map(([x, y], i) => m.put('cafetable', x, y, { id: 'table' + i, dy: 2 }));
    m.spot('terr_d', 23.75, 18.05, 'right'); m.spot('terr_cam', 25.4, 18.05, 'left'); m.spot('terr_x1', 19.35, 16.05, 'right'); m.spot('terr_x2', 20.98, 16.05, 'left'); m.spot('terr_x3', 27.35, 16.05, 'right'); m.spot('terr_x4', 28.98, 16.05, 'left'); m.spot('terr_side', 24.6, 19.6, 'up');
    // graduation day
    m.grad = [m.put(G.prop('stage', { w: 112 }), 41, 16, { id: 'stage', dy: 0, hidden: true, flat: true }), m.put(G.prop('banner', { w: 96 }), 41.5, 14, { id: 'banner', dy: -6, solid: false, hidden: true }), m.put('lectern', 44.2, 15, { id: 'podium', dy: 6, solid: false, hidden: true }),
      m.put(G.prop('seatrow', { n: 3 }), 41.4, 19, { id: 'grow1', solid: false, hidden: true }), m.put(G.prop('seatrow', { n: 3 }), 45, 19, { id: 'grow2', solid: false, hidden: true }), m.put(G.prop('seatrow', { n: 3 }), 41.4, 21, { id: 'grow3', solid: false, hidden: true }), m.put(G.prop('seatrow', { n: 3 }), 45, 21, { id: 'grow4', solid: false, hidden: true })];
    m.signs.push({ x: 44.5 * T, y: 14 * T, text: 'COMMENCEMENT', size: 4.6, ink: '#fff3cf', latin: true, when: () => G.state && G.state.chapter === 'university' && G.act('university') === 4 });
    m.spot('stage_d', 46.2, 15.2, 'down'); m.spot('dean', 44.9, 15.1, 'down'); m.spot('grad_wait', 43, 17.6, 'up'); m.spot('mom_seat', 45.65, 19, 'up'); m.spot('dad_seat', 46.5, 19, 'up'); m.spot('cam_seat', 41.3, 19, 'up'); m.spot('g1', 43.05, 19, 'up'); m.spot('g2', 42.18, 21, 'up'); m.spot('g3', 46.65, 21, 'up'); m.spot('after', 44, 22.6, 'up');
    m.places = [{ id: 'library', name: 'Campus library', x: 8, y: 9.6 }, { id: 'union', name: 'Student union', x: 24, y: 9.6 }, { id: 'hall', name: 'Hollis Hall', x: 39.5, y: 9.6 }, { id: 'terrace', name: 'The lunch terrace', x: 24.5, y: 15 }];
    return G.world.add(m);
  };
  G.buildUniLibrary = function () {
    const m = new G.GameMap('uni_library', 20, 12, { name: 'Campus library', outdoor: false, ch: 'university', seed: 68, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 16, h: 7, floor: 'wood', fo: { cols: ['#c99a62', '#c39258', '#cfa26c', '#bd8c52'], seam: '#96703f' }, wall: 'white', dado: '#6a8f8a', doors: [{ side: 'bottom', at: 7, w: 1 }] }, m.rand, m.grid);
    for (const wx of [3, 13]) { m.pen.r(wx * T, 10 * T + 1, 3 * T, 3, '#bfe3f0').hl(wx * T, 10 * T + 1, 3 * T, '#ffffff'); m.wins.push({ x: wx * T, y: 0, w: 3 * T, h: 0, floorY: 10 * T, face: 'S', up: true }); }
    for (const [i, x] of [[0, 2.3], [1, 5], [2, 7.7], [3, 10.4]]) m.put(G.prop('shelf', { w: 38, h: 40, seed: 20 + i }), x, 3, { dy: 4 });
    m.put('readtable', 13.6, 6, { id: 'seat', dy: 0 }); m.put(G.prop('chair', { back: true }), 14.5, 7, { dy: 2, solid: false });
    m.put(G.prop('counter', { w: 50, items: 'shop' }), 3, 8, { id: 'counter', dy: 0 });
    m.put(G.prop('pot', { k: 1 }), 16.9, 9, { dy: 0 });
    m.lamps.push({ x: 10 * T, y: 6.5 * T, r: 120, col: 'rgba(255,225,170,.9)', always: true, a: .45 });
    m.spot('door', 9, 9, 'up'); m.spot('seat', 15, 6.8, 'up'); m.spot('pryce', 4.6, 6.9, 'down'); m.spot('counter_front', 4.6, 9, 'up');
    m.warp(9, 10, 1, 1, { map: 'uni_campus', spot: 'from_library' }, { id: 'out' }); m.grid.set(9, 10, 0);
    return G.world.add(m);
  };
})();

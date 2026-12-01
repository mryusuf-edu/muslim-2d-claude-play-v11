'use strict';
/* v1.1 · Hajj: a fuller courtyard, a long Masʿa with two distinct ends, and one pilgrim met and met again.
   Nothing in the journey's order, directions or counts is changed: the eighteen stops, their captions and the seven circuits and
   seven lengths are the carried ones (js/hajj-data.js, js/content-hajj.js). This file changes how much space and how many people
   the player sees. The crowd is scenery: it cannot be bumped into, talked to or searched, and nothing is hidden in it.
   Options → Motion → "Crowds at the Hajj" draws fewer; reduced motion keeps them standing. Loads after shop-v11.js. */
(function () {
  const ui = G.ui, L = G.life, W = G.world, pl = G.player, T = G.T, V = G.v11, X = G.V11, C = G.C;
  const S = () => G.state, F = () => G.state.flags;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, p) => ui.choose(o, p);

  X.hajj = {
    _about: 'Hajj, age 57 (imagined years). Musa is written for the game: a pilgrim from another group, met at the Marwah end and seen again at ʿArafah. His lines are about finding one’s group and sharing shade; none of them teaches or rules on anything.',
    rest: 'A man is resting on the step by the wall, a bag with a green cord beside him.',
    sit: 'Sit a moment on the step', go: 'Go on with the group',
    m1: 'Sit a moment. Everybody stops here to find their people again.',
    q1: 'I have lost count of who is who, all in white.', q2: 'Where has your group come from?',
    a1: 'Look for the cord, not the faces. Ours tie a green one to every bag.', a2: 'A village with one road. Forty of us on one bus.',
    m2: 'I am Musa. If you see a green cord at ʿArafah, that is our shade. There is room in it.',
    learn: 'His group ties a green cord to every bag, so they can find one another.',
    remMasa: 'Daniel sat beside him on the step at Marwah.',
    spoke: 'On the step at Marwah, Musa told him how his group finds one another: a green cord on every bag.',
    unknown: 'A pilgrim under the canopy', unknownMasa: 'A pilgrim resting on the step',
    arafahMet: 'The green cord. You found it.', arafahNew: 'There is room in this shade. Our bags are the ones with the green cord.',
    r1: 'You said there was room.', r2: 'Is the whole bus here?',
    b1: 'There is always room. Sit a while.', b2: 'All forty. One is asleep already.',
    remArafah: 'At ʿArafah Daniel found the green cord and sat a while in their shade.',
    spokeArafah: 'At ʿArafah he saw the green cord on a bag, and Musa made room under their canopy.',
    cord: 'A bag with a green cord tied to the handle.',
    again: 'Until the sun is down, then. Sit.'
  };
  G.PEOPLE.musa = { name: 'Musa', full: 'Musa, a pilgrim from another group', look: 'pil3', where: 'The Masʿa, at the Marwah end' };

  /* ---------- small things drawn ---------- */
  const P = G.propPainters;
  P.cordbag = function () { const p = new G.Pen(10, 9); p.r(1, 3, 8, 6, '#e9e2d0').r(1, 3, 8, 1, '#fbf7ee').r(3, 1, 4, 2, '#cfc3aa').r(2, 2, 6, 1, '#3fbf6a').p(7, 3, '#3fbf6a').p(7, 4, '#3fbf6a'); return { c: G.outline(p.c), w: 10, h: 9, solid: null }; };
  P.masastep = function () { const p = new G.Pen(26, 8); p.r(0, 2, 26, 6, '#d9cfb8').r(0, 2, 26, 1, '#efe8d8').r(0, 7, 26, 1, '#b9ae96'); return { c: G.outline(p.c), w: 26, h: 8, solid: null }; };

  /* ================= the Masʿa: a long covered walk between Safa (south) and Marwah (north) ================= */
  V.hajjMaps = function () {
    if (W.maps.hj_masa || !W.maps.hj_haram) return;
    const GT = G.ground, marble = { sw: 16, sh: 16, cols: ['#f6f1e4', '#efe8d8', '#fbf7ee', '#eae3d2'] };
    // 15 tiles wide, 54 long: an eleven-tile floor between two arcaded walls. LX and RX are the floor's edges, CX its middle.
    const m = new G.GameMap('hj_masa', 15, 54, { name: 'The Masʿa, between Safa and Marwah', outdoor: false, ch: 'hajj', seed: 127, up: 'N' });
    const p = m.pen, r = m.rand, MW = m.W, LX = 2 * T, RX = 13 * T, CX = 7.5 * T;
    p.r(0, 0, MW, m.H, '#cfc3aa');
    p.r(0, 2 * T, MW, 50 * T, '#e3dac4'); p.spk(0, 2 * T, MW, 50 * T, '#d3c8ae', .05, r);
    GT.slabs(p, LX, 3 * T, RX - LX, 48 * T, r, marble); m.walk(2, 4, 11, 46);
    // the two long walls: a pier, an arched recess, a pier, all the way down
    for (let y = 3 * T + 4; y < 50 * T; y += 3 * T) for (const x of [LX - 12, RX]) {
      p.r(x, y, 12, 3 * T - 6, '#d9cfb8').r(x, y, 12, 2, '#efe8d8').r(x + 2, y + 6, 8, 3 * T - 18, '#b9ae96').ell(x + 6, y + 6, 4, 3, '#b9ae96').r(x + 4, y + 9, 4, 3 * T - 22, '#6f6259').ell(x + 6, y + 9, 2, 2, '#6f6259');
      p.r(x, y + 3 * T - 6, 12, 6, '#cdbfa0');
    }
    p.r(LX - 2, 3 * T, 2, 48 * T, '#cdbfa0').r(RX, 3 * T, 2, 48 * T, '#cdbfa0');
    // the rail down the middle, with a post every other slab
    p.r(CX - 1, 9 * T, 2, 36 * T, 'rgba(120,110,95,.28)'); for (let y = 9 * T; y <= 45 * T; y += 2 * T) p.r(CX - 2, y, 4, 4, '#b9ae96').r(CX - 1, y, 2, 1, '#efe8d8');
    // the stretch between the green lamps
    p.r(LX, 21 * T, 3, 9 * T, '#8fd9a8').r(RX - 3, 21 * T, 3, 9 * T, '#8fd9a8');
    for (const [x, y] of [[1.85, 21], [12.75, 21], [1.85, 30], [12.75, 30]]) m.put('greenlamp', x, y, { solid: false });
    // the two ends: Marwah to the north, darker and rounder; Safa to the south, warmer and rising
    p.ell(CX, 6 * T, 5 * T, 2.6 * T, 'rgba(111,98,89,.16)'); p.ell(CX, 48 * T, 5 * T, 2.8 * T, 'rgba(150,104,62,.18)');
    for (let i = 0; i < 3; i++) { p.r(LX + 10 + i * 8, 47 * T + i * 9, RX - LX - 20 - i * 16, 2, 'rgba(150,104,62,.35)'); p.r(LX + 10 + i * 8, 8 * T - i * 9, RX - LX - 20 - i * 16, 2, 'rgba(111,98,89,.3)'); }
    m.put('marwah', (CX - 28) / T, 4, { id: 'marwah', dy: 10 }); m.put('safa', (CX - 23) / T, 50, { id: 'safa' });
    p.r(CX - 26, 2 * T - 2, 52, 13, '#3f7a5a').r(CX - 25, 2 * T - 1, 50, 11, '#2f6349'); p.r(CX - 20, 51 * T + 5, 40, 13, '#3f7a5a').r(CX - 19, 51 * T + 6, 38, 11, '#2f6349');
    m.signs.push({ x: CX, y: 2 * T + 7, text: 'MARWAH', size: 5, ink: '#fff3cf', latin: true }, { x: CX, y: 51 * T + 14, text: 'SAFA', size: 5, ink: '#fff3cf', latin: true });
    // the archway on the west wall, by Safa, back to the courtyard
    p.r(T - 2, 43 * T - 4, T + 4, 2 * T + 8, '#e3dac4'); GT.slabs(p, T, 43 * T, T, 2 * T, r, marble); m.walk(1, 43, 1, 2);
    p.r(T - 2, 43 * T - 8, T + 6, 5, '#cdbfa0').ell(T + 8, 43 * T - 6, 9, 4, '#cdbfa0');
    m.put('masastep', 10.7, 8, { id: 'step', dy: -2 }); m.put('cordbag', 11.95, 8, { id: 'cordbag', dy: -6, solid: false, hidden: true });
    for (let y = 8; y < 50; y += 9) m.lamps.push({ x: CX, y: y * T, r: 100, col: 'rgba(255,240,210,.9)', always: true, a: .28 });
    const cx = CX / T - .5;   // m.spot adds half a tile
    m.spot('safa', cx, 47.3, 'up'); m.spot('marwah', cx, 6.5, 'down'); m.spot('from_haram', 2.5, 43.8, 'right'); m.spot('step', 11, 8.5, 'left'); m.spot('step_d', 9.8, 8.6, 'right');
    m.spot('g1', 3.4, 45.6, 'up'); m.spot('g2', 4.8, 46.4, 'up'); m.spot('g3', 9.8, 46.2, 'up');
    m.places = [{ id: 'safa', name: 'Safa', x: 7.5, y: 46.5 }, { id: 'marwah', name: 'Marwah', x: 7.5, y: 5 }];
    m.warp(0, 43, 1, 2, { map: 'hj_haram', spot: 'from_masa' }, { id: 'court', pass: true }); m.grid.rect(0, 43 * T, T, 2 * T, 0);
    m.cx = CX;
    m.draw = ring;
    W.add(m);
    const e = m.spots['@cordbag']; e.label = 'Look · A bag'; e.reach = 12; e.act = () => ui.say(pl, X.hajj.cord, { thought: true, auto: 2400 });
    W.maps.hj_haram.draw = ring;
  };
  /* Daniel among many in white: a small gold mark at his feet */
  function ring(ctx, cam) {
    if (!G.state || G.state.chapter !== 'hajj') return;
    const x = Math.round(pl.x - cam.x), y = Math.round(pl.y - cam.y);
    ctx.fillStyle = 'rgba(214,170,60,.95)'; ctx.fillRect(x - 8, y, 2, 1); ctx.fillRect(x - 6, y + 1, 12, 1); ctx.fillRect(x + 6, y, 2, 1);
  }

  /* ================= the crowd ================= */
  const LOOKS = ['pil1', 'pil2', 'pil3', 'pil4', 'pil5'];
  let tok = 0;
  const few = () => G.opts && G.opts.crowd === 'few', still = () => G.opts && G.opts.motion === false;
  V.crowdCount = () => W.actors.filter(a => /^hc\d/.test(a.id)).length;
  V.crowd = function (mapId) {
    const my = ++tok, m = W.maps[mapId]; if (!m) return;
    for (const a of W.actors.slice()) if (/^hc\d/.test(a.id)) W.despawn(a.id);
    const walk = (a, pts, i0, pause) => { if (still()) return; (async () => { let i = i0; while (my === tok && G.state && G.state.chapter === 'hajj' && W.actor(a.id) === a) { i = (i + 1) % pts.length; await a.walkTo(pts[i][0], pts[i][1], { straight: true }); await G.idle(pause); } })().catch(() => { }); };
    const add = (n, x, y, dir, speed) => { const a = G.cast('hc' + n, LOOKS[n % 5], mapId, { x, y, dir }, { speed }); a.solid = false; a.alpha = .86; a.act = null; a.crowd = true; return a; };
    let n = 0;
    if (mapId === 'hj_haram') {
      // rings around the Kaʿbah outside the path Daniel walks, each figure at his own pace, all the same way round
      const O = m.orbit, cx = O.reduce((s, q) => s + q[0], 0) / O.length, cy = O.reduce((s, q) => s + q[1], 0) / O.length;
      const rings = few() ? [[1.3, 3], [1.62, 3], [1.95, 2]] : [[1.28, 7], [1.56, 8], [1.86, 7], [.78, 3]];
      for (const [k, count] of rings) {
        const pts = O.map(q => [G.clamp(Math.round(cx + (q[0] - cx) * k), 22, 250), G.clamp(Math.round(cy + (q[1] - cy) * k), 72, 248)]);
        for (let c = 0; c < count; c++) { const i0 = Math.floor(c * pts.length / count + (k * 3)) % pts.length, j = (n * 5) % 9 - 4; const a = add(n, pts[i0][0] + j, pts[i0][1] + (n * 3) % 7 - 3, 'up', 17 + (n * 7) % 16); walk(a, pts.map(q => [q[0] + j, q[1] + (n * 3) % 7 - 3]), i0, 30 + (n % 4) * 40); n++; }
      }
    } else if (mapId === 'hj_masa') {
      // two streams: toward Marwah on the east side of the rail, toward Safa on the west
      const A = m.spots.safa, B = m.spots.marwah, count = few() ? 6 : 18;
      for (let c = 0; c < count; c++) {
        const lane = c % 2, off = 16 + (c * 11) % 56, x = lane ? m.cx + off : m.cx - off, y = B.y + 24 + ((c * 97) % (A.y - B.y - 60));
        // up one side of the rail and back down the other, each on his own line
        const pts = lane ? [[x, B.y + 14], [m.cx - off, B.y + 14], [m.cx - off, A.y - 10], [x, A.y - 10]] : [[x, A.y - 10], [m.cx + off, A.y - 10], [m.cx + off, B.y + 14], [x, B.y + 14]];
        const a = add(n, x, y, lane ? 'up' : 'down', 20 + (c * 9) % 18); walk(a, pts, 3, 200 + (c % 3) * 150); n++;
      }
    }
  };

  /* ================= the seven lengths, in the long passage ================= */
  V.sai = async function (st) {
    const s = S(), m = W.maps.hj_masa, A = m.spots.safa, B = m.spots.marwah, bag = m.spots['@cordbag'];
    await ui.fade(true, 500);
    await W.go('hj_masa', 'from_haram', { nofade: true });
    V.crowd('hj_masa'); V.masaPeople(st);
    await ui.fade(false, 600);
    G.clockHold = true; await pl.walkTo(A.x, A.y, { speed: 70 });
    for (let n = 1; n <= 7; n++) {
      const q = n % 2 ? B : A;
      ui.caption(`<b>${G.esc(st.title)}</b><br>Length ${n} of 7 · ${n % 2 ? 'Safa to Marwah' : 'Marwah to Safa'}<small>Journey shown in shortened time</small>`, n === 1 ? 8200 : 4200);
      // the first length at close to a walking pace, so the distance is felt once; the rest quicker
      await pl.walkTo(q.x, q.y, { straight: true, speed: n === 1 && !still() ? 118 : 250 }); s.clock.min += 8; await G.wait(160);
    }
    pl.dir = 'down'; G.clockHold = false;
    ui.caption('Seven lengths · Arrived at Marwah', 4200); await G.wait(900);
    if (st.id === 'umrah-sai') await V.musaStep();
  };
  /* the group waits near Safa; Musa rests at the Marwah end on the first visit */
  V.masaPeople = function (st) {
    const m = W.maps.hj_masa, f = F(), first = st.id === 'umrah-sai';
    for (const [id, look, sp] of [['omar', 'guideI', 'g1'], ['yasin', 'yasinI', 'g2'], ['hakim', 'hakimI', 'g3']]) { const x = G.cast(id, look, 'hj_masa', sp, {}); x.solid = false; }
    m.spots['@cordbag'].hidden = !first;
    if (first) { const a = G.cast('musa', 'pil3', 'hj_masa', 'step', { unknown: X.hajj.unknownMasa }); a.sit = 'down'; a.solid = false; }
  };
  V.musaStep = async function () {
    const f = F(), H = X.hajj, a = W.actor('musa'); if (!a || f.hjMusa) return;
    ui.caption(H.rest, 5200); await G.wait(1200);
    const r = await choose([{ id: 'sit', t: H.sit, act: true }, { id: 'go', t: H.go, act: true }], { q: false });
    if (r.id !== 'sit') { f.hjMusa = 'passed'; return; }
    await pl.walkSpot('step_d'); pl.faceTo(a); a.faceTo(pl);
    await say(a, H.m1);
    const r2 = await choose([{ id: 'count', t: H.q1 }, { id: 'where', t: H.q2 }]);
    await say(a, r2.id === 'count' ? H.a1 : H.a2);
    L.meet('musa', 'on the step at the Marwah end of the Masʿa');
    await say(a, H.m2);
    f.hjMusa = 'met';
    L.learn('musa', H.learn); L.remembers('musa', 'step', H.remMasa); L.spoke('musa', H.spoke);
  };
  /* ʿArafah: one of the men under the far canopy is Musa, with the green cord on his bag */
  V.arafahPeople = function () {
    const m = W.maps.hj_arafah; if (!m || !m.spots.far1) return;
    const known = S().people.musa && S().people.musa.met;
    const a = G.cast('musa', 'pil3', 'hj_arafah', 'far1', { unknown: known ? null : X.hajj.unknown, act: V.musaArafah }); a.sit = 'down';
    if (!m.spots['@cordbag']) { const q = m.spots.far1, e = m.put('cordbag', 0, 0, { id: 'cordbag', solid: false }); e.x = Math.round(q.x + 9); e.y = Math.round(q.y - 6); e.base = q.y + 1; e.label = 'Look · A bag'; e.reach = 11; e.act = () => ui.say(pl, X.hajj.cord, { thought: true, auto: 2400 }); }
  };
  V.musaArafah = async function (a) {
    const f = F(), H = X.hajj; a.faceTo(pl);
    if (f.hjMusaArafah) { await say(a, H.again); return; }
    const met = f.hjMusa === 'met';
    await say(a, met ? H.arafahMet : H.arafahNew);
    if (!met) L.meet('musa', 'under a canopy at ʿArafah');
    const r = await choose([{ id: 'room', t: H.r1 }, { id: 'bus', t: H.r2 }].slice(met ? 0 : 1).concat(met ? [] : [{ id: 'room', t: 'Thank you. For a little while.' }]));
    await say(a, r.id === 'room' ? H.b1 : H.b2);
    f.hjMusaArafah = true;
    L.learn('musa', H.learn); L.remembers('musa', 'arafah', H.remArafah); L.spoke('musa', H.spokeArafah);
  };

  /* ================= Eid at a hundred: the walk to the chair =================
     The child goes one short stretch at a time, turns, and waits where Daniel can see him. The line on screen names the stretch.
     When they are there, the child steps aside and the next step is Sami and the chair. Nothing in the carried scene is changed. */
  X.eid = {
    _about: 'The family Eid at 100 (imagined years). Wayfinding lines and one small drawing on the wall, written for the game. The scene’s own words are the carried ones.',
    stage: ['through the gate.', 'to the fountain: he is waiting on its left.', 'past the fountain, to the wall.'],
    follow: 'At his own pace: follow the child ',
    sami: 'Sami is at the wall, beside the chair he kept.',
    kidThere: 'There, Jaddi. Uncle Sami.',
    chalk: 'A donkey and a row of trees, in chalk, at a child’s height.',
    chalkKnown: 'A donkey and a row of trees, in chalk, at a child’s height. Someone has been told the story.',
    look: 'Look · A chalk drawing on the wall'
  };
  P.chalkwall = function () { const p = new G.Pen(26, 10), c = '#fffdf4', g = '#8fbf7a'; for (const x of [1, 6, 11]) { p.r(x + 1, 3, 1, 5, '#b9a27a').r(x, 0, 3, 4, g).p(x + 1, 0, '#b7dba4'); } p.r(17, 4, 6, 3, c).r(22, 2, 2, 3, c).p(23, 1, c).p(24, 1, c).r(17, 7, 1, 2, c).r(21, 7, 1, 2, c).p(16, 4, c); return { c: p.c, w: 26, h: 10, solid: null }; };
  let eidTok = 0;
  V.eidInit = function () {
    const t = W.maps.mor_town; if (!t || t.spots['@chalk']) return;
    // the child's stops keep to the paving and the sand path, where Daniel is never behind a tree
    t.spot('eid_a', 11.4, 18.2, 'right'); t.spot('eid_c', 12.2, 21.2, 'right');
    const q = t.spots.seat100, e = t.put('chalkwall', 0, 0, { id: 'chalk', solid: false, hidden: true, over: true });
    e.x = Math.round(q.x - 36); e.y = Math.round(q.y + 20);
    // the drawing is on the park wall: looking at the wall beside it reads the drawing
    const wall = t.spots['@southwall'], near = () => G.state && G.state.chapter === 'elder' && !e.hidden && Math.abs(pl.x - (e.x + 13)) < 24;
    if (wall && wall.act) { const old = wall.act, was = wall.label; wall.label = () => (near() ? X.eid.look.replace('Look · ', '') : typeof was === 'function' ? was() : was); wall.act = function () { return near() ? ui.say(pl, F().earlyRide ? X.eid.chalkKnown : X.eid.chalk, { thought: true }) : old.apply(this, arguments); }; }
  };
  V.eidDress = function (on) { const e = W.maps.mor_town.spots['@chalk']; if (e) e.hidden = !on; if (!on) eidTok++; };
  V.eidLead = function (g) {
    const my = ++eidTok, t = W.maps.mor_town, pts = ['park_in', 'eid_a', 'eid_c'];
    g.noYield = true;   // he is leading: he does not stop to be spoken to on the way
    const alive = () => my === eidTok && G.state && G.state.chapter === 'elder' && W.actor(g.id) === g && !F().y7Led && !F().y7Done;
    (async () => {
      let i = 0;
      while (i < pts.length - 1 && W.map && W.map.id === 'mor_town' && pl.y > t.spots[pts[i]].y + 4) i++;   // after a reload he starts ahead of Daniel, not back at the gate
      for (; i < pts.length; i++) {
        if (!alive()) return;
        F().y7Stage = i;
        await g.walkSpot(pts[i], { speed: 74 }); if (!alive()) return;
        g.faceTo(pl); g.hop = 1;
        let waited = 0;
        while (alive() && !(W.map && W.map.id === 'mor_town' && G.dist(pl.x, pl.y, g.x, g.y) < 36)) { await G.idle(300); g.faceTo(pl); waited += 300; if (waited % 2700 < 300) { g.hop = 1; G.emote(g, '!', 800); } }
      }
      if (!alive()) return;
      F().y7Led = true; F().y7Stage = pts.length;
      const sm = W.actor('sami'); if (sm) { g.faceTo(sm); G.emote(sm, 'warm', 1400); sm.faceTo(pl); }
      await G.wait(500); if (my === eidTok && W.actor(g.id) === g) g.walkSpot('e2', { speed: 60 });
    })().catch(() => { });
  };
  V.eidLine = function (who) {
    const f = F();
    if (f.y7Done || !f.y7Gate) return null;
    if (f.y7Led) return { main: true, text: X.eid.sami, at: who('sami') };
    return { main: true, text: X.eid.follow + X.eid.stage[Math.min(2, f.y7Stage || 0)], at: who('guide100') };
  };
  V.kidLine = () => (F().y7Led ? X.eid.kidThere : 'This way, Jaddi!');
})();

'use strict';
/* Bellwether, Missouri (ages 22 to 24). Part one: the block and its people, the three seasons, the apartment,
   the library shift and the misplaced biography, the bookshop, the market, Ellis and his mower. Dialogue is original. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day, act = () => G.state.bw.act;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const B = G.bw = { act };
  const X = () => G.V12.whitlow;   // v1.2: Mr. Whitlow's lines, the cart and the payday are worded in js/content-v12.js

  Object.assign(G.PEOPLE, {
    ellis: { name: 'Ellis', full: 'Ellis, neighbor on Linden Street', look: 'ellis', where: 'Linden Street' },
    whitlow: { name: 'Mr. Whitlow', full: 'Mr. Whitlow, librarian', look: 'whitlow', where: 'The public library' },
    amos: { name: 'Amos', full: 'Amos, bookseller', look: 'amos', where: 'Green Door Books' },
    sal: { name: 'Sal', full: 'Sal, grocer', look: 'sal', where: 'The corner market' },
    dale: { name: 'Dale', full: 'Dale, letter carrier', look: 'dale', where: 'Linden Street' },
    theo: { name: 'Theo', full: 'Theo, a boy from the block', look: 'theo', where: 'Linden Street' },
    idris: { name: 'Idris', full: 'Idris, from the masjid', look: 'idris', where: 'Bellwether Masjid' },
    hamza: { name: 'Hamza', full: 'Hamza, from the masjid', look: 'hamza', where: 'Bellwether Masjid' },
    bilal: { name: 'Ustadh Bilal', full: 'Ustadh Bilal, visiting teacher', look: 'bilal', where: 'Hall B, the public library' }
  });
  G.PEOPLE.kareem.where = 'Bellwether Masjid';

  /* Sourced lesson records met in Bellwether. Source lines and scope notes are carried from the lesson map and v1.1.3. */
  G.LESSONS = {
    hardship: { theme: 'Hardship and relief', ref: 'Ash-Sharh 94:5–6', quote: '94:5 · “So verily, with the hardship, there is relief,”', recall: true,
      src: 'Hilali–Khan, English-only edition, PDF p. 433 (the chapter is headed Al-Inshirah there). As-Sa‘di, vol. 10, printed pp. 415–416', scope: 'His practical difficulty can still be there tomorrow.' },
    kindness: { theme: 'Small acts of kindness', ref: 'Sahih Muslim, no. 6690 (2626)', recall: false,
      src: 'Sahih Muslim, Book of al-Birr, ch. 43, vol. 6, p. 489, the report of Abu Dharr', scope: 'A small welcome is a kind act. Daniel met this one at the masjid door.' },
    tawhid: { theme: 'Tawhid: worship belongs to Allah alone', ref: 'Luqman 31:13', recall: false,
      src: 'Hilali–Khan bilingual edition, printed p. 707, PDF p. 729', scope: 'The verse records a father counseling his son about worship. No response measures a person’s belief.' }
  };
  G.FOUNDATION = {
    pillars: 'The five pillars of Islam are the shahadah, prayer, zakat, fasting Ramadan and Hajj for those able to make the journey.',
    iman: 'The six pillars of iman are belief in Allah, His angels, His revealed books, His messengers, the Last Day and divine decree, its good and its bad.',
    src: 'Anwar Wright, A Comprehensive Guide for the New Muslim, chapters 6–7, pp. 33–40.'
  };

  const ACTS = B.ACTS = { 1: { name: 'Autumn', age: 22 }, 2: { name: 'Spring', age: 23 }, 3: { name: 'A year on', age: 24 } };
  G.seasonFns.bellwether = () => { const s = G.state; return s.bw.act && !s.back ? ACTS[s.bw.act].name + ' · Day ' + s.clock.day + ' · ' : ''; };
  const OPEN = { library: () => act() !== 2 && now() >= 540 && now() < 1140, books: () => act() !== 2 && now() >= 600 && now() < 1050, market: () => now() >= 420 && now() < 1230 };
  B.open = k => OPEN[k]();

  /* let some time go by */
  B.pass = async function (min, text) {
    const s = S(); await ui.fade(true, 350);
    s.clock.min += min; if (s.clock.min >= 1440) { s.clock.min -= 1440; s.clock.day++; G.bus.emit('newday'); }
    await G.wait(260); if (text) ui.caption(text, 3600); await ui.fade(false, 350);
  };
  /* The lead points at a door that is shut or a person who is not there yet: let the time go by on the spot.
     at: the minute of the day the thing opens. If that hour has gone for today, the night passes too. Returns true if Daniel waited. */
  B.waitFor = async function (at, o) {
    const s = S(), m = now(), over = m >= at, pe = s.promises.ellis_mower, pk = s.promises.kareem_visit;
    if (pe && pe.status === 'open' && pe.day === s.clock.day && m < 1125 && (over || at >= 1125)) await think('Ellis is expecting me this afternoon, before a quarter to seven.');
    if (pk && pk.status === 'open' && pk.day === s.clock.day && m < 1290 && over) await think('I told Kareem this evening.');
    const r = await choose([{ id: 'wait', t: over ? o.tomorrow : o.today, act: true }, { id: 'no', t: 'Not now', act: true }]);
    if (r.id !== 'wait') return false;
    await ui.fade(true, 500);
    if (over) { s.clock.day++; G.bus.emit('newday'); }
    if ((over || m < 300) && s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
    s.clock.min = at + 1;
    await G.wait(500); ui.caption(over ? o.capTomorrow : o.capToday, 4200); G.save(); await ui.fade(false, 600);
    return true;
  };
  G.skipWarn.bellwether = function (t) {
    const s = S(), m = now(), over = t.day > s.clock.day, pe = s.promises.ellis_mower, pk = s.promises.kareem_visit, lines = [];
    if (pe && pe.status === 'open' && pe.day === s.clock.day && m < 1125 && (over || t.min >= 1125)) lines.push('Ellis is expecting me this afternoon, before a quarter to seven.');
    if (pk && pk.status === 'open' && pk.day === s.clock.day && m < 1290 && over) lines.push('I told Kareem this evening.');
    return lines.length ? { lines } : null;
  };
  /* a voice on the phone: a bubble beside Daniel with the caller's name */
  B.voice = name => ({ x: pl.x + 18, y: pl.y - 1, look: null, voice: name });
  B.phone = (v, t) => ui.say(v, t, { who: v.voice });

  /* ---------- people's days ---------- */
  function daily(slots, home) {
    return async function (a, c) {
      let cur;
      for (; ;) {
        const s = S(), live = s && s.chapter === 'bellwether' && !s.back;
        const sl = live ? slots.find(q => (!q.a || q.a.includes(act())) && now() >= q.from && now() < q.to && (!q.when || q.when())) || null : null;
        if (sl !== cur) {
          cur = sl; a.sit = null; a.pose = null; a.mount = null;
          if (!sl) a.map = 'limbo';
          else {
            const sp = W.maps[sl.map].spots[sl.spot];
            if (a.map === sl.map && W.map && W.map.id === sl.map) await c.walk(sl.spot); else { a.map = sl.map; a.x = sp.x; a.y = sp.y; }
            a.dir = sp.dir || 'down'; if (sl.sit) a.sit = sl.sit;
          }
        }
        if (cur && cur.idle) await cur.idle(a, c); else await c.wait(900);
      }
    };
  }
  B.daily = daily;
  const look = dirs => async (a, c) => { for (const d of dirs) { a.dir = d; await c.wait(1900 + Math.random() * 1400); } };

  N.def('whitlow', { look: 'whitlow', map: 'bw_library', spot: 'whitlow', unknown: 'The librarian', act: a => whitlowTalk(a),
    routine: daily([{ a: [3], from: 880, to: 1000, map: 'bw_library', spot: 'host', idle: look(['right', 'down']) }, { a: [1, 3], from: 540, to: 1140, map: 'bw_library', spot: 'whitlow', idle: look(['down', 'left', 'down', 'right']) }, { a: [1], from: 0, to: 1440, map: 'bw_library', spot: 'whitlow', when: () => B.lateDesk(), idle: look(['down', 'left', 'down', 'right']) }, { a: [2], from: 600, to: 660, map: 'bw_street', spot: 'slot', idle: look(['up', 'down']) }]) });
  N.def('amos', { look: 'amos', map: 'bw_street', spot: 'amos', unknown: 'The bookseller', act: a => amosTalk(a),
    routine: daily([{ a: [3], from: 890, to: 995, map: 'bw_library', spot: 'seat_b2', sit: 'up' }, { a: [1, 3], from: 600, to: 1050, map: 'bw_street', spot: 'amos', idle: look(['down', 'left', 'down']) }, { a: [2], from: 660, to: 990, map: 'bw_street', spot: 'amos_door', idle: look(['down', 'right']) }]) });
  N.def('sal', { look: 'sal', map: 'bw_street', spot: 'sal', unknown: 'The grocer', act: a => salTalk(a),
    routine: daily([{ from: 420, to: 1230, map: 'bw_street', spot: 'sal', idle: async (a, c) => { await c.wait(5200); await c.walk('sal2'); a.dir = 'left'; await c.wait(3800); await c.walk('sal'); a.dir = 'down'; } }]) });
  N.def('ellis', { look: 'ellis', map: 'bw_street', spot: 'ellis', unknown: 'A neighbor', act: a => ellisTalk(a),
    routine: daily([{ a: [1, 3], from: 900, to: 1125, map: 'bw_street', spot: 'ellis', idle: async (a, c) => {
      if (F().ellisRepair !== 'fixed') { a.dir = 'left'; await c.wait(2600); a.dir = 'down'; await c.wait(2200); return; }
      B.mowing = true; await c.walk('mow_a'); await c.wait(500); await c.walk('mow_b'); B.mowing = false; a.dir = 'down'; await c.wait(4200);
    } }, { a: [2], from: 960, to: 1110, map: 'bw_street', spot: 'ellis_bed', idle: look(['up', 'left', 'up']) }]) });
  N.def('dale', { look: 'dale', map: 'bw_street', spot: 'dale0', unknown: 'The letter carrier', speed: 34, act: a => daleTalk(a),
    routine: daily([{ from: 600, to: 740, map: 'bw_street', spot: 'dale0', idle: async (a, c) => { for (let i = 1; i <= 5; i++) { await c.walk('dale' + i); a.dir = 'up'; await c.wait(4200); } await c.walk('dale0'); a.dir = 'up'; await c.wait(4200); } }]) });
  N.def('theo', { look: 'theo', map: 'bw_street', spot: 'theo0', unknown: 'A boy on a bike', speed: 66, act: a => theoTalk(a),
    routine: daily([{ a: [1, 3], from: 930, to: 1085, map: 'bw_street', spot: 'theo0', idle: async (a, c) => {
      a.mount = G.prop('bike'); await c.walk('theo1'); a.mount = null; a.dir = 'down'; await c.wait(7000);
      a.mount = G.prop('bike'); await c.walk('theo0'); a.mount = null; a.dir = 'down'; await c.wait(5000);
      await c.walk('theo2', { speed: 40 }); a.dir = 'down'; await c.wait(16000); await c.walk('theo0', { speed: 40 });
    } }]) });
  const CAST = B.CAST = ['whitlow', 'amos', 'sal', 'ellis', 'dale', 'theo', 'kareem', 'idris', 'hamza', 'bilal'];

  G.tickFns.push(function () { // the mower goes where Ellis pushes it
    const s = S(); if (!s || s.chapter !== 'bellwether' || !W.map || W.map.id !== 'bw_street') return;
    const e = W.map.spots['@mower'], a = W.actor('ellis'); if (!e || e.hidden) return;
    if (B.mowing && a && a.map === 'bw_street') { e.x = Math.round(a.x + (a.dir === 'left' ? -24 : 2)); e.y = Math.round(a.y - 17); e.base = a.y + 1; }
  });

  /* ---------- what the block looks like in each season ---------- */
  const cartLeft = () => { const j = S().jobs.library; return j ? 5 - (j.placed || 0) - (typeof j.holding === 'number' ? 1 : 0) : 5; };
  function hold() { const j = S().jobs.library; if (!j || j.holding == null) { return; } pl.carry = G.prop('markbook', { mark: j.holding === 'misfiled' ? 'diamond' : BOOKS[j.holding], c: j.holding === 'misfiled' ? '#3a3034' : BOOKCOL[j.holding] }); }
  G.bwDress = function () {
    const s = S(), a = s.bw.act || 1, f = s.flags, st = W.maps.bw_street, ap = W.maps.bw_apartment, lib = W.maps.bw_library, e = (m, id) => m.spots['@' + id];
    const show = (m, id, on) => { const x = e(m, id); x.hidden = !on; if (x.sol) m.grid.rect(x.sol[0], x.sol[1], x.sol[2], x.sol[3], on ? 1 : 0); };
    for (const t of st.trees) st.setSprite(t.e, G.prop('tree', { seed: t.seed, autumn: a === 1 }));
    for (const l of st.leaves) l.hidden = a !== 1;
    e(st, 'lib_notice').hidden = a !== 2; e(st, 'shop_notice').hidden = a !== 2; show(st, 'booktable', a !== 2); e(st, 'conf_poster').hidden = a !== 3;
    for (const x of st.strips) x.hidden = f.ellisRepair !== 'fixed';
    const mw = e(st, 'mower'); mw.hidden = !!f.ellisContribution; if (!B.mowing) { mw.x = Math.round(9.4 * T); mw.y = 24 * T + 2 - mw.h; mw.base = mw.y + mw.h; }
    show(ap, 'box1', a === 1 && !f.unpacked); show(ap, 'box3', a === 1); show(ap, 'box2', a < 3);
    if (e(st, 'lastbox')) e(st, 'lastbox').hidden = !(a === 1 && f.boxUp === false && !f.boxDown);
    ap.setSprite(e(ap, 'hall'), G.prop('halltable', { keys: true, item: a === 3 && !f.programRead ? 'program' : null }));
    lib.setSprite(e(lib, 'cart'), G.prop('cart', { n: cartLeft() }));
    pl.carry = null; hold();
  };

  /* ---------- arriving, and moving from one season to the next ---------- */
  G.startBellwether = async function (o) {
    o = o || {};
    const s = S();
    if (o.flashback || s.back) return G.startEvening(o);
    G.setChapter('bellwether'); s.flags.bwPlayed = true;
    const first = !s.bw.act;
    if (first) { s.bw.act = 1; s.clock.day = 1; s.clock.min = 13 * 60 + 10; }
    s.age = ACTS[s.bw.act].age; G.clockHold = false; G.cong = null;
    N.clear(); for (const id of CAST) N.spawn(id);
    G.bwDress();
    for (const id of CAST) N.start(id);
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'bellwether' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go('bw_street', 'arrive', { nofade: true });
    // v1.2: the last box waits on the sidewalk and is picked up (boxUp false → true). A life saved by v1.1 before the box was set down still has it in his arms.
    if (first) { s.flags.boxUp = false; pl.place(W.maps.bw_street.spots.arrive12); W.snapCam(); }
    G.bwDress();
    if (s.bw.act === 1 && !s.flags.boxDown && s.flags.boxUp !== false) pl.carry = G.prop('boxes', { n: 1 });
    await ui.fade(false, 500);
    if (!s.flags.bwCard1) {
      s.flags.bwCard1 = true;
      const Hb = G.V12.bw;
      await G.v12.ageCard({ age: 22, from: s.entry === 'bellwether' ? null : 22, move: s.entry !== 'bellwether', place: 'Linden Street, Bellwether', text: Hb.age22, extra: `<p>${G.esc(Hb.credits)} <b>${s.money.credits}</b>.</p>${s.flags.given_university ? `<p class="fine"><span class="tag given">given</span> ${G.esc(Hb.givenLine)}</p>` : ''}<p class="fine">${G.esc(Hb.seasons)}</p>` });
      G.v12.keys('phone');
    }
  };
  B.openItems = function () {
    const s = S(), out = [], j = s.jobs.library;
    if (j && j.accepted && !j.paid) out.push('Mr. Whitlow’s cart is unfinished');
    for (const id in s.promises) { const p = s.promises[id]; if (p && p.status === 'open') out.push('a promise to ' + G.PEOPLE[p.to].name + ' is still open'); }
    return out;
  };
  /* a promise still open when Daniel leaves the season is a promise not kept */
  B.lapseAll = function () {
    const s = S();
    for (const id in s.promises) { const p = s.promises[id]; if (!p || p.status !== 'open') continue; p.status = 'broken'; p.brokenAt = L.stamp(); if (id === 'ellis_mower') s.flags.ellisLapsed = true; if (id === 'kareem_visit') s.flags.kareemLapsed = true; L.event('promise', 'Daniel moved on with his promise to ' + G.PEOPLE[p.to].name + ' unkept.', { person: p.to }); }
  };
  B.nextAct = async function () {
    const s = S(), a = s.bw.act, open = B.openItems();
    const T2 = a === 1 ? ['The next spring · age 23', 'Autumn closes. The months between are not played. Daniel keeps his shifts at the library, and then the library shuts.'] : ['A year on · age 24', 'A year of evenings at the masjid goes by between this page and the next.'];
    const r = await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h2>Turn the page to ${T2[0]}?</h2><p>${T2[1]}</p>${open.length ? '<p>Before you go: <b>' + open.join('; ') + '</b>. A promise left open here is not kept.</p>' : ''}<p class="fine">You can stay in this season as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay in this season' }]);
    if (r !== 'go') return false;
    await B.enterAct(a + 1); return true;
  };
  /* begin a season. Also used when the year turns after the Ramadan chapter, which borrows this street. */
  B.enterAct = async function (n) {
    const s = S(), a = n - 1;
    await ui.fade(true, 700);
    if (s.chapter !== 'bellwether') { G.setChapter('bellwether'); s.flags.bwPlayed = true; }
    s.flags.bwCard1 = true; // the arrival card belongs to the first autumn only
    B.lapseAll();
    s.bw.act = n; s.age = ACTS[n].age; G.dressDaniel(); s.clock.day = 1; s.clock.min = a === 1 ? 9 * 60 + 30 : 13 * 60 + 30; G.clockHold = false;
    L.event('memory', a === 1 ? 'A winter and a spring passed in Bellwether. Then lockdown: the library closed and the shifts stopped.' : 'A year of evenings at the masjid. Kareem gave Daniel a programme for a conference in Hall B.', {});
    if (!W.actor('whitlow')) { N.clear(); for (const id of CAST) N.spawn(id); } else N.stopAll();
    G.bwDress(); for (const id of CAST) N.start(id);
    await W.go('bw_apartment', 'desk', { nofade: true });
    await ui.fade(false, 600);
    if (a === 1) await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h1>Bellwether · the next spring · age 23</h1><p>Lockdown. The library is shut and Daniel’s shifts are on hold. Weeks at the desk by the window. The notebook is open at a new page.</p>`);
    else await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h1>Bellwether · a year on · age 24</h1><p>The street is open again. On the hall table there is a programme Kareem gave him: a community conference, Hall B, three o’clock today.</p>`);
    G.save(); return true;
  };

  /* ================= THE APARTMENT ================= */
  async function bed() {
    const m = now();
    if (m >= 1230 || m < 300) {
      const r = await choose([{ id: 'sleep', t: 'Sleep until seven', act: true }, { id: 'no', t: 'Not yet', act: true }]);
      if (r.id === 'no') return;
      const s = S(); await ui.fade(true, 700);
      if (m >= 1230) { s.clock.day++; s.clock.min = 420; G.bus.emit('newday'); } else s.clock.min = 420;
      if (s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
      pl.place(W.map.spots.bedside); await G.wait(600); G.save(); await ui.fade(false, 800);
      await think(act() === 2 ? 'The same quiet street.' : 'Light on the bricks across the alley.', 1700);
    } else {
      const r = await choose([{ id: 'rest', t: 'Lie down for an hour', act: true }, { id: 'no', t: 'Not now', act: true }]);
      if (r.id === 'rest') await B.pass(60, 'An hour goes by.');
    }
  }
  async function kitchen() {
    if (!L.hasItem('tea')) { await think('One cup and no tea. The market on the corner sells both.'); return; }
    const r = await choose([{ id: 'tea', t: 'Make tea and sit by the window', act: true }, { id: 'no', t: 'Later', act: true }]);
    if (r.id === 'tea') { await B.pass(30, 'Tea by the window. Half an hour.'); await think('The second cup stays on the shelf, ready.', 1800); }
  }
  async function boxes() {
    const f = F();
    if (act() === 1 && !f.unpacked) {
      const r = await choose([{ id: 'open', t: 'Open the box marked “desk”', act: true }, { id: 'no', t: 'Leave it', act: true }]);
      if (r.id !== 'open') return;
      f.unpacked = true; G.bwDress();
      await think('The old notebook, on top. Detroit is still on its first page.');
      G.device.open('life', { skin: 'journal' });
    } else await think(act() === 3 ? 'One box never got unpacked. It can go as it is.' : 'Winter clothes. They can wait.');
  }
  async function hall() {
    const f = F();
    if (act() === 3 && !f.programRead) {
      f.programRead = true; G.bwDress();
      await ui.card(`<p style="margin:0"><span class="tag lived">from Kareem</span></p><h2>Bellwether Community Conference</h2><div class="box"><ul><li><b>Hall B, the public library</b></li><li><b>3:00 pm</b> · Ustadh Bilal: “An ordinary morning of Arabic study in Egypt”</li><li>Questions welcome. Write yours on the back.</li></ul></div><p class="fine">In Kareem’s hand along the edge: “Sit near the front. Ask him anything.”</p>`);
      L.event('memory', 'Kareem’s programme: a conference in Hall B at three, on studying Arabic in Egypt.', { person: 'kareem' });
    } else await think(act() === 3 ? 'Keys. The programme is in my pocket.' : 'Keys, and a lease with my name on it.');
  }
  async function shelf() {
    const f = F(), opts = [];
    if (f.hasMalcolm) opts.push({ id: 'malcolm', t: f.readMalcolm ? 'Reread the chapter “Mecca”' : 'Read the chapter “Mecca”', act: true });
    if (f.translation) opts.push({ id: 'quran', t: 'Open the translation of the Qur’an', act: true });
    if (L.hasItem('riverstone')) opts.push({ id: 'stone', t: 'Pick up the flat stone', act: true });
    if (!opts.length) { await think('Textbooks from Cedar Bluff, and space for more.'); return; }
    opts.push({ id: 'no', t: 'Leave the shelf', act: true });
    const r = await choose(opts);
    if (r.id === 'malcolm') await B.readMalcolm('at home');
    else if (r.id === 'quran') await B.openTranslation();
    else if (r.id === 'stone') await think('Smooth on both sides. Dad kept it sixteen years.');
  }
  B.openTranslation = async function () {
    const f = F();
    if (!f.sawNumber) { f.sawNumber = true; await think('English, with notes. Inside the cover, in pencil: “Questions? Kareem, Bellwether Masjid” and a number.'); L.event('memory', 'Inside the cover of the translation Amos had pencilled a name and number: Kareem, Bellwether Masjid.', { person: 'amos' }); await G.v11.keepNumber(); }
    else await think(f.hardshipPage ? 'The ribbon is at Ash-Sharh, where I left it.' : 'He reads a few pages slowly and marks his place.');
  };

  /* ================= THE LIBRARY ================= */
  const BOOKS = ['diamond', 'circle', 'square', 'triangle', 'square'], BOOKCOL = ['#8a5a4a', '#5a7a5a', '#4a5a7a', '#9a8450', '#6a6a8a'];
  const job = () => S().jobs.library || (S().jobs.library = { title: 'Shelving at the public library', employer: 'Mr. Whitlow', wage: 14, placed: 0, slips: 0, holding: null });
  B.job = job;
  /* v1.2 · the first payday. In v1.0 and v1.1 the library stayed open after seven for an unfinished shift while Mr. Whitlow went home,
     so a late cart ended in an empty room with a task that pointed nowhere. Now:
     - the library shuts at seven. After that its door opens only to someone carrying one of its books back;
     - Mr. Whitlow keeps his desk past seven for as long as Daniel is inside with a shift that is not settled. Once Daniel has left
       after hours he has gone home (flags.whitlowGone) until nine;
     - a cart book cannot be carried out of the door. The cart itself is part of the saved life and keeps through any night. */
  const carrying = () => { const j = S().jobs.library; return !!(j && j.holding != null); };
  const shiftOwed = () => { const j = S().jobs.library; return !!(j && j.accepted && !j.done); };
  const inLib = () => !!W.map && W.map.id === 'bw_library';
  const libOpenForShift = () => OPEN.library() || carrying();
  B.libOpen = libOpenForShift; B.shiftOwed = shiftOwed; B.carrying = carrying;
  B.lateDesk = () => act() === 1 && shiftOwed() && inLib() && !F().whitlowGone && !OPEN.library();
  B.whitlowIn = () => { const w = W.actor('whitlow'); return !!w && w.map === 'bw_library'; };
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'bellwether' || s.back || G.busy || !W.map) return;
    const f = s.flags;
    if (OPEN.library()) { if (f.whitlowGone) f.whitlowGone = false; }
    else if (!inLib() && !f.whitlowGone) f.whitlowGone = true;
  });
  G.trig('whitlow_seven', () => B.lateDesk() && F().whitlowSeven !== day() && (() => { const w = W.actor('whitlow'); return w && W.here(w) && !w.moving; })(), async () => {
    const a = N.take('whitlow'), j = job(); F().whitlowSeven = day(); a.faceTo(pl);
    await say(a, j.placed >= BOOKS.length && j.holding == null ? X().sevenDone : X().sevenWork);
    N.release('whitlow');
  }, { ch: 'bellwether' });
  const waitNine = () => B.waitFor(540, { today: X().waitToday, tomorrow: X().waitTomorrow, capToday: X().capToday, capTomorrow: X().capTomorrow });
  async function cartAct() {
    const j = job(), lib = W.maps.bw_library;
    if (!j.accepted) { await think(X().cartLook); return; }
    if (j.holding != null) { await think(X().cartOne, 1500); return; }
    if (j.placed >= BOOKS.length) { await think(j.done ? X().cartDone : X().cartOwed); return; }
    j.holding = j.placed; hold(); lib.setSprite(lib.spots['@cart'], G.prop('cart', { n: cartLeft() }));
    // v1.2: no caption here. The task line names the mark and the book in his hands shows it; on a narrow screen the caption lay across two of the shelf marks.
  }
  async function shelfAct(k) {
    const j = job(), M = G.MARKS[k], lib = W.maps.bw_library, w = W.actor('whitlow');
    if (j.holding == null) {
      if (k === 'square' && j.sawMisfiled && !j.found) return misfiled();
      await think(X().shelves[k]); return;
    }
    const want = j.holding === 'misfiled' ? 'diamond' : BOOKS[j.holding];
    if (k !== want) {
      j.slips++; pl.hop = 1;
      if (w && W.here(w) && !j.toldMarks) { j.toldMarks = true; N.take('whitlow'); w.faceTo(pl); await say(w, X().wrong); N.release('whitlow'); }
      else await think(X().shelfWrong, 1900);
      return;
    }
    pl.carry = null; pl.hop = 1;
    if (j.holding === 'misfiled') { j.fixed = true; j.holding = null; await think(X().shelfHome); return; }
    j.placed++; j.holding = null; if (j.placed >= BOOKS.length) j.placedDay = day(); lib.setSprite(lib.spots['@cart'], G.prop('cart', { n: cartLeft() })); G.saveSoon();
    if (k === 'square' && !j.sawMisfiled) { j.sawMisfiled = true; await misfiled(); }
    if (j.placed >= BOOKS.length && !j.told) { j.told = true; await think(B.whitlowIn() ? X().last : X().lastGone); }
  }
  async function misfiled() {
    const j = job();
    await think(X().odd);
    const r = await choose([{ id: 'pull', t: X().oddTake, act: true }, { id: 'leave', t: X().oddLeave, act: true }]);
    if (r.id !== 'pull') return;
    j.found = true; j.holding = 'misfiled'; hold();
    await think(X().oddIs);
  }
  async function whitlowTalk(a) {
    a = N.take('whitlow'); a.faceTo(pl);
    const f = F(), j = job(), first = L.meet('whitlow', 'at the desk of the public library');
    try {
      if (act() === 2) {
        await say(a, 'Closed until they tell us otherwise. I come down for the returns.');
        if (j.done && !f.whitlowSheet) { f.whitlowSheet = true; await say(a, 'Your name is still on my sheet, Daniel. The shifts will come back.'); L.remembers('whitlow', 'sheet', 'He kept Daniel’s name on the shift sheet through the closure.'); }
        return;
      }
      if (act() === 3) {
        if (now() >= 880 && now() < 1000) { await say(a, f.conferenceAttended ? 'A good question you asked in there.' : 'Hall B is through the doorway. Sit anywhere.'); return; }
        if (f.conferenceAttended && !f.whitlowBye) {
          f.whitlowBye = true;
          await say(a, 'Egypt. Then I lose my best shelver.');
          const r = await choose([{ id: 'thanks', t: 'You gave me my first job here. Thank you.' }, { id: 'marks', t: 'I’ll look for the diamonds over there.' }]);
          await say(a, r.id === 'thanks' ? 'You gave the History shelf back its manners.' : 'They will not have my marks. Learn theirs.');
          L.learn('whitlow', 'He drew the four shelf marks himself, thirty years ago.'); L.remembers('whitlow', 'bye', 'Daniel came to say goodbye before Egypt.'); return;
        }
        await say(a, 'Thursdays, if you want the cart again.'); return;
      }
      // ---- autumn ---- (v1.2: worded in G.V12.whitlow; the check is walked; the lines for after seven are new)
      const H = X(), after = !OPEN.library();
      if (!j.offered) {
        await say(a, first ? H.hello : H.helloAgain);
        const o0 = [{ id: 'name', t: H.qName }, { id: 'work', t: H.qWork }]; if (f.pryceLead) o0.push({ id: 'pryce', t: H.qPryce });
        const r0 = await choose(o0);
        await say(a, r0.id === 'work' ? H.aWork : r0.id === 'pryce' ? H.aPryce : H.aName);
        await say(a, H.offer); await say(a, H.offer2);
        j.offered = true; j.offeredAt = L.stamp(); L.mark('wallet');
      } else if (!j.accepted) { if (j.declined) await say(a, H.declinedBack); await say(a, H.offerAgain); }
      if (!j.accepted) {
        for (; ;) {
          const r = await choose([{ id: 'yes', t: H.qYes }, { id: 'how', t: H.qHow }, { id: 'no', t: H.qNo }]);
          if (r.id === 'how') { await say(a, H.how); await say(a, H.how2); continue; }
          if (r.id === 'no') { j.declined = (j.declined || 0) + 1; await say(a, H.no); return; }
          break;
        }
        j.accepted = true; j.started = true; j.acceptedAt = L.stamp();
        L.event('work', H.workEvent, { person: 'whitlow' });
        await say(a, H.start);
        return;
      }
      if (!j.done) {
        if (j.placed < BOOKS.length || j.holding != null) { await say(a, j.sawMisfiled && !j.found ? H.hintDiamond : H.hintWork); return; }
        await choose([{ id: 'tell', t: H.tell }]);
        await say(a, after ? H.checkLate : j.placedDay != null && j.placedDay < day() ? H.checkMorning : H.check);
        // he is seen checking: along the four shelves and back to his desk
        const lib = W.maps.bw_library, sp = n => lib.spots[n];
        ui.caption(G.esc(H.checking), 6500);
        for (const n of ['s_triangle', 's_circle', 's_square', 's_diamond']) { await a.walkTo(sp(n).x, sp(n).y, { speed: 66, dir: 'up' }); a.dir = 'up'; await G.wait(n === 's_diamond' ? 700 : 260); }
        await a.walkTo(sp('whitlow').x, sp('whitlow').y, { speed: 66 }); a.faceTo(pl); ui.clearCaption();
        j.checkedAt = L.stamp();
        if (j.slips > 0) {
          await say(a, H.trouble);
          const r = await choose([{ id: 'true', t: H.rTrue }, { id: 'none', t: H.rNone }]);
          if (r.id === 'true') { G.emote(a, 'warm', 1200); await say(a, H.bTrue); L.trait('truthfulness', 3, 'Told Mr. Whitlow about the book he had put on the wrong shelf', 'The library shift'); L.trust('whitlow', 5, 'Daniel owned up to a slip nobody saw'); }
          else { await say(a, H.bNone); L.trait('truthfulness', -3, 'Said there was no trouble when there had been', 'The library shift'); }
        } else await say(a, H.clean);
        await G.fxFly('coins', a, pl, 620);
        const tx = L.pay(j.wage, { from: 'Bellwether Public Library', to: 'Daniel', reason: 'Shelving shift: one cart', kind: 'wage' });
        G.fxText('+' + j.wage + ' Credits', pl); j.done = true; j.paid = true; j.paidAt = L.stamp(); j.receipt = tx.id;
        L.skillPoint('First shelving shift at the public library'); G.v11.gain('observation', 1, 'Shelved a whole cart by its marks', 'cart');
        L.remembers('whitlow', 'shift', H.remShift + (j.slips ? '.' : H.remShiftClean));
        await say(a, H.pay);
      }
      if (j.done && !f.hasMalcolm) {
        if (j.fixed) {
          await say(a, H.found);
          await G.fxFly(G.prop('markbook', { mark: 'diamond', c: '#3a3034' }), a, pl, 620);
          f.hasMalcolm = true; L.item('autobiography'); G.v11.gain('observation', 1, 'Found the book shelved under the wrong mark', 'diamond');
          await say(a, H.lend); await say(a, H.mecca);
          L.event('memory', 'Borrowed The Autobiography of Malcolm X from the library after finding it misfiled.', { person: 'whitlow' });
          L.learn('whitlow', 'He had been hunting one misfiled biography since March.');
          ui.caption(G.esc(H.readWhere), 5000);
        } else {
          if (!j.sawMisfiled) j.sawMisfiled = true;
          await say(a, j.found ? H.goesUnder : H.oneMore);
        }
        return;
      }
      await say(a, f.readMalcolm ? H.afterRead : H.afterIdle);
    } finally { if (W.actor('whitlow')) N.release('whitlow'); }
  }
  B.readMalcolm = async function (where) {
    const f = F();
    await ui.ask(`<div class="step">The Autobiography of Malcolm X · the chapter “Mecca” · ${where}</div><div class="teach">On Hajj, Malcolm shared meals and worshipped with pilgrims of different races.</div><div class="fine">Daniel reads the pages about the shared meal twice.</div><div class="src">A library copy from Lives & Letters. The game summarises the chapter; it does not reproduce it.</div>`, [{ t: f.readMalcolm ? 'Close the book' : 'Keep reading' }]);
    ui.closePanel();
    if (f.readMalcolm) return;
    await think('Two chairs on the terrace at Cedar Bluff. One of them empty.');
    const r = await choose([{ id: 'table', t: 'They shared one meal. On my campus we couldn’t share a table.' }, { id: 'believe', t: 'What did they believe, to sit together like that?' }, { id: 'chair', t: 'I should have sat in that empty chair.' }], { label: 'Daniel writes in his notebook' });
    f.readMalcolm = true; f.malcolmNote = r.id; G.v11.gain('learning', 1, 'Read the chapter to its end', 'malcolm');
    L.event('memory', 'Read Malcolm X’s account of Hajj: pilgrims of different races sharing meals and worship. Daniel wrote: “' + r.t + '”', {});
    L.mark('life');
    await G.v11.firstPage();   // v1.1: the first page of the same notebook
    await B.pass(40, 'He reads until the chapter ends.');
    await think('I want to read the book those pilgrims believed in.');
  };

  /* ================= GREEN DOOR BOOKS ================= */
  async function amosTalk(a) {
    a = N.take('amos'); a.faceTo(pl);
    const f = F(), s = S(), first = L.meet('amos', act() === 2 ? 'at the door of Green Door Books' : 'at the table outside Green Door Books');
    try {
      if (act() === 2) { await say(a, f.translation ? 'Shut, like everyone. Did the book keep you company?' : 'Shut, like everyone. Knock if you need something to read.'); if (f.translation && !f.amosAsked) { f.amosAsked = true; const r = await choose([{ id: 'yes', t: 'It did. I have questions now.' }, { id: 'slow', t: 'Slowly. A page at a time.' }]); await say(a, r.id === 'yes' ? 'Then use the number in the cover.' : 'That is the right speed.'); L.remembers('amos', 'book', 'Daniel was still reading the translation in the spring.'); } return; }
      if (act() === 3) { if (f.conferenceAttended && !f.amosBye) { f.amosBye = true; await say(a, 'Egypt! Find me a bookseller there and send his name.'); L.remembers('amos', 'bye', 'Daniel told him he was leaving for Egypt.'); } else await say(a, 'A Credit for anything on the table.'); return; }
      const Hb = G.V12.bw;
      if (first) await say(a, Hb.amos1);
      if (!f.readMalcolm && !f.translation) { await say(a, Hb.amos2); const r = await choose([{ id: 'look', t: Hb.qLook }, { id: 'new', t: Hb.qNew }]); await say(a, r.id === 'new' ? Hb.aNew : Hb.aLook); return; }
      if (f.translation) { await say(a, 'A book like that is read slowly. Take your time with it.'); return; }
      const opts = [{ id: 'ask', t: f.amosHolding ? 'I’ve come for the translation.' : 'Do you have a translation of the Qur’an?' }];
      if (L.has('communication') && !f.amosKareem) opts.push({ id: 'who', t: 'Who else buys it from you?', skill: 'communication' });
      opts.push({ id: 'no', t: 'Another day.' });
      const r = await choose(opts);
      if (r.id === 'no') return;
      if (r.id === 'who') {
        f.amosKareem = true;
        await say(a, 'A man named Kareem, from the masjid down the block. By the box. He gives them away.');
        L.learn('amos', 'Kareem from the masjid buys translations from him by the box and gives them away.');
        L.usedSkill('communication', 'Green Door Books', 'Asked Amos one more question and heard Kareem’s name a season early.'); G.v11.gain('communication', 1, 'Asked Amos one more question', 'amoswho');
      }
      if (!f.amosAskedBook) { f.amosAskedBook = true; await say(a, 'One copy. Hilali and Khan, English. Nine Credits.'); }
      await G.v11.amosWhy(a);   // v1.1: what sends him to that shelf
      if (s.money.credits < 9) {
        f.amosHolding = true;
        await say(a, 'I’ll keep it under the counter until you have the nine.');
        L.remembers('amos', 'hold', 'He is keeping the translation aside for Daniel.');
        const lj = s.jobs.library;
        if (lj && lj.paid && f.amosHelpDay !== day()) { // the wage is spent: a way to earn the difference, so the story cannot stall
          const hlp = await choose([{ id: 'help', t: 'Is there work I could do for the difference?' }, { id: 'later', t: 'I’ll come back.' }]);
          if (hlp.id === 'help') {
            f.amosHelpDay = day();
            await say(a, 'Two crates of paperbacks to carry in and shelve. Two Credits.');
            await B.pass(25, 'Two crates, carried in and shelved.');
            await G.fxFly('coins', a, pl, 520);
            L.pay(2, { from: 'Green Door Books', to: 'Daniel', reason: 'Carried and shelved two crates for Amos', kind: 'wage' });
            L.remembers('amos', 'help', 'Daniel worked off the difference for the translation.'); G.v11.gain('craftsmanship', 1, 'Carried and shelved two crates for Amos', 'crates');
            if (s.money.credits >= 9) await say(a, 'That makes nine. Ask me again when you’re ready.');
          }
        } else await think('Nine Credits. Mr. Whitlow pays fourteen for a cart.');
        return;
      }
      const b = await choose([{ id: 'buy', t: 'Buy it · 9 Credits', act: true }, { id: 'wait', t: 'Not yet', act: true }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
      if (b.id !== 'buy') { f.amosHolding = true; await say(a, 'It will be here.'); return; }
      await G.fxFly('coins', pl, a, 520);
      L.pay(-9, { from: 'Daniel', to: 'Green Door Books', reason: 'English translation of the meanings of the Qur’an (Hilali–Khan)', kind: 'purchase' });
      await G.fxFly('book', a, pl, 620);
      f.translation = true; L.item('translation');
      L.event('memory', 'Bought an English translation of the meanings of the Qur’an from Amos and took it home.', { person: 'amos' });
      await say(a, 'I wrote a number inside the cover. The man it belongs to likes questions.');
      L.learn('amos', 'He pencils a phone number inside every translation he sells.');
      L.remembers('amos', 'sold', 'He sold Daniel his one copy of the translation.');
    } finally { if (W.actor('amos')) N.release('amos'); }
  }

  /* ================= THE CORNER MARKET ================= */
  async function salTalk(a) {
    a = N.take('sal'); a.faceTo(pl);
    const f = F(), s = S(), first = L.meet('sal', 'outside the corner market');
    try {
      if (first) await say(a, 'New face. Two-fourteen? Sal. Bread’s on the left, everything else is everywhere.');
      else await say(a, act() === 2 ? 'Flour’s gone again. Tea I have.' : 'What’ll it be?');
      if (L.hasItem('tea')) { await say(a, f.salCup === 'ready' ? 'Anybody use that second cup yet?' : 'You’re set for tea a while.'); return; }
      const r = await choose([{ id: 'tea', t: 'Tea, and a second cup · 3 Credits', act: true }, { id: 'no', t: 'Nothing today', act: true }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
      if (r.id !== 'tea') return;
      if (s.money.credits < 3) { await say(a, 'Three Credits. It’ll be here when you have it.'); return; }
      await G.fxFly('coins', pl, a, 520);
      L.pay(-3, { from: 'Daniel', to: 'The corner market', reason: 'Tea and a second cup', kind: 'purchase' });
      await G.fxFly('tincup', a, pl, 560); L.item('tea');
      await say(a, 'A second cup. Expecting company?');
      const r2 = await choose([{ id: 'ready', t: 'Not yet. I want to be ready when someone comes by.' }, { id: 'spare', t: 'In case the first one breaks.' }]);
      f.salCup = r2.id;
      await say(a, r2.id === 'ready' ? 'That’s how you get company.' : 'Practical.');
      L.remembers('sal', 'cup', r2.id === 'ready' ? 'Daniel bought a second cup to be ready for a guest.' : 'Daniel bought tea and a spare cup.');
    } finally { if (W.actor('sal')) N.release('sal'); }
  }

  /* ================= ELLIS AND THE RED MOWER ================= */
  G.trig('ellis_call', () => act() === 1 && !F().ellisMet && W.map.id === 'bw_street' && G.near(W.actor('ellis'), 78) && pl.y > 18 * T, async () => {
    const a = N.take('ellis'); F().ellisMet = true;
    G.emote(a, '!', 900); a.faceTo(pl); a.hop = 1;
    await say(a, 'Hey, neighbor!');
    await a.walkSpot('ellis_gate'); a.faceTo(pl);
    await say(a, 'You the one moved into 214? Ellis.');
    L.meet('ellis', 'over his fence on Linden Street');
    await say(a, G.V12.bw.ellis1);
    await ellisAsk(a);
    N.release('ellis');
  }, { ch: 'bellwether' });
  async function ellisAsk(a) {
    const f = F(), s = S(), late = now() >= 1065;
    const opts = [{ id: 'look', t: 'Let me take a look.' }, { id: 'promise', t: late ? 'I can come by tomorrow afternoon.' : 'I can come back later this afternoon.' }];
    if (s.money.credits >= 3) opts.push({ id: 'pay', t: 'I could put 3 Credits toward the repair shop.' });
    opts.push({ id: 'no', t: 'I can’t today. Sorry.' });
    const r = await choose(opts);
    if (r.id === 'look') { await say(a, 'Come through the gate.'); await pl.walkSpot('tray_d'); await a.walkSpot('ellis'); await fixMower(a); }
    else if (r.id === 'promise') {
      f.ellisPromise = 'open';
      L.promise('ellis_mower', { to: 'ellis', what: 'come back ' + (late ? 'tomorrow' : 'this') + ' afternoon to look at his mower', day: day() + (late ? 1 : 0) });
      await say(a, 'I’ll leave the fitting out. I’m here till the light goes, about a quarter to seven.');
    } else if (r.id === 'pay') {
      await G.fxFly('coins', pl, a, 520);
      L.pay(-3, { from: 'Daniel', to: 'Ellis', reason: 'Toward the mower’s repair-shop visit', kind: 'gift' });
      f.ellisContribution = true; G.bwDress();
      L.trait('generosity', 3, 'Put 3 Credits toward a neighbor’s repair', 'Ellis’s mower');
      await say(a, 'That’s decent of you. I’ll have the shop collect it.');
      L.remembers('ellis', 'mower', 'Daniel put 3 Credits toward the mower’s repair.'); L.trust('ellis', 4, 'Daniel helped pay for the repair');
    } else { f.ellisDeclined = true; await say(a, 'All right. See you around.'); L.remembers('ellis', 'mower', 'Daniel was busy the day the mower broke.'); }
  }
  /* v1.2 · the loose part is drawn large (js/play-v12.js): three collars to try on the shaft. It can be left and come back to; what was tried is kept. */
  async function fixMower(a) {
    const f = F(), skilled = L.has('craftsmanship'), M = G.V12.mower;
    if (!(await G.v12.mower(a, say, think))) return false;
    f.ellisRepair = 'fixed'; pl.hop = 1;
    await think(M.done, 1700);
    G.emote(a, 'warm', 1300); a.hop = 1;
    await say(a, skilled ? M.ellisFirst : M.ellisDone);
    L.usedSkill('craftsmanship', 'Ellis’s yard', skilled ? 'Daniel felt the flat edge and seated the collar at the first try.' : 'Daniel found the right collar by trying each one' + (f.mowerTries ? ' (' + f.mowerTries + ' that did not fit).' : '.'), !skilled);
    L.skillPoint('Fitted the collar on Ellis’s mower'); G.v11.gain('craftsmanship', 2, 'Fitted the collar on Ellis’s mower', 'mower');
    L.event('memory', 'Ellis and Daniel fitted the collar on his red mower.', { person: 'ellis' });
    L.remembers('ellis', 'mower', 'Daniel fitted the collar on his red mower.');
    L.learn('ellis', 'He mows the verge for the whole block, not only his own strip.');
    L.trust('ellis', 6, 'Daniel got the mower running');
    G.bwDress();
    return true;
  }
  async function ellisTalk(a) {
    a = N.take('ellis'); a.faceTo(pl);
    const f = F(), s = S(), p = s.promises.ellis_mower;
    try {
      if (!f.ellisMet) { f.ellisMet = true; L.meet('ellis', 'in his yard on Linden Street'); await say(a, act() === 2 ? 'Ellis. We’ve waved long enough, I’d say.' : 'Ellis. You’re the new one at 214.'); if (act() !== 1) return; }
      // a promise that lapsed: he says so first, and only then does it weigh on Daniel
      if (f.ellisLapsed && !f.ellisTold) {
        f.ellisTold = true;
        await say(a, 'I waited that afternoon. Then I borrowed the blue one from next door.');
        const r = await choose([{ id: 'own', t: 'I said I’d come and I didn’t. I’m sorry, Ellis.' }, { id: 'excuse', t: 'Something came up.' }]);
        L.trait('truthfulness', -5, 'Did not come back to Ellis on the afternoon he promised', 'Ellis’s mower');
        L.trust('ellis', -9, 'He waited and Daniel did not come');
        L.remembers('ellis', 'waited', 'He waited an afternoon for Daniel and borrowed a mower instead.');
        if (r.id === 'own') {
          await say(a, 'Help me walk it back next door, then.');
          await B.pass(10, 'They walk the borrowed mower back together.');
          L.promiseSet('ellis_mower', 'repaired'); L.trust('ellis', 4, 'Daniel owned it and helped carry the mower back');
          L.event('promise', 'Daniel told Ellis he was sorry and helped return the borrowed mower.', { person: 'ellis' });
        } else await say(a, 'It usually does.');
        return;
      }
      if (act() === 1) {
        if (f.ellisRepair === 'fixed') { await say(a, 'Hear that? Not a rattle.'); return; }
        if (f.ellisContribution) { await say(a, 'Shop says Thursday. Your three Credits are in the jar for it.'); return; }
        if (p && p.status === 'open') {
          if (day() === p.day && now() >= 780) {
            L.promiseSet('ellis_mower', 'kept'); f.ellisPromise = 'kept';
            await say(a, 'You came back when you said you would.');
            L.trait('truthfulness', 4, 'Came back to Ellis on the afternoon he promised', 'Ellis’s mower'); L.trust('ellis', 8, 'Daniel kept his word about the mower');
            L.remembers('ellis', 'kept', 'Daniel came back the afternoon he said he would.');
            await pl.walkSpot('tray_d'); await fixMower(a); return;
          }
          await say(a, 'Fitting’s on the tray whenever you’re ready. No rush till the afternoon.'); return;
        }
        if (f.ellisRepair === 'inspected') { await say(a, 'Tray’s where we left it.'); await fixMower(a); return; }
        await say(a, f.ellisDeclined ? 'Got a minute today?' : 'Still loose, that fitting.');
        await ellisAsk(a); return;
      }
      if (act() === 2) {
        if (!f.ellisSpring) {
          f.ellisSpring = true;
          await say(a, L.recalls('ellis', 'kept') || f.ellisRepair === 'fixed' ? 'Mower’s run all winter on your collar. Tomatoes this year.' : 'Quiet street. Tomatoes don’t mind.');
          const r = await choose([{ id: 'help', t: 'Need anything from the market? I’m going anyway.' }, { id: 'well', t: 'Keeping well, Ellis?' }]);
          if (r.id === 'help') { await say(a, 'Seed twine, if Sal has it. Kind of you to ask.'); L.trait('mercy', 3, 'Offered to fetch for an older neighbor during the closure', 'Ellis in the spring'); L.remembers('ellis', 'asked', 'Daniel asked if he needed anything during the closure.'); }
          else await say(a, 'Well enough. You?');
        } else await say(a, 'Still here, both of us.');
        return;
      }
      // a year on
      if (f.conferenceAttended && !f.ellisBye) {
        f.ellisBye = true;
        await say(a, 'Egypt. That’s a long way to go to read a book.');
        const r = await choose([{ id: 'why', t: 'I want to read it the way it was sent down.' }, { id: 'back', t: 'I’ll write. You’ll know where I am.' }]);
        if (s.people.ellis.trust >= 55) { await say(a, 'Then take this. The old collar. Something that fit.'); await G.fxFly('key', a, pl, 600); L.item('collar'); L.event('memory', 'Ellis gave Daniel the mower’s old collar to take with him.', { person: 'ellis' }); }
        else await say(a, r.id === 'back' ? 'You do that.' : 'Then go read it.');
        L.remembers('ellis', 'bye', 'Daniel told him about Egypt before he left.'); return;
      }
      await say(a, f.ellisRepair === 'fixed' ? 'Third summer on that collar.' : 'Afternoon, neighbor.');
    } finally { if (W.actor('ellis')) N.release('ellis'); }
  }

  /* ================= PASSERS-BY ================= */
  async function daleTalk(a) {
    a = N.take('dale'); a.faceTo(pl);
    const f = F(), first = L.meet('dale', 'on his round along Linden Street');
    try {
      if (act() === 1 && f.momCall && !L.hasItem('riverstone')) {
        await say(a, 'Two-fourteen, apartment 3? Parcel. It rattles.');
        await G.fxFly('envelope', a, pl, 620); L.item('riverstone');
        await ui.card(`<p style="margin:0"><span class="tag earned">a parcel from home</span></p><h2>A flat stone, and a note</h2><div class="box"><p style="font-family:Georgia,serif;font-style:italic">Danny, this was in my coat pocket since the river. Flat ones are for keeping. Still asking? Dad</p></div><p class="fine">The stone goes on the shelf by the desk.</p>`);
        L.event('memory', 'Dad mailed the flat stone he had kept since the river in Detroit, with a note: “Still asking?”', { person: 'marcus' });
        L.remembers('marcus', 'stone', 'He kept a flat stone from the river for sixteen years and mailed it to Bellwether.');
        return;
      }
      await say(a, first ? 'Dale. If it has a stamp, it comes through me.' : act() === 2 ? 'Mail still runs. About the only thing.' : 'Nothing for 214 today.');
    } finally { if (W.actor('dale')) N.release('dale'); }
  }
  async function theoTalk(a) {
    a = N.take('theo'); a.faceTo(pl);
    const first = L.meet('theo', 'on Linden Street');
    try {
      if (first) { await say(a, 'I’m Theo. Mr. Ellis fixes my chain when it comes off.'); const r = await choose([{ id: 'fast', t: 'You’re fast on that bike.' }, { id: 'ellis', t: 'He fixes everything, does he?' }]); await say(a, r.id === 'fast' ? 'Fastest on the block. There’s only me, though.' : 'Everything but his own mower.'); L.learn('theo', 'He rides the block after school and trusts Ellis with his bike chain.'); }
      else await say(a, F().ellisRepair === 'fixed' ? 'Mr. Ellis says you fixed the mower!' : 'Watch this. No hands. Nearly.');
    } finally { if (W.actor('theo')) N.release('theo'); }
  }
  // Mom rings on the first evening
  G.trig('mom_call', () => act() === 1 && !F().momCall && now() >= 1165 && now() < 1320 && !pl.carry, async () => {
    const f = F(); f.momCall = 'missed';
    ui.caption('The phone buzzes: <b>Mom</b>.', 4000);
    const r = await choose([{ id: 'answer', t: 'Answer', act: true }, { id: 'ring', t: 'Let it ring', act: true }]);
    if (r.id !== 'answer') { ui.caption('A message a minute later: “Call when the boxes are done. Dad is mailing you something. Love, Mom.”', 7000); L.event('memory', 'Mom rang on his first night in Bellwether. He let it ring; she left a message.', { person: 'ruth' }); return; }
    f.momCall = 'answered';
    const v = B.voice('Mom · on the phone');
    await B.phone(v, 'Did the boxes make it in one piece?');
    const a = await choose([{ id: 'cups', t: 'All but one. The cups survived.' }, { id: 'sit', t: 'I’m sitting on one right now.' }]);
    await B.phone(v, a.id === 'cups' ? 'Then you can have people in.' : 'Buy a chair, Daniel.');
    if (F().gradTalk) await B.phone(v, G.V12.bw.momCake);   // v1.2: the cake promised at graduation
    await B.phone(v, 'Your father found something in his coat. He’s mailing it. Don’t ask me what.');
    await B.phone(v, 'Are you eating?');
    await choose([{ id: 'market', t: 'There’s a market on the corner. I’ll go tomorrow.' }, { id: 'yes', t: 'Yes, Mom.' }]);
    await B.phone(v, 'Good. Goodnight, Danny.');
    L.learn('ruth', G.V12.bw.learnRuth);
    L.remembers('ruth', 'call', 'Daniel picked up on his first night in the apartment.');
    L.event('memory', 'Mom rang on his first night in Bellwether. Dad is mailing something.', { person: 'ruth' });
  }, { ch: 'bellwether' });

  /* the last box goes down inside the door */
  G.trig('bw_box', () => W.map.id === 'bw_apartment' && act() === 1 && !F().boxDown && F().boxUp !== false, async () => {
    F().boxDown = true; await pl.walkSpot('door'); pl.carry = null; pl.hop = 1;
    await think(G.V12.bw.boxDown);
    await think(F().pryceLead ? G.V12.bw.boxJobPryce : G.V12.bw.boxJob);
  }, { ch: 'bellwether' });

  /* ---------- wiring props ---------- */
  G.bwInit = function () {
    const st = W.maps.bw_street, ap = W.maps.bw_apartment, lib = W.maps.bw_library;
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; return e; };
    // apartment
    set(ap, 'bed', 'Bed', bed); set(ap, 'kitchen', 'Kettle', kitchen); set(ap, 'hall', 'Hall table', hall); set(ap, 'shelf', 'Bookshelf', shelf);
    for (const id of ['box1', 'box2', 'box3']) set(ap, id, 'Moving boxes', boxes);
    set(ap, 'desk', 'Desk', () => G.bwDesk(), 18);
    // library
    set(lib, 'cart', 'Book cart', cartAct, 18);
    for (const k of ['diamond', 'square', 'circle', 'triangle']) set(lib, 'sh_' + k, () => { const j = S().jobs.library; return j && j.holding != null ? 'Shelve it here · ' + G.MARKS[k].glyph : (k === 'square' && j && j.sawMisfiled && !j.found ? 'A red diamond among the squares' : G.MARKS[k].glyph + ' ' + G.MARKS[k].name); }, () => shelfAct(k), 18);
    const atDesk = () => { const w = W.actor('whitlow'); return !!w && W.here(w) && G.dist(w.x, w.y, lib.spots.whitlow.x, lib.spots.whitlow.y) < 12; };
    const deskNote = () => act() === 1 && !OPEN.library() && !B.whitlowIn();
    set(lib, 'counter', () => atDesk() ? 'Talk · ' + ui.nameOf(W.actor('whitlow')) : 'Look · A note on the desk', async () => {
      const w = W.actor('whitlow'); if (atDesk()) return whitlowTalk(w);
      await think(X().note);
      if (shiftOwed() && !carrying() && await waitNine()) { pl.place(lib.spots.door); W.snapCam(); }   // he went home, slept, and is at the door again at nine
    });
    lib.spots['@counter'].can = () => atDesk() || deskNote();
    set(lib, 'readtable', () => F().hasMalcolm ? 'Sit and read' : 'Reading table', async () => { if (!F().hasMalcolm) { await think('A green lamp and one chair facing away from the aisle.'); return; } await pl.walkSpot('seat'); pl.sit = 'up'; await B.readMalcolm('at the green lamp'); pl.sit = null; }, 18);
    set(lib, 'bin', 'Returns bin', () => think('Returns, waiting for the cart.'));
    set(lib, 'board', 'Notice board', () => think(act() === 3 ? 'Community conference, Hall B, three o’clock.' : 'Story hour, chess club, a lost glove.'));
    set(lib, 'lectern', 'Lectern', () => think('Hall B. The chairs are still warm on conference days.'));
    // street
    set(st, 'slot', 'Brass returns slot', () => think(act() === 2 ? 'Closed, but the slot still takes books.' : 'Returns slide into a padded bin behind the wall.'));
    set(st, 'mailbox', 'Mailbox', () => think('Collection at five.'));
    set(st, 'lib_notice', 'Notice on the library door', () => think('“Closed until further notice. Returns at the slot.”'));
    set(st, 'shop_notice', 'Notice on the green door', () => think('“Shut for now. Knock for orders. Amos.”'));
    set(st, 'conf_poster', 'Poster', () => think('“Bellwether Community Conference. Hall B. Today, three o’clock.”'));
    set(st, 'tray', 'Parts tray', async () => { const a = W.actor('ellis'); if (F().ellisRepair === 'fixed') return think('Two spare collars and a rag.'); if (!a || !W.here(a) || !F().ellisMet) return think('A tray of collars under a cloth. Not mine to touch.'); return ellisTalk(a); });
    set(st, 'mower', 'Red mower', () => think(F().ellisRepair === 'fixed' ? 'It starts on the first pull now.' : 'A red mower with a loose fitting.'));
    for (const id of ['bench_n', 'bench_g1', 'bench_g2']) set(st, id, 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await B.pass(30, act() === 1 ? 'Leaves come down across the green.' : 'The street goes about its day.'); });
    const amosDue = () => act() === 1 && F().readMalcolm && !F().translation;
    set(st, 'booktable', () => { const a = W.actor('amos'); return amosDue() && !(a && W.here(a)) ? 'Wait for Amos' : 'Book table'; }, async () => {
      const a = W.actor('amos'); if (a && W.here(a)) return amosTalk(a);
      await think('Paperbacks, a Credit each.');
      if (amosDue()) { await think('Amos keeps the table from ten until half past five.'); await B.waitFor(600, { today: 'Wait for ten o’clock', tomorrow: 'Go home and sleep; come back at ten', capToday: 'Ten o’clock. Amos carries the table out.', capTomorrow: 'The next morning, ten o’clock. Amos carries the table out.' }); }
    });
    // doors that are sometimes shut
    const w = id => st.warps.find(x => x.id === id);
    w('library').when = () => libOpenForShift();
    w('library').blocked = async () => {
      if (act() === 2) return think('Closed until further notice.');
      await think(X().doorShut);
      if (act() === 1 && shiftOwed()) await think(job().placed >= BOOKS.length ? X().doorOwed : X().doorCart);
      if (act() === 3 && F().programRead && !F().conferenceAttended) await B.waitFor(880, { today: 'Come back for the three o’clock session', tomorrow: 'Go home and sleep; come back for three o’clock', capToday: 'Twenty to three. People are going in.', capTomorrow: 'The next day, twenty to three. People are going in.' });
      else await waitNine();
    };
    // v1.2: the four shelf marks are never under the task line or the place chip (S09)
    { const a0 = lib.spots['@sh_diamond'], b0 = lib.spots['@sh_triangle']; lib.keep = [{ x: a0.x, y: a0.y - 2, w: b0.x + b0.w - a0.x, h: 18 }]; lib.camBias = 40; lib.keepView = true; }
    // a book from the cart stays in the building
    const out = lib.warps.find(x => x.id === 'out'); out.when = () => !carrying(); out.blocked = () => think(X().doorBook);
    w('masjid').when = () => !!F().metKareem;
    w('masjid').blocked = async () => {
      if (!F().calledKareem) return think(G.V12.bw.masjid);
      await think('Kareem said after six. He would be at the door.');
      if (now() < 1080 || now() >= 1290) await B.waitFor(1080, { today: 'Wait for six o’clock', tomorrow: 'Go home and sleep; come back at six', capToday: 'Six o’clock. The lamp over the door comes on.', capTomorrow: 'The next evening, six o’clock. The lamp over the door comes on.' });
    };
  };
})();

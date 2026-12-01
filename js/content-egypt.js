'use strict';
/* Palm Lane, Egypt (age 25): prayer times, people's daily routines, arrival, Daniel's room, the masjid. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  Object.assign(G.PEOPLE, { tariq: { name: 'Tariq', full: 'Tariq, classmate', look: 'extra1', where: 'The language school' }, ilyas: { name: 'Ilyas', full: 'Ilyas, classmate', look: 'extra2', where: 'The language school' } });

  /* ---------- simulated timetable (private game setting; awaits review). Unit counts follow FW-34. ---------- */
  G.PRAYERS = [{ n: 'Fajr', s: 290, e: 372, u: 2 }, { n: 'Dhuhr', s: 725, e: 930, u: 4 }, { n: 'Asr', s: 930, e: 1090, u: 4 }, { n: 'Maghrib', s: 1090, e: 1175, u: 3 }, { n: 'Isha', s: 1175, e: 1439, u: 4 }];
  const CONG = { Fajr: ['fathi', 'sayyid', 'gamal'], Dhuhr: ['fathi', 'hassan', 'nabil', 'yunus'], Asr: ['fathi', 'hassan', 'sayyid', 'nabil'], Maghrib: ['fathi', 'hassan', 'sayyid', 'sabri', 'yunus'], Isha: ['fathi', 'sayyid', 'nabil', 'hassan'] };
  function wday() { const w = S().worship; if (!w.today || w.today.day !== day()) w.today = { day: day(), st: {} }; return w.today; }
  G.wday = wday;
  G.prayerNowObj = () => G.PRAYERS.find(p => now() >= p.s && now() < p.e) || null;
  G.prayerOpen = () => { const p = G.prayerNowObj(); return p && !wday().st[p.n] ? p : null; };
  G.prayerTable = () => G.PRAYERS.map(p => { const st = wday().st[p.n], open = now() >= p.s && now() < p.e; return { name: p.n, start: p.s, units: p.u, now: open && !st, label: st === 'jumuah' ? 'Jumu‘ah · not in this build' : st === 'before' ? 'before he arrived' : st === 'row' ? 'prayed in the row' : st === 'alone' ? 'prayed on his own' : st === 'passed' ? 'the time passed' : open ? 'open now' : now() < p.s ? 'later today' : 'the time passed' }; });
  G.prayerHud = function () {
    const s = S(); if (s.chapter !== 'egypt' || !s.flags.muslim) return '';
    const p = G.prayerOpen();
    if (p) { const left = p.e - now(), row = G.cong && G.cong.p === p.n && G.cong.phase === 'forming'; return (left <= 30 ? `<span class="warn">${p.n} · ${Math.ceil(left)} min left</span>` : `${p.n} now${row ? ' · row forming' : ''}`) + (s.worship.wudu.valid ? ' · wudu ✓' : ''); }
    const nx = G.PRAYERS.find(q => q.s > now());
    return 'Next: ' + (nx ? nx.n + ' ' + G.fmtTime(nx.s) : 'Fajr ' + G.fmtTime(290)) + (s.worship.wudu.valid ? ' · wudu ✓' : '');
  };
  function setCong(p, phase) {
    const ids = CONG[p.n].slice(), slots = {}, order = [3, 4, 1, 0, 6]; let k = 0;
    for (const id of ids) slots[id] = id === 'fathi' ? 2 : order[k++];
    G.cong = { p: p.n, pr: p, ids, slots, phase, t0: p.s, space: false };
  }
  let lastMin = null;
  function syncPrayer() { const p = G.prayerOpen(); G.cong = null; if (p && now() < p.s + 50) setCong(p, now() >= p.s + 8 ? 'forming' : 'gathering'); }
  G.syncPrayer = () => { lastMin = now(); syncPrayer(); };
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'egypt') { lastMin = null; return; }
    const m = now();
    if (lastMin == null || m < lastMin || m - lastMin > 20) { lastMin = m; syncPrayer(); return; }
    for (const p of G.PRAYERS) {
      if (lastMin < p.s && m >= p.s) adhan(p);
      if (G.cong && G.cong.p === p.n && G.cong.phase === 'gathering' && m >= p.s + 8) G.cong.phase = 'forming';
      if (G.cong && G.cong.p === p.n && G.cong.phase !== 'praying' && m >= p.s + (W.map && W.map.id === 'egypt_masjid' ? 80 : 50)) rowWithout(p); // the row waits a while longer if Daniel is already in the masjid
      if (lastMin < p.e && m >= p.e && !wday().st[p.n]) { wday().st[p.n] = 'passed'; s.worship.prayers.push({ name: p.n, how: 'passed', at: L.stamp() }); L.event('worship', 'The time for ' + p.n + ' passed while Daniel was elsewhere.', { prayer: p.n }); L.mark('prayer'); }
    }
    if (lastMin < 1090 && m >= 1090) G.checkPromises();
    lastMin = m;
  });
  function adhan(p) {
    if (wday().st[p.n]) return;
    if (p.n === 'Dhuhr' && (day() - 1) % 7 === 5) { // Friday: the Jumu'ah gathering is not built yet, so nothing is shown in its place
      wday().st.Dhuhr = 'jumuah'; ui.caption('Friday. The lane walks to the Jumu‘ah gathering.<small>That gathering is not part of this first build.</small>', 8000); return;
    }
    setCong(p, 'gathering');
    const first = !F().firstAdhan; F().firstAdhan = true;
    ui.caption(`The adhan for ${p.n} sounds from the masjid.<small>${first ? 'Going is Daniel’s choice. The row forms in a few minutes; the time stays open until ' + G.fmtTime(p.e) + '.' : 'The row forms in a few minutes.'}</small>`, first ? 9000 : 6000);
    if (W.map && W.map.id === 'egypt_street') { const at = { x: 55.2 * T + 13, y: 9.5 * T }; G.fxRing(at, 'rgba(255,236,190,.95)', 80); setTimeout(() => G.fxRing(at, 'rgba(255,236,190,.95)', 80), 700); setTimeout(() => G.fxRing(at, 'rgba(255,236,190,.95)', 80), 1400); }
    L.mark('prayer');
  }
  async function rowWithout(p) { // the row prays without Daniel; he can still pray on his own afterwards
    const g = G.cong; g.phase = 'praying';
    const actors = rowActors(g);
    if (W.map && W.map.id === 'egypt_masjid') await G.routine.prayer(actors, p.n, p.u); else await G.wait(4000);
    if (G.cong === g) G.cong = null;
  }
  function rowActors(g) { const out = []; const im = W.actor('imam'); if (im && im.map === 'egypt_masjid') out.push(im); for (const id of g.ids) { const a = W.actor(id); if (a && a.map === 'egypt_masjid' && !a.moving) out.push(a); } return out; }

  /* ---------- routines ---------- */
  const EXIT = { egypt_masjid: 'from_masjid', egypt_shop: 'from_shop', egypt_class: 'from_school', egypt_room: 'from_home' };
  const HOME = { sayyid: 'from_home', hassan: 'from_shop', gamal: 'gamal', fathi: 'fathi_door', sabri: 'sabri', nabil: 'from_school', yunus: 'from_school', omar: 'omar1', ziad: 'arrive' };
  async function goMap(a, c, target, spot) {
    if (a.map === target) return;
    if (a.map === 'limbo') { a.map = 'egypt_street'; const s = W.maps.egypt_street.spots[HOME[a.id] || 'arrive']; a.x = s.x; a.y = s.y; }
    if (a.map !== 'egypt_street') await c.toMap('egypt_street', EXIT[a.map]);
    if (target !== 'egypt_street') await c.toMap(target, spot || 'door');
  }
  G.goMap = goMap;
  async function congregate(a, c) {
    const g = G.cong; if (!g || !g.ids.includes(a.id) || g.phase === 'done') return false;
    a.sit = null; if (a.id !== 'fathi') a.carry = null;
    await goMap(a, c, 'egypt_masjid');
    await c.walk('row' + g.slots[a.id]);
    a.dir = 'up';
    while (G.cong === g) await c.wait(300);
    a.pose = null; await c.wait(500 + Math.random() * 1800);
    await c.toMap('egypt_street', 'from_masjid');
    return true;
  }
  const limbo = async (a, c) => { a.map = 'limbo'; a.sit = null; await c.wait(1500); };
  let stallStock = 0, rackN = 3;
  function setStall(n) { stallStock = n; const m = W.maps.egypt_street, e = m.spots['@stall']; if (e) m.setSprite(e, G.prop('stall', { stock: n })); }
  function setRack(n) { rackN = n; const m = W.maps.egypt_street, e = m.spots['@rack']; if (e) m.setSprite(e, G.prop('breadrack', { n })); }
  G.egyptDayReset = function () { const m = now(); setStall(m >= 600 && m < 1230 ? 3 : 0); setRack(m >= 480 && m < 1080 ? 9 : m >= 1080 ? 3 : 3); };

  N.def('sayyid', { look: 'sayyid', map: 'egypt_street', spot: 'sayyid_sit', unknown: 'Man with the keys', act: a => G.talk.sayyid(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now(); if (m < 400 || m > 1300) { await limbo(a, c); continue; }
        await goMap(a, c, 'egypt_street');
        await c.walk('sayyid_sit'); a.sit = 'down';
        await c.wait(F().arrived ? 9000 + Math.random() * 7000 : 1200);
        if (!F().arrived || G.busy || G.cong) continue;
        a.sit = null; await c.walk('pot1'); a.dir = 'up'; a.hop = 1; await c.wait(1500); await c.walk('pot2'); a.dir = 'up'; a.hop = 1; await c.wait(1500);
      }
    } });
  N.def('hassan', { look: 'hassan', map: 'egypt_street', spot: 'hassan_stall', unknown: 'Man in the blue shirt', act: a => G.talk.hassan(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now(); if (m < 510 || m >= 1230) { if (stallStock) setStall(0); await limbo(a, c); continue; }
        if ((m >= 750 && m < 1050) || G.hassanInside || (S().job && S().job.started && !S().job.paid)) { await goMap(a, c, 'egypt_shop'); await c.walk('hassan'); a.dir = 'down'; await c.wait(2200); if (!G.busy) a.hop = .6; await c.wait(900); continue; }
        await goMap(a, c, 'egypt_street');
        if (stallStock < 3 && m < 750) { await c.walk('hassan_door'); a.carry = 'stack'; await c.walk('hassan_stall'); a.dir = 'left'; await c.wait(500); a.carry = null; setStall(stallStock + 1); await c.wait(900); continue; }
        if (stallStock < 3) setStall(3);
        await c.walk('hassan_stall'); a.dir = 'left'; await c.wait(2600);
      }
    } });
  N.def('gamal', { look: 'gamal', map: 'egypt_street', spot: 'gamal', unknown: 'The baker', act: a => G.talk.gamal(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now(); if (m < 300 || m > 1170) { await limbo(a, c); continue; }
        await goMap(a, c, 'egypt_street');
        if (rackN < 9 && m < 660) { await c.walk('gamal_door'); a.carry = 'breadtray'; await c.walk('gamal_rack'); a.dir = 'up'; await c.wait(600); a.carry = null; setRack(Math.min(9, rackN + 2)); await c.wait(1200); continue; }
        if (m > 1080 && rackN > 2) setRack(2);
        await c.walk('gamal'); a.dir = 'down'; await c.wait(2800);
      }
    } });
  N.def('sabri', { look: 'sabri', map: 'egypt_street', spot: 'sabri', unknown: 'Juice seller', act: a => G.talk.sabri(a),
    async routine(a, c) { for (; ;) { if (await congregate(a, c)) continue; const m = now(); if (m < 560 || m > 1330) { await limbo(a, c); continue; } await goMap(a, c, 'egypt_street'); await c.walk('sabri'); a.dir = 'left'; await c.wait(2600); if (!G.busy) a.hop = .7; await c.wait(1200); a.dir = 'down'; await c.wait(1800); } } });
  N.def('fathi', { look: 'fathi', map: 'egypt_street', spot: 'fathi_sit', speed: 15, unknown: 'Old man with a cane', act: a => G.talk.fathi(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now(), fl = F(); if (m < 420 || m > 1260) { await limbo(a, c); continue; }
        await goMap(a, c, 'egypt_street');
        if (m >= 970 && m < 1075 && fl['fathiBread'] !== day()) { // the afternoon walk for bread
          fl['fathiBread'] = day();
          await c.walk('fathi_bakery'); a.dir = 'up'; await c.wait(4200); a.carry = G.prop('basket', { bread: true });
          G.fathiWalking = true;
          for (const sp of ['fathi_rest1', 'fathi_rest2', 'fathi_door']) { await c.walk(sp); a.dir = 'down'; await c.wait(sp === 'fathi_door' ? 800 : 3200); }
          G.fathiWalking = false; a.carry = null; await c.wait(1500);
          continue;
        }
        await c.walk('fathi_sit'); a.sit = 'down'; await c.wait(3000);
      }
    } });
  N.def('omar', { look: 'omar', map: 'egypt_street', spot: 'omar1', speed: 40, unknown: 'Boy with a ball', act: a => G.talk.omar(a),
    async routine(a, c) {
      const ball = W.maps.egypt_street.spots['@ball'];
      for (; ;) {
        const m = now(), school = m < 840 && (day() - 1) % 7 < 5; if (m < 420 || m > 1100 || school || G.omarInShop) { ball.hidden = true; await limbo(a, c); continue; }
        await goMap(a, c, 'egypt_street'); ball.hidden = false;
        await c.walk('omar1'); a.dir = 'right'; ball.x = a.x + 8; ball.y = a.y - 5; await c.wait(700);
        a.hop = .6; ball.hidden = true; await G.fxFly('ball', { x: a.x + 8, y: a.y + 10 }, { x: 55.5 * T, y: 21 * T + 6 }, 620, 14); if (c.tok.cancelled) return;
        await G.fxFly('ball', { x: 55.5 * T, y: 21 * T + 6 }, { x: 52.6 * T, y: 22.6 * T + 10 }, 520, 6); if (c.tok.cancelled) return;
        ball.hidden = false; ball.x = 52.6 * T; ball.y = 22.6 * T - 4;
        await c.walk('omar2'); a.dir = 'left'; await c.wait(600);
        a.hop = .6; ball.hidden = true; await G.fxFly('ball', { x: a.x - 6, y: a.y + 10 }, { x: 45.6 * T, y: 22.4 * T + 10 }, 700, 10); if (c.tok.cancelled) return;
        ball.hidden = false; ball.x = 45.6 * T; ball.y = 22.4 * T - 4; await c.wait(900);
      }
    } });
  N.def('nabil', { look: 'nabil', map: 'egypt_class', spot: 'teacher', unknown: 'The teacher', act: a => G.talk.nabil(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now();
        if (m >= 455 && m < 735) { await goMap(a, c, 'egypt_class'); await c.walk('teacher'); a.dir = 'up'; await c.wait(2600); if (!G.busy) { a.dir = 'down'; await c.wait(2200); } continue; }
        if (m >= 735 && m < 930) { await goMap(a, c, 'egypt_class'); await c.walk('teacher_desk'); a.dir = 'down'; await c.wait(3000); continue; }
        if (m >= 930 && m < 1170) { await goMap(a, c, 'egypt_street'); await c.walk('court_bench'); a.sit = 'down'; await c.wait(3000); continue; }
        await limbo(a, c);
      }
    } });
  N.def('yunus', { look: 'yunus', map: 'egypt_class', spot: 'seat_yunus', unknown: 'A classmate', act: a => G.talk.yunus(a),
    async routine(a, c) {
      for (; ;) {
        if (await congregate(a, c)) continue;
        const m = now(), pr = S().promises.palm;
        if (m >= 465 && m < 735) { await goMap(a, c, 'egypt_class'); await c.walk('seat_yunus'); a.sit = 'up'; await c.wait(2500); continue; }
        if (pr && pr.status === 'open' && pr.day === day() && m >= 945 && m < 1090) { await goMap(a, c, 'egypt_street'); await c.walk('palm_y'); a.sit = 'down'; await c.wait(2000); continue; }
        if (m >= 735 && m < 1200) { await goMap(a, c, 'egypt_street'); await c.walk(m < 930 ? 'court_y' : 'juice_y'); a.dir = 'down'; await c.wait(3000); continue; }
        await limbo(a, c);
      }
    } });
  for (const [id, seat] of [['tariq', 'seat_x1'], ['ilyas', 'seat_x2']]) N.def(id, { look: G.PEOPLE[id].look, map: 'egypt_class', spot: seat, unknown: 'A classmate', act: a => G.talk.mate(a),
    async routine(a, c) { for (; ;) { const m = now(); if (m >= 470 && m < 735) { a.map = 'egypt_class'; const s = W.maps.egypt_class.spots[seat]; a.x = s.x; a.y = s.y; a.sit = 'up'; await c.wait(2500); } else await limbo(a, c); } } });
  N.def('imam', { look: 'imam', map: 'egypt_masjid', spot: 'imam_rest', unknown: 'The imam', act: a => G.talk.imam(a),
    async routine(a, c) { for (; ;) { if (G.cong) { a.sit = null; await c.walk('imam'); a.dir = 'up'; while (G.cong) await c.wait(300); a.pose = null; await c.wait(1500); continue; } await c.walk('imam_rest'); a.sit = 'down'; await c.wait(2500); } } });
  N.def('ziad', { look: 'ziad', map: 'limbo', spot: null, speed: 70, unknown: 'Boy on the bicycle', act: a => G.talk.ziad(a) });

  /* ---------- chapter start ---------- */
  G.egyptInit = function () {
    const st = W.maps.egypt_street, sp = (n, x, y, d) => st.spot(n, x, y, d);
    sp('sayyid_sit', 10.2, 17.72, 'down'); sp('pot1', 6.6, 18.2, 'up'); sp('pot2', 9.2, 18.2, 'up'); sp('home_front', 8, 18.4, 'up');
    sp('hassan_stall', 34.4, 17.9, 'left'); sp('hassan_door', 30, 17.8, 'down'); sp('stall_front', 32.6, 18.8, 'up'); sp('sign_read', 27.6, 18.4, 'up');
    sp('gamal', 18.4, 17.9, 'down'); sp('gamal_door', 20, 17.8, 'down'); sp('gamal_rack', 20.3, 18.4, 'up'); sp('bakery_front', 18.4, 19.1, 'up');
    sp('sabri', 60.6, 22.6, 'left'); sp('juice_front', 58.4, 23.9, 'up'); sp('juice_y', 56.2, 23.6, 'right');
    sp('fathi_sit', 50.2, 23.7, 'down'); sp('fathi_door', 39.6, 17.9, 'down'); sp('fathi_bakery', 19.4, 19.2, 'up'); sp('fathi_rest1', 26, 19.4, 'down'); sp('fathi_rest2', 33.6, 19.6, 'down');
    sp('omar1', 45, 21.4, 'right'); sp('omar2', 53.4, 22.2, 'left'); sp('palm_y', 49, 23.75, 'down'); sp('palm_d', 51.6, 24.2, 'left');
    sp('court_bench', 17.2, 8.4, 'down'); sp('court_y', 26.5, 7.4, 'down'); sp('masjid_front', 48.5, 18.5, 'up');
    W.maps.egypt_masjid.spot('imam_rest', 10.6, 5.6, 'down');
    G.LINKS['egypt_street>egypt_masjid'] = { x: 776, y: 292 }; G.LINKS['egypt_masjid>egypt_street'] = { x: 3.5 * T + 8, y: 12 * T + 11 };
    G.LINKS['egypt_street>egypt_shop'] = { x: 487, y: 292 }; G.LINKS['egypt_shop>egypt_street'] = { x: 7 * T + 8, y: 8 * T + 11 };
    G.LINKS['egypt_street>egypt_class'] = { x: 376, y: 86 }; G.LINKS['egypt_class>egypt_street'] = { x: 8 * T + 8, y: 9 * T + 11 };
    G.LINKS['egypt_street>egypt_room'] = { x: 128, y: 292 }; G.LINKS['egypt_room>egypt_street'] = { x: 7 * T + 8, y: 8 * T + 11 };
    st.put('ball', 45.6, 22, { id: 'ball', shadow: false, dy: 4 });
    // doors that keep hours
    const shopW = st.warps.find(w => w.id === 'shop'); shopW.when = () => now() >= 510 && now() < 1230; shopW.pushY = 8; shopW.blocked = async () => { await say(pl, 'Closed. Hassan opens after the morning bread.', { thought: true }); const t = G.nextThing(); if (t && /Hassan/.test(t.label)) await G.waitHere(); };
    const schW = st.warps.find(w => w.id === 'school'); schW.when = () => now() >= 440 && now() < 930; schW.pushY = 8; schW.blocked = async () => { await say(pl, now() < 440 ? 'The school is still locked. Class starts at eight.' : 'The classroom is locked for the day.', { thought: true }); const t = G.nextThing(); if (t && /class/.test(t.label)) await G.waitHere(); };
    const homeW = st.warps.find(w => w.id === 'home'); homeW.when = () => !!F().arrived; homeW.pushY = 8; homeW.blocked = () => say(pl, 'The landlord’s agent has the key. Someone here should know him.', { thought: true });
    G.roomInit(); G.masjidInit(); if (G.egyptInit2) G.egyptInit2();
  };
  const CAST = ['sayyid', 'hassan', 'gamal', 'sabri', 'fathi', 'omar', 'nabil', 'yunus', 'tariq', 'ilyas', 'imam', 'ziad'];
  G.startEgypt = async function (o) {
    o = o || {};
    const s = G.state, first = !s.flags.egyptStarted;
    G.setChapter('egypt'); L.jumpToAdult(); L.arriveEgyptDefaults();
    N.clear();
    for (const id of CAST) { const d = N.defs[id]; if (d.map === 'limbo') { const a = W.spawn(id, d.look, 'egypt_street', 'arrive', { speed: d.speed }); a.map = 'limbo'; a.unknown = d.unknown; a.act = () => d.act(a); } else N.spawn(id); }
    if (o.resume) { s.clock.min = o.resume.min; s.clock.day = o.resume.day; }
    else if (first) { s.clock.day = 1; s.clock.min = 14 * 60 + 5; s.worship.today = { day: 1, st: { Fajr: 'before', Dhuhr: 'before' } }; }
    G.egyptDayReset(); G.syncPrayer();
    for (const id of CAST) N.start(id);
    if (o.resume) await W.go(o.resume.map, { x: o.resume.x, y: o.resume.y, dir: o.resume.dir }, { nofade: true });
    else if (o.load) { await W.go(s.map && W.maps[s.map] && W.maps[s.map].ch === 'egypt' ? s.map : 'egypt_street', s.pos && s.pos.x ? s.pos : 'arrive', { nofade: true }); }
    else await W.go('egypt_street', 'arrive', { nofade: true });
    await ui.fade(false, 500);
    if (first) {
      s.flags.egyptStarted = true;
      G.checkpoint('egypt');
      const w = s.worship, ls = (ok, t) => `<li>${ok ? '✔' : '○'} ${t}</li>`;
      await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h1>Palm Lane, Egypt · age 25</h1><p>${s.flags.bwPlayed ? 'A lane with one palm in its square, as Ustadh Bilal said.' : 'One year after Bellwether.'} Daniel has come to study Arabic. He knows no one in this lane yet.</p>
        <div class="cols"><div class="box"><h3><span class="tag given">given</span> Daniel arrives with</h3><ul>${s.flags.bwPlayed ? (s.flags.given_university ? '<li>Chicago and the university, in the phone and the old notebook</li>' : '') : '<li>His history to age 24, in the phone and the old notebook</li>'}<li>20 Credits saved from a year of shifts</li>${s.flags.bwPlayed ? '' : '<li>Kareem as his mentor back home</li>'}</ul></div>
        <div class="box"><h3><span class="tag earned">earned</span> Yours so far</h3><ul>${ls(s.flags.question && s.entry === 'begin', 'The river with Dad, age 6')}${ls(!!s.flags.shahadahEarned, 'Bellwether: the search and the shahadah')}${ls(s.flags.lettersDone, 'Kareem’s three letters')}${ls(w.wuduLesson.independent, 'Wudu, shown on his own')}${ls(w.salahLesson.independent, 'The prayer, shown on his own')}</ul><p class="fine">Anything not ticked is still ahead. Kareem’s evening can be played from Daniel’s desk or the masjid.</p></div></div>
        <p class="fine">Everything from here on is earned in play: people, words, skill points, character, wages.</p>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
    }
  };
  G.bus.on('newday', () => { if (G.state && G.state.chapter === 'egypt') { G.egyptDayReset(); } });

  /* ---------- resting until an hour ----------
     A prayer whose time closes on the way, unprayed, is recorded exactly as it is when Daniel is elsewhere: “the time passed”.
     The player is told which prayers those are before confirming. Friday’s Dhuhr is the Jumu‘ah gathering, which this build does not show. */
  const friDhuhr = (d, p) => p.n === 'Dhuhr' && (d - 1) % 7 === 5;
  function missed(t) {
    const s = S(), out = []; if (!s.flags.muslim) return out;
    for (let d = s.clock.day; d <= t.day; d++) {
      const from = d === s.clock.day ? s.clock.min : 0, to = d === t.day ? t.min : 1440;
      for (const p of G.PRAYERS) { if (p.e <= from || p.e > to || friDhuhr(d, p)) continue; if (d === s.clock.day && wday().st[p.n]) continue; out.push({ d, p }); }
    }
    return out;
  }
  const listOf = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  G.skipWarn.egypt = function (t) {
    const ms = missed(t); if (!ms.length) return null;
    const s = S(), names = ms.map(x => x.p.n + (x.d > s.clock.day ? (x.d === s.clock.day + 1 ? ' tomorrow' : ' on ' + G.WEEK[(x.d - 1) % 7]) : '')), open = G.prayerOpen();
    const lines = ['That would pass over ' + listOf(names) + ' unprayed. ' + (ms.length > 1 ? 'Each' : 'It') + ' would be recorded as “the time passed”.'];
    if (open && ms.some(x => x.d === s.clock.day && x.p === open)) lines.push(open.n + ' is open now, until ' + G.fmtTime(open.e) + '.');
    const nx = G.PRAYERS.find(q => q.s > s.clock.min), alt = nx && !open ? { day: s.clock.day, min: nx.s - 1, label: 'the ' + nx.n + ' adhan', cap: 'Just before the ' + nx.n + ' adhan.' } : null;
    return { lines, note: 'passes ' + listOf(names), alt: alt && !missed(alt).length && alt.min < t.min + (t.day - s.clock.day) * 1440 ? alt : null };
  };
  G.skipFns.egypt = async function (t) {
    const s = S(), d0 = s.clock.day, m0 = s.clock.min, ms = missed(t);
    const to = d => { while (s.clock.day < d) { s.clock.day++; G.bus.emit('newday'); } };
    for (const x of ms) {
      to(x.d); s.clock.min = x.p.e; if (wday().st[x.p.n]) continue;
      wday().st[x.p.n] = 'passed'; s.worship.prayers.push({ name: x.p.n, how: 'passed', at: L.stamp() }); L.event('worship', 'The time for ' + x.p.n + ' passed while Daniel was elsewhere.', { prayer: x.p.n }); L.mark('prayer');
    }
    to(t.day);
    for (let d = d0; d <= t.day; d++) if ((d - 1) % 7 === 5 && (d > d0 || m0 < 725) && (d < t.day || t.min >= 725)) { if (d === t.day && !wday().st.Dhuhr) wday().st.Dhuhr = 'jumuah'; }
    s.clock.min = t.min + .5;
    if (t.day > d0 || m0 < 285) s_wudu(false, 'he slept through the night');
    if (t.day > d0 || (m0 < 1090 && t.min >= 1090)) G.checkPromises();
    G.egyptDayReset(); lastMin = s.clock.min; syncPrayer();
  };

  /* ---------- arrival: Amm Sayyid comes over with the key ---------- */
  G.talk = G.talk || {};
  G.trig('sayyid_arrival', () => !F().arrived && G.near(W.actor('sayyid'), 96) && W.map.id === 'egypt_street', async () => {
    const a = N.take('sayyid'), s = S(); a.sit = null;
    G.emote(a, '!', 900); await G.wait(500);
    await a.walkTo(pl.x + (pl.x < a.x ? 18 : -18), pl.y, {}); a.faceTo(pl); pl.faceTo(a);
    await say(a, 'You are the student from America?');
    const r = await choose([{ id: 'salam', t: 'Assalamu alaikum. Yes, I’m Daniel.' }, { id: 'hello', t: 'Hello. Yes, I’m Daniel.' }, { id: 'room', t: 'Yes. Is my room ready?' }]);
    if (r.id === 'salam') { a.hop = 1; G.emote(a, 'warm', 1300); await say(a, 'Wa alaikum assalam! Welcome, Daniel, welcome.'); }
    else if (r.id === 'hello') await say(a, 'Welcome, Daniel.');
    else { G.emote(a, '…', 1300); await G.wait(900); await say(a, 'Ready. First, welcome.'); }
    L.meet('sayyid', 'at the door of his building, Palm Lane');
    if (r.id === 'salam') { L.trust('sayyid', 6, 'Daniel greeted him with salam before anything else'); L.remembers('sayyid', 'greet', 'Daniel greeted him with salam the moment he arrived.'); }
    else if (r.id === 'room') { L.trust('sayyid', -4, 'Daniel asked about the room before greeting him'); L.remembers('sayyid', 'greet', 'Daniel asked for his room before saying hello.'); }
    else L.remembers('sayyid', 'greet', 'Daniel arrived on a Sunday afternoon with one suitcase.');
    a.carry = 'key'; await G.wait(350);
    await say(a, '', { ar: G.WORDS.miftah.ar, tr: 'miftāḥ', gloss: 'a key' });
    L.word('miftah', 'encounter', 'Amm Sayyid held up the room key');
    const r2 = await choose([{ id: 'rep', ar: G.WORDS.miftah.ar, tr: 'miftāḥ' }, { id: 'thx', t: 'A key. Thank you.' }]);
    if (r2.id === 'rep') { G.emote(a, 'warm', 1000); await say(a, 'Yes! Miftāḥ. You will learn quickly.'); }
    a.carry = null; await G.fxFly('key', a, pl, 520); L.item('key');
    await say(a, 'Third floor, the east room. Thirty years I have kept these keys.');
    L.learn('sayyid', 'He has kept the building’s keys for thirty years. Daniel’s room is the east one on the third floor.');
    s.flags.arrived = true;
    await say(a, 'The masjid is across the square. You will hear it.');
    N.release('sayyid');
  }, { ch: 'egypt' });
  G.talk.sayyid = async function (a) {
    a = N.take('sayyid'); a.faceTo(pl); const s = S();
    if (L.recalls('sayyid', 'jars') && !F().sayyidJars) { F().sayyidJars = true; await say(a, 'The jars were full this evening. Sabri says that was you.'); }
    else if (day() > 1 && !F()['sayyidDay' + day()]) { F()['sayyidDay' + day()] = true; await say(a, L.recalls('sayyid', 'greet') && s.people.sayyid.trust >= 55 ? 'Assalamu alaikum, Daniel! The east window woke you?' : 'Morning. The east window woke you?'); const r = await choose([{ id: 'a', t: 'Wa alaikum assalam. It did, before the alarm.' }, { id: 'b', t: 'It did. I didn’t need the alarm.' }]); await say(a, 'That room has woken students for thirty years.'); }
    else await say(a, now() > 1080 ? 'The lane is best at this hour. Sit, if you like.' : 'If the key sticks, lift the door a little.');
    N.release('sayyid');
  };

  /* ---------- Daniel's room ---------- */
  G.roomInit = function () {
    const m = W.maps.egypt_room, e = id => m.spots['@' + id];
    m.put('suitcase', 4.3, 6, { id: 'suitcase', dy: -2 });
    e('bed').label = 'Bed'; e('bed').reach = 16; e('bed').act = bed;
    e('desk').label = 'Desk · Kareem’s cards'; e('desk').act = desk;
    e('shelf').label = 'Shelf · the old notebook'; e('shelf').act = async () => { await say(pl, 'The paper notebook from Detroit. Same record as the phone.', { thought: true, auto: 1700 }); G.device.open('life', { skin: 'journal' }); };
    e('teatable').label = 'Sit for a while'; e('teatable').act = rest;
    m.zone(4, 3, 2, 1, { label: 'Washroom', act: async () => { await ui.fade(true, 250); await G.wait(500); s_wudu(false, 'he used the washroom'); S().clock.min += 3; await ui.fade(false, 250); } });
    G.trig('room_first', () => !F().roomSeen && W.map.id === 'egypt_room', async () => { F().roomSeen = true; await say(pl, 'East window. The sun will find me before any alarm.', { thought: true }); if (!S().worship.wuduLesson.independent || !F().lettersDone) await say(pl, 'Kareem’s cards are on the desk. That evening is still mine to go back to.', { thought: true }); }, { ch: 'egypt' });
  };
  function s_wudu(valid, why) { const had = S().worship.wudu.valid; if (!valid && !had) return; L.wudu(valid, why); if (!valid) ui.toast('prayer', 'Wudu needs renewing', why); }
  async function rest() {
    const p = G.PRAYERS.find(q => q.s > now());
    const r = await choose([{ id: 'hour', t: 'Sit for an hour', act: true }, p ? { id: 'adhan', t: 'Sit until the ' + p.n + ' adhan (' + G.fmtTime(p.s) + ')', act: true } : null, { id: 'no', t: 'Not now', act: true }].filter(Boolean));
    if (r.id === 'no') return;
    await ui.fade(true, 400); const t = r.id === 'hour' ? Math.min(now() + 60, p ? p.s - 1 : 1439) : p.s - 1; S().clock.min = t; G.egyptDayReset(); G.syncPrayer(); await G.wait(300); await ui.fade(false, 400);
  }
  G.restBench = rest;
  async function bed() {
    const m = now(), s = S();
    let opt;
    if (m >= 1140 || m < 285) opt = { id: 'fajr', t: 'Sleep until the Fajr adhan (4:50 am)', act: true };
    else if (m < 420) opt = { id: 'seven', t: 'Sleep until 7:00', act: true };
    else { await say(pl, 'Too early to sleep. The lane is still awake.', { thought: true }); return; }
    const r = await choose([opt, { id: 'no', t: 'Not yet', act: true }]);
    if (r.id === 'no') return;
    await ui.fade(true, 700);
    const open = G.prayerOpen(); if (open) { wday().st[open.n] = 'passed'; s.worship.prayers.push({ name: open.n, how: 'passed', at: L.stamp() }); L.event('worship', 'Daniel slept before praying ' + open.n + '.', { prayer: open.n }); }
    if (r.id === 'fajr') { if (m >= 1140) { s.clock.day++; G.bus.emit('newday'); } s.clock.min = 289.5; }
    else s.clock.min = 420;
    s_wudu(false, 'he slept through the night');
    pl.place(W.map.spots.bedside); G.egyptDayReset(); lastMin = s.clock.min; G.cong = null;
    await G.wait(700); G.save(); await ui.fade(false, 900);
    if (r.id === 'seven') await say(pl, 'Light on the floor already.', { thought: true, auto: 1600 });
  }
  async function desk() {
    const s = S(), w = s.worship, pending = !s.flags.lettersDone || !w.wuduLesson.independent || !w.salahLesson.independent;
    const opts = [];
    if (pending) opts.push({ id: 'back', t: 'Go back to the evening Kareem taught him (Bellwether, age 24)', act: true });
    opts.push({ id: 'cards', t: 'Kareem’s question cards', act: true }, { id: 'no', t: 'Leave the desk', act: true });
    const r = await choose(opts);
    if (r.id === 'back') await G.flashback();
    else if (r.id === 'cards') await questionCards();
  }
  async function questionCards() {
    const cs = G.WORSHIP.transferCases, w = S().worship;
    const left = cs.filter(c => !w.cases[c.id]);
    if (!w.wuduLesson.guided && !w.salahLesson.guided) { await say(pl, 'These only make sense after Kareem’s lessons.', { thought: true }); return; }
    if (!left.length) { await say(pl, 'I have answered all eight. They are saved under Prayer.', { thought: true }); return; }
    const c = left.find(x => w[x.lessonId + 'Lesson'].guided) || left[0];
    await G.lesson.caseAsk(c.id);
  }
  G.flashback = async function () {
    const r = await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h2>Go back to Bellwether, age 24?</h2><p>Kareem taught Daniel his letters, wudu and the prayer on one evening before Egypt. You can play that evening now. What you earn there comes back with you, and Palm Lane waits at this minute.</p>`, [{ id: 'go', label: 'Play that evening' }, { id: 'no', label: 'Not now' }]);
    if (r !== 'go') return false;
    await ui.fade(true, 500); await G.startBellwether({ flashback: true }); return true;
  };

  /* ---------- the masjid ---------- */
  G.masjidInit = function () {
    const m = W.maps.egypt_masjid, e = id => m.spots['@' + id];
    e('taps').label = 'Make wudu'; e('taps').reach = 20; e('taps').act = taps;
    e('shoes').label = 'Shoe shelf'; e('shoes').act = async () => { await say(pl, 'Shoes off here. The carpet starts past the doorway.', { thought: true }); };
    e('mushaf').label = 'Bookshelf'; e('mushaf').act = async () => { await say(pl, 'Copies of the Qur’an, spines worn smooth. Reading with a teacher belongs to a later build.', { thought: true }); };
    const r4 = m.spots.row4;
    m.zones.push({ kind: 'zone', x: r4.x - 9, y: r4.y - 12, w: 18, h: 20, label: 'Join the row', can: () => G.cong && G.cong.phase === 'forming' && G.cong.space, act: joinRow });
    m.zones.push({ kind: 'zone', x: 11.5 * T, y: 9 * T, w: 8 * T, h: 3 * T, label: () => 'Pray ' + (G.prayerOpen() ? G.prayerOpen().n : '') + ' on his own', can: () => G.prayerOpen() && !G.cong, act: prayAlone });
    G.trig('make_space', () => W.map.id === 'egypt_masjid' && G.cong && G.cong.phase === 'forming' && !G.cong.space && pl.x > 9 * T && rowActors(G.cong).length >= 2, async () => {
      const g = G.cong; g.space = true;
      const mover = W.actor(g.ids.find(id => g.slots[id] === 4)), beck = W.actor(g.ids.find(id => g.slots[id] === 3)), fathi = W.actor('fathi');
      if (mover && mover.map === 'egypt_masjid') { g.slots[mover.id] = 5; mover.walkSpot('row5').then(() => { mover.dir = 'up'; }); }
      const who = L.recalls('fathi', 'basket') && fathi && fathi.map === 'egypt_masjid' ? fathi : (beck && beck.map === 'egypt_masjid' ? beck : null);
      if (who) { who.dir = 'down'; G.emote(who, '!', 1200); who.hop = 1; await G.wait(500); if (who === fathi && !F().fathiRow) { await say(fathi, 'Here, beside me. The one who carried my bread.'); F().fathiRow = true; L.event('person', 'In the row, Amm Fathi kept the place beside him for Daniel.', { person: 'fathi' }); } await G.wait(400); who.dir = 'up'; }
      else await G.wait(700);
      if (!F().rowHint) { F().rowHint = true; ui.caption('The row opens a place for him.<small>Step into the gap and press E. Wudu comes first.</small>', 6000); }
    }, { ch: 'egypt' });
  };
  async function needLesson(kind) {
    const l = S().worship[kind + 'Lesson']; if (l.independent) return false;
    await say(pl, kind === 'wudu' ? 'Kareem taught me this at the station in Bellwether.' : 'Kareem prayed these movements beside me in Bellwether.', { thought: true });
    await G.flashback(); return true;
  }
  async function taps() {
    const s = S(), w = s.worship;
    if (await needLesson('wudu')) return;
    if (w.wudu.valid) {
      const r = await choose([{ id: 'keep', t: 'Keep the wudu he has', act: true }, { id: 'renew', t: 'Renew it', act: true }], { label: 'Wudu from ' + G.fmtTime(w.wudu.at.min) + ' · nothing has broken it' });
      if (r.id === 'keep') { ui.toast('prayer', 'Wudu carried forward', 'Made ' + L.fmt(w.wudu.at) + ' · still valid'); if (!w.carried) { w.carried = true; L.event('worship', 'Daniel kept the wudu he already had. Nothing had broken it.', {}); } return; }
    }
    await pl.walkSpot('tap'); pl.dir = 'right';
    await G.routine.wudu(pl);
    L.wudu(true); ui.toast('prayer', 'Wudu made', G.fmtTime(now()) + ' · carried until something breaks it');
  }
  async function joinRow() {
    const g = G.cong, p = g.pr, s = S();
    if (await needLesson('salah')) return;
    if (!s.worship.wudu.valid) { await say(pl, 'Wudu first. The taps are in the court by the door.', { thought: true }); return; }
    const r4 = W.map.spots.row4;
    await pl.walkTo(r4.x, r4.y, { straight: true }); pl.dir = 'up';
    g.phase = 'praying';
    const actors = rowActors(g); actors.push(pl);
    await G.wait(500);
    await G.routine.prayer(actors, p.n, p.u);
    wday().st[p.n] = 'row'; L.prayed(p.n, 'row');
    ui.toast('prayer', 'Prayed ' + p.n + ' in the row', 'Day ' + day() + ' · ' + G.fmtTime(now()));
    F().firstRow = true;
    const hMet = s.people.hassan && s.people.hassan.met, hA = W.actor('hassan');
    if (!hMet && g.ids.includes('hassan') && hA && hA.map === 'egypt_masjid') { const h = N.take('hassan'); G.cong = null; await G.talk.hassanMeet(h, p.n); N.release('hassan'); return; }
    G.cong = null;
    if (G.afterPrayer) await G.afterPrayer(p);
  }
  async function prayAlone() {
    const p = G.prayerOpen(), s = S(); if (!p) return;
    if (await needLesson('salah')) return;
    if (!s.worship.wudu.valid) { await say(pl, 'Wudu first. The taps are in the court by the door.', { thought: true }); return; }
    pl.dir = 'up'; await G.wait(300);
    await G.routine.prayer([pl], p.n, p.u);
    wday().st[p.n] = 'alone'; L.prayed(p.n, 'alone');
    ui.toast('prayer', 'Prayed ' + p.n + ' on his own', 'Day ' + day() + ' · ' + G.fmtTime(now()));
    if (G.cong && G.cong.p === p.n && G.cong.phase !== 'praying') G.cong = null;
  }
  G.talk.imam = async function (a) {
    a = N.take('imam'); a.sit = null; a.faceTo(pl);
    if (L.meet('imam', 'in the masjid on the square')) { await say(a, 'Assalamu alaikum. You are Sayyid’s new student.'); const r = await choose([{ id: 'a', t: 'Wa alaikum assalam. Daniel, from America.' }, { id: 'b', t: 'Yes. I’m Daniel.' }]); await say(a, 'I am Mustafa. The times are on your phone; the door is never locked.'); L.learn('imam', 'He has led the prayers in this small masjid since before the palm in the square was planted.'); }
    else await say(a, G.prayerOpen() ? 'The time is in. You are welcome in the row.' : 'Sit as long as you like. It is quiet between the prayers.');
    N.release('imam');
  };
})();

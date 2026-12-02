'use strict';
/* Growing up: Detroit (birth, the classroom, the box for the car), Maple Street near Chicago (10, 11, 17),
   Cedar Bluff University (18 to 22). The events follow the story outline and v1.1.3's early scenes; dialogue is original.
   Women in these years (Mom, Miss Hale, passers-by) are drawn like everyone else: faceless figures. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });

  Object.assign(G.PEOPLE, {
    hale: { name: 'Miss Hale', full: 'Miss Hale, his teacher in Detroit', look: 'hale', where: 'Room 4, Detroit' },
    brandt: { name: 'Mr. Brandt', full: 'Mr. Brandt, fifth-grade teacher', look: 'brandt', where: 'Maple Street School' },
    dev: { name: 'Dev', full: 'Dev, classmate', look: 'dev', where: 'Maple Street' },
    cam: { name: 'Cam', full: 'Cam, friend at Cedar Bluff', look: 'cam', where: 'Cedar Bluff University' },
    jonah: { name: 'Jonah', full: 'Jonah, a freshman in Hollis Hall', look: 'jonah', where: 'Cedar Bluff University' },
    pryce: { name: 'Mr. Pryce', full: 'Mr. Pryce, campus librarian', look: 'pryce', where: 'Cedar Bluff library' },
    andre: { name: 'Andre', full: 'Andre, a classmate in Room 4', look: 'kid2', where: 'Room 4, Detroit' }   // v1.2: the boy with the zipper has a name
  });
  G.PEOPLE.ruth.look = 'ruth'; G.PEOPLE.eli.look = 'eli'; G.PEOPLE.eli.full = 'Eli, friend from fifth grade';

  /* shared: time passing, a person placed for a scene, a page turned */
  G.pass = async function (min, text) {
    const s = S(); await ui.fade(true, 350);
    s.clock.min += min; if (s.clock.min >= 1440) { s.clock.min -= 1440; s.clock.day++; G.bus.emit('newday'); }
    await G.wait(260); if (text) ui.caption(text, 3600); await ui.fade(false, 350);
  };
  function cast(id, lookId, map, spot, o) {
    o = o || {};
    const a = W.spawn(id, lookId, map, spot, { speed: o.speed || 30 });
    a.setLook(lookId); a.unknown = o.unknown; a.act = o.act ? (() => o.act(a)) : null; a.sit = o.sit || null; a.pose = null; a.carry = null; a.hidden = false; a.mount = null; if (o.label) a.label = o.label;
    return a;
  }
  G.cast = cast;
  const show = (m, id, on) => { const x = m.spots['@' + id]; x.hidden = !on; if (x.sol) m.grid.rect(x.sol[0], x.sol[1], x.sol[2], x.sol[3], on ? 1 : 0); };
  G.showProp = show;

  /* v1.2 · every line in these years is worded in js/content-v12.js (G.V12). Thoughts are Daniel's own; narration has no speaker. */
  const R4 = () => G.V12.room4, H6 = () => G.V12.home6, MP = () => G.V12.maple, TN = () => G.V12.teen, UN = () => G.V12.uni;
  const tell = t => ui.tell(t);
  /* time passes with something happening behind the curtain (people leave, a place is set) */
  async function passDo(min, text, fn) {
    const s = S(); await ui.fade(true, 350);
    s.clock.min += min; if (s.clock.min >= 1440) { s.clock.min -= 1440; s.clock.day++; G.bus.emit('newday'); }
    if (fn) await fn();
    await G.wait(260); if (text) ui.caption(G.esc(text), 3800); await ui.fade(false, 350);
  }

  /* ================= DETROIT: the night he was born (v1.2: "My Little Miracle", js/intro-v12.js) ================= */
  G.startBirth = async function () {
    await G.v12.intro();
    await G.startDetSchool({});
  };

  /* ================= DETROIT: Room 4, his last week ================= */
  /* v1.2: the morning at the classroom door. Six-year-old Daniel lets go of the finger he closed his hand on the night he was born. */
  async function doorBeat() {
    const s = S(), f = s.flags, H = R4(), m = W.maps.det_school, d = m.spots.door;
    s.clock.min = 8 * 60 + 40; N.clear();
    const dad = cast('marcus', 'marcus', 'det_school', 'door');
    await W.go('det_school', 'door', { nofade: true });
    pl.place({ x: d.x - 7, y: d.y - 2, dir: 'right' }); dad.place({ x: d.x + 9, y: d.y - 1, dir: 'left' }); W.snapCam();
    cast('hale', 'hale', 'det_school', 'teacher_board', {});
    await ui.fade(false, 700); ui.caption(`<b>${G.esc(H.capMorning)}</b>`, 4600); await G.wait(900);
    await G.v12.closeup('door1', { hold: true });
    await say(dad, H.dadDoor);
    await choose([{ id: 'go', t: H.letGo, act: true }], { label: H.letGoLabel });
    await G.v12.closeup('door2', { ms: 1200 });
    await say(dad, H.dadBell);
    pl.walkSpot('mid'); await dad.walkTo(d.x, d.y + 14, { speed: 40 }); dad.map = 'limbo';
    f.doorBeat = true;
    await ui.fade(true, 600);
  }
  G.startDetSchool = async function (o) {
    const s = S(), f = s.flags, H = R4(); o = o || {};
    G.setChapter('detroit'); s.age = 6; G.dressDaniel(); pl.hidden = false; G.clockHold = true; f.detPart = 'school';
    const first = !f.detSchoolCard;
    if (first && !f.doorBeat) await doorBeat();
    s.clock.min = 14 * 60 + 50;
    N.clear();
    cast('hale', 'hale', 'det_school', 'teacher', { unknown: 'His teacher', act: haleTalk });
    if (!f.zipper) cast('andre', 'kid2', 'det_school', 'hook_k', { unknown: 'A classmate', act: zipper, label: 'Help with the zipper' });
    cast('kidg', 'kid3', 'det_school', 'hook_e', {});
    if (f.hasLetter) { cast('marcus', 'marcus', 'det_school', 'by_door', { act: dadAtDoor }); if (f.hasLetter === 'dad' && !f.dadHasLetter) pl.carry = 'envelope'; }   // reopened after the envelope: Dad is already at the door
    await W.go('det_school', o.load && s.pos && s.pos.x ? s.pos : 'hook_d', { nofade: true });
    await ui.fade(false, 600);
    if (first) {
      f.detSchoolCard = true;
      await tell(H.capBell);
      await G.v12.ageCard({ age: 6, from: 0, place: 'Detroit · Room 4', text: H.ageText, extra: `<p class="fine">${G.esc(G.V12.ui.remembered)}</p>` });
      G.v12.keys('notebook');
    }
  };
  async function zipper(a) {
    const f = F(), H = R4(); if (f.zipper) { await say(a, H.andreBye); return; }
    a.faceTo(pl); L.meet('andre', H.andreWhere);
    await say(a, H.andre1);
    const r = await choose([{ id: 'hold', t: H.zipHold, act: true }, { id: 'no', t: H.zipNo, act: true }]);
    if (r.id !== 'hold') return;
    f.zipper = true; pl.hop = 1; await G.wait(500);
    await say(a, H.andre2);
    L.trait('gentleness', 3, H.traitZip, 'Room 4');
    await say(a, H.andre3);
    await G.fxFly('paper', a, pl, 480); G.v11.keep('star'); L.event('memory', H.starEvent, { person: 'andre' });
    L.learn('andre', H.learnAndre); L.remembers('andre', 'zipper', H.remAndre);
    ui.caption(G.esc(H.andreStar), 3600);
    a.act = null; await a.walkSpot('door'); a.map = 'limbo';
  }
  async function haleTalk(a) {
    const f = F(), H = R4(); a.faceTo(pl);
    if (f.hasLetter) { await say(a, H.haleAgain); return; }
    L.meet('hale', 'in Room 4 in Detroit');
    await say(a, H.hale1);
    a.carry = 'envelope'; ui.caption(G.esc(H.haleGive), 4200); await G.wait(900);     // she is seen holding it out, and then it changes hands
    a.carry = null; await G.fxFly('envelope', a, pl, 700); pl.carry = 'envelope';
    await say(a, H.hale2);
    const r = await choose([{ id: 'book', t: H.qBook }, { id: 'dad', t: H.qDad }]);
    f.hasLetter = r.id; G.v11.keep('letter');
    L.learn('hale', H.learnHale); L.remembers('hale', 'letter', H.remHale); L.event('memory', H.eventHale, { person: 'hale' });
    const dad = cast('marcus', 'marcus', 'det_school', 'door', { act: dadAtDoor }); dad.walkSpot('by_door').then(() => dad.faceTo(pl), () => { });
    await say(a, r.id === 'book' ? H.aBook : H.aDad);
    if (r.id === 'book') pl.carry = null;
    await say(a, H.haleBye);
  }
  async function dadAtDoor(a) {
    const f = F(), H = R4(); a.faceTo(pl);
    await say(a, H.dadReady);
    if (f.hasLetter === 'dad' && pl.carry) { await G.fxFly('envelope', pl, a, 520); pl.carry = null; f.dadHasLetter = true; ui.caption(G.esc(H.dadPocket), 3400); await G.wait(900); }
    const r = await choose([{ id: 'river', t: H.qRiver }, { id: 'wait', t: H.qMinute }]);
    if (r.id === 'wait') { await say(a, H.aMinute); return; }
    await say(a, H.aRiver);
    await ui.fade(true, 600); pl.carry = null; f.detPart = 'river';
    await G.startDetroit();
  }

  /* ================= DETROIT: the box that goes in the car ================= */
  G.startDetHome = async function (o) {
    const s = S(), m = W.maps.det_home; o = o || {};
    G.setChapter('detroit'); s.age = 6; G.dressDaniel(); s.clock.min = 18 * 60 + 20; G.clockHold = true; s.flags.detPart = 'home';
    N.clear(); show(m, 'crib', false); show(m, 'armchair', true); show(m, 'box_a', true); show(m, 'box_car', true); show(m, 'table', true); show(m, 'sofa', false);
    cast('ruth', 'ruth', 'det_home', 'mom', { act: parents }); cast('marcus', 'marcus', 'det_home', 'dad', { act: parents });
    await W.go('det_home', o.load && s.pos && s.pos.x ? s.pos : 'door', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.detHomeSeen) { s.flags.detHomeSeen = true; await tell(H6().tell1); await tell(H6().tell2); }
  };
  /* who Daniel walked up to answers him: Mom, Dad, or the table itself */
  async function parents(a) {
    const f = F(), H = H6(), mom = W.actor('ruth'), dad = W.actor('marcus'), who = a && a.id;
    if (f.keptLetter) {
      if (who === 'marcus') { dad.faceTo(pl); await say(dad, H.dadLook); return; }
      if (who === 'ruth') { mom.faceTo(pl); await say(mom, f.letterPlace === 'book' ? H.momBook : H.momAlbum); return; }
      await think(f.letterPlace === 'book' ? H.tableBook : H.tableAlbum); return;
    }
    (who === 'marcus' ? dad : mom).faceTo(pl);
    if (who !== 'ruth') await say(dad, H.dadCome);   // spoken to Mom, Mom is the first to answer (the bot's finding on v1.2: “spoke to Mom, and Dad answered first”)
    await tell(H.tellRead);
    await say(mom, H.letter, { weight: true });
    await say(dad, H.dadGood);
    await say(mom, H.momWhere);
    const r = await choose([{ id: 'book', t: H.qBook }, { id: 'album', t: H.qAlbum }]);
    f.keptLetter = true; f.letterPlace = r.id;
    await say(r.id === 'book' ? mom : dad, r.id === 'book' ? H.aBook : H.aAlbum);
    L.event('memory', r.id === 'book' ? H.eventBook : H.eventAlbum, { person: 'hale' });
    if (S().people.hale && S().people.hale.met) L.learn('hale', R4().learnLetter);
    L.remembers('ruth', 'letter', H.remRuth);
    await say(dad, H.dadBox); f.dadBox = true;
  }
  async function boxCar() {
    const f = F(), H = H6(), m = W.maps.det_home;
    if (!f.keptLetter) { await think(H.boxNotYet); return; }
    const r = await ui.card(`<h2>${G.esc(H.leaveTitle)}</h2><p>${G.esc(H.leaveText)}</p>`, [{ id: 'go', label: H.leaveGo }, { id: 'stay', label: H.leaveStay }]);
    if (r !== 'go') return;
    // he is seen packing it; Mom and Dad go to the door
    const b = m.spots['@box_car']; pl.hop = .6; await G.fxFly('notebook', pl, { x: b.x + b.w / 2, y: b.y + 6 }, 520, 10);
    const mom = W.actor('ruth'), dad = W.actor('marcus'); if (mom) mom.walkSpot('door'); if (dad) dad.walkSpot('door'); await G.wait(900);
    L.event('memory', H.eventLeave, {});
    await ui.fade(true, 800); await G.startChicago({});
  }
  G.leadFns.detroitHome = function () {
    const f = F(), part = f.detPart, H = R4(), at = (map, id, h) => { const e = W.maps[map].spots['@' + id]; return { map, x: e.x + e.w / 2, y: e.y + e.h, h: h || e.h + 14 }; };
    if (part === 'school') return [f.hasLetter ? { main: true, text: H.leadDad, at: G.atActor('marcus') } : { main: true, text: H.leadHale, at: G.atActor('hale') }].concat(f.zipper || f.hasLetter ? [] : [{ text: H.leadZip, at: G.atActor('andre') }]);
    if (part === 'home') return [f.keptLetter ? { main: true, text: H6().leadBox, at: at('det_home', 'box_car') } : { main: true, text: H6().leadTable, at: G.atActor('ruth') }];
    return null;
  };

  /* ================= MAPLE STREET, NEAR CHICAGO ================= */
  const CHI = { 1: { age: 10, name: 'Fifth grade' }, 2: { age: 11, name: 'A year later' }, 3: { age: 17, name: 'Last year of high school' } };
  G.seasonFns.chicago = () => { const a = G.act('chicago'); return a ? CHI[a].name + ' · ' : ''; };
  const promiseOpen = () => { const p = S().promises.brandt_room; return !!(p && p.status === 'open'); };
  function chiDress() {
    const s = S(), a = G.act('chicago'), f = s.flags, st = W.maps.chi_street, sc = W.maps.chi_school, home = W.maps.chi_home;
    N.clear();
    show(st, 'van', a === 2); st.spots['@ball'].hidden = true;
    show(sc, 'stack', a === 3); for (const c of sc.chairs) c.hidden = a !== 3 || !!c.done;
    show(home, 'box', a === 1);
    home.setSprite(home.spots['@table'], G.prop('dtable', a === 3 ? { letter: true } : { bag: true }));
    const eliDoor = st.warps.find(w => w.id === 'eli'); eliDoor.when = () => G.act('chicago') === 1 && !!F().invited; eliDoor.blocked = () => think(G.act('chicago') === 1 ? MP().doorEli : f.friendMoved || G.act('chicago') > 2 ? 'There is a different doormat on the step. Eli really has moved away.' : 'Boxes are stacked inside Eli’s door.');
    const mom = cast('ruth', a === 3 ? 'ruth45' : 'ruth', 'chi_home', 'mom', { act: momKitchen });
    if (a === 1) {
      cast('brandt', 'brandt', 'chi_school', 'teacher_board', { unknown: 'The teacher', act: brandtTalk });
      if (!f.invited) { const e = cast('eli', 'eli', 'chi_school', 'hook_e', { unknown: 'A boy with paper slips', act: eliInvite }); e.carry = 'paper'; cast('kid1', 'kid1', 'chi_school', 'hook_k', {}); cast('kid2', 'kid2', 'chi_school', 'mid', {}); }
      else { cast('eli', 'eli', 'chi_eli', 'eli', { act: eliGame, sit: 'down' }); cast('kid1', 'kid1', 'chi_eli', 'k1', { sit: 'down' }); cast('kid2', 'kid2', 'chi_eli', 'k2', { sit: 'up' }); cast('eliDad', 'eliDad', 'chi_eli', 'eli_dad', { unknown: 'Eli’s father', act: eliDadTalk }); }
    } else if (a === 2) {
      if (!f.friendMoved) { cast('eli', 'eli', 'chi_street', 'court_e', { act: eliCourt }); st.spots['@ball'].hidden = false; }
    } else {
      cast('brandt', 'brandt', 'chi_school', 'teacher', { act: brandtTalk });
      if (!f.teenPlan) cast('dev', 'dev', 'chi_school', 'by_door', { unknown: 'A classmate', act: devAsk });
      else if (!f.chicagoWelcome && (f.teenPlan !== 'tomorrow' || !promiseOpen())) { cast('dev', 'dev', 'chi_street', 'court_e', { act: devCourt }); cast('teen1', 'teen1', 'chi_street', 'fence_a', {}); cast('teen2', 'teen2', 'chi_street', 'fence_b', {}); }
      cast('marcus', 'marcus45', 'chi_home', 'dad', { act: momKitchen });
    }
    if (G.v11) G.v11.chiDress();
    return mom;
  }
  G.startChicago = async function (o) {
    const s = S(); o = o || {};
    G.setChapter('chicago');
    const first = !s.acts.chicago;
    if (first) { s.acts.chicago = 1; s.clock.day = 1; s.clock.min = 15 * 60 + 5; }
    s.age = CHI[s.acts.chicago].age; G.dressDaniel(); G.clockHold = false;
    chiDress();
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'chicago' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go('chi_school', 'hook_d', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.chiCard) {
      s.flags.chiCard = true;
      await G.v12.ageCard({ age: 10, from: s.entry === 'chicago' ? null : 6, move: s.entry !== 'chicago', place: 'Maple Street, near Chicago', text: MP().age10, extra: s.entry === 'chicago' ? `<div class="box"><h3><span class="tag given">given</span> Daniel arrives with</h3><ul><li>Detroit, the river and Miss Hale’s letter, in his notebook</li></ul></div>` : '' });
      G.v12.keys('notebook');
      L.mark('map'); ui.note('map', 'Maple Street', G.V12.pages.mapCue);   // v1.2: the notebook has a Map page from here on
    }
  };
  async function chiNext() {
    const s = S(), a = G.act('chicago'), H = MP();
    const ok = await G.v12.goOn(a === 1 ? { title: H.next11Title, text: H.next11Text, go: H.go11, stay: H.stay10, still: [H.still10[0], L.hasItem('cap') ? null : H.still10[1]] } : { title: H.next17Title, text: H.next17Text, go: H.go17, stay: H.stay11, still: H.still11 });
    if (!ok) return false;
    await ui.fade(true, 700);
    s.acts.chicago = a + 1; s.age = CHI[a + 1].age; G.dressDaniel(); s.clock.day = 1; s.clock.min = a === 1 ? 15 * 60 + 30 : 15 * 60 + 10;
    L.event('memory', a === 1 ? H.eventYear : H.eventYears, {});
    if (a === 2) L.promise('brandt_room', { to: 'brandt', what: TN().promise, day: s.clock.day });
    chiDress();
    await W.go(a === 1 ? 'chi_street' : 'chi_school', a === 1 ? 'from_home' : 'mid', { nofade: true });
    await ui.fade(false, 600);
    await G.v12.ageCard(a === 1 ? { age: 11, from: 10, place: 'Maple Street · one year later', text: H.age11 } : { age: 17, from: 11, place: 'Maple Street · the last year of high school', text: TN().age17 });
    return true;
  }
  // --- fifth grade ---
  async function brandtTalk(a) {
    const f = F(), first = L.meet('brandt', 'at Maple Street School'), H = TN(); a.faceTo(pl);
    if (G.act('chicago') === 1) { await say(a, first ? MP().brandt1 : MP().brandt2); if (first) L.learn('brandt', MP().learnBrandt); return; }
    if (promiseOpen()) { if ((f.chairs || 0) >= 4) { await say(a, f.chicagoWelcome ? H.brandtLate : H.brandtDone); await roomDone(a); } else await say(a, H.brandtAsk); return; }
    await say(a, H.brandtBye);
  }
  async function eliInvite(a) {
    const f = F(), H = MP(); a.faceTo(pl);
    await say(a, H.eli1);
    ui.caption(G.esc(H.eliSlip), 4200);
    await G.fxFly('paper', a, pl, 700); pl.carry = 'paper';     // the slip is seen in his hand while he answers
    const r = await choose([{ id: 'yes', t: H.qYes }, { id: 'why', t: H.qWhy }]);
    await say(a, r.id === 'why' ? H.aWhy : H.aYes);
    pl.carry = null; a.carry = null;
    f.invited = true; G.v11.keep('slip');
    const sp = S().people.eli; if (sp && sp.origin === 'given') delete S().people.eli;
    L.meet('eli', 'at the coat hooks in fifth grade');
    L.learn('eli', H.learnEli);
    L.event('memory', H.eventEli, { person: 'eli' });
    await tell(H.tellAll);
    await ui.fade(true, 500);
    chiDress(); await W.go('chi_street', 'school_gate', { nofade: true });
    const e = cast('eli_walk', 'eli', 'chi_street', 'walk_a', { speed: 44 }), k1 = cast('k1_walk', 'kid1', 'chi_street', 'walk_b', { speed: 40 }), k2 = cast('k2_walk', 'kid2', 'chi_street', 'walk_c', { speed: 42 });
    await ui.fade(false, 500);
    for (const k of [e, k1, k2]) k.walkSpot('eli_door').then(() => { k.map = 'limbo'; }, () => { });
    await tell(H.tellRun);
  }
  G.trig('eli_floor', () => G.act('chicago') === 1 && F().invited && !F().friendGame && W.map.id === 'chi_eli', async () => {
    const e = W.actor('eli');
    await tell(MP().tellFloor);
    await pl.walkSpot('d_floor'); pl.sit = 'down';
    await eliGame(e);
  }, { ch: 'chicago' });
  async function eliDadTalk(a) { a.faceTo(pl); await say(a, F().eliDadMet ? MP().eliDadAgain : MP().eliDadHello); F().eliDadMet = true; }
  /* Eli's tin game. v1.2: a board to play on (js/play-v12.js). Playing and watching both carry the friendship on; nothing is taken for watching. */
  async function tinTurn(a, mode) { const r = await G.v12.tinLesson(a, mode); if (r && !r.left) { F().tinTurn = r.move; return true; } return false; }
  async function tinGames(a) {
    const T2 = G.V12.tin;
    for (; ;) {
      const g = await G.v12.tinGame(a); if (!g || g.left) return;
      await say(a, g.won ? T2.eliWin : T2.eliLose);
      if (g.won) G.v11.gain('observation', 1, T2.markWin, 'tinwin');
      const r = await choose([{ id: 'again', t: T2.rematch, act: true }, { id: 'no', t: T2.enough, act: true }]);
      if (r.id !== 'again') return;
    }
  }
  async function eliGame(a) {
    const f = F(), H = MP(), T2 = G.V12.tin;
    if (f.friendGame) {   // back for more, on any later visit
      await say(a, H.eliAgain);
      const r = await choose([{ id: 'play', t: T2.whole, act: true }, { id: 'no', t: T2.enough, act: true }]);
      if (r.id !== 'play') return;
      if (!f.tinTurn && !(await tinTurn(a, 'shown'))) return;
      await tinGames(a); return;
    }
    await say(a, H.eliSit);
    const r = await choose([{ id: 'shown', t: H.qShow }, { id: 'together', t: H.qTogether }, { id: 'watch', t: H.qWatch }]);
    let played = false;
    if (r.id === 'watch') { await say(a, H.aWatch); await tell(H.tellWatch); }
    else {
      played = await tinTurn(a, r.id);
      if (played && r.id === 'shown') { L.trait('patience', 3, H.traitShown, 'Eli’s tin game'); G.v11.gain('learning', 1, T2.markShown, 'tin'); }
      if (played) { await say(a, H.eliGot); const g = await choose([{ id: 'play', t: T2.whole, act: true }, { id: 'no', t: T2.enough, act: true }]); if (g.id === 'play') await tinGames(a); }
    }
    f.friendGame = played ? r.id : 'watched';
    L.trust('eli', 6, H.trustCame);
    L.remembers('eli', 'game', played ? H.remGame : H.remWatch);
    L.event('memory', played ? H.eventGame : H.eventWatch, { person: 'eli' });
    await G.pass(45, H.tellPlay); pl.sit = null;
    await say(a, H.eliThursday);
  }
  async function momKitchen(a) {
    const f = F(), act = G.act('chicago'), mom = W.actor('ruth'), H = MP(), K = TN(); mom.faceTo(pl);
    if (act === 1) {
      if (!f.invited) { await say(mom, H.momEarly); return; }
      if (!f.friendGame) { await say(mom, H.momGo); return; }
      if (!f.momHeard) {
        f.momHeard = true;
        await say(mom, H.momHow);
        const r = await choose([{ id: 'eli', t: H.qMomEli }, f.friendGame === 'watched' ? { id: 'watch', t: H.qMomWatch } : { id: 'game', t: H.qMomGame }]);
        await say(mom, r.id === 'eli' ? H.aMomEli : r.id === 'watch' ? H.aMomWatch : H.aMomGame);
        if (f.letterPlace) await say(mom, f.letterPlace === 'book' ? H.momLetterBook : H.momLetterAlbum);   // v1.2: she remembers where he chose to keep the letter, four winters ago
        L.remembers('ruth', 'eli', 'Daniel came home from Eli’s house with something to tell.');
      }
      await say(mom, H.momSnack); return;
    }
    if (act === 2) { await say(mom, f.friendMoved ? H.momFriend : H.momVan); return; }
    // age 17: the letter from the university
    if (!f.chicagoWelcome) { await say(mom, K.momLetter); return; }
    if (!f.collegeNotebook) {
      await say(mom, K.momRoom);
      const r = await choose([{ id: 'notebook', t: K.qNotebook }, { id: 'all', t: K.qAll }]);
      await say(mom, r.id === 'notebook' ? K.aNotebook : K.aAll);
      f.collegeNotebook = true;
      await say(W.actor('marcus'), K.dadDrive);
      L.event('memory', K.eventRoomNo, {});
      return;
    }
    const r = await ui.card(`<h2>${G.esc(K.leaveTitle)}</h2><p>${G.esc(K.leaveText)}</p>`, [{ id: 'go', label: K.leaveGo }, { id: 'stay', label: K.leaveStay }]);
    if (r !== 'go') return;
    if (promiseOpen()) { const p = S().promises.brandt_room; p.status = 'broken'; p.brokenAt = L.stamp(); L.event('promise', 'Daniel left for Cedar Bluff with Mr. Brandt’s chairs still out.', { person: 'brandt' }); }   // nobody is left to say so; the record only notes it
    await ui.fade(true, 800); await G.startUniversity({});
  }
  async function kitchenTable() {
    const f = F(), act = G.act('chicago'), H = MP();
    if (act === 1) {
      if (!f.friendGame) { await think(H.tableBefore); return; }
      if (!f.chicagoErrand) { f.chicagoErrand = true; await tell(H.tellSnack); if (G.v11 && G.v11.pocketMoney) await G.v11.pocketMoney(); }   // v1.1 (child review): pocket money
      await chiNext(); return;
    }
    if (act === 2) { if (!f.friendMoved) { await think(H.tableVan); return; } await chiNext(); return; }
    await think(f.collegeNotebook ? TN().tableRead : TN().tableLetter);
  }
  // --- a year later: the van ---
  async function eliCourt(a) {
    const f = F(), st = W.maps.chi_street, H = MP(), hoop = { x: st.spots['@hoop'].x + 9, y: st.spots['@hoop'].y + 22 }; a.faceTo(pl);
    if (f.friendMoved) return;
    await say(a, H.eliMove);
    st.spots['@ball'].hidden = true; await G.fxFly('ball', a, pl, 520); pl.carry = 'ball';     // Eli passes him the ball; it stays in his hands
    const r = await choose([{ id: 'play', t: H.qPlay }, { id: 'walk', t: H.qWalk }]);
    await say(a, r.id === 'play' ? H.aPlay : H.aWalk);
    pl.carry = null; await G.fxFly('ball', pl, hoop, 620, 26); G.sfx('rim');
    ui.caption(G.esc(H.tellShots), 3400); await G.wait(900);
    await G.fxFly('ball', a, hoop, 620, 26); G.sfx('rim');
    { const m = Math.max(40, 1060 - now()); await G.pass(m, now() + m <= 1100 ? H.passOrange : H.passLamps); }   // until twenty to six, when the light is orange: the words and the sky agree
    const dad = cast('eliDad', 'eliDad', 'chi_street', 'eli_dad', { unknown: 'Eli’s father' });
    await say(dad, H.eliDadCall, { who: H.whoEliDad });
    if (r.id === 'walk') { f.eliWalk = true; ui.caption(G.esc(H.tellWalk), 4200); await Promise.all([a.walkSpot('eli_door'), pl.walkTo(st.spots.eli_door.x - 18, st.spots.eli_door.y + 10)]); a.faceTo(pl); pl.faceTo(a); L.trait('mercy', 3, 'Walked Eli back to the van on his last afternoon', 'The last afternoon'); }
    else pl.carry = 'ball';
    await say(a, f.friendGame === 'watched' || !f.friendGame ? H.eliTinLid : H.eliTin);
    await G.fxFly('tin', a, pl, 620); G.v11.keep('tin');
    const r2 = await choose([{ id: 'thanks', t: H.qThanks }, { id: 'write', t: H.qWrite }]);
    await say(a, r2.id === 'thanks' ? H.aThanks : H.aWrite);
    f.friendMoved = true; f.eliBye = r2.id; if (pl.carry) { pl.carry = null; st.spots['@ball'].hidden = false; }   // the ball goes back on the court
    L.learn('eli', H.learnMoved);
    L.remembers('eli', 'tin', H.remTin);
    L.event('memory', H.eventMoved, { person: 'eli' });
    await a.walkSpot('eli_door'); a.map = 'limbo'; dad.map = 'limbo';
    await tell(H.tellGone);
  }
  // --- seventeen: three plans after school ---
  async function devAsk(a) {
    const f = F(), H = TN(); a.faceTo(pl); L.meet('dev', 'at the classroom door');
    await say(a, H.dev1);
    const r = await choose([{ id: 'now', t: H.qNow }, { id: 'later', t: H.qLater }, { id: 'tomorrow', t: H.qTomorrow }]);
    f.teenPlan = r.id;
    await say(a, r.id === 'now' ? H.aNow : r.id === 'later' ? H.aLater : H.aTomorrow);
    L.remembers('dev', 'plan', r.id === 'now' ? H.remNow : r.id === 'later' ? H.remLater : H.remTomorrow);
    await a.walkSpot('door'); chiDress();
  }
  async function chairAct(e) {
    if (pl.carry) { await think(TN().chairOne, 1500); return; }
    e.hidden = true; e.done = true; pl.carry = G.prop('foldchair');
  }
  async function stackAct() {
    const f = F(), H = TN();
    if (!pl.carry) { await think((f.chairs || 0) >= 4 ? H.stackDone : H.stackLeft + ' ' + (4 - (f.chairs || 0)) + ' ' + H.stackMore); return; }
    pl.carry = null; pl.hop = 1; f.chairs = (f.chairs || 0) + 1;
    const sc = W.maps.chi_school; sc.setSprite(sc.spots['@stack'], G.prop('chairstack', { n: 4 + f.chairs }));
  }
  async function roomDone(a) {
    const f = F(), H = TN(), late = !!f.chicagoWelcome;
    L.promiseSet('brandt_room', 'kept');
    if (late) { L.trait('truthfulness', 1, 'Came back to fold the chairs after playing first', 'Three plans after school'); L.trust('brandt', 3, H.trustRoomLate); }
    else { L.trait('truthfulness', 3, H.traitRoom, 'Three plans after school'); L.trust('brandt', 6, H.trustRoom); }
    G.v11.gain('craftsmanship', 1, 'Stacked the meeting-room chairs square', 'chairs');
    if (!late && f.teenPlan === 'tomorrow') await G.pass(Math.max(30, 1440 + 930 - now()), H.passNext);
    chiDress();
  }
  async function devCourt(a) {
    const f = F(), H = TN(); a.faceTo(pl);
    if (promiseOpen() && f.teenPlan !== 'now') { await say(a, H.devChairs); return; }
    await say(a, f.teenPlan === 'tomorrow' ? H.devTomorrow : f.teenPlan === 'now' ? H.devNow : H.devLater);
    L.remembers('dev', 'came', H.remCame);
    await G.v11.devPlace(a);   // v1.1: why Dev saves a place
    await tell(H.tellFence);
    const r = await choose([{ id: 'room', t: H.qFour }, { id: 'us', t: H.qUs }]);
    const eli = !!(S().people.eli && S().people.eli.met);
    if (r.id === 'room') {
      const t1 = W.actor('teen1'), t2 = W.actor('teen2'); if (t1) t1.walkSpot('court_d'); if (t2) await t2.walkSpot('court');
      await tell(eli ? H.tellRoom : H.tellRoomPlain);
      L.trait('generosity', 3, 'Made room on the court for two who were waiting at the fence', 'The place he saved'); G.v11.gain('communication', 1, 'Made room on the court for two more', 'fence');
      L.event('memory', eli ? H.eventRoom : H.eventRoomPlain, eli ? { person: 'eli' } : {});
    } else await say(a, H.aUs);
    f.chicagoWelcome = r.id; L.remembers('dev', 'court', r.id === 'room' ? H.remRoom : H.remUs);
    await G.v11.devShot(a);
    // the game, and then everybody goes home: nobody is left standing at the fence, and Dev cannot be asked the same thing twice
    await passDo(50, H.passGame, () => { for (const id of ['teen1', 'teen2']) { const x = W.actor(id); if (x) x.map = 'limbo'; } });
    await say(a, H.devBye);
    a.act = null; await a.walkSpot('school_gate'); a.map = 'limbo';
    if (G.v11) G.v11.chiDress();
  }
  G.leadFns.chicago = function () {
    const f = F(), a = G.act('chicago'), cur = W.map.id, out = [], H = MP(), K = TN();
    const DOOR = { chi_school: 'from_school', chi_home: 'from_home', chi_eli: 'from_eli' };
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'chi_street') { const s = W.maps.chi_street.spots[DOOR[map]]; return { map: cur, x: s.x, y: s.y - 8, h: 48 }; } const s = W.maps[cur].spots.door; return { map: cur, x: s.x, y: s.y + 12, h: 16 }; };
    const who = id => { const x = W.actor(id); return x && W.maps[x.map] ? at(x.map, x.x, x.y, 40) : null; };
    const prop = (map, id) => { const e = W.maps[map].spots['@' + id]; return at(map, e.x + e.w / 2, e.y + e.h, e.h + 14); };
    const table = prop('chi_home', 'table');
    if (a === 1) {
      if (!f.invited) out.push({ main: true, text: H.leadEli, at: who('eli') });
      else if (!f.friendGame) out.push({ main: true, text: H.leadHouse, at: at('chi_eli', 0, 0) });
      else if (!f.momHeard) out.push({ main: true, text: H.leadMom, at: who('ruth') });
      else out.push({ main: true, text: H.leadSnack, at: table });
    } else if (a === 2) {
      if (!f.friendMoved) out.push({ main: true, text: H.leadCourt, at: who('eli') });
      else out.push({ main: true, text: H.leadHome11, at: table });
    } else {
      const open = promiseOpen(), chairs = (f.chairs || 0) >= 4;
      const fold = () => chairs ? { main: true, text: K.leadBrandt, at: who('brandt') } : { main: true, text: pl.carry ? K.leadCarry : (f.chicagoWelcome ? K.leadChairsAfter : K.leadFold + ' ' + (4 - (f.chairs || 0)) + ' ' + K.leadFoldN), at: pl.carry ? prop('chi_school', 'stack') : (() => { const c = W.maps.chi_school.chairs.find(x => !x.hidden); return c ? at('chi_school', c.x + 5, c.y + 14, 26) : null; })() };
      if (!f.teenPlan) out.push({ main: true, text: K.leadDev, at: who('dev') });
      else if (!f.chicagoWelcome && f.teenPlan === 'now') out.push({ main: true, text: K.leadCourtNow, at: who('dev') });
      else if (open && !f.chicagoWelcome) out.push(fold());
      else if (!f.chicagoWelcome) out.push({ main: true, text: f.teenPlan === 'tomorrow' ? K.leadCourtTomorrow : K.leadCourtLater, at: who('dev') });
      else { out.push({ main: true, text: f.collegeNotebook ? K.leadMom : K.leadLetter, at: who('ruth') }); if (open) out.push(Object.assign(fold(), { main: false })); }
    }
    return out;
  };
  /* v1.2 · the latest hour the walking clock may reach before the scene ahead, so the light agrees with the words (see guide.js) */
  G.capFns.detroit = () => F().detPart === 'river' ? 17 * 60 + 35 : null;
  G.capFns.chicago = function () {
    const f = F(), a = G.act('chicago');
    if (a === 1) return !f.invited ? 15 * 60 + 40 : !f.friendGame ? 16 * 60 + 30 : 17 * 60 + 55;
    if (a === 2) return !f.friendMoved ? 16 * 60 + 40 : 18 * 60 + 5;
    return !f.chicagoWelcome ? 16 * 60 + 10 : 17 * 60 + 50;
  };

  /* ================= CEDAR BLUFF UNIVERSITY ================= */
  const UNI = { 1: { age: 18, name: 'First year' }, 2: { age: 20, name: 'Third year' }, 3: { age: 21, name: 'Final year' }, 4: { age: 22, name: 'Graduation day' } };
  G.seasonFns.university = () => { const a = G.act('university'); return a ? UNI[a].name + ' · ' : ''; };
  function uniDress() {
    const s = S(), a = G.act('university'), f = s.flags, c = W.maps.uni_campus;
    N.clear();
    for (const e of c.grad) { e.hidden = a !== 4; if (e.sol) c.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], a === 4 ? 1 : 0); }
    cast('pryce', 'pryce', 'uni_library', 'pryce', { unknown: 'The librarian', act: pryceTalk });
    if (a === 1) {
      if (f.librarySeat) cast('cam', 'cam', 'uni_campus', 'terr_cam', { unknown: 'A classmate with two sandwiches', act: camLunch, sit: 'down' });   // v1.2: lunch is the next day at noon, after the first evening in the library
      cast('stu1', 'stu1', 'uni_campus', 'terr_x1', { sit: 'down' }); cast('stu3', 'stu3', 'uni_campus', 'terr_x2', { sit: 'down' }); cast('stu2', 'stu2', 'uni_campus', 'terr_x3', { sit: 'down' });
      if (!f.jonahHelped) cast('jonah', 'jonah', 'uni_campus', 'jonah', { unknown: UN().jonahWho, act: jonahTalk }).carry = G.prop('boxes', { n: 1 });
    } else if (a === 2) {
      cast('stu1', 'stu1', 'uni_campus', 'terr_x1', { sit: 'down' }); cast('stu2', 'stu2', 'uni_campus', 'terr_x4', { sit: 'down' });
    } else if (a === 3) {
      cast('stu3', 'stu3', 'uni_campus', 'terr_x3', { sit: 'down' });
      if (f.jonahHelped) cast('jonah', 'jonah', 'uni_campus', 'quad', { act: jonahTalk });
    } else {
      cast('ruth', 'ruth50', 'uni_campus', 'mom_seat', { act: momGrad, sit: 'up' }); cast('marcus', 'marcus50', 'uni_campus', 'dad_seat', { act: momGrad, sit: 'up' });
      cast('cam', 'cam', 'uni_campus', 'cam_seat', { act: camGrad, sit: 'up' }); cast('stu1', 'stu1', 'uni_campus', 'g1', { sit: 'up' }); cast('stu2', 'stu2', 'uni_campus', 'g2', { sit: 'up' }); cast('stu3', 'stu3', 'uni_campus', 'g3', { sit: 'up' });
      cast('dean', 'dean', 'uni_campus', 'dean', { unknown: 'The dean', act: deanTalk });
      if (G.v12.gradCrowd) G.v12.gradCrowd(cast);   // v1.2: more families in the seats
    }
    if (G.v11) G.v11.uniDress();
  }
  /* the first phone: no letter named as a key in a sentence. A button with its keycap opens it, on the page that shows the river is still there. */
  async function firstPhone() {
    const H = UN();
    await tell(H.phone1);
    const r = await ui.card(`<h2>${G.esc(H.phoneAsk)}</h2><p>${G.esc(H.phone2)}</p>`, [{ id: 'open', label: H.phoneOpen, kbd: 'J', key: 'phone' }, { id: 'later', label: H.phoneLater }]);
    if (r === 'open' && !G.replay) { G.device.open('life'); await ui.logged('phone-first', () => new Promise(res => { const t = setInterval(() => { if (!G.device.isOpen()) { clearInterval(t); res(1); } }, 150); })); }
  }
  G.startUniversity = async function (o) {
    const s = S(), H = UN(); o = o || {};
    G.setChapter('university');
    const first = !s.acts.university;
    if (first) { s.acts.university = 1; s.clock.day = 1; s.clock.min = 16 * 60 + 10; }
    s.age = UNI[s.acts.university].age; G.dressDaniel(); G.clockHold = false;
    uniDress();
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'university' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go('uni_campus', 'arrive', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.uniCard) {
      s.flags.uniCard = true;
      await G.v12.ageCard({ age: 18, from: s.entry === 'university' ? null : 17, move: s.entry !== 'university', place: 'Cedar Bluff University · the first day', text: H.age18, extra: s.entry === 'university' ? `<div class="box"><h3><span class="tag given">given</span> Daniel arrives with</h3><ul><li>Detroit and Maple Street, in the phone and the old notebook</li></ul></div>` : '' });
    }
    if (!s.flags.phone) { s.flags.phone = true; await firstPhone(); G.v12.keys('phone'); }
    if (o.load && G.act('university') === 2 && !s.flags.unionDone) await unionNight();   // reopened before that evening was over: it is played again, or the lunch after it never comes
  };
  async function uniNext() {
    const s = S(), a = G.act('university'), H = UN();
    const Q = { 1: { title: H.next20Title, text: H.next20Text, go: H.go20, stay: H.stay18 }, 2: { title: H.next21Title, text: H.next21Text, go: H.go21, stay: H.stay20 }, 3: { title: H.nextGradTitle, text: H.nextGradText, go: H.goGrad, stay: H.stay21 } }[a];
    if (!(await G.v12.goOn(Q))) return false;
    await ui.fade(true, 700);
    s.acts.university = a + 1; s.age = UNI[a + 1].age; G.dressDaniel(); s.clock.day = 1; s.clock.min = a === 1 ? 20 * 60 + 30 : a === 2 ? 17 * 60 + 40 : 10 * 60 + 20;
    L.event('memory', a === 1 ? H.eventTwo : a === 2 ? H.eventYear3 : H.eventExams, {});
    uniDress();
    await W.go('uni_campus', a === 1 ? 'union_out' : a === 2 ? 'from_library' : 'grad_wait', { nofade: true });
    await ui.fade(false, 600);
    await G.v12.ageCard(a === 1 ? { age: 20, from: 18, place: 'Cedar Bluff University · the third year', text: H.age20 } : a === 2 ? { age: 21, from: 20, place: 'Cedar Bluff University · the last year', text: H.age21 } : { age: 22, from: 21, place: 'Cedar Bluff University · graduation day', text: H.ageGrad });
    if (a === 1) await unionNight();
    return true;
  }
  // --- first year ---
  async function pryceTalk(a) {
    const f = F(), H = UN(), first = L.meet('pryce', 'at the desk of the campus library'), act = G.act('university'); a.faceTo(pl);
    await say(a, first ? H.pryce1 : act >= 3 ? H.pryce3 : H.pryce2);
    if (first) L.learn('pryce', H.learnPryce);
    if (act >= 3 && !f.pryceLead) { f.pryceLead = true; await say(a, H.pryceLead); L.learn('pryce', H.learnPryceLead); }   // v1.2: why the library in Bellwether (invented; see REVIEW-FLAGS)
  }
  async function seat() {
    const f = F(), a = G.act('university'), H = UN();
    await pl.walkSpot('seat'); pl.sit = 'up';
    try {
      if (a === 1 && !f.librarySeat) {
        const r = await choose([{ id: 'timer', t: H.qStudy, act: true }, { id: 'no', t: H.qNotYet, act: true }]);
        if (r.id !== 'timer') return;
        await G.pass(60, H.passStudy);
        f.librarySeat = true; L.event('memory', H.eventSeat, {}); G.v11.gain('learning', 1, 'Studied for an hour at his desk in the library', 'timer');
        // the next day at noon: lunch is eaten in daylight
        pl.sit = null;
        await passDo(Math.max(60, 1440 - now() + 12 * 60 + 5), H.nextDay, async () => { uniDress(); await W.go('uni_campus', 'from_library', { nofade: true }); });
        return;
      }
      if (a === 3 && !f.campusQuestion) {
        await think(H.deskThought);
        const r = await choose([{ id: 'q', t: H.qTwo }, { id: 'me', t: H.qSeat }], { label: H.labelWrite });
        f.campusQuestion = r.id;
        L.event('memory', H.eventQuestion + ' “' + r.t + '”', { person: 'cam' });
        await think(H.deskAfter);
        return;
      }
      const opts = [{ id: 'read', t: H.qStudyMore, act: true }];
      const can = (a === 1 && f.librarySeat && f.campusFriend) || (a === 2 && f.campusMemory) || (a === 3 && f.campusQuestion);
      if (can) opts.push({ id: 'next', t: a === 3 ? H.qGrad : H.qEndYear, act: true });
      opts.push({ id: 'no', t: H.qUp, act: true });
      const r = await choose(opts);
      if (r.id === 'read') await G.pass(60, H.passStudyMore);
      else if (r.id === 'next') { pl.sit = null; await uniNext(); }
    } finally { pl.sit = null; }
  }
  async function camLunch(a) {
    const f = F(), H = UN(); a.faceTo(pl);
    if (f.campusFriend) { await say(a, H.camAgain); return; }
    await say(a, H.cam1);
    if (G.v11.devKnown()) await think(H.devPay, 2400);   // v1.1: the place Dev used to keep
    const r = await choose([{ id: 'sit', t: H.qSit, act: true }, { id: 'no', t: H.qNoSit, act: true }]);
    if (r.id !== 'sit') { await say(a, H.camNo); return; }
    await pl.walkSpot('terr_d'); pl.sit = 'down';
    L.meet('cam', 'on the lunch terrace at Cedar Bluff');
    await say(a, H.cam2);
    const r2 = await choose([{ id: 'where', t: H.qWhere }, { id: 'thanks', t: H.qThanks }]);
    await say(a, r2.id === 'where' ? H.aWhere : H.aThanks);
    f.campusFriend = true;
    L.learn('cam', H.learnCam);
    L.remembers('cam', 'chair', H.remChair);
    L.event('memory', H.eventCam, { person: 'cam' });
    await G.pass(25, H.passLunch); pl.sit = null;
  }
  async function jonahTalk(a) {
    const f = F(), H = UN(); a.faceTo(pl);
    if (!f.jonahHelped) {
      await say(a, H.jonah1);
      const r = await choose([{ id: 'carry', t: H.qCarry }, { id: 'door', t: H.qDoor }]);
      L.meet('jonah', 'at the door of Hollis Hall');
      if (r.id === 'carry') { await G.pass(15, H.passCarry); L.trait('generosity', 3, H.traitCarry, 'Hollis Hall'); await say(a, H.aCarry); L.remembers('jonah', 'boxes', H.remCarry); }
      else { await say(a, H.aDoor); L.remembers('jonah', 'door', H.remDoor); }
      f.jonahHelped = r.id; a.carry = null; a.act = null; await a.walkSpot('hall_door'); a.map = 'limbo'; return;
    }
    await say(a, f.jonahHelped === 'carry' ? H.jonahCarried : H.jonahHeld);   // v1.2: he remembers which it was
    await say(a, H.jonah2);
    const r = await choose([{ id: 'call', t: H.qCall }, { id: 'ask', t: H.qAsk }]);
    await say(a, r.id === 'call' ? H.aCall : H.aAsk);
    L.learn('jonah', H.learnJonah); a.act = null;
  }
  // --- third year: outside the union, and the empty chair ---
  async function unionNight() {
    const f = F(), H = UN();
    await tell(H.union1);
    const r = await choose([{ id: 'walk', t: H.qWalk, act: true }, { id: 'text', t: H.qText, act: true }], { q: false });
    f.unionNight = r.id;
    await tell(r.id === 'walk' ? H.aWalkTell : H.aTextTell);
    L.event('memory', H.eventUnion, {});
    await tell(H.unionNext);
    f.unionDone = true;
  }
  // Lunch is served from half past eleven to three. Outside those hours a terrace table offers the wait, so the lead never points at nothing.
  const lunchDue = () => G.act('university') === 2 && F().unionDone && !F().campusMemory;
  const lunchOn = () => now() >= 690 && now() < 900;
  /* v1.2 · what happened is said before the choice, inside what the record documents; the line Daniel chooses is what his message says;
     Cam's trust moves only when Cam can know. The two "to himself" lines are carried, unchanged. */
  async function emptyChair() {
    const f = F(), H = UN();
    await tell(H.chair1); await tell(H.chair2); await tell(H.chair3);
    await think(H.chairThought);
    const w = await choose([{ id: 'skin', t: H.wSkin }, { id: 'diff', t: H.wDiff }], { label: H.labelSelf, q: false, quiet: true });
    f.campusWords = w.id;
    const r = await choose([{ id: 'message', t: H.qMessage, act: true }, { id: 'chair', t: H.qChair, act: true }], { q: false });
    f.campusMemory = r.id;
    if (r.id === 'message') {
      await tell(w.id === 'skin' ? H.msgSkin : H.msgDiff);
      const v = { x: pl.x + 18, y: pl.y - 1, look: null };
      await say(v, H.camReply, { who: H.whoCamMsg });
      const a = await choose([{ id: 'say', t: H.qSay }, { id: 'sit', t: H.qBeside }]);
      f.camNext = a.id;
      await say(v, a.id === 'say' ? H.aSay : H.aBeside, { who: H.whoCamMsg2 });
      L.remembers('cam', 'message', H.remMessage);
      L.trust('cam', 5, H.trustMessage);
    } else {
      await pl.walkSpot('terr_d'); pl.sit = 'down'; await G.pass(20, H.sitTell); pl.sit = null;   // nobody sees him: Cam's trust waits until Cam has heard of it, on Thursday
    }
    L.event('memory', r.id === 'message' ? H.eventMessage : H.eventChair, { person: 'cam' });
    await G.v11.afterEmptyChair();   // v1.1: Thursday, and Cam's side of the table
  }
  G.trig('empty_chair', () => lunchDue() && lunchOn() && W.map.id === 'uni_campus' && G.dist(pl.x, pl.y, W.map.spots.terr_side.x, W.map.spots.terr_side.y) < 46, emptyChair, { ch: 'university' });
  async function terraceTable() {
    const H = UN();
    if (!lunchDue()) return think(G.act('university') === 2 ? H.tableEmpty : H.tableTrays);
    if (!lunchOn()) {
      const m = now(), morning = m >= 360 && m < 690;
      await think(morning ? H.tooEarly : H.tooLate);
      const r = await choose([{ id: 'wait', t: morning ? H.qWaitLunch : H.qSleepLunch, act: true }, { id: 'no', t: H.qNotYet, act: true }]);
      if (r.id !== 'wait') return;
      await G.pass((m < 690 ? 690 - m : 1440 - m + 690) + 1, morning ? H.capLunch : H.capLunchSleep);
    }
    await pl.walkSpot('terr_side');
    await emptyChair();
  }
  // --- graduation ---
  async function momGrad(a) {
    const f = F(), H = UN(), mom = W.actor('ruth'), dad = W.actor('marcus'), isDad = !!a && a.id === 'marcus';
    if (isDad && f.graduated) { await say(dad, H.dadLoud); await say(dad, H.dadKeys); return; }
    if (isDad && f.programSeen) { await say(dad, H.dadCheer); return; }
    if (!isDad && f.programSeen && !f.graduated) { await say(mom, H.momCalling); return; }
    if (isDad) await say(dad, H.dadSomething);
    if (f.graduated) {
      if (!f.gradTalk) {
        f.gradTalk = true;
        await say(mom, H.momCake);
        await say(mom, H.momWork);
        await choose([f.pryceLead ? { id: 'pryce', t: H.qWorkPryce } : { id: 'ask', t: H.qWorkAsk }]);
        await say(mom, H.aWork);
      }
      const r = await ui.card(`<h2>${G.esc(H.leaveTitle)}</h2><p>${G.esc(H.leaveText)}</p>`, [{ id: 'go', label: H.leaveGo }, { id: 'stay', label: H.leaveStay }]);
      if (r === 'go') { await ui.fade(true, 800); await G.startBellwether({}); }
      return;
    }
    await say(mom, H.momProgram);
    await G.fxFly('paper', mom, pl, 560); L.item('program');
    await G.v11.eliCard(mom);   // v1.1: a card from Eli came to the house
    await say(dad, H.dadCheer);
    f.programSeen = true;
  }
  async function camGrad(a) { return G.v11.camGrad(a); }   // v1.1: the reunion, with what he remembers
  async function deanTalk(a) {
    const f = F(); if (f.graduated) { await say(a, UN().deanAfter); return; }
    await think(UN().steps);
  }
  G.trig('graduate', () => G.act('university') === 4 && !F().graduated && F().programSeen && W.map.id === 'uni_campus' && G.dist(pl.x, pl.y, W.map.spots.grad_wait.x, W.map.spots.grad_wait.y) < 26, async () => {
    const f = F(), H = UN(), dean = W.actor('dean'), mom = W.actor('ruth'), dad = W.actor('marcus'), c = W.maps.uni_campus;
    await say(dean, H.dean, { who: H.whoDean });
    c.grid.rect(c.spots.stage_d.x - 24, c.spots.stage_d.y - 12, 48, 30, 0);
    await pl.walkTo(c.spots.stage_d.x, c.spots.stage_d.y, { straight: true }); pl.dir = 'down';
    await G.fxFly('paper', dean, pl, 600); pl.hop = 1;
    for (const p of [mom, dad]) { p.sit = null; p.hop = 1; G.emote(p, 'warm', 1800); }
    await tell(H.tellDiploma);
    f.graduated = true;
    L.event('memory', H.eventGrad, { person: 'ruth' });
    L.remembers('ruth', 'graduation', H.remRuthGrad);
    L.remembers('marcus', 'graduation', H.remMarcusGrad);
    await pl.walkTo(c.spots.after.x, c.spots.after.y, { straight: true });
    ui.caption(G.esc(H.tellWaiting), 4000);
  }, { ch: 'university' });
  G.leadFns.university = function () {
    const f = F(), a = G.act('university'), cur = W.map.id, out = [], H = UN();
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'uni_campus') { const s = W.maps.uni_campus.spots.from_library; return { map: cur, x: s.x, y: s.y - 8, h: 48 }; } const s = W.maps[cur].spots.door; return { map: cur, x: s.x, y: s.y + 12, h: 16 }; };
    const who = id => { const x = W.actor(id); return x && W.maps[x.map] ? at(x.map, x.x, x.y, 40) : null; };
    const sp = (map, n, h) => { const s = W.maps[map].spots[n]; return at(map, s.x, s.y, h); };
    const seatAt = (() => { const e = W.maps.uni_library.spots['@seat']; return at('uni_library', e.x + e.w / 2, e.y + e.h, e.h + 14); })();
    if (a === 1) {
      if (!f.librarySeat) out.push({ main: true, text: H.leadSeat, at: seatAt });
      else if (!f.campusFriend) out.push({ main: true, text: H.leadLunch, at: who('cam') });
      else out.push({ main: true, text: H.leadEnd, at: seatAt });
      if (!f.jonahHelped) out.push({ text: H.leadJonah, at: who('jonah') });
    } else if (a === 2) {
      if (!f.campusMemory) out.push({ main: true, text: now() >= 690 && now() < 900 ? H.leadLunchNow : H.leadLunchWait, small: now() >= 690 && now() < 900 ? '' : H.leadLunchSmall, at: sp('uni_campus', 'terr_side'), when: { min: 690, until: 900, label: 'lunch on the terrace' } });
      else out.push(G.v11.uniLead(who) || { main: true, text: H.leadEnd, at: seatAt });
    } else if (a === 3) {
      out.push(f.campusQuestion ? { main: true, text: H.leadGrad, at: seatAt } : { main: true, text: H.leadDesk, at: seatAt });
    } else {
      if (!f.programSeen) out.push({ main: true, text: H.leadParents, at: who('ruth') });
      else if (!f.graduated) out.push({ main: true, text: H.leadStage, at: sp('uni_campus', 'grad_wait') });
      else out.push({ main: true, text: H.leadLeave, at: who('ruth') });
      const g = G.v11.gradLead(who); if (g) out.push(g);
    }
    return out;
  };
  G.capFns.university = function () {
    const f = F(), a = G.act('university');
    if (a === 1) return !f.librarySeat ? 17 * 60 + 30 : !f.campusFriend ? 13 * 60 + 20 : 14 * 60 + 40;
    if (a === 2) return !f.unionDone ? 21 * 60 + 10 : f.campusMemory ? 13 * 60 + 40 : null;
    if (a === 3) return 18 * 60 + 40;
    return 11 * 60 + 50;
  };

  { const river = G.leadFns.detroit; G.leadFns.detroit = () => G.leadFns.detroitHome() || river(); }

  /* ---------- wiring ---------- */
  G.growingInit = function () {
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    const dh = W.maps.det_home, ds = W.maps.det_school, st = W.maps.chi_street, sc = W.maps.chi_school, ch = W.maps.chi_home, el = W.maps.chi_eli, uc = W.maps.uni_campus, ul = W.maps.uni_library;
    set(dh, 'box_car', 'The box for the car', boxCar, 18); set(dh, 'table', () => F().keptLetter ? 'The table' : 'The letter on the table', () => parents(), 18);
    set(dh, 'armchair', 'Dad’s chair by the window', () => think(H6().window));
    set(dh, 'box_a', 'Boxes', () => think(H6().boxes));
    set(ds, 'board', 'The board', () => think(R4().board));
    set(sc, 'board', 'The board', () => think(G.act('chicago') === 3 ? TN().board17 : TN().board10));
    set(sc, 'stack', 'Stack of chairs', stackAct, 18);
    for (const c of sc.chairs) { c.label = () => TN().chairLabel; c.act = () => chairAct(c); c.reach = 16; }
    set(ch, 'table', () => G.act('chicago') === 1 ? (F().friendGame ? MP().tableLabel : 'Kitchen table') : G.act('chicago') === 2 ? 'Kitchen table' : TN().tableLabel, kitchenTable, 18);
    set(ch, 'box', 'The box marked “school”', () => think(TN().schoolBox));
    set(el, 'game', 'The tin game', () => { const e = W.actor('eli'); return e && W.here(e) ? eliGame(e) : think('Red and blue counters in a cookie tin.'); }, 18);
    set(st, 'van', 'Moving van', () => think(MP().van));
    set(st, 'hoop', 'Hoop', async () => { if (G.act('chicago') === 2 && !F().friendMoved) return think(MP().hoopEli); await G.fxFly('ball', pl, { x: st.spots['@hoop'].x + 9, y: st.spots['@hoop'].y + 22 }, 620, 26); G.sfx('rim'); ui.caption('The ball hits the rim and bounces back.', 3000); }, 26);
    set(st, 'bench', 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(30, MP().bench); });
    set(ul, 'seat', () => F().librarySeat ? UN().seatLabel1 : UN().seatLabel0, seat, 20);
    set(ul, 'counter', () => 'Talk · ' + ui.nameOf(W.actor('pryce')), () => pryceTalk(W.actor('pryce')));
    for (const id of ['bench1', 'bench2']) set(uc, id, 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for an hour', act: true }, { id: 'night', t: 'Go back to Hollis Hall and sleep', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(60, UN().benchPass); else if (r.id === 'night') { const s = S(), m = s.clock.min; await G.pass(m > 420 ? 1440 - m + 660 : 660 - m, UN().benchNight); } });
    for (const e of uc.tables) { e.label = () => lunchDue() && !lunchOn() ? 'Wait for lunch' : 'Terrace table'; e.act = terraceTable; }
    uc.zone(23, 11, 2, 1, { label: 'Student union', act: () => think(G.act('university') === 2 ? UN().unionNoise : UN().unionSign) });
    uc.zone(38, 11, 3, 1, { label: 'Hollis Hall', act: () => think(UN().hollis) });
  };
})();

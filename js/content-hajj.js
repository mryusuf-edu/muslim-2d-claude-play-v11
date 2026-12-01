'use strict';
/* Hajj at 57 (imagined years). A travel narrative, as in v1.1.3: Daniel walks with his group from stop to stop.
   The eighteen stops, their titles, captions and action labels, the review ledger and its sources are carried unchanged
   from v1.1.3 (js/hajj-data.js). What is new here: the rooms, the people, the walking, and all dialogue.
   Nothing is taught, scored or timed. Circuits and lengths are shown in shortened time. No stone is thrown and no animal
   is shown. Hours and the look of every place are game settings. Qualified religious review pending. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, cast = G.cast, H = G.HAJJ, ST = H.stations;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const tagIm = '<p style="margin:0"><span class="tag imagined">imagined later years</span></p>';
  const hj = () => { const s = S(); if (!s.hj) s.hj = { i: -1, done: {}, lastMina: 12 }; return s.hj; };
  const cur = () => ST[hj().i] || null;
  const PLACE = { sanctuary: 'hj_haram', lodging: 'hj_lodging', tents: 'hj_mina', plain: 'hj_arafah', night: 'hj_muzdalifah', jamarat: 'hj_jamarat', distribution: 'hj_hady' };
  const WHITE = ['approach', 'umrah-tawaf', 'umrah-sai', 'umrah-trim', 'ihram', 'mina8', 'arafah', 'muzdalifah', 'mina10', 'hady', 'trim10'];   // v1.1.3's list
  /* where he arrives, where the stop is, the hour the group reaches it (a game setting), and the prompt at the stop */
  const AT = {
    approach: { from: 'start', to: 'gate', min: 430 }, 'umrah-tawaf': { to: 'stone', min: 500 }, 'umrah-sai': { to: 'masa', min: 580 },
    'umrah-trim': { from: 'start', to: 'chair_d', min: 790, label: 'Sit in the barber’s seat' }, ihram: { from: 'start', to: 'cloth_d', min: 450, label: 'Take the folded cloth' },
    mina8: { from: 'start', to: 'group', min: 800, label: 'Join the companions at the tent' }, arafah: { from: 'start', to: 'group', min: 490, label: 'Sit down with the group' },
    muzdalifah: { from: 'start', to: 'mat_d', min: 1210, label: 'Unroll the mat beside the lamp' }, mina10: { from: 'start', to: 'j3', min: 410 },
    hady: { from: 'start', to: 'table_d', min: 490, label: 'Take a wrapped parcel' }, trim10: { from: 'start', to: 'chair_d', min: 570, label: 'Sit in the barber’s seat' },
    ifadah: { from: 'inside', to: 'stone', min: 790 }, 'hajj-sai': { to: 'masa', min: 880 },
    minadays: { from: 'start', to: 'j1', min: 790 }, mina12: { from: 'start', to: 'j1', min: 790 }, mina13: { from: 'start', to: 'j1', min: 790 },
    farewell: { from: 'inside', to: 'stone', min: 870 }, homeward: { to: 'homeward', min: 1030 }
  };
  const dayName = st => st.day ? st.day + ' Dhul-Hijjah' : (hj().lastMina + 1) + ' Dhul-Hijjah';
  G.seasonFns.hajj = () => { const st = cur(); return st ? dayName(st) + ' · ' : F().hjHome ? 'Home again · ' : 'The morning he leaves · '; };

  Object.assign(G.PEOPLE, {
    omar: { name: 'Hajj Omar', full: 'Hajj Omar, who leads the group', look: 'guide', where: 'The group from the old quarter' },
    yasin: G.PEOPLE.yasin || { name: 'Si Yasin', full: 'Si Yasin, a father from the park', look: 'pdad', where: 'The family park' },
    hakim: G.PEOPLE.hakim || { name: 'Hakim', full: 'Hakim, once the grocer’s delivery boy', look: 'hakim', where: 'The old quarter, Morocco' }
  });

  /* ---------- who is where ---------- */
  const LINES = {
    approach: { omar: 'Stay where you can see my hand. We go in by the gateway between the minarets.', yasin: 'Thirty years I have told my wife about this street. I had only seen pictures.', hakim: 'You paid me three Credits for lentils once. Now look where we are.' },
    'umrah-tawaf': { omar: 'Begin in line with the corner. I will count for the group.', yasin: 'Go on. I walk slower than a count.', hakim: 'I will be a step behind you.' },
    'umrah-sai': { omar: 'Safa first. Each crossing counts once.', yasin: 'My knees say four. The rest of me says seven.', hakim: 'I’ll walk beside Si Yasin.' },
    'umrah-trim': { omar: 'One at a time. He is quick.', yasin: 'Leave me a little. My grandchildren must recognise me.', hakim: 'After you.' },
    ihram: { omar: 'The buses for Mina are below. Fold what you are not wearing into the bag.', yasin: 'Two days of streets, and now the tents.', hakim: 'I have your bag. You have the notebook.' },
    mina8: { omar: 'Our row, our number. Learn it once in daylight.', yasin: 'A tent like every other tent. Count from the lamp.', hakim: 'I walked the row twice before I found us.' },
    arafah: { omar: 'We are here until the sun is down. No one leaves before the group.', yasin: 'Sit. A day is long when you watch it.', hakim: 'I brought water for the three of us.' },
    muzdalifah: { omar: 'Bedding down here. We move after dawn.', yasin: 'No roof. I had forgotten how many stars there are.', hakim: 'Your mat is beside the lamp.' },
    mina10: { omar: 'Today only the last one. Stay with the group.', yasin: 'I will keep to the rail.', hakim: 'At home it is Eid morning.' },
    hady: { omar: 'They are wrapping portions for others. Carry what you are handed.', yasin: 'Give me the light one.', hakim: 'I carried boxes for a living. Let me show you the grip.' },
    trim10: { omar: 'Then the sanctuary again. The buses leave at noon.', yasin: 'Now my grandchildren will not recognise me.', hakim: 'You first again.' },
    ifadah: { omar: 'The same courtyard. Take your time.', yasin: 'It is not the same as the first morning. I am not.', hakim: 'A step behind you.' },
    'hajj-sai': { omar: 'Safa first, as before.', yasin: 'Seven. My knees have agreed.', hakim: 'Beside Si Yasin.' },
    minadays: { omar: 'After midday. First, middle, last, in order.', yasin: 'In order. Even I can remember three.', hakim: 'I’ll hold the bag.' },
    mina12: { omar: 'After midday again. Then we decide: leave today, or one more night.', yasin: 'One more night would not hurt me.', hakim: 'Whichever the group does.' },
    mina13: { omar: 'Those who stayed: the three again, after midday.', yasin: 'I told you one more night would not hurt.', hakim: 'The row is half empty now.' },
    farewell: { omar: 'Before we leave Makkah. Then the bus.', yasin: 'I am walking this one slowly on purpose.', hakim: 'Behind you, one last time.' },
    homeward: { omar: 'Count the bags. Then count them again.', yasin: 'What will you tell them first?', hakim: 'I have all three bags.' }
  };
  function who(id, look, name) { return a => talk(id, a); }
  async function talk(id, a) {
    const st = cur(), f = F(); a.faceTo(pl);
    const first = L.meet(id, id === 'omar' ? 'with the group, in Makkah' : 'on the Hajj journey');
    let line = (LINES[st ? st.id : 'approach'] || {})[id] || 'Stay with the group.';
    if (id === 'yasin' && st && st.id === 'arafah' && f.earlyRide && !f.hjYasinRide) { f.hjYasinRide = true; line = 'Your boy saw over the park wall before mine did. I thought of that on the bus.'; L.remembers('yasin', 'hajj', 'On the plain he remembered Sami on Daniel’s shoulders.'); }
    if (id === 'hakim' && first && !f.groceries) line = 'Hakim. I used to carry the grocer’s orders along your street.';
    await say(a, line);
    if (first && id === 'omar') L.learn('omar', 'He counts bags twice and people three times.');
  }
  const ihramNow = () => { const st = cur(); return !!st && WHITE.includes(st.id); };
  function castGroup(map) {
    const white = ihramNow(), m = W.maps[map];
    for (const [id, a, b, sp] of [['omar', 'guideI', 'guide', 'g1'], ['yasin', 'yasinI', 'yasin60', 'g2'], ['hakim', 'hakimI', 'hakim45', 'g3']]) {
      if (!m.spots[sp]) continue;
      const x = cast(id, white ? a : b, map, sp, { act: who(id), unknown: S().people[id] && S().people[id].met ? null : id === 'omar' ? 'The group’s leader' : 'A companion' });
      x.solid = true; x.sit = (map === 'hj_arafah' || map === 'hj_muzdalifah') && id !== 'omar' ? 'down' : null;
    }
  }
  let walkTok = 0;
  function pilgrims() { // others walking the courtyard, each at his own pace. Faceless, in white, men only.
    const m = W.maps.hj_haram, my = ++walkTok, O = m.orbit;
    ['pil1', 'pil2', 'pil3', 'pil4', 'pil5'].forEach((id, k) => {
      const a = cast('hp' + k, id, 'hj_haram', { x: O[(k * 2) % O.length][0] + (k % 2 ? 9 : -7), y: O[(k * 2) % O.length][1] + (k % 3) * 4, dir: 'up' }, { speed: 26 + k * 3 }); a.solid = false;
      (async () => { let i = (k * 2) % O.length; while (my === walkTok && G.state && G.state.chapter === 'hajj' && W.actor('hp' + k) === a) { i = (i + 1) % O.length; await a.walkTo(O[i][0] + (k % 2 ? 9 : -7), O[i][1] + (k % 3) * 4, { straight: true }); await G.idle(60); } })();
    });
  }
  function dress() {
    const s = S(), st = cur(), f = s.flags;
    N.clear(); walkTok++;
    if (!st) { // home, before or after
      const mom = cast('maryam', 'maryam57', 'mor_home', 'maryam', { act: maryamTalk }), sami = cast('sami', 'sami31', 'mor_home', 'sami', { act: samiTalk });
      mom.solid = true; sami.solid = true;
      if (s.people.ilyas && !f.hjHome) { cast('ilyas', 'ilyas18', 'mor_home', 'desk_k', { act: a => say(a, 'Bring back the tent number, Baba. Zaki has a bet.') }); cast('zaki', 'zaki15', 'mor_home', 'bedside', { act: a => say(a, 'Fourth from the lamp. That is my guess.') }); }   // well clear of the bag by the door
      G.showProp(W.maps.mor_home, 'hjbag', !f.hjBag && !f.hjHome);
      return;
    }
    const map = PLACE[st.place];
    castGroup(map);
    if (map === 'hj_haram') { pilgrims(); G.v11.crowd(map); }   // v1.1: a fuller courtyard
    if (map === 'hj_lodging') cast('barber', 'barber', map, 'barber', { act: a => say(a, 'Next.'), unknown: 'The barber' });
    if (map === 'hj_hady') { cast('hadyman', 'hadyman', map, 'worker', { act: a => say(a, 'One each. Carry it flat.'), unknown: 'A man at the tables' }); cast('helper', 'pil3', map, 'helper', { act: a => F().hjParcel ? giveParcel() : say(a, 'For the families on the list. Set it here.'), unknown: 'A man with a list' }); }
    if (map === 'hj_arafah') { G.v11.arafahPeople(); cast('far2', 'pil4', map, 'far2', {}).sit = 'down'; }   // v1.1: one of the two under the far canopy is Musa
    const lod = W.maps.hj_lodging; lod.setSprite(lod.spots['@cloth'], G.prop('clothtable', { cloth: st.id === 'ihram' && !f.hjCloth }));
    const hd = W.maps.hj_hady; hd.setSprite(hd.spots['@rtable'], G.prop('parceltable', { n: f.hjShared ? 1 : 0 }));
  }
  G.hajjLook = () => (G.state.flags.ihram ? 'danielIhram' : null);

  /* ---------- arriving at a stop ---------- */
  async function arrive(i, o) {
    o = o || {};
    const s = S(), h = hj(), st = ST[i], at = AT[st.id], map = PLACE[st.place], prev = cur();
    const move = !prev || PLACE[prev.place] !== map || !!at.from && !o.stay;
    if (move && !o.nofade) await ui.fade(true, 600);
    h.i = i; s.clock.day = st.day || h.lastMina + 1; s.clock.min = at.min; G.clockHold = false;
    s.flags.ihram = WHITE.includes(st.id); G.dressDaniel(); pl.carry = null; pl.sit = null;
    if (move) await W.go(map, at.from || 'start', { nofade: true });
    dress();
    if (move && !o.nofade) await ui.fade(false, 700);
    G.save();
    ui.caption(`<b>${G.esc(st.title)}</b><br>${G.esc(st.caption)}<small>Source and review: Phone → Passages.</small>`, 9000);
    if (st.id === 'mina10' && !s.flags.hjEid) { s.flags.hjEid = true; L.event('memory', 'A message from Sami on the tenth: “Eid Mubarak, Baba. The children want to know which tent is yours.”', { person: 'sami' }); L.mark('life'); ui.toast('life', 'A message from home', 'At home it is the morning of Eid al-Adha.'); }
  }
  const target = () => {
    const st = cur(); if (!st || !W.map) return null;
    // v1.1: the long Masʿa is part of the sanctuary. Inside it, a stop for the seven lengths is at Safa; any other stop is back through the archway.
    if (W.map.id === 'hj_masa' && PLACE[st.place] === 'hj_haram') { const sp = st.kind === 'sai' ? W.map.spots.safa : W.map.spots.from_haram; return st.kind === 'sai' ? { x: sp.x, y: sp.y, label: AT[st.id].label || st.action, id: st.id } : { x: sp.x - 10, y: sp.y, label: '', id: st.id, back: true }; }
    if (W.map.id !== PLACE[st.place]) return null;
    const sp = W.map.spots[AT[st.id].to]; return sp ? { x: sp.x, y: sp.y, label: AT[st.id].label || st.action, id: st.id } : null;
  };
  G.hajjTarget = target;

  async function done(st) {
    const h = hj(); h.done[st.id] = L.stamp();
    L.event('journey', st.title + '. ' + st.caption, { hajj: st.id }); L.mark('passages');
    let next = h.i + 1;
    if (st.id === 'mina12') {
      const r = await choose([{ id: 'go', t: 'Leave Mina with the group today', act: true }, { id: 'stay', t: 'Stay one more night', act: true }]);
      h.lastMina = r.id === 'stay' ? 13 : 12; if (r.id !== 'stay') next = ST.findIndex(x => x.id === 'farewell');
      L.event('memory', r.id === 'stay' ? 'We stayed a third night at Mina.' : 'The group left Mina on the twelfth.', {});
    }
    if (next >= ST.length) return homecoming();
    await arrive(next);
  }
  const confirm = st => choose([{ id: 'go', t: st.action, act: true }]);

  /* circuits and lengths: Daniel walks them himself, in shortened time, with a plain count */
  async function tawaf(st) {
    const m = W.maps.hj_haram, O = m.orbit, s = S();
    G.clockHold = true; await pl.walkTo(O[0][0], O[0][1], { straight: true, speed: 70 });
    for (let n = 1; n <= 7; n++) {
      ui.caption(`<b>${G.esc(st.title)}</b><br>Circuit ${n} of 7 · the Kaaba on his left<small>Journey shown in shortened time</small>`, 5200);
      for (let k = 1; k <= O.length; k++) { const q = O[k % O.length]; await pl.walkTo(q[0], q[1], { straight: true, speed: 128 }); }
      s.clock.min += 9;
    }
    pl.dir = 'left'; G.clockHold = false;
    ui.caption('Seven circuits · back in line with the corner where he began', 4200); await G.wait(900);
  }
  async function sai(st) {
    if (G.v11 && G.v11.sai) return G.v11.sai(st);   // v1.1: the seven lengths are walked in the long passage; the count and directions are these
    const m = W.maps.hj_haram, A = m.spots.safa, B = m.spots.marwah, s = S();
    G.clockHold = true; await pl.walkTo(A.x, A.y, { speed: 70 });
    for (let n = 1; n <= 7; n++) {
      const q = n % 2 ? B : A;
      ui.caption(`<b>${G.esc(st.title)}</b><br>Length ${n} of 7 · ${n % 2 ? 'Safa to Marwah' : 'Marwah to Safa'}<small>Journey shown in shortened time</small>`, 4200);
      await pl.walkTo(q.x, q.y, { straight: true, speed: 120 }); s.clock.min += 8; await G.wait(160);
    }
    pl.dir = 'down'; G.clockHold = false;
    ui.caption('Seven lengths · Arrived at Marwah', 4200); await G.wait(900);
  }
  async function three(st) {
    const m = W.maps.hj_jamarat, names = ['The first Jamrah', 'The middle Jamrah', 'Jamrat al-ʿAqabah, the last'];
    G.clockHold = true;
    for (let k = 0; k < 3; k++) { const q = m.spots['j' + (k + 1)]; await pl.walkTo(q.x, q.y, { speed: 74 }); pl.dir = 'up'; ui.caption(`<b>${names[k]}</b><br>Daniel pauses with the group.<small>Stop ${k + 1} of 3 · nothing is thrown or counted in this game</small>`, 3800); await G.wait(2000); S().clock.min += 12; }
    G.clockHold = false;
  }
  async function barber(st, after) {
    const m = W.maps.hj_lodging, b = W.actor('barber');
    await pl.walkSpot('chair_d'); pl.place({ x: m.spots['@chair'].x + 9, y: m.spots['@chair'].y + 22 }); pl.sit = 'down';
    if (b) { await b.walkTo(pl.x + 13, pl.y - 2); b.faceTo(pl); for (let i = 0; i < 3; i++) { b.hop = .4; await G.wait(520); } }
    ui.caption(G.esc(after), 4600); await G.wait(1500);
    pl.sit = null; pl.place(m.spots.chair_d); if (b) b.walkSpot('barber');
  }

  async function doStop() {
    const st = cur(), s = S(), f = s.flags; if (!st) return;
    const k = st.id;
    if (st.kind === 'tawaf') { await confirm(st); await tawaf(st); if (k === 'ifadah') await think('I read about this courtyard at a library table when I was twenty-two.', 3200); }
    else if (st.kind === 'sai') { await confirm(st); await sai(st); }
    else if (st.kind === 'three') { await confirm(st); await three(st); }
    else if (k === 'approach') { await confirm(st); await pl.walkSpot('inside'); ui.caption('The paving opens out. For a moment the group stops walking.', 4200); await G.wait(1800); }
    else if (k === 'umrah-trim') { await barber(st, 'A comb, a few quick cuts. His ʿumrah is complete.'); await confirm(st); await G.pass(30, 'Two days in Makkah: streets, the lodging stairs, the same courtyard at different hours.'); }
    else if (k === 'ihram') { f.hjCloth = true; dress(); pl.hop = .5; ui.caption('White cloth, folded since the first trim. Daniel puts it on again for Hajj.', 4600); await G.wait(1700); await confirm(st); }
    else if (k === 'mina8') { await say(W.actor('hakim'), 'Here. Fourth from the lamp. I put your mat by the door.'); await confirm(st); await G.pass(360, 'The camp settles. A thousand white tents, and one that is theirs.'); }
    else if (k === 'arafah') {
      pl.sit = 'down'; await confirm(st);
      for (const [min, text] of [[200, 'The sun climbs. The plain is very wide and very full.'], [220, 'The afternoon. No one in the group says much.'], [210, 'The light turns. Around them people begin to stand and gather their things.']]) await G.pass(min, text);
      pl.sit = null; ui.caption('The sun is down. His companions leave after sunset.', 4600); await G.wait(1200);
    }
    else if (k === 'muzdalifah') { pl.sit = 'down'; await confirm(st); await ui.fade(true, 900); s.clock.day = 10; s.clock.min = 5 * 60 + 20; await G.wait(700); await ui.fade(false, 900); pl.sit = null; ui.caption('First light. The mats are rolled before the group has finished waking.', 4600); await G.wait(1400); }
    else if (k === 'mina10') { await pl.walkSpot('j3'); pl.dir = 'up'; ui.caption('Daniel pauses with the group at the last of the three.<small>Nothing is thrown or counted in this game.</small>', 4600); await G.wait(2200); await confirm(st); }
    else if (k === 'hady') {
      const w = W.actor('hadyman'), hp = W.actor('helper');
      if (w) { w.faceTo(pl); await G.fxFly('parcel', w, pl, 480); } pl.carry = G.prop('parcel');
      ui.caption('Wrapped and tied. It is heavier than it looks.<small>Carry it to the man with the list, across the yard.</small>', 5200);
      f.hjParcel = true; return;
    }
    else if (k === 'trim10') { await barber(st, 'Daniel has his hair cut. The white cloth is folded into the bag.'); f.ihram = false; G.dressDaniel(); pl.hop = .4; dress(); await confirm(st); }
    else if (k === 'homeward') { await think('The page I copied at the library, forty years ago. I fold it once.', 3200); await confirm(st); }
    await done(st);
  }
  async function giveParcel() {
    const st = cur(), f = F(), hp = W.actor('helper');
    pl.carry = null; if (hp) { hp.faceTo(pl); await G.fxFly('parcel', pl, hp, 480); }
    f.hjParcel = false; f.hjShared = true; dress();
    if (hp) await say(hp, 'For a family in the valley. Thank you, hajji.');
    await confirm(st); await done(st);
  }

  /* ---------- home, before and after ---------- */
  G.startHajj = async function (o) {
    o = o || {};
    const s = S(), f = s.flags, h = hj();
    G.setChapter('hajj'); G.givenFamily(); s.age = 57; G.dressDaniel();
    if (!f.hjStarted) { f.hjStarted = true; s.clock.day = 1; s.clock.min = 7 * 60 + 40; }
    G.clockHold = false; G.cong = null;
    const st = cur();
    if (o.load && s.map && W.maps[s.map] && s.pos && s.pos.x && (st ? s.map === PLACE[st.place] : ['mor_home', 'mor_town'].includes(s.map))) await W.go(s.map, s.pos, { nofade: true });
    else await W.go(st ? PLACE[st.place] : 'mor_home', st ? (AT[st.id].from || 'start') : 'in', { nofade: true });
    dress();
    pl.carry = f.hjParcel ? G.prop('parcel') : f.hjBag && !st && !f.hjHome ? G.prop('travelbag') : null;
    await ui.fade(false, 600);
    if (!f.hjCard) {
      f.hjCard = true;
      await ui.card(`${tagIm}<h1>The old quarter, Morocco · age 57</h1><p>After graduation, Daniel read Malcolm X’s account of Hajj and thought about the friends he had known at university. Now his own bag is by the door. He leaves a contact card with his family before joining the group.</p>
        <div class="cols"><div class="box"><h3><span class="tag given">given</span> Not played in this build</h3><ul><li>${s.flags.played_middle ? 'The six years since the scorecard' : 'The years between, in the old quarter'}</li><li>How the journey was saved for and booked</li></ul></div><div class="box"><h3><span class="tag earned">earned</span> Carried from your play</h3><ul><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people Daniel met</li><li>${Object.keys(s.lessons).length} passages</li><li>${s.money.envelope ? 'A household envelope begun at 31' : 'The same notebook habit since six'}</li></ul></div></div>
        <p class="fine">Hajj here is a travel narrative from the project’s pilgrimage packet: eighteen stops with Daniel’s group. Nothing is taught, timed or scored. Wording, order, timings and every drawing await qualified review.</p>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
      ui.caption('The bag is by the door. The notebook is on the writing desk.', 6500);
    }
  };
  async function deskHajj() {
    const f = F();
    if (f.hjHome) { await think('The notebook, back on its desk. One page folded.'); return; }
    if (f.hjNotebook) { await think('A clean page, ready.'); return; }
    const r = await choose([{ id: 'take', t: 'Take the travel notebook', act: true }, { id: 'no', t: 'Not yet', act: true }]); if (r.id !== 'take') return;
    f.hjNotebook = true; L.item('travelnotebook'); pl.hop = .4;
    ui.caption('Daniel turns to a clean page. His family walks with him to the door.', 4600);
    L.event('memory', 'I packed the same notebook habit I carried from university.', {});
  }
  async function maryamTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.hjHome) { await say(a, f.hjTold ? 'Rest. You have been telling it since you came through the door.' : 'Sit down first. Then tell it.'); return; }
    if (!f.hjCardLeft) {
      await say(a, 'You have the group’s number? And the tent row?');
      await choose([{ id: 'a', t: 'All on this card. Hajj Omar’s number, the lodging, the row.' }, { id: 'b', t: 'On the card. Keep it by the telephone.' }]);
      await G.fxFly('paper', pl, a, 480); f.hjCardLeft = true;
      L.remembers('maryam', 'card', 'Daniel left a contact card with her before he joined the group.');
      await say(a, 'By the telephone. Go; they will not hold the bus for a man saying goodbye.'); return;
    }
    await say(a, 'Go. We will be here.');
  }
  async function samiTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.hjHome) { if (!f.hjTold) return tellFamily(); await say(a, 'Hakim says you never once lost the row.'); return; }
    await say(a, f.earlyRide ? 'I carried you nowhere, and you carried me to that wall. I’ll carry the bag to the bus.' : 'I’ll walk you to the bus, Baba.');
    if (!f.hjSamiSaid) { f.hjSamiSaid = true; L.remembers('sami', 'bus', 'At thirty-one he walked his father to the Hajj bus.'); }
  }
  async function bagAct() {
    const f = F();
    if (!f.hjNotebook || !f.hjCardLeft) { await think(!f.hjNotebook ? 'The notebook first. It is on the desk.' : 'The card for Maryam first.'); return; }
    f.hjBag = true; G.showProp(W.maps.mor_home, 'hjbag', false); pl.carry = G.prop('travelbag'); pl.hop = .4;
    ui.caption('One bag. The street door, then the bus.', 4200);
  }
  async function leaveHome() {
    const s = S(), f = s.flags;
    const r = await ui.card(`${tagIm}<h2>Hajj</h2><p>The group has set off. Walk with Daniel through a personal moment on his Hajj journey and bring the memory home to his family.</p><p class="fine">Eighteen stops, about ten minutes. Each stop’s source and review notes are under Passages on the phone.</p>`, [{ id: 'go', label: 'Join the Hajj journey' }, { id: 'stay', label: 'Stay a little longer' }]);
    if (r !== 'go') { pl.y -= 8; return; }
    L.event('memory', 'I left for Hajj with a group from the old quarter. Sami carried my bag to the bus.', { person: 'sami' });
    await arrive(0);
  }
  async function homecoming() {
    const s = S(), f = s.flags, h = hj();
    await ui.fade(true, 900);
    h.i = -1; f.ihram = false; f.hjHome = true; f.hajjDone = true; s.clock.day = h.lastMina + 4; s.clock.min = 16 * 60 + 30; G.dressDaniel(); pl.carry = null;
    await W.go('mor_home', 'in', { nofade: true }); dress();
    const mom = W.actor('maryam'), sami = W.actor('sami');
    sami.place({ x: pl.x - 16, y: pl.y - 4 }); mom.place({ x: pl.x + 18, y: pl.y - 6 }); sami.faceTo(pl); mom.faceTo(pl);
    await ui.fade(false, 900);
    await ui.card(`${tagIm}<h1>Home again</h1><p>The family gathers around Daniel after the journey.</p>`);
    L.event('memory', 'Daniel made Hajj in his imagined adult life.', {});
    await tellFamily();
  }
  async function tellFamily() {
    const f = F(), sami = W.actor('sami'), mom = W.actor('maryam');
    sami.faceTo(pl); await say(sami, 'From the beginning, Baba. What do you see first?');
    const r = await choose([{ id: 'court', t: 'A street like any street. Then the paving opens, and everyone stops walking.' }, { id: 'plain', t: 'I’ll start with the plain. One whole day, and no one said much.' }, { id: 'row', t: 'The tent row. Fourth from the lamp. Hakim found it before I did.' }]);
    f.hjTold = r.id;
    await say(mom, r.id === 'court' ? 'And the page from the library? You took it all that way.' : r.id === 'plain' ? 'You, saying nothing for a day. I would have liked to see it.' : 'Hakim. Who used to bring the lentils.');
    L.remembers('sami', 'hajj', r.id === 'court' ? 'His father began the story at the courtyard.' : r.id === 'plain' ? 'His father began the story on the plain of ʿArafah.' : 'His father began the story in the tent row at Mina.');
    L.remembers('maryam', 'hajj', 'He came home and told the journey from the beginning.');
    L.event('memory', 'I folded the library page in the courtyard and brought the journey home to my family.', { person: 'sami' });
    L.mark('life'); G.save();
    await G.wait(500);
    ui.caption('The journey is in the record, and under Passages on the phone.<small>Phone → Life → The life ahead, when Daniel is ready for the years to pass.</small>', 8000);
  }
  G.hajjEnd = async function () {
    const s = S(), h = hj(), n = Object.keys(h.done).length;
    const r = await ui.card(`<p style="margin:0"><span class="tag earned">earned</span></p><h1>This build ends here</h1><p>Daniel has made Hajj with his group: ${n} stops, ${h.lastMina === 13 ? 'three nights' : 'two nights'} at Mina after the tenth, and the journey told at home.</p>
      <div class="box"><ul><li>Every stop is in the record, and under Passages with its source and review notes</li><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people met in this life</li><li>The household, the wallet and the people stay as they were</li></ul></div>
      <p class="fine">Still to come in the birth-to-100 game: the years between 31 and 57, and the years from 62 to the Eid at one hundred.</p>`, [{ id: 'stay', label: 'Stay at home' }, { id: 'title', label: 'Save and go to the title' }]);
    if (r === 'title') G.toTitle();
  };

  G.leadFns.hajj = function () {
    const f = F(), st = cur(), out = [], curMap = W.map.id;
    if (!st) {
      const h = W.maps.mor_home, prop = id => { const e = h.spots['@' + id]; return curMap === 'mor_home' ? { map: curMap, x: e.x + e.w / 2, y: e.y + e.h, h: e.h + 14 } : { map: curMap, x: 104, y: 138, h: 46 }; };
      if (f.hjHome) return [{ main: !f.hjTold, text: f.hjTold ? 'Home. The journey is in the record, and under Passages.' : 'Tell the family about the journey.', at: f.hjTold ? null : G.atActor('sami') }];
      if (!f.hjNotebook) out.push({ main: true, text: 'Take the travel notebook from the writing desk.', at: prop('drawer') });
      else if (!f.hjCardLeft) out.push({ main: true, text: 'Leave the contact card with Maryam.', at: G.atActor('maryam') });
      else if (!f.hjBag) out.push({ main: true, text: 'Take the bag by the door.', at: prop('hjbag') });
      else out.push({ main: true, text: 'Go out by the street door. The group’s bus is waiting.', at: curMap === 'mor_home' ? { map: curMap, x: h.spots.door.x, y: h.spots.door.y + 12, h: 16 } : null });
      return out;
    }
    const t = target();
    if (f.hjParcel) { const q = W.map.spots.give_d; out.push({ main: true, text: 'Carry the parcel to the man with the list.', at: { map: curMap, x: q.x, y: q.y, h: 40 } }); }
    else if (t && t.back) out.push({ main: true, text: st.title + ' · back through the archway to the courtyard.', small: st.caption, at: { map: curMap, x: t.x, y: t.y, h: 40 } });
    else if (t) out.push({ main: true, text: st.title + ' · ' + t.label + '.', small: st.caption, at: { map: curMap, x: t.x, y: t.y, h: 40 } });
    return out;
  };

  G.hajjMaps = function () {
    const h = W.maps.mor_home;
    h.put('travelbag', 8.9, 8, { id: 'hjbag', dy: -2, solid: false, hidden: true });
  };
  G.hajjInit = function () {
    const on = () => G.state && G.state.chapter === 'hajj', h = W.maps.mor_home;
    // one marked stop per place: a zone that follows the current stop
    for (const id of Object.values(PLACE).concat(['hj_masa'])) {
      const m = W.maps[id];
      m.zones.push({ kind: 'zone', get x() { const t = on() && target(); return t && W.map === m ? t.x - 14 : -999; }, get y() { const t = on() && target(); return t && W.map === m ? t.y - 16 : -999; }, w: 28, h: 26, label: () => { const t = target(); return t ? t.label : ''; }, can: () => on() && !!target() && !target().back && !F().hjParcel, act: doStop });
    }
    const hd = W.maps.hj_hady, g = hd.spots.give_d;
    hd.zone(g.x / T - 1.2, g.y / T - 1.4, 2.4, 2, { label: 'Hand over the parcel', can: () => on() && !!F().hjParcel, act: giveParcel });
    const wrap = (m, id, label, fn) => { const e = m.spots['@' + id], ol = e.label, oa = e.act; e.label = () => on() ? (typeof label === 'function' ? label() : label) : (typeof ol === 'function' ? ol() : ol); e.act = () => on() ? fn() : (oa ? oa() : null); };
    wrap(h, 'drawer', () => F().hjNotebook || F().hjHome ? 'Writing desk' : 'The travel notebook', deskHajj);
    wrap(h, 'bed', 'Bed', () => think(F().hjHome ? 'Soon. They are still asking questions.' : 'Made. I will not sleep in it for three weeks.'));
    wrap(h, 'meal', 'The meal cloth', () => think(F().hjHome ? 'Tea, and dates from the journey.' : 'Breakfast, mostly untouched.'));
    wrap(h, 'counter', 'Kitchen counter', () => think('The lentil tin. Full, as it has been for years.'));
    const bag = h.spots['@hjbag']; bag.label = 'The bag by the door'; bag.act = bagAct; bag.reach = 18;
    const out = h.warps.find(w => w.id === 'out'), was = out.when, wasB = out.blocked;
    out.when = () => on() ? false : (was ? was() : true);
    out.blocked = async () => { if (!on()) return wasB ? wasB() : null; const f = F(); if (f.hjHome) return think('Not today. Today I am home.'); if (!f.hjBag) return think(!f.hjNotebook ? 'Not without the notebook.' : !f.hjCardLeft ? 'The card for Maryam first.' : 'The bag.'); return leaveHome(); };
    out.pushY = -8;
    for (const [m, id, t] of [['hj_haram', 'kaaba', 'The Kaaba. I have seen it in a thousand pictures. It is not like the pictures.'], ['hj_masa', 'safa', 'Safa. The rock is worn smooth.'], ['hj_masa', 'marwah', 'Marwah.'], ['hj_mina', 'ourtent', 'Fourth from the lamp.'], ['hj_arafah', 'canopy', 'Shade, shared by whoever needs it.'], ['hj_muzdalifah', 'lamp', 'One lamp for the three of us.']]) { const e = W.maps[m].spots['@' + id]; e.label = 'Look'; e.act = () => think(t); e.reach = 20; }
  };
  G.nextFns.hajj = () => null;
})();

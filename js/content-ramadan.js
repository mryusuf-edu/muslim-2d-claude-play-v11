'use strict';
/* Daniel's first Ramadan: Linden Street, Bellwether, age 23, in the same shut spring as his shahadah (lived years).
   The night before, the meal before dawn, one long day, dates and water at sunset, a neighbour's covered bowl, an
   evening at the masjid's study table, and breakfast on the morning of Eid al-Fitr.
   The beats, the two letters and every source line are carried unchanged from v1.1.3's fasting packet (js/fasting-data.js).
   Dialogue is original. Dawn, sunset and Isha are private game settings. The Eid prayer is not depicted. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, cast = G.cast, B = G.bw, FD = G.FASTING, BT = FD.beats;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const tagLived = '<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p>';
  const DAWN = 266, SUNSET = 1208, ISHA = 1295, STUDY = ISHA + 20, WAKE = 230;
  G.FAST_TIMES = { dawn: DAWN, sunset: SUNSET, isha: ISHA };
  const book = () => { const s = S(); if (!s.fasting) s.fasting = { days: [], first: null, illnessStudy: [] }; return s.fasting; };
  const rec = () => book().days[book().days.length - 1] || null;          // this chapter keeps one fast
  const knows = () => { const w = S().worship; return w.salahLesson.independent || w.salahLesson.guided; };
  const src = keys => `<div class="fine" style="margin-top:8px">Carried from the project’s fasting packet. <b>Qualified religious review pending.</b></div><details class="fine"><summary>Source and review</summary>${keys.map(k => `<p style="margin:4px 0">${G.esc(FD.sources[k])}</p>`).join('')}<p style="margin:4px 0">${G.esc(FD.scope)}</p></details>`;
  const phase = () => F().rmPhase || 'eve';
  G.seasonFns.ramadan = () => ({ eve: 'The night before', predawn: 'Before dawn', day: 'A day in Ramadan', evening: 'An evening in Ramadan', eid: 'Eid al-Fitr', done: 'Eid al-Fitr' }[phase()]) + ' · ';

  Object.assign(G.PEOPLE, { kareem: G.PEOPLE.kareem, idris: G.PEOPLE.idris || { name: 'Idris', full: 'Idris, from the masjid', look: 'idris', where: 'Bellwether Masjid' } });

  /* the block in Ramadan: the same shut street; a table in the apartment; on Eid morning a long table in the lot */
  G.ramadanMaps = function () {
    const ap = W.maps.bw_apartment, st = W.maps.bw_street, clear = (m, id) => { const e = m.spots['@' + id]; if (e.sol) m.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], 0); };
    ap.put(G.prop('mealtable', {}), 10.1, 7, { id: 'rtable', dy: 2, hidden: true }); clear(ap, 'rtable');
    ap.put('datebag', 8.4, 8, { id: 'ndates', dy: -3, solid: false, hidden: true });
    ap.spot('rtable_d', 10.7, 7.85, 'up'); ap.spot('rug', 8.3, 6, 'up'); ap.spot('knock', 7, 7.5, 'down'); ap.spot('idris_in', 7, 8.3, 'up'); ap.spot('sink', 11.5, 5.25, 'right');
    st.put(G.prop('eidtable', {}), 48.6, 24, { id: 'eid_t', hidden: true }); clear(st, 'eid_t');
    for (const [i, x] of [[0, 49.3], [1, 51], [2, 52.7]]) { st.put('foldchair', x, 23, { id: 'eid_n' + i, dy: 2, solid: false, hidden: true }); st.put('foldchair', x, 25, { id: 'eid_s' + i, dy: 2, solid: false, hidden: true }); }
    st.spot('eid_k', 49.1, 23.1, 'down'); st.spot('eid_h', 52.5, 23.1, 'down'); st.spot('eid_x', 50.8, 23.1, 'down'); st.spot('eid_i', 49.1, 25, 'up'); st.spot('eid_d', 50.8, 25, 'up'); st.spot('eid_y', 52.5, 25, 'up');
    st.spot('idris_wait', 13, 13.6, 'left'); st.spot('lot_in', 47.6, 20.4, 'down'); st.spot('lot_stand', 49.4, 26.1, 'up'); st.spot('eid_dstand', 50.9, 26.1, 'up');
  };
  const show = (m, id, on) => G.showProp(m, id, on);
  function setTable() {
    const ap = W.maps.bw_apartment, f = F(), r = rec(), p = phase();
    const k = p === 'predawn' ? (r ? 'after' : 'suhoor') : p === 'day' && now() >= SUNSET && r && !r.broken ? 'iftar' : p === 'evening' ? (f.rmBowl ? 'bowl' : 'after') : 'empty';
    ap.setSprite(ap.spots['@rtable'], G.prop('mealtable', { set: k, dates: L.hasItem('dates') }));
  }
  function dress() {
    const s = S(), f = s.flags, ap = W.maps.bw_apartment, st = W.maps.bw_street, p = phase();
    N.clear(); G.bwDress();
    show(ap, 'rtable', true); show(ap, 'ndates', !f.rmDates); setTable();
    const eid = p === 'eid' || p === 'done';
    show(st, 'eid_t', eid); for (let i = 0; i < 3; i++) { show(st, 'eid_n' + i, eid); show(st, 'eid_s' + i, eid); }
    if (p === 'day') cast('ellis', 'ellis', 'bw_street', 'ellis', { act: ellisTalk, unknown: s.people.ellis && s.people.ellis.met ? null : 'A neighbour in his yard' });
    if (p === 'evening') { cast('kareem', 'kareem', 'bellwether', 'kareem', { act: kareemTalk }); cast('idris', 'idris', 'bellwether', 'idris', { act: idrisTalk, sit: 'down' }); cast('hamza', 'hamza', 'bellwether', 'hamza', { act: hamzaTalk }); }
    if (eid) {
      cast('kareem', 'kareem', 'bw_street', 'eid_k', { act: kareemTalk, sit: 'down' }); cast('hamza', 'hamza', 'bw_street', 'eid_h', { act: hamzaTalk, sit: 'down' });
      cast('rm_x1', 'extra2', 'bw_street', 'eid_x', { sit: 'down' }); cast('rm_x2', 'extra1', 'bw_street', 'eid_y', { sit: 'up' });
      const i = cast('idris', 'idris', 'bw_street', p === 'done' || f.rmLed ? 'eid_i' : f.rmAtLot ? 'lot_stand' : 'idris_wait', { act: idrisTalk }); if (p === 'done' || f.rmLed) i.sit = 'up';
      if (p === 'eid' && f.rmGreeted && !f.rmLed && !f.rmAtLot) lead(i, ['lot_in', 'lot_stand']);   // reopened mid-walk: he leads on from the start of the street
    }
  }
  function givenLessons() { const s = S(); for (const k of ['wuduLesson', 'salahLesson']) if (!s.worship[k].independent) { s.worship[k].guided = s.worship[k].independent = true; s.worship[k].given = true; } }

  G.startRamadan = async function (o) {
    o = o || {};
    const s = S(), f = s.flags;
    G.setChapter('ramadan'); s.age = 23; G.dressDaniel();
    if (!s.bw.act || s.bw.act < 2) s.bw.act = 2;                           // the block as it looked that spring
    if (f.given_bellwether) { f.metKareem = true; givenLessons(); }
    if (!f.rmStarted) { f.rmStarted = true; f.rmPhase = 'eve'; s.clock.day = 1; s.clock.min = 21 * 60 + 12; book(); }
    G.clockHold = phase() === 'predawn' && !rec(); G.cong = null;
    if (o.load && s.map && ['bw_street', 'bw_apartment', 'bellwether'].includes(s.map) && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go('bw_apartment', 'desk', { nofade: true });
    dress();
    pl.carry = f.rmPlate ? G.prop('plate') : null;
    await ui.fade(false, 600);
    if (!f.rmCard) {
      f.rmCard = true;
      await ui.card(`${tagLived}<h1>Linden Street, Bellwether · Ramadan · age 23</h1><p>Some weeks after his shahadah. The street is still shut; the month has come all the same. Tomorrow is Daniel’s first fast.</p>
        <div class="cols"><div class="box"><h3>${f.given_bellwether ? '<span class="tag given">given</span>' : '<span class="tag earned">earned</span>'} Daniel arrives with</h3><ul><li>His shahadah, with Kareem at the Bellwether masjid</li><li>${s.worship.salahLesson.independent ? 'Wudu and the prayer, as Kareem taught them' : 'Kareem’s lessons in wudu and the prayer still ahead'}</li><li>${s.money.credits} Credits</li></ul></div><div class="box"><h3><span class="tag earned">earned</span> From here</h3><ul><li>One fast, from the meal before dawn to the table at sunset</li><li>The morning of Eid al-Fitr</li></ul></div></div>
        <p class="fine">The scenes and their sources are carried from the project’s fasting packet. Timings are game settings. Wording, timings and exceptions await qualified review.</p>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
      ui.caption(G.esc(BT.eve.text) + '<small>The bag is inside the door. The bed takes the alarm.</small>', 8000);
    }
  };

  /* ---------- the night before ---------- */
  async function datesAct() {
    const f = F(); f.rmDates = true; show(W.maps.bw_apartment, 'ndates', false); L.item('dates'); pl.hop = .5;
    await think('A paper bag of dates. On the back of a bus transfer, one word: “Idris.”');
    L.learn('idris', 'He left dates at Daniel’s door on the night before the first fast.');
  }
  async function bed() {
    const s = S(), f = s.flags, p = phase(), m = now(), r = rec();
    if (p === 'eve') {
      const k = await choose([{ id: 'sleep', t: 'Set the alarm for ten to four and sleep', act: true }, { id: 'no', t: 'Not yet', act: true }]); if (k.id !== 'sleep') return;
      await ui.fade(true, 800); s.clock.day++; G.bus.emit('newday'); s.clock.min = WAKE; f.rmPhase = 'predawn'; G.clockHold = true;
      if (s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
      pl.place(W.map.spots.bedside); setTable(); await G.wait(700); G.save(); await ui.fade(false, 900);
      ui.caption('Ten to four. The alarm, and a dark window.<small>' + G.esc(BT.suhoor.text) + '</small>', 8000);
      return;
    }
    if (p === 'predawn') { await think(r ? 'Not yet. Dawn first.' : 'The table first.'); return; }
    if (p === 'day') {
      if (m >= SUNSET) { await think('Not before I have broken the fast.'); return; }
      const opts = [];
      if (m < 540) opts.push({ id: 'nine', t: 'Sleep until nine', act: true });
      if (m < SUNSET - 75) opts.push({ id: 'late', t: 'Rest until an hour before sunset', act: true });
      opts.push({ id: 'sun', t: 'Rest until sunset', act: true }, { id: 'no', t: 'Not now', act: true });
      const k = await choose(opts);
      if (k.id === 'nine') await G.pass(540 - m, 'Nine o’clock. Full light on the bricks across the alley.');
      else if (k.id === 'late') await G.pass(SUNSET - 60 - m, 'The afternoon goes slowly, then all at once.');
      else if (k.id === 'sun') { await G.pass(SUNSET - m, 'The light goes gold, then low.'); setTable(); ui.caption(G.esc(BT.iftar.text), 6500); }
      return;
    }
    if (p === 'evening') {
      const opts = [];
      if (m < STUDY && m >= SUNSET) opts.push({ id: 'study', t: 'Rest until the evening study, five to ten', act: true });
      opts.push({ id: 'eid', t: 'Sleep. The rest of the month can pass', act: true }, { id: 'no', t: 'Not now', act: true });
      const k = await choose(opts);
      if (k.id === 'study') await G.pass(STUDY - m, 'Isha has come and gone. The masjid’s side door is lit.');
      else if (k.id === 'eid') await toEid();
      return;
    }
    await think(p === 'eid' ? 'Not this morning.' : 'Made, for once.');
  }

  /* ---------- before dawn ---------- */
  async function table() {
    const s = S(), f = s.flags, p = phase(), r = rec(), ap = W.maps.bw_apartment;
    if (p === 'predawn' && !r) {
      await pl.walkSpot('rtable_d'); pl.sit = 'up';
      const e = BT.suhoor;
      const k = await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(e.text)}</div><div class="fine">True dawn ${G.fmtTime(DAWN)} · Sunset ${G.fmtTime(SUNSET)}</div>${src(['ramadan', 'meals'])}`, e.choices.map(t => ({ t })));
      ui.closePanel();
      book().days.push({ day: day(), kind: 'Ramadan', status: 'prepared', meal: e.choices[k], prepared: L.stamp(), dawn: DAWN, sunset: SUNSET });
      if (!book().first) book().first = { id: 'first-ramadan', encountered: day() };
      if (L.hasItem('dates')) L.item('dates', -1);
      setTable(); await G.wait(1400); pl.sit = null;
      s.clock.min = DAWN - 16; G.clockHold = false;
      ui.caption(G.esc(e.after) + (knows() ? '<small>Wudu at the sink; the rug is where he prays.</small>' : ''), 7000);
      L.mark('prayer'); G.save(); return;
    }
    if (p === 'day' && r && !r.broken && now() >= SUNSET) {
      await pl.walkSpot('rtable_d'); pl.sit = 'up'; setTable();
      const e = BT.iftar;
      const k = await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(e.text)}</div>${src(['meals'])}`, e.choices.map(t => ({ t })));
      ui.closePanel();
      r.broken = L.stamp(); r.iftar = e.choices[k]; r.status = 'completed'; book().first.fastDay = day();
      f.rmPhase = 'evening'; setTable(); pl.hop = .4; await G.wait(900);
      L.event('worship', 'First fast of Ramadan · predawn meal and sunset meal recorded.', {}); L.mark('prayer');
      ui.caption(G.esc(e.after), 5200); await G.wait(1700); pl.sit = null;
      await bowl();
      return;
    }
    await think(p === 'eve' ? 'A glass and a loaf, set out for the morning.' : p === 'predawn' ? G.esc(BT.suhoor.after) : p === 'day' ? 'Cleared. Sunset is at ' + G.fmtTime(SUNSET) + '.' : f.rmBowl ? 'Idris’s bowl, to wash and take back.' : 'Crumbs, and one glass.');
  }
  // dawn arrives whether or not he is watching the clock
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'ramadan') return;
    const f = s.flags, r = rec();
    if (f.rmPhase === 'predawn' && r && s.clock.min >= DAWN && !G.busy && !ui.modal()) {
      f.rmPhase = 'day'; r.status = 'fasting'; setTable(); dress(); ui.caption(G.esc(BT.day.text), 7500); L.mark('prayer');
    }
    if (f.rmPhase === 'day' && r && !r.broken && s.clock.min >= SUNSET && !f.rmSunCap && !G.busy && !ui.modal()) { f.rmSunCap = true; setTable(); ui.caption(G.esc(BT.iftar.text) + (W.map.id === 'bw_apartment' ? '' : '<small>The table is at home, at 214.</small>'), 7000); }
  });
  async function sink() {
    const s = S();
    if (!knows()) { await think('A kettle, two cups, and the tap that sticks.'); return; }
    if (s.worship.wudu.valid) { await think('I have wudu.'); return; }
    await pl.walkSpot('sink'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true);
  }
  const due = () => { const f = F(), p = phase(), r = rec(); if (!knows()) return null; if (p === 'predawn' && r && !f.rmFajr) return ['Fajr', 2]; if (p === 'day' && now() < 350 && !f.rmFajr) return ['Fajr', 2]; if (p === 'evening' && !f.rmMaghrib && now() < ISHA) return ['Maghrib', 3]; return null; };
  async function prayHere() {
    const s = S(), d = due(); if (!d) return;
    if (!s.worship.wudu.valid) { await think('Wudu first. The sink.'); return; }
    await pl.walkSpot('rug'); pl.dir = 'up';
    await G.routine.prayer([pl], d[0], d[1]); L.prayed(d[0], 'alone');
    if (d[0] === 'Fajr') F().rmFajr = true; else F().rmMaghrib = true;
  }

  /* ---------- the day ---------- */
  async function desk() {
    const s = S(), f = s.flags, p = phase(), m = now(), opts = [];
    if (p === 'day' && m >= 540 && m < SUNSET - 20 && !f.rmDad) opts.push({ id: 'dad', t: 'Call Dad', act: true });
    if (p === 'day' && m >= DAWN && m < SUNSET - 130) opts.push({ id: 'read', t: 'Read for two hours', act: true });
    opts.push({ id: 'cal', t: 'Open the fasting calendar', act: true }, { id: 'no', t: 'Leave the desk', act: true });
    if (p === 'day' && m < 540 && !f.rmDad) opts.unshift({ id: 'early', t: 'Call Dad (it is not yet nine)', act: true });
    const r = await choose(opts);
    if (r.id === 'early') await think('He will be asleep. After nine.');
    else if (r.id === 'read') await G.pass(120, 'Two hours with the translation and the notebook.');
    else if (r.id === 'cal') G.device.open('prayer');
    else if (r.id === 'dad') await callDad();
  }
  async function callDad() {
    const f = F(), d = B.voice('Dad');
    ui.caption('Daniel calls home.', 2200); await G.wait(900);
    await B.phone(d, 'Daniel. Your mother found the album. I have it open on the kitchen table.');
    await B.phone(d, 'Which picture goes on the first page?');
    const r = await choose([{ id: 'stone', t: 'The stone we skipped.' }, { id: 'two', t: 'The two of us by the water.' }]);
    await B.phone(d, r.id === 'stone' ? 'I remember that splash. I’ll put it here.' : 'That was a good afternoon. Here, on the first page.');
    await B.phone(d, 'You eat at sunset, you said. I’ll let you go well before then.');
    await choose([{ id: 'a', t: 'Call me when you get to the last page.' }, { id: 'b', t: 'Thanks, Dad. Save me the river ones.' }]);
    f.rmDad = r.id; rec().shared = { person: 'marcus', choice: r.id, at: L.stamp() };
    L.remembers('marcus', 'album', r.id === 'stone' ? 'On a fasting day Daniel chose the skipped stone for the album’s first page.' : 'On a fasting day Daniel chose the two of them by the water for the album’s first page.');
    L.event('memory', 'A long fasting day. Dad and I sorted the family album over the phone.', { person: 'marcus' });
    await G.pass(35, 'Half an hour of pictures, described one at a time.');
  }
  async function ellisTalk(a) {
    const f = F(), first = L.meet('ellis', 'over his fence on Linden Street'); a.faceTo(pl);
    if (f.rmEllis) { await say(a, 'Sundown, then. I’ll think of you at about eight.'); return; }
    await say(a, first ? 'Ellis. You’re the light that comes on at four.' : 'That’s your light at four in the morning, 214. I’m up with my knees anyway.');
    const r = await choose([{ id: 'say', t: 'I’m fasting this month, Ellis. I eat before dawn.' }, { id: 'short', t: 'Early mornings this month.' }]);
    f.rmEllis = r.id;
    if (r.id === 'say') { await say(a, 'A whole month. Nothing all day?'); await choose([{ id: 'a', t: 'Nothing till sunset. Then dates and water.' }]); await say(a, 'Then I won’t wave a sandwich at you. Sundown I’ll think of you.'); L.remembers('ellis', 'fast', 'Daniel told him plainly that he was fasting the month.'); L.trait('truthfulness', 2, 'Told a neighbour plainly why his light is on at four', 'Ramadan on Linden Street'); }
    else { await say(a, 'Mm. Well. Mind you eat something.'); L.remembers('ellis', 'fast', 'Daniel’s light was on at four every morning that spring.'); }
  }

  /* ---------- sunset: a knock, and a covered bowl ---------- */
  async function bowl() {
    const f = F(), ap = W.maps.bw_apartment;
    ui.caption('A knock at the door.', 2600); await G.wait(900);
    const a = cast('idris', 'idris', 'bw_apartment', 'idris_in', {}); a.carry = G.prop('coveredbowl'); a.dir = 'up';
    await pl.walkSpot('knock'); pl.faceTo(a); a.faceTo(pl);
    const first = L.meet('idris', 'at Daniel’s own door, at sunset in Ramadan');
    await say(a, first ? 'Assalamu alaikum. Idris, from the masjid. I drive the early bus, so I pass your door before dawn.' : 'Assalamu alaikum, Daniel. I pass your door before dawn. The early bus.');
    const r = await choose(f.rmDates ? [{ id: 'dates', t: 'Wa alaikum assalam. The dates were from you.' }, { id: 'in', t: 'Wa alaikum assalam, Idris. Come in.' }] : [{ id: 'in', t: 'Wa alaikum assalam, Idris. Come in.' }, { id: 'th', t: 'Wa alaikum assalam. You came up three flights.' }]);
    await say(a, r.id === 'dates' ? 'From my wife’s cousin’s tree, by way of a shop. And this is from her pot.' : 'I won’t stay; mine is waiting. This is from my wife’s pot.');
    a.carry = null; await G.fxFly('coveredbowl', a, pl, 520); f.rmBowl = true; setTable();
    await say(a, 'The first one is the long one. Eat while it is hot.');
    await say(a, 'On the morning of Eid there is breakfast outside, in the lot across from the masjid. I will come past your door.');
    L.learn('idris', 'He drives the early bus, and brought a covered bowl up three flights at sunset.');
    L.remembers('idris', 'bowl', 'He brought Daniel a covered bowl on the evening of his first fast.');
    L.trust('idris', 6, 'He came to the door on the first evening');
    await a.walkTo(ap.spots.door.x, ap.spots.door.y + 10); a.map = 'limbo';
    dress();
    ui.caption((knows() ? 'Maghrib, on the rug. ' : '') + 'After Isha the masjid keeps an open study table.<small>The bed lets the evening, or the rest of the month, pass.</small>', 8000);
    G.save();
  }

  /* ---------- the evening study: two letters about illness ---------- */
  async function kareemTalk(a) {
    const f = F(), p = phase(); a.faceTo(pl);
    if (p === 'eid' || p === 'done') { await say(a, p === 'done' ? 'A year ago this week you were a voice on my phone asking if you could come by.' : 'Sit, sit. Idris has been keeping that chair with his foot.'); return; }
    if (now() < STUDY) { await say(a, 'After Isha we open the question box. Come at five to ten.'); await G.waitHere(); return; }
    if (f.rmStudy) { await say(a, 'The second letter goes to someone who knows more than I do. That is also an answer.'); return; }
    await say(a, 'Daniel. Sit. Two letters came for the question box this week. Read them with me.');
    const e = BT.concession;
    for (; ;) {
      const k = await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(e.text)}</div>${src(['concession'])}`, e.choices.map(c => ({ t: c.label })));
      const c = e.choices[k]; book().illnessStudy.push(c.id);
      await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(c.reply)}</div>${c.id === 'temporary' ? `<div class="teach">${G.esc(e.later)}</div>` : ''}${src(['concession'])}`, [{ t: c.id === 'temporary' ? 'Fold both letters' : 'Read the letters again' }]);
      ui.closePanel();
      if (c.id === 'temporary') break;
    }
    f.rmStudy = true;
    L.event('memory', 'At the evening study I matched a letter about a temporary illness to its question. The other letter is for a qualified person.', { person: 'kareem' });
    L.remembers('kareem', 'letters', 'Daniel sat at the question box in his first Ramadan and sorted two letters.');
    await say(a, 'Good. And the second letter goes to someone who knows more than I do.');
  }
  async function idrisTalk(a) {
    const f = F(), p = phase(); a.faceTo(pl);
    if (p === 'evening') { await say(a, 'Was it hot? She will ask me.'); await choose([{ id: 'a', t: 'It was. Tell her the bowl comes back full.' }, { id: 'b', t: 'Hot, and gone. Thank her for me.' }]); await say(a, 'I will tell her exactly that.'); return; }
    if (p === 'done') { await say(a, 'Next year you bring the chairs.'); return; }
    if (p === 'eid' && !f.rmGreeted) return eidDoor(a);
    await say(a, f.rmLed ? 'Beside me. Here.' : 'This way. Across the road and down.');
  }
  async function hamzaTalk(a) {
    const first = L.meet('hamza', 'at the Bellwether Masjid'); a.faceTo(pl);
    await say(a, phase() === 'evening' ? (first ? 'Hamza. Last year was my first. The long day gets shorter.' : 'Last year was my first. The long day gets shorter.') : 'Eid Mubarak. Take the dates before Idris does.');
  }

  /* ---------- the end of the month: Eid morning ---------- */
  async function toEid() {
    const s = S(), f = s.flags;
    const r = await ui.card(`${tagLived}<h2>The end of the month</h2><p>The remaining fasts are not played. Daniel keeps them one at a time: the alarm, the table, the long day, the dates. Then the new moon.</p><p class="fine">This build shows the breakfast on the morning of Eid al-Fitr. The Eid prayer itself is not depicted.</p>`, [{ id: 'go', label: 'Continue to Eid morning' }, { id: 'stay', label: 'Stay in this evening' }]);
    if (r !== 'go') return;
    await ui.fade(true, 900);
    s.clock.day++; G.bus.emit('newday'); s.clock.min = 8 * 60 + 15; f.rmPhase = 'eid'; pl.place(W.maps.bw_apartment.spots.bedside);
    if (s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
    L.event('memory', 'The rest of the month, a day at a time. Then the morning of Eid al-Fitr.', {});
    if (W.map.id !== 'bw_apartment') await W.go('bw_apartment', 'bedside', { nofade: true });
    dress(); await G.wait(600); G.save(); await ui.fade(false, 900);
    await ui.card(`${tagLived}<h1>${G.esc(BT.eid.title)}</h1><p>${G.esc(BT.eid.text)}</p>${src(['eid'])}`);
  }
  async function kitchenEid() {
    const f = F();
    if (f.rmPlate || phase() !== 'eid' || f.rmLed) { await think('The kettle, still warm.'); return; }
    const r = await choose([{ id: 'plate', t: BT.eid.choices[0], act: true }, { id: 'no', t: 'Go down empty-handed', act: true }]);
    if (r.id !== 'plate') return;
    f.rmPlate = true; pl.carry = G.prop('plate'); await think('The last of Idris’s dates, on my one good plate.', 2200);
  }
  async function eidDoor(a) {
    const f = F(), st = W.maps.bw_street; f.rmGreeted = true;
    a.faceTo(pl); pl.faceTo(a); G.emote(a, 'warm', 1200);
    await say(a, 'Eid Mubarak, Daniel.');
    await choose(f.rmPlate ? [{ id: 'a', t: 'Eid Mubarak, Idris. I brought your dates back.' }, { id: 'b', t: 'Eid Mubarak.' }] : [{ id: 'a', t: 'Eid Mubarak, Idris.' }, { id: 'b', t: 'Eid Mubarak. You said you would come past.' }]);
    await say(a, 'Breakfast is in the lot across from the masjid. Kareem has a chair he will not let anyone take.');
    ui.caption('Idris sets off down the street.<small>Walk with him. He waits if you fall behind.</small>', 6500);
    lead(a, ['lot_in', 'lot_stand']);
  }
  // he walks ahead and waits; never inside a scripted run, so Daniel stays free to walk
  async function lead(a, spots) {
    const near = d => W.map && W.map.id === a.map && G.dist(pl.x, pl.y, a.x, a.y) < d, alive = () => G.state && G.state.chapter === 'ramadan' && W.actor('idris') === a && !F().rmLed;
    for (const sp of spots) { if (!alive()) return; await a.walkSpot(sp); a.faceTo(pl); while (alive() && !near(70)) { await G.idle(300); a.faceTo(pl); } }
    if (alive()) F().rmAtLot = true;
  }
  G.trig('rm_eid_door', () => phase() === 'eid' && !F().rmGreeted && W.map.id === 'bw_street' && G.near(W.actor('idris'), 44), async () => { await eidDoor(W.actor('idris')); }, { ch: 'ramadan' });
  G.trig('rm_eid_table', () => phase() === 'eid' && (F().rmAtLot || F().rmLed) && W.map.id === 'bw_street' && G.near(W.actor('idris'), 60), async () => {   // the phase turns to 'done' only when breakfast is over, so a breakfast cut short begins again
    const f = F(), s = S(), a = W.actor('idris'), k = W.actor('kareem'), h = W.actor('hamza');
    f.rmLed = true;
    await a.walkSpot('eid_i'); a.sit = 'up'; G.emote(k, 'warm', 1200);
    await say(k, 'Eid Mubarak, Daniel. Sit beside him?');
    const r = await choose([{ id: 'sit', t: 'Sit down beside Idris', act: true }, { id: 'greet', t: 'Greet the table first', act: true }]);
    if (r.id === 'greet') { await choose([{ id: 'a', t: 'Eid Mubarak, all of you.' }]); G.emote(h, 'warm', 1000); await say(h, 'Eid Mubarak. Sit before the tea goes.'); }
    await pl.walkSpot('eid_dstand'); if (f.rmPlate) { f.rmPlate = false; pl.carry = null; await G.wait(300); }
    await pl.walkSpot('eid_d'); pl.sit = 'up';
    ui.caption(G.esc(BT.eid.after), 7000); await G.wait(2600);
    book().first.eid = { day: day(), at: L.stamp(), choice: r.id === 'sit' ? BT.eid.choices[1] : 'greeted the table' };
    await say(k, 'A year ago this week you were a voice on my phone, asking if you could come by.');
    await choose([{ id: 'a', t: 'And you waited at the door.' }, { id: 'b', t: 'I nearly didn’t call.' }]);
    await say(a, 'Eat. He tells that story every Eid now.', { who: 'Idris' });
    L.event('memory', 'My first Eid al-Fitr: breakfast outside, and a place kept for me beside a neighbour.', { person: 'idris' });
    L.remembers('idris', 'eid', 'He kept the place beside him for Daniel on his first Eid morning.');
    L.remembers('kareem', 'eid', 'Daniel sat at the Eid breakfast a year after his first phone call.');
    L.trust('idris', 5, 'Daniel sat beside him at the Eid breakfast');
    await G.pass(45, 'Tea, twice round the table.');
    f.rmPhase = 'done'; f.ramadanDone = true; pl.sit = null; pl.place(W.map.spots.eid_dstand); L.mark('life'); G.save();
    ui.caption('Daniel keeps this memory of his first Ramadan.<small>Phone → Life → The life ahead, when he is ready for the year to turn.</small>', 8000);
  }, { ch: 'ramadan' });

  /* resting until an hour: the table follows the clock, and a prayer whose time would close is named first */
  G.skipFns.ramadan = async function (t) { await G.defaultSkip(t); setTable(); };
  G.skipWarn.ramadan = function (t) { const d = due(); if (!d) return null; return (d[0] === 'Fajr' && (t.day > day() || t.min >= 350)) || (d[0] === 'Maghrib' && (t.day > day() || t.min >= ISHA)) ? { lines: [d[0] + ' has not been prayed. Its time would pass.'] } : null; };

  /* ---------- the year turns ---------- */
  G.nextFns.ramadan = function () { return F().ramadanDone ? { title: 'A year on · age 24', text: 'A year of evenings at the masjid goes by. Then a conference in Hall B, and Kareem’s three letters.', button: 'Turn the page when ready' } : null; };
  G.travelFns.ramadan = async function () {
    const r = await ui.card(`${tagLived}<h2>Turn the page to a year on · age 24?</h2><p>A year of evenings at the masjid goes by between this page and the next.</p><p class="fine">You can stay on this Eid morning as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    await B.enterAct(3);
  };
  /* from the spring: the desk's "turn the page" comes here first */
  G.toRamadan = async function () {
    const open = B.openItems();
    const r = await ui.card(`${tagLived}<h2>Turn the page to Ramadan?</h2><p>A few weeks pass. The street is still shut when the month arrives.</p>${open.length ? '<p>Before you go: <b>' + open.join('; ') + '</b>. A promise left open here is not kept.</p>' : ''}<p class="fine">You can stay in this spring as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay in this season' }]);
    if (r !== 'go') return false;
    await ui.fade(true, 700); B.lapseAll();
    await G.startRamadan({}); return true;
  };

  G.leadFns.ramadan = function () {
    const f = F(), p = phase(), r = rec(), cur = W.map.id, out = [], ap = W.maps.bw_apartment, st = W.maps.bw_street;
    const DOOR = { bw_apartment: 'from_home', bellwether: 'from_masjid' };
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'bw_street') { const q = st.spots[DOOR[map]]; return { map: cur, x: q.x, y: q.y - 8, h: 48 }; } const q = W.maps[cur].spots.door; return q ? { map: cur, x: q.x, y: q.y + 12, h: 16 } : null; };
    const prop = id => { const e = ap.spots['@' + id]; return at('bw_apartment', e.x + e.w / 2, e.y + e.h, e.h + 14); };
    const who = id => { const a = W.actor(id); return a && W.maps[a.map] ? at(a.map, a.x, a.y, 40) : null; };
    if (p === 'eve') { out.push({ main: true, text: 'Set the alarm for before Fajr, and sleep.', at: prop('bed') }); if (!f.rmDates) out.push({ text: 'Someone has left a bag inside the door.', at: prop('ndates') }); }
    else if (p === 'predawn') { out.push(!r ? { main: true, text: 'The table: a glass, a loaf, a few dates.', at: prop('rtable') } : { main: true, text: 'There is still time before Fajr.', small: 'True dawn is at ' + G.fmtTime(DAWN) + '.', at: null, when: { min: DAWN, label: 'true dawn' } }); if (r && due()) out.push({ text: S().worship.wudu.valid ? 'Pray Fajr on the rug.' : 'Wudu at the sink, then the rug.', at: S().worship.wudu.valid ? at('bw_apartment', ap.spots.rug.x, ap.spots.rug.y) : prop('kitchen') }); }
    else if (p === 'day') {
      if (now() >= SUNSET) out.push({ main: true, text: 'Sunset. The dates and water are on the table at home.', at: prop('rtable') });
      else { out.push({ main: true, text: 'A fasting day. Return to the table at sunset, ' + G.fmtTime(SUNSET) + '.', small: 'Press R to rest until sunset; the bed does the same.', at: null, when: { min: SUNSET, label: 'sunset, and the table at home' } }); if (!f.rmDad) out.push({ text: 'Dad has the family album. Call him from the desk after nine.', at: prop('desk') }); if (!f.rmEllis && who('ellis')) out.push({ text: 'Ellis is in his yard.', at: who('ellis') }); if (due()) out.push({ text: 'Pray Fajr on the rug.', at: at('bw_apartment', ap.spots.rug.x, ap.spots.rug.y) }); }
    }
    else if (p === 'evening') { out.push({ main: true, text: 'The bed lets the rest of the month pass, to the morning of Eid.', at: prop('bed') }); if (due()) out.push({ text: 'Pray Maghrib on the rug.', at: at('bw_apartment', ap.spots.rug.x, ap.spots.rug.y) }); if (!f.rmStudy) out.push({ text: 'After Isha, at five to ten, the masjid keeps an open study table.', small: now() < STUDY ? 'Press R to rest until then; the bed does the same.' : '', at: who('kareem') || at('bellwether', 0, 0), when: { min: STUDY, label: 'the evening study at the masjid' } }); }
    else if (p === 'eid') { out.push(f.rmGreeted ? { main: true, text: 'Walk with Idris to the breakfast in the lot.', at: who('idris') } : { main: true, text: BT.eid.choices[1] + '.', at: who('idris') }); if (!f.rmPlate && !f.rmGreeted) out.push({ text: 'A plate could go down with him.', at: prop('kitchen') }); }
    else out.push({ main: true, text: 'Phone → Life → The life ahead, when Daniel is ready for the year to turn.', at: null });
    return out;
  };

  /* the apartment, the masjid table and two things in Ellis's yard answer differently in this chapter */
  G.ramadanInit = function () {
    const ap = W.maps.bw_apartment, st = W.maps.bw_street, mm = W.maps.bellwether, on = () => G.state && G.state.chapter === 'ramadan';
    const wrap = (m, id, label, fn, reach) => { const e = m.spots['@' + id], ol = e.label, oa = e.act; e.label = () => on() ? (typeof label === 'function' ? label() : label) : (typeof ol === 'function' ? ol() : ol); e.act = () => on() ? fn() : (oa ? oa() : null); if (reach) e.reach = reach; };
    wrap(ap, 'bed', 'Bed', bed); wrap(ap, 'desk', 'Desk', desk, 18); wrap(ap, 'shelf', 'Bookshelf', () => think('The translation, the notebook, and Kareem’s two cards.'));
    wrap(ap, 'kitchen', () => phase() === 'eid' && !F().rmPlate && !F().rmLed ? 'Kettle and plates' : knows() && !S().worship.wudu.valid ? 'Make wudu at the sink' : 'Kettle', () => phase() === 'eid' ? kitchenEid() : sink());
    wrap(ap, 'hall', 'Hall table', () => think('Keys. A bus timetable with the early run circled.'));
    for (const id of ['box1', 'box2', 'box3']) wrap(ap, id, 'Moving boxes', () => think('Winter clothes. They can wait.'));
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    set(ap, 'rtable', () => phase() === 'predawn' && !rec() ? 'Sit down to the predawn meal' : phase() === 'day' && now() >= SUNSET && rec() && !rec().broken ? 'Sit down at sunset' : 'Kitchen table', table, 20);
    set(ap, 'ndates', 'A paper bag by the door', datesAct, 18);
    ap.zone(7, 5, 3, 2, { label: () => 'Pray ' + (due() ? due()[0] : ''), can: () => on() && !!due(), act: prayHere });
    wrap(st, 'tray', 'Parts tray', () => think('A tray of collars under a cloth.')); wrap(st, 'mower', 'Red mower', () => think('Quiet this month. Ellis mows on Saturdays.'));
    set(st, 'eid_t', 'The breakfast table', () => think(phase() === 'done' ? 'Dates, flatbread, a pot of tea going round again.' : 'A long table with a cloth, in a car park. It looks right.'), 20);
    wrap(mm, 'table', () => phase() === 'evening' ? 'The question box' : 'Kareem’s low table', async () => { const k = W.actor('kareem'); if (k && W.here(k)) await kareemTalk(k); else await think('Kareem’s low table. A shoebox with a slot cut in the lid.'); });
    wrap(mm, 'taps', 'Washing station', async () => { const s = S(); if (!knows()) return think('The station the brothers built.'); if (s.worship.wudu.valid) return think('I have wudu.'); await pl.walkSpot('tap'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true); });
  };
})();

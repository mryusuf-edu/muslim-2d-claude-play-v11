'use strict';
/* Madinah, age 27: an apartment by a date grove, a landlord who gives a student time to pay, two walks to the
   neighbourhood masjid, and the family table. The events follow v1.1.3's Madinah scenes; dialogue is original.
   Carried wording: the journal lines, and the source lines for the two lesson records met here. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, cast = G.cast;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const tagLived = '<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p>';

  Object.assign(G.PEOPLE, {
    maryam: { name: 'Maryam', full: 'Maryam, Daniel’s wife', look: 'maryam', where: 'Home' },
    sami: { name: 'Sami', full: 'Sami, their son', look: 'sami', where: 'Home' },
    salih: { name: 'Abu Salih', full: 'Abu Salih, landlord and neighbour', look: 'salih', where: 'The Palm Grove quarter, Madinah' },
    bakr: { name: 'Bakr', full: 'Bakr, date seller', look: 'bakr', where: 'The shaded lane, Madinah' },
    zayd: { name: 'Zayd', full: 'Zayd, who opens the water for the palms', look: 'zayd', where: 'The date grove' }
  });
  G.LESSONS.trade = { theme: 'Leniency in everyday trade', ref: 'al-Bukhari 3/34/290 · Muslim 4000 (1563)', recall: false,
    src: 'Sahih al-Bukhari, vol. 3, book 34, no. 290, the report of Jabir ibn Abdullah; Sahih Muslim, Book of Musaqa, ch. 6, vol. 4, p. 283, no. 4000 (1563), the report of Abu Qatadah', scope: 'Dealing leniently in buying, selling and seeking repayment; giving a debtor in hardship more time. In this game Daniel can meet it from both sides: as the one who owes, and later as the one who is owed.' };

  /* the marriage and Sami's birth are not played in any build: they are always given */
  function family() {
    const s = S(); if (s.flags.familyGiven) return; s.flags.familyGiven = true;
    const at = { ch: 'egypt', age: 26, given: true };
    L.given({ ch: 'egypt', age: 26, text: 'Married Maryam in Egypt.', kind: 'lived' }); L.given({ ch: 'egypt', age: 26, text: 'Their son Sami was born.', kind: 'lived' });
    s.people.maryam = { met: true, origin: 'given', at, where: 'Home', trust: 85, learned: [{ text: 'Daniel’s wife. They married in Egypt.', at, origin: 'given' }], remembers: [] };
    s.people.sami = { met: true, origin: 'given', at, where: 'Home', trust: 85, learned: [{ text: 'Their son, nearly two.', at, origin: 'given' }], remembers: [] };
  }
  G.givenFamily = family;

  const RENT = 45, NOWPAY = 15;
  function placeSalih() {
    const a = W.actor('salih'), f = F(), st = W.maps.mad_street; if (!a) return;
    const put = n => { a.map = 'mad_street'; a.x = st.spots[n].x; a.y = st.spots[n].y; a.dir = st.spots[n].dir; a.sit = null; a.pose = null; };
    const waitAt = { A2: 'salih_palm', B2: 'salih_door', C2: 'passage' }[f.mdWalk];   // he had led Daniel this far and is waiting there
    if (waitAt) { if (a.map !== 'mad_street' || G.dist(a.x, a.y, st.spots[waitAt].x, st.spots[waitAt].y) > 24) put(waitAt); return; }
    if (f.mdWalk) return;
    if (!f.mdArrived) put('salih_home');
    else if (!f.groveShown) put('salih_home');
    else if (f.metAtDoor || (f.stipend && S().promises.salih_rent && S().promises.salih_rent.status !== 'kept')) put('salih_stall');
    else if (!f.laneRoute && day() >= 2 && now() >= 420 && now() < 1200) put('salih_lane');   // from seven: he is there when Daniel wakes
    else a.map = 'limbo';
  }
  N.def('salih', { look: 'salih', map: 'mad_street', spot: 'salih_home', unknown: 'The landlord', speed: 36, act: a => salihTalk(a),
    async routine(a, c) {
      const near = d => W.map && W.map.id === a.map && G.dist(pl.x, pl.y, a.x, a.y) < d;
      const lead = async spots => { for (const sp of spots) { await c.walk(sp); a.faceTo(pl); while (!near(70)) { await c.wait(300); a.faceTo(pl); } } };
      for (; ;) {
        const f = F();
        if (f.mdWalk === 'A') { await lead(['grove_in', 'salih_palm']); f.mdWalk = 'A2'; }
        else if (f.mdWalk === 'B') { await lead(['grove_out', 'salih_door']); f.mdWalk = 'B2'; }
        else if (f.mdWalk === 'C') { await lead(['awning', 'passage']); f.mdWalk = 'C2'; }
        else { if (!G.busy) placeSalih(); await c.wait(700); }
      }
    } });

  G.startMadinah = async function (o) {
    const s = S(); o = o || {};
    G.setChapter('madinah'); family();
    const first = !s.flags.mdStarted;
    if (first) { s.flags.mdStarted = true; s.clock.day = 1; s.clock.min = 15 * 60 + 2; }
    G.clockHold = false; G.cong = null;
    N.clear(); N.spawn('salih'); placeSalih(); N.start('salih');
    cast('maryam', 'maryam', 'mad_home', 'maryam', { act: maryamTalk }); cast('sami', 'sami', 'mad_home', 'sami', { act: samiTalk, speed: 24 });
    cast('bakr', 'bakr', 'mad_street', 'bakr', { unknown: 'The date seller', act: bakrTalk }); cast('zayd', 'zayd', 'mad_street', 'zayd', { unknown: 'A boy at the water channel', act: zaydTalk });
    dressHome();
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'madinah' && s.pos && s.pos.x) await W.go(s.map === 'mad_masjid' ? 'mad_street' : s.map, s.map === 'mad_masjid' ? 'from_masjid' : s.pos, { nofade: true });
    else await W.go('mad_street', 'arrive', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.mdCard) {
      s.flags.mdCard = true;
      await G.chapterCard('madinah', 'Two years after Palm Lane. The family has moved to an apartment beside a date grove while Daniel studies.', `<div class="cols"><div class="box"><h3><span class="tag given">given</span> Not played in this game</h3><ul><li>In Egypt Daniel married Maryam.</li><li>Their son Sami is nearly two.</li>${s.flags.given_egypt ? '<li>A year of Arabic on Palm Lane, and Kareem’s lessons</li><li>25 Credits carried from Egypt</li>' : ''}</ul></div><div class="box"><h3><span class="tag earned">earned</span> From here</h3><ul><li>The way to the masjid, a neighbour, the rent, the family table: all played.</li></ul></div></div>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
    }
    if (!s.flags.mdArrived) await arrival();
  };
  function dressHome() { const h = W.maps.mad_home; h.setSprite(h.spots['@meal'], G.prop('floorcloth', { dates: L.hasItem('dates') })); }

  /* ---------- the rent: a student who cannot pay it all, and a landlord who gives him time ---------- */
  async function arrival() {
    const s = S(), f = s.flags, a = N.take('salih');
    a.faceTo(pl); pl.faceTo(a);
    await say(a, 'The American student. Your family is settled upstairs?');
    await say(a, 'Rent here is three months ahead. Forty-five Credits.');
    L.meet('salih', 'outside the apartment in Madinah');
    if (s.money.credits >= RENT) {
      const r = await choose([{ id: 'all', t: 'Here it is, all of it.' }, { id: 'ask', t: 'Could part of it wait for my stipend?' }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
      if (r.id === 'all') { await G.fxFly('coins', pl, a, 520); L.pay(-RENT, { from: 'Daniel', to: 'Abu Salih', reason: 'Rent, three months ahead', kind: 'rent' }); f.rent = 'full'; await say(a, 'Then we are square until the spring.'); }
    }
    if (!f.rent) {
      const can = Math.min(NOWPAY, Math.max(0, s.money.credits)), rest = RENT - can;
      await think('Forty-five. I have ' + s.money.credits + '.', 1800);
      const r = await choose([{ id: 'part', t: 'I can give you ' + can + ' now, and the rest on the first.' }, { id: 'honest', t: 'I don’t have it all. My stipend comes on the first.' }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
      await say(a, 'The first is in two days. Students always pay on the first.');
      await say(a, 'Give me what you can now. Bring the rest when it comes. Your family stays where it is.');
      if (can > 0) { await G.fxFly('coins', pl, a, 520); L.pay(-can, { from: 'Daniel', to: 'Abu Salih', reason: 'Rent, first part', kind: 'rent' }); }
      f.rent = 'owing'; f.rentOwed = rest;
      L.promise('salih_rent', { to: 'salih', what: 'pay the remaining ' + rest + ' Credits of rent on the first of the month', day: 3 });
      L.lesson('trade', 'encounter', 'in Madinah, when Abu Salih gave him until the first to pay the rent');
      L.learn('salih', 'He gave a student until the first of the month to pay, and asked nothing for it.');
      L.event('memory', 'Abu Salih gave me until the first to pay ' + rest + ' Credits of rent.', { person: 'salih' });
      if (r.id === 'honest') L.remembers('salih', 'honest', 'Daniel told him plainly that he did not have the rent.');
    }
    f.mdArrived = true;
    await say(a, 'The adhan for Asr is near. I pass the split palm on my way to the masjid. Come and see where I turn.');
    L.learn('salih', 'He walks to the masjid through the date grove.');
    f.mdWalk = 'A'; N.release('salih');
    ui.caption('Abu Salih sets off toward the grove.<small>Follow him. He waits if you fall behind.</small>', 6500);
  }
  G.trig('md_palm', () => F().mdWalk === 'A2' && W.map.id === 'mad_street' && G.near(W.actor('salih'), 56), async () => {
    const a = N.take('salih'), f = F(); a.faceTo(pl);
    await say(a, 'Here. One palm with two trunks. I turn right.');
    await say(a, 'Left only goes to the old well.');
    f.groveShown = true; f.groveRoute = true;
    ui.caption('From the palm, Daniel can pick out the entrance beyond the grove.', 4600);
    L.event('memory', 'The way by the palms: right at the split palm.', { person: 'salih' });
    f.mdWalk = 'B'; N.release('salih');
  }, { ch: 'madinah' });
  G.trig('md_door', () => F().mdWalk === 'B2' && W.map.id === 'mad_street' && G.near(W.actor('salih'), 56), async () => {
    const a = N.take('salih'), f = F();
    a.dir = 'up'; a.hop = 1; await G.wait(500);
    await say(a, '', { ar: 'بَابٌ', tr: 'bāb', gloss: 'He touches the door and names it.' });
    const r = await choose([{ id: 'ar', ar: 'هَذَا بَابٌ', tr: 'hādhā bāb' }, { id: 'en', t: 'A door. I know that one.' }]);
    L.word('bab', r.id === 'ar' ? 'independent' : 'encounter', 'at the masjid door in Madinah, with Abu Salih', 'world');
    if (r.id === 'ar') { L.word('hadha', 'independent', 'at the masjid door in Madinah', 'world'); G.emote(a, 'warm', 1200); }
    a.faceTo(pl);
    await say(a, r.id === 'ar' ? 'A whole sentence. Is that the notebook they all carry?' : 'That notebook under your arm. Every student has one.');
    await say(a, 'Come. There is room beside me.');
    L.lesson('kindness', 'encounter', 'at the masjid door in Madinah, where Abu Salih made room beside him');
    L.event('memory', 'A familiar greeting at the masjid door. Lesson reference: Sahih Muslim 6690 (2626).', { person: 'salih' });
    await prayIn('Asr', 4, a);
    await say(a, 'Tomorrow I come through the market. There is a second way; I will show you that too.');
    L.remembers('salih', 'first', 'He showed Daniel the way by the split palm and made room beside him in the row.');
    f.mdStep = 1; f.mdWalk = null; leave(a);   // the walk is over only here: closed during the prayer, the door scene is played again
  }, { ch: 'madinah' });

  /* inside: wudu if it is needed, then the row. Shown with the same short routines as in Palm Lane. */
  async function prayIn(name, units, sal) {
    const s = S(), mm = W.maps.mad_masjid;
    await W.go('mad_masjid', 'door');
    sal.map = 'mad_masjid'; sal.place(mm.spots.tap_wait);
    const imam = cast('hamid', 'hamid', 'mad_masjid', 'imam'), a1 = cast('anas', 'anas', 'mad_masjid', 'row0'), a2 = cast('mahdi', 'mahdi', 'mad_masjid', 'row1');
    for (const x of [imam, a1, a2]) x.dir = 'up';
    if (!s.worship.wudu.valid) { await say(sal, 'The taps are there. I will wait.'); await pl.walkSpot('tap'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true); }
    await Promise.all([sal.walkSpot('row3'), pl.walkSpot('row2')]); sal.dir = 'up'; pl.dir = 'up';
    await G.wait(500);
    await G.routine.prayer([imam, a1, a2, sal, pl], name, units);
    L.prayed(name, 'row');
    await G.wait(400);
    for (const x of [imam, a1, a2]) x.map = 'limbo';
    sal.faceTo(pl); pl.faceTo(sal);
  }
  function leave(a) { a.map = 'limbo'; N.release('salih'); }

  /* ---------- another day: the second way, by the last awning ---------- */
  G.trig('md_lane', () => F().mdStep === 1 && !F().laneRoute && !F().mdWalk && W.map.id === 'mad_street' && G.near(W.actor('salih'), 52) && pl.y > 19 * T, async () => {
    const a = N.take('salih'), f = F(); a.faceTo(pl);
    await say(a, 'Daniel. This way is shaded at noon.');
    await say(a, 'Count the awnings. At the last one, the striped one, you turn.');
    f.mdWalk = 'C'; N.release('salih');
    ui.caption('Abu Salih walks on down the lane.<small>Follow him to the last awning.</small>', 6000);
  }, { ch: 'madinah' });
  G.trig('md_lane2', () => F().mdWalk === 'C2' && W.map.id === 'mad_street' && G.near(W.actor('salih'), 56), async () => {
    const a = N.take('salih'), f = F(); f.mdWalk = null; a.faceTo(pl);
    await say(a, 'And there is the door. Two ways, one door.');
    f.laneRoute = true;
    ui.caption('From the awning Daniel spots the turn without the neighbour pointing.', 4600);
    L.event('memory', 'The other walk: at the last shop awning, the lane meets the way to the masjid.', { person: 'salih' });
    await say(a, 'Go home to your family. At the next prayer, come by whichever way your feet remember. I will not be beside you.');
    leave(a);
  }, { ch: 'madinah' });
  // where he has walked: used only to know which way he came, and whether he took the turn to the well
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'madinah' || !W.map) return;
    const f = s.flags, tx = pl.x / T, ty = pl.y / T;
    if (W.map.id === 'mad_home' && f.laneRoute && !f.metAtDoor) { f.soloArmed = true; f.soloWell = false; f.lastVia = null; }
    if (W.map.id !== 'mad_street') return;
    if (tx > 28 && tx < 41 && ty > 10 && ty < 12.2) f.lastVia = 'grove';
    else if (tx > 41 && tx < 44 && ty > 15 && ty < 20) f.lastVia = 'lane';
    if (tx > 29 && tx < 35 && ty > 5.8 && ty < 8.2 && f.soloArmed) f.soloWell = true;
    if (s.clock.day >= 3 && !f.stipend && !G.busy && !ui.modal()) { f.stipend = true; L.pay(30, { from: 'The university', to: 'Daniel', reason: 'Student stipend for the month', kind: 'stipend' }); ui.caption('The first of the month. The stipend has come.', 5000); }
    const p = s.promises.salih_rent; if (p && p.status === 'open' && s.clock.day > p.day) { p.status = 'broken'; p.brokenAt = L.stamp(); f.salihLapsed = true; L.event('promise', 'The first of the month passed with the rent still owing.', { person: 'salih' }); L.mark('life'); }
  });
  G.trig('md_meet', () => F().soloArmed && !F().metAtDoor && F().lastVia && W.map.id === 'mad_street' && pl.x > 44.5 * T && pl.y < 14 * T, async () => {
    const f = F(), s = S(), st = W.maps.mad_street, via = f.lastVia, a = N.take('salih');
    await pl.walkSpot('wait_d'); pl.dir = 'left';
    ui.caption('Daniel arrives first today.', 3600); await G.wait(1500);
    const from = via === 'lane' ? st.spots.grove_out : st.spots.passage;
    a.map = 'mad_street'; a.x = from.x; a.y = from.y; a.hidden = false;
    ui.caption('The neighbour comes into view and lifts his hand.', 4200);
    await a.walkSpot('salih_door'); a.faceTo(pl); pl.faceTo(a); G.emote(a, 'warm', 1300);
    const r = await choose([{ id: 'salam', t: 'Assalamu alaikum, Abu Salih.' }, { id: 'first', t: 'I got here before you.' }]);
    await say(a, r.id === 'salam' ? 'Wa alaikum assalam, Daniel.' : 'So you did. Wa alaikum assalam, all the same.');
    await say(a, f.soloWell ? 'You went to look at the old well. Everyone does, once.' : via === 'lane' ? 'By the awning? Then you have both ways.' : 'By the split palm. Try the awning tomorrow.');
    f.metAtDoor = via;
    L.remembers('salih', 'routes', via === 'lane' ? 'Daniel found the way by the last awning on his own.' : 'Daniel came by the split palm on his own.');
    L.event('memory', 'In Madinah, the split palm and the last market awning lead me to the same door.', { person: 'salih' });
    L.trust('salih', 5, 'Daniel found his own way to the door');
    ui.caption('They go in together.', 3000);
    await prayIn(now() < 930 ? 'Dhuhr' : now() < 1090 ? 'Asr' : now() < 1175 ? 'Maghrib' : 'Isha', now() >= 1090 && now() < 1175 ? 3 : 4, a);
    await say(a, 'Now it is your masjid too. Go and eat with your family.');
    leave(a);
  }, { ch: 'madinah' });

  async function salihTalk(a) {
    a = N.take('salih'); a.faceTo(pl);
    const f = F(), s = S(), p = s.promises.salih_rent;
    try {
      if (f.mdWalk) { await say(a, 'This way.'); return; }
      if (f.salihLapsed && !f.salihTold) {
        f.salihTold = true;
        await say(a, 'The first has come and gone, Daniel.');
        const r = await choose([{ id: 'own', t: 'I said the first and I let it pass. Here is what I owe.' }, { id: 'excuse', t: 'The week got away from me.' }]);
        L.trait('truthfulness', -4, 'Let the day he had promised the rent pass', 'The rent in Madinah'); L.trust('salih', -7, 'The rent did not come on the day Daniel named');
        if (r.id === 'own' && s.money.credits >= f.rentOwed) { await pay(a); L.promiseSet('salih_rent', 'repaired'); L.trust('salih', 3, 'Daniel owned it and paid'); }
        else await say(a, 'Bring it when you can. But say a day you can keep.');
        return;
      }
      if (p && (p.status === 'open' || (p.status === 'broken' && !f.rentPaid))) {
        if (s.money.credits < f.rentOwed) { await say(a, 'The first, as we said. No one will knock before then.'); return; }
        const r = await choose([{ id: 'pay', t: 'Abu Salih, here is the rest: ' + f.rentOwed + ' Credits.' }, { id: 'later', t: 'Only greeting you.' }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
        if (r.id !== 'pay') { await say(a, 'And peace on you.'); return; }
        await pay(a);
        if (p.status === 'open') { L.promiseSet('salih_rent', 'kept'); L.trait('truthfulness', 3, 'Paid the rest of the rent on the day he had named', 'The rent in Madinah'); L.trust('salih', 6, 'The rent came on the first, as Daniel said'); await say(a, 'On the day you said.'); }
        else L.promiseSet('salih_rent', 'repaired');
        return;
      }
      if (!f.laneRoute) { await say(a, f.mdStep ? 'Tomorrow, by the market.' : 'Come, the prayer will not wait.'); return; }
      await say(a, f.metAtDoor ? 'The dates are from the row behind the split palm. Take some home.' : 'Whichever way your feet remember.');
    } finally { if (W.actor('salih')) N.release('salih'); }
  }
  async function pay(a) {
    const f = F();
    await G.fxFly('coins', pl, a, 520);
    L.pay(-f.rentOwed, { from: 'Daniel', to: 'Abu Salih', reason: 'Rent, the rest', kind: 'rent' }); f.rentPaid = true;
    L.remembers('salih', 'rent', 'Daniel brought the rest of the rent himself.');
  }
  async function bakrTalk(a) {
    const s = S(), first = L.meet('bakr', 'at his stall in the shaded lane'); a.faceTo(pl);
    if (L.hasItem('dates')) { await say(a, 'Come back when the bag is empty.'); return; }
    await say(a, first ? 'Bakr. These came off Abu Salih’s trees on Tuesday.' : 'Dates for the house?');
    const r = await choose([{ id: 'buy', t: 'A bag for the table · 2 Credits', act: true }, { id: 'no', t: 'Another day', act: true }], { label: 'Wallet: ' + s.money.credits + ' Credits' });
    if (r.id !== 'buy') return;
    if (s.money.credits < 2) { await say(a, 'Two Credits. Or take three dates and owe me nothing.'); return; }
    await G.fxFly('coins', pl, a, 500); L.pay(-2, { from: 'Daniel', to: 'Bakr', reason: 'A bag of dates for the table', kind: 'purchase' });
    await G.fxFly('datebag', a, pl, 540); L.item('dates'); dressHome();
    L.learn('bakr', 'He sells the dates from Abu Salih’s grove.');
  }
  async function zaydTalk(a) {
    const first = L.meet('zayd', 'at the water channel in the grove'); a.faceTo(pl);
    await say(a, first ? 'I open the water for each row. A row drinks for as long as it takes to say your lesson.' : 'Don’t step in the channel.');
    if (first) L.learn('zayd', 'He opens the irrigation channel row by row after school.');
  }

  /* ---------- home ---------- */
  G.trig('md_sami', () => W.map.id === 'mad_home' && F().mdArrived && F().samiDay !== day() && !pl.carry, async () => {
    const f = F(), sami = W.actor('sami'); f.samiDay = day();
    if (!sami || !W.here(sami)) return;
    G.emote(sami, '!', 700); await sami.walkTo(pl.x + 12, pl.y - 2); sami.faceTo(pl); sami.hop = 1;
    await say(sami, 'Baba!');
    if (!f.samiFirst) { f.samiFirst = true; L.remembers('sami', 'door', 'He runs to the door when Daniel comes home.'); }
    sami.walkSpot('sami');
  }, { ch: 'madinah' });
  async function samiTalk(a) { a.faceTo(pl); a.hop = 1; await say(a, F().preferredRoute === 'grove' ? 'Palm! Me too!' : 'Baba. Up.'); }
  async function maryamTalk(a) {
    const f = F(); a.faceTo(pl);
    if (!f.mdStep) { await say(a, 'The landlord is waiting downstairs. Go; we are unpacking.'); return; }
    if (!f.laneRoute) { await say(a, 'He walked you to the masjid himself? Then we have a neighbour.'); if (!f.maryamHeard) { f.maryamHeard = true; L.remembers('maryam', 'neighbour', 'Daniel came home with the way to the masjid and a neighbour’s name.'); } return; }
    if (!f.metAtDoor) { await say(a, 'Go when you hear the adhan. We will eat when you are back.'); return; }
    if (!f.tableDone) { await say(a, 'The bread is warm. Sit down, tell us.'); return; }
    await say(a, f.preferredRoute === 'lane' ? 'The striped awning. I want to try that walk with you.' : 'Sami has asked about the palm with two trunks all evening.');
  }
  async function meal() {
    const f = F(), mom = W.actor('maryam'), sami = W.actor('sami');
    if (!f.metAtDoor) { await think('The cloth is laid for later.'); return; }
    if (f.tableDone) { await think('Crumbs, and three cups.'); return; }
    await Promise.all([pl.walkSpot('meal_d'), mom.walkSpot('maryam_meal'), sami.walkSpot('sami_meal')]); pl.sit = 'down'; mom.sit = 'down'; sami.sit = 'up';
    ui.caption('At home the family starts to pass the bread. Daniel tells them how he found his way back.', 5200); await G.wait(2200);
    if (L.hasItem('dates')) { await say(mom, 'Dates, too. From the grove?'); L.item('dates', -1); }
    const r = await choose([{ id: 'grove', t: 'There is a palm with two trunks. You turn right at it.' }, { id: 'lane', t: 'Count the awnings. At the striped one, you turn.' }]);
    f.preferredRoute = r.id;
    if (r.id === 'grove') { sami.hop = 1; await say(sami, 'Palm! Me too!'); ui.caption('Sami wants to look for the split palm next time.', 4200); }
    else { await say(mom, 'The striped awning. I know it. We can try that walk together.'); }
    L.event('memory', r.id === 'grove' ? 'At the table I told them about the split palm. Sami wants to find it.' : 'At the table I described the shaded lane. Maryam knows the striped awning.', { person: 'maryam' });
    L.remembers('maryam', 'table', 'Daniel told the family how he found his own way to the masjid.');
    await G.pass(40, 'One more place at the table.');
    f.tableDone = true; pl.sit = null; mom.sit = null; sami.sit = null; dressHome();
    L.mark('life'); ui.caption('When Daniel is ready, the family can carry its routines on to Morocco.<small>Phone → Life → The life ahead.</small>', 7000);
  }
  async function bed() {
    const m = now(), s = S();
    if (m >= 1170 || m < 300) {
      const r = await choose([{ id: 'sleep', t: 'Sleep until seven', act: true }, { id: 'no', t: 'Not yet', act: true }]); if (r.id === 'no') return;
      await ui.fade(true, 700); if (m >= 1170) { s.clock.day++; G.bus.emit('newday'); } s.clock.min = 420;
      if (s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
      pl.place(W.map.spots.bedside); placeSalih(); await G.wait(600); G.save(); await ui.fade(false, 800);
    } else { const r = await choose([{ id: 'rest', t: 'Rest for an hour', act: true }, { id: 'eve', t: 'Rest until evening', act: true }, { id: 'no', t: 'Not now', act: true }]); if (r.id === 'rest') await G.pass(60, 'An hour goes by.'); else if (r.id === 'eve') await G.pass(Math.max(10, 1172 - m), 'The light goes gold, then blue.'); }
  }
  async function basin() {
    const s = S();
    if (s.worship.wudu.valid) { await think('I have wudu from earlier.'); return; }
    await pl.walkSpot('basin'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true);
  }
  G.nextFns.madinah = function () { return F().tableDone ? { title: 'Morocco · the imagined years begin', text: 'The family carries its routines and belongings to Morocco. From about thirty, Daniel’s years are imagined.', button: 'Travel on when ready' } : null; };
  G.travelFns.madinah = async function () {
    const s = S(), open = Object.values(s.promises).filter(p => p.status === 'open');
    const r = await ui.card(`<p style="margin:0"><span class="tag imagined">imagined later years</span></p><h2>Leave Madinah for Morocco?</h2><p>${open.length ? 'Before you go: <b>a promise to ' + G.PEOPLE[open[0].to].name + ' is still open</b>. A promise left open here is not kept. ' : ''}The neighbour now expects to meet Daniel on the walk. The record, the wallet and the people travel with the family.</p>`, [{ id: 'go', label: 'Travel on' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    for (const p of open) { p.status = 'broken'; p.brokenAt = L.stamp(); L.event('promise', 'Daniel left Madinah with his promise to ' + G.PEOPLE[p.to].name + ' unkept.', { person: p.to }); }
    if (open.length) L.trait('truthfulness', -4, 'Left Madinah with a promise unkept', 'Leaving Madinah');
    await ui.fade(true, 700); await G.startMorocco();
  };
  G.bus.on('newday', () => { if (G.state && G.state.chapter === 'madinah') placeSalih(); });
  G.skipFns.madinah = async function (t) { await G.defaultSkip(t); placeSalih(); };

  G.leadFns.madinah = function () {
    const f = F(), s = S(), cur = W.map.id, out = [], st = W.maps.mad_street;
    const DOOR = { mad_home: 'from_home', mad_masjid: 'from_masjid' };
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'mad_street') { const q = st.spots[DOOR[map]]; return { map: cur, x: q.x, y: q.y - 8, h: 48 }; } const q = W.maps[cur].spots.door; return { map: cur, x: q.x, y: q.y + 12, h: 16 }; };
    const sp = (n, h) => at('mad_street', st.spots[n].x, st.spots[n].y, h);
    const who = id => { const a = W.actor(id); return a && W.maps[a.map] ? at(a.map, a.x, a.y, 40) : null; };
    const home = id => { const e = W.maps.mad_home.spots['@' + id]; return at('mad_home', e.x + e.w / 2, e.y + e.h, e.h + 14); };
    const p = s.promises.salih_rent, atStall = () => { const a = W.actor('salih'), q = st.spots.salih_stall; return !!a && a.map === 'mad_street' && G.dist(a.x, a.y, q.x, q.y) < 14; };
    if (!f.mdStep) out.push({ main: true, text: 'Follow Abu Salih through the grove to the masjid.', at: who('salih') });
    else if (!f.laneRoute) out.push(day() < 2 ? { main: true, text: 'Go home. Tomorrow Abu Salih comes through the market.', small: 'Press R to rest until morning, or use the bed in the apartment.', at: home('bed'), when: { day: 2, min: 420, label: 'Abu Salih comes through the market' } } : f.mdWalk ? { main: true, text: 'Follow Abu Salih to the last awning.', at: who('salih') || sp('salih_lane') } : who('salih') ? { main: true, text: atStall() ? 'Abu Salih is at his stall in the market.' : 'Abu Salih is in the shaded lane, south of the grove.', at: who('salih') } : { main: true, text: 'Abu Salih has gone home for the night. He is in the shaded lane again from seven.', small: 'Press R to rest until then, or use the bed in the apartment.', at: home('bed'), when: { min: 420, until: 1200, label: 'Abu Salih is in the lane' } });
    else if (!f.metAtDoor) out.push(f.soloArmed ? { main: true, text: 'Walk to the masjid on your own, by the palm or by the awning.', at: sp('masjid_front', 44) } : { main: true, text: 'Go home first. Then walk to the masjid on your own.', at: at('mad_home', 0, 0) });
    else if (!f.tableDone) out.push({ main: true, text: 'Go home and sit down to eat with Maryam and Sami.', at: home('meal') });
    else out.push({ main: true, text: 'Phone → Life → The life ahead, when the family is ready for Morocco.', at: null });
    if (p && p.status === 'open') out.push(f.stipend ? { text: 'The stipend has come. Abu Salih is owed ' + f.rentOwed + ' Credits today.', at: who('salih') || sp('salih_stall') } : { text: 'The rest of the rent is due on the first: Day 3.', at: null, when: { day: 3, min: 420, label: 'the first of the month' } });
    if (f.mdStep && !L.hasItem('dates') && !f.tableDone) out.push({ text: 'Bakr sells dates in the lane.', at: who('bakr') });
    return out;
  };

  G.madinahInit = function () {
    const st = W.maps.mad_street, h = W.maps.mad_home, mm = W.maps.mad_masjid;
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    set(h, 'meal', () => F().metAtDoor && !F().tableDone ? 'Sit down to eat' : 'The meal cloth', meal, 20); set(h, 'bed', 'Bed', bed); set(h, 'basin', 'Make wudu', basin, 18);
    set(h, 'cases', 'Suitcases', () => think(F().tableDone ? 'Two cases and Sami’s small one. They pack quickly now.' : 'Half unpacked.'));
    set(h, 'shelf', 'Shelf', () => think('Arabic grammars, the old notebook, and Dad’s flat stone if it came this far.'));
    set(st, 'splitpalm', 'The split palm', () => think(F().groveRoute ? 'Two trunks from one root. Right here.' : 'One palm, two trunks.'), 26);
    set(st, 'well', 'The old well', () => think('Dry, and capped with a board. The path ends here.'), 22);
    set(st, 'datestall', 'Date stall', () => { const a = W.actor('bakr'); return a && W.here(a) ? bakrTalk(a) : think('Crates of dates, sorted by colour.'); });
    set(st, 'bench', 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(30, 'Swifts over the forecourt.'); });
    set(mm, 'taps', 'Make wudu', async () => { const s = S(); if (s.worship.wudu.valid) return think('I have wudu.'); await pl.walkSpot('tap'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true); }, 20);
    set(mm, 'mushaf', 'Bookshelf', () => think('Copies of the Qur’an in two sizes. The small ones are worn soft.'));
    const w = st.warps.find(x => x.id === 'masjid'); w.when = () => !!F().mdStep; w.blocked = () => think('Abu Salih is showing me the way. I’ll go in with him.');
  };
})();

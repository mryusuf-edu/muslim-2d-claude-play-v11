'use strict';
/* Morocco. The first spring at 29 (the last of the lived years): the family home, the school's circle room, and Sami on
   his father's shoulders at the park wall. Then, at 31 (imagined years): Daniel's own small business. He takes an order,
   buys materials, does the work, delivers, invoices, gives the school the time it asks for, and collects on market day.
   The events follow v1.1.3's Morocco scenes; dialogue is original. Carried wording: the journal lines and the source line
   of the trade lesson record. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, cast = G.cast;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const order = () => S().business.orders[0];
  const met = id => S().people[id] && S().people[id].met;
  const act = () => G.act('morocco');
  const wallet = () => ({ label: 'Wallet: ' + S().money.credits + ' Credits' });
  const tagLived = '<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p>', tagIm = '<p style="margin:0"><span class="tag imagined">imagined later years</span></p>';

  Object.assign(G.PEOPLE, {
    rachid: { name: 'Ustadh Rachid', full: 'Ustadh Rachid, keeper of the children’s circle', look: 'rachid', where: 'The school on School Lane' },
    brahim: { name: 'Si Brahim', full: 'Si Brahim, cloth seller', look: 'brahim', where: 'The old quarter, Morocco' },
    hakim: { name: 'Hakim', full: 'Hakim, the grocer’s delivery boy', look: 'hakim', where: 'The old quarter, Morocco' },
    yasin: { name: 'Si Yasin', full: 'Si Yasin, a father from the park', look: 'pdad', where: 'The family park' }
  });
  G.PEOPLE.maryam = G.PEOPLE.maryam || { name: 'Maryam', full: 'Maryam, Daniel’s wife', look: 'maryam', where: 'Home' };
  G.PEOPLE.sami = G.PEOPLE.sami || { name: 'Sami', full: 'Sami, their son', look: 'sami', where: 'Home' };

  const MOR = { 1: { age: 29, name: 'The first spring' }, 2: { age: 31, name: 'The studio' } };
  G.seasonFns.morocco = () => { const a = act(); return a ? MOR[a].name + ' · Day ' + day() + ' · ' : ''; };
  const market = () => { const o = order(); return act() === 2 && !!(o && o.due) && day() === o.due.day; };
  const rider = a => G.prop('rider', { look: 'sami', dir: a.dir });

  /* ---------- Sami: at home, or walking a step behind his father ---------- */
  N.def('sami', { look: 'sami', map: 'mor_home', spot: 'sami', speed: 52, act: a => samiTalk(a),
    async routine(a, c) {
      let tx = 0, ty = 0;
      for (; ;) {
        const f = F(); a.follower = !!f.samiWith;
        if (f.samiWith && !f.riding && W.map) {
          if (a.map !== W.map.id) { a.stop(); a.map = W.map.id; a.x = pl.x; a.y = pl.y + 5; a.hidden = false; tx = a.x; ty = a.y; }
          const d = G.dist(a.x, a.y, pl.x, pl.y);
          if (d > 24 && (!a.moving || G.dist(tx, ty, pl.x, pl.y) > 12)) { tx = pl.x; ty = pl.y; a.walkTo(pl.x, pl.y + 1, { speed: d > 70 ? 84 : 56 }); }
          else if (d < 15 && a.moving) a.stop();
          await c.wait(160);
        } else {
          const home = W.maps.mor_home.spots.sami; // back to his own corner when he is not out with his father
          if (!f.samiWith && !f.riding && a.map === 'mor_home' && W.map && W.map.id === 'mor_home' && !G.busy && !a.moving && !a.sit && G.dist(a.x, a.y, home.x, home.y) > 6) a.walkTo(home.x, home.y, { dir: home.dir });
          await c.wait(450);
        }
      }
    } });
  N.def('driss', { look: 'driss', map: 'morocco', spot: 'gate', unknown: 'Man from the school', act: a => drissTalk(a),
    async routine(a, c) { for (; ;) { const o = order(); if (o && o.steps.invoiced && !o.steps.paid) { a.map = 'limbo'; await c.wait(1000); continue; } a.map = 'morocco'; if (o && !o.steps.invoiced) { await c.walk('driss_wait'); a.dir = 'down'; } await c.wait(1500); } } });

  function applyStudio() {
    const m = W.maps.morocco, f = F(), b = f.mBoard || 'none';
    m.setSprite(m.spots['@worktable'], G.prop('worktable', { board: b === 'raw' ? 'raw' : b === 'cut' ? 'cut' : b === 'painted' ? 'painted' : null }));
    const o = order(); setShutter(o && o.steps.invoiced && (o.steps.paid || day() >= o.due.day) ? 1 : 0);
  }
  function setShutter(v) { const m = W.maps.morocco, e = m.spots['@cashwin']; m.setSprite(e, G.prop('shutter', { open: Math.round(v * 5) / 5 })); }
  function dressHome() {
    const h = W.maps.mor_home, f = F();
    h.setSprite(h.spots['@tin'], G.prop('lentiltin', { full: !!f.groceriesAway }));
    h.setSprite(h.spots['@meal'], G.prop('floorcloth', { dates: !!f.groceriesAway }));
  }
  function marketDress() {
    const t = W.maps.mor_town, on = market();
    for (const id of ['spread', 'cart', 'stall_c', 'sack_a', 'sack_b', 'crate_a']) G.showProp(t, id, on);
    for (const [id, sp] of [['mkt1', 'm1'], ['mkt2', 'm2'], ['ptot2', 'm3']]) { if (on) { const a = cast(id, id === 'ptot2' ? 'ckid2' : id, 'mor_town', sp, {}); a.dir = t.spots[sp].dir; } else W.despawn(id); }
    t.setSprite(t.spots['@rail'], G.prop('clothrail', { sold: !!F().ownsIndigo }));
  }
  function placeHakim() {
    const f = F(), o = order();
    if (act() === 2 && o && o.steps.paid && !f.groceries) { const a = cast('hakim', 'hakim', 'mor_town', 'hakim', { unknown: 'A delivery boy', act: hakimTalk }); a.carry = G.prop('basket', { bread: true }); }
    else W.despawn('hakim');
  }
  function dress() {
    const s = S(), f = s.flags, a = act();
    N.clear();
    cast('maryam', 'maryam', 'mor_home', 'maryam', { act: maryamTalk });
    const sami = N.spawn('sami'); sami.setLook(a === 2 ? 'sami6' : 'sami'); sami.solid = false; sami.armsUp = false; sami.hidden = !!f.riding;
    if (f.samiWith && W.map) { sami.map = W.map.id; sami.x = pl.x; sami.y = pl.y + 5; }
    N.start('sami');
    cast('brahim', 'brahim', 'mor_town', 'brahim', { unknown: 'The cloth seller', act: brahimTalk });
    cast('yasin', 'pdad', 'mor_town', 'pdad', { unknown: 'A father on the grass', act: yasinTalk }); cast('ptot', 'ptot', 'mor_town', 'ptot', {});
    cast('rachid', 'rachid', 'mor_school', 'rachid', { unknown: 'A teacher', act: rachidTalk });
    ['ckid1', 'ckid2', 'ckid3', 'ckid4'].forEach((k, i) => cast(k, k === 'ckid4' ? 'omar' : k, 'mor_school', 'c' + i, { sit: 'up' }));
    if (a === 2) {
      N.spawn('driss'); const o = order();
      if (o && !o.steps.invoiced) W.actor('driss').place(W.maps.morocco.spots.driss_wait);
      N.start('driss');
    }
    applyStudio(); dressHome(); marketDress(); placeHakim();
  }

  G.startMorocco = async function (o) {
    o = o || {};
    const s = S(), f = s.flags;
    G.setChapter('morocco'); G.givenFamily();
    if (!s.acts.morocco) { s.acts.morocco = 1; s.clock.day = 1; s.clock.min = 15 * 60 + 40; }
    s.age = MOR[act()].age; G.dressDaniel(); G.clockHold = false; G.cong = null;
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'morocco' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go(act() === 1 ? 'mor_town' : 'morocco', act() === 1 ? 'arrive' : 'start', { nofade: true });
    dress();
    pl.carry = f.mBoard === 'carried' ? 'roundboard' : f.riding ? rider : f.basket ? G.prop('basket', { bread: true }) : null;
    await ui.fade(false, 600);
    if (act() === 1 && !f.mo1Card) {
      f.mo1Card = true;
      const fromMad = s.flags.given_madinah;
      await ui.card(`${tagLived}<h1>The old quarter, Morocco · age 29</h1><p>Two years after Madinah. The family has taken a house on a street with a park at one end and a school at the other. This spring is the last of the years Daniel remembers.</p>
        <div class="cols"><div class="box"><h3><span class="tag given">given</span> Not played in this game</h3><ul><li>The end of Daniel’s studies in Madinah</li><li>The journey west with Maryam and Sami</li>${fromMad ? '<li>Madinah itself: two walks to the masjid, and a landlord who gave him time to pay</li>' : ''}</ul></div><div class="box"><h3><span class="tag earned">earned</span> Carried from your play</h3><ul><li>${s.money.credits} Credits in the wallet</li><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people Daniel met</li><li>${Object.keys(s.arabic.words).length} words, ${Object.keys(s.lessons).length} passages</li></ul></div></div>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
      ui.caption('Daniel reaches his front door.<small>Go in. There is time to get to know this neighbourhood.</small>', 7000);
    }
    if (act() === 2 && !f.moroccoStarted) await studioCard();
  };
  async function studioCard() {
    const s = S(); s.flags.moroccoStarted = true;
    s.events.push({ t: { ch: 'morocco', age: 31, given: true }, type: 'memory', text: 'Two years in the old quarter, not played. Daniel now makes learning games at one worktable beside the school.', origin: 'given', kind: 'imagined' });
    await ui.card(`${tagIm}<h1>School Lane, Morocco · age 31</h1><p>Two years on. From here Daniel’s life is fiction written for the game, not memory.</p>
      <div class="cols"><div class="box"><h3><span class="tag given">given</span> Not played in this game</h3><ul><li>Two years in the old quarter</li><li>Sami’s cushion in the circle room</li><li>Setting up a one-table studio</li></ul></div><div class="box"><h3><span class="tag earned">earned</span> Carried from your play</h3><ul><li>${s.money.credits} Credits in the wallet</li><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people Daniel met</li><li>${Object.keys(s.arabic.words).length} words, ${Object.keys(s.arabic.letters).length} letters</li></ul></div></div>
      <p>This morning the work is Daniel’s own. No one pays him a wage here: he names a price, buys his materials, and is paid when the work is accepted.</p>`);
    ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 10000);
  }

  /* =================== THE FIRST SPRING, AGE 29 =================== */
  G.trig('mo_home1', () => act() === 1 && !F().moHome1 && W.map.id === 'mor_home', async () => {
    const f = F(), sami = N.take('sami'), mom = W.actor('maryam');
    G.emote(sami, '!', 700); await sami.walkTo(pl.x + 12, pl.y - 2); sami.faceTo(pl); sami.hop = 1;
    await say(sami, 'Baba! Shoes!');
    ui.caption('Schoolbooks sit inside the door beside a pair of small shoes.', 4200);
    mom.faceTo(pl);
    await say(mom, 'He has had them on since noon. The school keeps a circle for the small ones, after lessons.');
    await say(mom, 'Will you take him to see the room?');
    const r = await choose([{ id: 'go', t: 'Come on, Sami. Let’s go and see it.' }, { id: 'far', t: 'Is it far?' }]);
    if (r.id === 'far') { await say(mom, 'The end of the street, past the grocer. The door under the school sign.'); await choose([{ id: 'go', t: 'Then we’ll be back before the light goes. Come on, Sami.' }]); }
    f.samiWith = true; f.moHome1 = true; sami.hop = 1;   // marked done only here: closed mid-scene, it plays again, or Sami would never come along
    L.remembers('maryam', 'circle', 'Daniel took Sami to see the circle room the week they arrived.');
    ui.caption('Sami comes with Daniel.<small>The school is at the east end of the street, on School Lane.</small>', 7000);
    N.release('sami');
  }, { ch: 'morocco' });

  G.trig('mo_circle', () => act() === 1 && F().samiWith && !F().circleSeen && W.map.id === 'mor_school', async () => {
    const f = F(), a = W.actor('rachid'), sami = N.take('sami');
    a.faceTo(pl); pl.faceTo(a);
    await say(a, 'Assalamu alaikum. The new family, from the house by the park?');
    await choose([{ id: 'a', t: 'Wa alaikum assalam. Daniel. And this is Sami.' }, { id: 'b', t: 'Wa alaikum assalam. We came to see the circle.' }]);
    L.meet('rachid', 'in the circle room at the school');
    await say(a, 'Rachid. The small ones meet here after school. Letters, numbers, and waiting for a turn.');
    await a.walkSpot('show'); a.dir = 'left';
    await say(a, 'Four cushions today. The fifth can be his.');
    await sami.walkTo(pl.x - 11, pl.y + 2); sami.dir = 'up'; G.emote(sami, '…', 1300);
    ui.caption('Sami studies the cushions from behind his father.', 3800); await G.wait(1200);
    const r = await choose([{ id: 'ask', t: 'What should he bring?' }, { id: 'ok', t: 'He will like the fifth cushion.' }]);
    a.faceTo(pl);
    if (r.id === 'ask') { await say(a, 'Himself, and a clean slate. We have the chalk.'); L.learn('rachid', 'Children bring a slate to the circle; the chalk is his.'); }
    else await say(a, 'They all do, by the second week.');
    await say(a, 'The afternoon timetable. It has not changed in nine years.');
    await G.fxFly('paper', a, pl, 520); L.item('timetable');
    L.learn('rachid', 'He keeps the afternoon circle for the youngest children.');
    L.event('memory', 'The children’s learning circle meets in the school building.', { person: 'rachid' });
    L.remembers('rachid', 'visit', 'Daniel brought Sami to see the circle room before his first day.');
    f.circleSeen = true;
    ui.caption('Daniel folds the timetable into his notebook. A small hand slips into his on the way out.', 5200);
    sami.faceTo(pl); sami.hop = 1; await say(sami, 'Baba. Park?');
    a.walkSpot('rachid'); N.release('sami');
  }, { ch: 'morocco' });

  const inPark = () => W.map.id === 'mor_town' && pl.x > 3 * T && pl.x < 25 * T && pl.y > 15 * T;
  G.trig('mo_ride', () => act() === 1 && F().samiWith && F().circleSeen && !F().riding && !F().earlyRide && inPark() && pl.y > 18.6 * T && (F().rideWait || 0) < S().playMs, () => rideOffer(), { ch: 'morocco' });
  /* the lift onto his shoulders: by the fruit trees on its own, or when Daniel speaks to Sami in the park after saying "walk a little first" */
  async function rideOffer() {
    const f = F(), sami = N.take('sami');
    await sami.walkTo(pl.x + (pl.x > 13 * T ? -13 : 13), pl.y + 1); sami.faceTo(pl); pl.faceTo(sami);
    sami.armsUp = true; G.emote(sami, '!', 900);
    ui.caption(pl.y > 18.6 * T ? 'Beside the fruit trees, Sami lifts both hands.' : 'Sami lifts both hands.', 4200);
    await say(sami, 'Up! Baba, up!');
    const r = await choose([{ id: 'up', t: 'Lift him onto your shoulders', act: true }, { id: 'walk', t: 'Walk a little first', act: true }]);
    sami.armsUp = false;
    f.rideAsked = true;
    if (r.id !== 'up') { f.rideWait = S().playMs + 14000; await say(sami, 'Then up after.'); N.release('sami'); return; }
    pl.hop = .6; await G.wait(320);
    sami.hidden = true; f.riding = true; pl.carry = rider;
    ui.caption('Daniel steadies his son.<small>Walk to the wall at the far end of the park.</small>', 6500);
    N.release('sami');
  }

  G.trig('mo_wall', () => act() === 1 && F().riding && !F().earlyRide && inPark() && pl.y > 22.5 * T, async () => {
    const f = F();
    pl.dir = 'down'; await G.wait(500);
    ui.caption('From up there the child can see over the wall.', 4600); await G.wait(900);
    await say(null, 'Trees! All the way down. And a donkey, Baba.', { who: 'Sami, from Daniel’s shoulders' });
    const r = await choose([{ id: 'what', t: 'What else can you see?' }, { id: 'hold', t: 'Hold on with both hands.' }]);
    await say(null, r.id === 'what' ? 'A river with no water in it.' : 'I am holding your hair.', { who: 'Sami, from Daniel’s shoulders' });
    f.earlyRide = true;
    L.event('memory', 'My son could see over the park wall from my shoulders.', { person: 'sami' });
    L.remembers('sami', 'ride', 'He saw over the park wall from his father’s shoulders.');
    ui.caption('Sami stays up for the walk home.', 4200);
  }, { ch: 'morocco' });

  G.trig('mo_down', () => act() === 1 && F().earlyRide && !F().rideHome && W.map.id === 'mor_home', async () => {   // not gated on still riding: closed mid-scene, Sami is already down and the scene plays again
    const f = F(), sami = N.take('sami'), mom = W.actor('maryam');
    pl.hop = .5; await G.wait(300);
    f.riding = false; f.samiWith = false; pl.carry = null;
    sami.map = 'mor_home'; sami.x = pl.x + 12; sami.y = pl.y; sami.hidden = false; sami.hop = 1;
    await say(sami, 'Mama! I saw a donkey.');
    mom.faceTo(pl);
    await say(mom, 'Over the wall? Then he will ask every day.');
    L.remembers('maryam', 'ride', 'Sami came home on Daniel’s shoulders, full of the orchard.');
    f.rideHome = true; L.mark('life');
    ui.caption('The first spring in the old quarter. When Daniel is ready, the page can turn.<small>Phone → Life → The life ahead.</small>', 7500);
    N.release('sami');
  }, { ch: 'morocco' });

  async function samiTalk(a) {
    const f = F(); a.faceTo(pl); a.hop = 1;
    if (act() === 1 && f.samiWith && f.circleSeen && f.rideAsked && !f.riding && !f.earlyRide && inPark()) return rideOffer();
    if (act() === 1) { await say(a, f.rideHome ? 'Donkey. Tomorrow too.' : f.circleSeen ? 'Park, Baba.' : f.samiWith ? 'Is it far?' : 'Shoes on.'); return; }
    await say(a, f.earlyRide ? 'I can nearly see over the wall by myself.' : 'Ustadh Rachid says I wait for my turn now.');
    if (!f.samiTold) { f.samiTold = true; L.remembers('sami', 'six', f.earlyRide ? 'At six he still measures himself against the park wall.' : 'At six he has a cushion in the circle.'); }
  }
  async function maryamTalk(a) {
    const f = F(), o = order(); a.faceTo(pl);
    if (act() === 1) { await say(a, !f.circleSeen ? 'The door under the school sign. He will pull you there.' : f.rideHome ? 'A park, a school, and a grocer who delivers. We can live on this street.' : 'Go on to the park. He has earned it.'); return; }
    if (f.groceriesAway) { await say(a, 'Lentils tonight. And you waited for the school; I heard.'); return; }
    if (o && o.steps.paid) { await say(a, 'The grocer’s boy is at the door. The tin is nearly empty.'); return; }
    if (o && o.steps.invoiced) { await say(a, 'Market day tomorrow? Then tomorrow. The tin will last one more night.'); if (!f.maryamDate) { f.maryamDate = true; L.remembers('maryam', 'date', 'Daniel came home unpaid and did not complain of the school.'); } return; }
    await say(a, 'The lentil tin is low. Not empty. Go and do your work.');
  }
  async function rachidTalk(a) {
    const f = F(), first = L.meet('rachid', 'in the circle room at the school'); a.faceTo(pl);
    if (act() === 1) { await say(a, f.circleSeen ? 'Any school day. Bring the slate.' : 'Come in, come in.'); return; }
    await say(a, first ? 'Rachid. Your Sami has the fifth cushion.' : L.recalls('rachid', 'visit') ? 'He hid behind you the first day. Now he corrects my chalk.' : 'Sami waits for his turn now. Mostly.');
    if (!f.rachidTold) { f.rachidTold = true; L.learn('rachid', 'Two years on, Sami has the fifth cushion in his circle.'); }
  }
  async function yasinTalk(a) {
    const f = F(), first = L.meet('yasin', 'on the grass in the family park'); a.faceTo(pl);
    if (first) { await say(a, 'Yasin. You took the white house? Welcome. The oranges here are bitter; every child learns it once.'); L.learn('yasin', 'His family comes to the park most afternoons.'); return; }
    await say(a, f.earlyRide ? (act() === 2 ? 'Your boy will see over that wall by himself soon.' : 'He saw the orchard? Mine cried when I put her down.') : 'Peace on you.');
  }

  /* the cloth seller's rail: an indigo overshirt for 8 Credits, bought and worn */
  async function brahimTalk(a) {
    a = W.actor('brahim'); const s = S(), f = s.flags, first = L.meet('brahim', 'under his awning in the old quarter'); a.faceTo(pl);
    if (f.ownsIndigo) { await say(a, f.wearing ? 'It sits well on the shoulders. Wash it cold.' : 'You bought it to keep it in a cupboard?'); return; }
    await say(a, first ? 'Brahim. Cotton from Fes, wool from the hills. Look as long as you like.' : market() ? 'Fresh lengths today. Market day.' : 'The indigo is still here.');
    if (first) L.learn('brahim', 'He sells cloth and ready-made shirts under the blue awning.');
    const r = await choose([{ id: 'try', t: 'Could I try the indigo overshirt?' }, { id: 'no', t: 'Only looking, thank you.' }]);
    if (r.id !== 'try') return;
    ui.caption('The shopkeeper unfolds an indigo overshirt and lets Daniel try the sleeves.', 4200); pl.hop = .5; await G.wait(1300);
    await say(a, 'Eight Credits. It will outlast the man who wears it.');
    const r2 = await choose([{ id: 'buy', t: 'Buy and wear it · 8 Credits', act: true }, { id: 'back', t: 'Return it to the counter', act: true }], wallet());
    if (r2.id === 'buy' && s.money.credits < 8) { await say(a, 'Eight. It will keep until you have it.'); return; }
    if (r2.id !== 'buy') { ui.caption('The shopkeeper folds the sleeves neatly. Daniel keeps his money for another day.', 4600); return; }
    await G.fxFly('coins', pl, a, 520); L.pay(-8, { from: 'Daniel', to: 'Si Brahim', reason: 'An indigo overshirt', kind: 'purchase' });
    await G.fxFly('shirt', a, pl, 520); f.ownsIndigo = true; f.wearing = true; L.item('indigo'); G.dressDaniel(); pl.hop = .5; marketDress();
    L.event('memory', 'An indigo overshirt, bought for 8. It travels in my wardrobe.', { person: 'brahim' });
    L.remembers('brahim', 'shirt', 'Daniel bought the indigo overshirt and wore it out of the shop.');
    ui.caption('Daniel wears the blue shirt home.<small>The wardrobe at home keeps it when he takes it off.</small>', 6000);
  }
  async function wardrobe() {
    const f = F();
    if (!f.ownsIndigo) { await think('Two robes, and the jacket I wore in Bellwether.'); return; }
    const r = await choose([{ id: 't', t: f.wearing ? 'Hang up the indigo shirt' : 'Wear the indigo shirt', act: true }, { id: 'no', t: 'Leave it', act: true }]);
    if (r.id !== 't') return;
    f.wearing = !f.wearing; G.dressDaniel(); pl.hop = .5;
    ui.caption(f.wearing ? 'The indigo shirt still fits over Daniel’s clothes.' : 'The indigo shirt goes on the peg.', 3800);
  }
  /* the writing desk: keepsakes, and an envelope toward a home */
  async function drawer() {
    const s = S(), f = s.flags, opts = [{ id: 'keep', t: 'Open the keepsake drawer', act: true }];
    if (s.money.credits >= 5) opts.push({ id: 'save', t: f.houseEnvelope ? 'Add 5 to the household envelope' : 'Set aside 5 toward a home', act: true });
    if (f.houseEnvelope) opts.push({ id: 'check', t: 'Check the household envelope', act: true });
    opts.push({ id: 'no', t: 'Close it', act: true });
    const r = await choose(opts, wallet());
    if (r.id === 'keep') await think(f.keptLetter || f.given_detroit ? 'Miss Hale’s letter, still folded along the crease I made as a boy.' : 'My first notebook, beside Sami’s new exercise books.');
    else if (r.id === 'save') {
      L.pay(-5, { from: 'Daniel', to: 'The household envelope', reason: 'Set aside toward a home', kind: 'set-aside' }); s.money.envelope = (s.money.envelope || 0) + 5;
      if (!f.houseEnvelope) { f.houseEnvelope = true; L.event('memory', 'Household envelope: 5 set aside toward a home.', {}); }
      ui.caption('Daniel puts 5 in the household envelope and records it on the front.<small>The envelope now holds ' + s.money.envelope + '.</small>', 5200);
    } else if (r.id === 'check') await think('The envelope holds ' + s.money.envelope + ' Credits. It matches the record in my wallet.');
  }
  async function hakimTalk(a) {
    const s = S(), f = s.flags; L.meet('hakim', 'at the family’s front door'); a.faceTo(pl);
    await say(a, 'From the grocer. Bread and lentils for this door. Three Credits.');
    const r = await choose([{ id: 'pay', t: 'Pay 3 for the grocery delivery', act: true }, { id: 'no', t: 'One moment', act: true }], wallet());
    if (r.id !== 'pay') return;
    if (s.money.credits < 3) { await say(a, 'I will leave the bread. The lentils go back.'); return; }
    await G.fxFly('coins', pl, a, 500); L.pay(-3, { from: 'Daniel', to: 'The grocer', reason: 'Bread and lentils delivered to the house', kind: 'household' });
    a.carry = null; await G.fxFly('breadbasket', a, pl, 520); pl.carry = G.prop('basket', { bread: true }); f.groceries = true; f.basket = true;
    L.event('memory', 'Three credits from the school work bought bread and lentils for home.', { person: 'hakim' });
    L.learn('hakim', 'He brings the grocer’s orders to the door on market days.');
    await say(a, 'Same day next week, if the tin is low.');
    ui.caption('Carry the basket in.<small>The lentils go in the tin on the kitchen counter.</small>', 6000);
    (async () => { await a.walkSpot('grocer'); a.map = 'limbo'; })();
  }
  async function counter() {
    const f = F(), mom = W.actor('maryam');
    if (!f.basket) { await think(f.groceriesAway ? 'A full tin. Bread under the cloth.' : act() === 2 ? 'The lentil tin rattles when I lift it.' : 'Mint, a teapot, four glasses.'); return; }
    pl.carry = null; f.basket = false; f.groceriesAway = true; dressHome();
    ui.caption('Daniel puts the lentils in the tin and sets the bread on the table.', 4600); await G.wait(1200);
    if (mom && W.here(mom)) { mom.faceTo(pl); await say(mom, 'The tin was down to a handful. And you did not press the school.'); L.remembers('maryam', 'tin', 'Daniel filled the lentil tin from his first school payment.'); }
    G.save(); await G.wait(500);
    if (!f.endShown) { f.endShown = true; await G.endCard(); }
  }
  async function meal() {
    const f = F(), mom = W.actor('maryam'), sami = W.actor('sami');
    if (act() === 1 && f.rideHome && !f.moMeal) {
      await Promise.all([pl.walkSpot('meal_d'), mom.walkSpot('maryam_meal'), sami.walkSpot('sami_meal')]); pl.sit = 'down'; mom.sit = 'down'; sami.sit = 'up';
      ui.caption('Bread, olives, and the story of the donkey, told three times.', 5200); await G.wait(2400);
      await G.pass(40, 'The lamps come on along the street.');
      f.moMeal = true; pl.sit = null; mom.sit = null; sami.sit = null; mom.walkSpot('maryam'); sami.walkSpot('sami');
      return;
    }
    await think(f.groceriesAway ? 'Bread from the grocer, still warm at the middle.' : 'The cloth is laid for later.');
  }
  async function bed() {
    const m = now(), s = S();
    if (m >= 1170 || m < 300) {
      const r = await choose([{ id: 'sleep', t: 'Sleep until seven', act: true }, { id: 'no', t: 'Not yet', act: true }]); if (r.id === 'no') return;
      await ui.fade(true, 700); if (m >= 1170) { s.clock.day++; G.bus.emit('newday'); } s.clock.min = 420;
      if (s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
      pl.place(W.map.spots.bedside); await G.wait(600); G.save(); await ui.fade(false, 800);
      if (market()) ui.caption('Market day. Both copies of the invoice give today.', 5200);
    } else { const r = await choose([{ id: 'rest', t: 'Rest for an hour', act: true }, { id: 'eve', t: 'Rest until evening', act: true }, { id: 'no', t: 'Not now', act: true }]); if (r.id === 'rest') await G.pass(60, 'An hour goes by.'); else if (r.id === 'eve') await G.pass(Math.max(10, 1172 - m), 'The light goes gold, then blue.'); }
  }
  async function basin() {
    const s = S();
    if (!s.flags.muslim) return;
    if (s.worship.wudu.valid) { await think('I have wudu from earlier.'); return; }
    await pl.walkSpot('basin'); pl.dir = 'right'; await G.routine.wudu(pl); L.wudu(true);
  }
  G.bus.on('newday', () => { if (G.state && G.state.chapter === 'morocco') { marketDress(); applyStudio(); } });
  G.trig('mo_market', () => market() && !F().marketSeen && W.map.id === 'mor_town', async () => {
    F().marketSeen = true;
    ui.caption('Market day. The cloth seller spreads fresh lengths beneath the awning.<small>Both copies of the invoice give today for the collection.</small>', 7000);
  }, { ch: 'morocco' });

  /* the page turns: two years on */
  G.nextFns.morocco = function () {
    if (act() === 1) return F().rideHome ? { title: 'Two years on · age 31', text: 'The imagined years begin. Daniel now makes learning games at a worktable beside the school.', button: 'Turn the page when ready' } : null;
    return F().groceriesAway ? { title: 'The pantry · age 42', text: 'Eleven years on. The school has given its side room to a community pantry, and Daniel keeps the stock sheet.', button: 'Go on when ready' } : null;
  };
  G.travelFns.morocco = async function () {
    const s = S(), f = s.flags;
    if (act() === 2) {
      const r2 = await ui.card(`${tagIm}<h2>Go on to age 42?</h2><p>Eleven years pass in the old quarter. The record, the wallet, the envelope and the people stay with Daniel.</p><p class="fine">You can stay at 31 as long as you like.</p>`, [{ id: 'go', label: 'Go on' }, { id: 'stay', label: 'Stay a while' }]);
      if (r2 !== 'go') return;
      await ui.fade(true, 700); await G.startMiddle({}); return;
    }
    const r = await ui.card(`${tagIm}<h2>Turn the page to age 31?</h2><p>Two years pass in the old quarter. From here on, Daniel’s years are imagined: written for the game, not remembered. The record, the wallet and the people stay with him.</p><p class="fine">You can stay in this spring as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    await ui.fade(true, 700);
    s.acts.morocco = 2; s.age = 31; s.clock.day = 1; s.clock.min = 9 * 60 + 30; f.samiWith = false; f.riding = false; pl.carry = null; G.dressDaniel();
    await W.go('morocco', 'start', { nofade: true }); dress();
    await ui.fade(false, 600);
    await studioCard();
  };

  /* =================== THE STUDIO, AGE 31 =================== */
  /* the customer comes to him */
  G.trig('driss_comes', () => act() === 2 && !order() && W.map.id === 'morocco' && S().playMs && (F().mTick = (F().mTick || 0) + 1) > 12, async () => {   // owed until the order is in the book: closed mid-conversation, he knocks again
    const a = N.take('driss'), f = F(); f.drissCame = true;
    await a.walkSpot('door_out'); G.emote(a, '!', 900); ui.caption('A knock at the studio door.', 2600); await G.wait(700);
    await a.walkSpot('door_in'); await a.walkSpot('guest'); a.faceTo(pl); pl.faceTo(a);
    await say(a, 'Assalamu alaikum. You are the one who makes learning games?');
    await choose([{ id: 'a', t: 'Wa alaikum assalam. I am. Daniel. Come in.' }, { id: 'b', t: 'That’s me. Daniel. Come in.' }]);
    L.meet('driss', 'at the door of Daniel’s studio in School Lane');
    await say(a, 'Driss, from the school next door. My fourth class cannot share fairly.');
    await say(a, 'Four children, one round loaf. I need something they can hold.');
    const opts = [{ id: 'board', t: 'A round board that comes apart into four equal shares.' }];
    if (L.has('communication')) opts.unshift({ id: 'ask', t: 'What goes wrong when they try it now?', skill: 'communication' });
    const r2 = await choose(opts);
    if (r2.id === 'ask') { await say(a, 'One cuts a big piece for himself and three slivers, and calls it fair.'); L.usedSkill('communication', 'Si Driss’s order', 'Asked what goes wrong now, and learned the board must show unequal cuts plainly'); L.learn('driss', 'His fourth class cuts one big piece and three slivers and calls it fair.'); f.mAsked = true; await choose([{ id: 'board', t: 'Then a board that only fits together when the four shares are equal.' }]); }
    G.emote(a, 'warm', 1000); await say(a, 'Yes. That. What will it cost the school?');
    const p = await choose([{ id: 40, t: 'Forty Credits.' }, { id: 30, t: 'Thirty. It is for children.' }, { id: 55, t: 'Fifty-five. It is careful work.' }]);
    if (p.id === 30) { await say(a, 'You undersell careful work. Thirty, and I will remember it.'); L.trait('generosity', 4, 'Lowered his own price because the board was for a class of children', 'Si Driss’s order'); L.trust('driss', 6, 'Daniel lowered his price for the school'); }
    else if (p.id === 55) { G.emote(a, '…', 1200); await G.wait(900); await say(a, 'The school can find fifty-five. Then it had better be careful work.'); L.trust('driss', -4, 'Daniel named a high price'); }
    else await say(a, 'Fair.');
    await say(a, 'Can I have it before the noon bell?');
    const t = await choose([{ id: 'honest', t: 'The paint needs an hour to dry. After the bell is the honest answer.' }, { id: 'sure', t: 'Before the bell. No problem.' }]);
    if (t.id === 'honest') { await say(a, 'After the bell, then. I would rather hear that now.'); L.trait('truthfulness', 3, 'Told his customer the real drying time', 'Si Driss’s order'); L.trust('driss', 5, 'Daniel gave him the honest delivery time'); }
    else { f.mRushed = true; await say(a, 'Good. Before the bell.'); }
    S().business.orders.push({ no: 'INV-001', customer: 'Si Driss, the school next door', item: 'Fair Shares fraction board', price: p.id, steps: { ordered: L.stamp() }, rushed: !!f.mRushed });
    L.event('business', 'Order taken: a Fair Shares fraction board for Si Driss’s fourth class, ' + p.id + ' Credits.', { person: 'driss' }); L.mark('wallet');
    ui.toast('wallet', 'Order book · INV-001 opened', 'Fair Shares board · ' + p.id + ' Credits · not yet made');
    L.remembers('driss', 'order', 'He ordered a fraction board for his fourth class and Daniel named ' + p.id + ' Credits.');
    await say(a, 'Bring it to the cash window, next door. I will be by the gate.');
    await a.walkSpot('door_in'); await a.walkSpot('door_out'); N.release('driss');
  }, { ch: 'morocco' });

  /* materials, the cut, the paint */
  async function stockAct() {
    const f = F(), o = order();
    if (!o) { await say(pl, act() === 1 ? 'An empty room with good light. Someone could work here.' : 'Plywood rounds, offcuts, three pots of paint. Enough for one more order.', { thought: true }); return; }
    if (f.mBoard && f.mBoard !== 'none') { await say(pl, 'One round is all this order needs.', { thought: true }); return; }
    const r = await choose([{ id: 'take', t: 'Take a plywood round and paint (8 Credits of stock)', act: true }, { id: 'no', t: 'Not yet', act: true }]);
    if (r.id !== 'take') return;
    if (S().money.credits < 8) { // never a dead end: the supplier lets a known maker take it on account
      await say(pl, 'The supplier wants eight for a round and paint. I have ' + S().money.credits + '.', { thought: true, auto: 2200 });
      const r2 = await choose([{ id: 'acct', t: 'Take it on account: 8 Credits, due when the school pays', act: true }, { id: 'no', t: 'Not yet', act: true }], wallet());
      if (r2.id !== 'acct') return;
      f.stockOwed = 8; S().business.costs.push({ what: 'Plywood round and paint, on account', amount: 8, at: L.stamp(), ref: 'INV-001' });
      L.event('business', 'Took a plywood round and paint on account: 8 Credits owed to the timber supplier.', {}); L.mark('wallet');
      f.mBoard = 'raw'; applyStudio();
      await say(pl, 'His wood first. My money when the work is paid for.', { thought: true, auto: 2200 });
      return;
    }
    G.fxText('−8 Credits', pl, '#ffb0a0');
    L.pay(-8, { from: 'Daniel’s studio', to: 'The timber supplier', reason: 'Materials for INV-001: plywood round and paint', kind: 'business-cost', ref: 'INV-001' });
    S().business.costs.push({ what: 'Plywood round and paint', amount: 8, at: L.stamp(), ref: 'INV-001' });
    f.mBoard = 'raw'; applyStudio();
    await say(pl, 'My money first. His later, if the work is right.', { thought: true, auto: 2200 });
  }
  function cutGame(snap) { // mark two cuts through the centre; resolves the angle between them in degrees
    return new Promise(res => {
      const p = ui.panel(`<div class="step">The worktable · mark two cuts through the centre</div><div class="row"><canvas id="cutc" width="220" height="220" style="width:220px;height:220px;border:2px solid #2a1a2e;border-radius:10px;background:#e9cf9c"></canvas><div style="flex:1"><div class="teach">Four children, one round. Mark the first cut, then the second. Press <b>E</b> or the button when the pencil line is where you want it.</div><div class="btns"><button class="b" id="cutMark">Mark the cut</button>${snap ? '<button class="b alt" id="cutSq">Use the try-square<small>Craftsmanship · steady hands</small></button>' : ''}</div><div class="fine" id="cutInfo">First cut.</div></div></div>`);
      const c = p.querySelector('#cutc'), g = c.getContext('2d'); let a = 0, first = null, done = false, used = false, t0 = performance.now();
      function draw() {
        g.clearRect(0, 0, 220, 220); g.fillStyle = '#f6ead0'; g.beginPath(); g.arc(110, 110, 92, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.strokeStyle = '#6d3f25'; g.stroke();
        const line = (ang, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(110 - Math.cos(ang) * 92, 110 - Math.sin(ang) * 92); g.lineTo(110 + Math.cos(ang) * 92, 110 + Math.sin(ang) * 92); g.stroke(); };
        if (first != null) line(first, '#6d3f25', 4);
        if (!done) line(a, '#aa3034', 2);
        g.fillStyle = '#2a1a2e'; g.beginPath(); g.arc(110, 110, 3, 0, Math.PI * 2); g.fill();
      }
      function tick(now) { if (done || !document.body.contains(c)) { G.cutState = null; return; } a = ((now - t0) / 1000 * .9) % Math.PI; G.cutState = { a, first }; draw(); requestAnimationFrame(tick); }
      requestAnimationFrame(tick);
      function mark(sq) {
        if (done) return;
        if (first == null) { first = a; t0 = performance.now() - 300; p.querySelector('#cutInfo').textContent = 'Second cut. Equal shares need it square to the first.'; return; }
        const second = sq ? first + Math.PI / 2 : a; used = !!sq; done = true; a = second; draw();
        g.strokeStyle = '#6d3f25'; g.lineWidth = 4; g.beginPath(); g.moveTo(110 - Math.cos(second) * 92, 110 - Math.sin(second) * 92); g.lineTo(110 + Math.cos(second) * 92, 110 + Math.sin(second) * 92); g.stroke();
        let d = Math.abs(second - first) % Math.PI; if (d > Math.PI / 2) d = Math.PI - d;
        off(); setTimeout(() => res({ deg: d * 180 / Math.PI, used }), 500);
      }
      p.querySelector('#cutMark').onclick = () => mark(false);
      const sq = p.querySelector('#cutSq'); if (sq) sq.onclick = () => { if (first != null) mark(true); else p.querySelector('#cutInfo').textContent = 'Mark the first cut, then square the second to it.'; };
      const off = G.input.on(k => { if (k === 'act') { mark(false); G.input.clear(); } });
    });
  }
  async function tableAct() {
    const f = F(), o = order();
    if (!o) { await say(pl, act() === 1 ? 'A bare table under the window.' : 'A clear table and a sharp pencil. Waiting for an order.', { thought: true }); return; }
    if (!f.mBoard || f.mBoard === 'none') { await say(pl, 'I need a plywood round from the shelf first.', { thought: true }); return; }
    if (f.mBoard === 'raw') {
      for (; ;) {
        const r = await cutGame(L.has('craftsmanship'));
        const big = (90 + Math.abs(90 - r.deg)) / 360 * 100, small = (90 - Math.abs(90 - r.deg)) / 360 * 100, ok = Math.abs(90 - r.deg) <= 7;
        const bars = [big, small, big, small].map((v, i) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0"><span style="width:64px;font-weight:700">Child ${i + 1}</span><div class="meter" style="flex:1;margin:0"><i style="width:${v * 2.6}%;background:${ok ? '#49a79b' : (v > 26 ? '#d98a4e' : '#aa3034')}"></i><span>${v.toFixed(0)}%</span></div></div>`).join('');
        await ui.ask(`<div class="step">Fit the four pieces side by side</div>${bars}<div class="teach">${ok ? 'Four shares, each a quarter. They fit back together either way round.' : 'Two children get more than the other two. Driss’s class would call that out at once.'}</div>`, ok ? [{ t: 'Cut along the lines' }] : [{ t: 'Rub out the lines and mark again' }]);
        ui.closePanel();
        if (ok) { if (r.used) L.usedSkill('craftsmanship', 'The worktable', 'Squared the second cut with a try-square: four equal shares first time'); G.v11.gain('craftsmanship', 2, 'Cut the board into four equal shares', 'board'); break; }
      }
      f.mBoard = 'cut'; applyStudio(); pl.hop = .5;
      await say(pl, 'Four quarters. Now a colour for each child.', { thought: true, auto: 1900 });
      await ui.fade(true, 350); S().clock.min += 25; await G.wait(500); f.mBoard = 'painted'; applyStudio(); await ui.fade(false, 350);
      o.steps.made = L.stamp(); L.event('business', 'Made the Fair Shares board: two square cuts, four equal quarters, four colours.', {}); L.mark('wallet');
      ui.toast('wallet', 'Order book · INV-001 made', 'Next: deliver it to Si Driss by the school gate');
      return;
    }
    if (f.mBoard === 'painted') {
      const r = await choose([{ id: 'take', t: 'Pick up the finished board', act: true }, f.mRushed ? null : { id: 'wait', t: 'Let the paint dry a little longer', act: true }].filter(Boolean));
      if (r.id === 'wait') { await ui.fade(true, 300); S().clock.min += 40; f.mDry = true; await G.wait(400); await ui.fade(false, 300); await say(pl, 'Dry to the touch.', { thought: true, auto: 1200 }); return; }
      if (!f.mRushed) f.mDry = true;
      f.mBoard = 'carried'; pl.carry = 'roundboard'; applyStudio();
    }
  }
  async function drissTalk(a) {
    a = N.take('driss'); const f = F(), o = order(); a.faceTo(pl);
    try {
      if (!o) { await say(a, 'Assalamu alaikum.'); return; }
      if (!o.steps.delivered) {
        if (f.mBoard !== 'carried' && f.mBoard !== 'delivered') { await say(a, f.mBoard === 'painted' ? 'Is that it on your table? Bring it over.' : 'I will be here by the gate, when it is ready.'); return; }
        pl.carry = null; if (f.mBoard !== 'delivered') { f.mBoard = 'delivered'; await G.fxFly('roundboard', pl, a, 520, 8); } a.carry = 'roundboard';   // already handed over, then closed before he had looked: he looks it over now
        ui.caption('Si Driss takes the four pieces apart and fits them back, twice.', 3600); a.hop = .5; await G.wait(1500); a.hop = .5; await G.wait(1200);
        if (o.rushed && !f.mDry) { G.emote(a, '…', 1300); await say(a, 'The blue is still tacky. There is a thumbprint on it now.'); const r = await choose([{ id: 'own', t: 'It needed another hour. I should have said so.' }, { id: 'shrug', t: 'It will dry.' }]); L.trait('truthfulness', r.id === 'own' ? -1 : -4, r.id === 'own' ? 'Promised it before the bell with wet paint, then owned it' : 'Promised it before the bell with wet paint', 'Si Driss’s order'); L.trust('driss', r.id === 'own' ? -2 : -8, 'The paint was not dry when he said it would be'); L.remembers('driss', 'paint', 'The board arrived with tacky paint.'); }
        else { G.emote(a, 'warm', 1300); await say(a, 'Equal. Whichever way I turn them, equal.'); L.remembers('driss', 'board', 'The four shares fitted whichever way he turned them.'); L.trust('driss', 6, 'The work was as Daniel said it would be'); }
        o.steps.delivered = L.stamp(); L.event('business', 'Delivered the Fair Shares board to Si Driss.', { person: 'driss' }); L.mark('wallet');
        await say(a, 'The school pays against a written invoice. Have you one?');
        await invoice(a, o); return;
      }
      if (!o.steps.invoiced) { await invoice(a, o); return; }
      await say(a, o.steps.paid ? 'The children start with it tomorrow.' : 'At the window, on market day.');
    } finally { N.release('driss'); }
  }
  const copy = (o, title, terms) => `<div class="box" style="font-family:var(--hand);font-size:1rem;line-height:1.65;background:#fffdf4;flex:1"><b>${title}</b><br>INVOICE ${o.no} · Daniel’s studio, School Lane<br>To: ${G.esc(o.customer)}<br>For: one ${G.esc(o.item)}, made to order<br>Amount due: <b>${o.price} Credits</b><br>Terms: ${terms}</div>`;
  async function invoice(a, o) {
    const k = await ui.ask(`<div class="step">Daniel writes the invoice</div>${copy(o, 'Daniel’s copy', 'payable on delivery at the school’s cash window')}`, [{ t: 'Sign it and hand it to Si Driss' }, { t: 'Not yet' }]);
    ui.closePanel();
    if (k !== 0) { await say(a, 'When you have it written, then.'); return; }
    await G.fxFly('paper', pl, a, 520); a.carry = null;
    await newDate(a, o);
  }
  /* the school asks for time. Daniel was once the one who owed. */
  async function newDate(a, o) {
    const s = S(), f = s.flags, due = day() + 1, had = !!s.lessons.trade;
    await say(a, 'Payable on delivery. Daniel, the school’s money comes with the market. That is tomorrow.');
    await say(a, 'Could we meet then? The school needs a little more time.');
    const opts = [{ id: 'time', t: 'Tomorrow, then. Write the same day on both copies.' }, { id: 'press', t: 'The invoice says on delivery.' }];
    if (had) opts.unshift({ id: 'recall', t: 'A landlord once gave me until the first. Market day, and no hurry.' });
    let r = await choose(opts), pressed = false;
    if (r.id === 'press') {
      pressed = true; G.emote(a, '…', 1200); await G.wait(700);
      await say(a, 'It does. And the cash box is empty until the market. I can only ask.');
      r = await choose([{ id: 'time2', t: 'Then market day. Write it on both copies.' }, { id: 'grudge', t: 'Market day. Not a day later.' }]);
    }
    await ui.ask(`<div class="step">Two copies, one date</div><div class="row" style="gap:10px;align-items:stretch">${copy(o, 'Daniel’s copy', '<s>payable on delivery</s><br><b>payable on market day · Day ' + due + '</b>')}${copy(o, 'The school’s copy', '<s>payable on delivery</s><br><b>payable on market day · Day ' + due + '</b>')}</div><div class="teach">They write the same date on both copies. The agreed ${o.price} is still due.</div>`, [{ t: 'Write the date on both copies' }]);
    ui.closePanel();
    o.due = { day: due, moved: L.stamp() }; o.steps.invoiced = L.stamp();
    L.event('business', 'Invoiced Si Driss: ' + o.no + ', ' + o.price + ' Credits. The school asked for time; both copies now say market day, Day ' + due + '.', { person: 'driss' }); L.mark('wallet');
    if (!pressed) {
      L.lesson('trade', had ? 'applied' : 'encounter', 'in Morocco, when he gave the school until market day to pay');
      L.trait('generosity', 3, 'Gave the school until market day when it asked for time', 'Si Driss’s order'); L.trust('driss', 5, 'Daniel gave the school time without being pressed');
      if (r.id === 'recall') L.remembers('driss', 'landlord', 'Daniel said a landlord had once given him time, and gave the school the same.');
    } else {
      f.datePressed = true;
      L.lesson('trade', 'encounter', 'in Morocco, when the school asked for time and he first held to the paper');
      L.trait('patience', -2, 'Held to “on delivery” before giving the school time', 'Si Driss’s order');
      if (r.id === 'grudge') L.trust('driss', -3, 'Daniel gave the time grudgingly');
    }
    L.event('memory', 'Collect the agreed ' + o.price + ' on market day, Day ' + due + '. Trade lesson: al-Bukhari 3/34/290 and Muslim 4000 (1563).', { person: 'driss' });
    L.remembers('driss', 'date', pressed ? 'Daniel pointed to “on delivery” before he agreed to market day.' : 'Daniel gave the school until market day and wrote the same date on both copies.');
    ui.toast('wallet', 'Invoice ' + o.no + ' · due market day', o.price + ' Credits owed by the school · Day ' + due); G.save();
    await say(a, pressed ? 'Market day. You will have it.' : 'You have made my week easier. Market day, at the window.');
    await a.walkSpot('gate'); a.map = 'limbo';
    ui.caption('The work is done and the money is a day away.<small>Home is west along the lane. The bed is there when the day ends.</small>', 7500);
  }
  async function collect() {
    const o = order(), f = F(), s = S();
    if (!o || !o.steps.invoiced) { await say(pl, 'The school’s cash window. Shut.', { thought: true, auto: 1400 }); return; }
    if (o.steps.paid) { await say(pl, 'Paid and stamped. Nothing more is owed.', { thought: true, auto: 1500 }); return; }
    if (day() < o.due.day) {
      if (f.knockedEarly) { await think('Both copies say market day. I have knocked once already.'); return; }
      const r = await choose([{ id: 'wait', t: 'Both copies say market day. Leave it until tomorrow.', act: true }, { id: 'knock', t: 'Knock on the shutter anyway', act: true }]);
      if (r.id !== 'knock') return;
      f.knockedEarly = true; pl.dir = 'up'; pl.hop = .4; await G.wait(700);
      await say(null, 'Daniel. We wrote market day. That is tomorrow.', { who: 'Si Driss, behind the shutter' });
      L.trait('patience', -3, 'Knocked for his money a day before the date on both copies', 'Si Driss’s order'); L.trust('driss', -4, 'Daniel came for the money a day early');
      L.remembers('driss', 'early', 'Daniel knocked for his money the day before market day.');
      return;
    }
    pl.dir = 'up';
    const at = { x: W.map.spots.office.x, y: W.map.spots.office.y - 20 };
    await say(null, 'Invoice ' + o.no + '. Both copies say today. ' + o.price + ' Credits. Count them with me.', { who: 'Si Driss, at the window' });
    for (let i = 0; i < 4; i++) { G.fxFly('coin', at, pl, 440 + i * 50, 10); await G.wait(150); }
    await G.wait(520); G.fxText('+' + o.price + ' Credits', pl);
    const tx = L.pay(o.price, { from: 'The school (Si Driss)', to: 'Daniel’s studio', reason: 'Invoice ' + o.no + ' paid · Fair Shares board', kind: 'business-income', ref: o.no });
    o.steps.paid = L.stamp(); o.receipt = tx.id; G.save();
    L.event('memory', 'Received ' + o.price + ' for the first school game. The rescheduled invoice is settled.', { person: 'driss' });
    L.remembers('driss', 'paid', 'He paid invoice ' + o.no + ' in full at the cash window on market day.');
    if (!f.knockedEarly && !f.datePressed) L.trust('driss', 4, 'Daniel waited for market day without a word');
    ui.toast('wallet', 'Invoice ' + o.no + ' · paid', 'Find it under Wallet → order book');
    await say(null, 'Paid in full. Bring me a second one for the third class.', { who: 'Si Driss, at the window' });
    if (f.stockOwed) { L.pay(-f.stockOwed, { from: 'Daniel’s studio', to: 'The timber supplier', reason: 'Materials for INV-001, taken on account', kind: 'business-cost', ref: 'INV-001' }); f.stockOwed = 0; ui.caption('The timber supplier’s eight goes back first.', 3600); }
    f.mDone = true; placeHakim();
    ui.caption('Some of the fee can go toward the household.<small>The grocer’s delivery boy is at the door of the house.</small>', 7000);
  }
  async function postcard() {
    const s = S(), pr = s.promises.palm, j = s.job;
    let h;
    if (L.recalls('salih', 'routes')) h = ['Abu Salih, Madinah', 'The split palm gave four bunches this year. Your feet would still find the door.'];
    else if (pr && pr.status === 'kept') h = ['Yunus, Jakarta', 'The palm must be taller now. I still say “miftāḥ” when I lock my door, and think of you under it.'];
    else if (j && j.paid) h = ['Hassan, Palm Lane', 'The shelves are still as you left them. Kitāb, qalam, daftar. Send word of your own shop.'];
    else if (met('nabil')) h = ['Ustadh Nabil', 'Many pages, Daniel. One at a time.'];
    else h = ['Kareem, Bellwether', 'Someone made room for you once. I hear you are making room for children now.'];
    await ui.card(`<p style="margin:0"><span class="tag earned">from your play</span></p><h2>A card on the low table</h2><div class="box" style="font-family:var(--hand);font-size:1.1rem;line-height:1.7">${G.esc(h[1])}<br><br>— ${G.esc(h[0])}</div><p class="fine">Who writes, and what they remember, follows what Daniel did in this life.</p>`);
  }

  G.moroccoInit = function () {
    const m = W.maps.morocco, town = W.maps.mor_town, home = W.maps.mor_home, sc = W.maps.mor_school, e = id => m.spots['@' + id];
    const set = (mp, id, label, fn, reach) => { const x = mp.spots['@' + id]; x.label = label; x.act = fn; if (reach) x.reach = reach; };
    e('worktable').label = 'Worktable'; e('worktable').reach = 18; e('worktable').act = tableAct;
    e('stock').label = 'Materials shelf'; e('stock').act = stockAct;
    e('drawing').label = 'A child’s drawing'; e('drawing').reach = 20; e('drawing').act = async () => { await say(pl, F().earlyRide ? 'Sami’s drawing: the park wall, and someone very tall carrying someone small.' : 'Sami’s drawing: the park, and someone very tall carrying someone small.', { thought: true }); };
    m.zone(8, 7, 3, 2, { label: 'Read the card on the table', can: () => act() === 2, act: postcard });
    m.zone(22, 10, 2, 1, { label: () => { const o = order(); return o && o.steps.invoiced && !o.steps.paid && day() >= o.due.day ? 'Collect at the cash window' : 'Cash window'; }, act: collect });
    G.bus.on('map', id => { if (G.state && G.state.chapter === 'morocco' && id === 'morocco') applyStudio(); });
    set(home, 'meal', () => act() === 1 && F().rideHome && !F().moMeal ? 'Sit down to eat' : 'The meal cloth', meal, 20); set(home, 'bed', 'Bed', bed); set(home, 'basin', 'Make wudu', basin, 18);
    set(home, 'wardrobe', 'Wardrobe', wardrobe); set(home, 'drawer', 'Writing desk', drawer); set(home, 'counter', () => F().basket ? 'Put the groceries away' : 'Kitchen counter', counter, 18);
    set(home, 'shelf', 'Shelf', () => think('Arabic grammars, the old notebook, and a row of Sami’s picture books.'));
    set(town, 'rail', 'Cloth rail', () => brahimTalk(), 20);
    set(town, 'fountain', 'The fountain', () => think('Blue and gold tiles. The water is colder than it looks.'), 22);
    set(town, 'pbench', 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(30, 'Sparrows in the orange trees.'); });
    set(town, 'southwall', 'The park wall', () => think(F().riding ? 'Steady. He is leaning.' : F().earlyRide ? 'From down here, only the cap of the wall. He saw the rest.' : 'Too high to see over from the ground.'), 16);
    set(sc, 'slate', 'The circle’s board', () => think('Ruled lines, wiped clean for tomorrow.')); set(sc, 'books', 'Shelf', () => think('Readers in three sizes, and a box of chalk ends.')); set(sc, 'cards', 'Low table', () => think('Number cards, one to ten, soft at the corners.'));
    const w = m.warps.find(x => x.id === 'school'); w.blocked = () => think('The school is at its lessons.');
  };

  G.leadFns.morocco = function () {
    const f = F(), o = order(), cur = W.map.id, out = [];
    const IDX = { mor_home: 0, mor_town: 1, morocco: 2, mor_school: 3 };
    const gate = up => { // the way out of the current map toward the others
      if (cur === 'mor_home') { const q = W.maps.mor_home.spots.door; return { map: cur, x: q.x, y: q.y + 12, h: 16 }; }
      if (cur === 'mor_school') { const q = W.maps.mor_school.spots.door; return { map: cur, x: q.x, y: q.y + 12, h: 16 }; }
      if (cur === 'mor_town') return up ? { map: cur, x: 55 * T - 6, y: 10.8 * T, h: 40 } : { map: cur, x: 104, y: 138, h: 46 };
      return up ? { map: cur, x: 283, y: 160, h: 46 } : { map: cur, x: 10, y: 12.4 * T, h: 40 };
    };
    const at = (map, x, y, h) => cur === map ? { map, x, y, h: h || 34 } : gate(IDX[map] > IDX[cur]);
    const sp = (map, n, h) => { const q = W.maps[map].spots[n]; return at(map, q.x, q.y, h); };
    const who = id => { const a = W.actor(id); return a && W.maps[a.map] ? at(a.map, a.x, a.y, 40) : null; };
    const prop = (map, id) => { const x = W.maps[map].spots['@' + id]; return at(map, x.x + x.w / 2, x.y + x.h, x.h + 14); };
    if (act() === 1) {
      if (!f.moHome1) out.push({ main: true, text: 'Go in at the blue door. The family is unpacking.', at: sp('mor_home', 'in') });
      else if (!f.circleSeen) out.push({ main: true, text: 'Take Sami to see the circle room.', small: 'East along the street to School Lane; the door under the school sign.', at: who('rachid') });
      else if (!f.riding && !f.earlyRide && f.rideAsked && cur === 'mor_town') out.push({ main: true, text: 'Sami still wants to go up on Daniel’s shoulders. Talk to him in the park.', at: who('sami') });
      else if (!f.riding && !f.earlyRide) out.push({ main: true, text: 'Sami wants the park. Its gate is on the street, west of the square.', at: sp('mor_town', 'trees', 40) });
      else if (!f.earlyRide) out.push({ main: true, text: 'Walk to the wall at the far end of the park.', at: sp('mor_town', 'wall_view', 44) });
      else if (!f.rideHome) out.push({ main: true, text: 'Carry Sami home.', at: sp('mor_home', 'in') });
      else out.push({ main: true, text: 'Phone → Life → The life ahead, when Daniel is ready to turn the page.', at: null });
      if (f.rideHome && !f.moMeal) out.push({ text: 'The meal cloth is laid at home.', at: prop('mor_home', 'meal') });
      if (!f.ownsIndigo && f.moHome1) out.push({ text: 'Si Brahim sells cloth under the blue awning.', at: who('brahim') });
      return out;
    }
    if (!o) return [{ main: true, text: f.drissCame ? 'Hear out the man from the school.' : 'A quiet morning in the studio. Someone is coming up the lane.', at: who('driss') }];
    const st = o.steps;
    if (!st.made) out.push({ main: true, text: !f.mBoard || f.mBoard === 'none' ? 'Take a plywood round from the materials shelf.' : 'Mark and cut the board at the worktable.', at: !f.mBoard || f.mBoard === 'none' ? sp('morocco', 'stock', 44) : sp('morocco', 'table', 34) });
    else if (!st.delivered) out.push({ main: true, text: f.mBoard === 'delivered' ? 'Si Driss has the board, by the school gate.' : f.mBoard === 'carried' ? 'Carry the board to Si Driss by the school gate.' : 'Pick up the finished board from the worktable.', at: f.mBoard === 'carried' || f.mBoard === 'delivered' ? who('driss') : sp('morocco', 'table', 34) });
    else if (!st.invoiced) out.push({ main: true, text: 'Write the invoice and hand it to Si Driss.', at: who('driss') });
    else if (!st.paid) out.push(day() < o.due.day ? { main: true, text: 'Market day is tomorrow. Go home; the bed is there when the day ends.', small: 'Press R to rest until then, or use the bed at home, west along the lane and the street.', at: prop('mor_home', 'bed'), when: { day: o.due.day, min: 420, label: 'market day', cap: 'He sleeps. Market day: both copies of the invoice give today.' } } : { main: true, text: 'Market day. Collect at the school’s cash window.', at: sp('morocco', 'office', 40) });
    else if (!f.groceries) out.push({ main: true, text: 'The grocer’s delivery boy is at the door of the house.', at: who('hakim') || sp('mor_town', 'hakim') });
    else if (f.basket) out.push({ main: true, text: 'Carry the basket in and fill the lentil tin.', at: prop('mor_home', 'counter') });
    else out.push({ main: false, text: 'Paid, and the tin is full. The order book is in Wallet.', at: null });
    if (st.paid && !f.houseEnvelope) out.push({ text: 'The writing desk at home has an envelope toward a house.', at: prop('mor_home', 'drawer') });
    if (st.invoiced && !f.ownsIndigo) out.push({ text: 'Si Brahim sells cloth under the blue awning.', at: who('brahim') });
    return out;
  };
})();

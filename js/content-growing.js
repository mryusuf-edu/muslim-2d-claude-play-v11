'use strict';
/* Growing up: Detroit (birth, the classroom, the box for the car), Maple Street near Chicago (10, 11, 17),
   Cedar Bluff University (18 to 22). The events follow the story outline and v1.1.3's early scenes; dialogue is original.
   Women in these years (Mom, Miss Hale, passers-by) are drawn like everyone else: faceless figures. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const tagLived = '<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p>';

  Object.assign(G.PEOPLE, {
    hale: { name: 'Miss Hale', full: 'Miss Hale, his teacher in Detroit', look: 'hale', where: 'Room 4, Detroit' },
    brandt: { name: 'Mr. Brandt', full: 'Mr. Brandt, fifth-grade teacher', look: 'brandt', where: 'Maple Street School' },
    dev: { name: 'Dev', full: 'Dev, classmate', look: 'dev', where: 'Maple Street' },
    cam: { name: 'Cam', full: 'Cam, friend at Cedar Bluff', look: 'cam', where: 'Cedar Bluff University' },
    jonah: { name: 'Jonah', full: 'Jonah, a first-year in Hollis Hall', look: 'jonah', where: 'Cedar Bluff University' },
    pryce: { name: 'Mr. Pryce', full: 'Mr. Pryce, campus librarian', look: 'pryce', where: 'Cedar Bluff library' }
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
  async function turnPage(title, text, go) {
    const r = await ui.card(`${tagLived}<h2>Turn the page to ${title}?</h2><p>${text}</p><p class="fine">You can stay here as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return false;
    await ui.fade(true, 700); await go(); return true;
  }

  /* ================= DETROIT: the first morning ================= */
  G.startBirth = async function () {
    const s = S(), m = W.maps.det_home;
    G.setChapter('detroit'); s.age = 0; s.clock.day = 1; s.clock.min = 6 * 60 + 50; G.clockHold = true;
    N.clear(); show(m, 'crib', true); show(m, 'armchair', true); show(m, 'box_a', false); show(m, 'box_car', false); show(m, 'table', false); show(m, 'sofa', true);
    const mom = cast('ruth', 'ruth', 'det_home', 'crib_mom'), dad = cast('marcus', 'marcus', 'det_home', 'dad_stand');
    await W.go('det_home', 'crib_view', { nofade: true }); pl.hidden = true;
    await ui.fade(false, 700);
    await ui.card(`${tagLived}<h1>Detroit · the first morning</h1><p>Daniel is born in Detroit to Marcus and Ruth. This is where his record begins.</p><p class="fine">Everything from here to the end is played. Nothing is given.</p>`);
    ui.caption('Daniel is a newborn. His mother tucks the blanket around his feet.', 5200);
    mom.hop = 1; await G.wait(2600);
    ui.caption('His father takes the chair beside the window and speaks softly to him.', 5200);
    await dad.walkSpot('dad_chair'); dad.sit = 'down'; await G.wait(900);
    await say(dad, 'Hello, Daniel. Take your time.');
    await choose([{ id: 'hand', t: 'Curl a hand around Dad’s finger', act: true }], { label: 'Daniel, a few hours old' });
    G.emote(dad, 'warm', 1600); G.emote(mom, 'warm', 1600);
    ui.caption('His father leaves his hand there until Daniel falls asleep.', 5200); await G.wait(3200);
    s.flags.firstMemory = true;
    L.event('memory', 'Born in Detroit to Marcus and Ruth. A hand around Dad’s finger, by the window.', { person: 'marcus' });
    L.learn('ruth', 'She tucked the blanket around his feet on his first morning.');
    await ui.fade(true, 900);
    await G.startDetSchool();
  };

  /* ================= DETROIT: Room 4, his last week ================= */
  G.startDetSchool = async function (o) {
    const s = S(); o = o || {};
    G.setChapter('detroit'); s.age = 6; G.dressDaniel(); pl.hidden = false; s.clock.min = 14 * 60 + 50; G.clockHold = true; s.flags.detPart = 'school';
    N.clear();
    cast('hale', 'hale', 'det_school', 'teacher', { unknown: 'His teacher', act: haleTalk });
    if (!s.flags.zipper) cast('kidz', 'kid2', 'det_school', 'hook_k', { unknown: 'A boy with a stuck zipper', act: zipper, label: 'Help with the zipper' });
    cast('kidg', 'kid3', 'det_school', 'hook_e', {});
    if (s.flags.hasLetter) { cast('marcus', 'marcus', 'det_school', 'by_door', { act: dadAtDoor }); if (s.flags.hasLetter === 'dad') pl.carry = 'envelope'; }   // reopened after the envelope: Dad is already at the door
    await W.go('det_school', o.load && s.pos && s.pos.x ? s.pos : 'hook_d', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.detSchoolCard) {
      s.flags.detSchoolCard = true;
      await ui.card(`${tagLived}<h1>Detroit · age 6</h1><p>The last week in Room 4. On Saturday the family moves to the Chicago area. The other children are taking their coats off the hooks.</p>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> notebook · <kbd>P</kbd> pause', 12000);
    }
  };
  async function zipper(a) {
    const f = F(); if (f.zipper) { await say(a, 'Bye, Daniel!'); return; }
    a.faceTo(pl); await say(a, 'It’s stuck again.');
    const r = await choose([{ id: 'hold', t: 'Hold the coat steady', act: true }, { id: 'no', t: 'Leave him to it', act: true }]);
    if (r.id !== 'hold') return;
    f.zipper = true; pl.hop = 1; await G.wait(500); ui.caption('The zipper slides, and he runs for the door.', 3200);
    L.trait('gentleness', 3, 'Held a classmate’s coat steady so the zipper would run', 'Room 4');
    await G.wait(1400); if (G.v11 && G.v11.zipperStar) await G.v11.zipperStar(a);   // v1.1 (child review): a keepsake
    a.act = null; await a.walkSpot('door'); a.map = 'limbo';
  }
  async function haleTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.hasLetter) { await say(a, 'Go on, your father’s waiting. Keep asking your questions, Daniel.'); return; }
    L.meet('hale', 'in Room 4 in Detroit');
    await say(a, 'Daniel. Before you go on Saturday.');
    await G.fxFly('envelope', a, pl, 600); pl.carry = 'envelope';
    await say(a, 'For your family. I wrote down a few things about you.');
    const r = await choose([{ id: 'book', t: 'I’ll carry it flat in my picture book.' }, { id: 'dad', t: 'Can Dad hold it till we’re home?' }]);
    f.hasLetter = r.id; if (G.v11 && G.v11.keep) G.v11.keep('letter'); else L.item('letter');
    L.learn('hale', 'She wrote his family a letter about him before the move.');
    L.remembers('hale', 'letter', 'She gave Daniel a letter for his family in his last week.');
    L.event('memory', 'Miss Hale gave me an envelope with our family’s name on it.', { person: 'hale' });
    await say(a, r.id === 'book' ? 'That is exactly where I would keep it.' : 'A good plan. Here he is now.');
    const dad = cast('marcus', 'marcus', 'det_school', 'door', { act: dadAtDoor }); await dad.walkSpot('by_door'); dad.faceTo(pl);
    if (r.id === 'book') pl.carry = null;
    ui.caption('Dad is at the classroom door.', 4000);
  }
  async function dadAtDoor(a) {
    const f = F(); a.faceTo(pl);
    await say(a, 'Ready, Danny?');
    if (f.hasLetter === 'dad') { await G.fxFly('envelope', pl, a, 520); pl.carry = null; ui.caption('Dad slides the envelope inside his coat and pats the pocket.', 3600); await G.wait(900); }
    const r = await choose([{ id: 'river', t: 'Can we go by the river first?' }, { id: 'wait', t: 'One minute, Dad.' }]);
    if (r.id === 'wait') { await say(a, 'I’m right here.'); return; }
    await say(a, 'One more Saturday’s worth. Come on.');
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
    if (!s.flags.detHomeSeen) { s.flags.detHomeSeen = true; ui.caption('Home. Most of it is in boxes.<small>Mom and Dad are at the table with Miss Hale’s letter.</small>', 6500); }
  };
  /* who Daniel walked up to answers him: Mom, Dad, or the table itself */
  async function parents(a) {
    const f = F(), mom = W.actor('ruth'), dad = W.actor('marcus'), who = a && a.id;
    if (f.keptLetter) {
      if (who === 'marcus') { dad.faceTo(pl); await say(dad, f.dadBox ? 'Take one more look out of the window, if you like. I always do.' : 'One box rides in the car with us. Put your notebook in it when you’re ready.'); f.dadBox = true; return; }
      if (who === 'ruth') { mom.faceTo(pl); await say(mom, f.letterPlace === 'book' ? 'Your picture book is on top, with her letter inside. The box is by the door.' : 'The album is packed, with her letter on its own page. The box is by the door.'); return; }
      await think(f.letterPlace === 'book' ? 'The table is bare. The letter is inside my picture book now.' : 'The table is bare. The letter is in the album, with “Detroit” written under it.'); return;
    }
    (who === 'marcus' ? dad : mom).faceTo(pl);
    if (who === 'marcus') await say(dad, 'Come and look, Danny. Your teacher wrote us a letter.');
    await say(mom, 'Miss Hale took the time to write about you, Danny. Before the move.');
    await say(dad, 'She says you ask a question and then wait for the answer. That is rarer than she knows.');
    await say(mom, 'Where shall we keep it?');
    const r = await choose([{ id: 'book', t: 'Inside my picture book.' }, { id: 'album', t: 'In the family album.' }]);
    f.keptLetter = true; f.letterPlace = r.id;
    ui.caption(r.id === 'book' ? 'Later, that book will open straight to her envelope.' : 'Dad writes “Detroit” underneath the envelope.', 4600);
    L.event('memory', r.id === 'book' ? 'My teacher’s farewell letter came with us from Detroit.' : 'The family album holds my teacher’s letter from Detroit.', { person: 'hale' });
    L.remembers('ruth', 'letter', 'She read Miss Hale’s letter aloud at the table before the move.');
    await G.wait(1200);
    await say(dad, 'One box rides in the car with us. Put your notebook in it when you’re ready.'); f.dadBox = true;
  }
  async function boxCar() {
    const f = F();
    if (!f.keptLetter) { await think('The box for the car. Mom and Dad are still reading at the table.'); return; }
    const r = await ui.card(`${tagLived}<h2>Put the notebook in the box, and go?</h2><p>The last moving box is ready. The family is going to the Chicago area.</p><p class="fine">You can stay in the house a little longer first.</p>`, [{ id: 'go', label: 'Go · Maple Street, four winters on' }, { id: 'stay', label: 'Stay a little longer' }]);
    if (r !== 'go') return;
    L.event('memory', 'We left Detroit with one box in the car: the notebook, and Miss Hale’s letter.', {});
    await ui.fade(true, 800); await G.startChicago({});
  }
  G.leadFns.detroitHome = function () {
    const f = F(), part = f.detPart, at = (map, id, h) => { const e = W.maps[map].spots['@' + id]; return { map, x: e.x + e.w / 2, y: e.y + e.h, h: h || e.h + 14 }; };
    if (part === 'school') return [f.hasLetter ? { main: true, text: 'Dad is at the classroom door.', at: G.atActor('marcus') } : { main: true, text: 'Miss Hale is holding something out.', at: G.atActor('hale') }].concat(f.zipper || f.hasLetter ? [] : [{ text: 'A boy by the hooks is fighting his zipper.', at: G.atActor('kidz') }]);
    if (part === 'home') return [f.keptLetter ? { main: true, text: 'Put the notebook in the box by the door.', at: at('det_home', 'box_car') } : { main: true, text: 'Mom and Dad are reading the letter at the table.', at: G.atActor('ruth') }];
    return null;
  };

  /* ================= MAPLE STREET, NEAR CHICAGO ================= */
  const CHI = { 1: { age: 10, name: 'Fifth grade' }, 2: { age: 11, name: 'A year later' }, 3: { age: 17, name: 'Senior year' } };
  G.seasonFns.chicago = () => { const a = G.act('chicago'); return a ? CHI[a].name + ' · ' : ''; };
  function chiDress() {
    const s = S(), a = G.act('chicago'), f = s.flags, st = W.maps.chi_street, sc = W.maps.chi_school, home = W.maps.chi_home;
    N.clear();
    show(st, 'van', a === 2); st.spots['@ball'].hidden = true;
    show(sc, 'stack', a === 3); for (const c of sc.chairs) c.hidden = a !== 3 || !!c.done;
    show(home, 'box', a === 1);
    home.setSprite(home.spots['@table'], G.prop('dtable', a === 3 ? { letter: true } : { bag: true }));
    const eliDoor = st.warps.find(w => w.id === 'eli'); eliDoor.when = () => G.act('chicago') === 1 && !!F().invited; eliDoor.blocked = () => think(G.act('chicago') === 1 ? 'Eli’s house. I don’t know him yet.' : f.friendMoved || G.act('chicago') > 2 ? 'A different doormat lies on the step. Eli really has moved.' : 'The boxes are stacked inside Eli’s door.');
    const mom = cast('ruth', a === 3 ? 'ruth50' : 'ruth', 'chi_home', 'mom', { act: momKitchen });
    if (a === 1) {
      cast('brandt', 'brandt', 'chi_school', 'teacher_board', { unknown: 'The teacher', act: brandtTalk });
      if (!f.invited) { cast('eli', 'eli', 'chi_school', 'hook_e', { unknown: 'A boy from the back row', act: eliInvite }); cast('kid1', 'kid1', 'chi_school', 'hook_k', {}); cast('kid2', 'kid2', 'chi_school', 'mid', {}); }
      else { cast('eli', 'eli', 'chi_eli', 'eli', { act: eliGame, sit: 'down' }); cast('kid1', 'kid1', 'chi_eli', 'k1', { sit: 'down' }); cast('kid2', 'kid2', 'chi_eli', 'k2', { sit: 'up' }); }
    } else if (a === 2) {
      if (!f.friendMoved) { cast('eli', 'eli', 'chi_street', 'court_e', { act: eliCourt }); st.spots['@ball'].hidden = false; }
    } else {
      cast('brandt', 'brandt', 'chi_school', 'teacher', { act: brandtTalk });
      if (!f.teenPlan) cast('dev', 'dev', 'chi_school', 'by_door', { unknown: 'A classmate', act: devAsk });
      else if (!f.chicagoWelcome) { cast('dev', 'dev', 'chi_street', 'court_e', { act: devCourt }); cast('teen1', 'teen1', 'chi_street', 'fence_a', {}); cast('teen2', 'teen2', 'chi_street', 'fence_b', {}); }
      cast('marcus', 'marcus50', 'chi_home', 'dad', { act: momKitchen });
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
      await G.chapterCard('chicago', 'Four winters after the move. Fifth grade at Maple Street School, and the last bell has just gone.', s.entry === 'chicago' ? `<div class="box"><h3><span class="tag given">given</span> Daniel arrives with</h3><ul><li>Detroit, the river and Miss Hale’s letter, in his notebook</li></ul></div>` : '');
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> notebook · <kbd>P</kbd> pause', 12000);
    }
  };
  async function chiNext() {
    const s = S(), a = G.act('chicago');
    const ok = await turnPage(a === 1 ? 'the next year · age 11' : 'senior year · age 17', a === 1 ? 'A year of afternoons at Eli’s house goes by.' : 'Six years pass on Maple Street. Daniel grows into the years before university.', async () => {
      s.acts.chicago = a + 1; s.age = CHI[a + 1].age; G.dressDaniel(); s.clock.day = 1; s.clock.min = a === 1 ? 15 * 60 + 30 : 15 * 60 + 10;
      L.event('memory', a === 1 ? 'A year of afternoons on Eli’s floor. Then a van came to his street.' : 'The years before university, on Maple Street.', {});
      if (a === 2) L.promise('brandt_room', { to: 'brandt', what: 'put the meeting room back in order after school', day: s.clock.day });
      chiDress();
      await W.go(a === 1 ? 'chi_street' : 'chi_school', a === 1 ? 'from_home' : 'mid', { nofade: true });
      await ui.fade(false, 600);
      await ui.card(a === 1 ? `${tagLived}<h1>Maple Street · age 11</h1><p>There is a moving van outside Eli’s house. The boys have one more afternoon at the court.</p>` : `${tagLived}<h1>Maple Street · age 17</h1><p>After the last bell. Daniel promised Mr. Brandt he would put the meeting room back in order: four chairs to fold and stack.</p>`);
    });
    return ok;
  }
  // --- fifth grade ---
  async function brandtTalk(a) {
    const f = F(), first = L.meet('brandt', 'at Maple Street School'); a.faceTo(pl);
    if (G.act('chicago') === 1) { await say(a, first ? 'Daniel. You found your hook on the first morning and never lost it.' : 'Go on. They are waiting for you.'); if (first) L.learn('brandt', 'He remembers which coat hook Daniel chose on his first morning.'); return; }
    const p = S().promises.brandt_room;
    if (p && p.status === 'open') { await say(a, f.chairs >= 4 ? 'That’s all four. You said you would.' : 'Four chairs, and the room is the janitor’s friend again.'); if (f.chairs >= 4) await roomDone(a); return; }
    await say(a, 'Cedar Bluff is lucky. Write to us.');
  }
  async function eliInvite(a) {
    const f = F(); a.faceTo(pl);
    await say(a, 'I’m having people over. My house. You too.');
    ui.caption('He draws the same street corner on each scrap of paper.', 4200);
    await G.fxFly('paper', a, pl, 560);
    const r = await choose([{ id: 'yes', t: 'Thanks. I’ll come.' }, { id: 'why', t: 'Me? I hardly know anybody.' }]);
    if (r.id === 'why') await say(a, 'That’s why. I was new last year. I’m Eli.'); else await say(a, 'I’m Eli. It’s the green-blue house.');
    f.invited = true; if (G.v11 && G.v11.keep) G.v11.keep('slip'); else L.item('slip');
    const sp = S().people.eli; if (sp && sp.origin === 'given') delete S().people.eli;
    L.meet('eli', 'at the coat hooks in fifth grade');
    L.learn('eli', 'He knows what it feels like to be left out, so he invites everyone.');
    L.event('memory', 'In fifth grade a boy who remembered being left out invited several of us over.', { person: 'eli' });
    ui.caption('Daniel waits until everyone has a slip. They set off from school together.', 4600);
    await ui.fade(true, 500);
    chiDress(); await W.go('chi_street', 'school_gate', { nofade: true });
    const e = cast('eli_walk', 'eli', 'chi_street', 'walk_a', { speed: 44 }), k1 = cast('k1_walk', 'kid1', 'chi_street', 'walk_b', { speed: 40 }), k2 = cast('k2_walk', 'kid2', 'chi_street', 'walk_c', { speed: 42 });
    await ui.fade(false, 500);
    for (const k of [e, k1, k2]) k.walkSpot('eli_door').then(() => { k.map = 'limbo'; });
    ui.caption('The others run ahead to the green-blue house, past home.', 5000);
  }
  G.trig('eli_floor', () => G.act('chicago') === 1 && F().invited && !F().friendGame && W.map.id === 'chi_eli', async () => {
    const e = W.actor('eli');
    ui.caption('Eli has left a space on the floor beside a game in a biscuit tin.', 4200);
    await pl.walkSpot('d_floor'); pl.sit = 'down';
    await eliGame(e);
  }, { ch: 'chicago' });
  async function eliGame(a) {
    const f = F();
    if (f.friendGame) { await say(a, 'Same time Thursday?'); return; }
    await say(a, 'Sit there. I’ll deal you in.');
    const r = await choose([{ id: 'shown', t: 'Can you show me one turn first?' }, { id: 'together', t: 'Let’s take the first turn together.' }]);
    ui.caption(r.id === 'shown' ? 'Eli plays a round slowly, then puts the pieces back. “Your go.”' : 'They move the piece together. Next turn Daniel reaches for it himself.', 4600); await G.wait(1800);
    for (; ;) {
      const k = await ui.ask(`<div class="step">The tin game · Daniel’s turn</div><div class="teach"><span class="who">Eli</span>A counter moves one square, or hops over one of mine. Get yours across.</div>`, [{ t: 'The red counter by the edge: it can hop' }, { t: 'The red counter in the corner: it is boxed in' }, { t: 'Move one of Eli’s blue counters' }]);
      ui.closePanel();
      if (k === 0) break;
      await say(a, k === 1 ? 'That one’s boxed in. Look for a hop.' : 'Those are mine!');
    }
    pl.hop = 1; G.emote(a, 'warm', 1200); await say(a, 'You got it. Again?');
    f.friendGame = r.id;
    if (r.id === 'shown') { L.trait('patience', 3, 'Asked to be shown one turn before playing', 'Eli’s tin game'); G.v11.gain('learning', 1, 'Asked to be shown one turn, then played', 'tin'); }
    L.trust('eli', 6, 'Daniel came when he was invited, and stayed to play');
    L.remembers('eli', 'game', 'Daniel learned the tin game on his floor.');
    L.event('memory', 'Eli taught me the game he keeps in a biscuit tin.', { person: 'eli' });
    await G.pass(70, 'They play until the street lamps come on.'); pl.sit = null;
    await say(a, 'Same time Thursday?');
  }
  async function momKitchen(a) {
    const f = F(), act = G.act('chicago'), mom = W.actor('ruth'); mom.faceTo(pl);
    if (act === 1) {
      if (!f.invited) { await say(mom, 'Home already? The box marked “school” is still by the door.'); return; }
      if (!f.friendGame) { await say(mom, 'Somebody invited you? Then what are you doing here? Go on.'); return; }
      if (!f.momHeard) {
        f.momHeard = true;
        await say(mom, 'How was it?');
        const r = await choose([{ id: 'eli', t: 'A boy named Eli invited everybody.' }, { id: 'game', t: 'I learned a game that lives in a tin.' }]);
        await say(mom, r.id === 'eli' ? 'Everybody. I like him already.' : 'Then you’ll have to teach me.');
        L.remembers('ruth', 'eli', 'Daniel came home from Eli’s house with something to tell.');
      }
      await say(mom, 'Pack tomorrow’s snack before you forget.'); return;
    }
    if (act === 2) { await say(mom, f.friendMoved ? 'A good friend. You’ll know how to be one now.' : 'The van came this morning. Go and find him, Danny.'); return; }
    // age 17: the university envelope
    if (!f.chicagoWelcome) { await say(mom, 'There’s an envelope from Cedar Bluff on the table. It will keep until you’re done at school.'); return; }
    if (!f.collegeNotebook) {
      await say(mom, 'Cedar Bluff sent your room assignment. Which things will you carry yourself?');
      const r = await choose([{ id: 'notebook', t: 'The notebook goes in the first bag.' }, { id: 'all', t: 'All of it, if I have to.' }]);
      await say(mom, r.id === 'notebook' ? 'Of course it does.' : 'Start with the notebook.');
      f.collegeNotebook = true;
      await say(W.actor('marcus'), 'I’ll drive. You navigate, like the river.');
      L.event('memory', 'A room assignment came from Cedar Bluff University. The notebook went in the first bag.', {});
      return;
    }
    const r = await ui.card(`${tagLived}<h2>Leave for Cedar Bluff University?</h2><p>His university place is waiting. Daniel can spend another afternoon on Maple Street before he goes.</p>`, [{ id: 'go', label: 'Go · Cedar Bluff, age 18' }, { id: 'stay', label: 'Stay a little longer' }]);
    if (r !== 'go') return;
    await ui.fade(true, 800); await G.startUniversity({});
  }
  async function kitchenTable() {
    const f = F(), act = G.act('chicago');
    if (act === 1) {
      if (!f.friendGame) { await think('An empty lunch bag beside the fruit bowl.'); return; }
      if (!f.chicagoErrand) { f.chicagoErrand = true; ui.caption('Daniel folds the top over twice and leaves it by the door.', 3600); await G.wait(1200); if (G.v11 && G.v11.pocketMoney) await G.v11.pocketMoney(); }   // v1.1 (child review): pocket money
      await chiNext(); return;
    }
    if (act === 2) { if (!f.friendMoved) { await think('Eli is at the court. The van goes tomorrow.'); return; } await chiNext(); return; }
    await think(f.collegeNotebook ? 'The envelope from Cedar Bluff, opened and read twice.' : 'A thick envelope with a university crest.');
  }
  // --- a year later: the van ---
  async function eliCourt(a) {
    const f = F(), st = W.maps.chi_street; a.faceTo(pl);
    if (f.friendMoved) return;
    await say(a, 'We go tomorrow. Dad’s job.');
    st.spots['@ball'].hidden = true; await G.fxFly('ball', a, pl, 520); pl.carry = 'ball';
    const r = await choose([{ id: 'play', t: 'Then we play until your father calls.' }, { id: 'walk', t: 'One game. Then I’ll walk you back.' }]);
    pl.carry = null; await G.fxFly('ball', pl, { x: st.spots['@hoop'].x + 9, y: st.spots['@hoop'].y + 22 }, 620, 26); G.sfx('rim');
    ui.caption('The ball comes back off the board and bounces twice.', 3200); await G.wait(900);
    await G.fxFly('ball', a, { x: st.spots['@hoop'].x + 9, y: st.spots['@hoop'].y + 22 }, 620, 26); G.sfx('rim');
    await G.pass(55, 'They play until the light goes orange.');
    const dad = cast('eliDad', 'eliDad', 'chi_street', 'eli_dad', { unknown: 'Eli’s father' });
    await say(dad, 'Eli! Supper!', { who: 'Eli’s father, from the door' });
    if (r.id === 'walk') { f.eliWalk = true; ui.caption('They talk about the game all the way to the van.', 4000); await Promise.all([a.walkSpot('eli_door'), pl.walkTo(st.spots.eli_door.x - 18, st.spots.eli_door.y + 10)]); a.faceTo(pl); pl.faceTo(a); L.trait('mercy', 3, 'Walked Eli back to the van on his last afternoon', 'The last afternoon'); }
    else { ui.caption('They leave the ball under Daniel’s arm.', 3600); pl.carry = 'ball'; }
    await say(a, 'Keep the tin. You know the rules now.');
    await G.fxFly('tin', a, pl, 560); if (G.v11 && G.v11.keep) G.v11.keep('tin'); else L.item('tin');
    const r2 = await choose([{ id: 'thanks', t: 'You asked me over when I didn’t know anyone.' }, { id: 'write', t: 'Write me where you end up.' }]);
    await say(a, r2.id === 'thanks' ? 'Do it for somebody. That’s the rule that isn’t in the tin.' : 'I will. Do it for somebody else, too.');
    f.friendMoved = true; pl.carry = null;
    L.learn('eli', 'His family moved away when the boys were eleven.');
    L.remembers('eli', 'tin', 'He left Daniel the tin game on his last afternoon on Maple Street.');
    L.event('memory', 'Eli moved away. He left me the tin, and no quarrel.', { person: 'eli' });
    await a.walkSpot('eli_door'); a.map = 'limbo'; dad.map = 'limbo';
    ui.caption('Tomorrow the van will be gone.', 4000);
  }
  // --- seventeen: two plans after school ---
  async function devAsk(a) {
    const f = F(); a.faceTo(pl); L.meet('dev', 'at the classroom door');
    await say(a, 'Court? We’re one short.');
    const r = await choose([{ id: 'later', t: 'When the room’s done. Save me a place.' }, { id: 'tomorrow', t: 'I can come tomorrow after class.' }]);
    f.teenPlan = r.id;
    await say(a, r.id === 'later' ? 'I’ll hold it. Don’t take all day.' : 'Tomorrow, then. After class.');
    L.remembers('dev', 'plan', r.id === 'later' ? 'Daniel said he would come once the room was done.' : 'Daniel said he would come the next day.');
    await a.walkSpot('door'); chiDress();
  }
  async function chairAct(e) {
    const f = F();
    if (pl.carry) { await think('One at a time.', 1200); return; }
    e.hidden = true; e.done = true; pl.carry = G.prop('foldchair');
  }
  async function stackAct() {
    const f = F();
    if (!pl.carry) { await think(f.chairs >= 4 ? 'Four chairs, stacked square.' : 'The stack by the wall. ' + (4 - (f.chairs || 0)) + ' still out.'); return; }
    pl.carry = null; pl.hop = 1; f.chairs = (f.chairs || 0) + 1;
    const sc = W.maps.chi_school; sc.setSprite(sc.spots['@stack'], G.prop('chairstack', { n: 4 + f.chairs }));
    if (f.chairs >= 4) ui.caption('The last chair. Mr. Brandt is at his desk.', 4000);
  }
  async function roomDone(a) {
    const f = F();
    L.promiseSet('brandt_room', 'kept');
    L.trait('truthfulness', 3, 'Put the meeting room back in order as he had promised', 'Two plans after school');
    L.trust('brandt', 6, 'Daniel did what he said he would'); G.v11.gain('craftsmanship', 1, 'Stacked the meeting-room chairs square', 'chairs');
    if (f.teenPlan === 'tomorrow') { await G.pass(Math.max(30, 1440 + 930 - now()), 'The next afternoon.'); }
    ui.caption('Dev is at the court.', 4000);
  }
  async function devCourt(a) {
    const f = F(), p = S().promises.brandt_room; a.faceTo(pl);
    if (p && p.status === 'open') { await say(a, 'Thought you had chairs to stack.'); return; }
    await say(a, f.teenPlan === 'tomorrow' ? 'Told you I’d be here.' : 'Saved your place.');
    await G.v11.devPlace(a);   // v1.1: why Dev saves a place
    ui.caption('Two other kids are waiting at the fence.', 3600);
    const r = await choose([{ id: 'room', t: 'Four’s better. Come on, you two.' }, { id: 'us', t: 'Just us today.' }]);
    if (r.id === 'room') {
      const t1 = W.actor('teen1'), t2 = W.actor('teen2'); t1.walkSpot('court_d'); await t2.walkSpot('court');
      ui.caption('Dev passes the ball out to the fence. Daniel remembers the boy who invited a whole group over in fifth grade.', 6000);
      L.trait('generosity', 3, 'Made room on the court for two who were waiting at the fence', 'The place he saved'); G.v11.gain('communication', 1, 'Made room on the court for two more', 'fence');
      L.event('memory', 'Made room at the court for two more. Eli would have.', { person: 'eli' });
    } else await say(a, 'Your call.');
    f.chicagoWelcome = r.id; L.remembers('dev', 'court', r.id === 'room' ? 'Daniel waved the kids at the fence onto the court.' : 'He and Daniel played one on one.');
    await G.v11.devShot(a);
    await G.pass(50, 'They play until supper.');
    ui.caption('There is an envelope from Cedar Bluff at home.', 4500);
  }
  G.leadFns.chicago = function () {
    const f = F(), a = G.act('chicago'), cur = W.map.id, out = [];
    const DOOR = { chi_school: 'from_school', chi_home: 'from_home', chi_eli: 'from_eli' };
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'chi_street') { const s = W.maps.chi_street.spots[DOOR[map]]; return { map: cur, x: s.x, y: s.y - 8, h: 48 }; } const s = W.maps[cur].spots.door; return { map: cur, x: s.x, y: s.y + 12, h: 16 }; };
    const who = id => { const x = W.actor(id); return x && W.maps[x.map] ? at(x.map, x.x, x.y, 40) : null; };
    const prop = (map, id) => { const e = W.maps[map].spots['@' + id]; return at(map, e.x + e.w / 2, e.y + e.h, e.h + 14); };
    const table = prop('chi_home', 'table');
    if (a === 1) {
      if (!f.invited) out.push({ main: true, text: 'A boy by the coat hooks is handing out slips of paper.', at: who('eli') });
      else if (!f.friendGame) out.push({ main: true, text: 'Eli’s house is the green-blue one, two doors past home.', at: at('chi_eli', 0, 0) });
      else if (!f.momHeard) out.push({ main: true, text: 'Go home. Mom will want to hear.', at: who('ruth') });
      else out.push({ main: true, text: 'Pack tomorrow’s snack at the kitchen table, and turn the page when you are ready.', at: table });
    } else if (a === 2) {
      if (!f.friendMoved) out.push({ main: true, text: 'Eli is at the court across the street.', at: who('eli') });
      else out.push({ main: true, text: 'At the kitchen table, turn the page when you are ready.', small: 'Mom is home.', at: table });
    } else {
      const p = S().promises.brandt_room;
      if (!f.teenPlan) out.push({ main: true, text: 'Dev is waiting at the classroom door.', at: who('dev') });
      else if (p && p.status === 'open') out.push((f.chairs || 0) >= 4 ? { main: true, text: 'Tell Mr. Brandt the room is ready.', at: who('brandt') } : { main: true, text: pl.carry ? 'Carry the chair to the stack by the wall.' : 'Fold the chairs and stack them: ' + (4 - (f.chairs || 0)) + ' to go.', at: pl.carry ? prop('chi_school', 'stack') : (() => { const c = W.maps.chi_school.chairs.find(x => !x.hidden); return c ? at('chi_school', c.x + 5, c.y + 14, 26) : null; })() });
      else if (!f.chicagoWelcome) out.push({ main: true, text: 'Dev kept a place at the court.', at: who('dev') });
      else out.push({ main: true, text: f.collegeNotebook ? 'Tell Mom when you are ready to leave for Cedar Bluff.' : 'An envelope from the university is at home.', at: who('ruth') });
    }
    return out;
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
      cast('cam', 'cam', 'uni_campus', 'terr_cam', { unknown: 'A classmate with two lunches', act: camLunch, sit: 'down' });
      cast('stu1', 'stu1', 'uni_campus', 'terr_x1', { sit: 'down' }); cast('stu3', 'stu3', 'uni_campus', 'terr_x2', { sit: 'down' }); cast('stu2', 'stu2', 'uni_campus', 'terr_x3', { sit: 'down' });
      if (!f.jonahHelped) cast('jonah', 'jonah', 'uni_campus', 'jonah', { unknown: 'A first-year with boxes', act: jonahTalk }).carry = G.prop('boxes', { n: 1 });
    } else if (a === 2) {
      cast('stu1', 'stu1', 'uni_campus', 'terr_x1', { sit: 'down' }); cast('stu2', 'stu2', 'uni_campus', 'terr_x4', { sit: 'down' });
    } else if (a === 3) {
      cast('stu3', 'stu3', 'uni_campus', 'terr_x3', { sit: 'down' });
      if (f.jonahHelped) cast('jonah', 'jonah', 'uni_campus', 'quad', { act: jonahTalk });
    } else {
      cast('ruth', 'ruth50', 'uni_campus', 'mom_seat', { act: momGrad, sit: 'up' }); cast('marcus', 'marcus50', 'uni_campus', 'dad_seat', { act: momGrad, sit: 'up' });
      cast('cam', 'cam', 'uni_campus', 'cam_seat', { act: camGrad, sit: 'up' }); cast('stu1', 'stu1', 'uni_campus', 'g1', { sit: 'up' }); cast('stu2', 'stu2', 'uni_campus', 'g2', { sit: 'up' }); cast('stu3', 'stu3', 'uni_campus', 'g3', { sit: 'up' });
      cast('dean', 'dean', 'uni_campus', 'dean', { unknown: 'The dean', act: deanTalk });
    }
    if (G.v11) G.v11.uniDress();
  }
  G.startUniversity = async function (o) {
    const s = S(); o = o || {};
    G.setChapter('university');
    const first = !s.acts.university;
    if (first) { s.acts.university = 1; s.clock.day = 1; s.clock.min = 16 * 60 + 10; }
    s.age = UNI[s.acts.university].age; G.dressDaniel(); G.clockHold = false;
    uniDress();
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'university' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true });
    else await W.go('uni_campus', 'arrive', { nofade: true });
    await ui.fade(false, 600);
    if (!s.flags.phone) { s.flags.phone = true; await ui.card(`<p style="margin:0"><span class="tag earned">one record</span></p><h1>Age 18 · the first phone</h1><p>Daniel copies his notebook into his first phone. Nothing is lost: the river, Dad, the question, Eli’s tin are all there.</p><p>From here <b>J</b> opens the phone. The same pages, the same history. The paper notebook travels with him.</p>`); }
    if (!s.flags.uniCard) {
      s.flags.uniCard = true;
      await G.chapterCard('university', 'Daniel finds his room key in the folded university envelope. The campus library is still open.', s.entry === 'university' ? `<div class="box"><h3><span class="tag given">given</span> Daniel arrives with</h3><ul><li>Detroit and Maple Street, in the phone and the old notebook</li></ul></div>` : '');
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
    }
    if (o.load && G.act('university') === 2 && !s.flags.unionDone) await unionNight();   // reopened before that evening was over: it is played again, or the lunch after it never comes
  };
  async function uniNext() {
    const s = S(), a = G.act('university');
    const T2 = { 1: ['the third year · age 20', 'Two years of lectures and lunches on the terrace go by.'], 2: ['the final year · age 21', 'A year passes. The tables on the terrace stay the way they were left.'], 3: ['graduation day · age 22', 'The last examinations are written. The programmes are printed.'] }[a];
    return turnPage(T2[0], T2[1], async () => {
      s.acts.university = a + 1; s.age = UNI[a + 1].age; s.clock.day = 1; s.clock.min = a === 1 ? 20 * 60 + 30 : a === 2 ? 17 * 60 + 40 : 10 * 60 + 20;
      L.event('memory', a === 1 ? 'Two years at Cedar Bluff: the seat by the lamp, lunch with Cam.' : a === 2 ? 'Another year. The terrace tables stayed apart.' : 'The last examinations at Cedar Bluff.', {});
      uniDress();
      await W.go('uni_campus', a === 1 ? 'union_out' : a === 2 ? 'from_library' : 'grad_wait', { nofade: true });
      await ui.fade(false, 600);
      await ui.card(a === 1 ? `${tagLived}<h1>Cedar Bluff · age 20</h1><p>Evening. Daniel has stepped out of a noisy gathering at the student union. He would like a little air.</p>` : a === 2 ? `${tagLived}<h1>Cedar Bluff · age 21</h1><p>After Bible study, Daniel walks back toward his chair by the lamp. He grew up in a Christian family and takes these questions seriously.</p>` : `${tagLived}<h1>Cedar Bluff · graduation day · age 22</h1><p>On the quad the programmes are stacked beneath the clock. His mother has circled his name. There will be cake at church after the ceremony.</p>`);
      if (a === 1) await unionNight();
    });
  }
  // --- first year ---
  async function pryceTalk(a) {
    const first = L.meet('pryce', 'at the desk of the campus library'); a.faceTo(pl);
    await say(a, first ? 'Pryce. The table by the lamp faces away from the aisle. People who need quiet find it.' : G.act('university') >= 3 ? 'Your lamp’s been waiting.' : 'Quiet hours until nine.');
    if (first) L.learn('pryce', 'He keeps one table by the lamp for people who need quiet.');
  }
  async function seat() {
    const f = F(), a = G.act('university');
    await pl.walkSpot('seat'); pl.sit = 'up';
    try {
      if (a === 1 && !f.librarySeat) {
        const r = await choose([{ id: 'timer', t: 'Set a study timer and open the book', act: true }, { id: 'no', t: 'Not yet', act: true }]);
        if (r.id !== 'timer') return;
        await G.pass(50, 'One quiet interval. When the timer goes he writes the page number on his timetable.');
        f.librarySeat = true; L.event('memory', 'Found a library seat by the lamp, facing away from the aisle.', {}); G.v11.gain('learning', 1, 'Kept a study timer at the library seat', 'timer');
        return;
      }
      if (a === 3 && !f.campusQuestion) {
        await think('The empty lunch chair comes back to him.');
        const r = await choose([{ id: 'q', t: 'Why did the students who used to eat together end up at different tables?' }, { id: 'me', t: 'Why did I stay in my seat?' }], { label: 'Daniel writes the question in his notebook' });
        f.campusQuestion = r.id;
        L.event('memory', 'At university I kept wondering about my friend’s empty chair. I wrote: “' + r.t + '”', { person: 'cam' });
        await think('It stays on the page. Nobody here has an answer for it.');
        return;
      }
      const opts = [{ id: 'read', t: 'Read for one quiet interval', act: true }];
      const can = (a === 1 && f.librarySeat && f.campusFriend) || (a === 2 && f.campusMemory) || (a === 3 && f.campusQuestion);
      if (can) opts.push({ id: 'next', t: a === 3 ? 'Close the last book: graduation day' : 'Close the book on this year', act: true });
      opts.push({ id: 'no', t: 'Get up', act: true });
      const r = await choose(opts);
      if (r.id === 'read') await G.pass(50, 'He marks his place, then closes the book.');
      else if (r.id === 'next') { pl.sit = null; await uniNext(); }
    } finally { pl.sit = null; }
  }
  async function camLunch(a) {
    const f = F(); a.faceTo(pl);
    if (f.campusFriend) { await say(a, 'Stats at two. Don’t let me be late.'); return; }
    await say(a, 'They gave me two by mistake. Saved you a chair.');
    if (G.v11.devKnown()) await think(G.V11.dev.payoff, 2200);   // v1.1: the place Dev used to keep
    const r = await choose([{ id: 'sit', t: 'Take the chair he saved', act: true }, { id: 'no', t: 'Another day', act: true }]);
    if (r.id !== 'sit') { await say(a, 'It’ll be here.'); return; }
    await pl.walkSpot('terr_d'); pl.sit = 'down';
    L.meet('cam', 'on the lunch terrace at Cedar Bluff');
    await say(a, 'Cam. Same lecture as you, three rows back.');
    const r2 = await choose([{ id: 'where', t: 'Where are you rushing to after this?' }, { id: 'thanks', t: 'Daniel. Thanks for the chair.' }]);
    await say(a, r2.id === 'where' ? 'Statistics, across the quad, in nine minutes. Every day.' : 'Statistics in nine minutes. Walk me halfway.');
    f.campusFriend = true;
    L.learn('cam', 'He is always nine minutes from his next lecture.');
    L.remembers('cam', 'chair', 'He saved Daniel a chair on the terrace, and Daniel took it.');
    L.event('memory', 'A classmate named Cam saved me a chair on the terrace. We have started eating together after class.', { person: 'cam' });
    await G.pass(25, 'Lunch on the terrace.'); pl.sit = null;
  }
  async function jonahTalk(a) {
    const f = F(); a.faceTo(pl);
    if (!f.jonahHelped) {
      await say(a, 'Could you get the door? Third floor. I only have two hands.');
      const r = await choose([{ id: 'carry', t: 'Give me one of those. Which room?' }, { id: 'door', t: 'I’ve got the door.' }]);
      L.meet('jonah', 'at the door of Hollis Hall');
      if (r.id === 'carry') { await G.pass(15, 'Three flights, two trips.'); L.trait('generosity', 3, 'Carried a first-year’s boxes up three flights', 'Hollis Hall'); await say(a, 'Jonah. I owe you a coffee, or whatever you drink.'); L.remembers('jonah', 'boxes', 'Daniel carried his boxes up on his first day.'); }
      else { await say(a, 'Thanks. Jonah.'); L.remembers('jonah', 'door', 'Daniel held the door on his first day.'); }
      f.jonahHelped = r.id; a.carry = null; a.act = null; await a.walkSpot('hall_door'); a.map = 'limbo'; return;
    }
    await say(a, 'You graduate next year? Who do I ask things then?');
    const r = await choose([{ id: 'call', t: 'Call me. I’ll pick up.' }, { id: 'ask', t: 'What do you need to ask?' }]);
    await say(a, r.id === 'call' ? 'I will, you know.' : 'Everything. But not today.');
    L.learn('jonah', 'He keeps a list of things to ask and does not hurry them.'); a.act = null;
  }
  // --- third year: outside the union, and the empty chair ---
  async function unionNight() {
    const f = F();
    ui.caption('The phone lights up: “Come back. Everyone’s here.”', 5000); await G.wait(1200);
    const r = await choose([{ id: 'walk', t: 'Pocket the phone and walk the quad', act: true }, { id: 'text', t: 'Text back: “Heading home. See you Monday.”', act: true }]);
    f.unionNight = r.id;
    ui.caption(r.id === 'walk' ? 'The noise gets quieter as Daniel walks away from the union doors.' : 'He sends it, and the screen goes dark.', 4600);
    L.event('memory', 'Stepped out of a gathering at the union and did not go back in.', {});
    ui.caption('Sleep, then lunch tomorrow.<small>A terrace table or a bench will pass the time; the terrace is the paved square on the quad.</small>', 6000);
    f.unionDone = true;
  }
  // Lunch is served from half past eleven to three. Outside those hours a terrace table offers the wait, so the lead never points at nothing.
  const lunchDue = () => G.act('university') === 2 && F().unionDone && !F().campusMemory;
  const lunchOn = () => now() >= 690 && now() < 900;
  async function emptyChair() {
    const f = F();
    await think('Two tables that used to be one. Cam’s chair is empty.');
    ui.caption('After a racial incident on campus, students who once ate together have started sitting apart.', 6200); await G.wait(2600);
    const w = await choose([{ id: 'skin', t: 'I heard what they said about his skin. I should have spoken up.' }, { id: 'diff', t: 'They made fun of Cam for looking different. I wish I’d sat with him.' }], { label: 'Daniel, to himself' });
    const r = await choose([{ id: 'message', t: 'Write Cam a short message', act: true }, { id: 'chair', t: 'Sit at their table a while', act: true }]);
    f.campusMemory = r.id; f.campusWords = w.id;
    if (r.id === 'message') {
      ui.caption('He keeps it simple: “I miss our lunches. Would you like company?”', 5200); await G.wait(2400);
      const v = { x: pl.x + 18, y: pl.y - 1, look: null };
      ui.clearCaption();   // v1.1: Daniel's own message leaves the screen before Cam's question arrives
      await say(v, 'Maybe. What will you do next time it happens?', { who: 'Cam · a message, an hour later' });
      const a = await choose([{ id: 'say', t: 'Say something. Out loud.' }, { id: 'sit', t: 'I don’t know yet. But I’ll be sitting next to you.' }]);
      await say(v, a.id === 'say' ? 'Then save me a chair on Thursday.' : 'That’s a start. Thursday.', { who: 'Cam · a message' });
      L.remembers('cam', 'message', 'Daniel wrote to him after the tables split, and answered his question.');
    } else {
      await pl.walkSpot('terr_d'); pl.sit = 'down'; await G.pass(20, 'He remembers when both chairs were taken.'); pl.sit = null;
      L.remembers('cam', 'chair2', 'Daniel sat at their old table alone.');
    }
    L.event('memory', r.id === 'message' ? 'Wrote to Cam after the tables split. He asked what I would do next time.' : 'Sat at our old table. The question stays with me.', { person: 'cam' });
    L.trust('cam', r.id === 'message' ? 5 : 2, r.id === 'message' ? 'Daniel reached out, and answered honestly' : 'Daniel kept the table');
    await G.v11.afterEmptyChair();   // v1.1: Thursday, and Cam's side of the table
  }
  G.trig('empty_chair', () => lunchDue() && lunchOn() && W.map.id === 'uni_campus' && G.dist(pl.x, pl.y, W.map.spots.terr_side.x, W.map.spots.terr_side.y) < 46, emptyChair, { ch: 'university' });
  async function terraceTable() {
    if (!lunchDue()) return think(G.act('university') === 2 ? 'The seats are dry after a morning shower.' : 'Trays, coffee rings, somebody’s forgotten scarf.');
    if (!lunchOn()) {
      const m = now(), morning = m >= 360 && m < 690;
      await think(morning ? 'Too early. Lunch is from half past eleven.' : 'Chairs tipped against the tables. Lunch is from half past eleven.');
      const r = await choose([{ id: 'wait', t: morning ? 'Wait here until lunch' : 'Go back to Hollis Hall and sleep; come back for lunch', act: true }, { id: 'no', t: 'Not yet', act: true }]);
      if (r.id !== 'wait') return;
      await G.pass((m < 690 ? 690 - m : 1440 - m + 690) + 1, morning ? 'Half past eleven. Lunch on the terrace.' : 'He sleeps. Half past eleven: lunch on the terrace.');
    }
    await pl.walkSpot('terr_side');
    await emptyChair();
  }
  // --- graduation ---
  async function momGrad(a) {
    const f = F(), mom = W.actor('ruth'), dad = W.actor('marcus'), isDad = !!a && a.id === 'marcus';
    if (isDad && f.graduated) { await say(dad, 'I shouted. Your mother will tell you I shouted.'); await say(dad, 'Tell her when you’re ready to go. She has the keys and the cake.'); return; }
    if (isDad && f.programSeen) { await say(dad, 'Go on up. We’ll be the loud ones.'); return; }
    if (!isDad && f.programSeen && !f.graduated) { await say(mom, 'They will call the Ds soon. Go and stand by the stage.'); return; }
    if (isDad) await say(dad, 'Your mother has something for you.');
    if (f.graduated) {
      await say(mom, 'We have cake waiting at church. Then you can tell us about this job in Missouri.');
      const r = await ui.card(`${tagLived}<h2>Leave Cedar Bluff?</h2><p>The graduation programme is in his bag. His first job takes him to Bellwether, Missouri. His old library chair and the terrace are still here for a last visit.</p>`, [{ id: 'go', label: 'Go · Bellwether, age 22' }, { id: 'stay', label: 'One more walk round the quad' }]);
      if (r === 'go') { await ui.fade(true, 800); await G.startBellwether({}); }
      return;
    }
    await say(mom, 'Look. I circled your name so I wouldn’t lose it.');
    await G.fxFly('paper', mom, pl, 560); L.item('program');
    await G.v11.eliCard(mom);   // v1.1: a card from Eli came to the house
    await say(dad, 'Go on up. We’ll be the loud ones.');
    f.programSeen = true;
  }
  async function camGrad(a) { return G.v11.camGrad(a); }   // v1.1: the reunion, with what he remembers
  async function deanTalk(a) {
    const f = F(); if (f.graduated) { await say(a, 'Congratulations again.'); return; }
    await think('The steps are in the middle of the stage.');
  }
  G.trig('graduate', () => G.act('university') === 4 && !F().graduated && F().programSeen && W.map.id === 'uni_campus' && G.dist(pl.x, pl.y, W.map.spots.grad_wait.x, W.map.spots.grad_wait.y) < 26, async () => {
    const f = F(), dean = W.actor('dean'), mom = W.actor('ruth'), dad = W.actor('marcus'), c = W.maps.uni_campus;
    await say(dean, 'Daniel…', { who: 'The dean, reading from the list' });
    c.grid.rect(c.spots.stage_d.x - 24, c.spots.stage_d.y - 12, 48, 30, 0);
    await pl.walkTo(c.spots.stage_d.x, c.spots.stage_d.y, { straight: true }); pl.dir = 'down';
    await G.fxFly('paper', dean, pl, 600); pl.hop = 1;
    for (const p of [mom, dad]) { p.sit = null; p.hop = 1; G.emote(p, 'warm', 1800); }
    ui.caption('He keeps the programme and walks across the stage.', 5000); await G.wait(2600);
    f.graduated = true;
    L.event('memory', 'Graduated from Cedar Bluff University. Mom had circled my name in the programme.', { person: 'ruth' });
    L.remembers('ruth', 'graduation', 'She circled his name in the programme and stood when it was read.');
    L.remembers('marcus', 'graduation', 'He was one of the loud ones at graduation.');
    await pl.walkTo(c.spots.after.x, c.spots.after.y, { straight: true });
    ui.caption('Mom and Dad are waiting by the seats.', 4000);
  }, { ch: 'university' });
  G.leadFns.university = function () {
    const f = F(), a = G.act('university'), cur = W.map.id, out = [];
    const at = (map, x, y, h) => { if (cur === map) return { map, x, y, h: h || 34 }; if (cur === 'uni_campus') { const s = W.maps.uni_campus.spots.from_library; return { map: cur, x: s.x, y: s.y - 8, h: 48 }; } const s = W.maps[cur].spots.door; return { map: cur, x: s.x, y: s.y + 12, h: 16 }; };
    const who = id => { const x = W.actor(id); return x && W.maps[x.map] ? at(x.map, x.x, x.y, 40) : null; };
    const sp = (map, n, h) => { const s = W.maps[map].spots[n]; return at(map, s.x, s.y, h); };
    const seatAt = (() => { const e = W.maps.uni_library.spots['@seat']; return at('uni_library', e.x + e.w / 2, e.y + e.h, e.h + 14); })();
    if (a === 1) {
      if (!f.librarySeat) out.push({ main: true, text: 'The campus library is still open. Find a seat.', at: seatAt });
      else if (!f.campusFriend) out.push({ main: true, text: 'A classmate on the terrace has two lunches.', at: who('cam') });
      else out.push({ main: true, text: 'When you are ready, close the book on this year at the seat by the lamp.', at: seatAt });
      if (!f.jonahHelped) out.push({ text: 'Someone is struggling with boxes at Hollis Hall.', at: who('jonah') });
    } else if (a === 2) {
      if (!f.campusMemory) out.push({ main: true, text: now() >= 690 && now() < 900 ? 'Lunch on the terrace.' : 'Lunch is on the terrace from half past eleven.', small: now() >= 690 && now() < 900 ? '' : 'Press R to rest until then, or wait at a table there.', at: sp('uni_campus', 'terr_side'), when: { min: 690, until: 900, label: 'lunch on the terrace' } });
      else out.push(G.v11.uniLead(who) || { main: true, text: 'When you are ready, close the book on this year at the seat by the lamp.', at: seatAt });
    } else if (a === 3) {
      out.push(f.campusQuestion ? { main: true, text: 'When you are ready: graduation day, from the seat by the lamp.', at: seatAt } : { main: true, text: 'Go back to the usual seat.', at: seatAt });
    } else {
      if (!f.programSeen) out.push({ main: true, text: 'Mom and Dad are in the second block of seats.', at: who('ruth') });
      else if (!f.graduated) out.push({ main: true, text: 'Wait at the foot of the stage for your name.', at: sp('uni_campus', 'grad_wait') });
      else out.push({ main: true, text: 'Tell Mom when you are ready to leave.', at: who('ruth') });
      const g = G.v11.gradLead(who); if (g) out.push(g);
    }
    return out;
  };

  { const river = G.leadFns.detroit; G.leadFns.detroit = () => G.leadFns.detroitHome() || river(); }

  /* ---------- wiring ---------- */
  G.growingInit = function () {
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    const dh = W.maps.det_home, ds = W.maps.det_school, st = W.maps.chi_street, sc = W.maps.chi_school, ch = W.maps.chi_home, el = W.maps.chi_eli, uc = W.maps.uni_campus, ul = W.maps.uni_library;
    set(dh, 'box_car', 'The box for the car', boxCar, 18); set(dh, 'table', () => F().keptLetter ? 'The table' : 'The letter on the table', () => parents(), 18);
    set(dh, 'armchair', 'Dad’s chair by the window', () => think('Dad lifts Daniel to the window to watch a truck turn the corner.'));
    set(dh, 'box_a', 'Boxes', () => think('Plates, wrapped in newspaper.'));
    set(ds, 'board', 'The board', () => think('“Goodbye and good luck, Daniel!” in three colours of chalk.'));
    set(sc, 'board', 'The board', () => think(G.act('chicago') === 3 ? 'Meeting notes, half wiped.' : 'Fractions. One whole, four friends.'));
    set(sc, 'stack', 'Stack of chairs', stackAct, 18);
    for (const c of sc.chairs) { c.label = 'Fold the chair'; c.act = () => chairAct(c); c.reach = 16; }
    set(ch, 'table', () => G.act('chicago') === 1 ? (F().friendGame ? 'Pack tomorrow’s snack' : 'Kitchen table') : G.act('chicago') === 2 ? 'Kitchen table' : 'The envelope from Cedar Bluff', kitchenTable, 18);
    set(ch, 'box', 'The box marked “school”', () => think('Still taped. Four winters, and nobody has needed what is in it.'));
    set(el, 'game', 'The tin game', () => { const e = W.actor('eli'); return e && W.here(e) ? eliGame(e) : think('Counters in a biscuit tin.'); }, 18);
    set(st, 'van', 'Moving van', () => think('Eli’s bed frame is tied to the inside wall.'));
    set(st, 'hoop', 'Hoop', async () => { if (G.act('chicago') === 2 && !F().friendMoved) return think('Eli has the ball.'); await G.fxFly('ball', pl, { x: st.spots['@hoop'].x + 9, y: st.spots['@hoop'].y + 22 }, 620, 26); G.sfx('rim'); ui.caption('The ball comes back off the board and bounces twice.', 3000); }, 26);
    set(st, 'bench', 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(30, 'Maple Street goes about its afternoon.'); });
    set(ul, 'seat', () => F().librarySeat ? 'The seat by the lamp' : 'One chair by the lamp', seat, 20);
    set(ul, 'counter', () => 'Talk · ' + ui.nameOf(W.actor('pryce')), () => pryceTalk(W.actor('pryce')));
    for (const id of ['bench1', 'bench2']) set(uc, id, 'Sit a while', async () => { const r = await choose([{ id: 'sit', t: 'Sit for an hour', act: true }, { id: 'night', t: 'Go back to Hollis Hall and sleep', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(60, 'The clock on the quad moves on.'); else if (r.id === 'night') { const s = S(), m = s.clock.min; await G.pass(m > 420 ? 1440 - m + 660 : 660 - m, 'The next day, late morning.'); } });
    for (const e of uc.tables) { e.label = () => lunchDue() && !lunchOn() ? 'Wait for lunch' : 'Terrace table'; e.act = terraceTable; }
    uc.zone(23, 11, 2, 1, { label: 'Student union', act: () => think(G.act('university') === 2 ? 'The noise is still going in there.' : 'Class meetings and a study-group sheet are pinned side by side.') });
    uc.zone(38, 11, 3, 1, { label: 'Hollis Hall', act: () => think('Third floor, the room at the end. A desk, a timetable, a book from Bible study.') });
  };
})();

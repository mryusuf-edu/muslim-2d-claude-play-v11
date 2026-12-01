'use strict';
/* The middle and later years in the old quarter, Morocco (imagined years).
   middle: 42 the community pantry · 51 the team list and the torn scorecard.          (then Hajj at 57, its own chapter)
   elder:  62 a list with no source · 72 a forwarded practice · 83 room at the bench · 91 someone else carries the chair
           · 100 Eid with the family.
   Each episode's title, text, choice labels, replies and journal lines are carried from v1.1.3's later-life steps
   (later.js); the five lesson records carry the lesson map's and v1.1.3's source and scope lines. Dialogue, names and
   staging are original. No list of sins and no recommended practice is ever written out: the game shows only that a list
   and a message exist, and where the question was taken. Qualified religious review pending. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, cast = G.cast;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const tagIm = '<p style="margin:0"><span class="tag imagined">imagined later years</span></p>';
  const mid = () => G.act('middle'), eld = () => G.act('elder'), ch = () => G.state.chapter;
  const on = () => G.state && (G.state.chapter === 'middle' || G.state.chapter === 'elder');
  const MID = { 1: { age: 42, name: 'The pantry' }, 2: { age: 51, name: 'The team list' } };
  const ELD = { 1: { age: 62, name: 'A list with no source' }, 2: { age: 72, name: 'Before passing it on' }, 3: { age: 83, name: 'Room at the bench' }, 4: { age: 91, name: 'Someone else makes room' }, 5: { age: 100, name: 'Eid with the family' } };
  G.seasonFns.middle = () => (MID[mid()] ? MID[mid()].name + ' · ' : ''); G.seasonFns.elder = () => (ELD[eld()] ? ELD[eld()].name + ' · ' : '');

  Object.assign(G.PEOPLE, {
    ilyas: { name: 'Ilyas', full: 'Ilyas, Daniel’s second son', look: 'ilyas12', where: 'Home' },
    zaki: { name: 'Zaki', full: 'Zaki, Daniel’s youngest son', look: 'zaki9', where: 'Home' },
    bashir: { name: 'Bashir', full: 'Bashir, Zaki’s son', look: 'bashir7', where: 'The family park' },
    jalal: { name: 'Si Jalal', full: 'Si Jalal, who collects for his household', look: 'jalal', where: 'The school pantry' },
    anas: { name: 'Ustadh Anas', full: 'Ustadh Anas, who keeps the evening study circle', look: 'anas', where: 'The school on School Lane' }
  });
  Object.assign(G.LESSONS, {
    trust: { theme: 'Taking responsibility for something one can safeguard', ref: 'Yusuf 12:54–56', recall: false, src: 'Yusuf 12:54–56. Hilali–Khan English-only PDF p. 135. Tafsir as-Sa‘di, vol. 5, printed p. 23, PDF p. 25.', scope: 'The king receives Yusuf and Yusuf asks to oversee the storehouses. The commentary discusses his suitability and concern for public benefit. The pantry stock sheet is a fictional application.' },
    envy: { theme: 'Envy and harm within a family', ref: 'Yusuf 12:8–10, 15', recall: false, src: 'Yusuf 12:8–10, 15. Hilali–Khan English-only PDF pp. 132–133. Tafsir as-Sa‘di, vol. 4, printed pp. 344–346, PDF pp. 346–348.', scope: 'The passage relates the brothers’ perception of their father’s preference, their plan and what they did. This fictional family case lets a concern be heard while protecting another person from exclusion.' },
    forgive: { theme: 'Forgiveness after someone admits a wrong', ref: 'Yusuf 12:90–92 · Muslim 6592 (2588)', recall: false, src: 'Yusuf 12:90–92, Hilali–Khan English-only PDF p. 138. Tafsir as-Sa‘di, vol. 5, printed pp. 41–42. Sahih Muslim, vol. 6, p. 452, no. 6592 (2588).', scope: 'The family discusses an admission, avoiding public humiliation and practical restitution. Trust and people’s rights may still need attention.' },
    sins: { theme: 'Recognizing the distinction between major and lesser sins', ref: 'An-Nisa 4:31', recall: false, src: 'An-Nisa 4:31. Hilali–Khan, bilingual printed p. 144, PDF p. 166.', scope: 'The verse distinguishes major sins from lesser ones. It does not give a complete list. Specific classifications need their own evidence and qualified review.' },
    practice: { theme: 'Checking a religious practice someone recommends', ref: 'al-Bukhari 3/49/861 · Muslim 4492 (1718)', recall: false, src: 'Al-Bukhari, vol. 3, book 49, no. 861, PDF p. 616. Muslim, Book of Judicial Decisions, ch. 8, no. 4492 (1718), vol. 4, pp. 497–498.', scope: 'Aisha reports the principle concerning an introduced matter contrary to the religion. Whether a specific religious practice is established needs its own evidence and qualified review. Examine the claim while protecting the person who shared it.' }
  });
  /* v1.1.3's wording for each episode: title, text, the choice that carries it on, its reply, the journal line; retry = [label, reply] */
  const EP = {
    pantry: { title: 'What is on the pantry shelf?', text: 'The community pantry uses a side room at school. Daniel finds three lentil parcels on the shelf and two in the delivery box. A family will collect two this afternoon.', go: 'Enter five available; reserve two', reply: 'He puts the reserved pair in a paper bag and marks the stock sheet.', journal: 'Pantry: counted five parcels and reserved two. Read Yusuf 12:54–56 alongside the responsibility lesson.', retry: ['Count the shelf alone', 'The delivery box still holds two parcels. Daniel opens it before writing the total.'] },
    key: { title: 'Before the collection', text: 'Daniel finds the pantry key in his jacket pocket. He told the family he would be there when the school lets out.', go: 'Take the key back', reply: 'The school gate is open. The family is due at the pantry table.' },
    collect: { title: 'Keep the collection promise', text: 'The family has brought its basket. Daniel checks the marked paper bag against the stock sheet.', go: 'Give them two and record three left', reply: 'The two parcels fit in their basket. The record now matches the three on the shelf.', journal: 'The pantry family collected two. Three remained.', retry: ['Write five left', 'That was the opening balance. The two parcels going home need to come off it.'] },
    team: { title: 'A place on the family team', text: 'One of Daniel’s children feels overlooked and wants to leave a sibling off the neighborhood game list. The younger child has already written a name on the paper.', a: ['Listen to each child', 'Daniel hears what happened at the last game. They take both names to the park and choose turns together.', 'Two children wanted to be heard. Family lesson reference: Yusuf 12:8–10, 15.'], b: ['Ask them to explain the list together', 'The older child describes the last game. Daniel keeps both names on the list and invites them to plan the turns at the park.', 'We kept both names on the team list. Family lesson reference: Yusuf 12:8–10, 15.'] },
    card: { title: 'The torn scorecard', pre: { listen: 'After both children have had their turn speaking, ', together: 'With both names on the list, ' }, text: 'the older child brings out a torn scorecard. “I tore it. I was angry.” The younger child had been keeping it for weeks.', go: 'Give them space to speak and repair it', reply: 'The older child offers to tape the card and copy the missing score. Daniel holds the edges together while they work.', journal: 'An admission, time to listen and a scorecard repaired. Family reading: Yusuf 12:90–92 and Muslim 6592 (2588).' },
    claim: { title: 'A claim with no source', text: 'A younger relative has seen a list that treats every entry as a major sin. They open An-Nisa 4:31. The passage distinguishes major and lesser sins. The list makes further claims about particular acts.', go: 'Mark the individual claims for a teacher', reply: 'Daniel writes the passage reference on one line and the unanswered questions on the next.', journal: 'An-Nisa 4:31. Ask a qualified teacher about specific examples and their evidence.' },
    page: { title: 'Bring the marked page', text: 'At the study circle the relative opens Daniel’s notebook. The teacher asks which part came from the passage and which part came from the list.', go: 'Point out the two separate entries', reply: 'They leave the individual cases with the teacher for a properly sourced discussion.' },
    forward: { title: 'Before passing it on', text: 'A message recommends an extra act of worship. A relative is already preparing to send it onward. The message includes no source for the particular practice.', go: 'Ask the sender for the source', reply: 'The sender says the message came from someone else. Daniel saves the question for the study circle.', journal: 'Check the source before forwarding. Lesson references: al-Bukhari 3/49/861 and Muslim 4492 (1718).' },
    asked: { title: 'The unanswered question', text: 'The study circle has the report listed in Daniel’s notebook. His specific question still needs its own evidence.', go: 'Ask the teacher about the specific claim', reply: 'The relative agrees to wait before sharing it. No new ruling goes into the family chat.' },
    bench: { title: 'Room at the bench', pre: { yes: 'Daniel remembers the fifth-grade friend who invited him to play. ', no: 'Daniel remembers waiting to be invited. ' }, text: 'A child at the family gathering is sitting apart, a game piece turning slowly in one hand.', go: 'Slide over and invite the child', reply: 'The child sits beside him and sets the piece on the board.', journal: 'We made space at the family game. A welcome I once received came back to me.' },
    chair: { title: 'Someone else makes room', text: 'Years later Daniel watches the child he welcomed, grown older now, take an extra chair to the edge of a new gathering.', go: 'Wait and let the welcome happen', reply: 'The newcomer takes the chair. The two start to play while Daniel sits with his tea.', journal: 'Today someone else carried the chair.' },
    eid: { title: 'Eid with the family', text: 'At a hundred, Daniel comes to the family Eid gathering at his own pace. His son has saved him a place near the garden wall. A child runs ahead to show him the way.', go: 'Enter the Eid gathering', reply: 'From his seat Daniel can see them both. The gathering goes on around him.', journal: 'At Eid, my son carried my grandson as I once carried him.' }
  };
  G.YEARS = EP;
  const note = '<div class="fine" style="margin-top:8px">Carried from the project’s later-life steps and lesson map. <b>Qualified religious review pending.</b></div>';
  /* a panel with the carried text; `opts` are [label, isGo]; a wrong label shows its reply and asks again */
  async function panel(ep, o) {
    o = o || {};
    for (; ;) {
      const list = [{ t: ep.go }]; if (ep.retry) list.push({ t: ep.retry[0] }); if (o.alt) list.push({ t: o.alt[0] });
      const k = await ui.ask(`<div class="step">${G.esc(ep.title)}</div><div class="teach">${G.esc((o.pre || '') + ep.text)}</div>${note}`, list);
      if (k === 0) { await ui.ask(`<div class="step">${G.esc(ep.title)}</div><div class="teach">${G.esc(ep.reply)}</div>${note}`, [{ t: 'Continue' }]); ui.closePanel(); return; }
      const wrong = ep.retry && k === 1 ? ep.retry[1] : o.alt[1];
      await ui.ask(`<div class="step">${G.esc(ep.title)}</div><div class="teach">${G.esc(wrong)}</div>`, [{ t: 'Look again' }]);
      if (o.onRetry) o.onRetry();
    }
  }
  const lesson = (id, where) => L.lesson(id, 'encounter', where);

  /* ---------- the rooms in these years ---------- */
  G.yearsMaps = function () {
    const sc = W.maps.mor_school, h = W.maps.mor_home, t = W.maps.mor_town, clear = (m, id) => { const e = m.spots['@' + id]; if (e.sol) m.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], 0); };
    sc.put(G.prop('pantryshelf', {}), 13.9, 6, { id: 'pshelf', dy: 4, hidden: true }); clear(sc, 'pshelf');
    sc.put(G.prop('delivbox', {}), 12.3, 7, { id: 'pbox', dy: 2, hidden: true }); clear(sc, 'pbox');
    sc.put(G.prop('stocksheet', {}), 13.6, 8, { id: 'psheet', dy: 0, hidden: true }); clear(sc, 'psheet');
    sc.spot('psheet_d', 14, 9, 'up'); sc.spot('jalal', 12.3, 9.1, 'right'); sc.spot('jalalson', 10.6, 9, 'right'); sc.spot('anas', 7.6, 5.3, 'down'); sc.spot('circ_d', 9.5, 7.6, 'up'); sc.spot('circ_r', 10.4, 7.6, 'up');
    h.put(G.prop('keyhook', {}), 10.2, 8, { id: 'keyhook', dy: -8, solid: false, hidden: true });
    h.spot('desk_k', 8.6, 5.2, 'right'); h.spot('door_k', 9.5, 7.9, 'left'); h.spot('floor_k', 9.2, 6.9, 'left');
    t.put(G.prop('gametable', {}), 8, 17, { id: 'gtable', dy: 0, hidden: true }); clear(t, 'gtable');
    t.put(G.prop('eidtable', {}), 16.2, 17, { id: 'etable', dy: 0, hidden: true }); clear(t, 'etable');
    t.put('foldchair', 12.1, 23, { id: 'echair', dy: -6, solid: false, hidden: true }); t.put('foldchair', 10.7, 17, { id: 'xchair', dy: 4, solid: false, hidden: true });
    t.put(G.prop('bunting', { w: 96 }), 10.5, 14, { id: 'bunting', dy: -22, solid: false, hidden: true, over: true });
    t.spot('bench_d', 7.9, 18.6, 'down'); t.spot('apart', 4.4, 19.3, 'right'); t.spot('beside', 8.9, 18.6, 'down'); t.spot('gk1', 7.1, 17, 'right'); t.spot('gk2', 10.2, 16.6, 'left'); t.spot('gk3', 8.6, 15.8, 'down'); t.spot('fam1', 12.2, 18, 'down'); t.spot('fam2', 15.4, 20.4, 'left');
    t.spot('new_edge', 14.6, 16.2, 'down'); t.spot('chair_to', 10.3, 17.4, 'left'); t.spot('seat100', 12.5, 22.5, 'up'); t.spot('seat_son', 13.6, 22.3, 'left'); t.spot('wall_son', 14.6, 23.2, 'down');
    [[16.7, 17.9], [18.1, 17.9], [19.5, 17.9], [16.7, 15.9], [18.1, 15.9], [19.5, 15.9]].forEach((q, i) => t.spot('e' + i, q[0], q[1], i < 3 ? 'up' : 'down'));
    t.spot('child_wait', 13.5, 14.6, 'up');
  };

  /* someone walks a step behind him (a grown son on the way to the circle) */
  let fTok = 0;
  function follow(a) {
    const my = ++fTok; a.solid = false; a.sit = null; a.follower = true;
    (async () => { let tx = 0, ty = 0; while (my === fTok && on() && W.actor(a.id) === a) { if (W.map && a.map !== W.map.id) { a.stop(); a.map = W.map.id; a.x = pl.x; a.y = pl.y + 5; tx = a.x; ty = a.y; } const d = G.dist(a.x, a.y, pl.x, pl.y); if (d > 24 && (!a.moving || G.dist(tx, ty, pl.x, pl.y) > 12)) { tx = pl.x; ty = pl.y; a.walkTo(pl.x, pl.y + 1, { speed: d > 70 ? 84 : 58 }); } else if (d < 15 && a.moving) a.stop(); await G.idle(160); } })();
  }
  const unfollow = () => { fTok++; for (const x of W.actors) x.follower = false; };
  async function lead(a, spots, flag) { // a child runs ahead and waits
    const near = d => W.map && W.map.id === a.map && G.dist(pl.x, pl.y, a.x, a.y) < d, alive = () => on() && W.actor(a.id) === a && !F()[flag];
    for (const sp of spots) { if (!alive()) return; await a.walkSpot(sp); a.faceTo(pl); a.hop = 1; while (alive() && !near(60)) { await G.idle(300); a.faceTo(pl); } }
    if (alive()) F()[flag] = true;
  }

  function dress() {
    const s = S(), f = s.flags, c = s.chapter, sc = W.maps.mor_school, h = W.maps.mor_home, t = W.maps.mor_town, a = c === 'middle' ? mid() : eld();
    N.clear(); unfollow();
    for (const id of ['pshelf', 'pbox', 'psheet']) G.showProp(sc, id, true);
    sc.setSprite(sc.spots['@pshelf'], G.prop('pantryshelf', { n: f.y1Collected || !(c === 'middle' && a === 1) ? 3 : f.y1Sheet ? 5 : 3, bag: !!f.y1Sheet && !f.y1Collected && c === 'middle' && a === 1 }));
    sc.setSprite(sc.spots['@pbox'], G.prop('delivbox', { open: !!f.y1Box || !(c === 'middle' && a === 1), n: f.y1Sheet || !(c === 'middle' && a === 1) ? 0 : 2 }));
    sc.setSprite(sc.spots['@psheet'], G.prop('stocksheet', { marked: !!f.y1Sheet }));
    G.showProp(h, 'keyhook', c === 'middle' && a === 1); h.setSprite(h.spots['@keyhook'], G.prop('keyhook', { key: !f.y1Key }));
    const park = c === 'elder' && a >= 3;
    G.showProp(t, 'gtable', park && a < 5); t.setSprite(t.spots['@gtable'], G.prop('gametable', { piece: !!f.y5Done, tea: a === 4 }));
    G.showProp(t, 'xchair', c === 'elder' && a === 4 && !f.y6Done);
    for (const id of ['etable', 'echair', 'bunting']) G.showProp(t, id, c === 'elder' && a === 5);
    G.v11.eidDress(c === 'elder' && a === 5);
    if (c === 'middle' && a === 1) {
      cast('maryam', 'maryam', 'mor_home', 'maryam', { act: maryamTalk }); cast('sami', 'sami16', 'mor_home', 'desk_k', { act: x => say(x, f.y1Collected ? 'Three left. I checked your sheet, Baba. It adds up.' : 'Geometry. Do not ask.') }); cast('ilyas', 'ilyas3', 'mor_home', 'sami', { act: x => { x.hop = 1; return say(x, 'Baba! Key!'); } });
      cast('rachid', 'rachid', 'mor_school', 'rachid', { act: rachidPantry });
      if (f.y1Sheet && !f.y1Collected) { cast('jalal', 'jalal', 'mor_school', 'jalal', { act: jalalTalk, unknown: 'A man with a basket' }).carry = G.prop('basket', {}); cast('jalalson', 'jalalson', 'mor_school', 'jalalson', { act: x => say(x, 'Lentils again.'), unknown: 'Si Jalal’s boy' }); placeJalal(); }
    } else if (c === 'middle') {
      cast('maryam', 'maryam', 'mor_home', 'maryam', { act: maryamTalk });
      const inPark = !!f.familyList;
      cast('ilyas', 'ilyas12', inPark ? 'mor_town' : 'mor_home', inPark ? 'bench_d' : 'desk_k', { act: ilyasTalk }).carry = inPark && !f.repairedCard ? G.prop('scorecard', { torn: true }) : null;
      cast('zaki', 'zaki9', inPark ? 'mor_town' : 'mor_home', inPark ? 'beside' : 'door_k', { act: zakiTalk });
      if (inPark) { cast('gkid1', 'gkid1', 'mor_town', 'gk1', {}); cast('gkid2', 'gkid2', 'mor_town', 'gk2', {}); for (const id of ['ilyas', 'zaki', 'gkid1', 'gkid2']) W.actor(id).solid = false; if (f.y2Card) { W.actor('ilyas').sit = 'down'; W.actor('zaki').sit = 'down'; if (!f.repairedCard) W.actor('ilyas').label = W.actor('zaki').label = 'Hold the edges together'; } }
    } else if (a === 1 || a === 2) {
      cast('maryam', 'maryam57', 'mor_home', 'maryam', { act: maryamTalk });
      const rel = a === 1 ? cast('zaki', 'zaki20', 'mor_home', 'floor_k', { act: zakiList }) : cast('ilyas', 'ilyas33', 'mor_home', 'door_k', { act: ilyasMessage });
      if ((a === 1 && f.sinQuestions && !f.questionsBrought) || (a === 2 && f.forwardHeld && !f.practiceAsked)) follow(rel);
      cast('anas', 'anas', 'mor_school', 'anas', { act: anasTalk, unknown: 'The teacher of the evening circle' }); cast('circ1', 'circ1', 'mor_school', 'c0', { sit: 'up' }); cast('circ2', 'circ2', 'mor_school', 'c2', { sit: 'up' });
    } else if (a === 3) {
      setTimeout(() => { for (const x of W.actors) if (x.map === 'mor_town') x.solid = false; }, 0);
      const b = cast('bashir', 'bashir7', 'mor_town', f.y5Done ? 'beside' : 'apart', { act: bashirTalk, unknown: 'A boy sitting apart' }); b.sit = 'down';
      cast('gkid1', 'gkid1', 'mor_town', 'gk1', {}); cast('gkid2', 'gkid2', 'mor_town', 'gk3', {}); cast('sami', 'sami57', 'mor_town', 'fam1', { act: x => say(x, 'Sit, Baba. They have kept the bench for you.') }); cast('zaki', 'zaki41', 'mor_town', 'fam2', { act: x => say(x, 'Bashir is learning the rules by watching. He says.') });
    } else if (a === 4) {
      setTimeout(() => { for (const x of W.actors) if (x.map === 'mor_town') x.solid = false; }, 0);
      cast('bashir', 'bashir15', 'mor_town', 'gk1', { act: x => say(x, f.y6Done ? 'He knows the rules better than I did, Jaddi.' : 'One more round, Jaddi.') }); cast('gkid1', 'gkid2', 'mor_town', 'gk3', {});
      const n = cast('newkid', 'newkid', 'mor_town', f.y6Done ? 'chair_to' : 'new_edge', { unknown: 'A boy at the edge of the path' }); if (f.y6Done) { n.place(t.spots.chair_to); n.sit = 'down'; }
    } else if (a === 5) {
      setTimeout(() => { for (const x of W.actors) if (x.map === 'mor_town') x.solid = false; }, 0);
      cast('sami', 'sami74', 'mor_town', 'seat_son', { act: samiEid }); cast('ilyas', 'ilyas61', 'mor_town', 'e0', { act: x => say(x, 'Eid Mubarak, Baba. I brought the scorecard. The taped one.') }).sit = 'up';
      cast('zaki', 'zaki58', 'mor_town', 'e3', { act: x => say(x, 'Eid Mubarak, Baba. Sit; the tea is coming to you.') }).sit = 'down'; cast('bashir', 'bashir24', 'mor_town', 'e4', { act: x => say(x, 'I carried the chairs. All of them.') }).sit = 'down';
      cast('gkid2', 'gkid2', 'mor_town', 'e1', {}).sit = 'up'; cast('gkid3', 'gkid3', 'mor_town', 'e5', {}).sit = 'down';
      const g100 = cast('guide100', 'gkid1', 'mor_town', f.y7Led ? 'e2' : 'child_wait', { act: x => say(x, G.v11.kidLine()), unknown: 'A child at the gate' });
      if (f.y7Gate && !f.y7Led) G.v11.eidLead(g100);   // reopened after the gate: the child runs ahead again
      const little = cast('little', 'little', 'mor_town', 'wall_son', { unknown: 'The smallest boy' }); little.hidden = !!f.y7Done;
      if (f.y7Done) { const sm = W.actor('sami'); sm.place(t.spots.wall_son); sm.carry = x => G.prop('rider', { look: 'little', dir: x.dir }); }
    }
  }
  function placeJalal() { const a = W.actor('jalal'), b = W.actor('jalalson'); const here = now() >= 920; for (const x of [a, b]) if (x) x.map = here ? 'mor_school' : 'limbo'; }

  /* ================= THE MIDDLE YEARS ================= */
  G.startMiddle = async function (o) {
    o = o || {};
    const s = S(), f = s.flags;
    G.setChapter('middle'); G.givenFamily();
    if (!s.acts.middle) { s.acts.middle = 1; s.clock.day = 1; s.clock.min = 9 * 60 + 10; }
    s.age = MID[mid()].age; G.dressDaniel(); G.clockHold = false; G.cong = null;
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'morocco' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true }); else await W.go('mor_home', 'in', { nofade: true });
    dress(); pl.carry = null;
    await ui.fade(false, 600);
    if (mid() === 1 && !f.y1Card) {
      f.y1Card = true;
      await ui.card(`${tagIm}<h1>The old quarter, Morocco · age 42</h1><p>Eleven years on. Sami is sixteen, Ilyas is three, and there is a baby asleep in the next room. The school has given its side room to a community pantry, and Daniel keeps the stock sheet.</p>
        <div class="cols"><div class="box"><h3><span class="tag given">given</span> Not played in this game</h3><ul><li>The years from 31 to 42</li><li>Ilyas and Zaki, born in the old quarter</li></ul></div><div class="box"><h3><span class="tag earned">earned</span> Carried from your play</h3><ul><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people Daniel met</li><li>${Object.keys(s.lessons).length} passages</li><li>${s.money.credits} Credits${s.money.envelope ? ', and ' + s.money.envelope + ' in the household envelope' : ''}</li></ul></div></div>`);
      ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
      ui.caption('The pantry key hangs by the basin. A delivery came to the school at eight.', 7000);
    }
  };
  async function maryamTalk(a) {
    const f = F(), c = ch(); a.faceTo(pl);
    if (c === 'middle' && mid() === 1) { await say(a, f.y1Collected ? 'Three left, and written down. Eat something.' : f.y1Sheet ? 'Half past three, you told them. I will not let you fall asleep.' : 'The delivery came at eight. Ustadh Rachid has not opened the box.'); return; }
    if (c === 'middle') { await say(a, f.repairedCard ? 'They came home with tape on their fingers and one score between them.' : f.familyList ? 'They ran. Go after them; the park is where it will come out.' : 'They have been at that list since the bell. I have not said a word. It is your turn.'); return; }
    if (eld() === 1) { await say(a, f.questionsBrought ? 'Left with the teacher? Good. Zaki ate, for the first time today.' : 'He has not eaten. He has been reading that list on his telephone since noon.'); return; }
    await say(a, f.practiceAsked ? 'Then it waits a week. The cousins will survive.' : 'Ilyas has his thumb over the button. Speak to him before he presses it.');
  }
  async function keyAct() {
    const f = F(); if (f.y1Key) { await think('The hook where the pantry key lives.'); return; }
    f.y1Key = true; L.item('pantrykey'); dress(); pl.hop = .4; await think('The pantry key. Brass, and warm from the window.', 2200);
  }
  async function rachidPantry(a) {
    const f = F(); a.faceTo(pl);
    if (f.y1Collected) { await say(a, 'A sheet that matches its shelf. You would be surprised how rare that is.'); return; }
    if (f.y1Promised) { await say(a, f.y1Sheet ? 'Half past three. They are never late.' : 'The sheet is on the small table. The box has not been opened.'); return; }
    await say(a, 'The pantry is yours to count, Daniel. Three on the shelf from last week. The box came at eight.');
    await say(a, 'The Bennani family comes for two when school lets out. Half past three. I teach until four: someone must be at the table.');
    const r = await choose([{ id: 'a', t: 'I’ll be at the table at half past three.' }, { id: 'b', t: 'Tell them half past three, and me.' }]);
    f.y1Promised = true;
    L.promise('pantry', { to: 'jalal', what: 'be at the pantry table when the school lets out, at half past three', day: day() });
    await say(a, 'Then I will tell them: half past three, and Daniel.');
  }
  async function boxAct() {
    const f = F();
    if (!(ch() === 'middle' && mid() === 1)) { await think('Flattened, for the next delivery.'); return; }
    if (f.y1Box) { await think(f.y1Sheet ? 'Empty, and folded flat.' : 'Two lentil parcels, still in their wrapping.'); return; }
    f.y1Box = true; dress(); pl.hop = .4; await think('The tape gives. Two more parcels inside.', 2200);
  }
  async function sheetAct() {
    const f = F(), s = S();
    if (!(ch() === 'middle' && mid() === 1)) { await think('The stock sheet. Someone else keeps it now, in the same columns.'); return; }
    if (!f.y1Promised) { await think('The stock sheet. Ustadh Rachid is waiting to speak to me.'); return; }
    if (!f.y1Sheet) {
      await panel(EP.pantry, { onRetry: () => { if (!f.y1Box) { f.y1Box = true; dress(); } } });
      f.y1Box = true; f.y1Sheet = true; dress();
      lesson('trust', 'at the school pantry in Morocco, when he counted the delivery before writing the total');
      L.event('memory', EP.pantry.journal, { person: 'rachid' });
      ui.caption('Five counted, two set aside.<small>The family comes at half past three. There is a morning at home first.</small>', 7000);
      return;
    }
    if (f.y1Collected) { await think('Five in, two out, three left. Signed.'); return; }
    const j = W.actor('jalal'); if (j && W.here(j)) return jalalTalk(j);
    await think('Reserved: two, in a paper bag with the family’s name. They come at half past three.'); await G.waitHere();
  }
  async function jalalTalk(a) {
    const f = F(), s = S(), p = s.promises.pantry, late = now() > 16 * 60 + 15; a.faceTo(pl);
    const first = L.meet('jalal', 'at the pantry table in the school');
    if (f.y1Collected) { await say(a, 'Until next week.'); return; }
    if (late && !f.y1LateTold) {
      f.y1LateTold = true;
      await say(a, 'We have been at this table since the bell, Si Daniel.');
      const r = await choose([{ id: 'own', t: 'I said half past three and I was not here. I’m sorry.' }, { id: 'ex', t: 'The afternoon got away from me.' }]);
      if (p && p.status === 'open') { p.status = 'broken'; p.brokenAt = L.stamp(); }
      L.trait('truthfulness', r.id === 'own' ? -2 : -4, 'Was not at the pantry table at the time he gave', 'The school pantry'); L.trust('jalal', r.id === 'own' ? -3 : -7, 'The family waited past the time Daniel named');
    } else await say(a, first ? 'Jalal Bennani. Ustadh Rachid said half past three, and Daniel. Here you are.' : 'Here you are.');
    await panel(EP.collect);
    a.carry = G.prop('basket', { bread: true }); await G.fxFly('paperbag', pl, a, 520);
    f.y1Collected = true; dress();
    L.event('memory', EP.collect.journal, { person: 'jalal' });
    if (p && p.status === 'open') { L.promiseSet('pantry', 'kept'); L.trait('truthfulness', 3, 'Was at the pantry table when he said he would be', 'The school pantry'); L.trust('jalal', 6, 'Daniel was at the table at half past three'); }
    else if (p) L.promiseSet('pantry', 'repaired');
    L.learn('jalal', 'He collects two parcels for his household when the school lets out.');
    L.remembers('jalal', 'sheet', late ? 'He waited at the pantry table past the time Daniel had given.' : 'Daniel was at the pantry table at half past three, with the bag already marked.');
    await say(W.actor('jalal'), 'Three left for whoever comes tomorrow. You wrote it down. I saw.');
    L.mark('life'); ui.caption('The pantry sheet matches its shelf.<small>Phone → Life → The life ahead, when Daniel is ready for the years to pass.</small>', 7500);
  }
  async function mealYears() {
    const f = F(), mom = W.actor('maryam');
    if (ch() === 'middle' && mid() === 1 && f.y1Sheet && !f.y1Lunch) {
      await pl.walkSpot('meal_d'); pl.sit = 'down';
      await G.pass(Math.max(20, 15 * 60 - now()), 'Lunch, the baby, Sami’s geometry. The morning goes.');
      f.y1Lunch = true; pl.sit = null; placeJalal();
      const k = await ui.ask(`<div class="step">${G.esc(EP.key.title)}</div><div class="teach">${G.esc(EP.key.text)}</div>`, [{ t: EP.key.go }, { t: 'Sit a little longer' }]);
      ui.closePanel();
      if (k === 0) { f.y1Back = true; ui.caption(G.esc(EP.key.reply), 6000); } else ui.caption('Half past three is not far off.', 4200);
      return;
    }
    await think('The meal cloth, folded.');
  }
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'middle' || G.act('middle') !== 1) return;
    const a = W.actor('jalal'); if (a && a.map === 'limbo' && s.clock.min >= 920 && !G.busy) placeJalal();
  });

  /* 51: the list, and the scorecard */
  async function ilyasTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.y2Card && !f.repairedCard) return benchYears();
    if (f.repairedCard) { await say(a, 'Four–three. I wrote it in again. He checked it.'); return; }
    if (f.familyList) { await say(a, 'I’ll say it when we get to the bench.'); return; }
    await say(a, 'The park game is five a side, Baba. Zaki drops everything. If his name stays on, we lose again.'); f.y2Ilyas = true;
  }
  async function zakiTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.y2Card && !f.repairedCard) return benchYears();
    if (f.repairedCard) { await say(a, 'He taped it straight. Mostly straight.'); return; }
    if (f.familyList) { await say(a, 'Can I be on first? Just first.'); return; }
    await say(a, 'I wrote my name already. In pen. He wants to cross it out.'); f.y2Zaki = true;
  }
  async function listAct() {
    const f = F(), il = W.actor('ilyas'), zk = W.actor('zaki');
    if (f.familyList) { await think('Two names, one under the other.'); return; }
    const e = EP.team;
    const k = await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(e.text)}</div>${note}`, [{ t: e.a[0] }, { t: e.b[0] }]);
    ui.closePanel();
    const way = k === 0 ? 'listen' : 'together', pick = k === 0 ? e.a : e.b;
    if (way === 'listen') {
      il.faceTo(pl); await say(il, 'Last week they put me in goal because he missed. Nobody asked me if I minded.');
      await choose([{ id: 'a', t: 'You minded. I’m asking now.' }, { id: 'b', t: 'That is two things. Tell me the first one again.' }]);
      zk.faceTo(pl); await say(zk, 'I missed because they put me at the back, where the ball never comes.');
      await choose([{ id: 'a', t: 'So neither of you was asked.' }, { id: 'b', t: 'Thank you. Now I have heard both.' }]);
    } else {
      await choose([{ id: 'a', t: 'Ilyas, tell it so that Zaki can hear it too.' }, { id: 'b', t: 'Both of you, here. One at a time, the same story.' }]);
      il.faceTo(zk); await say(il, 'You missed, and they put me in goal for it.');
      zk.faceTo(il); await say(zk, 'I was at the back. The ball never comes to the back.');
    }
    f.familyList = way;
    await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(pick[1])}</div>${note}`, [{ t: 'Continue' }]); ui.closePanel();
    lesson('envy', 'at home in Morocco, when Ilyas wanted Zaki’s name off the team list');
    L.event('memory', pick[2], { person: 'ilyas' });
    L.meet('ilyas', 'at the writing desk, with a list'); L.meet('zaki', 'by the door, with a pen');
    L.remembers('ilyas', 'list', way === 'listen' ? 'His father heard him out before deciding anything.' : 'His father had him tell it where Zaki could hear.'); L.remembers('zaki', 'list', 'His name stayed on the list, in pen.');
    await ui.fade(true, 350); dress(); await ui.fade(false, 350);
    ui.caption('They are out of the door before the pen is down.<small>The park gate is on the street, west of the square.</small>', 7000);
  }
  const inPark = () => W.map.id === 'mor_town' && pl.x > 3 * T && pl.x < 25 * T && pl.y > 15 * T;
  G.trig('y2_card', () => ch() === 'middle' && mid() === 2 && !!F().familyList && !F().y2Card && inPark() && pl.y > 16.6 * T, async () => {
    const f = F(), il = W.actor('ilyas'), zk = W.actor('zaki'), e = EP.card; f.y2Card = true;
    il.faceTo(pl); zk.faceTo(il);
    ui.caption(G.esc(e.pre[f.familyList] + e.text), 9000); await G.wait(1600);
    await say(il, 'I tore it. I was angry.');
    await say(zk, 'Every game since the winter was on that.');
    const k = await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">${G.esc(e.pre[f.familyList] + e.text)}</div>${note}`, [{ t: e.go }, { t: 'Tell him to say sorry, now' }]);
    if (k === 1) { await ui.ask(`<div class="step">${G.esc(e.title)}</div><div class="teach">Ilyas says it to the gravel. Zaki goes on looking at the two halves.</div>`, [{ t: e.go }]); f.y2Hurried = true; }
    ui.closePanel();
    await choose([{ id: 'a', t: 'Zaki. Say what it was to you.' }, { id: 'b', t: 'Ilyas. He kept that for weeks.' }]);
    await say(zk, 'It was all of us. Even the day you scored three.');
    await say(il, 'I can tape it. I know the score I tore through. Four–three.');
    ui.caption('The boys sit down on the bench with the two halves.<small>The bench: hold the edges together.</small>', 7000);
    await Promise.all([il.walkSpot('bench_d'), zk.walkSpot('beside')]); il.sit = 'down'; zk.sit = 'down'; il.solid = false; zk.solid = false; il.label = zk.label = 'Hold the edges together';
  }, { ch: 'middle' });
  async function benchYears() {
    const s = S(), f = s.flags, c = ch();
    if (c === 'middle' && mid() === 2 && f.y2Card && !f.repairedCard) {
      const il = W.actor('ilyas'), e = EP.card;
      pl.dir = 'down'; il.carry = null; ui.caption(G.esc(e.reply), 7000);
      for (let i = 0; i < 4; i++) { il.hop = .3; await G.wait(650); }
      il.carry = G.prop('scorecard', { taped: true }); f.repairedCard = true; il.label = null; const zk2 = W.actor('zaki'); if (zk2) zk2.label = null;
      lesson('forgive', 'at the park bench in Morocco, when Ilyas admitted tearing the scorecard');
      L.event('memory', e.journal, { person: 'ilyas' });
      L.remembers('ilyas', 'card', 'He admitted tearing the scorecard, and taped it himself.'); L.remembers('zaki', 'card', f.y2Hurried ? 'His father pressed for a quick sorry, then let them mend it.' : 'His father held the edges while his brother taped it.');
      if (f.y2Hurried) L.trait('patience', -2, 'Pressed for an apology before either boy had spoken', 'The torn scorecard'); else L.trait('gentleness', 3, 'Gave both boys room to speak before anything was mended', 'The torn scorecard');
      L.mark('life'); ui.caption('One score copied in again, in an older hand.<small>Phone → Life → The life ahead.</small>', 7500);
      return;
    }
    if (c === 'elder' && eld() === 3 && !f.y5Done) return benchInvite();
    if (c === 'elder' && eld() === 4 && !f.y6Done) return chairScene();
    const r = await choose([{ id: 'sit', t: 'Sit for half an hour', act: true }, { id: 'no', t: 'Keep walking', act: true }]); if (r.id === 'sit') await G.pass(30, 'Sparrows in the orange trees.');
  }
  G.nextFns.middle = function () {
    const f = F();
    if (mid() === 1) return f.y1Collected ? { title: 'Nine years on · age 51', text: 'Ilyas is twelve and Zaki is nine. There is a list on the writing desk.', button: 'Turn the page when ready' } : null;
    return f.repairedCard ? { title: 'The journey Daniel read about · age 57', text: 'Six years on, his own bag is by the door.', button: 'Go on when ready' } : null;
  };
  G.travelFns.middle = async function () {
    const s = S(), f = s.flags, a = mid();
    const r = await ui.card(a === 1 ? `${tagIm}<h2>Turn the page to age 51?</h2><p>Nine years pass in the old quarter. The pantry goes on; other people learn the sheet.</p><p class="fine">You can stay as long as you like.</p>` : `${tagIm}<h2>Go on to age 57?</h2><p>Six more years. Then the journey Daniel has meant to make since a library table in Bellwether.</p><p class="fine">You can stay as long as you like.</p>`, [{ id: 'go', label: a === 1 ? 'Turn the page' : 'Go on' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    await ui.fade(true, 700);
    if (a === 2) { await G.startHajj({}); return; }
    for (const id in s.promises) { const p = s.promises[id]; if (p && p.status === 'open') { p.status = 'broken'; p.brokenAt = L.stamp(); } }
    s.acts.middle = 2; s.age = 51; s.clock.day = 1; s.clock.min = 16 * 60 + 10; G.dressDaniel();
    await W.go('mor_home', 'in', { nofade: true }); dress(); await ui.fade(false, 600);
    await ui.card(`${tagIm}<h1>The old quarter, Morocco · age 51</h1><p>${G.esc(EP.team.text)}</p><p class="fine">Sami is twenty-five and studying in Fes. Ilyas is twelve; Zaki is nine.</p>`);
    ui.caption('The list is on the writing desk. Each boy has something to say first, if Daniel asks.', 7000);
  };

  /* ================= THE LATER YEARS ================= */
  G.startElder = async function (o) {
    o = o || {};
    const s = S(), f = s.flags;
    G.setChapter('elder'); G.givenFamily();
    if (!s.acts.elder) { s.acts.elder = 1; s.clock.day = 1; s.clock.min = 17 * 60 + 20; }
    s.age = ELD[eld()].age; G.dressDaniel(); G.clockHold = false; G.cong = null;
    const start = eld() >= 3 ? ['mor_town', eld() === 5 ? 'gate' : eld() === 4 ? 'bench_d' : 'park_in'] : ['mor_home', 'in'];
    if (o.load && s.map && W.maps[s.map] && W.maps[s.map].ch === 'morocco' && s.pos && s.pos.x) await W.go(s.map, s.pos, { nofade: true }); else await W.go(start[0], start[1], { nofade: true });
    dress(); pl.carry = null; pl.sit = eld() === 4 && !f.y6Done || f.y7Done && eld() === 5 ? 'down' : null;
    await ui.fade(false, 600);
    if (!f['eCard' + eld()]) await elderCard();
    if (o.load && eld() === 5 && f.y7Done && !f.lifeEndSeen) await G.lifeEnd();   // reopened before the last card was answered
  };
  async function elderCard() {
    const s = S(), f = s.flags, a = eld(); f['eCard' + a] = true;
    const e = [null, EP.claim, EP.forward, EP.bench, EP.chair, EP.eid][a], pre = a === 3 ? EP.bench.pre[f.invited || f.given_chicago ? 'yes' : 'no'] : '';
    const who = [null, 'Zaki is twenty.', 'Ilyas is thirty-three, with children of his own.', 'Zaki’s son Bashir is seven.', 'Bashir is fifteen.', 'Sami is seventy-four.'][a];
    await ui.card(`${tagIm}<h1>The old quarter, Morocco · age ${ELD[a].age}</h1><p>${G.esc(pre + e.text)}</p><p class="fine">${who}</p>`);
    if (a === 1) ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> phone · <kbd>P</kbd> pause', 12000);
    ui.caption([null, 'Zaki is on the floor with his telephone. The notebook is on the writing desk.', 'Ilyas is by the door with his telephone in his hand.', 'The bench is by the fountain. A boy is sitting on his own under the tree.', 'Tea on the low table. A new boy has stopped at the edge of the path.', 'A child is waiting inside the park gate.'][a], 7500);
  }
  async function zakiList(a) {
    const f = F(); a.faceTo(pl);
    if (f.questionsBrought) { await say(a, 'He kept the page. He said next week, with the books open.'); return; }
    if (f.sinQuestions) { await say(a, 'I’ll carry the notebook. The circle sits after Maghrib.'); return; }
    if (f.y3Read) { await say(a, G.V11.lap.zakiAgain); return; }   // v1.1: asked again, he points to the notebook
    L.meet('zaki', 'at home, with a list on his telephone');
    await say(a, 'Someone sent this round, Baba. Every line ends with the same two words.');
    await choose([{ id: 'a', t: 'What does the passage itself say? Open it.' }, { id: 'b', t: 'Before the list: where does it say that?' }]);
    await say(a, 'An-Nisa, thirty-one. Major ones, and lesser ones. It does not give me this list.');
    f.y3Read = true; ui.caption('The notebook is on the writing desk.', 4200);
  }
  async function deskYears() {
    const f = F(), c = ch();
    if (c === 'middle' && mid() === 2) return listAct();
    if (c === 'elder' && eld() === 1) {
      if (f.sinQuestions) { await think('Two entries, a line between them.'); return; }
      if (!f.y3Read) { await think('The notebook. Zaki has something on his telephone he wants me to see.'); return; }
      await panel(EP.claim, { alt: ['Tell him which lines are true', 'Daniel puts the pen down. That would be a list of his own, with no more behind it than the first.'] });
      f.sinQuestions = true;
      lesson('sins', 'at home in Morocco, when Zaki brought him a list that called everything a major sin');
      L.event('memory', EP.claim.journal, { person: 'zaki' });
      L.remembers('zaki', 'page', 'His father wrote the passage on one line and the open questions on the next, and answered none of them himself.');
      L.spoke('zaki', 'Zaki showed him a list that was being sent round. They opened the passage it named together, and Daniel wrote down what to ask a teacher instead of answering it himself.');
      follow(W.actor('zaki'));
      ui.caption('Zaki takes the notebook under his arm.<small>The study circle sits in the school’s side room, east along the street.</small>', 7500);
      return;
    }
    await think(c === 'middle' ? 'Sami’s geometry, and the pantry’s spare sheets.' : 'The notebook. Sixty years of the same habit.');
  }
  async function anasTalk(a) {
    const f = F(), n = eld(); a.faceTo(pl);
    const first = L.meet('anas', 'at the evening study circle in the school');
    if (n === 1 && f.sinQuestions && !f.questionsBrought) {
      const z = W.actor('zaki');
      await say(a, first ? 'Assalamu alaikum. Si Daniel, from the pantry years. And this is your youngest.' : 'Assalamu alaikum. Sit.');
      await choose([{ id: 'a', t: 'Wa alaikum assalam. He has a page to show you.' }]);
      await say(a, 'Which part came from the passage, and which part came from the list?');
      await panel(EP.page);
      f.questionsBrought = true; unfollow(); if (z) { z.faceTo(a); await G.fxFly('paper', z, a, 520); }
      await say(a, 'Leave the page with me. Next week, with the books open, one line at a time.');
      L.learn('anas', 'He would not answer a list from memory; he asked for a week and the books.');
      L.remembers('anas', 'page', 'Daniel and his son brought a marked page and left the cases with him.');
      L.mark('life'); ui.caption('The cases stay with the teacher.<small>Phone → Life → The life ahead.</small>', 7000); return;
    }
    if (n === 2 && f.forwardHeld && !f.practiceAsked) {
      const il = W.actor('ilyas');
      await say(a, first ? 'Assalamu alaikum. Sit, both of you.' : 'Si Daniel. Ten years, and another page.');
      await panel(EP.asked);
      f.practiceAsked = true; unfollow();
      await say(a, 'I do not know this one. I will not guess at it. Give me until next week.');
      if (il) { il.faceTo(pl); await say(il, 'Then it waits. I’ll tell the cousins nothing yet.'); }
      L.remembers('anas', 'question', 'Daniel asked about one specific claim and accepted “I do not know yet”.'); L.remembers('ilyas', 'wait', 'He held a message back for a week because his father asked where it came from.');
      L.mark('life'); ui.caption('No new ruling goes into the family chat.<small>Phone → Life → The life ahead.</small>', 7000); return;
    }
    await say(a, n === 1 ? (f.questionsBrought ? 'Next week. Bring him.' : 'We sit after Maghrib. Anyone may bring a question.') : (f.practiceAsked ? 'Next week.' : 'We sit after Maghrib.'));
  }
  async function ilyasMessage(a) {
    const f = F(); a.faceTo(pl);
    if (f.practiceAsked) { await say(a, 'A week is not long. I have deleted nothing and sent nothing.'); return; }
    if (f.forwardHeld) { await say(a, 'I’ll walk you to the circle. Slowly, I know.'); return; }
    L.meet('ilyas', 'at home, with a message he was about to send on');
    await say(a, 'It came through three family groups, Baba. It recommends an extra act of worship. I was about to send it to the cousins.');
    await panel(EP.forward, { alt: ['Let it go on to the cousins', 'With the family’s name beside it. Daniel shakes his head: not until he knows where it comes from.'] });
    f.forwardHeld = true;
    L.spoke('ilyas', 'Ilyas was about to send on a message recommending an extra act of worship. Daniel asked where it came from, and they kept it back to ask at the evening circle.');
    lesson('practice', 'at home in Morocco, when Ilyas was about to forward a recommended practice with no source');
    L.event('memory', EP.forward.journal, { person: 'ilyas' });
    follow(a);
    ui.caption('Ilyas puts the telephone in his pocket.<small>The study circle sits in the school’s side room, east along the street.</small>', 7500);
  }
  /* 83 and 91: the bench */
  async function bashirTalk(a) {
    const f = F(); a.faceTo(pl);
    if (f.y5Done) { await say(a, 'Your turn, Jaddi. You are the red ones.'); return; }
    L.meet('bashir', 'under a tree in the family park');
    await say(a, 'They said I don’t know the rules.');
    await choose([{ id: 'a', t: 'Which piece is that?' }, { id: 'b', t: 'Neither did I, once.' }]);
    await say(a, 'The one that goes first. I think.'); f.y5Talked = true;
  }
  async function benchInvite() {
    const f = F(), b = W.actor('bashir'), t = W.maps.mor_town;
    await pl.walkSpot('bench_d'); pl.sit = 'down';
    await panel(EP.bench, { pre: EP.bench.pre[f.invited || f.given_chicago ? 'yes' : 'no'], alt: ['Watch the game a while longer', 'The boy under the tree is still turning the piece.'] });
    b.sit = null; await b.walkSpot('beside'); b.sit = 'down'; f.y5Done = true; t.setSprite(t.spots['@gtable'], G.prop('gametable', { piece: true }));
    const had = !!S().lessons.kindness;
    L.lesson('kindness', had ? 'applied' : 'encounter', 'at the family game in the park, when he made room on the bench for a child');
    L.event('memory', EP.bench.journal, { person: 'bashir' });
    L.meet('bashir', 'on the bench in the family park'); L.remembers('bashir', 'bench', 'His great-uncles’ game had no room for him until Jaddi slid over.');
    await say(b, 'Is this where it goes?');
    await choose([{ id: 'a', t: 'That is exactly where it goes.' }, { id: 'b', t: 'Put it down and we’ll find out.' }]);
    L.mark('life'); ui.caption('A game with one more player.<small>Phone → Life → The life ahead.</small>', 7000);
  }
  async function chairScene() {
    const f = F(), b = W.actor('bashir'), n = W.actor('newkid'), t = W.maps.mor_town;
    await pl.walkSpot('bench_d'); pl.sit = 'down';
    const k = await ui.ask(`<div class="step">${G.esc(EP.chair.title)}</div><div class="teach">${G.esc(EP.chair.text)}</div>${note}`, [{ t: EP.chair.go }, { t: 'Call the new boy over yourself' }]);
    ui.closePanel();
    if (k === 1) { ui.caption('Before Daniel has his cane under him, Bashir is halfway there with a chair.', 5200); f.y6Rose = true; await G.wait(1500); }
    G.showProp(t, 'xchair', false); b.carry = G.prop('foldchair'); await b.walkSpot('new_edge'); b.faceTo(n); await G.wait(500);
    await Promise.all([b.walkSpot('chair_to'), n.walkTo(t.spots.chair_to.x + 14, t.spots.chair_to.y + 2)]); b.carry = null;
    n.place(t.spots.chair_to); n.sit = 'down'; await b.walkSpot('gk1'); b.dir = 'right';
    ui.caption(G.esc(EP.chair.reply), 7000); await G.wait(2600);
    f.y6Done = true;
    L.event('memory', k === 1 ? 'I started to get up. Someone else was already carrying the chair.' : EP.chair.journal, { person: 'bashir' });
    L.remembers('bashir', 'chair', 'At fifteen he carried a chair to the edge of the game for a boy he did not know.');
    L.mark('life'); ui.caption('Daniel sits with his tea.<small>Phone → Life → The life ahead.</small>', 7000);
  }
  /* 100: Eid */
  G.trig('y7_gate', () => ch() === 'elder' && eld() === 5 && !F().y7Gate && W.map.id === 'mor_town' && G.near(W.actor('guide100'), 46), async () => {
    const f = F(), g = W.actor('guide100'); f.y7Gate = true; g.faceTo(pl); g.hop = 1;
    await say(g, 'Jaddi! Eid Mubarak! Uncle Sami kept your chair. This way.');
    const k = await ui.ask(`<div class="step">${G.esc(EP.eid.title)}</div><div class="teach">${G.esc(EP.eid.text)}</div>${note}`, [{ t: EP.eid.go }]);
    ui.closePanel();
    await choose([{ id: 'a', t: 'Eid Mubarak. Lead on; I’ll get there.' }, { id: 'b', t: 'Eid Mubarak. Not so fast.' }]);
    ui.caption('The child runs ahead and waits.<small>At his own pace: through the gate, past the fountain, to the wall.</small>', 7500);
    G.v11.eidLead(g);   // v1.1: a stretch at a time, waiting at each turn
  }, { ch: 'elder' });
  G.trig('y7_family', () => ch() === 'elder' && eld() === 5 && F().y7Gate && !F().y7Family && inPark() && pl.y > 18.5 * T, async () => {
    const f = F(); f.y7Family = true;
    for (const id of ['zaki', 'ilyas', 'bashir']) { const a = W.actor(id); if (a) G.emote(a, 'warm', 1600); }
    ui.caption('“Eid Mubarak, Baba.” “Eid Mubarak, Jaddi.” The table turns as he passes.', 6000);
  }, { ch: 'elder' });
  G.trig('y7_seat', () => ch() === 'elder' && eld() === 5 && F().y7Gate && !F().y7Done && inPark() && G.near(W.actor('sami'), 30), async () => {   // v1.1: reaching Sami is enough, however Daniel got there
    const f = F(); f.y7Led = true; const s = S(), sm = W.actor('sami'), little = W.actor('little'), g = W.actor('guide100'), t = W.maps.mor_town;
    sm.faceTo(pl); await say(sm, 'Eid Mubarak, Baba. Your chair. The same wall.');
    await choose([{ id: 'a', t: 'Eid Mubarak, Sami. It was higher then.' }, { id: 'b', t: 'Eid Mubarak. You kept the place.' }]);
    await pl.walkSpot('seat100'); pl.sit = 'down'; if (g) g.walkSpot('e2');
    await G.wait(700);
    little.hidden = false; await little.walkTo(sm.x + 12, sm.y + 2); little.faceTo(sm); little.armsUp = true; G.emote(little, '!', 900);
    await say(little, 'Up! Up!');
    sm.hop = .6; await G.wait(350); little.hidden = true; little.armsUp = false; sm.carry = x => G.prop('rider', { look: 'little', dir: x.dir });
    await sm.walkSpot('wall_son'); sm.dir = 'down';
    await say(null, 'Trees! All the way down!', { who: 'The smallest boy, from Sami’s shoulders' });
    ui.caption(G.esc(EP.eid.reply), 8000); await G.wait(3000);
    f.y7Done = true; f.familyEid = true;
    L.event('memory', EP.eid.journal, { person: 'sami' });
    L.remembers('sami', 'eid100', f.earlyRide ? 'At seventy-four he lifted a child to see over the wall his father once lifted him to.' : 'At seventy-four he lifted a child to see over the park wall.');
    L.mark('life'); G.save(); await G.wait(1200);
    await G.lifeEnd();
  }, { ch: 'elder' });
  async function samiEid(a) { a.faceTo(pl); await say(a, F().y7Done ? 'He says he can see a river with no water in it.' : 'Your chair, Baba. Sit.'); }

  G.nextFns.hajj = function () { return F().hjTold ? { title: 'The later years · age 62', text: 'Five years on. Zaki is twenty, and has a list on his telephone.', button: 'Go on when ready' } : null; };
  G.travelFns.hajj = async function () {
    const r = await ui.card(`${tagIm}<h2>Go on to age 62?</h2><p>Five years pass. The journey stays in the notebook and at the family table.</p><p class="fine">You can stay as long as you like.</p>`, [{ id: 'go', label: 'Go on' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    await ui.fade(true, 700); await G.startElder({});
  };
  G.nextFns.elder = function () {
    const f = F(), a = eld(), ok = [0, f.questionsBrought, f.practiceAsked, f.y5Done, f.y6Done, false][a];
    return ok ? { title: 'Age ' + ELD[a + 1].age + ' · ' + ELD[a + 1].name, text: [null, 'Ten years on. A message is going round the family.', 'Eleven years on. The family meets in the park.', 'Eight years on. The same bench.', 'Nine years on. Eid, and a place saved by the garden wall.'][a], button: 'Turn the page when ready' } : null;
  };
  G.travelFns.elder = async function () {
    const s = S(), a = eld();
    const r = await ui.card(`${tagIm}<h2>Turn the page to age ${ELD[a + 1].age}?</h2><p>${['', 'Ten years.', 'Eleven years.', 'Eight years.', 'Nine years. Daniel is a hundred.'][a]} The record, the people and what they remember go with him.</p><p class="fine">You can stay as long as you like.</p>`, [{ id: 'go', label: 'Turn the page' }, { id: 'stay', label: 'Stay a while' }]);
    if (r !== 'go') return;
    await ui.fade(true, 800);
    s.acts.elder = a + 1; s.age = ELD[a + 1].age; s.clock.day = 1; s.clock.min = [0, 0, 10 * 60 + 30, 16 * 60 + 30, 17 * 60, 9 * 60 + 40][a + 1]; G.dressDaniel(); unfollow();
    const start = a + 1 >= 3 ? ['mor_town', a + 1 === 5 ? 'gate' : a + 1 === 4 ? 'bench_d' : 'park_in'] : ['mor_home', 'in'];
    await W.go(start[0], start[1], { nofade: true }); dress(); pl.sit = a + 1 === 4 ? 'down' : null;
    await ui.fade(false, 700); await elderCard();
  };
  G.lifeEnd = async function () {
    const s = S(), f = s.flags, earned = Object.values(s.people).filter(p => p.met && p.origin === 'earned').length, given = s.events.filter(e => e.origin === 'given').length;
    const r = await ui.card(`<p style="margin:0"><span class="tag imagined">imagined later years</span> <span class="tag earned">earned</span></p><h1>Daniel’s life</h1>
      <p>At six, by a river in Detroit, he asked his father why they were there. At twenty-three he found his answer: he is here to worship Allah alone. At a hundred he is sitting by a garden wall on the morning of Eid, watching his son carry a child on his shoulders.</p>
      <div class="box"><ul><li>${earned} people met in play, each remembering something</li><li>${Object.keys(s.lessons).length} of nine passages in the record${Object.values(s.lessons).some(l => l.log.some(x => x.mode === 'applied')) ? ', some of them acted on' : ''}</li><li>${s.events.length} entries in one record, kept since the notebook${given ? ' (' + given + ' of them given, not played)' : ''}</li><li>${s.hj && s.hj.given ? 'Hajj carried as given history' : f.hajjDone ? 'Hajj at fifty-seven' : 'Hajj not made in this life'} · ${s.fasting && s.fasting.first && s.fasting.first.given ? 'a first Ramadan carried as given history' : s.fasting && s.fasting.first && s.fasting.first.eid ? 'a first Ramadan at twenty-three' : 'no Ramadan played in this life'}</li></ul></div>
      <p class="fine">The years to about thirty adapt what Daniel remembers; the years after are fiction written for the game. Religious wording throughout is carried from the project’s sourced packets and awaits qualified review. Trait meters are game feedback; sincerity, iman and Allah’s acceptance are outside any score.</p>`, [{ id: 'stay', label: 'Stay in the park' }, { id: 'title', label: 'Save and go to the title' }]);
    f.lifeEndSeen = true;
    if (r === 'title') G.toTitle();
  };

  /* ---------- leads ---------- */
  function router() {
    const cur = W.map.id, IDX = { mor_home: 0, mor_town: 1, morocco: 2, mor_school: 3 };
    const gate = up => { if (cur === 'mor_home' || cur === 'mor_school') { const q = W.maps[cur].spots.door; return { map: cur, x: q.x, y: q.y + 12, h: 16 }; } if (cur === 'mor_town') return up ? { map: cur, x: 55 * T - 6, y: 10.8 * T, h: 40 } : { map: cur, x: 104, y: 138, h: 46 }; return up ? { map: cur, x: 283, y: 160, h: 46 } : { map: cur, x: 10, y: 12.4 * T, h: 40 }; };
    const at = (map, x, y, h) => cur === map ? { map, x, y, h: h || 34 } : gate(IDX[map] > IDX[cur]);
    return { at, sp: (map, n, h) => { const q = W.maps[map].spots[n]; return at(map, q.x, q.y, h); }, who: id => { const a = W.actor(id); return a && W.maps[a.map] ? at(a.map, a.x, a.y, 40) : null; }, prop: (map, id) => { const x = W.maps[map].spots['@' + id]; return at(map, x.x + x.w / 2, x.y + x.h, x.h + 14); } };
  }
  G.leadFns.middle = function () {
    const f = F(), R = router(), out = [];
    if (mid() === 1) {
      if (!f.y1Key) out.push({ main: true, text: 'Take the pantry key from its hook by the basin.', at: R.prop('mor_home', 'keyhook') });
      else if (!f.y1Promised) out.push({ main: true, text: 'Ustadh Rachid is in the school’s side room, east along the street.', at: R.who('rachid') });
      else if (!f.y1Sheet) { out.push({ main: true, text: 'Count the pantry and fill in the stock sheet.', at: R.prop('mor_school', 'psheet') }); if (!f.y1Box) out.push({ text: 'The delivery box has not been opened.', at: R.prop('mor_school', 'pbox') }); }
      else if (!f.y1Lunch) out.push({ main: true, text: 'A morning at home. The meal cloth is laid.', small: 'The family comes to the pantry at half past three.', at: R.prop('mor_home', 'meal') });
      else if (!f.y1Collected) out.push({ main: true, text: 'Be at the pantry table for half past three.', at: R.who('jalal') || R.prop('mor_school', 'psheet'), when: { min: 920, label: 'the family comes to the pantry table' } });
      else out.push({ main: true, text: 'Phone → Life → The life ahead, when Daniel is ready for the years to pass.', at: null });
      return out;
    }
    if (!f.familyList) { out.push({ main: true, text: 'The team list is on the writing desk.', at: R.prop('mor_home', 'drawer') }); if (!f.y2Ilyas) out.push({ text: 'Ilyas has something to say.', at: R.who('ilyas') }); if (!f.y2Zaki) out.push({ text: 'So does Zaki.', at: R.who('zaki') }); }
    else if (!f.y2Card) out.push({ main: true, text: 'The boys have run ahead to the park.', at: R.who('ilyas') });
    else if (!f.repairedCard) out.push({ main: true, text: 'At the bench: hold the edges together.', at: R.prop('mor_town', 'pbench') });
    else out.push({ main: true, text: 'Phone → Life → The life ahead, when Daniel is ready.', at: null });
    return out;
  };
  G.leadFns.elder = function () {
    const f = F(), R = router(), a = eld(), out = [];
    if (a === 1) out.push(!f.y3Read ? { main: true, text: 'Zaki has a list on his telephone.', at: R.who('zaki') } : !f.sinQuestions ? { main: true, text: 'The notebook is on the writing desk.', at: R.prop('mor_home', 'drawer') } : !f.questionsBrought ? { main: true, text: 'Take the marked page to the study circle with Zaki.', small: 'East along the street to School Lane; the door under the school sign.', at: R.who('anas') } : { main: true, text: 'Phone → Life → The life ahead.', at: null });
    else if (a === 2) out.push(!f.forwardHeld ? { main: true, text: 'Ilyas is about to send a message on.', at: R.who('ilyas') } : !f.practiceAsked ? { main: true, text: 'Take the question to the study circle with Ilyas.', small: 'East along the street to School Lane; the door under the school sign.', at: R.who('anas') } : { main: true, text: 'Phone → Life → The life ahead.', at: null });
    else if (a === 3) { out.push(f.y5Done ? { main: true, text: 'Phone → Life → The life ahead.', at: null } : { main: true, text: 'The bench by the fountain has been kept for Daniel.', at: R.prop('mor_town', 'pbench') }); if (!f.y5Done && !f.y5Talked) out.push({ text: 'A boy is sitting on his own under the tree.', at: R.who('bashir') }); }
    else if (a === 4) out.push(f.y6Done ? { main: true, text: 'Phone → Life → The life ahead.', at: null } : { main: true, text: 'From the bench Daniel can see the whole path.', at: R.prop('mor_town', 'pbench') });
    else out.push(f.y7Done ? { main: false, text: 'Eid, by the garden wall.', at: null } : f.y7Gate ? G.v11.eidLine(R.who) : { main: true, text: 'A child is waiting inside the park gate.', at: R.who('guide100') });
    return out;
  };

  G.yearsInit = function () {
    const h = W.maps.mor_home, t = W.maps.mor_town, sc = W.maps.mor_school;
    const wrap = (m, id, label, fn, reach) => { const e = m.spots['@' + id], ol = e.label, oa = e.act; e.label = () => on() ? (typeof label === 'function' ? label() : label) : (typeof ol === 'function' ? ol() : ol); e.act = () => on() ? fn() : (oa ? oa() : null); if (reach) e.reach = reach; };
    const set = (m, id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    wrap(h, 'drawer', () => ch() === 'middle' && mid() === 2 && !F().familyList ? 'The team list' : ch() === 'elder' && eld() === 1 && F().y3Read && !F().sinQuestions ? 'The notebook' : 'Writing desk', deskYears);
    wrap(h, 'meal', () => ch() === 'middle' && mid() === 1 && F().y1Sheet && !F().y1Lunch ? 'Sit down to eat' : 'The meal cloth', mealYears, 20);
    wrap(h, 'bed', 'Bed', () => think(ch() === 'elder' && eld() >= 3 ? 'Later.' : 'Not in the middle of the day.'));
    wrap(h, 'counter', 'Kitchen counter', () => think('The lentil tin. It has never been empty since.'));
    set(h, 'keyhook', 'The pantry key', keyAct, 18);
    set(sc, 'pshelf', 'Pantry shelf', () => think(ch() === 'middle' && mid() === 1 ? (F().y1Collected ? 'Three, and a sheet that agrees.' : F().y1Sheet ? 'Five. Two of them bagged for this afternoon.' : 'Three lentil parcels on the shelf.') : 'Parcels, labelled in someone else’s hand now.'), 20);
    set(sc, 'pbox', 'Delivery box', boxAct, 18); set(sc, 'psheet', () => ch() === 'middle' && mid() === 1 && F().y1Promised && !F().y1Sheet ? 'Fill in the stock sheet' : 'The stock sheet', sheetAct, 20);
    wrap(t, 'pbench', () => ch() === 'middle' && mid() === 2 && F().y2Card && !F().repairedCard ? 'Hold the edges together' : ch() === 'elder' && eld() === 3 && !F().y5Done ? 'Sit down on the bench' : ch() === 'elder' && eld() === 4 && !F().y6Done ? 'Look along the path' : 'Sit a while', benchYears, 22);
    set(t, 'gtable', 'The game', () => think(F().y5Done ? 'Red against green. Bashir is winning.' : 'Red against green, and one piece missing.'), 18);
    set(t, 'etable', 'The Eid table', () => think('Dates, flatbread, a pot of tea going round. Every chair has someone in it.'), 22);
    wrap(sc, 'slate', 'The circle’s board', () => think(ch() === 'elder' ? 'A reference in chalk, and nothing else.' : 'Ruled lines, wiped clean for tomorrow.'));
    const sw = sc; void sw;
  };
})();

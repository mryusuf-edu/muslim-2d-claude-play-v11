'use strict';
/* v1.1 · scenes written for this version, kept in one file so that every invented line can be found and reviewed.
   G.V11 holds the words; G.v11 holds the scenes; the older content files call in at marked points.
   None of this is religious instruction. Where a scene touches Daniel's own remembered life (Cam and the lunch table, Maryam),
   it stays inside what the story record already documents and does not add facts about the people it is drawn from:
   see REVIEW-FLAGS.md, section V, and REVIEW-V11-LINES.md (written by tests/review-v11.mjs from this file). */
(function () {
  const ui = G.ui, L = G.life, W = G.world, pl = G.player, T = G.T;
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, p) => ui.choose(o, p), think = (t, ms) => ui.say(pl, t, { thought: true, auto: ms });
  const asked = () => !!(F().question || S().events.some(e => /Why are we here/.test(e.text)));

  const X = G.V11 = {
    dev: {
      _about: 'Maple Street, age 17. Dev is a character written for the game; nothing here is drawn from a real person.',
      jacket: 'Dev’s jacket, folded on the baseline where Daniel always starts. Nobody has stepped on it.',
      qJacket: 'You put your jacket down for me?', qSince: 'Since when do you save places?', qPlay: 'Let’s play.',
      skip: 'Baseline’s yours.',
      a1: 'Since sixth grade. The week Eli’s van left, you were out here on your own.',
      a2: 'You missed eleven in a row. I counted from the fence.',
      a3: 'So I put my jacket on the line and said the spot was taken. You had to play me to get it back.',
      rKept: 'I never knew you were counting.', rWon: 'I won it back in one game.',
      bKept: 'Somebody had to.', bWon: 'Three games. I let you think it was one.',
      learn: 'He has held a place for Daniel at the court since the week Eli moved away.',
      remembers: 'Daniel asked why he saves a place, and listened to the answer.',
      spoke: 'Dev told him how they became friends: the week Eli left, he put his jacket on the baseline so Daniel would have to play him for the spot.',
      shot: 'Dev’s first shot rings off the rim.',
      payoff: 'Dev used to hold a place with his jacket.'
    },
    eli: {
      _about: 'Maple Street, age 10, and a card at 22. The bottle caps and the card are written for the game.',
      look: 'A shoebox of bottle caps. Each has a town pencilled inside.',
      lookAlone: 'A shoebox of bottle caps on the shelf. Each has a town pencilled inside.',
      e1: 'One for every place we’ve lived. Dad’s work moves.',
      qCount: 'How many towns is that?', qHere: 'Which one is for here?',
      aCount: 'Seven. I was born in the second one.', aHere: 'This one. The machine gave me two.',
      give: 'Take the double. Then somebody here has one too.',
      thanks: 'Daniel turns it over. “Maple St.” in pencil, in Eli’s capitals.',
      learn: 'He keeps one bottle cap for every town his family has lived in.',
      remembers: 'He gave Daniel the spare cap from Maple Street.',
      event: 'Eli gave me a bottle cap with our street written inside. He has one for every town.',
      again: 'The cap from Maple Street is in his pocket.',
      mom: 'And this came to the house last week.',
      card: 'Daniel, your mom told mine you’re graduating. I still have the tin. Eli',
      cardVan: 'I never said thanks for walking me to the van.',
      cardCap: 'PS. Eleven caps now. Yours is still the only town I ever gave one away from.',
      cardTitle: 'A postcard, forwarded from Maple Street',
      think: 'Eli. Eleven years.',
      learn2: 'He still has the tin from the game they played in fifth grade.',
      remembers2: 'He wrote when he heard Daniel was graduating.',
      event2: 'A postcard from Eli came with the graduation program. He still has the tin.'
    },
    cam: {
      _about: 'Cedar Bluff, ages 20 and 22. The story record documents a racial incident on campus, a divided campus and a particular friendship. It does not record what was said or done, or the friend’s words. Cam’s account below describes only the lunch table, and is written for the game.',
      pass: 'Thursday, a little after twelve.',
      capThere: 'Cam is at the old table. His bag is on the other chair.',
      openMsg: 'You came. I half thought the chair would be empty again.',
      openChair: 'Someone said you sat here on your own. So I came to see.',
      qSeat: 'Is this one taken?', qBag: 'You kept the chair with your bag.',
      aSeat: 'It is now.', aBag: 'Old trick. Somebody did it for me once, first week.',
      ask: 'Can I tell you how it was from this side of the table?',
      rListen: 'Tell me. I’ll listen.', rExplain: 'First let me say why I kept quiet.',
      after: 'You can. After. I have been carrying this one for weeks.',
      t1: 'Nobody told me to move. That is the part I keep turning over.',
      t2: 'One lunch there were six of us. Then four. Then people had somewhere else to be at twelve.',
      rGo: 'Go on.', rSorry: 'I’m sorry. I should have—',
      wait: 'Let me get to the end of it.',
      t3: 'I kept coming at the same hour. If I changed my hour, then it was me who left.',
      t4: 'And every day I could see you over there, looking at this chair.',
      q: 'So tell me what you saw from your side.',
      rSaw: 'I saw you sitting alone, and I let it be someone else’s business.', rAfraid: 'I was afraid of which table I would be put at.',
      bSaw: 'That is about what it looked like from here.', bAfraid: 'So was I. I just had no other table.',
      close: 'Thursdays, then. Twelve o’clock. Nine minutes before statistics.',
      passEat: 'They eat. Cam leaves with nine minutes in hand.',
      learn: 'He kept coming to the terrace at the same hour, so that it would not be him who left.',
      remListen: 'Daniel heard the whole of it before he said anything about himself.',
      remExplain: 'Daniel began with his own reasons, and then listened.',
      spoke: 'Cam told him how the changed table looked from his own chair. Daniel was asked what he had seen from his side, and answered.',
      event: 'Thursday at the old table. Cam told me how it was from his side of it.',
      lead: 'Thursday. Cam is at the old table on the terrace.',
      wave: 'Daniel! Over here.',
      leadGrad: 'Cam is by the seats, holding a program in the air.',
      gMsg: 'You saved me a chair that Thursday. I haven’t forgotten.',
      gHeard: 'Every Thursday for two years. You never once made me late.',
      gChair: 'I saw you at our table that day. I should have walked over.',
      gPlain: 'Nine minutes till they call the Ds. Old habits.',
      gSeat: 'Row four. I put my program on the seat next to mine.',
      rSit: 'Then that’s where I’m sitting when they have called my name.', rTwo: 'Did they give you two programs by mistake?',
      bSit: 'It’ll be there.', bTwo: 'I asked for two. First time I’ve done it on purpose.',
      gAfter: 'Missouri. Write when you have an address.',
      remGrad: 'At graduation he kept the seat beside his with a program.',
      spokeGrad: 'At graduation Cam had kept the seat beside his with a program, the way he once kept a chair on the terrace.'
    },
    thread: {
      _about: 'Bellwether, age 22. The search itself is from the story record (a library book, Malcolm X’s account of Hajj, a translation, a notebook, a number kept before it was called). These connecting lines are written for the game.',
      firstPage: 'He turns back to the first page. A six-year-old’s capitals: WHY ARE WE HERE?',
      copy: 'Copy the old question under today’s note', leave: 'Close the notebook',
      copied: 'The same four words, in a grown hand, sixteen years apart.',
      amosQ: 'What sends you to that shelf? It is not the one people stop at.',
      rBook: 'A library book. Pilgrims of every colour ate from one dish, and I want to read what they read.',
      rSix: 'A question I wrote down when I was six and never crossed out.',
      rChair: 'An empty chair at my college. I am still thinking about it.',
      bBook: 'Then that book has done its work. This one is read more slowly.', bSix: 'Sixteen years is a patient question. Read slowly.', bChair: 'A book is a decent place to take that.',
      remAmos: 'Daniel told him what had sent him to ask for the translation.',
      number: 'He copies the number onto the first page, under the question. He does not call it yet.',
      title: 'His search, in his own steps',
      s1: 'At the river he asked his father why we are here.',
      s2: 'Two tables that used to be one, and an empty chair he kept thinking about.',
      s3: 'Shelving for Mr. Whitlow, he found a book in the wrong place: The Autobiography of Malcolm X.',
      s4: 'He read its chapter on the Hajj',
      s4b: 'He copied the question from the first page under that day’s note.',
      s5: 'He asked Amos for a translation of the Qur’an',
      s6: 'He bought it, and found a name and a number pencilled inside the cover.',
      s6b: 'He kept the number on the first page of his notebook before he called it.',
      s7: 'Under “hardship” in his journal he looked up the word, and found Ash-Sharh 94:5.',
      s8: 'He called the number. Kareem said to come after six.',
      s9: 'He brought his question to Kareem at the masjid door.',
      s10: 'He chose the day he gave his testimony.'
    },
    maryam: {
      _about: 'Madinah, age 27. How Daniel and Maryam met is not in the story record supplied for the game, and is not shown. This is a household evening written for the game; it gives her the count of the money and the first word on it.',
      cap: 'Maryam has the travel tin open on a crate, and a list in her own hand.',
      owing: 'So he waits until the first for the rest. I counted the tin twice while you were out.',
      full: 'So the rent is paid ahead. I counted what is left twice while you were out.',
      enough: 'It is enough for bread, lentils and Sami’s milk until the stipend. It is not enough for a cot as well.',
      q: 'So: a cot now and thin soup, or Sami between us a few more weeks?',
      rWait: 'Sami between us. The cot after the first.', rYou: 'You have counted it. What would you do?',
      bWait: 'That is what I had written down.', bYou: 'Wait. A child sleeps anywhere. A debt does not.',
      book: 'This was at the bottom, under the blankets. Your notebook from Palm Lane.',
      q2: 'Where does it live now?',
      rDoor: 'By the door. It comes to the masjid with me.', rTable: 'On the table, where Sami can see me use it.',
      bDoor: 'Then I will know you have gone by the empty hook.', bTable: 'Then he will want one of his own.',
      learn: 'She keeps the household count, and writes her own list before she asks.',
      remembers: 'On their first evening in Madinah they decided together what could wait for the stipend.',
      spoke: 'Their first evening in Madinah. Maryam had counted the tin; they decided the cot could wait, and where the notebook from Palm Lane would live.',
      event: 'First evening in Madinah. Maryam had the count ready. The cot can wait until the first.'
    }
  };
  const V = G.v11 = {};

  /* ---------- small things drawn for these scenes ---------- */
  const paint = (w, h, fn, solid) => function () { const p = new G.Pen(w, h); fn(p); return { c: G.outline(p.c), w: p.w || w, h: p.h || h, solid: solid || null }; };
  const P = G.propPainters;
  P.jacket = paint(15, 9, p => { p.r(2, 1, 11, 7, '#d9912c').r(2, 1, 11, 1, '#f0b352').r(6, 1, 3, 3, '#fff3d6').r(0, 2, 3, 5, '#f3ead2').r(12, 2, 3, 5, '#f3ead2').r(7, 4, 1, 4, '#8a5412').p(5, 6, '#8a5412').p(9, 6, '#8a5412'); });
  P.shoebox = paint(13, 9, p => { p.r(0, 3, 13, 6, '#b58a5c').r(0, 3, 13, 1, '#d2ab7c').r(1, 1, 11, 2, '#8f6a43'); for (const [x, c] of [[2, '#c94f3e'], [4, '#e9e2cf'], [6, '#3f7fb5'], [8, '#d9b23c'], [10, '#5fa36a']]) p.p(x, 2, c).p(x, 1, c); });
  P.capone = paint(4, 4, p => { p.r(0, 1, 4, 2, '#d9b23c').r(1, 0, 2, 4, '#d9b23c').p(1, 1, '#fff3c0'); });
  P.satchel = paint(11, 11, p => { p.r(1, 3, 9, 8, '#2f6f9f').r(1, 3, 9, 3, '#4f93c4').r(2, 6, 7, 1, '#1d4d70').r(4, 0, 3, 3, '#1d4d70').r(5, 1, 1, 2, '#2f6f9f').p(5, 7, '#f3d27a').p(5, 8, '#f3d27a'); });

  V.init = function () {
    const st = W.maps.chi_street, eh = W.maps.chi_eli, c = W.maps.uni_campus;
    if (st && !st.spots['@jacket']) { const e = st.put('jacket', 24.75, 22.35, { id: 'jacket', solid: false, hidden: true, flat: true }); st.spots['@jacket'] = e; e.label = 'Look · A jacket on the baseline'; e.reach = 13; e.act = V.jacket; }
    if (eh && !eh.spots['@caps']) { const e = eh.put('shoebox', 10.1, 4.55, { id: 'caps', solid: false }); eh.spots['@caps'] = e; e.label = 'Look · A shoebox on the shelf side'; e.reach = 15; e.act = V.caps; e.can = () => G.state.chapter === 'chicago'; }
    if (c && !c.spots['@cambag']) { const q = c.spots.terr_d, e = c.put('satchel', 0, 0, { id: 'cambag', solid: false, hidden: true }); e.x = Math.round(q.x - 6); e.y = Math.round(q.y - 22); e.base = q.y + 6; c.spots['@cambag'] = e; }
  };

  /* ================= Maple Street, 17: Dev ================= */
  V.chiDress = function () {
    const f = F(), st = W.maps.chi_street, a = G.act('chicago');
    if (st.spots['@jacket']) st.spots['@jacket'].hidden = !(a === 3 && f.teenPlan && !f.chicagoWelcome);
  };
  V.jacket = async function () { F().devJacketSeen = true; await think(X.dev.jacket); if (V.gain) V.gain('observation', 1, 'Noticed Dev’s jacket on the baseline', 'jacket'); };
  /* at the court, before the game: why Dev saves a place. Returns after the talk; the existing scene goes on. */
  V.devPlace = async function (a) {
    const f = F(), D = X.dev; if (f.devTold != null) return;
    const opts = [];
    if (f.devJacketSeen) opts.push({ id: 'jacket', t: D.qJacket });
    opts.push({ id: 'since', t: D.qSince }, { id: 'play', t: D.qPlay });
    const r = await choose(opts);
    if (r.id === 'play') { f.devTold = false; await say(a, D.skip); return; }
    await say(a, D.a1); await say(a, D.a2); await say(a, D.a3);
    const r2 = await choose([{ id: 'kept', t: D.rKept }, { id: 'won', t: D.rWon }]);
    G.emote(a, 'warm', 1200); await say(a, r2.id === 'kept' ? D.bKept : D.bWon);
    f.devTold = true;
    L.learn('dev', D.learn); L.remembers('dev', 'jacket', D.remembers); L.spoke('dev', D.spoke);
    if (V.gain) V.gain('communication', 1, 'Asked Dev why he saves a place, and listened', 'dev');
    const j = W.maps.chi_street.spots['@jacket']; if (j) j.hidden = true;
  };
  V.devShot = async function (a) {
    const st = W.maps.chi_street, h = st.spots['@hoop']; if (!h) return;
    await G.fxFly('ball', a, { x: h.x + 9, y: h.y + 22 }, 620, 26); G.sfx('rim'); ui.caption(X.dev.shot, 2600); await G.wait(700);
  };
  V.devKnown = () => { const p = S().people.dev; return !!(F().devTold || (p && (p.remembers || []).some(x => x.key === 'jacket'))); };

  /* ================= Maple Street, 10: Eli's bottle caps (an optional find) ================= */
  V.caps = async function () {
    const f = F(), E = X.eli, a = W.actor('eli'), here = a && W.here(a);
    if (L.hasItem('cap')) { await think(E.again, 2200); return; }
    if (!here || !f.friendGame) { await think(here ? E.look : E.lookAlone); return; }
    await think(E.look);
    a.faceTo(pl); await say(a, E.e1);
    const r = await choose([{ id: 'count', t: E.qCount }, { id: 'here', t: E.qHere }]);
    await say(a, r.id === 'count' ? E.aCount : E.aHere);
    await say(a, E.give);
    await G.fxFly('capone', a, pl, 520); pl.hop = .6;
    V.keep('cap'); f.eliCap = true;
    ui.caption(E.thanks, 4600);
    L.learn('eli', E.learn); L.remembers('eli', 'cap', E.remembers); L.event('memory', E.event, { person: 'eli' });
    if (V.gain) V.gain('observation', 1, 'Looked in the shoebox at Eli’s house', 'cap');
  };
  /* graduation: Mom has a card that came to the house */
  V.eliCard = async function (mom) {
    const f = F(), E = X.eli; if (f.eliCard || !S().people.eli || !S().people.eli.met) return;
    await say(mom, E.mom);
    await G.fxFly('paper', mom, pl, 560);
    const lines = [E.card]; if (f.eliWalk) lines.push(E.cardVan); if (L.hasItem('cap')) lines.push(E.cardCap);
    await ui.ask(`<div class="step">${G.esc(E.cardTitle)}</div><div class="teach" style="font-family:var(--hand);font-size:1.12em;line-height:1.5">${lines.map(G.esc).join('<br>')}</div><div class="fine">Written for the game. Eli is the friend from fifth grade.</div>`, [{ t: 'Put it inside the program' }]);
    ui.closePanel();
    f.eliCard = true; L.item('eliCard');
    await think(E.think, 2000);
    L.learn('eli', E.learn2); L.remembers('eli', 'card', E.remembers2); L.event('memory', E.event2, { person: 'eli' });
  };

  /* ================= Cedar Bluff, 20: Thursday at the old table ================= */
  const thursdayDue = () => G.act('university') === 2 && !!F().campusMemory && F().camThursday !== 'done';
  V.uniDress = function () {
    const c = W.maps.uni_campus, bag = c.spots['@cambag'];
    if (bag) bag.hidden = true;
    if (thursdayDue() && F().camThursday === 'due') { G.cast('cam', 'cam', 'uni_campus', 'terr_cam', { act: V.camThursday, sit: 'down' }); if (bag) bag.hidden = false; }
  };
  /* called when the empty-chair scene has ended: the days pass to Thursday and Cam is at the table */
  V.afterEmptyChair = async function () {
    const f = F(); if (f.camThursday) return;
    await G.pass(Math.max(90, 1440 - now() + 735), X.cam.pass);
    f.camThursday = 'due'; V.uniDress();
    const q = W.maps.uni_campus.spots.terr_side; if (W.map.id === 'uni_campus') { pl.place({ x: q.x, y: q.y + 14, dir: 'up' }); W.snapCam(); }
    ui.caption(X.cam.capThere, 6000);
  };
  V.camThursday = async function (a) {
    const f = F(), C = X.cam, c = W.maps.uni_campus, bag = c.spots['@cambag'];
    a.faceTo(pl);
    const U = G.V12.uni;   // v1.2: he answers what Daniel actually wrote, or what he actually did
    await say(a, f.campusMemory === 'message' ? (f.campusWords === 'skin' ? U.camWroteSkin : f.campusWords === 'diff' ? U.camWroteDiff : C.openMsg) : U.camHeardSat);
    if (f.campusMemory !== 'message' && !f.camSatKnown) { f.camSatKnown = true; L.remembers('cam', 'chair2', U.remSat); L.trust('cam', 2, 'He heard that Daniel had kept their table'); }
    const r0 = await choose([{ id: 'seat', t: C.qSeat }, { id: 'bag', t: C.qBag }]);
    await say(a, r0.id === 'seat' ? C.aSeat : C.aBag);
    if (bag) bag.hidden = true;
    await pl.walkSpot('terr_d'); pl.sit = 'down';
    await say(a, C.ask);
    const r1 = await choose([{ id: 'listen', t: C.rListen }, { id: 'explain', t: C.rExplain }]);
    if (r1.id === 'explain') await say(a, C.after);
    await say(a, C.t1, { weight: true }); await say(a, C.t2);
    const r2 = await choose([{ id: 'go', t: C.rGo }, { id: 'sorry', t: C.rSorry }]);
    if (r2.id === 'sorry') await say(a, C.wait);
    await say(a, C.t3); await say(a, C.t4, { weight: true });
    await say(a, C.q);
    const r3 = await choose([{ id: 'saw', t: C.rSaw }, { id: 'afraid', t: C.rAfraid }]);
    await say(a, r3.id === 'saw' ? C.bSaw : C.bAfraid);
    if (f.camNext) await say(a, f.camNext === 'say' ? U.camHoldSay : U.camHoldSit);
    await say(a, C.close);
    const heard = r1.id === 'listen' && r2.id === 'go';
    f.camHeard = r1.id; f.camSaid = r3.id; f.camThursday = 'done';
    L.learn('cam', C.learn); L.remembers('cam', 'thursday', r1.id === 'listen' ? C.remListen : C.remExplain); L.spoke('cam', C.spoke);
    L.event('memory', C.event, { person: 'cam' });
    if (heard) { L.trait('patience', 3, 'Let Cam finish before speaking for himself', 'Thursday at the old table'); if (V.gain) V.gain('communication', 1, 'Let Cam finish before answering', 'cam'); }
    L.trust('cam', heard ? 6 : 3, heard ? 'Daniel listened to the end' : 'Daniel came back to the table');
    await G.pass(25, C.passEat); pl.sit = null;
    const cam = W.actor('cam'); if (cam) { cam.hidden = true; cam.act = null; }
  };
  V.uniLead = function (who) { return thursdayDue() && F().camThursday === 'due' ? { main: true, text: X.cam.lead, at: who('cam') } : null; };

  /* ================= Cedar Bluff, 22: graduation ================= */
  V.camGrad = async function (a) {
    const f = F(), C = X.cam;
    if (f.camGrad) { await say(a, f.graduated ? C.gAfter : C.bSit); return; }
    await say(a, f.camThursday === 'done' ? C.gHeard : f.campusMemory === 'message' ? C.gMsg : f.campusMemory === 'chair' ? C.gChair : C.gPlain);
    await say(a, C.gSeat);
    const r = await choose([{ id: 'sit', t: C.rSit }, { id: 'two', t: C.rTwo }]);
    if (r.id === 'two') G.emote(a, 'warm', 1200);
    await say(a, r.id === 'sit' ? C.bSit : C.bTwo);
    f.camGrad = r.id;
    if (S().people.cam && S().people.cam.met) { L.remembers('cam', 'grad', C.remGrad); L.spoke('cam', C.spokeGrad); }
  };
  G.trig('cam_wave', () => G.state.chapter === 'university' && G.act('university') === 4 && !F().camWaved && !F().camGrad && W.map.id === 'uni_campus' && (() => { const a = W.actor('cam'); return a && W.here(a) && G.dist(pl.x, pl.y, a.x, a.y) < 120; })(), async () => {
    const a = W.actor('cam'); F().camWaved = true; a.hop = 1; G.emote(a, '!', 900);
    await say(a, X.cam.wave, { auto: 1700 });
  }, { ch: 'university' });
  V.gradLead = function (who) { return !F().camGrad && W.actor('cam') ? { text: X.cam.leadGrad, at: who('cam') } : null; };

  /* ================= Bellwether, 22: the search, joined up ================= */
  V.firstPage = async function () {
    const f = F(), H = X.thread; if (f.threadCopied != null || !asked()) return;
    await think(H.firstPage);
    const r = await choose([{ id: 'copy', t: H.copy, act: true }, { id: 'leave', t: H.leave, act: true }], { q: false });
    f.threadCopied = r.id === 'copy';
    if (f.threadCopied) { ui.caption(H.copied, 4200); await G.wait(1400); }
  };
  V.amosWhy = async function (a) {
    const f = F(), H = X.thread; if (f.amosWhy) return;
    await say(a, H.amosQ);
    const opts = [{ id: 'book', t: H.rBook }];
    if (asked()) opts.push({ id: 'six', t: H.rSix });
    if (f.campusMemory || f.given_university) opts.push({ id: 'chair', t: H.rChair });
    const r = await choose(opts);
    await say(a, r.id === 'book' ? H.bBook : r.id === 'six' ? H.bSix : H.bChair);
    f.amosWhy = r.id; f.amosWhyText = r.t; if (V.gain) V.gain('communication', 1, 'Told Amos plainly what had sent him', 'amoswhy');
    L.remembers('amos', 'why', H.remAmos);
  };
  V.keepNumber = async function () { const f = F(); if (f.numberKept) return; f.numberKept = true; await think(X.thread.number); };
  /* the steps of the search that this life has actually taken, in order, each with its date */
  V.thread = function () {
    const s = S(), f = s.flags, H = X.thread, out = [];
    const at = re => { const e = s.events.find(x => re.test(x.text)); return e ? e.t : null; };
    const add = (ok, text, re) => { if (ok) out.push({ text, at: re ? at(re) : null }); };
    add(asked(), H.s1, /Why are we here/);
    add(!!f.campusMemory, H.s2, /Cam after the tables split|Sat at our old table/);
    add(!!f.hasMalcolm, H.s3, /Borrowed The Autobiography/);
    add(!!f.readMalcolm, H.s4 + (f.malcolmNote ? ', and wrote a line about it in his notebook.' : '.'), /Read Malcolm X/);
    add(f.threadCopied === true, H.s4b, /Read Malcolm X/);
    add(!!f.amosAskedBook || !!f.translation, H.s5 + (f.amosWhyText ? ': “' + f.amosWhyText + '”' : '.'), null);
    add(!!f.translation, H.s6, /Bought an English translation/);
    add(!!f.numberKept, H.s6b, /Inside the cover of the translation/);
    add(!!f.hardshipPage, H.s7, /Ash-Sharh 94:5/);
    add(!!f.calledKareem, H.s8, /Called the number/);
    add(!!f.metKareem && !!f.calledKareem, H.s9, null);
    add(!!f.shahadahEarned, H.s10, /Daniel accepted Islam/);
    return out;
  };

  /* ================= Madinah, 27: the first evening ================= */
  G.trig('md_maryam', () => G.state.chapter === 'madinah' && W.map.id === 'mad_home' && G.state.clock.day === 1 && F().mdStep && !F().laneRoute && !F().maryamMoment && F().samiDay === G.state.clock.day && !pl.carry && !!W.actor('maryam') && W.here(W.actor('maryam')), async () => {
    const f = F(), M = X.maryam, a = W.actor('maryam');
    ui.caption(M.cap, 5200);
    await pl.walkTo(a.x + (pl.x > a.x ? 17 : -17), a.y + 1); pl.faceTo(a); a.faceTo(pl);
    await say(a, f.rent === 'full' ? M.full : M.owing);
    await say(a, M.enough);
    await say(a, M.q);
    const r = await choose([{ id: 'wait', t: M.rWait }, { id: 'you', t: M.rYou }]);
    await say(a, r.id === 'wait' ? M.bWait : M.bYou);
    let r2 = null;
    if (s_egypt()) { await say(a, M.book); await say(a, M.q2); r2 = await choose([{ id: 'door', t: M.rDoor }, { id: 'table', t: M.rTable }]); await say(a, r2.id === 'door' ? M.bDoor : M.bTable); }
    f.maryamMoment = r.id; if (r2) f.notebookLives = r2.id;
    L.learn('maryam', M.learn); L.remembers('maryam', 'tin', M.remembers); L.spoke('maryam', M.spoke);
    L.event('memory', M.event, { person: 'maryam' });
    if (r.id === 'you') L.trust('maryam', 3, 'Daniel asked what she would do with the count');
  }, { ch: 'madinah' });
  const s_egypt = () => !!(F().played_egypt || F().given_egypt || F().egyptStarted);

  /* ================= after the child review (v1.1): small rewards in Detroit and on Maple Street ================= */
  X.kid = {
    _about: 'Detroit at 6 and Maple Street at 10. Written for the game after a child playtester said there was nothing to collect. Practical feedback and keepsakes only; nothing here touches worship.',
    markFour: 'Counted Dad’s four skips',
    markHow: 'Asked Dad how to make a stone jump',
    star: 'He turns back at the door and presses a gold star sticker into Daniel’s hand.',
    starEvent: 'The boy with the stuck zipper gave me a gold star sticker for holding his coat.',
    pocket: 'Two Credits beside the lunch bag, and a note in Mom’s writing: “Pocket money. You’re ten now.”',
    pocketReason: 'Pocket money from Mom, now he is ten',
    keepTitle: 'Keepsakes',
    keepNone: 'Not found yet. Something here can still be kept.',
    keepToast: 'Pocket → Keepsakes',
    names: { letter: 'Miss Hale’s letter', star: 'A gold star sticker', slip: 'Eli’s invitation slip', tin: 'The tin game', cap: 'A bottle cap with Maple Street inside' },
    wheres: { letter: 'Room 4, from Miss Hale', star: 'Room 4, from Andre', slip: 'fifth grade, at the coat hooks', tin: 'Eli’s last afternoon on the street', cap: 'the shoebox at Eli’s house' }
  };
  /* ================= found by the v1.1 test lap ================= */
  X.lap = {
    _about: 'Morocco, Daniel at 62. Written for the game after the test lap found that pressing E again at Zaki started his list over. Once the passage is open he says where it is instead. Nothing here touches worship.',
    zakiAgain: 'Your notebook is on the desk, Baba.'
  };
  const KEEP = [['detroit', 'Detroit', ['letter', 'star']], ['chicago', 'Maple Street', ['slip', 'tin', 'cap']]];
  /* a keepsake: kept in Daniel's things, and told once */
  V.keep = function (id) {
    if (L.hasItem(id)) return false;
    L.item(id); const K = X.kid, row = KEEP.find(r => r[2].includes(id)), got = row ? row[2].filter(k => L.hasItem(k)).length : 0;
    ui.note('keep', K.names[id], row ? row[1] + ' · ' + got + ' of ' + row[2].length + ' kept · ' + K.keepToast : '');
    L.mark('wallet'); return true;
  };
  /* the Keepsakes list on the Pocket page (and the phone's Wallet): only the places Daniel has played */
  V.keepHtml = function () {
    const s = S(), K = X.kid; let h = '';
    for (const [ch, name, ids] of KEEP) {
      if (!s.flags['played_' + ch]) continue;
      const got = ids.filter(k => L.hasItem(k)).length;
      h += `<div class="rec"><b>${G.esc(name)}</b> · ${got} of ${ids.length} kept</div>`;
      for (const k of ids) h += L.hasItem(k) ? `<div class="rec keep">◆ ${G.esc(K.names[k])}<span class="when">${G.esc(K.wheres[k])}</span></div>` : `<div class="rec keep none">◇ ${G.esc(K.keepNone)}</div>`;
    }
    return h ? `<div class="h">${G.esc(G.V12 && G.V12.pages ? G.V12.pages.kept : K.keepTitle)}</div>` + h : '';
  };
  V.riverMark = function (id) { if (id === 'four') V.gain('observation', 1, X.kid.markFour, 'four'); else if (id === 'how') V.gain('learning', 1, X.kid.markHow, 'how'); };
  V.zipperStar = async function (a) { ui.caption(X.kid.star, 3600); await G.fxFly('paper', a, pl, 480); V.keep('star'); L.event('memory', X.kid.starEvent, {}); };
  V.pocketMoney = async function () { const f = F(); if (f.pocketMoney) return; f.pocketMoney = true; ui.caption(X.kid.pocket, 4200); await G.wait(900); L.pay(2, { from: 'Mom', to: 'Daniel', reason: X.kid.pocketReason, kind: 'gift' }); await G.wait(1600); };
})();

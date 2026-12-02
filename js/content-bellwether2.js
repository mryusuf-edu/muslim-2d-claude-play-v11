'use strict';
/* Bellwether, part two: the desk and the journal, the phone call, Kareem at the door, the question, the two testimonies,
   wudu and salah, the conference, the letters, and leaving for Egypt.
   Teaching wording here is carried from v1.1.3 and the lesson map: the five shahadah passages, the two Arabic testimonies,
   the summary of Luqman 31:13, the rendering of Ash-Sharh 94:5 and the two foundation cards. Everything else is original. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16, B = G.bw;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day, act = B.act;
  const think = (t, ms) => say(pl, t, { thought: true, auto: ms });
  const look = dirs => async (a, c) => { for (const d of dirs) { a.dir = d; await c.wait(1900 + Math.random() * 1400); } };

  /* ---------- the people of the masjid ---------- */
  N.def('kareem', { look: 'kareem', map: 'bellwether', spot: 'kareem', unknown: 'A man at the door', act: a => kareemTalk(a),
    async routine(a, c) {
      const idle = async () => { a.dir = 'down'; await c.wait(2500); a.dir = 'left'; await c.wait(1800); };
      if (S().back) { for (; ;) await idle(); }
      return B.daily([
        { a: [3], from: 890, to: 995, map: 'bw_library', spot: 'seat_a0', sit: 'up' },
        { a: [2], from: 1080, to: 1290, map: 'bw_street', spot: 'kareem_door', when: () => F().calledKareem && !F().metKareem, idle: look(['down', 'left', 'down', 'right']) },
        { a: [2, 3], from: 1050, to: 1290, map: 'bellwether', spot: 'kareem', when: () => !!F().metKareem, idle }
      ])(a, c);
    } });
  N.def('idris', { look: 'idris', map: 'bellwether', spot: 'idris', unknown: 'A man by the window', act: a => idrisTalk(a),
    routine: B.daily([{ a: [3], from: 890, to: 995, map: 'bw_library', spot: 'seat_a2', sit: 'up' }, { a: [2, 3], from: 1060, to: 1290, map: 'bellwether', spot: 'idris', sit: 'down' }]) });
  N.def('hamza', { look: 'hamza', map: 'bellwether', spot: 'hamza', unknown: 'A young man', act: a => hamzaTalk(a),
    routine: B.daily([{ a: [3], from: 890, to: 995, map: 'bw_library', spot: 'seat_b0', sit: 'up' }, { a: [3], from: 1060, to: 1290, map: 'bellwether', spot: 'hamza', idle: look(['up', 'left']) }]) });
  N.def('bilal', { look: 'bilal', map: 'bw_library', spot: 'speaker', unknown: 'The speaker', act: a => bilalTalk(a),
    routine: B.daily([{ a: [3], from: 880, to: 1000, map: 'bw_library', spot: 'speaker', idle: look(['down', 'left', 'down', 'right']) }, { a: [3], from: 1000, to: 1090, map: 'bw_library', spot: 'bilal_after', idle: look(['down', 'right']) }]) });

  /* ================= THE DESK ================= */
  const stampNow = () => act() * 100 + day();
  const canRecall = () => { const f = F(); return f.hardshipPage && f.metKareem && stampNow() > f.hardshipAt && !L.lessonCount('hardship', 'independent'); };
  G.bwDesk = async function () {
    const s = S(), f = s.flags, a = act(), w = s.worship, opts = [];
    if (a === 1) {
      if (f.hasMalcolm && !f.readMalcolm) opts.push({ id: 'malcolm', t: 'Read the chapter “Mecca”', act: true });
      if (f.translation) opts.push({ id: 'quran', t: 'Open the translation', act: true });
      if (f.translation && f.readMalcolm) opts.push({ id: 'next', t: 'Close the notebook on this autumn', act: true });
    } else if (a === 2) {
      if (!f.hardshipEntry) opts.push({ id: 'entry', t: 'Write today’s entry', act: true });
      else if (!f.hardshipPage) opts.push({ id: 'index', t: 'Look up “hardship” in the translation’s index', act: true });
      else if (!f.calledKareem) opts.push({ id: 'call', t: 'Call the number inside the cover', act: true });
      if (f.shahadah) opts.push(f.ramadanDone ? { id: 'next', t: 'Turn the page: a year on', act: true } : { id: 'ramadan', t: 'Turn the page: the month of Ramadan', act: true });
    } else if (f.conferenceAttended && !f.egyptReady) opts.push({ id: 'pack', t: 'Pack the journal for Egypt', act: true });
    if (canRecall()) opts.push({ id: 'recall', t: 'Cover the page and recall the reference', act: true });
    if (L.hasItem('foundation')) opts.push({ id: 'cards', t: 'Kareem’s foundation cards', act: true });
    if (w.wuduLesson.guided || w.salahLesson.guided) opts.push({ id: 'cases', t: 'Kareem’s question cards', act: true });
    if (!opts.length) { await think(a === 1 ? 'A desk by the window. The notebook is open at a clean page.' : a === 3 ? (f.egyptReady ? 'Packed. The desk looks bigger empty.' : 'The programme says three o’clock, Hall B.') : 'The notebook, the translation, the phone.'); return; }
    opts.push({ id: 'no', t: 'Leave the desk', act: true });
    const r = await choose(opts);
    if (r.id === 'malcolm') await B.readMalcolm('at his desk');
    else if (r.id === 'quran') await B.openTranslation();
    else if (r.id === 'next') await B.nextAct();
    else if (r.id === 'ramadan') await G.toRamadan();
    else if (r.id === 'entry') await writeEntry();
    else if (r.id === 'index') await lookUp();
    else if (r.id === 'call') await callKareem();
    else if (r.id === 'recall') await recall();
    else if (r.id === 'cards') await foundationCards();
    else if (r.id === 'cases') await questionCards();
    else if (r.id === 'pack') {
      f.egyptReady = true;
      L.event('memory', 'I kept my conference question and arranged to study Arabic in Egypt.', {});
      await think('The notebook, the translation' + (L.hasItem('riverstone') ? ', Dad’s stone' : '') + '. The rest can stay in boxes.');
      ui.caption('The bus to the airport stops by the walled garden.<small>Say your goodbyes first if you like. There is no hurry.</small>', 7000);
    }
  };
  async function writeEntry() {
    await think('Left page: “happiness”, “anger”, dated last month. Right page, today’s word: hardship.');
    const r = await choose([{ id: 'room', t: 'Every day is the same room. I don’t know what I’m for.' }, { id: 'rent', t: 'No shifts, no pay, and the rent doesn’t wait.' }, { id: 'river', t: 'I’m still asking the river question, and no one is here to ask.' }], { label: 'Daniel writes under “hardship”' });
    F().hardshipEntry = r.id; F().hardshipText = r.t;
    L.event('memory', 'Journal, during lockdown, under “hardship”: “' + r.t + '”', {}); L.mark('life');
    await think('The entry wants a reference. The translation has an index.');
  }
  async function lookUp() {
    for (; ;) {
      const k = await ui.ask(`<div class="step">The printed translation · index</div><div class="teach">Daniel runs a finger down the column for the word he wrote today.</div>`, ['Gratitude', 'Guidance', 'Hardship', 'Hearts', 'Honesty'].map(t => ({ t })));
      if (k === 2) break;
      ui.closePanel(); await think('Not the word I wrote today.', 1300);
    }
    await ui.ask(`<div class="step">The printed translation · Ash-Sharh, chapter 94 · headed Al-Inshirah in this edition</div><div class="teach" style="font-size:1.06em">5. “So verily, with the hardship, there is relief,”</div><div class="fine">The next verse, 94:6, repeats the assurance.</div><div class="src">Hilali–Khan translation of the meanings · English-only edition, PDF p. 433 · wording as printed there · this scene awaits qualified review</div><div class="note">Daniel’s entry: “${G.esc(F().hardshipText)}”</div>`, [{ t: 'Mark 94:5 beside the entry' }]);
    ui.closePanel();
    F().hardshipPage = true; F().hardshipAt = stampNow();
    L.lesson('hardship', 'encounter', 'at his desk in Bellwether, through the index of his translation');
    L.event('memory', 'Ash-Sharh 94:5. My hardship entry points back to the book on my desk.', {});
    await think('The rent is still due. The line is still there.');
    await think('Inside the cover: “Questions? Kareem.” And a number.', 2600);
  }
  async function recall() {
    let hinted = false; const refs = ['31:13', '93:5', '94:5', '12:90'];
    for (; ;) {
      const k = await ui.ask(`<div class="step">The closed notebook</div><div class="teach">With his old entry covered: which chapter and verse did Daniel mark beside “hardship”?</div>${hinted ? '<div class="note">The bookmark reads Ash-Sharh 94:5. He covers it again.</div>' : '<div class="fine">No clue is shown. Opening the bookmark will count as helped.</div>'}`, refs.map(t => ({ t })).concat([{ t: 'Open the bookmark for a clue' }]), { two: true });
      if (k === 4) { hinted = true; continue; }
      if (refs[k] === '94:5') break;
      ui.closePanel(); await think('The numbers differ from the entry I made.', 1500);
    }
    ui.closePanel();
    L.lesson('hardship', hinted ? 'hinted' : 'independent', 'at his desk, with the page covered');
    await think(hinted ? 'With the bookmark’s help. Another day, without it.' : 'Ninety-four, five. It stayed.');
  }
  async function foundationCards() {
    const k = await ui.ask(`<div class="step">Kareem’s foundation cards</div><div class="teach">Two folded cards. Kareem wrote the reference on the back of each.</div><div class="src">${G.esc(G.FOUNDATION.src)} · qualified review pending</div>`, [{ t: 'Unfold the five pillars of Islam' }, { t: 'Unfold the six pillars of iman' }, { t: 'Put them back' }]);
    if (k === 2) { ui.closePanel(); return; }
    const key = k === 0 ? 'cardPillars' : 'cardIman', name = k === 0 ? 'the five pillars of Islam' : 'the six pillars of iman';
    await ui.ask(`<div class="step">Kareem’s foundation cards · ${name}</div><div class="teach">${G.esc(k === 0 ? G.FOUNDATION.pillars : G.FOUNDATION.iman)}</div><div class="src">${G.esc(G.FOUNDATION.src)} · wording carried from v1.1.3 · qualified review pending</div>`, [{ t: 'Fold the card' }]);
    ui.closePanel();
    if (!F()[key]) { F()[key] = true; L.event('lesson', 'Read Kareem’s card: ' + name + '.', {}); L.mark('passages'); }
  }
  async function questionCards() {
    const cs = G.WORSHIP.transferCases, w = S().worship, left = cs.filter(c => !w.cases[c.id]);
    if (!left.length) { await think('I have answered all eight. They are saved under Prayer.'); return; }
    const c = left.find(x => w[x.lessonId + 'Lesson'].guided); if (!c) { await think('The rest are about the lesson Kareem has not given yet.'); return; }
    await G.lesson.caseAsk(c.id);
  }

  /* ================= THE CALL ================= */
  async function callKareem() {
    const f = F(), late = now() >= 1245;
    await think('He dials before he can talk himself out of it.', 1900);
    ui.caption('It rings twice.', 2200); await G.wait(1500);
    const v = B.voice('A voice on the phone');
    await B.phone(v, 'Bellwether Masjid. This is Kareem.');
    v.voice = 'Kareem · on the phone';
    const opts = [{ id: 'q', t: 'My name is Daniel. I’ve been reading a translation of the Qur’an. I have a question.' }, { id: 'amos', t: 'A bookseller wrote your number in a book. Is this a bad time?' }];
    if (f.amosKareem) opts.push({ id: 'name', t: 'Kareem? Amos said you like questions. I’m Daniel.' });
    const r = await choose(opts);
    await B.phone(v, r.id === 'q' ? 'Then you called the right number, Daniel.' : 'Then that pencil was worth what I paid for it.');
    await B.phone(v, late ? 'It’s late for today. I finish work at five. Come tomorrow, after six.' : 'I finish work at five. Come after six.');
    await B.phone(v, 'I’ll stand at the door, so you don’t have to wonder which one it is.');
    const r2 = await choose([{ id: 'eve', t: late ? 'I’ll come tomorrow evening.' : 'I’ll come this evening.' }, { id: 'ready', t: 'I’ll come when I’m ready.' }]);
    f.calledKareem = true;
    if (r2.id === 'eve') { L.promise('kareem_visit', { to: 'kareem', what: 'come to the masjid ' + (late ? 'tomorrow' : 'this') + ' evening', day: day() + (late ? 1 : 0) }); await B.phone(v, late ? 'Tomorrow, then.' : 'Then I’ll see you this evening.'); }
    else await B.phone(v, 'The door will be here. So will I, most evenings.');
    L.event('memory', 'Called the number in the cover. A man named Kareem said to come after six; he would wait at the door.', {});
    if (now() < 1080) ui.caption('Kareem will be at the masjid door after six.<small>Press R to rest until then, from anywhere.</small>', 7000);
  }

  /* ================= KAREEM AT THE DOOR ================= */
  G.trig('kareem_door', () => act() === 2 && F().calledKareem && !F().metKareem && W.map.id === 'bw_street' && G.near(W.actor('kareem'), 62), async () => {
    const k = N.take('kareem'), f = F(), p = S().promises.kareem_visit;
    k.faceTo(pl); G.emote(k, '!', 800); k.hop = 1;
    await say(k, 'Daniel?');
    const r = await choose([{ id: 'yes', t: 'Yes. Kareem?' }, { id: 'waited', t: 'You waited out here.' }]);
    G.emote(k, 'warm', 1200);
    await say(k, r.id === 'waited' ? 'I said I would. A door is easier with someone at it.' : 'Kareem. I said I’d be at the door.');
    f.metKareem = true;
    L.meet('kareem', 'at the door of the Bellwether Masjid');
    L.lesson('kindness', 'encounter', 'at the masjid door, where Kareem waited and said his name');
    L.learn('kareem', 'He waited at the door so Daniel would not have to wonder which one it was.');
    if (f.kareemLapsed && !f.kareemTold) {
      f.kareemTold = true;
      await say(k, 'I stood here the other evening as well. No harm. I am standing here today.');
      L.trait('truthfulness', -3, 'Said he would come to the masjid that evening and did not', 'The first visit'); L.trust('kareem', -4, 'Daniel did not come the evening he said he would');
    } else if (p && p.status === 'open') { L.promiseSet('kareem_visit', 'kept'); L.trait('truthfulness', 3, 'Came to the masjid the evening he said he would', 'The first visit'); }
    await say(k, 'Come in. Shoes go on the shelf.');
    await W.go('bellwether', 'door');
    k.map = 'bellwether'; k.place(W.maps.bellwether.spots.greet);
    await say(k, 'The prayer room is through here.');
    await Promise.all([k.walkSpot('kareem'), pl.walkSpot('table_d')]);
    const idr = W.actor('idris');
    if (idr && W.here(idr)) { await say(k, 'That is Idris. Idris, this is Daniel.'); G.emote(idr, 'warm', 1300); await say(idr, 'Welcome.', { who: 'Idris' }); L.meet('idris', 'in the prayer room of the Bellwether Masjid'); }
    k.faceTo(pl); pl.faceTo(k);
    await say(k, 'Sit. Ask what you came to ask.');
    await askQuestion(k);
    N.release('kareem');
  }, { ch: 'bellwether' });

  async function askQuestion(k) {
    const f = F(), s = S();
    const opts = [{ id: 'who', t: 'Whom does a Muslim worship?' }];
    if (f.question || s.events.some(e => /Why are we here/.test(e.text))) opts.push({ id: 'river', t: 'When I was six I asked my father why we are here. He said to keep asking.' });
    if (f.readMalcolm) opts.push({ id: 'hajj', t: 'On Hajj they shared one meal. What did they believe?' });
    const r = await choose(opts);
    f.kareemQuestion = r.id;
    if (r.id === 'river') { G.emote(k, '…', 1200); await G.wait(900); await say(k, 'Then you have been asking for seventeen years. Let me show you where I was answered.'); L.remembers('kareem', 'question', 'Daniel brought him the question he first asked his father at six.'); }
    else await say(k, r.id === 'hajj' ? 'What they believed is in what a father once said to his son.' : 'A good first question. A father answered it for his son.');
    W.lift = true;
    await ui.ask(`<div class="step">Kareem opens the Qur’an · Luqman 31:13</div><div class="teach"><span class="who">Kareem</span>The account of a father warning his son against associating others with Allah in worship.</div><div class="teach">Kareem explains that worship belongs to Allah alone.</div><div class="src">Luqman 31:13 · Hilali–Khan bilingual edition, printed p. 707, PDF p. 729 · summarised, not quoted · wording carried from v1.1.3 · qualified review pending</div>`, [{ t: 'Mark the passage to revisit' }]);
    ui.closePanel(); W.lift = false;
    f.askedTawhid = true;
    L.lesson('tawhid', 'encounter', 'with Kareem at the Bellwether Masjid');
    L.event('memory', 'With Kareem I opened Luqman 31:13 to the counsel about worship.', { person: 'kareem' });
    if (r.id === 'river') await say(k, 'Why are we here? To worship Allah alone. That is the answer I was given.');
    await say(k, 'You don’t have to decide anything tonight.');
    await offerShahadah(k);
  }
  async function offerShahadah(k) {
    const r = await choose([{ id: 'ready', t: 'I’m ready. I want to take my shahadah.' }, { id: 'later', t: 'Let me sit with it. I’ll come back.' }]);
    if (r.id === 'later') { await say(k, 'Any evening. I’m here after work.'); L.remembers('kareem', 'time', 'Daniel asked for time, and he gave it.'); return; }
    await G.shahadahPanel({});
  }

  /* ================= THE TWO TESTIMONIES (wording and Arabic carried unchanged from v1.1.3) ================= */
  const PH1 = 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ', PH2 = 'وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ';
  const MEAN = ['Daniel has brought his question about worship. His mentor gives him time to hear each testimony and what it means.',
    'Daniel studies the first testimony. No one has the right to be worshipped except Allah.',
    'Daniel studies the second testimony. Muhammad, sallallahu alayhi wa sallam, is Allah’s Messenger. Worship follows what the Messenger taught.',
    'Daniel reads both testimonies together. He testifies that Allah alone has the right to be worshipped and that Muhammad, sallallahu alayhi wa sallam, is the Messenger of Allah.',
    'Daniel has heard both parts and their meanings. His mentor gives him room to speak in his own voice.'];
  G.SHAHADAH = { phrases: [PH1, PH2], passages: MEAN, src: 'Anwar Wright, A Comprehensive Guide for the New Muslim, printed 33–34 / PDF 34–35. Wording and portrayal await qualified review.' };
  G.shahadahPanel = async function (o) {
    o = o || {};
    const k = W.actor('kareem'), f = F(), s = S(), was = G.clockHold;
    let b = 0; G.clockHold = true; W.lift = true;
    for (; ;) {
      const ar = (b === 1 || b >= 3 ? `<div class="reccard">${G.ar(PH1, 'big')}</div>` : '') + (b === 2 || b >= 3 ? `<div class="reccard">${G.ar(PH2, 'big')}</div>` : '');
      const btn = b <= 2 ? ['Read the first testimony', 'Read the second testimony', 'Read the two together'][b] : b === 3 ? 'Continue' : (o.revisit ? 'Return to the room' : 'Stay with Daniel as he speaks');
      const opts = [{ t: btn }]; if (!o.revisit) opts.push({ t: 'Give Daniel a quiet moment' });
      const i = await ui.ask(`<div class="step">${o.revisit ? 'The two testimonies, to read again' : 'Daniel’s shahadah · with Kareem · Bellwether'}</div><div class="prog"><i style="width:${(b + 1) * 20}%"></i></div><div class="teach">${G.esc(MEAN[b])}</div>${ar}<div class="src">${G.esc(G.SHAHADAH.src)}</div>`, opts);
      if (i === 1) { G.clockHold = was; W.lift = false; ui.closePanel(); ui.caption('They sit quietly.<small>Kareem lets Daniel decide when he is ready to continue.</small>', 5000); return false; }
      if (b === 4) break; b++;
    }
    ui.closePanel(); G.clockHold = was; W.lift = false;
    if (o.revisit || f.shahadah) return true;
    ui.caption('Daniel gives his testimony in his own voice.<small>Kareem welcomes him and offers to stay to help him learn.</small>', 9000);
    await G.wait(2800);
    f.shahadah = true; f.muslim = true; f.shahadahEarned = true; s.worship.shahadah = { with: 'kareem', at: L.stamp(), parts: 2, meaningRead: true };
    L.event('memory', 'Daniel accepted Islam with Kareem at the Bellwether Masjid. His answer to the old question: he is here to worship Allah alone.', { person: 'kareem' });
    L.mark('life'); L.mark('passages'); L.mark('prayer');
    ui.toast('life', 'Daniel’s shahadah', 'Bellwether Masjid · with Kareem', 'up');
    const idr = W.actor('idris');
    if (k && W.here(k)) { G.emote(k, 'warm', 1600); k.hop = 1; await say(k, 'Welcome, Daniel.'); }
    if (idr && W.here(idr)) { N.take('idris'); idr.sit = null; await idr.walkSpot('idris_near'); idr.faceTo(pl); G.emote(idr, 'warm', 1400); await say(idr, 'Welcome, brother.'); L.meet('idris', 'in the prayer room of the Bellwether Masjid'); L.remembers('idris', 'shahadah', 'He was in the room when Daniel gave his testimony.'); N.release('idris'); }
    L.remembers('kareem', 'shahadah', 'He was beside Daniel when he gave his testimony.');
    if (k && W.here(k)) {
      await say(k, 'Take these. Five pillars on one card, six on the other. Read them at your desk.');
      await G.fxFly('letter', k, pl, 600); L.item('foundation'); L.mark('passages');
      await say(k, 'And stay a while, tonight or any evening. I’ll show you how we wash, and how we pray.');
    }
    G.save(); return true;
  };

  /* ================= KAREEM'S TABLE: wudu, salah, the letters ================= */
  /* a lesson is read at the player's pace: the clock waits, then a plausible stretch of the evening is added */
  async function held(min, fn) {
    const was = G.clockHold; G.clockHold = true;
    try { return await fn(); } finally { G.clockHold = was; if (!was && min) { const s = S(); s.clock.min = Math.min(1436, s.clock.min + min); } }
  }
  function lessonsDone() { const s = S(); return s.flags.lettersDone && s.worship.wuduLesson.independent && s.worship.salahLesson.independent; }
  async function kareemTalk(k) {
    const s = S(), f = s.flags, w = s.worship, ev = !!s.back; k = N.take('kareem'); k.faceTo(pl);
    try {
      if (!ev && !f.metKareem) { await say(k, 'Daniel?'); return; }
      if (!ev && !f.askedTawhid) { await say(k, 'Sit. Ask what you came to ask.'); await askQuestion(k); return; }
      if (!ev && !f.shahadah) { await say(k, 'Good to see you, Daniel.'); await offerShahadah(k); return; }
      const letters = ev || (act() === 3 && f.conferenceAttended), opts = [];
      if (letters) opts.push(f.lettersDone ? { id: 'letters', t: 'Can we go over the letters once more?' } : { id: 'letters', t: 'Show me the letters.' });
      opts.push(!w.wuduLesson.guided ? { id: 'wudu', t: 'Teach me wudu from the start.' } : !w.wuduLesson.independent ? { id: 'wudu2', t: 'Let me show you wudu on my own.' } : { id: 'wudu', t: 'Take me through wudu again.' });
      opts.push(!w.salahLesson.guided ? { id: 'salah', t: 'Teach me the prayer from the start.' } : !w.salahLesson.independent ? { id: 'salah2', t: 'Let me pray the two units on my own.' } : { id: 'salah', t: 'Take me through the prayer again.' });
      if (!ev && f.shahadahEarned) opts.push({ id: 'again', t: 'Can we read the two testimonies again?' });
      opts.push({ id: 'bye', t: lessonsDone() ? 'I think I have them now.' : 'Give me a minute.' });
      const r = await choose(opts);
      if (r.id === 'letters') await held(25, () => lettersLesson(k));
      else if (r.id === 'wudu') await held(20, () => wuduLesson(k, 'guided'));
      else if (r.id === 'wudu2') await held(10, () => wuduLesson(k, 'independent'));
      else if (r.id === 'salah') await held(35, () => salahLesson(k, 'guided'));
      else if (r.id === 'salah2') await held(15, () => salahLesson(k, 'independent'));
      else if (r.id === 'again') await G.shahadahPanel({ revisit: true });
      else if (lessonsDone() && !f.kareemFarewell) await farewell(k);
      else if (!ev && act() === 2) await say(k, w.wuduLesson.independent && w.salahLesson.independent ? 'You have the wash and the prayer. The reading comes next, in its time.' : 'Take your time. I’m here most evenings.');
      else if (!ev && !letters) await say(k, 'Did you read the programme? Hall B, three o’clock.');
      else await say(k, lessonsDone() ? 'The door is there when you’re ready.' : 'Take your time. I’m not going anywhere.');
    } finally {
      const kk = W.actor('kareem');
      if (kk && W.map.id === 'bellwether' && kk.map === 'bellwether') { if (G.dist(kk.x, kk.y, W.map.spots.kareem.x, W.map.spots.kareem.y) > 6) await kk.walkSpot('kareem'); }
      if (kk) N.release('kareem');
    }
  }
  async function farewell(k) {
    const s = S(); s.flags.kareemFarewell = true;
    await say(k, 'You have them from doing, not from a card.');
    await G.fxFly('letter', k, pl, 600); L.item('cards');
    await say(k, 'Keep my cards anyway. Egypt will give you the rest of the alphabet.');
    const r = await choose([{ id: 'thanks', t: 'Thank you for every evening, Kareem.' }, { id: 'ask', t: 'Why do you keep teaching new people?' }]);
    if (r.id === 'ask') await say(k, 'Someone made room for me once. I’m only passing it on.');
    else { G.emote(k, 'warm', 1200); await say(k, 'Someone made room for me once. Pass it on.'); }
    L.learn('kareem', 'Someone once made room for him, and he teaches each newcomer to pass it on.');
    L.remembers('kareem', 'lessons', 'Daniel finished the letters, wudu and the prayer with him before Egypt.');
    await say(k, s.back ? 'Go on back. They’ll be calling the prayer.' : 'The door’s there when you’re ready. Write when you find a teacher.');
  }

  /* --- letters: three cards, then find them inside real words (AR-01) --- */
  async function lettersLesson(k) {
    const s = S();
    await k.walkSpot('kareem'); await pl.walkSpot('table_d'); k.faceTo(pl);
    await say(k, 'Arabic runs from right to left. Three letters tonight.');
    const cards = [['alif', 'ا', 'ا   ـا', 'A straight line. It joins from the right only.'], ['ba', 'ب', 'ب   بـ   ـبـ   ـب', 'One dot below. Its shape changes as it joins; the dot stays.'], ['ta', 'ت', 'ت   تـ   ـتـ   ـت', 'The same body as bāʾ, with two dots above.']];
    for (const [id, ar, forms, note] of cards) {
      const d = G.LETTERS[id];
      await ui.ask(`<div class="step">Kareem’s cards · ${d.name}</div><div class="row"><div class="lt" style="min-width:110px">${G.ar(ar, 'huge')}<div style="font-weight:800">${d.name}</div></div><div style="flex:1"><div class="teach"><span class="who">Kareem</span>${note}</div><div class="reccard"><div class="t">alone · start · middle · end</div>${G.ar(forms, 'big')}</div></div></div>`, [{ t: 'Trace it with a finger' }]);
      L.letter(id, 'encounter', 'Kareem’s cards, Bellwether');
    }
    ui.closePanel();
    await say(k, 'Now find them in real words. The door first.');
    const rounds = [
      { word: 'bab', where: 'the word on the masjid door', ask: 'Which letters here are bāʾ?', tiles: ['بَـ', 'ـا', 'بٌ'], ok: [0, 2], letter: 'ba' },
      { word: 'kitab', where: 'the label on Kareem’s shelf', ask: 'Which letter here is tāʾ?', tiles: ['كِـ', 'ـتَـ', 'ـا', 'بٌ'], ok: [1], letter: 'ta' },
      { word: 'kitab', where: 'the label on Kareem’s shelf', ask: 'And which is alif?', tiles: ['كِـ', 'ـتَـ', 'ـا', 'بٌ'], ok: [2], letter: 'alif' }
    ];
    for (const R of rounds) {
      const Wd = G.WORDS[R.word];
      const hinted = await new Promise(res => {
        let usedHint = false; const sel = new Set();
        const p = ui.panel(`<div class="step">Find the letter · ${R.where}</div><div style="text-align:center">${G.ar(Wd.ar, 'huge')}<div class="fine">${Wd.tr} · ${Wd.en} · read from the right</div></div><div class="teach"><span class="who">Kareem</span>${R.ask}</div><div class="letters"></div><div class="btns"><button class="b" id="ltCheck">Check</button><button class="b alt" id="ltHint">Ask Kareem<small>counts as helped</small></button></div>`);
        const box = p.querySelector('.letters');
        const tiles = R.tiles.map((t, i) => { const b = G.el('button', { class: 'lt', html: G.ar(t) }); b.onclick = () => { if (sel.has(i)) sel.delete(i); else { if (R.ok.length === 1) sel.clear(); sel.add(i); } tiles.forEach((x, j) => x.classList.toggle('sel', sel.has(j))); }; box.append(b); return b; });
        p.querySelector('#ltHint').onclick = () => { usedHint = true; R.ok.forEach(i => { tiles[i].classList.add('ok'); }); };
        p.querySelector('#ltCheck').onclick = () => { const right = sel.size === R.ok.length && R.ok.every(i => sel.has(i)); if (right) res(usedHint); else { tiles.forEach((x, j) => { if (sel.has(j) && !R.ok.includes(j)) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); } }); } };
      });
      ui.closePanel();
      L.letter(R.letter, hinted ? 'hinted' : 'independent', R.where);
      if (!L.knows(R.word)) L.word(R.word, 'encounter', R.word === 'bab' ? 'On the masjid door in Bellwether, with Kareem' : 'The label on Kareem’s shelf in Bellwether', 'lesson');
    }
    if (!s.flags.lettersDone) { s.flags.lettersDone = true; L.event('arabic', 'Finished Kareem’s first three letters: alif, bāʾ, tāʾ.', {}); }
    G.emote(k, 'warm', 1200);
    await say(k, 'Three letters, two words. Bāb, a door. Kitāb, a book.');
  }

  /* --- wudu and salah: taught in full once, then shown independently --- */
  const backPose = sd => ({ sides: 'stand', fold: 'stand', raise: 'raise', bow: 'bow', prostrate: 'prostrate', sit: 'sit', sitPoint: 'sit', sitR: 'sitR', sitL: 'sitL' })[sd] || 'stand';
  async function wuduLesson(k, mode) {
    await say(k, mode === 'guided' ? 'Come to the water. I’ll show each part, then you do it.' : 'The water’s yours. I’ll only watch.');
    await Promise.all([k.walkSpot('tap_k'), pl.walkSpot('tap')]);
    k.dir = 'up'; pl.dir = 'right';
    const ctx = { teacher: 'Kareem', teacherLook: 'kareem', setPose(who, sd) { if (who === 'me') pl.pose = sd ? { name: sd, view: 'side' } : null; } };
    const r = await G.lesson.run('wudu', mode, ctx);
    pl.pose = null; pl.dir = 'down'; k.faceTo(pl);
    if (!r.done) { await say(k, 'We’ll pick it up where you stopped.'); return; }
    if (mode === 'guided') {
      await say(k, 'That is all of it. Now once more, without me.');
      const r2 = await choose([{ id: 'go', t: 'I’ll try it on my own now.' }, { id: 'later', t: 'Give me a moment first.' }]);
      if (r2.id === 'go') return wuduLesson(k, 'independent');
    } else if (r.hinted) { await say(k, 'You asked once, and that is fine. Try it again when you want it to be yours.'); }
    else { G.emote(k, 'warm', 1200); k.hop = 1; await say(k, 'Every part, in order, by yourself. That stays with you.'); L.remembers('kareem', 'wudu', 'Daniel showed him wudu on his own.'); }
  }
  async function salahLesson(k, mode) {
    await say(k, mode === 'guided' ? 'Two units. I’ll stand beside you. Follow, and choose each step.' : 'Stand where you like. I’ll sit behind you.');
    if (mode === 'guided') { await Promise.all([k.walkSpot('pray_k'), pl.walkSpot('pray_d')]); k.dir = 'up'; }
    else { await Promise.all([k.walkSpot('watch'), pl.walkSpot('pray_d')]); k.sit = 'up'; }
    pl.dir = 'up';
    const ctx = { teacher: 'Kareem', teacherLook: 'kareem', setPose(who, sd) { const a = who === 'me' ? pl : k; if (who === 'teacher' && mode !== 'guided') return; a.pose = sd ? { name: backPose(sd), view: 'back' } : null; } };
    const r = await G.lesson.run('salah', mode, ctx);
    pl.pose = null; k.pose = null; k.sit = null; k.faceTo(pl); pl.faceTo(k);
    if (!r.done) { await say(k, 'We stop here. Your place is kept.'); return; }
    if (mode === 'guided') {
      await say(k, 'That was the whole prayer. Rest a moment, then pray it on your own.');
      const r2 = await choose([{ id: 'go', t: 'I’m ready to pray it on my own.' }, { id: 'later', t: 'Let me sit with it first.' }]);
      if (r2.id === 'go') return salahLesson(k, 'independent');
    } else if (r.hinted) await say(k, 'You asked for a step. Good. Pray it again another time and it will be yours.');
    else { G.emote(k, 'warm', 1200); await say(k, 'From the first word to the last, yours.'); L.remembers('kareem', 'salah', 'Daniel prayed the two units on his own in front of him.'); }
  }
  async function idrisTalk(a) {
    a = N.take('idris'); const first = L.meet('idris', 'in the prayer room of the Bellwether Masjid');
    try {
      if (first) await say(a, 'Idris. I drive the early bus. Evenings I sit here.');
      else if (F().shahadah && !F().idrisTea) { F().idrisTea = true; await say(a, 'When I was new, Kareem made me tea for a month before I asked him anything.'); L.learn('idris', 'He drives the early bus, and was once the newcomer Kareem made tea for.'); }
      else await say(a, act() === 3 ? 'Egypt. Bring us back a good reader.' : 'Sit as long as you like.');
    } finally { if (W.actor('idris')) N.release('idris'); }
  }
  async function hamzaTalk(a) {
    a = N.take('hamza'); const first = L.meet('hamza', 'at the Bellwether Masjid'); a.faceTo(pl);
    try { await say(a, first ? 'Hamza. I came in last winter. Kareem says you’re going to study.' : 'Write to us in Arabic. We’ll pretend to read it.'); } finally { if (W.actor('hamza')) N.release('hamza'); }
  }

  /* ---------- the remembered evening, played from Palm Lane by a life that began in Egypt ---------- */
  G.startEvening = async function (o) {
    o = o || {};
    const s = S();
    if (o.flashback && !s.back) s.back = { map: W.map.id, x: pl.x, y: pl.y, dir: pl.dir, min: s.clock.min, day: s.clock.day };
    G.setChapter('bellwether'); s.age = 24; s.clock.min = 19 * 60 + 10; G.clockHold = true;
    N.clear(); N.spawn('kareem'); N.start('kareem');
    await W.go('bellwether', 'door', { nofade: !o.flashback });
    await ui.fade(false, 500);
    if (o.flashback) await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h1>Bellwether, Missouri · age 24</h1><p>One year earlier: the evening Kareem taught him. What you do here is earned now and returns with you to Palm Lane.</p>`);
  };
  G.trig('kareem_greet', () => !!S().back && !F().kareemGreet && pl.x > 9 * T + 6, async () => {
    const k = N.take('kareem'), s = S(); s.flags.kareemGreet = true;
    G.emote(k, '!', 800); await k.walkSpot('greet'); k.faceTo(pl); k.hop = 1;
    await say(k, 'Assalamu alaikum, Daniel.');
    const r = await choose([{ id: 'salam', t: 'Wa alaikum assalam, Kareem.' }, { id: 'hey', t: 'Hey, Kareem. Sorry I’m late.' }]);
    if (r.id === 'salam') { G.emote(k, 'warm', 1200); L.remembers('kareem', 'salam', 'Daniel returned his greeting in full.'); }
    await say(k, 'You remember this evening. Letters, wudu, the prayer.');
    await say(k, 'Start where you like. I’ll be at the table.');
    await k.walkSpot('kareem'); N.release('kareem');
  }, { ch: 'bellwether' });
  G.leaveEvening = async function () {
    const s = S(), w = s.worship, left = [];
    if (!s.flags.lettersDone) left.push('the letters'); if (!w.wuduLesson.independent) left.push(w.wuduLesson.guided ? 'wudu on his own' : 'wudu'); if (!w.salahLesson.independent) left.push(w.salahLesson.guided ? 'the prayer on his own' : 'the prayer');
    const r = await ui.card(`<h2>Return to Palm Lane?</h2><p>${left.length ? 'Still open with Kareem: <b>' + left.join(', ') + '</b>. You can stay, or come back to this evening later from Daniel’s desk or the masjid in Palm Lane.' : 'Everything Kareem planned for tonight is done.'}</p>`, [{ id: 'go', label: 'Return to Palm Lane' }, { id: 'stay', label: 'Stay a little longer' }]);
    if (r !== 'go') return;
    const b = s.back; delete s.back; await ui.fade(true, 500); await G.startEgypt({ resume: b });
  };

  /* ================= THE CONFERENCE ================= */
  G.trig('conference', () => act() === 3 && !F().conferenceAttended && W.map.id === 'bw_library' && pl.x > 19.7 * T && now() >= 880 && now() < 1000, async () => {
    const f = F(), b = N.take('bilal'), k = W.actor('kareem');
    await pl.walkSpot('seat_a1'); pl.sit = 'up';
    if (now() < 900) { await think('A few minutes early. Kareem kept the seat beside him.', 2200); await B.pass(900 - now()); }
    b.dir = 'down'; L.meet('bilal', 'at the conference in Hall B');
    await say(b, 'An ordinary morning, then. Fajr, and the lane is already awake.');
    await say(b, 'Bread from a boy on a bicycle. Class at eight. One page, read aloud until the letters stop being pictures.');
    await say(b, 'Nobody there asked where I was from before they made room on the bench.');
    await say(b, 'Questions. Write them on the back of your programme.');
    const r = await choose([{ id: 'zero', t: 'Can someone start from zero, at twenty-four?' }, { id: 'live', t: 'How does a student live there? Rent, food, a room?' }, { id: 'long', t: 'How long before a beginner can read a page?' }], { label: 'Daniel writes his question, then raises his hand' });
    pl.sit = null; pl.dir = 'up';
    await say(b, { zero: 'I started at thirty-one. The alphabet does not ask your age.', live: 'A room above the lane, bread and beans, a notebook. It costs less than your rent here.', long: 'A page, slowly, in a season. A page well, in years. Both are worth having.' }[r.id]);
    await teacherName(b);
    f.conferenceAttended = true; f.confQuestion = r.id;
    L.event('memory', 'At the conference in Hall B, Daniel asked Ustadh Bilal: “' + r.t + '”', { person: 'bilal' });
    L.remembers('bilal', 'question', 'Daniel asked him a question about studying Arabic in Egypt.');
    if (now() < 995) await B.pass(995 - now(), 'The session ends. Chairs scrape.');
    if (k && W.here(k)) { N.take('kareem'); k.sit = null; k.faceTo(pl); await say(k, 'I thought that question was yours. Come by this evening. If you’re going to Egypt, you should take three letters with you.'); N.release('kareem'); }
    N.release('bilal');
    await think('A lane with one palm in its square.');
  }, { ch: 'bellwether' });
  async function teacherName(b) {
    const f = F();
    await say(b, 'There is a school on a lane with one palm in its square. The teacher is Ustadh Nabil.');
    if (L.has('learning')) {
      const r = await choose([{ id: 'again', t: 'Could you say the teacher’s name again? I want to write it down.', skill: 'learning' }, { id: 'thanks', t: 'Thank you, ustadh.' }]);
      if (r.id === 'again') { await say(b, 'Nabil. Ustadh Nabil. Tell him Bilal still owes him a notebook.'); L.usedSkill('learning', 'Hall B', 'Asked Ustadh Bilal to say the teacher’s name again and wrote it down: Ustadh Nabil.'); f.knowsNabil = true; L.learn('bilal', 'He studied on a lane with one palm in its square, under Ustadh Nabil, and owes him a notebook.'); return; }
    } else L.usedSkill('learning', 'Hall B', 'The teacher’s name went by too quickly to write down.', true);
    L.learn('bilal', 'He studied Arabic in Egypt on a lane with one palm in its square.');
  }
  async function bilalTalk(a) {
    a = N.take('bilal'); a.faceTo(pl); const f = F(), first = L.meet('bilal', 'in Hall B at the public library');
    try {
      if (now() < 1000 && !f.conferenceAttended) { await say(a, 'Find a seat. We are about to begin.'); return; }
      if (!f.conferenceAttended) {
        await say(a, first ? 'You missed the talk. The question, I can still take.' : 'Your question?');
        const r = await choose([{ id: 'zero', t: 'Can someone start from zero, at twenty-four?' }, { id: 'live', t: 'How does a student live there?' }]);
        await say(a, r.id === 'zero' ? 'I started at thirty-one. The alphabet does not ask your age.' : 'A room above the lane, bread and beans, a notebook.');
        await teacherName(a);
        f.conferenceAttended = true; f.confQuestion = r.id; f.confLate = true;
        L.event('memory', 'Daniel missed the session in Hall B but asked Ustadh Bilal afterwards: “' + r.t + '”', { person: 'bilal' });
        L.remembers('bilal', 'question', 'Daniel came after the talk and asked anyway.');
        return;
      }
      await say(a, 'Go while you can still be a beginner without minding.');
    } finally { if (W.actor('bilal')) N.release('bilal'); }
  }
  // Mom, the evening after the conference
  G.trig('mom_egypt', () => act() === 3 && F().conferenceAttended && !F().momEgypt && now() >= 1140 && now() < 1320 && W.map.id !== 'bellwether', async () => {
    const f = F(); f.momEgypt = 'missed';
    ui.caption('The phone buzzes: <b>Mom</b>.', 4000);
    const r0 = await choose([{ id: 'answer', t: 'Answer', act: true }, { id: 'ring', t: 'Let it ring', act: true }]);
    if (r0.id !== 'answer') { ui.caption('A message: “You sounded far away on Sunday. Call me. Love, Mom.”', 6500); return; }
    f.momEgypt = 'told';
    const v = B.voice('Mom · on the phone');
    await B.phone(v, 'You sound like you’ve decided something.');
    await choose([{ id: 'study', t: 'I want to study Arabic. In Egypt. A year, maybe more.' }, { id: 'far', t: 'I’ve found a place to learn. It’s far, Mom.' }]);
    await B.phone(v, 'That is far, Danny.');
    await B.phone(v, 'Is there a market on the corner?');
    await choose([{ id: 'bread', t: 'A bakery, I’m told. And a boy on a bicycle who brings the bread.' }, { id: 'tell', t: 'I’ll find out and tell you.' }]);
    await B.phone(v, 'Then call me the first night. That part doesn’t change.');
    L.remembers('ruth', 'egypt', 'Daniel told her about Egypt before he left. She asked him to call the first night.');
    L.event('memory', 'Told Mom about Egypt. She asked him to call the first night.', { person: 'ruth' });
  }, { ch: 'bellwether' });

  /* ---------- the wrong hour: an empty prayer room, an empty hall. Each says when, and offers the wait once per visit ---------- */
  const kareemIn = () => { const k = W.actor('kareem'); return !!k && k.map === 'bellwether'; };
  let askedKareem = false, askedHall = false;
  G.trig('kareem_out', () => { if (!W.map || W.map.id !== 'bellwether') { askedKareem = false; return false; } return !askedKareem && !S().back && (now() < 1050 || now() >= 1290) && !kareemIn() && G.leads().some(l => l.needs === 'kareem'); }, async () => {
    askedKareem = true;
    await think('The prayer room is empty. Kareem comes at half past five.');
    await B.waitFor(1050, { today: 'Wait for Kareem', tomorrow: 'Go home and sleep; come back at half past five', capToday: 'Half past five. Kareem is in.', capTomorrow: 'The next day, half past five. Kareem is in.' });
  }, { ch: 'bellwether' });
  G.trig('hall_wait', () => { if (!W.map || W.map.id !== 'bw_library' || pl.x <= 19.7 * T) { askedHall = false; return false; } return !askedHall && act() === 3 && F().programRead && !F().conferenceAttended && (now() < 880 || now() >= 1090); }, async () => {
    askedHall = true;
    await think(now() < 880 ? 'Rows of chairs, most of them empty. The programme says three.' : 'The chairs are stacked. He speaks again tomorrow at three.');
    await B.waitFor(880, { today: 'Take a seat and wait', tomorrow: 'Go home and sleep; come back for three o’clock', capToday: 'Twenty to three. The hall fills.', capTomorrow: 'The next day, twenty to three. The hall fills.' });
  }, { ch: 'bellwether' });

  /* ---------- time passing: a promise lapses quietly; the person says so later, and only then does it weigh ---------- */
  let lastMin = null;
  function lapse(id, flag, text) { const p = S().promises[id]; p.status = 'broken'; p.brokenAt = L.stamp(); F()[flag] = true; L.event('promise', text, { person: p.to }); L.mark('life'); G.saveSoon(); }
  G.tickFns.push(function () {
    const s = S(); if (!s || s.chapter !== 'bellwether' || s.back) { lastMin = null; return; }
    const m = now(), pe = s.promises.ellis_mower, pk = s.promises.kareem_visit;
    if (pe && pe.status === 'open' && (day() > pe.day || (day() === pe.day && m >= 1125))) lapse('ellis_mower', 'ellisLapsed', 'The afternoon Daniel promised Ellis passed.');
    if (pk && pk.status === 'open' && (day() > pk.day || (day() === pk.day && m >= 1290))) lapse('kareem_visit', 'kareemLapsed', 'The evening Daniel said he would come to the masjid passed.');
    if (act() === 3 && lastMin != null && lastMin < 900 && m >= 900 && m - lastMin < 30 && !s.flags.conferenceAttended && !G.busy) ui.caption('Three o’clock. The session in Hall B is beginning.<small>Hall B is through the library’s reading room.</small>', 7000);
    lastMin = m;
  });

  /* ================= LEAVING ================= */
  async function leaveForEgypt() {
    const s = S(), w = s.worship, open = B.openItems();
    if (!w.wuduLesson.independent) open.push(w.wuduLesson.guided ? 'wudu, shown on his own, is still ahead' : 'Kareem’s wudu lesson is still ahead');
    if (!w.salahLesson.independent) open.push(w.salahLesson.guided ? 'the prayer, shown on his own, is still ahead' : 'Kareem’s prayer lesson is still ahead');
    if (!s.flags.lettersDone) open.push('Kareem’s three letters are still ahead');
    const r = await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h2>Take the bus for the airport, and Egypt?</h2><p>${open.length ? 'Before you go: <b>' + open.join('; ') + '</b>. Kareem’s lessons can still be played later from Palm Lane; a promise left open here is not kept.' : 'Nothing is left open in Bellwether.'}</p><p class="fine">Daniel’s record, wallet, skills and the people he met travel with him.</p>`, [{ id: 'go', label: 'Go · Egypt, age 25' }, { id: 'stay', label: 'Stay a little longer' }]);
    if (r !== 'go') return;
    const before = Object.values(s.promises).filter(p => p.status === 'open').length;
    B.lapseAll();
    if (before) L.trait('truthfulness', -4, 'Left Bellwether with a promise unkept', 'Leaving Bellwether');
    s.bw.done = true;
    L.event('memory', 'Left Bellwether for Egypt with the notebook, the translation and three letters’ worth of Arabic.', {});
    await ui.fade(true, 700); N.stopAll();
    await G.startEgypt({});
  }

  /* ---------- wiring ---------- */
  G.bellwetherInit = function (m) {
    m.zone(3, 10, 1, 1, { label: 'Return to Palm Lane', can: () => !!S().back, act: G.leaveEvening });
    m.spots['@table'].act = async () => { const k = W.actor('kareem'); if (k && W.here(k)) await kareemTalk(k); else await think('Kareem’s low table. He comes in after work.'); }; m.spots['@table'].label = 'Kareem’s cards';
    m.spots['@taps'].act = async () => { await think(S().worship.wuduLesson.guided ? 'The station the brothers built. Kareem will watch if I ask.' : 'A washing station with low stools.'); }; m.spots['@taps'].label = 'Washing station';
    m.spots['@shelf'].act = () => think('Translations, a row of them. The label on the shelf is in Arabic.'); m.spots['@shelf'].label = 'Bookshelf';
    const bs = W.maps.bw_street.spots['@busstop'];
    bs.label = () => act() === 3 && F().egyptReady ? 'Bus to the airport' : 'Bus stop'; bs.reach = 20;
    bs.act = () => act() === 3 && F().egyptReady ? leaveForEgypt() : think(act() === 3 ? 'The airport bus. Not before the journal is packed.' : 'The 14 to the airport, and the 6 downtown.');
  };

  /* ---------- leads ---------- */
  const DOOR = { bw_apartment: 'from_home', bw_library: 'from_library', bellwether: 'from_masjid' };
  function at(map, x, y, h) { // a marker that also points the way from another map
    const cur = W.map.id;
    if (cur === map) return { map, x, y, h: h || 34 };
    if (cur === 'bw_street') { const s = W.maps.bw_street.spots[DOOR[map]]; return { map: cur, x: s.x, y: s.y - 8, h: 48 }; }
    const s = W.maps[cur].spots.door; return s ? { map: cur, x: s.x, y: s.y + 12, h: 16 } : null;
  }
  const spot = (map, name, h) => { const s = W.maps[map].spots[name]; return at(map, s.x, s.y, h); };
  const prop = (map, id) => { const e = W.maps[map].spots['@' + id]; return at(map, e.x + e.w / 2, e.y + e.h, e.h + 16); };
  const who = (id, fb) => { const a = W.actor(id); return a && W.maps[a.map] ? at(a.map, a.x, a.y, 40) : fb; };
  G.leadFns.bellwether = function () {
    const s = S(), f = s.flags, w = s.worship, out = [];
    if (s.back) {
      const k = G.atActor('kareem');
      if (!f.kareemGreet) return [{ main: true, text: 'Kareem is in the prayer room, through the doorway on the right.', at: k }];
      if (!f.lettersDone) out.push({ main: true, text: 'Letters: ask Kareem to show you his cards.', at: k });
      if (!w.wuduLesson.independent) out.push({ main: true, text: w.wuduLesson.guided ? 'Wudu: show Kareem on your own.' : 'Wudu: ask Kareem to teach it from the start.', at: k });
      if (!w.salahLesson.independent) out.push({ main: true, text: w.salahLesson.guided ? 'Prayer: pray the two units on your own.' : 'Prayer: ask Kareem to teach it from the start.', at: k });
      if (!out.length) out.push({ main: true, text: f.kareemFarewell ? 'Return to Palm Lane by the front door.' : 'Tell Kareem you have them.', at: f.kareemFarewell ? G.at('bellwether', 'door', 26) : k });
      return out;
    }
    const a = act(), j = s.jobs.library || {}, desk = prop('bw_apartment', 'desk'), kar = who('kareem', spot('bellwether', 'kareem'));
    const LIB = B.libOpen() ? null : { min: 540, until: 1140, label: 'the library opens' }, ELLIS = { min: 900, until: 1125, label: 'Ellis is in his yard' };
    const H = G.V12.whitlow, WH = { min: 540, until: 1140, label: 'Mr. Whitlow is back at his desk' }, desk0 = spot('bw_library', 'counter_front');
    const lessons = () => {
      if (!w.wuduLesson.independent) out.push({ main: true, text: w.wuduLesson.guided ? 'Wudu: show Kareem on your own.' : 'Wudu: ask Kareem to teach it from the start.', small: 'He is at the masjid from half past five.', at: kar, needs: 'kareem' });
      if (!w.salahLesson.independent) out.push({ main: true, text: w.salahLesson.guided ? 'Prayer: pray the two units on your own.' : 'Prayer: ask Kareem to teach it from the start.', small: w.wuduLesson.independent ? 'He is at the masjid from half past five.' : '', at: kar, needs: 'kareem' });
    };
    if (a === 1) {
      // v1.2: the box comes first only until a shift is taken. A player who leaves it on the sidewalk and takes the job sees the shift on the line (and its hours), with the box as a smaller step.
      const boxFirst = !f.boxDown && !j.accepted;
      if (boxFirst) out.push(f.boxUp === false ? { main: true, text: G.V12.bw.leadPick, at: prop('bw_street', 'lastbox') } : { main: true, text: G.V12.bw.leadBox, at: spot('bw_apartment', 'door') });
      // v1.2: every step of the shift has somewhere to point and, when it waits on the clock, the hour. Mr. Whitlow away from his desk is said plainly.
      else if (!j.accepted) out.push({ main: true, text: H.leadAsk, small: H.leadAskSmall, at: who('whitlow', spot('bw_library', 'counter_front')), when: LIB });
      else if (!j.done) {
        const inside = W.map && W.map.id === 'bw_library', shut = !B.libOpen() && !inside;
        if (j.placed >= 5 && j.holding == null) out.push(B.whitlowIn() ? { main: true, text: H.leadTell, at: who('whitlow', desk0) } : { main: true, text: H.leadGone, small: H.leadGoneSmall, at: desk0, when: WH });
        else if (j.holding != null) { const k = j.holding === 'misfiled' ? 'diamond' : ['diamond', 'circle', 'square', 'triangle', 'square'][j.holding]; out.push({ main: true, text: H.leadCarry + ' ' + G.MARKS[k].glyph + ' ' + G.MARKS[k].name + '.', at: prop('bw_library', 'sh_' + k) }); }
        else out.push(shut ? { main: true, text: H.leadTake, small: H.leadShut, at: prop('bw_library', 'cart'), when: LIB } : { main: true, text: H.leadTake, at: prop('bw_library', 'cart') });
      }
      else if (!f.hasMalcolm) out.push(j.fixed ? (B.whitlowIn() ? { main: true, text: H.leadFound, at: who('whitlow', desk0) } : { main: true, text: H.leadFoundGone, at: desk0, when: WH }) : { main: true, text: j.found ? H.leadOddShelve : H.leadOdd, at: prop('bw_library', j.found ? 'sh_diamond' : 'sh_square'), when: LIB });
      else if (!f.readMalcolm) out.push({ main: true, text: 'Read the chapter “Mecca”: at the green lamp, or at home.', at: prop('bw_library', 'readtable') });
      else if (!f.translation) out.push({ main: true, text: 'Ask at Green Door Books for a translation of the Qur’an.', small: 'Amos keeps a table outside from ten until half past five. It costs 9 Credits.', at: who('amos', spot('bw_street', 'amos')), when: { min: 600, until: 1050, label: 'Amos sets out his table' } });
      else out.push({ main: true, text: 'When you are ready, close the notebook on this autumn at the desk.', small: 'Or stay. The block has more in it.', at: desk });
      if (!f.boxDown && !boxFirst) out.push(f.boxUp === false ? { text: G.V12.bw.leadPickLater, at: prop('bw_street', 'lastbox') } : { text: G.V12.bw.leadBox, at: spot('bw_apartment', 'door') });
      const p = s.promises.ellis_mower;
      if (p && p.status === 'open') out.push({ text: 'Ellis is expecting Daniel ' + (p.day > day() ? 'tomorrow' : 'this') + ' afternoon, before a quarter to seven.', at: who('ellis', spot('bw_street', 'ellis')), when: p.day > day() ? { day: p.day, min: 900, label: 'Ellis is in his yard' } : ELLIS });
      else if (f.boxDown && !f.ellisMet && now() >= 900 && now() < 1125) out.push({ text: 'Someone is working on a mower across the street.', at: who('ellis') });
      if (j.paid && !L.hasItem('tea')) out.push({ text: 'The corner market sells tea.', at: who('sal', spot('bw_street', 'sal')) });
    } else if (a === 2) {
      if (!f.hardshipEntry) out.push({ main: true, text: 'Write today’s entry at the desk.', at: desk });
      else if (!f.hardshipPage) out.push({ main: true, text: 'Look up “hardship” in the translation’s index, at the desk.', at: desk });
      else if (!f.calledKareem) out.push({ main: true, text: 'Call the number inside the cover, from the desk.', at: desk });
      else if (!f.metKareem) out.push({ main: true, text: now() >= 1080 && now() < 1290 ? 'Kareem is waiting at the masjid door.' : 'Kareem will be at the masjid door after six.', small: now() >= 1080 && now() < 1290 ? '' : 'Press R to rest until six, or wait at the door.', at: spot('bw_street', 'kareem_door', 44), when: { min: 1080, until: 1290, label: 'Kareem is at the masjid door' } });
      else if (!f.shahadah) out.push({ main: true, text: f.askedTawhid ? 'When Daniel is ready, tell Kareem. He is at the masjid from half past five.' : 'Bring your question to Kareem at the masjid.', small: f.askedTawhid ? '' : 'He is there from half past five.', at: kar, needs: 'kareem' });
      else { lessons(); out.push({ main: true, text: f.ramadanDone ? 'When you are ready, turn the page at the desk: a year on.' : 'When you are ready, turn the page at the desk: the month of Ramadan.', at: desk }); }
      if (canRecall()) out.push({ text: 'At the desk: cover the page and recall the reference.', at: desk });
      if (L.hasItem('foundation') && !(f.cardPillars && f.cardIman)) out.push({ text: 'Kareem’s two foundation cards can be read at the desk.', at: desk });
    } else {
      if (!f.programRead) out.push({ main: true, text: 'Read the programme on the hall table.', at: prop('bw_apartment', 'hall') });
      else if (!f.conferenceAttended) out.push({ main: true, text: now() < 1000 ? 'Hall B at three: through the library’s reading room.' : 'Ustadh Bilal is in Hall B until six.', small: now() >= 1090 ? 'The hall is closed for today. He speaks again tomorrow at three.' : '', at: now() >= 1000 && now() < 1090 ? who('bilal', spot('bw_library', 'seat_a1')) : spot('bw_library', 'seat_a1'), when: { min: 880, until: 1090, label: 'the session in Hall B' } });
      else {
        if (!f.lettersDone) out.push({ main: true, text: 'Ask Kareem for his letter cards, at the masjid from half past five.', at: kar, needs: 'kareem' });
        lessons();
        if (!f.egyptReady) out.push({ main: true, text: 'Pack the journal for Egypt, at the desk.', at: desk });
        else out.push({ main: true, text: 'Take the bus from the stop by the walled garden when you are ready.', at: prop('bw_street', 'busstop') });
        if (f.lettersDone && lessonsDone() && !f.kareemFarewell) out.push({ text: 'Tell Kareem you have them.', at: kar, needs: 'kareem' });
        if (f.ellisMet && !f.ellisBye) out.push({ text: 'Ellis is in his yard in the afternoon.', at: who('ellis', spot('bw_street', 'ellis')), when: ELLIS });
      }
      if (canRecall()) out.push({ text: 'At the desk: cover the page and recall the reference.', at: desk });
    }
    for (const l of out) if (l.needs === 'kareem' && !l.when) l.when = { min: 1050, until: 1290, label: 'Kareem is at the masjid' };
    return out;
  };
})();

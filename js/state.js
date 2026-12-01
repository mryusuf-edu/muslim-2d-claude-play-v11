'use strict';
/* One continuous life record. The childhood journal and the adult phone are two skins over this same data. */
(function () {
  const PREFIX = 'muslim.claude08.v11.';   // public v1.1 page only: it shares a web address with the v1.0 page, so it keeps its own saves and never writes to v1.0's
  G.SAVE_PREFIX = PREFIX;
  G.CHAPTERS = {
    detroit: { name: 'Detroit', place: 'Detroit', age: 6, year: 2003, kind: 'lived', device: 'journal' },
    chicago: { name: 'Chicago', place: 'Maple Street, near Chicago', age: 10, year: 2007, kind: 'lived', device: 'journal', days: true },
    university: { name: 'University', place: 'Cedar Bluff University', age: 18, year: 2015, kind: 'lived', device: 'phone', days: true },
    bellwether: { name: 'Bellwether', place: 'Bellwether, Missouri', age: 22, year: 2019, kind: 'lived', device: 'phone', days: true },
    ramadan: { name: 'Ramadan', place: 'Linden Street, Bellwether', age: 23, year: 2020, kind: 'lived', device: 'phone', days: true },
    egypt: { name: 'Egypt', place: 'Palm Lane, Egypt', age: 25, year: 2022, kind: 'lived', device: 'phone', days: true },
    madinah: { name: 'Madinah', place: 'The Palm Grove quarter, Madinah', age: 27, year: 2024, kind: 'lived', device: 'phone', days: true },
    morocco: { name: 'Morocco', place: 'The old quarter, Morocco', age: 29, year: 2026, kind: 'imagined', device: 'phone', days: true },
    middle: { name: 'The middle years', place: 'The old quarter, Morocco', age: 42, year: 2039, kind: 'imagined', device: 'phone' },
    hajj: { name: 'Hajj', place: 'Makkah', age: 57, year: 2054, kind: 'imagined', device: 'phone' },
    elder: { name: 'The later years', place: 'The old quarter, Morocco', age: 62, year: 2059, kind: 'imagined', device: 'phone' }
  };
  G.TRAITS = [
    ['patience', 'Patience'], ['gentleness', 'Gentleness'], ['mercy', 'Mercy'], ['truthfulness', 'Truthfulness'], ['generosity', 'Generosity']
  ];
  G.SKILLS = {
    observation: { name: 'Observation', ability: 'A second look', text: 'Daniel notices small things about people and what they carry.', col: '#49a79b' },
    communication: { name: 'Communication', ability: 'One more question', text: 'Daniel can ask a follow-up question and listen for the answer.', col: '#64a3d2' },
    learning: { name: 'Learning', ability: 'Say it back', text: 'Daniel can ask to hear a new word again and repeat it.', col: '#dfa94f' },
    craftsmanship: { name: 'Craftsmanship', ability: 'Steady hands', text: 'Daniel can make and mend small things himself.', col: '#bb563b' }
  };
  G.PEOPLE = {
    marcus: { name: 'Dad', full: 'Marcus, Daniel’s father', look: 'marcus', where: 'Detroit' },
    ruth: { name: 'Mom', full: 'Ruth, Daniel’s mother', look: null, where: 'Detroit' },
    eli: { name: 'Eli', full: 'Eli, childhood friend', look: null, where: 'Chicago' },
    kareem: { name: 'Kareem', full: 'Kareem, Daniel’s mentor', look: 'kareem', where: 'Bellwether masjid' },
    sayyid: { name: 'Amm Sayyid', full: 'Amm Sayyid, keeper of the building', look: 'sayyid', where: 'Palm Lane' },
    hassan: { name: 'Hassan', full: 'Hassan, stationer and bookbinder', look: 'hassan', where: 'Palm Lane' },
    nabil: { name: 'Ustadh Nabil', full: 'Ustadh Nabil, Arabic teacher', look: 'nabil', where: 'The language school' },
    yunus: { name: 'Yunus', full: 'Yunus, classmate', look: 'yunus', where: 'The language school' },
    fathi: { name: 'Amm Fathi', full: 'Amm Fathi, elder of the lane', look: 'fathi', where: 'Palm Lane' },
    ziad: { name: 'Ziad', full: 'Ziad, the bakery’s delivery boy', look: 'ziad', where: 'Palm Lane' },
    sabri: { name: 'Sabri', full: 'Sabri, juice seller', look: 'sabri', where: 'The square' },
    gamal: { name: 'Usta Gamal', full: 'Usta Gamal, baker', look: 'gamal', where: 'The bakery' },
    omar: { name: 'Omar', full: 'Omar, a boy from the square', look: 'omar', where: 'The square' },
    imam: { name: 'Shaykh Mustafa', full: 'Shaykh Mustafa, imam of the lane’s masjid', look: 'imam', where: 'The masjid' },
    driss: { name: 'Si Driss', full: 'Si Driss, school administrator', look: 'driss', where: 'School Lane, Morocco' }
  };
  /* History Daniel starts with when a life begins part-way. A chapter that is played is never given. */
  const ORDER = G.ORDER = ['detroit', 'chicago', 'university', 'bellwether', 'ramadan', 'egypt', 'madinah', 'morocco', 'middle', 'hajj', 'elder'];
  const gp = (ch, age, where, trust, learned) => ({ met: true, origin: 'given', at: { ch, age, given: true }, where, trust, learned: [{ text: learned, at: { ch, age, given: true }, origin: 'given' }], remembers: [] });
  const gl = (s, id, where, age) => { if (!s.lessons[id]) { const at = { ch: 'middle', age, given: true }; s.lessons[id] = { first: { where, at }, log: [{ mode: 'encounter', where, at }], given: true }; } };
  const GIVEN = {
    detroit: { events: [[0, 'Born in Detroit to Marcus and Ruth.'], [6, 'By the river with Dad, Daniel asked: “Why are we here?”'], [6, 'His teacher’s farewell letter came with the family from Detroit.']] },
    chicago: { events: [[10, 'In fifth grade near Chicago, a boy who remembered being left out invited Daniel and several others over. His name was Eli.'], [11, 'Eli’s family moved away. The friendship ended without a quarrel.']],
      people: { eli: gp('chicago', 10, 'Chicago', 60, 'He was the first to invite Daniel to play after the move.') } },
    university: { events: [[20, 'At Cedar Bluff University, students who used to eat together began sitting apart. Daniel kept wondering about his friend’s empty chair.'], [22, 'Graduated from Cedar Bluff University.']] },
    bellwether: { events: [[23, 'Lockdown. Daniel wrote in his journal and found Ash-Sharh 94:5–6.'], [23, 'Read Malcolm X’s account of Hajj. Met Kareem at the Bellwether masjid.'], [23, 'Daniel accepted Islam with Kareem. His answer to the old question: he is here to worship Allah alone.']],
      people: { kareem: gp('bellwether', 23, 'Bellwether Masjid', 70, 'He welcomed Daniel by name on his first visit to the masjid.') }, after: s => { s.flags.muslim = true; s.flags.adultGiven = true; } },
    ramadan: { events: [[23, 'His first Ramadan, in Bellwether: the meal before dawn, the long day, dates and water at sunset.'], [23, 'His first Eid al-Fitr: breakfast outside, and a place kept for him beside a neighbour.']],
      after: s => { s.fasting = s.fasting || { days: [], first: null, illnessStudy: [] }; if (!s.fasting.first) s.fasting.first = { id: 'first-ramadan', given: true, fastDay: 1, eid: { given: true } }; s.flags.ramadanDone = true; } },
    egypt: { events: [[25, 'Kareem’s lessons in wudu and the prayer, each shown on his own before leaving Bellwether.'], [25, 'Studied Arabic for a year on Palm Lane in Egypt, under Ustadh Nabil.']],
      after: s => { for (const k of ['wuduLesson', 'salahLesson']) { s.worship[k].guided = s.worship[k].independent = true; s.worship[k].given = true; } s.flags.lettersDone = true; s.money.credits += 25; s.money.tx.push({ id: 'given-egypt', amount: 25, from: 'Saved in Egypt', to: 'Daniel', reason: 'Carried to Madinah', kind: 'given', at: { ch: 'egypt', age: 25, given: true }, after: s.money.credits }); } },
    madinah: { events: [[27, 'In Madinah a neighbour, Abu Salih, showed Daniel two ways to the masjid: by the split palm and by the last awning.'], [27, 'The same Abu Salih, his landlord, gave him until the first of the month to pay the rent.']],
      people: { salih: gp('madinah', 27, 'The Palm Grove quarter, Madinah', 65, 'He gave a student until the first of the month to pay, and asked nothing for it.') },
      after: s => { const at = { ch: 'madinah', age: 27, given: true }, where = 'in Madinah, when Abu Salih gave him until the first to pay the rent'; if (!s.lessons.trade) s.lessons.trade = { first: { where, at }, log: [{ mode: 'encounter', where, at }], given: true }; } },
    morocco: { events: [[29, 'The first spring in Morocco. Sami saw over the park wall from Daniel’s shoulders.'], [31, 'His own studio beside the school: a first order, a day given to the customer, and payment on market day.']],
      people: { driss: gp('morocco', 31, 'School Lane, Morocco', 62, 'He paid Daniel’s first invoice in full on market day.') },
      after: s => { s.flags.earlyRide = true; s.flags.rideGiven = true; s.acts.morocco = 2; } },
    middle: { events: [[42, 'Kept the stock sheet of the community pantry at the school: five parcels counted, two reserved, and the family met at half past three.'], [51, 'Two sons and one team list. Both names stayed on it; a torn scorecard was admitted and mended.']],
      people: { ilyas: gp('middle', 51, 'Home', 75, 'Daniel’s second son. He admitted tearing the scorecard, and taped it himself.'), zaki: gp('middle', 51, 'Home', 75, 'Daniel’s youngest son. His name stayed on the team list, in pen.') },
      after: s => { gl(s, 'trust', 'at the school pantry in Morocco', 42); gl(s, 'envy', 'at home in Morocco, over a team list', 51); gl(s, 'forgive', 'at the park bench in Morocco, over a torn scorecard', 51); s.flags.repairedCard = true; s.flags.familyList = 'given'; s.acts.middle = 2; } },
    hajj: { events: [[57, 'Daniel made Hajj with a group from the old quarter, and told the journey at home.']],
      after: s => { s.flags.hajjDone = true; s.flags.hjTold = 'given'; s.hj = { i: -1, done: {}, lastMina: 12, given: true }; } }
  };

  function blank() {
    const traits = {};
    for (const [k] of G.TRAITS) traits[k] = { v: 35, log: [] };
    return {
      v: 1, version: G.VERSION, slot: 1, createdAt: Date.now(), playMs: 0, entry: 'begin',
      chapter: 'detroit', age: 6, map: 'detroit', pos: { x: 0, y: 0, dir: 'down' },
      clock: { day: 1, min: 16 * 60 + 20 },
      flags: {}, events: [], people: {}, unread: {},
      skills: { points: 0, earned: [], ranks: { observation: 0, communication: 0, learning: 0, craftsmanship: 0 }, uses: [], xpFill: 1 },   // xpFill: a life begun in v1.1 earns its marks as it plays; only a v1.0 save is given them on loading
      traits,
      arabic: { letters: {}, words: {} },
      money: { credits: 0, tx: [], n: 0 },
      job: {}, jobs: {}, business: { orders: [], costs: [] }, lessons: {}, bw: { act: 0 }, acts: {}, fasting: { days: [], first: null, illnessStudy: [] },
      worship: { wuduLesson: { guided: false, independent: false, step: 0, mode: null }, salahLesson: { guided: false, independent: false, step: 0, mode: null }, wudu: { valid: false }, prayers: [], cases: {} },
      promises: {}, items: {}, discovered: {}, seen: {},
      settings: { text: 1, markers: true, motion: true }
    };
  }
  G.newState = function (entry, slot) {
    const s = blank(); s.entry = entry; s.slot = slot || 1;
    G.state = s;
    const L = G.life;
    L.givenPerson('marcus', 'Daniel’s father.'); L.givenPerson('ruth', 'Daniel’s mother.');
    if (entry !== 'begin') L.giveBefore(entry);
    if (entry === 'egypt') L.arriveEgyptDefaults();
    if (entry !== 'begin' && G.CHAPTERS[entry].device === 'phone') s.flags.phone = true;
    return s;
  };

  const L = G.life = {
    stamp() { const s = G.state, c = G.CHAPTERS[s.chapter]; return { ch: s.chapter, age: s.age != null ? s.age : c.age, day: s.clock.day, min: Math.floor(s.clock.min) }; },
    fmt(st) {
      const names = { detroit: 'Detroit', chicago: 'Chicago', university: 'University', bellwether: 'Bellwether', ramadan: 'Bellwether', egypt: 'Egypt', madinah: 'Madinah', morocco: 'Morocco', middle: 'Morocco', hajj: 'Hajj', elder: 'Morocco' };
      if (st.given) return names[st.ch] + ' · age ' + st.age;
      if (st.ch === 'egypt') return 'Egypt · Day ' + st.day + ' · ' + G.fmtTime(st.min);
      return names[st.ch] + ' · age ' + st.age + (st.ch === 'morocco' && st.day ? ' · Day ' + st.day : '') + ' · ' + G.fmtTime(st.min);
    },
    given(e) { G.state.events.push({ t: { ch: e.ch, age: e.age, given: true }, type: 'memory', text: e.text, origin: 'given', kind: e.kind }); },
    givenPerson(id, learned) { G.state.people[id] = { met: true, origin: 'given', at: { ch: 'detroit', age: 0, given: true }, where: G.PEOPLE[id].where, trust: 70, learned: learned ? [{ text: learned, at: { ch: 'detroit', age: 0, given: true }, origin: 'given' }] : [], remembers: [] }; },
    /* add, as given history, every chapter before `ch` that this life has neither played nor already been given */
    giveBefore(ch) {
      const s = G.state;
      for (const c of ORDER) {
        if (c === ch) break;
        const g = GIVEN[c]; if (!g || s.flags['played_' + c] || s.flags['given_' + c]) continue;
        s.flags['given_' + c] = true;
        for (const [age, text] of g.events) L.given({ ch: c, age, text, kind: 'lived' });
        for (const id in (g.people || {})) if (!s.people[id] || !s.people[id].met) s.people[id] = JSON.parse(JSON.stringify(g.people[id]));
        if (g.after) g.after(s);
      }
    },
    earlyYears() { L.giveBefore('bellwether'); },
    jumpToAdult() { L.giveBefore('egypt'); },
    arriveEgyptDefaults() { const s = G.state; if (s.flags.egyptGiven) return; s.flags.egyptGiven = true; s.money.credits += 20; s.money.tx.push({ id: 'given-savings', amount: 20, from: 'Savings from Bellwether', to: 'Daniel', reason: 'Carried to Egypt', kind: 'given', at: { ch: 'egypt', age: 25, given: true }, after: s.money.credits }); },

    flag(k, v) { if (v === undefined) return G.state.flags[k]; G.state.flags[k] = v; G.saveSoon(); return v; },
    mark(app) { G.state.unread[app] = true; G.bus.emit('unread'); },
    event(type, text, refs) {
      const e = { t: L.stamp(), type, text, origin: 'earned' };
      if (refs) Object.assign(e, refs);
      G.state.events.push(e); G.saveSoon(); return e;
    },
    person(id) { const s = G.state; return s.people[id] || (s.people[id] = { met: false, trust: 50, learned: [], remembers: [] }); },
    meet(id, where) {
      const p = L.person(id);
      if (p.met) return false;
      p.met = true; p.origin = 'earned'; p.at = L.stamp(); p.where = where || G.PEOPLE[id].where;
      L.event('person', 'Met ' + G.PEOPLE[id].name + (where ? ' ' + where : '') + '.', { person: id });
      L.mark('people'); G.ui.toast('people', 'People', G.PEOPLE[id].name + ' added'); return true;
    },
    learn(id, text) {
      const p = L.person(id);
      if (p.learned.some(x => x.text === text)) return;
      p.learned.push({ text, at: L.stamp(), origin: 'earned' });
      L.event('person', 'Learned about ' + G.PEOPLE[id].name + ': ' + text, { person: id });
      L.mark('people'); G.ui.toast('people', 'People · ' + G.PEOPLE[id].name, text);
    },
    remembers(id, key, text) {
      const p = L.person(id);
      const old = p.remembers.find(x => x.key === key);
      if (old) { old.text = text; old.at = L.stamp(); } else { p.remembers.push({ key, text, at: L.stamp() }); if (G.PEOPLE[id] && p.met) G.ui.toast('people', G.PEOPLE[id].name + ' will remember', G.esc(text), 'mem'); }
      L.mark('people'); G.saveSoon();
    },
    /* something Daniel and this person talked through, kept as a dated conversation on their page (always played, never given) */
    spoke(id, text) {
      const p = L.person(id); p.talks = p.talks || [];
      if (p.talks.some(x => x.text === text)) return false;
      p.talks.push({ text, at: L.stamp() }); L.mark('people'); G.saveSoon(); return true;
    },
    recalls(id, key) { const p = G.state.people[id]; return !!(p && p.remembers.some(x => x.key === key)); },
    trust(id, d, why) {
      const p = L.person(id), before = p.trust;
      p.trust = G.clamp(p.trust + d, 0, 100);
      (p.trustLog = p.trustLog || []).push({ d, why, at: L.stamp(), v: p.trust });
      L.mark('people');
      G.ui.toast('people', G.PEOPLE[id].name + '’s trust ' + (d >= 0 ? '▲' : '▼') + ' ' + before + ' → ' + p.trust, why, d < 0 ? 'down' : 'up');
      G.saveSoon();
    },
    trait(name, d, why, encounter) {
      const t = G.state.traits[name], before = t.v;
      t.v = G.clamp(t.v + d, 0, 100);
      t.log.push({ d, why, encounter, at: L.stamp(), v: t.v });
      const label = G.TRAITS.find(x => x[0] === name)[1];
      L.event('trait', label + ' ' + (d >= 0 ? '+' : '') + d + ': ' + why, { trait: name });
      L.mark('character');
      G.ui.toast('character', label + ' ' + (d >= 0 ? '▲' : '▼') + ' ' + before + ' → ' + t.v, why, d < 0 ? 'down' : 'up');
    },
    skillPoint(source) {
      const s = G.state.skills;
      if (s.earned.some(e => e.source === source)) return false;
      s.points++; s.earned.push({ source, at: L.stamp() });
      L.event('skill', 'Earned a skill point: ' + source + '.', { skill: 'point' });
      L.mark('skills'); G.ui.toast('skills', 'Skill point earned', source + ' · spend it in Skills'); return true;
    },
    spendSkill(k) {
      const s = G.state.skills;
      if (s.points < 1 || s.ranks[k] >= 1) return false;
      s.points--; s.ranks[k] = 1; (s.bought = s.bought || []).push({ skill: k, at: L.stamp() });
      L.event('skill', 'Spent a point on ' + G.SKILLS[k].name + ': ' + G.SKILLS[k].ability + '.', { skill: k });
      G.saveSoon(); return true;
    },
    has(k) { return G.state.skills.ranks[k] > 0; },
    usedSkill(k, where, text, without) {
      G.state.skills.uses.push({ skill: k, where, text, with: !without, at: L.stamp() });
      if (!without) { L.event('skill', G.SKILLS[k].name + ' made this possible: ' + text, { skill: k }); L.mark('skills'); G.ui.toast('skills', G.SKILLS[k].name + ' made this possible', text); }
      G.saveSoon();
    },
    /* Arabic: mode is 'encounter' | 'hinted' | 'independent'; ctx 'lesson' | 'world' */
    word(id, mode, where, ctx) {
      const A = G.state.arabic, W = G.WORDS[id];
      let w = A.words[id], isNew = false;
      if (!w) { w = A.words[id] = { first: { where, at: L.stamp() }, log: [] }; isNew = true; }
      w.log.push({ mode, where, ctx: ctx || 'world', at: L.stamp() });
      if (isNew) { L.event('arabic', 'New word: ' + W.ar + ' (' + W.en + '), ' + where + '.', { word: id }); L.mark('arabic'); G.ui.toast('arabic', 'Dictionary · new word', G.ar(W.ar) + ' · ' + W.en, 'ar'); }
      else if (mode !== 'encounter') { L.event('arabic', (mode === 'independent' ? 'Used on his own: ' : 'Used with a hint: ') + W.ar + ' (' + W.en + '), ' + where + '.', { word: id }); L.mark('arabic'); G.ui.toast('arabic', mode === 'independent' ? 'Arabic · used on his own' : 'Arabic · used with a hint', G.ar(W.ar) + ' · ' + where, 'ar'); }
      G.saveSoon(); return isNew;
    },
    knows(id) { return !!G.state.arabic.words[id]; },
    wordCount(id, mode, ctx) { const w = G.state.arabic.words[id]; return w ? w.log.filter(x => x.mode === mode && (!ctx || x.ctx === ctx)).length : 0; },
    letter(id, mode, where) {
      const A = G.state.arabic, Lt = G.LETTERS[id];
      let l = A.letters[id], isNew = false;
      if (!l) { l = A.letters[id] = { first: { where, at: L.stamp() }, log: [] }; isNew = true; }
      l.log.push({ mode, where, at: L.stamp() });
      if (isNew) { L.event('arabic', 'New letter: ' + Lt.ar + ' (' + Lt.name + '), ' + where + '.', { letter: id }); L.mark('arabic'); G.ui.toast('arabic', 'Letters · ' + Lt.name, G.ar(Lt.ar) + ' · ' + where, 'ar'); }
      G.saveSoon();
    },
    /* sourced lesson records. mode: 'encounter' | 'hinted' | 'independent' | 'applied' (acted on in a later scene, unprompted) */
    lesson(id, mode, where) {
      const s = G.state, D = G.LESSONS[id]; let r = s.lessons[id], isNew = false;
      if (!r) { r = s.lessons[id] = { first: { where, at: L.stamp() }, log: [] }; isNew = true; }
      r.log.push({ mode, where, at: L.stamp() });
      const verb = mode === 'encounter' ? (isNew ? 'Found: ' : 'Met again: ') : mode === 'applied' ? 'Acted on: ' : mode === 'independent' ? 'Recalled on his own: ' : 'Recalled with a clue: ';
      L.event('lesson', verb + D.theme + ' (' + D.ref + '), ' + where + '.', { passage: id });
      L.mark('passages'); G.ui.toast('passages', mode === 'encounter' ? 'Passages · ' + D.theme : mode === 'applied' ? 'Passages · acted on' : mode === 'independent' ? 'Passages · recalled on his own' : 'Passages · recalled with a clue', G.esc(D.ref + ' · ' + where));
      G.saveSoon(); return isNew;
    },
    lessonCount(id, mode) { const r = G.state.lessons[id]; return r ? r.log.filter(x => x.mode === mode).length : 0; },
    pay(amount, o) { // positive: Daniel receives. negative: Daniel pays.
      const m = G.state.money; m.credits += amount; m.n++;
      const tx = { id: 'tx-' + m.n, amount, from: o.from, to: o.to, reason: o.reason, kind: o.kind, at: L.stamp(), after: m.credits };
      if (o.ref) tx.ref = o.ref;
      m.tx.push(tx);
      L.event('money', (amount >= 0 ? 'Received ' : 'Paid ') + Math.abs(amount) + ' Credits: ' + o.reason + '.', { tx: tx.id });
      L.mark('wallet'); G.ui.toast('wallet', (amount >= 0 ? '+' : '−') + Math.abs(amount) + ' Credits', o.reason + ' · wallet now ' + m.credits, amount >= 0 ? 'up' : null);
      G.bus.emit('money'); G.save(); return tx;
    },
    item(id, n) { const it = G.state.items; it[id] = (it[id] || 0) + (n == null ? 1 : n); if (it[id] <= 0) delete it[id]; G.saveSoon(); },
    hasItem(id) { return (G.state.items[id] || 0) > 0; },
    promise(id, o) { G.state.promises[id] = Object.assign({ status: 'open', at: L.stamp() }, o); L.event('promise', 'Promised ' + G.PEOPLE[o.to].name + ': ' + o.what + '.', { person: o.to }); L.mark('life'); },
    promiseSet(id, status) { const p = G.state.promises[id]; if (!p) return; p.status = status; p.doneAt = L.stamp(); G.saveSoon(); },
    prayed(name, how) { G.state.worship.prayers.push({ name, how, at: L.stamp() }); L.event('worship', 'Prayed ' + name + (how === 'row' ? ' in the row at the masjid.' : ' on his own.'), { prayer: name }); L.mark('prayer'); },
    wudu(valid, why) {
      const w = G.state.worship.wudu; w.valid = valid; w.at = L.stamp(); w.why = why;
      if (valid) L.event('worship', 'Made wudu.', {}); else L.event('worship', 'Wudu no longer valid: ' + why + '.', {});
      L.mark('prayer'); G.saveSoon();
    }
  };

  /* ---------- storage ---------- */
  let saveTimer = null;
  G.save = function () {
    if (!G.state || G.rehearsal) return;
    try {
      const sc = G.scene;
      if (sc && !sc.live && sc.snap) {
        // inside a scene: write the life as it stood when the scene began, with the answers given so far (see engine.js, scenes)
        const o = JSON.parse(sc.snap);
        o.settings = G.state.settings; o.playMs = G.state.playMs; o.savedAt = Date.now(); if (G.state.qa) o.qa = G.state.qa;
        o.resume = { entry: sc.entry, log: sc.log, asked: !!sc.asked, line: G.ui && G.ui.lastLine ? (G.ui.lastLine.who || '') : '' };
        localStorage.setItem(PREFIX + 'slot' + o.slot, JSON.stringify(o));
        return;
      }
      if (G.player && G.world && G.world.map) { G.state.map = G.world.map.id; G.state.pos = { x: Math.round(G.player.x), y: Math.round(G.player.y), dir: G.player.dir }; }
      G.state.savedAt = Date.now(); delete G.state.resume;
      localStorage.setItem(PREFIX + 'slot' + G.state.slot, JSON.stringify(G.state));
    } catch (err) { console.warn('save failed', err); }
  };
  /* what a save would say about itself: the life, Daniel's age, the place, the hour */
  G.saveLine = function (st) {
    st = st || G.state; if (!st) return '';
    const c = G.CHAPTERS[st.chapter] || {}, m = G.world && G.world.maps[st.map];
    return (st.slot === 9 ? 'The QA life' : 'Life ' + st.slot) + ' · Daniel, age ' + (st.age != null ? st.age : c.age) + ' · ' + ((m && m.name) || c.place || '') + ' · ' + G.fmtTime(st.clock.min);
  };
  /* ---------- options kept for this browser, not for one life (v1.1) ---------- */
  const OPT_KEY = PREFIX + 'options';
  const OPT_DEF = { text: 1, markers: true, motion: true, instant: false, sfx: .6, mute: false, bright: 1, contrast: 1, sat: 1, crowd: 'full', keys: null };
  G.OPT_DEF = OPT_DEF;
  G.opts = (function () { try { const o = JSON.parse(localStorage.getItem(OPT_KEY) || 'null'); if (o && typeof o === 'object') return Object.assign({}, OPT_DEF, o, { _saved: true }); } catch (err) { /* ignore */ } return Object.assign({}, OPT_DEF); })();
  G.optsSave = function () { try { const o = Object.assign({}, G.opts); delete o._saved; localStorage.setItem(OPT_KEY, JSON.stringify(o)); G.opts._saved = true; } catch (err) { /* ignore */ } };
  G.saveSoon = function () { clearTimeout(saveTimer); saveTimer = setTimeout(G.save, 250); };
  G.load = function (slot) {
    try { const raw = localStorage.getItem(PREFIX + 'slot' + slot); if (!raw) return null; const s = JSON.parse(raw); if (!s || s.v !== 1) return null; s.lessons = s.lessons || {}; s.jobs = s.jobs || {}; s.bw = s.bw || { act: 0 }; s.acts = s.acts || {}; s.fasting = s.fasting || { days: [], first: null, illnessStudy: [] }; return s; } catch (err) { return null; }
  };
  G.checkpoint = function (name) { try { G.save(); localStorage.setItem(PREFIX + 'check.' + name + '.slot' + G.state.slot, JSON.stringify(G.state)); } catch (err) { /* ignore */ } };
  G.loadCheckpoint = function (name, slot) { try { const raw = localStorage.getItem(PREFIX + 'check.' + name + '.slot' + slot); return raw ? JSON.parse(raw) : null; } catch (err) { return null; } };
  G.erase = function (slot) { for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIX) && k.endsWith('slot' + slot)) localStorage.removeItem(k); };
  addEventListener('pagehide', () => G.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });
})();

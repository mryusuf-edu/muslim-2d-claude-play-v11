'use strict';
/* Daniel's paper journal (childhood) and phone (from about eighteen): two skins over the same life record. */
(function () {
  const D = document.getElementById('device'), esc = G.esc, L = () => G.life, S = () => G.state;
  G.APPCOL = { life: '#49a79b', people: '#d98a4e', skills: '#64a3d2', character: '#b58fd0', arabic: '#dfa94f', passages: '#8a6fb0', wallet: '#f5c24d', prayer: '#2c7d7a', map: '#7bb052', settings: '#948d89' };
  const APPS = [['life', 'Life'], ['people', 'People'], ['skills', 'Skills'], ['character', 'Character'], ['arabic', 'Arabic'], ['passages', 'Passages'], ['wallet', 'Wallet'], ['prayer', 'Prayer'], ['map', 'Map'], ['settings', 'Settings']];
  const JT0 = [['life', 'My days'], ['people', 'People'], ['arabic', 'Arabic'], ['skills', 'Things I can do'], ['character', 'Me'], ['wallet', 'Pocket']];
  const jtabs = () => (S() && S().chapter !== 'detroit' ? JT0.concat([['map', 'Map']]) : JT0);   // v1.2: the notebook has a map once there is a street to walk (Maple Street)
  const ICON = {
    life: ['............', '.a..........', '.a..........', '.aaaa.......', '....a..aaa..', '....a..a.a..', '....aaaa.a..', '.........a..', '......aaaa..', '......a.....', '......a.....', '............'],
    people: ['............', '..aaa...aa..', '..aaa..aaaa.', '..aaa..aaaa.', '...a....aa..', '.aaaaa.aaaa.', '.aaaaaaaaaaa', '.aaaaaaaaaaa', '.aaaaaaaaaaa', '.aaaaa.aaaaa', '............', '............'],
    skills: ['.....aa.....', '....aaaa....', '...aabbaa...', '..aabbbbaa..', '.aabbbbbbaa.', 'aabbbbbbbbaa', 'aabbbbbbbbaa', '.aabbbbbbaa.', '..aabbbbaa..', '...aabbaa...', '....aaaa....', '.....aa.....'],
    character: ['............', '.aa.........', '.aa......aa.', '.aa..aa..aa.', '.aa..aa..aa.', '.aa..aa..aa.', '.aa..aa..aa.', '.aa..aa..aa.', '.aa..aa..aa.', '.aa..aa..aa.', 'aaaaaaaaaaaa', '............'],
    passages: ['............', '.aaaaa.aaaaa', '.abbba.abbba', '.abbba.abbba', '.abaaa.aaaba', '.abbba.abbba', '.abaaa.aaaba', '.abbba.abbba', '.aaaaaaaaaaa', '..aaaa.aaaa.', '............', '............'],
    wallet: ['............', '....aaaa....', '..aabbbbaa..', '..abbbbbba..', '..aabbbbaa..', '..abaaaaba..', '..aabbbbaa..', '..abaaaaba..', '..aabbbbaa..', '...aaaaaa...', '............', '............'],
    prayer: ['.....aa.....', '....aaaa....', '...aabbaa...', '..aabbbbaa..', '..abbbbbba..', '..abbbbbba..', '..abbbbbba..', '..abbbbbba..', '..abbbbbba..', '..abbbbbba..', '.aaaaaaaaaa.', '............'],
    map: ['............', '.aaa..aaa...', '.abaaabbaaa.', '.abbbabbbba.', '.abbbabbbba.', '.abbbabbaba.', '.abbbababba.', '.abbbabbbba.', '.aabbabbbaa.', '...aaaaaa...', '............', '............'],
    settings: ['............', '....aaaa....', '.aa.abba.aa.', '.aaaabbaaaa.', '..abbbbbba..', '.aabbaabbaa.', '.aabbaabbaa.', '..abbbbbba..', '.aaaabbaaaa.', '.aa.abba.aa.', '....aaaa....', '............']
  };
  function iconCanvas(app) {
    const c = G.canvas(12, 12), g = c.getContext('2d'), m = ICON[app]; if (!m) return c;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const ch = m[y][x]; if (ch === '.') continue; g.fillStyle = ch === 'a' ? '#2a1a2e' : '#fff9ea'; g.fillRect(x, y, 1, 1); }
    return c;
  }
  let view = { app: null, sub: null, fold: null }, skinOverride = null;

  const pill = (cls, t) => `<span class="pill ${cls}">${t}</span>`;
  const when = at => at ? L().fmt(at) : '';
  const origin = o => o === 'given' ? pill('given', 'given') : pill('earned', 'earned');

  /* ---------------- pages ---------------- */
  const P = {};
  /* v1.2 · the pages were reordered and reworded after the November 30 review (S01, S02) and the walkthrough of v1.1:
     the task first, then what happened lately; the whole record and the timeline one tap away; future places shown as locks;
     empty sections say what they count; a skill says what it does, what it costs and where it can be tried (only places Daniel has been). */
  const PG = () => G.V12.pages;
  const been = ch => { const f = S().flags; return !!(f['played_' + ch] || f['given_' + ch]); };
  P.life = function () {
    const s = S(), T2 = PG(); let h = '';
    const leads = G.leads ? G.leads() : [], main = leads.filter(l => l.main), other = leads.filter(l => !l.main);
    h += `<div class="h">${esc(T2.now)}</div>`;
    if (main.length) for (const l of main) h += `<div class="lead">◆ ${esc(l.text)}${l.small ? `<small>${esc(l.small)}</small>` : ''}</div>`;
    else h += `<div class="lead opt">${esc(T2.nothing)}</div>`;
    for (const l of other) h += `<div class="lead opt">✦ ${esc(l.text)}${l.small ? `<small>${esc(l.small)}</small>` : ''}<small>${esc(T2.optional)}</small></div>`;
    const nx = G.nextScene && G.nextScene();
    if (nx) h += `<div class="h">The life ahead</div><div class="lead go"><span class="dia"></span><b>${esc(nx.title)}</b><small>${esc(nx.text)}</small><div class="btns" style="margin-top:6px"><button class="b" data-do="next">${esc(nx.button)}</button></div><small>Nothing more is needed where Daniel is. He can stay as long as he likes.</small></div>`;
    const q = s.flags.question || s.events.some(e => /Why are we here/.test(e.text));
    if (q) h += `<div class="box" style="margin:10px 0"><h3>Daniel’s question</h3><div class="rec">“Why are we here?” <span class="when">Detroit · age 6</span></div>${s.flags.muslim ? `<div class="rec">His answer since accepting Islam: he is here to worship Allah alone. <span class="when">Bellwether · age 23 ${s.flags.shahadahEarned ? pill('earned', 'earned') : pill('given', 'given')}</span></div>` : ''}${(() => { const th = G.v11 && G.v11.thread ? G.v11.thread() : []; return th.length > 1 ? `<div class="h" style="margin-top:8px">${esc(G.V11.thread.title)}</div>` + th.map((x, k) => `<div class="rec step"><b>${k + 1}</b> ${esc(x.text)}${x.at ? `<span class="when">${when(x.at)}</span>` : ''}</div>`).join('') : ''; })()}</div>`;
    const ev = s.events.slice().reverse(), mem = ev.filter(e => !/^(skill|arabic|person|trait|money)$/.test(e.type)).slice(0, 5);   // what happened, not the notes the notebook made about it
    h += `<div class="h">${esc(T2.lately)}</div>`;
    if (!mem.length) h += `<div class="rec">${esc(T2.latelyNone)}</div>`;
    for (const e of mem) h += `<div class="rec late ${e.origin === 'given' ? 'given' : ''}">${esc(e.text)}<small class="wh">${when(e.t)}${e.origin === 'given' ? ' ' + pill('given', 'given') : ''}</small></div>`;
    const pr = Object.entries(s.promises);
    if (pr.length) { h += `<div class="h">Promises</div>`; for (const [, p] of pr) h += `<div class="rec">To ${esc(G.PEOPLE[p.to].name)}: ${esc(p.what)} ${pill(p.status === 'kept' ? 'ind' : p.status === 'broken' ? 'rev' : p.status === 'repaired' ? 'hint' : 'enc', p.status === 'broken' ? 'not kept' : p.status)}<span class="when">${when(p.at)}</span></div>`; }
    h += `<details class="fold"${view.fold === 'time' ? ' open' : ''} data-fold="time"><summary>${esc(T2.timeline)}</summary>${lifeline()}<div class="fine">${esc(G.V12.ui.remembered)} ${esc(T2.locks)}</div></details>`;
    h += `<details class="fold"${view.fold === 'all' ? ' open' : ''} data-fold="all"><summary>${esc(T2.all)} · ${s.events.length}</summary>`;
    for (const e of ev.slice(0, 80)) h += `<div class="rec ${e.origin === 'given' ? 'given' : ''}"><span class="when">${when(e.t)}${e.origin === 'given' ? ' ' + pill('given', 'given') : ''}</span>${esc(e.text)}</div>`;
    h += `<div class="fine">${pill('given', 'given')} ${esc(T2.givenNote)}</div></details>`;
    return h;
  };
  /* the timeline: places Daniel has reached are named; the ones ahead are locks */
  function lifeline() {
    const s = S(), pts = [[0, 'Detroit', 'detroit', 3], [10, 'Chicago', 'chicago', 15], [18, 'University', 'university', 28], [22, 'Bellwether', 'bellwether', 41], [25, 'Egypt', 'egypt', 53], [27, 'Madinah', 'madinah', 64], [29, 'Morocco', 'morocco', 74], [57, 'Hajj', 'hajj', 85], [100, 'Eid', 'elder', 96]];
    const cur = G.ORDER.indexOf(s.chapter);
    let h = `<div class="lifeline"><div class="bar"></div><div class="seg lived" style="left:0;width:70%"></div><div class="seg imagined" style="left:70%;right:0"></div>`;
    pts.forEach((p, i) => { const here = p[2] === s.chapter, known = here || been(p[2]) || G.ORDER.indexOf(p[2]) <= cur; h += `<div class="pt ${i % 2 ? 'lo' : ''}${known ? '' : ' lock'}" style="left:${p[3]}%;${here ? 'color:#aa3034;font-weight:800' : ''}">${known ? p[1] + '<br>' + p[0] : '<span class="lk" title="' + esc(PG().lockTitle) + '">▪</span>'}</div>`; });
    return h + '</div>';
  }
  /* v1.1 · a person is shown as they are now, with what happened most recently; what was first learned stays below as a dated memory */
  const ORD = st => (st ? (st.age || 0) * 1e7 + (G.ORDER.indexOf(st.ch) + 1) * 1e5 + (st.day || 0) * 1500 + (st.min || 0) : 0);
  const BORN = { sami: 25.1, ilyas: 39, zaki: 42, bashir: 76 };   // Daniel's age when each was born, from the ages the chapters already give them
  const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const words = n => n < 20 ? NUM[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM[n % 10] : '');
  function latestOf(p) {
    let best = null;
    const see = (text, at, kind, origin) => { if (text && at && (!best || ORD(at) >= ORD(best.at))) best = { text, at, kind, origin }; };
    for (const x of p.learned || []) see(x.text, x.at, 'learned', x.origin);
    for (const x of p.remembers || []) see(x.text, x.at, 'remembers', 'earned');
    for (const x of p.talks || []) see(x.text, x.at, 'talk', 'earned');
    return best;
  }
  function nowOf(id) {
    const s = S(), p = s.people[id], age = s.age != null ? s.age : G.CHAPTERS[s.chapter].age;
    if (BORN[id] != null) {
      const y = age - BORN[id];
      if (y < 0) return '';
      const n = Math.floor(y), near = n < 5 && y - n > .75;
      return (n < 1 ? 'A baby.' : 'Now ' + (near ? 'nearly ' + words(n + 1) : words(n)) + (n >= 18 ? ', a grown man' : '') + '.') + (id === 'sami' && n >= 18 ? ' The boy on Daniel’s shoulders is a memory now.' : '');
    }
    const last = latestOf(p);
    if (last && last.at && last.at.age != null && age - last.at.age >= 2) return 'Last seen when Daniel was ' + last.at.age + '. Daniel is ' + age + ' now.';
    return '';
  }
  G.personNow = nowOf; G.personLatest = id => latestOf(S().people[id] || {});
  P.people = function () {
    const s = S(); let h = '';
    if (view.sub && s.people[view.sub]) {
      const id = view.sub, p = s.people[id], def = G.PEOPLE[id], now = nowOf(id), last = latestOf(p), first = (p.learned || [])[0];
      h += `<div class="person" style="border:none;background:none;padding:0"><span data-portrait="${id}"></span><span><b>${esc(def.name)}</b><small>${esc(def.full)}</small><small>${p.origin === 'given' ? 'Known from ' + when(p.at) : 'Met ' + esc(p.where || def.where) + ' · ' + when(p.at)} ${origin(p.origin)}</small></span></div>`;
      if (now) h += `<div class="h">Now</div><div class="rec now">${esc(now)}</div>`;
      const old = last && last.at && last.at.age != null && (s.age != null ? s.age : G.CHAPTERS[s.chapter].age) - last.at.age >= 2;
      if (last) h += `<div class="h">${old ? 'Last recorded · a memory from then, not a description of now' : 'Most recently'}</div><div class="rec latest"><span class="when">${when(last.at)} ${origin(last.origin)}</span>${esc(last.text)}${last.kind === 'remembers' ? ` <small>(what ${esc(def.name)} remembers)</small>` : last.kind === 'talk' ? ' <small>(a conversation)</small>' : ''}</div>`;
      if (p.talks && p.talks.length) { h += `<div class="h">Conversations Daniel had with ${esc(def.name)} ${pill('earned', 'played')}</div>` + p.talks.slice().reverse().map(x => `<div class="rec"><span class="when">${when(x.at)}</span>${esc(x.text)}</div>`).join(''); }
      h += `<div class="h">Trust with Daniel (this person only)</div><div class="meter trust"><i style="width:${p.trust}%"></i><span>${p.trust} / 100</span></div>`;
      if (p.trustLog) for (const t of p.trustLog.slice().reverse()) h += `<div class="rec"><span class="when">${when(t.at)}</span>${t.d >= 0 ? '▲ +' : '▼ '}${t.d} · ${esc(t.why)}</div>`;
      h += `<div class="h">What Daniel learned about ${esc(def.name)} · each as it was at the time</div>`;
      h += p.learned.length ? p.learned.map((x, k) => `<div class="rec ${x.origin === 'given' ? 'given' : ''}"><span class="when">${when(x.at)} ${origin(x.origin)}${k === 0 && p.learned.length > 1 ? ' ' + pill('enc', 'first memory') : ''}</span>${esc(x.text)}</div>`).join('') : `<div class="rec">Nothing yet.</div>`;
      h += `<div class="h">What ${esc(def.name)} remembers</div>`;
      h += p.remembers.length ? p.remembers.map(x => `<div class="rec"><span class="when">${when(x.at)}</span>${esc(x.text)}</div>`).join('') : `<div class="rec">Nothing in particular yet.</div>`;
      if (p.origin === 'given' || (p.learned || []).some(x => x.origin === 'given')) h += `<div class="fine">${pill('given', 'given')} is history this life began with. ${pill('earned', 'earned')} is what was played.</div>`;
      return h;
    }
    const ids = Object.keys(s.people).filter(id => s.people[id].met);
    ids.sort((a, b) => ORD((latestOf(s.people[b]) || {}).at || s.people[b].at) - ORD((latestOf(s.people[a]) || {}).at || s.people[a].at));
    if (!ids.length) return '<div class="rec">No one yet.</div>';
    for (const id of ids) { const p = s.people[id], def = G.PEOPLE[id]; const now = nowOf(id), last = latestOf(p); h += `<button class="person" data-sub="${id}"><span data-portrait="${id}"></span><span><b>${esc(def.name)} ${origin(p.origin)}</b><small>${esc(def.full)}${now && BORN[id] != null ? ' · ' + esc(now.split('.')[0].toLowerCase()) : ''}</small>${last ? `<small>${esc(when(last.at))}: “${esc(last.text)}”</small>` : ''}</span></button>`; }
    return h;
  };
  P.skills = function () {
    const s = S().skills, T2 = PG(); let h = `<div class="wallet" style="background:#eaf3fb"><div><div class="n">${s.points}</div><small>skill point${s.points === 1 ? '' : 's'} to spend</small></div><div class="fine" style="font-size:.86rem">${esc(s.points ? T2.pointHave : T2.pointNone)}</div></div>`;
    for (const k in G.SKILLS) {
      const d = G.SKILLS[k], own = s.ranks[k] > 0, tr = T2.tryAt[k].filter(x => been(x[0])).map(x => x[1]);
      h += `<div class="skill"><h4><span><span class="sw" style="background:${d.col}"></span><b>${d.name}</b></span>${own ? pill('ind', 'learned') : ''}</h4>`;
      h += `<p><b>${esc(T2.does)}</b> ${esc(d.ability)}: ${esc(d.text)}</p>`;
      h += own ? `<p><b>${esc(T2.has)}</b> ${esc(T2.hasText)}</p>` : `<p><b>${esc(T2.cost)}</b> ${esc(T2.costText)} <button class="b" style="padding:3px 10px;font-size:.84rem;margin-left:6px" data-spend="${k}" ${s.points < 1 ? 'disabled' : ''}>${s.points < 1 ? esc(T2.needPoint) : esc(T2.learn)}</button></p>`;
      if (tr.length) h += `<p><b>${esc(T2.tryIt)}</b> ${tr.map(esc).join('; ')}.</p>`;
      const uses = s.uses.filter(u => u.skill === k);
      for (const u of uses.slice(-3)) h += `<p class="fine">${u.with ? '◆ With it' : '◇ Without it'} · ${when(u.at)} · ${esc(u.text)}</p>`;
      if (G.COMPARE && G.COMPARE[k] && (uses.length || own)) h += compare(k, uses);
      if (G.v11 && G.v11.skillHtml) h += G.v11.skillHtml(k, when);
      h += `</div>`;
    }
    if (s.earned.length) { h += `<div class="h">${esc(T2.earned)}</div>`; for (const e of s.earned) h += `<div class="rec"><span class="when">${when(e.at)}</span>${esc(e.source)}</div>`; }
    h += `<div class="fine" style="margin:8px 2px">${esc(T2.skillsNote)}</div>`;
    return h;
  };
  function compare(k, uses) {
    const c = G.COMPARE[k], a = uses.filter(u => !u.with).pop(), b = uses.filter(u => u.with).pop();
    const col = (title, lines, seen) => `<div><h5>${title}</h5>${lines.map(l => `<div class="ln ${l[0] === 'Daniel' ? 'me' : ''}"><b>${esc(l[0])}:</b> ${esc(l[1])}</div>`).join('')}<div class="fine">${seen ? 'You played this: ' + when(seen.at) : 'Not played yet in this life'}</div></div>`;
    return `<div class="fine" style="margin-top:6px"><b>The same encounter, both ways</b> · ${esc(c.title)}</div><div class="cmp">${col('Without ' + G.SKILLS[k].name, c.without, a)}${col('With ' + G.SKILLS[k].name, c.with, b)}</div>`;
  }
  P.character = function () {
    const s = S(), T2 = PG(); let h = `<div class="fine" style="margin:0 2px 6px;font-size:.86rem">${esc(T2.traitsIntro)}</div>`;
    for (const [k, label] of G.TRAITS) {
      const t = s.traits[k], open = view.sub === k, last = t.log[t.log.length - 1];
      h += `<button class="trait" data-sub="${open ? '' : k}"><b>${label}</b><div class="meter"><i style="width:${t.v}%"></i><span>${t.v} of 100</span></div>`;
      if (open) h += t.log.length ? t.log.slice().reverse().map(x => `<div class="rec"><b>${x.d >= 0 ? '+' : '−'}${Math.abs(x.d)}</b> ${esc(T2.because)} ${esc(lc(x.why))}${x.encounter ? ` <span class="when">${esc(x.encounter)} · ${when(x.at)}</span>` : ''}</div>`).join('') + `<div class="fine">${esc(T2.startsAt)}</div>` : `<div class="rec">${esc(T2.noChange)}</div>`;
      else h += `<small class="fine">${last ? esc(T2.lastChange) + ' ' + (last.d >= 0 ? '+' : '−') + Math.abs(last.d) + ' ' + esc(T2.because) + ' ' + esc(lc(last.why)) + '.' + (t.log.length > 1 ? ' ' + (t.log.length - 1) + ' ' + esc(T2.earlier) : '') : esc(T2.noChange)}</small>`;
      h += `</button>`;
    }
    h += `<div class="note">These meters are game feedback about conduct Daniel modelled in play. Sincerity, iman and Allah’s acceptance are outside any score. Trust belongs to each person separately and is shown under People.</div>`;
    return h;
  };
  const lc = t => { t = String(t || ''); return t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, ''); };
  P.arabic = function () {
    const A = S().arabic, T2 = PG(); let h = `<div class="h">${esc(T2.letters)}</div>`;
    const ls = Object.keys(A.letters);
    if (!ls.length) h += `<div class="rec">${esc(T2.lettersNone)}</div>`;
    else { h += `<div class="letters">`; for (const id of ls) { const d = G.LETTERS[id], l = A.letters[id]; const ind = l.log.some(x => x.mode === 'independent'), hint = l.log.some(x => x.mode === 'hinted'); h += `<div class="lt">${G.ar(d.ar)}<div style="font-size:.74rem;font-weight:800">${d.name}</div>${ind ? pill('ind', 'found alone') : hint ? pill('hint', 'with a hint') : pill('enc', 'met')}</div>`; } h += `</div>`; for (const id of ls) h += `<div class="fine">${G.LETTERS[id].name}: first met ${esc(A.letters[id].first.where)} · ${when(A.letters[id].first.at)}</div>`; }
    h += `<div class="h">${esc(T2.words)}</div>`;
    const ws = Object.keys(A.words);
    if (!ws.length) h += `<div class="rec">${esc(T2.wordsNone)}</div>`;
    for (const id of ws) {
      const d = G.WORDS[id], w = A.words[id], n = m => w.log.filter(x => x.mode === m).length, out = w.log.filter(x => x.mode !== 'encounter'), last = out[out.length - 1];
      // the word, its meaning and the latest time Daniel used it come first; where it was met, the counts, the source and the review status are one tap away
      h += `<div class="word"><div><div class="m">${esc(d.en)}</div><div class="tr">${esc(d.tr)}</div></div>${G.ar(d.ar)}<div class="st"><b>${last ? esc(last.mode === 'independent' ? T2.usedAlone : T2.usedHint) + ' · ' + esc(last.where) + (last.ctx === 'lesson' ? ' (in the lesson)' : '') : esc(T2.metOnly) + ' · ' + esc(w.first.where)}</b> <span class="fine">${when((last || w.first).at)}</span>`;
      h += `<details class="fold in"><summary>${esc(T2.more)}</summary>First met: ${esc(w.first.where)} · ${when(w.first.at)}<br>${pill('enc', 'met ×' + n('encounter'))}${pill('hint', 'used with a hint ×' + n('hinted'))}${pill('ind', 'used on his own ×' + n('independent'))}`;
      for (const u of out.slice(-3)) h += `<br><span class="fine">${u.mode === 'independent' ? 'On his own' : 'With a hint'} · ${esc(u.where)} · ${when(u.at)}${u.ctx === 'lesson' ? ' (in the lesson)' : ''}</span>`;
      h += `<br><span class="fine">Source: ${esc(d.src)} · ${pill('rev', 'Arabic review pending')}</span></details></div></div>`;
    }
    return h;
  };
  P.passages = function () {
    const s = S(); let h = '';
    const sh = s.flags.muslim ? `<div class="box" style="margin-bottom:10px"><h3>The two testimonies</h3><div class="rec">Daniel read each testimony and its meaning with Kareem, then spoke in his own voice. <span class="when">Bellwether · age 23 ${s.flags.shahadahEarned ? pill('earned', 'earned') : pill('given', 'given')}</span></div>${s.flags.shahadahEarned ? `<div class="btns" style="margin-top:6px"><button class="b alt" style="padding:4px 10px;font-size:.82rem" data-do="shahadah">Read the two testimonies again</button></div>` : ''}<div class="fine">Wright, <i>A Comprehensive Guide for the New Muslim</i>, printed pp. 33–34. ${pill('rev', 'qualified review pending')}</div></div>` : '';
    h += sh;
    const ids = Object.keys(G.LESSONS || {}).filter(id => s.lessons[id]);
    h += `<div class="h">Passages Daniel has found</div>`;
    if (!ids.length) h += `<div class="rec">None yet. A passage is added here when Daniel finds it himself.</div>`;
    for (const id of ids) {
      const d = G.LESSONS[id], r = s.lessons[id], n = m => r.log.filter(x => x.mode === m).length;
      h += `<div class="word" style="display:block"><div class="m">${esc(d.theme)}</div><div class="tr">${esc(d.ref)}</div>${d.quote && r.log.length ? `<div class="rec" style="margin-top:4px">${esc(d.quote)}</div>` : ''}<div class="st">First met: ${esc(r.first.where)} · ${when(r.first.at)}<br>${r.given ? pill('given', 'given') : ''}${pill('enc', 'met ×' + n('encounter'))}${d.recall ? pill('hint', 'recalled with a clue ×' + n('hinted')) + pill('ind', 'recalled on his own ×' + n('independent')) : ''}${n('applied') ? pill('ind', 'acted on ×' + n('applied')) : ''}<br><span class="fine">Source: ${esc(d.src)} · ${pill('rev', 'qualified review pending')}</span><br><span class="fine">${esc(d.scope)}</span></div></div>`;
    }
    if (s.hj && s.hj.done && Object.keys(s.hj.done).length) {
      const HJ = G.HAJJ; h += `<div class="h">Daniel’s Hajj · the group’s journey</div>`;
      for (const st of HJ.stations) {
        const at = s.hj.done[st.id]; if (!at) continue; const r = HJ.ledger[st.review];
        h += `<div class="word" style="display:block"><div class="m">${esc(st.title)}</div><div class="rec" style="margin-top:4px">${esc(st.caption)}</div><div class="st">${when(at)} ${pill('earned', 'earned')} ${pill('rev', 'qualified review pending')}<details class="fine"><summary>Source and review · ${esc(r.subject)}</summary><p>${esc(r.topics)}</p><p>${esc(r.variation)}</p>${r.refs.map(x => `<p>${esc(HJ.editions[x.book].title)} · printed ${esc(x.printed)} · PDF ${esc(x.pdf)}. ${esc(HJ.editions[x.book].credit)} ${esc(x.scope)}</p>`).join('')}<p>Drawing: ${esc(HJ.art[st.id])}</p></details></div></div>`;
      }
      h += `<div class="fine">${esc(HJ.status)}</div>`;
    }
    const fc = s.flags.cardPillars || s.flags.cardIman;
    if (s.items && s.items.foundation) { h += `<div class="h">Kareem’s foundation cards</div>`; for (const [k, t] of [['cardPillars', G.FOUNDATION.pillars], ['cardIman', G.FOUNDATION.iman]]) h += `<div class="rec">${s.flags[k] ? esc(t) : 'Folded. Daniel has not opened this card yet.'}</div>`; h += `<div class="fine">${esc(G.FOUNDATION.src)} ${pill('rev', 'qualified review pending')}${fc ? '' : ''}</div>`; }
    h += `<div class="note">The game records what Daniel found, whether he asked for a clue, and whether he later recalled it unaided. It does not score belief. Teaching wording is carried from the project’s lesson map and v1.1.3 and awaits qualified review.</div>`;
    return h;
  };
  P.wallet = function () {
    const s = S(), m = s.money; let h = `<div class="wallet"><canvas data-coins="${m.credits}" width="14" height="14"></canvas><div><div class="n">${m.credits}</div><small>Credits in Daniel’s wallet</small></div></div>${m.envelope ? `<div class="rec">Household envelope: <b>${m.envelope} Credits</b> set aside toward a home. Kept apart from the wallet.</div>` : ''}`;
    if (G.v11 && G.v11.keepHtml) h += G.v11.keepHtml();   // v1.1 (child review): what Daniel has kept
    for (const [, q] of Object.entries(s.jobs || {})) if (q.offered) h += `<div class="h">Work for someone else</div><div class="inv"><b>${esc(q.title)}</b> · ${esc(q.employer)} · agreed wage ${q.wage} Credits<div class="steps"><span class="on">offered</span><span class="${q.accepted ? 'on' : ''}">accepted</span><span class="${q.started ? 'on' : ''}">at work</span><span class="${q.done ? 'on' : ''}">handed over</span><span class="${q.paid ? 'on' : q.done ? 'due' : ''}">${q.paid ? 'paid ' + q.wage : 'wage'}</span></div>${q.paidAt ? `<div class="fine">Paid ${when(q.paidAt)} · receipt ${esc(q.receipt)}</div>` : ''}</div>`;
    const j = s.job;
    if (j && j.offered) { h += `<div class="h">Work for someone else</div><div class="inv"><b>Shelving for Hassan</b> · agreed wage ${j.wage} Credits<div class="steps"><span class="on">offered</span><span class="${j.accepted ? 'on' : ''}">accepted</span><span class="${j.started ? 'on' : ''}">at work</span><span class="${j.done ? 'on' : ''}">handed over</span><span class="${j.paid ? 'on' : j.done ? 'due' : ''}">${j.paid ? 'paid ' + j.wage : 'wage'}</span></div>${j.paidAt ? `<div class="fine">Paid ${when(j.paidAt)} · receipt ${esc(j.receipt)}</div>` : ''}</div>`; }
    const b = s.business;
    if (b.orders.length) {
      h += `<div class="h">Daniel’s own business · order book</div>`;
      for (const o of b.orders) { const st = o.steps; h += `<div class="inv"><b>${esc(o.no)}</b> · ${esc(o.item)} for ${esc(o.customer)} · price ${o.price} Credits<div class="steps">${['ordered', 'made', 'delivered', 'invoiced'].map(k => `<span class="${st[k] ? 'on' : ''}">${k}</span>`).join('')}<span class="${st.paid ? 'on' : st.invoiced ? 'due' : ''}">${st.paid ? 'paid' : st.invoiced ? 'unpaid' : 'paid'}</span></div>${o.due ? `<div class="fine">Payment date moved at the school’s request: market day, Day ${o.due.day}. Both copies carry it.</div>` : ''}${st.invoiced ? `<div class="fine">Invoiced ${when(st.invoiced)}${st.paid ? ' · collected ' + when(st.paid) + ' · receipt ' + esc(o.receipt) : ' · not yet collected'}</div>` : ''}</div>`; }
      const cost = b.costs.reduce((a, c) => a + c.amount, 0), inc = b.orders.filter(o => o.steps.paid).reduce((a, o) => a + o.price, 0);
      h += `<div class="fine">Materials bought: ${cost} · collected: ${inc} · kept after costs: ${inc - cost}</div>`;
    }
    h += `<div class="h">${esc(PG().payments)}</div>`;
    if (!m.tx.length) h += `<div class="rec">${esc(PG().paymentsNone)}</div>`;
    for (const t of m.tx.slice().reverse()) h += `<div class="tx"><span class="amt ${t.amount >= 0 ? 'in' : 'out'}">${t.amount >= 0 ? '+' : '−'}${Math.abs(t.amount)}</span><span>${esc(t.reason)}<small>${esc(t.from)} → ${esc(t.to)} · ${when(t.at)} · balance ${t.after} · ${esc(t.id)}${t.kind === 'given' ? ' ' + pill('given', 'given') : ''}</small></span></div>`;
    return h;
  };
  P.prayer = function () {
    const s = S(), w = s.worship; let h = '';
    if (!s.flags.muslim) return `<div class="rec">This page opens after Daniel accepts Islam.</div>`;
    if (G.prayerTable && s.chapter === 'egypt') { h += `<div class="h">Today in Palm Lane · Day ${s.clock.day}</div>`; for (const p of G.prayerTable()) h += `<div class="ptime ${p.now ? 'now' : ''}"><span>${p.name} <small class="fine">${p.units} units</small></span><span>${G.fmtTime(p.start)}</span><span>${esc(p.label)}</span></div>`; h += `<div class="fine">Simulated timetable for this fictional lane. Timings and window ends are private game settings awaiting qualified review.</div>`; }
    const fb = s.fasting;
    if (fb && (s.chapter === 'ramadan' || fb.days.length || fb.first)) {
      h += `<div class="h">Daniel’s fasting calendar</div>`;
      if (s.chapter === 'ramadan' && G.FAST_TIMES) h += `<div class="ptime"><span>True dawn</span><span>${G.fmtTime(G.FAST_TIMES.dawn)}</span><span>Sunset ${G.fmtTime(G.FAST_TIMES.sunset)}</span></div>`;
      for (const d of fb.days) h += `<div class="inv"><b>${esc(d.kind)} fast</b>${d.shared ? ' · the day with Dad on the phone' : ''}<div class="steps"><span class="on">predawn meal</span><span class="${d.status !== 'prepared' ? 'on' : ''}">fasting</span><span class="${d.broken ? 'on' : 'due'}">sunset meal</span></div><div class="fine">${esc(d.meal)}${d.iftar ? ' · ' + esc(d.iftar) : ''}${d.broken ? ' · ' + when(d.broken) : ''}</div></div>`;
      if (fb.first && fb.first.eid) h += `<div class="rec">First Ramadan and Eid al-Fitr · Bellwether · age 23 ${fb.first.given ? pill('given', 'given') : pill('earned', 'earned')}</div>`;
      else if (!fb.days.length) h += `<div class="rec">No fast recorded yet.</div>`;
      if (fb.illnessStudy && fb.illnessStudy.length) h += `<div class="rec">The evening study: two letters about illness, read with Kareem.</div>`;
      h += `<div class="fine">${esc(G.FASTING.scope)} ${pill('rev', 'qualified review pending')}</div>`;
    }
    h += `<div class="h">Wudu</div><div class="rec">${w.wudu.valid ? 'Valid · made ' + when(w.wudu.at) : (w.wudu.at ? 'Needs renewing · ' + esc(w.wudu.why || '') + ' · ' + when(w.wudu.at) : 'Not made yet')}</div>`;
    h += `<div class="h">What Kareem taught</div>`;
    for (const [k, label] of [['wudu', 'Wudu'], ['salah', 'Salah (two units)']]) { const l = w[k + 'Lesson']; h += `<div class="inv"><b>${label}</b><div class="steps"><span class="${l.guided ? 'on' : ''}">taught in full, with practice</span><span class="${l.independent ? 'on' : ''}">shown on his own</span></div>${l.independentAt ? `<div class="fine">Independent demonstration ${when(l.independentAt)}</div>` : ''}${(() => { const a = G.lesson.summary(k); return a ? `<div class="fine">Latest practice on his own: ${esc(G.lesson.howText(a))}${a.how === 'helped' ? ' (not kept as shown on his own)' : ''}. A note on one practice in the game, not a measure of worship.</div>` : l.mode === 'independent' && l.step ? `<div class="fine">A practice on his own is part-way through: step ${l.step + 1}. Kareem keeps the place.</div>` : ''; })()}<div class="btns" style="margin-top:6px"><button class="b alt" style="padding:4px 10px;font-size:.82rem" data-review="${k}">Revisit the full lesson</button></div></div>`; }
    const cs = Object.entries(w.cases);
    if (cs.length) { h += `<div class="h">Later questions</div>`; for (const [id, c] of cs) h += `<div class="rec"><span class="when">${when(c.at)}</span>${esc(c.prompt)}<br><b>${esc(c.answer)}</b></div>`; }
    h += `<div class="h">Prayer record</div>`;
    h += w.prayers.length ? w.prayers.slice().reverse().slice(0, 20).map(p => `<div class="rec"><span class="when">${when(p.at)}</span>${esc(p.name)} · ${p.how === 'row' ? 'in the row' : p.how === 'passed' ? 'the time passed' : 'on his own'}</div>`).join('') : `<div class="rec">No prayers recorded yet.</div>`;
    h += `<div class="note">Lesson wording and sources are carried from the v1.1.3 curriculum packet. Wording, movements, Arabic and timings await qualified religious review. The game records in-game practice only.</div>`;
    return h;
  };
  P.map = function () {
    const m = G.world.map; if (!m) return '';
    return `<div class="mapbox" id="mapbox"></div><div class="fine" style="margin-top:6px">${esc(m.name)}${m.outdoor ? ' · north is up' : (m.up === 'E' ? ' · this room is drawn with east at the top' : m.up === 'Qiblah' ? ' · the prayer hall is drawn with the qiblah at the top' : ' · north is up')}. Places appear here once Daniel has walked up to them.</div>`;
  };
  P.settings = function () {
    const st = S().settings;
    return `<div class="h">Reading</div><div class="btns"><button class="b alt" data-set="text-">A −</button><button class="b alt" data-set="text+">A +</button><span class="fine" style="align-self:center">Text size ${Math.round(st.text * 100)}%</span></div>
    <div class="h">Guidance</div><div class="btns"><button class="b alt" data-set="markers">${st.markers ? 'Hide' : 'Show'} lead markers and the next-step line</button><button class="b alt" data-set="motion">${st.motion ? 'Reduce' : 'Restore'} motion</button></div>
    <div class="h">Sound, display and keys</div><div class="btns"><button class="b alt" data-set="options">All options<small>sound effects, brightness and color, walking keys, instant text</small></button></div>
    <div class="h">About this build</div><div class="btns"><button class="b alt" data-do="sources">Sources and review status</button><button class="b alt" data-do="coverage">What is playable now</button></div>
    <div class="fine" style="margin-top:10px">Saved life ${S().slot} · ${G.VERSION} · saves stay in this browser at this address.</div>`;
  };

  /* ---------------- shell ---------------- */
  function skin() { return skinOverride || G.CHAPTERS[S().chapter].device; }
  function render() {
    const s = S(), sk = skin();
    let h;
    if (sk === 'journal') {
      const JTABS = jtabs(), tab = view.app && JTABS.some(t => t[0] === view.app) ? view.app : 'life';
      view.app = tab; s.unread[tab] = false;
      h = `<div class="journal"><button class="close" data-do="close"><kbd>J</kbd>Close</button><div class="page"><h2>${JTABS.find(t => t[0] === tab)[1]}</h2>${P[tab]()}${skinOverride ? `<div class="fine" style="font-family:var(--font)">This is the same record Daniel’s phone shows. The notebook was his first way of keeping it.</div>` : ''}</div><div class="tabs">${JTABS.map(t => `<button data-app="${t[0]}" class="${t[0] === tab ? 'sel' : ''}">${t[1]}${s.unread[t[0]] ? '<span class="dot"></span>' : ''}</button>`).join('')}<button data-set="options" class="opt">${esc(G.V12.pages.tabOptions)}</button></div></div>`;
    } else {
      let body;
      const title = view.app ? APPS.find(a => a[0] === view.app)[1] : 'Daniel’s phone';
      const nav = (view.app ? `<button class="nav" data-do="${view.sub ? 'up' : 'home'}" aria-label="Back">◀ ${view.sub ? 'Back' : 'Apps'}</button>` : '') + (view.app && view.sub ? '<button class="nav" data-do="home" aria-label="All apps">Apps</button>' : '');
      const bar = `<div class="bar">${nav}<b class="ttl">${title}</b><button class="nav x" data-do="close" aria-label="Close the phone">Close ✕</button></div>`;
      if (!view.app) body = `<div class="body"><div class="home">${APPS.map((a, i) => `<button class="app${a[0] === 'life' && G.guide && G.guide.phoneStep() ? ' go' : ''}" data-app="${a[0]}"><span class="ic" style="background:${G.APPCOL[a[0]]}" data-icon="${a[0]}"></span>${a[1]}${s.unread[a[0]] ? '<span class="dot"></span>' : ''}</button>`).join('')}</div><div class="fine" style="padding:0 14px;text-align:center">Everything from Daniel’s childhood notebook is here too. One record, kept since he was six.</div></div>`;
      else { s.unread[view.app] = false; body = `<div class="body">${P[view.app]()}</div>`; }
      const c = G.CHAPTERS[s.chapter];
      h = `<div class="phone"><div class="screen"><div class="status"><span id="phTime">${G.fmtTime(s.clock.min)}</span><span id="phDay">${s.chapter === 'egypt' ? 'Day ' + s.clock.day + ' · ' + G.WEEK[(s.clock.day - 1) % 7] : c.name + ' · age ' + (s.age != null ? s.age : c.age)}</span></div>${bar}<div class="pwarn" id="phWarn" hidden></div>${body}</div><div class="foot">The clock keeps running while the phone is open · J or Esc also closes</div></div>`;
    }
    D.innerHTML = h;
    G.bus.emit('app', view.app);
    D.querySelectorAll('[data-icon]').forEach(e => { if (e.dataset.icon === 'arabic') e.innerHTML = `<span class="ar" style="font-size:1.9rem;line-height:1">ع</span>`; else { const c = iconCanvas(e.dataset.icon); e.append(c); } });
    D.querySelectorAll('[data-portrait]').forEach(e => { const def = G.PEOPLE[e.dataset.portrait]; if (def.look) { const c = G.portrait(G.looks[def.look], 2); c.style.width = c.width + 'px'; c.style.height = c.height + 'px'; e.replaceWith(c); } else { const c = G.canvas(36, 56); c.getContext('2d').fillStyle = '#d9c59a'; c.getContext('2d').fillRect(12, 14, 12, 12); c.getContext('2d').fillRect(8, 28, 20, 22); e.replaceWith(c); } });
    D.querySelectorAll('[data-coins]').forEach(c => { const n = +c.dataset.coins, spr = G.prop('coins', { n: n <= 0 ? 0 : n < 8 ? 1 : n < 20 ? 2 : n < 40 ? 3 : 4 }); c.width = spr.c.width; c.height = spr.c.height; c.getContext('2d').drawImage(spr.c, 0, 0); });
    const mb = D.querySelector('#mapbox'); if (mb) drawMap(mb);
    G.bus.emit('unread');
  }
  const snaps = new Map();
  function snapshot(m) {
    if (snaps.has(m.id)) return snaps.get(m.id);
    const c = G.canvas(m.W, m.H), g = c.getContext('2d');
    g.fillStyle = m.bg; g.fillRect(0, 0, m.W, m.H); g.drawImage(m.ground, 0, 0);
    const list = m.props.filter(e => !e.hidden).slice().sort((a, b) => (a.flat ? -1e6 : a.base) - (b.flat ? -1e6 : b.base));
    for (const e of list) g.drawImage(e.spr.c, e.x - 1, e.y - 1);
    snaps.set(m.id, c); return c;
  }
  function drawMap(box) {
    const m = G.world.map, snap = snapshot(m), c = G.canvas(m.W, m.H);
    c.getContext('2d').drawImage(snap, 0, 0); box.append(c);
    const pct = (x, y) => `left:${x / m.W * 100}%;top:${y / m.H * 100}%`;
    const me = G.el('div', { class: 'me', style: pct(G.player.x, G.player.y - 8) }); box.append(me);
    for (const pl of (m.places || [])) if (S().discovered[m.id + ':' + pl.id]) box.append(G.el('div', { class: 'pl', style: pct(pl.x * 16, pl.y * 16), text: pl.name }));
  }
  D.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.fold) view.fold = d.open ? d.dataset.fold : (view.fold === d.dataset.fold ? null : view.fold); }, true);
  D.addEventListener('click', e => {
    const t = e.target.closest('[data-app],[data-sub],[data-do],[data-spend],[data-set],[data-review]'); if (!t) { if (e.target === D) dev.close(); return; }
    const s = S();
    if (t.dataset.app) { view = { app: t.dataset.app, sub: null }; render(); }
    else if (t.dataset.sub !== undefined) { view.sub = t.dataset.sub || null; render(); }
    else if (t.dataset.spend) { if (L().spendSkill(t.dataset.spend)) { G.ui.toast('skills', G.SKILLS[t.dataset.spend].name + ' learned', G.SKILLS[t.dataset.spend].ability); render(); } }
    else if (t.dataset.review) { dev.close(); G.run(() => G.lesson.review(t.dataset.review)); }
    else if (t.dataset.set) { const o = G.opts, k = t.dataset.set; if (k === 'options') { G.options.open(); return; } if (k === 'text+') o.text = Math.min(1.5, +(o.text + .1).toFixed(2)); else if (k === 'text-') o.text = Math.max(.8, +(o.text - .1).toFixed(2)); else if (k === 'markers') o.markers = !o.markers; else if (k === 'motion') o.motion = !o.motion; G.optsSave(); G.applySettings(); G.saveSoon(); render(); }
    else if (t.dataset.do === 'home') { view = { app: null, sub: null }; render(); }
    else if (t.dataset.do === 'up') { view.sub = null; render(); }
    else if (t.dataset.do === 'close') dev.close();
    else if (t.dataset.do === 'next') { dev.close(); G.entryNext = { k: 'do', id: 'next' }; G.run(() => G.travelNext()); }   // v1.1: a page being turned can be found again after a save
    else if (t.dataset.do === 'shahadah') { dev.close(); G.run(() => G.shahadahPanel({ revisit: true })); }
    else if (t.dataset.do === 'sources') { dev.close(); G.run(() => G.showSources()); }
    else if (t.dataset.do === 'coverage') { dev.close(); G.run(() => G.showCoverage()); }
  });
  /* one clock: the phone's status bar shows the same minute as the world, and changes with it without the page being drawn again */
  let lastMin = -1, lastWarn = null;
  function liveClock() {
    const s = S(); if (D.hidden || !s || skin() !== 'phone') return;
    const t = D.querySelector('#phTime'); if (!t) return;
    const txt = G.fmtTime(s.clock.min); if (t.textContent !== txt) t.textContent = txt;
    const d = D.querySelector('#phDay'), c = G.CHAPTERS[s.chapter], dt = s.chapter === 'egypt' ? 'Day ' + s.clock.day + ' · ' + G.WEEK[(s.clock.day - 1) % 7] : c.name + ' · age ' + (s.age != null ? s.age : c.age); if (d && d.textContent !== dt) d.textContent = dt;
    // the prayer window, once, in its own line under the bar: only when a prayer is open and its time is running short
    const w = D.querySelector('#phWarn'); let warn = '';
    if (w && G.prayerOpen && s.chapter === 'egypt' && s.flags.muslim) { const p = G.prayerOpen(); if (p) { const left = Math.ceil(p.e - s.clock.min); if (left <= 30) warn = p.n + ' · ' + left + ' min left' + (s.worship.wudu.valid ? ' · wudu ✓' : ''); } }
    if (w && warn !== lastWarn) { lastWarn = warn; w.textContent = warn; w.hidden = !warn; }
    const m = Math.floor(s.clock.min);
    if (m !== lastMin) { lastMin = m; if (view.app === 'prayer' && !view.sub) redraw(); }
  }
  /* draw the page again where the reader is: same scroll position, same focused button */
  function redraw() {
    const b = D.querySelector('.body') || D.querySelector('.page'), y = b ? b.scrollTop : 0, el = document.activeElement;
    let key = null; if (el && D.contains(el)) { const all = [...D.querySelectorAll('button')]; key = all.indexOf(el); }
    render();
    const b2 = D.querySelector('.body') || D.querySelector('.page'); if (b2) b2.scrollTop = y;
    if (key != null && key >= 0) { const all = [...D.querySelectorAll('button')]; if (all[key]) all[key].focus({ preventScroll: true }); }
  }
  setInterval(() => { if (!D.hidden) liveClock(); }, 250);
  const own = on => { const u = document.getElementById('ui'); if (u) u.classList.toggle('dev-open', !!on); };
  G.resumers.next = () => G.travelNext();
  const dev = G.device = {
    isOpen() { return !D.hidden; },
    open(app, o) { if (!S()) return; skinOverride = o && o.skin || null; view = { app: app || null, sub: o && o.sub || null }; D.hidden = false; own(true); lastWarn = null; render(); liveClock(); G.saveSoon(); },
    close() { D.hidden = true; D.innerHTML = ''; own(false); skinOverride = null; G.input.clear(); G.saveSoon(); },
    toggle() { if (D.hidden) dev.open(null); else dev.close(); },
    refresh() { if (!D.hidden) redraw(); }, clock() { if (!D.hidden) liveClock(); }, view() { return { app: view.app, sub: view.sub }; }
  };
  G.input.on(k => { if (!D.hidden && /^c\d$/.test(k) && skin() === 'phone' && !view.app) { const i = +k[1] - 1; if (APPS[i]) { view = { app: APPS[i][0], sub: null }; render(); } } });
})();

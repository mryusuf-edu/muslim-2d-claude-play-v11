'use strict';
/* Shared story plumbing, plus the river in Detroit (age 6). */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const VB = 'Madinah Book 1 vocabulary bank, lesson 1 (PDF p. 2)', V113 = 'Carried from Daniel’s Life v1.1.3';
  G.LETTERS = { alif: { ar: 'ا', name: 'alif' }, ba: { ar: 'ب', name: 'bāʾ' }, ta: { ar: 'ت', name: 'tāʾ' } };
  G.WORDS = {
    bab: { ar: 'بَابٌ', tr: 'bāb', en: 'a door', src: VB }, kitab: { ar: 'كِتَابٌ', tr: 'kitāb', en: 'a book', src: VB },
    miftah: { ar: 'مِفْتَاحٌ', tr: 'miftāḥ', en: 'a key', src: VB }, qalam: { ar: 'قَلَمٌ', tr: 'qalam', en: 'a pen', src: VB },
    masjid: { ar: 'مَسْجِدٌ', tr: 'masjid', en: 'a mosque', src: VB }, mahadha: { ar: 'مَا هَذَا؟', tr: 'mā hādhā?', en: 'What is this?', src: VB },
    hadha: { ar: 'هَذَا', tr: 'hādhā', en: 'this is', src: VB }, daftar: { ar: 'دَفْتَرٌ', tr: 'daftar', en: 'a notebook', src: V113 },
    bikam: { ar: 'بِكَمْ هَذَا؟', tr: 'bikam hādhā?', en: 'How much is this?', src: V113 }, shukran: { ar: 'شُكْرًا', tr: 'shukran', en: 'Thank you', src: V113 }
  };

  /* ---------- triggers, leads ---------- */
  const trigs = []; let trigT = 0;
  G.trig = function (id, when, run, o) { trigs.push(Object.assign({ id, when, run }, o || {})); };
  G.tickFns = [];
  G.tick = function (dt, time) {
    for (const f of G.tickFns) f(dt, time);
    trigT -= dt; if (trigT > 0) return; trigT = .2;
    if (G.busy || ui.modal() || ui.talking() || !G.state) return;
    for (const t of trigs) { if (t.ch && t.ch !== G.state.chapter) continue; if (t.map && (!W.map || t.map !== W.map.id)) continue; let ok = false; try { ok = t.when(); } catch (e) { ok = false; } if (ok) { G.entryNext = { k: 'trig', id: t.id }; G.run(t.run); break; } }
    // map discovery
    const m = W.map; if (m && m.places) for (const p of m.places) { const k = m.id + ':' + p.id; if (!G.state.discovered[k] && G.dist(pl.x, pl.y, p.x * T, (p.y + 2) * T) < 76) { G.state.discovered[k] = true; ui.note('map', p.name, 'found'); L.mark('map'); } }
  };
  G.leadFns = {};
  G.skipFns = {}; G.skipWarn = {};   // per-chapter rest hooks, used by guide.js
  G.capFns = {};                     // v1.2: per-chapter latest hour for the walking clock in the early years, used by guide.js
  G.leads = function () { const f = G.state && G.leadFns[G.state.chapter]; return f ? f().filter(Boolean) : []; };
  G.near = (a, d) => W.here(a) && G.dist(pl.x, pl.y, a.x, a.y) < (d || 40);
  G.at = (map, spot, h) => { const s = W.maps[map].spots[spot]; return { map, x: s.x, y: s.y, h }; };
  G.atActor = id => { const a = W.actor(id); return a ? { map: a.map, x: a.x, y: a.y, h: 40 } : null; };

  /* ---------- NPC routines ---------- */
  G.LINKS = {};
  const N = G.npc = {
    defs: {}, toks: {},
    def(id, o) { this.defs[id] = o; },
    spawn(id) {
      const d = this.defs[id];
      const a = W.spawn(id, d.look, d.map, d.spot, { speed: d.speed || 28 });
      a.unknown = d.unknown; a.act = d.act ? (() => d.act(a)) : null; if (d.label) a.label = d.label; a.hidden = false; a.pose = null; a.sit = null; a.carry = null;
      return a;
    },
    start(id) {
      this.stop(id);
      const d = this.defs[id], a = W.actor(id); if (!d || !a || !d.routine) return;
      const tok = G.token(); this.toks[id] = tok;
      const ctl = {
        tok,
        async walk(spot, o) { tok.check(); const s = typeof spot === 'string' ? W.maps[a.map].spots[spot] : spot; await a.walkTo(s.x, s.y, Object.assign({ dir: s.dir }, o)); tok.check(); },
        // routines idle in real time, also during a replay (see G.idle)
        async wait(ms) { let left = ms; while (left > 0) { await G.idle(Math.min(160, left)); tok.check(); if (!G.paused) left -= 160; } },
        async toMap(mapId, spot) { tok.check(); const k = G.LINKS[a.map + '>' + mapId]; if (k) { await a.walkTo(k.x, k.y); tok.check(); } a.map = mapId; const s = W.maps[mapId].spots[spot]; a.x = s.x; a.y = s.y; a.dir = s.dir || a.dir; },
        async free() { while (G.busy && W.focus === a) { await G.idle(200); tok.check(); } }
      };
      (async () => { try { await d.routine(a, ctl); } catch (e) { if (!(e instanceof G.Cancel)) console.error(id, e); } })();
    },
    stop(id) { const t = this.toks[id]; if (t) { t.cancel(); delete this.toks[id]; } const a = W.actor(id); if (a) a.stop(); },
    take(id) { this.stop(id); const a = W.actor(id); if (a) { a.pose = null; a.sit = null; } return a; },
    release(id) { this.start(id); },
    stopAll() { for (const id of Object.keys(this.toks)) this.stop(id); },
    clear() { this.stopAll(); W.actors.length = 0; }
  };

  /* ---------- chapters ---------- */
  const tag = k => `<span class="tag ${k}">${k === 'lived' ? 'from Daniel’s lived years' : 'imagined later years'}</span>`;
  G.chapterCard = function (ch, text, extra) {
    const c = G.CHAPTERS[ch];
    return ui.card(`<p style="margin:0">${tag(c.kind)}</p><h1>${G.esc(c.place)} · age ${c.age}</h1><p>${text}</p>${extra || ''}`);
  };
  /* Daniel grows: his sprite and stride follow his age */
  G.dressDaniel = function () {
    const a = G.state.age;
    let look = a < 8 ? 'danielChild' : a < 13 ? 'danielKid' : a < 18 ? 'danielTeen' : a >= 80 ? 'daniel85' : a >= 50 ? 'daniel57' : a >= 30 ? 'daniel31' : 'daniel';
    if (G.state.flags.wearing && G.looks[look + 'i']) look += 'i'; // the indigo overshirt, when he has it on
    if (G.state.flags.ihram) look = 'danielIhram';                 // the white cloth of a pilgrim
    if (pl.look !== G.looks[look]) G.youTag(3200);   // v1.2: say which one is Daniel whenever he looks different
    pl.setLook(look);
    pl.speed = a < 8 ? 54 : a < 13 ? 58 : a >= 95 ? 32 : a >= 80 ? 40 : a >= 60 ? 54 : 62;
  };
  /* v1.2 · Daniel's name over his head for a moment: when a place opens in the early years, and whenever he has grown */
  G.youTag = ms => { pl.tagMs = ms || 2600; pl.tagUntil = performance.now() + pl.tagMs; };
  G.bus.on('map', () => { const s = G.state; if (s && { detroit: 1, chicago: 1, university: 1 }[s.chapter]) G.youTag(2600); });
  G.act = ch => (G.state.acts[ch || G.state.chapter] || 0);
  G.seasonFns = {};
  G.seasonLine = () => { const s = G.state, f = s && G.seasonFns[s.chapter]; return f ? f() : ''; };
  G.setChapter = function (ch) {
    const s = G.state; s.chapter = ch; s.age = G.CHAPTERS[ch].age; if (!s.back) s.flags['played_' + ch] = true;
    pl.carry = null; pl.pose = null; pl.sit = null; pl.hidden = false; G.dressDaniel();
    G.clockHold = false;
  };

  /* ================= DETROIT, AGE 6 ================= */
  N.def('marcus', {
    look: 'marcus', map: 'detroit', spot: 'dad',
    async routine(a, c) {
      for (; ;) { // skipping stones while he waits
        await c.wait(3600 + Math.random() * 2600);
        if (G.busy) continue;
        a.dir = 'up'; a.hop = 1; await c.wait(260);
        skip(a, 4, c.tok);
      }
    },
    async act(a) { await dadTalk(a); }
  });
  async function skip(from, n, tok) {
    const st = G.prop('stone');
    let x = from.x, y = from.y - 18;
    for (let i = 0; i < n; i++) {
      const nx = x + (Math.random() * 10 - 5), ny = y - (22 - i * 4);
      await G.fxFly(st, { x, y: y + 14 }, { x: nx, y: ny + 14 }, 300 - i * 30, 7 - i);
      if (tok && tok.cancelled) return;
      G.fxRing({ x: nx, y: ny }, 'rgba(255,255,255,.9)', 10 + i * 2); x = nx; y = ny;
    }
  }
  const RV = () => G.V12.river;
  G.startDetroit = async function () {
    G.setChapter('detroit');
    const s = G.state; s.clock.min = 16 * 60 + 20; s.clock.day = 1; s.flags.detPart = 'river';
    N.clear(); N.spawn('marcus'); N.start('marcus');
    await W.go('detroit', 'start', { nofade: true });
    await ui.fade(false, 500);
    if (!s.flags.detroitCard) { s.flags.detroitCard = true; await ui.tell(RV().cardText); if (s.entry === 'detroit') G.v12.keys('notebook'); }
  };
  G.trig('dad_first', () => !G.state.flags.dadMet && G.near(W.actor('marcus'), 46), async () => {
    const dad = N.take('marcus'), s = G.state, H = RV();
    s.flags.dadMet = true;
    dad.faceTo(pl); G.emote(dad, '!', 900);
    await say(dad, H.dadCome);
    dad.dir = 'up'; dad.hop = 1; await G.wait(250); await skip(dad, 4);
    const r = await choose([{ id: 'how', t: H.qHow }, { id: 'try', t: H.qTry }, { id: 'four', t: H.qFour }]);
    dad.faceTo(pl);
    if (r.id === 'four') dad.hop = 1;
    await say(dad, r.id === 'four' ? H.aFour : r.id === 'how' ? H.aHow : H.aTry);
    if (G.v11 && G.v11.riverMark) G.v11.riverMark(r.id);   // v1.1 (child review): a practice mark for counting, or for asking how
    await say(dad, H.dadHow);
    await say(dad, H.dadPick);
    N.release('marcus');
  }, { ch: 'detroit', map: 'detroit' });
  /* v1.2 · Dad asks which "here" Daniel means, answers the answer he is given, and says exactly what to write. The question itself is unchanged. */
  async function dadTalk(dad) {
    const s = G.state, H = RV(); dad = N.take('marcus'); dad.faceTo(pl);
    if (!s.flags.threw) { await say(dad, H.dadPickAgain); N.release('marcus'); return; }
    if (!s.flags.question) {
      const r = await choose([{ id: 'q', t: H.qWhy }, { id: 'again', t: H.qAgain }]);
      if (r.id === 'again') { await say(dad, H.aAgain); N.release('marcus'); return; }
      await say(dad, H.dadWhich);
      const r2 = await choose([{ id: 'alive', t: H.qAlive }, { id: 'world', t: H.qWorld }]);
      G.emote(dad, '…', 1600); await G.wait(1300);
      await say(dad, r2.id === 'alive' ? H.aAlive : H.aWorld, { weight: true });
      await say(dad, H.dadHonest);
      await say(dad, H.dadKeep);
      s.flags.question = true; s.flags.questionWords = r2.id;
      L.event('memory', 'By the river, Daniel asked Dad: “Why are we here?” Dad said to keep asking.', { person: 'marcus' });
      L.trust('marcus', 5, 'Daniel brought him his biggest question');
      L.remembers('marcus', 'question', 'Daniel asked him why we are here, by the river.');
      L.mark('life');
      await say(dad, H.dadWrite);
    } else {
      const r = await choose([{ id: 'home', t: H.qHome }, { id: 'stay', t: H.qStay }]);
      if (r.id === 'stay') { await say(dad, H.aStay); N.release('marcus'); return; }
      await say(dad, H.aHome);
      N.stop('marcus');
      await G.endDetroit();
      return;
    }
    N.release('marcus');
  }
  G.detroitInit = function (m) {
    const stones = m.spots['@stones'];
    stones.act = async () => { if (pl.carry) { await say(pl, RV().stoneOne, { thought: true }); return; } pl.carry = 'stone'; G.state.flags.hasStone = true; await say(pl, RV().stone, { thought: true, auto: 1900 }); };
    stones.label = 'Pick up a stone'; stones.reach = 22;
    m.zone(10, 4, 6, 2, { label: 'Throw the stone', can: () => !!pl.carry, act: throwStone });
  };
  async function throwStone() {
    const s = G.state, dad = W.actor('marcus');
    pl.dir = 'up';
    const r = await choose([{ id: 'now', t: RV().throwNow, act: true }, { id: 'wait', t: RV().throwWait, act: true }]);
    if (r.id === 'wait') { ui.caption(G.esc(RV().ripples), 2800); await G.wait(2500); }
    pl.carry = null; pl.hop = 1; await G.wait(200);
    const n = r.id === 'wait' ? 3 : 1;
    await skip(pl, n);
    if (r.id === 'now') { G.fxRing({ x: pl.x, y: pl.y - 44 }, 'rgba(255,255,255,.9)', 22); }
    N.take('marcus'); dad.faceTo(pl);
    if (r.id === 'wait') {
      dad.hop = 1; G.emote(dad, 'warm', 1400);
      await say(dad, RV().dadThree);
      if (!s.flags.waited) { s.flags.waited = true; L.trait('patience', 4, 'Waited for the water to go still before throwing', 'The river with Dad'); L.learn('marcus', 'He lets the water go still before he throws.'); L.remembers('marcus', 'waited', 'Daniel waited for the water before his throw.'); }
    } else {
      G.emote(dad, '…', 1200);
      await say(dad, RV().dadPlop);
      if (!s.flags.rushed && !s.flags.waited) { s.flags.rushed = true; L.event('memory', 'My first stone sank. Dad said to wait for the water.', { person: 'marcus' }); }
    }
    s.flags.threw = true;
    N.release('marcus');
  }
  G.leadFns.detroit = function () {
    const s = G.state, f = s.flags, H = RV();
    if (!f.dadMet) return [{ main: true, text: H.leadGo, at: G.atActor('marcus') }];
    if (!f.threw) return [{ main: true, text: pl.carry ? H.leadThrow : H.leadStone, at: pl.carry ? G.at('detroit', 'beside', 30) : G.at('detroit', 'stones', 26) }];
    if (!f.question) return [{ main: true, text: H.leadTalk, small: H.leadTalkSmall, at: G.atActor('marcus') }];
    return [{ main: true, text: H.leadBook, at: G.atActor('marcus'), open: 'notebook' }];
  };
  G.endDetroit = async function () {
    await ui.fade(true, 600);
    await G.startDetHome();
  };
})();

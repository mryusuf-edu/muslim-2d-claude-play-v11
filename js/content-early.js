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
    const m = W.map; if (m && m.places) for (const p of m.places) { const k = m.id + ':' + p.id; if (!G.state.discovered[k] && G.dist(pl.x, pl.y, p.x * T, (p.y + 2) * T) < 76) { G.state.discovered[k] = true; ui.toast('map', 'Map', p.name + ' found'); L.mark('map'); } }
  };
  G.leadFns = {};
  G.skipFns = {}; G.skipWarn = {};   // per-chapter rest hooks, used by guide.js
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
    pl.setLook(look);
    pl.speed = a < 8 ? 54 : a < 13 ? 58 : a >= 95 ? 32 : a >= 80 ? 40 : a >= 60 ? 54 : 62;
  };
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
  G.startDetroit = async function () {
    G.setChapter('detroit');
    const s = G.state; s.clock.min = 16 * 60 + 20; s.clock.day = 1; s.flags.detPart = 'river';
    N.clear(); N.spawn('marcus'); N.start('marcus');
    await W.go('detroit', 'start', { nofade: true });
    await ui.fade(false, 500);
    if (!s.flags.detroitCard) { s.flags.detroitCard = true; await G.chapterCard('detroit', 'A Saturday by the river with Dad. He is down at the water, skipping stones.'); ui.keys('<kbd>Arrows</kbd> or <kbd>WASD</kbd> walk · <kbd>E</kbd> talk or use · <kbd>J</kbd> notebook · <kbd>P</kbd> pause'); }
  };
  G.trig('dad_first', () => !G.state.flags.dadMet && G.near(W.actor('marcus'), 46), async () => {
    const dad = N.take('marcus'), s = G.state;
    s.flags.dadMet = true;
    dad.faceTo(pl); G.emote(dad, '!', 900);
    await say(dad, 'There you are, Danny. Watch this one.');
    dad.dir = 'up'; dad.hop = 1; await G.wait(250); await skip(dad, 4);
    const r = await choose([{ id: 'how', t: 'How do you make it jump?' }, { id: 'try', t: 'Can I try, Dad?' }, { id: 'four', t: 'Four! You got four!' }]);
    dad.faceTo(pl);
    if (r.id === 'four') { dad.hop = 1; await say(dad, 'You counted! Good eyes.'); }
    if (G.v11 && G.v11.riverMark) G.v11.riverMark(r.id);   // v1.1 (child review): a practice mark for counting, or for asking how
    await say(dad, 'Flat stone. Low arm. And you wait for the water.');
    await say(dad, 'Pick one from the pile there.');
    N.release('marcus');
  }, { ch: 'detroit', map: 'detroit' });
  async function dadTalk(dad) {
    const s = G.state; dad = N.take('marcus'); dad.faceTo(pl);
    if (!s.flags.threw) { await say(dad, 'Pick a flat one from the pile, then stand by me.'); N.release('marcus'); return; }
    if (!s.flags.question) {
      const r = await choose([{ id: 'q', t: 'Dad… why are we here?' }, { id: 'again', t: 'I want to throw another one.' }]);
      if (r.id === 'again') { await say(dad, 'Go on. The river has all day.'); N.release('marcus'); return; }
      await say(dad, 'Here at the river?');
      const r2 = await choose([{ id: 'a', t: 'No. Here. Alive.' }, { id: 'b', t: 'Why do people get to be here at all?' }]);
      G.emote(dad, '…', 1600); await G.wait(1300);
      await say(dad, 'That is a big one, Danny.');
      await say(dad, 'I don’t have all of it. Keep asking it.');
      s.flags.question = true;
      L.event('memory', 'By the river, Daniel asked Dad: “Why are we here?” Dad said to keep asking.', { person: 'marcus' });
      L.trust('marcus', 5, 'Daniel brought him his biggest question');
      L.remembers('marcus', 'question', 'Daniel asked him why we are here, by the river.');
      L.mark('life');
      await say(dad, 'Write it in your notebook so it doesn’t get lost.');
      ui.keys('<kbd>J</kbd> opens Daniel’s notebook', 9000);
    } else {
      const r = await choose([{ id: 'home', t: 'I’m ready to go home.' }, { id: 'stay', t: 'A few more stones.' }]);
      if (r.id === 'stay') { await say(dad, 'A few more.'); N.release('marcus'); return; }
      await say(dad, 'Then let’s walk. Bring your notebook.');
      N.stop('marcus');
      await G.endDetroit();
      return;
    }
    N.release('marcus');
  }
  G.detroitInit = function (m) {
    const stones = m.spots['@stones'];
    stones.act = async () => { if (pl.carry) { await say(pl, 'One at a time.', { thought: true }); return; } pl.carry = 'stone'; G.state.flags.hasStone = true; await say(pl, 'A flat one. Smooth on both sides.', { thought: true, auto: 1500 }); };
    stones.label = 'Pick up a stone'; stones.reach = 22;
    m.zone(10, 4, 6, 2, { label: 'Throw the stone', can: () => !!pl.carry, act: throwStone });
  };
  async function throwStone() {
    const s = G.state, dad = W.actor('marcus');
    pl.dir = 'up';
    const r = await choose([{ id: 'now', t: 'Throw it right away', act: true }, { id: 'wait', t: 'Wait for the water to go still', act: true }]);
    if (r.id === 'wait') { ui.caption('The ripples spread out… and settle.', 2600); await G.wait(2400); }
    pl.carry = null; pl.hop = 1; await G.wait(200);
    const n = r.id === 'wait' ? 3 : 1;
    await skip(pl, n);
    if (r.id === 'now') { G.fxRing({ x: pl.x, y: pl.y - 44 }, 'rgba(255,255,255,.9)', 22); }
    N.take('marcus'); dad.faceTo(pl);
    if (r.id === 'wait') {
      dad.hop = 1; G.emote(dad, 'warm', 1400);
      await say(dad, 'Three! You waited for it.');
      if (!s.flags.waited) { s.flags.waited = true; L.trait('patience', 4, 'Waited for the water to go still before throwing', 'The river with Dad'); L.learn('marcus', 'He lets the water go still before he throws.'); L.remembers('marcus', 'waited', 'Daniel waited for the water before his throw.'); }
    } else {
      G.emote(dad, '…', 1200);
      await say(dad, 'Plop. Too quick. The river tells you when.');
      if (!s.flags.rushed && !s.flags.waited) { s.flags.rushed = true; L.event('memory', 'Daniel’s first stone sank. Dad said the river tells you when.', { person: 'marcus' }); }
    }
    s.flags.threw = true;
    N.release('marcus');
  }
  G.leadFns.detroit = function () {
    const s = G.state, f = s.flags;
    if (!f.dadMet) return [{ main: true, text: 'Go down to the water where Dad is.', at: G.atActor('marcus') }];
    if (!f.threw) return [{ main: true, text: pl.carry ? 'Stand at the water’s edge and throw.' : 'Pick a stone from the pile by the water.', at: pl.carry ? G.at('detroit', 'beside', 30) : G.at('detroit', 'stones', 26) }];
    if (!f.question) return [{ main: true, text: 'Talk to Dad.', small: 'Or keep skipping stones. There is no hurry.', at: G.atActor('marcus') }];
    return [{ main: true, text: 'Open the notebook (J), then tell Dad when you are ready to go home.', at: G.atActor('marcus') }];
  };
  G.endDetroit = async function () {
    await ui.fade(true, 600);
    await G.startDetHome();
  };
})();

'use strict';
/* The next step, always on screen. Steps that live on the phone are marked there. One action rests until the next thing on the clock.
   Rule (Yusuf, 2026-11-26): at every moment something visible says what comes next; where the next lead depends on the clock,
   Daniel can go straight to that hour from where he stands, or from any bed or bench.
   A lead may carry:  when: { min, until?, day?, days?(d), label }   the hour it starts (daily from min to until, or on one day)
                      phone: true                                     the step is Life → The life ahead
   Chapters may add:  G.skipFns[ch](t)   how the clock moves there (the same consequences as that chapter's bed)
                      G.skipWarn[ch](t)  what the rest would pass over: { lines: [...], note, alt: {day,min,label} } */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, $ = id => document.getElementById(id), esc = G.esc;
  const S = () => G.state, think = (t, ms) => ui.say(pl, t, { thought: true, auto: ms });
  const PHONE = /Phone → Life|The life ahead/;
  G.skipFns = G.skipFns || {}; G.skipWarn = G.skipWarn || {};

  /* ---------- a lead on another map: the marker goes on the door that leads toward it ---------- */
  function doorToward(from, to) {
    const q = [[from, null]], seen = new Set([from]);
    while (q.length) { const [m, first] = q.shift(); for (const w of (W.maps[m] ? W.maps[m].warps : [])) { const t = w.to && w.to.map; if (!t || seen.has(t) || !W.maps[t]) continue; const f = first || w; if (t === to) return f; seen.add(t); q.push([t, f]); } }
    return null;
  }
  const leads0 = G.leads;
  G.leads = function () {
    const ls = leads0() || [], cur = W.map && W.map.id; if (!cur) return ls;
    for (const l of ls) if (l.at && l.at.map && l.at.map !== cur && W.maps[l.at.map] && W.maps[cur]) { const d = doorToward(cur, l.at.map); if (d) l.at = { map: cur, x: d.x + d.w / 2, y: d.y + d.h / 2 + (d.y + d.h >= W.maps[cur].H - 4 ? -4 : 6), h: 28, door: true }; }
    return ls;
  };

  /* ---------- what is next ---------- */
  function leads() { try { return (G.leads ? G.leads() : []) || []; } catch (e) { return []; } }
  function resolve(w) {
    const s = S(), d0 = s.clock.day, m = s.clock.min;
    if (w.day != null) return d0 > w.day || (d0 === w.day && m >= w.min) ? null : { day: w.day, min: w.min, label: w.label, cap: w.cap };
    const ok = w.days || (() => true);
    if (ok(d0)) { if (m < w.min) return { day: d0, min: w.min, label: w.label, cap: w.cap }; if (w.until == null || m < w.until) return null; }
    for (let d = d0 + 1; d < d0 + 9; d++) if (ok(d)) return { day: d, min: w.min, label: w.label, cap: w.cap };
    return null;
  }
  /* the next clock-bound thing: a main lead's first, then any other */
  /* the next clock-bound thing. It belongs to the step the line is showing: if that step can be done now, nothing is offered,
     so the rest button never sits beside a step it would carry Daniel past. A step on the phone, or no main step at all, lets the others through. */
  G.nextThing = function () {
    if (!S()) return null;
    const ls = leads(), mains = ls.filter(l => l.main), first = mains[0];
    const pending = l => { if (!l.when) return null; const t = resolve(l.when); if (t) t.lead = l; return t; };
    if (first) { const t = pending(first); if (t) return t; if (!(first.phone || PHONE.test(first.text))) return null; }
    for (const l of ls) { if (l === first) continue; const t = pending(l); if (t) return t; }
    return null;
  };
  const whenText = t => { const s = S(), d = t.day - s.clock.day, at = G.fmtTime(t.min); return d <= 0 ? at : d === 1 ? 'tomorrow, ' + at : s.chapter === 'egypt' ? G.WEEK[(t.day - 1) % 7] + ', ' + at : 'Day ' + t.day + ', ' + at; };
  G.whenText = whenText;

  /* what the strip shows */
  function current() {
    const s = S(); if (!s) return null;
    const ls = leads(), mains = ls.filter(l => l.main), nx = G.nextScene ? G.nextScene() : null;
    let l = mains[0] || null, phone = false;
    if (l && nx && (l.phone || PHONE.test(l.text))) phone = true;
    if (!l && nx) { l = { main: true, text: 'Nothing more is needed here.' }; phone = true; }
    if (!l && ls.length) l = ls[0];
    if (!l) l = { text: s.chapter === 'elder' ? 'The last page of Daniel’s life. He can stay by the wall.' : 'Nothing is pressing. Look around.', small: s.chapter === 'elder' ? 'Pause (P) saves and returns to the title.' : '' };
    const t = G.nextThing();
    return { lead: l, phone, nx, wait: t, more: Math.max(0, mains.length - 1), marker: !!(l.at && W.map && l.at.map === W.map.id) };
  }
  G.guide = {
    current,
    phoneStep() { const c = S() && current(); return !!(c && c.phone); },
    free() { return !!S() && !G.busy && !G.paused && !ui.modal() && !ui.talking() && $('title').hidden; }
  };

  /* ---------- the strip ---------- */
  let el = null, last = '', t0 = 0;
  function strip() {
    if (!el) el = $('next');
    if (!el) return;
    const s = S();
    if (!s || !G.guide.free() || s.settings.markers === false) { if (!el.hidden) { el.hidden = true; last = ''; } return; }
    const c = current(); if (!c) { el.hidden = true; return; }
    const l = c.lead, dev = G.CHAPTERS[s.chapter].device === 'journal' ? 'Notebook' : 'Phone';
    let text = l.text, small = l.small || '', btn = '';
    if (c.phone) {
      text = 'When Daniel is ready: ' + c.nx.title + '.'; small = 'Nothing more is needed here. Stay as long as you like.';
      btn = `<button data-n="phone"><kbd>J</kbd>${dev} → Life → The life ahead</button>`;
    }
    if (c.wait) btn += `<button data-n="wait"><kbd>R</kbd>Rest until ${esc(whenText(c.wait))}</button>`;
    if (!c.phone && c.marker) btn += `<button data-n="where"><kbd>${esc(G.input.keyLabel(whereKey()))}</kbd>Where to?</button>`;
    const html = `<span class="dia ${l.main ? '' : 'opt'}"></span><div class="t"><b>${esc(text)}</b>${small ? `<small>${esc(small)}</small>` : ''}${c.more ? `<small>and ${c.more} more in ${dev} → Life</small>` : ''}</div>${btn}`;
    if (html !== last) { el.innerHTML = html; last = html; el.className = c.phone ? 'nx-go' : c.wait ? 'nx-wait' : ''; }
    el.hidden = false;
    // it sits just under the place chip, whatever height that wraps to; captions and toasts keep clear of it
    const chip = document.querySelector('#hud .chip'), top = chip ? Math.round(chip.getBoundingClientRect().bottom + 6) : 60;
    if (el._top !== top) { el.style.top = top + 'px'; el._top = top; }
    const nb = top + el.offsetHeight + 8; if (el._nb !== nb) { $('ui').style.setProperty('--next-bottom', nb + 'px'); el._nb = nb; }
  }
  G.tickFns.push(function (dt) { t0 -= dt; if (t0 > 0) return; t0 = .25; strip(); });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#next [data-n]'); if (!b || !G.guide.free()) return;
    if (b.dataset.n === 'phone') G.guide.openAhead(); else if (b.dataset.n === 'where') G.guide.where(); else G.run(() => G.restOffer());
  });
  G.guide.openAhead = function () {
    if (!G.device) return;
    G.device.open('life');
    setTimeout(() => { const x = document.querySelector('#device .lead.go'); if (x && x.scrollIntoView) x.scrollIntoView({ block: 'center' }); }, 40);
  };
  G.input.on(k => { if (k === 'wait' && G.guide.free()) { G.input.clear(); G.run(() => G.restOffer()); } });
  G.input.on(k => { if (k === 'where' && G.guide.free()) { G.input.clear(); G.guide.where(); } });

  /* ---------- v1.1 (child review): Where to? ----------
     Q, or the button on the line: a trail of dots from Daniel to the step the line shows, around whatever is in the way,
     for a few seconds. It follows him as he walks. A step on the phone opens the phone instead. */
  const whereKey = () => Object.keys(G.input.MAP).find(c => G.input.MAP[c] === 'where') || 'KeyQ';
  let way = null;
  function trail() {
    const c = current(); if (!c || !c.lead || !c.lead.at || !W.map || c.lead.at.map !== W.map.id) return null;
    const at = c.lead.at, pts = G.findPath(W.map, pl.x, pl.y, at.x, at.y);
    return [{ x: pl.x, y: pl.y }].concat(pts);
  }
  G.wayPath = () => way && performance.now() < way.until ? way : null;
  G.guide.where = function () {
    const c = current(); if (!c) return false;
    if (c.phone) { G.guide.openAhead(); return 'phone'; }
    const pts = trail();
    if (!pts) { G.run(() => think(c.lead.at ? 'It is not on this street. The line says where.' : 'Nothing to walk to just now. ' + (c.lead.text || ''), 2600)); return false; }
    way = { map: W.map.id, pts, until: performance.now() + 6000, text: c.lead.text };
    G.sfx && G.sfx('tap'); ui.caption(esc(c.lead.text) + '<small>Follow the dots.</small>', 3200);
    return true;
  };
  G.tickFns.push(function (dt) { if (!way) return; if (performance.now() >= way.until || !W.map || W.map.id !== way.map) { way = null; return; } way.t = (way.t || 0) - dt; if (way.t > 0) return; way.t = .3; const p = trail(); if (p) { way.pts = p; if (Math.hypot(p[p.length - 1].x - pl.x, p[p.length - 1].y - pl.y) < 18) way.until = Math.min(way.until, performance.now() + 500); } });

  /* ---------- v1.1 (child review): the clock waits in the early years ----------
     Detroit, Maple Street and Cedar Bluff have no prayer times. There, unless a step waits on the hour, the clock moves only
     while Daniel walks: standing still to look around, or to read, costs no time. Scenes that move the clock still do. */
  const STILL = { detroit: 1, chicago: 1, university: 1 };
  let anyWhen = false, tw = 0;
  G.tickFns.push(function (dt) { tw -= dt; if (tw > 0) return; tw = .25; const s = S(); anyWhen = !!(s && STILL[s.chapter] && leads().some(l => l.when)); });
  G.clockIdle = function () { const s = S(); return !!(s && STILL[s.chapter] && !anyWhen && !pl.moving); };

  /* ---------- resting until the next thing ---------- */
  async function defaultSkip(t) {
    const s = S(), night = t.day > s.clock.day || s.clock.min < 300;
    while (s.clock.day < t.day) { s.clock.day++; G.bus.emit('newday'); }
    s.clock.min = t.min + .5;
    if (night && s.worship && s.worship.wudu && s.worship.wudu.valid) L.wudu(false, 'he slept through the night');
  }
  G.defaultSkip = defaultSkip;
  G.skipTo = async function (t) {
    const s = S(), over = t.day > s.clock.day;
    await ui.fade(true, 450);
    await (G.skipFns[s.chapter] || defaultSkip)(t);
    await G.wait(350);
    ui.caption(esc(t.cap || ((over ? 'He sleeps. ' : '') + cap(G.fmtTime(t.min)) + ': ' + t.label + '.')), 4600);
    G.save(); await ui.fade(false, 550);
  };
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  /* offer the rest; o.other adds a way back to the bed's or bench's own choices. Returns true if time passed, 'other', or false. */
  G.restOffer = async function (o) {
    o = o || {}; const s = S(), t = G.nextThing();
    if (!t) { if (!o.quiet) await think('Nothing is waiting on the clock just now.', 2200); return false; }
    const w = (G.skipWarn[s.chapter] ? G.skipWarn[s.chapter](t) : null) || {};
    const opts = [];
    if (w.alt) opts.push({ id: 'alt', t: 'Rest until ' + whenText(w.alt) + ': ' + w.alt.label, act: true });
    opts.push({ id: 'go', t: 'Rest until ' + whenText(t) + ': ' + t.label + (w.note ? ' · ' + w.note : ''), act: true });
    if (o.other) opts.push({ id: 'other', t: o.other, act: true });
    opts.push({ id: 'no', t: 'Not now', act: true });
    const r = await ui.choose(opts);
    if (r.id === 'go') {
      // what the rest would pass over is said plainly, and then asked once more
      if (w.lines && w.lines.length) { for (const line of w.lines) await think(line); const c = await ui.choose([{ id: 'yes', t: 'Rest until ' + whenText(t) + ' all the same', act: true }, { id: 'no', t: 'Not now', act: true }]); if (c.id !== 'yes') return false; }
      await G.skipTo(t); return true;
    }
    if (r.id === 'alt') { await G.skipTo(w.alt); return true; }
    return r.id === 'other' ? 'other' : false;
  };
  /* at a door that is shut or a place where someone is not yet standing: the same offer, said nothing if nothing waits */
  G.waitHere = () => G.restOffer({ quiet: true });

  /* every bed and bench: when something waits on the clock, the first choice goes straight to it */
  G.guideInit = function () {
    for (const id of Object.keys(W.maps)) for (const e of W.maps[id].props) {
      if (!e.id || !/^(bed|bench\w*|pbench\d*|mbench|teatable)$/.test(e.id) || typeof e.act !== 'function' || e._rest) continue;
      const old = e.act; e._rest = true;
      e.act = async function () { if (G.nextThing()) { const r = await G.restOffer({ other: /^bed/.test(e.id) ? 'Rest another way' : 'Sit a while instead', quiet: true }); if (r !== 'other') return; } return old.apply(this, arguments); };
    }
  };
})();

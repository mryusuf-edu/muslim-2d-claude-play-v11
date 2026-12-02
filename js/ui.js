'use strict';
/* Speech bubbles, Daniel's reply choices, HUD, toasts, cards, panels. */
(function () {
  const $ = id => document.getElementById(id);
  const el = G.el;
  const B = $('bubbles'), CH = $('choices'), PR = $('prompt'), TO = $('toasts'), CAP = $('caption'), CARD = $('card'), PANEL = $('panel'), HUD = $('hud'), FADE = $('fade');
  let bubble = null, choice = null, hudT = 0, keysEl = null, capTimer = null, noteT = 0;
  const notes = [];

  const ui = G.ui = {
    modal() { return !$('device').hidden || !$('pause').hidden || !$('title').hidden || !CARD.hidden || (!PANEL.hidden && PANEL.dataset.modal === '1'); },
    talking() { return !!bubble || !!choice; },
    nameOf(a) {
      if (!a) return '';
      if (a.isPlayer) return 'Daniel';
      const P = G.PEOPLE[a.id], st = G.state && G.state.people[a.id];
      if (P && st && st.met) return P.name;
      return a.unknown || (P ? P.name : a.name || '');
    },
    /* one short line above the speaker's head */
    say(a, text, o) {
      o = o || {};
      const me = a && a.isPlayer, who = o.narr ? '' : (o.who || (me && o.thought ? 'Daniel · thinking' : ui.nameOf(a)));
      // the last thing said to Daniel stays with his choices, so the question is on screen while he answers it
      if (!me && !o.thought && (text || o.ar)) ui.lastLine = { who, text: text || '', ar: o.ar, tr: o.tr };
      else if (me && !o.thought) ui.lastLine = null;
      if (G.replay && G.replayLine()) return Promise.resolve();
      ui.clearBubble();
      const sc = G.scene;
      if (sc && !me && !o.auto && !sc.lines++ && G.sfx) G.sfx('talk');
      const fixed = !!(o.narr || o.vo);   // v1.2: narration and a voice from elsewhere sit in one place at the foot of the screen, not over a head
      const d = el('div', { class: 'bubble' + (me ? ' me' : '') + (o.thought ? ' thought' : '') + (o.weight ? ' weight' : '') + (o.narr ? ' narr' : '') + (o.vo ? ' vo' : '') + (o.quiet ? ' quiet' : '') });
      if (who) d.append(el('span', { class: 'who', text: who }));
      const body = el('div');
      let typing = null;
      if (o.ar) { body.innerHTML = (o.note ? `<span class="bnote">${G.esc(o.note)}</span>` : '') + [].concat(o.ar).map(x => `<span class="arline">${G.ar(x)}</span>`).join('') + (o.tr ? `<span class="tr">${G.esc(o.tr)}</span>` : '') + (o.gloss ? `<span class="gloss">${G.esc(o.gloss)}</span>` : '') + (text ? `<div>${G.esc(text)}</div>` : '') + (o.src ? `<span class="bsrc">${G.esc(o.src)}</span>` : ''); }
      else if (text && !o.auto && !(G.opts && G.opts.instant)) {
        // the line is laid out whole and uncovered a little at a time, so the bubble never changes size; E shows the rest at once
        const on = el('span'), off = el('span', { class: 'unseen', text });
        body.append(on, off);
        const cps = o.weight ? 26 : 58, t0 = performance.now(); let shown = 0, hold = 0;
        const step = () => {
          if (!typing) return;
          const want = Math.min(text.length, Math.floor((performance.now() - t0 - hold) / 1000 * cps));
          if (want > shown) { if (o.weight && /[.,;:!?…]/.test(text[want - 1] || '')) hold += 170; shown = want; on.textContent = text.slice(0, shown); off.textContent = text.slice(shown); }
          if (shown >= text.length) { typing = null; d.classList.add('typed'); } else typing = setTimeout(step, 16);
        };
        typing = setTimeout(step, 16);
        d._finish = () => { if (!typing) return false; clearTimeout(typing); typing = null; on.textContent = text; off.textContent = ''; d.classList.add('typed'); return true; };
      }
      else body.textContent = text;
      if (!typing) d.classList.add('typed');
      d.append(body);
      if (!o.auto) d.append(el('span', { class: 'more', html: '<kbd>E</kbd>▼' }));
      if (!fixed) d.append(el('span', { class: 'tail' }));
      B.append(d);
      if (a && !me) G.world.focus = a;
      return new Promise(res => {
        const born = performance.now();
        const done = (k) => { ui.clearBubble(); G.logInput(0); if (k && G.sfx) G.sfx('tap'); res(); };
        bubble = { el: d, a, fixed, born, auto: !!o.auto, res: () => { if (performance.now() - born < 180) return; if (d._finish && d._finish()) return; done(true); } };
        if (o.auto) G.wait(o.auto).then(() => { if (bubble && bubble.el === d) done(); }, () => { });
        place();
      });
    },
    clearBubble() { if (bubble) { bubble.el.remove(); bubble = null; } },
    /* v1.2 · a line of the story with no speaker. It stays until the player moves it on. */
    tell(text, o) { return ui.say(null, text, Object.assign({ narr: true }, o || {})); },
    clearTalk() { ui.clearBubble(); if (choice) { CH.hidden = true; choice = null; } },
    /* Daniel's actual words. options: [{id,t,ar,tr,act,skill}] */
    choose(options, o) {
      o = o || {};
      const sig = op => (op.id != null ? op.id : '') + '|' + String(op.t || op.tr || op.ar || '').slice(0, 48);
      if (G.replay) { const rp = G.replayNext('c'); if (rp) { const op = options[rp.i]; if (op && rp.n === options.length && sig(op) === rp.x) { G.logInput(rp); if (!op.act && !o.quiet && !op.quiet) { ui.lastLine = null; G.replayLine(); } return Promise.resolve(op); } G.endReplay('differs'); } }
      ui.clearBubble();
      CH.innerHTML = ''; CH.hidden = false;
      const q = o.q === false ? null : ui.lastLine;
      if (q && (q.text || q.ar)) CH.append(el('div', { class: 'asked', html: `<b>${G.esc(q.who || '')}</b>` + (q.ar ? `<span class="arline">${G.ar(q.ar)}</span>` + (q.tr ? `<span class="tr">${G.esc(q.tr)}</span>` : '') : '') + (q.text ? `<span>${G.esc(q.text)}</span>` : '') }));
      CH.append(el('span', { class: 'lab', text: o.label || 'Daniel' }));
      let sel = 0;
      const btns = options.map((op, i) => {
        const b = el('button', { class: op.act ? 'act' : '' });
        let h = `<i>${i + 1}</i>`;
        if (op.skill) h += `<span class="sk" style="background:${G.SKILLS[op.skill].col}" title="${G.SKILLS[op.skill].name}"></span>`;
        if (op.ar) h += G.ar(op.ar) + (op.tr ? `<span class="tr">${G.esc(op.tr)}</span>` : '');
        else h += op.act ? G.esc(op.t) : '“' + G.esc(op.t) + '”';
        b.innerHTML = h;
        b.addEventListener('click', () => pick(i));
        b.addEventListener('mouseenter', () => { sel = i; mark(); });
        CH.append(b); return b;
      });
      const mark = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
      mark();
      let done;
      const pr = new Promise(r => { done = r; });
      const born = performance.now();
      async function pick(i) {
        if (!choice || performance.now() - born < 200) return;
        const op = options[i];
        choice = null; CH.hidden = true; if (G.sfx) G.sfx('tap');
        G.logInput({ t: 'c', i, n: options.length, x: sig(op) });
        if (!op.act && !o.quiet && !op.quiet) await ui.say(G.player, op.ar ? '' : op.t, { ar: op.ar, tr: op.tr, auto: Math.min(2200, 700 + (op.t || op.tr || '').length * 22) });
        done(op);
      }
      // E or Enter confirms only after a beat, so a player tapping through lines does not answer by accident
      choice = { key(k) { if (k === 'up') { sel = (sel + options.length - 1) % options.length; mark(); } else if (k === 'down') { sel = (sel + 1) % options.length; mark(); } else if (k === 'act' || k === 'right') { if (performance.now() - born > 700) pick(sel); } else if (/^c\d$/.test(k)) { const i = +k[1] - 1; if (i < options.length) pick(i); } } };
      return pr;
    },
    toast(app, title, html, cls) {
      if (G.rehearsal || !G.state || G.replay) return;
      const t = el('div', { class: 'toast ' + (cls || '') });
      t.innerHTML = `<b>${G.esc(title)}</b>${html || ''}`;
      if (G.APPCOL && G.APPCOL[app] && cls !== 'up' && cls !== 'down') t.style.borderLeftColor = G.APPCOL[app];
      t.addEventListener('click', () => { if (!G.busy && G.device) G.device.open(app); });
      TO.append(t);
      while (TO.children.length > 5) TO.firstChild.remove();
      setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 5200);
    },
    /* v1.2 · one brief confirmation per handoff. People notes, memories kept by a person, keepsakes and places found during one scene
       are gathered and told once when the scene lets go; the notebook holds the detail. Amounts (Credits, traits, trust, practice) keep their own notice. */
    note(kind, name, text) {
      if (G.rehearsal || !G.state || G.replay) return;
      notes.push({ kind, name, text: text || '', t: performance.now() });
    },
    flushNotes() {
      const q = notes.splice(0); if (!q.length) return;
      const dev = G.CHAPTERS[G.state.chapter].device === 'journal' ? 'notebook' : 'phone';
      const keep = q.filter(n => n.kind === 'keep'), ppl = [...new Set(q.filter(n => n.kind === 'people').map(n => n.name))], maps = q.filter(n => n.kind === 'map');
      if (q.length === 1) { const n = q[0]; return ui.toast(n.kind === 'keep' ? 'wallet' : n.kind === 'map' ? 'map' : 'people', (n.kind === 'keep' ? 'Keepsake · ' : n.kind === 'map' ? 'Map · ' : 'People · ') + n.name, G.esc(n.text), n.kind === 'keep' ? 'up' : ''); }
      const bits = [];
      if (ppl.length) bits.push('People: ' + ppl.map(G.esc).join(', '));
      if (maps.length) bits.push('Map: ' + maps.map(n => G.esc(n.name)).join(', '));
      if (keep.length) ui.toast('wallet', 'Keepsake · ' + keep.map(n => n.name).join(', '), (keep[0].text ? G.esc(keep[0].text) : '') + (bits.length ? '<br>Also new in the ' + dev + ' · ' + bits.join(' · ') : ''), 'up');
      else ui.toast(ppl.length ? 'people' : 'map', 'New in the ' + dev, bits.join(' · '));
    },
    clearCaption() { clearTimeout(capTimer); CAP.hidden = true; ui._cap = null; },
    caption(html, ms) { if (G.replay) { ui._cap = [html, ms]; return; } CAP.innerHTML = html; CAP.hidden = false; clearTimeout(capTimer); capTimer = setTimeout(() => { CAP.hidden = true; }, ms || 5000); },
    fade(on, ms) { if (G.replay) { FADE.style.transitionDuration = '0ms'; FADE.style.opacity = on ? 1 : 0; return Promise.resolve(); } FADE.style.transitionDuration = (ms || 220) + 'ms'; FADE.style.opacity = on ? 1 : 0; return G.wait((ms || 220) + 30); },
    /* full-screen card; buttons: [{id,label,small,cls}] */
    card(html, buttons) {
      if (G.replay) { const rp = G.replayNext('k'); if (rp) { if ((buttons || [{ id: 'ok' }]).some(x => x.id === rp.id)) { G.logInput(rp); return Promise.resolve(rp.id); } G.endReplay('differs'); } }
      return new Promise(res => {
        CARD.innerHTML = ''; CARD.hidden = false;
        const s = el('div', { class: 'sheet' }); s.innerHTML = html;
        const row = el('div', { class: 'btns' });
        (buttons || [{ id: 'ok', label: 'Continue' }]).forEach((b, i) => {
          const bt = el('button', { class: 'b ' + (b.cls || (i ? 'alt' : '')), html: (b.kbd ? `<kbd>${G.esc(b.kbd)}</kbd>` : '') + G.esc(b.label) + (b.small ? `<small>${G.esc(b.small)}</small>` : '') });
          if (b.key) { const off = G.input.on(k => { if (k === b.key && !CARD.hidden && bt.isConnected) { off(); G.input.clear(); bt.click(); } else if (!bt.isConnected) off(); }); }
          bt.addEventListener('click', () => { CARD.hidden = true; G.input.clear(); if (G.sfx && G.state) G.sfx('tap'); if (G.busy) G.logInput({ t: 'k', id: b.id }); res(b.id); });
          row.append(bt);
        });
        s.append(row); CARD.append(s);
        setTimeout(() => { const f = row.querySelector('button'); if (f) f.focus(); }, 60);
      });
    },
    panel(html, o) { o = o || {}; PANEL.innerHTML = html; PANEL.hidden = false; PANEL.dataset.modal = o.modal === false ? '0' : '1'; PANEL.classList.toggle('side', !!o.side); PANEL.scrollTop = 0; return PANEL; },
    closePanel() { PANEL.hidden = true; PANEL.innerHTML = ''; },
    closeCard() { CARD.hidden = true; CARD.innerHTML = ''; },
    /* a custom piece of input inside a scene (a lesson step, a tile board): its answer is recorded so a save made later in the same
       scene can pass straight through it. make() returns a promise of something JSON can hold. */
    async logged(kind, make) {
      if (G.replay) { const rp = G.replayNext('x'); if (rp) { if (rp.k === kind) { G.logInput(rp); return rp.v; } G.endReplay('differs'); } }
      const v = await make();
      G.logInput({ t: 'x', k: kind, v });
      return v;
    },
    /* panel with option buttons; resolves with the chosen index. Number keys work. */
    ask(html, opts, o) {
      o = o || {};
      if (G.replay) { const rp = G.replayNext('a'); if (rp) { if (rp.n === opts.length) { G.logInput(rp); return Promise.resolve(rp.i); } G.endReplay('differs'); } }
      const done = (res, i) => { G.logInput({ t: 'a', i, n: opts.length }); res(i); };
      return new Promise(res => {
        const p = ui.panel(html + `<div class="opts ${o.two ? 'two' : ''}"></div>`, o);
        const box = p.querySelector('.opts');
        opts.forEach((op, i) => {
          const b = el('button', { class: 'opt' + (op.cue ? ' cue' : ''), html: `<b>${i + 1}</b> · ` + (op.html || G.esc(op.t)) });
          b.addEventListener('click', () => { off(); done(res, i); });
          box.append(b);
        });
        const off = G.input.on(k => { if (/^c\d$/.test(k)) { const i = +k[1] - 1; if (i < opts.length && !PANEL.hidden) { off(); G.input.clear(); done(res, i); } } });
      });
    },
    keys(html, ms) {
      if (keysEl) keysEl.remove();
      keysEl = el('div', { id: 'keys', html }); $('ui').append(keysEl);
      setTimeout(() => { if (keysEl) keysEl.style.opacity = 0; }, ms || 14000);
    },
    frame(dt, time) {
      place();
      if (G.device && G.device.clock) G.device.clock(); // the phone shows the same minute as the world on the same frame
      const f = G.focusTarget;
      if (f && !ui.talking() && !ui.modal()) {
        const t = f.t, s = G.world.toScreen(f.x, (t.kind === 'actor' ? t.y - 34 : f.y - 6));
        const label = typeof t.label === 'function' ? t.label() : (t.label || (t.kind === 'actor' ? 'Talk · ' + ui.nameOf(t) : 'Look'));
        if (PR.dataset.l !== label) { PR.innerHTML = '<kbd>E</kbd>' + G.esc(label); PR.dataset.l = label; }
        PR.hidden = false; PR.style.left = G.clamp(s.x, 80, innerWidth - 80) + 'px'; PR.style.top = Math.max(40, s.y) + 'px';
      } else PR.hidden = true;
      hudT -= dt; if (hudT <= 0) { hudT = .3; ui.hud(); }
      noteT -= dt; if (noteT <= 0) { noteT = .25; if (notes.length && (!G.busy || performance.now() - notes[0].t > 9000)) ui.flushNotes(); }
    },
    hud() {
      const s = G.state; if (!s || !$('title').hidden) { HUD.innerHTML = ''; return; }
      const c = G.CHAPTERS[s.chapter], min = s.clock.min, night = G.nightness(min);
      const sunCol = night > .6 ? '#dfe6ff' : G.mix('#ffd96a', '#ff9f6e', G.clamp(1 - G.sun(min).elev * 1.4, 0, 1));
      const sky = G.mix(G.mix('#9fd0e8', '#ffb07a', G.clamp((min - 960) / 130, 0, 1)), '#1c2340', night);
      const dayLine = s.chapter === 'egypt' ? `Day ${s.clock.day} · ${G.WEEK[(s.clock.day - 1) % 7]} · ${G.fmtTime(min)}` : `${G.seasonLine ? G.seasonLine() : ''}Age ${s.age != null ? s.age : c.age} · ${G.fmtTime(min)}`;
      const pr = G.prayerHud ? G.prayerHud() : '';
      const un = Object.values(s.unread).some(Boolean);
      const dev = c.device === 'journal' ? 'Notebook' : 'Phone', go = !!(G.guide && !G.busy && s.settings.markers !== false && G.guide.phoneStep());
      const html = `<div class="chip"><span class="sun" style="background:${sunCol};box-shadow:0 0 0 4px ${sky}"></span><span>${G.esc((G.world.map && G.world.map.name) || c.place)}<small>${dayLine}</small>${pr ? `<small class="prayer">${pr}</small>` : ''}</span></div>
        <div class="right">${s.chapter !== 'detroit' || s.money.credits ? `<div class="chip" title="Credits"><span class="coin"></span>${s.money.credits}</div>` : ''}
        <button class="btn${go ? ' go' : ''}" id="hudDev"><kbd>J</kbd>${dev}${go ? '<span class="dia"></span>' : un ? '<span class="dot"></span>' : ''}</button><button class="btn" id="hudPause"><kbd>P</kbd></button></div>`;
      if (HUD.dataset.h !== html) { HUD.innerHTML = html; HUD.dataset.h = html; $('hudDev').onclick = () => G.device && G.device.toggle(); $('hudPause').onclick = () => G.pauseMenu && G.pauseMenu(); }
    }
  };

  function place() {
    if (!bubble || bubble.fixed) return;
    const a = bubble.a, d = bubble.el;
    let x = innerWidth / 2, y = innerHeight * .4;
    if (a) { const s = G.world.toScreen(a.x, a.y - (a.look ? G.lookH(a.look) + 5 : 31) - (a.carry && G.carryHigh(a) ? 14 : 0)); x = s.x; y = s.y - 8; }
    const w = d.offsetWidth / 2 + 8;
    d.style.left = G.clamp(x, w, innerWidth - w) + 'px';
    d.style.top = Math.max(d.offsetHeight + 54, y) + 'px';
  }

  G.input.on(k => {
    if (!$('pause').hidden) { if (k === 'pause' || k === 'back') { G.pauseMenu(); G.input.clear(); } return; }
    if (k === 'pause' && G.pauseMenu && $('title').hidden && CARD.hidden && $('device').hidden && ui.talking()) { G.pauseMenu(); G.input.clear(); return; }
    if (choice) { choice.key(k); G.input.clear(); return; }
    if (bubble && !bubble.auto && (k === 'act' || (G.input.MOVE.includes(k) && performance.now() - bubble.born > 420))) { bubble.res(); G.input.clear(); return; }
    if (!$('card').hidden && k === 'act') { const b = CARD.querySelector('button.b'); if (b && document.activeElement && document.activeElement.classList.contains('b')) { /* native click via Enter */ } }
    if (k === 'phone' && G.device && (!G.busy || G.device.isOpen()) && $('title').hidden && CARD.hidden && $('pause').hidden) { G.device.toggle(); G.input.clear(); }
    if ((k === 'back') && G.device && !$('device').hidden) { G.device.close(); G.input.clear(); return; }
    if ((k === 'pause' || k === 'back') && G.pauseMenu && $('title').hidden && CARD.hidden && $('device').hidden && !ui.talking()) { G.pauseMenu(); G.input.clear(); }
  });

  /* v1.2 · a click or a tap anywhere on the scene moves a line on; buttons, the notebook, menus and choices keep their own clicks */
  document.addEventListener('pointerdown', e => {
    if (!bubble || bubble.auto || choice || ui.modal()) return;
    const t = e.target; if (t && t.closest && t.closest('button, a, input, #hud, #next, #choices, #panel, #device, #card, #pause, #title, #touch, #options, #qa, #qatools, #introSkip, #introAsk')) return;
    bubble.res();
  });
  /* the prompt is a button too: a click or tap on it is the same as E */
  PR.addEventListener('pointerdown', e => { e.preventDefault(); G.input.press('act'); setTimeout(() => G.input.release('act'), 80); });
  /* touch controls */
  const touch = $('touch');
  if (matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window) touch.hidden = false;
  touch.querySelectorAll('button').forEach(b => {
    const k = b.dataset.k;
    const dn = e => { e.preventDefault(); G.input.press(k); }, up = e => { e.preventDefault(); G.input.release(k); };
    b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  });
})();

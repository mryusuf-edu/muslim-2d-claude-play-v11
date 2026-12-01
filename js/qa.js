'use strict';
/* QA: play the game in pieces, and report a stuck point.
   - Title → "QA · play in pieces": every chapter start, and checkpoints taken from a recorded playthrough of the whole life
     (files in qa/, written by tests/make-qa.mjs from the full run; loaded only when the menu is opened).
   - A QA life is kept in its own place and never touches lives 1 to 3.
   - Pause → "QA tools": a small readout (chapter, clock, map, next step, busy), time speed, and a report to copy or download.
   Nothing here is part of Daniel's story; a life touched by a QA tool is marked so. */
(function () {
  const ui = G.ui, $ = id => document.getElementById(id), esc = G.esc, PRE = G.SAVE_PREFIX, QSLOT = 9;
  const QA = G.QA = { list: null, slot: QSLOT, tools: localStorage.getItem(PRE + 'qaTools') === '1' || new URLSearchParams(location.search).get('qa') === '1' };
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src + '?t=' + Date.now(); s.onload = res; s.onerror = () => rej(new Error('missing ' + src)); document.head.append(s); });
  QA.index = list => { QA.list = list; };                 // qa/index.js calls this
  QA.take = (id, state) => { QA._got = { id, state }; };  // qa/cp-<id>.js calls this

  const sheet = () => { let d = $('qa'); if (!d) { d = G.el('div', { id: 'qa' }); $('ui').insertBefore(d, $('fade')); } return d; };
  const AGES = [['begin', 'Detroit · the first morning', 'birth, Room 4 at six, the river, the box for the car'], ['chicago', 'Maple Street · age 10', 'fifth grade, a year later, senior year'], ['university', 'Cedar Bluff · age 18', 'first year, third year, final year, graduation'], ['bellwether', 'Bellwether · age 22', 'autumn, spring, a year on'], ['ramadan', 'First Ramadan · age 23', 'the night before to the morning of Eid'], ['egypt', 'Palm Lane · age 25', 'three days'], ['madinah', 'Madinah · age 27', 'three days'], ['morocco', 'Morocco · age 29', '29, then the studio at 31'], ['middle', 'The pantry · age 42', '42, then two sons at 51'], ['hajj', 'Hajj · age 57', 'home, eighteen stops, home again'], ['elder', 'The later years · age 62', '62, 72, 83, 91, 100']];
  QA.open = async function () {
    const d = sheet(); d.hidden = false;
    d.innerHTML = `<div class="sheet"><h2>QA · play in pieces</h2><p class="fine">Loading the recorded checkpoints…</p></div>`;
    if (!QA.list) { try { await loadScript('qa/index.js'); } catch (e) { QA.list = []; } }
    const cur = G.load(QSLOT), groups = [];
    for (const c of QA.list || []) { let g = groups.find(x => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); }
    d.innerHTML = `<div class="sheet"><button class="x" data-q="close">Close</button><h2>QA · play in pieces</h2>
      <p>Jump to any part of Daniel’s life to test it. A QA life is kept apart: lives 1 to 3 are not touched.</p>
      ${cur ? `<div class="btns"><button class="b" data-q="cont">Continue the QA life<small>${esc(QA.summary(cur))}</small></button></div>` : ''}
      <div class="h">Recorded checkpoints · a real playthrough from birth, saved at each scene</div>
      ${groups.length ? groups.map(g => `<div class="qg"><b>${esc(g.name)}</b>${g.items.map(c => `<button class="qc" data-cp="${esc(c.id)}"><span>${esc(c.title)}</span><small>${esc(c.next || '')}</small></button>`).join('')}</div>`).join('') : '<p class="fine">No checkpoint files were found beside the game (the qa folder). The chapter starts below still work.</p>'}
      <div class="h">Start of a chapter · the years before are given history</div>
      <div class="qg">${AGES.map(a => `<button class="qc" data-age="${a[0]}"><span>${esc(a[1])}</span><small>${esc(a[2])}</small></button>`).join('')}</div>
      <div class="h">Tools</div>
      <div class="btns"><button class="b alt" data-q="tools">${QA.tools ? 'Hide' : 'Show'} QA tools during play<small>clock, speed, next step, a report to copy</small></button><button class="b alt" data-q="file">Load a state file<small>a report saved from the QA tools</small></button>${cur ? '<button class="b quiet" data-q="erase">Erase the QA life</button>' : ''}</div>
      <input type="file" id="qaFile" accept=".json,application/json" hidden>
      <p class="fine">Checkpoints follow one route through the game (the automated run’s choices). Starting a chapter fresh gives the earlier years as given history, the same as “Start at another age”.</p></div>`;
  };
  QA.summary = s => { const c = G.CHAPTERS[s.chapter] || {}; return (s.qa && s.qa.title ? s.qa.title + ' · ' : '') + (c.place || s.chapter) + ' · age ' + (s.age != null ? s.age : c.age) + ' · ' + G.fmtTime(s.clock.min); };
  QA.close = () => { const d = $('qa'); if (d) { d.hidden = true; d.innerHTML = ''; } };
  /* put a state into the QA place and play it */
  QA.play = function (state, meta) {
    const s = JSON.parse(JSON.stringify(state)); s.slot = QSLOT; s.qa = Object.assign({ at: Date.now() }, meta || {});
    try { localStorage.setItem(PRE + 'slot' + QSLOT, JSON.stringify(s)); } catch (e) { /* ignore */ }
    const loaded = G.load(QSLOT); if (!loaded) { ui.card('<h2>That state could not be read</h2><p>It may be from a different build.</p>'); return; }
    QA.close(); $('title').hidden = true; G.resumeState(loaded);
  };
  async function fromCheckpoint(id) {
    const c = (QA.list || []).find(x => x.id === id); QA._got = null;
    try { await loadScript('qa/cp-' + id + '.js'); } catch (e) { /* handled below */ }
    if (!QA._got || QA._got.id !== id) { ui.card('<h2>Checkpoint not found</h2><p>The file qa/cp-' + esc(id) + '.js is missing.</p>'); return; }
    QA.play(QA._got.state, { from: id, title: c ? c.title : id });
  }
  async function freshAt(a) {
    QA.close(); $('title').hidden = true; G.erase(QSLOT); await ui.fade(true, 300);
    G.newState(a, QSLOT); G.state.qa = { from: 'start:' + a, title: 'Fresh start', at: Date.now() }; G.applySettings(); G.start();
    await G.run(() => a === 'begin' ? G.startBirth() : G.entryFns[a]({}), { live: true });   // beginning a life saves it as it is (see engine.js, scenes)
  }
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('#qa [data-q],#qa [data-cp],#qa [data-age],#qatools [data-t]'); if (!t) return;
    if (t.dataset.cp) return void fromCheckpoint(t.dataset.cp);
    if (t.dataset.age) return void freshAt(t.dataset.age);
    if (t.dataset.t) return void tool(t.dataset.t);
    const q = t.dataset.q;
    if (q === 'close') QA.close();
    else if (q === 'cont') { const s = G.load(QSLOT); if (s) { QA.close(); $('title').hidden = true; G.resumeState(s); } }
    else if (q === 'erase') { G.erase(QSLOT); QA.open(); }
    else if (q === 'tools') { QA.setTools(!QA.tools); QA.open(); }
    else if (q === 'file') $('qaFile').click();
  });
  document.addEventListener('change', e => {
    if (!e.target || e.target.id !== 'qaFile' || !e.target.files[0]) return;
    const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result), st = j.state || j; if (!st || st.v !== 1 || !st.chapter) throw new Error('not a state'); QA.play(st, { from: 'file', title: 'From a state file' }); } catch (err) { ui.card('<h2>That file is not a saved state</h2><p>Use a file made by “Download report” in the QA tools.</p>'); } };
    r.readAsText(e.target.files[0]);
  });

  /* ---------- tools during play ---------- */
  QA.setTools = on => { QA.tools = on; localStorage.setItem(PRE + 'qaTools', on ? '1' : '0'); if (!on) { const p = $('qatools'); if (p) p.remove(); } };
  QA.report = function () {
    const s = G.state, W = G.world, c = G.guide && G.guide.current(), t = G.nextThing && G.nextThing();
    return { build: (document.querySelector('script[src*="main.js"]') || {}).src || '', when: new Date().toISOString(), chapter: s.chapter, act: s.acts[s.chapter] || (s.chapter === 'bellwether' ? s.bw.act : null), phase: s.flags.rmPhase || s.flags.detPart || null, age: s.age, day: s.clock.day, clock: G.fmtTime(s.clock.min), map: W.map && W.map.id, pos: [Math.round(G.player.x), Math.round(G.player.y)], busy: G.busy, nextStep: c ? c.lead.text : null, onPhone: !!(c && c.phone), restUntil: t ? G.whenText(t) + ' · ' + t.label : null, leads: (G.leads() || []).map(l => (l.main ? '◆ ' : '✦ ') + l.text + (l.at && l.at.map === (W.map && W.map.id) ? ' [marker]' : '')), lastError: G.lastError || null, state: s };
  };
  function tool(k) {
    const s = G.state; if (!s) return;
    if (k === 'x1' || k === 'x4' || k === 'x12') { G.timeRate = +k.slice(1); }
    else if (k === 't10') { s.clock.min = Math.min(1439, s.clock.min + 10); touched(); }
    else if (k === 'rest') { if (G.guide.free()) G.run(() => G.restOffer()); }
    else if (k === 'copy' || k === 'save') {
      G.save(); const r = QA.report(), txt = JSON.stringify(r, null, 1);
      if (k === 'copy') { const brief = Object.assign({}, r); delete brief.state; brief.flags = s.flags; const t2 = JSON.stringify(brief, null, 1); (navigator.clipboard ? navigator.clipboard.writeText(t2) : Promise.reject()).then(() => ui.toast('life', 'QA', 'Report copied'), () => ui.toast('life', 'QA', 'Copy failed: use Download')); }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = 'daniels-life-' + s.chapter + '-age' + s.age + '-' + r.clock.replace(/[^0-9apm]/g, '') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
    }
    else if (k === 'hide') QA.setTools(false);
  }
  const touched = () => { const s = G.state; s.qa = s.qa || {}; s.qa.touched = true; G.saveSoon(); };
  let tq = 0, lastHtml = '';
  G.tickFns.push(function (dt) {
    tq -= dt; if (tq > 0) return; tq = .4;
    let p = $('qatools');
    if (!QA.tools || !G.state || !$('title').hidden) { if (p) p.hidden = true; return; }
    if (!p) { p = G.el('div', { id: 'qatools' }); $('ui').insertBefore(p, $('fade')); }
    const r = QA.report(), rate = G.timeRate || 1;
    const html = `<b>QA</b> ${esc(r.chapter)}${r.act ? ' · act ' + r.act : ''}${r.phase ? ' · ' + esc(r.phase) : ''} · day ${r.day} · ${esc(r.clock)} · ${esc(r.map || '')} ${r.pos.join(',')}${r.busy ? ' · <i>busy</i>' : ''}<br>next: ${esc(r.nextStep || 'none')}${r.onPhone ? ' [phone]' : ''}${r.restUntil ? '<br>clock: ' + esc(r.restUntil) : ''}${r.lastError ? '<br><span class="err">error: ' + esc(String(r.lastError).slice(0, 140)) + '</span>' : ''}
      <div class="row"><button data-t="x1" class="${rate === 1 ? 'on' : ''}">×1</button><button data-t="x4" class="${rate === 4 ? 'on' : ''}">×4</button><button data-t="x12" class="${rate === 12 ? 'on' : ''}">×12</button><button data-t="t10">+10 min</button><button data-t="rest">Rest (R)</button><button data-t="copy">Copy report</button><button data-t="save">Download report</button><button data-t="hide">Hide</button></div>`;
    if (html !== lastHtml) { p.innerHTML = html; lastHtml = html; }
    p.hidden = false;
  });
})();

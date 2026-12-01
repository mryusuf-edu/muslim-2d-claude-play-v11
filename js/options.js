'use strict';
/* Options (v1.1): text, sound, display, controls, motion. Kept for this browser (G.opts), not for one life, so they can be set from
   the title before a life is begun. Also: moving through any menu with the keyboard. */
(function () {
  const $ = id => document.getElementById(id), esc = G.esc, ui = G.ui;
  const root = document.documentElement;
  const sheet = () => { let d = $('options'); if (!d) { d = G.el('div', { id: 'options', hidden: true }); $('ui').insertBefore(d, $('fade')); d.addEventListener('click', click); d.addEventListener('input', input); } return d; };
  const pct = v => Math.round(v * 100) + '%';

  /* ---------- apply ---------- */
  G.applySettings = function () {
    const o = G.opts, st = G.state;
    if (st) {
      // a life from v1.0 kept its own text size, markers and motion: the first one opened hands them on
      if (!o._saved && st.settings) { for (const k of ['text', 'markers', 'motion']) if (st.settings[k] !== undefined) o[k] = st.settings[k]; G.optsSave(); }
      st.settings = Object.assign(st.settings || {}, { text: o.text, markers: o.markers, motion: o.motion });
    }
    root.style.setProperty('--ts', o.text);
    const f = (o.bright !== 1 || o.contrast !== 1 || o.sat !== 1) ? `brightness(${o.bright}) contrast(${o.contrast}) saturate(${o.sat})` : '';
    for (const id of ['world', 'overlay']) { const c = $(id); if (c) c.style.filter = f; }
    root.classList.toggle('reduce', !o.motion);
    G.input.loadBindings(o.keys);
  };
  const set = (k, v) => { G.opts[k] = v; G.optsSave(); G.applySettings(); if (G.state) G.saveSoon(); };

  /* ---------- the sheet ---------- */
  let msg = '', waiting = null;
  const MOVES = [['up', 'Walk up'], ['down', 'Walk down'], ['left', 'Walk left'], ['right', 'Walk right']];
  function render(keep) {
    const d = sheet(), o = G.opts, b = G.input.bindings(), y = keep ? d.scrollTop : 0, foc = keep && document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.o || document.activeElement.dataset.r) : null;
    const tog = (k, on, off) => `<button class="b sm ${o[k] ? '' : 'alt'}" data-o="t:${k}" aria-pressed="${!!o[k]}">${o[k] ? on : off}</button>`;
    const slider = (k, lo, hi, label) => `<label class="sl"><span>${label}</span><input type="range" min="${lo}" max="${hi}" step="5" value="${Math.round(o[k] * 100)}" data-r="${k}" aria-label="${label}"><b id="ov-${k}">${pct(o[k])}</b></label>`;
    d.innerHTML = `<div class="sheet opt"><button class="x b sm alt" data-o="close">Close</button><h2>Options</h2>
      <p class="fine">Kept for this browser. They apply to every life.</p>
      <div class="h">Text</div>
      <div class="row"><span>Text size <b>${pct(o.text)}</b></span><span><button class="b sm alt" data-o="text-">A −</button><button class="b sm alt" data-o="text+">A +</button></span></div>
      <div class="row"><span>Instant text<small>Lines appear whole instead of a little at a time.</small></span>${tog('instant', 'On', 'Off')}</div>
      <div class="row"><span>Next-step line and markers<small>The line under the place name and the mint diamond.</small></span>${tog('markers', 'Shown', 'Hidden')}</div>
      <div class="h">Sound</div>
      <p class="fine">Four sound effects: a door latch, a ball on the rim, a soft knock when someone begins to speak, and a quiet click when E or a choice does something. No music and no voices. Places of prayer and the Hajj stay silent. The game is complete without sound.</p>
      ${slider('sfx', 0, 100, 'Effects volume')}
      <div class="row"><span>Sound effects</span><button class="b sm ${o.mute ? 'alt' : ''}" data-o="t:mute" aria-pressed="${!o.mute}">${o.mute ? 'Muted' : 'On'}</button></div>
      <div class="row"><span>Try them</span><span><button class="b sm alt" data-o="try:door">Door</button><button class="b sm alt" data-o="try:rim">Rim</button><button class="b sm alt" data-o="try:talk">Voice</button><button class="b sm alt" data-o="try:tap">Click</button></span></div>
      <div class="h">Display</div>
      <canvas id="optprev" width="240" height="72" aria-label="Preview of the display settings"></canvas>
      ${slider('bright', 70, 130, 'Brightness')}${slider('contrast', 70, 130, 'Contrast')}${slider('sat', 0, 150, 'Colour')}
      <div class="row"><span class="fine">The preview and the game change as you move a slider.</span><button class="b sm alt" data-o="resetdisplay">Reset display</button></div>
      <div class="h">Controls</div>
      <p class="fine">The arrow keys always walk and always move through menus. The four keys below can be changed. E, Space or Enter: talk and use · J or Tab: phone or notebook · R: rest · P: pause · Esc: back · 1 to 5: choices.</p>
      ${MOVES.map(([k, label]) => `<div class="row"><span>${label}</span><span><kbd class="key">${esc((b[k] || []).map(G.input.keyLabel).join(' ') || 'arrow only')}</kbd><button class="b sm alt" data-o="key:${k}">${waiting === k ? 'Press a key… (Esc cancels)' : 'Change'}</button></span></div>`).join('')}
      ${msg ? `<p class="note">${esc(msg)}</p>` : ''}
      <div class="row"><span class="fine">Touch controls stay on touch screens whatever is set here.</span><button class="b sm alt" data-o="resetkeys">Reset to W A S D</button></div>
      <div class="h">Motion</div>
      <div class="row"><span>Motion<small>Reduced: shorter routines, no moving text, fewer moving figures in a crowd.</small></span><button class="b sm ${o.motion ? '' : 'alt'}" data-o="t:motion" aria-pressed="${!!o.motion}">${o.motion ? 'Full' : 'Reduced'}</button></div>
      <div class="row"><span>Crowds at the Hajj<small>How many pilgrims are drawn walking around the Kaʿbah and along the Masʿa.</small></span><button class="b sm alt" data-o="crowd">${o.crowd === 'few' ? 'Fewer' : 'Full'}</button></div>
      <div class="btns"><button class="b" data-o="close">Done</button><button class="b quiet" data-o="resetall">Reset everything</button></div></div>`;
    d.hidden = false; d.scrollTop = y;
    preview();
    if (foc) { const f = d.querySelector(`[data-o="${foc}"],[data-r="${foc}"]`); if (f) f.focus(); }
  }
  /* a small sample of the game's own art, drawn with the display settings */
  function preview() {
    const c = $('optprev'); if (!c) return;
    const o = G.opts, g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    c.style.filter = `brightness(${o.bright}) contrast(${o.contrast}) saturate(${o.sat})`;
    try {
      const live = G.state && $('title').hidden && $('world') && $('world').width;
      if (live) { const w = $('world'), sw = Math.min(w.width, w.height * 240 / 72), sh = sw * 72 / 240; g.drawImage(w, (w.width - sw) / 2, (w.height - sh) / 2, sw, sh, 0, 0, 240, 72); return; }
      const C = G.C || {};
      g.fillStyle = C.grass2 || '#6fae5a'; g.fillRect(0, 0, 240, 72); g.fillStyle = C.sand1 || '#e6d2a0'; g.fillRect(0, 46, 240, 14); g.fillStyle = '#9fd0e8'; g.fillRect(0, 0, 240, 18);
      const put = (s, x, y, k) => { if (s) g.drawImage(s.c || s, x, y, (s.w || s.width) * (k || 2), (s.h || s.height) * (k || 2)); };
      let x = 8;
      for (const n of ['tree', 'bench', 'lamp']) { try { const s = G.prop(n); put(s, x, 62 - (s.h || 20) * 2); x += (s.w || 16) * 2 + 10; } catch (e) { /* that prop is not in this build */ } }
      for (const [look, dir] of [['daniel', 'down'], ['maryam', 'left'], ['samiChild', 'right']]) { try { if (G.looks[look]) { const s = G.personSprite(G.looks[look], dir, 0, {}); put(s, x, 60 - (s.height || s.h || 26) * 2); x += 34; } } catch (e) { /* skip */ } }
    } catch (e) { /* the preview is only a help */ }
  }
  /* the crowd at the Hajj follows the two settings at once, wherever Daniel is standing */
  const recrowd = () => { if (G.v11 && G.v11.crowd && G.state && G.state.chapter === 'hajj' && G.world.map && /^hj_(haram|masa)$/.test(G.world.map.id)) G.v11.crowd(G.world.map.id); };
  function click(e) {
    const t = e.target.closest('[data-o]'); if (!t) return;
    const k = t.dataset.o, o = G.opts; msg = '';
    if (k === 'close') return G.options.close();
    if (k === 'text+') set('text', Math.min(1.5, +(o.text + .1).toFixed(2)));
    else if (k === 'text-') set('text', Math.max(.8, +(o.text - .1).toFixed(2)));
    else if (k.startsWith('t:')) { const f = k.slice(2); set(f, !o[f]); if (f === 'mute' && !o.mute) G.sfx('talk', { force: true }); if (f === 'motion') recrowd(); }
    else if (k.startsWith('try:')) { if (!G.sfx(k.slice(4), { force: true })) msg = o.mute || !o.sfx ? 'Sound effects are off: turn them on or raise the volume to hear this.' : 'This browser did not allow sound.'; else return; }
    else if (k === 'resetdisplay') { o.bright = o.contrast = o.sat = 1; set('bright', 1); }
    else if (k === 'crowd') { set('crowd', o.crowd === 'few' ? 'full' : 'few'); recrowd(); }
    else if (k === 'resetkeys') { G.input.resetBindings(); set('keys', null); msg = 'Walking is back on W, A, S and D.'; }
    else if (k === 'resetall') { const keep = o._saved; for (const f of Object.keys(G.OPT_DEF)) o[f] = G.OPT_DEF[f]; o._saved = keep; G.input.resetBindings(); set('keys', null); msg = 'Every option is back to how the game first had it.'; }
    else if (k.startsWith('key:')) {
      const a = k.slice(4); waiting = a; render(true);
      G.input.captureKey(code => {
        waiting = null;
        if (code === 'Escape') { msg = 'Nothing was changed.'; return render(true); }
        const r = G.input.setBinding(a, code);
        if (!r.ok) msg = r.why + ' Nothing was changed.';
        else { const b = G.input.bindings(), keys = {}; for (const m of G.input.MOVE) keys[m] = (b[m] || [])[0] || null; set('keys', keys); msg = r.swapped ? G.input.keyLabel(code) + ' now walks ' + a + '; it changed places with the key for walking ' + r.swapped + '.' : G.input.keyLabel(code) + ' now walks ' + a + '.'; }
        render(true);
      });
      return;
    }
    render(true);
  }
  function input(e) {
    const t = e.target; if (!t.dataset || !t.dataset.r) return;
    const k = t.dataset.r, v = +t.value / 100; G.opts[k] = v; G.optsSave(); G.applySettings();
    const lab = $('ov-' + k); if (lab) lab.textContent = pct(v);
    preview();
  }
  G.applySettings();   // at boot: the title already uses the saved text size, display and walking keys
  G.options = {
    open() { msg = ''; waiting = null; render(false); },
    close() { const d = $('options'); if (d) { d.hidden = true; d.innerHTML = ''; } waiting = null; if (!$('pause').hidden) { $('pause').hidden = true; G.pauseMenu(); } else if (!$('device').hidden && G.device) G.device.refresh(); },
    isOpen() { const d = $('options'); return !!d && !d.hidden; }
  };

  /* ---------- menus by keyboard ----------
     Whatever sheet is on top takes the arrow keys (and the walking keys, wherever they have been put): they move from one button
     to the next. E, Space or Enter presses the button that has the focus. On a slider, left and right change it. */
  const SHEETS = ['options', 'qa', 'card', 'pause', 'title', 'device'];   // lesson and question panels keep their own keys (1 to 5, H)
  const shown = {};
  function top() { for (const id of SHEETS) { const d = $(id); if (d && !d.hidden && !(id === 'panel' && d.dataset.modal !== '1')) return d; } return null; }
  G.menuOpen = () => !!top();
  const mo = new MutationObserver(list => { for (const m of list) { const t = m.target.id ? m.target : m.target.closest && m.target.closest('#' + SHEETS.join(',#')); if (t && t.id) shown[t.id] = performance.now(); } });
  const watch = () => { for (const id of SHEETS) { const d = $(id); if (d && !d._w) { d._w = true; mo.observe(d, { attributes: true, attributeFilter: ['hidden'], childList: id === 'card' }); } } };   // a card's content is replaced when the next card comes; a sheet redrawing itself after a press is not a new sheet
  watch();
  document.addEventListener('keydown', e => {
    if (G.input.capturing() || e.metaKey || e.ctrlKey || e.altKey) return;
    watch();
    const d = top(); if (!d) return;
    if (e.code === 'Escape' && d.id === 'options') { e.preventDefault(); e.stopPropagation(); G.options.close(); return; }
    const a = G.input.MAP[e.code];
    const dir = e.code.startsWith('Arrow') ? e.code.slice(5).toLowerCase() : (G.input.MOVE.includes(a) ? a : null);
    const press = e.code === 'Enter' || e.code === 'Space' || a === 'act';
    if (!dir && !press) return;
    const items = [...d.querySelectorAll('button, input, select, a[href]')].filter(x => !x.disabled && x.offsetParent !== null);
    if (!items.length) return;
    const el = document.activeElement, cur = items.indexOf(el);
    if (dir) {
      if (cur >= 0 && el.tagName === 'INPUT' && el.type === 'range' && (dir === 'left' || dir === 'right')) {
        if (e.code.startsWith('Arrow')) return;   // the slider's own keys
        e.preventDefault(); e.stopPropagation(); if (dir === 'left') el.stepDown(); else el.stepUp(); el.dispatchEvent(new Event('input', { bubbles: true })); return;
      }
      e.preventDefault(); e.stopPropagation();
      const n = cur < 0 ? 0 : (cur + (dir === 'up' || dir === 'left' ? -1 : 1) + items.length) % items.length;
      items[n].focus(); if (items[n].scrollIntoView) items[n].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (cur < 0 || el.tagName !== 'BUTTON') return;
    if (e.code === 'Enter') { e.stopPropagation(); return; }   // the browser presses the button itself
    e.preventDefault(); e.stopPropagation();
    // a beat after a sheet appears, so E pressed to finish a line does not also answer the card that follows it
    if (!e.repeat && performance.now() - (shown[d.id] || 0) > 450) el.click();
  }, true);
})();

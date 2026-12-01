'use strict';
/* MUSLIM · Daniel's Life · Claude 01 — core helpers, input, clock */
const G = window.G = { VERSION: 'claude-08.0', BUILD: 'v1.1', T: 16 };
/* v1.1: leaving a life (to the title, or into another life) raises G.epoch; anything a scene was waiting on then ends that scene quietly.
   G.replay is set while a scene saved part-way is being brought back to its unanswered choice: waits, lines and walks are instant. */
G.epoch = 0; G.replay = null;

G.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
G.lerp = (a, b, t) => a + (b - a) * t;
G.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
G.rng = function (seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/* waits in game time: the Pause screen freezes scripted sequences too */
G.wait = (ms) => G.replay ? Promise.resolve() : new Promise((r, rej) => {
  let left = ms, last = performance.now(); const ep = G.epoch;
  (function tick() { if (ep !== G.epoch) return rej(new G.Cancel()); if (G.replay) return r(); const now = performance.now(); if (!G.paused) left -= now - last; last = now; if (left <= 0) r(); else setTimeout(tick, Math.min(50, Math.max(4, left))); })();
});
/* for loops that run beside the scenes (people idling, leading, following): real time even while a scene is replayed after a reload,
   when G.wait is instant. An endless loop of instant waits never lets the page draw or answer. */
G.idle = ms => G.replay ? new Promise(r => setTimeout(r, ms)) : G.wait(ms);
/* a promise that belongs to the life being played: if that life is left before it settles, the scene waiting on it stops */
G.alive = p => { const ep = G.epoch; return Promise.resolve(p).then(v => { if (ep !== G.epoch) throw new G.Cancel(); return v; }); };
G.el = function (tag, attrs, kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  if (kids) for (const c of [].concat(kids)) if (c != null) e.append(c);
  return e;
};
G.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Arabic span: always joined, right-to-left */
G.ar = (s, cls) => `<span class="ar ${cls || ''}" lang="ar" dir="rtl">${s}</span>`;

/* ---------- clock helpers ---------- */
G.fmtTime = function (min) {
  min = ((Math.floor(min) % 1440) + 1440) % 1440;
  let h = Math.floor(min / 60), m = min % 60;
  const ap = h >= 12 ? 'pm' : 'am';
  h = h % 12; if (h === 0) h = 12;
  return h + ':' + String(m).padStart(2, '0') + ' ' + ap;
};
G.WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* ---------- input ---------- */
G.input = (function () {
  const down = Object.create(null), hit = Object.create(null);
  const MAP = {
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    KeyE: 'act', Space: 'act', Enter: 'act', KeyJ: 'phone', Tab: 'phone', KeyP: 'pause', Escape: 'back', KeyH: 'hint', KeyR: 'wait', KeyQ: 'where',
    Digit1: 'c1', Digit2: 'c2', Digit3: 'c3', Digit4: 'c4', Digit5: 'c5', Numpad1: 'c1', Numpad2: 'c2', Numpad3: 'c3', Numpad4: 'c4', Numpad5: 'c5'
  };
  const DEFAULTS = Object.assign({}, MAP), MOVE = ['up', 'down', 'left', 'right'];
  /* movement can be rebound (Options → Controls). Arrow keys always walk and always move through menus. */
  function bindings() { const o = {}; for (const a of MOVE) o[a] = Object.keys(MAP).filter(c => MAP[c] === a && !c.startsWith('Arrow')); return o; }
  function setBinding(action, code) {
    if (!MOVE.includes(action) || !code) return { ok: false, why: 'That cannot be changed.' };
    if (code.startsWith('Arrow')) return { ok: false, why: 'The arrow keys always walk and move through menus.' };
    const cur = MAP[code];
    if (cur && cur !== action && !MOVE.includes(cur)) return { ok: false, why: label(code) + ' is already used for ' + ACT[cur] + '.' };
    let swapped = null;
    const mine = Object.keys(MAP).find(c => MAP[c] === action && !c.startsWith('Arrow'));
    if (cur && cur !== action) { swapped = cur; if (mine) MAP[mine] = cur; else delete MAP[code]; }   // two walking keys trade places
    else if (mine && mine !== code) delete MAP[mine];
    MAP[code] = action;
    return { ok: true, swapped };
  }
  function resetBindings() { for (const c of Object.keys(MAP)) delete MAP[c]; Object.assign(MAP, DEFAULTS); }
  function loadBindings(b) { if (!b) return; resetBindings(); for (const a of MOVE) if (b[a] && typeof b[a] === 'string') setBinding(a, b[a]); }
  const ACT = { act: 'talk and use', phone: 'the phone or notebook', pause: 'pause', back: 'back', hint: 'a hint', wait: 'rest', where: 'where to', c1: 'choice 1', c2: 'choice 2', c3: 'choice 3', c4: 'choice 4', c5: 'choice 5', up: 'walk up', down: 'walk down', left: 'walk left', right: 'walk right' };
  const label = code => code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ').replace('Semicolon', ';').replace('Comma', ',').replace('Period', '.').replace('Slash', '/').replace('Quote', '’').replace('BracketLeft', '[').replace('BracketRight', ']').replace('Backslash', '\\').replace('Minus', '-').replace('Equal', '=').replace('Backquote', '`');
  const listeners = [];
  let capture = null;   // Options → Controls is waiting for a key
  function press(a) { if (!down[a]) hit[a] = true; down[a] = true; for (const l of listeners) l(a); }
  function release(a) { down[a] = false; }
  addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || '';
    if (capture) { e.preventDefault(); e.stopPropagation(); const f = capture; capture = null; f(e.code); return; }
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const a = MAP[e.code];
    if (!a) return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    press(a);
  });
  addEventListener('keyup', e => { const a = MAP[e.code]; if (a) release(a); });
  addEventListener('blur', () => { for (const k in down) down[k] = false; });
  return {
    down, press, release, MAP, MOVE, bindings, setBinding, resetBindings, loadBindings, keyLabel: label,
    captureKey(fn) { capture = fn; }, capturing() { return !!capture; },
    take(a) { if (hit[a]) { hit[a] = false; return true; } return false; },
    clear() { for (const k in hit) hit[k] = false; },
    endFrame() { for (const k in hit) hit[k] = false; },
    on(fn) { listeners.push(fn); return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); }; },
    axis() {
      let x = (down.right ? 1 : 0) - (down.left ? 1 : 0), y = (down.down ? 1 : 0) - (down.up ? 1 : 0);
      return { x, y };
    }
  };
})();

/* ---------- tiny event bus ---------- */
G.bus = (function () {
  const m = {};
  return {
    on(ev, fn) { (m[ev] = m[ev] || []).push(fn); },
    emit(ev, a, b) { for (const fn of (m[ev] || [])) { try { fn(a, b); } catch (err) { console.error(err); } } }
  };
})();

/* cancellable async helper used by NPC routines and cut-scenes */
G.Cancel = class extends Error { constructor() { super('cancel'); } };
G.token = () => ({ cancelled: false, cancel() { this.cancelled = true; }, check() { if (this.cancelled) throw new G.Cancel(); } });

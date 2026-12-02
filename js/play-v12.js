'use strict';
/* v1.2 · two things to do with the hands, asked for by the review ("a reason to stay"):
   - Eli's tin game as a board: pieces to pick, a move shown first, one short turn, then a whole game for anyone who wants it;
   - Ellis's mower: the loose part drawn large, three collars to try on the shaft, left and come back to.
   Also the small pieces of staging the rewritten scenes need (a spot for Eli's father, the last box on Linden Street, more families at
   graduation, parents a little greyer at seventeen). Words are in G.V12.tin and G.V12.mower. Both boards answer through ui.logged,
   so a life saved later in the same scene passes straight through them, and nothing is rewarded twice. */
(function () {
  const ui = G.ui, L = G.life, W = G.world, pl = G.player, T = 16, C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook, esc = G.esc;
  const S = () => G.state, F = () => G.state.flags, V = G.v12, X = G.V12;
  const $ = id => document.getElementById(id);

  /* ================= the tin game ================= */
  const ROWS = 3, COLS = 5;
  const START = () => [['R', null, null, null, 'B'], ['R', null, null, null, 'B'], ['R', null, null, null, 'B']];
  const LESSON = () => [[null, 'R', 'B', null, null], ['R', 'B', 'B', null, null], [null, null, 'R', null, 'B']];
  const DEMO = () => [[null, 'R', null, 'B', null], ['R', 'B', 'B', null, null], [null, null, null, 'R', 'B']];
  const dirOf = who => who === 'R' ? 1 : -1, homeCol = who => who === 'R' ? COLS - 1 : 0;
  /* the one move a counter has, if any: a step forward, or a hop over one counter of the other colour */
  function moveOf(b, r, c) {
    const who = b[r][c]; if (!who || c === homeCol(who)) return null;
    const d = dirOf(who), n = c + d, n2 = c + 2 * d;
    if (n < 0 || n >= COLS) return null;
    if (!b[r][n]) return { r, c, to: n, hop: false };
    if (b[r][n] !== who && n2 >= 0 && n2 < COLS && !b[r][n2]) return { r, c, to: n2, hop: true };
    return null;
  }
  const movesOf = (b, who) => { const out = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (b[r][c] === who) { const m = moveOf(b, r, c); if (m) out.push(m); } return out; };
  const apply = (b, m) => { const who = b[m.r][m.c]; b[m.r][m.c] = null; b[m.r][m.to] = who; };
  const homeN = (b, who) => { let n = 0; for (let r = 0; r < ROWS; r++) if (b[r][homeCol(who)] === who) n++; return n; };
  function eliMove(b) {
    const ms = movesOf(b, 'B'); if (!ms.length) return null;
    const hop = ms.filter(m => m.hop); if (hop.length) return hop[Math.floor(Math.random() * hop.length)];
    const home = ms.filter(m => m.to === 0); if (home.length) return home[0];
    const safe = ms.filter(m => !(b[m.r][m.to - 1] === 'R' && m.to + 1 < COLS && !b[m.r][m.to + 1] && m.to + 1 !== m.c) && !(b[m.r][m.to - 1] === 'R' && m.c === m.to + 1));
    const pool = safe.length ? safe : ms; return pool[Math.floor(Math.random() * pool.length)];
  }
  V.tinRules = { START, LESSON, moveOf, movesOf, apply, homeN, eliMove };   // for the test

  let offKeys = null;
  function board(o) {
    /* draws the board in the panel and returns handles. o: { cells, say, hint, canLeave } */
    const Tn = X.tin;
    const p = ui.panel(`<div class="tin" id="tin"><div class="step">${esc(Tn.title)} · <span class="tin-r">● ${esc(Tn.you)}</span> · <span class="tin-b">■ ${esc(Tn.eli)}</span></div>
      <div class="tin-say"><b>Eli</b><span id="tinSay"></span></div>
      <div class="tin-wrap"><div class="tin-dir"><span>${esc('red →')}</span><span>${esc('← blue')}</span></div><div class="tin-board" id="tinBoard" role="grid" aria-label="${esc(Tn.title)}"></div></div>
      <div class="tin-foot"><span id="tinHint"></span><span class="tin-keys"><kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>E</kbd> pick, then move</span></div>
      <div class="opts"><button class="opt" id="tinLeave">${esc(Tn.leave)}</button></div></div>`, { modal: true });
    const st = { b: o.cells, sel: null, row: 0, cue: null, lock: true, last: null, onMove: null, onBad: null, onLeave: null };
    const elB = $('tinBoard');
    const draw = () => {
      let h = '';
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const who = st.b[r][c], m = st.sel && st.sel.r === r && st.sel.to === c, home = who && c === homeCol(who);
        const cls = ['cell', who === 'R' ? 'red' : who === 'B' ? 'blue' : '', st.sel && st.sel.r === r && st.sel.c === c ? 'sel' : '', m ? 'dest' : '', !st.lock && who === 'R' && st.row === r && !st.sel ? 'cur' : '', st.cue && st.cue.r === r && st.cue.c === c ? 'cue' : '', st.last && st.last.r === r && st.last.c === c ? 'moved' : '', home ? 'home' : '', c === 0 ? 'edge-l' : c === COLS - 1 ? 'edge-r' : ''].filter(Boolean).join(' ');
        h += `<button class="${cls}" data-r="${r}" data-c="${c}" aria-label="${who === 'R' ? 'your red counter' : who === 'B' ? 'Eli’s blue counter' : 'empty square'}, row ${r + 1}, square ${c + 1}">${who ? `<i>${home ? '✓' : ''}</i>` : ''}</button>`;
      }
      elB.innerHTML = h;
    };
    const say = t => { const e = $('tinSay'); if (e) e.textContent = t || ''; }, hint = t => { const e = $('tinHint'); if (e) e.textContent = t || ''; };
    const redAt = r => st.b[r].findIndex((x, c) => x === 'R' && c !== COLS - 1);
    const pick = (r, c) => {
      if (st.lock) return;
      const who = st.b[r][c];
      if (st.sel && st.sel.r === r && st.sel.to === c) { const m = st.sel; st.sel = null; st.last = { r, c }; st.lock = true; apply(st.b, m); draw(); if (G.sfx) G.sfx('tap'); st.onMove && st.onMove(m); return; }
      if (who === 'B') { st.sel = null; draw(); st.onBad && st.onBad('mine'); return; }
      if (who === 'R') { const m = moveOf(st.b, r, c); st.row = r; if (!m) { st.sel = null; draw(); st.onBad && st.onBad(c === COLS - 1 ? 'home' : 'boxed'); return; } st.sel = m; draw(); hint(X.tin.dest); if (G.sfx) G.sfx('tap'); return; }
      st.sel = null; draw();
    };
    elB.addEventListener('click', e => { const b = e.target.closest('.cell'); if (b) pick(+b.dataset.r, +b.dataset.c); });
    $('tinLeave').addEventListener('click', () => st.onLeave && st.onLeave());
    if (offKeys) offKeys();
    offKeys = G.input.on(k => {
      if (!$('tin')) { offKeys(); offKeys = null; return; }
      if (st.lock) return;
      if (k === 'up' || k === 'down') { if (st.sel) { st.sel = null; } for (let i = 0; i < ROWS; i++) { st.row = (st.row + (k === 'up' ? ROWS - 1 : 1)) % ROWS; if (redAt(st.row) >= 0) break; } draw(); hint(X.tin.pick); G.input.clear(); }
      else if (k === 'act' || k === 'right') { if (st.sel) pick(st.sel.r, st.sel.to); else { const c = redAt(st.row); if (c >= 0) pick(st.row, c); } G.input.clear(); }
      else if (k === 'left' || k === 'back') { if (st.sel) { st.sel = null; draw(); hint(X.tin.pick); G.input.clear(); } }
      else if (/^c[1-3]$/.test(k)) { st.row = +k[1] - 1; const c = redAt(st.row); if (c >= 0) pick(st.row, c); G.input.clear(); }
    });
    draw();
    return { st, draw, say, hint, close() { if (offKeys) { offKeys(); offKeys = null; } ui.closePanel(); } };
  }
  const idle = ms => G.idle(ms);
  async function lesson(mode) {
    const Tn = X.tin, shown = mode === 'shown';
    const B = board({ cells: shown ? DEMO() : LESSON() });
    let left = false; B.st.onLeave = () => { left = true; };
    const gone = () => left || !$('tin');
    try {
      if (shown) {   // Eli plays one step and one hop slowly, then puts the pieces back
        B.say(Tn.rule1); await idle(900); if (gone()) return { left: true };
        apply(B.st.b, { r: 0, c: 3, to: 2 }); B.st.last = { r: 0, c: 2 }; B.draw(); await idle(1700); if (gone()) return { left: true };
        B.say(Tn.rule2); await idle(900); if (gone()) return { left: true };
        apply(B.st.b, { r: 2, c: 4, to: 2 }); B.st.last = { r: 2, c: 2 }; B.draw(); await idle(1900); if (gone()) return { left: true };
        B.st.b = LESSON(); B.st.last = null; B.draw(); B.say(Tn.back);
      } else { B.st.cue = { r: 0, c: 1 }; B.draw(); B.say(Tn.together); }
      B.hint(Tn.pick); B.st.lock = false; B.draw();
      const res = await new Promise(resolve => {
        let tries = 0;
        B.st.onLeave = () => resolve({ left: true });
        B.st.onBad = why => { tries++; B.say(why === 'mine' ? Tn.mine : Tn.boxed); B.hint(Tn.pick); };
        B.st.onMove = m => resolve({ move: m.hop ? 'hop' : 'step', tries, left: false });
      });
      if (res.left) return res;
      B.say(res.move === 'hop' ? Tn.hop : Tn.step); B.hint('');
      await idle(1500);
      return res;
    } finally { B.close(); }
  }
  async function game() {
    const Tn = X.tin, B = board({ cells: START() });
    let left = false, turns = 0;
    try {
      B.say(Tn.goal);
      for (; ;) {
        // Daniel
        const mine = movesOf(B.st.b, 'R');
        if (mine.length) {
          B.hint(Tn.yourTurn + ' ' + Tn.pick); B.st.lock = false; if (redAtAny(B.st.b, B.st.row) < 0) B.st.row = mine[0].r; B.draw();
          const r = await new Promise(resolve => { B.st.onLeave = () => resolve('left'); B.st.onBad = why => { B.say(why === 'mine' ? Tn.mine : Tn.boxed); }; B.st.onMove = () => resolve('moved'); });
          if (r === 'left') { left = true; break; }
          turns++;
        } else { B.hint(Tn.noMove); await idle(900); }
        if (homeN(B.st.b, 'R') >= 2) { B.say(Tn.win); B.hint(''); await idle(1600); return { won: true, left: false, turns }; }
        // Eli
        B.st.lock = true; B.hint(Tn.eliTurn); B.draw(); await idle(650); if (!$('tin')) { left = true; break; }
        const m = eliMove(B.st.b);
        if (m) { apply(B.st.b, m); B.st.last = { r: m.r, c: m.to }; B.draw(); if (G.sfx) G.sfx('tap'); await idle(550); }
        if (homeN(B.st.b, 'B') >= 2) { B.say(Tn.lose); B.hint(''); await idle(1600); return { won: false, left: false, turns }; }
        if (!m && !movesOf(B.st.b, 'R').length) { B.say(Tn.lose); await idle(1200); return { won: homeN(B.st.b, 'R') > homeN(B.st.b, 'B'), left: false, turns }; }
      }
      return { won: false, left: true, turns };
    } finally { B.close(); }
  }
  const redAtAny = (b, r) => b[r].findIndex((x, c) => x === 'R' && c !== COLS - 1);
  V.tinLesson = (a, mode) => ui.logged('tin-lesson', () => lesson(mode));
  V.tinGame = a => ui.logged('tin-game', () => game());

  /* ================= Ellis's mower ================= */
  /* the part, drawn large: a shaft with one flat side, and three collars. k: which collar is on the shaft (-1 none), tried: [bool,bool,bool] */
  function mowerArt(k, tried, cue) {
    const p = new Pen(150, 70), red = '#c8413b', dk = '#8f2a26', steel = '#b9c2c8', st2 = '#7c8890';
    p.r(0, 0, 150, 70, '#cfe3c4'); p.r(0, 52, 150, 18, '#9fbf8a'); for (let x = 3; x < 150; x += 7) p.vl(x, 50 + (x % 3), 3, '#7fa56c');
    // the mower's side: deck, wheel, the shaft sticking out
    p.r(6, 22, 52, 22, red).hl(6, 22, 52, '#e2675f').hl(6, 43, 52, dk).r(10, 12, 20, 10, dk).r(14, 8, 4, 5, '#3a3034');
    p.ell(18, 48, 9, 9, '#2c2a30').ell(18, 48, 4, 4, '#8a8f96').ell(52, 50, 6, 6, '#2c2a30').ell(52, 50, 2, 2, '#8a8f96');
    p.r(58, 29, 30, 8, steel).hl(58, 29, 30, '#e3e9ed').hl(58, 36, 30, st2).r(74, 29, 14, 2, st2);   // the flat: a dark strip along the top of the shaft's end
    p.r(88, 30, 2, 6, st2);
    // the tray and its three collars: a wide ring, a ring with one flat edge inside, a small ring
    p.r(98, 40, 50, 14, '#8a623a').hl(98, 40, 50, '#b98a55').hl(98, 53, 50, '#5e4226');
    const ring = (cx, cy, ro, ri, flat, on) => { p.ell(cx, cy, ro, ro, on ? '#ffe08a' : '#d7dde2').ell(cx, cy, ro - 1, ro - 1, '#aeb8bf').ell(cx, cy, ri, ri, '#3a3034'); if (flat) p.r(cx - ri, cy - ri, ri * 2 + 1, 2, '#aeb8bf'); };
    const at = [[108, 46], [123, 46], [138, 46]];
    [[7, 5, false], [6, 3, true], [5, 3, false]].forEach((q, i) => { if (i === k) return; ring(at[i][0], at[i][1], q[0], q[1], q[2], cue === i); if (tried[i]) { p.r(at[i][0] - 3, at[i][1] + 9, 7, 1, dk); } });
    if (k >= 0) { const q = [[9, 6, false], [8, 4, true], [6, 4, false]][k]; ring(80, 33 + (k === 0 ? 2 : 0), q[0], q[1], q[2], false); }
    return p.c;
  }
  /* one visit to the tray. Returns true when the collar is seated. State kept in flags: ellisRepair (inspected|fixed), mowerTries, mowerTried [3]. */
  V.mower = async function (a, say, think) {
    const f = F(), M = X.mower, skilled = L.has('craftsmanship');
    f.ellisRepair = f.ellisRepair || 'inspected'; f.mowerTried = f.mowerTried || [false, false, false];
    let on = -1, last = '';
    for (; ;) {
      const k = await ui.logged('mower', () => new Promise(resolve => {
        const p = ui.panel(`<div class="mower" id="mower"><div class="step">${esc(M.title)}</div><canvas id="mowerArt" width="150" height="70"></canvas>
          <div class="teach">${esc(last || M.look)}</div>${skilled ? `<div class="note">${esc(M.steady)}</div>` : (f.mowerTries ? `<div class="teach"><span class="who">Ellis</span>${esc(M.ellisHint)}</div>` : '')}
          <div class="fine">${esc(M.tray)}</div><div class="opts two">${M.names.map((n, i) => `<button class="opt${skilled && i === 1 ? ' cue' : ''}" data-k="${i}"><b>${i + 1}</b> · ${esc(n)}${f.mowerTried[i] && i !== 1 ? ` <small>(${esc(M.tried)})</small>` : ''}</button>`).join('')}<button class="opt" data-k="3"><b>4</b> · ${esc(M.leave)}</button></div></div>`, { modal: true });
        const cv = $('mowerArt'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(mowerArt(on, f.mowerTried, skilled ? 1 : -1), 0, 0);
        const done = v => { off(); resolve(v); };
        p.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => done(+b.dataset.k)));
        const off = G.input.on(q => { if (/^c[1-4]$/.test(q) && $('mower')) { G.input.clear(); done(+q[1] - 1); } });
      }));
      ui.closePanel();
      if (k === 3) { await say(a, M.ellisCloth); return false; }
      f.mowerTried[k] = true; on = k;
      if (k !== 1) { f.mowerTries = (f.mowerTries || 0) + 1; last = k === 0 ? M.wide : M.small; pl.hop = .5; continue; }
      // the right collar is on the shaft: one more look at it, seated, then it is tightened
      await ui.logged('mower-tight', () => new Promise(resolve => {
        const p = ui.panel(`<div class="mower" id="mower"><div class="step">${esc(M.title)}</div><canvas id="mowerArt" width="150" height="70"></canvas><div class="teach">${esc(M.right)}</div><div class="opts"><button class="opt cue" data-k="0"><b>1</b> · ${esc(M.tighten)}</button></div></div>`, { modal: true });
        const cv = $('mowerArt'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(mowerArt(1, f.mowerTried, -1), 0, 0);
        const done = () => { off(); resolve(1); }; p.querySelector('.opt').addEventListener('click', done);
        const off = G.input.on(q => { if ((q === 'c1' || q === 'act') && $('mower')) { G.input.clear(); done(); } });
      }));
      ui.closePanel();
      return true;
    }
  };

  /* ================= staging for the rewritten scenes ================= */
  Object.assign(G.looks, {
    ruth45: mk('ruth45', { skin: 3, hair: { c: '#4a3b39', style: 'long' }, top: { t: 'robe', c: '#6f5f86' }, vest: '#e9dcc0', shoes: '#4a3328' }),      // v1.2: a little grey at seventeen; the grey of fifty is kept for graduation
    marcus45: mk('marcus45', { skin: 4, hair: { c: '#4f4a4a', style: 'short' }, hat: { t: 'flat', c: '#5b6470' }, top: { t: 'shirt', c: '#2f4a6e' }, bottom: '#4a4038', shoes: '#2e2422' })
  });
  V.init = function () {
    const eh = W.maps.chi_eli, st = W.maps.bw_street, uc = W.maps.uni_campus;
    if (eh && !eh.spots.eli_dad) eh.spot('eli_dad', 11.2, 6.3, 'left');
    // the campus library has ordinary study tables now, so the desk with the green lamp is the one that looks different (the review: "why is there only one table?")
    const ul = W.maps.uni_library; if (ul && !ul.spots['@st1']) { [[5.6, 6], [8.9, 6], [11.6, 8]].forEach(([x, y], i) => { ul.spots['@st' + (i + 1)] = ul.put('schooldesk', x, y, { id: 'st' + (i + 1) }); ul.put(G.prop('chair', { back: true }), x + .7, y + 1, { dy: 2, solid: false }); }); }
    if (uc && !uc.gradSeats) { uc.gradSeats = []; [[42.18, 19], [44.9, 19], [41.3, 21], [43.06, 21], [44.9, 21], [45.78, 21]].forEach(([x, y], i) => { uc.spot('gs' + i, x, y, 'up'); uc.gradSeats.push('gs' + i); }); }
    // the tawaf's opening frame (walkthrough of v1.1): the Kaʿbah and Daniel are held in view together, and the task line keeps off it. Camera and layout only.
    const hj = W.maps.hj_haram; if (hj && hj.spots['@kaaba'] && !hj.camPull) { const k = hj.spots['@kaaba']; hj.camPull = { x: k.x + k.w / 2, y: k.y + k.h / 2 - 4, k: .62, r: 150 }; hj.keep = [{ x: k.x - 4, y: k.y - 6, w: k.w + 8, h: k.h + 8 }]; }
    if (st && !st.spots['@lastbox']) {   // the last box waits on the sidewalk outside 214 (S08: "what last box?")
      const e = st.put(G.prop('boxes', { n: 1 }), 12.9, 14, { id: 'lastbox', dy: -4, solid: false, hidden: true }); st.spots['@lastbox'] = e;
      e.label = () => X.bw.boxLabel; e.reach = 18; e.can = () => S().chapter === 'bellwether' && F().boxUp === false && !F().boxDown;
      e.act = async () => { F().boxUp = true; e.hidden = true; pl.carry = G.prop('boxes', { n: 1 }); pl.hop = .6; G.saveSoon(); };
      st.spot('arrive12', 13.6, 14.1, 'left');
      // with the box in his arms every door on the street but his own says so: the box is not carried into a shift or a shop
      const inArms = () => S().chapter === 'bellwether' && S().bw && S().bw.act === 1 && F().boxUp === true && !F().boxDown;
      for (const w of st.warps) { if (w.id === 'home' || (w.to && w.to.map === 'bw_apartment')) continue; const w0 = w.when, b0 = w.blocked; w.when = () => !inArms() && (!w0 || w0()); w.blocked = async () => { if (inArms()) return ui.say(pl, X.bw.boxFirst, { thought: true }); if (b0) return b0(); }; }
    }
  };
  /* more families in the graduation seats (the review: "why is it only three people?") */
  V.gradCrowd = function (cast) {
    const c = W.maps.uni_campus; if (!c) return;
    const looks = ['extra1', 'eliDad', 'hale', 'brandt', 'ruth45', 'extra2'];
    (c.gradSeats || []).forEach((k, i) => { const a = cast('gx' + i, looks[i % looks.length], 'uni_campus', k, { sit: 'up' }); a.solid = false; });
  };
})();

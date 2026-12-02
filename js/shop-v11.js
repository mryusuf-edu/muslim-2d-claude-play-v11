'use strict';
/* v1.1 · practice and ranks for the four practical skills, and the inside of Green Door Books.
   - A practice mark is given once for each practical thing Daniel does (a cart shelved, a collar fitted, a friend heard out).
     Each has its own key, so talking to someone again or coming back to a save cannot earn it twice.
   - Marks add up to a rank for that skill. A rank opens something small and optional to do; the first three are inside the
     bookshop, which could only be looked at from the street in v1.0.
   - The older "skill point buys an ability" is untouched and shown beside it.
   Words are in G.V11 (shop, skills) with the other lines written for v1.1. Loads after content-v11.js. */
(function () {
  const ui = G.ui, L = G.life, W = G.world, pl = G.player, T = G.T, V = G.v11, X = G.V11;
  const S = () => G.state, F = () => G.state.flags;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, p) => ui.choose(o, p), think = (t, ms) => ui.say(pl, t, { thought: true, auto: ms });

  X.skills = {
    _about: 'Interface wording for practice marks and ranks. Game feedback on practical tasks only: nothing here measures worship, character or faith.',
    ranks: ['New to it', 'Practiced', 'Reliable', 'Trusted with it'],
    intro: 'A practice mark comes from doing a practical thing once. Marks add up to a rank; a rank opens something to do.',
    opens: { craftsmanship: 'the repair bench inside Green Door Books, Bellwether', observation: 'spotting the book on the wrong shelf inside Green Door Books, Bellwether', communication: 'asking Nell at Green Door Books what people ask for', learning: '' },
    none: 'No practice yet.'
  };
  X.shop = {
    _about: 'Linden Street, Bellwether, ages 22 and 24. Nell is written for the game. The shop itself was already on the street; only its inside is new.',
    shut: 'Green Door Books. The card in the window says ten to half past five.',
    shutSpring: 'Shut, like everything on the street this spring.',
    first: 'Uncle Amos keeps the table outside. I keep the till and the glue pot. Nell.',
    hello: 'Back again. The kettle’s on if you’re staying.',
    qMend: 'Is there anything that needs mending?', qShelf: 'One of these is on the wrong shelf.', qAsk: 'What do people ask you for most?', qLook: 'Just looking.',
    look: 'Look all you like. Nobody is counted in here.',
    mendNo: 'Not yet. That bench eats beginners. Come back when your hands have had some practice.',
    mendHint: 'Mr. Ellis next door is always fighting with his mower.',
    mendYes: 'The atlas has been shedding its spine since March. The bench is yours.',
    mendPass: 'Glue, a strip of cloth, and a weight on top.',
    mendDone: 'Flat as the day it was bound. Two Credits, and you may use the bench again.',
    mendAgain: 'Nothing else is coming apart this week. I’ll keep the bench clear for you.',
    shelfYes: 'The gardening one, in with the poetry? I have walked past that for a week.',
    shelfGift: 'Take a bookmark. Our hours are on the back, so you have no excuse.',
    askYes: 'Maps. And lately a translation Uncle Amos cannot keep in stock. A man from the masjid buys it by the box.',
    askYes2: 'He gives them away. I have never seen him keep one.',
    rack: 'A rack of street guides to Linden Street. “Free. Take one.”',
    rackTake: 'Take a street guide', rackLeave: 'Leave them',
    rackGot: 'Every door on Linden Street has a number and a name in it.',
    rackHave: 'The street guide is in his pocket already.',
    bench: 'A glue pot, a bone folder, cloth tape, and a press with a brass screw.',
    shelves: 'Poetry, gardening, maps, and a shelf with no label at all.',
    learnNell: 'She does the till and the mending at Green Door Books, and calls the bookseller Uncle Amos.',
    learnNell2: 'She says a man from the masjid buys the translation by the box and gives every copy away.',
    remSpine: 'Daniel mended the atlas at her bench.', remShelf: 'Daniel found the book she had walked past for a week.',
    payReason: 'Mended the spine of an atlas at Green Door Books',
    lead: 'The green door of the bookshop is open. There is a repair bench inside.'
  };

  /* ================= practice marks and ranks ================= */
  const NEED = [0, 2, 5, 9];
  V.marks = k => ((S().skills.xp || {})[k] || 0);
  V.rank = k => { const x = V.marks(k); let r = 0; for (let i = 0; i < NEED.length; i++) if (x >= NEED[i]) r = i; return r; };
  V.rankName = k => X.skills.ranks[V.rank(k)];
  /* give a practice mark once. key names the thing done. quiet: no toast (used when an older save is brought up to date) */
  V.gain = function (k, n, why, key, quiet) {
    const sk = S().skills; sk.xp = sk.xp || {}; sk.xplog = sk.xplog || [];
    const id = k + ':' + key; if (sk.xplog.some(e => e.key === id)) return false;
    const before = V.rank(k); sk.xp[k] = (sk.xp[k] || 0) + n; sk.xplog.push({ skill: k, n, why, key: id, at: quiet ? null : L.stamp() });
    if (quiet) return true;
    const after = V.rank(k), d = G.SKILLS[k], nx = after + 1 < NEED.length ? NEED[after + 1] - sk.xp[k] : 0, op = X.skills.opens[k];
    G.fxText('+' + n + ' ' + d.name, pl, d.col);
    const there = !!(S().flags.played_bellwether || S().flags.given_bellwether);
    let more = after > before ? `<br><b>${d.name} is now “${X.skills.ranks[after]}”.</b>${after === 1 && op && there ? ' It opens ' + G.esc(op) + '.' : ''}` : nx ? `<br>${nx} more to “${X.skills.ranks[after + 1]}”` : '';
    ui.toast('skills', 'Practice · ' + d.name + ' +' + n, G.esc(why) + more, 'up');
    L.event('skill', d.name + ' practice +' + n + ': ' + why + '.', { skill: k });
    L.mark('skills'); G.saveSoon(); return true;
  };
  /* a life saved before v1.1 has done things that would have earned marks: give them, quietly, once */
  V.backfill = function () {
    const s = S(); if (!s || s.skills.xpFill) return; s.skills.xpFill = 1;
    const f = s.flags, q = (ok, k, n, why, key) => { if (ok) V.gain(k, n, why, key, true); }, earned = re => s.skills.earned.some(e => re.test(e.source)), used = (k, w) => s.skills.uses.some(u => u.skill === k && (w == null || u.with === w));
    q(s.jobs.library && s.jobs.library.done, 'observation', 1, 'Shelved a whole cart by its marks', 'cart');
    q(f.hasMalcolm, 'observation', 1, 'Found the book shelved under the wrong mark', 'diamond');
    q(used('observation', true), 'observation', 1, 'Noticed the loose strap on Ziad’s tray', 'strap');
    q(earned(/mower/), 'craftsmanship', 2, 'Fitted the collar on Ellis’s mower', 'mower');
    q(s.promises.brandt_room && s.promises.brandt_room.status === 'kept', 'craftsmanship', 1, 'Stacked the meeting-room chairs square', 'chairs');
    q(used('craftsmanship') && s.chapter !== 'bellwether' && s.business.orders.length, 'craftsmanship', 2, 'Cut the board into four equal shares', 'board');
    q(f.chicagoWelcome === 'room', 'communication', 1, 'Made room on the court for two more', 'fence');
    q(f.amosKareem, 'communication', 1, 'Asked Amos one more question', 'amoswho');
    q(f.librarySeat, 'learning', 1, 'Kept a study timer at the library seat', 'timer');
    q(f.readMalcolm, 'learning', 1, 'Read the chapter to its end', 'malcolm');
    q(f.friendGame === 'shown', 'learning', 1, 'Asked to be shown one turn, then played', 'tin');
    q(earned(/Nabil/), 'learning', 1, 'Finished Ustadh Nabil’s first exercise', 'nabil');
    q(earned(/Hassan/), 'learning', 1, 'Shelved Hassan’s delivery by its labels', 'labels');
  };
  /* the practice part of one skill on the phone's Skills page */
  V.skillHtml = function (k, when) {
    const sk = S().skills, x = V.marks(k), r = V.rank(k), d = G.SKILLS[k], last = r + 1 >= NEED.length, lo = NEED[r], hi = last ? NEED[r] : NEED[r + 1];
    const log = (sk.xplog || []).filter(e => e.skill === k), op = X.skills.opens[k];
    let h = `<div class="prac"><div class="pr-top"><b>Practice: ${G.esc(X.skills.ranks[r])}</b><span>${x} mark${x === 1 ? '' : 's'}${last ? '' : ' · ' + (hi - x) + ' more to “' + G.esc(X.skills.ranks[r + 1]) + '”'}</span></div><div class="meter prac"><i style="width:${last ? 100 : Math.round((x - lo) / (hi - lo) * 100)}%;background:${d.col}"></i></div>`;
    const there = !!(S().flags.played_bellwether || S().flags.given_bellwether);   // v1.2: a place and its people are named only once Daniel has been there
    if (op) h += `<p class="fine">${there ? (r >= 1 ? '◆ Opened: ' : '◇ “Practiced” opens: ') + G.esc(op) + '.' : '◇ ' + G.esc(G.V12.pages.opensLater)}</p>`;
    for (const e of log.slice(-4).reverse()) h += `<p class="fine">+${e.n} · ${e.at ? when(e.at) : 'before this version'} · ${G.esc(e.why)}</p>`;
    if (!log.length) h += `<p class="fine">${G.esc(X.skills.none)}</p>`;
    return h + '</div>';
  };

  /* ================= Green Door Books, inside ================= */
  G.PEOPLE.nell = { name: 'Nell', full: 'Nell, who minds the till at Green Door Books', look: 'nell', where: 'Green Door Books' };
  G.looks.nell = G.mkLook('nell', { skin: 3, hair: { c: '#2a2024', style: 'long' }, top: { t: 'shirt', c: '#7a4f8a' }, apron: '#d9c59a', bottom: '#3c3a48', shoes: '#33282a' });
  const P = G.propPainters, C = G.C;
  P.guiderack = function () { const p = new G.Pen(12, 20); p.r(1, 2, 10, 16, '#6a4a34').r(2, 3, 8, 4, '#f3ead2').r(2, 8, 8, 4, '#f3ead2').r(2, 13, 8, 4, '#f3ead2').r(3, 4, 3, 2, '#3f7a5a').r(3, 9, 3, 2, '#3f7a5a').r(3, 14, 3, 2, '#3f7a5a').r(0, 18, 12, 2, '#4a3324'); return { c: G.outline(p.c), w: 12, h: 20, solid: [0, 14, 12, 6] }; };
  P.repairbench = function () { const p = new G.Pen(34, 24); p.r(0, 6, 34, 5, '#a9783f').r(0, 6, 34, 1, '#c99a62').r(1, 11, 3, 13, '#6a4a34').r(30, 11, 3, 13, '#6a4a34').r(4, 12, 26, 2, '#8a623a').r(5, 1, 6, 5, '#3c3a48').r(6, 0, 4, 1, '#d9b23c').r(14, 3, 9, 3, '#7a2e2e').r(14, 2, 9, 1, '#f3ead2').r(26, 2, 4, 4, '#b8b2a8').r(27, 0, 2, 2, '#6f6a62'); return { c: G.outline(p.c), w: 34, h: 24, solid: [0, 8, 34, 16] }; };
  V.maps = function () {
    const st = W.maps.bw_street; if (!st || W.maps.bw_books) return;
    const m = new G.GameMap('bw_books', 14, 11, { name: 'Green Door Books', outdoor: false, ch: 'bellwether', seed: 91, up: 'N' });
    G.paintRoom(m.pen, { x: 2, y: 3, w: 10, h: 6, floor: 'wood', fo: { cols: ['#b98a55', '#b3824c', '#c0925f', '#ad7c47'], seam: '#8a643a' }, wall: 'cream', dado: '#3f7a5a', doors: [{ side: 'bottom', at: 4, w: 1 }] }, m.rand, m.grid);
    m.put(G.prop('rug', { w: 44, h: 22, a: '#3f7a5a', b: C.cream, c: C.gold2 }), 5.1, 7, { dy: -4 });
    m.put(G.prop('shelf', { w: 28, h: 38, seed: 21 }), 2.3, 3, { dy: 4 }); m.put(G.prop('shelf', { w: 28, h: 38, seed: 22 }), 4.3, 3, { id: 'bkshelf', dy: 4 }); m.put(G.prop('shelf', { w: 28, h: 38, seed: 23 }), 6.3, 3, { dy: 4 });
    m.put(G.prop('counter', { w: 40, items: 'shop' }), 9.1, 4, { id: 'till', dy: 6 });
    m.put('repairbench', 9.3, 7, { id: 'rbench', dy: 2 });
    m.put('guiderack', 3.4, 6, { id: 'rack', dy: 2 });
    m.put(G.prop('pot', { k: 1 }), 2.3, 8, { dy: -2 });
    m.lamps.push({ x: 6.5 * T, y: 5.5 * T, r: 90, col: 'rgba(255,225,170,.9)', always: true, a: .4 });
    m.spot('door', 6, 8, 'up'); m.spot('nell', 8.1, 5.2, 'down'); m.spot('nell_front', 8.3, 5.9, 'right'); m.spot('rbench', 9.2, 8.6, 'right'); m.spot('bkshelf', 5.1, 4.4, 'up');
    m.warp(6, 9, 1, 1, { map: 'bw_street', spot: 'from_books' }, { id: 'out' }); m.grid.set(6, 9, 0);
    W.add(m);
    // the street: the book table moves clear of the green door, and the door opens
    const tb = st.spots['@booktable']; if (tb) { const dx = 594 - (tb.x + tb.w); if (dx < 0 && tb.x + tb.w > 578) { if (tb.sol) st.grid.rect(tb.sol[0], tb.sol[1], tb.sol[2], tb.sol[3], 0); tb.x += dx - 14; if (tb.sol) { tb.sol[0] += dx - 14; st.grid.rect(tb.sol[0], tb.sol[1], tb.sol[2], tb.sol[3], 1); } } }
    st.spot('from_books', 36.5, 13.2, 'down');
    st.grid.rect(584, 194, 16, 14, 0);
    st.warps.push({ x: 584, y: 194, w: 16, h: 9, to: { map: 'bw_books', spot: 'door' }, id: 'books', pushY: 6,
      when: () => G.state.chapter === 'bellwether' && G.bw && G.bw.open('books'),
      blocked: () => think(G.state.chapter === 'bellwether' && G.state.bw.act === 2 ? X.shop.shutSpring : X.shop.shut) });
    const set = (id, label, fn, reach) => { const e = m.spots['@' + id]; e.label = label; e.act = fn; if (reach) e.reach = reach; };
    set('rack', 'Look · Street guides', rack, 16); set('rbench', 'Look · The repair bench', () => think(X.shop.bench), 16); set('bkshelf', 'Look · The shelves', () => think(X.shop.shelves), 16); set('till', 'Talk · the till', () => { const n = W.actor('nell'); return n && W.here(n) ? nellTalk(n) : think('A bell, a ledger, and nobody at the till.'); }, 18);
  };
  function dressShop() { if (G.state.chapter !== 'bellwether') return; if (!W.actor('nell') || W.actor('nell').map !== 'bw_books') G.cast('nell', 'nell', 'bw_books', 'nell', { unknown: 'A young woman at the till', act: nellTalk }); }
  G.bus.on('map', id => { if (id === 'bw_books') dressShop(); });
  async function rack() {
    const f = F(), H = X.shop;
    if (L.hasItem('guide')) { await think(H.rackHave, 2200); return; }
    await think(H.rack);
    const r = await choose([{ id: 'take', t: H.rackTake, act: true }, { id: 'no', t: H.rackLeave, act: true }], { q: false });
    if (r.id !== 'take') return;
    L.item('guide'); f.shopGuide = true;
    const st = W.maps.bw_street; for (const p of (st.places || [])) S().discovered[st.id + ':' + p.id] = true;
    L.mark('map'); ui.toast('map', 'Map · Linden Street', 'Every place on the street is marked now.');
    ui.caption(H.rackGot, 4200);
    V.gain('learning', 1, 'Read the street guide from end to end', 'guide');
  }
  async function nellTalk(a) {
    const f = F(), H = X.shop; a.faceTo(pl);
    const first = L.meet('nell', 'inside Green Door Books');
    await say(a, first ? H.first : H.hello);
    if (first) L.learn('nell', H.learnNell);
    const opts = [];
    if (!f.shopSpine) opts.push({ id: 'mend', t: H.qMend, skill: 'craftsmanship' });
    if (V.rank('observation') >= 1 && !f.shopMisfiled) opts.push({ id: 'shelf', t: H.qShelf, skill: 'observation' });
    if (V.rank('communication') >= 1 && !f.shopAsked) opts.push({ id: 'ask', t: H.qAsk, skill: 'communication' });
    opts.push({ id: 'look', t: H.qLook });
    const r = await choose(opts);
    if (r.id === 'look') { await say(a, f.shopSpine && f.shopMisfiled && f.shopAsked ? H.mendAgain : H.look); return; }
    if (r.id === 'mend') {
      if (V.rank('craftsmanship') < 1) { await say(a, H.mendNo); await think(H.mendHint, 2600); return; }
      await say(a, H.mendYes);
      await pl.walkSpot('rbench'); pl.dir = 'right';
      await G.pass(20, H.mendPass);
      await G.fxFly('coins', a, pl, 520);
      L.pay(2, { from: 'Green Door Books', to: 'Daniel', reason: H.payReason, kind: 'wage' });
      f.shopSpine = true;
      V.gain('craftsmanship', 1, 'Mended a loose spine at the bench', 'spine');
      L.remembers('nell', 'spine', H.remSpine);
      await say(a, H.mendDone);
    } else if (r.id === 'shelf') {
      await say(a, H.shelfYes); await say(a, H.shelfGift);
      await G.fxFly('paper', a, pl, 520); L.item('bookmark'); f.shopMisfiled = true;
      V.gain('observation', 1, 'Spotted the gardening book among the poetry', 'shopshelf');
      L.remembers('nell', 'shelf', H.remShelf);
    } else if (r.id === 'ask') {
      await say(a, H.askYes); await say(a, H.askYes2); f.shopAsked = true;
      L.learn('nell', H.learnNell2);
      V.gain('communication', 1, 'Asked Nell what people ask for, and heard about the translations', 'nell');
    }
  }
  /* an optional line, once his hands have had some practice and the bench has not been used */
  { const old = G.leadFns.bellwether; if (old) G.leadFns.bellwether = function () {
    const out = old.apply(this, arguments) || [], s = S();
    if (s.chapter === 'bellwether' && s.bw.act !== 2 && !s.flags.shopSpine && V.rank('craftsmanship') >= 1 && G.bw && G.bw.open('books') && W.maps.bw_books) { const q = W.maps.bw_books.spots.rbench; out.push({ text: X.shop.lead, at: { map: 'bw_books', x: q.x, y: q.y, h: 40 } }); }
    return out;
  }; }
})();

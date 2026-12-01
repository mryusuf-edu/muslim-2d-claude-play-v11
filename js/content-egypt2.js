'use strict';
/* Palm Lane, continued: Hassan's job, the class with Ustadh Nabil and Yunus, and the lane's small encounters. */
(function () {
  const ui = G.ui, L = G.life, pl = G.player, W = G.world, N = G.npc, T = 16;
  const say = (a, t, o) => ui.say(a, t, o), choose = (o, x) => ui.choose(o, x);
  const S = () => G.state, F = () => G.state.flags, now = () => G.state.clock.min, day = () => G.state.clock.day;
  const Wd = id => G.WORDS[id], arSay = (a, id, gloss) => say(a, '', { ar: Wd(id).ar, tr: Wd(id).tr, gloss: gloss ? Wd(id).en : null });
  const met = id => S().people[id] && S().people[id].met;
  let peek = false; // the dictionary was opened since the last Arabic answer
  G.bus.on('app', app => { if (app === 'arabic' && G.state && G.state.chapter === 'egypt') peek = true; });
  const mode = help => { const m = (help || peek) ? 'hinted' : 'independent'; peek = false; return m; };
  const worldUses = () => { let n = 0; const A = S().arabic.words; for (const k in A) n += A[k].log.filter(x => x.ctx === 'world' && x.mode !== 'encounter').length; return n; };
  G.worldUses = worldUses;
  function dictPanel(ids) { return ui.ask(`<div class="step">Daniel’s dictionary</div>` + ids.filter(id => L.knows(id)).map(id => `<div class="word"><div><div class="m">${Wd(id).en}</div><div class="tr">${Wd(id).tr}</div></div>${G.ar(Wd(id).ar)}</div>`).join('') + (ids.some(id => !L.knows(id)) ? `<div class="fine">Some words here are not in his dictionary yet.</div>` : ''), [{ t: 'Close the dictionary' }]).then(() => ui.closePanel()); }
  function objPick(title, items, hintLabel) { // choose an object by its picture; resolves {id, hinted}
    return new Promise(res => {
      let hinted = false;
      const p = ui.panel(`<div class="step">${title}</div><div class="objs"></div><div class="btns"><button class="b alt" id="opHint">${hintLabel}<small>counts as helped</small></button></div>`);
      const box = p.querySelector('.objs');
      items.forEach((it, i) => { const b = G.el('button', { class: 'obj', title: '' }); const c = G.scaleUp(G.prop(it.spr, it.opts).c, 4); c.style.width = c.width + 'px'; c.style.height = c.height + 'px'; b.append(c); b.onclick = () => { off(); ui.closePanel(); res({ id: it.id, hinted }); }; box.append(b); });
      const off = G.input.on(k => { if (/^c\d$/.test(k)) { const i = +k[1] - 1; if (items[i]) { off(); ui.closePanel(); G.input.clear(); res({ id: items[i].id, hinted }); } } });
      p.querySelector('#opHint').onclick = () => { hinted = true; res({ id: null, hinted: true, ask: true }); off(); ui.closePanel(); };
    });
  }

  /* ================= HASSAN: meeting, the stall, the job ================= */
  G.talk.hassanMeet = async function (h, prayer) {
    h.faceTo(pl); pl.faceTo(h);
    await say(h, prayer ? 'You stood beside me. New in the lane?' : 'You are the student in Sayyid’s east room?');
    await choose([{ id: 'a', t: 'Yes. I’m Daniel. I came to study Arabic.' }, { id: 'b', t: 'Arrived on Sunday. I’m Daniel.' }]);
    L.meet('hassan', prayer ? 'in the row at ' + prayer : 'at his stall in Palm Lane');
    await say(h, 'Hassan. I bind the school’s notebooks. Blue door, past the alley.');
    L.learn('hassan', 'He stitches the language school’s exercise books by hand, behind the blue door past the alley.');
    await jobOffer(h);
  };
  async function jobOffer(h) {
    const s = S(), j = s.job; j.offered = true; j.wage = 12; j.help = j.help || {}; j.placed = j.placed || {};
    const today = now() < 780;
    await say(h, `A delivery comes ${today ? 'today' : 'tomorrow'} after Dhuhr. Three crates to shelve.`);
    await say(h, 'Twelve Credits when the shelves are right. Will you come?');
    let asked = false;
    for (; ;) {
      const opts = [{ id: 'yes', t: 'I’ll come after Dhuhr.' }];
      if (!asked) opts.push({ id: 'ask', t: 'What exactly would I be doing?' });
      if (L.has('communication') && !j.tip) opts.push({ id: 'follow', t: 'How will I know which shelf is which?', skill: 'communication' });
      opts.push({ id: 'no', t: 'Not this time. Thank you.' });
      const r = await choose(opts);
      if (r.id === 'ask') { asked = true; await say(h, 'Carry three crates in. Books, pens, notebooks. Each has its shelf.'); continue; }
      if (r.id === 'follow') { j.tip = true; await say(h, 'Each shelf has its word above it. Read the sign over my door first.'); L.usedSkill('communication', 'Hassan’s offer', 'Asked how the shelves are labelled; Hassan pointed him to the sign over the door'); continue; }
      if (r.id === 'yes') {
        j.accepted = true; j.due = today ? day() : day() + 1;
        L.promise('job', { to: 'hassan', what: 'come and shelve the delivery after Dhuhr on Day ' + j.due, day: j.due });
        G.emote(h, 'warm', 1100); await say(h, 'Good. After Dhuhr. The blue door.');
        ui.toast('wallet', 'Work agreed', 'Shelving for Hassan · 12 Credits · after Dhuhr, Day ' + j.due);
        L.event('work', 'Hassan offered work: shelve three crates for 12 Credits. Daniel accepted.', { person: 'hassan' }); L.mark('wallet');
      } else { await say(h, 'The offer stays open. Ask me at the stall.'); L.event('work', 'Hassan offered work: shelve three crates for 12 Credits. Daniel did not take it yet.', { person: 'hassan' }); }
      break;
    }
  }
  const jobTasksDone = j => j.placed && j.placed.kitab && j.placed.qalam && j.placed.daftar;
  G.talk.hassan = async function (h) {
    h = N.take('hassan'); h.faceTo(pl); const s = S(), j = s.job;
    try {
      if (!met('hassan')) { await G.talk.hassanMeet(h, null); return; }
      const pr = s.promises.job;
      if (pr && pr.status === 'broken' && !pr.reacted) { // reaction first, then the record
        pr.reacted = true; h.dir = 'left'; G.emote(h, '…', 1500); await G.wait(1200);
        await say(h, 'The delivery came. I shelved it myself.');
        const r = await choose([{ id: 'sorry', t: 'I said I would come and I didn’t. I’m sorry.' }, { id: 'excuse', t: 'The day got away from me.' }]);
        L.trait('truthfulness', -4, 'Told Hassan he would come after Dhuhr and did not', 'Hassan’s delivery'); L.trust('hassan', -8, 'Daniel did not come when he said he would');
        L.remembers('hassan', 'noshow', 'Daniel agreed to shelve the delivery and did not come.');
        if (r.id === 'sorry') { h.faceTo(pl); await say(h, 'Hm. Said plainly. Another comes after Dhuhr, if you mean it.'); L.trust('hassan', 3, 'Daniel owned it plainly'); pr.status = 'repaired'; }
        else { await say(h, 'Days do that.'); }
        j.accepted = false; j.started = false; j.reoffer = true; return;
      }
      if (h.map === 'egypt_shop') { await shopTalk(h); return; }
      // at the stall
      if (!j.offered) { await jobOffer(h); return; }
      if (!j.accepted && !j.paid && F()['jobAsk'] !== day()) { // he raises the work once a day, then lets Daniel shop
        F()['jobAsk'] = day(); await say(h, 'The shelving is still yours if you want it.');
        const r = await choose([{ id: 'yes', t: 'Tell me about it again.' }, { id: 'no', t: 'Not now. I came for the stall.' }]);
        if (r.id === 'yes') { await jobOffer(h); return; }
      }
      if (j.paid && !F()['hassanAfter' + day()] && day() > j.paidDay) { F()['hassanAfter' + day()] = true; const clean = !Object.values(j.placed).includes('hinted'); await say(h, clean ? 'The shelves are still straight. Even the pens.' : 'I found every crate where it belongs. You asked when you needed to.'); if (L.recalls('hassan', 'cameback')) await say(h, 'And you came back after the prayer to finish. I noticed that.'); return; }
      await stallBuy(h);
    } finally { if (W.actor('hassan')) N.release('hassan'); }
  };
  async function stallBuy(h) {
    const s = S();
    if (L.hasItem('notebook')) { await say(h, now() < 750 ? 'After Dhuhr I am inside at the bench.' : 'Paper, pens, notebooks. Look as long as you like.'); return; }
    await say(h, 'For class? You will want one of these.');
    h.carry = 'notebook'; await arSay(h, 'daftar', true); L.word('daftar', 'encounter', 'Hassan held up a notebook at his stall');
    let help = false;
    for (; ;) {
      const opts = [];
      if (L.knows('bikam')) opts.push({ id: 'ar', ar: Wd('bikam').ar, tr: Wd('bikam').tr });
      opts.push({ id: 'en', t: 'How much is this?' });
      if (L.knows('bikam')) opts.push({ id: 'dict', t: 'Check the dictionary first', act: true });
      if (L.has('learning') && !F().sayBack) opts.push({ id: 'back', t: 'Could you say the word once more, slowly?', skill: 'learning' });
      opts.push({ id: 'no', t: 'Not today.' });
      const r = await choose(opts);
      if (r.id === 'dict') { await dictPanel(['bikam', 'daftar']); help = true; continue; }
      if (r.id === 'back') { F().sayBack = true; await say(h, 'Daf… tar.', { ar: Wd('daftar').ar }); await arSay(pl, 'daftar'); h.carry = 'pen'; await arSay(h, 'qalam', true); if (!L.knows('qalam')) L.word('qalam', 'encounter', 'Hassan held up a pen after Daniel asked to hear it again'); else L.word('qalam', 'encounter', 'Hassan’s stall'); h.carry = 'notebook'; L.usedSkill('learning', 'Hassan’s stall', 'Asked to hear the word again, repeated it, and was given a second word'); continue; }
      if (r.id === 'no') { h.carry = null; await say(h, 'It will be here.'); return; }
      if (r.id === 'ar') { const m = mode(help); L.word('bikam', m, 'Asking Hassan the price at his stall', 'world'); G.emote(h, 'warm', 1100); h.hop = 1; await say(h, 'Three. You asked like a neighbour.'); L.remembers('hassan', 'bikam', 'Daniel asked the price in Arabic at the stall.'); }
      else await say(h, 'Three Credits.');
      break;
    }
    if (s.money.credits < 3) { h.carry = null; await say(h, 'Bring it when you have it. I will keep one aside.'); return; }
    h.carry = null; await G.fxFly('coin', pl, h, 420); await G.fxFly('notebook', h, pl, 480); G.fxText('−3 Credits', pl, '#ffb0a0');
    L.pay(-3, { from: 'Daniel', to: 'Hassan', reason: 'A notebook for class', kind: 'purchase' }); L.item('notebook');
    await arSay(pl, 'shukran'); if (!L.knows('shukran')) L.word('shukran', 'encounter', 'Thanking Hassan at the stall');
  }
  /* inside the shop */
  function applyJob() { // shelves and crates follow the saved job
    const m = W.maps.egypt_shop, j = S().job || {};
    for (const k of ['kitab', 'qalam', 'daftar']) {
      const sh = m.spots['@shelf_' + k], cr = m.spots['@crate_' + k], placed = j.placed && j.placed[k];
      m.setSprite(sh, G.prop('shelf', { w: 42, h: 40, kind: (placed || j.paid) ? k : 'empty', seed: k.length }));
      cr.hidden = !(j.started && !placed && G.carryKind !== k);
    }
    m.setSprite(m.spots['@hooks'], G.prop('hooks', { has: j.key && !j.locked ? ['qalam', 'maqass'] : ['miftah', 'qalam', 'maqass'] }));
  }
  G.applyJob = applyJob;
  async function shopTalk(h) {
    const s = S(), j = s.job;
    if (j.paid) { await say(h, 'Twelve Credits well spent. The bench is free if you want to watch.'); return; }
    if (!j.accepted) { await jobOffer(h); if (!j.accepted) return; }
    if (!j.started) {
      if (now() < 735) { await say(h, 'After Dhuhr. The cart has not come yet.'); return; }
      j.started = true; j.startDay = day(); G.hassanInside = true;
      if (s.promises.job && s.promises.job.status === 'open') { L.promiseSet('job', 'kept'); L.trait('truthfulness', 3, 'Came to Hassan’s shop when he said he would', 'Hassan’s delivery'); L.trust('hassan', 6, 'Daniel came when he said he would'); L.remembers('hassan', 'ontime', 'Daniel came after Dhuhr, as agreed.'); }
      await say(h, 'There they are, by the door. Each crate to the shelf with its name.');
      applyJob(); L.event('work', 'Started the shelving job at Hassan’s shop.', { person: 'hassan' }); return;
    }
    if (!jobTasksDone(j)) { const r = await choose([{ id: 'ok', t: 'I’m on it.' }, { id: 'help', t: 'Which shelf is which?' }]); if (r.id === 'help') { for (const k of ['kitab', 'qalam', 'daftar']) { j.help[k] = true; } await say(h, 'Right to left: kitāb, qalam, daftar. Books, pens, notebooks.'); for (const k of ['kitab', 'qalam', 'daftar']) if (!L.knows(k)) L.word(k, 'encounter', 'Hassan named the shelves'); } else await say(h, 'Take your time. Wrong is slower than slow.'); return; }
    if (!j.key) { if (!j.keyAsked) { j.keyAsked = true; await say(h, 'Good. Now, for the storeroom:'); await arSay(h, 'miftah'); h.dir = 'right'; await say(h, 'On the board.'); } else { await arSay(h, 'miftah'); await say(h, 'From the board, there.'); } return; }
    if (!j.locked) { await say(h, 'Lock the storeroom, at the end of the wall.'); return; }
    if (!j.cust) { await say(h, 'Mind the counter a moment. Someone is at the door.'); await customer(); return; }
    await handover(h);
  }
  async function pickCrate(kind) {
    if (pl.carry) { await say(pl, 'One crate at a time.', { thought: true, auto: 1200 }); return; }
    pl.carry = G.prop('crate', { kind, loose: true }); G.carryKind = kind; applyJob();
  }
  async function shelfAct(shelfKind) {
    const s = S(), j = s.job, h = W.actor('hassan');
    if (!G.carryKind) { await say(pl, '', { ar: Wd(shelfKind).ar, thought: true, auto: 1600 }); return; }
    const k = G.carryKind;
    if (k === shelfKind) {
      pl.carry = null; G.carryKind = null; const m = mode(j.help[k]); j.placed[k] = m; applyJob(); pl.hop = .6;
      L.word(k, m, 'Shelving at Hassan’s: matched the crate to the shelf label', 'world');
      if (jobTasksDone(j)) { if (h && h.map === 'egypt_shop') { N.take('hassan'); h.faceTo(pl); G.emote(h, 'warm', 1000); await say(h, 'Three for three. Come here a moment.'); N.release('hassan'); } }
    } else {
      j.help[k] = true; j.help[shelfKind] = true;
      if (h && h.map === 'egypt_shop') { N.take('hassan'); h.faceTo(pl); G.emote(h, '…', 900); await arSay(h, shelfKind); await say(h, 'That shelf says ' + Wd(shelfKind).tr + '. ' + Wd(shelfKind).en.replace(/^a /, '') + 's.'); N.release('hassan'); }
      else await say(pl, 'The label doesn’t match what’s in the crate.', { thought: true });
      L.word(shelfKind, 'encounter', 'Hassan read the shelf label aloud');
    }
  }
  async function hooksAct() {
    const s = S(), j = s.job, h = W.actor('hassan');
    if (!j.keyAsked || j.key) { await say(pl, 'Hassan’s board: what hangs here stays here.', { thought: true, auto: 1500 }); return; }
    let help = !!j.help.miftah;
    for (; ;) {
      const r = await objPick('Hassan asked for one of these', [{ id: 'miftah', spr: 'key' }, { id: 'qalam', spr: 'pen' }, { id: 'maqass', spr: 'scissors' }], 'Ask Hassan which one he means');
      if (r.ask) { help = true; if (h) { await say(h, 'Miftāḥ. For the lock.'); } continue; }
      if (r.id === 'miftah') { const m = mode(help || r.hinted); j.key = m; L.word('miftah', m, 'Fetching what Hassan asked for from his board', 'world'); pl.carry = 'key'; applyJob(); break; }
      help = true; if (h && h.map === 'egypt_shop') { await say(h, r.id === 'qalam' ? 'That is a pen. Qalam.' : 'Those cut. I need the one that locks.'); if (r.id === 'qalam') L.word('qalam', 'encounter', 'Hassan named the pen on his board'); }
    }
  }
  async function storeAct() {
    const j = S().job;
    if (!j.key || j.locked) { await say(pl, 'The storeroom. Paper to the ceiling.', { thought: true, auto: 1400 }); return; }
    pl.carry = null; j.locked = true; pl.hop = .5; await say(pl, 'Locked.', { thought: true, auto: 900 }); applyJob();
  }
  async function customer() {
    const s = S(), j = s.job, id = now() >= 840 ? 'omar' : 'tariq';
    G.omarInShop = id === 'omar'; N.stop(id);
    const c = W.actor(id); c.map = 'egypt_shop'; c.sit = null; c.hidden = false; c.place(W.map.spots.door); await c.walkSpot('cust'); c.dir = 'left';
    await pl.walkSpot('counter_front'); pl.faceTo(c);
    c.hop = .6; await arSay(c, 'mahadha'); if (!L.knows('mahadha')) L.word('mahadha', 'encounter', 'A customer pointed at the counter and asked'); else L.word('mahadha', 'encounter', 'A customer at Hassan’s counter');
    let help = false, cm;
    for (; ;) {
      const opts = [{ id: 'daftar', ar: 'هَذَا دَفْتَرٌ', tr: 'hādhā daftar' }, { id: 'kitab', ar: 'هَذَا كِتَابٌ', tr: 'hādhā kitāb' }, { id: 'qalam', ar: 'هَذَا قَلَمٌ', tr: 'hādhā qalam' }, { id: 'dict', t: 'Glance at the dictionary', act: true }];
      const r = await choose(opts);
      if (r.id === 'dict') { await dictPanel(['mahadha', 'hadha', 'daftar', 'kitab', 'qalam']); help = true; continue; }
      if (r.id === 'daftar') { cm = mode(help); break; }
      help = true; c.hop = .5; await say(c, '', { ar: 'هَذَا دَفْتَرٌ', tr: 'hādhā daftar' }); L.word('daftar', 'encounter', 'The customer corrected him at the counter');
    }
    j.cust = cm; L.word('daftar', cm, 'Answering a customer at Hassan’s counter', 'world');
    if (!L.knows('hadha')) L.word('hadha', 'encounter', 'Used in his answer at the counter');
    c.hop = 1; G.emote(c, 'warm', 900);
    if (id === 'omar' && L.meet('omar', 'across Hassan’s counter')) { await say(c, 'Daftar! I’m Omar. I live over the square.'); L.learn('omar', 'He lives over the square and tests every newcomer’s Arabic.'); }
    const h = W.actor('hassan');
    await G.fxFly('coin', c, h, 520); G.fxText('+3 to Hassan’s till', h, '#d8d0c0');
    await G.fxFly('notebook', h, c, 420);
    await c.walkSpot('door'); c.map = 'limbo'; G.omarInShop = false; N.start(id);
    L.event('work', 'Served a customer at Hassan’s counter. The 3 Credits went into Hassan’s till.', { person: 'hassan' });
    await say(pl, 'His till, his sale. Mine is the wage.', { thought: true, auto: 1900 });
  }
  async function handover(h) {
    const s = S(), j = s.job;
    // Hassan is mid-stitch: a small test of patience before the pay
    h.dir = 'down'; h.hop = .5;
    ui.caption('Hassan is drawing a thread through the last fold of a notebook.', 3800);
    const r = await choose([{ id: 'wait', t: 'Wait for him to tie off the thread', act: true }, { id: 'say', t: 'Hassan, the shelves are done.' }, { id: 'pay', t: 'I’m finished. Can I get paid?' }]);
    if (r.id === 'wait') { await G.wait(2200); h.hop = .6; await G.wait(500); h.faceTo(pl); G.emote(h, 'warm', 1000); await say(h, 'You let me finish the stitch. Now, your work.'); L.trait('patience', 4, 'Waited for Hassan to tie off his thread before speaking', 'Handing over at Hassan’s'); L.remembers('hassan', 'stitch', 'Daniel waited for him to finish a stitch before asking for anything.'); }
    else if (r.id === 'say') { await G.wait(900); h.faceTo(pl); await say(h, 'One moment… there. Let me see them.'); }
    else { G.emote(h, '!', 800); h.hop = .4; await G.wait(700); h.faceTo(pl); G.emote(h, '…', 1200); await say(h, 'The thread slipped. One moment.'); await G.wait(1100); L.trait('patience', -3, 'Pressed Hassan for his pay mid-stitch', 'Handing over at Hassan’s'); L.remembers('hassan', 'stitch', 'Daniel asked for his pay while the needle was still in the paper.'); }
    for (const sp of ['inspect1', 'inspect2', 'inspect3']) { await h.walkSpot(sp); h.dir = 'up'; await G.wait(650); h.hop = .4; }
    await h.walkTo(pl.x + 18, pl.y, {}); h.faceTo(pl); pl.faceTo(h);
    const clean = !Object.values(j.placed).includes('hinted') && j.key !== 'hinted' && j.cust !== 'hinted';
    await say(h, clean ? 'Every one where it belongs, and you never asked me.' : 'Every one where it belongs. You asked when you needed to. Good.');
    await say(h, 'Twelve, as we said.');
    for (let i = 0; i < 3; i++) { G.fxFly('coin', h, pl, 460 + i * 60, 12); await G.wait(140); }
    await G.wait(520); G.fxText('+12 Credits', pl);
    const tx = L.pay(12, { from: 'Hassan', to: 'Daniel', reason: 'Wage · shelved the delivery at Hassan’s shop', kind: 'wage' });
    j.done = true; j.paid = true; j.paidAt = L.stamp(); j.paidDay = day(); j.receipt = tx.id; G.hassanInside = false;
    L.remembers('hassan', 'worked', 'Daniel shelved the delivery' + (clean ? ' without asking once.' : ', asking when he needed to.'));
    if (j.steppedOut) L.remembers('hassan', 'cameback', 'Daniel left for the prayer and came back to finish.');
    L.skillPoint('Shelved Hassan’s delivery'); G.v11.gain('learning', 1, 'Shelved Hassan’s delivery by its labels', 'labels');
    await say(pl, '', { ar: Wd('shukran').ar, tr: 'shukran' }); if (!L.knows('shukran')) L.word('shukran', 'encounter', 'Thanking Hassan for his wage');
    ui.keys('<kbd>J</kbd> Phone → Wallet shows the wage and the receipt', 9000);
  }

  /* ================= THE CLASS: Ustadh Nabil and Yunus ================= */
  const inSession = () => now() >= 465 && now() < 725 && (day() - 1) % 7 < 5; // Sunday to Thursday
  async function classLesson() {
    const s = S(), n = N.take('nabil'), y = N.take('yunus'), f = F();
    try {
      n.sit = null; y.sit = null; await Promise.all([n.walkSpot('teacher'), y.walkSpot('seat_yunus')]); n.dir = 'down'; y.sit = 'up';
      const firstEver = !f.class1;
      if (!met('yunus')) {
        y.sit = 'up'; G.emote(y, '!', 800); await G.wait(500);
        ui.caption('Yunus slides his bag off the bench to make room.', 3000);
        await pl.walkSpot('seat_daniel'); pl.sit = 'up';
        await say(y, 'Here, sit. I’m Yunus.');
        const r = await choose([{ id: 'a', t: 'Assalamu alaikum. Daniel. Thanks for the seat.' }, { id: 'b', t: 'Daniel. Thanks for the seat.' }]);
        if (r.id === 'a') await say(y, 'Wa alaikum assalam, Daniel.');
        L.meet('yunus', 'on the bench in Ustadh Nabil’s class');
      } else { await pl.walkSpot('seat_daniel'); pl.sit = 'up'; }
      if (!met('nabil')) { await say(n, 'Welcome, Daniel. I am Nabil. We begin with what is in our hands.'); L.meet('nabil', 'at the board in the language school'); L.learn('nabil', 'He has taught in this lane’s school for nineteen years and still writes every board by hand.'); }
      if (f.knowsNabil && !f.bilalNote) { // a name carried from Hall B in Bellwether
        f.bilalNote = true;
        const rb = await choose([{ id: 'bilal', t: 'Ustadh Bilal sent me. He says he still owes you a notebook.' }, { id: 'quiet', t: 'Thank you, ustadh.' }]);
        if (rb.id === 'bilal') { G.emote(n, 'warm', 1300); await say(n, 'Bilal! Then you are already paid for. Sit, sit.'); L.remembers('nabil', 'bilal', 'Daniel arrived with Ustadh Bilal’s name, all the way from Bellwether.'); L.learn('nabil', 'Ustadh Bilal was once his student.'); }
      }
      if (firstEver) {
        n.carry = 'book'; await say(n, '', { ar: 'هَذَا كِتَابٌ', tr: 'hādhā kitāb', gloss: 'This is a book.' }); L.word('hadha', 'encounter', 'Ustadh Nabil’s first sentence in class', 'lesson'); L.word('kitab', 'encounter', 'The book in Ustadh Nabil’s hand', 'lesson');
        n.carry = 'pen'; await say(n, '', { ar: 'هَذَا قَلَمٌ', tr: 'hādhā qalam', gloss: 'This is a pen.' }); L.word('qalam', 'encounter', 'The pen in Ustadh Nabil’s hand', 'lesson');
        n.carry = null; n.dir = 'up'; await G.wait(600); f.classBoard = true; n.dir = 'down';
        await say(n, 'And the question.', { ar: Wd('mahadha').ar, tr: Wd('mahadha').tr, gloss: Wd('mahadha').en }); L.word('mahadha', 'encounter', 'Written on the board in class', 'lesson');
      } else await say(n, 'Again, from yesterday.');
      // answer the teacher
      const rounds = firstEver ? [['pen', 'qalam']] : [['key', 'miftah'], ['notebook', 'daftar']].filter(r => L.knows(r[1])).slice(0, 2);
      if (!rounds.length) rounds.push(['book', 'kitab']);
      for (const [spr, id] of rounds) {
        n.carry = spr; let help = false, m;
        for (; ;) {
          await arSay(n, 'mahadha');
          const pool = ['qalam', 'kitab', 'miftah', 'daftar'].filter(k => k === id || L.knows(k)).slice(0, 3); if (!pool.includes(id)) pool[0] = id;
          const opts = pool.sort().map(k => ({ id: k, ar: 'هَذَا ' + Wd(k).ar, tr: 'hādhā ' + Wd(k).tr }));
          opts.push({ id: 'notes', t: 'Look at my notes', act: true });
          const r = await choose(opts);
          if (r.id === 'notes') { await dictPanel(pool.concat(['hadha', 'mahadha'])); help = true; continue; }
          if (r.id === id) { m = mode(help); break; }
          help = true; G.emote(n, '…', 800); await say(n, 'Listen once more.', { ar: 'هَذَا ' + Wd(id).ar, tr: 'hādhā ' + Wd(id).tr });
        }
        n.carry = null; G.emote(n, 'warm', 800); L.word(id, m, 'Answering Ustadh Nabil in class', 'lesson');
      }
      if (firstEver) {
        // Yunus asks for the pen (AR-03: hand over an object on request)
        y.dir = 'right'; y.sit = null; y.pose = null; y.sit = 'up'; G.emote(y, '?', 900);
        await say(y, '', { ar: 'قَلَمٌ؟', tr: 'qalam?' });
        let help = false, m;
        for (; ;) {
          const r = await objPick('Yunus is holding out his hand', [{ id: 'kitab', spr: 'book' }, { id: 'qalam', spr: 'pen' }, { id: 'miftah', spr: 'key' }], 'Look at my notes');
          if (r.ask) { await dictPanel(['qalam', 'kitab', 'miftah']); help = true; continue; }
          if (r.id === 'qalam') { m = mode(help); break; }
          help = true; await say(y, 'Not that. Qalam.', {});
        }
        await G.fxFly('pen', pl, y, 420, 4); L.word('qalam', m, 'Passing Yunus the pen he asked for', 'lesson');
        await say(y, '', { ar: Wd('shukran').ar, tr: 'shukran', gloss: Wd('shukran').en }); L.word('shukran', 'encounter', 'Yunus, when Daniel passed him the pen', 'lesson');
        await say(n, 'For the street, one more.', { ar: Wd('bikam').ar, tr: Wd('bikam').tr, gloss: Wd('bikam').en }); L.word('bikam', 'encounter', 'Ustadh Nabil gave it for the market', 'lesson');
        await say(n, 'Buy a notebook from Hassan with it. Blue door.');
        await say(n, 'Then use your Arabic three times in the lane, and come tell me where.');
        f.class1 = true; f.homework = true;
        L.event('learning', 'First class with Ustadh Nabil. Homework: use Arabic three times in the lane, then report back.', { person: 'nabil' });
        L.skillPoint('Finished Ustadh Nabil’s first exercise'); G.v11.gain('learning', 1, 'Finished Ustadh Nabil’s first exercise', 'nabil');
        ui.keys('<kbd>J</kbd> Phone → Skills to spend the point · Arabic for the new words', 10000);
      }
      f['classDay' + day()] = true;
      pl.sit = null; pl.place(W.map.spots.by_seat);
      // the promise
      if (firstEver) await yunusInvite(y);
    } finally { N.release('nabil'); N.release('yunus'); pl.sit = null; }
  }
  async function yunusInvite(y) {
    y.sit = null; y.faceTo(pl); pl.faceTo(y);
    await say(y, 'After Asr, at the palm in the square? We test each other.');
    const r = await choose([{ id: 'yes', t: 'I’ll be there after Asr.' }, { id: 'tom', t: 'I can’t today. Another day?' }]);
    if (r.id === 'yes') { L.promise('palm', { to: 'yunus', what: 'meet at the palm after Asr on Day ' + day(), day: day() }); G.emote(y, 'warm', 1000); await say(y, 'Bring the notebook. I write home every Friday; I’ll tell them I have a study partner.'); L.learn('yunus', 'He is from Jakarta, the first in his family to study abroad, and writes home every Friday.'); }
    else { await say(y, 'Another day. I am at the palm most afternoons.'); L.learn('yunus', 'He is from Jakarta and studies at the palm in the square most afternoons.'); }
  }
  const classOpen = () => W.map.id === 'egypt_class' && inSession() && !F()['classDay' + day()];
  G.talk.yunus = async function (y) {
    if (classOpen()) return classLesson();   // he is on the bench Daniel is meant to share: speaking to him is sitting down
    y = N.take('yunus'); const s = S(), pr = s.promises.palm; const wasSit = y.sit;
    try {
      if (!met('yunus')) { y.faceTo(pl); await say(y, inSession() ? 'There is room on my bench. Sit.' : 'You are the new one? Class is at eight.'); if (!inSession()) { L.meet('yunus', 'in the school courtyard'); await say(y, 'Yunus. Sit by me tomorrow.'); } return; }
      if (pr && pr.status === 'broken' && !pr.reacted) { // his reaction first
        pr.reacted = true; y.dir = 'up'; G.emote(y, '…', 1600); await G.wait(1300);
        if (W.map.id === 'egypt_class') ui.caption('Yunus leaves his bag on the empty half of the bench.', 3200);
        await say(y, 'I waited at the palm until the adhan.');
        const r = await choose([{ id: 'sorry', t: 'I gave you my word and didn’t come. I’m sorry.' }, { id: 'busy', t: 'Something came up.' }, { id: 'none', t: 'Say nothing', act: true }]);
        L.trait('truthfulness', -5, 'Promised Yunus the palm after Asr and did not come', 'The palm with Yunus'); L.trust('yunus', -15, 'He waited at the palm until Maghrib');
        L.remembers('yunus', 'palm', 'Daniel said he would come to the palm and did not.');
        if (r.id === 'sorry') { y.faceTo(pl); await say(y, 'All right. Today, then? I will not wait as long.'); L.trust('yunus', 6, 'Daniel owned it without excuses'); pr.status = 'repaired'; L.remembers('yunus', 'palm', 'Daniel missed the palm, then apologised plainly.'); const r2 = await choose([{ id: 'yes', t: 'Today after Asr. I’ll be there.' }, { id: 'no', t: 'I can’t promise today.' }]); if (r2.id === 'yes') { L.promise('palm', { to: 'yunus', what: 'meet at the palm after Asr on Day ' + day(), day: day() }); } }
        else if (r.id === 'busy') { await say(y, 'It does.'); }
        else { await G.wait(600); }
        return;
      }
      if (pr && pr.status === 'open' && pr.day === day() && W.map.id === 'egypt_street' && now() >= 930) { await palmStudy(y); return; }
      y.faceTo(pl);
      if (pr && pr.status === 'kept' && !F()['yunusAfter' + day()] && day() > pr.keptDay) { F()['yunusAfter' + day()] = true; G.emote(y, 'warm', 900); await say(y, 'I wrote home about the palm. My mother asks what “miftāḥ” is doing in a letter.'); return; }
      if (pr && pr.status === 'open' && pr.day === day()) { await say(y, 'After Asr. The palm.'); return; }
      if (!pr || pr.status === 'kept' || pr.status === 'repaired') { if (F().class1 && (!pr || pr.day !== day()) && now() < 1080) { await yunusInvite(y); return; } }
      await say(y, 'Kitāb, qalam… I say them walking, so they stay.');
    } finally { y.sit = wasSit && !y.moving ? wasSit : null; N.release('yunus'); }
  };
  async function palmStudy(y) {
    const s = S(), pr = s.promises.palm;
    y.sit = null; y.faceTo(pl); G.emote(y, 'warm', 1100); y.hop = 1;
    await say(y, 'You came. Sit. I ask first.');
    L.promiseSet('palm', 'kept'); pr.keptDay = day();
    L.trait('truthfulness', 5, 'Came to the palm after Asr, as he promised Yunus', 'The palm with Yunus'); L.trust('yunus', 12, 'Daniel came when he said he would'); L.remembers('yunus', 'palm', 'Daniel came to the palm after Asr, as he said.');
    for (const [spr, id] of [['key', 'miftah'], ['book', 'kitab']]) {
      y.carry = spr; let help = false, m;
      for (; ;) {
        await arSay(y, 'mahadha');
        const pool = [id, id === 'miftah' ? 'qalam' : 'daftar', id === 'miftah' ? 'kitab' : 'qalam'].sort();
        const opts = pool.map(k => ({ id: k, ar: 'هَذَا ' + Wd(k).ar, tr: 'hādhā ' + Wd(k).tr })); opts.push({ id: 'dict', t: 'Check the dictionary', act: true });
        const r = await choose(opts);
        if (r.id === 'dict') { await dictPanel(pool); help = true; continue; }
        if (r.id === id) { m = mode(help); break; }
        help = true; await say(y, 'Close.', { ar: 'هَذَا ' + Wd(id).ar, tr: 'hādhā ' + Wd(id).tr });
      }
      y.carry = null; L.word(id, m, 'Quizzed by Yunus under the palm', 'world');
    }
    await say(y, 'Now you ask me. Tomorrow.');
    L.learn('yunus', 'He repeats his words aloud while walking, so they stay.');
  }
  G.talk.mate = async function (a) { const id = a.id; if (L.meet(id, 'in Ustadh Nabil’s class')) { await say(a, id === 'tariq' ? 'Tariq. Third month here. It gets easier.' : 'Ilyas. I only know the words on the board so far.'); L.learn(id, id === 'tariq' ? 'He is in his third month and says it gets easier.' : 'He says he only knows the words on the board so far.'); } else await say(a, id === 'tariq' ? 'Write each word five times. It works.' : 'Mā hādhā? I ask it of everything now.'); };
  G.talk.nabil = async function (n) {
    if (classOpen() && met('nabil')) { await say(n, 'Sit by Yunus, Daniel. We begin.'); return classLesson(); }
    n = N.take('nabil'); const s = S(), f = F(); const was = n.sit; n.sit = null; n.faceTo(pl);
    try {
      if (!met('nabil')) { L.meet('nabil', W.map.id === 'egypt_class' ? 'at the board in the language school' : 'in the school courtyard'); await say(n, 'You are Daniel. I am Nabil. Class is at eight; sit by Yunus.'); L.learn('nabil', 'He has taught in this lane’s school for nineteen years and still writes every board by hand.'); return; }
      if (f.homework && !f.milestone) {
        const n3 = worldUses();
        if (n3 >= 3) {
          await say(n, 'You have something to tell me.');
          const logs = []; const A = s.arabic.words; for (const k in A) for (const x of A[k].log) if (x.ctx === 'world' && x.mode !== 'encounter') logs.push({ k, x });
          const ind = logs.filter(l => l.x.mode === 'independent').length;
          await choose([{ id: 'a', t: 'I used my Arabic ' + logs.length + ' times in the lane. ' + ind + ' without help.' }]);
          await ui.ask(`<div class="step">What Daniel reports to Ustadh Nabil</div>` + logs.slice(-6).map(l => `<div class="rec">${G.ar(Wd(l.k).ar, 'sm')} · ${G.esc(l.x.where)} ${l.x.mode === 'independent' ? '<span class="pill ind">on his own</span>' : '<span class="pill hint">with a hint</span>'}</div>`).join(''), [{ t: 'Hand him the study record' }]); ui.closePanel();
          G.emote(n, 'warm', 1200); n.hop = 1;
          await say(n, ind >= 3 ? 'On your own, in the street. That is the whole purpose.' : ind ? 'Some with your notes, some without. Next week, fewer notes.' : 'With your notes. Good. Next week, try one without.');
          await G.fxFly('paper', n, pl, 520); L.item('firstpage');
          f.milestone = true; L.event('milestone', 'Ustadh Nabil signed the first page of Daniel’s study record.', { person: 'nabil' }); L.mark('life');
          L.remembers('nabil', 'firstpage', 'Daniel used his Arabic in the lane ' + logs.length + ' times before reporting back.');
          ui.toast('life', 'Study milestone', 'First page signed · the life ahead is open in Life');
          await say(n, 'First page, signed. Keep it. There are many pages.');
        } else await say(n, n3 ? 'Only ' + n3 + ' so far. The lane is the classroom now.' : 'Three times, in the lane. Hassan’s stall is a good start.');
        return;
      }
      await say(n, f.milestone ? 'Many pages, Daniel. One at a time.' : 'Class is at eight. Bring what is in your hands.');
    } finally { n.sit = was && !n.moving ? was : null; N.release('nabil'); }
  };

  /* ================= THE LANE'S SMALL ENCOUNTERS ================= */
  // Ziad's bread round: the same pass, with and without Observation
  G.COMPARE = {
    observation: { title: 'Ziad’s bread round, as he rides past Daniel', without: [['Ziad', '(rides past with the bread tray)'], ['Daniel', '(steps aside)'], ['The lane', 'A loaf slides off behind him. The cat has it before anyone looks.']], with: [['Daniel', '(sees the strap on the tray working loose)'], ['Daniel', '“Your strap! The tray is slipping!”'], ['Ziad', '“Good eyes!” He brakes and ties it down.'], ['Later', 'Next morning Ziad stops to hand Daniel a warm loaf.']] },
    communication: { title: 'At Sabri’s juice cart', without: [['Daniel', '“One juice, please.”'], ['Sabri', '“Two Credits.”'], ['The lane', 'Amm Fathi stays a stranger on his bench.']], with: [['Daniel', '“Who is the man on the bench? He is there every day.”'], ['Sabri', '“Fathi taught in that school for thirty years.”'], ['Later', 'Fathi teaches Daniel a word, pointing at his own house.']] }
  };
  async function ziadPass(part) {
    const z = W.actor('ziad'), f = F(), st = W.maps.egypt_street; f['ziad_' + part + day()] = true;
    N.stop('ziad'); z.map = 'egypt_street'; z.hidden = false; z.mount = G.prop('bike', {}); z.carry = 'breadtray'; z.sit = null;
    const y = G.clamp(pl.y + (pl.y < 21 * T ? 18 : -18), 19.6 * T, 24.2 * T), west = part === 'am';
    z.place({ x: west ? 1 * T : 64 * T, y }); z.dir = west ? 'right' : 'left';
    const gift = L.recalls('ziad', 'strap') && !f.ziadGift;
    const stopX = pl.x + (west ? -30 : 30);
    await z.walkTo(stopX, y, { straight: true, speed: 78 });
    const cat = st.spots['@cat'];
    if (gift) {
      f.ziadGift = true; z.faceTo(pl); G.emote(z, 'warm', 1000); z.hop = 1;
      await say(z, 'For the one with the eyes! Still warm.');
      await G.fxFly('loaf', z, pl, 480); L.item('bread'); L.event('person', 'Ziad stopped his round to hand Daniel a warm loaf.', { person: 'ziad' });
      await choose([{ id: 'a', ar: Wd('shukran').ar, tr: 'shukran' }, { id: 'b', t: 'Thank you, Ziad!' }]);
    } else if (L.has('observation') && !L.recalls('ziad', 'strap')) {
      W.focus = z; G.fxRing({ x: z.x, y: z.y - 30 }, 'rgba(255,220,120,.95)', 14);
      await say(pl, 'The strap on his tray is working loose.', { thought: true });
      const r = await choose([{ id: 'call', t: 'Your strap! The tray is slipping!', skill: 'observation' }, { id: 'let', t: 'Let him ride on', act: true }]);
      if (r.id === 'call') {
        z.faceTo(pl); G.emote(z, '!', 800); z.hop = 1; await G.wait(500);
        await say(z, 'Good eyes! Two hundred loaves, and I never look back.');
        L.meet('ziad', 'on his bread round in Palm Lane'); L.learn('ziad', 'He delivers two hundred loaves before school and never looks back at the tray.');
        L.remembers('ziad', 'strap', 'Daniel called out when the tray strap was slipping.'); L.trust('ziad', 8, 'Daniel saved the morning’s bread');
        L.usedSkill('observation', 'Ziad’s bread round', 'Noticed the loose strap and called out; the bread was saved');
      } else { L.usedSkill('observation', 'Ziad’s bread round', 'Noticed the loose strap and let him ride on'); await dropLoaf(z, cat); }
      G.v11.gain('observation', 1, 'Noticed the loose strap on Ziad’s tray', 'strap');
    } else if (!L.recalls('ziad', 'strap')) {
      await dropLoaf(z, cat);
      L.usedSkill('observation', 'Ziad’s bread round', 'Daniel stepped aside. A loaf slid off the tray and the cat took it.', true);
      if (!f.ziadSeen) { f.ziadSeen = true; await say(pl, 'Something fell. The cat has it already.', { thought: true, auto: 2000 }); }
    }
    W.focus = null;
    await z.walkTo(west ? 19.2 * T : 2 * T, y, { straight: true, speed: 78 });
    z.map = 'limbo'; z.mount = null; z.carry = null;
  }
  async function dropLoaf(z, cat) {
    const at = { x: z.x + (z.dir === 'right' ? -10 : 10), y: z.y + 2 };
    z.walkTo(z.x + (z.dir === 'right' ? 26 : -26), z.y, { straight: true, speed: 78 });
    await G.fxFly('loaf', { x: at.x, y: z.y - 18 }, { x: at.x, y: at.y + 12 }, 380, 6);
    const cs = G.prop('cat', { col: G.C.ochre2 }), from = { x: cat.x + 6, y: cat.y + 16 };
    cat.hidden = true; await G.fxFly(cs, from, { x: at.x, y: at.y + 12 }, 620, 10); await G.wait(250); await G.fxFly(cs, { x: at.x, y: at.y + 12 }, from, 620, 10); cat.hidden = false;
  }
  G.trig('ziad_am', () => W.map.id === 'egypt_street' && day() >= 2 && now() >= 430 && now() < 590 && !F()['ziad_am' + day()] && !G.cong && pl.y > 18.4 * T && pl.x > 4 * T && pl.x < 60 * T, () => ziadPass('am'), { ch: 'egypt' });
  G.trig('ziad_pm', () => W.map.id === 'egypt_street' && now() >= 985 && now() < 1075 && !F()['ziad_pm' + day()] && !G.cong && pl.y > 18.4 * T && pl.x > 4 * T && pl.x < 60 * T && (day() >= 2 || F().firstRow), () => ziadPass('pm'), { ch: 'egypt' });
  G.talk.ziad = async function (z) { await say(z, 'Can’t stop! Bread!'); };

  // Amm Fathi: the basket (mercy), the bench, and what Sabri told Daniel
  G.talk.fathi = async function (a) {
    a = N.take('fathi'); const s = S(), was = a.sit, carrying = a.carry; a.faceTo(pl);
    try {
      if (G.fathiWalking && carrying && !F()['fathiHelp' + day()]) {
        F()['fathiHelp' + day()] = true; G.fathiWalking = false;
        ui.caption('The basket hangs heavy from his cane arm. He stops to breathe.', 3200);
        const r = await choose([{ id: 'carry', t: 'May I carry that home for you, Amm?' }, { id: 'greet', t: 'Assalamu alaikum.' }, { id: 'pass', t: 'Step around him', act: true }]);
        if (r.id === 'carry') {
          L.meet('fathi', 'on his slow walk home from the bakery');
          G.emote(a, 'warm', 1200); await say(a, 'You may. It is the green door, by the vine.');
          a.carry = null; pl.carry = G.prop('basket', { bread: true });
          const d = W.map.spots.fathi_door; await Promise.all([a.walkTo(d.x, d.y, {}), (async () => { await G.wait(900); await pl.walkTo(d.x + 16, d.y + 8, { speed: 22 }); })()]);
          a.faceTo(pl); pl.faceTo(a); pl.carry = null; await G.fxFly(G.prop('basket', { bread: true }), pl, a, 420, 4);
          await say(a, 'Fathi. Forty years I have walked this bread home. Today it walked itself.');
          L.learn('fathi', 'He has walked his bread home along this lane for forty years; his is the green door by the vine.');
          L.trait('mercy', 5, 'Carried Amm Fathi’s bread basket home for him', 'Amm Fathi’s walk home'); L.trust('fathi', 12, 'Daniel carried his basket home'); L.remembers('fathi', 'basket', 'Daniel carried his bread basket home without being asked.');
        } else if (r.id === 'greet') { await say(a, 'Wa alaikum assalam, my son.'); L.meet('fathi', 'on his walk home from the bakery'); L.learn('fathi', 'He walks to the bakery every afternoon with a cane and a basket.'); a.carry = carrying; G.fathiWalking = true; }
        else { G.emote(a, '…', 1200); a.carry = carrying; G.fathiWalking = true; L.event('person', 'Daniel stepped around an old man resting with a heavy basket.', {}); }
        return;
      }
      if (!met('fathi')) { L.meet('fathi', 'on the bench under the palm'); await say(a, 'Sit, sit. I am Fathi. I watch the lane so it behaves.'); L.learn('fathi', 'He sits under the palm most of the day and says he watches the lane so it behaves.'); return; }
      if (F().fathiStory && !L.knows('bayt')) { // opened by Communication at Sabri's cart
        await choose([{ id: 'a', t: 'Sabri says you taught at the school for thirty years.' }]);
        G.emote(a, 'warm', 1300); await say(a, 'Thirty-one. Then here is your lesson for today.');
        a.dir = 'left'; await say(a, '', { ar: 'بَيْتٌ', tr: 'bayt', gloss: 'a house' }); await say(a, 'Mine. The green door.');
        G.WORDS.bayt = G.WORDS.bayt || { ar: 'بَيْتٌ', tr: 'bayt', en: 'a house', src: 'Madinah Book 1 vocabulary bank, lesson 1 (PDF p. 2)' };
        L.word('bayt', 'encounter', 'Amm Fathi pointed at his own house'); L.learn('fathi', 'He taught at the language school for thirty-one years.'); L.remembers('fathi', 'asked', 'Daniel knew he had been a teacher, and asked.');
        return;
      }
      await say(a, L.recalls('fathi', 'basket') ? 'My bread-carrier. Sit a while.' : now() > 1000 ? 'The light is best now. Sit.' : 'Sit, if your legs are tired from grammar.');
    } finally { a.sit = was && !a.moving && !a.carry ? was : null; N.release('fathi'); }
  };
  G.WORDS.bayt = { ar: 'بَيْتٌ', tr: 'bayt', en: 'a house', src: 'Madinah Book 1 vocabulary bank, lesson 1 (PDF p. 2)' };

  // Usta Gamal: three loaves paid, four in the bag (truthfulness)
  G.talk.gamal = async function (a) {
    a = N.take('gamal'); const s = S(), f = F(); a.faceTo(pl);
    try {
      if (!met('gamal')) { L.meet('gamal', 'at the bread racks outside his bakery'); await say(a, 'Gamal. The oven is older than I am. Bread?'); L.learn('gamal', 'His oven is older than he is, and the first bread is out before Fajr.'); }
      if (f.gamalShort === day() - 1 && !f.gamalTold) { f.gamalTold = true; G.emote(a, '…', 1200); await say(a, 'I came up one loaf short last night. No matter.'); }
      else if (L.recalls('gamal', 'honest') && !f['gamalHi' + day()] && f.breadDay !== day()) { f['gamalHi' + day()] = true; await say(a, 'The honest student! I count four for you on purpose today.'); }
      const r = await choose([{ id: 'buy', t: 'Three loaves, please.' }, { id: 'no', t: 'Just passing. Thank you.' }]);
      if (r.id === 'no') { await say(a, 'They are best in the first hour.'); return; }
      if (s.money.credits < 2) { await say(a, 'Two Credits. Come back with them; the bread waits.'); return; }
      await G.fxFly('coin', pl, a, 400); G.fxText('−2 Credits', pl, '#ffb0a0'); L.pay(-2, { from: 'Daniel', to: 'Usta Gamal', reason: 'Three loaves of bread', kind: 'purchase' });
      for (let i = 0; i < 4; i++) { G.fxFly('loaf', a, pl, 360, 8); await G.wait(170); } await G.wait(400);
      f.breadDay = day();
      if (f.gamalDone) { L.item('bread', 3); await say(a, 'Three. Counted twice.'); return; }
      f.gamalDone = true;
      ui.caption('Four loaves landed in the bag. Daniel paid for three.', 3600);
      const r2 = await choose([{ id: 'tell', t: 'You gave me four. I paid for three.' }, { id: 'keep', t: 'Say nothing and take the bag', act: true }]);
      if (r2.id === 'tell') { a.hop = 1; G.emote(a, 'warm', 1300); await say(a, 'Ha! Then the fourth is from me, not from my mistake.'); L.item('bread', 4); L.trait('truthfulness', 5, 'Told Usta Gamal he had been given a loaf too many', 'Bread from Usta Gamal'); L.trust('gamal', 10, 'Daniel pointed out the extra loaf'); L.remembers('gamal', 'honest', 'Daniel told him about the fourth loaf.'); }
      else { L.item('bread', 4); f.gamalShort = day(); L.trait('truthfulness', -4, 'Kept a loaf he had not paid for', 'Bread from Usta Gamal'); L.remembers('gamal', 'short', 'He came up one loaf short the day Daniel bought bread.'); }
    } finally { N.release('gamal'); }
  };

  // Omar and the ball (gentleness)
  G.trig('omar_ball', () => W.map.id === 'egypt_street' && !F().omarBall && G.near(W.actor('omar'), 56) && !W.actor('omar').hidden && W.actor('omar').map === 'egypt_street', async () => {
    const a = N.take('omar'), f = F(), ball = W.map.spots['@ball']; f.omarBall = true; ball.hidden = true;
    await G.fxFly('ball', { x: a.x, y: a.y + 10 }, { x: pl.x + 6, y: pl.y + 12 }, 520, 10); ball.hidden = false; ball.x = pl.x + 4; ball.y = pl.y - 5;
    a.faceTo(pl); G.emote(a, '!', 900); pl.hop = .5;
    ui.caption('The ball smacks off Daniel’s shin and stops at his feet.', 3000);
    const r = await choose([{ id: 'kick', t: 'Nice shot. Try it with your left.' }, { id: 'sharp', t: 'Watch where you kick that.' }, { id: 'hand', t: 'Roll it back without a word', act: true }]);
    ball.hidden = true; await G.fxFly('ball', { x: pl.x, y: pl.y + 10 }, { x: a.x, y: a.y + 12 }, 480, r.id === 'kick' ? 14 : 3); ball.hidden = false; ball.x = a.x + 4; ball.y = a.y - 5;
    if (r.id === 'kick') { a.hop = 1; G.emote(a, 'warm', 1200); await say(a, 'Left is my bad one! I’m Omar. Watch!'); L.meet('omar', 'when his ball found Daniel in the square'); L.learn('omar', 'He practises against the masjid wall every afternoon; his left foot is his bad one.'); L.trait('gentleness', 4, 'Answered a stray ball with encouragement', 'Omar’s ball in the square'); L.trust('omar', 10, 'Daniel kicked the ball back and cheered him on'); L.remembers('omar', 'ball', 'Daniel kicked his ball back and told him to try his left.'); }
    else if (r.id === 'sharp') { G.emote(a, 'drop', 1300); await a.walkTo(a.x + 22, a.y - 8, {}); a.dir = 'up'; await G.wait(700); L.meet('omar', 'when his ball hit Daniel in the square'); L.trait('gentleness', -4, 'Snapped at a boy over a stray ball', 'Omar’s ball in the square'); L.trust('omar', -10, 'Daniel snapped at him'); L.remembers('omar', 'ball', 'Daniel snapped at him over the ball.'); }
    else { await say(a, 'Sorry, mister!'); L.meet('omar', 'when his ball hit Daniel in the square'); L.remembers('omar', 'ball', 'Daniel rolled his ball back without a word.'); }
    N.release('omar');
  }, { ch: 'egypt' });
  G.talk.omar = async function (a) {
    a = N.take('omar'); a.faceTo(pl);
    try {
      if (!met('omar')) { L.meet('omar', 'in the square'); await say(a, 'I’m Omar. I’m going to be a goalkeeper.'); L.learn('omar', 'He means to be a goalkeeper.'); return; }
      if (L.recalls('omar', 'ball') && /snapped/.test(S().people.omar.remembers.find(x => x.key === 'ball').text)) { G.emote(a, '…', 1000); await say(a, 'I’ll kick the other way.'); const r = await choose([{ id: 's', t: 'I was short with you. I’m sorry, Omar.' }, { id: 'n', t: 'Good.' }]); if (r.id === 's') { G.emote(a, 'warm', 900); await say(a, 'It’s okay. Want to see my left?'); L.trait('gentleness', 3, 'Went back and apologised to Omar', 'Omar’s ball in the square'); L.trust('omar', 8, 'Daniel came back to apologise'); L.remembers('omar', 'ball', 'Daniel snapped at him, then came back to say sorry.'); } return; }
      a.hop = 1; await say(a, L.recalls('omar', 'ball') ? 'Left foot! Watch! …Nearly.' : 'Watch this one!');
    } finally { N.release('omar'); }
  };

  // Sabri's cart: juice, a glass for Fathi (generosity), one more question (communication)
  G.talk.sabri = async function (a) {
    a = N.take('sabri'); const s = S(), f = F(); a.faceTo(pl);
    try {
      if (!met('sabri')) { L.meet('sabri', 'at his sugar-cane cart on the square'); await say(a, 'Sabri! Cane pressed while you watch. Two Credits.'); L.learn('sabri', 'He presses sugar cane on the square and hears everything said in the lane.'); }
      else if (L.recalls('sabri', 'fathiGlass') && !f['sabriHi' + day()] && f.juiceDay !== day()) { f['sabriHi' + day()] = true; await say(a, 'Fathi told half the lane about his glass. Same again?'); }
      const fa = W.actor('fathi'), fathiNear = fa && fa.map === 'egypt_street' && fa.sit && G.dist(fa.x, fa.y, a.x, a.y) < 190;
      for (; ;) {
        const opts = [{ id: 'one', t: 'One juice, please.' }];
        if (fathiNear && !f['fathiGlass' + day()]) opts.push({ id: 'two', t: 'One for me, and one for the gentleman on the bench.' });
        if (L.has('communication') && !f.fathiStory) opts.push({ id: 'ask', t: 'Who is the man on the bench? He is there every day.', skill: 'communication' });
        opts.push({ id: 'no', t: 'Not now, thanks.' });
        const r = await choose(opts);
        if (r.id === 'no') { await say(a, 'The cane will be here.'); return; }
        if (r.id === 'ask') { f.fathiStory = true; await say(a, 'Fathi? He taught in that school for thirty years. Ask him for a word.'); L.usedSkill('communication', 'Sabri’s cart', 'Asked one more question and learned Amm Fathi had been a teacher'); if (met('fathi')) L.learn('fathi', 'Sabri says he taught at the language school for thirty years.'); continue; }
        const cost = r.id === 'two' ? 4 : 2;
        if (s.money.credits < cost) { await say(a, 'Another day. I do not pour on promises.'); return; }
        a.hop = .7; await G.wait(700);
        await G.fxFly('coin', pl, a, 400); G.fxText('−' + cost + ' Credits', pl, '#ffb0a0');
        L.pay(-cost, { from: 'Daniel', to: 'Sabri', reason: r.id === 'two' ? 'Two glasses of cane juice, one for Amm Fathi' : 'A glass of cane juice', kind: 'purchase' });
        await G.fxFly('glass', a, pl, 420); f.juiceDay = day();
        if (r.id === 'two') {
          f['fathiGlass' + day()] = true; await G.fxFly('glass', a, fa, 900, 16); G.emote(fa, 'warm', 1600); fa.hop = 1;
          ui.caption('Across the square, Amm Fathi lifts the glass toward Daniel.', 3400);
          if (!met('fathi')) L.meet('fathi', 'with a glass of juice sent across the square');
          L.trait('generosity', 5, 'Bought Amm Fathi a glass of juice from his own money', 'Sabri’s cart'); L.trust('fathi', 8, 'Daniel sent him a glass of juice'); L.remembers('fathi', 'juice', 'Daniel sent a glass of juice across the square.'); L.remembers('sabri', 'fathiGlass', 'Daniel paid for Amm Fathi’s glass.');
        }
        await say(a, r.id === 'two' ? 'That one he will remember.' : 'Cold and sweet. Sit by the palm.');
        return;
      }
    } finally { N.release('sabri'); }
  };

  /* pigeons on the square peck about and lift off when Daniel walks up */
  let pigT = 0;
  G.tickFns.push(function (dt, time) {
    const m = W.map; if (!m || m.id !== 'egypt_street' || !m.pigeons) return;
    pigT -= dt; if (pigT > 0) return; pigT = .35;
    for (const b of m.pigeons) {
      if (b.away) { if (time > b.away) { b.away = 0; b.hidden = false; } continue; }
      if (b.y0 == null) { b.y0 = b.y; b.x0 = b.x; }
      b.y = b.y0 + (Math.random() < .3 ? 1 : 0); b.x = b.x0 + (Math.random() < .15 ? (Math.random() < .5 ? 1 : -1) : 0);
      if (!G.busy && G.dist(pl.x, pl.y, b.x, b.y) < 26) { b.hidden = true; b.away = time + 14000 + Math.random() * 8000; G.fxFly('pigeon', { x: b.x, y: b.y + 14 }, { x: b.x + (pl.x < b.x ? 60 : -60), y: b.y - 70 }, 900, 18); }
    }
  });

  /* promises come due at the Maghrib adhan */
  G.checkPromises = function () {
    const s = S();
    for (const id in s.promises) { const p = s.promises[id]; if (!p || p.status !== 'open' || p.day > day()) continue; if (id === 'job' && s.job.started) continue; p.status = 'broken'; p.brokenAt = L.stamp(); }
    G.saveSoon();
  };
  G.afterPrayer = async function (p) {
    const s = S(), j = s.job;
    if (j.started && !j.paid) j.steppedOut = true;
  };
  // the adhan during the job: Hassan tells him the crates will wait
  G.trig('job_adhan', () => W.map.id === 'egypt_shop' && G.cong && G.cong.ids.includes('hassan') && S().job.started && !S().job.paid && !F()['jobAdhan' + day() + G.cong.p] && W.actor('hassan').map === 'egypt_shop', async () => {
    const h = W.actor('hassan'); F()['jobAdhan' + day() + G.cong.p] = true; if (pl.carry && G.carryKind) { const k = G.carryKind; pl.carry = null; G.carryKind = null; applyJob(); }
    await say(h, 'The adhan. Leave them; the crates will wait for us both.');
  }, { ch: 'egypt' });

  /* signs: the shop sign (letters Daniel knows) and the masjid sign */
  async function readShopSign() {
    const f = F();
    if (!f.lettersDone) { await say(pl, 'Painted letters, joined like one long thread. I can’t pick out a single one yet.', { thought: true }); return; }
    if (f.signRead) { await say(pl, 'Kitāb. Qalam. Daftar. Books, pens, notebooks.', { thought: true }); return; }
    const tiles = ['كِـ', 'ـتَـ', 'ـا', 'بٌ'], ok = [1, 2, 3];
    const hinted = await new Promise(res => {
      let used = false; const sel = new Set();
      const p = ui.panel(`<div class="step">The sign over the blue door · first word from the right</div><div style="text-align:center">${G.ar('كِتَابٌ', 'huge')}</div><div class="teach">Which of these letters did Kareem teach him?</div><div class="letters"></div><div class="btns"><button class="b" id="sgCheck">That’s all of them</button><button class="b alt" id="sgHint">Look at Kareem’s cards<small>counts as helped</small></button></div>`);
      const box = p.querySelector('.letters');
      const ts = tiles.map((t, i) => { const b = G.el('button', { class: 'lt', html: G.ar(t) }); b.onclick = () => { if (sel.has(i)) sel.delete(i); else sel.add(i); ts.forEach((x, j) => x.classList.toggle('sel', sel.has(j))); }; box.append(b); return b; });
      p.querySelector('#sgHint').onclick = () => { used = true; ok.forEach(i => ts[i].classList.add('ok')); };
      p.querySelector('#sgCheck').onclick = () => { if (sel.size === 3 && ok.every(i => sel.has(i))) res(used); else ts.forEach((x, j) => { if (sel.has(j) !== ok.includes(j)) { x.classList.remove('no'); void x.offsetWidth; x.classList.add('no'); } }); };
    });
    ui.closePanel(); f.signRead = true;
    for (const id of ['ta', 'alif', 'ba']) L.letter(id, hinted ? 'hinted' : 'independent', 'Hassan’s shop sign, Palm Lane');
    await say(pl, 'Tāʾ, alif, bāʾ… kitāb. The label on Kareem’s shelf.', { thought: true });
    L.word('kitab', hinted ? 'hinted' : 'independent', 'Read it on Hassan’s shop sign', 'world');
    for (const id of ['qalam', 'daftar']) if (!L.knows(id)) L.word(id, 'encounter', 'Painted on Hassan’s shop sign, not yet understood');
  }
  G.egyptInit2 = function () {
    const st = W.maps.egypt_street, sh = W.maps.egypt_shop, cl = W.maps.egypt_class;
    st.zone(26, 18, 4, 1, { label: 'Read the sign', act: readShopSign });
    st.zone(46, 18, 2, 1, { label: 'Read the red sign', act: async () => { await say(pl, '', { ar: Wd('masjid').ar, tr: 'masjid', gloss: L.knows('masjid') ? null : 'a mosque', thought: true }); if (!L.knows('masjid')) L.word('masjid', 'encounter', 'The red sign over the masjid door'); } });
    st.spots['@zeer'].label = 'Water jars'; st.spots['@zeer'].act = zeer;
    st.spots['@bench_s'].label = 'Sit for a while'; st.spots['@bench_s'].act = () => G.restBench(); st.spots['@bench_e'].label = 'Sit for a while'; st.spots['@bench_e'].act = () => G.restBench();
    st.spots['@stall'].label = 'Hassan’s stall'; st.spots['@stall'].act = async () => { const h = W.actor('hassan'); if (h && h.map === 'egypt_street' && G.dist(h.x, h.y, pl.x, pl.y) < 90) await G.talk.hassan(h); else await say(pl, now() >= 750 && now() < 1050 ? 'Notebooks under a blue awning. Hassan is inside at his bench until half past five.' : now() >= 1230 || now() < 510 ? 'The awning is rolled down. Hassan sets out at half past eight.' : 'Notebooks under a blue awning. No one is minding them just now.', { thought: true }); const t = G.nextThing(); if (t && /stall/.test(t.label)) await G.waitHere(); };
    // shop: shelf labels, crates, board, storeroom
    const lab = [['kitab', 3.5], ['qalam', 6.5], ['daftar', 9.5]];
    for (const [k, x] of lab) { sh.pen.r(x * T - 15, 1 * T + 1, 30, 12, G.C.wood4).r(x * T - 14, 1 * T + 2, 28, 10, G.C.cream); sh.signs.push({ x: x * T, y: 1 * T + 7, text: Wd(k).ar, size: 7.5, ink: G.C.ink }); const e = sh.spots['@shelf_' + k]; e.reach = 16; e.label = () => G.carryKind ? 'Put the crate on this shelf' : 'Read the label'; e.act = () => shelfAct(k); }
    [['kitab', 8.5], ['qalam', 9.7], ['daftar', 10.9]].forEach(([k, x]) => { const e = sh.put(G.prop('crate', { kind: k }), x, 8, { id: 'crate_' + k, dyn: true, hidden: true, dy: -3 }); e.label = 'Pick up the crate'; e.reach = 16; e.act = () => pickCrate(k); });
    sh.spots['@hooks'].label = 'Hassan’s board'; sh.spots['@hooks'].reach = 18; sh.spots['@hooks'].act = hooksAct;
    sh.zone(14, 3, 2, 1, { label: () => S().job.key && !S().job.locked ? 'Lock the storeroom' : 'Storeroom', act: storeAct });
    sh.spots['@counter'].label = () => { const h = W.actor('hassan'); return h && h.map === 'egypt_shop' && !h.moving ? 'Talk · Hassan' : 'Counter'; }; sh.spots['@counter'].act = async () => { const h = W.actor('hassan'); if (h && h.map === 'egypt_shop') await G.talk.hassan(h); else await say(pl, 'The counter. Hassan’s ledger, his till.', { thought: true }); };
    sh.spots['@bench'].label = 'Binding bench'; sh.spots['@bench'].act = async () => { if (!L.has('craftsmanship')) { await say(pl, 'A press, waxed thread, folded paper. Hassan makes it look simple.', { thought: true }); return; } if (F().boundBook) { await say(pl, 'My first one is in my bag. The stitches wander, but it holds.', { thought: true }); return; } const r = await choose([{ id: 'bind', t: 'Stitch a small notebook from the offcuts', act: true, skill: 'craftsmanship' }, { id: 'no', t: 'Leave it', act: true }]); if (r.id !== 'bind') return; await ui.fade(true, 300); S().clock.min += 20; await G.wait(500); await ui.fade(false, 300); F().boundBook = true; L.item('handbound'); L.usedSkill('craftsmanship', 'Hassan’s bench', 'Stitched a small notebook from Hassan’s offcuts'); const h = W.actor('hassan'); if (h && h.map === 'egypt_shop') { N.take('hassan'); h.faceTo(pl); G.emote(h, 'warm', 1000); await say(h, 'Uneven, and it will hold. Keep that one.'); L.remembers('hassan', 'bound', 'Daniel stitched his first notebook at the bench.'); N.release('hassan'); } };
    // class seat
    cl.zone(5, 6, 2, 2, { label: () => inSession() ? (F()['classDay' + day()] ? 'The bench' : 'Sit down for class') : 'An empty bench', act: async () => { if (!inSession()) { await say(pl, now() < 465 ? 'Class starts at eight.' : 'Class is over for today.', { thought: true }); return; } if (F()['classDay' + day()]) { await say(pl, 'Today’s lesson is done. The lane is the classroom now.', { thought: true }); return; } await classLesson(); } });
    cl.spots['@board'].label = 'The board'; cl.spots['@board'].act = async () => { if (F().classBoard) await say(pl, '', { ar: Wd('mahadha').ar, tr: Wd('mahadha').tr, thought: true }); else await say(pl, 'Wiped clean. Chalk dust in the tray.', { thought: true }); };
    G.bus.on('map', id => { if (id === 'egypt_shop') applyJob(); });
  };
  async function zeer() {
    const f = F();
    const opts = [{ id: 'drink', t: 'Drink a cup', act: true }];
    if (now() >= 840 && f.zeerDay !== day()) opts.push({ id: 'fill', t: 'Refill the jars from the masjid tap', act: true });
    opts.push({ id: 'no', t: 'Walk on', act: true });
    const r = await choose(opts);
    if (r.id === 'drink') await say(pl, 'Cool, with the taste of clay. Left out for whoever passes.', { thought: true });
    else if (r.id === 'fill') { f.zeerDay = day(); await ui.fade(true, 400); S().clock.min += 14; await G.wait(600); await ui.fade(false, 400); L.trait('generosity', 3, 'Refilled the lane’s water jars for whoever passes', 'The water jars'); L.remembers('sayyid', 'jars', 'Daniel refilled the lane’s water jars.'); L.event('person', 'Daniel carried water from the masjid to the lane’s jars.', {}); }
  }

  /* leads for Palm Lane */
  G.leadFns.egypt = function () {
    const s = S(), f = s.flags, j = s.job, out = [], w = s.worship, m = now(), d = day();
    const A = (map, spot, h) => G.at(map, spot, h), classDay = n => (n - 1) % 7 < 5;
    const CLASS = { min: 465, until: 725, days: classDay, label: 'class with Ustadh Nabil' };
    if (!f.arrived) return [{ main: true, text: 'Find the man with the keys to your room, by the rose-coloured building.', at: G.atActor('sayyid') }];
    if (!f.roomSeen) out.push({ main: true, text: 'Go up to your room: the arched door of the rose building.', at: A('egypt_street', 'home_front', 44) });
    const p = G.prayerOpen();
    if (p) out.push({ main: false, text: p.n + ' is open until ' + G.fmtTime(p.e) + '. The masjid is on the square.' + (w.wudu.valid ? '' : ' Wudu first, at the taps in its court.'), small: G.cong && G.cong.phase === 'forming' ? 'The row is forming now.' : null, at: W.map.id === 'egypt_masjid' ? (w.wudu.valid ? A('egypt_masjid', 'row4', 30) : A('egypt_masjid', 'tap', 30)) : A('egypt_street', 'masjid_front', 52) });
    if (f.class1 === undefined && d >= 2 && inSession()) out.push({ main: true, text: 'Class with Ustadh Nabil: through the alley to the school courtyard, then sit by Yunus.', at: W.map.id === 'egypt_class' ? A('egypt_class', 'seat_daniel', 30) : A('egypt_street', 'from_school', 44) });
    else if (!f.class1 && d === 1) out.push({ main: !!f.roomSeen, text: 'Nothing is required today: the lane is yours to walk. Class is tomorrow at eight, in the school behind the alley.', small: 'A bench or the tea table rests until the next adhan. R rests until class, and says first which prayers that would pass.', at: null, when: CLASS });
    else if (!f.class1 && d >= 2 && classDay(d) && m < 465) out.push({ main: true, text: 'Class starts at eight, in the school behind the alley.', at: m >= 440 ? A('egypt_street', 'from_school', 44) : null, when: CLASS });
    else if (!f.class1 && d >= 2) { let n = 1; while (!classDay(d + n)) n++; out.push({ main: true, text: (classDay(d) ? 'Class is over for today. ' : 'No class today. ') + (n === 1 ? 'It starts again tomorrow at eight.' : 'It starts again on Sunday at eight.'), small: 'Press R to rest until then; it says which prayers that would pass.', at: null, when: CLASS }); }
    // A diamond means it can be done now: the stall only while Hassan is minding it, the blue door only once the cart has come.
    if (f.class1 && !L.hasItem('notebook')) { const h = W.actor('hassan'), out_ = !!h && h.map === 'egypt_street'; out.push({ main: true, text: 'Buy a notebook at Hassan’s stall, under the blue awning.', small: out_ ? null : 'He minds it until half past twelve and again from half past five. Press R to rest until then.', at: out_ ? A('egypt_street', 'stall_front', 40) : null, when: out_ ? null : m < 750 ? { min: 510, until: 750, label: 'Hassan is at his stall' } : { min: 1050, until: 1230, label: 'Hassan is at his stall' } }); }
    if (j.accepted && !j.paid) { if (!j.started) { const due = m >= 735 && m < 1230; out.push({ main: true, text: due && d >= j.due ? 'Hassan’s delivery: the blue door past the alley.' : 'Hassan’s delivery: after Dhuhr on Day ' + j.due + ', at the blue door past the alley.', small: due ? null : 'Press R to rest until then.', at: !due ? null : W.map.id === 'egypt_shop' ? G.atActor('hassan') : A('egypt_street', 'from_shop', 44), when: d < j.due ? { day: j.due, min: 735, label: 'Hassan’s delivery at the blue door' } : { min: 735, until: 1230, label: 'Hassan’s delivery at the blue door' } }); } else {
      const inShop = W.map.id === 'egypt_shop', sh = W.maps.egypt_shop, P = id => { const e = sh.spots['@' + id]; return { map: 'egypt_shop', x: e.x + e.w / 2, y: e.y + e.h, h: e.h + 14 }; }, open = m >= 510 && m < 1230;
      const SHOP = { min: 510, until: 1230, label: 'Hassan opens the shop' }, hs = W.actor('hassan'), hIn = hs && hs.map === 'egypt_shop';
      let text, small = null, at = null;
      if (!jobTasksDone(j)) { const next = ['kitab', 'qalam', 'daftar'].find(k => !(j.placed && j.placed[k])); text = 'At Hassan’s: carry each crate to the shelf with its name.'; if (inShop && G.carryKind) { text = 'Carry the crate to the shelf whose label matches it.'; small = 'The labels are above the shelves. Press E at a shelf to try it.'; } else if (inShop && next) { small = 'The crates are by the door.'; at = P('crate_' + next); } }
      else if (!j.key) { text = 'At Hassan’s: bring him what he asked for from the board.'; if (inShop) at = j.keyAsked ? P('hooks') : (hIn ? G.atActor('hassan') : null); if (inShop && !j.keyAsked && !hIn) small = 'Hassan is at the masjid. He will be back after the prayer.'; }
      else if (!j.locked) { text = 'At Hassan’s: lock the storeroom.'; if (inShop) at = { map: 'egypt_shop', x: 15 * 16, y: 4 * 16, h: 30 }; }
      else { text = 'At Hassan’s: hand over and collect your wage.'; if (inShop) { at = hIn ? G.atActor('hassan') : null; if (!hIn) small = 'Hassan is at the masjid. He will be back after the prayer.'; } }
      if (!inShop) { at = open ? A('egypt_street', 'from_shop', 44) : null; if (!open) small = 'The shop is shut until half past eight. Press R to rest until then.'; }
      out.push({ main: true, text, small, at, when: open ? null : SHOP });
    } }
    const pr = s.promises.palm; if (pr && pr.status === 'open' && pr.day === d) out.push({ main: true, text: 'Yunus is waiting at the palm after Asr, until Maghrib.', at: m >= 945 ? ((y => y && y.map === 'egypt_street' && W.map.id === 'egypt_street' ? { map: 'egypt_street', x: y.x, y: y.y, h: 40 } : A('egypt_street', 'palm_d', 40))(W.actor('yunus'))) : null, when: { day: d, min: 945, label: 'Yunus is at the palm' } });
    if (f.homework && !f.milestone) { const n = G.worldUses(); out.push({ main: true, text: n >= 3 ? 'Tell Ustadh Nabil where you used your Arabic.' : 'Use Arabic in the lane: ' + n + ' of 3 so far.', small: n >= 3 ? ((W.actor('nabil') || {}).map !== 'limbo' ? null : 'He is at the school until half past three, then on the bench in the lane until half past seven.') : 'Hassan’s stall, his shelves, the palm with Yunus, the shop sign.', at: n >= 3 ? G.atActor('nabil') : null, when: n >= 3 ? { min: 455, until: 1170, label: 'Ustadh Nabil is at the school' } : (m >= 1230 || m < 510) ? { min: 510, until: 1230, label: 'Hassan sets out his stall, and the lane is awake' } : null }); }
    if (s.skills.points > 0) out.push({ main: false, text: 'A skill point is waiting in Skills.', at: null });
    if (f.milestone) out.push({ main: false, text: 'The life ahead is open: see “The life ahead” at the top of this page.', at: null });
    if ((m >= 1200 || m < 285) && f.roomSeen) out.push({ main: false, text: 'It is late. The bed is in the east room.', at: W.map.id === 'egypt_room' ? A('egypt_room', 'bedside', 30) : A('egypt_street', 'home_front', 44) });
    return out;
  };
  G.nextFns = G.nextFns || {}; G.travelFns = G.travelFns || {};
  G.nextScene = function () { const f = G.nextFns[S().chapter]; return f ? f() : null; };
  G.travelNext = function () { const f = G.travelFns[S().chapter]; return f ? f() : null; };
  G.nextFns.egypt = function () {
    const s = S(); if (!s.flags.milestone) return null;
    return { title: 'Madinah · age 27', text: 'Two years on: a family, an apartment by a date grove, and a neighbour who knows the way to the masjid. The years between are not played.', button: 'Travel on when ready' };
  };
  G.travelFns.egypt = async function () {
    const s = S(), open = [];
    if (s.job.accepted && !s.job.paid) open.push('Hassan’s delivery is unfinished'); for (const id in s.promises) if (s.promises[id] && s.promises[id].status === 'open') open.push('a promise to ' + G.PEOPLE[s.promises[id].to].name + ' is still open');
    const r = await ui.card(`<p style="margin:0"><span class="tag lived">from Daniel’s lived years</span></p><h2>Leave Palm Lane for Madinah, age 27?</h2><p>${open.length ? 'Before you go: <b>' + open.join('; ') + '</b>. ' : ''}Your record, wallet and the people you met travel with Daniel. You can stay as long as you like; a checkpoint of Palm Lane is kept.</p>`, [{ id: 'go', label: 'Travel on' }, { id: 'stay', label: 'Stay in Palm Lane' }]);
    if (r !== 'go') return;
    G.checkpoint('egypt-end'); await ui.fade(true, 700); await G.startMadinah({});
  };
})();

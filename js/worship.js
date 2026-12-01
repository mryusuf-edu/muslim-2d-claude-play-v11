'use strict';
/* Lessons (taught once, in full) and the short familiar routines used afterwards.
   All teaching wording comes from G.WORSHIP (carried from v1.1.3). This file adds no religious wording of its own
   beyond interface labels; pose illustrations and the brief routines are new depictions flagged for qualified review. */
(function () {
  const W = () => G.WORSHIP, esc = G.esc;
  const SRC = { W: 'Wright, Guide for the New Muslim', P: 'Conditions, Pillars and Obligations of the Prayer', B: 'Bulugh al-Maram' };
  const TITLE = { wudu: 'Wudu', salah: 'Salah · two units' };

  function sideOf(kind, st) {
    if (kind === 'wudu') return ({ 'w.prepare': 'w_rest', 'w.name': 'w_rest', 'w.hands': 'w_hands', 'w.mouth_nose': 'w_face', 'w.face': 'w_face', 'w.arms': 'w_arms', 'w.head': 'w_head', 'w.ears': 'w_head', 'w.feet': 'w_feet', 'w.check': 'w_feet' })[st.id] || 'w_rest';
    if (st.id === 's.prepare' || st.id === 's.stand') return 'sides';
    if (st.id === 's.open') return 'raise';
    if (st.id === 's.final.testimony') return 'sitPoint';
    return ({ standing: 'fold', bowing: 'bow', upright_after_bow: 'sides', prostrating: 'prostrate', sitting_between: 'sit', final_sitting: 'sit', seated_facing_right: 'sitR', seated_facing_left: 'sitL', ready_at_prayer_place: 'sides' })[st.poseAfter] || 'sides';
  }
  const backOf = side => ({ sides: 'stand', fold: 'stand', stand: 'stand', raise: 'raise', bow: 'bow', prostrate: 'prostrate', sit: 'sit', sitPoint: 'sit', sitR: 'sitR', sitL: 'sitL' })[side] || 'stand';
  function srcLine(st) {
    const P = W().passages, parts = [];
    for (const id of (st.passageIds || [])) { const p = P[id]; if (!p) continue; const pp = p.printedPages; parts.push(`<b>${esc(SRC[p.sourceId])}, p${pp[0] === pp[1] ? '. ' + pp[0] : 'p. ' + pp[0] + '–' + pp[1]}</b>`); }
    return parts.length ? `<div class="src">Source: ${parts.join(' ')} · qualified review pending</div>` : '';
  }
  function cards(st) {
    const R = W().recitationCards; let h = '';
    for (const id of (st.recitationCardIds || [])) { const c = R[id]; if (!c) continue; const ar = Array.isArray(c.arabic) ? c.arabic.map(l => G.ar(l, 'sm')).join('') : G.ar(c.arabic); h += `<div class="reccard"><div class="t">${esc(c.title)}</div>${ar}<div class="g">${esc(c.learningGloss)}</div></div>`; }
    return h;
  }
  function options(kind, st) {
    const Lsn = W().lessons[kind], ids = Lsn.responseGroups[st.responseGroup].responseIds, ci = ids.indexOf(st.responseId);
    let pick = ids.slice();
    if (ids.length > 4) { const set = new Set([ci]); for (const d of [1, -1, 2, -2, 3]) { if (set.size >= 4) break; const j = ci + d; if (j >= 0 && j < ids.length) set.add(j); } pick = ids.filter((_, i) => set.has(i)); }
    return pick.map(id => ({ id, t: Lsn.responses[id].label }));
  }
  function drawPose(look, pose) {
    const c = document.getElementById('posec'); if (!c) return;
    const s = G.poseSprite(G.looks[look], pose, 'side'), g = c.getContext('2d');
    c.width = 32; c.height = 30; g.imageSmoothingEnabled = false; g.clearRect(0, 0, 32, 30); g.drawImage(s, 1, 1);
  }

  const lesson = G.lesson = {
    state(kind) { return G.state.worship[kind + 'Lesson']; },
    learned(kind) { return lesson.state(kind).independent; },
    /* ctx: {teacher:'Kareem', teacherLook:'kareem', setPose(who, sidePose), where} */
    /* v1.1 · practice feedback. A missed step is answered with that step's own teaching from the packet and can be tried again at
       once; nothing is taken away for it. What happened at each step (right at once, corrected, or asked for) is kept in the life as
       it happens, so stopping, saving or closing the page keeps the place, the misses and the hints. At the end of an attempt on
       his own the game says how it went and offers a fresh one. These are notes on one practice in a game, never a measure of worship. */
    summary(kind) {
      const st0 = lesson.state(kind), a = (st0.attempts || []).filter(x => x.mode === 'independent');
      return a.length ? a[a.length - 1] : null;
    },
    howText(a) {
      if (!a) return '';
      if (a.how === 'first') return 'every step at the first try';
      return a.firstTry + ' of ' + a.steps + ' steps at the first try' + (a.corrected ? ', ' + a.corrected + ' corrected after the lesson’s reminder' : '') + (a.helped ? ', ' + a.helped + ' with help asked for' : '');
    },
    async run(kind, mode, ctx) {
      ctx = ctx || {};
      const Lsn = W().lessons[kind], st0 = lesson.state(kind);
      const steps = mode === 'independent' ? Lsn.steps.filter(s => s.scope === 'assessed') : Lsn.steps;
      const who = ctx.teacher || 'Kareem';
      const fresh = () => { st0.step = 0; st0.hinted = false; st0.slips = 0; st0.tries = {}; };
      if (st0.mode !== mode || !(st0.step < steps.length) || !st0.tries) { const keep = st0.mode === mode && st0.step < steps.length ? st0.step : 0, kh = st0.mode === mode && !!st0.hinted; fresh(); st0.step = keep; st0.hinted = kh; }   // a place kept by v1.0 is still kept
      st0.mode = mode; G.saveSoon(); G.world.lift = true; G.worshipNow = true;
      let i = st0.step;
      try {
        for (; ;) {
          if (ctx.setPose) { ctx.setPose('me', i > 0 ? sideOf(kind, steps[i - 1]) : (kind === 'wudu' ? 'w_rest' : 'sides')); }
          while (i < steps.length) {
            const st = steps[i], grp = Lsn.responseGroups[st.responseGroup], opts = options(kind, st), side = sideOf(kind, st);
            st0.step = i;
            const tr = st0.tries[st.id] = st0.tries[st.id] || { wrong: [], hint: false };
            // a save made in the middle of this step: put back the misses and the hint it had
            while (G.replay) { const e = G.replay.log[G.replay.i]; if (!e || e.t !== 'p' || e.s !== st.id) break; G.replay.i++; G.logInput(e); if (e.k === 'slip') { if (!tr.wrong.includes(e.id)) tr.wrong.push(e.id); st0.slips++; } else { tr.hint = true; st0.hinted = true; } }
            G.saveSoon();
            if (mode === 'guided' && ctx.setPose) ctx.setPose('teacher', side);
            const head = `<div class="step">${TITLE[kind]} with ${esc(who)} · ${mode === 'guided' ? 'taught in full, with practice' : 'Daniel on his own'} · step ${i + 1} of ${steps.length}</div><div class="prog"><i style="width:${Math.round(i / steps.length * 100)}%"></i></div>`;
            let body;
            if (mode === 'guided') body = `<div class="row"><div class="posebox"><canvas id="posec"></canvas><small>${esc(who)} shows it · drawing awaits review</small></div><div style="flex:1"><div class="teach"><span class="who">${esc(who)}</span>${esc(st.teaching)}</div>${cards(st)}${srcLine(st)}</div></div><div class="note">Daniel’s turn. Choose the step ${esc(who)} just showed.</div>`;
            else body = `<div class="row"><div class="posebox"><canvas id="posec"></canvas><small>Daniel now</small></div><div style="flex:1"><div class="teach">${esc(grp.prompt)}</div><div class="fine">No cue is shown. ${esc(who)} is watching quietly.</div></div></div>`;
            const p = G.ui.panel(head + body + `<div class="correct" id="lsFix" hidden></div><div class="opts ${opts.length > 3 ? 'two' : ''}"></div><div class="btns"><button class="b alt" id="lsHint" ${mode === 'guided' ? 'hidden' : ''}>Ask ${esc(who)} for the next step<small>this attempt will count as helped</small></button><button class="b quiet" id="lsStop">Stop for now<small>your place, misses and hints are kept</small></button></div>`);
            drawPose(mode === 'guided' ? (ctx.teacherLook || 'kareem') : 'daniel', mode === 'guided' ? side : (i > 0 ? sideOf(kind, steps[i - 1]) : (kind === 'wudu' ? 'w_rest' : 'sides')));
            const box = p.querySelector('.opts'), fix = p.querySelector('#lsFix');
            // the correction is the step's own teaching, word for word from the packet, with its source line
            const showFix = () => { if (!tr.wrong.length) return; fix.hidden = false; fix.innerHTML = `<b>Not that one${tr.wrong.length > 1 ? ' either' : ''}.</b> ${esc(who)} showed this step like this:<div class="teach">${esc(st.teaching)}</div>${cards(st)}${srcLine(st)}<div class="fine">Choose again. Nothing is taken away for a miss: no Credits, no skill practice.</div>`; };
            const res = await G.ui.logged('lesson', () => new Promise(resolve => {
              const btns = opts.map((op, k) => { const b = G.el('button', { class: 'opt' + (mode === 'guided' && op.id === st.responseId ? ' cue' : ''), html: `<b>${k + 1}</b> · ${esc(op.t)}` }); b.addEventListener('click', () => choose(k)); box.append(b); return b; });
              const mark = () => btns.forEach((b, k) => { if (tr.wrong.includes(opts[k].id)) { b.classList.add('no', 'tried'); b.disabled = true; } if (tr.hint && opts[k].id === st.responseId) b.classList.add('cue'); });
              mark(); showFix();
              function choose(k) {
                if (k >= opts.length || btns[k].disabled) return;
                if (opts[k].id === st.responseId) { btns[k].classList.add('ok'); off(); setTimeout(() => resolve('ok'), mode === 'guided' ? 260 : 380); }
                else { tr.wrong.push(opts[k].id); st0.slips++; G.logInput({ t: 'p', k: 'slip', s: st.id, id: opts[k].id }); void btns[k].offsetWidth; mark(); showFix(); }
              }
              const off = G.input.on(key => { if (/^c\d$/.test(key)) { choose(+key[1] - 1); G.input.clear(); } else if (key === 'hint' && mode !== 'guided') hint(); });
              function hint() { if (tr.hint) return; tr.hint = true; st0.hinted = true; G.logInput({ t: 'p', k: 'hint', s: st.id }); mark(); }
              p.querySelector('#lsHint').onclick = hint;
              p.querySelector('#lsStop').onclick = () => { off(); resolve('stop'); };
            }));
            if (res === 'stop') { G.ui.closePanel(); G.world.lift = false; if (ctx.setPose) { ctx.setPose('me', null); ctx.setPose('teacher', null); } G.saveSoon(); return { done: false }; }
            if (ctx.setPose) { ctx.setPose('me', side); if (st.id === 's.open') { await G.wait(420); ctx.setPose('me', 'fold'); if (mode === 'guided') ctx.setPose('teacher', 'fold'); } }
            i++; st0.step = i;
          }
          // the attempt is over: say how it went
          const tries = steps.map(s2 => st0.tries[s2.id] || { wrong: [], hint: false });
          const helped = tries.filter(t => t.hint).length, corrected = tries.filter(t => t.wrong.length && !t.hint).length, firstTry = tries.filter(t => !t.wrong.length && !t.hint).length;
          const att = { mode, how: helped ? 'helped' : corrected ? 'corrected' : 'first', firstTry, corrected, helped, steps: steps.length, slips: st0.slips, at: G.life.stamp() };
          (st0.attempts = st0.attempts || []).push(att);
          const hinted = !!st0.hinted, slips = st0.slips;
          G.ui.closePanel();
          st0.step = 0; st0.mode = null; st0.hinted = false; st0.tries = {}; st0.slips = 0;
          if (mode === 'guided') { G.world.lift = false; st0.guided = true; st0.guidedAt = G.life.stamp(); G.life.event('worship', who + ' taught ' + (kind === 'wudu' ? 'wudu' : 'the two-unit prayer') + ' in full, and Daniel practised each step with him.', { lesson: kind }); G.life.mark('prayer'); G.ui.toast('prayer', TITLE[kind] + ' · taught in full', 'Practised with ' + who + ' · saved'); G.save(); return { done: true, hinted, slips }; }
          const name = kind === 'wudu' ? 'wudu' : 'the two-unit prayer';
          if (!hinted) {
            const first = !st0.independent; st0.independent = true; st0.independentAt = st0.independentAt || G.life.stamp();
            if (att.how === 'first' || !st0.best) st0.best = att.how === 'first' ? 'first' : (st0.best === 'first' ? 'first' : 'corrected');
            G.life.event('worship', 'Daniel showed ' + name + ' on his own' + (att.how === 'first' ? ', each step at the first try' : ', correcting himself at ' + corrected + ' step' + (corrected > 1 ? 's' : '') + ' after the lesson’s reminder') + '.', { lesson: kind });
            G.life.mark('prayer'); if (first) G.ui.toast('prayer', TITLE[kind] + ' · shown on his own', 'Saved separately from ' + (kind === 'wudu' ? 'salah' : 'wudu'));
          } else { G.life.event('worship', 'Daniel went through ' + name + ' on his own and asked ' + who + ' for ' + helped + ' step' + (helped > 1 ? 's' : '') + '. An attempt without help is still open.', { lesson: kind }); G.life.mark('prayer'); }
          G.save();
          const lines = att.how === 'first' ? `<b>Every step at the first try.</b>` : `<b>${firstTry} of ${steps.length} steps at the first try.</b>${corrected ? `<br>${corrected} corrected after the lesson’s reminder.` : ''}${helped ? `<br>${helped} with ${esc(who)}’s help asked for.` : ''}`;
          const k = await G.ui.ask(`<div class="step">${TITLE[kind]} · Daniel on his own · how this practice went</div><div class="teach">${lines}</div><div class="fine">${hinted ? 'Because help was asked for, this attempt is not kept as “shown on his own”. ' : ''}Nothing was taken away for a miss or a hint. This notes one practice in the game: which steps came at once, which were corrected, where help was asked. It is not a measure of anyone’s worship.</div>`, att.how === 'first' ? [{ t: 'Done' }] : [{ t: 'Done for now' }, { t: 'Try the whole sequence again, with no help' }]);
          G.ui.closePanel();
          if (k !== 1) { G.world.lift = false; return { done: true, hinted, slips, how: att.how }; }
          fresh(); st0.mode = mode; i = 0; G.saveSoon();
        }
      } finally { G.worshipNow = false; }
    },
    /* read the whole lesson again, any time */
    async review(kind) {
      const Lsn = W().lessons[kind], steps = Lsn.steps; let i = 0;
      for (; ;) {
        const st = steps[i];
        const p = G.ui.panel(`<div class="step">${TITLE[kind]} · the full lesson, to read again · step ${i + 1} of ${steps.length}</div><div class="prog"><i style="width:${Math.round((i + 1) / steps.length * 100)}%"></i></div><div class="row"><div class="posebox"><canvas id="posec"></canvas><small>drawing awaits review</small></div><div style="flex:1"><div class="teach"><span class="who">Kareem</span>${esc(st.teaching)}</div>${cards(st)}${srcLine(st)}</div></div><div class="btns"><button class="b alt" id="rvPrev" ${i === 0 ? 'disabled' : ''}>◀ Back</button><button class="b" id="rvNext">${i === steps.length - 1 ? 'Finish' : 'Next ▶'}</button><button class="b quiet" id="rvClose">Close</button></div>${i === steps.length - 1 ? `<div class="note">${esc(Lsn.teachingNotes[0].title)} ${esc(Lsn.teachingNotes[0].text)}</div>` : ''}`);
        drawPose('kareem', sideOf(kind, st));
        const r = await new Promise(res => { p.querySelector('#rvPrev').onclick = () => res(-1); p.querySelector('#rvNext').onclick = () => res(1); p.querySelector('#rvClose').onclick = () => res(0); const off = G.input.on(k => { if (k === 'act' || k === 'right') { off(); res(1); } else if (k === 'left') { off(); res(-1); } else if (k === 'back') { off(); res(0); } }); p._off = off; });
        if (p._off) p._off();
        if (r === 0 || (r === 1 && i === steps.length - 1)) break;
        i = G.clamp(i + r, 0, steps.length - 1);
      }
      G.ui.closePanel();
    },
    /* a later question from the packet's transfer cases; wording unchanged */
    async caseAsk(id) {
      const c = W().transferCases.find(x => x.id === id), Lsn = W().lessons[c.lessonId];
      const opts = c.offeredResponseIds.map(r => ({ id: r, t: Lsn.responses[r].label }));
      const k = await G.ui.ask(`<div class="step">A question for Daniel</div><div class="teach">${esc(c.prompt)}</div>`, opts);
      const ok = opts[k].id === c.expectedResponseId;
      await G.ui.ask(`<div class="step">${ok ? 'What Kareem taught' : 'What Kareem taught'}</div><div class="teach">${esc(c.feedback)}</div>${srcLine(c)}`, [{ t: 'Continue' }]);
      G.ui.closePanel();
      G.state.worship.cases[id] = { prompt: c.prompt, answer: opts[k].t + ' · ' + c.feedback, expected: ok, at: G.life.stamp() };
      G.life.event('worship', 'A later question about ' + c.lessonId + ': Daniel answered “' + opts[k].t + '”.', { lesson: c.lessonId }); G.life.mark('prayer');
      return opts[k].id;
    }
  };

  /* ---------- the familiar routines: short, quiet, no words shown ---------- */
  const slow = () => G.state && G.state.settings.motion;
  G.routine = {
    async wudu(a) {
      G.worshipNow = true; setTimeout(() => { G.worshipNow = false; }, 5200);
      G.ui.caption('Wudu, the way Kareem taught it.<small>Shown briefly. The full lesson stays in Prayer on the phone.</small>', 6000);
      const seq = slow() ? ['w_rest', 'w_hands', 'w_face', 'w_arms', 'w_head', 'w_feet', 'w_rest'] : ['w_rest', 'w_arms', 'w_rest'];
      for (const pz of seq) { a.pose = { name: pz, view: 'side' }; if (pz !== 'w_rest') G.world.fx.push({ kind: 'fly', spr: G.prop('drop'), x0: a.x + 12, y0: a.y - 4, x1: a.x + 9, y1: a.y + 6, t: 0, ms: 420, arc: 0 }); await G.wait(slow() ? 620 : 380); }
      a.pose = null; a.dir = 'right';
    },
    /* actors pray together, seen from behind. Daniel is among them. */
    async prayer(actors, name, units) {
      G.worshipNow = true; setTimeout(() => { G.worshipNow = false; }, 12500);
      G.ui.caption(`${name} · ${units} units<small>Shown briefly and without words. The full prayer is in Kareem’s lesson.</small>`, 12000);
      const seq = slow() ? [['stand', 600], ['raise', 550], ['stand', 1300], ['bow', 1200], ['stand', 700], ['prostrate', 1300], ['sit', 750], ['prostrate', 1300], ['sit', 1700], ['sitR', 750], ['sitL', 750]] : [['stand', 900], ['sit', 1500]];
      for (const [pz, ms] of seq) { for (const a of actors) a.pose = { name: pz, view: 'back' }; await G.wait(ms); }
      for (const a of actors) { a.pose = null; a.dir = 'up'; }
    }
  };
  G.propPainters.drop = function () { const p = new G.Pen(2, 3); p.r(0, 0, 2, 3, G.C.water1).p(0, 0, '#ffffff'); return { c: p.c, w: 2, h: 3, solid: null }; };
})();

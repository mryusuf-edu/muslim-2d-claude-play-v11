'use strict';
/* Doors. Daniel does not pass through a door by walking into it: he stops at it, the prompt says Enter (or Go out),
   and on E the door opens and he steps through. A shut door answers the same press with its reason, and the wait it offers.
   The two open ends of School Lane in Morocco (pass: true) are still walked through. Added 2026-11-27 at Yusuf's request.
   Each door warp gets:  door, face ('up' for a street door, 'down' for the door in a room's near wall),
                         stop [x,y,w,h] where his walking ends, step {x,y} where he stands to open it, in {x,y} where he steps to,
                         rects (the painted leaves that open), zone (the prompt). */
(function () {
  const W = G.world, pl = G.player;
  /* the painted leaves of a street door: recorded by the facade when it was drawn */
  function leaves(m, w) {
    const out = []; let base = 0;
    for (const e of m.props) if (e.doors) for (const d of e.doors) { const x = e.x + d.x, y = e.y + d.y; if (x < w.x + w.w + 2 && x + d.w > w.x - 2 && Math.abs(y + d.h - (w.y + 11)) < 10) { out.push({ k: d.k, x, y, w: d.w, h: d.h, col: d.col }); base = Math.max(base, e.base); } }
    return { rects: out, base: base + .1 };
  }
  G.doorsInit = function () {
    for (const id of Object.keys(W.maps)) {
      const m = W.maps[id];
      for (const w of m.warps) {
        if (w.pass || w.door) continue;
        const to = W.maps[w.to.map], out = !m.outdoor, cx = w.x + w.w / 2;
        w.door = true; w.face = out ? 'down' : 'up';
        if (out) { w.stop = [w.x, w.y, w.w, w.h]; w.step = { x: cx, y: w.y - 2 }; w.in = { x: cx, y: w.y + 6 }; w.rects = [{ k: 'gap', x: w.x + 1, y: w.y, w: w.w - 2, h: 8 }]; w.base = w.y - 40; }
        else { const l = leaves(m, w); w.stop = [w.x, w.y, w.w, 14]; w.step = { x: cx, y: w.y + 22 }; w.in = { x: cx, y: w.y + 9 }; w.rects = l.rects; w.base = l.base; }
        const label = w.to.map === m.id || !to ? 'The door' : (to.outdoor ? 'Go out · ' : 'Enter · ') + to.name;
        const z = out ? [w.x - 2, w.y - 14, w.w + 4, 14] : [w.x - 2, w.y, w.w + 4, 28];
        m.zones.push(w.zone = { kind: 'zone', door: w, face: w.face, x: z[0], y: z[1], w: z[2], h: z[3], fy: out ? w.y - 30 : w.y - 22, label, can: () => !w.when || w.when() || !!w.blocked, act: () => G.useDoor(w) });
      }
    }
  };
  const clearFx = () => { for (let i = W.fx.length - 1; i >= 0; i--) if (W.fx[i].kind === 'door') W.fx.splice(i, 1); };
  G.useDoor = async function (w) {
    const m = W.map; pl.dir = w.face;
    if (w.when && !w.when()) { if (w.blocked) await w.blocked(); return; }
    try {
      await pl.walkTo(w.step.x, w.step.y, { straight: true, dir: w.face, speed: 70 });
      pl.dir = w.face; pl.moving = false;
      await G.wait(90);
      G.sfx('door');
      if (w.rects.length) { W.fx.push({ kind: 'door', map: m.id, rects: w.rects, base: w.base, t: 0, ms: 60000, open: 300, sky: G.mix('#fff6dc', G.ambient(G.timeMin(), true), .55) }); await G.wait(340); }
      pl.zl = 40;
      await pl.walkTo(w.in.x, w.in.y, { straight: true, dir: w.face, speed: 46 });
      pl.moving = false;
      if (w.before) await w.before();
      await W.go(w.to.map, w.to.spot);
    } finally { pl.zl = 0; clearFx(); }
    if (w.after) await w.after();
  };
})();

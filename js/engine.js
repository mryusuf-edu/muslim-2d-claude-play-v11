'use strict';
/* World engine: maps, actors, camera, daylight, rendering. */
(function () {
  const T = 16, C = G.C;
  const cv = document.getElementById('world'), ctx = cv.getContext('2d');
  const ov = document.getElementById('overlay'), octx = ov.getContext('2d');
  let VW = 400, VH = 230, SCALE = 3, DPR = 1;
  let lightC = G.canvas(4, 4), lctx = lightC.getContext('2d');
  G.view = { get w() { return VW; }, get h() { return VH; }, get scale() { return SCALE; } };

  function resize() {
    const W = innerWidth, H = innerHeight;
    SCALE = G.clamp(Math.round(H / 232), 2, 8);
    if (W / SCALE < 300) SCALE = Math.max(2, Math.floor(W / 300));
    VW = Math.ceil(W / SCALE); VH = Math.ceil(H / SCALE);
    cv.width = VW; cv.height = VH; cv.style.width = VW * SCALE + 'px'; cv.style.height = VH * SCALE + 'px';
    ctx.imageSmoothingEnabled = false;
    DPR = Math.min(2, devicePixelRatio || 1);
    ov.width = Math.round(W * DPR); ov.height = Math.round(H * DPR); ov.style.width = W + 'px'; ov.style.height = H + 'px';
    lightC = G.canvas(VW, VH); lctx = lightC.getContext('2d');
    document.documentElement.style.setProperty('--scale', SCALE);
  }
  addEventListener('resize', resize); resize();

  /* ---------- collision grid, 4px cells ---------- */
  class Grid {
    constructor(tw, th) { this.tw = tw; this.th = th; this.cw = tw * 4; this.ch = th * 4; this.c = new Uint8Array(this.cw * this.ch).fill(1); }
    set(tx, ty, v) { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) this.cell(tx * 4 + i, ty * 4 + j, v); }
    cell(cx, cy, v) { if (cx < 0 || cy < 0 || cx >= this.cw || cy >= this.ch) return 1; if (v === undefined) return this.c[cy * this.cw + cx]; this.c[cy * this.cw + cx] = v; }
    rect(x, y, w, h, v) { const x0 = Math.floor(x / 4), y0 = Math.floor(y / 4), x1 = Math.ceil((x + w) / 4), y1 = Math.ceil((y + h) / 4); for (let cy = y0; cy < y1; cy++) for (let cx = x0; cx < x1; cx++) this.cell(cx, cy, v); }
    hit(x, y, w, h) { const x0 = Math.floor(x / 4), y0 = Math.floor(y / 4), x1 = Math.floor((x + w - .01) / 4), y1 = Math.floor((y + h - .01) / 4); for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (this.cell(cx, cy)) return true; return false; }
    tileFree(tx, ty) { if (tx < 0 || ty < 0 || tx >= this.tw || ty >= this.th) return false; return !this.hit(tx * 16 + 4, ty * 16 + 5, 8, 8); }
  }
  G.Grid = Grid;

  /* ---------- map ---------- */
  class GameMap {
    constructor(id, tw, th, o) {
      this.id = id; this.tw = tw; this.th = th; this.W = tw * T; this.H = th * T;
      Object.assign(this, { outdoor: true, name: id, bg: C.plum }, o || {});
      this.pen = new G.Pen(this.W, this.H); this.ground = this.pen.c;
      this.grid = new Grid(tw, th);
      this.props = []; this.warps = []; this.spots = {}; this.zones = []; this.wins = []; this.signs = []; this.water = []; this.over = []; this.lamps = [];
      this.rand = G.rng(o && o.seed || 1);
    }
    walk(tx, ty, tw, th) { for (let y = ty; y < ty + (th || 1); y++) for (let x = tx; x < tx + (tw || 1); x++) this.grid.set(x, y, 0); }
    block(tx, ty, tw, th) { for (let y = ty; y < ty + (th || 1); y++) for (let x = tx; x < tx + (tw || 1); x++) this.grid.set(x, y, 1); }
    /* place a prop so its bottom edge sits on the bottom of tile row ty */
    put(spr, tx, ty, o) {
      o = o || {};
      if (typeof spr === 'string') spr = G.prop(spr, o.opts);
      const x = Math.round(tx * T + (o.dx || 0)), y = Math.round((ty + 1) * T - spr.h + (o.dy || 0));
      const e = { kind: 'prop', spr, x, y, w: spr.w, h: spr.h, id: o.id, flat: spr.flat || o.flat, over: o.over, tall: spr.tall, hidden: !!o.hidden };
      e.base = o.base != null ? o.base : (spr.solid ? y + spr.solid[1] + spr.solid[3] : y + spr.h);
      if (spr.building) e.base = y + spr.h - 1;
      if (spr.solid && o.solid !== false) { e.sol = [x + spr.solid[0], y + spr.solid[1], spr.solid[2], spr.solid[3]]; if (!o.dyn) this.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], 1); else e.dyn = true; }
      if (spr.light) this.lamps.push({ x: x + spr.light.x, y: y + spr.light.y, r: spr.light.r, col: spr.light.col, night: true });
      if (spr.lights) e.lights = spr.lights;
      if (spr.doors) e.doors = spr.doors;
      if (spr.signs) for (const s of spr.signs) this.signs.push({ x: x + s.x, y: y + s.y, text: s.text, size: s.size, ink: s.ink, latin: s.latin, word: s.word });
      if (o.act) e.act = o.act;
      if (o.name) e.name = o.name;
      if (o.shadow === false) e.noShadow = true;
      (o.over ? this.over : this.props).push(e);
      if (o.id) this.spots['@' + o.id] = e;
      return e;
    }
    remove(e) { let i = this.props.indexOf(e); if (i >= 0) this.props.splice(i, 1); i = this.over.indexOf(e); if (i >= 0) this.over.splice(i, 1); if (e.sol && !e.dyn) this.grid.rect(e.sol[0], e.sol[1], e.sol[2], e.sol[3], 0); }
    setSprite(e, spr) { const bottom = e.y + e.h; e.spr = spr; e.w = spr.w; e.h = spr.h; e.y = bottom - spr.h; }
    spot(name, tx, ty, dir) { this.spots[name] = { x: tx * T + 8, y: ty * T + 11, dir: dir || 'down' }; return this.spots[name]; }
    warp(tx, ty, tw, th, to, o) { this.warps.push(Object.assign({ x: tx * T, y: ty * T, w: tw * T, h: th * T, to }, o || {})); }
    zone(tx, ty, tw, th, o) { const z = Object.assign({ kind: 'zone', x: tx * T, y: ty * T, w: tw * T, h: th * T }, o); this.zones.push(z); return z; }
  }
  G.GameMap = GameMap;

  /* ---------- A* on the 16px tile grid ----------
     v1.2: where open ground does not reach (a seat walled in by its own bench), the way may cross solid tiles within two, then four, tiles of
     either end, as few of them as it can. Before, such a walk was one straight line through whatever stood between: Ustadh Nabil went through
     the buildings to his bench in the courtyard every afternoon, and the dots of Where to? led Daniel into a wall. */
  G.findPath = function (map, sx, sy, gx, gy) {
    const r = way(map, sx, sy, gx, gy, 0) || way(map, sx, sy, gx, gy, 2) || way(map, sx, sy, gx, gy, 4); if (r) return r;
    const k = map.id + sx + sy + gx + gy; if (gx >= 0 && gy >= 0 && gx < map.W && gy < map.H && !noWay.has(k) && noWay.size < 200) { noWay.add(k); console.warn('no way on ' + map.id + ' from ' + Math.round(sx) + ',' + Math.round(sy) + ' to ' + Math.round(gx) + ',' + Math.round(gy)); }
    return [{ x: gx, y: gy }];
  };
  const noWay = new Set();
  function way(map, sx, sy, gx, gy, near) {
    const g = map.grid, W = map.tw, H = map.th;
    const s = [Math.floor(sx / T), Math.floor(sy / T)], e = [Math.floor(gx / T), Math.floor(gy / T)];
    const key = (x, y) => y * W + x;
    if (s[0] === e[0] && s[1] === e[1]) return [{ x: gx, y: gy }];
    const open = [s], came = new Map(), gs = new Map([[key(s[0], s[1]), 0]]), fs = new Map([[key(s[0], s[1]), 0]]);
    const end = (x, y) => (x === e[0] && y === e[1]) || (x === s[0] && y === s[1]), by = (x, y, q) => Math.max(Math.abs(x - q[0]), Math.abs(y - q[1])) <= near;
    const cost = (x, y) => end(x, y) || g.tileFree(x, y) ? 1 : near && (by(x, y, e) || by(x, y, s)) ? 12 : 0;   // 0: not to be crossed
    let guard = 0;
    while (open.length && guard++ < 6000) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (fs.get(key(open[i][0], open[i][1])) < fs.get(key(open[bi][0], open[bi][1]))) bi = i;
      const cur = open.splice(bi, 1)[0], ck = key(cur[0], cur[1]);
      if (cur[0] === e[0] && cur[1] === e[1]) {
        const out = [{ x: gx, y: gy }]; let k = ck;
        while (came.has(k)) { k = came.get(k); out.push({ x: (k % W) * T + 8, y: Math.floor(k / W) * T + 10 }); }
        out.pop(); return out.reverse();
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cur[0] + dx, ny = cur[1] + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const c = cost(nx, ny); if (!c) continue;
        const nk = key(nx, ny), ng = gs.get(ck) + c;
        if (ng < (gs.has(nk) ? gs.get(nk) : 1e9)) { came.set(nk, ck); gs.set(nk, ng); fs.set(nk, ng + Math.abs(nx - e[0]) + Math.abs(ny - e[1])); if (!open.some(o => o[0] === nx && o[1] === ny)) open.push([nx, ny]); }
      }
    }
    return null;
  }

  /* ---------- actors ---------- */
  class Actor {
    constructor(id, look, o) {
      o = o || {};
      this.kind = 'actor'; this.id = id; this.look = typeof look === 'string' ? G.looks[look] : look; this.x = o.x || 0; this.y = o.y || 0; this.dir = o.dir || 'down';
      this.map = o.map || null; this.speed = o.speed || 30; this.frame = 0; this.at = 0; this.moving = false; this.path = null; this.hidden = false;
      this.carry = null; this.pose = null; this.sit = null; this.hop = 0; this.emote = null; this.solid = o.solid !== false; this.name = o.name || null;
    }
    get sprite() {
      if (this.pose) return G.poseSprite(this.look, this.pose.name, this.pose.view);
      if (this.sit) return G.sitSprite(this.look, this.sit);
      const hi = G.carryHigh(this);
      return G.personSprite(this.look, this.dir, this.moving ? this.frame : 0, { carry: hi, hold: !!this.carry && !hi, arms: this.armsUp ? 'up' : '' });
    }
    setLook(look) { this.look = typeof look === 'string' ? G.looks[look] : look; }
    place(p, dir) { if (typeof p === 'string') p = G.world.map.spots[p]; this.x = p.x; this.y = p.y; if (dir || p.dir) this.dir = dir || p.dir; this.path = null; this.moving = false; return this; }
    face(d) { this.dir = d; return this; }
    faceTo(o) { const dx = o.x - this.x, dy = o.y - this.y; this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); return this; }
    stop() { this.path = null; this.moving = false; if (this._res) { const r = this._res; this._res = null; r(false); } }
    /* walk along the tile grid to a pixel point on this actor's current map */
    walkTo(x, y, o) {
      o = o || {};
      this.stop(); this.pose = null; this.sit = null;
      const map = G.world.maps[this.map] || G.world.map;
      if (!G.world.map || map !== G.world.map || o.instant || (G.replay && G.busy)) { this.x = x; this.y = y; if (o.dir) this.dir = o.dir; return Promise.resolve(true); }
      this.path = o.straight ? [{ x, y }] : G.findPath(map, this.x, this.y, x, y);
      this.moving = true; this._spd = o.speed || this.speed; this._dir = o.dir;
      return G.alive(new Promise(res => { this._res = res; }));
    }
    walkSpot(name, o) { const s = (G.world.maps[this.map] || G.world.map).spots[name]; if (!s) { console.warn('no spot', name); return Promise.resolve(false); } return this.walkTo(s.x, s.y, Object.assign({ dir: s.dir }, o)); }
    update(dt) {
      if (this.hop > 0) this.hop = Math.max(0, this.hop - dt * 5);
      if (!this.path) return;
      let left = this._spd * dt;
      while (left > 0 && this.path && this.path.length) {
        const p = this.path[0], dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy);
        if (d <= left) { this.x = p.x; this.y = p.y; this.path.shift(); left -= d; }
        else { this.x += dx / d * left; this.y += dy / d * left; left = 0; }
        if (d > .01) this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      }
      this.at += dt; this.frame = Math.floor(this.at * 7) % 4;
      if (!this.path.length) { this.path = null; this.moving = false; if (this._dir) this.dir = this._dir; const r = this._res; this._res = null; if (r) r(true); }
    }
  }
  G.Actor = Actor;

  /* ---------- world ---------- */
  const world = G.world = {
    maps: {}, map: null, actors: [], fx: [], cam: { x: 0, y: 0 }, focus: null, shake: 0, lift: false,
    add(map) { this.maps[map.id] = map; return map; },
    actor(id) { return this.actors.find(a => a.id === id); },
    spawn(id, look, mapId, spot, o) {
      let a = this.actor(id);
      if (!a) { a = new Actor(id, look, o); this.actors.push(a); }
      a.map = mapId; const s = typeof spot === 'string' ? this.maps[mapId].spots[spot] : spot;
      if (s) { a.x = s.x; a.y = s.y; a.dir = s.dir || a.dir; } else console.warn('spawn: no spot', spot, mapId);
      return a;
    },
    despawn(id) { const i = this.actors.findIndex(a => a.id === id); if (i >= 0) this.actors.splice(i, 1); },
    here(a) { return this.map && a.map === this.map.id && !a.hidden; },
    async go(mapId, spot, o) {
      o = o || {};
      const pl = G.player;
      if (!o.nofade) await G.ui.fade(true, o.slow ? 600 : 220);
      this.map = this.maps[mapId]; pl.map = mapId;
      const s = typeof spot === 'string' ? this.map.spots[spot] : spot;
      if (s) { pl.x = s.x; pl.y = s.y; pl.dir = s.dir || pl.dir; }
      pl.path = null; pl.moving = false;
      this.snapCam(); G.bus.emit('map', mapId); G.save();
      if (!o.nofade) await G.ui.fade(false, o.slow ? 600 : 220);
    },
    snapCam() { const t = this.camTarget(); this.cam.x = t.x; this.cam.y = t.y; },
    camTarget() {
      const m = this.map, pl = G.player; let fx = pl.x, fy = pl.y - 10;
      if (m.camBias && !this.focus) fy -= m.camBias;   // v1.2: a room whose back wall must stay readable looks a little upward
      if (m.camPull && !this.focus) { const q = m.camPull, d = Math.hypot(pl.x - q.x, pl.y - q.y), t = G.clamp((q.r - d) / (q.r * .3), 0, 1); fx = G.lerp(fx, q.x, q.k * t); fy = G.lerp(fy, q.y, q.k * t); }   // v1.2: near a landmark the view holds it and Daniel together
      if (this.focus) { fx = (fx + this.focus.x) / 2; fy = (fy + this.focus.y - 10) / 2; }
      let x = fx - VW / 2, y = fy - VH / 2;
      const pt = m.outdoor ? 0 : (m.padTop != null ? m.padTop : Math.ceil(54 / SCALE));   // v1.2: the top of a room is not drawn under the place chip
      x = m.W <= VW ? (m.W - VW) / 2 : G.clamp(x, 0, m.W - VW); y = m.H + pt <= VH ? (m.H - pt - VH) / 2 : G.clamp(y, -pt, m.H - VH);
      // v1.2: a room that says so (the library's shelf marks) keeps its marked part in view whenever that part and Daniel both fit
      if (m.keepView && m.keep && !this.focus && m.W > VW) for (const k of m.keep) { const a = Math.max(k.x + k.w - VW + 3, pl.x - VW + 14, 0), b = Math.min(k.x - 3, pl.x - 14, m.W - VW); if (k.w + 6 <= VW && a <= b) x = G.clamp(x, a, b); }
      if (this.lift) { const want = (pl.y - 10) - VH * .2; y = Math.max(y, Math.min(want, y + VH * .34)); } // keep the people above a tall panel
      return { x, y };
    },
    toScreen(x, y) { return { x: (x - this.cam.x) * SCALE, y: (y - this.cam.y) * SCALE }; }
  };

  /* ---------- player ---------- */
  const pl = G.player = new Actor('daniel', 'daniel', { speed: 62, solid: false });
  pl.isPlayer = true;
  function tryMove(dx, dy) {
    const m = world.map, hx = pl.x - 5, hy = pl.y - 5;
    const blocked = (nx, ny) => {
      if (m.grid.hit(nx, ny, 10, 6)) return true;
      for (const e of m.props) if (e.dyn && e.sol && !e.hidden && nx < e.sol[0] + e.sol[2] && nx + 10 > e.sol[0] && ny < e.sol[1] + e.sol[3] && ny + 6 > e.sol[1]) return true;
      // a door is not walked through: Daniel stops at it until he opens it (anyone already past the threshold may step back out)
      for (const w of m.warps) if (w.door) { const r = w.stop, inR = (ax, ay) => ax < r[0] + r[2] && ax + 10 > r[0] && ay < r[1] + r[3] && ay + 6 > r[1]; if (inR(nx, ny) && !inR(hx, hy)) return true; }
      for (const a of world.actors) if (a !== pl && a.solid && world.here(a) && !a.moving && Math.abs(a.x - (nx + 5)) < 8 && Math.abs(a.y - (ny + 5)) < 5) {
        if (Math.abs(a.x - pl.x) < 8 && Math.abs(a.y - pl.y) < 5) continue; // already overlapping: let the player out
        return true;
      }
      return false;
    };
    if (m.grid.hit(hx, hy, 10, 6)) { pl.x += dx; pl.y += dy; return; } // never trap the player inside furniture
    if (dx && !blocked(hx + dx, hy)) pl.x += dx;
    if (dy && !blocked(pl.x - 5, hy + dy)) pl.y += dy;
    else if (dy && !dx) { // walking straight at a doorway and clipping its edge: ease sideways into the opening
      const x0 = pl.x - 5;
      for (const k of [2, -2, 4, -4, 6, -6]) if (!blocked(x0 + k, hy + dy) && !blocked(x0 + Math.sign(k), hy)) { pl.x += Math.sign(k) * Math.min(1.2, Math.abs(dy) + .4); break; }
    }
  }
  function updatePlayer(dt) {
    if (pl.path) { pl.update(dt); return; }
    if (G.busy || G.ui.modal()) { pl.moving = false; return; }
    const a = G.input.axis();
    if (a.x || a.y) {
      const n = Math.hypot(a.x, a.y), sp = pl.speed * dt * (pl.carry ? .8 : 1);
      tryMove(a.x / n * sp, a.y / n * sp);
      if (a.y < 0 && !a.x) pl.dir = 'up'; else if (a.y > 0 && !a.x) pl.dir = 'down'; else if (a.x < 0) pl.dir = 'left'; else if (a.x > 0) pl.dir = 'right';
      pl.moving = true; pl.at += dt; pl.frame = Math.floor(pl.at * 8) % 4; pl.pose = null; pl.sit = null;
      pl.x = G.clamp(pl.x, 6, world.map.W - 6); pl.y = G.clamp(pl.y, 8, world.map.H - 2);
    } else pl.moving = false;
    // warps
    for (const w of world.map.warps) {
      if (w.door) continue; // opened with E (js/doors.js)
      if (pl.x >= w.x && pl.x < w.x + w.w && pl.y >= w.y && pl.y < w.y + w.h) {
        if (w.when && !w.when()) { if (w.blocked && !w._told) { w._told = true; G.run(async () => { await w.blocked(); pl.y += (w.pushY || 0); pl.x += (w.pushX || 0); setTimeout(() => { w._told = false; }, 600); }); } continue; }
        G.run(async () => { if (w.before) await w.before(); await world.go(w.to.map, w.to.spot); if (w.after) await w.after(); });
        break;
      }
    }
  }

  /* ---------- interaction ---------- */
  G.focusTarget = null;
  function findFocus() {
    if (G.busy || G.ui.modal()) return null;
    const m = world.map, fx = pl.x + (pl.dir === 'left' ? -9 : pl.dir === 'right' ? 9 : 0), fy = pl.y - 4 + (pl.dir === 'up' ? -9 : pl.dir === 'down' ? 8 : 0);
    let best = null, bd = 1e9;
    const consider = (t, cx, cy, reach, bias) => { const act = typeof t.act === 'function' ? t.act : null; if (!act) return; if (t.can && !t.can()) return; const d = G.dist(fx, fy, cx, cy) + (bias || 0); if (d < (reach || 20) && d < bd) { bd = d; best = { t, x: cx, y: cy }; } };
    // someone walking with Daniel gives way to whoever he has walked up to
    for (const a of world.actors) if (a !== pl && world.here(a) && a.act) consider(a, a.x, a.y - 6, 22, a.follower ? 12 : 0);
    // v1.2: someone passing behind him, or right beside him, does not take the prompt from the door he is facing (Amm Sayyid, between the two pots at Daniel’s door)
    const ahead = a => (pl.dir === 'up' ? pl.y - a.y : pl.dir === 'down' ? a.y - pl.y : pl.dir === 'left' ? pl.x - a.x : a.x - pl.x) > 3;
    const facingPerson = best && bd < 14 && ahead(best.t) ? best : null; // someone Daniel is squarely facing
    if (best) bd = Math.max(0, bd - 9); // a person in reach wins over furniture beside them
    for (const e of m.props) if (e.act && !e.hidden) { const cx = G.clamp(fx, e.x, e.x + e.w), cy = G.clamp(fy, e.y + e.h * .35, e.y + e.h); consider(e, cx, cy, e.reach || 14); if (best && best.t === e) { best.x = e.x + e.w / 2; best.y = e.y; } }
    if (!facingPerson) for (const z of m.zones) if (z.act && pl.x >= z.x - 2 && pl.x <= z.x + z.w + 2 && pl.y >= z.y - 2 && pl.y <= z.y + z.h + 4) { if (z.face && pl.dir !== z.face) continue; if (!z.can || z.can()) { best = { t: z, x: z.x + z.w / 2, y: z.fy != null ? z.fy : z.y }; bd = 0; } }
    return facingPerson || best;
  }
  G.busy = false;
  let runDepth = 0;
  /* ---------- scenes (v1.1) ----------
     A scene is everything between control leaving the player and coming back (one outermost G.run).
     - When it starts, the life is copied as it stands (the boundary). Any save made while the scene is running writes that copy,
       never the half-finished scene, together with the choices made so far. So nothing a scene gives (a wage, a point, a memory,
       a step of a rite) can be saved twice.
     - Coming back to such a save, the scene is started again from its boundary and the recorded choices are answered for the player
       at once (G.replay), so play resumes at the choice that was not yet answered. If the scene cannot be found again, the life is
       simply at the boundary, and the game says so.
     - o.live: a scene that owns the whole life at that moment (beginning a life, loading one) keeps saving the life as it is. */
  const entryKey = e => e ? e.k + ':' + (e.map || '') + ':' + (e.id != null ? e.id : '') + ':' + (e.i != null ? e.i : '') : '';
  function stampPos() { const st = G.state; if (st && G.player && world.map) { st.map = world.map.id; st.pos = { x: Math.round(G.player.x), y: Math.round(G.player.y), dir: G.player.dir }; } }
  function beginScene(o) {
    const entry = G.entryNext || null; G.entryNext = null;
    const sc = G.scene = { entry, live: !!(o && o.live) || !G.state, log: [], snap: null, lines: 0 };
    G.ui.lastLine = null;
    if (!sc.live) {
      const st = G.state, keep = st.resume; delete st.resume; stampPos();
      if (entry && entry.k === 'actor') { const a = world.actor(entry.id); if (a) entry.at = { x: Math.round(a.x), y: Math.round(a.y), dir: a.dir, map: a.map }; }
      sc.snap = JSON.stringify(st); if (keep) st.resume = keep;
    }
    const pr = G.pendingResume;
    if (pr) {
      G.pendingResume = null;
      if (!sc.live && entry && entryKey(entry) === entryKey(pr.entry) && pr.log) { if (pr.log.length) G.replay = { log: pr.log.slice(), i: 0, n: pr.log.length }; else if (pr.asked) G.ui.toast('life', 'Back where you saved', 'The scene starts here.'); }
      else if (!sc.live) G.resumeNote = 'boundary';
    }
  }
  function endScene() { const was = G.scene; G.scene = null; if (G.replay) G.endReplay('end'); if (was && G.resumeNote) { const n = G.resumeNote; G.resumeNote = null; if (n === 'boundary') G.ui.toast('life', 'Saved part-way through a scene', 'It started again from its beginning. Nothing was counted twice.'); } }
  /* the next recorded answer of the given kind while a scene is being brought back; null ends the replay */
  G.replayNext = function (kind) {
    const r = G.replay; if (!r) return null;
    const e = r.log[r.i];
    if (!e || e.t !== kind) { G.endReplay(e === undefined ? 'done' : 'differs'); return null; }
    r.i++; return e;
  };
  /* a line already heard before the save: passed over. The line that was on screen when the player left is shown again. */
  G.replayLine = function () {
    const r = G.replay; if (!r) return false;
    if (r.log[r.i] === 0) { r.i++; G.logInput(0); return true; }
    G.endReplay(r.log[r.i] === undefined ? 'done' : 'differs'); return false;
  };
  G.endReplay = function (why) {
    if (!G.replay) return; G.replay = null;
    world.snapCam && world.map && world.snapCam();
    if (G.ui._cap) { const c = G.ui._cap; G.ui._cap = null; G.ui.caption(c[0], c[1]); }
    if (why !== 'end') G.ui.toast('life', 'Back where you saved', why === 'differs' ? 'The scene has been brought back as far as it could be.' : 'The scene is at the point where you left it.');
  };
  G.logInput = function (e) { const sc = G.scene; if (sc && !sc.live) { sc.log.push(e); G.saveSoon(); } };
  /* leave the life being played: every scene still waiting on something ends without finishing */
  G.abortScenes = function () {
    G.epoch++; runDepth = 0; G.busy = false; G.scene = null; G.replay = null; G.pendingResume = null; G.resumeNote = null; G.entryNext = null;
    for (const a of world.actors) { a._res = null; a.path = null; a.moving = false; }
    world.focus = null; world.fx.length = 0; G.clockHold = false; world.lift = false;
    G.ui.clearTalk(); G.ui.closePanel(); G.input.clear();
  };
  /* run a scripted sequence: player control is suspended until it ends */
  G.run = async function (fn, o) {
    const ep = G.epoch;
    if (runDepth === 0) beginScene(o);
    runDepth++; G.busy = true; G.input.clear();
    try { return await fn(); }
    catch (err) { if (!(err instanceof G.Cancel)) { console.error(err); G.lastError = String(err && err.stack || err); } }
    finally { if (ep === G.epoch) { runDepth--; if (runDepth === 0) { endScene(); G.busy = false; world.focus = null; G.ui.clearTalk(); G.input.clear(); G.saveSoon(); G.sceneEndAt = performance.now(); } } }
  };
  /* start a scene from something in the world, remembering what it was so a save made inside it can find it again */
  G.runAt = function (t) {
    const m = world.map;
    G.entryNext = t.kind === 'actor' ? { k: 'actor', id: t.id, map: m.id } : t.kind === 'zone' ? { k: 'zone', map: m.id, i: m.zones.indexOf(t) } : { k: 'prop', map: m.id, id: t.id || null, i: m.props.indexOf(t) };
    G.lastRan = t;
    return G.run(() => t.act(t));
  };
  /* after a life is loaded: go back into the scene it was saved in */
  G.resumeScene = function () {
    const pr = G.pendingResume; if (!pr || !G.state) return;
    const e = pr.entry, m = world.map;
    if (!e || !pr.log) { G.pendingResume = null; if (pr.asked || (pr.log && pr.log.length)) G.ui.toast('life', 'Saved part-way through a scene', 'It starts again from its beginning. Nothing was counted twice.'); return; }
    if (e.k === 'trig') { setTimeout(() => { if (G.pendingResume === pr) { G.pendingResume = null; G.ui.toast('life', 'Saved part-way through a scene', 'It starts again from its beginning. Nothing was counted twice.'); } }, 3000); return; }
    let t = null;
    if (m && e.map === m.id) {
      if (e.k === 'actor') { t = world.actor(e.id); if (t && e.at && e.at.map === m.id && !t.mount) { t.stop && t.stop(); t.x = e.at.x; t.y = e.at.y; t.dir = e.at.dir; t.map = e.at.map; } if (t && (!world.here(t) || !t.act)) t = null; }
      else if (e.k === 'zone') t = m.zones[e.i] || null;
      else if (e.k === 'prop') { t = m.props[e.i] || null; if (t && (t.id || null) !== e.id) t = m.props.find(x => x.id && x.id === e.id) || null; }
      if (t && (typeof t.act !== 'function' || (t.can && !t.can()))) t = null;
    }
    if (e.k === 'do' && G.resumers && G.resumers[e.id]) { G.entryNext = { k: 'do', id: e.id }; G.run(() => G.resumers[e.id]()); return; }
    if (!t) { G.pendingResume = null; G.ui.toast('life', 'Saved part-way through a scene', 'It starts again from its beginning. Nothing was counted twice.'); return; }
    G.runAt(t);
  };
  G.resumers = {};

  /* ---------- effects ---------- */
  G.fxFly = function (spr, from, to, ms, arc) { // hand-off: an item travels from one person to another
    if (typeof spr === 'string') spr = G.prop(spr);
    if (G.replay) return Promise.resolve();
    return G.alive(new Promise(res => { world.fx.push({ kind: 'fly', spr, x0: from.x, y0: from.y - 14, x1: to.x, y1: to.y - 14, t: 0, ms: ms || 520, arc: arc == null ? 10 : arc, res }); }));
  };
  G.fxText = function (text, at, col) { world.fx.push({ kind: 'text', text, x: at.x, y: at.y - 30, t: 0, ms: 1900, col: col || '#ffe391' }); };
  G.fxRing = function (at, col, r) { world.fx.push({ kind: 'ring', x: at.x, y: at.y, t: 0, ms: 1400, col: col || 'rgba(255,255,255,.8)', r: r || 60 }); };
  G.emote = function (a, kind, ms) { a.emote = { kind, t: 0, ms: ms || 1500 }; };
  const EMO = {
    '!': ['.aa.', '.aa.', '.aa.', '....', '.aa.'], '…': ['.....', '.....', 'a.a.a'], 'warm': ['a.a.a', '.aba.', 'abbba', '.aba.', 'a.a.a'], 'note': ['aaaa', 'a..a', 'a..a', 'aaaa'], 'drop': ['.a.', '.a.', 'aba', 'aba', '.a.'], '?': ['.aa.', 'a..a', '..a.', '....', '..a.'], 'z': ['aaaa', '..a.', '.a..', 'aaaa']
  };

  /* ---------- v1.2: what is carried, and where ----------
     Until v1.1 everything Daniel carried was drawn above his head. A box, a chair, a book, a ball, an envelope are now held at the
     chest, in front of him or at his leading side. Only something large, or a child on his shoulders, is still drawn above. */
  G.carrySprite = e => { const c = e.carry; return typeof c === 'string' ? G.prop(c) : typeof c === 'function' ? c(e) : c; };
  G.carryHigh = e => { const c = e.carry; if (!c) return false; if (typeof c === 'function') return true; const q = G.carrySprite(e); return !!(q.over || q.w > 22 || q.h > 18); };
  function drawCarry(e, before) {
    const cs = G.carrySprite(e), bob = (e.moving && e.frame % 2) ? 1 : 0, mnt = e.mount ? 8 : 0, hop = Math.round(Math.sin(e.hop * Math.PI) * 4);
    if (G.carryHigh(e)) { if (!before) drawSprite(cs.c, e.x - cs.w / 2 - 1, e.y - 26 - cs.h + (cs.dy || 0) + bob - mnt + (26 - G.lookH(e.look))); return; }
    if ((e.dir === 'up' && !e.sit) !== !!before) return;
    const H = G.lookH(e.look), cy = e.sit ? e.y - 11 : e.y - Math.round(H * .44) - hop, side = e.dir === 'left' || e.dir === 'right';
    const x = side && !e.sit ? (e.dir === 'right' ? e.x + 2 : e.x - 4 - cs.w) : e.dir === 'up' && !e.sit ? e.x + 1 : e.x - cs.w / 2 - 1;   // seen from behind, it shows at his right side
    drawSprite(cs.c, x, cy - Math.round(cs.h / 2) + bob - mnt);
  }
  /* something on wheels pushed ahead (a bassinet) */
  function drawPush(e, before) {
    const q = e.push, up = e.dir === 'up'; if (up !== !!before) return;
    const x = e.dir === 'right' ? e.x + 7 : e.dir === 'left' ? e.x - 7 - q.w : e.x - q.w / 2, y = e.dir === 'down' ? e.y + 8 - q.h + 8 : up ? e.y - 10 - q.h + 8 : e.y - q.h + 2;
    drawSprite(q.c, x, y);
  }

  /* ---------- daylight ---------- */
  const KEYS = [[0, '#39447e'], [270, '#39447e'], [330, '#8279b3'], [372, '#ffc49c'], [440, '#fff0d8'], [600, '#ffffff'], [900, '#fff8e8'], [1010, '#ffe6b8'], [1075, '#ffa878'], [1118, '#a184c2'], [1175, '#4d5798'], [1440, '#39447e']];
  G.ambient = function (min, outdoor) {
    min = ((min % 1440) + 1440) % 1440;
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= min) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = G.clamp((min - a[0]) / (b[0] - a[0] || 1), 0, 1);
    let col = G.mix(a[1], b[1], t);
    if (!outdoor) { const n = G.nightness(min); col = G.mix(G.mix(col, '#ecdcc4', .5), '#c2ae9f', n * .5); }   // v1.2: a room at night is lamplit, not nearly black (was .45, '#8f7a86', .55)
    return col;
  };
  G.nightness = function (min) { min = ((min % 1440) + 1440) % 1440; if (min >= 1175 || min <= 300) return 1; if (min > 1075) return (min - 1075) / 100; if (min < 372) return 1 - (min - 300) / 72; return 0; };
  G.sun = function (min) {
    const rise = 372, set = 1088; min = ((min % 1440) + 1440) % 1440;
    if (min < rise || min > set) return { day: false, elev: 0, az: 0 };
    const t = (min - rise) / (set - rise);
    return { day: true, elev: Math.sin(t * Math.PI), az: t * 2 - 1 };
  };
  G.timeMin = () => G.state ? G.state.clock.min : 720;

  /* ---------- render ---------- */
  function drawSprite(c, x, y) { ctx.drawImage(c, Math.round(x - world.cam.x), Math.round(y - world.cam.y)); }
  const silCache = new WeakMap();
  function sil(c) { let s = silCache.get(c); if (!s) { s = G.silhouette(c, '#2a1a2e'); silCache.set(c, s); } return s; }
  function shadowOf(c, bx, by, sun, tall) {
    const len = G.clamp(.42 / Math.max(sun.elev, .26), .42, 1.5), vx = -sun.az * len * .9, vy = -.28 * len;
    ctx.save(); ctx.globalAlpha = .2 * G.clamp(sun.elev * 2.4, 0, 1);
    ctx.setTransform(1, 0, -vx, -vy, Math.round(bx - world.cam.x), Math.round(by - world.cam.y));
    ctx.drawImage(sil(c), -Math.round(c.width / 2), -c.height);
    ctx.restore();
  }
  function render(dt, time) {
    const m = world.map; if (!m) return;
    const cam = world.cam, min = G.timeMin();
    ctx.fillStyle = m.bg; ctx.fillRect(0, 0, VW, VH);
    ctx.drawImage(m.ground, Math.round(-cam.x), Math.round(-cam.y));
    if (m.water.length) { const fr = G.ground.waterFrames()[Math.floor(time / 380) % 4]; const pat = ctx.createPattern(fr, 'repeat'); ctx.save(); ctx.translate(Math.round(-cam.x), Math.round(-cam.y)); ctx.fillStyle = pat; for (const w of m.water) ctx.fillRect(w.x, w.y, w.w, w.h); ctx.restore(); for (const w of m.water) if (w.edge) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(Math.round(w.x - cam.x), Math.round(w.y - cam.y), w.w, 1); } }
    // flat props
    const list = [];
    for (const e of m.props) { if (e.hidden) continue; if (e.x + e.w < cam.x - 8 || e.x > cam.x + VW + 8 || e.y + e.h < cam.y - 8 || e.y > cam.y + VH + 40) continue; if (e.flat) drawSprite(e.spr.c, e.x, e.y); else list.push(e); }
    for (const a of world.actors) if (world.here(a)) list.push(a);
    if (!pl.hidden) list.push(pl);
    const sun = G.sun(min);
    // shadows
    if (m.outdoor && sun.day) {
      for (const e of list) {
        if (e.kind === 'actor') shadowOf(e.sprite, e.x, e.y + 1, sun);
        else if (!e.spr.building && !e.noShadow && e.sol) shadowOf(e.spr.c, e.x + e.w / 2, e.y + e.h - 1, sun);
      }
    } else for (const e of list) if (e.kind === 'actor' && !e.pose) { ctx.fillStyle = 'rgba(42,26,46,.22)'; ctx.fillRect(Math.round(e.x - 5 - cam.x), Math.round(e.y - 1 - cam.y), 10, 3); }
    for (const f of world.fx) if (f.kind === 'door' && f.map === m.id) list.push({ kind: 'fx', base: f.base, f });
    list.sort((a, b) => (a.kind === 'actor' ? a.y + (a.zl || 0) : a.base) - (b.kind === 'actor' ? b.y + (b.zl || 0) : b.base));
    for (const e of list) {
      if (e.kind === 'fx') { drawDoor(e.f, cam); continue; }
      if (e.kind === 'actor') {
        if (e.mount) drawSprite(e.mount.c, e.x - e.mount.w / 2 - 1, e.y - e.mount.h + 4);
        if (e.carry) drawCarry(e, true); if (e.push) drawPush(e, true);
        const s = e.sprite, ox = e.pose && e.pose.view === 'side' ? (e.pose.flip ? -s.width + 15 : -15) : -Math.round(s.width / 2), oy = -s.height + 2 - Math.round(Math.sin(e.hop * Math.PI) * 4) - (e.mount ? 8 : 0);
        if (e.pose && e.pose.flip) { ctx.save(); ctx.translate(Math.round(e.x - cam.x), Math.round(e.y + oy - cam.y)); ctx.scale(-1, 1); ctx.drawImage(s, -15, 0); ctx.restore(); }
        else if (e.alpha != null) { ctx.globalAlpha = e.alpha; drawSprite(s, e.x + ox, e.y + oy); ctx.globalAlpha = 1; }
        else drawSprite(s, e.x + ox, e.y + oy);
        if (e.carry) drawCarry(e, false); if (e.push) drawPush(e, false);
        if (e.emote) { const em = EMO[e.emote.kind]; e.emote.t += dt * 1000; if (em) { const bx = Math.round(e.x - cam.x) - 5, by = Math.round(e.y - cam.y) - 40 - Math.round(Math.min(1, e.emote.t / 160) * 3); ctx.fillStyle = C.ink; ctx.fillRect(bx - 2, by - 2, 13, 11); ctx.fillStyle = C.cream; ctx.fillRect(bx - 1, by - 1, 11, 9); for (let j = 0; j < em.length; j++) for (let i = 0; i < em[j].length; i++) { const ch = em[j][i]; if (ch !== '.') { ctx.fillStyle = ch === 'b' ? C.gold1 : (e.emote.kind === 'warm' ? C.gold3 : e.emote.kind === 'drop' ? C.blue3 : C.ink); ctx.fillRect(bx + 2 + i + (5 - em[j].length) / 2 | 0, by + 1 + j, 1, 1); } } } if (e.emote.t > e.emote.ms) e.emote = null; }
      } else drawSprite(e.spr.c, e.x - 1, e.y - 1);
    }
    for (const e of m.over) if (!e.hidden) drawSprite(e.spr.c, e.x - 1, e.y - 1);
    // pixel fx
    for (const f of world.fx) if (f.kind === 'fly') { const t = Math.min(1, f.t / f.ms), k = t * t * (3 - 2 * t); drawSprite(f.spr.c, G.lerp(f.x0, f.x1, k) - f.spr.w / 2, G.lerp(f.y0, f.y1, k) - Math.sin(t * Math.PI) * f.arc - f.spr.h / 2); }
    if (m.draw) m.draw(ctx, cam, time);

    // ---- light buffer ----
    const amb = G.ambient(min, m.outdoor), night = G.nightness(min);
    lctx.globalCompositeOperation = 'source-over'; lctx.fillStyle = m.fixedAmbient || amb; lctx.fillRect(0, 0, VW, VH);
    lctx.globalCompositeOperation = 'lighter';
    const patches = [];
    if (!m.outdoor && sun.day) {
      for (const w of m.wins) {
        const fa = w.face === 'E' ? -1 : w.face === 'W' ? 1 : 0, rel = sun.az - fa;
        let k = w.face === 'S' ? G.clamp(1.15 - Math.abs(rel) * 1.2, 0, 1) : G.clamp(1.2 - Math.abs(rel) * 1.1, 0, 1);
        k *= G.clamp(sun.elev * 3, 0, 1); if (k <= .02) continue;
        const dy = w.up ? -1 : 1, len = 16 + (1 - sun.elev) * 34, skew = G.clamp(rel, -1.2, 1.2) * (w.up ? .7 : -.7);
        const x0 = w.x - cam.x, y0 = w.floorY - cam.y + dy;
        patches.push({ pts: [[x0 + skew * 4, y0], [x0 + w.w + skew * 4, y0], [x0 + w.w + skew * (len + 4), y0 + len * dy], [x0 + skew * (len + 4), y0 + len * dy]], k, warm: 1 - sun.elev });
      }
      for (const pch of patches) { lctx.fillStyle = `rgba(255,${Math.round(238 - pch.warm * 40)},${Math.round(200 - pch.warm * 80)},${.62 * pch.k})`; lctx.beginPath(); pch.pts.forEach((q, i) => i ? lctx.lineTo(q[0], q[1]) : lctx.moveTo(q[0], q[1])); lctx.fill(); }
    }
    if (night > 0.02 || !m.outdoor) {
      for (const L of m.lamps) { if (L.night && night < .05) continue; const k = L.night ? night : (L.always ? 1 : Math.max(.25, night)); const s = G.lightSprite(L.r, L.col); lctx.globalAlpha = k * (L.a || 1) * (L.flicker ? .92 + Math.sin(time / 90 + L.x) * .08 : 1); lctx.drawImage(s, Math.round(L.x - cam.x - L.r), Math.round(L.y - cam.y - L.r)); }
      lctx.globalAlpha = 1;
      if (night > .05) for (const e of list) if (e.lights) for (const l of e.lights) { if (!l.lit || !litNow(e, l, min)) continue; const r = l.shop ? 46 : l.lamp ? 40 : 22, s = G.lightSprite(r, l.warm ? 'rgba(255,170,90,.9)' : 'rgba(255,214,150,.8)'); lctx.globalAlpha = night * (l.shop ? .95 : .6); lctx.drawImage(s, Math.round(e.x + l.x + l.w / 2 - cam.x - r), Math.round(e.y + l.y + l.h - cam.y - r + (l.shop ? 10 : 0))); }
      lctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lightC, 0, 0); ctx.globalCompositeOperation = 'source-over';
    // emissive: lit windows at night, warm sun patches by day
    if (night > .05) { for (const e of list) if (e.lights) for (const l of e.lights) { if (!l.lit || l.soft || !litNow(e, l, min)) continue; ctx.globalAlpha = night; ctx.fillStyle = '#ffd98a'; ctx.fillRect(Math.round(e.x + l.x - cam.x), Math.round(e.y + l.y - cam.y), l.w, l.h); ctx.fillStyle = '#fff3c4'; ctx.fillRect(Math.round(e.x + l.x - cam.x), Math.round(e.y + l.y - cam.y), l.w, 2); } ctx.globalAlpha = 1; }
    if (patches.length) { ctx.globalCompositeOperation = 'screen'; for (const pch of patches) { ctx.fillStyle = `rgba(255,${Math.round(200 - pch.warm * 50)},${Math.round(120 - pch.warm * 50)},${.3 * pch.k})`; ctx.beginPath(); pch.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; }
    if (!m.outdoor) { // window glass follows the sky
      if (m.fixedSky !== undefined) { if (m.fixedSky) { ctx.globalAlpha = .85; ctx.fillStyle = m.fixedSky; for (const w of m.wins) ctx.fillRect(Math.round(w.x - cam.x), Math.round(w.y - cam.y), w.w, w.h); } }   // v1.2: a room outside the day's clock (a memory) says what its window shows
      else for (const w of m.wins) { const sky = night > .6 ? '#243056' : G.mix('#bfe3f0', G.ambient(min, true), .6); ctx.globalAlpha = night > .05 ? .82 * night : (min > 1000 ? .35 : 0); if (ctx.globalAlpha > 0) { ctx.fillStyle = night > .05 ? '#243056' : sky; ctx.fillRect(Math.round(w.x - cam.x), Math.round(w.y - cam.y), w.w, w.h); } }
      ctx.globalAlpha = 1;
    }
    renderOverlay(dt, time, night);
  }
  /* a door opening: the leaves swing in from the middle seam (a glass door from its handle); a door in a room's near wall lets the outside light in */
  function drawDoor(f, cam) {
    const k0 = Math.min(1, f.t / f.open), k = k0 * k0 * (3 - 2 * k0);
    for (const d of f.rects) {
      const X = Math.round(d.x - cam.x), Y = Math.round(d.y - cam.y);
      if (d.k === 'gap') { const ow = Math.round(d.w / 2 * k); if (!ow) continue; const cx = X + d.w / 2; ctx.fillStyle = f.sky; ctx.fillRect(cx - ow, Y, ow * 2, d.h); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(cx - ow, Y, ow * 2, 1); ctx.fillStyle = C.wood4; ctx.fillRect(cx - ow - 1, Y, 1, d.h); ctx.fillRect(cx + ow, Y, 1, d.h); continue; }
      const col = d.col || C.wood3, lt = G.lt(col, .3), dkc = G.dk(col, .45);
      if (d.k === 'glass') { const ow = Math.round((d.w - 3) * k); if (!ow) continue; const x0 = X + d.w - ow; ctx.fillStyle = '#33262f'; ctx.fillRect(x0, Y, ow, d.h); ctx.fillStyle = 'rgba(255,214,150,.28)'; ctx.fillRect(x0, Y + d.h - 5, ow, 5); ctx.fillStyle = dkc; ctx.fillRect(x0 - 2, Y, 2, d.h); ctx.fillStyle = lt; ctx.fillRect(x0 - 3, Y, 1, d.h); }
      else if (d.k === 'wood' || d.k === 'arch') { const ow = Math.round((d.w / 2 - 2) * k); if (!ow) continue; const cx = X + d.w / 2; ctx.fillStyle = '#33262f'; ctx.fillRect(cx - ow, Y, ow * 2, d.h); ctx.fillStyle = 'rgba(255,214,150,.28)'; ctx.fillRect(cx - ow, Y + d.h - 5, ow * 2, 5); ctx.fillStyle = dkc; ctx.fillRect(cx - ow - 1, Y, 1, d.h); ctx.fillRect(cx + ow, Y, 1, d.h); ctx.fillStyle = lt; ctx.fillRect(cx - ow - 2, Y, 1, d.h); ctx.fillRect(cx + ow + 1, Y, 1, d.h); }
    }
  }
  function litNow(e, l, min) { const h = ((e.x * 7 + l.x * 13 + l.y * 3) | 0) % 10; if (l.shop) return min < 1320 && min > 330; if (min > 1380 || min < 300) return h < 2; return h < 7; }

  /* crisp layer: Arabic sign lettering, floating amounts, lead markers */
  function renderOverlay(dt, time, night) {
    const m = world.map, cam = world.cam, k = SCALE * DPR;
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, ov.width, ov.height);
    octx.textAlign = 'center'; octx.textBaseline = 'middle';
    for (const s of m.signs) {
      if (s.when && !s.when()) continue;
      const x = (s.x - cam.x) * k, y = (s.y - cam.y) * k;
      if (x < -200 || y < -100 || x > ov.width + 200 || y > ov.height + 100) continue;
      octx.fillStyle = s.ink || C.ink; octx.globalAlpha = 1 - night * .35;
      if (s.latin) { octx.direction = 'ltr'; octx.font = `700 ${Math.round((s.size || 8) * k)}px "Avenir Next","Trebuchet MS",sans-serif`; }
      else { octx.direction = 'rtl'; octx.font = `${Math.round((s.size || 9) * k)}px "Geeza Pro","Noto Naskh Arabic","Amiri","Arial",serif`; }
      octx.fillText(s.text, x, y + (s.latin ? 0 : -1 * k));
    }
    octx.globalAlpha = 1; octx.direction = 'ltr';
    for (const f of world.fx) {
      if (f.kind === 'text') { const t = f.t / f.ms, x = (f.x - cam.x) * k, y = (f.y - cam.y - t * 16) * k; octx.globalAlpha = t > .75 ? (1 - t) * 4 : 1; octx.font = `800 ${Math.round(9 * k)}px "Avenir Next","Trebuchet MS",sans-serif`; octx.lineWidth = 3 * DPR; octx.strokeStyle = C.ink; octx.strokeText(f.text, x, y); octx.fillStyle = f.col; octx.fillText(f.text, x, y); octx.globalAlpha = 1; }
      else if (f.kind === 'ring') { const t = f.t / f.ms; octx.globalAlpha = (1 - t) * .8; octx.strokeStyle = f.col; octx.lineWidth = 2 * DPR; for (let i = 0; i < 3; i++) { const r = Math.max(0, (t - i * .12)) * f.r * k; if (r > 0) { octx.beginPath(); octx.arc((f.x - cam.x) * k, (f.y - cam.y) * k, r, Math.PI * 1.1, Math.PI * 1.9); octx.stroke(); } } octx.globalAlpha = 1; }
    }
    // v1.2: the tag's clock starts when he can be seen. A card or a page over the scene holds it (it used to run out under the age card).
    if (pl.tagUntil && (pl.hidden || G.ui.modal())) pl.tagUntil = Math.max(pl.tagUntil, performance.now() + (pl.tagMs || 2600));
    if (pl.tagUntil && !pl.hidden && !G.ui.modal()) {
      const left = pl.tagUntil - performance.now();
      if (left <= 0) pl.tagUntil = 0;
      else { const x = (pl.x - cam.x) * k, y = (pl.y - cam.y - G.lookH(pl.look) - 9 + Math.sin(time / 260) * 1.2) * k, fs = Math.round(6.2 * k), t = 'Daniel';
        octx.globalAlpha = Math.min(1, left / 400); octx.font = `800 ${fs}px "Avenir Next","Trebuchet MS",sans-serif`; const w = octx.measureText(t).width + 5 * k, h = fs + 2.4 * k;
        octx.fillStyle = C.ink; octx.fillRect(x - w / 2 - DPR, y - h / 2 - DPR, w + 2 * DPR, h + 2 * DPR); octx.fillStyle = '#ffe08a'; octx.fillRect(x - w / 2, y - h / 2, w, h);
        octx.beginPath(); octx.moveTo(x - 2.4 * k, y + h / 2); octx.lineTo(x + 2.4 * k, y + h / 2); octx.lineTo(x, y + h / 2 + 2.6 * k); octx.closePath(); octx.fill();
        octx.fillStyle = C.ink; octx.fillText(t, x, y + .3 * k); octx.globalAlpha = 1; }
    }
    // lead markers. v1.1 (child review): larger, with a pulse on the main one; off screen, an arrow at the edge points the way
    if (G.state && G.state.settings.markers && G.leads && !G.ui.modal() && !G.busy) {
      // Where to? (Q): a moving trail of dots from Daniel to the step on the line, for a few seconds
      const wy = G.wayPath && G.wayPath();
      if (wy && wy.map === m.id && wy.pts.length) {
        const off = (time / 45) % 10; let carry = off, px0 = wy.pts[0].x, py0 = wy.pts[0].y;
        octx.fillStyle = '#7fe0c0'; octx.strokeStyle = C.ink; octx.lineWidth = 1.2 * DPR; octx.globalAlpha = Math.min(1, (wy.until - performance.now()) / 600);
        for (let i = 1; i < wy.pts.length; i++) {
          const p = wy.pts[i], dx = p.x - px0, dy = p.y - py0, len = Math.hypot(dx, dy);
          for (let d = carry; d < len; d += 10) { const wx = px0 + dx * d / len, wy2 = py0 + dy * d / len - 4; octx.beginPath(); octx.arc((wx - cam.x) * k, (wy2 - cam.y) * k, 1.9 * k, 0, Math.PI * 2); octx.fill(); octx.stroke(); }
          carry = ((carry - len) % 10 + 10) % 10; px0 = p.x; py0 = p.y;
        }
        octx.globalAlpha = 1;
      }
      for (const L of G.leads()) {
        if (!L.at || L.at.map !== m.id) continue;
        const bob = Math.sin(time / 300) * 2, x = (L.at.x - cam.x), y = (L.at.y - cam.y - (L.at.h || 34) + bob);
        const inside = x > 8 && x < VW - 8 && y > 14 && y < VH - 14;
        const px = G.clamp(x, 12, VW - 12) * k, py = G.clamp(y, 18, VH - 24) * k, r = (L.main ? 6 : 4.5) * k, col = L.main ? '#7fe0c0' : '#ffd96a';
        octx.save(); octx.translate(px, py);
        if (inside) {
          if (L.main) { const t = (time % 1400) / 1400; octx.globalAlpha = (1 - t) * .7; octx.beginPath(); octx.arc(0, 0, r * (1.1 + t * 1.3), 0, Math.PI * 2); octx.lineWidth = 2 * DPR; octx.strokeStyle = col; octx.stroke(); octx.globalAlpha = 1; }
          octx.beginPath(); octx.moveTo(0, -r); octx.lineTo(r * .8, 0); octx.lineTo(0, r); octx.lineTo(-r * .8, 0); octx.closePath();
        } else {
          octx.rotate(Math.atan2(y - VH / 2, x - VW / 2));
          octx.beginPath(); octx.moveTo(r * 1.3, 0); octx.lineTo(-r * .7, -r * .9); octx.lineTo(-r * .3, 0); octx.lineTo(-r * .7, r * .9); octx.closePath();
        }
        octx.fillStyle = col; octx.fill(); octx.lineWidth = 1.5 * DPR; octx.strokeStyle = C.ink; octx.stroke(); octx.restore();
      }
    }
  }

  /* ---------- main loop ---------- */
  let last = 0, running = false;
  G.paused = false; G.timeRate = 1;
  function frame(time) {
    const dt = Math.min(.05, (time - last) / 1000 || 0); last = time;
    if (running && world.map) {
      if (!G.paused) {
        if (G.state) { G.state.playMs += dt * 1000; if (!G.clockHold && !(G.clockIdle && G.clockIdle())) { G.state.clock.min += dt * G.timeRate; if (G.state.clock.min >= 1440) { G.state.clock.min -= 1440; if (G.CHAPTERS[G.state.chapter].days) G.state.clock.day++; G.bus.emit('newday'); } } }
        updatePlayer(dt);
        for (const a of world.actors) if (a !== pl) {
          // someone walking past stops for a moment when Daniel comes close, so he can be spoken to
          if (!G.busy && a.act && !a.noYield && a.path && !a.mount && a.map === world.map.id && Math.abs(a.x - pl.x) < 22 && Math.abs(a.y - pl.y) < 22 && (a._yield = (a._yield || 0) + dt) < 5) { a.moving = false; continue; }
          if (a._yield && (Math.abs(a.x - pl.x) >= 30 || Math.abs(a.y - pl.y) >= 30)) a._yield = 0;
          if (a.path) a.moving = true;
          a.update(dt);
        }
        for (let i = world.fx.length - 1; i >= 0; i--) { const f = world.fx[i]; f.t += dt * 1000; if (f.t >= f.ms) { world.fx.splice(i, 1); if (f.res) f.res(); } }
        const t = world.camTarget(); world.cam.x = G.lerp(world.cam.x, t.x, Math.min(1, dt * 7)); world.cam.y = G.lerp(world.cam.y, t.y, Math.min(1, dt * 7));
        if (Math.abs(world.cam.x - t.x) < .3) world.cam.x = t.x; if (Math.abs(world.cam.y - t.y) < .3) world.cam.y = t.y;
        G.focusTarget = findFocus();
        // E pressed again within a moment of the same person's or thing's scene ending is the press that closed its last line, or a mash: it does not start that scene over
        if (G.focusTarget && G.input.take('act')) { const t2 = G.focusTarget.t; G.focusTarget = null; if (!(t2 === G.lastRan && performance.now() - (G.sceneEndAt || -1e9) < 300)) { G.sfx && G.sfx('tap'); G.runAt(t2); } }
        if (G.tick) G.tick(dt, time);
      }
      render(dt, time);
      G.ui.frame(dt, time);
    }
    G.input.endFrame();
    requestAnimationFrame(frame);
  }
  G.start = function () { running = true; };
  G.stop = function () { running = false; };
  requestAnimationFrame(frame);
  G.screenshotWorld = () => cv.toDataURL('image/png');
})();

'use strict';
/* Faceless pixel people. No eyes, nose or mouth are ever drawn: people are told apart by
   silhouette, headwear, clothing, posture and movement. */
(function () {
  const C = G.C, Pen = G.Pen;
  const SK = C.skin;

  /* look: {skin, size, hair:{c,style}, hat:{t,c,c2}, beard, top:{t,c}, apron, bottom, shoes, bag, vest, sash} */
  function dims(size) {
    if (size === 'tot') return { oy: 10, torso: 4, legs: 2 };
    if (size === 'small') return { oy: 8, torso: 4, legs: 2 };   // v1.2: Daniel at six
    if (size === 'child') return { oy: 6, torso: 5, legs: 3 };
    if (size === 'kid') return { oy: 4, torso: 6, legs: 4 };     // v1.2: Daniel at ten
    if (size === 'teen') return { oy: 1, torso: 8, legs: 5 };    // v1.2: a year off full height (was oy 2, torso 7)
    return { oy: 0, torso: 8, legs: 5 };
  }

  G.lookH = L => 26 - dims(L && L.size).oy;   // how tall a figure stands, in pixels
  function drawHead(p, L, view, ox, oy) {
    const skin = SK[L.skin], sk2 = G.dk(skin, .18);
    const hair = L.hair || { c: '#2a2024', style: 'short' }, hc = hair.c, hc2 = G.dk(hc, .25);
    // head block 8x8 at (ox+4, oy+3)
    const hx = ox + 4, hy = oy + 3;
    p.r(hx, hy + 1, 8, 6, skin).r(hx + 1, hy, 6, 8, skin);
    if (view !== 'up') { p.vl(hx + 7, hy + 1, 6, sk2).hl(hx + 1, hy + 7, 6, sk2); }
    if (view === 'side') { // ear hint as a single shade pixel, no facial features
      p.p(hx + 3, hy + 4, sk2);
    }
    // hair
    if (hair.style !== 'bald' && hair.style !== 'none') {
      if (hair.style === 'long') { // shoulder-length hair
        if (view === 'up') { p.r(hx - 1, hy - 1, 10, 12, hc).r(hx, hy - 2, 8, 2, hc).vl(hx + 2, hy + 1, 9, hc2).vl(hx + 6, hy + 2, 8, hc2); }
        else if (view === 'side') { p.r(hx - 1, hy - 1, 5, 11, hc).r(hx, hy - 2, 7, 3, hc).vl(hx - 1, hy + 2, 8, hc2); }
        else { p.r(hx, hy, 8, 2, hc).r(hx + 1, hy - 1, 6, 2, hc).r(hx - 1, hy + 1, 2, 10, hc).r(hx + 7, hy + 1, 2, 10, hc).hl(hx + 2, hy - 1, 3, G.lt(hc, .15)); }
      } else if (hair.style === 'curly') {
        if (view === 'up') { p.r(hx - 1, hy - 1, 10, 8, hc).r(hx, hy - 2, 8, 10, hc); p.spk(hx - 1, hy - 2, 10, 9, hc2, .18, G.rng(5)); }
        else if (view === 'side') { p.r(hx - 1, hy - 1, 8, 4, hc).r(hx, hy - 2, 7, 2, hc).r(hx - 1, hy + 2, 3, 4, hc); p.spk(hx - 1, hy - 2, 8, 5, hc2, .2, G.rng(6)); }
        else { p.r(hx - 1, hy - 1, 10, 4, hc).r(hx, hy - 2, 8, 2, hc).vl(hx - 1, hy + 3, 2, hc).vl(hx + 8, hy + 3, 2, hc); p.spk(hx - 1, hy - 2, 10, 5, hc2, .2, G.rng(7)); }
      } else {
        if (view === 'up') { p.r(hx, hy, 8, 6, hc).r(hx + 1, hy - 1, 6, 2, hc).hl(hx + 1, hy + 5, 6, hc2); }
        else if (view === 'side') { p.r(hx, hy - 1, 7, 3, hc).r(hx, hy + 1, 3, 4, hc).p(hx + 2, hy + 5, hc); p.hl(hx + 1, hy - 1, 5, G.lt(hc, .15)); }
        else { p.r(hx, hy, 8, 2, hc).r(hx + 1, hy - 1, 6, 2, hc).vl(hx, hy + 2, 2, hc).vl(hx + 7, hy + 2, 2, hc); p.hl(hx + 2, hy - 1, 3, G.lt(hc, .15)); }
      }
    }
    // beard: a jaw band only (front / side)
    if (L.beard && view !== 'up') {
      const b = L.beard;
      if (view === 'side') { p.r(hx + 3, hy + 6, 5, 2, b).vl(hx + 7, hy + 4, 3, b).p(hx + 4, hy + 8, b).p(hx + 5, hy + 8, b); }
      else { p.r(hx + 1, hy + 6, 6, 2, b).vl(hx, hy + 4, 3, b).vl(hx + 7, hy + 4, 3, b).hl(hx + 2, hy + 8, 4, b); }
    }
    // headwear
    const hat = L.hat;
    if (hat) {
      const c = hat.c, c2 = hat.c2 || G.dk(c, .2);
      if (hat.t === 'kufi') { p.r(hx, hy - 1, 8, 3, c).hl(hx + 1, hy - 2, 6, c).hl(hx, hy + 1, 8, c2); if (view === 'up') p.r(hx, hy - 1, 8, 5, c).hl(hx, hy + 3, 8, c2); }
      else if (hat.t === 'turban') { p.r(hx - 1, hy - 1, 10, 4, c).r(hx, hy - 3, 8, 3, c).hl(hx - 1, hy + 1, 10, c2).hl(hx + 1, hy - 1, 6, c2); if (view === 'up') { p.r(hx - 1, hy - 1, 10, 6, c).hl(hx - 1, hy + 4, 10, c2); } }
      else if (hat.t === 'peci') { p.r(hx, hy - 3, 8, 5, c).hl(hx, hy - 3, 8, G.lt(c, .2)).hl(hx, hy + 1, 8, c2); if (view === 'up') p.r(hx, hy - 3, 8, 7, c); }
      else if (hat.t === 'baker') { p.r(hx - 1, hy - 3, 10, 3, c).r(hx, hy - 4, 8, 2, c).r(hx, hy, 8, 2, c).hl(hx, hy + 1, 8, c2); if (view === 'up') p.r(hx, hy - 3, 8, 7, c); }
      else if (hat.t === 'flat') { p.r(hx, hy - 1, 8, 3, c).hl(hx + 1, hy - 2, 6, c); if (view === 'down') p.hl(hx - 1, hy + 2, 10, c2); else if (view === 'side') p.hl(hx + 4, hy + 2, 6, c2); else p.r(hx, hy - 1, 8, 5, c); }
      else if (hat.t === 'scarf') { // woman's headscarf, covers hair and neck
        p.r(hx - 1, hy - 1, 10, 4, c).r(hx, hy - 2, 8, 2, c);
        if (view === 'up') p.r(hx - 1, hy - 1, 10, 12, c);
        else if (view === 'side') p.r(hx - 1, hy - 1, 4, 12, c).r(hx + 2, hy + 7, 6, 4, c);
        else { p.vl(hx - 1, hy + 3, 8, c).vl(hx + 8, hy + 3, 8, c).r(hx, hy + 7, 8, 4, c); }
      }
    }
  }

  function drawBody(p, L, view, frame, ox, oy, d, opt) {
    opt = opt || {};
    const skin = SK[L.skin], top = L.top.c, top2 = G.dk(top, .22), top3 = G.lt(top, .18);
    const bot = L.bottom || '#3d4a66', bot2 = G.dk(bot, .25), shoe = L.shoes || '#4a3328';
    const robe = L.top.t === 'robe';
    const ty = oy + 11, th = d.torso, ly = ty + th, lh = d.legs, sy = ly + lh; // shoes at sy..sy+1
    const step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
    const armsUp = opt.carry || opt.arms === 'up', hold = !!opt.hold && !armsUp;
    if (view === 'side') {
      // legs
      if (!robe) {
        if (step === 0) { p.r(ox + 6, ly, 4, lh, bot).vl(ox + 9, ly, lh, bot2); p.r(ox + 6, sy, 5, 2, shoe); }
        else {
          const f = step > 0 ? 1 : 0;
          p.r(ox + 4 + (f ? 0 : 1), ly, 3, lh - 1, bot2).r(ox + 3 + (f ? 0 : 1), sy - 1, 4, 2, G.dk(shoe, .15));
          p.r(ox + 8 - (f ? 0 : 1), ly, 3, lh, bot).r(ox + 8 - (f ? 0 : 1), sy, 4, 2, shoe);
        }
      }
      // torso
      if (robe) {
        p.r(ox + 5, ty, 6, th + lh, top).r(ox + 4, ty + th - 1, 8, lh + 1, top).vl(ox + 5, ty + 1, th + lh - 1, top2).hl(ox + 4, sy - 1, 8, top2);
        p.vl(ox + 10, ty + 1, th + lh - 2, top3);
        if (step === 0) p.r(ox + 6, sy, 5, 2, shoe); else { p.r(ox + 4 + (step > 0 ? 0 : 3), sy, 4, 2, shoe); }
      } else {
        p.r(ox + 5, ty, 6, th, top).vl(ox + 5, ty + 1, th - 1, top2).hl(ox + 5, ty + th - 1, 6, top2);
      }
      if (L.vest) p.r(ox + 5, ty, 3, th - 1, L.vest);
      if (L.apron) p.r(ox + 8, ty + 2, 3, th + (robe ? lh - 3 : 1), L.apron);
      if (L.bag) p.r(ox + 2, ty + 1, 4, 6, L.bag).vl(ox + 2, ty + 1, 6, G.dk(L.bag, .25)).hl(ox + 3, ty + 1, 3, G.lt(L.bag, .2));
      // arm
      if (armsUp) { p.r(ox + 8, oy + 1, 2, 10, top).r(ox + 8, oy, 2, 2, skin); }
      else if (hold) { p.r(ox + 7, ty + 1, 2, 3, top2).r(ox + 8, ty + 2, 4, 2, top2).r(ox + 12, ty + 2, 2, 2, skin); }   // an arm held forward
      else { const sw = step * 2; p.r(ox + 7 + sw, ty + 1, 2, th - 2, top2).r(ox + 7 + sw, ty + th - 1, 2, 2, skin); }
      p.r(ox + 7, ty - 1, 2, 1, G.dk(skin, .18));
      return;
    }
    // front / back
    if (!robe) {
      const lf = step > 0 ? 1 : 0, rf = step < 0 ? 1 : 0;
      p.r(ox + 5, ly, 3, lh - (rf ? 1 : 0), bot).r(ox + 8, ly, 3, lh - (lf ? 1 : 0), bot).vl(ox + 7, ly + 1, lh - 1, bot2).vl(ox + 10, ly, lh - (lf ? 1 : 0), bot2);
      p.r(ox + 4, sy - (rf ? 1 : 0), 4, 2, shoe).r(ox + 8, sy - (lf ? 1 : 0), 4, 2, shoe);
    }
    if (robe) {
      p.r(ox + 4, ty, 8, th + lh, top).r(ox + 3, ty + th, 10, lh, top);
      p.vl(ox + 11, ty + 1, th - 1, top2).vl(ox + 12, ty + th, lh, top2).hl(ox + 3, sy - 1, 10, top2).vl(ox + 4, ty + 1, th + lh - 2, top3);
      if (view === 'down') p.vl(ox + 7, ty + 1, th + lh - 3, top2);
      if (step > 0) p.r(ox + 4, sy, 3, 2, shoe); else if (step < 0) p.r(ox + 9, sy, 3, 2, shoe); else { p.r(ox + 4, sy, 3, 2, shoe).r(ox + 9, sy, 3, 2, shoe); }
    } else {
      p.r(ox + 4, ty, 8, th, top).vl(ox + 11, ty + 1, th - 1, top2).hl(ox + 4, ty + th - 1, 8, top2).vl(ox + 4, ty + 1, th - 2, top3);
    }
    if (L.vest && view === 'down') { p.r(ox + 4, ty, 3, th - 1, L.vest).r(ox + 9, ty, 3, th - 1, L.vest); }
    if (L.vest && view === 'up') p.r(ox + 4, ty, 8, th - 1, L.vest);
    if (L.apron && view === 'down') { p.r(ox + 5, ty + 2, 6, th + (robe ? lh - 3 : 2), L.apron).p(ox + 5, ty + 1, L.apron).p(ox + 10, ty + 1, L.apron); }
    if (L.sash && view === 'down') p.hl(ox + 4, ty + th - 2, 8, L.sash);
    if (L.bag && view === 'up') { p.r(ox + 5, ty + 1, 6, 6, L.bag).hl(ox + 5, ty + 1, 6, G.lt(L.bag, .2)).vl(ox + 10, ty + 2, 5, G.dk(L.bag, .25)).r(ox + 7, ty + 4, 2, 1, G.dk(L.bag, .3)); }
    if (L.bag && view === 'down') { p.vl(ox + 5, ty, 4, L.bag).vl(ox + 10, ty, 4, L.bag); }
    // arms
    if (armsUp) {
      p.r(ox + 2, oy + 2, 2, 10, top).r(ox + 12, oy + 2, 2, 10, top).r(ox + 2, oy + 1, 2, 2, skin).r(ox + 12, oy + 1, 2, 2, skin);
    } else if (hold) {   // both forearms bent in, holding something at the chest
      p.r(ox + 2, ty + 1, 2, 3, top2).r(ox + 12, ty + 1, 2, 3, top2).hl(ox + 2, ty, 2, top).hl(ox + 12, ty, 2, top);
      if (view === 'down') p.r(ox + 3, ty + 3, 3, 2, top2).r(ox + 10, ty + 3, 3, 2, top2).r(ox + 5, ty + 3, 2, 2, skin).r(ox + 9, ty + 3, 2, 2, skin);
    } else {
      const la = step, ra = -step;
      p.r(ox + 2, ty + 1 + (la > 0 ? 1 : 0), 2, th - 3, top2).r(ox + 12, ty + 1 + (ra > 0 ? 1 : 0), 2, th - 3, top2);
      p.r(ox + 2, ty + th - 2 + (la > 0 ? 1 : 0), 2, 2, skin).r(ox + 12, ty + th - 2 + (ra > 0 ? 1 : 0), 2, 2, skin);
      p.hl(ox + 2, ty, 2, top).hl(ox + 12, ty, 2, top);
    }
    if (view !== 'up') p.r(ox + 7, ty - 1, 2, 1, G.dk(skin, .18));
  }

  const cache = new Map();
  /* walking / standing / carrying sprite. dir: down|up|left|right, frame 0..3 */
  G.personSprite = function (L, dir, frame, opt) {
    opt = opt || {};
    const key = L.id + '|' + dir + '|' + frame + '|' + (opt.carry ? 'c' : '') + (opt.hold ? 'h' : '') + (opt.arms || '');
    if (cache.has(key)) return cache.get(key);
    const d = dims(L.size);
    const p = new Pen(16, 26);
    const view = dir === 'down' ? 'down' : dir === 'up' ? 'up' : 'side';
    const bob = (frame === 1 || frame === 3) ? 1 : 0;
    const oy = d.oy;
    if (view === 'up') { drawBody(p, L, view, frame, 0, oy, d, opt); drawHead(p, L, view, 0, oy + bob); }
    else { drawBody(p, L, view, frame, 0, oy, d, opt); drawHead(p, L, view, view === 'side' ? 1 : 0, oy + bob); }
    if (L.cane && view !== 'up') p.vl(view === 'side' ? 12 : 14, oy + 14, 12 - (L.size === 'child' ? 4 : 0), '#6d3f25').hl(view === 'side' ? 11 : 13, oy + 14, 2, '#6d3f25');
    let c = p.c;
    if (dir === 'left') c = p.flipX().c;
    const out = G.outline(c);
    cache.set(key, out);
    return out;
  };

  /* ---------- poses (prayer, wudu, sitting). view: 'side' faces right; 'back' faces up ---------- */
  G.poseSprite = function (L, pose, view) {
    const key = L.id + '|pose|' + pose + '|' + view;
    if (cache.has(key)) return cache.get(key);
    const skin = SK[L.skin], sk2 = G.dk(skin, .18), top = L.top.c, top2 = G.dk(top, .22), top3 = G.lt(top, .18);
    const robe = L.top.t === 'robe', bot = robe ? top : (L.bottom || '#3d4a66'), bot2 = G.dk(bot, .22), shoe = L.shoes || '#4a3328';
    const sock = robe ? G.dk(skin, .1) : '#e8e0d0';
    let p;
    const headSide = (ox, oy, turned) => { if (turned === 'toward') drawHead(p, L, 'down', ox, oy); else if (turned === 'away') drawHead(p, L, 'up', ox, oy); else drawHead(p, L, 'side', ox, oy); };
    if (view === 'side') {
      p = new Pen(28, 26);
      if (pose === 'stand' || pose === 'raise' || pose === 'fold' || pose === 'sides') {
        const ox = 6;
        p.r(ox + 5, 11, 6, robe ? 13 : 8, top).vl(ox + 5, 12, robe ? 12 : 7, top2).vl(ox + 10, 12, robe ? 11 : 6, top3);
        if (!robe) { p.r(ox + 6, 19, 4, 5, bot).vl(ox + 9, 19, 5, bot2); } else p.r(ox + 4, 19, 8, 5, top).hl(ox + 4, 23, 8, top2);
        p.r(ox + 6, 24, 5, 2, sock);
        if (pose === 'raise') { p.r(ox + 8, 6, 2, 7, top).r(ox + 10, 5, 2, 3, skin); }
        else if (pose === 'fold') { p.r(ox + 7, 13, 2, 3, top2).r(ox + 8, 14, 4, 2, top2).r(ox + 10, 13, 2, 2, skin); }
        else { p.r(ox + 7, 12, 2, 6, top2).r(ox + 7, 18, 2, 2, skin); }
        p.r(ox + 7, 10, 2, 1, sk2);
        headSide(ox + 1, 0);
      } else if (pose === 'bow') {
        p.r(8, 16, 4, 8, bot).vl(11, 16, 8, bot2); if (robe) p.r(7, 15, 6, 9, top).hl(7, 23, 6, top2);
        p.r(8, 24, 5, 2, sock);
        p.r(8, 11, 11, 5, top).hl(8, 15, 11, top2).hl(9, 11, 9, top3);     // flat back
        p.line(16, 15, 12, 19, top2).line(17, 15, 13, 19, top2).r(11, 19, 2, 2, skin); // arm to knee
        drawHead(p, L, 'side', 14, 6);
      } else if (pose === 'prostrate') {
        p.r(2, 23, 3, 3, sock);                                          // toes
        p.r(4, 22, 8, 4, bot).hl(4, 25, 8, bot2);                         // shins on the ground
        p.r(9, 15, 6, 8, bot); if (robe) p.r(8, 15, 7, 8, top);           // thighs / hips up
        for (let i = 0; i < 9; i++) p.r(12 + i, 15 + Math.floor(i * .7), 3, 5, top); // back sloping down
        p.hl(13, 15, 4, top3);
        p.r(22, 24, 4, 2, skin);                                          // hands flat
        drawHead(p, L, 'side', 15, 15);
        p.r(19, 25, 9, 1, 'rgba(0,0,0,0)');
      } else if (pose === 'sit' || pose === 'sitR' || pose === 'sitL' || pose === 'sitPoint') {
        p.r(4, 22, 10, 4, bot).hl(4, 25, 10, bot2).r(2, 23, 3, 3, sock);  // folded legs
        p.r(8, 12, 6, 11, top).vl(8, 13, 10, top2).vl(13, 13, 9, top3);
        p.r(10, 14, 2, 6, top2).r(11, 20, 3, 2, skin);                    // hand on thigh
        if (pose === 'sitPoint') p.r(14, 20, 2, 1, skin);
        p.r(10, 11, 2, 1, sk2);
        headSide(5, 1, pose === 'sitR' ? 'toward' : pose === 'sitL' ? 'away' : null);
      } else if (pose.startsWith('w_')) { // wudu: seated on a low stool, facing the tap on the right
        p.r(6, 21, 6, 2, '#8a5a34').r(7, 23, 1, 3, '#6d3f25').r(10, 23, 1, 3, '#6d3f25'); // stool
        p.r(9, 17, 7, 4, bot).r(14, 20, 3, 5, bot).vl(16, 20, 5, bot2);    // thighs + shins
        if (pose === 'w_feet') p.r(13, 24, 6, 2, skin); else p.r(14, 24, 5, 2, skin);
        p.r(7, 9, 6, 9, top).vl(7, 10, 8, top2).vl(12, 10, 7, top3);
        const A = { w_hands: [[12, 12, 5, 2], [16, 13, 3, 2]], w_face: [[11, 9, 2, 4], [12, 6, 3, 3]], w_arms: [[12, 11, 7, 2], [18, 11, 2, 2]], w_head: [[10, 5, 2, 5], [9, 2, 4, 2]], w_feet: [[12, 12, 2, 9], [13, 21, 3, 3]], w_rest: [[11, 11, 2, 6], [11, 17, 3, 2]] }[pose] || [[11, 11, 2, 6], [11, 17, 3, 2]];
        p.r(A[0][0], A[0][1], A[0][2], A[0][3], pose === 'w_arms' ? skin : top2).r(A[1][0], A[1][1], A[1][2], A[1][3], skin);
        p.r(9, 8, 2, 1, sk2);
        drawHead(p, L, 'side', 4, -2);
      }
    } else { // back view, facing up
      p = new Pen(16, 26);
      if (pose === 'stand' || pose === 'raise') {
        const d = dims(L.size);
        drawBody(p, L, 'up', 0, 0, d.oy, d, { arms: pose === 'raise' ? 'up' : null });
        p.r(4, 24, 3, 2, sock).r(9, 24, 3, 2, sock);
        drawHead(p, L, 'up', 0, d.oy);
      } else if (pose === 'bow') {
        p.r(5, 17, 3, 7, bot).r(8, 17, 3, 7, bot).vl(7, 18, 6, bot2); if (robe) p.r(4, 16, 8, 8, top).hl(4, 23, 8, top2);
        p.r(4, 24, 3, 2, sock).r(9, 24, 3, 2, sock);
        p.r(3, 11, 10, 6, top).hl(3, 16, 10, top2).hl(4, 11, 8, top3);
        drawHeadTop(p, L, 4, 7);
      } else if (pose === 'prostrate') {
        p.r(3, 15, 10, 8, top).r(4, 14, 8, 2, top).hl(4, 14, 8, top3).hl(3, 22, 10, top2);
        p.r(4, 22, 3, 4, sock).r(9, 22, 3, 4, sock).hl(4, 25, 3, G.dk(sock, .2)).hl(9, 25, 3, G.dk(sock, .2));
        p.r(1, 14, 2, 2, skin).r(13, 14, 2, 2, skin);
      } else { // sit
        p.r(3, 14, 10, 9, top).vl(12, 15, 8, top2).vl(3, 15, 7, top3).hl(3, 22, 10, top2);
        p.r(4, 22, 3, 4, sock).r(9, 22, 3, 4, sock).hl(4, 25, 3, G.dk(sock, .2)).hl(9, 25, 3, G.dk(sock, .2));
        drawHead(p, L, pose === 'sitR' ? 'side' : 'up', pose === 'sitR' ? 1 : 0, 4);
        if (pose === 'sitL') { const q = new Pen(16, 26); drawHead(q, L, 'side', 1, 4); p.clr(3, 5, 10, 10); p.img(q.flipX(), -2, 0); }
      }
    }
    const out = G.outline(p.c);
    cache.set(key, out);
    return out;
  };
  function drawHeadTop(p, L, x, y) { // crown of the head seen from behind while bowing
    const hair = L.hair || { c: '#2a2024' };
    const c = L.hat ? L.hat.c : (hair.style === 'bald' ? SK[L.skin] : hair.c);
    p.r(x, y, 8, 4, c).hl(x + 1, y - 1, 6, c).hl(x, y + 3, 8, G.dk(c, .2));
  }

  /* seated on a chair/bench, facing down or up (class, bench) */
  G.sitSprite = function (L, dir) {
    const key = L.id + '|sit|' + dir;
    if (cache.has(key)) return cache.get(key);
    const d = dims(L.size), p = new Pen(16, 26);
    const top = L.top.c, top2 = G.dk(top, .22), skin = SK[L.skin], robe = L.top.t === 'robe', bot = robe ? top : (L.bottom || '#3d4a66');
    const oy = d.oy + 3;
    if (dir === 'up') {
      p.r(4, oy + 11, 8, d.torso, top).vl(11, oy + 12, d.torso - 1, top2);
      p.r(2, oy + 12, 2, d.torso - 3, top2).r(12, oy + 12, 2, d.torso - 3, top2);
      if (L.bag) p.r(5, oy + 12, 6, 5, L.bag);
      drawHead(p, L, 'up', 0, oy);
    } else {
      p.r(4, oy + 11, 8, d.torso - 1, top).vl(11, oy + 12, d.torso - 2, top2);
      p.r(4, oy + 10 + d.torso, 8, 3, bot).r(4, oy + 13 + d.torso, 3, 2, L.shoes || '#4a3328').r(9, oy + 13 + d.torso, 3, 2, L.shoes || '#4a3328');
      p.r(2, oy + 12, 2, d.torso - 3, top2).r(12, oy + 12, 2, d.torso - 3, top2).r(3, oy + 9 + d.torso, 2, 2, skin).r(11, oy + 9 + d.torso, 2, 2, skin);
      if (L.apron) p.r(5, oy + 13, 6, d.torso - 1, L.apron);
      drawHead(p, L, 'down', 0, oy);
    }
    const out = G.outline(p.c);
    cache.set(key, out);
    return out;
  };

  /* portrait for People pages and name tabs: the standing sprite, scaled */
  G.portrait = function (L, k) { return G.scaleUp(G.personSprite(L, 'down', 0), k || 3); };

  /* ---------- the cast's looks ---------- */
  const mk = (id, o) => Object.assign({ id, skin: 2, size: 'adult', hair: { c: '#2a2024', style: 'short' }, top: { t: 'shirt', c: '#888' }, bottom: '#3d4a66', shoes: '#4a3328' }, o);
  G.mkLook = mk;
  G.looks = {
    daniel: mk('daniel', { skin: 3, hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#e0a62e' }, bottom: '#3a5a7c', shoes: '#f1ece0', bag: '#2c7d7a' }),
    danielChild: mk('danielChild', { skin: 3, size: 'small', hair: { c: '#241a1c', style: 'curly' }, top: { t: 'shirt', c: '#e0a62e' }, bottom: '#3a5a7c', shoes: '#c9453d' }),
    daniel31: mk('daniel31', { skin: 3, hair: { c: '#241a1c', style: 'curly' }, beard: '#241a1c', top: { t: 'robe', c: '#dba23a' }, shoes: '#8a5a34' }),
    marcus: mk('marcus', { skin: 4, hair: { c: '#1f1719', style: 'short' }, hat: { t: 'flat', c: '#5b6470' }, top: { t: 'shirt', c: '#2f4a6e' }, bottom: '#4a4038', shoes: '#2e2422' }),
    kareem: mk('kareem', { skin: 4, hair: { c: '#1f1719', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, beard: '#1f1719', top: { t: 'robe', c: '#6f8a57' }, shoes: '#3a2a22' }),
    sayyid: mk('sayyid', { skin: 2, hair: { c: '#8f8a86', style: 'short' }, hat: { t: 'turban', c: '#f2ecdc' }, beard: '#c9c4bc', top: { t: 'robe', c: '#8f9aa8' }, shoes: '#5a4030' }),
    hassan: mk('hassan', { skin: 2, hair: { c: '#6f6a68', style: 'short' }, beard: '#6f6a68', top: { t: 'shirt', c: '#4f83b8' }, apron: '#8a5a3a', bottom: '#4a4450', shoes: '#33282a' }),
    nabil: mk('nabil', { skin: 1, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, beard: '#2a2024', top: { t: 'shirt', c: '#f1ead8' }, vest: '#5a4a6a', bottom: '#3c3a48', shoes: '#2a2022' }),
    yunus: mk('yunus', { skin: 1, hair: { c: '#17131a', style: 'short' }, hat: { t: 'peci', c: '#1f1a26' }, top: { t: 'shirt', c: '#3f9a8a' }, bottom: '#4b3a34', shoes: '#2a2022', bag: '#b9553a' }),
    fathi: mk('fathi', { skin: 2, hair: { c: '#e6e2da', style: 'short' }, hat: { t: 'kufi', c: '#ffffff' }, beard: '#eeeae2', top: { t: 'robe', c: '#f1ead9' }, shoes: '#6a4a36', cane: true }),
    ziad: mk('ziad', { skin: 2, size: 'teen', hair: { c: '#221a1c', style: 'short' }, top: { t: 'shirt', c: '#d1493f' }, bottom: '#4a5a78', shoes: '#f1ece0' }),
    sabri: mk('sabri', { skin: 1, hair: { c: '#3a2a26', style: 'bald' }, beard: '#4a3a34', top: { t: 'shirt', c: '#f0e4c8' }, apron: '#3f9a6a', bottom: '#5a4a40', shoes: '#33282a' }),
    gamal: mk('gamal', { skin: 2, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'baker', c: '#fbf7ee' }, top: { t: 'shirt', c: '#fbf7ee' }, apron: '#e9dfc9', bottom: '#6a6470', shoes: '#33282a' }),
    omar: mk('omar', { skin: 2, size: 'child', hair: { c: '#221a1c', style: 'short' }, top: { t: 'shirt', c: '#5aa84f' }, bottom: '#3d4a66', shoes: '#f1ece0' }),
    imam: mk('imam', { skin: 1, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'turban', c: '#ffffff', c2: '#c8413b' }, beard: '#3a3034', top: { t: 'robe', c: '#e9e4d6' }, shoes: '#5a4030' }),
    driss: mk('driss', { skin: 1, hair: { c: '#55504e', style: 'short' }, hat: { t: 'kufi', c: '#f4efe2' }, beard: '#77706c', top: { t: 'robe', c: '#7a5a8a' }, shoes: '#e9c860' }),
    extra1: mk('extra1', { skin: 2, hair: { c: '#2a2024', style: 'short' }, top: { t: 'robe', c: '#b9a27a' }, shoes: '#5a4030' }),
    extra2: mk('extra2', { skin: 3, hair: { c: '#2a2024', style: 'short' }, hat: { t: 'kufi', c: '#d8cdb4' }, top: { t: 'shirt', c: '#7a6a9a' }, bottom: '#4a4450', shoes: '#33282a' })
  };
})();

'use strict';
/* v1.2 · "My Little Miracle": the night Daniel was born, played once at the start of a new life.
   The words are the author's script (prompt MUSLIM-CLAUDE-P2-V12-INTRO 1.0, a dramatization of five handwritten pages), kept in
   G.V12.miracle below exactly as given. Stage directions are acted and never shown as text; the only captions are the ones the
   script names. The doctor's memories are his: nothing in them gives Daniel Arabic, a worship record or a trait point.
   Religious wording: the script asks for "the existing approved rendering". The game carries the two testimonies in Arabic
   (G.SHAHADAH.phrases) and the basmalah in Arabic (first line of the al-Fatihah card in G.WORSHIP). Those strings are shown as carried.
   No English rendering of either is written here. Everything in this file is listed in REVIEW-FLAGS.md, section VI. */
(function () {
  const ui = G.ui, L = G.life, W = G.world, pl = G.player, N = G.npc, T = 16, C = G.C, Pen = G.Pen, R = G.propPainters, mk = G.mkLook;
  const S = () => G.state, F = () => G.state.flags;
  const V = G.v12 = G.v12 || {}, X = G.V12 = G.V12 || {};

  X.miracle = {
    _about: 'Detroit, the night Daniel was born, and the doctor’s memories of college. The spoken lines are the author’s script, word for word. The captions are the ones the script names. The two record lines and the door lines at the end are written for the game. Nothing here teaches a ruling. The mother’s prayer and the doctor’s reasoning are their own words, as the script says.',
    capNight: 'Detroit · the night Daniel was born',
    capLater: 'Later that night',
    mPray: 'God, please let my little boy live. If You let me take him home, I’ll devote my life to You.',
    dHold: 'Would you like to hold your son?',
    mWaiting: 'I’ve been waiting for somebody to ask me that.',
    shahadahNote: 'He says the two testimonies quietly, in Arabic.',
    shahadahSrc: 'The two testimonies as this game already carries them. Wording and portrayal await qualified review.',
    mWhat: 'What did you just say?',
    dShahadah: 'My shahadah. My declaration of faith. I’ve wanted to say it for a long time.',
    mAsk: 'I’m a Christian. Can I ask what brought you to Islam?',
    dStart: 'Yes. It started with a friend of mine, back when we were in college.',
    capCollege: 'The doctor remembers college',
    vAttack: 'A friend of mine was attacked at college. We were afraid he might die. Some Muslim students came and prayed for him. Later, some Christians came and prayed for him too.',
    vBetter: 'By the time he started getting better, the Christians had been there. My friend became a Christian. So did I. Back then, the order it happened in meant a lot to me.',
    vJesus: 'Later, when I read about Jesus praying, I kept coming back to one question. Had Jesus ever asked me to worship him? I didn’t know who I could ask.',
    capExam: 'Years later · before the medical school entrance exam',
    yTrouble: 'Harun, if that one’s on the exam, I’m in trouble.',
    hTrust: 'I just say bismillah, put my trust in Allah, and see how it goes.',
    yBismillah: 'Hang on. Bismillah?',
    hName: 'In the name of Allah.',
    yRest: 'And the rest? I’ve heard you say a longer one.',
    sheetTitle: 'Harun writes it on the back of his practice sheet',
    sheetA: '“In the name of Allah.”', sheetAnote: 'Harun points to these words first.',
    sheetB: 'Two names of Allah that speak of His mercy.', sheetBnote: 'Then he points to these two.',
    sheetAgain: 'Tap the sheet to see him point again', sheetGo: 'Go on',
    sheetSrc: 'The Arabic is the first line of the al-Fatihah card this game already carries. No English rendering of the whole line has been written for the game. Display and wording await qualified review.',
    yMe: 'Even somebody like me?',
    hCare: 'Yes. Allah’s care reaches you too.',
    capRoom: 'That night · the doctor’s room',
    tFirst: 'Those Muslim students were there first. I used to ask why my friend didn’t get better right then.',
    tDecree: 'Harun spoke about Allah’s mercy and His decree. I knew when my friend opened his eyes. How could I know what that timing meant?',
    vAsking: 'I kept asking Harun questions. In time I knew I wanted to be Muslim. I could tell Harun that. I still couldn’t bring myself to say the shahadah.',
    capBack: 'Back in Detroit · Mom and her newborn',
    dTonight: 'Tonight I went to work. Your little boy was so ill. We did what we could, and I didn’t know if I’d ever get to put him in your arms.',
    dSaid: 'When I wrapped him up for you, I remembered how long I’d wanted to say those words. This time I said them.',
    mThanks: 'Thank you for telling me. And thank you for bringing him back to me.',
    mMiracle: 'There you are. My little miracle.',
    mLater: 'One of the other doctors later told me he’d become a Christian. The team wanted to study how you’d pulled through, in case it could help another baby. What I remember best is how small your hand was.',
    hold: 'Hold Dad’s finger', holdLabel: 'Daniel, a few hours old',
    whoDoctor: 'The doctor', whoRemember: 'The doctor, remembering', whoYoung: 'The doctor, as a student', whoThinking: 'The doctor, as a student · thinking',
    whoMom: 'Mom', whoMomQuiet: 'Mom, quietly', whoMomSon: 'Mom, to her son', whoMomLater: 'Mom, remembering later', whoHarun: 'Harun', whoDad: 'Dad',
    skip: 'Skip the opening', skipAsk: 'Skip to Daniel at six?', skipYes: 'Skip', skipNo: 'Keep watching',
    memory: 'Born in Detroit to Marcus and Ruth. Mom calls me her little miracle. My hand closed around Dad’s finger.',
    learnRuth: 'On the night he was born she stood outside the baby unit, holding the blanket she had brought to take him home.',
    _alt: 'Kept for the author, not in the game: the source page has Mom name the baby (“‘Isa. My little miracle.”); this build uses the name-neutral line above. An alternate ending on page 06 (a monitor sounds; the doctor says “Bismillah” and goes on caring for the baby; the shahadah comes later) is not built.'
  };

  /* ---------- who is in it ---------- */
  Object.assign(G.looks, {
    doctor: mk('doctor', { skin: 2, hair: { c: '#241c1e', style: 'short' }, top: { t: 'shirt', c: '#d9a441' }, vest: '#f6f3ec', bottom: '#4a5568', shoes: '#33282a' }),      // an open white coat over the mustard sweater he has worn since college
    doctorYoung: mk('doctorYoung', { skin: 2, hair: { c: '#241c1e', style: 'short' }, top: { t: 'shirt', c: '#d9a441' }, bottom: '#4a5568', shoes: '#f1ece0' }),
    nurse: mk('nurse', { skin: 1, hair: { c: '#3a2a26', style: 'long' }, top: { t: 'robe', c: '#8fc7bd' }, shoes: '#f1ece0' }),
    harun: mk('harun', { skin: 3, hair: { c: '#1f1719', style: 'short' }, top: { t: 'shirt', c: '#3f7a5a' }, bottom: '#3c3a48', shoes: '#33282a' })
  });

  /* ---------- small things drawn for it ---------- */
  const fin = (p, solid, extra) => Object.assign({ c: G.outline(p.c), w: p.w, h: p.h, solid: solid === undefined ? null : solid }, extra || {});
  const BL = '#f3ead2', BL2 = '#dccfae', BLs = '#8fb6d9';   // the blanket: cream with a blue stripe
  R.blanketfold = function () { const p = new Pen(10, 6); p.r(0, 0, 10, 6, BL).hl(0, 0, 10, '#fffaf0').hl(0, 2, 10, BLs).hl(0, 5, 10, BL2).vl(9, 0, 6, BL2); return fin(p, null); };
  R.bundle = function () { const p = new Pen(11, 7); p.r(1, 1, 9, 6, BL).r(0, 2, 11, 4, BL).hl(1, 1, 9, '#fffaf0').hl(0, 3, 11, BLs).hl(1, 6, 9, BL2).r(1, 0, 3, 3, BL).p(2, 1, BL2); return fin(p, null); };   // a wrapped baby: the blanket only
  R.bassinet = function (o) {
    const p = new Pen(18, 20);
    p.r(1, 4, 16, 8, '#dfe9ee').hl(1, 4, 16, '#ffffff').r(2, 5, 14, 6, '#f4f8fa').vl(1, 4, 8, '#b6c7d0').vl(16, 4, 8, '#b6c7d0').hl(1, 11, 16, '#b6c7d0');
    if (o.baby !== false) { p.r(4, 6, 10, 4, BL).hl(4, 7, 10, BLs).r(4, 5, 3, 2, BL); }
    p.r(3, 12, 1, 6, '#8a96a0').r(14, 12, 1, 6, '#8a96a0').hl(3, 15, 12, '#8a96a0').r(2, 18, 3, 2, '#3a3f48').r(13, 18, 3, 2, '#3a3f48');
    return fin(p, o.solid === false ? null : [1, 12, 16, 8]);
  };
  R.monitor = function () { const p = new Pen(12, 26); p.r(1, 0, 10, 8, '#2c3440').r(2, 1, 8, 6, '#0f2a24'); for (const [x, y] of [[2, 4], [3, 4], [4, 3], [5, 5], [6, 2], [7, 4], [8, 4], [9, 4]]) p.p(x, y, '#58e0a0'); p.r(5, 8, 2, 14, '#8a96a0').r(2, 22, 8, 2, '#5a6470').r(1, 24, 3, 2, '#3a3f48').r(8, 24, 3, 2, '#3a3f48'); return fin(p, [2, 20, 8, 6]); };
  R.waitchair = function (o) { const p = new Pen(12, 16), c = o.c || '#5f8fa8', d = G.dk(c, .3); p.r(1, 0, 10, 8, c).hl(1, 0, 10, G.lt(c, .3)).r(0, 8, 12, 4, G.lt(c, .1)).hl(0, 11, 12, d).r(1, 12, 2, 4, '#6a7078').r(9, 12, 2, 4, '#6a7078'); return fin(p, [1, 9, 10, 7]); };
  R.nicudoors = function (o) { const p = new Pen(8, 34), c = '#8fb3bf'; p.r(0, 0, 8, 34, c).vl(0, 0, 34, G.lt(c, .3)).vl(7, 0, 34, G.dk(c, .3)).hl(0, 16, 8, G.dk(c, .3)).hl(0, 17, 8, G.lt(c, .3)).r(2, 4, 4, 8, '#d7eef2').r(2, 21, 4, 8, '#d7eef2').p(5, 14, '#e9c860').p(5, 19, '#e9c860'); return fin(p, [0, 0, 8, 34]); };
  /* a hospital bed seen from the side: pillow at the left, a lying figure under a blanket. awake: an arm lies outside the blanket, toward the chair */
  R.wardbed = function (o) {
    const p = new Pen(44, 24), sk = C.skin[o.skin == null ? 3 : o.skin], q = '#a9d5c5';
    p.r(0, 2, 3, 22, '#b6c0c8').r(41, 6, 3, 18, '#b6c0c8').r(2, 10, 40, 10, '#f4f8fa').hl(2, 10, 40, '#ffffff').hl(2, 19, 40, '#c9d3da').r(3, 20, 2, 4, '#7a848c').r(39, 20, 2, 4, '#7a848c');
    p.r(4, 7, 10, 5, '#ffffff').hl(4, 11, 10, '#d6dde2');                                  // pillow
    p.r(7, 5, 6, 5, sk).r(6, 4, 7, 2, o.hair || '#241c1e').vl(6, 5, 3, o.hair || '#241c1e');   // the back of a head on the pillow: no face
    p.r(13, 8, 27, 9, q).hl(13, 8, 27, G.lt(q, .35)).hl(13, 16, 27, G.dk(q, .25)).r(13, 8, 2, 9, '#ffffff');
    if (o.awake) { p.r(17, 14, 9, 2, o.top || '#8aa0b8').r(26, 14, 3, 2, sk); }
    return fin(p, [0, 12, 44, 12]);
  };
  R.backpacks = function () { const p = new Pen(20, 11); p.r(0, 2, 9, 9, '#3a6a8f').hl(0, 2, 9, '#5f93bd').r(2, 5, 5, 3, '#2a4f6c').r(3, 0, 3, 3, '#2a4f6c').r(11, 3, 9, 8, '#a34a3c').hl(11, 3, 9, '#c9695a').r(13, 6, 5, 3, '#7c3429').r(14, 1, 3, 3, '#7c3429'); return fin(p, null); };
  R.bedtable = function (o) { const p = new Pen(14, 16); p.r(0, 4, 14, 3, C.wood2).hl(0, 4, 14, C.wood1).r(1, 7, 12, 7, C.wood3).hl(1, 10, 12, C.wood5).p(7, 9, C.gold2).r(1, 14, 2, 2, C.wood5).r(11, 14, 2, 2, C.wood5); if (o.paper !== false) { p.r(4, 2, 6, 3, '#ffffff').hl(4, 4, 6, '#cfd6da').vl(7, 2, 3, '#cfd6da'); } return fin(p, [0, 8, 14, 8]); };
  /* the student lying on top of the covers, still dressed */
  R.dormbed = function (o) {
    const p = new Pen(46, 22), sk = C.skin[2], q = '#6f86a8';
    p.r(0, 0, 3, 22, C.wood3).r(43, 6, 3, 16, C.wood3).r(2, 10, 42, 8, q).hl(2, 10, 42, G.lt(q, .3)).hl(2, 17, 42, G.dk(q, .3)).r(3, 18, 2, 4, C.wood5).r(41, 18, 2, 4, C.wood5);
    p.r(4, 6, 10, 5, '#ffffff').hl(4, 10, 10, '#d6dde2');
    p.r(7, 4, 6, 5, sk).r(6, 3, 7, 2, '#241c1e').vl(6, 4, 3, '#241c1e');
    p.r(13, 6, 13, 5, '#d9a441').hl(13, 6, 13, '#ecc06a').r(26, 7, 12, 4, '#4a5568').r(38, 7, 3, 4, '#f1ece0');
    if (o.reach) p.r(13, 4, 3, 2, '#d9a441').r(11, 2, 2, 2, sk); else p.r(18, 9, 6, 2, G.dk('#d9a441', .2)).r(24, 9, 2, 2, sk);
    return fin(p, [0, 10, 46, 12]);
  };
  R.examdoor = function (o) { const p = new Pen(18, 30), c = o.open ? '#3a2c36' : '#a9825a'; p.r(0, 0, 18, 30, C.wood5).r(2, 2, 14, 28, c); if (!o.open) { p.vl(2, 2, 28, G.lt(c, .25)).r(4, 5, 10, 9, G.dk(c, .12)).r(4, 17, 10, 10, G.dk(c, .12)).r(13, 15, 2, 2, C.gold2); } else p.r(2, 2, 3, 28, '#a9825a'); return fin(p, null); };
  R.practicesheet = function () { const p = new Pen(7, 8); p.r(0, 0, 7, 8, '#ffffff').hl(1, 2, 5, '#b9c2c8').hl(1, 4, 5, '#b9c2c8').hl(1, 6, 3, '#b9c2c8'); return fin(p, null); };

  /* ---------- four small rooms ---------- */
  V.introMaps = function () {
    if (W.maps.v12_nicu) return;
    const GT = G.ground, lino = { a: '#e7ece8', b: '#cfd9d6' };
    // A · a corridor, double doors, and the baby unit beyond them
    { const m = new G.GameMap('v12_nicu', 26, 13, { name: 'The hospital, Detroit', outdoor: false, ch: 'detroit', seed: 201, up: 'N' });
      m.wins = G.paintRoom(m.pen, { x: 2, y: 4, w: 11, h: 6, floor: 'checker', fo: lino, wall: 'white', dado: '#8fb3bf', windows: [{ x: 1.2, w: 2, frame: '#f1ece0' }], doors: [{ side: 'right', at: 2, w: 2 }] }, m.rand, m.grid);
      G.paintRoom(m.pen, { x: 15, y: 4, w: 9, h: 6, floor: 'checker', fo: lino, wall: 'white', dado: '#a9d5c5', doors: [{ side: 'left', at: 2, w: 2 }] }, m.rand, m.grid);
      GT.checker(m.pen, 13 * T, 6 * T, 2 * T, 2 * T, m.rand, lino); m.walk(13, 6, 2, 2);
      m.pen.r(13 * T, 6 * T - 4, 2 * T, 4, C.plum).r(13 * T, 8 * T, 2 * T, 4, C.plum);
      m.pen.r(12 * T + 6, 3 * T - 2, 30, 11, '#3d6f7c').r(12 * T + 7, 3 * T - 1, 28, 9, '#eaf4f5');
      m.signs.push({ x: 12 * T + 21, y: 3 * T + 4, text: 'BABY UNIT', size: 4.2, ink: '#2c4f58', latin: true });
      m.put('waitchair', 5.2, 5, { id: 'ch1', dy: 2 }); m.put('waitchair', 6.6, 5, { id: 'ch2', dy: 2 }); m.put('waitchair', 8, 5, { id: 'ch3', dy: 2 });
      m.put('nicudoors', 13.75, 7, { id: 'doorL', dy: 16 });
      m.put(G.prop('bassinet', {}), 18.6, 6, { id: 'cot', dy: 6 }); m.put(G.prop('bassinet', { baby: false }), 18.6, 6, { id: 'cot0', dy: 6, hidden: true });
      m.put('monitor', 20.2, 5, { id: 'mon', dy: 10 }); m.put('waitchair', 17.1, 6, { id: 'mchair', dy: 8 });
      m.lamps.push({ x: 7 * T, y: 7 * T, r: 110, col: 'rgba(255,236,200,.9)', always: true, a: .55 }, { x: 19 * T, y: 7 * T, r: 96, col: 'rgba(225,245,240,.9)', always: true, a: .6 });
      m.fixedAmbient = '#9aa3c8'; m.fixedSky = '#243056';
      m.spot('in', 2.6, 7.4, 'right'); m.spot('in2', 2.6, 8.4, 'right'); m.spot('in3', 2.4, 6.6, 'right');
      m.spot('atdoor', 12.2, 7.3, 'right'); m.spot('mom_wait', 11.4, 7.9, 'right'); m.spot('dad_chair', 7.88, 5.5, 'down'); m.spot('dad_by', 9.6, 7.2, 'right');
      m.spot('through', 15.8, 7.3, 'right'); m.spot('doc_door', 13.9, 7.3, 'left'); m.spot('doc_cot', 19.9, 7.6, 'left'); m.spot('mom_chair', 16.98, 6.8, 'down'); m.spot('mom_by', 17.6, 8.4, 'up');
      m.spot('nurse_cot', 18.4, 8.3, 'up'); m.spot('nurse_off', 22.6, 8.6, 'down'); m.spot('dad_cot', 16.2, 8.2, 'right'); m.spot('view', 18.4, 8.6, 'up'); m.spot('view0', 8.4, 8.6, 'up');
      W.add(m); }
    // B · the other bedside
    { const m = new G.GameMap('v12_ward', 18, 12, { name: 'A hospital room', outdoor: false, ch: 'detroit', seed: 202, up: 'N' });
      m.wins = G.paintRoom(m.pen, { x: 3, y: 4, w: 12, h: 6, floor: 'checker', fo: lino, wall: 'white', dado: '#c9d8e6', windows: [{ x: 7.6, w: 2, frame: '#f1ece0', view: 'roofs' }] }, m.rand, m.grid);
      m.put(G.prop('wardbed', { skin: 3 }), 6.2, 6, { id: 'bed', dy: 6 }); m.put(G.prop('wardbed', { skin: 3, awake: true }), 6.2, 6, { id: 'bed2', dy: 6, hidden: true });
      m.put('waitchair', 9.4, 6, { id: 'chair', dy: 10 }); m.put('backpacks', 9.2, 8, { id: 'bags', dy: -2 }); m.put('monitor', 4.6, 5, { dy: 10 });
      m.lamps.push({ x: 8 * T, y: 7 * T, r: 100, col: 'rgba(235,240,255,.9)', always: true, a: .5 });
      m.fixedAmbient = '#8f97c2'; m.fixedSky = '#3a4a7a';
      m.spot('door', 13.6, 8.6, 'left'); m.spot('chair', 9.28, 6.8, 'down'); m.spot('view', 8.4, 8.4, 'up');
      W.add(m); }
    // C · outside the exam room
    { const m = new G.GameMap('v12_hall', 20, 12, { name: 'Outside the exam room', outdoor: false, ch: 'detroit', seed: 203, up: 'N' });
      m.wins = G.paintRoom(m.pen, { x: 3, y: 4, w: 14, h: 5, floor: 'wood', wall: 'cream', dado: '#8a6a4a', windows: [{ x: 1.2, w: 2, frame: '#f1ece0', view: 'leaves' }] }, m.rand, m.grid);
      m.put(G.prop('examdoor', {}), 12.9, 3, { id: 'xdoor', dy: 12, solid: false }); m.put(G.prop('examdoor', { open: true }), 12.9, 3, { id: 'xdoor2', dy: 12, solid: false, hidden: true });
      m.pen.r(12 * T + 6, 2 * T - 4, 38, 10, C.wood4).r(12 * T + 7, 2 * T - 3, 36, 8, C.cream);
      m.signs.push({ x: 12 * T + 25, y: 2 * T + 1, text: 'EXAM ROOM', size: 4.2, ink: C.ink, latin: true });
      m.put(G.prop('waitchair', { c: '#a9825a' }), 6.2, 5, { id: 'c1', dy: 2 }); m.put(G.prop('waitchair', { c: '#a9825a' }), 7.6, 5, { id: 'c2', dy: 2 });
      m.lamps.push({ x: 10 * T, y: 6 * T, r: 120, col: 'rgba(255,236,200,.9)', always: true, a: .4 });
      m.fixedAmbient = '#fff6e2'; m.fixedSky = null;
      m.spot('doc', 6.08, 5.5, 'down'); m.spot('harun', 7.48, 5.5, 'down'); m.spot('view', 9.4, 7.4, 'up'); m.spot('xdoor', 13.5, 5.4, 'up');
      W.add(m); }
    // D · his room, that night
    { const m = new G.GameMap('v12_dorm', 16, 11, { name: 'The doctor’s room, years ago', outdoor: false, ch: 'detroit', seed: 204, up: 'N' });
      m.wins = G.paintRoom(m.pen, { x: 3, y: 4, w: 10, h: 5, floor: 'wood', wall: 'sage', windows: [{ x: 6.6, w: 2, frame: '#f1ece0' }] }, m.rand, m.grid);
      m.put(G.prop('dormbed', {}), 4.2, 6, { id: 'bed', dy: 6 }); m.put(G.prop('dormbed', { reach: true }), 4.2, 6, { id: 'bed2', dy: 6, hidden: true });
      m.put(G.prop('bedtable', {}), 7.3, 5, { id: 'tbl', dy: 8 }); m.put(G.prop('bedtable', { paper: false }), 7.3, 5, { id: 'tbl2', dy: 8, hidden: true });
      m.put(G.prop('desk', { w: 30 }), 10.4, 5, { dy: 4 }); m.put('backpacks', 10.8, 7, { dy: 0 });
      m.lamps.push({ x: 7.6 * T, y: 5.6 * T, r: 66, col: 'rgba(255,214,150,.95)', always: true, a: .85 });
      m.fixedAmbient = '#59639a'; m.fixedSky = '#243056';
      m.spot('view', 7, 7.4, 'up'); m.spot('bedhead', 5, 6.3, 'down');
      W.add(m); }
  };

  /* ---------- close-ups: hands only, drawn large for a moment ---------- */
  const CU = {};
  function cuPen(fn) { const p = new Pen(84, 50); fn(p); return p.c; }
  /* an adult hand seen from above, fingers to the left, a sleeve to the right */
  const hand = (p, x, y, sk, o) => {
    o = o || {}; const d = G.dk(sk, .2), l = G.lt(sk, .16), sl = o.sleeve || '#f6f3ec';
    p.r(x + 19, y - 3, 84, 18, sl).hl(x + 19, y - 3, 84, G.lt(sl, .3)).hl(x + 19, y + 14, 84, G.dk(sl, .22)).r(x + 17, y - 2, 3, 16, G.dk(sl, .12));
    p.ell(x + 11, y + 6, 8, 7, sk).r(x + 8, y, 10, 13, sk).hl(x + 8, y + 12, 10, d);
    [11, 13, 12, 9].forEach((len, i) => { const fy = y + i * 3 + (i ? 1 : 0); p.r(x + 8 - len, fy, len, 2, sk).p(x + 8 - len, fy, l).hl(x + 9 - len, fy + 2, len - 1, d); });
    p.r(x + 3, y + 13, 9, 3, sk).hl(x + 3, y + 16, 9, d).p(x + 3, y + 13, l);
  };
  const cloth = p => { p.r(0, 0, 84, 50, BL); for (let y = 6; y < 50; y += 12) p.r(0, y, 84, 2, BLs); for (let x = 0; x < 84; x += 7) p.vl(x, 0, 50, 'rgba(160,140,100,.10)'); };
  const corner = (p, k) => { const n = Math.round(24 * k); for (let i = 0; i < n; i++) p.r(6 + i, 36 - i, n - i, 1, BL2); p.hl(6, 36, n, '#b9a880'); for (let i = 0; i < n; i += 5) p.p(6 + i + 2, 36 - i - 1, BLs); };
  CU.fold1 = () => cuPen(p => { cloth(p); corner(p, .7); hand(p, 44, 18, C.skin[2]); });
  CU.fold2 = () => cuPen(p => { cloth(p); corner(p, 1); p.r(6, 37, 26, 2, '#b9a880'); hand(p, 30, 22, C.skin[2]); });
  const sheet = (p, half) => { p.r(0, 0, 84, 50, '#5b4a3c').r(0, 44, 84, 6, '#4a3b30'); const w = half ? 32 : 64; p.r(10, 6, w, 36, '#ffffff').hl(10, 41, w, '#cfd6da').vl(10, 6, 36, '#e9edf0'); for (let y = 12; y < 38; y += 6) p.r(15, y, half ? 22 : 40 + (y % 12 ? 10 : 0), 1, '#c2cad0'); if (half) p.r(42, 8, 2, 34, 'rgba(0,0,0,.14)'); else p.vl(42, 6, 36, '#aab4bb'); };
  CU.paper1 = () => cuPen(p => { sheet(p, false); hand(p, 52, 18, C.skin[2], { sleeve: '#d9a441' }); });
  CU.paper2 = () => cuPen(p => { sheet(p, true); hand(p, 36, 20, C.skin[2], { sleeve: '#d9a441' }); });
  /* a newborn's hand in the opened corner of the blanket, and one of Dad's fingers */
  const baby = (p, closed) => {
    cloth(p); for (let i = 0; i < 22; i++) p.r(40 + i, 2 + i, 40 - i, 1, BL2); p.hl(40, 2, 40, '#b9a880');
    const sk = C.skin[3], d = G.dk(sk, .2), l = G.lt(sk, .16), big = C.skin[4], bd = G.dk(big, .2);
    p.r(8, 22, 16, 12, BL2).hl(8, 22, 16, '#b9a880').r(20, 24, 6, 8, sk);                                // a blanket cuff and a tiny wrist
    p.ell(30, 28, 5, 5, sk).hl(27, 33, 7, d);                                                           // the palm
    if (!closed) { for (let i = 0; i < 4; i++) p.r(34, 23 + i * 3, 6 - (i === 3 ? 1 : 0), 2, sk).p(39 - (i === 3 ? 1 : 0), 23 + i * 3, l).hl(34, 25 + i * 3, 5, d); p.r(28, 21, 4, 2, sk); }
    const fx = closed ? 30 : 46;
    p.r(fx, 25, 84 - fx, 7, big).hl(fx, 25, 84 - fx, G.lt(big, .14)).hl(fx, 31, 84 - fx, bd).r(fx - 2, 26, 2, 5, big).r(fx - 1, 26, 3, 2, G.lt(big, .3));     // Dad's finger, a pale nail at its tip
    p.r(70, 20, 14, 17, '#2f4a6e').hl(70, 20, 14, '#4a6a94');                                           // his shirt cuff
    if (closed) { for (let i = 0; i < 4; i++) p.r(34 + i * 3, 23, 2, 11, sk).vl(36 + i * 3, 24, 9, d).p(34 + i * 3, 23, l); p.r(30, 34, 6, 2, sk).hl(30, 36, 6, d); }
  };
  CU.hand1 = () => cuPen(p => baby(p, false));
  CU.hand2 = () => cuPen(p => baby(p, true));
  /* six years later, at the classroom door: the same finger, and a hand that lets it go */
  const door = (p, held) => {
    p.r(0, 0, 84, 50, '#bfe0d2').r(0, 40, 84, 10, '#e8dcc0').hl(0, 40, 84, '#cbbf9f'); p.r(58, 0, 26, 40, '#a9825a').vl(58, 0, 40, '#c9a57c').r(62, 4, 18, 14, '#8f6a45').r(62, 22, 18, 14, '#8f6a45').p(60, 20, '#e9c860');
    const big = C.skin[4], bd = G.dk(big, .2), sk = C.skin[3], d = G.dk(sk, .2);
    p.r(30, 0, 14, 14, '#2f4a6e').hl(30, 13, 14, '#1f3554').r(31, 14, 12, 8, big).hl(31, 21, 12, bd).r(35, 22, 4, 13, big).vl(38, 22, 13, bd).r(35, 34, 4, 1, G.lt(big, .3));     // Dad's hand, one finger held down
    if (held) { p.r(6, 30, 20, 9, '#e0a62e').hl(6, 38, 20, '#b98420').r(24, 28, 10, 8, sk).hl(24, 35, 10, d); for (let i = 0; i < 3; i++) p.r(33, 26 + i * 3, 7, 2, sk).hl(33, 28 + i * 3, 7, d); }
    else { p.r(0, 34, 16, 9, '#e0a62e').hl(0, 42, 16, '#b98420').r(14, 33, 9, 8, sk).hl(14, 40, 9, d); for (let i = 0; i < 4; i++) p.r(22, 31 + i * 3, 6, 2, sk).hl(22, 33 + i * 3, 5, d); }
  };
  CU.door1 = () => cuPen(p => door(p, true));
  CU.door2 = () => cuPen(p => door(p, false));
  let cuEl = null;
  V.closeup = async function (id, o) {
    o = o || {};
    if (!CU[id]) return;
    if (G.replay) return;
    if (!cuEl) { cuEl = G.el('div', { id: 'closeup' }); document.getElementById('ui').append(cuEl); }
    const c = CU[id](); cuEl.innerHTML = ''; cuEl.append(c); cuEl.hidden = false; cuEl.classList.add('on');
    if (o.hold) return;
    await G.wait(o.ms || 1500);
    if (!o.keep) V.closeupOff();
  };
  V.closeupOff = function () { if (cuEl) { cuEl.classList.remove('on'); cuEl.hidden = true; cuEl.innerHTML = ''; } };

  /* ---------- skipping ---------- */
  class Skip extends Error { }
  let skipEl = null, skipping = false, live = false;
  function skipButton(on) {
    if (!skipEl) {
      skipEl = G.el('button', { id: 'introSkip', html: '<kbd>X</kbd>' + G.esc(X.miracle.skip) });
      document.getElementById('ui').append(skipEl);
      skipEl.addEventListener('click', askSkip);
      addEventListener('keydown', e => { if (live && e.code === 'KeyX' && !e.repeat) askSkip(); });
    }
    skipEl.hidden = !on; live = !!on;
  }
  let asking = false;
  async function askSkip() {
    if (!live || asking || skipping) return; asking = true;
    const M = X.miracle, box = G.el('div', { id: 'introAsk', html: `<div class="sheet"><h2>${G.esc(M.skipAsk)}</h2><div class="btns"><button class="b" data-k="yes">${G.esc(M.skipYes)}</button><button class="b alt" data-k="no">${G.esc(M.skipNo)}</button></div></div>` });
    document.getElementById('ui').append(box); G.paused = true;
    const k = await new Promise(res => { box.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) res(b.dataset.k); }); setTimeout(() => { const b = box.querySelector('button'); if (b) b.focus(); }, 40); });
    box.remove(); G.paused = false; asking = false;
    if (k === 'yes') { skipping = true; ui.clearTalk(); V.closeupOff(); if (V._skipNow) V._skipNow(); }
  }
  /* every wait in the scene goes through here, so a skip is noticed at once */
  const guard = async p => { if (skipping) { Promise.resolve(p).catch(() => { }); throw new Skip(); } let out; try { out = await Promise.race([p, new Promise((_, rej) => { V._skipNow = () => rej(new Skip()); })]); } finally { V._skipNow = null; } if (skipping) throw new Skip(); return out; };

  /* ---------- the scene ---------- */
  const M = () => X.miracle;
  const say = (a, t, who, o) => guard(ui.say(a, t, Object.assign({ who }, o || {})));
  const vo = (t, who) => guard(ui.say(null, t, { who, vo: true }));
  const wait = ms => guard(G.wait(ms));
  const cap = (t, ms) => ui.caption(`<b>${G.esc(t)}</b>`, ms || 4200);
  const show = (m, id, on) => { const x = W.maps[m].spots['@' + id]; x.hidden = !on; if (x.sol) W.maps[m].grid.rect(x.sol[0], x.sol[1], x.sol[2], x.sol[3], on ? 1 : 0); };
  const doors = open => { show('v12_nicu', 'doorL', !open); };
  const cast = (id, look, map, spot, o) => G.cast(id, look, map, spot, Object.assign({ speed: 46 }, o || {}));
  const cut = async (map, spot, amb) => { await guard(ui.fade(true, 500)); N.clear(); if (amb) W.maps[map].fixedAmbient = amb; await W.go(map, spot, { nofade: true }); pl.hidden = true; W.snapCam(); };
  const open = () => guard(ui.fade(false, 600));

  async function part1() {
    const m = W.maps.v12_nicu; doors(true); show('v12_nicu', 'cot', false); show('v12_nicu', 'cot0', false);
    await cut('v12_nicu', 'view0');
    const nurse = cast('nurse', 'nurse', 'v12_nicu', 'in'), mom = cast('ruth', 'ruth', 'v12_nicu', 'in2'), dad = cast('marcus', 'marcus', 'v12_nicu', 'in3');
    nurse.push = G.prop('bassinet', { solid: false }); mom.carry = 'blanketfold'; W.focus = mom;
    await open(); cap(M().capNight, 5200);
    // the nurse wheels him to the doors; Mom keeps pace
    const a = m.spots.atdoor, b = m.spots.mom_wait;
    nurse.walkTo(a.x, a.y, { speed: 52 }); await guard(mom.walkTo(b.x, b.y, { speed: 52 }));
    await guard(nurse.walkSpot('through', { speed: 52 })); nurse.push = null; show('v12_nicu', 'cot', true); nurse.walkSpot('nurse_off'); doors(false); mom.dir = 'right'; if (G.sfx) G.sfx('door');
    let seated = false; (async () => { try { await dad.walkSpot('dad_by'); if (!seated) await dad.walkSpot('dad_chair'); if (!seated) dad.sit = 'down'; } catch (e) { } })();
    await wait(1700);
    await say(mom, M().mPray, M().whoMomQuiet, { quiet: true });
    // time passes; Dad has fallen asleep; the doors open
    await guard(ui.fade(true, 700)); await wait(350); seated = true; dad.stop(); dad.place(m.spots.dad_chair); dad.sit = 'down'; G.emote(dad, 'z', 9e5); nurse.map = 'limbo';
    const doc = cast('doctor', 'doctor', 'v12_nicu', 'doc_door'); doors(true); cap(M().capLater, 3600);
    await guard(ui.fade(false, 700)); if (G.sfx) G.sfx('door');
    W.focus = doc; mom.faceTo(doc); await wait(700);
    doc.walkSpot('doc_cot'); await guard(mom.walkSpot('mom_by')); W.focus = null; pl.place(m.spots.view); mom.faceTo(doc); doc.faceTo(mom);
    await say(doc, M().dHold, M().whoDoctor);
    await say(mom, M().mWaiting, M().whoMom);
    // she opens the blanket; he settles the baby into her arms
    await guard(mom.walkSpot('mom_chair')); mom.sit = 'down'; await wait(350);
    show('v12_nicu', 'cot', false); show('v12_nicu', 'cot0', true); mom.carry = null;
    await guard(G.fxFly('bundle', { x: m.spots['@cot'].x + 9, y: m.spots['@cot'].y + 10 }, { x: mom.x, y: mom.y - 12 }, 900, 6)); mom.carry = 'bundle'; doc.faceTo(mom);
    await say(doc, '', M().whoDoctor, { ar: G.SHAHADAH.phrases, quiet: true, note: M().shahadahNote, src: M().shahadahSrc });
    await say(mom, M().mWhat, M().whoMom);
    await say(doc, M().dShahadah, M().whoDoctor);
    await say(mom, M().mAsk, M().whoMom);
    await say(doc, M().dStart, M().whoDoctor);
    await guard(V.closeup('fold1', { ms: 1700 }));
  }
  async function part2() {
    const m = W.maps.v12_ward; show('v12_ward', 'bed', true); show('v12_ward', 'bed2', false);
    await cut('v12_ward', 'view', '#8f97c2'); m.fixedSky = '#3a4a7a';
    const y = cast('docY', 'doctorYoung', 'v12_ward', 'door'); W.focus = y;
    await open(); cap(M().capCollege, 5200);
    await guard(y.walkSpot('chair')); y.sit = 'down'; await wait(500);
    await vo(M().vAttack, M().whoRemember);
    // morning light reaches the bed; the friend stirs
    for (const [c, sky] of [['#a9aed0', '#7a86b8'], ['#d9cfd0', '#f0c8a8'], ['#ffe9c4', null]]) { m.fixedAmbient = c; m.fixedSky = sky; await wait(420); }
    show('v12_ward', 'bed', false); show('v12_ward', 'bed2', true); y.hop = 1; G.emote(y, 'warm', 1500); await wait(1200);
    await vo(M().vBetter, M().whoRemember);
    await vo(M().vJesus, M().whoRemember);
  }
  async function sheetPanel() {
    const Mi = M(), words = G.WORSHIP.recitationCards.fatihah.arabic[0].split(' ');   // the carried line, split at its own spaces so two parts can be pointed at; not a character is changed
    const a = words.slice(0, 2).join(' '), b = words.slice(2).join(' ');
    const html = `<div class="step">${G.esc(Mi.sheetTitle)}</div><button class="sheetcard" id="v12sheet" type="button" aria-label="${G.esc(Mi.sheetAgain)}"><span class="sheetline ar" dir="rtl" lang="ar"><span class="seg" data-s="a">${G.esc(a)}</span> <span class="seg" data-s="b">${G.esc(b)}</span></span><span class="sheetcap" data-c="a"><b>${G.esc(Mi.sheetA)}</b><small>${G.esc(Mi.sheetAnote)}</small></span><span class="sheetcap" data-c="b"><b>${G.esc(Mi.sheetB)}</b><small>${G.esc(Mi.sheetBnote)}</small></span><span class="sheethint">${G.esc(Mi.sheetAgain)}</span></button><div class="src">${G.esc(Mi.sheetSrc)}</div>`;
    const p = ui.ask(html, [{ t: Mi.sheetGo }]);
    const el = document.getElementById('v12sheet');
    if (el) {
      let run = 0;
      const point = async () => { const me = ++run, on = k => { if (me !== run || !el.isConnected) return; el.dataset.on = k; }; on(''); await G.idle(350); on('a'); await G.idle(1700); on('b'); await G.idle(1900); on('ab'); };
      el.addEventListener('click', point); point();
    }
    await guard(p); ui.closePanel();
  }
  async function part3() {
    show('v12_hall', 'xdoor', true); show('v12_hall', 'xdoor2', false);
    await cut('v12_hall', 'view');
    const y = cast('docY', 'doctorYoung', 'v12_hall', 'doc'), h = cast('harun', 'harun', 'v12_hall', 'harun'); y.sit = 'down'; h.sit = 'down'; y.carry = 'practicesheet'; h.carry = 'practicesheet';
    await open(); cap(M().capExam, 5200); await wait(900); h.hop = .6; await wait(600);
    await say(y, M().yTrouble, M().whoYoung);
    await say(h, M().hTrust, M().whoHarun);
    await say(y, M().yBismillah, M().whoYoung);
    await say(h, M().hName, M().whoHarun);
    await say(y, M().yRest, M().whoYoung);
    await sheetPanel();
    await say(y, M().yMe, M().whoYoung);
    await say(h, M().hCare, M().whoHarun);
    // the exam door opens; he folds the paper and puts it in his pocket
    show('v12_hall', 'xdoor', false); show('v12_hall', 'xdoor2', true); if (G.sfx) G.sfx('door'); await wait(500);
    h.carry = null; await guard(G.fxFly('practicesheet', { x: h.x, y: h.y - 14 }, { x: y.x, y: y.y - 14 }, 520, 8)); y.hop = .6; await wait(450); y.carry = null; await wait(700);
  }
  async function part4() {
    show('v12_dorm', 'bed', true); show('v12_dorm', 'bed2', false); show('v12_dorm', 'tbl', true); show('v12_dorm', 'tbl2', false);
    await cut('v12_dorm', 'view');
    const m = W.maps.v12_dorm, at = { x: m.spots.bedhead.x, y: m.spots.bedhead.y, look: null };
    await open(); cap(M().capRoom, 4600); await wait(1100);
    show('v12_dorm', 'bed', false); show('v12_dorm', 'bed2', true); await wait(500); show('v12_dorm', 'tbl', false); show('v12_dorm', 'tbl2', true); await wait(500);
    await guard(ui.say(at, M().tFirst, { who: M().whoThinking, thought: true }));
    await guard(ui.say(at, M().tDecree, { who: M().whoThinking, thought: true }));
    await vo(M().vAsking, M().whoRemember);
    // he folds the paper along its old crease; the same movement finishes the fold in the blanket
    await guard(V.closeup('paper1', { ms: 900, keep: true })); await guard(V.closeup('paper2', { ms: 1100, keep: true }));
  }
  async function part5() {
    const m = W.maps.v12_nicu; doors(true); show('v12_nicu', 'cot', false); show('v12_nicu', 'cot0', true);
    await guard(ui.fade(true, 450)); N.clear(); await W.go('v12_nicu', 'view', { nofade: true }); pl.hidden = true; W.snapCam();
    const mom = cast('ruth', 'ruth', 'v12_nicu', 'mom_chair'), doc = cast('doctor', 'doctor', 'v12_nicu', 'doc_cot'), dad = cast('marcus', 'marcus', 'v12_nicu', 'dad_chair');
    mom.sit = 'down'; mom.carry = 'bundle'; dad.sit = 'down'; doc.faceTo(mom);
    await guard(V.closeup('fold1', { ms: 500, keep: true })); await guard(ui.fade(false, 500)); await guard(V.closeup('fold2', { ms: 1200 }));
    cap(M().capBack, 5200); await wait(700);
    await say(doc, M().dTonight, M().whoDoctor);
    await say(doc, M().dSaid, M().whoDoctor);
    await say(mom, M().mThanks, M().whoMom);
    mom.hop = .5; await wait(500);
    await say(mom, M().mMiracle, M().whoMomSon);
    await vo(M().mLater, M().whoMomLater);
    // Dad comes in and offers one finger
    dad.sit = null; await guard(dad.walkTo(m.spots.atdoor.x, m.spots.atdoor.y, { speed: 60 })); await guard(dad.walkSpot('dad_cot', { speed: 60 })); dad.faceTo(mom); doc.walkSpot('nurse_off');
    await V.closeup('hand1', { hold: true });
    await guard(ui.choose([{ id: 'hand', t: M().hold, act: true }], { label: M().holdLabel, q: false }));
    await V.closeup('hand2', { hold: true }); G.emote(dad, 'warm', 1800); G.emote(mom, 'warm', 1800); await wait(2200);
  }
  const PARTS = [part1, part2, part3, part4, part5];

  /* the birth record: written once, whether the opening was played or skipped */
  V.birthRecord = function () {
    const s = S(); if (s.flags.firstMemory) return false;
    s.flags.firstMemory = true; s.flags.miracle = skipping ? 'skipped' : 'played';
    L.event('memory', M().memory, { person: 'marcus' });
    L.learn('ruth', M().learnRuth);
    return true;
  };
  V.intro = async function () {
    const s = S(), m = W.maps.v12_nicu;
    G.setChapter('detroit'); s.age = 0; s.clock.day = 1; s.clock.min = 23 * 60 + 10; G.clockHold = true; pl.hidden = true;
    skipping = false; skipButton(true); document.getElementById('ui').classList.add('intro');
    try {
      for (let i = Math.max(1, s.flags.introPart || 1); i <= PARTS.length; i++) { s.flags.introPart = i; G.save(); await PARTS[i - 1](); }
    } catch (e) { if (!(e instanceof Skip)) throw e; }
    finally { skipButton(false); V.closeupOff(); ui.clearTalk(); ui.closePanel(); ui.clearCaption(); document.getElementById('ui').classList.remove('intro'); W.focus = null; for (const k of ['v12_ward']) W.maps[k].fixedAmbient = '#8f97c2'; }
    V.birthRecord(); delete s.flags.introPart;
    await ui.fade(true, 800); N.clear(); V.closeupOff();
    skipping = false;
  };
})();

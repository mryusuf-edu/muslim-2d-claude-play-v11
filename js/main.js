'use strict';
/* Boot, title screen, saved lives, pause, and the cards that explain sources and coverage. */
(function () {
  const ui = G.ui, W = G.world, pl = G.player, $ = id => document.getElementById(id), esc = G.esc;
  const TITLE = $('title'), PAUSE = $('pause');
  const q = new URLSearchParams(location.search);
  G.DEV = q.get('dev') === '1';

  // build every map once
  G.buildDetroit(); G.buildBellwether(); G.buildMorocco();
  G.buildBwStreet(); G.buildBwApartment(); G.buildBwLibrary();
  G.buildDetHome(); G.buildDetSchool(); G.buildChiStreet(); G.buildChiSchool(); G.buildChiHome(); G.buildChiEli(); G.buildUniCampus(); G.buildUniLibrary();
  G.buildMadStreet(); G.buildMadHome(); G.buildMadMasjid();
  G.buildMorTown(); G.buildMorHome(); G.buildMorSchool(); G.joinSchoolLane(); G.ramadanMaps();
  G.buildHjHaram(); G.buildHjLodging(); G.buildHjMina(); G.buildHjArafah(); G.buildHjMuzdalifah(); G.buildHjJamarat(); G.buildHjHady(); G.hajjMaps(); G.yearsMaps(); G.v11.maps(); G.v11.hajjMaps(); G.v12.introMaps();
  G.buildEgyptStreet(); G.buildEgyptRoom(); G.buildEgyptShop(); G.buildEgyptClass(); G.buildEgyptMasjid();
  G.detroitInit(W.maps.detroit); G.bellwetherInit(W.maps.bellwether); G.bwInit(); G.ramadanInit(); G.growingInit(); G.madinahInit(); G.egyptInit(); G.moroccoInit(); G.hajjInit(); G.yearsInit(); G.guideInit(); G.doorsInit(); G.v11.init(); G.v11.eidInit(); G.v12.init();

  let slot = +(localStorage.getItem(G.SAVE_PREFIX + 'lastSlot') || 1), titleNote = '', shownNote = '', livesOpen = false;
  const placeOf = s => { const c = G.CHAPTERS[s.chapter] || {}, m = W.maps[s.map]; return (m && m.name) || c.place || ''; };
  const ageOf = s => s.age != null ? s.age : (G.CHAPTERS[s.chapter] || {}).age;
  function when(t) {
    if (!t) return '';
    const d = new Date(t), now = new Date(), mins = Math.round((now - d) / 60000), hm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (mins < 2) return 'saved just now'; if (mins < 60) return 'saved ' + mins + ' minutes ago';
    if (d.toDateString() === now.toDateString()) return 'saved today, ' + hm;
    return 'saved ' + d.toLocaleDateString([], { day: 'numeric', month: 'short' }) + ', ' + hm;
  }
  function summary(s) {
    if (!s) return null;
    return `Daniel, age ${ageOf(s)} · ${placeOf(s)}${s.chapter === 'egypt' ? ' · Day ' + s.clock.day : ''} · ${s.money.credits} Credits · ${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people met`;
  }
  function lifeline() {
    const pts = [[0, 'Detroit', 1, 3], [10, 'Chicago', 1, 15], [18, 'University', 1, 28], [22, 'Bellwether', 1, 41], [25, 'Egypt', 1, 53], [27, 'Madinah', 1, 64], [29, 'Morocco', 1, 74], [57, 'Hajj', 1, 85], [100, 'Family Eid', 1, 96]];
    return `<div class="lifeline"><div class="bar"></div><div class="seg lived" style="left:0;width:70%"></div><div class="seg imagined" style="left:70%;right:0"></div>${pts.map((p, i) => `<div class="pt ${i % 2 ? 'lo' : ''}" style="left:${p[3]}%;${p[2] ? '' : 'opacity:.5'}">${p[1]}<br>${p[0]}</div>`).join('')}</div>`;
  }
  const AGES = [{ id: 'chicago', label: 'Maple Street · age 10', small: 'fifth grade, Eli, the court' }, { id: 'university', label: 'Cedar Bluff · age 18', small: 'the seat by the lamp, the terrace, graduation' }, { id: 'bellwether', label: 'Bellwether · age 22', small: 'the library shift, the search, the shahadah' }, { id: 'ramadan', label: 'First Ramadan · age 23', small: 'the meal before dawn, a long day, sunset, the morning of Eid' }, { id: 'egypt', label: 'Palm Lane · age 25', small: 'the neighborhood from the first playable' }, { id: 'madinah', label: 'Madinah · age 27', small: 'the date grove, two walks to the masjid, the family table' }, { id: 'morocco', label: 'Morocco · age 29', small: 'the park wall, then the studio and its first invoice' }, { id: 'middle', label: 'The pantry · age 42', small: 'a stock sheet and a promise; then two sons and a team list at 51' }, { id: 'hajj', label: 'Hajj · age 57', small: 'the bag by the door, eighteen stops with the group, home again' }, { id: 'elder', label: 'The later years · age 62', small: 'a list, a message, the bench, the chair, and Eid at a hundred' }];
  G.showTitle = function () {
    G.abortScenes(); G.stop(); G.paused = false; PAUSE.hidden = true; $('device').hidden = true; ui.closePanel(); ui.clearTalk(); ui.closeCard();
    const saves = [1, 2, 3].map(n => G.load(n));
    // Continue goes to the life saved most recently; a new life goes to the first empty place
    let last = 0; saves.forEach((s, i) => { if (s && (!last || (s.savedAt || 0) > (saves[last - 1].savedAt || 0))) last = i + 1; });
    if (saves[slot - 1] && last && (saves[slot - 1].savedAt || 0) >= (saves[last - 1].savedAt || 0)) last = slot;
    const free = saves.findIndex(s => !s) + 1, cur = last ? saves[last - 1] : null;
    TITLE.hidden = false;
    // v1.1 (child review): one line and the buttons that start play; the rest is in About, and the lives behind “Your lives”
    const kept = saves.filter(Boolean).length, open = livesOpen || !cur;
    TITLE.innerHTML = `<div class="sheet title-short"><h1 class="logo">MUSLIM: <span>Daniel’s Life</span></h1>
      <p class="tl">One whole life, from a first morning in Detroit to a family Eid at one hundred.</p>
      <div class="btns">
        ${cur ? `<button class="b" data-a="continue" data-n="${last}">Continue · Life ${last}<small>${esc(summary(cur))} · ${esc(when(cur.savedAt))}</small></button>` : ''}
        <button class="b ${cur ? 'alt' : ''}" data-a="begin">New life<small>Detroit, the first morning${free ? ' · kept as Life ' + free : ''}</small></button>
        <button class="b alt" data-a="pick">Start at another age<small>ten chapters, from Maple Street at 10 to Hajj at 57</small></button>
      </div>
      ${titleNote ? `<p class="note">${esc(titleNote)}</p>` : ''}
      ${open && kept ? `<div class="h">Your lives · kept in this browser</div><div class="lives">${[1, 2, 3].map(n => { const s = saves[n - 1]; return `<div class="life ${s ? '' : 'empty'}"><div class="what"><b>Life ${n}</b>${s ? `<span>${esc(summary(s))}</span><small>${esc(when(s.savedAt))}${s.resume ? ' · saved part-way through a scene' : ''}</small>` : '<span>Empty</span><small>a new life can be kept here</small>'}</div><div class="acts">${s ? `<button class="b sm" data-life="go" data-n="${n}">Continue</button><button class="b sm quiet" data-life="erase" data-n="${n}">Erase</button>` : `<button class="b sm alt" data-life="new" data-n="${n}">New life here</button>`}</div></div>`; }).join('')}</div>` : ''}
      <div class="links">${kept ? `<button class="lk" data-a="lives">${open ? 'Hide lives' : 'Your lives · ' + kept + ' of 3'}</button>` : ''}<button class="lk" data-a="options">Options</button><button class="lk" data-a="walk">How to play</button><button class="lk" data-a="about">About</button><button class="lk" data-a="qa">QA</button></div></div>`;
    shownNote = titleNote; titleNote = '';
    ui.hud();
  };
  /* where a new life is kept: the first empty place, or one the player picks to give up */
  async function placeForNew(want) {
    const saves = [1, 2, 3].map(n => G.load(n));
    let n = want || saves.findIndex(s => !s) + 1;
    if (!n) {
      const r = await ui.card(`<h2>All three lives are in use</h2><p>A new life needs one of the three places. Pick the life to give up; you will be asked once more before anything is erased.</p>`, [1, 2, 3].map(k => ({ id: 'r' + k, label: 'Replace Life ' + k, small: summary(saves[k - 1]), cls: 'alt' })).concat([{ id: 'back', label: 'Back · keep all three' }]));
      if (r === 'back') return 0; n = +r.slice(1);
    }
    if (saves[n - 1]) { const r = await ui.card(`<h2>Start over in Life ${n}?</h2><p><b>${esc(summary(saves[n - 1]))}</b> will be erased with its checkpoint. This cannot be undone. The other two lives are not touched.</p>`, [{ id: 'no', label: 'Go back · keep it' }, { id: 'yes', label: 'Erase it and start a new life', cls: 'alt' }]); if (r !== 'yes') return 0; G.erase(n); }
    return n;
  }
  const pickAge = () => ui.card(`<h2>New life at another age</h2><p>Everything before the age you pick is carried into Daniel’s record as <span class="tag given">given</span> history. Everything from there on is played.</p>`, AGES.concat([{ id: 'back', label: 'Back', cls: 'quiet' }]));
  async function newLife(a, want) {
    if (a === 'pick') { a = await pickAge(); if (a === 'back') return; }
    const n = await placeForNew(want); if (!n) { G.showTitle(); return; }
    slot = n; localStorage.setItem(G.SAVE_PREFIX + 'lastSlot', slot);
    G.abortScenes(); TITLE.hidden = true; await ui.fade(true, 300);
    G.newState(a, slot); G.applySettings(); G.start();
    await G.run(() => a === 'begin' ? G.startBirth() : ENTRY[a]({}), { live: true });
  }
  TITLE.addEventListener('click', async e => {
    const b = e.target.closest('[data-a],[data-life]'); if (!b) return;
    const n = +b.dataset.n || 0;
    if (b.dataset.life === 'go') { const s = G.load(n); if (s) { slot = n; localStorage.setItem(G.SAVE_PREFIX + 'lastSlot', slot); startFrom(s); } return; }
    if (b.dataset.life === 'erase') {
      const s = G.load(n); if (!s) return;
      const r = await ui.card(`<h2>Erase Life ${n}?</h2><p><b>${esc(summary(s))}</b></p><p>This removes the saved life and its checkpoint from this browser. It cannot be undone. The other lives are not touched.</p>`, [{ id: 'no', label: 'Keep it' }, { id: 'yes', label: 'Erase Life ' + n, cls: 'alt' }]);
      if (r === 'yes') { G.erase(n); titleNote = 'Life ' + n + ' was erased. The other lives are as they were.'; } else titleNote = 'Nothing was erased.';
      livesOpen = true; G.showTitle(); return;
    }
    if (b.dataset.life === 'new') { const r = await ui.card(`<h2>A new life in Life ${n}</h2>`, [{ id: 'begin', label: 'Detroit, the first morning', small: 'the whole life in order, nothing given' }, { id: 'pick', label: 'Another age', small: 'earlier years are carried as given history' }, { id: 'back', label: 'Back', cls: 'quiet' }]); if (r !== 'back') await newLife(r, n); return; }
    const a = b.dataset.a;
    if (a === 'lives') { livesOpen = !livesOpen; titleNote = shownNote; G.showTitle(); return; }   // the note just shown stays
    if (a === 'qa') { G.QA.open(); return; }
    if (a === 'options') { G.options.open(); return; }
    if (a === 'about') { await G.showAbout(); return; }
    if (a === 'walk') { await G.showWalk(); return; }
    if (a === 'continue') { const s = G.load(n || slot); if (s) { slot = n || slot; localStorage.setItem(G.SAVE_PREFIX + 'lastSlot', slot); startFrom(s); } return; }
    await newLife(a);
  });
  const ENTRY = { chicago: o => G.startChicago(o), university: o => G.startUniversity(o), bellwether: o => G.startBellwether(o), ramadan: o => G.startRamadan(o), egypt: o => G.startEgypt(o), madinah: o => G.startMadinah(o), morocco: o => G.startMorocco(o), hajj: o => G.startHajj(o), middle: o => G.startMiddle(o), elder: o => G.startElder(o) };
  G.entryFns = ENTRY;
  async function startFrom(s) {
    G.abortScenes();
    const resume = s.resume || null; delete s.resume;
    TITLE.hidden = true; await ui.fade(true, 300);
    G.state = s; G.applySettings(); G.v11.backfill(); G.start();
    const pos = s.pos && s.pos.x ? { x: s.pos.x, y: s.pos.y, dir: s.pos.dir } : null, map = s.map;
    await G.run(async () => {
      if (s.chapter === 'detroit') {
        const part = s.flags.detPart;
        if (!part && s.entry === 'begin' && !s.flags.firstMemory) await G.startBirth();
        else if (part === 'school') await G.startDetSchool({ load: true });
        else if (part === 'home') await G.startDetHome({ load: true });
        else { await G.startDetroit(); if (pos && map === 'detroit') { pl.place(pos); W.snapCam(); } if (s.flags.hasStone && !s.flags.threw) pl.carry = null; }
      }
      else if (s.chapter === 'chicago') await G.startChicago({ load: true });
      else if (s.chapter === 'university') await G.startUniversity({ load: true });
      else if (s.chapter === 'bellwether') { await G.startBellwether({ load: true }); if (s.back && pos && map === 'bellwether') { pl.place(pos); W.snapCam(); } }
      else if (s.chapter === 'ramadan') await G.startRamadan({ load: true });
      else if (s.chapter === 'madinah') await G.startMadinah({ load: true });
      else if (s.chapter === 'morocco') await G.startMorocco({ load: true });
      else if (s.chapter === 'hajj') await G.startHajj({ load: true });
      else if (s.chapter === 'middle') await G.startMiddle({ load: true });
      else if (s.chapter === 'elder') await G.startElder({ load: true });
      else await G.startEgypt({ load: true });
    }, { live: true });
    // a life saved part-way through a scene goes back into that scene, at the choice that was not yet answered
    if (resume && G.state === s) { G.pendingResume = resume; G.resumeScene(); }
  }
  G.resumeState = startFrom;

  /* ---------- pause ---------- */
  let saveNote = '';
  G.pauseMenu = function () {
    if (!PAUSE.hidden) { PAUSE.hidden = true; G.paused = false; saveNote = ''; return; }
    if (!G.state) return;
    G.paused = true; G.save();
    const cp = G.loadCheckpoint('egypt', G.state.slot), mid = !!(G.scene && !G.scene.live);
    PAUSE.hidden = false;
    PAUSE.innerHTML = `<div class="sheet" style="max-width:480px"><h2>Paused</h2><p class="fine">Only this screen stops the clock. ${esc(G.saveLine())}.</p>
      ${saveNote ? `<p class="note ok">${esc(saveNote)}</p>` : ''}
      <div class="btns"><button class="b" data-a="resume">Resume</button><button class="b alt" data-a="save">Save now<small>${mid ? 'in the middle of this scene: you will come back to it' : 'the life is also saved as you play'}</small></button><button class="b alt" data-a="title">${esc(G.V12.pages.saveLeave)}<small>${esc(G.V12.pages.saveLeaveSmall)}</small></button></div>
      <div class="btns"><button class="b alt" data-a="options">Options<small>text, sound, display, keys, motion</small></button>${cp && G.state.chapter !== 'detroit' && G.state.chapter !== 'bellwether' ? '<button class="b alt" data-a="rewind">Return to the arrival in Palm Lane<small>your own earned checkpoint</small></button>' : ''}</div>
      <div class="h">QA</div><div class="btns"><button class="b quiet" data-a="qatools">${G.QA.tools ? 'Hide' : 'Show'} QA tools<small>clock, speed, next step, a report to copy</small></button><button class="b quiet" data-a="qamenu">QA menu<small>save, then jump to another part of the game</small></button></div></div>`;
  };
  PAUSE.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'resume') { PAUSE.hidden = true; G.paused = false; saveNote = ''; G.input.clear(); }
    else if (a === 'save') {
      const mid = !!(G.scene && !G.scene.live); if (mid) G.scene.asked = true;
      G.save();
      saveNote = 'Saved · ' + G.saveLine() + (mid ? '. You are part-way through a scene: when you continue, it comes back to the choice you have not answered yet, or to the start of the scene. Nothing is counted twice.' : '.');
      PAUSE.hidden = true; G.pauseMenu();
    }
    else if (a === 'title') { if (G.scene && !G.scene.live) G.scene.asked = true; G.save(); titleNote = 'Saved · ' + G.saveLine() + '.'; PAUSE.hidden = true; G.paused = false; saveNote = ''; G.npc.clear(); G.showTitle(); }
    else if (a === 'options') { G.options.open(); }
    else if (a === 'qatools') { G.QA.setTools(!G.QA.tools); PAUSE.hidden = true; G.paused = false; G.input.clear(); }
    else if (a === 'qamenu') { G.save(); PAUSE.hidden = true; G.paused = false; G.npc.clear(); G.showTitle(); G.QA.open(); }
    else if (a === 'rewind') { const cp = G.loadCheckpoint('egypt', G.state.slot); PAUSE.hidden = true; G.paused = false; const r = await ui.card(`<h2>Return to the arrival in Palm Lane?</h2><p>This replaces the life in progress with the checkpoint saved when Daniel first arrived. Everything after that moment is undone.</p>`, [{ id: 'no', label: 'Keep playing' }, { id: 'yes', label: 'Return to the arrival', cls: 'alt' }]); if (r === 'yes' && cp) { cp.flags.egyptStarted = false; cp.savedAt = Date.now(); G.npc.clear(); await startFrom(cp); } }
  });

  /* leave for the title from a card that ends a scene: the scene has done its work, so the life is saved as it stands */
  G.toTitle = function () { if (G.scene) G.scene.live = true; G.save(); titleNote = 'Saved · ' + G.saveLine() + '.'; G.npc.clear(); G.showTitle(); };

  /* ---------- cards ---------- */
  G.showAbout = async function () {
    const v = (document.querySelector('script[src*="main.js"]') || { src: '' }).src.split('?v=')[1] || '';
    for (;;) {
      const r = await ui.card(`<h2>About</h2>
        <div class="box"><h3>MUSLIM: Daniel’s Life · ${esc(G.BUILD)}</h3>
        <p>One life, from the night Daniel was born in Detroit to a family Eid at one hundred. The years to about thirty adapt what the author remembers; the years after are imagined for the game, and their cards say so. The opening, “My Little Miracle”, follows a script the author supplied. A private playtest: nothing in it has been approved by a qualified reviewer.</p>
        <p>As a boy Daniel asks why he is here. Played in order the life goes through Detroit, Maple Street near Chicago, Cedar Bluff University, Bellwether (with his first Ramadan), Palm Lane in Egypt, Madinah and Morocco; then the imagined years, from his own worktable at 31 to the Eid at 100. “Start at another age” on the title begins at any of ten chapters.</p>
        ${lifeline()}<p class="fine"><span class="tag lived">teal</span> years Daniel remembers <span class="tag imagined">violet</span> imagined years, 30 to 100. Every place on the line is playable.</p></div>
        <div class="box" style="margin-top:8px"><h3>Credits</h3><ul>
        <li><b>Story, direction and review:</b> Yusuf, with playtest notes from Naïm.</li>
        <li><b>Code, pixel art, sound effects and tests:</b> Claude (Anthropic), working to that direction. Every picture is drawn by the game’s own code; the four sound effects are made in the browser as the game runs. Nothing is borrowed from another game.</li>
        <li><b>Religious wording:</b> carried from the project’s sourced packets with their review status; see Sources.</li></ul></div>
        <div class="box" style="margin-top:8px"><h3>Technical</h3><ul>
        <li>Claude Prototype 2, version ${esc(G.BUILD)} · web files ${esc(v ? '?v=' + v : 'unversioned')} · internal stage Claude 08.</li>
        <li>Plain HTML, CSS and JavaScript. No libraries, no accounts, no analytics, nothing sent anywhere.</li>
        <li>Lives and options are kept only in this browser, at this address. Clearing the browser’s site data removes them.</li>
        <li>No music, no voices, no microphone. Characters are drawn without faces. The few sound effects can be turned down or off in Options.</li>
        <li>Keyboard: arrows or WASD walk; E or Space talks or uses; E, Space or any walking key moves a line on, and so does a click or a tap on the scene; J opens the notebook or phone; P pauses; Q shows the way to the next step; R rests until the next thing on the clock; X skips the opening. Touch controls appear on touch screens.</li></ul></div>`,
        [{ id: 'ok', label: 'Close' }, { id: 'sources', label: 'Sources and review status', cls: 'alt' }, { id: 'coverage', label: 'What is playable now', cls: 'alt' }]);
      if (r === 'sources') await G.showSources(); else if (r === 'coverage') await G.showCoverage(); else break;
    }
  };
  G.showWalk = () => ui.card(`<h2>Short walkthrough</h2><div class="box"><ul>
    <li><b>Detroit.</b> The night Daniel was born (X skips it); hold Dad’s finger. At six: let go of it at the door of Room 4, help Andre with his zipper, take Miss Hale’s envelope, go to the river with Dad, then the letter and the box at home.</li>
    <li><b>Maple Street.</b> Take Eli’s slip, find the green-blue house, play the tin game on its board or just watch (and look in the shoebox by the shelf). A year on, the basketball court. At 17, Dev asks at the door: now, after the chairs, or tomorrow; then the letter at home.</li>
    <li><b>Cedar Bluff.</b> The desk with the green lamp; the next day at noon, the chair Cam saved; at twenty the empty chair, and on Thursday Cam himself at the old table; the question; graduation, where Cam has kept a seat and Mom has a card from Eli.</li>
    <li><b>Bellwether, autumn at 22.</b> Pick up the last box and carry it into 214. Ask Mr. Whitlow at the library for work: shelve the cart by its marks, take the red diamond out of History, tell him the cart is empty, collect 14 Credits. The library shuts at seven; if he has gone home, the task line says so and R rests until nine. Read the chapter at the green lamp. Buy the translation from Amos (9). Ellis across the street has a mower with a loose fitting. Close the autumn at the desk.</li>
    <li><b>Spring at 23.</b> At the desk: write the entry, look up “hardship”, call the number in the cover. After six, Kareem is at the masjid door. Ask your question. The shahadah is Daniel’s choice. Wudu and the prayer follow, each taught in full once and then shown alone.</li>
    <li><b>Ramadan, 23.</b> The desk’s “turn the page” comes here first. Take the bag inside the door; the bed sets the alarm. Before dawn, the kitchen table. After nine, call Dad from the desk. At sunset, the table again; Idris knocks. After Isha the masjid has a study table; the bed lets the month pass. On Eid morning Idris is in the street: walk with him to the lot.</li>
    <li><b>A year on, 24.</b> The programme is on the hall table: Hall B at three. In the evening Kareem has three letters. Pack at the desk; the bus stop is by the walled garden.</li>
    <li><b>Palm Lane, Day 1.</b> The man by the rose building has your key. At the Asr adhan, cross the square to the masjid: taps in the court, then the gap in the row. Hassan speaks to you afterwards.</li>
    <li><b>Day 2.</b> Class at eight through the alley. Spend the skill point in Skills. Buy a notebook at the blue awning. After Dhuhr, shelve Hassan’s crates and collect 12 Credits. After Asr, Yunus is at the palm.</li>
    <li><b>Day 3.</b> Step out early for Ziad’s bread round. Report to Ustadh Nabil. Life → The life ahead opens Madinah.</li>
    <li><b>Madinah, 27.</b> The landlord gives time for the rent, then leads the way by the split palm. Next day, the shaded lane to the last awning. Then walk it alone, eat with the family, and pay the rent on the first.</li>
    <li><b>Morocco, 29.</b> In at the blue door. Take Sami east to the circle room under the school sign, then back to the park: lift him up and walk to the far wall. Carry him home. Life → The life ahead turns the page.</li>
    <li><b>Morocco, 31.</b> Take the order, buy stock, cut the board, deliver, invoice. The school asks for market day: both copies get the same date. Sleep at home; collect at the cash window; pay the grocer’s boy at the door and fill the tin.</li>
    <li><b>The pantry, 42.</b> The key hangs by the basin. In the school’s side room speak to Ustadh Rachid, open the delivery box, fill in the stock sheet. Eat at home; be back at the pantry table for half past three.</li>
    <li><b>The team list, 51.</b> Hear each boy, then the list on the writing desk. Follow them to the park; at the bench, hold the edges together.</li>
    <li><b>Hajj, 57.</b> Take the notebook from the writing desk, give Maryam the card, lift the bag, and go out by the street door. Then walk with the group: each stop is marked, and E at the mark carries the journey on. At the parcels, carry one across the yard. At home, tell Sami where the story begins.</li>
    <li><b>62 and 72.</b> A son has something on his telephone. The notebook is on the writing desk; then walk with him to the evening circle in the school’s side room.</li>
    <li><b>83 and 91.</b> The bench by the fountain in the park.</li>
    <li><b>100.</b> A child is waiting inside the park gate. Follow at Daniel’s own pace: he waits at each turn. Then Sami, at the wall.</li>
    <li><b>Any time.</b> P pauses, even in the middle of a conversation; Save now keeps the exact place. Green Door Books in Bellwether can be gone into. Options (title, Pause, or the phone’s Settings) has text, sound, display and keys.</li></ul></div><p class="fine">The same text, with more detail, is in WALKTHROUGH.md beside the game.</p>`);
  G.showSources = () => ui.card(`<h2>Sources and review status</h2>
    <div class="box"><h3>Bellwether: the passages and the two testimonies</h3><ul><li>The five passages of Daniel’s shahadah and the two Arabic testimonies are carried unchanged from v1.1.3, which cites Wright, <i>A Comprehensive Guide for the New Muslim</i>, printed pp. 33–34. No microphone is used.</li><li>Ash-Sharh 94:5 is shown in the Hilali–Khan rendering, checked against the English-only PDF, p. 433. Luqman 31:13 is summarised in v1.1.3’s words, not quoted. The welcome at the door points to Sahih Muslim no. 6690 (2626) without quoting it.</li><li>The two foundation cards carry v1.1.3’s wording and its reference to Wright, chapters 6–7.</li><li><b>Status carried forward: qualified religious review pending.</b></li></ul></div>
    <div class="box" style="margin-top:8px"><h3>Wudu and salah lessons</h3><ul><li>Every teaching sentence, option label, Arabic card and “later question” is carried unchanged from the curriculum packet in Daniel’s Life v1.1.3.</li><li>That packet cites Wright, <i>A Comprehensive Guide for the New Muslim</i> (Hikmah, 2018); <i>The Conditions, Pillars and Obligations of the Prayer</i> (Hikmah, 2021); <i>Bulugh al-Maram</i> (Darussalam, 2018). Page references show under each step.</li><li><b>Status carried forward: passages inspected; qualified religious review pending; not approved for public instruction.</b></li></ul></div>
    <div class="box" style="margin-top:8px"><h3>Arabic</h3><ul><li>Words follow the Madinah Book 1 vocabulary bank, lesson 1 (PDF p. 2), as cited in the Blueprint’s Arabic tab. <span class="ar sm" lang="ar" dir="rtl">دَفْتَرٌ</span>, <span class="ar sm" lang="ar" dir="rtl">بِكَمْ هَذَا؟</span> and <span class="ar sm" lang="ar" dir="rtl">شُكْرًا</span> are carried from v1.1.3.</li><li>Letters alif, bāʾ, tāʾ follow v1.1.3. Kareem’s one-line notes on each letter’s shape are new and need an Arabic teacher’s check.</li><li>Greeting and reply use the Blueprint’s wording (MUS-024).</li></ul></div>
    <div class="box" style="margin-top:8px"><h3>New in this build and awaiting qualified review</h3><ul><li>All drawings of wudu and prayer positions, and the two short routines shown after the lessons.</li><li>The row at the masjid, shown briefly and without words.</li><li>Game rules: a night’s sleep or the washroom ends wudu; wudu otherwise carries forward.</li><li>The simulated timetable, its window ends, and when the row forms.</li><li>The neutral record “the time passed” when a prayer is not prayed.</li><li>The masjid’s red sign and the plain arch pictogram.</li></ul></div>
    <div class="box" style="margin-top:8px"><h3>The first Ramadan</h3><ul><li>The scenes (the night before, the predawn meal, the day, sunset, Eid breakfast) and the “two letters about illness” exercise are carried unchanged from v1.1.3’s fasting packet, with its sources: Wright’s guide (pp. 9 n. 1 and 35); <i>Bulugh al-Maram</i>, reports 527–530 and 534–536; al-Badr, <i>Important Lessons for Ramadan</i>, lesson 28; <i>Fatawa Regarding Fasting &amp; Zakah</i>, pp. 84–85. Each panel opens its own source line.</li><li>Dawn, sunset and Isha are private game settings for a fictional street. The Eid prayer, the night prayers of Ramadan and zakat al-fitr are not depicted.</li><li><b>Status carried forward: wording, local timings and exceptions await qualified review.</b></li></ul></div>
    <div class="box" style="margin-top:8px"><h3>The middle and later years</h3><ul><li>Each episode’s title, text, choice labels, replies and journal lines are carried from v1.1.3’s later-life steps. The five lesson records met here (safeguarding a trust, envy within a family, forgiveness after an admission, major and lesser sins, checking a recommended practice) carry the lesson map’s and v1.1.3’s source and scope lines; none of the verses or reports is quoted.</li><li>No list of sins and no recommended practice is written out anywhere. The game shows that a list and a message exist, that Daniel declines to rule on them, and that the questions go to a teacher, who asks for time.</li><li><b>Status carried forward: qualified religious review pending.</b></li></ul></div>
    <div class="box" style="margin-top:8px"><h3>Hajj</h3><ul><li>The eighteen stops, their titles, captions and action labels, and the reviewer’s ledger are carried unchanged from v1.1.3’s pilgrimage packet. Its sources: Abu Khadeejah ʿAbdul-Wāḥid Alam, <i>The Rites of Hajj and ʿUmrah</i> (2024 web edition), and Ibn Taymiyyah, <i>The Rituals of Hajj and ʿUmrah</i> (abridged English edition, 2013). Each stop’s pages are under Passages once Daniel has reached it.</li><li>It is a travel narrative: nothing is taught, timed or scored. Circuits and lengths are shown in shortened time. No stone is thrown; no animal or slaughter is shown. The places are compressed, original drawings, not a map.</li><li><b>Status carried forward: qualified religious review pending; not approved for public instruction.</b></li></ul></div>
    <div class="box" style="margin-top:8px"><h3>Madinah and Morocco: leniency in trade</h3><ul><li>The record points to Sahih al-Bukhari 3/34/290 and Sahih Muslim 4000 (1563), as listed in the project’s lesson map and v1.1.3. Neither report is quoted in the game.</li><li>The game shows a landlord giving Daniel time to pay, and later Daniel giving a school time to pay. “Acted on” is a record of what Daniel did in play, not a ruling.</li><li><b>Status carried forward: qualified religious review pending.</b></li></ul></div>
    <p class="fine">Trait meters are game feedback on modelled conduct. Sincerity, iman and Allah’s acceptance are outside any score. When Prophet Muhammad is mentioned in lesson cards, the packet’s wording, sallallahu alayhi wa sallam, is kept.</p>`);
  G.showCoverage = () => ui.card(`<h2>What is playable now</h2><div class="box"><ul>
    <li><b>Now:</b> meeting people who remember; four skills; five trait meters with histories; letters, a dictionary and Arabic used outside class; a waged job and an invoiced order; wudu and salah taught once then lived with; one record shown as notebook and phone; saving.</li>
    <li><b>Places now:</b> Detroit (home, Room 4, the river); Maple Street near Chicago; Cedar Bluff University; Linden Street in Bellwether with the apartment, the library and Hall B, and the masjid; Palm Lane in Egypt with five interiors; the Palm Grove quarter in Madinah; and in Morocco the home street, the family park, the market square, School Lane, the family home and the school’s circle room.</li>
    <li><b>Lesson records:</b> all nine (hardship and relief, small kindness, tawhid, leniency in trade, safeguarding a trust, envy, forgiveness, major and lesser sins, checking a practice), each tracked as found, recalled with a clue, recalled alone, or acted on.</li>
    <li><b>New in v1.2:</b> the opening; a first payday that can always be reached; narration that waits for you; Eli’s tin game as a board; Ellis’s mower drawn large; a notebook that starts with the task; Room 4 as its own room; things carried at the chest; lunch at noon and the last game before dark.</li>
    <li><b>New in v1.1:</b> saving anywhere and coming back to the unanswered choice; three lives with Continue and Erase on each; a phone that fills a small screen and keeps the world’s time; Dev’s saved place, Eli’s bottle cap and postcard, Thursday with Cam, Maryam’s first evening in Madinah; practice marks and ranks; the inside of Green Door Books; corrections from the lesson itself; a fuller courtyard and a long Masʿa at the Hajj; four sound effects, display settings and walking keys in Options; after a child’s review, a shorter title, a larger marker with Where to? (Q), a clock that waits in the early years, and small rewards in Detroit and on Maple Street.</li>
    <li><b>New in Claude 08:</b> the pantry at 42; two sons and a team list at 51; a list and a message brought to a teacher at 62 and 72; the park bench at 83 and 91; Eid with the family at 100. All nine lesson records can now be met.</li>
    <li><b>New in Claude 07:</b> Daniel’s Hajj at 57 with a group from the old quarter: the sanctuary, the lodging, Mina, ʿArafah, Muzdalifah, the Jamarat and the parcels, eighteen stops; then home.</li>
    <li><b>New in Claude 06:</b> Daniel’s first Ramadan in Bellwether, one fast played from the meal before dawn to the table at sunset; a neighbor’s bowl; the evening study; breakfast on the morning of Eid al-Fitr; a fasting calendar on the Prayer page.</li>
    <li><b>New in Claude 05:</b> family life in a town; Sami walking beside his father and riding on his shoulders; a payment date moved at the customer’s request, with both copies; a household envelope; clothes bought and worn.</li>
    <li><b>Not in this game yet:</b> other lives than Daniel’s; the marriage itself; voluntary fasts, the Eid prayer and zakat; death and community care; memorisation; most of the Arabic syllabus. BLUEPRINT-COVERAGE.md lists every feature.</li></ul></div><p class="fine">The full table is in BLUEPRINT-COVERAGE.md beside the game.</p>`);
  G.endCard = async function () {
    const s = G.state, o = s.business.orders[0], cost = s.business.costs.reduce((a, c) => a + c.amount, 0), f = s.flags;
    const r = await ui.card(`<p style="margin:0"><span class="tag earned">earned</span></p><h1>The first order</h1>
      <p>Invoice ${esc(o.no)} is paid: ${o.price} Credits in on market day, ${cost} out on materials, 3 to the grocer. Daniel’s wallet holds ${s.money.credits}${s.money.envelope ? ', with ' + s.money.envelope + ' more in the household envelope' : ''}. It is all in Wallet on the phone, and it will be there when you reopen the game.</p>
      <div class="box"><ul><li>${Object.values(s.people).filter(p => p.met && p.origin === 'earned').length} people met, each remembering something</li><li>${Object.keys(s.lessons).length} passages found${s.lessons.trade && s.lessons.trade.log.some(x => x.mode === 'applied') ? ', one of them acted on' : ''}</li><li>${f.earlyRide ? 'Sami saw over the park wall from his father’s shoulders' : 'The park wall is still too high for Sami'}</li><li>${f.ownsIndigo ? 'An indigo overshirt in the wardrobe' : 'The indigo overshirt is still on Si Brahim’s rail'}</li></ul></div>
      <p class="fine">The first order is done. Phone → Life → The life ahead goes on to the pantry at 42 whenever Daniel is ready. The town stays open.</p>`, [{ id: 'stay', label: 'Stay in the old quarter' }, { id: 'title', label: 'Save and go to the title' }]);
    if (r === 'title') G.toTitle();
  };

  /* ---------- developer panel: only with ?dev=1; closed in normal play ---------- */
  if (G.DEV) {
    const d = G.el('div', { style: 'position:fixed;left:8px;bottom:8px;z-index:99;background:#1a1220;color:#fff;font:11px monospace;padding:6px;border-radius:6px;opacity:.85' });
    d.innerHTML = 'DEV <button data-d="t60">+60m</button><button data-d="t10">+10m</button><button data-d="pt">+skill</button><button data-d="cr">+10cr</button><button data-d="ls">lessons</button><button data-d="x4">x4</button>';
    d.addEventListener('click', e => { const k = e.target.dataset.d, s = G.state; if (!s) return; if (k === 't60') s.clock.min += 60; if (k === 't10') s.clock.min += 10; if (k === 'pt') s.skills.points++; if (k === 'cr') s.money.credits += 10; if (k === 'ls') { s.flags.lettersDone = true; s.worship.wuduLesson.guided = s.worship.wuduLesson.independent = s.worship.salahLesson.guided = s.worship.salahLesson.independent = true; } if (k === 'x4') G.timeRate = G.timeRate === 1 ? 4 : 1; });
    document.body.append(d);
  }
  window.addEventListener('error', e => { G.lastError = e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno; });
  window.addEventListener('unhandledrejection', e => { if (e.reason instanceof G.Cancel) { e.preventDefault(); return; } G.lastError = String(e.reason && e.reason.stack || e.reason); });
  G.showTitle();
})();

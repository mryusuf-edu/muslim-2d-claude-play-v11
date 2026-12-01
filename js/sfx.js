'use strict';
/* Sound effects (v1.1). Four short sounds, made here from noise and plain tones as the game runs: a door latch, a ball on the rim,
   a soft knock when someone starts to speak, and a quiet click when E or a choice does something (added after the child review). No music, no voices, no recordings, nothing borrowed.
   Places of prayer and the Hajj are silent, and so is anything shown while a lesson or a prayer is on screen.
   Options → Sound sets the volume or turns them off; the game is complete without them. */
(function () {
  let ctx = null, master = null, noiseBuf = null;
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
      master = ctx.createGain(); master.connect(ctx.destination);
      const n = Math.floor(ctx.sampleRate * .5); noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0), r = G.rng(7); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => { });
    return ctx;
  }
  const vol = () => (!G.opts || G.opts.mute ? 0 : G.clamp(+G.opts.sfx || 0, 0, 1));
  /* a burst of filtered noise */
  function hiss(t, dur, type, freq, q, gain, out) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .02);
  }
  /* a short tone that falls or holds, with a fast decay */
  function tone(t, dur, type, f0, f1, gain, out) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  }
  const S = {
    /* the latch lifts, then the bolt drops home */
    door(t, out) { hiss(t, .03, 'bandpass', 2100, 3, .5, out); tone(t, .07, 'sine', 170, 90, .5, out); hiss(t + .1, .025, 'highpass', 2600, 1, .3, out); tone(t + .1, .06, 'sine', 120, 70, .45, out); },
    /* iron rim: a hard clank with two partials that do not agree, then the ball leaves */
    rim(t, out) { tone(t, .22, 'triangle', 523, 515, .34, out); tone(t, .16, 'square', 811, 800, .1, out); hiss(t, .035, 'bandpass', 3200, 2, .4, out); tone(t + .012, .12, 'sine', 150, 60, .5, out); },
    /* someone begins to speak: one soft wooden knock */
    talk(t, out) { tone(t, .06, 'sine', 300, 210, .3, out); hiss(t, .012, 'bandpass', 1500, 2, .12, out); },
    /* v1.1 (child review): a soft click when E or a choice does something */
    tap(t, out) { tone(t, .028, 'sine', 820, 560, .13, out); hiss(t, .008, 'highpass', 2800, 1, .05, out); }
  };
  const QUIET = /^(bellwether$|egypt_masjid$|mad_masjid$|hj_)/;
  G.quiet = () => !!G.worshipNow || !!(G.world.map && QUIET.test(G.world.map.id));
  /* o.force: the test buttons in Options play wherever Daniel is standing */
  G.sfx = function (name, o) {
    const v = vol(); if (!v || G.replay || !S[name]) return false;
    if (!(o && o.force) && G.quiet()) return false;
    const c = ac(); if (!c) return false;
    try { master.gain.value = v * .8; S[name](c.currentTime + .012, master); } catch (e) { return false; }
    G.sfxCount = (G.sfxCount || 0) + 1; G.sfxLast = name;
    return true;
  };
})();

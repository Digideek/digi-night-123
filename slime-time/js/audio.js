/* Slime Time — sound. Everything is synthesized in the browser (Web Audio);
 * there are no audio files.
 *
 *   D.audio.sfx(name)            level-up jingles, thunder, firework pops
 *   D.audio.setScene(id)         which piece of music plays (a biome such as
 *                                "forest" or "forest_night", "title", "town",
 *                                "ranch", "boss", "eclipse", "siege", "rest",
 *                                or null for silence); crossfades
 *   D.audio.setAmbience(k, lvl)  looping rain hiss, 0..1
 *   D.audio.setMuted / setMusic  the ♪ and ♫ buttons
 *
 * Music is written as data (TRACKS): a key, a scale, one chord per bar, and a part each for lead, arpeggio,
 * pad, bass and drums, in scale degrees, each part naming its instrument. 17z33 (Isaac): in the spirit of
 * the old reference art on the PlayStation: synthesized marimba, flute, ocarina, electric piano, plucked and bowed
 * strings, slap bass, brass, choir, organ and guitar through a big hall reverb; a piece for each biome (with
 * a night version: slower, softer, other instruments), the title, the town screens and the shop, the ranch,
 * bosses, the eclipse, Night Siege and the end of a run. Every tune is new. A look-ahead scheduler turns it
 * into notes; FORM arranges each into a song a couple of minutes long.
 */
(function (global) {
  "use strict";
  var D = (global.DBH = global.DBH || {});

  var ac = null, master = null, musicBus = null, sfxBus = null, ambBus = null, comp = null;
  var noiseBuf = null, waves = {};
  var muted = false, musicOn = true;
  var MUSIC_VOL = 0.6, SFX_VOL = 1;
  /* 17z33 (Isaac): the war in the music. Near a front, marching drums come in over whatever is playing (louder the
   * closer, full in a raid); deep in your own side's land, the music goes softer and mellower. setWar(level, home). */
  var homeFilter = null, warLvl = 0, warWant = 0, homeOn = false;
  var MARCH_S = "x.x.x.xxx.x.x.x.", MARCH_K = "x.......x...x...";
  var MUSIC_KEY = "dn_music_on";

  try { if (global.localStorage && global.localStorage.getItem(MUSIC_KEY) === "0") musicOn = false; } catch (e0) {}

  function ctx() {
    if (ac) return ac;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ac = new AC();
      comp = ac.createDynamicsCompressor();
      comp.threshold.value = -9; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.18;
      master = ac.createGain(); master.gain.value = muted ? 0 : 1;
      musicBus = ac.createGain(); musicBus.gain.value = musicOn ? MUSIC_VOL : 0;
      sfxBus = ac.createGain(); sfxBus.gain.value = SFX_VOL;
      ambBus = ac.createGain(); ambBus.gain.value = 1;
      /* 17z33: the music runs through a filter that mellows it deep in your own land (setWar) */
      homeFilter = ac.createBiquadFilter(); homeFilter.type = "lowpass"; homeFilter.frequency.value = 20000; homeFilter.Q.value = 0.4;
      musicBus.connect(homeFilter); homeFilter.connect(comp); sfxBus.connect(comp); ambBus.connect(comp);
      comp.connect(master); master.connect(ac.destination);
      var n = ac.sampleRate * 1, i, d;
      noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
      d = noiseBuf.getChannelData(0);
      for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      waves.p25 = pulseWave(0.25);
      waves.p12 = pulseWave(0.125);
    } catch (e) { ac = null; }
    return ac;
  }

  /* a pulse wave of the given duty, the sound of an 8-bit console's square channels */
  function pulseWave(duty) {
    var N = 32, re = new Float32Array(N), im = new Float32Array(N), n;
    for (n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    return ac.createPeriodicWave(re, im);
  }

  function unlock() {
    var c = ctx();
    if (c && c.state === "suspended") { try { c.resume(); } catch (e) {} }
  }

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- voices ---------- */
  function tone(bus, wave, freq, t, dur, vol, o) {
    if (!ac || !(freq > 0)) return;
    o = o || {};
    var osc = ac.createOscillator(), g = ac.createGain(), a = o.attack == null ? 0.004 : o.attack, r = o.release == null ? 0.04 : o.release;
    if (waves[wave]) osc.setPeriodicWave(waves[wave]); else osc.type = wave || "square";
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    if (o.vib) {
      var l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = o.vib; lg.gain.value = freq * 0.012;
      l.connect(lg); lg.connect(osc.frequency); l.start(t + dur * 0.35); l.stop(t + dur + r + 0.02);
    }
    if (o.detune) osc.detune.value = o.detune;
    g.gain.value = 0;                 /* silent until its moment: a node's gain is 1 until its first event */
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    if (o.decay) g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * o.decay), t + dur);
    else g.gain.setValueAtTime(vol, t + Math.max(a, dur - 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    osc.connect(g); g.connect(bus);
    osc.start(t); osc.stop(t + dur + r + 0.03);
  }

  function noise(bus, t, dur, vol, type, f0, f1, q) {
    if (!ac) return;
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true;
    f.type = type || "highpass"; f.frequency.setValueAtTime(f0 || 4000, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = q || 0.7;
    g.gain.value = 0;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }

  function kick(bus, t, vol) {
    if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    g.gain.value = 0;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.22);
    tone(bus, "square", 90, t, 0.012, vol * 0.25, { release: 0.01 });
  }
  function snare(bus, t, vol) {
    noise(bus, t, 0.13, vol, "bandpass", 1900, 1200, 0.9);
    tone(bus, "triangle", 210, t, 0.05, vol * 0.7, { slide: 130, release: 0.03 });
  }
  function hat(bus, t, vol, open) { noise(bus, t, open ? 0.12 : 0.03, vol, "highpass", 7600); }

  /* ---------- move sounds (Dec 3) ---------- */
  var MV_VOL = 0.75;
  function bus() { return sfxBus; }
  function plip(t, f0, f1, d, v) { tone(bus(), "sine", f0, t, d, v, { slide: f1, release: 0.02 }); }
  /* a struck piece of metal: a few out-of-tune partials ringing down (bells and anvils are not in tune with themselves) */
  function clang(t, f, d, v) { [1, 2.76, 5.4, 8.93].forEach(function (m, i) { tone(bus(), "sine", f * m, t, d / (1 + i * 0.6), v / (1 + i * 0.9), { decay: 0.02, release: 0.05 }); }); noise(bus(), t, 0.03, v * 0.6, "highpass", 3000); }
  function thump(t, f, v) { tone(bus(), "sine", f * 2.2, t, 0.12, v, { slide: f * 0.6, decay: 0.05, release: 0.04 }); }
  var MV = {
    /* water: drops. A plip that jumps up in pitch; landing, a splash and a scatter of drops */
    water: function (t, k, v, p) {
      if (k === "cast" || k === "set") { plip(t, 380 * p, 1150 * p, 0.05, 0.11 * v); plip(t + 0.045, 520 * p, 1500 * p, 0.035, 0.05 * v); }
      else if (k === "beam") { noise(bus(), t, 0.28, 0.05 * v, "bandpass", 1400 * p, 900, 1.4); for (var i = 0; i < 4; i++) plip(t + i * 0.05, (400 + i * 90) * p, 1300 * p, 0.035, 0.05 * v); }
      else if (k === "drop") plip(t, 1400 * p, 500 * p, 0.25, 0.05 * v);
      else { var big = k === "big" || k === "snap"; noise(bus(), t, big ? 0.32 : 0.16, (big ? 0.11 : 0.06) * v, "bandpass", 1800 * p, 500, 1.1);
        for (var j = 0; j < (big ? 5 : 2); j++) plip(t + 0.03 + j * 0.035 + Math.random() * 0.02, (500 + Math.random() * 500) * p, (1200 + Math.random() * 700) * p, 0.03, 0.05 * v);
        if (big) thump(t, 70 * p, 0.12 * v); }
    },
    /* ice: glassy. Firing, a cold ting; landing, a freezing snap, crackles running through it, a shimmer */
    ice: function (t, k, v, p) {
      if (k === "cast" || k === "set") { tone(bus(), "triangle", 2350 * p, t, 0.07, 0.1 * v, { decay: 0.2, release: 0.08 }); tone(bus(), "sine", 3520 * p, t + 0.03, 0.06, 0.04 * v, { decay: 0.2, release: 0.06 }); noise(bus(), t, 0.02, 0.06 * v, "highpass", 7000); }
      else if (k === "beam") { noise(bus(), t, 0.3, 0.05 * v, "highpass", 5200, 8000, 1); tone(bus(), "sine", 3100 * p, t, 0.3, 0.03 * v, { vib: 12, release: 0.08 }); }
      else if (k === "drop") tone(bus(), "triangle", 2600 * p, t, 0.25, 0.03 * v, { slide: 1800 * p });
      else { var big = k === "big" || k === "snap";
        noise(bus(), t, 0.025, (big ? 0.2 : 0.13) * v, "highpass", 4200);                       /* the snap */
        for (var i = 0; i < (big ? 6 : 3); i++) noise(bus(), t + 0.02 + i * 0.022 + Math.random() * 0.01, 0.012, 0.07 * v, "bandpass", 3000 + Math.random() * 3000, 0, 3);   /* the crackle */
        tone(bus(), "sine", 2960 * p, t + 0.01, big ? 0.4 : 0.2, 0.035 * v, { decay: 0.05, release: 0.1 }); tone(bus(), "sine", 3720 * p, t + 0.02, big ? 0.35 : 0.18, 0.025 * v, { decay: 0.05, release: 0.1 });
        if (big) thump(t, 90 * p, 0.1 * v); }
    },
    /* fire: a whoomp going out, a crackling burst landing */
    fire: function (t, k, v, p) {
      if (k === "cast" || k === "set") { noise(bus(), t, 0.14, 0.3 * v, "lowpass", 500 * p, 1700 * p, 0.9); thump(t, 90 * p, 0.05 * v); }
      else if (k === "beam") { noise(bus(), t, 0.34, 0.26 * v, "lowpass", 700, 2400, 0.8); noise(bus(), t + 0.05, 0.3, 0.05 * v, "highpass", 4000); }
      else if (k === "drop") noise(bus(), t, 0.3, 0.04 * v, "bandpass", 2400, 700, 2);
      else { var big = k === "big" || k === "snap"; noise(bus(), t, big ? 0.36 : 0.16, (big ? 0.2 : 0.2) * v, "lowpass", 1600 * p, 300, 0.8);
        for (var i = 0; i < (big ? 6 : 3); i++) noise(bus(), t + 0.04 + Math.random() * (big ? 0.3 : 0.12), 0.01, 0.05 * v, "highpass", 3500);
        if (big) thump(t, 60 * p, 0.16 * v); }
    },
    /* magma: fire, lower and heavier, with a hiss after */
    magma: function (t, k, v, p) {
      if (k === "cast" || k === "set") { noise(bus(), t, 0.18, 0.08 * v, "lowpass", 300 * p, 900 * p, 1); thump(t, 50 * p, 0.06 * v); }
      else if (k === "beam" || k === "drop") MV.fire(t, k, v * 1.1, p * 0.7);
      else { var big = k === "big" || k === "snap"; thump(t, 42 * p, (big ? 0.22 : 0.12) * v); noise(bus(), t, big ? 0.45 : 0.22, (big ? 0.12 : 0.07) * v, "lowpass", 900 * p, 200, 0.9); noise(bus(), t + 0.12, big ? 0.6 : 0.3, 0.025 * v, "highpass", 5000); }
    },
    /* earth: a woody thunk out, a crunch of dirt and stone landing */
    earth: function (t, k, v, p) {
      if (k === "cast" || k === "set") { tone(bus(), "triangle", 230 * p, t, 0.06, 0.1 * v, { slide: 130 * p, release: 0.03 }); noise(bus(), t, 0.02, 0.04 * v, "bandpass", 2500); }
      else if (k === "beam") { noise(bus(), t, 0.3, 0.3 * v, "lowpass", 800, 300, 1); thump(t, 80 * p, 0.06 * v); }
      else if (k === "drop") noise(bus(), t, 0.3, 0.14 * v, "lowpass", 600, 200, 1);
      else { var big = k === "big" || k === "snap"; noise(bus(), t, big ? 0.3 : 0.14, (big ? 0.13 : 0.08) * v, "lowpass", 1100 * p, 260, 1); thump(t, (big ? 48 : 70) * p, (big ? 0.2 : 0.1) * v);
        for (var i = 0; i < (big ? 5 : 2); i++) noise(bus(), t + 0.03 + Math.random() * 0.15, 0.015, 0.05 * v, "bandpass", 1500 + Math.random() * 1500, 0, 2); }
    },
    /* wind: a whoosh that sweeps; a gust puffing out */
    wind: function (t, k, v, p) {
      if (k === "cast" || k === "set" || k === "slash") noise(bus(), t, 0.18, 0.45 * v, "bandpass", 600 * p, 2600 * p, 1.6);
      else if (k === "beam") noise(bus(), t, 0.4, 0.32 * v, "bandpass", 500, 3000, 1.2);
      else if (k === "drop") noise(bus(), t, 0.3, 0.18 * v, "bandpass", 3000, 600, 1.5);
      else { var big = k === "big" || k === "snap"; noise(bus(), t, big ? 0.4 : 0.2, (big ? 0.5 : 0.4) * v, "bandpass", 1500 * p, 380, 1.2); if (big) thump(t, 70 * p, 0.08 * v); }
    },
    /* lightning: a zap, and a crackle of little sparks */
    lightning: function (t, k, v, p) {
      if (k === "cast" || k === "set") { tone(bus(), "square", 1500 * p, t, 0.06, 0.045 * v, { slide: 240 * p, release: 0.02 }); noise(bus(), t, 0.03, 0.04 * v, "highpass", 6000); }
      else if (k === "beam" || k === "chain") { tone(bus(), "sawtooth", 110 * p, t, 0.22, 0.05 * v, { vib: 30, release: 0.03 }); for (var i = 0; i < 6; i++) tone(bus(), "square", (900 + Math.random() * 1800) * p, t + i * 0.035, 0.015, 0.035 * v, { release: 0.01 }); }
      else if (k === "drop") tone(bus(), "square", 300 * p, t, 0.2, 0.03 * v, { slide: 2000 * p });
      else { var big = k === "big" || k === "snap"; for (var j = 0; j < (big ? 8 : 4); j++) tone(bus(), "square", (700 + Math.random() * 2400) * p, t + j * 0.022, 0.012, 0.045 * v, { release: 0.01 });
        tone(bus(), "sawtooth", 95 * p, t, big ? 0.22 : 0.1, 0.06 * v, { release: 0.03 }); if (big) noise(bus(), t, 0.25, 0.08 * v, "highpass", 2500); }
    },
    /* poison: bubbles. A blorp going out; a squelch and pops landing */
    poison: function (t, k, v, p) {
      if (k === "cast" || k === "set") tone(bus(), "sine", 170 * p, t, 0.1, 0.08 * v, { slide: 430 * p, vib: 14, release: 0.03 });
      else if (k === "beam") { noise(bus(), t, 0.3, 0.06 * v, "lowpass", 900, 400, 2); for (var i = 0; i < 5; i++) plip(t + i * 0.055, 200 * p, 520 * p, 0.04, 0.05 * v); }
      else if (k === "drop") tone(bus(), "sine", 500 * p, t, 0.25, 0.04 * v, { slide: 150 * p, vib: 10 });
      else { var big = k === "big" || k === "snap"; noise(bus(), t, big ? 0.28 : 0.14, (big ? 0.1 : 0.06) * v, "lowpass", 800 * p, 220, 1.6);
        for (var j = 0; j < (big ? 5 : 2); j++) plip(t + 0.05 + j * 0.05 + Math.random() * 0.02, (160 + Math.random() * 120) * p, (450 + Math.random() * 300) * p, 0.04, 0.06 * v); }
    },
    /* dark: a low hollow swell, two notes rubbing against each other */
    dark: function (t, k, v, p) {
      if (k === "cast" || k === "set") { tone(bus(), "sine", 150 * p, t, 0.12, 0.065 * v, { slide: 75 * p, release: 0.05 }); noise(bus(), t, 0.12, 0.03 * v, "lowpass", 400); }
      else if (k === "beam" || k === "drop") { tone(bus(), "triangle", 110 * p, t, 0.3, 0.035 * v, { detune: -12, release: 0.08 }); tone(bus(), "triangle", 116 * p, t, 0.3, 0.035 * v, { release: 0.08 }); }
      else { var big = k === "big" || k === "snap"; tone(bus(), "triangle", 220 * p, t, big ? 0.45 : 0.22, 0.07 * v, { decay: 0.1, release: 0.1 }); tone(bus(), "triangle", 233 * p, t, big ? 0.45 : 0.22, 0.06 * v, { decay: 0.1, release: 0.1 }); thump(t, 55 * p, (big ? 0.16 : 0.08) * v); }
    },
    /* light: chimes and a bell */
    light: function (t, k, v, p) {
      if (k === "cast" || k === "set") { tone(bus(), "triangle", 1320 * p, t, 0.05, 0.05 * v, { release: 0.05 }); tone(bus(), "triangle", 1760 * p, t + 0.04, 0.05, 0.04 * v, { release: 0.06 }); }
      else if (k === "beam") [1320, 1568, 1976, 2637].forEach(function (f, i) { tone(bus(), "sine", f * p, t + i * 0.05, 0.12, 0.04 * v, { decay: 0.2, release: 0.08 }); });
      else if (k === "drop") tone(bus(), "sine", 2637 * p, t, 0.25, 0.03 * v, { slide: 1320 * p });
      else { var big = k === "big" || k === "snap"; tone(bus(), "sine", 1568 * p, t, big ? 0.6 : 0.3, 0.06 * v, { decay: 0.04, release: 0.12 }); tone(bus(), "sine", 2093 * p, t + 0.01, big ? 0.5 : 0.25, 0.04 * v, { decay: 0.04, release: 0.12 }); if (big) tone(bus(), "sine", 3136 * p, t + 0.05, 0.4, 0.03 * v, { decay: 0.04, release: 0.12 }); }
    },
    /* beast: a thump and a scuff */
    beast: function (t, k, v, p) { if (k === "cast" || k === "slash") noise(bus(), t, 0.08, 0.06 * v, "bandpass", 900 * p, 400, 1.2); else { thump(t, 75 * p, 0.1 * v); noise(bus(), t, 0.06, 0.05 * v, "bandpass", 1200, 500, 1); } },
    /* plain gel: a soft pop */
    bubble: function (t, k, v, p) { if (k === "cast" || k === "set") plip(t, 480 * p, 900 * p, 0.04, 0.08 * v); else { plip(t, 700 * p, 300 * p, 0.05, 0.07 * v); noise(bus(), t, 0.05, 0.03 * v, "bandpass", 1500, 800, 1); } },
    /* metal (Bolt Spit): a clink going out, a ringing ping off what it hits */
    metal: function (t, k, v, p) { if (k === "cast") clang(t, 1250 * p, 0.12, 0.05 * v); else clang(t, 900 * p, k === "big" ? 0.5 : 0.28, 0.07 * v); },
    /* exhaust: putt, BANG, then the hiss of smoke */
    exhaust: function (t, k, v, p, w) {
      if (k === "cast" || k === "set") { noise(bus(), t, 0.09, 0.08 * v, "lowpass", 450 * p, 200, 1.2); tone(bus(), "square", 62 * p, t, 0.05, 0.05 * v, { release: 0.02 }); tone(bus(), "square", 58 * p, t + 0.07, 0.04, 0.035 * v, { release: 0.02 }); }
      else if (k === "beam") { noise(bus(), t, 0.4, 0.12 * v, "lowpass", 300, 1400, 0.9); tone(bus(), "sawtooth", 55 * p, t, 0.36, 0.035 * v, { slide: 110 * p, release: 0.05 }); noise(bus(), t + 0.1, 0.5, 0.03 * v, "highpass", 4500); }
      else if (k === "drop") noise(bus(), t, 0.35, 0.04 * v, "bandpass", 2600, 500, 2);
      else { var big = k === "big" || k === "snap"; thump(t, 46 * p, (big ? 0.26 : 0.12) * v); noise(bus(), t, big ? 0.3 : 0.12, (big ? 0.18 : 0.08) * v, "lowpass", 2500 * p, 250, 0.7);
        noise(bus(), t + 0.08, big ? 0.9 : 0.35, (big ? 0.035 : 0.02) * v, "highpass", 3800, 2400, 0.7); }       /* the smoke hissing out */
    },
    /* rust: scraping iron going out; a heavy clang landing; a chain rattles; a trap snaps */
    rust: function (t, k, v, p, w) {
      if (k === "cast" || k === "set") { tone(bus(), "sawtooth", 85 * p, t, 0.09, 0.04 * v, { slide: 70 * p, release: 0.03 }); noise(bus(), t, 0.1, 0.04 * v, "bandpass", 2200 * p, 1400, 3); if (k === "set") clang(t + 0.05, 700 * p, 0.15, 0.04 * v); }
      else if (k === "chain") { for (var i = 0; i < 6; i++) clang(t + i * 0.04 + Math.random() * 0.01, (1100 + Math.random() * 500) * p, 0.06, 0.035 * v); }
      else if (k === "beam") { noise(bus(), t, 0.36, 0.06 * v, "bandpass", 900, 500, 1.5); for (var j = 0; j < 4; j++) plip(t + j * 0.07, 180 * p, 420 * p, 0.04, 0.04 * v); }
      else if (k === "drop") noise(bus(), t, 0.35, 0.04 * v, "bandpass", 1800, 400, 2);
      else if (k === "snap") { noise(bus(), t, 0.02, 0.2 * v, "highpass", 3500); clang(t, 620 * p, 0.3, 0.09 * v); clang(t + 0.03, 830 * p, 0.25, 0.06 * v); }
      else { var big = k === "big", anvil = w === "anvilDrop"; clang(t, (anvil ? 260 : big ? 330 : 520) * p, anvil ? 1.1 : big ? 0.6 : 0.25, (anvil ? 0.16 : big ? 0.11 : 0.06) * v);
        thump(t, (anvil ? 38 : 52) * p, (big ? 0.2 : 0.07) * v); if (big) noise(bus(), t, 0.25, 0.07 * v, "lowpass", 900, 250, 1); }
    }
  };
  /* Gummy (Dec 3): Sweet is soft: a rubbery boing going out, a squishy plop and a sprinkle of chimes landing, a warm
   * rising chime when it looks after the horde. Sour is sharp: a fizz going out, a crackling pop and a hiss landing. */
  MV.gummy = function (t, k, v, p) { if (k === "cast" || k === "set") tone(bus(), "sine", 300 * p, t, 0.09, 0.09 * v, { slide: 620 * p, vib: 18, release: 0.03 }); else { tone(bus(), "sine", 520 * p, t, 0.08, 0.08 * v, { slide: 220 * p, release: 0.03 }); noise(bus(), t, 0.06, 0.04 * v, "lowpass", 900, 300, 1.5); } };
  MV.sweet = function (t, k, v, p) {
    if (k === "heal") { [660, 880, 1100, 1320].forEach(function (f, i) { tone(bus(), "sine", f * p, t + i * 0.06, 0.18, 0.045 * v, { decay: 0.2, release: 0.1 }); }); return; }
    if (k === "cast" || k === "set" || k === "slash") { tone(bus(), "sine", 240 * p, t, 0.12, 0.1 * v, { slide: 520 * p, vib: 22, release: 0.04 }); return; }
    if (k === "beam" || k === "drop") { tone(bus(), "triangle", 900 * p, t, 0.25, 0.04 * v, { slide: 400 * p, release: 0.05 }); return; }
    var big = k === "big" || k === "snap"; tone(bus(), "sine", 420 * p, t, 0.1, (big ? 0.12 : 0.08) * v, { slide: 160 * p, release: 0.04 }); noise(bus(), t, big ? 0.16 : 0.08, (big ? 0.08 : 0.05) * v, "lowpass", 1000, 250, 1.4);
    for (var i = 0; i < (big ? 4 : 2); i++) tone(bus(), "triangle", (1600 + Math.random() * 1200) * p, t + 0.04 + i * 0.04, 0.04, 0.025 * v, { release: 0.03 });
  };
  MV.sour = function (t, k, v, p) {
    if (k === "cast" || k === "set") { noise(bus(), t, 0.12, 0.08 * v, "highpass", 3500, 6000, 1); plip(t, 700 * p, 1400 * p, 0.03, 0.04 * v); return; }
    if (k === "beam") { noise(bus(), t, 0.36, 0.1 * v, "bandpass", 3000, 5000, 1.2); for (var j = 0; j < 5; j++) plip(t + j * 0.06, (500 + Math.random() * 400) * p, 1300 * p, 0.03, 0.03 * v); return; }
    if (k === "drop") { noise(bus(), t, 0.3, 0.05 * v, "highpass", 2000, 5000, 1); return; }
    if (k === "chain") { for (var c = 0; c < 5; c++) { noise(bus(), t + c * 0.05, 0.03, 0.06 * v, "highpass", 4000); plip(t + c * 0.05, 600 * p, 1200 * p, 0.03, 0.03 * v); } return; }
    var big = k === "big" || k === "snap"; noise(bus(), t, 0.03, (big ? 0.16 : 0.1) * v, "highpass", 3800); noise(bus(), t + 0.02, big ? 0.5 : 0.22, (big ? 0.06 : 0.035) * v, "highpass", 5000, 3000, 0.8);
    for (var i = 0; i < (big ? 6 : 3); i++) plip(t + 0.02 + i * 0.03 + Math.random() * 0.02, (600 + Math.random() * 600) * p, (1400 + Math.random() * 800) * p, 0.025, 0.035 * v);
    if (big) thump(t, 70 * p, 0.1 * v);
  };
  /* Gold (Dec 3): Midas rings like struck gold: a bright bell with a long shimmer. Jackpot clinks: coins, a slot
   * machine's ding, and for a JACKPOT a rising run of chimes with coins pouring. */
  function bell(t, f, v, len) { tone(bus(), "sine", f, t, len, v, { decay: len * 0.8, release: 0.1 }); tone(bus(), "sine", f * 2.76, t, len * 0.5, v * 0.35, { decay: len * 0.4, release: 0.06 }); tone(bus(), "triangle", f * 5.4, t, len * 0.25, v * 0.15, { decay: len * 0.2, release: 0.04 }); }
  function clink(t, f, v) { tone(bus(), "triangle", f, t, 0.05, v, { release: 0.04 }); tone(bus(), "sine", f * 1.5, t + 0.01, 0.06, v * 0.5, { release: 0.05 }); }
  MV.gold = function (t, k, v, p) { if (k === "cast" || k === "set") clink(t, 2200 * p, 0.05 * v); else { clink(t, 1800 * p, 0.06 * v); clink(t + 0.05, 2600 * p, 0.04 * v); } };
  MV.midas = function (t, k, v, p) {
    if (k === "cast" || k === "set" || k === "slash") { bell(t, 880 * p, 0.05 * v, 0.35); return; }
    if (k === "beam") { bell(t, 660 * p, 0.06 * v, 0.6); noise(bus(), t, 0.4, 0.03 * v, "bandpass", 5000, 7000, 3); return; }
    var big = k === "big" || k === "snap" || k === "drop";
    bell(t, (big ? 440 : 990) * p, (big ? 0.1 : 0.06) * v, big ? 0.9 : 0.4); if (big) { thump(t, 60 * p, 0.12 * v); noise(bus(), t + 0.02, 0.5, 0.025 * v, "highpass", 6000, 8000, 1); }
  };
  MV.jackpot = function (t, k, v, p) {
    var i;
    if (k === "slots" || k === "slotsWin" || k === "slotsBust") {           /* reels clicking round, three clunks as they stop, then the payoff */
      for (i = 0; i < 14; i++) tone(bus(), "square", (900 + (i % 3) * 120) * p, t + i * 0.05, 0.015, 0.018 * v, { release: 0.01 });
      [0.35, 0.55, 0.75].forEach(function (d) { noise(bus(), t + d, 0.04, 0.07 * v, "lowpass", 900, 600, 1.5); tone(bus(), "triangle", 520 * p, t + d, 0.05, 0.04 * v, { release: 0.03 }); });
      if (k === "slotsWin") { [1047, 1319, 1568].forEach(function (f, j) { bell(t + 0.8 + j * 0.06, f * p, 0.06 * v, 0.35); }); for (i = 0; i < 6; i++) clink(t + 0.95 + i * 0.04, (1800 + Math.random() * 1200) * p, 0.03 * v); }
      if (k === "slotsBust") { tone(bus(), "sawtooth", 160 * p, t + 0.8, 0.5, 0.06 * v, { slide: 60 * p, release: 0.1 }); thump(t + 0.8, 50 * p, 0.16 * v); noise(bus(), t + 0.8, 0.5, 0.06 * v, "lowpass", 400, 120, 1); }
      return;
    }
    if (k === "invest" || k === "investCrit") {        /* coins pouring out, then landing heavy */
      for (i = 0; i < 12; i++) clink(t + i * 0.025 + Math.random() * 0.01, (1500 + Math.random() * 1500) * p, 0.03 * v);
      thump(t + 0.38, 55 * p, 0.14 * v); noise(bus(), t + 0.38, 0.2, 0.05 * v, "lowpass", 1200, 300, 1);
      if (k === "investCrit") [784, 1047, 1568].forEach(function (f, j) { bell(t + 0.45 + j * 0.05, f * p, 0.07 * v, 0.5); });
      return;
    }
    if (k === "jackpot") { [1047, 1319, 1568, 2093].forEach(function (f, j) { bell(t + j * 0.07, f * p, 0.06 * v, 0.4); }); for (i = 0; i < 10; i++) clink(t + 0.25 + i * 0.035 + Math.random() * 0.02, (1800 + Math.random() * 1500) * p, 0.035 * v); return; }
    if (k === "cast" || k === "set") { for (i = 0; i < 3; i++) tone(bus(), "square", (700 + i * 120) * p, t + i * 0.035, 0.03, 0.02 * v, { release: 0.02 }); return; }
    if (k === "chain") { for (i = 0; i < 4; i++) { noise(bus(), t + i * 0.06, 0.03, 0.06 * v, "bandpass", 1500, 1500, 2); clink(t + i * 0.06 + 0.01, 1400 * p, 0.03 * v); } return; }
    var big = k === "big" || k === "snap" || k === "drop";
    tone(bus(), "square", 1320 * p, t, 0.08, 0.03 * v, { release: 0.05 });
    for (i = 0; i < (big ? 7 : 3); i++) clink(t + 0.03 + i * 0.04 + Math.random() * 0.02, (1600 + Math.random() * 1400) * p, 0.035 * v);
    if (big) thump(t, 70 * p, 0.1 * v);
  };
  MV.nature = MV.earth; MV.machine = MV.lightning; MV.slime = MV.poison; MV.holy = MV.light; MV.lightning2 = MV.lightning;

  /* ---------- sound effects ---------- */
  var SFX = {
    /* 17z33: a raid on your land: three rising two-tone blasts */
    alarm: function (t) {
      var i;
      for (i = 0; i < 3; i++) { tone(sfxBus, "p25", hz(76), t + i * 0.32, 0.14, 0.06, { release: 0.03 }); tone(sfxBus, "p25", hz(81), t + i * 0.32 + 0.15, 0.14, 0.06, { release: 0.03 }); }
      kick(sfxBus, t, 0.25); kick(sfxBus, t + 0.32, 0.25); kick(sfxBus, t + 0.64, 0.3);
    },
    /* 17z33: a war horn (an outpost falls, supplies get through) */
    horn: function (t) {
      tone(sfxBus, "sawtooth", hz(50), t, 0.7, 0.05, { attack: 0.08, decay: 0.6, vib: 5 });
      tone(sfxBus, "sawtooth", hz(57), t + 0.05, 0.65, 0.035, { attack: 0.08, decay: 0.6 });
      tone(sfxBus, "triangle", hz(62), t + 0.35, 0.5, 0.04, { attack: 0.05, decay: 0.4 });
    },
    /* 17z33: a quick drum roll (taking an outpost) */
    roll: function (t) { var i; for (i = 0; i < 8; i++) snare(sfxBus, t + i * 0.045, 0.04 + i * 0.006); kick(sfxBus, t + 0.38, 0.3); },
    /* job level: a quick bright run up, a sparkle, and three little firework pops */
    job: function (t) {
      var n = [84, 88, 91, 96], i;
      for (i = 0; i < n.length; i++) tone(sfxBus, "p25", hz(n[i]), t + i * 0.055, 0.07, 0.07, { decay: 0.5 });
      tone(sfxBus, "p12", hz(100), t + 0.22, 0.22, 0.05, { decay: 0.2, vib: 14 });
      tone(sfxBus, "triangle", hz(103), t + 0.26, 0.3, 0.05, { decay: 0.1 });
      for (i = 0; i < 6; i++) tone(sfxBus, "p12", hz(96 + [0, 7, 4, 12, 7, 16][i]), t + 0.3 + i * 0.045, 0.03, 0.028, { release: 0.02 });
    },
    pop: function (t) {
      noise(sfxBus, t, 0.09, 0.06, "bandpass", 2600, 900, 1.2);
      tone(sfxBus, "triangle", 900, t, 0.06, 0.04, { slide: 300, release: 0.03 });
      noise(sfxBus, t + 0.05, 0.22, 0.025, "highpass", 6000);
    },
    /* base level: a short fanfare in two voices that lands on a held chord */
    base: function (t) {
      var a = [67, 72, 76, 79], i;
      for (i = 0; i < 3; i++) {
        tone(sfxBus, "p25", hz(a[i]), t + i * 0.1, 0.085, 0.07, { release: 0.03 });
        tone(sfxBus, "triangle", hz(a[i] - 12), t + i * 0.1, 0.085, 0.08, { release: 0.03 });
      }
      tone(sfxBus, "p25", hz(79), t + 0.3, 0.5, 0.07, { decay: 0.35, vib: 6 });
      tone(sfxBus, "p12", hz(84), t + 0.3, 0.5, 0.045, { decay: 0.3, vib: 6 });
      tone(sfxBus, "triangle", hz(60), t + 0.3, 0.55, 0.09, { decay: 0.4 });
      tone(sfxBus, "triangle", hz(64), t + 0.3, 0.55, 0.05, { decay: 0.4 });
      noise(sfxBus, t + 0.3, 0.5, 0.03, "bandpass", 1200, 7000, 2);
    },
    thunder: function (t, near) {
      var v = near == null ? 1 : near;
      noise(sfxBus, t, 0.07, 0.22 * v, "highpass", 2400);
      noise(sfxBus, t + 0.03, 1.5, 0.3 * v, "lowpass", 520, 60, 0.6);
      noise(sfxBus, t + 0.35, 1.3, 0.14 * v, "lowpass", 240, 50, 0.6);
      tone(sfxBus, "sine", 62, t + 0.02, 0.5, 0.2 * v, { slide: 34, release: 0.3 });
    },
    /* a blow landing: a short thud, pitched a little differently each time */
    hit: function (t, w) {
      var v = 0.6 + 0.4 * (w == null ? 0.6 : w), p = 0.85 + Math.random() * 0.35;
      noise(sfxBus, t, 0.05, 0.07 * v, "bandpass", 1100 * p, 320, 1);
      tone(sfxBus, "triangle", 170 * p, t, 0.05, 0.09 * v, { slide: 80, release: 0.03 });
    },
    crit: function (t) {
      noise(sfxBus, t, 0.07, 0.1, "highpass", 2600);
      noise(sfxBus, t, 0.09, 0.09, "bandpass", 900, 260, 1);
      tone(sfxBus, "triangle", 200, t, 0.08, 0.12, { slide: 70, release: 0.04 });
      tone(sfxBus, "p25", 1480, t + 0.005, 0.07, 0.05, { slide: 880, release: 0.03 });
    },
    kill: function (t) {
      noise(sfxBus, t, 0.14, 0.1, "lowpass", 1700, 220, 0.8);
      tone(sfxBus, "square", 230, t, 0.1, 0.045, { slide: 62, release: 0.04 });
      tone(sfxBus, "p12", 660, t + 0.03, 0.05, 0.03, { slide: 1320, release: 0.03 });
    },
    bigkill: function (t) {
      noise(sfxBus, t, 0.08, 0.2, "highpass", 1800);
      noise(sfxBus, t + 0.02, 0.9, 0.26, "lowpass", 900, 70, 0.6);
      tone(sfxBus, "sine", 96, t, 0.55, 0.26, { slide: 34, release: 0.25 });
      tone(sfxBus, "square", 180, t, 0.18, 0.06, { slide: 50, release: 0.06 });
      [72, 76, 79, 84].forEach(function (n, i) { tone(sfxBus, "p25", hz(n), t + 0.22 + i * 0.06, 0.09, 0.045, { decay: 0.4 }); });
    },
    /* a sting: three falling notes (world event warnings, a lost duel) */
    sting: function (t) {
      [79, 75, 72].forEach(function (n, i) { tone(sfxBus, "p25", hz(n), t + i * 0.09, 0.08, 0.07, { release: 0.03 }); tone(sfxBus, "triangle", hz(n - 24), t + i * 0.09, 0.08, 0.09, { release: 0.03 }); });
      tone(sfxBus, "p12", hz(78), t + 0.3, 0.4, 0.06, { decay: 0.3, vib: 9 });
      tone(sfxBus, "triangle", hz(42), t + 0.3, 0.45, 0.11, { decay: 0.4 });
      noise(sfxBus, t + 0.3, 0.3, 0.05, "bandpass", 3000, 600, 2);
    },
    /* Dec 3 (Isaac: "work on every element... water sound kind of like water droppy... ice sound like freezing ice,
     * like a freezing snap... and so on"): what a move sounds like, by its element and what it is doing.
     * arg: { el, k, v } k: "cast" (fired), "hit", "big" (a blast or a landing), "beam", "drop" (falling), "chain",
     * "slash", "set" (a trap laid), "snap" (a trap or bomb going off); v: loudness 0..1. js/move-sounds.js calls it. */
    mv: function (t, o) { var f = MV[o && o.el] || MV.bubble; f(t, o.k || "cast", (o.v == null ? 1 : o.v) * MV_VOL, 0.92 + Math.random() * 0.16, o.w); },
    sizzle: function (t) { noise(sfxBus, t, 0.5, 0.05, "bandpass", 3200, 5200, 1.5); },
    whoosh: function (t) { noise(sfxBus, t, 0.6, 0.06, "bandpass", 300, 1800, 1.2); }
  };

  function sfx(name, arg) {
    if (muted) return;
    var c = ctx();
    if (!c || !SFX[name]) return;
    unlock();
    try { SFX[name](c.currentTime + 0.01, arg); } catch (e) {}
  }

  /* ---------- ambience (rain) ---------- */
  var amb = {};
  function setAmbience(kind, level) {
    level = Math.max(0, Math.min(1, level || 0));
    var a = amb[kind];
    if (!a) {
      if (level <= 0 || !ctx() || ac.state !== "running") return;
      a = amb[kind] = { src: ac.createBufferSource(), f: ac.createBiquadFilter(), g: ac.createGain(), level: 0 };
      a.src.buffer = noiseBuf; a.src.loop = true;
      a.f.type = "bandpass"; a.f.frequency.value = 2600; a.f.Q.value = 0.4;
      a.g.gain.value = 0;
      a.src.connect(a.f); a.f.connect(a.g); a.g.connect(ambBus);
      a.src.start();
    }
    if (Math.abs(a.level - level) < 0.02) return;
    a.level = level;
    try { a.g.gain.setTargetAtTime(level * 0.05, ac.currentTime, 0.4); } catch (e) {}
  }

  /* ---------- instruments ----------
   * 17z33 (Isaac: "rework all of the music ... like the old reference art 1"). That game's music was PlayStation sample
   * music: marimbas, flutes, ocarinas, pizzicato strings, electric piano, slap bass, synth brass, choirs, church
   * organ, distorted guitar for the fights, all through the console's big reverb. These are built from oscillators
   * to sound like those (nothing is sampled, nothing copied: every tune here is new). play(inst, ...) is one note. */
  function osc(type, f, t, end, det) {
    var o = ac.createOscillator();
    if (waves[type]) o.setPeriodicWave(waves[type]); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det;
    o.start(t); o.stop(end); return o;
  }
  function amp(out, t, a, vol, hold, rel, decayTo) {
    var g = ac.createGain();
    g.gain.value = 0; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a);
    if (decayTo != null) g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * decayTo), t + Math.max(a + 0.01, hold));
    else g.gain.setValueAtTime(vol, t + Math.max(a + 0.005, hold));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + 0.01, hold) + rel);
    g.connect(out); return g;
  }
  function lp(out, f, q) { var b = ac.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = f; b.Q.value = q || 0.7; b.connect(out); return b; }
  function bp(out, f, q) { var b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q || 1; b.connect(out); return b; }
  function vibrato(o, f, t, end, rate, depth, delay) {
    var l = ac.createOscillator(), lg = ac.createGain();
    l.frequency.value = rate; lg.gain.value = 0; lg.gain.setValueAtTime(0, t + (delay || 0.2)); lg.gain.linearRampToValueAtTime(f * depth, t + (delay || 0.2) + 0.25);
    l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(end);
  }
  var shaper = null;
  function drive() {
    if (shaper) return shaper;
    var n = 1024, c = new Float32Array(n), i, x;
    for (i = 0; i < n; i++) { x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(x * 6) * 0.8; }
    shaper = c; return c;
  }
  var INST = {
    /* breathy wooden flute: soft attack, a little air, vibrato that comes in late */
    flute: function (out, f, t, d, v) {
      var end = t + d + 0.2, g = amp(lp(out, 3200), t, 0.06, v, d, 0.14), o = osc("triangle", f, t, end), o2 = osc("sine", f * 2, t, end), g2 = ac.createGain();
      g2.gain.value = 0.12; o.connect(g); o2.connect(g2); g2.connect(g); vibrato(o, f, t, end, 5.2, 0.007, 0.18);
      noise(out, t, Math.min(0.18, d), v * 0.16, "bandpass", f * 1.6, f * 1.2, 1.4);
    },
    ocarina: function (out, f, t, d, v) {
      var end = t + d + 0.2, g = amp(out, t, 0.04, v, d, 0.12), o = osc("sine", f, t, end), o2 = osc("triangle", f, t, end), g2 = ac.createGain();
      g2.gain.value = 0.25; o.connect(g); o2.connect(g2); g2.connect(g); vibrato(o, f, t, end, 5.6, 0.008, 0.15);
      noise(out, t, 0.06, v * 0.08, "bandpass", f * 2, f * 2, 2);
    },
    /* wooden bar: the note, a bright fourth partial that dies at once, a knock */
    marimba: function (out, f, t, d, v) {
      var L = Math.min(0.9, d + 0.35), g = amp(out, t, 0.003, v, L, 0.05, 0.002), o = osc("sine", f, t, t + L + 0.1);
      o.connect(g);
      var g2 = amp(out, t, 0.002, v * 0.35, 0.09, 0.02, 0.01); osc("sine", f * 3.99, t, t + 0.15).connect(g2);
      var g3 = amp(out, t, 0.001, v * 0.15, 0.03, 0.01, 0.01); osc("sine", f * 9.8, t, t + 0.06).connect(g3);
    },
    /* music box / celesta: a ringing bell tone */
    celesta: function (out, f, t, d, v) {
      var L = Math.max(0.7, Math.min(1.6, d + 0.6)), g = amp(out, t, 0.002, v, L, 0.1, 0.004);
      osc("sine", f, t, t + L + 0.15).connect(g);
      var g2 = amp(out, t, 0.002, v * 0.3, L * 0.5, 0.05, 0.005); osc("sine", f * 2, t, t + L).connect(g2);
      var g3 = amp(out, t, 0.001, v * 0.18, 0.12, 0.02, 0.01); osc("sine", f * 4.2, t, t + 0.2).connect(g3);
    },
    kalimba: function (out, f, t, d, v) {
      var L = Math.min(0.8, d + 0.4), g = amp(out, t, 0.002, v, L, 0.05, 0.003); osc("sine", f, t, t + L + 0.1).connect(g);
      var g2 = amp(out, t, 0.001, v * 0.3, 0.06, 0.01, 0.01); osc("sine", f * 5.95, t, t + 0.1).connect(g2);
      var g3 = amp(out, t, 0.001, v * 0.2, 0.15, 0.02, 0.02); osc("triangle", f * 2, t, t + 0.2).connect(g3);
    },
    /* electric piano: a frequency-modulated sine whose brightness falls away */
    epiano: function (out, f, t, d, v) {
      var L = Math.min(1.6, d + 0.4), end = t + L + 0.2, g = amp(out, t, 0.004, v, L, 0.15, 0.25), c = osc("sine", f, t, end), m = osc("sine", f, t, end), mg = ac.createGain();
      mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.7);
      m.connect(mg); mg.connect(c.frequency); c.connect(g);
      var g2 = amp(out, t, 0.002, v * 0.12, 0.08, 0.02, 0.01); osc("sine", f * 7, t, t + 0.12).connect(g2);
    },
    /* plucked strings: a saw through a filter that closes fast */
    pizz: function (out, f, t, d, v) {
      var L = Math.min(0.35, d + 0.15), f1 = lp(out, f * 5, 2), g = ac.createGain(), o = osc("sawtooth", f, t, t + L + 0.1);
      f1.frequency.setValueAtTime(f * 6, t); f1.frequency.exponentialRampToValueAtTime(f * 1.3, t + L);
      g.gain.value = 0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
      o.connect(g); g.connect(f1);
    },
    guitar: function (out, f, t, d, v) {
      var L = Math.min(1.1, d + 0.5), f1 = lp(out, f * 5, 1.2), g = ac.createGain();
      f1.frequency.setValueAtTime(f * 7, t); f1.frequency.exponentialRampToValueAtTime(f * 1.4, t + L * 0.6);
      g.gain.value = 0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
      osc("sawtooth", f, t, t + L + 0.05).connect(g); var g2 = ac.createGain(); g2.gain.value = 0.6; osc("triangle", f * 2, t, t + L + 0.05, 4).connect(g2); g2.connect(g);
      g.connect(f1);
    },
    /* a lute: a guitar pluck that slides up into the note */
    oud: function (out, f, t, d, v) {
      var L = Math.min(0.9, d + 0.35), f1 = bp(out, f * 3, 0.8), g = ac.createGain(), o = osc("sawtooth", f * 0.95, t, t + L + 0.05);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      g.gain.value = 0; g.gain.setValueAtTime(v * 1.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
      o.connect(g); g.connect(f1);
    },
    harpsi: function (out, f, t, d, v) {
      var L = Math.min(0.8, d + 0.3), g = ac.createGain(), h = ac.createBiquadFilter();
      h.type = "highpass"; h.frequency.value = 280; h.connect(lp(out, 6500));
      g.gain.value = 0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(v * 0.3, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + L);
      osc("sawtooth", f, t, t + L + 0.05).connect(g); var g2 = ac.createGain(); g2.gain.value = 0.5; osc("p12", f * 2, t, t + L + 0.05, 3).connect(g2); g2.connect(g);
      g.connect(h);
    },
    /* finger / slap bass */
    fbass: function (out, f, t, d, v) {
      var L = Math.min(0.7, d), f1 = lp(out, 1400, 3), g = amp(f1, t, 0.004, v, L, 0.06, 0.45);
      f1.frequency.setValueAtTime(1500, t); f1.frequency.exponentialRampToValueAtTime(320, t + 0.14);
      osc("sawtooth", f, t, t + L + 0.1).connect(g);
      var gs = amp(out, t, 0.004, v * 0.7, L, 0.06, 0.5); osc("sine", f, t, t + L + 0.1).connect(gs);
    },
    /* synth brass: two detuned saws, the filter opening with the breath */
    brass: function (out, f, t, d, v) {
      var end = t + d + 0.25, f1 = lp(out, 600, 1.6), g = amp(f1, t, 0.045, v, d, 0.12);
      f1.frequency.setValueAtTime(500, t); f1.frequency.exponentialRampToValueAtTime(3200, t + 0.08); f1.frequency.exponentialRampToValueAtTime(1900, t + 0.3);
      var a = osc("sawtooth", f, t, end, -7), b = osc("sawtooth", f, t, end, 7); a.connect(g); b.connect(g);
      if (d > 0.3) { vibrato(a, f, t, end, 5.5, 0.006, 0.25); vibrato(b, f, t, end, 5.5, 0.006, 0.25); }
    },
    strings: function (out, f, t, d, v) {
      var at = Math.min(0.25, d * 0.4), end = t + d + 0.45, f1 = lp(out, 2300, 0.6), g = amp(f1, t, at, v / 3, d, 0.38), k;
      for (k = -1; k <= 1; k++) osc("sawtooth", f, t, end, k * 9).connect(g);
    },
    /* a choir's "aah": a buzz through the formants of the vowel */
    choir: function (out, f, t, d, v) {
      var end = t + d + 0.5, at = Math.min(0.3, d * 0.5), sum = ac.createGain(), g = amp(sum, t, at, v, d, 0.4), a = osc("sawtooth", f, t, end, -5), b = osc("sawtooth", f, t, end, 6);
      sum.gain.value = 1; a.connect(g); b.connect(g);
      var f1 = bp(out, 800, 5), f2 = bp(out, 1150, 6), f3 = bp(out, 2600, 8), g3 = ac.createGain();
      g3.gain.value = 0.4; sum.connect(f1); sum.connect(f2); sum.connect(g3); g3.connect(f3);
      vibrato(a, f, t, end, 4.6, 0.005, 0.2);
    },
    organ: function (out, f, t, d, v) {
      var end = t + d + 0.12, g = amp(out, t, 0.015, v, d, 0.08), parts = [[1, 1], [2, 0.5], [3, 0.3], [4, 0.22], [6, 0.08]], i, gi, tr = ac.createOscillator(), tg = ac.createGain();
      for (i = 0; i < parts.length; i++) { gi = ac.createGain(); gi.gain.value = parts[i][1] / 2; osc("sine", f * parts[i][0], t, end).connect(gi); gi.connect(g); }
      tr.frequency.value = 6.4; tg.gain.value = v * 0.12; tr.connect(tg); tg.connect(g.gain); tr.start(t); tr.stop(end);
    },
    /* distorted electric guitar; `power` adds the fifth */
    dguitar: function (out, f, t, d, v, o) {
      var L = d + 0.05, ws = ac.createWaveShaper(), f1 = lp(out, 2800, 0.9), pre = ac.createGain(), g = amp(f1, t, 0.004, v, L, 0.06, d < 0.25 ? 0.4 : 0.8);
      ws.curve = drive(); pre.gain.value = 1;
      osc("sawtooth", f, t, t + L + 0.1).connect(pre); osc("sawtooth", f, t, t + L + 0.1, 12).connect(pre);
      if (o && o.power) osc("sawtooth", f * 1.4983, t, t + L + 0.1).connect(pre);
      pre.connect(ws); ws.connect(g);
    },
    /* a square-wave synth lead, the one modern-sounding voice (the factory) */
    synth: function (out, f, t, d, v) {
      var end = t + d + 0.1, f1 = lp(out, 2600, 2), g = amp(f1, t, 0.005, v, d, 0.06, 0.6);
      f1.frequency.setValueAtTime(3800, t); f1.frequency.exponentialRampToValueAtTime(1500, t + Math.min(0.4, d));
      var a = osc("p25", f, t, end), b = osc("p12", f, t, end, 8); a.connect(g); b.connect(g); if (d > 0.3) vibrato(a, f, t, end, 6, 0.007, 0.2);
    },
    steel: function (out, f, t, d, v) {
      var L = Math.min(0.8, d + 0.35), g = amp(out, t, 0.002, v, L, 0.05, 0.004), o = osc("sine", f * 1.03, t, t + L + 0.1);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.03); o.connect(g);
      var g2 = amp(out, t, 0.002, v * 0.45, L * 0.6, 0.03, 0.01); osc("sine", f * 2, t, t + L).connect(g2);
      var g3 = amp(out, t, 0.002, v * 0.2, 0.2, 0.02, 0.02); osc("sine", f * 3.02, t, t + 0.3).connect(g3);
    },
    /* the old chiptune voices, kept for the glitch lands */
    chip: function (out, f, t, d, v) { tone(out, "p12", f, t, d, v, { decay: 0.55, release: 0.05, vib: d > 0.3 ? 7 : 0 }); },
    chip25: function (out, f, t, d, v) { tone(out, "p25", f, t, d, v, { decay: 0.55, release: 0.05, vib: d > 0.3 ? 6 : 0 }); }
  };
  function play(inst, out, f, t, d, v, o) {
    if (!ac || !(f > 0)) return;
    var I = INST[inst];
    if (I) I(out, f, t, d, v, o); else tone(out, inst, f, t, d, v, { decay: 0.55, release: 0.05 });
  }

  /* ---------- drum kits ---------- */
  var KITS = {
    /* lo-fi: a soft kick, a rim click, a shaker */
    lofi: {
      k: function (o, t, v) { kickSoft(o, t, v); },
      s: function (o, t, v) { noise(o, t, 0.05, v * 0.9, "bandpass", 2400, 1800, 2.5); tone(o, "triangle", 420, t, 0.02, v * 0.5, { release: 0.02 }); },
      h: function (o, t, v, open) { noise(o, t, open ? 0.14 : 0.05, v * 0.8, "highpass", 6500); }
    },
    brush: {
      k: function (o, t, v) { kickSoft(o, t, v * 0.8); },
      s: function (o, t, v) { noise(o, t, 0.22, v * 0.7, "bandpass", 3200, 2200, 0.5); },
      h: function (o, t, v) { noise(o, t, 0.08, v * 0.5, "highpass", 8000); tone(o, "sine", 5200, t, 0.06, v * 0.08, { decay: 0.2, release: 0.05 }); }
    },
    rock: {
      k: function (o, t, v) { kick(o, t, v * 1.1); noise(o, t, 0.02, v * 0.3, "highpass", 3000); },
      s: function (o, t, v) { noise(o, t, 0.2, v * 1.2, "bandpass", 1700, 1100, 0.8); tone(o, "triangle", 190, t, 0.07, v * 0.9, { slide: 140, release: 0.04 }); noise(o, t, 0.12, v * 0.5, "highpass", 5000); },
      h: function (o, t, v, open) { if (open) noise(o, t, 1.1, v * 1.4, "highpass", 4500); else noise(o, t, 0.035, v, "highpass", 7600); }
    },
    /* hand drums: a low tom, a conga slap, a shaker */
    tribal: {
      k: function (o, t, v) { tone(o, "sine", 110, t, 0.22, v * 1.4, { slide: 62, release: 0.05 }); },
      s: function (o, t, v) { tone(o, "sine", 330, t, 0.12, v * 0.9, { slide: 250, release: 0.04 }); noise(o, t, 0.04, v * 0.5, "bandpass", 1800, 900, 1.5); },
      h: function (o, t, v, open) { noise(o, t, open ? 0.16 : 0.06, v * 0.8, "bandpass", 7000, 5000, 0.8); }
    },
    /* a drum machine for the factory and the glitch */
    machine: {
      k: function (o, t, v) { kick(o, t, v); },
      s: function (o, t, v) { var i; for (i = 0; i < 3; i++) noise(o, t + i * 0.011, 0.03 + (i === 2 ? 0.12 : 0), v * 0.8, "bandpass", 1300, 1000, 1.2); },
      h: function (o, t, v, open) { noise(o, t, open ? 0.12 : 0.025, v, "highpass", 8500); }
    },
    chip: {
      k: function (o, t, v) { kick(o, t, v); },
      s: function (o, t, v) { snare(o, t, v * 0.45); },
      h: function (o, t, v, open) { hat(o, t, v * 0.5, open); }
    }
  };
  function kickSoft(bus, t, vol) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.1);
    g.gain.value = 0; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.25);
  }

  /* ---------- music data ---------- */
  var MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], PHRYG = [0, 1, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
  var MIXO = [0, 2, 4, 5, 7, 9, 10], PDOM = [0, 1, 4, 5, 7, 8, 10];

  /* Lead bars: tokens are scale degrees from the key (7 = an octave up), "." a rest, "-" hold the note.
   * 8 tokens = eighth notes, 16 = sixteenths. Arp and bass patterns index the bar's chord: 0 root, 1 third,
   * 2 fifth, 3 the root an octave up. Drum rows are 16 steps, x = hit, o = open hat (a crash on the rock kit).
   * Each part names its instrument (INST). A pad plays the bar's chord on the steps its rhythm marks.
   * `night` changes what it says for after dark: the same tune, slower and softer, other instruments.
   * Every melody is written for this game. */
  var TRACKS = {
    /* the title: setting out on an adventure. Brass over strings, a rock beat */
    title: {
      bpm: 118, key: 62, scale: MAJOR, verb: 0.3, prog: [0, 4, 5, 3, 0, 4, 3, 4], progB: [5, 3, 0, 4, 5, 3, 1, 4],
      lead: { inst: "brass", oct: 0, vol: 0.075, bars: [
        "0 - 4 - 7 - 9 -", "8 - 7 6 4 - - .", "5 - 7 9 12 - 11 9", "10 - - 9 7 - . .",
        "0 - 4 - 7 - 9 11", "11 - 10 8 11 - 8 6", "10 - 9 10 12 - 10 9", "8 - - 6 8 - 11 -"],
        b: ["12 - 11 - 9 - 7 -", "10 - 9 - 7 - 5 -", "7 - 9 - 11 - 14 -", "13 - 11 - 8 - - .",
          "12 - 14 12 11 - 9 -", "10 - 12 10 9 - 7 -", "8 - 10 12 15 - 12 10", "11 - - - 13 - - ."] },
      arp: { inst: "pizz", oct: 0, vol: 0.06, pat: [0, 1, 2, 3, 2, 1, 2, 1], div: 2 },
      pad: { inst: "strings", oct: 0, vol: 0.05, rhythm: "x.......x......." },
      bass: { inst: "fbass", oct: -2, vol: 0.12, bars: ["0 . 0 . 0 . 2 .", "0 . 0 0 2 . 3 ."] },
      drums: { kit: "rock", k: ["x.......x.x....."], s: ["....x.......x..."], h: ["o.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x."], vol: 0.55 }
    },
    /* the town screens and Old Glop's shop: cheerful and bouncy. Marimba, plucked strings, a swung lo-fi beat */
    town: {
      bpm: 112, key: 65, scale: MAJOR, swing: 0.18, verb: 0.22, prog: [0, 5, 1, 4, 0, 5, 1, 4], progB: [3, 4, 2, 5, 3, 4, 0, 4],
      lead: { inst: "marimba", oct: 0, vol: 0.16, bars: [
        "4 . 2 4 7 . 4 .", "9 . 7 5 7 . 9 .", "8 . 7 5 3 . 5 .", "4 . 6 8 11 - . .",
        "7 . 9 7 4 . 2 .", "5 . 7 9 12 . 9 .", "10 . 8 7 8 . 10 .", "11 - 8 . 6 - . ."],
        b: ["10 . 9 10 12 - 10 .", "11 . 10 11 13 - 11 .", "9 . 8 9 11 . 9 8", "7 - - . 9 - . .",
          "10 . 12 10 9 . 7 .", "8 . 11 8 6 . 4 .", "7 . 9 11 14 - 11 9", "8 - 6 - 4 - . ."] },
      arp: { inst: "pizz", oct: -1, vol: 0.05, pat: [0, 2, 1, 2], div: 2 },
      pad: { inst: "epiano", oct: 0, vol: 0.035, rhythm: "..x...x...x...x." },
      bass: { inst: "fbass", oct: -2, vol: 0.12, bars: ["0 . . 0 2 . 0 .", "0 . 2 . 3 . 2 ."] },
      drums: { kit: "lofi", k: ["x.....x...x....."], s: ["....x.......x..."], h: ["x.xxx.xxx.xxx.xx"], vol: 0.6 },
      night: { bpm: 90, lead: { inst: "celesta", vol: 0.1 }, pad: { inst: "strings", vol: 0.04, rhythm: "x..............." }, arp: { inst: "kalimba", vol: 0.05 }, drums: { kit: "brush", vol: 0.4 } }
    },
    farm: {
      gain: 0.9, bpm: 96, key: 67, scale: MAJOR, verb: 0.25, prog: [0, 3, 0, 4, 0, 3, 4, 0], progB: [3, 4, 5, 2, 3, 4, 1, 4],
      lead: { inst: "ocarina", oct: 0, vol: 0.11, bars: [
        "2 - 4 - 7 - 4 -", "5 - 3 - 5 - 7 -", "9 - 7 - 4 - 2 -", "1 - - 2 4 - - .",
        "2 - 4 - 7 - 9 -", "10 - 9 - 7 - 5 -", "4 - 6 - 8 - 6 4", "7 - - - . . . ."],
        b: ["5 - 7 - 10 - 9 -", "8 - 6 - 4 - 6 -", "7 - 9 - 12 - 11 -", "9 - - - 8 - 6 -",
          "5 - 7 - 10 - 12 -", "11 - 10 - 8 - 6 -", "5 - 3 - 1 - 3 -", "4 - - - . . . ."] },
      arp: { inst: "guitar", oct: -1, vol: 0.05, pat: [0, 2, 3, 2, 1, 2], div: 2 },
      pad: { inst: "strings", oct: -1, vol: 0.03, rhythm: "x..............." },
      bass: { inst: "fbass", oct: -2, vol: 0.1, bars: ["0 . . . 2 . . .", "0 . . . 0 . 2 ."] },
      drums: { kit: "brush", k: ["x.......x......."], s: ["........x......."], h: ["x...x...x...x..."], vol: 0.5 },
      night: { bpm: 84, lead: { inst: "flute", vol: 0.1 }, arp: { inst: "kalimba", vol: 0.05 }, drums: { vol: 0.3 } }
    },
    /* open grassland: breezy, on the move. Flute, strummed guitar */
    plains: {
      bpm: 126, key: 60, scale: MAJOR, verb: 0.22, prog: [0, 3, 4, 0, 5, 3, 1, 4], progB: [3, 0, 4, 5, 3, 0, 1, 4],
      lead: { inst: "flute", oct: 1, vol: 0.1, bars: [
        "4 - 2 4 7 - 4 .", "5 - 3 5 7 - 10 .", "8 - 6 4 6 - 4 2", "4 - - . 0 2 4 .",
        "9 - 7 9 12 - 9 .", "10 - 9 7 5 - 7 .", "8 - 7 5 3 - 1 .", "4 - - - 6 - 8 -"],
        b: ["10 - . 10 12 - 10 9", "7 - . 7 9 - 7 4", "8 - . 8 11 - 8 6", "9 - - - 7 - . .",
          "10 - . 10 12 - 14 -", "11 - 9 7 9 - 7 4", "5 - 7 8 10 - 8 7", "6 - 4 - 1 - . ."] },
      arp: { inst: "guitar", oct: -1, vol: 0.055, pat: [0, 1, 2, 3, 2, 1], div: 2 },
      pad: { inst: "strings", oct: -1, vol: 0.03, rhythm: "x.......x......." },
      bass: { inst: "fbass", oct: -2, vol: 0.11, bars: ["0 . . 0 . . 2 .", "0 . 0 . 2 . 3 ."] },
      drums: { kit: "lofi", k: ["x.....x.x......."], s: ["....x.......x..."], h: ["x.x.x.x.x.x.x.x."], vol: 0.6 },
      night: { bpm: 100, scale: MIXO, lead: { inst: "epiano", oct: 0, vol: 0.09 }, arp: { inst: "kalimba", vol: 0.045 }, drums: { kit: "brush", vol: 0.45 } }
    },
    /* the woods: calm, a little mysterious, a laid-back swung beat. Kalimba, electric piano */
    forest: {
      bpm: 96, key: 57, scale: DORIAN, swing: 0.2, verb: 0.3, prog: [0, 3, 0, 3, 6, 3, 4, 0], progB: [3, 6, 2, 0, 3, 6, 4, 4],
      lead: { inst: "kalimba", oct: 1, vol: 0.14, bars: [
        "4 . 2 . 0 . 2 4", "5 . 7 . 5 3 . .", "7 . 9 . 7 4 . .", "8 . 7 5 3 . 5 .",
        "6 . 8 . 10 . 8 6", "5 . 3 . 5 7 . .", "8 . 6 4 6 . 8 .", "7 - - . . . . ."],
        b: ["10 . 9 . 7 . 5 .", "8 . 10 . 13 . 10 .", "11 . 9 . 6 . 4 .", "7 . . 4 . . 2 .",
          "3 . 5 . 7 . 10 .", "13 . 12 . 10 . 8 .", "11 . 8 . 6 . 4 .", "4 - - . 6 - 8 ."] },
      arp: { inst: "celesta", oct: 1, vol: 0.03, pat: [3, 2, 1, 2], div: 1 },
      pad: { inst: "epiano", oct: 0, vol: 0.045, rhythm: "x.....x.....x..." },
      bass: { inst: "fbass", oct: -2, vol: 0.11, bars: ["0 . . . . . 2 .", "0 . . 3 . . 2 ."] },
      drums: { kit: "lofi", k: ["x.......x.x....."], s: ["....x.......x..."], h: ["x.x.x.x.x.x.x.x."], vol: 0.55 },
      night: { bpm: 84, lead: { inst: "celesta", vol: 0.09 }, pad: { inst: "choir", vol: 0.035, rhythm: "x..............." }, drums: { kit: "brush", vol: 0.35 } }
    },
    /* the swamp: spooky but bouncing along, a graveyard tune. Harpsichord, organ, plucked bass, hand drums */
    swamp: {
      bpm: 104, key: 52, scale: HARM, verb: 0.35, prog: [0, 0, 3, 4, 0, 5, 3, 4], progB: [5, 3, 0, 4, 5, 1, 4, 4],
      lead: { inst: "harpsi", oct: 1, vol: 0.07, bars: [
        "0 . 2 . 4 . 7 .", "6 . 7 . 4 . 2 .", "3 . 5 . 7 . 10 .", "8 . 7 6 4 . . .",
        "7 . 9 . 11 . 14 .", "12 . 11 9 7 . 5 .", "10 . 9 7 5 . 3 .", "6 - - . 4 - . ."],
        b: ["5 - 7 - 9 - 12 -", "10 - 9 - 7 - 5 -", "7 - 9 - 11 - 9 7", "6 - - - 4 - - -",
          "12 - 11 - 9 - 7 -", "8 - 10 - 12 - 10 8", "13 - 11 - 8 - 6 -", "4 - - - . . . ."] },
      pad: { inst: "organ", oct: 0, vol: 0.03, rhythm: "x.......x......." },
      bass: { inst: "pizz", oct: -1, vol: 0.1, bars: ["0 . 2 . 0 . 2 .", "0 . 2 . 3 . 2 ."] },
      drums: { kit: "tribal", k: ["x.......x......."], s: ["....x.......x..x"], h: ["..x...x...x...x."], vol: 0.55 },
      night: { bpm: 92, lead: { inst: "choir", oct: 0, vol: 0.05 }, pad: { inst: "organ", vol: 0.035 }, drums: { vol: 0.4 } }
    },
    /* the desert: a lute over hand drums in an old eastern scale */
    desert: {
      gain: 0.85, bpm: 108, key: 62, scale: PDOM, verb: 0.25, prog: [0, 0, 1, 0, 0, 6, 1, 0], progB: [3, 3, 0, 0, 5, 6, 1, 0],
      lead: { inst: "oud", oct: 0, vol: 0.12, bars: [
        "0 - 1 2 4 - 2 1", "0 - - . 4 5 4 2", "3 - 5 3 1 - 0 .", "2 1 0 . . . . .",
        "4 - 5 7 8 - 7 5", "6 - 8 6 5 - 4 .", "5 4 3 1 3 - 1 .", "0 - - - . . . ."],
        b: ["7 - - 8 10 - 8 7", "8 7 5 . 3 - . .", "4 - 5 4 2 - 1 0", "2 - - - . . . .",
          "12 - 11 9 8 - 7 .", "10 - 9 8 6 - 5 .", "8 - 7 5 3 - 1 .", "0 - - - 4 - . ."] },
      pad: { inst: "strings", oct: -1, vol: 0.035, rhythm: "x..............." },
      bass: { inst: "fbass", oct: -2, vol: 0.11, bars: ["0 . . 0 . . 0 .", "0 . . 0 . 2 0 ."] },
      drums: { kit: "tribal", k: ["x.....x.x......."], s: ["....x..x....x..."], h: ["x.x.x.x.x.x.x.x."], vol: 0.6 },
      night: { bpm: 92, lead: { inst: "flute", oct: 1, vol: 0.09 }, drums: { vol: 0.4 } }
    },
    /* the snow: an ice cathedral. Music box and choir, hardly a drum */
    snow: {
      gain: 1.5, bpm: 80, key: 64, scale: MINOR, verb: 0.5, prog: [0, 5, 2, 6, 0, 5, 3, 4], progB: [5, 6, 2, 2, 3, 4, 0, 0],
      lead: { inst: "celesta", oct: 1, vol: 0.1, echo: true, bars: [
        "7 - - 9 11 - - .", "12 - - 11 9 - - .", "11 - - 9 6 - - .", "8 - - - 10 - - .",
        "7 - 9 - 11 - 14 -", "12 - - - 9 - - .", "10 - 9 - 7 - 5 -", "6 - - - 4 - - ."],
        b: ["12 - - 14 16 - - .", "15 - - 13 10 - - .", "13 - - 11 9 - - .", "11 - - - . . . .",
          "10 - - 12 14 - - .", "13 - - 11 8 - - .", "9 - - 7 4 - - .", "7 - - - . . . ."] },
      arp: { inst: "kalimba", oct: 0, vol: 0.035, pat: [0, 1, 2, 3, 2, 1], div: 2 },
      pad: { inst: "choir", oct: 0, vol: 0.045, rhythm: "x..............." },
      bass: { inst: "strings", oct: -2, vol: 0.07, bars: ["0 - - - - - - -"] },
      drums: { kit: "brush", k: ["x..............."], s: ["................"], h: ["........x......."], vol: 0.3 },
      night: { bpm: 72, scale: HARM, pad: { inst: "organ", vol: 0.03 } }
    },
    /* the volcano: hard rock. Brass over a distorted guitar */
    volcano: {
      gain: 1.25, bpm: 140, key: 57, scale: MINOR, verb: 0.2, prog: [0, 0, 5, 6, 0, 0, 5, 4], progB: [3, 3, 5, 5, 6, 6, 4, 4],
      lead: { inst: "brass", oct: 0, vol: 0.07, bars: [
        "7 - - 4 7 - 9 -", "11 - 9 - 7 - 4 -", "9 - - 7 9 - 12 -", "10 - 8 - 6 - 8 -",
        "7 - - 4 7 - 9 -", "11 - 12 - 14 - 11 -", "12 - 11 - 9 - 7 -", "8 - - - 6 - 4 -"],
        b: ["10 - - 12 14 - 12 10", "12 - 10 - 7 - - .", "9 - - 12 14 - 12 9", "12 - 9 - 7 - - .",
          "10 - - 13 15 - 13 10", "13 - 10 - 8 - - .", "11 - 8 - 11 - 13 -", "11 - - - 8 - - ."] },
      bass: { inst: "dguitar", power: true, oct: -1, vol: 0.05, bars: ["0 0 0 0 0 0 0 0", "0 0 0 0 2 2 3 3"] },
      drums: { kit: "rock", k: ["x.x.....x.x.....", "x.......x.x..x.."], s: ["....x.......x...", "....x.......x.xx"], h: ["o.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x."], vol: 0.6 },
      night: { bpm: 148, scale: PHRYG, lead: { inst: "choir", vol: 0.06 } }
    },
    /* the circuit lands: a machine-town funk. Square synth, electric piano, slap bass */
    circuit: {
      bpm: 116, key: 60, scale: DORIAN, swing: 0.12, verb: 0.2, prog: [0, 3, 0, 3, 6, 5, 4, 4], progB: [2, 3, 4, 3, 2, 3, 6, 4],
      lead: { inst: "synth", oct: 0, vol: 0.045, bars: [
        "0 . 2 . 4 7 . 6", "5 . 3 . 7 . 5 3", "4 . 6 7 9 . 7 .", "10 . 9 7 5 . . .",
        "8 . 6 . 10 . 8 6", "7 . 5 . 9 . 7 .", "6 . 4 . 8 . 11 .", "11 - 9 - 8 - . ."],
        b: ["9 . . 9 11 . 9 6", "10 . . 10 12 . 10 7", "11 . . 11 13 . 11 8", "12 - 10 - 7 - . .",
          "9 . 11 . 13 . 11 9", "10 . 12 . 14 . 12 10", "13 - 12 - 10 - 8 -", "11 - - . 8 - . ."] },
      arp: { inst: "chip", oct: 1, vol: 0.018, pat: [0, 3, 2, 3], div: 4 },
      pad: { inst: "epiano", oct: 0, vol: 0.04, rhythm: ".x...x...x..x..." },
      bass: { inst: "fbass", oct: -2, vol: 0.12, bars: ["0 . 0 3 . 0 2 .", "0 . 3 0 . 2 . 3"] },
      drums: { kit: "machine", k: ["x..x..x...x....."], s: ["....x.......x..."], h: ["x.xxx.xxx.xxx.xo"], vol: 0.55 },
      night: { bpm: 96, lead: { inst: "epiano", vol: 0.08 }, arp: { vol: 0.01 }, drums: { kit: "lofi", vol: 0.5 } }
    },
    /* the glitch: something wrong in the data. The old chip voices, a cold choir */
    glitch: {
      gain: 1.5, bpm: 100, key: 59, scale: PHRYG, verb: 0.45, prog: [0, 1, 0, 1, 5, 4, 1, 0], progB: [3, 1, 6, 0, 3, 1, 5, 1],
      lead: { inst: "chip", oct: 0, vol: 0.045, echo: true, bars: [
        "7 . . 8 . . 7 .", "8 . . 10 . 8 . .", "7 . 4 . 2 . 0 .", "1 - - . 3 - . .",
        "9 . 7 . 5 . 9 .", "8 . 6 . 4 . 6 .", "5 . 3 . 1 . 3 .", "0 - - - . . . ."],
        b: ["10 . . 12 . . 10 .", "8 . . 10 . . 13 .", "12 . 10 . 8 . 6 .", "7 - - - . . . .",
          "12 . 10 . 12 . 14 .", "15 . 13 . 10 . 8 .", "12 - 11 - 9 - 7 -", "8 - - - . . . ."] },
      arp: { inst: "chip25", oct: 1, vol: 0.014, pat: [0, 2, 3, 1], div: 4 },
      pad: { inst: "choir", oct: -1, vol: 0.035, rhythm: "x..............." },
      bass: { inst: "fbass", oct: -2, vol: 0.1, bars: ["0 . . . 0 . . .", "0 . . 0 . . 1 ."] },
      drums: { kit: "machine", k: ["x.........x....."], s: ["........x......."], h: ["..x...x...x...x."], vol: 0.5 },
      night: { bpm: 88, lead: { inst: "celesta", vol: 0.08 } }
    },
    /* a boss: the battle theme. Brass, power chords, strings stabbing under, a rock kit */
    boss: {
      gain: 1.2, bpm: 156, key: 52, scale: MINOR, verb: 0.2, prog: [0, 0, 5, 6, 0, 0, 3, 4], progB: [5, 6, 0, 0, 5, 6, 4, 4],
      lead: { inst: "brass", oct: 0, vol: 0.075, bars: [
        "7 - - - 4 - 7 - 9 - - - 11 - 9 -", "7 - - - 4 - 2 - 4 - - - . . . .", "9 - - - 7 - 9 - 12 - - - 14 - 12 -", "13 - 12 - 10 - - - 8 - - - . . . .",
        "14 - - - 11 - 14 - 16 - - - 14 - 11 -", "14 - - - 11 - 9 - 7 - - - . . . .", "10 - 9 - 10 - 12 - 14 - - - 12 - 10 -", "11 - - - - - - - 6 - 8 - 11 - 13 -"],
        b: ["12 - 11 - 9 - 7 - 9 - - - 12 - - -", "13 - 12 - 10 - 8 - 10 - - - 13 - - -", "14 - - - 11 - - - 9 - - - 7 - - -", "9 - 11 - 12 - 14 - 16 - - - . . . .",
          "15 - 14 - 12 - 9 - 12 - - - 14 - - -", "15 - 13 - 12 - 10 - 13 - - - 15 - - -", "13 - - - 11 - - - 8 - - - 11 - - -", "13 - - - - - - - . . . . . . . ."] },
      pad: { inst: "strings", oct: 0, vol: 0.045, rhythm: "x.....x.....x..." },
      bass: { inst: "dguitar", power: true, oct: -1, vol: 0.05, bars: ["0 0 0 0 0 0 0 0", "0 0 0 0 0 0 3 2"] },
      drums: { kit: "rock", k: ["x.x...x.x.x...x.", "x.x...x.x.x.x.xx"], s: ["....x.......x...", "....x.......x.xx"], h: ["o.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x.", "x.x.x.x.x.x.x.x."], vol: 0.65 }
    },
    /* the eclipse: gothic. Church organ, a choir, a racing harpsichord */
    eclipse: {
      bpm: 126, key: 50, scale: HARM, verb: 0.4, prog: [0, 5, 3, 4, 0, 5, 1, 4], progB: [3, 0, 5, 4, 3, 0, 1, 4],
      lead: { inst: "organ", oct: 0, vol: 0.06, bars: [
        "7 - - - 9 - 11 -", "12 - - - 11 - 9 -", "10 - - - 9 - 7 -", "6 - - - 4 - - -",
        "7 - 9 - 11 - 14 -", "12 - - 11 12 - 14 -", "13 - 12 - 10 - 8 -", "11 - - - - - . ."],
        b: ["10 - 12 - 14 - 12 -", "11 - 9 - 7 - 9 -", "12 - 14 - 16 - 14 -", "13 - - - 11 - - -",
          "10 - 12 - 14 - 15 -", "14 - 11 - 9 - 7 -", "8 - 10 - 12 - 13 -", "11 - - - . . . ."] },
      arp: { inst: "harpsi", oct: 1, vol: 0.035, pat: [0, 1, 2, 3, 2, 1], div: 4 },
      pad: { inst: "choir", oct: 0, vol: 0.045, rhythm: "x.......x......." },
      bass: { inst: "fbass", oct: -2, vol: 0.11, bars: ["0 0 0 0 0 0 0 0"] },
      drums: { kit: "rock", k: ["x.......x.x....."], s: ["....x.......x..."], h: ["o...x...x...x...", "x...x...x...x..."], vol: 0.55 }
    },
    /* Night Siege: holding the walls till dawn. A march: brass, a plucked ostinato, war drums */
    siege: {
      gain: 0.75, bpm: 112, key: 60, scale: MINOR, verb: 0.3, prog: [0, 0, 5, 5, 3, 3, 4, 4], progB: [5, 6, 0, 0, 5, 6, 4, 4],
      lead: { inst: "brass", oct: 0, vol: 0.07, bars: [
        "4 - - - 2 - 0 -", "4 - 7 - 6 - 4 -", "5 - - - 4 - 2 -", "5 - 7 - 9 - 7 -",
        "7 - - - 5 - 3 -", "7 - 10 - 9 - 7 -", "6 - - - 4 - 6 -", "8 - - - . . . ."],
        b: ["12 - - - 11 - 9 -", "10 - - - 8 - 6 -", "9 - 11 - 9 - 7 -", "4 - - - . . . .",
          "12 - 14 - 12 - 11 -", "13 - 15 - 13 - 10 -", "11 - 9 - 8 - 6 -", "4 - - - . . . ."] },
      arp: { inst: "pizz", oct: -1, vol: 0.06, pat: [0, 0, 2, 0, 3, 0, 2, 0], div: 4 },
      pad: { inst: "strings", oct: -1, vol: 0.04, rhythm: "x..............." },
      bass: { inst: "fbass", oct: -2, vol: 0.1, bars: ["0 . . . 0 . . .", "0 . . . 0 . 2 ."] },
      drums: { kit: "tribal", k: ["x...x...x...x..."], s: ["..x...x.x.x...x."], h: ["x.x.x.x.x.x.x.x."], vol: 0.6 }
    },
    /* the run is over: a quiet, wistful piece. Electric piano and strings */
    rest: {
      gain: 1.3, bpm: 72, key: 57, scale: MINOR, verb: 0.4, prog: [5, 3, 0, 4, 5, 3, 1, 4], progB: [3, 4, 2, 5, 3, 4, 0, 0],
      lead: { inst: "epiano", oct: 1, vol: 0.09, bars: [
        "9 - - - 7 - 9 -", "10 - - - 9 - 7 -", "7 - - - 4 - 2 -", "4 - - - - - . .",
        "9 - - - 11 - 12 -", "12 - - - 10 - 9 -", "8 - 10 - 8 - 7 -", "6 - - - - - . ."],
        b: ["10 - - - 12 - 10 -", "11 - - - 9 - 8 -", "9 - - - 11 - 13 -", "12 - - - - - . .",
          "10 - 12 - 14 - 12 -", "11 - 13 - 11 - 8 -", "9 - - - 7 - 4 -", "7 - - - - - . ."] },
      pad: { inst: "strings", oct: 0, vol: 0.04, rhythm: "x..............." },
      bass: { inst: "fbass", oct: -2, vol: 0.08, bars: ["0 - - - 2 - - -"] },
      drums: { kit: "brush", k: ["................"], s: ["................"], h: ["........x......."], vol: 0.2 }
    }
  };

  /* ---------- sequencer ---------- */
  function parseBar(str) {
    var tok = String(str).trim().split(/\s+/), n = tok.length, st = 16 / n, out = [], i, j, v;
    if (!str) return out;
    for (i = 0; i < n; i++) {
      v = tok[i];
      if (v === "." || v === "-") continue;
      j = i + 1;
      while (j < n && tok[j] === "-") j++;
      out.push({ step: i * st, len: (j - i) * st, deg: parseInt(v, 10) });
    }
    return out;
  }
  function degToMidi(key, scale, deg) {
    var o = Math.floor(deg / 7), d = ((deg % 7) + 7) % 7;
    return key + scale[d] + 12 * o;
  }
  function chordDeg(root, idx) { return root + [0, 2, 4, 7][idx % 4] + 7 * Math.floor(idx / 4); }

  /* ---------- arrangement ----------
   * A track's written material is short (a phrase A and a phrase B). FORM lays it out as a song a couple of
   * minutes long: a list of sections, each saying how many bars, which material, and which parts play.
   *   prog    "b" for the second progression          lead   "a", "b" or none
   *   drums   "full" (default), "half", "hat", "none" harm   the lead doubled a third up
   *   loct    lead octave shift   busy  extra hats    fill   a snare run through its last bar
   *   tr      semitones up        echo  the lead echoes   arp / pad  force on (1) or off (0)
   *   turn    its last bar sits on the fifth of the home key, to lead back in */
  var FORM = {
    song: { loop: 1, secs: [
      { n: 4, drums: "hat", arp: 1 },
      { n: 8, lead: "a" },
      { n: 8, lead: "a", harm: 1, fill: 1 },
      { n: 8, prog: "b", lead: "b" },
      { n: 8, prog: "b", lead: "b", harm: 1, busy: 1, fill: 1 },
      { n: 8, lead: "a", loct: -1, drums: "none", echo: 1, arp: 1 },
      { n: 8, lead: "a", tr: 2, harm: 1, busy: 1 },
      { n: 8, prog: "b", lead: "b", tr: 2, fill: 1, turn: 1 }] }
  };
  var HALF = { k: "x...............", s: "........x.......", h: "..x...x...x...x." }, FILL_S = "..........x.xxxx";
  function mergeRow(a, b) { var o = "", i; a = a || ""; for (i = 0; i < 16; i++) o += (b.charAt(i) !== "." && b.charAt(i)) || a.charAt(i) || "."; return o; }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }

  function compile(id) {
    var night = /_night$/.test(id), base = TRACKS[id.replace(/_night$/, "")], T, k, F, si, sec, j, src, prog, lb, d, B, at = 0, N;
    if (!base) return null;
    N = night && base.night ? base.night : {};
    T = { id: id, src: base, night: night, bpm: N.bpm || base.bpm, key: base.key, scale: N.scale || base.scale, swing: N.swing != null ? N.swing : (base.swing || 0), verb: base.verb || 0.25, seq: [], loopFrom: 0, cache: {}, parts: {} };
    ["lead", "arp", "pad", "bass", "drums"].forEach(function (p) { if (base[p]) T.parts[p] = N[p] ? merge(base[p], N[p]) : base[p]; });
    F = FORM.song; d = base.drums || {};
    for (si = 0; si < F.secs.length; si++) {
      sec = F.secs[si];
      if (si === F.loop) T.loopFrom = at;
      for (j = 0; j < sec.n; j++) {
        src = (sec.src || 0) + j;
        prog = sec.prog === "b" && base.progB ? base.progB : base.prog;
        lb = base.lead ? (sec.lead === "b" ? (base.lead.b || base.lead.bars) : (sec.lead === "a" ? base.lead.bars : null)) : null;
        B = { root: prog[src % prog.length], tr: sec.tr || 0, lead: lb ? lb[src % lb.length] : null, harm: !!sec.harm, loct: sec.loct || 0, echo: !!sec.echo,
          arp: sec.arp != null ? !!sec.arp : !!base.arp, pad: sec.pad != null ? !!sec.pad : !!base.pad,
          bass: !!base.bass, bassBar: base.bass ? base.bass.bars[src % base.bass.bars.length] : null,
          k: "", s: "", h: "", busy: !!sec.busy };
        if (sec.drums === "half") { B.k = HALF.k; B.s = HALF.s; B.h = HALF.h; }
        else if (sec.drums === "hat") B.h = barOf(d.h, src) || "";
        else if (sec.drums === "none") B.k = "";
        else { B.k = barOf(d.k, src) || ""; B.s = barOf(d.s, src) || ""; B.h = barOf(d.h, src) || ""; }
        if (j === sec.n - 1) {
          if (sec.fill && B.k) { B.s = mergeRow(B.s, FILL_S); B.k = mergeRow(B.k, "........x......."); }
          if (sec.turn) { B.root = 4; B.tr = 0; B.lead = null; }
        }
        if (B.h && B.h.length < 16) B.h = ""; if (B.k && B.k.length < 16) B.k = ""; if (B.s && B.s.length < 16) B.s = "";
        T.seq.push(B); at++;
      }
    }
    T.bars = T.seq.length;
    return T;
  }
  function barOf(list, bar) { if (!list || !list.length) return null; return list[bar % list.length]; }
  function parsed(T, str) { return T.cache[str] || (T.cache[str] = parseBar(str)); }

  /* the console's big hall: one reverb the music sends into */
  var verbIn = null;
  function reverb() {
    if (verbIn || !ac) return verbIn;
    try {
      var c = ac.createConvolver(), len = Math.floor(ac.sampleRate * 2.3), buf = ac.createBuffer(2, len, ac.sampleRate), ch, i, d, lpv;
      for (ch = 0; ch < 2; ch++) { d = buf.getChannelData(ch); lpv = 0; for (i = 0; i < len; i++) { lpv += ((Math.random() * 2 - 1) - lpv) * (0.55 - 0.4 * i / len); d[i] = lpv * Math.pow(1 - i / len, 2.6) * (i < 40 ? i / 40 : 1); } }
      c.buffer = buf; verbIn = ac.createGain(); verbIn.gain.value = 1; verbIn.connect(c); c.connect(homeFilter);
    } catch (e) { verbIn = null; }
    return verbIn;
  }

  function Player(id) {
    this.T = compile(id);
    this.id = id;
    this.gain = ac.createGain();
    this.gain.gain.value = 0.0001;
    this.gain.connect(musicBus);
    var r = reverb();
    if (r) { this.send = ac.createGain(); this.send.gain.value = this.T.verb; this.gain.connect(this.send); this.send.connect(r); }
    this.bar = 0; this.step = 0;
    this.next = ac.currentTime + 0.08;
    this.dead = false;
  }
  Player.prototype.fade = function (to, secs) {
    var g = this.gain.gain, t = ac.currentTime;
    try { g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.exponentialRampToValueAtTime(Math.max(0.0001, to), t + secs); } catch (e) {}
  };
  Player.prototype.schedule = function (t, bar, step) {
    var T = this.T, P = T.parts, B = T.seq[bar], out = this.gain, spb = 60 / T.bpm, st = spb / 4, root, key, i, n, ev, m, p, dv, idx, kit, c, len, nx;
    if (!B) return;
    root = B.root; key = T.key + B.tr;
    /* lead */
    p = P.lead;
    if (p && B.lead) {
      ev = parsed(T, B.lead);
      for (i = 0; i < ev.length; i++) if (ev[i].step === step) {
        n = ev[i]; m = degToMidi(key + 12 * ((p.oct || 0) + B.loct), T.scale, n.deg);
        play(p.inst, out, hz(m), t, n.len * st * 0.95, p.vol);
        if (p.echo || B.echo) play(p.inst, out, hz(m), t + st * 3, n.len * st * 0.6, p.vol * 0.3);
        /* the second voice: a third above in the scale, quieter */
        if (B.harm) play(p.inst, out, hz(degToMidi(key + 12 * ((p.oct || 0) + B.loct), T.scale, n.deg + 2)), t, n.len * st * 0.9, p.vol * 0.45);
      }
    }
    /* arpeggio over the bar's chord */
    p = P.arp;
    if (p && B.arp) {
      dv = p.div === 4 ? 1 : (p.div === 2 ? 2 : 4);
      if (step % dv === 0) {
        idx = p.pat[((bar * 16 + step) / dv) % p.pat.length | 0];
        m = degToMidi(key + 12 * (p.oct || 0), T.scale, chordDeg(root, idx));
        play(p.inst, out, hz(m), t, st * dv * 0.85, p.vol);
      }
    }
    /* pad: the chord, on the steps its rhythm marks, held to the next */
    p = P.pad;
    if (p && B.pad && p.rhythm.charAt(step) === "x") {
      nx = p.rhythm.indexOf("x", step + 1); len = (nx < 0 ? 16 : nx) - step;
      for (i = 0; i < 3; i++) play(p.inst, out, hz(degToMidi(key + 12 * (p.oct || 0), T.scale, chordDeg(root, i))), t, len * st * 0.92, p.vol);
    }
    /* bass */
    p = P.bass;
    if (p && B.bass && B.bassBar) {
      ev = parsed(T, B.bassBar);
      for (i = 0; i < ev.length; i++) if (ev[i].step === step) {
        m = degToMidi(key + 12 * (p.oct || 0), T.scale, chordDeg(root, ev[i].deg));
        play(p.inst, out, hz(m), t, ev[i].len * st * 0.9, p.vol, { power: p.power });
      }
    }
    /* drums */
    p = P.drums;
    if (p) {
      kit = KITS[p.kit] || KITS.chip;
      if (B.k.charAt(step) === "x") kit.k(out, t, 0.3 * p.vol);
      if (B.s.charAt(step) === "x") kit.s(out, t, 0.13 * p.vol);
      c = B.h.charAt(step);
      if (c === "x") kit.h(out, t, 0.045 * p.vol);
      else if (c === "o") kit.h(out, t, 0.05 * p.vol, true);
      else if (B.h && B.busy && step % 2 === 1) kit.h(out, t, 0.02 * p.vol);
    }
    /* 17z33: the war drums */
    if (warLvl > 0.04) {
      if (MARCH_S.charAt(step) === "x") snare(out, t, 0.07 * warLvl * (step % 4 === 0 ? 1.3 : 0.8));
      if (MARCH_K.charAt(step) === "x") { kick(out, t, 0.34 * warLvl); tone(out, "triangle", hz(T.key - 24), t, st * 2, 0.06 * warLvl, { decay: 0.3 }); }
    }
  };
  Player.prototype.pump = function (now, ahead) {
    var T = this.T, st = 60 / T.bpm / 4, sw;
    if (this.next < now - 0.2) this.next = now + 0.05;                         /* the tab slept: pick the beat back up */
    while (this.next < now + ahead) {
      /* a swung tune plays its off-beat eighths late */
      sw = (this.step % 4 === 2) ? T.swing * st * 2 : 0;
      /* a step whose moment has already passed is dropped, never bunched up with the next ones */
      if (this.next >= now - 0.005) { try { this.schedule(Math.max(this.next + sw, now + 0.004), this.bar, this.step); } catch (e) {} }
      this.next += st;
      this.step += 1;
      if (this.step >= 16) { this.step = 0; this.bar += 1; if (this.bar >= T.bars) this.bar = T.loopFrom; }
    }
  };

  var players = [], scene = null, wantScene = null, timer = null;
  function pump() {
    if (!ac || ac.state !== "running") return;
    var now = ac.currentTime, i, p;
    if (wantScene !== scene) startScene(wantScene);
    warLvl += (warWant - warLvl) * 0.04;                                      /* the drums fade in and out over a second or two */
    for (i = players.length - 1; i >= 0; i--) {
      p = players[i];
      if (p.dead) { if (now > p.deadAt) { try { p.gain.disconnect(); } catch (e) {} players.splice(i, 1); } continue; }
      if (musicOn && !muted) p.pump(now, 0.34);
      else p.next = now + 0.05;
    }
  }
  function startScene(id) {
    var i, p, now = ac.currentTime;
    for (i = 0; i < players.length; i++) {
      p = players[i];
      if (!p.dead) { p.dead = true; p.deadAt = now + 1.6; p.fade(0.0001, 1.1); }
    }
    scene = id;
    if (!id || !TRACKS[id.replace(/_night$/, "")]) return;
    p = new Player(id);
    p.fade(p.T.src.gain || 1, 0.9);
    players.push(p);
  }
  function setScene(id) {
    wantScene = id || null;
    if (!timer && typeof setInterval === "function") timer = setInterval(pump, 45);
  }

  function setWar(level, home) {
    warWant = Math.max(0, Math.min(1, level || 0));
    var h = !!home && warWant < 0.05;
    if (h !== homeOn && homeFilter && ac) { homeOn = h; try { homeFilter.frequency.setTargetAtTime(h ? 2400 : 20000, ac.currentTime, 0.8); } catch (e) {} }
  }
  function setMuted(m) {
    muted = !!m;
    if (master) { try { master.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, 0.03); } catch (e) {} }
  }
  function setMusic(on) {
    musicOn = !!on;
    try { if (global.localStorage) global.localStorage.setItem(MUSIC_KEY, musicOn ? "1" : "0"); } catch (e) {}
    if (musicBus) { try { musicBus.gain.setTargetAtTime(musicOn ? MUSIC_VOL : 0, ac.currentTime, 0.08); } catch (e2) {} }
  }

  /* browsers only let sound start after a click or a key */
  if (global.addEventListener) {
    ["pointerdown", "keydown", "touchstart"].forEach(function (n) {
      global.addEventListener(n, function () { ctx(); unlock(); }, { passive: true, capture: true });
    });
  }

  D.audio = {
    ctx: ctx,
    unlock: unlock,
    sfx: sfx,
    setScene: setScene,
    setAmbience: setAmbience,
    setWar: setWar,
    setMuted: setMuted,
    setMusic: setMusic,
    musicOn: function () { return musicOn; },
    scene: function () { return scene; },
    wanted: function () { return wantScene; },
    TRACKS: TRACKS,
    _parseBar: parseBar,
    _compile: compile,
    /* for a check: schedule bars [from, to) of a track far in the future and report what threw */
    _dry: function (id, from, to) { var P, b, st, errs = []; if (!ctx()) return ["no audio"]; P = new Player(id); P.gain.gain.value = 0; for (b = from; b < Math.min(to, P.T.bars); b++) for (st = 0; st < 16; st++) { try { P.schedule(ac.currentTime + 5 + b * 0.01, b, st); } catch (e) { errs.push(id + " bar " + b + " step " + st + ": " + e.message); } } try { P.gain.disconnect(); } catch (e2) {} return errs; },
    _degToMidi: degToMidi,
    /* Dec 3: render a list of sounds offline: [[sfxName, arg, atSeconds], ...]; resolves to an AudioBuffer */
    _renderSfx: function (list, secs) {
      var OAC = global.OfflineAudioContext || global.webkitOfflineAudioContext, keep = { ac: ac, sfxBus: sfxBus, noiseBuf: noiseBuf, waves: waves, muted: muted }, sr = 44100, off, n, i, d;
      off = new OAC(1, Math.ceil(sr * secs), sr);
      ac = off; muted = false; waves = {}; waves.p25 = pulseWave(0.25); waves.p12 = pulseWave(0.125);
      var cp = ac.createDynamicsCompressor(); cp.threshold.value = -9; cp.knee.value = 10; cp.ratio.value = 3; cp.connect(ac.destination);
      sfxBus = ac.createGain(); sfxBus.gain.value = SFX_VOL * 1.6; sfxBus.connect(cp);
      n = sr; noiseBuf = ac.createBuffer(1, n, sr); d = noiseBuf.getChannelData(0); for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      try { list.forEach(function (s) { if (SFX[s[0]]) SFX[s[0]](s[2], s[1]); }); }
      finally { ac = keep.ac; sfxBus = keep.sfxBus; noiseBuf = keep.noiseBuf; waves = keep.waves; muted = keep.muted; }
      return off.startRendering();
    },
    /* for a check and for previews: render `secs` of a track (from bar `from`) offline; resolves to an AudioBuffer */
    _render: function (id, secs, from) {
      var OAC = global.OfflineAudioContext || global.webkitOfflineAudioContext, keep, sr = 44100, P, off;
      if (!OAC) return Promise.reject(new Error("no offline audio"));
      keep = { ac: ac, master: master, musicBus: musicBus, comp: comp, homeFilter: homeFilter, verbIn: verbIn, noiseBuf: noiseBuf, waves: waves, warLvl: warLvl };
      off = new OAC(2, Math.ceil(sr * secs), sr);
      ac = off; waves = {}; verbIn = null; warLvl = 0;
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.18;
      master = ac.createGain(); musicBus = ac.createGain(); musicBus.gain.value = MUSIC_VOL;
      homeFilter = ac.createBiquadFilter(); homeFilter.type = "lowpass"; homeFilter.frequency.value = 20000;
      musicBus.connect(homeFilter); homeFilter.connect(comp); comp.connect(master); master.connect(ac.destination);
      var n = sr, i, d; noiseBuf = ac.createBuffer(1, n, sr); d = noiseBuf.getChannelData(0); for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      waves.p25 = pulseWave(0.25); waves.p12 = pulseWave(0.125);
      try { P = new Player(id); P.gain.gain.value = P.T.src.gain || 1; P.next = 0.05; P.bar = from || 0; P.pump(0, secs - 0.3); }
      finally { ac = keep.ac; master = keep.master; musicBus = keep.musicBus; comp = keep.comp; homeFilter = keep.homeFilter; verbIn = keep.verbIn; noiseBuf = keep.noiseBuf; waves = keep.waves; warLvl = keep.warLvl; }
      return off.startRendering();
    }
  };
  if (typeof module === "object" && module.exports) module.exports = D.audio;
})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));

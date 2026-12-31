/* Voice (real Arabic sound files) and silly noises (made on the fly, no files). */
(function (YZ) {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const TEXT = YZ.data.clips();
  const cache = new Map();
  let ctx, master, token = 0, stopNow = null, talker = null;

  // Browsers only allow sound after a tap. This runs on every one, so sound also comes back after a call or another app
  function unlock() {
    if (!ctx && AC) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    }
    if (ctx && ctx.state !== 'running') Promise.resolve(ctx.resume()).catch(() => {});
  }
  // iPads and iPhones only count the end of a tap, not the start
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, unlock, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (ctx) unlock(); });

  // Raise the number when sounds change, so nobody keeps hearing saved copies of the old ones
  const url = id => 'audio/' + id + '.mp3?v=2';

  function load(id) {
    if (cache.has(id)) { const p = cache.get(id); cache.delete(id); cache.set(id, p); return p; }
    const p = fetch(url(id)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)));
    p.catch(() => cache.delete(id));
    cache.set(id, p);
    if (cache.size > 90) cache.delete(cache.keys().next().value);
    return p;
  }
  function preload(ids) { if (ctx && location.protocol !== 'file:') ids.forEach(i => load(i).catch(() => {})); }

  function viaBuffer(id, rate) {
    return load(id).then(buf => ({
      play: () => new Promise(done => {
        const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
        s.connect(master); s.onended = done; s.start();
        setTimeout(done, buf.duration / rate * 1000 + 500); // if the device pauses sound, the game still goes on
        stopNow = () => { try { s.stop(); } catch (e) { /* already ended */ } done(); };
      }),
    }));
  }
  // Used when the page is opened straight from a folder, where fetch is not allowed
  function viaTag(id, rate) {
    return new Promise((ok, no) => {
      const a = new Audio(url(id));
      a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = false;
      a.playbackRate = rate;
      a.onerror = no;
      a.oncanplay = () => { a.oncanplay = null; ok({ play: () => new Promise(done => {
        a.onended = done; setTimeout(done, (a.duration || 3) / rate * 1000 + 700); stopNow = () => { a.pause(); done(); }; a.play().catch(done);
      }) }); };
    });
  }
  // Last resort: the device's own Arabic voice
  function viaDevice(id, rate) {
    return { play: () => new Promise(done => {
      const v = window.speechSynthesis && speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang));
      if (!v || !TEXT[id]) return setTimeout(done, 700);
      const u = new SpeechSynthesisUtterance(TEXT[id]);
      u.voice = v; u.lang = v.lang; u.rate = 0.85; u.pitch = Math.min(2, rate);
      u.onend = u.onerror = done; stopNow = () => { speechSynthesis.cancel(); done(); };
      speechSynthesis.speak(u);
    }) };
  }

  function stop() {
    token++;
    if (stopNow) { const f = stopNow; stopNow = null; f(); }
    if (talker) { talker.talk(false); talker = null; }
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* say('w/cat', 300, 'p/y_bravo', {who: camel, rate: 1.2}): clips in order, numbers are pauses (ms).
     Resolves true when finished, false when something else interrupted it. */
  async function say(...list) {
    const opt = typeof list[list.length - 1] === 'object' ? list.pop() : {};
    stop();
    const me = token;
    for (const item of list) {
      if (typeof item === 'number') { await wait(item); if (me !== token) return false; continue; }
      const rate = opt.rate || 1;
      let clip;
      const slow = wait(5000).then(() => { throw new Error('slow network'); });
      slow.catch(() => {});
      try { clip = await Promise.race([ctx && location.protocol !== 'file:' ? viaBuffer(item, rate) : viaTag(item, rate), slow]); }
      catch (e) { clip = viaDevice(item, rate); }
      if (me !== token) return false;
      if (opt.who) { talker = opt.who; talker.talk(true); }
      await clip.play();
      if (me !== token) return false;
      if (talker) { talker.talk(false); talker = null; }
    }
    stopNow = null;
    return true;
  }

  /* ---------- noises ----------
     Drawn sample by sample, like tiny instruments: plucked strings, wooden bars, a hand drum, and one rude camel. */
  const on = () => ctx && ctx.state === 'running' && YZ.state.sfx;
  const made = {};
  let room;
  // Everything goes through a small echo, so it sounds like a place and not like a computer
  function out() {
    if (room) return room;
    room = ctx.createGain(); room.connect(master);
    const n = Math.floor(ctx.sampleRate * 0.9), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
    const v = ctx.createConvolver(), g = ctx.createGain(); v.buffer = ir; g.gain.value = 0.16; room.connect(v); v.connect(g); g.connect(master);
    return room;
  }
  function render(key, sec, fill) {
    if (!made[key]) { const n = Math.floor(ctx.sampleRate * sec); made[key] = ctx.createBuffer(1, n, ctx.sampleRate); const d = made[key].getChannelData(0); fill(d, ctx.sampleRate, n); let m = 0.01; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= 0.95 / m; }
    return made[key];
  }
  function hit(buf, t = 0, vol = 1, rate = 1) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(out()); s.start(ctx.currentTime + t); }

  // A plucked string, like an oud: a burst of noise circling round and slowly softening
  const pluck = (f, t, vol = 0.5) => hit(render('pluck' + f, 1.6, (d, sr, n) => {
    const N = Math.round(sr / f), line = new Float32Array(N); let low = 0;
    for (let i = 0; i < N; i++) { low += 0.45 * (Math.random() * 2 - 1 - low); line[i] = low; }
    for (let i = 0, k = 0; i < n; i++) { const j = (k + 1) % N; d[i] = line[k]; line[k] = 0.4975 * (line[k] + line[j]); k = j; }
    let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= (1 / m) * Math.min(1, (n - i) / 3000);
  }), t, vol);
  // A wooden bar, like a xylophone
  const bar = (f, t, vol = 0.4) => hit(render('bar' + f, 0.9, (d, sr, n) => { for (let i = 0; i < n; i++) { const x = i / sr, w = 6.283 * f * x; d[i] = Math.min(1, i / 60) * (Math.sin(w) * Math.exp(-6 * x) + 0.32 * Math.sin(3.93 * w) * Math.exp(-22 * x) + 0.12 * Math.sin(9.2 * w) * Math.exp(-50 * x)) * 0.7; } }), t, vol);
  // Darbuka: a deep "dum" and a sharp "tek"
  const dum = (t, vol = 0.8) => hit(render('dum', 0.5, (d, sr, n) => { let p = 0; for (let i = 0; i < n; i++) { const x = i / sr; p += 6.283 * (78 + 95 * Math.exp(-38 * x)) / sr; d[i] = Math.sin(p) * Math.exp(-9 * x) + (Math.random() * 2 - 1) * 0.25 * Math.exp(-160 * x); } }), t, vol);
  const tek = (t, vol = 0.4) => hit(render('tek', 0.2, (d, sr, n) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = i / sr, r = Math.random() * 2 - 1; a += 0.55 * (r - a); b += 0.12 * (a - b); d[i] = ((a - b) * 1.3 + 0.5 * Math.sin(6.283 * 395 * x)) * Math.exp(-34 * x); } }), t, vol);
  // Air rushing past: f0 to f1 is how bright it gets
  const air = (key, sec, f0, f1, shape) => render(key, sec, (d, sr, n) => { let l = 0, b = 0; for (let i = 0; i < n; i++) { const u = i / n, f = 2 * Math.sin(3.1416 * Math.min(0.2, (f0 * Math.pow(f1 / f0, u)) / sr)); const h = Math.random() * 2 - 1 - l - 0.7 * b; b += f * h; l += f * b; d[i] = b * shape(u) * 0.8; } });
  /* A rude noise: lazy, uneven lip flaps pushed through a throat. pitch(u) in Hz, mouth = two hollow tones */
  function rude(key, sec, pitch, mouth, rough) {
    return render(key, sec, (d, sr, n) => {
      let next = 0, amp = 0, e = 0; const st = mouth.map(() => [0, 0]);
      for (let i = 0; i < n; i++) {
        const u = i / n;
        if (i >= next) { next = i + sr / pitch(u) * (1 + (Math.random() - 0.5) * rough); amp = 0.65 + 0.5 * Math.random(); e = 1; }
        e *= 0.985; const src = amp * e * (0.75 + 0.5 * Math.random()) - 0.12; let y = 0;
        mouth.forEach(([f0, f1, q, g], m) => { const f = f0 + (f1 - f0) * u, k = 2 * Math.sin(3.1416 * f / sr), s = st[m]; const hi = src - s[0] - s[1] / q; s[1] += k * hi; s[0] += k * s[1]; y += g * s[1]; });
        d[i] = Math.tanh(y * 1.6) * Math.min(1, i / (sr * 0.02)) * Math.min(1, (n - i) / (sr * 0.09));
      }
    });
  }
  const bump = u => Math.sin(3.1416 * Math.pow(u, 0.6));
  const FX = {
    tap: () => bar(784, 0, 0.22),
    pop: () => { hit(render('pop', 0.12, (d, sr, n) => { let p = 0; for (let i = 0; i < n; i++) { const x = i / sr; p += 6.283 * (260 + 900 * Math.exp(-70 * x)) / sr; d[i] = Math.sin(p) * Math.exp(-42 * x) + (Math.random() * 2 - 1) * 0.7 * Math.exp(-130 * x); } }), 0, 0.7, 0.9 + Math.random() * 0.35); },
    good: () => [523, 659, 784, 1047].forEach((f, i) => bar(f, i * 0.085, 0.42)),
    boing: () => hit(render('boing', 0.6, (d, sr, n) => { let p = 0; for (let i = 0; i < n; i++) { const x = i / sr; p += 6.283 * (190 + 120 * Math.sin(6.283 * 9 * x) * Math.exp(-5 * x) + 170 * x) / sr; d[i] = (Math.sin(p) + 0.35 * Math.sin(2 * p)) * Math.exp(-6 * x) * Math.min(1, i / 90) * 0.6; } }), 0, 0.6),
    coin: () => { bar(1319, 0, 0.26); bar(1760, 0.07, 0.24); },
    whoosh: () => hit(air('whoosh', 0.38, 350, 2600, bump), 0, 0.55),
    chomp: () => [0, 0.19, 0.38, 0.57].forEach((t, i) => { hit(air('crunch', 0.1, 2300, 500, u => Math.pow(1 - u, 1.5) * (Math.random() > 0.35 ? 1.5 : 0.1)), t, 0.85, 0.85 + i * 0.09); dum(t, 0.16); }),
    // a real burp, a little different every time; the made-up one stands in if the file cannot load
    burp: () => load('r/burp').then(b => hit(b, 0, 1, 0.72 + Math.random() * 0.4), () => FX.belch()),
    belch: () => hit(rude('burp', 0.95, u => 92 - 34 * u + 16 * Math.sin(u * 9), [[420, 640, 5, 1], [900, 1250, 6, 0.55], [2300, 2300, 7, 0.14]], 0.5), 0, 0.85, 0.92 + Math.random() * 0.2),
    fart: () => hit(rude('fart', 1.0, u => 165 - 95 * u + 26 * Math.sin(u * 21), [[520, 300, 2.2, 1], [1300, 700, 3, 0.5]], 0.32), 0, 0.6, 0.95 + Math.random() * 0.35),
    spit: () => { hit(air('spit', 0.2, 3200, 900, u => Math.pow(1 - u, 1.2)), 0, 0.8); hit(rude('blergh', 0.42, u => 130 - 40 * u, [[700, 420, 3, 1], [1500, 900, 4, 0.6]], 0.6), 0.05, 0.5); },
    sneeze: () => { hit(air('sniff', 0.42, 500, 2600, u => u * u), 0, 0.35); hit(air('choo', 0.5, 3600, 500, u => Math.pow(1 - u, 1.8)), 0.5, 1); },
    snore: () => { hit(rude('snore', 1.1, u => 30 + 16 * u, [[260, 420, 4, 1], [700, 820, 5, 0.4]], 0.35), 0, 0.7); hit(air('sigh', 0.8, 1600, 500, bump), 1.2, 0.22); },
    scribble: () => hit(air('scribble', 0.06, 2600, 1800, bump), 0, 0.16, 0.85 + Math.random() * 0.4),
    // A little oud tune in the Hijaz scale, with darbuka
    win: () => {
      [[294, 0], [311, .14], [370, .28], [392, .42], [440, .56], [392, .77], [370, .91], [440, 1.05], [587, 1.26]].forEach(([f, t]) => { pluck(f, t, 0.5); if (t > 1) pluck(f / 2, t + 0.012, 0.4); });
      dum(0, .7); tek(.28); tek(.42, .3); dum(.56, .7); tek(.77); dum(1.05, .6); dum(1.26, .8); tek(1.4, .35); tek(1.47, .3);
    },
  };
  function sfx(name) { if (on()) try { FX[name](); } catch (e) { /* a missing noise never stops the game */ } }

  YZ.voice = { say, stop, preload, unlock, url };
  YZ.sfx = sfx;
})(window.YZ);

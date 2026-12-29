/* Voice (real Arabic sound files) and silly noises (made on the fly, no files). */
(function (YZ) {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const TEXT = YZ.data.clips();
  const cache = new Map();
  let ctx, master, token = 0, stopNow = null, talker = null;

  // Browsers only allow sound after a tap, so this runs on the first one
  function unlock() {
    if (!ctx && AC) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    }
    if (ctx && ctx.state !== 'running') ctx.resume();
  }
  addEventListener('pointerdown', unlock, true);
  addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (ctx) ctx.resume(); });

  const url = id => 'audio/' + id + '.mp3';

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
      // Zaatar's own lines are pitched up a little so he sounds like a cartoon
      const rate = opt.rate || (item.startsWith('p/') || item.startsWith('m/') ? 1.18 : 1);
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

  /* ---------- noises ---------- */
  const on = () => ctx && ctx.state === 'running' && YZ.state.sfx;
  function tone(type, f0, f1, t, len, vol, bend) {
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, s);
    if (f1) o.frequency[bend === 'lin' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](Math.max(1, f1), s + len);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(g); g.connect(master); o.start(s); o.stop(s + len + 0.03);
    return { o, g, s };
  }
  let noiseBuf;
  function noise(t, len, vol, type, f0, f1, q) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), s = ctx.currentTime + t;
    n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, s); f.frequency.exponentialRampToValueAtTime(f1, s + len);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    n.connect(f); f.connect(g); g.connect(master); n.start(s, Math.random()); n.stop(s + len + 0.03);
  }
  // A wobbling low buzz: the secret ingredient of burps and raspberries
  function rasp(t, len, f0, f1, flutter, vol, cut) {
    const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), am = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter(), s = ctx.currentTime + t;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, s); o.frequency.linearRampToValueAtTime(f1, s + len);
    l.type = 'square'; l.frequency.setValueAtTime(flutter, s); l.frequency.linearRampToValueAtTime(flutter * 0.55, s + len);
    lg.gain.value = 0.45; am.gain.value = 0.55; l.connect(lg); lg.connect(am.gain);
    f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = 5;
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.03); g.gain.setValueAtTime(vol, s + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(am); am.connect(f); f.connect(g); g.connect(master);
    o.start(s); l.start(s); o.stop(s + len + 0.03); l.stop(s + len + 0.03);
  }
  const FX = {
    tap: () => tone('sine', 520, 760, 0, 0.09, 0.22),
    pop: () => { noise(0, 0.07, 0.5, 'highpass', 900, 3000); tone('sine', 700, 180, 0, 0.1, 0.35); },
    good: () => [659, 784, 1047].forEach((f, i) => tone('triangle', f, 0, i * 0.08, 0.28, 0.24)),
    boing: () => { tone('sine', 160, 520, 0, 0.14, 0.35); tone('sine', 520, 210, 0.13, 0.26, 0.28); },
    coin: () => { tone('square', 988, 0, 0, 0.08, 0.07); tone('square', 1319, 0, 0.07, 0.25, 0.07); },
    whoosh: () => noise(0, 0.3, 0.22, 'bandpass', 300, 2200, 1.4),
    chomp: () => [0, 0.19, 0.38, 0.57].forEach(t => { noise(t, 0.08, 0.4, 'bandpass', 1300, 380, 1.2); tone('sine', 190, 90, t, 0.08, 0.3); }),
    burp: () => rasp(0, 0.75, 118, 62, 31, 0.42, 620),
    fart: () => rasp(0, 0.95, 205, 88, 44, 0.24, 1300),
    spit: () => { noise(0, 0.24, 0.42, 'bandpass', 2600, 700, 0.8); rasp(0.02, 0.3, 150, 110, 38, 0.2, 900); },
    sneeze: () => { noise(0, 0.45, 0.12, 'bandpass', 500, 1700, 2); noise(0.5, 0.42, 0.6, 'bandpass', 2800, 500, 0.7); tone('sawtooth', 420, 130, 0.5, 0.22, 0.14); },
    snore: () => { rasp(0, 0.9, 72, 96, 24, 0.26, 420); tone('sine', 900, 480, 1.15, 0.7, 0.09); },
    scribble: () => noise(0, 0.05, 0.05, 'bandpass', 2400, 1800, 2),
    oud: () => tone('triangle', 294, 0, 0, 0.3, 0.2),
    // A little fanfare in the Hijaz scale, for the desert feeling
    win: () => {
      [[294, 0], [311, .12], [370, .24], [392, .36], [440, .48], [392, .66], [370, .78], [440, .9], [587, 1.08]]
        .forEach(([f, t]) => { tone('triangle', f * 2, 0, t, t > 1 ? 0.8 : 0.2, 0.2); tone('sine', f, 0, t, t > 1 ? 0.8 : 0.2, 0.16); });
      [0, .24, .36, .6, .84, 1.08].forEach((t, i) => i % 3 ? noise(t, 0.05, 0.16, 'highpass', 3000, 5000) : tone('sine', 150, 60, t, 0.16, 0.45));
    },
  };
  function sfx(name) { if (on()) try { FX[name](); } catch (e) { /* a missing noise never stops the game */ } }

  YZ.voice = { say, stop, preload, unlock };
  YZ.sfx = sfx;
})(window.YZ);

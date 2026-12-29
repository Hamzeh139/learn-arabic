/* The letter caravan and the five-step letter lesson. */
(function (YZ) {
  'use strict';
  const { h, rnd, pick, shuffle, wait, word, letter, hue, icon, picture, en, bar, bubble, voice, sfx, go, burst, centre } = YZ;
  const { LETTERS, WORDS } = YZ.data;

  const PRAISE = () => 'p/' + pick(YZ.CHEERS);
  const sayWord = id => 'w/' + id;

  /* A big drawn letter with googly eyes */
  function creature(ch, colour, size = 300) {
    const dpr = Math.min(2, devicePixelRatio || 1), c = h('canvas', { width: size * dpr, height: size * dpr, 'aria-hidden': 'true' });
    YZ.strokes.draw(c.getContext('2d'), ch, size * dpr, colour);
    const [x, y] = YZ.strokes.guide(ch).eyes;
    const eyes = h('span.eyes', { style: { left: x + '%', top: y + '%' } }, h('i'), h('i'));
    return h('span.creature', null, c, eyes);
  }

  /* ---------- the path of 28 letters ---------- */
  YZ.routes.letters = root => {
    YZ.scene('dusk');
    bar(root, { ar: 'الْحُرُوف', enT: 'The letter caravan' });
    const next = LETTERS.find(l => !YZ.state.letters[l[0]]) || LETTERS[0];
    const done = Object.keys(YZ.state.letters).length;
    const grid = h('div.path', { role: 'list' }, LETTERS.map(([id, ch, name, tr], i) => {
      const got = YZ.state.letters[id];
      const b = h('button.stop' + (got ? '.done' : '') + (id === next[0] ? '.next' : ''), {
        role: 'listitem', 'aria-label': `${tr}, letter ${i + 1}${got ? ', finished' : ''}`, style: { '--c': hue(i), '--d': (i % 4) * 0.35 + 's' },
        onclick: () => { sfx('tap'); go('letter/' + id); },
      }, h('span.naskh', null, ch), h('small', null, name), got && h('span.badge', null, WORDS[letter(id).words[0]][3]));
      return b;
    }));
    const z = YZ.camel({ head: true }), b = bubble();
    b.set(done === 28 ? 'مَا شَاءَ اللّٰه!' : 'يَلَّا!', '', done === 28 ? 'You know all 28 letters!' : done ? `${done} of 28 letters` : 'Pick a letter!');
    z.el.addEventListener('click', () => { z.mood('chew', 900); sfx('burp'); });
    root.append(h('div.withguide', null, h('div.guide', null, z, b), grid));
    setTimeout(() => { const n = grid.querySelector('.next'); if (n && root.live.on && done > 3) grid.scrollTo({ top: n.offsetTop - grid.offsetTop - grid.clientHeight / 2 + n.offsetHeight / 2, behavior: YZ.calm() ? 'auto' : 'smooth' }); }, 350);
  };

  /* ---------- one lesson ---------- */
  YZ.routes.letter = (root, id) => {
    const L = letter(id);
    if (!L) return go('letters');
    YZ.scene('dusk');
    const colour = hue(L.i);
    root.style.setProperty('--c', colour);
    const steps = [meet, shapes, trace, balloonStep, feedStep];
    const dots = h('ol.steps', { 'aria-hidden': 'true' }, steps.map(() => h('li')));
    bar(root, { ar: 'حَرْفُ ال' + (/[تثدذرزسشصضطظلن]/.test(L.name[0]) ? L.name[0] + '\u0651' + L.name.slice(1) : L.name), enT: 'Letter ' + L.tr, back: 'letters', right: dots });
    const stage = h('section.stage');
    root.append(stage);
    let at = -1, stop = null;
    root.cleanup = () => { if (stop) stop(); };
    function next() {
      if (!root.live.on) return;
      if (stop) { stop(); stop = null; }
      at++;
      [...dots.children].forEach((d, i) => { d.className = i < at ? 'was' : i === at ? 'now' : ''; });
      if (at >= steps.length) return finish();
      stage.replaceChildren(); stage.className = 'stage enter'; void stage.offsetWidth;
      stop = steps[at](stage, L, next, root.live) || null;
    }
    function finish() {
      const first = !YZ.state.letters[id];
      YZ.state.letters[id] = (YZ.state.letters[id] || 0) + 1; YZ.save();
      const n = LETTERS[(L.i + 1) % 28];
      YZ.party({
        dates: first ? 5 : 2, sticker: WORDS[L.words[0]][3], back: 'letters',
        next: () => go('letter/' + n[0]), nextLabel: ['الْحَرْفُ التَّالِي', 'Next letter'],
        again: () => { at = -1; next(); },
      });
    }
    next();
  };

  const nextBtn = (fn, ar = 'يَلَّا!', e = 'Next') => h('button.big.go.nextbtn', { onclick: () => { sfx('tap'); fn(); } }, h('strong', null, ar), en(e));

  /* Step 1: poke the letter, hear its words */
  function meet(stage, L, next, live) {
    let pokes = 0;
    const c = creature(L.ch, hue(L.i));
    const big = h('button.poke', { 'aria-label': 'Letter ' + L.tr, onclick: () => {
      pokes++; sfx('boing');
      c.animate([{ transform: 'none' }, { transform: `scale(1.25,.7) rotate(${rnd(20) - 10}deg)` }, { transform: 'scale(.85,1.2)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
      if (pokes % 6 === 5) { burst(...centre(big), ['⭐', '💫'], 10); }
      voice.say('l/' + L.id);
    } }, c);
    const cards = L.words.map(w => { const W = word(w); return h('button.card.wordcard', { onclick: e => { sfx('pop'); wiggle(e.currentTarget); voice.say(sayWord(w)); } }, picture(W), h('span.naskh', { html: firstLetter(W.ar) }), h('span.sub', { dir: 'ltr' }, h('i', null, W.tr), en(W.en))); });
    stage.append(h('div.meet', null, h('div.meetletter', null, big, h('p.hint', { dir: 'ltr' }, h('b', null, L.tr), en(L.hint))), h('div.cards3', null, cards)), nextBtn(next));
    voice.preload(['l/' + L.id, ...L.words.map(sayWord)]);
    (async () => {
      if (!await voice.say(250, 'li/' + L.id, 250)) return;
      for (let i = 0; i < 3; i++) { if (!live.on) return; wiggle(cards[i]); if (!await voice.say(sayWord(L.words[i]), 250)) return; }
      voice.say('l/' + L.id);
    })();
  }
  const wiggle = el => el.animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-5deg) scale(1.08)' }, { transform: 'rotate(4deg) scale(1.04)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });

  // Colour the first letter of a word, keeping it joined to the rest
  function firstLetter(ar) {
    const m = ar.match(/^(.[\u064b-\u0652\u0670]*)(.*)$/);
    const j = YZ.joins(m[1][0]) && m[2] ? '\u200d' : '';
    return `<span class="first">${m[1]}${j}</span>${j}${m[2]}`;
  }

  /* Step 2: the letter at the start, middle and end of a word */
  function shapes(stage, L, next) {
    const T = 'ـ', shy = !YZ.joins(L.ch);
    const forms = [[L.ch + (shy ? '' : T), 'أَوَّل', 'Start'], [T + L.ch + (shy ? '' : T), 'وَسَط', 'Middle'], [T + L.ch, 'آخِر', 'End']];
    const tapped = new Set();
    const b = bubble();
    b.set('الْحُرُوفُ تُحِبُّ الْأَصْدِقَاء!', '', shy ? `Letters hold hands. But ${L.tr} is shy: it never holds the next letter’s hand!` : 'Letters hold hands with their friends, so they change shape!');
    const z = YZ.camel({ head: true });
    const go2 = nextBtn(next); go2.classList.add('later');
    const wagons = forms.map(([t, ar, e], i) => h('button.wagon', { 'aria-label': e, onclick: ev => {
      sfx('boing'); wiggle(ev.currentTarget); voice.say('l/' + L.id); tapped.add(i); ev.currentTarget.classList.add('seen');
      if (tapped.size === 3) { go2.classList.remove('later'); burst(...centre(ev.currentTarget)); }
    } }, h('span.load.naskh', null, t), h('span.wheels', null, h('i'), h('i')), h('small', null, ar), en(e)));
    stage.append(h('div.shapes', null, h('div.sayrow', null, z, b), h('div.train', null, wagons)), go2);
    voice.say(200, 'p/d_shapes', { who: z });
  }

  /* Step 3: trace it */
  function trace(stage, L, next, live) {
    const G = YZ.strokes.guide(L.ch), colour = hue(L.i);
    const canvas = h('canvas.board', { 'aria-label': 'Trace the letter ' + L.tr }), z = YZ.camel({ head: true }), b = bubble();
    b.phrase('d_write');
    const redo = h('button.round.redo', { 'aria-label': 'Start again', onclick: () => { sfx('whoosh'); reset(); } }, icon('again'));
    const go2 = nextBtn(next); go2.classList.add('later');
    const slate = h('div.slate', null, h('div.boardwrap', null, canvas, redo));
    stage.append(h('div.trace', null, slate, h('div.guide', null, z, b)), go2);
    let S, dpr, g, ink, ig, mask, raf, last = null, touched = false, done = false, t0 = 0, scr = 0;
    const need = () => G.body.map(p => ({ p, ok: false }));
    let body = need(), dots = G.dots.map(d => ({ ...d, ok: false }));

    function size() {
      const r = slate.getBoundingClientRect(); S = Math.floor(Math.min(r.width, r.height)); if (S < 40) return;
      dpr = Math.min(2, devicePixelRatio || 1); const P = Math.round(S * dpr);
      canvas.width = canvas.height = P; canvas.style.width = canvas.style.height = S + 'px'; g = canvas.getContext('2d');
      ink = document.createElement('canvas'); ink.width = ink.height = P; ig = ink.getContext('2d');
      mask = document.createElement('canvas'); mask.width = mask.height = P; YZ.strokes.draw(mask.getContext('2d'), L.ch, P, '#000');
      body = need(); dots = G.dots.map(d => ({ ...d, ok: false })); if (done) { ig.fillStyle = colour; ig.fillRect(0, 0, P, P); }
    }
    function reset() { done = false; touched = false; last = null; t0 = 0; go2.classList.add('later'); slate.classList.remove('done'); size(); b.phrase('d_write'); voice.say('p/d_write', { who: z }); }

    // The demo: a glowing pen writes the letter, then adds the dots
    const len = G.strokes.map(s => s.length), SPEED = 26, GAP = 14, total = len.reduce((a, n) => a + n + GAP, 0) + G.dots.length * 16 + 50;
    function demo(now, k) {
      if (!t0) t0 = now;
      let f = ((now - t0) / 1000 * SPEED * 1.6) % total;
      const pen = document.createElement('canvas'); pen.width = pen.height = canvas.width; const q = pen.getContext('2d');
      q.lineCap = q.lineJoin = 'round'; q.lineWidth = 15 * k; q.strokeStyle = q.fillStyle = colour;
      let tip = null;
      for (const s of G.strokes) {
        const n = Math.min(s.length, Math.floor(f)); f -= s.length + GAP;
        if (n > 1) { q.beginPath(); s.slice(0, n).forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k)); q.stroke(); if (n < s.length || f < 0) tip = s[n - 1]; }
        if (f < 0) break;
      }
      if (f >= 0) for (const d of G.dots) { if (f < 0) break; q.beginPath(); q.arc(d.at[0] * k, d.at[1] * k, d.r * 1.7 * k * Math.min(1, f / 8), 0, 7); q.fill(); tip = d.at; f -= 16; }
      q.globalCompositeOperation = 'destination-in'; q.drawImage(mask, 0, 0);
      g.globalAlpha = 0.5; g.drawImage(pen, 0, 0); g.globalAlpha = 1;
      if (tip) { g.font = 11 * k + 'px serif'; g.textAlign = 'center'; g.fillText('👆', (tip[0] + 1) * k, (tip[1] + 11) * k); }
    }
    function paint(now) {
      if (!live.on) return;
      raf = requestAnimationFrame(paint);
      if (!g) return;
      const P = canvas.width, k = P / 100;
      g.clearRect(0, 0, P, P);
      g.globalAlpha = 0.13; g.drawImage(mask, 0, 0); g.globalAlpha = 1;
      if (!touched) demo(now || 0, k);
      // ink glows inside the letter and stays pale outside
      g.globalAlpha = done ? 0 : 0.22; g.drawImage(ink, 0, 0); g.globalAlpha = 1;
      const t = paint.tmp && paint.tmp.width === P ? paint.tmp : (paint.tmp = Object.assign(document.createElement('canvas'), { width: P, height: P }));
      const q = t.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, P, P); q.drawImage(ink, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(mask, 0, 0); g.drawImage(t, 0, 0);
      if (!done) {
        // pen path, start point, and dots still to do
        g.setLineDash([0, 3.4 * k]); g.lineCap = 'round'; g.lineWidth = 1.3 * k; g.strokeStyle = 'rgba(255,255,255,.95)';
        G.strokes.forEach(s => { g.beginPath(); s.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k)); g.stroke(); });
        g.setLineDash([]);
        const pulse = 1 + Math.sin((now || 0) / 220) * 0.16;
        if (!body.some(x => x.ok)) { const [x, y] = G.strokes[0][0]; g.fillStyle = '#1FA35B'; g.beginPath(); g.arc(x * k, y * k, 4.2 * k * pulse, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2 * k; g.stroke(); }
        else dots.forEach(d => { if (!d.ok) { g.strokeStyle = '#1FA35B'; g.lineWidth = 1.2 * k; g.beginPath(); g.arc(d.at[0] * k, d.at[1] * k, (d.r + 1) * k * pulse, 0, 7); g.stroke(); } });
      }
    }
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
    function mark(a, c) {
      const P = canvas.width, k = P / 100;
      ig.strokeStyle = ig.fillStyle = colour; ig.lineCap = 'round'; ig.lineWidth = 17 * k; ig.beginPath(); ig.moveTo(a[0] * k, a[1] * k); ig.lineTo(c[0] * k + 0.01, c[1] * k); ig.stroke();
      const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2) || 1;
      for (let i = 0; i <= n; i++) {
        const x = a[0] + (c[0] - a[0]) * i / n, y = a[1] + (c[1] - a[1]) * i / n;
        for (const q of body) if (!q.ok && Math.hypot(q.p[0] - x, q.p[1] - y) < 8.5) q.ok = true;
        for (const d of dots) if (!d.ok && Math.hypot(d.at[0] - x, d.at[1] - y) < d.r + 4) { d.ok = true; sfx('pop'); ig.beginPath(); ig.arc(d.at[0] * k, d.at[1] * k, d.r * 2 * k, 0, 7); ig.fill(); }
      }
      if (!done && body.filter(q => q.ok).length >= body.length * 0.93 && dots.every(d => d.ok)) win();
    }
    function win() {
      done = true; last = null; ig.fillStyle = colour; ig.fillRect(0, 0, canvas.width, canvas.height);
      slate.classList.add('done'); z.mood('happy', 2500); sfx('good'); burst(...centre(canvas), ['⭐', '✨', '🌟'], 14);
      const p = pick(YZ.CHEERS); b.phrase(p); voice.say('l/' + L.id, 150, 'p/' + p, { who: z }); go2.classList.remove('later');
    }
    canvas.addEventListener('pointerdown', e => { if (done) return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } touched = true; last = at(e); mark(last, last); });
    canvas.addEventListener('pointermove', e => {
      z.look(e.clientX, e.clientY);
      if (!last || done) return;
      const list = e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e];
      for (const q of list) { if (done) break; const p = at(q); mark(last || p, p); if (!done) last = p; }
      if (++scr % 7 === 0) sfx('scribble');
    });
    const up = () => { last = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(() => size()); ro.observe(slate);
    size(); raf = requestAnimationFrame(paint);
    voice.say(200, 'p/d_write', { who: z });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }

  /* Step 4: pop only this letter */
  function balloonStep(stage, L, next, live) {
    const others = shuffle(LETTERS.map(l => l[1]).filter(c => c !== L.ch)).slice(0, 6);
    return YZ.balloons(stage, { live, goal: 5, target: L.ch, others, ask: 'lq/' + L.id, name: 'l/' + L.id, label: ['أَيْنَ حَرْفُ', 'Pop every ' + L.tr], done: next });
  }

  /* Step 5: feed Zaatar the picture that starts with the letter */
  function feedStep(stage, L, next, live) {
    const starts = w => YZ.bare(WORDS[w][0])[0].replace(/[أإآ]/, 'ا');
    const pool = [].concat(...LETTERS.map(l => l[5])).filter(w => starts(w) !== L.ch);
    const rounds = shuffle(L.words).map(w => {
      const wrong = []; for (const x of shuffle(pool)) { if (wrong.length < 2 && WORDS[x][3] !== WORDS[w][3] && !wrong.some(y => WORDS[y][3] === WORDS[x][3])) wrong.push(x); }
      return { answer: w, options: shuffle([w, ...wrong]), ask: 'ls/' + L.id };
    });
    return YZ.feed(stage, { live, rounds, label: ['مَاذَا يَبْدَأُ بِـ ' + L.ch, 'What starts with ' + L.tr + '?'], big: L.ch, done: next });
  }

  Object.assign(YZ, { creature, wiggle, nextBtn, firstLetter, PRAISE });
})(window.YZ);

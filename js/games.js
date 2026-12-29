/* The mini-games. balloons() and feed() are also used inside the letter lessons. */
(function (YZ) {
  'use strict';
  const { h, rnd, pick, shuffle, wait, word, letter, hue, icon, picture, en, bar, bubble, voice, sfx, go, burst, centre, fly, wiggle } = YZ;
  const { WORDS, LETTERS, HABITATS, MENU, NOT_FOOD, BUILD, CATEGORIES } = YZ.data;

  const askBar = (ar, e, repeat) => h('button.ask', { 'aria-label': 'Hear it again', onclick: repeat }, icon('ear'), h('span', null, h('strong', null, ar), en(e)));

  /* ---------- pop the right balloons ---------- */
  YZ.balloons = function (stage, { live, goal, target, others, ask, name, label, done }) {
    let got = 0, over = false, raf, prev = 0, since = 9, idle = 0;
    const sky = h('div.balloons'), stars = h('div.tally', { 'aria-hidden': 'true' }, Array.from({ length: goal }, () => h('i')));
    const say = () => voice.say(ask);
    const q = askBar(label[0], label[1], say);
    q.querySelector('strong').append(' ', h('b.naskh.askletter', null, target));
    stage.append(h('div.askrow', null, q, stars), sky);
    const list = [];
    voice.preload([ask, name]); setTimeout(() => live.on && say(), 250);

    function spawn(ch, y) {
      const W = sky.clientWidth, H = sky.clientHeight, size = Math.max(88, Math.min(132, W / 5.2)), lanes = Math.max(3, Math.floor(W / size));
      let lane = rnd(lanes); for (let t = 0; t < 8 && list.some(b => b.lane === lane && b.y > H - size * 1.7); t++) lane = rnd(lanes);
      const el = h('button.balloon', { 'aria-label': ch === target ? 'balloon, the right letter' : 'balloon', tabindex: -1, style: { width: size + 'px', height: size * 1.25 + 'px', '--c': hue(rnd(7)) } }, h('span.naskh', null, ch), h('i.string'));
      const b = { el, ch, lane, size, x: (lane + .5) * W / lanes - size / 2, y: y == null ? H + 10 : y, v: 46 + rnd(26) + Math.min(24, got * 4), p: Math.random() * 6 };
      el.addEventListener('pointerdown', e => { e.preventDefault(); hit(b); });
      sky.append(el); list.push(b); place(b, 0);
    }
    const place = (b, t) => { b.el.style.transform = `translate(${b.x + Math.sin(t * 1.4 + b.p) * 10}px,${b.y}px) rotate(${Math.sin(t * 1.1 + b.p) * 5}deg)`; };
    const drop = b => { const i = list.indexOf(b); if (i >= 0) list.splice(i, 1); };
    function hit(b) {
      if (over || !list.includes(b)) return;
      idle = 0; drop(b);
      if (b.ch === target) {
        got++; sfx('pop'); stars.children[got - 1].className = 'on';
        const c = centre(b.el); burst(...c, ['💥', '⭐', '✨'], 9); b.el.remove();
        if (got >= goal) { over = true; sfx('good'); voice.say(name, 150, YZ.PRAISE()).then(ok => { if (ok && live.on) done(); }); list.forEach(o => { o.el.classList.add('leaving'); }); setTimeout(() => list.splice(0).forEach(o => o.el.remove()), 500); }
        else voice.say(name);
      } else { // wrong letter: it rips free and raspberries across the sky
        sfx('fart'); b.el.classList.add('deflate');
        const W = sky.clientWidth, H = sky.clientHeight, pts = [[b.x, b.y, 0, 1]];
        for (let i = 1; i < 6; i++) pts.push([rnd(W * .8), rnd(H * .7), rnd(900) - 450, 1 - i * .16]);
        b.el.animate(pts.map(([x, y, r, s]) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${Math.max(.1, s)})` })), { duration: YZ.calm() ? 200 : 1050, easing: 'linear' }).onfinish = () => b.el.remove();
      }
    }
    function tick(now) {
      if (!live.on) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; since += dt; idle += dt;
      for (const b of [...list]) { b.y -= b.v * dt; place(b, now / 1000); if (b.y < -b.size * 1.6) { drop(b); b.el.remove(); } }
      if (over) return;
      const max = Math.max(5, Math.min(9, sky.clientWidth / 110));
      if (since > .75 && list.length < max) { since = 0; const right = list.filter(b => b.ch === target).length; spawn(right < 2 || Math.random() < .3 ? target : pick(others)); }
      if (idle > 9) { idle = 0; say(); }
    }
    requestAnimationFrame(() => { if (!live.on) return; const H = sky.clientHeight; spawn(target, H * .45); spawn(others[0], H * .62); spawn(others[1], H * .3); });
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  };

  /* ---------- feed Zaatar ---------- */
  YZ.feed = function (stage, { live, rounds, label, big, done, hungry }) {
    let r = -1, busy = true, misses = 0;
    const z = YZ.camel({ head: true }), b = bubble();
    const tally = h('div.tally', { 'aria-hidden': 'true' }, rounds.map(() => h('i')));
    const plates = h('div.plates');
    const repeat = () => { const R = rounds[r]; if (!R) return; voice.say(R.ask, { who: z }); };
    const q = askBar(label[0], label[1], repeat);
    stage.append(h('div.askrow', null, q, tally), h('div.feed', null, h('div.eater', null, b, z), plates));
    z.el.addEventListener('click', () => { if (!busy) repeat(); });
    const idle = setInterval(() => { if (!busy) repeat(); }, 11000);

    function ask() {
      r++; misses = 0;
      if (r >= rounds.length) return done();
      const R = rounds[r]; busy = false; z.mood('open');
      if (hungry) b.set('أُرِيدُ ' + WORDS[R.answer][0] + '!', '', YZ.state.en ? 'I want… ' + WORDS[R.answer][2] + '!' : ''); else b.set(big + ' ... ؟');
      plates.replaceChildren(...R.options.map((id, i) => {
        const el = h('button.plate', { 'aria-label': WORDS[id][2], style: { animationDelay: i * .08 + 's' } }, picture(word(id)));
        drag(el, () => give(id, el)); return el;
      }));
      voice.preload(R.options.map(o => 'w/' + o)); repeat();
    }
    // tap it, or drag it to his mouth
    function drag(el, use) {
      let s = null, moved = false;
      el.addEventListener('pointerdown', e => { if (busy) return; s = [e.clientX, e.clientY]; moved = false; try { el.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } });
      el.addEventListener('pointermove', e => { if (!s || busy) return; const dx = e.clientX - s[0], dy = e.clientY - s[1]; if (Math.hypot(dx, dy) > 10) moved = true; if (moved) { el.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`; el.style.zIndex = 5; z.look(e.clientX, e.clientY); } });
      const end = e => {
        if (!s) return; const was = s; s = null;
        if (moved) { const m = z.el.getBoundingClientRect(); if (e.type === 'pointerup' && e.clientY < m.bottom + 20 && e.clientX > m.left - 40 && e.clientX < m.right + 40) use(); else el.style.transform = ''; setTimeout(() => { moved = false; }, 0); }
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('click', () => { if (!moved) use(); });
    }
    async function give(id, el) {
      if (busy) return; busy = true; voice.stop();
      const R = rounds[r], m = z.el.getBoundingClientRect(), mouth = [m.left + m.width * .5, m.top + m.height * .8];
      sfx('whoosh'); const p = fly(el, mouth, { spin: 180 }); el.style.visibility = 'hidden'; await p; if (!live.on) return;
      z.mood('chew'); sfx('chomp'); await wait(780); if (!live.on) return;
      if (id === R.answer) {
        tally.children[r].className = 'on'; z.mood('happy');
        const W = word(id); b.set(W.ar, W.tr, W.en); sfx('burp'); burst(mouth[0], mouth[1], ['✨', '💨', '⭐'], 8);
        [...plates.children].forEach(c => { if (c !== el) c.classList.add('fade'); });
        await wait(650); if (!live.on) return;
        await voice.say('w/' + id, 150, 'p/' + (hungry || Math.random() < .5 ? 'y_yum' : pick(YZ.CHEERS)), { who: z });
        if (live.on) ask();
      } else {
        misses++; z.mood('sad', 1500); sfx('spit'); b.phrase('n_yuck');
        const f = el.animate([{ transform: `translate(${mouth[0] - centre(el)[0]}px,${mouth[1] - centre(el)[1]}px) scale(.3)` }, { transform: 'rotate(-540deg) scale(1.15)', offset: .75 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
        el.style.visibility = ''; el.style.transform = ''; await f.finished.catch(() => {}); if (!live.on) return;
        el.classList.add('licked'); // now it is a bit slimy
        await voice.say('p/n_yuck', 200, 'w/' + id, { who: z }); if (!live.on) return;
        busy = false; z.mood('open');
        if (misses >= 2) { const i = R.options.indexOf(R.answer); if (plates.children[i]) plates.children[i].classList.add('hintme'); }
        if (hungry) b.set('أُرِيدُ ' + WORDS[R.answer][0] + '!', '', YZ.state.en ? 'I want… ' + WORDS[R.answer][2] + '!' : ''); else b.set(big + ' ... ؟');
        repeat();
      }
    }
    setTimeout(() => live.on && ask(), 200);
    return () => clearInterval(idle);
  };

  /* ---------- "where is ...?" quiz, used for animals, words and "who said that?" ---------- */
  YZ.quiz = function (stage, { live, rounds, label, done, show, after }) {
    let r = -1, busy = true, misses = 0;
    const z = YZ.camel({ head: true }), b = bubble(), grid = h('div.choices');
    const tally = h('div.tally', { 'aria-hidden': 'true' }, rounds.map(() => h('i')));
    const repeat = () => { const R = rounds[r]; if (R) voice.say(...R.ask); };
    stage.append(h('div.askrow', null, askBar(label[0], label[1], repeat), tally), h('div.quiz', null, h('div.guide', null, z, b), grid));
    z.el.addEventListener('click', () => { if (!busy) repeat(); });
    const idle = setInterval(() => { if (!busy) repeat(); }, 11000);
    function ask() {
      r++; misses = 0; if (r >= rounds.length) return done();
      const R = rounds[r]; busy = false; z.mood(''); show(b, R);
      grid.dataset.n = R.options.length;
      grid.replaceChildren(...R.options.map((id, i) => { const w = word(id), el = h('button.card.choice', { 'aria-label': 'choice ' + (i + 1), style: { animationDelay: i * .07 + 's' } }, picture(w)); el.addEventListener('click', () => choose(id, el)); return el; }));
      voice.preload(R.options.map(o => 'w/' + o)); repeat();
    }
    async function choose(id, el) {
      if (busy) return;
      const R = rounds[r], w = word(id);
      if (id === R.answer) {
        busy = true; tally.children[r].className = 'on'; sfx('good'); z.mood('happy', 1800); el.classList.add('right'); burst(...centre(el));
        [...grid.children].forEach(c => { if (c !== el) c.classList.add('fade'); });
        b.set(w.ar, w.tr, w.en); if (after) after(b, R);
        await voice.say('w/' + id, 200, YZ.PRAISE()); if (!live.on) return;
        await wait(200); if (live.on) ask();
      } else {
        misses++; sfx('boing'); el.classList.add('nope'); z.mood('dizzy', 1100); el.disabled = true; busy = true;
        // tell the child what they did touch: still a word learned
        await voice.say('w/' + id, 250, ...(misses === 1 ? ['p/' + pick(['n_oops', 'n_again', 'n_notthis'])] : [])); if (!live.on) return;
        busy = false; if (misses >= 2) { const i = R.options.indexOf(R.answer); grid.children[i].classList.add('hintme'); } repeat();
      }
    }
    setTimeout(() => live.on && ask(), 200);
    return () => clearInterval(idle);
  };
  // n options with different pictures, one of them the answer
  YZ.optionsFor = (id, pool, n) => { const out = [id]; for (const x of shuffle(pool)) if (out.length < n && !out.some(y => WORDS[y][3] === WORDS[x][3])) out.push(x); return shuffle(out); };

  /* ---------- the game tent ---------- */
  const GAMES = [
    { id: 'balloons', ar: 'الْبَالُونَات', en: 'Balloons', pic: '🎈', hint: 'Pop the letter you hear' },
    { id: 'hungry', ar: 'زَعْتَرٌ جَائِع', en: 'Hungry Zaatar', pic: '🍉', hint: 'Feed him what he asks for' },
    { id: 'memory', ar: 'الذَّاكِرَة', en: 'Memory', pic: '🧠', hint: 'Match pictures and words' },
    { id: 'build', ar: 'بِنَاءُ الْكَلِمَات', en: 'Word builder', pic: '🧱', hint: 'Put the letters in order' },
    { id: 'who', ar: 'مَنْ قَالَ هَذَا؟', en: 'Who said that?', pic: '🗣️', hint: 'Find the noisy animal' },
  ];
  YZ.routes.games = root => {
    YZ.scene('night'); bar(root, { ar: 'الْأَلْعَاب', enT: 'The game tent' });
    root.append(h('div.tents', null, GAMES.map((g, i) => h('button.tent', { style: { '--c': hue([0, 2, 4, 1, 3][i]) }, onclick: () => { sfx('tap'); go('game/' + g.id); } }, h('span.pic', { 'aria-hidden': 'true' }, g.pic), h('strong', null, g.ar), en(g.en), h('small.en', { dir: 'ltr' }, g.hint)))));
  };
  YZ.routes.game = (root, id) => {
    const G = GAMES.find(g => g.id === id); if (!G) return go('games');
    YZ.scene(id === 'balloons' ? 'day' : 'night');
    bar(root, { ar: G.ar, enT: G.en, back: 'games' });
    const stage = h('section.stage'); root.append(stage); let stop;
    root.cleanup = () => stop && stop();
    const start = () => { if (stop) stop(); stage.replaceChildren(); stop = PLAY[id](stage, root.live, finish) || null; };
    const finish = () => { if (!root.live.on) return; YZ.state.best[id] = (YZ.state.best[id] || 0) + 1; YZ.party({ dates: 3, again: start, back: 'games' }); };
    start();
  };
  const PLAY = {
    // three letters in a row, favouring ones already learned
    balloons(stage, live, finish) {
      const known = Object.keys(YZ.state.letters), ids = [...new Set([...shuffle(known).slice(0, 2), ...shuffle(LETTERS.map(l => l[0]))])].slice(0, 3); let i = 0, stop;
      const run = () => {
        if (stop) stop(); if (!live.on) return; if (i >= ids.length) return finish();
        const L = letter(ids[i++]); stage.replaceChildren();
        stop = YZ.balloons(stage, { live, goal: 4, target: L.ch, others: shuffle(LETTERS.map(l => l[1]).filter(c => c !== L.ch)).slice(0, 7), ask: 'lq/' + L.id, name: 'l/' + L.id, label: ['أَيْنَ حَرْفُ', 'Pop every ' + L.tr], done: run });
      };
      run(); return () => stop && stop();
    },
    hungry(stage, live, finish) {
      const rounds = shuffle(MENU).slice(0, 5).map(a => ({ answer: a, ask: 'm/' + a, options: shuffle([a, pick(MENU.filter(x => x !== a)), pick(NOT_FOOD)]) }));
      return YZ.feed(stage, { live, rounds, hungry: true, label: ['مَاذَا يُرِيدُ زَعْتَر؟', 'What does Zaatar want?'], done: finish });
    },
    who(stage, live, finish) {
      const all = [].concat(...HABITATS.map(x => x.animals)), ids = all.map(a => a[0]);
      const rounds = shuffle(all).slice(0, 5).map(a => ({ answer: a[0], line: a, ask: ['a/' + a[0], { rate: a[3] }], options: YZ.optionsFor(a[0], ids, 4) }));
      return YZ.quiz(stage, { live, rounds, label: ['مَنْ قَالَ هَذَا؟', 'Who said that?'], show: (b, R) => b.set(R.line[1], '', R.line[2]), done: finish });
    },
    memory(stage, live, finish) {
      const wins = YZ.state.best.memory || 0, n = wins < 1 ? 3 : wins < 3 ? 4 : 6;
      const pool = [].concat(...LETTERS.map(l => l[5])); const ids = []; for (const x of shuffle(pool)) if (ids.length < n && !ids.some(y => WORDS[y][3] === WORDS[x][3])) ids.push(x);
      let open = [], left = n, busy = false;
      const z = YZ.camel({ head: true }), b = bubble(); b.phrase('d_pairs');
      const deck = shuffle([].concat(...ids.map(id => [{ id, k: 'pic' }, { id, k: 'word' }])));
      const grid = h('div.memory', { 'data-n': n }, deck.map((c, i) => {
        const w = word(c.id), el = h('button.flip', { 'aria-label': 'card ' + (i + 1), style: { animationDelay: i * .05 + 's' } }, h('span.inner', null, h('span.face.backside'), h('span.face.front', null, c.k === 'pic' ? picture(w) : h('span.naskh', null, w.ar))));
        el.addEventListener('click', () => turn({ ...c, el })); return el;
      }));
      async function turn(c) {
        if (busy || c.el.classList.contains('up')) return;
        sfx('tap'); c.el.classList.add('up'); open.push(c); const w = word(c.id); b.set(w.ar, w.tr, w.en);
        if (open.length < 2) { voice.say('w/' + c.id); return; }
        busy = true; const [p, q] = open; open = [];
        await voice.say('w/' + c.id); if (!live.on) return;
        if (p.id === q.id) {
          sfx('good'); z.mood('happy', 1200); [p, q].forEach(x => { x.el.classList.add('won'); burst(...centre(x.el), ['⭐', '✨'], 6); }); left--; busy = false;
          if (!left) { await wait(700); if (live.on) finish(); }
        } else { z.mood('dizzy', 900); await wait(350); if (!live.on) return; sfx('whoosh'); [p, q].forEach(x => x.el.classList.remove('up')); busy = false; }
      }
      stage.append(h('div.quiz', null, h('div.guide', null, z, b), grid)); voice.preload(ids.map(i => 'w/' + i)); voice.say(200, 'p/d_pairs', { who: z });
    },
    build(stage, live, finish) {
      const wins = YZ.state.best.build || 0, words = shuffle(BUILD.filter(w => YZ.bare(WORDS[w][0]).length <= (wins ? 4 : 3))).slice(0, 4); let i = 0;
      const tally = h('div.tally', { 'aria-hidden': 'true' }, words.map(() => h('i')));
      const holder = h('div.build'), say = () => voice.say('w/' + words[i]);
      stage.append(h('div.askrow', null, askBar('مَا هَذِهِ الْكَلِمَة؟', 'Build the word', say), tally), holder);
      const nameOf = c => (LETTERS.find(l => l[1] === c.replace(/[أإآ]/, 'ا')) || [])[0];
      function round() {
        if (!live.on) return; if (i >= words.length) return finish();
        const w = word(words[i]), chars = [...YZ.bare(w.ar)]; let at = 0, slips = 0;
        const slots = h('div.slots', null, chars.map(c => h('span.slot.naskh', null)));
        const final = h('div.final.naskh', { 'aria-hidden': 'true' }, w.ar);
        const tiles = h('div.tiles', null, scramble(chars).map(c => { const t = h('button.tile.naskh', { 'aria-label': 'letter ' + (nameOf(c) || '') }, c); t.addEventListener('click', () => put(c, t)); return t; }));
        const pic = h('button.buildpic', { 'aria-label': w.en, onclick: say }, picture(w), en(w.en));
        holder.replaceChildren(pic, h('div.slotwrap', null, slots, final), tiles);
        voice.preload(chars.map(c => 'l/' + nameOf(c))); voice.say(200, 'p/d_word', 100, 'w/' + w.id);
        async function put(c, t) {
          if (at >= chars.length || t.classList.contains('used')) return;
          if (c !== chars[at]) { slips++; sfx('boing'); t.classList.remove('nope'); void t.offsetWidth; t.classList.add('nope'); if (slips > 1) { const g = [...tiles.children].find(x => x.textContent === chars[at] && !x.classList.contains('used')); if (g) g.classList.add('hintme'); } return; }
          const k = at++, slot = slots.children[k]; slips = 0; [...tiles.children].forEach(x => x.classList.remove('hintme'));
          t.classList.add('used'); sfx('tap'); voice.say('l/' + nameOf(c)); await fly(t, centre(slot), { end: 1, lift: 40, ms: 260 }); if (!live.on) return;
          slot.classList.add('full'); for (let j = 0; j <= k; j++) slots.children[j].textContent = YZ.shaped(chars.slice(0, k + 1), j);
          if (k === chars.length - 1) {
            await wait(650); if (!live.on) return;
            slots.classList.add('join'); await wait(380); if (!live.on) return; // everybody hold hands!
            holder.classList.add('built'); sfx('good'); burst(...centre(final), ['⭐', '✨', '🤝'], 12); tally.children[i].className = 'on';
            await voice.say('w/' + w.id, 200, YZ.PRAISE()); if (!live.on) return; await wait(350); holder.classList.remove('built'); i++; round();
          }
        }
      }
      const scramble = a => { let s = shuffle(a); for (let n = 0; n < 9 && s.join('') === a.join(''); n++) s = shuffle(a); return s; };
      round();
    },
  };
  YZ.GAMES = GAMES;
})(window.YZ);

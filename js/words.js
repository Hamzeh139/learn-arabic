/* Animals and the word market: tap to explore, then play "where is it?" */
(function (YZ) {
  'use strict';
  const { h, rnd, pick, shuffle, word, hue, picture, en, bar, bubble, voice, sfx, go, burst, centre, wiggle } = YZ;
  const { WORDS, HABITATS, CATEGORIES } = YZ.data;
  const playBtn = fn => h('button.big.go.playbtn', { onclick: () => { sfx('tap'); fn(); } }, h('strong', null, 'هَيَّا نَلْعَب!'), en('Play: find it!'));

  function askWhere(id) { return WORDS[id][4] && WORDS[id][4].phrase ? ['w/' + id] : ['q/' + id]; }
  function whereText(w) { return w.o.phrase ? w.ar : w.o.num ? `أَيْنَ الرَّقْمُ ${w.ar}؟` : w.o.color ? `أَيْنَ اللَّوْنُ الْ${w.ar}؟` : `أَيْنَ ${w.o.def || definite(w.ar)}؟`; }
  // "al-" with the doubled letter that sun letters need
  function definite(ar) { return /^[تثدذرزسشصضطظلن]/.test(ar) ? 'ال' + ar[0] + '\u0651' + ar.slice(1) : 'الْ' + ar; }

  function quizScreen(root, ids, back, key) {
    const stage = h('section.stage'); root.append(stage); let stop; root.cleanup = () => stop && stop();
    const start = () => {
      if (stop) stop(); stage.replaceChildren();
      const wins = YZ.state.best[key] || 0, n = wins < 1 ? 3 : 4;
      const rounds = shuffle(ids).slice(0, 5).map(id => ({ answer: id, ask: askWhere(id), options: YZ.optionsFor(id, ids, n) }));
      stop = YZ.quiz(stage, { live: root.live, rounds, label: ['أَيْنَ؟', 'Where is it?'], show: (b, R) => { const w = word(R.answer); b.set(whereText(w), '', w.o.phrase ? 'Which one is “' + w.en + '”?' : 'Where is ' + (w.o.num || w.o.color ? '' : 'the ') + w.en + '?'); }, done: () => { if (!root.live.on) return; YZ.state.best[key] = wins + 1; YZ.party({ dates: 3, again: start, back }); } });
    };
    start();
  }

  /* ---------- animals ---------- */
  YZ.routes.animals = (root, id) => {
    const H = HABITATS.find(x => x.id === id) || HABITATS[0];
    YZ.scene(H.id); bar(root, { ar: 'الْحَيَوَانَات', enT: 'The animals' });
    const z = YZ.camel({ head: true }), b = bubble();
    b.set(H.ar, '', 'Tap an animal. Tap it again for a surprise!');
    const tabs = h('div.tabs', { role: 'tablist' }, HABITATS.map(x => h('button.tab', { role: 'tab', 'aria-selected': String(x === H), 'aria-label': x.en, onclick: () => { sfx('tap'); go('animals/' + x.id); } }, h('span', { 'aria-hidden': 'true' }, x.icon), en(x.en))));
    let last = null;
    const field = h('div.field', null, H.animals.map(([a, line, lineEn, rate], i) => {
      const w = word(a);
      const el = h('button.animal', { 'aria-label': w.en, style: { '--d': (i * 0.37 % 2.4) + 's', '--y': [0, 18, -8, 12, -14][i % 5] + 'px' } }, picture(w), h('span.naskh', null, w.ar));
      el.addEventListener('click', () => {
        const again = last === a; last = again ? null : a;
        [...field.children].forEach(c => c.classList.toggle('on', c === el));
        z.look(...centre(el));
        if (again) { b.set(line, '', lineEn); sfx('boing'); el.querySelector('.pic').animate([{ transform: 'none' }, { transform: 'scale(1.5) rotate(-14deg)' }, { transform: 'scale(1.5) rotate(14deg)' }, { transform: 'scale(1.4) rotate(-8deg)' }, { transform: 'none' }], { duration: 900 }); z.mood('happy', 1400); voice.say('a/' + a, { rate }); }
        else { b.set(w.ar, w.tr, w.en); sfx('pop'); wiggle(el); voice.say('w/' + a); }
      });
      return el;
    }));
    voice.preload(H.animals.map(a => 'w/' + a[0]));
    root.append(tabs, h('div.withguide', null, h('div.guide', null, z, b, playBtn(() => go('findanimal/' + H.id))), field));
  };
  YZ.routes.findanimal = (root, id) => {
    const H = HABITATS.find(x => x.id === id) || HABITATS[0];
    YZ.scene(H.id); bar(root, { ar: H.ar, enT: H.en, back: 'animals/' + H.id });
    quizScreen(root, H.animals.map(a => a[0]), 'animals/' + H.id, 'a_' + H.id);
  };

  /* ---------- the word market ---------- */
  YZ.routes.words = root => {
    YZ.scene('market'); bar(root, { ar: 'الْكَلِمَات', enT: 'The word market' });
    root.append(h('div.stalls', null, CATEGORIES.map((c, i) => h('button.stall', { style: { '--c': hue(i) }, onclick: () => { sfx('tap'); go('word/' + c.id); } }, h('i.awning', { 'aria-hidden': 'true' }), h('span.pic', { 'aria-hidden': 'true' }, c.icon), h('strong', null, c.ar), en(c.en)))));
  };
  YZ.routes.word = (root, id) => {
    const C = CATEGORIES.find(c => c.id === id); if (!C) return go('words');
    YZ.scene('market'); bar(root, { ar: C.ar, enT: C.en, back: 'words' });
    const z = YZ.camel({ head: true }), b = bubble();
    b.set(id === 'colors' ? 'هَيَّا نُلَوِّنْ زَعْتَر!' : C.ar, '', id === 'colors' ? 'Tap a colour to paint Zaatar!' : 'Tap and listen!');
    const grid = h('div.shelf', { 'data-kind': id }, C.words.map((x, i) => {
      const w = word(x), el = h('button.card.item', { 'aria-label': w.en, style: { animationDelay: i * .04 + 's' } }, picture(w), !w.o.num && h('span.naskh', null, w.ar));
      el.addEventListener('click', () => {
        [...grid.children].forEach(c => c.classList.toggle('on', c === el)); wiggle(el); b.set(w.ar, w.tr, w.en); z.look(...centre(el));
        if (w.o.color) { z.paint(w.pic); z.mood('dizzy', 700); sfx('spit'); } else sfx('pop');
        if (w.o.num) count(el, w.pic);
        voice.say(150, 'w/' + x);
      });
      return el;
    }));
    function count(el, n) { [...el.querySelectorAll('.count .date')].forEach((d, i) => { d.animate([{ transform: 'none' }, { transform: 'translateY(-10px) scale(1.5)' }, { transform: 'none' }], { duration: 300, delay: i * 90 }); }); }
    voice.preload(C.words.map(x => 'w/' + x));
    root.append(h('div.withguide', null, h('div.guide', null, z, b, playBtn(() => go('findword/' + id))), grid));
  };
  YZ.routes.findword = (root, id) => {
    const C = CATEGORIES.find(c => c.id === id); if (!C) return go('words');
    YZ.scene('market'); bar(root, { ar: C.ar, enT: C.en, back: 'word/' + id });
    quizScreen(root, C.words, 'word/' + id, 'w_' + id);
  };
})(window.YZ);

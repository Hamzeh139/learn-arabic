/* Who is playing? Every child picks an animal, and the game remembers their letters, dates and stickers. */
(function (YZ) {
  'use strict';
  const { h, en, hue, icon, bar, bubble, burst, centre, voice, sfx, go, players } = YZ;
  const { WORDS } = YZ.data;
  const PICS = ['lion', 'rabbit', 'cat', 'elephant', 'butterfly', 'monkey', 'penguin', 'turtle', 'dolphin', 'owl', 'bear', 'bee', 'giraffe', 'octopus', 'duck', 'frog', 'horse', 'fox'];

  // No name typed? Then the animal is the name.
  const nameOf = (p, lang) => p.name || (lang === 'en' ? WORDS[p.pic][2][0].toUpperCase() + WORDS[p.pic][2].slice(1) : WORDS[p.pic][0]);
  const face = p => h('span.avatar', { 'aria-hidden': 'true', style: { '--c': hue(Math.max(0, PICS.indexOf(p.pic))) } }, h('span.pic', null, WORDS[p.pic][3]));
  // Back to where they were going, or home
  function enter(greet) {
    const to = /^#\/?(who|$)/.test(YZ.after || '#/') ? '#/' : YZ.after; YZ.after = '';
    if (to === '#/') YZ.greet = greet;
    if (location.hash === to) YZ.render(); else location.replace(to);
  }

  /* Everyone who has played here, and room for one more */
  function crowd(choose, add) {
    const now = players.now();
    return h('div.crowd', null, players.list().map(p => {
      const n = Object.keys(players.saved(p.id).letters).length;
      return h('button.friend' + (p === now ? '.last' : ''), { 'aria-label': `${nameOf(p, 'en')}, ${n} of 28 letters`, onclick: e => choose(p, e.currentTarget) }, face(p), h('strong', { dir: 'auto' }, nameOf(p)), en(n + '/28 ⭐'));
    }), h('button.friend.new', { 'aria-label': 'New player', onclick: add }, h('span.avatar', null, '+'), h('strong', null, 'جَدِيد'), en('New')));
  }

  YZ.routes.who = (root, arg) => {
    YZ.scene('garden');
    if (arg === 'new' || !players.list().length) return welcome(root);
    bar(root, { ar: 'مَنْ يَلْعَب؟', enT: 'Who is playing?', right: h('span') });
    const z = YZ.camel({ head: true }), b = bubble(); b.phrase('b_who');
    root.append(h('div.withguide', null, h('div.guide', null, z, b), crowd(p => { sfx('good'); players.use(p.id); enter('back'); }, () => { sfx('tap'); go('who/new'); })));
    voice.say(200, 'p/b_who', { who: z });
  };

  /* A new friend: pick a picture. A name is nice, but nobody has to be able to write. */
  function welcome(root) {
    const all = players.list(), free = PICS.filter(id => !all.some(p => p.pic === id)), pool = free.length > 5 ? free : PICS;
    if (all.length) bar(root, { ar: 'صَدِيقٌ جَدِيد', enT: 'A new friend', back: 'who', right: h('span') });
    const z = YZ.camel({ head: true }), b = bubble(); b.phrase('b_pick');
    const me = h('span.avatar.empty', { 'aria-hidden': 'true' }, '؟'), row = h('div.nameit', null, me); let pic = '', busy = false;
    const field = h('input', { type: 'text', maxlength: 14, dir: 'auto', placeholder: 'اِسْمُك · Your name', 'aria-label': 'Your name. You can leave it empty.', autocomplete: 'off', autocapitalize: 'words', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' });
    field.addEventListener('keydown', e => { if (e.key === 'Enter') field.blur(); });
    row.append(field);
    const ok = h('button.big.go.later', { onclick: join }, h('strong', null, 'يَلَّا!'), en('Let’s play'));
    const grid = h('div.pics', { role: 'group', 'aria-label': 'Pictures' }, pool.map((id, i) => h('button.pickme', { 'aria-label': WORDS[id][2], 'aria-pressed': 'false', style: { '--c': hue(PICS.indexOf(id)), animationDelay: i * .03 + 's' }, onclick: e => {
      if (busy) return; pic = id; sfx('pop'); z.mood('happy', 900); burst(...centre(e.currentTarget), ['⭐', '✨'], 6);
      grid.querySelectorAll('.pickme').forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget)));
      const f = face({ pic: id }); row.replaceChild(f.el || f, row.firstChild); b.set(WORDS[id][0], WORDS[id][1], WORDS[id][2]); voice.say(120, 'w/' + id); ok.classList.remove('later');
    } }, h('span.pic', null, WORDS[id][3]))));
    async function join() {
      if (busy || !pic) return; busy = true; field.blur();
      players.add(field.value.trim(), pic); sfx('good'); z.mood('happy', 2600); b.phrase('b_new'); burst(...centre(ok), ['⭐', '✨', '🎉'], 12);
      await voice.say(250, 'p/b_new', { who: z }); if (root.live.on) enter('hi');
    }
    root.append(h('div.withguide.joining', null, h('div.guide', null, z, b), h('div.join', null, row, grid, ok)));
    voice.say(250, 'p/b_pick', { who: z });
  }

  Object.assign(YZ, { crowd, face, nameOf, enter });
})(window.YZ);

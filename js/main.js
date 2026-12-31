/* Start screen, home, wardrobe, sticker book, grown-ups' corner. */
(function (YZ) {
  'use strict';
  const { h, rnd, pick, word, letter, icon, dateIcon, en, bar, bubble, purse, voice, sfx, go, wait, burst, centre, arNum, state, players, crowd, face, nameOf, enter } = YZ;
  const { WORDS, LETTERS, CATEGORIES, HABITATS, PHRASES } = YZ.data;
  const logo = () => h('h1.logo', null, h('span', { lang: 'ar' }, 'يَلَّا زَعْتَر!'), h('small', { dir: 'ltr', lang: 'en' }, 'Yalla Zaatar!'));

  YZ.routes.start = root => {
    YZ.scene('day');
    const z = YZ.camel(); z.mood('sleep');
    const begin = async (el, then) => {
      if (YZ.started) return; YZ.started = true; voice.unlock(); sfx('boing'); z.mood('happy');
      el.classList.add('gone'); await wait(420);
      then(); saveForOffline();
    };
    const fresh = el => begin(el, () => { if (location.hash === '#/who/new') YZ.render(); else location.hash = '#/who/new'; });
    root.classList.add('start');
    root.append(logo(), h('div.sleeper', null, z, h('span.zzz', { 'aria-hidden': 'true' }, 'z', h('i', null, 'z'), h('b', null, 'z'))));
    if (players.list().length) {
      // friends come straight in: tap your picture
      const all = crowd((p, el) => begin(el, () => { players.use(p.id); enter('back'); }), e => fresh(e.currentTarget));
      root.classList.add('again'); root.append(h('div.asking', null, h('strong', null, 'مَنْ يَلْعَب؟'), en('Who is playing?')), all);
      z.el.addEventListener('click', () => { const l = all.querySelector('.last') || all.firstChild; if (!YZ.started) YZ.wiggle(l); });
    } else {
      const btn = h('button.big.go.startbtn', { onclick: () => fresh(btn) }, h('strong', null, 'يَلَّا!'), en('Tap to play'));
      root.append(btn); z.el.addEventListener('click', () => fresh(btn));
    }
  };

  /* ---------- home: poke the camel, pick a place ---------- */
  const ANTICS = [
    ['j_tickle', 'happy'], ['j_hungry', 'open'], ['j_sneeze', 'sneeze'], ['j_sock', 'sad'], ['j_hump', 'dizzy'], ['j_legs', 'happy'], ['burp', 'chew'],
    ['j_dates', 'happy'], ['j_pretty', 'dance'], ['j_ate', 'happy'], ['j_sleep', 'sleep'],
  ];
  let turn = 0;
  YZ.routes.home = root => {
    YZ.scene('day'); root.classList.add('home');
    const z = YZ.camel(), b = bubble();
    const gear = h('button.round.gear', { 'aria-label': 'Grown-ups: press and hold' }, icon('gear'), h('i.ring'));
    let hold; const stopHold = () => { clearTimeout(hold); gear.classList.remove('holding'); };
    gear.addEventListener('pointerdown', () => { gear.classList.add('holding'); hold = setTimeout(() => { stopHold(); go('parents'); }, 1600); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => gear.addEventListener(e, stopHold));
    gear.addEventListener('contextmenu', e => e.preventDefault());
    gear.addEventListener('keydown', e => { if (e.key === 'Enter') go('parents'); });
    gear.addEventListener('click', () => { if (!gear.classList.contains('holding')) { b.set('لِلْكِبَار', '', 'Grown-ups: press and hold'); } });
    const p = players.now(), me = p && h('button.me', { 'aria-label': `Playing: ${nameOf(p, 'en')}. Tap to change player`, onclick: () => { sfx('tap'); go('who'); } }, face(p), h('span.nm', { dir: 'auto' }, nameOf(p)));
    root.append(h('header.bar', null, gear, logo(), me, purse()));

    let busy = false;
    const poke = h('button.zaatar', { 'aria-label': 'Poke Zaatar' }, z);
    poke.addEventListener('click', async () => {
      if (busy) return; busy = true;
      const [p, mood] = ANTICS[turn++ % ANTICS.length]; z.mood(mood);
      if (p === 'burp') { b.set('...', '', ''); sfx('chomp'); await wait(800); z.mood('open'); sfx('burp'); b.set('بُورْب!', '', 'Burp! (Sorry.)'); burst(...mouth(), ['💨', '🤢', '✨'], 9); await wait(1100); }
      else if (p === 'j_sneeze') {
        b.set('آآ... آآآ...', '', 'Aah... aaah...'); sfx('sneeze'); await wait(520); b.phrase(p); voice.say('p/' + p, { who: z });
        places.classList.add('blown'); burst(...mouth(), ['💨', '💦', '🍃'], 12); await wait(1300); places.classList.remove('blown'); // he blew the signs away
      } else {
        b.phrase(p); if (p === 'j_tickle') sfx('boing');
        await voice.say('p/' + p, { who: z }); if (p === 'j_sleep') { sfx('snore'); await wait(2100); } else await wait(350);
      }
      if (root.live.on) { z.mood(''); busy = false; }
    });
    const mouth = () => { const r = z.el.getBoundingClientRect(); return [r.left + r.width * .71, r.top + r.height * .47]; };
    const place = (id, cls, ar, e, art) => h('button.place.' + cls, { onclick: () => { sfx('tap'); go(id); } }, h('span.art', { 'aria-hidden': 'true' }, art), h('strong', null, ar), en(e));
    const done = Object.keys(state.letters).length;
    const places = h('nav.places', { 'aria-label': 'Places' },
      place('letters', 'p-letters', 'الْحُرُوف', done ? `Letters ${done}/28` : 'Letters', ['أ', 'ب', 'ت'].map(c => h('b.block.naskh', null, c))),
      place('animals', 'p-animals', 'الْحَيَوَانَات', 'Animals', ['🐘', '🦁', '🐔'].map(c => h('i', null, c))),
      place('words', 'p-words', 'الْكَلِمَات', 'Words', ['🍉', '🚗', '🌈'].map(c => h('i', null, c))),
      place('games', 'p-games', 'الْأَلْعَاب', 'Games', ['🎈', '🎪', '🎈'].map(c => h('i', null, c))),
      place('wardrobe', 'p-wardrobe', 'الْخِزَانَة', 'Dress up', [['shades', '232 82 132 52'], ['crown', '248 -14 100 76'], ['bow', '240 218 84 56']].map(([i, v]) => h('span', { html: `<svg viewBox="${v}">` + YZ.ITEMS.find(x => x.id === i).svg + '</svg>' }))));
    root.append(h('div.homegrid', null, h('div.hero', null, b, poke), places));
    const follow = e => z.look(e.clientX, e.clientY); addEventListener('pointermove', follow, { passive: true });
    root.cleanup = () => { removeEventListener('pointermove', follow); clearTimeout(hold); };
    if (YZ.greet) {
      const line = YZ.greet === 'back' ? 'b_back' : 'hi'; YZ.greet = ''; z.mood('happy', 2600); b.phrase(line);
      if (line === 'b_back' && p.name) b.set(`مَرْحَبًا يَا \u2068${p.name}\u2069! اِشْتَقْتُ إِلَيْك!`, '', `Hello \u2068${p.name}\u2069! I missed you!`);
      voice.say(200, 'p/' + line, { who: z });
    }
    else b.set('يَلَّا!', '', done ? 'Where shall we go?' : 'Tap me, or pick a place!');
  };

  /* ---------- wardrobe and sticker book ---------- */
  YZ.routes.wardrobe = (root, tab) => {
    YZ.scene('room'); bar(root, { ar: 'الْخِزَانَة', enT: 'Zaatar’s wardrobe' });
    const z = YZ.camel(), b = bubble(); b.phrase('w_look');
    const holder = h('div.mirror', null, z);
    const got = Object.keys(state.letters);
    const redraw = mood => { const n = YZ.camel(); holder.replaceChildren(n.el); n.mood(mood || 'happy', 1600); return n; };
    const clothes = () => h('div.rail', null, YZ.ITEMS.map(it => {
      const own = state.owned.includes(it.id), on = state.wear[it.slot] === it.id;
      return h('button.hang' + (on ? '.on' : '') + (own ? '.own' : ''), { 'aria-label': it.en + (own ? '' : `, ${it.price} dates`), 'aria-pressed': String(on), onclick: e => use(it, e.currentTarget) },
        h('span.garment', { html: `<svg viewBox="${VIEW[it.slot]}">${it.svg}</svg>` }), en(it.en), own ? h('span.tag.ok', null, icon('ok')) : h('span.tag', null, dateIcon(), arNum(it.price)));
    }));
    const VIEW = { head: '228 -50 142 118', eyes: '232 66 132 68', face: '232 124 132 80', neck: '232 216 100 96', feet: '70 340 230 80', back: '-4 200 264 164' };
    const stickers = () => h('div.album', null, LETTERS.map(([id, ch], i) => { const has = got.includes(id), w = letter(id).words[0]; return h('button.slotsticker' + (has ? '.has' : ''), { 'aria-label': has ? WORDS[w][2] + ' sticker' : 'empty sticker', onclick: e => { if (has) { sfx('pop'); YZ.wiggle(e.currentTarget); voice.say('l/' + id, 100, 'w/' + w); } else { sfx('tap'); go('letter/' + id); } } }, has ? h('span.pic', null, WORDS[w][3]) : h('span.naskh', null, ch)); }));
    const body = h('div.closet');
    const show = t => { body.replaceChildren(h('div.tabs', { role: 'tablist' }, [['clothes', '🎩', 'Clothes'], ['stickers', '⭐', `Stickers ${got.length}/28`]].map(([k, i, e]) => h('button.tab', { role: 'tab', 'aria-selected': String(k === t), onclick: () => { sfx('tap'); show(k); } }, h('span', { 'aria-hidden': 'true' }, i), en(e)))), t === 'clothes' ? clothes() : stickers()); };
    function use(it, el) {
      if (!state.owned.includes(it.id)) {
        if (state.dates < it.price) { sfx('fart'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); b.phrase('w_poor'); voice.say('p/w_poor'); return; }
        YZ.earn(-it.price); state.owned.push(it.id); state.wear[it.slot] = it.id; YZ.save(); sfx('coin'); burst(...centre(el));
        const n = redraw('dance'); b.phrase('w_star'); voice.say(200, 'p/w_star', { who: n });
      } else { const on = state.wear[it.slot] === it.id; if (on) delete state.wear[it.slot]; else state.wear[it.slot] = it.id; YZ.save(); sfx('pop'); const n = redraw(); if (!on) { b.phrase('w_look'); voice.say('p/w_look', { who: n }); } }
      const rail = body.querySelector('.rail'), y = rail.scrollTop; show('clothes'); body.querySelector('.rail').scrollTop = y;
    }
    show(tab === 'stickers' ? 'stickers' : 'clothes');
    root.append(h('div.withguide.dressing', null, h('div.guide.tall', null, b, holder), body));
  };

  /* ---------- parents' corner ---------- */
  YZ.routes.parents = root => {
    YZ.scene('room'); bar(root, { ar: 'لِلْكِبَار', enT: 'For grown-ups' });
    const toggle = (key, title, text, after) => { const i = h('input', { type: 'checkbox', role: 'switch' }); i.checked = state[key]; i.addEventListener('change', () => { state[key] = i.checked; YZ.save(); if (after) after(); }); return h('label.setting', null, h('span', null, h('b', null, title), h('small', null, text)), i); };
    // Anything that erases needs a second tap
    const careful = (el, text, ask, act) => { let sure = false; const say = el.firstChild || el; say.textContent = text; el.addEventListener('click', () => { if (sure) return act(); sure = true; say.textContent = ask; setTimeout(() => { sure = false; say.textContent = text; }, 4000); }); };
    const now = players.now(), day = t => new Date(t).toDateString();
    const when = t => day(t) === day(Date.now()) ? 'today' : day(t) === day(Date.now() - 864e5) ? 'yesterday' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    const person = p => {
      const s = players.saved(p.id), won = Object.values(s.best).reduce((a, n) => a + n, 0), who = nameOf(p, 'en');
      const name = h('input', { type: 'text', maxlength: 14, dir: 'auto', value: p.name, placeholder: who, 'aria-label': `Name of ${who}`, autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done' });
      name.addEventListener('change', () => players.rename(p.id, name.value.trim())); name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });
      const out = h('button.small'); careful(out, 'Remove', 'Tap again to remove', () => { players.remove(p.id); if (players.now()) YZ.render(); else go('who'); });
      return h('div.person', null, face(p), h('div', null, name, h('small', null, `${Object.keys(s.letters).length} of 28 letters. ${won} ${won === 1 ? 'game' : 'games'} won. ${s.dates} dates. ` + (p === now ? 'Playing now.' : `Last played ${when(p.seen)}.`))), out);
    };
    const wipe = h('button.big.soft', null, h('strong')); careful(wipe, `Start ${now ? nameOf(now, 'en') : 'this player'} again from zero`, 'Tap again to erase their progress', () => { YZ.reset(); YZ.render(); });
    const group = (title, ids) => h('details', null, h('summary', null, title), h('div.wordlist', null, ids.map(([clip, ar, e]) => h('button', { onclick: () => voice.say(clip) }, h('span.naskh', null, ar), h('span', { dir: 'ltr' }, e)))));
    root.append(h('div.parents', { dir: 'ltr', lang: 'en' },
      h('section', null, h('h2', null, 'Who plays here'), h('p', null, 'Each child has their own letters, dates and stickers. Names and progress are saved only on this device, and nobody else can see them.'),
        h('div.people', null, players.list().map(person)), h('button.small', { onclick: () => { sfx('tap'); go('who/new'); } }, 'Add a player'),
        h('p.tip', null, h('b', null, 'On an iPad or iPhone: '), 'Safari can forget players after about a week without playing. To keep them, tap Share, then “Add to Home Screen”, and always play from that icon.')),
      h('section', null, h('h2', null, 'Settings'),
        toggle('en', 'English help', 'Small English words under the Arabic. Turn off for Arabic only.', () => document.body.classList.toggle('no-en', !state.en)),
        toggle('sfx', 'Funny noises', 'Burps, pops and raspberries. The Arabic voice always stays on.')),
      h('section', null, h('h2', null, 'Hear every word'), h('p', null, 'The voice is computer-made. Tap to check any word, and say it together with your child.'),
        group('Letters', LETTERS.map(l => ['l/' + l[0], l[1] + '  ' + l[2], l[3]])),
        group('Animals', [].concat(...HABITATS.map(x => x.animals)).map(a => ['w/' + a[0], WORDS[a[0]][0], WORDS[a[0]][2]])),
        CATEGORIES.map(c => group(c.en, c.words.map(w => ['w/' + w, WORDS[w][0], WORDS[w][2]])))),
      h('section', null, h('h2', null, 'Good to know'), h('p', null, 'Learning Arabic takes little and often: one letter a day is plenty. There are no ads, accounts or tracking.'),
        h('p', null, 'On a phone or tablet, choose “Add to Home Screen” in the browser menu to play like an app, even offline.'), wipe),
      h('section.credits', null, h('p', null, 'Voices made with VoxCPM2 (Apache 2.0), checked by a listening program. Letters set in Noto Naskh Arabic and Noto Kufi Arabic (SIL Open Font License).'), h('p', null, 'Real recordings from Wikimedia Commons, trimmed and evened out: cat by George Miquilena (CC0), dog by Amada44 (CC BY-SA 3.0), cow and frog by MichaeltheFox8621 (CC BY-SA 4.0), rooster by alys and burp by ezwa (public domain), elephant by தகவலுழவன் (CC0).'))));
  };

  /* ---------- keep a copy of everything for offline play ---------- */
  function saveForOffline() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    if (navigator.connection && navigator.connection.saveData) return;
    navigator.serviceWorker.ready.then(async () => {
      await wait(6000);
      const c = await caches.open('zaatar-sounds-2');
      for (const id of YZ.data.files()) { const u = voice.url(id); if (!await c.match(u)) { try { await c.add(u); } catch (e) { return; } await wait(25); } }
    }).catch(() => {});
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

  document.addEventListener('gesturestart', e => e.preventDefault()); // no accidental zooming on iPads
  Promise.race([document.fonts.load('700 40px "Naskh"', 'ب'), wait(2500)]).catch(() => {}).then(YZ.render);
})(window.YZ);

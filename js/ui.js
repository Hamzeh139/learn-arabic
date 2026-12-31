/* Shared pieces: saving, moving between screens, buttons, confetti, rewards. */
(function (YZ) {
  'use strict';
  const { WORDS, LETTERS, PHRASES } = YZ.data;

  /* ---------- saved progress: one set for each player, and it never leaves this device ---------- */
  const KEY = 'yalla-zaatar-1', WHO = 'yalla-zaatar-players', memory = {};
  const fresh = () => ({ dates: 0, letters: {}, owned: [], wear: {}, best: {}, en: true, sfx: true });
  // If the browser refuses to save (private mode), it is still remembered until the page closes
  function read(key, other) { let v = memory[key]; try { v = localStorage.getItem(key) || v; } catch (e) { /* not allowed */ } try { return JSON.parse(v) || other; } catch (e) { return other; } }
  function write(key, v) { memory[key] = JSON.stringify(v); try { localStorage.setItem(key, memory[key]); } catch (e) { /* not allowed */ } }
  function forget(key) { delete memory[key]; try { localStorage.removeItem(key); } catch (e) { /* not allowed */ } }
  const who = read(WHO, { list: [], now: '' });
  const slot = id => id ? KEY + '-' + id : KEY; // plain KEY: progress from before the game knew its players
  const state = Object.assign(fresh(), read(slot(who.now), {}));
  const become = s => { for (const k in state) delete state[k]; Object.assign(state, fresh(), s); };
  YZ.state = state;
  YZ.save = () => write(slot(who.now), state);
  YZ.reset = () => { become({ en: state.en, sfx: state.sfx }); YZ.save(); };
  const players = {
    list: () => who.list,
    now: () => who.list.find(p => p.id === who.now) || null,
    saved: id => id === who.now ? state : Object.assign(fresh(), read(slot(id), {})),
    use(id) { who.now = id; players.now().seen = Date.now(); write(WHO, who); become(read(slot(id), {})); },
    // The first player keeps whatever was collected before. Everyone after starts fresh, with the same settings.
    add(name, pic) {
      const id = Date.now().toString(36), start = who.list.length ? { en: state.en, sfx: state.sfx } : { ...state };
      who.list.push({ id, name, pic, since: Date.now() }); write(slot(id), start); forget(KEY); players.use(id);
      // Ask an iPad or iPhone to hold on to it. Other browsers would show a question, so they are left alone.
      if ('standalone' in navigator && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    },
    rename(id, name) { who.list.find(p => p.id === id).name = name; write(WHO, who); },
    remove(id) { who.list = who.list.filter(p => p.id !== id); if (who.now === id) { become({ en: state.en, sfx: state.sfx }); who.now = ''; } write(WHO, who); forget(slot(id)); },
  };
  YZ.players = players;

  /* ---------- small helpers ---------- */
  function h(tag, props, ...kids) {
    const [name, ...cls] = tag.split('.');
    const el = document.createElement(name || 'div');
    if (cls.length) el.className = cls.join(' ');
    for (const k in props || {}) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') for (const s in v) s.startsWith('--') ? el.style.setProperty(s, v[s]) : (el.style[s] = v[s]);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(3)) if (c != null && c !== false) el.append(c.el || c);
    if (name === 'button' && !el.type) el.type = 'button';
    return el;
  }
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const bare = s => s.replace(/[\u064b-\u0652\u0670]/g, '');

  const word = id => { const [ar, tr, en, pic, o] = WORDS[id]; return { id, ar, tr, en, pic, o: o || {} }; };
  const letter = id => { const l = LETTERS.find(x => x[0] === id); return l && { id: l[0], ch: l[1], name: l[2], tr: l[3], hint: l[4], words: l[5], i: LETTERS.indexOf(l) }; };
  const HUES = ['#E5383B', '#F2711C', '#1FA35B', '#2A7DE1', '#8347C9', '#D6336C', '#0E9AA7'];
  const hue = i => HUES[i % HUES.length];

  const ICON = {
    home: '<path d="M4 15L16 4l12 11v13H20v-8h-8v8H4z"/>',
    back: '<path d="M11 5l12 11-12 11" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    ear: '<path d="M4 12v8h6l8 7V5l-8 7z"/><path d="M22 11q4 5 0 10M26 7q7 9 0 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    gear: '<path d="M13 3h6l1 4 3 1.500 4-1 3 5-3 3v3l3 3-3 5-4-1-3 1.500-1 4h-6l-1-4-3-1.500-4 1-3-5 3-3v-3l-3-3 3-5 4 1 3-1.500z"/><circle cx="16" cy="16.500" r="4.500" fill="var(--paper)"/>',
    again: '<path d="M26 16a10 10 0 1 1-3-7M24 3v7h-7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    pen: '<path d="M5 27l2-8L21 5l6 6-14 14z"/>',
    ok: '<path d="M6 17l7 7L26 9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const icon = n => h('span.ico', { html: `<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${ICON[n]}</svg>` });
  const dateIcon = () => h('span.date', { html: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 5q9 1 9 13T16 30 7 18 16 5z" fill="#8A3F12"/><path d="M12 11q-3 6 0 13" stroke="#D98A4A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M11 6q5-4 10 0l-2 3h-6z" fill="#D9A400"/><path d="M16 5V1" stroke="#6B4022" stroke-width="3" stroke-linecap="round"/></svg>' });

  // The picture for a word: an emoji, a splat of paint, or a number with dates to count
  function picture(w) {
    if (w.o.color) return h('span.pic.splat', { html: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8q14-8 18 8 18-6 16 12 14 6 4 20 12 12-4 20 0 18-18 14-10 14-22 2-16 12-22-4-18 0-12-18Q-4 54 10 42 2 24 22 24 26 4 50 8z" fill="${w.pic}" stroke="rgba(43,36,48,.18)" stroke-width="3"/><circle cx="90" cy="88" r="5" fill="${w.pic}"/><circle cx="8" cy="86" r="4" fill="${w.pic}"/><path d="M30 30q8-10 18-8" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".55"/></svg>` });
    if (w.o.num) return h('span.pic.numeral', null, h('b', null, arNum(w.pic)), h('span.count', null, Array.from({ length: w.pic }, dateIcon)));
    return h('span.pic', { 'aria-hidden': 'true' }, w.pic);
  }
  const en = t => h('span.en', { dir: 'ltr', lang: 'en' }, t);

  // Arabic letter in the shape it has inside a word
  const J = '\u200d';
  const joins = ch => !YZ.data.SHY.includes(ch) && !'أإآؤءةى'.includes(ch);
  function shaped(chars, i) {
    const before = i > 0 && joins(chars[i - 1]), after = i < chars.length - 1 && joins(chars[i]);
    return (before ? J : '') + chars[i] + (after ? J : '');
  }

  /* ---------- screens ---------- */
  const routes = {};
  let leave = null;
  const app = () => document.getElementById('app');
  function render() {
    const [name = '', arg = ''] = location.hash.replace(/^#\/?/, '').split('/');
    YZ.voice.stop();
    if (leave) { leave(); leave = null; }
    document.querySelectorAll('.overlay').forEach(o => o.remove());
    if (!YZ.started && name !== '') { YZ.after = location.hash; }
    const r = YZ.started ? (routes[name] || routes.home) : routes.start;
    const root = h('main.screen');
    app().replaceChildren(root);
    document.body.classList.toggle('no-en', !state.en);
    const live = { on: true };
    leave = () => { live.on = false; if (root.cleanup) root.cleanup(); };
    root.live = live;
    r(root, arg);
    scrollTo(0, 0);
  }
  const go = path => { const t = '#/' + path; if (location.hash === t) render(); else location.hash = t; };
  addEventListener('hashchange', render);

  function scene(name) { document.body.dataset.scene = name; }

  function bar(root, { ar = '', enT = '', back = 'home', right }) {
    const b = h('header.bar', null,
      h('button.round', { 'aria-label': back === 'home' ? 'Home' : 'Back', onclick: () => { YZ.sfx('tap'); go(back); } }, icon(back === 'home' ? 'home' : 'back')),
      h('div.title', null, h('strong', null, ar), enT && en(enT)),
      right || purse());
    root.append(b);
    return b;
  }
  const purse = () => h('div.purse', { 'aria-label': state.dates + ' dates' }, dateIcon(), h('b', null, arNum(state.dates)));

  // A speech bubble that belongs to Zaatar (or an animal)
  function bubble() {
    const el = h('div.bubble', { 'aria-live': 'polite' });
    return {
      el,
      set(ar, tr, enT) {
        el.replaceChildren(...[ar && h('div.ar', { lang: 'ar' }, ar), (tr || enT) && h('div.sub', { dir: 'ltr' }, tr && h('i', null, tr), enT && en(enT))].filter(Boolean));
        el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      },
      phrase(id) { this.set(PHRASES[id][0], '', PHRASES[id][1]); },
      clear() { el.replaceChildren(); },
    };
  }

  /* ---------- fun ---------- */
  function confetti(n = 70) {
    if (calm()) return;
    const c = h('div.confetti', { 'aria-hidden': 'true' });
    for (let i = 0; i < n; i++) c.append(h('i', { style: { left: rnd(100) + '%', background: pick(HUES.concat('#FFD023')), animationDelay: Math.random() * 0.5 + 's', animationDuration: 1.8 + Math.random() * 1.6 + 's', '--x': rnd(160) - 80 + 'px', '--r': rnd(900) - 450 + 'deg', borderRadius: rnd(2) ? '50%' : '3px' } }));
    document.body.append(c); setTimeout(() => c.remove(), 4200);
  }
  function burst(x, y, bits = ['⭐', '✨'], n = 8) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28, s = h('span.bit', { 'aria-hidden': 'true', style: { left: x + 'px', top: y + 'px' } }, pick(bits));
      document.body.append(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * 95}px), calc(-50% + ${Math.sin(a) * 95}px)) scale(1.1) rotate(${rnd(200) - 100}deg)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  // Move a copy of an element to a point on screen
  async function fly(el, to, { ms = 420, spin = 0, end = 0.25, lift = 90 } = {}) {
    const r = el.getBoundingClientRect(), c = el.cloneNode(true);
    c.classList.add('flying');
    Object.assign(c.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(c);
    const dx = to[0] - r.left - r.width / 2, dy = to[1] - r.top - r.height / 2;
    await c.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - lift}px) scale(1.05) rotate(${spin / 2}deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${end}) rotate(${spin}deg)` }], { duration: calm() ? 1 : ms, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    c.remove();
  }

  const CHEERS = ['y_bravo', 'y_great', 'y_super', 'y_wow', 'y_masha'];

  function earn(n) {
    state.dates += n; YZ.save();
    document.querySelectorAll('.purse b').forEach(b => { b.textContent = arNum(state.dates); b.parentNode.classList.remove('bump'); void b.offsetWidth; b.parentNode.classList.add('bump'); });
  }

  /* The party at the end of a lesson or game */
  function party({ dates = 3, sticker, again, next, nextLabel = ['التَّالِي', 'Next'], back = 'home' }) {
    earn(dates);
    const z = YZ.camel(); z.mood('dance');
    const b = bubble();
    const btn = (cls, label, sub, fn) => h('button.big.' + cls, { onclick: () => { YZ.sfx('tap'); o.remove(); fn(); } }, h('strong', null, label), en(sub));
    const o = h('div.overlay', { role: 'dialog', 'aria-label': 'Well done' },
      h('div.party', null,
        h('div.party-zaatar', null, b, z),
        h('div.loot', null,
          Array.from({ length: dates }, (_, i) => h('span.drop', { style: { animationDelay: 0.25 + i * 0.16 + 's' } }, dateIcon())),
          sticker && h('span.sticker.drop', { style: { animationDelay: 0.25 + dates * 0.16 + 's' } }, sticker)),
        h('div.row', null,
          next && btn('go', nextLabel[0], nextLabel[1], next),
          again && btn('soft', 'مَرَّةً أُخْرَى', 'Again', again),
          btn('soft', 'رُجُوع', 'Back', () => go(back)))));
    document.body.append(o);
    confetti(); YZ.sfx('win');
    Array.from({ length: dates }, (_, i) => setTimeout(() => YZ.sfx('coin'), 1700 + i * 160));
    const line = Math.random() < 0.3 ? 'w_thanks' : pick(CHEERS.concat('y_mabruk'));
    b.phrase(line);
    YZ.voice.say(1500, 'p/' + line, { who: z });
    o.querySelector('button').focus({ preventScroll: true });
  }

  Object.assign(YZ, { h, rnd, pick, shuffle, wait, calm, arNum, bare, word, letter, hue, icon, dateIcon, picture, en, shaped, joins, routes, render, go, scene, bar, purse, bubble, confetti, burst, centre, fly, CHEERS, earn, party });
})(window.YZ);

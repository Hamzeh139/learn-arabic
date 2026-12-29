/* Zaatar the camel, drawn in code so he can blink, chew, talk, sulk and wear hats. */
(function (YZ) {
  'use strict';

  // Everything he can wear. slot = where it goes, price = dates. Coordinates match the camel drawing.
  const ITEMS = [
    { id: 'fez', slot: 'head', price: 5, en: 'Fez', svg: '<path d="M262 48l10-46h52l10 46q-36 12-72 0z" fill="#C8232C"/><path d="M272 2h52l1 6q-27 8-54 0z" fill="#E5484D"/><path d="M298 3q30-4 34 26" fill="none" stroke="#2B2430" stroke-width="3"/><path d="M328 27h9l2 16h-13z" fill="#2B2430"/>' },
    { id: 'party', slot: 'head', price: 5, en: 'Party hat', svg: '<path d="M264 48L298-26l34 74q-34 12-68 0z" fill="#8347C9"/><path d="M274 26l47 0-6-14h-35zM288-4h20l-10-22z" fill="#FFD023"/><circle cx="298" cy="-28" r="10" fill="#FF7EB6"/>' },
    { id: 'chef', slot: 'head', price: 10, en: 'Chef hat', svg: '<path d="M268 46V22q-26-4-20-26 6-20 28-14 8-18 24-16 18 0 22 16 24-6 28 14 4 22-22 26v24q-30 10-60 0z" fill="#fff" stroke="#D9D2C5" stroke-width="3"/><path d="M268 34q30 10 60 0v12q-30 10-60 0z" fill="#EFE8DA"/>' },
    { id: 'melon', slot: 'head', price: 12, en: 'Watermelon helmet', svg: '<path d="M240 52q0-66 58-66t58 66q-58 18-116 0z" fill="#1FA35B"/><path d="M262 57q-2-46 18-69M298 60V-14M334 57q2-46-18-69" fill="none" stroke="#0F6B3A" stroke-width="7"/><path d="M240 52q58 18 116 0l2 8q-60 18-120 0z" fill="#FFF6E0"/>' },
    { id: 'crown', slot: 'head', price: 20, en: 'Crown', svg: '<path d="M256 48l-8-50 24 22 26-34 26 34 24-22-8 50q-42 12-84 0z" fill="#FFC83D" stroke="#D98E04" stroke-width="3" stroke-linejoin="round"/><circle cx="298" cy="32" r="7" fill="#E5383B"/><circle cx="274" cy="31" r="5" fill="#2A7DE1"/><circle cx="322" cy="31" r="5" fill="#2A7DE1"/>' },
    { id: 'duckhat', slot: 'head', price: 25, en: 'A duck. On his head.', svg: '<ellipse cx="292" cy="24" rx="42" ry="24" fill="#FFD023"/><circle cx="326" cy="-6" r="20" fill="#FFD023"/><path d="M342-10q22 2 22 8t-24 8z" fill="#FF8A1F"/><circle cx="331" cy="-10" r="4" fill="#2B2430"/><path d="M272 20q20 20 42 0" fill="none" stroke="#E0A800" stroke-width="5" stroke-linecap="round"/><path d="M252 14l-16-12 4 20z" fill="#FFD023"/>' },
    { id: 'shades', slot: 'eyes', price: 8, en: 'Cool sunglasses', svg: '<path d="M240 92h50q4 34-24 34-26 0-26-34zM306 92h50q0 34-26 34-28 0-24-34z" fill="#1B1722"/><path d="M288 97q10-7 20 0" fill="none" stroke="#1B1722" stroke-width="7"/><path d="M249 99l12 0-9 15zM315 99h12l-9 15z" fill="#fff" opacity=".35"/>' },
    { id: 'stars', slot: 'eyes', price: 12, en: 'Star glasses', svg: '<path d="M265 76l9 20 22 2-17 14 6 21-20-12-20 12 6-21-17-14 22-2zM331 76l9 20 22 2-17 14 6 21-20-12-20 12 6-21-17-14 22-2z" fill="#FF7EB6" fill-opacity=".72" stroke="#D6336C" stroke-width="4" stroke-linejoin="round"/>' },
    { id: 'mustache', slot: 'face', price: 10, en: 'Fancy moustache', svg: '<path d="M298 172q-10-14-30-8-14 6-30-8 2 30 30 30 22 0 30-10 8 10 30 10 28 0 30-30-16 14-30 8-20-6-30 8z" fill="#3B2415"/>' },
    { id: 'clown', slot: 'face', price: 8, en: 'Clown nose', svg: '<circle cx="298" cy="148" r="19" fill="#E5383B"/><circle cx="291" cy="141" r="5" fill="#fff" opacity=".7"/>' },
    { id: 'bow', slot: 'neck', price: 6, en: 'Bow tie', svg: '<path d="M282 246l-34-20v40zM282 246l34-20v40z" fill="#2A7DE1" stroke="#1B5CB0" stroke-width="3" stroke-linejoin="round"/><circle cx="282" cy="246" r="9" fill="#FFD023"/>' },
    { id: 'scarf', slot: 'neck', price: 10, en: 'Cosy scarf', svg: '<path d="M242 232q42 22 82-2l3 21q-44 25-88 3z" fill="#E5383B"/><path d="M252 254l-6 54h26l2-46z" fill="#E5383B"/><path d="M249 278l25 3M247 292l25 3M262 240l-3 18M284 243v19M306 238l3 18" stroke="#FFF6E0" stroke-width="5"/>' },
    { id: 'sock', slot: 'feet', price: 15, en: 'THE SOCK', svg: '<path d="M236 366h30v30q16 2 16 12v4h-46z" fill="#FF7EB6"/><path d="M236 376h30M236 389h30" stroke="#fff" stroke-width="5"/>' },
    { id: 'boots', slot: 'feet', price: 25, en: 'Four rain boots', svg: [84, 128, 198, 236].map(x => `<path d="M${x - 1} 368h32v26q18 2 18 14v5h-50z" fill="#FFD023" stroke="#D9A400" stroke-width="3"/>`).join('') },
    { id: 'cape', slot: 'back', price: 30, en: 'Hero cape', svg: '<path d="M246 236Q150 190 40 236q-26 60-34 116 34-16 56 0 28-22 54-2 28-20 52-2 40-50 78-112z" fill="#E5383B"/><path d="M246 236Q150 190 40 236l-6 16q110-44 206-4z" fill="#B81F2C"/>' },
  ];

  let uid = 0;

  /* opts: head (only the head and neck), fur (colour), wear ({slot: id}) */
  function camel(opts = {}) {
    const n = 'c' + (++uid);
    const wear = opts.wear || (YZ.state ? YZ.state.wear : {}) || {};
    const put = slot => {
      const it = ITEMS.find(i => i.id === wear[slot]);
      return it ? `<g class="wear wear-${slot}">${it.svg}</g>` : '';
    };
    const leg = (x, back) => `<g class="leg"><path d="M${x} 300h30l-3 48q5 10 0 18l2 32h-28l2-32q-5-9 0-18z" fill="var(--${back ? 'fur2' : 'fur'})"/><path d="M${x - 3} 396h36q4 16-2 16h-32q-6 0-2-16z" fill="var(--fur3)"/></g>`;
    const eye = (x, side) => `<g class="eye">
        <ellipse cx="${x}" cy="104" rx="22" ry="25" fill="#fff"/>
        <g class="pupil"><circle cx="${x + side * -3}" cy="108" r="12.5" fill="#2B2430"/><circle cx="${x + side * -3 + 4}" cy="102" r="4.5" fill="#fff"/><circle cx="${x + side * -3 - 5}" cy="113" r="2.4" fill="#fff"/></g>
        <path class="lid" d="M${x - 24} 104q0-29 24-29t24 29q-24-9-48 0z" fill="var(--fur2)"/>
        <path class="lash" d="M${x + side * 20} 90l${side * 13}-9M${x + side * 23} 98l${side * 14}-3" stroke="#4A2C17" stroke-width="4" stroke-linecap="round"/>
        <path class="happy" d="M${x - 17} 108q17-24 34 0" fill="none" stroke="#2B2430" stroke-width="7" stroke-linecap="round"/>
      </g>`;
    const box = opts.head ? '188 -44 222 306' : '0 -44 420 468';
    const el = document.createElement('div');
    el.className = 'camel' + (opts.head ? ' camel-head' : '');
    if (opts.fur) paint(el, opts.fur);
    el.innerHTML = `
<svg viewBox="${box}" role="img" aria-label="Zaatar the camel">
  <defs>
    <pattern id="${n}s" width="28" height="28" patternUnits="userSpaceOnUse">
      <rect width="28" height="28" fill="#C8232C"/><path d="M0 14L14 0l14 14-14 14z" fill="#FFF6E0"/><path d="M6 14l8-8 8 8-8 8z" fill="#2B2430"/><path d="M11 14l3-3 3 3-3 3z" fill="#FFB52E"/>
    </pattern>
    <clipPath id="${n}m"><path d="M252 172q46 20 92 0 4 44-46 46-50-2-46-46z"/></clipPath>
  </defs>
  ${opts.head ? '' : `<ellipse class="shadow" cx="190" cy="412" rx="170" ry="12" fill="#5B2E12" opacity=".18"/>`}
  <g class="whole">
    <g class="bodyg">
      <path class="tail" d="M46 238q-34 18-26 62" fill="none" stroke="var(--fur2)" stroke-width="10" stroke-linecap="round"/>
      <path class="tail" d="M20 294l-10 26 12-6 8 8-2-28z" fill="#6B4022"/>
      ${leg(110, true)}${leg(222, true)}
      <path d="M36 262q-2-46 42-54 18-80 66-80t62 76q50 4 76-50l44 20q-2 90-58 120-20 22-118 22-112 0-114-54z" fill="var(--fur)"/>
      <path d="M36 262q-2 0 0 2 8 34 82 38 90 4 150-24-20 38-118 38-112 0-114-54z" fill="var(--fur2)" opacity=".55"/>
      <path class="tuft" d="M124 134q8-20 14-6 6-20 14-2 10-12 12 8" fill="#8A5230"/>
      <path d="M84 206q22-68 60-68t56 66q12 30 8 66-62 14-128 0-4-34 4-64z" fill="url(#${n}s)"/>
      <path d="M80 270q66 14 128 0l0 9q-64 14-128 0z" fill="#FFB52E"/>
      ${[88, 108, 128, 148, 168, 188].map(x => `<path d="M${x} 280v13" stroke="#FFB52E" stroke-width="7" stroke-linecap="round"/>`).join('')}
      ${put('back')}
      ${leg(82)}${leg(196)}
      ${put('feet')}
    </g>
    <g class="headg">
      <path d="M252 330q-30-40-6-104 14-40 10-70h84q2 60-26 112-14 40-62 62z" fill="var(--fur)"/>
      <path d="M314 268q-14 40-62 62-10-12-13-26 48-8 75-36z" fill="var(--fur2)" opacity=".35"/>
      ${put('neck')}
      <g class="skull">
        <g class="ear earL"><path d="M246 72q-42-20-48 2 6 26 48 18z" fill="var(--fur)"/><path d="M240 76q-26-12-32 0 6 12 32 8z" fill="#F4A6A0"/></g>
        <g class="ear earR"><path d="M350 72q42-20 48 2-6 26-48 18z" fill="var(--fur)"/><path d="M356 76q26-12 32 0-6 12-32 8z" fill="#F4A6A0"/></g>
        <g class="jaw">
          <path d="M246 166q52 24 104 0 4 58-52 60-56-2-52-60z" fill="var(--fur2)"/>
          <g clip-path="url(#${n}m)"><rect x="240" y="160" width="120" height="70" fill="#6B1F2E"/><ellipse class="tongue" cx="298" cy="212" rx="28" ry="17" fill="#FF7C8E"/></g>
        </g>
        <path d="M298 40q56 0 58 58 0 16 4 34 6 48-62 48t-62-48q4-18 4-34 2-58 58-58z" fill="var(--fur)"/>
        <path class="teeth" d="M282 174h15v20q-15 4-15-6zM299 174h15v14q0 10-15 6z" fill="#FFFDF4" stroke="#E4DAC3" stroke-width="2"/>
        <path d="M298 116q34 0 52 22 18 44-52 44t-52-44q18-22 52-22z" fill="var(--fur4)"/>
        <ellipse class="nostril" cx="278" cy="142" rx="6" ry="9" fill="#6B4022"/><ellipse class="nostril" cx="318" cy="142" rx="6" ry="9" fill="#6B4022"/>
        <path d="M298 152v12M268 168q30 14 60 0" fill="none" stroke="#8A5230" stroke-width="4" stroke-linecap="round"/>
        <circle class="cheek" cx="248" cy="138" r="12" fill="#FF7C6B" opacity=".45"/><circle class="cheek" cx="348" cy="138" r="12" fill="#FF7C6B" opacity=".45"/>
        ${eye(265, -1)}${eye(331, 1)}
        <path class="brow browL" d="M248 70q14-9 30-3" fill="none" stroke="#6B4022" stroke-width="6" stroke-linecap="round"/><path class="brow browR" d="M348 70q-14-9-30-3" fill="none" stroke="#6B4022" stroke-width="6" stroke-linecap="round"/>
        <path class="hair" d="M268 48q-8-30 14-22 4-24 18-6 14-20 20 4 20-8 10 24-30-14-62 0z" fill="#6B4022"/>
        ${put('face')}${put('eyes')}${put('head')}
      </g>
    </g>
  </g>
</svg>`;

    let timer;
    const api = {
      el,
      /* mood: happy, sad, chew, dizzy, sneeze, dance, sleep, open */
      mood(name, ms) {
        clearTimeout(timer);
        el.dataset.mood = name || '';
        if (name && ms) timer = setTimeout(() => { el.dataset.mood = ''; }, ms);
        return api;
      },
      talk(on) { el.classList.toggle('talking', !!on); },
      paint(c) { paint(el, c); return api; },
      look(x, y) { // eyes follow a point on screen
        const r = el.getBoundingClientRect();
        const dx = x - (r.left + r.width * (opts.head ? 0.5 : 0.71)), dy = y - (r.top + r.height * (opts.head ? 0.48 : 0.32));
        const d = Math.hypot(dx, dy) || 1, m = Math.min(7, d / 30);
        el.style.setProperty('--lx', (dx / d * m).toFixed(1) + 'px');
        el.style.setProperty('--ly', (dy / d * m).toFixed(1) + 'px');
      },
    };
    return api;
  }

  function mix(hex, to, k) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const a = p(hex), b = p(to);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }
  function paint(el, c) {
    const set = (k, v) => c ? el.style.setProperty(k, v) : el.style.removeProperty(k);
    set('--fur', c); set('--fur2', c && mix(c, '#2B1A10', 0.2)); set('--fur3', c && mix(c, '#2B1A10', 0.5)); set('--fur4', c && mix(c, '#FFFFFF', 0.45));
  }

  Object.assign(YZ, { camel, ITEMS });
})(window.YZ);

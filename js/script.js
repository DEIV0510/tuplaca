/* =========================================================
   TU PLACA VEHICULAR — interactions
   ========================================================= */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = 'https://wa.me/573218890898';

  /* ---------------- PLATE SVG GENERATOR ---------------- */
  let plateUID = 0;
  function plateInner(text, top, kind, uid) {
    const green = kind === 'green';
    const white = kind === 'white';
    let face1 = '#f7ca22', face2 = '#e0a300', ink = '#181206';
    if (green) { face1 = '#28bd68'; face2 = '#0e7a40'; ink = '#f4fff8'; }
    if (white) { face1 = '#f6f6f1'; face2 = '#d7d8d0'; ink = '#181307'; }
    const parts = String(text).split(' ');
    const left = parts[0] || '';
    const right = parts.slice(1).join(' ');
    const maxLen = Math.max(left.length, right.length);
    const fs = maxLen >= 5 ? 48 : maxLen >= 4 ? 55 : 62;
    const seg = (x, anchor, str) =>
      `<text x="${x}" y="139" text-anchor="${anchor}" font-family="Archivo Black,Inter,sans-serif" font-size="${fs}" fill="rgba(255,255,255,.45)">${str}</text>` +
      `<text x="${x}" y="142" text-anchor="${anchor}" font-family="Archivo Black,Inter,sans-serif" font-size="${fs}" fill="${ink}">${str}</text>`;
    const screw = (cx, cy) =>
      `<circle cx="${cx}" cy="${cy}" r="9" fill="#0c0d10"/><circle cx="${cx}" cy="${cy}" r="6" fill="url(#${uid}s)"/>`;
    return `
      <defs>
        <linearGradient id="${uid}f" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${face1}"/><stop offset="1" stop-color="${face2}"/>
        </linearGradient>
        <linearGradient id="${uid}fr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#41454f"/><stop offset=".5" stop-color="#14161c"/><stop offset="1" stop-color="#30333c"/>
        </linearGradient>
        <radialGradient id="${uid}s" cx="40%" cy="35%" r="70%">
          <stop offset="0" stop-color="#9aa3af"/><stop offset="1" stop-color="#41454d"/>
        </radialGradient>
      </defs>
      <rect x="3" y="3" width="394" height="194" rx="22" fill="url(#${uid}fr)" stroke="#070809" stroke-width="2.5"/>
      <rect x="13" y="13" width="374" height="174" rx="15" fill="url(#${uid}f)"/>
      <path d="M13 13 H387 V70 Q200 100 13 62 Z" fill="#ffffff" opacity="0.16"/>
      <rect x="146" y="24" width="7" height="14" fill="#ffd200"/>
      <rect x="153" y="24" width="7" height="14" fill="#0b3aa0"/>
      <rect x="160" y="24" width="7" height="14" fill="#d9202f"/>
      <text x="210" y="36" text-anchor="middle" font-family="Oswald,sans-serif" font-weight="600" font-size="19" letter-spacing="3" fill="${ink}">${top}</text>
      ${screw(40, 40)}${screw(360, 40)}${screw(40, 160)}${screw(360, 160)}
      ${seg(178, 'end', left)}
      <circle cx="200" cy="116" r="16" fill="${ink}"/>
      <circle cx="200" cy="116" r="11" fill="${face1}"/>
      <circle cx="200" cy="116" r="3.5" fill="${ink}"/>
      ${seg(222, 'start', right)}
    `;
  }
  function plateSVG(opts) {
    const o = typeof opts === 'string' ? JSON.parse(opts) : opts;
    const uid = 'pl' + (plateUID++);
    if (o.type === 'pair') {
      const a = 'pa' + (plateUID++), b = 'pb' + (plateUID++);
      return `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Juego de dos placas">
        <g transform="translate(78,2) scale(.78) rotate(-6 200 100)">${plateInner(o.text, o.city, 'car', a)}</g>
        <g transform="translate(6,92) scale(.86) rotate(3 200 100)">${plateInner(o.text, o.city, 'car', b)}</g>
      </svg>`;
    }
    return `<svg viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placa ${o.text}">${plateInner(o.text, o.city, o.type, uid)}</svg>`;
  }
  // inject all data-plate containers
  $$('[data-plate]').forEach(el => { el.innerHTML = plateSVG(el.getAttribute('data-plate')); });

  /* ---------------- PRELOADER ---------------- */
  (function preloader() {
    const pre = $('#preloader');
    if (!pre) return;
    const fill = $('.preloader__fill'), pct = $('.preloader__pct');
    let p = 0, done = false;
    const tick = () => {
      if (done) return;
      p += Math.max(1, (92 - p) * 0.06);
      if (p > 92) p = 92;
      if (fill) fill.style.width = p + '%';
      if (pct) pct.textContent = Math.round(p) + '%';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const finish = () => {
      done = true;
      if (fill) fill.style.width = '100%';
      if (pct) pct.textContent = '100%';
      setTimeout(() => {
        pre.classList.add('done');
        document.body.style.overflow = '';
      }, 380);
    };
    const start = Date.now();
    window.addEventListener('load', () => {
      const wait = Math.max(0, 900 - (Date.now() - start));
      setTimeout(finish, wait);
    });
    // safety
    setTimeout(finish, 4500);
  })();

  /* ---------------- HEADER + MOBILE NAV ---------------- */
  const header = $('#siteHeader');
  const onScrollHeader = () => header && header.classList.toggle('scrolled', window.scrollY > 30);
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  const burger = $('#hamburger'), nav = $('#nav'), scrim = $('#navScrim');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    scrim.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger && burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  scrim && scrim.addEventListener('click', () => setMenu(false));
  $$('.nav__link, .nav__cta', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- ACTIVE NAV (scrollspy) ---------------- */
  const navLinks = $$('.nav__link');
  const linkFor = id => navLinks.find(a => a.getAttribute('href') === '#' + id);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          const l = linkFor(en.target.id);
          l && l.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  /* ---------------- REVEAL ON SCROLL ---------------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));
  } else {
    $$('[data-reveal]').forEach(el => el.classList.add('in'));
  }

  /* ---------------- COUNTERS ---------------- */
  function animateCount(el) {
    const target = parseFloat(el.getAttribute('data-counter')) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const dur = 1500; let t0 = null;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const k = Math.min(1, (ts - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { animateCount(en.target); obs.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$('[data-counter]').forEach(el => co.observe(el));
  } else {
    $$('[data-counter]').forEach(animateCount);
  }

  /* ---------------- 3D TILT ---------------- */
  const canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (canHover && !reduceMotion) {
    $$('[data-tilt]').forEach(card => {
      const max = 9;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        const ry = (px - 0.5) * 2 * max, rx = (0.5 - py) * 2 * max;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty('--mx', (px * 100) + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------------- HERO PARALLAX ---------------- */
  const hero = $('#inicio');
  if (hero && canHover && !reduceMotion) {
    const layers = $$('[data-parallax]', hero);
    hero.addEventListener('pointermove', e => {
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx, dy = (e.clientY - cy) / cy;
      layers.forEach(l => {
        const f = parseFloat(l.getAttribute('data-parallax')) || 0.1;
        l.style.transform = `translate(${dx * f * 60}px, ${dy * f * 60}px)`;
      });
    });
  }

  /* ---------------- HERO PARTICLES ---------------- */
  (function particles() {
    const cv = $('#particles');
    if (!cv || reduceMotion) return;
    const ctx = cv.getContext('2d');
    let w, h, parts = [], raf;
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    function resize() {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * DPR; cv.height = h * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const count = Math.round(Math.min(70, w / 22));
      parts = Array.from({ length: count }, () => spawn());
    }
    function spawn() {
      return {
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 2 + 0.6,
        vy: -(Math.random() * 0.5 + 0.15),
        vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.5 + 0.15
      };
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,${60 + Math.random() * 20 | 0},70,${p.a})`;
        ctx.shadowColor = 'rgba(255,42,57,.8)'; ctx.shadowBlur = 8;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }
    resize(); draw();
    window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); draw(); });
  })();

  /* ---------------- GALLERY + LIGHTBOX ---------------- */
  (function gallery() {
    const wrap = $('#gallery');
    if (!wrap) return;
    const items = [
      { kind: 'img', src: 'assets/placa-real.webp', badge: 'Trabajo real', cap: 'Duplicado por deterioro' },
      { kind: 'plate', plate: { type: 'car', text: 'ABC 123', city: 'COLOMBIA' }, cap: 'Carro particular' },
      { kind: 'img', src: 'assets/placa-moto.webp', badge: 'Real', cap: 'Placa de moto' },
      { kind: 'plate', plate: { type: 'green', text: 'R 12345', city: 'REMOLQUE' }, cap: 'Remolque · placa verde' },
      { kind: 'plate', plate: { type: 'white', text: 'SSS 999', city: 'PÚBLICO' }, cap: 'Servicio público' },
      { kind: 'img', src: 'assets/placa-nueva.webp', badge: 'Calidad', cap: 'Acabado profesional' },
      { kind: 'plate', plate: { type: 'moto', text: 'XYZ 45F', city: 'COLOMBIA' }, cap: 'Placa de moto' }
    ];
    const zoomIc = '<span class="zoom"><svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></span>';
    wrap.innerHTML = items.map((it, i) => {
      const inner = it.kind === 'img'
        ? `<img src="${it.src}" alt="${it.cap}" loading="lazy" width="800" height="600">`
        : `<div class="g-plate">${plateSVG(it.plate)}</div>`;
      const badge = it.badge ? `<span class="g-badge">${it.badge}</span>` : '';
      return `<button class="g-item reveal" data-reveal data-i="${i}" aria-label="Ver ${it.cap}">
        ${badge}${inner}
        <span class="g-item__cap"><b>${it.cap}</b>${zoomIc}</span>
      </button>`;
    }).join('');

    // re-observe new reveal nodes
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io2 = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: 0.1 });
      $$('.g-item', wrap).forEach(el => io2.observe(el));
    } else { $$('.g-item', wrap).forEach(el => el.classList.add('in')); }

    const lb = $('#lightbox'), lbContent = $('#lbContent'), lbClose = $('#lbClose');
    const open = (it) => {
      lbContent.innerHTML = it.kind === 'img'
        ? `<img src="${it.src}" alt="${it.cap}">`
        : `<div class="g-plate">${plateSVG(it.plate)}</div>`;
      lb.hidden = false; document.body.style.overflow = 'hidden';
    };
    const close = () => { lb.hidden = true; lbContent.innerHTML = ''; document.body.style.overflow = ''; };
    wrap.addEventListener('click', e => {
      const btn = e.target.closest('.g-item'); if (!btn) return;
      open(items[+btn.dataset.i]);
    });
    lbClose.addEventListener('click', close);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  })();

  /* ---------------- TESTIMONIALS CAROUSEL ---------------- */
  (function carousel() {
    const track = $('#tTrack'); if (!track) return;
    const slides = $$('.tcard', track);
    const dotsWrap = $('#tDots');
    let i = 0, timer;
    slides.forEach((_, k) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Testimonio ' + (k + 1));
      b.addEventListener('click', () => { go(k); reset(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$('button', dotsWrap);
    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translateX(${-i * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle('active', k === i));
    }
    function reset() { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => go(i + 1), 5500); }
    $('#tNext').addEventListener('click', () => { go(i + 1); reset(); });
    $('#tPrev').addEventListener('click', () => { go(i - 1); reset(); });
    // swipe
    let sx = 0;
    track.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    track.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) { go(i + (dx < 0 ? 1 : -1)); reset(); }
    }, { passive: true });
    go(0); reset();
  })();

  /* ---------------- COBERTURA MAP PINS ---------------- */
  (function coverage() {
    const g = $('#coPins'); if (!g) return;
    const SVGNS = 'http://www.w3.org/2000/svg';
    const cities = [
      { n: 'Ibagué', x: 470, y: 560, hq: true },
      { n: 'Bogotá', x: 523, y: 560 },
      { n: 'Medellín', x: 452, y: 470 },
      { n: 'Cali', x: 408, y: 628 },
      { n: 'Barranquilla', x: 498, y: 232 },
      { n: 'Cartagena', x: 455, y: 258 },
      { n: 'Bucaramanga', x: 572, y: 432 },
      { n: 'Cúcuta', x: 612, y: 405 },
      { n: 'Villavicencio', x: 562, y: 588 },
      { n: 'Pasto', x: 388, y: 700 }
    ];
    const hq = cities[0];
    const make = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    // routes from HQ
    cities.slice(1, 7).forEach(c => {
      g.appendChild(make('path', { class: 'co-route', d: `M${hq.x} ${hq.y} L${c.x} ${c.y}` }));
    });
    // pins
    cities.forEach(c => {
      const grp = make('g', { class: 'co-pin' + (c.hq ? ' co-pin--hq' : '') });
      if (c.hq) grp.appendChild(make('circle', { class: 'co-pin__ring co-pulse', cx: c.x, cy: c.y, r: 6 }));
      grp.appendChild(make('circle', { class: 'co-pin__ring', cx: c.x, cy: c.y, r: c.hq ? 11 : 8, opacity: c.hq ? 1 : .6 }));
      grp.appendChild(make('circle', { class: 'co-pin__dot', cx: c.x, cy: c.y, r: c.hq ? 5.5 : 4 }));
      const label = c.hq
        ? make('text', { x: c.x, y: c.y - 30, 'text-anchor': 'middle', fill: '#ffffff', 'font-family': 'Oswald,sans-serif', 'font-size': 22, 'font-weight': 600 })
        : make('text', { x: c.x + (c.x > 512 ? 14 : -14), y: c.y + 4, 'text-anchor': c.x > 512 ? 'start' : 'end', fill: '#cdd3da', 'font-family': 'Oswald,sans-serif', 'font-size': 18, 'font-weight': 500 });
      label.textContent = c.n;
      grp.appendChild(label);
      g.appendChild(grp);
    });
  })();

  /* ---------------- QUOTE FORM -> WHATSAPP ---------------- */
  (function quote() {
    const form = $('#quoteForm'); if (!form) return;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(form);
      const servicio = f.get('servicio') || '';
      const nombre = (f.get('nombre') || '').trim();
      const placa = (f.get('placa') || '').trim();
      const ciudad = (f.get('ciudad') || '').trim();
      let msg = `Hola TU PLACA VEHICULAR, quiero solicitar un duplicado.%0A%0A`;
      msg += `*Servicio:* ${servicio}%0A`;
      if (nombre) msg += `*Nombre:* ${nombre}%0A`;
      if (placa) msg += `*Placa actual:* ${placa}%0A`;
      if (ciudad) msg += `*Ciudad de envío:* ${ciudad}`;
      window.open(`${WA}?text=${msg}`, '_blank', 'noopener');
    });
  })();

  /* ---------------- SPLIT-FLAP PLATE GENERATOR ---------------- */
  (function flapPlate() {
    const root = $('#flapPlate'); if (!root) return;
    const flaps = $$('.flap', root); if (!flaps.length) return;
    const targets = ['ABC123', 'FCB51E', 'XYZ45F', 'TPV007', 'MMC88B'];
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    let ti = 0;
    if (reduceMotion) { flaps.forEach((f, i) => f.textContent = targets[0][i] || ''); return; }
    function roll() {
      const t = targets[ti % targets.length]; ti++;
      flaps.forEach((f, i) => {
        f.classList.add('rolling');
        const dur = 650 + i * 170 + Math.random() * 220;
        const iv = setInterval(() => { f.textContent = charset[Math.floor(Math.random() * charset.length)]; }, 70);
        setTimeout(() => { clearInterval(iv); f.classList.remove('rolling'); f.textContent = t[i] || ''; }, dur);
      });
      setTimeout(roll, 3800);
    }
    roll();
  })();

  /* ---------------- BACK TO TOP + YEAR ---------------- */
  const toTop = $('#toTop');
  window.addEventListener('scroll', () => toTop && toTop.classList.toggle('show', window.scrollY > 700), { passive: true });
  toTop && toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  const yEl = $('#year'); if (yEl) yEl.textContent = new Date().getFullYear();
})();

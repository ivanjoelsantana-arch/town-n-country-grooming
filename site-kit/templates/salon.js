/* salon.js : loader, scroll scenes, review carousel. Runs after gsap, lenis and the kit engine. */
(() => {
  const D = document, root = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const small = () => innerWidth <= 900, touch = root.classList.contains('touch');   // touch: set in the page head for iPads and phones, which keep Safari's own scrolling
  // on touch screens the toolbar sliding away fires resize too: only a new width is a real resize
  const onSize = fn => { let w = innerWidth; addEventListener('resize', () => { if (touch && innerWidth === w) return; w = innerWidth; fn(); }); };
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, seg = (p, a, b) => cl((p - a) / (b - a)), io3 = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, sm = t => t * t * (3 - 2 * t);
  const lenis = window.__lenis || null;

  /* ---- headings: wrap words so each can rise from behind a mask ---- */
  $$('[data-rise]').forEach(h => {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const f = D.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) return f.append(' ');
        const w = D.createElement('span'), s = D.createElement('span'); w.className = 'w'; w.ariaHidden = 'true'; w.style.setProperty('--i', i++); s.textContent = t; w.append(s); f.append(w); }); c.replaceWith(f); }
      else if (c.nodeType === 1) walk(c); });
    walk(h);
  });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .12 });
  $$('[data-rise],.big').forEach(n => seen.observe(n));

  /* ---- anchors ---- */
  $$('a[href^="#"]').filter(a => !a.closest('.nv')).forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
    const y = t.id === 'hero' ? 0 : t.getBoundingClientRect().top + scrollY; if (lenis) lenis.scrollTo(y, { duration: 1.5, easing: io3 }); else scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }));

  /* ---- scroll scenes: one loop, only the scene on screen does work. Sizes are measured once, never while scrolling ---- */
  const hero = $('#hero'), pin = $('.pin', hero), prog = $('.sprog'), scenes = [], ticks = [], scene = (el, fn) => { if (el) scenes.push({ el, fn, on: null, t: 0, h: 0 }); };
  let V = innerHeight, docH = 1, dirty = true, sy = scrollY, lt = 0; const kick = () => { dirty = true; }, fits = [];
  const measure = () => { V = pin.clientHeight || innerHeight; docH = Math.max(1, root.scrollHeight - V); fits.forEach(f => f()); scenes.forEach(s => { s.t = s.el.offsetTop; s.h = s.el.offsetHeight; }); kick(); };
  const frame = y => { scenes.forEach(s => { const on = y + V > s.t - 80 && y < s.t + s.h + 80; if (on || s.on || s.on === null) s.fn(cl((y - s.t) / Math.max(1, s.h - V)), y - s.t, on); s.on = on; }); if (prog) prog.style.transform = `scaleX(${cl(y / docH)})`; };
  addEventListener('scroll', kick, { passive: true }); onSize(measure); addEventListener('load', measure); if (window.ResizeObserver) new ResizeObserver(measure).observe(D.body);

  /* ---- hero: the mirror opens until you are standing in front of him.
     Only clip-path, transform and opacity change, so the photo is painted once and the graphics chip does the rest ---- */
  const slot = $('#slot'), mirror = $('#mirror'), edge = $('.m-edge', mirror), shade = $('.m-shadow', mirror), glass = $('.glass', mirror), photo = $('img', glass), dim = $('.dim', glass), cap = $('#hero-cap'), copy = $('.hero-copy');
  const H = { intro: 0 }, M = {}, IW = 2000, IH = 2016;
  fits.push(() => { const s = slot.getBoundingClientRect(), o = pin.getBoundingClientRect(), W = pin.clientWidth, h = pin.clientHeight, k = Math.max(W / IW, h / IH);
    Object.assign(M, { W, h, x: s.left - o.left, y: s.top - o.top, w: s.width, sh: s.height, k, f: small() ? 10 : 15, py: small() ? .1 : .14 });
    photo.style.width = IW * k + 'px'; photo.style.height = IH * k + 'px'; shade.style.cssText = `left:${M.x}px;top:${M.y}px;width:${M.w}px;height:${M.sh}px;border-radius:${M.w/2-1}px ${M.w/2-1}px 6px 6px`; });
  const inset = (x, y, w, h, r, b) => `inset(${y.toFixed(2)}px ${(M.W - x - w).toFixed(2)}px ${(M.h - y - h).toFixed(2)}px ${x.toFixed(2)}px round ${r.toFixed(2)}px ${r.toFixed(2)}px ${b.toFixed(2)}px ${b.toFixed(2)}px)`;
  const setMirror = p => { const q = io3(p), x = mix(M.x, 0, q), y = mix(M.y, 0, q), w = mix(M.w, M.W, q), h = mix(M.sh, M.h, q), f = M.f * (1 - q), r = (w / 2) * (1 - q) ** 1.15, open = q > .9995;
    const gx = x + f, gy = y + f, gw = w - 2 * f, gh = h - 2 * f, k = Math.max(gw / IW, gh / IH);
    edge.style.visibility = shade.style.visibility = open ? 'hidden' : 'visible'; glass.style.clipPath = open ? 'none' : inset(gx, gy, gw, gh, Math.max(0, r - f), 2 * (1 - q));
    if (!open) { edge.style.clipPath = inset(x, y, w, h, r, 6 * (1 - q)); shade.style.transform = `translate3d(${x - M.x}px,${y - M.y}px,0) scale(${w / M.w},${h / M.sh})`; shade.style.opacity = 1 - seg(q, .3, .85); }
    photo.style.transform = `translate3d(${gx + (gw - IW * k) * .33}px,${gy + (gh - IH * k) * M.py}px,0) scale(${k / M.k})`; };
  scene(hero, (_, y) => { const sp = calm ? 0 : cl(y / (V * .95)); setMirror(Math.max(sp, H.intro));
    const c = seg(sp, .74, 1); dim.style.opacity = c; cap.style.opacity = c; if (!small()) cap.style.transform = `translateY(calc(-50% + ${(1 - c) * 50}px))`; else cap.style.transform = `translateY(${(1 - c) * 40}px)`;
    copy.style.opacity = 1 - (small() ? seg(sp, .02, .22) : seg(sp, .03, .26));   /* gone before the growing mirror reaches it */ copy.style.transform = `translateY(${-sp * 90}px)`; copy.style.pointerEvents = sp > .4 ? 'none' : ''; });

  /* ---- soap bubbles that pop when touched ---- */
  if (!calm) (() => { const cv = $('#suds'), x = cv.getContext('2d'); let W, Hh, R, on = true, last = 0; const N = small() ? 8 : touch ? 11 : 17, B = [], P = []; let mx = -999, my = -999;
    const sprite = (() => { const s = D.createElement('canvas'); s.width = s.height = 240; const c = s.getContext('2d'), G = (r0, x0, y0, r1, st) => { const g = c.createRadialGradient(x0, y0, r0, x0, y0, r1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
      c.beginPath(); c.arc(120, 120, 114, 0, 7); c.clip(); c.fillStyle = G(50, 120, 120, 114, [[0, 'rgba(255,240,246,.05)'], [.72, 'rgba(250,190,212,.2)'], [.88, 'rgba(180,225,240,.35)'], [.95, 'rgba(255,236,190,.4)'], [1, 'rgba(230,110,160,.6)']]); c.fillRect(0, 0, 240, 240);
      c.save(); c.translate(78, 62); c.rotate(-.7); c.scale(1, .55); c.fillStyle = G(0, 0, 0, 34, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-40, -40, 80, 80); c.restore(); c.fillStyle = G(0, 164, 178, 14, [[0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(140, 150, 50, 50); return s; })();
    const fit = () => { const d = touch ? 1 : Math.min(devicePixelRatio || 1, 2); W = pin.clientWidth; Hh = pin.clientHeight; cv.width = W * d; cv.height = Hh * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const mk = (b, first) => Object.assign(b, { x: W * (.03 + Math.random() * .94), y: first ? Math.random() * Hh : Hh + 60, r: Math.random() ** 2.2 * 40 + 7, v: 14 + Math.random() * 26, k: Math.random() * 6.3, w: .35 + Math.random() * .6 });
    fit(); onSize(fit); for (let i = 0; i < N; i++) B.push(mk({}, true));
    const pop = b => { const n = 8 + b.r / 4 | 0; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4; P.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * (50 + b.r * 2.2), vy: Math.sin(a) * (50 + b.r * 2.2), t: 0, r: 1.2 + Math.random() * 2.4 }); } mk(b); };
    hero.addEventListener('pointermove', e => { const o = pin.getBoundingClientRect(); mx = e.clientX - o.left; my = e.clientY - o.top; B.forEach(b => { if (Math.hypot(b.x - mx, b.y - my) < b.r + 4) pop(b); }); }, { passive: true });
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { last = 0; requestAnimationFrame(run); } }).observe(hero);
    function run(t) { if (!on) return; if (touch && last && t - last < 24) return void requestAnimationFrame(run); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; x.clearRect(0, 0, W, Hh);
      B.forEach(b => { b.y -= b.v * dt; b.k += dt * b.w; const xx = b.x + Math.sin(b.k * 2) * 12, q = 1 + Math.sin(b.k * 5) * .025; if (b.y < -70) mk(b); x.drawImage(sprite, xx - b.r * q, b.y - b.r / q, b.r * 2 * q, b.r * 2 / q); });
      for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > .55) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.vx *= .96; x.globalAlpha = 1 - p.t / .55; x.fillStyle = '#e88fb0'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = 1; }
      requestAnimationFrame(run); } })();

  /* ---- story: he comes out of the dark while the leash pays out ---- */
  addEventListener('load', () => setTimeout(() => { const im = $('.s-dog img'); im.loading = 'eager'; im.decode && im.decode().catch(() => {}); }, 1200));
  const beats = $$('.beat'), dog = $('.s-dog'), lsh = $('.lsh'), clip = $('.leash .clip');
  const lay = () => { if (!lsh || small()) return; const P = $('#story .pin'), W = P.clientWidth, Hh = P.clientHeight, dw = dog.offsetWidth, dh = dog.offsetHeight, nx = dog.offsetLeft + dw * .515, ny = Math.min(Hh - 26, dog.offsetTop + dh * .905), u = Hh / 900, b = Hh - 74 * u, x0 = 56;
    lsh.setAttribute('d', `M${x0 + 96 * u} ${b - 36 * u}C${x0 + 44 * u} ${b + 14 * u} ${x0 - 16 * u} ${b - 14 * u} ${x0 + 2 * u} ${b - 62 * u}C${x0 + 20 * u} ${b - 110 * u} ${x0 + 94 * u} ${b - 96 * u} ${x0 + 102 * u} ${b - 44 * u}C${x0 + 112 * u} ${b + 30 * u} ${W * .22} ${b + 42 * u} ${W * .32} ${b + 6 * u}S${W * .5} ${b - 44 * u} ${W * .575} ${b - 4 * u}S${nx - 60 * u} ${ny + 40 * u} ${nx} ${ny}`); $('circle', clip).setAttribute('cx', nx); $('circle', clip).setAttribute('cy', ny); };
  lay(); onSize(lay); addEventListener('load', lay);
  if (!calm) scene($('#story'), p => { const n = beats.length; beats.forEach((b, i) => { const a = i / n, z = (i + 1) / n, o = i === 0 ? 0 : seg(p, a - .02, a + .06), u = i === n - 1 ? 0 : seg(p, z - .09, z - .02), v = (i === 0 ? 1 : sm(o)) * (1 - sm(u)); b.style.opacity = v; b.style.transform = `translateY(${(i === 0 ? 0 : (1 - sm(o)) * 70) - sm(u) * 70}px)`; b.style.visibility = v < .01 ? 'hidden' : 'visible'; });
    const l = seg(p, 0, .5); dog.style.opacity = mix(.12, 1, sm(l)); dog.style.transform = `translate3d(${mix(7, 0, sm(p))}%,${mix(6, 0, sm(l))}%,0) scale(${mix(1.14, 1, sm(p))})`; if (lsh) lsh.style.strokeDashoffset = 1 - sm(seg(p, .02, .9)); clip.style.opacity = p > .885 ? 1 : 0; });

  /* ---- makeover: his real before-and-after reel, scrubbed by scroll.
     Frames are decoded ahead of time and neighbours are blended, so it glides between them instead of stepping ---- */
  (() => { const sec = $('#makeover'), cv = $('canvas', sec), x = cv.getContext('2d', { alpha: false }), A = $('.mo-a', sec), Z = $('.mo-b', sec), L = +sec.dataset.n, MIX = [[21.5, 40]], F = []; let asked = false, want = 0, pos = 0, moved = 0, key = '', said = -1;
    const rest = w => { const m = MIX.find(([a, b]) => w > a && w < b); return m ? (w - m[0] < m[1] - w ? Math.floor(m[0]) : m[1]) : Math.round(w); };   // never stop halfway through a dissolve
    const say = () => { const s = sm(seg(pos, 22, 40)); if (s === said) return; said = s; const lo = small() ? 0 : .13, d = small() ? 8 : 26, a = small() ? seg(s, 0, .48) : s, z = small() ? seg(s, .52, 1) : s;   /* phones share one spot, so one line leaves before the next arrives */
      A.style.opacity = mix(1, lo, a); Z.style.opacity = mix(lo, 1, z); A.style.transform = `translateY(${-a * d}px)`; Z.style.transform = `translateY(${(1 - z) * d}px)`; };
    const near = i => { for (let d = 0; d < L; d++) { const f = F[i - d] || F[i + d]; if (f) return f; } };
    const draw = () => { const i = Math.min(L - 1, Math.floor(pos + .001)), f = Math.max(0, pos - i), a = near(i), b = f > .015 && i + 1 < L ? near(i + 1) : null, k = i + '|' + f.toFixed(2) + '|' + !!F[i] + !!F[i + 1]; if (!a || k === key) return; key = k;
      x.globalAlpha = 1; x.drawImage(a, 0, 0, cv.width, cv.height); if (b && b !== a) { x.globalAlpha = f; x.drawImage(b, 0, 0, cv.width, cv.height); } };
    const load = async i => { const u = `assets/makeover/${String(i + 1).padStart(3, '0')}.webp`;
      try { F[i] = await createImageBitmap(await (await fetch(u)).blob()); } catch { const im = new Image(); im.src = u; try { await im.decode(); F[i] = im; } catch {} } if (!calm) kick(); else draw(); };
    const get = () => { if (asked) return; asked = true; const order = calm ? [L - 1] : [...Array(L).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b); const next = async () => { while (order.length) await load(order.shift()); }; for (let i = 0; i < (touch ? 3 : 6); i++) next(); };
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { get(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(sec);
    if (calm) { pos = L - 1; return; }
    addEventListener('load', () => setTimeout(get, 5500));   // ready before most people scroll this far
    ticks.push((dt, t) => { const s = scenes.find(s => s.el === sec); if (!s.on) { pos = want; say(); return false; }
      const goal = t - moved > 140 ? rest(want) : want; pos += (goal - pos) * (1 - Math.exp(-dt * 14)); if (Math.abs(goal - pos) < .01) pos = goal; draw(); say(); return pos !== rest(want); });
    scene(sec, p => { const w = seg(p, .02, .94) * (L - 1); if (w !== want) { want = w; moved = performance.now(); } }); })();

  /* ---- worries: accordion and the picture that follows it ---- */
  (() => { const its = $$('.it'), pics = $$('.wor-arch img');
    its.forEach((it, i) => $('button', it).addEventListener('click', () => { const was = it.classList.contains('open'); let lift = 0;
      its.forEach((o, j) => { if (o !== it && o.classList.contains('open')) { if (j < i) lift += $('.pn', o).offsetHeight; o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
      it.classList.toggle('open', !was); $('button', it).setAttribute('aria-expanded', String(!was));
      if (!was) pics.forEach((p, j) => { p.classList.toggle('on', j === i); if (j === i) p.loading = 'eager'; });
      const top = it.getBoundingClientRect().top - lift; if (lift && top < 100) { const y = scrollY + top - 110; lenis ? lenis.scrollTo(y, { duration: .7 }) : scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); }
      setTimeout(kick, 750); })); })();

  /* ---- reviews: a belt that drifts, drags, flicks and pauses.
     The drift is handed to the browser's compositor, one small layer per card, so nothing else on the page can make it stutter.
     Script only takes over while someone drags, flicks, taps an arrow or hovers, then hands back at matching speed ---- */
  (() => { const belt = $('#belt'), ul = $('ul', belt), play = $('#rv-play'); if (calm || !belt.animate) return void $$('.ctl').forEach(c => c.remove());
    belt.classList.add('go'); const cards = [...ul.children], DRIFT = -46, TH = 6;
    let an = [], ph = [], T = 1, dur = 1, x = 0, v = DRIFT, goal = null, auto = true, on = false, over = false, paused = false, raf = 0, t0 = 0, drag = false, down = null, pend = 0, lastX = 0, lastT = 0;
    const read = () => { if (auto && an[0]) x = -(((an[0].currentTime - ph[0]) % dur + dur) % dur) / 1000 * -DRIFT; };
    const put = () => { const b = ((-x % T + T) % T) / -DRIFT * 1000; an.forEach((a, i) => { a.currentTime = b + ph[i]; }); };
    const build = () => { read(); an.forEach(a => a.cancel()); const L = cards.map(c => c.offsetLeft - cards[0].offsetLeft), gap = parseFloat(getComputedStyle(ul).columnGap) || 0, last = cards.length - 1, W = Math.max(...cards.map(c => c.offsetWidth)) + 60, o = cards[0].offsetLeft; T = L[last] + cards[last].offsetWidth + gap; dur = T / -DRIFT * 1000;
      // every card runs the same lane, from just past the right edge to just past the left, each starting at its own place in line
      ph = L.map(l => (((T - W - l) % T + T) % T) / T * dur); an = cards.map((c, i) => { const a = c.animate([{ transform: `translate3d(${T - W - L[i]}px,0,0)` }, { transform: `translate3d(${-W - L[i]}px,0,0)` }], { duration: dur, iterations: Infinity, easing: 'linear' }); a.pause(); return a; }); put(); sync(); };
    const sync = () => { if (auto && on) an.forEach(a => a.play()); else { an.forEach(a => a.pause()); if (!auto && on && !raf) { t0 = 0; raf = requestAnimationFrame(run); } } };
    const hand = () => { if (!auto) return void (on && !raf && sync()); read(); auto = false; v = DRIFT; sync(); };
    function run(t) { raf = 0; if (!on || auto) return; const dt = Math.min(.05, (t - (t0 || t)) / 1000), aim = paused ? 0 : over ? DRIFT * .25 : DRIFT; t0 = t;
      if (drag) { x += pend; pend = 0; } else if (goal !== null) { const d = goal - x; x += d * (1 - Math.exp(-dt * 7)); v = 0; if (Math.abs(d) < .5) goal = null; } else { v += (aim - v) * (1 - Math.exp(-dt * 2.8)); x += v * dt; }
      put(); if (!drag && goal === null && Math.abs(v - aim) < .8) { if (paused) return; if (!over) { auto = true; return sync(); } }
      raf = requestAnimationFrame(run); }
    const grab = e => { hand(); drag = true; goal = null; v = 0; pend = 0; lastX = e.clientX; lastT = e.timeStamp; belt.classList.add('drag'); try { belt.setPointerCapture(e.pointerId); } catch {} sync(); };
    belt.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary) return; if (e.pointerType === 'mouse') return grab(e); down = { x: e.clientX, y: e.clientY }; if (!auto && Math.abs(v) > 150) v = 0; });   // a finger scrolling past never stops the belt, only a sideways drag does
    belt.addEventListener('pointermove', e => { if (!drag) { if (down && Math.abs(e.clientX - down.x) > TH && Math.abs(e.clientX - down.x) > Math.abs(e.clientY - down.y)) grab(e); return; } const dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT); pend += dx; v = mix(v, dx / dt * 1000, .45); lastX = e.clientX; lastT = e.timeStamp; });
    const up = e => { down = null; if (!drag) return; drag = false; x += pend; pend = 0; belt.classList.remove('drag'); if (e.timeStamp - lastT > 90) v = 0; v = cl(v, -3200, 3200); };
    belt.addEventListener('pointerup', up); belt.addEventListener('pointercancel', up); belt.addEventListener('lostpointercapture', e => { if (e.target === belt) up(e); });   // a card losing the finger to the belt is the start of a drag, not the end
    belt.addEventListener('dragstart', e => e.preventDefault()); belt.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; hand(); } }); belt.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { over = false; hand(); } });
    const step = d => { hand(); goal = (goal ?? x) - d * Math.min(460, innerWidth * .8); sync(); };
    $('#rv-next').onclick = () => step(1); $('#rv-prev').onclick = () => step(-1);
    belt.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } });
    play.onclick = () => { paused = !paused; hand(); play.setAttribute('aria-pressed', String(paused)); play.setAttribute('aria-label', paused ? 'Play the moving reviews' : 'Pause the moving reviews'); };
    build(); onSize(build); D.fonts && D.fonts.ready.then(build);
    new IntersectionObserver(e => { on = e[0].isIntersecting; read(); sync(); }, { rootMargin: '120px 0px' }).observe(belt); })();

  /* ---- services: walk sideways through the shop ---- */
  (() => { const s = $('#services'), t = $('.track', s); let far = 0; const head = $('.svc-h', t); const fit = () => { if (small()) t.before(head); else t.prepend(head); if (small() || calm) { s.style.height = ''; far = 0; t.style.transform = ''; return; } far = t.scrollWidth - innerWidth; s.style.height = `${far + V}px`; measure(); };
    if (calm) { t.style.overflowX = 'auto'; t.style.width = 'auto'; } fit(); onSize(fit); addEventListener('load', fit); D.fonts && D.fonts.ready.then(fit); scene(s, p => { if (far) { const d = devicePixelRatio || 1; t.style.transform = `translate3d(${Math.round(-p * far * d) / d}px,0,0)`; } }); })();

  /* ---- puppy: before and after ---- */
  (() => { const c = $('#cmp'), r = $('input', c); const set = v => c.style.setProperty('--x', v + '%'); r.addEventListener('input', () => set(r.value));
    if (!calm) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (!window.gsap) return; const q = { v: 50 }, up = () => { r.value = q.v; set(q.v); }; const tw = gsap.timeline().to(q, { v: 78, duration: 1, ease: 'power2.inOut', onUpdate: up }).to(q, { v: 24, duration: 1.4, ease: 'power2.inOut', onUpdate: up }).to(q, { v: 50, duration: 1, ease: 'power2.inOut', onUpdate: up }); c.addEventListener('pointerdown', () => tw.kill(), { once: true }); }, { threshold: .55 }).observe(c); })();

  /* ---- header and phone dock ---- */
  (() => { const top = $('#top'), dock = $('#dock'); let py = scrollY; addEventListener('scroll', () => { const y = scrollY; top.classList.toggle('solid', y > innerHeight * .5); if (Math.abs(y - py) > 6) { const m = scenes.find(s => s.el.id === 'makeover'), over = m && y > m.t + m.h - V && y < m.t + m.h - 90; top.classList.toggle('up', (y > py && y > 120) || !!over); py = y; }   /* stays away while the makeover headline is sliding out under it */ dock.classList.toggle('on', y > innerHeight * .9); }, { passive: true }); })();

  /* ---- phone and tablet menu: opens as a bubble, and jumps while it still covers the page, so nothing whizzes past ---- */
  (() => { const d = $('#nv'), open = $('#nv-open'), shut = $('#nv-close'), links = $$('a[href^="#"]', d); if (!d.showModal) { open.hidden = true; open.style.display = 'none'; return; } let timer = 0;
    const origin = () => { const r = shut.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; d.style.setProperty('--bx', x + 'px'); d.style.setProperty('--by', y + 'px'); d.style.setProperty('--br', Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 20 + 'px'); };
    const hide = then => { if (!d.classList.contains('on')) return; d.classList.remove('on'); open.setAttribute('aria-expanded', 'false'); root.classList.remove('nv-on'); lenis && lenis.start(); clearTimeout(timer); timer = setTimeout(() => { d.close(); then && then(); }, calm ? 0 : 560); };
    const mark = () => { const at = V * .4; let now = null; links.forEach(a => { a.removeAttribute('aria-current'); if (!a.classList.contains('logo') && $(a.getAttribute('href')).getBoundingClientRect().top <= at) now = a; }); if (now) now.setAttribute('aria-current', 'location'); };
    open.addEventListener('click', e => { clearTimeout(timer); mark(); if (!d.open) d.showModal(); if (e.detail) { d.tabIndex = -1; d.focus({ preventScroll: true }); } d.scrollTop = 0; origin(); d.offsetWidth; d.classList.add('on'); root.classList.add('nv-on'); open.setAttribute('aria-expanded', 'true'); lenis && lenis.stop(); });
    shut.addEventListener('click', () => hide()); d.addEventListener('cancel', e => { e.preventDefault(); hide(); });
    d.addEventListener('touchmove', e => { if (d.scrollHeight <= d.clientHeight + 1) e.preventDefault(); }, { passive: false });
    matchMedia('(min-width:1121px)').addEventListener('change', e => { if (e.matches) hide(); });
    links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href'));
      const go = () => { const y = t.id === 'hero' ? 0 : Math.round(t.getBoundingClientRect().top + scrollY); if (Math.abs(y - scrollY) < 2) return; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' }); sy = y; kick(); };
      root.classList.remove('nv-on'); go(); requestAnimationFrame(() => { go(); hide(() => { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }); }); })); })();

  /* ---- loading screen ---- */
  const lines = $$('.hl>span'), extras = [$('.hero-sub'), $('#top')];
  const settle = fast => { if (!window.gsap || calm) { H.intro = 0; kick(); return; } gsap.fromTo(H, { intro: 1 }, { intro: 0, duration: 1.45, ease: 'power2.inOut', onUpdate: kick }); gsap.fromTo(lines, { yPercent: 132, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: .09, delay: .62 }); gsap.fromTo(extras, { opacity: 0 }, { opacity: 1, duration: .9, delay: 1.15, clearProps: 'opacity' }); };
  (() => { const load = $('#load'), lens = $('#lens'); const off = () => { load.remove(); lens.remove(); root.classList.remove('locked'); lenis && lenis.start(); };
    if (calm || !window.gsap || location.hash || scrollY > 40) return off();
    root.classList.add('locked'); lenis && lenis.stop(); H.intro = 1; kick(); gsap.set(lines, { yPercent: 132 }); gsap.set(extras, { opacity: 0 });
    let again = false; try { again = !!sessionStorage.getItem('tnc'); sessionStorage.setItem('tnc', '1'); } catch {}
    const n = $('#ld-n'), c = { v: 12 }, nose = $('.nb circle', load), L = { x: 0, y: 0, r: 0, sx: 1, sy: 1 }, G = '720 604';
    const at = () => { const m = nose.getScreenCTM(); return { x: 546 * m.a + -13 * m.c + m.e, y: 546 * m.b + -13 * m.d + m.f, k: m.a }; };
    const hole = r => { const W = innerWidth, h = innerHeight; load.style.clipPath = r < 1 ? '' : `path(evenodd,"M0 0H${W}V${h}H0ZM${L.x - r} ${L.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`; };
    const lensAt = () => { lens.style.transform = `translate(${L.x}px,${L.y}px) scale(${L.r / 100 * L.sx},${L.r / 100 * L.sy})`; hole(L.r * .985); };
    const spray = () => { for (let i = 0; i < 22; i++) { const d = D.createElement('i'), s = 5 + Math.random() * 15, a = i / 22 * 6.283, R = L.r; d.className = 'drop'; d.style.width = d.style.height = s + 'px'; D.body.append(d); gsap.fromTo(d, { x: L.x + Math.cos(a) * R, y: L.y + Math.sin(a) * R, scale: 1 }, { x: L.x + Math.cos(a) * R * (1.7 + Math.random() * 1.5), y: L.y + Math.sin(a) * R * (1.7 + Math.random()) + 90, scale: 0, duration: .55 + Math.random() * .4, ease: 'power2.out', onComplete: () => d.remove() }); } };
    gsap.set('.ld-tub .bb,.ld-float .bb,.nb', { scale: 0, transformOrigin: '50% 50%' }); gsap.set('.ld-l', { y: 262 }); gsap.set('.ld-tag', { opacity: 0, y: 26 }); gsap.set('.load .dog1', { y: 330 }); gsap.set('.load .dog2', { y: 372 }); gsap.set('.ld-d3', { y: 350 }); gsap.set('.ld-tub', { y: -1000 }); gsap.set('.ld-shadow', { scale: .2, opacity: 0, transformOrigin: '50% 50%' });
    const tl = gsap.timeline({ onComplete: off });
    tl.to('.ld-tub', { y: 0, duration: .52, ease: 'power2.in' }, .1).to('.ld-shadow', { scale: 1, opacity: 1, duration: .5, ease: 'power2.in' }, .12)
      .to('.ld-tub', { scaleY: .9, scaleX: 1.05, svgOrigin: G, duration: .09, ease: 'power2.out' }, .62).to('.ld-tub', { scaleY: 1, scaleX: 1, svgOrigin: G, duration: .75, ease: 'elastic.out(1.1,.4)' }, .71)
      .to(c, { v: 38, duration: 1.75, ease: 'power1.inOut', onUpdate: () => { n.textContent = Math.round(c.v) + '°'; } }, .6)
      .to('.ld-cover', { y: -292, duration: 1.35, ease: 'power1.inOut' }, .7).to('.ld-cover', { x: 100, duration: 1.35, ease: 'none' }, .7)
      .to('.ld-tub .in,.ld-tub .on', { scale: 1, duration: .55, ease: 'back.out(2.6)', stagger: { each: .028, from: 'random' } }, .95)
      .to('.load .dog1', { y: 0, duration: .62, ease: 'back.out(1.5)' }, 1.3).to('.ld-d3', { y: 0, duration: .66, ease: 'back.out(1.35)' }, 1.5).to('.load .dog2', { y: 0, duration: .72, ease: 'back.out(1.25)' }, 1.72)
      .to('.ld-tub .hd', { scale: 1, duration: .5, ease: 'back.out(3)', stagger: .05 }, 1.85).to('.ld-float .bb', { scale: 1, duration: .7, ease: 'back.out(2)', stagger: { each: .025, from: 'random' } }, 1.35)
      .to('.ld-l', { y: 0, duration: .8, ease: 'expo.out', stagger: .038 }, 1.45).to('.ld-tag', { opacity: 1, y: 0, duration: .7, ease: 'expo.out' }, 2.05)
      .to('.nb', { scale: 1, duration: .4, ease: 'back.out(3)' }, 2.25)
      .add(() => { const p = at(); Object.assign(L, { x: p.x, y: p.y, r: 20 * p.k }); lens.style.opacity = 1; gsap.set('.nb', { opacity: 0 }); lensAt();
        const vw = innerWidth, vh = pin.clientHeight, k = Math.max(vw / 2000, vh / 2016), face = { x: .444 * 2000 * k - (2000 * k - vw) * .33, y: .366 * 2016 * k - (2016 * k - vh) * (small() ? .1 : .14) }, R = Math.min(vw, vh) * (small() ? .33 : .25), W = tl.timeScale(); gsap.timeline().timeScale(W)
          .to(L, { r: R, duration: .95, ease: 'power2.inOut', onUpdate: lensAt }).to(L, { x: face.x, duration: .95, ease: 'power1.inOut' }, 0).to(L, { keyframes: [{ y: p.y - 26 * p.k, duration: .3, ease: 'sine.out' }, { y: face.y, duration: .65, ease: 'power2.inOut' }] }, 0).to(L, { sx: 1.07, sy: .94, duration: .13, yoyo: true, repeat: 1, ease: 'sine.inOut', onUpdate: lensAt }, '-=.04').to(L, { sx: .97, sy: 1.04, r: R * 1.06, duration: .13, ease: 'sine.in', onUpdate: lensAt })
          .add(() => { spray(); lens.style.opacity = 0; settleAt(); }).to(L, { r: Math.hypot(innerWidth, innerHeight) * 1.02, duration: .85, ease: 'power3.in', onUpdate: () => hole(L.r) }); }, 2.72)
      .to({}, { duration: 2.25 }, 2.72);
    let settled = false; const settleAt = () => { if (settled) return; settled = true; gsap.delayedCall(.62 / tl.timeScale(), settle); };
    tl.timeScale(again ? 1.9 : 1.15);
    load.addEventListener('click', () => tl.timeScale(4));
    setTimeout(() => { if (load.isConnected) { off(); if (!settled) settle(); } }, 8000); })();

  // touch screens report scroll in uneven steps, so scenes glide toward the finger; Lenis already does this for a mouse wheel
  measure(); requestAnimationFrame(function loop(t) { const dt = Math.min(.05, (t - (lt || t)) / 1000); lt = t;
    if (dirty) { const y = scrollY, gap = y - sy; sy = !touch || calm || Math.abs(gap) < .3 || Math.abs(gap) > V * 2.5 ? y : sy + gap * (1 - Math.exp(-dt * 16)); dirty = sy !== y; frame(sy); ticks.forEach(f => { if (f(dt, t)) dirty = true; }); }
    requestAnimationFrame(loop); });
})();

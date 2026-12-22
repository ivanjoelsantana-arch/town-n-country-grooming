/* salon.js : loader, scroll scenes, review carousel. Runs after gsap, lenis and the kit engine. */
(() => {
  const D = document, root = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const small = () => innerWidth <= 900;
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
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault();
    const y = t.id === 'hero' ? 0 : t.getBoundingClientRect().top + scrollY; if (lenis) lenis.scrollTo(y, { duration: 1.5, easing: io3 }); else scrollTo({ top: y }); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }));

  /* ---- scroll scenes: one loop, only the scene on screen does work ---- */
  const scenes = [], scene = (el, fn) => { if (el) scenes.push({ el, fn, on: null }); };
  const frame = () => { const y = scrollY, vh = innerHeight; scenes.forEach(s => { const t = s.el.offsetTop, h = s.el.offsetHeight, on = y + vh > t - 80 && y < t + h + 80; if (on || s.on || s.on === null) s.fn(cl((y - t) / Math.max(1, h - vh)), y - t, on); s.on = on; }); };
  let dirty = true; const kick = () => { dirty = true; };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('load', kick);

  /* ---- hero: the mirror opens until you are standing in front of him ---- */
  const hero = $('#hero'), slot = $('#slot'), mirror = $('#mirror'), glass = $('.glass', mirror), cap = $('#hero-cap'), copy = $('.hero-copy'), pin = $('.pin', hero);
  const H = { intro: 0 };
  const setMirror = p => { const W = pin.clientWidth, Hh = pin.clientHeight, s = slot.getBoundingClientRect(), o = pin.getBoundingClientRect(), q = io3(p);
    const x = mix(s.left - o.left, 0, q), y = mix(s.top - o.top, 0, q), w = mix(s.width, W, q), h = mix(s.height, Hh, q), f = (small() ? 10 : 15) * (1 - q), r = (w / 2) * (1 - q) ** 1.15;
    mirror.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--f:${f}px;border-radius:${r}px ${r}px ${6 * (1 - q)}px ${6 * (1 - q)}px`;
    const g = Math.max(0, r - f); glass.style.borderRadius = `${g}px ${g}px 2px 2px`; };
  scene(hero, (_, y) => { const vh = innerHeight, sp = calm ? 0 : cl(y / (vh * .95)); setMirror(Math.max(sp, H.intro));
    const c = seg(sp, .74, 1); glass.style.setProperty('--cap', c); cap.style.opacity = c; if (!small()) cap.style.transform = `translateY(calc(-50% + ${(1 - c) * 50}px))`; else cap.style.transform = `translateY(${(1 - c) * 40}px)`;
    copy.style.opacity = 1 - seg(sp, .1, .55); copy.style.transform = `translateY(${-sp * 90}px)`; copy.style.pointerEvents = sp > .4 ? 'none' : ''; });

  /* ---- soap bubbles that pop when touched ---- */
  if (!calm) (() => { const cv = $('#suds'), x = cv.getContext('2d'); let W, Hh, R, on = true, last = 0; const N = small() ? 8 : 17, B = [], P = []; let mx = -999, my = -999;
    const sprite = (() => { const s = D.createElement('canvas'); s.width = s.height = 240; const c = s.getContext('2d'), G = (r0, x0, y0, r1, st) => { const g = c.createRadialGradient(x0, y0, r0, x0, y0, r1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
      c.beginPath(); c.arc(120, 120, 114, 0, 7); c.clip(); c.fillStyle = G(50, 120, 120, 114, [[0, 'rgba(255,240,246,.05)'], [.72, 'rgba(250,190,212,.2)'], [.88, 'rgba(180,225,240,.35)'], [.95, 'rgba(255,236,190,.4)'], [1, 'rgba(230,110,160,.6)']]); c.fillRect(0, 0, 240, 240);
      c.save(); c.translate(78, 62); c.rotate(-.7); c.scale(1, .55); c.fillStyle = G(0, 0, 0, 34, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-40, -40, 80, 80); c.restore(); c.fillStyle = G(0, 164, 178, 14, [[0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(140, 150, 50, 50); return s; })();
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = pin.clientWidth; Hh = pin.clientHeight; cv.width = W * d; cv.height = Hh * d; x.setTransform(d, 0, 0, d, 0, 0); };
    const mk = (b, first) => Object.assign(b, { x: W * (.03 + Math.random() * .94), y: first ? Math.random() * Hh : Hh + 60, r: Math.random() ** 2.2 * 40 + 7, v: 14 + Math.random() * 26, k: Math.random() * 6.3, w: .35 + Math.random() * .6 });
    fit(); addEventListener('resize', fit); for (let i = 0; i < N; i++) B.push(mk({}, true));
    const pop = b => { const n = 8 + b.r / 4 | 0; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4; P.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * (50 + b.r * 2.2), vy: Math.sin(a) * (50 + b.r * 2.2), t: 0, r: 1.2 + Math.random() * 2.4 }); } mk(b); };
    hero.addEventListener('pointermove', e => { const o = pin.getBoundingClientRect(); mx = e.clientX - o.left; my = e.clientY - o.top; B.forEach(b => { if (Math.hypot(b.x - mx, b.y - my) < b.r + 4) pop(b); }); }, { passive: true });
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { last = 0; requestAnimationFrame(run); } }).observe(hero);
    function run(t) { if (!on) return; const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; x.clearRect(0, 0, W, Hh);
      B.forEach(b => { b.y -= b.v * dt; b.k += dt * b.w; const xx = b.x + Math.sin(b.k * 2) * 12, q = 1 + Math.sin(b.k * 5) * .025; if (b.y < -70) mk(b); x.drawImage(sprite, xx - b.r * q, b.y - b.r / q, b.r * 2 * q, b.r * 2 / q); });
      for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.t > .55) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.vx *= .96; x.globalAlpha = 1 - p.t / .55; x.fillStyle = '#e88fb0'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = 1; }
      requestAnimationFrame(run); } })();

  /* ---- story: he comes out of the dark while the leash pays out ---- */
  addEventListener('load', () => setTimeout(() => { const im = $('.s-dog img'); im.loading = 'eager'; im.decode && im.decode().catch(() => {}); }, 1200));
  const beats = $$('.beat'), dog = $('.s-dog'), lsh = $('.lsh'), clip = $('.leash .clip');
  const lay = () => { if (!lsh || small()) return; const P = $('#story .pin'), W = P.clientWidth, Hh = P.clientHeight, dw = dog.offsetWidth, dh = dog.offsetHeight, nx = dog.offsetLeft + dw * .515, ny = Math.min(Hh - 26, dog.offsetTop + dh * .905), u = Hh / 900, b = Hh - 74 * u, x0 = 56;
    lsh.setAttribute('d', `M${x0 + 96 * u} ${b - 36 * u}C${x0 + 44 * u} ${b + 14 * u} ${x0 - 16 * u} ${b - 14 * u} ${x0 + 2 * u} ${b - 62 * u}C${x0 + 20 * u} ${b - 110 * u} ${x0 + 94 * u} ${b - 96 * u} ${x0 + 102 * u} ${b - 44 * u}C${x0 + 112 * u} ${b + 30 * u} ${W * .22} ${b + 42 * u} ${W * .32} ${b + 6 * u}S${W * .5} ${b - 44 * u} ${W * .575} ${b - 4 * u}S${nx - 60 * u} ${ny + 40 * u} ${nx} ${ny}`); $('circle', clip).setAttribute('cx', nx); $('circle', clip).setAttribute('cy', ny); };
  lay(); addEventListener('resize', lay); addEventListener('load', lay);
  if (!calm) scene($('#story'), p => { const n = beats.length; beats.forEach((b, i) => { const a = i / n, z = (i + 1) / n, o = i === 0 ? 0 : seg(p, a - .02, a + .06), u = i === n - 1 ? 0 : seg(p, z - .09, z - .02), v = (i === 0 ? 1 : sm(o)) * (1 - sm(u)); b.style.opacity = v; b.style.transform = `translateY(${(i === 0 ? 0 : (1 - sm(o)) * 70) - sm(u) * 70}px)`; b.style.visibility = v < .01 ? 'hidden' : 'visible'; });
    const l = seg(p, 0, .5); dog.style.opacity = mix(.12, 1, sm(l)); dog.style.transform = `translate3d(${mix(7, 0, sm(p))}%,${mix(6, 0, sm(l))}%,0) scale(${mix(1.14, 1, sm(p))})`; if (lsh) lsh.style.strokeDashoffset = 1 - sm(seg(p, .02, .9)); clip.style.opacity = p > .885 ? 1 : 0; });

  /* ---- makeover: his real before-and-after reel, scrubbed by scroll ---- */
  (() => { const sec = $('#makeover'), cv = $('canvas', sec), x = cv.getContext('2d'), A = $('.mo-a', sec), Z = $('.mo-b', sec), N = +sec.dataset.n || 83, F = []; let cur = -1, asked = false, want = 0;
    const draw = () => { let i = Math.round(want), im = F[i]; for (let d = 1; !(im && im.complete && im.naturalWidth) && d < N; d++) { im = F[i - d]; if (!(im && im.complete && im.naturalWidth)) im = F[i + d]; } if (im && im.naturalWidth && im !== cur) { cur = im; x.drawImage(im, 0, 0, cv.width, cv.height); } };
    const get = () => { if (asked) return; asked = true; const order = [...Array(N).keys()].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b); order.forEach(i => { if (small() && i % 2) return; const im = new Image(); im.onload = draw; im.src = `assets/reel/${String(i + 1).padStart(3, '0')}.webp`; F[i] = im; }); };
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { get(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(sec);
    if (calm) { want = N - 1; return; }
    scene(sec, p => { want = p < .36 ? mix(0, 12, p / .36) : p < .54 ? mix(12, 22, seg(p, .36, .54)) : mix(22, N - 1, seg(p, .54, .96)); if (asked) draw();
      const s = sm(seg(p, .38, .54)), lo = small() ? 0 : .13; A.style.opacity = mix(1, lo, s); Z.style.opacity = mix(lo, 1, s); A.style.transform = `translateY(${-s * 26}px)`; Z.style.transform = `translateY(${(1 - s) * 26}px)`; }); })();

  /* ---- worries: accordion and the picture that follows it ---- */
  (() => { const its = $$('.it'), pics = $$('.wor-arch img');
    its.forEach((it, i) => $('button', it).addEventListener('click', () => { const was = it.classList.contains('open'); let lift = 0;
      its.forEach((o, j) => { if (o !== it && o.classList.contains('open')) { if (j < i) lift += $('.pn', o).offsetHeight; o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); } });
      it.classList.toggle('open', !was); $('button', it).setAttribute('aria-expanded', String(!was));
      if (!was) pics.forEach((p, j) => { p.classList.toggle('on', j === i); if (j === i) p.loading = 'eager'; });
      const top = it.getBoundingClientRect().top - lift; if (lift && top < 100) { const y = scrollY + top - 110; lenis ? lenis.scrollTo(y, { duration: .7 }) : scrollTo({ top: y }); }
      setTimeout(kick, 750); })); })();

  /* ---- reviews: a belt that drifts, drags, flicks and pauses ---- */
  (() => { const belt = $('#belt'), ul = $('ul', belt), play = $('#rv-play'); if (calm) return void $$('.ctl').forEach(c => c.remove());
    [...ul.children].forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); ul.append(k); });
    let x = 0, v = 0, half = 0, drag = false, lastX = 0, lastT = 0, over = false, paused = false, on = false, t0 = 0, goal = null, sp = 0; const DRIFT = -46;
    const size = () => { half = ul.children[ul.children.length / 2].offsetLeft - ul.children[0].offsetLeft; }; size(); addEventListener('resize', size); D.fonts && D.fonts.ready.then(size);
    belt.addEventListener('pointerdown', e => { if (e.button) return; drag = true; goal = null; v = 0; lastX = e.clientX; lastT = e.timeStamp; belt.classList.add('drag'); try { belt.setPointerCapture(e.pointerId); } catch {} });
    belt.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT); x += dx; v = mix(v, dx / dt * 1000, .45); lastX = e.clientX; lastT = e.timeStamp; });
    const up = e => { if (!drag) return; drag = false; belt.classList.remove('drag'); if (e.timeStamp - lastT > 90) v = 0; v = cl(v, -3200, 3200); };
    belt.addEventListener('pointerup', up); belt.addEventListener('pointercancel', up); belt.addEventListener('lostpointercapture', up);
    belt.addEventListener('dragstart', e => e.preventDefault()); belt.addEventListener('mouseenter', () => over = true); belt.addEventListener('mouseleave', () => over = false);
    const step = d => { goal = (goal ?? x) - d * Math.min(460, innerWidth * .8); v = 0; };
    $('#rv-next').onclick = () => step(1); $('#rv-prev').onclick = () => step(-1);
    belt.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } });
    play.onclick = () => { paused = !paused; play.setAttribute('aria-pressed', String(paused)); play.setAttribute('aria-label', paused ? 'Play the moving reviews' : 'Pause the moving reviews'); };
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) { t0 = 0; requestAnimationFrame(run); } }).observe(belt);
    function run(t) { if (!on) return; const dt = Math.min(.05, (t - (t0 || t)) / 1000); t0 = t; sp = mix(sp, paused ? 0 : over ? DRIFT * .25 : DRIFT, 1 - Math.exp(-dt * 4));
      if (!drag) { if (goal !== null) { const d = goal - x; x += d * (1 - Math.exp(-dt * 7)); if (Math.abs(d) < .6) goal = null; } else { v *= Math.exp(-dt * 2.6); if (Math.abs(v) < 4) v = 0; x += (v + sp * (1 - cl(Math.abs(v) / 300))) * dt; } }
      if (half) { while (x <= -half) { x += half; if (goal !== null) goal += half; } while (x > 0) { x -= half; if (goal !== null) goal -= half; } }
      ul.style.transform = `translate3d(${x}px,0,0)`; requestAnimationFrame(run); } })();

  /* ---- services: walk sideways through the shop ---- */
  (() => { const s = $('#services'), t = $('.track', s); let far = 0; const head = $('.svc-h', t); const fit = () => { if (small()) t.before(head); else t.prepend(head); if (small() || calm) { s.style.height = ''; far = 0; t.style.transform = ''; return; } far = t.scrollWidth - innerWidth; s.style.height = `${far + innerHeight}px`; kick(); };
    if (calm) { t.style.overflowX = 'auto'; t.style.width = 'auto'; } fit(); addEventListener('resize', fit); addEventListener('load', fit); D.fonts && D.fonts.ready.then(fit); scene(s, p => { if (far) t.style.transform = `translate3d(${-p * far}px,0,0)`; }); })();

  /* ---- puppy: before and after ---- */
  (() => { const c = $('#cmp'), r = $('input', c); const set = v => c.style.setProperty('--x', v + '%'); r.addEventListener('input', () => set(r.value));
    if (!calm) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); if (!window.gsap) return; const q = { v: 50 }, up = () => { r.value = q.v; set(q.v); }; const tw = gsap.timeline().to(q, { v: 78, duration: 1, ease: 'power2.inOut', onUpdate: up }).to(q, { v: 24, duration: 1.4, ease: 'power2.inOut', onUpdate: up }).to(q, { v: 50, duration: 1, ease: 'power2.inOut', onUpdate: up }); c.addEventListener('pointerdown', () => tw.kill(), { once: true }); }, { threshold: .55 }).observe(c); })();

  /* ---- header and phone dock ---- */
  (() => { const top = $('#top'), dock = $('#dock'); let py = scrollY; addEventListener('scroll', () => { const y = scrollY; top.classList.toggle('solid', y > innerHeight * .5); if (Math.abs(y - py) > 6) { top.classList.toggle('up', y > py && y > 120); py = y; } dock.classList.toggle('on', y > innerHeight * .9); }, { passive: true }); })();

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

  (function loop() { if (dirty) { dirty = false; frame(); } requestAnimationFrame(loop); })();
})();

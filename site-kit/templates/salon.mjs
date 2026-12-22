// salon.mjs : page template for Town 'N Country. Words come from site.config.mjs, artwork from logo-art.mjs.
import * as L from './logo-art.mjs';
import { readFileSync, readdirSync } from 'node:fs';

const A = 'assets';
const dims = f => { const b = readFileSync(f), t = b.toString('latin1', 12, 16);
  return t === 'VP8X' ? [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
const esc = s => s.replace(/&(?!amp;|#)/g, '&amp;').replace(/"/g, '&quot;');
const plain = s => s.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '');

export const page = (c, work) => {
  const { biz, colors: k } = c;
  const img = (n, alt, { sizes = '(max-width:900px) 90vw, 45vw', cls = '', eager = false } = {}) => {
    const [w, h] = dims(`${work}/${n}.webp`); let set = '';
    try { const [sw] = dims(`${work}/${n}-s.webp`); if (sw < w) set = ` srcset="${A}/${n}-s.webp ${sw}w, ${A}/${n}.webp ${w}w" sizes="${sizes}"`; } catch {}
    return `<img${cls ? ` class="${cls}"` : ''} src="${A}/${n}.webp"${set} width="${w}" height="${h}" alt="${esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async" draggable="false">`;
  };
  // headings whose words rise one at a time
  const H = (tag, html, cls = '') => `<${tag} class="rise ${cls}" data-rise>${html}</${tag}>`;
  const stars = n => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 20 20" aria-hidden="true"${i < n ? '' : ' class="off"'}><path d="M10 1.6l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.200l-5.300 2.900 1.100-6L1.400 7.900l6-.8z"/></svg>`).join('')}</span>`;
  const call = (cls = '') => `<a class="btn ${cls}" href="tel:${biz.tel}" data-magnetic><span>Call ${biz.phone}</span></a>`;

  const css = Object.entries(k).map(([n, v]) => `--${n.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}:${v}`).join(';');

  // ---------- loading screen: the logo assembles itself ----------
  const cover = `<g clip-path="url(#ld-panel)"><path class="ld-cover" d="M240 320H1240V600${'q-25 -15 -50 0t-50 0'.repeat(10)}Z"/></g>`;
  const panelD = L.tubBody.match(/class="panel" d="([^"]+)"/)[1];
  const loader = `<div class="load" id="load" aria-hidden="true"><div class="ld-wall"></div>
<svg class="ld-art" viewBox="0 -20 1320 1130">${L.defs.replace('</defs>', `<clipPath id="ld-panel"><path d="${panelD}"/></clipPath><clipPath id="ld-tubtop"><rect x="-100" y="-400" width="1600" height="745"/></clipPath><clipPath id="ld-line"><rect x="-30" y="-40" width="1060" height="252"/></clipPath></defs>`)}
<ellipse class="ld-shadow" cx="744" cy="680" rx="400" ry="13"/>
<g transform="translate(24 62)"><g class="ld-float">${L.bub(L.float, 'fl')}</g>
<g class="ld-tub"><g clip-path="url(#ld-tubtop)">${L.dog1}${L.dog2}<g class="ld-d3">${L.dog3}${L.bub(L.onHead, 'hd')}</g></g>
${L.tubBody.replace(/(<path class="panel"[^>]*\/>)/, `$1${cover}`)}${L.rim}${L.bub(L.inTub, 'in')}${L.bub(L.onTub, 'on')}</g>${L.bub(L.noseB, 'nb')}</g>
<g transform="translate(60 750) scale(1.2)"><g clip-path="url(#ld-line)">${L.townLetters.map(d => `<path class="ld-l" d="${d}"/>`).join('')}</g></g>
<g transform="translate(300 ${(750 + L.TH * 1.2 + 18).toFixed(1)}) scale(.72)"><path class="ld-tag" d="${L.tagD}"/></g></svg>
<p class="ld-count"><span>Running the bath</span><b id="ld-n">12°</b></p></div><div class="lens" id="lens" aria-hidden="true"><i></i></div>`;

  const nav = [['#worries', 'Your worries'], ['#reviews', 'Reviews'], ['#family', 'The family'], ['#services', 'Services'], ['#walk-in', 'Walk-in prices']];
  // the phone and tablet menu, in page order
  const menu = [['#makeover', 'The makeover'], ['#worries', 'Your worries'], ['#reviews', 'Reviews'], ['#family', 'The family'], ['#services', 'Services'], ['#walk-in', 'Walk-in prices'], ['#puppy', 'New puppies'], ['#book', 'Book a visit']];
  const logo = `<img src="${A}/logo/logo-mark.svg" width="950" height="680" alt=""><img class="wm" src="${A}/logo/wordmark.svg" width="1000" height="206" alt="">`;

  const ld = { '@context': 'https://schema.org', '@type': ['LocalBusiness', 'PetStore'], name: biz.name, url: c.url, telephone: biz.tel, foundingDate: '1997', priceRange: '$$', image: `${c.url}/${A}/og.jpg`,
    address: { '@type': 'PostalAddress', streetAddress: biz.street, addressLocality: biz.city, addressRegion: biz.region, postalCode: biz.postal, addressCountry: 'CA' },
    geo: { '@type': 'GeoCoordinates', latitude: biz.lat, longitude: biz.lng }, openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:00', closes: '17:00' }], sameAs: [biz.fb, biz.ig] };

  const quote = r => `<figure class="q"><blockquote>${esc(r.t)}</blockquote><figcaption>${stars(r.s)}<b>${esc(r.n)}</b><span>Google review</span></figcaption></figure>`;
  const size = t => t.length < 75 ? 'xs' : t.length < 150 ? 's' : t.length < 260 ? 'm' : t.length < 420 ? 'l' : 'xl';
  const card = (r, clone) => `<li class="card c-${size(r.t)}"${clone ? ' aria-hidden="true"' : ''}>${stars(5)}<blockquote>${esc(r.t)}</blockquote><p><b>${esc(r.n)}</b><span>Google review</span></p></li>`;

  return `<!DOCTYPE html><html lang="en-CA"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title><meta name="description" content="${esc(c.description)}">
<link rel="canonical" href="${c.url}/"><meta property="og:type" content="website"><meta property="og:url" content="${c.url}/"><meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.description)}"><meta property="og:image" content="${c.url}/${A}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f6c3d3"><link rel="icon" type="image/svg+xml" href="${A}/logo/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${c.font}&display=swap">
<link rel="preload" as="image" href="${A}/hero.webp" imagesrcset="${A}/hero-s.webp 1000w, ${A}/hero.webp 2000w" imagesizes="100vw">
<style>:root{${css};--bg:var(--porcelain);--accent:var(--rasp)}</style>
<link rel="stylesheet" href="_shared/premium2.css"><link rel="stylesheet" href="salon.css">
<script>(d=>{d.classList.add('js');/* iPads and phones keep Safari's own scrolling: no smooth-scroll library there */if(matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>1&&/Mac|iP/.test(navigator.platform))){d.classList.add('touch');Object.defineProperty(window,'Lenis',{get(){},set(){}})}})(document.documentElement)</script>
<noscript><style>.load,.lens,.suds,.leash,.ctl,.brg{display:none!important}[data-reveal]{opacity:1!important;transform:none!important}.hero{height:100svh}.m-edge,.m-shadow{display:none}.glass{inset:auto clamp(28px,7.5vw,150px) 9vh auto;height:min(76vh,50vw);aspect-ratio:.68;border:12px solid var(--porcelain);border-radius:999px 999px 6px 6px}.glass img{width:100%;height:100%;object-fit:cover;object-position:33% 14%}.story,.mo{height:auto}.story .pin{position:relative;height:auto}.beats,.beat{position:relative}.beat{margin-bottom:60px;padding-top:50px}.mo h2{opacity:1}.belt,.track{overflow-x:auto}.track{width:auto}@media(max-width:900px){.hero,.hero .pin,.mo .pin{height:auto}.mirror{position:static}.glass{position:relative;inset:auto;margin:20px auto 40px;width:76vw;height:auto}.slot,.dim,.hero-cap{display:none}.beats{display:block}.mo .pin{display:flex;flex-direction:column}.mo-arch{align-self:center;height:min(62svh,112vw)}}</style></noscript>
<script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>
<a class="skip" href="#main">Skip to content</a>
${loader}
<header class="top" id="top"><a class="logo" href="#hero" aria-label="${esc(biz.name)}, back to top">${logo}</a>
<nav aria-label="Main">${nav.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>${call('sm')}<button class="brg" id="nv-open" type="button" aria-label="Open the menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="nv"><i></i><i></i><i></i></button></header>
<dialog class="nv" id="nv" aria-label="Menu"><div class="wall"></div><div class="nv-top"><a class="logo" href="#hero" aria-label="Back to the top of the page">${logo}</a><button class="brg x" id="nv-close" type="button" aria-label="Close the menu" autofocus><i></i><i></i><i></i></button></div>
<nav aria-label="Sections"><ul>${menu.map(([h, t], i) => `<li style="--i:${i}"><a href="${h}"><span>${t}</span></a></li>`).join('')}</ul></nav>
<div class="nv-foot">${call()}<p>${biz.hours}<br><a href="${biz.maps}" target="_blank" rel="noopener">${biz.street}, ${biz.city}</a></p></div></dialog>
<main id="main">

<section class="hero" id="hero"><div class="pin"><div class="wall"></div><div class="skirt"></div><div class="floor"><i></i></div>
<div class="hero-copy"><h1>${c.hero.h1.map((l, i) => `<span class="hl${i === 2 ? ' dog' : ''}"><span>${l}</span></span>`).join(' ')} <span class="hl good"><span>${c.hero.punch}</span></span></h1>
<div class="hero-sub"><p>${c.hero.sub}</p><div class="cta">${call()}<a class="txt" href="#worries">${c.hero.cta2}</a></div>
<ul class="proof">${c.proof.map(p => `<li><b>${p.b}</b><span>${p.s}</span></li>`).join('')}</ul></div></div>
<div class="slot" id="slot"></div>
<div class="mirror" id="mirror"><i class="m-shadow"></i><i class="m-edge"></i><div class="glass"><img src="${A}/hero.webp" srcset="${A}/hero-s.webp 1000w, ${A}/hero.webp 2000w" sizes="100vw" width="2000" height="2016" alt="A smiling bulldog in the salon tub with pink shampoo foam on his head" fetchpriority="high" draggable="false"><i class="dim"></i></div></div>
<p class="hero-cap" id="hero-cap">${c.hero.full}</p><canvas class="suds" id="suds" aria-hidden="true"></canvas></div></section>

<section class="story" id="story"><div class="pin"><div class="tiles"></div>
<div class="s-dog"><img src="${A}/story.webp" width="1500" height="854" alt="A brown doodle with big dark eyes looking straight at you" loading="lazy" draggable="false"></div>
<svg class="leash" aria-hidden="true"><path class="lsh" pathLength="1"/><g class="clip"><circle r="12"/></g></svg>
<div class="beats">${c.story.map(b => `<div class="beat"><h2>${b.h}</h2>${b.q ? `<figure><blockquote>${b.q}</blockquote><figcaption>${b.by}</figcaption></figure>` : ''}</div>`).join('')}</div></div></section>

<section class="mo" id="makeover" data-n="${readdirSync(`${work}/makeover`).filter(f => f.endsWith('.webp')).length}"><div class="pin"><div class="wall"></div>
<h2 class="mo-a">${c.makeover.a.h}</h2><div class="arch mo-arch"><canvas width="640" height="872" role="img" aria-label="A shaggy little dog before grooming, then the same dog after, clipped and smooth"></canvas></div><h2 class="mo-b">${c.makeover.b.h}</h2>
<p class="mo-note">${c.makeover.note}</p></div></section>

<section class="wor" id="worries"><div class="wrap">${H('h2', c.worries.h)}
<div class="wor-g"><div class="wor-l"><div class="arch wor-arch">${c.worries.items.map((w, i) => img(w.img, i ? '' : w.alt, { sizes: '34vw', cls: i ? '' : 'on' })).join('')}</div></div>
<div class="acc">${c.worries.items.map((w, i) => `<div class="it${i ? '' : ' open'}"><h3><button type="button" aria-expanded="${!i}" aria-controls="w${i}" id="wq${i}"><span>${w.q}</span><i aria-hidden="true"></i></button></h3>
<div class="pn" id="w${i}" role="region" aria-labelledby="wq${i}"><div><div class="pn-in">${img(w.img, w.alt, { sizes: '90vw', cls: 'w-m' })}<p>${w.a}</p><div class="qs${w.r.length > 1 ? '' : ' one'}">${w.r.map(quote).join('')}</div></div></div></div></div>`).join('')}
<div class="more"><p>${c.worries.more}</p>${call()}</div></div></div></div></section>

<section class="rev" id="reviews"><div class="wrap rev-h">${H('h2', c.reviews.h)}<div><p>${c.reviews.sub}</p><div class="ctl"><button type="button" id="rv-prev" aria-label="Previous reviews"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" id="rv-play" aria-label="Pause the moving reviews" aria-pressed="false"><svg viewBox="0 0 24 24" class="pa"><path d="M9 6v12M15 6v12"/></svg><svg viewBox="0 0 24 24" class="pl"><path d="M8 5.500v13l10.500-6.500z"/></svg></button><button type="button" id="rv-next" aria-label="Next reviews"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div></div>
<div class="belt" id="belt" tabindex="0" role="region" aria-label="Google reviews, drag or use the arrow keys"><ul>${c.reviews.items.map(r => card(r)).join('')}</ul></div>
<p class="wrap rev-f"><b>4.8 out of 5</b> from 72 Google reviews. <a href="${biz.maps}" target="_blank" rel="noopener">Read every one on Google</a></p></section>

<section class="fam" id="family"><div class="wrap">${H('h2', c.family.h)}
<div class="ppl">${c.family.people.map((p, i) => `<figure class="p${i}" data-reveal><div class="arch">${img(p.img, p.alt, { sizes: i ? '(max-width:900px) 80vw, 26vw' : '(max-width:900px) 90vw, 40vw' })}</div><figcaption><h3>${p.n}</h3><p>${p.p}</p></figcaption></figure>`).join('')}</div>
<div class="proud"><div class="proud-i" data-reveal>${img('michelle-certificates', 'Michelle Budz smiling in front of framed certificates and awards on the salon’s pink damask wall', { sizes: '(max-width:900px) 92vw, 50vw' })}</div><figure data-reveal><blockquote>“${c.family.quote}”</blockquote><figcaption>${c.family.by}</figcaption><p>${c.family.cert}</p></figure></div></div></section>

<section class="svc" id="services"><div class="pin"><div class="track">${`<div class="svc-h">${H('h2', c.services.h)}<p>${c.services.sub}</p></div>`}${c.services.items.map((s, i) => `<article class="sv v${i % 4}"><div class="sv-i">${img(s.img, s.alt, { sizes: '(max-width:900px) 74vw, 34vw' })}</div><div><h3>${s.h}</h3><p>${s.p}</p></div></article>`).join('')}</div></div></section>

<section class="menu" id="walk-in"><div class="sheet"><div class="m-l">${H('h2', c.walkin.h)}<p>${c.walkin.p}</p><p class="when">${c.walkin.when}</p><a class="txt" href="${biz.maps}" target="_blank" rel="noopener">${biz.street}, ${biz.city}. Get directions</a></div>
<div class="m-r"><h3>Walk-in prices</h3><dl>${c.walkin.list.map(([n, p]) => `<div><dt>${esc(n)}</dt><i></i><dd>${p}</dd></div>`).join('')}</dl><p class="fine">${c.walkin.fine}</p></div></div></section>

<section class="pup" id="puppy"><div class="wrap pup-g"><div class="cmp" id="cmp" style="--x:50%">${img('pup-before', 'A shaggy white puppy on the grooming table before his first haircut')}${img('pup-after', 'The same puppy after his first haircut, fluffy and tidy', { cls: 'af' })}<span class="bar" aria-hidden="true"><b></b></span><input type="range" min="0" max="100" value="50" aria-label="Compare before and after the first haircut"></div>
<div>${H('h2', c.puppy.h)}<p class="lead">${c.puppy.p}</p><p class="cap">${c.puppy.cap}</p></div></div></section>

<section class="book" id="book"><div class="wall"></div><div class="wrap">${H('h2', c.book.h)}<p class="lead">${c.book.p}</p>
<ol>${c.book.steps.map(s => `<li data-reveal><h3>${s.h}</h3><p>${s.p}</p></li>`).join('')}</ol>
<a class="big" href="tel:${biz.tel}"><span>${biz.phone}</span><svg viewBox="0 0 1200 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M6 44C180 14 330 62 520 40S900 18 1194 34"/></svg></a>
<p class="b-f"><b>${c.book.urgency}</b><span>${biz.hours}. <a href="${biz.maps}" target="_blank" rel="noopener">${biz.street}, ${biz.city}, Manitoba</a></span></p></div></section>
</main>

<footer><div class="wrap f-g"><img class="f-logo" src="${A}/logo/logo-stacked-on-dark.svg" width="1320" height="1130" alt="Town N’ Country Grooming &amp; Pet Supplies" loading="lazy">
<div class="f-c"><div><h3>Visit</h3><p><a href="${biz.maps}" target="_blank" rel="noopener">${biz.street}<br>${biz.city}, Manitoba ${biz.postal}</a></p><p>Wheelchair accessible</p></div><div><h3>Call</h3><p><a href="tel:${biz.tel}">${biz.phone}</a></p><p>Monday to Thursday<br>9 am to 5 pm</p></div><div><h3>See the dogs</h3><p><a href="${biz.ig}" target="_blank" rel="noopener">Instagram</a><br><a href="${biz.fb}" target="_blank" rel="noopener">Facebook</a></p></div></div>
<p class="f-e">${esc(biz.name)}. Family run in Morden since 1997.</p></div></footer>

<div class="dock" id="dock"><a class="btn" href="tel:${biz.tel}"><span>Call ${biz.phone}</span></a><a class="txt" href="#walk-in">Walk-in prices</a></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>
<script src="https://unpkg.com/lenis@1.1.14/dist/lenis.min.js" defer></script>
<script src="_shared/premium2.js" defer></script><script src="salon.js" defer></script></body></html>`;
};
export { plain };

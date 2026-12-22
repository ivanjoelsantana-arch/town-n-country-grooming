// stamp.mjs : site.config.mjs + templates/salon.* + engine -> dist/<slug>/ (self-contained)
import config from './site.config.mjs'; import { page } from './templates/salon.mjs';
import { mkdirSync, writeFileSync, copyFileSync, cpSync } from 'node:fs';
const d = `dist/${config.slug}`, work = `work/${config.slug}/assets`;
mkdirSync(`${d}/_shared`, { recursive: true });
cpSync(work, `${d}/assets`, { recursive: true }); cpSync('../logo', `${d}/assets/logo`, { recursive: true });
let html = page(config, work);
if (/—|--(?=[ \w]*[a-z]* )(?!.*:)/.test(html.replace(/<style>.*?<\/style>|<script.*?<\/script>|style="[^"]*"/gs, '').replace(/<[^>]+>/g, ''))) throw new Error('em dash or double hyphen in the copy');
writeFileSync(`${d}/index.html`, html);
for (const f of ['salon.css', 'salon.js']) copyFileSync(`templates/${f}`, `${d}/${f}`);
for (const f of ['premium2.css', 'premium2.js']) copyFileSync(`engine/${f}`, `${d}/_shared/${f}`);
console.log(`stamped ${d}/index.html`, (html.length / 1024).toFixed(0) + 'KB');

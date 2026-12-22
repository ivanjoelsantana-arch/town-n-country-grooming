# Town 'N Country Grooming & Pet Supplies

Website for Town 'N Country Grooming & Pet Supplies, Morden, Manitoba.

- Live site: https://town-n-country-grooming.vercel.app, served by Vercel from `site-kit/dist/town-n-country/` (static, no build step on Vercel).
- Edit copy, reviews, prices and colours in `site-kit/site.config.mjs`.
- Page markup, styles and behaviour: `site-kit/templates/salon.mjs`, `salon.css`, `salon.js`.
- Logo files: `logo/`, drawn by `site-kit/brand/lockups.mjs`.
- Rebuild locally (needs Node, `cwebp`, `ffmpeg`, Google Chrome): `cd site-kit && ./build.sh`, then commit `site-kit/dist/` and push. Vercel redeploys on every push to `main`.

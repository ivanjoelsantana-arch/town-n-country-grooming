// brand/reel.mjs : photos/makeover-reel.mp4 -> smooth scrub frames in work/town-n-country/assets/makeover
// The reel is handheld and hard cut. This measures the camera shake, replaces it with one smooth camera move per shot,
// drops the jerky shots, dissolves between the rest, and spaces the frames evenly. Run: node brand/reel.mjs [outDir]
import { execFileSync, execFile } from 'node:child_process'; import { mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { promisify } from 'node:util';
const SRC = 'photos/makeover-reel.mp4', OUT = process.argv[2] || 'work/town-n-country/assets/makeover', W = 720, H = 980, OW = 640, OH = 872, Q = '74', ZOOM = 1.075, FADE = 10;
// source frames (counted from 1.1s, 30 a second) and how many finished frames each becomes
const SHOTS = [{ a: 0, b: 21, n: 36 }, { a: 64, b: 107, n: 38 }, { a: 137, b: 177, n: 38 }];
const raw = (vf, fmt) => execFileSync('ffmpeg', ['-v', 'error', '-ss', '1.1', '-i', SRC, '-vf', `crop=${W}:${H}:0:150${vf}`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', fmt, '-'], { maxBuffer: 2 ** 31 - 1 });
const LV = [[90, 122], [180, 244], [360, 490]], gray = LV.map(([w, h]) => raw(`,scale=${w}:${h}:flags=area`, 'gray')), rgb = raw('', 'rgb24'), S3 = W * H * 3;

// camera move between two frames: shift, turn and zoom that best line them up (robust least squares, coarse to fine)
export const align = (G, i, j, lv = LV) => { let q = [1, 0, 0, 0];   // x' = a x - b y + tx, y' = b x + a y + ty, centred, in units of frame width
  lv.forEach(([w, h], l) => { const g = G[l], P = i * w * h, C = j * w * h; for (let it = 0; it < 14; it++) { const A = new Float64Array(16), B = new Float64Array(4);
    for (let y = 3; y < h - 3; y += l + 1) for (let x = 3; x < w - 3; x += l + 1) { const u = (x - w / 2) / w, v = (y - h / 2) / w, X = (q[0] * u - q[1] * v + q[2]) * w + w / 2, Y = (q[1] * u + q[0] * v + q[3]) * w + h / 2; if (X < 1 || Y < 1 || X >= w - 2 || Y >= h - 2) continue;
      const x0 = X | 0, y0 = Y | 0, fx = X - x0, fy = Y - y0, o = P + y0 * w + x0, s = k => (g[k] * (1 - fx) + g[k + 1] * fx) * (1 - fy) + (g[k + w] * (1 - fx) + g[k + w + 1] * fx) * fy, r = g[C + y * w + x] - s(o), gx = (s(o + 1) - s(o - 1)) / 2 * w, gy = (y0 > 1 && y0 < h - 3 ? (s(o + w) - s(o - w)) / 2 : 0) * w, k = 1 / (1 + (r / 7) ** 2), J = [gx * u + gy * v, gy * u - gx * v, gx, gy];
      for (let m = 0; m < 4; m++) { B[m] += k * J[m] * r; for (let n = 0; n < 4; n++) A[m * 4 + n] += k * J[m] * J[n]; } }
    const d = solve(A, B, 4); d.forEach((z, m) => q[m] += z); if (Math.hypot(...d) < 1e-6) break; } }); return q; };
const solve = (A, B, n) => { A = Array.from({ length: n }, (_, i) => [...A.slice(i * n, i * n + n), B[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } } return A.map((r, i) => r[n] / r[i]); };
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[1] * q[0] + p[0] * q[1], p[0] * q[2] - p[1] * q[3] + p[2], p[1] * q[2] + p[0] * q[3] + p[3]];
const inv = q => { const d = q[0] ** 2 + q[1] ** 2, a = q[0] / d, b = -q[1] / d; return [a, b, -(a * q[2] - b * q[3]), -(b * q[2] + a * q[3])]; };
const fit = (v, deg) => { const n = v.length, m = deg + 1, A = new Float64Array(m * m), B = new Float64Array(m); v.forEach((y, i) => { const t = i / (n - 1) * 2 - 1; for (let r = 0; r < m; r++) { B[r] += y * t ** r; for (let c = 0; c < m; c++) A[r * m + c] += t ** (r + c); } }); const k = solve(A, B, m); return i => { const t = i / (n - 1) * 2 - 1; return k.reduce((s, z, r) => s + z * t ** r, 0); }; };

const cub = f => [((-f + 2) * f - 1) * f / 2, ((3 * f - 5) * f * f + 2) / 2, (((-3 * f + 4) * f + 1) * f) / 2, (f - 1) * f * f / 2];
const warp = (fr, q) => { const o = new Float32Array(OW * OH * 3), base = fr * S3; let miss = 0;
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const u = (x + .5 - OW / 2) / OW / ZOOM, v = (y + .5 - OH / 2) / OW / ZOOM; let X = (q[0] * u - q[1] * v + q[2]) * W + W / 2 - .5, Y = (q[1] * u + q[0] * v + q[3]) * W + H / 2 - .5; if (X < 0 || Y < 0 || X > W - 1 || Y > H - 1) miss++;
    X = Math.min(W - 1.001, Math.max(0, X)); Y = Math.min(H - 1.001, Math.max(0, Y)); const x0 = X | 0, y0 = Y | 0, wx = cub(X - x0), wy = cub(Y - y0), k = (y * OW + x) * 3; let r = 0, g = 0, b = 0;
    for (let j = 0; j < 4; j++) { const yy = Math.min(H - 1, Math.max(0, y0 + j - 1)) * W; for (let i = 0; i < 4; i++) { const p = base + (yy + Math.min(W - 1, Math.max(0, x0 + i - 1))) * 3, w = wx[i] * wy[j]; r += w * rgb[p]; g += w * rgb[p + 1]; b += w * rgb[p + 2]; } } o[k] = r; o[k + 1] = g; o[k + 2] = b; }
  return [o, miss / OW / OH]; };

let worst = 0; const strips = SHOTS.map(({ a, b, n }, si) => { const cum = [[1, 0, 0, 0]]; for (let f = a + 1; f <= b; f++) cum.push(mul(cum.at(-1), align(gray, f - 1, f)));   // cum maps frame f back to the shot's first frame
  const ch = [q => Math.log(Math.hypot(q[0], q[1])), q => Math.atan2(q[1], q[0]), q => q[2], q => q[3]].map(k => fit(cum.map(k), 2)), path = t => { const s = Math.exp(ch[0](t)), r = ch[1](t); return [s * Math.cos(r), s * Math.sin(r), ch[2](t), ch[3](t)]; };
  const shake = cum.map((q, i) => { const p = path(i); return Math.hypot(p[2] - q[2], p[3] - q[3]) * 100; }); console.log(`shot ${si + 1}: shake removed, up to ${Math.max(...shake).toFixed(2)}% of the width`);
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1) * (b - a), f = Math.min(b - a - 1, Math.floor(t)), k = t - f, cam = path(t), [A, m1] = warp(a + f, mul(inv(cum[f]), cam)); worst = Math.max(worst, m1); if (k < .02) return A;
    const [B, m2] = warp(a + f + 1, mul(inv(cum[f + 1]), cam)); worst = Math.max(worst, m2); for (let z = 0; z < A.length; z++) A[z] += (B[z] - A[z]) * k; return A; }); });
let film = strips[0]; for (const s of strips.slice(1)) { const L = film.length - FADE; for (let i = 0; i < FADE; i++) { const t = (i + 1) / (FADE + 1), k = t * t * (3 - 2 * t), A = film[L + i], B = s[i]; for (let z = 0; z < A.length; z++) A[z] += (B[z] - A[z]) * k; } film = film.concat(s.slice(FADE)); }
rmSync(OUT + '/.t', { recursive: true, force: true }); mkdirSync(OUT + '/.t', { recursive: true }); const run = promisify(execFile), jobs = film.map((f, i) => async () => { const n = String(i + 1).padStart(3, '0'), p = `${OUT}/.t/${n}.ppm`; writeFileSync(p, Buffer.concat([Buffer.from(`P6\n${OW} ${OH}\n255\n`), Buffer.from(Uint8ClampedArray.from(f))])); await run('cwebp', ['-quiet', '-q', Q, '-m', '6', p, '-o', `${OUT}/${n}.webp`]); });
await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); })); rmSync(OUT + '/.t', { recursive: true });
console.log(`${film.length} frames, dissolves at ${SHOTS[0].n - FADE} and ${SHOTS[0].n - FADE + SHOTS[1].n - FADE}, edge missing at worst ${(worst * 100).toFixed(2)}%`);

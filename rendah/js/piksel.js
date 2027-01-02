/* MateMagik — 🐾 Geng Haiwan Piksel: a 2D pixel platformer in the classic stomp-and-power-up style, with maths built in.
   All art is drawn in code (no image files), every character is our own.
   - 6 animals, each with its own power, and 7 skins each; unlocked with coins earned in the game.
   - 1000 levels: 100 worlds × 10 (boss every 10th — stomp it 3 times); 8 themes (Kampung, Sungai, Hutan, Gua, Pantai, Gunung, Bandar, Atas Awan) with living backgrounds.
   - No maths inside a level: power blocks give power-ups. Maths is asked to UNLOCK each new level (wrong = another question + the working).
   - The sister speed game ⚡ Kancil Kilat lives in kancil.js and reuses the art/sounds/save through window.PIXCORE.
   - 1 player, 2–4 players on one screen (keyboard / gamepads), or an online race by room code (each on their own device).
   Used by Tahun 1–6 (questions from the curriculum) and Menengah (built-in Form 1–5 generator). */
(function () {
  'use strict';
  const L = (a, b) => (window.L ? window.L(a, b) : a);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let XT = 0, XB = 0; const TS = 16, VH = 15; // tile size (px) and level height (tiles)
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function shade(hex, f) { // f<0 darker, f>0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, p = Math.abs(f); r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // ---------------- config + save (per profile, in this device) ----------------
  let CFG = { mode: 'r', grade: 3, pid: 'guest', name: 'Pemain', genQ: null, back: '#/' };
  let SAVE = null;
  const SKEY = () => 'mm_piksel_' + CFG.mode + '_' + CFG.pid;
  // Progress is kept on this device AND in the player's cloud profile (CFG.cloud / CFG.sync from the app), so a new
  // phone, a reinstalled app or a cleared browser gets coins, skins and levels back. The newer copy wins.
  const prog = (x) => (x ? (+x.top || 0) * 1e6 + (+x.ktop || 0) * 1e3 + Object.values(x.own || {}).reduce((n, a) => n + (a ? a.length : 0), 0) + (+x.coins || 0) / 1e5 : -1);
  let syncT = 0;
  function load() {
    let s = null, c = null; try { s = JSON.parse(localStorage.getItem(SKEY()) || 'null'); } catch (e) { /* */ }
    try { c = CFG.cloud ? CFG.cloud() : null; c = c ? JSON.parse(JSON.stringify(c)) : null; } catch (e) { c = null; }
    // Never lose progress: the two copies are MERGED (highest level reached in both games, every skin owned,
    // every level record, season trials); coins and the chosen animal come from the newer copy.
    // (Before, the newer copy simply replaced the other — a phone with less progress could undo levels.)
    const m = mergeSave(s, c);
    SAVE = Object.assign({ coins: 0, own: { kucing: ['oren'] }, sel: { a: 'kucing', k: 'oren' }, lv: {}, music: true, party: [] }, m || {});
    capCoins(); migrateTop(SAVE.lv, 'top');
    try { if (s) localStorage.setItem(SKEY() + '_bak', JSON.stringify(s)); localStorage.setItem(SKEY(), JSON.stringify(SAVE)); } catch (e) { /* */ }
    if (CFG.sync && JSON.stringify(m) !== JSON.stringify(c)) cloudSoon(); // the cloud copy is missing something → send the merged one up
  }
  function mergeSave(a, b) {
    if (!a || !b) return a || b || null;
    const nw = (+a.t || 0) >= (+b.t || 0) ? a : b, od = nw === a ? b : a, m = JSON.parse(JSON.stringify(nw));
    const mx = (k) => { const v = Math.max(+a[k] || 0, +b[k] || 0); if (v) m[k] = v; };
    mx('top'); mx('ktop');
    m.own = m.own || {}; Object.entries(od.own || {}).forEach(([an, ks]) => { m.own[an] = [...new Set([...(m.own[an] || []), ...(ks || [])])]; });
    ['lv', 'kk'].forEach((f) => { const A = od[f] || {}; if (!Object.keys(A).length) return; m[f] = m[f] || {}; Object.entries(A).forEach(([k, r]) => { const q = m[f][k]; if (!q) m[f][k] = r; else if (r && typeof r === 'object' && typeof q === 'object') { m[f][k] = Object.assign({}, r, q, { done: !!(q.done || r.done), stars: Math.max(q.stars || 0, r.stars || 0) }); if (q.best || r.best) m[f][k].best = Math.min(q.best || 1e9, r.best || 1e9); } }); });
    ['seen', 'tried', 'trial'].forEach((f) => { if (od[f]) m[f] = Object.assign({}, od[f], m[f] || {}); });
    return m;
  }
  function cloudSoon() { if (!CFG.sync) return; clearTimeout(syncT); syncT = setTimeout(() => { try { CFG.sync(JSON.parse(JSON.stringify(SAVE))); } catch (e) { /* */ } }, 1500); }
  const capCoins = () => { SAVE.coins = Math.min(99999, Math.max(0, Math.round(+SAVE.coins || 0))); }; // full purse: 99,999
  function save() { capCoins(); SAVE.t = Date.now(); try { localStorage.setItem(SKEY(), JSON.stringify(SAVE)); } catch (e) { /* */ } cloudSoon(); }

  // ---------------- animals & skins ----------------
  // skin: [id, ms, en, cost, main, light, dark, deco]
  const ANIMALS = [
    { id: 'kucing', ms: 'Kucing', en: 'Cat', cost: 0, shape: 'cat', pw: 'double', pms: 'Lompat dua kali', pen: 'Double jump', spd: 1, jmp: 1,
      skins: [['oren', 'Oren', 'Ginger', 0, '#f39c3d', '#fff0d6', '#c96a1c', 'tabby'], ['kaliko', 'Kaliko', 'Calico', 150, '#ffffff', '#fff7ec', '#c9b8a8', 'calico'], ['hitam', 'Si Hitam', 'Midnight', 200, '#3b3b4a', '#626277', '#24242f', ''], ['kelabu', 'Kelabu Belang', 'Grey Tabby', 250, '#9aa3ad', '#e6eaee', '#646c76', 'tabby'], ['siam', 'Siam', 'Siamese', 350, '#f3e6cf', '#fffaf0', '#6b4a3a', 'points'], ['salji', 'Kucing Salji', 'Snow Cat', 500, '#ffffff', '#f2f7ff', '#b9c6d6', 'santa'], ['raja', 'Raja Kucing', 'Cat King', 900, '#f39c3d', '#fff0d6', '#c96a1c', 'crown']] },
    { id: 'arnab', ms: 'Arnab', en: 'Rabbit', cost: 300, shape: 'rabbit', pw: 'high', pms: 'Lompat paling tinggi', pen: 'Highest jump', spd: 1, jmp: 1.22,
      skins: [['putih', 'Arnab Putih', 'Snow Bunny', 0, '#ffffff', '#ffeef4', '#c7c0d0', ''], ['coklat', 'Coklat', 'Cocoa', 150, '#b07a4f', '#f3dcc6', '#7f5333', ''], ['kelabu', 'Kelabu', 'Grey', 200, '#a3a7b5', '#eceef3', '#6c7080', ''], ['bintang', 'Arnab Bintang', 'Star Bunny', 350, '#ffffff', '#ffeef4', '#c7c0d0', 'glasses'], ['sukan', 'Arnab Sukan', 'Sporty', 400, '#b07a4f', '#f3dcc6', '#7f5333', 'cap:#2f80ed'], ['merah', 'Arnab Riben', 'Ribbon', 450, '#fff4f7', '#ffffff', '#d7a9b8', 'bow:#ff4d8d'], ['raja', 'Raja Arnab', 'Rabbit King', 900, '#ffffff', '#ffeef4', '#c7c0d0', 'crown']] },
    { id: 'kancil', ms: 'Sang Kancil', en: 'Mousedeer', cost: 500, shape: 'kancil', pw: 'speed', pms: 'Paling laju (bintang Kancil Kilat!)', pen: 'Fastest (Kancil Kilat star!)', spd: 1.35, jmp: 1,
      skins: [['coklat', 'Kancil Hutan', 'Forest', 0, '#b9773f', '#f6dfc0', '#7d4c24', ''], ['emas', 'Kancil Emas', 'Golden', 250, '#e0a93a', '#fff0c7', '#a8761b', ''], ['malam', 'Kancil Malam', 'Night', 300, '#5a4a6e', '#cfc3df', '#382c48', ''], ['pahlawan', 'Kancil Pahlawan', 'Hero', 400, '#b9773f', '#f6dfc0', '#7d4c24', 'scarf:#e53935'], ['laju', 'Kancil Laju', 'Racer', 500, '#b9773f', '#f6dfc0', '#7d4c24', 'glasses'], ['biru', 'Kancil Kilat', 'Lightning', 650, '#3b82f6', '#dbeafe', '#1e4fb3', 'scarf:#ffd23f'], ['raja', 'Raja Kancil', 'Kancil King', 1000, '#e0a93a', '#fff0c7', '#a8761b', 'crown']] },
    { id: 'beruang', ms: 'Beruang Madu', en: 'Sun Bear', cost: 700, shape: 'bear', pw: 'pound', pms: 'Hentak bumi (tekan ⬇ di udara): pecah bata!', pen: 'Ground pound (⬇ in the air): breaks bricks!', spd: 0.95, jmp: 0.97,
      skins: [['hitam', 'Beruang Madu', 'Sun Bear', 0, '#2f2722', '#4a3d35', '#1c1612', 'sunbear'], ['coklat', 'Beruang Coklat', 'Brown Bear', 250, '#8a5a3b', '#d9b48f', '#5e3b25', ''], ['kutub', 'Beruang Kutub', 'Polar Bear', 350, '#f5f7fa', '#ffffff', '#c2cad6', ''], ['madu', 'Si Madu', 'Honey', 400, '#e3a23b', '#ffe3a8', '#a86f1c', 'scarf:#7c5cff'], ['topi', 'Beruang Kapten', 'Captain', 450, '#2f2722', '#4a3d35', '#1c1612', 'cap:#e53935'], ['salji', 'Beruang Salji', 'Snowy', 500, '#f5f7fa', '#ffffff', '#c2cad6', 'santa'], ['raja', 'Raja Beruang', 'Bear King', 1000, '#2f2722', '#4a3d35', '#1c1612', 'crown']] },
    { id: 'harimau', ms: 'Harimau Malaya', en: 'Malayan Tiger', cost: 1000, shape: 'tiger', pw: 'dash', pms: 'Laju + lantunan pijak tinggi', pen: 'Fast + big stomp bounce', spd: 1.2, jmp: 1.05,
      skins: [['oren', 'Harimau Malaya', 'Malayan Tiger', 0, '#f28a1e', '#fff3e0', '#2b1d14', 'stripes'], ['putih', 'Harimau Putih', 'White Tiger', 350, '#f4f2ee', '#ffffff', '#2b2b35', 'stripes'], ['kumbang', 'Harimau Kumbang', 'Black Panther', 400, '#2d2b36', '#4a4757', '#15141b', ''], ['emas', 'Harimau Emas', 'Golden Tiger', 500, '#f7c948', '#fff7d6', '#8a5a00', 'stripes'], ['gaya', 'Harimau Bergaya', 'Cool Tiger', 550, '#f28a1e', '#fff3e0', '#2b1d14', 'stripes,glasses'], ['wira', 'Harimau Wira', 'Hero Tiger', 600, '#f28a1e', '#fff3e0', '#2b1d14', 'stripes,scarf:#2f80ed'], ['raja', 'Raja Rimba', 'Jungle King', 1200, '#f28a1e', '#fff3e0', '#2b1d14', 'stripes,crown']] },
    { id: 'kenyalang', ms: 'Kenyalang', en: 'Hornbill', cost: 1300, shape: 'bird', pw: 'glide', pms: 'Melayang (tahan lompat semasa jatuh)', pen: 'Glide (hold jump while falling)', spd: 1.05, jmp: 1,
      skins: [['hitam', 'Kenyalang', 'Rhinoceros Hornbill', 0, '#26232b', '#f4f4f4', '#141218', ''], ['merah', 'Kenyalang Merah', 'Crimson', 300, '#b3263a', '#ffe3e8', '#6e1220', ''], ['biru', 'Kenyalang Biru', 'Sky', 350, '#2f6fd6', '#e3efff', '#1a3f80', ''], ['hijau', 'Kenyalang Hutan', 'Forest', 400, '#2e8b57', '#e4f7ec', '#195233', ''], ['gaya', 'Kenyalang Bergaya', 'Cool Hornbill', 500, '#26232b', '#f4f4f4', '#141218', 'glasses'], ['skaf', 'Kenyalang Pengembara', 'Explorer', 550, '#26232b', '#f4f4f4', '#141218', 'scarf:#ffd23f'], ['raja', 'Raja Langit', 'Sky King', 1300, '#26232b', '#f4f4f4', '#141218', 'crown']] },
  ];
  const AN = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));
  const skinOf = (a, k) => (AN[a] || ANIMALS[0]).skins.find((s) => s[0] === k) || (AN[a] || ANIMALS[0]).skins[0];
  // ---------------- 30+ skins per animal: colours, outfits, Epic, Legendary and limited SEASON skins ----------------
  // skin row: [id, ms, en, cost, main, light, dark, deco, rarity, season]; rarity: biasa · jarang · epik · lagenda · musim
  // Malaysian festivals (dates by year; outside the table a typical window is used). Season skins are sold only in season, but stay yours forever.
  const FEST = { cny: { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03' }, raya: { 2026: '03-21', 2027: '03-10', 2028: '02-26', 2029: '02-14', 2030: '02-04' }, deepa: { 2026: '11-08', 2027: '10-28', 2028: '10-17', 2029: '11-05', 2030: '10-25' } };
  const DAY = 864e5, dt = (y, md) => new Date(y + '-' + md + 'T00:00:00+08:00').getTime();
  const SEASONS = [
    { id: 'tahunbaru', i: '🎆', ms: 'Tahun Baru', en: 'New Year', deco: 'party,glasses', win: (y) => [dt(y - 1, '12-26'), dt(y, '01-10') + DAY] },
    { id: 'cny', i: '🧧', ms: 'Tahun Baru Cina', en: 'Chinese New Year', deco: 'cnycap,samfu', win: (y) => { const d = dt(y, (FEST.cny[y] || '02-05')); return [d - 14 * DAY, d + 16 * DAY]; } },
    { id: 'raya', i: '🌙', ms: 'Hari Raya', en: 'Hari Raya', deco: 'songkok,samping', win: (y) => { const d = dt(y, (FEST.raya[y] || '03-01')); return [d - 14 * DAY, d + 31 * DAY]; } },
    { id: 'durian', i: '🍈', ms: 'Musim Durian', en: 'Durian Season', deco: 'durian', win: (y) => [dt(y, '06-15'), dt(y, '08-31') + DAY] },
    { id: 'merdeka', i: '🇲🇾', ms: 'Merdeka', en: 'Merdeka', deco: 'flag', win: (y) => [dt(y, '08-15'), dt(y, '09-20') + DAY] },
    { id: 'deepa', i: '🪔', ms: 'Deepavali', en: 'Deepavali', deco: 'garland', win: (y) => { const d = dt(y, (FEST.deepa[y] || '10-28')); return y === 2028 ? [dt(y, '10-03'), dt(y, '11-25')] : [d - 14 * DAY, d + 11 * DAY]; } }, // 2028 sources differ (17 Oct / 15 Nov): wide window
    { id: 'tengkujuh', i: '🌧️', ms: 'Musim Tengkujuh', en: 'Monsoon', deco: 'raincoat', win: (y) => [dt(y - 1, '11-01'), dt(y, '03-15') + DAY], win2: (y) => [dt(y, '11-01'), dt(y + 1, '03-15') + DAY] },
    { id: 'krismas', i: '🎄', ms: 'Krismas', en: 'Christmas', deco: 'santa,scarf:#2fbf71', win: (y) => [dt(y, '12-01'), dt(y, '12-31') + DAY] },
  ];
  const SEA = Object.fromEntries(SEASONS.map((x) => [x.id, x]));
  function seasonState(id, now = Date.now()) { // { on, left (ms), next (start ms) }
    const S = SEA[id]; if (!S) return { on: false }; const y = new Date(now).getFullYear(); let next = Infinity;
    for (const yy of [y - 1, y, y + 1, y + 2]) for (const w of [S.win, S.win2].filter(Boolean)) { const [a, b] = w(yy); if (now >= a && now < b) return { on: true, left: b - now }; if (a > now && a < next) next = a; }
    return { on: false, next };
  }
  const COLOURS = [['pastel', 'Merah Jambu Pastel', 'Pastel Pink', 150, '#ffc6e0', '#fff0f6', '#d98fb0'], ['pudina', 'Pudina', 'Mint', 150, '#a8ecc9', '#ecfff5', '#5fb88b'], ['lavender', 'Lavender', 'Lavender', 200, '#c9b6ff', '#f3eeff', '#8e78d6'], ['langit', 'Biru Langit', 'Sky Blue', 200, '#9fd6ff', '#eef8ff', '#5a9fd6'], ['milo', 'Coklat Susu', 'Milk Chocolate', 200, '#a9744f', '#f0d7bf', '#6f4a2f'], ['senja', 'Oren Senja', 'Sunset Orange', 250, '#ff9a5a', '#ffe6d2', '#c9612a'], ['asap', 'Kelabu Asap', 'Smoky Grey', 250, '#8f97a3', '#e3e7ec', '#5c636e'], ['teh', 'Teh Tarik', 'Teh Tarik', 300, '#d8a96f', '#fff1dc', '#9c7040']];
  const OUTFITS = [['kapten', 'Kapten Merah', 'Red Captain', 300, 'cap:#e53935'], ['dj', 'DJ Rentak', 'DJ Beats', 350, 'headphones'], ['jelajah', 'Penjelajah', 'Explorer', 350, 'glasses,scarf:#2f80ed'], ['riben', 'Riben Ungu', 'Purple Bow', 300, 'bow:#7c5cff'], ['beanie', 'Topi Bulu', 'Beanie', 300, 'beanie:#2fbf71'], ['bintang', 'Bintang Pentas', 'Stage Star', 450, 'glasses,scarf:#ff5dd8,bow:#ffd23f']];
  const EPICS = [['galaksi', 'Galaksi', 'Galaxy', 1200, '#2b1d5c', '#4a3a8c', '#160f33', 'galaxy,aura:#9b6bff', 'epik'], ['pelangi', 'Pelangi', 'Rainbow', 1100, '#ff5d6c', '#fff6c8', '#a23a7a', 'rainbow,aura:#ffd23f', 'epik'], ['neon', 'Neon Malam', 'Neon Night', 1000, '#232338', '#3a3a5c', '#12121e', 'neon,glasses,aura:#7fe7ff', 'epik'],
    ['emas', 'Emas Diraja', 'Royal Gold', 2500, '#f7c948', '#fff4c2', '#a87a10', 'gold,crown,aura:#ffd23f,spark', 'lagenda'], ['api', 'Api Lagenda', 'Legend Flame', 3000, '#e5484d', '#ffd23f', '#8a1c1c', 'flame,aura:#ff7a2e,spark', 'lagenda']];
  ANIMALS.forEach((an) => {
    an.skins.forEach((s) => { s[8] = s[0] === 'raja' ? 'lagenda' : s[3] >= 450 ? 'jarang' : 'biasa'; });
    const b = an.skins[0], baseDeco = (b[7] || '').split(',').filter((d) => d === 'stripes' || d === 'tabby' || d === 'sunbear');
    COLOURS.forEach(([id, ms, en, c, m, l, d]) => an.skins.push([id, ms, en, c, m, l, d, baseDeco.join(','), c >= 250 ? 'jarang' : 'biasa']));
    OUTFITS.forEach(([id, ms, en, c, deco]) => an.skins.push([id, ms, en, c, b[4], b[5], b[6], baseDeco.concat(deco).join(','), 'jarang']));
    EPICS.forEach(([id, ms, en, c, m, l, d, deco, r]) => an.skins.push([id, ms, en, c, m, l, d, deco, r]));
    SEASONS.forEach((S) => an.skins.push(['m-' + S.id, S.ms, S.en, 400, b[4], b[5], b[6], baseDeco.concat(S.deco.split(',')).join(','), 'musim', S.id]));
  });
  const RAR = { biasa: { ms: 'Biasa', en: 'Common', c: '#9aa3ad' }, jarang: { ms: 'Jarang', en: 'Rare', c: '#2f80ed' }, epik: { ms: 'Epik', en: 'Epic', c: '#9b6bff' }, lagenda: { ms: 'Lagenda', en: 'Legendary', c: '#f0a020' }, musim: { ms: 'Musim', en: 'Season', c: '#ff5d8f' } };
  // visual extras drawn around the animal (glow aura, sparkles)
  const skinFx = (a, k) => { const d = (skinOf(a, k)[7] || '').split(','), au = d.find((x) => x.startsWith('aura:')); return { aura: au ? au.split(':')[1] : '', spark: d.includes('spark') }; };
  // rarity of a skin + its glow colour — Legendary (and a lighter version for Epic) get extra effects in both games
  const legOf = (a, k) => { const sk = skinOf(a, k), fx = skinFx(a, k); return { r: sk[8] || 'biasa', aura: fx.aura || sk[5] || '#ffd23f' }; };
  // phone buttons dressed in the animal's glow: shimmering gold-ish ring for Legendary, a soft ring for Epic
  function touchFx(root, a, k) {
    const t = root && root.querySelector('.pk-touch'); if (!t) return; const lg = legOf(a, k);
    t.classList.toggle('leg', lg.r === 'lagenda'); t.classList.toggle('epic', lg.r === 'epik'); t.style.setProperty('--aura', lg.aura);
  }
  function auraFx(c, a, k, x, y, r, t) {
    const fx = skinFx(a, k); if (!fx.aura) return; const pul = 1 + Math.sin(t * 0.12) * 0.12, g = c.createRadialGradient(x, y, 1, x, y, r * pul);
    g.addColorStop(0, fx.aura + 'aa'); g.addColorStop(1, fx.aura + '00'); c.fillStyle = g; c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    if (fx.spark) for (let i = 0; i < 4; i++) { const a2 = t * 0.07 + i * 1.57, sx = x + Math.cos(a2) * r * 0.8, sy = y + Math.sin(a2 * 1.3) * r * 0.7; c.fillStyle = (t + i * 7) % 20 < 10 ? '#ffffff' : fx.aura; c.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 5); c.fillRect(Math.round(sx) - 2, Math.round(sy), 5, 1); }
  }

  // ---------------- pixel sprites (drawn on an 18×18 grid, cached) ----------------
  const SPR = new Map();
  const OUT = '#2a1f2e';
  function grid(W, H) { const G = []; for (let y = 0; y < H; y++) G.push(new Array(W).fill(null)); return G; }
  function painter(G) {
    const W = G[0].length, H = G.length;
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) G[y][x] = c; };
    const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry; if (dx * dx + dy * dy <= 1.05) set(x, y, c); } };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
    return { set, ell, rect };
  }
  function toCanvas(G, outline = OUT) {
    const W = G[0].length, H = G.length, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let col = G[y][x];
      if (!col && outline) { const n = (xx, yy) => yy >= 0 && yy < H && xx >= 0 && xx < W && G[yy][xx] && G[yy][xx] !== OUT; if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) col = outline; }
      if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    }
    return cv;
  }
  // fr: 0 idle, 1 run A, 2 run B, 3 jump, 4 glide/pound
  function animalSprite(aid, kid, fr) {
    const key = aid + '|' + kid + '|' + fr; if (SPR.has(key)) return SPR.get(key);
    const an = AN[aid] || ANIMALS[0], sk = skinOf(aid, kid), [, , , , main, light, dark, decoS] = sk, deco = (decoS || '').split(',');
    const has = (d) => deco.some((x) => x.split(':')[0] === d), arg = (d) => { const x = deco.find((y) => y.split(':')[0] === d); return x && x.split(':')[1]; };
    const G = grid(18, 18), { set, ell, rect } = painter(G), s = an.shape;
    // fr 5..10 = a 6-step run cycle with four jointed legs (fr 1/2 kept for older callers)
    const cyc = fr >= 5 && fr <= 10 ? (fr - 5) / 6 : -1;
    const bob = cyc >= 0 ? [0, -1, -1, 0, -1, -1][fr - 5] : fr === 2 || fr === 13 ? -1 : 0, air = fr === 3 || fr === 4;
    // idle extras: 11 blink, 12 tail/ear twitch, 13 breathe in
    const blink = fr === 11, twitch = fr === 12;
    const leg = shade(main, -0.22), pink = '#ff8fb1', eye = '#1d1726';
    const points = has('points'), tail = points ? dark : main;
    // body + head geometry
    let hx = 10.5, hy = 6.6 + bob, bx = 8.5, by = 12.2 + bob;
    if (s === 'kancil') { hx = 12; hy = 5.8 + bob; bx = 8; by = 10.8 + bob; }
    if (s === 'bird') { hx = 11; hy = 6 + bob; bx = 8.5; by = 11 + bob; }
    // legs
    const seg = (x0, y0, x1, y1, c, w) => { const n = Math.max(2, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; set(x, y, c); if (w > 1) set(x + 0.5, y, c); } };
    if (cyc >= 0 && s !== 'bird') {
      // hips, leg reach and lift per body type; gallop: back pair, then front pair half a stride later
      // short, quick little steps (cute chibi style)
      const K = s === 'kancil' ? { hy: 13, bx: [5.5, 10.5], reach: 1.9, lift: 1.5, w: 2, knee: 0.4 } : s === 'bear' ? { hy: 14, bx: [5.5, 10.5], reach: 1.6, lift: 1.2, w: 2, knee: 0.3 } : { hy: 14, bx: [5, 11], reach: 1.8, lift: 1.3, w: 2, knee: 0.35 };
      const ground = 16.4, legs = [[0, 0.12, 1], [1, 0.62, 1], [0, 0, 0], [1, 0.5, 0]]; // [front?, phase offset, far side?]
      const paw = shade(leg, -0.3);
      legs.forEach(([front, off, far]) => {
        const a = 2 * Math.PI * (cyc + off), hx0 = K.bx[front] + (far ? 0.6 : 0), hy0 = K.hy + bob;
        const fx = hx0 + Math.sin(a) * K.reach, fy = ground - Math.max(0, Math.cos(a)) * K.lift;
        const mx = (hx0 + fx) / 2 + (front ? K.knee : -K.knee) * (1 + Math.max(0, Math.cos(a))), my = (hy0 + fy) / 2;
        const col = points ? dark : far ? shade(leg, -0.2) : leg;
        seg(hx0, hy0, mx, my, col, K.w); seg(mx, my, fx, fy, col, K.w);
        set(fx, fy, paw); if (K.w > 1) set(fx + (front ? 1 : -0.5), fy, paw);
      });
    } else if (cyc >= 0 && s === 'bird') {
      [0, 0.5].forEach((off, i) => { const a = 2 * Math.PI * (cyc + off), hx0 = 8.5, hy0 = 13.5 + bob, fx = hx0 + Math.sin(a) * 2.4, fy = 16.4 - Math.max(0, Math.cos(a)) * 1.6, c = i ? '#c9821a' : '#f0a020';
        seg(hx0, hy0, hx0 + Math.sin(a) * 1.2 + 0.6, (hy0 + fy) / 2, c, 1); seg(hx0 + Math.sin(a) * 1.2 + 0.6, (hy0 + fy) / 2, fx, fy, c, 1); set(fx + 1, fy, c); set(fx - 1, fy, c); });
    } else if (s === 'kancil') {
      const L1 = fr === 1 ? [4, 12] : fr === 2 ? [6, 10] : air ? [4, 12] : [5, 11];
      L1.forEach((lx, i) => { rect(lx, 13 + bob, 1, (air ? 3 : 4) - bob, leg); rect(lx + 1, 13 + bob, 1, (air ? 3 : 4) - bob, i ? leg : shade(leg, -0.15)); });
    } else if (s === 'bird') {
      const fy = air ? 15 : 16; rect(7, 14 + bob, 1, fy - 14, '#f0a020'); rect(10, 14 + bob, 1, fy - 14, '#f0a020'); set(6, fy, '#f0a020'); set(11, fy, '#f0a020');
    } else {
      const pos = fr === 1 ? [4, 11] : fr === 2 ? [6, 9] : air ? [4, 11] : [5, 10];
      pos.forEach((lx) => rect(lx, 14 + (air ? -1 : 0), 2, air ? 2 : 3, points ? dark : leg));
    }
    // tail
    if (s === 'cat' || s === 'tiger') { const tt = fr === 1 || twitch || (cyc >= 0 && fr % 2) ? [[3, 12], [2, 11], [2, 10], [2, 9], [3, 8]] : [[3, 12], [2, 11], [1, 10], [1, 9], [2, 8]]; tt.forEach(([x, y], i) => set(x, y + bob, s === 'tiger' && i % 2 ? dark : tail)); }
    if (s === 'rabbit') ell(3.6, 12 + bob, 1.5, 1.5, light);
    if (s === 'bear') set(3.5, 11.5 + bob, main);
    if (s === 'kancil') { set(3, 9 + bob, light); set(3, 10 + bob, main); }
    if (s === 'bird') { rect(1, 10 + bob, 3, 2, main); rect(0, 10 + bob, 1, 2, light); }
    // body
    ell(bx, by, s === 'kancil' ? 4.6 : 4.8, s === 'kancil' ? 2.8 : 3.6, main);
    if (s !== 'bird') ell(bx + 0.8, by + 0.9, s === 'kancil' ? 2.6 : 2.8, s === 'kancil' ? 1.4 : 2, light);
    else ell(bx + 1.2, by + 0.6, 3, 2.8, light);
    if (s === 'bird') { if (air) { ell(6.5, 7.8 + bob, 3.2, 1.8, dark); rect(4, 7 + bob, 2, 1, dark); } else ell(7.2, 10.8 + bob, 3.2, 2.1, dark); }
    // neck for kancil
    if (s === 'kancil') rect(10, 7 + bob, 3, 3, main);
    // ears (behind head first for some)
    if (s === 'rabbit') { const fl = air || twitch ? 1 : 0; rect(hx - 3, hy - 8 + fl, 2, 5, main); rect(hx + 1, hy - 8 + fl, 2, 5, main); set(hx - 2, hy - 6 + fl, pink); set(hx - 2, hy - 5 + fl, pink); set(hx + 2, hy - 6 + fl, pink); set(hx + 2, hy - 5 + fl, pink); }
    // head
    const hr = s === 'kancil' ? [3.4, 2.9] : s === 'bird' ? [3.6, 3.4] : [4.9, 4.1];
    ell(hx, hy, hr[0], hr[1], main);
    if (s === 'cat') { [[-4, -3], [-3, -3], [-2, -3], [-4, -4], [-3, -4], [-4, -5]].forEach(([x, y]) => set(hx + x, hy + y, points ? dark : main)); [[2, -3], [3, -3], [4, -3], [3, -4], [4, -4], [4, -5]].forEach(([x, y]) => set(hx + x, hy + y, points ? dark : main)); set(hx - 3, hy - 3, pink); set(hx + 3, hy - 3, pink); }
    if (s === 'tiger') { ell(hx - 3.6, hy - 3.2, 1.5, 1.5, main); ell(hx + 3.6, hy - 3.2, 1.5, 1.5, main); set(hx - 3.6, hy - 3.2, dark); set(hx + 3.6, hy - 3.2, dark); }
    if (s === 'bear') { ell(hx - 3.8, hy - 3.2, 1.4, 1.4, main); ell(hx + 3.8, hy - 3.2, 1.4, 1.4, main); set(hx - 3.8, hy - 3.2, shade(main, -0.3)); set(hx + 3.8, hy - 3.2, shade(main, -0.3)); }
    if (s === 'kancil') { set(hx - 2, hy - 3, main); set(hx - 3, hy - 4, main); set(hx - 2, hy - 4, main); set(hx, hy - 3, main); set(hx, hy - 4, main); }
    // face
    if (s === 'bird') {
      rect(hx - 1, hy - 5, 5, 2, '#f5c518'); rect(hx, hy - 6, 3, 1, '#ff8a1e'); // casque
      rect(hx + 3, hy, 4, 2, '#f5c518'); set(hx + 6, hy + 2, '#f5c518'); set(hx + 3, hy - 1, '#f5c518');
      rect(hx + 1, hy - (blink ? 0 : 1), 1, blink ? 1 : 2, eye); if (!blink) set(hx + 2, hy - 1, '#ffffff');
    } else if (s === 'kancil') {
      ell(hx + 2.6, hy + 0.9, 1.9, 1.2, light); set(hx + 4, hy + 0.5, eye); rect(hx + 0, hy - (blink ? 0 : 1), blink ? 2 : 1, blink ? 1 : 2, eye);
      rect(9, 9 + bob, 1, 2, light); rect(11, 9 + bob, 1, 2, light); // white throat stripes
    } else {
      const muz = points ? dark : light;
      ell(hx + 1.3, hy + 1.6, 2.3, 1.4, muz);
      set(hx + 1, hy + 1, s === 'bear' ? eye : pink);
      if (blink) { rect(hx - 2, hy, 2, 1, eye); rect(hx + 3, hy, 2, 1, eye); } else { rect(hx - 1, hy - 1, 1, 2, eye); rect(hx + 3, hy - 1, 1, 2, eye); set(hx - 1, hy - 1, '#ffffff'); set(hx + 3, hy - 1, '#ffffff'); }
      if (s !== 'bear') { set(hx - 3, hy + 1, '#ffb3c7'); set(hx + 5, hy + 1, '#ffb3c7'); }
    }
    // patterns
    const recol = (fn) => { for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) { const v = G[y][x]; if (v === main || v === light) G[y][x] = fn(x, y, v === light) || v; } };
    if (has('galaxy')) recol((x, y, lt) => ((x * 7 + y * 13) % 17 === 0 ? '#ffffff' : (x * 5 + y * 3) % 23 === 0 ? '#7fe7ff' : (x + y * 2) % 29 === 0 ? '#ff9fd6' : lt ? '#4a3a8c' : '#2b1d5c'));
    if (has('rainbow')) recol((x, y, lt) => (lt ? null : ['#ff5d6c', '#ff9a3d', '#ffd23f', '#5cc04e', '#4c8dff', '#9b6bff'][Math.floor((y + bob) / 2.2) % 6]));
    if (has('neon')) recol((x, y, lt) => ((x + y) % 2 && !lt ? '#2a2a44' : null));
    if (has('gold')) recol((x, y, lt) => ((x * 3 + y) % 9 === 0 ? '#fffbe6' : null));
    if (has('flame')) { [[hx - 2, hy - 5], [hx, hy - 6], [hx + 2, hy - 5], [hx - 1, hy - 7], [hx + 1, hy - 8]].forEach(([x, y], i) => set(x, y + (fr % 2), i < 3 ? '#ffd23f' : '#ff7a2e')); }
    if (has('tabby')) { set(hx - 1, hy - 3, dark); set(hx + 1, hy - 3, dark); set(hx + 3, hy - 3, dark); set(6, 10 + bob, dark); set(8, 9 + bob, dark); set(10, 10 + bob, dark); }
    if (has('stripes')) { set(hx, hy - 3, dark); set(hx + 2, hy - 3, dark); set(hx - 2, hy - 2, dark); set(hx - 4, hy, dark); [6, 8, 10].forEach((x) => { set(x, 10 + bob, dark); set(x, 11 + bob, dark); }); }
    if (has('calico')) { ell(6, 11 + bob, 1.6, 1.3, '#e08a3a'); ell(8.5, 5.5 + bob, 1.7, 1.2, '#2b2b2b'); ell(12.5, 4.5 + bob, 1.2, 1, '#e08a3a'); }
    if (has('sunbear')) { rect(9, 10 + bob, 3, 1, '#f2c94c'); set(8, 11 + bob, '#f2c94c'); set(12, 11 + bob, '#f2c94c'); ell(hx + 1.3, hy + 1.6, 2.3, 1.4, '#c9a27a'); set(hx + 1, hy + 1, eye); }
    // accessories
    if (has('samping')) { rect(bx - 4, by + 0.5, 9, 2, '#1f7a4c'); for (let i = 0; i < 9; i += 2) set(bx - 4 + i, by + 1, '#f2c14e'); }
    if (has('samfu')) { rect(bx - 3, by - 2.5, 7, 4, '#e5304d'); set(bx, by - 2, '#ffd23f'); set(bx, by, '#ffd23f'); }
    if (has('garland')) [[-3, -3], [-2, -2], [-1, -1.5], [0, -1.2], [1, -1.5], [2, -2], [3, -3]].forEach(([dx, dy], i) => set(hx - 1 + dx, hy + 3 + dy + 2, i % 2 ? '#ffd23f' : '#ff8c1a'));
    if (has('flag')) { rect(bx - 3, by - 3.5, 8, 2, '#e5304d'); for (let i = 0; i < 8; i += 2) set(bx - 3 + i, by - 2.5, '#ffffff'); rect(bx - 3, by - 3.5, 3, 1, '#1d3f9e'); set(bx - 2, by - 3.5, '#ffd23f'); }
    if (has('raincoat')) { rect(hx - 4, hy - 5, 8, 2, '#ffd23f'); set(hx - 5, hy - 3, '#ffd23f'); set(hx + 4, hy - 3, '#ffd23f'); rect(bx - 4, by - 2, 9, 3, '#ffd23f'); set(bx, by - 1, '#e0a800'); }
    if (has('songkok')) { rect(hx - 3, hy - 6, 7, 2, '#1d1726'); rect(hx - 3, hy - 4, 7, 1, '#3a2f45'); set(hx + 2, hy - 6, '#5a4a66'); }
    if (has('cnycap')) { ell(hx, hy - 4.5, 3.4, 1.8, '#e5304d'); set(hx, hy - 7, '#ffd23f'); rect(hx - 3, hy - 3.5, 7, 1, '#ffd23f'); }
    if (has('durian')) { ell(hx, hy - 4.5, 3.6, 2, '#7cb342'); [[-3, -6], [-1, -7], [1, -7], [3, -6], [0, -5], [-2, -5], [2, -5]].forEach(([dx, dy]) => set(hx + dx, hy + dy, '#4e7a2a')); set(hx, hy - 8, '#6b4a2b'); }
    if (has('party')) { for (let i = 0; i < 5; i++) rect(hx - 2 + i * 0.5, hy - 4 - i, 5 - i, 1, i % 2 ? '#ffd23f' : '#ff5dd8'); set(hx, hy - 9, '#7fe7ff'); }
    if (has('beanie')) { const c = arg('beanie'); ell(hx, hy - 4, 3.8, 2, c); rect(hx - 4, hy - 3, 9, 1, shade(c, -0.25)); set(hx, hy - 7, '#ffffff'); }
    if (has('headphones')) { rect(hx - 3, hy - 6, 7, 1, '#26232b'); rect(hx - 5, hy - 2, 2, 3, '#ff5d6c'); rect(hx + 4, hy - 2, 2, 3, '#ff5d6c'); }
    if (has('scarf')) { const c = arg('scarf'); rect(bx - 3, by - 3.5, 7, 2, c); rect(bx - 3, by - 1.5, 2, 2, shade(c, -0.2)); }
    if (has('glasses')) { const gx = s === 'kancil' || s === 'bird' ? hx - 1 : hx - 2; rect(gx, hy - 1, s === 'kancil' || s === 'bird' ? 4 : 7, 1, '#15131c'); rect(gx, hy, 2, 1, '#15131c'); if (!(s === 'kancil' || s === 'bird')) rect(gx + 4, hy, 2, 1, '#15131c'); set(gx, hy - 1, '#7fd6ff'); }
    if (has('cap')) { const c = arg('cap'); rect(hx - 3, hy - 5, 6, 2, c); rect(hx + 2, hy - 3, 4, 1, shade(c, -0.25)); }
    if (has('bow')) { const c = arg('bow'); [[3, -5], [4, -6], [4, -4], [5, -5], [6, -6], [6, -4]].forEach(([x, y]) => set(hx + x - 1, hy + y + 1, c)); }
    if (has('santa')) { rect(hx - 3, hy - 5, 6, 2, '#e53935'); rect(hx - 3, hy - 3, 7, 1, '#ffffff'); set(hx + 3, hy - 6, '#e53935'); set(hx + 4, hy - 6, '#ffffff'); }
    if (has('crown')) { const cy = s === 'rabbit' ? hy - 4 : hy - 5; rect(hx - 2, cy, 5, 2, '#ffd23f'); set(hx - 2, cy - 1, '#ffd23f'); set(hx, cy - 1, '#ffd23f'); set(hx + 2, cy - 1, '#ffd23f'); set(hx, cy + 1, '#e53935'); }
    const cv = toCanvas(G); SPR.set(key, cv); return cv;
  }

  // enemies (16×16) and the boss (28×24, drawn ×2)
  function enemySprite(type, fr, tint) {
    const key = 'e|' + type + '|' + fr + '|' + (tint || ''); if (SPR.has(key)) return SPR.get(key);
    const G = grid(16, 16), { set, ell, rect } = painter(G), eye = '#1d1726';
    if (type === 'siput') { rect(2, 12, 12, 2, '#f5d76e'); rect(12, 9, 2, 3, '#f5d76e'); set(12, 7 + fr, '#f5d76e'); set(14, 7 + fr, '#f5d76e'); set(12, 6 + fr, eye); set(14, 6 + fr, eye); ell(7, 8.5, 4.2, 4, '#c56bd6'); ell(7, 8.5, 2.4, 2.2, '#e9a3f2'); set(7, 8, '#8e3fa1'); set(8, 9, '#8e3fa1'); }
    if (type === 'katak') { const up = fr ? -1 : 0; ell(8, 11 + up, 5.5, 3.5, '#43b649'); ell(8, 12 + up, 3.5, 2, '#c8f29a'); ell(5, 7.5 + up, 1.8, 1.8, '#43b649'); ell(11, 7.5 + up, 1.8, 1.8, '#43b649'); set(5, 7 + up, eye); set(11, 7 + up, eye); rect(6, 11 + up, 4, 1, '#2a7a2e'); rect(2, 14, 3, 1, '#2f9e44'); rect(11, 14, 3, 1, '#2f9e44'); }
    if (type === 'landak') { ell(8, 11.5, 5.5, 3.2, '#8a5a3b'); for (let x = 3; x <= 13; x += 2) { set(x, 7 + (x % 4 ? 0 : 1), '#cfd3dc'); set(x, 8, '#cfd3dc'); set(x, 9, '#9aa0ab'); } ell(12.5, 12, 1.8, 1.4, '#e8c9a8'); set(13, 11, eye); set(14, 12, '#ff8fb1'); rect(5, 14, 2, 1, '#5e3b25'); rect(10, 14, 2, 1, '#5e3b25'); }
    if (type === 'kelawar') { ell(8, 8, 2.6, 2.6, '#6a4c93'); set(7, 7, '#fff'); set(9, 7, '#fff'); set(6, 5, '#6a4c93'); set(10, 5, '#6a4c93'); const w = fr ? 5 : 8; rect(1, w, 5, 2, '#4a2f73'); rect(11, w, 5, 2, '#4a2f73'); }
    if (type === 'kura') { const up = fr ? -1 : 0; ell(7, 9 + up, 5.5, 4.2, '#2f9e44'); ell(7, 8 + up, 3.5, 2.6, '#5cc04e'); set(5, 8 + up, '#2a7a2e'); set(8, 7 + up, '#2a7a2e'); ell(13, 9 + up, 2.2, 2, '#f5d76e'); set(14, 8 + up, '#1d1726'); rect(3, 13, 2, 2, '#f5d76e'); rect(9, 13, 2, 2, '#f5d76e'); }
    if (type === 'sshell') { ell(8, 10.5, 5.5, 4.6, '#c56bd6'); ell(8, 10.5, 3.4, 2.8, '#e9a3f2'); ell(8, 10.5, 1.6, 1.3, '#c56bd6'); set(8, 10, '#8e3fa1'); set(6 + fr, 8, '#ffffff'); rect(3, 14, 10, 1, '#f5d76e'); if (fr === 2) { set(13, 12, '#f5d76e'); set(14, 11, eye); } }
    if (type === 'shell') { ell(8, 11, 6, 4.4, '#2f9e44'); ell(8, 10, 4, 2.8, '#5cc04e'); rect(3, 13, 10, 1, '#f5d76e'); set(6, 9 + fr, '#2a7a2e'); set(9, 10 - fr, '#2a7a2e'); }
    if (type === 'ketam') { const t = tint || '#e5484d'; ell(8, 11, 5.5, 3.5, t); set(6, 7, t); set(10, 7, t); set(6, 6, '#ffffff'); set(10, 6, '#ffffff'); set(6, 5, eye); set(10, 5, eye); set(7, 12, shade(t, -0.35)); set(8, 12, shade(t, -0.35)); set(9, 12, shade(t, -0.35)); ell(2.5, 9 + fr, 1.8, 1.6, t); ell(13.5, 9 + fr, 1.8, 1.6, t); [4, 6, 10, 12].forEach((x) => set(x, 15, shade(t, -0.3))); }
    const cv = toCanvas(G); SPR.set(key, cv); return cv;
  }
  function bossSprite(fr, tint, hit) {
    const key = 'boss|' + fr + '|' + tint + '|' + hit; if (SPR.has(key)) return SPR.get(key);
    const G = grid(28, 24), { set, ell, rect } = painter(G), t = hit ? '#ffffff' : tint, dk = shade(tint, -0.35), eye = '#1d1726';
    ell(14, 15, 10, 6.5, t); ell(14, 16.5, 6, 3, shade(tint, 0.35));
    rect(9, 6, 2, 4, t); rect(17, 6, 2, 4, t); ell(10, 5, 2.2, 2.2, '#ffffff'); ell(18, 5, 2.2, 2.2, '#ffffff'); set(10 + (fr ? 1 : 0), 5, eye); set(18 + (fr ? 1 : 0), 5, eye);
    rect(8, 8, 3, 1, dk); rect(17, 8, 3, 1, dk); // angry brows
    const cy = 9 + fr; ell(3.5, cy, 3.2, 2.8, t); ell(24.5, cy, 3.2, 2.8, t); rect(1, cy - 3, 2, 2, t); rect(25, cy - 3, 2, 2, t);
    rect(11, 18, 6, 1, dk); [5, 8, 11, 17, 20, 23].forEach((x, i) => rect(x, 21 + (i + fr) % 2, 2, 2, dk));
    const cv = toCanvas(G); SPR.set(key, cv); return cv;
  }

  // power-up items (12×12) and tinted player sprites for powers
  function itemSprite(k) {
    const key = 'it|' + k; if (SPR.has(key)) return SPR.get(key);
    const G2 = grid(12, 12), { set, ell, rect } = painter(G2), eye = '#1d1726';
    if (k === 'mango') { ell(6, 7, 4.5, 4, '#ffb02e'); ell(5, 6, 2.5, 2, '#ffd66b'); rect(6, 1, 1, 2, '#6b4a2b'); rect(7, 1, 3, 2, '#43b649'); set(4, 7, eye); set(7, 7, eye); }
    if (k === 'cili') { for (let i = 0; i < 8; i++) rect(3 + (i >> 1), 2 + i, 3 - (i > 5 ? 1 : 0), 1, '#e5384d'); rect(4, 1, 3, 2, '#43b649'); set(4, 4, '#ff9a9a'); set(5, 6, eye); }
    if (k === 'star') { const pts = [[6, 0], [7, 3], [11, 4], [8, 7], [9, 11], [6, 9], [3, 11], [4, 7], [1, 4], [5, 3]]; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { let ins = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xi, yi] = pts[a], [xj, yj] = pts[b]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins; } if (ins) set(x, y, '#ffd23f'); } set(5, 5, eye); set(7, 5, eye); set(6, 4, '#fff6a8'); }
    if (k === 'wau') { for (let y = 0; y < 10; y++) { const wd = y < 5 ? y : 9 - y; rect(6 - wd, y, wd * 2 + 1, 1, y < 5 ? '#ff5dd8' : '#7c5cff'); } rect(5, 4, 3, 1, '#ffd23f'); set(6, 10, '#ffd23f'); set(7, 11, '#ffd23f'); }
    if (k === 'ais') { rect(5, 0, 2, 12, '#bdf4ff'); rect(0, 5, 12, 2, '#bdf4ff'); for (let i = 1; i < 11; i++) { set(i, i, '#7fe7ff'); set(11 - i, i, '#7fe7ff'); } ell(6, 6, 2, 2, '#ffffff'); }
    if (k === 'magnet') { rect(1, 1, 3, 8, '#e5484d'); rect(8, 1, 3, 8, '#e5484d'); rect(1, 8, 10, 3, '#e5484d'); rect(1, 1, 3, 2, '#e9edf3'); rect(8, 1, 3, 2, '#e9edf3'); }
    const cv = toCanvas(G2); SPR.set(key, cv); return cv;
  }
  function powSprite(p, fr, t) {
    const base = animalSprite(p.a, p.k, fr), tint = p.star > 0 ? `hsla(${(t * 12) % 360},100%,60%,.45)` : p.pow === 'cili' ? 'rgba(255,80,20,.32)' : p.pow === 'ais' ? 'rgba(120,230,255,.4)' : '';
    if (!tint) return base;
    const key = p.star > 0 ? null : 'tint|' + p.a + p.k + fr + p.pow; if (key && SPR.has(key)) return SPR.get(key);
    const cv = document.createElement('canvas'); cv.width = base.width; cv.height = base.height; const c = cv.getContext('2d');
    c.drawImage(base, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = tint; c.fillRect(0, 0, cv.width, cv.height);
    if (key) SPR.set(key, cv); return cv;
  }

  // ---------------- worlds / themes ----------------
  const WORLDS = [
    { id: 1, ms: 'Kampung Ceria', en: 'Happy Village', sky: ['#8fd3ff', '#e0f4ff'], grass: '#5cc04e', dirt: '#a86a3c', dirt2: '#8a542d', far: '#9ad07f', near: '#6fbf5c', deco: 'kampung', boss: '#e5484d', enemies: ['siput', 'katak'] },
    { id: 2, ms: 'Sungai Jernih', en: 'Clear River', sky: ['#8fd8ff', '#e8f8ff'], grass: '#4fb04a', dirt: '#8a5a3a', dirt2: '#6e4429', far: '#6fb98a', near: '#3f8f5e', deco: 'sungai', boss: '#2fb5c9', enemies: ['katak', 'ketam', 'siput'] },
    { id: 3, ms: 'Hutan Hujan', en: 'Rainforest', sky: ['#5fb894', '#cdf0dc'], grass: '#2f9e44', dirt: '#6b4a2b', dirt2: '#523820', far: '#3f8f5e', near: '#2b7346', deco: 'hutan', boss: '#7c5cff', enemies: ['katak', 'siput', 'landak'] },
    { id: 4, ms: 'Gua Batu Kapur', en: 'Limestone Cave', sky: ['#2b2540', '#54467a'], grass: '#b9b4d6', dirt: '#7d7a99', dirt2: '#65627f', far: '#3d3560', near: '#4a416f', deco: 'gua', boss: '#2fb5c9', enemies: ['kelawar', 'landak', 'siput'] },
    { id: 5, ms: 'Pantai & Pulau', en: 'Beach & Islands', sky: ['#7fd4ff', '#ffeab8'], grass: '#f6d58a', dirt: '#e2b86a', dirt2: '#c99c4c', far: '#4fb3e0', near: '#3aa06b', deco: 'pantai', boss: '#ff7a2e', enemies: ['ketam', 'katak', 'landak'] },
    { id: 6, ms: 'Gunung Kinabalu', en: 'Mount Kinabalu', sky: ['#6fa8ff', '#e2ecff'], grass: '#7cb342', dirt: '#8d8478', dirt2: '#6f675c', far: '#6b7fa8', near: '#4e6b5a', deco: 'gunung', boss: '#7c5cff', enemies: ['kelawar', 'landak', 'kura'] },
    { id: 7, ms: 'Bandar Menara', en: 'Tower City', sky: ['#ffb07a', '#7c5cff'], grass: '#c7ced8', dirt: '#9aa4b1', dirt2: '#7f8995', far: '#5b4a9e', near: '#433680', deco: 'bandar', boss: '#ffd23f', enemies: ['kelawar', 'ketam', 'landak', 'katak'] },
    { id: 8, ms: 'Atas Awan', en: 'Above the Clouds', sky: ['#ffc8ec', '#c4e6ff'], grass: '#ffffff', dirt: '#9fb6ea', dirt2: '#7f97d2', far: '#ffe0f2', near: '#e3efff', deco: 'awan', boss: '#ff5dd8', enemies: ['kelawar', 'siput', 'katak'] },
  ];
  // 1000 levels: 100 worlds × 10 (the 10th is a boss). Themes cycle through the 8 Malaysian worlds; it gets harder all the way.
  const NLV = 1000;
  const lvInfo = (n) => { n = clamp(n | 0, 1, NLV); const world = Math.floor((n - 1) / 10) + 1, k = (n - 1) % 10 + 1; return { key: String(n), n, world, w: (world - 1) % WORLDS.length + 1, k, kind: k === 10 ? 'boss' : 'normal', diff: 1 + 19 * (1 - Math.exp(-n / 250)) }; };
  const LEVELS = Array.from({ length: NLV }, (_, i) => lvInfo(i + 1));
  const levelName = (lv) => { const w = WORLDS[lv.w - 1]; return `#${lv.n} · ${L(w.ms, w.en)}${lv.kind === 'boss' ? ' · 👑 ' + L('Bos', 'Boss') : ''}`; };
  // progress: SAVE.top = highest unlocked level (a maths question opens each new one)
  const migrateTop = (lvRec, topKey) => { if (SAVE[topKey]) return; const old = Object.keys(lvRec || {}).filter((k) => k.includes('-') && lvRec[k] && lvRec[k].done).length; SAVE[topKey] = Math.max(1, Math.min(NLV, old + 1)); };
  const topLv = () => SAVE.top || 1;
  const unlocked = (key) => +key >= 1 && +key <= topLv();

  // tiles per world (16×16 canvases)
  const TILES = new Map();
  function tileset(w) {
    if (TILES.has(w.id)) return TILES.get(w.id);
    const mk = (fn) => { const cv = document.createElement('canvas'); cv.width = cv.height = TS; const c = cv.getContext('2d'); fn(c); return cv; };
    const R = rng(w.id * 99), px = (c, x, y, col, ww = 1, hh = 1) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); };
    const T = {};
    T.fill = mk((c) => { const g = c.createLinearGradient(0, 0, 0, 16); g.addColorStop(0, shade(w.dirt, 0.06)); g.addColorStop(1, shade(w.dirt, -0.06)); c.fillStyle = g; c.fillRect(0, 0, 16, 16);
      for (let x = 0; x < 16; x++) { const y1 = 5 + Math.round(Math.sin((x / 16) * Math.PI * 2) * 1.5), y2 = 12 + Math.round(Math.sin((x / 16) * Math.PI * 2 + 2) * 1.2); px(c, x, y1, w.dirt2, 1, 2); px(c, x, y1 - 1, shade(w.dirt, 0.18), 1, 1); px(c, x, y2, w.dirt2, 1, 1); }
      for (let i = 0; i < 5; i++) px(c, (R() * 15) | 0, (R() * 15) | 0, shade(w.dirt, 0.12), 1, 1); });
    T.top = mk((c) => { c.drawImage(T.fill, 0, 0); const gr = w.grass, drip = [5, 7, 6, 8, 6, 5, 7, 9, 6, 5, 7, 6, 8, 6, 5, 7];
      for (let x = 0; x < 16; x++) { px(c, x, 0, shade(gr, 0.35), 1, 1); px(c, x, 1, shade(gr, 0.15), 1, 2); px(c, x, 3, gr, 1, drip[x] - 3); px(c, x, drip[x], shade(gr, -0.3), 1, 1); }
      [[2, 2], [7, 1], [12, 2]].forEach(([x, y]) => px(c, x, y, 'rgba(255,255,255,.7)', 2, 1)); });
    T.brick = mk((c) => { px(c, 0, 0, '#c8643b', 16, 16); px(c, 0, 0, '#e07b4e', 16, 1); const m = '#7a3a22'; [3, 7, 11, 15].forEach((y) => px(c, 0, y, m, 16, 1)); [[7, 0], [15, 0], [3, 4], [11, 4], [7, 8], [15, 8], [3, 12], [11, 12]].forEach(([x, y]) => px(c, x, y, m, 1, 3)); });
    T.q = [0, 1, 2, 3].map((f) => mk((c) => { px(c, 0, 0, '#a86b00', 16, 16); px(c, 1, 1, f === 2 ? '#ffe680' : '#ffc928', 14, 14); px(c, 1, 1, '#fff2b0', 14, 1); [[1, 1], [14, 1], [1, 14], [14, 14]].forEach(([x, y]) => px(c, x, y, '#a86b00')); const q = ['.XXX.', 'X...X', '...X.', '..X..', '.....', '..X..']; q.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'X') px(c, 5 + x, 4 + y, f === 1 ? '#fff' : '#7a4d00', 1, 1); })); }));
    T.used = mk((c) => { px(c, 0, 0, '#6b4a2b', 16, 16); px(c, 1, 1, '#a87a4f', 14, 14); [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([x, y]) => px(c, x, y, '#6b4a2b')); });
    T.semi = mk((c) => { px(c, 0, 0, '#c58a4a', 16, 5); px(c, 0, 0, '#e8b07a', 16, 1); px(c, 0, 5, '#7a4d27', 16, 1); [4, 11].forEach((x) => px(c, x, 1, '#8f5b2c', 1, 4)); });
    T.spike = mk((c) => { for (let i = 0; i < 4; i++) { for (let y = 0; y < 8; y++) px(c, i * 4 + 2 - (y >> 2), 8 + y, '#c9ced8', 1 + ((y >> 2) << 1), 1); px(c, i * 4 + 1, 8, '#ffffff'); } px(c, 0, 15, '#7a8090', 16, 1); });
    T.spring = [0, 1].map((f) => mk((c) => { const top = f ? 9 : 4; px(c, 2, top, '#e53935', 12, 3); px(c, 2, top, '#ff8a80', 12, 1); for (let y = top + 3; y < 15; y += 2) px(c, 4, y, '#9aa0ab', 8, 1); px(c, 1, 14, '#5b616e', 14, 2); }));
    T.gate = mk((c) => { px(c, 0, 0, '#3c3f4f', 16, 16); [2, 6, 10, 14].forEach((x) => px(c, x - 1, 0, '#8d93a6', 2, 16)); px(c, 0, 7, '#5c6177', 16, 2); });
    T.boost = mk((c) => { px(c, 0, 12, '#3a3f55', 16, 4); [[2, 0], [8, 0]].forEach(([x]) => { for (let i = 0; i < 4; i++) px(c, x + i, 12 + (i > 1 ? 3 - i : i), '#7fe7ff', 2, 1); }); px(c, 0, 12, '#ffd23f', 16, 1); });
    T.coin = [0, 1, 2, 3].map((f) => mk((c) => { const wv = [5, 3, 1, 3][f]; px(c, 8 - wv, 3, '#a86b00', wv * 2, 10); px(c, 8 - wv + (wv > 1 ? 1 : 0), 4, '#ffd23f', Math.max(1, wv * 2 - 2), 8); if (wv > 2) px(c, 7, 5, '#fff2b0', 1, 5); }));
    T.flag = mk((c) => { px(c, 7, 0, '#e9edf3', 2, 16); px(c, 7, 0, '#ffd23f', 2, 2); });
    T.cp = [0, 1].map((f) => mk((c) => { px(c, 3, 2, '#e9edf3', 2, 14); px(c, 5, 2, f ? '#43b649' : '#9aa0ab', 9, 6); px(c, 5, 2, f ? '#8be38f' : '#c8ccd6', 9, 1); }));
    TILES.set(w.id, T); return T;
  }

  // ---------------- parallax backgrounds: painted, layered, with haze (drawn once per world) ----------------
  const LOOK = {
    kampung: { sun: 1, liquid: 'water', amb: 'pollen' },
    hutan: { sun: 0, shafts: 1, liquid: 'swamp', amb: 'leaf' },
    gua: { sun: 0, liquid: 'lava', amb: 'firefly', torches: 1 },
    pantai: { sun: 1, liquid: 'sea', amb: 'spark' },
    bandar: { sun: 2, liquid: 'water', amb: 'firefly' },
    sungai: { sun: 1, liquid: 'water', amb: 'spark' },
    gunung: { sun: 1, liquid: 'water', amb: 'pollen', fog: 1 },
    awan: { sun: 1, liquid: 'sky', amb: 'spark' },
  };
  const BGS = new Map();
  function backgrounds(w) {
    if (BGS.has(w.id)) return BGS.get(w.id);
    const BW = 512, H = VH * TS, R = rng(w.id * 7 + 3);
    const mk = (fn) => { const cv = document.createElement('canvas'); cv.width = BW; cv.height = H; const c = cv.getContext('2d'); fn(c); return cv; };
    const wrap = (c, x, fn) => { fn(x); if (x < 80) fn(x + BW); if (x > BW - 80) fn(x - BW); };
    const vg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    // a soft glossy rounded blob (hill / bush / tree crown)
    const blob = (c, x, y, rx, ry, col) => { c.fillStyle = vg(c, y - ry, y + ry, shade(col, 0.22), shade(col, -0.18)); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x - rx * 0.35, y - ry * 0.45, rx * 0.35, ry * 0.18, -0.3, 0, 7); c.fill(); };
    const hazeOver = (c, col, a) => { c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.globalAlpha = a; c.fillRect(0, 0, BW, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
    // 1) far mountains (Kinabalu-like jagged peaks) or cave/sea/city silhouettes, faded into the sky
    const mtn = mk((c) => {
      if (w.deco === 'gua') { c.fillStyle = shade(w.far, -0.2); for (let x = 0; x < BW; x += 14) { const h = 30 + R() * 70; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 7, h); c.lineTo(x + 14, 0); c.fill(); } hazeOver(c, w.sky[1], 0.35); return; }
      if (w.deco === 'bandar') return;
      if (w.deco === 'awan') { for (let i = 0; i < 9; i++) { const x = i * 60 + R() * 20, y = 170 + R() * 20; wrap(c, x, (xx) => { c.fillStyle = 'rgba(255,255,255,.75)'; [[0, 0, 34], [26, 6, 26], [-24, 8, 24]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(xx + dx, y + dy, r, 0, 7); c.fill(); }); }); } c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 195, BW, H - 195); return; }
      if (w.deco === 'gunung') {
        c.fillStyle = vg(c, 10, 190, shade(w.far, -0.25), shade(w.far, 0.05)); c.beginPath(); c.moveTo(0, H);
        const peaks = [[60, 70], [150, 40], [205, 22], [250, 30], [290, 18], [330, 34], [420, 60], [500, 80]];
        for (let x = 0; x <= BW; x += 4) { let y = 175; peaks.forEach(([px, py]) => { y = Math.min(y, py + Math.abs(x - px) * (0.9 + (px % 3) * 0.2)); }); c.lineTo(x, y + Math.abs(Math.sin(x * 0.7)) * 3); }
        c.lineTo(BW, H); c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)'; peaks.forEach(([px, py]) => { if (py > 50) return; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 14, py + 14); c.lineTo(px - 6, py + 11); c.lineTo(px, py + 16); c.lineTo(px + 7, py + 10); c.lineTo(px + 14, py + 14); c.fill(); });
        hazeOver(c, w.sky[1], 0.3); return;
      }
      const base = w.deco === 'pantai' ? 150 : 140;
      c.fillStyle = vg(c, 40, base + 40, shade(w.far, -0.15), shade(w.far, 0.1));
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= BW; x += 4) { const k = x / BW * Math.PI * 2, peak = Math.max(0, Math.sin(k * 1 + 0.6)) ** 6 * 70; c.lineTo(x, base - 28 - Math.sin(k * 2) * 14 - peak - (Math.abs(Math.sin(x * 0.37)) * 6) * (peak > 20 ? 1 : 0.3)); }
      c.lineTo(BW, H); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < BW; x += 4) { const k = x / BW * Math.PI * 2, peak = Math.max(0, Math.sin(k + 0.6)) ** 6 * 70; if (peak > 40) c.fillRect(x, base - 28 - Math.sin(k * 2) * 14 - peak, 4, 6); }
      hazeOver(c, w.sky[1], 0.45);
    });
    // 2) mid layer: paddy terraces / rainforest / crystals / sea & islands / skyline
    const far = mk((c) => {
      if (w.deco === 'kampung') {
        for (let i = 0; i < 4; i++) { const y = 150 + i * 14, col = shade('#7fcf5a', -i * 0.06); c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= BW; x += 4) c.lineTo(x, y - Math.sin(x / BW * Math.PI * 4 + i) * 8); c.lineTo(BW, H); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= BW; x += 4) c.lineTo(x, y - Math.sin(x / BW * Math.PI * 4 + i) * 8); c.stroke(); c.fillStyle = 'rgba(40,120,40,.25)'; for (let x = (i * 7) % 6; x < BW; x += 6) c.fillRect(x, y + 4 - Math.sin(x / BW * Math.PI * 4 + i) * 8, 1, 3); }
      }
      if (w.deco === 'hutan') { for (let i = 0; i < 9; i++) { const x = i * 58 + R() * 20; wrap(c, x, (xx) => { c.fillStyle = '#3a2a1e'; c.fillRect(xx - 3, 70, 7, 150); blob(c, xx, 66, 30 + R() * 10, 26, shade(w.far, -0.05)); blob(c, xx - 18, 82, 18, 14, w.far); blob(c, xx + 18, 80, 18, 14, w.far); }); } hazeOver(c, w.sky[1], 0.4); }
      if (w.deco === 'gua') { for (let i = 0; i < 16; i++) { const x = R() * BW, y = 150 + R() * 50, h = 10 + R() * 18; c.fillStyle = ['rgba(127,231,255,.55)', 'rgba(190,140,255,.55)', 'rgba(255,140,220,.45)'][i % 3]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y - h); c.lineTo(x + 8, y); c.fill(); } c.fillStyle = shade(w.far, -0.1); for (let x = 0; x < BW; x += 20) { const h = 30 + R() * 60; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 10, H - 40 - h); c.lineTo(x + 20, H); c.fill(); } }
      if (w.deco === 'sungai') {
        c.fillStyle = shade(w.far, -0.05); c.beginPath(); c.moveTo(0, 168); for (let x = 0; x <= BW; x += 8) c.lineTo(x, 150 - Math.sin(x / BW * Math.PI * 6) * 6 - (x % 24 < 12 ? 4 : 0)); c.lineTo(BW, 168); c.fill();
        for (let i = 0; i < 6; i++) { const x = i * 88 + 20; wrap(c, x, (xx) => { c.strokeStyle = '#7a5a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(xx, 168); c.quadraticCurveTo(xx + 4, 150, xx + 2, 132); c.stroke(); for (let a = 0; a < 6; a++) { c.fillStyle = a % 2 ? '#2e8b57' : '#3fa86a'; c.beginPath(); c.ellipse(xx + 2 + Math.cos(a * 1.05) * 11, 132 + Math.sin(a * 1.05) * 3, 13, 3, a * 1.05, 0, 7); c.fill(); } }); }
        [[120], [360]].forEach(([x]) => { c.fillStyle = '#6b4a2b'; for (let k = 0; k < 4; k++) c.fillRect(x + 2 + k * 9, 160, 2, 16); c.fillStyle = '#a87a4f'; c.fillRect(x, 146, 34, 14); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(x - 6, 148); c.lineTo(x + 17, 132); c.lineTo(x + 40, 148); c.fill(); c.fillStyle = '#ffe9a8'; c.fillRect(x + 6, 150, 6, 6); c.fillRect(x + 22, 150, 6, 6); });
        c.fillStyle = vg(c, 168, H, '#58c4ee', '#2a86c9'); c.fillRect(0, 168, BW, H - 168); c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 40; k++) c.fillRect(R() * BW, 172 + R() * 60, 6 + R() * 10, 1);
        hazeOver(c, w.sky[1], 0.15);
      }
      if (w.deco === 'gunung') { [[0.18, 150, '#3f6b55'], [0, 170, '#2f5a45']].forEach(([hz, y0, col]) => { for (let x = -10; x < BW + 10; x += 12 + R() * 8) { const h = 26 + R() * 22; c.fillStyle = col; c.beginPath(); c.moveTo(x, y0 + 30); c.lineTo(x + 8, y0 - h); c.lineTo(x + 16, y0 + 30); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(x + 8, y0 - h); c.lineTo(x + 8, y0 + 20); c.lineTo(x + 3, y0 + 20); c.fill(); } c.fillStyle = col; c.fillRect(0, y0 + 20, BW, H); if (hz) hazeOver(c, w.sky[1], hz); }); }
      if (w.deco === 'awan') {
        [[80, 92, 50], [300, 70, 64], [450, 120, 38]].forEach(([x, y, r]) => { c.fillStyle = vg(c, y, y + r, '#a88a6a', '#6e5a48'); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.3, y + r * 0.9); c.lineTo(x, y + r * 1.3); c.lineTo(x + r * 0.4, y + r * 0.8); c.lineTo(x + r, y); c.fill(); c.fillStyle = '#7ed36a'; c.beginPath(); c.ellipse(x, y, r, 7, 0, 0, 7); c.fill(); c.fillStyle = '#a8ec8a'; c.fillRect(x - r * 0.7, y - 4, r * 1.4, 2); blob(c, x - r * 0.4, y - 12, 9, 10, '#43b649'); blob(c, x + r * 0.3, y - 16, 12, 13, '#2e9e57'); c.fillStyle = 'rgba(160,220,255,.7)'; c.fillRect(x + r * 0.6, y + 2, 2, r * 1.6); });
        c.lineWidth = 5; ['#ff5d6c', '#ffb02e', '#ffe14d', '#5cc04e', '#4c8dff', '#9b6bff'].forEach((col, k) => { c.strokeStyle = col; c.globalAlpha = 0.35; c.beginPath(); c.arc(200, 210, 120 - k * 5, Math.PI, 0); c.stroke(); }); c.globalAlpha = 1;
      }
      if (w.deco === 'pantai') { c.fillStyle = vg(c, 150, H, '#3fb6e8', '#1f7fbf'); c.fillRect(0, 150, BW, H - 150); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 150, BW, 2); [[90, 40], [330, 60]].forEach(([x, wd]) => { blob(c, x, 152, wd, 14, '#3aa06b'); c.fillStyle = '#f6d58a'; c.fillRect(x - wd * 0.8, 150, wd * 1.6, 3); }); }
      if (w.deco === 'bandar') { for (let x = 0; x < BW; x += 24) { const h = 60 + R() * 80; c.fillStyle = vg(c, 180 - h, H, shade(w.far, 0.08), shade(w.far, -0.2)); c.fillRect(x, 180 - h, 22, h + 60); for (let yy = 186 - h; yy < 178; yy += 7) for (let xx = x + 3; xx < x + 20; xx += 5) if (R() < 0.55) { c.fillStyle = R() < 0.2 ? 'rgba(127,231,255,.7)' : 'rgba(255,224,140,.75)'; c.fillRect(xx, yy, 2, 3); } }
        c.fillStyle = shade(w.far, -0.3); [[300], [332]].forEach(([x]) => { c.fillRect(x, 34, 18, 150); for (let k = 0; k < 6; k++) c.fillRect(x - 1, 50 + k * 20, 20, 2); c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 9, 14); c.lineTo(x + 18, 34); c.fill(); c.fillRect(x + 8, 0, 2, 16); });
        c.fillRect(318, 98, 14, 4); c.fillRect(440, 60, 6, 130); c.beginPath(); c.ellipse(443, 72, 13, 8, 0, 0, 7); c.fill(); c.fillRect(442, 26, 2, 40); c.fillStyle = 'rgba(255,90,140,.9)'; c.fillRect(436, 71, 14, 2); }
    });
    // 3) near layer: world details close to the ground
    const near = mk((c) => {
      if (w.deco === 'kampung') {
        for (let i = 0; i < 7; i++) { const x = i * 75 + R() * 30; wrap(c, x, (xx) => blob(c, xx, 205, 30 + R() * 12, 22, '#58b84a')); }
        [[60], [300]].forEach(([x]) => { c.fillStyle = '#7a4a2a'; for (let i = 0; i < 4; i++) c.fillRect(x + 2 + i * 13, 168, 3, 22); c.fillStyle = vg(c, 140, 168, '#a86b42', '#7a4a2a'); c.fillRect(x, 140, 46, 28); c.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 46; k += 4) c.fillRect(x + k, 140, 1, 28); c.fillStyle = vg(c, 112, 144, '#e0563f', '#a8321f'); c.beginPath(); c.moveTo(x - 9, 144); c.lineTo(x + 23, 112); c.lineTo(x + 55, 144); c.fill(); c.fillStyle = '#ffe9a8'; c.fillRect(x + 8, 148, 8, 10); c.fillRect(x + 28, 148, 8, 10); c.fillStyle = '#7a4a2a'; c.fillRect(x + 11, 148, 2, 10); c.fillRect(x + 31, 148, 2, 10); });
        [[190], [440]].forEach(([x]) => { c.strokeStyle = '#8a5a3b'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 200); c.quadraticCurveTo(x + 12, 150, x + 4, 104); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; c.stroke(); for (let a = 0; a < 7; a++) { c.fillStyle = a % 2 ? '#2e9e57' : '#43b649'; c.beginPath(); c.ellipse(x + 4 + Math.cos(a * 0.9) * 15, 104 + Math.sin(a * 0.9) * 4, 18, 4, a * 0.9, 0, 7); c.fill(); } c.fillStyle = '#7a4d27'; c.beginPath(); c.arc(x + 1, 110, 3, 0, 7); c.arc(x + 7, 109, 3, 0, 7); c.fill(); });
      }
      if (w.deco === 'hutan') { for (let i = 0; i < 5; i++) { const x = i * 104 + R() * 30; wrap(c, x, (xx) => { c.fillStyle = vg(c, 40, 220, '#4a3424', '#2a1c12'); c.fillRect(xx - 7, 40, 14, 190); c.beginPath(); c.moveTo(xx - 7, 200); c.lineTo(xx - 20, 225); c.lineTo(xx - 7, 225); c.fill(); c.beginPath(); c.moveTo(xx + 7, 200); c.lineTo(xx + 22, 225); c.lineTo(xx + 7, 225); c.fill(); blob(c, xx, 40, 46, 34, w.near); c.strokeStyle = '#3f9b3a'; c.lineWidth = 2; for (let v = 0; v < 3; v++) { c.beginPath(); c.moveTo(xx - 30 + v * 25, 60); c.quadraticCurveTo(xx - 24 + v * 25, 110, xx - 30 + v * 25, 150 + v * 15); c.stroke(); } }); } for (let i = 0; i < 8; i++) { const x = R() * BW; wrap(c, x, (xx) => blob(c, xx, 214, 22, 14, '#2f8a3f')); } }
      if (w.deco === 'gua') { c.fillStyle = vg(c, 0, 60, shade(w.near, -0.1), w.near); for (let i = 0; i < 9; i++) { const x = i * 58 + R() * 20; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 12, 40 + R() * 40); c.lineTo(x + 24, 0); c.fill(); } for (let i = 0; i < 3; i++) { const x = i * 170 + 60; c.fillStyle = vg(c, 120, H, shade(w.near, 0.05), shade(w.near, -0.2)); c.fillRect(x, 120, 22, 140); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x + 2, 120, 3, 140); c.fillStyle = '#5a3a22'; c.fillRect(x + 8, 128, 6, 14); } }
      if (w.deco === 'pantai') { [[70], [260], [430]].forEach(([x]) => { c.strokeStyle = '#a0703c'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 205); c.quadraticCurveTo(x - 14, 160, x + 4, 116); c.stroke(); for (let a = 0; a < 7; a++) { c.fillStyle = a % 2 ? '#2e9e57' : '#45b36a'; c.beginPath(); c.ellipse(x + 4 + Math.cos(a * 0.9) * 16, 116 + Math.sin(a * 0.9) * 5, 20, 4, a * 0.9, 0, 7); c.fill(); } c.fillStyle = '#7a4d27'; c.beginPath(); c.arc(x + 1, 122, 3, 0, 7); c.arc(x + 8, 121, 3, 0, 7); c.fill(); }); for (let i = 0; i < 6; i++) { const x = R() * BW; wrap(c, x, (xx) => blob(c, xx, 214, 16, 9, '#3aa06b')); } }
      if (w.deco === 'sungai') { for (let i = 0; i < 24; i++) { const x = R() * BW; wrap(c, x, (xx) => { c.strokeStyle = i % 2 ? '#3f8f3a' : '#5fae4a'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(xx + k * 3, 232); c.quadraticCurveTo(xx + k * 3 + (k - 1.5) * 4, 214, xx + k * 3 + (k - 1.5) * 7, 196 + R() * 10); c.stroke(); } if (i % 4 === 0) { c.fillStyle = '#7a4d27'; c.fillRect(xx + 4, 192, 3, 10); } }); } c.fillStyle = '#7a5a3a'; for (let x = 30; x < BW; x += 140) { c.fillRect(x, 200, 4, 40); c.fillRect(x + 40, 204, 4, 36); c.fillStyle = '#a87a4f'; c.fillRect(x - 4, 200, 52, 4); c.fillStyle = '#7a5a3a'; } }
      if (w.deco === 'gunung') { for (let i = 0; i < 6; i++) { const x = i * 90 + R() * 30; wrap(c, x, (xx) => { c.fillStyle = vg(c, 196, 240, '#8d8478', '#5d564d'); c.beginPath(); c.ellipse(xx, 222, 26, 18, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(xx - 8, 210, 8, 3, -0.3, 0, 7); c.fill(); c.fillStyle = '#2f5a45'; c.beginPath(); c.moveTo(xx + 30, 230); c.lineTo(xx + 40, 170); c.lineTo(xx + 50, 230); c.fill(); }); } }
      if (w.deco === 'awan') { for (let i = 0; i < 10; i++) { const x = i * 55 + R() * 20; wrap(c, x, (xx) => { c.fillStyle = '#ffffff'; [[0, 222, 26], [22, 228, 20], [-20, 230, 18]].forEach(([dx, y, r]) => { c.beginPath(); c.arc(xx + dx, y, r, 0, 7); c.fill(); }); c.fillStyle = 'rgba(180,210,255,.5)'; c.fillRect(xx - 30, 236, 70, 4); }); } }
      if (w.deco === 'bandar') { for (let x = 0; x < BW; x += 32) { const h = 34 + R() * 40; c.fillStyle = vg(c, 200 - h, H, shade(w.near, 0.1), shade(w.near, -0.15)); c.fillRect(x, 200 - h, 30, h + 40); for (let yy = 206 - h; yy < 198; yy += 7) for (let xx = x + 4; xx < x + 28; xx += 6) if (R() < 0.5) { c.fillStyle = 'rgba(255,240,170,.8)'; c.fillRect(xx, yy, 3, 3); } if (R() < 0.35) { c.fillStyle = ['#ff5dd8', '#7fe7ff', '#ffd23f'][(x / 32) % 3 | 0]; c.fillRect(x + 4, 204 - h, 22, 3); } } }
    });
    // puffy shaded clouds
    const clouds = mk((c) => {
      if (w.deco === 'gua') return;
      for (let i = 0; i < 6; i++) {
        const x = i * 90 + R() * 30, y = 18 + R() * 60, s = 0.8 + R() * 0.6;
        wrap(c, x, (xx) => { const puffs = [[0, 8, 12], [12, 0, 15], [28, 6, 12], [40, 10, 9]];
          c.fillStyle = w.deco === 'bandar' ? 'rgba(255,190,210,.65)' : 'rgba(200,220,245,.95)'; puffs.forEach(([dx, dy, r]) => { c.beginPath(); c.arc(xx + dx * s, y + dy * s + 3, r * s, 0, 7); c.fill(); });
          c.fillStyle = w.deco === 'bandar' ? 'rgba(255,225,235,.85)' : '#ffffff'; puffs.forEach(([dx, dy, r]) => { c.beginPath(); c.arc(xx + dx * s, y + dy * s, r * s, 0, 7); c.fill(); });
          c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(xx + 10 * s, y - 4 * s, 6 * s, 3 * s, -0.4, 0, 7); c.fill(); });
      }
    });
    const o = { mtn, far, near, clouds, look: LOOK[w.deco] || {} }; BGS.set(w.id, o); return o;
  }
  // live sky effects: sun with turning rays, light shafts, liquids in pits, torches, floating particles
  function skyFX(c, VW, H, t, w, look) {
    if (look.sun) {
      const setting = look.sun === 2, sx = setting ? VW * 0.62 : VW * 0.8, sy = setting ? 150 : 46, r = setting ? 34 : 20;
      const glow = c.createRadialGradient(sx, sy, 2, sx, sy, r * 4); glow.addColorStop(0, setting ? 'rgba(255,200,120,.75)' : 'rgba(255,250,200,.85)'); glow.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = glow; c.fillRect(sx - r * 4, sy - r * 4, r * 8, r * 8);
      if (!setting) { c.save(); c.translate(sx, sy); c.rotate(t * 0.004); c.fillStyle = 'rgba(255,250,210,.22)'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(VW, -18); c.lineTo(VW, 18); c.fill(); } c.restore(); }
      const sg = c.createRadialGradient(sx - r * 0.3, sy - r * 0.3, 2, sx, sy, r); sg.addColorStop(0, setting ? '#fff0b0' : '#fffbe0'); sg.addColorStop(1, setting ? '#ff8a3d' : '#ffd23f'); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
      if (!setting) { c.fillStyle = '#c98a00'; c.fillRect(sx - 7, sy - 4, 3, 4); c.fillRect(sx + 4, sy - 4, 3, 4); c.strokeStyle = '#c98a00'; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy + 2, 7, 0.2, Math.PI - 0.2); c.stroke(); c.fillStyle = 'rgba(255,140,120,.5)'; c.fillRect(sx - 13, sy + 2, 5, 3); c.fillRect(sx + 8, sy + 2, 5, 3); }
    }
  }
  function shafts(c, VW, H, t) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = ((i * 137 + t * 0.15) % (VW + 200)) - 100; const g = c.createLinearGradient(x, 0, x + 60, H); g.addColorStop(0, 'rgba(255,250,200,.16)'); g.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 30, 0); c.lineTo(x + 110, H); c.lineTo(x + 60, H); c.fill(); } c.restore(); }
  function liquid(c, kind, x0, x1, t) {
    const top = (VH - 1.55) * TS, H = VH * TS, wd = x1 - x0;
    if (kind === 'sky') { const g = c.createLinearGradient(0, top - 10, 0, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); c.fillStyle = g; c.fillRect(x0, top - 10, wd, H - top + 10); c.fillStyle = '#ffffff'; for (let x = x0; x < x1; x += 14) { c.beginPath(); c.arc(x + 7, top + 10 + Math.sin((x + t) / 20) * 3, 10, 0, 7); c.fill(); } return; }
    if (kind === 'lava') {
      const glow = c.createLinearGradient(0, top - 40, 0, top); glow.addColorStop(0, 'rgba(255,120,0,0)'); glow.addColorStop(1, 'rgba(255,120,0,.35)'); c.fillStyle = glow; c.fillRect(x0, top - 40, wd, 40);
      const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, '#ffe066'); g.addColorStop(0.25, '#ff8a00'); g.addColorStop(1, '#c01d00'); c.fillStyle = g; c.fillRect(x0, top, wd, H - top);
      c.fillStyle = 'rgba(255,250,190,.85)'; for (let x = x0; x < x1; x += 3) { const y = top + Math.sin((x + t * 1.2) / 9) * 1.5; c.fillRect(x, y, 3, 2); }
      c.fillStyle = 'rgba(255,240,160,.8)'; for (let k = 0; k < wd / 20; k++) { const bx = x0 + ((k * 53 + t * 0.3) % wd), ph = (t + k * 37) % 90; if (ph < 30) { c.beginPath(); c.arc(bx, top + 8 - ph * 0.15, 1 + ph * 0.08, 0, 7); c.fill(); } }
    } else {
      const col = kind === 'swamp' ? ['#5fae7a', '#2e6b4a'] : kind === 'sea' ? ['#4fc3f7', '#1565c0'] : ['#6fd0ff', '#1e6fd0'];
      const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.globalAlpha = 0.92; c.fillStyle = g;
      c.beginPath(); c.moveTo(x0, H); for (let x = x0; x <= x1; x += 2) c.lineTo(x, top + Math.sin((x + t * 1.5) / 10) * 2); c.lineTo(x1, H); c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(255,255,255,.75)'; for (let x = x0; x < x1; x += 2) if (Math.sin((x + t * 1.5) / 10) < -0.85) c.fillRect(x, top - 2 + Math.sin((x + t * 1.5) / 10) * 2, 2, 1);
      c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < wd / 16; k++) { const sx = x0 + ((k * 41 + t * 0.6) % wd); if ((t + k * 13) % 50 < 25) c.fillRect(sx, top + 6 + (k % 3) * 5, 3, 1); }
    }
  }

  // ---------------- level builder (seeded: everyone in an online race gets the same level) ----------------
  function buildLevel(lv) {
    const w = WORLDS[lv.w - 1], R = rng(hash(lv.key + '|piksel-v3')), pick = (a) => a[(R() * a.length) | 0];
    const W = 560, T = []; for (let y = 0; y < VH; y++) T.push(new Array(W).fill('.'));
    const ents = []; let x = 0, g = 12;
    const put = (cx, cy, ch) => { if (cx >= 0 && cx < W && cy >= 0 && cy < VH) T[cy][cx] = ch; };
    const ground = (n, gy = g) => { for (let i = 0; i < n && x < W; i++, x++) for (let y = gy; y < VH; y++) T[y][x] = '#'; };
    const diff = lv.diff; // 1 … 20
    const foes = w.enemies.concat(diff >= 3 ? ['kura'] : []);
    const enemy = (cx, cy, k) => ents.push({ t: 'enemy', k: k || pick(foes), x: cx, y: cy });
    const finish = () => { ground(4); for (let s = 1; s <= 6; s++) { const cx = x; ground(1); for (let y = g - s; y < g; y++) put(cx, y, '#'); } ground(2); for (let y = g - 6; y < g; y++) { put(x - 1, y, '#'); put(x - 2, y, '#'); } ground(4); const fx = x; ground(10); for (let y = g - 10; y < g; y++) put(fx, y, 'F'); ents.push({ t: 'flag', x: fx, g }); };
    if (lv.kind === 'boss') {
      for (let y = 0; y < VH; y++) { T[y][0] = '#'; T[y][37] = '#'; }
      x = 1; ground(36); for (let y = 0; y < 2; y++) for (let i = 0; i < 38; i++) T[y][i] = '#';
      for (let i = 0; i < 3; i++) { put(8 + i, g - 4, '='); put(27 + i, g - 4, '='); }
      put(17, g - 5, 'M'); put(20, g - 5, '?');
      ents.push({ t: 'boss', x: 26, g, tint: w.boss }); ents.push({ t: 'start', x: 3, g });
      return { w, lv, T, W: 38, ents, g };
    }
    ents.push({ t: 'start', x: 2, g }); ground(10);
    const sec = {
      flat: () => { const x0 = x, k = 6 + ((R() * 5) | 0); ground(k); if (R() < 0.5) for (let i = 1; i < k - 1; i++) put(x0 + i, g - 3, 'C'); if (R() < 0.4 + diff * 0.04) enemy(x0 + k - 2, g - 1); },
      step: () => { g = clamp(g + (R() < 0.5 ? -1 : 1) * (1 + ((R() * 2) | 0)), 8, 12); ground(4 + ((R() * 3) | 0)); if (R() < 0.3 + diff * 0.03) enemy(x - 2, g - 1); },
      gap: () => { ground(2); const x0 = x, gw = 2 + ((R() * Math.min(diff > 14 ? 3.6 : 3, 1 + diff / 4)) | 0); x += gw; for (let i = 0; i < gw; i++) put(x0 + i, g - 4 - (i > 0 && i < gw - 1 ? 1 : 0), 'C'); ground(3); },
      blocks: () => { const x0 = x; ground(12); const y = g - 4; put(x0 + 3, y, 'B'); put(x0 + 4, y, '?'); put(x0 + 5, y, 'B'); put(x0 + 6, y, R() < 0.55 ? 'M' : '?'); put(x0 + 7, y, 'B'); if (R() < 0.6) put(x0 + 5, y - 4, '?'); enemy(x0 + 9, g - 1); },
      power: () => { const x0 = x; ground(10); put(x0 + 4, g - 4, 'B'); put(x0 + 5, g - 4, 'M'); put(x0 + 6, g - 4, 'B'); if (diff > 1) enemy(x0 + 8, g - 1); },
      plat: () => { ground(2); const x0 = x, gw = 5 + ((R() * 2) | 0); x += gw; for (let i = 1; i < gw - 1; i++) put(x0 + i, g - 3, '='); put(x0 + 2, g - 5, 'C'); put(x0 + 3, g - 5, 'C'); if (diff > 4) enemy(x0 + 3, g - 4, 'siput'); ground(3); },
      squad: () => { const x0 = x, k = 10 + ((R() * 4) | 0); ground(k); const m = 2 + (diff > 5 ? 1 : 0) + (diff > 10 ? 1 : 0) + (diff > 16 ? 1 : 0); for (let i = 0; i < m; i++) enemy(x0 + 3 + i * 2, g - 1); },
      spikes: () => { const x0 = x; ground(9); put(x0 + 3, g - 1, '^'); put(x0 + 4, g - 1, '^'); if (diff > 3) put(x0 + 6, g - 1, '^'); for (let i = 2; i < 7; i++) put(x0 + i, g - 5, 'C'); },
      spring: () => { ground(3); put(x - 2, g - 1, 'P'); const hg = clamp(g - 5, 5, 9), x0 = x; ground(6, hg); for (let i = 1; i < 5; i++) put(x0 + i, hg - 2, 'C'); if (diff > 3) enemy(x0 + 4, hg - 1); ground(2); },
      mplat: () => { ground(2); const x0 = x; x += 8; ents.push({ t: 'mplat', x: x0 + 1, y: g - 2, w: 3, range: 3 }); ground(3); },
      stairs: () => { ground(2); for (let s = 1; s <= 4; s++) { const cx = x; ground(1); for (let y = g - s; y < g; y++) put(cx, y, '#'); } const gw = diff > 6 ? 3 : 2; x += gw; for (let s = 4; s >= 1; s--) { const cx = x; ground(1); for (let y = g - s; y < g; y++) put(cx, y, '#'); } ground(3); },
      stumps: () => { const x0 = x; ground(14); [3, 8].forEach((d, i) => { const h = 2 + ((R() * 2) | 0) + i; for (let y = g - h; y < g; y++) { put(x0 + d, y, '#'); put(x0 + d + 1, y, '#'); } put(x0 + d, g - h - 1, 'C'); put(x0 + d + 1, g - h - 1, 'C'); }); enemy(x0 + 6, g - 1); },
      bridge: () => { ground(2); const x0 = x, gw = 9; x += gw; for (let i = 0; i < gw; i++) put(x0 + i, g - 1, '='); enemy(x0 + 5, g - 2, 'siput'); ground(3); },
      lava: () => { ground(2); const x0 = x, gw = 3 + (diff > 8 ? 1 : 0); x += gw; ents.push({ t: 'api', x: x0 + ((gw / 2) | 0) }); for (let i = 0; i < gw; i++) put(x0 + i, g - 5, 'C'); ground(3); },
      bricks: () => { const x0 = x; ground(11); for (let i = 2; i < 9; i++) put(x0 + i, g - 4, i === 5 ? '?' : 'B'); for (let i = 3; i < 8; i++) put(x0 + i, g - 8, 'C'); enemy(x0 + 6, g - 1); },
    };
    const pool = ['flat', 'step', 'gap', 'plat', 'squad', 'spikes', 'spring', 'stairs', 'stumps', 'bricks', 'blocks', 'gap', 'squad'];
    if (diff >= 1.8) pool.push('mplat');
    if (diff >= 4) pool.push('bridge'); if (w.deco === 'gua' || w.deco === 'bandar') pool.push('lava', 'lava');
    const plan = []; const count = 12 + Math.min(14, Math.round(diff));
    for (let i = 0; i < count; i++) plan.push(pick(pool));
    plan.splice(1, 0, 'power'); plan.splice(Math.floor(count * 0.6), 0, 'power');
    plan.forEach((k, i) => { sec[k](); if (i === Math.floor(count / 2)) { const x0 = x; ground(3); put(x0 + 1, g - 1, 'K'); ents.push({ t: 'cp', x: x0 + 1, g }); } });
    finish(); return { w, lv, T, W: x + 2, ents, g };
  }

  // ---------------- questions ----------------
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const neg = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));
  // Menengah (Form 1–5) built-in generator: [minForm, () => [question, answer, [wrong, wrong, wrong]]]
  const MGEN = [
    [1, () => { const a = ri(-12, 12), b = ri(-12, -1); return [`${neg(a)} + (${neg(b)}) = ?`, neg(a + b), [neg(a - b), neg(-(a + b)), neg(a + b + ri(1, 3))]]; }],
    [1, () => { const a = ri(2, 9), b = ri(2, 9); return [`${a} × (−${b}) = ?`, neg(-a * b), [String(a * b), neg(-(a + b)), neg(-a * b + a)]]; }],
    [1, () => { const p = [10, 20, 25, 50, 75][ri(0, 4)], n = ri(2, 12) * 20; return [L(`${p}% daripada ${n} = ?`, `${p}% of ${n} = ?`), String(n * p / 100), [String(n * p / 100 + 10), String(n - n * p / 100 === n * p / 100 ? n * p / 100 + 5 : n - n * p / 100), String(p)]]; }],
    [1, () => { const x = ri(1, 12), a = ri(2, 6), b = ri(1, 15), c = a * x + b; return [L(`${a}x + ${b} = ${c}. Nilai x = ?`, `${a}x + ${b} = ${c}. x = ?`), String(x), [String(x + 1), String(c - b), String(x + 2)]]; }],
    [1, () => { const a = ri(1, 5), b = ri(2, 6), c = ri(1, 5); return [`${a}/${b * c} + ${b - 1 > 0 ? 1 : 2}/${b * c} = ?`, `${a + (b - 1 > 0 ? 1 : 2)}/${b * c}`, [`${a + 1}/${b * c * 2}`, `${a}/${b * c}`, `${a + 3}/${b * c}`]]; }],
    [2, () => { const a = ri(2, 5), m = ri(2, 6), n = ri(2, 5); return [`${a}<sup>${m}</sup> × ${a}<sup>${n}</sup> = ?`, `${a}<sup>${m + n}</sup>`, [`${a}<sup>${m * n}</sup>`, `${a * a}<sup>${m + n}</sup>`, `${a}<sup>${m + n + 1}</sup>`]]; }],
    [2, () => { const t = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]][ri(0, 4)]; return [L(`Segi tiga bersudut tegak: sisi ${t[0]} cm dan ${t[1]} cm. Hipotenus = ?`, `Right-angled triangle: sides ${t[0]} cm and ${t[1]} cm. Hypotenuse = ?`), t[2] + ' cm', [(t[0] + t[1]) + ' cm', (t[2] + 1) + ' cm', (t[2] + 2) + ' cm']]; }],
    [2, () => { const a = ri(2, 7), b = ri(2, 7), k = ri(2, 6); return [L(`Kongsi RM${(a + b) * k} mengikut nisbah ${a} : ${b}. Bahagian pertama = ?`, `Share RM${(a + b) * k} in the ratio ${a} : ${b}. First share = ?`), 'RM' + a * k, ['RM' + (a * k + k), 'RM' + (a + b), 'RM' + (a * k + 1)]]; }],
    [2, () => { const a = ri(2, 6), b = ri(2, 9); return [L(`Kembangkan ${a}(x + ${b})`, `Expand ${a}(x + ${b})`), `${a}x + ${a * b}`, [`${a}x + ${b}`, `x + ${a * b}`, `${a + b}x`]]; }],
    [3, () => { const n = ri(2, 9), e = ri(3, 7); return [L(`${n} × 10<sup>${e}</sup> ditulis sebagai nombor biasa ada berapa sifar?`, `${n} × 10<sup>${e}</sup> written in full has how many zeros?`), String(e), [String(e - 1), String(e + 1), String(e + 2)]]; }],
    [3, () => { const a = ri(1, 6), d = ri(2, 7); return [L(`Jujukan: ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … Sebutan ke-6 = ?`, `Sequence: ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, … 6th term = ?`), String(a + 5 * d), [String(a + 6 * d), String(a + 4 * d), String(a + 5 * d + 1)]]; }],
    [3, () => { const r = ri(2, 6); return [L(`Lilitan bulatan berjejari ${r * 7} cm (π = 22/7) = ?`, `Circumference of a circle with radius ${r * 7} cm (π = 22/7) = ?`), `${44 * r} cm`, [`${22 * r} cm`, `${44 * r * 7} cm`, `${44 * r + 7} cm`]]; }],
    [4, () => { const p = ri(1, 6), q = ri(1, 6); return [L(`Punca bagi (x − ${p})(x + ${q}) = 0`, `Roots of (x − ${p})(x + ${q}) = 0`), `${p}, −${q}`, [`−${p}, ${q}`, `${p}, ${q}`, `−${p}, −${q}`]]; }],
    [4, () => { const x1 = ri(0, 4), y1 = ri(0, 4), m = ri(1, 4), dx = ri(1, 4); return [L(`Kecerunan garis melalui (${x1}, ${y1}) dan (${x1 + dx}, ${y1 + m * dx}) = ?`, `Gradient of the line through (${x1}, ${y1}) and (${x1 + dx}, ${y1 + m * dx}) = ?`), String(m), [String(m + 1), neg(-m), String(m * dx + 1)]]; }],
    [5, () => { const r = ri(1, 5), b = ri(r + 2, 10); return [L(`Beg ada ${r} guli merah dan ${b - r} guli biru. P(merah) = ?`, `A bag has ${r} red and ${b - r} blue marbles. P(red) = ?`), `${r}/${b}`, [`${b - r}/${b}`, `${r}/${b - r}`, `1/${b}`]]; }],
    [5, () => { const x = ri(1, 6), y = ri(1, 6); return [L(`x + y = ${x + y} dan x − y = ${x - y}. x = ?`, `x + y = ${x + y} and x − y = ${x - y}. x = ?`), String(x), [String(y), String(x + y), String(x + 1)]]; }],
  ];
  function menQ() {
    const f = clamp(+CFG.grade || 1, 1, 5), pool = MGEN.filter(([m]) => m <= f), [q, ans, wr] = pool[ri(0, pool.length - 1)][1]();
    const others = [...new Set(wr.map(String))].filter((x) => x !== String(ans)).slice(0, 2);
    while (others.length < 2) others.push(String(ans) + (others.length ? '0' : '1'));
    const ch = shuffle([String(ans), ...others]); return { q, choices: ch, ans: ch.indexOf(String(ans)) };
  }
  function newQuestion() {
    try {
      if (CFG.genQ) { const x = CFG.genQ(); if (x && x.choices && x.choices.length >= 2) { const ok = x.answer, others = shuffle(x.choices.filter((c) => c !== ok)).slice(0, 2); const ch = shuffle([ok, ...others]); return { q: x.q, choices: ch, ans: ch.indexOf(ok), steps: x.steps }; } }
    } catch (e) { /* fall back */ }
    return menQ();
  }
  const fmt = (h) => (CFG.math ? CFG.math(h) : h);

  // ---------------- tiny chiptune audio ----------------
  let AC = null, MUS = null;
  const ac = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* */ } } if (AC && AC.state === 'suspended') AC.resume(); return AC; };
  function beep(f1, f2, dur, type = 'square', vol = 0.05, at = 0) {
    const a = ac(); if (!a) return; const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  // music bus (quieter than effects) + a white-noise buffer for drums
  let MBUS = null, NOISE = null;
  const bus = () => { const a = ac(); if (!a) return null; if (!MBUS) { MBUS = a.createGain(); MBUS.gain.value = 0.55; MBUS.connect(a.destination); } return MBUS; };
  const noise = () => { const a = ac(); if (!NOISE) { NOISE = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; };
  function tone(f, t, dur, type, vol, dest, o = {}) {
    const a = ac(); if (!a) return; const osc = a.createOscillator(), g = a.createGain(); let out = g;
    osc.type = type; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = o.vib; lg.gain.setValueAtTime(o.vd || f * 0.03, t); if (o.vdecay) lg.gain.exponentialRampToValueAtTime(0.01, t + dur); l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05); }
    if (o.lp || o.bp) { const fl = a.createBiquadFilter(); fl.type = o.lp ? 'lowpass' : 'bandpass'; fl.frequency.value = o.lp || o.bp; fl.Q.value = o.q || 1; g.connect(fl); out = fl; }
    const at = o.att || 0.005; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + at); if (o.sus) g.gain.setValueAtTime(vol, t + dur * o.sus); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); out.connect(dest || a.destination); osc.start(t); osc.stop(t + dur + 0.05);
  }
  function hiss(t, dur, vol, type, f, dest, q = 1) { const a = ac(); if (!a) return; const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl).connect(g).connect(dest || a.destination); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02); }
  function drum(k, t, dest) {
    if (k === 'k') tone(150, t, 0.2, 'sine', 0.5, dest, { to: 42, glide: 0.12 });
    else if (k === 's') { hiss(t, 0.13, 0.22, 'bandpass', 1900, dest, 0.8); tone(200, t, 0.08, 'triangle', 0.12, dest, { to: 140 }); }
    else if (k === 'h') hiss(t, 0.035, 0.1, 'highpass', 7500, dest);
    else if (k === 'o') hiss(t, 0.16, 0.08, 'highpass', 6500, dest);
    else if (k === 't') { tone(230, t, 0.16, 'sine', 0.3, dest, { to: 120, glide: 0.1 }); hiss(t, 0.04, 0.12, 'bandpass', 1100, dest, 2); } // kompang
  }
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // ---- songs: 64 sixteenth-steps; digits/letters = scale degree (0-9, a-e), '.' rest, '-' hold ----
  const PENTA = [0, 2, 4, 7, 9], MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MINP = [0, 3, 5, 7, 10];
  const SONGS = {
    piksel: [ // cheerful kampung tunes with gamelan-like bells and kompang drums
      { bpm: 118, scale: PENTA, lead: '5.4.5.7.8-7.5...4.5.4.2.0-2.4...5.4.5.7.8-a.8.7.5.7.5.4.5---....', bass: '0.0.4.0.3.3.4.3.2.2.4.2.1.1.3.1.0.0.4.0.3.3.4.3.4.4.3.2.0...0...', drums: 'k.h.t.h.k.htt.h.k.h.t.h.k.htt.h.k.h.t.h.k.htt.h.k.h.t.h.k.t.tttt', bell: 1, lt: 'square' },
      { bpm: 112, scale: MAJ, lead: '4.4.5.7-.5.4.2..3.3.4.5-.4.3.1..4.4.5.7-.9.8.7..5.4.3.1.2---....', bass: '0...4...3...4...1...5...4...0...0...4...5...4...3...4...0...0...', drums: 'k...t.h.k.h.t.h.k...t.h.k.h.t.h.k...t.h.k.h.t.h.k...t.h.t.t.ttt', bell: 1, lt: 'triangle' },
    ],
    pikselBoss: [{ bpm: 142, scale: MINP, lead: '0.0.3.0.4.3.0...0.0.3.0.6.5.4...5.5.4.3.4.3.2.0.2.3.4.5.6---....', bass: '0.0.0.0.2.2.1.1.0.0.0.0.3.3.2.2.0.0.0.0.2.2.1.1.3.3.2.2.1.1.0.0.', drums: 'k.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hsk.hskkhsk.sssss', lt: 'square' }],
    kancil: [ // fast and driving: punchy bass, rock beat, bright saw lead
      { bpm: 150, scale: DOR, lead: '7.9.a.9.7...4.5.7.9.a.c.a.9.7...a.a.9.7.9.a.7.5.4.5.7.....7-9-a-', bass: '07070707070707075c5c5c5c5c5c5c5c3a3a3a3a3a3a3a3a4b4b4b4b4b4b4b4b', drums: 'k.hhs.hhk.kks.hhk.hhs.hhk.kks.hhk.hhs.hhk.kks.hhk.hhs.hhkskss.ss', lt: 'sawtooth', drive: 1 },
      { bpm: 158, scale: MINP, lead: '5.6.7.6.5.3.4.5.7.8.7.5.4---....5.6.7.6.5.3.4.5.7.9.8.7.8---....', bass: '0505050505050505353535353535353525252525252525254949494949494949', drums: 'k.hhs.hkk.hhs.hhk.hhs.hkk.hhs.hhk.hhs.hkk.hhs.hhk.hhs.hhs.s.ssss', lt: 'square', drive: 1 },
    ],
    kancilBoss: [{ bpm: 168, scale: MINP, lead: '0...0.3.2...1.0.0...0.3.4...5.4.0...0.3.2...1.0.5.4.3.2.1.0.1.2.', bass: '0000000000000000222222221111111100000000000000003333333322221111', drums: 'kshskshskshskshskshskshskshskshskshskshskshskshskshskskkssssssss', lt: 'sawtooth', drive: 1 }],
  };
  const MUSIC_FILES = {}; // optional licensed tracks: { piksel: 'audio/piksel.mp3', ... } (plays instead of the synth when set)
  // look-ahead sequencer: notes are scheduled slightly ahead on the audio clock, so tempo stays steady even if the game lags
  function music(on, wid = 1, gate, style = 'piksel') {
    if (MUS) { clearInterval(MUS.t); if (MUS.el) MUS.el.pause(); MUS = null; }
    if (typeof style === 'number') style = 'piksel';
    if (!on || !SAVE.music) return; const a = ac(); if (!a) return; const dest = bus();
    const isOn = () => (gate ? gate() : G && !G.paused) && !document.hidden;
    if (MUSIC_FILES[style]) { const el = new Audio(MUSIC_FILES[style]); el.loop = true; el.volume = 0.5; MUS = { el, t: setInterval(() => { if (isOn()) { if (el.paused) el.play().catch(() => {}); } else if (!el.paused) el.pause(); }, 250) }; return; }
    const list = SONGS[style] || SONGS.piksel, song = list[(wid - 1) % list.length], root = [60, 62, 57, 65, 59, 64, 58, 67][(wid - 1) % 8] - (style.startsWith('kancil') ? 3 : 0);
    const sd = 60 / song.bpm / 4, deg = (c) => { const i = parseInt(c, 16); const sc = song.scale; return sc[i % sc.length] + 12 * Math.floor(i / sc.length); };
    let step = 0, next = a.currentTime + 0.1;
    const playStep = (t) => {
      const i = step % 64, l = song.lead[i], b = song.bass[i], d = song.drums[i];
      if (l && l !== '.' && l !== '-') { let len = 1; while (song.lead[(i + len) % 64] === '-') len++; const f = hz(root + 12 + deg(l)), dur = sd * len * 0.95;
        tone(f, t, dur, song.lt, song.drive ? 0.07 : 0.06, dest, song.drive ? { lp: 2600, q: 2, sus: 0.6 } : { sus: 0.5, vib: 6, vd: f * 0.008 });
        if (song.bell && i % 2 === 0) { tone(f * 2, t, 0.5, 'sine', 0.05, dest); tone(f * 2 * 2.76, t, 0.18, 'sine', 0.015, dest); } }
      if (b && b !== '.' && b !== '-') { const f = hz(root - 12 + deg(b)); tone(f, t, song.drive ? sd * 0.9 : sd * 1.8, song.drive ? 'square' : 'triangle', song.drive ? 0.07 : 0.14, dest, song.drive ? { lp: 900 } : {}); }
      if (d && d !== '.') drum(d, t, dest);
    };
    MUS = { t: setInterval(() => {
      if (!isOn()) { next = a.currentTime + 0.05; return; }
      while (next < a.currentTime + 0.12) { playStep(next); next += sd; step++; }
    }, 25) };
  }
  // ---- sound effects (8-bit, springy) ----
  const SND = {
    jump: () => { const a = ac(); if (!a) return; const t = a.currentTime; tone(240, t, 0.22, 'square', 0.035, null, { to: 720, glide: 0.09, vib: 22, vd: 60, vdecay: 1, lp: 3000 }); tone(1100, t, 0.03, 'square', 0.02); }, // spring pop
    djump: () => { const a = ac(); if (!a) return; const t = a.currentTime; tone(420, t, 0.2, 'square', 0.035, null, { to: 1100, glide: 0.08, vib: 26, vd: 80, vdecay: 1, lp: 3500 }); },
    coin: () => { beep(988, 988, 0.05, 'square', 0.035); beep(1319, 1319, 0.12, 'square', 0.035, 0.05); },
    stomp: () => { beep(320, 80, 0.12, 'triangle', 0.1); beep(700, 300, 0.06, 'square', 0.03); }, hurt: () => beep(420, 110, 0.32, 'sawtooth', 0.045),
    pop: () => beep(500, 950, 0.09, 'sine', 0.07), brick: () => beep(170, 50, 0.16, 'square', 0.07),
    right: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, f, 0.12, 'square', 0.04, i * 0.07)),
    wrong: () => { beep(240, 200, 0.12, 'square', 0.04); beep(180, 150, 0.2, 'square', 0.04, 0.12); },
    boost: () => beep(180, 1300, 0.35, 'sawtooth', 0.035), spring: () => { const a = ac(); if (!a) return; tone(160, a.currentTime, 0.4, 'triangle', 0.1, null, { to: 900, glide: 0.15, vib: 16, vd: 90, vdecay: 1 }); },
    power: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, f, 0.08, 'triangle', 0.06, i * 0.05)),
    boss: () => { beep(90, 40, 0.5, 'sawtooth', 0.08); beep(1600, 200, 0.3, 'square', 0.03, 0.05); },
    flag: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => beep(f, f, 0.14, 'square', 0.045, i * 0.11)),
    cp: () => [659, 880].forEach((f, i) => beep(f, f, 0.1, 'triangle', 0.06, i * 0.08)),
    tick: (i = 0) => beep(700 + Math.min(i, 40) * 18, 700 + Math.min(i, 40) * 18, 0.035, 'square', 0.025), // score counter
    notify: () => { beep(880, 880, 0.07, 'square', 0.035); beep(1320, 1320, 0.14, 'square', 0.035, 0.08); },
    unlock: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { beep(f, f, 0.1, 'square', 0.035, i * 0.06); beep(f * 2, f * 2, 0.1, 'sine', 0.02, i * 0.06 + 0.03); }),
  };
  // ---- animal voices (synthesised, short and cute): on jump and when winning ----
  function voice(aid, kind = 'jump') {
    const a = ac(); if (!a) return; const t = a.currentTime, big = kind === 'win', v = big ? 0.09 : 0.045, d = big ? 0.55 : 0.18;
    const call = (dt) => {
      const T = t + dt;
      if (aid === 'kucing') tone(big ? 620 : 700, T, d, 'sawtooth', v, null, { to: big ? 480 : 950, glide: d * 0.8, bp: 1300, q: 3, att: 0.03, vib: 7, vd: 15 }); // meow / mrrp
      else if (aid === 'arnab') { tone(1500, T, d * 0.5, 'sine', v * 1.4, null, { to: 2300, glide: d * 0.4 }); if (big) tone(1700, T + 0.18, 0.15, 'sine', v * 1.4, null, { to: 2600 }); } // squeak
      else if (aid === 'kancil') tone(520, T, d, 'sawtooth', v, null, { to: big ? 430 : 560, bp: 1100, q: 4, vib: 28, vd: 40, att: 0.02 }); // bleat "meh-eh"
      else if (aid === 'beruang') { tone(120, T, d * 1.2, 'sawtooth', v * 1.3, null, { to: 85, lp: 600, vib: 9, vd: 8 }); hiss(T, d, v * 0.6, 'lowpass', 500); } // huff / grr
      else if (aid === 'harimau') { tone(200, T, d * 1.2, 'sawtooth', v * 1.2, null, { to: 120, bp: 700, q: 2, vib: 30, vd: 18 }); hiss(T, d, v * 0.7, 'bandpass', 900); } // little roar
      else if (aid === 'kenyalang') { tone(390, T, d * 0.6, 'square', v, null, { to: 340, bp: 950, q: 5 }); if (big) tone(390, T + 0.22, 0.2, 'square', v, null, { to: 330, bp: 950, q: 5 }); } // honk
    };
    call(0); if (big && aid !== 'arnab' && aid !== 'kenyalang') call(0.45);
  }
  // count a number up with 8-bit ticks (results screens)
  function countUp(el, n) { if (!el) return; const steps = Math.min(30, Math.max(1, n)); let i = 0; el.textContent = '0'; const h = setInterval(() => { i++; el.textContent = String(Math.round(n * i / steps)); SND.tick(i); if (i >= steps) { clearInterval(h); SND.notify(); } }, 45); }

  // ---------------- game state ----------------
  let G = null, RUN = { lives: 3 };
  const SOLID = new Set(['#', 'B', '?', 'U', 'M']);
  const PCOL = ['#ff5d6c', '#4c8dff', '#2fbf71', '#ffb02e'];
  const BCOL = ['#ff5d6c', '#4c8dff', '#2fbf71'];
  // power-ups from ✨ blocks (new ones unlock in harder worlds)
  const POW = {
    mango: { i: '🥭', ms: 'Mangga Ajaib — jadi BESAR (tahan 1 kena, pecah bata)', en: 'Magic Mango — become BIG (survive a hit, break bricks)' },
    cili: { i: '🌶️', ms: 'Cili Api — tekan butang KUASA untuk tembak bola api', en: 'Fire Chilli — press POWER to shoot fireballs' },
    star: { i: '⭐', ms: 'Bintang — kebal 10 saat', en: 'Star — invincible for 10 seconds' },
    wau: { i: '🪁', ms: 'Wau — tahan LOMPAT di udara untuk terbang', en: 'Kite — hold JUMP in the air to fly' },
    ais: { i: '❄️', ms: 'Bunga Ais — tembak ais, musuh beku jadi syiling', en: 'Ice Flower — shoot ice, frozen foes turn to coins' },
    magnet: { i: '🧲', ms: 'Magnet — syiling terbang kepada kamu', en: 'Magnet — coins fly to you' },
  };
  const POOL = (wid) => ['cili', 'star', 'wau', 'ais', 'magnet'].slice(0, Math.min(5, wid));
  const powWorld = () => Math.min(5, G.lv.world);
  function newGame(lv, roster, opt = {}) {
    const map = buildLevel(lv), T = map.T.map((r) => r.slice(0, map.W));
    const st = map.ents.find((e) => e.t === 'start');
    G = { lv, map, T, W: map.W, w: map.w, tiles: tileset(map.w), bg: backgrounds(map.w), players: [], enemies: [], plats: [], items: [], shots: [], parts: [], pops: [],
      espd: 1 + Math.min(0.9, (lv.n - 1) / 650), modal: null, time: 0, cam: 0, shake: 0, paused: false, done: 0, msg: '', msgT: 0, online: opt.online || null, ghosts: {}, clock: 300 * 60,
      stats: { coins: 0, qAll: 0, qOk: 0, deaths: 0 }, coinsTotal: 0, cp: { x: st.x * TS, y: (st.g - 2) * TS }, flagX: 0, boss: null, startAt: opt.startAt || 0, springT: {}, over: 0 };
    if (opt.online) RUN.lives = 99; else if (opt.fresh || RUN.lives <= 0) RUN.lives = 3 + (roster.length - 1);
    for (let y = 0; y < VH; y++) for (let x = 0; x < G.W; x++) if (G.T[y][x] === 'C') G.coinsTotal++;
    map.ents.forEach((e) => {
      if (e.t === 'enemy') G.enemies.push(mkEnemy(e.k, e.x * TS + 1, e.y * TS + 4));
      if (e.t === 'api') G.enemies.push({ k: 'api', x: e.x * TS + 2, y: VH * TS + 10, base: VH * TS + 10, vx: 0, vy: 0, w: 12, h: 12, dir: 1, alive: 1, t: (e.x * 13) % 100, dead: 0 });
      if (e.t === 'mplat') G.plats.push({ x0: e.x * TS, x: e.x * TS, y: e.y * TS, w: e.w * TS, range: e.range * TS, dx: 0 });
      if (e.t === 'flag') G.flagX = e.x * TS;
      if (e.t === 'boss') G.boss = { x: e.x * TS, y: (e.g - 3) * TS, vx: -0.8, vy: 0, w: 48, h: 40, hp: 3, hurt: 0, t: 0, tint: e.tint, g: e.g, gone: 0, on: 0 };
    });
    roster.forEach((r, i) => G.players.push({ i, an: AN[r.a] || ANIMALS[0], a: r.a, k: r.k, name: r.name || 'P' + (i + 1), ctrl: r.ctrl,
      x: st.x * TS + i * 14, y: (st.g - 2) * TS, vx: 0, vy: 0, w: 10, h: 14, face: 1, on: 0, coy: 0, buf: 0, jumps: 0, inv: 0, big: false, pow: '', star: 0, fly: 90,
      coins: 0, fin: 0, land: 0, pound: 0, pj: 0, pd: 0, pa: 0, plat: null, dead: 0, cool: 0 }));
    return G;
  }
  function mkEnemy(k, x, y) { const f = (G && G.espd) || 1; return { k, x, y, vx: (k === 'ketam' ? -0.9 : k === 'kura' ? -0.5 : -0.4) * f, vy: 0, w: 14, h: 12, dir: -1, alive: 1, t: (x * 7) % 90, y0: y - 24, dead: 0, shell: 0, frozen: 0 }; }
  const tAt = (cx, cy) => (cy < 0 ? '.' : cy >= VH || cx < 0 || cx >= G.W ? (cx < 0 ? '#' : '.') : G.T[cy][cx]);
  const solid = (cx, cy) => SOLID.has(tAt(cx, cy));
  function say(m, t = 150) { G.msg = m; G.msgT = t; }
  function puff(x, y, col, n = 6, sp = 1.5) { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: (Math.random() - 0.5) * sp * 2, vy: -Math.random() * sp * 1.6, life: 30 + Math.random() * 20, col, s: 2 }); }
  function addCoins(p, n) {
    if (p) p.coins += n; const before = Math.floor(G.stats.coins / 100); G.stats.coins += n;
    if (Math.floor(G.stats.coins / 100) > before && !G.online) { RUN.lives++; SND.power(); say('🐾 +1 ' + L('nyawa!', 'life!'), 120); }
  }
  function coinPop(cx, cy, p) { addCoins(p, 1); SND.coin(); G.pops.push({ x: cx * TS + 4, y: cy * TS - 8, vy: -4, life: 26 }); }

  // ---- ✨ power block: a quick maths question. Right = a power-up comes out; wrong = stay the same (a coin) ----
  function powerQuiz(cx, cy, p) {
    const q = newQuestion(); G.stats.qAll++; G.modal = { q, cx, cy, p, ans: -1 }; SND.pop(); modalHud();
  }
  function answer(i) {
    const M = G && G.modal; if (!M || M.ans >= 0) return; M.ans = i; const ok = i === M.q.ans; modalHud();
    if (ok) { G.stats.qOk++; SND.right(); const k = itemFor(M.p); G.items.push({ k, x: M.cx * TS + 2, y: M.cy * TS, vx: k === 'mango' || k === 'star' ? 1 : 0, vy: 0, rise: 16 }); say('✨ ' + L('Betul! Kuasa keluar!', 'Correct! A power-up appears!'), 120); }
    else { SND.wrong(); coinPop(M.cx, M.cy, M.p); say('🙂 ' + L('Belum tepat — kekal sama. Jawapan: ', 'Not quite — you stay the same. Answer: ') + String.fromCharCode(65 + M.q.ans), 200); }
    setTimeout(() => { if (G && G.modal === M) { G.modal = null; modalHud(); } }, ok ? 700 : 1500);
  }
  function itemFor(p) { if (!p.big) return 'mango'; const pool = POOL(powWorld()); return pool[(Math.random() * pool.length) | 0]; }
  function givePower(p, k) {
    SND.power(); puff(p.x + 5, p.y + 6, '#fff6a8', 14, 2.2);
    if (k === 'mango') { if (!p.big) { p.big = true; p.y -= 12; p.h = 26; p.w = 12; } else addCoins(p, 5); }
    else if (k === 'star') p.star = 600;
    else { if (!p.big) { p.big = true; p.y -= 12; p.h = 26; p.w = 12; } if ((k === 'cili' || k === 'ais') && p.pow === k) { p.lvl = Math.min(3, (p.lvl || 1) + 1); say(`${POW[k].i.repeat(p.lvl)} ${L('Kuasa naik! Tahap ', 'Power up! Level ')}${p.lvl}${p.lvl === 3 ? ' — MAX!' : ''}`, 160); SND.unlock(); return; } p.pow = k; p.lvl = 1; p.fly = 90; }
    const seen = SAVE.seen || (SAVE.seen = {}); if (!seen[k]) { seen[k] = 1; save(); say(`🆕 ${POW[k].i} ${L(POW[k].ms, POW[k].en)}`, 300); } else say(`${POW[k].i} ${L(POW[k].ms.split(' — ')[0], POW[k].en.split(' — ')[0])}!`, 100);
  }

  function hitBlock(cx, cy, p) {
    const ch = tAt(cx, cy);
    G.bump = { cx, cy, t: 8 }; hitEnemiesAbove(cx, cy);
    if (ch === 'B') { if (p.big) { G.T[cy][cx] = '.'; SND.brick(); for (let k = 0; k < 8; k++) G.parts.push({ x: cx * TS + 8, y: cy * TS + 8, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 3, life: 50, col: '#c8643b', s: 3, g: 1 }); addCoins(p, 0); } else SND.stomp(); return; }
    if (ch === '?') { G.T[cy][cx] = 'U'; coinPop(cx, cy, p); return; }
    if (ch === 'M') { G.T[cy][cx] = 'U'; G.stats.qAll++; SND.pop(); const k = itemFor(p); G.items.push({ k, x: cx * TS + 2, y: cy * TS, vx: k === 'mango' || k === 'star' ? 1 : 0, vy: 0, rise: 16 }); }
  }
  function hitEnemiesAbove(cx, cy) { G.enemies.forEach((e) => { if (e.alive && e.k !== 'api' && Math.abs(e.x + 7 - (cx * TS + 8)) < 14 && Math.abs(e.y + e.h - cy * TS) < 6) kill(e); }); }
  function kill(e, how) { e.alive = 0; e.dead = 40; e.how = how || ''; SND.stomp(); puff(e.x + 7, e.y + 6, how === 'ice' ? '#bdf4ff' : '#ffffff', 6, 1.4); }
  function hurt(p) {
    if (p.inv > 0 || p.star > 0 || p.fin || p.dead) return;
    if (p.pow && (p.lvl || 1) > 1) { p.lvl--; p.inv = 100; SND.hurt(); say(`${POW[p.pow].i.repeat(p.lvl)} ${L('Tahap kuasa turun', 'Power level down')}`, 80); return; }
    if (p.pow) { p.pow = ''; p.lvl = 1; p.inv = 100; SND.hurt(); say('💥 ' + L('Kuasa hilang!', 'Lost your power!'), 80); return; }
    if (p.big) { p.big = false; p.h = 14; p.w = 10; p.y += 12; p.inv = 100; SND.hurt(); return; }
    die(p);
  }
  function die(p) {
    if (p.dead || p.fin) return; p.dead = 110; p.vy = -7; p.vx = 0; p.big = false; p.pow = ''; p.h = 14; p.w = 10; G.stats.deaths++;
    SND.hurt(); beep(500, 120, 0.8, 'square', 0.05, 0.15); if (!G.online) RUN.lives--; G.shake = 6;
  }
  function revive(p) {
    const lead = G.players.filter((q) => q !== p && !q.fin && !q.dead).sort((a, b) => b.x - a.x)[0];
    if (lead && !G.online) { p.x = lead.x - 20; p.y = lead.y - 40; } else { p.x = G.cp.x; p.y = G.cp.y; }
    p.vx = p.vy = 0; p.inv = 140; p.dead = 0; p.fly = 90; G.clock = Math.max(G.clock, 100 * 60);
  }
  // ---------------- input: keyboard (up to 4 sets), gamepads, touch ----------------
  const KEYS = new Set(), TOUCH = { l: 0, r: 0, j: 0, d: 0, a: 0 };
  const KMAP = [{ l: ['ArrowLeft'], r: ['ArrowRight'], j: ['ArrowUp'], d: ['ArrowDown'], a: ['ShiftRight', 'Enter', 'Slash'] }, { l: ['KeyA'], r: ['KeyD'], j: ['KeyW'], d: ['KeyS'], a: ['ShiftLeft', 'KeyQ'] }, { l: ['KeyJ'], r: ['KeyL'], j: ['KeyI'], d: ['KeyK'], a: ['KeyU'] }, { l: ['Numpad4'], r: ['Numpad6'], j: ['Numpad8'], d: ['Numpad5'], a: ['Numpad0'] }];
  const SOLO = { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], j: ['ArrowUp', 'KeyW', 'Space', 'KeyZ'], d: ['ArrowDown', 'KeyS'], a: ['KeyX', 'ShiftLeft', 'ShiftRight', 'KeyK', 'Enter'] };
  const KLABEL = [L('← → ↑ · kuasa: Shift kanan', '← → ↑ · power: Right Shift'), L('W A D · kuasa: Q', 'W A D · power: Q'), L('I J L · kuasa: U', 'I J L · power: U'), L('Numpad 8 4 6 · kuasa: 0', 'Numpad 8 4 6 · power: 0')];
  function readInput(p) {
    const m = p.ctrl === 'solo' ? SOLO : KMAP[p.ctrl] || SOLO, any = (arr) => arr.some((k) => KEYS.has(k));
    const s = { l: any(m.l), r: any(m.r), j: any(m.j), d: any(m.d), a: any(m.a) };
    if (p.ctrl === 'solo' || p.i === 0) { if (!s.l && !s.r) s.ax = TOUCH.ax; for (const k of 'lrjda') s[k] = s[k] || !!TOUCH[k]; }
    let pads = []; try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* */ }
    const gp = p.ctrl === 'solo' ? pads.find(Boolean) : pads[p.i];
    if (gp) { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, b = (n) => gp.buttons[n] && gp.buttons[n].pressed; s.l = s.l || ax < -0.4 || b(14); s.r = s.r || ax > 0.4 || b(15); s.j = s.j || b(0) || b(12); s.d = s.d || ay > 0.6 || b(13); s.a = s.a || b(2) || b(1) || b(5); }
    return s;
  }

  // ---------------- update ----------------
  function stepPlayer(p) {
    const an = p.an;
    if (p.dead) { p.vy += 0.35; p.y += p.vy; if (--p.dead <= 0) { if (G.online || RUN.lives > 0) revive(p); else { p.dead = 1; p.gone = 1; } } return; }
    if (p.inv > 0) p.inv--; if (p.land > 0) p.land--; if (p.star > 0) p.star--; if (p.cool > 0) p.cool--;
    if (!p.lg) p.lg = legOf(p.a, p.k);
    if ((p.lg.r === 'lagenda' || (p.lg.r === 'epik' && G.time % 2 === 0)) && G.time % 3 === 0 && (Math.abs(p.vx) > 0.8 || !p.on)) G.parts.push({ x: p.x + p.w / 2 + (Math.random() - 0.5) * 10, y: p.y + p.h - 2 - Math.random() * (p.on ? 6 : 14), vx: -p.vx * 0.15, vy: -0.25 - Math.random() * 0.5, life: p.lg.r === 'lagenda' ? 26 : 16, col: (G.time / 3) % 3 < 1 ? '#ffffff' : p.lg.aura, s: 2 }); // Legendary sparkle trail
    if (p.fin) { p.vx *= 0.9; if (p.on && G.time % 40 === 0) p.vy = -4; }
    else {
      const inp = readInput(p), jE = inp.j && !p.pj, dE = inp.d && !p.pd, aE = inp.a && !p.pa; p.pj = inp.j; p.pd = inp.d; p.pa = inp.a;
      const run = inp.a && !p.pow ? 1.3 : 1;
      const sp = an.spd * (p.star ? 1.2 : 1) * run, ax = inp.ax || 1, maxV = 2.1 * sp * ax, acc = p.on ? 0.22 : 0.16;
      if (ax < 1 && (inp.r !== inp.l) && p.vx * (inp.r ? 1 : -1) > maxV) { p.vx *= 0.92; p.face = inp.r ? 1 : -1; }
      else if (inp.r && !inp.l) { p.vx = Math.min(p.vx + acc * (p.vx < 0 ? 2.2 : 1), maxV); p.face = 1; }
      else if (inp.l && !inp.r) { p.vx = Math.max(p.vx - acc * (p.vx > 0 ? 2.2 : 1), -maxV); p.face = -1; }
      else { p.vx *= p.on ? 0.8 : 0.96; if (Math.abs(p.vx) < 0.05) p.vx = 0; }
      if (jE) p.buf = 7; else if (p.buf > 0) p.buf--;
      if (p.on) { p.coy = 7; p.jumps = 0; p.fly = 90; } else if (p.coy > 0) p.coy--;
      if (p.buf > 0 && p.coy > 0) { p.vy = -(7.1 + Math.abs(p.vx) * 0.3) * an.jmp; p.coy = 0; p.buf = 0; p.jumps = 1; p.on = 0; SND.jump(); if (p.lg && p.lg.r === 'lagenda') puff(p.x + p.w / 2, p.y + p.h, p.lg.aura, 10, 2); voice(p.a, 'jump'); puff(p.x + 5, p.y + p.h, '#ffffff', 4, 0.8); }
      else if (jE && !p.on && an.pw === 'double' && p.jumps < 2 && p.pow !== 'wau') { p.vy = -6.6; p.jumps = 2; p.buf = 0; SND.djump(); puff(p.x + 5, p.y + p.h - 2, '#fff6c8', 6, 1.2); }
      if (!inp.j && p.vy < -3 && !p.spring) p.vy = -3;
      p.glide = !p.on && inp.j && p.vy > 0.6 && (an.pw === 'glide' || (p.pow === 'wau' && p.fly <= 0));
      p.flying = 0; if (p.pow === 'wau' && inp.j && !p.on && p.fly > 0 && p.vy > -2.5 && !p.buf) { p.vy = Math.max(p.vy - 0.8, -3.2); p.fly--; p.flying = 1; if (G.time % 6 === 0) G.parts.push({ x: p.x + 2, y: p.y + p.h, vx: -0.5, vy: 0.5, life: 16, col: '#ff8fd0', s: 2 }); }
      if (an.pw === 'pound' && dE && !p.on && !p.pound) { p.pound = 1; p.vy = 8.5; p.vx = 0; SND.boost(); }
      const lv = p.lvl || 1;
      if (aE && (p.pow === 'cili' || p.pow === 'ais') && p.cool <= 0 && G.shots.filter((s) => s.p === p).length < 2 * lv) {
        const ice = p.pow === 'ais', fan = [[0, ice ? 0 : 1], [-0.3, ice ? -1.1 : -2.6], [-0.6, ice ? 1.1 : -4.6]].slice(0, lv);
        fan.forEach(([dx, vy]) => G.shots.push({ p, k: ice ? 'ice' : 'fire', x: p.x + (p.face > 0 ? p.w : -6), y: p.y + 6, vx: (ice ? 4.2 : 3.8 + dx) * p.face, vy, life: ice ? 70 : 170 }));
        p.cool = 12; beep(ice ? 1200 : 700, ice ? 600 : 300, 0.12, 'square', 0.04);
      }
    }
    p.vy += 0.42; if (p.glide) p.vy = Math.min(p.vy, 0.8); if (p.vy > 8.5) p.vy = 8.5; if (p.vy >= 0) p.spring = 0;
    // x
    p.x += p.vx + (p.plat ? p.plat.dx : 0);
    if (p.x < 0) { p.x = 0; p.vx = 0; }
    if (G.players.length > 1 && !G.online && p.x < G.cam + 2) p.x = G.cam + 2;
    let x0 = Math.floor(p.x / TS), x1 = Math.floor((p.x + p.w - 0.01) / TS); const y0 = Math.floor(p.y / TS), y1 = Math.floor((p.y + p.h - 0.01) / TS);
    for (let cy = y0; cy <= y1; cy++) { if (p.vx > 0 && solid(x1, cy)) { p.x = x1 * TS - p.w - 0.01; p.vx = 0; } else if (p.vx < 0 && solid(x0, cy)) { p.x = (x0 + 1) * TS; p.vx = 0; } }
    // y
    const prevB = p.y + p.h; p.y += p.vy; const wasOn = p.on; p.on = 0; p.plat = null;
    x0 = Math.floor(p.x / TS); x1 = Math.floor((p.x + p.w - 0.01) / TS);
    if (p.vy >= 0) {
      const cy = Math.floor((p.y + p.h) / TS); let land = false;
      for (let cx = x0; cx <= x1; cx++) { const ch = tAt(cx, cy); if (SOLID.has(ch) || (ch === '=' && prevB <= cy * TS + 0.5)) land = true; }
      if (land) { p.y = cy * TS - p.h; landing(p, wasOn); }
      G.plats.forEach((pl) => { if (p.x + p.w > pl.x && p.x < pl.x + pl.w && prevB <= pl.y + 0.5 && p.y + p.h >= pl.y) { p.y = pl.y - p.h; landing(p, wasOn); p.plat = pl; } });
    } else {
      const cy = Math.floor(p.y / TS);
      for (let cx = x0; cx <= x1; cx++) if (solid(cx, cy)) { p.y = (cy + 1) * TS; p.vy = 0.5; const cc = Math.floor((p.x + p.w / 2) / TS); hitBlock(solid(cc, cy) ? cc : cx, cy, p); break; }
    }
    // tiles touched
    const tx0 = Math.floor(p.x / TS), tx1 = Math.floor((p.x + p.w - 0.01) / TS), ty0 = Math.floor(p.y / TS), ty1 = Math.floor((p.y + p.h - 0.01) / TS);
    for (let cy = ty0; cy <= ty1; cy++) for (let cx = tx0; cx <= tx1; cx++) {
      const ch = tAt(cx, cy);
      if (ch === 'C') { G.T[cy][cx] = '.'; addCoins(p, 1); SND.coin(); G.parts.push({ x: cx * TS + 8, y: cy * TS + 6, vx: 0, vy: -1.2, life: 18, col: '#fff2b0', s: 3 }); }
      else if (ch === 'P' && p.vy >= 0 && p.y + p.h > cy * TS + 6) { p.vy = -11.6; p.spring = 1; p.jumps = 1; G.springT[cx] = G.time; SND.spring(); }
      else if (ch === '^' && p.y + p.h > cy * TS + 8) hurt(p);
      else if (ch === 'K') { G.T[cy][cx] = 'k'; G.cp = { x: cx * TS, y: (cy - 1) * TS }; SND.cp(); say('🚩 ' + L('Bendera semakan!', 'Checkpoint!'), 90); }
    }
    if (p.pow === 'magnet') for (let cy = ty0 - 3; cy <= ty1 + 3; cy++) for (let cx = tx0 - 4; cx <= tx1 + 4; cx++) if (tAt(cx, cy) === 'C') { G.T[cy][cx] = '.'; addCoins(p, 1); SND.coin(); G.parts.push({ x: cx * TS + 8, y: cy * TS + 8, vx: (p.x - cx * TS) / 12, vy: (p.y - cy * TS) / 12, life: 12, col: '#ffd23f', s: 3 }); }
    if (G.flagX && !p.fin && p.x + p.w >= G.flagX) finishPlayer(p);
    if (p.y > VH * TS + 24) die(p);
  }
  function landing(p, wasOn) {
    if (!wasOn && p.vy > 3.5) { p.land = 6; if (p.lg && p.lg.r === 'lagenda') { puff(p.x + p.w / 2, p.y + p.h, p.lg.aura, 8, 2); puff(p.x + p.w / 2, p.y + p.h, '#ffffff', 4, 1.5); } }
    if (p.pound) {
      p.pound = 0; G.shake = 9; SND.brick(); const cy = Math.floor((p.y + p.h + 2) / TS);
      for (let cx = Math.floor(p.x / TS) - 1; cx <= Math.floor((p.x + p.w) / TS) + 1; cx++) if (tAt(cx, cy) === 'B') { G.T[cy][cx] = '.'; puff(cx * TS + 8, cy * TS + 8, '#c8643b', 6, 2); }
      G.enemies.forEach((e) => { if (e.alive && e.k !== 'api' && Math.abs(e.x - p.x) < 48 && Math.abs(e.y - p.y) < 30) kill(e); });
      puff(p.x + 5, p.y + p.h, '#e8dcc8', 12, 2);
    }
    p.vy = 0; p.on = 1; p.spring = 0;
  }
  function finishPlayer(p) {
    p.fin = G.time; p.rank = G.players.filter((q) => q.fin).length; SND.flag(); if (p.rank === 1) setTimeout(() => voice(p.a, 'win'), 350);
    const bonus = Math.max(1, Math.round((G.map.g * TS - (p.y + p.h)) / 16)); addCoins(p, bonus); // higher on the pole = more coins
    for (let k = 0; k < 24; k++) puff(G.flagX, p.y, PCOL[k % 4], 1, 3);
    say('🏁 ' + (G.players.length > 1 ? `${p.name} ${L('sampai!', 'finished!')}` : L('Berjaya!', 'Level clear!')) + ` +${bonus}🪙`, 140);
    if (G.online) G.online.finish(p);
  }
  const touch = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function stepEnemies() {
    G.enemies.forEach((e) => {
      if (!e.alive) { if (e.dead > 0) e.dead--; return; }
      if (Math.abs(e.x - (G.cam + G.vw / 2)) > G.vw * 1.2) return; // asleep off-screen
      e.t++; if (e.frozen > 0 && --e.frozen === 0) e.vx = e.dir * 0.5;
      if (e.k === 'api') { if (e.y >= e.base) { e.vy = 0; if (e.t % 120 === 0) e.vy = -8.8; } else e.vy += 0.3; e.y = Math.min(e.base, e.y + e.vy); }
      else if (e.k === 'kelawar' && !e.frozen) { e.x += e.vx * 1.4; e.y = e.y0 + Math.sin(e.t * 0.05) * 22; if (e.t % 200 === 0) e.vx = -e.vx; e.dir = e.vx < 0 ? -1 : 1; }
      else if (!e.frozen) {
        if (e.k === 'katak') { if (e.on && e.t % 100 === 0) { e.vy = -5.5; e.vx = e.dir * 1.3; } else if (e.on) e.vx = 0; }
        e.vy = Math.min(e.vy + 0.4, 7); e.x += e.vx;
        const cyM = Math.floor((e.y + e.h / 2) / TS), front = e.vx > 0 ? Math.floor((e.x + e.w) / TS) : Math.floor(e.x / TS);
        if (e.vx && solid(front, cyM)) { e.x -= e.vx; e.vx = -e.vx; if (e.shell) SND.brick(); }
        if (e.on && e.k !== 'katak' && !e.shell && e.vx) { const below = Math.floor((e.y + e.h + 2) / TS), ahead = e.vx > 0 ? Math.floor((e.x + e.w + 1) / TS) : Math.floor((e.x - 1) / TS); if (!solid(ahead, below) && tAt(ahead, below) !== '=') e.vx = -e.vx; }
        if (e.vx) e.dir = e.vx < 0 ? -1 : 1;
        e.y += e.vy; e.on = 0; const by = Math.floor((e.y + e.h) / TS), xa = Math.floor((e.x + 2) / TS), xb = Math.floor((e.x + e.w - 2) / TS);
        if (e.vy >= 0 && (solid(xa, by) || solid(xb, by) || tAt(xa, by) === '=' || tAt(xb, by) === '=')) { e.y = by * TS - e.h; e.vy = 0; e.on = 1; }
        if (e.y > VH * TS) e.alive = 0;
        if (e.shell && Math.abs(e.vx) < 0.1 && ++e.shellT > 360) { e.shell = 0; e.h = 12; e.y -= 2; e.vx = (e.dir || -1) * 0.4 * (G.espd || 1); } // pops back out
        if (e.shell && Math.abs(e.vx) > 2) G.enemies.forEach((o) => { if (o !== e && o.alive && o.k !== 'api' && touch(e, o)) { kill(o); addCoins(null, 1); } });
      }
      G.players.forEach((p) => {
        if (p.fin || p.dead || !e.alive || !touch(p, e)) return;
        if (e.frozen) { kill(e, 'ice'); coinPop(Math.floor(e.x / TS), Math.floor(e.y / TS), p); return; }
        if (p.star > 0 && e.k !== 'api') { kill(e); addCoins(p, 1); return; }
        if (p.pound && e.k !== 'landak' && e.k !== 'api') { kill(e); return; }
        const fromTop = p.vy > 0 && p.y + p.h - p.vy <= e.y + 6;
        if (e.shell && Math.abs(e.vx) < 0.1) { e.vx = (p.x + p.w / 2 < e.x + e.w / 2 ? 1 : -1) * 5; SND.stomp(); p.inv = Math.max(p.inv, 12); if (fromTop) p.vy = -5; return; }
        if (fromTop && e.k !== 'landak' && e.k !== 'api') {
          if ((e.k === 'kura' || e.k === 'siput') && !e.shell) { e.shell = 1; e.shellT = 0; e.vx = 0; e.h = 10; e.y += 2; SND.stomp(); } // hides in its shell
          else if (e.shell) { e.vx = 0; e.shellT = 0; SND.stomp(); }
          else kill(e);
          p.vy = p.an.pw === 'dash' ? -8.2 : -6.2; p.jumps = 1; addCoins(p, 1);
        } else if (p.inv <= 0) hurt(p);
      });
    });
  }
  function stepShots() {
    G.shots = G.shots.filter((s) => {
      s.life--; s.x += s.vx; if (s.k === 'ice' && s.vy) s.y += s.vy;
      if (solid(Math.floor((s.x + 3) / TS), Math.floor((s.y + 3) / TS))) { puff(s.x, s.y, s.k === 'ice' ? '#bdf4ff' : '#ffb02e', 4, 1); return false; }
      if (s.k === 'fire') { s.vy += 0.35; s.y += s.vy; if (solid(Math.floor((s.x + 3) / TS), Math.floor((s.y + 6) / TS)) || tAt(Math.floor((s.x + 3) / TS), Math.floor((s.y + 6) / TS)) === '=') { s.y = Math.floor((s.y + 6) / TS) * TS - 6; s.vy = -3.4; } }
      for (const e of G.enemies) if (e.alive && e.k !== 'api' && !e.frozen && s.x < e.x + e.w && s.x + 6 > e.x && s.y < e.y + e.h && s.y + 6 > e.y) {
        if (s.k === 'ice') { e.frozen = 360; e.vx = 0; SND.pop(); } else { kill(e); addCoins(s.p, 1); } return false; }
      if (G.boss && !G.boss.gone && s.k === 'fire' && touch({ x: s.x, y: s.y, w: 6, h: 6 }, G.boss)) { puff(s.x, s.y, '#ffb02e', 5, 1); return false; }
      return s.life > 0 && s.y < VH * TS;
    });
  }
  function stepItems() {
    G.items = G.items.filter((it) => {
      if (it.rise > 0) { it.y -= 1; it.rise--; return true; }
      it.vy = Math.min(it.vy + (it.k === 'wau' ? 0.05 : 0.35), it.k === 'wau' ? 0.6 : 7); it.x += it.vx; it.y += it.vy;
      const cx = it.vx > 0 ? Math.floor((it.x + 12) / TS) : Math.floor(it.x / TS); if (it.vx && solid(cx, Math.floor((it.y + 6) / TS))) it.vx = -it.vx;
      const by = Math.floor((it.y + 12) / TS); if (it.vy > 0 && (solid(Math.floor((it.x + 6) / TS), by) || tAt(Math.floor((it.x + 6) / TS), by) === '=')) { it.y = by * TS - 12; it.vy = it.k === 'star' ? -5 : 0; }
      for (const p of G.players) if (!p.dead && !p.fin && touch(p, { x: it.x, y: it.y, w: 12, h: 12 })) { givePower(p, it.k); return false; }
      return it.y < VH * TS + 20;
    });
  }
  function stepBoss() {
    const b = G.boss; if (!b || b.gone) return;
    b.t++; if (b.hurt > 0) b.hurt--;
    const sp = (b.hp === 1 ? 1.9 : b.hp === 2 ? 1.4 : 1) * (0.9 + G.espd * 0.25);
    if (b.hurt < 40) b.x += b.vx * sp;
    if (b.x < 3 * TS) { b.x = 3 * TS; b.vx = Math.abs(b.vx); } if (b.x > 35 * TS - b.w) { b.x = 35 * TS - b.w; b.vx = -Math.abs(b.vx); }
    if (b.on && b.t % Math.round(160 / sp) === 0) b.vy = -7.5;
    b.vy = Math.min(b.vy + 0.35, 8); b.y += b.vy; const floor = b.g * TS - b.h;
    if (b.y >= floor) { if (b.vy > 4) { G.shake = 8; puff(b.x + 24, floor + b.h, '#e8dcc8', 10, 2); } b.y = floor; b.vy = 0; b.on = 1; } else b.on = 0;
    G.players.forEach((p) => {
      if (p.fin || p.dead || !touch(p, { x: b.x + 2, y: b.y, w: b.w - 4, h: b.h })) return;
      // Kinder stomp check: landing anywhere on the top half counts (also when the boss jumps up into you),
      // the boss's sides are a little smaller, and it can't hurt you for a moment after you hit it.
      const feetBefore = p.y + p.h - p.vy + Math.min(0, b.vy || 0), fromTop = p.vy > -1 && feetBefore <= b.y + b.h * 0.5;
      if (!fromTop && (b.hurt > 25 || !touch(p, { x: b.x + 8, y: b.y + 12, w: b.w - 16, h: b.h - 12 }))) return;
      if (fromTop && b.hurt <= 0) {
        b.hp--; b.hurt = 70; p.vy = -9; G.shake = 12; SND.boss(); addCoins(p, 5); say(b.hp ? `💥 ${L('Kena! Lagi', 'Hit! Just')} ${b.hp} ${L('kali!', 'more!')}` : '', 90);
        if (b.hp <= 0) { b.gone = 1; for (let k = 0; k < 40; k++) puff(b.x + 24, b.y + 20, [b.tint, '#ffd23f', '#ffffff'][k % 3], 1, 4); addCoins(p, 30); G.flagX = 33 * TS; for (let y = b.g - 8; y < b.g; y++) G.T[y][33] = 'F'; say('🏆 ' + L('Bos tewas! Lari ke bendera!', 'Boss beaten! Run to the flag!'), 220); SND.flag(); }
      } else if (fromTop) p.vy = -6; else { hurt(p); p.vx = p.x < b.x + b.w / 2 ? -4 : 4; }
    });
  }
  function step() {
    G.time++; if (G.msgT > 0) G.msgT--; if (G.shake > 0) G.shake--; if (G.bump && --G.bump.t <= 0) G.bump = null;
    const frozen = G.startAt && Date.now() < G.startAt;
    if (!frozen && !G.done && !G.online && --G.clock <= 0) { G.clock = 0; G.players.forEach((p) => { if (!p.fin) die(p); }); G.clock = 100 * 60; say('⏰ ' + L('Masa tamat!', "Time's up!"), 120); }
    G.plats.forEach((pl) => { const nx = pl.x0 + Math.sin(G.time * 0.02) * pl.range; pl.dx = nx - pl.x; pl.x = nx; });
    if (!frozen) G.players.forEach(stepPlayer);
    stepEnemies(); stepShots(); stepItems(); stepBoss();
    G.pops = G.pops.filter((q) => { q.y += q.vy; q.vy += 0.35; return --q.life > 0; });
    const live = G.players.filter((p) => !p.fin && !p.dead), lead = (live.length ? live : G.players).reduce((a, p) => (p.x > a.x ? p : a));
    const tx = clamp(lead.x - G.vw * 0.4, 0, Math.max(0, G.W * TS - G.vw)); G.cam += (tx - G.cam) * 0.12;
    G.parts = G.parts.filter((q) => { q.x += q.vx; q.y += q.vy; q.vy += q.g ? 0.25 : 0.05; return --q.life > 0; }); if (G.parts.length > 160) G.parts.splice(0, G.parts.length - 160);
    Object.values(G.ghosts).forEach((g) => { if (g.vx && G.time - (g.lt || 0) < 40) g.tx += g.vx; g.x += (g.tx - g.x) * 0.3; g.y += (g.ty - g.y) * 0.35; });
    if (G.online && G.time % 20 === 0) G.online.send(G.players[0]);
    if (!G.done) {
      const fins = G.players.filter((p) => p.fin), out = G.players.every((p) => p.fin || p.gone);
      if (G.players.every((p) => p.gone)) { G.done = G.time; G.over = 1; setTimeout(() => { if (G) results(); }, 1400); }
      else if (out || (fins.length && G.players.length > 1 && G.time - Math.min(...fins.map((p) => p.fin)) > 720)) { G.done = G.time; setTimeout(() => { if (G) results(); }, 1500); }
    }
  }

  // ---------------- render ----------------
  function render() {
    const c = G.ctx, VW = G.vw, H = VH * TS, T = G.tiles, w = G.w, t = G.time;
    const sx = G.shake ? (Math.random() - 0.5) * G.shake : 0, sy = G.shake ? (Math.random() - 0.5) * G.shake : 0;
    const cam = Math.round(G.cam);
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); c.save(); c.translate(0, XT); c.fillStyle = gr; c.fillRect(0, -XT, VW, H + XT + XB);
    const layer = (img, f, drift = 0) => { const off = -(((cam * f + drift) % 512) + 512) % 512; for (let x = off; x < VW; x += 512) { const rx = Math.round(x); if (XT) c.drawImage(img, 0, 0, 512, 1, rx, -XT, 512, XT); c.drawImage(img, rx, 0); if (XB) c.drawImage(img, 0, H - 1, 512, 1, rx, H, 512, XB); } };
    const look = G.bg.look;
    const c0 = Math.max(0, Math.floor(cam / TS) - 1), c1 = Math.min(G.W - 1, Math.ceil((cam + VW) / TS) + 1);
    skyFX(c, VW, H, t, w, look);
    layer(G.bg.mtn, 0.1); layer(G.bg.clouds, 0.06, t * 0.12); layer(G.bg.far, 0.28); bgLife(c, VW, t, w, cam);
    if (look.shafts) { c.save(); c.translate(0, -XT); shafts(c, VW, H + XT + XB, t); c.restore(); }
    layer(G.bg.near, 0.52);
    if (look.torches) { const off = -(((cam * 0.52) % 512) + 512) % 512; for (let k = -1; k < VW / 512 + 1; k++) for (let i = 0; i < 3; i++) { const tx = off + k * 512 + i * 170 + 71, ty = 126; if (tx < -40 || tx > VW + 40) continue; const fl = 1 + Math.sin(t * 0.3 + i) * 0.12 + Math.random() * 0.06; const gl = c.createRadialGradient(tx, ty, 1, tx, ty, 34 * fl); gl.addColorStop(0, 'rgba(255,190,90,.55)'); gl.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = gl; c.fillRect(tx - 40, ty - 40, 80, 80); c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(tx, ty - 2, 3 * fl, 6 * fl, 0, 0, 7); c.fill(); c.fillStyle = '#fff3b0'; c.beginPath(); c.ellipse(tx, ty, 1.5, 3, 0, 0, 7); c.fill(); } }
    c.save(); c.translate(Math.round(-cam + sx), Math.round(sy));
    // liquid in the pits (water / swamp / sea / lava)
    if (look.liquid) { let run = -1; for (let x = c0; x <= c1 + 1; x++) { const pit = x <= c1 && G.T[VH - 1][x] !== '#'; if (pit && run < 0) run = x; if (!pit && run >= 0) { liquid(c, look.liquid, run * TS, x * TS, t); run = -1; } } }
    for (let y = 0; y < VH; y++) for (let x = c0; x <= c1; x++) {
      const ch = G.T[y][x]; if (ch === '.') continue; const px = x * TS, py = y * TS;
      if (ch === '#') { const isTop = y > 0 && G.T[y - 1][x] !== '#'; c.drawImage(isTop ? T.top : T.fill, px, py);
        if (x > 0 && G.T[y][x - 1] !== '#') { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(px, py + (isTop ? 4 : 0), 2, isTop ? 12 : 16); }
        if (x < G.W - 1 && G.T[y][x + 1] !== '#') { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(px + 14, py + (isTop ? 4 : 0), 2, isTop ? 12 : 16); }
        if (isTop && G.T[y - 1][x] === '.') { const hsh = (x * 73856093 ^ y * 19349663) >>> 0, kd = hsh % 7;
          if (kd === 0) { c.fillStyle = shade(w.grass, -0.15); c.fillRect(px + 4, py - 3, 1, 3); c.fillRect(px + 6, py - 4, 1, 4); c.fillRect(px + 8, py - 3, 1, 3); }
          else if (kd === 1 && w.deco !== 'bandar') { c.fillStyle = '#3f9b3a'; c.fillRect(px + 9, py - 4, 1, 4); c.fillStyle = ['#ff5d6c', '#ffd23f', '#ffffff', '#ff9fd6', '#7fb8ff'][hsh % 5]; c.fillRect(px + 8, py - 6, 3, 3); c.fillStyle = '#fff6a8'; c.fillRect(px + 9, py - 5, 1, 1); }
          else if (kd === 2 && w.deco !== 'gua' && w.deco !== 'bandar') { c.fillStyle = shade(w.grass, -0.08); c.beginPath(); c.ellipse(px + 8, py, 7, 4, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(px + 4, py - 3, 3, 1); }
          else if (kd === 3 && w.deco === 'gua') { c.fillStyle = ['#7fe7ff', '#c08cff'][hsh % 2]; c.fillRect(px + 6, py - 5, 2, 5); c.fillRect(px + 8, py - 3, 2, 3); } } }
      else if (ch === 'B') { const bo = G.bump && G.bump.cx === x && G.bump.cy === y ? -Math.sin(G.bump.t / 8 * Math.PI) * 4 : 0; c.drawImage(T.brick, px, py + bo); }
      else if (ch === '?' || ch === 'M') { const bo = G.bump && G.bump.cx === x && G.bump.cy === y ? -Math.sin(G.bump.t / 8 * Math.PI) * 5 : 0; c.drawImage(T.q[(t >> 3) % 4], px, py + bo); if (ch === 'M') { c.fillStyle = `hsla(${(t * 4 + x * 40) % 360},100%,70%,.45)`; c.fillRect(px + 1, py + 1 + bo, 14, 14); c.fillStyle = '#ffffff'; const sp = (t >> 2) % 16; c.fillRect(px + sp, py + bo, 1, 1); c.fillRect(px + 15 - sp, py + 15 + bo, 1, 1); c.fillStyle = 'rgba(255,255,255,.9)'; c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.fillText('✦', px + 13, py + 5 + bo); } }
      else if (ch === 'U') { const bo = G.bump && G.bump.cx === x && G.bump.cy === y ? -Math.sin(G.bump.t / 8 * Math.PI) * 5 : 0; c.drawImage(T.used, px, py + bo); }
      else if (ch === '=') c.drawImage(T.semi, px, py);
      else if (ch === '^') c.drawImage(T.spike, px, py);
      else if (ch === 'P') c.drawImage(T.spring[G.springT[x] && t - G.springT[x] < 10 ? 1 : 0], px, py);
      else if (ch === 'G') c.drawImage(T.gate, px, py);
      else if (ch === '>') c.drawImage(T.boost, px, py);
      else if (ch === 'C') c.drawImage(T.coin[((t >> 3) + x) % 4], px, py);
      else if (ch === 'F') { c.drawImage(T.flag, px, py); if (y > 0 && G.T[y - 1][x] !== 'F') { c.fillStyle = '#ff5d6c'; c.beginPath(); c.moveTo(px + 9, py + 1); c.lineTo(px + 24 + Math.sin(t / 8) * 2, py + 5); c.lineTo(px + 9, py + 10); c.fill(); c.fillStyle = '#fff'; c.fillRect(px + 12, py + 4, 4, 2); } }
      else if (ch === 'K' || ch === 'k') c.drawImage(T.cp[ch === 'k' ? 1 : 0], px, py);
    }
    G.plats.forEach((pl) => { for (let i = 0; i < pl.w; i += TS) c.drawImage(T.semi, Math.round(pl.x + i), pl.y); });
    G.enemies.forEach((e) => {
      if (!e.alive && !e.dead) return;
      if (e.k === 'api') { if (e.y < VH * TS) { const gl = c.createRadialGradient(e.x + 6, e.y + 6, 1, e.x + 6, e.y + 6, 14); gl.addColorStop(0, 'rgba(255,200,80,.8)'); gl.addColorStop(1, 'rgba(255,90,0,0)'); c.fillStyle = gl; c.fillRect(e.x - 8, e.y - 8, 28, 28); c.fillStyle = '#ff6a00'; c.beginPath(); c.arc(e.x + 6, e.y + 6, 6, 0, 7); c.fill(); c.fillStyle = '#ffe066'; c.beginPath(); c.arc(e.x + 5, e.y + 5, 3, 0, 7); c.fill(); c.fillStyle = '#1d1726'; c.fillRect(e.x + 3, e.y + 4, 1, 2); c.fillRect(e.x + 8, e.y + 4, 1, 2); } return; }
      const img = enemySprite(e.shell ? (e.k === 'siput' ? 'sshell' : 'shell') : e.k, e.shell ? (Math.abs(e.vx) > 1 ? (t >> 2) % 2 : e.shellT > 280 && (t >> 3) % 2 ? 2 : 0) : (t >> 4) % 2, e.k === 'ketam' ? '#e5484d' : '');
      c.save(); c.translate(Math.round(e.x + 7), Math.round(e.y + e.h)); if (e.dir > 0) c.scale(-1, 1); if (!e.alive) { if (e.how === 'ice') c.globalAlpha = e.dead / 40; else { c.scale(1, 0.35); c.globalAlpha = e.dead / 40; } } c.drawImage(img, -8, -16);
      if (e.frozen) { c.fillStyle = 'rgba(160,235,255,.6)'; c.fillRect(-9, -15, 18, 16); c.strokeStyle = '#ffffff'; c.strokeRect(-9, -15, 18, 16); } c.restore();
    });
    if (G.boss && !G.boss.gone) { const b = G.boss, img = bossSprite((t >> 4) % 2, b.tint, b.hurt > 0 && (t >> 2) % 2); c.save(); c.translate(Math.round(b.x + b.w / 2), Math.round(b.y + b.h)); if (b.vx > 0) c.scale(-1, 1); c.drawImage(img, -28, -48, 56, 48); c.restore();
      for (let i = 0; i < 3; i++) { c.fillStyle = i < b.hp ? '#ff5d6c' : 'rgba(0,0,0,.25)'; c.fillRect(Math.round(b.x) + 8 + i * 12, Math.round(b.y) - 10, 10, 5); } if (b.t < 200) { c.fillStyle = '#fff'; c.font = 'bold 9px "Courier New", monospace'; c.textAlign = 'center'; c.fillText(L('PIJAK KEPALA!', 'STOMP ITS HEAD!'), b.x + 24, b.y - 16); } }
    // items, shots, coin pops
    G.items.forEach((it) => { const im = itemSprite(it.k); c.drawImage(im, Math.round(it.x), Math.round(it.y + Math.sin(t / 6) * (it.rise ? 0 : 1))); });
    G.shots.forEach((s) => { if (s.k === 'ice') { c.fillStyle = '#bdf4ff'; c.fillRect(Math.round(s.x), Math.round(s.y), 6, 4); c.fillStyle = '#ffffff'; c.fillRect(Math.round(s.x) + 1, Math.round(s.y) + 1, 2, 1); } else { c.fillStyle = '#ff6a00'; c.beginPath(); c.arc(s.x + 3, s.y + 3, 3.5, 0, 7); c.fill(); c.fillStyle = '#ffe066'; c.fillRect(Math.round(s.x) + 2, Math.round(s.y) + 2, 2, 2); } });
    G.pops.forEach((q) => c.drawImage(T.coin[(t >> 2) % 4], Math.round(q.x), Math.round(q.y)));
    // online ghosts
    Object.values(G.ghosts).forEach((g) => { if (g.fin && g.done) return; const mv = Math.abs(g.vx || 0) > 0.2 || Math.abs(g.tx - g.x) > 0.6, fr = g.f === 3 ? 3 : mv ? 5 + ((t >> 2) % 6) : idleFrame(t + (g.seat || 0) * 41); const img = animalSprite(g.a, g.k, fr), big = g.b ? 2 : 1, gw = g.b ? 12 : 10, gh = g.b ? 26 : 14; c.save(); c.translate(Math.round(g.x + gw / 2), Math.round(g.y + gh)); c.scale((g.d < 0 ? -1 : 1) * big, big); c.drawImage(img, -9, -17); c.restore(); tag(c, g.name, g.x + gw / 2, g.y - (g.b ? 20 : 8), PCOL[(g.seat || 1) % 4]); });
    // players
    G.players.forEach((p) => {
      if (p.gone) return;
      if (p.inv > 0 && (t >> 2) % 2 && !p.fin && !p.dead) return;
      const fr = p.dead ? 3 : p.pound || p.glide || p.flying ? 4 : !p.on ? 3 : Math.abs(p.vx) > 0.3 ? 5 + ((t >> (Math.abs(p.vx) > 2.4 ? 1 : 2)) % 6) : idleFrame(t + p.i * 37);
      const img = powSprite(p, fr === 4 ? 3 : fr, t), sc = p.big ? 2 : 1;
      if (p.star > 0) { c.fillStyle = `hsla(${(t * 12) % 360},100%,65%,.5)`; c.beginPath(); c.arc(p.x + p.w / 2, p.y + p.h / 2, 10 * sc + 4, 0, 7); c.fill(); }
      c.save(); c.translate(Math.round(p.x + p.w / 2), Math.round(p.y + p.h));
      if (p.dead) c.rotate(Math.PI);
      const sq = p.land > 0 ? 1 - p.land * 0.03 : 1; c.scale((p.face < 0 ? -1 : 1) * sc / sq, sc * sq);
      if (p.pow === 'wau') { c.fillStyle = '#ff5dd8'; c.beginPath(); c.moveTo(-8, -22); c.lineTo(-3, -16); c.lineTo(-8, -10); c.lineTo(-13, -16); c.fill(); c.fillStyle = '#ffd23f'; c.fillRect(-9, -17, 2, 2); }
      auraFx(c, p.a, p.k, 0, -8, 18, t); c.drawImage(img, -9, -17);
      if (p.pow === 'magnet') { c.fillStyle = '#e5484d'; c.fillRect(-3, -24 + Math.sin(t / 6), 6, 3); c.fillRect(-3, -24 + Math.sin(t / 6), 2, 5); c.fillRect(1, -24 + Math.sin(t / 6), 2, 5); }
      c.restore();
      if (G.players.length > 1) tag(c, 'P' + (p.i + 1), p.x + p.w / 2, p.y - 9, PCOL[p.i]); else if (G.online) tag(c, String(CFG.name || L('Kamu', 'You')).slice(0, 10), p.x + p.w / 2, p.y - 9 - (p.big ? 12 : 0), PCOL[0]);
    });
    G.parts.forEach((q) => { c.fillStyle = q.col; c.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); });
    if (XB) for (let x = c0; x <= c1; x++) { if (G.T[VH - 1][x] === '#') for (let y = 0; y < XB; y += TS) c.drawImage(T.fill, x * TS, H + y); else if (look.liquid) { c.fillStyle = { sky: '#ffffff', lava: '#c01d00', swamp: '#2e6b4a', sea: '#1565c0' }[look.liquid] || '#1e6fd0'; c.fillRect(x * TS, H, TS, XB + 4); } }
    c.restore();
    c.save(); c.translate(0, -XT); ambient(c, VW, H + XT + XB, t, look.amb, cam); c.restore();
    if (G.startAt && Date.now() < G.startAt + 800) { const n = Math.ceil((G.startAt - Date.now()) / 1000); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, -XT, VW, H + XT + XB); c.fillStyle = '#fff'; c.font = 'bold 48px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n > 0 ? String(n) : L('MULA!', 'GO!'), VW / 2, H / 2); }
    c.restore();
  }

  // ---------------- living background: animated things behind the action, different in every theme ----------------
  function bgLife(c, VW, t, w, cam) {
    const span = VW + 200, X = (base, sp, par) => ((((base + t * sp - cam * par) % span) + span) % span) - 100;
    const bird = (x, y, s, col, ph) => { const f = Math.sin(t * 0.25 + ph) * 3 * s; c.strokeStyle = col; c.lineWidth = Math.max(1, s); c.beginPath(); c.moveTo(x - 5 * s, y - f); c.lineTo(x, y); c.lineTo(x + 5 * s, y - f); c.stroke(); };
    const fly = (n, y0, col, sp) => { for (let i = 0; i < n; i++) bird(X(i * 37 + 40, sp, 0.15), y0 + (i % 3) * 7 + Math.sin(t * 0.02 + i) * 4, 1 + (i % 2) * 0.4, col, i); };
    const butterfly = (i) => { const x = X(i * 133, 0.3, 0.45) + Math.sin(t * 0.04 + i) * 18, y = 170 + Math.sin(t * 0.06 + i * 2) * 14, f = Math.abs(Math.sin(t * 0.4 + i)); c.fillStyle = ['#ff7ad9', '#ffd23f', '#7fe7ff'][i % 3]; c.fillRect(x - 3 * f - 1, y - 2, 3 * f + 1, 3); c.fillRect(x + 1, y - 2, 3 * f + 1, 3); c.fillStyle = '#2a1f2e'; c.fillRect(x, y - 2, 1, 4); };
    const d = w.deco;
    if (d === 'kampung') {
      [[0, 60, '#ff5d6c'], [260, 40, '#4c8dff']].forEach(([b, y, col], i) => { // wau kites with swaying tails
        const x = X(b + 120, 0.05, 0.12), yy = y + Math.sin(t * 0.03 + i) * 8, sw = Math.sin(t * 0.05 + i) * 0.2; c.save(); c.translate(x, yy); c.rotate(sw);
        c.fillStyle = col; c.beginPath(); c.moveTo(0, -12); c.lineTo(14, 0); c.lineTo(0, 6); c.lineTo(-14, 0); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, 6); c.lineTo(8, 14); c.lineTo(-8, 14); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1, -10, 2, 22);
        c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 14); for (let k = 1; k < 6; k++) c.lineTo(Math.sin(t * 0.15 + k + i) * 4, 14 + k * 6); c.stroke(); c.restore();
        c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, yy + 6); c.lineTo(x - 60, 240); c.stroke(); });
      fly(5, 50, '#3b3b4a', 0.35); for (let i = 0; i < 3; i++) butterfly(i);
    } else if (d === 'sungai') {
      c.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 18; k++) { const x = X(k * 47, 0.5, 0.28); c.fillRect(x, 178 + (k % 5) * 10, 8 + (k % 3) * 4, 1); } // flowing water
      { const x = X(60, 0.18, 0.28), y = 182 + Math.sin(t * 0.05) * 1.5; c.fillStyle = '#7a4d27'; c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x + 22, y); c.lineTo(x + 16, y + 6); c.lineTo(x - 14, y + 6); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(x - 6, y - 2); c.lineTo(x + 2, y - 10); c.lineTo(x + 10, y - 2); c.fill(); c.fillStyle = '#2a1f2e'; c.fillRect(x - 2, y - 8, 3, 6); c.strokeStyle = '#a87a4f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 8, y - 6); c.lineTo(x + 18 + Math.sin(t * 0.1) * 3, y + 8); c.stroke(); } // sampan
      for (let i = 0; i < 2; i++) { const ph = (t + i * 97) % 140; if (ph < 40) { const x = X(i * 230 + 100, 0, 0.28), a = ph / 40; c.fillStyle = '#c8d6e5'; c.save(); c.translate(x + a * 30, 196 - Math.sin(a * Math.PI) * 26); c.rotate(-0.8 + a * 1.6); c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, 7); c.fill(); c.fillRect(-9, -2, 4, 4); c.restore(); if (ph < 4 || ph > 36) { c.fillStyle = '#fff'; c.fillRect(x + (ph < 4 ? 0 : 30) - 3, 194, 6, 2); } } } // jumping fish
      for (let i = 0; i < 3; i++) { const x = X(i * 160 + 40, 0.6, 0.4) + Math.sin(t * 0.1 + i) * 10, y = 150 + Math.sin(t * 0.07 + i) * 10; c.fillStyle = '#2fb5c9'; c.fillRect(x - 4, y, 8, 1); c.fillStyle = 'rgba(255,255,255,.7)'; const f = (t >> 1) % 2; c.fillRect(x - 2, y - 2 + f, 2, 1); c.fillRect(x + 1, y - 2 + f, 2, 1); } // dragonflies
      fly(3, 60, '#3b3b4a', 0.3);
    } else if (d === 'hutan') {
      { const x = X(0, 0.45, 0.2), y = 70 + Math.sin(t * 0.03) * 10, f = Math.sin(t * 0.2) * 6; c.fillStyle = '#26232b'; c.beginPath(); c.ellipse(x, y, 9, 4, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 12, y - 6 - f); c.lineTo(x + 2, y - 1); c.fill(); c.fillStyle = '#f5c518'; c.fillRect(x + 8, y - 2, 6, 3); c.fillStyle = '#ff8a1e'; c.fillRect(x + 8, y - 4, 4, 2); c.fillStyle = '#ffffff'; c.fillRect(x - 12, y - 1, 4, 3); } // hornbill
      for (let i = 0; i < 4; i++) butterfly(i);
      for (let i = 0; i < 2; i++) { const x = X(i * 250 + 90, 0, 0.28), sw = Math.sin(t * 0.04 + i) * 0.5; c.save(); c.translate(x, 60); c.rotate(sw); c.strokeStyle = '#3f9b3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 70); c.stroke(); c.fillStyle = '#6b4a2b'; c.beginPath(); c.arc(0, 76, 6, 0, 7); c.fill(); c.fillRect(-7, 72, 3, 8); c.fillStyle = '#f3dcc6'; c.fillRect(-2, 75, 4, 3); c.restore(); } // swinging monkeys
    } else if (d === 'gua') {
      for (let i = 0; i < 5; i++) { const x = X(i * 90, 1.1 + (i % 2) * 0.4, 0.2), y = 60 + Math.sin(t * 0.09 + i * 2) * 24 + i * 12, f = (t >> 2) % 2; c.fillStyle = '#1d1726'; c.fillRect(x - 2, y - 1, 4, 3); if (f) { c.fillRect(x - 7, y - 3, 5, 2); c.fillRect(x + 2, y - 3, 5, 2); } else { c.fillRect(x - 7, y + 1, 5, 2); c.fillRect(x + 2, y + 1, 5, 2); } c.fillStyle = '#ff5d6c'; c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); } // bats
      for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i * 53) % 200, x = X(i * 81 + 30, 0, 0.28); c.fillStyle = 'rgba(160,230,255,.85)'; c.fillRect(x, 40 + ph, 2, 4); } // water drips
    } else if (d === 'pantai') {
      for (let i = 0; i < 2; i++) { const x = X(i * 260 + 50, 0.12, 0.2), y = 150 + Math.sin(t * 0.04 + i) * 1.5; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y - 2); c.lineTo(x + 14, y - 2); c.fill(); c.fillStyle = i ? '#e5484d' : '#ffd23f'; c.beginPath(); c.moveTo(x - 1, y - 16); c.lineTo(x - 1, y - 2); c.lineTo(x - 10, y - 2); c.fill(); c.fillStyle = '#7a4d27'; c.fillRect(x - 12, y - 1, 28, 4); } // sailboats
      c.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 14; k++) { const x = X(k * 61, 0.25, 0.28), on = (t + k * 17) % 60 < 30; if (on) c.fillRect(x, 160 + (k % 4) * 12, 10, 1); }
      fly(4, 70, '#ffffff', 0.4);
    } else if (d === 'gunung') {
      { const a = t * 0.012, x = VW * 0.6 + Math.cos(a) * VW * 0.3, y = 60 + Math.sin(a * 2) * 18; bird(x, y, 2.2, '#3b2a1e', 0); } // soaring eagle
      for (let k = 0; k < 3; k++) { const x = X(k * 260, 0.15 + k * 0.05, 0.1), y = 120 + k * 28, g = c.createLinearGradient(x - 120, 0, x + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 120, y, 240, 14); } // drifting fog
      { const x = X(180, 0, 0.12); for (let k = 0; k < 10; k++) { c.fillStyle = (k + (t >> 2)) % 3 ? 'rgba(200,235,255,.8)' : '#ffffff'; c.fillRect(x, 110 + k * 7, 4, 7); } c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x + 2, 182, 10 + (t % 8) / 2, 4, 0, 0, 7); c.fill(); } // waterfall
    } else if (d === 'bandar') {
      { const x = X(0, 0.9, 0.05), y = 40 + Math.sin(t * 0.01) * 4; c.fillStyle = '#e9edf3'; c.fillRect(x - 14, y, 28, 4); c.fillRect(x - 4, y - 6, 8, 16); c.fillRect(x - 14, y - 4, 4, 4); c.fillStyle = (t >> 4) % 2 ? '#ff5d6c' : '#7fe7ff'; c.fillRect(x + 14, y + 1, 2, 2); } // plane
      const off = -(((cam * 0.28) % 512) + 512) % 512; for (let k = -1; k < VW / 512 + 1; k++) [309, 341, 443].forEach((tx, i) => { if ((t >> 4) % 2 === i % 2) { const x = off + k * 512 + tx; c.fillStyle = '#ff3b5c'; c.fillRect(x - 1, i === 2 ? 25 : 1, 3, 3); c.fillStyle = 'rgba(255,60,90,.3)'; c.fillRect(x - 4, (i === 2 ? 25 : 1) - 3, 9, 9); } }); // tower lights
      for (let k = 0; k < 8; k++) { const dir = k % 2 ? 1 : -1, x = X(k * 70, 2.2 * dir, 0.4); c.fillStyle = dir > 0 ? 'rgba(255,240,170,.9)' : 'rgba(255,90,90,.9)'; c.fillRect(x, 200 + (k % 2) * 4, 8, 2); } // traffic light trails
    } else if (d === 'awan') {
      for (let i = 0; i < 3; i++) { const x = X(i * 190 + 60, 0.08, 0.15), y = 90 + Math.sin(t * 0.02 + i * 2) * 14; c.fillStyle = ['#ff5d6c', '#ffd23f', '#7c5cff'][i]; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 6, y - 8, 3, 10); c.strokeStyle = '#7a4d27'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y + 8); c.lineTo(x - 3, y + 16); c.moveTo(x + 6, y + 8); c.lineTo(x + 3, y + 16); c.stroke(); c.fillStyle = '#a87a4f'; c.fillRect(x - 4, y + 16, 8, 5); } // hot-air balloons
      for (let k = 0; k < 10; k++) { const x = X(k * 53, 0.2, 0.2), on = (t + k * 13) % 50 < 20; if (on) { c.fillStyle = '#ffffff'; c.fillRect(x, 40 + (k % 5) * 25, 1, 5); c.fillRect(x - 2, 42 + (k % 5) * 25, 5, 1); } }
      fly(4, 55, '#ffffff', 0.5);
    }
  }
  function ambient(c, VW, H, t, kind, cam) {
    if (!kind) return;
    for (let i = 0; i < 22; i++) {
      const sp = 0.3 + (i % 5) * 0.12, ph = i * 97.3;
      let x = ((i * 53.7 - cam * (0.6 + (i % 3) * 0.15) + t * (kind === 'leaf' ? 0.25 : 0.12)) % (VW + 40) + VW + 40) % (VW + 40) - 20;
      let y = kind === 'leaf' ? ((t * sp + ph) % (H + 20)) - 10 : (ph % (H - 40)) + 10 + Math.sin(t * 0.02 + i) * 10;
      if (kind === 'leaf') { x += Math.sin(t * 0.03 + i) * 8; c.fillStyle = i % 2 ? '#5cc04e' : '#a8d65a'; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.05 + i)); c.fillRect(-2, -1, 4, 2); c.restore(); }
      else if (kind === 'firefly') { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.05 + i)); c.fillStyle = `rgba(${i % 2 ? '160,240,255' : '255,240,150'},${a})`; c.fillRect(x, y, 2, 2); c.fillStyle = `rgba(255,255,200,${a * 0.18})`; c.fillRect(x - 2, y - 2, 6, 6); }
      else if (kind === 'spark') { if ((t + i * 11) % 80 < 40) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x, y, 1, 3); c.fillRect(x - 1, y + 1, 3, 1); } }
      else { c.fillStyle = 'rgba(255,255,230,.6)'; c.fillRect(x, y, 1, 1); }
    }
  }
  function tag(c, txt, x, y, col) { c.font = 'bold 8px "Courier New", monospace'; const wd = c.measureText(txt).width + 6; c.fillStyle = col; c.fillRect(Math.round(x - wd / 2), Math.round(y - 5), Math.round(wd), 9); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, Math.round(x), Math.round(y)); }



  // ---------------- 1000-level map page + the maths question that unlocks each new level (shared) ----------------
  function worldPage(wn, levels, rec, top, pre) {
    const maxW = levels.length / 10, first = (wn - 1) * 10, w = WORLDS[(wn - 1) % WORLDS.length], curW = Math.floor((top - 1) / 10) + 1;
    const btn = (to, label, dis) => `<button class="pk-ib wp" data-${pre}="wpage:${to}" ${dis ? 'disabled' : ''}>${label}</button>`;
    const nodes = levels.slice(first, first + 10).map((l) => {
      const r = rec[l.key], ok = l.n <= top, can = l.n === top + 1 && rec[String(top)] && rec[String(top)].done;
      const cls = ok ? (r && r.done ? 'done' : 'cur') : can ? 'ask' : 'lock';
      const act = ok ? `play:${l.key}` : can ? `unlock:${l.key}` : '';
      return `<button class="pk-node wp-n ${cls} k-${l.kind}" ${act ? `data-${pre}="${act}"` : 'disabled'}><b>${ok ? (l.kind === 'boss' ? '👑' : l.n) : can ? '❓' : '🔒'}</b><small>${ok ? (r ? '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0)) : L('Main', 'Play')) : can ? L('Buka', 'Unlock') : l.n}</small></button>`;
    }).join('');
    return `<div class="pk-world wp-world" style="--s1:${w.sky[0]};--s2:${w.sky[1]};--gr:${w.grass}">
      <div class="wp-head">${btn(Math.max(1, wn - 10), '«', wn <= 1)}${btn(wn - 1, '◀', wn <= 1)}<div class="wp-t"><b>${L('Dunia', 'World')} ${wn} <small>/ ${maxW}</small></b><span>${esc(L(w.ms, w.en))}</span></div>${btn(wn + 1, '▶', wn >= maxW)}${btn(Math.min(maxW, wn + 10), '»', wn >= maxW)}</div>
      <div class="wp-path">${nodes}</div>
      <div class="wp-foot"><span>🏆 ${L('Peringkat dibuka', 'Levels unlocked')}: <b>${top}</b> / ${levels.length}</span>${wn !== curW ? btn(curW, '📍 ' + L('Peringkat semasa', 'Current level')) : ''}</div></div>
      <p class="pk-help">❓ ${L('Habiskan peringkat, kemudian jawab satu soalan matematik untuk membuka peringkat seterusnya. Salah? Kamu dapat soalan lain — tiada had!', 'Finish a level, then answer one maths question to unlock the next. Wrong? You get another question — no limit!')}</p>`;
  }
  // a full-screen card: one question. Right = unlock (and play). Wrong = show the working, then a fresh question.
  function unlockQuiz(root, n, onUnlock, onClose) {
    if (!root) return; const box = document.createElement('div'); box.className = 'pk-unlock'; root.appendChild(box);
    let q = null, tries = 0;
    const close = (play) => { box.remove(); onClose && onClose(play); };
    const draw = (state, pick) => {
      const steps = q.steps && q.steps.length ? `<ol class="pk-steps">${q.steps.map((st) => `<li>${fmt(st)}</li>`).join('')}</ol>` : '';
      box.innerHTML = `<div class="pk-unlock-c ${state || ''}"><button class="pk-unlock-x" data-u="x">✕</button>
        <div class="pk-unlock-lock">${state === 'ok' ? '🔓' : '🔒'}</div><h3>${state === 'ok' ? L('Peringkat', 'Level') + ' ' + n + ' ' + L('dibuka!', 'unlocked!') : L('Buka Peringkat', 'Unlock Level') + ' ' + n}</h3>
        ${state === 'ok' ? `<p>🎉 ${L('Betul! Hebat!', 'Correct! Brilliant!')}</p><button class="pk-btn big gold" data-u="play">▶ ${L('Main sekarang', 'Play now')}</button><button class="pk-btn" data-u="x">🗺️ ${L('Peta', 'Map')}</button>`
        : `<div class="pk-qq">${fmt(q.q)}</div><div class="pk-qb">${q.choices.map((c, i) => `<button data-u="a:${i}" class="${state === 'no' ? (i === q.ans ? 'ok' : i === pick ? 'no' : 'dim') : ''}" style="--c:${['#e5484d', '#2f80ed', '#22a35a', '#f0a020', '#7c5cff'][i % 5]}" ${state === 'no' ? 'disabled' : ''}><b>${i + 1}</b>${fmt(c)}</button>`).join('')}</div>
          ${state === 'no' ? `<div class="pk-explain">🙂 ${L('Belum tepat. Jawapan betul:', 'Not quite. The right answer:')} <b>${fmt(q.choices[q.ans])}</b>${steps}</div><button class="pk-btn big gold" data-u="next">🔁 ${L('Soalan lain', 'Another question')}</button>` : `<small>${tries ? L('Cubaan ke-', 'Try #') + (tries + 1) + ' · ' : ''}${L('Jawab betul untuk buka', 'Answer right to unlock')}</small>`}`}</div>`;
    };
    const ask = () => { q = newQuestion(); draw(''); SND.notify(); };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-u]'); if (!b) return; e.stopPropagation(); const [k, v] = b.dataset.u.split(':');
      if (k === 'x') close(false); else if (k === 'play') close(true); else if (k === 'next') { tries++; ask(); }
      else if (k === 'a') { const i = +v; if (i === q.ans) { onUnlock && onUnlock(); SND.unlock(); draw('ok'); } else { SND.wrong(); draw('no', i); } }
    });
    ask();
  }
  // idle: breathe slowly, blink now and then, twitch the tail/ears
  const idleFrame = (t) => { const k = t % 220; return k < 7 ? 11 : k > 130 && k < 150 ? 12 : (t >> 5) % 2 ? 13 : 0; };
  // ---------------- "Cara Main" coach: step-by-step hints in the first level (shared with Kancil Kilat) ----------------
  // steps: [{ icon, ms, en, kb: [keys], touch: [labels], t: [touch button ids], done: (t) => bool, min }]
  function makeCoach(root, steps, onEnd) {
    const stage = root && root.querySelector('.pk-stage'); if (!stage) return null;
    const el = document.createElement('div'); el.className = 'pk-coach'; stage.appendChild(el);
    const coarse = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
    let i = 0, t = 0, shown = -1, over = false, wait = 0;
    const hint = (ids) => root.querySelectorAll('.pk-touch [data-t], .pk-joy').forEach((b) => b.classList.toggle('hint', (ids || []).includes(b.dataset.t || 'r')));
    const end = (msg) => { over = true; hint([]); el.className = 'pk-coach yay'; el.innerHTML = `<span class="pk-coach-i">🎉</span><div class="pk-coach-b"><b>${msg}</b></div>`; setTimeout(() => el.remove(), 2600); onEnd && onEnd(); };
    function draw() {
      const s = steps[i], keys = coarse ? s.touch : s.kb;
      el.className = 'pk-coach'; void el.offsetWidth; el.classList.add('in');
      el.innerHTML = `<span class="pk-coach-i">${s.icon}</span><div class="pk-coach-b"><small>${L('Cara main', 'How to play')} ${i + 1}/${steps.length}</small><b>${L(s.ms, s.en)}</b>${keys && keys.length ? `<div class="pk-keys">${keys.map((k) => `<kbd>${k}</kbd>`).join('')}</div>` : ''}</div><button class="pk-coach-x" type="button">${L('Langkau', 'Skip')} ✕</button>`;
      el.querySelector('.pk-coach-x').addEventListener('click', (e) => { e.stopPropagation(); end(L('Selamat bermain!', 'Have fun!')); });
      hint(coarse ? s.t : []);
    }
    return {
      tick() {
        if (over) return; if (shown !== i) { draw(); shown = i; t = 0; }
        t++; steps.forEach((s, k) => { if (k >= i && !s.hit) { try { s.hit = !!s.done(k === i ? t : 0); } catch (e) { /* */ } } });
        const s = steps[i];
        if (s.hit && t > (s.min || 45)) { if (!wait) { wait = 1; el.classList.add('ok'); SND.cp(); } else if (++wait > 40) { wait = 0; i++; if (i >= steps.length) end(L('Hebat! Kamu sudah tahu cara bermain!', "Great! Now you know how to play!")); } }
      },
      skip() { if (!over) end(L('Selamat bermain!', 'Have fun!')); },
    };
  }
  // ---------------- screens ----------------
  let SHOPONLY = false;
  let ROOT = null, SCREEN = 'menu', RAF = 0, LAST = 0, ACC = 0, SHOP = { a: 'kucing' }, LOCAL = { n: 2, lv: '1' }, RES = null, MAPF = '';
  const URLS = new Map();
  const spr = (a, k, fr = 0) => { const key = a + k + fr; if (!URLS.has(key)) URLS.set(key, animalSprite(a, k, fr).toDataURL()); return URLS.get(key); };
  const img = (a, k, fr, cls = '') => `<img class="pk-spr ${cls}" src="${spr(a, k, fr)}" alt="">`;
  const coinsChip = () => `<span class="pk-coins">🪙 <b>${SAVE.coins}</b></span>`;
  const owns = (a, k) => !!(SAVE.own[a] && (!k || SAVE.own[a].includes(k)));
  const combos = () => ANIMALS.flatMap((an) => an.skins.filter((sk) => canUse(an.id, sk[0])).map((sk) => ({ a: an.id, k: sk[0] })));
  const toast = (m) => { const t = ROOT && ROOT.querySelector('.pk-toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); };
  const top = (back) => `<div class="pk-top">${back ? `<button class="pk-ib" data-pk="${back}">◀</button>` : `<button class="pk-ib" data-pk="exit" title="${L('Keluar', 'Exit')}">✕</button>`}${coinsChip()}<button class="pk-ib" data-pk="music">${SAVE.music ? '🎵' : '🔇'}</button></div>`;

  function show(s) {
    SCREEN = s; if (!ROOT) return;
    document.documentElement.classList.toggle('pk-free', s === 'shop'); // the shop follows the phone (portrait or landscape); games stay landscape
    if (s !== 'game') { music(false); }
    const H = { menu: vMenu, map: vMap, shop: vShop, local: vLocal, online: vOnline, game: vGame, result: vResult }[s] || vMenu;
    ROOT.innerHTML = H() + '<div class="pk-toast"></div>';
    if (s === 'game') setupGame();
    if (s === 'result') { const gb = ROOT.querySelector('.pk-gain b'); if (gb && RES && RES.reward) countUp(gb, RES.reward); }
  }
  function vMenu() {
    const sel = SAVE.sel, parade = combos().slice(0, 6);
    return `<div class="pk-scr pk-menu">${top()}
      <h1 class="pk-title"><span>GENG HAIWAN</span><b>PIKSEL</b></h1>
      <div class="pk-parade">${parade.map((c, i) => `<span style="--d:${i * 0.12}s">${img(c.a, c.k, 1 + (i % 2))}</span>`).join('')}</div>
      <div class="pk-hero">${img(sel.a, sel.k, 0, 'big')}<div><b>${esc(L(skinOf(sel.a, sel.k)[1], skinOf(sel.a, sel.k)[2]))}</b><small>✨ ${esc(L(AN[sel.a].pms, AN[sel.a].pen))}</small></div></div>
      <div class="pk-menubtns">
        <button class="pk-big c1" data-pk="map">▶ ${L('Pengembaraan', 'Adventure')}<small>${L('1000 peringkat · 8 tema Malaysia · bos setiap 10', '1000 levels · 8 Malaysian themes · a boss every 10')} · 🏆 ${topLv()}</small></button>
        <button class="pk-big c4" data-pk="online">👥 ${L('Main Bersama Dalam Talian', 'Play Together Online')}<small>${L('2–4 pemain, setiap orang di telefon sendiri — jemput dengan pautan', '2–4 players, each on their own phone — invite with a link')}</small></button>
        <button class="pk-big c6" data-pk="play:1">❓ ${L('Cara Main', 'How to Play')}<small>${L('Belajar langkah demi langkah di Peringkat 1', 'Learn step by step in Level 1')}</small></button>
      </div>
      <p class="pk-help">⌨️ ${L('← →: gerak · ↑ / Space: lompat · X / Shift: lari & tembak · ↓: hentak (beruang)', '← →: move · ↑ / Space: jump · X / Shift: run & shoot · ↓: pound (bear)')} · 🎮 ${L('Gamepad disokong', 'Gamepads supported')}</p>
      <p class="pk-help">✨ ${L('Hantuk Kotak Kuasa untuk kuasa (🥭 besar, 🌶️ bola api, ⭐ kebal, 🪁 terbang, ❄️ ais, 🧲 magnet). Pijak musuh, elak lubang, kalahkan bos dengan pijak kepalanya 3 kali. 🔓 Habis peringkat? Jawab soalan matematik untuk buka peringkat seterusnya.', 'Bump Power Blocks for power-ups (🥭 big, 🌶️ fireballs, ⭐ star, 🪁 fly, ❄️ ice, 🧲 magnet). Stomp enemies, avoid pits, stomp the boss 3 times. 🔓 Finished a level? Answer a maths question to unlock the next one.')}</p></div>`;
  }
  function vMap() {
    if (!MAPF) MAPF = Math.floor((topLv() - 1) / 10) + 1;
    return `<div class="pk-scr pk-map">${top('menu')}<h2>🗺️ ${L('Peta', 'Map')}</h2>${worldPage(MAPF, LEVELS, SAVE.lv, topLv(), 'pk')}</div>`;
  }
  // ---- who can wear what: bought, on a 24-hour free trial, or this week's free featured skin ----
  const WEEK = () => Math.floor((Date.now() / DAY + 3) / 7); // weeks start on Monday
  const allSkins = () => ANIMALS.flatMap((an) => an.skins.map((s) => ({ a: an.id, s })));
  const featured = () => { const pool = allSkins().filter((x) => x.s[8] === 'epik' || x.s[8] === 'lagenda'); const f = pool[hash('feat' + WEEK()) % pool.length]; return f ? { a: f.a, k: f.s[0] } : null; };
  const deal = () => { const pool = allSkins().filter((x) => (x.s[8] === 'jarang' || x.s[8] === 'epik') && !owns(x.a, x.s[0])); const f = pool[hash('deal' + WEEK()) % Math.max(1, pool.length)]; return f ? { a: f.a, k: f.s[0] } : null; };
  const isFeat = (a, k) => { const f = featured(); return !!f && f.a === a && f.k === k; };
  const isDeal = (a, k) => { const f = deal(); return !!f && f.a === a && f.k === k; };
  const priceOf = (a, k) => { const s = skinOf(a, k); return isDeal(a, k) ? Math.round(s[3] / 2) : s[3]; };
  const trialLeft = (a, k) => Math.max(0, ((SAVE.trial || {})[a + '|' + k] || 0) - Date.now());
  const canUse = (a, k) => owns(a, k) || trialLeft(a, k) > 0 || isFeat(a, k);
  const weekLeft = () => (WEEK() + 1) * 7 * DAY - 3 * DAY - Date.now();
  const fmtLeft = (ms) => (ms > 2 * DAY ? Math.ceil(ms / DAY) + ' ' + L('hari', 'days') : Math.max(1, Math.ceil(ms / 36e5)) + ' ' + L('jam', 'h'));
  const MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  function fixSel() { if (!canUse(SAVE.sel.a, SAVE.sel.k)) { const own = Object.keys(SAVE.own)[0] || 'kucing'; SAVE.sel = { a: own, k: (SAVE.own[own] || ['oren'])[0] }; } }
  function vShop() {
    fixSel(); const an = AN[SHOP.a] || ANIMALS[0], have = owns(an.id), sel = SAVE.sel, F = SHOP.f || 'all';
    const shelf = (items) => `<div class="pk-shelfrow"><div class="pk-items">${items.join('')}</div><div class="pk-shelf"></div></div>`;
    const rows = []; for (let i = 0; i < ANIMALS.length; i += 3) rows.push(ANIMALS.slice(i, i + 3));
    const fe = featured(), de = deal(), live = SEASONS.filter((S) => seasonState(S.id).on);
    const card = (a, s) => {
      const k = s[0], o = owns(a, k), tl = trialLeft(a, k), ft = isFeat(a, k), dl = isDeal(a, k), on = sel.a === a && sel.k === k, rr = RAR[s[8]] || RAR.biasa;
      const ss = s[9] ? seasonState(s[9]) : null, closed = ss && !ss.on && !o, tried = (SAVE.tried || {})[a + '|' + k];
      let act = '';
      if (on) act = `<span class="pk-own">⭐ ${L('Dipakai', 'Using')}</span>`;
      else if (o || tl || ft) act = `<button class="pk-btn sm" data-pk="useK:${a}:${k}">${L('Pakai', 'Use')}</button>`;
      if (!o && !closed) act += `<button class="pk-btn sm gold" data-pk="buyK:${a}:${k}">${dl ? `<s>${s[3]}</s> ` : ''}🪙 ${priceOf(a, k)}</button>${!tl && !ft && !tried ? `<button class="pk-btn sm" data-pk="tryK:${a}:${k}">🧪 ${L('Cuba 24 jam', 'Try 24h')}</button>` : ''}`;
      const tags = [o ? `<em class="t-own">✅ ${L('Milik kamu', 'Yours')}</em>` : '', tl && !o ? `<em class="t-try">🧪 ${fmtLeft(tl)}</em>` : '', ft ? `<em class="t-feat">🎁 ${L('Percuma minggu ini', 'Free this week')}</em>` : '', dl && !o ? `<em class="t-deal">⏳ -50% ${fmtLeft(weekLeft())}</em>` : '', ss && ss.on && !o ? `<em class="t-sea">⏳ ${L('Tinggal', 'Ends in')} ${fmtLeft(ss.left)}</em>` : '', closed ? `<em class="t-off">🔒 ${L('Kembali', 'Back in')} ${MONTHS[new Date(ss.next).getMonth()]} ${new Date(ss.next).getFullYear()}</em>` : ''].join('');
      return `<div class="pk-sk r-${s[8]} ${on ? 'on' : ''} ${closed ? 'closed' : ''}"><span class="pk-rar" style="--rc:${rr.c}">${s[9] ? SEA[s[9]].i + ' ' : ''}${L(rr.ms, rr.en)}</span>${img(a, k, s[8] === 'lagenda' || s[8] === 'epik' ? 1 : 0, o || tl || ft ? '' : 'dim2')}<b>${esc(L(s[1], s[2]))}</b><div class="pk-tags">${tags}</div><div class="pk-acts">${act}</div></div>`;
    };
    const list = an.skins.filter((s) => (F === 'all' ? true : F === 'musim' ? s[8] === 'musim' : F === 'epik' ? s[8] === 'epik' || s[8] === 'lagenda' : canUse(an.id, s[0])));
    const order = { musim: 0, lagenda: 1, epik: 2, jarang: 3, biasa: 4 }; list.sort((x, y) => (canUse(an.id, y[0]) - canUse(an.id, x[0])) || ((x[9] && seasonState(x[9]).on ? -1 : 0) - (y[9] && seasonState(y[9]).on ? -1 : 0)) || (order[x[8]] - order[y[8]]));
    return `<div class="pk-scr pk-shop">${top('menu')}<div class="pk-sign">🐾 ${L('Kedai Haiwan', 'Animal Shop')} 🐾</div>
      <div class="pk-promo">${live.length ? `<div class="pk-pr sea">${live.map((S) => S.i).join(' ')} <b>${L('Musim sekarang', 'In season now')}: ${live.map((S) => esc(L(S.ms, S.en))).join(' · ')}</b><small>${L('Skin musim hanya dijual sekarang — beli, ia kekal milik kamu!', 'Season skins are only sold now — buy one and it is yours forever!')}</small></div>` : ''}
        ${fe ? `<button class="pk-pr feat" data-pk="shopA:${fe.a}">${img(fe.a, fe.k, 1)}<span><b>🎁 ${L('Percuma minggu ini', 'Free this week')}</b>${esc(L(skinOf(fe.a, fe.k)[1], skinOf(fe.a, fe.k)[2]))} · ${esc(L(AN[fe.a].ms, AN[fe.a].en))}<small>${L('Sesiapa boleh pakai sehingga', 'Anyone can wear it for')} ${fmtLeft(weekLeft())}</small></span></button>` : ''}
        ${de ? `<button class="pk-pr deal" data-pk="shopA:${de.a}">${img(de.a, de.k, 0)}<span><b>⏳ ${L('Tawaran terhad -50%', 'Limited deal -50%')}</b>${esc(L(skinOf(de.a, de.k)[1], skinOf(de.a, de.k)[2]))} · ${esc(L(AN[de.a].ms, AN[de.a].en))}<small>🪙 <s>${skinOf(de.a, de.k)[3]}</s> ${priceOf(de.a, de.k)} · ${fmtLeft(weekLeft())}</small></span></button>` : ''}</div>
      ${rows.map((r) => shelf(r.map((a) => `<button class="pk-item ${SHOP.a === a.id ? 'on' : ''}" data-pk="shopA:${a.id}">${img(a.id, (SAVE.own[a.id] || [a.skins[0][0]])[0], 0, owns(a.id) ? '' : 'dim')}<b>${esc(L(a.ms, a.en))}</b>${owns(a.id) ? `<span class="pk-own">✅ ${(SAVE.own[a.id] || []).length}/${a.skins.length}</span>` : `<span class="pk-price">🪙 ${a.cost}</span>`}</button>`))).join('')}
      <div class="pk-detail"><div class="pk-dh">${img(an.id, sel.a === an.id ? sel.k : have ? SAVE.own[an.id][0] : an.skins[0][0], 1, 'big')}<div><h3>${esc(L(an.ms, an.en))}</h3><p>✨ ${esc(L(an.pms, an.pen))}</p>${have ? `<small>🎨 ${(SAVE.own[an.id] || []).length} / ${an.skins.length} ${L('skin', 'skins')}</small>` : `<button class="pk-btn gold" data-pk="buyA:${an.id}">🔓 ${L('Buka', 'Unlock')} · 🪙 ${an.cost}</button><small>${L('Belum ada haiwan ini? Kamu masih boleh cuba skinnya 24 jam!', "Don't have this animal yet? You can still try its skins for 24 hours!")}</small>`}</div></div>
      <div class="pk-tabs">${[['all', '🎨 ' + L('Semua', 'All')], ['musim', '🎉 ' + L('Musim', 'Season')], ['epik', '💎 ' + L('Epik & Lagenda', 'Epic & Legend')], ['mine', '✅ ' + L('Boleh dipakai', 'Wearable')]].map(([f, t]) => `<button class="pk-btn sm ${F === f ? 'on' : ''}" data-pk="shopF:${f}">${t}</button>`).join('')}</div>
      <div class="pk-skgrid">${list.map((s) => card(an.id, s)).join('') || `<p class="pk-help">${L('Tiada skin di sini lagi.', 'No skins here yet.')}</p>`}</div></div>
      <p class="pk-help">🧪 ${L('Setiap skin boleh dicuba percuma sekali selama 24 jam.', 'Every skin can be tried free once for 24 hours.')} 🪙 ${L('Dapatkan syiling dengan menamatkan peringkat — peringkat lebih tinggi beri lebih banyak.', 'Earn coins by finishing levels — higher levels give more.')}</p></div>`;
  }
  function vLocal() {
    const cs = combos(); while (SAVE.party.length < 4) { const c = cs[SAVE.party.length % cs.length]; SAVE.party.push({ a: c.a, k: c.k }); }
    const lvls = LEVELS.slice(0, topLv()).reverse(); if (!lvls.find((l) => l.key === LOCAL.lv)) LOCAL.lv = lvls[0].key;
    return `<div class="pk-scr pk-local">${top('menu')}<h2>👥 ${L('Main Bersama', 'Play Together')}</h2>
      <div class="pk-np">${[2, 3, 4].map((n) => `<button class="pk-btn ${LOCAL.n === n ? 'on' : ''}" data-pk="np:${n}">${n} ${L('pemain', 'players')}</button>`).join('')}</div>
      <div class="pk-pcards">${SAVE.party.slice(0, LOCAL.n).map((c, i) => `<div class="pk-pcard" style="--c:${PCOL[i]}"><b>P${i + 1}</b>${img(c.a, c.k, 0, 'big')}<div class="pk-cyc"><button data-pk="pc:${i}:-1">◀</button><span>${esc(L(skinOf(c.a, c.k)[1], skinOf(c.a, c.k)[2]))}</span><button data-pk="pc:${i}:1">▶</button></div><small>⌨️ ${KLABEL[i]}<br>🎮 Gamepad ${i + 1}</small></div>`).join('')}</div>
      <label class="pk-lsel">${L('Peringkat', 'Level')}: <select data-pk-change="lsel">${lvls.map((l) => `<option value="${l.key}" ${l.key === LOCAL.lv ? 'selected' : ''}>${esc(levelName(l))}</option>`).join('')}</select></label>
      <button class="pk-btn big gold" data-pk="lstart">▶ ${L('Mula!', 'Start!')}</button>
      <p class="pk-help">🤝 ${L('Yang ketinggalan akan dibawa ke hadapan. Siapa sampai bendera dahulu menang!', 'Players left behind are carried forward. First to the flag wins!')}</p></div>`;
  }
  // ---- online race (rooms: races/{code}, players: races/{code}/p/{uid}) ----
  const ON = { code: '', room: null, ps: {}, offs: [], err: '', busy: false, sent: '', pending: '' };
  const roomLink = (code) => location.origin + location.pathname + '#/piksel?room=' + code;
  // racers with an account use it; anyone else can race as a guest (anonymous login on a separate app, never touches a real account)
  const GUEST = { on: false, db: null, uid: null };
  const sy = () => window.Sync, myId = () => (GUEST.on ? GUEST.uid : sy() && sy().user && sy().user.uid);
  const rref = (c) => (GUEST.on ? GUEST.db : sy().db).collection('races').doc(c);
  const canGuest = () => !!(sy() && sy().liveApp);
  async function asGuest() { const g = await sy().liveApp(); Object.assign(GUEST, { on: true, db: g.db, uid: g.uid }); }
  const FV = () => window.firebase.firestore.FieldValue;
  function onOff() { ON.offs.forEach((f) => { try { f(); } catch (e) { /* */ } }); ON.offs = []; }
  function pset(extra) { return rref(ON.code).collection('p').doc(myId()).set(Object.assign({ name: CFG.name, a: SAVE.sel.a, k: SAVE.sel.k, at: Date.now() }, extra || {}), { merge: true }); }
  function listen(code) {
    onOff(); ON.code = code;
    ON.offs.push(rref(code).onSnapshot((s) => {
      if (!s.exists) { ON.err = L('Bilik telah ditutup.', 'The room was closed.'); ON.room = null; ON.code = ''; onOff(); if (SCREEN !== 'menu') show('online'); return; }
      const d = window.Sync.tidy(s.data()), prev = ON.room; ON.room = d;
      if (!(d.seats || []).includes(myId())) { ON.err = L('Kamu telah dikeluarkan dari bilik.', 'You were removed from the room.'); ON.room = null; ON.code = ''; onOff(); show('online'); return; }
      if (d.state === 'play' && (!prev || prev.state !== 'play' || prev.round !== d.round)) { startRace(d); return; }
      if (d.state === 'lobby' && prev && prev.state !== 'lobby') { pset({ ready: false, fin: 0 }); show('online'); return; }
      if (SCREEN === 'online') show('online');
    }, (e) => { ON.err = e.message; if (SCREEN === 'online') show('online'); }));
    ON.offs.push(rref(code).collection('p').onSnapshot((q) => {
      ON.ps = {}; q.forEach((d) => { ON.ps[d.id] = window.Sync.clean(d.data()); });
      if (G && G.online) Object.entries(ON.ps).forEach(([id, v]) => { if (id === myId()) return; const g = G.ghosts[id] || (G.ghosts[id] = { x: v.x || 0, y: v.y || 0 }); if (v.x != null && v.at !== g.at) { if (g.at && g.lt != null && G.time > g.lt) { const n = G.time - g.lt; g.vx = clamp((v.x - g.sx) / n, -4, 4); } else g.vx = 0; g.sx = v.x; g.lt = G.time; g.at = v.at; g.tx = v.x; g.ty = v.y; } Object.assign(g, { seat: ((ON.room && ON.room.seats) || []).indexOf(id), name: v.name, a: v.a, k: v.k, f: v.f, d: v.d, b: v.b, fin: v.fin }); if (g.tx == null) { g.tx = g.x; g.ty = g.y; } });
      if (SCREEN === 'online' || SCREEN === 'result') show(SCREEN);
    }));
  }
  async function onCreate() {
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; for (let i = 0; i < 6; i++) code += CH[(Math.random() * CH.length) | 0];
      const lv = LEVELS[topLv() - 1] || LEVELS[0];
      await rref(code).set({ host: myId(), seats: [myId()], state: 'lobby', level: lv.key, startAt: 0, round: 0, created: Date.now(), game: 'piksel' });
      ON.code = code; await pset({ ready: false, fin: 0 }); listen(code);
    } catch (e) { ON.err = /permission/i.test(e.message) ? L('Belum boleh — admin perlu Publish peraturan Firestore terkini.', 'Not yet — the admin must Publish the latest Firestore rules.') : e.message; }
    ON.busy = false; show('online');
  }
  async function onJoin(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { ON.err = L('Kod bilik ada 6 huruf/nombor.', 'Room codes have 6 letters/numbers.'); show('online'); return; }
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const s = await rref(code).get(); if (!s.exists) throw new Error(L('Bilik tidak dijumpai.', 'Room not found.')); const d = s.data();
      if (d.game && d.game !== 'piksel') { ON.busy = false; destroy(); location.hash = '#/' + d.game + '?room=' + code; return; } // a Kancil Kilat room: open that game
      if (d.state !== 'lobby') throw new Error(L('Perlumbaan sudah bermula. Tunggu pusingan seterusnya.', 'The race has started. Wait for the next round.'));
      if (!(d.seats || []).includes(myId())) { if ((d.seats || []).length >= 4) throw new Error(L('Bilik penuh (4 pemain).', 'Room is full (4 players).')); await rref(code).update({ seats: FV().arrayUnion(myId()) }); }
      ON.code = code; await pset({ ready: false, fin: 0 }); listen(code);
    } catch (e) { ON.err = /permission/i.test(e.message) ? L('Belum boleh — admin perlu Publish peraturan Firestore terkini.', 'Not yet — the admin must Publish the latest Firestore rules.') : e.message; }
    ON.busy = false; show('online');
  }
  async function onLeave() {
    const r = ON.room, code = ON.code; onOff(); ON.room = null; ON.code = ''; ON.ps = {};
    try { if (r && r.host === myId()) { await Promise.all((r.seats || []).map((id) => rref(code).collection('p').doc(id).delete().catch(() => {}))); await rref(code).delete(); }
      else if (code) { await rref(code).update({ seats: FV().arrayRemove(myId()) }).catch(() => {}); await rref(code).collection('p').doc(myId()).delete().catch(() => {}); } } catch (e) { /* */ }
  }
  function startRace(d) {
    const lv = LEVELS.find((l) => l.key === d.level) || LEVELS[0];
    newGame(lv, [{ a: SAVE.sel.a, k: SAVE.sel.k, name: CFG.name, ctrl: 'solo' }], { startAt: d.startAt, online: {
      send: (p) => { const fr = !p.on ? 3 : Math.abs(p.vx) > 0.3 ? 1 + ((G.time >> 3) % 2) : 0, s = [Math.round(p.x), Math.round(p.y), fr, p.face, p.big ? 1 : 0].join(); if (s === ON.sent) return; if (ON.wip && Date.now() - ON.wip < 3000) return; ON.sent = s; ON.wip = Date.now(); rref(ON.code).collection('p').doc(myId()).set({ x: Math.round(p.x), y: Math.round(p.y), f: fr, d: p.face, b: p.big ? 1 : 0, at: Date.now() }, { merge: true }).catch(() => {}).then(() => { ON.wip = 0; }); }, // one write at a time — a queue of writes made friends lag far behind
      finish: () => { rref(ON.code).collection('p').doc(myId()).set({ fin: Math.max(1, Date.now() - G.startAt), coins: G.stats.coins }, { merge: true }).catch(() => {}); },
    } });
    show('game');
  }
  function vOnline() {
    const S = sy();
    if (!myId()) return `<div class="pk-scr pk-online">${top('menu')}<h2>👥 ${L('Main Bersama Dalam Talian', 'Play Together Online')}</h2>
      ${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
      <div class="pk-card center">${ON.pending ? `<p>🔗 ${L('Kamu dijemput ke bilik', 'You are invited to room')} <span class="pk-codebig">${esc(ON.pending)}</span></p>` : ''}
        ${canGuest() ? `<button class="pk-btn big gold" data-pk="oguest" ${ON.busy ? 'disabled' : ''}>🎮 ${L('Main sebagai tetamu', 'Play as a guest')}</button><p class="pk-help">${L('Tidak perlu akaun — nama dari profil peranti ini digunakan.', 'No account needed — the name from this device\'s profile is used.')}</p>` : ''}
        <p>🔑 ${L('Atau log masuk (akaun murid / ibu bapa) untuk guna akaun sendiri.', 'Or log in (student / parent account) to use your own account.')}</p></div></div>`;
    const r = ON.room;
    if (!r) return `<div class="pk-scr pk-online">${top('menu')}<h2>👥 ${L('Main Bersama Dalam Talian', 'Play Together Online')}</h2>
      ${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
      <div class="pk-card"><h3>➕ ${L('Cipta bilik', 'Create a room')}</h3><p>${L('Dapatkan kod 6 huruf dan kongsi dengan 1–3 kawan.', 'Get a 6-letter code and share it with 1–3 friends.')}</p><button class="pk-btn gold" data-pk="oc" ${ON.busy ? 'disabled' : ''}>${L('Cipta bilik', 'Create room')}</button></div>
      <div class="pk-card"><h3>🔑 ${L('Sertai bilik', 'Join a room')}</h3><input class="pk-code" id="pkCode" maxlength="6" placeholder="ABC123" autocomplete="off" value="${esc(ON.pending)}"><button class="pk-btn" data-pk="oj" ${ON.busy ? 'disabled' : ''}>${L('Sertai', 'Join')}</button></div>
      <p class="pk-help">👻 ${L('Semasa berlumba, kawan kamu kelihatan sebagai bayang dengan nama. Kawan juga boleh sertai terus dengan pautan bilik!', 'While racing, your friends appear as ghosts with their names. Friends can also join straight from a room link!')}</p></div>`;
    const host = r.host === myId(), ids = r.seats || [], allReady = ids.length >= 2 && ids.every((id) => (ON.ps[id] || {}).ready || id === r.host), meReady = (ON.ps[myId()] || {}).ready;
    const lvls = LEVELS.slice(0, topLv()).reverse(); if (!lvls.find((l) => l.key === r.level) && LEVELS[+r.level - 1]) lvls.unshift(LEVELS[+r.level - 1]);
    const link = roomLink(ON.code), msg = L('Jom lumba Geng Haiwan Piksel dengan saya! Kod bilik: ', 'Race me in Pixel Animal Crew! Room code: ') + ON.code + ' — ' + link;
    return `<div class="pk-scr pk-online">${top()}<h2>🌐 ${L('Bilik', 'Room')} <span class="pk-codebig">${esc(ON.code)}</span></h2>
      ${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
      ${r.state === 'lobby' && (r.seats || []).length < 4 ? `<div class="pk-card pk-share"><b>🔗 ${L('Jemput kawan dengan pautan', 'Invite friends with a link')}</b><input class="pk-link" readonly value="${esc(link)}" onclick="this.select()">
        <div class="pk-row"><button class="pk-btn gold" data-pk="ocopy">📋 ${L('Salin pautan', 'Copy link')}</button><a class="pk-btn wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">💬 WhatsApp</a>${navigator.share ? `<button class="pk-btn" data-pk="oshare">📤 ${L('Kongsi', 'Share')}</button>` : ''}</div>
        <small>${L('Kawan buka pautan dan terus masuk bilik ini — akaun tidak diperlukan (masuk sebagai tetamu).', 'Friends open the link and land straight in this room — no account needed (they join as a guest).')}</small></div>` : ''}
      <div class="pk-card"><p>${L('Kongsi kod ini. Maksimum 4 pemain.', 'Share this code. Up to 4 players.')}</p>
      <div class="pk-plist">${ids.map((id, i) => { const v = ON.ps[id] || {}; return `<div class="pk-pl" style="--c:${PCOL[i % 4]}">${v.a ? img(v.a, v.k, 0) : '⏳'}<b>${esc(v.name || '…')}${id === r.host ? ' 👑' : ''}${id === myId() ? ' (' + L('kamu', 'you') + ')' : ''}</b><span>${id === r.host ? L('Hos', 'Host') : v.ready ? '✅ ' + L('Sedia', 'Ready') : '⏳ ' + L('Belum sedia', 'Not ready')}</span>${host && id !== myId() ? `<button class="pk-x" data-pk="ok:${id}" title="${L('Keluarkan', 'Remove')}">✕</button>` : ''}</div>`; }).join('')}</div>
      ${host ? `<label class="pk-lsel">${L('Peringkat', 'Level')}: <select data-pk-change="olv">${lvls.map((l) => `<option value="${l.key}" ${l.key === r.level ? 'selected' : ''}>${esc(levelName(l))}</option>`).join('')}</select></label>
        <button class="pk-btn big gold" data-pk="ostart" ${allReady ? '' : 'disabled'}>🏁 ${L('Mula perlumbaan', 'Start the race')}</button>${allReady ? '' : `<small class="pk-help">${L('Perlu sekurang-kurangnya 2 pemain dan semua tekan Sedia.', 'Needs at least 2 players and everyone pressing Ready.')}</small>`}`
        : `<p>🗺️ ${esc(levelName(LEVELS.find((l) => l.key === r.level) || LEVELS[0]))}</p><button class="pk-btn big ${meReady ? '' : 'gold'}" data-pk="oready">${meReady ? '✅ ' + L('Sedia! (tekan untuk batal)', 'Ready! (tap to cancel)') : '🙋 ' + L('Saya sedia', "I'm ready")}</button>`}
      <button class="pk-btn" data-pk="oleave">🚪 ${L('Keluar bilik', 'Leave room')}</button></div>
      <p class="pk-help">🐾 ${L('Haiwan kamu', 'Your animal')}: ${img(SAVE.sel.a, SAVE.sel.k, 0)} ${L('(tukar di Kedai Haiwan)', '(change it in the Animal Shop)')}</p></div>`;
  }
  function vGame() {
    const coarse = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
    return `<div class="pk-scr pk-game"><div class="pk-hud"><div class="pk-ps"></div><div class="pk-lv">${esc(levelName(G.lv))}</div><div class="pk-hb"><button class="pk-ib" data-pk="pause">⏸</button><button class="pk-ib" data-pk="music">${SAVE.music ? '🎵' : '🔇'}</button></div></div>
      <div class="pk-stage"><canvas id="pkCv"></canvas><div class="pk-q" hidden></div><div class="pk-msg"></div>
      <div class="pk-pause" hidden><h3>⏸ ${L('Rehat', 'Paused')}</h3><button class="pk-btn gold" data-pk="resume">▶ ${L('Sambung', 'Resume')}</button>${G.online ? '' : `<button class="pk-btn" data-pk="restart">🔁 ${L('Mula semula', 'Restart')}</button>`}<button class="pk-btn" data-pk="quit">🏠 ${L('Menu', 'Menu')}</button>${coarse ? bsizeRow() : ''}</div></div>
      ${coarse && G.players.length === 1 ? `<div class="pk-touch"><div><div class="pk-joy"><b></b><i></i></div></div><div><button data-t="d">⬇</button><button data-t="a" class="a">✦</button><button data-t="j" class="j">⬆</button></div></div>` : ''}</div>`;
  }
  function setupGame() {
    const cv = ROOT.querySelector('#pkCv'); G.cv = cv; G.ctx = cv.getContext('2d'); fit(); modalHud(); hud();
    bindTouch(ROOT, TOUCH); if (G.players[0]) touchFx(ROOT, G.players[0].a, G.players[0].k);
    music(true, G.lv.world, null, G.lv.kind === 'boss' ? 'pikselBoss' : 'piksel'); LAST = 0; ACC = 0;
    G.coach = null;
    if (G.lv.n === 1 && G.players.length === 1 && !G.online) {
      const p = G.players[0], x0 = p.x; let runT = 0;
      G.coach = makeCoach(ROOT, [
        { icon: '🏃', ms: 'Bergerak ke kanan', en: 'Move right', kb: ['→'], touch: ['🕹️ ▶'], t: ['r'], done: () => p.x > x0 + 40 },
        { icon: '⤴️', ms: 'Lompat! Tahan lebih lama = lompat lebih tinggi', en: 'Jump! Hold longer = jump higher', kb: ['↑', 'Space'], touch: ['⬆'], t: ['j'], done: () => !p.on && p.vy < -1 },
        { icon: '💨', ms: 'Tahan butang ini sambil bergerak untuk lari laju', en: 'Hold this while moving to run fast', kb: ['X', 'Shift'], touch: ['✦'], t: ['a', 'r'], done: () => (runT = p.pa && Math.abs(p.vx) > 0.5 ? runT + 1 : 0) > 25 },
        { icon: '🐌', ms: 'Lompat dan pijak musuh dari atas untuk kalahkannya', en: 'Jump and stomp enemies from above to beat them', kb: ['↑'], touch: ['⬆'], t: ['j'], done: () => G.enemies.some((e) => !e.alive && e.k !== 'api') },
        { icon: '✨', ms: 'Kotak Kuasa bercahaya: lompat & hantuk dari bawah untuk dapat kuasa!', en: 'Glowing Power Block: jump & hit it from below to get a power-up!', kb: ['↑'], touch: ['⬆'], t: ['j'], done: () => G.stats.qAll > 0 },
        { icon: '🏁', ms: 'Kutip 🪙 syiling (100 = 1 nyawa) dan sampai ke bendera! Kemudian jawab soalan untuk buka peringkat 2', en: 'Grab 🪙 coins (100 = 1 life) and reach the flag! Then answer a question to unlock level 2', kb: [], touch: [], t: [], done: () => true, min: 220 },
      ]);
    }
  }
  function fit() {
    if (!G || !G.cv) return; const st = ROOT.querySelector('.pk-stage'); if (!st) return;
    const r = { width: st.clientWidth, height: st.clientHeight }, H = VH * TS, asp = Math.max(1, r.width / Math.max(1, r.height)); // layout size (also right when the game is turned sideways)
    G.vw = clamp(Math.round(H * asp), 256, document.documentElement.classList.contains('mm-land') ? 600 : 420); if (G.cv.width !== G.vw) G.cv.width = G.vw; [XT, XB] = tegak(r, G.vw, H, 32); const HX = H + XT + XB; if (G.cv.height !== HX) G.cv.height = HX; // phone in landscape: fill the whole width
    const sc = Math.min(r.width / G.vw, r.height / HX); G.cv.style.width = Math.floor(G.vw * sc) + 'px'; G.cv.style.height = Math.floor(HX * sc) + 'px';
    G.ctx.imageSmoothingEnabled = false;
  }
  // upright tablets (html.mm-tegak, see landscape.js): extra game pixels above (sky, XT) and below (ground, XB); the ground is at least as tall as the touch buttons
  function tegak(r, w, h, tanah) { if (!document.documentElement.classList.contains('mm-tegak')) return [0, 0]; const ex = Math.max(0, Math.floor(w * r.height / Math.max(1, r.width)) - h), t = document.querySelector('.pk-root .pk-touch'), b = t ? Math.ceil(t.offsetHeight * w / Math.max(1, r.width)) - tanah : 0, xb = Math.min(ex, Math.max(b, Math.round(ex * 0.4))); return [ex - xb, xb]; }
  function hud() {
    if (!ROOT || !G) return; const ps = ROOT.querySelector('.pk-ps'); if (!ps) return;
    const hh = `<span class="pk-chip life">🐾×${G.online ? '∞' : Math.max(0, RUN.lives)}</span><span class="pk-chip life">⏱ ${G.online ? '' : Math.ceil(G.clock / 60)}</span>` + G.players.map((p) => `<span class="pk-chip" style="--c:${PCOL[p.i]}">${img(p.a, p.k, 0, 'tiny')}${G.players.length > 1 ? `<b>P${p.i + 1}</b>` : ''}<em>🪙${p.coins}</em>${p.big ? '<i>⬆</i>' : ''}${p.pow ? POW[p.pow].i.repeat(p.pow === 'cili' || p.pow === 'ais' ? p.lvl || 1 : 1) : ''}${p.star > 0 ? '⭐' : ''}${p.fin ? ` 🏁${p.rank}` : ''}${p.dead ? ' 💫' : ''}</span>`).join('');
    if (ps._h !== hh) { ps._h = hh; ps.innerHTML = hh; }
    const m = ROOT.querySelector('.pk-msg'); if (m) { m.textContent = G.msgT > 0 ? G.msg : ''; m.classList.toggle('on', G.msgT > 0); }
  }
  function modalHud() {
    const box = ROOT && ROOT.querySelector('.pk-q'); if (!box) return; const M = G && G.modal;
    if (!M) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false; box.className = 'pk-q modal';
    box.innerHTML = `<div class="pk-qt">✨ ${L('Kotak Kuasa! Jawab betul untuk dapat kuasa', 'Power Block! Answer right to get a power-up')}</div><div class="pk-qq">${fmt(M.q.q)}</div>
      <div class="pk-qb">${M.q.choices.map((c, i) => `<button data-pk="ans:${i}" class="${M.ans >= 0 ? (i === M.q.ans ? 'ok' : i === M.ans ? 'no' : 'dim') : ''}" style="--c:${BCOL[i]}"><b>${i + 1}</b>${fmt(c)}</button>`).join('')}</div>
      <small>${M.ans >= 0 ? (M.ans === M.q.ans ? '✨ ' + L('Betul!', 'Correct!') : '🙂 ' + L('Salah — kekal sama, dapat 1 syiling.', 'Wrong — you stay the same and get 1 coin.')) : L('Tekan butang, atau kekunci 1 / 2 / 3', 'Tap a button, or press 1 / 2 / 3')}</small>`;
  }
  function results() {
    music(false); const st = G.stats, multi = G.players.length > 1;
    if (G.over) { RES = { over: 1, lv: G.lv, multi }; RUN.lives = 3; show('result'); return; }
    const stars = 1 + (G.coinsTotal ? (st.coins >= G.coinsTotal * 0.5 ? 1 : 0) : 1) + (st.deaths === 0 ? 1 : 0);
    const reward = st.coins + 20 + Math.floor(G.clock / 600) + Math.floor(G.lv.n / 10) * 2;
    SAVE.coins += reward; const rec = SAVE.lv[G.lv.key] || {}; SAVE.lv[G.lv.key] = { done: true, stars: Math.max(rec.stars || 0, stars) }; save();
    RES = { stars, reward, st, lv: G.lv, multi, order: [...G.players].sort((a, b) => (a.fin || 1e9) - (b.fin || 1e9)), online: !!G.online };
    try { CFG.onWin && CFG.onWin({ key: G.lv.key, stars, kind: G.lv.kind }); } catch (e) { /* */ }
    show('result');
  }
  function vResult() {
    const R = RES; if (!R) return vMenu(); const next = LEVELS[R.lv.n];
    if (R.over) return `<div class="pk-scr pk-result"><div class="pk-card center"><h2>💫 ${L('Tamat Permainan', 'Game Over')}</h2><p>${esc(levelName(R.lv))}</p><p>${L('Jangan putus asa! Cuba lagi — kamu semakin hebat.', "Don't give up! Try again — you're getting better.")}</p><div class="pk-row"><button class="pk-btn gold" data-pk="${R.multi ? 'lstart' : 'play:' + R.lv.key}">🔁 ${L('Cuba lagi', 'Try again')}</button><button class="pk-btn" data-pk="${R.multi ? 'local' : 'map'}">🗺️ ${L('Peta', 'Map')}</button></div></div></div>`;
    const ranking = R.online ? Object.entries(ON.ps).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.fin || 1e12) - (b.fin || 1e12)) : null;
    return `<div class="pk-scr pk-result"><div class="pk-card center"><h2>🏁 ${esc(levelName(R.lv))}</h2>
      <div class="pk-stars">${[0, 1, 2].map((k) => `<span class="${k < R.stars ? 'on' : ''}" style="--d:${k * 0.25}s">★</span>`).join('')}</div>
      ${ranking ? `<div class="pk-rank">${ranking.map((v, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k] || ''} ${v.a ? img(v.a, v.k, 0) : ''} <b>${esc(v.name || '')}</b> <span>${v.fin ? (v.fin / 1000).toFixed(1) + ' s' : '🏃 ' + L('masih berlari…', 'still running…')}</span></div>`).join('')}</div>` : ''}
      ${R.multi ? `<div class="pk-rank">${R.order.map((p, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k]} ${img(p.a, p.k, 0)} <b>P${p.i + 1}</b> <span>🪙 ${p.coins}</span></div>`).join('')}</div>` : ''}
      <div class="pk-stats"><span>🪙 ${R.st.coins}</span><span>✨ ${R.st.qAll} ${L('kuasa', 'powers')}</span><span>💫 ${R.st.deaths} ${L('jatuh', 'falls')}</span></div>
      <p class="pk-gain">+🪙 <b>${R.reward}</b> ${L('syiling ke kedai', 'coins for the shop')}</p>
      <div class="pk-row">${R.online ? (ON.room && ON.room.host === myId() ? `<button class="pk-btn gold" data-pk="olobby">↩ ${L('Kembali ke bilik', 'Back to the room')}</button>` : `<small>${L('Menunggu hos…', 'Waiting for the host…')}</small>`) : `${next && unlocked(next.key) && !R.multi ? `<button class="pk-btn gold" data-pk="play:${next.key}:keep">▶ ${L('Seterusnya', 'Next')}</button>` : next && next.n === topLv() + 1 && !R.multi ? `<button class="pk-btn gold" data-pk="unlock:${next.key}">🔓 ${L('Buka Peringkat', 'Unlock Level')} ${next.n}</button>` : ''}<button class="pk-btn" data-pk="${R.multi ? 'lstart' : 'play:' + R.lv.key}">🔁 ${L('Main lagi', 'Play again')}</button><button class="pk-btn" data-pk="${R.multi ? 'local' : 'map'}">🗺️ ${L('Peta', 'Map')}</button><button class="pk-btn" data-pk="exit">🎮 ${L('Sudut Permainan', 'Games Corner')}</button>`}</div></div></div>`;
  }

  // ---------------- actions ----------------
  function startSolo(key, keep) { const lv = LEVELS.find((l) => l.key === key); if (!lv || !unlocked(key)) return; newGame(lv, [{ a: SAVE.sel.a, k: SAVE.sel.k, name: CFG.name, ctrl: 'solo' }], { fresh: !keep }); show('game'); }
  function startLocal() { const lv = LEVELS.find((l) => l.key === LOCAL.lv) || LEVELS[0]; newGame(lv, SAVE.party.slice(0, LOCAL.n).map((c, i) => ({ a: c.a, k: c.k, name: 'P' + (i + 1), ctrl: i })), { fresh: true }); show('game'); }
  function onClick(e) {
    const b = e.target.closest('[data-pk]'); if (!b || !ROOT.contains(b)) return; ac();
    const [a, x, y] = b.dataset.pk.split(':');
    if (a === 'exit') { destroy(); location.hash = CFG.back || '#/'; return; }
    if (a === 'music') { SAVE.music = !SAVE.music; save(); music(SCREEN === 'game' && SAVE.music, G && G.lv.world, null, G && G.lv.kind === 'boss' ? 'pikselBoss' : 'piksel'); b.textContent = SAVE.music ? '🎵' : '🔇'; return; }
    if (a === 'menu') { if (SHOPONLY) { destroy(); location.hash = CFG.back || '#/'; return; } show('menu'); return; }
    if (a === 'map') { MAPF = 0; show('map'); return; }
    if (a === 'wpage') { MAPF = clamp(+x, 1, NLV / 10); show('map'); return; }
    if (a === 'unlock') { const n = +x; unlockQuiz(ROOT, n, () => { SAVE.top = Math.max(topLv(), n); save(); }, (play) => { if (play) startSolo(String(n), false); else show(SCREEN); }); return; }
    if (a === 'shop' || a === 'local' || a === 'online') { show(a); return; }
    if (a === 'play') { startSolo(x, y === 'keep'); return; }
    if (a === 'shopA') { SHOP.a = x; show('shop'); return; }
    if (a === 'buyA') { const an = AN[x]; if (SAVE.coins < an.cost) { toast(`🪙 ${L('Perlu', 'Need')} ${an.cost - SAVE.coins} ${L('syiling lagi', 'more coins')}`); return; } SAVE.coins -= an.cost; SAVE.own[x] = [an.skins[0][0]]; SAVE.sel = { a: x, k: an.skins[0][0] }; save(); SND.power(); show('shop'); toast('🎉 ' + L(an.ms, an.en) + '!'); return; }
    if (a === 'shopF') { SHOP.f = x; show('shop'); return; }
    if (a === 'tryK') { const key = x + '|' + y; SAVE.tried = SAVE.tried || {}; SAVE.trial = SAVE.trial || {}; if (SAVE.tried[key]) return; SAVE.tried[key] = 1; SAVE.trial[key] = Date.now() + DAY; SAVE.sel = { a: x, k: y }; save(); SND.unlock(); show('shop'); toast('🧪 ' + L('Cuba percuma 24 jam!', 'Free for 24 hours!')); return; }
    if (a === 'buyK') { const s = skinOf(x, y), pr = priceOf(x, y); if (!owns(x)) { toast('🔓 ' + L('Buka haiwan ini dahulu', 'Unlock this animal first')); return; } if (s[9] && !seasonState(s[9]).on) return; if (SAVE.coins < pr) { toast(`🪙 ${L('Perlu', 'Need')} ${pr - SAVE.coins} ${L('syiling lagi', 'more coins')}`); return; } SAVE.coins -= pr; SAVE.own[x].push(y); SAVE.sel = { a: x, k: y }; save(); SND.power(); show('shop'); return; }
    if (a === 'useK') { if (!canUse(x, y)) return; SAVE.sel = { a: x, k: y }; save(); SND.coin(); show('shop'); return; }
    if (a === 'np') { LOCAL.n = +x; show('local'); return; }
    if (a === 'pc') { const cs = combos(), cur = SAVE.party[+x], j = cs.findIndex((c) => c.a === cur.a && c.k === cur.k); SAVE.party[+x] = cs[(j + +y + cs.length) % cs.length]; save(); show('local'); return; }
    if (a === 'lstart') { startLocal(); return; }
    if (a === 'oc') { onCreate(); return; }
    if (a === 'oj') { onJoin((ROOT.querySelector('#pkCode') || {}).value); return; }
    if (a === 'oready') { pset({ ready: !(ON.ps[myId()] || {}).ready }).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'ostart') { const r = ON.room; rref(ON.code).update({ state: 'play', startAt: Date.now() + 4500, round: (r.round || 0) + 1, level: r.level }).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'ok') { rref(ON.code).update({ seats: FV().arrayRemove(x) }).then(() => rref(ON.code).collection('p').doc(x).delete()).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'ocopy') { const link = roomLink(ON.code); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('📋 ' + L('Pautan disalin!', 'Link copied!'))).catch(() => { const i = ROOT.querySelector('.pk-link'); if (i) { i.select(); try { document.execCommand('copy'); toast('📋 ' + L('Pautan disalin!', 'Link copied!')); } catch (e) { /* */ } } }); SND.notify(); return; }
    if (a === 'oshare') { navigator.share({ title: 'Geng Haiwan Piksel', text: L('Jom lumba dengan saya! Kod bilik: ', 'Race me! Room code: ') + ON.code, url: roomLink(ON.code) }).catch(() => {}); return; }
    if (a === 'oguest') { if (ON.busy) return; ON.busy = true; ON.err = ''; show('online'); asGuest().then(() => { ON.busy = false; const c = ON.pending; ON.pending = ''; if (c) onJoin(c); else show('online'); }).catch((e) => { ON.busy = false; ON.err = e.message; show('online'); }); return; }
    if (a === 'oleave') { onLeave().then(() => show('online')); return; }
    if (a === 'olobby') { rref(ON.code).update({ state: 'lobby' }).catch(() => {}); return; }
    if (a === 'ans') { answer(+x); return; }
    if (a === 'kancil') { const to = CFG.kancil || '#/kancil'; destroy(); location.hash = to; return; }
    if (a === 'pause' || a === 'resume') { if (!G) return; G.paused = a === 'pause'; const p = ROOT.querySelector('.pk-pause'); if (p) p.hidden = !G.paused; return; }
    if (a === 'restart') { const lv = G.lv, ros = G.players.map((p) => ({ a: p.a, k: p.k, name: p.name, ctrl: p.ctrl })); newGame(lv, ros, { fresh: true }); show('game'); return; }
    if (a === 'quit') { if (G && G.online) onLeave(); G = null; show('menu'); return; }
  }
  function onChange(e) {
    const s = e.target.closest('[data-pk-change]'); if (!s) return;
    if (s.dataset.pkChange === 'lsel') LOCAL.lv = s.value;
    if (s.dataset.pkChange === 'olv' && ON.room && ON.room.host === myId()) rref(ON.code).update({ level: s.value }).catch(() => {});
  }
  const GAMEKEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);
  function onKey(e) {
    if (!ROOT || !document.body.contains(ROOT)) return;
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.type === 'keydown' && G && G.modal && /^(Digit|Numpad)[123]$/.test(e.code)) { answer(+e.code.slice(-1) - 1); e.preventDefault(); return; }
    if (e.type === 'keydown') { KEYS.add(e.code); if (SCREEN === 'game' && (GAMEKEYS.has(e.code) || /^Numpad/.test(e.code))) e.preventDefault(); if (e.code === 'Escape' && G && SCREEN === 'game') { G.paused = !G.paused; const p = ROOT.querySelector('.pk-pause'); if (p) p.hidden = !G.paused; } ac(); }
    else KEYS.delete(e.code);
  }
  function loop(ts) {
    RAF = requestAnimationFrame(loop);
    if (!ROOT || !document.body.contains(ROOT)) { destroy(); return; }
    if (!G || SCREEN !== 'game' || !G.ctx) return;
    const dt = Math.min(100, ts - (LAST || ts)); LAST = ts;
    if (!G.paused && dt > 0) { G.slow = dt > 25 ? (G.slow || 0) + 1 : Math.max(0, (G.slow || 0) - 2); if (G.slow > 90) { G.slow = -1e9; document.documentElement.classList.add('lite'); } } // phone can't keep up for ~2 s → lighter drawing
    if (!G.paused && !G.modal) { ACC += dt; let n = 0; while (ACC >= 1000 / 60 && n < 4) { step(); ACC -= 1000 / 60; n++; if (!G) return; } if (n === 4) ACC = 0; if (G.coach) G.coach.tick(); }
    render(); if (G.time % 6 === 0) hud();
  }
  let bound = false;
  function mount(cfg) {
    if (ROOT && document.body.contains(ROOT)) return;
    CFG = Object.assign({}, CFG, cfg || {}); load(); fixSel(); SHOP.a = SAVE.sel.a; css();
    ROOT = document.createElement('div'); ROOT.className = 'pk-root'; document.body.appendChild(ROOT); document.documentElement.classList.add('pk-open');
    ROOT.addEventListener('click', onClick); ROOT.addEventListener('change', onChange);
    if (!bound) { bound = true; window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', () => KEYS.clear()); window.addEventListener('resize', () => fit()); window.addEventListener('hashchange', () => { if (!/^#\/piksel/.test(location.hash)) destroy(); }); }
    show('menu'); cancelAnimationFrame(RAF); RAF = requestAnimationFrame(loop);
  }
  function destroy() {
    cancelAnimationFrame(RAF); music(false); if (ON.code) onLeave(); G = null; KEYS.clear();
    if (ROOT) { ROOT.remove(); ROOT = null; } document.documentElement.classList.remove('pk-open', 'pk-free');
  }
  function joinFromLink(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (code.length !== 6) return;
    ON.pending = code; if (ON.code === code) { show('online'); return; }
    const go = () => { ON.pending = ''; if (ON.code) onLeave().then(() => onJoin(code)); else onJoin(code); };
    if (myId()) go();
    else if (canGuest()) { ON.busy = true; show('online'); asGuest().then(() => { ON.busy = false; go(); }).catch((e) => { ON.busy = false; ON.pending = code; ON.err = e.message; show('online'); }); } // invited by link: join as a guest straight away
    else show('online');
  }
  function view(params, cfg) { const room = params && params.get && params.get('room'), shopOnly = !!(params && params.get && params.get('shop')); setTimeout(() => { SHOPONLY = shopOnly; mount(cfg); if (room) joinFromLink(room); else if (shopOnly) show('shop'); }, 0); if (room && ROOT && document.body.contains(ROOT)) return ''; return `<div class="pk-holder">🐾 ${L('Memuatkan Geng Haiwan Piksel…', 'Loading Pixel Animal Crew…')}</div>`; }

  function css() {
    if (document.getElementById('pkCss')) return;
    const s = document.createElement('style'); s.id = 'pkCss';
    s.textContent = `
html.pk-open,html.pk-open body{overflow:hidden;background:#1b1530}
.pk-root{position:fixed;inset:0;z-index:2000;background:radial-gradient(ellipse at top,#3b2a7a,#1b1530 62%);color:#fff;overflow:auto;-webkit-tap-highlight-color:transparent;font-family:inherit}
.pk-root button{font-family:inherit}
.pk-scr{max-width:980px;margin:0 auto;padding:12px 14px 40px}
.pk-top{display:flex;align-items:center;gap:8px;justify-content:space-between}
.pk-ib{width:42px;height:42px;border-radius:12px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:18px;box-shadow:0 4px 0 rgba(0,0,0,.35);cursor:pointer}
.pk-ib:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.35)}
.pk-coins{background:#ffd23f;color:#5a3a00;border-radius:999px;padding:6px 14px;font-weight:900;box-shadow:0 4px 0 #b88a00}
.pk-title{font-family:"Courier New",monospace;text-align:center;margin:12px 0 2px;line-height:1;letter-spacing:2px}
.pk-title span{display:block;font-size:clamp(22px,5vw,38px);color:#7fe7ff;text-shadow:3px 3px 0 #1d1240}
.pk-title b{display:block;font-size:clamp(46px,11vw,88px);color:#ffd23f;text-shadow:4px 4px 0 #b3263a,8px 8px 0 #1d1240}
.pk-spr{image-rendering:pixelated;image-rendering:crisp-edges;width:54px;height:54px;vertical-align:middle}
.pk-spr.big{width:108px;height:108px}.pk-spr.tiny{width:26px;height:26px}.pk-spr.dim{filter:brightness(0) opacity(.3)}
.pk-parade{display:flex;justify-content:center;gap:4px;margin:6px 0}
.pk-parade span{animation:pkHop .5s steps(2) infinite alternate;animation-delay:var(--d)}
@keyframes pkHop{to{transform:translateY(-7px)}}
.pk-hero{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.08);border-radius:18px;padding:6px 18px 6px 8px;width:max-content;max-width:100%;margin:6px auto 14px}
.pk-hero b{font-size:18px}.pk-hero small{display:block;opacity:.85}
.pk-menubtns{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.pk-big{border:0;border-radius:18px;padding:16px;text-align:left;color:#fff;font-weight:900;font-size:20px;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.35);transition:transform .08s}
.pk-big:hover{filter:brightness(1.08)}.pk-big:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.35)}
.pk-big small{display:block;font-size:13px;font-weight:600;opacity:.92;margin-top:4px}
.c1{background:linear-gradient(135deg,#43b649,#1f8a4c)}.c2{background:linear-gradient(135deg,#2f80ed,#7c5cff)}.c3{background:linear-gradient(135deg,#ff7a2e,#e5484d)}.c4{background:linear-gradient(135deg,#00b8d9,#0072c6)}.c5{background:linear-gradient(135deg,#ffd23f,#f0a020);color:#4a3000}
.pk-help{text-align:center;opacity:.82;font-size:13px;margin:10px 0}
.pk-scr h2{text-align:center;font-family:"Courier New",monospace;font-size:26px;margin:10px 0;text-shadow:3px 3px 0 #1d1240}
.pk-worlds{display:grid;gap:14px}
.pk-world{border-radius:18px;padding:12px 14px 22px;background:linear-gradient(180deg,var(--s1),var(--s2));color:#1d1726;box-shadow:inset 0 -12px 0 var(--gr),0 6px 0 rgba(0,0,0,.3)}
.pk-wh b{font-size:18px;text-shadow:0 1px 0 rgba(255,255,255,.6)}
.pk-nodes{display:flex;gap:12px;margin-top:8px;flex-wrap:wrap}
.pk-node{width:76px;height:76px;border-radius:50%;border:4px solid #fff;background:#ffd23f;color:#4a3000;font-weight:900;font-size:24px;box-shadow:0 5px 0 rgba(0,0,0,.3);cursor:pointer;display:grid;place-content:center;line-height:1.1}
.pk-node small{font-size:12px;color:#a86b00}.pk-node.k-speed{background:#7fe7ff}.pk-node.k-boss{background:#ff9a8f}.pk-node.done{border-color:#43b649}.pk-node.lock{background:#b9bec8;cursor:not-allowed;opacity:.75}
.pk-node:not(.lock):hover{transform:translateY(-3px)}
.pk-scr.pk-shop{background:#fde7cf;color:#5a3a1a;border-radius:24px;margin-top:10px;box-shadow:inset 0 14px 0 #fff3e3}
.pk-shop .pk-ib{background:#a87a4f}.pk-shop .pk-help{color:#7a5230}
.pk-sign{font-family:"Courier New",monospace;font-weight:900;font-size:26px;text-align:center;background:#fff6e8;border:3px solid #a87a4f;border-radius:14px;padding:8px 18px;margin:12px auto;width:max-content;max-width:100%;box-shadow:0 4px 0 #a87a4f}
.pk-shelfrow{margin:12px 0 24px}.pk-items{display:flex;justify-content:space-around;align-items:flex-end;gap:6px;flex-wrap:wrap}
.pk-item{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:6px 8px;border-radius:14px;color:inherit;font-weight:800;font-size:13px;min-width:92px}
.pk-item .pk-spr{width:72px;height:72px;transition:transform .15s}.pk-item:hover .pk-spr{transform:translateY(-4px)}
.pk-item.on{background:rgba(255,210,63,.4);box-shadow:0 0 0 3px #ffd23f}
.pk-shelf{height:16px;border-radius:6px;background:linear-gradient(#e7a96a,#b8743b);box-shadow:0 6px 0 #8a5228,0 12px 14px rgba(0,0,0,.18);margin-top:-8px}
.pk-price{background:#8a5228;color:#fff;border-radius:10px;padding:2px 10px;font-size:13px;box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)}
.pk-own{background:#43b649;color:#fff;border-radius:10px;padding:2px 10px;font-size:12px}
.pk-detail{background:#fff6e8;border-radius:18px;padding:12px 14px;margin-top:6px;border:3px solid #e7c9a4}
.pk-detail h3{margin:0;font-size:22px}.pk-detail h4{margin:14px 0 0}
.pk-dh{display:flex;gap:14px;align-items:center}
.pk-btn{border:0;border-radius:14px;padding:10px 18px;font-weight:900;font-size:16px;background:#fff;color:#2b2140;box-shadow:0 5px 0 rgba(0,0,0,.3);cursor:pointer;margin:4px}
.pk-btn:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}
.pk-btn.gold{background:#ffd23f;color:#4a3000;box-shadow:0 5px 0 #b88a00}.pk-btn.big{font-size:20px;padding:14px 26px}.pk-btn.on{background:#7c5cff;color:#fff}.pk-btn:disabled{opacity:.45;cursor:not-allowed}
.pk-np{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}
.pk-pcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin:12px 0}
.pk-pcard{background:rgba(255,255,255,.1);border-radius:16px;padding:10px;text-align:center;border:3px solid var(--c)}
.pk-pcard>b{display:block;color:var(--c);font-size:22px;font-family:"Courier New",monospace}
.pk-pcard small{display:block;opacity:.85;margin-top:6px}
.pk-cyc{display:flex;align-items:center;justify-content:space-between;gap:4px}
.pk-cyc button{border:0;border-radius:10px;background:rgba(255,255,255,.2);color:#fff;width:36px;height:36px;font-size:16px;cursor:pointer}
.pk-cyc span{font-weight:800;font-size:13px}
.pk-lsel{display:block;text-align:center;margin:10px 0;font-weight:800}.pk-lsel select{font-size:15px;padding:6px 10px;border-radius:10px;max-width:100%}
.pk-local,.pk-online{text-align:center}
.pk-card{background:rgba(255,255,255,.1);border-radius:18px;padding:14px;margin:10px 0}.pk-card.center{text-align:center}.pk-card h3{margin:0 0 6px}
.pk-code{color:#1d1240;background:#fff;caret-color:#7c5cff;font-family:"Courier New",monospace;font-size:24px;letter-spacing:6px;text-transform:uppercase;width:180px;padding:8px;border-radius:12px;border:0;text-align:center;margin-right:6px}
.pk-code::placeholder{color:#b9b3cc;opacity:1}
.pk-codebig{font-family:"Courier New",monospace;background:#ffd23f;color:#4a3000;padding:2px 12px;border-radius:10px;letter-spacing:4px;text-shadow:none}
.pk-plist{display:grid;gap:6px;margin:10px 0;text-align:left}
.pk-pl{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.22);border-left:6px solid var(--c);border-radius:12px;padding:4px 10px}
.pk-pl span{margin-left:auto;font-size:13px}.pk-x{border:0;background:#e5484d;color:#fff;border-radius:8px;width:30px;height:30px;cursor:pointer}
.pk-err{background:#e5484d;border-radius:12px;padding:8px 12px;margin:8px 0}
.pk-scr.pk-game{position:fixed;inset:0;max-width:none;padding:6px;display:flex;flex-direction:column;gap:6px}
.pk-hud{display:flex;align-items:center;gap:8px}.pk-ps{display:flex;gap:6px;flex-wrap:wrap;flex:1}
.pk-chip{display:flex;align-items:center;gap:4px;background:rgba(0,0,0,.4);border:2px solid var(--c);border-radius:999px;padding:1px 10px 1px 3px;font-weight:800;font-size:13px}
.pk-chip i{color:#ff5d6c;font-style:normal;letter-spacing:-1px}.pk-chip em{font-style:normal;color:#ffd23f}.pk-chip b{color:var(--c)}
.pk-lv{font-weight:800;font-size:13px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw}.pk-hb{display:flex;gap:6px}
.pk-stage{position:relative;flex:1;display:grid;place-items:center;min-height:0}
.pk-stage canvas{image-rendering:pixelated;image-rendering:crisp-edges;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.5)}
.pk-q{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:min(94%,760px);background:rgba(20,14,40,.9);border:3px solid #ffd23f;border-radius:16px;padding:6px 12px 8px;text-align:center;animation:pkQin .35s cubic-bezier(.2,1.4,.4,1);z-index:2}
@keyframes pkQin{from{transform:translate(-50%,-20px);opacity:0}}
.pk-qq{font-weight:900;font-size:clamp(14px,2.3vw,20px)}.pk-qq svg,.pk-qq img{max-height:84px;max-width:100%;background:#fff;border-radius:8px}
.pk-qa{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:center;margin-top:4px;font-weight:800;font-size:clamp(13px,2vw,18px)}
.pk-qa span{display:flex;align-items:center;gap:6px}.pk-qa span.x{opacity:.35;text-decoration:line-through}
.pk-qa b{display:inline-grid;place-items:center;min-width:24px;height:24px;border-radius:50%;color:#fff;font-family:"Courier New",monospace}
.pk-q small{display:block;opacity:.75;margin-top:2px;font-size:12px}
.pk-q.modal{top:50%;transform:translate(-50%,-50%);animation:pkPop .35s cubic-bezier(.2,1.5,.4,1);padding:12px 16px 14px;border-width:4px;box-shadow:0 0 0 6px rgba(255,210,63,.25),0 20px 50px rgba(0,0,0,.6)}
@keyframes pkPop{from{transform:translate(-50%,-50%) scale(.6);opacity:0}}
.pk-qt{font-weight:900;color:#ffd23f;font-size:13px;letter-spacing:.5px;margin-bottom:4px}
.pk-qb{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.pk-qb button{border:0;border-radius:14px;padding:10px 8px;background:var(--c);color:#fff;font-weight:900;font-size:clamp(14px,2.2vw,20px);box-shadow:0 5px 0 rgba(0,0,0,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
.pk-qb button b{background:rgba(255,255,255,.3);border-radius:8px;padding:0 7px;font-family:"Courier New",monospace}
.pk-qb button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.35)}
.pk-qb button.ok{outline:4px solid #fff;animation:pkPop .3s}.pk-qb button.no{opacity:.5;text-decoration:line-through}.pk-qb button.dim{opacity:.35}
.pk-chip.life{border-color:#ffd23f;padding:1px 10px}
.pk-touch button.a{background:rgba(255,93,108,.6)}
.pk-promo{display:grid;gap:8px;margin:8px 0 12px}
@media (orientation:landscape) and (min-width:640px){.pk-promo{grid-template-columns:1fr 1fr}.pk-promo .pk-pr.sea{grid-column:1/-1}.pk-shop .pk-sign{margin-top:2px}}
.pk-pr{display:flex;align-items:center;gap:10px;border:0;border-radius:16px;padding:8px 12px;text-align:left;color:#2b2140;font:inherit;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.18)}
.pk-pr b{display:block}.pk-pr small{display:block;opacity:.8}.pk-pr .pk-spr{width:58px;height:58px;flex:none}
.pk-pr.sea{background:linear-gradient(135deg,#ffe3f0,#fff6c8);cursor:default;display:block;text-align:center}.pk-pr.feat{background:linear-gradient(135deg,#efe6ff,#d9f7ff)}.pk-pr.deal{background:linear-gradient(135deg,#fff1d6,#ffe0e0)}
.pk-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 8px}.pk-btn.sm{font-size:13px;padding:6px 10px;margin:2px;border-radius:10px;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.pk-skgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.pk-sk{position:relative;background:#fff;border-radius:16px;padding:22px 8px 8px;text-align:center;border:3px solid #eadbc6;box-shadow:0 4px 0 rgba(0,0,0,.1)}
.pk-sk .pk-spr{width:76px;height:76px}.pk-sk b{display:block;font-size:13px;margin:2px 0}.pk-sk.on{border-color:#ffd23f;box-shadow:0 0 0 3px #ffd23f}
.pk-sk.r-jarang{border-color:#a9c8ff}.pk-sk.r-epik{border-color:#c9b0ff;background:linear-gradient(#fff,#f3ecff)}.pk-sk.r-lagenda{border-color:#ffd27a;background:linear-gradient(#fffaf0,#ffefc6);animation:pkLeg 2.4s ease-in-out infinite}.pk-sk.r-musim{border-color:#ffb3cf;background:linear-gradient(#fff,#fff0f6)}
@keyframes pkLeg{50%{box-shadow:0 0 18px rgba(255,190,60,.8)}}
.pk-sk.closed{opacity:.6}.pk-spr.dim2{filter:saturate(.35) brightness(.9)}
.pk-rar{position:absolute;top:6px;left:50%;transform:translateX(-50%);background:var(--rc);color:#fff;font-size:11px;font-weight:900;border-radius:999px;padding:1px 9px;white-space:nowrap}
.pk-tags{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;min-height:4px}.pk-tags em{font-style:normal;font-size:11px;font-weight:800;border-radius:8px;padding:1px 6px;background:#f1ece4}
.pk-tags .t-own{background:#dff5df;color:#1f7a2e}.pk-tags .t-try{background:#e3f1ff;color:#1a5fb0}.pk-tags .t-feat{background:#efe6ff;color:#6a3fd6}.pk-tags .t-deal{background:#ffe0e0;color:#b3263a}.pk-tags .t-sea{background:#ffe3f0;color:#b02a6b}.pk-tags .t-off{background:#eee;color:#666}
.pk-acts{display:flex;flex-wrap:wrap;justify-content:center;margin-top:4px}.pk-acts s{opacity:.6}
.pk-share{text-align:center;border:3px dashed #ffd23f}.pk-share b{display:block;margin-bottom:6px}
.pk-link{width:100%;font-family:"Courier New",monospace;font-size:13px;padding:8px 10px;border-radius:10px;border:0;margin:4px 0;text-align:center}
.pk-btn.wa{background:#25d366;color:#fff;text-decoration:none;display:inline-block;box-shadow:0 5px 0 #128c4a}
.pk-share small{display:block;opacity:.8;margin-top:4px}
.wp-world{padding:12px 12px 22px}.wp-head{display:flex;align-items:center;gap:6px}.wp-head .wp{background:rgba(29,23,38,.35);flex:none}.wp-head .wp:disabled{opacity:.35}
.wp-t{flex:1;text-align:center;line-height:1.1}.wp-t b{display:block;font-size:22px;font-family:"Courier New",monospace;text-shadow:0 2px 0 rgba(255,255,255,.6)}.wp-t small{font-size:13px;opacity:.7}.wp-t span{font-weight:800;opacity:.85}
.wp-path{display:grid;grid-template-columns:repeat(5,1fr);gap:14px 8px;margin:14px 0 6px;justify-items:center}
.wp-path .wp-n:nth-child(n+6){grid-row:2}.wp-path .wp-n:nth-child(6){grid-column:5}.wp-path .wp-n:nth-child(7){grid-column:4}.wp-path .wp-n:nth-child(8){grid-column:3}.wp-path .wp-n:nth-child(9){grid-column:2}.wp-path .wp-n:nth-child(10){grid-column:1}
.wp-n.cur{background:#7fe7ff;animation:pkHop .6s ease-in-out infinite alternate}.wp-n.ask{background:#ff9fd6;animation:pkHop .6s ease-in-out infinite alternate}.wp-n b{font-size:22px}
.wp-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-weight:800}.wp-foot .wp{width:auto;padding:0 12px;font-size:14px;background:rgba(29,23,38,.45)}
.pk-unlock{position:fixed;inset:0;z-index:5;background:rgba(10,6,25,.72);display:grid;place-items:center;padding:14px;animation:pkFade .2s}
@keyframes pkFade{from{opacity:0}}
.pk-unlock-c{position:relative;width:min(640px,100%);max-height:94vh;overflow:auto;background:linear-gradient(#2a1f55,#1b1530);border:4px solid #ffd23f;border-radius:22px;padding:16px 18px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6);animation:pkPop .35s cubic-bezier(.2,1.5,.4,1)}
.pk-unlock-c.ok{border-color:#43b649}.pk-unlock-c h3{margin:2px 0 8px;font-family:"Courier New",monospace;font-size:24px}
.pk-unlock-lock{font-size:46px;line-height:1}.pk-unlock-c.ok .pk-unlock-lock{animation:pkPop .5s}
.pk-unlock-x{position:absolute;top:8px;right:8px;border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:10px;width:36px;height:36px;font-size:16px;cursor:pointer}
.pk-unlock .pk-qq{font-size:clamp(17px,3vw,24px);font-weight:900;margin:6px 0}.pk-unlock .pk-qq svg,.pk-unlock .pk-qq img{width:min(100%,380px);height:auto;max-height:210px;background:#fff;border-radius:10px}
.pk-unlock .pk-qb{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}.pk-unlock small{display:block;opacity:.75;margin-top:8px}
.pk-explain{background:rgba(255,255,255,.1);border-radius:14px;padding:10px 12px;margin:12px 0;text-align:left}.pk-steps{margin:8px 0 0;padding-left:22px}.pk-steps li{margin:3px 0}

.c6{background:linear-gradient(135deg,#ff5d8f,#c13584)}
.pk-coach{position:absolute;left:50%;top:8px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;width:min(94%,560px);background:rgba(255,255,255,.96);color:#2b2140;border-radius:16px;padding:8px 10px 8px 12px;box-shadow:0 6px 0 rgba(0,0,0,.25),0 12px 30px rgba(0,0,0,.35);border:3px solid #ffd23f;z-index:1;transition:opacity .2s}
.pk-coach.in{animation:pkCoach .45s cubic-bezier(.2,1.5,.4,1)}@keyframes pkCoach{from{transform:translate(-50%,-30px);opacity:0}}
.pk-coach.ok{border-color:#43b649;background:#e9fbe9}.pk-coach.ok .pk-coach-i{animation:pkPop .4s}
.pk-coach.ok .pk-coach-b b::after{content:" ✅"}
.pk-coach.yay{justify-content:center;border-color:#43b649;background:#e9fbe9}
.pk-coach-i{font-size:30px;line-height:1;animation:pkHop .5s steps(2) infinite alternate}
.pk-coach-b{flex:1;min-width:0}.pk-coach-b small{display:block;font-weight:800;color:#7c5cff;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
.pk-coach-b b{display:block;font-size:clamp(13px,2.1vw,16px);line-height:1.25}
.pk-keys{display:flex;gap:6px;margin-top:4px;flex-wrap:wrap}
.pk-keys kbd{font-family:"Courier New",monospace;font-weight:900;font-size:14px;background:#2b2140;color:#ffd23f;border-radius:8px;padding:2px 9px;box-shadow:0 3px 0 #000;min-width:26px;text-align:center}
.pk-coach-x{border:0;background:rgba(0,0,0,.08);color:#2b2140;border-radius:10px;padding:6px 8px;font-weight:800;font-size:12px;cursor:pointer;align-self:flex-start}
.pk-stage:has(.pk-q:not([hidden])) .pk-coach,.pk-stage:has(.pk-pause:not([hidden])) .pk-coach{opacity:0;pointer-events:none}
.pk-touch button.hint{box-shadow:0 0 0 4px #ffd23f,0 0 22px 6px rgba(255,210,63,.7);animation:pkHint .8s ease-in-out infinite alternate;background:rgba(255,210,63,.45)}
@keyframes pkHint{to{transform:scale(1.1)}}
@media (prefers-reduced-motion:reduce){.pk-coach-i,.pk-touch button.hint{animation:none}}
.pk-msg{position:absolute;bottom:12px;left:50%;transform:translateX(-50%) scale(.8);background:#ffd23f;color:#4a3000;font-weight:900;padding:6px 16px;border-radius:999px;opacity:0;transition:.2s;pointer-events:none;white-space:nowrap}
.pk-msg.on{opacity:1;transform:translateX(-50%) scale(1)}
.pk-pause{position:absolute;inset:0;background:rgba(10,6,24,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:10px;z-index:3}.pk-pause[hidden]{display:none}
.pk-game,.pk-game .pk-stage,.pk-game canvas{touch-action:none}.pk-touch{display:flex;justify-content:space-between;padding:2px 8px 8px;user-select:none;-webkit-user-select:none;touch-action:none}.pk-touch div{display:flex;gap:12px;align-items:flex-end}
.pk-touch button{width:70px;height:70px;border-radius:50%;border:0;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;background:rgba(255,255,255,.18);color:#fff;font-size:28px;box-shadow:0 4px 0 rgba(0,0,0,.4);touch-action:none}
.pk-touch button.j{background:rgba(255,210,63,.6);width:84px;height:84px}
.pk-touch button,.pk-joy{zoom:var(--pkbs,1.2)}
.pk-touch .pk-joy{--jr:132px;display:block;position:relative;flex:none;width:var(--jr);height:var(--jr);margin:0 0 4px 8px;border-radius:50%;background:radial-gradient(circle,rgba(10,16,40,.2) 45%,rgba(12,20,52,.5) 68%,rgba(150,190,255,.25));box-shadow:inset 0 0 0 2px rgba(190,215,255,.7),inset 0 0 0 8px rgba(10,18,46,.28),0 0 12px rgba(0,0,0,.3);pointer-events:auto;touch-action:none;transform:translate(calc(var(--bx,0) * 1px),calc(var(--by,0) * 1px));transition:transform .18s ease-out}html .pk-touch .pk-joy.on{transition:none;animation:none}
.pk-joy::before,.pk-joy::after{content:"";position:absolute;top:50%;margin-top:-7px;border:7px solid transparent;opacity:.75}.pk-joy::before{left:0;border-right-color:#fff}.pk-joy::after{right:0;border-left-color:#fff}.pk-joy.arah::before,.pk-joy.arah::after{opacity:.2}
.pk-joy b{position:absolute;inset:-5px;border-radius:50%;opacity:0;transform:rotate(var(--ja,0rad));background:conic-gradient(from 55deg,transparent,#8fe3ff 35deg,#fff 35deg,#8fe3ff 36deg,transparent 70deg);-webkit-mask:radial-gradient(closest-side,transparent 87%,#000 89%);mask:radial-gradient(closest-side,transparent 87%,#000 89%)}.pk-joy.arah b{opacity:1}
.pk-joy i{position:absolute;z-index:1;left:27%;top:27%;width:46%;height:46%;border-radius:50%;background:radial-gradient(circle at 38% 30%,rgba(255,255,255,.95),rgba(170,205,255,.8) 45%,rgba(70,110,190,.8));box-shadow:inset 0 0 0 2px rgba(255,255,255,.75),0 3px 10px rgba(0,0,0,.45);transform:translate(calc(var(--jx,0) * var(--jr) * .3),calc(var(--jy,0) * var(--jr) * .3));transition:transform .16s cubic-bezier(.3,1.6,.6,1)}.pk-joy.on i{transition:none;box-shadow:inset 0 0 0 2px #fff,0 0 16px rgba(143,227,255,.9)}
.pk-touch.leg .pk-joy,.pk-touch.epic .pk-joy{box-shadow:inset 0 0 0 3px var(--aura),0 0 14px 2px var(--aura),0 4px 0 rgba(0,0,0,.35)}.pk-touch .pk-joy.hint{box-shadow:0 0 0 4px #ffd23f,0 0 22px 6px rgba(255,210,63,.7);animation:pkHint .8s ease-in-out infinite alternate}
@media (max-width:600px),(max-height:600px){html .pk-touch .pk-joy{--jr:84px;opacity:.85}}
.pk-touch.leg button{position:relative;overflow:hidden;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.45),color-mix(in srgb,var(--aura) 55%,transparent) 70%);box-shadow:0 0 0 3px var(--aura),0 0 18px 4px var(--aura),0 4px 0 rgba(0,0,0,.4)}
.pk-touch.leg button::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.6) 50%,transparent 58%);animation:pkShine 2.6s linear infinite;pointer-events:none;will-change:transform}
.pk-touch.leg button.on{box-shadow:0 0 0 4px #fff,0 0 30px 10px var(--aura);transform:translateY(3px) scale(.96)}
.pk-touch.epic button{box-shadow:0 0 0 2px var(--aura),0 0 12px 1px var(--aura),0 4px 0 rgba(0,0,0,.4)}
@keyframes pkLeg{50%{box-shadow:0 0 0 3px var(--aura),0 0 28px 7px var(--aura),0 4px 0 rgba(0,0,0,.4)}}
@keyframes pkShine{from{transform:translateX(-65%)}to{transform:translateX(65%)}}
@media (prefers-reduced-motion:reduce){.pk-touch.leg button,.pk-touch.leg button::after{animation:none}}
.pk-game:has(.pk-pause:not([hidden])) .pk-touch,.pk-game:has(.pk-q:not([hidden])) .pk-touch{visibility:hidden}
.pk-pause{overflow:auto}
.pk-bsize{display:flex;align-items:center;gap:6px;margin-top:8px;font-weight:800;font-size:14px}.pk-bsize button{min-width:44px;height:38px;border-radius:10px;border:2px solid rgba(255,255,255,.5);background:rgba(255,255,255,.12);color:#fff;font-weight:900;cursor:pointer}.pk-bsize button.on{background:#ffd23f;color:#4a3000;border-color:#ffd23f}.pk-touch button.on{transform:translateY(3px);background:rgba(255,255,255,.38)}
.pk-stars{font-size:64px;letter-spacing:8px;margin:4px 0}.pk-stars span{color:rgba(255,255,255,.18);display:inline-block}
.pk-stars span.on{color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.8);animation:pkStar .5s var(--d) both cubic-bezier(.2,1.6,.4,1)}
@keyframes pkStar{from{transform:scale(0) rotate(-90deg)}}
.pk-stats{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;font-weight:800}.pk-stats span{background:rgba(255,255,255,.12);border-radius:999px;padding:6px 12px}
.pk-gain{font-size:20px}.pk-gain b{color:#ffd23f}.pk-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;align-items:center}
.pk-rank{display:grid;gap:6px;margin:10px auto;max-width:440px;text-align:left}.pk-rank div{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.25);border-radius:12px;padding:2px 10px}.pk-rank span{margin-left:auto}
.pk-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#2b2140;color:#fff;padding:10px 18px;border-radius:999px;font-weight:800;opacity:0;transition:.25s;pointer-events:none;z-index:5}.pk-toast.on{opacity:1}
.pk-holder{padding:40px;text-align:center;font-weight:800}
@media (max-width:600px){.pk-big{font-size:17px;padding:12px}.pk-touch button{width:62px;height:62px}.pk-touch button.j{width:76px;height:76px}.pk-item{min-width:80px}.pk-item .pk-spr{width:60px;height:60px}}
@media (max-height:500px){.pk-q{padding:4px 10px}.pk-qq{font-size:14px}.pk-qa{font-size:13px}.pk-touch button{width:64px;height:64px}.pk-touch button.j{width:76px;height:76px}}
@media (prefers-reduced-motion:reduce){.pk-parade span,.pk-stars span.on,.pk-q{animation:none}}
`;
    document.head.appendChild(s);
  }

  // shared with ⚡ Kancil Kilat (same animals, skins, coins, sounds and painted worlds)
  // ---- phone buttons: one handler for every finger ----
  // Each finger goes to the NEAREST button (the gaps count too), a finger can slide from ◀ to ▶,
  // and a quick tap is held for at least 90 ms so the game never misses it (old buttons lost taps shorter than a frame).
  function bindTouch(root, T) {
    if (!root) return; if (root._pkT === T) { root._pkLepas(); return; } root._pkT = T;
    const ptr = new Map(), sticky = {}, joy = { dataset: { t: '' }, x: 0, y: 0, ax: 1, bx: 0, by: 0 }; Object.defineProperty(T, 'ax', { value: 1, writable: true });
    // like MLBB / Honor of Kings: a thumb landing outside the ring (lower left area) brings the ring to it; the knob follows in every direction, but only left and right move the animal
    const putar = () => document.documentElement.classList.contains('mm-rot'), lokal = (x, y) => (putar() ? [y, -x] : [x, y]);
    const joyAt = (x, y, mula) => {
      if (mula) { const el = root.querySelector('.pk-joy'), st = root.querySelector('.pk-stage'); if (!el || !st || root.querySelector('.pk-pause:not([hidden]), .pk-q:not([hidden])')) return false; el.classList.add('on'); el.style.setProperty('--bx', 0); el.style.setProperty('--by', 0);
        const q = el.getBoundingClientRect(), R = q.width / 2; if (!R) return false; joy.R = R; joy.cx = q.left + R; joy.cy = q.top + R; joy.bx = joy.by = 0;
        if (Math.hypot(x - joy.cx, y - joy.cy) > R * 1.1) { const sr = st.getBoundingClientRect(), [W, H] = putar() ? [sr.height, sr.width] : [sr.width, sr.height], px = putar() ? y - sr.top : x - sr.left, py = putar() ? sr.right - x : y - sr.top;
          if (px < 0 || px > W * 0.45 || py < H * 0.35 || near(x, y)) { el.classList.remove('on'); return false; }
          const tx = Math.max(R, px), ty = Math.min(H - R, py), hx = putar() ? joy.cy - sr.top : joy.cx - sr.left, hy = putar() ? sr.right - joy.cx : joy.cy - sr.top, z = el.offsetWidth ? (R * 2) / el.offsetWidth : 1; joy.bx = (tx - hx) / z; joy.by = (ty - hy) / z; if (putar()) { joy.cy = sr.top + tx; joy.cx = sr.right - ty; } else { joy.cx = sr.left + tx; joy.cy = sr.top + ty; } } }
      let [vx, vy] = lokal((x - joy.cx) / (joy.R * 0.6), (y - joy.cy) / (joy.R * 0.6)); const d = Math.hypot(vx, vy); if (d > 1) { vx /= d; vy /= d; } const m = Math.abs(vx); joy.x = vx; joy.y = vy; joy.dataset.t = m < 0.2 ? '' : vx < 0 ? 'l' : 'r'; joy.ax = m >= 0.7 ? 1 : 0.4 + 0.6 * Math.max(0, m - 0.2) / 0.5; return true; };
    const btns = () => [...root.querySelectorAll('.pk-touch [data-t]')];
    const near = (x, y) => { if (root.querySelector('.pk-pause:not([hidden]), .pk-q:not([hidden])')) return null; let best = null, bd = 1e9; for (const b of btns()) { const r = b.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)); if (d < r.width * 0.9 && d < bd) { bd = d; best = b; } } return best; };
    const sync = () => {
      if (root._pkT !== T) return;
      const now = performance.now(), held = new Set([...ptr.values()].filter(Boolean).map((b) => b.dataset.t));
      for (const k of Object.keys(T)) T[k] = held.has(k) || (sticky[k] || 0) > now ? 1 : 0;
      const jg = [...ptr.values()].includes(joy), je = root.querySelector('.pk-joy'); T.ax = jg ? joy.ax : 1; if (je) { je.classList.toggle('on', jg); je.classList.toggle('arah', jg && Math.hypot(joy.x, joy.y) > 0.2); for (const [k, v] of [['--jx', joy.x], ['--jy', joy.y], ['--bx', joy.bx], ['--by', joy.by]]) je.style.setProperty(k, jg ? v : 0); if (jg) je.style.setProperty('--ja', Math.atan2(joy.y, joy.x) + 'rad'); }
      btns().forEach((b) => b.classList.toggle('on', held.has(b.dataset.t)));
    };
    const press = (b) => { if (!b || !b.dataset.t) return; sticky[b.dataset.t] = performance.now() + 90; setTimeout(sync, 100); };
    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button) return; const lain = e.target.closest && e.target.closest('button'); if (lain && !lain.closest('.pk-touch')) return; const b = joyAt(e.clientX, e.clientY, true) ? joy : near(e.clientX, e.clientY); if (!b) return;
      e.preventDefault(); try { root.setPointerCapture(e.pointerId); } catch (x) { /* */ }
      ptr.set(e.pointerId, b); press(b); sync();
    }, { passive: false });
    root.addEventListener('pointermove', (e) => { if (!ptr.has(e.pointerId)) return; e.preventDefault(); if (ptr.get(e.pointerId) === joy) { joyAt(e.clientX, e.clientY); sync(); return; } const b = near(e.clientX, e.clientY); if (b !== ptr.get(e.pointerId)) { ptr.set(e.pointerId, b); press(b); sync(); } }, { passive: false });
    const up = (e) => { if (!ptr.has(e.pointerId)) return; e.preventDefault(); ptr.delete(e.pointerId); sync(); setTimeout(sync, 100); };
    root.addEventListener('pointerup', up, { passive: false }); root.addEventListener('pointercancel', up);
    root.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('.pk-touch')) e.preventDefault(); });
    // no button may stay pressed: the real finger count (touches) always wins, and everything is released when the game redraws, the button size changes or the page comes back
    const semak = (e) => { let n = ptr.size - e.touches.length; if (n <= 0) return; for (const k of [...ptr.keys()]) if (n-- > 0) ptr.delete(k); sync(); setTimeout(sync, 100); };
    for (const t of ['touchstart', 'touchend', 'touchcancel']) window.addEventListener(t, semak, { capture: true, passive: true });
    const lepas = (root._pkLepas = () => { ptr.clear(); Object.keys(sticky).forEach((k) => delete sticky[k]); sync(); });
    window.addEventListener('pageshow', lepas); window.addEventListener('pagehide', lepas); document.addEventListener('visibilitychange', () => { if (document.hidden) lepas(); });
    root.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-pkbs],[data-pk],[data-kk]')) lepas(); });
    window.addEventListener('blur', () => { ptr.clear(); Object.keys(sticky).forEach((k) => delete sticky[k]); sync(); });
  }
  // ---- touch-button size (chosen in the pause menu, kept on this device) ----
  const BSIZES = [[0.85, 'S'], [1, 'M'], [1.2, 'L'], [1.45, 'XL']];
  const bsize = () => { let v = NaN; try { v = parseFloat(localStorage.getItem('mm_pk_bsize')); } catch (e) { /* */ } return BSIZES.some((x) => x[0] === v) ? v : 1.2; };
  const applyBsize = () => document.documentElement.style.setProperty('--pkbs', String(bsize()));
  const bsizeRow = () => `<div class="pk-bsize"><span>🔘 ${L('Saiz butang', 'Button size')}</span>${BSIZES.map(([v, t]) => `<button class="${v === bsize() ? 'on' : ''}" data-pkbs="${v}">${t}</button>`).join('')}</div>`;
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-pkbs]'); if (!b) return; try { localStorage.setItem('mm_pk_bsize', b.dataset.pkbs); } catch (x) { /* */ } applyBsize(); b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); });
  applyBsize();
  window.PIXCORE = { tegak, legOf, touchFx, bsizeRow, bindTouch, canUse, combos: () => combos(), fixSel: () => fixSel(), auraFx, skinFx, seasonState, SEASONS, RAR, bgLife, makeCoach, idleFrame, voice, countUp, worldPage, unlockQuiz, lvInfo, NLV, migrateTop, animalSprite, enemySprite, itemSprite, bossSprite, backgrounds, skyFX, shafts, ambient, liquid, WORLDS, ANIMALS, AN, skinOf, SND, beep, music, newQuestion, fmt: (h) => fmt(h), css, shade, rng, hash, clamp, esc, painter, grid, toCanvas,
    useCfg: (c) => { CFG = Object.assign({}, CFG, c || {}); load(); return SAVE; }, save: () => save(), get SAVE() { return SAVE; } };
  window.PIKSEL = { view, mount, destroy, ANIMALS, WORLDS, LEVELS,
    _t: { buildLevel, animalSprite, enemySprite, bossSprite, itemSprite, answer: (i) => answer(i), givePower: (p, k) => givePower(p, k), RUN, newGame: (lv, r, o) => { load(); return newGame(lv, r, o); }, step: () => step(), render: () => render(), menQ, get G() { return G; }, set G(v) { G = v; }, KEYS, TOUCH, cfg: (c) => { CFG = Object.assign({}, CFG, c); load(); } } };
})();

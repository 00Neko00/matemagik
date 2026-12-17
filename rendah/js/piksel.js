/* MateMagik — 🐾 Geng Haiwan Piksel: a 2D pixel platformer (adventure + "Kancil Kilat" speed levels) with maths built in.
   All art is drawn in code (no image files), every character is our own.
   - 6 animals, each with its own power, and 7 skins each; unlocked with coins earned in the game.
   - 5 Malaysian worlds (Kampung, Hutan Hujan, Gua Batu Kapur, Pantai, Bandar), each: 2 levels, a speed level and a boss.
   - Maths: "?" blocks, number gates, answer rings and the boss are beaten by touching the bubble with the right answer.
   - 1 player, 2–4 players on one screen (keyboard / gamepads), or an online race by room code (each on their own device).
   Used by Tahun 1–6 (questions from the curriculum) and Menengah (built-in Form 1–5 generator). */
(function () {
  'use strict';
  const L = (a, b) => (window.L ? window.L(a, b) : a);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TS = 16, VH = 15; // tile size (px) and level height (tiles)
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
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(SKEY()) || 'null'); } catch (e) { /* */ }
    SAVE = Object.assign({ coins: 0, own: { kucing: ['oren'] }, sel: { a: 'kucing', k: 'oren' }, lv: {}, music: true, party: [] }, s || {});
  }
  function save() { try { localStorage.setItem(SKEY(), JSON.stringify(SAVE)); } catch (e) { /* */ } }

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
    const bob = fr === 2 ? -1 : 0, air = fr === 3 || fr === 4;
    const leg = shade(main, -0.22), pink = '#ff8fb1', eye = '#1d1726';
    const points = has('points'), tail = points ? dark : main;
    // body + head geometry
    let hx = 10.5, hy = 6.6 + bob, bx = 8.5, by = 12.2 + bob;
    if (s === 'kancil') { hx = 12; hy = 5.8 + bob; bx = 8; by = 10.8 + bob; }
    if (s === 'bird') { hx = 11; hy = 6 + bob; bx = 8.5; by = 11 + bob; }
    // legs
    if (s === 'kancil') {
      const L1 = fr === 1 ? [4, 12] : fr === 2 ? [6, 10] : air ? [4, 12] : [5, 11];
      L1.forEach((lx, i) => { rect(lx, 13 + bob, 1, air ? 3 : 4, leg); rect(lx + 1, 13 + bob, 1, air ? 3 : 4, i ? leg : shade(leg, -0.15)); });
    } else if (s === 'bird') {
      const fy = air ? 15 : 16; rect(7, 14 + bob, 1, fy - 14, '#f0a020'); rect(10, 14 + bob, 1, fy - 14, '#f0a020'); set(6, fy, '#f0a020'); set(11, fy, '#f0a020');
    } else {
      const pos = fr === 1 ? [4, 11] : fr === 2 ? [6, 9] : air ? [4, 11] : [5, 10];
      pos.forEach((lx) => rect(lx, 14 + (air ? -1 : 0), 2, air ? 2 : 3, points ? dark : leg));
    }
    // tail
    if (s === 'cat' || s === 'tiger') { const tt = fr === 1 ? [[3, 12], [2, 11], [2, 10], [2, 9], [3, 8]] : [[3, 12], [2, 11], [1, 10], [1, 9], [2, 8]]; tt.forEach(([x, y], i) => set(x, y + bob, s === 'tiger' && i % 2 ? dark : tail)); }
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
    if (s === 'rabbit') { const fl = air ? 1 : 0; rect(hx - 3, hy - 8 + fl, 2, 5, main); rect(hx + 1, hy - 8 + fl, 2, 5, main); set(hx - 2, hy - 6 + fl, pink); set(hx - 2, hy - 5 + fl, pink); set(hx + 2, hy - 6 + fl, pink); set(hx + 2, hy - 5 + fl, pink); }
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
      rect(hx + 1, hy - 1, 1, 2, eye); set(hx + 2, hy - 1, '#ffffff');
    } else if (s === 'kancil') {
      ell(hx + 2.6, hy + 0.9, 1.9, 1.2, light); set(hx + 4, hy + 0.5, eye); rect(hx + 0, hy - 1, 1, 2, eye);
      rect(9, 9 + bob, 1, 2, light); rect(11, 9 + bob, 1, 2, light); // white throat stripes
    } else {
      const muz = points ? dark : light;
      ell(hx + 1.3, hy + 1.6, 2.3, 1.4, muz);
      set(hx + 1, hy + 1, s === 'bear' ? eye : pink);
      rect(hx - 1, hy - 1, 1, 2, eye); rect(hx + 3, hy - 1, 1, 2, eye);
      if (s !== 'bear') { set(hx - 3, hy + 1, '#ffb3c7'); set(hx + 5, hy + 1, '#ffb3c7'); }
    }
    // patterns
    if (has('tabby')) { set(hx - 1, hy - 3, dark); set(hx + 1, hy - 3, dark); set(hx + 3, hy - 3, dark); set(6, 10 + bob, dark); set(8, 9 + bob, dark); set(10, 10 + bob, dark); }
    if (has('stripes')) { set(hx, hy - 3, dark); set(hx + 2, hy - 3, dark); set(hx - 2, hy - 2, dark); set(hx - 4, hy, dark); [6, 8, 10].forEach((x) => { set(x, 10 + bob, dark); set(x, 11 + bob, dark); }); }
    if (has('calico')) { ell(6, 11 + bob, 1.6, 1.3, '#e08a3a'); ell(8.5, 5.5 + bob, 1.7, 1.2, '#2b2b2b'); ell(12.5, 4.5 + bob, 1.2, 1, '#e08a3a'); }
    if (has('sunbear')) { rect(9, 10 + bob, 3, 1, '#f2c94c'); set(8, 11 + bob, '#f2c94c'); set(12, 11 + bob, '#f2c94c'); ell(hx + 1.3, hy + 1.6, 2.3, 1.4, '#c9a27a'); set(hx + 1, hy + 1, eye); }
    // accessories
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

  // ---------------- worlds / themes ----------------
  const WORLDS = [
    { id: 1, ms: 'Kampung Ceria', en: 'Happy Village', sky: ['#8fd3ff', '#e0f4ff'], grass: '#5cc04e', dirt: '#a86a3c', dirt2: '#8a542d', far: '#9ad07f', near: '#6fbf5c', deco: 'kampung', boss: '#e5484d', enemies: ['siput', 'katak'] },
    { id: 2, ms: 'Hutan Hujan', en: 'Rainforest', sky: ['#5fb894', '#cdf0dc'], grass: '#2f9e44', dirt: '#6b4a2b', dirt2: '#523820', far: '#3f8f5e', near: '#2b7346', deco: 'hutan', boss: '#7c5cff', enemies: ['katak', 'siput', 'landak'] },
    { id: 3, ms: 'Gua Batu Kapur', en: 'Limestone Cave', sky: ['#2b2540', '#54467a'], grass: '#b9b4d6', dirt: '#7d7a99', dirt2: '#65627f', far: '#3d3560', near: '#4a416f', deco: 'gua', boss: '#2fb5c9', enemies: ['kelawar', 'landak', 'siput'] },
    { id: 4, ms: 'Pantai & Pulau', en: 'Beach & Islands', sky: ['#7fd4ff', '#ffeab8'], grass: '#f6d58a', dirt: '#e2b86a', dirt2: '#c99c4c', far: '#4fb3e0', near: '#3aa06b', deco: 'pantai', boss: '#ff7a2e', enemies: ['ketam', 'katak', 'landak'] },
    { id: 5, ms: 'Bandar Menara', en: 'Tower City', sky: ['#ffb07a', '#7c5cff'], grass: '#c7ced8', dirt: '#9aa4b1', dirt2: '#7f8995', far: '#5b4a9e', near: '#433680', deco: 'bandar', boss: '#ffd23f', enemies: ['kelawar', 'ketam', 'landak', 'katak'] },
  ];
  const LEVELS = []; // key, world, kind
  WORLDS.forEach((w) => { [['1', 'normal'], ['2', 'normal'], ['s', 'speed'], ['b', 'boss']].forEach(([k, kind]) => LEVELS.push({ key: w.id + '-' + k, w: w.id, kind })); });
  const levelName = (lv) => { const w = WORLDS[lv.w - 1]; return `${L(w.ms, w.en)} · ${lv.kind === 'speed' ? '⚡ ' + L('Kancil Kilat', 'Kancil Kilat') : lv.kind === 'boss' ? '👑 ' + L('Bos', 'Boss') : L('Peringkat ', 'Level ') + lv.key.split('-')[1]}`; };
  const unlocked = (key) => { const i = LEVELS.findIndex((l) => l.key === key); return i <= 0 || !!(SAVE.lv[LEVELS[i - 1].key] && SAVE.lv[LEVELS[i - 1].key].done); };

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
    const w = WORLDS[lv.w - 1], R = rng(hash(lv.key + '|piksel-v1')), pick = (a) => a[(R() * a.length) | 0];
    const W = 460, T = []; for (let y = 0; y < VH; y++) T.push(new Array(W).fill('.'));
    const ents = []; let x = 0, g = 12;
    const put = (cx, cy, ch) => { if (cx >= 0 && cx < W && cy >= 0 && cy < VH) T[cy][cx] = ch; };
    const ground = (n, gy = g) => { for (let i = 0; i < n && x < W; i++, x++) for (let y = gy; y < VH; y++) T[y][x] = '#'; };
    const diff = lv.w + (lv.key.endsWith('-2') ? 1 : 0);
    const enemy = (cx, cy) => ents.push({ t: 'enemy', k: pick(w.enemies), x: cx, y: cy });
    const finish = () => { const x0 = x; ground(16); for (let y = g - 9; y < g; y++) put(x0 + 8, y, 'F'); ents.push({ t: 'flag', x: x0 + 8, g }); };
    if (lv.kind === 'boss') {
      for (let y = 0; y < VH; y++) { T[y][0] = '#'; T[y][37] = '#'; }
      x = 1; ground(36); for (let y = 0; y < 2; y++) for (let i = 0; i < 38; i++) T[y][i] = '#';
      put(9, g - 4, '='); put(10, g - 4, '='); put(27, g - 4, '='); put(28, g - 4, '=');
      ents.push({ t: 'boss', x: 26, g, tint: w.boss }); ents.push({ t: 'start', x: 3, g });
      return { w, lv, T, W: 38, ents, g };
    }
    ents.push({ t: 'start', x: 2, g });
    ground(10);
    if (lv.kind === 'speed') {
      const sec = {
        run: () => { const x0 = x, n = 12 + ((R() * 8) | 0); ground(n); for (let i = 2; i < n - 2; i += 1) put(x0 + i, g - 2, 'C'); put(x0 + 3, g - 1, '>'); },
        gap: () => { ground(3); put(x - 2, g - 1, '>'); const x0 = x; x += 4; for (let i = 0; i < 4; i++) put(x0 + i, g - 4, 'C'); ground(4); },
        up: () => { for (let s = 0; s < 3; s++) { g = clamp(g - 1, 8, 12); ground(4); } for (let i = 0; i < 6; i++) put(x - 6 + i, g - 2, 'C'); },
        down: () => { for (let s = 0; s < 3; s++) { g = clamp(g + 1, 8, 12); ground(3); } },
        spring: () => { ground(3); put(x - 2, g - 1, 'P'); const x0 = x; ground(10); for (let i = 0; i < 8; i++) put(x0 + i, g - 8, 'C'); },
        rings: () => { const x0 = x; ground(26); ents.push({ t: 'rings', x: x0 + 10, g }); put(x0 + 22, g - 1, '>'); },
        crabs: () => { const x0 = x; ground(14); enemy(x0 + 7, g - 1); put(x0 + 2, g - 1, '>'); },
      };
      const order = ['run', 'rings', 'up', 'gap', 'run', 'spring', 'down', 'crabs', 'rings', 'gap', 'run', 'up', 'spring', 'down', 'gap', 'rings', 'run', 'crabs', 'gap', 'run'];
      order.forEach((k, i) => { sec[k](); if (i === 9) { put(x - 4, g - 1, 'K'); ents.push({ t: 'cp', x: x - 4, g }); } });
      finish(); return { w, lv, T, W: x + 2, ents, g };
    }
    const sec = {
      flat: () => { const x0 = x, n = 5 + ((R() * 5) | 0); ground(n); if (R() < 0.5) for (let i = 1; i < n - 1; i++) put(x0 + i, g - 2, 'C'); if (R() < 0.35 + diff * 0.07) enemy(x0 + n - 2, g - 1); },
      step: () => { g = clamp(g + (R() < 0.5 ? -1 : 1) * (1 + ((R() * 2) | 0)), 8, 12); ground(4 + ((R() * 3) | 0)); },
      gap: () => { ground(2); const x0 = x, gw = 2 + ((R() * Math.min(3, diff)) | 0); x += gw; for (let i = 0; i < gw; i++) put(x0 + i, g - 3 - (i > 0 && i < gw - 1 ? 1 : 0), 'C'); ground(3); },
      plat: () => { ground(2); const x0 = x, gw = 6; x += gw; for (let i = 1; i < gw - 1; i++) put(x0 + i, g - 3, '='); put(x0 + 2, g - 5, 'C'); put(x0 + 3, g - 5, 'C'); ground(3); },
      quiz: () => { const x0 = x; ground(12); put(x0 + 6, g - 4, '?'); },
      gate: () => { const x0 = x; ground(15); for (let y = 0; y < g; y++) put(x0 + 13, y, 'G'); ents.push({ t: 'gate', x: x0 + 13, from: x0, g }); },
      enemies: () => { const x0 = x, n = 9 + ((R() * 4) | 0); ground(n); const k = 1 + (diff > 2 ? 1 : 0) + (R() < 0.3 ? 1 : 0); for (let i = 0; i < k; i++) enemy(x0 + 3 + i * 3, g - 1); },
      spikes: () => { const x0 = x; ground(9); put(x0 + 3, g - 1, '^'); put(x0 + 4, g - 1, '^'); if (diff > 2) put(x0 + 6, g - 1, '^'); for (let i = 2; i < 7; i++) put(x0 + i, g - 4, 'C'); },
      spring: () => { ground(3); put(x - 2, g - 1, 'P'); const hg = clamp(g - 5, 5, 9), x0 = x; ground(6, hg); for (let i = 1; i < 5; i++) put(x0 + i, hg - 2, 'C'); ground(2); },
      mplat: () => { ground(2); const x0 = x; x += 8; ents.push({ t: 'mplat', x: x0 + 1, y: g - 2, w: 3, range: 3 }); ground(3); },
      bricks: () => { const x0 = x; ground(10); for (let i = 3; i < 8; i++) { put(x0 + i, g - 4, 'B'); put(x0 + i, g - 5, 'C'); } },
      pillars: () => { const x0 = x; ground(10); const h = 2 + ((R() * 2) | 0); for (let y = g - h; y < g; y++) { put(x0 + 3, y, '#'); put(x0 + 4, y, '#'); } put(x0 + 3, g - h - 1, 'C'); put(x0 + 4, g - h - 1, 'C'); },
    };
    const pool = ['flat', 'step', 'gap', 'plat', 'enemies', 'spikes', 'bricks', 'pillars', 'mplat', 'spring', 'gap', 'enemies'];
    const plan = []; for (let i = 0; i < 13; i++) plan.push(pick(pool));
    plan.splice(2, 0, 'quiz'); plan.splice(7, 0, 'gate'); plan.splice(11, 0, 'quiz');
    plan.forEach((k, i) => { sec[k](); if (i === 8) { const x0 = x; ground(3); put(x0 + 1, g - 1, 'K'); ents.push({ t: 'cp', x: x0 + 1, g }); } });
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
  const SND = {
    jump: () => beep(330, 700, 0.13, 'square', 0.04), djump: () => beep(500, 1000, 0.12, 'square', 0.04),
    coin: () => { beep(988, 988, 0.05, 'square', 0.035); beep(1319, 1319, 0.12, 'square', 0.035, 0.05); },
    stomp: () => beep(320, 80, 0.12, 'triangle', 0.1), hurt: () => beep(420, 110, 0.32, 'sawtooth', 0.045),
    pop: () => beep(500, 950, 0.09, 'sine', 0.07), brick: () => beep(170, 50, 0.16, 'square', 0.07),
    right: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, f, 0.12, 'square', 0.04, i * 0.07)),
    wrong: () => { beep(240, 200, 0.12, 'square', 0.04); beep(180, 150, 0.2, 'square', 0.04, 0.12); },
    boost: () => beep(180, 1300, 0.35, 'sawtooth', 0.035), spring: () => beep(200, 950, 0.25, 'triangle', 0.08),
    power: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, f, 0.08, 'triangle', 0.06, i * 0.05)),
    boss: () => { beep(90, 40, 0.5, 'sawtooth', 0.08); beep(1600, 200, 0.3, 'square', 0.03, 0.05); },
    flag: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => beep(f, f, 0.14, 'square', 0.045, i * 0.11)),
    cp: () => [659, 880].forEach((f, i) => beep(f, f, 0.1, 'triangle', 0.06, i * 0.08)),
  };
  // background loop: bass + melody, a different key per world
  function music(on, wid = 1) {
    if (MUS) { clearInterval(MUS.t); MUS = null; }
    if (!on || !SAVE.music) return; const a = ac(); if (!a) return;
    const root = [60, 57, 55, 62, 59][(wid - 1) % 5], scale = [0, 2, 4, 7, 9, 12, 14, 16];
    const mel = [0, 2, 4, 2, 5, 4, 2, 0, 3, 4, 5, 7, 5, 4, 2, 1], bass = [0, 0, 5, 5, 3, 3, 4, 4];
    const hz = (n) => 440 * Math.pow(2, (n - 69) / 12); let step = 0;
    MUS = { t: setInterval(() => {
      if (!G || G.paused || document.hidden) return;
      const m = mel[step % 16], b = bass[(step >> 1) % 8];
      if (step % 2 === 0) beep(hz(root - 12 + scale[b]), hz(root - 12 + scale[b]), 0.18, 'triangle', 0.05);
      if (m >= 0 && (step % 4 !== 3)) beep(hz(root + scale[m]), hz(root + scale[m]), 0.12, 'square', 0.018);
      step++;
    }, 170) };
  }

  // ---------------- game state ----------------
  let G = null;
  const SOLID = new Set(['#', 'B', '?', 'U', 'G']);
  const PCOL = ['#ff5d6c', '#4c8dff', '#2fbf71', '#ffb02e'];
  const BCOL = ['#ff5d6c', '#4c8dff', '#2fbf71'];
  function newGame(lv, roster, opt = {}) {
    const map = buildLevel(lv), T = map.T.map((r) => r.slice(0, map.W));
    const st = map.ents.find((e) => e.t === 'start');
    G = { lv, map, T, W: map.W, w: map.w, tiles: tileset(map.w), bg: backgrounds(map.w), players: [], enemies: [], plats: [], gates: [], rings: [], parts: [],
      bubbles: [], quiz: null, time: 0, cam: 0, shake: 0, paused: false, done: 0, msg: '', msgT: 0, speed: lv.kind === 'speed', online: opt.online || null, ghosts: {},
      stats: { coins: 0, qAll: 0, qOk: 0, first: 0 }, coinsTotal: 0, cp: { x: st.x * TS, y: (st.g - 2) * TS }, flagX: 0, boss: null, startAt: opt.startAt || 0, springT: {} };
    for (let y = 0; y < VH; y++) for (let x = 0; x < G.W; x++) if (T[y][x] === 'C') G.coinsTotal++;
    map.ents.forEach((e) => {
      if (e.t === 'enemy') G.enemies.push({ k: e.k, x: e.x * TS + 1, y: e.y * TS + 4, vx: e.k === 'ketam' ? -0.8 : -0.4, vy: 0, w: 14, h: 12, dir: -1, alive: 1, t: (e.x * 7) % 90, y0: e.y * TS - 24, dead: 0 });
      if (e.t === 'mplat') G.plats.push({ x0: e.x * TS, x: e.x * TS, y: e.y * TS, w: e.w * TS, range: e.range * TS, dx: 0 });
      if (e.t === 'gate') G.gates.push({ x: e.x, from: e.from, g: e.g, open: 0 });
      if (e.t === 'rings') G.rings.push({ x: e.x, g: e.g, used: 0 });
      if (e.t === 'flag') G.flagX = e.x * TS;
      if (e.t === 'cp') e.hit = 0;
      if (e.t === 'boss') G.boss = { x: e.x * TS, y: (e.g - 3) * TS, vx: -0.7, vy: 0, w: 48, h: 40, hp: 3, hurt: 0, t: 0, cool: 120, tint: e.tint, g: e.g, gone: 0 };
    });
    G.cps = map.ents.filter((e) => e.t === 'cp');
    roster.forEach((r, i) => G.players.push({ i, an: AN[r.a] || ANIMALS[0], a: r.a, k: r.k, name: r.name || 'P' + (i + 1), ctrl: r.ctrl, pad: r.pad,
      x: st.x * TS + i * 14, y: (st.g - 2) * TS, vx: 0, vy: 0, w: 10, h: 14, face: 1, on: 0, coy: 0, buf: 0, jumps: 0, hearts: 3, inv: 0, power: '', pt: 0,
      boost: 0, coins: 0, fin: 0, land: 0, pound: 0, pj: 0, pd: 0, plat: null, fall: 0 }));
    return G;
  }
  const tAt = (cx, cy) => (cy < 0 ? '.' : cy >= VH || cx < 0 || cx >= G.W ? (cx < 0 ? '#' : '.') : G.T[cy][cx]);
  const solid = (cx, cy) => SOLID.has(tAt(cx, cy));
  function say(m, t = 150) { G.msg = m; G.msgT = t; }
  function puff(x, y, col, n = 6, sp = 1.5) { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: (Math.random() - 0.5) * sp * 2, vy: -Math.random() * sp * 1.6, life: 30 + Math.random() * 20, col, s: 2 }); }

  // ---- quizzes: bubbles with A/B/C; touch the right one ----
  function startQuiz(kind, spots, onRight, onMiss) {
    if (G.quiz) return false;
    const q = newQuestion(); G.stats.qAll++;
    G.quiz = { kind, q, wrong: 0, onRight, onMiss, t: G.time };
    G.bubbles = spots.map((s, i) => ({ x: s.x, y: s.y, r: s.r || 11, i, dead: 0 }));
    SND.pop(); qHud(); return true;
  }
  function endQuiz() { G.quiz = null; G.bubbles = []; qHud(); }
  function choose(b, p) {
    const Q = G.quiz; if (!Q || b.dead) return;
    if (b.i === Q.q.ans) {
      G.stats.qOk++; if (!Q.wrong) G.stats.first++;
      SND.right(); for (let k = 0; k < 18; k++) puff(b.x, b.y, ['#ffd23f', '#ff5dd8', '#7fe7ff', '#a6ff7e'][k % 4], 1, 2.4);
      const fn = Q.onRight, first = !Q.wrong; endQuiz(); fn(first, p);
      say(first ? '✨ ' + L('Betul!', 'Correct!') : '👍 ' + L('Betul — cuba lagi berjaya!', 'Correct — nice retry!'), 90);
    } else {
      b.dead = 1; Q.wrong++; SND.wrong(); puff(b.x, b.y, '#9aa0ab', 8, 1.6); if (p) { p.vx *= 0.3; if (G.speed) p.boost = 0; }
      say('🤔 ' + L('Belum tepat, cuba bulatan lain!', 'Not quite — try another bubble!'), 120); qHud();
    }
  }
  function missQuiz() { const Q = G.quiz; if (!Q) return; const fn = Q.onMiss; say('💡 ' + L('Jawapan: ', 'Answer: ') + String.fromCharCode(65 + Q.q.ans), 180); endQuiz(); fn && fn(); }
  function powerUp(p) { const k = ['star', 'kasut', 'heart'][ri(0, 2)]; if (k === 'heart') { p.hearts = Math.min(5, p.hearts + 1); say('❤️ ' + L('Nyawa tambahan!', 'Extra heart!')); } else { p.power = k; p.pt = 480; say(k === 'star' ? '⭐ ' + L('Perisai Bintang!', 'Star Shield!') : '👟 ' + L('Kasut Pantas!', 'Speed Shoes!')); } SND.power(); }
  function addCoins(p, n) { if (p) p.coins += n; G.stats.coins += n; }

  function hitBlock(cx, cy, p) {
    const ch = tAt(cx, cy);
    if (ch === 'B') { G.T[cy][cx] = '.'; SND.brick(); for (let k = 0; k < 8; k++) G.parts.push({ x: cx * TS + 8, y: cy * TS + 8, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 3, life: 50, col: '#c8643b', s: 3, g: 1 }); hitEnemiesAbove(cx, cy); return; }
    if (ch !== '?') return;
    const ok = startQuiz('block', [-4, 0, 4].map((dx) => ({ x: (cx + dx) * TS + 8, y: (cy + 1) * TS + 8 })), (first, who) => { addCoins(who || p, first ? 5 : 3); if (first) powerUp(who || p); },
      () => {});
    if (ok) { G.T[cy][cx] = 'U'; G.parts.push({ x: cx * TS + 4, y: cy * TS - 4, vx: 0, vy: -1.5, life: 30, col: '#ffd23f', s: 6 }); }
    else { say('❓ ' + L('Jawab soalan yang ada dahulu!', 'Answer the current question first!'), 90); }
  }
  function hitEnemiesAbove(cx, cy) { G.enemies.forEach((e) => { if (e.alive && Math.abs(e.x + 7 - (cx * TS + 8)) < 14 && Math.abs(e.y + e.h - cy * TS) < 6) kill(e); }); }
  function kill(e) { e.alive = 0; e.dead = 40; SND.stomp(); puff(e.x + 7, e.y + 6, '#ffffff', 6, 1.4); }
  function hurt(p) {
    if (p.inv > 0 || p.power === 'star' || p.fin) return;
    p.hearts--; p.inv = 100; p.vy = -4; p.vx = -p.face * 2; SND.hurt(); G.shake = 6;
    if (p.hearts <= 0) respawn(p, true);
  }
  function respawn(p, ko) {
    const lead = G.players.filter((q) => q !== p && !q.fin && q.fall <= 0).sort((a, b) => b.x - a.x)[0];
    if (lead && !G.online && G.players.length > 1) { p.x = lead.x - 20; p.y = lead.y - 40; } else { p.x = G.cp.x; p.y = G.cp.y; }
    p.vx = p.vy = 0; p.inv = 120; p.fall = 0; p.boost = 0;
    if (ko) { p.hearts = 3; const lose = Math.min(p.coins, 10); p.coins -= lose; G.stats.coins = Math.max(0, G.stats.coins - lose); say('💫 ' + L('Cuba lagi dari bendera!', 'Back to the checkpoint!'), 100); }
  }

  // ---------------- input: keyboard (up to 4 sets), gamepads, touch ----------------
  const KEYS = new Set(), TOUCH = { l: 0, r: 0, j: 0, d: 0 };
  const KMAP = [{ l: ['ArrowLeft'], r: ['ArrowRight'], j: ['ArrowUp'], d: ['ArrowDown'] }, { l: ['KeyA'], r: ['KeyD'], j: ['KeyW'], d: ['KeyS'] }, { l: ['KeyJ'], r: ['KeyL'], j: ['KeyI'], d: ['KeyK'] }, { l: ['Numpad4'], r: ['Numpad6'], j: ['Numpad8'], d: ['Numpad5'] }];
  const SOLO = { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], j: ['ArrowUp', 'KeyW', 'Space', 'KeyZ'], d: ['ArrowDown', 'KeyS'] };
  const KLABEL = [L('Anak panah ← → ↑ ↓', 'Arrows ← → ↑ ↓'), 'W A S D', 'I J K L', L('Numpad 8 4 6 5', 'Numpad 8 4 6 5')];
  function readInput(p) {
    const m = p.ctrl === 'solo' ? SOLO : KMAP[p.ctrl] || SOLO, any = (arr) => arr.some((k) => KEYS.has(k));
    const s = { l: any(m.l), r: any(m.r), j: any(m.j), d: any(m.d) };
    if (p.ctrl === 'solo' || p.i === 0) { s.l = s.l || !!TOUCH.l; s.r = s.r || !!TOUCH.r; s.j = s.j || !!TOUCH.j; s.d = s.d || !!TOUCH.d; }
    let pads = []; try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* */ }
    const gp = p.ctrl === 'solo' ? pads.find(Boolean) : pads[p.i];
    if (gp) { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, b = (n) => gp.buttons[n] && gp.buttons[n].pressed; s.l = s.l || ax < -0.4 || b(14); s.r = s.r || ax > 0.4 || b(15); s.j = s.j || b(0) || b(12); s.d = s.d || ay > 0.6 || b(13); }
    return s;
  }

  // ---------------- update ----------------
  function stepPlayer(p) {
    const an = p.an;
    if (p.inv > 0) p.inv--; if (p.land > 0) p.land--;
    if (p.pt > 0 && --p.pt === 0) p.power = '';
    if (p.fin) { p.vx *= 0.9; if (p.on && G.time % 40 === 0) p.vy = -4; } else {
      const inp = readInput(p), jE = inp.j && !p.pj, dE = inp.d && !p.pd; p.pj = inp.j; p.pd = inp.d;
      const sp = an.spd * (G.speed ? 1.5 : 1) * (p.power === 'kasut' ? 1.35 : 1);
      let maxV = 2.3 * sp; if (p.boost > 0) { p.boost--; maxV = Math.max(maxV, 7.2); }
      const acc = (p.on ? 0.3 : 0.2) * (G.speed ? 1.2 : 1);
      if (inp.r && !inp.l) { p.vx = Math.min(p.vx + acc * (p.vx < 0 ? 2 : 1), maxV); p.face = 1; }
      else if (inp.l && !inp.r) { p.vx = Math.max(p.vx - acc * (p.vx > 0 ? 2 : 1), -maxV); p.face = -1; }
      else if (p.boost > 0) p.vx = Math.max(p.vx, 5); else { p.vx *= p.on ? 0.78 : 0.95; if (Math.abs(p.vx) < 0.05) p.vx = 0; }
      if (jE) p.buf = 7; else if (p.buf > 0) p.buf--;
      if (p.on) { p.coy = 7; p.jumps = 0; } else if (p.coy > 0) p.coy--;
      if (p.buf > 0 && p.coy > 0) { p.vy = -7.4 * an.jmp; p.coy = 0; p.buf = 0; p.jumps = 1; p.on = 0; SND.jump(); puff(p.x + 5, p.y + 14, '#ffffff', 4, 0.8); }
      else if (jE && !p.on && an.pw === 'double' && p.jumps < 2) { p.vy = -6.6; p.jumps = 2; p.buf = 0; SND.djump(); puff(p.x + 5, p.y + 12, '#fff6c8', 6, 1.2); }
      if (!inp.j && p.vy < -3 && !p.spring) p.vy = -3;
      p.glide = an.pw === 'glide' && inp.j && p.vy > 0.7 && !p.on;
      if (an.pw === 'pound' && dE && !p.on && !p.pound) { p.pound = 1; p.vy = 8.5; p.vx = 0; SND.boost(); }
    }
    p.vy += 0.42; if (p.glide) p.vy = Math.min(p.vy, 0.7); if (p.vy > 8.5) p.vy = 8.5; if (p.vy >= 0) p.spring = 0;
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
    // tiles touched: coins, springs, boosts, spikes, checkpoints
    const tx0 = Math.floor(p.x / TS), tx1 = Math.floor((p.x + p.w - 0.01) / TS), ty0 = Math.floor(p.y / TS), ty1 = Math.floor((p.y + p.h - 0.01) / TS);
    for (let cy = ty0; cy <= ty1; cy++) for (let cx = tx0; cx <= tx1; cx++) {
      const ch = tAt(cx, cy);
      if (ch === 'C') { G.T[cy][cx] = '.'; addCoins(p, 1); SND.coin(); G.parts.push({ x: cx * TS + 8, y: cy * TS + 6, vx: 0, vy: -1.2, life: 18, col: '#fff2b0', s: 3 }); }
      else if (ch === 'P' && p.vy >= 0 && p.y + p.h > cy * TS + 6) { p.vy = -11.6; p.spring = 1; p.jumps = 1; G.springT[cx] = G.time; SND.spring(); }
      else if (ch === '>' && !p.fin) { if (p.boost < 30) SND.boost(); p.boost = 70; p.vx = 7.2; p.face = 1; }
      else if (ch === '^' && p.y + p.h > cy * TS + 8) hurt(p);
      else if (ch === 'K') { G.T[cy][cx] = 'k'; G.cp = { x: cx * TS, y: (cy - 1) * TS }; SND.cp(); say('🚩 ' + L('Bendera semakan!', 'Checkpoint!'), 90); }
    }
    if (G.flagX && !p.fin && p.x + p.w >= G.flagX) finishPlayer(p);
    if (p.y > VH * TS + 24) { p.hearts--; SND.hurt(); respawn(p, p.hearts <= 0); }
  }
  function landing(p, wasOn) {
    if (!wasOn && p.vy > 3.5) p.land = 6;
    if (p.pound) {
      p.pound = 0; G.shake = 9; SND.brick(); const cy = Math.floor((p.y + p.h + 2) / TS);
      for (let cx = Math.floor(p.x / TS) - 1; cx <= Math.floor((p.x + p.w) / TS) + 1; cx++) if (tAt(cx, cy) === 'B') hitBlock(cx, cy, p);
      G.enemies.forEach((e) => { if (e.alive && Math.abs(e.x - p.x) < 48 && Math.abs(e.y - p.y) < 24) kill(e); });
      puff(p.x + 5, p.y + p.h, '#e8dcc8', 12, 2);
    }
    p.vy = 0; p.on = 1; p.spring = 0;
  }
  function finishPlayer(p) {
    p.fin = G.time; p.rank = G.players.filter((q) => q.fin).length; SND.flag(); addCoins(p, 0);
    for (let k = 0; k < 24; k++) puff(G.flagX, p.y, PCOL[k % 4], 1, 3);
    say('🏁 ' + (G.players.length > 1 ? `${p.name} ${L('sampai!', 'finished!')}` : L('Berjaya!', 'Level clear!')), 140);
    if (G.online) G.online.finish(p);
  }
  function stepEnemies() {
    G.enemies.forEach((e) => {
      if (!e.alive) { if (e.dead > 0) e.dead--; return; }
      if (Math.abs(e.x - (G.cam + G.vw / 2)) > G.vw * 1.2) return; // asleep off-screen
      e.t++;
      if (e.k === 'kelawar') { e.x += e.vx * 1.4; e.y = e.y0 + Math.sin(e.t * 0.05) * 22; if (e.t % 200 === 0) e.vx = -e.vx; e.dir = e.vx < 0 ? -1 : 1; }
      else {
        if (e.k === 'katak') { if (e.on && e.t % 100 === 0) { e.vy = -5.5; e.vx = e.dir * 1.3; } else if (e.on) e.vx = 0; }
        e.vy = Math.min(e.vy + 0.4, 7); e.x += e.vx;
        const cyM = Math.floor((e.y + e.h / 2) / TS), front = e.vx > 0 ? Math.floor((e.x + e.w) / TS) : Math.floor(e.x / TS);
        if (e.vx && solid(front, cyM)) { e.x -= e.vx; e.vx = -e.vx; }
        if (e.on && e.k !== 'katak' && e.vx) { const below = Math.floor((e.y + e.h + 2) / TS), ahead = e.vx > 0 ? Math.floor((e.x + e.w + 1) / TS) : Math.floor((e.x - 1) / TS); if (!solid(ahead, below) && tAt(ahead, below) !== '=') e.vx = -e.vx; }
        if (e.vx) e.dir = e.vx < 0 ? -1 : 1;
        e.y += e.vy; e.on = 0; const by = Math.floor((e.y + e.h) / TS), xa = Math.floor((e.x + 2) / TS), xb = Math.floor((e.x + e.w - 2) / TS);
        if (e.vy >= 0 && (solid(xa, by) || solid(xb, by) || tAt(xa, by) === '=' || tAt(xb, by) === '=')) { e.y = by * TS - e.h; e.vy = 0; e.on = 1; if (e.k === 'katak' && !e.vx) e.vx = 0; }
        if (e.y > VH * TS) e.alive = 0;
      }
      G.players.forEach((p) => {
        if (p.fin || !e.alive) return;
        if (p.x < e.x + e.w && p.x + p.w > e.x && p.y < e.y + e.h && p.y + p.h > e.y) {
          if (p.power === 'star' || p.pound) { if (e.k !== 'landak' || p.power === 'star') { kill(e); addCoins(p, 1); return; } }
          const fromTop = p.vy > 0 && p.y + p.h - p.vy <= e.y + 6;
          if (fromTop && e.k !== 'landak') { kill(e); p.vy = p.an.pw === 'dash' ? -8.2 : -6.2; p.jumps = 1; addCoins(p, 1); }
          else hurt(p);
        }
      });
    });
  }
  function stepBoss() {
    const b = G.boss; if (!b || b.gone) return;
    b.t++; if (b.hurt > 0) b.hurt--;
    if (b.hurt < 30) { b.x += b.vx * (b.hp === 1 ? 1.6 : b.hp === 2 ? 1.25 : 1); }
    if (b.x < 11 * TS) { b.x = 11 * TS; b.vx = Math.abs(b.vx); } if (b.x > 34 * TS - b.w) { b.x = 34 * TS - b.w; b.vx = -Math.abs(b.vx); }
    if (b.on && b.t % 210 === 105) b.vy = -7;
    b.vy = Math.min(b.vy + 0.35, 8); b.y += b.vy; const floor = b.g * TS - b.h;
    if (b.y >= floor) { if (b.vy > 4) { G.shake = 8; puff(b.x + 24, floor + b.h, '#e8dcc8', 10, 2); } b.y = floor; b.vy = 0; b.on = 1; } else b.on = 0;
    G.players.forEach((p) => { if (!p.fin && p.x < b.x + b.w - 6 && p.x + p.w > b.x + 6 && p.y < b.y + b.h && p.y + p.h > b.y + 8) { hurt(p); p.vx = p.x < b.x + b.w / 2 ? -4 : 4; } });
    if (!G.quiz && b.hp > 0) {
      if (b.cool > 0) b.cool--;
      else startQuiz('boss', [{ x: 10 * TS, y: (b.g - 6) * TS + 8 }, { x: 19 * TS + 8, y: (b.g - 5) * TS + 8 }, { x: 28 * TS, y: (b.g - 6) * TS + 8 }], (first, p) => {
        b.hp--; b.hurt = 50; b.cool = 140; G.shake = 14; SND.boss(); G.bolt = { x: b.x + b.w / 2, t: 22 }; addCoins(p, 5);
        if (b.hp <= 0) { b.gone = 1; for (let k = 0; k < 40; k++) puff(b.x + 24, b.y + 20, [b.tint, '#ffd23f', '#ffffff'][k % 3], 1, 4); addCoins(p, 30); G.flagX = 34 * TS; for (let y = b.g - 8; y < b.g; y++) G.T[y][34] = 'F'; say('🏆 ' + L('Bos tewas! Lari ke bendera!', 'Boss beaten! Run to the flag!'), 220); SND.flag(); }
      });
    }
  }
  function triggers() {
    const live = G.players.filter((p) => !p.fin); if (!live.length) return;
    const lead = Math.max(...live.map((p) => p.x)), last = Math.min(...live.map((p) => p.x));
    G.gates.forEach((gt) => {
      if (gt.open || G.quiz || lead < (gt.from + 1) * TS) return;
      startQuiz('gate', [10, 6.5, 3].map((d) => ({ x: (gt.x - d) * TS, y: (gt.g - 3) * TS + 8 })), (first, p) => {
        gt.open = 1; for (let y = 0; y < gt.g; y++) if (G.T[y][gt.x] === 'G') { G.T[y][gt.x] = '.'; puff(gt.x * TS + 8, y * TS + 8, '#8d93a6', 2, 1.5); }
        addCoins(p, first ? 5 : 2); SND.brick(); say('🚪 ' + L('Pintu terbuka!', 'Gate open!'));
      });
    });
    G.rings.forEach((r) => {
      if (!r.used && !G.quiz && lead > (r.x - 16) * TS) {
        r.used = 1; startQuiz('ring', [0, 6, 12].map((d) => ({ x: (r.x + d) * TS + 8, y: (r.g - 3) * TS, r: 14 })), (first, p) => { G.players.forEach((q) => { if (!q.fin) { q.boost = 100; q.vx = 7.5; } }); addCoins(p, first ? 5 : 3); SND.boost(); }, () => {}); r.q = G.quiz;
      }
      if (r.q && G.quiz === r.q && last > (r.x + 15) * TS) missQuiz();
    });
    if (G.quiz && G.quiz.kind === 'block' && G.bubbles.length && last > Math.max(...G.bubbles.map((b) => b.x)) + 14 * TS) missQuiz();
  }
  function step() {
    G.time++; if (G.msgT > 0) G.msgT--; if (G.shake > 0) G.shake--; if (G.bolt && --G.bolt.t <= 0) G.bolt = null;
    const frozen = G.startAt && Date.now() < G.startAt;
    G.plats.forEach((pl) => { const nx = pl.x0 + Math.sin(G.time * 0.02) * pl.range; pl.dx = nx - pl.x; pl.x = nx; });
    if (!frozen) G.players.forEach(stepPlayer);
    stepEnemies(); stepBoss(); triggers();
    G.bubbles.forEach((b) => { if (b.dead) return; G.players.forEach((p) => { if (p.fin) return; const dx = p.x + p.w / 2 - b.x, dy = p.y + p.h / 2 - b.y, rr = b.r + 7; if (dx * dx + dy * dy < rr * rr) choose(b, p); }); });
    // camera follows the leader (or the only player)
    const live = G.players.filter((p) => !p.fin), lead = (live.length ? live : G.players).reduce((a, p) => (p.x > a.x ? p : a));
    const tx = clamp(lead.x - G.vw * 0.4, 0, Math.max(0, G.W * TS - G.vw)); G.cam += (tx - G.cam) * 0.12;
    G.parts = G.parts.filter((q) => { q.x += q.vx; q.y += q.vy; q.vy += q.g ? 0.25 : 0.05; return --q.life > 0; });
    Object.values(G.ghosts).forEach((g) => { g.x += (g.tx - g.x) * 0.2; g.y += (g.ty - g.y) * 0.2; });
    if (G.online && G.time % 15 === 0) G.online.send(G.players[0]);
    if (!G.done) {
      const fins = G.players.filter((p) => p.fin);
      if (fins.length === G.players.length || (fins.length && G.players.length > 1 && G.time - Math.min(...fins.map((p) => p.fin)) > 720)) { G.done = G.time; setTimeout(() => { if (G) results(); }, 1500); }
    }
  }

  // ---------------- render ----------------
  function render() {
    const c = G.ctx, VW = G.vw, H = VH * TS, T = G.tiles, w = G.w, t = G.time;
    const sx = G.shake ? (Math.random() - 0.5) * G.shake : 0, sy = G.shake ? (Math.random() - 0.5) * G.shake : 0;
    const cam = Math.round(G.cam);
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, w.sky[0]); gr.addColorStop(1, w.sky[1]); c.fillStyle = gr; c.fillRect(0, 0, VW, H);
    const layer = (img, f, drift = 0) => { const off = -(((cam * f + drift) % 512) + 512) % 512; for (let x = off; x < VW; x += 512) c.drawImage(img, Math.round(x), 0); };
    const look = G.bg.look;
    const c0 = Math.max(0, Math.floor(cam / TS) - 1), c1 = Math.min(G.W - 1, Math.ceil((cam + VW) / TS) + 1);
    skyFX(c, VW, H, t, w, look);
    layer(G.bg.mtn, 0.1); layer(G.bg.clouds, 0.06, t * 0.12); layer(G.bg.far, 0.28);
    if (look.shafts) shafts(c, VW, H, t);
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
      else if (ch === 'B') c.drawImage(T.brick, px, py);
      else if (ch === '?') c.drawImage(T.q[(t >> 3) % 4], px, py - (t % 60 < 4 ? 1 : 0));
      else if (ch === 'U') c.drawImage(T.used, px, py);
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
      if (!e.alive && !e.dead) return; const img = enemySprite(e.k, (t >> 4) % 2, e.k === 'ketam' ? '#e5484d' : '');
      c.save(); c.translate(Math.round(e.x + 7), Math.round(e.y + e.h)); if (e.dir > 0) c.scale(-1, 1); if (!e.alive) { c.scale(1, 0.35); c.globalAlpha = e.dead / 40; } c.drawImage(img, -8, -16); c.restore();
    });
    if (G.boss && !G.boss.gone) { const b = G.boss, img = bossSprite((t >> 4) % 2, b.tint, b.hurt > 0 && (t >> 2) % 2); c.save(); c.translate(Math.round(b.x + b.w / 2), Math.round(b.y + b.h)); if (b.vx > 0) c.scale(-1, 1); c.drawImage(img, -28, -48, 56, 48); c.restore();
      for (let i = 0; i < 3; i++) { c.fillStyle = i < b.hp ? '#ff5d6c' : 'rgba(0,0,0,.25)'; c.fillRect(Math.round(b.x) + 8 + i * 12, Math.round(b.y) - 10, 10, 5); } }
    if (G.bolt) { c.strokeStyle = '#fff6a8'; c.lineWidth = 3; c.beginPath(); let yy = 0, xx = G.bolt.x; c.moveTo(xx, 0); while (yy < G.boss.y + 20) { yy += 14; xx += (Math.random() - 0.5) * 16; c.lineTo(xx, yy); } c.stroke(); }
    // answer bubbles
    G.bubbles.forEach((b) => {
      const by = b.y + Math.sin((t + b.i * 20) / 12) * 2;
      c.globalAlpha = b.dead ? 0.25 : 1;
      if (G.quiz && G.quiz.kind === 'ring') { c.strokeStyle = BCOL[b.i]; c.lineWidth = 5; c.beginPath(); c.arc(b.x, by, b.r, 0, 7); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 1; c.beginPath(); c.arc(b.x, by, b.r + 3, 0, 7); c.stroke(); }
      else { c.fillStyle = BCOL[b.i]; c.beginPath(); c.arc(b.x, by, b.r, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(b.x - 4, by - 4, 3, 0, 7); c.fill(); }
      c.fillStyle = b.dead ? '#555' : (G.quiz && G.quiz.kind === 'ring' ? BCOL[b.i] : '#ffffff'); c.font = 'bold 11px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String.fromCharCode(65 + b.i), b.x, by + 1);
      c.globalAlpha = 1;
    });
    // online ghosts
    Object.values(G.ghosts).forEach((g) => { if (g.fin && g.done) return; c.globalAlpha = 0.5; const img = animalSprite(g.a, g.k, g.f || 0); c.save(); c.translate(Math.round(g.x + 5), Math.round(g.y + 14)); if (g.d < 0) c.scale(-1, 1); c.drawImage(img, -9, -17); c.restore(); c.globalAlpha = 0.85; tag(c, g.name, g.x + 5, g.y - 8, '#7c5cff'); c.globalAlpha = 1; });
    // players
    G.players.forEach((p) => {
      if (p.inv > 0 && (t >> 2) % 2 && !p.fin) return;
      const fr = p.pound || p.glide ? 4 : !p.on ? 3 : Math.abs(p.vx) > 0.3 ? 1 + ((t >> (Math.abs(p.vx) > 3 ? 2 : 3)) % 2) : 0;
      const img = animalSprite(p.a, p.k, fr === 4 ? 3 : fr);
      if (p.power === 'star') { c.fillStyle = `hsla(${(t * 12) % 360},100%,65%,.55)`; c.beginPath(); c.arc(p.x + 5, p.y + 7, 14, 0, 7); c.fill(); }
      if (p.boost > 0 && G.time % 3 === 0) G.parts.push({ x: p.x, y: p.y + 6 + Math.random() * 8, vx: -1, vy: 0, life: 12, col: '#7fe7ff', s: 2 });
      c.save(); c.translate(Math.round(p.x + 5), Math.round(p.y + 14));
      const sq = p.land > 0 ? 1 - p.land * 0.03 : 1; c.scale(p.face < 0 ? -1 / sq : 1 / sq, sq);
      c.drawImage(img, -9, -17); c.restore();
      if (G.players.length > 1) tag(c, 'P' + (p.i + 1), p.x + 5, p.y - 9, PCOL[p.i]);
    });
    G.parts.forEach((q) => { c.fillStyle = q.col; c.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); });
    c.restore();
    ambient(c, VW, H, t, look.amb, cam);
    if (G.startAt && Date.now() < G.startAt + 800) { const n = Math.ceil((G.startAt - Date.now()) / 1000); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, VW, H); c.fillStyle = '#fff'; c.font = 'bold 48px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n > 0 ? String(n) : L('MULA!', 'GO!'), VW / 2, H / 2); }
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

  // ---------------- screens ----------------
  let ROOT = null, SCREEN = 'menu', RAF = 0, LAST = 0, ACC = 0, SHOP = { a: 'kucing' }, LOCAL = { n: 2, lv: '1-1' }, RES = null, MAPF = '';
  const URLS = new Map();
  const spr = (a, k, fr = 0) => { const key = a + k + fr; if (!URLS.has(key)) URLS.set(key, animalSprite(a, k, fr).toDataURL()); return URLS.get(key); };
  const img = (a, k, fr, cls = '') => `<img class="pk-spr ${cls}" src="${spr(a, k, fr)}" alt="">`;
  const coinsChip = () => `<span class="pk-coins">🪙 <b>${SAVE.coins}</b></span>`;
  const owns = (a, k) => !!(SAVE.own[a] && (!k || SAVE.own[a].includes(k)));
  const combos = () => ANIMALS.flatMap((an) => (SAVE.own[an.id] || []).map((k) => ({ a: an.id, k })));
  const toast = (m) => { const t = ROOT && ROOT.querySelector('.pk-toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); };
  const top = (back) => `<div class="pk-top">${back ? `<button class="pk-ib" data-pk="${back}">◀</button>` : `<button class="pk-ib" data-pk="exit" title="${L('Keluar', 'Exit')}">✕</button>`}${coinsChip()}<button class="pk-ib" data-pk="music">${SAVE.music ? '🎵' : '🔇'}</button></div>`;

  function show(s) {
    SCREEN = s; if (!ROOT) return;
    if (s !== 'game') { music(false); }
    const H = { menu: vMenu, map: vMap, shop: vShop, local: vLocal, online: vOnline, game: vGame, result: vResult }[s] || vMenu;
    ROOT.innerHTML = H() + '<div class="pk-toast"></div>';
    if (s === 'game') setupGame();
  }
  function vMenu() {
    const sel = SAVE.sel, parade = combos().slice(0, 6);
    return `<div class="pk-scr pk-menu">${top()}
      <h1 class="pk-title"><span>GENG HAIWAN</span><b>PIKSEL</b></h1>
      <div class="pk-parade">${parade.map((c, i) => `<span style="--d:${i * 0.12}s">${img(c.a, c.k, 1 + (i % 2))}</span>`).join('')}</div>
      <div class="pk-hero">${img(sel.a, sel.k, 0, 'big')}<div><b>${esc(L(skinOf(sel.a, sel.k)[1], skinOf(sel.a, sel.k)[2]))}</b><small>✨ ${esc(L(AN[sel.a].pms, AN[sel.a].pen))}</small></div></div>
      <div class="pk-menubtns">
        <button class="pk-big c1" data-pk="map">▶ ${L('Pengembaraan', 'Adventure')}<small>${L('5 dunia Malaysia · bos di setiap dunia', '5 Malaysian worlds · a boss in each')}</small></button>
        <button class="pk-big c2" data-pk="speed">⚡ ${L('Kancil Kilat', 'Kancil Kilat')}<small>${L('Peringkat laju — lari melalui gelang jawapan!', 'Speed levels — dash through answer rings!')}</small></button>
        <button class="pk-big c3" data-pk="local">👥 ${L('Main Bersama', 'Play Together')}<small>${L('2–4 pemain, satu skrin (papan kekunci / gamepad)', '2–4 players, one screen (keyboard / gamepads)')}</small></button>
        <button class="pk-big c4" data-pk="online">🌐 ${L('Lumba Dalam Talian', 'Online Race')}<small>${L('Setiap orang di peranti sendiri, guna kod bilik', 'Everyone on their own device, with a room code')}</small></button>
        <button class="pk-big c5" data-pk="shop">🛒 ${L('Kedai Haiwan', 'Animal Shop')}<small>${L('Buka haiwan baharu & skin dengan syiling', 'Unlock animals & skins with coins')}</small></button>
      </div>
      <p class="pk-help">⌨️ ${L('← → atau A D: gerak · ↑ W atau Space: lompat · ↓ S: kuasa khas', '← → or A D: move · ↑ W or Space: jump · ↓ S: special')} · 🎮 ${L('Gamepad disokong', 'Gamepads supported')} · 📱 ${L('Butang skrin di telefon', 'On-screen buttons on phones')}</p>
      <p class="pk-help">🧮 ${L('Sentuh bulatan jawapan yang BETUL untuk buka kotak ?, pintu nombor, gelang laju dan kalahkan bos!', 'Touch the bubble with the RIGHT answer to open ? blocks, number gates, speed rings and beat the boss!')}</p></div>`;
  }
  function vMap() {
    const only = MAPF;
    return `<div class="pk-scr pk-map">${top('menu')}<h2>${only === 'speed' ? '⚡ ' + L('Kancil Kilat', 'Kancil Kilat') : '🗺️ ' + L('Peta Dunia', 'World Map')}</h2>
      <div class="pk-worlds">${WORLDS.map((w) => `<div class="pk-world" style="--s1:${w.sky[0]};--s2:${w.sky[1]};--gr:${w.grass}"><div class="pk-wh"><b>${w.id}. ${esc(L(w.ms, w.en))}</b></div><div class="pk-nodes">${LEVELS.filter((l) => l.w === w.id && (!only || l.kind === only)).map((l) => {
        const ok = unlocked(l.key), rec = SAVE.lv[l.key], icon = l.kind === 'speed' ? '⚡' : l.kind === 'boss' ? '👑' : l.key.split('-')[1];
        return `<button class="pk-node ${ok ? '' : 'lock'} ${rec && rec.done ? 'done' : ''} k-${l.kind}" ${ok ? `data-pk="play:${l.key}"` : 'disabled'}><b>${ok ? icon : '🔒'}</b><small>${rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : ok ? L('Main', 'Play') : ''}</small></button>`; }).join('')}</div></div>`).join('')}</div>
      ${only === 'speed' ? `<p class="pk-help">💡 ${L('Peringkat laju dibuka mengikut kemajuan di Peta Dunia. Sang Kancil paling laju!', 'Speed levels unlock as you progress on the World Map. Sang Kancil is the fastest!')}</p>` : ''}</div>`;
  }
  function vShop() {
    const an = AN[SHOP.a] || ANIMALS[0], have = owns(an.id), sel = SAVE.sel;
    const shelf = (items) => `<div class="pk-shelfrow"><div class="pk-items">${items.join('')}</div><div class="pk-shelf"></div></div>`;
    const rows = []; for (let i = 0; i < ANIMALS.length; i += 3) rows.push(ANIMALS.slice(i, i + 3));
    const skins = []; for (let i = 0; i < an.skins.length; i += 4) skins.push(an.skins.slice(i, i + 4));
    return `<div class="pk-scr pk-shop">${top('menu')}<div class="pk-sign">🐾 ${L('Kedai Haiwan', 'Animal Shop')} 🐾</div>
      ${rows.map((r) => shelf(r.map((a) => `<button class="pk-item ${SHOP.a === a.id ? 'on' : ''}" data-pk="shopA:${a.id}">${img(a.id, (SAVE.own[a.id] || [a.skins[0][0]])[0], 0, owns(a.id) ? '' : 'dim')}<b>${esc(L(a.ms, a.en))}</b>${owns(a.id) ? `<span class="pk-own">✅</span>` : `<span class="pk-price">🪙 ${a.cost}</span>`}</button>`))).join('')}
      <div class="pk-detail"><div class="pk-dh">${img(an.id, have ? (sel.a === an.id ? sel.k : SAVE.own[an.id][0]) : an.skins[0][0], 1, 'big')}<div><h3>${esc(L(an.ms, an.en))}</h3><p>✨ ${esc(L(an.pms, an.pen))}</p>${have ? '' : `<button class="pk-btn gold" data-pk="buyA:${an.id}">🔓 ${L('Buka', 'Unlock')} · 🪙 ${an.cost}</button>`}</div></div>
      ${have ? `<h4>🎨 ${L('Skin', 'Skins')}</h4>${skins.map((r) => shelf(r.map((s) => { const o = SAVE.own[an.id].includes(s[0]), on = sel.a === an.id && sel.k === s[0]; return `<button class="pk-item ${on ? 'on' : ''}" data-pk="${o ? `useK:${an.id}:${s[0]}` : `buyK:${an.id}:${s[0]}`}">${img(an.id, s[0], 0, o ? '' : 'dim')}<b>${esc(L(s[1], s[2]))}</b>${on ? `<span class="pk-own">⭐ ${L('Dipakai', 'Using')}</span>` : o ? `<span class="pk-own">${L('Pakai', 'Use')}</span>` : `<span class="pk-price">🪙 ${s[3]}</span>`}</button>`; }))).join('')}` : ''}</div>
      <p class="pk-help">🪙 ${L('Dapatkan syiling dengan mengutip syiling, menjawab soalan dengan betul pada cubaan pertama dan menamatkan peringkat.', 'Earn coins by collecting coins, answering right on the first try and finishing levels.')}</p></div>`;
  }
  function vLocal() {
    const cs = combos(); while (SAVE.party.length < 4) { const c = cs[SAVE.party.length % cs.length]; SAVE.party.push({ a: c.a, k: c.k }); }
    const lvls = LEVELS.filter((l) => unlocked(l.key)); if (!lvls.find((l) => l.key === LOCAL.lv)) LOCAL.lv = lvls[0].key;
    return `<div class="pk-scr pk-local">${top('menu')}<h2>👥 ${L('Main Bersama', 'Play Together')}</h2>
      <div class="pk-np">${[2, 3, 4].map((n) => `<button class="pk-btn ${LOCAL.n === n ? 'on' : ''}" data-pk="np:${n}">${n} ${L('pemain', 'players')}</button>`).join('')}</div>
      <div class="pk-pcards">${SAVE.party.slice(0, LOCAL.n).map((c, i) => `<div class="pk-pcard" style="--c:${PCOL[i]}"><b>P${i + 1}</b>${img(c.a, c.k, 0, 'big')}<div class="pk-cyc"><button data-pk="pc:${i}:-1">◀</button><span>${esc(L(skinOf(c.a, c.k)[1], skinOf(c.a, c.k)[2]))}</span><button data-pk="pc:${i}:1">▶</button></div><small>⌨️ ${KLABEL[i]}<br>🎮 Gamepad ${i + 1}</small></div>`).join('')}</div>
      <label class="pk-lsel">${L('Peringkat', 'Level')}: <select data-pk-change="lsel">${lvls.map((l) => `<option value="${l.key}" ${l.key === LOCAL.lv ? 'selected' : ''}>${esc(levelName(l))}</option>`).join('')}</select></label>
      <button class="pk-btn big gold" data-pk="lstart">▶ ${L('Mula!', 'Start!')}</button>
      <p class="pk-help">🤝 ${L('Semua orang boleh menjawab bulatan soalan. Yang ketinggalan akan dibawa ke hadapan. Siapa sampai bendera dahulu menang!', 'Anyone can touch the answer bubbles. Players left behind are carried forward. First to the flag wins!')}</p></div>`;
  }
  // ---- online race (rooms: races/{code}, players: races/{code}/p/{uid}) ----
  const ON = { code: '', room: null, ps: {}, offs: [], err: '', busy: false, sent: '' };
  const sy = () => window.Sync, myId = () => sy() && sy().user && sy().user.uid;
  const rref = (c) => sy().db.collection('races').doc(c);
  const FV = () => window.firebase.firestore.FieldValue;
  function onOff() { ON.offs.forEach((f) => { try { f(); } catch (e) { /* */ } }); ON.offs = []; }
  function pset(extra) { return rref(ON.code).collection('p').doc(myId()).set(Object.assign({ name: CFG.name, a: SAVE.sel.a, k: SAVE.sel.k, at: Date.now() }, extra || {}), { merge: true }); }
  function listen(code) {
    onOff(); ON.code = code;
    ON.offs.push(rref(code).onSnapshot((s) => {
      if (!s.exists) { ON.err = L('Bilik telah ditutup.', 'The room was closed.'); ON.room = null; ON.code = ''; onOff(); if (SCREEN !== 'menu') show('online'); return; }
      const d = s.data(), prev = ON.room; ON.room = d;
      if (!(d.seats || []).includes(myId())) { ON.err = L('Kamu telah dikeluarkan dari bilik.', 'You were removed from the room.'); ON.room = null; ON.code = ''; onOff(); show('online'); return; }
      if (d.state === 'play' && (!prev || prev.state !== 'play' || prev.round !== d.round)) { startRace(d); return; }
      if (d.state === 'lobby' && prev && prev.state !== 'lobby') { pset({ ready: false, fin: 0 }); show('online'); return; }
      if (SCREEN === 'online') show('online');
    }, (e) => { ON.err = e.message; if (SCREEN === 'online') show('online'); }));
    ON.offs.push(rref(code).collection('p').onSnapshot((q) => {
      ON.ps = {}; q.forEach((d) => { ON.ps[d.id] = d.data(); });
      if (G && G.online) Object.entries(ON.ps).forEach(([id, v]) => { if (id === myId()) return; const g = G.ghosts[id] || (G.ghosts[id] = { x: v.x || 0, y: v.y || 0 }); Object.assign(g, { name: v.name, a: v.a, k: v.k, f: v.f, d: v.d, tx: v.x == null ? g.x : v.x, ty: v.y == null ? g.y : v.y, fin: v.fin }); });
      if (SCREEN === 'online' || SCREEN === 'result') show(SCREEN);
    }));
  }
  async function onCreate() {
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; for (let i = 0; i < 6; i++) code += CH[(Math.random() * CH.length) | 0];
      const lv = LEVELS.filter((l) => unlocked(l.key)).pop() || LEVELS[0];
      await rref(code).set({ host: myId(), seats: [myId()], state: 'lobby', level: lv.key, startAt: 0, round: 0, created: Date.now() });
      ON.code = code; await pset({ ready: false, fin: 0 }); listen(code);
    } catch (e) { ON.err = /permission/i.test(e.message) ? L('Belum boleh — admin perlu Publish peraturan Firestore terkini.', 'Not yet — the admin must Publish the latest Firestore rules.') : e.message; }
    ON.busy = false; show('online');
  }
  async function onJoin(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { ON.err = L('Kod bilik ada 6 huruf/nombor.', 'Room codes have 6 letters/numbers.'); show('online'); return; }
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const s = await rref(code).get(); if (!s.exists) throw new Error(L('Bilik tidak dijumpai.', 'Room not found.')); const d = s.data();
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
      send: (p) => { const fr = !p.on ? 3 : Math.abs(p.vx) > 0.3 ? 1 + ((G.time >> 3) % 2) : 0, s = [Math.round(p.x), Math.round(p.y), fr, p.face].join(); if (s === ON.sent) return; ON.sent = s; rref(ON.code).collection('p').doc(myId()).set({ x: Math.round(p.x), y: Math.round(p.y), f: fr, d: p.face, at: Date.now() }, { merge: true }).catch(() => {}); },
      finish: () => { rref(ON.code).collection('p').doc(myId()).set({ fin: Math.max(1, Date.now() - G.startAt), coins: G.stats.coins }, { merge: true }).catch(() => {}); },
    } });
    show('game');
  }
  function vOnline() {
    const S = sy();
    if (!S || !S.user || !S.db) return `<div class="pk-scr pk-online">${top('menu')}<h2>🌐 ${L('Lumba Dalam Talian', 'Online Race')}</h2><div class="pk-card"><p>🔑 ${L('Log masuk dahulu (akaun murid atau ibu bapa) untuk berlumba dengan kawan di peranti masing-masing.', 'Log in first (student or parent account) to race friends on their own devices.')}</p></div></div>`;
    const r = ON.room;
    if (!r) return `<div class="pk-scr pk-online">${top('menu')}<h2>🌐 ${L('Lumba Dalam Talian', 'Online Race')}</h2>
      ${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
      <div class="pk-card"><h3>➕ ${L('Cipta bilik', 'Create a room')}</h3><p>${L('Dapatkan kod 6 huruf dan kongsi dengan 1–3 kawan.', 'Get a 6-letter code and share it with 1–3 friends.')}</p><button class="pk-btn gold" data-pk="oc" ${ON.busy ? 'disabled' : ''}>${L('Cipta bilik', 'Create room')}</button></div>
      <div class="pk-card"><h3>🔑 ${L('Sertai bilik', 'Join a room')}</h3><input class="pk-code" id="pkCode" maxlength="6" placeholder="ABC123" autocomplete="off"><button class="pk-btn" data-pk="oj" ${ON.busy ? 'disabled' : ''}>${L('Sertai', 'Join')}</button></div>
      <p class="pk-help">👻 ${L('Semasa berlumba, kawan kamu kelihatan sebagai bayang dengan nama. Soalan matematik setiap orang berbeza!', 'While racing, your friends appear as ghosts with their names. Everyone gets their own maths questions!')}</p></div>`;
    const host = r.host === myId(), ids = r.seats || [], allReady = ids.length >= 2 && ids.every((id) => (ON.ps[id] || {}).ready || id === r.host), meReady = (ON.ps[myId()] || {}).ready;
    const lvls = LEVELS.filter((l) => unlocked(l.key) || l.key === r.level);
    return `<div class="pk-scr pk-online">${top()}<h2>🌐 ${L('Bilik', 'Room')} <span class="pk-codebig">${esc(ON.code)}</span></h2>
      ${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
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
      <div class="pk-pause" hidden><h3>⏸ ${L('Rehat', 'Paused')}</h3><button class="pk-btn gold" data-pk="resume">▶ ${L('Sambung', 'Resume')}</button>${G.online ? '' : `<button class="pk-btn" data-pk="restart">🔁 ${L('Mula semula', 'Restart')}</button>`}<button class="pk-btn" data-pk="quit">🏠 ${L('Menu', 'Menu')}</button></div></div>
      ${coarse && G.players.length === 1 ? `<div class="pk-touch"><div><button data-t="l">◀</button><button data-t="r">▶</button></div><div><button data-t="d">⬇</button><button data-t="j" class="j">⤒</button></div></div>` : ''}</div>`;
  }
  function setupGame() {
    const cv = ROOT.querySelector('#pkCv'); G.cv = cv; G.ctx = cv.getContext('2d'); fit(); qHud(); hud();
    ROOT.querySelectorAll('.pk-touch [data-t]').forEach((b) => {
      const k = b.dataset.t, on = (e) => { e.preventDefault(); TOUCH[k] = 1; b.classList.add('on'); }, off = (e) => { e.preventDefault(); TOUCH[k] = 0; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    });
    music(true, G.w.id); LAST = 0; ACC = 0;
  }
  function fit() {
    if (!G || !G.cv) return; const st = ROOT.querySelector('.pk-stage'); if (!st) return;
    const r = st.getBoundingClientRect(), H = VH * TS, asp = Math.max(1, r.width / Math.max(1, r.height));
    G.vw = clamp(Math.round(H * asp), 256, 420); G.cv.width = G.vw; G.cv.height = H;
    const sc = Math.min(r.width / G.vw, r.height / H); G.cv.style.width = Math.floor(G.vw * sc) + 'px'; G.cv.style.height = Math.floor(H * sc) + 'px';
    G.ctx.imageSmoothingEnabled = false;
  }
  function hud() {
    if (!ROOT || !G) return; const ps = ROOT.querySelector('.pk-ps'); if (!ps) return;
    ps.innerHTML = G.players.map((p) => `<span class="pk-chip" style="--c:${PCOL[p.i]}">${img(p.a, p.k, 0, 'tiny')}${G.players.length > 1 ? `<b>P${p.i + 1}</b>` : ''}<i>${'❤'.repeat(Math.max(0, p.hearts))}</i><em>🪙${p.coins}</em>${p.power ? (p.power === 'star' ? '⭐' : '👟') : ''}${p.fin ? ` 🏁${p.rank}` : ''}</span>`).join('');
    const m = ROOT.querySelector('.pk-msg'); if (m) { m.textContent = G.msgT > 0 ? G.msg : ''; m.classList.toggle('on', G.msgT > 0); }
  }
  function qHud() {
    const box = ROOT && ROOT.querySelector('.pk-q'); if (!box) return; const Q = G && G.quiz;
    if (!Q) { box.hidden = true; box.innerHTML = ''; return; }
    const hint = { block: L('Lompat & sentuh bulatan jawapan betul', 'Jump & touch the right answer bubble'), gate: L('Pintu terbuka bila kamu sentuh jawapan betul', 'The gate opens when you touch the right answer'), ring: L('Lompat MELALUI gelang jawapan betul untuk pecutan!', 'Jump THROUGH the right answer ring for a boost!'), boss: L('Sentuh jawapan betul untuk serang bos!', 'Touch the right answer to strike the boss!') }[Q.kind];
    box.hidden = false; box.innerHTML = `<div class="pk-qq">${{ block: '❓', gate: '🚪', ring: '⭕', boss: '👑' }[Q.kind]} ${fmt(Q.q.q)}</div><div class="pk-qa">${Q.q.choices.map((c, i) => `<span class="${G.bubbles[i] && G.bubbles[i].dead ? 'x' : ''}"><b style="background:${BCOL[i]}">${String.fromCharCode(65 + i)}</b>${fmt(c)}</span>`).join('')}</div><small>${hint}</small>`;
  }
  function results() {
    music(false); const st = G.stats, multi = G.players.length > 1;
    const stars = 1 + (st.qAll && st.first === st.qAll ? 1 : 0) + (G.coinsTotal ? (st.coins >= G.coinsTotal * 0.6 ? 1 : 0) : 1);
    const reward = st.coins + st.first * 10 + 20;
    SAVE.coins += reward; const rec = SAVE.lv[G.lv.key] || {}; SAVE.lv[G.lv.key] = { done: true, stars: Math.max(rec.stars || 0, stars) }; save();
    RES = { stars, reward, st, lv: G.lv, multi, order: [...G.players].sort((a, b) => (a.fin || 1e9) - (b.fin || 1e9)), online: !!G.online };
    try { CFG.onWin && CFG.onWin({ key: G.lv.key, stars, kind: G.lv.kind }); } catch (e) { /* */ }
    show('result');
  }
  function vResult() {
    const R = RES; if (!R) return vMenu(); const i = LEVELS.findIndex((l) => l.key === R.lv.key), next = LEVELS[i + 1];
    const ranking = R.online ? Object.entries(ON.ps).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.fin || 1e12) - (b.fin || 1e12)) : null;
    return `<div class="pk-scr pk-result"><div class="pk-card center"><h2>🏁 ${esc(levelName(R.lv))}</h2>
      <div class="pk-stars">${[0, 1, 2].map((k) => `<span class="${k < R.stars ? 'on' : ''}" style="--d:${k * 0.25}s">★</span>`).join('')}</div>
      ${ranking ? `<div class="pk-rank">${ranking.map((v, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k] || ''} ${v.a ? img(v.a, v.k, 0) : ''} <b>${esc(v.name || '')}</b> <span>${v.fin ? (v.fin / 1000).toFixed(1) + ' s' : '🏃 ' + L('masih berlari…', 'still running…')}</span></div>`).join('')}</div>` : ''}
      ${R.multi ? `<div class="pk-rank">${R.order.map((p, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k]} ${img(p.a, p.k, 0)} <b>P${p.i + 1}</b> <span>🪙 ${p.coins}</span></div>`).join('')}</div>` : ''}
      <div class="pk-stats"><span>🪙 ${R.st.coins}</span><span>🧮 ${R.st.qOk}/${R.st.qAll} ${L('betul', 'right')}</span><span>✨ ${R.st.first} ${L('cubaan pertama', 'first try')}</span></div>
      <p class="pk-gain">+🪙 <b>${R.reward}</b> ${L('syiling ke kedai', 'coins for the shop')}</p>
      <div class="pk-row">${R.online ? (ON.room && ON.room.host === myId() ? `<button class="pk-btn gold" data-pk="olobby">↩ ${L('Kembali ke bilik', 'Back to the room')}</button>` : `<small>${L('Menunggu hos…', 'Waiting for the host…')}</small>`) : `${next && unlocked(next.key) && !R.multi ? `<button class="pk-btn gold" data-pk="play:${next.key}">▶ ${L('Seterusnya', 'Next')}</button>` : ''}<button class="pk-btn" data-pk="${R.multi ? 'lstart' : 'play:' + R.lv.key}">🔁 ${L('Main lagi', 'Play again')}</button><button class="pk-btn" data-pk="${R.multi ? 'local' : 'map'}">🗺️ ${L('Peta', 'Map')}</button>`}</div></div></div>`;
  }

  // ---------------- actions ----------------
  function startSolo(key) { const lv = LEVELS.find((l) => l.key === key); if (!lv || !unlocked(key)) return; newGame(lv, [{ a: SAVE.sel.a, k: SAVE.sel.k, name: CFG.name, ctrl: 'solo' }]); show('game'); }
  function startLocal() { const lv = LEVELS.find((l) => l.key === LOCAL.lv) || LEVELS[0]; newGame(lv, SAVE.party.slice(0, LOCAL.n).map((c, i) => ({ a: c.a, k: c.k, name: 'P' + (i + 1), ctrl: i }))); show('game'); }
  function onClick(e) {
    const b = e.target.closest('[data-pk]'); if (!b || !ROOT.contains(b)) return; ac();
    const [a, x, y] = b.dataset.pk.split(':');
    if (a === 'exit') { destroy(); location.hash = CFG.back || '#/'; return; }
    if (a === 'music') { SAVE.music = !SAVE.music; save(); music(SCREEN === 'game' && SAVE.music, G && G.w.id); b.textContent = SAVE.music ? '🎵' : '🔇'; return; }
    if (a === 'menu') { show('menu'); return; }
    if (a === 'map' || a === 'speed') { MAPF = a === 'speed' ? 'speed' : ''; show('map'); return; }
    if (a === 'shop' || a === 'local' || a === 'online') { show(a); return; }
    if (a === 'play') { startSolo(x); return; }
    if (a === 'shopA') { SHOP.a = x; show('shop'); return; }
    if (a === 'buyA') { const an = AN[x]; if (SAVE.coins < an.cost) { toast(`🪙 ${L('Perlu', 'Need')} ${an.cost - SAVE.coins} ${L('syiling lagi', 'more coins')}`); return; } SAVE.coins -= an.cost; SAVE.own[x] = [an.skins[0][0]]; SAVE.sel = { a: x, k: an.skins[0][0] }; save(); SND.power(); show('shop'); toast('🎉 ' + L(an.ms, an.en) + '!'); return; }
    if (a === 'buyK') { const s = skinOf(x, y); if (SAVE.coins < s[3]) { toast(`🪙 ${L('Perlu', 'Need')} ${s[3] - SAVE.coins} ${L('syiling lagi', 'more coins')}`); return; } SAVE.coins -= s[3]; SAVE.own[x].push(y); SAVE.sel = { a: x, k: y }; save(); SND.power(); show('shop'); return; }
    if (a === 'useK') { SAVE.sel = { a: x, k: y }; save(); SND.coin(); show('shop'); return; }
    if (a === 'np') { LOCAL.n = +x; show('local'); return; }
    if (a === 'pc') { const cs = combos(), cur = SAVE.party[+x], j = cs.findIndex((c) => c.a === cur.a && c.k === cur.k); SAVE.party[+x] = cs[(j + +y + cs.length) % cs.length]; save(); show('local'); return; }
    if (a === 'lstart') { startLocal(); return; }
    if (a === 'oc') { onCreate(); return; }
    if (a === 'oj') { onJoin((ROOT.querySelector('#pkCode') || {}).value); return; }
    if (a === 'oready') { pset({ ready: !(ON.ps[myId()] || {}).ready }).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'ostart') { const r = ON.room; rref(ON.code).update({ state: 'play', startAt: Date.now() + 4500, round: (r.round || 0) + 1, level: r.level }).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'ok') { rref(ON.code).update({ seats: FV().arrayRemove(x) }).then(() => rref(ON.code).collection('p').doc(x).delete()).catch((er) => { ON.err = er.message; show('online'); }); return; }
    if (a === 'oleave') { onLeave().then(() => show('online')); return; }
    if (a === 'olobby') { rref(ON.code).update({ state: 'lobby' }).catch(() => {}); return; }
    if (a === 'pause' || a === 'resume') { if (!G) return; G.paused = a === 'pause'; const p = ROOT.querySelector('.pk-pause'); if (p) p.hidden = !G.paused; return; }
    if (a === 'restart') { const lv = G.lv, ros = G.players.map((p) => ({ a: p.a, k: p.k, name: p.name, ctrl: p.ctrl })); newGame(lv, ros); show('game'); return; }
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
    if (e.type === 'keydown') { KEYS.add(e.code); if (SCREEN === 'game' && (GAMEKEYS.has(e.code) || /^Numpad/.test(e.code))) e.preventDefault(); if (e.code === 'Escape' && G && SCREEN === 'game') { G.paused = !G.paused; const p = ROOT.querySelector('.pk-pause'); if (p) p.hidden = !G.paused; } ac(); }
    else KEYS.delete(e.code);
  }
  function loop(ts) {
    RAF = requestAnimationFrame(loop);
    if (!ROOT || !document.body.contains(ROOT)) { destroy(); return; }
    if (!G || SCREEN !== 'game' || !G.ctx) return;
    const dt = Math.min(100, ts - (LAST || ts)); LAST = ts;
    if (!G.paused) { ACC += dt; let n = 0; while (ACC >= 1000 / 60 && n < 4) { step(); ACC -= 1000 / 60; n++; if (!G) return; } if (n === 4) ACC = 0; }
    render(); if (G.time % 6 === 0) hud();
  }
  let bound = false;
  function mount(cfg) {
    if (ROOT && document.body.contains(ROOT)) return;
    CFG = Object.assign({}, CFG, cfg || {}); load(); css();
    ROOT = document.createElement('div'); ROOT.className = 'pk-root'; document.body.appendChild(ROOT); document.documentElement.classList.add('pk-open');
    ROOT.addEventListener('click', onClick); ROOT.addEventListener('change', onChange);
    if (!bound) { bound = true; window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', () => KEYS.clear()); window.addEventListener('resize', () => fit()); window.addEventListener('hashchange', () => { if (!/^#\/piksel/.test(location.hash)) destroy(); }); }
    show('menu'); cancelAnimationFrame(RAF); RAF = requestAnimationFrame(loop);
  }
  function destroy() {
    cancelAnimationFrame(RAF); music(false); if (ON.code) onLeave(); G = null; KEYS.clear();
    if (ROOT) { ROOT.remove(); ROOT = null; } document.documentElement.classList.remove('pk-open');
  }
  function view(params, cfg) { setTimeout(() => mount(cfg), 0); return `<div class="pk-holder">🐾 ${L('Memuatkan Geng Haiwan Piksel…', 'Loading Pixel Animal Crew…')}</div>`; }

  function css() {
    if (document.getElementById('pkCss')) return;
    const s = document.createElement('style'); s.id = 'pkCss';
    s.textContent = `
html.pk-open,html.pk-open body{overflow:hidden}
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
.pk-code{font-family:"Courier New",monospace;font-size:24px;letter-spacing:6px;text-transform:uppercase;width:180px;padding:8px;border-radius:12px;border:0;text-align:center;margin-right:6px}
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
.pk-msg{position:absolute;bottom:12px;left:50%;transform:translateX(-50%) scale(.8);background:#ffd23f;color:#4a3000;font-weight:900;padding:6px 16px;border-radius:999px;opacity:0;transition:.2s;pointer-events:none;white-space:nowrap}
.pk-msg.on{opacity:1;transform:translateX(-50%) scale(1)}
.pk-pause{position:absolute;inset:0;background:rgba(10,6,24,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:10px;z-index:3}.pk-pause[hidden]{display:none}
.pk-touch{display:flex;justify-content:space-between;padding:2px 8px 8px;user-select:none;-webkit-user-select:none;touch-action:none}.pk-touch div{display:flex;gap:12px;align-items:flex-end}
.pk-touch button{width:70px;height:70px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:28px;box-shadow:0 4px 0 rgba(0,0,0,.4);touch-action:none}
.pk-touch button.j{background:rgba(255,210,63,.6);width:84px;height:84px}.pk-touch button.on{transform:translateY(3px);background:rgba(255,255,255,.38)}
.pk-stars{font-size:64px;letter-spacing:8px;margin:4px 0}.pk-stars span{color:rgba(255,255,255,.18);display:inline-block}
.pk-stars span.on{color:#ffd23f;text-shadow:0 0 18px rgba(255,210,63,.8);animation:pkStar .5s var(--d) both cubic-bezier(.2,1.6,.4,1)}
@keyframes pkStar{from{transform:scale(0) rotate(-90deg)}}
.pk-stats{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;font-weight:800}.pk-stats span{background:rgba(255,255,255,.12);border-radius:999px;padding:6px 12px}
.pk-gain{font-size:20px}.pk-gain b{color:#ffd23f}.pk-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;align-items:center}
.pk-rank{display:grid;gap:6px;margin:10px auto;max-width:440px;text-align:left}.pk-rank div{display:flex;align-items:center;gap:8px;background:rgba(0,0,0,.25);border-radius:12px;padding:2px 10px}.pk-rank span{margin-left:auto}
.pk-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#2b2140;color:#fff;padding:10px 18px;border-radius:999px;font-weight:800;opacity:0;transition:.25s;pointer-events:none;z-index:5}.pk-toast.on{opacity:1}
.pk-holder{padding:40px;text-align:center;font-weight:800}
@media (max-width:600px){.pk-big{font-size:17px;padding:12px}.pk-touch button{width:62px;height:62px}.pk-touch button.j{width:76px;height:76px}.pk-item{min-width:80px}.pk-item .pk-spr{width:60px;height:60px}}
@media (max-height:500px){.pk-q{padding:4px 10px}.pk-qq{font-size:14px}.pk-qa{font-size:13px}.pk-touch button{width:56px;height:56px}.pk-touch button.j{width:66px;height:66px}}
@media (prefers-reduced-motion:reduce){.pk-parade span,.pk-stars span.on,.pk-q{animation:none}}
`;
    document.head.appendChild(s);
  }

  window.PIKSEL = { view, mount, destroy, ANIMALS, WORLDS, LEVELS,
    _t: { buildLevel, animalSprite, enemySprite, bossSprite, newGame: (lv, r, o) => { load(); return newGame(lv, r, o); }, step: () => step(), render: () => render(), menQ, get G() { return G; }, set G(v) { G = v; }, KEYS, cfg: (c) => { CFG = Object.assign({}, CFG, c); load(); } } };
})();

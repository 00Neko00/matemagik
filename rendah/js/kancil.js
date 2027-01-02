/* MateMagik — ⚡ Kancil Kilat: a fast pixel run in the style of classic speed platformers, with our own characters and art.
   - Momentum physics: hills, slopes, ramps that launch you, loops, springs, speed pads, spin-jump and spin-dash.
   - Rings: when hit you drop them (grab them back!). Hit with no rings = lose a life. 3 lives, 100 rings = 1UP.
   - ❓ power boxes give a power-up straight away. Maths is only asked to UNLOCK each new level (wrong = another question).
   - 1000 levels: 100 zones × 10 (the 10th is a boss — stomp its head 3 times); 8 Malaysian themes; it gets harder as you go.
   - 1 player, or race 2–4 friends online, each on their own device (invite link, guests welcome).
   - Shares animals, skins and coins with 🐾 Geng Haiwan Piksel; has its own fast music.
   Needs piksel.js loaded first (window.PIXCORE). */
(function () {
  'use strict';
  const L = (a, b) => (window.L ? window.L(a, b) : a);
  const X = () => window.PIXCORE;
  let XT = 0, TG = 270; const VH = 270, GY = 214, PI = Math.PI;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  let CFG = { back: '#/' }, SAVE = null, ROOT = null, G = null, RAF = 0, LAST = 0, ACC = 0, SCREEN = 'menu', RES = null;
  const RUN = { lives: 3 };

  // ---------------- levels ----------------
  let LEVELS = []; // filled on mount (needs PIXCORE): 1000 levels
  const world = (lv) => X().WORLDS[lv.w - 1];
  const lvName = (lv) => { const w = world(lv); return `#${lv.n} · ${L(w.ms, w.en)}${lv.kind === 'boss' ? ' · 👑 ' + L('Bos', 'Boss') : ''}`; };
  const rec = () => (SAVE.kk = SAVE.kk || {});
  const topLv = () => SAVE.ktop || 1;
  const unlocked = (key) => +key >= 1 && +key <= topLv();
  // power-ups from the ❓ boxes — more kinds in later zones
  const POW = {
    ring: { i: '💍', ms: '+10 cincin', en: '+10 rings' },
    shield: { i: '🫧', ms: 'Perisai buih — tahan satu langgaran', en: 'Bubble shield — blocks one hit' },
    shoes: { i: '👟', ms: 'Kasut Kilat — lari lebih laju!', en: 'Lightning Shoes — run faster!' },
    star: { i: '⭐', ms: 'Bintang — kebal seketika!', en: 'Star — invincible for a while!' },
    magnet: { i: '🧲', ms: 'Magnet — tarik cincin + perisai', en: 'Magnet — pulls rings + shield' },
  };
  const POOL = (w) => ['ring', 'shield', 'shoes', 'star', 'magnet'].slice(0, Math.min(5, w + 1));

  // ---------------- level builder (seeded) ----------------
  function build(lv) {
    const R = X().rng(X().hash(lv.key + '|kancil-v2')), ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
    const w = world(lv), boss = lv.kind === 'boss', diff = 1 + (lv.diff - 1) * 0.5; // 1 … 10.5
    const LEN = boss ? 2300 : Math.round(5200 + Math.min(3200, diff * 300) + (lv.k % 3) * 300);
    const Hm = [], E = { rings: [], enemies: [], springs: [], pads: [], spikes: [], mons: [], lamps: [], plats: [], loops: [], deco: [] };
    let h = GY;
    const put = (n, f) => { for (let i = 0; i < n; i++) Hm.push(f(i / n)); };
    const flat = (n) => put(n, () => h);
    const slopeTo = (n, nh) => { const h0 = h; nh = clamp(nh, 150, 230); put(n, (t) => h0 + (nh - h0) * (1 - Math.cos(t * PI)) / 2); h = nh; };
    const hill = (n, a) => { const h0 = h; put(n, (t) => h0 - a * Math.sin(t * PI) ** 2); };
    const gnd = (x) => Hm[Math.round(x)];
    const ringsOn = (x0, n, gap = 24, dy = 26) => { for (let i = 0; i < n; i++) { const x = x0 + i * gap, g = gnd(x); if (g === g) E.rings.push({ x, y: g - dy }); } };
    const arc = (x0, x1, y0, y1, top, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; E.rings.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - Math.sin(t * PI) * top }); } };
    const kinds = w.enemies;
    const enemy = (x, k) => { k = k || kinds[ri(0, kinds.length - 1)]; const g = gnd(x); if (g !== g) return; E.enemies.push({ k, x, y: g, x0: x - 50 - ri(0, 30), x1: x + 50 + ri(0, 30), vx: (R() < 0.5 ? -1 : 1) * (0.5 + diff * 0.08), base: g - 52, ph: R() * 6, alive: true, dead: 0 }); };
    const mon = (x) => { const g = gnd(x); if (g === g) E.mons.push({ x, y: g, open: false }); };
    const deco = (x0, x1) => { for (let x = x0 + 30; x < x1 - 20; x += 70 + ri(0, 90)) E.deco.push({ x, k: ri(0, 3) }); };
    let monAt = [0.12, 0.42, 0.72].map((f) => f * LEN), lampDone = false;
    flat(260); ringsOn(120, 5); deco(0, 260);
    const S = {
      run() { const x0 = Hm.length, n = ri(2, 4); for (let k = 0; k < n; k++) { if (R() < 0.55) hill(ri(140, 220), ri(14, 26 + diff * 2)); else { const f = ri(90, 150); flat(f); if (R() < 0.55 + diff * 0.05) enemy(Hm.length - f / 2); } } ringsOn(x0 + 30, Math.min(12, ((Hm.length - x0 - 60) / 26) | 0), 26); if (kinds.includes('kelawar') && R() < 0.5) enemy(x0 + 120, 'kelawar'); deco(x0, Hm.length); },
      pit() { flat(90); const gap = clamp(ri(50, 70 + diff * 12), 50, 140), x0 = Hm.length, y0 = h; put(gap, () => NaN); const nh = clamp(h + ri(-24, 18), 160, 226); h = nh; arc(x0 - 20, x0 + gap + 20, y0 - 30, nh - 30, 50, 5); flat(110); if (R() < 0.4) enemy(Hm.length - 40); },
      loop() { const x0 = Hm.length; flat(480); E.pads.push({ x: x0 + 50 }); const cx = x0 + 250, r = 58; E.loops.push({ cx, gy: h, r }); for (let i = 1; i < 8; i++) { const th = i / 8 * PI * 2; E.rings.push({ x: cx + (r - 18) * Math.sin(th), y: h - r + (r - 18) * Math.cos(th) - 12 }); } ringsOn(x0 + 330, 5); },
      spring() { const x0 = Hm.length; flat(560); E.springs.push({ x: x0 + 70 }); const py = h - 170; for (let k = 0; k < 3; k++) { const px = x0 + 110 + k * 150; E.plats.push({ x: px, y: py + (k % 2) * 16, w: 100 }); ringsOn(px + 14, 4, 22, 0); E.rings.slice(-4).forEach((q) => { q.y = py + (k % 2) * 16 - 24; }); } if (R() < 0.6) E.mons.push({ x: x0 + 110 + 300 + 70, y: py, open: false }); enemy(x0 + 300); deco(x0, x0 + 560); },
      ramp() { flat(120); E.pads.push({ x: Hm.length - 90 }); const h0 = h, x0 = Hm.length; put(120, (t) => h0 - 44 * t * t); h = h0 - 44; const gap = clamp(ri(120, 150 + diff * 8), 120, 190), xp = Hm.length; put(gap, () => NaN); h = clamp(h0 + 16, 160, 228); arc(xp - 10, xp + gap + 160, h0 - 80, h - 40, 70, 8); flat(560); if (R() < 0.5) enemy(Hm.length - 80); },
      spikes() { const x0 = Hm.length; flat(260); E.spikes.push({ x: x0 + 100, w: diff > 3 ? 48 : 32 }); arc(x0 + 80, x0 + 100 + (diff > 3 ? 48 : 32) + 20, h - 26, h - 26, 50, 4); enemy(x0 + 210); },
      valley() { const x0 = Hm.length, h0 = h; slopeTo(170, h0 + 34); flat(50); E.pads.push({ x: Hm.length - 30 }); slopeTo(170, h0 - 20); flat(60); ringsOn(x0 + 20, 14, 28); if (R() < 0.5) enemy(x0 + 200); },
      stairs() { const x0 = Hm.length; for (let k = 0; k < 3; k++) { flat(70); slopeTo(30, h - 22); } flat(140); E.springs.push({ x: Hm.length - 70 }); arc(Hm.length - 70, Hm.length + 30, h - 60, h - 160, 10, 4); for (let k = 0; k < 3; k++) { flat(60); slopeTo(30, h + 22); } ringsOn(x0 + 10, 10, 40); if (R() < 0.6) enemy(x0 + 80); deco(x0, Hm.length); },
    };
    const order = ['loop', 'spring', 'ramp']; let last = '';
    while (Hm.length < LEN - 600) {
      if (!boss && monAt.length && Hm.length > monAt[0]) { monAt.shift(); const x0 = Hm.length; flat(160); mon(x0 + 90); ringsOn(x0 + 20, 3); }
      if (!boss && !lampDone && Hm.length > LEN * 0.5) { lampDone = true; const x0 = Hm.length; flat(120); E.lamps.push({ x: x0 + 60, on: false }); }
      const pool = boss ? ['run', 'pit', 'valley', 'spikes'] : ['run', 'pit', 'valley', 'spikes', 'stairs', 'loop', 'spring', 'ramp', 'run', 'pit'];
      let k = order.length && !boss && R() < 0.5 ? order.shift() : pool[ri(0, pool.length - 1)];
      if (last === 'ramp' && (k === 'pit' || k === 'ramp')) k = 'run';
      S[k](); last = k;
      if (Math.abs(h - GY) > 30 && R() < 0.5) slopeTo(120, GY + ri(-10, 10));
    }
    let arena = null, sign = null;
    if (boss) { slopeTo(100, GY); flat(80); E.mons.push({ x: Hm.length - 40, y: h, open: false }); arena = { x: Hm.length, w: 480 }; flat(480); put(400, () => h); }
    else { slopeTo(100, GY); flat(140); sign = { x: Hm.length + 120, spin: 0 }; flat(700); }
    return { Hm, E, len: Hm.length, arena, sign, total: E.rings.length };
  }

  // ---------------- sprites ----------------
  const CACHE = new Map();
  const mk = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d')); return cv; };
  function ringImg(f) {
    const k = 'ring' + f; if (CACHE.has(k)) return CACHE.get(k);
    const cv = mk(16, 16, (c) => { const wv = [6, 4.5, 2, 4.5][f]; c.strokeStyle = '#a86b00'; c.lineWidth = 3; c.beginPath(); c.ellipse(8, 8, wv, 6, 0, 0, 7); c.stroke(); c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#fff6b0'; c.lineWidth = 1; c.beginPath(); c.ellipse(8, 8, wv, 6, 0, PI * 1.1, PI * 1.6); c.stroke(); });
    CACHE.set(k, cv); return cv;
  }
  function songket(w) {
    const k = 'sk' + w.id; if (CACHE.has(k)) return CACHE.get(k);
    const sh = X().shade, d = w.dirt, d2 = w.dirt2;
    const cv = mk(32, 32, (c) => {
      c.fillStyle = d; c.fillRect(0, 0, 32, 32);
      c.fillStyle = sh(d, -0.1); for (let i = 0; i < 32; i++) { c.fillRect(i, i, 1, 1); c.fillRect(31 - i, i, 1, 1); }
      c.fillStyle = d2; for (let i = 0; i < 8; i++) { c.fillRect(16 - i, 8 + i, 1, 1); c.fillRect(16 + i, 8 + i, 1, 1); c.fillRect(16 - i, 24 - i, 1, 1); c.fillRect(16 + i, 24 - i, 1, 1); }
      const gold = w.deco === 'gua' ? '#c9a6ff' : w.deco === 'bandar' ? '#7fe7ff' : '#f2c14e';
      c.fillStyle = gold; [[16, 16], [0, 0], [32, 0], [0, 32], [32, 32]].forEach(([x, y]) => { c.fillRect(x - 1, y - 3, 2, 6); c.fillRect(x - 3, y - 1, 6, 2); });
      c.fillStyle = sh(gold, 0.4); c.fillRect(15, 15, 2, 2);
      c.fillStyle = sh(d, 0.12); [[8, 4], [24, 4], [8, 28], [24, 28], [4, 16], [28, 16]].forEach(([x, y]) => c.fillRect(x, y, 1, 1));
    });
    CACHE.set(k, cv); return cv;
  }
  function critterImg(f) {
    const k = 'cr' + f; if (CACHE.has(k)) return CACHE.get(k);
    const cv = mk(10, 9, (c) => { const p = (x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; p(2, 3, '#2a1f2e', 6, 5); p(3, 3, '#7fd3ff', 4, 4); p(3, 2, '#2a1f2e', 3, 1); p(6, 4, '#ffffff'); p(7, 5, '#ff9a3d', 2, 1); if (f) { p(0, 2, '#2a1f2e', 3, 1); p(1, 1, '#5fb0e8', 2, 1); } else { p(0, 5, '#2a1f2e', 3, 1); p(1, 6, '#5fb0e8', 2, 1); } p(4, 7, '#ff9a3d', 1, 2); });
    CACHE.set(k, cv); return cv;
  }

  // ---------------- game ----------------
  function hAt(x) { const H = G.Hm, i = Math.floor(x); if (i < 0) return H[0]; if (i >= H.length - 1) return H[H.length - 1]; const a = H[i], b = H[i + 1]; if (a !== a) return a; if (b !== b) return a; return a + (b - a) * (x - i); }
  function angAt(x) { const a = hAt(x - 5), b = hAt(x + 5); return a === a && b === b ? Math.atan2(b - a, 10) : 0; }
  const PCOL = ['#ff5d6c', '#4c8dff', '#2fbf71', '#ffb02e'];
  function mkPlayer(r, i) {
    const an = X().AN[r.a] || X().AN.kancil;
    const p = { i, name: r.name || 'P' + (i + 1), ctrl: r.ctrl, a: r.a, k: r.k, an, x: 60 - i * 18, y: GY, gs: 0, vx: 0, vy: 0, on: 1, plat: null, ang: 0, spin: false, face: 1, inv: 0, hurt: 0, rings: 0, shield: null, shoes: 0, star: 0, dead: 0, charge: 0, crouch: false, air2: false, rot: 0, loop: null, lastLoop: null, pj: 0, pd: 0, ring100: 0, fin: 0, gone: 0, cam: 0, camY: 0, trail: [], enemies: 0 };
    p.top = (an.id === 'kancil' ? 6.2 : 5.2 * Math.sqrt(an.spd)); p.jmp = 6.5 * Math.sqrt(an.jmp); return p;
  }
  function newGame(lv, roster, opt = {}) {
    if (opt.fresh) RUN.lives = 3 + (roster.length - 1);
    const B = build(lv), w = world(lv);
    G = { lv, w, Hm: B.Hm, E: B.E, len: B.len, arena: B.arena, sign: B.sign, totalRings: B.total, bg: X().backgrounds(w), pat: null,
      time: 0, frames: 0, shake: 0, parts: [], loose: [], critters: [], bombs: [], modal: null, paused: false, msg: '', msgT: 0, lock: false,
      cp: { x: 60 }, stats: { enemies: 0, qAll: 0, deaths: 0 }, boss: null, done: 0, finN: 0, espd: 1 + Math.min(0.8, (lv.n - 1) / 700) };
    G.ps = roster.map(mkPlayer); G.p = G.ps[0];
    if (B.arena) G.boss = { x: B.arena.x + B.arena.w - 120, y: -80, vx: 0, vy: 0, hp: 3, st: 'wait', t: 0, hurt: 0, gone: false, w: 64, h: 54 };
  }
  const say = (m, t = 150) => { G.msg = m; G.msgT = t; };
  function burst(x, y, col, n = 10, sp = 3) { for (let i = 0; i < n; i++) G.parts.push({ x, y, vx: (Math.random() - 0.5) * sp * 2, vy: -Math.random() * sp - 1, t: 30 + Math.random() * 20, col, s: 2 + (Math.random() * 2 | 0) }); }

  // input: solo = arrows/WASD/touch/any pad; multiplayer = one keyboard set + one gamepad each
  const KEYS = new Set(), TOUCH = { l: 0, r: 0, j: 0, d: 0 };
  const KMAP = [{ l: ['ArrowLeft'], r: ['ArrowRight'], j: ['ArrowUp'], d: ['ArrowDown'] }, { l: ['KeyA'], r: ['KeyD'], j: ['KeyW'], d: ['KeyS'] }, { l: ['KeyJ'], r: ['KeyL'], j: ['KeyI'], d: ['KeyK'] }, { l: ['Numpad4'], r: ['Numpad6'], j: ['Numpad8'], d: ['Numpad5'] }];
  const SOLO = { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], j: ['ArrowUp', 'KeyW', 'Space', 'KeyZ', 'KeyX', 'KeyK'], d: ['ArrowDown', 'KeyS'] };
  const KLABEL = ['← → ↑ ↓', 'W A S D', 'I J K L', 'Numpad 8 4 5 6'];
  function readInput(p) {
    const solo = !p || p.ctrl === 'solo', m = solo ? SOLO : KMAP[p.ctrl] || SOLO, any = (a) => a.some((k) => KEYS.has(k));
    const s = { l: any(m.l), r: any(m.r), j: any(m.j), d: any(m.d) };
    if (solo) { if (!s.l && !s.r) s.ax = TOUCH.ax; for (const k of 'lrjd') s[k] = s[k] || !!TOUCH[k]; }
    let pads = []; try { pads = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) { /* */ }
    const gp = solo ? pads.find(Boolean) : pads[p.i];
    if (gp) { const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, b = (n) => gp.buttons[n] && gp.buttons[n].pressed; s.l = s.l || ax < -0.4 || b(14); s.r = s.r || ax > 0.4 || b(15); s.j = s.j || b(0) || b(1) || b(2); s.d = s.d || ay > 0.6 || b(13); }
    return s;
  }

  function hurt(p) {
    if (p.inv > 0 || p.star > 0 || p.dead || p.fin) return;
    if (p.shield) { p.shield = null; p.inv = 90; knock(p); X().SND.hurt(); say(L('Perisai pecah!', 'Shield popped!'), 80); return; }
    if (p.rings > 0) {
      const n = Math.min(p.rings, 24); p.rings = 0;
      for (let i = 0; i < n; i++) { const a = -PI / 2 + ((i % 2 ? 1 : -1) * (Math.floor(i / 2) + 0.5) * PI / 12), sp = i < 12 ? 4 : 2.6; G.loose.push({ x: p.x, y: p.y - 16, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 200, grab: 24 }); }
      [880, 660, 440].forEach((f, i) => X().beep(f, f * 0.8, 0.1, 'square', 0.04, i * 0.05)); p.inv = 120; knock(p); return;
    }
    die(p);
  }
  function knock(p) { p.on = 0; p.plat = null; p.loop = null; p.spin = false; p.vy = -4; p.vx = -p.face * 2; p.hurt = 40; }
  function die(p) {
    if (p.dead || p.fin) return; p.dead = 90; p.vy = -7; p.vx = 0; p.on = 0; p.loop = null; p.spin = false; p.shield = null; p.shoes = 0; p.star = 0;
    G.stats.deaths++; RUN.lives--; X().SND.hurt(); G.shake = 6;
  }
  function respawn(p) {
    const c = G.cp, lead = G.ps.filter((q) => !q.dead && !q.gone && !q.fin).sort((a, b) => b.x - a.x)[0], x = G.ps.length > 1 && lead ? Math.max(c.x, lead.x - 40) : c.x;
    const gx = hAt(x) === hAt(x) ? x : c.x;
    Object.assign(p, { x: gx, y: hAt(gx), gs: 0, vx: 0, vy: 0, on: 1, plat: null, dead: 0, inv: 90, hurt: 0, rings: 0, spin: false, charge: 0, loop: null, fin: 0 });
    p.cam = Math.max(0, gx - G.vw * 0.4); p.camY = 0; if (G.boss && G.lock && G.boss.hp > 0 && G.ps.length === 1) { G.boss.st = 'hover'; G.boss.t = 0; }
  }

  function stepPlayer(p) {
    const sh = p.shoes > 0;
    if (p.gone) return;
    if (p.dead) { p.vy += 0.3; p.y += p.vy; if (--p.dead <= 0) { if (RUN.lives > 0) respawn(p); else { p.dead = 1; p.gone = 1; } } return; }
    if (p.inv > 0) p.inv--; if (p.hurt > 0) p.hurt--; if (p.shoes > 0) p.shoes--; if (p.star > 0) p.star--;
    const inp = p.fin || p.hurt > 0 ? { l: 0, r: 0, j: 0, d: 0 } : readInput(p);
    const jE = inp.j && !p.pj, jR = !inp.j && p.pj; p.pj = inp.j; const dR = !inp.d && p.pd; p.pd = inp.d;
    const TOP = p.top * (sh ? 1.45 : 1), ACC = 0.095 * (sh ? 1.8 : 1), DEC = 0.5, FRC = p.spin ? 0.03 : 0.075;
    const px0 = p.x, py0 = p.y;
    if (p.loop) {
      const Lp = p.loop.L; p.loop.th += p.gs / Lp.r; p.gs -= 0.16 * Math.sin(p.loop.th); if (inp.r) p.gs += 0.04;
      const th = p.loop.th;
      if (p.gs < 2.2 && th > 0.6 && th < 2 * PI - 0.6) { p.vx = p.gs * Math.cos(th); p.vy = -p.gs * Math.sin(th); p.loop = null; p.on = 0; p.spin = true; return; }
      if (th >= 2 * PI) { p.loop = null; p.x = Lp.cx + 1; p.y = Lp.gy; p.ang = 0; p.lastLoop = Lp; return; }
      p.x = Lp.cx + Lp.r * Math.sin(th); p.y = Lp.gy - Lp.r + Lp.r * Math.cos(th); p.ang = -th; p.face = 1; return;
    }
    if (p.on) {
      const ang = p.plat ? 0 : angAt(p.x); p.ang = ang;
      if (inp.d && Math.abs(p.gs) < 0.6) { p.crouch = true; p.gs = 0; if (jE) { p.charge = Math.min(p.charge + 2, 8); X().beep(260 + p.charge * 70, 900 + p.charge * 80, 0.14, 'sawtooth', 0.03); burst(p.x - p.face * 8, p.y - 2, '#ffffff', 3, 1.5); } }
      else if (p.crouch && dR && p.charge > 0) { p.gs = p.face * (7.5 + p.charge * 0.6); p.spin = true; p.crouch = false; p.charge = 0; X().SND.boost(); }
      else { p.crouch = false; p.charge = 0; }
      if (!p.crouch) {
        if (jE) { p.vx = p.gs * Math.cos(ang) + p.jmp * Math.sin(ang); p.vy = p.gs * Math.sin(ang) - p.jmp * Math.cos(ang); p.on = 0; p.plat = null; p.spin = true; p.air2 = false; p.jumping = true; X().SND.jump(); X().voice(p.a, 'jump'); return; }
        if (inp.d && Math.abs(p.gs) > 1 && !p.spin) { p.spin = true; X().beep(400, 200, 0.12, 'square', 0.03); }
        const dir = inp.r && !inp.l ? 1 : inp.l && !inp.r ? -1 : 0;
        if (p.spin) { if (dir && Math.sign(dir) !== Math.sign(p.gs)) p.gs -= Math.sign(p.gs) * 0.12; p.gs -= Math.sign(p.gs) * Math.min(Math.abs(p.gs), FRC); p.gs += Math.sin(ang) * (Math.sign(Math.sin(ang)) === Math.sign(p.gs) ? 0.3 : 0.1); if (Math.abs(p.gs) < 0.5) p.spin = false; }
        else {
          if (dir) {
            if (p.gs * dir < 0) { p.gs += dir * DEC; p.skid = Math.abs(p.gs) > 2.5; if (p.skid && G.time % 4 === 0) burst(p.x, p.y - 1, '#e9e1d0', 1, 1); }
            else { p.skid = false; const had = TOP * (inp.ax || 1); if (had < TOP && Math.abs(p.gs) > had) p.gs -= dir * Math.min(FRC, Math.abs(p.gs) - had); else if (Math.abs(p.gs) < had) p.gs = dir * Math.min(Math.abs(p.gs) + ACC, had); p.face = dir; }
          } else { p.skid = false; p.gs -= Math.sign(p.gs) * Math.min(Math.abs(p.gs), FRC); }
          if (Math.abs(p.gs) > 0.3 || Math.abs(Math.sin(ang)) > 0.25) p.gs += Math.sin(ang) * 0.16;
        }
        if (p.gs) p.face = p.skid ? -Math.sign(p.gs) : Math.sign(p.gs) || p.face;
      }
      p.gs = clamp(p.gs, -14, 14);
      const nx = p.x + p.gs * Math.cos(ang);
      if (p.plat) { const pl = p.plat; p.x = nx; p.y = pl.y; if (p.x < pl.x - 4 || p.x > pl.x + pl.w + 4) { p.on = 0; p.plat = null; p.vx = p.gs; p.vy = 0; } }
      else {
        const gh = hAt(nx), tol = Math.max(7, Math.abs(p.gs) * 1.5);
        if (gh !== gh || gh > p.y + tol) { p.on = 0; p.vx = p.gs * Math.cos(ang); p.vy = p.gs * Math.sin(ang); p.x = nx; }
        else if (gh < p.y - tol) { p.gs = 0; }
        else { p.x = nx; p.y = gh; }
      }
      if (p.on && !p.plat && p.gs >= 4.4) { for (const Lp of G.E.loops) { if (Lp !== p.lastLoop && px0 < Lp.cx && p.x >= Lp.cx) { p.loop = { L: Lp, th: 0 }; p.x = Lp.cx; p.y = Lp.gy; X().SND.boost(); break; } } }
      if (p.lastLoop && Math.abs(p.x - p.lastLoop.cx) > 80) p.lastLoop = null;
    } else {
      p.crouch = false;
      if (jR && p.jumping && p.vy < -4) p.vy = -4;
      const pw = p.an.pw;
      if (jE && !p.air2 && p.spin) {
        p.air2 = true;
        if (pw === 'double') { p.vy = -5.6; X().SND.djump(); burst(p.x, p.y, '#ffffff', 6, 2); }
        else if (pw === 'speed' || pw === 'dash') { p.vx = p.face * Math.max(Math.abs(p.vx) + 2.5, pw === 'speed' ? 8 : 7); p.vy = Math.min(p.vy, -1.5); X().SND.boost(); for (let i = 0; i < 8; i++) G.parts.push({ x: p.x - p.face * i * 3, y: p.y - 14, vx: -p.face, vy: 0, t: 14, col: '#7fe7ff', s: 2 }); }
        else if (pw === 'pound') { p.vy = 9; p.vx = 0; p.pound = true; X().beep(500, 120, 0.25, 'square', 0.05); }
        else if (pw === 'high') { p.vy = -4.8; X().SND.djump(); }
      }
      const glide = pw === 'glide' && inp.j && p.vy > 0;
      p.vy += glide ? 0.06 : 0.22; if (glide) p.vy = Math.min(p.vy, 1.1); p.vy = Math.min(p.vy, 11);
      if (inp.r && !inp.l) { p.vx = Math.min(p.vx + 0.12 * (sh ? 1.5 : 1), Math.max(p.vx, TOP)); p.face = 1; }
      if (inp.l && !inp.r) { p.vx = Math.max(p.vx - 0.12 * (sh ? 1.5 : 1), Math.min(p.vx, -TOP)); p.face = -1; }
      if (p.vy < 0 && p.vy > -4) p.vx *= 0.995;
      p.x += p.vx; p.y += p.vy;
      if (p.vy >= 0) for (const pl of G.E.plats) { if (p.x > pl.x - 4 && p.x < pl.x + pl.w + 4 && py0 <= pl.y + 1 && p.y >= pl.y) { land(p, pl, inp); break; } }
      if (!p.on) {
        const gh = hAt(p.x);
        if (gh === gh && p.y >= gh) {
          if (py0 <= hAt(px0) + 14 && p.vy >= -1) land(p, null, inp);
          else if (p.y - gh < 40 && p.vy > -2) { p.y = gh; land(p, null, inp); burst(p.x, p.y, '#ffffff', 4, 1.5); } // near miss: scramble up onto the ledge
          else { p.x = px0; p.vx = 0; }
        }
      }
      if (p.y > p.camY + VH + 50) die(p);
    }
    if (p.on) p.jumping = false;
    p.rot += (p.on ? p.gs : p.vx || p.face * 3) * 0.12;
    if (p.x < 10) { p.x = 10; p.gs = Math.max(p.gs, 0); p.vx = Math.max(p.vx, 0); }
    if (G.lock && G.arena && p.x > G.arena.x) { const a = G.arena; if (p.x < a.x + 10) { p.x = a.x + 10; p.gs = Math.max(0, p.gs); p.vx = Math.max(0, p.vx); } if (p.x > a.x + a.w - 10 && !(G.boss && G.boss.gone)) { p.x = a.x + a.w - 10; p.gs = Math.min(0, p.gs); p.vx = Math.min(0, p.vx); } }
    if (p.x > G.len - 30) { p.x = G.len - 30; p.gs = 0; p.vx = 0; }
  }
  function land(p, pl, inp) {
    p.on = 1; p.plat = pl; p.air2 = false; p.jumping = false;
    const ang = pl ? 0 : angAt(p.x); p.y = pl ? pl.y : hAt(p.x); p.ang = ang;
    p.gs = p.vx * Math.cos(ang) + p.vy * Math.sin(ang); p.vy = 0;
    if (p.pound) { p.pound = false; G.shake = 6; X().SND.stomp(); burst(p.x, p.y, '#e9e1d0', 10, 3); G.E.enemies.forEach((e) => { if (e.alive && Math.abs(e.x - p.x) < 60 && Math.abs(e.y - p.y) < 30) kill(e, p); }); }
    if (!(inp && inp.d) || Math.abs(p.gs) < 1) p.spin = false;
  }
  function kill(e, p) { e.alive = false; e.dead = 30; G.stats.enemies++; if (p) p.enemies++; X().SND.stomp(); burst(e.x, e.y - 10, '#ffffff', 10, 3); G.critters.push({ x: e.x, y: e.y - 10, vx: (Math.random() < 0.5 ? -1 : 1) * 1.2, vy: -3, t: 160 }); }
  function ringGet(p, n = 1) {
    p.rings += n; p.ring100 += n; X().SND.coin();
    while (p.ring100 >= 100) { p.ring100 -= 100; RUN.lives++; X().SND.power(); say('1UP! 🦌', 120); }
  }
  function givePow(p) {
    const pool = POOL(Math.min(5, G.lv.world)), k = pool[(Math.random() * pool.length) | 0];
    if (k === 'ring') ringGet(p, 10); else if (k === 'shield') p.shield = 'bubble'; else if (k === 'magnet') p.shield = 'magnet'; else if (k === 'shoes') p.shoes = 900; else if (k === 'star') p.star = 600;
    X().SND.power(); say((G.ps.length > 1 ? 'P' + (p.i + 1) + ' ' : '') + POW[k].i + ' ' + L(POW[k].ms, POW[k].en), 140);
  }
  function finish(p) {
    if (p.fin) return; G.finN++; p.fin = G.finN; p.finT = G.frames; X().SND.flag(); if (p.fin === 1) setTimeout(() => X().voice(p.a, 'win'), 300);
    if (G.sign) G.sign.spin = G.sign.spin || 1; if (G.online) onlineFinish(p);
    if (G.ps.length > 1 && p.fin === 1) say(`🏆 P${p.i + 1} ${L('sampai dahulu!', 'finished first!')}`, 200);
  }

  function interact(p) {
    if (p.gone) return; if (p.kickT > 0) p.kickT--;
    const pr = (p.spin || p.crouch) ? 12 : 16, pcx = p.x, pcy = p.y - pr;
    const touch = (x, y, rx, ry) => Math.abs(pcx - x) < rx && Math.abs(pcy - y) < ry;
    const attacking = p.spin || p.star > 0 || p.pound || p.loop;
    const mag = p.shield === 'magnet';
    for (const r of G.E.rings) { if (r.got) continue; if (mag && Math.abs(r.x - pcx) < 90 && Math.hypot(r.x - pcx, r.y - pcy) < 90) { r.x += (pcx - r.x) * 0.15; r.y += (pcy - r.y) * 0.15; } if (!p.dead && touch(r.x, r.y, 14, 18)) { r.got = true; ringGet(p); G.parts.push({ x: r.x, y: r.y, vx: 0, vy: -0.5, t: 12, col: '#fff6b0', s: 3 }); } }
    if (!p.dead) G.loose = G.loose.filter((r) => !(r.grab <= 0 && touch(r.x, r.y, 14, 18) && (ringGet(p), true)));
    if (!p.dead) for (const e of G.E.enemies) {
      if (!e.alive || Math.abs(e.x - p.x) > 60) continue;
      if (touch(e.x, e.y - 10, 18, 20)) {
        const stomp = p.vy > 1 && !p.on && pcy < e.y - 8, bounce = () => { if (!p.on && !p.loop) p.vy = readInput(p).j ? -6.5 : -4.5; };
        if (e.k === 'siput' && !e.shell && (attacking || stomp)) { e.shell = 1; e.shellT = 0; e.vx = 0; X().SND.stomp(); burst(e.x, e.y - 8, '#e9a3f2', 6, 2); bounce(); p.kickT = 12; } // snail hides in its shell
        else if (e.shell && Math.abs(e.vx) < 0.1) { if (p.kickT > 0) continue; e.vx = (p.x < e.x ? 1 : -1) * 7.5; e.kx = e.x; e.by = p; e.shellT = 0; X().SND.stomp(); p.kickT = 16; if (stomp) bounce(); } // kick it!
        else if (e.shell) { if (p.kickT > 0) continue; if (stomp) { e.vx = 0; e.shellT = 0; X().SND.stomp(); bounce(); p.kickT = 12; } else if (p.star > 0) kill(e, p); else hurt(p); } // a sliding shell hurts — jump on it to stop it
        else if (attacking || stomp) { kill(e, p); bounce(); }
        else hurt(p);
      }
    }
    for (const s of G.E.springs) { const g = hAt(s.x); if (!p.dead && Math.abs(p.x - s.x) < 13 && p.y >= g - 12 && p.y <= g + 2 && (p.on || p.vy >= 0)) { p.vx = p.on ? p.gs : p.vx; p.on = 0; p.plat = null; p.vy = -11.5; p.gs = 0; p.spin = false; p.jumping = false; p.air2 = false; s.t = G.time; X().SND.spring(); } }
    for (const s of G.E.pads) { const g = hAt(s.x); if (p.on && !p.plat && Math.abs(p.x - s.x) < 14 && Math.abs(p.y - g) < 6) { if (p.gs < 9) { p.gs = 9.5; X().SND.boost(); } p.face = 1; } }
    for (const s of G.E.spikes) { const g = hAt(s.x); if (!p.dead && p.x > s.x - 4 && p.x < s.x + s.w + 4 && p.y > g - 10 && p.y <= g + 2) { if (p.star > 0) continue; hurt(p); if (p.on) { p.on = 0; p.vy = -5; } } }
    // ❓ power boxes: smash one to get a power-up straight away (no maths here)
    for (const m of G.E.mons) { if (m.open || p.dead) continue; if (touch(m.x, m.y - 13, 20, 22)) { m.open = true; if (!p.on) p.vy = Math.min(p.vy, -4); X().SND.pop(); burst(m.x, m.y - 13, '#c8ccd6', 10, 2.5); G.stats.qAll++; givePow(p); } }
    for (const l of G.E.lamps) { if (!l.on && p.x > l.x && !p.dead) { l.on = true; G.cp = { x: l.x }; X().SND.cp(); say(L('Titik semak! ✨', 'Checkpoint! ✨'), 90); } }
    if (G.sign && !p.fin && !p.dead && p.x > G.sign.x) finish(p);
    if (!p.lg) p.lg = X().legOf(p.a, p.k);
    if ((p.spin || p.loop) && !p.dead) {
      const sp = Math.abs(p.on ? p.gs : p.vx), back = -(p.on ? Math.sign(p.gs) : Math.sign(p.vx)) || -p.face;
      if (p.on && sp > 1.5 && G.time % 2 === 0) G.parts.push({ x: p.x + back * 8, y: p.y - 2, vx: back * (0.6 + Math.random()), vy: -0.6 - Math.random() * 0.8, t: 16, col: 'rgba(235,225,205,.9)', s: 3 }); // rolling dust
      const fancy = p.lg.r === 'lagenda' ? 1 : p.lg.r === 'epik' ? 2 : 0;
      if (fancy && G.time % fancy === 0) G.parts.push({ x: p.x + (Math.random() - 0.5) * 16, y: p.y - 13 + (Math.random() - 0.5) * 16, vx: back * (1 + Math.random() * 1.5), vy: -0.5 - Math.random() * 0.6, t: fancy === 1 ? 24 : 14, col: G.time % 4 < 2 ? '#ffffff' : p.lg.aura, s: fancy === 1 ? 3 : 2 });
    }
    if (Math.abs(p.on ? p.gs : p.vx) > 6.5 || p.loop) { p.trail.push({ x: p.x, y: p.y, ang: p.ang, rot: p.rot, spin: p.spin || p.loop, face: p.face }); if (p.trail.length > 4) p.trail.shift(); } else if (p.trail.length) p.trail.shift();
    if (p.star > 0 && G.time % 3 === 0) G.parts.push({ x: p.x + (Math.random() - 0.5) * 24, y: p.y - 16 + (Math.random() - 0.5) * 24, vx: 0, vy: -0.4, t: 20, col: `hsl(${(G.time * 12) % 360},100%,70%)`, s: 2 });
    // camera for this player's view
    const look = clamp((p.on ? p.gs : p.vx) * 14, -90, 110);
    let tx = p.x - G.vw * 0.42 + look;
    if (G.lock && p.x > G.arena.x) { const a = G.arena; tx = G.vw >= a.w ? a.x + a.w / 2 - G.vw / 2 : clamp(tx, a.x, a.x + a.w - G.vw); }
    p.cam += (Math.max(0, tx) - p.cam) * (G.lock ? 0.1 : 0.2);
    const ty = clamp(p.y - VH * 0.6, -330, 0); p.camY += (ty - p.camY) * 0.12;
  }

  function step() {
    G.time++; const live = G.ps.filter((p) => !p.gone);
    if (G.online) { onlineTick(); if (G.startAt && Date.now() < G.startAt) return; }
    if (!G.over && live.some((p) => !p.fin && !p.dead)) G.frames++;
    if (G.msgT > 0) G.msgT--; if (G.shake > 0) G.shake *= 0.85; if (G.shake < 0.3) G.shake = 0;
    G.ps.forEach(stepPlayer);
    if (!live.length || G.ps.every((p) => p.gone)) { G.over = 1; results(); return; }
    // enemies move once (they wake up near any player)
    for (const e of G.E.enemies) {
      if (!e.alive) { if (e.dead > 0) e.dead--; continue; }
      if (!G.ps.some((p) => Math.abs(e.x - p.x) < 520)) continue;
      e.ph += 0.05; const f = G.espd;
      if (e.k === 'kelawar') { e.x += e.vx * f; if (e.x < e.x0 || e.x > e.x1) e.vx = -e.vx; e.y = e.base + Math.sin(e.ph * 1.5 * f) * 16 + 12; }
      else if (e.k === 'katak') { if (e.jy === undefined) e.jy = 0; e.jv = (e.jv || 0) + 0.25; e.jy = Math.min(0, e.jy + e.jv); if (e.jy === 0 && Math.sin(e.ph * 2 * f) > 0.95) e.jv = -4.5; e.x += e.vx * 0.8 * f; if (e.x < e.x0 || e.x > e.x1) e.vx = -e.vx; const g = hAt(e.x); if (g === g) e.y = g + e.jy; }
      else if (e.shell) { // a kicked shell slides along the ground and knocks out other enemies; falls into pits
        if (Math.abs(e.vx) < 0.1) { if (++e.shellT > 360) { e.shell = 0; e.vx = (Math.random() < 0.5 ? -1 : 1) * 0.6; e.x0 = e.x - 60; e.x1 = e.x + 60; } }
        else { const nx = e.x + e.vx, g = hAt(nx); if (g !== g) { e.alive = false; e.dead = 0; continue; } if (g < e.y - 12) { e.vx = -e.vx; X().SND.brick(); } else { e.x = nx; e.y = g; } if (Math.abs(e.x - (e.kx || e.x)) > 900) { e.alive = false; e.dead = 0; continue; }
          for (const o of G.E.enemies) if (o !== e && o.alive && Math.abs(o.x - e.x) < 16 && Math.abs(o.y - e.y) < 24) kill(o, e.by); }
      }
      else { const nx = e.x + e.vx * f, g = hAt(nx); if (g !== g || nx < e.x0 || nx > e.x1) e.vx = -e.vx; else { e.x = nx; e.y = g; } }
    }
    G.loose = G.loose.filter((r) => { r.vy += 0.12; r.x += r.vx; r.y += r.vy; const g = hAt(r.x); if (g === g && r.y > g - 6 && r.vy > 0) { r.y = g - 6; r.vy *= -0.75; } if (r.grab > 0) r.grab--; return --r.t > 0; });
    G.ps.forEach(interact);
    if (G.arena && !G.lock && G.ps.some((p) => !p.gone && p.x > G.arena.x + 30)) { G.lock = true; if (G.boss.st === 'wait') { G.boss.st = 'enter'; G.boss.t = 0; music(true, 'boss'); say(L('👑 Bos datang! Pijak kepalanya 3 kali!', '👑 Boss! Stomp its head 3 times!'), 200); } }
    if (G.sign && G.sign.spin) G.sign.spin += 0.35 * Math.max(0.05, 1 - G.sign.spin / 120);
    // the round ends when everyone still playing has finished — or 10 s after the first one in a race
    const racing = G.ps.filter((p) => !p.gone);
    if (!G.done && racing.length && racing.every((p) => p.fin)) G.done = 140;
    if (!G.done && G.ps.length > 1 && G.finN > 0) { G.raceT = (G.raceT || 600) - 1; if (G.raceT % 60 === 0 && G.raceT > 0) say(`⏳ ${G.raceT / 60}`, 50); if (G.raceT <= 0) G.done = 60; }
    if (G.done > 0 && --G.done === 0) { results(); return; }
    stepBoss();
    G.critters = G.critters.filter((c) => { c.vy += 0.15; c.x += c.vx; c.y += c.vy; const g = hAt(c.x); if (g === g && c.y > g) { c.y = g; c.vy = -3; } return --c.t > 0; });
    G.parts = G.parts.filter((q) => { q.x += q.vx; q.y += q.vy; q.vy += 0.15; return --q.t > 0; }); if (G.parts.length > 160) G.parts.splice(0, G.parts.length - 160);
  }

  function stepBoss() {
    const b = G.boss; if (!b || b.gone) return; const a = G.arena; b.t++;
    if (b.hurt > 0) b.hurt--;
    const sp = (1 + (3 - b.hp) * 0.3) * (0.9 + G.espd * 0.12), hoverY = GY - 110;
    const target = G.ps.filter((p) => !p.gone && !p.dead && p.x > a.x).sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0] || G.p;
    if (b.st === 'wait') return;
    if (b.st === 'enter') { b.y += (hoverY - b.y) * 0.05; if (b.t > 90) { b.st = 'hover'; b.t = 0; b.vx = -1.3 * sp; } }
    else if (b.st === 'hover') {
      b.x += b.vx; b.y = hoverY + Math.sin(b.t * 0.06) * 8; if (b.x < a.x + 40 || b.x > a.x + a.w - 40) b.vx = -b.vx;
      if (b.t % Math.round(80 / sp) === 0) { G.bombs.push({ x: b.x, y: b.y + 10, vy: 0, b: 0 }); X().beep(300, 120, 0.2, 'triangle', 0.05); }
      if (b.t > 200) { b.st = 'drop'; b.t = 0; }
    } else if (b.st === 'drop') { b.y += 4; if (b.y >= GY) { b.y = GY; b.st = 'dash'; b.t = 0; b.vx = (target.x < b.x ? -1 : 1) * 2.4 * sp; G.shake = 5; X().SND.stomp(); burst(b.x, GY, '#e9e1d0', 12, 3); } }
    else if (b.st === 'dash') { if (b.t < 40) { b.x += Math.sin(b.t) * 0.6; } else { b.x += b.vx; if (b.x < a.x + 34 || b.x > a.x + a.w - 34) { b.x = clamp(b.x, a.x + 34, a.x + a.w - 34); b.st = 'rise'; b.t = 0; G.shake = 4; } } }
    else if (b.st === 'rise') { b.y -= 2; if (b.y <= hoverY) { b.st = 'hover'; b.t = 0; b.vx = (b.x > a.x + a.w / 2 ? -1.3 : 1.3) * sp; } }
    else if (b.st === 'boom') { if (b.t % 6 === 0) { burst(b.x + (Math.random() - 0.5) * 60, b.y - 30 + (Math.random() - 0.5) * 40, ['#ffd23f', '#ff7a2e', '#ffffff'][b.t % 3], 8, 3); X().beep(120, 40, 0.2, 'sawtooth', 0.06); } b.y += 0.5; if (b.t > 110) { b.gone = true; for (let i = 0; i < 6; i++) G.critters.push({ x: b.x, y: b.y - 20, vx: (i - 2.5) * 0.7, vy: -3 - i * 0.3, t: 200 }); G.sign = { x: a.x + a.w - 60, spin: 0, drop: -140 }; } return; }
    G.bombs = G.bombs.filter((o) => { o.vy += 0.2; o.y += o.vy; if (o.y > GY - 6 && !o.b) { o.b = 1; o.vy = -3; burst(o.x, GY, '#ffd23f', 4, 2); } let hit = false; G.ps.forEach((p) => { if (!p.dead && !p.gone && Math.abs(o.x - p.x) < 12 && Math.abs(o.y - (p.y - 12)) < 16) { if (p.star > 0) hit = true; else hurt(p); } }); return !hit && o.y < GY + 20; });
    if (b.st !== 'boom' && !G.loose.length && b.t % 240 === 120 && G.ps.some((p) => !p.gone && !p.dead && p.rings === 0)) { for (let i = 0; i < 5; i++) G.loose.push({ x: a.x + 60 + Math.random() * (a.w - 120), y: GY - 200, vx: 0, vy: 0, t: 400, grab: 0 }); }
    if (b.hurt > 0) return;
    for (const p of G.ps) {
      if (p.dead || p.gone) continue;
      const top = b.y - b.h, pcy = p.y - 14;
      if (Math.abs(p.x - b.x) < b.w / 2 + 10 && pcy > top - 16 && pcy < b.y) {
        if ((p.vy > 0 && !p.on && p.y < top + 26) || p.star > 0) {
          b.hp--; b.hurt = 70; p.vy = -7.5; p.vx = (p.x < b.x ? -1 : 1) * 2; G.shake = 8; X().SND.boss(); burst(b.x, top, '#ffffff', 14, 4);
          if (b.hp <= 0) { b.st = 'boom'; b.t = 0; G.bombs = []; say(L('🎉 Bos kalah!', '🎉 Boss beaten!'), 160); music(false); setTimeout(() => X().voice(p.a, 'win'), 200); }
          else { say(b.hp === 2 ? L('Bagus! Lagi 2 kali!', 'Nice! 2 more!') : L('Satu lagi!', 'One more!'), 100); if (b.st === 'dash') { b.st = 'rise'; b.t = 0; } }
          break;
        } else hurt(p);
      }
    }
    if (G.sign && G.sign.drop < 0) G.sign.drop = Math.min(0, G.sign.drop + 4);
  }

  // ---------------- render ----------------
  // draw the whole game: one view for solo, a split screen (2–4 views) for multiplayer
  function renderAll() {
    if (G.ps.length === 1) { render(G.ctx, G.p, G.vw); return; }
    const L2 = G.layout, c = G.ctx;
    if (!G.vc || G.vc.width !== G.vw) { G.vc = document.createElement('canvas'); G.vc.width = G.vw; G.vc.height = VH; G.vctx = G.vc.getContext('2d'); G.vctx.imageSmoothingEnabled = false; G.vpat = null; }
    G.ps.forEach((p, i) => {
      const col = i % L2.cols, row = Math.floor(i / L2.cols), dx = col * G.vw, dy = row * VH;
      const pat = G.pat; G.pat = G.vpat; render(G.vctx, p, G.vw); G.vpat = G.pat; G.pat = pat;
      c.drawImage(G.vc, dx, dy);
      if (p.gone) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(dx, dy, G.vw, VH); c.fillStyle = '#fff'; c.font = 'bold 18px "Courier New", monospace'; c.textAlign = 'center'; c.fillText(L('Tiada nyawa', 'Out of lives'), dx + G.vw / 2, dy + VH / 2); }
      if (p.fin) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(dx, dy + VH / 2 - 22, G.vw, 44); c.fillStyle = '#ffd23f'; c.font = 'bold 26px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['🥇 1', '🥈 2', '🥉 3', '4'][p.fin - 1] || '', dx + G.vw / 2, dy + VH / 2); }
      c.fillStyle = PCOL[i]; c.fillRect(dx + 6, dy + 6, 34, 16); c.fillStyle = '#fff'; c.font = 'bold 12px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P' + (i + 1), dx + 23, dy + 14);
      c.strokeStyle = PCOL[i]; c.lineWidth = 3; c.strokeRect(dx + 1.5, dy + 1.5, G.vw - 3, VH - 3);
    });
    for (let i = G.ps.length; i < L2.cols * L2.rows; i++) { const dx = (i % L2.cols) * G.vw, dy = Math.floor(i / L2.cols) * VH; c.fillStyle = '#0b1e3f'; c.fillRect(dx, dy, G.vw, VH); }
  }
  // ---- ground pieces (cached pictures of the static ground) ----
  const GCW = 256;
  function groundChunk(ci) {
    G.gch = G.gch || new Map(); const hit = G.gch.get(ci); if (hit) { G.gch.delete(ci); G.gch.set(ci, hit); return hit; }
    const xa = ci * GCW, xb = Math.min(G.Hm.length - 1, xa + GCW); if (xa > G.Hm.length - 1) return null;
    let lo = Infinity, hi = -Infinity; for (let x = Math.max(0, xa - 14); x <= Math.min(G.Hm.length - 1, xb + 14); x++) { const v = G.Hm[x]; if (v === v) { if (v < lo) lo = v; if (v > hi) hi = v; } }
    if (lo === Infinity) { G.gch.set(ci, null); return null; }
    const y0 = Math.floor(lo - 24), y1 = Math.ceil(hi + VH * 1.6), cv = document.createElement('canvas'); cv.width = GCW; cv.height = y1 - y0;
    const c = cv.getContext('2d'), w = G.w, bot = y1 + 4; c.translate(-xa, -y0); G.pat = c.createPattern(songket(w), 'repeat');
    const x0 = Math.max(0, xa - 14), x1 = Math.min(G.Hm.length - 1, xb + 14);
    const runs = []; { let s = -1; for (let x = x0 - (x0 % 2); x <= x1 + 2; x += 2) { const v = x <= x1 ? G.Hm[x] : NaN; if (v === v && s < 0) s = x; if ((v !== v || x > x1) && s >= 0) { runs.push([s, Math.min(x, x1)]); s = -1; } } }
    runs.forEach(([a, b]) => {
      c.beginPath(); c.moveTo(a, bot); for (let x = a; x <= b; x += 2) c.lineTo(x, G.Hm[x]); c.lineTo(b, G.Hm[b]); c.lineTo(b, bot); c.closePath();
      c.fillStyle = G.pat; c.fill();
      const sh = c.createLinearGradient(0, GY - 60, 0, bot); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = sh; c.fill();
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(a, G.Hm[a], 3, bot - G.Hm[a]); c.fillRect(b - 3, G.Hm[b], 3, bot - G.Hm[b]);
      const line = (dy, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = a; x <= b; x += 2) { const y = G.Hm[x] + dy; if (x === a) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); };
      line(14, X().shade(w.dirt, -0.32), 12);
      const gold = w.deco === 'gua' ? '#c9a6ff' : w.deco === 'bandar' ? '#7fe7ff' : '#f2c14e';
      c.fillStyle = gold; for (let x = a - (a % 12); x < b - 11; x += 12) { const y1 = G.Hm[x], y2 = G.Hm[x + 12]; if (y1 !== y1 || y2 !== y2) continue; c.beginPath(); c.moveTo(x + 1, y1 + 9); c.lineTo(x + 11, y2 + 9); c.lineTo(x + 6, (y1 + y2) / 2 + 18); c.fill(); }
      c.fillStyle = X().shade(w.dirt, -0.32); for (let x = a - (a % 12); x < b - 11; x += 12) { const y1 = G.Hm[x], y2 = G.Hm[x + 12]; if (y1 !== y1 || y2 !== y2) continue; c.beginPath(); c.moveTo(x + 4, y1 + 10); c.lineTo(x + 8, y2 + 10); c.lineTo(x + 6, (y1 + y2) / 2 + 14); c.fill(); }
      line(6, X().shade(w.grass, -0.35), 3); line(3, w.grass, 7); line(0.5, X().shade(w.grass, 0.35), 2);
      c.fillStyle = X().shade(w.grass, -0.2); for (let x = a - (a % 8) + 8; x < b; x += 8) { const y = G.Hm[x]; if (y === y) c.fillRect(x, y + 6, 2, 3 + ((x / 8) % 3)); }
    });
    const out = { cv, y0 }; G.gch.set(ci, out); while (G.gch.size > 10) G.gch.delete(G.gch.keys().next().value);
    return out;
  }
  function render(c, p, VW) {
    const w = G.w, t = G.time;
    const VH = TG, cam = Math.round(p.cam), camY = Math.round(p.camY) - XT;
    const sx = G.shake ? (Math.random() - 0.5) * G.shake : 0, sy = G.shake ? (Math.random() - 0.5) * G.shake : 0;
    if (!G.skyGr) { G.skyGr = c.createLinearGradient(0, 0, 0, VH); G.skyGr.addColorStop(0, w.sky[0]); G.skyGr.addColorStop(1, w.sky[1]); } c.fillStyle = G.skyGr; c.fillRect(0, 0, VW, VH);
    const lite = document.documentElement.classList.contains('lite'); // slower phones: skip the light shafts and floating ambient bits
    const bgY = Math.round(-(camY + XT) * 0.15) + 30 + XT, sc = 1;
    const layer = (img, f, drift = 0, dy = 0) => { const W = 512 * sc, off = -(((cam * f + drift) % W) + W) % W; for (let x = off; x < VW; x += W) c.drawImage(img, Math.round(x), bgY + dy, W, 240 * sc); if (XT) for (let x = off; x < VW; x += W) c.drawImage(img, 0, 0, 512, 1, Math.round(x), 0, W, bgY + dy); };
    const look = G.bg.look;
    c.save(); c.translate(0, bgY - 30); X().skyFX(c, VW, 240, t, w, look); c.restore();
    layer(G.bg.mtn, 0.06); layer(G.bg.clouds, 0.04, t * 0.12); layer(G.bg.far, 0.2);
    c.save(); c.translate(0, bgY); X().bgLife(c, VW, t, w, cam * 0.72); c.restore();
    if (look.shafts && !lite) X().shafts(c, VW, VH, t);
    layer(G.bg.near, 0.4, 0, 6);
    // fill below the painted layers so the bottom never shows empty sky
    c.fillStyle = XT && look.liquid === 'sky' ? '#ffffff' : X().shade(w.near, -0.25); c.fillRect(0, bgY + 6 + 240, VW, VH);
    c.save(); c.translate(Math.round(-cam + sx), Math.round(-camY + sy));
    const x0 = Math.max(0, cam - 4), x1 = Math.min(G.Hm.length - 1, cam + VW + 4), bot = camY + VH + 8;
    // water/lava in pits
    const liq = look.liquid === 'lava' ? ['#ffe066', '#ff6a00', '#c01d00'] : look.liquid === 'swamp' ? ['#8fd3a8', '#3e8a5e', '#25553a'] : look.liquid === 'sky' ? ['#ffffff', 'rgba(255,255,255,.4)', '#ffffff'] : ['#a8ecff', '#3fb6e8', '#1565c0'];
    { let run = -1; for (let x = x0; x <= x1 + 1; x++) { const pit = x <= x1 && G.Hm[x] !== G.Hm[x]; if (pit && run < 0) run = x; if (!pit && run >= 0) { const top = GY + 30; const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, liq[1]); g.addColorStop(1, liq[2]); c.fillStyle = g; c.fillRect(run, top, x - run, bot - top); c.fillStyle = liq[0]; for (let k = run; k < x; k += 3) c.fillRect(k, top - 1 + Math.sin((k + t * 1.5) / 9) * 1.5, 3, 2); run = -1; } } }
    // ground: drawn once per 256-px piece into a picture and then just copied each frame (drawing the patterned,
    // outlined ground every frame was the heaviest part of Kancil on slower phones)
    for (let ci = Math.floor(x0 / GCW); ci <= Math.floor(x1 / GCW); ci++) { const ch = groundChunk(ci); if (ch) c.drawImage(ch.cv, ci * GCW, ch.y0); }
    // decorations on the ground
    G.E.deco.forEach((d) => { if (d.x < x0 - 30 || d.x > x1 + 30) return; const g = G.Hm[Math.round(d.x)]; if (g !== g) return; decoDraw(c, d, g, w, t); });
    // loops (behind the runner)
    G.E.loops.forEach((Lp) => { if (Lp.cx + Lp.r + 20 < x0 || Lp.cx - Lp.r - 20 > x1) return; const cy = Lp.gy - Lp.r; c.save(); c.lineWidth = 16; c.strokeStyle = G.pat; c.beginPath(); c.arc(Lp.cx, cy, Lp.r + 8, 0, 7); c.stroke(); c.lineWidth = 4; c.strokeStyle = w.grass; c.beginPath(); c.arc(Lp.cx, cy, Lp.r + 1, 0, 7); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = X().shade(w.grass, 0.4); c.beginPath(); c.arc(Lp.cx, cy, Lp.r - 1, 0, 7); c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(Lp.cx, cy, Lp.r + 16, 0, 7); c.stroke(); c.restore(); });
    // platforms
    if (!G.ppat) G.ppat = c.createPattern(songket(w), 'repeat'); G.E.plats.forEach((pl) => { if (pl.x + pl.w < x0 || pl.x > x1) return; c.fillStyle = G.ppat; c.fillRect(pl.x, pl.y, pl.w, 14); c.fillStyle = w.grass; c.fillRect(pl.x, pl.y, pl.w, 5); c.fillStyle = X().shade(w.grass, 0.35); c.fillRect(pl.x, pl.y, pl.w, 1); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(pl.x, pl.y + 12, pl.w, 2); c.fillStyle = X().shade(w.dirt, -0.2); c.beginPath(); c.moveTo(pl.x + 8, pl.y + 14); c.lineTo(pl.x + pl.w / 2, pl.y + 30); c.lineTo(pl.x + pl.w - 8, pl.y + 14); c.fill(); });
    // spikes, springs, speed pads
    G.E.spikes.forEach((s) => { const g = hAt(s.x); for (let k = 0; k < s.w; k += 8) { c.fillStyle = '#9aa0ab'; c.beginPath(); c.moveTo(s.x + k, g); c.lineTo(s.x + k + 4, g - 14); c.lineTo(s.x + k + 8, g); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(s.x + k + 3, g - 12, 1, 6); } c.fillStyle = '#5b616e'; c.fillRect(s.x, g - 2, s.w, 3); });
    G.E.springs.forEach((s) => { const g = hAt(s.x), pr = s.t && t - s.t < 10, top = pr ? g - 22 : g - 12; c.fillStyle = '#5b616e'; c.fillRect(s.x - 10, g - 4, 20, 4); c.strokeStyle = '#c8ccd6'; c.lineWidth = 2; c.beginPath(); for (let y = g - 4; y > top + 3; y -= 3) c.lineTo(s.x + (((g - y) / 3) % 2 ? -5 : 5), y); c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(s.x - 11, top - 2, 22, 6); c.fillStyle = '#fff2b0'; c.fillRect(s.x - 11, top - 2, 22, 2); c.fillStyle = '#e5484d'; c.fillRect(s.x - 11, top + 3, 22, 1); });
    G.E.pads.forEach((s) => { const g = hAt(s.x); c.fillStyle = '#3a3f55'; c.fillRect(s.x - 14, g - 3, 28, 4); for (let k = 0; k < 3; k++) { const on = ((t >> 2) + k) % 3 === 0; c.fillStyle = on ? '#ffffff' : '#7fe7ff'; c.beginPath(); c.moveTo(s.x - 12 + k * 8, g - 3); c.lineTo(s.x - 6 + k * 8, g - 6); c.lineTo(s.x - 12 + k * 8, g - 9); c.lineTo(s.x - 9 + k * 8, g - 6); c.fill(); } });
    // lamp posts and goal sign
    G.E.lamps.forEach((l) => { const g = hAt(l.x); c.fillStyle = '#3a3f55'; c.fillRect(l.x - 2, g - 40, 4, 40); c.save(); c.translate(l.x, g - 44); if (l.on) c.rotate(t * 0.3); c.fillStyle = l.on ? '#ff5d6c' : '#7fb8ff'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1, -4, 2, 2); c.restore(); });
    if (G.sign) { const s = G.sign, g = hAt(s.x) + (s.drop || 0); c.fillStyle = '#9aa0ab'; c.fillRect(s.x - 2, g - 40, 4, 40); const sw = Math.cos(s.spin || 0); c.save(); c.translate(s.x, g - 56); c.scale(sw, 1); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); c.fillStyle = '#b88a00'; c.lineWidth = 2; c.strokeStyle = '#b88a00'; c.stroke(); const wnr = G.ps.find((q) => q.fin === 1) || p; if (sw > 0 && s.spin) c.drawImage(X().animalSprite(wnr.a, wnr.k, 0), -12, -13, 24, 24); else { c.fillStyle = '#7c5cff'; c.font = 'bold 18px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⚡', 0, 1); } c.restore(); }
    // ❓ power boxes
    G.E.mons.forEach((m) => { if (m.x < x0 - 20 || m.x > x1 + 20) return; const y = m.y; if (m.open) { c.fillStyle = '#5b616e'; c.fillRect(m.x - 12, y - 6, 24, 6); c.fillStyle = '#9aa0ab'; c.fillRect(m.x - 12, y - 7, 24, 1); return; } c.fillStyle = '#c8ccd6'; c.fillRect(m.x - 13, y - 26, 26, 26); c.fillStyle = '#5b616e'; c.fillRect(m.x - 13, y - 4, 26, 4); c.fillStyle = '#1d1726'; c.fillRect(m.x - 10, y - 23, 20, 16); const hue = (t * 6 + m.x) % 360; c.fillStyle = `hsl(${hue},90%,62%)`; c.fillRect(m.x - 9, y - 22, 18, 14); c.fillStyle = '#fff'; c.font = 'bold 12px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((t >> 4) % 2 ? '?' : '✦', m.x, y - 15); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(m.x - 9, y - 22 + ((t >> 1) % 14), 18, 1); });
    // rings
    const rf = (t >> 3) % 4; G.E.rings.forEach((r) => { if (r.got || r.x < x0 - 10 || r.x > x1 + 10) return; c.drawImage(ringImg(rf), Math.round(r.x - 8), Math.round(r.y - 8)); });
    G.loose.forEach((r) => { if (r.t < 60 && (t >> 2) % 2) return; c.drawImage(ringImg((t >> 2) % 4), Math.round(r.x - 8), Math.round(r.y - 8)); });
    // enemies
    G.E.enemies.forEach((e) => { if ((!e.alive && !e.dead) || e.x < x0 - 30 || e.x > x1 + 30) return; const img = X().enemySprite(e.shell ? 'sshell' : e.k, e.shell ? (Math.abs(e.vx) > 1 ? (t >> 2) % 2 : e.shellT > 280 && (t >> 3) % 2 ? 2 : 0) : (t >> 4) % 2, e.k === 'ketam' ? '#e5484d' : ''); c.save(); c.translate(Math.round(e.x), Math.round(e.y)); if (e.vx > 0) c.scale(-1, 1); if (!e.alive) { c.globalAlpha = e.dead / 30; c.scale(1, 0.4); } c.drawImage(img, -16, -30, 32, 32); c.restore(); });
    G.critters.forEach((q) => c.drawImage(critterImg((t >> 3) % 2), Math.round(q.x - 5), Math.round(q.y - 9)));
    // boss
    const b = G.boss; if (b && !b.gone && b.st !== 'wait') { const img = X().bossSprite((t >> 4) % 2, G.w.boss, b.hurt > 0 && (t >> 2) % 2); c.save(); c.translate(Math.round(b.x), Math.round(b.y)); if (b.vx > 0) c.scale(-1, 1); if (b.st === 'hover' || b.st === 'enter' || b.st === 'rise') { c.fillStyle = 'rgba(127,231,255,.6)'; for (let k = 0; k < 3; k++) c.fillRect(-20 + k * 16, 2 + ((t + k * 3) % 6), 8, 4); } c.drawImage(img, -42, -64, 84, 72); c.restore();
      if (b.st !== 'boom') for (let i = 0; i < 3; i++) { c.fillStyle = i < b.hp ? '#ff5d6c' : 'rgba(0,0,0,.25)'; c.fillRect(Math.round(b.x) - 20 + i * 14, Math.round(b.y) - 76, 12, 5); } }
    G.bombs.forEach((o) => { c.fillStyle = '#4a7a2a'; c.beginPath(); c.arc(o.x, o.y, 6, 0, 7); c.fill(); c.fillStyle = '#8fd34a'; for (let k = 0; k < 8; k++) { const a = k * PI / 4 + t * 0.1; c.fillRect(o.x + Math.cos(a) * 7 - 1, o.y + Math.sin(a) * 7 - 1, 2, 2); } });
    // runner: after-images, then the animal (spinning ball when jumping/rolling)
    const multi = G.ps.length > 1;
    [...G.ps.filter((q) => q !== p), p].forEach((q) => {
      if (q.gone || Math.abs(q.x - cam - VW / 2) > VW) return;
      q.trail.forEach((tq, i) => { c.globalAlpha = 0.12 + i * 0.06; drawRunner(c, q, tq, t, true); }); c.globalAlpha = 1;
      if (!(q.inv > 0 && (t >> 2) % 2 && !q.dead)) drawRunner(c, q, q, t, false);
      if (multi) { c.fillStyle = PCOL[q.i]; c.fillRect(Math.round(q.x) - 9, Math.round(q.y) - 50, 18, 10); c.fillStyle = '#fff'; c.font = 'bold 8px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P' + (q.i + 1), Math.round(q.x), Math.round(q.y) - 45); }
    });
    G.parts.forEach((q) => { c.fillStyle = q.col; c.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); });
    c.restore();
    if (!lite) X().ambient(c, VW, VH, t, look.amb, cam);
    if (G.online) {
      // friends as ghosts
      c.save(); c.translate(-cam, -camY);
      Object.values(G.ghosts).forEach((g) => { if (Math.abs(g.x - cam - VW / 2) > VW) return; const mv = Math.abs(g.tx - g.x) > 0.5 ? Math.max(1, g.m || 3) : 0, gp = { a: g.a || 'kancil', k: g.k || 'coklat', on: !g.sp, gs: mv, vx: mv, spin: !!g.sp, face: g.face || 1, rot: g.rot, ang: 0, x: g.x, y: g.y, fin: g.fin, trail: [] }; drawRunner(c, gp, gp, t, false); c.fillStyle = PCOL[(g.seat || 1) % 4]; c.font = 'bold 8px "Courier New", monospace'; const nm = String(g.name || '').slice(0, 10), wd = c.measureText(nm).width + 6; c.fillRect(Math.round(g.x - wd / 2), Math.round(g.y) - 50, Math.round(wd), 10); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, Math.round(g.x), Math.round(g.y) - 45); });
      c.restore();
      // race bar: who is ahead
      const bx = 60, bw = VW - 120, end = G.sign ? G.sign.x : G.len, pos = (x) => bx + clamp(x / end, 0, 1) * bw;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(bx - 4, 6, bw + 8, 10); c.fillStyle = '#ffd23f'; c.fillRect(bx + bw, 4, 3, 14);
      Object.values(G.ghosts).forEach((g) => { c.fillStyle = PCOL[(g.seat || 1) % 4]; c.beginPath(); c.arc(pos(g.fin ? end : g.x), 11, 4, 0, 7); c.fill(); });
      c.fillStyle = '#ff5d6c'; c.beginPath(); c.arc(pos(p.x), 11, 5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
      { const nm = String(CFG.name || L('Kamu', 'You')).slice(0, 10); c.font = 'bold 8px "Courier New", monospace'; const wd = c.measureText(nm).width + 6, x = Math.round(p.x - cam), y = Math.round(p.y - camY) - 50; c.fillStyle = PCOL[0]; c.fillRect(Math.round(x - wd / 2), y, Math.round(wd), 10); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, x, y + 5); }
      if (G.startAt && Date.now() < G.startAt + 800) { const n = Math.ceil((G.startAt - Date.now()) / 1000); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, VW, VH); c.fillStyle = '#fff'; c.font = 'bold 54px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n > 0 ? String(n) : L('MULA!', 'GO!'), VW / 2, VH / 2); }
    }
  }
  function drawRunner(c, p, q, t, ghost) {
    const spin = q === p ? (p.spin && !p.on) || (p.spin && p.on) || p.loop || p.crouch && p.charge > 0 : q.spin;
    c.save(); c.translate(Math.round(q.x), Math.round(q.y));
    if (p.dead && !ghost) { c.translate(0, -16); c.rotate(PI); c.drawImage(X().animalSprite(p.a, p.k, 3), -18, -18, 36, 36); c.restore(); return; }
    if (spin) {
      c.translate(0, -13); c.rotate((q.rot || 0) * (p.face || 1));
      if (!ghost) X().auraFx(c, p.a, p.k, 0, 0, 28, t); const sk = X().skinOf(p.a, p.k); c.fillStyle = sk[6]; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill();
      c.save(); c.beginPath(); c.arc(0, 0, 12, 0, 7); c.clip(); c.drawImage(X().animalSprite(p.a, p.k, 3), -16, -17, 32, 32); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 11, 0, 1.2); c.stroke(); c.beginPath(); c.arc(0, 0, 11, PI, PI + 1.2); c.stroke();
      // rolling: swirl lines around the ball; Legendary adds a glowing ring in its aura colour
      const lg = p.lg || X().legOf(p.a, p.k);
      c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 3; k++) { const a0 = t * 0.35 + k * 2.1; c.beginPath(); c.arc(0, 0, 16 + k, a0, a0 + 0.9); c.stroke(); }
      if (!ghost && (lg.r === 'lagenda' || lg.r === 'epik')) { c.strokeStyle = lg.aura; c.globalAlpha = 0.55 + 0.35 * Math.sin(t * 0.3); c.lineWidth = lg.r === 'lagenda' ? 3 : 2; c.beginPath(); c.arc(0, 0, 15.5, 0, 7); c.stroke(); c.globalAlpha = 1; }
    } else {
      const sp = Math.abs(p.on ? p.gs : p.vx), fr = !p.on ? 3 : p.skid ? 0 : sp > 0.3 ? 5 + (Math.floor(t / (sp > 5 ? 1.5 : sp > 2.5 ? 2.5 : 4)) % 6) : p.fin ? (t >> 3) % 2 ? 3 : 0 : X().idleFrame(t);
      if (p.on && !p.plat && Math.abs(q.ang || 0) > 0.15) c.rotate(q.ang);
      if (p.loop) c.rotate(q.ang);
      c.scale(q.face < 0 ? -1 : 1, 1); if (p.skid) c.rotate(-0.25);
      if (!ghost) X().auraFx(c, p.a, p.k, 0, -17, 30, t); c.drawImage(X().animalSprite(p.a, p.k, fr), -18, -34, 36, 36);
      if (sp > 5.5 && p.on && !ghost) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-18 - k * 6, -24 + k * 7); c.lineTo(-30 - k * 6 - (t % 4) * 3, -24 + k * 7); c.stroke(); } }
    }
    c.restore();
    if (ghost) return;
    const cy = q.y - 15;
    if (p.shoes > 0) { c.fillStyle = (t >> 2) % 2 ? '#e5484d' : '#ffffff'; c.fillRect(q.x - 9, q.y - 3, 7, 3); c.fillRect(q.x + 2, q.y - 3, 7, 3); }
    if (p.shield === 'bubble') { c.strokeStyle = 'rgba(160,230,255,.9)'; c.fillStyle = 'rgba(120,210,255,.22)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, cy, 22 + Math.sin(t / 6), 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(q.x - 12, cy - 14, 5, 3); }
    if (p.shield === 'magnet') { c.strokeStyle = `rgba(255,${200 + (t % 2) * 55},60,.9)`; c.lineWidth = 2; c.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * PI * 2, r = 22 + ((k + (t >> 1)) % 2) * 3; c.lineTo(q.x + Math.cos(a) * r, cy + Math.sin(a) * r); } c.stroke(); }
    if (p.crouch && p.charge > 0) { c.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < p.charge; k++) c.fillRect(q.x - p.face * (14 + k * 3), q.y - 3 - (k % 2) * 2, 2, 2); }
  }
  function decoDraw(c, d, g, w, t) {
    const x = d.x, sway = Math.sin(t * 0.05 + x) * 1.5;
    if (w.deco === 'gua') { c.fillStyle = ['rgba(127,231,255,.85)', 'rgba(190,140,255,.85)'][d.k % 2]; c.beginPath(); c.moveTo(x - 5, g + 2); c.lineTo(x, g - 14 - d.k * 3); c.lineTo(x + 5, g + 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x - 1, g - 10, 1, 6); return; }
    if (w.deco === 'bandar') { if (d.k > 1) return; c.fillStyle = '#3a3f55'; c.fillRect(x - 1, g - 34, 3, 34); c.fillRect(x - 1, g - 34, 8, 2); const gl = c.createRadialGradient(x + 7, g - 30, 1, x + 7, g - 30, 14); gl.addColorStop(0, 'rgba(255,240,170,.8)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = gl; c.fillRect(x - 8, g - 44, 30, 30); c.fillStyle = '#fff3b0'; c.fillRect(x + 5, g - 32, 4, 3); return; }
    if (w.deco === 'pantai' && d.k === 0) { c.fillStyle = '#ff9a8f'; c.beginPath(); c.arc(x, g - 2, 4, PI, 0); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - 1, g - 5, 1, 3); return; }
    // hibiscus (bunga raya) on a stem, swaying
    c.strokeStyle = '#2e8b3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, g); c.quadraticCurveTo(x + sway, g - 10, x + sway, g - 18 - d.k * 2); c.stroke();
    c.fillStyle = '#3f9b3a'; c.beginPath(); c.ellipse(x - 4, g - 8, 4, 2, -0.5, 0, 7); c.fill();
    const fx = x + sway, fy = g - 20 - d.k * 2; c.fillStyle = d.k === 3 ? '#ffd23f' : '#e5304d';
    for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + t * 0.01; c.beginPath(); c.ellipse(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.5, 2.5, a, 0, 7); c.fill(); }
    c.fillStyle = '#fff2b0'; c.fillRect(fx - 1, fy - 1, 2, 2);
  }

  // ---------------- online race: everyone on their own device (rooms races/{code} with game:'kancil'; link + guest join) ----------------
  const ON = { code: '', room: null, ps: {}, offs: [], err: '', busy: false, sent: '', pending: '' };
  const roomLink = (code) => location.origin + location.pathname + '#/kancil?room=' + code;
  const GUEST = { on: false, db: null, uid: null };
  const sy = () => window.Sync, myId = () => (GUEST.on ? GUEST.uid : sy() && sy().user && sy().user.uid);
  const rref = (c) => (GUEST.on ? GUEST.db : sy().db).collection('races').doc(c);
  const canGuest = () => !!(sy() && sy().liveApp);
  async function asGuest() { const g = await sy().liveApp(); Object.assign(GUEST, { on: true, db: g.db, uid: g.uid }); }
  const FV = () => window.firebase.firestore.FieldValue;
  const permErr = (e) => (/permission/i.test(e.message) ? L('Belum boleh — admin perlu Publish peraturan Firestore terkini.', 'Not yet — the admin must Publish the latest Firestore rules.') : e.message);
  function onOff() { ON.offs.forEach((f) => { try { f(); } catch (e) { /* */ } }); ON.offs = []; }
  function pset(extra) { return rref(ON.code).collection('p').doc(myId()).set(Object.assign({ name: CFG.name || 'Pemain', a: SAVE.ksel.a, k: SAVE.ksel.k, at: Date.now() }, extra || {}), { merge: true }); }
  function listen(code) {
    onOff(); ON.code = code;
    ON.offs.push(rref(code).onSnapshot((s) => {
      if (!s.exists) { ON.err = L('Bilik telah ditutup.', 'The room was closed.'); ON.room = null; ON.code = ''; onOff(); if (SCREEN !== 'menu') { G = null; show('online'); } return; }
      const d = window.Sync.tidy(s.data()), prev = ON.room; ON.room = d;
      if (!(d.seats || []).includes(myId())) { ON.err = L('Kamu telah dikeluarkan dari bilik.', 'You were removed from the room.'); ON.room = null; ON.code = ''; onOff(); G = null; show('online'); return; }
      if (d.state === 'play' && (!prev || prev.state !== 'play' || prev.round !== d.round)) { startRace(d); return; }
      if (d.state === 'lobby' && prev && prev.state !== 'lobby') { pset({ ready: false, fin: 0 }); G = null; show('online'); return; }
      if (SCREEN === 'online') show('online');
    }, (e) => { ON.err = e.message; if (SCREEN === 'online') show('online'); }));
    ON.offs.push(rref(code).collection('p').onSnapshot((q) => {
      ON.ps = {}; q.forEach((d) => { ON.ps[d.id] = window.Sync.clean(d.data()); });
      if (G && G.online) Object.entries(ON.ps).forEach(([id, v]) => { if (id === myId()) return; const g = G.ghosts[id] || (G.ghosts[id] = { x: v.x || 60, y: v.y || GY, rot: 0 }); Object.assign(g, { seat: ((ON.room && ON.room.seats) || []).indexOf(id), name: v.name, a: v.a, k: v.k, sp: v.s, face: v.d || 1, fin: v.fin, m: v.m || 0 }); if (v.x != null && v.at !== g.at) { if (g.at && g.lt != null && G.time > g.lt) g.vx = Math.max(-14, Math.min(14, (v.x - g.sx) / (G.time - g.lt))); else g.vx = 0; g.sx = v.x; g.lt = G.time; g.at = v.at; g.tx = v.x; g.ty = v.y; } if (g.tx == null) { g.tx = g.x; g.ty = g.y; } });
      if (SCREEN === 'online' || SCREEN === 'result') show(SCREEN);
    }));
  }
  const wrongGame = (d, code) => { const gm = d.game || 'piksel'; if (gm === 'kancil') return false; destroy(); location.hash = '#/' + gm + '?room=' + code; return true; };
  async function onCreate() {
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code = ''; for (let i = 0; i < 6; i++) code += CH[(Math.random() * CH.length) | 0];
      await rref(code).set({ host: myId(), seats: [myId()], state: 'lobby', level: String(topLv()), startAt: 0, round: 0, created: Date.now(), game: 'kancil' });
      ON.code = code; await pset({ ready: false, fin: 0 }); listen(code);
    } catch (e) { ON.err = permErr(e); }
    ON.busy = false; show('online');
  }
  async function onJoin(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { ON.err = L('Kod bilik ada 6 huruf/nombor.', 'Room codes have 6 letters/numbers.'); show('online'); return; }
    if (ON.busy) return; ON.busy = true; ON.err = '';
    try { const s = await rref(code).get(); if (!s.exists) throw new Error(L('Bilik tidak dijumpai.', 'Room not found.')); const d = s.data();
      if (wrongGame(d, code)) { ON.busy = false; return; }
      if (d.state !== 'lobby') throw new Error(L('Perlumbaan sudah bermula. Tunggu pusingan seterusnya.', 'The race has started. Wait for the next round.'));
      if (!(d.seats || []).includes(myId())) { if ((d.seats || []).length >= 4) throw new Error(L('Bilik penuh (4 pemain).', 'Room is full (4 players).')); await rref(code).update({ seats: FV().arrayUnion(myId()) }); }
      ON.code = code; await pset({ ready: false, fin: 0 }); listen(code);
    } catch (e) { ON.err = permErr(e); }
    ON.busy = false; show('online');
  }
  async function onLeave() {
    const r = ON.room, code = ON.code; onOff(); ON.room = null; ON.code = ''; ON.ps = {};
    try { if (r && r.host === myId()) { await Promise.all((r.seats || []).map((id) => rref(code).collection('p').doc(id).delete().catch(() => {}))); await rref(code).delete(); }
      else if (code) { await rref(code).update({ seats: FV().arrayRemove(myId()) }).catch(() => {}); await rref(code).collection('p').doc(myId()).delete().catch(() => {}); } } catch (e) { /* */ }
  }
  function startRace(d) {
    const lv = LEVELS[+d.level - 1] || LEVELS[0];
    newGame(lv, [{ a: SAVE.ksel.a, k: SAVE.ksel.k, name: CFG.name, ctrl: 'solo' }], { fresh: true });
    RUN.lives = 999; G.online = 1; G.ghosts = {}; G.startAt = d.startAt;
    show('game');
  }
  function onlineTick() { // send my position a few times a second; glide the others smoothly
    const p = G.p;
    if (G.time % 20 === 0 && !p.fin && !(ON.wip && Date.now() - ON.wip < 3000)) { const s = [Math.round(p.x), Math.round(p.y), p.spin || p.loop ? 1 : 0, p.face].join(); if (s !== ON.sent) { ON.sent = s; ON.wip = Date.now(); rref(ON.code).collection('p').doc(myId()).set({ x: Math.round(p.x), y: Math.round(p.y), s: p.spin || p.loop ? 1 : 0, d: p.face, m: Math.round(Math.abs(p.on ? p.gs : p.vx) * 10) / 10, at: Date.now() }, { merge: true }).catch(() => {}).then(() => { ON.wip = 0; }); } }
    Object.values(G.ghosts).forEach((g) => { if (g.vx && G.time - (g.lt || 0) < 40) { g.tx += g.vx; if (!g.sp) g.ty = hAt(g.tx); } g.x += (g.tx - g.x) * 0.3; g.y += (g.ty - g.y) * 0.3; g.rot = (g.rot || 0) + 0.4; }); // friends keep running at their speed between updates, along the ground
  }
  function onlineFinish(p) { rref(ON.code).collection('p').doc(myId()).set({ fin: Math.max(1, Date.now() - G.startAt), x: Math.round(p.x), y: Math.round(p.y) }, { merge: true }).catch(() => {}); }
  function joinFromLink(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (code.length !== 6) return;
    ON.pending = code; if (ON.code === code) { show('online'); return; }
    const go = () => { ON.pending = ''; if (ON.code) onLeave().then(() => onJoin(code)); else onJoin(code); };
    if (myId()) go();
    else if (canGuest()) { ON.busy = true; show('online'); asGuest().then(() => { ON.busy = false; go(); }).catch((e) => { ON.busy = false; ON.pending = code; ON.err = e.message; show('online'); }); }
    else show('online');
  }
  function vOnline() {
    const head = (back) => `${top(back)}<h2>👥 ${L('Main Bersama Dalam Talian', 'Play Together Online')}</h2>${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}`;
    if (!myId()) return `<div class="pk-scr pk-online">${head('menu')}<div class="pk-card center">${ON.pending ? `<p>🔗 ${L('Kamu dijemput ke bilik', 'You are invited to room')} <span class="pk-codebig">${esc(ON.pending)}</span></p>` : ''}
      ${canGuest() ? `<button class="pk-btn big gold" data-kk="oguest" ${ON.busy ? 'disabled' : ''}>🎮 ${L('Main sebagai tetamu', 'Play as a guest')}</button><p class="pk-help">${L('Tidak perlu akaun — nama dari profil peranti ini digunakan.', "No account needed — the name from this device's profile is used.")}</p>` : ''}
      <p>🔑 ${L('Atau log masuk (akaun murid / ibu bapa) untuk guna akaun sendiri.', 'Or log in (student / parent account) to use your own account.')}</p></div></div>`;
    const r = ON.room;
    if (!r) return `<div class="pk-scr pk-online">${head('menu')}
      <div class="pk-card"><h3>➕ ${L('Cipta bilik', 'Create a room')}</h3><p>${L('Dapat pautan dan kod — hantar kepada 1–3 kawan. Setiap orang main di telefon sendiri.', 'Get a link and a code — send it to 1–3 friends. Everyone plays on their own phone.')}</p><button class="pk-btn gold" data-kk="oc" ${ON.busy ? 'disabled' : ''}>${L('Cipta bilik', 'Create room')}</button></div>
      <div class="pk-card"><h3>🔑 ${L('Sertai bilik', 'Join a room')}</h3><input class="pk-code" id="kkCode" maxlength="6" placeholder="ABC123" autocomplete="off" value="${esc(ON.pending)}"><button class="pk-btn" data-kk="oj" ${ON.busy ? 'disabled' : ''}>${L('Sertai', 'Join')}</button></div>
      <p class="pk-help">👻 ${L('Semua haiwan berlari dalam peringkat yang sama — kamu nampak kawan dengan nama mereka, dan bar di atas tunjuk siapa di depan!', 'All the animals run in the same level — you see your friends with their names, and the bar at the top shows who is ahead!')}</p></div>`;
    const host = r.host === myId(), ids = r.seats || [], allReady = ids.length >= 2 && ids.every((id) => (ON.ps[id] || {}).ready || id === r.host), meReady = (ON.ps[myId()] || {}).ready;
    const lvls = LEVELS.slice(0, topLv()).reverse(); if (!lvls.find((l) => l.key === r.level) && LEVELS[+r.level - 1]) lvls.unshift(LEVELS[+r.level - 1]);
    const link = roomLink(ON.code), msg = L('Jom lumba Kancil Kilat dengan saya! Kod bilik: ', 'Race me in Kancil Kilat! Room code: ') + ON.code + ' — ' + link;
    return `<div class="pk-scr pk-online">${top()}<h2>👥 ${L('Bilik', 'Room')} <span class="pk-codebig">${esc(ON.code)}</span></h2>${ON.err ? `<div class="pk-err">⚠️ ${esc(ON.err)}</div>` : ''}
      ${r.state === 'lobby' && ids.length < 4 ? `<div class="pk-card pk-share"><b>🔗 ${L('Jemput kawan dengan pautan', 'Invite friends with a link')}</b><input class="pk-link" readonly value="${esc(link)}" onclick="this.select()">
        <div class="pk-row"><button class="pk-btn gold" data-kk="ocopy">📋 ${L('Salin pautan', 'Copy link')}</button><a class="pk-btn wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">💬 WhatsApp</a>${navigator.share ? `<button class="pk-btn" data-kk="oshare">📤 ${L('Kongsi', 'Share')}</button>` : ''}</div>
        <small>${L('Kawan buka pautan dan terus masuk bilik ini — akaun tidak diperlukan.', 'Friends open the link and land straight in this room — no account needed.')}</small></div>` : ''}
      <div class="pk-card"><div class="pk-plist">${ids.map((id, i) => { const v = ON.ps[id] || {}; return `<div class="pk-pl" style="--c:${PCOL[i % 4]}">${v.a ? img(v.a, v.k, 0) : '⏳'}<b>${esc(v.name || '…')}${id === r.host ? ' 👑' : ''}${id === myId() ? ' (' + L('kamu', 'you') + ')' : ''}</b><span>${id === r.host ? L('Hos', 'Host') : v.ready ? '✅ ' + L('Sedia', 'Ready') : '⏳ ' + L('Belum sedia', 'Not ready')}</span>${host && id !== myId() ? `<button class="pk-x" data-kk="okick:${id}" title="${L('Keluarkan', 'Remove')}">✕</button>` : ''}</div>`; }).join('')}</div>
      ${host ? `<label class="pk-lsel">${L('Peringkat', 'Level')}: <select data-kk-change="olv">${lvls.map((l) => `<option value="${l.key}" ${l.key === r.level ? 'selected' : ''}>${esc(lvName(l))}</option>`).join('')}</select></label>
        <button class="pk-btn big gold" data-kk="ostart" ${allReady ? '' : 'disabled'}>🏁 ${L('Mula perlumbaan', 'Start the race')}</button>${allReady ? '' : `<small class="pk-help">${L('Perlu sekurang-kurangnya 2 pemain dan semua tekan Sedia.', 'Needs at least 2 players and everyone pressing Ready.')}</small>`}`
        : `<p>🗺️ ${esc(lvName(LEVELS[+r.level - 1] || LEVELS[0]))}</p><button class="pk-btn big ${meReady ? '' : 'gold'}" data-kk="oready">${meReady ? '✅ ' + L('Sedia! (tekan untuk batal)', 'Ready! (tap to cancel)') : '🙋 ' + L('Saya sedia', "I'm ready")}</button>`}
      <button class="pk-btn" data-kk="oleave">🚪 ${L('Keluar bilik', 'Leave room')}</button></div>
      <p class="pk-help">🦌 ${L('Watak kamu', 'Your runner')}: ${img(SAVE.ksel.a, SAVE.ksel.k, 0)} ${L('(tukar di menu utama)', '(change it on the main menu)')}</p></div>`;
  }
  function onlineAction(a, x) {
    if (a === 'oguest') { if (ON.busy) return true; ON.busy = true; ON.err = ''; show('online'); asGuest().then(() => { ON.busy = false; const c = ON.pending; ON.pending = ''; if (c) onJoin(c); else show('online'); }).catch((e) => { ON.busy = false; ON.err = e.message; show('online'); }); return true; }
    if (a === 'oc') { onCreate(); return true; }
    if (a === 'oj') { onJoin((ROOT.querySelector('#kkCode') || {}).value); return true; }
    if (a === 'oready') { pset({ ready: !(ON.ps[myId()] || {}).ready }).catch((e) => { ON.err = e.message; show('online'); }); return true; }
    if (a === 'ostart') { const r = ON.room; rref(ON.code).update({ state: 'play', startAt: Date.now() + 4500, round: (r.round || 0) + 1, level: r.level }).catch((e) => { ON.err = e.message; show('online'); }); return true; }
    if (a === 'okick') { rref(ON.code).update({ seats: FV().arrayRemove(x) }).then(() => rref(ON.code).collection('p').doc(x).delete()).catch((e) => { ON.err = e.message; show('online'); }); return true; }
    if (a === 'oleave') { onLeave().then(() => show('online')); return true; }
    if (a === 'olobby') { rref(ON.code).update({ state: 'lobby' }).catch(() => {}); return true; }
    if (a === 'ocopy') { const link = roomLink(ON.code); (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).catch(() => { const i = ROOT.querySelector('.pk-link'); if (i) { i.select(); try { document.execCommand('copy'); } catch (e) { /* */ } } }); X().SND.notify(); const b = ROOT.querySelector('[data-kk=ocopy]'); if (b) b.textContent = '✅ ' + L('Disalin!', 'Copied!'); return true; }
    if (a === 'oshare') { navigator.share({ title: 'Kancil Kilat', text: L('Jom lumba dengan saya! Kod bilik: ', 'Race me! Room code: ') + ON.code, url: roomLink(ON.code) }).catch(() => {}); return true; }
    return false;
  }

  // ---------------- screens ----------------
  const spr = new Map();
  const sprURL = (a, k, fr = 0) => { const key = a + k + fr; if (!spr.has(key)) spr.set(key, X().animalSprite(a, k, fr).toDataURL()); return spr.get(key); };
  const img = (a, k, fr = 0, cls = '') => `<img class="pk-spr ${cls}" src="${sprURL(a, k, fr)}" alt="">`;
  const strip = (a, k) => { const key = 'strip' + a + k; if (!spr.has(key)) { const cv = document.createElement('canvas'), f0 = X().animalSprite(a, k, 5); cv.width = f0.width * 6; cv.height = f0.height; const c = cv.getContext('2d'); for (let i = 0; i < 6; i++) c.drawImage(X().animalSprite(a, k, 5 + i), i * f0.width, 0); spr.set(key, cv.toDataURL()); } return spr.get(key); };
  const fmtT = (f) => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function chars() { const out = X().combos(); if (!out.some((o) => o.a === 'kancil' && o.k === 'coklat')) out.unshift({ a: 'kancil', k: 'coklat' }); return out; }
  const top = (back) => `<div class="pk-top">${back ? `<button class="pk-ib" data-kk="${back}">◀</button>` : `<button class="pk-ib" data-kk="exit" title="${L('Keluar', 'Exit')}">✕</button>`}<span class="pk-coins">🪙 <b>${SAVE.coins}</b></span><button class="pk-ib" data-kk="music">${SAVE.music ? '🎵' : '🔇'}</button></div>`;
  let MAPW = 0;
  function show(s) {
    document.documentElement.classList.remove('pk-free');
    SCREEN = s; if (!ROOT) return; if (s !== 'game') music(false);
    ROOT.innerHTML = ({ menu: vMenu, map: vMap, online: vOnline, game: vGame, result: vResult }[s] || vMenu)() + '<div class="pk-toast"></div>';
    if (s === 'game') setupGame();
    if (s === 'result') { const gb = ROOT.querySelector('.pk-gain b'); if (gb && RES && RES.reward) X().countUp(gb, RES.reward); }
  }
  function vMenu() {
    const cs = chars(), sel = SAVE.ksel, an = X().AN[sel.a], sk = X().skinOf(sel.a, sel.k), pwTxt = { speed: L('Lompat lagi di udara: pecut ke depan!', 'Jump again in the air: dash forward!'), double: L('Lompat dua kali', 'Double jump'), high: L('Lompat lebih tinggi', 'Extra jump'), pound: L('Lompat lagi: hentak ke bawah!', 'Jump again: slam down!'), dash: L('Lompat lagi: terkam ke depan', 'Jump again: pounce forward'), glide: L('Tahan lompat: melayang', 'Hold jump: glide') }[an.pw];
    return `<div class="pk-scr pk-menu kk-menu">${top()}
      <h1 class="pk-title kk-title"><span>⚡ SANG</span><b>KANCIL KILAT</b></h1>
      <div class="kk-runway"><div class="kk-run" style="background-image:url(${strip(sel.a, sel.k)})"></div><div class="kk-lines"></div></div>
      <div class="pk-hero"><div><b>${esc(L(sk[1], sk[2]))}</b><small>${esc(L(an.ms, an.en))} · ${pwTxt}</small></div></div>
      <div class="kk-chars">${cs.map((o) => `<button class="kk-ch ${o.a === sel.a && o.k === sel.k ? 'on' : ''}" data-kk="ch:${o.a}:${o.k}" title="${esc(L(X().skinOf(o.a, o.k)[1], X().skinOf(o.a, o.k)[2]))}">${img(o.a, o.k, 0)}</button>`).join('')}</div>
      <div class="pk-menubtns"><button class="pk-big c4" data-kk="map">▶ ${L('Mula Berlari', 'Start Running')}<small>${L('1000 peringkat · 8 tema Malaysia · bos setiap 10', '1000 levels · 8 Malaysian themes · a boss every 10')} · 🏆 ${topLv()}</small></button>
      <button class="pk-big c3" data-kk="online">👥 ${L('Main Bersama Dalam Talian', 'Play Together Online')}<small>${L('2–4 pemain, setiap orang di telefon sendiri — jemput dengan pautan', '2–4 players, each on their own phone — invite with a link')}</small></button>
      <button class="pk-big c6" data-kk="play:1">❓ ${L('Cara Main', 'How to Play')}<small>${L('Belajar langkah demi langkah di Peringkat 1', 'Learn step by step in Level 1')}</small></button>
</div>
      <p class="pk-help">⌨️ ${L('← →: lari · ↑ / Space: lompat berpusing · ↓: berguling · ↓ + lompat berulang, lepas ↓: pecut pusing!', '← →: run · ↑ / Space: spin jump · ↓: roll · hold ↓ + tap jump, release ↓: spin dash!')}<br>💍 ${L('Kumpul cincin — bila dilanggar, cincin bertabur (kutip semula!). Tiada cincin = hilang nyawa.', 'Collect rings — when hit, they scatter (grab them back!). No rings = lose a life.')}<br>🔓 ${L('Habis peringkat? Jawab soalan matematik untuk buka peringkat seterusnya.', 'Finished a level? Answer a maths question to unlock the next one.')}</p></div>`;
  }
  function vMap() { if (!MAPW) MAPW = Math.floor((topLv() - 1) / 10) + 1; return `<div class="pk-scr pk-map">${top('menu')}<h2>⚡ ${L('Peta Larian', 'Run Map')}</h2>${X().worldPage(MAPW, LEVELS, rec(), topLv(), 'kk')}</div>`; }
  function vGame() {
    const coarse = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window;
    return `<div class="pk-scr pk-game kk-game"><div class="pk-hud"><div class="pk-ps"></div><div class="pk-lv">${esc(lvName(G.lv))}</div><div class="pk-hb"><button class="pk-ib" data-kk="pause">⏸</button><button class="pk-ib" data-kk="music">${SAVE.music ? '🎵' : '🔇'}</button></div></div>
      <div class="pk-stage"><canvas id="kkCv"></canvas><div class="pk-msg"></div>
      <div class="pk-pause" hidden><h3>⏸ ${L('Rehat', 'Paused')}</h3><button class="pk-btn gold" data-kk="resume">▶ ${L('Sambung', 'Resume')}</button>${G.online ? '' : `<button class="pk-btn" data-kk="restart">🔁 ${L('Mula semula', 'Restart')}</button>`}<button class="pk-btn" data-kk="quit">${G.online ? '🚪 ' + L('Keluar perlumbaan', 'Leave race') : '🗺️ ' + L('Peta', 'Map')}</button>${coarse ? X().bsizeRow() : ''}</div></div>
      ${coarse && G.ps.length === 1 ? `<div class="pk-touch"><div><div class="pk-joy"><b></b><i></i></div></div><div><button data-t="d">⬇</button><button data-t="j" class="j">⬆</button></div></div>` : ''}</div>`;
  }
  function setupGame() {
    const cv = ROOT.querySelector('#kkCv'); G.cv = cv; G.ctx = cv.getContext('2d'); fit(); hud();
    X().bindTouch(ROOT, TOUCH); if (G.ps[0]) X().touchFx(ROOT, G.ps[0].a, G.ps[0].k);
    G.ps.forEach((p) => { p.cam = Math.max(0, p.x - G.vw * 0.4); });
    music(true); LAST = 0; ACC = 0;
    G.coach = null;
    if (G.lv.n === 1 && G.ps.length === 1) {
      const p = G.p; let charged = false;
      G.coach = X().makeCoach(ROOT, [
        { icon: '🏃', ms: 'Tahan untuk berlari — makin lama makin laju!', en: 'Hold to run — the longer, the faster!', kb: ['→'], touch: ['🕹️ ▶'], t: ['r'], done: () => p.x > 260 },
        { icon: '🌀', ms: 'Lompat berpusing! Bila berpusing, kamu boleh langgar musuh', en: 'Spin jump! While spinning you can smash enemies', kb: ['↑', 'Space'], touch: ['⬆'], t: ['j'], done: () => !p.on && p.spin && p.vy < 0 },
        { icon: '🐸', ms: 'Lompat ke atas musuh untuk kalahkannya', en: 'Jump onto an enemy to beat it', kb: ['↑'], touch: ['⬆'], t: ['j'], done: () => G.stats.enemies > 0 },
        { icon: '💍', ms: 'Kumpul cincin! Kena musuh? Cincin bertabur — kutip semula. Tiada cincin = hilang nyawa', en: 'Collect rings! Hit? They scatter — grab them back. No rings = lose a life', kb: [], touch: [], t: [], done: () => p.rings >= 10 },
        { icon: '❓', ms: 'Langgar Kotak ❓ untuk dapat kuasa: perisai, kasut laju, bintang…', en: 'Smash a ❓ Box for a power-up: shield, speed shoes, star…', kb: [], touch: [], t: [], done: () => G.stats.qAll > 0 },
        { icon: '⚪', ms: 'Tekan ke bawah semasa berlari laju untuk berguling', en: 'Press down while running fast to roll', kb: ['↓'], touch: ['⬇'], t: ['d'], done: () => p.on && p.spin && Math.abs(p.gs) > 1 },
        { icon: '💥', ms: 'Pecut Pusing: berhenti, tahan bawah, tekan lompat banyak kali, kemudian lepas bawah!', en: 'Spin Dash: stop, hold down, tap jump a few times, then let go of down!', kb: ['↓', '↑ ↑ ↑'], touch: ['⬇', '⬆ ⬆ ⬆'], t: ['d', 'j'], done: (t) => (charged = charged || p.charge > 0) || t > 600 },
        { icon: '⚡', ms: 'Sampai ke papan penamat di hujung! Kemudian jawab soalan untuk buka peringkat 2', en: 'Reach the goal sign at the end! Then answer a question to unlock level 2', kb: [], touch: [], t: [], done: () => true, min: 220 },
      ]);
    }
  }
  function music(on, boss) { X().music(on && SCREEN === 'game', G ? G.lv.world : 1, () => G && !G.paused, boss || (G && G.lock && G.boss && !G.boss.gone) ? 'kancilBoss' : 'kancil'); }
  function fit() {
    if (!G || !G.cv) return; const st = ROOT.querySelector('.pk-stage'); if (!st) return;
    const r = { width: st.clientWidth, height: st.clientHeight }, n = G.ps.length; // layout size (also right when the game is turned sideways)
    // choose the split (1×2, 2×1, 2×2 …) that gives each player the widest, most comfortable view
    let best = { cols: 1, rows: 1 }, bs = -1;
    [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [1, 3], [4, 1], [1, 4]].forEach(([cols, rows]) => { if (cols * rows < n || (n === 1 && cols * rows > 1) || cols * rows - n > 1) return; const asp = (r.width / cols) / Math.max(1, r.height / rows), sc = -Math.abs(Math.log(asp / 1.6)) - (cols * rows - n) * 0.3; if (sc > bs) { bs = sc; best = { cols, rows }; } });
    G.layout = best;
    const asp = Math.max(0.9, (r.width / best.cols) / Math.max(1, r.height / best.rows));
    G.vw = clamp(Math.round(VH * asp), n > 1 ? 240 : 300, document.documentElement.classList.contains('mm-land') ? 640 : 480); const ex = n > 1 ? [0, 0] : X().tegak(r, G.vw, VH, 50); XT = ex[0]; TG = VH + ex[0] + ex[1]; if (G.cv.width !== G.vw * best.cols || G.cv.height !== TG * best.rows) { G.cv.width = G.vw * best.cols; G.cv.height = TG * best.rows; G.skyGr = null; G.pat = null; G.vpat = null; G.vc = null; }
    const sc = Math.min(r.width / G.cv.width, r.height / G.cv.height); G.cv.style.width = Math.floor(G.cv.width * sc) + 'px'; G.cv.style.height = Math.floor(G.cv.height * sc) + 'px'; G.ctx.imageSmoothingEnabled = false;
  }
  function hud() {
    if (!ROOT || !G) return; const ps = ROOT.querySelector('.pk-ps'); if (!ps) return;
    const chip = (p) => `<span class="pk-chip life kk-ring ${p.rings === 0 && (G.time >> 4) % 2 ? 'zero' : ''}" ${G.ps.length > 1 ? `style="--c:${PCOL[p.i]}"` : ''}>${G.ps.length > 1 ? `<b>P${p.i + 1}</b>` : ''}💍 ${p.rings}${p.shield ? (p.shield === 'magnet' ? ' 🧲' : ' 🫧') : ''}${p.shoes > 0 ? ' 👟' : ''}${p.star > 0 ? ' ⭐' : ''}</span>`;
    const hh = G.ps.map(chip).join('') + `<span class="pk-chip life">⏱ ${fmtT(G.frames)}</span><span class="pk-chip life">${img(G.p.a, G.p.k, 0, 'tiny')}×${G.online ? '∞' : Math.max(0, RUN.lives)}</span>`;
    if (ps._h !== hh) { ps._h = hh; ps.innerHTML = hh; } // only when something shown changed
    const m = ROOT.querySelector('.pk-msg'); if (m) { m.textContent = G.msgT > 0 ? G.msg : ''; m.classList.toggle('on', G.msgT > 0); }
  }
  function results() {
    music(false);
    if (G.over) { RES = { over: 1, lv: G.lv, multi: G.ps.length > 1 }; RUN.lives = 3; G = null; show('result'); return; }
    const online = !!G.online;
    const st = G.stats, secs = G.frames / 60, boss = G.lv.kind === 'boss', multi = G.ps.length > 1;
    const best = [...G.ps].sort((a, b) => (a.fin || 99) - (b.fin || 99) || b.rings - a.rings)[0], rings = best.rings;
    const tb = boss ? (secs < 90 ? 40 : secs < 150 ? 20 : 5) : secs < 90 ? 50 : secs < 140 ? 30 : secs < 200 ? 15 : 5;
    const stars = 1 + (rings >= (boss ? 10 : 40) ? 1 : 0) + (st.deaths === 0 ? 1 : 0);
    const reward = 20 + Math.floor(rings / 2) + st.enemies * 2 + st.qAll * 3 + tb + Math.floor(G.lv.n / 10) * 2;
    SAVE.coins += reward; const r0 = rec()[G.lv.key] || {}; rec()[G.lv.key] = { done: true, stars: Math.max(r0.stars || 0, stars), best: Math.min(r0.best || 1e9, Math.round(secs * 10) / 10) }; X().save();
    RES = { lv: G.lv, stars, reward, rings, secs, st, tb, best: rec()[G.lv.key].best, multi, online, order: multi ? [...G.ps].sort((a, b) => (a.fin || 99) - (b.fin || 99) || b.x - a.x) : null };
    try { CFG.onWin && CFG.onWin({ key: G.lv.key, stars, kind: G.lv.kind }); } catch (e) { /* */ }
    G = null; show('result');
  }
  function vResult() {
    const R = RES; if (!R) return vMenu(); const next = LEVELS[R.lv.n];
    if (R.over) return `<div class="pk-scr pk-result"><div class="pk-card center"><h2>💫 ${L('Tamat Permainan', 'Game Over')}</h2><p>${esc(lvName(R.lv))}</p><p>${L('Jangan putus asa! Kumpul cincin untuk selamat bila terlanggar.', "Don't give up! Hold on to rings so a hit won't cost a life.")}</p><div class="pk-row"><button class="pk-btn gold" data-kk="${R.multi ? 'lstart' : 'play:' + R.lv.key}">🔁 ${L('Cuba lagi', 'Try again')}</button><button class="pk-btn" data-kk="${R.multi ? 'local' : 'map'}">🗺️ ${L('Peta', 'Map')}</button></div></div></div>`;
    const ranking = R.online ? Object.entries(ON.ps).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.fin || 1e12) - (b.fin || 1e12)) : null;
    const nextBtn = R.multi || R.online ? '' : next && unlocked(next.key) ? `<button class="pk-btn gold" data-kk="play:${next.key}:keep">▶ ${L('Seterusnya', 'Next')}</button>` : next && next.n === topLv() + 1 ? `<button class="pk-btn gold" data-kk="unlock:${next.key}">🔓 ${L('Buka Peringkat', 'Unlock Level')} ${next.n}</button>` : '';
    return `<div class="pk-scr pk-result"><div class="pk-card center"><h2>⚡ ${L('PERINGKAT SELESAI!', 'LEVEL CLEAR!')}</h2><p>${esc(lvName(R.lv))}</p>
      <div class="pk-stars">${[0, 1, 2].map((k) => `<span class="${k < R.stars ? 'on' : ''}" style="--d:${k * 0.25}s">★</span>`).join('')}</div>
      ${ranking ? `<div class="pk-rank">${ranking.map((v, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k] || ''} ${v.a ? img(v.a, v.k, 0) : ''} <b>${esc(v.name || '')}${v.id === myId() ? ' (' + L('kamu', 'you') + ')' : ''}</b> <span>${v.fin ? (v.fin / 1000).toFixed(1) + ' s' : '🏃 ' + L('masih berlari…', 'still running…')}</span></div>`).join('')}</div>` : ''}
      ${R.order ? `<div class="pk-rank">${R.order.map((p, k) => `<div>${['🥇', '🥈', '🥉', '4️⃣'][k]} ${img(p.a, p.k, 0)} <b style="color:${PCOL[p.i]}">P${p.i + 1}</b> <span>${p.fin ? fmtT(p.finT) : '🏃 ' + L('belum sampai', 'not finished')} · 💍 ${p.rings} · 💥 ${p.enemies}</span></div>`).join('')}</div>` : ''}
      <div class="kk-tally"><div><span>⏱ ${L('Masa', 'Time')}</span><b>${fmtT(R.secs * 60)}</b><em>+${R.tb}</em></div><div><span>💍 ${L('Cincin', 'Rings')}</span><b>${R.rings}</b><em>+${Math.floor(R.rings / 2)}</em></div><div><span>💥 ${L('Musuh', 'Enemies')}</span><b>${R.st.enemies}</b><em>+${R.st.enemies * 2}</em></div><div><span>❓ ${L('Kotak kuasa', 'Power boxes')}</span><b>${R.st.qAll}</b><em>+${R.st.qAll * 3}</em></div></div>
      <p class="pk-gain">+🪙 <b>${R.reward}</b> ${L('syiling ke kedai', 'coins for the shop')} · 🏆 ${L('Rekod', 'Best')} ${fmtT(R.best * 60)}</p>
      <div class="pk-row">${R.online ? (ON.room && ON.room.host === myId() ? `<button class="pk-btn gold" data-kk="olobby">↩ ${L('Kembali ke bilik', 'Back to the room')}</button>` : `<small>${L('Menunggu hos…', 'Waiting for the host…')}</small>`) + `<button class="pk-btn" data-kk="oleave">🚪 ${L('Keluar bilik', 'Leave room')}</button>` : `${nextBtn}<button class="pk-btn" data-kk="play:${R.lv.key}">🔁 ${L('Main lagi', 'Play again')}</button><button class="pk-btn" data-kk="map">🗺️ ${L('Peta', 'Map')}</button><button class="pk-btn" data-kk="exit">🎮 ${L('Sudut Permainan', 'Games Corner')}</button>`}</div></div></div>`;
  }
  function start(key, keep) { const lv = LEVELS[+key - 1]; if (!lv || !unlocked(key)) return; newGame(lv, [{ a: SAVE.ksel.a, k: SAVE.ksel.k, name: CFG.name, ctrl: 'solo' }], { fresh: !keep }); show('game'); }
  function onClick(e) {
    const b = e.target.closest('[data-kk]'); if (!b || !ROOT.contains(b)) return;
    const [a, x, y] = b.dataset.kk.split(':');
    if (a === 'exit') { destroy(); location.hash = CFG.back || '#/'; return; }
    if (a === 'music') { SAVE.music = !SAVE.music; X().save(); music(SCREEN === 'game'); b.textContent = SAVE.music ? '🎵' : '🔇'; return; }
    if (a === 'menu') { show('menu'); return; }
    if (a === 'map') { MAPW = 0; show('map'); return; }
    if (a === 'wpage') { MAPW = clamp(+x, 1, LEVELS.length / 10); show('map'); return; }
    if (a === 'unlock') { const n = +x; X().unlockQuiz(ROOT, n, () => { SAVE.ktop = Math.max(topLv(), n); X().save(); }, (play) => { if (play) start(String(n), false); else show(SCREEN); }); return; }
    if (a === 'online') { show('online'); return; }
    if (onlineAction(a, x)) return;
    if (a === 'shop') { const to = CFG.shop || '#/piksel'; destroy(); location.hash = to; return; }
    if (a === 'ch') { SAVE.ksel = { a: x, k: y }; X().save(); X().SND.coin(); X().voice(x, 'jump'); show('menu'); return; }
    if (a === 'play') { start(x, y === 'keep'); return; }
    if (a === 'pause' || a === 'resume') { if (!G) return; G.paused = a === 'pause'; const pz = ROOT.querySelector('.pk-pause'); if (pz) pz.hidden = !G.paused; return; }
    if (a === 'restart') { const lv = G.lv, ros = G.ps.map((p) => ({ a: p.a, k: p.k, name: p.name, ctrl: p.ctrl })); newGame(lv, ros, { fresh: true }); show('game'); return; }
    if (a === 'quit') { const onl = G && G.online; G = null; if (onl) onLeave().then(() => show('online')); else show('map'); return; }
  }
  function onChange(e) { const s = e.target.closest('[data-kk-change]'); if (s && s.dataset.kkChange === 'olv' && ON.room && ON.room.host === myId()) rref(ON.code).update({ level: s.value }).catch(() => {}); }
  const GAMEKEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']);
  function onKey(e) {
    if (!ROOT || !document.body.contains(ROOT)) return;
    if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.type === 'keydown') { KEYS.add(e.code); if (SCREEN === 'game' && (GAMEKEYS.has(e.code) || /^Numpad/.test(e.code))) e.preventDefault(); if (e.code === 'Escape' && G && SCREEN === 'game') { G.paused = !G.paused; const pz = ROOT.querySelector('.pk-pause'); if (pz) pz.hidden = !G.paused; } }
    else KEYS.delete(e.code);
  }
  function loop(ts) {
    RAF = requestAnimationFrame(loop);
    if (!ROOT || !document.body.contains(ROOT)) { destroy(); return; }
    if (!G || SCREEN !== 'game' || !G.ctx) return;
    const dt = Math.min(100, ts - (LAST || ts)); LAST = ts;
    if (!G.paused && dt > 0) { G.slow = dt > 25 ? (G.slow || 0) + 1 : Math.max(0, (G.slow || 0) - 2); if (G.slow > 90) { G.slow = -1e9; document.documentElement.classList.add('lite'); } } // phone can't keep up for ~2 s → lighter drawing
    if (!G.paused) { ACC += dt; let n = 0; while (ACC >= 1000 / 60 && n < 4) { step(); ACC -= 1000 / 60; n++; if (!G) return; } if (n === 4) ACC = 0; if (G.coach) G.coach.tick(); }
    renderAll(); if (G.time % 6 === 0) hud();
  }
  function css() {
    X().css(); if (document.getElementById('kkCss')) return;
    const s = document.createElement('style'); s.id = 'kkCss';
    s.textContent = `
.kk-root{background:radial-gradient(ellipse at top,#0f4c81,#0b1e3f 65%)}
.kk-title span{color:#ffd23f}.kk-title b{color:#7fe7ff;text-shadow:4px 4px 0 #2f6fd6,8px 8px 0 #0b1e3f;font-style:italic}
.kk-runway{position:relative;height:120px;overflow:hidden;margin:4px auto;max-width:520px;border-radius:18px;background:linear-gradient(#7fd3ff,#e0f4ff 70%,#5cc04e 70%,#5cc04e 78%,#a86a3c 78%)}
.kk-run{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);width:108px;height:108px;background-size:600% 100%;background-repeat:no-repeat;image-rendering:pixelated;image-rendering:crisp-edges;animation:kkCyc .42s steps(6) infinite}
@keyframes kkCyc{from{background-position:0 0}to{background-position:120% 0}}
.kk-lines{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 60px,rgba(255,255,255,.55) 60px 100px,transparent 100px 180px);background-size:180px 6px;background-repeat:repeat-x;background-position:0 64px;animation:kkLines .4s linear infinite}
@keyframes kkLines{to{background-position:-180px 64px}}
.kk-chars{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 14px}
.kk-ch{border:3px solid transparent;background:rgba(255,255,255,.1);border-radius:14px;padding:2px;cursor:pointer}.kk-ch .pk-spr{width:46px;height:46px}.kk-ch.on{border-color:#ffd23f;background:rgba(255,210,63,.25)}
.kk-ring{color:#ffd23f}.kk-ring.zero{color:#ff5d6c;border-color:#ff5d6c}
.kk-tally{display:grid;gap:6px;max-width:380px;margin:10px auto}
.kk-tally div{display:grid;grid-template-columns:1fr auto 60px;gap:10px;align-items:center;background:rgba(0,0,0,.25);border-radius:12px;padding:6px 12px;text-align:left;animation:kkIn .4s both}
.kk-tally div:nth-child(2){animation-delay:.15s}.kk-tally div:nth-child(3){animation-delay:.3s}.kk-tally div:nth-child(4){animation-delay:.45s}
.kk-tally b{font-family:"Courier New",monospace;font-size:18px}.kk-tally em{font-style:normal;color:#ffd23f;font-weight:900;text-align:right}
@keyframes kkIn{from{opacity:0;transform:translateX(-20px)}}
@media (prefers-reduced-motion:reduce){.kk-run,.kk-lines{animation:none}}`;
    document.head.appendChild(s);
  }
  let bound = false;
  function mount(cfg) {
    if (ROOT && document.body.contains(ROOT)) return;
    if (!window.PIXCORE) return;
    CFG = Object.assign({}, CFG, cfg || {}); SAVE = X().useCfg(cfg); SAVE.kk = SAVE.kk || {};
    if (!LEVELS.length) LEVELS = Array.from({ length: X().NLV }, (_, i) => X().lvInfo(i + 1));
    X().migrateTop(SAVE.kk, 'ktop');
    if (!SAVE.ksel || !X().AN[SAVE.ksel.a] || !(X().canUse(SAVE.ksel.a, SAVE.ksel.k) || (SAVE.ksel.a === 'kancil' && SAVE.ksel.k === 'coklat'))) SAVE.ksel = { a: 'kancil', k: 'coklat' };
    css();
    ROOT = document.createElement('div'); ROOT.className = 'pk-root kk-root'; document.body.appendChild(ROOT); document.documentElement.classList.add('pk-open');
    ROOT.addEventListener('click', onClick); ROOT.addEventListener('change', onChange);
    if (!bound) { bound = true; window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); window.addEventListener('blur', () => KEYS.clear()); window.addEventListener('resize', () => fit()); window.addEventListener('hashchange', () => { if (!/^#\/kancil/.test(location.hash)) destroy(); }); }
    show('menu'); cancelAnimationFrame(RAF); RAF = requestAnimationFrame(loop);
  }
  function destroy() {
    if (ON.code) onLeave();
    cancelAnimationFrame(RAF); X() && X().music(false); G = null; KEYS.clear();
    if (ROOT) { ROOT.remove(); ROOT = null; } document.documentElement.classList.remove('pk-open');
  }
  function view(params, cfg) { const room = params && params.get && params.get('room'); setTimeout(() => { mount(cfg); if (room) joinFromLink(room); }, 0); if (room && ROOT && document.body.contains(ROOT)) return ''; return `<div class="pk-holder">⚡ ${L('Memuatkan Kancil Kilat…', 'Loading Kancil Kilat…')}</div>`; }
  window.KANCIL = { view, mount, destroy, get LEVELS() { return LEVELS; }, _t: { build, newGame, step, render: () => renderAll(), get G() { return G; }, KEYS, TOUCH, RUN, hAt, results, fit, start } };
})();

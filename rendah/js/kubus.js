/* MateMagik — 🧊 Pulau Kubus (Cube Island): a 3D block world where maths unlocks treasure.
   Our own design: a blocky avatar explores an island, mines and builds with blocks, climbs a parkour tower,
   and answers a maths question (for the player's Tahun) to open treasure chests and crack gem ores.
   Single player; progress is saved on this device per profile and island. Touch, mouse + keyboard. three.js r159. */
(function () {
  const L = (a, b) => window.L(a, b);
  const M = () => window.MM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LITE = () => document.documentElement.classList.contains('lite');

  // ---------- blocks ----------
  // id: [name ms, name en, solid, see-through, math?]   tiles: [top, side, bottom] in the texture atlas
  const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, SAND = 4, WOOD = 5, LEAF = 6, WATER = 7, GEM = 8, GOLD = 9, CHEST = 10, SNOW = 11, ICE = 12, CACTUS = 13, PLANK = 14, GLASS = 15, BRICK = 16, STAR = 17;
  const BL = {
    1: ['Rumput', 'Grass', 1, 0, 0, [0, 1, 2]], 2: ['Tanah', 'Dirt', 1, 0, 0, [2, 2, 2]], 3: ['Batu', 'Stone', 1, 0, 0, [3, 3, 3]], 4: ['Pasir', 'Sand', 1, 0, 0, [4, 4, 4]],
    5: ['Kayu', 'Wood', 1, 0, 0, [6, 5, 6]], 6: ['Daun', 'Leaves', 1, 1, 0, [7, 7, 7]], 7: ['Air', 'Water', 0, 1, 0, [8, 8, 8]], 8: ['Bijih Permata', 'Gem Ore', 1, 0, 1, [9, 9, 9]],
    9: ['Bijih Emas', 'Gold Ore', 1, 0, 1, [10, 10, 10]], 10: ['Peti Harta', 'Treasure Chest', 1, 0, 1, [11, 12, 11]], 11: ['Salji', 'Snow', 1, 0, 0, [13, 14, 2]], 12: ['Ais', 'Ice', 1, 0, 0, [15, 15, 15]],
    13: ['Kaktus', 'Cactus', 1, 0, 0, [16, 17, 16]], 14: ['Papan', 'Planks', 1, 0, 0, [18, 18, 18]], 15: ['Kaca', 'Glass', 1, 1, 0, [19, 19, 19]], 16: ['Bata', 'Bricks', 1, 0, 0, [20, 20, 20]], 17: ['Peti Bintang', 'Star Chest', 1, 0, 1, [21, 22, 21]],
  };
  const solid = (b) => !!(b && BL[b] && BL[b][2]);
  const seeThrough = (b) => !b || (BL[b] && BL[b][3]);
  const BUILDABLE = [PLANK, BRICK, GLASS, STONE, DIRT, SAND, WOOD, LEAF, SNOW];

  // ---------- islands ----------
  const ISLANDS = [
    { id: 1, i: '🌳', ms: 'Pulau Hutan', en: 'Forest Island', free: true, top: GRASS, under: DIRT, beach: SAND, tree: 'oak', sky: 0x8fd3ff, fog: 0xbfe6ff, seed: 7 },
    { id: 2, i: '🏜️', ms: 'Pulau Gurun', en: 'Desert Island', top: SAND, under: SAND, beach: SAND, tree: 'cactus', sky: 0xffd9a0, fog: 0xffe8c4, seed: 21 },
    { id: 3, i: '❄️', ms: 'Pulau Salji', en: 'Snow Island', top: SNOW, under: DIRT, beach: ICE, tree: 'pine', sky: 0xcfe7ff, fog: 0xeaf4ff, seed: 42 },
  ];
  const W = 56, D = 56, H = 28, SEA = 6;

  // ---------- seeded noise ----------
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function noise2(seed) {
    const r = rng(seed), P = new Float32Array(64 * 64); for (let k = 0; k < P.length; k++) P[k] = r();
    const at = (x, y) => P[((x & 63) * 64) + (y & 63)];
    const sm = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
  }

  // ---------- world ----------
  const idx = (x, y, z) => x + z * W + y * W * D;
  function makeWorld(isl) {
    const w = new Uint8Array(W * D * H), r = rng(isl.seed * 977), n1 = noise2(isl.seed), n2 = noise2(isl.seed + 9);
    const hmap = [];
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) {
      const dx = (x - W / 2) / (W / 2), dz = (z - D / 2) / (D / 2), fall = Math.max(0, 1 - Math.sqrt(dx * dx + dz * dz) * 1.08);
      let h = Math.floor(SEA - 3 + fall * 7 + n1(x / 9, z / 9) * 4 * fall + n2(x / 4, z / 4) * 1.5 * fall);
      h = Math.max(1, Math.min(H - 8, h)); hmap[x * D + z] = h;
      for (let y = 0; y <= h; y++) {
        let b = y < h - 3 ? STONE : y < h ? isl.under : (h <= SEA ? isl.beach : isl.top);
        if (y === 0) b = STONE;
        w[idx(x, y, z)] = b;
      }
      for (let y = h + 1; y <= SEA; y++) w[idx(x, y, z)] = WATER;
    }
    const top = (x, z) => hmap[x * D + z];
    const set = (x, y, z, b) => { if (x >= 0 && x < W && z >= 0 && z < D && y >= 0 && y < H) w[idx(x, y, z)] = b; };
    const get = (x, y, z) => (x >= 0 && x < W && z >= 0 && z < D && y >= 0 && y < H ? w[idx(x, y, z)] : AIR);
    // plants
    for (let k = 0; k < 70; k++) {
      const x = 3 + Math.floor(r() * (W - 6)), z = 3 + Math.floor(r() * (D - 6)), h = top(x, z);
      if (h <= SEA + 1 || Math.abs(x - W / 2) + Math.abs(z - D / 2) < 6) continue;
      if (isl.tree === 'cactus') { const t = 2 + Math.floor(r() * 2); for (let y = 1; y <= t; y++) set(x, h + y, z, CACTUS); continue; }
      const t = 3 + Math.floor(r() * 2); for (let y = 1; y <= t; y++) set(x, h + y, z, WOOD);
      const rad = isl.tree === 'pine' ? [2, 2, 1, 1, 0] : [2, 2, 2, 1];
      rad.forEach((rr, j) => { const y = h + t - 1 + j; for (let a = -rr; a <= rr; a++) for (let c = -rr; c <= rr; c++) if (Math.abs(a) + Math.abs(c) <= rr + 1 && get(x + a, y, z + c) === AIR) set(x + a, y, z + c, isl.tree === 'pine' && j % 2 ? SNOW : LEAF); });
    }
    // gem & gold ores on hillsides, treasure chests on the ground
    const spots = [];
    for (let x = 2; x < W - 2; x++) for (let z = 2; z < D - 2; z++) { const h = top(x, z); if (h > SEA) spots.push([x, h, z]); }
    for (let k = 0; k < 34; k++) { const [x, h, z] = spots[Math.floor(r() * spots.length)]; const y = h - Math.floor(r() * 2); if (get(x, y, z) !== AIR) set(x, y, z, k % 3 === 0 ? GOLD : GEM); }
    const chests = [];
    for (let k = 0; k < 8; k++) { const [x, h, z] = spots[Math.floor(r() * spots.length)]; if (get(x, h + 1, z) === AIR) { set(x, h + 1, z, CHEST); chests.push([x, h + 1, z]); } }
    // parkour tower near spawn, with a Star Chest on top
    const cx = W / 2 + 6, cz = D / 2 - 6, base = Math.max(top(cx, cz), SEA) + 1;
    let px = cx, pz = cz, py = base;
    for (let s = 0; s < 14; s++) { const ang = s * 0.9; px = Math.round(cx + Math.cos(ang) * 3); pz = Math.round(cz + Math.sin(ang) * 3); py = base + 1 + Math.floor(s * 1.1); set(px, py, pz, s % 4 === 3 ? GLASS : BRICK); }
    set(cx, py + 1, cz, BRICK); set(cx + 1, py + 1, cz, BRICK); set(cx, py + 1, cz + 1, BRICK); set(cx + 1, py + 1, cz + 1, BRICK); set(cx, py + 2, cz, STAR);
    for (let y = base; y <= py; y++) set(cx, y, cz, BRICK);
    const sh = Math.max(top(W / 2, D / 2), SEA);
    return { w, get, set, spawn: [W / 2 + 0.5, sh + 1.05, D / 2 + 0.5], star: [cx, py + 2, cz] };
  }

  // ---------- texture atlas (drawn here, 16×16 px pixel art, 8 tiles per row) ----------
  function atlas() {
    const T = 16, cols = 8, rows = 3, c = document.createElement('canvas'); c.width = T * cols; c.height = T * rows;
    const g = c.getContext('2d'), r = rng(5);
    const tile = (n, base, spots, spotCol, opts = {}) => {
      const ox = (n % cols) * T, oy = Math.floor(n / cols) * T;
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        let col = base;
        if (opts.side && y < (opts.side + (r() < 0.4 ? 1 : 0))) col = opts.sideCol;
        const v = (r() - 0.5) * (opts.var || 18);
        let [R, G, B] = col.map((k) => Math.max(0, Math.min(255, k + v)));
        if (spots && r() < spots) [R, G, B] = spotCol;
        if (opts.hole && r() < opts.hole) { g.clearRect(ox + x, oy + y, 1, 1); continue; }
        if (opts.alpha) { g.fillStyle = `rgba(${R | 0},${G | 0},${B | 0},${opts.alpha})`; } else g.fillStyle = `rgb(${R | 0},${G | 0},${B | 0})`;
        g.fillRect(ox + x, oy + y, 1, 1);
      }
      if (opts.draw) opts.draw(g, ox, oy, T);
    };
    tile(0, [92, 181, 74]); tile(1, [134, 96, 67], 0, 0, { side: 4, sideCol: [92, 181, 74] }); tile(2, [134, 96, 67]); tile(3, [128, 128, 132], 0.06, [100, 100, 104]);
    tile(4, [226, 208, 150], 0.05, [205, 186, 128]); tile(5, [112, 82, 50], 0, 0, { draw: (g, ox, oy) => { g.fillStyle = 'rgba(70,50,30,.6)'; for (let k = 2; k < 16; k += 5) g.fillRect(ox + k, oy, 1, 16); } });
    tile(6, [160, 124, 80], 0, 0, { draw: (g, ox, oy) => { g.strokeStyle = 'rgba(100,70,40,.8)'; g.strokeRect(ox + 3.5, oy + 3.5, 9, 9); } });
    tile(7, [58, 150, 60], 0.12, [40, 110, 40], { hole: 0.12 }); tile(8, [52, 120, 220], 0, 0, { alpha: 0.75, var: 10 });
    tile(9, [128, 128, 132], 0.13, [70, 225, 255], { var: 12 }); tile(10, [128, 128, 132], 0.13, [255, 205, 40], { var: 12 });
    const chest = (top) => (g, ox, oy) => { g.fillStyle = '#7a4a1f'; g.fillRect(ox, oy, 16, 16); g.fillStyle = '#a8692c'; g.fillRect(ox + 1, oy + 1, 14, 14); g.fillStyle = '#5a3412'; g.fillRect(ox, oy + (top ? 7 : 5), 16, 2); g.fillStyle = '#ffd34d'; if (!top) g.fillRect(ox + 6, oy + 6, 4, 5); else g.fillRect(ox + 6, oy + 6, 4, 4); };
    tile(11, [0, 0, 0], 0, 0, { draw: chest(true) }); tile(12, [0, 0, 0], 0, 0, { draw: chest(false) });
    tile(13, [245, 248, 255], 0, 0, { var: 8 }); tile(14, [134, 96, 67], 0, 0, { side: 4, sideCol: [245, 248, 255] }); tile(15, [170, 215, 245], 0.06, [220, 240, 255], { var: 8 });
    tile(16, [76, 150, 70], 0, 0, { draw: (g, ox, oy) => { g.fillStyle = '#3c7a36'; g.fillRect(ox + 3, oy + 3, 10, 10); } }); tile(17, [76, 150, 70], 0.08, [230, 230, 200]);
    tile(18, [196, 150, 96], 0, 0, { var: 10, draw: (g, ox, oy) => { g.fillStyle = 'rgba(120,80,40,.7)'; for (let k = 3; k < 16; k += 4) g.fillRect(ox, oy + k, 16, 1); } });
    tile(19, [210, 235, 250], 0, 0, { alpha: 0.35, var: 4, draw: (g, ox, oy) => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeRect(ox + 0.5, oy + 0.5, 15, 15); g.beginPath(); g.moveTo(ox + 4, oy + 11); g.lineTo(ox + 11, oy + 4); g.stroke(); } });
    tile(20, [170, 70, 55], 0, 0, { var: 14, draw: (g, ox, oy) => { g.fillStyle = 'rgba(225,215,200,.85)'; for (let k = 0; k < 16; k += 4) g.fillRect(ox, oy + k, 16, 1); for (let k = 0; k < 4; k++) g.fillRect(ox + (k % 2 ? 8 : 0), oy + k * 4, 1, 4); } });
    const star = (top) => (g, ox, oy) => { g.fillStyle = '#5b2ca0'; g.fillRect(ox, oy, 16, 16); g.fillStyle = '#8b5cf6'; g.fillRect(ox + 1, oy + 1, 14, 14); g.fillStyle = '#ffd34d'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', ox + 8, oy + 9); };
    tile(21, [0, 0, 0], 0, 0, { draw: star(true) }); tile(22, [0, 0, 0], 0, 0, { draw: star(false) });
    return { canvas: c, cols, rows };
  }

  // ---------- meshing: only faces that touch air / see-through blocks ----------
  const FACES = [
    { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], s: 0.82, t: 1 }, { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], s: 0.82, t: 1 },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], s: 1, t: 0 }, { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: 0.55, t: 2 },
    { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], s: 0.7, t: 1 }, { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], s: 0.7, t: 1 },
  ];
  function buildMesh(THREE, world, at, waterOnly) {
    const pos = [], uv = [], col = [], ind = []; const { cols, rows } = at, tw = 1 / cols, th = 1 / rows, e = 0.001;
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const b = world.w[idx(x, y, z)]; if (!b) continue;
      if (waterOnly !== (b === WATER)) continue;
      FACES.forEach((f) => {
        const nb = world.get(x + f.n[0], y + f.n[1], z + f.n[2]);
        if (b === WATER) { if (nb !== AIR) return; } else if (!seeThrough(nb) || nb === b) return;
        const tileN = BL[b][5][f.t], tx = (tileN % cols) * tw, ty = 1 - (Math.floor(tileN / cols) + 1) * th, base = pos.length / 3;
        const lift = b === WATER && f.n[1] === 1 ? -0.12 : 0;
        f.c.forEach((c) => { pos.push(x + c[0], y + c[1] + (c[1] ? lift : 0), z + c[2]); col.push(f.s, f.s, f.s); });
        uv.push(tx + e, ty + e, tx + e, ty + th - e, tx + tw - e, ty + th - e, tx + tw - e, ty + e);
        ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ind); g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }

  // ---------- the avatar (our own blocky hero) ----------
  function makeHero(THREE, colors) {
    const grp = new THREE.Group(), mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const box = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); grp.add(m); return m; };
    const legL = new THREE.Group(), legR = new THREE.Group(), armL = new THREE.Group(), armR = new THREE.Group();
    [[legL, -0.13], [legR, 0.13]].forEach(([g, x]) => { g.position.set(x, 0.72, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.26), mat(colors.legs)); m.position.y = -0.36; g.add(m); grp.add(g); });
    box(0.56, 0.62, 0.32, colors.shirt, 0, 1.03, 0);
    [[armL, -0.4], [armR, 0.4]].forEach(([g, x]) => { g.position.set(x, 1.32, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.22), mat(colors.skin)); m.position.y = -0.3; g.add(m); grp.add(g); });
    const head = box(0.5, 0.5, 0.5, colors.skin, 0, 1.6, 0);
    // face: eyes + smile drawn on a small canvas
    const fc = document.createElement('canvas'); fc.width = fc.height = 32; const fg = fc.getContext('2d');
    fg.fillStyle = '#' + colors.skin.toString(16).padStart(6, '0'); fg.fillRect(0, 0, 32, 32); fg.fillStyle = '#1b1b2f'; fg.fillRect(8, 11, 5, 6); fg.fillRect(19, 11, 5, 6); fg.fillStyle = '#fff'; fg.fillRect(9, 12, 2, 2); fg.fillRect(20, 12, 2, 2);
    fg.strokeStyle = '#1b1b2f'; fg.lineWidth = 2; fg.beginPath(); fg.arc(16, 18, 6, 0.2 * Math.PI, 0.8 * Math.PI); fg.stroke();
    const ft = new THREE.CanvasTexture(fc); ft.magFilter = THREE.NearestFilter; ft.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.48), new THREE.MeshLambertMaterial({ map: ft })); face.position.set(0, 1.6, 0.252); grp.add(face);
    box(0.54, 0.16, 0.54, colors.hair, 0, 1.9, 0); box(0.54, 0.3, 0.1, colors.hair, 0, 1.75, -0.23);
    return { grp, legL, legR, armL, armR, head };
  }

  // ---------- state ----------
  let K = null; // the running game
  const saveKey = (isl) => `mm_kubus_${(M().S.p && M().S.p.id) || 'guest'}_${isl}`;
  const loadSave = (isl) => { try { return JSON.parse(localStorage.getItem(saveKey(isl)) || 'null') || null; } catch (e) { return null; } };
  function persist() {
    if (!K) return; const s = K.save;
    s.pos = [K.p.x, K.p.y, K.p.z]; s.at = Date.now();
    try { localStorage.setItem(saveKey(K.isl.id), JSON.stringify(s)); } catch (e) { /* */ }
  }
  const premium = () => !(window.Sync && window.Sync.enabled) || !!(window.Sync.plan && window.Sync.plan.premium);

  // ---------- the start screen (inside the normal app page) ----------
  function view(params) {
    const id = +(params.get('p') || 0);
    if (id && ISLANDS.find((x) => x.id === id)) { setTimeout(() => mount(id), 30); return `<div class="kb-host"><p class="center fine">${L('Memuatkan pulau…', 'Loading the island…')}</p></div>`; }
    unmount();
    const t = (M().S.p && M().S.p.tahun) || 3;
    return M().shell(`<div class="crumbs"><a href="#/main">‹ ${L('Sudut Permainan', 'Games Corner')}</a></div>
      <section class="kb-hero"><div class="kb-cube"><i></i><i></i><i></i></div><h2>🧊 ${L('Pulau Kubus', 'Cube Island')}</h2>
      <p>${L(`Jelajah pulau 3D, lombong blok dan bina apa sahaja! Jumpa <b>💎 bijih permata</b>, <b>🟨 bijih emas</b> dan <b>🧰 peti harta</b> — jawab soalan matematik ${'Tahun ' + t} untuk membukanya. Panjat menara parkour untuk <b>⭐ Peti Bintang</b>!`, `Explore a 3D island, mine blocks and build anything! Find <b>💎 gem ores</b>, <b>🟨 gold ores</b> and <b>🧰 treasure chests</b> — answer a Year ${t} maths question to open them. Climb the parkour tower for the <b>⭐ Star Chest</b>!`)}</p></section>
      <div class="kb-isles">${ISLANDS.map((x) => { const open = x.free || premium(), s = loadSave(x.id); return `<a class="kb-isle ${open ? '' : 'locked'}" href="${open ? `#/kubus?p=${x.id}` : '#/premium?f=games'}" style="--sky:#${x.sky.toString(16)}"><span>${x.i}</span><b>${L(x.ms, x.en)}${open ? '' : ' 🔒'}</b><small>${s ? `💎 ${s.gems || 0} · 🪙 ${s.coins || 0}` : x.free ? L('Percuma', 'Free') : 'Premium'}</small></a>`; }).join('')}</div>
      <div class="card kb-how"><h3>🎮 ${L('Cara main', 'How to play')}</h3>
        <p>📱 <b>${L('Telefon / tablet', 'Phone / tablet')}:</b> ${L('joystick kiri untuk bergerak, leret skrin kanan untuk pusing kamera, ⬆️ lompat, ⛏️ lombong / 🧱 bina pada sasaran +.', 'left joystick to move, swipe the right side to turn the camera, ⬆️ jump, ⛏️ mine / 🧱 build at the + target.')}</p>
        <p>💻 <b>${L('Komputer', 'Computer')}:</b> ${L('W A S D / anak panah bergerak, Space lompat, seret tetikus untuk pusing, klik kiri lombong, klik kanan bina, 1–9 pilih blok, E tukar mod.', 'W A S D / arrows to move, Space to jump, drag the mouse to turn, left-click mines, right-click builds, 1–9 picks a block, E switches mode.')}</p>
        <p class="fine">✏️ ${L('Tiada kalkulator — kira dalam kepala atau guna kertas conteng.', 'No calculator — work it out in your head or on scrap paper.')}</p></div>`, '#/main');
  }

  // ---------- load three.js once ----------
  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = () => res(window.THREE); s.onerror = () => rej(new Error('three')); document.head.appendChild(s); });
  }

  async function mount(islId) {
    if (K && K.isl.id === islId && document.body.contains(K.root)) return;
    unmount();
    const isl = ISLANDS.find((x) => x.id === islId);
    if (!isl.free && !premium()) { location.hash = '#/premium?f=games'; return; }
    let THREE; try { THREE = await loadThree(); } catch (e) { M().toast('⚠️ ' + L('Tidak dapat memuatkan grafik 3D.', 'Could not load the 3D graphics.')); return; }
    if (!/^#\/kubus\?p=/.test(location.hash)) return;
    const root = document.createElement('div'); root.className = 'kb-root'; document.body.appendChild(root); document.body.classList.add('kb-on');
    const save = loadSave(islId) || { edits: {}, inv: { [PLANK]: 20, [BRICK]: 12, [GLASS]: 8 }, gems: 0, coins: 0, quests: {}, opened: 0 };
    const world = makeWorld(isl);
    Object.entries(save.edits).forEach(([k, b]) => { const [x, y, z] = k.split(',').map(Number); world.set(x, y, z, b); });
    const renderer = new THREE.WebGLRenderer({ antialias: !LITE(), powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LITE() ? 1 : 1.75)); renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(isl.sky); scene.fog = new THREE.Fog(isl.fog, 22, LITE() ? 48 : 70);
    const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x667788, 1.15)); const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(30, 50, 20); scene.add(sun);
    const at = atlas(), tex = new THREE.CanvasTexture(at.canvas); tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false;
    const matSolid = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.3, transparent: false });
    const matWater = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false });
    const meshSolid = new THREE.Mesh(new THREE.BufferGeometry(), matSolid), meshWater = new THREE.Mesh(new THREE.BufferGeometry(), matWater);
    scene.add(meshSolid, meshWater);
    // clouds
    const clouds = new THREE.Group(), cm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    for (let k = 0; k < (LITE() ? 6 : 12); k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(4 + Math.random() * 6, 1, 3 + Math.random() * 4), cm); c.position.set(Math.random() * W * 1.6 - W * 0.3, H + 4 + Math.random() * 5, Math.random() * D * 1.6 - D * 0.3); clouds.add(c); }
    scene.add(clouds);
    // sea around the island
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: 0x3a7bd5, transparent: true, opacity: 0.85 })); sea.rotation.x = -Math.PI / 2; sea.position.set(W / 2, SEA + 0.86, D / 2); scene.add(sea);
    // target outline
    const sel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01)), new THREE.LineBasicMaterial({ color: 0x111111 })); sel.visible = false; scene.add(sel);
    // hero
    const prof = M().S.p || {}, cols = { skin: 0xf2c49b, shirt: 0x7c5cff, legs: 0x2b3a67, hair: 0x3b2a1a };
    if (prof.kind === 'parent') cols.shirt = 0x22a35a;
    const hero = makeHero(THREE, cols); scene.add(hero.grp);
    const sp = save.pos && save.pos[1] > 0 ? save.pos : world.spawn;
    K = {
      THREE, isl, root, renderer, scene, camera, world, at, meshSolid, meshWater, sel, hero, clouds, save,
      p: { x: sp[0], y: sp[1], z: sp[2], vx: 0, vy: 0, vz: 0, onGround: false, face: 0, walk: 0 },
      cam: { yaw: Math.PI, pitch: 0.42, dist: 7 }, keys: {}, joy: { x: 0, y: 0 }, mode: 'mine', slot: 0, target: null, busy: false, parts: [], last: performance.now(), raf: 0, dirty: true, saveT: 0,
    };
    remesh();
    hud(); bindInput(); resize();
    window.addEventListener('resize', resize);
    K.raf = requestAnimationFrame(loop);
    toast(L(`${isl.i} Selamat datang ke ${isl.ms}! Cari 🧰 peti harta dan 💎 bijih permata.`, `${isl.i} Welcome to ${isl.en}! Find 🧰 treasure chests and 💎 gem ores.`));
  }
  function unmount() {
    if (!K) return; persist(); cancelAnimationFrame(K.raf); window.removeEventListener('resize', resize);
    (K.off || []).forEach((f) => { try { f(); } catch (e) { /* */ } });
    try { K.renderer.dispose(); K.renderer.forceContextLoss(); } catch (e) { /* */ }
    K.root.remove(); document.body.classList.remove('kb-on'); K = null;
  }
  function remesh() { K.meshSolid.geometry.dispose(); K.meshSolid.geometry = buildMesh(K.THREE, K.world, K.at, false); K.meshWater.geometry.dispose(); K.meshWater.geometry = buildMesh(K.THREE, K.world, K.at, true); K.dirty = false; }
  function resize() { if (!K) return; const w = window.innerWidth, h = window.innerHeight; K.renderer.setSize(w, h); K.camera.aspect = w / h; K.camera.updateProjectionMatrix(); }

  // ---------- HUD ----------
  function hud() {
    const r = K.root, isl = K.isl;
    r.insertAdjacentHTML('beforeend', `<div class="kb-top"><button class="kb-btn" data-kb="exit">✕</button><span class="kb-isl">${isl.i} ${L(isl.ms, isl.en)}</span><span class="kb-stat">💎 <b id="kbGems">0</b></span><span class="kb-stat">🪙 <b id="kbCoins">0</b></span><button class="kb-btn" data-kb="quests">📜</button></div>
      <div class="kb-cross">+</div><div class="kb-toast" id="kbToast"></div><div class="kb-quests" id="kbQuests" hidden></div>
      <div class="kb-bar" id="kbBar"></div>
      <div class="kb-joy" id="kbJoy"><i id="kbKnob"></i></div>
      <div class="kb-acts"><button class="kb-big" data-kb="mode" id="kbMode">⛏️</button><button class="kb-big act" data-kb="act">👆</button><button class="kb-big" data-kb="jump">⬆️</button></div>
      <div class="kb-modal" id="kbModal" hidden></div>`);
    updHud();
  }
  function updHud() {
    if (!K) return; const s = K.save;
    const g = document.getElementById('kbGems'), c = document.getElementById('kbCoins'); if (g) g.textContent = s.gems; if (c) c.textContent = s.coins;
    const mb = document.getElementById('kbMode'); if (mb) { mb.textContent = K.mode === 'mine' ? '⛏️' : '🧱'; mb.title = K.mode === 'mine' ? L('Mod lombong', 'Mine mode') : L('Mod bina', 'Build mode'); }
    const bar = document.getElementById('kbBar');
    if (bar) bar.innerHTML = BUILDABLE.map((b, k) => `<button class="kb-slot ${K.mode === 'build' && K.slot === k ? 'on' : ''} ${(s.inv[b] || 0) ? '' : 'empty'}" data-kb="slot" data-k="${k}" title="${L(BL[b][0], BL[b][1])}"><i style="background-image:url(${K.atUrl || (K.atUrl = K.at.canvas.toDataURL())});background-size:${K.at.cols * 100}% ${K.at.rows * 100}%;background-position:${((BL[b][5][1] % K.at.cols) / (K.at.cols - 1)) * 100}% ${(Math.floor(BL[b][5][1] / K.at.cols) / (K.at.rows - 1)) * 100}%"></i><b>${s.inv[b] || 0}</b></button>`).join('');
    const q = document.getElementById('kbQuests'); if (q && !q.hidden) q.innerHTML = questHtml();
  }
  const QUESTS = [
    { id: 'gems10', i: '💎', ms: 'Kumpul 10 permata', en: 'Collect 10 gems', done: (s) => s.gems >= 10, prog: (s) => `${Math.min(10, s.gems)}/10` },
    { id: 'chest3', i: '🧰', ms: 'Buka 3 peti harta', en: 'Open 3 treasure chests', done: (s) => (s.opened || 0) >= 3, prog: (s) => `${Math.min(3, s.opened || 0)}/3` },
    { id: 'build20', i: '🧱', ms: 'Letak 20 blok', en: 'Place 20 blocks', done: (s) => (s.placed || 0) >= 20, prog: (s) => `${Math.min(20, s.placed || 0)}/20` },
    { id: 'star', i: '⭐', ms: 'Panjat menara & buka Peti Bintang', en: 'Climb the tower & open the Star Chest', done: (s) => !!s.star, prog: (s) => (s.star ? '✅' : '0/1') },
  ];
  const questHtml = () => `<h3>📜 ${L('Misi', 'Quests')}</h3>${QUESTS.map((q) => `<div class="kb-q ${q.done(K.save) ? 'ok' : ''}"><span>${q.i}</span><b>${L(q.ms, q.en)}</b><em>${q.prog(K.save)}</em></div>`).join('')}<p class="fine">${L('Siap misi = 🪙 +20 setiap satu!', 'Each finished quest = 🪙 +20!')}</p>`;
  function checkQuests() {
    const s = K.save; s.quests = s.quests || {};
    QUESTS.forEach((q) => { if (!s.quests[q.id] && q.done(s)) { s.quests[q.id] = 1; s.coins += 20; toast(`${q.i} ${L('Misi siap', 'Quest done')}: ${L(q.ms, q.en)} · 🪙 +20`); try { window.SFX && SFX.win && SFX.win(); } catch (e) { /* */ } } });
    if (QUESTS.every((q) => s.quests[q.id]) && !s.allDone) { s.allDone = 1; try { M().confetti(); } catch (e) { /* */ } }
  }
  let toastT = 0;
  function toast(msg) { const el = document.getElementById('kbToast'); if (!el) return; el.innerHTML = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

  // ---------- input ----------
  function bindInput() {
    const r = K.root, cv = K.renderer.domElement, off = (K.off = []);
    const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); off.push(() => el.removeEventListener(ev, f, o)); };
    on(window, 'keydown', (e) => { if (!K || K.busy) return; K.keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); jump(); } if (e.code === 'KeyE') toggleMode(); if (/^Digit[1-9]$/.test(e.code)) { K.slot = +e.code.slice(5) - 1; K.mode = 'build'; updHud(); } });
    on(window, 'keyup', (e) => { if (K) K.keys[e.code] = false; });
    // camera: drag on the canvas (mouse) / swipe on the right side (touch)
    let drag = null;
    on(cv, 'pointerdown', (e) => { if (K.busy) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, btn: e.button, t: Date.now() }; cv.setPointerCapture(e.pointerId); });
    on(cv, 'pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy); K.cam.yaw -= dx * 0.008; K.cam.pitch = Math.max(-0.2, Math.min(1.25, K.cam.pitch + dy * 0.006)); });
    on(cv, 'pointerup', (e) => { if (!drag || drag.id !== e.pointerId) return; const tap = drag.moved < 8 && Date.now() - drag.t < 350; const btn = drag.btn; drag = null; if (tap && e.pointerType === 'mouse') act(btn === 2 ? 'build' : 'mine'); });
    on(cv, 'contextmenu', (e) => e.preventDefault());
    on(cv, 'wheel', (e) => { K.cam.dist = Math.max(3.5, Math.min(12, K.cam.dist + Math.sign(e.deltaY) * 0.6)); e.preventDefault(); }, { passive: false });
    // joystick
    const joy = r.querySelector('#kbJoy'), knob = r.querySelector('#kbKnob'); let jid = null, jc = null;
    const jmove = (e) => { const dx = e.clientX - jc.x, dy = e.clientY - jc.y, m = Math.min(1, Math.hypot(dx, dy) / 50), a = Math.atan2(dy, dx); K.joy.x = Math.cos(a) * m; K.joy.y = Math.sin(a) * m; knob.style.transform = `translate(${K.joy.x * 38}px,${K.joy.y * 38}px)`; };
    on(joy, 'pointerdown', (e) => { jid = e.pointerId; const b = joy.getBoundingClientRect(); jc = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; joy.setPointerCapture(e.pointerId); jmove(e); });
    on(joy, 'pointermove', (e) => { if (e.pointerId === jid) jmove(e); });
    const jend = (e) => { if (e.pointerId !== jid) return; jid = null; K.joy.x = K.joy.y = 0; knob.style.transform = ''; };
    on(joy, 'pointerup', jend); on(joy, 'pointercancel', jend);
    // buttons
    on(r, 'click', (e) => {
      const b = e.target.closest('[data-kb]'); if (!b) return; const a = b.dataset.kb;
      if (a === 'exit') { persist(); location.hash = '#/kubus'; return; }
      if (a === 'quests') { const q = document.getElementById('kbQuests'); q.hidden = !q.hidden; if (!q.hidden) q.innerHTML = questHtml(); return; }
      if (a === 'mode') return toggleMode();
      if (a === 'act') return act(K.mode);
      if (a === 'slot') { K.slot = +b.dataset.k; K.mode = 'build'; updHud(); return; }
      if (a === 'ans') return answer(+b.dataset.c);
      if (a === 'qclose') return closeModal();
    });
    on(r.querySelector('[data-kb="jump"]'), 'pointerdown', (e) => { e.preventDefault(); jump(); });
    on(document, 'visibilitychange', () => { if (document.hidden) persist(); });
  }
  function toggleMode() { K.mode = K.mode === 'mine' ? 'build' : 'mine'; updHud(); toast(K.mode === 'mine' ? '⛏️ ' + L('Mod lombong', 'Mine mode') : '🧱 ' + L('Mod bina — pilih blok di bawah', 'Build mode — pick a block below')); }
  function jump() { if (!K || K.busy) return; const inWater = K.world.get(Math.floor(K.p.x), Math.floor(K.p.y + 0.4), Math.floor(K.p.z)) === WATER; if (K.p.onGround) { K.p.vy = 8.2; K.p.onGround = false; } else if (inWater) K.p.vy = 4.5; }

  // ---------- physics ----------
  const PW = 0.3, PH = 1.75;
  function collides(x, y, z) {
    for (let bx = Math.floor(x - PW); bx <= Math.floor(x + PW); bx++) for (let by = Math.floor(y); by <= Math.floor(y + PH - 0.01); by++) for (let bz = Math.floor(z - PW); bz <= Math.floor(z + PW); bz++) {
      if (bx < 0 || bz < 0 || bx >= W || bz >= D) return true; // invisible wall at the island edge
      if (solid(K.world.get(bx, by, bz))) return true;
    }
    return false;
  }
  function step(dt) {
    const p = K.p, k = K.keys;
    let fx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + K.joy.x, fz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + K.joy.y;
    const m = Math.min(1, Math.hypot(fx, fz));
    const inWater = K.world.get(Math.floor(p.x), Math.floor(p.y + 0.4), Math.floor(p.z)) === WATER;
    const speed = (inWater ? 2.6 : 4.6) * m;
    if (m > 0.05) {
      const a = Math.atan2(fx, fz) + K.cam.yaw; // camera-relative
      const tx = Math.sin(a) * speed, tz = Math.cos(a) * speed; p.vx = tx; p.vz = tz;
      p.face = Math.atan2(tx, tz); p.walk += dt * speed * 2.2;
    } else { p.vx = 0; p.vz = 0; p.walk *= 0.85; }
    p.vy -= (inWater ? 9 : 24) * dt; if (inWater) p.vy = Math.max(p.vy, -2.5); p.vy = Math.max(p.vy, -30);
    const mv = (axis, d) => {
      if (!d) return false; const np = { x: p.x, y: p.y, z: p.z }; np[axis] += d;
      if (!collides(np.x, np.y, np.z)) { p[axis] = np[axis]; return false; }
      // auto step-up one block while walking (makes hills friendlier on touch screens)
      if (axis !== 'y' && p.onGround && !collides(np.x, np.y + 1.02, np.z) && !collides(p.x, p.y + 1.02, p.z)) { p.y += 1.02; p[axis] = np[axis]; return false; }
      return true;
    };
    mv('x', p.vx * dt); mv('z', p.vz * dt);
    const hit = mv('y', p.vy * dt);
    if (hit) { if (p.vy < 0) p.onGround = true; p.vy = 0; } else p.onGround = false;
    if (p.y < -5) { const s = K.world.spawn; p.x = s[0]; p.y = s[1] + 2; p.z = s[2]; p.vy = 0; toast('🌊 ' + L('Kembali ke pantai!', 'Back to the beach!')); }
  }

  // ---------- picking: walk the voxel grid from the camera through the + ----------
  function pick() {
    const c = K.camera, dir = new K.THREE.Vector3(); c.getWorldDirection(dir);
    let x = Math.floor(c.position.x), y = Math.floor(c.position.y), z = Math.floor(c.position.z);
    const sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z);
    const td = (o, d, s) => (d === 0 ? Infinity : ((s > 0 ? Math.floor(o) + 1 - o : o - Math.floor(o)) / Math.abs(d)));
    let tmx = td(c.position.x, dir.x, sx), tmy = td(c.position.y, dir.y, sy), tmz = td(c.position.z, dir.z, sz);
    const dx = Math.abs(1 / dir.x), dy = Math.abs(1 / dir.y), dz = Math.abs(1 / dir.z);
    let last = null, t = 0; const head = [K.p.x, K.p.y + 1.5, K.p.z];
    for (let k = 0; k < 80 && t < K.cam.dist + 7; k++) {
      const b = K.world.get(x, y, z);
      const near = Math.hypot(x + 0.5 - head[0], y + 0.5 - head[1], z + 0.5 - head[2]) <= 5.8;
      if (b && b !== WATER && t > K.cam.dist - 1.2) return near ? { x, y, z, b, prev: last } : null;
      last = [x, y, z];
      if (tmx < tmy && tmx < tmz) { x += sx; t = tmx; tmx += dx; } else if (tmy < tmz) { y += sy; t = tmy; tmy += dy; } else { z += sz; t = tmz; tmz += dz; }
    }
    return null;
  }

  // ---------- mine / build ----------
  function act(mode) {
    if (!K || K.busy) return; const t = K.target; if (!t) { toast('🎯 ' + L('Halakan + pada blok berdekatan.', 'Aim the + at a nearby block.')); return; }
    const s = K.save;
    if (mode === 'build') {
      const b = BUILDABLE[K.slot]; if (!(s.inv[b] > 0)) { toast(L('Tiada blok ini lagi — lombong untuk dapatkan!', 'None of this block left — mine to get more!')); return; }
      if (!t.prev) return; const [x, y, z] = t.prev;
      if (K.world.get(x, y, z) && K.world.get(x, y, z) !== WATER) return;
      K.world.set(x, y, z, b); if (collides(K.p.x, K.p.y, K.p.z)) { K.world.set(x, y, z, AIR); toast(L('Tidak boleh bina di tempat kamu berdiri!', 'You can\'t build where you\'re standing!')); return; }
      s.edits[`${x},${y},${z}`] = b; s.inv[b]--; s.placed = (s.placed || 0) + 1; K.dirty = true; try { window.SFX && SFX.pop && SFX.pop(); } catch (e) { /* */ }
      checkQuests(); updHud(); return;
    }
    if (BL[t.b][4]) return ask(t); // gem / gold / chest / star → maths
    if (t.y === 0) { toast(L('Batu dasar pulau tidak boleh dilombong.', 'The island\'s bedrock can\'t be mined.')); return; }
    breakBlock(t, true);
  }
  function breakBlock(t, collect) {
    const s = K.save; K.world.set(t.x, t.y, t.z, AIR); s.edits[`${t.x},${t.y},${t.z}`] = AIR; K.dirty = true;
    if (collect) { const got = t.b === GRASS ? DIRT : t.b === CACTUS ? CACTUS : t.b; if (BUILDABLE.includes(got)) s.inv[got] = (s.inv[got] || 0) + 1; }
    burst(t.x + 0.5, t.y + 0.5, t.z + 0.5, t.b); try { window.SFX && SFX.tick && SFX.tick(); } catch (e) { /* */ }
    updHud();
  }
  function burst(x, y, z, b) {
    const THREE = K.THREE, col = { 8: 0x46e1ff, 9: 0xffd34d, 10: 0xffd34d, 17: 0xb18cff }[b] || 0x9b7b5a;
    for (let k = 0; k < (LITE() ? 6 : 14); k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), new THREE.MeshLambertMaterial({ color: col })); m.position.set(x, y, z); m.userData = { v: [(Math.random() - 0.5) * 5, Math.random() * 5 + 1, (Math.random() - 0.5) * 5], life: 0.7 }; K.scene.add(m); K.parts.push(m); }
  }

  // ---------- maths: answer to open treasure ----------
  function ask(t) {
    const S = M().S, tY = (S.p && S.p.tahun) || 3, C = window.CURRICULUM[tY], units = C.units.filter((u) => u.id !== 'kbat');
    let q = null; for (let g = 0; g < 30 && !q; g++) { const u = units[Math.floor(Math.random() * units.length)]; const x = M().genOne(tY, u, t.b === STAR || t.b === GOLD ? 'all' : 'nokbat', false); if (x.choices && x.choices.length >= 2 && x.choices.length <= 4) q = x; }
    if (!q) { breakBlock(t, false); reward(t); return; }
    K.busy = true; K.q = { q, t }; K.keys = {}; K.joy.x = K.joy.y = 0;
    const what = { 8: ['💎 Bijih Permata', '💎 Gem Ore'], 9: ['🟨 Bijih Emas', '🟨 Gold Ore'], 10: ['🧰 Peti Harta', '🧰 Treasure Chest'], 17: ['⭐ Peti Bintang', '⭐ Star Chest'] }[t.b];
    const m = document.getElementById('kbModal');
    m.innerHTML = `<div class="kb-qbox"><div class="kb-qhead">${L(...what)} · ${esc(q.unitTitle)}</div><div class="kb-qq">${q.q}</div><div class="kb-ch">${q.choices.map((c, j) => `<button data-kb="ans" data-c="${j}"><span>${'ABCD'[j]}</span>${M().math(String(c))}</button>`).join('')}</div><button class="kb-later" data-kb="qclose">${L('Nanti dulu', 'Maybe later')}</button></div>`;
    m.hidden = false;
  }
  function answer(j) {
    const { q, t } = K.q, okIdx = q.choices.indexOf(q.answer), ok = j === okIdx, m = document.getElementById('kbModal');
    m.querySelectorAll('[data-kb="ans"]').forEach((b, k) => { b.disabled = true; b.classList.add(k === okIdx ? 'ok' : k === j ? 'no' : 'dim'); });
    if (ok) { try { window.SFX && SFX.correct && SFX.correct(); } catch (e) { /* */ } setTimeout(() => { closeModal(); breakBlock(t, false); reward(t); }, 700); return; }
    try { window.SFX && SFX.wrong && SFX.wrong(); } catch (e) { /* */ }
    const box = m.querySelector('.kb-qbox');
    box.insertAdjacentHTML('beforeend', `<div class="kb-ex"><b>💡 ${L('Cara menyelesaikan', 'How to solve it')}</b><ol>${(q.steps || []).map((s) => `<li>${M().math(s)}</li>`).join('')}</ol><p>${L('Peti masih terkunci — cuba lagi dengan soalan baharu!', 'Still locked — try again with a new question!')}</p></div>`);
    box.querySelector('.kb-later').textContent = L('Faham, tutup', 'Got it, close');
  }
  function closeModal() { const m = document.getElementById('kbModal'); if (m) { m.hidden = true; m.innerHTML = ''; } if (K) { K.busy = false; K.q = null; } }
  function reward(t) {
    const s = K.save; let msg = '';
    if (t.b === GEM) { s.gems += 1; msg = '💎 +1'; }
    if (t.b === GOLD) { s.coins += 5; s.gems += 1; msg = '🟨 🪙 +5 · 💎 +1'; }
    if (t.b === CHEST) { s.gems += 3; s.coins += 10; s.opened = (s.opened || 0) + 1; const b = BUILDABLE[Math.floor(Math.random() * 3)]; s.inv[b] = (s.inv[b] || 0) + 8; msg = `🧰 💎 +3 · 🪙 +10 · ${L(BL[b][0], BL[b][1])} +8`; }
    if (t.b === STAR) { s.gems += 10; s.coins += 50; s.star = 1; msg = '⭐ 💎 +10 · 🪙 +50!'; try { M().confetti(); } catch (e) { /* */ } }
    toast(L('Betul! ', 'Correct! ') + msg); checkQuests(); updHud(); persist();
  }

  // ---------- frame loop ----------
  function loop(now) {
    if (!K) return; K.raf = requestAnimationFrame(loop);
    if (!/^#\/kubus\?p=/.test(location.hash)) { unmount(); return; }
    const dt = Math.min(0.05, (now - K.last) / 1000); K.last = now;
    if (!K.busy) step(dt);
    if (K.dirty) remesh();
    const p = K.p, h = K.hero;
    h.grp.position.set(p.x, p.y, p.z); h.grp.rotation.y += (((p.face - h.grp.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 12);
    const sw = Math.sin(p.walk) * 0.7 * Math.min(1, Math.hypot(p.vx, p.vz) / 3); h.legL.rotation.x = sw; h.legR.rotation.x = -sw; h.armL.rotation.x = -sw; h.armR.rotation.x = sw;
    if (!p.onGround) { h.armL.rotation.x = h.armR.rotation.x = -2.6; }
    // camera behind the hero, pulled in if a hill is in the way
    const c = K.cam, head = new K.THREE.Vector3(p.x, p.y + 1.55, p.z);
    let dist = c.dist; const back = new K.THREE.Vector3(Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch));
    for (let d = 0.6; d < c.dist; d += 0.3) { const q = head.clone().addScaledVector(back, d); if (solid(K.world.get(Math.floor(q.x), Math.floor(q.y), Math.floor(q.z)))) { dist = Math.max(1.2, d - 0.3); break; } }
    K.camera.position.copy(head).addScaledVector(back, dist).add(new K.THREE.Vector3(0, 0.6, 0)); const aim = head.clone().addScaledVector(back, -3.2); K.camera.lookAt(aim.x, aim.y + 0.2, aim.z); // look past the hero so the + aims ahead
    K.camDistNow = dist;
    // target
    const keep = c.dist; c.dist = dist; K.target = K.busy ? null : pick(); c.dist = keep;
    if (K.target) { K.sel.visible = true; K.sel.position.set(K.target.x + 0.5, K.target.y + 0.5, K.target.z + 0.5); K.sel.material.color.setHex(BL[K.target.b][4] ? 0xffd34d : 0x111111); } else K.sel.visible = false;
    // particles, clouds
    for (let k = K.parts.length - 1; k >= 0; k--) { const m = K.parts[k], u = m.userData; u.life -= dt; u.v[1] -= 14 * dt; m.position.x += u.v[0] * dt; m.position.y += u.v[1] * dt; m.position.z += u.v[2] * dt; m.rotation.x += dt * 6; if (u.life <= 0) { K.scene.remove(m); m.geometry.dispose(); m.material.dispose(); K.parts.splice(k, 1); } }
    K.clouds.children.forEach((cl) => { cl.position.x += dt * 0.6; if (cl.position.x > W * 1.4) cl.position.x = -W * 0.4; });
    K.renderer.render(K.scene, K.camera);
    K.saveT += dt; if (K.saveT > 15) { K.saveT = 0; persist(); }
  }

  window.addEventListener('hashchange', () => { if (K && !/^#\/kubus\?p=/.test(location.hash)) unmount(); });
  window.KUBUS = { view, ISLANDS, _k: () => K, _world: makeWorld };
})();

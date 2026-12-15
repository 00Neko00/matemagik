/* MateMagik — 🏝️ Pulau Magik 3D: a smooth low-poly island adventure where maths opens the way.
   Our own design: a round cartoon hero runs, jumps and double-jumps across rolling hills, collects floating gems,
   opens treasure chests and magic gates by answering a maths question for the player's Tahun,
   and climbs a floating parkour path with checkpoints to the Star Chest in the sky.
   Single player; progress saved on this device per profile and island. Touch, mouse + keyboard. three.js r159. */
(function () {
  const L = (a, b) => window.L(a, b);
  const M = () => window.MM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const LITE = () => document.documentElement.classList.contains('lite');
  const sfx = (k) => { try { window.SFX && window.SFX[k] && window.SFX[k](); } catch (e) { /* */ } };

  // ---------- islands ----------
  const ISLANDS = [
    { id: 1, i: '🌴', ms: 'Pulau Hutan', en: 'Forest Island', free: true, seed: 7, sky: [0x5fb8ff, 0xd8f0ff], fog: 0xcfeaff, sea: 0x2f8fe0, sand: 0xf2dca0, grass: [0x6cc24a, 0x4fa83a], rock: 0x8f96a3, peak: 0xb7bfca, tree: 'round', leaf: [0x3fa34d, 0x5cc25a, 0x2e8b3e] },
    { id: 2, i: '🏜️', ms: 'Pulau Gurun', en: 'Desert Island', seed: 21, sky: [0xffb46b, 0xfff0d6], fog: 0xffe6c4, sea: 0x31b5c9, sand: 0xf6d38b, grass: [0xe8bf6a, 0xd9a957], rock: 0xc98a5a, peak: 0xe3a876, tree: 'palm', leaf: [0x56b04a, 0x6fc35a, 0x3e9a3c] },
    { id: 3, i: '❄️', ms: 'Pulau Salji', en: 'Snow Island', seed: 42, sky: [0x7fb2ff, 0xeef6ff], fog: 0xe6f1ff, sea: 0x3a78c9, sand: 0xdfe9f2, grass: [0xf4f8ff, 0xe3ecf7], rock: 0x7c8797, peak: 0xffffff, tree: 'pine', leaf: [0x2f7d5a, 0x3b9468, 0x25694b] },
  ];
  const SIZE = 120, SEG = 96, SEA = 0;

  // ---------- seeded noise ----------
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function noise2(seed) {
    const r = rng(seed), P = new Float32Array(64 * 64); for (let k = 0; k < P.length; k++) P[k] = r();
    const at = (x, y) => P[((x & 63) * 64) + (y & 63)], sm = (t) => t * t * (3 - 2 * t);
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; };
  }

  // ---------- island shape: one height grid used by both the mesh and the physics ----------
  function makeTerrain(isl) {
    const n1 = noise2(isl.seed), n2 = noise2(isl.seed + 5), N = SEG + 1, step = SIZE / SEG, hs = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -SIZE / 2 + i * step, z = -SIZE / 2 + j * step, r = Math.hypot(x, z) / (SIZE * 0.42);
      const fall = Math.max(0, 1 - r * r);
      let h = -3 + fall * (4.2 + n1(x / 14 + 3, z / 14 + 3) * 7 + n2(x / 5, z / 5) * 1.3);
      if (Math.hypot(x, z) < 9) h = h * 0.4 + 1.6 * 0.6; // a gentle meadow in the middle to start on
      hs[j * N + i] = h;
    }
    const height = (x, z) => {
      const fi = (x + SIZE / 2) / step, fj = (z + SIZE / 2) / step;
      if (fi < 0 || fj < 0 || fi >= SEG || fj >= SEG) return -4;
      const i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
      const a = hs[j * N + i], b = hs[j * N + i + 1], c = hs[(j + 1) * N + i], d = hs[(j + 1) * N + i + 1];
      return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); // same triangles as the mesh
    };
    return { hs, N, step, height };
  }

  // ---------- level layout ----------
  function makeLevel(isl, T) {
    const r = rng(isl.seed * 31 + 7), H = T.height, land = [];
    for (let k = 0; k < 4000 && land.length < 400; k++) { const x = (r() - 0.5) * SIZE * 0.82, z = (r() - 0.5) * SIZE * 0.82, h = H(x, z); if (h > 0.9 && Math.hypot(x, z) > 7 && Math.hypot(x - 16, z + 14) > 10) land.push([x, h, z]); }
    const far = (pts, p, d) => pts.every((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) > d);
    const trees = [], rocks = [], chests = [], gems = [];
    for (const p of land) { if (trees.length < (LITE() ? 45 : 80) && far(trees, p, 3.2) && p[1] < 6.5) trees.push([p[0], p[1], p[2], 0.8 + r() * 0.7, r() * 6.28]); }
    for (const p of land) { if (rocks.length < 26 && far(trees, p, 2) && far(rocks, p, 4)) rocks.push([p[0], p[1], p[2], 0.5 + r() * 1.1, r() * 6.28]); }
    for (const p of land) { if (chests.length < 8 && far(chests, p, 16) && far(trees, p, 2.4) && far(rocks, p, 2.4) && Math.hypot(p[0], p[2]) > 12) chests.push([p[0], p[1], p[2], r() * 6.28]); }
    for (const p of land) { if (gems.length < 24 && far(gems, p, 5) && far(trees, p, 1.6) && far(rocks, p, 1.8)) gems.push([p[0], p[1] + 1.1, p[2], -1]); }
    // floating parkour path: a rising spiral with checkpoints, magic gates, moving and bouncy pads
    const plats = [], cx = 16, cz = -14, baseY = Math.max(H(cx, cz), 0.5);
    for (let k = 0; k < 24; k++) {
      const a = k * 0.62, rad = 7 + Math.sin(k * 0.5) * 1.5, y = baseY + 1.2 + k * 1.05;
      const p = { x: cx + Math.cos(a) * rad, z: cz + Math.sin(a) * rad, y, r: k % 6 === 5 ? 1.8 : 1.15, k };
      if (k === 7 || k === 15) p.move = { ax: Math.cos(a + 1.57) * 1.6, az: Math.sin(a + 1.57) * 1.6, sp: 1.1 };
      if (k === 11) p.bounce = 1;
      if (k % 6 === 5) p.check = 1;
      if (k === 5 || k === 17) p.gate = 1; // a magic gate stands on this checkpoint; the path above appears once it is opened
      plats.push(p);
      if (k % 3 === 1 && !p.bounce) gems.push([p.x, p.y + 1.1, p.z, k]);
    }
    const top = { x: cx, z: cz, y: baseY + 1.2 + 24 * 1.05, r: 3.2, k: 24, check: 1, top: 1 }; plats.push(top);
    return { trees, rocks, chests, gems, plats, star: [top.x, top.y, top.z], spawn: [0, H(0, 3) + 0.05, 3] };
  }

  // ---------- state ----------
  let K = null;
  const saveKey = (isl) => `mm_pulau_${(M().S.p && M().S.p.id) || 'guest'}_${isl}`;
  const loadSave = (isl) => { try { return JSON.parse(localStorage.getItem(saveKey(isl)) || 'null') || null; } catch (e) { return null; } };
  function persist() { if (!K) return; K.save.at = Date.now(); try { localStorage.setItem(saveKey(K.isl.id), JSON.stringify(K.save)); } catch (e) { /* */ } }
  const premium = () => !(window.Sync && window.Sync.enabled) || !!(window.Sync.plan && window.Sync.plan.premium);

  // ---------- start screen ----------
  function view(params) {
    const id = +(params.get('p') || 0);
    if (id && ISLANDS.find((x) => x.id === id)) { setTimeout(() => mount(id), 30); return `<div class="kb-host"><p class="center fine">${L('Memuatkan pulau…', 'Loading the island…')}</p></div>`; }
    unmount();
    const t = (M().S.p && M().S.p.tahun) || 3;
    return M().shell(`<div class="crumbs"><a href="#/main">‹ ${L('Sudut Permainan', 'Games Corner')}</a></div>
      <section class="kb-hero"><div class="kb-isle3d"><i class="sea"></i><i class="land"></i><i class="hill"></i><i class="tree"></i><i class="flag"></i></div><h2>🏝️ ${L('Pulau Magik 3D', 'Magic Island 3D')}</h2>
      <p>${L(`Lari, lompat dan panjat di pulau 3D! Kutip <b>💎 permata</b>, buka <b>🧰 peti harta</b> dan <b>🚪 pintu ajaib</b> dengan menjawab soalan matematik ${'Tahun ' + t}, kemudian panjat laluan terapung ke <b>⭐ Peti Bintang</b> di langit!`, `Run, jump and climb on a 3D island! Collect <b>💎 gems</b>, open <b>🧰 treasure chests</b> and <b>🚪 magic gates</b> by answering Year ${t} maths questions, then climb the floating path to the <b>⭐ Star Chest</b> in the sky!`)}</p></section>
      <div class="kb-isles">${ISLANDS.map((x) => { const open = x.free || premium(), s = loadSave(x.id); return `<a class="kb-isle ${open ? '' : 'locked'}" href="${open ? `#/kubus?p=${x.id}` : '#/premium?f=games'}" style="--sky:#${x.sky[0].toString(16).padStart(6, '0')}"><span>${x.i}</span><b>${L(x.ms, x.en)}${open ? '' : ' 🔒'}</b><small>${s ? `💎 ${s.gems || 0} · 🪙 ${s.coins || 0}${s.star ? ' · ⭐' : ''}` : x.free ? L('Percuma', 'Free') : 'Premium'}</small></a>`; }).join('')}</div>
      <div class="card kb-how"><h3>🎮 ${L('Cara main', 'How to play')}</h3>
        <p>📱 <b>${L('Telefon / tablet', 'Phone / tablet')}:</b> ${L('joystick kiri untuk berlari, leret skrin untuk pusing kamera, ⬆️ lompat (tekan dua kali untuk lompat berganda), 👆 buka bila dekat peti atau pintu.', 'left joystick to run, swipe the screen to turn the camera, ⬆️ jump (tap twice to double-jump), 👆 open when near a chest or gate.')}</p>
        <p>💻 <b>${L('Komputer', 'Computer')}:</b> ${L('W A S D / anak panah berlari, Space lompat, seret tetikus untuk pusing, E untuk buka.', 'W A S D / arrows to run, Space to jump, drag the mouse to turn, E to open.')}</p>
        <p class="fine">✏️ ${L('Tiada kalkulator — kira dalam kepala atau guna kertas conteng.', 'No calculator — work it out in your head or on scrap paper.')}</p></div>`, '#/main');
  }

  function loadThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = () => res(window.THREE); s.onerror = () => rej(new Error('three')); document.head.appendChild(s); });
  }

  // ---------- building the scene ----------
  function terrainMesh(THREE, isl, T) {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, N = T.N;
    for (let k = 0; k < pos.count; k++) { const i = k % N, j = Math.floor(k / N); pos.setY(k, T.hs[j * N + i]); }
    const geo = g.toNonIndexed(), p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), r = rng(isl.seed + 3);
    for (let k = 0; k < p.count; k += 3) {
      const y = (p.getY(k) + p.getY(k + 1) + p.getY(k + 2)) / 3, slope = Math.abs(p.getY(k) - p.getY(k + 1)) + Math.abs(p.getY(k) - p.getY(k + 2));
      c.setHex(y < 0.35 ? isl.sand : y > 7.4 ? isl.peak : slope > 1.5 ? isl.rock : isl.grass[r() < 0.5 ? 0 : 1]);
      if (y < -0.6) c.setHex(isl.sand).multiplyScalar(0.8);
      c.offsetHSL(0, 0, (r() - 0.5) * 0.04);
      for (let q = 0; q < 3; q++) col.set([c.r, c.g, c.b], (k + q) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  }
  function skyDome(THREE, isl) {
    const g = new THREE.SphereGeometry(180, 24, 12), p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(isl.sky[0]), b = new THREE.Color(isl.sky[1]), c = new THREE.Color();
    for (let k = 0; k < p.count; k++) { const t = Math.max(0, Math.min(1, p.getY(k) / 120)); c.copy(b).lerp(a, Math.pow(t, 0.6)); col.set([c.r, c.g, c.b], k * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  }
  function instanced(THREE, geo, mat, list, fn) {
    const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)), o = new THREE.Object3D();
    list.forEach((it, k) => { fn(o, it, k); o.updateMatrix(); m.setMatrixAt(k, o.matrix); });
    m.count = list.length; m.instanceMatrix.needsUpdate = true; return m;
  }
  function makeHero(THREE) {
    const grp = new THREE.Group(), body = new THREE.Group(); grp.add(body);
    const lam = (c) => new THREE.MeshLambertMaterial({ color: c }), prof = M().S.p || {};
    const shirt = prof.kind === 'parent' ? 0x22a35a : 0x7c5cff, skin = 0xffd2a8;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.36, 6, 14), lam(shirt)); torso.position.y = 0.95; body.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), lam(skin)); head.position.y = 1.62; body.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.375, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), lam(0x3b2a1a)); hair.position.y = 1.66; hair.rotation.x = -0.25; body.add(hair);
    const eye = new THREE.SphereGeometry(0.055, 10, 8), eyeM = lam(0x1b1b2f);
    [-0.13, 0.13].forEach((x) => { const e = new THREE.Mesh(eye, eyeM); e.position.set(x, 1.66, 0.32); body.add(e); });
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 16, Math.PI), eyeM); smile.position.set(0, 1.52, 0.33); smile.rotation.z = Math.PI; body.add(smile);
    const cheek = new THREE.SphereGeometry(0.05, 8, 6), cheekM = lam(0xff9aa2); [-0.22, 0.22].forEach((x) => { const c = new THREE.Mesh(cheek, cheekM); c.position.set(x, 1.55, 0.28); body.add(c); });
    const limb = (len, r, c) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), lam(c)); m.position.y = -len / 2 - r * 0.6; g.add(m); return g; };
    const legL = limb(0.32, 0.12, 0x2b3a67), legR = limb(0.32, 0.12, 0x2b3a67), armL = limb(0.3, 0.1, skin), armR = limb(0.3, 0.1, skin);
    legL.position.set(-0.15, 0.62, 0); legR.position.set(0.15, 0.62, 0); armL.position.set(-0.44, 1.18, 0); armR.position.set(0.44, 1.18, 0);
    body.add(legL, legR, armL, armR);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })); shadow.rotation.x = -Math.PI / 2;
    return { grp, body, legL, legR, armL, armR, shadow };
  }
  function makeChest(THREE) {
    const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: 0xa8692c }), gold = new THREE.MeshLambertMaterial({ color: 0xffc83d, emissive: 0x553300 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 0.7), wood); base.position.y = 0.3; g.add(base);
    const lid = new THREE.Group(); lid.position.set(0, 0.6, -0.35); g.add(lid);
    const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1, 14, 1, false, 0, Math.PI), wood); lm.rotation.z = Math.PI / 2; lm.position.z = 0.35; lid.add(lm);
    [-0.4, 0.4].forEach((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.72), gold); b.position.set(x, 0.3, 0); g.add(b); });
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.06), gold); lock.position.set(0, 0.5, 0.37); g.add(lock);
    return { g, lid };
  }

  async function mount(islId) {
    if (K && K.isl.id === islId && document.body.contains(K.root)) return;
    unmount();
    const isl = ISLANDS.find((x) => x.id === islId);
    if (!isl.free && !premium()) { location.hash = '#/premium?f=games'; return; }
    let THREE; try { THREE = await loadThree(); } catch (e) { M().toast('⚠️ ' + L('Tidak dapat memuatkan grafik 3D.', 'Could not load the 3D graphics.')); return; }
    if (!/^#\/kubus\?p=/.test(location.hash)) return;
    const root = document.createElement('div'); root.className = 'kb-root'; document.body.appendChild(root); document.body.classList.add('kb-on');
    const T = makeTerrain(isl), LV = makeLevel(isl, T);
    const save = loadSave(islId) || { gems: 0, coins: 0, got: [], chests: [], gates: [], check: -1, star: 0, quests: {} };
    const renderer = new THREE.WebGLRenderer({ antialias: !LITE(), powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LITE() ? 1 : 1.6)); renderer.outputColorSpace = THREE.SRGBColorSpace;
    root.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.fog = new THREE.Fog(isl.fog, 40, LITE() ? 90 : 130);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 400);
    scene.add(skyDome(THREE, isl));
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a55, 1.25)); const sun = new THREE.DirectionalLight(0xfff3dd, 1.35); sun.position.set(40, 70, 25); scene.add(sun);
    const sunBall = new THREE.Mesh(new THREE.SphereGeometry(7, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false })); sunBall.position.set(90, 95, 60); scene.add(sunBall);
    scene.add(terrainMesh(THREE, isl, T));
    // sea with gentle waves
    const seaG = new THREE.PlaneGeometry(420, 420, LITE() ? 8 : 48, LITE() ? 8 : 48); seaG.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(seaG, new THREE.MeshLambertMaterial({ color: isl.sea, transparent: true, opacity: 0.82, flatShading: true })); sea.position.y = SEA - 0.05; scene.add(sea);
    const seaBase = Float32Array.from(seaG.attributes.position.array);
    // trees and rocks (instanced: one draw call per kind)
    const lm = isl.leaf.map((c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true })), trunkM = new THREE.MeshLambertMaterial({ color: 0x8a5a32, flatShading: true });
    scene.add(instanced(THREE, new THREE.CylinderGeometry(0.18, 0.28, 1.8, 6), trunkM, LV.trees, (o, t) => { o.position.set(t[0], t[1] + 0.85 * t[3], t[2]); o.scale.setScalar(t[3]); o.rotation.set(0, t[4], 0); }));
    const crown = isl.tree === 'pine' ? new THREE.ConeGeometry(1.15, 2.4, 7) : isl.tree === 'palm' ? new THREE.ConeGeometry(1.5, 0.6, 7) : new THREE.IcosahedronGeometry(1.15, 0);
    const crownY = isl.tree === 'pine' ? 2.6 : isl.tree === 'palm' ? 2.1 : 2.3;
    [0, 1, 2].forEach((v) => scene.add(instanced(THREE, crown, lm[v], LV.trees.filter((_, k) => k % 3 === v), (o, t) => { o.position.set(t[0], t[1] + crownY * t[3], t[2]); o.scale.setScalar(t[3]); o.rotation.set(0, t[4], 0); })));
    if (isl.tree === 'pine') scene.add(instanced(THREE, new THREE.ConeGeometry(0.85, 1.6, 7), lm[1], LV.trees, (o, t) => { o.position.set(t[0], t[1] + 3.7 * t[3], t[2]); o.scale.setScalar(t[3]); o.rotation.set(0, t[4], 0); }));
    scene.add(instanced(THREE, new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: isl.rock, flatShading: true }), LV.rocks, (o, t) => { o.position.set(t[0], t[1] + t[3] * 0.25, t[2]); o.scale.set(t[3], t[3] * 0.7, t[3] * 0.9); o.rotation.set(t[4], t[4] * 2, 0); }));
    // clouds
    const clouds = new THREE.Group(), cm = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, transparent: true, opacity: 0.95 });
    for (let k = 0; k < (LITE() ? 5 : 11); k++) { const c = new THREE.Group(); for (let q = 0; q < 4; q++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + Math.random() * 1.8, 0), cm); b.position.set(q * 2.4 - 3.6, Math.random(), Math.random() * 1.5); c.add(b); } c.position.set((Math.random() - 0.5) * 160, 30 + Math.random() * 12, (Math.random() - 0.5) * 160); clouds.add(c); }
    scene.add(clouds);
    // parkour platforms
    const platG = new THREE.CylinderGeometry(1, 0.85, 0.5, 16), plats = [];
    LV.plats.forEach((p) => {
      const m = new THREE.Mesh(platG, new THREE.MeshLambertMaterial({ color: p.top ? 0xffd34d : p.bounce ? 0xff6fb5 : p.check ? 0x22c3a5 : p.move ? 0xff9f43 : 0x8b7cff, flatShading: true }));
      m.scale.set(p.r, 1, p.r); m.position.set(p.x, p.y - 0.25, p.z); scene.add(m); p.mesh = m; p.bx = p.x; p.bz = p.z;
      if (p.check && !p.top) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), new THREE.MeshLambertMaterial({ color: 0xffffff })); pole.position.set(p.x + 0.9, p.y + 0.8, p.z); scene.add(pole); const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshLambertMaterial({ color: 0xff4d6d, side: THREE.DoubleSide })); fl.position.set(p.x + 1.2, p.y + 1.4, p.z); scene.add(fl); p.flag = fl; }
      if (p.gate) { const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.14, 8, 24), new THREE.MeshLambertMaterial({ color: 0x8b5cf6, emissive: 0x3a1f80 })); ring.position.set(p.x, p.y + 1.3, p.z); const film = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), new THREE.MeshBasicMaterial({ color: 0xb79bff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); film.position.copy(ring.position); scene.add(ring, film); p.ring = ring; p.film = film; }
      plats.push(p);
    });
    // star chest on top
    const star = makeChest(THREE); star.g.scale.setScalar(1.5); star.g.position.set(LV.star[0], LV.star[1], LV.star[2]); scene.add(star.g);
    const starIcon = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshLambertMaterial({ color: 0xffd34d, emissive: 0x806000 })); starIcon.position.set(LV.star[0], LV.star[1] + 2.6, LV.star[2]); scene.add(starIcon);
    // treasure chests
    const chests = LV.chests.map((c, k) => { const ch = makeChest(THREE); ch.g.position.set(c[0], c[1], c[2]); ch.g.rotation.y = c[3]; scene.add(ch.g); if (save.chests.includes(k)) ch.lid.rotation.x = -1.9; return { ...ch, k, x: c[0], y: c[1], z: c[2] }; });
    // gems
    const gems = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshLambertMaterial({ color: 0x46e1ff, emissive: 0x0b4f66, flatShading: true }), LV.gems.length); scene.add(gems);
    // hero
    const hero = makeHero(THREE); scene.add(hero.grp, hero.shadow);
    const cp = save.check >= 0 ? plats.find((p) => p.k === save.check) : null;
    const sp = cp ? [cp.x, cp.y + 0.05, cp.z] : LV.spawn;
    K = {
      THREE, isl, root, renderer, scene, camera, T, LV, save, sea, seaBase, clouds, plats, chests, gems, hero, star, starIcon,
      p: { x: sp[0], y: sp[1], z: sp[2], vx: 0, vy: 0, vz: 0, onGround: true, jumps: 0, face: 0, walk: 0, plat: null },
      cam: { yaw: Math.PI, pitch: 0.38, dist: 7.5 }, camPos: null, keys: {}, joy: { x: 0, y: 0 }, busy: false, near: null, parts: [], last: performance.now(), raf: 0, saveT: 0, t: 0,
    };
    hud(); bindInput(); resize(); window.addEventListener('resize', resize);
    K.raf = requestAnimationFrame(loop);
    toast(L(`${isl.i} Selamat datang ke ${isl.ms}! Kutip 💎 dan cari 🧰.`, `${isl.i} Welcome to ${isl.en}! Collect 💎 and find 🧰.`));
  }
  function unmount() {
    if (!K) return; persist(); cancelAnimationFrame(K.raf); window.removeEventListener('resize', resize);
    (K.off || []).forEach((f) => { try { f(); } catch (e) { /* */ } });
    try { K.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); }); K.renderer.dispose(); K.renderer.forceContextLoss(); } catch (e) { /* */ }
    K.root.remove(); document.body.classList.remove('kb-on'); K = null;
  }
  function resize() { if (!K) return; const w = window.innerWidth, h = window.innerHeight; K.renderer.setSize(w, h); K.camera.aspect = w / h; K.camera.updateProjectionMatrix(); }

  // ---------- HUD ----------
  function hud() {
    const isl = K.isl;
    K.root.insertAdjacentHTML('beforeend', `<div class="kb-top"><button class="kb-btn" data-kb="exit">✕</button><span class="kb-isl">${isl.i} ${L(isl.ms, isl.en)}</span><span class="kb-stat">💎 <b id="kbGems">0</b></span><span class="kb-stat">🪙 <b id="kbCoins">0</b></span><button class="kb-btn" data-kb="quests">📜</button></div>
      <div class="kb-toast" id="kbToast"></div><div class="kb-quests" id="kbQuests" hidden></div><div class="kb-prompt" id="kbPrompt" hidden></div>
      <div class="kb-joy" id="kbJoy"><i id="kbKnob"></i></div>
      <div class="kb-acts"><button class="kb-big act" data-kb="act" id="kbAct">👆</button><button class="kb-big" data-kb="jump">⬆️</button></div>
      <div class="kb-modal" id="kbModal" hidden></div>`);
    updHud();
  }
  function updHud() {
    if (!K) return; const s = K.save, g = document.getElementById('kbGems'), c = document.getElementById('kbCoins');
    if (g) g.textContent = s.gems; if (c) c.textContent = s.coins;
    const q = document.getElementById('kbQuests'); if (q && !q.hidden) q.innerHTML = questHtml();
  }
  const QUESTS = [
    { id: 'gems15', i: '💎', ms: 'Kutip 15 permata', en: 'Collect 15 gems', done: (s) => s.got.length >= 15, prog: (s) => `${Math.min(15, s.got.length)}/15` },
    { id: 'chest3', i: '🧰', ms: 'Buka 3 peti harta', en: 'Open 3 treasure chests', done: (s) => s.chests.length >= 3, prog: (s) => `${Math.min(3, s.chests.length)}/3` },
    { id: 'gate2', i: '🚪', ms: 'Buka 2 pintu ajaib', en: 'Open 2 magic gates', done: (s) => s.gates.length >= 2, prog: (s) => `${Math.min(2, s.gates.length)}/2` },
    { id: 'star', i: '⭐', ms: 'Buka Peti Bintang di langit', en: 'Open the Star Chest in the sky', done: (s) => !!s.star, prog: (s) => (s.star ? '✅' : '0/1') },
  ];
  const questHtml = () => `<h3>📜 ${L('Misi', 'Quests')}</h3>${QUESTS.map((q) => `<div class="kb-q ${q.done(K.save) ? 'ok' : ''}"><span>${q.i}</span><b>${L(q.ms, q.en)}</b><em>${q.prog(K.save)}</em></div>`).join('')}<p class="fine">${L('Setiap misi siap = 🪙 +20!', 'Each finished quest = 🪙 +20!')}</p>`;
  function checkQuests() {
    const s = K.save; s.quests = s.quests || {};
    QUESTS.forEach((q) => { if (!s.quests[q.id] && q.done(s)) { s.quests[q.id] = 1; s.coins += 20; toast(`${q.i} ${L('Misi siap', 'Quest done')}: ${L(q.ms, q.en)} · 🪙 +20`); sfx('win'); } });
    if (QUESTS.every((q) => s.quests[q.id]) && !s.allDone) { s.allDone = 1; try { M().confetti(); } catch (e) { /* */ } }
  }
  let toastT = 0;
  function toast(msg) { const el = document.getElementById('kbToast'); if (!el) return; el.innerHTML = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }

  // ---------- input ----------
  function bindInput() {
    const r = K.root, cv = K.renderer.domElement, off = (K.off = []);
    const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); off.push(() => el.removeEventListener(ev, f, o)); };
    on(window, 'keydown', (e) => { if (!K || K.busy) return; K.keys[e.code] = true; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) jump(); } if (e.code === 'KeyE' || e.code === 'Enter') act(); });
    on(window, 'keyup', (e) => { if (K) K.keys[e.code] = false; });
    let drag = null;
    on(cv, 'pointerdown', (e) => { if (K.busy) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    on(cv, 'pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; K.cam.yaw -= dx * 0.008; K.cam.pitch = Math.max(-0.1, Math.min(1.2, K.cam.pitch + dy * 0.006)); });
    const up = (e) => { if (drag && drag.id === e.pointerId) drag = null; };
    on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
    on(cv, 'wheel', (e) => { K.cam.dist = Math.max(4, Math.min(13, K.cam.dist + Math.sign(e.deltaY) * 0.7)); e.preventDefault(); }, { passive: false });
    const joy = r.querySelector('#kbJoy'), knob = r.querySelector('#kbKnob'); let jid = null, jc = null;
    const jmove = (e) => { const dx = e.clientX - jc.x, dy = e.clientY - jc.y, m = Math.min(1, Math.hypot(dx, dy) / 50), a = Math.atan2(dy, dx); K.joy.x = Math.cos(a) * m; K.joy.y = Math.sin(a) * m; knob.style.transform = `translate(${K.joy.x * 38}px,${K.joy.y * 38}px)`; };
    on(joy, 'pointerdown', (e) => { jid = e.pointerId; const b = joy.getBoundingClientRect(); jc = { x: b.left + b.width / 2, y: b.top + b.height / 2 }; joy.setPointerCapture(e.pointerId); jmove(e); });
    on(joy, 'pointermove', (e) => { if (e.pointerId === jid) jmove(e); });
    const jend = (e) => { if (e.pointerId !== jid) return; jid = null; K.joy.x = K.joy.y = 0; knob.style.transform = ''; };
    on(joy, 'pointerup', jend); on(joy, 'pointercancel', jend);
    on(r, 'click', (e) => {
      const b = e.target.closest('[data-kb]'); if (!b) return; const a = b.dataset.kb;
      if (a === 'exit') { persist(); location.hash = '#/kubus'; return; }
      if (a === 'quests') { const q = document.getElementById('kbQuests'); q.hidden = !q.hidden; if (!q.hidden) q.innerHTML = questHtml(); return; }
      if (a === 'act') return act();
      if (a === 'ans') return answer(+b.dataset.c);
      if (a === 'qclose') return closeModal();
    });
    on(r.querySelector('[data-kb="jump"]'), 'pointerdown', (e) => { e.preventDefault(); jump(); });
    on(document, 'visibilitychange', () => { if (document.hidden) persist(); });
  }
  function jump() {
    if (!K || K.busy) return; const p = K.p;
    if (p.onGround) { p.vy = 9.2; p.onGround = false; p.jumps = 1; p.plat = null; sfx('pop'); }
    else if (p.jumps < 2) { p.vy = 8.4; p.jumps = 2; p.spin = 0; sfx('pop'); burst(p.x, p.y + 0.2, p.z, 0xffffff, 6); }
  }

  // ---------- movement & landing ----------
  const platOpen = (p) => !K.LV.plats.some((g) => g.gate && g.k < p.k && !K.save.gates.includes(g.k)); // the path above a closed magic gate stays hidden
  function step(dt) {
    const p = K.p, k = K.keys, T = K.T;
    const fx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + K.joy.x, fz = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0) + K.joy.y;
    const m = Math.min(1, Math.hypot(fx, fz)), ground = T.height(p.x, p.z), swim = ground < SEA - 0.7 && p.y < SEA + 0.2;
    const speed = (swim ? 3 : 6.2) * m;
    if (m > 0.05) { const a = Math.atan2(fx, fz) + K.cam.yaw; p.vx += (Math.sin(a) * speed - p.vx) * Math.min(1, dt * 12); p.vz += (Math.cos(a) * speed - p.vz) * Math.min(1, dt * 12); p.face = Math.atan2(p.vx, p.vz); }
    else { p.vx *= Math.max(0, 1 - dt * 14); p.vz *= Math.max(0, 1 - dt * 14); }
    p.walk += dt * Math.hypot(p.vx, p.vz) * 1.9;
    if (p.plat && p.plat.dx !== undefined) { p.x += p.plat.dx; p.z += p.plat.dz; } // ride a moving platform
    let nx = p.x + p.vx * dt, nz = p.z + p.vz * dt;
    // trees, rocks and chests push you away gently
    const push = (ox, oz, rad) => { const dx = nx - ox, dz = nz - oz, d = Math.hypot(dx, dz); if (d < rad && d > 0.0001) { nx = ox + (dx / d) * rad; nz = oz + (dz / d) * rad; } };
    if (p.y < 9) { for (const t of K.LV.trees) if (Math.abs(t[1] - p.y) < 3) push(t[0], t[2], 0.55 * t[3]); for (const t of K.LV.rocks) if (Math.abs(t[1] - p.y) < 2) push(t[0], t[2], 0.85 * t[3]); for (const c of K.chests) if (Math.abs(c.y - p.y) < 1.2) push(c.x, c.z, 0.75); }
    const lim = SIZE * 0.47, rr = Math.hypot(nx, nz); if (rr > lim) { nx *= lim / rr; nz *= lim / rr; }
    p.x = nx; p.z = nz;
    p.vy -= 26 * dt; if (swim) { p.vy += 30 * dt; p.vy = Math.max(-2, Math.min(p.vy, 3)); }
    const ny = p.y + p.vy * dt;
    // land on the ground, or on top of an open platform when falling onto it
    let floor = swim ? SEA - 0.85 : T.height(p.x, p.z), on = null;
    if (p.vy <= 0) for (const q of K.plats) { if (!platOpen(q)) continue; if (Math.hypot(p.x - q.x, p.z - q.z) < q.r * 0.98 && p.y >= q.y - 0.25 && ny <= q.y + 0.02 && q.y > floor) { floor = q.y; on = q; } }
    if (ny <= floor) {
      // a long fall off the floating path → back to the last checkpoint instead of climbing from the bottom again
      if (!on && !p.onGround && (p.peak || 0) - floor > 5 && K.save.check >= 0) { p.peak = 0; respawn(); return; }
      p.y = floor; p.vy = 0; if (!p.onGround) { p.onGround = true; p.jumps = 0; } p.peak = floor;
      p.plat = on;
      if (on && on.bounce) { p.vy = 15; p.onGround = false; p.jumps = 1; p.plat = null; sfx('pop'); burst(p.x, p.y, p.z, 0xff6fb5, 8); }
      if (on && on.check && K.save.check < on.k) { K.save.check = on.k; toast('🚩 ' + L('Checkpoint disimpan!', 'Checkpoint saved!')); sfx('correct'); persist(); }
    } else { p.y = ny; if (p.onGround) { p.onGround = false; p.jumps = 1; } p.plat = null; p.peak = Math.max(p.peak || p.y, p.y); }
    if (p.y < -6) respawn(); // fell off the path → back to the last checkpoint
  }
  function respawn() {
    const p = K.p, cp = K.save.check >= 0 ? K.plats.find((q) => q.k === K.save.check) : null, s = cp ? [cp.x, cp.y + 0.1, cp.z] : K.LV.spawn;
    p.x = s[0]; p.y = s[1]; p.z = s[2]; p.vx = p.vy = p.vz = 0; toast('🔁 ' + L('Cuba lagi dari checkpoint!', 'Try again from the checkpoint!'));
  }

  // ---------- things near you: chests, gates, the Star Chest ----------
  function findNear() {
    const p = K.p, s = K.save;
    for (const c of K.chests) if (!s.chests.includes(c.k) && Math.hypot(p.x - c.x, p.z - c.z) < 2.2 && Math.abs(p.y - c.y) < 1.5) return { kind: 'chest', c };
    for (const g of K.plats) if (g.gate && !s.gates.includes(g.k) && p.plat === g) return { kind: 'gate', g };
    if (!s.star && Math.hypot(p.x - K.LV.star[0], p.z - K.LV.star[2]) < 2.8 && Math.abs(p.y - K.LV.star[1]) < 1.5) return { kind: 'star' };
    return null;
  }
  function act() {
    if (!K || K.busy) return; const n = K.near;
    if (!n) { toast(L('Pergi dekat 🧰 peti atau 🚪 pintu ajaib dahulu.', 'Go near a 🧰 chest or 🚪 magic gate first.')); return; }
    ask(n);
  }
  function ask(n) {
    const S = M().S, tY = (S.p && S.p.tahun) || 3, C = window.CURRICULUM[tY], units = C.units.filter((u) => u.id !== 'kbat');
    let q = null; for (let g = 0; g < 30 && !q; g++) { const u = units[Math.floor(Math.random() * units.length)]; const x = M().genOne(tY, u, n.kind === 'star' ? 'all' : 'nokbat', false); if (x.choices && x.choices.length >= 2 && x.choices.length <= 4) q = x; }
    if (!q) { reward(n); return; }
    K.busy = true; K.q = { q, n }; K.keys = {}; K.joy.x = K.joy.y = 0;
    const what = { chest: ['🧰 Peti Harta', '🧰 Treasure Chest'], gate: ['🚪 Pintu Ajaib', '🚪 Magic Gate'], star: ['⭐ Peti Bintang', '⭐ Star Chest'] }[n.kind];
    const m = document.getElementById('kbModal');
    m.innerHTML = `<div class="kb-qbox"><div class="kb-qhead">${L(...what)} · ${esc(q.unitTitle)}</div><div class="kb-qq">${q.q}</div><div class="kb-ch">${q.choices.map((c, j) => `<button data-kb="ans" data-c="${j}"><span>${'ABCD'[j]}</span>${M().math(String(c))}</button>`).join('')}</div><button class="kb-later" data-kb="qclose">${L('Nanti dulu', 'Maybe later')}</button></div>`;
    m.hidden = false;
  }
  function answer(j) {
    const { q, n } = K.q, okIdx = q.choices.indexOf(q.answer), ok = j === okIdx, m = document.getElementById('kbModal');
    m.querySelectorAll('[data-kb="ans"]').forEach((b, k) => { b.disabled = true; b.classList.add(k === okIdx ? 'ok' : k === j ? 'no' : 'dim'); });
    if (ok) { sfx('correct'); setTimeout(() => { closeModal(); reward(n); }, 700); return; }
    sfx('wrong');
    const box = m.querySelector('.kb-qbox');
    box.insertAdjacentHTML('beforeend', `<div class="kb-ex"><b>💡 ${L('Cara menyelesaikan', 'How to solve it')}</b><ol>${(q.steps || []).map((s) => `<li>${M().math(s)}</li>`).join('')}</ol><p>${L('Masih terkunci — cuba lagi dengan soalan baharu!', 'Still locked — try again with a new question!')}</p></div>`);
    box.querySelector('.kb-later').textContent = L('Faham, tutup', 'Got it, close');
  }
  function closeModal() { const m = document.getElementById('kbModal'); if (m) { m.hidden = true; m.innerHTML = ''; } if (K) { K.busy = false; K.q = null; } }
  function reward(n) {
    const s = K.save; let msg = '';
    if (n.kind === 'chest') { s.chests.push(n.c.k); s.gems += 3; s.coins += 10; msg = '🧰 💎 +3 · 🪙 +10'; n.c.opening = 0; burst(n.c.x, n.c.y + 0.8, n.c.z, 0xffd34d, 16); }
    if (n.kind === 'gate') { s.gates.push(n.g.k); s.coins += 5; msg = '🚪 ' + L('Pintu terbuka — laluan baharu muncul!', 'The gate opens — a new path appears!'); burst(n.g.x, n.g.y + 1.3, n.g.z, 0xb79bff, 18); K.plats.forEach((q) => { if (q.k > n.g.k) q.pop = 0; }); }
    if (n.kind === 'star') { s.star = 1; s.gems += 10; s.coins += 50; msg = '⭐ 💎 +10 · 🪙 +50!'; K.starOpening = 0; burst(K.LV.star[0], K.LV.star[1] + 1, K.LV.star[2], 0xffd34d, 24); try { M().confetti(); } catch (e) { /* */ } }
    toast(L('Betul! ', 'Correct! ') + msg); checkQuests(); updHud(); persist();
  }
  function burst(x, y, z, col, n) {
    const THREE = K.THREE;
    for (let k = 0; k < (LITE() ? Math.ceil(n / 2) : n); k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); m.userData = { v: [(Math.random() - 0.5) * 5, Math.random() * 5 + 1.5, (Math.random() - 0.5) * 5], life: 0.8 }; K.scene.add(m); K.parts.push(m); }
  }

  // ---------- frame loop ----------
  let tmpO = null;
  function loop(now) {
    if (!K) return; K.raf = requestAnimationFrame(loop);
    if (!/^#\/kubus\?p=/.test(location.hash)) { unmount(); return; }
    const dt = Math.min(0.05, (now - K.last) / 1000); K.last = now; K.t += dt;
    const THREE = K.THREE, p = K.p, s = K.save, t = K.t;
    // platforms: move, pop in after a gate opens, gates shimmer, flags wave
    K.plats.forEach((q) => {
      if (q.move) { const ox = q.x, oz = q.z, f = Math.sin(t * q.move.sp); q.x = q.bx + q.move.ax * f; q.z = q.bz + q.move.az * f; q.dx = q.x - ox; q.dz = q.z - oz; }
      q.mesh.visible = platOpen(q);
      if (q.mesh.visible && q.pop !== undefined && q.pop < 1) { q.pop = Math.min(1, q.pop + dt * 2.5); const e = 1 - Math.pow(1 - q.pop, 3); q.mesh.scale.set(q.r * e, e, q.r * e); }
      q.mesh.position.set(q.x, q.y - 0.25, q.z);
      if (q.ring) { const opened = s.gates.includes(q.k); q.ring.visible = q.film.visible = !opened; q.ring.rotation.z += dt; q.film.material.opacity = 0.35 + Math.sin(t * 3) * 0.12; }
      if (q.flag) { q.flag.rotation.y = Math.sin(t * 4 + q.k) * 0.4; q.flag.material.color.setHex(s.check >= q.k ? 0x22c55e : 0xff4d6d); }
    });
    if (!K.busy) step(dt);
    // gems: spin, bob, collect on touch
    const o = tmpO || (tmpO = new THREE.Object3D());
    K.LV.gems.forEach((g, k) => {
      const plat = g[3] >= 0 ? K.plats.find((q) => q.k === g[3]) : null, visible = !s.got.includes(k) && (!plat || platOpen(plat));
      o.position.set(g[0], g[1] + Math.sin(t * 2 + k) * 0.15, g[2]); o.rotation.set(0, t * 1.6 + k, 0); o.scale.setScalar(visible ? 1 : 0); o.updateMatrix(); K.gems.setMatrixAt(k, o.matrix);
      if (visible && Math.hypot(p.x - g[0], p.z - g[2]) < 0.9 && Math.abs(p.y + 0.9 - g[1]) < 1.2) { s.got.push(k); s.gems += 1; sfx('pop'); burst(g[0], g[1], g[2], 0x46e1ff, 8); updHud(); checkQuests(); }
    });
    K.gems.instanceMatrix.needsUpdate = true;
    // chest lids
    K.chests.forEach((c) => { if (c.opening !== undefined && c.opening < 1) { c.opening = Math.min(1, c.opening + dt * 2); c.lid.rotation.x = -1.9 * c.opening; } });
    if (K.starOpening !== undefined && K.starOpening < 1) { K.starOpening = Math.min(1, K.starOpening + dt * 2); K.star.lid.rotation.x = -1.9 * K.starOpening; } else if (s.star) K.star.lid.rotation.x = -1.9;
    K.starIcon.rotation.y += dt * 1.5; K.starIcon.position.y = K.LV.star[1] + 2.6 + Math.sin(t * 2) * 0.2; K.starIcon.visible = !s.star;
    // hero pose
    const h = K.hero; h.grp.position.set(p.x, p.y, p.z);
    let da = p.face - h.grp.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); h.grp.rotation.y += da * Math.min(1, dt * 12);
    const spd = Math.min(1, Math.hypot(p.vx, p.vz) / 4), sw = Math.sin(p.walk * 2.4) * 0.8 * spd;
    if (p.onGround) { h.legL.rotation.x = sw; h.legR.rotation.x = -sw; h.armL.rotation.x = -sw; h.armR.rotation.x = sw; h.body.position.y = Math.abs(Math.sin(p.walk * 2.4)) * 0.06 * spd; h.body.rotation.x = 0; }
    else { h.legL.rotation.x = 0.5; h.legR.rotation.x = -0.3; h.armL.rotation.x = h.armR.rotation.x = -2.5; h.body.position.y = 0; if (p.jumps === 2 && p.spin !== undefined && p.spin < 1) { p.spin = Math.min(1, p.spin + dt * 2.6); h.body.rotation.x = -p.spin * Math.PI * 2; } else h.body.rotation.x = 0; }
    const gy = Math.max(K.T.height(p.x, p.z), SEA - 0.03, p.plat ? p.plat.y : -99); h.shadow.position.set(p.x, gy + 0.03, p.z); h.shadow.scale.setScalar(Math.max(0.3, 1 - (p.y - gy) * 0.12));
    // smooth follow camera (kept above the hills)
    const c = K.cam, head = new THREE.Vector3(p.x, p.y + 1.5, p.z), back = new THREE.Vector3(Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch));
    const want = head.clone().addScaledVector(back, c.dist), gh = K.T.height(want.x, want.z) + 0.8; if (want.y < gh) want.y = gh;
    if (!K.camPos) K.camPos = want.clone(); K.camPos.lerp(want, Math.min(1, dt * 7));
    K.camera.position.copy(K.camPos); K.camera.lookAt(head.x, head.y + 0.2, head.z);
    // something to open nearby?
    K.near = K.busy ? null : findNear();
    const pr = document.getElementById('kbPrompt'), ab = document.getElementById('kbAct');
    if (pr) { const lbl = K.near ? { chest: L('🧰 Tekan 👆 untuk buka peti', '🧰 Tap 👆 to open the chest'), gate: L('🚪 Tekan 👆 untuk buka pintu ajaib', '🚪 Tap 👆 to open the magic gate'), star: L('⭐ Tekan 👆 untuk buka Peti Bintang!', '⭐ Tap 👆 to open the Star Chest!') }[K.near.kind] : ''; if (pr.textContent !== lbl) { pr.textContent = lbl; pr.hidden = !lbl; } if (ab) ab.classList.toggle('ready', !!K.near); }
    // sea waves, clouds, sparkles
    if (!LITE()) { const a = K.sea.geometry.attributes.position, b = K.seaBase; for (let k = 0; k < a.count; k++) a.array[k * 3 + 1] = Math.sin(b[k * 3] * 0.15 + t * 1.3) * 0.12 + Math.cos(b[k * 3 + 2] * 0.18 + t) * 0.1; a.needsUpdate = true; }
    K.clouds.children.forEach((cl) => { cl.position.x += dt * 1.2; if (cl.position.x > 100) cl.position.x = -100; });
    for (let k = K.parts.length - 1; k >= 0; k--) { const m = K.parts[k], u = m.userData; u.life -= dt; u.v[1] -= 12 * dt; m.position.x += u.v[0] * dt; m.position.y += u.v[1] * dt; m.position.z += u.v[2] * dt; m.rotation.y += dt * 8; if (u.life <= 0) { K.scene.remove(m); m.geometry.dispose(); m.material.dispose(); K.parts.splice(k, 1); } }
    K.renderer.render(K.scene, K.camera);
    K.saveT += dt; if (K.saveT > 15) { K.saveT = 0; persist(); }
  }

  window.addEventListener('hashchange', () => { if (K && !/^#\/kubus\?p=/.test(location.hash)) unmount(); });
  window.KUBUS = { view, ISLANDS, _k: () => K };
})();

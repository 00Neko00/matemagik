/* Permainan matematik menengah / Secondary maths games. Every mistake shows the correct answer. */
(function () {
  const { R, fmt, frac, toBase, N, P, poly } = window.ENGINE;
  const V = window.V; const L = (a, b) => window.L(a, b);
  const sfx = (k) => { try { window.SFX && window.SFX[k] && window.SFX[k](); } catch (e) { /* */ } };
  let timers = [];
  const stop = () => { timers.forEach((t) => { clearInterval(t); clearTimeout(t); }); timers = []; };
  const math = (s) => String(s).replace(/(<svg[\s\S]*?<\/svg>)|(<[^>]+>)|(−?\d+)\/(\d+)/g, (m, svg, tag, a, b) => (svg || tag || `<span class="fr"><span>${a}</span><span>${b}</span></span>`));
  const opts4 = (ans, ds) => { const set = [String(ans)]; ds.map(String).forEach((d) => { if (!set.includes(d) && set.length < 4) set.push(d); }); let k = 1; while (set.length < 4) { const c = String(+ans + k * (k % 2 ? 1 : -1)); if (!set.includes(c)) set.push(c); k++; } return R.shuffle(set); };

  // ---------- generic 60-second multiple-choice blitz ----------
  function blitz(el, gen, done, { secs = 60, wide = false } = {}) {
    let score = 0, combo = 0, best = 0, n = 0, right = 0, left = secs, cur = null, lock = false;
    el.innerHTML = `<div class="ghud"><span>⏱ <b data-t>${secs}</b>s</span><span>⭐ <b data-s>0</b></span><span>🔥 <b data-c>0</b></span></div><div class="stage"><div class="gbig ${wide ? 'wide' : ''}" data-q></div><div class="gopts four" data-o></div><div class="gmsg" data-m></div></div>`;
    const $ = (s) => el.querySelector(s);
    const next = () => { cur = gen(); lock = false; $('[data-q]').innerHTML = math(cur.q); $('[data-o]').innerHTML = cur.o.map((o, i) => `<button class="gopt" data-i="${i}">${math(o)}</button>`).join(''); };
    el.onclick = (e) => {
      const b = e.target.closest('.gopt'); if (!b || lock || left <= 0) return; lock = true; n++;
      const ok = cur.o[+b.dataset.i] === String(cur.a);
      if (ok) { right++; combo++; best = Math.max(best, combo); score += 10 + Math.min(combo, 10) * 2; b.classList.add('right'); sfx(combo > 2 ? 'combo' : 'correct'); $('[data-m]').className = 'gmsg ok'; $('[data-m]').innerHTML = combo > 2 ? `🔥 ${L('Kombo', 'Combo')} ×${combo}!` : '✅'; }
      else { combo = 0; b.classList.add('wrong'); el.querySelectorAll('.gopt').forEach((x) => { if (cur.o[+x.dataset.i] === String(cur.a)) x.classList.add('right'); }); sfx('wrong'); $('[data-m]').className = 'gmsg'; $('[data-m]').innerHTML = `❌ ${L('Jawapan', 'Answer')}: <b>${math(cur.a)}</b>${cur.why ? ' · ' + math(cur.why) : ''}`; }
      $('[data-s]').textContent = score; $('[data-c]').textContent = combo;
      timers.push(setTimeout(next, ok ? 450 : 1500));
    };
    next();
    timers.push(setInterval(() => { left--; const t = $('[data-t]'); if (t) t.textContent = left; if (left <= 5 && left > 0) sfx('tick'); if (left <= 0) { stop(); done(score, { n, right, best }); } }, 1000));
  }

  // ---------- question makers ----------
  const Q = {
    integer() { const a = R.nz(-15, 15), b = R.nz(-12, 12), op = R.pick(['+', '−', '×', '÷']); let ans, q; if (op === '÷') { const k = R.nz(-9, 9); q = `${N(a * k)} ÷ ${P(a)}`; ans = k; } else { ans = op === '+' ? a + b : op === '−' ? a - b : a * b; q = `${N(a)} ${op} ${P(b)}`; } return { q, a: fmt(ans), o: opts4(fmt(ans), [fmt(-ans), fmt(ans + R.pick([1, -1, 2])), fmt(op === '×' ? a + b : a * b)]) }; },
    kuasa() { const t = R.int(0, 4); const n = R.int(2, 15);
      if (t === 0) return { q: `${n}² = ?`, a: String(n * n), o: opts4(n * n, [n * 2, n * n + n, (n + 1) ** 2]) };
      if (t === 1) return { q: `√${n * n} = ?`, a: String(n), o: opts4(n, [n * 2, n + 1, n - 1]) };
      if (t === 2) { const m = R.int(-6, 6) || 2; return { q: `(${N(m)})³ = ?`, a: fmt(m ** 3), o: opts4(fmt(m ** 3), [fmt(-(m ** 3)), fmt(m * 3), fmt(m * m)]) }; }
      if (t === 3) { const m = R.int(2, 10) * R.sign(); return { q: `∛(${fmt(m ** 3)}) = ?`, a: fmt(m), o: opts4(fmt(m), [fmt(-m), fmt(m * 3), fmt(m * m)]) }; }
      const b = R.pick([2, 3, 4, 5]), e = R.int(-3, 4); const v = b ** e; const a = e < 0 ? frac(1, b ** -e) : fmt(v); return { q: `${b}<sup>${e < 0 ? '−' + -e : e}</sup> = ?`, a, o: opts4(a, [fmt(-Math.abs(b ** Math.abs(e))), fmt(b * e), e < 0 ? fmt(b ** -e) : frac(1, v || 1)]), why: e === 0 ? 'a⁰ = 1' : e < 0 ? 'a⁻ⁿ = 1/aⁿ' : '' }; },
    asas() { const b = R.pick([2, 5, 8]); const n = R.int(b + 1, b === 2 ? 31 : 99); const dir = R.chance(0.5); const s = toBase(n, b);
      return dir ? { q: `${s}<sub>${b}</sub> = ?<sub>10</sub>`, a: String(n), o: opts4(n, [n + 1, n - 1, n + b, parseInt(s, 10)].filter((x) => x > 0)) } : { q: `${n}<sub>10</sub> = ?<sub>${b}</sub>`, a: s, o: R.shuffle([s, toBase(n + 1, b), toBase(n - 1, b), s.split('').reverse().join('') === s ? toBase(n + b, b) : s.split('').reverse().join('')].filter((x, i, a) => a.indexOf(x) === i).concat([toBase(n + 2, b), toBase(n + 3, b)]).slice(0, 4)) }; },
    matriks() { const a = R.int(-5, 6), b = R.int(-5, 6), c = R.int(-5, 6), d = R.int(-5, 6); const det = a * d - b * c; return { q: `${L('Penentu', 'Determinant')} <span class="mat"><span><i>${fmt(a)}</i><i>${fmt(b)}</i></span><span><i>${fmt(c)}</i><i>${fmt(d)}</i></span></span>`, a: fmt(det), o: opts4(fmt(det), [fmt(a * d + b * c), fmt(-det), fmt(a * b - c * d)]), why: `ad − bc = ${N(a * d)} − ${P(b * c)}` }; },
    trig() { const f = R.pick(['sin', 'kos', 'tan']), ang = R.pick([0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 330]); const rad = ang * Math.PI / 180; const v = f === 'sin' ? Math.sin(rad) : f === 'kos' ? Math.cos(rad) : Math.tan(rad);
      if (f === 'tan' && (ang === 90 || ang === 270)) return Q.trig();
      const name = (x) => { const t = [[0, '0'], [0.5, '1/2'], [Math.SQRT1_2, '1/√2'], [Math.sqrt(3) / 2, '√3/2'], [1, '1'], [1 / Math.sqrt(3), '1/√3'], [Math.sqrt(3), '√3']]; const k = t.find(([y]) => Math.abs(Math.abs(x) - y) < 1e-6); return (x < -1e-9 ? '−' : '') + (k ? k[1] : fmt(x)); };
      const a = name(v); const pool = ['0', '1/2', '−1/2', '√3/2', '−√3/2', '1/√2', '−1/√2', '1', '−1', '√3', '−√3', '1/√3'].filter((x) => x !== a);
      return { q: `${f === 'kos' ? L('kos', 'cos') : f} ${ang}° = ?`, a, o: R.shuffle([a, ...R.sample(pool, 3)]) }; },
    graf() { const fs = [['y = 2x + 1', (x) => 2 * x + 1], ['y = −x + 2', (x) => -x + 2], ['y = x²', (x) => x * x], ['y = −x² + 3', (x) => -x * x + 3], ['y = x³', (x) => x ** 3], ['y = 4/x', (x) => 4 / x], ['y = x² − 4', (x) => x * x - 4], ['y = −2x', (x) => -2 * x], ['y = 3', () => 3], ['y = −4/x', (x) => -4 / x]];
      const k = R.int(0, fs.length - 1); return { q: V.axes({ xmin: -4, xmax: 4, ymin: -6, ymax: 6, w: 200, h: 200, fns: [{ f: fs[k][1] }], xlabels: false }), a: fs[k][0], o: R.shuffle([fs[k][0], ...R.sample(fs.filter((_, i) => i !== k), 3).map((x) => x[0])]) }; },
  };

  // ---------- special games ----------
  function algebra(el, done) { // typed answers
    let score = 0, n = 0, right = 0, left = 60, cur, combo = 0, best = 0;
    el.innerHTML = `<div class="ghud"><span>⏱ <b data-t>60</b>s</span><span>⭐ <b data-s>0</b></span><span>🔥 <b data-c>0</b></span></div><div class="stage"><div class="gbig" data-q></div><form class="subj-row center" data-f autocomplete="off"><span class="affix">x =</span><input name="a" inputmode="text" aria-label="x"><button class="btn primary">✔</button></form><div class="keypad">${['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', '⌫'].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('')}</div><div class="gmsg" data-m></div></div>`;
    const $ = (s) => el.querySelector(s); const inp = $('input');
    const next = () => { const x = R.int(-9, 12), a = R.nz(-6, 7), b = R.int(-15, 15); const t = R.int(0, 2); let q; if (t === 0) q = `${poly([[a, 'x'], [b, '']])} = ${fmt(a * x + b)}`; else if (t === 1) { const c = R.int(2, 5); q = `${c}(x ${b < 0 ? '−' : '+'} ${Math.abs(b)}) = ${fmt(c * (x + b))}`; } else { const d = R.int(2, 5); q = `x/${d} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(round2(x / d + b))}`; } cur = { q, x }; $('[data-q]').innerHTML = q; inp.value = ''; inp.focus(); };
    const round2 = (v) => Math.round(v * 100) / 100;
    $('[data-f]').onsubmit = (e) => { e.preventDefault(); if (left <= 0) return; const v = parseFloat(inp.value.replace('−', '-')); n++; if (v === cur.x) { right++; combo++; best = Math.max(best, combo); score += 15 + Math.min(combo, 10) * 3; sfx('correct'); $('[data-m]').className = 'gmsg ok'; $('[data-m]').textContent = `✅ x = ${fmt(cur.x)}`; } else { combo = 0; sfx('wrong'); $('[data-m]').className = 'gmsg'; $('[data-m]').innerHTML = `❌ ${cur.q} → <b>x = ${fmt(cur.x)}</b>`; } $('[data-s]').textContent = score; $('[data-c]').textContent = combo; next(); };
    el.querySelector('.keypad').onclick = (e) => { const k = e.target.dataset.k; if (!k) return; if (k === '⌫') inp.value = inp.value.slice(0, -1); else inp.value += k; inp.focus(); };
    next(); timers.push(setInterval(() => { left--; $('[data-t]').textContent = left; if (left <= 0) { stop(); done(score, { n, right, best }); } }, 1000));
  }
  function koordinat(el, done) { // click the target point
    let round = 0, score = 0, right = 0; const R0 = 10, S = 6;
    el.innerHTML = `<div class="ghud"><span>🎯 <b data-r>1</b>/${R0}</span><span>⭐ <b data-s>0</b></span></div><div class="stage"><div class="gbig small" data-q></div><div class="coordgrid" data-g></div><div class="gmsg" data-m></div></div>`;
    const $ = (s) => el.querySelector(s); let target;
    const draw = () => { $('[data-g]').innerHTML = V.axes({ xmin: -S, xmax: S, ymin: -S, ymax: S, w: 300, h: 300 }) + `<div class="hit">${Array.from({ length: (2 * S + 1) ** 2 }, (_, i) => { const x = (i % (2 * S + 1)) - S, y = S - Math.floor(i / (2 * S + 1)); return `<button data-x="${x}" data-y="${y}" style="left:${((x + S) / (2 * S)) * (256) + 22 - 9}px;top:${((S - y) / (2 * S)) * 256 + 22 - 9}px" aria-label="(${x}, ${y})"></button>`; }).join('')}</div>`; };
    const next = () => { if (round >= R0) { done(score, { n: R0, right }); return; } round++; $('[data-r]').textContent = round; const t = R.int(0, 2); const x = R.int(-5, 5), y = R.int(-5, 5);
      if (t === 0) { target = [x, y]; $('[data-q]').innerHTML = L(`Klik titik <b>(${N(x)}, ${N(y)})</b>`, `Click the point <b>(${N(x)}, ${N(y)})</b>`); }
      else if (t === 1) { target = [-x, y]; $('[data-q]').innerHTML = L(`Klik imej <b>(${N(x)}, ${N(y)})</b> selepas pantulan pada paksi-y`, `Click the image of <b>(${N(x)}, ${N(y)})</b> after reflection in the y-axis`); }
      else { const a = R.int(-3, 3), b = R.int(-3, 3); target = [Math.max(-S, Math.min(S, x + a)), Math.max(-S, Math.min(S, y + b))]; $('[data-q]').innerHTML = L(`Klik imej <b>(${N(x)}, ${N(y)})</b> di bawah translasi (${N(target[0] - x)}, ${N(target[1] - y)})`, `Click the image of <b>(${N(x)}, ${N(y)})</b> under the translation (${N(target[0] - x)}, ${N(target[1] - y)})`); }
      draw(); };
    el.onclick = (e) => { const b = e.target.closest('[data-x]'); if (!b) return; const ok = +b.dataset.x === target[0] && +b.dataset.y === target[1]; if (ok) { right++; score += 20; sfx('pop'); $('[data-m]').className = 'gmsg ok'; $('[data-m]').textContent = '🎯 ' + L('Tepat!', 'Bullseye!'); } else { sfx('wrong'); $('[data-m]').className = 'gmsg'; $('[data-m]').innerHTML = `❌ ${L('Anda klik', 'You clicked')} (${N(+b.dataset.x)}, ${N(+b.dataset.y)}) · ${L('Jawapan', 'Answer')}: <b>(${N(target[0])}, ${N(target[1])})</b>`; } $('[data-s]').textContent = score; timers.push(setTimeout(next, ok ? 500 : 1400)); };
    next();
  }
  function sudut(el, done) { // estimate an angle
    let round = 0, score = 0; const R0 = 8; let ang;
    el.innerHTML = `<div class="ghud"><span>📐 <b data-r>1</b>/${R0}</span><span>⭐ <b data-s>0</b></span></div><div class="stage"><div data-v></div><label class="lab-sl"><span>${L('Anggaran anda', 'Your estimate')}: <b data-o>90</b>°</span><input type="range" min="0" max="360" value="90" data-in></label><button class="btn primary" data-go>${L('Hantar', 'Submit')}</button><div class="gmsg" data-m></div></div>`;
    const $ = (s) => el.querySelector(s);
    const pic = (a) => { const r = 90, cx = 120, cy = 110, x2 = cx + r * Math.cos((-a * Math.PI) / 180), y2 = cy + r * Math.sin((-a * Math.PI) / 180), large = a > 180 ? 1 : 0, ax = cx + 30 * Math.cos((-a * Math.PI) / 180), ay = cy + 30 * Math.sin((-a * Math.PI) / 180); return `<svg class="vis" viewBox="0 0 240 220" width="240"><path d="M${cx + 30},${cy} A30,30 0 ${large} 0 ${ax},${ay}" fill="rgba(255,122,89,.25)" stroke="#ff7a59" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#24304f" stroke-width="3"/><line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#5b5bd6" stroke-width="3"/></svg>`; };
    const next = () => { if (round >= R0) { done(score, { n: R0 }); return; } round++; $('[data-r]').textContent = round; ang = R.int(10, 350); $('[data-v]').innerHTML = pic(ang); $('[data-m]').textContent = ''; $('[data-go]').disabled = false; };
    $('[data-in]').oninput = (e) => ($('[data-o]').textContent = e.target.value);
    $('[data-go]').onclick = () => { const g = +$('[data-in]').value, err = Math.abs(g - ang); const pts = Math.max(0, 30 - err); score += pts; $('[data-s]').textContent = score; $('[data-go]').disabled = true; sfx(err <= 10 ? 'correct' : 'wrong'); const kind = ang < 90 ? L('tirus', 'acute') : ang === 90 ? L('tegak', 'right') : ang < 180 ? L('cakah', 'obtuse') : L('refleks', 'reflex'); $('[data-m]').className = 'gmsg ' + (err <= 10 ? 'ok' : ''); $('[data-m]').innerHTML = `${L('Sudut sebenar', 'Actual angle')}: <b>${ang}°</b> (${kind}) · ${L('beza', 'off by')} ${err}° · +${pts}`; timers.push(setTimeout(next, 1700)); };
    next();
  }
  function padan(el, done) { // memory match of equivalent index/root expressions
    const pairs = R.sample([['2⁵', '32'], ['3⁴', '81'], ['√169', '13'], ['∛125', '5'], ['5⁰', '1'], ['2⁻³', '1/8'], ['16^½', '4'], ['27^⅔', '9'], ['(−2)³', '−8'], ['10⁻²', '0.01'], ['4^1.5', '8'], ['(a²)³', 'a⁶'], ['a³ × a⁴', 'a⁷'], ['a⁸ ÷ a³', 'a⁵'], ['√0.49', '0.7'], ['∛(−64)', '−4']], 6);
    const cards = R.shuffle(pairs.flatMap(([a, b], i) => [{ t: a, i }, { t: b, i }]));
    let open = [], found = 0, moves = 0; const t0 = Date.now();
    el.innerHTML = `<div class="ghud"><span>🃏 <b data-f>0</b>/6</span><span>👣 <b data-mv>0</b></span></div><div class="cards">${cards.map((c, k) => `<button class="mcard" data-k="${k}"><span class="back">?</span><span class="front">${math(c.t)}</span></button>`).join('')}</div><div class="gmsg" data-m>${L('Padankan ungkapan dengan nilainya.', 'Match each expression to its value.')}</div>`;
    el.onclick = (e) => { const b = e.target.closest('.mcard'); if (!b || b.classList.contains('flip') || open.length === 2) return; b.classList.add('flip'); sfx('flip'); open.push(b);
      if (open.length === 2) { moves++; el.querySelector('[data-mv]').textContent = moves; const [x, y] = open.map((o) => cards[+o.dataset.k]); if (x.i === y.i) { open.forEach((o) => o.classList.add('match')); open = []; found++; el.querySelector('[data-f]').textContent = found; sfx('correct'); if (found === 6) { const secs = Math.round((Date.now() - t0) / 1000); timers.push(setTimeout(() => done(Math.max(20, 200 - moves * 8 - secs), { n: moves, right: 6 }), 600)); } } else { timers.push(setTimeout(() => { open.forEach((o) => o.classList.remove('flip')); open = []; }, 900)); } } };
  }

  const list = [
    { id: 'integer', icon: '⚡', t: ['Kilat Integer', 'Integer Blitz'], d: ['60 saat operasi integer — bina kombo!', '60 seconds of integer operations — build combos!'], forms: [1, 2, 3], run: (el, f, d) => blitz(el, Q.integer, d) },
    { id: 'algebra', icon: '⚖️', t: ['Neraca Algebra', 'Algebra Balance'], d: ['Selesaikan persamaan linear sepantas mungkin.', 'Solve linear equations as fast as you can.'], forms: [1, 2, 3, 4], run: (el, f, d) => algebra(el, d) },
    { id: 'kuasa', icon: '²', t: ['Kuasa & Punca', 'Powers & Roots'], d: ['Kuasa dua, kuasa tiga, punca dan indeks.', 'Squares, cubes, roots and indices.'], forms: [1, 2, 3], run: (el, f, d) => blitz(el, Q.kuasa, d) },
    { id: 'padan', icon: '🃏', t: ['Padanan Indeks', 'Index Match'], d: ['Permainan ingatan: padankan ungkapan dan nilai.', 'Memory game: match expressions and values.'], forms: [1, 3], run: (el, f, d) => padan(el, d) },
    { id: 'koordinat', icon: '🎯', t: ['Penembak Koordinat', 'Coordinate Sniper'], d: ['Klik titik, pantulan dan translasi pada grid.', 'Click points, reflections and translations on the grid.'], forms: [2, 3, 5], run: (el, f, d) => koordinat(el, d) },
    { id: 'sudut', icon: '📐', t: ['Teka Sudut', 'Angle Guess'], d: ['Anggar sudut — semakin hampir, semakin banyak mata.', 'Estimate the angle — the closer, the more points.'], forms: [1, 2], run: (el, f, d) => sudut(el, d) },
    { id: 'graf', icon: '🕵️', t: ['Detektif Graf', 'Graph Detective'], d: ['Padankan graf dengan persamaannya.', 'Match each graph to its equation.'], forms: [2, 3, 4], run: (el, f, d) => blitz(el, Q.graf, d, { wide: true }) },
    { id: 'asas', icon: '💻', t: ['Penukar Asas', 'Base Converter'], d: ['Tukar antara asas 2, 5, 8 dan 10.', 'Convert between bases 2, 5, 8 and 10.'], forms: [4], run: (el, f, d) => blitz(el, Q.asas, d) },
    { id: 'trig', icon: '〰️', t: ['Bulatan Trig', 'Trig Circle'], d: ['Nilai sin, kos, tan bagi sudut khas 0°–360°.', 'sin, cos, tan of special angles 0°–360°.'], forms: [3, 5], run: (el, f, d) => blitz(el, Q.trig, d) },
    { id: 'matriks', icon: '▦', t: ['Matriks Pantas', 'Matrix Rush'], d: ['Kira penentu matriks 2 × 2 dengan pantas.', 'Find 2 × 2 determinants quickly.'], forms: [5], run: (el, f, d) => blitz(el, Q.matriks, d) },
  ];
  window.GAMES = { list, start(id, el, form, done) { stop(); const g = list.find((x) => x.id === id); if (g) g.run(el, form, done); }, stop };
})();

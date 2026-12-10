/* Makmal interaktif / Interactive labs — mounted into <div class="lab" data-lab="id" data-cfg="{}"> */
(function () {
  const { fmt, round, mean, median, quart, RM } = window.ENGINE;
  const V = window.V; const L = (a, b) => window.L(a, b);
  const sl = (name, label, min, max, step, val) => `<label class="lab-sl"><span>${label} = <b data-out="${name}">${val}</b></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
  const sgn = (v, first) => (!first && v === 0 ? '' : (first ? (v < 0 ? '−' : '') : v < 0 ? ' − ' : ' + ') + fmt(Math.abs(v)));

  const LABS = {
    graph: {
      icon: '📈', t: ['Pemplot Graf', 'Graph Plotter'], d: ['Ubah pekali dan lihat graf berubah serta-merta.', 'Change the coefficients and watch the graph move.'],
      html: (cfg) => `<div class="lab-row"><label>${L('Jenis fungsi', 'Function type')}<select name="type">${[['line', L('Linear y = mx + c', 'Linear y = mx + c')], ['quad', L('Kuadratik y = ax² + bx + c', 'Quadratic y = ax² + bx + c')], ['cubic', L('Kubik y = ax³ + c', 'Cubic y = ax³ + c')], ['recip', L('Salingan y = a/x', 'Reciprocal y = a/x')], ['trig', L('Trigonometri y = a sin bx + c', 'Trig y = a sin bx + c')]].map(([v, t]) => `<option value="${v}" ${cfg.type === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div><div class="lab-ctl"></div><div class="lab-out"></div>`,
      init(el, cfg) {
        const ctl = el.querySelector('.lab-ctl'), out = el.querySelector('.lab-out'), type = el.querySelector('[name=type]');
        const setup = () => {
          const t = type.value;
          ctl.innerHTML = t === 'line' ? sl('m', 'm', -5, 5, 0.5, 1) + sl('c', 'c', -6, 6, 1, 2)
            : t === 'quad' ? sl('a', 'a', -3, 3, 0.5, 1) + sl('b', 'b', -6, 6, 1, -2) + sl('c', 'c', -6, 6, 1, -3)
              : t === 'cubic' ? sl('a', 'a', -2, 2, 0.25, 0.5) + sl('c', 'c', -5, 5, 1, 0)
                : t === 'recip' ? sl('a', 'a', -8, 8, 1, 4)
                  : `<label>${L('Fungsi', 'Function')}<select name="fn"><option value="sin">sin</option><option value="cos">${L('kos', 'cos')}</option><option value="tan">tan</option></select></label>` + sl('a', 'a', -3, 3, 0.5, 1) + sl('b', 'b', 1, 3, 1, 1) + sl('c', 'c', -2, 2, 0.5, 0);
          draw();
        };
        const v = (n) => +(el.querySelector(`[name=${n}]`) || { value: 0 }).value;
        const draw = () => {
          el.querySelectorAll('[data-out]').forEach((o) => (o.textContent = fmt(v(o.dataset.out))));
          const t = type.value; let svg, info = '';
          if (t === 'trig') {
            const fn = el.querySelector('[name=fn]').value, a = v('a'), b = v('b'), c = v('c'); const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[fn];
            svg = V.axes({ xmin: 0, xmax: 360, ymin: -4, ymax: 4, w: 340, h: 240, xstep: 45, xtick: 90, ystep: 1, fns: [{ f: (x) => { const y = a * F((b * x * Math.PI) / 180) + c; return fn === 'tan' && Math.abs(Math.cos((b * x * Math.PI) / 180)) < 0.02 ? NaN : y; } }] });
            info = `y = ${fmt(a)} ${fn === 'cos' ? L('kos', 'cos') : fn} ${b === 1 ? '' : b}x${c ? sgn(c) : ''}<br>${fn !== 'tan' ? `${L('Amplitud', 'Amplitude')} = ${fmt(Math.abs(a))} · ` : ''}${L('Kala', 'Period')} = ${fmt((fn === 'tan' ? 180 : 360) / b)}°${fn !== 'tan' ? ` · ${L('Maks', 'Max')} = ${fmt(Math.abs(a) + c)} · ${L('Min', 'Min')} = ${fmt(c - Math.abs(a))}` : ''}`;
          } else {
            let f; if (t === 'line') { const m = v('m'), c = v('c'); f = (x) => m * x + c; info = `y = ${fmt(m)}x${sgn(c)}<br>${L('Kecerunan', 'Gradient')} = ${fmt(m)} · ${L('pintasan-y', 'y-intercept')} = ${fmt(c)}${m ? ` · ${L('pintasan-x', 'x-intercept')} = ${fmt(round(-c / m, 3))}` : ''}`; }
            else if (t === 'quad') { const a = v('a'), b = v('b'), c = v('c'); f = (x) => a * x * x + b * x + c; if (a) { const h = -b / (2 * a), k = f(h), D = b * b - 4 * a * c; info = `y = ${fmt(a)}x²${sgn(b)}x${sgn(c)}<br>${L('Paksi simetri', 'Axis of symmetry')}: x = ${fmt(round(h, 3))} · ${a > 0 ? L('Titik minimum', 'Minimum point') : L('Titik maksimum', 'Maximum point')} (${fmt(round(h, 3))}, ${fmt(round(k, 3))})<br>${D > 0 ? `${L('Punca', 'Roots')}: x = ${fmt(round((-b - Math.sqrt(D)) / (2 * a), 3))}, ${fmt(round((-b + Math.sqrt(D)) / (2 * a), 3))}` : D === 0 ? `${L('Punca sama', 'Equal roots')}: x = ${fmt(round(h, 3))}` : L('Tiada punca nyata (graf tidak menyentuh paksi-x)', 'No real roots (graph misses the x-axis)')}`; } else info = L('a = 0 → bukan kuadratik (garis lurus)', 'a = 0 → not quadratic (a straight line)'); }
            else if (t === 'cubic') { const a = v('a'), c = v('c'); f = (x) => a * x ** 3 + c; info = `y = ${fmt(a)}x³${sgn(c)}`; }
            else { const a = v('a'); f = (x) => (Math.abs(x) < 0.05 ? NaN : a / x); info = `y = ${fmt(a)}/x · ${L('asimptot: x = 0, y = 0', 'asymptotes: x = 0, y = 0')}`; }
            svg = V.axes({ xmin: -6, xmax: 6, ymin: -8, ymax: 8, w: 340, h: 300, ystep: 1, ytick: 2, fns: [{ f }] });
          }
          out.innerHTML = `${svg}<div class="lab-info">${info}</div>`;
        };
        type.addEventListener('change', setup); el.addEventListener('input', (e) => { if (e.target.name !== 'type') draw(); }); el.addEventListener('change', (e) => { if (e.target.name === 'fn') draw(); });
        setup();
      },
    },
    pythag: {
      icon: '📐', t: ['Makmal Pythagoras', 'Pythagoras Lab'], d: ['Lihat c² = a² + b² dengan segi empat sama pada setiap sisi.', 'See c² = a² + b² with squares on each side.'],
      html: () => `<div class="lab-ctl">${sl('a', 'a', 1, 12, 1, 3)}${sl('b', 'b', 1, 12, 1, 4)}</div><div class="lab-out"></div>`,
      init(el) {
        const draw = () => {
          const a = +el.querySelector('[name=a]').value, b = +el.querySelector('[name=b]').value, c = Math.sqrt(a * a + b * b);
          el.querySelectorAll('[data-out]').forEach((o) => (o.textContent = el.querySelector(`[name=${o.dataset.out}]`).value));
          const s = 150 / Math.max(a + b, 1) * 1.1, ox = 40 + b * s, oy = 200; // right angle at (ox, oy); a horizontal to the right, b up
          const A = [ox, oy], B = [ox + a * s, oy], C = [ox, oy - b * s];
          const sq = (p, q, col) => { const dx = q[0] - p[0], dy = q[1] - p[1]; const r = [q[0] + dy, q[1] - dx], t = [p[0] + dy, p[1] - dx]; return `<polygon points="${p} ${q} ${r} ${t}" fill="${col}" opacity=".35" stroke="${col}"/>`; };
          el.querySelector('.lab-out').innerHTML = `<svg class="vis" viewBox="0 0 380 380" width="340" xmlns="http://www.w3.org/2000/svg">${sq(B, A, '#5b5bd6')}${sq(A, C, '#12a594')}${sq(C, B, '#ff7a59')}<polygon points="${A} ${B} ${C}" fill="#fff" stroke="#24304f" stroke-width="2.5"/><text x="${(A[0] + B[0]) / 2}" y="${oy + 18}" font-weight="800" text-anchor="middle">a = ${a}</text><text x="${ox - 8}" y="${(A[1] + C[1]) / 2}" font-weight="800" text-anchor="end">b = ${b}</text></svg>
            <div class="lab-info">a² + b² = ${a * a} + ${b * b} = <b>${a * a + b * b}</b> = c² → c = √${a * a + b * b} = <b>${fmt(round(c, 3))}</b>${Number.isInteger(c) ? ' 🎉 ' + L('Tigaan Pythagoras!', 'Pythagorean triple!') : ''}</div>`;
        };
        el.addEventListener('input', draw); draw();
      },
    },
    prob: {
      icon: '🎲', t: ['Simulasi Kebarangkalian', 'Probability Simulator'], d: ['Jalankan ratusan cubaan dan bandingkan dengan kebarangkalian teori.', 'Run hundreds of trials and compare with theoretical probability.'],
      html: () => `<div class="lab-row"><label>${L('Eksperimen', 'Experiment')}<select name="exp"><option value="coin">${L('Lambung syiling — kepala', 'Toss a coin — heads')}</option><option value="die">${L('Lambung dadu — nombor perdana', 'Roll a die — prime')}</option><option value="two">${L('Dua dadu — jumlah 7', 'Two dice — sum of 7')}</option><option value="ball">${L('3 merah, 5 biru — dua merah tanpa pemulangan', '3 red, 5 blue — two reds without replacement')}</option></select></label></div>
        <div class="actions-row">${[1, 10, 100, 1000].map((n) => `<button class="btn sm" type="button" data-run="${n}">+${n}</button>`).join('')}<button class="btn sm ghost" type="button" data-run="0">↺ ${L('Set semula', 'Reset')}</button></div><div class="lab-out"></div>`,
      init(el) {
        let n = 0, hit = 0; const exps = { coin: [() => Math.random() < 0.5, 1 / 2, '1/2'], die: [() => [2, 3, 5].includes(1 + Math.floor(Math.random() * 6)), 1 / 2, '1/2'], two: [() => 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) === 7, 1 / 6, '1/6'], ball: [() => { const bag = [1, 1, 1, 0, 0, 0, 0, 0]; const i = Math.floor(Math.random() * 8); const a = bag.splice(i, 1)[0]; const b = bag[Math.floor(Math.random() * 7)]; return a && b; }, 3 / 28, '3/28'] };
        const draw = () => { const [, th, ts] = exps[el.querySelector('[name=exp]').value]; const ex = n ? hit / n : 0; const w = 300;
          el.querySelector('.lab-out').innerHTML = `<div class="lab-bars"><div><span>${L('Eksperimen', 'Experimental')}</span><div class="track"><i style="width:${ex * 100}%"></i></div><b>${n ? fmt(round(ex, 4)) : '—'}</b></div><div><span>${L('Teori', 'Theoretical')}</span><div class="track th"><i style="width:${th * 100}%"></i></div><b>${ts} ≈ ${fmt(round(th, 4))}</b></div></div><div class="lab-info">${L('Cubaan', 'Trials')}: <b>${n}</b> · ${L('Berjaya', 'Successes')}: <b>${hit}</b>${n >= 500 ? ' · ' + L('Lihat — semakin banyak cubaan, semakin hampir kepada nilai teori!', 'See — more trials bring it closer to the theory!') : ''}</div>`; };
        el.addEventListener('click', (e) => { const b = e.target.closest('[data-run]'); if (!b) return; const k = +b.dataset.run; if (!k) { n = hit = 0; } else { const f = exps[el.querySelector('[name=exp]').value][0]; for (let i = 0; i < k; i++) { n++; if (f()) hit++; } } draw(); });
        el.addEventListener('change', () => { n = hit = 0; draw(); }); draw();
      },
    },
    transform: {
      icon: '🔄', t: ['Makmal Transformasi', 'Transformation Lab'], d: ['Translasi, pantulan, putaran dan pembesaran pada satah Cartes.', 'Translate, reflect, rotate and enlarge on the Cartesian plane.'],
      html: () => `<div class="lab-row"><label>${L('Transformasi', 'Transformation')}<select name="kind"><option value="T">${L('Translasi', 'Translation')}</option><option value="Rx">${L('Pantulan pada paksi-x', 'Reflection in the x-axis')}</option><option value="Ry">${L('Pantulan pada paksi-y', 'Reflection in the y-axis')}</option><option value="Ryx">${L('Pantulan pada y = x', 'Reflection in y = x')}</option><option value="P90">${L('Putaran 90° ikut arah jam (O)', 'Rotation 90° clockwise (O)')}</option><option value="P-90">${L('Putaran 90° lawan arah jam (O)', 'Rotation 90° anticlockwise (O)')}</option><option value="P180">${L('Putaran 180° (O)', 'Rotation 180° (O)')}</option><option value="E">${L('Pembesaran pusat O', 'Enlargement about O')}</option></select></label></div><div class="lab-ctl"></div><div class="lab-out"></div>`,
      init(el) {
        const obj = [[1, 1], [3, 1], [1, 3]];
        const ctl = el.querySelector('.lab-ctl'); const kind = el.querySelector('[name=kind]');
        const setup = () => { const k = kind.value; ctl.innerHTML = k === 'T' ? sl('a', 'a', -6, 6, 1, 3) + sl('b', 'b', -6, 6, 1, -2) : k === 'E' ? sl('k', 'k', -2, 2.5, 0.5, 2) : ''; draw(); };
        const draw = () => {
          el.querySelectorAll('[data-out]').forEach((o) => (o.textContent = el.querySelector(`[name=${o.dataset.out}]`).value));
          const k = kind.value, g = (n) => +(el.querySelector(`[name=${n}]`) || { value: 0 }).value;
          const f = { T: ([x, y]) => [x + g('a'), y + g('b')], Rx: ([x, y]) => [x, -y], Ry: ([x, y]) => [-x, y], Ryx: ([x, y]) => [y, x], P90: ([x, y]) => [y, -x], 'P-90': ([x, y]) => [-y, x], P180: ([x, y]) => [-x, -y], E: ([x, y]) => [g('k') * x, g('k') * y] }[k];
          const img = obj.map(f); const segs = k === 'Ryx' ? [{ x1: -7, y1: -7, x2: 7, y2: 7, color: '#ff7a59', dash: true }] : k === 'Rx' ? [{ x1: -7, y1: 0, x2: 7, y2: 0, color: '#ff7a59', w: 3 }] : k === 'Ry' ? [{ x1: 0, y1: -7, x2: 0, y2: 7, color: '#ff7a59', w: 3 }] : [];
          el.querySelector('.lab-out').innerHTML = V.grid({ min: -7, max: 7, size: 320, shapes: [{ pts: obj, label: L('Objek', 'Object') }, { pts: img, label: L('Imej', 'Image') }], segs }) + `<div class="lab-info">${obj.map((p, i) => `(${p.join(', ')}) → <b>(${img[i].map(fmt).join(', ')})</b>`).join(' &nbsp; ')}${k === 'E' ? `<br>${L('Luas imej', 'Image area')} = k² × ${L('luas objek', 'object area')} = ${fmt(g('k') ** 2)} × 2 = ${fmt(2 * g('k') ** 2)}` : ''}</div>`;
        };
        kind.addEventListener('change', setup); el.addEventListener('input', (e) => { if (e.target.name !== 'kind') draw(); }); setup();
      },
    },
    stats: {
      icon: '📦', t: ['Kalkulator Statistik', 'Statistics Calculator'], d: ['Taip data anda — dapatkan min, median, kuartil, sisihan piawai dan plot kotak.', 'Type your data — get the mean, median, quartiles, standard deviation and a box plot.'],
      html: () => `<label>${L('Data (pisahkan dengan koma atau ruang)', 'Data (separate with commas or spaces)')}<textarea name="d" rows="2">12, 15, 9, 18, 14, 10, 16, 18</textarea></label><div class="lab-out"></div>`,
      init(el) {
        const draw = () => {
          const d = el.querySelector('[name=d]').value.split(/[\s,;]+/).map(Number).filter((x) => !isNaN(x) && x !== '' ); const out = el.querySelector('.lab-out');
          if (d.length < 2) { out.innerHTML = `<p class="fine">${L('Masukkan sekurang-kurangnya 2 nombor.', 'Enter at least 2 numbers.')}</p>`; return; }
          const s = [...d].sort((a, b) => a - b), m = mean(d), [q1, q2, q3] = quart(d), v = d.reduce((a, x) => a + x * x, 0) / d.length - m * m; const cnt = {}; d.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1)); const mx = Math.max(...Object.values(cnt)); const mode = mx > 1 ? Object.keys(cnt).filter((k) => cnt[k] === mx).join(', ') : L('tiada', 'none');
          const lo = s[0], hi = s[s.length - 1], X = (x) => 20 + ((x - lo) / (hi - lo || 1)) * 280;
          const iqr = q3 - q1, outl = d.filter((x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr);
          out.innerHTML = `<table class="ntable"><tr><td>n</td><td><b>${d.length}</b></td><td>${L('Min', 'Mean')} x̄</td><td><b>${fmt(round(m, 3))}</b></td></tr><tr><td>${L('Median', 'Median')}</td><td><b>${fmt(round(q2, 3))}</b></td><td>${L('Mod', 'Mode')}</td><td><b>${mode}</b></td></tr><tr><td>${L('Julat', 'Range')}</td><td><b>${fmt(hi - lo)}</b></td><td>Q₁ / Q₃</td><td><b>${fmt(round(q1, 3))} / ${fmt(round(q3, 3))}</b></td></tr><tr><td>${L('JAK', 'IQR')}</td><td><b>${fmt(round(iqr, 3))}</b></td><td>${L('Varians', 'Variance')} σ²</td><td><b>${fmt(round(v, 4))}</b></td></tr><tr><td>${L('Sisihan piawai', 'Std deviation')} σ</td><td colspan="3"><b>${fmt(round(Math.sqrt(v), 4))}</b>${outl.length ? ` · ${L('Pencilan', 'Outliers')}: ${outl.join(', ')}` : ''}</td></tr></table>
            <svg class="vis vis-wide" viewBox="0 0 320 70" width="320" xmlns="http://www.w3.org/2000/svg"><line x1="${X(lo)}" y1="30" x2="${X(q1)}" y2="30" stroke="#24304f" stroke-width="2"/><rect x="${X(q1)}" y="12" width="${Math.max(1, X(q3) - X(q1))}" height="36" fill="rgba(91,91,214,.2)" stroke="#5b5bd6" stroke-width="2"/><line x1="${X(q2)}" y1="12" x2="${X(q2)}" y2="48" stroke="#ff7a59" stroke-width="3"/><line x1="${X(q3)}" y1="30" x2="${X(hi)}" y2="30" stroke="#24304f" stroke-width="2"/>${[lo, q1, q2, q3, hi].map((x) => `<text x="${X(x)}" y="64" font-size="10" text-anchor="middle">${fmt(round(x, 2))}</text>`).join('')}</svg>
            <p class="fine">${L('Disusun', 'Ordered')}: ${s.join(', ')} · Σx = ${fmt(d.reduce((a, b) => a + b, 0))} · Σx² = ${fmt(d.reduce((a, x) => a + x * x, 0))}</p>`;
        };
        el.addEventListener('input', draw); draw();
      },
    },
    interest: {
      icon: '🏦', t: ['Kalkulator Faedah', 'Interest Calculator'], d: ['Bandingkan faedah mudah dan kompaun dari tahun ke tahun.', 'Compare simple and compound interest year by year.'],
      html: () => `<div class="lab-row"><label>${L('Prinsipal (RM)', 'Principal (RM)')}<input type="number" name="P" value="10000" min="0"></label><label>${L('Kadar (% setahun)', 'Rate (% p.a.)')}<input type="number" name="r" value="4" step="0.1" min="0"></label><label>${L('Tahun', 'Years')}<input type="number" name="t" value="10" min="1" max="40"></label><label>${L('Dikompaun', 'Compounded')}<select name="n"><option value="1">${L('tahunan', 'yearly')}</option><option value="2">${L('setengah tahun', 'half-yearly')}</option><option value="4">${L('suku tahun', 'quarterly')}</option><option value="12" selected>${L('bulanan', 'monthly')}</option></select></label></div><div class="lab-out"></div>`,
      init(el) {
        const draw = () => {
          const g = (k) => +el.querySelector(`[name=${k}]`).value; const P = g('P'), r = g('r') / 100, t = Math.min(40, Math.max(1, Math.round(g('t')))), n = g('n');
          const rows = []; for (let y = 0; y <= t; y++) rows.push([y, P * (1 + r * y), P * (1 + r / n) ** (n * y)]);
          const max = rows[t][2] || 1; const X = (y) => 30 + (y / t) * 280, Y = (v) => 160 - (v / max) * 140;
          el.querySelector('.lab-out').innerHTML = `<svg class="vis vis-wide" viewBox="0 0 320 180" width="320" xmlns="http://www.w3.org/2000/svg"><line x1="30" y1="160" x2="312" y2="160" stroke="#24304f"/><line x1="30" y1="15" x2="30" y2="160" stroke="#24304f"/><polyline fill="none" stroke="#12a594" stroke-width="2.5" points="${rows.map(([y, s]) => `${X(y)},${Y(s)}`).join(' ')}"/><polyline fill="none" stroke="#ff7a59" stroke-width="2.5" points="${rows.map(([y, , c]) => `${X(y)},${Y(c)}`).join(' ')}"/><text x="${X(t) - 4}" y="${Y(rows[t][2]) - 6}" font-size="11" text-anchor="end" fill="#ff7a59" font-weight="800">${L('kompaun', 'compound')}</text><text x="${X(t) - 4}" y="${Y(rows[t][1]) + 14}" font-size="11" text-anchor="end" fill="#12a594" font-weight="800">${L('mudah', 'simple')}</text></svg>
            <div class="lab-info">${L('Selepas', 'After')} ${t} ${L('tahun', 'years')}: ${L('faedah mudah', 'simple interest')} <b>${RM(rows[t][1])}</b> · ${L('kompaun', 'compound')} <b>${RM(rows[t][2])}</b> · ${L('beza', 'difference')} <b>${RM(rows[t][2] - rows[t][1])}</b></div>
            <div class="scroll"><table class="ntable"><tr><th>${L('Tahun', 'Year')}</th><th>${L('Mudah', 'Simple')}</th><th>${L('Kompaun', 'Compound')}</th></tr>${rows.filter((_, i) => i <= 5 || i === t || i % 5 === 0).map(([y, s, c]) => `<tr><td>${y}</td><td>${RM(s)}</td><td>${RM(c)}</td></tr>`).join('')}</table></div>`;
        };
        el.addEventListener('input', draw); el.addEventListener('change', draw); draw();
      },
    },
  };

  function mount(root) {
    root.querySelectorAll('.lab:not([data-on])').forEach((el) => {
      const id = el.dataset.lab, lab = LABS[id]; if (!lab) return;
      let cfg = {}; try { cfg = JSON.parse(el.dataset.cfg || '{}'); } catch (e) { /* */ }
      el.dataset.on = '1';
      el.innerHTML = `<div class="lab-h">🧪 ${L('Makmal', 'Lab')}: ${L(lab.t[0], lab.t[1])}</div>${lab.html(cfg)}`;
      try { lab.init(el, cfg); } catch (e) { console.warn(e); }
    });
  }
  window.LABS = { LABS, mount, list: Object.entries(LABS).map(([id, x]) => ({ id, ...x })) };
})();

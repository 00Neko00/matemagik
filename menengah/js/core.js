/* MateMagik Menengah — core engine: seeded random, formatting, MCQ builder, note helpers, SVG diagrams.
   Every generator returns { q, choices, answer, steps[], num?, accept?, objOnly?, kbat? }
   steps = skema jawapan / answer scheme. Chapters register with MM.add(form, chapter). */
(function () {
  const L = (a, b) => window.L(a, b);

  // ---------- seeded random ----------
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let rnd = Math.random;
  const R = {
    seed(s) { rnd = s == null ? Math.random : mulberry32(hashStr(String(s))); },
    r: () => rnd(),
    int: (a, b) => Math.floor(rnd() * (b - a + 1)) + a,
    nz: (a, b) => { let x; do x = Math.floor(rnd() * (b - a + 1)) + a; while (x === 0); return x; },
    pick: (a) => a[Math.floor(rnd() * a.length)],
    chance: (p) => rnd() < p,
    sign: () => (rnd() < 0.5 ? -1 : 1),
    shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    sample(a, n) { return R.shuffle(a).slice(0, n); },
  };

  // ---------- numbers & formatting ----------
  const MINUS = '−';
  const round = (x, dp = 2) => { const k = 10 ** dp; return Math.round((x + Number.EPSILON * Math.sign(x)) * k) / k; };
  const fmt = (n, dp = 3) => {
    if (typeof n !== 'number') return n;
    if (!isFinite(n)) return String(n);
    const neg = n < 0; n = Math.abs(round(n, dp));
    const s = String(n); if (/e/.test(s)) return (neg ? MINUS : '') + s;
    const [i, d] = s.split('.');
    const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg && n !== 0 ? MINUS : '') + (d ? `${g}.${d}` : g);
  };
  const fx = (n, dp) => { const v = round(n, dp); const neg = v < 0; const s = Math.abs(v).toFixed(dp); const [i, d] = s.split('.'); return (neg ? MINUS : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? '.' + d : ''); };
  const RM = (x) => { const v = round(x, 2); const neg = v < 0; const [i, d] = Math.abs(v).toFixed(2).split('.'); return `${neg ? MINUS : ''}RM${i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${d}`; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const N = (x) => (typeof x === 'number' ? fmt(x) : x); // signed display
  const P = (x) => (x < 0 ? `(${fmt(x)})` : fmt(x)); // bracket negatives inside expressions
  const B = (x) => `(${fmt(x)})`; // always bracket (substitution steps)
  // fraction text "a/b" (math() renders it stacked). Reduced; negative sign in front.
  const frac = (n, d) => {
    if (d === 0) return '∞'; if (d < 0) { n = -n; d = -d; }
    if (n === 0) return '0'; const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return fmt(n);
    return (n < 0 ? MINUS : '') + `${Math.abs(n)}/${d}`;
  };
  const mixed = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; if (d === 1) return fmt(n); const s = n < 0 ? MINUS : ''; n = Math.abs(n); return n > d ? `${s}${Math.floor(n / d)} ${n % d}/${d}` : `${s}${n}/${d}`; };
  // explicit stacked fraction for algebra (e.g. fr('x + 1', 3))
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const sup = (b, e) => `${b}<sup>${e}</sup>`;
  const sqrt = (x) => `√<span class="ov">${x}</span>`;
  // algebra term builders: coef(3,'x') → 3x, coef(-1,'x') → −x, coef(1,'') → 1
  const coef = (c, v, first = true) => {
    if (c === 0) return first ? '0' : '';
    const s = c < 0 ? MINUS : first ? '' : '+';
    const a = Math.abs(c);
    const body = v ? (a === 1 ? v : `${fmt(a)}${v}`) : fmt(a);
    return first ? s + body : ` ${s} ${body}`;
  };
  const poly = (terms) => { let out = '', first = true; terms.forEach(([c, v]) => { if (c === 0) return; out += coef(c, v, first); first = false; }); return out || '0'; };
  const isP = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const factors = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
  const toBase = (n, b) => n.toString(b).toUpperCase();
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const quart = (a) => { // KSSM convention: Q1 = value at (n+1)/4 th position (interpolated)
    const s = [...a].sort((x, y) => x - y), n = s.length;
    const at = (pos) => { const i = Math.floor(pos), f = pos - i; if (i < 1) return s[0]; if (i >= n) return s[n - 1]; return s[i - 1] + f * (s[i] - s[i - 1]); };
    return [at((n + 1) / 4), at((n + 1) / 2), at((3 * (n + 1)) / 4)];
  };

  // ---------- word-problem context ----------
  const NAMA = ['Aiman', 'Mei Ling', 'Kumar', 'Siti', 'Daniel', 'Aisyah', 'Ravi', 'Nurul', 'Hafiz', 'Jia Hui', 'Priya', 'Farah', 'Wei Jie', 'Adam', 'Amira', 'Arjun', 'Haziq', 'Sofea', 'Kavitha', 'Irfan'];
  const nm = () => R.pick(NAMA);
  const two = () => { const a = nm(); let b; do b = nm(); while (b === a); return [a, b]; };

  // ---------- MCQ builder ----------
  const bad = (s) => /NaN|undefined|Infinity/.test(s);
  function mcq(q, answer, distractors, steps, extra = {}) {
    const ans = String(answer);
    const seen = new Set([ans]); const out = [];
    for (const d of distractors) {
      const s = String(d);
      if (!seen.has(s) && !bad(s) && s !== '') { seen.add(s); out.push(s); }
      if (out.length === 3) break;
    }
    const m = ans.match(/[\d.]+/); const num = m ? parseFloat(m[0]) : NaN;
    let k = 1;
    while (out.length < 3 && !isNaN(num) && k < 60) {
      const delta = Math.max(1, Math.round(Math.abs(num) / 10)) * Math.ceil(k / 2) * (k % 2 ? 1 : -1);
      const v = num + delta;
      if (v >= 0) { const cand = ans.replace(/[\d.]+/, fmt(v)); if (!seen.has(cand)) { seen.add(cand); out.push(cand); } }
      k++;
    }
    let pad = 1; while (out.length < 3) { const c = `${ans} (${pad++})`; out.push(c); }
    const o = { q, choices: R.shuffle([ans, ...out]), answer: ans, steps: steps.filter(Boolean), ...extra };
    if (window.LANG && window.LANG() === 'en') { const k = (s) => String(s).replace(/km\/j/g, 'km/h'); o.q = k(o.q); o.answer = k(o.answer); o.choices = o.choices.map(k); o.steps = o.steps.map(k); }
    return o;
  }
  const K = (o) => ({ ...o, kbat: true });
  const OBJ = { objOnly: true };
  const near = (n, d = [1, -1, 2, -2, 10, -10]) => R.shuffle(d.map((s) => n + s)).filter((x) => x !== n);

  // ---------- note helpers ----------
  const box = (cls, title, html) => `<div class="nbox ${cls}"><div class="nbox-t">${title}</div>${html}</div>`;
  const NT = {
    h4: (ms, en) => `<h4>${L(ms, en)}</h4>`,
    p: (ms, en) => `<p>${L(ms, en)}</p>`,
    ul: (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`,
    tip: (h) => box('tip', '💡 Tip', h),
    ingat: (h) => box('ingat', L('📌 Ingat!', '📌 Remember!'), h),
    rumus: (rows) => box('rumus', L('🧾 Rumus penting', '🧾 Key formulae'), `<table class="ntable">${rows.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>`),
    salah: (items) => box('salah', L('⚠️ Kesilapan lazim', '⚠️ Common mistakes'), `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`),
    contoh: (q, steps) => box('contoh', L('✏️ Contoh', '✏️ Example'), `<div class="cq">${q}</div><ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`),
    kbat: (q, steps) => box('kbatbox', L('🧠 Contoh KBAT', '🧠 HOTS example'), `<div class="cq">${q}</div><ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`),
    spm: (q, steps) => box('spmbox', L('🎓 Gaya soalan SPM', '🎓 SPM-style question'), `<div class="cq">${q}</div><ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`),
    cuba: (items) => box('cuba', L('🎯 Cuba sendiri', '🎯 Try it yourself'), `<ol>${items.map(([q, a]) => `<li>${q} <details><summary>${L('Jawapan', 'Answer')}</summary>${a}</details></li>`).join('')}</ol>`),
    istilah: (rows) => `<details class="glossary"><summary>📖 ${L('Istilah (BM ↔ English)', 'Key terms (English ↔ BM)')}</summary><table class="ntable"><tr><th>Bahasa Melayu</th><th>English</th></tr>${rows.map(([m, e]) => `<tr><td>${m}</td><td>${e}</td></tr>`).join('')}</table></details>`,
    table: (head, rows) => `<div class="scroll"><table class="ntable"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`,
    lab: (id, cfg = {}) => `<div class="lab" data-lab="${id}" data-cfg='${JSON.stringify(cfg).replace(/'/g, '&#39;')}'></div>`,
    fig: (svg, cap) => `<figure class="nfig">${svg}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`,
  };

  // ---------- SVG diagrams (print-friendly, no external assets) ----------
  const COL = ['#5b5bd6', '#ff7a59', '#12a594', '#e5484d', '#f5a524', '#8e4ec6', '#3e63dd', '#ad7f58'];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const V = {
    COL,
    // Cartesian plane. o = { xmin,xmax,ymin,ymax, w,h, step, fns:[{f,color,dash,domain}], pts:[{x,y,label,color}], segs:[{x1,y1,x2,y2,color,dash}], polys:[{pts:[[x,y]],fill}], shade, labels }
    axes(o) {
      const { xmin = -5, xmax = 5, ymin = -5, ymax = 5, w = 300, h = 300, grid = true, xstep = 1, ystep = 1, xlab = 'x', ylab = 'y' } = o;
      const pad = 22, W = w - 2 * pad, H = h - 2 * pad;
      const X = (x) => pad + ((x - xmin) / (xmax - xmin)) * W, Y = (y) => pad + ((ymax - y) / (ymax - ymin)) * H;
      let s = `<svg class="vis" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg" role="img">`;
      if (grid) {
        for (let x = Math.ceil(xmin / xstep) * xstep; x <= xmax + 1e-9; x += xstep) s += `<line x1="${X(x)}" y1="${pad}" x2="${X(x)}" y2="${h - pad}" stroke="#e9e6f5" stroke-width="1"/>`;
        for (let y = Math.ceil(ymin / ystep) * ystep; y <= ymax + 1e-9; y += ystep) s += `<line x1="${pad}" y1="${Y(y)}" x2="${w - pad}" y2="${Y(y)}" stroke="#e9e6f5" stroke-width="1"/>`;
      }
      (o.polys || []).forEach((p) => { s += `<polygon points="${p.pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="${p.fill || 'rgba(91,91,214,.18)'}" stroke="${p.stroke || 'none'}" stroke-width="2" ${p.dash ? 'stroke-dasharray="6 4"' : ''}/>`; });
      const ax = Math.min(Math.max(0, xmin), xmax), ay = Math.min(Math.max(0, ymin), ymax);
      s += `<line x1="${pad - 6}" y1="${Y(ay)}" x2="${w - pad + 8}" y2="${Y(ay)}" stroke="#24304f" stroke-width="1.6" marker-end="url(#ar)"/>`;
      s += `<line x1="${X(ax)}" y1="${h - pad + 6}" x2="${X(ax)}" y2="${pad - 8}" stroke="#24304f" stroke-width="1.6" marker-end="url(#ar)"/>`;
      s += `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#24304f"/></marker></defs>`;
      s += `<text x="${w - pad + 4}" y="${Y(ay) - 6}" font-size="12" font-style="italic" fill="#24304f">${xlab}</text><text x="${X(ax) + 6}" y="${pad - 6}" font-size="12" font-style="italic" fill="#24304f">${ylab}</text>`;
      const lx = o.xlabels ?? true;
      if (lx) {
        const xs = o.xtick || xstep * Math.max(1, Math.round((xmax - xmin) / xstep / 10));
        for (let x = Math.ceil(xmin / xs) * xs; x <= xmax + 1e-9; x += xs) if (Math.abs(x) > 1e-9) s += `<text x="${X(x)}" y="${Y(ay) + 14}" font-size="10" text-anchor="middle" fill="#55607a">${fmt(round(x, 3))}</text>`;
        const ys = o.ytick || ystep * Math.max(1, Math.round((ymax - ymin) / ystep / 10));
        for (let y = Math.ceil(ymin / ys) * ys; y <= ymax + 1e-9; y += ys) if (Math.abs(y) > 1e-9) s += `<text x="${X(ax) - 5}" y="${Y(y) + 4}" font-size="10" text-anchor="end" fill="#55607a">${fmt(round(y, 3))}</text>`;
        s += `<text x="${X(ax) - 5}" y="${Y(ay) + 14}" font-size="10" text-anchor="end" fill="#55607a">0</text>`;
      }
      (o.fns || []).forEach((fn, i) => {
        const [a, b] = fn.domain || [xmin, xmax]; let d = '', pen = false;
        for (let k = 0; k <= 240; k++) {
          const x = a + ((b - a) * k) / 240, y = fn.f(x);
          if (!isFinite(y) || y > ymax + (ymax - ymin) || y < ymin - (ymax - ymin)) { pen = false; continue; }
          d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(Math.max(ymin - 1, Math.min(ymax + 1, y))).toFixed(1)}`; pen = true;
        }
        s += `<path d="${d}" fill="none" stroke="${fn.color || COL[i % COL.length]}" stroke-width="2.4" ${fn.dash ? 'stroke-dasharray="7 5"' : ''} clip-path="url(#clp)"/>`;
        if (fn.label) { const lx2 = fn.lx ?? b - (b - a) * 0.12, ly = fn.f(lx2); if (isFinite(ly)) s += `<text x="${X(lx2) + 4}" y="${Y(ly) - 6}" font-size="11" font-weight="700" fill="${fn.color || COL[i % COL.length]}">${fn.label}</text>`; }
      });
      s += `<clipPath id="clp"><rect x="${pad}" y="${pad}" width="${W}" height="${H}"/></clipPath>`;
      (o.segs || []).forEach((g) => { s += `<line x1="${X(g.x1)}" y1="${Y(g.y1)}" x2="${X(g.x2)}" y2="${Y(g.y2)}" stroke="${g.color || '#5b5bd6'}" stroke-width="${g.w || 2.4}" ${g.dash ? 'stroke-dasharray="6 4"' : ''}/>`; if (g.label) s += `<text x="${(X(g.x1) + X(g.x2)) / 2 + 4}" y="${(Y(g.y1) + Y(g.y2)) / 2 - 6}" font-size="11" font-weight="700" fill="${g.color || '#5b5bd6'}">${g.label}</text>`; });
      (o.pts || []).forEach((p) => { s += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r || 4}" fill="${p.color || '#ff7a59'}" stroke="#fff" stroke-width="1.5"/>`; if (p.label) s += `<text x="${X(p.x) + (p.dx ?? 6)}" y="${Y(p.y) + (p.dy ?? -7)}" font-size="12" font-weight="800" fill="#24304f">${p.label}</text>`; });
      (o.texts || []).forEach((t) => { s += `<text x="${X(t.x)}" y="${Y(t.y)}" font-size="${t.size || 12}" font-weight="700" fill="${t.color || '#24304f'}" text-anchor="middle">${t.t}</text>`; });
      return s + '</svg>';
    },
    // right-angled triangle with labelled sides (strings or '')
    rightTri(a, b, c, o = {}) {
      const w = 230, h = 170, A = [30, 140], B = [200, 140], Cp = [30, 25];
      return `<svg class="vis" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg">
        <polygon points="${A} ${B} ${Cp}" fill="rgba(91,91,214,.10)" stroke="#5b5bd6" stroke-width="2.5"/>
        <rect x="30" y="126" width="14" height="14" fill="none" stroke="#24304f" stroke-width="1.5"/>
        <text x="115" y="160" font-size="14" font-weight="800" text-anchor="middle" fill="#24304f">${a}</text>
        <text x="12" y="88" font-size="14" font-weight="800" text-anchor="middle" fill="#24304f">${b}</text>
        <text x="128" y="72" font-size="14" font-weight="800" text-anchor="middle" fill="#ff7a59">${c}</text>
        ${o.angle ? `<path d="M175,140 A25,25 0 0 0 179,127" fill="none" stroke="#12a594" stroke-width="2"/><text x="160" y="134" font-size="12" font-weight="800" fill="#12a594">${o.angle}</text>` : ''}
        ${o.verts ? `<text x="18" y="152" font-size="12" font-weight="800">${o.verts[0]}</text><text x="204" y="152" font-size="12" font-weight="800">${o.verts[1]}</text><text x="18" y="22" font-size="12" font-weight="800">${o.verts[2]}</text>` : ''}
      </svg>`;
    },
    // regular polygon with n sides
    regPoly(n, label = '') {
      const w = 170, cx = 85, cy = 85, r = 62; const pts = [];
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); }
      return `<svg class="vis" viewBox="0 0 ${w} ${w}" width="${w}" xmlns="http://www.w3.org/2000/svg"><polygon points="${pts.join(' ')}" fill="rgba(18,165,148,.14)" stroke="#12a594" stroke-width="2.5"/>${label ? `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#24304f">${label}</text>` : ''}</svg>`;
    },
    // Venn diagram. sets: ['A','B'] or ['A','B','C'], regions: object of labels { a, b, ab, c, ac, bc, abc, out }, shade: array of region keys
    venn(sets, regions = {}, shade = [], title = 'ξ') {
      const w = 300, h = sets.length === 3 ? 240 : 190;
      const C2 = [[115, 95], [185, 95]], C3 = [[120, 95], [180, 95], [150, 150]], r = sets.length === 3 ? 58 : 64;
      const cs = sets.length === 3 ? C3 : C2;
      const pos2 = { a: [85, 100], b: [215, 100], ab: [150, 100], out: [30, h - 18] };
      const pos3 = { a: [95, 80], b: [205, 80], c: [150, 185], ab: [150, 70], ac: [118, 140], bc: [182, 140], abc: [150, 115], out: [30, h - 14] };
      const pos = sets.length === 3 ? pos3 : pos2;
      let s = `<svg class="vis" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="8" fill="${shade.includes('out') ? 'rgba(255,122,89,.25)' : '#fff'}" stroke="#24304f" stroke-width="1.6"/><text x="14" y="22" font-size="13" font-weight="800">${title}</text>`;
      if (shade.length) {
        // shade by sampling a grid of tiny squares (simple & robust)
        const inC = (x, y, i) => (x - cs[i][0]) ** 2 + (y - cs[i][1]) ** 2 <= r * r;
        const key = (x, y) => { const k = sets.map((_, i) => (inC(x, y, i) ? 'abc'[i] : '')).join(''); return k || 'out'; };
        for (let x = 6; x < w - 6; x += 4) for (let y = 6; y < h - 6; y += 4) { const k = key(x + 2, y + 2); if (k !== 'out' && shade.includes(k)) s += `<rect x="${x}" y="${y}" width="4" height="4" fill="rgba(255,122,89,.45)"/>`; }
      }
      cs.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${COL[i]}" stroke-width="2.5"/>`; });
      const tl = sets.length === 3 ? [[62, 40], [238, 40], [150, 232]] : [[60, 32], [240, 32]];
      sets.forEach((n, i) => { s += `<text x="${tl[i][0]}" y="${tl[i][1]}" font-size="15" font-weight="900" fill="${COL[i]}" text-anchor="middle">${n}</text>`; });
      Object.entries(regions).forEach(([k, v]) => { if (pos[k] && v !== '' && v != null) s += `<text x="${pos[k][0]}" y="${pos[k][1]}" font-size="13" font-weight="800" text-anchor="middle" fill="#24304f">${v}</text>`; });
      return s + '</svg>';
    },
    // number line with inequality: o = { min, max, at, dir: '>'|'<', closed, at2, closed2 }
    ineqLine(o) {
      const { min = -5, max = 5 } = o, w = 320, h = 70, pad = 20, X = (x) => pad + ((x - min) / (max - min)) * (w - 2 * pad);
      let s = `<svg class="vis vis-wide" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg"><line x1="${pad - 8}" y1="45" x2="${w - pad + 8}" y2="45" stroke="#24304f" stroke-width="1.6"/>`;
      for (let x = min; x <= max; x++) s += `<line x1="${X(x)}" y1="40" x2="${X(x)}" y2="50" stroke="#24304f"/><text x="${X(x)}" y="65" font-size="11" text-anchor="middle">${fmt(x)}</text>`;
      const dot = (x, closed) => `<circle cx="${X(x)}" cy="25" r="5" fill="${closed ? '#5b5bd6' : '#fff'}" stroke="#5b5bd6" stroke-width="2.5"/>`;
      if (o.at2 != null) s += `<line x1="${X(o.at)}" y1="25" x2="${X(o.at2)}" y2="25" stroke="#5b5bd6" stroke-width="3"/>${dot(o.at, o.closed)}${dot(o.at2, o.closed2)}`;
      else { const end = o.dir === '>' ? w - pad + 4 : pad - 4; s += `<line x1="${X(o.at)}" y1="25" x2="${end}" y2="25" stroke="#5b5bd6" stroke-width="3" marker-end="url(#ia)"/><defs><marker id="ia" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#5b5bd6"/></marker></defs>${dot(o.at, o.closed)}`; }
      return s + '</svg>';
    },
    // simple bar chart / histogram. data: [[label, value]], o: { hist, ylab }
    bars(data, o = {}) {
      const w = 320, h = 200, pad = 32, max = Math.max(...data.map((d) => d[1])) * 1.15 || 1, bw = (w - pad - 10) / data.length;
      let s = `<svg class="vis vis-chart" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg"><line x1="${pad}" y1="${h - 28}" x2="${w - 6}" y2="${h - 28}" stroke="#24304f"/><line x1="${pad}" y1="8" x2="${pad}" y2="${h - 28}" stroke="#24304f"/>`;
      const step = Math.max(1, Math.ceil(max / 5));
      for (let v = 0; v <= max; v += step) { const y = h - 28 - (v / max) * (h - 40); s += `<line x1="${pad - 3}" y1="${y}" x2="${w - 6}" y2="${y}" stroke="#eee"/><text x="${pad - 5}" y="${y + 4}" font-size="10" text-anchor="end">${v}</text>`; }
      data.forEach(([lab, v], i) => { const bh = (v / max) * (h - 40), x = pad + 4 + i * bw; s += `<rect x="${x + (o.hist ? 0 : bw * 0.15)}" y="${h - 28 - bh}" width="${o.hist ? bw : bw * 0.7}" height="${bh}" fill="${COL[o.hist ? 0 : i % COL.length]}" opacity=".85" stroke="#fff"/><text x="${x + bw / 2}" y="${h - 14}" font-size="10" text-anchor="middle">${lab}</text>`; });
      return s + '</svg>';
    },
    // network graph: nodes [[name,x,y]] (0..100), edges [[a,b,weight?, directed?]]
    network(nodes, edges, o = {}) {
      const w = 280, h = 200, X = (x) => 20 + (x / 100) * (w - 40), Y = (y) => 20 + (y / 100) * (h - 40);
      const pos = Object.fromEntries(nodes.map(([n, x, y]) => [n, [X(x), Y(y)]]));
      let s = `<svg class="vis" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="na" markerWidth="9" markerHeight="9" refX="17" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#5b5bd6"/></marker></defs>`;
      edges.forEach(([a, b, wt, dir]) => {
        const [x1, y1] = pos[a], [x2, y2] = pos[b];
        if (a === b) s += `<circle cx="${x1}" cy="${y1 - 16}" r="12" fill="none" stroke="#5b5bd6" stroke-width="2"/>`;
        else s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5b5bd6" stroke-width="2" ${dir || o.directed ? 'marker-end="url(#na)"' : ''}/>`;
        if (wt != null && wt !== '') s += `<rect x="${(x1 + x2) / 2 - 11}" y="${(y1 + y2) / 2 - 9}" width="22" height="16" rx="5" fill="#fff4d6"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 + 3}" font-size="11" font-weight="800" text-anchor="middle">${wt}</text>`;
      });
      nodes.forEach(([n]) => { const [x, y] = pos[n]; s += `<circle cx="${x}" cy="${y}" r="13" fill="#5b5bd6"/><text x="${x}" y="${y + 4}" font-size="12" font-weight="900" fill="#fff" text-anchor="middle">${n}</text>`; });
      return s + '</svg>';
    },
    // circle with chord/angle annotations is drawn per-chapter; generic circle with centre
    circle(o = {}) {
      const w = 200, cx = 100, cy = 100, r = 70;
      const pt = (deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
      let s = `<svg class="vis" viewBox="0 0 ${w} ${w}" width="${w}" xmlns="http://www.w3.org/2000/svg"><circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(91,91,214,.06)" stroke="#5b5bd6" stroke-width="2.5"/>`;
      (o.lines || []).forEach(([a, b, col]) => { const A = a === 'O' ? [cx, cy] : pt(a), B = b === 'O' ? [cx, cy] : pt(b); s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${col || '#24304f'}" stroke-width="2"/>`; });
      (o.pts || []).forEach(([deg, lab]) => { const A = deg === 'O' ? [cx, cy] : pt(deg); const [lx, ly] = deg === 'O' ? [cx + 6, cy + 16] : [cx + (r + 14) * Math.cos((deg * Math.PI) / 180), cy - (r + 14) * Math.sin((deg * Math.PI) / 180)]; s += `<circle cx="${A[0]}" cy="${A[1]}" r="3.5" fill="#ff7a59"/><text x="${lx}" y="${ly + 4}" font-size="13" font-weight="800" text-anchor="middle">${lab}</text>`; });
      (o.texts || []).forEach(([x, y, t, col]) => { s += `<text x="${x}" y="${y}" font-size="12" font-weight="800" fill="${col || '#12a594'}" text-anchor="middle">${t}</text>`; });
      return s + '</svg>';
    },
    // 2D grid with shapes for transformations / coordinates: shapes [{pts:[[x,y]], color, label}]
    grid(o) {
      const { min = -6, max = 6, size = 280 } = o;
      return V.axes({ xmin: min, xmax: max, ymin: min, ymax: max, w: size, h: size, polys: (o.shapes || []).map((sh, i) => ({ pts: sh.pts, fill: sh.fill || ['rgba(91,91,214,.30)', 'rgba(255,122,89,.35)', 'rgba(18,165,148,.30)'][i % 3], stroke: sh.stroke || COL[i % 3] })), pts: o.pts || [], texts: (o.shapes || []).filter((s) => s.label).map((sh) => { const cx = mean(sh.pts.map((p) => p[0])), cy = mean(sh.pts.map((p) => p[1])); return { x: cx, y: cy - 0.2, t: sh.label }; }), segs: o.segs || [] });
    },
  };

  // ---------- registry ----------
  const forms = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  const MM = {
    forms,
    add(form, ch) {
      ch.form = form; ch.key = `${form}-${ch.id}`;
      Object.defineProperty(ch, 'title', { get() { return L(ch.t[0], ch.t[1]); } });
      forms[form].push(ch); forms[form].sort((a, b) => a.no - b.no);
    },
    chapter: (form, id) => (forms[form] || []).find((c) => c.id === id),
    all: () => Object.values(forms).flat(),
  };

  window.ENGINE = { R, fmt, fx, RM, gcd, lcm, frac, mixed, fr, sup, sqrt, coef, poly, N, P, B, isP, factors, toBase, mean, median, quart, round, nm, two, mcq, K, OBJ, near, MINUS };
  window.NT = NT; window.V = V; window.MM = MM;
})();

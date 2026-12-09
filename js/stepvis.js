/* MateMagik — step-by-step visuals with arrows ("how the numbers move").
   window.SV: colAdd, colSub, colMul, longDiv, roundLine, placeChart, timeJumps, unitLadder,
   fracBar, ratioBars, pattern, auto(q). All return inline SVG/HTML strings. */
(function () {
  let uid = 0;
  const C = { ink: '#1d1b4c', soft: '#5a5c86', vio: '#7c5cff', cyan: '#18a9e6', pink: '#ff2d87', ok: '#12a46c', line: '#c9c2f0', fill: '#f1edff' };
  const LL = (a, b) => (window.L ? window.L(a, b) : a);
  const PLACES = () => [LL('sa', 'ones'), LL('puluh', 'tens'), LL('ratus', 'hund.'), LL('ribu', 'thou.'), LL('p.ribu', '10 th.'), LL('r.ribu', '100 th.'), LL('juta', 'mil.')];
  const defs = (id) => `<defs><marker id="ah${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.vio}"/></marker><marker id="ap${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.pink}"/></marker></defs>`;
  const svg = (w, h, body, cls = '') => { const id = ++uid; return `<svg class="sv ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" role="img" font-family="Lexend, Nunito, system-ui, sans-serif">${defs(id)}${body.replace(/#AH/g, `url(#ah${id})`).replace(/#AP/g, `url(#ap${id})`)}</svg>`; };
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.fs || 26}" font-weight="${o.fw || 800}" fill="${o.c || C.ink}"${o.deco ? ` text-decoration="${o.deco}"` : ''}>${s}</text>`;
  const cap = (s) => `<div class="sv-cap">${s}</div>`;
  const wrap = (inner, caption) => `<div class="svbox">${inner}${caption ? cap(caption) : ''}</div>`;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  // ---------- column addition (with carries) ----------
  function colAdd(a, b) {
    const [A, B, dec] = alignDec(a, b), ai = A.split('').map(Number), bi = B.split('').map(Number);
    const n = Math.max(ai.length, bi.length) + 1, cw = 34, x0 = 60, W = x0 + n * cw + 20;
    const da = pad(ai, n), db = pad(bi, n), res = Array(n).fill(0), carry = Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { const s = da[i] + db[i] + carry[i]; res[i] = s % 10; if (i > 0) carry[i - 1] = Math.floor(s / 10); }
    const first = res.findIndex((d, i) => d !== 0 || i >= n - 1 - dec); const lead = (arr, i) => i < Math.min(firstNZ(arr), n - 1 - dec);
    const X = (i) => x0 + i * cw + cw / 2; let body = '';
    body += placeRow(n, dec, X, 18);
    for (let i = 0; i < n; i++) {
      if (carry[i]) {
        body += tx(X(i), 46, '1', { fs: 17, c: C.pink });
        body += `<path d="M${X(i + 1)} 150 C ${X(i + 1) + 2} 110, ${X(i) + 26} 70, ${X(i) + 8} 44" fill="none" stroke="${C.pink}" stroke-width="2" stroke-dasharray="4 3" marker-end="#AP"/>`;
      }
      if (!lead(da, i)) body += tx(X(i), 82, da[i]);
      if (!lead(db, i)) body += tx(X(i), 118, db[i]);
      if (i >= first) body += tx(X(i), 166, res[i], { c: C.ok });
    }
    body += dotCol(dec, n, X, [82, 118, 166]);
    body += tx(x0 - 14, 118, '+', { c: C.vio }) + `<line x1="${x0 - 24}" y1="130" x2="${W - 14}" y2="130" stroke="${C.ink}" stroke-width="2.5"/>`;
    return wrap(svg(W, 180, body), carry.some(Boolean) ? LL('Jumlah 10 atau lebih → tulis digit sa, <b style="color:#ff2d87">bawa 1</b> ke lajur kiri.', 'A total of 10 or more → write the ones digit and <b style="color:#ff2d87">carry 1</b> to the next column on the left.') : LL('Tambah setiap lajur bermula dari <b>sa</b> (kanan).', 'Add each column starting from the <b>ones</b> (right).'));
  }
  // ---------- column subtraction (with borrowing) ----------
  function colSub(a, b) {
    const [A, B, dec] = alignDec(a, b); const n = Math.max(A.length, B.length), cw = 34, x0 = 60, W = x0 + n * cw + 20;
    const top = pad(A.split('').map(Number), n), bot = pad(B.split('').map(Number), n), cur = top.slice(), changed = Array(n).fill(false), got10 = Array(n).fill(false);
    for (let i = n - 1; i >= 0; i--) { if (cur[i] < bot[i]) { cur[i] += 10; got10[i] = true; let j = i - 1; cur[j] -= 1; changed[j] = true; } }
    // a column that went to -1 borrowed itself; normalise for display (shows 9)
    const res = cur.map((v, i) => v - bot[i]);
    const X = (i) => x0 + i * cw + cw / 2; let body = placeRow(n, dec, X, 18);
    const firstTop = firstNZ(top);
    for (let i = 0; i < n; i++) {
      if (i >= Math.min(firstTop, n - 1 - dec)) {
        if (changed[i] || got10[i]) {
          body += tx(X(i), 82, top[i], { c: '#b9b4d6' }) + `<line x1="${X(i) - 9}" y1="86" x2="${X(i) + 9}" y2="62" stroke="${C.pink}" stroke-width="2.5"/>`;
          const shown = cur[i]; body += tx(X(i), 46, shown, { fs: 17, c: C.pink });
        } else body += tx(X(i), 82, top[i]);
      }
      if (i >= Math.min(firstNZ(bot), n - 1 - dec)) body += tx(X(i), 118, bot[i]);
      if (i >= Math.min(firstNZ(res), n - 1 - dec)) body += tx(X(i), 166, res[i], { c: C.ok });
      if (got10[i] && i > 0) body += `<path d="M${X(i - 1) + 6} 34 C ${X(i - 1) + 18} 14, ${X(i) - 6} 14, ${X(i) - 4} 30" fill="none" stroke="${C.vio}" stroke-width="2" marker-end="#AH"/>` + tx((X(i - 1) + X(i)) / 2, 12, '+10', { fs: 12, c: C.vio });
    }
    body += dotCol(dec, n, X, [82, 118, 166]);
    body += tx(x0 - 14, 118, '−', { c: C.vio }) + `<line x1="${x0 - 24}" y1="130" x2="${W - 14}" y2="130" stroke="${C.ink}" stroke-width="2.5"/>`;
    return wrap(svg(W, 180, body.replace(/placeY/g, '')), got10.some(Boolean) ? LL('Digit atas lebih kecil → <b style="color:#7c5cff">pinjam 10</b> dari lajur kiri (digit kiri berkurang 1).', 'Top digit too small → <b style="color:#7c5cff">borrow 10</b> from the column on the left (that digit goes down by 1).') : LL('Tolak setiap lajur bermula dari <b>sa</b> (kanan).', 'Subtract each column starting from the <b>ones</b> (right).'));
  }
  // ---------- column multiplication ----------
  function colMul(a, b) {
    a = Math.round(a); b = Math.round(b); if (b > 99 || a > 999999 || a < 0 || b < 0) return '';
    const As = String(a), cw = 34, x0 = 60;
    if (b < 10) {
      const n = As.length + 1, W = x0 + n * cw + 70, ai = pad(As.split('').map(Number), n), carry = Array(n).fill(0), res = Array(n).fill(0);
      for (let i = n - 1; i >= 0; i--) { const s = ai[i] * b + carry[i]; res[i] = s % 10; if (i > 0) carry[i - 1] = Math.floor(s / 10); }
      const X = (i) => x0 + i * cw + cw / 2; let body = placeRow(n, 0, X, 18);
      const fr = firstNZ(res);
      for (let i = 0; i < n; i++) {
        if (carry[i]) body += tx(X(i), 46, carry[i], { fs: 17, c: C.pink }) + `<path d="M${X(i + 1)} 150 C ${X(i + 1) + 2} 110, ${X(i) + 26} 70, ${X(i) + 8} 44" fill="none" stroke="${C.pink}" stroke-width="2" stroke-dasharray="4 3" marker-end="#AP"/>`;
        if (i >= firstNZ(ai)) body += tx(X(i), 82, ai[i]);
        if (i >= fr) body += tx(X(i), 166, res[i], { c: C.ok });
      }
      body += tx(X(n - 1), 118, b) + tx(x0 - 14, 118, '×', { c: C.vio }) + `<line x1="${x0 - 24}" y1="130" x2="${x0 + n * cw + 6}" y2="130" stroke="${C.ink}" stroke-width="2.5"/>`;
      body += `<path d="M${x0 + n * cw + 14} 112 C ${x0 + n * cw + 50} 100, ${x0 + n * cw + 50} 70, ${x0 + n * cw + 14} 80" fill="none" stroke="${C.vio}" stroke-width="2" marker-end="#AH"/>` + tx(x0 + n * cw + 50, 62, `× ${b}`, { fs: 13, c: C.vio });
      return wrap(svg(W, 180, body), LL(`Darab setiap digit dengan ${b}, mula dari <b>sa</b>. Jika hasil 10 atau lebih, <b style="color:#ff2d87">bawa</b> digit puluh ke lajur kiri.`, `Multiply each digit by ${b}, starting with the <b>ones</b>. If the result is 10 or more, <b style="color:#ff2d87">carry</b> the tens digit to the left.`));
    }
    // 2-digit multiplier: partial products
    const o = b % 10, t = b - o, p1 = a * o, p2 = a * t, tot = a * b, n = String(tot).length + 1, W = x0 + n * cw + 90;
    const X = (i) => x0 + i * cw + cw / 2; const row = (num, y, c) => { const s = String(num), off = n - s.length; return s.split('').map((d, k) => tx(X(off + k), y, d, { c })).join(''); };
    let body = placeRow(n, 0, X, 18) + row(a, 54, C.ink) + row(b, 88, C.ink) + tx(x0 - 14, 88, '×', { c: C.vio }) + `<line x1="${x0 - 24}" y1="100" x2="${x0 + n * cw + 6}" y2="100" stroke="${C.ink}" stroke-width="2.5"/>`;
    body += row(p1, 134, C.cyan) + row(p2, 170, C.vio) + tx(x0 - 14, 170, '+', { c: C.vio }) + `<line x1="${x0 - 24}" y1="182" x2="${x0 + n * cw + 6}" y2="182" stroke="${C.ink}" stroke-width="2.5"/>` + row(tot, 218, C.ok);
    const ax = x0 + n * cw + 14;
    body += `<path d="M${ax} 82 C ${ax + 40} 90, ${ax + 40} 118, ${ax} 128" fill="none" stroke="${C.cyan}" stroke-width="2" marker-end="#AH"/>` + tx(ax + 46, 112, `${a} × ${o}`, { fs: 13, c: C.cyan, a: 'start' });
    body += `<path d="M${ax} 78 C ${ax + 70} 90, ${ax + 70} 150, ${ax} 164" fill="none" stroke="${C.vio}" stroke-width="2" marker-end="#AH"/>` + tx(ax + 74, 152, `${a} × ${t}`, { fs: 13, c: C.vio, a: 'start' });
    return wrap(svg(W + 40, 232, body), LL(`Pecahkan ${b} kepada <b>${t} + ${o}</b>. Darab dengan ${o}, kemudian dengan ${t} (ada sifar di hujung), dan tambah.`, `Split ${b} into <b>${t} + ${o}</b>. Multiply by ${o}, then by ${t} (it ends in zero), then add.`));
  }
  // ---------- long division (bahagi panjang) ----------
  function longDiv(a, b) {
    a = Math.round(a); b = Math.round(b); if (b < 2 || b > 99 || a < b || a > 9999999) return '';
    const D = String(a).split('').map(Number), cw = 32, bw = String(b).length * 18 + 30, x0 = bw + 14, W = x0 + D.length * cw + 120;
    const X = (i) => x0 + i * cw + cw / 2; const steps = []; let cur = 0, started = false, q = '';
    D.forEach((d, i) => { cur = cur * 10 + d; if (!started && cur < b && i < D.length - 1) return; started = true; const qd = Math.floor(cur / b); q += qd; steps.push({ i, cur, prod: qd * b, rem: cur - qd * b, qd }); cur = cur - qd * b; });
    const qStart = steps[0].i; let y = 112, body = '';
    q.split('').forEach((d, k) => { body += tx(X(qStart + k), 40, d, { c: C.ok }); });
    body += `<path d="M${x0 - 6} 50 L${x0 + D.length * cw + 6} 50 M${x0 - 6} 50 C ${x0 + 4} 62, ${x0 + 4} 74, ${x0 - 6} 88" fill="none" stroke="${C.ink}" stroke-width="2.5"/>`;
    body += tx(x0 - 18, 80, b, { a: 'end' }) + D.map((d, i) => tx(X(i), 80, d)).join('');
    steps.forEach((s, k) => {
      const ps = String(s.prod), endI = s.i; ps.split('').forEach((d, j) => { body += tx(X(endI - ps.length + 1 + j), y, d, { c: C.vio, fs: 22 }); });
      body += tx(X(endI - ps.length + 1) - 22, y, '−', { c: C.vio, fs: 20 }) + `<line x1="${X(endI - Math.max(ps.length, String(s.cur).length) + 1) - 16}" y1="${y + 8}" x2="${X(endI) + 16}" y2="${y + 8}" stroke="${C.ink}" stroke-width="2"/>`;
      if (k === 0) body += `<path d="M${X(endI) + 18} ${y - 30} q 30 8 26 26" fill="none" stroke="${C.vio}" stroke-width="1.6" marker-end="#AH"/>` + tx(X(endI) + 52, y - 26, `${s.qd} × ${b}`, { fs: 12, c: C.vio, a: 'start' });
      const rs = String(s.rem); const next = steps[k + 1];
      const ry = y + 34;
      if (next) {
        const shown = String(next.cur); shown.split('').forEach((d, j) => { body += tx(X(next.i - shown.length + 1 + j), ry, d, { fs: 22, c: j === shown.length - 1 ? C.pink : C.ink }); });
        body += `<path d="M${X(next.i)} 88 L${X(next.i)} ${ry - 22}" fill="none" stroke="${C.pink}" stroke-width="2" stroke-dasharray="4 4" marker-end="#AP"/>`;
        y = ry + 34;
      } else {
        rs.split('').forEach((d, j) => { body += tx(X(endI - rs.length + 1 + j), ry, d, { fs: 22, c: C.ok }); });
        if (s.rem) body += tx(X(endI) + 22, ry, LL(`← baki ${s.rem}`, `← remainder ${s.rem}`), { fs: 14, c: C.pink, a: 'start' });
        y = ry;
      }
    });
    return wrap(svg(W, y + 16, body), LL('Bahagi → darab → tolak → <b style="color:#ff2d87">turunkan digit seterusnya</b> (anak panah) → ulang.', 'Divide → multiply → subtract → <b style="color:#ff2d87">bring down the next digit</b> (arrow) → repeat.'));
  }
  // ---------- rounding on a number line ----------
  function roundLine(n, place) {
    const lo = Math.floor(n / place) * place, hi = lo + place, mid = lo + place / 2, up = n >= mid, W = 460, x = (v) => 40 + ((v - lo) / place) * 380;
    let body = `<line x1="30" y1="90" x2="430" y2="90" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`;
    [lo, mid, hi].forEach((v, k) => { body += `<line x1="${x(v)}" y1="${k === 1 ? 82 : 76}" x2="${x(v)}" y2="${k === 1 ? 98 : 104}" stroke="${k === 1 ? C.soft : C.ink}" stroke-width="${k === 1 ? 2 : 3}"/>` + tx(x(v), 126, fmt(v), { fs: k === 1 ? 14 : 18, c: k === 1 ? C.soft : (v === (up ? hi : lo) ? C.ok : C.ink) }); });
    body += tx(x(mid), 144, LL('tengah', 'halfway'), { fs: 11, c: C.soft });
    body += `<circle cx="${x(n)}" cy="90" r="8" fill="${C.pink}"/>` + tx(x(n), 64, fmt(n), { fs: 18, c: C.pink });
    const tgt = up ? hi : lo; body += `<path d="M${x(n)} 50 C ${x(n)} 22, ${x(tgt)} 22, ${x(tgt)} 70" fill="none" stroke="${C.vio}" stroke-width="2.5" marker-end="#AH"/>`;
    return wrap(svg(W, 156, body), LL(`${fmt(n)} lebih dekat dengan <b>${fmt(tgt)}</b>${up ? ' (sudah lepas tengah → bundar naik)' : ' (belum sampai tengah → kekal)'}.`, `${fmt(n)} is closer to <b>${fmt(tgt)}</b>${up ? ' (past halfway → round up)' : ' (before halfway → round down)'}.`));
  }
  // ---------- place value chart ----------
  function placeChart(n, hi) {
    const s = String(n), k = s.length, cw = 62, W = k * cw + 20, P = PLACES();
    let body = '';
    s.split('').forEach((d, i) => {
      const p = k - 1 - i, x = 10 + i * cw, on = hi === i;
      body += `<rect x="${x + 3}" y="8" width="${cw - 6}" height="30" rx="8" fill="${on ? C.vio : C.fill}"/>` + tx(x + cw / 2, 28, P[p] || '', { fs: 12, c: on ? '#fff' : C.soft });
      body += `<rect x="${x + 3}" y="44" width="${cw - 6}" height="50" rx="12" fill="#fff" stroke="${on ? C.vio : C.line}" stroke-width="${on ? 3 : 1.5}"/>` + tx(x + cw / 2, 79, d, { fs: 28, c: on ? C.vio : C.ink });
    });
    if (hi != null) { const p = k - 1 - hi, val = Number(s[hi]) * Math.pow(10, p), x = 10 + hi * cw + cw / 2; body += `<path d="M${x} 98 L${x} 122" stroke="${C.vio}" stroke-width="2.5" marker-end="#AH"/>` + tx(x, 146, `${s[hi]} × ${fmt(Math.pow(10, p))} = ${fmt(val)}`, { fs: 16, c: C.vio, a: hi < k / 2 ? 'start' : 'end' }); }
    return wrap(svg(Math.max(W, 260), hi != null ? 156 : 102, body));
  }
  // ---------- time: jumps on a timeline ----------
  function timeJumps(pts, labels) { // pts: ['8:45','9:00','11:20'] labels: ['15 min','2 j 20 min']
    const n = pts.length, W = 120 * (n - 1) + 120, x = (i) => 60 + i * 120;
    let body = `<line x1="30" y1="96" x2="${W - 30}" y2="96" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`;
    pts.forEach((p, i) => { body += `<circle cx="${x(i)}" cy="96" r="7" fill="${i === 0 || i === n - 1 ? C.pink : C.vio}"/>` + tx(x(i), 128, p, { fs: 17 }); });
    labels.forEach((l, i) => { body += `<path d="M${x(i) + 6} 86 C ${x(i) + 30} 40, ${x(i + 1) - 30} 40, ${x(i + 1) - 6} 84" fill="none" stroke="${C.vio}" stroke-width="2.5" marker-end="#AH"/>` + tx((x(i) + x(i + 1)) / 2, 40, l, { fs: 14, c: C.vio }); });
    return wrap(svg(W, 142, body), LL('Lompat ke <b>jam genap</b> dahulu, kemudian ke masa akhir. Tambah semua lompatan.', 'Jump to the <b>full hour</b> first, then to the end time. Add all the jumps.'));
  }
  // ---------- unit ladder ----------
  function unitLadder(kind) {
    const L4 = { panjang: [['km', '× 1 000', 'm'], ['m', '× 100', 'cm'], ['cm', '× 10', 'mm']], jisim: [['kg', '× 1 000', 'g']], isipadu: [['ℓ', '× 1 000', 'mℓ']], masa: [[LL('jam', 'h'), '× 60', 'min'], ['min', '× 60', LL('saat', 's')]] }[kind] || [];
    const units = [L4[0][0], ...L4.map((r) => r[2])], W = 140 * units.length + 40, x = (i) => 60 + i * 140;
    let body = '';
    units.forEach((u, i) => { body += `<rect x="${x(i) - 38}" y="${44 + i * 18}" width="76" height="44" rx="14" fill="${C.fill}" stroke="${C.vio}" stroke-width="2"/>` + tx(x(i), 74 + i * 18, u, { fs: 20 }); });
    L4.forEach((r, i) => {
      body += `<path d="M${x(i) + 40} ${58 + i * 18} C ${x(i) + 70} ${48 + i * 18}, ${x(i + 1) - 70} ${58 + i * 18}, ${x(i + 1) - 40} ${68 + i * 18}" fill="none" stroke="${C.vio}" stroke-width="2.5" marker-end="#AH"/>` + tx((x(i) + x(i + 1)) / 2, 40 + i * 18, r[1], { fs: 14, c: C.vio });
      body += `<path d="M${x(i + 1) - 40} ${86 + i * 18} C ${x(i + 1) - 70} ${112 + i * 18}, ${x(i) + 70} ${112 + i * 18}, ${x(i) + 40} ${84 + i * 18}" fill="none" stroke="${C.pink}" stroke-width="2" stroke-dasharray="5 4" marker-end="#AP"/>` + tx((x(i) + x(i + 1)) / 2, 124 + i * 18, r[1].replace('×', '÷'), { fs: 14, c: C.pink });
    });
    return wrap(svg(W, 140 + L4.length * 18, body), LL('Unit <b>besar → kecil</b>: darab (anak panah ungu). Unit <b>kecil → besar</b>: bahagi (anak panah merah jambu).', '<b>Big → small</b> unit: multiply (purple arrow). <b>Small → big</b> unit: divide (pink arrow).'));
  }
  // ---------- fraction of an amount (bar model) ----------
  function fracBar(total, num, den) {
    if (den > 12 || total % den) return '';
    const W = 440, bw = 380 / den, each = total / den;
    let body = '';
    for (let i = 0; i < den; i++) body += `<rect x="${30 + i * bw}" y="44" width="${bw - 4}" height="46" rx="10" fill="${i < num ? C.vio : C.fill}" stroke="${C.vio}" stroke-width="2"/>` + tx(30 + i * bw + bw / 2 - 2, 74, fmt(each), { fs: 16, c: i < num ? '#fff' : C.ink });
    body += `<path d="M30 30 L${W - 34} 30" stroke="${C.ink}" stroke-width="2" marker-start="#AH" marker-end="#AH"/>` + tx(W / 2, 22, `${fmt(total)}`, { fs: 16 });
    body += `<path d="M30 104 Q ${30 + (num * bw) / 2} 124, ${30 + num * bw - 4} 104" fill="none" stroke="${C.pink}" stroke-width="2.5"/>` + tx(30 + (num * bw) / 2, 140, `${num} × ${fmt(each)} = ${fmt(num * each)}`, { fs: 16, c: C.pink });
    return wrap(svg(W, 152, body), LL(`Bahagi ${fmt(total)} kepada <b>${den}</b> bahagian sama (${fmt(each)} setiap satu), kemudian ambil <b>${num}</b> bahagian.`, `Split ${fmt(total)} into <b>${den}</b> equal parts (${fmt(each)} each), then take <b>${num}</b> parts.`));
  }
  // ---------- ratio bar model ----------
  function ratioBars(a, b, known, names) {
    const one = known / a, W = 60 + Math.max(a, b) * 64 + 120; let body = '';
    [[a, names[0], '#ff5f7e'], [b, names[1], '#3d8bff']].forEach(([k, nm, col], r) => {
      body += tx(54, 56 + r * 62, nm, { fs: 14, a: 'end', c: col });
      for (let i = 0; i < k; i++) body += `<rect x="${64 + i * 64}" y="${30 + r * 62}" width="58" height="42" rx="10" fill="${col}" opacity=".9"/>` + tx(64 + i * 64 + 29, 58 + r * 62, fmt(one), { fs: 16, c: '#fff' });
      body += tx(64 + k * 64 + 12, 58 + r * 62, `= ${fmt(k * one)}`, { fs: 18, a: 'start', c: col });
    });
    return wrap(svg(W, 160, body), LL(`Setiap kotak = <b>${fmt(one)}</b> (${fmt(known)} ÷ ${a}).`, `Each box = <b>${fmt(one)}</b> (${fmt(known)} ÷ ${a}).`));
  }
  // ---------- number pattern with jump arrows ----------
  function pattern(nums, next) {
    const all = [...nums, next], W = all.length * 86 + 20, x = (i) => 50 + i * 86; let body = '';
    all.forEach((v, i) => { const last = i === all.length - 1; body += `<circle cx="${x(i)}" cy="96" r="28" fill="${last ? C.ok : C.fill}" stroke="${last ? C.ok : C.vio}" stroke-width="2.5"/>` + tx(x(i), 104, last ? '?' : fmt(v), { fs: 20, c: last ? '#fff' : C.ink }); });
    for (let i = 0; i < all.length - 1; i++) { const d = all[i + 1] - all[i]; body += `<path d="M${x(i) + 18} 70 C ${x(i) + 34} 34, ${x(i + 1) - 34} 34, ${x(i + 1) - 18} 68" fill="none" stroke="${i === all.length - 2 ? C.ok : C.vio}" stroke-width="2.5" marker-end="#AH"/>` + tx((x(i) + x(i + 1)) / 2, 32, (d >= 0 ? '+' : '') + d, { fs: 15, c: i === all.length - 2 ? C.ok : C.vio }); }
    return wrap(svg(W, 140, body), LL(`Cari <b>beza</b> antara nombor (anak panah). Ikut pola → nombor seterusnya ialah <b>${fmt(next)}</b>.`, `Find the <b>difference</b> between numbers (arrows). Follow the pattern → the next number is <b>${fmt(next)}</b>.`));
  }

  // ---------- helpers ----------
  function pad(arr, n) { return Array(n - arr.length).fill(0).concat(arr); }
  function firstNZ(arr) { const i = arr.findIndex((d) => d !== 0); return i < 0 ? arr.length - 1 : i; }
  function alignDec(a, b) {
    const sa = String(a), sb = String(b), da = (sa.split('.')[1] || '').length, db = (sb.split('.')[1] || '').length, dec = Math.max(da, db);
    const fx = (s, d) => (s.split('.')[0] + (s.split('.')[1] || '').padEnd(dec, '0')).replace(/^0+(?=\d)/, '');
    return [fx(sa, da), fx(sb, db), dec];
  }
  function placeRow(n, dec, X, y) { const P = PLACES(); let s = ''; for (let i = 0; i < n; i++) { const p = n - 1 - i - dec; if (p >= 0 && P[p]) s += tx(X(i), y, P[p], { fs: 10, fw: 600, c: C.soft }); else if (p < 0) s += tx(X(i), y, ['', LL('p.', 'tth'), LL('pr.', 'hth')][-p] || '', { fs: 10, fw: 600, c: C.soft }); } return s; }
  function dotCol(dec, n, X, ys) { if (!dec) return ''; const x = (X(n - dec - 1) + X(n - dec)) / 2; return ys.map((y) => `<circle cx="${x}" cy="${y - 2}" r="3.2" fill="${C.ink}"/>`).join(''); }
  const num = (s) => Number(String(s).replace(/[ ,]/g, ''));

  // ---------- auto: pick a visual for a generated question ----------
  function auto(q) {
    try {
      const text = (q.q || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
      if (q.gen === 'bundar') {
        const m = text.match(/(\d[\d ]*\d|\d)\s+(?:kepada|to the nearest)\s+([a-z ]+?)\s*(?:terdekat|\.|\?|$)/i);
        if (m) { const n = num(m[1]), w = m[2].toLowerCase().trim(); const pl = /juta|million/.test(w) ? 1e6 : /ratus ribu|hundred thousand/.test(w) ? 1e5 : /puluh ribu|ten thousand/.test(w) ? 1e4 : /ribu|thousand/.test(w) ? 1e3 : /ratus|hundred/.test(w) ? 100 : /puluh|ten/.test(w) ? 10 : 0; if (pl && n < pl * 1000) return roundLine(n, pl); }
      }
      const N = '(\\d{1,3}(?: \\d{3})*(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
      const re = new RegExp(`(?:RM\\s?)?${N}\\s*([+−\\-×x÷])\\s*(?:RM\\s?)?${N}\\s*=`);
      let m = text.match(re);
      if (!m && q.steps) for (const st of q.steps) { const s2 = String(st).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); m = s2.match(re); if (m) break; }
      if (!m) return '';
      const a = num(m[1]), op = m[2], b = num(m[3]); const isInt = Number.isInteger(a) && Number.isInteger(b);
      if (op === '+' && a < 1e7 && b < 1e7 && (a >= 10 || b >= 10)) return colAdd(m[1].replace(/ /g, ''), m[3].replace(/ /g, ''));
      if ((op === '−' || op === '-') && a >= b && a >= 10) return colSub(m[1].replace(/ /g, ''), m[3].replace(/ /g, ''));
      if ((op === '×' || op === 'x') && isInt && a >= 10 && b >= 2) return colMul(Math.max(a, b) === a || b > 99 ? a : b, Math.max(a, b) === a || b > 99 ? b : a);
      if (op === '÷' && isInt && a >= 10) return longDiv(a, b);
    } catch (e) { /* no visual */ }
    return '';
  }

  window.SV = { colAdd, colSub, colMul, longDiv, roundLine, placeChart, timeJumps, unitLadder, fracBar, ratioBars, pattern, auto };
})();

/* Visual helpers: return inline SVG strings (print-friendly, no external assets) */
(function () {
  const C = ['#ff7a59', '#4c9aff', '#36b37e', '#ffab00', '#6554c0', '#00b8d9', '#ff5d8f', '#8bc34a'];
  const f1 = (n) => Math.round(n * 10) / 10;

  const V = {
    colors: C,

    clock(h, m) {
      const cx = 60, cy = 60;
      let marks = '';
      for (let i = 0; i < 60; i++) {
        const a = (i * Math.PI) / 30, r1 = i % 5 ? 52 : 48;
        marks += `<line x1="${f1(cx + r1 * Math.sin(a))}" y1="${f1(cy - r1 * Math.cos(a))}" x2="${f1(cx + 55 * Math.sin(a))}" y2="${f1(cy - 55 * Math.cos(a))}" stroke="#8892a6" stroke-width="${i % 5 ? 1 : 2.2}"/>`;
      }
      let nums = '';
      for (let i = 1; i <= 12; i++) {
        const a = (i * Math.PI) / 6;
        nums += `<text x="${f1(cx + 39 * Math.sin(a))}" y="${f1(cy - 39 * Math.cos(a) + 5)}" text-anchor="middle" font-size="13" font-weight="800" fill="#24304f">${i}</text>`;
      }
      const ma = (m * Math.PI) / 30, ha = (((h % 12) + m / 60) * Math.PI) / 6;
      return `<svg viewBox="0 0 120 120" class="vis vis-clock" role="img" aria-label="jam">
        <circle cx="60" cy="60" r="57" fill="#fffdf6" stroke="#24304f" stroke-width="4"/>${marks}${nums}
        <line x1="60" y1="60" x2="${f1(60 + 27 * Math.sin(ha))}" y2="${f1(60 - 27 * Math.cos(ha))}" stroke="#e4572e" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="60" y1="60" x2="${f1(60 + 44 * Math.sin(ma))}" y2="${f1(60 - 44 * Math.cos(ma))}" stroke="#24304f" stroke-width="3" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="4" fill="#24304f"/></svg>`;
    },

    pie(n, d, color = '#ff7a59') {
      const cx = 60, cy = 60, r = 52;
      if (d === 1) return `<svg viewBox="0 0 120 120" class="vis"><circle cx="60" cy="60" r="52" fill="${n ? color : '#fff'}" stroke="#24304f" stroke-width="2.5"/></svg>`;
      let s = '';
      for (let i = 0; i < d; i++) {
        const a0 = (i / d) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
        const x0 = f1(cx + r * Math.cos(a0)), y0 = f1(cy + r * Math.sin(a0)), x1 = f1(cx + r * Math.cos(a1)), y1 = f1(cy + r * Math.sin(a1));
        s += `<path d="M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${1 / d > 0.5 ? 1 : 0} 1 ${x1} ${y1} Z" fill="${i < n ? color : '#fff'}" stroke="#24304f" stroke-width="2"/>`;
      }
      return `<svg viewBox="0 0 120 120" class="vis" role="img" aria-label="pecahan">${s}</svg>`;
    },

    fracBar(n, d, color = '#4c9aff') {
      const w = 220 / d;
      let s = '';
      for (let i = 0; i < d; i++) s += `<rect x="${f1(10 + i * w)}" y="10" width="${f1(w)}" height="44" fill="${i < n ? color : '#fff'}" stroke="#24304f" stroke-width="2"/>`;
      return `<svg viewBox="0 0 240 64" class="vis vis-wide" role="img" aria-label="pecahan">${s}</svg>`;
    },

    polygon(sides, color = '#36b37e') {
      if (sides === 0) return `<svg viewBox="0 0 120 120" class="vis"><circle cx="60" cy="60" r="48" fill="${color}" fill-opacity=".35" stroke="#24304f" stroke-width="3"/></svg>`;
      if (sides === 'rect') return `<svg viewBox="0 0 160 120" class="vis"><rect x="12" y="28" width="136" height="64" fill="${color}" fill-opacity=".35" stroke="#24304f" stroke-width="3"/></svg>`;
      const pts = [];
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * 2 * Math.PI - Math.PI / 2 + (sides === 4 ? Math.PI / 4 : 0);
        pts.push(`${f1(60 + 50 * Math.cos(a))},${f1(64 + 50 * Math.sin(a))}`);
      }
      return `<svg viewBox="0 0 120 120" class="vis" role="img" aria-label="bentuk"><polygon points="${pts.join(' ')}" fill="${color}" fill-opacity=".35" stroke="#24304f" stroke-width="3" stroke-linejoin="round"/></svg>`;
    },

    rectDims(w, h, unit = 'cm', label = '') {
      const W = 170, H = Math.max(50, Math.min(110, (h / w) * 170));
      return `<svg viewBox="0 0 260 ${H + 50}" class="vis vis-wide" role="img">
        <rect x="30" y="15" width="${W}" height="${f1(H)}" fill="#4c9aff" fill-opacity=".18" stroke="#24304f" stroke-width="2.5"/>
        <text x="${30 + W / 2}" y="${f1(H + 38)}" text-anchor="middle" font-size="14" font-weight="700" fill="#24304f">${w} ${unit}</text>
        <text x="${W + 36}" y="${f1(15 + H / 2 + 5)}" font-size="14" font-weight="700" fill="#24304f">${h} ${unit}</text>
        ${label ? `<text x="${30 + W / 2}" y="${f1(15 + H / 2 + 5)}" text-anchor="middle" font-size="14" fill="#24304f">${label}</text>` : ''}</svg>`;
    },

    triangleDims(base, height, unit = 'cm') {
      return `<svg viewBox="0 0 230 150" class="vis vis-wide" role="img">
        <polygon points="25,120 205,120 140,20" fill="#ffab00" fill-opacity=".25" stroke="#24304f" stroke-width="2.5"/>
        <line x1="140" y1="20" x2="140" y2="120" stroke="#24304f" stroke-dasharray="5 4"/>
        <rect x="140" y="110" width="10" height="10" fill="none" stroke="#24304f"/>
        <text x="115" y="142" text-anchor="middle" font-size="14" font-weight="700" fill="#24304f">${base} ${unit}</text>
        <text x="146" y="75" font-size="14" font-weight="700" fill="#24304f">${height} ${unit}</text></svg>`;
    },

    cuboid(l, w, h, unit = 'cm') {
      return `<svg viewBox="0 0 240 160" class="vis vis-wide" role="img">
        <polygon points="40,60 150,60 150,135 40,135" fill="#6554c0" fill-opacity=".18" stroke="#24304f" stroke-width="2.5"/>
        <polygon points="40,60 80,25 190,25 150,60" fill="#6554c0" fill-opacity=".30" stroke="#24304f" stroke-width="2.5"/>
        <polygon points="150,60 190,25 190,100 150,135" fill="#6554c0" fill-opacity=".42" stroke="#24304f" stroke-width="2.5"/>
        <text x="95" y="153" text-anchor="middle" font-size="14" font-weight="700" fill="#24304f">${l} ${unit}</text>
        <text x="196" y="72" font-size="14" font-weight="700" fill="#24304f">${h} ${unit}</text>
        <text x="182" y="128" font-size="14" font-weight="700" fill="#24304f" transform="rotate(-42 182 128)">${w} ${unit}</text></svg>`;
    },

    solid(type) {
      const st = 'stroke="#24304f" stroke-width="2.5" stroke-linejoin="round"';
      const fill = 'fill="#00b8d9" fill-opacity=".25"';
      const m = {
        kubus: `<polygon points="25,45 85,45 85,105 25,105" ${fill} ${st}/><polygon points="25,45 50,20 110,20 85,45" ${fill} ${st}/><polygon points="85,45 110,20 110,80 85,105" ${fill} ${st}/>`,
        kuboid: `<polygon points="10,55 95,55 95,105 10,105" ${fill} ${st}/><polygon points="10,55 35,30 120,30 95,55" ${fill} ${st}/><polygon points="95,55 120,30 120,80 95,105" ${fill} ${st}/>`,
        silinder: `<path d="M25 30 V95 A35 12 0 0 0 95 95 V30" ${fill} ${st}/><ellipse cx="60" cy="30" rx="35" ry="12" ${fill} ${st}/>`,
        kon: `<path d="M60 12 L25 95 A35 12 0 0 0 95 95 Z" ${fill} ${st}/><path d="M25 95 A35 12 0 0 1 95 95" fill="none" stroke="#24304f" stroke-dasharray="4 4"/>`,
        sfera: `<circle cx="60" cy="60" r="45" ${fill} ${st}/><ellipse cx="60" cy="60" rx="45" ry="13" fill="none" stroke="#24304f" stroke-dasharray="4 4"/>`,
        piramid: `<polygon points="15,95 80,95 60,15" ${fill} ${st}/><polygon points="80,95 108,75 60,15" ${fill} ${st}/><path d="M15 95 L43 75 L108 75" fill="none" stroke="#24304f" stroke-dasharray="4 4"/><line x1="43" y1="75" x2="60" y2="15" stroke="#24304f" stroke-dasharray="4 4"/>`,
      };
      return `<svg viewBox="0 0 120 120" class="vis" role="img" aria-label="${type}">${m[type]}</svg>`;
    },

    angle(deg) {
      const r = 80, a = (deg * Math.PI) / 180;
      const x = f1(30 + r * Math.cos(a)), y = f1(100 - r * Math.sin(a));
      const ax = f1(30 + 25 * Math.cos(a)), ay = f1(100 - 25 * Math.sin(a));
      const arc = deg === 90 ? `<rect x="30" y="82" width="18" height="18" fill="none" stroke="#e4572e" stroke-width="2"/>` : `<path d="M55 100 A25 25 0 ${deg > 180 ? 1 : 0} 0 ${ax} ${ay}" fill="none" stroke="#e4572e" stroke-width="2.5"/>`;
      return `<svg viewBox="0 0 ${deg > 90 ? 160 : 130} 110" class="vis" role="img" aria-label="sudut">${deg > 90 ? '' : ''}
        <g transform="translate(${deg > 90 ? 40 : 0},0)"><line x1="30" y1="100" x2="115" y2="100" stroke="#24304f" stroke-width="3" stroke-linecap="round"/>
        <line x1="30" y1="100" x2="${x}" y2="${y}" stroke="#24304f" stroke-width="3" stroke-linecap="round"/>${arc}</g></svg>`;
    },

    triangleAngles(a, b, showC = '?') {
      return `<svg viewBox="0 0 240 150" class="vis vis-wide" role="img">
        <polygon points="20,130 220,130 90,20" fill="#ff5d8f" fill-opacity=".15" stroke="#24304f" stroke-width="2.5"/>
        <text x="40" y="122" font-size="14" font-weight="700" fill="#24304f">${a}°</text>
        <text x="180" y="122" font-size="14" font-weight="700" fill="#24304f">${b}°</text>
        <text x="80" y="48" font-size="15" font-weight="800" fill="#e4572e">${showC}</text></svg>`;
    },

    grid(points, size = 6) {
      const s = 26, o = 30;
      let g = '';
      for (let i = 0; i <= size; i++) {
        g += `<line x1="${o + i * s}" y1="${o}" x2="${o + i * s}" y2="${o + size * s}" stroke="#d5dbe8"/>`;
        g += `<line x1="${o}" y1="${o + i * s}" x2="${o + size * s}" y2="${o + i * s}" stroke="#d5dbe8"/>`;
        g += `<text x="${o + i * s}" y="${o + size * s + 16}" text-anchor="middle" font-size="11" fill="#55607a">${i}</text>`;
        g += `<text x="${o - 10}" y="${o + (size - i) * s + 4}" text-anchor="middle" font-size="11" fill="#55607a">${i}</text>`;
      }
      g += `<line x1="${o}" y1="${o + size * s}" x2="${o + size * s + 8}" y2="${o + size * s}" stroke="#24304f" stroke-width="2"/><line x1="${o}" y1="${o + size * s}" x2="${o}" y2="${o - 8}" stroke="#24304f" stroke-width="2"/>`;
      points.forEach((p, i) => {
        const x = o + p.x * s, y = o + (size - p.y) * s;
        g += `<circle cx="${x}" cy="${y}" r="5" fill="${C[i % C.length]}"/><text x="${x + 7}" y="${y - 6}" font-size="13" font-weight="800" fill="#24304f">${p.l}</text>`;
      });
      const W = o * 2 + size * s;
      return `<svg viewBox="0 0 ${W} ${W}" class="vis vis-grid" role="img" aria-label="koordinat">${g}</svg>`;
    },

    bar(labels, values, title = '', unit = '') {
      const max = Math.max(...values), step = niceStep(max), top = Math.ceil(max / step) * step;
      const H = 140, W = 300, ox = 40, oy = 160, bw = Math.min(46, (W - 30) / labels.length - 12);
      let g = '';
      for (let v = 0; v <= top; v += step) {
        const y = oy - (v / top) * H;
        g += `<line x1="${ox}" y1="${f1(y)}" x2="${ox + W - 20}" y2="${f1(y)}" stroke="#e3e7ef"/><text x="${ox - 6}" y="${f1(y + 4)}" text-anchor="end" font-size="10" fill="#55607a">${v}</text>`;
      }
      labels.forEach((l, i) => {
        const x = ox + 14 + i * ((W - 30) / labels.length), h = (values[i] / top) * H;
        g += `<rect x="${f1(x)}" y="${f1(oy - h)}" width="${f1(bw)}" height="${f1(h)}" rx="4" fill="${C[i % C.length]}"/>`;
        g += `<text x="${f1(x + bw / 2)}" y="${oy + 15}" text-anchor="middle" font-size="11" font-weight="700" fill="#24304f">${l}</text>`;
      });
      g += `<line x1="${ox}" y1="${oy}" x2="${ox + W - 20}" y2="${oy}" stroke="#24304f" stroke-width="2"/><line x1="${ox}" y1="${oy}" x2="${ox}" y2="10" stroke="#24304f" stroke-width="2"/>`;
      return `<svg viewBox="0 0 ${W + 30} 185" class="vis vis-wide vis-chart" role="img" aria-label="carta palang">${title ? `<text x="${(W + 30) / 2}" y="10" text-anchor="middle" font-size="11" font-weight="700" fill="#24304f">${title}</text>` : ''}${g}${unit ? `<text x="6" y="10" font-size="10" fill="#55607a">${unit}</text>` : ''}</svg>`;
    },

    pictograph(rows, emoji, per = 1) {
      return `<table class="picto">${rows.map((r) => `<tr><th>${r.label}</th><td>${emoji.repeat(Math.round(r.count / per))}</td></tr>`).join('')}</table><div class="picto-key">${emoji} ${window.L('mewakili', 'represents')} ${per}</div>`;
    },

    lengthBars(items, unitLabel = 'unit') {
      const s = 22;
      let g = '';
      items.forEach((it, i) => {
        const y = 12 + i * 34;
        g += `<text x="6" y="${y + 17}" font-size="14" font-weight="800" fill="#24304f">${it.label}</text>`;
        g += `<rect x="30" y="${y}" width="${it.len * s}" height="22" rx="11" fill="${C[i % C.length]}"/>`;
      });
      let ticks = '';
      const maxLen = Math.max(...items.map((i) => i.len));
      for (let i = 0; i <= maxLen; i++) ticks += `<line x1="${30 + i * s}" y1="6" x2="${30 + i * s}" y2="${items.length * 34 + 10}" stroke="#e3e7ef"/>`;
      return `<svg viewBox="0 0 ${40 + maxLen * s} ${items.length * 34 + 16}" class="vis vis-wide" role="img">${ticks}${g}</svg>`;
    },

    coins(list) {
      // list of values in sen (5,10,20,50) or ringgit notes as 'RM1','RM5','RM10'
      const col = { 5: '#c9ced8', 10: '#c9ced8', 20: '#c9ced8', 50: '#e8c66a', RM1: '#4c9aff', RM5: '#36b37e', RM10: '#ff5d8f', RM20: '#ffab00', RM50: '#00b8d9' };
      let x = 8, g = '';
      list.forEach((c) => {
        if (typeof c === 'number') {
          const r = { 5: 14, 10: 16, 20: 19, 50: 22 }[c];
          g += `<circle cx="${x + r}" cy="34" r="${r}" fill="${col[c]}" stroke="#7a8394" stroke-width="2"/><text x="${x + r}" y="38" text-anchor="middle" font-size="${r > 16 ? 11 : 9}" font-weight="800" fill="#24304f">${c}</text>`;
          x += r * 2 + 6;
        } else {
          g += `<rect x="${x}" y="14" width="64" height="40" rx="5" fill="${col[c]}" fill-opacity=".75" stroke="#24304f" stroke-width="1.5"/><text x="${x + 32}" y="39" text-anchor="middle" font-size="13" font-weight="800" fill="#24304f">${c}</text>`;
          x += 70;
        }
      });
      return `<svg viewBox="0 0 ${x + 4} 68" class="vis vis-wide" role="img" aria-label="wang">${g}</svg>`;
    },

    numberLine(start, step, count, marks = {}) {
      const w = 36;
      let g = `<line x1="10" y1="30" x2="${20 + (count - 1) * w + 10}" y2="30" stroke="#24304f" stroke-width="2"/>`;
      for (let i = 0; i < count; i++) {
        const x = 20 + i * w, v = start + i * step;
        g += `<line x1="${x}" y1="24" x2="${x}" y2="36" stroke="#24304f" stroke-width="2"/><text x="${x}" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="${marks[i] ? '#e4572e' : '#24304f'}">${marks[i] || v}</text>`;
      }
      return `<svg viewBox="0 0 ${40 + (count - 1) * w} 62" class="vis vis-wide">${g}</svg>`;
    },

    circleParts(r) {
      return `<svg viewBox="0 0 140 130" class="vis" role="img"><circle cx="65" cy="65" r="55" fill="#4c9aff" fill-opacity=".12" stroke="#24304f" stroke-width="2.5"/><circle cx="65" cy="65" r="3.5" fill="#24304f"/><line x1="65" y1="65" x2="120" y2="65" stroke="#e4572e" stroke-width="2.5"/><text x="80" y="58" font-size="13" font-weight="800" fill="#e4572e">${r}</text><text x="52" y="82" font-size="11" fill="#24304f">O</text></svg>`;
    },

    pieChart(parts) {
      // parts: [{label, pct}]
      let a0 = -Math.PI / 2, g = '';
      parts.forEach((p, i) => {
        const a1 = a0 + (p.pct / 100) * 2 * Math.PI;
        const x0 = f1(70 + 55 * Math.cos(a0)), y0 = f1(70 + 55 * Math.sin(a0)), x1 = f1(70 + 55 * Math.cos(a1)), y1 = f1(70 + 55 * Math.sin(a1));
        g += `<path d="M70 70 L${x0} ${y0} A55 55 0 ${p.pct > 50 ? 1 : 0} 1 ${x1} ${y1} Z" fill="${C[i % C.length]}" stroke="#fff" stroke-width="2"/>`;
        const am = (a0 + a1) / 2;
        g += `<text x="${f1(70 + 34 * Math.cos(am))}" y="${f1(70 + 34 * Math.sin(am) + 4)}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${p.pct}%</text>`;
        a0 = a1;
      });
      const legend = parts.map((p, i) => `<rect x="150" y="${20 + i * 20}" width="12" height="12" rx="2" fill="${C[i % C.length]}"/><text x="168" y="${30 + i * 20}" font-size="12" fill="#24304f">${p.label}</text>`).join('');
      return `<svg viewBox="0 0 260 140" class="vis vis-wide" role="img" aria-label="carta pai">${g}${legend}</svg>`;
    },
  };

  function niceStep(max) {
    if (max <= 10) return 2;
    if (max <= 20) return 5;
    if (max <= 50) return 10;
    if (max <= 100) return 20;
    if (max <= 200) return 50;
    return Math.pow(10, Math.floor(Math.log10(max)));
  }

  window.V = V;
})();

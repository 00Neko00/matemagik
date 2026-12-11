/* MateMagik — ⚔️ Duel Keluarga: two players on ONE phone/tablet (parent vs child, siblings, friends).
   Phone: lay it flat between you — the top half is turned around for the player opposite.
   Tablet/computer (wide screen): side by side. First correct tap wins the round. Works offline. */
(function () {
  const L = (a, b) => window.L(a, b);
  const M = () => window.MM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SH = ['▲', '◆', '●', '■'];
  let G = null;
  const snd = (k) => { try { window.SFX && window.SFX[k] && window.SFX[k](); } catch (e) { /* */ } };

  function newQ() {
    const C = window.CURRICULUM, t = G.t, ids = G.u ? [G.u] : C[t].units.filter((u) => u.id !== 'kbat').map((u) => u.id);
    for (let k = 0; k < 40; k++) {
      const u = M().unitOf(t, ids[Math.floor(Math.random() * ids.length)]);
      const q = u && M().genOne(t, u, 'nokbat', false);
      if (q && q.choices && q.choices.length >= 2 && q.choices.length <= 4) return { html: q.q, ch: q.choices.map((c) => M().math(String(c))), ans: q.choices.indexOf(q.answer) };
    }
    return null;
  }
  function setup(params) {
    const S = M().S, t = +(params.get('t') || (S.p && S.p.tahun) || 3), C = window.CURRICULUM;
    const kid = (S.p && S.p.name) || L('Pemain 2', 'Player 2');
    return M().shell(`<h2 class="page-t">⚔️ ${L('Duel Keluarga', 'Family Duel')}</h2>
      <p class="lead">${L('Dua pemain, <b>satu telefon atau tablet</b>. Soalan sama — siapa tekan jawapan betul dahulu, dia dapat mata! Sesuai untuk ibu bapa vs anak, adik-beradik atau kawan.', 'Two players, <b>one phone or tablet</b>. Same question — whoever taps the right answer first scores! Great for parent vs child, siblings or friends.')}</p>
      <a class="duelbtn two" style="display:block;margin:0 0 14px" href="#/duel2?t=${t}">🌐 <b>${L('Nak main di telefon masing-masing? Battle Online', 'Want to play on separate phones? Online Battle')}</b><small>${L('Satu buat bilik & dapat kod, seorang lagi taip kod di telefonnya', 'One makes a room & gets a code, the other types the code on their phone')}</small></a>
      <form id="duelForm" class="card duelform">
        <div class="duelnames"><label>🔵 ${L('Pemain 1', 'Player 1')}<input name="a" maxlength="14" value="${esc(S.duelA || L('Ibu/Ayah', 'Mum/Dad'))}"></label><span class="vs">VS</span><label>🟠 ${L('Pemain 2', 'Player 2')}<input name="b" maxlength="14" value="${esc(S.duelB || kid)}"></label></div>
        <div class="lv-row"><label>${L('Tahun soalan', 'Question year')}<select name="t" onchange="location.hash='#/duel?t='+this.value">${[1, 2, 3, 4, 5, 6].map((y) => `<option value="${y}" ${y === t ? 'selected' : ''}>${L('Tahun', 'Year')} ${y}</option>`).join('')}</select></label>
          <label>${L('Topik', 'Topic')}<select name="u"><option value="">🔀 ${L('Semua topik', 'All topics')}</option>${C[t].units.filter((u) => u.id !== 'kbat').map((u) => `<option value="${u.id}">${u.icon} ${esc(u.title)}</option>`).join('')}</select></label>
          <label>${L('Pusingan', 'Rounds')}<select name="n">${[5, 10, 15].map((n) => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
        <label class="check"><input type="checkbox" name="handi" ${S.duelHandi ? 'checked' : ''}> 🧒 ${L('Bantu pemain kecil: Pemain 1 hanya boleh tekan selepas 3 saat', 'Help the younger player: Player 1 can only tap after 3 seconds')}</label>
        <button class="btn primary big" type="submit">⚔️ ${L('Mula duel!', 'Start the duel!')}</button>
        <p class="fine">📱 ${L('Telefon: letak rata di atas meja antara kamu berdua. 💻 Tablet/komputer: duduk sebelah-menyebelah.', 'Phone: lay it flat on the table between you. 💻 Tablet/computer: sit side by side.')}</p>
      </form>`, '#/main');
  }
  function half(side) {
    const q = G.q, p = G[side], other = side === 'a' ? G.b : G.a, lockedOut = G.lock[side] || (side === 'a' && G.handiUntil && Date.now() < G.handiUntil);
    let body;
    if (G.over) {
      const win = G.a.s === G.b.s ? null : (G.a.s > G.b.s ? 'a' : 'b');
      body = `<div class="dmsg">${win === side ? '🏆' : win ? '👏' : '🤝'}<b>${win === side ? L('Kamu menang!', 'You win!') : win ? L('Hebat, cuba lagi!', 'Great try — again?') : L('Seri!', 'A draw!')}</b><small>${p.s} – ${other.s}</small></div>`;
    } else if (G.res) {
      const r = G.res; body = `<div class="dmsg">${r.w === side ? '✅' : r.w ? '⏱️' : '😮'}<b>${r.w === side ? L('Mata untuk kamu!', 'Point to you!') : r.w ? L(`${esc(G[r.w].n)} lebih pantas`, `${esc(G[r.w].n)} was faster`) : L('Tiada siapa betul', 'Nobody got it')}</b><small>${L('Jawapan', 'Answer')}: ${q.ch[q.ans]}</small></div>`;
    } else {
      body = `<div class="dq">${q.html}</div><div class="dch">${q.ch.map((c, j) => `<button class="lv-ch c${j}" data-act="duel" data-p="${side}" data-c="${j}" ${lockedOut ? 'disabled' : ''}><span>${SH[j]}</span><b>${c}</b></button>`).join('')}</div>${G.lock[side] ? `<p class="dlock">❌ ${L('Salah — tunggu pusingan seterusnya', 'Wrong — wait for the next round')}</p>` : lockedOut ? `<p class="dlock">⏳ ${L('Tunggu sekejap…', 'Wait a moment…')}</p>` : ''}`;
    }
    return `<div class="dhalf ${side}"><div class="dhead"><span>${side === 'a' ? '🔵' : '🟠'} <b>${esc(p.n)}</b></span><span class="dscore">${p.s}</span><span>${L('Pusingan', 'Round')} ${Math.min(G.i + 1, G.n)}/${G.n}</span></div>${body}</div>`;
  }
  function play() {
    if (!G) { location.hash = '#/duel'; return ''; }
    return `<div class="duel">${half('a')}<div class="dmid">${G.over ? `<button class="btn primary" data-act="duelagain">🔁 ${L('Lagi!', 'Again!')}</button><a class="btn" href="#/duel" data-act="duelquit">⚙️ ${L('Tukar', 'Change')}</a><a class="btn ghost" href="#/" data-act="duelquit">🏠</a>` : `<a class="btn ghost sm" href="#/duel" data-act="duelquit">✕</a><b>⚔️</b>`}</div>${half('b')}</div>`;
  }
  function start(cfg) {
    G = { ...cfg, i: 0, a: { n: cfg.a, s: 0 }, b: { n: cfg.b, s: 0 }, lock: {}, res: null, over: false };
    next(true);
  }
  function next(first) {
    if (!first) G.i++;
    if (G.i >= G.n) { G.over = true; snd('win'); M().confetti(); const S = M().S; if (S.p) { S.p.xp = (S.p.xp || 0) + 10 + Math.max(G.a.s, G.b.s) * 2; try { M().save(S.p); } catch (x) { /* */ } } return redraw(); }
    G.q = newQ(); G.lock = {}; G.res = null; G.handiUntil = G.handi ? Date.now() + 3000 : 0;
    if (G.handi) setTimeout(() => { if (G && !G.res) redraw(); }, 3050);
    redraw();
  }
  function tap(side, c) {
    if (!G || G.res || G.over || G.lock[side]) return;
    if (side === 'a' && G.handiUntil && Date.now() < G.handiUntil) return;
    if (c === G.q.ans) { G[side].s++; G.res = { w: side }; snd('correct'); }
    else { G.lock[side] = true; snd('wrong'); if (G.lock.a && G.lock.b) G.res = { w: null }; }
    redraw();
    if (G.res) setTimeout(() => next(), 1900);
  }
  function redraw() { if (/^#\/duel\/main/.test(location.hash)) M().render(); }

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'duelForm') return; e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target)), S = M().S;
    S.duelA = d.a.trim() || 'P1'; S.duelB = d.b.trim() || 'P2'; S.duelHandi = !!d.handi;
    S.duelCfg = { a: S.duelA, b: S.duelB, t: +d.t, u: d.u || '', n: +d.n, handi: !!d.handi };
    location.hash = '#/duel/main'; start(S.duelCfg);
  }, true);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act^="duel"]'); if (!b) return;
    const a = b.dataset.act; if (a === 'duel' || a === 'duelagain') e.stopPropagation();
    if (a === 'duel') { e.preventDefault(); tap(b.dataset.p, +b.dataset.c); }
    if (a === 'duelagain') { e.preventDefault(); start(M().S.duelCfg); }
    if (a === 'duelquit') { G = null; }
  }, true);

  window.DUEL = { view: (parts, params) => (parts[1] === 'main' ? play() : setup(params)) };
})();

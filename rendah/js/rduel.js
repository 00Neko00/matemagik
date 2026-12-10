/* MateMagik — 📲 Duel 2 Peranti: parent and child (or friends) each on their OWN device, same questions, live scores.
   One player makes a room and gets a 6-letter code; the other types the code. Both need to be logged in
   (a child's login ID works). Each answers at their own pace; the other's score and progress update live.
   Highest score wins; on a draw the one who finished first wins.
   Firestore: duels/{code} (questions + who is playing) and duels/{code}/p/{uid} (each player's progress). */
(function () {
  const L = (a, b) => window.L(a, b);
  const M = () => window.MM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SH = ['▲', '◆', '●', '■'];
  const snd = (k) => { try { window.SFX && window.SFX[k] && window.SFX[k](); } catch (e) { /* */ } };
  const CODE_CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  // R: the room I'm in. d = room doc, ps = players' progress, me = my progress this round
  let R = null, offs = [];
  const sync = () => window.Sync;
  const myUid = () => sync() && sync().user && sync().user.uid;
  const myName = () => {
    const S = M().S, a = sync().acct || {}; if (S.p && S.p.name) return S.p.name;
    let w = ''; try { w = localStorage.getItem('mm_who_' + myUid()) || a.ptype || ''; } catch (e) { /* */ }
    return w === 'ayah' ? L('Ayah', 'Dad') : w === 'ibu' ? L('Ibu', 'Mum') : a.name || L('Pemain', 'Player');
  };
  const room = (c) => sync().db.collection('duels').doc(c);
  const redraw = () => { if (/^#\/duel2/.test(location.hash)) M().render(); };

  function makeQs(t, u, n) {
    const C = window.CURRICULUM, ids = u ? [u] : C[t].units.filter((x) => x.id !== 'kbat').map((x) => x.id), out = [];
    for (let k = 0; out.length < n && k < n * 40; k++) {
      const un = M().unitOf(t, ids[Math.floor(Math.random() * ids.length)]);
      const q = un && M().genOne(t, un, 'nokbat', false);
      if (q && q.choices && q.choices.length >= 2 && q.choices.length <= 4 && q.choices.indexOf(q.answer) >= 0) out.push({ h: String(q.q), ch: q.choices.map((c) => M().math(String(c))), a: q.choices.indexOf(q.answer) });
    }
    return out;
  }
  function stop() { offs.forEach((f) => { try { f(); } catch (e) { /* */ } }); offs = []; }
  function listen(code) {
    stop();
    offs.push(room(code).onSnapshot((s) => {
      if (!R || R.code !== code) return;
      if (!s.exists) { R.gone = true; redraw(); return; }
      const d = s.data();
      R.d = d;
      if (d.state === 'play' && R.playRound !== d.round) { R.playRound = d.round; R.me = { i: 0, s: 0, done: false, fb: null }; R.countUntil = Date.now() + 3000; setTimeout(redraw, 1000); setTimeout(redraw, 2000); setTimeout(redraw, 3050); push(); }
      redraw();
    }, (e) => { R && (R.err = e.message); redraw(); }));
    offs.push(room(code).collection('p').onSnapshot((q) => {
      if (!R || R.code !== code) return;
      R.ps = Object.fromEntries(q.docs.map((x) => [x.id, x.data()]));
      // mid-question: only refresh the score bars, so a tap on an answer is never lost to a re-draw
      const el = document.querySelector('.rd-bars');
      if (el && R.d && R.d.state === 'play' && R.me && !R.me.done && document.querySelector('.rd-q')) { el.outerHTML = bars(players()); return; }
      redraw();
    }, () => {}));
  }
  function push() {
    if (!R || !R.d) return;
    const m = R.me || {};
    room(R.code).collection('p').doc(myUid()).set({ name: myName(), round: R.d.round || 1, i: m.i || 0, s: m.s || 0, done: !!m.done, fin: m.fin || null, at: Date.now() }).catch((e) => { R.err = e.message; redraw(); });
  }

  async function create(cfg) {
    const qs = makeQs(cfg.t, cfg.u, cfg.n);
    if (qs.length < cfg.n) throw new Error(L('Tidak cukup soalan untuk topik ini. Pilih topik lain.', 'Not enough questions for this topic. Choose another one.'));
    for (let k = 0; k < 5; k++) {
      const code = Array.from({ length: 6 }, () => CODE_CH[Math.floor(Math.random() * CODE_CH.length)]).join('');
      const ref = room(code);
      try {
        await ref.set({ host: myUid(), hostName: myName(), guest: null, guestName: '', t: cfg.t, u: cfg.u || '', n: cfg.n, qs, state: 'lobby', round: 1, at: Date.now() });
        R = { code, host: true, cfg }; listen(code); return code;
      } catch (e) { if (k === 4) throw e; } // code already used: try another
    }
  }
  async function join(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) throw new Error(L('Kod mesti 6 aksara.', 'The code must be 6 characters.'));
    const s = await room(code).get();
    if (!s.exists) throw new Error(L('Bilik tidak dijumpai. Semak kod.', 'Room not found. Check the code.'));
    const d = s.data();
    if (d.host === myUid()) { R = { code, host: true }; listen(code); return; }
    if (d.guest && d.guest !== myUid()) throw new Error(L('Bilik ini sudah penuh.', 'This room is already full.'));
    if (!d.guest) await room(code).update({ guest: myUid(), guestName: myName() });
    R = { code, host: false }; listen(code);
  }
  async function startRound(fresh) {
    const d = R.d; if (!d || !R.host) return;
    const x = { state: 'play', startedAt: Date.now() };
    if (fresh) { x.qs = makeQs(d.t, d.u, d.n); x.round = (d.round || 1) + 1; }
    await room(R.code).update(x);
  }
  async function leave() {
    const r = R; R = null; stop();
    if (r && r.host) { const ids = Object.keys(r.ps || {}); await Promise.all(ids.map((id) => room(r.code).collection('p').doc(id).delete().catch(() => {}))); await room(r.code).delete().catch(() => {}); }
    else if (r) await room(r.code).collection('p').doc(myUid()).delete().catch(() => {});
  }
  function answer(c) {
    const d = R && R.d, m = R && R.me; if (!d || !m || m.done || m.fb || Date.now() < (R.countUntil || 0)) return;
    const q = d.qs[m.i], ok = c === q.a;
    if (ok) m.s++;
    snd(ok ? 'correct' : 'wrong');
    m.fb = { c, ok }; redraw();
    setTimeout(() => {
      if (!R || R.me !== m) return;
      m.fb = null; m.i++;
      if (m.i >= d.qs.length) { m.done = true; m.fin = Date.now() - (R.countUntil || Date.now()); } // own clock: phones' clocks can differ
      push(); redraw();
      if (m.done) finishCheck();
    }, ok ? 550 : 1100);
    push();
  }
  function players() {
    const d = R.d || {}, ps = R.ps || {}, round = d.round || 1;
    const one = (uid, nm) => { const p = ps[uid] && ps[uid].round === round ? ps[uid] : { i: 0, s: 0, done: false }; return { uid, name: (ps[uid] && ps[uid].name) || nm || '…', ...p }; };
    return [one(d.host, d.hostName), d.guest ? one(d.guest, d.guestName) : null].filter(Boolean);
  }
  function finishCheck() {
    const pl = players();
    if (pl.length === 2 && pl.every((p) => p.done) && !R.celebrated) {
      R.celebrated = R.d.round; const w = winner(pl);
      if (w && w.uid === myUid()) { snd('win'); M().confetti(); }
      const S = M().S; if (S.p) { S.p.xp = (S.p.xp || 0) + 10 + (R.me ? R.me.s : 0) * 2; try { M().save(S.p); } catch (e) { /* */ } }
    }
  }
  function winner(pl) {
    const [a, b] = pl; if (!b) return null;
    if (a.s !== b.s) return a.s > b.s ? a : b;
    if (a.fin && b.fin && a.fin !== b.fin) return a.fin < b.fin ? a : b;
    return null;
  }

  // ---------- views ----------
  function page(inner) {
    const back = M().S.p ? '#/' : '#/anak';
    return `<div class="rduel-page"><div class="rduel-top"><a class="btn ghost sm" href="${back}" data-act="rdquit">← ${L('Kembali', 'Back')}</a><b>📲 ${L('Duel 2 Peranti', '2-Device Duel')}</b></div>${inner}</div>`;
  }
  function setupView(params) {
    const S = M().S, C = window.CURRICULUM;
    if (!sync() || !sync().user) return page(`<div class="card"><p>${L('Log masuk dahulu untuk bermain dengan peranti lain.', 'Log in first to play with another device.')}</p><a class="btn primary" href="#/">${L('Log masuk', 'Log in')}</a></div>`);
    const linked = Object.values(S.famMem || {}).find((m) => m && m.tahun), kidT = (S.p && S.p.tahun) || (((S.kids || []).find((k) => k.kind !== 'parent') || {}).tahun) || (linked && linked.tahun) || 3;
    const t = +(params.get('t') || S.rdT || kidT), code = (params.get('kod') || '').toUpperCase();
    return page(`
      <p class="lead">${L('Ibu bapa dan anak main <b>serentak di telefon masing-masing</b>. Soalan sama, markah dikemas kini secara langsung!', 'Parent and child play <b>at the same time on their own phones</b>. Same questions, live scores!')}</p>
      <div class="grid2">
        <form class="card" id="rdNew"><h3>🏠 ${L('Buat bilik', 'Make a room')}</h3>
          <label>${L('Tahun soalan', 'Question year')}<select name="t" onchange="location.hash='#/duel2?t='+this.value">${[1, 2, 3, 4, 5, 6].map((y) => `<option value="${y}" ${y === t ? 'selected' : ''}>${L('Tahun', 'Year')} ${y}</option>`).join('')}</select></label>
          <label>${L('Topik', 'Topic')}<select name="u"><option value="">🔀 ${L('Semua topik', 'All topics')}</option>${C[t].units.filter((u) => u.id !== 'kbat').map((u) => `<option value="${u.id}">${u.icon} ${esc(u.title)}</option>`).join('')}</select></label>
          <label>${L('Bilangan soalan', 'Questions')}<select name="n">${[5, 10, 15].map((n) => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <button class="btn primary" type="submit">🏠 ${L('Buat bilik & dapatkan kod', 'Make a room & get a code')}</button><div class="err" id="rdNewErr"></div></form>
        <form class="card" id="rdJoin"><h3>🔑 ${L('Sertai bilik', 'Join a room')}</h3>
          <p class="fine">${L('Taip kod 6 huruf yang ditunjukkan di telefon lawan anda.', 'Type the 6-letter code shown on the other phone.')}</p>
          <input name="code" class="rdcode-in" maxlength="7" required autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABC123" value="${esc(code)}">
          <button class="btn primary" type="submit">▶️ ${L('Sertai', 'Join')}</button><div class="err" id="rdJoinErr"></div></form>
      </div>`);
  }
  function lobbyView() {
    const d = R.d, link = location.href.split('#')[0] + '#/duel2?kod=' + R.code;
    const guest = d.guest ? `<div class="rd-ready">✅ <b>${esc(d.guestName || L('Lawan', 'Opponent'))}</b> ${L('sudah masuk!', 'has joined!')}</div>` : `<p class="fine rd-wait">⏳ ${L('Menunggu lawan menyertai…', 'Waiting for the other player…')}</p>`;
    return page(`<div class="card rd-lobby">
      <p>${R.host ? L('Di telefon lawan: buka MateMagik → ⚔️ → <b>📲 Duel 2 Peranti</b> → Sertai, dan taip kod ini:', 'On the other phone: open MateMagik → ⚔️ → <b>📲 2-Device Duel</b> → Join, and type this code:') : L('Anda dalam bilik', 'You are in room')}</p>
      <div class="codebig">${esc(R.code)}</div>
      ${R.host ? `<div class="actions-row center"><button class="btn sm" data-act="rdcopy" data-t="${esc(L(`Jom duel Matematik dengan saya! Kod: ${R.code}\n${link}`, `Let's have a maths duel! Code: ${R.code}\n${link}`))}">📋 ${L('Salin jemputan', 'Copy invite')}</button></div>` : ''}
      <p class="fine">${L('Tahun', 'Year')} ${d.t} · ${d.n} ${L('soalan', 'questions')}</p>
      ${guest}
      ${R.host ? `<button class="btn primary big" data-act="rdstart" ${d.guest ? '' : 'disabled'}>⚔️ ${L('Mula!', 'Start!')}</button>` : `<p class="fine">${L('Tunggu tuan bilik tekan Mula…', 'Wait for the room owner to press Start…')}</p>`}
    </div>`);
  }
  function bars(pl) {
    const n = R.d.qs.length;
    return `<div class="rd-bars">${pl.map((p) => `<div class="rd-bar ${p.uid === myUid() ? 'me' : ''}"><span>${p.uid === myUid() ? '🔵' : '🟠'} <b>${esc(p.uid === myUid() ? L('Saya', 'Me') : p.name)}</b></span><div class="ubar"><i style="width:${Math.round((Math.min(p.i, n) / n) * 100)}%"></i></div><b class="rd-s">${p.s}</b>${p.done ? '🏁' : ''}</div>`).join('')}</div>`;
  }
  function playView() {
    const d = R.d, m = R.me || { i: 0, s: 0 }, pl = players();
    const wait = Math.ceil(((R.countUntil || 0) - Date.now()) / 1000);
    if (wait > 0) return page(`${bars(pl)}<div class="rd-count">${wait}</div>`);
    if (m.done) {
      const allDone = pl.length === 2 && pl.every((p) => p.done);
      if (!allDone) return page(`${bars(pl)}<div class="card rd-end"><div class="dmsg">🏁<b>${L('Siap!', 'Finished!')} ${m.s}/${d.qs.length}</b><small>${L('Menunggu lawan habis…', 'Waiting for the other player…')}</small></div></div>`);
      finishCheck();
      const w = winner(pl), meWin = w && w.uid === myUid();
      return page(`${bars(pl)}<div class="card rd-end"><div class="dmsg">${meWin ? '🏆' : w ? '👏' : '🤝'}<b>${meWin ? L('Anda menang!', 'You win!') : w ? L(`${esc(w.name)} menang!`, `${esc(w.name)} wins!`) : L('Seri!', 'A draw!')}</b><small>${pl.map((p) => `${esc(p.name)} ${p.s}${p.fin ? ` (${Math.round(p.fin / 1000)}s)` : ''}`).join(' · ')}</small></div>
        <div class="actions-row center">${R.host ? `<button class="btn primary" data-act="rdagain">🔁 ${L('Lagi!', 'Again!')}</button>` : `<span class="fine">${L('Tuan bilik boleh tekan Lagi untuk pusingan baharu.', 'The room owner can press Again for a new round.')}</span>`}<a class="btn ghost" href="${M().S.p ? '#/' : '#/anak'}" data-act="rdquit">${L('Keluar', 'Leave')}</a></div></div>`);
    }
    const q = d.qs[m.i];
    return page(`${bars(pl)}<div class="card rd-q"><div class="rd-n">${L('Soalan', 'Question')} ${m.i + 1}/${d.qs.length}</div><div class="dq">${q.h}</div>
      <div class="dch">${q.ch.map((c, j) => `<button class="lv-ch c${j} ${m.fb ? (j === q.a ? 'right' : j === m.fb.c ? 'wrong' : 'dim') : ''}" data-act="rdans" data-c="${j}" ${m.fb ? 'disabled' : ''}><span>${SH[j]}</span><b>${c}</b></button>`).join('')}</div></div>`);
  }
  function view(parts, params) {
    if (!R) return setupView(params);
    if (R.gone) { R = null; stop(); return page(`<div class="card"><p>${L('Bilik telah ditutup.', 'The room was closed.')}</p><a class="btn primary" href="#/duel2">${L('Bilik baharu', 'New room')}</a></div>`); }
    if (!R.d) return page(`<p class="fine">${L('Menyambung…', 'Connecting…')}</p>${R.err ? `<div class="notice">⚠️ ${esc(R.err)}</div>` : ''}`);
    return (R.d.state === 'play' ? playView() : lobbyView()) + (R.err ? `<div class="notice">⚠️ ${esc(R.err)}</div>` : '');
  }

  document.addEventListener('submit', async (e) => {
    const f = e.target; if (f.id !== 'rdNew' && f.id !== 'rdJoin') return;
    e.preventDefault(); e.stopPropagation();
    const d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button[type=submit]'), er = f.querySelector('.err');
    btn.disabled = true; er.textContent = '';
    try {
      await sync().init();
      if (f.id === 'rdNew') { M().S.rdT = +d.t; await create({ t: +d.t, u: d.u || '', n: +d.n }); }
      else await join(d.code);
      redraw();
    } catch (err) { er.textContent = /permission/i.test(err.message || '') ? L('Akses ditolak — admin perlu kemas kini Rules Firestore.', 'Access denied — the admin must update the Firestore Rules.') : err.message; btn.disabled = false; }
  }, true);
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act^="rd"]'); if (!b) return;
    const a = b.dataset.act; e.stopPropagation();
    if (a === 'rdans') { e.preventDefault(); answer(+b.dataset.c); }
    if (a === 'rdstart') { e.preventDefault(); b.disabled = true; startRound(false).catch((x) => { R.err = x.message; redraw(); }); }
    if (a === 'rdagain') { e.preventDefault(); b.disabled = true; R.celebrated = null; startRound(true).catch((x) => { R.err = x.message; redraw(); }); }
    if (a === 'rdcopy') { e.preventDefault(); try { await navigator.clipboard.writeText(b.dataset.t); M().toast('📋 ' + L('Disalin — hantar melalui WhatsApp', 'Copied — send it by WhatsApp')); } catch (x) { M().toast(L('Tidak dapat salin.', 'Could not copy.')); } }
    if (a === 'rdquit') { leave(); }
  }, true);
  window.addEventListener('hashchange', () => { if (R && !/^#\/duel2/.test(location.hash)) leave(); });

  window.RDUEL = { view };
})();

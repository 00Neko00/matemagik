/* Permainan matematik / Maths games 1–3 + shared helpers (BM / EN).
   Every mistake gets a short explanation so pupils understand. */
(function () {
  const L = (a, b) => window.L(a, b);
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = window.ENGINE.fmt;

  // fact = { expr, ans (number), why }
  function fact(t) {
    const ops = t === 1 ? ['+', '-'] : t === 2 ? ['+', '-', '×', '÷'] : t === 3 ? ['+', '-', '×', '÷', '×'] : ['+', '-', '×', '÷', '%', 'f', '×'];
    const op = pick(ops);
    const max = t === 1 ? 20 : t === 2 ? 100 : t === 3 ? 1000 : 10000;
    const tabs = t === 2 ? [2, 3, 4, 5, 10] : t === 3 ? [2, 3, 4, 5, 6, 7, 8, 9] : [3, 4, 6, 7, 8, 9, 11, 12];
    if (op === '+') { const a = rnd(1, Math.floor(max * 0.6)), b = rnd(1, max - a); return { expr: `${fmt(a)} + ${fmt(b)}`, ans: a + b, why: L(`Tambah sa dahulu, kemudian puluh: ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`, `Add the ones first, then the tens: ${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`) }; }
    if (op === '-') { const a = rnd(Math.ceil(max / 4), max), b = rnd(1, a - 1); return { expr: `${fmt(a)} − ${fmt(b)}`, ans: a - b, why: L(`Semak: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}`, `Check: ${fmt(a - b)} + ${fmt(b)} = ${fmt(a)}`) }; }
    if (op === '×') { const a = pick(tabs), b = rnd(2, t >= 4 ? 12 : 10); return { expr: `${a} × ${b}`, ans: a * b, why: L(`${a} × ${b} = ${b} kumpulan ${a} = ${a * b}`, `${a} × ${b} = ${b} groups of ${a} = ${a * b}`) }; }
    if (op === '÷') { const a = pick(tabs), q = rnd(2, 10); return { expr: `${a * q} ÷ ${a}`, ans: q, why: L(`Fikir sifir ${a}: ${a} × ${q} = ${a * q}`, `Think of the ${a} times table: ${a} × ${q} = ${a * q}`) }; }
    if (op === '%') { const p = pick([10, 20, 25, 50]), n = pick([20, 40, 60, 80, 100, 200, 120]); return { expr: L(`${p}% daripada ${n}`, `${p}% of ${n}`), ans: (p * n) / 100, why: `${p}% = ${p}/100 → ${p}/100 × ${n} = ${(p * n) / 100}` }; }
    const d = pick([2, 3, 4, 5]), k = rnd(2, 9); return { expr: L(`1/${d} daripada ${d * k}`, `1/${d} of ${d * k}`), ans: k, why: L(`Bahagi ${d * k} kepada ${d} bahagian sama: ${d * k} ÷ ${d} = ${k}`, `Split ${d * k} into ${d} equal parts: ${d * k} ÷ ${d} = ${k}`) };
  }
  const wrongs = (ans, n = 3) => { const s = new Set(); const steps = [1, 2, 10, 5, 3]; let g = 0; while (s.size < n && g++ < 60) { const v = ans + pick([-1, 1]) * pick(steps); if (v >= 0 && v !== ans) s.add(v); } return [...s]; };
  const math = (s) => String(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
  const item = (id, icon, ms, en, dms, den) => ({ id, icon, get name() { return L(ms, en); }, get desc() { return L(dms, den); } });

  const G = {
    list: [
      item('belon', '🎈', 'Pecah Belon', 'Balloon Pop', 'Pecahkan belon yang membawa jawapan betul sebelum ia terbang!', 'Pop the balloon with the right answer before it floats away!'),
      item('kad', '🃏', 'Padan Kad', 'Memory Match', 'Terbalikkan kad dan padankan soalan dengan jawapannya.', 'Flip the cards and match each question to its answer.'),
      item('bs', '⚡', 'Betul atau Salah', 'True or False', 'Pantas! Tentukan sama ada ayat matematik itu betul.', 'Quick! Decide whether each number sentence is true.'),
    ],
    item,
    timers: [],
    stop() { this.timers.forEach((x) => { clearInterval(x); clearTimeout(x); cancelAnimationFrame(x); }); this.timers = []; window.SFX && SFX.stopMusic(); },
    start(id, el, t, done) { this.stop(); this._ended = false; const fin = (sc, det) => { window.SFX && (sc > 0 ? SFX.win() : SFX.lose()); done(sc, det); }; window.SFX && SFX.startMusic(Math.floor(Math.random() * 3)); this[id](el, t, fin); },

    // ---------- 1. PECAH BELON / BALLOON POP ----------
    belon(el, t, done) {
      let score = 0, lives = 3, time = 60, cur = null, balloons = [], last = performance.now();
      el.innerHTML = `<div class="game">
        <div class="ghud"><span>⭐ <b id="gS">0</b></span><span id="gQ" class="gq"></span><span>❤️ <b id="gL">3</b> · ⏱️ <b id="gT">60</b></span></div>
        <div class="sky" id="sky"></div><div class="gmsg" id="gM">${L('Ketik belon dengan jawapan betul!', 'Tap the balloon with the right answer!')}</div></div>`;
      const sky = el.querySelector('#sky');
      const colors = ['#ff7a59', '#4c9aff', '#36b37e', '#ffab00', '#6554c0', '#ff5d8f'];
      const next = () => {
        balloons.forEach((b) => b.el.remove()); balloons = [];
        cur = fact(t);
        el.querySelector('#gQ').innerHTML = math(cur.expr) + ' = ?';
        const opts = shuffle([cur.ans, ...wrongs(cur.ans)]);
        const w = sky.clientWidth || 320;
        opts.forEach((v, i) => {
          const b = document.createElement('button');
          b.className = 'balloon'; b.style.setProperty('--bc', colors[(i + score) % colors.length]);
          b.innerHTML = `<span>${fmt(v)}</span>`;
          const x = (i + 0.5) * (w / opts.length) - 38 + rnd(-10, 10);
          const o = { el: b, v, y: 40 + rnd(0, 60), x, sp: 34 + rnd(0, 18) + Math.min(score, 15) * 2.4 };
          b.style.left = x + 'px';
          b.onclick = () => hit(o);
          sky.appendChild(b); balloons.push(o);
        });
      };
      const msg = (h, ok) => { const m = el.querySelector('#gM'); m.innerHTML = h; m.className = 'gmsg ' + (ok ? 'ok' : 'bad'); };
      const hit = (o) => {
        if (o.v === cur.ans) { score++; o.el.classList.add('pop'); window.SFX && SFX.pop(); window.SFX && SFX.correct(); msg(`🎉 ${L('Betul!', 'Correct!')} ${math(cur.expr)} = ${fmt(cur.ans)}`, true); setTimeout(next, 260); }
        else { lives--; o.el.classList.add('shake'); window.SFX && SFX.wrong(); msg(`💡 ${math(cur.expr)} = <b>${fmt(cur.ans)}</b>. ${math(cur.why)}`, false); if (lives > 0) setTimeout(next, 1400); }
        upd();
      };
      const upd = () => { el.querySelector('#gS').textContent = score; el.querySelector('#gL').textContent = lives; el.querySelector('#gT').textContent = Math.max(0, Math.ceil(time)); if (lives <= 0 || time <= 0) end(); };
      const end = () => { if (this._ended) return; this._ended = true; this.stop(); done(score, L(`${score} belon betul`, `${score} correct balloons`)); };
      const loop = (now) => {
        if (!document.body.contains(el)) return;
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        time -= dt;
        const H = sky.clientHeight || 380;
        let escaped = false;
        balloons.forEach((b) => { b.y += b.sp * dt; b.el.style.transform = `translateY(${-b.y}px)`; if (b.y > H + 110 && b.v === cur.ans) escaped = true; });
        if (escaped) { lives--; window.SFX && SFX.wrong(); msg(`💨 ${L('Terlepas!', 'It got away!')} ${math(cur.expr)} = <b>${fmt(cur.ans)}</b>. ${math(cur.why)}`, false); next(); }
        upd();
        if (!this._ended) this.timers.push(requestAnimationFrame(loop));
      };
      next(); this.timers.push(requestAnimationFrame(loop));
    },

    // ---------- 2. PADAN KAD / MEMORY MATCH ----------
    kad(el, t, done) {
      const pairs = []; const seenAns = new Set();
      while (pairs.length < 6) { const f = fact(t); if (!seenAns.has(f.ans)) { seenAns.add(f.ans); pairs.push(f); } }
      const cards = shuffle(pairs.flatMap((f, i) => [{ k: i, txt: f.expr, type: 'q' }, { k: i, txt: fmt(f.ans), type: 'a' }]));
      let open = [], matched = 0, moves = 0, start = Date.now(), lock = false;
      el.innerHTML = `<div class="game"><div class="ghud"><span>🔁 ${L('Langkah', 'Moves')}: <b id="gMv">0</b></span><span>✅ <b id="gMt">0</b>/6</span><span>⏱️ <b id="gT">0</b>s</span></div>
        <div class="cards">${cards.map((c, i) => `<button class="mcard ${c.type}" data-i="${i}"><span class="back">?</span><span class="front">${math(c.txt)}</span></button>`).join('')}</div>
        <div class="gmsg" id="gM">${L('Padankan setiap soalan dengan jawapannya.', 'Match each question with its answer.')}</div></div>`;
      this.timers.push(setInterval(() => { const e = el.querySelector('#gT'); if (e) e.textContent = Math.round((Date.now() - start) / 1000); }, 500));
      el.querySelectorAll('.mcard').forEach((b) => b.onclick = () => {
        const i = +b.dataset.i; if (lock || b.classList.contains('flip')) return;
        b.classList.add('flip'); open.push(i); window.SFX && SFX.flip();
        if (open.length === 2) {
          moves++; lock = true; el.querySelector('#gMv').textContent = moves;
          const [a, c] = open.map((x) => cards[x]); const bs = open.map((x) => el.querySelector(`.mcard[data-i="${x}"]`));
          const m = el.querySelector('#gM');
          if (a.k === c.k && a.type !== c.type) {
            matched++; window.SFX && SFX.correct(); bs.forEach((x) => x.classList.add('match')); el.querySelector('#gMt').textContent = matched;
            const f = pairs[a.k]; m.innerHTML = `✅ ${math(f.expr)} = ${fmt(f.ans)} — ${math(f.why)}`; m.className = 'gmsg ok';
            open = []; lock = false;
            if (matched === 6) { this.stop(); const secs = Math.round((Date.now() - start) / 1000); setTimeout(() => done(Math.max(10, 120 - moves * 4 - Math.floor(secs / 3)), L(`${moves} langkah, ${secs} saat`, `${moves} moves, ${secs} seconds`)), 700); }
          } else {
            const q = a.type === 'q' ? pairs[a.k] : c.type === 'q' ? pairs[c.k] : null;
            m.innerHTML = q ? `💡 ${L('Petunjuk', 'Hint')}: ${math(q.expr)} = <b>${fmt(q.ans)}</b>. ${L(`Cari kad ${fmt(q.ans)}!`, `Find the ${fmt(q.ans)} card!`)}` : L('Dua jawapan — terbalikkan satu kad soalan.', 'Two answers — flip a question card too.'); m.className = 'gmsg bad'; window.SFX && SFX.wrong();
            this.timers.push(setTimeout(() => { bs.forEach((x) => x.classList.remove('flip')); open = []; lock = false; }, 1100));
          }
        }
      });
    },

    // ---------- 3. BETUL ATAU SALAH / TRUE OR FALSE ----------
    bs(el, t, done) {
      let score = 0, combo = 0, time = 45, cur, shownTrue;
      el.innerHTML = `<div class="game"><div class="ghud"><span>⭐ <b id="gS">0</b></span><span>🔥 ${L('Kombo', 'Combo')} <b id="gC">0</b></span><span>⏱️ <b id="gT">45</b></span></div>
        <div class="bs-card" id="bsQ"></div>
        <div class="bs-btns"><button class="btn big ok" id="bT">✔ ${L('Betul', 'True')}</button><button class="btn big no" id="bF">✘ ${L('Salah', 'False')}</button></div>
        <div class="gmsg" id="gM">${L('Tekan ← (Salah) atau → (Betul) pada papan kekunci.', 'Press ← (False) or → (True) on the keyboard.')}</div></div>`;
      const next = () => { cur = fact(t); shownTrue = Math.random() < 0.5; const v = shownTrue ? cur.ans : pick(wrongs(cur.ans, 3)); el.querySelector('#bsQ').innerHTML = `${math(cur.expr)} = ${fmt(v)}`; el.querySelector('#bsQ').className = 'bs-card'; };
      const ans = (saysTrue) => {
        if (time <= 0) return;
        const m = el.querySelector('#gM'), q = el.querySelector('#bsQ');
        if (saysTrue === shownTrue) { combo++; window.SFX && (combo >= 3 ? SFX.combo(combo) : SFX.correct()); score += 1 + Math.floor(combo / 5); q.classList.add('good'); m.innerHTML = `✅ ${L('Ya!', 'Yes!')} ${math(cur.expr)} = ${fmt(cur.ans)}`; m.className = 'gmsg ok'; }
        else { combo = 0; window.SFX && SFX.wrong(); q.classList.add('nope'); m.innerHTML = `💡 ${math(cur.expr)} = <b>${fmt(cur.ans)}</b>. ${math(cur.why)}`; m.className = 'gmsg bad'; time -= 2; }
        el.querySelector('#gS').textContent = score; el.querySelector('#gC').textContent = combo;
        this.timers.push(setTimeout(next, 350));
      };
      el.querySelector('#bT').onclick = () => ans(true);
      el.querySelector('#bF').onclick = () => ans(false);
      const key = (e) => { if (e.key === 'ArrowRight') ans(true); if (e.key === 'ArrowLeft') ans(false); };
      document.addEventListener('keydown', key);
      this.timers.push(setInterval(() => {
        time -= 1; const tt = el.querySelector('#gT'); if (tt) tt.textContent = Math.max(0, time);
        if (time <= 0 || !document.body.contains(el)) { document.removeEventListener('keydown', key); this.stop(); if (document.body.contains(el)) done(score, L(`${score} mata`, `${score} points`)); }
      }, 1000));
      next();
    },
  };
  G.h = { rnd, pick, shuffle, fact, wrongs, math, fmt, L };
  G.later = function (fn, ms) { this.timers.push(setTimeout(fn, ms)); };
  window.GAMES = G;
})();

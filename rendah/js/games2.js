/* 17 permainan tambahan / 17 more games (20 in total), BM / EN. Every mistake is explained. */
(function () {
  const G = window.GAMES, { rnd, pick, shuffle, fact, wrongs, math, fmt, L } = G.h;
  const E = window.ENGINE, V = window.V;
  const later = (fn, ms) => G.later(fn, ms);
  const RM = (sen) => (sen >= 100 ? `RM${(sen / 100).toFixed(2)}` : `${sen} sen`);
  const I = G.item;

  G.list.push(
    I('taip', '⌨️', 'Taip Pantas', 'Speed Typing', 'Taip jawapan secepat mungkin dalam 60 saat.', 'Type answers as fast as you can in 60 seconds.'),
    I('lumba', '🏎️', 'Lumba Kereta', 'Car Race', 'Jawab betul untuk memecut! Kalahkan kereta robot.', 'Answer correctly to speed up! Beat the robot car.'),
    I('menara', '🏗️', 'Bina Menara', 'Tower Builder', 'Setiap jawapan betul menambah satu blok pada menara.', 'Every right answer adds a block to your tower.'),
    I('sasaran', '🎯', 'Sasaran Nombor', 'Number Target', 'Pilih dua nombor yang menghasilkan nombor sasaran.', 'Pick two numbers that make the target number.'),
    I('susun', '🔢', 'Susun Nombor', 'Number Order', 'Ketik nombor mengikut tertib menaik atau menurun.', 'Tap the numbers in ascending or descending order.'),
    I('jam', '🕰️', 'Jam Ajaib', 'Magic Clock', 'Gerakkan jarum jam untuk menunjukkan waktu yang diminta.', 'Move the clock hands to show the time asked.'),
    I('kedai', '🛒', 'Kedai Runcit', 'Corner Shop', 'Bayar harga barang dengan wang yang tepat.', 'Pay the exact price with coins and notes.'),
    I('pizza', '🍕', 'Pecahan Pizza', 'Pizza Fractions', 'Warnakan potongan pizza mengikut pecahan.', 'Colour the pizza slices to show the fraction.'),
    I('pola', '🧩', 'Pola Misteri', 'Mystery Pattern', 'Cari nombor yang hilang dalam pola. Bina kombo!', 'Find the missing number in the pattern. Build a combo!'),
    I('banding', '⚖️', 'Mana Lebih Besar?', 'Which Is Bigger?', 'Bandingkan dua ayat matematik dengan pantas.', 'Compare two number sentences quickly.'),
    I('labirin', '🌀', 'Labirin Gandaan', 'Multiples Maze', 'Keluar dari labirin dengan memijak gandaan sahaja.', 'Escape the maze by stepping on multiples only.'),
    I('teka', '🔮', 'Teka Nombor', 'Guess My Number', 'Teka nombor rahsia dengan petunjuk lebih besar/kecil.', 'Guess the secret number with bigger/smaller clues.'),
    I('bingo', '🎱', 'Bingo Matematik', 'Maths Bingo', 'Tandakan jawapan pada kad. Dapatkan satu barisan!', 'Mark the answers on your card. Get a line!'),
    I('tangkap', '🧺', 'Tangkap Buah', 'Fruit Catcher', 'Gerakkan bakul dan tangkap buah yang mengikut peraturan.', 'Move the basket and catch fruit that fits the rule.'),
    I('harta', '🏴‍☠️', 'Harta Karun', 'Treasure Hunt', 'Cari harta pada koordinat yang betul.', 'Find the treasure at the right coordinates.'),
    I('bentuk', '🔍', 'Detektif Bentuk', 'Shape Detective', 'Kenal pasti bentuk 2D dan 3D secepat mungkin.', 'Name 2D and 3D shapes as fast as you can.'),
    I('bom', '💣', 'Bom Masa', 'Time Bomb', 'Jawab sebelum fius terbakar habis! Betul = tambah masa.', 'Answer before the fuse burns out! Right = more time.'),
  );

  // ---------- generic round-based frame ----------
  function frame(el, done, opt, makeRound) {
    let score = 0, round = 0, lives = opt.lives || 0, time = opt.time || 0, over = false;
    el.innerHTML = `<div class="game"><div class="ghud"><span>⭐ <b class="gS">0</b></span><span class="gR"></span><span class="gX"></span></div>
      <div class="stage"></div><div class="gmsg">${opt.intro || ''}</div></div>`;
    const q = (s) => el.querySelector(s), stage = q('.stage');
    const hud = () => {
      if (!document.body.contains(el)) return;
      q('.gS').textContent = score;
      q('.gR').textContent = opt.rounds ? `${L('Pusingan', 'Round')} ${Math.min(round, opt.rounds)}/${opt.rounds}` : opt.label ? opt.label() : '';
      q('.gX').textContent = (opt.lives ? '❤️'.repeat(Math.max(0, lives)) + ' ' : '') + (opt.time ? `⏱️ ${Math.max(0, Math.ceil(time))}` : '');
    };
    const msg = (h, ok) => { const m = q('.gmsg'); if (!m) return; m.innerHTML = h; m.className = 'gmsg ' + (ok === true ? 'ok' : ok === false ? 'bad' : ''); m.classList.remove('prev'); };
    const end = (detail) => { if (over) return; over = true; G.stop(); done(score, detail || L(`${score} mata`, `${score} points`)); };
    const api = {
      stage, msg, hud,
      get over() { return over; }, get score() { return score; }, set score(v) { score = v; hud(); },
      right(h, pts = 1, wait = 750) { if (over) return; score += pts; window.SFX && SFX.correct(); msg('✅ ' + h, true); hud(); if (opt.onRight) opt.onRight(); if (!opt.manual) later(next, wait); },
      wrong(h, advance = true) { if (over) return; window.SFX && SFX.wrong(); if (opt.lives) lives--; msg('💡 ' + h, false); hud(); if (opt.onWrong) opt.onWrong(); if (opt.lives && lives <= 0) { later(() => end(), 1800); return; } if (advance && !opt.manual) later(next, 1900); },
      next: () => next(), end,
    };
    function next() { if (over || !document.body.contains(el)) return; const gm = q('.gmsg'); if (gm && round > 0 && gm.innerHTML.trim() && !gm.classList.contains('prev')) { gm.innerHTML = `<small>${L('Soalan tadi', 'Last question')}:</small> ` + gm.innerHTML; gm.classList.add('prev'); } round++; if (opt.rounds && round > opt.rounds) { end(); return; } hud(); makeRound(api, round); }
    if (opt.time) G.timers.push(setInterval(() => { if (!document.body.contains(el)) { G.stop(); return; } time -= 1; hud(); if (time <= 0) end(); }, 1000));
    next();
    return api;
  }
  const mcqButtons = (opts, cls = '') => `<div class="gopts ${cls}">${opts.map((o, i) => `<button class="gopt" data-i="${i}">${math(fmt(o))}</button>`).join('')}</div>`;
  function factRound(api, t, extra = '') {
    const f = fact(t), opts = shuffle([f.ans, ...wrongs(f.ans)]);
    api.stage.innerHTML = `${extra}<div class="gbig">${math(f.expr)} = ?</div>${mcqButtons(opts)}`;
    api.stage.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
      api.stage.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
      if (opts[+b.dataset.i] === f.ans) { b.classList.add('right'); api.right(`${math(f.expr)} = ${fmt(f.ans)}`); }
      else { b.classList.add('wrong'); api.wrong(`${math(f.expr)} = <b>${fmt(f.ans)}</b>. ${math(f.why)}`); }
    }));
    return f;
  }
  const range = (t) => [20, 100, 1000, 10000, 100000, 1000000][t - 1];
  const KEYS = [7, 8, 9, 4, 5, 6, 1, 2, 3, '⌫', 0, '✔'];

  // 4. TAIP PANTAS / SPEED TYPING
  G.taip = (el, t, done) => {
    frame(el, done, { time: 60, intro: L('Gunakan papan kekunci atau butang nombor. Tekan ✔ untuk hantar.', 'Use the keyboard or the number buttons. Press ✔ to send.') }, (api) => {
      const f = fact(t); let val = '';
      api.stage.innerHTML = `<div class="gbig">${math(f.expr)} = <span class="gtype">?</span></div>
        <div class="keypad">${KEYS.map((k) => `<button data-k="${k}" class="${k === '✔' ? 'go' : ''}">${k}</button>`).join('')}</div>`;
      const show = () => (api.stage.querySelector('.gtype').textContent = val || '?');
      const press = (k) => {
        if (api.over) return; window.SFX && SFX.click();
        if (k === '⌫') val = val.slice(0, -1);
        else if (k === '✔') { if (!val) return; document.removeEventListener('keydown', key); +val === f.ans ? api.right(`${math(f.expr)} = ${fmt(f.ans)}`, 1, 350) : api.wrong(`${math(f.expr)} = <b>${fmt(f.ans)}</b> (${L('anda taip', 'you typed')} ${val}). ${math(f.why)}`); return; }
        else if (val.length < 7) val += k;
        show();
      };
      const key = (e) => { if (/^\d$/.test(e.key)) press(e.key); if (e.key === 'Backspace') press('⌫'); if (e.key === 'Enter') press('✔'); };
      document.addEventListener('keydown', key);
      api.stage.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => press(b.dataset.k)));
    });
  };

  // 5. LUMBA KERETA / CAR RACE
  G.lumba = (el, t, done) => {
    let me = 0, bot = 0;
    const api = frame(el, done, { manual: true, label: () => L('Garisan penamat 🏁', 'Finish line 🏁'), intro: L('Setiap jawapan betul = pecut ke hadapan!', 'Every right answer = zoom forward!') }, (api) => {
      if (!api.stage.querySelector('.track')) api.stage.innerHTML = `<div class="track"><div class="lane"><span class="car me">🏎️</span><span class="flag">🏁</span></div><div class="lane"><span class="car bot">🚙</span><span class="flag">🏁</span></div></div><div class="qzone"></div>`;
      const zone = api.stage.querySelector('.qzone');
      const f = fact(t), opts = shuffle([f.ans, ...wrongs(f.ans)]);
      zone.innerHTML = `<div class="gbig">${math(f.expr)} = ?</div>${mcqButtons(opts)}`;
      zone.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
        zone.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
        const ok = opts[+b.dataset.i] === f.ans;
        if (ok) { window.SFX && SFX.whoosh(); me = Math.min(100, me + 10); api.right(`${math(f.expr)} = ${fmt(f.ans)} — vroom! 💨`); }
        else { api.wrong(`${math(f.expr)} = <b>${fmt(f.ans)}</b>. ${math(f.why)}`); }
        draw(); if (me >= 100) { api.score += 5; return api.end(L('Anda menang perlumbaan! 🏆', 'You won the race! 🏆')); }
        later(() => api.next(), ok ? 500 : 1800);
      }));
    });
    const draw = () => { const a = el.querySelector('.car.me'), b = el.querySelector('.car.bot'); if (a) a.style.left = `calc(${me}% * .86)`; if (b) b.style.left = `calc(${bot}% * .86)`; };
    const sp = [1.6, 1.45, 1.3, 1.2, 1.1, 1.05][t - 1];
    G.timers.push(setInterval(() => { if (api.over) return; bot += sp * 0.5; draw(); if (bot >= 100) api.end(L('Robot menang kali ini — cuba lagi! 🤖', 'The robot won this time — try again! 🤖')); }, 500));
  };

  // 6. BINA MENARA / TOWER BUILDER
  G.menara = (el, t, done) => {
    let h = 0;
    const cols = ['#ff7a59', '#4c9aff', '#36b37e', '#ffab00', '#6554c0', '#00b8d9', '#ff5d8f'];
    const draw = (stage) => { const tw = stage.querySelector('.tower'); if (tw) tw.innerHTML = Array.from({ length: h }, (_, i) => `<i style="background:${cols[i % cols.length]};width:${70 - (i % 3) * 6}%"></i>`).join('') || `<em>${L('Mula membina!', 'Start building!')}</em>`; };
    frame(el, done, { rounds: 15, intro: L('Betul = tambah blok. Salah = blok paling atas jatuh!', 'Right = add a block. Wrong = the top block falls!'), onRight: () => { h++; draw(el.querySelector('.stage')); }, onWrong: () => { h = Math.max(0, h - 1); const tw = el.querySelector('.tower i:last-child'); tw && tw.classList.add('fall'); window.SFX && SFX.whoosh(); later(() => draw(el.querySelector('.stage')), 400); } }, (api) => {
      api.stage.innerHTML = `<div class="tower-wrap"><div class="tower"></div><div class="qside"></div></div>`;
      draw(api.stage);
      factRound({ ...api, right: api.right, wrong: api.wrong, stage: api.stage.querySelector('.qside') }, t);
    });
  };

  // 7. SASARAN NOMBOR / NUMBER TARGET
  G.sasaran = (el, t, done) => {
    const mul = t >= 3 && Math.random() < 0.5;
    frame(el, done, { rounds: 8, intro: mul ? L('Pilih DUA nombor yang hasil <b>darabnya</b> sama dengan sasaran.', 'Pick TWO numbers whose <b>product</b> equals the target.') : L('Pilih DUA nombor yang hasil <b>tambahnya</b> sama dengan sasaran.', 'Pick TWO numbers whose <b>sum</b> equals the target.') }, (api) => {
      const max = [10, 50, 200, 500, 1000, 1000][t - 1];
      let a, b, target;
      if (mul) { a = rnd(2, 9); b = rnd(2, t >= 4 ? 12 : 9); target = a * b; } else { a = rnd(1, max); b = rnd(1, max); target = a + b; }
      const nums = new Set([a, b]);
      while (nums.size < 8) nums.add(mul ? rnd(2, 12) : rnd(1, max));
      const arr = shuffle([...nums]); let sel = [];
      api.stage.innerHTML = `<div class="gbig">🎯 ${L('Sasaran', 'Target')}: <b>${fmt(target)}</b></div><div class="ghow">${L('Pilih 2 nombor', 'Pick 2 numbers')}: <b class="gslot">?</b> ${mul ? '×' : '+'} <b class="gslot">?</b> = <b>${fmt(target)}</b></div><div class="gopts four">${arr.map((v, i) => `<button class="gopt" data-i="${i}">${fmt(v)}</button>`).join('')}</div>`;
      api.stage.querySelectorAll('.gopt').forEach((bt) => (bt.onclick = () => {
        if (bt.classList.contains('sel')) return; window.SFX && SFX.click(); bt.classList.add('sel'); sel.push(arr[+bt.dataset.i]);
        const slot = api.stage.querySelectorAll('.gslot')[sel.length - 1]; if (slot) slot.textContent = fmt(arr[+bt.dataset.i]);
        if (sel.length < 2) return;
        api.stage.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
        const [x, y] = sel, r = mul ? x * y : x + y, op = mul ? '×' : '+';
        if (r === target) api.right(`${fmt(x)} ${op} ${fmt(y)} = ${fmt(target)} 🎯`);
        else api.wrong(`${fmt(x)} ${op} ${fmt(y)} = ${fmt(r)}, ${L('bukan', 'not')} ${fmt(target)}. ${r > target ? L('Terlalu besar — pilih nombor lebih kecil.', 'Too big — pick smaller numbers.') : L('Terlalu kecil — pilih nombor lebih besar.', 'Too small — pick bigger numbers.')} ${L('Jawapan', 'Answer')}: ${fmt(a)} ${op} ${fmt(b)}.`);
      }));
    });
  };

  // 8. SUSUN NOMBOR / NUMBER ORDER
  G.susun = (el, t, done) => {
    frame(el, done, { rounds: 6, intro: L('Ketik nombor satu per satu mengikut tertib.', 'Tap the numbers one at a time in order.') }, (api) => {
      const asc = Math.random() < 0.6, max = range(t);
      const s = new Set(); while (s.size < 5) s.add(rnd(Math.floor(max / 20), max));
      const nums = [...s], sorted = [...nums].sort((a, b) => (asc ? a - b : b - a)); let k = 0, miss = 0;
      api.stage.innerHTML = `<div class="gbig">${asc ? L('Susun <b>menaik ⬆ (kecil → besar)</b>', 'Order <b>ascending ⬆ (small → big)</b>') : L('Susun <b>menurun ⬇ (besar → kecil)</b>', 'Order <b>descending ⬇ (big → small)</b>')}</div><div class="slots">${sorted.map(() => '<span>?</span>').join('')}</div><div class="gopts five">${shuffle(nums).map((v) => `<button class="gopt" data-v="${v}">${fmt(v)}</button>`).join('')}</div>`;
      api.stage.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
        const v = +b.dataset.v;
        if (v === sorted[k]) { window.SFX && SFX.combo(k + 1); b.disabled = true; b.classList.add('right'); api.stage.querySelectorAll('.slots span')[k].textContent = fmt(v); k++; if (k === 5) { const ord = sorted.map(fmt).join(asc ? ' < ' : ' > '); if (!miss) api.right(`${L('Tertib betul', 'Correct order')}: ${ord}`); else api.wrong(`${L(`Siap, tetapi ${miss} kesilapan — tiada mata kali ini.`, `Done, but ${miss} mistake${miss > 1 ? 's' : ''} — no point this time.`)} ${ord}`); } }
        else { window.SFX && SFX.wrong(); miss++; b.classList.add('shake', 'wrong'); later(() => b.classList.remove('shake', 'wrong'), 600); api.msg(`💡 ${fmt(v)} ${asc ? L('lebih besar daripada', 'is bigger than') : L('lebih kecil daripada', 'is smaller than')} ${fmt(sorted[k])}. ${L('Bandingkan bilangan digit dahulu, kemudian digit dari kiri.', 'Compare the number of digits first, then the digits from the left.')}`, false); }
      }));
    });
  };

  // 9. JAM AJAIB / MAGIC CLOCK
  G.jam = (el, t, done) => {
    const step = t === 1 ? 30 : 5;
    frame(el, done, { rounds: 6, intro: L('Gunakan butang untuk menggerakkan jarum. Tekan ✔ Semak.', 'Use the buttons to move the hands. Press ✔ Check.') }, (api) => {
      const th = rnd(1, 12), tm = step * rnd(0, 60 / step - 1); let h = 12, m = 0;
      const lbl = (H, M) => `${H}:${String(M).padStart(2, '0')}`;
      api.stage.innerHTML = `<div class="gbig">${L('Tunjukkan', 'Show')} <b>${lbl(th, tm)}</b></div><div class="clockbox"></div>
        <div class="jamctl"><div class="jamrow"><span>🔹 ${L('Jarum <b>pendek</b> (jam)', '<b>Short</b> hand (hours)')}</span><button class="gopt" data-a="h-">◀ ${L('undur', 'back')}</button><button class="gopt" data-a="h+">${L('maju', 'forward')} ▶</button></div>
        <div class="jamrow"><span>🔸 ${L('Jarum <b>panjang</b> (minit)', '<b>Long</b> hand (minutes)')}</span><button class="gopt" data-a="m-">◀ ${step} min</button><button class="gopt" data-a="m+">${step} min ▶</button></div></div>
        <div class="gopts one"><button class="gopt go" data-a="ok">✔ ${L('Semak', 'Check')}</button></div>`;
      const draw = () => (api.stage.querySelector('.clockbox').innerHTML = V.clock(h, m) + `<div class="clockread">${lbl(h, m)}</div>`);
      draw();
      api.stage.querySelectorAll('[data-a]').forEach((b) => (b.onclick = () => {
        const a = b.dataset.a; if (a !== 'ok') window.SFX && SFX.tick();
        if (a === 'h+') h = (h % 12) + 1; if (a === 'h-') h = h === 1 ? 12 : h - 1;
        if (a === 'm+') { m += step; if (m >= 60) { m = 0; h = (h % 12) + 1; } }
        if (a === 'm-') { m -= step; if (m < 0) { m = 60 - step; h = h === 1 ? 12 : h - 1; } }
        draw();
        if (a === 'ok') {
          api.stage.querySelectorAll('[data-a]').forEach((x) => (x.disabled = true));
          const pos = tm === 0 ? 12 : tm / 5;
          if (h === th && m === tm) api.right(L(`Tepat! Jarum panjang pada ${pos}, jarum pendek di ${th}.`, `Exactly! Long hand on ${pos}, short hand at ${th}.`));
          else api.wrong(L(`Jam anda ${lbl(h, m)}. Untuk ${lbl(th, tm)}: jarum <b>panjang</b> ke angka ${pos} (${tm} minit), jarum <b>pendek</b> ${tm ? 'di antara ' + th + ' dan ' + ((th % 12) + 1) : 'tepat pada ' + th}.`, `Your clock shows ${lbl(h, m)}. For ${lbl(th, tm)}: the <b>long</b> hand points to ${pos} (${tm} minutes), the <b>short</b> hand ${tm ? 'between ' + th + ' and ' + ((th % 12) + 1) : 'exactly on ' + th}.`));
        }
      }));
    });
  };

  // 10. KEDAI RUNCIT / CORNER SHOP
  G.kedai = (el, t, done) => {
    const money = t === 1 ? [10, 20, 50, 100] : t === 2 ? [10, 20, 50, 100, 500, 1000] : [10, 20, 50, 100, 500, 1000, 5000];
    const items = () => L(['🍎 Epal', '🥛 Susu', '📒 Buku', '✏️ Pensel', '🧃 Jus', '🍞 Roti', '⚽ Bola', '🧸 Teddy', '🎒 Beg', '🍪 Biskut'], ['🍎 Apple', '🥛 Milk', '📒 Book', '✏️ Pencil', '🧃 Juice', '🍞 Bread', '⚽ Ball', '🧸 Teddy', '🎒 Bag', '🍪 Biscuits']);
    frame(el, done, { rounds: 6, intro: L('Ketik wang untuk membayar <b>tepat</b> harga barang.', 'Tap money to pay the <b>exact</b> price.') }, (api) => {
      const maxSen = [500, 2000, 10000, 20000, 20000, 20000][t - 1];
      const price = rnd(2, maxSen / 10) * 10; let paid = [], tries = 0;
      const it = pick(items());
      api.stage.innerHTML = `<div class="gbig">${it} — <b>${RM(price)}</b></div><div class="paid">${L('Dibayar', 'Paid')}: <b class="tot">RM0.00</b><div class="tray"></div></div>
        <div class="gopts money">${money.map((v) => `<button class="gopt coin ${v >= 100 ? 'note' : ''}" data-v="${v}">${v >= 100 ? 'RM' + v / 100 : v + ' sen'}</button>`).join('')}</div>
        <div class="gopts two"><button class="gopt" data-a="undo">↺ ${L('Ambil balik', 'Take back')}</button><button class="gopt go" data-a="pay">✔ ${L('Bayar', 'Pay')}</button></div>`;
      const sum = () => paid.reduce((a, b) => a + b, 0);
      const draw = () => { api.stage.querySelector('.tot').textContent = `RM${(sum() / 100).toFixed(2)}`; api.stage.querySelector('.tray').innerHTML = paid.map((v) => `<span class="${v >= 100 ? 'note' : 'coinx'}">${v >= 100 ? 'RM' + v / 100 : v}</span>`).join(''); };
      api.stage.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { window.SFX && SFX.coin(); paid.push(+b.dataset.v); api.stage.querySelector('.paid').classList.remove('bad'); draw(); }));
      api.stage.querySelector('[data-a=undo]').onclick = () => { paid.pop(); draw(); };
      api.stage.querySelector('[data-a=pay]').onclick = () => {
        const s = sum();
        if (s !== price && tries < 1) { tries++; window.SFX && SFX.wrong(); const pd = api.stage.querySelector('.paid'); pd.classList.remove('bad'); void pd.offsetWidth; pd.classList.add('bad', 'shake'); later(() => pd.classList.remove('shake'), 500); api.msg(`❌ ${L(`RM${(s / 100).toFixed(2)} — ${s > price ? 'terlebih' : 'tidak cukup'}! Betulkan dan tekan Bayar lagi.`, `RM${(s / 100).toFixed(2)} — ${s > price ? 'too much' : 'not enough'}! Fix it and press Pay again.`)}`, false); return; }
        api.stage.querySelectorAll('button').forEach((x) => (x.disabled = true));
        let rem = price; const way = []; [...money].reverse().forEach((v) => { while (rem >= v) { way.push(v >= 100 ? 'RM' + v / 100 : v + ' sen'); rem -= v; } });
        const diff = `RM${(Math.abs(s - price) / 100).toFixed(2)}`;
        if (s === price) api.right(L(`Tepat ${RM(price)}! Juruwang gembira 😊`, `Exactly ${RM(price)}! The cashier is happy 😊`));
        else api.wrong(L(`Anda bayar RM${(s / 100).toFixed(2)} — ${s > price ? 'terlebih' : 'kurang'} ${diff}. Satu cara tepat: ${way.join(' + ')}.`, `You paid RM${(s / 100).toFixed(2)} — ${s > price ? 'too much by' : 'short by'} ${diff}. One exact way: ${way.join(' + ')}.`));
      };
    });
  };

  // 11. PECAHAN PIZZA / PIZZA FRACTIONS
  G.pizza = (el, t, done) => {
    frame(el, done, { rounds: 8, intro: L('Ketik potongan untuk mewarnakan. Tekan ✔ apabila siap.', 'Tap slices to colour them. Press ✔ when done.') }, (api) => {
      const dens = t === 1 ? [2, 4] : t === 2 ? [2, 3, 4, 6, 8] : [2, 3, 4, 5, 6, 8];
      const d = pick(dens); let n = rnd(1, d - 1); while (E.gcd(n, d) !== 1) n = rnd(1, d - 1);
      const k = t >= 3 && Math.random() < 0.5 ? pick([2, 3].filter((x) => d * x <= 12)) || 1 : 1;
      const slices = d * k, need = n * k; const on = new Set(); let tries = 0;
      const ang = (i) => (i / slices) * 2 * Math.PI - Math.PI / 2;
      const svg = () => { let s = ''; for (let i = 0; i < slices; i++) { const a0 = ang(i), a1 = ang(i + 1); s += `<path data-s="${i}" d="M80 80 L${(80 + 70 * Math.cos(a0)).toFixed(1)} ${(80 + 70 * Math.sin(a0)).toFixed(1)} A70 70 0 0 1 ${(80 + 70 * Math.cos(a1)).toFixed(1)} ${(80 + 70 * Math.sin(a1)).toFixed(1)} Z" fill="${on.has(i) ? '#ff7a59' : '#ffe2a8'}" stroke="#b5651d" stroke-width="3" style="cursor:pointer"/>`; } return `<svg viewBox="0 0 160 160" class="pizza">${s}${[...Array(slices)].map((_, i) => `<circle cx="${(80 + 40 * Math.cos(ang(i + 0.5))).toFixed(1)}" cy="${(80 + 40 * Math.sin(ang(i + 0.5))).toFixed(1)}" r="5" fill="#c0392b" pointer-events="none"/>`).join('')}</svg>`; };
      api.stage.innerHTML = `<div class="gbig">${L('Warnakan', 'Colour')} <b>${math(n + '/' + d)}</b> ${L('daripada pizza', 'of the pizza')}</div><div class="pizzabox"></div><div class="gopts one"><button class="gopt go" data-a="ok">✔ ${L('Siap', 'Done')}</button></div>`;
      const draw = () => { api.stage.querySelector('.pizzabox').innerHTML = svg() + `<div class="clockread">${on.size}/${slices} ${L('potongan', 'slices')}</div>`; api.stage.querySelectorAll('[data-s]').forEach((p) => (p.onclick = () => { window.SFX && SFX.click(); const i = +p.dataset.s; on.has(i) ? on.delete(i) : on.add(i); draw(); })); };
      draw();
      api.stage.querySelector('[data-a=ok]').onclick = (e) => {
        if (on.size !== need && tries < 1) { tries++; window.SFX && SFX.wrong(); const pb = api.stage.querySelector('.pizzabox'); pb.classList.remove('bad'); void pb.offsetWidth; pb.classList.add('bad', 'shake'); later(() => pb.classList.remove('shake'), 500); api.msg(`❌ ${L(`${on.size} potongan belum betul — ${on.size > need ? 'terlalu banyak' : 'terlalu sedikit'}. Cuba lagi!`, `${on.size} slices isn't right — ${on.size > need ? 'too many' : 'too few'}. Try again!`)}`, false); return; }
        e.target.disabled = true;
        if (on.size === need) api.right(`${math(n + '/' + d)} = ${math(need + '/' + slices)} 🍕${k > 1 ? L(' (pecahan setara!)', ' (equivalent fraction!)') : ''}`);
        else api.wrong(L(`Pizza ada ${slices} potongan sama besar. ${k > 1 ? `${math(n + '/' + d)} = ${math(n * k + '/' + d * k)} (darab atas & bawah dengan ${k}), jadi` : ''} warnakan <b>${need}</b> potongan, bukan ${on.size}.`, `The pizza has ${slices} equal slices. ${k > 1 ? `${math(n + '/' + d)} = ${math(n * k + '/' + d * k)} (multiply top & bottom by ${k}), so` : ''} colour <b>${need}</b> slices, not ${on.size}.`));
      };
    });
  };

  // 12. POLA MISTERI / MYSTERY PATTERN
  G.pola = (el, t, done) => {
    let combo = 0;
    frame(el, done, { rounds: 10, intro: L('Jawapan betul berturut-turut = kombo bonus!', 'Right answers in a row = combo bonus!') }, (api) => {
      const max = range(t), steps = [[1, 2, 5, 10], [2, 5, 10, 50, 100], [10, 50, 100, 500], [100, 500, 1000, 5000], [1000, 5000, 10000], [1000, 10000, 50000]][t - 1];
      const q = E.G.polaNombor({ max, steps });
      api.stage.innerHTML = `<div class="qtext">${math(q.q)}</div>${mcqButtons(q.choices)}${combo >= 2 ? `<div class="combo">🔥 ${L('Kombo', 'Combo')} ×${combo}</div>` : ''}`;
      api.stage.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
        api.stage.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
        if (q.choices[+b.dataset.i] === q.answer) { combo++; b.classList.add('right'); api.right(`${L('Pola diselesaikan!', 'Pattern solved!')} ${combo >= 3 ? L('Bonus kombo +1', 'Combo bonus +1') : ''}`, combo >= 3 ? 2 : 1); }
        else { combo = 0; b.classList.add('wrong'); api.wrong(q.steps.map(math).join(' → ')); }
      }));
    });
  };

  // 13. MANA LEBIH BESAR? / WHICH IS BIGGER?
  G.banding = (el, t, done) => {
    frame(el, done, { time: 45, intro: L('Ketik sisi yang <b>lebih besar</b>, atau "Sama" jika nilainya sama.', 'Tap the <b>bigger</b> side, or "Same" if they are equal.') }, (api) => {
      const a = fact(t); let b = fact(t);
      if (Math.random() < 0.18) b = { expr: fmt(a.ans), ans: a.ans, why: '' };
      const ans = a.ans > b.ans ? 'L' : a.ans < b.ans ? 'R' : 'S';
      api.stage.innerHTML = `<div class="vs"><button class="side" data-c="L">${math(a.expr)}</button><button class="side mid" data-c="S">${L('Sama', 'Same')}<br>=</button><button class="side" data-c="R">${math(b.expr)}</button></div>`;
      api.stage.querySelectorAll('[data-c]').forEach((x) => (x.onclick = () => {
        api.stage.querySelectorAll('[data-c]').forEach((y) => (y.disabled = true));
        const exp = `${math(a.expr)} = ${fmt(a.ans)} ; ${math(b.expr)} = ${fmt(b.ans)} → ${fmt(a.ans)} ${ans === 'L' ? '>' : ans === 'R' ? '<' : '='} ${fmt(b.ans)}`;
        const okb = api.stage.querySelector(`[data-c="${ans}"]`); if (okb) okb.classList.add('right'); if (x.dataset.c !== ans) x.classList.add('wrong');
        x.dataset.c === ans ? api.right(exp, 1, 750) : api.wrong(exp);
      }));
    });
  };

  // 14. LABIRIN GANDAAN / MULTIPLES MAZE
  G.labirin = (el, t, done) => {
    const N = t === 1 ? 2 : t === 2 ? pick([5, 10, 2]) : t === 3 ? pick([2, 3, 4, 5]) : pick([3, 4, 6, 7, 8, 9]);
    frame(el, done, { rounds: 3, manual: true, intro: L(`Mula di 🐣 dan sampai ke 🏁. Pijak <b>gandaan ${N}</b> sahaja (sel bersebelahan).`, `Start at 🐣 and reach 🏁. Step only on <b>multiples of ${N}</b> (neighbouring cells).`) }, (api) => {
      const S = 6, path = [[0, 0]]; let r = 0, c = 0;
      while (r < S - 1 || c < S - 1) { if (r === S - 1) c++; else if (c === S - 1) r++; else Math.random() < 0.5 ? r++ : c++; path.push([r, c]); }
      const onPath = new Set(path.map((p) => p.join(',')));
      const val = (rr, cc) => { if (onPath.has(`${rr},${cc}`)) return N * rnd(1, 12); let v; do v = rnd(2, N * 12); while (v % N === 0); return v; };
      const grid = [...Array(S)].map((_, rr) => [...Array(S)].map((_, cc) => val(rr, cc)));
      let pos = [0, 0], miss = 0; const visited = new Set(), bad = new Set();
      const draw = () => {
        api.stage.innerHTML = `<div class="maze">${grid.map((row, rr) => row.map((v, cc) => { const here = pos[0] === rr && pos[1] === cc, end = rr === S - 1 && cc === S - 1; return `<button class="cell ${here ? 'here' : ''} ${visited.has(rr + ',' + cc) ? 'visited' : ''} ${bad.has(rr + ',' + cc) ? 'bad' : ''}" data-r="${rr}" data-c="${cc}">${here ? `🐣<small>${v}</small>` : end ? '🏁<small>' + v + '</small>' : v}</button>`; }).join('')).join('')}</div>`;
        api.stage.querySelectorAll('.cell').forEach((b) => (b.onclick = () => {
          const rr = +b.dataset.r, cc = +b.dataset.c;
          if (Math.abs(rr - pos[0]) + Math.abs(cc - pos[1]) !== 1) { api.msg(L('Langkah ke sel <b>bersebelahan</b> sahaja (atas, bawah, kiri, kanan).', 'Step to a <b>neighbouring</b> cell only (up, down, left, right).')); return; }
          const v = grid[rr][cc];
          if (v % N === 0) { window.SFX && SFX.click(); visited.add(pos.join(',')); pos = [rr, cc]; api.msg(`✅ ${v} = ${N} × ${v / N}`, true); draw(); if (rr === S - 1 && cc === S - 1) { window.SFX && SFX.win(); const bonus = Math.max(2, 10 - 2 * miss); api.score += bonus; api.msg(L(`🎉 Keluar dari labirin! +${bonus}${miss ? ` (${miss} langkah salah)` : ' — sempurna!'}`, `🎉 You escaped the maze! +${bonus}${miss ? ` (${miss} wrong step${miss > 1 ? 's' : ''})` : ' — perfect!'}`), true); miss = 0; later(() => api.next(), 1100); } }
          else { window.SFX && SFX.wrong(); miss++; bad.add(rr + ',' + cc); b.classList.add('bad'); api.score = Math.max(0, api.score - 1); const lo = Math.floor(v / N) * N; api.msg(`💡 ${L(`${v} bukan gandaan ${N}`, `${v} is not a multiple of ${N}`)}: ${N} × ${lo / N} = ${lo}, ${N} × ${lo / N + 1} = ${lo + N}.`, false); b.classList.add('shake'); }
        }));
      };
      draw();
    });
  };

  // 15. TEKA NOMBOR / GUESS MY NUMBER
  G.teka = (el, t, done) => {
    frame(el, done, { rounds: 3, manual: true, intro: L('Saya fikirkan satu nombor rahsia. Tekalah!', 'I am thinking of a secret number. Guess it!') }, (api) => {
      const hi0 = [20, 100, 500, 1000, 5000, 10000][t - 1];
      const secret = rnd(1, hi0); let lo = 1, hi = hi0, tries = 0, val = '';
      const draw = () => {
        api.stage.innerHTML = `<div class="gbig">${L('Nombor rahsia antara', 'The secret number is between')} <b>${fmt(lo)}</b> ${L('dan', 'and')} <b>${fmt(hi)}</b></div>
          <div class="rangebar"><i style="left:${((lo - 1) / hi0) * 100}%;width:${((hi - lo + 1) / hi0) * 100}%"></i></div>
          <div class="gbig"><span class="gtype">${val || '?'}</span> <small>${L('Cubaan', 'Tries')}: ${tries}</small></div>
          <div class="keypad">${KEYS.map((k) => `<button data-k="${k}" class="${k === '✔' ? 'go' : ''}">${k}</button>`).join('')}</div>`;
        api.stage.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => press(b.dataset.k)));
      };
      const press = (k) => {
        window.SFX && SFX.click();
        if (k === '⌫') { val = val.slice(0, -1); draw(); return; }
        if (k !== '✔') { if (val.length < 6) val += k; draw(); return; }
        const g = +val; if (!val) return; tries++; val = '';
        if (g === secret) { window.SFX && (SFX.win ? SFX.win() : SFX.correct()); const pts = Math.max(1, 10 - tries); api.score += pts; api.stage.innerHTML = `<div class="tekawin">🎉<b>${fmt(secret)}</b><span>${L('Betul! Kamu jumpa nombor rahsia', 'Right! You found the secret number')}</span><small>${tries} ${L('cubaan', 'tries')} · +${pts} ⭐</small></div>`; api.msg(L(`✅ Betul! ${fmt(secret)} dalam ${tries} cubaan (+${pts}).`, `✅ Correct! ${fmt(secret)} in ${tries} tries (+${pts}).`), true); later(() => api.next(), 2200); return; }
        window.SFX && SFX.wrong(); if (g < secret) lo = Math.max(lo, g + 1); else hi = Math.min(hi, g - 1);
        api.msg(`${g < secret ? L('⬆ Lebih besar daripada', '⬆ Bigger than') : L('⬇ Lebih kecil daripada', '⬇ Smaller than')} ${fmt(g)}. 💡 ${L('Strategi: teka nombor di <b>tengah</b> julat', 'Strategy: guess the <b>middle</b> of the range')} → (${fmt(lo)} + ${fmt(hi)}) ÷ 2 ≈ ${fmt(Math.floor((lo + hi) / 2))}`, false);
        draw();
      };
      draw();
    });
  };

  // 16. BINGO
  G.bingo = (el, t, done) => {
    const facts = [], seen = new Set(); let g = 0;
    while (facts.length < 16 && g++ < 500) { const f = fact(t); if (!seen.has(f.ans)) { seen.add(f.ans); facts.push(f); } }
    const card = shuffle(facts.map((f) => f.ans)); const marked = new Set(); const queue = shuffle(facts); let calls = 0;
    const lines = []; for (let i = 0; i < 4; i++) { lines.push([0, 1, 2, 3].map((j) => i * 4 + j)); lines.push([0, 1, 2, 3].map((j) => j * 4 + i)); } lines.push([0, 5, 10, 15], [3, 6, 9, 12]);
    frame(el, done, { manual: true, label: () => `${L('Panggilan', 'Call')} ${calls}`, intro: L('Cari jawapan pada kad dan ketik. Dapatkan 4 sebaris (mengufuk, mencancang atau pepenjuru)!', 'Find the answer on your card and tap it. Get 4 in a line (across, down or diagonal)!') }, (api) => {
      const f = queue.shift(); if (!f) return api.end(); calls++; api.hud();
      api.stage.innerHTML = `<div class="gbig">📢 ${math(f.expr)}</div><div class="bingo">${card.map((v, i) => `<button class="cell ${marked.has(i) ? 'mark' : ''}" data-i="${i}">${fmt(v)}</button>`).join('')}</div>`;
      api.stage.querySelectorAll('.cell').forEach((b) => (b.onclick = () => {
        const i = +b.dataset.i; if (marked.has(i)) return;
        api.stage.querySelectorAll('.cell').forEach((x) => (x.disabled = true));
        if (card[i] === f.ans) {
          marked.add(i); b.classList.add('mark'); api.score += 1; window.SFX && SFX.correct(); api.msg(`✅ ${math(f.expr)} = ${fmt(f.ans)}`, true);
          if (lines.some((l) => l.every((x) => marked.has(x)))) { api.score += 10; window.SFX && SFX.win(); api.msg('🎉 BINGO! +10', true); later(() => api.end(L(`BINGO dalam ${calls} panggilan!`, `BINGO in ${calls} calls!`)), 1200); return; }
        } else { window.SFX && SFX.wrong(); queue.push(f); api.msg(`💡 ${math(f.expr)} = <b>${fmt(f.ans)}</b>, ${L('bukan', 'not')} ${fmt(card[i])}. ${math(f.why)} ${L('(Soalan ini akan dipanggil semula.)', '(This one will be called again.)')}`, false); }
        later(() => api.next(), card[i] === f.ans ? 650 : 2000);
      }));
    });
  };

  // 17. TANGKAP BUAH / FRUIT CATCHER
  G.tangkap = (el, t, done) => {
    const isPrime = (v) => { if (v < 2) return false; for (let i = 2; i * i <= v; i++) if (v % i === 0) return false; return true; };
    const rules = t === 1 ? [[L('nombor genap', 'even numbers'), (v) => v % 2 === 0, (v) => L(`${v} ialah nombor ${v % 2 ? 'ganjil (digit sa 1, 3, 5, 7, 9)' : 'genap'}`, `${v} is ${v % 2 ? 'odd (ones digit 1, 3, 5, 7, 9)' : 'even'}`), 20], [L('nombor lebih besar daripada 10', 'numbers greater than 10'), (v) => v > 10, (v) => `${v} ${v > 10 ? '>' : '≤'} 10`, 20]]
      : t === 2 ? [[L('gandaan 5', 'multiples of 5'), (v) => v % 5 === 0, (v) => L(`Gandaan 5 berakhir dengan 0 atau 5; ${v} ${v % 5 ? 'bukan' : 'ya'}`, `Multiples of 5 end in 0 or 5; ${v} ${v % 5 ? 'does not' : 'does'}`), 60], [L('nombor ganjil', 'odd numbers'), (v) => v % 2 === 1, (v) => L(`${v} ialah nombor ${v % 2 ? 'ganjil' : 'genap'}`, `${v} is ${v % 2 ? 'odd' : 'even'}`), 60]]
      : [[L('gandaan 3', 'multiples of 3'), (v) => v % 3 === 0, (v) => `${v} ÷ 3 = ${Math.floor(v / 3)} ${L('baki', 'r')} ${v % 3}`, 60], [L('gandaan 4', 'multiples of 4'), (v) => v % 4 === 0, (v) => `${v} ÷ 4 = ${Math.floor(v / 4)} ${L('baki', 'r')} ${v % 4}`, 60], [L('nombor perdana', 'prime numbers'), isPrime, (v) => { for (let i = 2; i * i <= v; i++) if (v % i === 0) return `${v} = ${i} × ${v / i} (${L('bukan perdana', 'not prime')})`; return L(`${v} hanya boleh dibahagi dengan 1 dan dirinya (perdana)`, `${v} divides only by 1 and itself (prime)`); }, 40]];
    const [rname, ok, why, max] = pick(rules);
    // Starts slow and sparse, then speeds up. A fruit counts only if it is over the basket when it reaches the rim (in pixels, the basket's real width), so a dodged fruit never lands in it.
    let x = 50; const fruits = []; let last = performance.now(), spawn = 0.6, elapsed = 0, stage = 0;
    const RAMP = 40; // seconds from gentle to full speed
    const api = frame(el, done, { time: 60, lives: 3, manual: true, intro: L(`Tangkap <b>${rname}</b> sahaja! Gunakan ← → atau seret bakul. Mula perlahan, kemudian makin laju.`, `Catch <b>${rname}</b> only! Use ← → or drag the basket. It starts slow, then speeds up.`) }, (api) => {
      api.stage.innerHTML = `<div class="rule">${L('Tangkap', 'Catch')}: <b>${rname}</b></div><div class="orchard"><div class="basket${t <= 2 ? ' big' : ''}">🧺</div></div><div class="gopts two mobile-move"><button class="gopt" data-m="-1">◀</button><button class="gopt" data-m="1">▶</button></div>`;
    });
    const orch = el.querySelector('.orchard'), bk = el.querySelector('.basket');
    const move = (d) => { x = Math.max(5, Math.min(95, x + d)); bk.style.left = x + '%'; };
    move(0);
    const key = (e) => { if (e.key === 'ArrowLeft') move(-7); if (e.key === 'ArrowRight') move(7); };
    document.addEventListener('keydown', key);
    el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => move(+b.dataset.m * 12)));
    orch.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') { const r = orch.getBoundingClientRect(); x = Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100)); bk.style.left = x + '%'; } });
    const loop = (now) => {
      if (api.over || !document.body.contains(el)) { document.removeEventListener('keydown', key); return; }
      const dt = Math.min(0.05, (now - last) / 1000); last = now; spawn -= dt; elapsed += dt;
      const k = Math.min(1, elapsed / RAMP); // 0 = gentle start, 1 = full speed
      if (stage === 0 && elapsed > RAMP / 2) { stage = 1; api.msg(L('⚡ Buah makin laju!', '⚡ The fruit is speeding up!')); }
      else if (stage === 1 && elapsed > RAMP) { stage = 2; api.msg(L('🔥 Kelajuan penuh! Fokus!', '🔥 Full speed! Focus!')); }
      if (spawn <= 0) {
        spawn = 2.1 - 1.2 * k; // one fruit every 2.1 s at first, every 0.9 s at full speed
        const good = Math.random() < 0.7 - 0.2 * k; // more "right" fruit early on
        let v; let g = 0; do v = rnd(1, max); while (ok(v) !== good && g++ < 50);
        const f = document.createElement('div'); f.className = 'fruit'; f.innerHTML = `${pick(['🍎', '🍊', '🍐', '🍑', '🥭'])}<b>${v}</b>`; f.style.left = rnd(8, 92) + '%'; orch.appendChild(f);
        fruits.push({ el: f, v, y: -60, x: parseFloat(f.style.left), sp: 45 + 50 * k + rnd(0, 15 + 25 * k), done: false });
      }
      const W = orch.clientWidth, H = orch.clientHeight;
      const bw = bk.offsetWidth, rim = H - 4 - bk.offsetHeight * 0.55, bx = (x / 100) * W;
      for (let i = fruits.length - 1; i >= 0; i--) {
        const f = fruits[i]; f.y += f.sp * dt; f.el.style.top = f.y + 'px';
        const bottom = f.y + f.el.offsetHeight;
        if (!f.done && bottom >= rim) {
          f.done = true; // decided once, at the rim: a fruit that passes beside the basket can't be caught later
          if (Math.abs((f.x / 100) * W - bx) <= bw * 0.5) {
            f.el.remove(); fruits.splice(i, 1);
            if (ok(f.v)) { window.SFX && SFX.pop(); api.score += 1; api.msg(L(`✅ ${f.v} ialah ${rname}!`, `✅ ${f.v} fits: ${rname}!`), true); } else { api.score = Math.max(0, api.score - 1); bk.classList.remove('oops'); void bk.offsetWidth; bk.classList.add('oops'); const fl = document.createElement('div'); fl.className = 'fly-bad'; fl.textContent = '−1 ❤️'; fl.style.left = x + '%'; orch.appendChild(fl); later(() => fl.remove(), 900); api.wrong(`❌ ${why(f.v)} — ${L('bukan', 'not')} ${rname}.`, false); }
            continue;
          }
          f.el.style.opacity = '0.45';
        }
        if (f.y > H) { f.el.remove(); fruits.splice(i, 1); }
      }
      G.timers.push(requestAnimationFrame(loop));
    };
    G.timers.push(requestAnimationFrame(loop));
  };

  // 18. HARTA KARUN / TREASURE HUNT
  G.harta = (el, t, done) => {
    const S = t <= 2 ? 4 : t <= 4 ? 6 : 8;
    frame(el, done, { rounds: 8, intro: L('Ketik titik persilangan pada koordinat yang diberi. Ingat: <b>x (mengufuk) dahulu, kemudian y</b>.', 'Tap the grid point at the given coordinates. Remember: <b>x (across) first, then y</b>.') }, (api) => {
      const tx = rnd(0, S), ty = rnd(0, S);
      const s = 32, o = 30, W = o * 2 + S * s;
      let g = '';
      for (let i = 0; i <= S; i++) { g += `<line x1="${o + i * s}" y1="${o}" x2="${o + i * s}" y2="${o + S * s}" stroke="#c9b48a"/><line x1="${o}" y1="${o + i * s}" x2="${o + S * s}" y2="${o + i * s}" stroke="#c9b48a"/><text x="${o + i * s}" y="${o + S * s + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#6b4f1d">${i}</text><text x="${o - 14}" y="${o + (S - i) * s + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#6b4f1d">${i}</text>`; }
      for (let xx = 0; xx <= S; xx++) for (let yy = 0; yy <= S; yy++) g += `<circle class="pt" data-x="${xx}" data-y="${yy}" cx="${o + xx * s}" cy="${o + (S - yy) * s}" r="12" fill="transparent"/>`;
      api.stage.innerHTML = `<div class="gbig">🗺️ ${L('Harta tersembunyi di', 'The treasure is at')} <b>(${tx}, ${ty})</b></div><svg viewBox="0 0 ${W} ${W}" class="map">${g}<text x="${o + S * s + 10}" y="${o + S * s + 4}" font-size="11" fill="#6b4f1d">x</text><text x="${o - 4}" y="${o - 10}" font-size="11" fill="#6b4f1d">y</text></svg>`;
      api.stage.querySelectorAll('.pt').forEach((c) => (c.onclick = () => {
        const x = +c.dataset.x, y = +c.dataset.y; const svg = api.stage.querySelector('svg');
        svg.insertAdjacentHTML('beforeend', `<text x="${o + tx * s}" y="${o + (S - ty) * s + 8}" text-anchor="middle" font-size="24">💰</text>`);
        api.stage.querySelectorAll('.pt').forEach((p) => (p.onclick = null));
        if (x === tx && y === ty) api.right(L(`Jumpa harta di (${tx}, ${ty})! 💰`, `Treasure found at (${tx}, ${ty})! 💰`));
        else { svg.insertAdjacentHTML('beforeend', `<text x="${o + x * s}" y="${o + (S - y) * s + 7}" text-anchor="middle" font-size="18">❌</text>`); api.wrong(L(`Anda ketik (${x}, ${y}). Untuk (${tx}, ${ty}): gerak <b>${tx}</b> ke kanan dahulu, kemudian <b>${ty}</b> ke atas.${x === ty && y === tx ? ' Anda tertukar x dan y!' : ''}`, `You tapped (${x}, ${y}). For (${tx}, ${ty}): move <b>${tx}</b> right first, then <b>${ty}</b> up.${x === ty && y === tx ? ' You swapped x and y!' : ''}`)); }
      }));
    });
  };

  // 19. DETEKTIF BENTUK / SHAPE DETECTIVE
  G.bentuk = (el, t, done) => {
    frame(el, done, { time: 50, intro: L('Kenal pasti bentuk secepat mungkin!', 'Identify the shapes as fast as you can!') }, (api) => {
      const q = Math.random() < 0.5 ? E.G.bentuk2D({ basic: t === 1 }) : E.G.bentuk3D({ counts: t >= 3 });
      api.stage.innerHTML = `<div class="qtext">${math(q.q)}</div>${mcqButtons(q.choices)}`;
      api.stage.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
        api.stage.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
        if (q.choices[+b.dataset.i] === q.answer) { b.classList.add('right'); api.right(q.steps[q.steps.length - 1], 1, 700); }
        else { b.classList.add('wrong'); const ok = q.choices.indexOf(q.answer), rb = api.stage.querySelector(`.gopt[data-i="${ok}"]`); if (rb) rb.classList.add('right', 'reveal'); api.wrong(`${L('Jawapan betul', 'Right answer')}: <b class="bigname">${q.answer}</b> · ${q.steps.join(' ')}`, false); later(() => api.next(), 2800); }
      }));
    });
  };

  // 20. BOM MASA / TIME BOMB
  G.bom = (el, t, done) => {
    let fuse = t <= 1 ? 15 : 12; const MAX = 15, burn = t <= 1 ? 0.065 : t === 2 ? 0.08 : 0.1; // younger years: slower fuse
    const api = frame(el, done, { manual: true, label: () => '', intro: L('Betul = +4 saat. Salah = −3 saat. Jangan biar bom meletup!', 'Right = +4 s. Wrong = −3 s. Don\'t let the bomb go off!') }, (api) => {
      const f = fact(t), opts = shuffle([f.ans, ...wrongs(f.ans)]);
      api.stage.innerHTML = `<div class="bomb"><span class="bomb-i">💣</span><div class="fuse"><i></i></div></div><div class="gbig">${math(f.expr)} = ?</div>${mcqButtons(opts)}`;
      drawFuse();
      api.stage.querySelectorAll('.gopt').forEach((b) => (b.onclick = () => {
        api.stage.querySelectorAll('.gopt').forEach((x) => (x.disabled = true));
        if (opts[+b.dataset.i] === f.ans) { window.SFX && SFX.correct(); fuse = Math.min(MAX, fuse + 4); api.score += 1; api.msg(`✅ ${math(f.expr)} = ${fmt(f.ans)} (+4 s)`, true); later(() => api.next(), 300); }
        else { window.SFX && SFX.wrong(); fuse -= 3; api.msg(`💡 ${math(f.expr)} = <b>${fmt(f.ans)}</b>. ${math(f.why)} (−3 s)`, false); later(() => api.next(), 1600); }
        drawFuse();
      }));
    });
    function drawFuse() { const i = el.querySelector('.fuse i'); if (i) { i.style.width = Math.max(0, (fuse / MAX) * 100) + '%'; i.style.background = fuse < 5 ? '#e5484d' : '#ffab00'; } }
    G.timers.push(setInterval(() => { if (api.over || !document.body.contains(el)) return; fuse -= burn; drawFuse(); if (Math.abs(fuse % 1) < 0.1 && fuse < 5) window.SFX && SFX.tick(); if (fuse <= 0) { window.SFX && SFX.boom(); const b = el.querySelector('.bomb-i'); if (b) b.textContent = '💥'; api.end(L(`${api.score} soalan sebelum meletup!`, `${api.score} answers before the bang!`)); } }, 100));
  };
})();

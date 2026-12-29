/* MateMagik Menengah — main app: hash router, profiles, notes, objective & subjective practice,
   random tests with shareable codes, SPM-format papers (K1 + K2 with self-marking), labs, games,
   badges, progress report and printable worksheets. BM / EN. */
(function () {
  const { R } = window.ENGINE;
  const MM = window.MM, SPM = window.SPM, CFG = window.MM_CONFIG || {};
  const L = (a, b) => window.L(a, b);
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // stacked fractions for plain "a/b" text (skips tags, URLs, units like km/j)
  const math = (s) => String(s).replace(/(<svg[\s\S]*?<\/svg>)|(<[^>]+>)|(−?\d{1,3}(?: \d{3})+(?:\.\d+)?|−?\d+(?:\.\d+)?)\/(\d{1,3}(?: \d{3})+|\d+)(?![\d.]*\s*(?:j|s|h|jam)\b)/g, (m, svg, tag, a, b) => (svg || tag || `<span class="fr"><span>${a}</span><span>${b}</span></span>`));
  const LET = 'ABCD';
  const APP = CFG.appName || 'MateMagik Menengah';
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fmtDate = (ms) => new Date(ms).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtDur = (s) => `${Math.floor(s / 60)} min ${s % 60} ${L('saat', 's')}`;
  const pct = (c, n) => (n ? Math.round((c / n) * 100) : 0);
  const T = (f) => `${L('Tingkatan', 'Form')} ${f}`;
  const FORMS = [1, 2, 3, 4, 5];

  // ---------------- storage ----------------
  const K = { list: 'mmm_list', cur: 'mmm_cur', p: (id) => 'mmm_p_' + id };
  const Store = {
    list() { try { return JSON.parse(localStorage.getItem(K.list) || '[]'); } catch { return []; } },
    get(id) { try { return JSON.parse(localStorage.getItem(K.p(id))); } catch { return null; } },
    put(p) { p.updatedAt = Date.now(); try { localStorage.setItem(K.p(p.id), JSON.stringify(p)); const l = this.list().filter((x) => x !== p.id); l.unshift(p.id); localStorage.setItem(K.list, JSON.stringify(l.slice(0, 20))); localStorage.setItem(K.cur, p.id); } catch (e) {  toast(L('⚠️ Storan penuh atau disekat — muat turun sandaran di Profil.', '⚠️ Storage full or blocked — download a backup from Profile.')); } if (window.Sync && p.owner) Sync.push(p); },
    current() { try { return localStorage.getItem(K.cur); } catch { return null; } },
    clearCurrent() { try { localStorage.removeItem(K.cur); } catch { /* */ } },
    remove(id) { try { localStorage.removeItem(K.p(id)); localStorage.setItem(K.list, JSON.stringify(this.list().filter((x) => x !== id))); if (localStorage.getItem(K.cur) === id) localStorage.removeItem(K.cur); } catch { /* */ } },
  };
  const newId = () => 'P' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  const newProfile = (name, form) => ({ id: newId(), name, form: +form, xp: 0, streak: { last: '', count: 0 }, ch: {}, tests: [], papers: [], games: {}, badges: {}, kbatRight: 0, qTotal: 0, createdAt: Date.now() });
  const S = { p: null, session: null, test: null, paper: null, deferredInstall: null };
  if (/[?&]baru=1\b/.test(location.hash)) { S.authTab = 'up'; history.replaceState(null, '', location.pathname + location.search + '#/'); } // from the website's "Try free": open on Sign up

  // ---------------- helpers ----------------
  function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800); }
  const go = (h) => { location.hash = h; };
  function ask(msg, yes, no) { return new Promise((res) => { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c"><p style="font-weight:800;font-size:18px">${msg}</p><div class="actions-row center"><button class="btn primary" data-y>${yes || L('Ya', 'Yes')}</button><button class="btn" data-n>${no || L('Batal', 'Cancel')}</button></div></div>`; document.body.appendChild(d); d.querySelector('[data-y]').onclick = () => { d.remove(); res(true); }; d.querySelector('[data-n]').onclick = () => { d.remove(); res(false); }; }); }
  const beep = (ok) => { if (window.SFX) ok ? SFX.correct() : SFX.wrong(); };
  function confetti() { const box = document.createElement('div'); box.className = 'confetti'; const em = ['🎉', '⭐', '✨', '🏆', '🎊']; for (let i = 0; i < 28; i++) { const s = document.createElement('span'); s.textContent = em[i % em.length]; s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.fontSize = 18 + Math.random() * 18 + 'px'; box.appendChild(s); } document.body.appendChild(box); setTimeout(() => box.remove(), 3200); }
  // seasonal characters (Malaysian weather): each day of learning in the season counts once
  function seasonCheck(p, d) {
    if (!window.AVATAR || !AVATAR.seasonTick || !p) return;
    const got = AVATAR.seasonTick(p, d || today()), z = AVATAR.seasonNow();
    if (got.length) { Store.put(p); setTimeout(() => { toast(`${z.i} ${L('Watak musim baharu', 'New season character')}: ${got.map((c) => c[0] + ' ' + L(c[1], c[2])).join(', ')}!`); window.SFX && SFX.grow && SFX.grow(); }, 1400); }
  }
  function seasonPicker(D) {
    const A = window.AVATAR; if (!A || !A.SEASONS) return '';
    const p = S.p; seasonCheck(p); const z = A.seasonNow(), own = p.seasonOwn || [], n = A.seasonDays(p);
    const past = A.SEASONS.filter((x) => x.id !== z.id).flatMap((x) => x.chars).filter(([e]) => own.includes(e));
    return `<div class="season-box" style="--sbg:${z.bg}"><div class="season-h"><span class="season-i">${z.i}</span><div><b>${L('Watak musim ini', 'This season\'s characters')}: ${L(z.ms, z.en)}</b><small>${L(z.when[0], z.when[1])} · ${L(`${n} hari belajar musim ini — buka pada hari ke-1, 3, 6 & 10`, `${n} learning days this season — unlocks on day 1, 3, 6 & 10`)}</small></div></div>
      <div class="avgrid season">${z.chars.map(([e, ms, en], k) => own.includes(e) ? `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}" title="${esc(L(ms, en))}">${e}</button>` : `<button disabled class="lock" title="${esc(L(ms, en))}">${e}<small>${n}/${A.SEASON_NEED[k]}</small></button>`).join('')}</div>
      ${past.length ? `<small class="fine">${L('Dari musim lepas', 'From past seasons')}:</small><div class="avgrid season">${past.map(([e, ms, en]) => `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}" title="${esc(L(ms, en))}">${e}</button>`).join('')}</div>` : ''}</div>`;
  }
  function touchStreak() { const p = S.p, d = today(); if (p.streak.last === d) return; const y = new Date(Date.now() - 864e5); const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`; p.streak.count = p.streak.last === ys ? p.streak.count + 1 : 1; p.streak.last = d; seasonCheck(p, d); }
  const level = (xp) => Math.floor(Math.sqrt(xp / 60)) + 1;
  const levelName = (lv) => L(['Perantis', 'Penjelajah', 'Pemikir', 'Penyelesai', 'Pakar', 'Juara', 'Sifu', 'Legenda'], ['Apprentice', 'Explorer', 'Thinker', 'Solver', 'Expert', 'Champion', 'Master', 'Legend'])[Math.min(7, Math.floor((lv - 1) / 3))];
  const chProg = (key) => { const u = S.p.ch[key]; return u ? { n: u.n, c: u.c, best: u.best || 0, pct: pct(u.c, u.n) } : { n: 0, c: 0, best: 0, pct: 0 }; };
  const stars = (b) => (b >= 90 ? '⭐⭐⭐' : b >= 70 ? '⭐⭐☆' : b >= 40 ? '⭐☆☆' : '☆☆☆');

  // ---------------- badges ----------------
  const BADGES = [
    ['first', '🌱', ['Langkah Pertama', 'First Steps'], ['Siapkan latihan pertama', 'Finish your first practice'], (p) => Object.keys(p.ch).length >= 1],
    ['q100', '💯', ['Pejuang 100', 'Centurion'], ['Jawab 100 soalan', 'Answer 100 questions'], (p) => p.qTotal >= 100],
    ['q500', '🚀', ['Roket 500', 'Rocket 500'], ['Jawab 500 soalan', 'Answer 500 questions'], (p) => p.qTotal >= 500],
    ['perfect', '🎯', ['Sempurna', 'Perfect'], ['Dapat 100% dalam latihan', 'Score 100% in a practice'], (p) => Object.values(p.ch).some((u) => u.best === 100)],
    ['streak7', '🔥', ['Seminggu Berturut', '7-Day Streak'], ['Belajar 7 hari berturut-turut', 'Study 7 days in a row'], (p) => p.streak.count >= 7],
    ['kbat10', '🧠', ['Pemikir KBAT', 'HOTS Thinker'], ['10 soalan KBAT betul', '10 HOTS questions right'], (p) => p.kbatRight >= 10],
    ['test80', '📝', ['Juara Ujian', 'Test Champ'], ['Skor ≥ 80% dalam ujian rawak', 'Score ≥ 80% in a random test'], (p) => p.tests.some((t) => pct(t.marks, t.max) >= 80)],
    ['k1', '🎓', ['Calon SPM', 'SPM Candidate'], ['Jawab satu Kertas 1 penuh', 'Finish a full Paper 1'], (p) => p.papers.some((x) => x.kind === 'K1')],
    ['aplus', '🏆', ['A+ SPM', 'SPM A+'], ['Gred A+ dalam kertas gaya SPM', 'Get an A+ in an SPM-style paper'], (p) => p.papers.some((x) => x.grade === 'A+')],
    ['explorer', '🧭', ['Penjelajah', 'Explorer'], ['Cuba bab dari setiap tingkatan', 'Try a chapter from every form'], (p) => FORMS.every((f) => Object.keys(p.ch).some((k) => k.startsWith(f + '-')))],
    ['master', '👑', ['Tuan Tingkatan', 'Form Master'], ['≥ 80% dalam semua bab satu tingkatan', '≥ 80% in every chapter of one form'], (p) => FORMS.some((f) => MM.forms[f].every((c) => (p.ch[c.key]?.best || 0) >= 80))],
    ['gamer', '🎮', ['Pemain', 'Gamer'], ['Main 5 permainan berbeza', 'Play 5 different games'], (p) => Object.keys(p.games).length >= 5],
  ];
  function checkBadges() { const p = S.p; let got = 0; BADGES.forEach(([id, icon, nm]) => { if (!p.badges[id] && BADGES.find((b) => b[0] === id)[4](p)) { p.badges[id] = Date.now(); got++; setTimeout(() => { toast(`${icon} ${L('Lencana baharu', 'New badge')}: <b>${L(nm[0], nm[1])}</b>`); confetti(); window.SFX && SFX.win(); }, 400 + got * 900); } }); if (got) Store.put(p); }

  // ---------------- card rewards (album) ----------------
  const revealQ = [];
  function award(luck, reason) {
    if (!S.p || !window.STICKERS) return;
    const st = STICKERS.pick(luck); S.p.stickers = S.p.stickers || {};
    const n = (S.p.stickers[st.id] || 0) + 1; S.p.stickers[st.id] = n; Store.put(S.p);
    const grew = n > 1 && STICKERS.stageOf(st, n) > STICKERS.stageOf(st, n - 1);
    revealQ.push({ st, n, reason, grew }); if (revealQ.length === 1) setTimeout(showReveal, 650);
  }
  function showReveal() {
    const item = revealQ[0]; if (!item) return; const { st, n, reason, grew } = item; const have = Object.keys(S.p.stickers || {}).length, tier = STICKERS.STAGE[STICKERS.stageOf(st, n)];
    const d = document.createElement('div'); d.className = 'gover modal reveal';
    d.innerHTML = `<div class="gover-c reveal-c r${STICKERS.stageOf(st, n) + 1} ${grew ? 'grew' : ''}"><div class="reveal-t">${grew ? `${tier[2]} ${L(`Kad naik taraf: ${tier[0]}!`, `Card upgraded: ${tier[1]}!`)}` : n === 1 ? L('🎁 Kad baharu!', '🎁 New card!') : L(`🎁 Dapat lagi! ×${n} — makin hampir naik taraf`, `🎁 Got it again! ×${n} — closer to an upgrade`)}</div><div class="fine">${esc(reason)}</div>
      <div class="pack"><div class="pack-in">${STICKERS.html(st, { big: true, count: n })}</div></div><div class="fine">🃏 ${have}/${STICKERS.list.length}</div>
      <div class="actions-row center"><button class="btn primary" data-r="ok">${L('Mantap! 🔥', 'Awesome! 🔥')}</button><button class="btn" data-r="album">🃏 ${L('Album', 'Album')}</button></div></div>`;
    document.body.appendChild(d); window.SFX && (grew && SFX.grow ? SFX.grow() : SFX.win()); setTimeout(() => STICKERS.sound(st.id, n), 650); if (grew || st.r >= 3 || n === 1) confetti();
    const close = (toAlbum) => { d.remove(); revealQ.shift(); if (toAlbum) go('#/album'); if (revealQ.length) setTimeout(showReveal, 300); };
    d.querySelector('[data-r=ok]').onclick = () => close(false); d.querySelector('[data-r=album]').onclick = () => close(true);
  }
  function viewAlbum() {
    const mine = S.p.stickers || {}, all = STICKERS.list, got = all.filter((x) => mine[x.id]).length;
    const byS = [0, 1, 2, 3].map((k) => all.filter((x) => mine[x.id] && STICKERS.stageOf(x, mine[x.id]) === k).length);
    return shell(`<h2 class="page-t">🃏 ${L('Album Kad Legenda Matematik', 'Maths Legends Card Album')}</h2>
      <p class="lead">${L('Kumpul kad tokoh, nombor dan idea terkenal! Dapatkan kad apabila <b>lulus latihan (80%+)</b>, <b>ujian (70%+)</b>, <b>Cabaran Harian</b>, <b>kertas SPM</b> atau <b>rekod permainan</b>. Ketik kad untuk bunyinya.', 'Collect famous mathematicians, numbers and ideas! Earn cards by <b>passing practice (80%+)</b>, <b>tests (70%+)</b>, the <b>Daily Challenge</b>, <b>SPM papers</b> or <b>game records</b>. Tap a card to hear it.')}</p>
      <div class="albumbar"><div class="ab-big">${got}<small>/${all.length}</small></div><div style="flex:1"><div class="ab-track"><i style="width:${pct(got, all.length)}%"></i></div><div class="ab-r">${byS.map((g, k) => `<span style="--rc:${STICKERS.RARITY[k + 1][2]}">${STICKERS.STAGE[k][2]} ${L(STICKERS.STAGE[k][0], STICKERS.STAGE[k][1])} · ${L(STICKERS.RARITY[k + 1][0], STICKERS.RARITY[k + 1][1])} <b>${g}</b></span>`).join('')}</div></div></div>
      <div class="grow-how"><span>◆ ${L('Asas', 'Base')}</span><i>›</i><span>🥈 ${L('Perak', 'Silver')}</span><i>›</i><span>🥇 ${L('Emas', 'Gold')}</span><i>›</i><span>💎 ${L('Prisma', 'Prismatic')}</span><small>${L('Dapat kad yang sama lagi untuk naik taraf kemasan kad. Kad yang jarang naik taraf lebih cepat.', 'Get the same card again to upgrade its finish. Rarer cards upgrade faster.')}</small></div>
      <div class="album">${all.map((x) => STICKERS.html(x, { locked: !mine[x.id], count: mine[x.id] || 0 })).join('')}</div>`, '#/album');
  }

  // ---------------- certificates (Sijil Tamat Tingkatan) ----------------
  const CERT_PASS = 70, CERT_TEST = 60;
  function certStatus(f) {
    const chs = MM.forms[f]; const pr = chs.map((c) => ({ c, ...chProg(c.key) })); const passed = pr.filter((x) => x.best >= CERT_PASS).length;
    const tests = S.p.tests.filter((x) => x.f === f).map((x) => pct(x.marks, x.max)); const bestTest = tests.length ? Math.max(...tests) : 0;
    const avg = Math.round(pr.reduce((a, x) => a + x.best, 0) / chs.length);
    return { f, pr, passed, total: chs.length, bestTest, testOk: bestTest >= CERT_TEST, avg, done: passed === chs.length && bestTest >= CERT_TEST, cert: (S.p.certs || {})[f] };
  }
  const certGrade = (avg) => (avg >= 90 ? [L('Cemerlang', 'Distinction'), '🥇'] : avg >= 80 ? [L('Kepujian', 'Merit'), '🥈'] : [L('Lulus', 'Pass'), '🥉']);
  function checkCert(f) {
    if (!S.p || !MM.forms[f]) return; S.p.certs = S.p.certs || {}; if (S.p.certs[f]) return; const st = certStatus(f); if (!st.done) return;
    S.p.certs[f] = { date: Date.now(), avg: st.avg, bestTest: st.bestTest, no: `MMT-${f}-${Date.now().toString(36).toUpperCase().slice(-6)}` }; Store.put(S.p);
    setTimeout(() => { const d = document.createElement('div'); d.className = 'gover modal reveal'; d.innerHTML = `<div class="gover-c reveal-c r4"><div class="cert-medal">🎓</div><div class="reveal-t">${L(`Tahniah! Tamat ${T(f)}!`, `Congratulations! ${T(f)} complete!`)}</div><p>${L(`${esc(S.p.name)} telah menguasai semua bab Matematik ${T(f)}.`, `${esc(S.p.name)} has mastered every ${T(f)} maths chapter.`)}<br><b>${certGrade(st.avg)[1]} ${certGrade(st.avg)[0]}</b></p><div class="actions-row center"><button class="btn primary" data-c="go">🎓 ${L('Lihat sijil', 'View certificate')}</button><button class="btn" data-c="ok">${L('Nanti', 'Later')}</button></div></div>`; document.body.appendChild(d); window.SFX && SFX.win(); confetti(); d.querySelector('[data-c=go]').onclick = () => { d.remove(); go('#/sijil'); }; d.querySelector('[data-c=ok]').onclick = () => d.remove(); award(2, L(`Hadiah tamat ${T(f)} 🎓`, `${T(f)} completion prize 🎓`)); }, 900);
  }
  const certStrip = (f) => { const st = certStatus(f); return `<a class="certstrip ${st.cert ? 'earned' : ''}" href="#/sijil"><span>${st.cert ? '🎓' : '🏁'}</span><div><b>${st.cert ? L(`Sijil ${T(f)} diperoleh!`, `${T(f)} certificate earned!`) : L(`Menuju Sijil Tamat ${T(f)}`, `Road to the ${T(f)} Certificate`)}</b><div class="ubar"><i style="width:${st.cert ? 100 : Math.round(((st.passed + (st.testOk ? 1 : 0)) / (st.total + 1)) * 100)}%"></i></div><small>${st.cert ? L('Ketik untuk lihat & cetak', 'Tap to view & print') : L(`${st.passed}/${st.total} bab ≥ ${CERT_PASS}% · ujian ${st.testOk ? '✅' : '⬜'}`, `${st.passed}/${st.total} chapters ≥ ${CERT_PASS}% · test ${st.testOk ? '✅' : '⬜'}`)}</small></div></a>`; };
  function viewCerts() {
    const cards = FORMS.map((f) => { const st = certStatus(f), c = st.cert; return `<div class="certcard ${c ? 'earned' : ''}"><div class="cc-top"><span class="cc-icon">${c ? '🎓' : '🔒'}</span><div><b>${L(`Sijil Tamat ${T(f)}`, `${T(f)} Certificate`)}</b><div class="fine">${c ? `${certGrade(c.avg)[1]} ${certGrade(c.avg)[0]} · ${fmtDate(c.date)}` : L(`${st.passed}/${st.total} bab lulus · ujian terbaik ${st.bestTest}%`, `${st.passed}/${st.total} chapters passed · best test ${st.bestTest}%`)}</div></div></div>
      <div class="ubar"><i style="width:${c ? 100 : Math.round(((st.passed + (st.testOk ? 1 : 0)) / (st.total + 1)) * 100)}%;background:${c ? '#ffb300' : '#4c9aff'}"></i></div>
      ${c ? `<button class="btn primary" data-act="print-cert" data-f="${f}">🖨️ ${L('Lihat / cetak sijil', 'View / print certificate')}</button>` : `<details><summary>${L('Apa lagi yang perlu?', 'What is still needed?')}</summary><ul class="cc-list">${st.pr.map((x) => `<li class="${x.best >= CERT_PASS ? 'ok' : ''}">${x.best >= CERT_PASS ? '✅' : '⬜'} <a href="#/bab/${f}/${x.c.id}">${x.c.no}. ${x.c.title}</a> <small>${x.best}%</small></li>`).join('')}<li class="${st.testOk ? 'ok' : ''}">${st.testOk ? '✅' : '⬜'} <a href="#/ujian?f=${f}">${L(`Satu ujian ${T(f)} ≥ ${CERT_TEST}%`, `One ${T(f)} test ≥ ${CERT_TEST}%`)}</a> <small>${st.bestTest}%</small></li></ul></details>`}</div>`; }).join('');
    return shell(`<h2 class="page-t">🎓 ${L('Sijil Saya', 'My Certificates')}</h2><p class="lead">${L(`Dapatkan <b>Sijil Tamat Tingkatan</b> apabila semua bab mencapai <b>${CERT_PASS}%</b> dalam latihan dan satu ujian rawak tingkatan itu mencapai <b>${CERT_TEST}%</b>.`, `Earn a <b>Form Certificate</b> when every chapter reaches <b>${CERT_PASS}%</b> in practice and one random test for that form reaches <b>${CERT_TEST}%</b>.`)}</p><div class="certs">${cards}</div>`, '#/sijil');
  }
  function certHTML(f) {
    const c = (S.p.certs || {})[f]; if (!c) return ''; const [g, medal] = certGrade(c.avg); const dateTxt = new Date(c.date).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<div class="cert-page"><div class="cert"><div class="cert-in"><div class="cert-corner tl">π</div><div class="cert-corner tr">∑</div><div class="cert-corner bl">√</div><div class="cert-corner br">∞</div>
      ${CFG.schoolName ? `<div class="cert-school">${esc(CFG.schoolName)}</div>` : ''}
      <svg class="cert-seal" viewBox="0 0 100 100"><g fill="#ffb300">${Array.from({ length: 16 }, (_, i) => `<path d="M50 50 L${50 + 48 * Math.cos((i * Math.PI) / 8 - 0.12)} ${50 + 48 * Math.sin((i * Math.PI) / 8 - 0.12)} L${50 + 48 * Math.cos((i * Math.PI) / 8 + 0.12)} ${50 + 48 * Math.sin((i * Math.PI) / 8 + 0.12)}Z"/>`).join('')}</g><circle cx="50" cy="50" r="36" fill="#ff7a59" stroke="#fff" stroke-width="3"/><text x="50" y="45" text-anchor="middle" font-size="9" font-weight="900" fill="#fff">${L('TINGKATAN', 'FORM')}</text><text x="50" y="72" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">${f}</text></svg>
      <div class="cert-title">${L('Sijil Pencapaian', 'Certificate of Achievement')}</div><div class="cert-sub">${L('Matematik KSSM', 'KSSM Mathematics')} · ${esc(APP)}</div>
      <div class="cert-small">${L('Dengan bangganya disahkan bahawa', 'This is proudly presented to')}</div><div class="cert-name">${esc(S.p.name)}</div>
      <div class="cert-small">${L(`telah berjaya menamatkan dan menguasai semua bab <b>Matematik ${T(f)}</b>`, `for successfully completing and mastering every chapter of <b>${T(f)} Mathematics</b>`)}</div><div class="cert-grade">${medal} ${g}</div>
      <div class="cert-stats"><span><b>${c.avg}%</b>${L('purata latihan', 'practice average')}</span><span><b>${c.bestTest}%</b>${L('ujian terbaik', 'best test')}</span><span><b>${MM.forms[f].length}</b>${L('bab dikuasai', 'chapters mastered')}</span><span><b>${Object.keys(S.p.stickers || {}).length}</b>${L('kad legenda', 'legend cards')}</span></div>
      <div class="cert-foot"><div><i></i>${L('Guru', 'Teacher')}</div><div class="cert-date">${dateTxt}<br><small>${L('No. sijil', 'Certificate no.')} ${c.no}</small></div><div><i></i>${L('Ibu bapa / penjaga', 'Parent / guardian')}</div></div></div></div></div>`;
  }

  // ---------------- daily challenge ----------------
  const dailyKey = () => today();
  function startDaily() {
    const f = S.p.form; R.seed('daily|' + dailyKey() + '|' + f + '|' + S.p.id);
    const chs = R.shuffle(MM.forms[f]).slice(0, 5); const qs = chs.map((ch, i) => genOne(ch, i === 4 ? 'kbat' : 'nokbat', false)); R.seed(null);
    S.session = { f, id: 'harian', daily: true, kbatOnly: false, subj: false, qs, i: 0, picks: [], correct: 0, start: Date.now(), lang: window.LANG() };
  }
  const dailyCard = () => { const d = (S.p.daily || {})[dailyKey()]; return `<a class="daily ${d ? 'done' : ''}" href="#/harian"><span>${d ? '✅' : '⚡'}</span><div><b>${L('Cabaran Harian', 'Daily Challenge')}</b><small>${d ? L(`Siap hari ini: ${d}/5 · kembali esok untuk set baharu!`, `Done today: ${d}/5 · come back tomorrow for a new set!`) : L('5 soalan dari bab berbeza · 1 KBAT · hadiah kad legenda', '5 questions from different chapters · 1 HOTS · win a legend card')}</small></div></a>`; };

  // ---------------- answers ----------------
  const UNITS = /(cm²|cm³|m²|m³|km²|km\/j|km\/h|m\/s²|m\/s|unit²|cm|mm|km|kg|mℓ|ml|ℓ|g|m|°|%|saat|s|minit|min|minutes?|jam|hours?|h|unit|units|tahun|years?|bulan|months?|rm)$/;
  const norm = (s) => String(s ?? '').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[−–]/g, '-').replace(/ |&thinsp;/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const squash = (s) => { let t = norm(s).replace(/^rm\s*/, '').replace(/\s/g, ''); let prev; do { prev = t; t = t.replace(UNITS, ''); } while (t !== prev && t.length); return t.replace(/,(?=\d{3}\b)/g, ''); };
  // numbers in a string, each with the tolerance implied by how it is written (3.04 → ±0.011, 12000 → exact)
  const numsT = (s) => (norm(s).replace(/(\d)[ ,](?=\d{3}\b)/g, '$1').match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map((t) => { if (t.includes('/')) { const [a, b] = t.split('/'); return [+a / +b, 1e-9]; } const dp = (t.split('.')[1] || '').length; return [+t, dp ? 1.1 * 10 ** -dp : 1e-9]; });
  const nums = (s) => numsT(s).map((x) => x[0]);
  function checkAns(q, input) {
    const u = String(input ?? '').trim(); if (!u) return false;
    const cands = [q.answer, ...(q.accept || [])];
    for (const a of cands) {
      if (squash(a) === squash(u)) return true;
      const sa = squash(a).replace(/^[a-z]=/, ''), su = squash(u).replace(/^[a-z]=/, ''); if (sa === su) return true;
      const letters = (s) => norm(s).replace(/<sub>.*?<\/sub>/g, '').replace(/_\d+/g, '').replace(/rm|dan|and|atau|or|baki|remainder|[a-z]\s*=|cm²|cm³|m²|cm|mm|km|kg|m\/s²|m\/s|km\/j|km\/h|unit|units|jam|hours|minit|minutes|saat|tahun|bulan|years|months|s\b|m\b|g\b|h\b|°|%/g, '').replace(/[\d\s.,()\-/=:;]/g, '');
      if (letters(a)) continue; // expression answer: exact match only
      if (letters(u)) continue;
      const na = numsT(a), nu = numsT(u);
      if (!na.length || na.length !== nu.length) continue;
      const close = ([x, tx], [y, ty]) => Math.abs(x - y) <= Math.max(tx, ty < 1e-6 ? 1e-9 : ty);
      const unordered = q.unordered || /,\s*[a-z]\s*=/.test(norm(a));
      const A = unordered ? [...na].sort((x, y) => x[0] - y[0]) : na, U = unordered ? [...nu].sort((x, y) => x[0] - y[0]) : nu;
      if (A.every((x, i) => close(x, U[i]))) return true;
    }
    if (q.num !== undefined) { const nu = numsT(u), na = numsT(q.answer); const tol = Math.max(na.length === 1 ? na[0][1] : 0.011, nu.length === 1 && nu[0][1] > 1e-6 ? nu[0][1] : 1e-9); if (nu.length === 1 && Math.abs(nu[0][0] - q.num) <= tol) return true; }
    return false;
  }
  const isRight = (q, pick) => (pick === undefined || pick === null || pick === '' ? false : q.subj ? checkAns(q, pick) : q.choices[pick] === q.answer);
  const shownPick = (q, pick) => (pick === undefined || pick === null || pick === '' ? '—' : q.subj ? esc(pick) : math(q.choices[pick]));
  const marksOf = (q) => (q.subj ? (q.kbat ? 4 : Math.max(1, Math.min(3, q.steps.length))) : 1);
  function subjHint(q) {
    const a = norm(q.answer);
    if (/^\(.*,.*\)$/.test(a)) return L('contoh: (3, −2)', 'e.g. (3, −2)');
    if (/x = .*x =/.test(a)) return L('contoh: x = 2, x = −3', 'e.g. x = 2, x = −3');
    if (/x = .*y =/.test(a)) return L('contoh: x = 2, y = −1', 'e.g. x = 2, y = −1');
    if (/^rm/.test(a)) return L('contoh: RM1 234.50', 'e.g. RM1 234.50');
    if (/\d\/\d/.test(a)) return L('contoh: 3/4 atau −1/2 (atau perpuluhan)', 'e.g. 3/4 or −1/2 (or a decimal)');
    if (/_\d/.test(a)) return L('contoh: 1011 (dalam asas yang diminta)', 'e.g. 1011 (in the base asked)');
    if (/\d : \d/.test(a)) return L('contoh: 2 : 3', 'e.g. 2 : 3');
    if (!/\d/.test(a)) return L('Tulis jawapan dalam perkataan', 'Answer in words');
    return L('Tulis jawapan anda (unit tidak wajib)', 'Type your answer (units optional)');
  }

  // ---------------- question generation ----------------
  function genOne(ch, mode = 'all', subj = false) {
    let pool = mode === 'kbat' ? ch.kbat.map((f) => [f, 1, true]) : mode === 'nokbat' ? ch.gens.map((g) => [g[0], g[1], false]) : [...ch.gens.map((g) => [g[0], g[1], false]), ...ch.kbat.map((f) => [f, 0.6, true])];
    let q, tries = 0;
    do { const tot = pool.reduce((a, g) => a + g[1], 0); let r = R.r() * tot, pick = pool[0]; for (const g of pool) { r -= g[1]; if (r <= 0) { pick = g; break; } } q = pick[0](); q.kbat = !!q.kbat || pick[2]; q.gid = ch.gens.findIndex((g) => g[0] === pick[0]); tries++; } while (subj && q.objOnly && tries < 30);
    q.ch = ch.key; q.chTitle = ch.title; q.subj = subj && !q.objOnly; return q;
  }
  function genSet(chs, n, kbatShare = 0.2, subj = false) {
    const out = [], seen = new Set(); let guard = 0;
    for (let i = 0; out.length < n && guard < n * 30; guard++) {
      const ch = chs[i % chs.length]; const wantK = kbatShare > 0 && (i + 1) % Math.round(1 / kbatShare) === 0;
      let q; try { q = genOne(ch, wantK ? 'kbat' : 'nokbat', subj); } catch (e) { console.warn(e); continue; }
      const key = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(key) && guard < n * 20) continue; seen.add(key); out.push(q); i++;
    }
    return out;
  }
  // test code: F<form>-<n>-<K|B><O|S|C>-<seed>
  function makeCode(f, n, kbat, kind = 'O') { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return `F${f}-${n}-${kbat ? 'K' : 'B'}${kind === 'O' ? '' : kind}-${s}`; }
  function parseCode(code) { const m = String(code).trim().toUpperCase().match(/^F([1-5])-(\d{1,2})-([KB])([OSC])?-([A-Z0-9]{3,8})$/); if (!m) return null; const n = +m[2]; if (n < 5 || n > 40) return null; return { f: +m[1], n, kbat: m[3] === 'K', kind: m[4] || 'O', code: m[0] }; }
  function genTest(code, ids) {
    const c = parseCode(code); if (!c) return null;
    const chs = (ids && ids.length ? ids : MM.forms[c.f].map((x) => x.id)).map((id) => MM.chapter(c.f, id)).filter(Boolean);
    R.seed(c.code + '|' + chs.map((x) => x.id).join(','));
    const ks = c.kbat ? 0.2 : 0; let qs;
    if (c.kind === 'C') { const nA = Math.ceil(c.n * 0.6); qs = [...R.shuffle(genSet(chs, nA, ks, false)), ...R.shuffle(genSet(chs, c.n - nA, ks, true))]; } else qs = R.shuffle(genSet(chs, c.n, ks, c.kind === 'S'));
    R.seed(null); return { ...c, qs, ids: chs.map((x) => x.id) };
  }
  const kindLabel = (k) => ({ O: L('Objektif', 'Objective'), S: L('Subjektif', 'Subjective'), C: L('Campuran (A + B)', 'Mixed (A + B)') }[k]);

  // ---------------- layout ----------------
  function shell(inner, active = '') {
    const p = S.p, en = window.LANG() === 'en', mon = HAS_SYNC() && (ROLE() === 'teacher' || (p && p.kind === 'parent')) ? [...(ROLE() === 'teacher' ? [['#/kelas', '🏫', L('Kelas', 'Class')]] : []), ['#/pantau', '📊', L('Pantau', 'Monitor')]] : [];
    // admin has its own page with its own log-in: matemagik/#/admin (not in the app menus)
    const nav = [['#/', '🏠', L('Utama', 'Home')], ['#/spm', '🎓', 'SPM'], ['#/ujian', '📝', L('Ujian', 'Tests')], ['#/makmal', '🧪', L('Makmal', 'Labs')], ['#/main', '🎮', L('Main', 'Games')], ['#/album', '🃏', L('Album', 'Album')], ['#/laporan', '📈', L('Laporan', 'Report')], ['#/cetak', '🖨️', L('Cetak', 'Print')], ['#/profil', '👤', L('Profil', 'Profile')], ...mon];
    const navB = nav.filter((n) => !['#/cetak', '#/makmal', '#/album'].includes(n[0]));
    return `<header class="top"><a class="brand" href="#/"><span class="logo">∑</span><span>${esc(APP)}</span></a>
      <nav class="topnav">${nav.map(([h, i, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${i} <span>${l}</span></a>`).join('')}</nav>
      <div class="stats"><div class="langsw" role="group" aria-label="Bahasa / Language"><button data-act="lang" data-l="ms" class="${en ? '' : 'on'}">BM</button><button data-act="lang" data-l="en" class="${en ? 'on' : ''}">EN</button></div>${HAS_SYNC() && p.owner ? `<a class="pill planpill ${PREM() ? 'on' : ''}" href="#/premium">${PREM() ? '⭐' : '🆓'}<span> ${PREM() ? 'Premium' : L('Percuma', 'Free')}</span></a>` : ''}<a class="pill avpill" href="#/profil" title="${esc(p.name)}">${avatarHtml(p, 26)}</a><span class="pill" title="XP">⭐ ${p.xp}</span><span class="pill" title="${L('Hari berturut-turut', 'Day streak')}">🔥 ${p.streak.count || 0}</span>${S.deferredInstall ? `<button class="pill install" data-act="install">⬇ ${L('Pasang', 'Install')}</button>` : ''}</div></header>
      <main class="wrap">${inner}</main>
      <nav class="bottomnav">${navB.map(([h, i, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}"><b>${i}</b>${l}</a>`).join('')}</nav>`;
  }
  const formTabs = (f, base) => `<div class="tahun-tabs">${FORMS.map((k) => `<a href="${base}${k}" class="tt c${k} ${k === f ? 'on' : ''}">${T(k)}</a>`).join('')}</div>`;


  // ---------------- install · update · accounts ----------------
  const IS_NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || !!window.AndroidBridge; // AndroidBridge: the app, even before Capacitor is ready
  const IS_ANDROID = /Android/i.test(navigator.userAgent);
  const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const HAS_SYNC = () => !!(window.Sync && Sync.enabled);
  const verNum = (v) => String(v || '').replace(/^v/i, '').split('.').map((x) => parseInt(x, 10) || 0);
  const newer = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  const appVersion = () => { try { return (window.AndroidBridge && AndroidBridge.appVersion && AndroidBridge.appVersion()) || CFG.version || ''; } catch (e) { return CFG.version || ''; } };
  function modal(html) { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c install-c">${html}</div>`; document.body.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.remove(); }); return d; }
  function installCard() {
    const apk = !IS_NATIVE && !IS_IOS && CFG.apkUrl ? `<a class="btn primary" href="${esc(CFG.apkUrl)}" download data-act="apk">🤖 ${L('Muat turun APK Android', 'Download Android APK')}<small class="apk-ver" style="display:block;font-size:12px;font-weight:700;opacity:.9">${CFG.apkVersion ? L('Versi ', 'Version ') + esc(CFG.apkVersion) : L('Menyemak versi…', 'Checking version…')}</small></a>` : '';
    if (apk && !CFG.apkVersion && CFG.versionUrl && !installCard.busy) { // latest APK version, read live so it is right after every release
      installCard.busy = true;
      fetch(CFG.versionUrl + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json()).then((info) => { if (info && info.version) CFG.apkVersion = info.version; }).catch(() => {}).then(() => { const el = document.querySelector('.apk-ver'); if (el) { if (CFG.apkVersion) el.textContent = L('Versi ', 'Version ') + CFG.apkVersion; else el.remove(); } });
    }
    const pwa = !IS_NATIVE && S.deferredInstall ? `<button class="btn" data-act="install">🌐 ${L('Pasang sebagai web app', 'Install as web app')}</button>` : '';
    const upd = IS_NATIVE ? `<button class="btn" data-act="check-update">🔄 ${L('Semak kemas kini', 'Check for updates')}</button>` : '';
    return `<div class="card"><h3>📱 ${L('Pasang aplikasi', 'Install the app')} <span class="pill">v${esc(appVersion())}${IS_NATIVE ? ' · Android' : ''}</span></h3>
      ${IS_NATIVE ? `<p class="fine">${L('Anda menggunakan app Android. Kemas kini diperiksa secara automatik.', 'You are using the Android app. Updates are checked automatically.')}</p>` : `<p class="fine"><b>Android:</b> ${L('muat turun APK (berfungsi tanpa internet), atau menu ⋮ → <i>Pasang aplikasi</i>.', 'download the APK (works offline), or menu ⋮ → <i>Install app</i>.')}<br><b>iPhone / iPad (Safari):</b> ${L('butang Kongsi → <i>Add to Home Screen</i>', 'Share → <i>Add to Home Screen</i>')}<br><b>${L('Komputer', 'Computer')} (Chrome/Edge):</b> ${L('ikon pasang ⊕ di bar alamat', 'the install ⊕ icon in the address bar')}</p>`}
      <div class="actions-row">${apk}${pwa}${upd}</div><p class="fine">🌐 ${L('Versi laman', 'Site version')}: <b>${esc(CFG.webVersion || '-')}</b></p></div>`;
  }
  const UPD = { checking: false, modal: null };
  async function checkUpdate(manual) {
    if (!IS_NATIVE || !CFG.versionUrl || UPD.checking || UPD.modal) return;
    const now = Date.now(), last = +(localStorage.getItem('mmm_upd_last') || 0);
    if (!manual && now - last < 3 * 3600e3) return;
    UPD.checking = true;
    try {
      const info = await (await fetch(CFG.versionUrl + '?t=' + now, { cache: 'no-store' })).json();
      localStorage.setItem('mmm_upd_last', String(now));
      const cur = appVersion();
      if (info && info.version && newer(info.version, cur)) { if (!manual && localStorage.getItem('mmm_upd_snooze') === info.version + '|' + today()) return; showUpdate(info, cur); }
      else if (manual) toast(L(`✅ Anda guna versi terkini (${cur}).`, `✅ You have the latest version (${cur}).`));
    } catch (e) { if (manual) toast(L('Tidak dapat semak kemas kini. Periksa internet.', 'Could not check for updates. Check the internet.')); } finally { UPD.checking = false; }
  }
  function showUpdate(info, cur) {
    const url = info.apk || CFG.apkUrl; const notes = L(info.notes_ms || '', info.notes_en || info.notes_ms || '');
    const d = modal(`<p class="mt">🎉 ${L('Versi baharu tersedia!', 'New version available!')}</p><p>${L('Versi anda', 'Your version')}: <b>${esc(cur)}</b> → <b>${esc(info.version)}</b></p>${notes ? `<p class="fine">${esc(notes)}</p>` : ''}
      <div class="updbar" hidden><div class="updfill"></div></div><p class="updmsg fine"></p>
      <div class="actions-row center"><button class="btn primary" data-go>⬇ ${L('Kemas kini sekarang', 'Update now')}</button><button class="btn" data-later>${L('Nanti', 'Later')}</button></div><p class="fine">${L('Kemajuan anda tidak hilang.', 'Your progress is kept.')}</p>`);
    UPD.modal = d; const close = () => { d.remove(); UPD.modal = null; window.MM_onUpdate = null; };
    const bar = d.querySelector('.updbar'), fill = d.querySelector('.updfill'), msg = d.querySelector('.updmsg'), btn = d.querySelector('[data-go]');
    d.querySelector('[data-later]').onclick = () => { localStorage.setItem('mmm_upd_snooze', info.version + '|' + today()); close(); };
    window.MM_onUpdate = (state, p) => {
      if (state === 'progress') { bar.hidden = false; fill.style.width = p + '%'; msg.textContent = L(`Memuat turun… ${p}%`, `Downloading… ${p}%`); }
      else if (state === 'perm') msg.innerHTML = L('Benarkan app ini memasang apl (hidupkan suis), kemudian tekan kembali ◀.', 'Allow this app to install apps (turn the switch on), then press back ◀.');
      else if (state === 'install') { msg.textContent = L('Tekan "Kemas kini" / "Pasang" pada skrin Android.', 'Tap "Update" / "Install" on the Android screen.'); btn.disabled = false; btn.textContent = L('🔁 Cuba lagi', '🔁 Try again'); }
      else if (state === 'error') { msg.textContent = L('Muat turun gagal. Cuba buka dalam pelayar.', 'Download failed. Try opening it in the browser.'); btn.disabled = false; btn.textContent = L('🌐 Buka dalam pelayar', '🌐 Open in browser'); btn.dataset.browser = '1'; }
    };
    btn.onclick = () => { if (btn.dataset.browser || !(window.AndroidBridge && AndroidBridge.installUpdate)) { window.open(url, '_blank'); return; } btn.disabled = true; bar.hidden = false; msg.textContent = L('Memuat turun…', 'Downloading…'); AndroidBridge.installUpdate(url); };
  }
  function banner(id, html, label, onBtn) {
    if (document.getElementById(id)) return;
    const b = document.createElement('div'); b.className = 'updbanner'; b.id = id;
    b.innerHTML = `<span>${html}</span><button class="btn primary sm" data-b>${label}</button><button class="x" aria-label="${L('Tutup', 'Close')}" data-x>✕</button>`;
    document.body.appendChild(b); b.querySelector('[data-b]').onclick = () => onBtn(b); b.querySelector('[data-x]').onclick = () => b.remove();
  }
  async function checkWebApk() {
    if (IS_NATIVE || !CFG.versionUrl) return;
    try {
      const info = await (await fetch(CFG.versionUrl + '?t=' + Date.now(), { cache: 'no-store' })).json();
      if (info && info.apk) CFG.apkUrl = info.apk;
      if (!IS_ANDROID || !info || !info.version || localStorage.getItem('mmm_apk_seen') === info.version) return;
      banner('apkBanner', `📱 ${L('App Android tersedia', 'Android app available')} <b>v${esc(info.version)}</b>`, `⬇ ${L('Muat turun', 'Download')}`, (b) => { localStorage.setItem('mmm_apk_seen', info.version); b.remove(); location.href = info.apk || CFG.apkUrl; });
      document.querySelector('#apkBanner [data-x]').addEventListener('click', () => localStorage.setItem('mmm_apk_seen', info.version));
    } catch (e) { /* offline */ }
  }
  // remember where the player was, so an update reload opens the same page (an iPhone home-screen app reloads at Home)
  try { const back = sessionStorage.getItem('mm_vr_hash'); if (back) { sessionStorage.removeItem('mm_vr_hash'); if (back !== location.hash && back.length > 2) history.replaceState(null, '', location.pathname + location.search + back); } } catch (e) { /* */ }
  let lastTouch = 0; ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, () => { lastTouch = Date.now(); }, { passive: true, capture: true }));
  function watchVersion() {
    const cur = CFG.webVersion; if (!cur || !location.protocol.startsWith('http')) return; let shown = false;
    const check = async () => {
      if (S.reloading || shown) return;
      try {
        const t = await (await fetch('config.js?v=' + Date.now(), { cache: 'no-store' })).text(), m = t.match(/webVersion:\s*'([^']+)'/);
        if (!m || m[1] === cur) return;
        const busy = /^#\/(latihan|kbat|ujian\/jalan|spm\/k[12]|main\/|live|piksel|kancil)/.test(location.hash) || !!(S.session || S.test || (S.paper && S.paper.begun)) || document.documentElement.classList.contains('pk-open');
        const go2 = () => { S.reloading = true; try { if (S.p && window.Sync && Sync.flush) Sync.flush(S.p.id, S.p); } catch (e) { /* */ } const clear = window.caches ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).catch(() => {}) : Promise.resolve();
          // the Android app keeps files for up to 10 min (no service worker): fetch every file fresh first, so the reload really gets the new version
          const urls = [location.href.split('#')[0], ...[...document.scripts].map((x) => x.src), ...[...document.querySelectorAll('link[rel=stylesheet]')].map((x) => x.href)].filter((u) => u && u.startsWith(location.origin));
          try { sessionStorage.setItem('mm_vr', m[1]); sessionStorage.setItem('mm_vr_hash', location.hash); } catch (e) { /* */ }
          clear.then(() => Promise.all(urls.map((u) => fetch(u, { cache: 'reload' }).catch(() => {})))).then(() => setTimeout(() => location.reload(), 150)); };
        let tried = ''; try { tried = sessionStorage.getItem('mm_vr') || ''; } catch (e) { /* */ }
        if (tried === m[1]) { shown = true; return; } // already reloaded once for this version — never loop
        const active = Date.now() - lastTouch < 90e3; // someone is tapping around right now → never pull the page from under them
        if (!busy && !active) { go2(); return; }
        shown = true; banner('webBanner', `🆕 ${L('Versi baharu sudah sedia!', 'A new version is ready!')}`, `🔄 ${L('Muat semula', 'Refresh')}`, go2);
      } catch (e) { /* offline */ }
    };
    S.checkSite = () => { shown = false; return check(); }; // also run by the 'Check for updates' button
    setTimeout(check, 2500); setInterval(check, 4 * 60e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }
  function watchWebUpdate() {
    const c0 = navigator.serviceWorker.controller; const had = !!(c0 && /\/sw\.js$/.test(c0.scriptURL) && new URL(c0.scriptURL).pathname === new URL('sw.js', location.href).pathname); // ignore the parent Tahun 1–6 worker handing over
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had) return;
      // safe moments (log-in page, home, notes, profile…) → refresh by itself; during practice / a test / an SPM paper / a game → ask first
      const busy = /^#\/(latihan|kbat|ujian\/jalan|spm\/k[12]|main\/|live)/.test(location.hash) || !!(S.session || S.test || (S.paper && S.paper.begun)) || !!document.querySelector('.gover.modal, .modal');
      const go2 = () => { try { if (S.p && window.Sync && Sync.flush) Sync.flush(S.p.id, S.p); } catch (e) { /* */ } setTimeout(() => location.reload(), 300); };
      if (!busy && !S.reloading) { S.reloading = true; go2(); return; }
      banner('webBanner', `🆕 ${L('Versi baharu sudah sedia!', 'A new version is ready!')}`, `🔄 ${L('Muat semula', 'Refresh')}`, go2);
    });
    navigator.serviceWorker.ready.then((reg) => { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); }); setInterval(() => reg.update().catch(() => {}), 10 * 60e3); }).catch(() => {});
  }
  // cloud: refresh current profile from the account (progress made on another device appears)
  async function pullLatest() {
    if (!HAS_SYNC() || !S.p || !S.p.owner) return;
    try { await Sync.init(); if (!Sync.user || Sync.user.uid !== S.p.owner) return; const r = await Sync.pull(S.p.id); if (!r) { Sync.saveNow(S.p).catch(() => {}); return; } const m = Sync.merge(S.p, r); if (JSON.stringify(m) !== JSON.stringify(S.p)) { S.p = m; Store.put(m); if (!S.session && !S.test && !S.paper) rerender(); } } catch (e) { /* offline */ }
  }
  // ⏱ time in the app: counted only while the page is visible and someone touched it in the last 2 minutes
  let lastAct = Date.now(), tickN = 0;
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (!S.p || document.visibilityState !== 'visible' || Date.now() - lastAct > 120000) return;
    const k = today(); S.p.time = S.p.time || {}; S.p.time[k] = (S.p.time[k] || 0) + 20;
    if (++tickN % 3 === 0) { const keys = Object.keys(S.p.time).sort(); keys.slice(0, Math.max(0, keys.length - 60)).forEach((x) => delete S.p.time[x]); Store.put(S.p); if (tickN % 15 === 0 && window.Sync && Sync.push) Sync.push(S.p); } // cloud: every 5 minutes (or with any real progress)
  }, 20000);
  document.addEventListener('change', (e) => {
    const sel = e.target.closest && e.target.closest('[data-adob]'); if (!sel) return;
    const fs = sel.closest('.dob'), g = (k) => +fs.querySelector(`[data-adob="${k}"]`).value, y = g('y'), m = g('m'); let d = g('d');
    if (!(y && m && d)) return;
    d = Math.min(d, new Date(y, m, 0).getDate());
    const v = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; fs.querySelector('input[name=dob]').value = v;
    const ao = document.getElementById('ageOut'); if (ao) ao.textContent = ageText(v);
  });
  async function loadCloudList() {
    S.cloud = { loading: true, list: [] }; render();
    try { await Sync.init(); S.cloud = { loading: false, list: Sync.user ? await Sync.listProfiles() : [] }; } catch (e) { S.cloud = { loading: false, list: [], err: e.message }; }
    // a student with one profile goes straight in (like Tahun 1–6)
    if (!S.p && Sync.user && ROLE() === 'student' && S.cloud.list.length === 1 && !S.linking) { try { const id = S.cloud.list[0].id, r = await Sync.pull(id), p = Sync.merge(Store.get(id), r); if (p) { p.owner = Sync.user.uid; S.p = p; Store.put(p); go('#/'); } } catch (e) { /* stay on the list */ } }
    render();
  }


  // ---------- date of birth → Tingkatan (Malaysia: Tingkatan 1 in the calendar year the student turns 13) ----------
  const ageThisYear = (dob) => new Date().getFullYear() - +String(dob).slice(0, 4);
  const formFromDob = (dob) => Math.min(5, Math.max(1, ageThisYear(dob) - 12));
  const MONTHS = () => L(['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
  function dobPicker(val) {
    const [y, m, d] = (val || '').split('-').map(Number), Y = new Date().getFullYear();
    const years = []; for (let yy = Y - 11; yy >= Y - 19; yy--) years.push(yy);
    const tag = (yy) => { const age = Y - yy; return age < 13 ? L('SR', 'Pri') : age > 17 ? L('lepas SPM', 'post-SPM') : `T${age - 12}`; };
    return `<fieldset class="dob"><legend>🎂 ${L('Tarikh lahir', 'Date of birth')}</legend><div class="dob-row">
      <label><span>${L('Hari', 'Day')}</span><select data-dob="d" required><option value="">--</option>${Array.from({ length: 31 }, (_, i) => `<option ${d === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      <label><span>${L('Bulan', 'Month')}</span><select data-dob="m" required><option value="">--</option>${MONTHS().map((mn, i) => `<option value="${i + 1}" ${m === i + 1 ? 'selected' : ''}>${mn}</option>`).join('')}</select></label>
      <label><span>${L('Tahun lahir', 'Birth year')}</span><select data-dob="y" required><option value="">--</option>${years.map((yy) => `<option value="${yy}" ${y === yy ? 'selected' : ''}>${yy} (${tag(yy)})</option>`).join('')}</select></label>
      </div><input type="hidden" name="dob" value="${esc(val || '')}" id="dobIn"></fieldset><div class="tahun-detect" id="formDetect"></div>
      <label>${L('Tingkatan', 'Form')}<select name="form"><option value="auto">${L('Automatik (ikut umur)', 'Automatic (by age)')}</option>${FORMS.map((f) => `<option value="${f}">${T(f)}</option>`).join('')}</select></label>`;
  }
  const pickForm = (d) => (d.form === 'auto' || !d.form ? (d.dob ? formFromDob(d.dob) : 4) : +d.form);

  // ---------------- plan · frames ----------------
  const PREM = () => !!((window.Sync && Sync.enabled && Sync.user && Sync.plan && Sync.plan.premium) || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && localStorage.getItem('mmm_dev_prem') === '1'));
  const cachedRole = (uid) => { try { const x = JSON.parse(localStorage.getItem('mm_plan_' + uid) || 'null'); return x && x.role; } catch (e) { return null; } };
  const ROLE = () => (window.Sync && Sync.acct && !Sync.acct.cached && Sync.acct.role) || (S.p && S.p.kind === 'teacher' ? 'teacher' : S.p && S.p.kind === 'parent' ? 'parent' : null) || (S.p && S.p.owner && cachedRole(S.p.owner)) || (S.p && S.p.owner ? 'student' : 'guest');
  const whoKey = () => 'mm_who_' + ((window.Sync && Sync.user && Sync.user.uid) || '');
  function WHO() { try { return localStorage.getItem(whoKey()) || (Sync.acct && Sync.acct.ptype) || ''; } catch (e) { return ''; } }
  function setWho(v) { try { localStorage.setItem(whoKey(), v); } catch (e) { /* */ } }
  const whoName = (w) => ({ ayah: L('Ayah', 'Dad'), ibu: L('Ibu', 'Mum') }[w] || '');
  function ageText(dob) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob || '')) return '—';
    const [y, m, d] = dob.split('-').map(Number), now = new Date();
    let Y = now.getFullYear() - y, M = now.getMonth() + 1 - m, D = now.getDate() - d;
    if (D < 0) { M--; D += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (M < 0) { Y--; M += 12; }
    return Y < 0 ? '—' : `${Y} ${L('tahun', 'years')} ${M} ${L('bulan', 'months')} ${D} ${L('hari', 'days')}`;
  }
  const roleName = (r) => ({ parent: whoName(WHO()) || L('Ibu bapa', 'Parent'), student: L('Pelajar', 'Student'), teacher: L('Guru', 'Teacher'), guest: L('Tetamu', 'Guest') })[r] || r;
  const planLabel = () => { const pl = (window.Sync && Sync.plan) || {}; if (!pl.premium) return L('Percuma', 'Free'); return ({ admin: 'Admin', pilot: L('Perintis (Premium)', 'Pilot (Premium)'), premium: 'Premium', temp: L('Premium sementara', 'Temporary Premium'), class: L('Premium melalui kelas', 'Premium via class') })[pl.source] || 'Premium'; };
  const FRAMES = [
    { id: 'biasa', ms: '🍃 Daun · Biasa', en: '🍃 Leaf · Common', need: 0, c: '#9aa3b5' },
    { id: 'luarbiasa', ms: '💧 Air · Luar Biasa', en: '💧 Water · Uncommon', need: 300, c: '#3cc27a' },
    { id: 'jarang', ms: '⚡ Petir · Jarang', en: '⚡ Lightning · Rare', need: 1000, c: '#2e8bff' },
    { id: 'epik', ms: '🔥 Api · Epik', en: '🔥 Fire · Epic', need: 2500, c: '#9b5cff' },
    { id: 'legenda', ms: '🌌 Kosmik · Legenda', en: '🌌 Cosmic · Legendary', need: 5000, c: '#ffb400' },
  ];
  // activity points: XP + streak + tests + SPM papers + album cards (same scale as Tahun 1–6)
  const activity = (p) => Math.round((p.xp || 0) + ((p.streak && (p.streak.best || p.streak.count)) || 0) * 25 + (p.tests || []).length * 40 + (p.papers || []).length * 60 + Object.keys(p.stickers || {}).length * 15);
  const frameOf = (p) => { if (!PREM()) return null; const un = FRAMES.filter((f) => activity(p) >= f.need); return un.find((f) => f.id === p.frame) || un[un.length - 1]; };
  // profile picture: Chibi or an animal character (no photos), inside the activity-frame ring
  const AVS = ['🦊', '🐱', '🐶', '🐼', '🐯', '🦁', '🐸', '🐵', '🐨', '🐰', '🐻', '🐧', '🐹', '🦉', '🐢', '🐙', '🦋', '🐳', '🦄', '🐲', '🦅', '🐺', '🦈', '🐝'];
  const AVS_LOCK = [['🚀', 3], ['🤖', 5], ['🧙', 7], ['🦸', 9], ['🥷', 12], ['👑', 15]];
  const AVBG = ['#ffd6e0', '#ffe8c2', '#fff3b0', '#d6f5d6', '#cdeffd', '#dcd6ff', '#f3d6ff', '#e8e8ef', '#2b2d5c'];
  const lvlOf = (p) => Math.floor(Math.sqrt(((p && p.xp) || 0) / 50)) + 1;
  const avInner = (a, p) => (a && a.chibi && window.AVATAR ? AVATAR.chibiSVG(a.chibi) : a && a.e ? esc(a.e) : esc((((p && p.name) || '?').trim()[0] || '?').toUpperCase()));
  const avatarHtml = (p, size = 40, frameId) => { const f = frameId !== undefined ? FRAMES.find((x) => x.id === frameId) : frameOf(p), a = p && p.avatar; return `<span class="av-ring ${f ? 'fr-' + f.id : ''}" style="--s:${size}px${f ? `;--fc:${f.c}` : ''}" title="${f ? L('Bingkai', 'Frame') + ': ' + L(f.ms, f.en) : ''}"><span class="av-in ${a && a.chibi ? 'chibi' : a && a.e ? 'emo' : ''}" ${a && (a.e || a.chibi) ? `style="background:${esc(a.chibi ? (window.AVATAR ? AVATAR.BG[a.chibi.bg || 0] : '#cdeffd') : a.bg || '#e8e8ef')}"` : ''}>${avInner(a, p)}</span>${f && size >= 40 && window.AVATAR && AVATAR.frameFx ? AVATAR.frameFx(f.id) : ''}</span>`; };
  function framesCard() {
    const p = S.p, pts = activity(p), cur = frameOf(p); const next = FRAMES.find((f) => pts < f.need);
    return `<div class="card"><h3>🖼️ ${L('Bingkai keaktifan', 'Activity frames')} ${PREM() ? '' : '<span class="pill">⭐ Premium</span>'}</h3>
      <p class="fine">${L('Kumpul mata keaktifan dengan berlatih, ujian, kertas SPM, cabaran harian dan kad album. Bingkai naik daripada Biasa hingga Legenda.', 'Earn activity points from practice, tests, SPM papers, daily challenges and album cards. Frames rise from Common to Legendary.')}</p>
      <div class="fr-bar"><b>${pts}</b> ${L('mata keaktifan', 'activity points')}${next ? ` · ${next.need - pts} ${L('lagi ke', 'more to')} <b style="color:${next.c}">${L(next.ms, next.en)}</b>` : ' · 👑'}</div>
      <div class="fr-list">${FRAMES.map((f) => { const ok = pts >= f.need; return `<button class="fr-pick ${cur && cur.id === f.id ? 'on' : ''}" ${ok && PREM() ? `data-act="frame" data-f="${f.id}"` : 'disabled'} style="--fc:${f.c}">${avatarHtml(p, 46, f.id)}<small>${L(f.ms, f.en)}</small><em>${ok ? (PREM() ? '' : '🔒') : f.need}</em></button>`; }).join('')}</div>
      ${PREM() ? '' : `<a class="btn primary" href="#/premium?f=frame">⭐ ${L('Naik taraf untuk pakai bingkai', 'Upgrade to wear frames')}</a>`}</div>`;
  }
  function viewAvatarM(params) {
    const A = window.AVATAR, p = S.p, lv = lvlOf(p), cur = p.avatar || {};
    if (!S.avD || S.avD.pid !== p.id) S.avD = { pid: p.id, mode: cur.chibi ? 'chibi' : 'emoji', e: cur.e || '🦊', bg: cur.bg || AVBG[4], c: { ...A.DEF, ...(cur.chibi || {}) } };
    const D = S.avD, tab = params.get('tab') || 'wajah';
    const draft = { ...p, avatar: D.mode === 'chibi' ? { chibi: D.c } : D.mode === 'emoji' ? { e: D.e, bg: D.bg } : null };
    const opt = (k, j, label) => { const need = A.PART_LOCK[`${k}:${j}`], locked = need && lv < need; return `<button class="avopt ${D.c[k] === j ? 'on' : ''} ${locked ? 'lock' : ''}" ${locked ? 'disabled' : ''} data-act="avpart" data-k="${k}" data-v="${j}">${esc(label)}${locked ? ` <small>🔒L${need}</small>` : ''}</button>`; };
    const sw = (k, list) => `<div class="avsw">${list.map((c, j) => `<button data-act="avpart" data-k="${k}" data-v="${j}" class="${D.c[k] === j ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>`;
    const P = A.PARTS, nm = (k, j) => L(P[k][j][0], P[k][j][1]);
    const tabs = { wajah: '😊 ' + L('Wajah', 'Face'), rambut: '💇 ' + L('Rambut', 'Hair'), baju: '👕 ' + L('Baju', 'Outfit'), aksesori: '✨ ' + L('Aksesori', 'Extras'), latar: '🏞️ ' + L('Latar', 'Scene') };
    const jersey = (A.JERSEY || []).includes(D.c.outfit % P.outfit.length);
    const panel = {
      wajah: `<h4>${L('Warna kulit', 'Skin tone')}</h4>${sw('skin', A.SKIN)}<h4>${L('Mata', 'Eyes')}</h4><div class="avopts">${P.eyes.map((x, j) => opt('eyes', j, nm('eyes', j))).join('')}</div><h4>${L('Mulut', 'Mouth')}</h4><div class="avopts">${P.mouth.map((x, j) => opt('mouth', j, nm('mouth', j))).join('')}</div><label class="check"><input type="checkbox" data-act="avblush" ${D.c.blush ? 'checked' : ''}> ${L('Pipi merah', 'Rosy cheeks')}</label>`,
      rambut: `<h4>${L('Gaya', 'Style')}</h4><div class="avopts">${P.hair.map((x, j) => opt('hair', j, nm('hair', j))).join('')}</div><h4>${L('Warna rambut / tudung', 'Hair / hijab colour')}</h4>${sw('hairC', A.HAIRC)}`,
      baju: `<h4>${L('Pakaian', 'Outfit')}</h4><div class="avopts">${P.outfit.map((x, j) => opt('outfit', j, nm('outfit', j))).join('')}</div><h4>${L('Warna', 'Colour')}</h4>${sw('outC', A.OUTC)}
        ${jersey ? `<div class="jerseyin"><label>🔢 ${L('Nombor jersi', 'Jersey number')}<input type="number" min="0" max="99" data-avnum value="${esc(D.c.num ?? 7)}"></label><label>✍️ ${L('Nama pada jersi (pilihan)', 'Name on the jersey (optional)')}<input maxlength="10" data-avjn value="${esc(D.c.jn || '')}" placeholder="${L('cth: AIMAN', 'e.g. AIMAN')}" autocapitalize="characters"></label><small class="fine">🔒 ${L('Guna nama panggilan sahaja.', 'Use a nickname only.')}</small></div>` : `<p class="fine">⚽🏀 ${L('Pilih jersi untuk letak nama & nombor anda sendiri.', 'Pick a jersey to add your own name & number.')}</p>`}`,
      aksesori: `<h4>${L('Aksesori', 'Accessory')}</h4><div class="avopts">${P.acc.map((x, j) => opt('acc', j, nm('acc', j))).join('')}</div>`,
      latar: `<h4>${L('Latar belakang', 'Background scene')}</h4><div class="avopts">${P.scene.map((x, j) => opt('scene', j, nm('scene', j))).join('')}</div>${(D.c.scene || 0) === 0 ? `<h4>${L('Warna', 'Colour')}</h4>${sw('bg', A.BG)}` : ''}`,
    };
    return shell(`<h2 class="page-t">🎨 ${L('Gambar Profil Saya', 'My Profile Picture')}</h2>
      <div class="avmaker"><div class="card avstage"><div class="avbig">${avatarHtml(draft, 200)}</div>
        <div class="modesw center"><button data-act="avmode" data-m="chibi" class="${D.mode === 'chibi' ? 'on' : ''}">🧑 Avatar</button><button data-act="avmode" data-m="emoji" class="${D.mode === 'emoji' ? 'on' : ''}">🦊 ${L('Watak', 'Character')}</button><button data-act="avmode" data-m="none" class="${D.mode === 'none' ? 'on' : ''}">🔤 ${L('Huruf', 'Letter')}</button></div>
        <div class="actions-row center"><button class="btn primary big" data-act="avsave">💾 ${L('Simpan', 'Save')}</button>${D.mode === 'chibi' ? `<button class="btn" data-act="avrand">🎲 ${L('Rawak', 'Random')}</button>` : ''}<a class="btn ghost" href="#/profil">${L('Batal', 'Cancel')}</a></div>
        <a class="btn kadbtn" href="#/kad">🪪 ${L('Kad Pemain saya', 'My Player Card')}</a>
        <p class="fine">🔒 ${L('Tiada gambar sebenar dimuat naik — selamat untuk pelajar.', 'No real photos are uploaded — safe for students.')}</p></div>
      <div class="card avtools">${D.mode === 'chibi' ? `<div class="modesw avtabs">${Object.entries(tabs).map(([k, l]) => `<a href="#/avatar?tab=${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</div><div class="avpanel">${panel[tab] || panel.wajah}</div>`
        : D.mode === 'emoji' ? `<h4>${L('Pilih watak', 'Choose a character')}</h4><div class="avgrid">${AVS.map((e) => `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}">${e}</button>`).join('')}${AVS_LOCK.map(([e, n]) => lv >= n ? `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}">${e}</button>` : `<button class="lock" disabled>${e}<small>🔒L${n}</small></button>`).join('')}</div>${seasonPicker(D)}
          <h4>${L('Warna latar', 'Background')}</h4><div class="avsw">${AVBG.map((c) => `<button data-act="avbg" data-bg="${c}" style="background:${c}" class="${D.bg === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div>`
        : `<p>${L('Huruf pertama nama anda dalam bulatan berwarna.', 'The first letter of your name in a coloured circle.')}</p>`}
        <p class="fine">🖼️ ${L('Bingkai keliling gambar dipilih dalam kad <b>Bingkai keaktifan</b> di Profil.', 'The frame around the picture is chosen in the <b>Activity frames</b> card in Profile.')}</p></div></div>`, '#/profil');
  }

  // ---------- 🪪 Kad Pemain: a sporty profile card from the student's real progress (shareable picture) ----------
  function kadData(p) {
    const tp = (p.tests || []).slice(0, 5).map((t) => pct(t.marks ?? t.score ?? 0, t.max || t.maxMarks || t.n || 1)), ch = Object.entries(p.ch || {}).filter(([, u]) => u && u.n);
    const best = ch.slice().sort((a, b) => (b[1].best || 0) - (a[1].best || 0))[0], bc = best && MM.all().find((c) => c.key === best[0]);
    const un = FRAMES.filter((f) => activity(p) >= f.need), fr = un[un.length - 1] || FRAMES[0];
    const papers = p.papers || [], grades = papers.map((x) => x.grade).filter(Boolean);
    return { lv: lvlOf(p), xp: p.xp || 0, streak: (p.streak && (p.streak.best || p.streak.count)) || 0, tests: (p.tests || []).length, tavg: tp.length ? Math.round(tp.reduce((a, b) => a + b, 0) / tp.length) : null,
      chN: ch.length, chAvg: ch.length ? Math.round(ch.reduce((a, [, u]) => a + (u.best || 0), 0) / ch.length) : null, best: bc ? { t: bc.title, f: bc.form, s: best[1].best || 0 } : null,
      papers: papers.length, grade: grades.sort()[0] || '', badges: Object.keys(p.badges || {}).length, fr, school: (window.Sync && Sync.acct && Sync.acct.school) || CFG.schoolName || '' };
  }
  function kadSVG(p) {
    const K = kadData(p), tc = K.fr.c, a = p.avatar || {}, X = (v) => esc(String(v == null ? '' : v)), F = 'font-family="Arial, Helvetica, sans-serif"';
    const av = a.chibi && window.AVATAR ? AVATAR.chibiSVG(a.chibi, 460).replace('<svg ', '<svg x="70" y="310" ') : a.e ? `<circle cx="300" cy="540" r="230" fill="${X(a.bg || '#e8e8ef')}"/><text x="300" y="625" text-anchor="middle" font-size="240">${X(a.e)}</text>` : `<circle cx="300" cy="540" r="230" fill="#5b4bff"/><text x="300" y="620" text-anchor="middle" font-size="220" font-weight="900" fill="#fff" ${F}>${X(((p.name || '?')[0] || '?').toUpperCase())}</text>`;
    const rows = [[L('TAHAP', 'LEVEL'), K.lv], ['XP', K.xp], [L('HARI BERTURUT', 'DAY STREAK'), K.streak + ' 🔥'], [L('UJIAN', 'TESTS'), K.tests], [L('PURATA UJIAN', 'TEST AVERAGE'), K.tavg == null ? '–' : K.tavg + '%'], [L('BAB DICUBA', 'CHAPTERS TRIED'), K.chN], [L('PURATA BAB', 'CHAPTER AVERAGE'), K.chAvg == null ? '–' : K.chAvg + '%'], [L('KERTAS SPM', 'SPM PAPERS'), K.papers + (K.grade ? ` · ${K.grade}` : '')], [L('LENCANA', 'BADGES'), K.badges + ' 🏅']];
    const name = String(p.name || '').toUpperCase(), nsz = name.length > 14 ? 46 : name.length > 10 ? 56 : 66;
    const bt = K.best ? (K.best.t.length > 30 ? K.best.t.slice(0, 29) + '…' : K.best.t) : L('Mula berlatih untuk isi bahagian ini!', 'Start practising to fill this in!');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350">
      <defs><linearGradient id="kbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#121829"/><stop offset="1" stop-color="#24325c"/></linearGradient></defs>
      <rect width="1080" height="1350" fill="url(#kbg)"/><path d="M0 0 L1080 0 L1080 110 L0 290 Z" fill="${tc}" opacity=".2"/><path d="M700 1350 L1080 960 L1080 1350 Z" fill="${tc}" opacity=".22"/><path d="M0 1350 L0 1180 L160 1350 Z" fill="${tc}" opacity=".15"/>
      <text x="60" y="88" font-size="28" fill="#cfd6ea" letter-spacing="7" font-weight="700" ${F}>MATEMAGIK MENENGAH</text><text x="1020" y="88" text-anchor="end" font-size="28" fill="${tc}" font-weight="800" ${F}>${L('MUSIM', 'SEASON')} ${new Date().getFullYear()}</text>
      <text x="60" y="200" font-size="112" font-weight="900" font-style="italic" fill="#fff" ${F}>${L('KAD', 'PLAYER')}</text><text x="${L('KAD', 'PLAYER') === 'KAD' ? 330 : 520}" y="200" font-size="112" font-weight="900" font-style="italic" fill="${tc}" ${F}>${L('PEMAIN', 'CARD')}</text>
      <circle cx="300" cy="540" r="252" fill="${tc}"/><circle cx="300" cy="540" r="240" fill="#121829"/>${av}<circle cx="300" cy="540" r="236" fill="none" stroke="#fff" stroke-width="6" opacity=".9"/>
      <text x="300" y="870" text-anchor="middle" font-size="${nsz}" font-weight="900" fill="#fff" ${F}>${X(name)}</text>
      <text x="300" y="918" text-anchor="middle" font-size="30" fill="#cfd6ea" ${F}>${X(T(p.form))}${K.school ? ' · ' + X(K.school.slice(0, 26)) : ''}</text>
      <rect x="185" y="945" width="230" height="56" rx="28" fill="${tc}"/><text x="300" y="983" text-anchor="middle" font-size="28" font-weight="900" fill="#121829" ${F}>${X(L(K.fr.ms, K.fr.en).toUpperCase())}</text>
      <rect x="610" y="270" width="420" height="${rows.length * 72 + 24}" rx="22" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.12)"/>
      ${rows.map(([l, v], i) => `<text x="640" y="${318 + i * 72}" font-size="21" fill="#9aa6c8" letter-spacing="2" font-weight="700" ${F}>${X(l)}</text><text x="1000" y="${320 + i * 72}" text-anchor="end" font-size="38" font-weight="900" fill="#fff" ${F}>${X(v)}</text>${i < rows.length - 1 ? `<line x1="640" y1="${340 + i * 72}" x2="1000" y2="${340 + i * 72}" stroke="rgba(255,255,255,.08)"/>` : ''}`).join('')}
      <rect x="60" y="1040" width="960" height="170" rx="22" fill="rgba(255,255,255,.06)" stroke="${tc}" stroke-opacity=".5"/>
      <text x="90" y="1090" font-size="22" fill="${tc}" letter-spacing="3" font-weight="800" ${F}>⭐ ${L('BAB TERBAIK', 'BEST CHAPTER')}</text>
      <text x="90" y="1145" font-size="40" font-weight="800" fill="#fff" ${F}>${X(bt)}</text>
      ${K.best ? `<text x="90" y="1188" font-size="26" fill="#cfd6ea" ${F}>${X(T(K.best.f))}</text><text x="990" y="1170" text-anchor="end" font-size="72" font-weight="900" fill="${tc}" ${F}>${K.best.s}%</text>` : ''}
      <text x="60" y="1300" font-size="24" fill="#8a94b5" ${F}>00neko00.github.io/matemagik</text><text x="1020" y="1300" text-anchor="end" font-size="24" fill="#8a94b5" ${F}>∑ ${L('Matematik itu kuasa saya', 'Maths is my power')}</text>
    </svg>`;
  }
  async function kadPng() {
    const svg = kadSVG(S.p), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; cv.getContext('2d').drawImage(img, 0, 0, 1080, 1350);
      return await new Promise((res) => cv.toBlob(res, 'image/png'));
    } finally { URL.revokeObjectURL(url); }
  }
  function viewKadM() {
    return shell(`<div class="page-th"><h2 class="page-t">🪪 ${L('Kad Pemain', 'Player Card')}</h2><div class="actions-row"><a class="btn sm ghost" href="#/avatar">🎨 ${L('Tukar avatar', 'Change avatar')}</a></div></div>
      <p class="lead">${L('Kad ini dibina daripada kemajuan sebenar anda — teruskan berlatih untuk naikkan statistik!', 'This card is built from your real progress — keep practising to raise your stats!')}</p>
      <div class="kadwrap">${kadSVG(S.p)}</div>
      <div class="actions-row center"><button class="btn primary big" data-act="kaddl">⬇ ${L('Simpan gambar', 'Save picture')}</button><button class="btn big" data-act="kadshare">📤 ${L('Kongsi', 'Share')}</button></div>
      <p class="fine center">🔒 ${L('Kad hanya menunjukkan nama panggilan, tingkatan dan statistik — tiada e-mel atau maklumat peribadi lain.', 'The card shows only the nickname, form and stats — no e-mail or other personal details.')}</p>`, '#/profil');
  }

  // ---------- 📊 Pantau (Menengah): time & progress of every child / student in Tingkatan 1–5 ----------
  const pmin = (sec) => Math.round((sec || 0) / 60);
  const agoT = (t) => { if (!t) return '–'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? L('hari ini', 'today') : d === 1 ? L('semalam', 'yesterday') : L(`${d} hari lalu`, `${d} days ago`); };
  const plainPage = (inner) => `<main class="wrap mm-own"><div class="actions-row noprint"><a class="btn ghost sm" href="${S.p ? '#/' : '#/'}" data-act="${S.p ? '' : 'tokids'}">← ${L('Kembali', 'Back')}</a></div>${inner}</main>`;
  const ownPage = (inner, active) => (S.p ? shell(inner, active) : plainPage(inner));
  async function loadPantauM() {
    S.pm = { loading: true }; rerender();
    try {
      await Sync.init(); const r = ROLE(), rows = [];
      if (r === 'teacher') {
        const [c, M] = await Promise.all([Sync.myClass(), Sync.classMembers()]);
        (c && c.students || []).forEach((sid) => { const m = M[sid] || {}, inf = (c.info || {})[sid] || {}; rows.push({ id: sid, name: (m.mm && m.mm.name) || m.name || inf.name || '–', lid: inf.lid || m.lid, sum: m.mm || null, src: 'class' }); });
      } else {
        const [list, f, M] = await Promise.all([Sync.listProfiles().catch(() => []), Sync.myFamily(), Sync.familyMembers()]);
        list.filter((k) => k.kind !== 'parent').forEach((k) => rows.push({ id: k.id, name: k.name, p: k, sum: Sync.summaryOf(k), src: 'device' }));
        (f && f.students || []).forEach((sid) => { const m = M[sid] || {}; rows.push({ id: sid, name: (m.mm && m.mm.name) || m.name || '–', lid: m.lid, sum: m.mm || null, src: 'id' }); });
      }
      S.pm = { rows, at: Date.now() };
    } catch (e) { S.pm = { err: e.message }; }
    rerender();
  }
  function pmCsv() {
    const rows = (S.pm && S.pm.rows) || [], H = [L('Nama', 'Name'), 'ID', L('Tingkatan', 'Form'), L('Minit hari ini', 'Minutes today'), L('Minit 7 hari', 'Minutes 7 days'), L('Jumlah minit', 'Total minutes'), 'XP', L('Bab dicuba', 'Chapters tried'), L('Purata terbaik %', 'Average best %'), L('Soalan', 'Questions'), L('Ujian terakhir %', 'Last tests %'), L('Aktif', 'Active')];
    const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = rows.map((r) => { const s = r.sum || {}, w = s.tw || []; return [r.name, r.lid || '', s.form ? T(s.form) : '', pmin(w[6]), pmin(w.reduce((a, b) => a + b, 0)), pmin(s.tt), s.xp || 0, s.ch || 0, s.avg == null ? '' : s.avg, s.qn || 0, (s.tests || []).map((t) => t.s).join(' / '), agoT(s.at)].map(q).join(','); });
    const blob = new Blob(['﻿' + [H.map(q).join(','), ...lines].join('\n')], { type: 'text/csv' }); const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = `MateMagik-Menengah-Pantau-${today()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  function viewPantauM() {
    if (!HAS_SYNC() || !Sync.user) return plainPage(`<div class="card"><p>${L('Log masuk sebagai ibu bapa atau guru dahulu.', 'Log in as a parent or teacher first.')}</p></div>`);
    if (!S.pm || (!S.pm.loading && Date.now() - (S.pm.at || 0) > 120000 && !S.pm.err)) { if (!S.pm || !S.pm.loading) setTimeout(loadPantauM, 0); }
    const D = S.pm || { loading: true }, teacher = ROLE() === 'teacher';
    if (D.loading || !D.rows) return ownPage(`<h2 class="page-t">📊 ${L('Pantau', 'Monitor')} · ${L('Tingkatan 1–5', 'Form 1–5')}</h2>${D.err ? `<div class="notice">⚠️ ${esc(D.err)}</div>` : '<div class="spin-sm"></div>'}`, '#/pantau');
    const rows = D.rows, tot7 = rows.reduce((a, r) => a + ((r.sum && r.sum.tw) || []).reduce((x, y) => x + y, 0), 0);
    const card = (r) => { const s = r.sum, w = (s && s.tw) || [0, 0, 0, 0, 0, 0, 0], mx = Math.max(60, ...w);
      return `<div class="card pmcard"><div class="pm-h">${r.p ? avatarHtml(r.p, 44) : `<span class="av-ring" style="--s:44px"><span class="av-in">${esc((r.name[0] || '?').toUpperCase())}</span></span>`}<div><b>${esc(r.name)}</b><small>${s && s.form ? T(s.form) : ''}${r.lid ? ` · 🆔 ${esc(r.lid)}` : ''} · 🕒 ${agoT(s && s.at)}</small></div></div>
        ${s ? `<div class="pm-stats"><span>⏱ <b>${pmin(w[6])}</b> ${L('min hari ini', 'min today')}</span><span>📅 <b>${pmin(w.reduce((a, b) => a + b, 0))}</b> ${L('min 7 hari', 'min 7 days')}</span><span>⭐ <b>${s.xp || 0}</b> XP</span><span>📚 <b>${s.ch || 0}</b> ${L('bab', 'chapters')}</span><span>🎯 <b>${s.avg == null ? '–' : s.avg + '%'}</b></span><span>✍️ <b>${s.qn || 0}</b> ${L('soalan', 'questions')}</span></div>
          <div class="pm-week">${w.map((x) => `<i style="height:${Math.max(4, Math.round((x / mx) * 48))}px" title="${pmin(x)} min"></i>`).join('')}</div>
          ${(s.tests || []).length ? `<p class="fine">📝 ${L('Ujian terakhir', 'Last tests')}: ${s.tests.map((t) => `<b>${t.s}%</b>`).join(' · ')}</p>` : ''}`
        : `<p class="fine">${L('Belum guna MateMagik Menengah.', 'Has not used MateMagik Menengah yet.')}</p>`}</div>`; };
    return ownPage(`<div class="page-th"><h2 class="page-t">📊 ${teacher ? L('Pemantauan kelas', 'Class monitor') : L('Pantau anak', 'Monitor children')} · ${L('Tingkatan 1–5', 'Form 1–5')}</h2>
        <div class="actions-row noprint"><button class="btn sm" data-act="pmreload">🔄 ${L('Muat semula', 'Refresh')}</button><button class="btn sm" data-act="pmcsv">⬇ CSV / Excel</button><button class="btn sm" data-act="pmprint">🖨️ ${L('Cetak laporan', 'Print report')}</button></div></div>
      <p class="lead">${rows.length} ${teacher ? L('pelajar', 'students') : L('anak', 'children')} · ${L('jumlah 7 hari', '7-day total')}: <b>${pmin(tot7)} min</b></p>
      ${rows.length ? `<div class="pm-grid">${rows.map(card).join('')}</div>` : `<div class="card"><p>${teacher ? L('Belum ada pelajar dalam kelas.', 'No students in the class yet.') : L('Belum ada anak. Tambah anak atau buat ID anak.', 'No children yet. Add a child or make a child ID.')}</p></div>`}
      ${teacher ? '' : `<div class="actions-row noprint"><a class="btn primary" href="#/anak-id">🆔 ${L('Buat ID anak', 'Make a child ID')}</a></div>`}
      <p class="fine">${L('Masa dikira hanya ketika app dibuka dan digunakan. Data dikemas kini apabila anak / pelajar menggunakan app.', 'Time counts only while the app is open and used. Data updates when the child / student uses the app.')}</p>`, '#/pantau');
  }
  // ---------- 🏫 Kelas Saya (Menengah): the same class as Tahun 1–6, with Tingkatan 1–5 progress ----------
  const newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += a[Math.floor(Math.random() * a.length)]; return c; };
  async function loadKelasM() {
    S.km = { loading: true }; rerender();
    try { const [c, M, R] = await Promise.all([Sync.myClass(), Sync.classMembers(), Sync.classRequests()]); S.km = { c, M, R, at: Date.now() }; } catch (e) { S.km = { err: e.message }; }
    rerender();
  }
  // 📌 class homework (Tingkatan 1–5): a test code the students take from their Home page; scores come back by themselves
  const kmDone = (m, code) => { const x = m && m.mm && (m.mm.tests || []).find((t) => t.c === code); return x ? x.s : null; };
  function kmTasks(c, M) {
    const f = +c.form || 4, tasks = (c.tasks || []).filter((k) => k.app === 'menengah').slice().reverse(), due = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    return `<div class="card"><h3>📌 ${L('Tugasan (kerja rumah)', 'Homework')}</h3>
      <form id="kmTaskForm" class="taskform"><label>${L('Bab', 'Chapter')} · ${T(f)}<select name="ch"><option value="">🔀 ${L('Campur semua bab', 'All chapters mixed')}</option>${(MM.forms[f] || []).map((x) => `<option value="${x.id}">${x.no}. ${esc(x.title)}</option>`).join('')}</select></label>
        <label>${L('Soalan', 'Questions')}<select name="n">${[5, 10, 15, 20].map((x) => `<option ${x === 10 ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>${L('Jenis', 'Type')}<select name="kind"><option value="O">${L('Objektif', 'Objective')}</option><option value="S">${L('Subjektif', 'Subjective')}</option><option value="C">${L('Campuran', 'Mixed')}</option></select></label>
        <label>${L('Tarikh akhir', 'Due date')}<input type="date" name="due" value="${due}" required></label>
        <button class="btn primary" type="submit">📌 ${L('Beri tugasan', 'Assign')}</button></form>
      ${tasks.length ? `<div class="tasks">${tasks.map((k) => { const done = (c.students || []).map((sid) => [sid, kmDone(M[sid], k.code)]), fin = done.filter(([, v]) => v != null), av = fin.length ? Math.round(fin.reduce((a, [, v]) => a + v, 0) / fin.length) : null, ch = k.ch ? MM.chapter(k.f, k.ch) : null, late = k.due < Date.now();
        return `<details class="task"><summary><span><b>${ch ? ch.no + '. ' + esc(ch.title) : '🔀 ' + L('Campuran', 'Mixed')}</b> · ${T(k.f)} · ${k.n} ${L('soalan', 'qs')}<br><small>${late ? '⌛' : '📅'} ${new Date(k.due).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')} · <code>${esc(k.code)}</code></small></span><span class="tprog"><b>${fin.length}/${(c.students || []).length}</b> ${L('siap', 'done')}${av != null ? ` · ${av}%` : ''}</span></summary>
          <div class="tlist">${done.map(([sid, v]) => { const m = M[sid] || {}, inf = (c.info || {})[sid] || {}; return `<span class="${v == null ? 'no' : v >= 80 ? 'hi' : v >= 50 ? 'mid' : 'lo'}">${v == null ? '⏳' : '✅'} ${esc((m.mm && m.mm.name) || m.name || inf.name || '-')}${v != null ? ` <b>${v}%</b>` : ''}</span>`; }).join('')}</div>
          <div class="actions-row"><button class="btn sm danger" data-act="kmtaskdel" data-id="${esc(k.id)}">🗑️ ${L('Padam', 'Delete')}</button></div></details>`; }).join('')}</div>`
      : `<p class="fine">${L('Belum ada tugasan. Pelajar akan nampak tugasan di halaman Utama mereka dan markah dihantar kepada anda secara automatik.', 'No homework yet. Students see it on their Home page and scores come back to you automatically.')}</p>`}</div>`;
  }
  // student side: Menengah homework from my classes
  function myTasksM() {
    if (!S.p || !HAS_SYNC() || !Sync.user) return [];
    const out = [];
    (Sync.classes || []).forEach((c) => (c.tasks || []).filter((k) => k.app === 'menengah').forEach((k) => { const mine = (S.p.tests || []).find((x) => x.code === k.code); if (k.due > Date.now() - 7 * 864e5 || mine) out.push({ ...k, teacher: c.teacherName || c.name, score: mine ? pct(mine.marks ?? 0, mine.max || mine.n || 1) : null }); }));
    return out.sort((a, b) => (a.score != null) - (b.score != null) || a.due - b.due).slice(0, 6);
  }
  function taskCardsM() {
    const list = myTasksM(); if (!list.length) return '';
    return `<div class="card hwcard"><h3>📌 ${L('Kerja rumah', 'Homework')}</h3>${list.map((k) => { const ch = k.ch ? MM.chapter(k.f, k.ch) : null, late = k.due < Date.now();
      return `<div class="hw ${k.score != null ? 'done' : late ? 'late' : ''}"><span><b>${ch ? ch.no + '. ' + esc(ch.title) : '🔀 ' + L('Campuran', 'Mixed')}</b> · ${T(k.f)} · ${k.n} ${L('soalan', 'qs')}<br><small>👩‍🏫 ${esc(k.teacher || '')} · ${late ? '⌛ ' + L('lewat', 'late') : '📅 ' + L('hingga', 'until')} ${new Date(k.due).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')}</small></span>
        ${k.score != null ? `<b class="hwscore">✅ ${k.score}%</b>` : `<button class="btn sm primary" data-act="hwgo" data-code="${esc(k.code)}" data-ch="${esc(k.ch || '')}">▶ ${L('Mula', 'Start')}</button>`}</div>`; }).join('')}</div>`;
  }
  function viewKelasM() {
    if (!HAS_SYNC() || !Sync.user || ROLE() !== 'teacher') return plainPage(`<div class="card"><p>${L('Untuk akaun guru sahaja.', 'For teacher accounts only.')}</p></div>`);
    if (!S.km || (!S.km.loading && Date.now() - (S.km.at || 0) > 15000)) { if (S.km && S.km.c) S.km.loading = false; setTimeout(loadKelasM, 0); } // fresh join requests / progress when the page is opened again
    const K = S.km || { loading: true };
    if (K.loading) return ownPage(`<h2 class="page-t">🏫 ${L('Kelas Saya', 'My Class')}</h2><div class="spin-sm"></div>`, '#/kelas');
    if (K.err) return ownPage(`<h2 class="page-t">🏫 ${L('Kelas Saya', 'My Class')}</h2><div class="notice">⚠️ ${esc(K.err)}</div>`, '#/kelas');
    const c = K.c, C = S.cred;
    if (!c) return ownPage(`<h2 class="page-t">🏫 ${L('Kelas Saya', 'My Class')}</h2>
      ${PREM() ? `<form class="card" id="kmNew"><h3>➕ ${L('Buat kelas', 'Make a class')}</h3><label>${L('Nama kelas', 'Class name')}<input name="name" required maxlength="40" value="${esc(L('Kelas ', 'Class ') + ((Sync.acct && Sync.acct.name) || ''))}"></label><label>${L('Tingkatan', 'Form')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === 4 ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label><button class="btn primary" type="submit">🏫 ${L('Buat kelas & kod', 'Make class & code')}</button><div class="err" id="kmErr"></div></form>`
        : `<div class="card"><p>⭐ ${L('Kelas guru (hingga 30 pelajar, pelajar turut dapat Premium) ialah ciri Premium.', 'A teacher class (up to 30 students, who also get Premium) is a Premium feature.')}</p><a class="btn primary" href="#/premium">⭐ ${L('Naik taraf', 'Upgrade')}</a></div>`}`, '#/kelas');
    const M = K.M || {}, n = (c.students || []).length;
    return ownPage(`<div class="page-th"><h2 class="page-t">🏫 ${esc(c.name)}</h2><div class="actions-row"><button class="btn sm" data-act="kmreload">🔄</button><a class="btn sm" href="#/pantau">📊 ${L('Pemantauan & laporan', 'Monitor & report')}</a></div></div>
      <div class="card kmhead"><div><small>${L('Kod kelas', 'Class code')}</small><div class="codebig">${esc(c.code)}</div><p class="fine">${L('Pelajar log masuk, buka Profil → Kelas saya, dan taip kod ini.', 'Students log in, open Profile → My class, and type this code.')}</p></div>
        <div class="kmstats"><b>${n}/30</b> ${L('pelajar', 'students')}<br>${c.premium ? `⭐ ${L('Pelajar dapat Premium', 'Students get Premium')}` : `🆓 ${L('Percuma', 'Free')}`}<br><small>${L('Kelas yang sama dalam Tahun 1–6 dan Tingkatan 1–5', 'The same class in Year 1–6 and Form 1–5')}</small></div></div>
      ${C ? `<div class="card credcard"><h3>✅ ${L('Akaun pelajar sedia', 'Student account ready')}: ${esc(C.name || '')}</h3><div class="credrow"><span>🆔 ID</span><b>${esc(C.id || '')}</b></div>${C.pw ? `<div class="credrow"><span>🔑 ${L('Kata laluan', 'Password')}</span><b>${esc(C.pw)}</b></div>` : ''}<div class="actions-row"><button class="btn sm" data-act="credcopy" data-t="${esc(`MateMagik Menengah\nID: ${C.id}${C.pw ? `\n${L('Kata laluan', 'Password')}: ${C.pw}` : ''}\n${location.href.split('#')[0]}`)}">📋 ${L('Salin', 'Copy')}</button><button class="btn sm ghost" data-act="credclose">✖</button></div></div>` : ''}
      ${(K.R || []).length ? `<div class="card"><h3>📨 ${L('Permintaan menyertai', 'Join requests')} (${K.R.length})</h3>${K.R.map((r) => `<div class="reqrow"><span><b>${esc(r.name || '-')}</b> <small>${esc(Sync.shownLogin ? Sync.shownLogin(r.email || '') : r.email || '')}</small></span><span><button class="btn sm primary" data-act="kmok" data-id="${esc(r.id)}">✅ ${L('Terima', 'Accept')}</button> <button class="btn sm" data-act="kmno" data-id="${esc(r.id)}">✖</button></span></div>`).join('')}</div>` : ''}
      <div class="card"><h3>👩‍🎓 ${L('Senarai pelajar', 'Student list')}</h3>${n ? `<div class="scroll"><table class="ntable kmtable"><tr><th>${L('Nama', 'Name')}</th><th>${L('Tingkatan', 'Form')}</th><th>XP</th><th>${L('Purata bab', 'Chapter avg')}</th><th>${L('7 hari', '7 days')}</th><th>${L('Aktif', 'Active')}</th><th></th></tr>
        ${c.students.map((sid) => { const m = M[sid] || {}, mm = m.mm || null, inf = (c.info || {})[sid] || {}; return `<tr><td><b>${esc((mm && mm.name) || m.name || inf.name || '-')}</b><br><small>${inf.lid ? `<a href="#" data-act="kmcred" data-id="${esc(sid)}">🆔 ${esc(inf.lid)}</a>` : esc(inf.email || '')}</small></td><td>${mm && mm.form ? T(mm.form) : '–'}</td><td>${mm ? mm.xp : '–'}</td><td>${mm && mm.avg != null ? mm.avg + '%' : '–'}</td><td>${mm ? pmin((mm.tw || []).reduce((a, b) => a + b, 0)) + ' min' : '–'}</td><td>${mm ? agoT(mm.at) : L('belum guna Menengah', 'not in Menengah yet')}</td><td><button class="btn sm danger" data-act="kmrm" data-id="${esc(sid)}" title="${L('Keluarkan', 'Remove')}">✖</button></td></tr>`; }).join('')}</table></div>` : `<p class="fine">${L('Belum ada pelajar. Buat ID pelajar di bawah atau kongsi kod kelas.', 'No students yet. Make a student ID below or share the class code.')}</p>`}</div>
      ${kmTasks(c, M)}
      <div class="card"><h3>🆔 ${L('Buat ID pelajar (tanpa e-mel)', 'Make a student ID (no e-mail)')}</h3>
        <p class="fine">${L('Untuk pelajar tanpa e-mel: anda pilih ID + kata laluan, pelajar terus masuk kelas ini. Pelajar log masuk dengan ID di telefon / tablet / komputer makmal.', 'For students without e-mail: you choose an ID + password and the student joins this class at once. They log in with the ID on a phone / tablet / lab computer.')}</p>
        <form id="kmIdForm" autocomplete="off" class="idgrid">
          <label>${L('Nama pelajar', 'Student name')}<input name="name" required maxlength="40"></label>
          <label>${L('Tingkatan', 'Form')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === (c.form || 4) ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label>
          <label>🆔 ID<input name="lid" required maxlength="20" autocapitalize="none" spellcheck="false" placeholder="${esc(String(c.code || 'kelas').toLowerCase().slice(0, 4))}.aiman" data-act="idcheckm"><small class="idhint" id="idHintM"></small></label>
          <label>🔑 ${L('Kata laluan', 'Password')}<input name="pw" required minlength="8" maxlength="40" value="${esc(S.kmPw || (S.kmPw = Sync.pwSuggest()))}"></label>
          <button class="btn primary" type="submit" ${n >= 30 ? 'disabled' : ''}>🆔 ${L('Buat & masuk kelas', 'Create & add to class')}</button></form>
        <div class="err" id="kmIdErr"></div></div>
      <div class="card"><h3>➕ ${L('Tambah pelajar melalui e-mel', 'Add a student by e-mail')}</h3>
        <p class="fine">${L('Untuk pelajar yang sudah ada akaun sendiri (daftar sebagai “Pelajar” dengan e-mel).', 'For students who already have their own account (signed up as “Student” with an e-mail).')}</p>
        <form id="kmAdd" class="emrow"><input type="email" name="email" required placeholder="pelajar@gmail.com" autocomplete="off"><button class="btn primary" type="submit" ${n >= 30 ? 'disabled' : ''}>➕ ${L('Tambah', 'Add')}</button></form>
        <div id="kmAddErr" class="err"></div></div>`, '#/kelas');
  }

  // ---------- 🆔 child login IDs (Menengah) ----------
  const idkList = () => (S.idk.loading ? '<div class="spin-sm"></div>' : S.idk.list.length ? S.idk.list.map((k) => `<div class="reqrow"><span><b>${esc((k.mm && k.mm.name) || k.name || '–')}</b><br><small>🆔 ${esc(k.lid || '')}</small></span><button class="btn sm" data-act="idsee" data-id="${esc(k.id)}">👁 ${L('Lihat ID & kata laluan', 'See ID & password')}</button></div>`).join('') : `<p class="fine">${L('Belum ada.', 'None yet.')}</p>`);
  async function loadIdKids() { try { const [f, M] = await Promise.all([Sync.myFamily(), Sync.familyMembers()]); S.idk = { list: ((f && f.students) || []).map((id) => ({ id, ...(M[id] || {}) })) }; } catch (e) { S.idk = { list: [], err: e.message }; } const box = $('#idkList'); if (box) box.innerHTML = idkList(); else rerender(); } // only the list is redrawn, so typing in the form is never lost
  function viewKidsIdM() {
    if (!HAS_SYNC() || !Sync.user || ROLE() !== 'parent') return plainPage(`<div class="card"><p>${L('Untuk akaun ibu bapa sahaja.', 'For parent accounts only.')}</p></div>`);
    if (!S.idk) { S.idk = { loading: true, list: [] }; setTimeout(loadIdKids, 0); }
    const C = S.cred;
    return ownPage(`<h2 class="page-t">🆔 ${L('ID anak', 'Child IDs')} · ${L('Tingkatan 1–5', 'Form 1–5')}</h2>
      ${C ? `<div class="card credcard"><h3>✅ ${L('Akaun anak sedia', 'Child account ready')}: ${esc(C.name || '')}</h3><p>${L('Anak log masuk di MateMagik Menengah dengan:', 'The child logs in to MateMagik Menengah with:')}</p><div class="credrow"><span>🆔 ID</span><b>${esc(C.id)}</b></div>${C.pw ? `<div class="credrow"><span>🔑 ${L('Kata laluan', 'Password')}</span><b>${esc(C.pw)}</b></div>` : ''}<div class="actions-row"><button class="btn sm" data-act="credcopy" data-t="${esc(`MateMagik Menengah\nID: ${C.id}${C.pw ? `\n${L('Kata laluan', 'Password')}: ${C.pw}` : ''}\n${location.href.split('#')[0]}`)}">📋 ${L('Salin', 'Copy')}</button><button class="btn sm ghost" data-act="credclose">✖</button></div></div>` : ''}
      <form class="card" id="idKidFormM" autocomplete="off"><h3>➕ ${L('Buat ID untuk anak (tanpa e-mel)', 'Make an ID for a child (no e-mail)')}</h3>
        <label>${L('Nama anak', 'Child\'s name')}<input name="name" required maxlength="40"></label>
        ${dobPicker('')}
        <label>🆔 ${L('ID log masuk', 'Login ID')}<input name="lid" required maxlength="20" placeholder="${L('cth: aiman.t3', 'e.g. aiman.t3')}" autocapitalize="none" spellcheck="false" data-act="idcheckm"><small class="idhint" id="idHintM">${L('4–20 aksara: huruf kecil, nombor, titik, - atau _', '4–20 characters: small letters, numbers, dot, - or _')}</small></label>
        <label>🔑 ${L('Kata laluan (min 8)', 'Password (min 8)')}<input name="pw" required minlength="8" maxlength="40" value="${esc(Sync.pwSuggest())}"></label>
        <button class="btn primary" type="submit">🆔 ${L('Buat ID', 'Make ID')}</button><div class="err" id="idErrM"></div></form>
      <div class="card"><h3>👨‍👩‍👧 ${L('Anak dengan ID', 'Children with an ID')}</h3><div id="idkList">${idkList()}</div></div>
      <p class="fine">${L('ID yang sama boleh digunakan juga dalam MateMagik Tahun 1–6 selepas anak daftar di sana (percuma).', 'The same ID also works in MateMagik Year 1–6 after the child signs up there (free).')}</p>`, '#/pantau');
  }
  function viewJoinApp() {
    return `<main class="wrap"><div class="card joinapp"><h2>🎓 ${L('Daftar untuk MateMagik Tingkatan 1–5', 'Sign up for MateMagik Form 1–5')}</h2>
      <p>${L(`Akaun <b>${esc(Sync.shownLogin(Sync.user.email))}</b> didaftarkan untuk <b>MateMagik Tahun 1–6</b>. Untuk guna Tingkatan 1–5 dengan akaun yang sama, daftar dahulu — percuma.`, `The account <b>${esc(Sync.shownLogin(Sync.user.email))}</b> is signed up for <b>MateMagik Year 1–6</b>. To use Form 1–5 with the same account, sign up first — it is free.`)}</p>
      <p class="fine">⭐ ${L('Premium dibeli berasingan: pakej <b>Tingkatan 1–5</b>, atau pakej <b>Tahun 1–6 + Tingkatan 1–5</b> (jimat).', 'Premium is bought separately: the <b>Form 1–5</b> package, or the <b>Year 1–6 + Form 1–5</b> package (saves money).')}</p>
      <div class="actions-row"><button class="btn primary big" data-act="joinapp">✅ ${L('Daftar Tingkatan 1–5 (percuma)', 'Sign up for Form 1–5 (free)')}</button><a class="btn" href="../rendah/">🧒 ${L('Kembali ke Tahun 1–6', 'Back to Year 1–6')}</a><button class="btn" data-act="signout">🚪 ${L('Log keluar', 'Log out')}</button></div></div></main>`;
  }
  /** Stop Premium: it stays until the last paid day, then the account is Free by itself. */
  function stopCard() {
    if (!Sync.user || !Sync.acct || Sync.acct.offline || Sync.acct.cached) return '';
    const x = Sync.paidPlan(), src = (Sync.plan || {}).source, until = (Sync.plan || {}).until;
    if (!x) {
      const t = { pilot: L('Premium Perintis percuma. Tiada langganan untuk dihentikan.', 'Pilot Premium is free. There is no subscription to cancel.'), temp: L(`Premium sementara tamat sendiri pada <b>${fmtDate(until)}</b>.`, `Temporary Premium ends by itself on <b>${fmtDate(until)}</b>.`), premium: L('Premium anda tiada tarikh tamat dan tiada bayaran diambil secara automatik.', 'Your Premium has no end date and no payment is taken automatically.'), class: L('Premium anda datang daripada pelan guru kelas.', 'Your Premium comes from your class teacher\'s plan.'), family: L('Premium anda datang daripada pelan ibu bapa.', 'Your Premium comes from your parent\'s plan.') }[src];
      return t ? `<div class="card stopcard"><p class="fine">ℹ️ ${t}</p></div>` : '';
    }
    const d = `<b>${fmtDate(x.until)}</b>`, h = `<h3>⭐ ${L('Langganan saya', 'My subscription')}</h3>`;
    if (x.state === 'ended') return `<div class="card stopcard">${h}<p>${L(`Premium tamat pada ${d}. Akaun ini kini Percuma dan kemajuan masih disimpan.`, `Premium ended on ${d}. This account is now Free and your progress is kept.`)}</p></div>`;
    if (x.state === 'stopped') return `<div class="card stopcard">${h}<p>✅ ${L(`Langganan dihentikan. Anda masih Premium hingga ${d}. Selepas itu akaun menjadi Percuma secara automatik.`, `Subscription cancelled. You still have Premium until ${d}. After that the account becomes Free automatically.`)}</p><button class="btn sm" data-act="stopundo">↩️ ${L('Batalkan pemberhentian', 'Undo cancellation')}</button></div>`;
    return `<div class="card stopcard">${h}<p>${L(`Sudah dibayar hingga ${d} · ${({ rendah: L('Tahun 1–6', 'Year 1–6'), menengah: L('Tingkatan 1–5', 'Form 1–5') }[x.apps] || L('Tahun 1–6 + Tingkatan 1–5', 'Year 1–6 + Form 1–5'))}. Tiada pembaharuan automatik.`, `Paid until ${d} · ${({ rendah: L('Tahun 1–6', 'Year 1–6'), menengah: L('Tingkatan 1–5', 'Form 1–5') }[x.apps] || L('Tahun 1–6 + Tingkatan 1–5', 'Year 1–6 + Form 1–5'))}. It does not renew automatically.`)}</p><button class="btn sm danger" data-act="stopprem">${L('Berhenti langgan', 'Cancel Premium')}</button></div>`;
  }
  async function stopPremium(b, stop) {
    const x = Sync.paidPlan(); if (!x) return; const d = `<b>${fmtDate(x.until)}</b>`;
    if (stop && !(await ask(L(`Berhenti langgan Premium? Anda masih boleh guna Premium hingga ${d}. Selepas itu akaun menjadi Percuma. Kemajuan tidak dipadam.`, `Cancel Premium? You can still use Premium until ${d}. After that the account becomes Free. Your progress is not deleted.`) + (ROLE() === 'teacher' ? ' ' + L('Premium murid dalam kelas anda juga tamat pada tarikh itu.', 'Premium for the students in your class ends on the same day.') : ''), L('Berhenti langgan', 'Cancel Premium'), L('Kekalkan', 'Keep it')))) return;
    b.disabled = true;
    try { await Sync.stopPremium(stop); toast(stop ? '✅ ' + L('Langganan dihentikan', 'Subscription cancelled') : '⭐ ' + L('Pemberhentian dibatalkan', 'Cancellation undone')); rerender(); } catch (e) { b.disabled = false; toast('⚠️ ' + esc(e.message)); }
  }
  function viewPremiumM(why) {
    const pl = (window.Sync && Sync.plan) || {}; const signed = HAS_SYNC() && Sync.user;
    const reason = { spm: L('Kertas SPM penuh (Kertas 1 & 2) ialah ciri Premium.', 'Full SPM papers (Paper 1 & 2) are a Premium feature.'), print: L('Cetak kertas & lembaran ialah ciri Premium.', 'Printing papers & worksheets is a Premium feature.'), frame: L('Bingkai keaktifan ialah ciri Premium.', 'Activity frames are a Premium feature.'), live: L('Permainan Kelas Langsung untuk guru ialah ciri Premium.', 'Live Class Games for teachers are a Premium feature.') }[why] || '';
    const row = (t, free, prem) => `<tr><td>${t}</td><td>${free ? '✅' : '—'}</td><td>✅</td></tr>`;
    return shell(`<h2 class="page-t">⭐ Premium</h2>${reason ? `<div class="card ok-note">${reason}</div>` : ''}${signed ? stopCard() : ''}
      <div class="card"><h3>${L('Pelan anda', 'Your plan')}: ${pl.premium ? '⭐ ' : ''}${planLabel()}${pl.until ? ` <small>${L('hingga', 'until')} ${fmtDate(pl.until)}</small>` : ''}</h3>
      <table class="ntable"><tr><th></th><th>${L('Percuma', 'Free')}</th><th>Premium</th></tr>
      ${row(L('Nota, contoh langkah demi langkah, semak faham', 'Notes, step-by-step examples, quick checks'), 1)}
      ${row(L('Latihan & ujian rawak semua bab', 'Practice & random tests, all chapters'), 1)}
      ${row(L('Perpustakaan kertas percubaan SPM', 'SPM trial paper library'), 1)}
      ${row(L('Makmal & permainan', 'Labs & games'), 1)}
      ${row(L('Kertas SPM penuh (Kertas 1 & 2) dengan skema', 'Full SPM papers (Paper 1 & 2) with schemes'), 0)}
      ${row(L('Cetak kertas, lembaran & sijil', 'Print papers, worksheets & certificates'), 0)}
      ${row(L('Bingkai keaktifan Biasa → Legenda', 'Activity frames Common → Legendary'), 0)}
      ${row(L('Guru: Kuiz Langsung untuk kelas', 'Teachers: Live Quiz for the class'), 0)}</table>
      <p class="fine">${L('Pakej: <b>Tingkatan 1–5</b> sahaja, atau <b>Tahun 1–6 + Tingkatan 1–5</b> (jimat). Akaun yang sama untuk kedua-dua app. Pelan tahunan: bayar 11 bulan, dapat 12.', 'Packages: <b>Form 1–5</b> only, or <b>Year 1–6 + Form 1–5</b> (saves money). One account for both apps. Yearly plan: pay 11 months, get 12.')}</p>${!pl.premium && pl.own === 'rendah' ? `<div class="card ok-note">ℹ️ ${L('Premium anda untuk <b>Tahun 1–6</b> sahaja. Untuk Tingkatan 1–5, langgan pakej Tingkatan 1–5 atau pakej kedua-dua.', 'Your Premium is for <b>Year 1–6</b> only. For Form 1–5, subscribe to the Form 1–5 package or the both-apps package.')}</div>` : ''}
      ${pl.premium ? '' : signed ? `<a class="btn big primary" href="${esc((CFG.premiumUrl || '../rendah/index.html#/premium') + '?app=menengah')}">⭐ ${L('Langgan / hantar resit', 'Subscribe / send receipt')}</a>` : `<a class="btn big primary" href="#/" data-act="relogin">☁️ ${L('Daftar / log masuk dahulu', 'Sign up / log in first')}</a>`}</div>`, '#/profil');
  }

  // ---------------- views ----------------
  function viewLogin() {
    const known = Store.list().map((id) => Store.get(id)).filter(Boolean); const en = window.LANG() === 'en';
    const sync = HAS_SYNC(); const user = sync && Sync.user; const tab = S.authTab || (sync ? 'in' : 'guest');
    const formSel = (sel = 4) => `<label>${L('Tingkatan', 'Form')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === sel ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label>`;
    let body;
    if (user) {
      const c = S.cloud || { loading: true, list: [] }; if (!S.cloud) setTimeout(loadCloudList, 0);
      const kids0 = c.list || [], kids = kids0.filter((k) => k.kind !== 'parent'), lim = Sync.profileLimit(), r = ROLE();
      if (!S.linking) return `<div class="login"><div class="login-card wide">
        <div class="hero-mark">${r === 'teacher' ? '👩‍🏫' : r === 'student' ? '🎒' : '👨‍👩‍👧'}</div>
        <h1>${r === 'teacher' ? L('Profil Guru', 'Teacher Profile') : r === 'student' ? L('Profil Saya', 'My Profile') : L('Pilih Anak', 'Choose a Child')}</h1>
        <p class="sub">☁️ ${esc(Sync.shownLogin(user.email))} · ${roleName(r)} · <span class="planchip ${PREM() ? 'on' : ''}">${planLabel()}</span></p>
        ${r === 'parent' ? `<div class="whopick"><span>${L('Siapa guna telefon ini?', 'Who is using this phone?')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, i, l]) => `<button type="button" data-act="who" data-w="${k}" class="${WHO() === k ? 'on' : ''}">${i} ${l}</button>`).join('')}</div>
        <p class="fine">👨‍👩 ${L('Ayah dan ibu boleh log masuk dengan <b>akaun yang sama</b> di telefon masing-masing.', 'Dad and mum can log in with <b>the same account</b> on their own phones.')}</p>
        <div class="famacts"><a class="famact a4" href="#/pantau">📊<b>${L('Pantau anak', 'Monitor children')}</b><small>${L('Masa, kemajuan & kerja rumah', 'Time, progress & homework')}</small></a><a class="famact a2" href="#/anak-id">🆔<b>${L('Buat ID anak', 'Make a child ID')}</b><small>${L('Anak log masuk tanpa e-mel', 'Child logs in without e-mail')}</small></a><a class="famact a1" href="#/duel2">📲<b>${L('Main bersama anak', 'Play with your child')}</b><small>${L('🌐 Battle online, telefon masing-masing', '🌐 Online battle, each on own phone')}</small></a></div>
        <div class="playas">${[['ayah', '👨', L('Main sebagai Ayah', 'Play as Dad')], ['ibu', '👩', L('Main sebagai Ibu', 'Play as Mum')]].map(([k, i, l]) => { const pp = (kids0 || []).find((x) => x.kind === 'parent' && x.who === k); return `<button class="playasbtn ${WHO() === k ? 'me' : ''}" data-act="playas" data-w="${k}">${pp ? avatarHtml(pp, 40) : `<span class="pa-i">${i}</span>`}<b>${l}</b><small>${pp ? `⭐ ${pp.xp || 0} · ${T(pp.form)}` : L('Latihan Menengah untuk anda', 'Menengah practice for you')}</small></button>`; }).join('')}</div>
        <p class="fine">${kids.length}/5 ${L('anak', 'children')}</p>` : ''}
        ${r === 'teacher' ? `<div class="famacts two"><a class="famact a4" href="#/pantau">📊<b>${L('Pemantauan & laporan', 'Monitor & report')}</b><small>${L('Setiap murid: masa & kemajuan', 'Every student: time & progress')}</small></a><a class="famact a2" href="#/kelas">🏫<b>${L('Kelas Saya', 'My Class')}</b><small>${L('ID murid & kerja rumah', 'Student IDs & homework')}</small></a></div>` : ''}
        ${r === 'teacher' ? (c.loading ? `<div class="spin-sm"></div>` : (() => { const tp = kids0[0]; return `<div class="playas one"><button class="playasbtn me" ${tp ? `data-act="cloud-pick" data-id="${esc(tp.id)}"` : 'data-act="teachme"'}>${tp ? avatarHtml(tp, 40) : '<span class="pa-i">👩‍🏫</span>'}<b>${L('Masuk sebagai Cikgu', 'Enter as Teacher')}${tp ? ` · ${esc(tp.name)}` : ''}</b><small>${tp ? `⭐ ${tp.xp || 0} · ${T(tp.form)}` : L('Profil anda sendiri: latihan, avatar & Kad Pemain', 'Your own profile: practice, avatar & Player Card')}</small></button></div>
          <p class="fine">👩‍🎓 ${L('Murid anda log masuk dengan akaun / ID mereka sendiri. Tambah murid dalam <b>Kelas Saya</b>; pantau mereka dalam <b>📊 Pemantauan</b>.', 'Your students log in with their own account / ID. Add students in <b>My Class</b>; monitor them in <b>📊 Monitor</b>.')}</p>`; })()) : ''}
        ${r === 'teacher' ? '' : c.loading ? `<div class="spin-sm"></div>` : c.err ? `<p class="fine bad-note">${esc(c.err)}</p>` : kids.length ? `<div class="kids">${kids.map((k) => `<button class="kid" data-act="cloud-pick" data-id="${esc(k.id)}">${avatarHtml(k, 52)}<b>${esc(k.name)}</b><span>${T(k.form)} · ⭐ ${k.xp || 0}</span></button>`).join('')}</div>` : `<p class="fine">${r === 'parent' ? L('Belum ada murid dalam akaun ini. Tambah anak anda di bawah.', 'No pupils in this account yet. Add your child below.') : L('Belum ada profil. Buat profil di bawah.', 'No profile yet. Create one below.')}</p>`}
        ${kids.length >= lim || r === 'teacher' ? '' : `<details class="linkbox" ${kids.length ? '' : 'open'}><summary>➕ ${r === 'parent' ? L('Tambah anak', 'Add a child') : L('Buat profil', 'Create profile')}</summary>
          <form id="cloudNewForm" autocomplete="off">
            <label>${L('Nama murid', 'Pupil\'s name')}<input name="name" required maxlength="40"></label>
            ${r === 'teacher' ? `<label>${L('Tingkatan yang diajar', 'Form you teach')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === 4 ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label>` : dobPicker('')}
            <button class="btn primary" type="submit">${L('Tambah', 'Add')}</button><div id="childErr" class="err"></div>
          </form></details>`}
        <div class="actions-row center"><button class="btn ghost" data-act="signout">🚪 ${L('Log keluar', 'Log out')}</button></div>
      </div></div>`;
      body = `<div class="acct-bar">☁️ <b>${esc(Sync.shownLogin(user.email))}</b> <button class="link" data-act="signout">${L('Log keluar', 'Log out')}</button></div>
        <p class="fine ok-note">${L(`Profil <b>${esc(S.linking.name)}</b> akan disambung ke akaun ini.`, `Profile <b>${esc(S.linking.name)}</b> will be linked to this account.`)}</p><button class="btn big primary" data-act="link-now">🔗 ${L('Sambung & segerakkan', 'Link & sync')}</button>`;
    } else {
      const tabs = sync ? `<div class="auth-tabs" role="tablist">${[['in', '🔑 ' + L('Log Masuk', 'Log In')], ['up', '✨ ' + L('Daftar', 'Sign Up')], ['guest', '👤 ' + L('Tetamu', 'Guest')]].map(([k, t]) => `<button role="tab" data-act="auth-tab" data-t="${k}" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}">${t}</button>`).join('')}</div>` : '';
      const guest = `<form id="loginForm" autocomplete="off">
          <label>${L('Nama murid', 'Pupil\'s name')}<input name="name" required maxlength="40" placeholder="${L('cth: Aisyah binti Amirul', 'e.g. Aisyah binti Amirul')}"></label>${dobPicker('')}
          <button class="btn big primary" type="submit">${L('Main sebagai Tetamu 🚀', 'Play as Guest 🚀')}</button>
          <p class="fine">${L('Tetamu: kemajuan disimpan dalam peranti ini sahaja.', 'Guest: progress is saved on this device only.')}${sync ? ' ' + L('Daftar akaun untuk menyimpannya di awan.', 'Sign up to keep it in the cloud.') : ''}</p></form>`;
      const pwBox = (name, ac, ph = '') => `<span class="pw"><input name="${name}" type="password" required minlength="${ac === 'new-password' ? 8 : 6}" autocomplete="${ac}" ${ph}><button type="button" class="eye" data-act="eye" aria-label="${L('Tunjuk kata laluan', 'Show password')}">👁</button></span>`;
      let auth;
      if (tab === 'up') {
        const r = S.signRole || 'parent';
        if (S.pilot === undefined && sync) { S.pilot = null; Sync.pilotInfo().then((x) => { S.pilot = x; if (!Sync.user && (S.authTab === 'up')) render(); }); }
        const P = S.pilot;
        auth = `<form id="authForm" autocomplete="on" data-mode="up">
          ${Sync.pilotLeft(P, r) > 0 ? `<div class="pilotbar">🎉 ${L(`<b>Program Perintis:</b> ${Sync.pilotLeft(P, r)} tempat lagi untuk ${roleName(r)} — Premium percuma!${P.until ? ` (hingga ${new Date(P.until).toLocaleDateString('ms-MY')})` : ''}`, `<b>Pilot programme:</b> ${Sync.pilotLeft(P, r)} places left for ${roleName(r)} — free Premium!${P.until ? ` (until ${new Date(P.until).toLocaleDateString('en-GB')})` : ''}`)}</div>` : ''}
          ${S.linking ? '' : `<div class="formsec">1 · ${L('Saya seorang…', 'I am a…')}</div>
          <div class="rolepick">${[['parent', '👨‍👩‍👧', L('Ibu bapa', 'Parent'), L('hingga 5 anak', 'up to 5 children')], ['student', '🎒', L('Murid', 'Student'), L('akaun sendiri', 'own account')], ['teacher', '👩‍🏫', L('Guru', 'Teacher'), L('kelas 30 murid', 'class of 30')]].map(([k, i, l, d]) => `<label class="${r === k ? 'on' : ''}"><input type="radio" name="role" value="${k}" data-act="signrole" ${r === k ? 'checked' : ''}><span class="rp-i">${i}</span><b>${l}</b><small>${d}</small></label>`).join('')}</div>`}
          ${!S.linking && r === 'parent' ? `<div class="whopick"><span>${L('Saya:', 'I am:')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, i, l]) => `<label><input type="radio" name="ptype" value="${k}"><span>${i} ${l}</span></label>`).join('')}</div>` : ''}
          <div class="formsec">${S.linking ? '1' : '2'} · ${L('Akaun', 'Account')}</div>
          <label>${L('E-mel', 'Email')}<input name="email" type="email" required autocomplete="email" inputmode="email" placeholder="nama@gmail.com"></label>
          <label>${L('Kata laluan (sekurang-kurangnya 8 aksara, bukan nombor sahaja)', 'Password (at least 8 characters, not only numbers)')}${pwBox('pw', 'new-password')}</label>
          <label>${L('Ulang kata laluan', 'Repeat password')}${pwBox('pw2', 'new-password')}</label>
          ${S.linking ? '' : r === 'teacher' ? `<div class="formsec">3 · ${L('Maklumat guru', 'Teacher details')}</div>
          <label>${L('Nama cikgu', 'Teacher\'s name')}<input name="dname" required maxlength="40" placeholder="${L('cth: Cikgu Amirul', 'e.g. Mr Amirul')}"></label>
          <label>${L('Sekolah (pilihan)', 'School (optional)')}<input name="school" maxlength="60"></label>
          <label>${L('Tingkatan yang diajar', 'Form you teach')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === 4 ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label>
          <label class="check consent"><input type="checkbox" name="consent" required> ${L('Saya akan memastikan ibu bapa/sekolah bersetuju sebelum menambah pelajar ke kelas saya.', 'I will make sure parents/the school agree before adding students to my class.')}</label>`
          : `<div class="formsec">3 · ${r === 'student' ? L('Maklumat kamu', 'About you') : L('Maklumat anak pertama', 'First child\'s details')}</div>
          <label>${r === 'student' ? L('Nama kamu', 'Your name') : L('Nama anak', 'Child\'s name')}<input name="dname" required maxlength="40" placeholder="${L('cth: Aisyah binti Amirul', 'e.g. Aisyah binti Amirul')}"></label>
          ${dobPicker('')}
          <label class="check consent"><input type="checkbox" name="consent" required> ${r === 'student' ? L('Ibu bapa/penjaga saya tahu dan bersetuju saya menggunakan MateMagik.', 'My parent/guardian knows and agrees that I use MateMagik.') : L('Saya ibu bapa/penjaga dan bersetuju kemajuan pembelajaran anak disimpan untuk tujuan pembelajaran.', 'I am the parent/guardian and agree that my child\'s learning progress is stored for learning.')}</label>`}
          <button class="btn big primary" type="submit">${L('Daftar & Mula', 'Sign Up & Start')} ✨</button>
          <p class="fine">${L('Kemajuan diikuti di app Android, laman web dan peranti lain — boleh dibuka serentak. Akaun yang sama dengan MateMagik Tahun 1–6.', 'Progress follows you to the Android app, the website and other devices — they can be open at the same time. Same account as MateMagik Year 1–6.')}</p>
          <div id="authErr" class="err"></div></form>`;
      } else {
        auth = `<form id="authForm" autocomplete="on" data-mode="in">
          <label>${L('E-mel atau ID pelajar', 'Email or student ID')}<input name="email" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" inputmode="email" placeholder="${L('nama@gmail.com atau aiman.t3', 'name@gmail.com or aiman.t3')}"></label>
          <label>${L('Kata laluan', 'Password')}${pwBox('pw', 'current-password')}</label>
          <button class="btn big primary" type="submit">${L('Log Masuk', 'Log In')} ☁️</button>
          <p class="fine"><a href="#" data-act="forgot">${L('Lupa kata laluan?', 'Forgot password?')}</a> · ${L('Belum ada akaun?', 'No account yet?')} <a href="#" data-act="auth-tab" data-t="up">${L('Daftar', 'Sign up')}</a></p>
          <p class="fine">☁️ ${L('Sudah ada akaun MateMagik Tahun 1–6? Guna e-mel & kata laluan yang sama.', 'Already have a MateMagik Year 1–6 account? Use the same email & password.')}</p>
          <div id="authErr" class="err"></div></form>`;
      }
      body = tabs + (S.linking ? `<p class="fine ok-note">${L(`Log masuk atau daftar untuk menyambung <b>${esc(S.linking.name)}</b> ke akaun.`, `Log in or sign up to link <b>${esc(S.linking.name)}</b> to an account.`)} <button class="link" data-act="link-cancel">${L('Batal', 'Cancel')}</button></p>` : '') + (tab === 'guest' ? guest : auth);
    }
    return `<div class="login"><div class="login-card">
      <a class="lv-joinpill" href="${esc(CFG.joinUrl || '../rendah/index.html#/sertai')}">⚡ ${L('Ada PIN permainan kelas? Sertai di sini', 'Got a class game PIN? Join here')}</a>
      <div class="langsw center" role="group"><button data-act="lang" data-l="ms" class="${en ? '' : 'on'}">Bahasa Melayu</button><button data-act="lang" data-l="en" class="${en ? 'on' : ''}">English</button></div>
      <div class="hero-mark">∑</div><h1>${esc(APP)}</h1>
      <p class="sub">${L('Nota · Latihan · Ujian Rawak · KBAT · Kertas Gaya SPM · Makmal · Permainan<br>Matematik KSSM Tingkatan 1 – 5', 'Notes · Practice · Random Tests · HOTS · SPM-style Papers · Labs · Games<br>KSSM Mathematics Form 1 – 5')}</p>
      ${body}
      ${(() => { const g = known.filter((k, i, a) => !k.owner && a.findIndex((x) => x.id === k.id) === i); return !user && !S.linking && g.length ? `<div class="known"><div class="fine">${L('Tetamu pada peranti ini:', 'Guests on this device:')}</div>${g.map((k) => `<button class="chip" data-act="switch" data-id="${esc(k.id)}">👤 ${esc(k.name)} · T${k.form}</button>`).join('')}</div>` : ''; })()}
      ${CFG.primaryUrl && !IS_NATIVE && !user ? `<a class="btn sec-link" href="${esc(CFG.primaryUrl)}">🧒 ${L('Sekolah rendah? Buka <b>MateMagik</b> (Tahun 1–6) →', 'Primary school? Open <b>MateMagik</b> (Year 1–6) →')}</a>` : ''}
      <div class="login-foot">${!IS_NATIVE && !IS_IOS && CFG.apkUrl ? `<a href="${esc(CFG.apkUrl)}" download data-act="apk">🤖 ${L('App Android', 'Android app')}</a>` : ''}</div>
    </div></div>`;
  }

  function viewHome(f) {
    const chs = MM.forms[f]; const done = chs.filter((c) => chProg(c.key).n > 0).length;
    const h = new Date().getHours(); const greet = h < 12 ? L('Selamat pagi', 'Good morning') : h < 19 ? L('Selamat petang', 'Good afternoon') : L('Selamat malam', 'Good evening');
    const lastPaper = S.p.papers[0]; const nb = Object.keys(S.p.badges).length;
    const weak = chs.map((c) => ({ c, pr: chProg(c.key) })).filter((x) => x.pr.n >= 5 && x.pr.pct < 60).sort((a, b) => a.pr.pct - b.pr.pct).slice(0, 2);
    return shell(`
      <section class="hello"><div><h2>${greet}, ${esc(S.p.name)}! 👋</h2>
        <p>${L('Tahap', 'Level')} ${level(S.p.xp)} <span class="lvl-t">${levelName(level(S.p.xp))}</span> · ${L(`${done}/${chs.length} bab ${T(f)} dicuba`, `${done}/${chs.length} ${T(f)} chapters tried`)} · 🏅 ${nb}/${BADGES.length}${lastPaper ? ` · ${L('Kertas terakhir', 'Last paper')}: <b>${lastPaper.grade}</b>` : ''}</p></div>
        <div class="hello-actions">
          ${ROLE() === 'teacher' ? `<a class="btn live-btn" href="#/live">⚡ ${L('Kuiz Langsung Kelas', 'Live Class Quiz')}${PREM() ? '' : ' 🔒'}</a>` : `<a class="btn live-btn" href="${esc(CFG.joinUrl || '../rendah/index.html#/sertai')}">⚡ ${L('Sertai kuiz kelas', 'Join a class quiz')}</a>`}
          ${HAS_SYNC() && Sync.user ? `<a class="btn" href="#/duel2?t=${f}">🌐 ${L('Battle Online', 'Online Battle')}</a>${(Sync.bgBlock && Sync.bgBlock()) || (Sync.bgHostBlock && Sync.bgHostBlock()) ? '' : `<a class="btn bg-home-btn" href="${esc((CFG.liveUrl || '../rendah/index.html#/live') + '?k=blackgate&m=1')}">🌑 Blackgate Online${PREM() ? '' : ' 🔒'}</a>`}` : ''}
          <a class="btn primary" href="#/ujian?f=${f}">📝 ${L('Ujian Rawak', 'Random Test')}</a>
          <a class="btn dark" href="#/spm">🎓 ${L('Kertas SPM', 'SPM Papers')}</a>
          <a class="btn" href="#/kbat/${f}">🧠 KBAT</a>
          <a class="btn game-btn" href="#/main?f=${f}">🎮 ${L('Main', 'Play')}</a>
          <a class="btn album-btn" href="#/album">🃏 ${Object.keys(S.p.stickers || {}).length}/${STICKERS.list.length}</a>
        </div></section>${clsAskCards()}${taskCardsM()}
      ${dailyCard()}${certStrip(f)}
      ${weak.length ? `<div class="notice">🎯 ${L('Cadangan ulang kaji', 'Suggested revision')}: ${weak.map((w) => `<a href="#/bab/${f}/${w.c.id}">${w.c.icon} ${w.c.title} (${w.pr.pct}%)</a>`).join(' · ')}</div>` : ''}
      ${formTabs(f, '#/t/')}
      <section class="units">${chs.map((c) => { const pr = chProg(c.key); return `
        <a class="unit" href="#/bab/${f}/${c.id}" style="--uc:${c.color}"><span class="uicon">${c.icon}</span><span class="uno">${L('Bab', 'Ch.')} ${c.no}</span><span class="utitle">${c.title}</span><span class="ustars">${stars(pr.best)}</span><span class="ubar"><i style="width:${pr.best}%"></i></span><span class="umeta">${pr.n ? L(`${pr.n} soalan · terbaik ${pr.best}%`, `${pr.n} questions · best ${pr.best}%`) : L('Belum dicuba', 'Not tried yet')}</span></a>`; }).join('')}
        <a class="unit unit-kbat" href="#/kbat/${f}" style="--uc:#24304f"><span class="uicon">🧠</span><span class="uno">${T(f)}</span><span class="utitle">${L('Cabaran KBAT', 'HOTS Challenge')}</span><span class="umeta">${L('Soalan aras tinggi dari semua bab', 'Higher-order questions from every chapter')}</span></a>
      </section>`, '#/');
  }

  function viewChapter(f, id) {
    const c = MM.chapter(f, id); if (!c) return viewHome(f); const pr = chProg(c.key); const list = MM.forms[f]; const i = list.indexOf(c);
    return shell(`
      <div class="crumbs"><a href="#/t/${f}">${T(f)}</a> › ${L('Bab', 'Chapter')} ${c.no}</div>
      <section class="unit-head" style="--uc:${c.color}"><span class="uicon big">${c.icon}</span><div><h2>${c.title}</h2><p>${stars(pr.best)} &nbsp; ${L(`Skor terbaik ${pr.best}% · ${pr.n} soalan dijawab`, `Best score ${pr.best}% · ${pr.n} questions answered`)}</p></div></section>
      <div class="actions-row">
        <a class="btn primary" href="#/latihan/${f}/${id}">✏️ ${L('Latihan Objektif', 'Objective Practice')}</a>
        <a class="btn" href="#/latihan/${f}/${id}?m=s">✍️ ${L('Latihan Subjektif', 'Subjective Practice')}</a>
        <a class="btn dark" href="#/latihan/${f}/${id}?k=1">🧠 KBAT</a>
        <button class="btn" data-act="print-notes" data-f="${f}" data-id="${id}">🖨️ ${L('Cetak Nota', 'Print Notes')}</button>
        <button class="btn" data-act="print-ws" data-f="${f}" data-id="${id}">📄 ${L('Lembaran Kerja', 'Worksheet')}</button>
      </div>
      ${(() => { const rw = window.REALWORLD && window.REALWORLD[c.key]; return rw ? `<div class="rw"><div class="rw-t">🌍 ${L('Dalam dunia sebenar', 'In the real world')}</div>${L(rw[0], rw[1])}<details><summary>🤔 ${L('Soalan fikir', 'Think about it')}: ${L(rw[2], rw[3])}</summary>💡 ${math(L(rw[4], rw[5]))}</details></div>` : ''; })()}
      ${(() => { const secs = (c.notes().match(/<h4>(.*?)<\/h4>/g) || []).map((h) => h.replace(/<\/?h4>/g, '')); return `<nav class="toc"><a href="#" data-act="jump" data-to="vis">👀 ${L('Visual', 'Visual')}</a>${secs.map((t, i) => `<a href="#" data-act="jump" data-to="h${i}">${t}</a>`).join('')}<a href="#" data-act="jump" data-to="flash">🃏 ${L('Kad imbas', 'Flashcards')}</a><a href="#" data-act="jump" data-to="exlist">✏️ ${L('20 contoh', '20 examples')}</a></nav>`; })()}
      <div id="vis">${window.VISUAL && window.VISUAL.V[c.key] ? math(window.VISUAL.V[c.key]()) : ''}</div>
      <article class="notes" data-ch="${c.key}">${math(c.notes())}</article>
      <div class="secbar"><h3>🃏 ${L('Kad Imbas — ketik untuk terbalikkan', 'Flashcards — tap to flip')}</h3></div><div class="fc-wrap" id="flash"></div>
      <div class="secbar"><h3>✏️ ${L('20 Contoh Tambahan Berserta Penyelesaian', '20 More Worked Examples')}</h3><button class="btn sm" data-act="more-ex" data-f="${f}" data-id="${id}">🔄 ${L('Jana 20 contoh baharu', 'Generate 20 new examples')}</button></div>
      <p class="fine">${L('Cuba selesaikan dahulu, kemudian buka untuk melihat langkah demi langkah.', 'Try each one first, then open it to see the step-by-step solution.')}</p><div class="ex-list" id="exlist">${examplesHtml(c)}</div>
      <div class="actions-row between chnav">${i > 0 ? `<a class="btn ghost" href="#/bab/${f}/${list[i - 1].id}">‹ ${list[i - 1].title}</a>` : '<span></span>'}<a class="btn primary" href="#/latihan/${f}/${id}">✏️ ${L('Uji kefahaman', 'Test yourself')}</a>${i < list.length - 1 ? `<a class="btn ghost" href="#/bab/${f}/${list[i + 1].id}">${list[i + 1].title} ›</a>` : '<span></span>'}</div>`, '#/');
  }

  // ----- interactive notes helpers -----
  function examplesHtml(c) {
    const out = [], seen = new Set(); let g = 0;
    while (out.length < 20 && g++ < 200) { let q; try { q = genOne(c, out.length >= 16 ? 'kbat' : 'nokbat', false); } catch (e) { continue; } const k = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(k)) continue; seen.add(k); out.push(q); }
    return out.map((q) => `<details class="ex"><summary>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span> ' : ''}${math(q.q)}</summary><ol class="steps">${q.steps.map((s) => `<li>${math(s)}</li>`).join('')}</ol><div class="ans">✅ ${L('Jawapan', 'Answer')}: ${math(q.answer)}</div></details>`).join('');
  }
  function quickCheckHtml(c, k) {
    let q; try { q = genOne(c, 'nokbat', false); } catch (e) { return ''; }
    S.qc = S.qc || {}; S.qc[k] = q;
    return `<div class="qc" data-qc="${k}"><div class="qc-t"><span>🔍 ${L('Semak Faham', 'Quick Check')}</span><button class="btn sm ghost" data-act="qc-new" data-k="${k}" data-ch="${c.key}">🔄 ${L('Soalan lain', 'Another one')}</button></div><div class="qc-q">${math(q.q)}</div><div class="choices">${q.choices.map((ch, i) => `<button class="choice" data-act="qc-pick" data-k="${k}" data-i="${i}"><span class="lbl">${LET[i]}</span><span>${math(ch)}</span></button>`).join('')}</div><div data-fb></div></div>`;
  }
  function enhanceNotes(root) {
    const art = root.querySelector('.notes[data-ch]'); if (!art) return; const [f, id] = art.dataset.ch.split('-'); const c = MM.chapter(+f, id);
    // step-by-step reveal for worked examples
    art.querySelectorAll('.nbox.contoh, .nbox.kbatbox, .nbox.spmbox').forEach((b) => { const lis = [...b.querySelectorAll('ol.steps > li')]; if (lis.length < 2) return; b.classList.add('stepper'); lis.forEach((li, i) => { if (i > 0) li.classList.add('hid'); }); const bar = document.createElement('div'); bar.className = 'stepbtns'; bar.innerHTML = `<button class="btn sm" data-act="step-next">▶ ${L('Langkah seterusnya', 'Next step')}</button><button class="btn sm ghost" data-act="step-all">${L('Tunjuk semua', 'Show all')}</button>`; b.appendChild(bar); });
    // quick checks after the first three worked examples (or after sections)
    const anchors = [...art.querySelectorAll('.nbox.contoh')]; const spots = anchors.length ? anchors : [...art.querySelectorAll('h4')];
    spots.slice(0, 3).forEach((el, i) => el.insertAdjacentHTML('afterend', quickCheckHtml(c, `${c.key}-${i}`)));
    // flashcards from formula boxes, tables & glossary
    const cards = [];
    art.querySelectorAll('.nbox.rumus tr').forEach((tr) => { const td = tr.querySelectorAll('td'); if (td.length === 2) cards.push([td[0].innerHTML, td[1].innerHTML]); });
    art.querySelectorAll('.glossary tr').forEach((tr, i) => { const td = tr.querySelectorAll('td'); if (i && td.length === 2 && cards.length < 24) cards.push([td[0].innerHTML, td[1].innerHTML]); });
    if (cards.length < 6) art.querySelectorAll('table.ntable tr').forEach((tr) => { const td = tr.querySelectorAll('td'); if (td.length >= 2 && cards.length < 12 && !tr.closest('.glossary') && !tr.closest('.rumus')) cards.push([td[0].innerHTML, td[1].innerHTML]); });
    const fl = root.querySelector('#flash'); if (fl) { if (cards.length) fl.innerHTML = cards.map(([a, b]) => `<button class="fc" data-act="flip"><span class="f1">${a}</span><span class="f2">${b}</span></button>`).join(''); else { fl.previousElementSibling.remove(); fl.remove(); } }
  }

  // ----- practice -----
  function startPractice(f, id, kbatOnly, subj) {
    const chs = id === 'kbat' ? MM.forms[f] : [MM.chapter(f, id)];
    const qs = [], seen = new Set(); let g = 0, last = '';
    while (qs.length < 10 && g++ < 300) {
      const ch = id === 'kbat' ? R.pick(chs) : chs[0];
      let q; try { q = genOne(ch, kbatOnly || id === 'kbat' ? 'kbat' : 'all', subj); } catch (e) { console.warn(e); continue; }
      const k = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(k) && g < 250) continue;
      const sig = ch.key + q.gid; if (sig === last && ch.gens.length > 2 && R.chance(0.6) && g < 200) continue;
      seen.add(k); last = sig; qs.push(q);
    }
    S.session = { f, id, kbatOnly, subj, qs, i: 0, picks: [], correct: 0, start: Date.now(), lang: window.LANG() };
  }
  const practiceHref = (s, subj = s.subj) => { const ps = []; if (s.kbatOnly) ps.push('k=1'); if (subj) ps.push('m=s'); return s.id === 'kbat' ? `#/kbat/${s.f}${subj ? '?m=s' : ''}` : `#/latihan/${s.f}/${s.id}${ps.length ? '?' + ps.join('&') : ''}`; };
  const chTitle = (s) => (s.id === 'harian' ? `⚡ ${L('Cabaran Harian', 'Daily Challenge')} · ${fmtDate(Date.now())}` : s.id === 'kbat' ? `🧠 ${L('Cabaran KBAT', 'HOTS Challenge')} · ${T(s.f)}` : MM.chapter(s.f, s.id).title);
  function viewPractice() {
    const s = S.session; if (s.i >= s.qs.length) return viewPracticeDone();
    const q = s.qs[s.i], picked = s.picks[s.i], answered = picked !== undefined, ok = answered && isRight(q, picked);
    return shell(`
      <div class="crumbs"><a href="${s.id === 'kbat' || s.daily ? `#/t/${s.f}` : `#/bab/${s.f}/${s.id}`}">‹ ${chTitle(s)}</a></div>
      ${s.daily ? '' : `<div class="modesw"><a href="${practiceHref(s, false)}" class="${s.subj ? '' : 'on'}">✏️ ${L('Objektif', 'Objective')}</a><a href="${practiceHref(s, true)}" class="${s.subj ? 'on' : ''}">✍️ ${L('Subjektif', 'Subjective')}</a>${s.daily ? '' : '</div>'}`}
      <div class="progress"><i style="width:${(s.i / s.qs.length) * 100}%"></i></div>
      <div class="qcard ${answered ? (ok ? 'is-ok' : 'is-bad') : ''}">
        <div class="qmeta"><span>${L('Soalan', 'Question')} ${s.i + 1} / ${s.qs.length}</span>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span>' : ''}${s.id === 'kbat' || s.daily ? `<span class="tag">${esc(q.chTitle)}</span>` : ''}<span class="tag">${q.subj ? '✍️ ' + L('Subjektif', 'Subjective') + ` · ${marksOf(q)} ${L('markah', 'marks')}` : '✏️ ' + L('Objektif', 'Objective')}</span></div>
        <div class="qtext">${math(q.q)}</div>
        ${q.subj ? subjBox(q, picked, answered, 'subjForm') : choicesHtml(q, picked, answered)}
        ${answered ? feedback(q, ok, picked) : ''}
      </div>
      ${answered ? `<div class="actions-row center"><button class="btn primary big" data-act="next">${s.i + 1 < s.qs.length ? L('Seterusnya ➜', 'Next ➜') : L('Lihat keputusan 🏁', 'See results 🏁')}</button></div>` : ''}`, '#/');
  }
  const choicesHtml = (q, picked, answered, act = 'pick') => `<div class="choices">${q.choices.map((c, i) => { let cls = ''; if (answered) { if (c === q.answer) cls = 'right'; else if (i === picked) cls = 'wrong'; else cls = 'dim'; } else if (i === picked) cls = 'sel'; return `<button class="choice ${cls}" data-act="${act}" data-i="${i}" ${answered ? 'disabled' : ''}><span class="lbl">${LET[i]}</span><span>${math(c)}</span></button>`; }).join('')}</div>`;
  function subjBox(q, val, locked, formId) {
    const h = subjHint(q);
    return `<form class="subj" id="${formId}" autocomplete="off"><div class="subj-row"><input name="ans" value="${esc(val ?? '')}" ${locked ? 'disabled' : ''} placeholder="${esc(h)}" aria-label="${L('Jawapan', 'Answer')}">${formId === 'subjForm' && !locked ? `<button class="btn primary" type="submit">${L('Semak ✔', 'Check ✔')}</button>` : ''}</div>
      <div class="symbar">${['−', '/', '√', '²', '³', '°', 'π', '(', ')', ','].map((k) => `<button type="button" data-sym="${k}" ${locked ? 'disabled' : ''}>${k}</button>`).join('')}</div>
      <div class="fine">${esc(h)} · ${L('Tunjukkan jalan kerja di kertas!', 'Show your working on paper!')}</div></form>`;
  }
  function feedback(q, ok, picked) {
    const praise = [L('🎉 Betul! Hebat!', '🎉 Correct! Great!'), L('✅ Tepat sekali!', '✅ Spot on!'), L('🌟 Bagus!', '🌟 Well done!'), L('👏 Syabas!', '👏 Excellent!')];
    return `<div class="feedback ${ok ? 'ok' : 'bad'}"><div class="fb-title">${ok ? praise[Math.floor(Math.random() * praise.length)] : `💪 ${L('Belum tepat.', 'Not quite.')} ${q.subj ? `${L('Jawapan anda', 'Your answer')}: ${shownPick(q, picked)} · ` : ''}${L('Jawapan', 'Answer')}: <b>${math(q.answer)}</b>`}</div>${scheme(q)}</div>`;
  }
  function scheme(q) {
    const marks = marksOf(q), steps = q.steps, tags = steps.map(() => '');
    if (q.subj) { tags[steps.length - 1] = 'N1'; let k = marks - 1; for (let i = steps.length - 2; i >= 0 && k > 0; i--, k--) tags[i] = 'K1'; }
    return `<div class="scheme"><div class="scheme-t">📋 ${L('Skema jawapan · Langkah kerja', 'Answer scheme · Working steps')}${q.subj ? ` · ${marks} ${L('markah', 'marks')}` : ''}</div><ol>${steps.map((st, i) => `<li>${math(st)}${tags[i] ? ` <span class="mk">${tags[i]}</span>` : ''}</li>`).join('')}</ol>${q.subj ? `<div class="fine">${L('K1 = markah kaedah · N1 = markah jawapan', 'K1 = method mark · N1 = answer mark')}</div>` : ''}</div>`;
  }
  function viewPracticeDone() {
    const s = S.session, sc = pct(s.correct, s.qs.length);
    return shell(`<section class="result"><div class="big-score ${sc >= 80 ? 'great' : sc >= 50 ? 'ok' : 'low'}">${sc}%</div>
      <h2>${sc >= 90 ? L('Cemerlang! 🏆', 'Excellent! 🏆') : sc >= 70 ? L('Bagus! 🌟', 'Great! 🌟') : sc >= 50 ? L('Boleh tahan! 👍', 'Good effort! 👍') : L('Jangan putus asa! 💪', 'Keep going! 💪')}</h2>
      <p>${L(`${s.correct} daripada ${s.qs.length} betul`, `${s.correct} out of ${s.qs.length} correct`)} · ${chTitle(s)} · +${s.correct * 10 + s.qs.length * 2} ⭐</p><div class="stars-big">${stars(sc)}</div>
      <div class="actions-row center">${s.daily ? `<a class="btn primary" href="#/t/${s.f}">🏠 ${L('Utama', 'Home')}</a>` : `<button class="btn primary" data-act="again">🔁 ${L('Set soalan baharu', 'New set')}</button>`}<button class="btn" data-act="again" data-subj="${s.subj ? '0' : '1'}">${s.subj ? '✏️ ' + L('Cuba objektif', 'Try objective') : '✍️ ' + L('Cuba subjektif', 'Try subjective')}</button>${s.id !== 'kbat' ? `<a class="btn" href="#/bab/${s.f}/${s.id}">📖 ${L('Baca nota', 'Read notes')}</a>` : ''}<button class="btn" data-act="print-session">🖨️ ${L('Cetak soalan + skema', 'Print questions + scheme')}</button></div></section>
      <h3 class="sec">${L('Semakan jawapan', 'Answer review')}</h3>${reviewList(s.qs, s.picks)}`, '#/');
  }
  function reviewList(qs, picks) {
    return `<div class="review">${qs.map((q, i) => { const p = picks[i], ok = isRight(q, p); return `<details class="rv ${ok ? 'ok' : 'bad'}"><summary><b>${i + 1}.</b> ${ok ? '✅' : '❌'} ${q.subj ? '✍️' : ''} <span>${math(q.q.replace(/<svg[\s\S]*?<\/svg>/g, ' [' + L('rajah', 'diagram') + '] ').replace(/<table[\s\S]*?<\/table>/g, ' [' + L('jadual', 'table') + '] ').replace(/<[^>]+>/g, ' ').slice(0, 110))}…</span></summary><div class="qtext">${math(q.q)}</div><p>${L('Jawapan anda', 'Your answer')}: <b>${shownPick(q, p)}</b> · ${L('Jawapan betul', 'Correct answer')}: <b>${math(q.answer)}</b></p>${scheme(q)}</details>`; }).join('')}</div>`;
  }
  function recordPractice() {
    const s = S.session; const sc = pct(s.correct, s.qs.length);
    const multi = s.id === 'kbat' || s.daily; const keys = multi ? [...new Set(s.qs.map((q) => q.ch))] : [`${s.f}-${s.id}`];
    keys.forEach((key) => { const mine = s.qs.map((q, i) => [q, i]).filter(([q]) => !multi || q.ch === key); const c = mine.filter(([q, i]) => isRight(q, s.picks[i])).length; const u = S.p.ch[key] || { n: 0, c: 0, best: 0 }; u.n += mine.length; u.c += c; if (!multi) u.best = Math.max(u.best || 0, sc); u.last = Date.now(); S.p.ch[key] = u; });
    S.p.kbatRight += s.qs.filter((q, i) => q.kbat && isRight(q, s.picks[i])).length; S.p.qTotal += s.qs.length;
    S.p.xp += s.correct * 10 + s.qs.length * 2; touchStreak();
    if (s.daily) { S.p.daily = S.p.daily || {}; const first = !S.p.daily[dailyKey()]; S.p.daily[dailyKey()] = s.correct; S.p.xp += 20; Store.put(S.p); if (first) award(s.correct === 5 ? 2 : 1, L(`Cabaran Harian ${s.correct}/5`, `Daily Challenge ${s.correct}/5`)); }
    else { Store.put(S.p); if (sc >= 80) award(sc === 100 ? 1 : 0, L(`Lulus latihan ${sc}%`, `Passed practice with ${sc}%`)); }
    checkCert(s.f); checkBadges();
  }

  // ----- random test -----
  const kindSelect = (sel = 'O') => `<label>${L('Jenis soalan', 'Question type')}<select name="kind">${['O', 'S', 'C'].map((k) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${kindLabel(k)}</option>`).join('')}</select></label>`;
  function viewTestSetup(params) {
    const f = +(params.get('f') || S.p.form); const chs = MM.forms[f];
    return shell(`<h2 class="page-t">📝 ${L('Ujian Rawak', 'Random Test')}</h2><p class="lead">${L('Soalan dijana secara rawak. Kongsi <b>kod set</b> supaya rakan atau guru mendapat soalan yang sama.', 'Questions are randomly generated. Share the <b>set code</b> so friends or teachers get the same questions.')}</p>
      ${formTabs(f, '#/ujian?f=')}
      <div class="grid2"><form class="card" id="testForm"><h3>${L('Ujian baharu', 'New test')} · ${T(f)}</h3><input type="hidden" name="f" value="${f}">
        <div class="checks">${chs.map((c) => `<label class="check"><input type="checkbox" name="ch" value="${c.id}" checked> ${c.icon} ${c.no}. ${c.title}</label>`).join('')}</div>
        <div class="actions-row"><button type="button" class="btn sm ghost" data-act="checkall">✔ ${L('Semua', 'All')}</button><button type="button" class="btn sm ghost" data-act="checknone">✕ ${L('Tiada', 'None')}</button></div>
        <label>${L('Bilangan soalan', 'Number of questions')}<select name="n">${[10, 20, 30, 40].map((n) => `<option ${n === 20 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${kindSelect()}
        <label class="check"><input type="checkbox" name="kbat" checked> ${L('Sertakan soalan KBAT (≈20%)', 'Include HOTS questions (≈20%)')}</label>
        <label class="check"><input type="checkbox" name="timer" checked> ${L('Pemasa (1.5 min / soalan)', 'Timer (1.5 min / question)')}</label>
        <button class="btn primary big" type="submit">${L('Mula Ujian', 'Start Test')} ▶</button></form>
      <form class="card" id="codeForm"><h3>${L('Ada kod set?', 'Have a set code?')}</h3><p class="fine">${L('Contoh', 'Example')}: F4-20-K-7QX2M</p><label>${L('Kod set', 'Set code')}<input name="code" required placeholder="F4-20-K-XXXXX" style="text-transform:uppercase"></label><label class="check"><input type="checkbox" name="timer" checked> ${L('Pemasa', 'Timer')}</label><button class="btn primary" type="submit">${L('Buka', 'Open')} ▶</button>
        ${S.p.tests.length ? `<h3 style="margin-top:18px">${L('Ujian terdahulu', 'Past tests')}</h3><div class="review">${S.p.tests.slice(0, 6).map((t) => `<div class="rv"><b>${pct(t.marks, t.max)}%</b> · ${t.code} · ${fmtDate(t.date)}</div>`).join('')}</div>` : ''}</form></div>`, '#/ujian');
  }
  function startTest(code, timer, ids) { const g = genTest(code, ids); if (!g) { toast(L('Kod tidak sah', 'Invalid code')); return false; } S.test = { ...g, picks: [], i: 0, start: Date.now(), timer, limit: timer ? Math.round(g.qs.length * 90) : 0, done: false }; return true; }
  function viewTestRun() {
    const t = S.test; if (!t) return viewTestSetup(new URLSearchParams()); if (t.done) return viewTestResult();
    const q = t.qs[t.i], pk = t.picks[t.i];
    return shell(`<div class="test-bar"><b>${t.code}</b><span class="timer" id="timer">${t.timer ? '⏱' : ''}</span><button class="btn sm" data-act="test-finish">${L('Hantar', 'Submit')} ✔</button></div>
      <div class="dots">${t.qs.map((x, i) => `<button class="dot ${t.picks[i] !== undefined && t.picks[i] !== '' ? 'ans' : ''} ${x.subj ? 'sb' : ''} ${i === t.i ? 'cur' : ''}" data-act="test-go" data-i="${i}">${i + 1}</button>`).join('')}</div>
      <div class="qcard"><div class="qmeta"><span>${L('Soalan', 'Question')} ${t.i + 1} / ${t.qs.length}</span>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span>' : ''}<span class="tag">${esc(q.chTitle)}</span>${q.subj ? `<span class="tag">✍️ ${marksOf(q)} ${L('markah', 'marks')}</span>` : ''}</div>
        <div class="qtext">${math(q.q)}</div>${q.subj ? subjBox(q, pk, false, 'testSubj') : choicesHtml(q, pk, false, 'test-pick')}</div>
      <div class="actions-row between"><button class="btn" data-act="test-go" data-i="${t.i - 1}" ${t.i === 0 ? 'disabled' : ''}>‹ ${L('Sebelum', 'Prev')}</button><button class="btn primary" data-act="test-go" data-i="${t.i + 1}" ${t.i === t.qs.length - 1 ? 'disabled' : ''}>${L('Seterusnya', 'Next')} ›</button></div>`, '#/ujian');
  }
  function finishTest() {
    const t = S.test; if (!t || t.done) return; t.done = true; t.secs = Math.round((Date.now() - t.start) / 1000);
    t.marks = t.qs.reduce((a, q, i) => a + (isRight(q, t.picks[i]) ? marksOf(q) : 0), 0); t.max = t.qs.reduce((a, q) => a + marksOf(q), 0);
    t.qs.forEach((q, i) => { const u = S.p.ch[q.ch] || { n: 0, c: 0, best: 0 }; u.n++; if (isRight(q, t.picks[i])) u.c++; S.p.ch[q.ch] = u; });
    S.p.kbatRight += t.qs.filter((q, i) => q.kbat && isRight(q, t.picks[i])).length; S.p.qTotal += t.qs.length;
    S.p.tests.unshift({ code: t.code, f: t.f, marks: t.marks, max: t.max, n: t.qs.length, date: Date.now(), secs: t.secs }); S.p.tests = S.p.tests.slice(0, 60);
    S.p.xp += t.marks * 8; touchStreak(); Store.put(S.p); if (pct(t.marks, t.max) >= 70) award(pct(t.marks, t.max) >= 90 ? 2 : 1, L(`Ujian ${pct(t.marks, t.max)}%`, `Test ${pct(t.marks, t.max)}%`)); checkCert(t.f); checkBadges();
  }
  function viewTestResult() {
    const t = S.test, sc = pct(t.marks, t.max);
    return shell(`<section class="result"><div class="big-score ${sc >= 80 ? 'great' : sc >= 50 ? 'ok' : 'low'}">${sc}%</div><h2>${t.marks} / ${t.max} ${L('markah', 'marks')} · ${L('Gred', 'Grade')} ${SPM.grade(sc)}</h2><p>${t.code} · ${kindLabel(t.kind)} · ${fmtDur(t.secs)}</p>
      <div class="actions-row center"><a class="btn primary" href="#/ujian?f=${t.f}">📝 ${L('Ujian lain', 'Another test')}</a><button class="btn" data-act="print-test">🖨️ ${L('Cetak set ini + skema', 'Print this set + scheme')}</button></div></section>
      <h3 class="sec">${L('Analisis mengikut bab', 'Analysis by chapter')}</h3><div class="bars">${[...new Set(t.qs.map((q) => q.ch))].map((k) => { const mine = t.qs.map((q, i) => [q, i]).filter(([q]) => q.ch === k); const c = mine.filter(([q, i]) => isRight(q, t.picks[i])).length; const p = pct(c, mine.length); return `<div class="hbar"><span>${esc(mine[0][0].chTitle)}</span><div class="track"><i style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 40 ? 'var(--warn)' : 'var(--bad)'}"></i></div><b>${c}/${mine.length}</b></div>`; }).join('')}</div>
      <h3 class="sec">${L('Semakan jawapan', 'Answer review')}</h3>${reviewList(t.qs, t.picks)}`, '#/ujian');
  }

  // ----- SPM-style papers -----
  function viewSpmHub() {
    const hist = S.p.papers.slice(0, 8);
    return shell(`<h2 class="page-t">🎓 ${L('Kertas Gaya SPM & Peperiksaan', 'SPM-style & Exam Papers')}</h2>
      <div class="notice">ℹ️ ${L('Semua soalan adalah <b>soalan asal</b> mengikut format SPM 1449 (mulai 2021) — bukan salinan kertas sebenar Lembaga Peperiksaan. Setiap kertas dijana semula, jadi anda boleh berlatih tanpa had.', 'All questions are <b>original</b> and follow the SPM 1449 format (from 2021) — they are not copies of real exam-board papers. Every paper is freshly generated, so you can practise without limit.')}</div>
      <div class="grid2">
        <div class="card"><h3>📄 ${L('Kertas 1 (1449/1)', 'Paper 1 (1449/1)')}</h3><p>${L('40 soalan objektif · 1 jam 30 minit · 40 markah', '40 objective questions · 1 h 30 min · 40 marks')}</p>
          <form id="k1Form"><label>${L('Skop', 'Scope')}<select name="scope"><option value="12345">${L('SPM penuh (Tingkatan 1–5)', 'Full SPM (Forms 1–5)')}</option><option value="45">${L('Tingkatan 4 & 5 sahaja', 'Forms 4 & 5 only')}</option>${FORMS.map((f) => `<option value="${f}">${L('Peperiksaan akhir tahun', 'End-of-year exam')} · ${T(f)}</option>`).join('')}</select></label>
          <label class="check"><input type="checkbox" name="timer" checked> ${L('Pemasa 90 minit', '90-minute timer')}</label><button class="btn primary" type="submit">${L('Mula Kertas 1', 'Start Paper 1')} ▶</button></form></div>
        <div class="card"><h3>📝 ${L('Kertas 2 (1449/2)', 'Paper 2 (1449/2)')}</h3><p>${L('Bahagian A: 10 soalan (40 m) · B: 5 soalan (45 m) · C: pilih 1 daripada 2 (15 m) · 2 jam 30 minit', 'Section A: 10 questions (40 m) · B: 5 questions (45 m) · C: choose 1 of 2 (15 m) · 2 h 30 min')}</p>
          <form id="k2Form"><label>${L('Skop', 'Scope')}<select name="scope"><option value="12345">${L('SPM penuh (Tingkatan 1–5)', 'Full SPM (Forms 1–5)')}</option><option value="45">${L('Tingkatan 4 & 5 sahaja', 'Forms 4 & 5 only')}</option>${FORMS.map((f) => `<option value="${f}">${T(f)}</option>`).join('')}</select></label>
          <p class="fine">${L('Jawab di atas kertas, kemudian tanda sendiri dengan skema pemarkahan (K = kaedah, N = jawapan, P = nilai).', 'Answer on paper, then mark yourself with the marking scheme (K = method, N = answer, P = value).')}</p>
          <div class="actions-row"><button class="btn primary" type="submit">${L('Mula Kertas 2', 'Start Paper 2')} ▶</button><button class="btn" type="button" data-act="print-k2">🖨️ ${L('Cetak Kertas 2 + skema', 'Print Paper 2 + scheme')}</button></div></form></div>
      </div>
      <div class="card"><h3>📊 ${L('Skala gred SPM', 'SPM grade scale')}</h3><div class="gradechips">${SPM.GRADES.map(([g, n], i) => `<span><b>${n}</b> ${g}${i ? '–' + (SPM.GRADES[i - 1][0] - 1) : '–100'}%</span>`).join('')}</div><p class="fine">${L('Markah keseluruhan SPM = (Kertas 1 + Kertas 2) ÷ 140 × 100%.', 'Overall SPM mark = (Paper 1 + Paper 2) ÷ 140 × 100%.')}</p></div>
      ${trialsHtml()}
      ${hist.length ? `<h3 class="sec">${L('Sejarah kertas', 'Paper history')}</h3><div class="review">${hist.map((x) => `<div class="rv"><b>${x.kind}</b> · ${x.marks}/${x.max} (${pct(x.marks, x.max)}%) · ${L('Gred', 'Grade')} <b>${x.grade}</b> · ${x.scope} · ${fmtDate(x.date)}</div>`).join('')}</div>` : ''}`, '#/spm');
  }
  const TRIALS = { edukaji: { name: 'EduKaji', base: 'https://edukaji.my/spm-trial-paper-download/mathematics/', years: [['2026', 61], ['2025', 37], ['2024', 34], ['2023', 100], ['2022', 48], ['2021', 74]], states: [['johor', 'Johor', 77], ['selangor', 'Selangor', 44], ['perak', 'Perak', 24], ['terengganu', 'Terengganu', 25], ['kedah', 'Kedah', 22], ['melaka', 'Melaka', 22], ['kelantan', 'Kelantan', 20], ['pahang', 'Pahang', 20], ['negeri_sembilan', 'Negeri Sembilan', 16], ['penang', 'Pulau Pinang', 16], ['sbp', 'SBP', 16], ['sabah', 'Sabah', 13], ['mrsm', 'MRSM', 12], ['sarawak', 'Sarawak', 12], ['perlis', 'Perlis', 9], ['putrajaya', 'Putrajaya', 4], ['kuala_lumpur', 'Kuala Lumpur', 2]] } };
  // ---------- trial paper library (links to EduKaji; nothing copied) ----------
  const ST_NAME = { johor: 'Johor', selangor: 'Selangor', perak: 'Perak', terengganu: 'Terengganu', kedah: 'Kedah', melaka: 'Melaka', kelantan: 'Kelantan', pahang: 'Pahang', negeri_sembilan: 'Negeri Sembilan', penang: 'Pulau Pinang', sbp: 'SBP', sabah: 'Sabah', mrsm: 'MRSM', sarawak: 'Sarawak', perlis: 'Perlis', putrajaya: 'Putrajaya', kuala_lumpur: 'Kuala Lumpur' };
  const TI = () => window.TRIAL_INDEX || { base: '', sets: [] };
  const trialUrl = (u) => (/^https?:/.test(u) ? u : TI().base + u);
  const trialBtns = (set, i) => ['k1', 'k2'].map((k) => { const f = set[3][k] || {}; return `<div class="tp-row"><b>${L('Kertas', 'Paper')} ${k[1]}</b>${f.paper ? `<a class="btn sm primary" href="${esc(trialUrl(f.paper))}" target="_blank" rel="noopener" data-act="trial-open" data-i="${i}" data-k="${k}" data-t="paper">⬇ ${L('Kertas', 'Paper')}</a>` : `<span class="tp-none">${L('Tiada kertas', 'No paper')}</span>`}${f.skema ? `<a class="btn sm" href="${esc(trialUrl(f.skema))}" target="_blank" rel="noopener" data-act="trial-open" data-i="${i}" data-k="${k}" data-t="skema">✓ ${L('Skema', 'Scheme')}</a>` : `<span class="tp-none">${L('Tiada skema', 'No scheme')}</span>`}</div>`; }).join('');
  const trialCard = (set, i) => `<article class="tp-card"><div class="tp-head"><div><b>SPM ${set[0]}</b><small>${esc(set[2])}</small></div><span class="pill">${ST_NAME[set[1]] || set[1]}</span></div>${trialBtns(set, i)}</article>`;
  const trialsHtml = () => { const sets = TI().sets; const recent = ((S.p && S.p.trialsOpened) || []).map((i) => sets[i]).filter(Boolean).slice(0, 3);
    return `<div class="card"><h3>📂 ${L('Kertas Percubaan SPM Sebenar', 'Real SPM Trial Papers')} <span class="pill">${sets.length} set</span></h3>
    <p class="fine">${L('Kertas percubaan negeri, MRSM dan SBP (2021–2026) tersusun mengikut tahun dan negeri. Tekan untuk buka di EduKaji — muat turun, cetak dan semak skema. Kertas ialah hak milik JPN/sekolah masing-masing.', 'State, MRSM and SBP trial papers (2021–2026) sorted by year and state. Tap to open on EduKaji — download, print and check the scheme. Papers belong to each JPN/school.')}</p>
    <a class="btn primary" href="#/kertas">📚 ${L('Buka perpustakaan kertas percubaan', 'Open the trial paper library')}</a>
    ${recent.length ? `<h4>🕘 ${L('Dibuka baru-baru ini', 'Recently opened')}</h4><div class="tp-list">${recent.map((x) => trialCard(x, sets.indexOf(x))).join('')}</div>` : ''}</div>`; };
  function viewTrials(params) {
    const sets = TI().sets; const y = params.get('y') || 'all', st = params.get('s') || 'all', k = params.get('k') || 'all', qq = (params.get('q') || '').toLowerCase();
    const years = [...new Set(sets.map((x) => x[0]))].sort((a, b) => b - a); const states = Object.keys(ST_NAME).filter((s) => sets.some((x) => x[1] === s));
    const url = (o) => { const p = new URLSearchParams({ y, s: st, k, q: qq, ...o }); [...p.keys()].forEach((key) => { if (p.get(key) === 'all' || p.get(key) === '') p.delete(key); }); const str = p.toString(); return '#/kertas' + (str ? '?' + str : ''); };
    const list = sets.map((x, i) => [x, i]).filter(([x]) => (y === 'all' || String(x[0]) === y) && (st === 'all' || x[1] === st) && (k === 'all' || (x[3][k] && (x[3][k].paper || x[3][k].skema))) && (!qq || (x[2] + ' ' + (ST_NAME[x[1]] || '')).toLowerCase().includes(qq)));
    const recent = ((S.p && S.p.trialsOpened) || []).map((i) => [sets[i], i]).filter((r) => r[0]);
    const chip = (label, href, on) => `<a class="chip ${on ? 'on' : ''}" href="${href}">${label}</a>`;
    return shell(`<h2 class="page-t">📚 ${L('Perpustakaan Kertas Percubaan SPM', 'SPM Trial Paper Library')}</h2>
      <p class="fine">${L('Pautan terus ke kertas & skema di EduKaji. Kertas tidak disalin ke dalam app ini. Mahu latihan dalam app? Cuba', 'Direct links to papers & schemes on EduKaji. Papers are not copied into this app. Want in-app practice? Try')} <a href="#/spm">${L('Kertas Gaya SPM (soalan asal kami)', 'SPM-style Papers (our original questions)')}</a>.</p>
      ${recent.length ? `<h3 class="sec">🕘 ${L('Dibuka baru-baru ini', 'Recently opened')}</h3><div class="tp-list">${recent.slice(0, 4).map(([x, i]) => trialCard(x, i)).join('')}</div>` : ''}
      <div class="card tp-filter">
        <form id="trialSearch" class="subj-row"><input name="q" value="${esc(qq)}" placeholder="${L('Cari daerah / set… cth: Kluang', 'Search district / set… e.g. Kluang')}"><button class="btn" type="submit">🔍</button></form>
        <div class="tp-chips"><b>${L('Tahun', 'Year')}</b>${chip(L('Semua', 'All'), url({ y: 'all' }), y === 'all')}${years.map((v) => chip(v, url({ y: String(v) }), y === String(v))).join('')}</div>
        <div class="tp-chips"><b>${L('Negeri', 'State')}</b>${chip(L('Semua', 'All'), url({ s: 'all' }), st === 'all')}${states.map((v) => chip(ST_NAME[v], url({ s: v }), st === v)).join('')}</div>
        <div class="tp-chips"><b>${L('Kertas', 'Paper')}</b>${chip(L('Semua', 'All'), url({ k: 'all' }), k === 'all')}${chip('Kertas 1', url({ k: 'k1' }), k === 'k1')}${chip('Kertas 2', url({ k: 'k2' }), k === 'k2')}</div>
      </div>
      <p class="fine"><b>${list.length}</b> ${L('set dijumpai', 'sets found')}</p>
      <div class="tp-list">${list.map(([x, i]) => trialCard(x, i)).join('') || `<p class="fine">${L('Tiada set sepadan.', 'No matching sets.')}</p>`}</div>
      <p class="fine center">${L('Sumber: edukaji.my · Juga lihat', 'Source: edukaji.my · Also see')} <a href="https://trial.spmpaper.me/?dir=Maths" target="_blank" rel="noopener">trial.spmpaper.me</a></p>`, '#/spm');
  }
  const FORMULA = () => `<div class="formula"><h4>${L('RUMUS MATEMATIK', 'MATHEMATICAL FORMULAE')}</h4><table><tr><td>aᵐ × aⁿ = aᵐ⁺ⁿ ; aᵐ ÷ aⁿ = aᵐ⁻ⁿ ; (aᵐ)ⁿ = aᵐⁿ</td><td>${L('Jarak', 'Distance')} = √[(x₂ − x₁)² + (y₂ − y₁)²]</td></tr>
    <tr><td>m = (y₂ − y₁)/(x₂ − x₁) ; m = −${L('pintasan-y', 'y-intercept')}/${L('pintasan-x', 'x-intercept')}</td><td>${L('Titik tengah', 'Midpoint')} = ((x₁ + x₂)/2, (y₁ + y₂)/2)</td></tr>
    <tr><td>A⁻¹ = 1/(ad − bc) [d −b ; −c a]</td><td>P(A) = n(A)/n(S) ; P(A') = 1 − P(A)</td></tr>
    <tr><td>${L('Laju purata', 'Average speed')} = ${L('jumlah jarak ÷ jumlah masa', 'total distance ÷ total time')}</td><td>${L('Min', 'Mean')} x̄ = Σfx/Σf ; σ = √(Σfx²/Σf − x̄²)</td></tr>
    <tr><td>I = Prt ; MV = P(1 + r/n)ⁿᵗ ; A = P + Prt</td><td>${L('Pampasan', 'Compensation')} = (${L('insurans dibeli', 'amount insured')}/${L('dikehendaki', 'required')}) × ${L('kerugian', 'loss')} − ${L('deduktibel', 'deductible')}</td></tr>
    <tr><td>${L('Luas trapezium', 'Trapezium area')} = ½(a + b)h ; ${L('bulatan', 'circle')} = πj² ; ${L('lilitan', 'circumference')} = 2πj</td><td>${L('Panjang lengkok', 'Arc length')} = θ/360° × 2πj ; ${L('luas sektor', 'sector area')} = θ/360° × πj²</td></tr>
    <tr><td>${L('Isi padu', 'Volume')}: ${L('prisma', 'prism')} = A×l ; ${L('silinder', 'cylinder')} = πj²t ; ${L('kon', 'cone')} = ⅓πj²t ; ${L('sfera', 'sphere')} = 4/3πj³ ; ${L('piramid', 'pyramid')} = ⅓×${L('tapak', 'base')}×t</td><td>${L('Faktor skala', 'Scale factor')} k = PA'/PA ; ${L('luas imej', 'image area')} = k² × ${L('luas objek', 'object area')}</td></tr></table></div>`;
  const setNo = (seed) => 'SET ' + String(seed).toUpperCase().slice(0, 4);
  function coverHtml(kind, scope, seed, forPrint = false) {
    const k1 = kind === 'K1';
    return `<div class="cover"><div class="cv-c"><b>${esc(CFG.schoolName || L('PEPERIKSAAN PERCUBAAN', 'TRIAL EXAMINATION'))}</b><br>${L('SIJIL PELAJARAN MALAYSIA', 'SIJIL PELAJARAN MALAYSIA')} · ${new Date().getFullYear()} · ${setNo(seed)}</div>
      <h1>MATEMATIK<br><small>${k1 ? L('Kertas 1', 'Paper 1') : L('Kertas 2', 'Paper 2')}</small></h1><div class="cv-c cv-code">1449/${k1 ? 1 : 2}</div><div class="cv-c">${k1 ? L('Satu jam tiga puluh minit', 'One hour thirty minutes') : L('Dua jam tiga puluh minit', 'Two hours thirty minutes')} · ${scopeName(scope)}</div>
      <div class="cv-warn">${L('JANGAN BUKA KERTAS SOALAN INI SEHINGGA DIBERITAHU', 'DO NOT OPEN THIS QUESTION PAPER UNTIL YOU ARE TOLD TO DO SO')}</div>
      <ol>${(k1 ? [L('Kertas soalan ini mengandungi 40 soalan.', 'This paper has 40 questions.'), L('Jawab semua soalan.', 'Answer all questions.'), L('Setiap soalan diikuti oleh empat pilihan jawapan, A, B, C dan D. Pilih satu jawapan sahaja.', 'Each question has four options, A, B, C and D. Choose one answer only.'), L('Rajah tidak dilukis mengikut skala kecuali dinyatakan.', 'Diagrams are not drawn to scale unless stated.'), L('Satu senarai rumus disediakan.', 'A list of formulae is provided.'), L('Anda dibenarkan menggunakan kalkulator saintifik yang tidak boleh diprogram.', 'You may use a non-programmable scientific calculator.')]
        : [L('Kertas soalan ini mengandungi tiga bahagian: Bahagian A, Bahagian B dan Bahagian C.', 'This paper has three sections: A, B and C.'), L('Jawab semua soalan dalam Bahagian A dan Bahagian B, dan satu soalan dalam Bahagian C.', 'Answer all questions in Sections A and B, and one question in Section C.'), L('Tunjukkan langkah-langkah penting dalam kerja mengira anda.', 'Show the important steps in your working.'), L('Rajah tidak dilukis mengikut skala kecuali dinyatakan.', 'Diagrams are not drawn to scale unless stated.'), L('Satu senarai rumus disediakan.', 'A list of formulae is provided.'), L('Anda dibenarkan menggunakan kalkulator saintifik yang tidak boleh diprogram.', 'You may use a non-programmable scientific calculator.')]).map((x) => `<li>${x}</li>`).join('')}</ol>
      ${k1 ? '' : `<table><tr><th>${L('Bahagian', 'Section')}</th><th>${L('Soalan', 'Questions')}</th><th>${L('Markah penuh', 'Full marks')}</th><th>${L('Markah diperoleh', 'Marks obtained')}</th></tr><tr><td>A</td><td>1–10</td><td>40</td><td></td></tr><tr><td>B</td><td>11–15</td><td>45</td><td></td></tr><tr><td>C</td><td>16–17</td><td>15</td><td></td></tr><tr><th colspan="2">${L('Jumlah', 'Total')}</th><th>100</th><td></td></tr></table>`}
      ${forPrint ? '' : `<details><summary>📐 ${L('Lihat senarai rumus', 'View the formula list')}</summary>${FORMULA()}</details>`}</div>`;
  }
  const scopeName = (sc) => (sc === '12345' ? 'SPM T1–5' : sc === '45' ? 'T4–5' : T(+sc));
  function startK1(scope, timer) { const forms = scope.split('').map(Number); const seed = Math.random().toString(36).slice(2, 8); const qs = SPM.buildK1(forms, seed); S.paper = { kind: 'K1', scope, seed, qs, picks: [], i: 0, start: Date.now(), timer, limit: timer ? 90 * 60 : 0, done: false, begun: false }; }
  function viewK1() {
    const t = S.paper; if (!t || t.kind !== 'K1') return viewSpmHub(); if (t.done) return viewK1Result();
    if (!t.begun) return shell(`${coverHtml('K1', t.scope, t.seed)}<div class="actions-row center"><button class="btn primary big" data-act="k1-begin">▶ ${L('Mula menjawab', 'Begin')}${t.timer ? ' (90 min)' : ''}</button><a class="btn" href="#/spm">${L('Batal', 'Cancel')}</a></div>`, '#/spm');
    const q = t.qs[t.i], pk = t.picks[t.i];
    return shell(`<div class="test-bar"><b>${L('Kertas 1', 'Paper 1')} · ${scopeName(t.scope)}</b><span class="timer" id="timer">${t.timer ? '⏱' : ''}</span><button class="btn sm ghost" data-act="show-formula">📐</button><button class="btn sm" data-act="k1-finish">${L('Hantar', 'Submit')} ✔</button></div>
      <div class="dots">${t.qs.map((x, i) => `<button class="dot ${t.picks[i] !== undefined ? 'ans' : ''} ${i === t.i ? 'cur' : ''}" data-act="k1-go" data-i="${i}">${i + 1}</button>`).join('')}</div>
      <div class="qcard"><div class="qmeta"><span>${L('Soalan', 'Question')} ${t.i + 1} / 40</span><span class="tag">${esc(q.chTitle)}</span></div><div class="qtext">${math(q.q)}</div>${choicesHtml(q, pk, false, 'k1-pick')}</div>
      <div class="actions-row between"><button class="btn" data-act="k1-go" data-i="${t.i - 1}" ${t.i === 0 ? 'disabled' : ''}>‹ ${L('Sebelum', 'Prev')}</button><button class="btn primary" data-act="k1-go" data-i="${t.i + 1}" ${t.i === 39 ? 'disabled' : ''}>${L('Seterusnya', 'Next')} ›</button></div>`, '#/spm');
  }
  function finishK1() { const t = S.paper; if (!t || t.done) return; t.done = true; t.secs = Math.round((Date.now() - t.start) / 1000); t.marks = t.qs.filter((q, i) => isRight(q, t.picks[i])).length; t.max = 40; t.grade = SPM.grade(pct(t.marks, 40)); S.p.papers.unshift({ kind: 'K1', scope: scopeName(t.scope), marks: t.marks, max: 40, grade: t.grade, date: Date.now() }); S.p.qTotal += 40; t.qs.forEach((q, i) => { const u = S.p.ch[q.ch] || { n: 0, c: 0, best: 0 }; u.n++; if (isRight(q, t.picks[i])) u.c++; S.p.ch[q.ch] = u; }); S.p.xp += t.marks * 10; touchStreak(); Store.put(S.p); if (t.marks >= 24) award(t.marks >= 36 ? 3 : t.marks >= 32 ? 2 : 1, L(`Kertas 1: gred ${t.grade}`, `Paper 1: grade ${t.grade}`)); checkBadges(); }
  function viewK1Result() {
    const t = S.paper; const sc = pct(t.marks, 40);
    return shell(`<section class="result"><div class="big-score ${sc >= 80 ? 'great' : sc >= 50 ? 'ok' : 'low'}">${t.grade}</div><h2>${t.marks} / 40 (${sc}%)</h2><p>${L('Kertas 1', 'Paper 1')} · ${scopeName(t.scope)} · ${fmtDur(t.secs)}</p>
      <div class="actions-row center"><a class="btn primary" href="#/spm">🎓 ${L('Kertas lain', 'Another paper')}</a><button class="btn" data-act="print-k1">🖨️ ${L('Cetak kertas + skema', 'Print paper + scheme')}</button></div></section>
      <h3 class="sec">${L('Analisis mengikut tingkatan', 'Analysis by form')}</h3><div class="bars">${FORMS.map((f) => { const mine = t.qs.map((q, i) => [q, i]).filter(([q]) => q.ch.startsWith(f + '-')); if (!mine.length) return ''; const c = mine.filter(([q, i]) => isRight(q, t.picks[i])).length; const p = pct(c, mine.length); return `<div class="hbar"><span>${T(f)}</span><div class="track"><i style="width:${p}%;background:${p >= 70 ? 'var(--ok)' : p >= 40 ? 'var(--warn)' : 'var(--bad)'}"></i></div><b>${c}/${mine.length}</b></div>`; }).join('')}</div>
      <h3 class="sec">${L('Semakan jawapan', 'Answer review')}</h3>${reviewList(t.qs, t.picks)}`, '#/spm');
  }
  function startK2(scope) { const forms = scope.split('').map(Number); const seed = Math.random().toString(36).slice(2, 8); const paper = SPM.buildK2(forms, seed); S.paper = { kind: 'K2', scope, seed, paper, ticks: {}, chosenC: 0, start: Date.now(), revealed: {}, done: false }; }
  const k2Items = (pp) => [...pp.A.map((it) => ['A', it]), ...pp.B.map((it) => ['B', it]), ...pp.C.map((it) => ['C', it])];
  function k2Score(t) { let m = 0; k2Items(t.paper).forEach(([sec, it], idx) => { if (sec === 'C' && t.paper.C.indexOf(it) !== t.chosenC) return; it.parts.forEach((p, pi) => p.s.forEach((st, si) => { if (st[1] && t.ticks[`${idx}-${pi}-${si}`]) m += markVal(st[1]); })); }); return m; }
  const k2Max = (t) => k2Items(t.paper).reduce((a, [sec, it]) => a + (sec === 'C' && t.paper.C.indexOf(it) !== t.chosenC ? 0 : it.parts.reduce((x, p) => x + p.m, 0)), 0);
  const markVal = (tag) => +(String(tag).match(/\d+/) || [1])[0];
  const partMarksFromScheme = (p) => p.s.reduce((a, st) => a + (st[1] ? markVal(st[1]) : 0), 0);
  function itemHtml(sec, it, idx, no, t, forPrint = false) {
    const total = it.parts.reduce((a, p) => a + p.m, 0);
    return `<div class="k2item ${sec === 'C' && !forPrint && t.paper.C.indexOf(it) !== t.chosenC ? 'k2off' : ''}"><div class="k2h"><b>${no}.</b> <span class="tag">${L('Bahagian', 'Section')} ${sec}</span> <span class="tag">${total} ${L('markah', 'marks')}</span>${it.gen ? ` <span class="tag">${esc(it.title)}</span>` : ''}${sec === 'C' && !forPrint ? ` <label class="check"><input type="radio" name="cpick" data-act="k2-c" value="${t.paper.C.indexOf(it)}" ${t.paper.C.indexOf(it) === t.chosenC ? 'checked' : ''}> ${L('Saya pilih soalan ini', 'I choose this question')}</label>` : ''}</div>
      <div class="qtext">${math(it.q())}</div>
      ${it.parts.map((p, pi) => `<div class="k2part"><div>${math(p.t)} <span class="pmk">[${p.m} ${L('markah', 'marks')}]</span></div>${forPrint ? '<div class="workbox"></div>' : t.revealed[idx] ? `<div class="scheme"><div class="scheme-t">${L('Jawapan', 'Answer')}: <b>${math(p.a)}</b></div><ol>${p.s.map((st, si) => `<li><label class="check">${st[1] ? `<input type="checkbox" data-act="k2-tick" data-k="${idx}-${pi}-${si}" ${t.ticks[`${idx}-${pi}-${si}`] ? 'checked' : ''}>` : ''} ${math(st[0])} ${st[1] ? `<span class="mk">${st[1]}</span>` : ''}</label></li>`).join('')}</ol></div>` : ''}</div>`).join('')}
      ${forPrint ? '' : t.revealed[idx] ? '' : `<button class="btn sm" data-act="k2-reveal" data-i="${idx}">📋 ${L('Tunjuk skema & tanda', 'Show scheme & mark')}</button>`}</div>`;
  }
  function viewK2() {
    const t = S.paper; if (!t || t.kind !== 'K2') return viewSpmHub();
    const items = k2Items(t.paper); const max = k2Max(t); const got = k2Score(t);
    let no = 0; const secHead = (s, txt) => `<h3 class="sec">${L('Bahagian', 'Section')} ${s} <small>${txt}</small></h3>`;
    const html = items.map(([sec, it], idx) => { const head = idx === 0 ? secHead('A', L('[40 markah] Jawab semua soalan', '[40 marks] Answer all questions')) : idx === t.paper.A.length ? secHead('B', L('[45 markah] Jawab semua soalan', '[45 marks] Answer all questions')) : idx === t.paper.A.length + t.paper.B.length ? secHead('C', L('[15 markah] Jawab satu soalan', '[15 marks] Answer one question')) : ''; return head + itemHtml(sec, it, idx, ++no, t); }).join('');
    return shell(`<div class="test-bar"><b>${L('Kertas 2', 'Paper 2')} · ${scopeName(t.scope)}</b><span class="pill">✍️ ${got} / ${max}</span><button class="btn sm" data-act="k2-finish">${L('Simpan markah', 'Save marks')} ✔</button></div>
      ${coverHtml('K2', t.scope, t.seed)}<p class="fine">${L('Jawab di atas kertas. Selepas setiap soalan, tekan "Tunjuk skema" dan tanda kotak bagi setiap markah yang anda peroleh.', 'Answer on paper. After each question press "Show scheme" and tick a box for each mark you earned.')}</p>${html}
      <div class="actions-row center"><button class="btn primary big" data-act="k2-finish">${L('Simpan markah', 'Save marks')} ✔</button></div>`, '#/spm');
  }
  function finishK2() { const t = S.paper; const marks = k2Score(t); const max = k2Max(t); const grade = SPM.grade(pct(marks, max)); S.p.papers.unshift({ kind: 'K2', scope: scopeName(t.scope), marks, max, grade, date: Date.now() }); S.p.xp += marks * 4; touchStreak(); Store.put(S.p); checkBadges(); toast(`📝 ${L('Kertas 2 disimpan', 'Paper 2 saved')}: ${marks}/${max} · ${L('Gred', 'Grade')} ${grade}`); go('#/spm'); }

  // ----- labs & games -----
  function viewLabs() { return shell(`<h2 class="page-t">🧪 ${L('Makmal Interaktif', 'Interactive Labs')}</h2><p class="lead">${L('Teroka konsep dengan menggerakkan peluncur — lihat matematik bergerak!', 'Explore ideas by moving the sliders — watch the maths move!')}</p><section class="units games">${window.LABS.list.map((x) => `<a class="unit" href="#/makmal/${x.id}" style="--uc:#5b5bd6"><span class="uicon">${x.icon}</span><span class="utitle">${L(x.t[0], x.t[1])}</span><span class="umeta">${L(x.d[0], x.d[1])}</span></a>`).join('')}</section>`, '#/makmal'); }
  function viewLab(id) { const x = window.LABS.LABS[id]; if (!x) return viewLabs(); return shell(`<div class="crumbs"><a href="#/makmal">‹ ${L('Makmal', 'Labs')}</a></div><h2 class="page-t">${x.icon} ${L(x.t[0], x.t[1])}</h2><p class="lead">${L(x.d[0], x.d[1])}</p>${window.NT.lab(id)}`, '#/makmal'); }
  function viewGames(params) { const f = +(params.get('f') || S.p.form); const list = [...window.GAMES.list].sort((a, b) => (b.forms.includes(f) ? 1 : 0) - (a.forms.includes(f) ? 1 : 0)); return shell(`<h2 class="page-t">🎮 ${L('Sudut Permainan', 'Games Corner')}</h2><p class="lead">${L('Belajar sambil bermain! Setiap kesilapan menunjukkan jawapan betul. Rekod baharu memberi kad legenda.', 'Learn while you play! Every mistake shows the right answer. New records win legend cards.')}</p>
      <div class="pk-banners"><a class="pk-banner-m" href="#/piksel"><span>🐾</span><b>${L('Geng Haiwan Piksel', 'Pixel Animal Crew')} <em>${L('BAHARU', 'NEW')}</em></b><small>${L('1000 peringkat, 8 tema Malaysia, bos, main bersama kawan dalam talian. Buka peringkat baharu dengan soalan Tingkatan ', '1000 levels, 8 Malaysian themes, bosses, play with friends online. Unlock new levels with Form ')}${f} ${L('dalam permainan!', 'questions built in!')}</small></a><a class="pk-banner-m kk-banner-m" href="#/kancil"><span>⚡</span><b>${L('Kancil Kilat', 'Kancil Kilat')} <em>${L('BAHARU', 'NEW')}</em></b><small>${L('Larian laju 1000 peringkat: lereng, gelung, spring, cincin dan bos. Seorang atau lumba dengan kawan dalam talian!', 'A 1000-level speed run: slopes, loops, springs, rings and bosses. Solo or race friends online!')}</small></a><a class="pk-banner-m shop-banner-m" href="#/piksel?shop=1"><span>🛒</span><b>${L('Kedai Haiwan', 'Animal Shop')}</b><small>${L('Buka haiwan & skin untuk kedua-dua permainan.', 'Unlock animals & skins for both games.')}</small></a></div>${formTabs(f, '#/main?f=')}<section class="units games">${list.map((g) => `<a class="unit" href="#/main/${g.id}?f=${f}" style="--uc:#ff7a59"><span class="uicon">${g.icon}</span><span class="utitle">${L(g.t[0], g.t[1])}</span><span class="umeta">${L(g.d[0], g.d[1])}<br>${g.forms.map((x) => 'T' + x).join(' · ')}${S.p.games[g.id] ? ` · 🏆 ${S.p.games[g.id]}` : ''}</span></a>`).join('')}</section>`, '#/main'); }
  function viewGame(id) { const g = window.GAMES.list.find((x) => x.id === id); if (!g) return viewGames(new URLSearchParams()); return shell(`<div class="crumbs"><a href="#/main">‹ ${L('Permainan', 'Games')}</a></div><div class="game-title"><h2 class="page-t">${g.icon} ${L(g.t[0], g.t[1])}</h2><div class="sndsw"><button data-act="snd" class="${window.SFX && SFX.enabled ? 'on' : ''}" title="${L('Bunyi', 'Sound')}">${window.SFX && SFX.enabled ? '🔊' : '🔇'}</button><button data-act="mus" class="${window.SFX && SFX.music ? 'on' : ''}" title="${L('Muzik', 'Music')}">🎵</button></div></div><p class="fine center">${L(g.d[0], g.d[1])}${S.p.games[id] ? ` · 🏆 ${L('Terbaik', 'Best')} ${S.p.games[id]}` : ''}</p><div id="gameArea" class="game"></div>`, '#/main'); }
  function gameDone(id, sc, det) {
    const best = S.p.games[id] || 0; const isBest = sc > best; if (isBest) S.p.games[id] = sc; S.p.xp += Math.round(sc / 5); touchStreak(); Store.put(S.p); if (isBest && sc >= 60) award(0, L('Rekod permainan baharu', 'New game record')); checkBadges(); window.SFX && SFX.stopMusic();
    const el = $('#gameArea'); if (!el) return; window.SFX && SFX.win(); if (isBest) confetti();
    el.innerHTML = `<div class="result"><div class="big-score great">${sc}</div><h2>${isBest ? L('🏆 Rekod baharu!', '🏆 New record!') : L('Tamat!', 'Finished!')}</h2><p>${det.n ? L(`${det.right ?? '–'} betul daripada ${det.n}`, `${det.right ?? '–'} right out of ${det.n}`) : ''}${det.best ? ` · 🔥 ${L('Kombo terbaik', 'Best combo')} ${det.best}` : ''} · +${Math.round(sc / 5)} ⭐</p><div class="actions-row center"><button class="btn primary" data-act="replay" data-id="${id}">🔁 ${L('Main lagi', 'Play again')}</button><a class="btn" href="#/main">🎮 ${L('Permainan lain', 'Other games')}</a></div></div>`;
  }

  // ----- report -----
  function viewReport() {
    const p = S.p; const tot = Object.values(p.ch).reduce((a, u) => a + u.n, 0), cor = Object.values(p.ch).reduce((a, u) => a + u.c, 0);
    return shell(`<h2 class="page-t">📈 ${L('Laporan Kemajuan', 'Progress Report')}</h2>
      <div class="kpis"><div class="kpi"><b>${tot}</b><span>${L('soalan dijawab', 'questions answered')}</span></div><div class="kpi"><b>${pct(cor, tot)}%</b><span>${L('ketepatan', 'accuracy')}</span></div><div class="kpi"><b>${p.tests.length}</b><span>${L('ujian', 'tests')}</span></div><div class="kpi"><b>${p.papers.length}</b><span>${L('kertas SPM', 'SPM papers')}</span></div><div class="kpi"><b>${L('Tahap', 'Lv')} ${level(p.xp)}</b><span>${p.xp} XP</span></div></div>
      <h3 class="sec">🏅 ${L('Lencana', 'Badges')} (${Object.keys(p.badges).length}/${BADGES.length})</h3><div class="badges">${BADGES.map(([id, icon, nm, d]) => `<div class="badge ${p.badges[id] ? 'on' : ''}" title="${esc(L(d[0], d[1]))}">${icon}<span>${L(nm[0], nm[1])}</span><small>${L(d[0], d[1])}</small></div>`).join('')}</div>
      ${FORMS.map((f) => { const rows = MM.forms[f].map((c) => [c, chProg(c.key)]); if (!rows.some(([, pr]) => pr.n)) return ''; return `<h3 class="sec">${T(f)}</h3><div class="bars">${rows.map(([c, pr]) => `<a class="hbar" href="#/bab/${f}/${c.id}"><span>${c.icon} ${c.no}. ${c.title}</span><div class="track"><i style="width:${pr.pct}%;background:${!pr.n ? '#ddd' : pr.pct >= 70 ? 'var(--ok)' : pr.pct >= 40 ? 'var(--warn)' : 'var(--bad)'}"></i></div><b>${pr.n ? pr.pct + '%' : '—'}</b></a>`).join('')}</div>`; }).join('') || `<p class="lead">${L('Belum ada data. Cuba latihan pertama anda!', 'No data yet. Try your first practice!')}</p>`}
      ${p.papers.length ? `<h3 class="sec">🎓 ${L('Kertas gaya SPM', 'SPM-style papers')}</h3><div class="trend">${p.papers.slice(0, 12).reverse().map((x) => `<span style="height:${Math.max(8, pct(x.marks, x.max))}%" title="${x.kind} ${pct(x.marks, x.max)}%"><b>${x.grade}</b></span>`).join('')}</div>` : ''}
      <div class="actions-row center"><button class="btn" data-act="print-report">🖨️ ${L('Cetak laporan', 'Print report')}</button></div>`, '#/laporan');
  }

  // ----- print builder -----
  function viewPrint(params) {
    const f = +(params.get('f') || S.p.form);
    return shell(`<h2 class="page-t">🖨️ ${L('Cetak Lembaran Kerja & Nota', 'Print Worksheets & Notes')}</h2>${formTabs(f, '#/cetak?f=')}
      <form class="card" id="printForm"><input type="hidden" name="f" value="${f}"><h3>${T(f)}</h3>
        <div class="checks">${MM.forms[f].map((c) => `<label class="check"><input type="checkbox" name="ch" value="${c.id}" checked> ${c.icon} ${c.no}. ${c.title}</label>`).join('')}</div>
        <div class="actions-row"><button type="button" class="btn sm ghost" data-act="checkall">✔ ${L('Semua', 'All')}</button><button type="button" class="btn sm ghost" data-act="checknone">✕ ${L('Tiada', 'None')}</button></div>
        <label>${L('Bilangan soalan', 'Number of questions')}<select name="n">${[10, 20, 30, 40].map((n) => `<option ${n === 20 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>${kindSelect('C')}
        <label class="check"><input type="checkbox" name="kbat" checked> ${L('Sertakan KBAT', 'Include HOTS')}</label>
        <div class="actions-row"><button class="btn primary" type="submit">📄 ${L('Cetak lembaran kerja + skema', 'Print worksheet + scheme')}</button><button class="btn" type="button" data-act="print-notes-sel">📚 ${L('Cetak buku nota', 'Print notes book')}</button></div>
        <p class="fine">${L('Petua: pilih "Simpan sebagai PDF" dalam tetingkap cetak untuk menyimpan fail.', 'Tip: choose "Save as PDF" in the print dialog to save a file.')}</p></form>`, '#/cetak');
  }
  function doPrint(html, title) {
    const el = $('#print'); el.innerHTML = `<div class="pdoc">${html}<div class="pfoot">${esc(APP)} · ${L('Matematik KSSM Tingkatan 1–5', 'KSSM Mathematics Forms 1–5')}</div></div>`;
    if (window.AndroidBridge && AndroidBridge.print) { document.body.classList.add('printing'); setTimeout(() => { AndroidBridge.print(title); setTimeout(() => document.body.classList.remove('printing'), 1500); }, 300); return; } // Android app: native print / Save as PDF
    const old = document.title; document.title = title; document.body.classList.add('printing');
    setTimeout(() => { try { window.print(); } catch (e) { /* */ } setTimeout(() => { document.body.classList.remove('printing'); document.title = old; }, 400); }, 300);
  }
  const header = (title, sub) => `<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${title}</h1><div class="ph-sub">${sub}</div><div class="ph-fields"><span>${L('Nama', 'Name')}: <i></i></span><span>${L('Kelas', 'Class')}: <i class="s"></i></span><span>${L('Tarikh', 'Date')}: <i class="s"></i></span></div></div>`;
  function printQuestions(title, sub, qs, { code = '', pre = '' } = {}) {
    const objQ = qs.filter((q) => !q.subj), subQ = qs.filter((q) => q.subj); const totalMarks = qs.reduce((a, q) => a + marksOf(q), 0); let no = 0;
    const objHtml = objQ.map((q) => `<div class="pq"><div class="pq-n">${++no}.</div><div class="pq-b">${q.kbat ? '<span class="ptag">KBAT</span>' : ''}${math(q.q)}<div class="pch">${q.choices.map((c, j) => `<span><b>${LET[j]}</b> ${math(c)}</span>`).join('')}</div></div></div>`).join('');
    const subHtml = subQ.map((q) => `<div class="pq subjq"><div class="pq-n">${++no}.</div><div class="pq-b">${q.kbat ? '<span class="ptag">KBAT</span>' : ''}<span class="pmk">[${marksOf(q)} ${L('markah', 'marks')}]</span>${math(q.q)}<div class="workbox">${L('Jalan kerja', 'Working')}:</div><div class="ansline">${L('Jawapan', 'Answer')}: <i></i></div></div></div>`).join('');
    const both = objQ.length && subQ.length; const sec = (n, c, m) => `<div class="psec">${n} <span>(${c} ${L('soalan', 'questions')} · ${m} ${L('markah', 'marks')})</span></div>`;
    const body = (objQ.length ? (both ? sec(L('Bahagian A — Objektif', 'Section A — Objective'), objQ.length, objQ.length) : '') + objHtml : '') + (subQ.length ? (both ? '<div class="pbreak"></div>' + sec(L('Bahagian B — Subjektif', 'Section B — Subjective'), subQ.length, subQ.reduce((a, q) => a + marksOf(q), 0)) : '') + subHtml : '');
    let k = 0; const keyRow = (q) => { k++; const marks = marksOf(q), tags = q.steps.map(() => ''); if (q.subj) { tags[q.steps.length - 1] = 'N1'; let r = marks - 1; for (let i = q.steps.length - 2; i >= 0 && r > 0; i--, r--) tags[i] = 'K1'; } return `<tr><td>${k}</td><td>${q.subj ? '' : `<b>${LET[q.choices.indexOf(q.answer)]}</b><br>`}${math(q.answer)}</td><td><ol>${q.steps.map((s, i) => `<li>${math(s)}${tags[i] ? ` <b>${tags[i]}</b>` : ''}</li>`).join('')}</ol></td><td>${marks}</td></tr>`; };
    const keyHtml = `<div class="pbreak"></div><div class="ph"><h1>${L('Skema Jawapan', 'Answer Scheme')}</h1><div class="ph-sub">${title} · ${sub}${code ? ' · ' + code : ''} · ${totalMarks} ${L('markah', 'marks')}</div></div>${objQ.length ? `<div class="pkey-quick">${objQ.map((q, i) => `<span>${i + 1}. <b>${LET[q.choices.indexOf(q.answer)]}</b></span>`).join('')}</div>` : ''}<table class="pkey"><tr><th>No.</th><th>${L('Jawapan', 'Answer')}</th><th>${L('Langkah kerja', 'Working')}</th><th>${L('Markah', 'Marks')}</th></tr>${[...objQ, ...subQ].map(keyRow).join('')}</table>`;
    doPrint(`${pre}${header(title, sub + (code ? ` · ${L('Kod set', 'Set code')}: ${code}` : ''))}<div class="pinstr">${L('Arahan: Jawab <b>semua</b> soalan. Tunjukkan jalan kerja.', 'Instructions: Answer <b>all</b> questions. Show your working.')}</div><div class="pmark">${L('Markah', 'Marks')}: ______ / ${totalMarks}</div><div class="pqs">${body}</div>${keyHtml}`, `${title} ${sub}`);
  }
  function printNotes(f, ids) { const html = ids.map((id) => { const c = MM.chapter(f, id); return `<section class="pnote"><h2>${c.icon} ${L('Bab', 'Chapter')} ${c.no}: ${c.title}</h2>${math(c.notes())}</section>`; }).join('<div class="pbreak"></div>'); doPrint(`<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${ids.length > 1 ? L('Buku Nota Matematik', 'Mathematics Notes Book') : L('Nota Matematik', 'Mathematics Notes')}</h1><div class="ph-sub">${T(f)}</div></div>${html}`, `${L('Nota', 'Notes')} ${T(f)}`); }
  function printK2(t) {
    let no = 0; const items = k2Items(t.paper);
    const body = items.map(([sec, it], idx) => (idx === 0 ? `<div class="psec">${L('Bahagian A', 'Section A')} <span>(40 ${L('markah', 'marks')} · ${L('jawab semua', 'answer all')})</span></div>` : idx === t.paper.A.length ? `<div class="pbreak"></div><div class="psec">${L('Bahagian B', 'Section B')} <span>(45 ${L('markah', 'marks')} · ${L('jawab semua', 'answer all')})</span></div>` : idx === t.paper.A.length + t.paper.B.length ? `<div class="pbreak"></div><div class="psec">${L('Bahagian C', 'Section C')} <span>(15 ${L('markah', 'marks')} · ${L('jawab satu', 'answer one')})</span></div>` : '') + `<div class="pq subjq"><div class="pq-n">${++no}.</div><div class="pq-b">${itemHtml(sec, it, idx, no, t, true).replace(/<div class="k2h">[\s\S]*?<\/div>/, '')}</div></div>`).join('');
    no = 0; const key = items.map(([sec, it]) => `<tr><td>${++no}</td><td colspan="3">${it.parts.map((p) => `<div>${math(p.t.replace(/<svg[\s\S]*?<\/svg>/g, ''))} → <b>${math(p.a)}</b><ol>${p.s.map((st) => `<li>${math(st[0])} ${st[1] ? `<b>${st[1]}</b>` : ''}</li>`).join('')}</ol></div>`).join('')}</td></tr>`).join('');
    doPrint(`${coverHtml('K2', t.scope, t.seed, true)}<div class="pbreak"></div>${FORMULA()}<div class="pbreak"></div>${header(L('Matematik Kertas 2', 'Mathematics Paper 2'), `1449/2 · ${setNo(t.seed)}`)}${body}<div class="pbreak"></div><div class="ph"><h1>${L('Skema Pemarkahan', 'Marking Scheme')}</h1></div><table class="pkey">${key}</table>`, L('Kertas 2', 'Paper 2'));
  }
  function printReport() {
    const p = S.p; const rows = []; FORMS.forEach((f) => MM.forms[f].forEach((c) => { const pr = chProg(c.key); if (pr.n) rows.push(`<tr><td>T${f}</td><td>${c.no}. ${c.title}</td><td>${pr.n}</td><td>${pr.pct}%</td><td>${pr.best}%</td></tr>`); }));
    doPrint(`<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${L('Laporan Kemajuan Matematik', 'Mathematics Progress Report')}</h1><div class="ph-sub">${esc(p.name)} · ${T(p.form)} · ${L('Dicetak', 'Printed')} ${fmtDate(Date.now())}</div></div>
      <h3>${L('Penguasaan bab', 'Chapter mastery')}</h3><table class="pkey"><tr><th>${L('Ting.', 'Form')}</th><th>${L('Bab', 'Chapter')}</th><th>${L('Soalan', 'Qs')}</th><th>${L('Ketepatan', 'Accuracy')}</th><th>${L('Terbaik', 'Best')}</th></tr>${rows.join('') || `<tr><td colspan=5>${L('Tiada data', 'No data')}</td></tr>`}</table>
      <h3>${L('Kertas gaya SPM', 'SPM-style papers')}</h3><table class="pkey"><tr><th>${L('Tarikh', 'Date')}</th><th>${L('Kertas', 'Paper')}</th><th>${L('Skop', 'Scope')}</th><th>${L('Markah', 'Marks')}</th><th>${L('Gred', 'Grade')}</th></tr>${p.papers.slice(0, 30).map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${x.kind}</td><td>${x.scope}</td><td>${x.marks}/${x.max}</td><td>${x.grade}</td></tr>`).join('') || `<tr><td colspan=5>—</td></tr>`}</table>
      <h3>${L('Ujian rawak', 'Random tests')}</h3><table class="pkey"><tr><th>${L('Tarikh', 'Date')}</th><th>${L('Kod', 'Code')}</th><th>${L('Markah', 'Marks')}</th></tr>${p.tests.slice(0, 30).map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${x.code}</td><td>${x.marks}/${x.max} (${pct(x.marks, x.max)}%)</td></tr>`).join('') || `<tr><td colspan=3>—</td></tr>`}</table>
      <p class="fine">${L('Tandatangan ibu bapa', 'Parent\'s signature')}: ____________________ &nbsp;&nbsp; ${L('Tandatangan guru', 'Teacher\'s signature')}: ____________________</p>`, `${L('Laporan', 'Report')} ${p.name}`);
  }

  // ----- profile -----
  function adultDob(val) { // date of birth for Ayah / Ibu / teachers (no school-form labels)
    const [y, m, d] = (val || '').split('-').map(Number), Y = new Date().getFullYear(), years = [];
    for (let yy = Y - 16; yy >= Y - 90; yy--) years.push(yy);
    return `<fieldset class="dob"><legend>🎂 ${L('Tarikh lahir', 'Date of birth')}</legend><div class="dob-row">
      <label><span>${L('Hari', 'Day')}</span><select data-adob="d"><option value="">--</option>${Array.from({ length: 31 }, (_, i) => `<option ${d === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
      <label><span>${L('Bulan', 'Month')}</span><select data-adob="m"><option value="">--</option>${MONTHS().map((mn, i) => `<option value="${i + 1}" ${m === i + 1 ? 'selected' : ''}>${mn}</option>`).join('')}</select></label>
      <label><span>${L('Tahun lahir', 'Birth year')}</span><select data-adob="y"><option value="">--</option>${years.map((yy) => `<option ${y === yy ? 'selected' : ''}>${yy}</option>`).join('')}</select></label>
      </div><input type="hidden" name="dob" value="${esc(val || '')}"></fieldset>`;
  }
  function viewProfile() {
    const p = S.p, adult = p.kind === 'parent' || ROLE() === 'teacher'; const others = Store.list().filter((id) => id !== p.id).map((id) => Store.get(id)).filter(Boolean);
    return shell(`<h2 class="page-t">👤 ${L('Profil', 'Profile')}</h2><div class="prof-hero"><a href="#/avatar" class="avedit" title="${L('Tukar gambar profil', 'Change profile picture')}">${avatarHtml(S.p, 72)}<span>✏️</span></a><div><b>${esc(S.p.name)}</b><small>${adult ? `${ROLE() === 'teacher' ? L('Guru', 'Teacher') : whoName(p.who) || roleName(ROLE())}${p.dob ? ' · ' + ageText(p.dob) : ''}${p.job ? ' · ' + esc(p.job) : ''}` : `${roleName(ROLE())} · ${T(S.p.form)}`}</small></div><a class="btn sm kadbtn" href="#/kad" style="margin-left:auto">🪪 ${L('Kad Pemain', 'Player Card')}</a></div>${accountCard()}${planCard()}${!adult && ROLE() === 'parent' && Sync.user && p.owner ? `<div class="card mineprof"><b>👨‍👩 ${L('Ini profil anda sendiri, bukan anak?', 'Is this your own profile, not a child\'s?')}</b><p class="fine">${L('Tukar kepada profil Ayah / Ibu: dapat maklumat dewasa (umur, pekerjaan), 📊 Pantau dalam menu, dan tidak dikira dalam 5 anak.', 'Make it the Dad / Mum profile: adult details (age, occupation), 📊 Monitor in the menu, and it no longer counts as one of the 5 children.')}</p><div class="actions-row">${[['ayah', '👨', L('Ini profil Ayah', 'This is Dad')], ['ibu', '👩', L('Ini profil Ibu', 'This is Mum')]].map(([k, i, l]) => `<button class="btn sm" data-act="mkparent" data-w="${k}">${i} ${l}</button>`).join('')}</div></div>` : ''}${framesCard()}${ROLE() === 'student' && HAS_SYNC() && Sync.user ? `<div class="card"><h3>🏫 ${L('Kelas saya', 'My class')}</h3>${clsAskCards()}${(Sync.classes || []).length ? Sync.classes.map((c) => `<div class="reqrow"><span><b>${esc(c.name)}</b><br><small>${esc(c.teacherName || '')}</small></span><span>${c.premium ? '⭐ Premium' : ''}</span></div>`).join('') : `<p class="fine">${L('Belum menyertai kelas.', 'Not in a class yet.')}</p>`}<form id="joinFormM" class="subj-row"><input name="code" required maxlength="8" placeholder="${L('Kod kelas', 'Class code')}" style="text-transform:uppercase"><button class="btn" type="submit">${L('Sertai', 'Join')}</button></form></div>` : ''}<div class="grid2">
      ${adult ? `<form class="card" id="profileForm"><h3>${ROLE() === 'teacher' ? L('Maklumat guru', 'Teacher details') : `${L('Maklumat', 'Details:')} ${whoName(p.who) || L('ibu bapa', 'parent')}`}</h3>
        <label>${L('Nama', 'Name')}<input name="name" value="${esc(p.name)}" required maxlength="40"></label>
        ${ROLE() !== 'teacher' ? `<div class="whopick left"><span>${L('Saya:', 'I am:')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, ic, l]) => `<label><input type="radio" name="who" value="${k}" ${p.who === k ? 'checked' : ''}><span>${ic} ${l}</span></label>`).join('')}</div>` : ''}
        ${adultDob(p.dob || '')}
        <div class="agebox">🎂 ${L('Umur', 'Age')}: <b id="ageOut">${ageText(p.dob)}</b></div>
        <label>💼 ${L('Pekerjaan (pilihan)', 'Occupation (optional)')}<input name="job" value="${esc(p.job || '')}" maxlength="60" placeholder="${ROLE() === 'teacher' ? L('cth: Guru Matematik, SMK Taman Melawati', 'e.g. Maths teacher, SMK Taman Melawati') : L('cth: Jurutera', 'e.g. Engineer')}"></label>
        <label>🎯 ${L('Tahap soalan untuk latihan anda', 'Question level for your practice')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === p.form ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label>
` : `      <form class="card" id="profileForm"><label>${L('Nama', 'Name')}<input name="name" value="${esc(p.name)}" required maxlength="40"></label><label>${L('Tingkatan', 'Form')}<select name="form">${FORMS.map((f) => `<option value="${f}" ${f === p.form ? 'selected' : ''}>${T(f)}</option>`).join('')}</select></label><label>${L('Bahasa', 'Language')}<select name="lang"><option value="ms" ${window.LANG() === 'ms' ? 'selected' : ''}>Bahasa Melayu</option><option value="en" ${window.LANG() === 'en' ? 'selected' : ''}>English (DLP)</option></select></label>
`}
        <label class="check"><input type="checkbox" name="sound" ${window.SFX && SFX.enabled ? 'checked' : ''}> 🔊 ${L('Bunyi kesan', 'Sound effects')}</label>
        <label class="check"><input type="checkbox" name="music" ${window.SFX && SFX.music ? 'checked' : ''}> 🎵 ${L('Muzik latar permainan', 'Game background music')}</label>
        <button class="btn primary" type="submit">${L('Simpan', 'Save')}</button></form>
      <div class="card"><h3>💾 ${L('Sandaran', 'Backup')}</h3><p class="fine">${L('Muat turun fail sandaran untuk memindahkan kemajuan ke peranti lain.', 'Download a backup file to move your progress to another device.')}</p><div class="actions-row"><button class="btn" data-act="export">⬇ ${L('Muat turun sandaran', 'Download backup')}</button><label class="btn">⬆ ${L('Pulihkan', 'Restore')}<input type="file" accept=".json,application/json" data-act="import" hidden></label></div>
        <h3 style="margin-top:16px">👥 ${L('Tukar profil', 'Switch profile')}</h3><div class="known">${others.map((k) => `<button class="chip" data-act="switch" data-id="${esc(k.id)}">👤 ${esc(k.name)} · T${k.form}</button>`).join('')}<button class="chip" data-act="logout">➕ ${L('Profil baharu', 'New profile')}</button></div>
        <details class="danger-zone"><summary>⚠️ ${L('Padam profil ini', 'Delete this profile')}</summary><p class="fine">${L('Semua kemajuan akan dipadam dari peranti ini.', 'All progress will be deleted from this device.')}</p><button class="btn danger" data-act="delete">${L('Padam', 'Delete')}</button></details></div></div>
      ${installCard()}
      <div class="card" hidden><h3>📱 ${L('Pasang sebagai aplikasi', 'Install as an app')}</h3><p class="fine"><b>Android / Chrome:</b> ${L('menu ⋮ → <i>Pasang aplikasi / Tambah ke skrin utama</i>', 'menu ⋮ → <i>Install app / Add to Home screen</i>')}<br><b>iPhone / iPad (Safari):</b> ${L('butang Kongsi → <i>Add to Home Screen</i>', 'Share button → <i>Add to Home Screen</i>')}<br><b>${L('Komputer', 'Computer')} (Chrome/Edge):</b> ${L('ikon pasang ⊕ di bar alamat', 'the install ⊕ icon in the address bar')}</p>${S.deferredInstall ? `<button class="btn primary" data-act="install">⬇ ${L('Pasang sekarang', 'Install now')}</button>` : ''}</div>
      <div class="actions-row"><a class="btn" href="#/sijil">🎓 ${L('Sijil saya', 'My certificates')}</a><a class="btn" href="#/album">🃏 ${L('Album kad', 'Card album')}</a></div>
      <p class="fine center">${esc(APP)} · ${L('Nota & soalan mengikut DSKP KSSM Matematik. Soalan gaya SPM ialah soalan asal.', 'Notes & questions follow the KSSM Mathematics DSKP. SPM-style questions are original.')}</p>`, '#/profil');
  }

  function planCard() {
    if (!HAS_SYNC() || !S.p.owner || !Sync.user) return '';
    const pl = Sync.plan || {};
    return `<div class="plancard ${pl.premium ? 'on' : ''}"><div><small>${L('Pelan', 'Plan')} · ${roleName(ROLE())}</small><b>${pl.premium ? '⭐ ' : ''}${planLabel()}</b>${pl.until ? `<small>${L('hingga', 'until')} ${fmtDate(pl.until)}</small>` : ''}</div><a class="btn sm ${pl.premium ? '' : 'primary'}" href="#/premium">${pl.premium ? L('Lihat', 'View') : L('Naik taraf', 'Upgrade')}</a></div>
      ${ROLE() === 'teacher' ? `<div class="actions-row"><a class="btn live-btn" href="#/live">⚡ ${L('Kuiz Langsung Kelas', 'Live Class Quiz')}</a><a class="btn" href="${esc((CFG.primaryUrl || '../') + 'index.html#/kelas')}">🏫 ${L('Kelas Saya', 'My Class')}</a></div>` : ''}`;
  }
  // ---------- Live class quiz: questions from Form 1–5 chapters; the shared host screen (Tahun 1–6 app) runs the game ----------
  function viewLiveSetup(params) {
    if (!HAS_SYNC() || !Sync.user) return viewPremiumM('live');
    const canHost = Sync.isAdmin() || (ROLE() === 'teacher' && PREM());
    if (!canHost) return viewPremiumM('live');
    const f = +(params.get('f') || S.p.form || 4);
    return shell(`<h2 class="page-t">⚡ ${L('Kuiz Langsung Kelas', 'Live Class Quiz')}</h2>
      <p class="fine">${L('Seperti Kahoot: soalan di projektor, pelajar jawab di telefon dengan PIN. Laju + betul = mata lebih. Juara mendapat sijil yang ditulis AI.', 'Like Kahoot: questions on the projector, students answer on phones with a PIN. Fast + correct = more points. Winners get AI-written certificates.')}</p>
      ${formTabs(f, '#/live?f=')}
      <form id="liveForm" class="card"><input type="hidden" name="f" value="${f}">
        <fieldset class="lv-topics"><legend>${L('Bab', 'Chapters')}</legend>${MM.forms[f].map((c) => `<label class="check"><input type="checkbox" name="ch" value="${c.key}" checked> ${c.icon || ''} ${c.no}. ${esc(L(c.t[0], c.t[1]))}</label>`).join('')}</fieldset>
        <div class="lv-row"><label>${L('Bilangan soalan', 'Questions')}<select name="n">${[5, 10, 15, 20].map((n) => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>${L('Masa setiap soalan', 'Time per question')}<select name="dur">${[10, 20, 30, 45, 60].map((n) => `<option value="${n}" ${n === 30 ? 'selected' : ''}>${n} ${L('saat', 'sec')}</option>`).join('')}</select></label></div>
        <button class="btn primary big" type="submit">🚀 ${L('Cipta kuiz', 'Create quiz')}</button></form>
      <details class="card bg-notrec"><summary>⚠️ ${L('Senarai tidak digalakkan', 'Not recommended')}</summary><p class="fine">${L('Tiada unsur matematik dan bertema seram. Guna atas budi bicara cikgu sahaja.', 'No maths and a spooky theme. Use at the teacher\'s discretion only.')}</p><a class="card bg-promo" href="${esc((CFG.liveUrl || '../rendah/index.html#/live') + '?k=blackgate&m=1')}"><span>🌑</span><b>Blackgate <em class="lv-nr">${L('Tidak digalakkan', 'Not recommended')}</em></b><small>${L('Perintah Berkurung Sumpahan — permainan parti peranan rahsia di penjara berhantu. Tanpa soalan matematik, 4–30 pelajar. Skrin cikgu menjadi Overseer.', 'Curfew of the Cursed — a hidden-role party game in a haunted prison. No maths questions, 4–30 students. The teacher\'s screen is the Overseer.')}</small></a></details>
      <p class="fine center">📱 ${L('Pelajar buka', 'Students open')} <b>${esc(new URL(CFG.joinUrl || '../rendah/index.html#/sertai', location.href).href)}</b> ${L('dan masukkan PIN.', 'and enter the PIN.')}</p>`, '#/');
  }
  async function liveCreate(form) {
    const d = Object.fromEntries(new FormData(form)); const f = +d.f, n = +d.n || 10;
    const keys = [...form.querySelectorAll('input[name=ch]:checked')].map((x) => x.value);
    if (!keys.length) { toast(L('Pilih sekurang-kurangnya satu bab.', 'Pick at least one chapter.')); return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const chs = MM.forms[f].filter((c) => keys.includes(c.key)); const out = [], seen = new Set(); let g = 0;
      while (out.length < n && g++ < n * 60) {
        const c = chs[out.length % chs.length]; const q = genOne(c, 'nokbat', false);
        if (!q || !q.choices || q.choices.length < 2 || q.choices.length > 4) continue;
        const key = String(q.q).replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(key)) continue; seen.add(key);
        out.push({ html: math(q.q), choices: q.choices.map((x) => math(String(x))), ans: q.choices.indexOf(q.answer), topic: L(c.t[0], c.t[1]) });
      }
      const db = Sync.db; let pin = '', tries = 0;
      do { pin = String(100000 + Math.floor(Math.random() * 900000)); tries++; } while ((await db.collection('live').doc(pin).get().catch(() => ({ exists: false }))).exists && tries < 6);
      const game = { host: Sync.user.uid, kind: 'quiz', tahun: f, form: f, level: 'form', units: keys, unitNames: chs.map((c) => L(c.t[0], c.t[1])), dur: +d.dur || 30, state: 'lobby', i: '', k: -1, n: out.length, round: 0, createdAt: Date.now(), lang: window.LANG() };
      await db.collection('live').doc(pin).set(game);
      await db.collection('live').doc(pin).collection('secret').doc('key').set({ qs: out, roles: {} });
      try { localStorage.setItem('mm_lv_last', pin); } catch (e) { /* */ }
      location.href = (CFG.liveUrl || '../rendah/index.html#/live') + '?pin=' + pin;
    } catch (e) { btn.disabled = false; toast('⚠️ ' + esc(e.message)); }
  }
  /** A teacher added this pupil by e-mail: ask first, share nothing before "Accept". */
  function clsAskCards() {
    return (Sync.clsAsk || []).map((c) => `<div class="card clsask"><div>🏫 <b>${esc(c.teacherName || L('Seorang guru', 'A teacher'))}</b> ${L('mahu menambah anda ke kelas', 'wants to add you to the class')} <b>${esc(c.name || '')}</b>. ${L('Guru itu akan nampak nama dan kemajuan anda. Terima hanya jika anda kenal guru ini.', 'The teacher will see your name and progress. Accept only if you know this teacher.')}</div>
        <div class="actions-row"><button class="btn primary sm" data-act="clsyes" data-id="${esc(c.id)}">✅ ${L('Terima', 'Accept')}</button><button class="btn sm" data-act="clsno" data-id="${esc(c.id)}">${L('Tolak', 'Decline')}</button></div></div>`).join('');
  }
  function accountCard() {
    if (!HAS_SYNC()) return '';
    const p = S.p, u = Sync.user;
    if (p.owner && u && u.uid === p.owner) return `<div class="card"><h3>☁️ ${L('Akaun', 'Account')}</h3><p class="fine">${L('Disegerakkan dengan', 'Synced with')} <b>${esc(Sync.shownLogin(u.email))}</b>. ${L('Buka di peranti lain dengan e-mel / ID yang sama.', 'Open on another device with the same email.')}</p><div class="actions-row"><button class="btn" data-act="sync-now">🔄 ${L('Segerak sekarang', 'Sync now')}</button><button class="btn" data-act="signout">🚪 ${L('Log keluar', 'Sign out')}</button></div></div>`;
    if (p.owner) return `<div class="card"><h3>☁️ ${L('Akaun', 'Account')}</h3><p class="fine">${L('Profil ini milik akaun awan. Log masuk semula untuk menyegerakkan.', 'This profile belongs to a cloud account. Log in again to sync.')}</p><button class="btn primary" data-act="relogin">☁️ ${L('Log masuk', 'Log in')}</button></div>`;
    return `<div class="card"><h3>☁️ ${L('Simpan ke awan', 'Save to the cloud')}</h3><p class="fine">${L('Profil tetamu hanya ada di peranti ini. Daftar / log masuk untuk menyimpan kemajuan dan membukanya di telefon, komputer atau app Android.', 'Guest profiles live on this device only. Sign up / log in to keep your progress and open it on a phone, computer or the Android app.')}</p><button class="btn primary" data-act="link-start">🔗 ${L('Daftar / Log masuk', 'Sign up / Log in')}</button></div>`;
  }

  // ---------------- router ----------------
  let timerH = null;
  function startTimer(getT, onEnd) { clearInterval(timerH); const tick = () => { const t = getT(); const el = $('#timer'); if (!t || t.done || !t.limit) { clearInterval(timerH); return; } const left = t.limit - Math.round((Date.now() - t.start) / 1000); if (el) { el.textContent = `⏱ ${Math.floor(Math.max(0, left) / 60)}:${String(Math.max(0, left) % 60).padStart(2, '0')}`; el.classList.toggle('warn', left < 120); } if (left <= 0) { clearInterval(timerH); onEnd(); } }; tick(); timerH = setInterval(tick, 1000); }
  function render() {
    if (location.hash === '#/' || location.hash === '#') history.replaceState(null, '', location.pathname + location.search); // home / log-in page: clean address, no "#/"
    window.GAMES && window.GAMES.stop(); window.SFX && SFX.stopMusic();
    const app = $('#app'); const [path, qs] = location.hash.slice(1).split('?'); const parts = (path || '/').split('/').filter(Boolean); const params = new URLSearchParams(qs || '');
    if (HAS_SYNC() && Sync.user && Sync.acct && Sync.registered && !Sync.registered()) { app.innerHTML = viewJoinApp(); return; } // signed up in Tahun 1–6 only: sign up here first
    if (HAS_SYNC() && Sync.user && ['pantau', 'anak-id', 'duel2', 'kelas'].includes(parts[0])) { // Menengah's own family pages (work from the parent page too, without a child open)
      app.innerHTML = parts[0] === 'kelas' ? viewKelasM() : parts[0] === 'pantau' ? viewPantauM() : parts[0] === 'anak-id' ? viewKidsIdM() : window.MDUEL ? MDUEL.view(parts, params) : ''; return;
    }
    if (!S.p) { // log-in / sign-up / child list: a late re-draw (pilot info, cloud list…) must not wipe what was typed
      const keep = [], act = document.activeElement, key = (S.authTab || '') + '|' + (S.signRole || '') + '|' + !!(window.Sync && Sync.user);
      if (S._loginKey === key) app.querySelectorAll('form[id] [name], form[id] [data-dob], form[id] [data-adob]').forEach((el) => {
        if (el.type === 'submit' || el.type === 'hidden' && !el.name) return;
        keep.push({ f: el.form && el.form.id, n: el.name ? `[name="${el.name}"]` : el.dataset.dob ? `[data-dob="${el.dataset.dob}"]` : `[data-adob="${el.dataset.adob}"]`, r: el.type === 'radio' ? el.value : null, v: el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value, focus: el === act });
      });
      S._loginKey = key; app.innerHTML = viewLogin();
      keep.forEach((k) => { const form = k.f && document.getElementById(k.f); if (!form) return; const el = [...form.querySelectorAll(k.n)].find((x) => k.r == null || x.value === k.r); if (!el) return;
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = k.v; else if (el.value !== k.v) el.value = k.v; if (k.focus) el.focus({ preventScroll: true }); });
      return;
    }
    let html;
    switch (parts[0]) {
      case undefined: html = viewHome(S.p.form); break;
      case 't': html = viewHome(+parts[1] || S.p.form); break;
      case 'bab': html = viewChapter(+parts[1], parts[2]); break;
      case 'latihan': case 'kbat': {
        const f = +parts[1], id = parts[0] === 'kbat' ? 'kbat' : parts[2], subj = params.get('m') === 's', k = params.get('k') === '1';
        if (id !== 'kbat' && !MM.chapter(f, id)) { html = viewHome(S.p.form); break; }
        const s = S.session; if (!s || s.f !== f || s.id !== id || s.subj !== subj || !!s.kbatOnly !== k || s.lang !== window.LANG() || S.navFresh) startPractice(f, id, k, subj);
        html = viewPractice(); break;
      }
      case 'ujian': html = parts[1] === 'jalan' ? viewTestRun() : viewTestSetup(params); break;
      case 'kertas': html = viewTrials(params); break;
      case 'spm': html = parts[1] === 'k1' ? viewK1() : parts[1] === 'k2' ? viewK2() : viewSpmHub(); break;
      case 'makmal': html = parts[1] ? viewLab(parts[1]) : viewLabs(); break;
      case 'main': html = parts[1] ? viewGame(parts[1]) : viewGames(params); break;
      case 'piksel': case 'kancil': { const PX = parts[0] === 'kancil' ? (window.PIXCORE && window.KANCIL) : window.PIKSEL; html = PX ? PX.view(params, { cloud: () => (S.p.pk || {})['m'], sync: ((id) => (sv) => { if (!S.p || S.p.id !== id) return; S.p.pk = Object.assign({}, S.p.pk, { ['m']: sv }); Store.put(S.p); })(S.p.id), mode: 'm', grade: S.p.form, pid: S.p.id, name: S.p.name, back: '#/main', onWin: (r) => { S.p.xp = (S.p.xp || 0) + 10 * r.stars; touchStreak(); Store.put(S.p); } }) : viewGames(params); break; }
      case 'laporan': html = viewReport(); break;
      case 'album': html = viewAlbum(); break;
      case 'sijil': html = viewCerts(); break;
      case 'harian': { const s = S.session; if (!s || !s.daily || S.navFresh) startDaily(); html = viewPractice(); break; }
      case 'cetak': html = PREM() ? viewPrint(params) : viewPremiumM('print'); break;
      case 'premium': html = viewPremiumM(params.get('f') || ''); break;
      case 'live': html = viewLiveSetup(params); break;
      case 'profil': html = viewProfile(); break;
      case 'avatar': html = window.AVATAR ? viewAvatarM(params) : viewProfile(); break;
      case 'kad': html = viewKadM(); break;
      default: html = viewHome(S.p.form);
    }
    S.navFresh = false;
    app.innerHTML = html; window.scrollTo(0, 0);
    window.LABS && window.LABS.mount(app);
    if (parts[0] === 'bab') { enhanceNotes(app); app.querySelectorAll('.notes h4').forEach((h, i) => (h.id = 'h' + i)); requestAnimationFrame(() => window.VISUAL && window.VISUAL.mount(app)); }
    if (parts[0] === 'main' && parts[1] && $('#gameArea')) { window.SFX && SFX.startMusic(parts[1].length); } if (parts[0] === 'main' && parts[1] && $('#gameArea')) window.GAMES.start(parts[1], $('#gameArea'), +(params.get('f') || S.p.form), (sc, det) => gameDone(parts[1], sc, det));
    if (parts[0] === 'ujian' && parts[1] === 'jalan') startTimer(() => S.test, () => { finishTest(); render(); });
    if (parts[0] === 'spm' && parts[1] === 'k1' && S.paper && S.paper.begun) startTimer(() => S.paper, () => { finishK1(); render(); });
  }
  const rerender = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

  // ---------------- events ----------------
  document.addEventListener('submit', async (e) => {
    const f = e.target; const d = Object.fromEntries(new FormData(f)); e.preventDefault();
    if (f.id === 'liveForm') { liveCreate(f); return; }
    if (f.id === 'trialSearch') { const p = new URLSearchParams(location.hash.split('?')[1] || ''); if (d.q.trim()) p.set('q', d.q.trim()); else p.delete('q'); go('#/kertas' + (p.toString() ? '?' + p : '')); return; }
    if (f.id === 'authForm') {
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; const mode = f.dataset.mode;
      const err = (m) => { btn.disabled = false; const e = $('#authErr'); if (e) e.textContent = m; else toast('⚠️ ' + m); };
      if (mode === 'up' && d.pw !== d.pw2) { err(L('Kata laluan tidak sama.', 'Passwords do not match.')); return; }
      try { if (mode === 'up') {
          const role = S.linking ? 'student' : (d.role || S.signRole || 'parent');
          await Sync.signUp(d.email.trim(), d.pw); if (role === 'parent' && d.ptype) setWho(d.ptype);
          await Sync.ensureAccount({ role, name: (d.dname || '').trim(), school: (d.school || '').trim(), consent: !!d.consent || !!S.linking, ...(role === 'parent' && d.ptype ? { ptype: d.ptype } : {}) });
          if (Sync.plan.source === 'pilot') toast('🎉 ' + L('Anda peserta perintis — Premium percuma!', 'You are a pilot tester — free Premium!'));
          if (!S.linking && d.dname) { const p = newProfile(d.dname.trim(), role === 'teacher' ? (+d.form || 4) : pickForm(d)); if (d.dob) p.dob = d.dob; p.owner = Sync.user.uid; try { await Sync.saveNow(p); } catch (e2) { /* saved later */ } S.p = p; Store.put(p); S.cloud = null; S.signRole = null; toast(L(`Selamat datang, ${esc(p.name)}! 🎉`, `Welcome, ${esc(p.name)}! 🎉`)); go(role === 'teacher' ? '#/profil' : '#/'); render(); return; }
        } else { await Sync.signIn(d.email.trim(), d.pw); await Sync.ensureAccount({}); } S.cloud = null; toast('✅ ' + (mode === 'up' ? L('Akaun dicipta!', 'Account created!') : L('Log masuk berjaya', 'Logged in'))); render(); }
      catch (e2) { err(e2.message); }
      return;
    }
    if (f.id === 'joinFormM') { try { const r = await Sync.joinByCode(d.code); toast('📨 ' + L(`Permintaan dihantar kepada ${esc(r.teacherName || r.name)}. Tunggu guru terima.`, `Request sent to ${esc(r.teacherName || r.name)}. Wait for the teacher to accept.`)); f.reset(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (f.id === 'kmAdd') {
      const er = $('#kmAddErr'), c = S.km && S.km.c, em = (d.email || '').trim().toLowerCase(); er.textContent = ''; if (!c) return;
      if ((c.students || []).length >= 30) { er.textContent = L('Kelas sudah penuh (30 pelajar).', 'The class is full (30 students).'); return; }
      try {
        const u = await Sync.lookupEmail(em);
        if (!u) { er.textContent = L('E-mel ini belum didaftarkan. Minta pelajar daftar dahulu sebagai “Pelajar”.', 'This e-mail is not registered yet. Ask the student to sign up as “Student” first.'); return; }
        if (u.role !== 'student') { er.textContent = L('Akaun ini bukan akaun Pelajar.', 'This is not a Student account.'); return; }
        if ((c.students || []).includes(u.uid)) { er.textContent = L('Pelajar ini sudah ada dalam kelas.', 'This student is already in the class.'); return; }
        c.students = [...(c.students || []), u.uid]; c.info = { ...(c.info || {}), [u.uid]: { name: u.name || '', email: em } };
        await Sync.saveClass(c); await Sync.dropRequest(u.uid);
        toast(L(`✅ ${esc(u.name || em)} ditambah. Minta pelajar buka app dan tekan Terima.`, `✅ ${esc(u.name || em)} added. Ask the student to open the app and tap Accept.`)); S.km = null; render();
      } catch (e2) { er.textContent = e2.message; }
      return;
    }
    if (f.id === 'kmTaskForm') {
      const c = S.km && S.km.c; if (!c) return; const fm = +c.form || 4, ch = d.ch && MM.chapter(fm, d.ch) ? d.ch : '';
      const code = makeCode(fm, +d.n, false, d.kind), due = new Date(d.due + 'T23:59:00').getTime();
      c.tasks = [...(c.tasks || []), { id: 'm' + Date.now().toString(36), app: 'menengah', code, f: fm, ch, n: +d.n, kind: d.kind, due, at: Date.now() }];
      try { await Sync.saveClass(c); toast('📌 ' + L('Tugasan diberi! Pelajar akan nampak di halaman Utama.', 'Homework set! Students will see it on their Home page.')); S.km = null; render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); }
      return;
    }
    if (f.id === 'kmNew') {
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try { await Sync.saveClass({ name: d.name.trim(), form: +d.form || 4, tahun: 4, code: newCode(), students: [], info: {}, teacherName: (Sync.acct && Sync.acct.name) || '' }); S.km = null; confetti(); render(); } catch (e2) { $('#kmErr').textContent = e2.message; btn.disabled = false; }
      return;
    }
    if (f.id === 'kmIdForm') {
      const er = $('#kmIdErr'), btn = f.querySelector('button[type=submit]'); er.textContent = ''; const c = S.km && S.km.c; if (!c) return;
      const prof = newProfile(d.name.trim(), +d.form || 4); btn.disabled = true; btn.textContent = L('Membuat…', 'Making…');
      try { const r = await Sync.classCreateKid(d.lid, d.pw, prof, c); S.cred = { id: r.id, pw: d.pw, name: prof.name }; S.km = null; confetti(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '🆔 ' + L('Buat ID', 'Make ID'); }
      return;
    }
    if (f.id === 'idKidFormM') {
      const er = $('#idErrM'), btn = f.querySelector('button[type=submit]'); er.textContent = '';
      const prof = newProfile(d.name.trim(), pickForm(d)); if (d.dob) prof.dob = d.dob;
      const kidsCount = (((S.cloud && S.cloud.list) || []).filter((k) => k.kind !== 'parent')).length;
      btn.disabled = true; btn.textContent = L('Membuat…', 'Making…');
      try { const r = await Sync.familyCreateKid(d.lid, d.pw, prof, kidsCount); S.cred = { id: r.id, pw: d.pw, name: prof.name }; S.idk = null; S.pm = null; confetti(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '🆔 ' + L('Buat ID', 'Make ID'); }
      return;
    }
    if (f.id === 'cloudNewForm') { const lim = Sync.profileLimit(); if (((S.cloud && S.cloud.list) || []).filter((k) => k.kind !== 'parent').length >= lim) { toast(L(`Had akaun ${roleName(ROLE())}: ${lim} profil pelajar. ` + (lim === 1 ? 'Akaun ibu bapa boleh ada hingga 5 anak.' : ''), `${roleName(ROLE())} account limit: ${lim} student profile(s). ` + (lim === 1 ? 'Parent accounts can have up to 5 children.' : ''))); return; } const p = newProfile(d.name.trim(), ROLE() === 'teacher' ? (+d.form || 4) : pickForm(d)); if (d.dob) p.dob = d.dob; p.owner = Sync.user.uid; try { await Sync.saveNow(p); } catch (err) { toast('⚠️ ' + esc(err.message)); } S.p = p; Store.put(p); S.cloud = null; toast(L(`Selamat datang, ${esc(p.name)}! 🎉`, `Welcome, ${esc(p.name)}! 🎉`)); go('#/'); render(); return; }
    if (f.id === 'loginForm') { const p = newProfile(d.name.trim(), pickForm(d)); if (d.dob) p.dob = d.dob; S.p = p; Store.put(p); toast(L(`Selamat datang, ${esc(p.name)}! 🎉`, `Welcome, ${esc(p.name)}! 🎉`)); go('#/'); render(); return; }
    if (f.id === 'subjForm') { const s = S.session, v = f.ans.value.trim(); if (!v) return; s.picks[s.i] = v; const ok = isRight(s.qs[s.i], v); if (ok) s.correct++; beep(ok); rerender(); return; }
    if (f.id === 'testSubj') { const t = S.test; t.picks[t.i] = f.ans.value.trim(); if (t.i < t.qs.length - 1) t.i++; rerender(); return; }
    if (f.id === 'testForm') { const ids = [...f.querySelectorAll('[name=ch]:checked')].map((x) => x.value); if (!ids.length) { toast(L('Pilih sekurang-kurangnya satu bab', 'Pick at least one chapter')); return; } const code = makeCode(+d.f, +d.n, !!d.kbat, d.kind); if (startTest(code, !!d.timer, ids)) go('#/ujian/jalan'); return; }
    if (f.id === 'codeForm') { if (startTest(d.code, !!d.timer)) go('#/ujian/jalan'); return; }
    if ((f.id === 'k1Form' || f.id === 'k2Form') && !PREM()) { go('#/premium?f=spm'); return; }
    if (f.id === 'k1Form') { startK1(d.scope, !!d.timer); go('#/spm/k1'); return; }
    if (f.id === 'k2Form') { startK2(d.scope); go('#/spm/k2'); return; }
    if (f.id === 'printForm') { const ids = [...f.querySelectorAll('[name=ch]:checked')].map((x) => x.value); if (!ids.length) return; const code = makeCode(+d.f, +d.n, !!d.kbat, d.kind); const g = genTest(code, ids); printQuestions(L('Lembaran Kerja Matematik', 'Mathematics Worksheet'), T(+d.f), g.qs, { code }); return; }
    if (f.id === 'profileForm' && (S.p.kind === 'parent' || ROLE() === 'teacher')) {
      S.p.name = d.name.trim() || S.p.name; S.p.form = +d.form || S.p.form; S.p.dob = d.dob || S.p.dob; S.p.job = (d.job || '').trim();
      if (d.who) { S.p.who = d.who; setWho(d.who); }
      if (window.SFX) { SFX.enabled = !!d.sound; SFX.music = !!d.music; } Store.put(S.p); if (window.Sync && Sync.push) Sync.push(S.p); toast('✅ ' + L('Disimpan', 'Saved')); render(); return;
    }
    if (f.id === 'profileForm') { S.p.name = d.name.trim(); S.p.form = +d.form; if (window.SFX) { SFX.enabled = !!d.sound; SFX.music = !!d.music; } if (d.lang && d.lang !== window.LANG()) { window.setLang(d.lang); S.navFresh = true; } Store.put(S.p); toast('✅ ' + L('Disimpan', 'Saved')); render(); }
  });
  // birth-date dropdowns → hidden yyyy-mm-dd value + Tingkatan hint
  document.addEventListener('change', (e) => {
    const sel = e.target.closest && e.target.closest('[data-dob]'); if (!sel) return;
    const fs = sel.closest('.dob'), g = (k) => +fs.querySelector(`[data-dob="${k}"]`).value;
    const y = g('y'), m = g('m'); let d = g('d'); if (!(y && m && d)) return;
    const maxD = new Date(y, m, 0).getDate(); if (d > maxD) { d = maxD; fs.querySelector('[data-dob="d"]').value = String(d); }
    const hid = fs.querySelector('input[name=dob]'); hid.value = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const box = $('#formDetect'); if (!box) return; const age = ageThisYear(hid.value), t = formFromDob(hid.value);
    box.innerHTML = age < 13 ? L(`🧒 Umur ${age} tahun ini — masih sekolah rendah. Akan guna <b>Tingkatan 1</b> (persediaan). Untuk Tahun 1–6, buka MateMagik Tahun 1–6.`, `🧒 Age ${age} this year — still primary. Will use <b>Form 1</b> (preparation). For Year 1–6, open MateMagik Year 1–6.`)
      : age > 17 ? L(`🎓 Umur ${age} tahun ini — akan guna <b>Tingkatan 5</b> (ulang kaji SPM).`, `🎓 Age ${age} this year — will use <b>Form 5</b> (SPM revision).`)
      : L(`✅ Umur ${age} tahun ini → <b>Tingkatan ${t}</b>`, `✅ Age ${age} this year → <b>Form ${t}</b>`);
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act], [data-sym]'); if (!b) return;
    if (b.dataset.sym) { const inp = b.closest('form').querySelector('input[name=ans]'); if (inp && !inp.disabled) { inp.value += b.dataset.sym; inp.focus(); } return; }
    const a = b.dataset.act;
    if (b.tagName === 'A' && b.getAttribute('href') === '#') e.preventDefault();
    if (a === 'stksnd') { STICKERS.sound(b.dataset.id, b.dataset.n); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); return; }
    if (a === 'print-cert') { const h = certHTML(+b.dataset.f); if (h) doPrint(h, `${L('Sijil', 'Certificate')} ${S.p.name} ${T(+b.dataset.f)}`); return; }
    if (a === 'jump') { e.preventDefault(); const t = document.getElementById(b.dataset.to); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); return; }
    if (a === 'flow-replay') { const f = b.closest('.flow'); f.classList.remove('play'); window.VISUAL.drawFlow(f); void f.offsetWidth; f.classList.add('play'); return; }
    if (a === 'flip') { b.classList.toggle('flip'); window.SFX && SFX.flip(); return; }
    if (a === 'step-next') { const box = b.closest('.nbox'); const h = box.querySelector('ol.steps > li.hid'); if (h) { h.classList.remove('hid'); window.SFX && SFX.click(); } if (!box.querySelector('ol.steps > li.hid')) b.closest('.stepbtns').remove(); return; }
    if (a === 'step-all') { const box = b.closest('.nbox'); box.querySelectorAll('li.hid').forEach((x) => x.classList.remove('hid')); b.closest('.stepbtns').remove(); return; }
    if (a === 'qc-pick') { const k = b.dataset.k, q = S.qc[k]; const box = b.closest('.qc'); if (box.dataset.done) return; box.dataset.done = '1'; const i = +b.dataset.i, ok = q.choices[i] === q.answer; beep(ok); box.querySelectorAll('.choice').forEach((x, j) => { x.disabled = true; x.classList.add(q.choices[j] === q.answer ? 'right' : j === i ? 'wrong' : 'dim'); }); box.querySelector('[data-fb]').innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><div class="fb-title">${ok ? L('✅ Betul! Anda faham.', '✅ Correct! You\'ve got it.') : `💪 ${L('Jawapan', 'Answer')}: <b>${math(q.answer)}</b>`}</div>${scheme(q)}</div>`; if (ok) { S.p.xp += 3; Store.put(S.p); } return; }
    if (a === 'qc-new') { const k = b.dataset.k, [f, id] = b.dataset.ch.split('-'); const box = b.closest('.qc'); box.outerHTML = quickCheckHtml(MM.chapter(+f, id), k); return; }
    if (a === 'more-ex') { const c = MM.chapter(+b.dataset.f, b.dataset.id); $('#exlist').innerHTML = examplesHtml(c); return; }
    if (a === 'mus') { if (window.SFX) { SFX.music = !SFX.music; if (SFX.music) SFX.startMusic(3); } b.classList.toggle('on', window.SFX && SFX.music); return; }
    if (a === 'trial-open') { const i = +b.dataset.i; S.p.trialsOpened = [i, ...(S.p.trialsOpened || []).filter((x) => x !== i)].slice(0, 8); Store.put(S.p); return; }
    if (a === 'frame') { S.p.frame = b.dataset.f; Store.put(S.p); rerender(); return; }
    if (a === 'live-create') { liveCreate(b); return; }
    if (a === 'signrole') { S.signRole = b.value; setTimeout(render, 0); return; }
    if (a === 'auth-tab') { S.authTab = b.dataset.t; render(); return; }
    if (a === 'eye') { const i = b.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; return; }
    if (a === 'forgot') { const em = ($('#authForm [name=email]') || {}).value || ''; if (!em.trim()) { toast(L('Taip e-mel anda dahulu.', 'Type your email first.')); return; } try { const r = await Sync.resetPassword(em.trim()); toast(r === 'id' ? '🔑 ' + L('Permintaan dihantar! Ibu bapa / guru anda akan nampak amaran dan boleh beri kata laluan baharu.', 'Request sent! Your parent / teacher will see an alert and can give you a new password.') : '📧 ' + L('Pautan set semula dihantar ke e-mel.', 'Reset link sent to your email.')); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'avmode') { S.avD.mode = b.dataset.m; rerender(); return; }
    if (a === 'avpart') { S.avD.c[b.dataset.k] = +b.dataset.v; rerender(); return; }
    if (a === 'avblush') { S.avD.c.blush = b.checked ? 1 : 0; rerender(); return; }
    if (a === 'avemoji') { S.avD.e = b.dataset.e; rerender(); return; }
    if (a === 'avbg') { S.avD.bg = b.dataset.bg; rerender(); return; }
    if (a === 'avrand') { const A = AVATAR, lv = lvlOf(S.p), r = (n) => Math.floor(Math.random() * n), pick = (k, n) => { let v; do { v = r(n); } while (A.PART_LOCK[`${k}:${v}`] > lv); return v; };
      S.avD.c = { skin: r(A.SKIN.length), hair: pick('hair', A.PARTS.hair.length), hairC: r(A.HAIRC.length), eyes: pick('eyes', A.PARTS.eyes.length), mouth: r(A.PARTS.mouth.length), outfit: pick('outfit', A.PARTS.outfit.length), outC: r(A.OUTC.length), acc: pick('acc', A.PARTS.acc.length), bg: r(A.BG.length), blush: r(2) }; rerender(); return; }
    if (a === 'avsave') { const D = S.avD; S.p.avatar = D.mode === 'chibi' ? { chibi: { ...D.c } } : D.mode === 'emoji' ? { e: D.e, bg: D.bg } : null; Store.put(S.p); if (window.Sync && Sync.push) Sync.push(S.p); confetti(); toast('✨ ' + L('Gambar profil disimpan!', 'Profile picture saved!')); go('#/profil'); return; }
    if (a === 'kaddl' || a === 'kadshare') {
      try {
        const blob = await kadPng(), fname = `Kad-Pemain-${String(S.p.name).replace(/[^a-z0-9]+/gi, '-')}.png`;
        if (a === 'kadshare' && navigator.canShare && navigator.canShare({ files: [new File([blob], fname, { type: 'image/png' })] })) { await navigator.share({ files: [new File([blob], fname, { type: 'image/png' })], title: L('Kad Pemain MateMagik', 'MateMagik Player Card') }); return; }
        if (a === 'kadshare') toast(L('Kongsi terus tidak disokong di sini — gambar dimuat turun.', 'Direct sharing is not supported here — the picture is downloaded.'));
        const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = fname; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); toast('✅ ' + L('Gambar kad disimpan', 'Card picture saved'));
      } catch (e2) { if (e2 && e2.name !== 'AbortError') toast('⚠️ ' + esc(e2.message || L('Tidak dapat buat gambar', 'Could not make the picture'))); }
      return;
    }
    if (a === 'kmok' || a === 'kmno') {
      const K = S.km || {}, c = K.c, r = (K.R || []).find((x) => x.id === b.dataset.id); if (!c || !r) return;
      if (a === 'kmok') { if ((c.students || []).length >= 30) { toast(L('Kelas sudah penuh (30 pelajar).', 'The class is full (30 students).')); return; } c.students = [...new Set([...(c.students || []), r.id])]; c.info = { ...(c.info || {}), [r.id]: { name: r.name || '', email: r.email || '' } }; try { await Sync.saveClass(c); } catch (e2) { toast('⚠️ ' + esc(e2.message)); return; } toast('✅ ' + esc(r.name || r.email || '') + ' ' + L('diterima', 'accepted')); }
      await Sync.dropRequest(r.id); S.km = null; render(); return;
    }
    if (a === 'kmtaskdel') { const c = S.km && S.km.c; if (!c || !(await ask(L('Padam tugasan ini?', 'Delete this homework?'), L('Padam', 'Delete')))) return; c.tasks = (c.tasks || []).filter((k) => k.id !== b.dataset.id); try { await Sync.saveClass(c); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } S.km = null; render(); return; }
    if (a === 'hwgo') { if (startTest(b.dataset.code, false, b.dataset.ch ? [b.dataset.ch] : null)) go('#/ujian/jalan'); return; }
    if (a === 'kmreload') { S.km = null; render(); return; }
    if (a === 'kmrm') { const c = S.km && S.km.c; if (!c) return; if (!(await ask(L('Keluarkan pelajar ini daripada kelas?', 'Remove this student from the class?'), L('Keluarkan', 'Remove')))) return; c.students = (c.students || []).filter((x) => x !== b.dataset.id); const inf = { ...(c.info || {}) }; delete inf[b.dataset.id]; c.info = inf; try { await Sync.saveClass(c); await Sync.dropMember(b.dataset.id); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } S.km = null; render(); return; }
    if (a === 'stopprem' || a === 'stopundo') { await stopPremium(b, a === 'stopprem'); return; }
    if (a === 'clsyes' || a === 'clsno') { b.disabled = true; try { await Sync.answerClass(b.dataset.id, a === 'clsyes'); if (S.p && a === 'clsyes') Sync.pushSummary(S.p, true); toast(a === 'clsyes' ? '🏫 ' + L('Anda kini dalam kelas ini.', 'You are now in this class.') : L('Ditolak.', 'Declined.')); render(); } catch (e2) { b.disabled = false; toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'kmcred') { e.preventDefault(); const c = await Sync.classCreds(b.dataset.id), inf = ((S.km && S.km.c && S.km.c.info) || {})[b.dataset.id] || {}; S.cred = c ? { ...c, name: c.name || inf.name } : { id: inf.lid, pw: '', name: inf.name }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'pmreload') { S.pm = null; render(); return; }
    if (a === 'pmcsv') { pmCsv(); return; }
    if (a === 'pmprint') { window.print(); return; }
    if (a === 'credclose') { S.cred = null; render(); return; }
    if (a === 'credcopy') { try { await navigator.clipboard.writeText(b.dataset.t); toast('📋 ' + L('Disalin', 'Copied')); } catch (e2) { toast(L('Tidak dapat salin — sila tulis.', 'Could not copy — please write it down.')); } return; }
    if (a === 'idsee') { const c = await Sync.familyCreds(b.dataset.id), k = ((S.idk && S.idk.list) || []).find((x) => x.id === b.dataset.id) || {}; S.cred = c ? { ...c, name: c.name || k.name } : { id: k.lid, pw: '', name: k.name }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'joinapp') { try { await Sync.registerApp(); toast('✅ ' + L('Didaftarkan untuk MateMagik Tingkatan 1–5', 'Signed up for MateMagik Form 1–5')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'signout') { if (S.p && S.p.owner) { Store.clearCurrent(); S.p = null; } await Sync.signOut(); S.cloud = null; S.linking = null; S.authTab = 'in'; go('#/'); render(); return; }
    if (a === 'mkparent') { S.p.kind = 'parent'; S.p.who = b.dataset.w; setWho(b.dataset.w); Store.put(S.p); if (window.Sync && Sync.push) Sync.push(S.p); toast((b.dataset.w === 'ayah' ? '👨 ' : '👩 ') + L('Kini profil ' + whoName(b.dataset.w), 'Now the ' + whoName(b.dataset.w) + ' profile')); render(); return; }
    if (a === 'who') { setWho(b.dataset.w); render(); toast((b.dataset.w === 'ayah' ? '👨 ' : '👩 ') + whoName(b.dataset.w)); return; }
    if (a === 'playas') { // Ayah / Ibu get their own Menengah player profile (not one of the 5 children)
      const w = b.dataset.w; setWho(w); b.disabled = true;
      try {
        let pp = ((S.cloud && S.cloud.list) || []).find((x) => x.kind === 'parent' && x.who === w);
        if (pp) { const r = await Sync.pull(pp.id); pp = Sync.merge(Store.get(pp.id), r) || pp; }
        else { pp = newProfile(whoName(w), 4); pp.kind = 'parent'; pp.who = w; pp.owner = Sync.user.uid; await Sync.saveNow(pp); }
        pp.owner = Sync.user.uid; S.p = pp; Store.put(pp); S.cloud = null; go('#/'); render(); toast(`${w === 'ayah' ? '👨' : '👩'} ${L('Selamat belajar', 'Enjoy')}, ${esc(pp.name)}!`);
      } catch (e2) { b.disabled = false; toast('⚠️ ' + esc(e2.message)); }
      return;
    }
    if (a === 'teachme') { // the teacher's own player profile (name from the account, adult details in Profil)
      b.disabled = true; const p = newProfile((Sync.acct && Sync.acct.name) || L('Cikgu', 'Teacher'), 4); p.owner = Sync.user.uid; p.kind = 'teacher';
      try { await Sync.saveNow(p); } catch (err) { toast('⚠️ ' + esc(err.message)); b.disabled = false; return; } S.p = p; Store.put(p); S.cloud = null; toast(L(`Selamat datang, ${esc(p.name)}! 🎉`, `Welcome, ${esc(p.name)}! 🎉`)); go('#/profil'); render(); return;
    }
    if (a === 'cloud-pick') { b.disabled = true; try { const r = await Sync.pull(b.dataset.id); const local = Store.get(b.dataset.id); const p = Sync.merge(local, r); if (!p) throw new Error('?'); p.owner = Sync.user.uid; S.p = p; Store.put(p); go('#/'); render(); } catch (err) { b.disabled = false; toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'link-start') { S.linking = S.p; S.authTab = 'up'; S.p = null; go('#/'); render(); return; }
    if (a === 'link-cancel') { S.p = S.linking; S.linking = null; render(); return; }
    if (a === 'link-now') { const p = S.linking; p.owner = Sync.user.uid; try { await Sync.saveNow(p); } catch (err) { toast('⚠️ ' + esc(err.message)); return; } S.p = p; S.linking = null; Store.put(p); toast('☁️ ' + L('Disambung ke akaun!', 'Linked to your account!')); go('#/profil'); render(); return; }
    if (a === 'relogin') { Store.clearCurrent(); S.p = null; S.authTab = 'in'; go('#/'); render(); return; }
    if (a === 'sync-now') { Sync.flush(S.p.id, S.p); await pullLatest(); toast('☁️ ' + L('Disegerakkan', 'Synced')); return; }
    if (a === 'check-update') { checkUpdate(true); if (S.checkSite) { try { sessionStorage.removeItem('mm_vr'); } catch (e) { /* */ } S.checkSite(); } return; }
    if (a === 'apk') { // download starts from the link itself; explain what happens next (desktop Chrome only shows a small icon)
      const url = b.href;
      setTimeout(() => modal(`<p class="mt">⬇ ${L('Muat turun app Android bermula', 'Android app download started')}</p>
        <p>${L('Fail: <b>MateMagik-Menengah.apk</b> (4.4 MB)', 'File: <b>MateMagik-Menengah.apk</b> (4.4 MB)')}</p>
        ${IS_ANDROID ? `<ol class="fine apk-steps"><li>${L('Buka notifikasi muat turun, atau app <b>Fail / Muat Turun</b>.', 'Open the download notification, or the <b>Files / Downloads</b> app.')}</li><li>${L('Tekan <b>MateMagik-Menengah.apk</b> → <b>Pasang</b>.', 'Tap <b>MateMagik-Menengah.apk</b> → <b>Install</b>.')}</li><li>${L('Jika diminta, benarkan <i>Pasang apl tidak diketahui</i>.', 'If asked, allow <i>Install unknown apps</i>.')}</li></ol>`
          : `<p class="fine">${L('Di komputer, fail muncul pada ikon muat turun ⬇ di penjuru kanan atas pelayar. APK hanya boleh dipasang pada <b>telefon/tablet Android</b> — buka pautan ini di telefon:', 'On a computer the file appears under the ⬇ download icon at the top right of the browser. The APK installs only on an <b>Android phone/tablet</b> — open this link on the phone:')}</p><p class="apk-url"><code>${esc(url)}</code></p>`}
        <div class="actions-row center"><a class="btn" href="${esc(url)}" download>🔁 ${L('Tidak bermula? Muat turun lagi', 'Didn\'t start? Download again')}</a><button class="btn primary" data-close>OK</button></div>`), 150);
      return; }
    if (a === 'lang') { window.setLang(b.dataset.l); S.navFresh = true; render(); return; }
    if (a === 'install' && S.deferredInstall) { S.deferredInstall.prompt(); S.deferredInstall = null; return; }
    if (a === 'switch') { const p = Store.get(b.dataset.id); if (p && p.owner && HAS_SYNC() && (!Sync.user || Sync.user.uid !== p.owner)) { toast(L('Profil ini milik akaun awan — log masuk dahulu.', 'This profile belongs to a cloud account — log in first.')); S.authTab = 'in'; S.p = null; render(); return; } if (p) { S.p = p; Store.put(p); S.session = S.test = S.paper = null; go('#/'); render(); } return; }
    if (a === 'logout') { Store.clearCurrent(); S.p = null; go('#/'); render(); return; }
    if (a === 'pick') { const s = S.session; if (s.picks[s.i] !== undefined) return; const i = +b.dataset.i; s.picks[s.i] = i; const ok = s.qs[s.i].choices[i] === s.qs[s.i].answer; if (ok) s.correct++; beep(ok); rerender(); return; }
    if (a === 'next') { const s = S.session; s.i++; if (s.i >= s.qs.length) recordPractice(); render(); return; }
    if (a === 'again') { const s = S.session; const subj = b.dataset.subj != null ? b.dataset.subj === '1' : s.subj; startPractice(s.f, s.id, s.kbatOnly, subj); go(practiceHref(S.session, subj)); render(); return; }
    if (a === 'test-pick') { const t = S.test; t.picks[t.i] = +b.dataset.i; if (t.i < t.qs.length - 1) setTimeout(() => { t.i++; rerender(); }, 180); rerender(); return; }
    if (a === 'test-go') { const t = S.test; const fi = document.getElementById('testSubj'); if (fi && fi.ans.value.trim()) t.picks[t.i] = fi.ans.value.trim(); const i = +b.dataset.i; if (i >= 0 && i < t.qs.length) { t.i = i; rerender(); } return; }
    if (a === 'test-finish') { const t = S.test; const fi = document.getElementById('testSubj'); if (fi && fi.ans.value.trim()) t.picks[t.i] = fi.ans.value.trim(); const blank = t.qs.length - t.picks.filter((x) => x !== undefined && x !== '').length; if (blank && !(await ask(L(`${blank} soalan belum dijawab. Hantar juga?`, `${blank} questions unanswered. Submit anyway?`)))) return; finishTest(); render(); return; }
    if (a === 'k1-begin') { S.paper.begun = true; S.paper.start = Date.now(); render(); return; }
    if (a === 'show-formula') { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c" style="max-width:760px;text-align:left">${FORMULA()}<div class="actions-row center"><button class="btn primary" data-x>${L('Tutup', 'Close')}</button></div></div>`; document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.remove(); return; }
    if (a === 'k1-pick') { const t = S.paper; t.picks[t.i] = +b.dataset.i; if (t.i < 39) setTimeout(() => { t.i++; rerender(); }, 180); rerender(); return; }
    if (a === 'k1-go') { const t = S.paper; const i = +b.dataset.i; if (i >= 0 && i < 40) { t.i = i; rerender(); } return; }
    if (a === 'k1-finish') { const t = S.paper; const blank = 40 - t.picks.filter((x) => x !== undefined).length; if (blank && !(await ask(L(`${blank} soalan belum dijawab. Hantar juga?`, `${blank} questions unanswered. Submit anyway?`)))) return; finishK1(); render(); return; }
    if (a === 'k2-reveal') { S.paper.revealed[b.dataset.i] = true; rerender(); return; }
    if (a === 'k2-tick') { S.paper.ticks[b.dataset.k] = b.checked; const pill = document.querySelector('.test-bar .pill'); if (pill) pill.textContent = `✍️ ${k2Score(S.paper)} / ${k2Max(S.paper)}`; return; }
    if (a === 'k2-c') { S.paper.chosenC = +b.value; rerender(); return; }
    if (a === 'k2-finish') { if (!(await ask(L(`Simpan markah ${k2Score(S.paper)}/${k2Max(S.paper)}?`, `Save a mark of ${k2Score(S.paper)}/${k2Max(S.paper)}?`)))) return; finishK2(); return; }
    if (a === 'print-k2') { const sc = b.closest('form').scope.value; startK2(sc); printK2(S.paper); return; }
    if (a === 'print-k1') { const t = S.paper; printQuestions(L('Matematik Kertas 1', 'Mathematics Paper 1'), `1449/1 · ${setNo(t.seed)}`, t.qs, { pre: coverHtml('K1', t.scope, t.seed, true) + '<div class="pbreak"></div>' + FORMULA() + '<div class="pbreak"></div>' }); return; }
    if (a === 'replay') { window.SFX && SFX.startMusic(b.dataset.id.length); window.GAMES.start(b.dataset.id, $('#gameArea'), S.p.form, (sc, det) => gameDone(b.dataset.id, sc, det)); return; }
    if (a === 'checkall' || a === 'checknone') { b.closest('form').querySelectorAll('[name=ch]').forEach((x) => (x.checked = a === 'checkall')); return; }
    if (a === 'print-notes') { printNotes(+b.dataset.f, [b.dataset.id]); return; }
    if (a === 'print-notes-sel') { const f = b.closest('form'); const ids = [...f.querySelectorAll('[name=ch]:checked')].map((x) => x.value); if (ids.length) printNotes(+f.f.value, ids); return; }
    if (a === 'print-ws') { const f = +b.dataset.f; const code = makeCode(f, 15, true, 'C'); const g = genTest(code, [b.dataset.id]); printQuestions(L('Lembaran Kerja', 'Worksheet') + ': ' + MM.chapter(f, b.dataset.id).title, T(f), g.qs, { code }); return; }
    if (a === 'print-session') { const s = S.session; printQuestions(chTitle(s), T(s.f), s.qs); return; }
    if (a === 'print-test') { const t = S.test; printQuestions(L('Ujian Rawak', 'Random Test'), T(t.f), t.qs, { code: t.code }); return; }
    if (a === 'print-report') { printReport(); return; }
    if (a === 'snd') { if (window.SFX) SFX.enabled = !SFX.enabled; b.classList.toggle('on', window.SFX && SFX.enabled); b.textContent = window.SFX && SFX.enabled ? '🔊' : '🔇'; return; }
    if (a === 'export' && window.AndroidBridge && AndroidBridge.saveText) { const ok = AndroidBridge.saveText(`matemagik-${S.p.name.replace(/[^a-z0-9]+/gi, '-')}-${today()}.json`, JSON.stringify({ app: 'matemagik-menengah', v: 1, profile: S.p }, null, 1)); toast(ok ? '✅ ' + L('Sandaran disimpan dalam Muat Turun', 'Backup saved to Downloads') : '⚠️ ' + L('Gagal menyimpan fail.', 'Could not save the file.')); return; }
    if (a === 'export') { const blob = new Blob([JSON.stringify({ app: 'matemagik-menengah', v: 1, profile: S.p }, null, 1)], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `matemagik-${S.p.name.replace(/[^a-z0-9]+/gi, '-')}-${today()}.json`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); return; }
    if (a === 'delete') { if (!(await ask(L(`Padam profil ${esc(S.p.name)}? Tindakan ini tidak boleh dibatalkan.`, `Delete ${esc(S.p.name)}'s profile? This cannot be undone.`), L('Padam', 'Delete')))) return; if (S.p.owner && HAS_SYNC() && Sync.user) Sync.removeProfile(S.p.id).catch(() => {}); Store.remove(S.p.id); S.p = null; go('#/'); render(); }
  });
  document.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-act=import]'); if (!inp || !inp.files[0]) return;
    const r = new FileReader(); r.onload = () => { try { const j = JSON.parse(r.result); const p = j.profile; if (!p || !p.id || !p.name || !p.ch) throw new Error('bad'); S.p = p; Store.put(p); toast('✅ ' + L('Sandaran dipulihkan', 'Backup restored')); go('#/'); render(); } catch (err) { toast('⚠️ ' + L('Fail sandaran tidak sah', 'Invalid backup file')); } }; r.readAsText(inp.files[0]);
  });
  document.addEventListener('input', (e) => {
    if (e.target.matches && (e.target.matches('[data-avnum]') || e.target.matches('[data-avjn]')) && S.avD) {
      if (e.target.matches('[data-avnum]')) S.avD.c.num = Math.max(0, Math.min(99, parseInt(e.target.value, 10) || 0)); else S.avD.c.jn = e.target.value.toUpperCase().slice(0, 10);
      const box = document.querySelector('.avbig'); if (box) box.innerHTML = avatarHtml({ ...S.p, avatar: { chibi: S.avD.c } }, 200); return;
    }
    if (!e.target.matches || !e.target.matches('[data-act=idcheckm]')) return;
    const v = e.target.value.trim().toLowerCase(), h = $('#idHintM'); clearTimeout(S.idT);
    if (!h) return; if (!Sync.idRe.test(v)) { h.className = 'idhint bad'; h.textContent = L('4–20 aksara: huruf kecil, nombor, titik, - atau _', '4–20 characters: small letters, numbers, dot, - or _'); return; }
    h.className = 'idhint'; h.textContent = '…';
    S.idT = setTimeout(async () => { const t = await Sync.idTaken(v); if (e.target.value.trim().toLowerCase() !== v) return; h.className = 'idhint ' + (t ? 'bad' : t === false ? 'good' : ''); h.textContent = t ? '❌ ' + L('ID ini sudah digunakan', 'This ID is taken') : t === false ? '✅ ' + L('ID ini tersedia', 'This ID is free') : ''; }, 450);
  });
  // smooth page change: a soft cross-fade (View Transitions where the browser has them, a light fade otherwise)
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite');
  function smoothNav(fn) {
    if (calmMotion()) return fn();
    if (document.startViewTransition) { try { document.startViewTransition(fn); return; } catch (e) { /* fall through */ } }
    fn(); const a = document.getElementById('app'); if (a) { a.classList.remove('pg-in'); void a.offsetWidth; a.classList.add('pg-in'); }
  }
  window.addEventListener('hashchange', () => smoothNav(() => { S.navFresh = true; if (S.km && /^#\/kelas/.test(location.hash)) S.km.at = 0; if (S.pm && /^#\/pantau/.test(location.hash)) S.pm.at = 0; render(); }));
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.deferredInstall = e; });

  // boot
  const cur = Store.current(); if (cur) S.p = Store.get(cur);
  S.navFresh = true; render();
  if (HAS_SYNC()) {
    Sync.init().then(async () => { if (Sync.user) { await Sync.ensureAccount({}); try { if (Sync.acct && !Sync.acct.offline) localStorage.setItem('mm_plan_' + Sync.user.uid, JSON.stringify({ plan: Sync.plan, role: Sync.acct.role })); } catch (e) { /* */ } } if (S.p && S.p.owner) pullLatest(); if (!S.session && !S.test && !S.paper) rerender(); }).catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullLatest(); });
  }
  if (window.AndroidBridge) document.documentElement.classList.add('native');
  if (IS_NATIVE) {
    const App = window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    setTimeout(() => checkUpdate(false), 4000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(false); });
    if (App) App.addListener('backButton', ({ canGoBack }) => { const m = $('.modal'); if (m) { m.remove(); UPD.modal = null; return; } if (location.hash && location.hash !== '#/' && canGoBack) history.back(); else App.exitApp(); });
  } else if (!window.AndroidBridge && 'serviceWorker' in navigator && location.protocol.startsWith('http') && !/claudeusercontent|claude\.ai/.test(location.host)) {
    navigator.serviceWorker.register('sw.js').then(() => watchWebUpdate()).catch(() => {}); setTimeout(checkWebApk, 3000);
  }
  try { watchVersion(); } catch (e) { /* */ }
  window.__MM = { S, checkAns, genTest, parseCode, Store }; // for testing
  window.MMAPP = { S, genOne, math, esc, toast, confetti, FORMS, T, render: () => render(), save: (p) => { Store.put(p); if (window.Sync && Sync.push) Sync.push(p); } };
})();

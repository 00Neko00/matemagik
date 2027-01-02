/* MateMagik — live class games
   Kuiz Langsung  : Kahoot-style quiz. Teacher shows the projector screen, students answer on phones with a PIN.
   Serigala Nombor: kid-safe maths mystery with hidden roles. A correct answer unlocks your power or your vote.
   The teacher's browser is the "referee": it keeps the answers secret, scores and moves the game on. */
(function () {
  const L = (a, b) => window.L(a, b);
  const $ = (s) => document.querySelector(s);
  const M = () => window.MM;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SHAPES = [['▲', 'c0'], ['◆', 'c1'], ['●', 'c2'], ['■', 'c3']];
  const AV = ['🦊', '🐼', '🐯', '🐸', '🐵', '🦁', '🐨', '🐰', '🐻', '🐧', '🦄', '🐙', '🐢', '🦉', '🐳', '🦖'];
  const avatar = (uid) => String(uid).startsWith('bot_') ? '🤖' : AV[[...String(uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
  const ROLES = {
    serigala: { i: '🐺', ms: 'Serigala Nombor', en: 'Number Wolf', team: 'serigala', d: ['Setiap malam, jawab betul untuk pilih seorang penduduk untuk ditidurkan. Jangan sampai kamu ditangkap!', 'Each night, answer correctly to choose a villager to put to sleep. Don\'t get caught!'] },
    bomoh: { i: '🔮', ms: 'Tok Nujum', en: 'Seer', team: 'kampung', d: ['Setiap malam, jawab betul untuk mengintai seorang pemain — adakah dia Serigala?', 'Each night, answer correctly to peek at one player — are they a Wolf?'] },
    penjaga: { i: '🛡️', ms: 'Penjaga', en: 'Guardian', team: 'kampung', d: ['Setiap malam, jawab betul untuk melindungi seorang pemain (boleh diri sendiri).', 'Each night, answer correctly to protect one player (you may pick yourself).'] },
    penduduk: { i: '🧑‍🌾', ms: 'Penduduk', en: 'Villager', team: 'kampung', d: ['Jawab betul untuk kumpul mata pasukan, dan bincang siapa Serigala pada waktu siang!', 'Answer correctly to earn team points, and discuss who the Wolf is during the day!'] },
  };
  // level label: Tahun 1–6 games, or Tingkatan 1–5 games created from MateMagik Menengah (g.form)
  const lvl = (g) => (g.form ? L('Tingkatan', 'Form') + ' ' + g.form : L('Tahun', 'Year') + ' ' + g.tahun);
  const roleName = (r) => (ROLES[r] ? ROLES[r].i + ' ' + L(ROLES[r].ms, ROLES[r].en) : '');

  // only simple, safe markup from questions reaches the players' screens
  const OK_TAGS = /^(b|i|u|em|strong|br|span|sup|sub|small|div|p|table|tr|td|th|tbody|thead|svg|g|path|rect|circle|ellipse|line|polyline|polygon|text|tspan|defs|marker|use|title)$/i;
  const OK_ATTR = /^(class|viewbox|width|height|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|d|points|fill|stroke|stroke-width|stroke-dasharray|stroke-linecap|stroke-linejoin|font-size|font-weight|text-anchor|dominant-baseline|transform|opacity|fill-opacity|marker-end|marker-start|style|colspan|rowspan|xmlns|preserveaspectratio|id|refx|refy|markerwidth|markerheight|orient)$/i;
  function clean(html) {
    try {
      const doc = new DOMParser().parseFromString(`<div>${String(html || '')}</div>`, 'text/html');
      const walk = (el) => { [...el.children].forEach((c) => { if (!OK_TAGS.test(c.tagName)) { c.replaceWith(document.createTextNode(c.textContent)); return; } [...c.attributes].forEach((a) => { if (!OK_ATTR.test(a.name) || /javascript:|url\s*\(|expression/i.test(a.value)) c.removeAttribute(a.name); }); walk(c); }); };
      const root = doc.body.firstChild; walk(root); return root.innerHTML;
    } catch (e) { return esc(String(html).replace(/<[^>]+>/g, ' ')); }
  }
  // Narrator: picks the most natural voice on the device. For Blackgate it speaks slowly and softly,
  // sentence by sentence with pauses, over a quiet eerie hum — like a storyteller in the dark.
  const VQ = /natural|neural|enhanced|premium|online|siri|google|wavenet|amira|damayanti|daniel|serena|moira|karen|kate|arthur/i;
  function pickVoice(en) {
    const vs = speechSynthesis.getVoices(), ok = (re) => vs.filter((x) => re.test(x.lang)), score = (x) => (VQ.test(x.name) ? 4 : 0) + (x.localService ? 0 : 1) + (/male|man|daniel|arthur/i.test(x.name) ? 1 : 0);
    const pool = en ? ok(/^en-(GB|AU|IE)/i).concat(ok(/^en/i)) : ok(/^ms/i).concat(ok(/^id/i));
    return pool.sort((a, b) => score(b) - score(a))[0] || null;
  }
  let hum = null;
  function humOn(on) {
    try {
      if (on && !hum) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0; g.connect(c.destination); f.connect(g);
        const os = [55, 82.4, 110.6].map((fr, k) => { const o = c.createOscillator(); o.type = k ? 'triangle' : 'sine'; o.frequency.value = fr; o.detune.value = k * 4; o.connect(f); o.start(); return o; });
        g.gain.setTargetAtTime(0.05, c.currentTime, 0.8); hum = { c, g, os }; }
      if (!on && hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, h.c.currentTime, 0.7); setTimeout(() => { try { h.os.forEach((o) => o.stop()); h.c.close(); } catch (e) { /* */ } }, 2500); }
    } catch (e) { /* */ }
  }
  function say(txt) {
    try {
      if (!('speechSynthesis' in window) || LV.mute) return;
      const en = window.LANG() === 'en', v = pickVoice(en), g = (LV.h && LV.h.g) || (LV.p && LV.p.g) || {}, dark = g.kind === 'blackgate', mat = dark && g.mature;
      const plain = String(txt).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const parts = dark ? plain.split(/(?<=[.!?…])\s+|\s+[—–]\s+/).filter(Boolean) : [plain];
      speechSynthesis.cancel(); clearTimeout(say.t);
      let k = 0;
      const next = () => {
        if (k >= parts.length) { if (dark) say.t = setTimeout(() => humOn(false), 400); return; }
        const u = new SpeechSynthesisUtterance(parts[k++]);
        if (v) u.voice = v; u.lang = v ? v.lang : en ? 'en-GB' : 'ms-MY';
        u.rate = dark ? (mat ? 0.8 : 0.84) : 0.95; u.pitch = dark ? (mat ? 0.62 : 0.78) : 1; u.volume = dark ? 0.9 : 1;
        u.onend = () => { say.t = setTimeout(next, dark ? (mat ? 650 : 480) : 0); };
        u.onerror = () => humOn(false);
        speechSynthesis.speak(u);
      };
      if (dark && !(LV.p && !LV.h)) humOn(true);
      next();
    } catch (e) { /* */ }
  }
  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) { /* */ } }
  const beep = (k) => { try { window.SFX && window.SFX[k] && window.SFX[k](); } catch (e) { /* */ } };

  const LV = { h: null, p: null, mute: false };
  const live = () => (window.Sync.db);
  const gref = (db, pin) => db.collection('live').doc(pin);
  const isLive = () => /^#\/(live|sertai)/.test(location.hash);
  // Redraw without rebuilding the page: the new HTML is compared with what is on screen and only the parts that
  // changed are updated. Rebuilding everything restarted every animation (card float, glow, moon) and flashed the
  // screen after each vote / send — that was the 'glitch'.
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    for (const at of [...a.attributes]) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    for (const at of [...b.attributes]) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    if (/^(INPUT|TEXTAREA|SELECT|CANVAS)$/.test(a.tagName) || a.id === 'lvQr') return; // keep what was typed / drawn
    morphChildren(a, b);
  }
  // children: keyed ones (data-k / id) are matched by key, the rest in order by tag — so the Blackgate card is
  // kept even when the buttons above it change, and nodes that stay are never moved (moving restarts animations)
  // update one element's contents in place (the lobby player list changes every few seconds — no re-pop of every chip)
  function patch(el, html) { const t = document.createElement('div'); t.innerHTML = html; morphChildren(el, t); }
  const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute('data-k') || (n.id ? '#' + n.id : '') : '');
  function morphChildren(a, b) {
    const ac = [...a.childNodes], bc = [...b.childNodes], keyed = new Map(), used = new Set(), out = [];
    ac.forEach((n) => { const k = keyOf(n); if (k) keyed.set(k, n); });
    const loose = ac.filter((n) => !keyOf(n)); let pi = 0;
    for (const n of bc) {
      const k = keyOf(n); let m = null;
      if (k) { m = keyed.get(k) || null; if (m && m.nodeName !== n.nodeName) m = null; if (m) keyed.delete(k); }
      else {
        const ok = (c, strict) => !used.has(c) && c.nodeType === n.nodeType && c.nodeName === n.nodeName && (!strict || c.nodeType !== 1 || c.className === n.className);
        let j = loose.findIndex((c, x) => x >= pi && ok(c, true)); if (j < 0) j = loose.findIndex((c, x) => x >= pi && ok(c, false));
        if (j >= 0) { m = loose[j]; pi = j + 1; }
      }
      if (m) { used.add(m); morph(m, n); out.push(m); } else out.push(n);
    }
    ac.forEach((n) => { if (!used.has(n)) n.remove(); });
    let cur = a.firstChild;
    for (const o of out) { if (o === cur) cur = cur.nextSibling; else a.insertBefore(o, cur); }
  }
  function draw() {
    if (!isLive()) return; const app = document.getElementById('app');
    // a new step of the game (night → morning → vote…) starts at the top; any other redraw keeps your place
    const gg = (LV.p && LV.p.g) || (LV.h && LV.h.g) || {}, step = (gg.state || '') + ':' + (gg.i || '') + ':' + (gg.round || '') + ':' + !!(LV.p && LV.p.g && LV.p.sent && LV.p.sent[LV.p.g.i]);
    const y = LV.lastStep && LV.lastStep !== step ? 0 : window.scrollY; LV.lastStep = step;
    // drawn off screen first: the old content is never taken off the page, so no animation restarts and nothing flickers
    try { const tmp = document.createElement('div'); M().render(tmp); morphChildren(app, tmp); } catch (e) { M().render(); }
    window.scrollTo(0, y);
  }
  function stopAll(o) { if (!o) return; (o.unsub || []).forEach((f) => { try { f(); } catch (e) { /* */ } }); o.unsub = []; clearInterval(o.tick); }

  // ================= HOST (teacher, projector) =================
  function hostSetup(params) {
    const S = M().S, C = window.CURRICULUM, t = +(params.get('t') || (S.lvT) || (S.p && S.p.tahun) || 4);
    const Sy = window.Sync, teach = Sy.isAdmin() || (Sy.acct && Sy.acct.role) === 'teacher';
    const kind = teach ? params.get('k') || S.lvKind || 'quiz' : 'blackgate';
    const units = C[t].units;
    return `<div class="lv-wrap"><div class="lv-head"><a class="btn ghost" href="#/">← ${L('Utama', 'Home')}</a><h2>🎮 ${L('Permainan Kelas Langsung', 'Live Class Games')}</h2></div>
      ${teach ? '' : `<div class="notice bg-modnote">🌑 <b>Blackgate Online</b> — ${L('Sebagai ahli Premium, kamu boleh menjadi <b>Moderator (Overseer)</b>. Kawan-kawan sertai dengan PIN di telefon masing-masing (percuma, tanpa akaun). Skrin kamu menjadi pencerita automatik. Tak mahu jadi moderator? Tekan <b>🎮 Saya pun nak main</b> di lobi — kamu bermain juga, dan permainan bergerak sendiri. Main dari jauh? Kongsi skrin melalui Google Meet/Zoom.', 'As a Premium member you can be the <b>Moderator (Overseer)</b>. Friends join with the PIN on their own phones (free, no account). Your screen is the automatic narrator. Don\'t want to moderate? Tap <b>🎮 I want to play too</b> in the lobby — you play as well, and the game runs by itself. Playing remotely? Share your screen on Google Meet/Zoom.')}</div>`}
      <div class="lv-kinds" ${teach ? '' : 'hidden'}>
        <a href="#/live?k=quiz&t=${t}" class="lv-kind ${kind === 'quiz' ? 'on' : ''}"><span>⚡</span><b>${L('Kuiz Langsung', 'Live Quiz')}</b><small>${L('Seperti Kahoot: soalan di projektor, murid jawab di telefon. Laju + betul = mata lebih!', 'Like Kahoot: questions on the projector, pupils answer on phones. Fast + correct = more points!')}</small></a>
        <a href="#/live?k=serigala&t=${t}" class="lv-kind ${kind === 'serigala' ? 'on' : ''}"><span>🐺</span><b>Serigala Nombor</b><small>${L('Misteri matematik! Peranan rahsia — jawab betul untuk guna kuasa & mengundi. Paling sesuai 6–30 pemain.', 'A maths mystery! Secret roles — answer correctly to use powers & vote. Best for 6–30 players.')}</small></a>
      </div>
      <details class="lv-notrec" ${kind === 'blackgate' ? 'open' : ''} ${teach ? '' : 'hidden'}><summary>⚠️ ${L('Senarai tidak digalakkan', 'Not recommended')}</summary>
        <p class="fine">${L('Permainan di bawah tiada unsur matematik dan bertema seram. Tidak digalakkan untuk pembelajaran — guna atas budi bicara cikgu sahaja.', 'The games below have no maths and a spooky theme. Not recommended for learning — use at the teacher\'s discretion only.')}</p>
        <div class="lv-kinds"><a href="#/live?k=blackgate&t=${t}" class="lv-kind bgk ${kind === 'blackgate' ? 'on' : ''}"><span>🌑</span><b>Blackgate <em class="lv-nr">${L('Tidak digalakkan', 'Not recommended')}</em></b><small>${L('Perintah Berkurung Sumpahan — permainan parti peranan rahsia di penjara berhantu. Tanpa soalan matematik. 4–30 pemain.', 'Curfew of the Cursed — a hidden-role party game in a haunted prison. No maths questions. 4–30 players.')}</small></a></div>
      </details>
      <form id="lvSetup" class="card lv-form">
        <input type="hidden" name="kind" value="${kind}">
        <label ${kind === 'blackgate' ? 'hidden' : ''}>${L('Tahun', 'Year')}<select name="t" onchange="location.hash='#/live?k=${kind}&t='+this.value">${[1, 2, 3, 4, 5, 6].map((y) => `<option value="${y}" ${y === t ? 'selected' : ''}>${L('Tahun', 'Year')} ${y}</option>`).join('')}</select></label>
        ${kind === 'blackgate' ? '' : `<fieldset class="lv-topics"><legend>${L('Topik', 'Topics')}</legend>${units.map((u) => `<label class="check"><input type="checkbox" name="u" value="${u.id}" checked> ${u.icon} ${esc(u.title)}</label>`).join('')}</fieldset>`}
        ${kind === 'blackgate' ? `<div class="lv-row"><label>${L('Masa malam', 'Night time')}<select name="dur">${[30, 40, 60, 90].map((n) => `<option value="${n}" ${n === 40 ? 'selected' : ''}>${n} ${L('saat', 'sec')}</option>`).join('')}</select></label>
        <label>${L('Masa undian', 'Vote time')}<select name="durV">${[30, 45, 60, 90].map((n) => `<option value="${n}" ${n === 60 ? 'selected' : ''}>${n} ${L('saat', 'sec')}</option>`).join('')}</select></label></div>
        <p class="fine">🌑 ${L('Versi mesra kanak-kanak: tiada siapa cedera — banduan "dibawa ke Sel Gelap" pada waktu malam atau "dikurung di Menara" oleh undian siang. Peranan dipilih automatik ikut bilangan pemain; skrin cikgu menjadi Overseer.', 'Kid-safe version: nobody gets hurt — prisoners are "taken into the Dark Cell" at night or "locked in the Tower" by the day vote. Roles are picked automatically for the number of players; the teacher\'s screen is the Overseer.')}</p>
        <label class="check bg-matopt"><input type="checkbox" name="mature" value="1" ${params.get('m') === '1' ? 'checked' : ''}> 🕯️ <b>${L('Mod Matang (Sekolah Menengah)', 'Mature Mode (Secondary School)')}</b> — ${L('gaya noir sinematik: fail sulit, sigil, kabus, lampu sorot, suara lebih dalam & muzik lebih gelap. Masih tanpa keganasan.', 'cinematic noir style: classified dossiers, sigils, fog, searchlights, a deeper voice & darker music. Still no violence.')}</label>
        <div class="actions-row"><button type="button" class="btn" data-lv="bgprint">🖨️ ${L('Cetak kad peranan', 'Print role cards')}</button></div>`
        : kind === 'quiz' ? `<div class="lv-row"><label>${L('Bilangan soalan', 'Questions')}<select name="n">${[5, 10, 15, 20].map((n) => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <label>${L('Masa setiap soalan', 'Time per question')}<select name="dur">${[10, 20, 30, 45, 60].map((n) => `<option value="${n}" ${n === 20 ? 'selected' : ''}>${n} ${L('saat', 'sec')}</option>`).join('')}</select></label></div>`
        : `<div class="lv-row"><label>${L('Masa menjawab (malam / undi)', 'Answer time (night / vote)')}<select name="dur">${[20, 30, 45, 60].map((n) => `<option value="${n}" ${n === 30 ? 'selected' : ''}>${n} ${L('saat', 'sec')}</option>`).join('')}</select></label></div>
        <p class="fine">🐺 ${L('Tiada pemain "mati" — yang ditidurkan atau ditangkap masih menjawab untuk mata pasukan. Cikgu bacakan cerita dari skrin.', 'Nobody is "killed" — sleeping or caught players keep answering for team points. The teacher reads the story from the screen.')}</p>`}
        <button class="btn primary big" type="submit">🚀 ${L('Cipta permainan', 'Create game')}</button><div class="err" id="lvErr"></div>
      </form>
      ${S.lvLast ? `<p class="fine center">${L('Permainan terakhir', 'Last game')}: <a href="#/live?pin=${S.lvLast}">PIN ${S.lvLast}</a></p>` : ''}
      <p class="fine center">📱 ${L('Murid buka', 'Pupils open')} <b>${esc(joinUrl())}</b> ${L('dan masukkan PIN. Tidak perlu akaun.', 'and enter the PIN. No account needed.')}</p></div>`;
  }
  const joinUrl = () => ((window.MM_CONFIG && window.MM_CONFIG.siteUrl) || location.origin + location.pathname).replace(/index\.html$/, '').replace(/\/?$/, '/') + '#/sertai';

  async function createGame(f) {
    const S = M().S, d = Object.fromEntries(new FormData(f)), t = +d.t, kind = d.kind;
    const ids = [...f.querySelectorAll('input[name=u]:checked')].map((x) => x.value);
    if (!ids.length && kind !== 'blackgate') throw new Error(L('Pilih sekurang-kurangnya satu topik.', 'Pick at least one topic.'));
    const db = live(), Sy = window.Sync;
    if (!Sy.user) throw new Error(L('Sila log masuk sebagai guru.', 'Please log in as a teacher.'));
    let pin = '', tries = 0;
    do { pin = String(100000 + Math.floor(Math.random() * 900000)); tries++; } while ((await gref(db, pin).get().catch(() => ({ exists: false }))).exists && tries < 6);
    const n = kind === 'quiz' ? +d.n : 0;
    const qs = kind === 'quiz' ? makeQs(t, ids, n) : [];
    const game = { host: Sy.user.uid, kind, tahun: t, units: ids, dur: +d.dur || 20, state: 'lobby', i: '', k: -1, n, round: 0, createdAt: Date.now(), lang: window.LANG() };
    if (kind === 'blackgate') {
      game.durN = +d.dur || 40; game.durV = +d.durV || 60; if (d.mature) game.mature = true;
      const a = Sy.acct || {}, now = Date.now(), own = Sy.isAdmin() || ((a.role === 'teacher') && Sy.plan && Sy.plan.premium) || !!a.pilot || (a.plan === 'premium' && (!a.planUntil || a.planUntil > now)) || (a.tempUntil > now);
      const via = own ? null : Sy.bgVia && Sy.bgVia(); if (via) Object.assign(game, via); // Premium through a teacher's class or a parent's family
    }
    await Promise.all([gref(db, pin).set(game), gref(db, pin).collection('secret').doc('key').set({ qs, roles: {} })]); // sent together; the server handles them in order
    S.lvLast = pin; try { localStorage.setItem('mm_lv_last', pin); } catch (e) { /* */ }
    location.hash = '#/live?pin=' + pin;
  }
  function makeQs(t, ids, n) {
    const out = [], seen = new Set(); let g = 0;
    while (out.length < n && g++ < n * 40) {
      const u = M().unitOf(t, ids[out.length % ids.length]); if (!u) continue;
      const q = M().genOne(t, u, 'nokbat', false);
      if (!q.choices || q.choices.length < 2 || q.choices.length > 4) continue;
      const key = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(key)) continue; seen.add(key);
      out.push({ html: q.q, choices: q.choices.map((c) => M().math(String(c))), ans: q.choices.indexOf(q.answer), topic: q.unitTitle });
    }
    return out;
  }

  function hostOpen(pin) {
    if (LV.h && LV.h.pin === pin) return;
    stopAll(LV.h);
    const db = live(), h = (LV.h = { pin, db, g: null, players: {}, answers: {}, key: null, unsub: [], roles: {} });
    h.unsub.push(gref(db, pin).onSnapshot((s) => { if (!s.exists) { h.g = { gone: true }; draw(); return; } h.g = s.data(); draw(); hostTick(); }, (e) => { h.err = e.message; draw(); }));
    h.seen = {};
    h.unsub.push(gref(db, pin).collection('players').onSnapshot((s) => { h.players = {}; s.forEach((d) => (h.players[d.id] = window.Sync.clean(d.data()))); const now = Date.now(); s.docChanges().forEach((c) => { if (c.type !== 'removed') h.seen[c.doc.id] = now; }); updLobby(); }));
    const hb = setInterval(() => { if (LV.h === h) updLobby(); }, 5000); h.unsub.push(() => clearInterval(hb)); // re-check who went offline
    gref(db, pin).collection('secret').doc('key').get().then((s) => { h.key = s.exists ? s.data() : { qs: [], roles: {} }; draw(); }).catch((e) => { h.err = e.message; draw(); });
  }
  function listenAnswers(key) {
    const h = LV.h; if (h.ansKey === key) return;
    if (h.ansOff) h.ansOff();
    h.ansKey = key; h.answers = {};
    h.ansOff = gref(h.db, h.pin).collection('answers').where('i', '==', key).onSnapshot((s) => { h.answers = {}; s.forEach((d) => (h.answers[d.data().uid] = d.data())); updCount(); });
    h.unsub.push(() => h.ansOff && h.ansOff());
  }
  function updLobby() {
    const h = LV.h; if (!h || !h.g) return;
    if (h.g.state === 'lobby') { const el = $('#lvPlayers'); if (el) { patch(el, playerChips(h.players, true)); const c = $('#lvPc'); if (c) c.textContent = Object.keys(h.players).length; const sb = $('#lvStartWrap'); if (sb) patch(sb, startBtn()); } else draw(); }
    else { updCount(); const pl = $('#lvPlist'); if (pl) patch(pl, playerChips(h.players, true)); }
  }
  // 🟢 online = this player's phone checked in during the last 20 s; ✅ = pressed "Ready". Demo players are always both.
  const ONLINE_MS = 20000;
  const isOn = (id) => isBot(id) || !!(LV.h && LV.h.seen && LV.h.seen[id] && Date.now() - LV.h.seen[id] < ONLINE_MS);
  const isReady = (id) => isBot(id) || !!(LV.h && LV.h.players[id] && LV.h.players[id].ready);
  const notReady = () => Object.keys(LV.h.players).filter((id) => !(isOn(id) && isReady(id)));
  const playerChips = (P, kick) => Object.entries(P).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).map(([id, p]) => `<span class="lv-chip ${p.status || ''} ${isOn(id) ? '' : 'off'}" data-k="c${esc(id)}" title="${isOn(id) ? L('Dalam talian', 'Online') : L('Luar talian', 'Offline')}">${isOn(id) ? '🟢' : '🔴'} ${avatar(id)} ${esc(p.name)}${LV.h && LV.h.g && LV.h.g.state === 'lobby' ? (isReady(id) ? ' ✅' : ' ⏳') : ''}${kick ? ` <button data-lv="kick" data-id="${esc(id)}" title="${L('Keluarkan', 'Remove')}">✕</button>` : ''}</span>`).join('') || `<p class="fine">${L('Menunggu pemain…', 'Waiting for players…')}</p>`;
  function startBtn() {
    const h = LV.h, n = Object.keys(h.players).length, wait = n ? notReady().length : 0;
    if (!n) return `<button class="btn primary big" disabled>⏳ ${L('Menunggu pemain…', 'Waiting for players…')}</button>`;
    if (wait) return `<button class="btn primary big" disabled>⏳ ${L(`Menunggu ${wait} pemain sedia`, `Waiting for ${wait} player(s) to be ready`)}</button><p class="fine">${L('Semua pemain mesti 🟢 dalam talian dan tekan ✅ Sedia. Keluarkan sesiapa yang tidak bersedia dengan ✕.', 'Every player must be 🟢 online and press ✅ Ready. Remove anyone who isn\'t with ✕.')}</p>`;
    return `<button class="btn primary big" data-lv="start">▶ ${L('Mula — semua sedia!', 'Start — everyone is ready!')}</button>`;
  }
  function activeIds() { const h = LV.h; return Object.keys(h.players); }
  function awakeIds() { const h = LV.h; return Object.keys(h.players).filter((id) => (h.players[id].status || 'awake') === 'awake'); }
  function updCount() {
    const h = LV.h; if (!h || !h.g) return;
    const el = $('#lvAns'); const humans = (h.g.kind === 'blackgate' ? activeIds().filter((id) => (h.players[id].status || 'awake') !== 'out') : activeIds()).filter((id) => !isBot(id)), got = Object.keys(h.answers).length;
    if (el) el.textContent = `${got}/${humans.length}`;
    if (['q', 'night', 'vote'].includes(h.g.state) && humans.length && got >= humans.length && !h.resolving) setTimeout(() => hostResolve(), 600);
  }
  function hostTick() {
    const h = LV.h, g = h.g; clearInterval(h.tick);
    if (!g || !['q', 'night', 'vote'].includes(g.state)) return;
    listenAnswers(g.i);
    const start = h.localStart && h.localKey === g.i ? h.localStart : (h.localStart = Date.now(), h.localKey = g.i, h.localStart);
    h.tick = setInterval(() => {
      const left = Math.max(0, Math.ceil(g.dur - (Date.now() - start) / 1000)); const el = $('#lvTime'); if (el) { el.textContent = left; el.classList.toggle('low', left <= 5); }
      if (left <= 0) { clearInterval(h.tick); hostResolve(); }
    }, 250);
    if (!activeIds().some((id) => !isBot(id) && (g.kind !== 'blackgate' || (h.players[id].status || 'awake') !== 'out'))) { clearTimeout(h.botT); h.botT = setTimeout(() => { if (h.g && h.g.i === g.i) hostResolve(); }, 5000); } // demo only: bots answer quickly
  }

  async function hostStart() {
    const h = LV.h, g = h.g, ids = activeIds();
    if (!ids.length) return M().toast(L('Belum ada pemain.', 'No players yet.'));
    if (notReady().length) return M().toast(L('Tunggu semua pemain dalam talian dan tekan Sedia, atau keluarkan mereka.', 'Wait until every player is online and Ready, or remove them.'));
    if (g.kind === 'quiz') return quizNext();
    if (g.kind === 'blackgate') return window.BG.start();
    if (ids.length < 4) return M().toast(L('Serigala Nombor perlukan sekurang-kurangnya 4 pemain (paling seronok 6+).', 'Number Wolf needs at least 4 players (best with 6+).'));
    // deal secret roles
    const sh = ids.slice().sort(() => Math.random() - 0.5), n = ids.length;
    const wolves = Math.max(1, Math.round(n / 5)), roles = {};
    sh.forEach((id, k) => { roles[id] = k < wolves ? 'serigala' : k === wolves ? 'bomoh' : k === wolves + 1 && n >= 6 ? 'penjaga' : 'penduduk'; });
    const b = h.db.batch(), base = gref(h.db, h.pin);
    const wolfNames = ids.filter((id) => roles[id] === 'serigala').map((id) => h.players[id].name);
    ids.forEach((id) => {
      b.set(base.collection('roles').doc(id), { role: roles[id], mates: roles[id] === 'serigala' ? wolfNames.filter((x) => x !== h.players[id].name) : [], seen: [] });
      b.update(base.collection('players').doc(id), { status: 'awake', ok: 0 });
    });
    b.set(base.collection('secret').doc('key'), { qs: [], roles, pts: { kampung: 0, serigala: 0 } }, { merge: true });
    b.update(base, { state: 'role', round: 1, wolves, count: n });
    await b.commit(); h.key = { ...(h.key || {}), roles, pts: { kampung: 0, serigala: 0 } };
    say(L('Kampung Nombor sedang tidur… Setiap orang, lihat peranan rahsia kamu di telefon. Jangan tunjuk kepada sesiapa!', 'The Number Village is asleep… Everyone, look at your secret role on your phone. Don\'t show anyone!'));
  }
  async function quizNext() {
    const h = LV.h, g = h.g, k = g.k + 1, q = h.key.qs[k];
    if (!q) return quizEnd();
    h.resolving = false;
    await gref(h.db, h.pin).update({ state: 'q', k, i: 'q' + k, q: { html: q.html, choices: q.choices, topic: q.topic || '' }, t0: firebase.firestore.FieldValue.serverTimestamp(), correct: null, counts: null });
    beep('tick');
  }
  async function phaseStart(kind) {
    const h = LV.h, g = h.g, r = g.round;
    const u = M().unitOf(g.tahun, g.units[Math.floor(Math.random() * g.units.length)]);
    let q = null; for (let t = 0; t < 40 && !q; t++) { const x = M().genOne(g.tahun, u, 'nokbat', false); if (x.choices && x.choices.length >= 2 && x.choices.length <= 4) q = x; }
    const ans = q.choices.indexOf(q.answer);
    h.resolving = false;
    await gref(h.db, h.pin).collection('secret').doc('key').set({ cur: { key: (kind === 'night' ? 'n' : 'v') + r, ans } }, { merge: true });
    h.key.cur = { key: (kind === 'night' ? 'n' : 'v') + r, ans };
    await gref(h.db, h.pin).update({ state: kind, i: (kind === 'night' ? 'n' : 'v') + r, q: { html: q.q, choices: q.choices.map((c) => M().math(String(c))), topic: q.unitTitle }, t0: firebase.firestore.FieldValue.serverTimestamp(), news: null });
    say(kind === 'night' ? L('Malam tiba. Semua tunduk dan jawab soalan di telefon. Yang ada kuasa, gunakan sekarang!', 'Night falls. Everyone, heads down and answer on your phone. If you have a power, use it now!') : L('Masa mengundi! Jawab betul supaya undian kamu dikira.', 'Time to vote! Answer correctly so your vote counts.'));
  }

  async function hostResolve() {
    const h = LV.h, g = h.g; if (!g || h.resolving) return; h.resolving = true; clearInterval(h.tick);
    try {
      // make sure we have every answer the server accepted
      const s = await gref(h.db, h.pin).collection('answers').where('i', '==', g.i).get(); h.answers = {}; s.forEach((d) => (h.answers[d.data().uid] = d.data()));
      if (g.kind === 'blackgate') { window.BG.bots(); await window.BG.resolve(); return; }
      botAnswers();
      if (g.state === 'q') await quizReveal(); else if (g.state === 'night') await nightResolve(); else if (g.state === 'vote') await voteResolve();
    } catch (e) { h.resolving = false; M().toast('⚠️ ' + esc(e.message)); }
  }
  const isBot = (id) => String(id).startsWith('bot_');
  // demo players: ~70% correct, random speed, random sensible targets
  function botAnswers() {
    const h = LV.h, g = h.g, R = (h.key && h.key.roles) || {};
    const ans = g.state === 'q' ? h.key.qs[g.k].ans : h.key.cur && h.key.cur.ans, nCh = (g.q && g.q.choices.length) || 4;
    const t0 = g.t0 && g.t0.toMillis ? g.t0.toMillis() : Date.now(), awake = awakeIds();
    activeIds().filter(isBot).forEach((id) => {
      const ok = Math.random() < 0.7, c = ok ? ans : (ans + 1 + Math.floor(Math.random() * (nCh - 1))) % nCh, ms = t0 + 1500 + Math.random() * g.dur * 700;
      let pool = awake.filter((x) => x !== id);
      if (g.state === 'night' && R[id] === 'serigala') pool = pool.filter((x) => R[x] !== 'serigala');
      if (g.state === 'night' && R[id] === 'penjaga') pool = awake;
      h.answers[id] = { uid: id, i: g.i, c, at: { toMillis: () => ms }, target: pool.length ? pool[Math.floor(Math.random() * pool.length)] : '' };
    });
  }
  async function addBots() {
    const h = LV.h, base = gref(h.db, h.pin), b = h.db.batch();
    const NM = ['Robo', 'Bit', 'Kiko', 'Zuzu', 'Pixel', 'Nano', 'Tobi', 'Miko', 'Bolt', 'Gigi', 'Rara', 'Dodo', 'Lulu', 'Jojo', 'Momo', 'Yuyu'];
    const have = new Set(Object.values(h.players).map((p) => p.name));
    let k = 0; for (const n of NM) { if (k >= 5) break; const name = n; if (have.has(name)) continue; b.set(base.collection('players').doc('bot_' + Math.random().toString(36).slice(2, 9)), { name, score: 0, at: Date.now() + k, ok: 0, streak: 0, status: 'awake' }); k++; }
    if (!k) return M().toast(L('Cukup pemain demo.', 'Enough demo players.'));
    await b.commit();
  }
  async function quizReveal() {
    const h = LV.h, g = h.g, q = h.key.qs[g.k], dur = g.dur * 1000, t0 = g.t0 && g.t0.toMillis ? g.t0.toMillis() : Date.now() - dur;
    const counts = q.choices.map(() => 0), b = h.db.batch(), base = gref(h.db, h.pin);
    activeIds().forEach((id) => {
      const a = h.answers[id], p = h.players[id] || {};
      if (a && a.c >= 0 && a.c < counts.length) counts[a.c]++;
      const ok = !!a && a.c === q.ans;
      const el = a && a.at && a.at.toMillis ? Math.max(0, a.at.toMillis() - t0) : dur;
      const streak = ok ? (p.streak || 0) + 1 : 0;
      const pts = ok ? Math.round(1000 * (1 - Math.min(1, el / dur) / 2)) + Math.min(streak - 1, 5) * 50 : 0;
      b.update(base.collection('players').doc(id), { score: (p.score || 0) + pts, streak, ok: (p.ok || 0) + (ok ? 1 : 0), last: { k: g.k, ok, pts, none: !a } });
    });
    b.update(base, { state: 'reveal', correct: q.ans, counts });
    await b.commit(); beep('correct');
  }
  async function quizEnd() {
    const h = LV.h;
    await gref(h.db, h.pin).update({ state: 'end', i: '' });
    say(L('Tahniah semua! Inilah juara kita!', 'Well done everyone! Here are our champions!'));
  }
  const ranked = () => Object.entries(LV.h.players).sort((a, b) => (b[1].score || 0) - (a[1].score || 0));

  async function nightResolve() {
    const h = LV.h, g = h.g, R = h.key.roles || {}, ans = h.key.cur.ans, base = gref(h.db, h.pin), b = h.db.batch();
    const pts = h.key.pts || { kampung: 0, serigala: 0 }, wolfVotes = {}; let protect = null, peek = null, peekBy = null;
    Object.entries(h.answers).forEach(([id, a]) => {
      const ok = a.c === ans, p = h.players[id]; if (!p) return;
      if (ok) { pts[ROLES[R[id]] ? ROLES[R[id]].team : 'kampung'] += 100; b.update(base.collection('players').doc(id), { ok: (p.ok || 0) + 1 }); }
      if (!ok || (p.status || 'awake') !== 'awake' || !a.target || !h.players[a.target]) return;
      if (R[id] === 'serigala' && R[a.target] !== 'serigala') wolfVotes[a.target] = (wolfVotes[a.target] || 0) + 1;
      if (R[id] === 'penjaga') protect = a.target;
      if (R[id] === 'bomoh') { peek = a.target; peekBy = id; }
    });
    const top = Object.entries(wolfVotes).sort((x, y) => y[1] - x[1]); let victim = null;
    if (top.length) { const best = top.filter((x) => x[1] === top[0][1]); victim = best[Math.floor(Math.random() * best.length)][0]; }
    if (victim && (h.players[victim].status || 'awake') !== 'awake') victim = null;
    const saved = !!victim && victim === protect;
    if (victim && !saved) b.update(base.collection('players').doc(victim), { status: 'tidur' });
    if (peek && peekBy) b.update(base.collection('roles').doc(peekBy), { seen: firebase.firestore.FieldValue.arrayUnion(`${h.players[peek].name}|${R[peek] === 'serigala' ? 1 : 0}|${g.round}`) });
    b.set(base.collection('secret').doc('key'), { pts }, { merge: true }); h.key.pts = pts;
    const news = { slept: victim && !saved ? h.players[victim].name : null, saved, noWolf: !top.length };
    b.update(base, { state: 'day', news });
    await b.commit();
    say(news.slept ? L(`Pagi tiba! Malangnya ${news.slept} telah ditidurkan oleh Serigala Nombor.`, `Morning! Sadly, ${news.slept} was put to sleep by the Number Wolf.`) : saved ? L('Pagi tiba! Serigala cuba menyerang, tetapi Penjaga telah melindungi mangsanya!', 'Morning! The Wolf attacked, but the Guardian protected the target!') : L('Pagi tiba! Serigala tersalah kira — semua orang selamat!', 'Morning! The Wolf miscounted — everyone is safe!'));
    setTimeout(() => checkWin(), 300);
  }
  async function voteResolve() {
    const h = LV.h, g = h.g, R = h.key.roles || {}, ans = h.key.cur.ans, base = gref(h.db, h.pin), b = h.db.batch();
    const pts = h.key.pts || { kampung: 0, serigala: 0 }, tally = {};
    Object.entries(h.answers).forEach(([id, a]) => {
      const ok = a.c === ans, p = h.players[id]; if (!p) return;
      if (ok) { pts[ROLES[R[id]] ? ROLES[R[id]].team : 'kampung'] += 100; b.update(base.collection('players').doc(id), { ok: (p.ok || 0) + 1 }); }
      if (ok && (p.status || 'awake') === 'awake' && a.target && h.players[a.target] && (h.players[a.target].status || 'awake') === 'awake') tally[a.target] = (tally[a.target] || 0) + 1;
    });
    const top = Object.entries(tally).sort((x, y) => y[1] - x[1]);
    const caught = top.length && (top.length === 1 || top[0][1] > top[1][1]) ? top[0][0] : null;
    if (caught) b.update(base.collection('players').doc(caught), { status: 'tangkap', role: R[caught] });
    b.set(base.collection('secret').doc('key'), { pts }, { merge: true }); h.key.pts = pts;
    b.update(base, { state: 'verdict', caught: caught ? { name: h.players[caught].name, role: R[caught], id: caught } : null, tally: top.map(([id, n]) => ({ name: h.players[id].name, n })) });
    await b.commit();
    say(caught ? (R[caught] === 'serigala' ? L(`${h.players[caught].name} ditangkap… dan memang Serigala Nombor! Hebat!`, `${h.players[caught].name} is caught… and really is a Number Wolf! Great job!`) : L(`${h.players[caught].name} ditangkap… tetapi bukan Serigala! Alamak!`, `${h.players[caught].name} is caught… but is not a Wolf! Oh no!`)) : L('Undian seri atau tiada undian betul. Tiada siapa ditangkap.', 'A tie, or no correct votes. Nobody is caught.'));
    setTimeout(() => checkWin(), 300);
  }
  async function checkWin() {
    const h = LV.h, R = h.key.roles || {}, aw = awakeIds();
    const wolves = aw.filter((id) => R[id] === 'serigala').length, others = aw.length - wolves;
    let win = null; if (!wolves) win = 'kampung'; else if (wolves >= others) win = 'serigala';
    if (!win) return;
    const ranks = Object.entries(h.players).sort((a, b) => (b[1].ok || 0) - (a[1].ok || 0));
    await gref(h.db, h.pin).update({ state: 'end', i: '', win, reveal: Object.entries(h.players).map(([id, p]) => ({ name: p.name, role: R[id], status: p.status || 'awake' })), pts: h.key.pts || {}, mvp: ranks.length ? { name: ranks[0][1].name, ok: ranks[0][1].ok || 0 } : null });
    say(win === 'kampung' ? L('Semua Serigala Nombor telah ditangkap! Kampung menang!', 'All the Number Wolves are caught! The Village wins!') : L('Serigala Nombor menguasai kampung! Serigala menang!', 'The Number Wolves took over the village! The Wolves win!'));
  }
  async function nextRound() { const h = LV.h; await gref(h.db, h.pin).update({ round: h.g.round + 1 }); h.g.round++; return phaseStart('night'); }

  function hostView(params) {
    const S = M().S;
    const pin = params.get('pin');
    if (!pin) return hostSetup(params);
    hostOpen(pin);
    const h = LV.h, g = h.g, g0 = g && !g.gone ? g : null;
    const teachH = window.Sync.isAdmin() || (window.Sync.acct && window.Sync.acct.role) === 'teacher', BG0 = g && g.kind === 'blackgate';
    const meP = LV.p && LV.p.pin === pin && LV.p.me ? LV.p : null; // the host is also playing on this device
    const top = `<div class="lv-bar"><a class="btn ghost sm" href="${teachH ? '#/live' : '#/'}" data-lv="leave">✕ ${L('Tutup', 'Close')}</a><span class="lv-pinsm">PIN <b>${pin}</b></span><button class="btn ghost sm" data-lv="mute">${LV.mute ? '🔇' : '🔊'}</button><button class="btn ghost sm" data-lv="fs">⛶</button>${g0 && g0.state !== 'lobby' ? `<button class="btn ghost sm" data-lv="plist">👥 ${Object.keys(LV.h.players).length}</button>` : ''}</div>${g0 && g0.state !== 'lobby' && LV.h.showP ? `<div class="lv-plist"><b>👥 ${L('Pemain — tekan ✕ untuk keluarkan', 'Players — tap ✕ to remove')}</b><div id="lvPlist" class="lv-chips">${playerChips(LV.h.players, true)}</div></div>` : ''}`;
    if (h.err) return `<div class="lv-stage">${top}<div class="notice">⚠️ ${esc(h.err)}</div></div>`;
    if (!g || !h.key) return `<div class="lv-stage">${top}<p class="fine center">${L('Memuatkan…', 'Loading…')}</p></div>`;
    if (g.gone) return `<div class="lv-stage">${top}<p class="center">${L('Permainan ini sudah tiada.', 'This game no longer exists.')}</p></div>`;
    const W = g.kind === 'serigala', BGk = g.kind === 'blackgate', np = activeIds().length;
    let body = '';
    if (g.state === 'lobby') {
      body = `<div class="lv-lobby"><div class="lv-join"><small>${L('Sertai di', 'Join at')}</small><b>${esc(joinUrl().replace(/^https?:\/\//, ''))}</b><small>${L('PIN permainan', 'Game PIN')}</small><div class="lv-pin">${pin.slice(0, 3)} ${pin.slice(3)}</div><div id="lvQr" class="lv-qr"></div></div>
        <div class="lv-who"><h3>${BGk ? '🌑 Blackgate' : W ? '🐺 Serigala Nombor · ' + lvl(g) : '⚡ ' + L('Kuiz Langsung', 'Live Quiz') + ' · ' + lvl(g)}${W || BGk ? '' : ` · ${g.n} ${L('soalan', 'questions')}`}</h3><p><b id="lvPc">${np}</b> ${L('pemain', 'players')}</p><div id="lvPlayers" class="lv-chips">${playerChips(h.players, true)}</div>
        ${BGk ? (meP ? `<p class="lv-hpme">🎮 ${L('Kamu juga bermain sebagai', 'You are playing too as')} <b>${esc(meP.me.name)}</b> — ${L('kad dan butang undi kamu muncul terus di skrin ini.', 'your card and vote buttons appear right on this screen.')}</p>` : `<div class="lv-hpjoin"><input id="lvHpName" maxlength="16" value="${esc((() => { try { return localStorage.getItem('mm_lv_name') || ''; } catch (e) { return ''; } })() || String((window.Sync.acct && window.Sync.acct.name) || '').trim().split(/\s+/).slice(0, 2).join(' ').slice(0, 16))}" placeholder="${L('Nama panggilan', 'Nickname')}"><button class="btn primary" data-lv="hostjoin">🎮 ${L('Saya pun nak main', 'I want to play too')}</button><small>${L('Tak perlu jadi moderator — skrin ini bercerita sendiri dan menyimpan rahsia. Kad kamu disembunyikan sehingga kamu tekan 🃏.', 'No need to be the moderator — this screen narrates by itself and keeps every secret. Your card stays hidden until you tap 🃏.')}</small></div>`) : ''}
        <div id="lvStartWrap">${startBtn()}</div><div class="actions-row"><button class="btn" data-lv="bots">🤖 +5 ${L('pemain demo', 'demo players')}</button></div>
        <p class="fine">🤖 ${L('Pemain demo menjawab sendiri — untuk cikgu mencuba permainan tanpa murid. Buang dengan ✕.', 'Demo players answer by themselves — for teachers to try a game without pupils. Remove with ✕.')}</p></div></div>`;
      setTimeout(qr, 0);
    } else if (g.state === 'q') {
      body = `<div class="lv-qhead"><span>${L('Soalan', 'Question')} ${g.k + 1}/${g.n}</span><span class="lv-time" id="lvTime">${g.dur}</span><span>📨 <b id="lvAns">${Object.keys(h.answers).length}/${np}</b></span></div>
        <div class="lv-q">${g.q.html}</div>${choicesHtml(g.q.choices)}<div class="center"><button class="btn" data-lv="skip">⏭ ${L('Tamat masa sekarang', 'End time now')}</button></div>`;
    } else if (g.state === 'reveal') {
      const max = Math.max(1, ...g.counts);
      body = `<div class="lv-qhead"><span>${L('Soalan', 'Question')} ${g.k + 1}/${g.n}</span></div><div class="lv-q sm">${g.q.html}</div>
        <div class="lv-bars">${g.q.choices.map((c, j) => `<div class="lv-barc ${SHAPES[j][1]} ${j === g.correct ? 'ok' : 'no'}"><div class="lv-barf" style="height:${Math.round((g.counts[j] / max) * 100)}%"></div><b>${g.counts[j]}</b><span>${SHAPES[j][0]} ${j === g.correct ? '✔' : ''}</span></div>`).join('')}</div>
        <div class="lv-ansok">✅ ${SHAPES[g.correct][0]} ${g.q.choices[g.correct]}</div>
        <div class="center"><button class="btn primary big" data-lv="board">🏆 ${L('Papan markah', 'Scoreboard')}</button></div>`;
    } else if (g.state === 'board') {
      body = `<h2 class="center">🏆 ${L('Papan Markah', 'Scoreboard')}</h2><ol class="lv-board">${ranked().slice(0, 5).map(([id, p]) => `<li><span>${avatar(id)} ${esc(p.name)}</span><b>${p.score || 0}</b>${(p.streak || 0) >= 3 ? `<i>🔥${p.streak}</i>` : ''}</li>`).join('')}</ol>
        <div class="center"><button class="btn primary big" data-lv="next">${g.k + 1 >= g.n ? '🎉 ' + L('Keputusan akhir', 'Final results') : '▶ ' + L('Soalan seterusnya', 'Next question')}</button></div>`;
    } else if (BGk && g.state !== 'lobby') { body = window.BG.hostBody(g, h);
    } else if (g.state === 'end' && !W) {
      const r = ranked(), pod = [r[1], r[0], r[2]];
      body = `<h2 class="center">🎉 ${L('Juara Kuiz!', 'Quiz Champions!')}</h2><div class="lv-podium">${pod.map((x, j) => x ? `<div class="lv-pod p${[2, 1, 3][j]}"><div class="lv-av">${avatar(x[0])}</div><b>${esc(x[1].name)}</b><small>${x[1].score || 0} ${L('mata', 'pts')} · ${x[1].ok || 0}✅</small><div class="lv-step">${['🥈', '🥇', '🥉'][j]}</div></div>` : '<div></div>').join('')}</div>
        <ol class="lv-board sm" start="4">${r.slice(3, 10).map(([id, p]) => `<li><span>${avatar(id)} ${esc(p.name)}</span><b>${p.score || 0}</b></li>`).join('')}</ol>
        <div class="actions-row center"><button class="btn primary" data-lv="cert">🏅 ${L('Sijil juara (AI)', 'Champion certificates (AI)')}</button><button class="btn" data-lv="again">🔁 ${L('Main lagi', 'Play again')}</button></div>`;
      if (!h.confetti) { h.confetti = 1; M().confetti(); }
    } else if (W) body = wolfHost(g, h);
    if (BGk && meP && g.state !== 'lobby' && window.BG.autoRun) window.BG.autoRun(g, h);
    // Host is playing too: ONE screen — their own phone view (card, targets, vote), with the few host buttons in a strip under it. No switching.
    let ov = '';
    if (BGk && meP && g.state !== 'lobby' && g.state !== 'end') {
      const t = document.createElement('template'); t.innerHTML = body;
      const ctl = [...t.content.querySelectorAll('.bg-go,[data-lv="skip"],#bgClock')].map((el) => (el.id === 'bgClock' ? `<span class="lv-hpclk">💬 ${el.outerHTML}</span>` : el.outerHTML.replace(/\bbig\b/g, ''))).join('');
      ov = `<div class="lv-hpov">${playerView(new URLSearchParams('pin=' + pin))}${ctl ? `<div class="lv-hpctl"><small>👑 ${L('Hos', 'Host')}</small>${ctl}</div>` : ''}</div>`;
    }
    return `<div class="lv-stage ${BGk ? 'bg ' + (g.mature ? 'mature ' : '') + (g.state === 'lobby' ? 'lobby' : '') : W ? 'wolf ' + (g.state === 'night' || g.state === 'role' ? 'dark' : '') : ''} ${ov ? 'hpon' : ''}">${top}${ov || body}</div>`;
  }
  const choicesHtml = (ch, act) => `<div class="lv-choices">${ch.map((c, j) => `<${act ? `button data-lv="${act}" data-c="${j}"` : 'div'} class="lv-ch ${SHAPES[j][1]}"><span>${SHAPES[j][0]}</span><b>${c}</b></${act ? 'button' : 'div'}>`).join('')}</div>`;

  function wolfHost(g, h) {
    const P = h.players, list = Object.entries(P);
    const people = `<div class="lv-chips">${list.map(([id, p]) => `<span class="lv-chip ${p.status || 'awake'}">${(p.status || 'awake') === 'awake' ? avatar(id) : p.status === 'tidur' ? '😴' : '🔒'} ${esc(p.name)}${p.status === 'tangkap' && p.role ? ` · ${roleName(p.role)}` : ''}</span>`).join('')}</div>`;
    if (g.state === 'role') return `<div class="lv-story"><div class="lv-moon">🌙</div><h2>${L('Selamat datang ke Kampung Nombor', 'Welcome to Number Village')}</h2>
      <p>${L(`Di kampung ini ada <b>${g.wolves}</b> Serigala Nombor yang menyamar sebagai penduduk. Mereka suka menidurkan orang kampung pada waktu malam! Tok Nujum boleh mengintai, Penjaga boleh melindungi, dan semua penduduk mesti mencari Serigala pada waktu siang.`, `In this village, <b>${g.wolves}</b> Number Wolves are disguised as villagers. They love putting villagers to sleep at night! The Seer can peek, the Guardian can protect, and everyone must find the Wolves during the day.`)}</p>
      <p class="fine">📱 ${L('Semua: tekan kad di telefon untuk lihat peranan rahsia. Jangan tunjuk!', 'Everyone: tap the card on your phone to see your secret role. Don\'t show it!')}</p>${people}
      <button class="btn primary big" data-lv="night">🌙 ${L('Mula malam pertama', 'Start the first night')}</button></div>`;
    if (g.state === 'night' || g.state === 'vote') return `<div class="lv-qhead"><span>${g.state === 'night' ? `🌙 ${L('Malam', 'Night')} ${g.round}` : `🗳️ ${L('Undian hari', 'Day vote')} ${g.round}`}</span><span class="lv-time" id="lvTime">${g.dur}</span><span>📨 <b id="lvAns">${Object.keys(h.answers).length}/${list.length}</b></span></div>
      <p class="center lv-say">${g.state === 'night' ? L('Semua tunduk 🙈 — jawab di telefon. Yang ada kuasa: jawab betul, kemudian pilih sasaran.', 'Heads down 🙈 — answer on your phone. Powers: answer correctly, then choose a target.') : L('Jawab betul supaya undian kamu dikira, kemudian pilih siapa yang kamu syaki!', 'Answer correctly so your vote counts, then choose who you suspect!')}</p>
      <div class="lv-q">${g.q.html}</div>${choicesHtml(g.q.choices)}<div class="center"><button class="btn" data-lv="skip">⏭ ${L('Tamat masa sekarang', 'End time now')}</button></div>`;
    if (g.state === 'day') { const n = g.news || {}; return `<div class="lv-story"><div class="lv-moon">☀️</div><h2>${L('Pagi', 'Morning')} ${g.round}</h2>
      <p class="lv-news">${n.slept ? `😴 <b>${esc(n.slept)}</b> ${L('telah ditidurkan oleh Serigala Nombor!', 'was put to sleep by the Number Wolf!')}` : n.saved ? `🛡️ ${L('Serigala menyerang, tetapi <b>Penjaga</b> melindungi mangsanya!', 'The Wolf attacked, but the <b>Guardian</b> protected the target!')}` : `🎉 ${L('Serigala tersalah kira — semua orang selamat!', 'The Wolf miscounted — everyone is safe!')}`}</p>
      <p>💬 ${L('Bincang 1–2 minit: siapa yang kamu syaki? Kenapa?', 'Discuss for 1–2 minutes: who do you suspect? Why?')}</p>${people}<button class="btn primary big" data-lv="vote">🗳️ ${L('Mula undian', 'Start the vote')}</button></div>`; }
    if (g.state === 'verdict') { const c = g.caught; return `<div class="lv-story"><div class="lv-moon">⚖️</div><h2>${L('Keputusan undian', 'Vote result')}</h2>
      ${g.tally && g.tally.length ? `<div class="lv-tally">${g.tally.map((t) => `<span>${esc(t.name)} <b>${t.n}</b></span>`).join('')}</div>` : ''}
      <p class="lv-news">${c ? `🔒 <b>${esc(c.name)}</b> ${L('ditangkap…', 'is caught…')} ${c.role === 'serigala' ? `<span class="big">🐺 ${L('memang SERIGALA!', 'really a WOLF!')}</span>` : `<span class="big">${roleName(c.role)} — ${L('bukan serigala!', 'not a wolf!')}</span>`}` : `🤝 ${L('Seri / tiada undian betul — tiada siapa ditangkap.', 'Tie / no correct votes — nobody is caught.')}`}</p>
      ${people}<button class="btn primary big" data-lv="round">🌙 ${L('Malam seterusnya', 'Next night')}</button></div>`; }
    if (g.state === 'end') { if (!h.confetti) { h.confetti = 1; M().confetti(); } const pts = g.pts || {}; return `<div class="lv-story"><div class="lv-moon">${g.win === 'kampung' ? '🏡' : '🐺'}</div><h2>${g.win === 'kampung' ? L('Kampung menang!', 'The Village wins!') : L('Serigala menang!', 'The Wolves win!')}</h2>
      <p>${L('Mata pasukan', 'Team points')}: 🏡 <b>${pts.kampung || 0}</b> · 🐺 <b>${pts.serigala || 0}</b>${g.mvp ? ` · ⭐ MVP: <b>${esc(g.mvp.name)}</b> (${g.mvp.ok} ✅)` : ''}</p>
      <div class="lv-reveal">${(g.reveal || []).map((x) => `<span class="lv-chip">${roleName(x.role)} · <b>${esc(x.name)}</b>${x.status !== 'awake' ? (x.status === 'tidur' ? ' 😴' : ' 🔒') : ''}</span>`).join('')}</div>
      <div class="actions-row center"><button class="btn primary" data-lv="cert">🏅 ${L('Sijil (AI)', 'Certificates (AI)')}</button><button class="btn" data-lv="again">🔁 ${L('Main lagi', 'Play again')}</button></div></div>`; }
    return '';
  }
  function qr() {
    const el = $('#lvQr'); if (!el || el.dataset.done) return; el.dataset.done = 1;
    const make = () => { try { el.innerHTML = ''; new window.QRCode(el, { text: joinUrl() + '?pin=' + LV.h.pin, width: 150, height: 150, correctLevel: window.QRCode.CorrectLevel.M }); } catch (e) { /* */ } };
    if (window.QRCode) return make();
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.onload = make; document.head.appendChild(s);
  }

  // ---- certificates written by AI (no names are sent; names are added on this device) ----
  async function certs() {
    const h = LV.h, g = h.g, W = g.kind === 'serigala', S = M().S;
    if (!(window.Sync.plan && window.Sync.plan.premium)) { location.hash = '#/premium?f=print'; return; }
    const list = W ? Object.entries(h.players).sort((a, b) => (b[1].ok || 0) - (a[1].ok || 0)).slice(0, 3) : ranked().slice(0, 3);
    M().toast('🤖 ' + L('AI sedang menulis sijil…', 'AI is writing the certificates…'));
    const topic = g.unitNames ? g.unitNames.join(', ') : (g.units || []).map((id) => { const u = M().unitOf(g.tahun, id); return u ? u.title : id; }).join(', ');
    const en = window.LANG() === 'en';
    const prompt = `You write short, warm award texts for ${g.form ? 'secondary-school (Form ' + g.form + ', Malaysian KSSM)' : 'primary-school (Year ' + g.tahun + ')'} maths certificates in ${en ? 'English' : 'Bahasa Melayu'}. Game: ${W ? 'a classroom maths mystery game (Number Wolf)' : 'a live classroom maths quiz'}. Topics: ${topic}. For places 1, 2 and 3 ${list.map((x, j) => `(place ${j + 1}: ${W ? (x[1].ok || 0) + ' correct answers' : (x[1].score || 0) + ' points, ' + (x[1].ok || 0) + ' correct'})`).join(' ')}, return JSON array of 3 objects: {"title": a fun award title of max 4 words, "msg": one encouraging sentence, max 22 words, no names}. JSON only.`;
    const ai = (await window.Sync.aiText(prompt, true)) || [];
    const fb = [[L('Juara Matematik', 'Maths Champion'), L('Kepantasan dan ketepatanmu luar biasa. Teruskan berlatih dan capai bintang!', 'Your speed and accuracy were amazing. Keep practising and reach for the stars!')], [L('Bintang Nombor', 'Number Star'), L('Kamu berfikir dengan cermat dan menjawab dengan yakin. Syabas!', 'You thought carefully and answered with confidence. Well done!')], [L('Wira Kira-Kira', 'Counting Hero'), L('Usahamu cemerlang hari ini. Terus berani mencuba!', 'Your effort was excellent today. Keep trying bravely!')]];
    const date = new Date().toLocaleDateString(en ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
    const school = (window.MM_CONFIG && window.MM_CONFIG.schoolName) || '';
    const html = list.map((x, j) => { const a = ai[j] || {}; return `<div class="lvcert r${j + 1}"><div class="lvc-in"><div class="lvc-medal">${['🥇', '🥈', '🥉'][j]}</div><div class="lvc-k">${L('Sijil Penghargaan', 'Certificate of Achievement')}</div>
      <div class="lvc-t">${esc(a.title || fb[j][0])}</div><div class="lvc-n">${esc(x[1].name)}</div><p class="lvc-m">${esc(a.msg || fb[j][1])}</p>
      <div class="lvc-d">${W ? 'Serigala Nombor' : L('Kuiz Langsung', 'Live Quiz')} · ${lvl(g)} · ${L(['Tempat pertama', 'Tempat kedua', 'Tempat ketiga'][j], ['First place', 'Second place', 'Third place'][j])}${W ? '' : ` · ${x[1].score || 0} ${L('mata', 'pts')}`}</div>
      <div class="lvc-f"><span>${esc(date)}</span><span>${school ? esc(school) + ' · ' : ''}MateMagik</span><span class="lvc-sig">${L('Tandatangan guru', 'Teacher signature')}</span></div></div></div>`; }).join('');
    let el = $('#print'); if (!el) { el = document.createElement('div'); el.id = 'print'; document.body.appendChild(el); }
    el.innerHTML = `<div class="lvcerts">${html}</div>`;
    if (window.AndroidBridge) { window.AndroidBridge.print('Sijil-MateMagik'); return; }
    document.body.classList.add('printing'); setTimeout(() => { try { window.print(); } catch (e) { /* */ } setTimeout(() => document.body.classList.remove('printing'), 400); }, 300);
  }

  // ================= PLAYER (phone) =================
  function playerOpen(pin) {
    if (LV.p && LV.p.pin === pin) return;
    stopAll(LV.p);
    LV.p = { pin, g: null, me: null, role: null, unsub: [], pick: null, sent: {} };
  }
  async function playerJoin(f) {
    const d = Object.fromEntries(new FormData(f)); const pin = String(d.pin || '').replace(/\D/g, ''); const name = String(d.name || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (pin.length !== 6) throw new Error(L('PIN mesti 6 digit.', 'The PIN must be 6 digits.'));
    if (!name) throw new Error(L('Tulis nama panggilan.', 'Write a nickname.'));
    const lv = await window.Sync.liveApp(); const ref = gref(lv.db, pin);
    const g = await ref.get().catch(() => null);
    if (!g || !g.exists) throw new Error(L('PIN tidak dijumpai. Semak semula.', 'PIN not found. Please check.'));
    const who = g.data().kind === 'blackgate' && window.Sync.bgBlock ? window.Sync.bgBlock() : '';
    if (who) throw new Error('🔒 ' + L(`Blackgate telah disekat oleh ${who === 'teacher' ? 'cikgu' : 'ibu bapa'} kamu.`, `Blackgate has been blocked by your ${who === 'teacher' ? 'teacher' : 'parent'}.`));
    const me = await ref.collection('players').doc(lv.uid).get();
    if (!me.exists) {
      if (g.data().state !== 'lobby') throw new Error(L('Permainan sudah bermula. Tunggu pusingan seterusnya.', 'The game has already started. Wait for the next round.'));
      const taken = (await ref.collection('players').get()).docs.some((x) => x.data().name.toLowerCase() === name.toLowerCase());
      if (taken) throw new Error(L('Nama itu sudah digunakan. Cuba nama lain.', 'That name is taken. Try another.'));
      await ref.collection('players').doc(lv.uid).set({ name, score: 0, at: Date.now(), ok: 0, streak: 0, status: 'awake' });
    }
    try { localStorage.setItem('mm_lv_name', name); localStorage.setItem('mm_lv_pin', pin); } catch (e) { /* */ }
    location.hash = '#/sertai?pin=' + pin;
    playerListen(pin);
  }
  async function hostJoin() {
    const h = LV.h, i = document.getElementById('lvHpName'), name = String((i && i.value) || '').trim().replace(/\s+/g, ' ').slice(0, 16);
    if (!h || !h.pin) return; if (!name) throw new Error(L('Tulis nama panggilan.', 'Write a nickname.'));
    if (Object.values(h.players || {}).some((x) => String(x.name).toLowerCase() === name.toLowerCase())) throw new Error(L('Nama itu sudah digunakan. Cuba nama lain.', 'That name is taken. Try another.'));
    const lv = await window.Sync.liveApp(), ref = gref(lv.db, h.pin);
    await ref.collection('players').doc(lv.uid).set({ name, score: 0, at: Date.now(), ok: 0, streak: 0, status: 'awake' });
    try { localStorage.setItem('mm_lv_name', name); } catch (e) { /* */ }
    if (LV.p && LV.p.pin !== h.pin) { stopAll(LV.p); LV.p = null; }
    LV.p = null; await playerListen(h.pin); LV.p.ready = true; setTimeout(pBeat, 1500); draw();
  }
  async function playerListen(pin) {
    playerOpen(pin); const p = LV.p; if (p.uid || p.starting) return; p.starting = true;
    const lv = await window.Sync.liveApp(); p.uid = lv.uid; p.db = lv.db; const ref = gref(lv.db, pin);
    p.unsub.push(ref.onSnapshot((s) => { const old = p.g; p.g = s.exists ? window.Sync.tidy(s.data()) : { gone: true }; if (!old || old.i !== p.g.i || old.state !== p.g.state) { if (p.g.kind === 'blackgate' && window.BG && old && old.state !== p.g.state) window.BG.cue(p.g); p.pick = null; p.bg = {}; p.localStart = Date.now(); if (['q', 'night', 'vote'].includes(p.g.state)) beep('tick'); } draw(); playerTick(); }, () => { p.g = { gone: true }; draw(); }));
    p.unsub.push(ref.collection('players').doc(lv.uid).onSnapshot((s) => { const first = !p.me && s.exists, strip = (o) => { if (!o) return ''; const { hb, ...rest } = o; return JSON.stringify(rest); }, nx = s.exists ? s.data() : null, same = !first && strip(p.me) === strip(nx); p.me = nx; if (first) setTimeout(pBeat, 0); if (!s.exists && p.g && !p.g.gone) p.kicked = true; if (!same || !s.exists) draw(); }));
    p.unsub.push(ref.collection('players').onSnapshot((s) => { const inti = () => JSON.stringify(Object.entries(p.all || {}).map(([id, { hb, ...x }]) => [id, x])), lama = inti(); p.all = {}; s.forEach((d) => (p.all[d.id] = window.Sync.clean(d.data()))); if (p.g && p.g.state === 'lobby' && inti() !== lama) draw(); })); // the 8-second 'hb' heartbeat of each player is not a change to draw
    p.unsub.push(ref.collection('roles').doc(lv.uid).onSnapshot((s) => { p.role = s.exists ? s.data() : null; draw(); }, () => {}));
    // heartbeat: tells the teacher's screen this phone is still online (every 8 s)
    pBeat(); const hb = setInterval(() => { if (LV.p === p) pBeat(); }, 8000); p.unsub.push(() => clearInterval(hb));
  }
  async function pBeat() {
    const p = LV.p; if (!p || !p.db || !p.me) return;
    try { await gref(p.db, p.pin).collection('players').doc(p.uid).update({ hb: Date.now(), ready: !!p.ready }); if (p.rdErr) { p.rdErr = ''; draw(); } }
    catch (e) { if (/permission/i.test(e.message || '') && !p.rdErr) { p.rdErr = L('Butang Sedia belum aktif — admin perlu Publish peraturan Firestore terkini.', 'The Ready button is not active yet — the admin must Publish the latest Firestore rules.'); draw(); } }
  }
  function playerTick() {
    const p = LV.p; clearInterval(p.tick); const g = p.g;
    if (!g || !['q', 'night', 'vote'].includes(g.state)) return;
    p.tick = setInterval(() => { const left = Math.max(0, Math.ceil(g.dur - (Date.now() - p.localStart) / 1000)); const el = $('#lvTime'); if (el) el.textContent = left; if (!left) clearInterval(p.tick); }, 250);
  }
  async function send(c, target) {
    const p = LV.p, g = p.g; if (p.sent[g.i]) return; p.sent[g.i] = true; draw();
    try { await gref(p.db, p.pin).collection('answers').doc(p.uid + '_' + g.i).set({ uid: p.uid, i: g.i, c, target: target || '', at: firebase.firestore.FieldValue.serverTimestamp() }); beep('pop'); }
    catch (e) { p.sent[g.i] = 'late'; draw(); }
  }

  function randomNick() {
    const A = window.LANG && window.LANG() === 'en' ? ['Happy', 'Swift', 'Brave', 'Clever', 'Lucky', 'Mighty', 'Shiny', 'Jolly'] : ['Ceria', 'Pantas', 'Berani', 'Bijak', 'Tuah', 'Gagah', 'Kilat', 'Riang'];
    const N = window.LANG && window.LANG() === 'en' ? ['Tiger', 'Panda', 'Owl', 'Turtle', 'Fox', 'Koala', 'Eagle', 'Dolphin'] : ['Harimau', 'Panda', 'Burung', 'Penyu', 'Musang', 'Koala', 'Helang', 'Lumba'];
    const a = A[Math.floor(Math.random() * A.length)], n = N[Math.floor(Math.random() * N.length)];
    return (window.LANG && window.LANG() === 'en' ? `${a} ${n}` : `${n} ${a}`).slice(0, 13) + Math.floor(10 + Math.random() * 90);
  }
  function playerView(params) {
    const pin = params.get('pin') || '';
    const p = LV.p && LV.p.pin === pin ? LV.p : null;
    if (!pin || !p) {
      if (pin && localStorage.getItem('mm_lv_pin') === pin) { setTimeout(() => playerListen(pin), 0); }
      // nickname: the last one used here, else the profile / account name, else a fun random one
      const prof = (M().S && M().S.p && M().S.p.kind !== 'parent' && M().S.p.name) || (window.Sync && window.Sync.acct && window.Sync.acct.name) || '';
      const nm = (() => { try { return localStorage.getItem('mm_lv_name') || ''; } catch (e) { return ''; } })() || String(prof).trim().split(/\s+/).slice(0, 2).join(' ').slice(0, 16) || randomNick();
      return `<div class="lv-phone"><div class="lv-logo">✦ MateMagik <small>Live</small></div>
        <form id="lvJoin" class="card lv-joinf"><h2>🎮 ${L('Sertai permainan', 'Join a game')}</h2>
          <input name="pin" inputmode="numeric" maxlength="7" placeholder="PIN" value="${esc(pin)}" autocomplete="off" class="lv-pinin" required>
          <div class="lv-nick"><input name="name" maxlength="16" placeholder="${L('Nama panggilan', 'Nickname')}" value="${esc(nm)}" autocomplete="off" required><button type="button" class="btn" data-lv="nick" title="${L('Nama rawak', 'Random name')}">🎲</button></div>
          <button class="btn primary big" type="submit">${L('Masuk!', 'Enter!')}</button><div class="err" id="lvErr"></div>
          <p class="fine">${L('Gunakan nama panggilan yang sopan. Tiada akaun diperlukan.', 'Use a polite nickname. No account needed.')}</p></form>
        <p class="center"><a href="#/">← MateMagik</a></p></div>`;
    }
    const g = p.g, me = p.me;
    const head = `<div class="lv-ptop"><span>${me ? avatar(p.uid) + ' <b>' + esc(me.name) + '</b>' : ''}</span><span>PIN ${pin}</span>${g && g.kind === 'quiz' && me ? `<span>⭐ ${me.score || 0}</span>` : ''}</div>`;
    let body;
    if (p.kicked) body = `<div class="lv-wait">🚪<h2>${L('Kamu telah dikeluarkan oleh cikgu.', 'You were removed by the teacher.')}</h2><a class="btn" href="#/sertai" data-lv="forget">${L('Sertai semula', 'Join again')}</a></div>`;
    else if (!g || !me) body = `<div class="lv-wait">⏳<p>${L('Menyambung…', 'Connecting…')}</p></div>`;
    else if (g.gone) body = `<div class="lv-wait">👋<h2>${L('Permainan sudah tamat.', 'The game has ended.')}</h2><a class="btn" href="#/sertai" data-lv="forget">${L('Sertai permainan lain', 'Join another game')}</a></div>`;
    else if (g.state === 'lobby') body = `<div class="lv-wait"><div class="lv-av big">${avatar(p.uid)}</div><h2>${L('Kamu sudah masuk!', 'You\'re in!')}</h2><p>${L('Lihat nama kamu di skrin. Tekan <b>Sedia</b>, kemudian tunggu cikgu mula…', 'See your name on the screen. Press <b>Ready</b>, then wait for the teacher to start…')}</p><button class="btn ${p.ready ? '' : 'primary'} big" data-lv="ready">${p.ready ? '✅ ' + L('Saya sedia! (tekan untuk batal)', "I'm ready! (tap to undo)") : '✋ ' + L('Saya sedia!', "I'm ready!")}</button>${p.rdErr ? `<p class="notice">⚠️ ${esc(p.rdErr)}</p>` : ''}<p class="fine">${Object.keys(p.all || {}).length} ${L('pemain', 'players')}</p></div>`;
    else if (g.kind === 'quiz') body = quizPlayer(g, p, me);
    else if (g.kind === 'blackgate') body = window.BG.playerBody(g, p, me);
    else body = wolfPlayer(g, p, me);
    return `<div class="lv-phone ${g && g.kind === 'blackgate' ? 'bg ' + (g.mature ? 'mature ' : '') + (g.state === 'night' ? 'night' : '') : g && g.kind === 'serigala' && ['night', 'role'].includes(g.state) ? 'dark' : ''}">${head}${body}</div>`;
  }
  function quizPlayer(g, p, me) {
    if (g.state === 'q') {
      const s = p.sent[g.i];
      if (s) return `<div class="lv-wait">${s === 'late' ? `⌛<h2>${L('Masa tamat!', 'Time\'s up!')}</h2>` : `🚀<h2>${L('Jawapan dihantar!', 'Answer sent!')}</h2><p>${L('Tunggu kawan-kawan…', 'Waiting for friends…')}</p>`}</div>`;
      return `<div class="lv-pq"><div class="lv-qhead sm"><span>${g.k + 1}/${g.n}</span><span class="lv-time" id="lvTime">${g.dur}</span></div><div class="lv-q sm">${clean(g.q.html)}</div>${choicesHtml(g.q.choices.map(clean), 'ans')}</div>`;
    }
    if (g.state === 'reveal' || g.state === 'board') {
      const l = me.last && me.last.k === g.k ? me.last : { ok: false, pts: 0, none: true };
      const rank = Object.values(p.all || {}).filter((x) => (x.score || 0) > (me.score || 0)).length + 1;
      return `<div class="lv-res ${l.ok ? 'ok' : 'no'}"><div class="lv-big">${l.ok ? '✅' : l.none ? '⌛' : '❌'}</div><h2>${l.ok ? L('Betul!', 'Correct!') : l.none ? L('Tiada jawapan', 'No answer') : L('Tidak tepat', 'Not quite')}</h2>${l.ok ? `<p class="lv-pts">+${l.pts}</p>` : ''}${(me.streak || 0) >= 2 ? `<p>🔥 ${me.streak} ${L('berturut-turut!', 'in a row!')}</p>` : ''}<p>${L('Kedudukan', 'Rank')} <b>#${rank}</b> · ⭐ ${me.score || 0}</p></div>`;
    }
    if (g.state === 'end') { const rank = Object.values(p.all || {}).filter((x) => (x.score || 0) > (me.score || 0)).length + 1; return `<div class="lv-res ok"><div class="lv-big">${rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : '🎉'}</div><h2>${L('Tempat', 'Place')} #${rank}</h2><p>⭐ ${me.score || 0} ${L('mata', 'points')} · ${me.ok || 0} ✅</p><p>${rank <= 3 ? L('Hebat! Kamu juara!', 'Amazing! You\'re a champion!') : L('Syabas kerana mencuba! Terus berlatih!', 'Well done for trying! Keep practising!')}</p><a class="btn" href="#/" data-lv="forget">🏠 MateMagik</a></div>`; }
    return `<div class="lv-wait">⏳</div>`;
  }
  function wolfPlayer(g, p, me) {
    const R = p.role, st = me.status || 'awake', awake = st === 'awake';
    const mine = R ? `<div class="lv-mine ${p.flip ? 'show' : ''}" data-lv="flip">${p.flip ? `<div class="lv-rolei">${ROLES[R.role].i}</div><b>${L(ROLES[R.role].ms, ROLES[R.role].en)}</b><small>${L(...ROLES[R.role].d)}</small>${R.mates && R.mates.length ? `<small>🐺 ${L('Rakan serigala', 'Fellow wolves')}: <b>${R.mates.map(esc).join(', ')}</b></small>` : ''}${R.seen && R.seen.length ? `<small>🔮 ${R.seen.map((x) => { const [n, w] = x.split('|'); return `${esc(n)}: ${w === '1' ? '🐺 ' + L('Serigala!', 'Wolf!') : '✅ ' + L('bukan serigala', 'not a wolf')}`; }).join('<br>')}</small>` : ''}` : `🂠 <small>${L('Tekan untuk lihat peranan rahsia (tutup skrin daripada kawan!)', 'Tap to see your secret role (hide your screen!)')}</small>`}</div>` : '';
    const sleepNote = !awake ? `<p class="lv-sleep">${st === 'tidur' ? '😴 ' + L('Kamu tertidur — tiada kuasa/undi, tetapi jawapan betul masih menambah mata pasukan!', 'You are asleep — no power/vote, but correct answers still add team points!') : '🔒 ' + L('Kamu ditangkap — terus jawab untuk mata pasukan!', 'You were caught — keep answering for team points!')}</p>` : '';
    if (g.state === 'role') return `<div class="lv-wait">${mine}<p class="fine">${L('Tunggu cikgu mulakan malam…', 'Wait for the teacher to start the night…')}</p></div>`;
    if (g.state === 'night' || g.state === 'vote') {
      const s = p.sent[g.i];
      if (s) return `<div class="lv-wait">${s === 'late' ? '⌛<h2>' + L('Masa tamat!', 'Time\'s up!') + '</h2>' : '🤫<h2>' + L('Dihantar!', 'Sent!') + '</h2><p>' + L('Tutup mata & tunggu…', 'Close your eyes & wait…') + '</p>'}${mine}</div>`;
      const needTarget = awake && R && (g.state === 'vote' || ['serigala', 'bomoh', 'penjaga'].includes(R.role));
      if (p.pick != null && needTarget) {
        const all = Object.entries(p.all || {}).filter(([id, x]) => (x.status || 'awake') === 'awake' && (R.role === 'penjaga' || id !== p.uid) && !(R.role === 'serigala' && g.state === 'night' && (R.mates || []).includes(x.name)));
        const verb = g.state === 'vote' ? L('Siapa yang kamu syaki?', 'Who do you suspect?') : R.role === 'serigala' ? L('Siapa hendak ditidurkan?', 'Who will you put to sleep?') : R.role === 'bomoh' ? L('Siapa hendak diintai?', 'Who will you peek at?') : L('Siapa hendak dilindungi?', 'Who will you protect?');
        return `<div class="lv-pq"><h3 class="center">${verb}</h3><div class="lv-targets">${all.map(([id, x]) => `<button class="btn" data-lv="target" data-id="${esc(id)}">${avatar(id)} ${esc(x.name)}</button>`).join('')}${g.state === 'vote' ? `<button class="btn ghost" data-lv="target" data-id="">🤐 ${L('Tidak mengundi', 'Skip vote')}</button>` : ''}</div><p class="fine center">${L('Kuasa/undi hanya dikira jika jawapan tadi betul.', 'Your power/vote only counts if your answer was correct.')}</p></div>`;
      }
      return `<div class="lv-pq"><div class="lv-qhead sm"><span>${g.state === 'night' ? '🌙 ' + L('Malam', 'Night') : '🗳️ ' + L('Undi', 'Vote')} ${g.round}</span><span class="lv-time" id="lvTime">${g.dur}</span></div>${sleepNote}<div class="lv-q sm">${clean(g.q.html)}</div>${choicesHtml(g.q.choices.map(clean), needTarget ? 'pick' : 'ans')}</div>`;
    }
    if (g.state === 'day') { const n = g.news || {}; return `<div class="lv-wait">☀️<h2>${n.slept ? `😴 ${esc(n.slept)}` : n.saved ? '🛡️ ' + L('Mangsa diselamatkan!', 'The target was saved!') : '🎉 ' + L('Semua selamat!', 'Everyone is safe!')}</h2>${sleepNote}<p>💬 ${L('Bincang dengan kawan: siapa Serigala?', 'Discuss with friends: who is the Wolf?')}</p>${mine}</div>`; }
    if (g.state === 'verdict') { const c = g.caught; return `<div class="lv-wait">⚖️<h2>${c ? `🔒 ${esc(c.name)} — ${c.role === 'serigala' ? '🐺 ' + L('Serigala!', 'Wolf!') : L('bukan serigala', 'not a wolf')}` : L('Tiada siapa ditangkap', 'Nobody was caught')}</h2>${sleepNote}${mine}</div>`; }
    if (g.state === 'end') { const team = R ? ROLES[R.role].team : 'kampung', won = team === g.win; return `<div class="lv-res ${won ? 'ok' : 'no'}"><div class="lv-big">${won ? '🏆' : '🤝'}</div><h2>${won ? L('Pasukan kamu menang!', 'Your team won!') : L('Pasukan lawan menang kali ini', 'The other team won this time')}</h2><p>${R ? roleName(R.role) : ''} · ${me.ok || 0} ✅</p><a class="btn" href="#/" data-lv="forget">🏠 MateMagik</a></div>`; }
    return `<div class="lv-wait">⏳</div>`;
  }

  // ================= events =================
  document.addEventListener('submit', async (e) => {
    const f = e.target; if (f.id !== 'lvSetup' && f.id !== 'lvJoin') return;
    e.preventDefault(); const er = $('#lvErr'), btn = f.querySelector('button[type=submit]'); er.textContent = ''; btn.disabled = true;
    try { if (f.id === 'lvSetup') await createGame(f); else await playerJoin(f); } catch (x) { er.textContent = /permission/i.test(x.message) ? L('Tiada kebenaran: admin perlu tampal peraturan Firestore terkini (firestore-rules.txt) dan Publish. Pastikan juga akaun ini Guru Premium.', 'No permission: the admin must paste the latest Firestore rules (firestore-rules.txt) and Publish. Also make sure this is a Premium Teacher account.') : x.message; } btn.disabled = false;
  }, true);
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-lv]'); if (!b) return;
    const a = b.dataset.lv, h = LV.h, p = LV.p;
    try {
      if (a === 'start') return await hostStart();
      if (a === 'bots') return await addBots();
      if (a === 'kick') return await gref(h.db, h.pin).collection('players').doc(b.dataset.id).delete();
      if (a === 'plist') { h.showP = !h.showP; draw(); return; }
      if (a === 'ready') { p.ready = !p.ready; draw(); return await pBeat(); }
      if (a === 'skip') return await hostResolve();
      if (a === 'board') return await gref(h.db, h.pin).update({ state: 'board' });
      if (a === 'next') return await quizNext();
      if (a === 'night') return await phaseStart('night');
      if (a === 'vote') return await phaseStart('vote');
      if (a === 'round') return await nextRound();
      if (a === 'cert') return await certs();
      if (a === 'again') { stopAll(LV.h); LV.h = null; if (h.g.form) { location.href = 'menengah/index.html#/live?f=' + h.g.form; return; } location.hash = `#/live?k=${h.g.kind}&t=${h.g.tahun}`; return; }
      if (a === 'leave') { if (LV.p && h && LV.p.pin === h.pin) { stopAll(LV.p); LV.p = null; } stopAll(LV.h); LV.h = null; return; }
      if (a === 'hostjoin') { b.disabled = true; try { await hostJoin(); } finally { b.disabled = false; } return; }
      if (a === 'mute') { LV.mute = !LV.mute; try { speechSynthesis.cancel(); } catch (x) { /* */ } draw(); return; }
      if (a === 'fs') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (x) { /* */ } return; }
      if (a === 'ans') return await send(+b.dataset.c, '');
      if (a === 'pick') { p.pick = +b.dataset.c; draw(); return; }
      if (a === 'target') return await send(p.pick, b.dataset.id);
      if (a === 'flip') {
        p.flip = !p.flip; p.flashAt = p.flip ? Date.now() : 0; try { navigator.vibrate && navigator.vibrate(p.flip ? [30, 40, 60] : 20); } catch (x) { /* */ }
        // Blackgate card: turn the card that is already on screen, so the flip animates (a full redraw made it jump)
        const c = b.classList.contains('bg-card') ? b : null;
        if (c) { c.classList.remove('tilting'); c.classList.toggle('flip', p.flip); const f = c.querySelector('.bg-flash'); if (f) { f.hidden = !p.flip; if (p.flip) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = ''; } } return; }
        draw(); return;
      }
      if (a.startsWith('bg') && window.BG) return await window.BG.click(a, b, e);
      if (a === 'nick') { const i = document.querySelector('#lvJoin input[name=name]'); if (i) { i.value = randomNick(); i.focus(); } return; }
      if (a === 'forget') { stopAll(LV.p); LV.p = null; try { localStorage.removeItem('mm_lv_pin'); } catch (x) { /* */ } return; }
    } catch (x) { M().toast('⚠️ ' + esc(x.message)); }
  });
  window.addEventListener('hashchange', () => { if (!/^#\/live/.test(location.hash) && LV.h) { if (LV.p && LV.p.pin === LV.h.pin && !/^#\/sertai/.test(location.hash)) { stopAll(LV.p); LV.p = null; } stopAll(LV.h); LV.h = null; } });
  try { M() && (M().S.lvLast = localStorage.getItem('mm_lv_last')); } catch (e) { /* */ }

  window.LIVE_CORE = { LV, gref, say, beep, esc, avatar, isBot, draw, send };
  window.LIVE = { _lv: window.MM_EMU ? LV : undefined, hostView, playerView, blockedView: (who, host) => `<div class="lv-wrap"><div class="lv-wait">🔒<h2>${host ? L('Hos disekat', 'Hosting blocked') : L('Blackgate disekat', 'Blackgate is blocked')}</h2><p>${host ? L(`${who === 'teacher' ? 'Cikgu' : 'Ibu bapa'} kamu tidak membenarkan akaun ini menganjurkan Blackgate. Kamu masih boleh menyertai permainan kawan dengan PIN.`, `Your ${who === 'teacher' ? 'teacher' : 'parent'} doesn't allow this account to host Blackgate. You can still join a friend's game with the PIN.`) : L(`${who === 'teacher' ? 'Cikgu' : 'Ibu bapa'} kamu telah menyekat permainan Blackgate untuk akaun ini.`, `Your ${who === 'teacher' ? 'teacher' : 'parent'} has blocked Blackgate for this account.`)}</p><a class="btn" href="#/">🏠 ${L('Utama', 'Home')}</a></div></div>`,
    canHost: (params) => { const Sy = window.Sync; if (!Sy.user) return false; const prem = !!(Sy.plan && Sy.plan.premium), a = Sy.acct || {}, now = Date.now(), own = Sy.isAdmin() || !!a.pilot || (a.plan === 'premium' && (!a.planUntil || a.planUntil > now)) || (a.tempUntil > now); /* Blackgate: the account's own Premium (Rendah or Menengah) — matches the Firestore rule */ if (Sy.isAdmin() || ((Sy.acct && Sy.acct.role) === 'teacher' && prem)) return true; const k = params && params.get ? params.get('k') : /k=blackgate/.test(location.hash) ? 'blackgate' : ''; const pin = params && params.get ? params.get('pin') : /pin=\d{6}/.test(location.hash); if ((k === 'blackgate' || !!pin) && (Sy.bgBlock() || (Sy.bgHostBlock && Sy.bgHostBlock()))) return false; /* blocked by their teacher / parent */ return (own || !!(Sy.bgVia && Sy.bgVia())) && (k === 'blackgate' || !!pin); } };
})();

/* MateMagik — Admin (one page for BOTH apps: Tahun 1–6 + Tingkatan 1–5).
   Opened at https://…/matemagik/#/admin . Only the admin e-mail(s) in rendah/config.js can use it;
   the Firestore rules check the same e-mail on the server, so nobody else can read or change anything. */
(function () {
  const CFG = window.MM_CONFIG || {};
  let lang = (() => { try { return localStorage.getItem('mm_lang') === 'en' ? 'en' : 'ms'; } catch (e) { return 'ms'; } })();
  const L = (ms, en) => (lang === 'en' ? en : ms);
  window.L = L; window.LANG = () => lang;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (t) => (t ? new Date(t).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short', year: 'numeric' }) : '–');
  const money = (n) => 'RM' + Number(n || 0).toFixed(2);
  const appName = (a) => ({ rendah: L('Tahun 1–6', 'Year 1–6'), menengah: L('Tingkatan 1–5', 'Form 1–5'), both: L('Tahun 1–6 + Tingkatan 1–5', 'Year 1–6 + Form 1–5') }[a || 'both']);
  const roleName = (r, pt) => (r === 'parent' ? ({ ayah: L('Ayah', 'Dad'), ibu: L('Ibu', 'Mum') }[pt] || L('Ibu bapa', 'Parent')) : { student: L('Murid', 'Student'), teacher: L('Guru', 'Teacher') }[r] || esc(r) || '–');
  const picOf = (r) => (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(r.receipt || '') ? r.receipt : ''); // a receipt is only ever an uploaded picture
  const pkgName = (r) => `${String(r.pkg || '').endsWith('-y') ? L('Tahunan', 'Yearly') : L('Bulanan', 'Monthly')} · ${roleName(String(r.pkg || '').split('-')[0])} · ${appName(r.apps)}`;
  const S = { tab: 'home', q: '', role: '', app: '', prem: '', sort: 'new', reqf: 'menunggu', fbf: 'open' };

  // ---- page shell: swap the public site for the admin page ----
  document.querySelectorAll('link[rel=stylesheet][href="site.css"]').forEach((l) => l.remove());
  ['rendah/css/style.css', 'rendah/css/theme.css', 'admin.css?v=2'].forEach((h) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
  // only this site's own scripts and Firebase may run here; scripts written inside the page are blocked
  const csp = document.createElement('meta'); csp.httpEquiv = 'Content-Security-Policy';
  csp.content = `default-src 'self'; script-src 'self' https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://*.googleapis.com${window.MM_EMU ? ' http://127.0.0.1:* http://localhost:*' : ''}; frame-src https://*.firebaseapp.com; object-src 'none'; base-uri 'none'; form-action 'none'`;
  document.head.appendChild(csp);
  document.title = 'Admin · MateMagik';
  const mr = document.createElement('meta'); mr.name = 'robots'; mr.content = 'noindex'; document.head.appendChild(mr);
  document.body.className = 'admin-page';
  document.body.innerHTML = '<div id="app"></div><div id="toast" role="status"></div>';

  function toast(m) { const t = $('#toast'); t.innerHTML = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
  function ask(msg, yes) {
    return new Promise((res) => { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c"><p>${msg}</p><div class="actions-row center"><button class="btn primary" data-y>${yes || L('Ya', 'Yes')}</button><button class="btn" data-n>${L('Batal', 'Cancel')}</button></div></div>`; document.body.appendChild(d); d.querySelector('[data-y]').onclick = () => { d.remove(); res(true); }; d.querySelector('[data-n]').onclick = () => { d.remove(); res(false); }; });
  }
  // ---------- protection: re-check before sensitive actions, sign-out when idle, record of actions ----------
  const GOOGLE = CFG.adminGoogle === true, PICK = CFG.adminGoogle === 'pilih', IDLE = 15 * 60e3, FRESH = 10 * 60e3;
  let last = Date.now();
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((k) => addEventListener(k, () => { if (Date.now() - last < IDLE) last = Date.now(); }, { passive: true, capture: true }));
  async function idleCheck() { if (!Sync || !Sync.user || Date.now() - last < IDLE) return; document.querySelectorAll('.gover').forEach((d) => d.remove()); S.A = null; S.fresh = 0; S.show = false; await Sync.signOut(); last = Date.now(); viewLogin(L('Anda dilog keluar kerana tiada aktiviti selama 15 minit.', 'You were signed out after 15 minutes without activity.')); }
  setInterval(idleCheck, 15e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) idleCheck(); });
  const gProv = () => { const p = new firebase.auth.GoogleAuthProvider(); p.addScope('email'); p.setCustomParameters({ prompt: 'select_account' }); return p; };
  function askPw(err) {
    return new Promise((res) => { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<form class="gover-c" autocomplete="off"><p><b>🔐 ${L('Sahkan ini anda', 'Confirm it is you')}</b></p><p class="fine">${L('Masukkan kata laluan admin. Tidak ditanya lagi selama 10 minit.', 'Enter the admin password. Not asked again for 10 minutes.')}</p><input name="pw" type="password" required autocomplete="current-password" aria-label="${L('Kata laluan', 'Password')}"><p class="err">${esc(err || '')}</p><div class="actions-row center"><button class="btn primary">${L('Teruskan', 'Continue')}</button><button type="button" class="btn" data-n>${L('Batal', 'Cancel')}</button></div></form>`; document.body.appendChild(d); const f = d.querySelector('form'); f.pw.focus(); f.onsubmit = (e) => { e.preventDefault(); e.stopPropagation(); const v = f.pw.value; d.remove(); res(v); }; d.querySelector('[data-n]').onclick = () => { d.remove(); res(null); }; });
  }
  /** True when the admin has proved who they are in the last 10 minutes (asks if not). */
  async function sure() {
    if (Date.now() - (S.fresh || 0) < FRESH) return true;
    if (S.prov === 'google.com') { try { await Sync.user.reauthenticateWithPopup(gProv()); S.fresh = Date.now(); return true; } catch (e) { toast('⚠️ ' + L('Pengesahan Google tidak selesai.', 'Google check was not completed.')); return false; } }
    for (let i = 0, err = ''; i < 3; i++) {
      const pw = await askPw(err); if (pw == null) return false;
      try { await Sync.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(Sync.user.email, pw)); S.fresh = Date.now(); return true; } catch (e) { err = /network/.test(e.code || '') ? L('Tiada sambungan internet.', 'No internet connection.') : /too-many/.test(e.code || '') ? L('Terlalu banyak cubaan. Cuba lagi sebentar.', 'Too many tries. Try again shortly.') : L('Kata laluan salah.', 'Wrong password.'); }
    }
    return false;
  }
  /** Adds one line to the record of admin actions. The rules let nobody change or delete it. */
  const note = (act, uid, d) => Sync.db.collection('adminLog').add({ at: firebase.firestore.FieldValue.serverTimestamp(), act, uid: uid || '', d: String(d || '').slice(0, 80) }).catch(() => {});
  const ACTS = () => ({ masuk: ['🔓', L('Log masuk Admin', 'Admin sign-in')], pelan: ['⭐', L('Tukar pelan', 'Plan changed')], padam: ['🗑️', L('Padam pengguna', 'User deleted')], lulus: ['✅', L('Luluskan resit', 'Receipt approved')], tolak: ['❌', L('Tolak resit', 'Receipt rejected')], buang: ['🗑️', L('Padam item', 'Item deleted')], eksport: ['⬇️', L('Muat turun senarai', 'List downloaded')], lengkap: ['🛠️', L('Lengkapkan akaun', 'Account finished')], perintis: ['🎉', L('Tukar Perintis', 'Pilot changed')] });
  // e-mails are partly hidden until 👁 is pressed (for screenshots and people nearby)
  const mail = (e) => { e = String(e || ''); if (S.show || !e.includes('@')) return esc(e); const [a, b] = [e.slice(0, e.lastIndexOf('@')), e.slice(e.lastIndexOf('@'))]; return esc(a.slice(0, 2) + '•••' + b); };
  const eye = () => `<button class="btn sm" data-act="show" aria-pressed="${!!S.show}">${S.show ? '🙈 ' + L('Sembunyi e-mel', 'Hide e-mails') : '👁 ' + L('Tunjuk e-mel', 'Show e-mails')}</button>`;
  // ---------- layout: sidebar + header (desktop), bottom tabs (phone) ----------
  const TABS = () => { const A = S.A || {}, pend = (A.reqs || []).filter((r) => r.status === 'menunggu' || !r.status).length, open = (A.fb || []).filter((f) => f.status !== 'selesai').length;
    return [['home', '📊', L('Ringkasan', 'Overview'), ''], ['users', '👥', L('Pengguna', 'Users'), (A.users || []).length + ((A.orphans || []).length ? ' ⚠️' : '')], ['reqs', '🧾', L('Langganan', 'Subscriptions'), pend ? String(pend) : ''], ['fb', '💬', L('Maklum balas', 'Feedback'), open ? String(open) : ''], ['pilot', '🎉', L('Perintis', 'Pilot'), A.pilot ? `${A.pilot.count}/${A.pilot.max}` : '']]; };
  const dark = () => { try { return localStorage.getItem('mm_adm_dark') === '1'; } catch (e) { return false; } };
  const shell = (inner) => {
    const signed = Sync.user && Sync.isAdmin(), h = new Date().getHours(), hi = h < 12 ? L('Selamat pagi', 'Good morning') : h < 19 ? L('Selamat petang', 'Good afternoon') : L('Selamat malam', 'Good evening');
    document.body.classList.toggle('adm-dark', dark());
    return `<div class="adm ${signed ? '' : 'adm-out'}">
      ${signed ? `<aside class="adm-side"><a class="adm-brand" href="./"><span class="logo">✦</span><b>MateMagik</b><small>Admin</small></a>
        <nav>${TABS().map(([k, i, l, c]) => `<a href="#/admin?t=${k}" class="${k === S.tab ? 'on' : ''}"><span>${i}</span><b>${l}</b>${c ? `<em>${c}</em>` : ''}</a>`).join('')}</nav>
        <div class="adm-apps"><a href="rendah/">🧒 ${L('Tahun 1–6', 'Year 1–6')}</a><a href="menengah/">🎓 ${L('Tingkatan 1–5', 'Form 1–5')}</a></div></aside>` : ''}
      <div class="adm-main"><header class="adm-head">${signed ? `<div><small>${hi} 👋</small><h1>${esc(((S.A && S.A.me) || Sync.user.email || '').split('@')[0])}</h1></div>` : `<a class="adm-brand" href="./"><span class="logo">✦</span><b>MateMagik</b><small>Admin</small></a>`}
        <div class="adm-hact"><div class="langsw"><button data-act="lang" data-l="ms" class="${lang === 'en' ? '' : 'on'}">BM</button><button data-act="lang" data-l="en" class="${lang === 'en' ? 'on' : ''}">EN</button></div>
        <button class="adm-ic" data-act="theme" title="${L('Mod gelap / cerah', 'Dark / light mode')}">${dark() ? '☀️' : '🌙'}</button>${signed ? `<button class="adm-ic" data-act="reload" title="${L('Muat semula', 'Refresh')}">🔄</button><button class="adm-ic" data-act="logout" title="${L('Log keluar', 'Log out')}">🚪</button>` : ''}</div></header>
        <main class="adm-body">${signed && !Sync.user.emailVerified ? `<div class="adm-card"><p><b>⚠️ ${L('E-mel admin belum disahkan', 'The admin e-mail is not verified')}</b></p><p class="fine">${L('Peraturan Firebase terbaharu hanya menerima e-mel admin yang disahkan. Tekan butang ini, buka pautan dalam e-mel, kemudian muat semula halaman ini.', 'The newest Firebase rules only accept a verified admin e-mail. Press this button, open the link in the e-mail, then refresh this page.')}</p><button class="btn primary" data-act="verify">✉️ ${L('Hantar pautan pengesahan', 'Send the verification link')}</button></div>` : ''}${inner}</main></div></div>`;
  };
  const render = (inner) => { const y = window.scrollY; $('#app').innerHTML = shell(inner); window.scrollTo(0, y); };

  function viewLogin(err) {
    err = err || S.msg; if (S.msg) setTimeout(() => { S.msg = ''; }, 8000); // kept while the sign-out redraws the page
    if (GOOGLE) return render(`<div class="adm-card adm-login"><div class="adm-lhero">🛠️</div><h2>${L('Log masuk Admin', 'Admin sign-in')}</h2><p class="fine">${L('Halaman ini untuk admin MateMagik sahaja. Gunakan akaun Google admin.', 'This page is for the MateMagik admin only. Use the admin Google account.')}</p><button class="btn primary" data-act="google">🔐 ${L('Log masuk dengan Google', 'Sign in with Google')}</button><div class="err" id="admErr">${esc(err || '')}</div></div>`);
    render(`<form class="adm-card adm-login" id="admLogin"><div class="adm-lhero">🛠️</div><h2>${L('Log masuk Admin', 'Admin sign-in')}</h2><p class="fine">${L('Halaman ini untuk admin MateMagik sahaja.', 'This page is for the MateMagik admin only.')}</p>
      <label>${L('E-mel atau ID admin', 'E-mail or admin ID')}<input name="email" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${L('cth: admin', 'e.g. admin')}"></label>
      <label>${L('Kata laluan', 'Password')}<span class="pwwrap"><input name="pw" type="password" required autocomplete="current-password"><button type="button" class="pweye" data-act="pweye" aria-label="${L('Tunjuk kata laluan', 'Show password')}">👁</button></span></label>
      <button class="btn primary" type="submit">🔐 ${L('Log masuk', 'Log in')}</button>
      ${PICK ? `<button class="btn" type="button" data-act="google">${L('Log masuk dengan Google', 'Sign in with Google')}</button>` : ''}
      <p class="fine"><a href="#" data-act="forgot">🔑 ${L('Lupa kata laluan?', 'Forgot password?')}</a></p><div class="err" id="admErr">${esc(err || '')}</div></form>`);
  }
  // admin ID → e-mail: "admin" (or any ID set in config adminIds) logs in to the first admin e-mail
  const adminLogin = (v) => { v = String(v || '').trim(); if (v.includes('@')) return v; const ids = Object.assign({ admin: (CFG.adminEmails || [])[0] }, CFG.adminIds || {}); return ids[v.toLowerCase()] || v; };
  // Gmail ignores dots and +tags: is this the admin address written another way?
  const plain = (x) => String(x || '').toLowerCase().replace(/@googlemail\.com$/, '@gmail.com').replace(/^[^@]+(?=@gmail\.com$)/, (y) => y.split('+')[0].replace(/\./g, ''));
  const likeAdmin = (em) => !!em && Sync.adminEmails().some((x) => plain(x) === plain(em));
  const hid = (em) => { const [n, dom] = String(em || '').split('@'); return `${n.slice(0, 3)}•••${n.length > 6 ? n.slice(-2) : ''}@${dom || ''}`; };
  /** A Google sign-in that Firebase saved without an e-mail (and with no MateMagik data) can never be the admin: remove it so the next try starts clean. */
  async function dropBlank() {
    const u = Sync.user; if (!u || u.email || !(u.providerData || []).length || u.providerData.some((x) => x.providerId !== 'google.com')) return false;
    try { if ((await Sync.db.collection('users').doc(u.uid).get({ source: 'server' })).exists) return false; } catch (e) { return false; }
    S.msg = L('Google tidak menghantar e-mel kepada Firebase. Tukar tetapan “User account linking” dahulu, kemudian cuba lagi. Kata laluan masih boleh digunakan. (G2)', 'Google did not pass the e-mail to Firebase. Change the “User account linking” setting first, then try again. The password still works. (G2)');
    try { await u.delete(); } catch (e) { await Sync.signOut().catch(() => {}); } Sync.user = null; return true;
  }
  // which account is signed in (partly hidden), and a way to choose another one
  const notAdmin = () => {
    const u = Sync.user || {}, em = String(u.email || ((u.providerData || [])[0] || {}).email || '');
    const same = likeAdmin(em), via = S.prov === 'google.com' ? 'Google' : L('kata laluan', 'password');
    render(`<div class="adm-card adm-login"><div class="adm-lhero">⛔</div><p><b>${L('Akaun ini bukan admin.', 'This account is not an admin.')}</b></p>
      <p>${L('Anda log masuk sebagai', 'You are signed in as')}<br><b id="admWho">${em ? esc(hid(em)) : L('akaun tanpa e-mel', 'an account without an e-mail')}</b> <small>(${via})</small></p>
      ${!u.email && Sync.adminEmails().includes(em.toLowerCase()) ? `<p class="notice">${L('Alamat ini betul, tetapi Firebase tidak menghantar e-melnya. Hantar gambar skrin ini kepada Claude.', 'The address is right, but Firebase did not send its e-mail. Send a screenshot of this to Claude.')} <small>${L('Kod', 'Code')}: G2</small></p>` : same ? `<p class="notice">${L('Alamat Gmail ini sama dengan admin tetapi ditulis berbeza (contohnya ada titik). Hantar gambar skrin ini kepada Claude.', 'This Gmail address is the admin one written differently (for example with dots). Send a screenshot of this to Claude.')} <small>${L('Kod', 'Code')}: G1</small></p>` : `<p class="fine">${L('Pilih akaun yang menggunakan e-mel admin.', 'Choose the account that uses the admin e-mail.')}</p>`}
      ${GOOGLE || PICK ? `<button class="btn primary" data-act="google">${L('Pilih akaun Google lain', 'Choose another Google account')}</button>` : ''}<button class="btn" data-act="logout">${L('Guna akaun lain', 'Use another account')}</button><p class="fine"><a href="./">${L('Laman utama', 'Home page')}</a></p><div class="err" id="admErr"></div></div>`);
  };

  async function load() {
    if (S.loading) return; S.loading = true;
    render(`<div class="adm-skel"><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="fine center">${L('Memuatkan data…', 'Loading data…')}</p>`);
    try {
      try { if (!Sync.user.emailVerified) await Sync.user.reload(); await Sync.user.getIdToken(true); } catch (e) { /* offline */ } // fresh log-in token
      let users;
      try { users = await Sync.adminUsers(); } catch (e1) { await new Promise((r) => setTimeout(r, 1500)); try { await Sync.user.getIdToken(true); } catch (e) { /* */ } try { users = await Sync.adminUsers(); } catch (e2) { throw new Error(`${e2.message} (${L('senarai pengguna', 'user list')} · ${esc((Sync.user && Sync.user.email) || '?')})`); } }
      const [reqs, fb, pilot, cls] = await Promise.all([Sync.adminList('upgrades').catch(() => []), Sync.adminList('feedback').catch(() => []), Sync.pilotInfo(), Sync.adminClasses()]);
      const fams = await Sync.db.collection('families').where('premium', '==', true).get().then((q) => q.docs.map((d) => ({ id: d.id, ...d.data() }))).catch(() => []);
      const inCls = {}; cls.forEach((c) => (c.students || []).forEach((id) => { inCls[id] = { premium: c.premium !== false, apps: c.papps || 'both', teacher: c.teacherName }; }));
      // a deleted user can leave Form 1–5 progress behind (the rules keep it for its owner only): do not list them as "unfinished"
      const gone = await Sync.db.collection('adminLog').where('act', '==', 'padam').get().then((q) => q.docs.map((d) => d.data().uid)).catch(() => []);
      const orphans = (await Sync.adminOrphans(users.map((u) => u.id)).catch(() => [])).filter((o) => !gone.includes(o.id));
      if (!S.noted) { S.noted = true; await note('masuk', '', /Android|iPhone|iPad|Windows|Mac|Linux/.exec(navigator.userAgent) || ''); }
      const log = await Sync.db.collection('adminLog').orderBy('at', 'desc').limit(12).get().then((q) => q.docs.map((d) => d.data())).catch(() => null);
      // classes / families still marked Premium although the owner's own plan has ended
      const own = (u) => (Sync.adminEmails().includes(String(u.email || '').toLowerCase())) || (u.pilot && !(pilot && pilot.until && pilot.until < Date.now())) || (u.plan === 'premium' && (!u.planUntil || u.planUntil > Date.now())) || u.tempUntil > Date.now();
      const stale = [...cls.filter((c) => c.premium).map((c) => ['classes', c]), ...fams.map((f) => ['families', f])].map(([col, x]) => ({ col, id: x.id, n: (x.students || []).length, u: users.find((u) => u.id === x.id) })).filter((x) => x.u && !own(x.u));
      S.A = { users, reqs, fb, pilot, inCls, orphans, log, stale };
    } catch (e) { S.A = { err: e.message }; }
    S.loading = false; view();
  }

  const appsOf = (u) => (Array.isArray(u.apps) ? u.apps : ['rendah', 'menengah']);
  function planOf(u) {
    const A = S.A, now = Date.now(), c = A.inCls[u.id];
    if (u.pilot) return '🎉 ' + L('Perintis', 'Pilot') + ` <small>(${appName('both')})</small>`;
    if (u.plan === 'premium' && (!u.planUntil || u.planUntil > now)) return `⭐ Premium <small>${appName(u.planApps)} · ${u.planUntil ? '→ ' + fmtDate(u.planUntil) : '∞'}</small>${u.planUntil && u.cancelAt ? `<small class="adm-stop">${L('Dihentikan oleh pengguna', 'Cancelled by user')} · ${fmtDate(u.cancelAt)}</small>` : ''}`;
    if (u.tempUntil && u.tempUntil > now) return `⏳ ${L('Sementara', 'Temporary')} <small>${appName(u.tempApps)} → ${fmtDate(u.tempUntil)}</small>`;
    if (c && c.premium) return `⭐ ${L('Premium kelas', 'Class Premium')} <small>${esc(c.teacher || '')} · ${appName(c.apps)}</small>`;
    return L('Percuma', 'Free');
  }
  const isAdm = (u) => Sync.adminEmails().includes(String(u.email || '').toLowerCase());
  const planSel = (uid) => `<select class="admsel" data-uid="${esc(uid)}"><option value="">${L('Tukar pelan…', 'Change plan…')}</option><option value="free">${L('Percuma', 'Free')}</option>
    ${['rendah', 'menengah', 'both'].map((a) => `<optgroup label="⭐ ${appName(a)}"><option value="m1:${a}">Premium 1 ${L('bulan', 'month')}</option><option value="y1:${a}">Premium 1 ${L('tahun', 'year')}</option><option value="inf:${a}">Premium ${L('tanpa had', 'no end')}</option></optgroup>`).join('')}
    <option value="pilot">🎉 ${L('Perintis (kedua-dua app)', 'Pilot (both apps)')}</option></select>`;

  // ---------- small charts (inline SVG, no libraries) ----------
  const COLORS = { teacher: '#7c5cff', parent: '#22a35a', student: '#2ec5ff', other: '#f6b86b' };
  function donut(parts) {
    const tot = parts.reduce((a, p) => a + p.n, 0) || 1, R = 42, C = 2 * Math.PI * R; let off = 0;
    return `<svg viewBox="0 0 120 120" class="adm-donut"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--adm-line)" stroke-width="16"/>${parts.map((p) => { const len = (p.n / tot) * C, s = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"><title>${esc(p.l)}: ${p.n}</title></circle>`; off += len; return s; }).join('')}<text x="60" y="58" text-anchor="middle" class="adm-dn">${tot === 1 && !parts.some((p) => p.n) ? 0 : tot}</text><text x="60" y="74" text-anchor="middle" class="adm-dl">${L('pengguna', 'users')}</text></svg>`;
  }
  function bars(days) {
    const max = Math.max(1, ...days.map((d) => d.n)), w = 300, h = 90, bw = w / days.length;
    return `<svg viewBox="0 0 ${w} ${h + 16}" class="adm-bars" preserveAspectRatio="none">${days.map((d, k) => { const bh = Math.max(d.n ? 4 : 1, (d.n / max) * h); return `<rect x="${k * bw + 1.5}" y="${h - bh}" width="${bw - 3}" height="${bh}" rx="2" class="${d.n ? 'on' : ''}"><title>${esc(d.label)}: ${d.n}</title></rect>`; }).join('')}<text x="0" y="${h + 13}" class="adm-ax">${esc(days[0].label)}</text><text x="${w}" y="${h + 13}" text-anchor="end" class="adm-ax">${L('Hari ini', 'Today')}</text></svg>`;
  }
  const initials = (u) => String(u.name || u.email || '?').trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
  const hue = (s) => [...String(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const avatar = (u) => `<span class="adm-av" style="--h:${hue(u.email || u.id)}">${esc(initials(u))}</span>`;
  const isPrem = (u) => { const now = Date.now(), c = S.A.inCls[u.id]; return !!(u.pilot || (u.plan === 'premium' && (!u.planUntil || u.planUntil > now)) || (u.tempUntil && u.tempUntil > now) || (c && c.premium)); };
  const ago = (t) => { if (!t) return '–'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? L('hari ini', 'today') : d === 1 ? L('semalam', 'yesterday') : d < 30 ? L(`${d} hari lalu`, `${d} days ago`) : fmtDate(t); };

  function viewHome() {
    const A = S.A, U = A.users, now = Date.now(), D = 864e5;
    const week = U.filter((u) => u.createdAt > now - 7 * D).length, prevWeek = U.filter((u) => u.createdAt > now - 14 * D && u.createdAt <= now - 7 * D).length;
    const prem = U.filter(isPrem).length, pend = A.reqs.filter((r) => r.status === 'menunggu' || !r.status);
    const paid = A.reqs.filter((r) => r.status === 'lulus'), month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    const revAll = paid.reduce((a, r) => a + (+r.amount || 0), 0), revMonth = paid.filter((r) => (r.at || 0) >= month.getTime()).reduce((a, r) => a + (+r.amount || 0), 0);
    const days = []; for (let k = 29; k >= 0; k--) { const d0 = new Date(now - k * D); d0.setHours(0, 0, 0, 0); const t0 = d0.getTime(); days.push({ label: d0.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short' }), n: U.filter((u) => u.createdAt >= t0 && u.createdAt < t0 + D).length }); }
    const roleN = (r) => U.filter((u) => u.role === r).length, other = U.length - roleN('teacher') - roleN('parent') - roleN('student');
    const parts = [{ l: L('Guru', 'Teachers'), n: roleN('teacher'), c: COLORS.teacher }, { l: L('Ibu bapa', 'Parents'), n: roleN('parent'), c: COLORS.parent }, { l: L('Murid', 'Students'), n: roleN('student'), c: COLORS.student }, ...(other ? [{ l: L('Lain', 'Other'), n: other, c: COLORS.other }] : [])];
    const appN = (a) => U.filter((u) => appsOf(u).includes(a)).length, P = A.pilot || { count: 0, max: 0 };
    const trend = week - prevWeek, kpi = (i, v, l, sub, cls, href) => `<a class="adm-kpi ${cls || ''}" ${href ? `href="${href}"` : ''}><span class="adm-ki">${i}</span><b>${v}</b><small>${l}</small>${sub ? `<em>${sub}</em>` : ''}</a>`;
    const openFb = A.fb.filter((f) => f.status !== 'selesai');
    return `${(A.stale || []).length ? `<div class="adm-card"><div class="notice">⏰ ${L(`${A.stale.length} kelas atau keluarga masih ditanda Premium walaupun pelan pemiliknya sudah tamat (${A.stale.reduce((a, x) => a + x.n, 0)} murid).`, `${A.stale.length} classes or families are still marked Premium although the owner's plan has ended (${A.stale.reduce((a, x) => a + x.n, 0)} pupils).`)}<br><small>${A.stale.slice(0, 5).map((x) => esc(x.u.name || '-')).join(', ')}</small></div><button class="btn primary" data-act="stale">${L('Tukar kepada Percuma', 'Change to Free')}</button></div>` : ''}<section class="adm-kpis">
        ${kpi('👥', U.length, L('Jumlah pengguna', 'Total users'), `${trend >= 0 ? '▲' : '▼'} ${week} ${L('minggu ini', 'this week')}`, trend >= 0 ? 'up' : 'down', '#/admin?t=users')}
        ${kpi('⭐', prem, L('Akaun Premium', 'Premium accounts'), U.length ? Math.round((prem / U.length) * 100) + '%' : '', 'gold')}
        ${kpi('🧾', pend.length, L('Resit menunggu', 'Receipts waiting'), pend.length ? L('perlu disemak', 'need a check') : L('semua selesai ✅', 'all done ✅'), pend.length ? 'warn' : '', '#/admin?t=reqs')}
        ${kpi('💰', money(revMonth), L('Hasil bulan ini', 'Revenue this month'), `${L('Jumlah', 'Total')} ${money(revAll)}`, 'green')}
        ${kpi('🎉', `${P.count}/${P.max}`, L('Tempat Perintis', 'Pilot places'), P.open === false ? L('ditutup', 'closed') : L('dibuka', 'open'), '', '#/admin?t=pilot')}
        ${kpi('💬', openFb.length, L('Maklum balas baharu', 'New feedback'), A.fb.length ? `${A.fb.length} ${L('semua', 'in all')}` : '', openFb.length ? 'warn' : '', '#/admin?t=fb')}
      </section>
      <section class="adm-grid">
        <div class="adm-card wide"><div class="adm-ch"><h3>📈 ${L('Pendaftaran 30 hari', 'Sign-ups, last 30 days')}</h3><small>${days.reduce((a, d) => a + d.n, 0)} ${L('baharu', 'new')}</small></div>${bars(days)}</div>
        <div class="adm-card"><div class="adm-ch"><h3>🧑‍🤝‍🧑 ${L('Peranan', 'Roles')}</h3></div><div class="adm-dwrap">${donut(parts)}<ul class="adm-leg">${parts.map((p) => `<li><i style="background:${p.c}"></i>${p.l}<b>${p.n}</b></li>`).join('')}</ul></div>
          <div class="adm-split"><span>🧒 ${L('Tahun 1–6', 'Year 1–6')} <b>${appN('rendah')}</b></span><span>🎓 ${L('Tingkatan 1–5', 'Form 1–5')} <b>${appN('menengah')}</b></span></div></div>
        <div class="adm-card"><div class="adm-ch"><h3>⚡ ${L('Tindakan segera', 'Quick actions')}</h3></div>
          ${pend.length ? pend.slice(0, 3).map((r) => `<div class="adm-qa"><span>🧾 <b>${mail(r.email)}</b><small>${esc(pkgName(r))} · ${money(r.amount)}</small></span><span>${picOf(r) ? `<button class="btn sm" data-act="img" data-id="${esc(r.id)}">👁</button>` : ''}<button class="btn sm primary" data-act="ok" data-id="${esc(r.id)}">✅</button></span></div>`).join('') + (pend.length > 3 ? `<a class="adm-more" href="#/admin?t=reqs">+${pend.length - 3} ${L('lagi', 'more')} →</a>` : '') : `<p class="adm-empty">🎉 ${L('Tiada resit menunggu.', 'No receipts waiting.')}</p>`}
          ${A.orphans.length ? `<a class="adm-qa warn" href="#/admin?t=users"><span>⚠️ <b>${A.orphans.length} ${L('akaun belum lengkap', 'unfinished accounts')}</b><small>${L('Tekan untuk lengkapkan', 'Tap to finish them')}</small></span></a>` : ''}</div>
        <div class="adm-card"><div class="adm-ch"><h3>🆕 ${L('Pengguna terbaru', 'Newest users')}</h3><a href="#/admin?t=users">${L('Semua', 'All')} →</a></div>
          ${U.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5).map((u) => `<div class="adm-mini">${avatar(u)}<span><b>${esc(u.name || '') || mail(u.email) || '—'}</b><small>${roleName(u.role, u.ptype)} · ${ago(u.createdAt)}</small></span>${isPrem(u) ? '<i>⭐</i>' : ''}</div>`).join('') || `<p class="adm-empty">${L('Belum ada pengguna.', 'No users yet.')}</p>`}</div>
        <div class="adm-card"><div class="adm-ch"><h3>💬 ${L('Maklum balas terkini', 'Latest feedback')}</h3><a href="#/admin?t=fb">${L('Semua', 'All')} →</a></div>
          ${openFb.slice(0, 3).map((f) => `<div class="adm-mini"><span class="adm-fbi">${{ pepijat: '🐞', cadangan: '💡', soalan: '❓' }[f.type] || '💬'}</span><span><b>${esc((f.msg || '').slice(0, 70))}${(f.msg || '').length > 70 ? '…' : ''}</b><small>${mail(f.email) || L('tetamu', 'guest')} · ${ago(f.at)}</small></span></div>`).join('') || `<p class="adm-empty">✅ ${L('Tiada maklum balas baharu.', 'No new feedback.')}</p>`}</div>
        ${A.log ? `<div class="adm-card"><div class="adm-ch"><h3>📜 ${L('Rekod tindakan admin', 'Record of admin actions')}</h3></div>${A.log.map((x) => { const a = ACTS()[x.act] || ['•', esc(x.act)], u = U.find((y) => y.id === x.uid), t = x.at && x.at.toDate ? x.at.toDate() : null; return `<div class="adm-mini"><span class="adm-fbi">${a[0]}</span><span><b>${a[1]}</b><small>${x.uid ? (u ? esc(u.name || '') || mail(u.email) : esc(x.uid.slice(0, 6)) + '…') + ' · ' : ''}${x.d ? esc(x.d) + ' · ' : ''}${t ? t.toLocaleString(lang === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–'}</small></span></div>`; }).join('') || `<p class="adm-empty">${L('Belum ada.', 'None yet.')}</p>`}<p class="fine">${L('Jika ada log masuk yang bukan anda, tukar kata laluan segera.', 'If you see a sign-in that was not you, change the password at once.')}</p></div>` : ''}
      </section>`;
  }

  function viewUsers() {
    const A = S.A, q = S.q.toLowerCase();
    let list = A.users.filter((u) => (!S.role || u.role === S.role) && (!S.app || appsOf(u).includes(S.app)) && (!S.prem || (S.prem === 'yes') === isPrem(u)) && (!q || `${u.email} ${u.name}`.toLowerCase().includes(q)));
    list = list.slice().sort(S.sort === 'name' ? (a, b) => String(a.name || a.email).localeCompare(String(b.name || b.email)) : S.sort === 'old' ? (a, b) => (a.createdAt || 0) - (b.createdAt || 0) : (a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const cnt = (r) => A.users.filter((u) => u.role === r).length, cntA = (a) => A.users.filter((u) => appsOf(u).includes(a)).length;
    const chip = (act, attr, val, cur, label, n) => `<button data-act="${act}" data-${attr}="${val}" class="adm-chip ${cur === val ? 'on' : ''}">${label}${n !== undefined ? ` <small>${n}</small>` : ''}</button>`;
    return `${A.orphans.length ? `<div class="adm-card warnbox"><h3>⚠️ ${L('Akaun belum lengkap', 'Unfinished accounts')}: ${A.orphans.length}</h3><p class="fine">${L('Orang ini sudah log masuk dan ada kemajuan, tetapi rekod akaun tidak tersimpan (biasanya kerana Rules lama). Rekod dibina semula secara automatik apabila mereka membuka app sekali lagi — atau lengkapkan di sini.', 'These people signed in and have progress, but the account record was not saved (usually old Rules). It is rebuilt automatically when they open the app again — or finish it here.')}</p>
        ${A.orphans.map((o) => `<form class="reqrow orphfix" data-uid="${esc(o.id)}"><span><b>${esc(o.names.join(', ') || '—')}</b><br><small>UID <code>${esc(o.id)}</code> · ${o.apps.map(appName).join(', ')} · ${fmtDate(o.at)}</small></span>
          <span class="orph-act"><input name="email" type="email" placeholder="${L('E-mel (dari Authentication)', 'E-mail (from Authentication)')}"><select name="role"><option value="parent">${L('Ibu bapa', 'Parent')}</option><option value="teacher">${L('Guru', 'Teacher')}</option><option value="student">${L('Murid', 'Student')}</option></select>
          <label class="check"><input type="checkbox" name="pilot" checked> 🎉 ${L('Perintis (kedua-dua app)', 'Pilot (both apps)')}</label><button class="btn sm primary" type="submit">✅ ${L('Lengkapkan', 'Finish')}</button></span></form>`).join('')}</div>` : ''}
      <div class="adm-card"><div class="adm-tools2"><div class="adm-search"><span>🔎</span><input type="search" id="admQ" placeholder="${L('Cari e-mel atau nama…', 'Search e-mail or name…')}" value="${esc(S.q)}"></div>
        <select id="admSort" class="adm-sort"><option value="new" ${S.sort !== 'name' && S.sort !== 'old' ? 'selected' : ''}>${L('Terbaru dahulu', 'Newest first')}</option><option value="old" ${S.sort === 'old' ? 'selected' : ''}>${L('Terlama dahulu', 'Oldest first')}</option><option value="name" ${S.sort === 'name' ? 'selected' : ''}>${L('Nama A–Z', 'Name A–Z')}</option></select>
        <button class="btn sm" data-act="export">⬇️ CSV</button></div>
        <div class="adm-chips">${chip('role', 'r', '', S.role, L('Semua', 'All'), A.users.length)}${chip('role', 'r', 'teacher', S.role, '👩‍🏫 ' + L('Guru', 'Teachers'), cnt('teacher'))}${chip('role', 'r', 'parent', S.role, '👪 ' + L('Ibu bapa', 'Parents'), cnt('parent'))}${chip('role', 'r', 'student', S.role, '🎒 ' + L('Murid', 'Students'), cnt('student'))}
          <span class="adm-sep"></span>${chip('appf', 'a', '', S.app, L('Semua app', 'All apps'))}${chip('appf', 'a', 'rendah', S.app, '🧒 ' + appName('rendah'), cntA('rendah'))}${chip('appf', 'a', 'menengah', S.app, '🎓 ' + appName('menengah'), cntA('menengah'))}
          <span class="adm-sep"></span>${chip('premf', 'p', '', S.prem || '', L('Semua pelan', 'All plans'))}${chip('premf', 'p', 'yes', S.prem || '', '⭐ Premium')}${chip('premf', 'p', 'no', S.prem || '', L('Percuma', 'Free'))}</div>
        <p class="adm-count">${list.length} ${L('pengguna', 'users')}</p>
        <div class="adm-ulist">${list.map((u) => `<div class="adm-urow">${avatar(u)}<div class="adm-uinfo"><b>${esc(u.name || '—')}</b><small>${mail(u.email)}</small></div>
          <div class="adm-utags"><span class="adm-badge r-${esc(u.role)}">${roleName(u.role, u.ptype)}</span><span class="adm-tag">📱 ${Array.isArray(u.apps) ? u.apps.map((a) => (a === 'rendah' ? '🧒' : '🎓')).join(' ') : '🧒 🎓'}</span><span class="adm-tag">${(u.profiles || []).length} ${L('profil', 'prof.')}</span></div>
          <div class="adm-uplan ${isPrem(u) ? 'prem' : ''}">${planOf(u)}<small>${L('daftar', 'joined')} ${ago(u.createdAt)}</small></div><div class="adm-uact">${planSel(u.id)}${isAdm(u) ? '' : `<button class="btn sm danger" data-act="deluser" data-id="${esc(u.id)}">🗑️ ${L('Padam', 'Delete')}</button>`}</div></div>`).join('') || `<p class="adm-empty">🔎 ${L('Tiada padanan.', 'No matches.')}</p>`}</div></div>`;
  }

  function viewReqs() {
    const A = S.A, st = (r) => r.status || 'menunggu', f = S.reqf || 'menunggu';
    const list = A.reqs.filter((r) => f === 'all' || st(r) === f), n = (k) => A.reqs.filter((r) => k === 'all' || st(r) === k).length;
    return `<div class="adm-chips">${[['menunggu', '⏳ ' + L('Menunggu', 'Pending')], ['lulus', '✅ ' + L('Diluluskan', 'Approved')], ['ditolak', '❌ ' + L('Ditolak', 'Rejected')], ['all', L('Semua', 'All')]].map(([k, l]) => `<button data-act="reqf" data-f="${k}" class="adm-chip ${f === k ? 'on' : ''}">${l} <small>${n(k)}</small></button>`).join('')}</div>
      ${list.length ? list.map((r) => { const ai = r.ai; return `<div class="adm-card rcptrow ${esc(r.status || '')}">
        ${picOf(r) ? `<button class="rcpt-thumb" data-act="img" data-id="${esc(r.id)}"><img src="${picOf(r)}" alt="resit"></button>` : '<div class="rcpt-thumb none">🧾</div>'}
        <div class="rcpt-info"><div class="adm-rhead"><b>${mail(r.email)}</b><span class="adm-status s-${esc(st(r))}">${{ menunggu: '⏳ ' + L('Menunggu', 'Pending'), lulus: '✅ ' + L('Diluluskan', 'Approved'), ditolak: '❌ ' + L('Ditolak', 'Rejected') }[st(r)]}</span></div>
          <div class="adm-rpkg">${esc(pkgName(r))}</div><div class="adm-ramt">${money(r.amount)}</div><small>${roleName(r.role)} · ${fmtDate(r.at)}${r.ref ? ` · ${L('Ruj', 'Ref')}: <code>${esc(r.ref)}</code>` : ''}</small>${r.note ? `<p class="fine">${esc(r.note)}</p>` : ''}
          <div class="aibox">${ai ? `🤖 ${ai.isReceipt === false ? '⚠️ ' + L('Mungkin bukan resit', 'May not be a receipt') : ''} ${ai.amount != null ? 'RM' + esc(ai.amount) : ''} ${ai.amountMatches ? '✅' : '⚠️ ' + L('jumlah berbeza', 'amount differs')}${ai.payee ? ' · ' + esc(ai.payee) : ''}${ai.date ? ' · ' + esc(ai.date) : ''}${ai.summary_ms ? `<br><small>${esc(ai.summary_ms)}</small>` : ''}` : `🤖 ${L('Semakan AI belum tersedia — semak resit sendiri.', 'AI check not available — check the receipt yourself.')}`}</div></div>
        <div class="rcpt-act">${st(r) === 'menunggu' ? `<button class="btn sm primary" data-act="ok" data-id="${esc(r.id)}">✅ ${L('Luluskan', 'Approve')}</button><button class="btn sm danger" data-act="no" data-id="${esc(r.id)}">❌ ${L('Tolak', 'Reject')}</button>` : ''}<button class="btn sm ghost" data-act="del" data-col="upgrades" data-id="${esc(r.id)}" title="${L('Padam', 'Delete')}">🗑️</button></div></div>`; }).join('') : `<div class="adm-card"><p class="adm-empty">${f === 'menunggu' ? '🎉 ' + L('Tiada resit menunggu.', 'No receipts waiting.') : L('Tiada permohonan.', 'No requests.')}</p></div>`}`;
  }

  function viewFb() {
    const A = S.A, f = S.fbf || 'open', list = A.fb.filter((x) => f === 'all' || (f === 'open' ? x.status !== 'selesai' : x.type === f)), n = (k) => A.fb.filter((x) => k === 'all' || (k === 'open' ? x.status !== 'selesai' : x.type === k)).length;
    return `<div class="adm-chips">${[['open', '🔔 ' + L('Belum selesai', 'Open')], ['pepijat', '🐞 ' + L('Pepijat', 'Bugs')], ['cadangan', '💡 ' + L('Cadangan', 'Ideas')], ['soalan', '❓ ' + L('Soalan', 'Questions')], ['all', L('Semua', 'All')]].map(([k, l]) => `<button data-act="fbf" data-f="${k}" class="adm-chip ${f === k ? 'on' : ''}">${l} <small>${n(k)}</small></button>`).join('')}</div>
      ${list.length ? list.map((x) => `<div class="adm-card fbrow ${x.status === 'selesai' ? 'done' : ''}"><span class="adm-fbi big">${{ pepijat: '🐞', cadangan: '💡', soalan: '❓' }[x.type] || '💬'}</span><div class="adm-fbtxt"><p>${esc(x.msg || '')}</p><small><b>${mail(x.email) || L('tetamu', 'guest')}</b> · ${roleName(x.role)} · ${ago(x.at)} · <code>${esc(x.page || '')}</code> · ${esc(x.ver || '')}</small><small class="fine">${esc(x.profile || '')} · ${esc((x.ua || '').slice(0, 80))}</small></div>
        <div class="rcpt-act">${x.status !== 'selesai' ? `<button class="btn sm primary" data-act="fbdone" data-id="${esc(x.id)}">✅ ${L('Selesai', 'Done')}</button>` : `<span class="adm-status s-lulus">✅ ${L('Selesai', 'Done')}</span>`}<button class="btn sm ghost" data-act="del" data-col="feedback" data-id="${esc(x.id)}">🗑️</button></div></div>`).join('') : `<div class="adm-card"><p class="adm-empty">✅ ${L('Tiada maklum balas di sini.', 'Nothing here.')}</p></div>`}`;
  }

  function viewPilot() {
    const A = S.A, P = A.pilot || { count: 0, max: 10, open: true, roles: {} }, R = P.roles || {}, users = A.users, fresh = !Object.keys(R).length;
    const real = (r) => users.filter((u) => u.pilot && u.role === r).length, realAll = users.filter((u) => u.pilot).length;
    const ended = P.until && P.until < Date.now(), dIso = P.until ? new Date(P.until).toISOString().slice(0, 10) : '';
    const roles = [['teacher', '👩‍🏫', L('Guru', 'Teachers')], ['parent', '👨‍👩‍👧', L('Ibu bapa', 'Parents')], ['student', '🎒', L('Murid', 'Students')]];
    const mismatch = realAll !== P.count || roles.some(([k]) => (R[k] ? R[k].n || 0 : 0) !== real(k));
    const sumMax = roles.reduce((s, [k]) => s + (R[k] && R[k].max != null ? +R[k].max : 30), 0);
    const pct = (a, b) => Math.min(100, Math.round((a / Math.max(1, b)) * 100));
    return `<section class="adm-kpis three">${roles.map(([k, i, l]) => { const mx = R[k] && R[k].max != null ? +R[k].max : 30, used = R[k] ? R[k].n || 0 : 0; return `<div class="adm-kpi"><span class="adm-ki">${i}</span><b>${used}/${mx}</b><small>${l}</small><div class="adm-prog"><i style="width:${pct(used, mx)}%;background:${COLORS[k]}"></i></div></div>`; }).join('')}</section>
      <div class="adm-card"><div class="adm-ch"><h3>🎉 ${L('Program Perintis', 'Pilot programme')}</h3><span class="adm-status ${!P.open || ended ? 's-ditolak' : 's-lulus'}">${!P.open ? '🔴 ' + L('Ditutup', 'Closed') : ended ? '⏰ ' + L('Tamat', 'Ended') : '🟢 ' + L('Dibuka', 'Open')}</span></div>
        <p>${L('Tempat digunakan', 'Places used')}: <b>${P.count}/${P.max}</b>${P.until ? ` · ${L('hingga', 'until')} <b>${fmtDate(P.until)}</b>` : ''} · ${L('Perintis mendapat Premium untuk <b>kedua-dua app</b>.', 'Pilots get Premium in <b>both apps</b>.')}</p>
        <div class="adm-prog big"><i style="width:${pct(P.count, P.max)}%"></i></div>
        ${P.max !== sumMax ? `<div class="notice">💡 ${L(`Jumlah maksimum dikira automatik = jumlah had peranan (<b>${sumMax}</b>). Tekan <b>Simpan</b> sekali untuk kemas kini (sekarang ${P.max}).`, `The overall maximum is the role limits added up (<b>${sumMax}</b>). Press <b>Save</b> once to update it (now ${P.max}).`)}</div>` : ''}
        <form id="admPilot" class="admpilot">
          <div class="subj-row"><label>${L('Jumlah maksimum (automatik)', 'Overall maximum (automatic)')}<input type="number" name="max" value="${sumMax}" readonly></label>
          <label>${L('Digunakan', 'Used')}<input type="number" name="count" min="0" max="5000" value="${P.count}"></label>
          <label>📅 ${L('Tarikh tamat (pilihan)', 'End date (optional)')}<input type="date" name="until" value="${dIso}"></label>
          <label class="check adm-switch"><input type="checkbox" name="open" ${P.open ? 'checked' : ''}> ${L('Dibuka', 'Open')}</label></div>
          ${fresh ? `<div class="notice">💡 ${L('Had setiap peranan belum disimpan. Dicadangkan: <b>30 guru, 30 ibu bapa, 30 murid</b>. Tekan <b>Simpan</b>, kemudian “Selaraskan kiraan”.', 'Per-role limits are not saved yet. Suggested: <b>30 teachers, 30 parents, 30 students</b>. Press <b>Save</b>, then “Match the counters”.')}</div>` : ''}
          <table class="ptab"><thead><tr><th>${L('Peranan', 'Role')}</th><th>${L('Had', 'Limit')}</th><th>${L('Digunakan', 'Used')}</th><th>${L('Sebenar', 'Actual')}</th></tr></thead><tbody>
          ${roles.map(([k, i, l]) => `<tr><td>${i} ${l}</td><td><input type="number" name="max_${k}" min="0" max="5000" value="${R[k] && R[k].max != null ? R[k].max : 30}"></td><td><input type="number" name="n_${k}" min="0" max="5000" value="${R[k] ? R[k].n || 0 : 0}"></td><td><b>${real(k)}</b></td></tr>`).join('')}
          </tbody></table>
          <div class="actions-row"><button class="btn primary" type="submit">💾 ${L('Simpan', 'Save')}</button>${mismatch ? `<button class="btn" type="button" data-act="pilotsync">🔄 ${L('Selaraskan kiraan dengan senarai pengguna', 'Match the counters to the user list')}</button>` : ''}</div>
        </form>
        <p class="fine">📈 ${L('Untuk menambah tempat: tukar <b>Had</b> peranan, pastikan <b>Dibuka</b> ditanda dan semak tarikh tamat, kemudian <b>Simpan</b>. Berkuat kuasa serta-merta untuk pendaftaran baharu.', 'To add places: change a role <b>Limit</b>, make sure <b>Open</b> is ticked and check the end date, then <b>Save</b>. Works straight away for new sign-ups.')}</p></div>`;
  }

  function view() {
    if (!Sync.user) return viewLogin();
    if (GOOGLE && S.prov !== 'google.com') return viewLogin(); // an old password sign-in is not enough
    if (!Sync.isAdmin()) return notAdmin();
    const A = S.A; if (!A) { if (!S.loading) load(); return; }
    if (A.err) return render(`<div class="adm-card"><div class="notice">⚠️ ${esc(A.err)}</div><button class="btn" data-act="reload">🔄 ${L('Cuba lagi', 'Try again')}</button></div>`);
    const tab = S.tab, t = TABS().find((x) => x[0] === tab) || TABS()[0];
    const body = tab === 'users' ? viewUsers() : tab === 'reqs' ? viewReqs() : tab === 'fb' ? viewFb() : tab === 'pilot' ? viewPilot() : viewHome();
    render(`<div class="adm-ch"><h2 class="adm-title">${t[1]} ${t[2]}</h2>${tab === 'pilot' ? '' : eye()}</div>${body}`);
  }

  // Two steps: the app data here, then the login itself in Firebase (a browser may not delete another person's login).
  async function delUser(uid) {
    const u = (S.A.users || []).find((x) => x.id === uid); if (!u || isAdm(u) || !(await sure())) return;
    const em = String(u.email || ''), who = `<b>${esc(u.name || '—')}</b><br>${esc(em || uid)}`;
    if (!(await ask(L(`Langkah 1 daripada 2: padam data pengguna ini?<br><br>${who}<br><br>Profil, kelas dan permohonan dipadam. Tidak boleh dibatalkan.`, `Step 1 of 2: delete this user's data?<br><br>${who}<br><br>Profiles, class and requests are deleted. This cannot be undone.`), L('Padam', 'Delete')))) return;
    try { await Sync.adminDeleteUser(uid); await note('padam', uid); } catch (err) { toast('⚠️ ' + esc(err.message)); return; }
    load();
    const key = em || uid, url = `https://console.firebase.google.com/project/${encodeURIComponent((CFG.firebase || {}).projectId || '')}/authentication/users`;
    const d = document.createElement('div'); d.className = 'gover modal';
    d.innerHTML = `<div class="gover-c adm-del2"><p><b>✅ ${L('Data dipadam. Langkah 2 daripada 2: padam log masuk', 'Data deleted. Step 2 of 2: delete the login')}</b></p>
      <p>${L('Selagi langkah ini belum dibuat, orang ini masih boleh log masuk dan akaun kosong akan dibuat semula.', 'Until this is done, this person can still log in, and an empty account is made again.')}</p>
      <p><code>${esc(key)}</code> <button class="btn sm" data-c>📋 ${L('Salin', 'Copy')}</button></p>
      <p class="fine">${L('Buka Firebase, tampal dalam kotak carian, tekan ⋮ pada baris itu, kemudian pilih “Delete account”.', 'Open Firebase, paste it in the search box, press ⋮ on that row, then choose “Delete account”.')}</p>
      <div class="actions-row center"><a class="btn primary" href="${url}" target="_blank" rel="noopener">${L('Buka Firebase', 'Open Firebase')} ↗</a><button class="btn" data-n>${L('Tutup', 'Close')}</button></div></div>`;
    document.body.appendChild(d); d.querySelector('[data-n]').onclick = () => d.remove();
    d.querySelector('[data-c]').onclick = async () => { try { await navigator.clipboard.writeText(key); toast('📋 ' + L('Disalin', 'Copied')); } catch (x) { toast(esc(key)); } };
  }

  function route() { const m = /[?&]t=(\w+)/.exec(location.hash); S.tab = m ? m[1] : 'home'; view(); }

  document.addEventListener('input', (e) => { if (e.target.id === 'admQ') { S.q = e.target.value; const pos = e.target.selectionStart; view(); const i = $('#admQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
  document.addEventListener('change', async (e) => {
    if (e.target.id === 'admSort') { S.sort = e.target.value; view(); return; }
    if (!e.target.matches('.admsel') || !e.target.value) return;
    const v = e.target.value, uid = e.target.dataset.uid; e.target.value = '';
    if (!(await sure())) return;
    const [k, apps] = v.split(':'), D = 864e5, now = Date.now();
    const [plan, until, pilot] = { free: ['free', null, false], m1: ['premium', now + 31 * D, false], y1: ['premium', now + 366 * D, false], inf: ['premium', null, false], pilot: ['free', null, true] }[k];
    try { await Sync.adminSetPlan(uid, plan, until, pilot, apps || 'both'); await note('pelan', uid, v); toast('✅ ' + L('Pelan dikemas kini', 'Plan updated') + (apps ? ' · ' + appName(apps) : '')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
  });
  document.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
    if (f.id === 'admLogin') { try { await Sync.signIn(adminLogin(d.email), d.pw); S.prov = 'password'; S.A = null; S.fresh = last = Date.now(); view(); } catch (err) { viewLogin(err.message); } return; }
    if (f.classList.contains('orphfix')) {
      const o = S.A.orphans.find((x) => x.id === f.dataset.uid); if (!o || !(await sure())) return;
      try { await Sync.adminRepair(o, { email: d.email, role: d.role, pilot: !!d.pilot }); await note('lengkap', o.id); toast('✅ ' + L('Akaun dilengkapkan', 'Account finished') + (d.pilot ? ' · 🎉 ' + L('Perintis', 'Pilot') : '')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
      return;
    }
    if (f.id === 'admPilot') {
      if (!(await sure())) return;
      const roles = {}; ['teacher', 'parent', 'student'].forEach((k) => { roles[k] = { n: Math.max(0, +d['n_' + k] || 0), max: d['max_' + k] === '' ? 30 : Math.max(0, +d['max_' + k]) }; });
      const sumMax = Object.values(roles).reduce((a, r) => a + r.max, 0);
      try { await Sync.adminSetPilot({ max: sumMax, open: !!d.open, count: Math.max(0, +d.count || 0), until: d.until ? new Date(d.until + 'T23:59:59').getTime() : null, roles }); await note('perintis', '', `max ${sumMax}`); toast('✅ ' + L('Disimpan', 'Saved')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
    }
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, A = S.A || {};
    if (a === 'lang') { lang = b.dataset.l; try { localStorage.setItem('mm_lang', lang); } catch (x) { /* */ } view(); return; }
    if (a === 'logout') { S.fresh = 0; S.show = S.noted = false; await Sync.signOut(); S.A = null; view(); return; }
    if (a === 'reload') { load(); return; }
    if (a === 'pweye') { const i = b.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? '🙈' : '👁'; return; }
    if (a === 'forgot') {
      e.preventDefault(); const em = adminLogin(($('#admLogin [name=email]') || {}).value || ''), er = $('#admErr');
      if (!em) { er.textContent = L('Taip e-mel dahulu, kemudian tekan “Lupa kata laluan?”.', 'Type the e-mail first, then press “Forgot password?”.'); return; }
      try { await Sync.resetPassword(em); er.innerHTML = '<span style="color:#18a46b">📧 ' + L('Pautan set semula dihantar ke ', 'A reset link was sent to ') + esc(em) + L('. Semak juga folder Spam.', '. Check the Spam folder too.') + '</span>'; } catch (err) { er.textContent = err.message; }
      return;
    }
    if (a === 'deluser') { await delUser(b.dataset.id); return; }
    if (a === 'stale') { if (!(await sure())) return; b.disabled = true; let n = 0; for (const x of A.stale || []) await Sync.db.collection(x.col).doc(x.id).update({ premium: false }).then(() => { n++; return note('pelan', x.id, x.col === 'classes' ? 'kelas: percuma' : 'keluarga: percuma'); }).catch(() => {}); toast(`✅ ${n}`); load(); return; }
    if (a === 'role') { S.role = b.dataset.r; view(); return; }
    if (a === 'premf') { S.prem = b.dataset.p; view(); return; }
    if (a === 'reqf') { S.reqf = b.dataset.f; view(); return; }
    if (a === 'fbf') { S.fbf = b.dataset.f; view(); return; }
    if (a === 'theme') { try { localStorage.setItem('mm_adm_dark', dark() ? '0' : '1'); } catch (x) { /* */ } view(); return; }
    if (a === 'show') { S.show = !S.show; view(); return; }
    if (a === 'verify') { b.disabled = true; try { Sync.auth.languageCode = lang; await Sync.user.sendEmailVerification(); toast('✉️ ' + L('Pautan dihantar. Semak juga folder Spam.', 'Link sent. Check Spam too.')); } catch (e2) { b.disabled = false; toast('⚠️ ' + (/too-many/.test(e2.code || '') ? L('Pautan sudah dihantar. Cuba lagi sebentar.', 'A link was already sent. Try again shortly.') : L('Tidak dapat dihantar. Semak internet.', 'Could not be sent. Check the internet.'))); } return; }
    if (a === 'google') { try { const r = await Sync.auth.signInWithPopup(gProv()); Sync.user = r.user;
      if (await dropBlank()) return viewLogin();
      if (!Sync.isAdmin() && !likeAdmin(r.user.email) && r.additionalUserInfo && r.additionalUserInfo.isNewUser) { S.msg = L('Akaun Google itu bukan admin: ', 'That Google account is not the admin: ') + hid(r.user.email); await r.user.delete().catch(() => {}); return viewLogin(); } // do not keep an empty account
      S.prov = 'google.com'; S.A = null; S.fresh = last = Date.now(); view(); } catch (err) { viewLogin(/popup-closed|cancelled/.test(err.code || '') ? '' : `${L('Log masuk Google gagal. Cuba lagi.', 'Google sign-in failed. Try again.')} (${String(err.code || '').replace('auth/', '')})`); } return; }
    if (a === 'export') {
      if (!(await sure())) return; note('eksport', '', `${A.users.length}`);
      const q = (v) => '"' + String(v == null ? '' : v).replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"', rows = [['Nama', 'E-mel', 'Peranan', 'App', 'Premium', 'Profil', 'Daftar'].map(q).join(',')];
      A.users.forEach((u) => rows.push([u.name, u.email, roleName(u.role, u.ptype), appsOf(u).join(' + '), isPrem(u) ? 'Ya' : 'Tidak', (u.profiles || []).length, u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : ''].map(q).join(',')));
      const blob = new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }), link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = `MateMagik-pengguna-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(link); link.click(); setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 1000); return;
    }
    if (a === 'appf') { S.app = b.dataset.a; view(); return; }
    if (a === 'ok') {
      const r = A.reqs.find((x) => x.id === b.dataset.id); if (!r || !(await sure())) return;
      if (!(await ask(L(`Luluskan <b>${esc(pkgName(r))}</b> (${money(r.amount)}) untuk ${esc(r.email || '')}?`, `Approve <b>${esc(pkgName(r))}</b> (${money(r.amount)}) for ${esc(r.email || '')}?`), L('Luluskan', 'Approve')))) return;
      try { const u = await Sync.adminApprove(r.id, r); await note('lulus', r.id, r.pkg); toast('✅ Premium ' + L('hingga', 'until') + ' ' + fmtDate(u)); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
      return;
    }
    if (a === 'no') { if (!(await ask(L('Tolak resit ini? Premium sementara pengguna akan tamat.', 'Reject this receipt? The user\'s temporary Premium ends.'), L('Tolak', 'Reject')))) return; try { await Sync.adminReject(b.dataset.id); await note('tolak', b.dataset.id); toast(L('Resit ditolak.', 'Receipt rejected.')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'img') { const r = A.reqs.find((x) => x.id === b.dataset.id); if (!r || !picOf(r)) return; const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c rcpt-big"><img src="${picOf(r)}" alt="resit"><div class="actions-row center"><button class="btn" data-n>${L('Tutup', 'Close')}</button></div></div>`; document.body.appendChild(d); d.onclick = (ev) => { if (ev.target === d || ev.target.closest('[data-n]')) d.remove(); }; return; }
    if (a === 'del') { if (!(await sure())) return; if (!(await ask(L('Padam item ini?', 'Delete this item?'), L('Padam', 'Delete')))) return; try { await Sync.adminDel(b.dataset.col, b.dataset.id); await note('buang', '', b.dataset.col); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'fbdone') { try { await Sync.adminUpdate('feedback', b.dataset.id, { status: 'selesai' }); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'pilotsync') {
      if (!(await sure())) return;
      const users = A.users || [], P = A.pilot || {}, roles = {};
      ['teacher', 'parent', 'student'].forEach((k) => { const r = (P.roles || {})[k] || {}; roles[k] = { n: users.filter((u) => u.pilot && u.role === k).length, max: r.max == null ? 30 : r.max }; });
      try { await Sync.adminSetPilot({ count: users.filter((u) => u.pilot).length, roles }); toast('✅ ' + L('Kiraan diselaraskan', 'Counters matched')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
    }
  });
  window.addEventListener('hashchange', () => { if (!/^#\/admin/.test(location.hash)) { location.reload(); return; } route(); });

  // load the account code shared with the apps, then start
  const s = document.createElement('script'); s.src = 'rendah/js/sync.js?v=' + Date.now(); // always the newest
  s.onload = async () => {
    const who = async () => { S.prov = Sync.user ? await Sync.user.getIdTokenResult().then((t) => t.signInProvider).catch(() => '') : ''; };
    window.Sync.onAuth = async () => { await who(); S.A = null; view(); };
    render(`<div class="adm-skel"><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="fine center">${L('Memuatkan data…', 'Loading data…')}</p>`);
    try { await Sync.init(); } catch (e) { return render(`<div class="notice">⚠️ ${esc(e.message)}</div>`); }
    await who(); await dropBlank(); route();
  };
  document.head.appendChild(s);
})();

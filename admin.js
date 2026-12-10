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
  const roleName = (r, pt) => (r === 'parent' ? ({ ayah: L('Ayah', 'Dad'), ibu: L('Ibu', 'Mum') }[pt] || L('Ibu bapa', 'Parent')) : { student: L('Murid', 'Student'), teacher: L('Guru', 'Teacher') }[r] || r || '–');
  const pkgName = (r) => `${(r.pkg || '').endsWith('-y') ? L('Tahunan', 'Yearly') : L('Bulanan', 'Monthly')} · ${roleName((r.pkg || '').split('-')[0])} · ${appName(r.apps)}`;
  const S = { tab: 'users', q: '', role: '', app: '' };

  // ---- page shell: swap the public site for the admin page ----
  document.querySelectorAll('link[rel=stylesheet][href="site.css"]').forEach((l) => l.remove());
  ['rendah/css/style.css', 'rendah/css/theme.css'].forEach((h) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
  document.title = 'Admin · MateMagik';
  const mr = document.createElement('meta'); mr.name = 'robots'; mr.content = 'noindex'; document.head.appendChild(mr);
  document.body.className = 'admin-page';
  document.body.innerHTML = '<div id="app"></div><div id="toast" role="status"></div>';

  function toast(m) { const t = $('#toast'); t.innerHTML = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
  function ask(msg, yes) {
    return new Promise((res) => { const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c"><p>${msg}</p><div class="actions-row center"><button class="btn primary" data-y>${yes || L('Ya', 'Yes')}</button><button class="btn" data-n>${L('Batal', 'Cancel')}</button></div></div>`; document.body.appendChild(d); d.querySelector('[data-y]').onclick = () => { d.remove(); res(true); }; d.querySelector('[data-n]').onclick = () => { d.remove(); res(false); }; });
  }
  const shell = (inner) => `<header class="top"><a class="brand" href="./"><span class="logo">✦</span><span>MateMagik · Admin</span></a><nav class="topnav"><a href="rendah/">🧒 <span>${L('Tahun 1–6', 'Year 1–6')}</span></a><a href="menengah/">🎓 <span>${L('Tingkatan 1–5', 'Form 1–5')}</span></a></nav>
    <div class="stats"><div class="langsw"><button data-act="lang" data-l="ms" class="${lang === 'en' ? '' : 'on'}">BM</button><button data-act="lang" data-l="en" class="${lang === 'en' ? 'on' : ''}">EN</button></div>${Sync.user ? `<span class="pill">🛠️ ${esc(Sync.user.email)}</span><button class="pill" data-act="logout">🚪 ${L('Log keluar', 'Log out')}</button>` : ''}</div></header>
    <main class="wrap">${inner}</main>`;
  const render = (inner) => { const y = window.scrollY; $('#app').innerHTML = shell(inner); window.scrollTo(0, y); };

  function viewLogin(err) {
    render(`<h2 class="page-t">🛠️ Admin</h2><form class="card" id="admLogin" style="max-width:420px"><p class="fine">${L('Halaman ini untuk admin MateMagik sahaja.', 'This page is for the MateMagik admin only.')}</p>
      <label>${L('E-mel atau ID admin', 'E-mail or admin ID')}<input name="email" type="text" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${L('cth: admin', 'e.g. admin')}"></label>
      <label>${L('Kata laluan', 'Password')}<span class="pwwrap"><input name="pw" type="password" required autocomplete="current-password"><button type="button" class="pweye" data-act="pweye" aria-label="${L('Tunjuk kata laluan', 'Show password')}">👁</button></span></label>
      <button class="btn primary" type="submit">🔐 ${L('Log masuk', 'Log in')}</button>
      <p class="fine"><a href="#" data-act="forgot">🔑 ${L('Lupa kata laluan?', 'Forgot password?')}</a></p><div class="err" id="admErr">${esc(err || '')}</div></form>`);
  }
  // admin ID → e-mail: "admin" (or any ID set in config adminIds) logs in to the first admin e-mail
  const adminLogin = (v) => { v = String(v || '').trim(); if (v.includes('@')) return v; const ids = Object.assign({ admin: (CFG.adminEmails || [])[0] }, CFG.adminIds || {}); return ids[v.toLowerCase()] || v; };
  const notAdmin = () => render(`<h2 class="page-t">🛠️ Admin</h2><div class="card"><p>⛔ <b>${L('Akses ditolak.', 'Access denied.')}</b> ${L('Akaun ini bukan admin.', 'This account is not an admin.')}</p><div class="actions-row"><button class="btn" data-act="logout">🚪 ${L('Log keluar', 'Log out')}</button><a class="btn" href="./">🏠 ${L('Laman utama', 'Home page')}</a></div></div>`);

  async function load() {
    if (S.loading) return; S.loading = true;
    render(`<h2 class="page-t">🛠️ Admin</h2><p class="fine">${L('Memuatkan…', 'Loading…')}</p>`);
    try {
      try { await Sync.user.getIdToken(true); } catch (e) { /* offline */ } // fresh log-in token
      let users;
      try { users = await Sync.adminUsers(); } catch (e1) { await new Promise((r) => setTimeout(r, 1500)); try { await Sync.user.getIdToken(true); } catch (e) { /* */ } try { users = await Sync.adminUsers(); } catch (e2) { throw new Error(`${e2.message} (${L('senarai pengguna', 'user list')} · ${esc((Sync.user && Sync.user.email) || '?')})`); } }
      const [reqs, fb, pilot, cls] = await Promise.all([Sync.adminList('upgrades').catch(() => []), Sync.adminList('feedback').catch(() => []), Sync.pilotInfo(), Sync.adminClasses()]);
      const inCls = {}; cls.forEach((c) => (c.students || []).forEach((id) => { inCls[id] = { premium: c.premium !== false, apps: c.papps || 'both', teacher: c.teacherName }; }));
      const orphans = await Sync.adminOrphans(users.map((u) => u.id)).catch(() => []);
      S.A = { users, reqs, fb, pilot, inCls, orphans };
    } catch (e) { S.A = { err: e.message }; }
    S.loading = false; view();
  }

  const appsOf = (u) => (Array.isArray(u.apps) ? u.apps : ['rendah', 'menengah']);
  function planOf(u) {
    const A = S.A, now = Date.now(), c = A.inCls[u.id];
    if (u.pilot) return '🎉 ' + L('Perintis', 'Pilot') + ` <small>(${appName('both')})</small>`;
    if (u.plan === 'premium' && (!u.planUntil || u.planUntil > now)) return `⭐ Premium <small>${appName(u.planApps)} · ${u.planUntil ? '→ ' + fmtDate(u.planUntil) : '∞'}</small>`;
    if (u.tempUntil && u.tempUntil > now) return `⏳ ${L('Sementara', 'Temporary')} <small>${appName(u.tempApps)} → ${fmtDate(u.tempUntil)}</small>`;
    if (c && c.premium) return `⭐ ${L('Premium kelas', 'Class Premium')} <small>${esc(c.teacher || '')} · ${appName(c.apps)}</small>`;
    return L('Percuma', 'Free');
  }
  const planSel = (uid) => `<select class="admsel" data-uid="${esc(uid)}"><option value="">${L('Tukar pelan…', 'Change plan…')}</option><option value="free">${L('Percuma', 'Free')}</option>
    ${['rendah', 'menengah', 'both'].map((a) => `<optgroup label="⭐ ${appName(a)}"><option value="m1:${a}">Premium 1 ${L('bulan', 'month')}</option><option value="y1:${a}">Premium 1 ${L('tahun', 'year')}</option><option value="inf:${a}">Premium ${L('tanpa had', 'no end')}</option></optgroup>`).join('')}
    <option value="pilot">🎉 ${L('Perintis (kedua-dua app)', 'Pilot (both apps)')}</option><option value="del">🗑️ ${L('Padam pengguna', 'Delete user')}</option></select>`;

  function view() {
    if (!Sync.user) return viewLogin();
    if (!Sync.isAdmin()) return notAdmin();
    const A = S.A; if (!A) { if (!S.loading) load(); return; }
    if (A.err) return render(`<h2 class="page-t">🛠️ Admin</h2><div class="notice">⚠️ ${esc(A.err)}</div><button class="btn" data-act="reload">🔄</button>`);
    const tab = S.tab, pend = A.reqs.filter((r) => r.status === 'menunggu' || !r.status).length;
    const tabs = [['users', '👥', L('Pengguna', 'Users'), A.users.length + (A.orphans.length ? ` +${A.orphans.length}⚠️` : '')], ['reqs', '🧾', L('Langganan', 'Subscriptions'), pend ? `${pend} ⏳` : A.reqs.length], ['fb', '💬', L('Maklum balas', 'Feedback'), A.fb.length], ['pilot', '🎉', L('Perintis', 'Pilot'), `${A.pilot ? A.pilot.count : 0}/${A.pilot ? A.pilot.max : 10}`]];
    let body = '';
    if (tab === 'users') {
      const q = S.q.toLowerCase(), list = A.users.filter((u) => (!S.role || u.role === S.role) && (!S.app || appsOf(u).includes(S.app)) && (!q || `${u.email} ${u.name}`.toLowerCase().includes(q)));
      const cnt = (r) => A.users.filter((u) => u.role === r).length, cntA = (a) => A.users.filter((u) => appsOf(u).includes(a)).length;
      body = `${A.orphans.length ? `<div class="notice">⚠️ <b>${L('Akaun belum lengkap', 'Unfinished accounts')}: ${A.orphans.length}</b> — ${L('orang ini sudah log masuk dan ada kemajuan, tetapi rekod akaun tidak tersimpan (biasanya kerana Rules lama). Rekod akan dibina semula secara automatik apabila mereka membuka app sekali lagi.', 'these people signed in and have progress, but the account record was not saved (usually because of old Rules). It is rebuilt automatically when they open the app again.')}
          ${A.orphans.map((o) => `<form class="reqrow orphfix" data-uid="${esc(o.id)}"><span><b>${esc(o.names.join(', ') || '—')}</b><br><small>UID <code>${esc(o.id)}</code> · ${o.apps.map(appName).join(', ')} · ${fmtDate(o.at)}</small></span>
            <span class="orph-act"><input name="email" type="email" placeholder="${L('E-mel (dari Authentication)', 'E-mail (from Authentication)')}"><select name="role"><option value="parent">${L('Ibu bapa', 'Parent')}</option><option value="teacher">${L('Guru', 'Teacher')}</option><option value="student">${L('Murid', 'Student')}</option></select>
            <label class="check"><input type="checkbox" name="pilot" checked> 🎉 ${L('Perintis (kedua-dua app)', 'Pilot (both apps)')}</label><button class="btn sm primary" type="submit">✅ ${L('Lengkapkan akaun', 'Finish the account')}</button></span></form>`).join('')}
          <small>${L('E-mel boleh dilihat di Firebase → Authentication (cari UID).', 'The e-mail is in Firebase → Authentication (search the UID).')}</small></div>` : ''}
        <div class="adm-tools"><input type="search" id="admQ" placeholder="🔎 ${L('Cari e-mel atau nama', 'Search email or name')}" value="${esc(S.q)}">
        <div class="adm-roles">${[['', L('Semua', 'All'), A.users.length], ['teacher', '👩‍🏫 ' + L('Guru', 'Teachers'), cnt('teacher')], ['parent', '👪 ' + L('Ibu bapa', 'Parents'), cnt('parent')], ['student', '🎒 ' + L('Murid', 'Students'), cnt('student')]].map(([k, l, n]) => `<button data-act="role" data-r="${k}" class="${S.role === k ? 'on' : ''}">${l} <small>${n}</small></button>`).join('')}</div>
        <div class="adm-roles">${[['', L('Semua app', 'All apps')], ['rendah', '🧒 ' + appName('rendah')], ['menengah', '🎓 ' + appName('menengah')]].map(([k, l]) => `<button data-act="appf" data-a="${k}" class="${S.app === k ? 'on' : ''}">${l} <small>${k ? cntA(k) : ''}</small></button>`).join('')}</div></div>
        <div class="adm-users">${list.map((u) => `<div class="adm-u"><div class="adm-u1"><b>${esc(u.name || '—')}</b><span class="adm-badge r-${esc(u.role)}">${roleName(u.role, u.ptype)}</span></div>
          <div class="adm-u2">${esc(u.email || '')}</div>
          <div class="adm-u2">📱 ${Array.isArray(u.apps) ? u.apps.map(appName).join(' · ') : `${appName('both')} <small>(${L('akaun lama', 'older account')})</small>`}</div>
          <div class="adm-u3"><span class="adm-plan">${planOf(u)}</span><small>${(u.profiles || []).length} ${L('profil', 'profiles')} · ${L('daftar', 'joined')} ${fmtDate(u.createdAt)}</small></div>
          ${planSel(u.id)}</div>`).join('') || `<p class="fine">${L('Tiada padanan.', 'No matches.')}</p>`}</div>`;
    }
    if (tab === 'reqs') body = A.reqs.length ? A.reqs.map((r) => { const ai = r.ai; return `<div class="rcptrow ${r.status || ''}">
        ${r.receipt ? `<button class="rcpt-thumb" data-act="img" data-id="${esc(r.id)}"><img src="${r.receipt}" alt="resit"></button>` : '<div class="rcpt-thumb none">🧾</div>'}
        <div class="rcpt-info"><b>${esc(r.email || '')}</b> · ${roleName(r.role)}<br>${esc(pkgName(r))} · <b>${money(r.amount)}</b> · ${fmtDate(r.at)}${r.ref ? ` · ${L('Ruj', 'Ref')}: <code>${esc(r.ref)}</code>` : ''}${r.note ? `<br><small>${esc(r.note)}</small>` : ''}
          <div class="aibox">${ai ? `🤖 ${ai.isReceipt === false ? '⚠️ ' + L('Mungkin bukan resit', 'May not be a receipt') : ''} ${ai.amount != null ? 'RM' + ai.amount : ''} ${ai.amountMatches ? '✅' : '⚠️ ' + L('jumlah berbeza', 'amount differs')}${ai.payee ? ' · ' + esc(ai.payee) : ''}${ai.date ? ' · ' + esc(ai.date) : ''}${ai.summary_ms ? `<br><small>${esc(ai.summary_ms)}</small>` : ''}` : `🤖 ${L('Semakan AI belum tersedia — semak resit sendiri.', 'AI check not available — check the receipt yourself.')}`}</div>
          <small>${{ menunggu: '⏳ ' + L('Menunggu', 'Pending'), lulus: '✅ ' + L('Diluluskan', 'Approved'), ditolak: '❌ ' + L('Ditolak', 'Rejected') }[r.status] || ''}</small></div>
        <div class="rcpt-act">${r.status === 'menunggu' || !r.status ? `<button class="btn sm primary" data-act="ok" data-id="${esc(r.id)}">✅ ${L('Luluskan', 'Approve')}</button><button class="btn sm danger" data-act="no" data-id="${esc(r.id)}">❌ ${L('Tolak', 'Reject')}</button>` : ''}<button class="btn sm" data-act="del" data-col="upgrades" data-id="${esc(r.id)}">🗑️</button></div></div>`; }).join('') : `<p class="fine">${L('Tiada permohonan.', 'No requests.')}</p>`;
    if (tab === 'fb') body = A.fb.length ? A.fb.map((f) => `<div class="fbrow ${f.status === 'selesai' ? 'done' : ''}"><div><b>${{ pepijat: '🐞', cadangan: '💡', soalan: '❓' }[f.type] || '💬'} ${esc(f.email || L('tetamu', 'guest'))}</b> · ${roleName(f.role)} · ${fmtDate(f.at)} · <code>${esc(f.page || '')}</code> · ${esc(f.ver || '')}<p>${esc(f.msg || '')}</p><small>${esc(f.profile || '')} · ${esc((f.ua || '').slice(0, 80))}</small></div><div>${f.status !== 'selesai' ? `<button class="btn sm" data-act="fbdone" data-id="${esc(f.id)}">✅ ${L('Selesai', 'Done')}</button>` : ''} <button class="btn sm" data-act="del" data-col="feedback" data-id="${esc(f.id)}">🗑️</button></div></div>`).join('') : `<p class="fine">${L('Belum ada maklum balas.', 'No feedback yet.')}</p>`;
    if (tab === 'pilot') {
      const P = A.pilot || { count: 0, max: 10, open: true, roles: {} }, R = P.roles || {}, users = A.users, fresh = !Object.keys(R).length;
      const real = (r) => users.filter((u) => u.pilot && u.role === r).length, realAll = users.filter((u) => u.pilot).length;
      const ended = P.until && P.until < Date.now(), dIso = P.until ? new Date(P.until).toISOString().slice(0, 10) : '';
      const roles = [['teacher', '👩‍🏫', L('Guru', 'Teachers')], ['parent', '👨‍👩‍👧', L('Ibu bapa', 'Parents')], ['student', '🎒', L('Murid', 'Students')]];
      const mismatch = realAll !== P.count || roles.some(([k]) => (R[k] ? R[k].n || 0 : 0) !== real(k));
      const sumMax = roles.reduce((s, [k]) => s + (R[k] && R[k].max != null ? +R[k].max : 30), 0);
      body = `<p>${L('Tempat perintis digunakan', 'Pilot places used')}: <b>${P.count}/${P.max}</b> · ${!P.open ? L('🔴 Ditutup', '🔴 Closed') : ended ? L('⏰ Tamat', '⏰ Ended') : L('🟢 Dibuka', '🟢 Open')}${P.until ? ` · ${L('hingga', 'until')} <b>${fmtDate(P.until)}</b>` : ''} · ${L('Perintis mendapat Premium untuk <b>kedua-dua app</b>.', 'Pilots get Premium in <b>both apps</b>.')}</p>
        ${P.max !== sumMax ? `<div class="notice">💡 ${L(`Jumlah maksimum kini dikira automatik = jumlah had peranan (<b>${sumMax}</b>). Tekan <b>Simpan</b> sekali untuk kemas kini (sekarang ${P.max}).`, `The overall maximum is now worked out automatically = the role limits added up (<b>${sumMax}</b>). Press <b>Save</b> once to update it (now ${P.max}).`)}</div>` : ''}
        <p class="fine">🔄 ${L('<b>Kiraan automatik:</b> setiap kali orang baharu mendaftar dan mendapat Perintis, “Digunakan” naik sendiri untuk perananya. “Sebenar” ialah bilangan perintis dalam senarai pengguna — sepatutnya sama.', '<b>Counts automatically:</b> each new sign-up that gets Pilot raises “Used” for its role by itself. “Actual” is the number of pilots in the user list — they should match.')}</p>
        <form id="admPilot" class="admpilot">
          <div class="subj-row"><label>${L('Jumlah maksimum (automatik)', 'Overall maximum (automatic)')}<input type="number" name="max" value="${sumMax}" readonly title="${L('= jumlah had peranan', '= role limits added up')}"></label>
          <label>${L('Digunakan', 'Used')}<input type="number" name="count" min="0" max="5000" value="${P.count}"></label>
          <label>📅 ${L('Tarikh tamat Perintis (pilihan)', 'Pilot end date (optional)')}<input type="date" name="until" value="${dIso}"></label>
          <label class="check"><input type="checkbox" name="open" ${P.open ? 'checked' : ''}> ${L('Dibuka', 'Open')}</label></div>
          ${fresh ? `<div class="notice">💡 ${L('Had setiap peranan belum disimpan. Dicadangkan: <b>30 guru, 30 ibu bapa, 30 murid</b> (jumlah 90). Tekan <b>Simpan</b>, kemudian “Selaraskan kiraan”.', 'Per-role limits are not saved yet. Suggested: <b>30 teachers, 30 parents, 30 students</b> (90 in all). Press <b>Save</b>, then “Match the counters”.')}</div>` : ''}
          <table class="ptab"><thead><tr><th>${L('Peranan', 'Role')}</th><th>${L('Had', 'Limit')}</th><th>${L('Digunakan (kiraan)', 'Used (counter)')}</th><th>${L('Sebenar', 'Actual')}</th></tr></thead><tbody>
          ${roles.map(([k, i, l]) => `<tr><td>${i} ${l}</td><td><input type="number" name="max_${k}" min="0" max="5000" value="${R[k] && R[k].max != null ? R[k].max : 30}"></td><td><input type="number" name="n_${k}" min="0" max="5000" value="${R[k] ? R[k].n || 0 : 0}"></td><td><b>${real(k)}</b></td></tr>`).join('')}
          </tbody></table>
          <div class="actions-row"><button class="btn primary" type="submit">💾 ${L('Simpan', 'Save')}</button>${mismatch ? `<button class="btn" type="button" data-act="pilotsync">🔄 ${L('Selaraskan kiraan dengan senarai pengguna', 'Match the counters to the user list')}</button>` : ''}</div>
        </form>
        <div class="nbox tip"><div class="nbox-t">📈 ${L('Cara menambah tempat Perintis', 'How to add more pilot places')}</div>${L('1) Tukar <b>Had</b> peranan (cth. Guru 30 → 50). 2) Pastikan <b>Jumlah maksimum</b> ≥ jumlah semua had. 3) Tanda <b>Dibuka</b> dan semak tarikh tamat. 4) Tekan <b>Simpan</b> — berkuat kuasa serta-merta untuk pendaftaran baharu.', '1) Change the role <b>Limit</b> (e.g. Teachers 30 → 50). 2) Make sure the <b>Overall maximum</b> ≥ all limits added up. 3) Tick <b>Open</b> and check the end date. 4) Press <b>Save</b> — works straight away for new sign-ups.')}</div>`;
    }
    render(`<h2 class="page-t">🛠️ Admin <small class="fine">· ${appName('both')}</small></h2>
      <div class="modesw admtabs">${tabs.map(([k, i, l, c]) => `<a href="#/admin?t=${k}" class="${k === tab ? 'on' : ''}">${i} ${l} <small>${c}</small></a>`).join('')}</div>
      <div class="card">${body}</div><div class="actions-row center"><button class="btn" data-act="reload">🔄 ${L('Muat semula', 'Refresh')}</button></div>`);
  }

  function route() { const m = /[?&]t=(\w+)/.exec(location.hash); S.tab = m ? m[1] : 'users'; view(); }

  document.addEventListener('input', (e) => { if (e.target.id === 'admQ') { S.q = e.target.value; const pos = e.target.selectionStart; view(); const i = $('#admQ'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } } });
  document.addEventListener('change', async (e) => {
    if (!e.target.matches('.admsel') || !e.target.value) return;
    const v = e.target.value, uid = e.target.dataset.uid, u = S.A.users.find((x) => x.id === uid) || {}; e.target.value = '';
    if (v === 'del') {
      if (!(await ask(L(`Padam data pengguna <b>${esc(u.email || uid)}</b> (profil, kelas, permohonan)? Tidak boleh dibatalkan. Log masuk (e-mel) dipadam di Firebase → Authentication.`, `Delete the data of <b>${esc(u.email || uid)}</b> (profiles, class, requests)? This cannot be undone. The login (e-mail) is deleted in Firebase → Authentication.`), L('Padam', 'Delete')))) return;
      try { await Sync.adminDeleteUser(uid); toast('🗑️ ' + L('Dipadam', 'Deleted')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
      return;
    }
    const [k, apps] = v.split(':'), D = 864e5, now = Date.now();
    const [plan, until, pilot] = { free: ['free', null, false], m1: ['premium', now + 31 * D, false], y1: ['premium', now + 366 * D, false], inf: ['premium', null, false], pilot: ['free', null, true] }[k];
    try { await Sync.adminSetPlan(uid, plan, until, pilot, apps || 'both'); toast('✅ ' + L('Pelan dikemas kini', 'Plan updated') + (apps ? ' · ' + appName(apps) : '')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
  });
  document.addEventListener('submit', async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
    if (f.id === 'admLogin') { try { await Sync.signIn(adminLogin(d.email), d.pw); S.A = null; view(); } catch (err) { viewLogin(err.message); } return; }
    if (f.classList.contains('orphfix')) {
      const o = S.A.orphans.find((x) => x.id === f.dataset.uid); if (!o) return;
      try { await Sync.adminRepair(o, { email: d.email, role: d.role, pilot: !!d.pilot }); toast('✅ ' + L('Akaun dilengkapkan', 'Account finished') + (d.pilot ? ' · 🎉 ' + L('Perintis', 'Pilot') : '')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
      return;
    }
    if (f.id === 'admPilot') {
      const roles = {}; ['teacher', 'parent', 'student'].forEach((k) => { roles[k] = { n: Math.max(0, +d['n_' + k] || 0), max: d['max_' + k] === '' ? 30 : Math.max(0, +d['max_' + k]) }; });
      const sumMax = Object.values(roles).reduce((a, r) => a + r.max, 0);
      try { await Sync.adminSetPilot({ max: sumMax, open: !!d.open, count: Math.max(0, +d.count || 0), until: d.until ? new Date(d.until + 'T23:59:59').getTime() : null, roles }); toast('✅ ' + L('Disimpan', 'Saved')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
    }
  });
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, A = S.A || {};
    if (a === 'lang') { lang = b.dataset.l; try { localStorage.setItem('mm_lang', lang); } catch (x) { /* */ } view(); return; }
    if (a === 'logout') { await Sync.signOut(); S.A = null; view(); return; }
    if (a === 'reload') { load(); return; }
    if (a === 'pweye') { const i = b.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.textContent = show ? '🙈' : '👁'; return; }
    if (a === 'forgot') {
      e.preventDefault(); const em = adminLogin(($('#admLogin [name=email]') || {}).value || ''), er = $('#admErr');
      if (!em) { er.textContent = L('Taip e-mel dahulu, kemudian tekan “Lupa kata laluan?”.', 'Type the e-mail first, then press “Forgot password?”.'); return; }
      try { await Sync.resetPassword(em); er.innerHTML = '<span style="color:#18a46b">📧 ' + L('Pautan set semula dihantar ke ', 'A reset link was sent to ') + esc(em) + L('. Semak juga folder Spam.', '. Check the Spam folder too.') + '</span>'; } catch (err) { er.textContent = err.message; }
      return;
    }
    if (a === 'role') { S.role = b.dataset.r; view(); return; }
    if (a === 'appf') { S.app = b.dataset.a; view(); return; }
    if (a === 'ok') {
      const r = A.reqs.find((x) => x.id === b.dataset.id); if (!r) return;
      if (!(await ask(L(`Luluskan <b>${esc(pkgName(r))}</b> (${money(r.amount)}) untuk ${esc(r.email || '')}?`, `Approve <b>${esc(pkgName(r))}</b> (${money(r.amount)}) for ${esc(r.email || '')}?`), L('Luluskan', 'Approve')))) return;
      try { const u = await Sync.adminApprove(r.id, r); toast('✅ Premium ' + L('hingga', 'until') + ' ' + fmtDate(u)); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
      return;
    }
    if (a === 'no') { if (!(await ask(L('Tolak resit ini? Premium sementara pengguna akan tamat.', 'Reject this receipt? The user\'s temporary Premium ends.'), L('Tolak', 'Reject')))) return; try { await Sync.adminReject(b.dataset.id); toast(L('Resit ditolak.', 'Receipt rejected.')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'img') { const r = A.reqs.find((x) => x.id === b.dataset.id); if (!r || !r.receipt) return; const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c rcpt-big"><img src="${r.receipt}" alt="resit"><div class="actions-row center"><button class="btn" data-n>${L('Tutup', 'Close')}</button></div></div>`; document.body.appendChild(d); d.onclick = (ev) => { if (ev.target === d || ev.target.closest('[data-n]')) d.remove(); }; return; }
    if (a === 'del') { if (!(await ask(L('Padam item ini?', 'Delete this item?'), L('Padam', 'Delete')))) return; try { await Sync.adminDel(b.dataset.col, b.dataset.id); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'fbdone') { try { await Sync.adminUpdate('feedback', b.dataset.id, { status: 'selesai' }); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); } return; }
    if (a === 'pilotsync') {
      const users = A.users || [], P = A.pilot || {}, roles = {};
      ['teacher', 'parent', 'student'].forEach((k) => { const r = (P.roles || {})[k] || {}; roles[k] = { n: users.filter((u) => u.pilot && u.role === k).length, max: r.max == null ? 30 : r.max }; });
      try { await Sync.adminSetPilot({ count: users.filter((u) => u.pilot).length, roles }); toast('✅ ' + L('Kiraan diselaraskan', 'Counters matched')); load(); } catch (err) { toast('⚠️ ' + esc(err.message)); }
    }
  });
  window.addEventListener('hashchange', () => { if (!/^#\/admin/.test(location.hash)) { location.reload(); return; } route(); });

  // load the account code shared with the apps, then start
  const s = document.createElement('script'); s.src = 'rendah/js/sync.js?v=' + Date.now(); // always the newest
  s.onload = async () => {
    window.Sync.onAuth = () => { S.A = null; view(); };
    render(`<h2 class="page-t">🛠️ Admin</h2><p class="fine">${L('Memuatkan…', 'Loading…')}</p>`);
    try { await Sync.init(); } catch (e) { return render(`<div class="notice">⚠️ ${esc(e.message)}</div>`); }
    route();
  };
  document.head.appendChild(s);
})();

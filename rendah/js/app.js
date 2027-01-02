/* MateMagik — main app (hash router, profiles, objective & subjective practice, tests, print, report, BM/EN) */
(function () {
  const { R, G } = window.ENGINE;
  const C = window.CURRICULUM;
  const CFG = window.MM_CONFIG || {};
  const Sync = window.Sync;
  const L = (a, b) => window.L(a, b);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const math = (s) => String(s).replace(/(\d+)\/(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
  const LET = 'ABCD';
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fmtDate = (ms) => new Date(ms).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtDur = (s) => L(`${Math.floor(s / 60)} min ${s % 60} saat`, `${Math.floor(s / 60)} min ${s % 60} s`);
  const pct = (c, n) => (n ? Math.round((c / n) * 100) : 0);
  const unitOf = (t, id) => C[t] && C[t].units.find((u) => u.id === id);

  // ---------------- storage ----------------
  const Store = {
    key: (id) => 'mm_p_' + String(id).toLowerCase(),
    list() { try { return JSON.parse(localStorage.getItem('mm_list') || '[]'); } catch { return []; } },
    get(e) { try { return JSON.parse(localStorage.getItem(this.key(e))); } catch { return null; } },
    put(p, local) {
      p.updatedAt = Date.now();
      try {
        localStorage.setItem(this.key(p.id), JSON.stringify(p));
        const l = this.list().filter((x) => x !== p.id); l.unshift(p.id);
        localStorage.setItem('mm_list', JSON.stringify(l.slice(0, 12)));
        localStorage.setItem('mm_current', p.id);
      } catch (e) { toast(L('⚠️ Storan penuh atau disekat — muat turun sandaran di Profil.', '⚠️ Storage is full or blocked — download a backup from Profile.')); }
      if (!local) Sync && Sync.push(p); // local = save on this device only (time ticks); the cloud gets it with the next real save
    },
    current() { try { return localStorage.getItem('mm_current'); } catch { return null; } },
    clearCurrent() { try { localStorage.removeItem('mm_current'); } catch { /* */ } },
    remove(id) { try { localStorage.removeItem(this.key(id)); localStorage.setItem('mm_list', JSON.stringify(this.list().filter((x) => x !== id))); if (localStorage.getItem('mm_current') === id) localStorage.removeItem('mm_current'); } catch { /* */ } },
    findByNameDob(name, dob) { return this.list().map((id) => this.get(id)).find((p) => p && p.dob === dob && normName(p.name) === normName(name)) || null; },
    migrate() { // old versions used the e-mail as the key
      try {
        const l = this.list(); let changed = false;
        const out = l.map((k) => { if (!k.includes('@')) return k; const p = this.get(k); if (!p) return null; p.id = p.id || newId(); delete p.email; localStorage.setItem(this.key(p.id), JSON.stringify(p)); localStorage.removeItem(this.key(k)); if (localStorage.getItem('mm_current') === k) localStorage.setItem('mm_current', p.id); changed = true; return p.id; }).filter(Boolean);
        if (changed) localStorage.setItem('mm_list', JSON.stringify(out));
      } catch { /* */ }
    },
  };
  const normName = (n) => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const newId = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = (n) => Array.from({ length: n }, () => a[Math.floor(Math.random() * a.length)]).join(''); return `MM-${r(4)}-${r(4)}-${r(4)}`; };
  // Malaysian schools: Tahun 1 in the calendar year the child turns 7.
  const ageThisYear = (dob) => new Date().getFullYear() - +String(dob).slice(0, 4);
  const tahunFromDob = (dob) => Math.min(6, Math.max(1, ageThisYear(dob) - 6));
  const syncTahun = (p) => { if (p && p.dob && p.tahunAuto !== false) p.tahun = tahunFromDob(p.dob); return p; };
  const newProfile = (name, dob, tahun, auto = true) => ({ id: newId(), name, dob, tahunAuto: auto, tahun: +tahun, createdAt: Date.now(), updatedAt: Date.now(), xp: 0, streak: { last: '', count: 0 }, units: {}, tests: [], games: {}, sound: true });

  const S = { p: null, session: null, test: null, deferredInstall: null, navFresh: true };

  // ---------------- helpers ----------------
  function toast(msg) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
  function go(h) { location.hash = h; }
  function ask(msg, yes, no) {
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'gover modal';
      d.innerHTML = `<div class="gover-c"><p style="font-weight:800;font-size:18px">${msg}</p><div class="actions-row center"><button class="btn primary" data-y>${yes || L('Ya', 'Yes')}</button><button class="btn" data-n>${no || L('Batal', 'Cancel')}</button></div></div>`;
      document.body.appendChild(d);
      d.querySelector('[data-y]').onclick = () => { d.remove(); res(true); };
      d.querySelector('[data-n]').onclick = () => { d.remove(); res(false); };
    });
  }
  // install: Android -> latest APK from GitHub Release; others -> web app (PWA)
  const IS_NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) || !!window.AndroidBridge; // AndroidBridge: the app, even before Capacitor is ready
  const IS_ANDROID = /Android/i.test(navigator.userAgent);
  const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canInstall = () => !IS_NATIVE && ((IS_ANDROID && CFG.apkUrl) || S.deferredInstall);
  function openInstall() {
    const d = document.createElement('div'); d.className = 'gover modal';
    const apk = CFG.apkUrl ? `<a class="btn primary big" href="${CFG.apkUrl}" data-apk>🤖 ${L('Muat turun APK Android (terkini)', 'Download Android APK (latest)')}<small class="apk-ver" style="display:block;font-size:13px;font-weight:700;opacity:.9">${CFG.apkVersion ? L('Versi ', 'Version ') + esc(CFG.apkVersion) : L('Menyemak versi…', 'Checking version…')}</small></a>
      <p class="fine">${L('Selepas muat turun, buka fail <b>MateMagik.apk</b> dan tekan <b>Pasang</b>. Jika diminta, benarkan <i>Pasang apl tidak diketahui</i>. Log masuk dengan e-mel yang sama untuk teruskan kemajuan.', 'After downloading, open <b>MateMagik.apk</b> and tap <b>Install</b>. If asked, allow <i>Install unknown apps</i>. Sign in with the same email to continue your progress.')}</p>` : '';
    const pwa = S.deferredInstall ? `<button class="btn" data-pwa>🌐 ${L('Pasang sebagai web app', 'Install as web app')}</button>` : '';
    const ios = IS_IOS ? `<p class="fine">${L('<b>iPhone / iPad:</b> tekan butang Kongsi → <i>Add to Home Screen</i>.', '<b>iPhone / iPad:</b> tap Share → <i>Add to Home Screen</i>.')}</p>` : '';
    d.innerHTML = `<div class="gover-c install-c"><p style="font-weight:800;font-size:19px">📱 ${L('Pasang MateMagik', 'Install MateMagik')}</p>${IS_IOS ? '' : apk}${pwa}${ios}<p class="fine" style="text-align:center">🌐 ${L('Versi laman', 'Site version')}: <b>${esc(CFG.webVersion || '-')}</b></p><div class="actions-row center"><button class="btn" data-n>${L('Tutup', 'Close')}</button></div></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
    d.querySelector('[data-n]').onclick = () => d.remove();
    const vEl = d.querySelector('.apk-ver');
    if (vEl && CFG.versionUrl) fetch(CFG.versionUrl + '?t=' + Date.now(), { cache: 'no-store' }).then((r) => r.json()).then((info) => { if (info && info.version) { CFG.apkVersion = info.version; vEl.textContent = L('Versi ', 'Version ') + info.version; } else vEl.remove(); }).catch(() => { if (!CFG.apkVersion) vEl.remove(); });
    const a = d.querySelector('[data-apk]'); if (a) a.onclick = () => { setTimeout(() => d.remove(), 300); toast(L('⬇ Memuat turun MateMagik.apk…', '⬇ Downloading MateMagik.apk…')); };
    const w = d.querySelector('[data-pwa]'); if (w) w.onclick = async () => { d.remove(); S.deferredInstall.prompt(); await S.deferredInstall.userChoice; S.deferredInstall = null; render(); };
  }
  // ---------- APK auto-update (Android app only) ----------
  const UPD = { checking: false, modal: null };
  const verNum = (v) => String(v || '').replace(/^v/i, '').split('.').map((x) => parseInt(x, 10) || 0);
  const newer = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  const appVersion = () => { try { return (window.AndroidBridge && AndroidBridge.appVersion && AndroidBridge.appVersion()) || ''; } catch (e) { return ''; } };
  async function checkUpdate(manual) {
    const cur = appVersion();
    if (!IS_NATIVE || !cur || !CFG.versionUrl || UPD.checking || UPD.modal) { if (manual && !cur) toast(L('Semakan kemas kini hanya dalam app Android.', 'Update check works in the Android app only.')); return; }
    const now = Date.now(), last = +(localStorage.getItem('mm_upd_last') || 0);
    if (!manual && now - last < 3 * 3600e3) return;
    UPD.checking = true;
    try {
      const r = await fetch(CFG.versionUrl + '?t=' + now, { cache: 'no-store' });
      const info = await r.json();
      localStorage.setItem('mm_upd_last', String(now));
      if (info && info.version && newer(info.version, cur)) {
        if (!manual && localStorage.getItem('mm_upd_snooze') === info.version + '|' + today()) return;
        showUpdate(info, cur);
      } else if (manual) toast(L(`✅ Anda guna versi terkini (${cur}).`, `✅ You have the latest version (${cur}).`));
    } catch (e) { if (manual) toast(L('Tidak dapat semak kemas kini. Periksa internet.', 'Could not check for updates. Check the internet.')); }
    finally { UPD.checking = false; }
  }
  function showUpdate(info, cur) {
    const d = document.createElement('div'); d.className = 'gover modal'; UPD.modal = d;
    const notes = L(info.notes_ms || '', info.notes_en || info.notes_ms || '');
    d.innerHTML = `<div class="gover-c install-c"><p style="font-weight:800;font-size:20px">🎉 ${L('Versi baharu tersedia!', 'New version available!')}</p>
      <p>${L('Versi anda', 'Your version')}: <b>${esc(cur)}</b> → ${L('Baharu', 'New')}: <b>${esc(info.version)}</b></p>
      ${notes ? `<p class="fine">${esc(notes)}</p>` : ''}
      <div class="updbar" hidden><div class="updfill"></div></div><p class="updmsg fine"></p>
      <div class="actions-row center"><button class="btn primary" data-go>⬇ ${L('Kemas kini sekarang', 'Update now')}</button><button class="btn" data-later>${L('Nanti', 'Later')}</button></div>
      <p class="fine">${L('Kemajuan murid tidak hilang.', 'Pupil progress is not lost.')}</p></div>`;
    document.body.appendChild(d);
    const close = () => { d.remove(); UPD.modal = null; window.MM_onUpdate = null; };
    const url = info.apk || CFG.apkUrl;
    const bar = d.querySelector('.updbar'), fill = d.querySelector('.updfill'), msg = d.querySelector('.updmsg'), go = d.querySelector('[data-go]');
    d.querySelector('[data-later]').onclick = () => { localStorage.setItem('mm_upd_snooze', info.version + '|' + today()); close(); };
    window.MM_onUpdate = (state, pct) => {
      if (state === 'progress') { bar.hidden = false; fill.style.width = pct + '%'; msg.textContent = L(`Memuat turun… ${pct}%`, `Downloading… ${pct}%`); }
      else if (state === 'perm') msg.innerHTML = L('Benarkan <b>MateMagik</b> memasang apl (hidupkan suis), kemudian tekan butang kembali ◀.', 'Allow <b>MateMagik</b> to install apps (turn the switch on), then press back ◀.');
      else if (state === 'install') { msg.textContent = L('Tekan "Kemas kini" / "Pasang" pada skrin Android.', 'Tap "Update" / "Install" on the Android screen.'); go.disabled = false; go.textContent = L('🔁 Cuba lagi', '🔁 Try again'); }
      else if (state === 'error') { msg.textContent = L('Muat turun gagal. Cuba lagi, atau muat turun melalui pelayar.', 'Download failed. Try again, or download with the browser.'); go.disabled = false; go.textContent = L('🌐 Buka dalam pelayar', '🌐 Open in browser'); go.dataset.browser = '1'; }
    };
    go.onclick = () => {
      if (go.dataset.browser || !(window.AndroidBridge && AndroidBridge.installUpdate)) { window.open(url, '_blank'); return; }
      go.disabled = true; bar.hidden = false; msg.textContent = L('Memuat turun…', 'Downloading…');
      AndroidBridge.installUpdate(url);
    };
  }
  // ---------- website update notices ----------
  function banner(id, html, btnLabel, onBtn) {
    if (document.getElementById(id)) return;
    const b = document.createElement('div'); b.className = 'updbanner'; b.id = id;
    b.innerHTML = `<span>${html}</span><button class="btn primary sm" data-b>${btnLabel}</button><button class="x" aria-label="${L('Tutup', 'Close')}" data-x>✕</button>`;
    document.body.appendChild(b);
    b.querySelector('[data-b]').onclick = () => onBtn(b);
    b.querySelector('[data-x]').onclick = () => b.remove();
  }
  // new APK published -> show download link to Android visitors of the website
  async function checkWebApk() {
    if (IS_NATIVE || !CFG.versionUrl) return;
    try {
      const info = await (await fetch(CFG.versionUrl + '?t=' + Date.now(), { cache: 'no-store' })).json();
      if (info && info.apk) CFG.apkUrl = info.apk; // exact download link of the newest APK
      if (!IS_ANDROID || !info || !info.version || localStorage.getItem('mm_apk_seen') === info.version) return;
      const url = info.apk || CFG.apkUrl;
      banner('apkBanner', `📱 ${L('APK Android baharu', 'New Android APK')} <b>v${esc(info.version)}</b>${info.notes_ms ? ' — ' + esc(L(info.notes_ms, info.notes_en || info.notes_ms)) : ''}`, `⬇ ${L('Muat turun', 'Download')}`,
        (b) => { localStorage.setItem('mm_apk_seen', info.version); b.remove(); window.location.href = url; });
      document.querySelector('#apkBanner [data-x]').addEventListener('click', () => localStorage.setItem('mm_apk_seen', info.version));
    } catch (e) { /* offline */ }
  }
  // new website version (service worker updated) -> offer refresh
  // New site version? Check config.js now and then (works in the browser AND in the Android app, which has no
  // service worker). Safe page → reload by itself; in a game / test → a banner with a Refresh button.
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
        const busy = /^#\/(latihan|ujian|kbat|main\/|live|sertai|kanak|piksel|kancil)/.test(location.hash) || !!document.querySelector('.gover.modal') || document.documentElement.classList.contains('pk-open');
        const go2 = () => { S.reloading = true; try { window.Sync && Sync.flush && Sync.flush(); } catch (e) { /* */ } const clear = window.caches ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))).catch(() => {}) : Promise.resolve();
          // the Android app keeps files for up to 10 min (no service worker): fetch every file fresh first, so the reload really gets the new version
          const urls = [location.href.split('#')[0], ...[...document.scripts].map((x) => x.src), ...[...document.querySelectorAll('link[rel=stylesheet]')].map((x) => x.href)].filter((u) => u && u.startsWith(location.origin));
          try { sessionStorage.setItem('mm_vr', m[1]); sessionStorage.setItem('mm_vr_hash', location.hash); } catch (e) { /* */ }
          clear.then(() => Promise.all(urls.map((u) => fetch(u, { cache: 'reload' }).catch(() => {})))).then(() => setTimeout(() => location.reload(), 150)); };
        let tried = ''; try { tried = sessionStorage.getItem('mm_vr') || ''; } catch (e) { /* */ }
        if (tried === m[1]) { shown = true; return; } // already reloaded once for this version — never loop
        const active = Date.now() - lastTouch < 90e3; // someone is tapping around right now → never pull the page from under them
        if (!busy && !active) { go2(); return; }
        shown = true; banner('webBanner', `🆕 ${L('Versi baharu MateMagik sudah sedia!', 'A new version of MateMagik is ready!')}`, `🔄 ${L('Muat semula', 'Refresh')}`, go2);
      } catch (e) { /* offline */ }
    };
    S.checkSite = () => { shown = false; return check(); }; // also run by the 'Check for updates' button
    setTimeout(check, 2500); setInterval(check, 4 * 60e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }
  function watchWebUpdate() {
    if (IS_NATIVE || !('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;
      // safe moments (login page, home, notes…) → refresh by itself; during a quiz/test/game → ask first
      const busy = /^#\/(latihan|ujian|kbat|main\/|live|sertai|kanak)/.test(location.hash) || !!document.querySelector('.gover.modal');
      if (!busy && !S.reloading) { S.reloading = true; try { window.Sync && Sync.flush && Sync.flush(); } catch (e) { /* */ } setTimeout(() => location.reload(), 300); return; }
      banner('webBanner', `🆕 ${L('Versi baharu MateMagik sudah sedia!', 'A new version of MateMagik is ready!')}`, `🔄 ${L('Muat semula', 'Refresh')}`, () => { if (window.Sync && Sync.flush) { try { Sync.flush(); } catch (e) {} } location.reload(); });
    });
    navigator.serviceWorker.ready.then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { reg.update().catch(() => {}); checkWebApk(); } });
      setInterval(() => reg.update().catch(() => {}), 10 * 60e3);
    }).catch(() => {});
  }
    // friendly date-of-birth picker: Day / Month / Year dropdowns (year shows the school Year)
  const MONTHS = () => L(['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
  function dobPicker(val, detect = true, adult = false) {
    const [y, m, d] = (val || '').split('-').map(Number), Y = new Date().getFullYear();
    const years = []; for (let yy = adult ? Y - 16 : Y - 4; yy >= (adult ? Y - 90 : Y - 15); yy--) years.push(yy);
    if (y && !years.includes(y)) years.push(y);
    const tLabel = (yy) => { if (adult) return ''; const age = Y - yy; return age < 7 ? L('pra', 'pre') : age > 12 ? L('SM', 'Sec') : `${L('T', 'Y')}${age - 6}`; };
    return `<fieldset class="dob"><legend>🎂 ${L('Tarikh lahir', 'Date of birth')}</legend>
      <div class="dob-row">
        <label><span>${L('Hari', 'Day')}</span><select data-dob="d" required><option value="">--</option>${Array.from({ length: 31 }, (_, i) => `<option ${d === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label>
        <label><span>${L('Bulan', 'Month')}</span><select data-dob="m" required><option value="">--</option>${MONTHS().map((mn, i) => `<option value="${i + 1}" ${m === i + 1 ? 'selected' : ''}>${mn}</option>`).join('')}</select></label>
        <label><span>${L('Tahun lahir', 'Birth year')}</span><select data-dob="y" required><option value="">--</option>${years.map((yy) => `<option value="${yy}" ${y === yy ? 'selected' : ''}>${yy}${tLabel(yy) ? ` (${tLabel(yy)})` : ''}</option>`).join('')}</select></label>
      </div><input type="hidden" name="dob" value="${esc(val || '')}" ${detect ? 'id="dobIn"' : ''}></fieldset>`;
  }
  function ageText(dob) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob || '')) return '—';
    const [y, m, d] = dob.split('-').map(Number), now = new Date();
    let Y = now.getFullYear() - y, M = now.getMonth() + 1 - m, D = now.getDate() - d;
    if (D < 0) { M--; D += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (M < 0) { Y--; M += 12; }
    if (Y < 0) return '—';
    return `${Y} ${L('tahun', 'years')} ${M} ${L('bulan', 'months')} ${D} ${L('hari', 'days')}`;
  }
  // ⏱ time in the app: counted only while the page is visible and someone touched it in the last 2 minutes
  let lastAct = Date.now(), tickN = 0;
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((ev) => document.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => {
    if (!S.p || document.visibilityState !== 'visible' || Date.now() - lastAct > 120000) return;
    const k = today(); S.p.time = S.p.time || {}; S.p.time[k] = (S.p.time[k] || 0) + 20;
    if (++tickN % 3 === 0) { const keys = Object.keys(S.p.time).sort(); keys.slice(0, Math.max(0, keys.length - 60)).forEach((x) => delete S.p.time[x]); Store.put(S.p, tickN % 15 !== 0); } // cloud: every 5 minutes (or with any real progress)
  }, 20000);
  // pupil ID: tell at once whether it is free
  let idChkT = 0;
  document.addEventListener('input', (e) => {
    const i = e.target; if (!i.matches || !i.matches('[data-idcheck]')) return;
    const v = i.value.trim().toLowerCase(), hint = i.parentElement.querySelector('.idhint'); if (i.value !== i.value.toLowerCase()) i.value = i.value.toLowerCase();
    clearTimeout(idChkT); hint.className = 'idhint';
    if (!v) { hint.textContent = ''; return; }
    if (!/^[a-z0-9][a-z0-9._-]{3,19}$/.test(v)) { hint.className = 'idhint bad'; hint.textContent = L('4–20 aksara: huruf kecil, nombor, titik, - atau _', '4–20 characters: small letters, numbers, dot, - or _'); return; }
    hint.textContent = L('Menyemak…', 'Checking…');
    idChkT = setTimeout(async () => {
      const taken = await Sync.idTaken(v); if (i.value.trim().toLowerCase() !== v) return;
      if (taken === null) { hint.textContent = ''; return; }
      hint.className = 'idhint ' + (taken ? 'bad' : 'good');
      hint.textContent = taken ? '❌ ' + L(`“${v}” sudah digunakan — cuba ${v}${Math.floor(Math.random() * 90 + 10)}`, `“${v}” is taken — try ${v}${Math.floor(Math.random() * 90 + 10)}`) : '✅ ' + L('ID ini tersedia', 'This ID is free');
    }, 450);
  });
  document.addEventListener('change', (e) => { // homework: the topic list follows the chosen child's year
    if (e.target.matches && e.target.matches('#famTaskForm [name=kid]')) { S.hwKid = e.target.value; rerenderKeepScroll(); }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.matches('#rcptForm input[type=file]') && e.target.files[0]) { const u = URL.createObjectURL(e.target.files[0]); const pv = $('#rcptPrev'); if (pv) pv.innerHTML = `<img src="${u}" alt="">`; return; }
    if (e.target.matches('[data-retopic]')) { go(`#/ujian?t=${e.target.value}`); return; }
    const sel = e.target.closest('[data-dob]'); if (!sel) return;
    const fs = sel.closest('.dob'), g = (k) => +fs.querySelector(`[data-dob="${k}"]`).value;
    const y = g('y'), m = g('m'); let d = g('d');
    if (y && m && d) {
      const maxD = new Date(y, m, 0).getDate();
      if (d > maxD) { d = maxD; fs.querySelector('[data-dob="d"]').value = String(d); }
      const hid = fs.querySelector('input[name=dob]'); hid.value = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const ao = $('#ageOut'); if (ao) ao.textContent = ageText(hid.value);
      hid.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  function askPassword(msg, btn) {
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'gover modal';
      d.innerHTML = `<form class="gover-c" autocomplete="off"><p style="font-weight:800;font-size:17px">${msg}</p><label>${L('Kata laluan', 'Password')}<input type="password" name="pw" required minlength="6" autocomplete="current-password"></label><label class="check"><input type="checkbox" name="sure" required> ${L('Saya faham, data tidak boleh dipulihkan.', 'I understand the data cannot be recovered.')}</label><div class="actions-row center"><button class="btn danger" type="submit">${btn || L('Padam selama-lamanya', 'Delete forever')}</button><button class="btn" type="button" data-n>${L('Batal', 'Cancel')}</button></div></form>`;
      document.body.appendChild(d);
      const f = d.querySelector('form'); f.pw.focus();
      f.onsubmit = (e) => { e.preventDefault(); e.stopPropagation(); const v = f.pw.value; d.remove(); res(v); };
      d.querySelector('[data-n]').onclick = () => { d.remove(); res(null); };
    });
  }
  /** The parent or teacher types the child's new password (or keeps the random suggestion). Resolves to the password or null. */
  function askKidPassword(name) {
    const rnd = () => Sync.pwSuggest();
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'gover modal';
      d.innerHTML = `<form class="gover-c" autocomplete="off"><p style="font-weight:800;font-size:17px">✏️ ${L('Tukar kata laluan', 'Change password')}${name ? ' — ' + esc(name) : ''}</p>
        <label>${L('Kata laluan baharu', 'New password')}<input type="text" name="pw" required minlength="8" maxlength="30" autocomplete="off" autocapitalize="off" spellcheck="false" value="${rnd()}"></label>
        <p class="fine">${L('Taip kata laluan yang mudah diingati anak (8–30 aksara, tanpa jarak, bukan nombor sahaja), atau tekan 🎲 untuk cadangan rawak. Kata laluan lama tidak akan berfungsi lagi.', 'Type a password your child will remember (8–30 characters, no spaces, not only numbers), or tap 🎲 for a random one. The old password will stop working.')}</p>
        <p class="fine pwerr" style="color:#c0392b;font-weight:700" hidden></p>
        <div class="actions-row center"><button type="button" class="btn" data-r>🎲 ${L('Rawak', 'Random')}</button><button class="btn primary">${L('Tetapkan', 'Set it')}</button><button type="button" class="btn ghost" data-n>${L('Batal', 'Cancel')}</button></div></form>`;
      document.body.appendChild(d);
      const f = d.querySelector('form'), er = d.querySelector('.pwerr'); f.pw.focus(); f.pw.select();
      d.querySelector('[data-r]').onclick = () => { f.pw.value = rnd(); er.hidden = true; f.pw.focus(); };
      f.pw.oninput = () => { er.hidden = true; };
      f.onsubmit = (e) => {
        e.preventDefault(); e.stopPropagation(); const v = f.pw.value.trim();
        const bad = v.length > 30 ? L('Paling banyak 30 aksara.', 'At most 30 characters.') : /\s/.test(v) ? L('Jangan guna jarak (space).', 'No spaces, please.') : Sync.pwCheck(v, name);
        if (bad) { er.textContent = '⚠️ ' + bad; er.hidden = false; f.pw.focus(); return; }
        d.remove(); res(v);
      };
      d.querySelector('[data-n]').onclick = () => { d.remove(); res(null); };
    });
  }
  /** Delete one pupil from the account, after the parent re-enters the account password. */
  async function deleteKidWithPassword(k) {
    const pw = await askPassword(L(`🗑️ Padam murid <b>${esc(k.name)}</b> (${T(k.tahun)})?<br><span class="fine">Semua kemajuan, ujian, pelekat dan sijil murid ini akan dipadam. Masukkan kata laluan akaun untuk sahkan.</span>`, `🗑️ Delete the pupil <b>${esc(k.name)}</b> (${T(k.tahun)})?<br><span class="fine">All of this pupil's progress, tests, stickers and certificates will be deleted. Enter the account password to confirm.</span>`), L('Padam murid', 'Delete pupil'));
    if (!pw) return false;
    try { await Sync.verifyPassword(pw); }
    catch (err) { toast('⚠️ ' + esc(err.message)); return false; }
    try { await Sync.removeProfile(k.id); } catch (err) { toast('⚠️ ' + esc(err.message)); return false; }
    Store.remove(k.id);
    toast(L(`🗑️ ${esc(k.name)} telah dipadam.`, `🗑️ ${esc(k.name)} was deleted.`));
    return true;
  }
  function beep(ok) { if (window.SFX) ok ? SFX.correct() : SFX.wrong(); }
  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti';
    const em = ['🎉', '⭐', '✨', '🌟', '🎊'];
    for (let i = 0; i < 28; i++) { const s = document.createElement('span'); s.textContent = em[i % em.length]; s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 0.6 + 's'; s.style.fontSize = 18 + Math.random() * 18 + 'px'; box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3200);
  }
  // seasonal characters: each day of learning in the season counts once
  function seasonCheck(p, d) {
    if (!window.AVATAR || !p) return;
    const got = AVATAR.seasonTick(p, d || today()), z = AVATAR.seasonNow();
    if (got.length) { Store.put(p); setTimeout(() => { toast(`${z.i} ${L('Watak musim baharu', 'New season character')}: ${got.map((c) => c[0] + ' ' + L(c[1], c[2])).join(', ')}!`); window.SFX && SFX.grow && SFX.grow(); }, 1400); }
  }
  function touchStreak() {
    const p = S.p, d = today();
    if (p.streak.last === d) return;
    const y = new Date(Date.now() - 864e5); const ys = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
    p.streak.count = p.streak.last === ys ? p.streak.count + 1 : 1;
    p.streak.last = d;
    seasonCheck(p, d);
    setTimeout(() => award(p.streak.count >= 7 ? 2 : p.streak.count >= 3 ? 1 : 0, L(`Hadiah harian — 🔥 ${p.streak.count} hari berturut-turut`, `Daily gift — 🔥 ${p.streak.count}-day streak`)), 0);
  }
  const level = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
  // ---- profile picture: fun characters (no photos of children are uploaded) ----
  const AVS = ['🐱', '🐶', '🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🐨', '🐰', '🐻', '🐧', '🐹', '🐮', '🐷', '🐔', '🐢', '🐙', '🦋', '🐞', '🐳', '🦉', '🦄', '🐲'];
  const AVS_LOCK = [['🦖', 3], ['🚀', 4], ['🤖', 5], ['🧙', 6], ['🦸', 8], ['🥷', 10], ['🧚', 12], ['👑', 15]]; // unlocked by level
  const AVBG = ['#ffd6e0', '#ffe8c2', '#fff3b0', '#d6f5d6', '#cdeffd', '#dcd6ff', '#f3d6ff', '#e8e8ef'];
  const avOf = (p) => (p && p.avatar && (p.avatar.e || p.avatar.chibi) ? p.avatar : { e: (p && p.role === 'teacher') ? '🧑‍🏫' : '🐱', bg: AVBG[[...String((p && p.id) || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0) % AVBG.length] });
  const frameOf = (p) => { if (!p || !p.frame || !PREM() || !window.AVATAR) return null; const f = AVATAR.FRAMES.find((x) => x.id === p.frame); return f && AVATAR.activity(p) >= f.need ? f : null; };
  const avHtml = (p, cls = '', noFrame) => { const a = avOf(p), f = noFrame ? null : frameOf(p) || (p && p.frameShow && window.AVATAR ? AVATAR.FRAMES.find((x) => x.id === p.frameShow) : null);
    const inner = a.chibi && window.AVATAR ? AVATAR.chibiSVG(a.chibi) : esc(a.e);
    return `<span class="av ${cls} ${a.chibi ? 'chibi-av' : ''} ${f ? 'fr fr-' + f.id : ''}" style="background:${esc(a.bg || '#e8e8ef')}">${inner}${f && !/\bsm\b/.test(cls) && window.AVATAR.frameFx ? AVATAR.frameFx(f.id) : ''}</span>`; };
  function openAvatar() { go('#/avatar'); }
  // seasonal characters in the picker: this season's four + any kept from earlier seasons
  function seasonPicker() {
    const A = window.AVATAR; if (!A || !A.SEASONS) return '';
    const p = S.p; seasonCheck(p); const z = A.seasonNow(), own = p.seasonOwn || [], n = A.seasonDays(p), D = S.avD;
    const past = A.SEASONS.filter((x) => x.id !== z.id).flatMap((x) => x.chars).filter(([e]) => own.includes(e));
    return `<div class="season-box" style="--sbg:${z.bg}"><div class="season-h"><span class="season-i">${z.i}</span><div><b>${L('Watak musim ini', 'This season\'s characters')}: ${L(z.ms, z.en)}</b><small>${L(z.when[0], z.when[1])} · ${L(`Kamu sudah belajar ${n} hari musim ini`, `You have learned on ${n} days this season`)}</small></div></div>
      <div class="avgrid season">${z.chars.map(([e, ms, en], k) => own.includes(e) ? `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}" title="${esc(L(ms, en))}">${e}</button>` : `<button disabled class="lock" title="${esc(L(ms, en))}">${e}<small>${n}/${A.SEASON_NEED[k]} ${L('hari', 'days')}</small></button>`).join('')}</div>
      ${past.length ? `<small class="fine">${L('Dari musim lepas', 'From past seasons')}:</small><div class="avgrid season">${past.map(([e, ms, en]) => `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}" title="${esc(L(ms, en))}">${e}</button>`).join('')}</div>` : ''}</div>`;
  }
  // ---------- avatar maker: Chibi (with AI) · Characters · Frames ----------
  function viewAvatarMaker(params) {
    const A = window.AVATAR, p = S.p, lv = level(p.xp || 0), cur = avOf(p);
    if (!S.avD || S.avD.pid !== p.id) S.avD = { pid: p.id, mode: cur.chibi ? 'chibi' : 'emoji', e: cur.e || '🐱', bg: cur.bg || AVBG[4], c: { ...A.DEF, ...(cur.chibi || {}) }, frame: p.frame || '' };
    const D = S.avD, tab = params.get('tab') || 'wajah';
    const draft = { id: p.id, avatar: D.mode === 'chibi' ? { chibi: D.c, bg: 'transparent' } : { e: D.e, bg: D.bg }, frameShow: D.frame && PREM() ? D.frame : '' };
    const act = A.activity(p), unl = A.frameUnlocked(p).map((f) => f.id);
    const opt = (k, j, label) => { const key = `${k}:${j}`, need = A.PART_LOCK[key]; const locked = need && lv < need; return `<button class="avopt ${D.c[k] === j ? 'on' : ''} ${locked ? 'lock' : ''}" ${locked ? 'disabled' : ''} data-act="avpart" data-k="${k}" data-v="${j}">${esc(label)}${locked ? ` <small>🔒T${need}</small>` : ''}</button>`; };
    const sw = (k, list) => `<div class="avsw">${list.map((c, j) => `<button data-act="avpart" data-k="${k}" data-v="${j}" class="${D.c[k] === j ? 'on' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>`;
    const P = A.PARTS, nm = (k, j) => L(P[k][j][0], P[k][j][1]);
    const chibiTabs = { wajah: '😊 ' + L('Wajah', 'Face'), rambut: '💇 ' + L('Rambut', 'Hair'), baju: '👕 ' + L('Baju', 'Outfit'), aksesori: '✨ ' + L('Aksesori', 'Extras') };
    const chibiPanel = {
      wajah: `<h4>${L('Warna kulit', 'Skin tone')}</h4>${sw('skin', A.SKIN)}<h4>${L('Mata', 'Eyes')}</h4><div class="avopts">${P.eyes.map((x, j) => opt('eyes', j, nm('eyes', j))).join('')}</div><h4>${L('Mulut', 'Mouth')}</h4><div class="avopts">${P.mouth.map((x, j) => opt('mouth', j, nm('mouth', j))).join('')}</div><label class="check"><input type="checkbox" data-act="avblush" ${D.c.blush ? 'checked' : ''}> ${L('Pipi merah', 'Rosy cheeks')}</label>`,
      rambut: `<h4>${L('Gaya', 'Style')}</h4><div class="avopts">${P.hair.map((x, j) => opt('hair', j, nm('hair', j))).join('')}</div><h4>${L('Warna rambut / tudung', 'Hair / hijab colour')}</h4>${sw('hairC', A.HAIRC)}`,
      baju: `<h4>${L('Pakaian', 'Outfit')}</h4><div class="avopts">${P.outfit.map((x, j) => opt('outfit', j, nm('outfit', j))).join('')}</div><h4>${L('Warna', 'Colour')}</h4>${sw('outC', A.OUTC)}`,
      aksesori: `<h4>${L('Aksesori', 'Accessory')}</h4><div class="avopts">${P.acc.map((x, j) => opt('acc', j, nm('acc', j))).join('')}</div><h4>${L('Latar', 'Background')}</h4>${sw('bg', A.BG)}`,
    };
    return shell(`
      <h2 class="page-t">🎨 ${L('Gambar Profil Saya', 'My Profile Picture')}</h2>
      <div class="avmaker">
        <div class="card avstage"><div class="avbig">${avHtml(draft, 'xxl')}</div>
          <div class="modesw center"><button data-act="avmode" data-m="chibi" class="${D.mode === 'chibi' ? 'on' : ''}">🧒 Chibi</button><button data-act="avmode" data-m="emoji" class="${D.mode === 'emoji' ? 'on' : ''}">🐾 ${L('Watak haiwan', 'Animal')}</button></div>
          <div class="actions-row center"><button class="btn primary big" data-act="avsave">💾 ${L('Simpan', 'Save')}</button>${D.mode === 'chibi' ? `<button class="btn" data-act="avrand">🎲 ${L('Rawak', 'Random')}</button>` : ''}</div>
          ${D.mode === 'chibi' ? `<form id="avAi" class="avai"><b>🤖 ${L('Minta AI reka chibi', 'Ask AI to design a chibi')}</b>
            <textarea name="d" maxlength="160" rows="2" placeholder="${L('Contoh: budak perempuan bertudung ungu, suka angkasa, ceria', 'e.g. a cheerful girl with a purple hijab who loves space')}"></textarea>
            <button class="btn sm primary" type="submit">✨ ${L('Reka untuk saya', 'Design it for me')}</button><small class="fine">🔒 ${L('Jangan tulis nama sebenar. Tiada gambar dimuat naik — AI hanya pilih bahagian chibi.', 'Don\'t write real names. No photos are uploaded — the AI only picks chibi parts.')}</small><div class="err" id="avErr"></div></form>` : ''}
        </div>
        <div class="card avtools">
          ${D.mode === 'chibi' ? `<div class="modesw avtabs">${Object.entries(chibiTabs).map(([k, l]) => `<a href="#/avatar?tab=${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</div><div class="avpanel">${chibiPanel[tab] || chibiPanel.wajah}</div>`
          : `<h4>${L('Pilih watak', 'Choose a character')}</h4><div class="avgrid">${AVS.map((e) => `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}">${e}</button>`).join('')}${AVS_LOCK.map(([e, n]) => lv >= n ? `<button data-act="avemoji" data-e="${e}" class="${D.e === e ? 'on' : ''}">${e}</button>` : `<button class="lock" disabled>${e}<small>🔒T${n}</small></button>`).join('')}</div>
             ${seasonPicker()}
             <h4>${L('Warna latar', 'Background')}</h4><div class="avsw">${AVBG.map((c) => `<button data-act="avbg" data-bg="${c}" style="background:${c}" class="${D.bg === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div>`}
          <h4>🖼️ ${L('Bingkai keaktifan', 'Activity frame')} ${PREM() ? '' : '<span class="lockchip">⭐ Premium</span>'}</h4>
          <p class="fine">${L('Mata keaktifan anda', 'Your activity points')}: <b>${act}</b> — ${L('naik dengan XP, hari berturut-turut, ujian dan pelekat.', 'grows with XP, day streaks, tests and stickers.')}</p>
          <div class="frames">${A.FRAMES.map((f) => { const ok = unl.includes(f.id); return `<button class="frm ${D.frame === f.id ? 'on' : ''}" ${ok && PREM() ? '' : 'disabled'} data-act="avframe" data-f="${f.id}"><span class="av md fr fr-${f.id}" style="background:#fff">${D.mode === 'chibi' ? '🙂' : esc(D.e)}${A.frameFx(f.id)}</span><b style="color:${f.c}">${L(f.ms, f.en)}</b><small>${ok ? (PREM() ? (D.frame === f.id ? '✅ ' + L('Dipakai', 'On') : L('Pakai', 'Use')) : '🔒 Premium') : `${Math.min(act, f.need)}/${f.need}`}</small>${ok ? '' : `<i style="width:${Math.min(100, Math.round((act / f.need) * 100))}%"></i>`}</button>`; }).join('')}
            ${D.frame ? `<button class="frm" data-act="avframe" data-f="">✖<b>${L('Tiada', 'None')}</b></button>` : ''}</div>
          ${PREM() ? '' : `<a class="btn sm" href="#/premium">⭐ ${L('Naik taraf untuk pakai bingkai', 'Upgrade to wear frames')}</a>`}
        </div>
      </div>`, '#/profil');
  }


  // ---------------- sticker rewards ----------------
  const revealQ = [];
  function award(luck, reason) {
    if (!S.p || !window.STICKERS) return;
    const st = STICKERS.pick(luck);
    S.p.stickers = S.p.stickers || {};
    const n = (S.p.stickers[st.id] || 0) + 1; S.p.stickers[st.id] = n;
    const grew = n > 1 && STICKERS.stageOf(st, n) > STICKERS.stageOf(st, n - 1);
    Store.put(S.p);
    revealQ.push({ st, n, reason, grew }); if (revealQ.length === 1) setTimeout(showReveal, 650);
  }
  function showReveal() {
    const item = revealQ[0]; if (!item) return;
    const { st, n, reason, grew } = item, have = Object.keys(S.p.stickers || {}).length, stg = STICKERS.STAGE[STICKERS.stageOf(st, n)];
    const d = document.createElement('div'); d.className = 'gover modal reveal';
    d.innerHTML = `<div class="gover-c reveal-c r${STICKERS.stageOf(st, n) + 1} ${grew ? 'grew' : ''}">
      <div class="reveal-t">${grew ? `${stg[2]} ${L(`${st.name} membesar jadi ${stg[0]}!`, `${st.name} grew into ${stg[1]}!`)}` : n === 1 ? L('🎁 Pelekat baharu! Seekor bayi menetas 🐣', '🎁 New sticker! A baby has hatched 🐣') : L(`🎁 Dapat lagi! ×${n} — makanan untuk membesar`, `🎁 Got it again! ×${n} — food to grow`)}</div>
      <div class="fine">${esc(reason)}</div>
      <div class="pack"><div class="pack-in">${STICKERS.html(st, { big: true, count: n })}</div></div>
      <div class="fine">${L('Ketik pelekat untuk dengar bunyinya!', 'Tap the sticker to hear it!')} · 🐾 ${have}/${STICKERS.list.length}</div>
      <div class="actions-row center"><button class="btn primary" data-r="ok">${L('Yeay! 🎉', 'Yay! 🎉')}</button><button class="btn" data-r="album">🐾 ${L('Album', 'Album')}</button></div></div>`;
    document.body.appendChild(d);
    window.SFX && (grew && SFX.grow ? SFX.grow() : SFX.win()); setTimeout(() => STICKERS.sound(st.id, n), 650);
    if (grew || st.r >= 3 || n === 1) confetti();
    const close = (toAlbum) => { d.remove(); revealQ.shift(); if (toAlbum) go('#/album'); if (revealQ.length) setTimeout(showReveal, 300); };
    d.querySelector('[data-r=ok]').onclick = () => close(false);
    d.querySelector('[data-r=album]').onclick = () => close(true);
  }

  // ---------------- answers: objective & subjective ----------------
  const OBJ_RE = /Antara berikut|Which of the following|Pilih perkataan|Choose the correct words|Nombor manakah|Which number is|Bentuk 3D manakah|Which 3D shape has/;
  const normTxt = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&thinsp;|\u2009/g, '').replace(/\s+/g, ' ').trim();
  const gcdN = (a, b) => (b ? gcdN(b, a % b) : a);
  function numVal(s) {
    s = normTxt(s).replace(/^rm\s*/, '').replace(/^jam\s*/, '').replace(/\s*hours?$/, '');
    s = s.replace(/\s*(cm²|cm³|cm2|cm3|mm|cm|km|kg|mℓ|ml|ℓ|l|g|m|minit|minutes?|min|hari|days?|bulan|months?|tahun|years?|unit|units|°|%|sen|minggu|weeks?)$/, '');
    const mixed = s.match(/^(\d+)\s+(\d+)\/(\d+)$/); if (mixed) return +mixed[1] + mixed[2] / mixed[3];
    const fr = s.match(/^(\d+)\/(\d+)$/); if (fr) return fr[1] / fr[2];
    const c = s.replace(/(\d)[\s,](?=\d{3}(\D|$))/g, '$1');
    return /^\d+(\.\d+)?$/.test(c) ? +c : null;
  }
  function checkAns(q, input) {
    const a = q.answer, u = String(input ?? '').trim();
    if (!u) return false;
    const na = normTxt(a), nu = normTxt(u);
    if (na === nu) return true;
    const ca = na.replace(/[\s()]/g, ''), cu = nu.replace(/[\s()]/g, '');
    if (ca === cu) return true;
    if (/\d:\d\d/.test(na) && ca === cu.replace(/(\d)\.(\d\d)/, '$1:$2')) return true;
    if (/baki|remainder/.test(na)) { const rem = (s) => s.replace(/baki|remainder|rem|r|b/, 'r'); if (rem(ca) === rem(cu)) return true; }
    if (!/\d/.test(ca) && cu.length >= 3 && (ca === 'sudut' + cu || ca === cu + 'angle')) return true;
    if (/\//.test(na)) { // fractions must be in simplest form like the scheme
      const m = cu.match(/(\d+)\/(\d+)$/); if (m && gcdN(+m[1], +m[2]) !== 1) return false;
    }
    const unitOfStr = (s) => { const m = normTxt(s).match(/\d\s*(cm²|cm³|cm2|cm3|mm|cm|km|kg|mℓ|ml|ℓ|l|g|m|°|%)$/); return m ? m[1].replace('cm2', 'cm²').replace('cm3', 'cm³').replace('ml', 'mℓ').replace(/^l$/, 'ℓ') : ''; };
    const ua = unitOfStr(a), uu = unitOfStr(u);
    if (ua && uu && ua !== uu) return false; // wrong unit (e.g. cm instead of cm²)
    const va = numVal(a), vu = numVal(u);
    if (va !== null && vu !== null) {
      if (Math.abs(va - vu) < 1e-9) return true;
      if (/sen$/.test(na) && /^rm/.test(nu) && Math.abs(va - vu * 100) < 1e-6) return true;
    }
    const digs = (s) => (s.match(/\d+(\.\d+)?/g) || []).join(',');
    if (/(jam|hour|minit|min)/.test(na) && digs(na) && digs(na) === digs(nu)) return true;
    return false;
  }
  const isRight = (q, pick) => (pick === undefined || pick === null || pick === '' ? false : q.subj ? checkAns(q, pick) : q.choices[pick] === q.answer);
  const shownPick = (q, pick) => (pick === undefined || pick === null || pick === '' ? '—' : q.subj ? esc(pick) : math(q.choices[pick]));
  const marksOf = (q) => (q.subj ? (q.kbat ? 3 : q.steps.length >= 3 ? 2 : 1) : 1);
  function subjAffix(q) {
    const a = q.answer;
    let pre = '', suf = '';
    if (/^RM/.test(a)) pre = 'RM';
    const m = a.match(/^[\d\s.\/]+\s?(cm²|cm³|cm|mm|km|kg|g|mℓ|ℓ|m|°|%)$/); if (m) suf = m[1];
    let hint = L('Tulis jawapan anda', 'Type your answer');
    if (/\//.test(a)) hint = L('contoh: 3/4 atau 1 1/2 (bentuk termudah)', 'e.g. 3/4 or 1 1/2 (simplest form)');
    else if (/^\(\d/.test(a)) hint = L('contoh: (3, 4)', 'e.g. (3, 4)');
    else if (/\d : \d/.test(a)) hint = L('contoh: 2 : 3', 'e.g. 2 : 3');
    else if (/baki|remainder/.test(a)) hint = L('contoh: 7 baki 1', 'e.g. 7 remainder 1');
    else if (/\d:\d\d/.test(a)) hint = /pagi|petang|malam|tengah|a\.m\.|p\.m\./.test(a) ? L('contoh: 3:45 petang', 'e.g. 3:45 p.m.') : L('contoh: 3:45', 'e.g. 3:45');
    else if (/(jam|hours).*\d/.test(a)) hint = L('contoh: 2 jam 15 minit', 'e.g. 2 hours 15 minutes');
    else if (/^\d{4}$/.test(a)) hint = L('4 digit, contoh: 1545', '4 digits, e.g. 1545');
    else if (!/\d/.test(a)) hint = L('Tulis dalam perkataan', 'Answer in words');
    return { pre, suf, hint, numeric: /^[\d\s.]+$/.test(a.replace(/^RM/, '').replace(/\s?(cm²|cm³|cm|mm|km|kg|g|mℓ|ℓ|m|°|%)$/, '')) };
  }

  // ---------------- question generation ----------------
  function genOne(t, unit, mode = 'all', subj = false) {
    let gens = unit.gens.filter((g) => g[2] > 0 || mode === 'kbat');
    if (mode === 'nokbat') gens = gens.filter((g) => !g[0].startsWith('kbat'));
    if (mode === 'kbat') gens = unit.gens.filter((g) => g[0].startsWith('kbat'));
    if (!gens.length) gens = unit.gens;
    let q, tries = 0;
    do {
      const tot = gens.reduce((a, g) => a + (g[2] || 1), 0);
      let r = R.r() * tot, pick = gens[0];
      for (const g of gens) { r -= g[2] || 1; if (r <= 0) { pick = g; break; } }
      q = G[pick[0]](pick[1]);
      q.gen = pick[0];
      q.objOnly = q.objOnly || OBJ_RE.test(q.q);
      tries++;
    } while (subj && q.objOnly && tries < 25);
    q.unit = unit.id; q.unitTitle = unit.title; q.kbat = !!q.kbat || q.gen.startsWith('kbat');
    q.subj = subj && !q.objOnly;
    return q;
  }
  function genSet(t, unitIds, n, kbatShare = 0.2, subj = false) {
    const units = unitIds.map((id) => unitOf(t, id)).filter(Boolean);
    const out = [], seen = new Set();
    let guard = 0;
    for (let i = 0; out.length < n && guard < n * 30; guard++) {
      const u = units[i % units.length];
      const wantK = u.id === 'kbat' || (kbatShare > 0 && (i + 1) % Math.round(1 / kbatShare) === 0);
      let q;
      try { q = genOne(t, u, u.id === 'kbat' || wantK ? 'kbat' : 'nokbat', subj); } catch (e) { console.warn(e); continue; }
      const key = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer;
      if (seen.has(key) && guard < n * 20) continue;
      seen.add(key); out.push(q); i++;
    }
    return out;
  }
  // test code: <tahun>-<n>-<K|B><O|S|C>-<seed>   K = with KBAT, B = without; O objective, S subjective, C mixed (A + B)
  function makeCode(t, n, kbat, kind = 'O', unit = '') { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)]; return `${t}-${n}-${kbat ? 'K' : 'B'}${kind === 'O' ? '' : kind}-${s}${unit ? '-' + unit.toUpperCase() : ''}`; }
  function parseCode(code) {
    const m = String(code).trim().toUpperCase().match(/^([1-6])-(\d{1,2})-([KB])([OSC])?-([A-Z0-9]{3,8})(?:-([A-Z]{2,12}))?$/);
    if (!m) return null; const n = +m[2]; if (n < 5 || n > 40) return null;
    const u = m[6] ? m[6].toLowerCase() : ''; if (u && !unitOf(+m[1], u)) return null;
    return { t: +m[1], n, kbat: m[3] === 'K', kind: m[4] || 'O', code: m[0], u };
  }
  function genTest(code, unitIds) {
    const c = parseCode(code); if (!c) return null;
    const ids = unitIds || (c.u ? [c.u] : C[c.t].units.filter((u) => u.id !== 'kbat').map((u) => u.id));
    R.seed(c.code + '|' + ids.join(','));
    const ks = c.kbat ? 0.2 : 0;
    let qs;
    if (c.kind === 'C') { const nA = Math.ceil(c.n * 0.6); qs = [...R.shuffle(genSet(c.t, ids, nA, ks, false)), ...R.shuffle(genSet(c.t, ids, c.n - nA, ks, true))]; }
    else qs = R.shuffle(genSet(c.t, ids, c.n, ks, c.kind === 'S'));
    R.seed(null);
    return { ...c, qs };
  }
  const kindLabel = (k) => ({ O: L('Objektif', 'Objective'), S: L('Subjektif', 'Subjective'), C: L('Campuran (A + B)', 'Mixed (A + B)') }[k]);

  // ---------------- layout ----------------
  function shell(inner, active = '') {
    const p = S.p;
    const teacher = ROLE() === 'teacher';
    const nav = [['#/', '🏠', L('Utama', 'Home')], ...(teacher ? [['#/kelas', '🏫', L('Kelas', 'Class')]] : []), ['#/main', '🎮', L('Main', 'Games')], ['#/album', '🐾', L('Album', 'Album')], ['#/ujian', '📝', L('Ujian', 'Tests')], ['#/cetak', '🖨️', L('Cetak', 'Print')], ['#/laporan', '📈', L('Laporan', 'Report')], ...(teacher || (p && p.kind === 'parent') ? [['#/pantau', '📊', L('Pantau', 'Monitor')]] : []), ['#/profil', '👤', L('Profil', 'Profile')]];
    const navB = nav.filter((n) => n[0] !== '#/cetak' && n[0] !== '../#/admin' && !(teacher && n[0] === '#/album'));
    const en = window.LANG() === 'en';
    return `
    <header class="top">
      <a class="brand" href="#/"><span class="logo">✦</span><span>${esc(CFG.appName || 'MateMagik')}</span></a>
      <nav class="topnav">${nav.map(([h, i, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${i} <span>${l}</span></a>`).join('')}</nav>
      <div class="stats">
        <div class="langsw" role="group" aria-label="Bahasa / Language"><button data-act="lang" data-l="ms" class="${en ? '' : 'on'}">BM</button><button data-act="lang" data-l="en" class="${en ? 'on' : ''}">EN</button></div>
        <button class="pill fbpill" data-act="feedback" title="${L('Maklum balas / lapor masalah', 'Feedback / report a problem')}">💬<span> ${L('Maklum balas', 'Feedback')}</span></button>
        ${Sync.enabled ? `<a class="pill planpill ${PREM() ? 'on' : ''}" href="#/premium" title="${L('Pelan', 'Plan')}">${PREM() ? '⭐' : '🆓'}<span> ${PREM() ? 'Premium' : L('Percuma', 'Free')}</span></a>` : ''}
        <a class="pill avpill" href="#/profil" title="${L('Profil', 'Profile')}">${avHtml(p, 'sm')}</a>
        <span class="pill" title="XP">⭐ ${p.xp}</span>
        <span class="pill" title="${L('Hari berturut-turut', 'Day streak')}">🔥 ${p.streak.count || 0}</span>
        ${canInstall() ? `<button class="pill install" data-act="install">⬇ ${L('Pasang app', 'Install app')}</button>` : ''}
      </div>
    </header>
    <main class="wrap">${inner}</main>
    <nav class="bottomnav">${navB.map(([h, i, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}"><b>${i}</b>${l}</a>`).join('')}</nav>`;
  }
  const tahunTabs = (t, base) => `<div class="tahun-tabs">${[1, 2, 3, 4, 5, 6].map((k) => `<a href="${base}${k}" class="tt c${k} ${k === t ? 'on' : ''}">${L('Tahun', 'Year')} ${k}</a>`).join('')}</div>`;
  function unitProg(t, id) { const u = S.p.units[`${t}-${id}`]; return u ? { n: u.n, c: u.c, best: u.best || 0, pct: pct(u.c, u.n), bo: u.bo, bs: u.bs, bk: u.bk, bt: u.bt, nt: u.nt || 0 } : { n: 0, c: 0, best: 0, pct: 0, nt: 0 }; }
  // best score per mode: bo = objective practice, bs = subjective practice, bk = KBAT practice, bt = chapter test
  const MODES = () => [['bo', '✏️', L('Objektif', 'Objective')], ['bs', '✍️', L('Subjektif', 'Subjective')], ['bk', '🧠', 'KBAT'], ['bt', '📝', L('Ujian Bab', 'Chapter Test')]];
  const scoreChips = (pr, id) => `<div class="mchips">${MODES().filter(([k]) => !(id === 'kbat' && k === 'bk')).map(([k, i, l]) => `<span class="mchip ${pr[k] == null ? 'none' : pr[k] >= 80 ? 'hi' : pr[k] >= 50 ? 'mid' : 'lo'}" title="${l}">${i} ${l} <b>${pr[k] == null ? '–' : pr[k] + '%'}</b></span>`).join('')}</div>`;
  const stars = (best) => (best >= 90 ? '⭐⭐⭐' : best >= 70 ? '⭐⭐☆' : best >= 40 ? '⭐☆☆' : '☆☆☆');
  const T = (t) => `${L('Tahun', 'Year')} ${t}`;

  // ---------------- views ----------------
  function viewForgot() {
    const sent = S.forgotSent, wait = Math.max(0, Math.ceil(((S.forgotAt || 0) + 60000 - Date.now()) / 1000));
    if (sent) return `<div class="forgot">
        <div class="fg-icon sent">📬</div>
        <h2>${L('Semak e-mel anda!', 'Check your email!')}</h2>
        <p>${L('Kami telah menghantar pautan set semula kata laluan ke', 'We sent a password reset link to')}<br><b class="fg-mail">${esc(sent)}</b></p>
        <ol class="fg-steps">
          <li><span>1</span><div>${L('Buka e-mel daripada <b>MateMagik</b> (lihat juga folder <b>Spam</b> / <b>Promosi</b>).', 'Open the email from <b>MateMagik</b> (also check <b>Spam</b> / <b>Promotions</b>).')}</div></li>
          <li><span>2</span><div>${L('Tekan pautan dan tulis <b>kata laluan baharu</b>.', 'Tap the link and type a <b>new password</b>.')}</div></li>
          <li><span>3</span><div>${L('Kembali ke sini dan log masuk. Semua kemajuan anak masih ada. 🎉', 'Come back and log in. All your children\'s progress is still there. 🎉')}</div></li>
        </ol>
        <a class="btn big primary" href="https://mail.google.com/" target="_blank" rel="noopener">📧 ${L('Buka Gmail', 'Open Gmail')}</a>
        <button class="btn" data-act="forgot-resend" ${wait ? 'disabled' : ''}>🔁 ${wait ? L(`Hantar semula (${wait}s)`, `Resend (${wait}s)`) : L('Hantar semula', 'Resend')}</button>
        <p class="fine">${L('Pautan sah selama 1 jam. Tiada e-mel? Pastikan e-mel ditaip betul.', 'The link works for 1 hour. No email? Make sure the address is spelled correctly.')}</p>
        <button class="btn ghost" data-act="atab" data-t="masuk">← ${L('Kembali ke Log Masuk', 'Back to Log In')}</button>
      </div>`;
    return `<div class="forgot">
        <div class="fg-icon">🔐</div>
        <h2>${L('Lupa kata laluan?', 'Forgot your password?')}</h2>
        <p>${L('Jangan risau! Tulis e-mel akaun anda dan kami akan hantar pautan untuk buat kata laluan baharu.', 'No worries! Type your account email and we\'ll send you a link to make a new password.')}</p>
        <form id="forgotForm" autocomplete="on">
          <label>${L('E-mel atau ID murid', 'Email or pupil ID')}<input type="text" name="email" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${L('nama@gmail.com atau aiman.t3', 'name@gmail.com or aiman.t3')}" value="${esc(S.forgotEmail || '')}"></label>
          <button class="btn big primary" type="submit">📧 ${L('Hantar pautan set semula', 'Send reset link')}</button>
          <div id="authErr" class="err"></div>
        </form>
        <div class="fg-safe">🛡️ ${L('Kemajuan, pelekat dan sijil anak <b>tidak akan hilang</b>.', 'Your children\'s progress, stickers and certificates <b>will not be lost</b>.')}</div>
        <button class="btn ghost" data-act="atab" data-t="masuk">← ${L('Kembali ke Log Masuk', 'Back to Log In')}</button>
      </div>`;
  }
  async function sendForgot(email) {
    const err = $('#authErr'); if (err) err.textContent = '';
    if (email && !email.includes('@')) { // pupil login ID: no e-mail — tell the parent / teacher inside the app
      try { await Sync.askIdHelp(email); S.loginTab = 'masuk'; render(); toast('🔑 ' + L('Permintaan dihantar! Ibu bapa / cikgu anda akan nampak amaran dan boleh beri kata laluan baharu.', 'Request sent! Your parent / teacher will see an alert and can give you a new password.')); }
      catch (e) { const x = $('#authErr'); if (x) x.textContent = e.message; else toast('⚠️ ' + esc(e.message)); }
      return;
    }
    try {
      await Sync.resetPassword(email);
      S.forgotSent = email; S.forgotEmail = email; S.forgotAt = Date.now(); render();
      clearInterval(S.forgotTick); S.forgotTick = setInterval(() => { if (S.loginTab !== 'lupa' || !S.forgotSent || Date.now() - S.forgotAt > 61000) clearInterval(S.forgotTick); if (S.loginTab === 'lupa' && !S.p) render(); }, 1000);
    } catch (e) { if (err) err.textContent = e.message; else toast('⚠️ ' + esc(e.message)); }
  }
  function viewLogin() {
    const known = Store.list().map((e) => Store.get(e)).filter((p) => p && !p.owner);
    const tab = S.loginTab || (Sync.enabled ? 'masuk' : 'daftar');
    const offline = !Sync.enabled ? `<div class="notice">⚙️ ${L('Akaun awan belum disambungkan oleh pentadbir app (Firebase belum diisi dalam config.js). Buat masa ini, sila guna <b>Tetamu</b>.', 'Cloud accounts are not connected yet (Firebase is not set in config.js). For now, please use <b>Guest</b>.')}</div>` : '';
    const dis = Sync.enabled ? '' : 'disabled';
    const en = window.LANG() === 'en';
    return `<div class="login">
      <div class="login-card">
        <a class="lv-joinpill" href="#/sertai">⚡ ${L('Ada PIN permainan kelas? Sertai di sini', 'Got a class game PIN? Join here')}</a>
        <div class="langsw center" role="group"><button data-act="lang" data-l="ms" class="${en ? '' : 'on'}">Bahasa Melayu</button><button data-act="lang" data-l="en" class="${en ? 'on' : ''}">English</button></div>
        <div class="hero-mark">✦</div>
        <h1>${esc(CFG.appName || 'MateMagik')}</h1>
        ${tab === 'lupa' ? '' : `<p class="sub">${L('Nota · Latihan · Ujian Rawak · KBAT · Permainan<br>Matematik KSSR Tahun 1 – 6', 'Notes · Practice · Random Tests · HOTS · Games<br>KSSR Mathematics Year 1 – 6')}</p>`}
        ${tab === 'lupa' ? '' : `<div class="authtabs">${[['masuk', '🔑 ' + L('Log Masuk', 'Log In')], ['daftar', '✨ ' + L('Daftar', 'Sign Up')], ['tetamu', '👤 ' + L('Tetamu', 'Guest')]].map(([k, l]) => `<button data-act="atab" data-t="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`}
        ${tab === 'lupa' ? viewForgot() : tab === 'masuk' ? `${offline}<form id="signinForm" autocomplete="on">
          <label>${L('E-mel atau ID murid', 'Email or pupil ID')}<input type="text" name="email" required autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="${L('nama@gmail.com atau aiman.t3', 'name@gmail.com or aiman.t3')}" value="${esc(S.forgotEmail || '')}"></label>
          <label>${L('Kata laluan', 'Password')}<input type="password" name="pw" required minlength="6" autocomplete="current-password"></label>
          <button class="btn big primary" type="submit" ${dis}>${L('Log Masuk', 'Log In')} ☁️</button>
          <p class="fine"><a href="#" data-act="forgot">${L('Lupa kata laluan?', 'Forgot password?')}</a> · ${L('Belum ada akaun?', 'No account yet?')} <a href="#" data-act="atab" data-t="daftar">${L('Daftar', 'Sign up')}</a></p>
          <div id="authErr" class="err"></div></form>`
        : tab === 'daftar' ? `${offline}${Sync.pilotLeft(S.pilot, S.signRole || 'parent') > 0 ? `<div class="pilotbar">🎉 ${L(`<b>Program Perintis:</b> ${Sync.pilotLeft(S.pilot, S.signRole || 'parent')} tempat <b>Premium percuma</b> lagi untuk ${roleName(S.signRole || 'parent')}${S.pilot.until ? ` (hingga ${new Date(S.pilot.until).toLocaleDateString('ms-MY')})` : ''}!`, `<b>Pilot programme:</b> ${Sync.pilotLeft(S.pilot, S.signRole || 'parent')} <b>free Premium</b> places left for ${roleName(S.signRole || 'parent')}${S.pilot.until ? ` (until ${new Date(S.pilot.until).toLocaleDateString('en-GB')})` : ''}!`)}</div>` : ''}<form id="signupForm" autocomplete="on">
          ${S.upgrade ? `<div class="tahun-detect">☁️ ${L('Kemajuan tetamu anda akan dipindahkan ke akaun baharu.', 'Your guest progress will be moved into the new account.')}</div>` : `<div class="formsec">1 · ${L('Saya seorang…', 'I am a…')}</div>
          <div class="rolepick">${[['parent', '👨‍👩‍👧', L('Ibu bapa', 'Parent'), L('hingga 5 anak', 'up to 5 children')], ['student', '🎒', L('Murid', 'Student'), L('akaun sendiri', 'own account')], ['teacher', '👩‍🏫', L('Guru', 'Teacher'), L('kelas 30 murid', 'class of 30')]].map(([k, i, l, d]) => `<label class="${(S.signRole || 'parent') === k ? 'on' : ''}"><input type="radio" name="role" value="${k}" data-act="signrole" ${(S.signRole || 'parent') === k ? 'checked' : ''}><span class="rp-i">${i}</span><b>${l}</b><small>${d}</small></label>`).join('')}</div>
          ${(S.signRole || 'parent') === 'parent' ? `<div class="whopick"><span>${L('Saya:', 'I am:')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, i, l]) => `<label><input type="radio" name="ptype" value="${k}"><span>${i} ${l}</span></label>`).join('')}</div>` : ''}`}
          <div class="formsec">${S.upgrade ? '1' : '2'} · ${L('Akaun', 'Account')}</div>
          <label>${L('E-mel', 'Email')}<input type="email" name="email" required autocomplete="email" placeholder="nama@gmail.com"></label>
          <label>${L('Kata laluan (sekurang-kurangnya 8 aksara, bukan nombor sahaja)', 'Password (at least 8 characters, not only numbers)')}<input type="password" name="pw" required minlength="8" autocomplete="new-password"></label>
          <label>${L('Ulang kata laluan', 'Repeat password')}<input type="password" name="pw2" required minlength="8" autocomplete="new-password"></label>
          ${S.upgrade ? '' : (() => { const r = S.signRole || 'parent'; return r === 'teacher' ? `<div class="formsec">3 · ${L('Maklumat guru', 'Teacher details')}</div>
          <label>${L('Nama cikgu', 'Teacher\'s name')}<input name="name" required maxlength="40" placeholder="${L('cth: Cikgu Amirul', 'e.g. Mr Amirul')}"></label>
          <label>${L('Sekolah (pilihan)', 'School (optional)')}<input name="school" maxlength="60"></label>
          <label>${L('Tahun yang diajar', 'Year you teach')}<select name="tahun">${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}" ${t === 4 ? 'selected' : ''}>${T(t)}</option>`).join('')}</select></label>
          <label class="check consent"><input type="checkbox" name="consent" required> ${L('Saya akan memastikan ibu bapa/sekolah bersetuju sebelum menambah murid ke kelas saya.', 'I will make sure parents/the school agree before I add students to my class.')}</label>`
            : `<div class="formsec">3 · ${r === 'student' ? L('Maklumat kamu', 'About you') : L('Maklumat anak pertama', 'First child\'s details')}</div>
          <label>${r === 'student' ? L('Nama kamu', 'Your name') : L('Nama anak', 'Child\'s name')}<input name="name" required maxlength="40" placeholder="${L('cth: Aisyah binti Amirul', 'e.g. Aisyah binti Amirul')}"></label>
          ${dobPicker('')}
          <div class="tahun-detect" id="tahunDetect"></div>
          <label>${L('Tahun', 'Year')}<select name="tahun"><option value="auto">${L('Automatik (ikut umur)', 'Automatic (by age)')}</option>${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}">${T(t)}</option>`).join('')}</select></label>
          ${r === 'student' ? `<label>${L('Kod kelas daripada cikgu (pilihan)', 'Class code from your teacher (optional)')}<input name="code" maxlength="8" style="text-transform:uppercase" placeholder="K7QX2P"></label>` : ''}
          <label class="check consent"><input type="checkbox" name="consent" required> ${r === 'student' ? L('Ibu bapa/penjaga saya tahu dan bersetuju saya menggunakan MateMagik.', 'My parent/guardian knows and agrees that I use MateMagik.') : L('Saya ibu bapa/penjaga dan bersetuju kemajuan pembelajaran anak disimpan untuk tujuan pembelajaran.', 'I am the parent/guardian and agree that my child\'s learning progress is stored for learning purposes.')}</label>`; })()}
          <p class="fine legalnote">${L('Dengan mendaftar, anda bersetuju dengan', 'By signing up you agree to the')} <a href="${esc((CFG.homeUrl || '../') + 'terma.html')}" target="_blank" rel="noopener">${L('Terma', 'Terms')}</a> ${L('dan', 'and')} <a href="${esc((CFG.homeUrl || '../') + 'privasi.html')}" target="_blank" rel="noopener">${L('Dasar Privasi', 'Privacy Policy')}</a>.</p>
          <button class="btn big primary" type="submit" ${dis}>${L('Daftar & Mula', 'Sign Up & Start')} ✨</button>
          <p class="fine">${L('Kemajuan diikuti di app Android, laman web dan peranti lain — boleh dibuka serentak.', 'Progress follows you to the Android app, the website and other devices — they can be open at the same time.')}</p>
          <div id="authErr" class="err"></div></form>`
        : `<form id="loginForm" autocomplete="off">
          <label>${L('Nama murid', 'Pupil\'s name')}<input name="name" required maxlength="40" placeholder="${L('cth: Aisyah binti Amirul', 'e.g. Aisyah binti Amirul')}"></label>
          ${dobPicker('')}
          <div class="tahun-detect" id="tahunDetect"></div>
          <label>${L('Tahun', 'Year')}<select name="tahun"><option value="auto">${L('Automatik (ikut umur)', 'Automatic (by age)')}</option>${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}">${T(t)}</option>`).join('')}</select></label>
          <button class="btn big primary" type="submit">${L('Main sebagai Tetamu 🚀', 'Play as Guest 🚀')}</button>
          <p class="fine">${L('Tetamu: kemajuan disimpan dalam peranti ini sahaja.', 'Guest: progress is saved on this device only.')}${Sync.enabled ? ' ' + L('Daftar akaun untuk menyimpannya di awan.', 'Sign up to keep it in the cloud.') : ''}</p>
          <div id="loginErr" class="err"></div>
        </form>
        ${known.length ? `<div class="known"><div class="fine">${L('Tetamu pada peranti ini:', 'Guests on this device:')}</div>${known.map((k) => `<button class="chip" data-act="switch" data-id="${esc(k.id)}">👤 ${esc(k.name)} · T${syncTahun(k).tahun}</button>`).join('')}</div>` : ''}`}
        ${tab === 'lupa' ? '' : `<a class="btn sec-link" href="${esc(CFG.secondaryUrl || 'menengah/')}">🎓 ${L('Sekolah menengah? Buka <b>MateMagik Menengah</b> (Tingkatan 1–5) →', 'Secondary school? Open <b>MateMagik Menengah</b> (Form 1–5) →')}</a>`}
        <div class="login-foot"><a href="${esc(CFG.homeUrl || '../')}" target="${IS_NATIVE ? '_blank' : '_self'}">🌐 ${L('Laman rasmi · Harga', 'Official site · Prices')}</a></div>
        ${!IS_NATIVE && !IS_IOS && CFG.apkUrl ? `<div class="login-foot"><button type="button" data-act="install">🤖 ${L('App Android', 'Android app')}</button></div>` : ''}
      </div></div>`;
  }

  async function loadChildren() {
    const uid = Sync.user && Sync.user.uid; if (!uid) return [];
    const local = Store.list().map((id) => Store.get(id)).filter((p) => p && p.owner === uid);
    let remote = [];
    try { remote = await Sync.listProfiles(); } catch (e) { toast('⚠️ ' + esc(e.message)); }
    const map = new Map(); local.forEach((p) => map.set(p.id, p)); remote.forEach((r) => map.set(r.id, Sync.merge(map.get(r.id), r)));
    return [...map.values()].map(syncTahun).sort((a, b) => String(a.name).localeCompare(b.name));
  }
  // ---- family links (parent ↔ child's own Student account) ----
  async function loadFamily() {
    if (!Sync.user) return;
    const r = ROLE();
    if (r === 'parent') {
      const [f, m, co, inv] = await Promise.all([Sync.myFamily(), Sync.familyMembers(), Sync.coFamilies(), Sync.myCoInvites()]); S.fam = f; S.famMem = m; try { if (Sync.user) localStorage.setItem('mm_bg_block_' + Sync.user.uid, f && f.noBlackgate ? '1' : '0'); } catch (e) { /* */ } S.coFams = co; S.coInv = inv; Sync.familySyncPremium();
      S.idHelp = f ? await Sync.idHelpFor(Sync.famRef().collection('creds')) : [];
    }
    else if (r === 'student') { S.invites = await Sync.myInvites(); }
    if (/^#\/(anak|profil|$)/.test(location.hash) || location.hash === '#/' || location.hash === '') rerenderKeepScroll();
  }
  const agoTxt = (t) => { if (!t) return '–'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? L('hari ini', 'today') : d === 1 ? L('semalam', 'yesterday') : L(`${d} hari lalu`, `${d} days ago`); };
  /** A teacher added this pupil by e-mail: ask first, share nothing before "Accept". */
  function clsAskCards() {
    return (Sync.clsAsk || []).map((c) => `<div class="famcard invite"><div>🏫 <b>${esc(c.teacherName || L('Seorang guru', 'A teacher'))}</b> ${L('mahu menambah anda ke kelas', 'wants to add you to the class')} <b>${esc(c.name || '')}</b>. ${L('Guru itu akan nampak nama dan kemajuan anda. Terima hanya jika anda kenal guru ini.', 'The teacher will see your name and progress. Accept only if you know this teacher.')}</div>
        <div class="actions-row"><button class="btn primary sm" data-act="clsyes" data-id="${esc(c.id)}">✅ ${L('Terima', 'Accept')}</button><button class="btn sm" data-act="clsno" data-id="${esc(c.id)}">${L('Tolak', 'Decline')}</button></div></div>`).join('');
  }
  function inviteCards() {
    const inv = S.invites || [], fams = Sync.families || [];
    return `${inv.map((f) => `<div class="famcard invite"><div>👪 <b>${esc(f.parentEmail || '')}</b> ${L('(ibu bapa) mahu menyambung akaun anda sebagai <b>ibu bapa</b>. Mereka boleh melihat kemajuan anda', 'wants to link your account as your <b>parent</b>. They will see your progress')}${f.premium ? L(' dan anda mendapat <b>⭐ Premium</b>!', ' and you get <b>⭐ Premium</b>!') : '.'}</div>
        <div class="actions-row"><button class="btn primary sm" data-act="famyes" data-id="${esc(f.id)}">✅ ${L('Terima', 'Accept')}</button><button class="btn sm" data-act="famno" data-id="${esc(f.id)}">${L('Tolak', 'Decline')}</button></div></div>`).join('')}
      ${fams.map((f) => `<div class="famcard"><span>👪 ${L('Disambung dengan ibu bapa', 'Linked with parent')}: <b>${esc(f.parentEmail || '')}</b>${f.premium ? ' · ⭐ Premium' : ''}</span><button class="btn sm ghost" data-act="famleave" data-id="${esc(f.id)}">${L('Putuskan', 'Unlink')}</button></div>`).join('')}`;
  }
  // ---- family progress board ----
  function kidStats(units, tests, tahun) {
    const list = Object.entries(units || {}).map(([k, u]) => { const i0 = k.indexOf('-'), t = +k.slice(0, i0), id = k.slice(i0 + 1), un = unitOf(t, id); return { t, un, best: u.best || u.b || u.a || (u.n ? Math.round(((u.c || 0) / u.n) * 100) : 0), n: u.n || 0 }; }).filter((x) => x.un && x.n > 0);
    const strong = list.filter((x) => x.best >= 80).sort((a, b) => b.best - a.best).slice(0, 2);
    const weak = list.filter((x) => x.best < 60).sort((a, b) => a.best - b.best).slice(0, 2);
    return { tried: list.length, strong, weak, tests: (tests || []).slice(0, 5) };
  }
  function boardCard(o) {
    const st = kidStats(o.units, o.tests, o.tahun);
    const tag = (x) => `${x.un.icon} ${esc(x.un.title)} <b>${x.best}%</b>`;
    return `<div class="bcard">${avHtml(o.av, 'lg', true)}<div class="bmain"><div class="bhead"><b>${esc(o.name)}</b>${o.linked ? `<span class="lockchip">${o.lid ? '🆔' : '📧'}</span>` : ''}<small>${o.tahun ? T(o.tahun) : ''}</small></div>
      <div class="bstats"><span>⭐ ${o.xp || 0}</span><span>🔥 ${o.streak || 0}</span><span>📚 ${st.tried} ${L('topik', 'topics')}</span><span>🕒 ${agoTxt(o.last)}</span></div>
      ${st.strong.length ? `<div class="bline">💪 ${st.strong.map(tag).join(' · ')}</div>` : ''}
      ${st.weak.length ? `<div class="bline warn">⚠️ ${L('Perlu latih', 'Needs practice')}: ${st.weak.map(tag).join(' · ')}</div>` : st.tried ? '' : `<div class="bline">💡 ${L('Belum mula berlatih', 'Has not started practising')}</div>`}
      ${st.tests.length ? `<div class="btests">${st.tests.map((x) => `<i style="height:${Math.max(8, x)}%" class="${x >= 80 ? 'hi' : x >= 50 ? 'mid' : 'lo'}" title="${x}%"></i>`).join('')}<small>${L('Ujian terkini', 'Recent tests')}</small></div>` : ''}
      </div></div>`;
  }
  function familyBoard(kids, fam = S.fam, mem = S.famMem, title) {
    const rows = kids.map((k) => ({ name: k.name, tahun: k.tahun, xp: k.xp, streak: (k.streak && k.streak.count) || 0, last: k.updatedAt, units: k.units, tests: (k.tests || []).map((x) => pct(x.marks ?? x.score, x.maxMarks || x.n)), av: k }));
    ((fam && fam.students) || []).forEach((id) => { const m = (mem || {})[id]; if (m) rows.push({ name: m.name, tahun: m.tahun, xp: m.xp, streak: m.streak || 0, last: m.updatedAt, units: Object.fromEntries(Object.entries(m.units || {}).map(([k, u]) => [k, { best: u.b || u.a || 0, n: u.n }])), tests: (m.tests || []).map((x) => x.s), av: { id, avatar: m.av }, linked: true, lid: m.lid }); });
    if (!rows.length) return '';
    return `<details class="board" ${S.boardOpen === false ? '' : 'open'}><summary>📊 ${title || L('Papan kemajuan keluarga', 'Family progress board')}</summary><div class="bgrid">${rows.map(boardCard).join('')}</div></details>`;
  }
  // ---- parent PIN (child lock) ----
  async function pinHash(pin) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mm-pin:' + (Sync.user && Sync.user.uid) + ':' + pin)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  const pinOn = () => !!(Sync.acct && Sync.acct.pinHash) && ROLE() === 'parent';
  function pinPad(title) {
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'gover modal'; let v = '';
      const paint = (msg) => { d.innerHTML = `<div class="gover-c pinpad"><h3>🔒 ${title}</h3><div class="pindots">${[0, 1, 2, 3].map((i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join('')}</div>${msg ? `<p class="err">${msg}</p>` : ''}<div class="pinkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '✖', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div></div>`; };
      paint(); document.body.appendChild(d);
      let done = false;
      const close = (out) => { if (done) return; done = true; document.removeEventListener('keydown', onKey, true); d.remove(); res(out); };
      const press = (k) => { if (done) return; if (k === '✖') { close(null); return; } if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k;
        paint(); if (v.length === 4) { const got = v; setTimeout(() => close(got), 150); } };
      const onKey = (ev) => { // keyboard / number pad: 0–9, Backspace, Esc, Enter
        if (/^[0-9]$/.test(ev.key)) press(ev.key); else if (ev.key === 'Backspace') press('⌫'); else if (ev.key === 'Escape') press('✖'); else if (ev.key !== 'Enter') return;
        ev.preventDefault(); ev.stopPropagation(); };
      document.addEventListener('keydown', onKey, true);
      d.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === d) close(null); return; } press(b.dataset.k); });
    });
  }
  // S.parentOk: the parent already unlocked (PIN or password) and no child is open, so the parent's own page doesn't ask again.
  async function needPin(force) {
    if (!pinOn()) return true;
    if (!force && S.parentOk && !S.p) return true;
    for (let i = 0; i < 3; i++) { const v = await pinPad(i ? L('PIN salah — cuba lagi', 'Wrong PIN — try again') : L('PIN ibu bapa', 'Parent PIN')); if (v == null) return false; if ((await pinHash(v)) === Sync.acct.pinHash) { S.parentOk = true; return true; } }
    toast(L('PIN salah.', 'Wrong PIN.')); return false;
  }
  // parent makes a login (ID + password) for a child who has their own phone / tablet
  function idKidForm() {
    return `<form id="idKidForm" autocomplete="off">
      <p class="fine">${L('Untuk anak yang guna telefon/tablet sendiri: anda buat <b>ID + kata laluan</b>, anak log masuk dengan ID itu (tiada e-mel diperlukan). Kemajuannya muncul di papan keluarga anda.', 'For a child with their own phone/tablet: you make an <b>ID + password</b>, your child logs in with that ID (no e-mail needed). Their progress shows on your family board.')}</p>
      <label>${L('Nama anak', 'Child\'s name')}<input name="name" required maxlength="40"></label>
      ${dobPicker('')}
      <div class="tahun-detect" id="tahunDetect"></div>
      <label>${L('Tahun', 'Year')}<select name="tahun"><option value="auto">${L('Automatik (ikut umur)', 'Automatic (by age)')}</option>${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}">${T(t)}</option>`).join('')}</select></label>
      <label>🆔 ${L('ID log masuk (huruf kecil/nombor)', 'Login ID (small letters/numbers)')}<input name="lid" required minlength="4" maxlength="20" autocapitalize="none" spellcheck="false" placeholder="aiman.t3" data-idcheck><small class="idhint"></small></label>
      <label>🔑 ${L('Kata laluan (min 8)', 'Password (min 8)')}<input name="pw" type="text" required minlength="8" maxlength="40" autocomplete="off" value="${esc(S.kidPw || (S.kidPw = Sync.pwSuggest()))}"></label>
      <button class="btn primary" type="submit">🆔 ${L('Buat ID anak', 'Create child ID')}</button><div id="idKidErr" class="err"></div></form>`;
  }
  function helpCards() {
    return (S.idHelp || []).map((h) => `<div class="helpcard">🔑 <span><b>${esc(h.name || h.id)}</b> (🆔 ${esc(h.id)}) ${L('lupa kata laluan', 'forgot the password')} · ${agoTxt(h.helpAt)}</span>
      <span class="actions-row"><button class="btn sm" data-act="famcred" data-id="${esc(h.uid)}">👁 ${L('Lihat', 'See')}</button><button class="btn sm primary" data-act="kidpw" data-id="${esc(h.uid)}">✏️ ${L('Tukar kata laluan', 'Change password')}</button><button class="btn sm ghost" data-act="helpok" data-lid="${esc(h.id)}">✓</button></span></div>`).join('');
  }
  function coInviteCards() {
    return (S.coInv || []).map((f) => `<div class="invcard">👨‍👩 <span>${L(`<b>${esc(f.parentName || f.parentEmail)}</b> menjemput anda sebagai penjaga kedua — anda boleh lihat kemajuan anak-anak dan main bersama mereka.`, `<b>${esc(f.parentName || f.parentEmail)}</b> invited you as a second guardian — you can see the children's progress and play with them.`)}</span>
      <span class="actions-row"><button class="btn sm primary" data-act="coaccept" data-id="${esc(f.id)}">✅ ${L('Terima', 'Accept')}</button><button class="btn sm ghost" data-act="codecline" data-id="${esc(f.id)}">${L('Tolak', 'Decline')}</button></span></div>`).join('');
  }
  function coBox() {
    const f = S.fam || {}, info = f.coInfo || {};
    return `<div class="card cobox"><h3>👨‍👩 ${L('Ayah / ibu (penjaga kedua)', 'Dad / mum (second guardian)')}</h3>
      <p class="fine">${L('Pasangan anda log masuk dengan akaun <b>Ibu bapa</b> sendiri dan nampak papan kemajuan, ID anak, serta boleh main Battle Online dengan anak.', 'Your partner logs in with their own <b>Parent</b> account and sees the progress board and the children\'s IDs, and can play the 2-device duel with them.')}</p>
      ${(f.coparents || []).map((uid) => `<div class="corow">✅ <b>${esc((info[uid] && (info[uid].name || info[uid].email)) || L('Penjaga', 'Guardian'))}</b><button class="btn sm ghost" data-act="corm" data-id="${esc(uid)}">🔗 ${L('Buang', 'Remove')}</button></div>`).join('')}
      ${(f.coInvites || []).map((em) => `<div class="corow">⏳ ${esc(em)} <small>${L('menunggu terima', 'waiting to accept')}</small><button class="btn sm ghost" data-act="cocancel" data-em="${esc(em)}">✖</button></div>`).join('')}
      <form id="coForm" class="subj-row" autocomplete="off"><input name="email" type="email" required placeholder="${L('e-mel pasangan', 'partner\'s e-mail')}"><button class="btn primary" type="submit">📨 ${L('Jemput', 'Invite')}</button></form>
      <div id="coErr" class="err"></div>
      <p class="fine">💡 ${L('Pasangan belum ada akaun? Minta dia <b>Daftar → Ibu bapa</b> dahulu (tidak perlu tambah anak).', 'No account yet? Ask them to <b>Sign up → Parent</b> first (no need to add children).')}</p></div>`;
  }
  function convCard(id) {
    const k = (S.kids || []).find((x) => x.id === id); if (!k) return '';
    return `<form class="credcard" id="convForm" autocomplete="off"><h3>🆔 ${L('Buat ID untuk', 'Make an ID for')} ${esc(k.name)}</h3>
      <p class="fine">${L('Semua kemajuan, pelekat dan bintang dipindahkan ke akaun ID anak ini. Selepas ini anak log masuk di telefonnya sendiri; anda masih nampak kemajuannya di papan keluarga.', 'All progress, stickers and stars move to this child\'s ID account. Your child then logs in on their own phone; you still see their progress on the family board.')}</p>
      <label>🆔 ${L('ID log masuk', 'Login ID')}<input name="lid" required minlength="4" maxlength="20" autocapitalize="none" spellcheck="false" placeholder="${esc(String(k.name || '').toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g, '').slice(0, 12) || 'anak')}.t${k.tahun || 1}" data-idcheck><small class="idhint"></small></label>
      <label>🔑 ${L('Kata laluan (min 8)', 'Password (min 8)')}<input name="pw" type="text" required minlength="8" maxlength="40" autocomplete="off" value="${esc(S.kidPw || (S.kidPw = Sync.pwSuggest()))}"></label>
      <input type="hidden" name="kid" value="${esc(id)}" data-norestore>
      <div class="actions-row center"><button class="btn primary" type="submit">🆔 ${L('Buat ID & pindah kemajuan', 'Make ID & move progress')}</button><button class="btn ghost" type="button" data-act="convclose">${L('Batal', 'Cancel')}</button></div>
      <div id="convErr" class="err"></div></form>`;
  }
  // ================= 📊 Pantau: dashboard + report =================
  const fmtT = (sec) => { const m = Math.round((sec || 0) / 60); return m < 60 ? `${m} ${L('min', 'min')}` : `${Math.floor(m / 60)}${L('j', 'h')} ${m % 60}${L('m', 'm')}`; };
  function pantauRows() {
    if (ROLE() === 'teacher') {
      const c = S.cls; if (!c) return [];
      return c.students.map((sid) => { const m = (S.clsMembers || {})[sid] || {}, inf = (c.info || {})[sid] || {}; return { id: sid, name: m.name || inf.name || '-', lid: inf.lid || m.lid, email: inf.email, av: { id: sid, avatar: m.av, frameShow: m.fr }, ...m, name2: m.name }; });
    }
    const dev = (S.kids || []).filter((k) => k.kind !== 'parent').map((k) => ({ id: k.id, av: k, device: true, ...Sync.summaryOf(k), streak: (k.streak && k.streak.count) || 0 }));
    const linked = ((S.fam && S.fam.students) || []).map((id) => { const m = (S.famMem || {})[id]; return m ? { id, av: { id, avatar: m.av, frameShow: m.fr }, ...m } : null; }).filter(Boolean);
    // Menengah (Form 1–5) profiles kept in this same family account
    const mmDev = (S.mmKids || []).map((k) => { const tm = Sync.timeOf(k), ch = Object.values(k.ch || {}).filter((u) => u && u.n), b = ch.map((u) => u.best || 0);
      return { id: 'mm:' + k.id, av: k, name: k.name, mmOnly: true, form: k.form, xp: k.xp || 0, tw: tm.w, tt: tm.all, qn: k.qTotal || 0, mmAvg: b.length ? Math.round(b.reduce((x, y) => x + y, 0) / b.length) : null, mmCh: ch.length, updatedAt: k.updatedAt,
        tests: (k.tests || []).slice(0, 8).map((t) => ({ s: t.n ? Math.round(((t.marks ?? t.score) / (t.maxMarks || t.n)) * 100) : 0 })) }; });
    return [...dev, ...linked, ...mmDev];
  }
  function pantauTasks() { return ROLE() === 'teacher' ? ((S.cls && S.cls.tasks) || []) : ((S.fam && S.fam.tasks) || []); }
  function rowStats(r) {
    const units = Object.entries(r.units || {}).filter(([, u]) => u.n), t = r.tahun;
    const best = units.map(([k, u]) => ({ k, b: u.b || u.a || 0, un: unitOf(+k.split('-')[0], k.split('-').slice(1).join('-')) })).filter((x) => x.un);
    const mine = best.filter((x) => !t || x.k.startsWith(t + '-'));
    const avg = mine.length ? Math.round(mine.reduce((a, x) => a + x.b, 0) / mine.length) : null;
    const tw = r.tw || [0, 0, 0, 0, 0, 0, 0], week = tw.reduce((a, b) => a + b, 0);
    const days = r.updatedAt ? Math.floor((Date.now() - r.updatedAt) / 864e5) : null;
    const tasks = pantauTasks().filter((k) => !k.to || !k.to.length || k.to.includes(r.id));
    const done = tasks.filter((k) => taskDone(r, k.code) != null);
    if (r.mmOnly) return { avg: r.mmAvg, tried: r.mmCh, weak: [], strong: [], tw, week, today: tw[6], tasks: [], done: [], days };
    return { avg, tried: mine.length, weak: mine.filter((x) => x.b < 60).sort((a, b) => a.b - b.b).slice(0, 2), strong: mine.filter((x) => x.b >= 80).sort((a, b) => b.b - a.b).slice(0, 2), tw, week, today: tw[6], tasks, done, days };
  }
  async function loadPantau() {
    if (S.pantauBusy) return; S.pantauBusy = true;
    try {
      if (ROLE() === 'teacher') await loadClass();
      else { S.kids = await loadChildren(); await loadFamily(); S.mmKids = await Sync.listMenengah().catch(() => []); }
    } catch (e) { S.pantauErr = e.message; }
    S.pantauBusy = false; S.pantauAt = Date.now(); if (/^(#\/(pantau|anak|kelas)?)?$/.test(location.hash.split('?')[0])) rerenderKeepScroll();
  }
  function viewPantau(embedded) {
    if (embedded && (!Sync.user || !['parent', 'teacher'].includes(ROLE()))) return '';
    if (!Sync.user || !['parent', 'teacher'].includes(ROLE())) return `<div class="rduel-page"><p>${L('Untuk ibu bapa dan guru sahaja.', 'For parents and teachers only.')}</p></div>`;
    if (!S.pantauAt || Date.now() - S.pantauAt > 60000) setTimeout(loadPantau, 0);
    const teacher = ROLE() === 'teacher', rows = pantauRows(), back = S.p ? (teacher ? '#/kelas' : '#/') : '#/anak';
    const dayN = (i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return d.toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY', { weekday: 'narrow' }); };
    const st = rows.map((r) => [r, rowStats(r)]), totW = st.reduce((a, [, x]) => a + x.week, 0);
    const idle = st.filter(([, x]) => x.days == null || x.days >= 3), low = st.filter(([, x]) => x.avg != null && x.avg < 60);
    const title = teacher ? `${L('Pemantauan kelas', 'Class monitor')} · ${esc((S.cls && S.cls.name) || '')}` : L('Pemantauan anak', 'Children monitor');
    const card = ([r, x]) => {
      const mx = Math.max(600, ...x.tw);
      return `<div class="pcard"><div class="pc-h">${avHtml(r.av || r, 'md', true)}<div><b>${esc(r.name || '-')}</b><small>${r.mmOnly ? `🎓 Menengah · ${L('Tingkatan', 'Form')} ${r.form}` : r.tahun ? T(r.tahun) : ''}${r.lid ? ' · 🆔 ' + esc(r.lid) : r.device ? ' · 📱 ' + L('peranti ini', 'this device') : ''}</small></div><span class="pc-last ${x.days == null || x.days >= 3 ? 'warn' : ''}">🕒 ${agoTxt(r.updatedAt)}</span></div>
        <div class="pc-stats"><span>⏱ <b>${fmtT(x.today)}</b><small>${L('hari ini', 'today')}</small></span><span>📅 <b>${fmtT(x.week)}</b><small>${L('7 hari', '7 days')}</small></span><span>⭐ <b>${r.xp || 0}</b><small>${L('bintang', 'stars')}</small></span><span>🎯 <b>${x.avg == null ? '–' : x.avg + '%'}</b><small>${L('purata', 'average')}</small></span><span>📚 <b>${x.tried}</b><small>${L('topik', 'topics')}</small></span><span>✍️ <b>${r.qn || 0}</b><small>${L('soalan', 'questions')}</small></span></div>
        <div class="pc-week">${x.tw.map((v, i) => `<i style="height:${Math.max(3, Math.round((v / mx) * 100))}%" title="${fmtT(v)}"><em>${dayN(i)}</em></i>`).join('')}</div>
        ${r.mm ? `<div class="bline mmline">🎓 Menengah · ${L('Tingkatan', 'Form')} ${r.mm.form}: ⏱ <b>${fmtT((r.mm.tw || []).reduce((a, b) => a + b, 0))}</b> ${L('7 hari', '7 days')} · ⭐ <b>${r.mm.xp || 0}</b>${r.mm.avg != null ? ` · 🎯 <b>${r.mm.avg}%</b>` : ''} · 📚 ${r.mm.ch || 0} ${L('bab', 'chapters')}</div>` : ''}
        ${x.strong.length ? `<div class="bline">💪 ${x.strong.map((y) => `${y.un.icon} ${esc(y.un.title)} <b>${y.b}%</b>`).join(' · ')}</div>` : ''}
        ${x.weak.length ? `<div class="bline warn">⚠️ ${L('Perlu latih', 'Needs practice')}: ${x.weak.map((y) => `${y.un.icon} ${esc(y.un.title)} <b>${y.b}%</b>`).join(' · ')}</div>` : ''}
        ${(r.tests || []).length ? `<div class="btests">${r.tests.slice(0, 8).map((t) => `<i style="height:${Math.max(8, t.s)}%" class="${t.s >= 80 ? 'hi' : t.s >= 50 ? 'mid' : 'lo'}" title="${t.s}%"></i>`).join('')}<small>${L('Ujian terkini', 'Recent tests')}</small></div>` : ''}
        ${x.tasks.length ? `<div class="bline">📌 ${L('Kerja rumah', 'Homework')}: <b>${x.done.length}/${x.tasks.length}</b> ${L('siap', 'done')}${x.done.length ? ' · ' + x.done.slice(-3).map((k) => `${taskDone(r, k.code)}%`).join(', ') : ''}</div>` : ''}
      </div>`;
    };
    if (embedded) { // the same cards, inside the parent page / home page
      if (!rows.length) return S.pantauBusy ? `<p class="fine">${L('Memuatkan pemantauan…', 'Loading the monitor…')}</p>` : '';
      return `<section class="pantau-embed"><div class="pe-h"><h3>📊 ${title}</h3><a class="btn sm" href="#/pantau">🖨️ ${L('Laporan, Excel & kerja rumah', 'Report, Excel & homework')} →</a></div>
        <div class="p-sum"><span>👥 <b>${rows.length}</b> ${teacher ? L('murid', 'students') : L('anak', 'children')}</span><span>⏱ <b>${fmtT(totW)}</b> ${L('minggu ini', 'this week')}</span>${idle.length ? `<span class="warn">😴 <b>${idle.length}</b> ${L('tidak aktif ≥3 hari', 'inactive ≥3 days')}</span>` : ''}${low.length ? `<span class="warn">⚠️ <b>${low.length}</b> ${L('purata < 60%', 'average < 60%')}</span>` : ''}</div>
        <div class="pgrid">${st.map(card).join('')}</div></section>`;
    }
    const hw = teacher ? `<p class="fine noprint">📌 ${L('Beri kerja rumah kelas di', 'Set class homework in')} <a href="#/kelas">🏫 ${L('Kelas Saya', 'My Class')}</a>.</p>` : parentHwBox(rows);
    return `<div class="rduel-page pantau-page">
      <div class="rduel-top noprint"><a class="btn ghost sm" href="${back}">← ${L('Kembali', 'Back')}</a><b>📊 ${title}</b></div>
      <h2 class="printonly">📊 ${title} — ${new Date().toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')}</h2>
      ${S.pantauErr ? `<div class="notice">⚠️ ${esc(S.pantauErr)}</div>` : ''}
      ${!rows.length ? `<p class="fine">${S.pantauBusy ? L('Memuatkan…', 'Loading…') : teacher ? L('Belum ada murid dalam kelas.', 'No students in the class yet.') : L('Belum ada anak. Tambah anak di halaman Pilih Anak.', 'No children yet. Add one on the Choose a Child page.')}</p>` : `
      <div class="p-sum"><span>👥 <b>${rows.length}</b> ${teacher ? L('murid', 'students') : L('anak', 'children')}</span><span>⏱ <b>${fmtT(totW)}</b> ${L('minggu ini', 'this week')}</span>${idle.length ? `<span class="warn">😴 <b>${idle.length}</b> ${L('tidak aktif ≥3 hari', 'inactive ≥3 days')}</span>` : ''}${low.length ? `<span class="warn">⚠️ <b>${low.length}</b> ${L('purata < 60%', 'average < 60%')}</span>` : ''}</div>
      <div class="actions-row noprint"><button class="btn sm" data-act="pprint">🖨️ ${L('Cetak / simpan PDF', 'Print / save PDF')}</button><button class="btn sm" data-act="pcsv">⬇️ ${L('Muat turun Excel (CSV)', 'Download Excel (CSV)')}</button><button class="btn sm ghost" data-act="preload">🔄 ${L('Muat semula', 'Refresh')}</button></div>
      <div class="pgrid">${st.map(card).join('')}</div>
      <p class="fine">${L('⏱ Masa dikira hanya semasa app dibuka dan digunakan. Data dikemas kini setiap kali anak/murid menggunakan app.', '⏱ Time counts only while the app is open and being used. Data updates whenever the child/student uses the app.')}</p>`}
      ${hw}</div>`;
  }
  function parentHwBox(rows) {
    if (!rows.length) return '';
    const kid = rows.find((r) => r.id === S.hwKid) || rows[0], t = +kid.tahun || 3, due = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    const tasks = pantauTasks().slice().reverse();
    return `<div class="card noprint"><h3>📌 ${L('Kerja rumah (pilihan)', 'Homework (optional)')}</h3>
      <form id="famTaskForm" class="taskform">
        <label>${L('Untuk', 'For')}<select name="kid" data-act="hwkid">${rows.map((r) => `<option value="${esc(r.id)}" ${r.id === kid.id ? 'selected' : ''}>${esc(r.name)} (${T(r.tahun || 3)})</option>`).join('')}</select></label>
        <label>${L('Topik', 'Topic')}<select name="u"><option value="">🔀 ${L('Campur semua topik', 'All topics mixed')}</option>${C[t].units.filter((u) => u.id !== 'kbat').map((u) => `<option value="${u.id}">${u.icon} ${esc(u.title)}</option>`).join('')}</select></label>
        <label>${L('Soalan', 'Questions')}<select name="n">${[5, 10, 15, 20].map((x) => `<option ${x === 10 ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>${L('Tarikh akhir', 'Due date')}<input type="date" name="due" value="${due}" required></label>
        <button class="btn primary" type="submit">📌 ${L('Beri', 'Assign')}</button></form>
      ${tasks.length ? `<div class="tasks">${tasks.map((k) => { const r = rows.find((x) => (k.to || []).includes(x.id)), v = r ? taskDone(r, k.code) : null, un = k.u ? unitOf(k.t, k.u) : null;
        return `<div class="hw ${v != null ? 'done' : k.due < Date.now() ? 'late' : ''}"><span><b>${esc(r ? r.name : '?')}</b> · ${un ? un.icon + ' ' + esc(un.title) : '🔀 ' + L('Campuran', 'Mixed')} · ${k.n} ${L('soalan', 'qs')}<br><small>📅 ${new Date(k.due).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')}</small></span>${v != null ? `<b class="hwscore">✅ ${v}%</b>` : '⏳'}<button class="btn sm ghost" data-act="famtaskdel" data-id="${esc(k.id)}">🗑️</button></div>`; }).join('')}</div>` : `<p class="fine">${L('Anak akan nampak kerja rumah di halaman Utama dan markahnya muncul di sini.', 'Your child sees the homework on their Home page and the score shows here.')}</p>`}</div>`;
  }
  function pantauCsv() {
    const rows = pantauRows(), q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const head = [L('Nama', 'Name'), L('Tahun', 'Year'), 'ID', L('Minit hari ini', 'Minutes today'), L('Minit 7 hari', 'Minutes 7 days'), L('Jumlah minit', 'Total minutes'), L('Bintang', 'Stars'), L('Purata %', 'Average %'), L('Topik dicuba', 'Topics tried'), L('Soalan dijawab', 'Questions answered'), L('Kerja rumah siap', 'Homework done'), L('Ujian terkini %', 'Recent tests %'), L('Topik lemah', 'Weak topics'), L('Aktif terakhir', 'Last active'), L('Menengah: tingkatan', 'Menengah: form'), L('Menengah: minit 7 hari', 'Menengah: minutes 7 days'), L('Menengah: bintang', 'Menengah: stars')];
    const lines = rows.map((r) => { const x = rowStats(r); return [r.name, r.tahun, r.lid || '', Math.round(x.today / 60), Math.round(x.week / 60), Math.round((r.tt || 0) / 60), r.xp || 0, x.avg ?? '', x.tried, r.qn || 0, `${x.done.length}/${x.tasks.length}`, (r.tests || []).slice(0, 5).map((t) => t.s).join(' '), x.weak.map((y) => `${y.un.title} ${y.b}%`).join('; '), r.updatedAt ? new Date(r.updatedAt).toISOString().slice(0, 10) : '', r.mmOnly ? r.form : r.mm ? r.mm.form : '', r.mmOnly ? Math.round(x.week / 60) : r.mm ? Math.round((r.mm.tw || []).reduce((a, b) => a + b, 0) / 60) : '', r.mmOnly ? r.xp : r.mm ? r.mm.xp : ''].map(q).join(','); });
    const blob = new Blob(['\ufeff' + [head.map(q).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `MateMagik-${ROLE() === 'teacher' ? 'kelas' : 'keluarga'}-${today()}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function credCard(c) {
    const site = (CFG.homeUrl && /^https?:/.test(CFG.homeUrl) ? CFG.homeUrl : 'https://00neko00.github.io/matemagik/');
    return `<div class="credcard"><h3>🆔 ${L('Log masuk untuk', 'Login for')} ${esc(c.name || '')}</h3>
      <div class="credrow"><span>ID</span><b>${esc(c.id || '')}</b></div><div class="credrow"><span>${L('Kata laluan', 'Password')}</span><b>${esc(c.pw || '—')}</b></div>
      <p class="fine">${L(`Di peranti anak: buka <b>${esc(site)}</b> → <b>Log Masuk</b> → taip ID dan kata laluan di atas. Berfungsi di Tahun 1–6 dan Menengah.`, `On your child's device: open <b>${esc(site)}</b> → <b>Log In</b> → type the ID and password above. Works in Year 1–6 and Menengah.`)}</p>
      <div class="actions-row center"><button class="btn sm" data-act="credcopy" data-t="${esc(`MateMagik\nID: ${c.id}\n${L('Kata laluan', 'Password')}: ${c.pw || ''}\n${site}`)}">📋 ${L('Salin', 'Copy')}</button>${c.uid && c.mine ? `<button class="btn sm" data-act="kidpw" data-id="${esc(c.uid)}">✏️ ${L('Tukar kata laluan', 'Change password')}</button>` : ''}<button class="btn sm ghost" data-act="credclose">${L('Tutup', 'Close')}</button></div></div>`;
  }
  function viewChildren() {
    const kids = (S.kids || []).filter((k) => k.kind !== 'parent');
    return `<div class="login"><div class="login-card wide">
      <div class="hero-mark">${ROLE() === 'teacher' ? '👩‍🏫' : ROLE() === 'student' ? '🎒' : '👨‍👩‍👧'}</div>
      <h1>${ROLE() === 'teacher' ? L('Profil Guru', 'Teacher Profile') : ROLE() === 'student' ? L('Profil Saya', 'My Profile') : L('Pilih Anak', 'Choose a Child')}</h1>
      <p class="sub">☁️ ${esc(Sync.user ? Sync.shownLogin() : '')} · ${roleName(ROLE())} · <span class="planchip ${PREM() ? 'on' : ''}">${planLabel()}</span></p>
      ${ROLE() === 'parent' ? `<div class="whopick who-here"><span>${L('Siapa guna telefon ini?', 'Who is using this phone?')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, i, l]) => `<button type="button" data-act="who" data-w="${k}" class="${WHO() === k ? 'on' : ''}">${i} ${l}</button>`).join('')}</div>
      <p class="fine">👨‍👩 ${L('Ayah dan ibu boleh log masuk dengan <b>akaun yang sama</b> di telefon masing-masing.', 'Dad and mum can log in with <b>the same account</b> on their own phones.')}</p>
      <div class="playas">${[['ayah', '👨', L('Main sebagai Ayah', 'Play as Dad')], ['ibu', '👩', L('Main sebagai Ibu', 'Play as Mum')]].map(([k, i, l]) => { const pp = (S.kids || []).find((x) => x.kind === 'parent' && x.who === k); return `<button class="playasbtn ${WHO() === k ? 'me' : ''}" data-act="playas" data-w="${k}">${pp ? avHtml(pp, 'sm') : `<span class="pa-i">${i}</span>`}<b>${l}</b><small>${pp ? `⭐ ${pp.xp || 0} · ${T(pp.tahun)}` : L('Latihan & permainan untuk anda sendiri', 'Practice & games for yourself')}</small></button>`; }).join('')}</div>` : ''}
      ${ROLE() === 'parent' ? `<p class="fine">${kids.length + ((S.fam && S.fam.students) || []).length + ((S.fam && S.fam.invites) || []).length}/5 ${L('anak', 'children')}</p>` : ''}
      ${ROLE() === 'student' ? inviteCards() : ''}
      ${ROLE() === 'teacher' ? `<div class="famacts two"><a class="famact a4" href="#/pantau">📊<b>${L('Pemantauan & laporan', 'Monitor & report')}</b><small>${L('Setiap murid: masa & kemajuan', 'Every student: time & progress')}</small></a><a class="famact a2" href="#/kelas">🏫<b>${L('Kelas Saya', 'My Class')}</b><small>${L('ID murid & kerja rumah', 'Student IDs & homework')}</small></a></div>
        ${S.kidsLoading ? `<p class="fine">${L('Memuatkan…', 'Loading…')}</p>` : (() => { const tp = kids[0]; return `<div class="playas one"><button class="playasbtn me" ${tp ? `data-act="pickkid" data-id="${esc(tp.id)}"` : 'data-act="teachme"'}>${tp ? avHtml(tp, 'sm') : '<span class="pa-i">👩‍🏫</span>'}<b>${L('Masuk sebagai Cikgu', 'Enter as Teacher')}${tp ? ` · ${esc(tp.name)}` : ''}</b><small>${tp ? `⭐ ${tp.xp || 0} · ${T(tp.tahun)}` : L('Profil anda sendiri: latihan, chibi & permainan', 'Your own profile: practice, chibi & games')}</small></button></div>
        <p class="fine">👩‍🎓 ${L('Murid anda log masuk dengan akaun / ID mereka sendiri. Tambah murid dalam <b>Kelas Saya</b>; pantau mereka dalam <b>📊 Pemantauan</b>.', 'Your students log in with their own account / ID. Add students in <b>My Class</b>; monitor them in <b>📊 Monitor</b>.')}</p>`; })()}` : ''}
      ${ROLE() === 'parent' ? `<div class="famacts"><a class="famact a1" href="#/duel2">📲<b>${L('Main bersama anak', 'Play with your child')}</b><small>${L('🌐 Battle online, telefon masing-masing', '🌐 Online battle, each on own phone')}</small></a><a class="famact a4" href="#/pantau">📊<b>${L('Pantau anak', 'Monitor children')}</b><small>${L('Masa, kemajuan & kerja rumah', 'Time, progress & homework')}</small></a><button class="famact a2" data-act="famadd">🆔<b>${L('Buat ID anak', 'Make a child ID')}</b><small>${L('Anak log masuk tanpa e-mel', 'Child logs in without e-mail')}</small></button></div>` : ''}
      ${ROLE() === 'parent' ? helpCards() + coInviteCards() : ''}
      ${S.conv ? convCard(S.conv) : ''}
      ${S.cred ? credCard(S.cred) : ''}
      ${ROLE() === 'parent' && !S.kidsLoading ? viewPantau(true) : ''}
      ${ROLE() === 'parent' ? (S.coFams || []).map((f) => familyBoard(f.kids || [], f, f.mem, `👨‍👩 ${L('Keluarga', 'Family of')} ${esc(f.parentName || f.parentEmail || '')}`) + `<p class="fine">${L('Anda penjaga kedua dalam keluarga ini.', 'You are the second guardian in this family.')} <a href="#" data-act="coleave" data-id="${esc(f.id)}">${L('Keluar', 'Leave')}</a></p>`).join('') : ''}
      ${ROLE() === 'teacher' ? '' : S.kidsLoading ? `<p class="fine">${L('Memuatkan…', 'Loading…')}</p>` : kids.length ? `<div class="kids">${kids.map((k) => `<div class="kidwrap"><button class="kid" data-act="pickkid" data-id="${esc(k.id)}">${avHtml(k, 'md')}<b>${esc(k.name)}</b><span>${T(k.tahun)} · ⭐ ${k.xp || 0}</span><small class="noid">📱 ${L('Tiada ID — guna di peranti ini', 'No ID — this device only')}</small></button>${ROLE() === 'parent' ? `<button class="kidcred" data-act="kidtoid" data-id="${esc(k.id)}" title="${L('Buat ID untuk anak ini', 'Make an ID for this child')}">🆔</button>` : ''}<button class="kiddel" data-act="delkid" data-id="${esc(k.id)}" title="${L('Padam murid', 'Delete pupil')}" aria-label="${L('Padam', 'Delete')} ${esc(k.name)}">🗑️</button></div>`).join('')}</div>` : `${(S.fam && (S.fam.students || []).length) ? '' : `<p class="fine">${L('Belum ada murid dalam akaun ini. Tambah anak anda di bawah.', 'No pupils in this account yet. Add your child below.')}</p>`}`}
      ${ROLE() === 'parent' && S.fam && ((S.fam.students || []).length || (S.fam.invites || []).length) ? `<h3 class="famh">📧 ${L('Akaun anak sendiri (disambung)', 'Children\'s own accounts (linked)')}</h3><div class="kids">${(S.fam.students || []).map((id) => { const m = (S.famMem || {})[id] || {}; return `<div class="kidwrap"><button class="kid linked" data-act="famview" data-id="${esc(id)}">${avHtml({ id, avatar: m.av, frameShow: m.fr }, 'md', true)}<b>${esc(m.name || L('Anak', 'Child'))}</b><span>${m.tahun ? T(m.tahun) + ' · ' : ''}⭐ ${m.xp || 0}</span><small>${m.lid ? '🆔 ' + esc(m.lid) : '📧 ' + L('akaun sendiri', 'own account')} · ${agoTxt(m.updatedAt)}</small></button>${m.lid ? `<button class="kidcred" data-act="famcred" data-id="${esc(id)}" title="${L('Lihat ID & kata laluan', 'See ID & password')}">🆔</button>` : ''}<button class="kiddel" data-act="famrm" data-id="${esc(id)}" title="${L('Putuskan sambungan', 'Unlink')}">🔗</button></div>`; }).join('')}
        ${(S.fam.invites || []).map((em) => `<div class="kidwrap"><div class="kid pending"><span class="av md" style="background:#fff3b0">⏳</span><b>${esc(em)}</b><small>${L('Menunggu anak terima di app', 'Waiting for your child to accept in the app')}</small></div><button class="kiddel" data-act="famcancel" data-em="${esc(em)}" title="${L('Batal jemputan', 'Cancel invite')}">✖</button></div>`).join('')}</div>` : ''}
      ${ROLE() === 'parent' && Sync.user ? bgSwitch(!!(S.fam && S.fam.noBlackgate), 'fam', S.fam && S.fam.parent === Sync.user.uid && { premium: S.fam.premium, off: S.fam.noBgHost, kids: (S.fam.students || []).map((id) => ({ id, name: ((S.famMem || {})[id] || {}).name || L('Anak', 'Child') })) }) : ''}
      ${ROLE() === 'teacher' || (kids.length + ((S.fam && S.fam.students) || []).length + ((S.fam && S.fam.invites) || []).length) >= Sync.profileLimit() ? '' : `<details class="linkbox" ${kids.length && !S.addOpen ? '' : 'open'}><summary>➕ ${ROLE() === 'parent' ? L('Tambah anak', 'Add a child') : L('Buat profil', 'Create profile')}</summary>
        ${ROLE() === 'parent' ? `<div class="modesw addhow">${[['id', '🆔 ' + L('ID log masuk anak', 'Child login ID')], ['email', '📧 ' + L('E-mel anak', 'Child\'s e-mail')], ['here', '✍️ ' + L('Profil di peranti ini', 'Profile on this device')]].map(([k, l]) => `<button type="button" data-act="addhow" data-h="${k}" class="${(S.addHow || 'id') === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
        ${ROLE() === 'parent' && (S.addHow || 'id') === 'id' ? idKidForm() : ROLE() === 'parent' && S.addHow === 'email' ? `<form id="famForm" autocomplete="off">
          <p class="fine">${L('Sesuai jika anak ada telefon/tablet sendiri: anak log masuk dengan e-mel sendiri, anda lihat kemajuannya di sini.', 'Best when your child has their own phone/tablet: they log in with their own e-mail and you see their progress here.')}</p>
          <ol class="famsteps"><li>${L('Anak <b>daftar sebagai “Murid”</b> dengan e-mel sendiri (di peranti anak).', 'Your child <b>signs up as a “Student”</b> with their own e-mail (on their device).')}</li><li>${L('Masukkan e-mel anak di bawah.', 'Enter your child\'s e-mail below.')}</li><li>${L('Anak tekan <b>✅ Terima</b> dalam app.', 'Your child taps <b>✅ Accept</b> in the app.')}</li></ol>
          <label>${L('E-mel anak', 'Child\'s e-mail')}<input name="email" type="email" required placeholder="anak@gmail.com" autocomplete="off"></label>
          ${PREM() ? `<p class="fine">⭐ ${L('Anak yang disambung turut mendapat Premium anda.', 'Linked children also get your Premium.')}</p>` : ''}
          <button class="btn primary" type="submit">📨 ${L('Hantar jemputan', 'Send invite')}</button><div id="famErr" class="err"></div></form>` : `<form id="childForm" autocomplete="off">
          <label>${L('Nama murid', 'Pupil\'s name')}<input name="name" required maxlength="40"></label>
          ${dobPicker('')}
          <div class="tahun-detect" id="tahunDetect"></div>
          <label>${L('Tahun', 'Year')}<select name="tahun"><option value="auto">${L('Automatik (ikut umur)', 'Automatic (by age)')}</option>${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}">${T(t)}</option>`).join('')}</select></label>
          <button class="btn primary" type="submit">${L('Tambah', 'Add')}</button><div id="childErr" class="err"></div>
        </form>`}</details>`}
      ${ROLE() === 'parent' ? `<div class="pinrow"><span>🔒 <b>${L('Kunci anak', 'Child lock')}</b> — ${pinOn() ? L('PIN aktif: anak perlu PIN untuk tukar anak, log keluar, padam & bayaran.', 'PIN on: children need the PIN to switch child, log out, erase & payments.') : L('letak PIN 4 digit supaya anak tidak boleh tukar anak, log keluar atau padam.', 'set a 4-digit PIN so children can\'t switch child, log out or erase.')}</span><button class="btn sm" data-act="pinset">${pinOn() ? L('Tukar / buang PIN', 'Change / remove PIN') : L('Letak PIN', 'Set PIN')}</button></div>` : ''}
      <div class="actions-row center"><button class="btn ghost" data-act="logout">🚪 ${L('Log keluar', 'Log out')}</button></div>
      <div class="login-foot"><a href="${esc(CFG.homeUrl || '../')}">🌐 ${L('Laman rasmi · Harga', 'Official site · Prices')}</a></div>
    </div></div>`;
  }
  function cachePlan() { try { if (Sync.user) localStorage.setItem('mm_plan_' + Sync.user.uid, JSON.stringify({ plan: Sync.plan, role: (Sync.acct && Sync.acct.role) || 'parent' })); } catch (e) { /* */ } }
  function restorePlan(uid) { try { const x = JSON.parse(localStorage.getItem('mm_plan_' + uid) || 'null'); if (x && x.plan) { if (x.plan.premium && x.plan.until && x.plan.until < Date.now()) x.plan = { ...x.plan, premium: false, source: null, until: null }; Sync.plan = x.plan; Sync.acct = Sync.acct || { role: x.role, cached: true }; } } catch (e) { /* */ } }
  /** after logging in: make sure the account document exists, then go to the right place for the role */
  function takeAfter() { try { const a = localStorage.getItem('mm_after'); localStorage.removeItem('mm_after'); if (a) { const m = a.match(/pkg=([a-z]+-[my])/); if (m) S.pkg = m[1].replace(/^(parent|student|teacher)/, ROLE()); } return a && a.startsWith('#/') ? a.replace(/pkg=[a-z]+-/, 'pkg=' + ROLE() + '-') : ''; } catch (e) { return ''; } }
  async function afterSignIn() {
    const want = /^#\/live\?(pin=\d{6}|k=blackgate)/.test(location.hash) ? location.hash : null; // opened from MateMagik Menengah to host a game
    const kids = await loadChildren();
    await Sync.ensureAccount({ profiles: kids.map((k) => k.id), name: '' }); cachePlan(); // no role here: only the sign-up form decides it
    if (Sync.acct && Sync.acct.offline) toast('⚠️ ' + L('Akaun belum dapat disimpan di awan. Semak internet; jika berterusan, hubungi admin (Rules Firestore).', 'Your account could not be saved to the cloud yet. Check the internet; if it continues, contact the admin (Firestore Rules).'));
    S.kids = kids; S.kidsLoading = false; loadFamily();
    if (want && window.LIVE && window.LIVE.canHost(new URLSearchParams(want.split('?')[1] || ''))) { go(want); render(); return; }
    const r = ROLE();
    if ((r === 'student' || r === 'teacher') && kids.length === 1) { S.p = kids[0]; S.navFresh = true; Store.put(kids[0]); go(takeAfter() || (r === 'teacher' ? '#/kelas' : '#/')); render(); return; }
    go('#/anak'); render();
  }
  async function openChildren() {
    S.p = null; Store.clearCurrent(); S.kidsLoading = true; S.kids = [];
    go('#/anak'); render();
    S.kids = await loadChildren(); S.kidsLoading = false; loadFamily();
    if (location.hash === '#/anak') render();
  }

  function viewHome(t) {
    t = t || S.p.tahun;
    const units = C[t].units;
    const done = units.filter((u) => unitProg(t, u.id).n > 0).length;
    const lastTest = S.p.tests.find((x) => x.t === t);
    const h = new Date().getHours();
    const greet = h < 12 ? L('Selamat pagi', 'Good morning') : h < 19 ? L('Selamat petang', 'Good afternoon') : L('Selamat malam', 'Good evening');
    return shell(`
      ${ROLE() === 'student' && ((S.invites || []).length) ? inviteCards() : ''}${clsAskCards()}
      ${ROLE() === 'student' || (ROLE() === 'parent' && S.p && S.p.kind !== 'parent') ? taskCards() : ''}
      ${ROLE() === 'teacher' || (S.p && S.p.kind === 'parent') ? viewPantau(true) : ''}
      <section class="hello">
        <div><h2><a href="#/profil" class="hello-av" title="${L('Tukar gambar profil', 'Change profile picture')}">${avHtml(S.p, 'md')}</a>${greet}, ${esc(S.p.name || L('kawan', 'friend'))}! 👋</h2>
        <p>${L('Tahap', 'Level')} ${level(S.p.xp)} · ${L(`${done}/${units.length} topik Tahun ${t} sudah dicuba`, `${done}/${units.length} Year ${t} topics tried`)}${lastTest ? ` · ${L('Ujian terakhir', 'Last test')}: <b>${pct(lastTest.score, lastTest.n)}%</b>` : ''}</p></div>
        <div class="hello-actions">
          ${ROLE() === 'teacher' ? `<a class="btn primary" href="#/kelas">🏫 ${L('Kelas Saya', 'My Class')}</a><a class="btn live-btn" href="#/live">⚡ ${L('Permainan Kelas Langsung', 'Live Class Games')}${lockTag(PREM())}</a>` : `<a class="btn live-btn" href="#/sertai">⚡ ${L('Sertai permainan kelas', 'Join a class game')}</a>${Sync.user ? `<a class="btn duel2-btn" href="#/duel2">🌐 ${L('Battle Online', 'Online Battle')}</a>${Sync.bgBlock() || Sync.bgHostBlock() ? '' : `<a class="btn bg-home-btn" href="#/live?k=blackgate">🌑 Blackgate Online${lockTag(PREM() || !!Sync.bgVia())}</a>`}` : ''}`}
          <a class="btn ${ROLE() === 'teacher' ? '' : 'primary'}" href="#/ujian?t=${t}">📝 ${L('Ujian Rawak', 'Random Test')}${lockTag(PREM())}</a>
          <a class="btn dark" href="#/latihan/${t}/kbat">🧠 ${L('Cabaran KBAT', 'HOTS Challenge')}${lockTag(PREM())}</a>
          <a class="btn game-btn" href="#/main?t=${t}">🎮 ${L('Jom Main!', 'Play!')}</a>
          <a class="btn sifir-btn" href="#/sifir">✖️ ${L('Sifir 1–12', 'Times tables')}</a>
          <a class="btn album-btn" href="#/album">🐾 ${Object.keys(S.p.stickers || {}).length}/${STICKERS.list.length}</a>
        </div>
      </section>
      ${(() => { const st = certStatus(t); return `<a class="certstrip ${st.cert ? 'earned' : ''}" href="#/sijil"><span>${st.cert ? '🎓' : '🏁'}</span><div><b>${st.cert ? L(`Sijil Tahun ${t} diperoleh!`, `Year ${t} certificate earned!`) : L(`Menuju Sijil Tamat Tahun ${t}`, `Road to the Year ${t} Certificate`)}</b><div class="ubar"><i style="width:${st.cert ? 100 : Math.round(((st.passed + (st.testOk ? 1 : 0)) / (st.total + 1)) * 100)}%"></i></div><small>${st.cert ? L('Ketik untuk lihat & cetak', 'Tap to view & print') : L(`${st.passed}/${st.total} topik ≥ ${CERT_PASS}% · ujian ${st.testOk ? '✅' : '⬜'}`, `${st.passed}/${st.total} topics ≥ ${CERT_PASS}% · test ${st.testOk ? '✅' : '⬜'}`)}</small></div></a>`; })()}
      ${tahunTabs(t, '#/tahun/')}
      <section class="units">
        ${units.map((u) => { const pr = unitProg(t, u.id); return `
          <a class="unit ${u.id === 'kbat' ? 'unit-kbat' : ''}" href="#/unit/${t}/${u.id}" style="--uc:${u.color}">
            <span class="uicon">${u.icon}</span>
            <span class="utitle">${u.title}</span>
            <span class="ustars">${stars(pr.best)}</span>
            <span class="ubar"><i style="width:${pr.best}%"></i></span>
            <span class="umeta">${pr.n ? L(`${pr.n} soalan · terbaik ${pr.best}%`, `${pr.n} questions · best ${pr.best}%`) : L('Belum dicuba', 'Not tried yet')}</span>
            ${pr.n ? `<span class="umodes">${MODES().filter(([k]) => pr[k] != null).map(([k, i]) => `<i title="${k}">${i} ${pr[k]}%</i>`).join('')}</span>` : ''}
          </a>`; }).join('')}
      </section>`, '#/');
  }

  function viewUnit(t, id) {
    const u = unitOf(t, id); if (!u) return viewHome(t);
    const pr = unitProg(t, id), sc = (k) => (pr[k] == null ? '' : `<em class="${pr[k] >= 80 ? 'hi' : pr[k] >= 50 ? 'mid' : 'lo'}">${pr[k]}%</em>`);
    const tiles = [
      [`#/latihan/${t}/${id}`, '✏️', L('Latihan Objektif', 'Objective Practice'), L('10 soalan · pilih A–D', '10 questions · pick A–D'), 'bo', 'a'],
      [`#/latihan/${t}/${id}?m=s`, '✍️', L('Latihan Subjektif', 'Subjective Practice'), L('Tulis jawapan sendiri', 'Write your own answer'), 'bs', 'b'],
      ...(id !== 'kbat' ? [[`#/latihan/${t}/${id}?k=1`, '🧠', 'KBAT', L('Soalan berfikir aras tinggi', 'Higher-order thinking'), 'bk', 'c']] : []),
      [`#/ujian?t=${t}&u=${id}`, '📝', L('Ujian Bab', 'Chapter Test'), L('Bermasa · markah & gred', 'Timed · marks & grade'), 'bt', 'd'],
    ];
    const tabs = [...(window.KIDS && KIDS(t, id).length ? [['kidTop', '🐱', L('Belajar', 'Learn')]] : []), ['notesTop', '📖', L('Nota', 'Notes')], ...(window.EXAMTIPS && EXAMTIPS(t, id) ? [['examTop', '🎯', L('Cara Jawab', 'How to Answer')]] : []), ['exTop', '🧮', L('Contoh', 'Examples')], ...(['operasi', 'nombor'].includes(id) ? [['#/sifir', '✖️', L('Sifir', 'Times tables')]] : [])];
    return shell(`
      <div class="crumbs"><a href="#/tahun/${t}">${T(t)}</a> › ${u.title}</div>
      <section class="unit-head" style="--uc:${u.color}">
        <span class="uicon big">${u.icon}</span>
        <div><h2>${u.title}</h2><p>${stars(pr.best)} &nbsp; ${L(`Skor terbaik ${pr.best}% · ${pr.n} soalan dijawab`, `Best ${pr.best}% · ${pr.n} questions answered`)}</p></div>
      </section>
      <div class="utiles">${tiles.map(([h, i, l, d, k, c]) => `<a class="utile ${c}" href="${h}"><span class="ut-i">${i}</span><span class="ut-l">${l}${lockTag(PREM() || k === 'bo' || k === 'bs')}</span><span class="ut-d">${d}</span>${sc(k)}</a>`).join('')}</div>
      <div class="uprint"><button class="btn sm" data-act="print-notes" data-t="${t}" data-id="${id}">🖨️ ${L('Cetak Nota', 'Print Notes')}</button><button class="btn sm" data-act="print-ws" data-t="${t}" data-id="${id}">📄 ${L('Lembaran Kerja', 'Worksheet')}</button></div>
      <nav class="utabs" id="utabs">${tabs.map(([to, i, l], k) => to.startsWith('#') ? `<a href="${to}">${i} ${l}</a>` : `<a href="#" data-act="jump" data-to="${to}" class="${k === 0 ? 'on' : ''}">${i} ${l}</a>`).join('')}</nav>
      ${viewKids(t, id)}
      <article class="notes" id="notesTop"><div class="notes-tag">📖 ${L('Nota penuh', 'Full notes')}</div>${math(u.notes())}${window.EXAMTIPS ? math(EXAMTIPS(t, id)) : ''}</article>
      ${viewExamples(t, id)}`, '#/');
  }
  // ================= plans: Free vs Premium =================
  const FREE = () => Object.assign({ practicePerDay: 10, games: ['belon', 'kad', 'bs'] }, CFG.free || {});
  const PREM = () => !Sync.enabled || !!(Sync.plan && Sync.plan.premium);
  const ROLE = () => (Sync.acct && Sync.acct.role) || (S.p && S.p.kind === 'teacher' ? 'teacher' : null) || (S.p && S.p.owner ? 'parent' : 'guest');
  const lockTag = (on) => (on ? '' : ' <span class="lk" title="Premium">🔒</span>');
  // Ayah or Ibu: both parents share ONE family account; each phone remembers who is using it
  const whoKey = () => 'mm_who_' + ((Sync.user && Sync.user.uid) || '');
  function WHO() { try { return localStorage.getItem(whoKey()) || (Sync.acct && Sync.acct.ptype) || ''; } catch (e) { return ''; } }
  function setWho(v) { try { localStorage.setItem(whoKey(), v); } catch (e) { /* */ } }
  const whoName = (w) => ({ ayah: L('Ayah', 'Dad'), ibu: L('Ibu', 'Mum') }[w] || '');
  const roleName = (r) => ({ parent: whoName(WHO()) || L('Ibu bapa', 'Parent'), student: L('Murid', 'Student'), teacher: L('Guru', 'Teacher'), guest: L('Tetamu', 'Guest') }[r] || r);
  const planLabel = () => { const pl = Sync.plan || {}; if (!Sync.enabled) return L('Penuh', 'Full'); if (!pl.premium) return L('Percuma', 'Free'); return { temp: L('Premium sementara ⏳', 'Temporary Premium ⏳'), pilot: L('Premium · Perintis 🎉', 'Premium · Pilot 🎉'), class: L('Premium · melalui kelas guru', 'Premium · via teacher\'s class'), admin: 'Admin', premium: 'Premium' }[pl.source] || 'Premium'; };
  // which screens need Premium (returns a reason key or '')
  function gate(parts, params) {
    if (PREM()) return '';
    const [a, b] = parts;
    if (a === 'ujian') return 'test';
    if (a === 'latihan' && (parts[2] === 'kbat' || params.get('k') === '1')) return 'kbat';
    if (a === 'sijil') return 'cert';
    if (a === 'main' && b && !FREE().games.includes(b)) return 'game';
    if (a === 'kelas') return 'class';
    return '';
  }
  function practiceAllowed() {
    if (PREM()) return true;
    const d = today(); S.p.daily = S.p.daily && S.p.daily.d === d ? S.p.daily : { d, n: 0 };
    return S.p.daily.n < FREE().practicePerDay;
  }
  function viewJoinApp() {
    return `<main class="wrap"><div class="card joinapp"><h2>🧒 ${L('Daftar untuk MateMagik Tahun 1–6', 'Sign up for MateMagik Year 1–6')}</h2>
      <p>${L(`Akaun <b>${esc(Sync.shownLogin())}</b> didaftarkan untuk <b>MateMagik Tingkatan 1–5</b>. Untuk guna Tahun 1–6 dengan akaun yang sama, daftar dahulu — percuma.`, `The account <b>${esc(Sync.shownLogin())}</b> is signed up for <b>MateMagik Form 1–5</b>. To use Year 1–6 with the same account, sign up first — it is free.`)}</p>
      <p class="fine">⭐ ${L('Premium dibeli berasingan: pakej <b>Tahun 1–6</b>, atau pakej <b>Tahun 1–6 + Tingkatan 1–5</b> (jimat).', 'Premium is bought separately: the <b>Year 1–6</b> package, or the <b>Year 1–6 + Form 1–5</b> package (saves money).')}</p>
      <div class="actions-row"><button class="btn primary big" data-act="joinapp">✅ ${L('Daftar Tahun 1–6 (percuma)', 'Sign up for Year 1–6 (free)')}</button><a class="btn" href="../menengah/">🎓 ${L('Kembali ke Tingkatan 1–5', 'Back to Form 1–5')}</a><button class="btn" data-act="logout">🚪 ${L('Log keluar', 'Log out')}</button></div></div></main>`;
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
    return `<div class="card stopcard">${h}<p>${L(`Sudah dibayar hingga ${d} · ${APPNAME(x.apps)}. Tiada pembaharuan automatik.`, `Paid until ${d} · ${APPNAME(x.apps)}. It does not renew automatically.`)}</p><button class="btn sm danger" data-act="stopprem">${L('Berhenti langgan', 'Cancel Premium')}</button></div>`;
  }
  async function stopPremium(b, stop) {
    const x = Sync.paidPlan(); if (!x) return; const d = `<b>${fmtDate(x.until)}</b>`;
    if (stop && !(await ask(L(`Berhenti langgan Premium? Anda masih boleh guna Premium hingga ${d}. Selepas itu akaun menjadi Percuma. Kemajuan tidak dipadam.`, `Cancel Premium? You can still use Premium until ${d}. After that the account becomes Free. Your progress is not deleted.`) + (ROLE() === 'teacher' ? ' ' + L('Premium murid dalam kelas anda juga tamat pada tarikh itu.', 'Premium for the students in your class ends on the same day.') : ''), L('Berhenti langgan', 'Cancel Premium'), L('Kekalkan', 'Keep it')))) return;
    b.disabled = true;
    try { await Sync.stopPremium(stop); toast(stop ? '✅ ' + L('Langganan dihentikan', 'Subscription cancelled') : '⭐ ' + L('Pemberhentian dibatalkan', 'Cancellation undone')); cachePlan(); rerenderKeepScroll(); } catch (e) { b.disabled = false; toast('⚠️ ' + esc(e.message)); }
  }
  function viewPremium(why) {
    const pl = Sync.plan || {}, acct = !!(S.p && S.p.owner), r = ROLE();
    const msg = { test: L('Ujian Rawak & Ujian Bab', 'Random & Chapter Tests'), kbat: L('Latihan KBAT', 'HOTS practice'), cert: L('Sijil Tamat Tahun', 'Year certificates'), game: L('Semua 20 permainan', 'All 20 games'), print: L('Cetak nota, lembaran kerja & kertas ujian', 'Printing notes, worksheets & test papers'), class: L('Kelas guru', 'Teacher class'), live: L('Permainan Kelas Langsung (Kuiz & Serigala Nombor)', 'Live Class Games (Quiz & Number Wolf)'), blackgate: L('Menjadi Moderator Blackgate Online (mana-mana akaun Premium, termasuk murid dalam kelas atau keluarga Premium)', 'Moderating Blackgate Online (any Premium account, including students in a Premium class or family)'), liveteacher: L('Menganjurkan Permainan Kelas Langsung (akaun Guru Premium)', 'Hosting Live Class Games (Premium Teacher account)'), practice: L(`Latihan tanpa had (Percuma: ${FREE().practicePerDay} set sehari)`, `Unlimited practice (Free: ${FREE().practicePerDay} sets a day)`) }[why];
    const rows = [
      [L('Nota, Belajar dengan Momo, Contoh, Sifir', 'Notes, Learn with Momo, Examples, Times tables'), true, true],
      [L('Latihan objektif & subjektif', 'Objective & subjective practice'), L(`${FREE().practicePerDay} set / hari`, `${FREE().practicePerDay} sets / day`), L('Tanpa had', 'Unlimited')],
      [L('Ujian Rawak & Ujian Bab', 'Random & Chapter Tests'), false, true],
      [L('Latihan KBAT', 'HOTS practice'), false, true],
      [L('Permainan', 'Games'), L(`${FREE().games.length} permainan`, `${FREE().games.length} games`), L('Semua 20', 'All 20')],
      [L('Cetak nota, lembaran kerja, ujian', 'Print notes, worksheets, tests'), false, true],
      [L('Sijil Tamat Tahun', 'Year certificates'), false, true],
      [L('Kelas guru (30 murid) — murid dalam kelas turut dapat Premium', 'Teacher class (30 students) — students in the class get Premium too'), false, true],
      [L('Guru: anjurkan Kuiz Langsung & Serigala Nombor (murid sertai percuma dengan PIN)', 'Teachers: host Live Quiz & Number Wolf (pupils join free with a PIN)'), false, true],
    ];
    const cell = (v) => (v === true ? '✅' : v === false ? '—' : esc(v));
    return shell(`
      <section class="prem-hero"><div class="prem-star">⭐</div><h2>${L('MateMagik Premium', 'MateMagik Premium')}</h2>
        ${why ? `<p class="prem-why">🔒 <b>${msg}</b> ${L('ialah ciri Premium.', 'is a Premium feature.')}</p>` : ''}
        <p>${L('Pelan anda sekarang', 'Your plan now')}: <b class="planchip ${pl.premium ? 'on' : ''}">${planLabel()}</b>${pl.premium && pl.apps ? ` · ${APPNAME(pl.apps)}` : ''}${acct ? ` · ${roleName(r)}` : ''}</p>${!pl.premium && pl.own === 'menengah' ? `<p class="prem-why">ℹ️ ${L('Premium anda untuk <b>Tingkatan 1–5</b> sahaja. Untuk Tahun 1–6, pilih pakej <b>Tahun 1–6</b> atau <b>Tahun 1–6 + Tingkatan 1–5</b> di bawah.', 'Your Premium is for <b>Form 1–5</b> only. For Year 1–6, choose the <b>Year 1–6</b> or <b>Year 1–6 + Form 1–5</b> package below.')}</p>` : ''}</section>
      ${acct ? stopCard() : ''}
      <div class="card"><div class="scroll"><table class="ntable prem-t"><tr><th></th><th>${L('Percuma', 'Free')}</th><th>⭐ Premium</th></tr>${rows.map(([n, f, p]) => `<tr><td>${n}</td><td>${cell(f)}</td><td>${cell(p)}</td></tr>`).join('')}</table></div></div>
      ${viewSubscribe(acct, r)}
      <div class="actions-row center"><button class="btn ghost" onclick="history.back()">← ${L('Kembali', 'Back')}</button></div>`, '#/');
  }
  // ---------- subscribe: plan + payment receipt ----------
  const APPNAME = (a) => ({ rendah: L('Tahun 1–6', 'Year 1–6'), menengah: L('Tingkatan 1–5', 'Form 1–5'), both: L('Tahun 1–6 + Tingkatan 1–5', 'Year 1–6 + Form 1–5') }[a || 'both']);
  function pkgName(id, apps) { id = id || ''; return (id.endsWith('-y') ? L('Tahunan', 'Yearly') : L('Bulanan', 'Monthly')) + ' · ' + roleName(id.split('-')[0]) + (apps ? ' · ' + APPNAME(apps) : ''); }
  function monthPrice(role, apps) { const k = role === 'guest' ? 'parent' : role, base = (CFG.plans || {})[k] || 12.9; return apps === 'menengah' ? ((CFG.plansMenengah || {})[k] || base) : apps === 'both' ? ((CFG.plansBoth || {})[k] || Math.round(base * 1.6) - 0.1) : base; }
  function money(n) { return 'RM' + Number(n).toFixed(2); }
  function planOptions(role, apps) {
    apps = apps || S.pkgApps || 'rendah'; const m = monthPrice(role, apps), pay = CFG.yearPayMonths || 11;
    return [{ id: role + '-m', apps, months: 1, amount: m, label: L('Bulanan', 'Monthly'), sub: L('1 bulan', '1 month') }, { id: role + '-y', apps, months: 12, amount: Math.round(m * pay * 100) / 100, label: L('Tahunan', 'Yearly'), sub: L(`12 bulan · bayar ${pay} sahaja`, `12 months · pay for ${pay}`), best: true }];
  }
  function viewSubscribe(acct, role) {
    if (!acct) return `<div class="card"><h3>📩 ${L('Langgan Premium', 'Subscribe to Premium')}</h3><p>${Sync.enabled ? L('Daftar akaun dahulu (percuma), kemudian langgan Premium.', 'Create a free account first, then subscribe.') : ''}</p>${Sync.enabled && S.p ? `<button class="btn primary" data-act="upgrade">☁️ ${L('Daftar akaun', 'Create account')}</button>` : ''}</div>`;
    if (!Sync.user) return `<div class="card"><p class="fine">${L('Memuatkan akaun…', 'Loading account…')}</p></div>`;
    if (S.upgFor !== Sync.user.uid) { S.upgFor = Sync.user.uid; S.myUpg = undefined; Sync.myUpgrade().then((x) => { S.myUpg = x; if (location.hash.startsWith('#/premium')) rerenderKeepScroll(); }); }
    const U = S.myUpg, opts = planOptions(role), sel = opts.find((o) => o.id === S.pkg) || opts[1];
    const who = { parent: L('Ibu bapa · hingga 5 anak', 'Parent · up to 5 children'), student: L('Murid · 1 akaun', 'Student · 1 account'), teacher: L('Guru · kelas 30 murid (murid turut Premium)', 'Teacher · class of 30 (students get Premium too)') }[role] || '';
    const status = U ? `<div class="upgstat ${U.status}"><b>${{ menunggu: '⏳ ' + L('Menunggu pengesahan admin', 'Waiting for admin approval'), lulus: '✅ ' + L('Diluluskan', 'Approved'), ditolak: '❌ ' + L('Ditolak', 'Rejected') }[U.status] || U.status}</b> · ${esc(pkgName(U.pkg, U.apps))} · ${money(U.amount || 0)} · ${fmtDate(U.at)}
        ${U.status === 'menunggu' && Sync.plan.source === 'temp' ? `<br><small>⭐ ${L('Premium sementara aktif hingga', 'Temporary Premium active until')} ${fmtDate(Sync.plan.until)}</small>` : ''}
        ${U.status === 'lulus' && Sync.plan.until ? `<br><small>⭐ Premium ${L('hingga', 'until')} ${fmtDate(Sync.plan.until)}</small>` : ''}
        ${U.status === 'ditolak' ? `<br><small>${L('Sila hubungi admin atau hantar resit yang betul.', 'Please contact the admin or send the correct receipt.')}</small>` : ''}</div>` : '';
    return `<div class="card sub-card"><h3>💳 ${L('Langgan Premium', 'Subscribe to Premium')}</h3><p class="fine">${who}</p>${status}
      <div class="nbox-t" style="font-weight:800;margin:8px 0 6px">📚 ${L('Pilih pakej', 'Choose the package')}</div>
      <div class="plan-pick app-pick">${['rendah', 'menengah', 'both'].map((a) => `<label class="${(S.pkgApps || 'rendah') === a ? 'on' : ''}"><input type="radio" name="pkgapp" value="${a}" data-act="pickapp" ${(S.pkgApps || 'rendah') === a ? 'checked' : ''}>${a === 'both' ? `<span class="pp-badge">💰 ${L('Jimat', 'Save')}</span>` : ''}<b>${a === 'rendah' ? '🧒' : a === 'menengah' ? '🎓' : '🧒🎓'} ${APPNAME(a)}</b><span class="pp-price">${money(monthPrice(role, a))}<small>/${L('bln', 'mo')}</small></span></label>`).join('')}</div>
      <div class="plan-pick">${opts.map((o) => `<label class="${o.id === sel.id ? 'on' : ''}"><input type="radio" name="pkg" value="${o.id}" data-act="pickpkg" ${o.id === sel.id ? 'checked' : ''}>${o.best ? `<span class="pp-badge">🎁 ${L('1 bulan PERCUMA', '1 month FREE')}</span>` : ''}<b>${o.label}</b><span class="pp-price">${money(o.amount)}</span><small>${o.sub}${o.best ? ` · ${money(o.amount / 12)}/${L('bln', 'mo')}` : ''}</small></label>`).join('')}</div>
      <div class="nbox tip pay-how"><div class="nbox-t">🏦 ${L('Langkah 1: Bayar', 'Step 1: Pay')} ${money(sel.amount)}</div>${CFG.payInfo || L('Maklumat pembayaran akan dikongsi oleh admin.', 'Payment details will be shared by the admin.')}${CFG.payee ? `<br><small>${L('Penerima', 'Payee')}: <b>${esc(CFG.payee)}</b></small>` : ''}</div>
      <form id="rcptForm"><div class="nbox-t" style="font-weight:800;margin:10px 0 6px">🧾 ${L('Langkah 2: Muat naik resit (bukti bayaran)', 'Step 2: Upload the receipt (proof of payment)')}</div>
        <label class="rcpt-drop"><input type="file" name="file" accept="image/*" required><span id="rcptPrev">📷 ${L('Tekan untuk pilih gambar / tangkap layar resit', 'Tap to choose a photo / screenshot of the receipt')}</span></label>
        <label>${L('No. rujukan (pilihan)', 'Reference no. (optional)')}<input name="ref" maxlength="60"></label>
        <button class="btn primary big" type="submit">📨 ${L('Hantar resit', 'Send receipt')}</button>
        <p class="fine">⚡ ${L('Premium sementara <b>2 hari</b> bermula serta-merta (sekali sahaja). AI menyemak resit, kemudian admin mengesahkan pelan penuh.', '<b>2-day</b> temporary Premium starts straight away (once only). AI checks the receipt, then the admin confirms the full plan.')}</p>
        <div id="rcptErr" class="err"></div></form></div>`;
  }
  function compressImage(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader(); fr.onerror = () => rej(new Error('read'));
      fr.onload = () => { const im = new Image(); im.onerror = () => rej(new Error(L('Fail bukan gambar.', 'This file is not an image.')));
        im.onload = () => { let w = im.width, h = im.height, mx = 1280; if (Math.max(w, h) > mx) { const k = mx / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
          const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
          let q = 0.8, out = c.toDataURL('image/jpeg', q); while (out.length > 800000 && q > 0.3) { q -= 0.1; out = c.toDataURL('image/jpeg', q); } res(out); };
        im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  // ---------- feedback / bug report (for testers) ----------
  function openFeedback() {
    const d = document.createElement('div'); d.className = 'gover modal';
    d.innerHTML = `<form class="gover-c fb-c" id="fbForm"><p style="font-weight:800;font-size:20px">💬 ${L('Maklum balas & lapor masalah', 'Feedback & report a problem')}</p>
      <div class="fb-types">${[['pepijat', '🐞', L('Masalah/pepijat', 'Bug')], ['cadangan', '💡', L('Cadangan', 'Idea')], ['soalan', '❓', L('Soalan', 'Question')]].map(([k, i, l], j) => `<label><input type="radio" name="type" value="${k}" ${j === 0 ? 'checked' : ''}><span>${i} ${l}</span></label>`).join('')}</div>
      <label>${L('Ceritakan kepada kami', 'Tell us')}<textarea name="msg" rows="4" maxlength="2000" required placeholder="${L('cth. Di Tahun 4 Pecahan, soalan 3 jawapan salah…', 'e.g. In Year 4 Fractions, question 3 has a wrong answer…')}"></textarea></label>
      <p class="fine">${L('Kami turut hantar halaman semasa dan jenis peranti untuk membantu membaiki masalah.', 'We also send the current page and device type to help fix problems.')}</p>
      <div class="actions-row center"><button class="btn primary" type="submit">📨 ${L('Hantar', 'Send')}</button><button class="btn" type="button" data-n>${L('Batal', 'Cancel')}</button></div></form>`;
    document.body.appendChild(d);
    d.querySelector('[data-n]').onclick = () => d.remove();
    d.querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); e.stopPropagation(); const f = e.target, btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try { await Sync.sendFeedback({ type: f.type.value, msg: f.msg.value.trim(), page: location.hash, lang: window.LANG(), profile: S.p ? `${S.p.name} · T${S.p.tahun}` : '', ver: appVersion() || 'web' }); d.remove(); toast(L('✅ Terima kasih! Maklum balas dihantar.', '✅ Thank you! Feedback sent.')); }
      catch (err) { btn.disabled = false; toast('⚠️ ' + esc(err.message)); }
    };
    d.querySelector('textarea').focus();
  }
  // ================= teacher: my class =================
  const newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += a[Math.floor(Math.random() * a.length)]; return c; };
  async function loadClass() {
    S.clsLoading = true;
    try {
      let c = await Sync.myClass();
      if (!c) { c = { name: L('Kelas ', 'Class ') + ((Sync.acct && Sync.acct.name) || ''), tahun: (S.p && S.p.tahun) || 4, code: newCode(), students: [], info: {}, teacherName: (Sync.acct && Sync.acct.name) || '' }; await Sync.saveClass(c); }
      const [mem, req] = await Promise.all([Sync.classMembers().catch(() => ({})), Sync.classRequests().catch(() => [])]);
      S.cls = c; S.clsMembers = mem; S.clsReq = req;
      S.idHelp = await Sync.idHelpFor(Sync.clsRef().collection('creds'));
      try { localStorage.setItem('mm_cls_' + Sync.user.uid, JSON.stringify({ c, mem, req })); } catch (e) { /* */ }
    } catch (e) { S.clsErr = e.message; }
    S.clsLoading = false; if (location.hash.startsWith('#/kelas')) render();
  }
  const heat = (v) => (v == null ? 'none' : v >= 80 ? 'hi' : v >= 60 ? 'mid' : v >= 40 ? 'low' : 'bad');
  function classGrid(c, M) {
    const t = +c.tahun || 4, units = C[t].units.filter((u) => u.id !== 'kbat');
    const val = (m, u) => { const x = m && m.units && m.units[`${t}-${u.id}`]; return x && x.n ? (x.b || x.a || 0) : null; };
    const colAvg = units.map((u) => { const v = c.students.map((sid) => val(M[sid], u)).filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; });
    const weak = units.map((u, j) => [u, colAvg[j]]).filter(([, v]) => v != null && v < 70).sort((a, b) => a[1] - b[1]).slice(0, 2);
    return `<div class="card"><h3>🟩 ${L('Grid kemajuan kelas', 'Class progress grid')} · ${T(t)}</h3>
      <p class="fine">${L('Markah terbaik setiap murid bagi setiap topik.', 'Each student\'s best score per topic.')} <span class="hk hi">80+</span><span class="hk mid">60+</span><span class="hk low">40+</span><span class="hk bad">&lt;40</span><span class="hk none">${L('belum', 'not yet')}</span></p>
      ${weak.length ? `<div class="notice">⚠️ ${L('Topik lemah kelas', 'Weakest class topics')}: ${weak.map(([u, v]) => `<b>${u.icon} ${esc(u.title)}</b> (${v}%)`).join(' · ')} — <a href="#/live?k=quiz&t=${t}">⚡ ${L('ulang kaji dengan Kuiz Langsung', 'revise with a Live Quiz')}</a></div>` : ''}
      <div class="scroll"><table class="heatgrid"><tr><th>${L('Murid', 'Student')}</th>${units.map((u) => `<th title="${esc(u.title)}">${u.icon}<small>${esc(u.title.split(' ')[0])}</small></th>`).join('')}</tr>
      ${c.students.map((sid) => { const m = M[sid], inf = (c.info || {})[sid] || {}; return `<tr><td>${esc((m && m.name) || inf.name || '-')}</td>${units.map((u) => { const v = val(m, u); return `<td class="hc ${heat(v)}">${v == null ? '·' : v}</td>`; }).join('')}</tr>`; }).join('')}
      <tr class="avgrow"><td><b>${L('Purata kelas', 'Class average')}</b></td>${colAvg.map((v) => `<td class="hc ${heat(v)}"><b>${v == null ? '·' : v}</b></td>`).join('')}</tr></table></div></div>`;
  }
  function taskDone(m, code) { const x = m && (m.tests || []).find((t) => t.c === code); return x ? x.s : null; }
  function classTasks(c, M) {
    const t = +c.tahun || 4, tasks = (c.tasks || []).filter((k) => k.app !== 'menengah').slice().reverse(), due = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    return `<div class="card"><h3>📌 ${L('Tugasan (kerja rumah)', 'Homework')}</h3>
      <form id="taskForm" class="taskform"><label>${L('Topik', 'Topic')}<select name="u"><option value="">🔀 ${L('Campur semua topik', 'All topics mixed')}</option>${C[t].units.filter((u) => u.id !== 'kbat').map((u) => `<option value="${u.id}">${u.icon} ${esc(u.title)}</option>`).join('')}</select></label>
        <label>${L('Soalan', 'Questions')}<select name="n">${[5, 10, 15, 20].map((x) => `<option ${x === 10 ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
        <label>${L('Jenis', 'Type')}<select name="kind"><option value="O">${L('Objektif', 'Objective')}</option><option value="S">${L('Subjektif', 'Subjective')}</option><option value="C">${L('Campuran', 'Mixed')}</option></select></label>
        <label>${L('Tarikh akhir', 'Due date')}<input type="date" name="due" value="${due}" required></label>
        <button class="btn primary" type="submit">📌 ${L('Beri tugasan', 'Assign')}</button></form>
      ${tasks.length ? `<div class="tasks">${tasks.map((k) => { const done = c.students.map((sid) => [sid, taskDone(M[sid], k.code)]); const fin = done.filter(([, v]) => v != null), av = fin.length ? Math.round(fin.reduce((a, [, v]) => a + v, 0) / fin.length) : null, un = k.u ? unitOf(t, k.u) : null, late = k.due < Date.now();
        return `<details class="task"><summary><span><b>${un ? un.icon + ' ' + esc(un.title) : '🔀 ' + L('Campuran', 'Mixed')}</b> · ${k.n} ${L('soalan', 'qs')}<br><small>${late ? '⌛' : '📅'} ${new Date(k.due).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')} · <code>${esc(k.code)}</code></small></span><span class="tprog"><b>${fin.length}/${c.students.length}</b> ${L('siap', 'done')}${av != null ? ` · ${av}%` : ''}</span></summary>
          <div class="tlist">${done.map(([sid, v]) => { const m = M[sid], inf = (c.info || {})[sid] || {}; return `<span class="${v == null ? 'no' : heat(v)}">${v == null ? '⏳' : '✅'} ${esc((m && m.name) || inf.name || '-')}${v != null ? ` <b>${v}%</b>` : ''}</span>`; }).join('')}</div>
          <div class="actions-row"><button class="btn sm" data-act="taskprint" data-code="${esc(k.code)}">🖨️ ${L('Cetak', 'Print')}</button><button class="btn sm danger" data-act="taskdel" data-id="${esc(k.id)}">🗑️ ${L('Padam', 'Delete')}</button></div></details>`; }).join('')}</div>` : `<p class="fine">${L('Belum ada tugasan. Murid akan nampak tugasan di halaman Utama mereka dan markah dihantar kepada anda secara automatik.', 'No homework yet. Students see it on their Home page and their scores come back to you automatically.')}</p>`}</div>`;
  }
  // student side: homework from my classes
  function myTasks() {
    const out = [], me = [S.p.id, Sync.user && Sync.user.uid];
    const fams = ROLE() === 'student' ? (Sync.families || []) : S.fam ? [S.fam] : [];
    fams.forEach((f) => (f.tasks || []).forEach((k) => { if (k.to && k.to.length && !k.to.some((x) => me.includes(x))) return; const mine = (S.p.tests || []).find((x) => x.code === k.code); if (k.due > Date.now() - 7 * 864e5 || mine) out.push({ ...k, cls: '', teacher: '👨‍👩 ' + (k.by || L('Ibu bapa', 'Parent')), score: mine ? pct(mine.marks ?? mine.score, mine.maxMarks || mine.n) : null }); }));
    (Sync.classes || []).forEach((c) => (c.tasks || []).filter((k) => k.app !== 'menengah').forEach((k) => { const mine = (S.p.tests || []).find((x) => x.code === k.code); if (k.due > Date.now() - 7 * 864e5 || mine) out.push({ ...k, cls: c.name, teacher: c.teacherName, score: mine ? pct(mine.marks ?? mine.score, mine.maxMarks || mine.n) : null }); }));
    return out.sort((a, b) => (a.score != null) - (b.score != null) || a.due - b.due).slice(0, 6);
  }
  function taskCards() {
    if (!S.p || !Sync.user) return '';
    const list = myTasks(); if (!list.length) return '';
    return `<div class="card hwcard"><h3>📌 ${L('Kerja rumah', 'Homework')}</h3>${list.map((k) => { const un = k.u ? unitOf(k.t, k.u) : null, late = k.due < Date.now();
      return `<div class="hw ${k.score != null ? 'done' : late ? 'late' : ''}"><span><b>${un ? un.icon + ' ' + esc(un.title) : '🔀 ' + L('Campuran', 'Mixed')}</b> · ${k.n} ${L('soalan', 'qs')}<br><small>${esc(k.teacher || k.cls || '')} · ${late ? '⌛ ' + L('lewat', 'late') : '📅 ' + L('hingga', 'until')} ${new Date(k.due).toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY')}</small></span>
        ${k.score != null ? `<b class="hwscore">✅ ${k.score}%</b>` : `<button class="btn primary sm" data-act="taskgo" data-code="${esc(k.code)}">▶ ${L('Mula', 'Start')}</button>`}</div>`; }).join('')}</div>`;
  }
  // parents & teachers can switch Blackgate off for their children / students
  const bgSwitch = (on, kind, list) => `<div class="card bg-ctl"><div><b>🌑 Blackgate</b> <span class="fine">${L('(permainan seram tanpa matematik)', '(spooky game, no maths)')}</span><p class="fine">${kind === 'class' ? L('Sekat untuk semua murid dalam kelas ini: mereka tidak boleh menyertai atau menganjurkan Blackgate semasa log masuk ke akaun mereka.', 'Block for every student in this class: they can\'t join or host Blackgate while signed in to their account.') : L('Sekat untuk anak-anak anda (profil di peranti ini dan akaun anak yang disambung): mereka tidak boleh menyertai atau menganjurkan Blackgate.', 'Block for your children (profiles on this device and linked child accounts): they can\'t join or host Blackgate.')}</p></div><button class="btn ${on ? 'danger' : ''}" data-act="bgblock" data-k="${kind}" data-on="${on ? 1 : 0}">${on ? '🔒 ' + L('Disekat — tekan untuk benarkan', 'Blocked — tap to allow') : '✅ ' + L('Dibenarkan — tekan untuk sekat', 'Allowed — tap to block')}</button>${on ? '' : bgHostList(kind, list)}</div>`;
  // who may host (be the Moderator of) Blackgate: students / children who are Premium through this class or family; on by default
  const bgHostList = (kind, x) => {
    if (!x || !x.premium || !(x.kids || []).length) return '';
    const off = x.off || [], n = x.kids.filter((k) => !off.includes(k.id)).length;
    return `<details class="bg-hosts" ${S.bgHostOpen ? 'open' : ''}><summary>🎙️ ${L('Siapa boleh jadi Moderator (hos)', 'Who can be the Moderator (host)')} · <b>${n}/${x.kids.length}</b></summary>
      <p class="fine">${kind === 'class' ? L('Murid dalam kelas Premium anda boleh menganjurkan Blackgate sendiri sebagai Moderator. Sekat murid tertentu di sini; mereka masih boleh menyertai permainan dengan PIN.', 'Students in your Premium class can host Blackgate themselves as the Moderator. Block a student here; they can still join games with the PIN.') : L('Anak dengan akaun sendiri yang disambung boleh menganjurkan Blackgate sebagai Moderator melalui Premium anda. Sekat anak tertentu di sini; mereka masih boleh menyertai permainan dengan PIN.', 'Linked children with their own accounts can host Blackgate as the Moderator through your Premium. Block a child here; they can still join games with the PIN.')}</p>
      ${x.kids.map((k) => { const b = off.includes(k.id); return `<div class="bg-hrow"><span>${esc(k.name || '-')}</span><button class="btn sm ${b ? 'danger' : ''}" data-act="bghost" data-k="${kind}" data-id="${esc(k.id)}" data-on="${b ? 1 : 0}">${b ? '🔒 ' + L('Disekat', 'Blocked') : '✅ ' + L('Boleh hos', 'Can host')}</button></div>`; }).join('')}</details>`;
  };
  function viewClass() {
    if (ROLE() !== 'teacher') return viewHome();
    if (!S.cls && !S.clsLoading && !S.clsErr) {
      try { const k = Sync.user && JSON.parse(localStorage.getItem('mm_cls_' + Sync.user.uid) || 'null'); if (k) { S.cls = k.c; S.clsMembers = k.mem; S.clsReq = k.req; } } catch (e) { /* */ } // show the saved copy at once
      loadClass();
    }
    if (!S.cls) return shell(`<h2 class="page-t">🏫 ${L('Kelas Saya', 'My Class')}</h2>${S.clsErr ? `<div class="notice">⚠️ ${esc(S.clsErr)}</div>` : `<p class="fine">${L('Memuatkan…', 'Loading…')}</p>`}`, '#/kelas');
    const c = S.cls, M = S.clsMembers || {}, n = c.students.length;
    const avg = (m) => { if (!m || !m.units) return '–'; const v = Object.entries(m.units).filter(([k]) => k.startsWith(m.tahun + '-')).map(([, u]) => u.b); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) + '%' : '–'; };
    const ago = (t) => { if (!t) return '–'; const d = Math.floor((Date.now() - t) / 864e5); return d <= 0 ? L('hari ini', 'today') : d === 1 ? L('semalam', 'yesterday') : L(`${d} hari lalu`, `${d} days ago`); };
    return shell(`
      ${bgSwitch(!!c.noBlackgate, 'class', { premium: c.premium, off: c.noBgHost, kids: c.students.map((sid) => ({ id: sid, name: (M[sid] && M[sid].name) || ((c.info || {})[sid] || {}).name })) })}
      <div class="page-th"><h2 class="page-t">🏫 ${L('Kelas Saya', 'My Class')}</h2><a class="btn live-btn pantau-btn" href="#/pantau">📊 ${L('Pemantauan & laporan', 'Monitor & report')}</a><a class="btn primary live-btn" href="#/live">⚡ ${L('Permainan Kelas Langsung', 'Live Class Games')}</a></div>
      <div class="grid2">
        <form class="card" id="clsForm"><h3>⚙️ ${L('Tetapan kelas', 'Class settings')}</h3>
          <label>${L('Nama kelas', 'Class name')}<input name="name" value="${esc(c.name)}" maxlength="40" required></label>
          <label>${L('Tahun', 'Year')}<select name="tahun">${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}" ${+c.tahun === t ? 'selected' : ''}>${T(t)}</option>`).join('')}</select></label>
          <button class="btn primary" type="submit">💾 ${L('Simpan', 'Save')}</button></form>
        <div class="card cls-code"><h3>🔑 ${L('Kod kelas', 'Class code')}</h3>
          <div class="codebig">${esc(c.code)}</div>
          <p class="fine">${L('Murid daftar sebagai <b>Murid</b>, kemudian masukkan kod ini di Profil → Kelas saya. Anda luluskan permintaan mereka di bawah.', 'Students sign up as <b>Student</b>, then enter this code in Profile → My class. You approve their request below.')}</p>
          <div class="actions-row"><button class="btn sm" data-act="clscopy">📋 ${L('Salin', 'Copy')}</button><button class="btn sm" data-act="clsnewcode">🔄 ${L('Kod baharu', 'New code')}</button></div></div>
      </div>
      ${helpCards()}
      ${S.cred ? credCard(S.cred) : ''}
      <div class="card"><h3>🆔 ${L('Buat ID murid (tanpa e-mel)', 'Create a student ID (no e-mail)')}</h3>
        <p class="fine">${L('Untuk murid tanpa e-mel: anda pilih ID + kata laluan, murid terus masuk kelas ini. Murid log masuk dengan ID di telefon/tablet/komputer makmal.', 'For students without e-mail: you choose an ID + password and the student goes straight into this class. They log in with the ID on any phone, tablet or lab computer.')}</p>
        <form id="clsIdForm" autocomplete="off" class="idgrid">
          <label>${L('Nama murid', 'Student name')}<input name="name" required maxlength="40"></label>
          <label>🆔 ID<input name="lid" required minlength="4" maxlength="20" autocapitalize="none" spellcheck="false" placeholder="${esc(((c.code || 'kelas') + '').toLowerCase().slice(0, 4))}.aiman" data-idcheck><small class="idhint"></small></label>
          <label>🔑 ${L('Kata laluan', 'Password')}<input name="pw" type="text" required minlength="8" maxlength="40" autocomplete="off" value="${esc(S.kidPw || (S.kidPw = Sync.pwSuggest()))}"></label>
          <button class="btn primary" type="submit" ${n >= 30 ? 'disabled' : ''}>🆔 ${L('Buat & masuk kelas', 'Create & add to class')}</button></form>
        <div id="clsIdErr" class="err"></div></div>
      <div class="card"><h3>➕ ${L('Tambah murid melalui e-mel', 'Add a student by email')}</h3>
        <form id="clsAdd" class="subj-row"><input type="email" name="email" required placeholder="murid@gmail.com" autocomplete="off"><button class="btn primary" type="submit">${L('Tambah', 'Add')}</button></form>
        <div id="clsErr" class="err"></div>
        <div class="cls-count"><div class="ubar"><i style="width:${Math.round((n / 30) * 100)}%"></i></div><b>${n}/30</b> ${L('murid', 'students')}</div>
        <p class="fine">⭐ ${L('Murid dalam kelas anda mendapat <b>Premium</b> selagi pelan anda aktif.', 'Students in your class get <b>Premium</b> while your plan is active.')}</p></div>
      ${(S.clsReq || []).length ? `<div class="card"><h3>📨 ${L('Permintaan menyertai', 'Join requests')} (${S.clsReq.length})</h3>${S.clsReq.map((r) => `<div class="reqrow"><span><b>${esc(r.name || '-')}</b> <small>${esc(r.email || '')}</small></span><span><button class="btn sm primary" data-act="clsok" data-id="${esc(r.id)}">✅ ${L('Terima', 'Accept')}</button> <button class="btn sm" data-act="clsno" data-id="${esc(r.id)}">✖</button></span></div>`).join('')}</div>` : ''}
      ${n ? classGrid(c, M) : ''}
      ${classTasks(c, M)}
      <div class="card"><h3>👩‍🎓 ${L('Senarai murid', 'Student list')}</h3>
        ${n ? `<div class="scroll"><table class="ntable cls-t"><tr><th>${L('Nama', 'Name')}</th><th>${L('Tahun', 'Year')}</th><th>XP</th><th>${L('Purata terbaik', 'Avg best')}</th><th>${L('Ujian', 'Tests')}</th><th>${L('Aktif', 'Active')}</th><th></th></tr>
          ${c.students.map((sid) => { const m = M[sid], inf = (c.info || {})[sid] || {}; return `<tr><td><div class="stuname">${avHtml({ id: sid, avatar: m && m.av, frameShow: m && m.fr }, 'sm', true)}<span><b>${esc((m && m.name) || inf.name || '-')}</b><br><small>${inf.lid ? `<a href="#" data-act="clscred" data-id="${esc(sid)}">🆔 ${esc(inf.lid)}</a>` : esc(inf.email || '')}</small></span></div></td><td>${m ? m.tahun : '–'}</td><td>${m ? m.xp : '–'}</td><td>${avg(m)}</td><td>${m && m.tests && m.tests.length ? m.tests.map((t) => t.s + '%').slice(0, 3).join(', ') : '–'}</td><td>${ago(m && m.updatedAt)}</td><td><button class="btn sm danger" data-act="clsrm" data-id="${esc(sid)}" title="${L('Keluarkan', 'Remove')}">✖</button></td></tr>`; }).join('')}</table></div>
          <p class="fine">${L('Data dikemas kini apabila murid menggunakan app.', 'Data updates when students use the app.')} <a href="#" data-act="clsreload">🔄 ${L('Muat semula', 'Refresh')}</a></p>`
          : `<p class="fine">${L('Belum ada murid. Tambah melalui e-mel atau kongsi kod kelas.', 'No students yet. Add by email or share the class code.')}</p>`}</div>`, '#/kelas');
  }

  // ----- Belajar dengan Momo (child-friendly slides) -----
  function viewKids(t, id) {
    if (!window.KIDS) return '';
    const sl = KIDS(t, id); if (!sl.length) return '';
    const key = `${t}-${id}`; if (!S.kid || S.kid.key !== key) S.kid = { key, i: 0, pick: null };
    const K = S.kid, i = Math.min(K.i, sl.length - 1), x = sl[i], last = i === sl.length - 1, done = (S.p.lessons || {})[key];
    const tr = x.try;
    return `<section class="kid-lesson" id="kidTop" aria-live="polite">
      <div class="kl-top"><span class="kl-badge">🐱 ${L('Belajar dengan Momo', 'Learn with Momo')}${done ? ' · ✅' : ''}</span>
        <div class="kl-dots">${sl.map((_, k) => `<button data-act="kidgo" data-i="${k}" class="${k === i ? 'on' : k < i ? 'past' : ''}" aria-label="${k + 1}"></button>`).join('')}</div></div>
      <div class="kl-body">
        <div class="kl-say"><span class="kl-momo" aria-hidden="true">${tr ? '🤔' : ['🐱', '😺', '😸', '😻'][i % 4]}</span><div class="kl-bubble">${math(x.say)}${speechOK() ? ` <button class="kl-sound" data-act="kidsay" aria-label="${L('Dengar', 'Listen')}">🔊</button>` : ''}</div></div>
        ${x.pic ? `<div class="kl-pic">${math(x.pic)}</div>` : ''}
        ${tr ? `<div class="kl-try"><div class="kl-q">${math(tr.q)}</div><div class="kl-ch">${tr.c.map((c, k) => `<button class="choice ${K.pick == null ? '' : k === tr.a ? 'right' : k === K.pick ? 'wrong' : 'dim'}" data-act="kidpick" data-i="${k}" ${K.pick != null && K.pick === tr.a ? 'disabled' : ''}><span class="lbl">${LET[k]}</span><span>${math(c)}</span></button>`).join('')}</div>
          ${K.pick == null ? '' : K.pick === tr.a ? `<div class="feedback ok">🎉 ${L('Hebat! Betul!', 'Great! That\'s right!')} ${L('Momo bangga dengan kamu!', 'Momo is proud of you!')}</div>` : `<div class="feedback bad">💪 ${L('Hampir! Cuba lagi.', 'Almost! Try again.')}</div>`}</div>` : ''}
      </div>
      <div class="kl-nav"><button class="btn" data-act="kidprev" ${i === 0 ? 'disabled' : ''}>← ${L('Kembali', 'Back')}</button><span class="fine">${i + 1} / ${sl.length}</span>
        ${last ? `<a class="btn primary" href="#/latihan/${t}/${id}">${L('Jom berlatih!', 'Let\'s practise!')} ✏️</a>` : `<button class="btn primary" data-act="kidnext">${L('Seterusnya', 'Next')} →</button>`}</div>
    </section>`;
  }
  const speechOK = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  function speak(html) {
    if (!speechOK()) return;
    const txt = String(html).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/(\d+)\/(\d+)/g, (m, a, b) => window.LANG() === 'en' ? `${a} over ${b}` : `${a} per ${b}`).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ').replace(/\s+/g, ' ').trim();
    const u = new SpeechSynthesisUtterance(txt), en = window.LANG() === 'en', vs = speechSynthesis.getVoices();
    const v = en ? vs.find((x) => /^en/i.test(x.lang)) : vs.find((x) => /^ms/i.test(x.lang)) || vs.find((x) => /^id/i.test(x.lang));
    if (v) u.voice = v; u.lang = v ? v.lang : en ? 'en-GB' : 'ms-MY'; u.rate = 0.9; u.pitch = 1.1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  // ----- Sifir 1–12 (times tables) -----
  function viewSifir(params) {
    const n = Math.min(12, Math.max(1, +(params.get('n') || S.sifirN || 2))), mode = params.get('m') || 'lihat'; S.sifirN = n;
    const tabsN = `<div class="sf-nums">${Array.from({ length: 12 }, (_, i) => i + 1).map((k) => `<a href="#/sifir?n=${k}&m=${mode}" class="${k === n ? 'on' : ''}">${k}</a>`).join('')}</div>`;
    const modes = [['lihat', '📋', L('Lihat', 'Learn')], ['sorok', '🙈', L('Uji diri', 'Self-test')], ['kuiz', '⚡', L('Kuiz', 'Quiz')], ['jadual', '🔢', L('Jadual 12×12', '12×12 grid')]];
    const modeBar = `<div class="modesw sf-modes">${modes.map(([k, i, l]) => `<a href="#/sifir?n=${n}&m=${k}" class="${k === mode ? 'on' : ''}">${i} ${l}</a>`).join('')}</div>`;
    let body = '';
    if (mode === 'lihat' || mode === 'sorok') {
      body = `<div class="sf-wrap"><div class="sf-list">${Array.from({ length: 12 }, (_, i) => i + 1).map((k) => `<div class="sf-row"><span class="sf-e">${n} × ${k}</span><span class="sf-eq">=</span>${mode === 'sorok' ? `<button class="sf-ans hide" data-act="sfreveal">${n * k}</button>` : `<b class="sf-ans">${n * k}</b>`}<span class="sf-dots" aria-hidden="true">${k <= 6 && n <= 6 ? Array.from({ length: k }, () => `<i>${'●'.repeat(n)}</i>`).join('') : ''}</span></div>`).join('')}</div>
        <div class="sf-side">${window.SV ? SV.pattern([n, n * 2, n * 3, n * 4], n * 5) : ''}
          <div class="nbox tip"><div class="nbox-t">💡 ${L('Tip', 'Tip')}</div>${sifirTip(n)}</div>
          ${mode === 'sorok' ? `<p class="fine">${L('Tekan setiap kotak untuk semak jawapan anda.', 'Tap each box to check your answer.')}</p>` : ''}</div></div>`;
    } else if (mode === 'kuiz') {
      const Q = S.sfQuiz && S.sfQuiz.n === n ? S.sfQuiz : (S.sfQuiz = { n, qs: R.shuffle(Array.from({ length: 12 }, (_, i) => i + 1)).slice(0, 10), i: 0, ok: 0, last: null });
      if (Q.i >= Q.qs.length) body = `<div class="card sf-done"><div class="big-score ${Q.ok >= 9 ? 'great' : Q.ok >= 6 ? 'ok' : 'low'}">${Q.ok}/10</div><h3>${Q.ok === 10 ? L('Hebat! Anda hafal sifir ', 'Brilliant! You know the ') + n + L('!', ' times table!') : L('Teruskan berlatih!', 'Keep practising!')}</h3><div class="actions-row center"><button class="btn primary" data-act="sfagain">🔁 ${L('Cuba lagi', 'Try again')}</button>${n < 12 ? `<a class="btn" href="#/sifir?n=${n + 1}&m=kuiz">${L('Sifir', 'Table')} ${n + 1} →</a>` : ''}</div></div>`;
      else { const k = Q.qs[Q.i]; body = `<div class="card sf-quiz"><div class="progress"><i style="width:${(Q.i / 10) * 100}%"></i></div><p class="fine">${L('Soalan', 'Question')} ${Q.i + 1}/10 · ✅ ${Q.ok}</p><div class="sf-qq">${n} × ${k} = ?</div>
        <form id="sfForm" autocomplete="off"><div class="subj-row"><input name="ans" inputmode="numeric" pattern="[0-9]*" required autofocus aria-label="${L('Jawapan', 'Answer')}"><button class="btn primary big" type="submit">${L('Semak', 'Check')} ✔</button></div></form>
        ${Q.last ? `<div class="feedback ${Q.last.ok ? 'ok' : 'bad'}">${Q.last.ok ? '🎉 ' + L('Betul!', 'Correct!') : `💪 ${L('Jawapan', 'Answer')}: ${Q.last.a} × ${Q.last.b} = <b>${Q.last.a * Q.last.b}</b>`}</div>` : ''}</div>`; }
    } else {
      body = `<div class="card sf-gridcard"><p class="fine">${L('Tekan mana-mana petak: baris × lajur.', 'Tap any square: row × column.')}</p><div class="scroll"><table class="sf-grid" id="sfGrid"><tr><th>×</th>${Array.from({ length: 12 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>${Array.from({ length: 12 }, (_, r) => `<tr><th>${r + 1}</th>${Array.from({ length: 12 }, (_, c) => `<td data-act="sfcell" data-r="${r + 1}" data-c="${c + 1}" class="${r + 1 === n || c + 1 === n ? 'hl' : ''}">${(r + 1) * (c + 1)}</td>`).join('')}</tr>`).join('')}</table></div><div class="sf-pick" id="sfPick">${L('Contoh', 'e.g.')}: ${n} × 7 = <b>${n * 7}</b></div></div>`;
    }
    return shell(`<h2 class="page-t">✖️ ${L('Sifir 1 – 12', 'Times Tables 1 – 12')}</h2>
      <p class="lead">${L('Hafal sifir supaya darab dan bahagi menjadi cepat dan mudah.', 'Learn your times tables so multiplying and dividing become quick and easy.')}</p>
      ${modeBar}${mode === 'jadual' ? '' : tabsN}${body}
      <div class="actions-row center"><button class="btn" data-act="print-sifir">🖨️ ${L('Cetak carta Sifir 1–12', 'Print times tables 1–12')}</button></div>`, '#/');
  }
  function sifirTip(n) {
    const t = {
      1: L('Apa-apa nombor × 1 = nombor itu sendiri.', 'Any number × 1 = the same number.'),
      2: L('× 2 = gandakan (tambah nombor itu kepada dirinya).', '× 2 = double it.'),
      3: L('Jumlah digit jawapan sifir 3 sentiasa boleh dibahagi dengan 3 (cth. 27 → 2 + 7 = 9).', 'The digits of a 3× answer always add up to a multiple of 3 (e.g. 27 → 2 + 7 = 9).'),
      4: L('× 4 = gandakan, kemudian gandakan lagi.', '× 4 = double, then double again.'),
      5: L('Jawapan sifir 5 sentiasa berakhir dengan 0 atau 5.', '5× answers always end in 0 or 5.'),
      6: L('× 6 = × 5 tambah satu lagi kumpulan.', '× 6 = × 5 plus one more group.'),
      7: L('Hafal yang sukar: 7 × 7 = 49, 7 × 8 = 56 (5, 6, 7, 8!).', 'Learn the tricky ones: 7 × 7 = 49, 7 × 8 = 56 (5, 6, 7, 8!).'),
      8: L('× 8 = gandakan tiga kali (× 2 × 2 × 2).', '× 8 = double three times.'),
      9: L('Jari ajaib: digit jawapan berjumlah 9 (cth. 9 × 6 = 54 → 5 + 4 = 9).', 'Magic fingers: the digits add up to 9 (e.g. 9 × 6 = 54 → 5 + 4 = 9).'),
      10: L('× 10 = tambah satu sifar di hujung.', '× 10 = put a zero on the end.'),
      11: L('11 × 1 hingga 9: ulang digit (11 × 4 = 44).', '11 × 1 to 9: repeat the digit (11 × 4 = 44).'),
      12: L('× 12 = × 10 tambah × 2 (12 × 6 = 60 + 12 = 72).', '× 12 = × 10 plus × 2 (12 × 6 = 60 + 12 = 72).'),
    };
    return t[n] + `<br><span class="fine">${L(`Ingat juga: ${n} × 3 = 3 × ${n} (tukar susunan, jawapan sama).`, `Also: ${n} × 3 = 3 × ${n} (swap the order, same answer).`)}</span>`;
  }
  function printSifir() {
    const tbl = (n) => `<div class="psf"><h3>${L('Sifir', 'Table')} ${n}</h3>${Array.from({ length: 12 }, (_, i) => `<div>${n} × ${i + 1} = <b>${n * (i + 1)}</b></div>`).join('')}</div>`;
    doPrint(`<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${L('Sifir 1 – 12', 'Times Tables 1 – 12')}</h1></div><div class="psfs">${Array.from({ length: 12 }, (_, i) => tbl(i + 1)).join('')}</div>`, L('Sifir 1-12', 'Times tables 1-12'));
  }
  // ----- extra worked examples (generated, each with the full working steps) -----
  const EX_N = 12;
  function makeExamples(t, id) {
    const u = unitOf(t, id), out = [], seen = new Set(); let g = 0, lastGen = '';
    const nK = id === 'kbat' ? EX_N : 2;
    while (out.length < EX_N && g++ < 400) {
      const wantK = out.length >= EX_N - nK;
      let q; try { q = genOne(t, u, wantK ? 'kbat' : 'nokbat', true); } catch (e) { continue; }
      const k = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer;
      if (seen.has(k) && g < 350) continue;
      if (q.gen === lastGen && u.gens.length > 2 && g < 250 && R.chance(0.7)) continue; // spread the question types
      seen.add(k); lastGen = q.gen; out.push(q);
    }
    return out;
  }
  function viewExamples(t, id) {
    S.examples = S.examples || {}; const key = `${t}-${id}|${window.LANG()}`;
    if (!S.examples[key]) S.examples[key] = makeExamples(t, id);
    const ex = S.examples[key];
    return `<section class="examples" id="exTop">
      <div class="ex-head"><div><h3>🧮 ${L(`${EX_N} Contoh Lagi`, `${EX_N} More Examples`)}</h3><p class="fine">${L('Cuba selesaikan dahulu, kemudian tekan <b>Tunjuk jalan kira</b> untuk semak langkah demi langkah.', 'Try it first, then tap <b>Show working</b> to check each step.')}</p></div>
        <button class="btn" data-act="newex" data-t="${t}" data-id="${id}">🔄 ${L('Contoh baharu', 'New examples')}</button></div>
      <div class="exlist">${ex.map((q, i) => `<div class="excard ${q.kbat ? 'k' : ''}">
        <div class="ex-n"><span>${L('Contoh', 'Example')} ${i + 1}</span>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span>' : ''}</div>
        <div class="qtext">${math(q.q)}</div>
        ${q.objOnly ? `<div class="ex-ch">${q.choices.map((c, j) => `<span><b>${LET[j]}</b> ${math(c)}</span>`).join('')}</div>` : ''}
        <details class="ex-sol"><summary>👀 ${L('Tunjuk jalan kira', 'Show working')}</summary>
          ${window.SV ? SV.auto(q) : ''}<ol class="ex-steps">${q.steps.map((st) => `<li>${math(st)}</li>`).join('')}</ol>
          <div class="ex-ans">✅ ${L('Jawapan', 'Answer')}: <b>${math(q.answer)}</b></div>
        </details></div>`).join('')}</div>
      <div class="actions-row center"><button class="btn primary" data-act="newex" data-t="${t}" data-id="${id}">🔄 ${L(`${EX_N} contoh baharu`, `${EX_N} new examples`)}</button><a class="btn" href="#/latihan/${t}/${id}">✏️ ${L('Sekarang cuba latihan', 'Now try the practice')}</a></div>
    </section>`;
  }

  // ----- practice -----
  function startPractice(t, id, kbatOnly, subj) {
    const u = unitOf(t, id);
    const qs = [], seen = new Set();
    let g = 0, lastGen = '';
    while (qs.length < 10 && g++ < 300) {
      const q = genOne(t, u, kbatOnly || id === 'kbat' ? 'kbat' : 'all', subj);
      const k = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer;
      if (seen.has(k) && g < 250) continue;
      if (q.gen === lastGen && u.gens.length > 2 && R.chance(0.6) && g < 200) continue; // spread question types
      seen.add(k); lastGen = q.gen; qs.push(q);
    }
    S.session = { t, id, kbatOnly, subj, qs, i: 0, picks: [], correct: 0, start: Date.now(), lang: window.LANG() };
  }
  function practiceHref(s, subj = s.subj) { const ps = []; if (s.kbatOnly) ps.push('k=1'); if (subj) ps.push('m=s'); return `#/latihan/${s.t}/${s.id}${ps.length ? '?' + ps.join('&') : ''}`; }
  function viewPractice() {
    const s = S.session, u = unitOf(s.t, s.id);
    if (s.i >= s.qs.length) return viewPracticeDone();
    const q = s.qs[s.i], picked = s.picks[s.i];
    const answered = picked !== undefined;
    const ok = answered && isRight(q, picked);
    return shell(`
      <div class="crumbs"><a href="#/unit/${s.t}/${s.id}">‹ ${u.title}</a></div>
      <div class="modesw"><a href="${practiceHref(s, false)}" class="${s.subj ? '' : 'on'}">✏️ ${L('Objektif', 'Objective')}</a><a href="${practiceHref(s, true)}" class="${s.subj ? 'on' : ''}">✍️ ${L('Subjektif', 'Subjective')}</a></div>
      <div class="progress"><i style="width:${(s.i / s.qs.length) * 100}%"></i></div>
      <div class="qcard ${answered ? (ok ? 'is-ok' : 'is-bad') : ''}">
        <div class="qmeta"><span>${L('Soalan', 'Question')} ${s.i + 1} / ${s.qs.length}</span>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span>' : ''}<span class="tag">${q.subj ? '✍️ ' + L('Subjektif', 'Subjective') + ` · ${marksOf(q)} ${L('markah', 'marks')}` : '✏️ ' + L('Objektif', 'Objective')}</span></div>
        <div class="qtext">${math(q.q)}</div>
        ${q.subj ? subjBox(q, picked, answered, 'subjForm') : `<div class="choices">${q.choices.map((c, i) => {
          let cls = '';
          if (answered) { if (c === q.answer) cls = 'right'; else if (i === picked) cls = 'wrong'; else cls = 'dim'; }
          return `<button class="choice ${cls}" data-act="pick" data-i="${i}" ${answered ? 'disabled' : ''}><span class="lbl">${LET[i]}</span><span>${math(c)}</span></button>`;
        }).join('')}</div>`}
        ${answered ? feedback(q, ok, picked) : ''}
      </div>
      ${answered ? `<div class="actions-row center"><button class="btn primary big" data-act="next">${s.i + 1 < s.qs.length ? L('Seterusnya ➜', 'Next ➜') : L('Lihat keputusan 🏁', 'See results 🏁')}</button></div>` : ''}
    `, '#/');
  }
  function subjBox(q, val, locked, formId) {
    const a = subjAffix(q);
    return `<form class="subj" id="${formId}" autocomplete="off">
      <div class="subj-row">${a.pre ? `<span class="affix">${a.pre}</span>` : ''}<input name="ans" ${a.numeric ? 'inputmode="decimal"' : ''} value="${esc(val ?? '')}" ${locked ? 'disabled' : ''} placeholder="${esc(a.hint)}" aria-label="${L('Jawapan', 'Answer')}">${a.suf ? `<span class="affix">${a.suf}</span>` : ''}
      ${formId === 'subjForm' && !locked ? `<button class="btn primary" type="submit">${L('Semak ✔', 'Check ✔')}</button>` : ''}</div>
      <div class="fine">${esc(a.hint)} · ${L('Tunjukkan jalan kerja di kertas!', 'Show your working on paper!')}</div></form>`;
  }
  function feedback(q, ok, picked) {
    const praise = [L('🎉 Betul! Hebat!', '🎉 Correct! Great!'), L('✅ Tepat sekali!', '✅ Spot on!'), L('🌟 Bagus!', '🌟 Well done!'), L('👏 Syabas!', '👏 Excellent!')];
    return `<div class="feedback ${ok ? 'ok' : 'bad'}">
      <div class="fb-title">${ok ? praise[Math.floor(Math.random() * praise.length)] : `💪 ${L('Belum tepat.', 'Not quite.')} ${q.subj ? `${L('Jawapan anda', 'Your answer')}: ${shownPick(q, picked)} · ` : ''}${L('Jawapan', 'Answer')}: <b>${math(q.answer)}</b>`}</div>
      ${scheme(q)}
    </div>`;
  }
  function scheme(q) {
    const marks = marksOf(q), steps = q.steps;
    const tags = steps.map(() => '');
    if (q.subj) { tags[steps.length - 1] = 'N1'; let k = marks - 1; for (let i = steps.length - 2; i >= 0 && k > 0; i--, k--) tags[i] = 'K1'; }
    return `<div class="scheme"><div class="scheme-t">📋 ${L('Skema jawapan · Langkah kerja', 'Answer scheme · Working steps')}${q.subj ? ` · ${marks} ${L('markah', 'marks')}` : ''}</div><ol>${steps.map((s, i) => `<li>${math(s)}${tags[i] ? ` <span class="mk">${tags[i]}</span>` : ''}</li>`).join('')}</ol>${window.SV ? SV.auto(q) : ''}${q.subj ? `<div class="fine">${L('K1 = markah kaedah · N1 = markah jawapan', 'K1 = method mark · N1 = answer mark')}</div>` : ''}</div>`;
  }
  function viewPracticeDone() {
    const s = S.session, u = unitOf(s.t, s.id), sc = pct(s.correct, s.qs.length);
    return shell(`
      <section class="result">
        <div class="big-score ${sc >= 80 ? 'great' : sc >= 50 ? 'ok' : 'low'}">${sc}%</div>
        <h2>${sc >= 90 ? L('Cemerlang! 🏆', 'Excellent! 🏆') : sc >= 70 ? L('Bagus! 🌟', 'Great! 🌟') : sc >= 50 ? L('Boleh tahan! 👍', 'Good effort! 👍') : L('Jangan putus asa! 💪', 'Keep going! 💪')}</h2>
        <p>${L(`${s.correct} daripada ${s.qs.length} betul`, `${s.correct} out of ${s.qs.length} correct`)} · ${u.title} · +${s.correct * 10 + s.qs.length * 2} ⭐</p>
        <div class="stars-big">${stars(sc)}</div>
        <div class="actions-row center">
          <button class="btn primary" data-act="again">🔁 ${L('Set soalan baharu', 'New set of questions')}</button>
          <button class="btn" data-act="again" data-subj="${s.subj ? '0' : '1'}">${s.subj ? '✏️ ' + L('Cuba objektif', 'Try objective') : '✍️ ' + L('Cuba subjektif', 'Try subjective')}</button>
          <a class="btn" href="#/unit/${s.t}/${s.id}">📖 ${L('Baca nota', 'Read notes')}</a>
          <button class="btn" data-act="print-session">🖨️ ${L('Cetak soalan + skema', 'Print questions + scheme')}</button>
        </div>
      </section>
      <h3 class="sec">${L('Semakan jawapan', 'Answer review')}</h3>
      ${reviewList(s.qs, s.picks)}`, '#/');
  }
  function reviewList(qs, picks) {
    return `<div class="review">${qs.map((q, i) => {
      const p = picks[i], ok = isRight(q, p);
      return `<details class="rv ${ok ? 'ok' : 'bad'}"><summary><b>${i + 1}.</b> ${ok ? '✅' : '❌'} ${q.subj ? '✍️' : ''} <span>${math(q.q.replace(/<div class="visbox">[\s\S]*?<\/div>/g, ' [' + L('rajah', 'diagram') + '] ').replace(/<[^>]+>/g, ' ').slice(0, 110))}…</span></summary>
        <div class="qtext">${math(q.q)}</div>
        <p>${L('Jawapan anda', 'Your answer')}: <b>${shownPick(q, p)}</b> · ${L('Jawapan betul', 'Correct answer')}: <b>${math(q.answer)}</b></p>${scheme(q)}</details>`;
    }).join('')}</div>`;
  }
  function recordPractice() {
    const s = S.session, key = `${s.t}-${s.id}`;
    const u = S.p.units[key] || { n: 0, c: 0, best: 0 };
    const sc0 = pct(s.correct, s.qs.length), mk = s.kbatOnly || s.id === 'kbat' ? 'bk' : s.subj ? 'bs' : 'bo';
    u.n += s.qs.length; u.c += s.correct; u.best = Math.max(u.best || 0, sc0); u[mk] = Math.max(u[mk] ?? 0, sc0); u.last = Date.now();
    S.p.units[key] = u;
    S.p.xp += s.correct * 10 + s.qs.length * 2;
    touchStreak(); Store.put(S.p);
    const sc = pct(s.correct, s.qs.length);
    if (sc >= 80) award(sc === 100 ? 1 : 0, L(`Lulus latihan ${sc}%`, `Passed practice with ${sc}%`));
    checkCert(s.t);
  }

  // ----- test -----
  const kindSelect = (sel = 'O') => `<label>${L('Jenis soalan', 'Question type')}<select name="kind"><option value="O" ${sel === 'O' ? 'selected' : ''}>✏️ ${kindLabel('O')}</option><option value="S" ${sel === 'S' ? 'selected' : ''}>✍️ ${kindLabel('S')}</option><option value="C" ${sel === 'C' ? 'selected' : ''}>📑 ${kindLabel('C')}</option></select></label>`;
  function viewTestSetup(params) {
    const t = +(params.get('t') || S.p.tahun), uid = params.get('u') || '', uu = uid && unitOf(t, uid);
    return shell(`
      ${uu ? `<div class="crumbs"><a href="#/tahun/${t}">${T(t)}</a> › <a href="#/unit/${t}/${uid}">${uu.title}</a> › ${L('Ujian Bab', 'Chapter Test')}</div>` : ''}
      <h2 class="page-t">📝 ${uu ? L('Ujian Bab: ', 'Chapter Test: ') + uu.title : L('Ujian Rawak', 'Random Test')}</h2>
      <p class="lead">${L('Soalan dijana secara rawak daripada semua topik — setiap ujian berbeza. Setiap ujian ada <b>kod set</b>: kongsi kod dengan rakan atau murid untuk mendapat kertas yang <b>sama</b>.', 'Questions are generated at random from every topic — every test is different. Each test has a <b>set code</b>: share it so others get the <b>same</b> paper.')}</p>
      <div class="grid2">
        <form class="card" id="testForm">
          <h3>${L('Ujian baharu', 'New test')}</h3>
          <label>${L('Tahun', 'Year')}<select name="t" data-retopic>${[1, 2, 3, 4, 5, 6].map((k) => `<option ${k === t ? 'selected' : ''} value="${k}">${T(k)}</option>`).join('')}</select></label>
          <label>${L('Topik', 'Topic')}<select name="u"><option value="">📚 ${L('Semua topik (ujian penuh)', 'All topics (full test)')}</option>${C[t].units.map((x) => `<option value="${x.id}" ${x.id === uid ? 'selected' : ''}>${x.icon} ${x.title}</option>`).join('')}</select></label>
          <label>${L('Bilangan soalan', 'Number of questions')}<select name="n"><option>10</option><option ${uu ? 'selected' : ''}>15</option><option ${uu ? '' : 'selected'}>20</option><option>30</option><option>40</option></select></label>
          ${kindSelect(uu ? 'C' : 'O')}
          <label class="check"><input type="checkbox" name="kbat" checked> ${L('Sertakan soalan KBAT (≈20%)', 'Include HOTS questions (≈20%)')}</label>
          <label class="check"><input type="checkbox" name="timer" checked> ${L('Pemasa', 'Timer')}</label>
          <button class="btn primary big" type="submit">${L('Mula Ujian ⏱️', 'Start Test ⏱️')}</button>
          <p class="fine">${L('Objektif: pilih A–D. Subjektif: tulis jawapan sendiri. Campuran: Bahagian A objektif + Bahagian B subjektif.', 'Objective: choose A–D. Subjective: write your own answer. Mixed: Section A objective + Section B subjective.')}</p>
        </form>
        <form class="card" id="codeForm">
          <h3>${L('Ada kod set?', 'Have a set code?')}</h3>
          <p class="fine">${L('Contoh', 'Example')}: <code>4-20-K-7QX2P</code> · <code>5-20-KC-AB3CD</code> · ${L('ujian bab', 'chapter test')} <code>5-15-KC-AB3CD-WANG</code></p>
          <label>${L('Kod set', 'Set code')}<input name="code" required placeholder="T-N-K-XXXXX" style="text-transform:uppercase"></label>
          <label class="check"><input type="checkbox" name="timer" checked> ${L('Pemasa', 'Timer')}</label>
          <button class="btn dark big" type="submit">${L('Buka Kertas 🔑', 'Open Paper 🔑')}</button>
        </form>
      </div>`, '#/ujian');
  }
  function startTest(code, timer) {
    const g = genTest(code); if (!g) { toast(L('Kod set tidak sah.', 'Invalid set code.')); return false; }
    const secs = g.qs.reduce((a, q) => a + (q.subj ? 150 : 75), 0);
    S.test = { ...g, picks: [], i: 0, start: Date.now(), limit: timer ? secs : 0, done: false, lang: window.LANG() };
    return true;
  }
  const answeredCount = (Tt) => Tt.picks.filter((x) => x !== undefined && x !== '').length;
  function viewTestRun() {
    const Tt = S.test; if (!Tt) return viewTestSetup(new URLSearchParams());
    const q = Tt.qs[Tt.i];
    const firstB = Tt.kind === 'C' ? Tt.qs.findIndex((x) => x.subj) : -1;
    const section = Tt.kind === 'C' ? (Tt.i < firstB || firstB < 0 ? L('Bahagian A · Objektif', 'Section A · Objective') : L('Bahagian B · Subjektif', 'Section B · Subjective')) : kindLabel(Tt.kind);
    return shell(`
      <div class="test-bar">
        <span><b>${T(Tt.t)}</b>${Tt.u ? ` · 📝 ${esc(unitOf(Tt.t, Tt.u).title)}` : ''} · ${section} · ${L('Kod', 'Code')} <code>${Tt.code}</code></span>
        ${Tt.limit ? `<span class="timer" id="timer">⏱️ --:--</span>` : ''}
        <span>${answeredCount(Tt)}/${Tt.n} ${L('dijawab', 'answered')}</span>
      </div>
      <div class="dots">${Tt.qs.map((qq, i) => `<button class="dot ${i === Tt.i ? 'cur' : ''} ${Tt.picks[i] !== undefined && Tt.picks[i] !== '' ? 'ans' : ''} ${qq.subj ? 'sb' : ''}" data-act="goto" data-i="${i}">${i + 1}</button>`).join('')}</div>
      <div class="qcard">
        <div class="qmeta"><span>${L('Soalan', 'Question')} ${Tt.i + 1} / ${Tt.n}</span>${q.kbat ? '<span class="tag kbat">🧠 KBAT</span>' : ''}<span class="tag">${esc(q.unitTitle)}</span>${q.subj ? `<span class="tag">✍️ ${marksOf(q)} ${L('markah', 'marks')}</span>` : ''}</div>
        <div class="qtext">${math(q.q)}</div>
        ${q.subj ? subjBox(q, Tt.picks[Tt.i], false, 'testSubj') : `<div class="choices">${q.choices.map((c, i) => `<button class="choice ${Tt.picks[Tt.i] === i ? 'sel' : ''}" data-act="tpick" data-i="${i}"><span class="lbl">${LET[i]}</span><span>${math(c)}</span></button>`).join('')}</div>`}
      </div>
      <div class="actions-row between">
        <button class="btn" data-act="tprev" ${Tt.i === 0 ? 'disabled' : ''}>‹ ${L('Sebelum', 'Previous')}</button>
        ${Tt.i < Tt.n - 1 ? `<button class="btn primary" data-act="tnext">${L('Seterusnya', 'Next')} ›</button>` : `<button class="btn primary" data-act="tsubmit">${L('Hantar', 'Submit')} ✔</button>`}
      </div>
      <div class="actions-row center"><button class="btn ghost" data-act="tsubmit">${L('Hantar sekarang', 'Submit now')}</button></div>`, '#/ujian');
  }
  function saveSubj() { const Tt = S.test; const f = $('#testSubj'); if (Tt && f && !Tt.done) Tt.picks[Tt.i] = f.ans.value.trim(); }
  async function submitTest(auto) {
    const Tt = S.test; if (!Tt || Tt.done) return;
    saveSubj();
    if (!auto) { const left = Tt.n - answeredCount(Tt); if (left > 0 && !(await ask(L(`Masih ada ${left} soalan belum dijawab. Hantar juga?`, `${left} question(s) are unanswered. Submit anyway?`), L('Hantar', 'Submit'), L('Sambung jawab', 'Keep going')))) return; if (Tt.done) return; }
    Tt.done = true; clearInterval(S.tick);
    let score = 0, marks = 0, maxMarks = 0; const byUnit = {};
    Tt.qs.forEach((q, i) => { const ok = isRight(q, Tt.picks[i]); maxMarks += marksOf(q); if (ok) { score++; marks += marksOf(q); } const b = (byUnit[q.unit] = byUnit[q.unit] || [0, 0]); b[1]++; if (ok) b[0]++; });
    Object.assign(Tt, { score, marks, maxMarks, dur: Math.round((Date.now() - Tt.start) / 1000) });
    const rec = { id: Tt.code + '@' + Date.now(), code: Tt.code, t: Tt.t, n: Tt.n, score, marks, maxMarks, dur: Tt.dur, date: Date.now(), byUnit, picks: Tt.picks };
    if (Tt.u) { rec.u = Tt.u; const k = `${Tt.t}-${Tt.u}`, uu = S.p.units[k] || { n: 0, c: 0, best: 0 }, ts = pct(marks, maxMarks); uu.bt = Math.max(uu.bt ?? 0, ts); uu.nt = (uu.nt || 0) + 1; uu.best = Math.max(uu.best || 0, ts); S.p.units[k] = uu; }
    S.p.tests.unshift(rec); S.p.tests = S.p.tests.slice(0, 200);
    Object.entries(byUnit).forEach(([uid, [c, n]]) => { const k = `${Tt.t}-${uid}`, u = S.p.units[k] || { n: 0, c: 0, best: 0 }; u.n += n; u.c += c; u.last = Date.now(); S.p.units[k] = u; });
    S.p.xp += score * 12 + Tt.n * 2; touchStreak(); Store.put(S.p);
    if (pct(marks, maxMarks) >= 80) confetti();
    checkCert(Tt.t);
    const tsc = pct(marks, maxMarks); if (tsc >= 70) award(tsc >= 90 ? 2 : 1, L(`Lulus ujian ${tsc}%`, `Passed the test with ${tsc}%`));
    go('#/ujian/hasil');
  }
  const grade = (p) => (p >= 85 ? ['A', L('Cemerlang', 'Excellent')] : p >= 70 ? ['B', L('Kepujian', 'Very good')] : p >= 55 ? ['C', L('Baik', 'Good')] : p >= 40 ? ['D', L('Memuaskan', 'Satisfactory')] : ['E', L('Perlu bimbingan', 'Needs support')]);
  function viewTestResult() {
    const Tt = S.test; if (!Tt || !Tt.done) return viewTestSetup(new URLSearchParams());
    const maxM = Tt.maxMarks || Tt.n, mk = Tt.marks ?? Tt.score, sc = pct(mk, maxM), [g, gl] = grade(sc);
    const byUnit = {}; Tt.qs.forEach((q, i) => { const b = (byUnit[q.unit] = byUnit[q.unit] || { c: 0, n: 0, title: q.unitTitle }); b.n++; if (isRight(q, Tt.picks[i])) b.c++; });
    const weak = Object.entries(byUnit).filter(([, b]) => pct(b.c, b.n) < 60);
    return shell(`
      <section class="result">
        <div class="big-score ${sc >= 80 ? 'great' : sc >= 50 ? 'ok' : 'low'}">${sc}%</div>
        ${Tt.u ? `<p class="tag">📝 ${L('Ujian Bab', 'Chapter Test')}: ${esc(unitOf(Tt.t, Tt.u).title)}</p>` : ''}
        <h2>${L('Gred', 'Grade')} ${g} — ${gl}</h2>
        <p>${L('Markah', 'Marks')} <b>${mk}/${maxM}</b> · ${Tt.score}/${Tt.n} ${L('soalan betul', 'questions correct')} · ${fmtDur(Tt.dur)} · ${L('Kod', 'Code')} <code>${Tt.code}</code></p>
        <div class="actions-row center">
          <button class="btn primary" data-act="print-test-result">🖨️ ${L('Cetak kertas + skema', 'Print paper + scheme')}</button>
          <a class="btn" href="#/ujian?t=${Tt.t}${Tt.u ? '&u=' + Tt.u : ''}">📝 ${Tt.u ? L('Ujian bab lagi', 'Another chapter test') : L('Ujian baharu', 'New test')}</a>
          ${Tt.u ? `<a class="btn" href="#/unit/${Tt.t}/${Tt.u}">📖 ${L('Kembali ke topik', 'Back to topic')}</a>` : ''}
        </div>
      </section>
      <h3 class="sec">${L('Prestasi mengikut topik', 'Performance by topic')}</h3>
      <div class="bars">${Object.entries(byUnit).map(([, b]) => `<div class="hbar"><span>${b.title}</span><span class="track"><i style="width:${pct(b.c, b.n)}%;background:${pct(b.c, b.n) >= 60 ? '#36b37e' : '#ff7a59'}"></i></span><b>${b.c}/${b.n}</b></div>`).join('')}</div>
      ${weak.length ? `<div class="nbox tip"><div class="nbox-t">🎯 ${L('Cadangan', 'Suggestion')}</div>${L('Ulang kaji', 'Revise')}: ${weak.map(([id, b]) => `<a href="#/unit/${Tt.t}/${id}">${b.title}</a>`).join(', ')}</div>` : ''}
      <h3 class="sec">${L('Semakan jawapan & skema', 'Answer review & scheme')}</h3>
      ${reviewList(Tt.qs, Tt.picks)}`, '#/ujian');
  }
  function startTimer() {
    clearInterval(S.tick);
    const Tt = S.test; if (!Tt || !Tt.limit || Tt.done) return;
    const upd = () => {
      const el = $('#timer'); const left = Tt.limit - Math.round((Date.now() - Tt.start) / 1000);
      if (left <= 0) { clearInterval(S.tick); toast(L('⏰ Masa tamat!', '⏰ Time is up!')); submitTest(true); return; }
      if (el) { el.textContent = `⏱️ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.classList.toggle('warn', left < 60); }
    };
    upd(); S.tick = setInterval(upd, 1000);
  }

  // ----- print centre -----
  function viewPrint(params) {
    const t = +(params.get('t') || S.p.tahun);
    const units = C[t].units;
    return shell(`
      <h2 class="page-t">🖨️ ${L('Pusat Cetak & Muat Turun', 'Print & Download Centre')}</h2>
      <p class="lead">${L('Jana dokumen untuk dicetak atau disimpan sebagai PDF. Dalam tetingkap cetak, pilih <b>"Simpan sebagai PDF / Save as PDF"</b> untuk memuat turun. Dokumen dicetak dalam bahasa yang dipilih (BM/EN).', 'Make documents to print or save as PDF. In the print window choose <b>"Save as PDF"</b> to download. Documents print in the selected language (BM/EN).')}</p>
      ${tahunTabs(t, '#/cetak?t=')}
      <div class="grid2">
        <form class="card" id="wsForm">
          <h3>📄 ${L('Lembaran Kerja / Kertas Ujian', 'Worksheet / Test Paper')}</h3>
          <input type="hidden" name="t" value="${t}">
          <div class="checks">${units.map((u) => `<label class="check"><input type="checkbox" name="u" value="${u.id}" ${u.id !== 'kbat' ? 'checked' : ''}> ${u.icon} ${u.title}</label>`).join('')}</div>
          <label>${L('Bilangan soalan', 'Number of questions')}<select name="n"><option>10</option><option selected>20</option><option>30</option><option>40</option></select></label>
          ${kindSelect('C')}
          <label>${L('Format', 'Format')}<select name="fmt"><option value="ws">${L('Lembaran kerja', 'Worksheet')}</option><option value="test">${L('Kertas ujian', 'Test paper')}</option></select></label>
          <label class="check"><input type="checkbox" name="kbat" checked> ${L('Sertakan soalan KBAT', 'Include HOTS questions')}</label>
          <label class="check"><input type="checkbox" name="key" checked> ${L('Sertakan skema jawapan (aliran kaedah + markah) di halaman berasingan', 'Include the answer scheme (method + marks) on a separate page')}</label>
          <label>${L('Kod set (pilihan — untuk cetak semula kertas yang sama)', 'Set code (optional — to reprint the same paper)')}<input name="code" placeholder="${L('kosongkan untuk set baharu', 'leave empty for a new set')}" style="text-transform:uppercase"></label>
          <button class="btn primary big" type="submit">${L('Jana & Cetak', 'Generate & Print')}</button>
        </form>
        <div class="card">
          <h3>📚 ${L(`Buku Nota Tahun ${t}`, `Year ${t} Notes Book`)}</h3>
          <p class="fine">${L(`Semua nota Tahun ${t} dalam satu dokumen.`, `All Year ${t} notes in one document.`)}</p>
          <button class="btn primary" data-act="print-allnotes" data-t="${t}">${L('Cetak Buku Nota', 'Print Notes Book')}</button>
          <h3 style="margin-top:22px">📈 ${L('Laporan Kemajuan', 'Progress Report')}</h3>
          <p class="fine">${L('Ringkasan prestasi untuk ibu bapa / guru.', 'A summary for parents / teachers.')}</p>
          <button class="btn" data-act="print-report">${L('Cetak Laporan', 'Print Report')}</button>
          <h3 style="margin-top:22px">🧠 ${L(`Set KBAT Tahun ${t}`, `Year ${t} HOTS Set`)}</h3>
          <p class="fine">${L('10 soalan KBAT subjektif berserta skema jawapan.', '10 subjective HOTS questions with an answer scheme.')}</p>
          <button class="btn dark" data-act="print-kbat" data-t="${t}">${L('Cetak Set KBAT', 'Print HOTS Set')}</button>
        </div>
      </div>`, '#/cetak');
  }

  // ----- report -----
  function viewReport() {
    const p = S.p;
    const rows = [];
    [1, 2, 3, 4, 5, 6].forEach((t) => C[t].units.forEach((u) => { const pr = unitProg(t, u.id); if (pr.n) rows.push({ t, u, pr }); }));
    const totQ = rows.reduce((a, r) => a + r.pr.n, 0), totC = rows.reduce((a, r) => a + r.pr.c, 0);
    const weak = rows.filter((r) => r.pr.pct < 60 && r.pr.n >= 5).sort((a, b) => a.pr.pct - b.pr.pct).slice(0, 4);
    const tests = p.tests.slice(0, 12).reverse();
    const badges = getBadges();
    const tp = (x) => pct(x.marks ?? x.score, x.maxMarks || x.n);
    return shell(`
      <h2 class="page-t">📈 ${L('Laporan Ibu Bapa', 'Parent Report')}</h2>
      ${ROLE() === 'teacher' || p.kind === 'parent' ? `<a class="btn primary pantau-btn" href="#/pantau">📊 ${ROLE() === 'teacher' ? L('Papan pemantauan semua murid & laporan kelas', 'Dashboard of all students & class report') : L('Papan pemantauan semua anak', 'Dashboard of all children')}</a>` : ''}
      <div class="kpis">
        <div class="kpi"><b>${totQ}</b><span>${L('soalan dijawab', 'questions answered')}</span></div>
        <div class="kpi"><b>${pct(totC, totQ)}%</b><span>${L('ketepatan', 'accuracy')}</span></div>
        <div class="kpi"><b>${p.tests.length}</b><span>${L('ujian diambil', 'tests taken')}</span></div>
        <div class="kpi"><b>${p.streak.count || 0} 🔥</b><span>${L('hari berturut', 'day streak')}</span></div>
      </div>
      ${tests.length ? `<div class="card"><h3>${L('Trend markah ujian', 'Test score trend')}</h3>${trendSvg(tests, tp)}</div>` : ''}
      <div class="card"><h3>${L('Lencana', 'Badges')} 🏅</h3><div class="badges">${badges.map((b) => `<div class="badge ${b.on ? 'on' : ''}" title="${b.d}"><span>${b.i}</span>${b.n}</div>`).join('')}</div></div>
      ${weak.length ? `<div class="nbox tip"><div class="nbox-t">🎯 ${L('Fokus ulang kaji', 'Focus for revision')}</div>${weak.map((r) => `<a href="#/unit/${r.t}/${r.u.id}">T${r.t} · ${r.u.title} (${r.pr.pct}%)</a>`).join(' · ')}</div>` : ''}
      <div class="card"><h3>${L('Penguasaan topik', 'Topic mastery')}</h3>${rows.length ? `<div class="bars">${rows.map((r) => `<div class="hbar"><span>T${r.t} · ${r.u.title}</span><span class="track"><i style="width:${r.pr.pct}%;background:${r.pr.pct >= 80 ? '#36b37e' : r.pr.pct >= 60 ? '#ffab00' : '#ff7a59'}"></i></span><b>${r.pr.pct}%</b></div>`).join('')}</div>` : `<p class="fine">${L('Belum ada data. Mulakan latihan!', 'No data yet. Start practising!')}</p>`}</div>
      <div class="card"><h3>${L('Sejarah ujian', 'Test history')}</h3>${p.tests.length ? `<div class="scroll"><table class="ntable"><tr><th>${L('Tarikh', 'Date')}</th><th>${L('Tahun', 'Year')}</th><th>${L('Kod', 'Code')}</th><th>${L('Markah', 'Marks')}</th><th>${L('Masa', 'Time')}</th><th></th></tr>${p.tests.slice(0, 30).map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${x.t}</td><td><code>${x.code}</code></td><td><b>${x.marks ?? x.score}/${x.maxMarks || x.n}</b> (${tp(x)}%)</td><td>${fmtDur(x.dur)}</td><td><button class="btn sm" data-act="review-test" data-id="${esc(x.id)}">${L('Semak', 'Review')}</button></td></tr>`).join('')}</table></div>` : `<p class="fine">${L('Belum ada ujian.', 'No tests yet.')}</p>`}</div>
      <div class="actions-row"><button class="btn primary" data-act="print-report">🖨️ ${L('Cetak / PDF laporan', 'Print / PDF report')}</button><a class="btn" href="#/cetak">🖨️ ${L('Pusat Cetak (lembaran kerja, kertas ujian, nota)', 'Print Centre (worksheets, papers, notes)')}</a><a class="btn" href="#/sijil">🎓 ${L('Sijil', 'Certificates')}</a></div>`, '#/laporan');
  }
  function trendSvg(tests, tp) {
    const W = 520, H = 150, n = tests.length;
    const pts = tests.map((x, i) => [30 + (n === 1 ? (W - 50) / 2 : (i * (W - 50)) / (n - 1)), 15 + (1 - tp(x) / 100) * (H - 40)]);
    return `<svg viewBox="0 0 ${W} ${H}" class="trend">${[0, 50, 100].map((v) => `<line x1="30" x2="${W - 15}" y1="${15 + (1 - v / 100) * (H - 40)}" y2="${15 + (1 - v / 100) * (H - 40)}" stroke="#e3e7ef"/><text x="24" y="${19 + (1 - v / 100) * (H - 40)}" text-anchor="end" font-size="10" fill="#55607a">${v}</text>`).join('')}
      <polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#ff7a59" stroke-width="3" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="#ff7a59" stroke-width="3"><title>${tp(tests[i])}% · T${tests[i].t}</title></circle>`).join('')}</svg>`;
  }
  function getBadges() {
    const p = S.p, totQ = Object.values(p.units).reduce((a, u) => a + u.n, 0);
    const kb = Object.entries(p.units).filter(([k]) => k.endsWith('-kbat')).reduce((a, [, u]) => a + u.c, 0);
    const gamesPlayed = Object.keys(p.games || {}).length;
    return [
      { i: '🌱', n: L('Langkah Pertama', 'First Step'), d: L('Jawab soalan pertama', 'Answer your first question'), on: totQ > 0 },
      { i: '💯', n: L('Sempurna', 'Perfect'), d: L('Dapat 100% dalam ujian', 'Score 100% in a test'), on: p.tests.some((t) => t.score === t.n) },
      { i: '📝', n: L('Pengambil Ujian', 'Test Taker'), d: L('Ambil 5 ujian', 'Take 5 tests'), on: p.tests.length >= 5 },
      { i: '🔥', n: L('Rajin 3 Hari', '3-Day Streak'), d: L('Belajar 3 hari berturut-turut', 'Learn 3 days in a row'), on: (p.streak.count || 0) >= 3 },
      { i: '🚀', n: L('Rajin 7 Hari', '7-Day Streak'), d: L('Belajar 7 hari berturut-turut', 'Learn 7 days in a row'), on: (p.streak.count || 0) >= 7 },
      { i: '🧠', n: L('Pemikir KBAT', 'HOTS Thinker'), d: L('Betul 10 soalan KBAT', 'Get 10 HOTS questions right'), on: kb >= 10 },
      { i: '🎮', n: L('Juara Permainan', 'Game Champ'), d: L('Main 5 permainan berbeza', 'Play 5 different games'), on: gamesPlayed >= 5 },
      { i: '🎓', n: L('Graduan', 'Graduate'), d: L('Dapat sijil tamat tahun', 'Earn a year certificate'), on: Object.keys(p.certs || {}).length > 0 },
      { i: '🐾', n: L('Pengumpul', 'Collector'), d: L('Kumpul 20 pelekat berbeza', 'Collect 20 different stickers'), on: Object.keys(p.stickers || {}).length >= 20 },
      { i: '🏃', n: L('100 Soalan', '100 Questions'), d: L('Jawab 100 soalan', 'Answer 100 questions'), on: totQ >= 100 },
      { i: '🏆', n: L('500 Soalan', '500 Questions'), d: L('Jawab 500 soalan', 'Answer 500 questions'), on: totQ >= 500 },
    ];
  }

  // ----- year certificates -----
  const CERT_PASS = 70, CERT_TEST = 60;
  function certStatus(t) {
    const units = C[t].units.filter((u) => u.id !== 'kbat');
    const pr = units.map((u) => ({ u, ...unitProg(t, u.id) }));
    const passed = pr.filter((x) => x.best >= CERT_PASS);
    const tests = S.p.tests.filter((x) => x.t === t && !x.u && !/-[A-Z]{2,12}$/.test(x.code)).map((x) => pct(x.marks ?? x.score, x.maxMarks || x.n));
    const bestTest = tests.length ? Math.max(...tests) : 0;
    const avg = Math.round(pr.reduce((a, x) => a + x.best, 0) / units.length);
    return { t, units, pr, passed: passed.length, total: units.length, bestTest, testOk: bestTest >= CERT_TEST, avg, done: passed.length === units.length && bestTest >= CERT_TEST, cert: (S.p.certs || {})[t] };
  }
  const certGrade = (avg) => (avg >= 90 ? [L('Cemerlang', 'Distinction'), '🥇'] : avg >= 80 ? [L('Kepujian', 'Merit'), '🥈'] : [L('Lulus', 'Pass'), '🥉']);
  function checkCert(t) {
    if (!S.p || !C[t]) return;
    S.p.certs = S.p.certs || {};
    if (S.p.certs[t]) return;
    const st = certStatus(t); if (!st.done) return;
    const no = `MM-${t}-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    S.p.certs[t] = { date: Date.now(), avg: st.avg, bestTest: st.bestTest, no };
    Store.put(S.p);
    setTimeout(() => {
      const d = document.createElement('div'); d.className = 'gover modal reveal';
      d.innerHTML = `<div class="gover-c reveal-c r4"><div class="cert-medal">🎓</div><div class="reveal-t">${L(`Tahniah! Tamat Tahun ${t}!`, `Congratulations! Year ${t} complete!`)}</div>
        <p>${L(`${esc(S.p.name)} telah menguasai semua topik Matematik Tahun ${t}.`, `${esc(S.p.name)} has mastered every Year ${t} maths topic.`)}<br><b>${certGrade(st.avg)[1]} ${certGrade(st.avg)[0]}</b></p>
        <div class="actions-row center"><button class="btn primary" data-c="print">🖨️ ${L('Lihat & cetak sijil', 'View & print certificate')}</button><button class="btn" data-c="ok">${L('Nanti', 'Later')}</button></div></div>`;
      document.body.appendChild(d); window.SFX && SFX.win(); confetti(); setTimeout(confetti, 900);
      d.querySelector('[data-c=print]').onclick = () => { d.remove(); go('#/sijil'); setTimeout(() => printCert(t), 300); };
      d.querySelector('[data-c=ok]').onclick = () => d.remove();
      award(2, L(`Hadiah tamat Tahun ${t} 🎓`, `Year ${t} completion prize 🎓`));
    }, 900);
  }
  function viewCerts() {
    const cards = [1, 2, 3, 4, 5, 6].map((t) => {
      const st = certStatus(t), c = st.cert;
      return `<div class="certcard ${c ? 'earned' : ''}">
        <div class="cc-top"><span class="cc-icon">${c ? '🎓' : '🔒'}</span><div><b>${L(`Sijil Tamat Tahun ${t}`, `Year ${t} Certificate`)}</b><div class="fine">${c ? `${certGrade(c.avg)[1]} ${certGrade(c.avg)[0]} · ${fmtDate(c.date)}` : L(`${st.passed}/${st.total} topik lulus · ujian terbaik ${st.bestTest}%`, `${st.passed}/${st.total} topics passed · best test ${st.bestTest}%`)}</div></div></div>
        <div class="ubar"><i style="width:${c ? 100 : Math.round(((st.passed + (st.testOk ? 1 : 0)) / (st.total + 1)) * 100)}%;background:${c ? '#ffb300' : '#4c9aff'}"></i></div>
        ${c ? `<button class="btn primary" data-act="print-cert" data-t="${t}">🖨️ ${L('Lihat / cetak sijil', 'View / print certificate')}</button>`
          : `<details><summary>${L('Apa lagi yang perlu?', 'What is still needed?')}</summary><ul class="cc-list">${st.pr.map((x) => `<li class="${x.best >= CERT_PASS ? 'ok' : ''}">${x.best >= CERT_PASS ? '✅' : '⬜'} <a href="#/unit/${t}/${x.u.id}">${x.u.title}</a> <small>${x.best}%</small></li>`).join('')}<li class="${st.testOk ? 'ok' : ''}">${st.testOk ? '✅' : '⬜'} <a href="#/ujian?t=${t}">${L(`Satu ujian Tahun ${t} ≥ ${CERT_TEST}%`, `One Year ${t} test ≥ ${CERT_TEST}%`)}</a> <small>${st.bestTest}%</small></li></ul></details>`}
      </div>`;
    }).join('');
    return shell(`<h2 class="page-t">🎓 ${L('Sijil Saya', 'My Certificates')}</h2>
      <p class="lead">${L(`Dapatkan <b>Sijil Tamat Tahun</b> apabila semua topik tahun itu mencapai <b>${CERT_PASS}%</b> dalam latihan dan satu ujian mencapai <b>${CERT_TEST}%</b>. Sijil boleh dicetak atau disimpan sebagai PDF.`, `Earn a <b>Year Certificate</b> when every topic of that year reaches <b>${CERT_PASS}%</b> in practice and one test reaches <b>${CERT_TEST}%</b>. Certificates can be printed or saved as PDF.`)}</p>
      <div class="certs">${cards}</div>`, '#/sijil');
  }
  function certHTML(t) {
    const c = (S.p.certs || {})[t]; if (!c) return '';
    const [g, medal] = certGrade(c.avg), d = new Date(c.date);
    const dateTxt = d.toLocaleDateString(window.LANG() === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'long', year: 'numeric' });
    const nStick = Object.keys(S.p.stickers || {}).length;
    return `<div class="cert-page"><div class="cert">
      <div class="cert-in">
        <div class="cert-corner tl">🐯</div><div class="cert-corner tr">🦧</div><div class="cert-corner bl">🐢</div><div class="cert-corner br">🦉</div>
        ${CFG.schoolName ? `<div class="cert-school">${esc(CFG.schoolName)}</div>` : ''}
        <svg class="cert-seal" viewBox="0 0 100 100"><g fill="#ffb300">${Array.from({ length: 16 }, (_, i) => `<path d="M50 50 L${50 + 48 * Math.cos((i * Math.PI) / 8 - 0.12)} ${50 + 48 * Math.sin((i * Math.PI) / 8 - 0.12)} L${50 + 48 * Math.cos((i * Math.PI) / 8 + 0.12)} ${50 + 48 * Math.sin((i * Math.PI) / 8 + 0.12)}Z"/>`).join('')}</g><circle cx="50" cy="50" r="36" fill="#ff7a59" stroke="#fff" stroke-width="3"/><text x="50" y="47" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${L('TAHUN', 'YEAR')}</text><text x="50" y="72" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">${t}</text></svg>
        <div class="cert-title">${L('Sijil Pencapaian', 'Certificate of Achievement')}</div>
        <div class="cert-sub">${L('Matematik KSSR', 'KSSR Mathematics')} · ${esc(CFG.appName || 'MateMagik')}</div>
        <div class="cert-small">${L('Dengan bangganya disahkan bahawa', 'This is proudly presented to')}</div>
        <div class="cert-name">${esc(S.p.name)}</div>
        <div class="cert-small">${L(`telah berjaya menamatkan dan menguasai semua topik <b>Matematik Tahun ${t}</b>`, `for successfully completing and mastering every topic of <b>Year ${t} Mathematics</b>`)}</div>
        <div class="cert-grade">${medal} ${g}</div>
        <div class="cert-stats"><span><b>${c.avg}%</b>${L('purata latihan', 'practice average')}</span><span><b>${c.bestTest}%</b>${L('ujian terbaik', 'best test')}</span><span><b>${C[t].units.length - 1}</b>${L('topik dikuasai', 'topics mastered')}</span><span><b>${nStick}</b>${L('pelekat haiwan', 'animal stickers')}</span></div>
        <div class="cert-foot"><div><i></i>${L('Guru', 'Teacher')}</div><div class="cert-date">${dateTxt}<br><small>${L('No. sijil', 'Certificate no.')} ${c.no}</small></div><div><i></i>${L('Ibu bapa / penjaga', 'Parent / guardian')}</div></div>
      </div></div></div>`;
  }
  function printCert(t) { const h = certHTML(t); if (h) doPrint(h, `${L('Sijil', 'Certificate')} ${S.p.name} ${T(t)}`); }

  // ----- sticker album -----
  const albumTabs = (k) => `<div class="modesw albtabs"><a href="#/album" class="${k === 'pelekat' ? 'on' : ''}">🐾 ${L('Pelekat', 'Stickers')}</a><a href="#/album?k=koleksi" class="${k === 'koleksi' ? 'on' : ''}">🎒 ${L('Koleksi watak & bingkai', 'Characters & frames')}</a></div>`;
  function viewCollection() {
    const A = window.AVATAR, p = S.p, lv = level(p.xp || 0), act = A.activity(p);
    const parts = Object.entries(A.PART_LOCK).map(([k, n]) => { const [cat, j] = k.split(':'); return { cat, j: +j, n, name: L(A.PARTS[cat][j][0], A.PARTS[cat][j][1]) }; });
    const prev = (cat, j) => { const c = { ...A.DEF, [cat]: j }; if (cat === 'acc') c.hair = 0; return A.chibiSVG(c, 74); };
    seasonCheck(p); const own = p.seasonOwn || [], allSeason = A.SEASONS.flatMap((x) => x.chars), zNow = A.seasonNow(), sDays = A.seasonDays(p);
    const total = AVS.length + AVS_LOCK.length + parts.length + A.FRAMES.length + allSeason.length;
    const have = AVS.length + AVS_LOCK.filter(([, n]) => lv >= n).length + parts.filter((x) => lv >= x.n).length + A.frameUnlocked(p).length + allSeason.filter(([e]) => own.includes(e)).length;
    const seasonHtml = `<h3>🌦️ ${L('Watak bermusim', 'Seasonal characters')}</h3><p class="fine">${L('Belajar pada hari yang berbeza semasa musim untuk membuka watak. Watak yang dibuka kekal selamanya!', 'Learn on different days during a season to unlock its characters. Unlocked characters are yours forever!')}</p>
      <div class="season-cols">${A.SEASONS.map((z) => `<div class="season-col ${z.id === zNow.id ? 'now' : ''}" style="--sbg:${z.bg}"><div class="season-h"><span class="season-i">${z.i}</span><div><b>${L(z.ms, z.en)}</b><small>${L(z.when[0], z.when[1])}${z.id === zNow.id ? ' · ' + L('SEKARANG', 'NOW') : ''}</small></div></div>
        <div class="coll emo">${z.chars.map(([e, ms, en], k) => { const ok = own.includes(e); return `<div class="citem ${ok ? '' : 'locked'}"><span class="av lg" style="background:#fff">${e}</span><b>${esc(L(ms, en))}</b><small>${ok ? '✅' : z.id === zNow.id ? `🔒 ${sDays}/${A.SEASON_NEED[k]} ${L('hari', 'days')}` : '🔒 ' + L('Musim akan datang', 'Coming season')}</small></div>`; }).join('')}</div></div>`).join('')}</div>`;
    return `<div class="albumbar"><div class="ab-big">${have}<small>/${total}</small></div><div class="ab-track"><i style="width:${pct(have, total)}%"></i></div><div class="ab-r"><span>⭐ ${L('Tahap', 'Level')} ${lv}</span><span>⚡ ${L('Keaktifan', 'Activity')} ${act}</span><a class="btn sm primary" href="#/avatar">🎨 ${L('Reka gambar profil', 'Make profile picture')}</a></div></div>
      <h3>🖼️ ${L('Bingkai keaktifan', 'Activity frames')} ${PREM() ? '' : '<span class="lockchip">⭐ Premium</span>'}</h3>
      <div class="coll frames">${A.FRAMES.map((f) => { const ok = act >= f.need; return `<div class="frm ${ok ? '' : 'locked'}"><span class="av lg fr fr-${f.id}" style="background:#fff">${avOf(p).chibi ? A.chibiSVG(avOf(p).chibi) : esc(avOf(p).e)}${A.frameFx(f.id)}</span><b style="color:${f.c}">${L(f.ms, f.en)}</b><small>${ok ? '✅ ' + L('Dibuka', 'Unlocked') : `${act}/${f.need}`}</small>${ok ? '' : `<i style="width:${Math.min(100, Math.round((act / f.need) * 100))}%"></i>`}</div>`; }).join('')}</div>
      <h3>🧒 ${L('Item chibi istimewa', 'Special chibi items')}</h3>
      <div class="coll">${parts.map((x) => `<div class="citem ${lv >= x.n ? '' : 'locked'}">${prev(x.cat, x.j)}<b>${esc(x.name)}</b><small>${lv >= x.n ? '✅' : '🔒 ' + L('Tahap', 'Level') + ' ' + x.n}</small></div>`).join('')}</div>
      ${seasonHtml}
      <h3>🐾 ${L('Watak haiwan', 'Animal characters')}</h3>
      <div class="coll emo">${AVS.map((e) => `<div class="citem"><span class="av lg" style="background:#f3f0ff">${e}</span></div>`).join('')}${AVS_LOCK.map(([e, n]) => `<div class="citem ${lv >= n ? '' : 'locked'}"><span class="av lg" style="background:#fff3b0">${e}</span><small>${lv >= n ? '✅' : '🔒 T' + n}</small></div>`).join('')}</div>`;
  }
  function viewAlbum(params) {
    if (params && params.get('k') === 'koleksi' && window.AVATAR) return shell(`<h2 class="page-t">🎒 ${L('Koleksi Saya', 'My Collection')}</h2>${albumTabs('koleksi')}${viewCollection()}`, '#/album');
    const mine = S.p.stickers || {}, all = STICKERS.list, got = all.filter((x) => mine[x.id]).length;
    const byS = [0, 1, 2, 3].map((k) => all.filter((x) => mine[x.id] && STICKERS.stageOf(x, mine[x.id]) === k).length);
    return shell(`
      <h2 class="page-t">🐾 ${L('Album Pelekat Haiwan', 'Animal Sticker Album')}</h2>
      ${albumTabs('pelekat')}
      <p class="lead">${L('Kumpul semua pelekat! Dapatkan pelekat apabila <b>lulus latihan (80%+)</b>, <b>lulus ujian (70%+)</b>, buat <b>rekod permainan</b> atau datang belajar <b>setiap hari</b>. Ketik pelekat untuk dengar bunyinya 🔊', 'Collect them all! Win stickers when you <b>pass a practice (80%+)</b>, <b>pass a test (70%+)</b>, set a <b>game record</b> or come back to learn <b>every day</b>. Tap a sticker to hear it 🔊')}</p>
      <div class="albumbar"><div class="ab-big">${got}<small>/${all.length}</small></div><div class="ab-track"><i style="width:${pct(got, all.length)}%"></i></div>
        <div class="ab-r">${byS.map((g, k) => `<span style="--rc:${STICKERS.RARITY[k + 1][2]}">${STICKERS.STAGE[k][2]} ${L(STICKERS.STAGE[k][0], STICKERS.STAGE[k][1])} · ${'★'.repeat(k + 1)} ${L(STICKERS.RARITY[k + 1][0], STICKERS.RARITY[k + 1][1])} <b>${g}</b></span>`).join('')}</div></div>
      <div class="grow-how"><span>🥚→🍼 ${L('Bayi', 'Baby')}</span><i>›</i><span>🌱 ${L('Remaja', 'Young')}</span><i>›</i><span>💪 ${L('Dewasa', 'Adult')}</span><i>›</i><span>👑 ${L('Legenda', 'Legendary')}</span><small>${L('Dapat pelekat yang sama lagi untuk membesarkan haiwan. Haiwan yang jarang dijumpai membesar lebih cepat!', 'Get the same sticker again to grow your animal. Rarer animals grow faster!')}</small></div>
      <div class="album">${all.map((x) => STICKERS.html(x, { locked: !mine[x.id], count: mine[x.id] || 0 })).join('')}</div>`, '#/album');
  }

  // ----- games -----
  function viewGames(params) {
    const t = +(params.get('t') || S.p.tahun), g = S.p.games || {};
    return shell(`
      <h2 class="page-t">🎮 ${L('Sudut Permainan', 'Games Corner')}</h2>
      <p class="lead">${L('Belajar sambil bermain! Setiap kali tersilap, permainan akan menerangkan jawapan supaya anda faham.', 'Learn while you play! Whenever you slip up, the game explains the answer so you understand.')}</p>
      <p class="paper-note">✏️ ${L('<b>Tiada kalkulator.</b> Kira dalam kepala, atau sediakan <b>kertas conteng &amp; pensel</b> untuk soalan nombor besar.', '<b>No calculator.</b> Work it out in your head, or keep <b>scrap paper &amp; a pencil</b> handy for big-number questions.')}</p>
      <div class="duelbanner"><a class="duelbtn two" href="#/duel2?t=${t}">🌐 <b>${L('Battle Online', 'Online Battle')}</b><small>${L('Lawan ibu bapa / kawan — setiap orang di telefon sendiri', 'Battle a parent or friend — each on their own phone')}</small></a><a class="duelbtn" href="#/duel?t=${t}">⚔️ <b>${L('Duel Keluarga', 'Family Duel')}</b><small>${L('2 pemain, 1 peranti — lawan ibu, ayah atau adik-beradik!', '2 players, 1 device — challenge mum, dad or siblings!')}</small></a>
        <a class="duelbtn live" href="#/sertai">⚡ <b>${L('Sertai permainan kelas', 'Join a class game')}</b><small>${L('Ada PIN daripada cikgu?', 'Got a PIN from your teacher?')}</small></a></div>
      <div class="pk-banners"><a class="kb-banner pk-banner" href="#/piksel"><span class="kb-banner-i">🐾</span><b>${L('Geng Haiwan Piksel', 'Pixel Animal Crew')} <em>${L('BAHARU', 'NEW')}</em></b><small>${L('Pengembaraan 1000 peringkat di 8 tema Malaysia. Main seorang atau bersama kawan.', 'A 1000-level adventure across 8 Malaysian themes. Play solo or with friends.')}</small></a>
      <a class="kb-banner pk-banner kk-banner" href="#/kancil"><span class="kb-banner-i">⚡</span><b>${L('Kancil Kilat', 'Kancil Kilat')} <em>${L('BAHARU', 'NEW')}</em></b><small>${L('Lari sepantas kilat — lereng, gelung & cincin. Main seorang atau lumba dengan kawan.', 'Run at lightning speed — slopes, loops & rings. Play solo or race friends.')}</small></a>
      <a class="kb-banner pk-banner shop-banner" href="#/piksel?shop=1"><span class="kb-banner-i">🛒</span><b>${L('Kedai Haiwan', 'Animal Shop')}</b><small>${L('Buka haiwan & skin baharu untuk kedua-dua permainan.', 'Unlock new animals & skins for both games.')}</small></a></div>
      ${tahunTabs(t, '#/main?t=')}
      <section class="units games">${window.GAMES.list.map((x) => `
        <a class="unit gamecard ${PREM() || FREE().games.includes(x.id) ? '' : 'locked'}" href="#/main/${x.id}?t=${t}">
          <span class="uicon">${x.icon}</span><span class="utitle">${x.name}${lockTag(PREM() || FREE().games.includes(x.id))}</span>
          <span class="umeta">${x.desc}</span>
          <span class="umeta"><b>🏆 ${L('Rekod', 'Best')}: ${g[x.id + '-' + t] || 0}</b></span>
        </a>`).join('')}</section>`, '#/main');
  }
  function viewGame(id, params) {
    const t = +(params.get('t') || S.p.tahun), x = window.GAMES.list.find((y) => y.id === id);
    if (!x) return viewGames(params);
    return shell(`<div class="crumbs"><a href="#/main?t=${t}">‹ ${L('Sudut Permainan', 'Games Corner')}</a> · ${T(t)}</div>
      <div class="game-title"><h2 class="page-t">${x.icon} ${x.name}</h2><div class="sndsw"><button data-act="snd" class="${window.SFX && SFX.enabled ? 'on' : ''}" title="${L('Bunyi', 'Sound')}">${window.SFX && SFX.enabled ? '🔊' : '🔇'}</button><button data-act="mus" class="${window.SFX && SFX.music ? 'on' : ''}" title="${L('Muzik', 'Music')}">🎵</button></div></div><div id="gameArea"></div>`, '#/main');
  }
  function gameDone(id, t, score, detail) {
    S.p.games = S.p.games || {};
    const k = id + '-' + t, best = S.p.games[k] || 0, rec = score > best;
    if (rec || !(k in S.p.games)) S.p.games[k] = Math.max(best, score);
    S.p.xp += score * 3; touchStreak(); Store.put(S.p);
    if (rec && score > 0) confetti();
    // Game stickers: a record has to beat the old best by a real margin (a first play needs 5+),
    // and at most 3 game stickers a day — so the album fills over weeks, not in one sitting.
    const gs = S.p.gameStk && S.p.gameStk.d === today() ? S.p.gameStk : (S.p.gameStk = { d: today(), n: 0 });
    const bigRec = rec && (best > 0 ? score >= best + 2 : score >= 5);
    if ((bigRec || score >= 15) && gs.n < 3) { gs.n++; Store.put(S.p); award(0, bigRec ? L(`Rekod baharu dalam permainan: ${score}`, `New game record: ${score}`) : L(`Skor hebat dalam permainan: ${score}`, `Great game score: ${score}`)); }
    const area = $('#gameArea'); if (!area) return;
    area.insertAdjacentHTML('beforeend', `<div class="gover"><div class="gover-c">
      <div class="big-score great">${score}</div><h2>${rec && score ? L('🏆 Rekod baharu!', '🏆 New record!') : L('Tamat! 👏', 'Finished! 👏')}</h2><p>${esc(detail)} · +${score * 3} ⭐</p>
      <div class="actions-row center"><a class="btn primary" href="#/main/${id}?t=${t}&r=${Date.now()}">🔁 ${L('Main lagi', 'Play again')}</a><a class="btn" href="#/main?t=${t}">🎮 ${L('Permainan lain', 'Other games')}</a></div></div></div>`);
  }

  // ----- profile -----
  // 🆔 the child's login ID on their own profile page
  function idBox(p) {
    const lid = ROLE() === 'student' && Sync.user && Sync.isIdEmail(Sync.user.email) ? Sync.user.email.split('@')[0] : null;
    if (lid) return `<div class="card idcard"><h3>🆔 ${L('ID log masuk', 'Login ID')}</h3><div class="credrow"><span>ID</span><b>${esc(lid)}</b></div><p class="fine">${L('Log masuk di mana-mana telefon atau komputer dengan ID ini. Lupa kata laluan? Tekan “Lupa kata laluan” di halaman log masuk — ibu bapa/cikgu akan dimaklumkan.', 'Log in on any phone or computer with this ID. Forgot the password? Tap “Forgot password” on the log-in page — your parent/teacher is told.')}</p></div>`;
    if (ROLE() === 'student') return `<div class="card idcard"><h3>📧 ${L('Log masuk', 'Log in')}</h3><div class="credrow"><span>${L('E-mel', 'E-mail')}</span><b>${esc(Sync.user ? Sync.user.email : '')}</b></div></div>`;
    if (ROLE() !== 'parent' || !p.owner) return '';
    return `<form class="card idcard" id="convForm" autocomplete="off"><h3>🆔 ${L('ID log masuk', 'Login ID')}</h3>
      <div class="credrow"><span>ID</span><b class="noidb">📱 ${L('Tiada — profil di peranti ini sahaja', 'None — this device only')}</b></div>
      <p class="fine">${L(`Beri ${esc(p.name)} ID sendiri supaya boleh log masuk di telefon/tablet sendiri. Semua bintang, pelekat dan markah dipindahkan.`, `Give ${esc(p.name)} their own ID to log in on their own phone/tablet. All stars, stickers and scores move over.`)}</p>
      <label>🆔 ${L('ID baharu', 'New ID')}<input name="lid" required minlength="4" maxlength="20" autocapitalize="none" spellcheck="false" placeholder="${esc(String(p.name || '').toLowerCase().split(/\s+/)[0].replace(/[^a-z0-9]/g, '').slice(0, 12) || 'anak')}.t${p.tahun || 1}" data-idcheck><small class="idhint"></small></label>
      <label>🔑 ${L('Kata laluan (min 8)', 'Password (min 8)')}<input name="pw" type="text" required minlength="8" maxlength="40" autocomplete="off" value="${esc(S.kidPw || (S.kidPw = Sync.pwSuggest()))}"></label>
      <input type="hidden" name="kid" value="${esc(p.id)}" data-norestore>
      <button class="btn primary" type="submit">🆔 ${L('Buat ID & pindah kemajuan', 'Make ID & move progress')}</button><div id="convErr" class="err"></div></form>`;
  }
  function viewProfile() {
    const p = S.p, adult = p.kind === 'parent' || ROLE() === 'teacher';
    return shell(`
      <h2 class="page-t">👤 ${L('Profil & Tetapan', 'Profile & Settings')}</h2>
      ${ROLE() === 'student' ? inviteCards() : ''}
      <div class="grid2">
        <form class="card" id="profForm">
          <div class="profav"><button type="button" class="avbtn" data-act="avatar" title="${L('Tukar gambar profil', 'Change profile picture')}">${avHtml(p, 'xl')}<span>✏️</span></button><div><h3>${adult ? (ROLE() === 'teacher' ? L('Maklumat guru', 'Teacher details') : `${L('Maklumat', 'Details:')} ${whoName(p.who) || L('ibu bapa', 'parent')}`) : L('Maklumat murid', 'Pupil details')}</h3><button type="button" class="btn sm" data-act="avatar">🖼️ ${L('Tukar gambar profil', 'Change picture')}</button></div></div>
          <label>${L('Nama', 'Name')}<input name="name" value="${esc(p.name)}" maxlength="40"></label>
${adult ? `          ${adult && ROLE() !== 'teacher' ? `<div class="whopick left"><span>${L('Saya:', 'I am:')}</span>${[['ayah', '👨', L('Ayah', 'Dad')], ['ibu', '👩', L('Ibu', 'Mum')]].map(([k, i, l]) => `<label><input type="radio" name="who" value="${k}" ${p.who === k ? 'checked' : ''}><span>${i} ${l}</span></label>`).join('')}</div>` : ''}
          ${dobPicker(p.dob || '', false, true)}
          <div class="agebox">🎂 ${L('Umur', 'Age')}: <b id="ageOut">${ageText(p.dob)}</b></div>
          <label>💼 ${L('Pekerjaan (pilihan)', 'Occupation (optional)')}<input name="job" value="${esc(p.job || '')}" maxlength="60" placeholder="${ROLE() === 'teacher' ? L('cth: Guru Matematik, SK Taman Melawati', 'e.g. Maths teacher, SK Taman Melawati') : L('cth: Jurutera', 'e.g. Engineer')}"></label>
          <label>🎯 ${L('Tahap soalan untuk latihan anda', 'Question level for your practice')}<select name="tahun">${[1, 2, 3, 4, 5, 6].map((t) => `<option value="${t}" ${t === +p.tahun ? 'selected' : ''}>${T(t)}</option>`).join('')}</select></label>
` : `          ${dobPicker(p.dob || '', false)}
          <label>${L('Tahun', 'Year')}<select name="tahun"><option value="auto" ${p.tahunAuto !== false ? 'selected' : ''}>${L('Automatik', 'Automatic')} (${p.dob ? T(tahunFromDob(p.dob)) : '—'})</option>${[1, 2, 3, 4, 5, 6].map((t) => `<option ${p.tahunAuto === false && t === p.tahun ? 'selected' : ''} value="${t}">${T(t)}</option>`).join('')}</select></label>
          <label>${L('Bahasa', 'Language')}<select name="lang"><option value="ms" ${window.LANG() === 'ms' ? 'selected' : ''}>Bahasa Melayu</option><option value="en" ${window.LANG() === 'en' ? 'selected' : ''}>English (DLP)</option></select></label>
`}
          <label class="check"><input type="checkbox" name="sound" ${window.SFX && SFX.enabled ? 'checked' : ''}> 🔊 ${L('Bunyi kesan', 'Sound effects')}</label>
          <label class="check"><input type="checkbox" name="music" ${window.SFX && SFX.music ? 'checked' : ''}> 🎵 ${L('Muzik latar permainan', 'Game background music')}</label>
          <button class="btn primary" type="submit">${L('Simpan', 'Save')}</button>
        </form>
        ${adult ? '' : idBox(p)}
        ${!adult && ROLE() === 'parent' && Sync.user && p.owner ? `<div class="card mineprof"><b>👨‍👩 ${L('Ini profil anda sendiri, bukan anak?', 'Is this your own profile, not a child\'s?')}</b><p class="fine">${L('Tukar kepada profil Ayah / Ibu: dapat maklumat dewasa (umur, pekerjaan), 📊 Pantau dalam menu, dan tidak dikira dalam 5 anak.', 'Make it the Dad / Mum profile: adult details (age, occupation), 📊 Monitor in the menu, and it no longer counts as one of the 5 children.')}</p><div class="actions-row">${[['ayah', '👨', L('Ini profil Ayah', 'This is Dad')], ['ibu', '👩', L('Ini profil Ibu', 'This is Mum')]].map(([k, i, l]) => `<button class="btn sm" data-act="mkparent" data-w="${k}">${i} ${l}</button>`).join('')}</div></div>` : ''}
        <div class="card">
          <h3>${L('Simpanan data', 'Data storage')}</h3>
          ${p.owner ? `<div class="synccode"><span>☁️ ${L('Akaun', 'Account')}</span><b>${esc(Sync.user ? Sync.shownLogin() : '')}</b></div><p>${L('Kemajuan disimpan di awan dan mengikut akaun ini di app Android, laman web dan peranti lain.', 'Progress is saved in the cloud and follows this account to the Android app, the website and other devices.')}</p>`
            : `<div class="synccode guest"><span>👤 ${L('Tetamu', 'Guest')}</span><b>${L('Peranti ini sahaja', 'This device only')}</b></div><p>${Sync.enabled ? L('Data tetamu hanya disimpan dalam peranti ini. Daftar atau log masuk untuk menyimpannya di awan — kemajuan sekarang akan dipindahkan.', 'Guest data is saved on this device only. Sign up or log in to keep it in the cloud — current progress will be moved across.') : L('Data disimpan dalam peranti ini. Guna sandaran untuk pindah ke peranti lain.', 'Data is saved on this device. Use a backup to move to another device.')}</p>${Sync.enabled ? `<div class="actions-row"><button class="btn primary" data-act="upgrade">☁️ ${L('Daftar / Log masuk', 'Sign up / Log in')}</button></div>` : ''}`}
          <div class="actions-row">
            <button class="btn" data-act="export">⬇️ ${L('Muat turun sandaran', 'Download backup')}</button>
            <label class="btn">⬆️ ${L('Pulihkan sandaran', 'Restore backup')}<input type="file" accept="application/json,.json" id="importFile" hidden></label>
          </div>
          <label class="check litesw"><input type="checkbox" data-act="lite" ${document.documentElement.classList.contains('lite') ? 'checked' : ''}> ⚡ <b>${L('Mod Lancar', 'Smooth mode')}</b> <small>${L('— kurang animasi & bayang, untuk telefon/komputer perlahan', '— fewer animations & shadows, for slower phones/computers')}</small></label>
          ${p.owner && Sync.enabled ? `<div class="plancard ${PREM() ? 'on' : ''}"><div><small>${L('Pelan', 'Plan')} · ${roleName(ROLE())}</small><b>${PREM() ? '⭐ ' : ''}${planLabel()}</b>${Sync.plan && Sync.plan.until ? `<small>${L('hingga', 'until')} ${fmtDate(Sync.plan.until)}</small>` : ''}</div><a class="btn sm ${PREM() ? '' : 'primary'}" href="#/premium">${PREM() ? L('Lihat', 'View') : L('Naik taraf', 'Upgrade')}</a></div>` : ''}
          ${ROLE() === 'teacher' ? `<a class="btn primary" href="#/kelas">🏫 ${L('Urus Kelas Saya', 'Manage My Class')}</a>` : ''}
          ${ROLE() === 'student' ? `<div class="stucls"><h3 style="margin-top:16px">🏫 ${L('Kelas saya', 'My class')}</h3>${clsAskCards()}${(Sync.classes || []).length ? Sync.classes.map((c) => `<div class="reqrow"><span><b>${esc(c.name)}</b><br><small>${esc(c.teacherName || '')}</small></span><span>${c.premium ? '⭐ Premium' : ''}</span></div>`).join('') : `<p class="fine">${L('Belum menyertai kelas.', 'Not in a class yet.')}</p>`}
            <form id="joinForm" class="subj-row"><input name="code" required maxlength="8" placeholder="${L('Kod kelas', 'Class code')}" style="text-transform:uppercase"><button class="btn" type="submit">${L('Sertai', 'Join')}</button></form></div>` : ''}
          <h3 style="margin-top:20px">${L('Akaun', 'Account')}</h3>
          <div class="actions-row">
            ${p.owner && ROLE() === 'parent' ? `<button class="btn" data-act="kids">👨‍👩‍👧 ${L('Tukar anak', 'Switch child')}</button>` : ''}
            <button class="btn" data-act="feedback">💬 ${L('Maklum balas', 'Feedback')}</button>
            <button class="btn" data-act="logout">🚪 ${p.owner ? L('Log keluar', 'Log out') : L('Tukar murid', 'Switch pupil')}</button>
            <button class="btn danger" data-act="reset-data">🗑️ ${L('Padam kemajuan', 'Erase progress')}</button>
          </div>
          <details class="danger-zone"><summary>⚠️ ${L('Zon bahaya', 'Danger zone')}</summary>
            <p class="fine">${p.owner ? L('Padam murid ini sahaja, atau padam keseluruhan akaun beserta semua data anak di awan.', 'Delete only this pupil, or delete the whole account with all children\'s data in the cloud.') : L('Padam profil tetamu ini daripada peranti ini.', 'Delete this guest profile from this device.')}</p>
            <div class="actions-row">
              <button class="btn danger" data-act="del-pupil">❌ ${p.owner ? L('Padam murid ini', 'Delete this pupil') : L('Padam profil tetamu', 'Delete guest profile')}</button>
              ${p.owner ? `<button class="btn danger solid" data-act="del-account">🗑️ ${L('Padam akaun', 'Delete account')}</button>` : ''}
            </div>
          </details>
        </div>
      </div>
      <div class="card"><h3>ℹ️ ${L('Tentang MateMagik', 'About MateMagik')}</h3><p>${IS_NATIVE ? `📱 ${L('Versi app', 'App version')}: <b>${esc(appVersion() || '-')}</b><br>` : ''}🌐 ${L('Versi laman', 'Site version')}: <b>${esc(CFG.webVersion || '-')}</b></p>${IS_NATIVE ? `<p class="fine">${L('App menyemak versi baharu secara automatik.', 'The app checks for new versions automatically.')}</p><button class="btn primary" data-act="chkupd">🔄 ${L('Semak kemas kini', 'Check for updates')}</button>` : ''}<p class="fine copyr">© ${new Date().getFullYear()} MateMagik. ${L('Hak cipta terpelihara.', 'All rights reserved.')}</p></div>
      <div class="card"><h3>📱 ${L('Pasang sebagai aplikasi', 'Install as an app')}</h3>
        <p>${L('<b>Android / Chrome:</b> menu ⋮ → <i>Install app / Tambah ke skrin utama</i>.<br><b>iPhone / iPad (Safari):</b> butang Kongsi → <i>Add to Home Screen</i>.<br><b>Komputer (Chrome/Edge):</b> ikon pasang ⊕ di bar alamat.', '<b>Android / Chrome:</b> ⋮ menu → <i>Install app / Add to Home screen</i>.<br><b>iPhone / iPad (Safari):</b> Share → <i>Add to Home Screen</i>.<br><b>Computer (Chrome/Edge):</b> the install ⊕ icon in the address bar.')}</p>
        ${!IS_NATIVE && CFG.apkUrl && !IS_IOS ? `<p><a class="btn primary" href="${CFG.apkUrl}">🤖 ${L('Muat turun APK Android terkini', 'Download the latest Android APK')}</a></p>` : ''}
        ${S.deferredInstall ? `<button class="btn" data-act="install">⬇ ${L('Pasang sebagai web app', 'Install as web app')}</button>` : ''}
      </div>`, '#/profil');
  }

  // ---------------- printing ----------------
  const header = (title, t, extra = '') => `<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${title}</h1><div class="ph-sub">${L('Matematik', 'Mathematics')} ${T(t)}${extra}</div>
    <div class="ph-fields"><span>${L('Nama', 'Name')}: <i></i></span><span>${L('Kelas', 'Class')}: <i class="s"></i></span><span>${L('Tarikh', 'Date')}: <i class="s"></i></span></div></div>`;
  function printQuestions(title, t, qs, { key = true, code = '', fmt = 'ws' } = {}) {
    const objQ = qs.filter((q) => !q.subj), subQ = qs.filter((q) => q.subj);
    const totalMarks = qs.reduce((a, q) => a + marksOf(q), 0);
    let no = 0;
    const objHtml = objQ.map((q) => `<div class="pq"><div class="pq-n">${++no}.</div><div class="pq-b">${q.kbat ? '<span class="ptag">KBAT</span>' : ''}${math(q.q)}<div class="pch">${q.choices.map((c, j) => `<span><b>${LET[j]}</b> ${math(c)}</span>`).join('')}</div></div></div>`).join('');
    const subHtml = subQ.map((q) => `<div class="pq subjq"><div class="pq-n">${++no}.</div><div class="pq-b">${q.kbat ? '<span class="ptag">KBAT</span>' : ''}<span class="pmk">[${marksOf(q)} ${L('markah', 'marks')}]</span>${math(q.q)}<div class="workbox">${L('Jalan kerja', 'Working')}:</div><div class="ansline">${L('Jawapan', 'Answer')}: <i></i></div></div></div>`).join('');
    const both = objQ.length && subQ.length;
    const sec = (name, n, m) => `<div class="psec">${name} <span>(${n} ${L('soalan', 'questions')} · ${m} ${L('markah', 'marks')})</span></div>`;
    const body = (objQ.length ? (both ? sec(L('Bahagian A — Objektif', 'Section A — Objective'), objQ.length, objQ.length) : '') + objHtml : '') + (subQ.length ? (both ? '<div class="pbreak"></div>' + sec(L('Bahagian B — Subjektif', 'Section B — Subjective'), subQ.length, subQ.reduce((a, q) => a + marksOf(q), 0)) : '') + subHtml : '');
    let k = 0;
    const keyRow = (q) => { k++; const marks = marksOf(q), tags = q.steps.map(() => ''); if (q.subj) { tags[q.steps.length - 1] = 'N1'; let r = marks - 1; for (let i = q.steps.length - 2; i >= 0 && r > 0; i--, r--) tags[i] = 'K1'; } return `<tr><td>${k}</td><td>${q.subj ? '' : `<b>${LET[q.choices.indexOf(q.answer)]}</b><br>`}${math(q.answer)}</td><td><ol>${q.steps.map((s, i) => `<li>${math(s)}${tags[i] ? ` <b>${tags[i]}</b>` : ''}</li>`).join('')}</ol></td><td>${marks}</td></tr>`; };
    const keyHtml = key ? `<div class="pbreak"></div><div class="ph"><h1>${L('Skema Jawapan', 'Answer Scheme')}</h1><div class="ph-sub">${title} · ${T(t)}${code ? ' · ' + L('Kod', 'Code') + ' ' + code : ''} · ${L('Jumlah', 'Total')} ${totalMarks} ${L('markah', 'marks')}</div></div>
      ${objQ.length ? `<div class="pkey-quick">${objQ.map((q, i) => `<span>${i + 1}. <b>${LET[q.choices.indexOf(q.answer)]}</b></span>`).join('')}</div>` : ''}
      <table class="pkey"><tr><th>${L('No.', 'No.')}</th><th>${L('Jawapan', 'Answer')}</th><th>${L('Aliran kaedah / langkah kerja', 'Method / working steps')}</th><th>${L('Markah', 'Marks')}</th></tr>${[...objQ, ...subQ].map(keyRow).join('')}</table>
      ${subQ.length ? `<p class="fine">${L('K1 = markah kaedah · N1 = markah jawapan. Berikan markah kaedah walaupun jawapan akhir salah jika langkah betul.', 'K1 = method mark · N1 = answer mark. Award method marks even if the final answer is wrong when the working is correct.')}</p>` : ''}` : '';
    const instr = fmt === 'test' ? `<div class="pinstr">${L(`Arahan: Jawab <b>semua</b> soalan.${objQ.length ? ' Bahagian objektif: bulatkan jawapan yang betul.' : ''}${subQ.length ? ' Bahagian subjektif: tunjukkan jalan kerja.' : ''} Masa: ${Math.round(objQ.length * 1.5 + subQ.length * 3)} minit.`, `Instructions: Answer <b>all</b> questions.${objQ.length ? ' Objective: circle the correct answer.' : ''}${subQ.length ? ' Subjective: show your working.' : ''} Time: ${Math.round(objQ.length * 1.5 + subQ.length * 3)} minutes.`)}</div>` : '';
    doPrint(`${header(title, t, code ? ` · ${L('Kod set', 'Set code')}: ${code}` : '')}${instr}<div class="pmark">${L('Markah', 'Marks')}: ______ / ${totalMarks}</div><div class="pqs">${body}</div>${keyHtml}`, `${title} ${T(t)}`);
  }
  function printNotes(t, ids) {
    const html = ids.map((id) => { const u = unitOf(t, id); return `<section class="pnote"><h2>${u.icon} ${u.title}</h2>${math(u.notes())}${window.EXAMTIPS ? math(EXAMTIPS(t, id)) : ''}</section>`; }).join('<div class="pbreak"></div>');
    doPrint(`<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${ids.length > 1 ? L('Buku Nota Matematik', 'Mathematics Notes Book') : L('Nota Matematik', 'Mathematics Notes')}</h1><div class="ph-sub">${T(t)}</div></div>${html}`, `${L('Nota Matematik', 'Maths Notes')} ${T(t)}`);
  }
  function printReport() {
    const p = S.p, rows = [];
    [1, 2, 3, 4, 5, 6].forEach((t) => C[t].units.forEach((u) => { const pr = unitProg(t, u.id); if (pr.n) rows.push(`<tr><td>${T(t)}</td><td>${u.title}</td><td>${pr.n}</td><td>${pr.pct}%</td><td>${pr.best}%</td></tr>`); }));
    const tp = (x) => pct(x.marks ?? x.score, x.maxMarks || x.n);
    doPrint(`<div class="ph"><div class="ph-school">${esc(CFG.schoolName || '')}</div><h1>${L('Laporan Kemajuan Matematik', 'Mathematics Progress Report')}</h1><div class="ph-sub">${esc(p.name)}${p.dob ? ' · ' + L('Lahir', 'Born') + ' ' + esc(p.dob) : ''} · ${T(p.tahun)} · ${L('Dicetak', 'Printed')} ${fmtDate(Date.now())}</div></div>
      <h3>${L('Penguasaan topik', 'Topic mastery')}</h3><table class="pkey"><tr><th>${L('Tahun', 'Year')}</th><th>${L('Topik', 'Topic')}</th><th>${L('Soalan', 'Questions')}</th><th>${L('Ketepatan', 'Accuracy')}</th><th>${L('Latihan terbaik', 'Best practice')}</th></tr>${rows.join('') || `<tr><td colspan=5>${L('Tiada data', 'No data')}</td></tr>`}</table>
      <h3>${L('Sejarah ujian', 'Test history')}</h3><table class="pkey"><tr><th>${L('Tarikh', 'Date')}</th><th>${L('Tahun', 'Year')}</th><th>${L('Kod', 'Code')}</th><th>${L('Markah', 'Marks')}</th><th>${L('Gred', 'Grade')}</th></tr>${p.tests.slice(0, 40).map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${x.t}</td><td>${x.code}</td><td>${x.marks ?? x.score}/${x.maxMarks || x.n} (${tp(x)}%)</td><td>${grade(tp(x))[0]}</td></tr>`).join('') || `<tr><td colspan=5>${L('Tiada ujian', 'No tests')}</td></tr>`}</table>
      <p class="fine">${L('Tandatangan ibu bapa', 'Parent\'s signature')}: ____________________ &nbsp;&nbsp; ${L('Tandatangan guru', 'Teacher\'s signature')}: ____________________</p>`, `${L('Laporan', 'Report')} ${p.name}`);
  }
  function doPrint(html, title) {
    if (!PREM()) { go('#/premium?f=print'); return; }
    const el = $('#print'); el.innerHTML = `<div class="pdoc">${html}<div class="pfoot">${esc(CFG.appName || 'MateMagik')} · ${L('Matematik KSSR', 'KSSR Mathematics')}</div></div>`;
    if (window.AndroidBridge) { window.AndroidBridge.print(title); return; } // Android app: native print / Save as PDF
    const old = document.title; document.title = title;
    document.body.classList.add('printing');
    setTimeout(() => {
      try { window.print(); } catch (e) { /* blocked */ }
      setTimeout(() => { document.title = old; document.body.classList.remove('printing'); }, 400);
    }, 150);
  }

  // ---------------- router ----------------
  /** ke: draw into this detached element instead of the page (live games compare it with what is on screen) */
  function render(ke) {
    if (location.hash === '#/' || location.hash === '#') history.replaceState(null, '', location.pathname + location.search); // home / log-in page: clean address, no "#/"
    const raw = location.hash.slice(1) || '/';
    const [path, qs] = raw.split('?');
    const params = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean);
    const app = ke || $('#app');
    if (S.tick && parts[0] !== 'ujian') clearInterval(S.tick);
    window.GAMES && window.GAMES.stop();
    const pageKey = (S.p ? 'p:' : 'l:') + path + '|' + (S.p ? '' : (S.loginTab || '') + (S.forgotSent ? '+' : ''));
    const enter = () => { if (!ke && S.lastPage !== pageKey) { S.lastPage = pageKey; app.classList.remove('pg-enter'); void app.offsetWidth; app.classList.add('pg-enter'); clearTimeout(S.enterT); S.enterT = setTimeout(() => app.classList.remove('pg-enter'), 900); } };
    if (parts[0] === 'admin') { location.replace('../#/admin' + (params.get('t') ? '?t=' + params.get('t') : '')); return; } // one Admin page for both apps, on the main site
    if (parts[0] === 'premium' && /^(rendah|menengah|both)$/.test(params.get('app') || '') && S.pkgAppsFrom !== location.hash) { S.pkgApps = params.get('app'); S.pkgAppsFrom = location.hash; } // once per link, so the user can still change it
    if (Sync.user && Sync.acct && !Sync.registered()) { app.innerHTML = viewJoinApp(); enter(); return; } // signed up in Tingkatan 1–5 only: sign up here first
    if (parts[0] === 'langgan') { // from the official website: #/langgan?pkg=parent-y
      const pkg = /^(parent|student|teacher)-(m|y)$/.test(params.get('pkg') || '') ? params.get('pkg') : '';
      const pa = /^(rendah|menengah|both)$/.test(params.get('app') || '') ? params.get('app') : ''; if (pa) S.pkgApps = pa;
      const q = (pkg ? '?pkg=' + pkg : '') + (pa ? (pkg ? '&' : '?') + 'app=' + pa : '');
      if (pkg) { S.pkg = pkg; try { localStorage.setItem('mm_after', '#/premium' + q); } catch (e) { /* */ } }
      if (S.p) { history.replaceState(null, '', '#/premium' + q); return render(); }
      S.signRole = pkg ? pkg.split('-')[0] : S.signRole; S.loginTab = Sync.user ? S.loginTab : (params.get('baru') === '0' ? 'masuk' : 'daftar');
      history.replaceState(null, '', Sync.user ? '#/anak' : '#/'); return render();
    }
    if (parts[0] === 'pantau' && Sync.user) { app.innerHTML = viewPantau(); enter(); return; }
    if (parts[0] === 'duel2' && window.RDUEL && Sync.user) { app.innerHTML = window.RDUEL.view(parts, params); enter(); return; } // works from the parent page too (no child open)
    if (parts[0] === 'sertai' && window.LIVE) { app.innerHTML = window.LIVE.playerView(params); enter(); return; } // live game: no account needed
    if (!S.p && parts[0] === 'live' && (params.get('pin') || params.get('k') === 'blackgate') && window.LIVE && Sync.user && window.LIVE.canHost(params)) { app.innerHTML = window.LIVE.hostView(params); enter(); return; } // a game made in MateMagik Menengah: the teacher needs no Tahun 1–6 profile
    if (!S.p && Sync.user && parts[0] === 'anak' && (!Sync.acct || Sync.acct.cached || Sync.acct.offline) && S.acctFixFor !== Sync.user.uid) { S.acctFixFor = Sync.user.uid; Sync.ensureAccount({}).then(() => { cachePlan(); rerenderKeepScroll(); }).catch(() => {}); } // a stale account (e.g. an old cached role) is refreshed once
    if (!S.p) { app.innerHTML = Sync.user && parts[0] === 'anak' ? viewChildren() : viewLogin(); S.navFresh = false; enter(); return; }
    if (S.p.streak && S.p.streak.last !== today()) { touchStreak(); Store.put(S.p); } // daily gift when the app is opened
    const locked = gate(parts, params);
    let html;
    switch (parts[0]) {
      case undefined: html = viewHome(); break;
      case 'tahun': html = viewHome(+parts[1] || S.p.tahun); break;
      case 'unit': html = viewUnit(+parts[1], parts[2]); break;
      case 'latihan': {
        const t = +parts[1], id = parts[2];
        if (!unitOf(t, id)) { html = viewHome(); break; }
        if (locked) { html = viewPremium(locked); break; }
        const subj = params.get('m') === 's', kb = params.get('k') === '1';
        const s = S.session;
        // a NEW random set every time the page is opened (fixes repeated questions)
        if (S.navFresh || !s || s.t !== t || s.id !== id || s.subj !== subj || s.kbatOnly !== kb) {
          if (!practiceAllowed()) { html = viewPremium('practice'); break; }
          startPractice(t, id, kb, subj); if (!PREM()) { S.p.daily.n++; Store.put(S.p); }
        }
        html = viewPractice(); break;
      }
      case 'ujian':
        if (locked) { html = viewPremium(locked); break; }
        if (parts[1] === 'jalan') { html = viewTestRun(); setTimeout(startTimer, 0); }
        else if (parts[1] === 'hasil') html = viewTestResult();
        else html = viewTestSetup(params);
        break;
      case 'album': html = viewAlbum(params); break;
      case 'duel': html = window.DUEL ? window.DUEL.view(parts, params) : viewHome(); break;
      case 'avatar': html = window.AVATAR ? viewAvatarMaker(params) : viewProfile(); break;
      case 'sijil': html = locked ? viewPremium(locked) : viewCerts(); break;
      case 'kelas': html = locked ? viewPremium(locked) : viewClass(); break;
      case 'live': html = !window.LIVE ? viewHome() : params.get('k') === 'blackgate' && ROLE() !== 'teacher' && Sync.bgBlock() ? window.LIVE.blockedView(Sync.bgBlock()) : params.get('k') === 'blackgate' && ROLE() !== 'teacher' && Sync.bgHostBlock() ? window.LIVE.blockedView(Sync.bgHostBlock(), true) : window.LIVE.canHost(params) ? window.LIVE.hostView(params) : viewPremium(params.get('k') === 'blackgate' ? 'blackgate' : ROLE() === 'teacher' ? 'live' : 'liveteacher'); break;
      case 'premium': html = viewPremium(params.get('f') || ''); break;
      case 'kubus': case 'piksel': case 'kancil': { const PX = parts[0] === 'kancil' ? (window.PIXCORE && window.KANCIL) : window.PIKSEL; html = PX ? PX.view(params, { cloud: () => (S.p.pk || {})['r'], sync: ((id) => (sv) => { if (!S.p || S.p.id !== id) return; S.p.pk = Object.assign({}, S.p.pk, { ['r']: sv }); Store.put(S.p); })(S.p.id), mode: 'r', grade: S.p.tahun, pid: S.p.id, name: S.p.name, math, back: '#/main',
        genQ: () => { const tY = S.p.tahun || 3, C = window.CURRICULUM[tY], units = C.units.filter((u) => u.id !== 'kbat'); for (let g = 0; g < 30; g++) { const u = units[Math.floor(Math.random() * units.length)]; let x = null; try { x = genOne(tY, u, 'nokbat', false); } catch (e) { continue; } if (x && x.choices && x.choices.length >= 3 && x.choices.length <= 5) return x; } return null; },
        onWin: (r) => { S.p.xp = (S.p.xp || 0) + 10 * r.stars; S.p.games = S.p.games || {}; S.p.games.piksel = Math.max(S.p.games.piksel || 0, r.stars * 33 + 1); touchStreak(); Store.put(S.p); } }) : viewHome(); break; }
      case 'main': html = locked ? viewPremium(locked) : parts[1] ? viewGame(parts[1], params) : viewGames(params); break;
      case 'cetak': html = viewPrint(params); break;
      case 'sifir': html = viewSifir(params); break;
      case 'laporan': html = viewReport(); break;
      case 'profil': html = viewProfile(); break;
      default: html = viewHome();
    }
    S.navFresh = false;
    app.innerHTML = html;
    enter();
    if (parts[0] === 'main' && parts[1] && $('#gameArea')) { const t = +(params.get('t') || S.p.tahun), id = parts[1]; window.GAMES.start(id, $('#gameArea'), t, (sc, det) => gameDone(id, t, sc, det)); }
    const inp = $('#subjForm input[name=ans]:not([disabled])') || $('#testSubj input[name=ans]'); if (inp && window.innerWidth > 820) inp.focus();
    if (!ke) window.scrollTo(0, 0);
  }
  // re-draw the page but keep the scroll position AND anything typed into forms (data that arrives late — e.g. the
  // family board — must not wipe a half-filled form)
  function rerenderKeepScroll() {
    if (/^#\/(live|sertai)/.test(location.hash) && window.LIVE_CORE) { window.LIVE_CORE.draw(); return; } // a live game on screen: change only what differs, no flash
    const y = window.scrollY, keep = [], act = document.activeElement;
    let focus = null;
    const sel = (n) => (n.startsWith('dob:') ? `[data-dob="${n.slice(4)}"]` : `[name="${CSS.escape(n)}"]`);
    document.querySelectorAll('#app form[id] [name], #app form[id] [data-dob]').forEach((el) => {
      if (el.type === 'file' || el.type === 'submit' || el.hasAttribute('data-norestore')) return;
      const k = { f: el.form && el.form.id, n: el.name || 'dob:' + el.dataset.dob, v: el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value, r: el.type === 'radio' ? el.value : null };
      keep.push(k); if (el === act) focus = { ...k, s: el.selectionStart, e: el.selectionEnd };
    });
    render();
    keep.forEach((k) => {
      const form = k.f && document.getElementById(k.f); if (!form) return;
      const els = [...form.querySelectorAll(sel(k.n))], el = k.r != null ? els.find((x) => x.value === k.r) : els[0];
      if (!el) return;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = k.v; else if (el.value !== k.v) el.value = k.v;
      if (el.matches('[data-idcheck]') && el.value) el.dispatchEvent(new Event('input', { bubbles: true })); // re-show "ID free / taken"
    });
    if (focus) { const form = document.getElementById(focus.f), el = form && form.querySelector(sel(focus.n)); if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(focus.s, focus.e); } catch (e) { /* */ } } }
    window.scrollTo(0, y);
  }

  function switchLang(l) {
    if (l === window.LANG()) return;
    window.setLang(l);
    // regenerate an unfinished test in the new language (same code = same numbers)
    if (S.test && !S.test.done) { const g = genTest(S.test.code); if (g) S.test.qs = g.qs; }
    else if (S.test && S.test.done) { const g = genTest(S.test.code); if (g) S.test.qs = g.qs; }
    if (S.session && S.session.lang !== l) S.navFresh = true;
    if (location.hash.startsWith('#/latihan')) S.navFresh = true;
    rerenderKeepScroll();
  }

  // ---------------- events ----------------
  document.addEventListener('submit', async (e) => {
    const f = e.target; e.preventDefault();
    const d = Object.fromEntries(new FormData(f).entries());
    if (f.id === 'loginForm') {
      const name = (d.name || '').trim(), dob = d.dob || '';
      if (name.length < 2) { $('#loginErr').textContent = L('Sila isi nama murid.', 'Please enter the pupil\'s name.'); return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) { $('#loginErr').textContent = L('Sila pilih tarikh lahir.', 'Please choose the date of birth.'); return; }
      const auto = d.tahun === 'auto';
      let p = Store.findByNameDob(name, dob);
      if (!p) p = newProfile(name, dob, auto ? tahunFromDob(dob) : +d.tahun, auto);
      else if (!auto) { p.tahunAuto = false; p.tahun = +d.tahun; }
      S.p = syncTahun(p); S.navFresh = true; Store.put(p); go('#/'); render(); toast(`${L('Selamat datang', 'Welcome')}, ${esc(p.name)}! 🎉`);
    }
    if (f.id === 'signinForm' || f.id === 'signupForm') {
      const err = $('#authErr'), btn = f.querySelector('button[type=submit]');
      const email = (d.email || '').trim().toLowerCase(), role = S.upgrade ? 'parent' : (d.role || S.signRole || 'parent');
      if (f.id === 'signupForm' && d.pw !== d.pw2) { err.textContent = L('Kata laluan tidak sama.', 'Passwords do not match.'); return; }
      if (f.id === 'signupForm' && !S.upgrade && (d.name || '').trim().length < 2) { err.textContent = L('Sila isi nama.', 'Please fill in the name.'); return; }
      if (f.id === 'signupForm' && !S.upgrade && role !== 'teacher' && !/^\d{4}-\d{2}-\d{2}$/.test(d.dob || '')) { err.textContent = L('Sila isi tarikh lahir.', 'Please fill in the date of birth.'); return; }
      btn.disabled = true; const old = btn.textContent; btn.textContent = '…';
      try {
        if (f.id === 'signupForm') await Sync.signUp(email, d.pw); else await Sync.signIn(email, d.pw);
        S.parentOk = true; // typed the account password: same trust as the PIN
        if (S.upgrade) { // move guest progress into the account
          const g = Store.get(S.upgrade); S.upgrade = null;
          if (g && !g.owner) { g.owner = Sync.user.uid; await Sync.ensureAccount({ role: 'parent', name: g.name, profiles: [g.id], consent: true }); cachePlan(); Store.put(g); await Sync.saveNow(g); S.p = g; S.navFresh = true; go('#/'); render(); toast(L('☁️ Kemajuan dipindahkan ke akaun anda', '☁️ Progress moved into your account')); return; }
        }
        if (f.id === 'signupForm') { // first profile created together with the account
          const teacher = role === 'teacher', auto = !teacher && d.tahun === 'auto', nm = d.name.trim();
          const kid = newProfile(nm, teacher ? '' : d.dob, teacher ? +d.tahun : auto ? tahunFromDob(d.dob) : +d.tahun, auto); kid.owner = Sync.user.uid;
          if (role === 'parent' && d.ptype) setWho(d.ptype);
          await Sync.ensureAccount({ role, name: nm, school: (d.school || '').trim(), profiles: [kid.id], consent: !!d.consent, ...(role === 'parent' && d.ptype ? { ptype: d.ptype } : {}) }); cachePlan();
          try { await Sync.saveNow(kid); } catch (e2) { console.warn(e2); }
          S.p = syncTahun(kid); S.navFresh = true; Store.put(kid);
          if (role === 'student' && (d.code || '').trim()) { try { const r = await Sync.joinByCode(d.code); toast(L(`📨 Permintaan dihantar ke kelas ${esc(r.name)}`, `📨 Request sent to class ${esc(r.name)}`)); } catch (e3) { toast('⚠️ ' + esc(e3.message)); } }
          go(teacher ? '#/kelas' : '#/'); render();
          toast(Sync.acct && Sync.acct.pilot ? L('🎉 Tahniah! Anda mendapat Premium Perintis percuma!', '🎉 Congratulations! You got free Pilot Premium!') : `${L('Selamat datang', 'Welcome')}, ${esc(nm)}! 🎉`); return;
        }
        toast(`☁️ ${esc(Sync.shownLogin())}`); await afterSignIn();
      } catch (e) { err.textContent = e.message; btn.disabled = false; btn.textContent = old; }
    }
    if (f.id === 'famTaskForm') {
      const rows = pantauRows(), r = rows.find((x) => x.id === d.kid) || rows[0]; if (!r) return;
      if (!(await needPin())) return;
      const t = +r.tahun || 3, u = d.u && unitOf(t, d.u) ? d.u : '';
      const k = { id: 'h' + Date.now().toString(36), code: makeCode(t, +d.n, false, 'O', u), t, u, n: +d.n, kind: 'O', due: new Date(d.due + 'T23:59:00').getTime(), at: Date.now(), to: [r.id], by: whoName(WHO()) || L('Ibu bapa', 'Parent') };
      try { await Sync.familySaveTasks([...pantauTasks(), k]); await loadFamily(); rerenderKeepScroll(); toast('📌 ' + L(`Kerja rumah diberi kepada ${esc(r.name)}`, `Homework set for ${esc(r.name)}`)); } catch (e2) { toast('⚠️ ' + esc(e2.message)); }
      return;
    }
    if (f.id === 'taskForm') {
      const c = S.cls, t = +c.tahun || 4, u = d.u && unitOf(t, d.u) ? d.u : '';
      const code = makeCode(t, +d.n, false, d.kind, u), due = new Date(d.due + 'T23:59:00').getTime();
      c.tasks = [...(c.tasks || []), { id: 'k' + Date.now().toString(36), code, t, u, n: +d.n, kind: d.kind, due, at: Date.now() }];
      try { await Sync.saveClass(c); toast('📌 ' + L('Tugasan diberi! Murid akan nampak di halaman Utama.', 'Homework set! Students will see it on their Home page.')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); }
      return;
    }
    if (f.id === 'famForm') {
      const er = $('#famErr'), btn = f.querySelector('button[type=submit]'); er.textContent = ''; btn.disabled = true;
      try { const who = await Sync.familyInvite(d.email, (S.kids || []).length); await loadFamily(); toast('📨 ' + L(`Jemputan dihantar kepada ${who.name || d.email}. Minta anak tekan Terima dalam app.`, `Invite sent to ${who.name || d.email}. Ask your child to tap Accept in the app.`)); }
      catch (e2) { er.textContent = e2.message; } btn.disabled = false; return;
    }
    if (f.id === 'coForm') {
      const er = $('#coErr'), btn = f.querySelector('button[type=submit]'); er.textContent = ''; btn.disabled = true;
      try { const who = await Sync.coInvite(d.email); await Sync.famRef().set({ coInfo: { ...((S.fam && S.fam.coInfo) || {}), [who.uid]: { name: who.name || '', email: d.email.trim().toLowerCase() } } }, { merge: true }).catch(() => {}); await loadFamily(); render(); toast('📨 ' + L(`Jemputan dihantar. Minta ${who.name || 'pasangan anda'} log masuk dan tekan Terima.`, `Invite sent. Ask ${who.name || 'your partner'} to log in and tap Accept.`)); }
      catch (e2) { er.textContent = e2.message; btn.disabled = false; } return;
    }
    if (f.id === 'convForm') {
      const er = $('#convErr'), btn = f.querySelector('button[type=submit]'), k = (S.kids || []).find((x) => x.id === d.kid) || (S.p && S.p.id === d.kid ? S.p : null); er.textContent = '';
      if (!k) return;
      if (!(await needPin())) return;
      btn.disabled = true; btn.textContent = '…';
      try {
        await Sync.saveNow(k).catch(() => {}); // latest progress first
        const copy = JSON.parse(JSON.stringify(k)); delete copy.kind;
        const r = await Sync.familyCreateKid(d.lid, d.pw, copy, (S.kids || []).filter((x) => x.kind !== 'parent').length - 1);
        await Sync.removeProfile(k.id).catch((e3) => console.warn(e3)); Store.remove(k.id);
        S.kids = (S.kids || []).filter((x) => x.id !== k.id); S.conv = null; S.kidPw = null;
        const cred = { id: r.id, pw: d.pw, name: k.name, uid: r.uid, mine: true };
        if (S.p && S.p.id === k.id) { S.p = null; S.parentOk = true; await openChildren(); }
        S.cred = cred;
        await loadFamily(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
        toast('🆔 ' + L(`${esc(k.name)} kini ada ID ${r.id}`, `${esc(k.name)} now has the ID ${r.id}`));
      } catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '🆔 ' + L('Buat ID & pindah kemajuan', 'Make ID & move progress'); }
      return;
    }
    if (f.id === 'idKidForm') {
      const er = $('#idKidErr'), btn = f.querySelector('button[type=submit]'), name = (d.name || '').trim(), dob = d.dob || ''; er.textContent = '';
      if (name.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) { er.textContent = L('Isi nama dan tarikh lahir.', 'Fill in the name and date of birth.'); return; }
      if (!(await needPin())) return;
      const auto = d.tahun === 'auto', p = newProfile(name, dob, auto ? tahunFromDob(dob) : +d.tahun, auto);
      btn.disabled = true; btn.textContent = '…';
      try {
        const r = await Sync.familyCreateKid(d.lid, d.pw, p, (S.kids || []).filter((x) => x.kind !== 'parent').length);
        S.cred = { id: r.id, pw: d.pw, name }; S.kidPw = null; S.addOpen = false;
        await loadFamily(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
        toast('🆔 ' + L(`ID ${r.id} siap!`, `ID ${r.id} is ready!`));
      } catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '🆔 ' + L('Buat ID anak', 'Create child ID'); }
      return;
    }
    if (f.id === 'childForm') {
      const name = (d.name || '').trim(), dob = d.dob || '';
      if (name.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) { $('#childErr').textContent = L('Isi nama dan tarikh lahir.', 'Fill in the name and date of birth.'); return; }
      const auto = d.tahun === 'auto';
      if ((S.kids || []).filter((x) => x.kind !== 'parent').length >= Sync.profileLimit()) { $('#childErr').textContent = L(`Had ${Sync.profileLimit()} profil untuk akaun ini sudah dicapai.`, `This account's limit of ${Sync.profileLimit()} profiles is reached.`); return; }
      const p = newProfile(name, dob, auto ? tahunFromDob(dob) : +d.tahun, auto); p.owner = Sync.user.uid;
      try { await Sync.addProfile(p); } catch (e) { $('#childErr').textContent = e.message; return; }
      S.p = syncTahun(p); S.navFresh = true; Store.put(p); go('#/'); render(); toast(`${L('Selamat datang', 'Welcome')}, ${esc(p.name)}! 🎉`);
    }
    if (f.id === 'linkForm') {
      const code = (d.code || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!/^MM-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) { $('#linkErr').textContent = L('Kod Sync tidak sah. Contoh: MM-7KQ2-X9PD-4HTR', 'Invalid Sync Code. Example: MM-7KQ2-X9PD-4HTR'); return; }
      const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = '…';
      try {
        const remote = await Sync.pull(code);
        if (!remote) throw new Error(L('Kod tidak dijumpai. Semak semula kod pada peranti asal.', 'Code not found. Check the code on the original device.'));
        S.p = syncTahun(Sync.merge(Store.get(code), remote)); S.navFresh = true; Store.put(S.p); go('#/'); render(); toast(`✅ ${L('Disambungkan', 'Connected')}: ${esc(S.p.name)}`);
      } catch (err) { $('#linkErr').textContent = err.message || String(err); btn.disabled = false; btn.textContent = L('Sambung', 'Connect'); }
    }
    if (f.id === 'subjForm') {
      const s = S.session; if (!s || s.picks[s.i] !== undefined) return;
      const v = (d.ans || '').trim(); if (!v) { toast(L('Tulis jawapan dahulu.', 'Type an answer first.')); return; }
      s.picks[s.i] = v; const ok = isRight(s.qs[s.i], v); if (ok) s.correct++;
      beep(ok); rerenderKeepScroll();
      const fb = $('.feedback'); fb && fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (f.id === 'testSubj') { saveSubj(); const Tt = S.test; if (Tt.i < Tt.n - 1) { Tt.i++; render(); startTimer(); } else submitTest(false); }
    if (f.id === 'avAi') {
      const er = $('#avErr'), btn = f.querySelector('button[type=submit]'), txt = (d.d || '').trim(); er.textContent = '';
      if (txt.length < 4) { er.textContent = L('Terangkan watak anda dahulu.', 'Describe your character first.'); return; }
      const A = AVATAR, lv = level(S.p.xp || 0), list = (k) => A.PARTS[k].map((x, j) => `${j}=${x[1]}${A.PART_LOCK[k + ':' + j] > lv ? '(locked)' : ''}`).join(', ');
      btn.disabled = true; btn.textContent = '🤖 ' + L('AI sedang mereka…', 'AI is designing…');
      const prompt = `Design a cute chibi avatar for a Malaysian primary-school child from this description (may be Malay or English): "${txt.replace(/"/g, "'")}". Choose option numbers only. Never choose an option marked (locked). Options — skin 0-5 light to dark; hair: ${list('hair')}; hairC (hair or hijab colour): 0=black,1=brown,2=ginger,3=blonde,4=grey,5=pink,6=blue,7=white,8=green,9=purple; eyes: ${list('eyes')}; mouth: ${list('mouth')}; outfit: ${list('outfit')}; outC: 0=red,1=orange,2=yellow,3=green,4=sky blue,5=blue,6=purple,7=pink,8=white,9=navy; acc: ${list('acc')}; bg 0-8: pink,peach,yellow,mint,sky,lilac,violet,grey,night; blush 0/1. If a hijab/tudung is mentioned use hair=5. Reply JSON only: {"skin":n,"hair":n,"hairC":n,"eyes":n,"mouth":n,"outfit":n,"outC":n,"acc":n,"bg":n,"blush":n,"say_ms":"one short fun sentence in Malay about the character"}`;
      const j = await Sync.aiText(prompt, true);
      btn.disabled = false; btn.textContent = '✨ ' + L('Reka untuk saya', 'Design it for me');
      if (!j || typeof j !== 'object') { er.innerHTML = L('AI belum tersedia (admin perlu hidupkan Firebase AI Logic). Cuba 🎲 Rawak dahulu.', 'AI is not available yet (the admin must enable Firebase AI Logic). Try 🎲 Random for now.'); return; }
      const c = {}; ['skin', 'hair', 'hairC', 'eyes', 'mouth', 'outfit', 'outC', 'acc', 'bg', 'blush'].forEach((k) => { const v = Math.max(0, Math.floor(+j[k] || 0)); c[k] = A.PART_LOCK[`${k}:${v}`] > lv ? 0 : v; });
      S.avD.c = { ...A.DEF, ...c }; rerenderKeepScroll(); toast('🤖 ' + esc(j.say_ms || L('Siap! Tukar apa-apa yang anda suka.', 'Done! Change anything you like.')));
      return;
    }
    if (f.id === 'rcptForm') {
      if (!(await needPin())) return;
      const er = $('#rcptErr'), btn = f.querySelector('button[type=submit]'), file = f.file.files[0]; er.textContent = '';
      if (!file) { er.textContent = L('Pilih gambar resit dahulu.', 'Choose the receipt picture first.'); return; }
      const role = ROLE(), opt = planOptions(role).find((o) => o.id === S.pkg) || planOptions(role)[1]; // apps = the chosen package
      btn.disabled = true; btn.textContent = L('Memproses…', 'Processing…');
      try {
        const img = await compressImage(file);
        btn.textContent = L('🤖 AI menyemak resit…', '🤖 AI is checking the receipt…');
        const ai = await Sync.aiReadReceipt(img, { amount: opt.amount.toFixed(2), payee: CFG.payee || '' });
        btn.textContent = L('Menghantar…', 'Sending…');
        await Sync.submitReceipt({ pkg: opt.id, apps: opt.apps, months: opt.months, amount: opt.amount, ref: (d.ref || '').trim(), receipt: img, ai });
        cachePlan(); S.myUpg = await Sync.myUpgrade(); confetti();
        toast(Sync.plan && Sync.plan.premium ? L('✅ Resit dihantar! Premium sementara diaktifkan.', '✅ Receipt sent! Temporary Premium is on.') : L('✅ Resit dihantar! Premium bermula selepas admin mengesahkan.', '✅ Receipt sent! Premium starts once the admin confirms.')); render();
      } catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '📨 ' + L('Hantar resit', 'Send receipt'); }
      return;
    }
    if (f.id === 'upgForm') { try { await Sync.upgradeRequest(d.note || ''); toast(L('📩 Permohonan dihantar. Admin akan menghubungi anda.', '📩 Request sent. The admin will contact you.')); f.reset(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (f.id === 'joinForm') { const b2 = f.querySelector('button'); b2.disabled = true; try { const r = await Sync.joinByCode(d.code || ''); toast(L(`📨 Permintaan dihantar kepada ${esc(r.teacherName || r.name)}. Tunggu cikgu terima.`, `📨 Request sent to ${esc(r.teacherName || r.name)}. Wait for your teacher to accept.`)); f.reset(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } b2.disabled = false; return; }
    if (f.id === 'clsForm') { try { S.cls.name = d.name.trim(); S.cls.tahun = +d.tahun; S.cls.teacherName = (Sync.acct && Sync.acct.name) || ''; await Sync.saveClass(S.cls); toast(L('✅ Disimpan', '✅ Saved')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (f.id === 'clsIdForm') {
      const er = $('#clsIdErr'), btn = f.querySelector('button[type=submit]'), name = (d.name || '').trim(); er.textContent = '';
      if (name.length < 2) { er.textContent = L('Isi nama murid.', 'Fill in the student name.'); return; }
      if (S.cls.students.length >= 30) { er.textContent = L('Kelas sudah penuh (30 murid).', 'The class is full (30 students).'); return; }
      btn.disabled = true; btn.textContent = '…';
      try {
        const p = newProfile(name, '', +S.cls.tahun || 4, false);
        const r = await Sync.classCreateKid(d.lid, d.pw, p, S.cls);
        S.cred = { id: r.id, pw: d.pw, name }; S.kidPw = null; await loadClass(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
        toast('🆔 ' + L(`${esc(name)} masuk kelas — ID ${r.id}`, `${esc(name)} joined the class — ID ${r.id}`));
      } catch (e2) { er.textContent = e2.message; btn.disabled = false; btn.textContent = '🆔 ' + L('Buat & masuk kelas', 'Create & add to class'); }
      return;
    }
    if (f.id === 'clsAdd') {
      const er = $('#clsErr'); er.textContent = ''; const em = (d.email || '').trim().toLowerCase();
      if (S.cls.students.length >= 30) { er.textContent = L('Kelas sudah penuh (30 murid).', 'The class is full (30 students).'); return; }
      try {
        const u = await Sync.lookupEmail(em);
        if (!u) { er.textContent = L('E-mel ini belum didaftarkan. Minta murid daftar dahulu sebagai “Murid”.', 'This email is not registered yet. Ask the student to sign up as “Student” first.'); return; }
        if (u.role !== 'student') { er.textContent = L('Akaun ini bukan akaun Murid.', 'This is not a Student account.'); return; }
        if (S.cls.students.includes(u.uid)) { er.textContent = L('Murid ini sudah ada dalam kelas.', 'This student is already in the class.'); return; }
        S.cls.students.push(u.uid); S.cls.info = { ...(S.cls.info || {}), [u.uid]: { name: u.name || '', email: em } };
        await Sync.saveClass(S.cls); await Sync.dropRequest(u.uid); S.clsReq = (S.clsReq || []).filter((r) => r.id !== u.uid);
        toast(L(`✅ ${esc(u.name || em)} ditambah. Minta murid buka app dan tekan Terima.`, `✅ ${esc(u.name || em)} added. Ask the student to open the app and tap Accept.`)); render();
      } catch (e2) { er.textContent = e2.message; S.cls.students = S.cls.students.filter((x) => x !== undefined); }
      return;
    }
    if (f.id === 'sfForm') { const Q = S.sfQuiz; if (!Q) return; const k = Q.qs[Q.i], ok = +String(d.ans).trim() === Q.n * k; if (ok) Q.ok++; Q.last = { ok, a: Q.n, b: k }; Q.i++; beep(ok); if (Q.i >= Q.qs.length) { S.p.xp += Q.ok * 3; Store.put(S.p); if (Q.ok === 10) { confetti(); award(0, L(`Hafal Sifir ${Q.n}`, `Knows the ${Q.n} times table`)); } } rerenderKeepScroll(); const i = $('#sfForm input'); if (i) i.focus(); return; }
    if (f.id === 'forgotForm') { const btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = L('Menghantar…', 'Sending…'); await sendForgot(d.email.trim()); if (btn.isConnected) { btn.disabled = false; btn.textContent = '📧 ' + L('Hantar pautan set semula', 'Send reset link'); } return; }
    if (f.id === 'testForm') { const u = d.u && unitOf(+d.t, d.u) ? d.u : ''; const code = makeCode(+d.t, +d.n, !!d.kbat, d.kind, u); if (startTest(code, !!d.timer)) go('#/ujian/jalan'); }
    if (f.id === 'codeForm') { if (startTest(d.code, !!d.timer)) go('#/ujian/jalan'); }
    if (f.id === 'profForm' && (S.p.kind === 'parent' || ROLE() === 'teacher')) {
      S.p.name = d.name.trim() || S.p.name; if (d.dob) S.p.dob = d.dob; S.p.job = (d.job || '').trim(); S.p.tahunAuto = false; S.p.tahun = +d.tahun || S.p.tahun || 3;
      if (d.who) { S.p.who = d.who; setWho(d.who); }
      S.p.sound = !!d.sound; if (window.SFX) { SFX.enabled = !!d.sound; SFX.music = !!d.music; }
      Store.put(S.p); toast(L('✅ Disimpan', '✅ Saved')); render(); return;
    }
    if (f.id === 'profForm') { S.p.name = d.name.trim() || S.p.name; if (d.dob) S.p.dob = d.dob; if (d.tahun === 'auto') { S.p.tahunAuto = true; syncTahun(S.p); } else { S.p.tahunAuto = false; S.p.tahun = +d.tahun; } S.p.sound = !!d.sound; if (window.SFX) { SFX.enabled = !!d.sound; SFX.music = !!d.music; } Store.put(S.p); window.setLang(d.lang); toast(L('✅ Disimpan', '✅ Saved')); render(); }
    if (f.id === 'wsForm') {
      const t = +d.t, ids = new FormData(f).getAll('u');
      if (!ids.length) { toast(L('Pilih sekurang-kurangnya satu topik.', 'Choose at least one topic.')); return; }
      let code = (d.code || '').trim().toUpperCase();
      if (code && !parseCode(code)) { toast(L('Kod set tidak sah.', 'Invalid set code.')); return; }
      const given = !!code;
      if (!code) code = makeCode(t, +d.n, !!d.kbat, d.kind);
      const g = genTest(code, given ? null : ids);
      printQuestions(d.fmt === 'test' ? L('Kertas Ujian', 'Test Paper') : L('Lembaran Kerja', 'Worksheet'), g.t, g.qs, { key: !!d.key, code, fmt: d.fmt });
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'dobIn') {
      const v = e.target.value, box = $('#tahunDetect'); if (!box) return;
      if (!/^\d{4}/.test(v)) { box.textContent = ''; return; }
      const age = ageThisYear(v), t = tahunFromDob(v);
      box.innerHTML = age < 7 ? L(`🧒 Umur ${age} tahun ini — prasekolah. Akan bermula di <b>Tahun 1</b>.`, `🧒 Age ${age} this year — preschool. Will start at <b>Year 1</b>.`) : age > 12 ? L(`🎓 Umur ${age} tahun ini — akan guna <b>Tahun 6</b> (ulang kaji).`, `🎓 Age ${age} this year — will use <b>Year 6</b> (revision).`) : L(`✅ Umur ${age} tahun ini → <b>Tahun ${t}</b>`, `✅ Age ${age} this year → <b>Year ${t}</b>`);
    } if (e.target.closest('#testSubj')) { saveSubj(); const dots = document.querySelectorAll('.dot'); const Tt = S.test; if (dots[Tt.i]) dots[Tt.i].classList.toggle('ans', !!Tt.picks[Tt.i]); } });

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'lang') { switchLang(b.dataset.l); return; }
    if (a === 'pick') {
      const s = S.session; if (s.picks[s.i] !== undefined) return;
      const i = +b.dataset.i; s.picks[s.i] = i;
      const ok = isRight(s.qs[s.i], i); if (ok) s.correct++;
      beep(ok); rerenderKeepScroll();
      const fb = $('.feedback'); fb && fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (a === 'next') { const s = S.session; s.i++; if (s.i >= s.qs.length) { recordPractice(); if (pct(s.correct, s.qs.length) >= 80) confetti(); } render(); }
    if (a === 'again') { const s = S.session; const subj = b.dataset.subj ? b.dataset.subj === '1' : s.subj; const href = practiceHref(s, subj); S.navFresh = true; if (location.hash === href) render(); else go(href); }
    if (a === 'tpick') { const Tt = S.test; Tt.picks[Tt.i] = +b.dataset.i; if (Tt.i < Tt.n - 1) { setTimeout(() => { if (Tt.done) return; Tt.i++; render(); startTimer(); }, 220); } rerenderKeepScroll(); startTimer(); }
    if (a === 'tnext') { saveSubj(); S.test.i = Math.min(S.test.n - 1, S.test.i + 1); render(); startTimer(); }
    if (a === 'tprev') { saveSubj(); S.test.i = Math.max(0, S.test.i - 1); render(); startTimer(); }
    if (a === 'goto') { saveSubj(); S.test.i = +b.dataset.i; render(); startTimer(); }
    if (a === 'tsubmit') submitTest(false);
    if (a === 'print-notes') printNotes(+b.dataset.t, [b.dataset.id]);
    if (a === 'print-allnotes') printNotes(+b.dataset.t, C[+b.dataset.t].units.map((u) => u.id));
    if (a === 'print-ws') { const t = +b.dataset.t, code = makeCode(t, 20, true, 'C'); const g = genTest(code, [b.dataset.id]); printQuestions(`${L('Lembaran Kerja', 'Worksheet')}: ${unitOf(t, b.dataset.id).title}`, t, g.qs, { code }); }
    if (a === 'print-kbat') { const t = +b.dataset.t; const code = makeCode(t, 10, true, 'S'); const g = genTest(code, ['kbat']); printQuestions(L('Set Soalan KBAT', 'HOTS Question Set'), t, g.qs, { code, fmt: 'test' }); }
    if (a === 'print-session') { const s = S.session; printQuestions(`${L('Latihan', 'Practice')}: ${unitOf(s.t, s.id).title}`, s.t, s.qs, {}); }
    if (a === 'print-test-result') { const Tt = S.test; printQuestions(L('Kertas Ujian', 'Test Paper'), Tt.t, Tt.qs, { code: Tt.code, fmt: 'test' }); }
    if (a === 'print-report') printReport();
    if (a === 'review-test') {
      const x = S.p.tests.find((y) => y.id === b.dataset.id); if (!x) return;
      const g = genTest(x.code); if (!g) return;
      S.test = { ...g, picks: x.picks || [], i: 0, start: x.date - x.dur * 1000, done: true, score: x.score, marks: x.marks ?? x.score, maxMarks: x.maxMarks || x.n, dur: x.dur, limit: 0 };
      go('#/ujian/hasil');
    }
    if (a === 'switch') { const p = Store.get(b.dataset.id); if (p) { S.p = syncTahun(p); S.navFresh = true; Store.put(p); go('#/'); render(); pullLatest(); } }
    if (a === 'snd' && window.SFX) { SFX.enabled = !SFX.enabled; b.textContent = SFX.enabled ? '🔊' : '🔇'; b.classList.toggle('on', SFX.enabled); if (SFX.enabled) { SFX.correct(); if (SFX.music) SFX.startMusic(); } }
    if (a === 'mus' && window.SFX) { SFX.music = !SFX.music; b.classList.toggle('on', SFX.music); if (SFX.music && SFX.enabled) SFX.startMusic(Math.floor(Math.random() * 3)); }
    if (a === 'print-cert') { printCert(+b.dataset.t); return; }
    if (a === 'stksnd') { STICKERS.sound(b.dataset.id, b.dataset.n); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); return; }
    if (a === 'delkid' && !(await needPin())) return;
    if (a === 'delkid') {
      const k = (S.kids || []).find((x) => x.id === b.dataset.id); if (!k) return;
      if (await deleteKidWithPassword(k)) { S.kids = S.kids.filter((x) => x.id !== k.id); render(); }
      return;
    }
    if (a === 'del-pupil' && S.p && S.p.owner) {
      const pp = S.p;
      if (await deleteKidWithPassword(pp)) { S.p = null; S.session = null; S.test = null; openChildren(); }
      return;
    }
    if (a === 'del-pupil') {
      const pp = S.p;
      if (!(await ask(L(`Padam <b>${esc(pp.name)}</b> dan semua kemajuan, ujian dan pelekatnya? Tindakan ini tidak boleh dibatalkan.`, `Delete <b>${esc(pp.name)}</b> and all their progress, tests and stickers? This cannot be undone.`), L('Padam', 'Delete')))) return;
      try { if (pp.owner) await Sync.removeProfile(pp.id); } catch (err) { toast('⚠️ ' + esc(err.message)); return; }
      Store.remove(pp.id); S.p = null; S.session = null; S.test = null;
      toast(L('Profil dipadam.', 'Profile deleted.'));
      if (pp.owner && Sync.user) openChildren(); else { go('#/'); render(); }
      return;
    }
    if (a === 'del-account') {
      const pw = await askPassword(L(`Padam akaun <b>${esc(Sync.user ? Sync.shownLogin() : '')}</b> dan <b>semua</b> data anak di awan? Masukkan kata laluan untuk sahkan.`, `Delete the account <b>${esc(Sync.user ? Sync.shownLogin() : '')}</b> and <b>all</b> children's data in the cloud? Enter your password to confirm.`));
      if (!pw) return;
      const uid = Sync.user && Sync.user.uid;
      try { await Sync.deleteAccount(pw); } catch (err) { toast('⚠️ ' + esc(err.message)); return; }
      Store.list().forEach((id) => { const q = Store.get(id); if (q && q.owner === uid) Store.remove(id); });
      S.p = null; S.kids = null; S.session = null; S.test = null; S.loginTab = 'masuk';
      go('#/'); render(); toast(L('Akaun dan semua data telah dipadam.', 'The account and all its data have been deleted.'));
      return;
    }
    if (a === 'atab') { e.preventDefault(); S.loginTab = b.dataset.t; S.forgotSent = null; render(); return; }
    if (a === 'forgot') { e.preventDefault(); S.forgotEmail = ($('#signinForm') && $('#signinForm').email.value.trim()) || S.forgotEmail || ''; S.forgotSent = null; S.loginTab = 'lupa'; render(); const i = $('#forgotForm input[name=email]'); if (i) i.focus(); return; }
    if (a === 'forgot-resend') { if (S.forgotSent) { b.disabled = true; await sendForgot(S.forgotSent); toast(L('📧 Pautan dihantar semula', '📧 Link sent again')); } return; }
    if (a === 'teachme') { // the teacher's own player profile (name from the account; adult details in Profil)
      b.disabled = true; const p = newProfile((Sync.acct && Sync.acct.name) || L('Cikgu', 'Teacher'), '', 4, false); p.owner = Sync.user.uid; p.kind = 'teacher';
      try { await Sync.addProfile(p); } catch (e2) { toast('⚠️ ' + esc(e2.message)); b.disabled = false; return; }
      S.p = syncTahun(p); S.navFresh = true; Store.put(p); S.kids = null; go('#/profil'); render(); toast(`${L('Selamat datang', 'Welcome')}, ${esc(p.name)}! 🎉`); return;
    }
    if (a === 'pickkid') { const k = (S.kids || []).find((x) => x.id === b.dataset.id); if (k) { S.parentOk = false; S.p = k; S.navFresh = true; Store.put(k); go(takeAfter() || '#/'); render(); } return; }
    if (a === 'kids') { if (S.p && S.p.kind !== 'parent' && !(await needPin())) return; openChildren(); return; }
    if (a === 'upgrade') { S.upgrade = S.p.id; S.loginTab = 'daftar'; S.p = null; Store.clearCurrent(); go('#/'); render(); return; }
    if (a === 'copycode') { const c = S.p.id; try { await navigator.clipboard.writeText(c); toast(L('📋 Kod Sync disalin', '📋 Sync Code copied')); } catch { toast(c); } }
    if (a === 'logout' && S.p && S.p.owner && !(await needPin())) return;
    if (a === 'logout') { if (S.p && S.p.owner || (!S.p && Sync.user)) { try { await Sync.signOut(); } catch { /* */ } } S.parentOk = false; S.kids = null; S.p = null; S.session = null; S.test = null; S.cls = null; S.adm = null; S.clsErr = null; Store.clearCurrent(); go('#/'); render(); if (Sync.enabled) Sync.pilotInfo().then((x) => { S.pilot = x; if (!S.p) rerenderKeepScroll(); }); }
    if (a === 'reset-data' && !(await needPin())) return;
    if (a === 'reset-data') { if (await ask(L(`Padam semua kemajuan untuk ${esc(S.p.name)}? Tindakan ini tidak boleh dibatalkan.`, `Erase all progress for ${esc(S.p.name)}? This cannot be undone.`), L('Padam', 'Erase'))) { const p = { ...newProfile(S.p.name, S.p.dob, S.p.tahun, S.p.tahunAuto !== false), id: S.p.id, owner: S.p.owner, streak: { last: today(), count: 0 } }; /* keep today so no new daily gift */ S.p = p; Store.put(p); toast(L('Kemajuan dipadam.', 'Progress erased.')); render(); } }
    if (a === 'export' && window.AndroidBridge) { const ok = window.AndroidBridge.saveText(`matemagik-${String(S.p.name).replace(/[^a-z0-9]/gi, '_')}-${S.p.id}.json`, JSON.stringify(S.p, null, 1)); if (!ok) toast(L('⚠️ Gagal menyimpan fail.', '⚠️ Could not save the file.')); return; }
    if (a === 'export') { const blob = new Blob([JSON.stringify(S.p, null, 1)], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `matemagik-${String(S.p.name).replace(/[^a-z0-9]/gi, '_')}-${S.p.id}.json`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
    if (a === 'install') { openInstall(); return; }
    if (a === 'feedback') { openFeedback(); return; }
    if (a === 'lite') { const on = b.checked; document.documentElement.classList.toggle('lite', on); try { localStorage.setItem('mm_lite', on ? '1' : '0'); } catch (e) { /* */ } toast(on ? L('⚡ Mod Lancar dihidupkan', '⚡ Smooth mode on') : L('✨ Mod penuh', '✨ Full effects')); return; }
    if (a === 'avatar') { openAvatar(); return; }
    if (a === 'avmode') { S.avD.mode = b.dataset.m; rerenderKeepScroll(); return; }
    if (a === 'avpart') { S.avD.c[b.dataset.k] = +b.dataset.v; window.SFX && SFX.pop && SFX.pop(); rerenderKeepScroll(); return; }
    if (a === 'avblush') { S.avD.c.blush = b.checked ? 1 : 0; rerenderKeepScroll(); return; }
    if (a === 'avemoji') { S.avD.e = b.dataset.e; window.SFX && SFX.pop && SFX.pop(); rerenderKeepScroll(); return; }
    if (a === 'avbg') { S.avD.bg = b.dataset.bg; rerenderKeepScroll(); return; }
    if (a === 'avframe') { S.avD.frame = b.dataset.f; rerenderKeepScroll(); return; }
    if (a === 'avrand') { const A = AVATAR, lv = level(S.p.xp || 0), r = (n) => Math.floor(Math.random() * n), pick = (k, n) => { let v; do { v = r(n); } while (A.PART_LOCK[`${k}:${v}`] > lv); return v; };
      S.avD.c = { skin: r(A.SKIN.length), hair: pick('hair', A.PARTS.hair.length), hairC: r(A.HAIRC.length), eyes: pick('eyes', A.PARTS.eyes.length), mouth: r(A.PARTS.mouth.length), outfit: pick('outfit', A.PARTS.outfit.length), outC: r(A.OUTC.length), acc: pick('acc', A.PARTS.acc.length), bg: r(A.BG.length), blush: r(2) }; window.SFX && SFX.flip && SFX.flip(); rerenderKeepScroll(); return; }
    if (a === 'avsave') { const D = S.avD; S.p.avatar = D.mode === 'chibi' ? { chibi: { ...D.c }, bg: 'transparent' } : { e: D.e, bg: D.bg }; S.p.frame = PREM() ? D.frame : (S.p.frame || ''); Store.put(S.p); confetti(); toast('✨ ' + L('Gambar profil disimpan!', 'Profile picture saved!')); go('#/profil'); return; }
    if (a === 'clscred') { e.preventDefault(); const c = await Sync.classCreds(b.dataset.id), inf = ((S.cls && S.cls.info) || {})[b.dataset.id] || {}; S.cred = c ? { ...c, uid: b.dataset.id, mine: true, name: c.name || inf.name } : { id: inf.lid, pw: '', name: inf.name }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'famadd') { S.addHow = 'id'; S.addOpen = true; render(); const x = $('#idKidForm'); if (x) { x.scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => x.name.focus(), 400); } return; }
    if (a === 'who') { setWho(b.dataset.w); rerenderKeepScroll(); toast((b.dataset.w === 'ayah' ? '👨 ' : '👩 ') + whoName(b.dataset.w)); return; }
    if (a === 'famco') { S.coOpen = !S.coOpen; render(); const x = $('.cobox'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (a === 'coaccept' || a === 'codecline') { try { if (a === 'coaccept') await Sync.coAccept(b.dataset.id); else await Sync.coDecline(b.dataset.id); toast(a === 'coaccept' ? '👨‍👩 ' + L('Disambung! Papan keluarga kini kelihatan.', 'Linked! The family board is now shown.') : L('Ditolak.', 'Declined.')); await loadFamily(); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'coleave') { e.preventDefault(); if (!(await ask(L('Keluar daripada keluarga ini?', 'Leave this family?'), L('Keluar', 'Leave')))) return; await Sync.coLeave(b.dataset.id).catch((x) => toast('⚠️ ' + esc(x.message))); await loadFamily(); render(); return; }
    if (a === 'corm' || a === 'cocancel') { if (!(await needPin())) return; try { if (a === 'corm') await Sync.coRemove(b.dataset.id); else await Sync.coCancel(b.dataset.em); await loadFamily(); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'helpok') { await Sync.clearIdHelp(b.dataset.lid); S.idHelp = (S.idHelp || []).filter((h) => h.id !== b.dataset.lid); rerenderKeepScroll(); return; }
    if (a === 'kidpw') {
      if (!(await needPin())) return;
      const uid = b.dataset.id, teacher = ROLE() === 'teacher', ref = teacher ? Sync.clsRef().collection('creds').doc(uid) : Sync.famRef().collection('creds').doc(uid);
      const who = (S.cred && S.cred.uid === uid && S.cred.name) || ((S.idHelp || []).find((h) => h.uid === uid) || {}).name || '';
      const np = await askKidPassword(who); if (!np) return;
      b.disabled = true;
      try { await Sync.setKidPassword(ref, np); const c = (await ref.get()).data(); S.cred = { ...c, uid, mine: true }; S.idHelp = (S.idHelp || []).filter((h) => h.uid !== uid); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast('✅ ' + L('Kata laluan ditukar', 'Password changed')); }
      catch (e2) { toast('⚠️ ' + esc(e2.message)); b.disabled = false; }
      return;
    }
    if (a === 'mkparent') { if (!(await needPin())) return; S.p.kind = 'parent'; S.p.who = b.dataset.w; S.p.tahunAuto = false; setWho(b.dataset.w); Store.put(S.p); toast((b.dataset.w === 'ayah' ? '👨 ' : '👩 ') + L('Kini profil ' + whoName(b.dataset.w), 'Now the ' + whoName(b.dataset.w) + ' profile')); render(); return; }
    if (a === 'kidtoid') { if (!(await needPin())) return; S.conv = b.dataset.id; S.cred = null; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'convclose') { S.conv = null; rerenderKeepScroll(); return; }
    if (a === 'playas') {
      const w = b.dataset.w; setWho(w);
      let pp = (S.kids || []).find((x) => x.kind === 'parent' && x.who === w);
      if (!pp) {
        const kidT = ((S.kids || []).find((x) => x.kind !== 'parent') || Object.values(S.famMem || {}).find((m) => m && m.tahun) || {}).tahun || 3;
        pp = newProfile(whoName(w), '', +kidT, false); pp.kind = 'parent'; pp.who = w; pp.owner = Sync.user.uid;
        try { await Sync.addProfile(pp); } catch (e2) { toast('⚠️ ' + esc(e2.message)); return; }
        S.kids = [...(S.kids || []), pp];
      }
      S.p = syncTahun(pp); S.navFresh = true; Store.put(pp); go('#/'); render(); toast(`${w === 'ayah' ? '👨' : '👩'} ${L('Selamat bermain', 'Have fun')}, ${esc(pp.name)}!`);
      return;
    }
    if (a === 'pprint') { window.print(); return; }
    if (a === 'pcsv') { pantauCsv(); return; }
    if (a === 'preload') { S.pantauAt = 0; render(); return; }
    if (a === 'famtaskdel') { if (!(await needPin())) return; if (!(await ask(L('Padam kerja rumah ini?', 'Delete this homework?'), L('Padam', 'Delete')))) return; try { await Sync.familySaveTasks(pantauTasks().filter((k) => k.id !== b.dataset.id)); await loadFamily(); rerenderKeepScroll(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'credclose') { S.cred = null; rerenderKeepScroll(); return; }
    if (a === 'credcopy') { try { await navigator.clipboard.writeText(b.dataset.t); toast('📋 ' + L('Disalin', 'Copied')); } catch (e2) { toast(L('Tidak dapat salin — sila tulis.', 'Could not copy — please write it down.')); } return; }
    if (a === 'famcred') { if (!(await needPin())) return; const id = b.dataset.id, cf = (S.coFams || []).find((f) => (f.students || []).includes(id)), mine = !cf; const c = await Sync.familyCreds(id, cf && cf.id), m = (cf ? cf.mem : S.famMem || {})[id] || {}; S.cred = c ? { ...c, uid: id, mine, name: c.name || m.name } : { id: m.lid, pw: '', name: m.name }; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (a === 'addhow') { S.addHow = b.dataset.h; S.addOpen = true; rerenderKeepScroll(); return; }
    if (a === 'famcancel' && !(await needPin())) return;
    if (a === 'bgblock') {
      const kind = b.dataset.k, on = b.dataset.on !== '1';
      try { await Sync.setBgBlock(kind, on); if (kind === 'class' && S.cls) S.cls.noBlackgate = on; if (kind === 'fam') { S.fam = { ...(S.fam || {}), noBlackgate: on }; } toast(on ? '🔒 ' + L('Blackgate disekat.', 'Blackgate blocked.') : '✅ ' + L('Blackgate dibenarkan.', 'Blackgate allowed.')); rerenderKeepScroll(); }
      catch (e) { toast('⚠️ ' + e.message); }
      return;
    }
    if (a === 'bghost') {
      const kind = b.dataset.k, id = b.dataset.id, block = b.dataset.on !== '1', x = kind === 'class' ? S.cls : S.fam;
      try { await Sync.setBgHost(kind, id, block); if (x) x.noBgHost = block ? [...new Set([...(x.noBgHost || []), id])] : (x.noBgHost || []).filter((u) => u !== id); S.bgHostOpen = true; toast(block ? '🔒 ' + L('Tidak boleh jadi Moderator Blackgate.', 'Can\'t host Blackgate.') : '✅ ' + L('Boleh jadi Moderator Blackgate.', 'Can host Blackgate.')); rerenderKeepScroll(); }
      catch (e) { toast('⚠️ ' + e.message); }
      return;
    }
    if (a === 'famcancel') { try { await Sync.familyCancel(b.dataset.em); await loadFamily(); toast(L('Jemputan dibatalkan.', 'Invite cancelled.')); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'famrm' && !(await needPin())) return;
    if (a === 'famrm') { const m = (S.famMem || {})[b.dataset.id] || {}; if (!(await ask(L(`Putuskan sambungan dengan akaun <b>${esc(m.name || '')}</b>? Akaun & kemajuan anak tidak dipadam.`, `Unlink <b>${esc(m.name || '')}</b>'s account? Your child's account and progress are not deleted.`), L('Putuskan', 'Unlink')))) return; try { await Sync.familyRemove(b.dataset.id); await loadFamily(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'famview') { const m = (S.famMem || {})[b.dataset.id] || {}, U = m.units || {};
      const rows = Object.entries(U).map(([k, u]) => { const i0 = k.indexOf('-'), t = +k.slice(0, i0), id = k.slice(i0 + 1); const un = unitOf(t || m.tahun, id); return `<tr><td>${un ? un.icon + ' ' + esc(un.title) : esc(k)}</td><td>${u.b || 0}%</td><td>${u.n || 0}</td></tr>`; }).join('');
      const d = document.createElement('div'); d.className = 'gover modal'; d.innerHTML = `<div class="gover-c famdetail"><div class="center">${avHtml({ id: b.dataset.id, avatar: m.av, frameShow: m.fr }, 'xl', true)}<h3>${esc(m.name || '')}</h3><p class="fine">${m.tahun ? T(m.tahun) + ' · ' : ''}⭐ ${m.xp || 0} XP · ${L('Aktif', 'Active')}: ${agoTxt(m.updatedAt)}</p></div>
        ${rows ? `<table class="ntable"><tr><th>${L('Topik', 'Topic')}</th><th>${L('Terbaik', 'Best')}</th><th>${L('Set', 'Sets')}</th></tr>${rows}</table>` : `<p class="fine center">${L('Belum ada latihan direkodkan.', 'No practice recorded yet.')}</p>`}
        ${m.tests && m.tests.length ? `<p><b>📝 ${L('Ujian terkini', 'Recent tests')}:</b> ${m.tests.slice(0, 6).map((t) => t.s + '%').join(' · ')}</p>` : ''}
        <div class="actions-row center"><button class="btn" data-n>${L('Tutup', 'Close')}</button></div></div>`;
      document.body.appendChild(d); d.querySelector('[data-n]').onclick = () => d.remove(); d.onclick = (ev) => { if (ev.target === d) d.remove(); }; return; }
    if (a === 'stopprem' || a === 'stopundo') { if (await needPin()) await stopPremium(b, a === 'stopprem'); return; }
    if (a === 'clsyes' || a === 'clsno') { b.disabled = true; try { await Sync.answerClass(b.dataset.id, a === 'clsyes'); cachePlan(); if (S.p && a === 'clsyes') Sync.pushSummary(S.p, true); toast(a === 'clsyes' ? '🏫 ' + L('Anda kini dalam kelas ini.', 'You are now in this class.') : L('Ditolak.', 'Declined.')); render(); } catch (e2) { b.disabled = false; toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'famyes') { try { await Sync.acceptInvite(b.dataset.id); cachePlan(); S.invites = await Sync.myInvites(); if (S.p) Sync.pushSummary(S.p); confetti(); toast('👪 ' + L('Akaun disambung dengan ibu bapa!', 'Account linked with your parent!')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'famno') { try { await Sync.declineInvite(b.dataset.id); S.invites = await Sync.myInvites(); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'famleave') { if (!(await ask(L('Putuskan sambungan dengan ibu bapa? Mereka tidak lagi melihat kemajuan anda.', 'Unlink from your parent? They will no longer see your progress.'), L('Putuskan', 'Unlink')))) return; try { await Sync.leaveFamily(b.dataset.id); cachePlan(); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'pinset') {
      if (pinOn() && !(await needPin(true))) return;
      const v1 = await pinPad(L('PIN baharu (4 digit)', 'New PIN (4 digits)') + (pinOn() ? `<br><small>${L('Tekan ✖ untuk buang PIN', 'Tap ✖ to remove the PIN')}</small>` : '')); 
      if (v1 == null) { if (pinOn() && await ask(L('Buang kunci PIN?', 'Remove the PIN lock?'), L('Buang', 'Remove'))) { await Sync.setPin(null); toast(L('PIN dibuang.', 'PIN removed.')); render(); } return; }
      const v2 = await pinPad(L('Taip sekali lagi', 'Type it again')); if (v2 !== v1) { toast(L('PIN tidak sama. Cuba lagi.', 'PINs do not match. Try again.')); return; }
      try { await Sync.setPin(await pinHash(v1)); toast('🔒 ' + L('Kunci anak diaktifkan.', 'Child lock is on.')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return;
    }
    if (a === 'taskgo') { if (startTest(b.dataset.code, false)) go('#/ujian/jalan'); return; }
    if (a === 'taskdel') { if (!(await ask(L('Padam tugasan ini?', 'Delete this homework?'), L('Padam', 'Delete')))) return; S.cls.tasks = (S.cls.tasks || []).filter((k) => k.id !== b.dataset.id); try { await Sync.saveClass(S.cls); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'taskprint') { if (!PREM()) { go('#/premium?f=print'); return; } const g = genTest(b.dataset.code); if (g) printQuestions(L('Tugasan', 'Homework'), g.t, g.qs, { key: true, code: b.dataset.code, fmt: 'test' }); return; }
    if (a === 'pickpkg') { S.pkg = b.value; rerenderKeepScroll(); return; }
    if (a === 'pickapp') { S.pkgApps = b.value; rerenderKeepScroll(); return; }
    if (a === 'joinapp') { try { await Sync.registerApp(); cachePlan(); toast('✅ ' + L('Didaftarkan untuk MateMagik Tahun 1–6', 'Signed up for MateMagik Year 1–6')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'signrole') { const f = $('#signupForm'), keep = f ? { email: f.email.value, pw: f.pw.value, pw2: f.pw2.value } : null; S.signRole = b.value; render(); const g = $('#signupForm'); if (g && keep) { g.email.value = keep.email; g.pw.value = keep.pw; g.pw2.value = keep.pw2; } return; }
    if (a === 'clscopy') { try { await navigator.clipboard.writeText(S.cls.code); toast(L('📋 Kod disalin', '📋 Code copied')); } catch { toast(S.cls.code); } return; }
    if (a === 'clsnewcode') { if (!(await ask(L('Buat kod kelas baharu? Kod lama tidak boleh digunakan lagi.', 'Make a new class code? The old code will stop working.')))) return; const old = S.cls.code; S.cls.code = newCode(); try { await Sync.saveClass(S.cls); await Sync.db.collection('classCodes').doc(old).delete().catch(() => {}); render(); } catch (e2) { S.cls.code = old; toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'clsok') { const r = (S.clsReq || []).find((x) => x.id === b.dataset.id); if (!r) return; if (S.cls.students.length >= 30) { toast(L('Kelas sudah penuh (30 murid).', 'The class is full (30 students).')); return; } S.cls.students = [...new Set([...S.cls.students, r.id])]; S.cls.info = { ...(S.cls.info || {}), [r.id]: { name: r.name || '', email: r.email || '' } }; try { await Sync.saveClass(S.cls); await Sync.dropRequest(r.id); S.clsReq = S.clsReq.filter((x) => x.id !== r.id); toast(L(`✅ ${esc(r.name || r.email)} diterima`, `✅ ${esc(r.name || r.email)} accepted`)); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'clsno') { await Sync.dropRequest(b.dataset.id); S.clsReq = (S.clsReq || []).filter((x) => x.id !== b.dataset.id); render(); return; }
    if (a === 'clsrm') { const sid = b.dataset.id, nm = (((S.clsMembers || {})[sid] || {}).name) || ((S.cls.info || {})[sid] || {}).name || ''; if (!(await ask(L(`Keluarkan <b>${esc(nm)}</b> daripada kelas? Murid akan kehilangan Premium daripada kelas ini (kemajuannya tidak dipadam).`, `Remove <b>${esc(nm)}</b> from the class? The student loses Premium from this class (their progress is not deleted).`), L('Keluarkan', 'Remove')))) return; S.cls.students = S.cls.students.filter((x) => x !== sid); const inf = { ...(S.cls.info || {}) }; delete inf[sid]; S.cls.info = inf; try { await Sync.saveClass(S.cls); await Sync.dropMember(sid); toast(L('Murid dikeluarkan.', 'Student removed.')); render(); } catch (e2) { toast('⚠️ ' + esc(e2.message)); } return; }
    if (a === 'clsreload') { e.preventDefault(); S.cls = null; S.clsErr = null; render(); return; }
    if (a === 'kidnext' || a === 'kidprev' || a === 'kidgo') { if (!S.kid) return; S.kid.i = a === 'kidgo' ? +b.dataset.i : S.kid.i + (a === 'kidnext' ? 1 : -1); S.kid.pick = null; if (speechOK()) speechSynthesis.cancel(); if (window.SFX) SFX.flip(); rerenderKeepScroll(); const el = $('#kidTop'); if (el && el.getBoundingClientRect().top < 60) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (a === 'kidsay') { const x = KIDS(+S.kid.key.split('-')[0], S.kid.key.split('-').slice(1).join('-'))[S.kid.i]; if (!x) return; speak(x.say + (x.try ? ' ' + x.try.q : '')); return; }
    if (a === 'kidpick') { const [tt, uid] = [+S.kid.key.split('-')[0], S.kid.key.split('-').slice(1).join('-')]; const x = KIDS(tt, uid)[S.kid.i]; if (!x || !x.try) return; S.kid.pick = +b.dataset.i; const ok = S.kid.pick === x.try.a; beep(ok); if (ok) { S.p.lessons = S.p.lessons || {}; if (!S.p.lessons[S.kid.key]) { S.p.lessons[S.kid.key] = Date.now(); S.p.xp += 15; Store.put(S.p); confetti(); } } rerenderKeepScroll(); return; }
    if (a === 'sfreveal') { b.classList.toggle('hide'); if (window.SFX) SFX.pop(); return; }
    if (a === 'sfagain') { S.sfQuiz = null; render(); return; }
    if (a === 'sfcell') { const r = +b.dataset.r, c = +b.dataset.c; $$('#sfGrid td.sel, #sfGrid td.hl').forEach((x) => x.classList.remove('sel', 'hl')); $$('#sfGrid td').forEach((x) => { if (+x.dataset.r === r && +x.dataset.c <= c || +x.dataset.c === c && +x.dataset.r <= r) x.classList.add('hl'); }); b.classList.add('sel'); const pk = $('#sfPick'); if (pk) pk.innerHTML = `${r} × ${c} = <b>${r * c}</b>`; if (window.SFX) SFX.pop(); return; }
    if (a === 'print-sifir') { printSifir(); return; }
    if (a === 'jump') { e.preventDefault(); const el = document.getElementById(b.dataset.to); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); $$('#utabs a').forEach((x) => x.classList.toggle('on', x === b)); } return; }
    if (a === 'newex') { const key = `${b.dataset.t}-${b.dataset.id}|${window.LANG()}`; S.examples[key] = makeExamples(+b.dataset.t, b.dataset.id); const y = window.scrollY; render(); const el = document.getElementById('exTop'); if (el) { window.scrollTo(0, y); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('ex-new'); } return; }
    if (a === 'chkupd') { checkUpdate(true); if (S.checkSite) { try { sessionStorage.removeItem('mm_vr'); } catch (e) { /* */ } S.checkSite(); } return; }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'importFile') {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(async (txt) => {
        const d = JSON.parse(txt);
        if (!(d.id || d.email) || !d.units) throw new Error(L('Fail bukan sandaran MateMagik.', 'This is not a MateMagik backup file.'));
        if (!d.id) { d.id = newId(); delete d.email; }
        if (S.p && d.id !== S.p.id && !(await ask(L(`Sandaran ini milik ${esc(d.name)}. Tukar ke profil itu?`, `This backup belongs to ${esc(d.name)}. Switch to that profile?`)))) return;
        S.p = syncTahun(Sync.merge(Store.get(d.id), d)); S.navFresh = true; Store.put(S.p); toast(L('✅ Sandaran dipulihkan', '✅ Backup restored')); go('#/'); render();
      }).catch((err) => toast('⚠️ ' + esc(err.message)));
    }
  });

  document.addEventListener('keydown', (e) => {
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    const k = e.key.toUpperCase(), idx = 'ABCD'.indexOf(k) >= 0 ? 'ABCD'.indexOf(k) : '1234'.indexOf(k);
    if (idx >= 0 && !$('#gameArea')) { const btn = document.querySelectorAll('.choice')[idx]; btn && !btn.disabled && btn.click(); }
    if (e.key === 'Enter') { const n = $('[data-act="next"]'); n && n.click(); }
  });

  // smooth page change: a soft cross-fade (View Transitions where the browser has them, a light fade otherwise)
  const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('lite');
  function smoothNav(fn) {
    if (calmMotion()) return fn();
    if (document.startViewTransition) { try { document.startViewTransition(fn); return; } catch (e) { /* fall through */ } }
    fn(); const a = document.getElementById('app'); if (a) { a.classList.remove('pg-in'); void a.offsetWidth; a.classList.add('pg-in'); }
  }
  window.addEventListener('hashchange', () => smoothNav(() => { S.navFresh = true; render(); }));
  // highlight the topic-page tab for the section on screen
  let spyT = 0;
  window.addEventListener('scroll', () => { if (spyT) return; spyT = requestAnimationFrame(() => { spyT = 0; const tabs = $$('#utabs a[data-to]'); if (!tabs.length) return; let on = tabs[0]; tabs.forEach((a) => { const el = document.getElementById(a.dataset.to); if (el && el.getBoundingClientRect().top < 160) on = a; }); tabs.forEach((a) => a.classList.toggle('on', a === on)); }); }, { passive: true });
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.deferredInstall = e; if (S.p) rerenderKeepScroll(); });
  window.addEventListener('afterprint', () => document.body.classList.remove('printing'));

  // ---------------- boot ----------------
  async function pullLatest() {
    if (!Sync.enabled || !S.p || !S.p.owner) return;
    try {
      await Sync.init();
      if (!Sync.user || Sync.user.uid !== S.p.owner) { S.p = null; Store.clearCurrent(); render(); return; } // signed out elsewhere
      const before = JSON.stringify(Sync.plan), pulled = Sync.pull(S.p.id), opened = S.openedFor !== Sync.user.uid; pulled.catch(() => {}); // progress is fetched while the account is checked
      S.openedFor = Sync.user.uid;
      if (!Sync.acct || Sync.acct.cached) await Sync.ensureAccount({ profiles: [S.p.id] }); else { await Sync.loadClasses(); Sync.computePlan(); } loadFamily();
      cachePlan(); if (JSON.stringify(Sync.plan) !== before || (opened && /^(#\/?|#\/live.*)?$/.test(location.hash))) rerenderKeepScroll(); // the online buttons (Blackgate…) appear as soon as the account is known
      const r = await pulled; if (r) { S.p = syncTahun(Sync.merge(S.p, r)); Store.put(S.p); rerenderKeepScroll(); } else Sync.push(S.p);
    } catch (e) { console.warn('Sync failed (offline?)', e); }
  }
  async function boot() {
    Store.migrate();
    const cur = Store.current();
    if (cur) S.p = Store.get(cur);
    if (S.p && S.p.owner) restorePlan(S.p.owner);
    if (S.p) { S.p.units = S.p.units || {}; S.p.tests = S.p.tests || []; S.p.streak = S.p.streak || { last: '', count: 0 }; S.p.games = S.p.games || {}; S.p.stickers = S.p.stickers || {}; S.p.certs = S.p.certs || {}; syncTahun(S.p); }
    render();
    if (Sync.enabled) {
      if (S.p && S.p.owner) pullLatest();
      else if (!S.p) Sync.init().then(() => { if (Sync.user && !S.p) afterSignIn(); else Sync.pilotInfo().then((x) => { S.pilot = x; if (!S.p) rerenderKeepScroll(); }); }).catch(() => {});
    }
    // refresh when the user comes back to this tab/app (progress made on another device appears)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullLatest(); });
    const Cap = window.Capacitor;
    if (window.AndroidBridge) document.documentElement.classList.add('native');
    if (Cap && Cap.isNativePlatform && Cap.isNativePlatform()) {
      const App = Cap.Plugins && Cap.Plugins.App;
      setTimeout(() => checkUpdate(false), 4000);
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(false); });
      if (App) App.addListener('backButton', ({ canGoBack }) => { if ($('.modal')) { $('.modal').remove(); UPD.modal = null; return; } if (location.hash && location.hash !== '#/' && canGoBack) history.back(); else App.exitApp(); });
    } else if (!window.AndroidBridge && 'serviceWorker' in navigator && location.protocol.startsWith('http')) { navigator.serviceWorker.register('sw.js').catch(() => {}); watchWebUpdate(); setTimeout(checkWebApk, 3000); }
  }
  try { watchVersion(); } catch (e) { /* */ }
  boot();
  window.MM = { S, genTest, parseCode, makeCode, checkAns, genOne, unitOf, math, esc, toast, ask, go, shell, confetti, render: (ke) => render(ke), save: (p) => Store.put(p) };
})();

/* Show/hide password: adds a 👁 button to every password box (sign in, sign up, delete account) */
(function () {
  function addEye(inp) {
    if (inp.dataset.eye) return;
    inp.dataset.eye = '1';
    const wrap = document.createElement('span');
    wrap.className = 'pwwrap';
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pweye';
    const setLbl = (shown) => { b.textContent = shown ? '🙈' : '👁'; b.setAttribute('aria-label', shown ? L('Sembunyi kata laluan', 'Hide password') : L('Tunjuk kata laluan', 'Show password')); b.title = b.getAttribute('aria-label'); };
    setLbl(false);
    b.addEventListener('click', (e) => { e.preventDefault(); const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; setLbl(show); inp.focus(); });
    wrap.appendChild(b);
  }
  const scan = (root) => (root.querySelectorAll ? root.querySelectorAll('input[type="password"]') : []).forEach(addEye);
  const start = () => { scan(document); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type="password"]')) addEye(n); scan(n); } }))).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

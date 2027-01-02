/* Cloud accounts (optional) — Firebase Authentication (email + password) + Firestore.
   - Account users: progress saved at users/{uid}/profiles/{profileId} and follows them to any device (Android app, website, other tabs).
   - Guests: no account, progress stays on the device (handled by app.js / localStorage).
   Active only when config.js has firebase.apiKey. */
(function () {
  const cfg = (window.MM_CONFIG && window.MM_CONFIG.firebase) || {};
  const VER = '10.12.2';
  const L = (a, b) => (window.L ? window.L(a, b) : a);
  const load = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = false; s.onload = res; s.onerror = () => rej(new Error(L('Tiada sambungan internet.', 'No internet connection.'))); document.head.appendChild(s); });
  // Records written by other accounts (pupils, parents, teachers, players): their text can never become page code.
  const SWAP = { '<': '‹', '>': '›', '"': '”' };
  const clean = (v) => (typeof v === 'string' ? v.replace(/[<>"]/g, (c) => SWAP[c]) : Array.isArray(v) ? v.map(clean) : v && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [clean(k), clean(x)])) : v);
  // Question text is HTML (fractions, pictures). In a room made by someone else, anything that could run code is taken out.
  const safeHtml = (h) => {
    const t = document.createElement('template'); t.innerHTML = h;
    t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,base,form,template,animate,set,animateMotion,animateTransform,noscript,noembed,noframes,xmp,plaintext,textarea,title,input,button,select,video,audio,annotation-xml,foreignObject').forEach((e) => e.remove());
    t.content.querySelectorAll('*').forEach((e) => [...e.attributes].forEach((a) => { const v = a.value.replace(/\s+/g, '').toLowerCase(); if (/^on/i.test(a.name) || a.name === 'srcdoc' || (/^(href|src|xlink:href|action|formaction)$/i.test(a.name) && !/^(#|data:image\/)/.test(v)) || (a.name === 'style' && /url\(|position:(fixed|sticky|absolute)|expression|@import|\\/.test(v))) e.removeAttribute(a.name); else if (/[<>]/.test(a.value)) a.value = a.value.replace(/[<>]/g, (c) => SWAP[c]); }));
    return t.innerHTML;
  };
  const tidy = (v) => (typeof v === 'string' ? (v.includes('<') ? safeHtml(v) : v) : Array.isArray(v) ? v.map(tidy) : v && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v);
  const timers = {};
  let initP = null;
  // Child login IDs: a parent-made account with no real e-mail. Firebase still needs an e-mail, so "aiman.t3" is stored as aiman.t3@murid.matemagik.app
  const ID_DOMAIN = 'murid.matemagik.app';
  const toLogin = (s) => { s = String(s || '').trim().toLowerCase(); return s.includes('@') ? s : s.replace(/\s+/g, '') + '@' + ID_DOMAIN; };
  const isIdEmail = (em) => String(em || '').toLowerCase().endsWith('@' + ID_DOMAIN);
  const ID_RE = /^[a-z0-9][a-z0-9._-]{3,19}$/;

  const ERR = {
    'auth/invalid-email': ['E-mel tidak sah.', 'Invalid email address.'],
    'auth/user-not-found': ['Akaun tidak dijumpai. Sila daftar dahulu.', 'No account found. Please sign up first.'],
    'auth/wrong-password': ['Kata laluan salah.', 'Wrong password.'],
    'auth/invalid-credential': ['E-mel / ID atau kata laluan salah.', 'Wrong email / ID or password.'],
    'auth/invalid-login-credentials': ['E-mel / ID atau kata laluan salah.', 'Wrong email / ID or password.'],
    'auth/email-already-in-use': ['E-mel ini sudah didaftarkan (mungkin dalam app MateMagik yang lain). Sila log masuk dengan kata laluan yang sama.', 'This email is already registered (maybe in the other MateMagik app). Please log in with the same password.'],
    'auth/weak-password': ['Kata laluan mesti sekurang-kurangnya 8 aksara.', 'Password must be at least 8 characters.'],
    'auth/too-many-requests': ['Terlalu banyak cubaan. Cuba lagi sebentar.', 'Too many attempts. Try again shortly.'],
    'auth/network-request-failed': ['Tiada sambungan internet.', 'No internet connection.'],
    'auth/operation-not-allowed': ['Log masuk e-mel belum dihidupkan dalam Firebase (Authentication → Sign-in method → Email/Password).', 'Email sign-in is not enabled in Firebase (Authentication → Sign-in method → Email/Password).'],
    'permission-denied': ['Akses ditolak — semak Rules Firestore.', 'Access denied — check the Firestore Rules.'],
  };
  const nice = (e) => { const m = ERR[e && e.code]; return new Error(m ? L(m[0], m[1]) : (e && e.message) || String(e)); };

  const PW_COMMON = new Set('password pass passw passwd passcode katalaluan kata laluan rahsia rahasia qwerty qwertyuiop qwert qwer asdf asdfgh asdfghjkl zxcvbnm zxcv abc abcd abcde abcdef abcdefg abcdefgh test tes testing ujian contoh admin administrator welcome letmein login masuk user hello iloveyou love sayang sayangku sayangkamu cinta cintaku malaysia malaysiaku kualalumpur matemagik mate magik magic belajar belajarmagik matematik math maths murid pelajar student cikgu guru teacher sekolah school anak ibu ayah mama papa mak abah allah bismillah alhamdulillah princess football superman batman minecraft roblox pokemon naruto google facebook kucing bluecat kucingbiru'.split(' '));
  const Sync = {
    enabled: !!cfg.apiKey,
    ready: false,
    clean, tidy,
    user: null,
    online: false,

    init() {
      if (!this.enabled) return Promise.resolve(false);
      if (initP) return initP;
      initP = (async () => {
        const base = `https://www.gstatic.com/firebasejs/${VER}`;
        await Promise.all(['app', 'auth', 'firestore'].map((x) => load(`${base}/firebase-${x}-compat.js`))); // downloaded together, run in this order
        firebase.initializeApp(cfg);
        this.auth = firebase.auth();
        this.db = firebase.firestore();
        if (window.MM_EMU) { this.auth.useEmulator('http://127.0.0.1:9099'); this.db.useEmulator('127.0.0.1', 8089); } // local testing only
        try { await this.db.enablePersistence({ synchronizeTabs: true }); } catch (e) { /* another tab / unsupported */ }
        await new Promise((res) => { const off = this.auth.onAuthStateChanged((u) => { this.user = u; off(); res(); }); });
        this.auth.onAuthStateChanged((u) => { this.user = u; if (this.onAuth) this.onAuth(u); });
        this.ready = true; this.online = true;
        return true;
      })().catch((e) => { initP = null; this.online = false; throw e; });
      return initP;
    },

    // ---------- choosing a password (new accounts, new pupil IDs, changed passwords; old passwords still log in) ----------
    PW_MIN: 8,
    /** '' when the password is fine, otherwise what to fix. who = the ID, e-mail or name it must not simply repeat. */
    pwCheck(pw, ...who) {
      pw = String(pw || '');
      if (pw.length < this.PW_MIN) return L('Kata laluan mesti sekurang-kurangnya 8 aksara.', 'The password must be at least 8 characters.');
      if (/^[^\p{L}]+$/u.test(pw)) return L('Jangan guna nombor sahaja. Tambah perkataan, contohnya kucingbiru472.', 'Do not use numbers only. Add words, for example bluecat472.');
      const letters = (x) => String(x || '').toLowerCase().split('@')[0].replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').replace(/[@4]/g, 'a').replace(/0/g, 'o').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/[$5]/g, 's').replace(/[^\p{L}]/gu, '');
      let t = letters(pw.replace(/@/g, 'a')).replace(/^(.+?)\1+$/u, '$1');
      who.flatMap((w) => [letters(w), ...String(w || '').toLowerCase().split('@')[0].split(/[^\p{L}]+/u)]).filter((w) => w.length > 2).sort((a, b) => b.length - a.length).forEach((w) => { t = t.split(w).join(''); });
      if (t.length < 3 || PW_COMMON.has(t)) return L('Kata laluan ini mudah diteka. Guna dua perkataan dan nombor, contohnya kucingbiru472.', 'This password is easy to guess. Use two words and a number, for example bluecat472.');
      return '';
    },
    /** An easy-to-remember suggestion for a pupil: two words and three digits. */
    pwSuggest() {
      const r = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
      const A = 'kucing arnab kancil beruang harimau penyu itik ayam lembu kambing gajah zirafah monyet rama ikan udang ketam burung helang merak semut lebah katak siput kuda rusa tupai landak musang badak kapal roket'.split(' ');
      const B = 'biru merah hijau kuning ungu putih hitam emas perak coklat jingga kelabu besar kecil laju comel gembira berani pandai rajin ceria tinggi bulat lembut manis baik cergas tenang wangi cantik hebat riang'.split(' ');
      return A[r(A.length)] + B[r(B.length)] + (100 + r(900));
    },
    async signUp(email, pw) { const bad = this.pwCheck(pw, email); if (bad) throw new Error(bad); await this.init(); try { const r = await this.auth.createUserWithEmailAndPassword(email, pw); this.user = r.user; return r.user; } catch (e) { throw nice(e); } },
    ID_DOMAIN, isIdEmail, toLogin,
    /** What to show for the signed-in account: the e-mail, or "🆔 aiman.t3" for a child login ID. */
    shownLogin(em) { em = em || (this.user && this.user.email) || ''; return isIdEmail(em) ? '🆔 ' + em.split('@')[0] : em; },
    async signIn(email, pw) { await this.init(); email = toLogin(email); try { const r = await this.auth.signInWithEmailAndPassword(email, pw); this.user = r.user; return r.user; } catch (e) { throw nice(e); } },
    async signOut() { Object.keys(timers).forEach((k) => this.flush(k)); if (this.auth) await this.auth.signOut(); this.user = null; this.acct = null; this.classes = []; this.plan = { premium: false, source: null }; },
    async resetPassword(email) {
      await this.init();
      if (isIdEmail(toLogin(email))) throw new Error(L('Akaun ID murid tiada e-mel. Minta ibu bapa semak kata laluan di halaman Pilih Anak (butang 🆔 pada kad anak).', 'A pupil ID account has no e-mail. Ask your parent to check the password on the Choose a Child page (the 🆔 button on the child\'s card).'));
      this.auth.languageCode = (window.LANG && window.LANG() === 'en') ? 'en' : 'ms';
      const back = ((window.MM_CONFIG && window.MM_CONFIG.siteUrl) || 'https://00neko00.github.io/matemagik/');
      try { await this.auth.sendPasswordResetEmail(email, { url: back }); }
      catch (e) { if ((e.code || '').includes('unauthorized-continue-uri') || (e.code || '').includes('invalid-continue-uri')) { try { await this.auth.sendPasswordResetEmail(email); return; } catch (e2) { throw nice(e2); } } throw nice(e); }
    },

    col() { return this.db.collection('users').doc(this.user.uid).collection('profiles'); },

    /** All children / pupil profiles of the signed-in account. */
    async listProfiles() {
      await this.init(); if (!this.user) return [];
      try { const snap = await this.col().get(); return snap.docs.map((d) => d.data().profile).filter(Boolean); } catch (e) { throw nice(e); }
    },
    async pull(pid) {
      await this.init(); if (!this.user) return null;
      try { const d = await this.col().doc(pid).get(); return d.exists ? d.data().profile : null; } catch (e) { throw nice(e); }
    },
    /** Save now (used when creating a profile). */
    XP_MAX: 2e6,
    async saveNow(p) {
      if (p && !(p.xp >= 0 && p.xp <= this.XP_MAX)) p.xp = Math.min(this.XP_MAX, Math.max(0, +p.xp || 0)); // the rules refuse anything outside this range
      await this.init(); if (!this.user || p.owner !== this.user.uid) return;
      try { await this.col().doc(p.id).set({ profile: JSON.parse(JSON.stringify(p)), updatedAt: Date.now() }); this.online = true; } catch (e) { this.online = false; throw nice(e); }
    },
    /** Save after a short pause (fewer writes = stays inside the free quota). */
    push(p) {
      if (!this.enabled || !p || !p.owner || !this.user || p.owner !== this.user.uid) return;
      clearTimeout(timers[p.id]);
      timers[p.id] = setTimeout(() => this.flush(p.id, p), 4000);
      timers[p.id]._p = p;
    },
    flush(pid, p) {
      const t = timers[pid]; p = p || (t && t._p); clearTimeout(t); delete timers[pid];
      if (p) { this.saveNow(p).catch((e) => console.warn('sync', e)); this.pushSummary(p); }
    },
    /** Permanently delete the account: all children's progress in the cloud, then the login itself. */
    async deleteAccount(pw) {
      await this.init(); if (!this.user) throw new Error(L('Tidak log masuk.', 'Not logged in.'));
      try {
        const cred = firebase.auth.EmailAuthProvider.credential(this.user.email, pw);
        await this.user.reauthenticateWithCredential(cred); // Firebase requires a fresh password check
        const snap = await this.col().get();
        await Promise.all(snap.docs.map((d) => d.ref.delete()));
        const em = (this.user.email || '').toLowerCase(), uid = this.user.uid;
        for (const c of this.classes) { await this.clsRef(c.id).collection('members').doc(uid).delete().catch(() => {}); }
        const mine = await this.clsRef(uid).get().catch(() => null);
        if (mine && mine.exists) { const code = mine.data().code; if (code) await this.db.collection('classCodes').doc(code).delete().catch(() => {}); await this.clsRef(uid).delete().catch(() => {}); }
        await this.db.collection('emails').doc(em).delete().catch(() => {});
        await this.db.collection('upgrades').doc(uid).delete().catch(() => {});
        await this.udoc(uid).delete().catch(() => {});
        await this.user.delete();
        this.user = null;
      } catch (e) { throw nice(e); }
    },
    /** Check the account password again (Firebase re-authentication). */
    async verifyPassword(pw) {
      await this.init(); if (!this.user) throw new Error(L('Tidak log masuk.', 'Not logged in.'));
      try { await this.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(this.user.email, pw)); }
      catch (e) { if (/wrong-password|invalid-credential|invalid-login/.test(e.code || '')) throw new Error(L('Kata laluan salah. Murid tidak dipadam.', 'Wrong password. The pupil was not deleted.')); throw nice(e); }
    },
    async removeProfile(pid) {
      clearTimeout(timers[pid]); delete timers[pid]; // cancel any pending save so the pupil is not re-created
      await this.init(); if (!this.user) return;
      try { const b = this.db.batch(); b.delete(this.col().doc(pid)); b.update(this.udoc(), { profiles: firebase.firestore.FieldValue.arrayRemove(pid) }); await b.commit(); if (this.acct) this.acct.profiles = (this.acct.profiles || []).filter((x) => x !== pid); }
      catch (e) { try { await this.col().doc(pid).delete(); } catch (e2) { throw nice(e2); } }
    },

    // ================= accounts, pilot, plans, classes =================
    acct: null,          // users/{uid} document
    classes: [],         // classes the signed-in student belongs to
    plan: { premium: false, source: null },
    adminEmails() { return ((window.MM_CONFIG && window.MM_CONFIG.adminEmails) || []).map((x) => x.toLowerCase()); },
    APP: 'rendah',
    /** which app(s) a package covers: 'rendah' | 'menengah' | 'both' (missing = both, for older plans) */
    covers(x) { return !x || x === 'both' || x === this.APP; },
    /** has this account signed up for this app? (accounts made before per-app sign-up count for both) */
    registered(a) { a = a || this.acct; return !a || a.offline || !Array.isArray(a.apps) || a.apps.includes(this.APP) || this.isAdmin(); },
    async registerApp() { await this.init(); try { await this.udoc().update({ apps: firebase.firestore.FieldValue.arrayUnion(this.APP) }); } catch (e) { throw nice(e); } if (this.acct) this.acct.apps = [...new Set([...(this.acct.apps || []), this.APP])]; this.computePlan(); },
    /** the apps this account's OWN plan (admin / pilot / paid / temporary) covers — for its class or family: 'both' | 'rendah' | 'menengah' | null */
    ownApps(a) {
      a = a || this.acct || {}; const now = Date.now(), s = new Set();
      if (this.isAdmin() || (a.pilot && !(this.pilotMeta && this.pilotMeta.until && this.pilotMeta.until < now))) return 'both';
      if (a.plan === 'premium' && (!a.planUntil || a.planUntil > now)) s.add(a.planApps || 'both');
      if (a.tempUntil && a.tempUntil > now) s.add(a.tempApps || 'both');
      if (s.has('both') || (s.has('rendah') && s.has('menengah'))) return 'both';
      return s.size ? [...s][0] : null;
    },
    famPrem() { const x = this.ownApps(); return { premium: !!x, papps: x || 'both', premUntil: x ? this.ownUntil() : null }; },
    /** the last day of this account's OWN paid / temporary Premium (null = no end date: admin, pilot, unlimited) */
    ownUntil(a) {
      a = a || this.acct || {}; const now = Date.now();
      if (this.isAdmin() || (a.pilot && !(this.pilotMeta && this.pilotMeta.until && this.pilotMeta.until < now)) || (a.plan === 'premium' && !a.planUntil)) return null;
      return Math.max(a.plan === 'premium' && a.planUntil > now ? a.planUntil : 0, a.tempUntil > now ? a.tempUntil : 0) || null;
    },
    /** a class or family gives Premium only until its owner's last paid day */
    shares(x) { return !!x.premium && !(x.premUntil && x.premUntil <= Date.now()); },
    isAdmin() { return !!(this.user && this.adminEmails().includes((this.user.email || '').toLowerCase())); },
    udoc(uid) { return this.db.collection('users').doc(uid || this.user.uid); },
    pilotRef() { return this.db.collection('meta').doc('pilot'); },
    async pilotInfo() { await this.init(); try { const d = await this.pilotRef().get(); const x = d.exists ? d.data() : {}; this.pilotMeta = x; return { count: x.count || 0, max: x.max || 10, open: x.open !== false, until: x.until || null, roles: x.roles || {} }; } catch (e) { return null; } },
    /** Pilot places still free for a role: the overall limit, the role's own limit and the end date all count. */
    pilotLeft(P, role) {
      if (!P || P.open === false || (P.until && P.until < Date.now())) return 0;
      const r = (P.roles || {})[role] || {}, all = (P.max || 10) - (P.count || 0);
      return Math.max(0, Math.min(all, (r.max == null ? 30 : r.max) - (r.n || 0)));
    },
    /** Create the account document (first sign-up, or older accounts), claiming a pilot slot if one is free. */
    /** Runs one at a time: sign-up and the log-in listener both call this at the same moment, and two parallel
        runs could lose the e-mail directory entry (then nobody can invite / add that person by e-mail). */
    ensureAccount(info = {}) {
      // keep the sign-up choices first, so whichever call runs first creates the account with the right role / child
      if (info.role && this.user && this.user.email) { try { localStorage.setItem('mm_pending_' + this.user.email.toLowerCase(), JSON.stringify(info)); } catch (e) { /* */ } }
      const run = () => this._ensureAccount(info);
      this._acctQ = (this._acctQ || Promise.resolve()).then(run, run);
      return this._acctQ;
    },
    async _ensureAccount(info = {}) {
      await this.init(); if (!this.user) return null;
      const ref = this.udoc(), email = (this.user.email || '').toLowerCase();
      // remember what the person chose at sign-up, in case the app was closed before the account was saved
      const pk = 'mm_pending_' + email;
      if (info.role) { try { localStorage.setItem(pk, JSON.stringify(info)); } catch (e) { /* */ } }
      else { try { const pend = JSON.parse(localStorage.getItem(pk) || 'null'); if (pend) info = { ...pend, profiles: [...new Set([...(pend.profiles || []), ...(info.profiles || [])])].slice(0, pend.role === 'parent' ? 5 : 1) }; } catch (e) { /* */ } }
      const shared = this._sharedQ(); // asked at the same time as the account, used after it
      try {
        const cur = await ref.get();
        if (cur.exists) {
          this.acct = cur.data();
          // repair: make sure the e-mail directory entry exists (it could be missing for accounts made before this fix)
          const er = this.db.collection('emails').doc(email);
          er.get().then((d) => { if (!d.exists && email) return er.set({ uid: this.user.uid, role: this.acct.role, name: this.acct.name || '' }); }).catch(() => {});
        }
        else {
          // try with a free pilot seat first; if the server refuses it (e.g. the seat limit in the rules differs),
          // save the account WITHOUT the pilot instead of silently losing the sign-up
          let noPilot = false;
          if (!info.role && !(info.profiles || []).length) { try { const ps = await this.col().get(); info = { ...info, profiles: ps.docs.map((d) => d.id).slice(0, 5) }; } catch (e) { /* */ } }
          const mk = async () => this.db.runTransaction(async (tx) => {
            const pr = await tx.get(this.pilotRef());
            const pd = pr.exists ? pr.data() : { count: 0, max: 10, open: true };
            const role = info.role || 'parent', rr = (pd.roles || {})[role] || { n: 0, max: 30 }; // default: 30 pilot places per role
            const pilot = !noPilot && this.pilotLeft(pd, role) > 0;
            const doc = { email, role: info.role || 'parent', name: info.name || '', school: info.school || '', ...(info.ptype ? { ptype: info.ptype } : {}), profiles: info.profiles || [], apps: [this.APP], plan: 'free', planUntil: null, pilot, createdAt: Date.now(), consentAt: info.consent ? Date.now() : null };
            tx.set(ref, doc);
            if (pilot) tx.set(this.pilotRef(), { ...pd, count: (pd.count || 0) + 1, max: pd.max || 10, open: pd.open !== false, roles: { ...(pd.roles || {}), [role]: { n: (rr.n || 0) + 1, max: rr.max == null ? 30 : rr.max } } });
            this._new = doc;
          });
          try { await mk(); } catch (e1) { console.warn('account with pilot refused, saving without it', e1); noPilot = true; await mk(); this._pilotRefused = true; }
          this.acct = this._new; // only after the server has confirmed the save
          try { localStorage.removeItem(pk); } catch (e) { /* */ }
          try { await this.db.collection('emails').doc(email).set({ uid: this.user.uid, role: this.acct.role, name: this.acct.name || '' }); } catch (e) { console.warn('email index', e); }
        }
      } catch (e) { console.warn('account', e); this.acct = (this.acct && !this.acct.offline && !this.acct.cached ? this.acct : null) || { role: info.role || (this.acct && this.acct.role) || 'parent', profiles: [], plan: 'free', pilot: false, offline: true }; }
      await this.loadClasses(shared);
      if (this.acct && this.acct.pilot) await this.pilotInfo();
      this.computePlan(); this.syncShared();
      return this.acct;
    },
    // ---- stop Premium: nothing renews by itself, so stopping never shortens the paid time. The account turns Free after planUntil. ----
    /** own paid plan: { state: 'on' | 'stopped' | 'ended', until } or null (free, pilot, temporary, class, family, no end date) */
    paidPlan() {
      const a = this.acct || {}; if (a.plan !== 'premium' || !a.planUntil) return null;
      return { state: a.planUntil <= Date.now() ? 'ended' : a.cancelAt ? 'stopped' : 'on', until: a.planUntil, apps: a.planApps || 'both' };
    },
    async stopPremium(stop) {
      await this.init(); const x = this.paidPlan();
      if (!this.user || !x || x.state === 'ended') throw new Error(L('Tiada langganan aktif.', 'There is no active subscription.'));
      if (navigator.onLine === false) throw new Error(L('Tiada sambungan internet.', 'No internet connection.'));
      const cancelAt = stop ? Date.now() : null;
      try { await this.udoc().update({ cancelAt }); } catch (e) { throw nice(e); }
      this.acct.cancelAt = cancelAt; await this.syncShared();
    },
    /** keep the owner's class / family record in step with the owner's plan and its last day */
    async syncShared() {
      const a = this.acct; if (!this.user || !a || a.offline || a.cached) return;
      const ref = a.role === 'teacher' ? this.clsRef() : a.role === 'parent' ? this.famRef() : null; if (!ref) return;
      try { const d = await ref.get(); if (!d.exists) return; const o = d.data(), x = this.famPrem(); if (!!o.premium !== x.premium || (o.papps || 'both') !== x.papps || (o.premUntil || null) !== x.premUntil) await ref.update(x); } catch (e) { /* next time */ }
    },
    /** the families and classes this account belongs to; null where the rules refuse or the network fails */
    _sharedQ() { return Promise.all(['families', 'classes'].map((n) => this.db.collection(n).where('students', 'array-contains', this.user.uid).get().catch(() => null))); },
    async loadClasses(shared) {
      this.classes = []; this.families = [];
      if (!this.user) return;
      const [f, q] = await (shared || this._sharedQ());
      if (f) this.families = f.docs.map((d) => ({ id: d.id, ...clean(d.data()) }));
      if (q) this.classes = await this._agreed(q.docs.map((d) => ({ id: d.id, ...clean(d.data()) })));
    },
    // A teacher can add a pupil by e-mail. Nothing is shared with that class until the pupil agrees. A pupil who used the class code,
    // whose login the teacher made, or who already shares with the class has agreed before.
    async _agreed(list) {
      this.clsAsk = []; const a = this.acct || {}, ok = a.okCls || [], no = a.noCls || [], out = [], add = [];
      for (const c of list) {
        if (c.id === a.teacher || ok.includes(c.id)) { out.push(c); continue; } if (no.includes(c.id)) continue;
        try { if ((await this.db.collection('classes').doc(c.id).collection('members').doc(this.user.uid).get()).exists) { out.push(c); add.push(c.id); } else this.clsAsk.push(c); } catch (e) { /* asked again next time */ }
      }
      if (add.length) { a.okCls = [...ok, ...add]; this.udoc().update({ okCls: firebase.firestore.FieldValue.arrayUnion(...add) }).catch(() => {}); }
      return out;
    },
    async answerClass(id, yes) {
      const FV = firebase.firestore.FieldValue, a = this.acct || {}, set = (o) => this.udoc().update(o);
      try {
        if (yes) { await set({ okCls: FV.arrayUnion(id), noCls: FV.arrayRemove(id) }); a.okCls = [...(a.okCls || []), id]; a.noCls = (a.noCls || []).filter((x) => x !== id); }
        else { await this.db.collection('classes').doc(id).update({ students: FV.arrayRemove(this.user.uid) }).catch(async () => { await set({ noCls: FV.arrayUnion(id) }); a.noCls = [...(a.noCls || []), id]; }); }
      } catch (e) { throw nice(e); }
      await this.loadClasses(); this.computePlan();
    },
    // names, e-mails and login IDs of the class list: kept where only the teacher can read them (classmates can read the class record itself)
    _infoRef() { return this.clsRef().collection('creds').doc('_info'); },
    async _putInfo(info) { try { await this._infoRef().set({ info: info || {}, at: Date.now() }); return true; } catch (e) { return false; } },
    async _withInfo(c) {
      const old = c.info || {}; let mine = {}; try { const d = await this._infoRef().get(); if (d.exists) mine = clean(d.data().info || {}); } catch (e) { return c; }
      c.info = { ...old, ...mine };
      if (Object.keys(old).length && await this._putInfo(c.info)) this.clsRef().update({ info: {} }).catch(() => {});
      return c;
    },
    computePlan() {
      const a = this.acct || {}, now = Date.now();
      let premium = false, source = null;
      if (this.isAdmin()) { premium = true; source = 'admin'; }
      else if (!this.registered(a)) { /* not signed up for this app yet: Free until they sign up here */ }
      else if (a.pilot && !(this.pilotMeta && this.pilotMeta.until && this.pilotMeta.until < now)) { premium = true; source = 'pilot'; }
      else if (a.plan === 'premium' && this.covers(a.planApps) && (!a.planUntil || a.planUntil > now)) { premium = true; source = 'premium'; }
      else if (a.tempUntil && a.tempUntil > now && this.covers(a.tempApps)) { premium = true; source = 'temp'; }
      else if (this.classes.some((c) => this.shares(c) && this.covers(c.papps))) { premium = true; source = 'class'; }
      else if ((this.families || []).some((f) => this.shares(f) && this.covers(f.papps))) { premium = true; source = 'family'; }
      this.plan = { premium, source, role: a.role || 'parent', until: source === 'temp' ? a.tempUntil : source === 'pilot' ? ((this.pilotMeta && this.pilotMeta.until) || null) : source === 'premium' ? (a.planUntil || null) : null, pilotEnded: !!(a.pilot && this.pilotMeta && this.pilotMeta.until && this.pilotMeta.until < now), apps: source === 'premium' ? (a.planApps || 'both') : source === 'temp' ? (a.tempApps || 'both') : premium ? 'both' : null, own: this.ownApps(a), registered: this.registered(a) };
      return this.plan;
    },
    profileLimit() { const r = (this.acct && this.acct.role) || 'parent'; return r === 'parent' ? 5 : 1; },
    /** Add a new child / pupil profile (keeps the account's profile list in step, for the limits). */
    async addProfile(p) {
      await this.init(); if (!this.user) return;
      const b = this.db.batch();
      b.update(this.udoc(), { profiles: firebase.firestore.FieldValue.arrayUnion(p.id) });
      b.set(this.col().doc(p.id), { profile: JSON.parse(JSON.stringify(p)), updatedAt: Date.now() });
      try { await b.commit(); if (this.acct) this.acct.profiles = [...new Set([...(this.acct.profiles || []), p.id])]; }
      catch (e) { if (this.acct && this.acct.offline) { await this.saveNow(p); return; } throw nice(e); } // older rules: save the profile alone
    },
    async upgradeRequest(note) {
      await this.init(); if (!this.user) throw new Error(L('Sila log masuk dahulu.', 'Please log in first.'));
      try { await this.db.collection('upgrades').doc(this.user.uid).set({ uid: this.user.uid, email: this.user.email, role: (this.acct && this.acct.role) || '', name: (this.acct && this.acct.name) || '', note: note || '', at: Date.now() }); } catch (e) { throw nice(e); }
    },
    // ---- subscribe with a payment receipt (bukti) ----
    async myUpgrade() { await this.init(); if (!this.user) return null; try { const d = await this.db.collection('upgrades').doc(this.user.uid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } },
    async submitReceipt(x) {
      await this.init(); if (!this.user) throw new Error(L('Sila log masuk dahulu.', 'Please log in first.'));
      const now = Date.now(), giveTemp = !(this.acct && this.acct.tempUntil);
      const req = { uid: this.user.uid, email: this.user.email, role: (this.acct && this.acct.role) || '', name: (this.acct && this.acct.name) || '', pkg: x.pkg, apps: x.apps || 'both', months: x.months, amount: x.amount, ref: x.ref || '', note: x.note || '', receipt: x.receipt, ai: x.ai || null, status: 'menunggu', at: now };
      // temporary Premium: 2 days, once per account (tempUsed/{uid} is the marker). The receipt itself is always sent.
      const until = now + 2 * 864e5, send = (temp, mark) => {
        const b = this.db.batch(); b.set(this.db.collection('upgrades').doc(this.user.uid), req);
        if (temp) b.update(this.udoc(), { tempUntil: until, tempApps: req.apps });
        if (mark) b.set(this.db.collection('tempUsed').doc(this.user.uid), { at: now });
        return b.commit().then(() => temp);
      }, no = (e) => { if (e.code !== 'permission-denied') throw e; };
      let temp = false;
      try { temp = giveTemp ? await send(true, true).catch((e) => { no(e); return send(true); }).catch((e) => { no(e); return send(false); }) : await send(false); } catch (e) { throw nice(e); }
      req.temp = temp;
      if (temp && this.acct) { this.acct.tempUntil = until; this.acct.tempApps = req.apps; }
      this.computePlan();
      return req;
    },
    /** AI reads the receipt (Firebase AI Logic + Gemini). Returns null if AI is not switched on. */
    // ---- live class games: players join with an anonymous login on a separate app (never touches the main account) ----
    async liveApp() {
      await this.init();
      if (this._live) return this._live;
      const app = firebase.apps.find((a) => a.name === 'mm-live') || firebase.initializeApp(cfg, 'mm-live');
      const auth = app.auth(), db = app.firestore();
      if (window.MM_EMU) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8089); }
      await new Promise((res) => { const off = auth.onAuthStateChanged(() => { off(); res(); }); });
      if (!auth.currentUser) {
        try { await auth.signInAnonymously(); } catch (e) {
          throw new Error(/admin-restricted|operation-not-allowed/.test(e.code || '') ? 'Admin perlu hidupkan log masuk "Anonymous" dalam Firebase. / The admin must enable "Anonymous" sign-in in Firebase.' : nice(e).message);
        }
      }
      this._live = { auth, db, uid: auth.currentUser.uid, FV: firebase.firestore.FieldValue };
      return this._live;
    },
    // short text from Gemini (Firebase AI Logic). Never send children's names or emails here.
    async aiText(prompt, json) {
      try {
        const V2 = '13.5.0', base = `https://www.gstatic.com/firebasejs/${V2}`;
        if (!this._aiT) {
          const appM = await import(`${base}/firebase-app.js`), aiM = await import(`${base}/firebase-ai.js`);
          const app = appM.getApps().find((a) => a.name === 'mm-ai') || appM.initializeApp(cfg, 'mm-ai');
          const ai = aiM.getAI(app, { backend: new aiM.GoogleAIBackend() });
          this._aiT = aiM.getGenerativeModel(ai, { model: 'gemini-2.5-flash' });
        }
        const r = await Promise.race([this._aiT.generateContent(prompt), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 25000))]);
        const t = r.response.text();
        return json ? JSON.parse(t.slice(t.indexOf(t.trim()[0] === '[' ? '[' : '{'), Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')) + 1)) : t.trim();
      } catch (e) { return null; }
    },
    async aiReadReceipt(dataUrl, expected) {
      try {
        const V2 = '13.5.0', base = `https://www.gstatic.com/firebasejs/${V2}`;
        if (!this._ai) {
          const appM = await import(`${base}/firebase-app.js`), aiM = await import(`${base}/firebase-ai.js`);
          const app = appM.getApps().find((a) => a.name === 'mm-ai') || appM.initializeApp(cfg, 'mm-ai');
          const ai = aiM.getAI(app, { backend: new aiM.GoogleAIBackend() });
          this._ai = aiM.getGenerativeModel(ai, { model: 'gemini-2.5-flash', generationConfig: { responseMimeType: 'application/json' } });
        }
        const [meta, b64] = dataUrl.split(','), mime = meta.slice(5, meta.indexOf(';'));
        const prompt = `You check Malaysian payment receipts (bank transfer, DuitNow, FPX, e-wallet). Expected amount: RM${expected.amount}. Expected payee: ${expected.payee || 'unknown'}. Reply as JSON only: {"isReceipt": boolean, "amount": number|null, "date": "YYYY-MM-DD"|null, "reference": string|null, "payee": string|null, "amountMatches": boolean, "payeeMatches": boolean|null, "summary_ms": "one short sentence in Malay"}`;
        const r = await Promise.race([this._ai.generateContent([prompt, { inlineData: { mimeType: mime, data: b64 } }]), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 45000))]);
        const t = r.response.text(); const j = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
        return { ...j, at: Date.now() };
      } catch (e) { console.warn('AI receipt check unavailable', e); return null; }
    },
    async adminApprove(uid, req) {
      await this.init();
      try {
        const u = await this.udoc(uid).get(); const cur = u.exists ? u.data() : {};
        const start = Math.max(Date.now(), cur.plan === 'premium' && cur.planUntil ? cur.planUntil : 0);
        const days = (req.months || 1) >= 12 ? 365 : 31 * (req.months || 1);
        const until = start + days * 864e5;
        const apps = req.apps || 'both';
        await this.udoc(uid).update({ plan: 'premium', planUntil: until, planApps: apps, cancelAt: null });
        await this.db.collection('upgrades').doc(uid).update({ status: 'lulus', decidedAt: Date.now(), until });
        const c = await this.clsRef(uid).get(); if (c.exists) await this.clsRef(uid).update({ premium: true, papps: apps, premUntil: until });
        const fm = await this.famRef(uid).get().catch(() => null); if (fm && fm.exists) await this.famRef(uid).update({ premium: true, papps: apps, premUntil: until }).catch(() => {});
        return until;
      } catch (e) { throw nice(e); }
    },
    async adminReject(uid) {
      await this.init();
      try { await this.udoc(uid).update({ tempUntil: Date.now() }); await this.db.collection('upgrades').doc(uid).update({ status: 'ditolak', decidedAt: Date.now() }); } catch (e) { throw nice(e); }
    },
    async adminDeleteUser(uid) {
      await this.init();
      try {
        const u = await this.udoc(uid).get(); const d = u.exists ? u.data() : {};
        const ps = await this.udoc(uid).collection('profiles').get(); for (const x of ps.docs) await x.ref.delete();
        // Form 1–5 and BelajarMagik progress: only once the Firestore rules let the admin remove it
        for (const g of ['menengah', 'belajar']) { try { for (const x of (await this.udoc(uid).collection(g).get()).docs) await x.ref.delete(); } catch (e) { /* not allowed yet */ } }
        // take the user out of other people's class and family lists, and remove their own family record
        for (const col of ['classes', 'families']) { try { for (const x of (await this.db.collection(col).where('students', 'array-contains', uid).get()).docs) { await x.ref.update({ students: firebase.firestore.FieldValue.arrayRemove(uid) }); await x.ref.collection('members').doc(uid).delete().catch(() => {}); } } catch (e) { /* */ } }
        await this.famRef(uid).delete().catch(() => {});
        if (isIdEmail(d.email)) await this.db.collection('ids').doc(d.email.split('@')[0]).delete().catch(() => {});
        const c = await this.clsRef(uid).get(); if (c.exists) { const code = c.data().code; if (code) await this.db.collection('classCodes').doc(code).delete().catch(() => {}); await this.clsRef(uid).delete(); }
        if (d.email) await this.db.collection('emails').doc(d.email).delete().catch(() => {});
        await this.db.collection('upgrades').doc(uid).delete().catch(() => {});
        await this.udoc(uid).delete();
      } catch (e) { throw nice(e); }
    },
    async sendFeedback(f) {
      await this.init();
      const doc = { ...f, uid: this.user ? this.user.uid : null, email: this.user ? this.user.email : null, role: (this.acct && this.acct.role) || 'guest', at: Date.now(), ua: navigator.userAgent.slice(0, 200), url: location.href.slice(0, 200), status: 'baru' };
      try { await this.db.collection('feedback').add(doc); } catch (e) { throw nice(e); }
    },
    // ---- teacher ----
    // ---- family: a parent links a child's own (Murid) account by e-mail; the child accepts on their device ----
    /** Blackgate blocked for this account? 'parent' | 'teacher' | '' (a linked parent's family or the student's class switched it off) */
    bgBlock() {
      if (!this.user || this.isAdmin()) return '';
      if ((this.families || []).some((f) => f.noBlackgate)) return 'parent';
      if ((this.classes || []).some((c) => c.noBlackgate)) return 'teacher';
      try { if (localStorage.getItem('mm_bg_block_' + this.user.uid) === '1') return 'parent'; } catch (e) { /* */ }
      return '';
    },
    /** Hosting (being the Moderator) blocked for this student by their teacher or parent? 'parent' | 'teacher' | '' */
    bgHostBlock() {
      if (!this.user || this.isAdmin()) return '';
      const u = this.user.uid;
      if ((this.families || []).some((f) => (f.noBgHost || []).includes(u))) return 'parent';
      if ((this.classes || []).some((c) => (c.noBgHost || []).includes(u))) return 'teacher';
      return '';
    },
    /** A student with no Premium of their own may host Blackgate through a Premium class or family (any app) that
        hasn't blocked it for them. Returns the field the game saves so the Firestore rule can check it, or null. */
    bgVia() {
      if (!this.user) return null;
      const u = this.user.uid, ok = (x) => this.shares(x) && (x.students || []).includes(u) && !x.noBlackgate && !(x.noBgHost || []).includes(u);
      const c = (this.classes || []).find(ok); if (c) return { viaClass: c.id };
      const f = (this.families || []).find(ok); if (f) return { viaFam: f.id };
      return null;
    },
    /** Teacher / parent: allow or block one student / child from hosting Blackgate. */
    async setBgHost(kind, uid, block) {
      await this.init(); const FV = firebase.firestore.FieldValue, ref = kind === 'class' ? this.clsRef(this.user.uid) : this.famRef();
      try { await ref.update({ noBgHost: block ? FV.arrayUnion(uid) : FV.arrayRemove(uid) }); } catch (e) { throw nice(e); }
    },
    async setBgBlock(kind, on) {
      if (kind === 'class') { await this.clsRef(this.user.uid).update({ noBlackgate: !!on }); return; }
      const f = (await this.myFamily()) || { students: [], invites: [] };
      const data = { parent: this.user.uid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', ...this.famPrem(), students: f.students || [], invites: f.invites || [], noBlackgate: !!on };
      try { await this.famRef().set(data, { merge: true }); } catch (e) { throw nice(e); }
      try { localStorage.setItem('mm_bg_block_' + this.user.uid, on ? '1' : '0'); } catch (e) { /* */ }
    },
    famRef(pid) { return this.db.collection('families').doc(pid || this.user.uid); },
    async myFamily() { await this.init(); try { const d = await this.famRef().get(); return d.exists ? { id: d.id, ...clean(d.data()) } : null; } catch (e) { return null; } },
    async familyMembers(pid) { await this.init(); try { const q = await this.famRef(pid).collection('members').get(); return Object.fromEntries(q.docs.map((d) => [d.id, clean(d.data())])); } catch (e) { return {}; } },
    async familyInvite(email, kidsCount) {
      await this.init(); email = String(email || '').toLowerCase().trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error(L('E-mel tidak sah.', 'Invalid e-mail.'));
      if (email === (this.user.email || '').toLowerCase()) throw new Error(L('Itu e-mel anda sendiri.', 'That is your own e-mail.'));
      const who = await this.lookupEmail(email).catch(() => null);
      if (!who) throw new Error(L('Akaun dengan e-mel ini belum wujud. Minta anak daftar dahulu sebagai “Murid”.', 'No account with this e-mail yet. Ask your child to sign up as a “Student” first.'));
      if (who.role !== 'student') throw new Error(L('Akaun ini bukan akaun Murid.', 'This is not a Student account.'));
      const f = (await this.myFamily()) || { students: [], invites: [] };
      if ((f.students || []).includes(who.uid)) throw new Error(L('Anak ini sudah disambung.', 'This child is already linked.'));
      if ((f.invites || []).includes(email)) throw new Error(L('Jemputan sudah dihantar — minta anak terima di app.', 'Invite already sent — ask your child to accept it in the app.'));
      if (kidsCount + (f.students || []).length + (f.invites || []).length >= 5) throw new Error(L('Had 5 anak telah dicapai.', 'The 5-child limit is reached.'));
      const data = { parent: this.user.uid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', ...this.famPrem(), students: f.students || [], invites: [...(f.invites || []), email], at: Date.now() };
      try { await this.famRef().set(data, { merge: true }); } catch (e) { throw nice(e); }
      return who;
    },
    /** Make a pupil account with a login ID (no e-mail). It is created in a separate Firebase app so the
        parent / teacher stays signed in here. link(uid) runs while the new account is still signed in there:
        it gets kDb (signed in as the pupil) so the pupil can join the family / class itself. */
    async createIdAccount(loginId, pw, prof, extra, link) {
      await this.init(); const id = String(loginId || '').trim().toLowerCase();
      if (!ID_RE.test(id)) throw new Error(L('ID mesti 4–20 aksara: huruf kecil, nombor, titik, - atau _ (contoh: aiman.t3).', 'The ID must be 4–20 characters: small letters, numbers, dot, - or _ (e.g. aiman.t3).'));
      const bad = this.pwCheck(pw, id, prof && prof.name); if (bad) throw new Error(bad);
      const email = id + '@' + ID_DOMAIN;
      const app = firebase.apps.find((a) => a.name === 'mm-kid') || firebase.initializeApp(cfg, 'mm-kid');
      const kAuth = app.auth(), kDb = app.firestore();
      if (window.MM_EMU && !app._mmEmu) { kAuth.useEmulator('http://127.0.0.1:9099'); kDb.useEmulator('127.0.0.1', 8089); app._mmEmu = true; }
      try { await kAuth.setPersistence(firebase.auth.Auth.Persistence.NONE); } catch (e) { /* */ }
      let r;
      try { r = await kAuth.createUserWithEmailAndPassword(email, pw); }
      catch (e) { if (e && e.code === 'auth/email-already-in-use') throw new Error(L('ID ini sudah digunakan. Pilih ID lain.', 'This ID is already taken. Choose another one.')); throw nice(e); }
      const uid = r.user.uid;
      try {
        prof.owner = uid;
        const ud = kDb.collection('users').doc(uid);
        await ud.set({ email, role: 'student', name: prof.name, school: '', profiles: [prof.id], plan: 'free', planUntil: null, pilot: false, createdAt: Date.now(), consentAt: Date.now(), loginId: id, ...extra });
        await ud.collection('profiles').doc(prof.id).set({ profile: JSON.parse(JSON.stringify(prof)), updatedAt: Date.now() });
        await kDb.collection('emails').doc(email).set({ uid, role: 'student', name: prof.name });
        await kDb.collection('ids').doc(id).set({ at: Date.now() }); // public "this ID is used" marker — no name, nothing else
        await link(uid, kDb, email, id);
      } catch (e) {
        try { await r.user.delete(); } catch (e2) { /* */ }
        throw nice(e);
      } finally { await kAuth.signOut().catch(() => {}); }
      return { uid, id, email };
    },
    /** Parent: make a login ID for a child. The child account accepts the parent's invite itself, exactly as the
        e-mail way does (the security rules stay the same: a parent can never add someone else's account directly). */
    async familyCreateKid(loginId, pw, prof, kidsCount) {
      await this.init(); const id = String(loginId || '').trim().toLowerCase(), email = id + '@' + ID_DOMAIN, pUid = this.user.uid, FV = firebase.firestore.FieldValue;
      if (!ID_RE.test(id)) return this.createIdAccount(id, pw, prof); // shows the ID message
      const f = (await this.myFamily()) || { students: [], invites: [] };
      if (kidsCount + (f.students || []).length + (f.invites || []).filter((x) => x !== email).length >= 5) throw new Error(L('Had 5 anak telah dicapai.', 'The 5-child limit is reached.'));
      const prem = this.famPrem();
      try { await this.famRef().set({ parent: pUid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', ...prem, students: f.students || [], invites: [...new Set([...(f.invites || []), email])], at: Date.now() }, { merge: true }); } catch (e) { throw nice(e); }
      let r;
      try {
        r = await this.createIdAccount(id, pw, prof, { parent: pUid }, async (uid, kDb) => {
          await kDb.collection('families').doc(pUid).update({ students: FV.arrayUnion(uid), invites: FV.arrayRemove(email) });
          await kDb.collection('families').doc(pUid).collection('members').doc(uid).set(this.summaryOf(prof, id)).catch(() => {});
        });
      } catch (e) { await this.familyCancel(email).catch(() => {}); throw e; }
      // the parent keeps the login so they can tell the child again later (only the parent can read it)
      await this.famRef().collection('creds').doc(r.uid).set({ id, pw, name: prof.name, at: Date.now() }).catch((e) => console.warn('creds', e));
      return r;
    },
    /** Teacher: make a login ID for a student and put them straight into the class (a teacher may add students). */
    async classCreateKid(loginId, pw, prof, c) {
      await this.init(); const tid = this.user.uid;
      const r = await this.createIdAccount(loginId, pw, prof, { teacher: tid }, async (uid, kDb, email, id) => {
        c.students = [...new Set([...(c.students || []), uid])]; c.info = { ...(c.info || {}), [uid]: { name: prof.name, lid: id } };
        try { await this.saveClass(c); } catch (e) { c.students = c.students.filter((x) => x !== uid); throw e; }
        await kDb.collection('classes').doc(tid).collection('members').doc(uid).set(this.summaryOf(prof, id)).catch(() => {});
      });
      await this.clsRef().collection('creds').doc(r.uid).set({ id: r.id, pw, name: prof.name, at: Date.now() }).catch((e) => console.warn('creds', e));
      return r;
    },
    // ---- pupil IDs: is it free? / forgot password / new password ----
    /** true = the ID is already used, false = free, null = could not check */
    async idTaken(id) {
      id = String(id || '').trim().toLowerCase(); if (!ID_RE.test(id)) return null;
      await this.init();
      try { const d = await this.db.collection('ids').doc(id).get(); if (d.exists) return true; } catch (e) { /* rules not updated yet */ }
      try { const d = await this.db.collection('emails').doc(id + '@' + ID_DOMAIN).get(); return d.exists; } catch (e) { return this.user ? null : false; }
    },
    /** A pupil who forgot their password asks for help (no login needed): the parent / teacher sees it in the app. */
    async askIdHelp(id) {
      await this.init(); id = String(id || '').trim().toLowerCase().replace(/@.*$/, '');
      if (!ID_RE.test(id)) throw new Error(L('Taip ID anda dahulu.', 'Type your ID first.'));
      try { await this.db.collection('idHelp').doc(id).set({ at: Date.now() }); } catch (e) { throw nice(e); }
    },
    /** Help requests for the IDs in my creds list (family = parent / co-parent, class = teacher). */
    async idHelpFor(credsCol) {
      try {
        const q = await credsCol.get(), out = [];
        await Promise.all(q.docs.map(async (d) => { const c = d.data(); if (!c.id) return; const h = await this.db.collection('idHelp').doc(c.id).get().catch(() => null); if (h && h.exists) out.push({ uid: d.id, ...c, helpAt: h.data().at }); }));
        return out;
      } catch (e) { return []; }
    },
    async clearIdHelp(id) { try { await this.db.collection('idHelp').doc(id).delete(); } catch (e) { /* */ } },
    /** Parent / teacher sets a new password for a pupil ID they made (signs in as the pupil in the side app). */
    async setKidPassword(credsRef, newPw) {
      await this.init();
      const c = (await credsRef.get()).data(), bad = this.pwCheck(newPw, c && c.id, c && c.name); if (bad) throw new Error(bad);
      if (!c || !c.id || !c.pw) throw new Error(L('Kata laluan lama tidak disimpan — buat ID baharu.', 'The old password was not saved — make a new ID.'));
      const app = firebase.apps.find((a) => a.name === 'mm-kid') || firebase.initializeApp(cfg, 'mm-kid'), kAuth = app.auth();
      if (window.MM_EMU && !app._mmEmu) { kAuth.useEmulator('http://127.0.0.1:9099'); app.firestore().useEmulator('127.0.0.1', 8089); app._mmEmu = true; }
      try { await kAuth.setPersistence(firebase.auth.Auth.Persistence.NONE); } catch (e) { /* */ }
      try { const r = await kAuth.signInWithEmailAndPassword(c.id + '@' + ID_DOMAIN, c.pw); await r.user.updatePassword(newPw); }
      catch (e) { throw nice(e); } finally { await kAuth.signOut().catch(() => {}); }
      await credsRef.update({ pw: newPw, at: Date.now() });
      await this.clearIdHelp(c.id);
    },
    // ---- the other parent (ayah / ibu): their own Parent account joins the family to see the board ----
    async coInvite(email) {
      await this.init(); email = String(email || '').toLowerCase().trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error(L('E-mel tidak sah.', 'Invalid e-mail.'));
      if (email === (this.user.email || '').toLowerCase()) throw new Error(L('Itu e-mel anda sendiri.', 'That is your own e-mail.'));
      const who = await this.lookupEmail(email).catch(() => null);
      if (!who) throw new Error(L('Akaun dengan e-mel ini belum wujud. Minta pasangan anda daftar dahulu sebagai “Ibu bapa”.', 'No account with this e-mail yet. Ask your partner to sign up as “Parent” first.'));
      if (who.role !== 'parent') throw new Error(L('Akaun ini bukan akaun Ibu bapa.', 'This is not a Parent account.'));
      const f = (await this.myFamily()) || { students: [], invites: [] };
      if ((f.coparents || []).includes(who.uid)) throw new Error(L('Sudah disambung.', 'Already linked.'));
      if ((f.coparents || []).length + (f.coInvites || []).length >= 3) throw new Error(L('Had 3 penjaga tambahan.', 'Limit of 3 extra guardians.'));
      const prem = this.famPrem();
      try { await this.famRef().set({ parent: this.user.uid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', ...prem, students: f.students || [], invites: f.invites || [], coparents: f.coparents || [], coInvites: [...new Set([...(f.coInvites || []), email])], at: Date.now() }, { merge: true }); } catch (e) { throw nice(e); }
      return who;
    },
    async coCancel(email) { try { await this.famRef().update({ coInvites: firebase.firestore.FieldValue.arrayRemove(email) }); } catch (e) { throw nice(e); } },
    async coRemove(uid) { try { await this.famRef().update({ coparents: firebase.firestore.FieldValue.arrayRemove(uid) }); } catch (e) { throw nice(e); } },
    async myCoInvites() { await this.init(); const em = (this.user && this.user.email || '').toLowerCase(); if (!em) return []; try { const q = await this.db.collection('families').where('coInvites', 'array-contains', em).get(); return q.docs.map((d) => ({ id: d.id, ...clean(d.data()) })); } catch (e) { return []; } },
    async coAccept(pid) {
      const u = this.user;
      if (!u.emailVerified) await u.reload().catch(() => {});
      if (!u.emailVerified) {
        this.auth.languageCode = L('ms', 'en');
        try { await u.sendEmailVerification(); } catch (e) { if (e.code !== 'auth/too-many-requests') throw nice(e); }
        throw new Error(L(`Untuk melindungi rekod anak, sahkan e-mel anda dahulu. Buka pautan yang dihantar ke ${u.email} (semak juga folder Spam), kemudian tekan Terima sekali lagi.`, `To protect the children's records, please verify your e-mail first. Open the link sent to ${u.email} (check Spam too), then tap Accept again.`));
      }
      await u.getIdToken(true).catch(() => {});
      const em = this.user.email.toLowerCase(), FV = firebase.firestore.FieldValue; try { await this.famRef(pid).update({ coparents: FV.arrayUnion(this.user.uid), coInvites: FV.arrayRemove(em) }); } catch (e) { throw nice(e); }
    },
    async coDecline(pid) { try { await this.famRef(pid).update({ coInvites: firebase.firestore.FieldValue.arrayRemove(this.user.email.toLowerCase()) }); } catch (e) { throw nice(e); } },
    async coLeave(pid) { try { await this.famRef(pid).update({ coparents: firebase.firestore.FieldValue.arrayRemove(this.user.uid) }); } catch (e) { throw nice(e); } },
    /** Families where I am the other parent, with their children (the main parent's own profiles + linked accounts). */
    async coFamilies() {
      await this.init(); if (!this.user) return [];
      try {
        const q = await this.db.collection('families').where('coparents', 'array-contains', this.user.uid).get();
        return await Promise.all(q.docs.map(async (d) => {
          const f = { id: d.id, ...clean(d.data()) };
          f.mem = await this.familyMembers(d.id);
          try { const p = await this.db.collection('users').doc(d.id).collection('profiles').get(); f.kids = p.docs.map((x) => clean(x.data()).profile).filter(Boolean); } catch (e) { f.kids = []; }
          return f;
        }));
      } catch (e) { return []; }
    },
    async classCreds(uid) { await this.init(); try { const d = await this.clsRef().collection('creds').doc(uid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } },
    /** Parent homework (optional): kept in the family record so children with their own ID see it too. */
    async familySaveTasks(tasks) {
      await this.init();
      const f = await this.myFamily();
      try {
        if (f) await this.famRef().update({ tasks: tasks.slice(-20) });
        else await this.famRef().set({ parent: this.user.uid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', premium: false, papps: 'both', students: [], invites: [], tasks: tasks.slice(-20), at: Date.now() });
      } catch (e) { throw nice(e); }
    },
    async familyCreds(uid, pid) { await this.init(); try { const d = await this.famRef(pid).collection('creds').doc(uid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } },
    async familyCancel(email) { try { await this.famRef().update({ invites: firebase.firestore.FieldValue.arrayRemove(email) }); } catch (e) { throw nice(e); } },
    async familyRemove(uid) { try { await this.famRef().update({ students: firebase.firestore.FieldValue.arrayRemove(uid) }); await this.famRef().collection('members').doc(uid).delete().catch(() => {}); await this.famRef().collection('creds').doc(uid).delete().catch(() => {}); } catch (e) { throw nice(e); } },
    async familySyncPremium() { return this.syncShared(); },
    async setPin(hash) { await this.init(); try { await this.udoc(this.user.uid).update({ pinHash: hash || null }); if (this.acct) this.acct.pinHash = hash || null; } catch (e) { throw nice(e); } },
    async myInvites() { await this.init(); const em = (this.user && this.user.email || '').toLowerCase(); if (!em) return []; try { const q = await this.db.collection('families').where('invites', 'array-contains', em).get(); return q.docs.map((d) => ({ id: d.id, ...clean(d.data()) })); } catch (e) { return []; } },
    async acceptInvite(pid) { const em = this.user.email.toLowerCase(); try { await this.famRef(pid).update({ students: firebase.firestore.FieldValue.arrayUnion(this.user.uid), invites: firebase.firestore.FieldValue.arrayRemove(em) }); await this.loadClasses(); this.computePlan(); } catch (e) { throw nice(e); } },
    async declineInvite(pid) { try { await this.famRef(pid).update({ invites: firebase.firestore.FieldValue.arrayRemove(this.user.email.toLowerCase()) }); } catch (e) { throw nice(e); } },
    async leaveFamily(pid) { try { await this.famRef(pid).update({ students: firebase.firestore.FieldValue.arrayRemove(this.user.uid) }); await this.famRef(pid).collection('members').doc(this.user.uid).delete().catch(() => {}); await this.loadClasses(); this.computePlan(); } catch (e) { throw nice(e); } },
    clsRef(tid) { return this.db.collection('classes').doc(tid || this.user.uid); },
    async myClass() { await this.init(); try { const d = await this.clsRef().get(); return d.exists ? await this._withInfo({ id: d.id, ...clean(d.data()) }) : null; } catch (e) { throw nice(e); } },
    async saveClass(c) {
      await this.init();
      const data = { teacher: this.user.uid, teacherName: c.teacherName || '', name: c.name || 'Kelas', tahun: c.tahun || 4, form: c.form || 4, code: c.code, students: c.students || [], info: (await this._putInfo(c.info)) ? {} : c.info || {}, ...this.famPrem(), tasks: (c.tasks || []).slice(-12), updatedAt: Date.now() };
      try {
        await this.clsRef().set(data);
        await this.db.collection('classCodes').doc(c.code).set({ cls: this.user.uid, name: data.name, teacherName: data.teacherName });
        return data;
      } catch (e) { throw nice(e); }
    },
    async lookupEmail(email) { await this.init(); try { const d = await this.db.collection('emails').doc(email.toLowerCase().trim()).get(); return d.exists ? clean(d.data()) : null; } catch (e) { throw nice(e); } },
    async classMembers() { await this.init(); try { const q = await this.clsRef().collection('members').get(); return Object.fromEntries(q.docs.map((d) => [d.id, clean(d.data())])); } catch (e) { return {}; } },
    async classRequests() { await this.init(); try { const q = await this.clsRef().collection('requests').get(); return q.docs.map((d) => ({ id: d.id, ...clean(d.data()) })); } catch (e) { return []; } },
    async dropRequest(sid) { try { await this.clsRef().collection('requests').doc(sid).delete(); } catch (e) { /* */ } },
    async dropMember(sid) { try { await this.clsRef().collection('members').doc(sid).delete(); } catch (e) { /* */ } },
    // ---- student ----
    async joinByCode(code) {
      await this.init();
      try {
        const c = await this.db.collection('classCodes').doc(code.toUpperCase().trim()).get();
        if (!c.exists) throw new Error(L('Kod kelas tidak dijumpai.', 'Class code not found.'));
        const { cls, name, teacherName } = clean(c.data());
        await this.clsRef(cls).collection('requests').doc(this.user.uid).set({ uid: this.user.uid, email: this.user.email, name: (this.acct && this.acct.name) || '', at: Date.now() });
        await this.udoc().update({ okCls: firebase.firestore.FieldValue.arrayUnion(cls) }).then(() => { if (this.acct) this.acct.okCls = [...(this.acct.okCls || []), cls]; }).catch(() => {});
        return { cls, name, teacherName };
      } catch (e) { throw e.code ? nice(e) : e; }
    },
    /** Students share a short progress summary with each of their teachers. */
    /** Menengah (Form 1–5) profiles saved in this account (parent's own children / Ayah & Ibu are skipped). */
    async listMenengah() { await this.init(); if (!this.user) return []; const q = await this.db.collection('users').doc(this.user.uid).collection('menengah').get(); return q.docs.map((d) => d.data().profile).filter((p) => p && p.kind !== 'parent'); },
    /** Seconds in the app for the last 7 days (oldest → today) and in total. */
    timeOf(p) {
      const t = (p && p.time) || {}, d = new Date(), days = [];
      for (let i = 6; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); days.push(t[`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`] || 0); }
      return { w: days, all: Object.values(t).reduce((a, b) => a + b, 0) };
    },
    summaryOf(p, lid) {
      const units = {}; Object.entries(p.units || {}).forEach(([k, u]) => { units[k] = { b: u.best || 0, n: u.n || 0, a: u.n ? Math.round(((u.c || 0) / u.n) * 100) : 0 }; });
      const tm = this.timeOf(p);
      return { lid: lid || null, tw: tm.w, tt: tm.all, qn: Object.values(p.units || {}).reduce((a, u) => a + (u.n || 0), 0), name: p.name, streak: (p.streak && p.streak.count) || 0, av: p.avatar || null, fr: (this.plan && this.plan.premium && p.frame) || '', tahun: p.tahun, xp: p.xp || 0, units, tests: (p.tests || []).slice(0, 8).map((t) => ({ d: t.date, c: t.code, s: Math.round(((t.marks ?? t.score) / (t.maxMarks || t.n)) * 100) })), stickers: Object.keys(p.stickers || {}).length, updatedAt: Date.now() };
    },
    pushSummary(p, now) {
      if (!this.user || (!this.classes.length && !(this.families || []).length) || !p) return;
      if (!now) { const t = Date.now(), last = (this._sumAt = this._sumAt || {})[p.id] || 0; this._sumT = this._sumT || {}; clearTimeout(this._sumT[p.id]);
        if (t - last < 180000) { this._sumT[p.id] = setTimeout(() => this.pushSummary(p, true), 180000 - (t - last)); return; } } // dashboard summary: at most every 3 minutes
      (this._sumAt = this._sumAt || {})[p.id] = Date.now();
      const sum = this.summaryOf(p, isIdEmail(this.user.email) ? this.user.email.split('@')[0] : null);
      this.classes.forEach((c) => this.clsRef(c.id).collection('members').doc(this.user.uid).set(sum).catch(() => {}));
      (this.families || []).forEach((f) => this.famRef(f.id).collection('members').doc(this.user.uid).set(sum).catch(() => {}));
    },
    // ---- admin ----
    async adminUsers() { await this.init(); try { const q = await this.db.collection('users').orderBy('createdAt', 'desc').limit(300).get(); return q.docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { throw nice(e); } },
    async adminSetPlan(uid, plan, until, pilot, apps) {
      await this.init();
      try {
        const papps = pilot ? 'both' : apps || 'both', prem = plan === 'premium' || !!pilot, premUntil = plan === 'premium' && !pilot ? until || null : null;
        await this.udoc(uid).update({ plan, planUntil: until || null, pilot: !!pilot, planApps: plan === 'premium' ? papps : null, cancelAt: null, ...(prem ? {} : { tempUntil: Date.now() }) });
        const c = await this.clsRef(uid).get(); if (c.exists) await this.clsRef(uid).update({ premium: prem, papps, premUntil });
        const fm = await this.famRef(uid).get().catch(() => null); if (fm && fm.exists) await this.famRef(uid).update({ premium: prem, papps, premUntil }).catch(() => {});
      } catch (e) { throw nice(e); }
    },
    /** sign-ins whose account record was never saved (e.g. the sign-up was refused by older rules): progress exists, the account does not */
    async adminOrphans(knownIds) {
      await this.init(); const known = new Set(knownIds || []), out = {};
      for (const g of ['profiles', 'menengah']) {
        try {
          const q = await this.db.collectionGroup(g).limit(800).get();
          q.docs.forEach((d) => { const u = d.ref.parent.parent; if (!u || u.parent.id !== 'users' || known.has(u.id)) return; const x = out[u.id] = out[u.id] || { id: u.id, names: [], pids: [], apps: new Set(), at: 0 }; const p = (d.data() || {}).profile || {}; if (p.name) x.names.push(p.name); if (g === 'profiles') x.pids.push(d.id); x.apps.add(g === 'profiles' ? 'rendah' : 'menengah'); x.at = Math.max(x.at, (d.data() || {}).updatedAt || 0); });
        } catch (e) { console.warn('orphans', g, e); }
      }
      return Object.values(out).map((x) => ({ ...x, apps: [...x.apps] })).sort((a, b) => b.at - a.at);
    },
    /** Admin rebuilds a missing account record (optionally as a Perintis for both apps). */
    async adminRepair(o, x) {
      await this.init();
      const role = x.role || 'parent', doc = { email: (x.email || '').trim().toLowerCase(), role, name: o.names[0] || '', school: '', profiles: (o.pids || []).slice(0, role === 'parent' ? 5 : 1), apps: ['rendah', 'menengah'], plan: 'free', planUntil: null, pilot: !!x.pilot, createdAt: o.at || Date.now(), repairedAt: Date.now() };
      try {
        await this.udoc(o.id).set(doc);
        if (x.pilot) { const P = (await this.pilotRef().get()).data() || {}, rr = (P.roles || {})[role] || { n: 0, max: 30 }; await this.pilotRef().set({ count: (P.count || 0) + 1, roles: { ...(P.roles || {}), [role]: { n: (rr.n || 0) + 1, max: rr.max == null ? 30 : rr.max } } }, { merge: true }); }
      } catch (e) { throw nice(e); }
    },
    async adminSetPilot(x) { await this.init(); try { await this.pilotRef().set(x, { merge: true }); } catch (e) { throw nice(e); } },
    async adminClasses() { await this.init(); try { const q = await this.db.collection('classes').get(); return q.docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { return []; } },
    async adminList(col) { await this.init(); try { const q = await this.db.collection(col).orderBy('at', 'desc').limit(200).get(); return q.docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { throw nice(e); } },
    async adminDel(col, id) { await this.init(); try { await this.db.collection(col).doc(id).delete(); } catch (e) { throw nice(e); } },
    async adminUpdate(col, id, x) { await this.init(); try { await this.db.collection(col).doc(id).update(x); } catch (e) { throw nice(e); } },

    // Kancil Kilat / Geng Haiwan Piksel progress (pk.r = Tahun 1–6, pk.m = Menengah). Same rule as mergeSave in rendah/js/piksel.js:
    // highest level in both games, every skin and level record kept; coins and the chosen animal come from the newer game save.
    mergePk(x, y) {
      if (!x || !y) return x || y;
      const one = (a, b) => {
        if (!a || !b) return a || b;
        const nw = (+a.t || 0) >= (+b.t || 0) ? a : b, od = nw === a ? b : a, m = JSON.parse(JSON.stringify(nw));
        ['top', 'ktop'].forEach((k) => { const v = Math.max(+a[k] || 0, +b[k] || 0); if (v) m[k] = v; });
        m.own = m.own || {}; Object.entries(od.own || {}).forEach(([an, ks]) => { m.own[an] = [...new Set([...(m.own[an] || []), ...(ks || [])])]; });
        ['lv', 'kk'].forEach((f) => { Object.entries(od[f] || {}).forEach(([k, r]) => { m[f] = m[f] || {}; const q = m[f][k]; if (!q) m[f][k] = r; else if (r && typeof r === 'object' && typeof q === 'object') { m[f][k] = { ...r, ...q, done: !!(q.done || r.done), stars: Math.max(q.stars || 0, r.stars || 0) }; if (q.best || r.best) m[f][k].best = Math.min(q.best || 1e9, r.best || 1e9); } }); });
        ['seen', 'tried', 'trial'].forEach((f) => { if (od[f]) m[f] = { ...od[f], ...(m[f] || {}) }; });
        return m;
      };
      const o = { ...x }; Object.keys(y).forEach((k) => { o[k] = one(x[k], y[k]); }); return o;
    },
    merge(local, remote) {
      if (!remote) return local;
      if (!local) return remote;
      const base = (remote.updatedAt || 0) > (local.updatedAt || 0) ? { ...remote } : { ...local };
      const tests = new Map();
      [...(local.tests || []), ...(remote.tests || [])].forEach((t) => tests.set(t.id, t));
      base.tests = [...tests.values()].sort((a, b) => b.date - a.date).slice(0, 200);
      const units = { ...(local.units || {}) };
      Object.entries(remote.units || {}).forEach(([k, v]) => {
        const a = units[k]; if (!a) { units[k] = v; return; }
        const m = { ...((v.n || 0) > (a.n || 0) ? v : a) };
        ['best', 'bo', 'bs', 'bk', 'bt', 'nt'].forEach((f) => { if (a[f] != null || v[f] != null) m[f] = Math.max(a[f] ?? 0, v[f] ?? 0); });
        units[k] = m;
      });
      base.units = units;
      const games = { ...(local.games || {}) };
      Object.entries(remote.games || {}).forEach(([k, v]) => { games[k] = Math.max(games[k] || 0, v); });
      base.games = games;
      const st = { ...(local.stickers || {}) };
      Object.entries(remote.stickers || {}).forEach(([k, v]) => { st[k] = Math.max(st[k] || 0, v); });
      base.stickers = st;
      base.certs = { ...(remote.certs || {}), ...(local.certs || {}) };
      base.lessons = { ...(remote.lessons || {}), ...(local.lessons || {}) };
      base.xp = Math.max(local.xp || 0, remote.xp || 0);
      const tm = { ...(local.time || {}) }; // seconds used per day: keep the larger count from each device
      Object.entries(remote.time || {}).forEach(([k, v]) => { tm[k] = Math.max(tm[k] || 0, v); });
      base.time = tm;
      const pk = this.mergePk(local.pk, remote.pk); if (pk) base.pk = pk;
      return base;
    },
  };
  // save anything pending when the page/app is hidden or closed
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Object.keys(timers).forEach((k) => Sync.flush(k)); });
  window.Sync = Sync;
})();

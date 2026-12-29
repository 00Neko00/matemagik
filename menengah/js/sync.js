/* Cloud accounts (optional) — Firebase Authentication (email + password) + Firestore.
   - Account users: progress saved at users/{uid}/menengah/{profileId} (the Tahun 1–6 app uses users/{uid}/profiles, so the same account works in both apps) and follows them to any device (Android app, website, other tabs).
   - Guests: no account, progress stays on the device (handled by app.js / localStorage).
   Active only when config.js has firebase.apiKey. */
(function () {
  const cfg = (window.MM_CONFIG && window.MM_CONFIG.firebase) || {};
  const COL = (window.MM_CONFIG && window.MM_CONFIG.firebaseCollection) || 'menengah'; // separate from the primary-school app's 'profiles'
  const VER = '10.12.2';
  const L = (a, b) => (window.L ? window.L(a, b) : a);
  const load = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(L('Tiada sambungan internet.', 'No internet connection.'))); document.head.appendChild(s); });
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
  // pupil login IDs made by a parent / teacher in MateMagik: "aiman.t3" = aiman.t3@murid.matemagik.app
  const ID_DOMAIN = 'murid.matemagik.app';
  const toLogin = (s) => { s = String(s || '').trim().toLowerCase(); return s.includes('@') ? s : s.replace(/\s+/g, '') + '@' + ID_DOMAIN; };
  const isIdEmail = (em) => String(em || '').toLowerCase().endsWith('@' + ID_DOMAIN);
  const ID_RE = /^[a-z0-9][a-z0-9._-]{3,19}$/;

  const ERR = {
    'auth/invalid-email': ['E-mel tidak sah.', 'Invalid email address.'],
    'auth/user-not-found': ['Akaun tidak dijumpai. Sila daftar dahulu.', 'No account found. Please sign up first.'],
    'auth/wrong-password': ['Kata laluan salah.', 'Wrong password.'],
    'auth/invalid-credential': ['E-mel / ID atau kata laluan salah.', 'Wrong email / ID or password.'],
    'auth/invalid-login-credentials': ['E-mel atau kata laluan salah.', 'Wrong email or password.'],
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
        await load(`${base}/firebase-app-compat.js`);
        await load(`${base}/firebase-auth-compat.js`);
        await load(`${base}/firebase-firestore-compat.js`);
        // its own Firebase app name: Menengah keeps its own log-in, so logging out of Tahun 1–6 (same website) does not log out Menengah, and the other way round
        const app = firebase.apps.find((x) => x.name === 'menengah') || firebase.initializeApp(cfg, 'menengah');
        this.auth = app.auth();
        this.db = app.firestore();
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
    shownLogin(em) { em = em || (this.user && this.user.email) || ''; return isIdEmail(em) ? '🆔 ' + em.split('@')[0] : em; },
    async signIn(email, pw) { await this.init(); email = toLogin(email); try { const r = await this.auth.signInWithEmailAndPassword(email, pw); this.user = r.user; return r.user; } catch (e) { throw nice(e); } },
    async signOut() { Object.keys(timers).forEach((k) => this.flush(k)); if (this.auth) await this.auth.signOut(); this.user = null; this.acct = null; this.classes = []; this.plan = { premium: false, source: null }; },
    async resetPassword(email) {
      if (isIdEmail(toLogin(email))) { // no e-mail: the parent / teacher who made the ID sees a help alert in MateMagik
        await this.init(); const id = toLogin(email).split('@')[0];
        try { await this.db.collection('idHelp').doc(id).set({ at: Date.now() }); } catch (e) { throw nice(e); }
        return 'id';
      }
      await this.init();
      this.auth.languageCode = (window.LANG && window.LANG() === 'en') ? 'en' : 'ms';
      const back = ((window.MM_CONFIG && window.MM_CONFIG.siteUrl) || location.href.split('#')[0]);
      try { await this.auth.sendPasswordResetEmail(email, { url: back }); }
      catch (e) { if ((e.code || '').includes('unauthorized-continue-uri') || (e.code || '').includes('invalid-continue-uri')) { try { await this.auth.sendPasswordResetEmail(email); return; } catch (e2) { throw nice(e2); } } throw nice(e); }
    },

    col() { return this.db.collection('users').doc(this.user.uid).collection(COL); },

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
    /** Seconds in the app: last 7 days (oldest → today) and in total. */
    timeOf(p) {
      const t = (p && p.time) || {}, d = new Date(), w = [];
      for (let i = 6; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i); w.push(t[`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`] || 0); }
      return { w, all: Object.values(t).reduce((a, b) => a + b, 0) };
    },
    /** Short Menengah summary for the parent / teacher dashboard (kept beside the Tahun 1–6 summary as "mm"). */
    summaryOf(p) {
      const tm = this.timeOf(p), ch = Object.entries(p.ch || {}).filter(([, u]) => u && u.n);
      const best = ch.map(([, u]) => u.best || 0), avg = best.length ? Math.round(best.reduce((a, b) => a + b, 0) / best.length) : null;
      return { name: p.name, form: p.form, xp: p.xp || 0, tw: tm.w, tt: tm.all, qn: p.qTotal || 0, ch: ch.length, avg, tests: (p.tests || []).slice(0, 10).map((t) => ({ d: t.date, c: t.code || '', s: (t.max || t.maxMarks || t.n) ? Math.round(((t.marks ?? t.score ?? 0) / (t.max || t.maxMarks || t.n)) * 100) : 0 })), at: Date.now() };
    },
    pushSummary(p, now) {
      if (!this.user || !p || p.kind === 'parent' || (!this.classes.length && !(this.families || []).length)) return;
      if (!now) { const t = Date.now(), last = (this._sumAt = this._sumAt || {})[p.id] || 0; this._sumT = this._sumT || {}; clearTimeout(this._sumT[p.id]);
        if (t - last < 180000) { this._sumT[p.id] = setTimeout(() => this.pushSummary(p, true), 180000 - (t - last)); return; } } // dashboard summary: at most every 3 minutes
      (this._sumAt = this._sumAt || {})[p.id] = Date.now();
      const mm = this.summaryOf(p), uid = this.user.uid;
      (this.families || []).forEach((f) => this.db.collection('families').doc(f.id).collection('members').doc(uid).set({ mm }, { merge: true }).catch(() => {}));
      this.classes.forEach((c) => this.db.collection('classes').doc(c.id).collection('members').doc(uid).set({ mm }, { merge: true }).catch(() => {}));
    },
    /** Permanently delete the account: all children's progress in the cloud, then the login itself. */
    async deleteAccount(pw) {
      await this.init(); if (!this.user) throw new Error(L('Tidak log masuk.', 'Not logged in.'));
      try {
        const cred = firebase.auth.EmailAuthProvider.credential(this.user.email, pw);
        await this.user.reauthenticateWithCredential(cred); // Firebase requires a fresh password check
        const snap = await this.col().get();
        await Promise.all(snap.docs.map((d) => d.ref.delete()));
        await this.user.delete();
        this.user = null;
      } catch (e) { throw nice(e); }
    },
    /** Check the account password again (Firebase re-authentication). */
    async verifyPassword(pw) {
      await this.init(); if (!this.user) throw new Error(L('Tidak log masuk.', 'Not logged in.'));
      try { await this.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(this.user.email, pw)); }
      catch (e) { if (/wrong-password|invalid-credential|invalid-login/.test(e.code || '')) throw new Error(L('Kata laluan salah. Pelajar tidak dipadam.', 'Wrong password. The student was not deleted.')); throw nice(e); }
    },
    async removeProfile(pid) {
      clearTimeout(timers[pid]); delete timers[pid]; // cancel any pending save so the pupil is not re-created
      await this.init(); if (!this.user) return; try { await this.col().doc(pid).delete(); } catch (e) { throw nice(e); }
    },

    // ---------- shared account (same users/{uid} document as MateMagik Tahun 1–6) ----------
    acct: null, classes: [], plan: { premium: false, source: null },
    adminEmails() { return ((window.MM_CONFIG && window.MM_CONFIG.adminEmails) || []).map((x) => x.toLowerCase()); },
    APP: 'menengah',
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
    /** Blackgate blocked for this account? 'parent' | 'teacher' | '' (a linked parent's family or the student's class switched it off) */
    bgBlock() {
      if (!this.user || this.isAdmin()) return '';
      if ((this.families || []).some((f) => f.noBlackgate)) return 'parent';
      if ((this.classes || []).some((c) => c.noBlackgate)) return 'teacher';
      try { if (localStorage.getItem('mm_bg_block_' + this.user.uid) === '1') return 'parent'; } catch (e) { /* */ }
      return '';
    },
    /** Hosting Blackgate blocked for this student by their teacher or parent? 'parent' | 'teacher' | '' */
    bgHostBlock() {
      if (!this.user || this.isAdmin()) return '';
      const u = this.user.uid;
      if ((this.families || []).some((f) => (f.noBgHost || []).includes(u))) return 'parent';
      if ((this.classes || []).some((c) => (c.noBgHost || []).includes(u))) return 'teacher';
      return '';
    },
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
    /** Load (or, for a brand-new sign-up, create) the account document. Same shape and pilot logic as the Tahun 1–6 app. */
    // one at a time (sign-up and the log-in listener can call it together; parallel runs could lose the e-mail entry)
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
      const pk = 'mm_pending_' + email;
      if (info.role) { try { localStorage.setItem(pk, JSON.stringify(info)); } catch (e) { /* */ } }
      else { try { const pend = JSON.parse(localStorage.getItem(pk) || 'null'); if (pend) info = pend; } catch (e) { /* */ } }
      try {
        const cur = await ref.get();
        if (cur.exists) {
          this.acct = cur.data();
          const er = this.db.collection('emails').doc(email); // repair a missing e-mail directory entry
          er.get().then((d) => { if (!d.exists && email) return er.set({ uid: this.user.uid, role: this.acct.role, name: this.acct.name || '' }); }).catch(() => {});
        } else {
          // try with a free pilot seat first; if the server refuses it (e.g. the seat limit in the rules differs),
          // save the account WITHOUT the pilot instead of silently losing the sign-up
          let noPilot = false;
          const mk = async () => this.db.runTransaction(async (tx) => {
            const pr = await tx.get(this.pilotRef());
            const pd = pr.exists ? pr.data() : { count: 0, max: 10, open: true };
            const role = info.role || 'student', rr = (pd.roles || {})[role] || { n: 0, max: 30 }; // default: 30 pilot places per role
            const pilot = !noPilot && this.pilotLeft(pd, role) > 0;
            const doc = { email, role: info.role || 'student', name: info.name || '', school: info.school || '', ...(info.ptype ? { ptype: info.ptype } : {}), profiles: [], apps: [this.APP], plan: 'free', planUntil: null, pilot, createdAt: Date.now(), consentAt: info.consent ? Date.now() : null };
            tx.set(ref, doc);
            if (pilot) tx.set(this.pilotRef(), { ...pd, count: (pd.count || 0) + 1, max: pd.max || 10, open: pd.open !== false, roles: { ...(pd.roles || {}), [role]: { n: (rr.n || 0) + 1, max: rr.max == null ? 30 : rr.max } } });
            this._new = doc;
          });
          try { await mk(); } catch (e1) { console.warn('account with pilot refused, saving without it', e1); noPilot = true; await mk(); this._pilotRefused = true; }
          this.acct = this._new;
          try { localStorage.removeItem(pk); } catch (e) { /* */ }
          try { await this.db.collection('emails').doc(email).set({ uid: this.user.uid, role: this.acct.role, name: this.acct.name || '' }); } catch (e) { /* email index is optional */ }
        }
      } catch (e) { console.warn('account', e); this.acct = (this.acct && !this.acct.offline ? this.acct : null) || { role: info.role || 'student', profiles: [], plan: 'free', pilot: false, offline: true }; }
      await this.loadClasses();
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
    async loadClasses() {
      this.classes = []; this.families = []; if (!this.user) return;
      try { const f = await this.db.collection('families').where('students', 'array-contains', this.user.uid).get(); this.families = f.docs.map((d) => ({ id: d.id, ...clean(d.data()) })); } catch (e) { /* rules not updated yet */ }
      try { const q = await this.db.collection('classes').where('students', 'array-contains', this.user.uid).get(); this.classes = await this._agreed(q.docs.map((d) => ({ id: d.id, ...clean(d.data()) }))); } catch (e) { /* rules not updated yet */ }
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
      this.plan = { premium, source, role: a.role || 'student', until: source === 'temp' ? a.tempUntil : source === 'pilot' ? ((this.pilotMeta && this.pilotMeta.until) || null) : source === 'premium' ? (a.planUntil || null) : null, pilotEnded: !!(a.pilot && this.pilotMeta && this.pilotMeta.until && this.pilotMeta.until < now), apps: source === 'premium' ? (a.planApps || 'both') : source === 'temp' ? (a.tempApps || 'both') : premium ? 'both' : null, own: this.ownApps(a), registered: this.registered(a) };
      return this.plan;
    },
    // ---------- family / class (Menengah's own Pantau + child IDs) ----------
    famRef(pid) { return this.db.collection('families').doc(pid || this.user.uid); },
    clsRef(tid) { return this.db.collection('classes').doc(tid || this.user.uid); },
    async myFamily() { await this.init(); try { const d = await this.famRef().get(); return d.exists ? { id: d.id, ...clean(d.data()) } : null; } catch (e) { return null; } },
    async familyMembers(pid) { await this.init(); try { const q = await this.famRef(pid).collection('members').get(); return Object.fromEntries(q.docs.map((d) => [d.id, clean(d.data())])); } catch (e) { return {}; } },
    async familyCreds(uid, pid) { await this.init(); try { const d = await this.famRef(pid).collection('creds').doc(uid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } },
    async familyCancel(email) { try { await this.famRef().update({ invites: firebase.firestore.FieldValue.arrayRemove(email) }); } catch (e) { /* */ } },
    async myClass() { await this.init(); try { const d = await this.clsRef().get(); return d.exists ? await this._withInfo({ id: d.id, ...clean(d.data()) }) : null; } catch (e) { return null; } },
    async classMembers() { await this.init(); try { const q = await this.clsRef().collection('members').get(); return Object.fromEntries(q.docs.map((d) => [d.id, clean(d.data())])); } catch (e) { return {}; } },
    idRe: ID_RE,
    async saveClass(c) {
      await this.init();
      const data = { teacher: this.user.uid, teacherName: c.teacherName || '', name: c.name || 'Kelas', tahun: c.tahun || 4, form: c.form || 4, code: c.code, students: c.students || [], info: (await this._putInfo(c.info)) ? {} : c.info || {}, ...this.famPrem(), tasks: (c.tasks || []).slice(-12), updatedAt: Date.now() };
      try { await this.clsRef().set(data); await this.db.collection('classCodes').doc(c.code).set({ cls: this.user.uid, name: data.name, teacherName: data.teacherName }); return data; } catch (e) { throw nice(e); }
    },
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
    async classRequests() { await this.init(); try { const q = await this.clsRef().collection('requests').get(); return q.docs.map((d) => ({ id: d.id, ...clean(d.data()) })); } catch (e) { return []; } },
    async dropRequest(sid) { try { await this.clsRef().collection('requests').doc(sid).delete(); } catch (e) { /* */ } },
    async dropMember(sid) { try { await this.clsRef().collection('members').doc(sid).delete(); } catch (e) { /* */ } },
    async classCreds(sid) { await this.init(); try { const d = await this.clsRef().collection('creds').doc(sid).get(); return d.exists ? d.data() : null; } catch (e) { return null; } },
    async lookupEmail(email) { await this.init(); try { const d = await this.db.collection('emails').doc(email.toLowerCase().trim()).get(); return d.exists ? clean(d.data()) : null; } catch (e) { throw nice(e); } },
    async classCreateKid(loginId, pw, prof, c) {
      await this.init(); const tid = this.user.uid;
      const r = await this.createIdAccount(loginId, pw, prof, { teacher: tid }, async (uid, kDb, email, id) => {
        c.students = [...new Set([...(c.students || []), uid])]; c.info = { ...(c.info || {}), [uid]: { name: prof.name, lid: id } };
        try { await this.saveClass(c); } catch (e) { c.students = c.students.filter((x) => x !== uid); throw e; }
        await kDb.collection('classes').doc(tid).collection('members').doc(uid).set({ name: prof.name, lid: id, mm: this.summaryOf(prof), at: Date.now() }).catch(() => {});
      });
      await this.clsRef().collection('creds').doc(r.uid).set({ id: r.id, pw, name: prof.name, at: Date.now() }).catch((e) => console.warn('creds', e));
      return r;
    },
    async idTaken(id) {
      id = String(id || '').trim().toLowerCase(); if (!ID_RE.test(id)) return null;
      await this.init();
      try { const d = await this.db.collection('ids').doc(id).get(); if (d.exists) return true; } catch (e) { /* */ }
      try { const d = await this.db.collection('emails').doc(id + '@' + ID_DOMAIN).get(); return d.exists; } catch (e) { return this.user ? null : false; }
    },
    /** A pupil account with a login ID (no e-mail), made by the parent without signing the parent out. Progress lives in Menengah. */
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
        await ud.set({ email, role: 'student', name: prof.name, school: '', apps: ['menengah'], profiles: [], plan: 'free', planUntil: null, pilot: false, createdAt: Date.now(), consentAt: Date.now(), loginId: id, ...extra });
        await ud.collection(COL).doc(prof.id).set({ profile: JSON.parse(JSON.stringify(prof)), updatedAt: Date.now() });
        await kDb.collection('emails').doc(email).set({ uid, role: 'student', name: prof.name });
        await kDb.collection('ids').doc(id).set({ at: Date.now() });
        await link(uid, kDb, email, id);
      } catch (e) {
        try { await r.user.delete(); } catch (e2) { /* */ }
        throw nice(e);
      } finally { await kAuth.signOut().catch(() => {}); }
      return { uid, id, email };
    },
    async familyCreateKid(loginId, pw, prof, kidsCount) {
      await this.init(); const id = String(loginId || '').trim().toLowerCase(), email = id + '@' + ID_DOMAIN, pUid = this.user.uid, FV = firebase.firestore.FieldValue;
      if (!ID_RE.test(id)) return this.createIdAccount(id, pw, prof);
      const f = (await this.myFamily()) || { students: [], invites: [] };
      if (kidsCount + (f.students || []).length + (f.invites || []).filter((x) => x !== email).length >= 5) throw new Error(L('Had 5 anak telah dicapai.', 'The 5-child limit is reached.'));
      try { await this.famRef().set({ parent: pUid, parentEmail: this.user.email, parentName: (this.acct && this.acct.name) || '', ...this.famPrem(), students: f.students || [], invites: [...new Set([...(f.invites || []), email])], at: Date.now() }, { merge: true }); } catch (e) { throw nice(e); }
      let r;
      try {
        r = await this.createIdAccount(id, pw, prof, { parent: pUid }, async (uid, kDb) => {
          await kDb.collection('families').doc(pUid).update({ students: FV.arrayUnion(uid), invites: FV.arrayRemove(email) });
          await kDb.collection('families').doc(pUid).collection('members').doc(uid).set({ name: prof.name, lid: id, mm: this.summaryOf(prof), at: Date.now() }).catch(() => {});
        });
      } catch (e) { await this.familyCancel(email); throw e; }
      await this.famRef().collection('creds').doc(r.uid).set({ id, pw, name: prof.name, at: Date.now() }).catch((e) => console.warn('creds', e));
      await this.loadClasses();
      return r;
    },
    profileLimit() { const r = (this.acct && this.acct.role) || 'student'; return r === 'parent' ? 5 : 1; },
    isIdEmail,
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
      const byKey = (a, b, key, n) => { const m = new Map(); [...(a || []), ...(b || [])].forEach((t) => m.set(key(t), t)); return [...m.values()].sort((x, y) => (y.date || 0) - (x.date || 0)).slice(0, n); };
      base.tests = byKey(local.tests, remote.tests, (t) => t.code + '|' + t.date, 200);
      base.papers = byKey(local.papers, remote.papers, (t) => t.kind + '|' + t.date, 200);
      const ch = { ...(local.ch || {}) };
      Object.entries(remote.ch || {}).forEach(([k, v]) => { const a = ch[k]; if (!a) { ch[k] = v; return; } const m = { ...((v.n || 0) > (a.n || 0) ? v : a) }; m.best = Math.max(a.best || 0, v.best || 0); ch[k] = m; });
      base.ch = ch;
      const maxMap = (a, b) => { const o = { ...(a || {}) }; Object.entries(b || {}).forEach(([k, v]) => { o[k] = typeof v === 'number' ? Math.max(o[k] || 0, v) : (o[k] ?? v); }); return o; };
      base.games = maxMap(local.games, remote.games);
      base.time = maxMap(local.time, remote.time); // seconds used per day
      base.stickers = maxMap(local.stickers, remote.stickers);
      base.badges = maxMap(local.badges, remote.badges);
      base.daily = maxMap(local.daily, remote.daily);
      base.certs = { ...(remote.certs || {}), ...(local.certs || {}) };
      base.xp = Math.max(local.xp || 0, remote.xp || 0);
      base.qTotal = Math.max(local.qTotal || 0, remote.qTotal || 0);
      base.kbatRight = Math.max(local.kbatRight || 0, remote.kbatRight || 0);
      const pk = this.mergePk(local.pk, remote.pk); if (pk) base.pk = pk;
      return base;
    },
  };
  // save anything pending when the page/app is hidden or closed
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Object.keys(timers).forEach((k) => Sync.flush(k)); });
  window.Sync = Sync;
})();

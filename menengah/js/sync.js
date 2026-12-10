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
  const timers = {};
  let initP = null;

  const ERR = {
    'auth/invalid-email': ['E-mel tidak sah.', 'Invalid email address.'],
    'auth/user-not-found': ['Akaun tidak dijumpai. Sila daftar dahulu.', 'No account found. Please sign up first.'],
    'auth/wrong-password': ['Kata laluan salah.', 'Wrong password.'],
    'auth/invalid-credential': ['E-mel atau kata laluan salah.', 'Wrong email or password.'],
    'auth/invalid-login-credentials': ['E-mel atau kata laluan salah.', 'Wrong email or password.'],
    'auth/email-already-in-use': ['E-mel ini sudah didaftarkan. Sila log masuk.', 'This email is already registered. Please log in.'],
    'auth/weak-password': ['Kata laluan mesti sekurang-kurangnya 6 aksara.', 'Password must be at least 6 characters.'],
    'auth/too-many-requests': ['Terlalu banyak cubaan. Cuba lagi sebentar.', 'Too many attempts. Try again shortly.'],
    'auth/network-request-failed': ['Tiada sambungan internet.', 'No internet connection.'],
    'auth/operation-not-allowed': ['Log masuk e-mel belum dihidupkan dalam Firebase (Authentication → Sign-in method → Email/Password).', 'Email sign-in is not enabled in Firebase (Authentication → Sign-in method → Email/Password).'],
    'permission-denied': ['Akses ditolak — semak Rules Firestore.', 'Access denied — check the Firestore Rules.'],
  };
  const nice = (e) => { const m = ERR[e && e.code]; return new Error(m ? L(m[0], m[1]) : (e && e.message) || String(e)); };

  const Sync = {
    enabled: !!cfg.apiKey,
    ready: false,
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
        firebase.initializeApp(cfg);
        this.auth = firebase.auth();
        this.db = firebase.firestore();
        try { await this.db.enablePersistence({ synchronizeTabs: true }); } catch (e) { /* another tab / unsupported */ }
        await new Promise((res) => { const off = this.auth.onAuthStateChanged((u) => { this.user = u; off(); res(); }); });
        this.auth.onAuthStateChanged((u) => { this.user = u; if (this.onAuth) this.onAuth(u); });
        this.ready = true; this.online = true;
        return true;
      })().catch((e) => { initP = null; this.online = false; throw e; });
      return initP;
    },

    async signUp(email, pw) { await this.init(); try { const r = await this.auth.createUserWithEmailAndPassword(email, pw); this.user = r.user; return r.user; } catch (e) { throw nice(e); } },
    async signIn(email, pw) { await this.init(); try { const r = await this.auth.signInWithEmailAndPassword(email, pw); this.user = r.user; return r.user; } catch (e) { throw nice(e); } },
    async signOut() { Object.keys(timers).forEach((k) => this.flush(k)); if (this.auth) await this.auth.signOut(); this.user = null; },
    async resetPassword(email) {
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
    async saveNow(p) {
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
      if (p) this.saveNow(p).catch((e) => console.warn('sync', e));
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
      base.stickers = maxMap(local.stickers, remote.stickers);
      base.badges = maxMap(local.badges, remote.badges);
      base.daily = maxMap(local.daily, remote.daily);
      base.certs = { ...(remote.certs || {}), ...(local.certs || {}) };
      base.xp = Math.max(local.xp || 0, remote.xp || 0);
      base.qTotal = Math.max(local.qTotal || 0, remote.qTotal || 0);
      base.kbatRight = Math.max(local.kbatRight || 0, remote.kbatRight || 0);
      return base;
    },
  };
  // save anything pending when the page/app is hidden or closed
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') Object.keys(timers).forEach((k) => Sync.flush(k)); });
  window.Sync = Sync;
})();

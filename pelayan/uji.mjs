// Ujian pada salinan tempatan sahaja (Firebase emulator + wrangler dev). Lihat README.md. Tidak pernah menyentuh data sebenar.
const A = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1', D = 'http://127.0.0.1:8089/v1/projects/matemagic-45e80/databases/(default)/documents/', W = process.env.PELAYAN || 'http://127.0.0.1:8787';
const J = (u, b, h = {}, method = 'POST') => fetch(u, { method, headers: { 'content-type': 'application/json', ...h }, body: b && JSON.stringify(b) }).then(async (r) => ({ s: r.status, j: await r.json().catch(() => ({})), h: r.headers }));
const run = Date.now().toString(36), own = { authorization: 'Bearer owner' };
const acc = async (email, pw = 'rahsia1') => { const { j } = await J(`${A}/accounts:signUp?key=x`, email ? { email, password: pw, returnSecureToken: true } : { returnSecureToken: true }); return { uid: j.localId, t: j.idToken, email }; };
const canLogin = async (email, password) => (await J(`${A}/accounts:signInWithPassword?key=x`, { email, password })).s === 200;
const V = (v) => (Array.isArray(v) ? { arrayValue: { values: v.map(V) } } : { stringValue: v });
const put = (path, o) => J(D + path, { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, V(v)])) }, own, 'PATCH');
const kid = (n) => acc(`${n}.${run}@murid.matemagik.app`, 'lama123');
const reset = (who, sid, pw, h = {}) => J(W + '/tetapkan', { sid, pw }, { origin: 'https://00neko00.github.io', ...(who ? { authorization: 'Bearer ' + who.t } : {}), ...h });
let bad = 0; const ok = (c, m, x = '') => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m, c ? '' : JSON.stringify(x)); };

const [guru, guru2, ibu, ayah] = await Promise.all(['guru', 'guru2', 'ibu', 'ayah'].map((n) => acc(`${n}.${run}@contoh.my`)));
const [m1, m2, m3, m4, tanpa] = await Promise.all(['m1', 'm2', 'm3', 'm4'].map(kid).concat(acc()));
const besar = await acc(`pelajar.${run}@contoh.my`, 'lama123');
await Promise.all([
  put('users/' + m1.uid, { teacher: guru.uid }), put('users/' + m2.uid, { parent: ibu.uid }), put('users/' + m3.uid, { teacher: guru.uid }), put('users/' + m4.uid, { role: 'student' }), put('users/' + besar.uid, { teacher: guru.uid }),
  put('classes/' + guru.uid, { students: [m1.uid, m4.uid, besar.uid] }), put('families/' + ibu.uid, { students: [m2.uid], coparents: [ayah.uid] }),
  // the attacker: owns a class and writes every pupil into it, with a made-up creds entry
  put('classes/' + guru2.uid, { students: [m1.uid, m2.uid, m3.uid] }), put(`classes/${guru2.uid}/creds/${m1.uid}`, { id: 'm1', pw: 'x' }),
]);

let r = await reset(guru, m1.uid, 'baharu11'); ok(r.s === 200 && r.j.ok && !JSON.stringify(r.j).includes('baharu11'), 'guru menukar kata laluan muridnya', r);
ok(await canLogin(m1.email, 'baharu11') && !(await canLogin(m1.email, 'lama123')), 'kata laluan baharu berfungsi, yang lama tidak');
r = await reset(ibu, m2.uid, 'baharu22'); ok(r.s === 200 && await canLogin(m2.email, 'baharu22'), 'ibu bapa menukar kata laluan anaknya', r);

const tolak = async (nm, who, k, s = 403, h) => { const x = await reset(who, k.uid, 'curi1234', h); ok(x.s === s && !(await canLogin(k.email, 'curi1234')), 'ditolak: ' + nm, x); };
await tolak('guru lain, walaupun murid ditulis dalam kelas dan creds miliknya', guru2, m1);
await tolak('guru lain terhadap anak orang', guru2, m2);
await tolak('penjaga kedua (lihat sahaja)', ayah, m2);
await tolak('murid yang sudah dikeluarkan daripada kelas', guru, m3);
await tolak('murid yang ID-nya bukan dibuat oleh guru ini', guru, m4);
await tolak('akaun dengan e-mel sebenar', guru, besar);
await tolak('murid terhadap murid lain', m2, m1, 401);
await tolak('pelawat tanpa nama', tanpa, m1, 401);
await tolak('tanpa log masuk', null, m1, 401);
await tolak('token palsu', { t: 'a'.repeat(30) + '.' + 'b'.repeat(30) + '.' }, m1, 401);
await tolak('laman web lain', guru, m1, 403, { origin: 'https://jahat.example' });
for (const [nm, sid, pw, s] of [['kata laluan pendek', m1.uid, '123', 400], ['kata laluan ada jarak', m1.uid, 'abc def', 400], ['ID berbentuk laluan', '../users/' + m1.uid, 'curi1234', 400], ['murid tidak wujud', 'x'.repeat(28), 'curi1234', 403]]) { r = await reset(guru, sid, pw); ok(r.s === s, 'ditolak: ' + nm, r); }
r = await fetch(W + '/tetapkan', { method: 'OPTIONS', headers: { origin: 'https://00neko00.github.io' } }); ok(r.status === 204 && r.headers.get('access-control-allow-origin') === 'https://00neko00.github.io', 'CORS untuk laman MateMagik');
const many = []; for (let i = 0; i < 14; i++) many.push((await reset(ibu, m2.uid, 'baharu22')).s); ok(many.includes(429), 'had 10 kali seminit', many);
console.log(bad ? `${bad} GAGAL` : 'SEMUA LULUS'); process.exit(bad ? 1 : 0);

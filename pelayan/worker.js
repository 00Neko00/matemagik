/* =========================================================
   MateMagik — tetapan semula kata laluan ID murid (Cloudflare Worker)
   ---------------------------------------------------------
   POST /tetapkan  { sid, pw }   Authorization: Bearer <Firebase ID token guru / ibu bapa>

   Only the teacher / parent who made a pupil ID may set a new password for it. Three things must all be true:
   1. users/{sid} says teacher == caller or parent == caller. Only the pupil account itself can write that
      document (it is filled in when the ID is made), so a caller cannot claim somebody else's account.
      classes|families/{uid}/creds is NOT used as proof: its owner can write any pupil's uid there.
   2. The pupil is still in the caller's class / family.
   3. The account is a pupil ID (…@murid.matemagik.app), never an account with a real e-mail.

   Passwords are never stored, logged or sent back.
   Secret: SERVICE_ACCOUNT (the JSON key). Set it in Cloudflare only, never in this repository.
   ========================================================= */
const ID_DOMAIN = '@murid.matemagik.app';
const SCOPES = 'https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/datastore';

const b64u = (x) => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

let cached = null; // { t, exp, who } — kept while this Worker instance lives
async function accessToken(env) {
  if (env.EMU_AUTH) return 'owner'; // Firebase emulators (local tests)
  const now = Math.floor(Date.now() / 1000), sa = JSON.parse(env.SERVICE_ACCOUNT);
  if (cached && cached.who === sa.client_email && cached.exp > now + 60) return cached.t;
  const body = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64u(JSON.stringify({ iss: sa.client_email, scope: SCOPES, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: body + '.' + b64u(sig) }) });
  if (!r.ok) throw new Error('token ' + r.status);
  const j = await r.json();
  cached = { t: j.access_token, exp: now + j.expires_in, who: sa.client_email };
  return cached.t;
}

const authBase = (env) => (env.EMU_AUTH ? `http://${env.EMU_AUTH}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com');
const dbBase = (env) => (env.EMU_DB ? `http://${env.EMU_DB}` : 'https://firestore.googleapis.com');

/** The signed-in caller, checked by Firebase itself (expired, revoked and disabled accounts are refused). */
async function callerOf(env, idToken) {
  const r = await fetch(`${authBase(env)}/v1/accounts:lookup?key=${env.API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) });
  if (r.status >= 500 || r.status === 429) throw new Error('lookup ' + r.status);
  if (!r.ok) return null;
  const u = ((await r.json()).users || [])[0];
  return u && u.email && !u.disabled && !u.email.toLowerCase().endsWith(ID_DOMAIN) ? u.localId : null;
}
async function emailOf(env, token, sid) {
  const r = await fetch(`${authBase(env)}/v1/projects/${env.PROJECT_ID}/accounts:lookup`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ localId: [sid] }) });
  if (!r.ok) throw new Error('account ' + r.status);
  const u = ((await r.json()).users || [])[0];
  return (u && u.email || '').toLowerCase();
}
async function docOf(env, token, path, fields) {
  const r = await fetch(`${dbBase(env)}/v1/projects/${env.PROJECT_ID}/databases/(default)/documents/${path}?${fields.map((f) => 'mask.fieldPaths=' + f).join('&')}`, { headers: { authorization: 'Bearer ' + token } });
  if (r.status === 404) return {};
  if (!r.ok) throw new Error('doc ' + r.status);
  return (await r.json()).fields || {};
}
const str = (f) => (f && f.stringValue) || '';
const has = (f, id) => ((f && f.arrayValue && f.arrayValue.values) || []).some((v) => v.stringValue === id);

async function mayReset(env, token, me, sid) {
  const [u, email] = await Promise.all([docOf(env, token, 'users/' + sid, ['teacher', 'parent']), emailOf(env, token, sid)]);
  if (!email.endsWith(ID_DOMAIN)) return false;
  const col = str(u.teacher) === me ? 'classes' : str(u.parent) === me ? 'families' : '';
  return !!col && has((await docOf(env, token, `${col}/${me}`, ['students'])).students, sid);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin') || '', okOrigin = String(env.ORIGINS || '').split(/[\s,]+/).filter(Boolean).includes(origin);
    const head = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'Origin', ...(okOrigin ? { 'access-control-allow-origin': origin, 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' } : {}) };
    const out = (status, kod) => Response.json(kod ? { ok: false, kod } : { ok: true }, { status, headers: head });
    if (new URL(req.url).pathname !== '/tetapkan') return out(404, 'tiada');
    if (!okOrigin) return out(403, 'asal');
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head });
    if (req.method !== 'POST') return out(405, 'kaedah');
    try {
      const idToken = (/^Bearer ([\w.-]{20,4096})$/.exec(req.headers.get('authorization') || '') || [])[1];
      if (!idToken) return out(401, 'masuk');
      const text = await req.text(); if (text.length > 1000) return out(400, 'data');
      let d; try { d = JSON.parse(text); } catch (e) { return out(400, 'data'); }
      const { sid, pw } = d || {};
      if (typeof sid !== 'string' || !/^[A-Za-z0-9]{10,128}$/.test(sid)) return out(400, 'data');
      if (typeof pw !== 'string' || !/^\S{8,30}$/.test(pw)) return out(400, 'pw');
      const me = await callerOf(env, idToken);
      if (!me) return out(401, 'masuk');
      if (!(await env.HAD.limit({ key: me })).success) return out(429, 'had');
      const token = await accessToken(env);
      if (!(await mayReset(env, token, me, sid))) return out(403, 'bukan'); // same answer whatever the reason
      const r = await fetch(`${authBase(env)}/v1/projects/${env.PROJECT_ID}/accounts:update`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ localId: sid, password: pw }) });
      if (!r.ok) throw new Error('update ' + r.status);
      return out(200);
    } catch (e) {
      console.error('tetapkan:', e.message); // status codes only, no names, tokens or passwords
      return out(502, 'ralat');
    }
  },
};

/* MateMagik — 🌑 Blackgate: Curfew of the Cursed (live class game, kid-safe)
   A haunted-prison hidden-role party game for 4–30 players, no maths questions.
   The teacher's screen is the Overseer: it calls the night in the fixed order, resolves every power and keeps the secrets.
   Kid-safe wording: nobody is hurt — prisoners are "taken into the Dark Cell" at night or "locked in the Tower" by the day vote.
   Uses the live-game plumbing in live.js (window.LIVE_CORE): players, answers, roles, secret/key, timers. */
(function () {
  const L = (a, b) => window.L(a, b);
  const K = () => window.LIVE_CORE;
  const esc = (s) => K().esc(s);

  // ---------- the deck ----------
  // f: c = The Condemned, s = The Stalkers, o = The Outcasts. hunt: wakes with the Stalker pack to choose tonight's target.
  // act: the role picks one player at night (verb shown on the phone).
  const R = {
    weaver: { f: 's', hunt: 1, i: '🌑', en: 'The Shadow-Weaver', ms: 'Penenun Bayang', d: ['MALAM: Berburu bersama kumpulan Pemburu untuk membawa seorang banduan ke Sel Gelap.', 'NIGHT: Hunt with the Stalker pack to take 1 prisoner into the Dark Cell.'], q: ['"Siang, mereka pakai baju bernombor. Bila perintah berkurung bermula, bayang mereka hidup."', '"By day, they wear a numbered uniform. When curfew falls, their shadow wakes."'] },
    patriarch: { f: 's', hunt: 1, i: '🔴', en: 'The Pale Patriarch', ms: 'Datuk Pucat', d: ['SEKALI SEPERMAINAN: Isytihar <b>Perintah Berkurung Merah</b> — kumpulan Pemburu boleh membawa <b>2 banduan</b> malam itu. Kamu juga memutuskan undian seri kumpulan.', 'ONCE PER GAME: Declare a <b>Crimson Curfew</b> — the Stalkers take <b>2 prisoners</b> tonight. You also break the pack\'s ties.'], q: ['"Bila siren merah berbunyi, tiada pintu sel yang bertahan."', '"When the red sirens wail, no cell door in Blackgate holds."'] },
    silence: { f: 's', hunt: 1, act: 1, i: '🤫', en: 'The Silence-Cursed', ms: 'Si Sumpahan Senyap', d: ['MALAM: Sumpah 1 banduan — kuasa malamnya gagal tanpa dia sedari. (Kamu juga berburu bersama kumpulan.)', 'NIGHT: Hex 1 prisoner — their night power fails without them knowing. (You also hunt with the pack.)'], q: ['"Mantera kamu gagal dalam gelap, dan kamu langsung tidak perasan."', '"Your spell fails in the dark, and you never notice."'] },
    turncoat: { f: 's', hunt: 1, i: '🎭', en: 'The Turncoat', ms: 'Si Talam Dua Muka', d: ['PASIF: Kelihatan <b>Bersih</b> kepada Pengintip. SEKALI: Tukar 2 nombor sel — kuasa malam yang menyasar A kena B, dan sebaliknya.', 'PASSIVE: Appears <b>Clean</b> to the Keyhole Seer. ONCE: Swap 2 cell numbers — night powers aimed at A hit B, and the other way round.'], q: ['"Lencana di dadanya berkilat bersih, tetapi kasutnya penuh lumpur malam."', '"The badge on their chest gleams clean, but their boots are muddy from the night."'] },
    trick: { f: 's', i: '🃏', en: 'The Grinning Trickster', ms: 'Badut Menyeringai', d: ['PASIF: Menang bersama Pemburu. Kelihatan <b>Bersih</b>. Tiada perburuan — buat kecoh dan tuduh orang yang tidak bersalah!', 'PASSIVE: Wins with the Stalkers. Appears <b>Clean</b>. No hunting — stir up confusion and blame the innocent!'], q: ['"Dia ketawa sambil berharap semua orang mengundi banduan yang salah."', '"They giggle, hoping everyone votes for the wrong prisoner."'] },
    iron: { f: 'c', act: 1, i: '🗝️', en: 'The Iron Key', ms: 'Kunci Besi', d: ['MALAM: Kunci 1 sel. Banduan itu <b>selamat sepenuhnya</b> malam ini, tetapi kuasanya juga terkunci.', 'NIGHT: Lock 1 cell. That prisoner is <b>completely safe</b> tonight, but their own power is locked too.'], q: ['"Selak besi tertutup. Selamat daripada gelap — dan terkurung bersama bunyi-bunyi aneh."', '"The heavy bolt slides shut. Safe from the dark — and stuck with the strange noises."'] },
    seer: { f: 'c', act: 1, i: '👁️', en: 'The Keyhole Seer', ms: 'Pengintip Lubang Kunci', d: ['MALAM: Intai 1 sel untuk tahu banduan itu <b>Bersih</b> atau <b>Tercemar</b>.', 'NIGHT: Peek through 1 keyhole to learn if the prisoner is <b>Clean</b> or <b>Tainted</b>.'], q: ['"Asap hitam keluar dari lubang kunci bila ada Pemburu di sebaliknya."', '"Black smoke curls from the keyhole whenever a Stalker breathes behind the door."'] },
    gate: { f: 'c', act: 1, i: '🛡️', en: 'The Gatekeeper', ms: 'Penjaga Pintu', d: ['MALAM: Kawal 1 sel. Jika Pemburu datang, kamu halau mereka. (Tidak boleh orang yang sama dua malam berturut-turut.)', 'NIGHT: Guard 1 cell. If the Stalkers come, you drive them back. (Not the same player two nights in a row.)'], q: ['"Besi berkarat bertembung dengan bayang di koridor yang gelap gelita."', '"Rusty steel meets shadow in the pitch-black corridor."'] },
    bone: { f: 'c', i: '🦴', en: 'The Bone-Reader', ms: 'Pembaca Tulang', d: ['MALAM 2+: Kamu tahu sama ada banduan yang dikurung di Menara semalam <b>Bersih</b> atau <b>Tercemar</b> (automatik).', 'NIGHT 2+: You learn whether yesterday\'s Tower prisoner was <b>Clean</b> or <b>Tainted</b> (automatic).'], q: ['"Tulang-tulang lama di penjara ini masih membisikkan kebenaran."', '"The old bones of this prison still whisper the truth."'] },
    inv: { f: 'c', i: '🔍', en: 'The Investigator', ms: 'Penyiasat', d: ['SIANG: Setiap pagi kamu tahu bagaimana banduan hilang semalam: <b>Bayang</b> (Pemburu), <b>Sumpahan</b> (Lintah) atau <b>Asap</b> (Suis Asap).', 'DAY: Each morning you learn how last night\'s prisoners vanished: <b>Shadows</b> (Stalkers), <b>Curse</b> (Leech) or <b>Smoke</b> (Smoke Switch).'], q: ['"Kesan cakar di dinding bercerita apa yang orang lain takut nak sebut."', '"Scratch marks on the wall tell a story the others are too scared to say."'] },
    rat: { f: 'c', i: '🐀', en: 'The Gutter Rat', ms: 'Tikus Longkang', d: ['MALAM 1: Kamu tahu peranan sebenar 1 pemain rawak. <b>SUMPAHAN:</b> Jika Pemburu menyerang kamu, kamu tidak hilang — kamu <b>sertai Pemburu</b>!', 'NIGHT 1: Learn 1 random player\'s true role. <b>CURSE:</b> If the Stalkers attack you, you don\'t vanish — you <b>join the Stalkers</b>!'], q: ['"Di Blackgate, yang selamat ialah yang paling cepat bertukar pihak."', '"In Blackgate, the safest one is whoever switches sides first."'] },
    smoke: { f: 'c', i: '💨', en: 'The Smoke Switch', ms: 'Suis Asap', d: ['PASIF: Jika kamu dikurung di Menara oleh undian, perangkap asap kamu menangkap <b>1 pemain</b> yang mengundi kamu.', 'PASSIVE: If the day vote locks you in the Tower, your smoke trap catches <b>1 player</b> who voted for you.'], q: ['"Kalau saya dikurung, seorang daripada kamu ikut bersama saya!"', '"If I get locked up, one of you is coming with me!"'] },
    sapper: { f: 'c', i: '👻', en: "Sappers' Ghost", ms: 'Hantu Terowong', d: ['SEKALI SEPERMAINAN: Semasa undian siang, runtuhkan terowong untuk <b>membatalkan</b> hukuman Menara hari itu.', 'ONCE PER GAME: During a day vote, collapse a tunnel to <b>cancel</b> that day\'s Tower lock completely.'], q: ['"Debu memenuhi bilik dan banduan itu hilang di bawah lantai."', '"Dust fills the room as the prisoner slips away beneath the floor."'] },
    terror: { f: 'c', i: '😱', en: 'The Night-Terror', ms: 'Mimpi Ngeri', d: ['MALAM: Kamu nampak 3 nama dalam mimpi — sekurang-kurangnya 1 daripadanya <b>Tercemar</b> (automatik).', 'NIGHT: You see 3 names in a dream — at least 1 of them is <b>Tainted</b> (automatic).'], q: ['"Tiga wajah muncul dalam mimpimu. Salah seorang menyimpan rahsia."', '"Three faces appear in your dream. One of them is hiding a secret."'] },
    caged: { f: 'c', i: '⛓️', en: 'The Caged', ms: 'Banduan Biasa', d: ['TIADA KUASA: Bertahan, cari Pemburu dan undi mereka ke Menara!', 'NO POWER: Survive the curfew, find the Stalkers and vote them into the Tower!'], q: ['"Tiada senjata, tiada perisai — cuma akal dan kawan-kawan."', '"No weapon, no shield — just your wits and your friends."'] },
    leech: { f: 'o', act: 1, i: '🌀', en: 'The Leech', ms: 'Lintah Sumpahan', d: ['MALAM: Sumpah 1 banduan — dia tertidur lena pada <b>akhir malam berikutnya</b>, kecuali kamu dikurung di Menara dahulu. MENANG: tinggal 2 orang terakhir.', 'NIGHT: Curse 1 prisoner — they fall into a deep sleep at the <b>end of the next night</b>, unless you are locked in the Tower first. WIN: be one of the last 2.'], q: ['"Dua titik kecil bercahaya. Esok malam, dia akan tertidur lena."', '"Two tiny glowing dots. By tomorrow night, they\'ll be fast asleep."'] },
    preacher: { f: 'o', act: 1, i: '🔆', en: 'The Rune-Preacher', ms: 'Pendakwah Rune', d: ['MALAM: Lukis rune bercahaya pada 1 banduan. <b>Menang seorang</b> serta-merta jika semua banduan lain yang masih ada mempunyai rune kamu.', 'NIGHT: Paint a glowing rune on 1 prisoner. <b>Win alone</b> at once if every other remaining prisoner carries your rune.'], q: ['"Berlutut dalam gelap, dan rune itu akan bersinar untukmu."', '"Kneel in the dark, and the rune will glow for you."'] },
    ferry: { f: 'o', i: '⛵', en: 'The Ferryman', ms: 'Tukang Perahu', d: ['MENANG SEORANG: Kamu ada 2 tiket rahsia (2 nama). Menang serta-merta jika kedua-duanya keluar dari permainan sebelum Hari 5.', 'SOLO WIN: You hold 2 secret tickets (2 names). Win at once if both are out of the game before Day 5.'], q: ['"Dua syiling dalam poket. Dua nama di dinding sel."', '"Two coins in your pocket. Two names scratched on your cell wall."'] },
    tether: { f: 'o', i: '🔗', en: 'The Soul-Tethered', ms: 'Jiwa Terikat', d: ['TERIKAT: Kamu terikat dengan 1 pasangan. Jika seorang keluar, seorang lagi juga keluar. Menang jika kamu berdua yang terakhir tinggal.', 'LINKED: Bound to 1 partner. If one is out, the other is out too. Win if you two are the last ones left.'], q: ['"Satu degupan jantung dikongsi dua sel."', '"One heartbeat shared across two cells."'] },
  };
  // each role has an animal companion and a rarity (sets the border & sparkle)
  const PET = { weaver: ['🐺', 'rare'], patriarch: ['🦇', 'legend'], silence: ['🐍', 'epic'], turncoat: ['🦎', 'epic'], trick: ['🦝', 'epic'], iron: ['🐢', 'rare'], seer: ['🦉', 'epic'], gate: ['🐻', 'rare'], bone: ['🐘', 'rare'], inv: ['🐕', 'rare'], rat: ['🐀', 'epic'], smoke: ['🦨', 'rare'], sapper: ['🦫', 'epic'], terror: ['🐈‍⬛', 'epic'], caged: ['🐑', 'common'], leech: ['🪼', 'epic'], preacher: ['🦚', 'legend'], ferry: ['🦦', 'legend'], tether: ['🐧', 'legend'] };
  const RAR = { common: ['Biasa', 'Common', 1], rare: ['Jarang', 'Rare', 2], epic: ['Epik', 'Epic', 3], legend: ['Legenda', 'Legendary', 4] };
  const petHtml = (r) => { if (MAT) return matPet(r); const [a, rar] = PET[r] || ['✨', 'common']; return `<div class="bg-pet"><i class="bg-aura"></i><span class="bg-ani">${a}</span><span class="bg-rbadge">${R[r] ? R[r].i : ''}</span></div><div class="bg-stars">${'★'.repeat(RAR[rar][2])}<small>${L(RAR[rar][0], RAR[rar][1])}</small></div>`; };
  // Mature Mode (Menengah): a cinematic noir dossier look — sigil rings, clearance levels, CLASSIFIED stamp, film grain
  let MAT = false;
  const TIER = { common: ['TAHAP I', 'LEVEL I', 1], rare: ['TAHAP II', 'LEVEL II', 2], epic: ['TAHAP III', 'LEVEL III', 3], legend: ['OMEGA', 'OMEGA', 4] };
  const code = (r) => 'BG-' + String(Object.keys(R).indexOf(r) + 1).padStart(3, '0');
  const sigilSvg = '<svg class="bg-ring" viewBox="0 0 100 100" aria-hidden="true"><g class="r1"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="43" class="tk"/></g><g class="r2"><circle cx="50" cy="50" r="33" class="tk2"/><circle cx="50" cy="50" r="27" class="dial"/><line x1="79.0" y1="50.0" x2="87.0" y2="50.0"/><line x1="70.5" y1="70.5" x2="76.2" y2="76.2"/><line x1="50.0" y1="79.0" x2="50.0" y2="87.0"/><line x1="29.5" y1="70.5" x2="23.8" y2="76.2"/><line x1="21.0" y1="50.0" x2="13.0" y2="50.0"/><line x1="29.5" y1="29.5" x2="23.8" y2="23.8"/><line x1="50.0" y1="21.0" x2="50.0" y2="13.0"/><line x1="70.5" y1="29.5" x2="76.2" y2="23.8"/></g></svg>';
  const matPet = (r) => { const [a, rar] = PET[r] || ['✨', 'common'], t = TIER[rar]; return `<div class="bg-pet sig">${sigilSvg}<span class="bg-ani">${a}</span><span class="bg-rbadge">${R[r] ? R[r].i : ''}</span></div><div class="bg-tier"><i>${'▰'.repeat(t[2])}${'▱'.repeat(4 - t[2])}</i><small>${L('KELULUSAN', 'CLEARANCE')} · ${L(t[0], t[1])}</small></div>`; };
  const caseHead = (r) => (MAT ? `<i class="bg-scanl"></i><small class="bg-case">BLACKGATE PENITENTIARY // ${L('FAIL', 'FILE')} ${code(r)}</small><i class="bg-stamp">${L('SULIT', 'CLASSIFIED')}</i>` : '<small class="bg-case">BLACKGATE // CASE FILE</small>');
  const FX = (g) => `<div class="bg-mfx s-${g.state || ''}" aria-hidden="true"><i class="fog f1"></i><i class="fog f2"></i><i class="beam"></i><i class="vig"></i></div>`;
  const sparks = '<i class="bg-spark"></i><i class="bg-spark"></i><i class="bg-spark"></i><i class="bg-spark"></i><i class="bg-spark"></i><i class="bg-spark"></i>';
  const FACT = { c: { ms: 'Banduan', en: 'The Condemned', cls: 'condemned' }, s: { ms: 'Pemburu Bayang', en: 'The Stalkers', cls: 'stalker' }, o: { ms: 'Orang Buangan', en: 'The Outcasts', cls: 'outcast' } };
  const HOW = { shadow: ['🌑 Bayang (Pemburu)', '🌑 Shadows (Stalkers)'], leech: ['🌀 Sumpahan (Lintah)', '🌀 Curse (Leech)'], smoke: ['💨 Asap (Suis Asap)', '💨 Smoke (Smoke Switch)'], tether: ['🔗 Ikatan jiwa terputus', '🔗 Soul-tether broke'], vote: ['🗼 Menara', '🗼 Tower'] };
  const rName = (r) => (R[r] ? `${R[r].i} ${L(R[r].ms, R[r].en)}` : '');

  // Which roles are in play for n players: specials join as the group grows; Stalkers are about 1 in 4.5; everyone else is The Caged.
  const ORDER = [['seer', 4], ['gate', 5], ['iron', 6], ['bone', 8], ['silence', 9], ['leech', 10], ['inv', 11], ['trick', 12], ['terror', 13], ['smoke', 14], ['patriarch', 15], ['rat', 16], ['preacher', 17], ['sapper', 18], ['turncoat', 19], ['ferry', 20], ['tether', 22]];
  function deck(n) {
    const out = [];
    ORDER.forEach(([r, min]) => { if (n >= min) { out.push(r); if (r === 'tether') out.push('tether'); } });
    const stalkers = Math.max(1, Math.round(n / 4.5)), special = out.filter((r) => R[r].f === 's').length;
    for (let k = 0; k < Math.max(1, stalkers - special); k++) out.push('weaver');
    while (out.length < n) out.push('caged');
    return out.slice(0, n);
  }

  // ---------- helpers (host) ----------
  const H = () => K().LV.h;
  const base = () => K().gref(H().db, H().pin);
  const P = () => H().players;
  const alive = () => Object.keys(P()).filter((id) => (P()[id].status || 'awake') !== 'out');
  const nm = (id) => (P()[id] ? P()[id].name : '?');
  const B = () => H().key.bg;
  const roleOf = (id) => (H().key.roles || {})[id];
  const teamOf = (id) => (B().team && B().team[id]) || (R[roleOf(id)] ? R[roleOf(id)].f : 'c');
  const hunter = (id) => teamOf(id) === 's' && roleOf(id) !== 'trick';
  // what the Keyhole Seer sees (Turncoat & Trickster read Clean) / what is really true (Night-Terror, Bone-Reader)
  const seerTainted = (id) => hunter(id) && roleOf(id) !== 'turncoat';
  const realTainted = (id) => teamOf(id) === 's';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const durOf = (g, kind) => (kind === 'vote' ? g.durV || 60 : g.durN || g.dur || 40);
  const note = (b, id, n) => b.update(base().collection('roles').doc(id), { notes: firebase.firestore.FieldValue.arrayUnion(n) });

  // ---------- start: deal the cards ----------
  async function start() {
    const h = H(), ids = Object.keys(h.players);
    if (ids.length < 4) return window.MM.toast(L('Blackgate perlukan sekurang-kurangnya 4 pemain (paling seronok 8+).', 'Blackgate needs at least 4 players (best with 8+).'));
    if (ids.length > 30) return window.MM.toast(L('Paling banyak 30 pemain. Keluarkan beberapa pemain dengan ✕.', 'At most 30 players. Remove some with ✕.'));
    const cards = shuffle(deck(ids.length)), order = shuffle(ids), roles = {};
    order.forEach((id, k) => (roles[id] = cards[k]));
    const name = (id) => h.players[id].name;
    const hunters = ids.filter((id) => R[roles[id]].f === 's' && roles[id] !== 'trick');
    const bg = { team: {}, bitten: {}, branded: [], lastGuard: '', used: {}, lastLocked: null, ferry: [], tether: [], outs: {}, round: 0 };
    const tethers = ids.filter((id) => roles[id] === 'tether'); if (tethers.length === 2) bg.tether = tethers;
    const b = h.db.batch(), bs = base();
    ids.forEach((id) => {
      const r = roles[id], doc = { role: r, mates: [], notes: [], noGuard: '', used: false, team: R[r].f };
      if (hunters.includes(id)) doc.mates = hunters.filter((x) => x !== id).map(name);
      if (r === 'tether') doc.mates = tethers.filter((x) => x !== id).map(name);
      if (r === 'rat') { const o = ids.filter((x) => x !== id), x = pick(o); doc.notes = [{ k: 'rat', n: name(x), role: roles[x], r: 1 }]; }
      if (r === 'ferry') { bg.ferry = shuffle(ids.filter((x) => x !== id)).slice(0, 2); doc.notes = [{ k: 'ferry', ns: bg.ferry.map(name), r: 0 }]; }
      b.set(bs.collection('roles').doc(id), doc);
      b.update(bs.collection('players').doc(id), { status: 'awake', ok: 0, out: null });
    });
    b.set(bs.collection('secret').doc('key'), { qs: [], roles, bg }, { merge: true });
    const counts = {}; cards.forEach((r) => (counts[r] = (counts[r] || 0) + 1));
    b.update(bs, { state: 'role', round: 1, count: ids.length, deck: counts, news: null, only: null });
    await b.commit(); h.key = { ...(h.key || {}), roles, bg };
    if (H().g.mature) K().say(L('Blackgate Penitentiary. Fail sulit telah dibuka. Malam ini lampu akan padam dan pintu besi akan terkunci. Baca fail rahsia kamu di telefon. Jangan percaya sesiapa.', 'Blackgate Penitentiary. The classified files are open. Tonight the lights go out and the iron doors lock. Read your secret file on your phone. Trust no one.'));
    else K().say(L('Selamat datang ke Blackgate. Perintah berkurung hampir bermula… Setiap banduan, lihat kad peranan rahsia kamu di telefon. Jangan tunjuk kepada sesiapa!', 'Welcome to Blackgate. Curfew is about to begin… Every prisoner, look at your secret role card on your phone. Don\'t show anyone!'));
  }

  // ---------- phases ----------
  async function phase(kind, only) {
    const h = H(), g = h.g, r = g.round;
    h.resolving = false;
    const i = (kind === 'night' ? 'n' : only ? 'r' : 'v') + r;
    await base().update({ state: kind, i, dur: durOf(g, kind), t0: firebase.firestore.FieldValue.serverTimestamp(), only: only || null, q: null });
    K().beep('tick');
    if (g.mature) K().say(kind === 'night'
      ? L(`Malam ${r}. Siren berbunyi. Lampu padam. Pintu besi dikunci. Yang ada kuasa, bertindak dalam diam. Yang lain, tekan tidur.`, `Night ${r}. The sirens wail. The lights die. The iron doors lock. If you hold a power, act in silence. Everyone else, tap sleep.`)
      : only ? L('Undian semula. Hanya antara yang seri. Pilih dengan teliti.', 'Revote. Only between the tied. Choose carefully.') : L('Mahkamah Menara bersidang. Kemukakan bukti, buat tuduhan, kemudian undi.', 'The Tower court is in session. Present your evidence, make your accusation, then vote.'));
    else K().say(kind === 'night'
      ? L(`Malam ${r}. Perintah berkurung bermula! Semua banduan, tutup mata dan gunakan telefon. Yang ada kuasa, gunakan sekarang. Yang tiada kuasa, tekan tidur.`, `Night ${r}. Curfew begins! Every prisoner, close your eyes and use your phone. If you have a power, use it now. If not, tap sleep.`)
      : only ? L('Undian semula! Hanya antara pemain yang seri.', 'Revote! Only between the tied players.') : L('Masa mengundi! Siapa yang patut dikurung di Menara?', 'Time to vote! Who should be locked in the Tower?'));
  }

  // demo players act on their own
  function bots() {
    const h = H(), g = h.g, al = alive();
    alive().filter(K().isBot).forEach((id) => {
      const r = roleOf(id), others = al.filter((x) => x !== id), t = { act: '', kill: '', vote: '', a: '', b: '' };
      let c = 0;
      if (g.state === 'night') {
        if (R[r] && R[r].act) t.act = pick(r === 'gate' ? al.filter((x) => x !== B().lastGuard) : others) || '';
        if (hunter(id)) t.kill = pick(others.filter((x) => !hunter(x))) || '';
        if (r === 'patriarch' && !B().used.patriarch && Math.random() < 0.25) c = 1;
        if (r === 'turncoat' && !B().used.turncoat && Math.random() < 0.25 && others.length >= 2) { c = 1; const s = shuffle(others); t.a = s[0]; t.b = s[1]; }
      } else {
        const pool = g.only ? g.only.filter((x) => x !== id && al.includes(x)) : others;
        t.vote = Math.random() < 0.9 ? pick(pool) || '' : '';
        if (r === 'sapper' && !B().used.sapper && Math.random() < 0.1) c = 1;
      }
      h.answers[id] = { uid: id, i: g.i, c, target: t };
    });
  }

  async function resolve() {
    const g = H().g;
    if (g.state === 'night') return night();
    if (g.state === 'vote') return vote();
  }

  // ---------- night: the Overseer's exact order ----------
  async function night() {
    const h = H(), g = h.g, bg = B(), r = g.round, A = h.answers, b = h.db.batch(), bs = base();
    const al = new Set(alive()), isAl = (x) => !!x && al.has(x);
    const by = (role) => [...al].filter((id) => roleOf(id) === role);
    const ans = (id) => (A[id] && A[id].target && typeof A[id].target === 'object' ? A[id] : null);
    const outs = []; // [id, how]
    const blocked = new Set(), immune = new Set(); let saved = 0;
    // 1. Turncoat: swap two cells (every later action aimed at A hits B and vice versa)
    const sw = {};
    by('turncoat').forEach((id) => { const a = ans(id); if (a && a.c === 1 && !bg.used.turncoat && isAl(a.target.a) && isAl(a.target.b) && a.target.a !== a.target.b) { sw[a.target.a] = a.target.b; sw[a.target.b] = a.target.a; bg.used.turncoat = true; b.update(bs.collection('roles').doc(id), { used: true }); } });
    const S = (x) => sw[x] || x;
    const can = (id) => !blocked.has(id);
    // 2. Iron Key: solitary — safe from everything tonight, own power blocked
    by('iron').forEach((id) => { const a = ans(id); if (a && isAl(a.target.act) && a.target.act !== id) { const t = S(a.target.act); immune.add(t); blocked.add(t); } });
    // 3. Silence-Cursed: hex — the target's power fails silently
    by('silence').forEach((id) => { const a = ans(id); if (can(id) && a && isAl(a.target.act) && a.target.act !== id) blocked.add(S(a.target.act)); });
    // 4. Gatekeeper: guard from the Stalkers (not the same player two nights running)
    let guard = null, chosenGuard = '';
    by('gate').forEach((id) => { const a = ans(id); if (can(id) && a && isAl(a.target.act) && a.target.act !== bg.lastGuard) { chosenGuard = a.target.act; guard = S(a.target.act); } });
    // 5. The Stalkers: one target (two on a Crimson Curfew); the Pale Patriarch breaks ties
    const tally = {}; let patVote = null, crimson = false;
    [...al].filter((id) => hunter(id) && can(id)).forEach((id) => {
      const a = ans(id); if (!a || !isAl(a.target.kill) || hunter(a.target.kill)) return;
      const t = S(a.target.kill); tally[t] = (tally[t] || 0) + 1;
      if (roleOf(id) === 'patriarch') { patVote = t; if (a.c === 1 && !bg.used.patriarch) { crimson = true; bg.used.patriarch = true; b.update(bs.collection('roles').doc(id), { used: true }); } }
    });
    const top = (ex) => { const e = Object.entries(tally).filter(([x]) => x !== ex).sort((p, q) => q[1] - p[1]); if (!e.length) return null; const tied = e.filter((x) => x[1] === e[0][1]).map((x) => x[0]); if (tied.length === 1) return tied[0]; return patVote && tied.includes(patVote) && patVote !== ex ? patVote : null; };
    const victims = []; const v1 = top(null); if (v1) victims.push(v1); if (crimson) { const v2 = top(v1); if (v2) victims.push(v2); }
    const convert = [];
    victims.forEach((v) => {
      if (immune.has(v) || v === guard) { saved++; return; }
      if (roleOf(v) === 'rat' && teamOf(v) !== 's') { convert.push(v); return; }
      outs.push([v, 'shadow']);
    });
    // 6. The Leech: curse — falls asleep at the end of the NEXT night
    by('leech').forEach((id) => { const a = ans(id); if (can(id) && a && isAl(a.target.act) && a.target.act !== id) { const t = S(a.target.act); if (!immune.has(t)) bg.bitten[t] = r; } });
    // 7. The Rune-Preacher: paint a rune
    by('preacher').forEach((id) => { const a = ans(id); if (can(id) && a && isAl(a.target.act) && a.target.act !== id) { const t = S(a.target.act); if (!immune.has(t) && !bg.branded.includes(t)) bg.branded.push(t); } });
    // 8. Keyhole Seer
    by('seer').forEach((id) => { const a = ans(id); if (can(id) && a && isAl(a.target.act) && a.target.act !== id) { const t = S(a.target.act); note(b, id, { k: 'seer', n: nm(t), v: seerTainted(t) ? 1 : 0, r }); } });
    // 9. Bone-Reader (night 2+): yesterday's Tower prisoner
    if (r >= 2 && bg.lastLocked) by('bone').forEach((id) => { if (can(id)) note(b, id, { k: 'bone', n: bg.lastLocked.name, v: bg.lastLocked.t ? 1 : 0, r }); });
    // 10. Night-Terror: 3 names, at least 1 Tainted
    by('terror').forEach((id) => {
      if (!can(id)) return; const pool = [...al].filter((x) => x !== id), bad = pool.filter(realTainted); if (!bad.length) return;
      const one = pick(bad), rest = shuffle(pool.filter((x) => x !== one)).slice(0, 2); note(b, id, { k: 'terror', ns: shuffle([one, ...rest]).map(nm), r });
    });
    // the Leech's curse from last night takes effect (an Iron Key lock delays it one more night)
    Object.entries(bg.bitten).forEach(([t, br]) => { if (br === r - 1 && isAl(t)) { if (immune.has(t)) bg.bitten[t] = r; else { if (!outs.some((o) => o[0] === t)) outs.push([t, 'leech']); delete bg.bitten[t]; } } else if (!isAl(t)) delete bg.bitten[t]; });
    // the Gutter Rat joins the pack
    convert.forEach((v) => {
      bg.team[v] = 's';
      const hs = [...al].filter((x) => hunter(x) || x === v);
      b.update(bs.collection('roles').doc(v), { team: 's', mates: hs.filter((x) => x !== v).map(nm), notes: firebase.firestore.FieldValue.arrayUnion({ k: 'turned', r }) });
      hs.filter((x) => x !== v).forEach((x) => b.update(bs.collection('roles').doc(x), { mates: firebase.firestore.FieldValue.arrayUnion(nm(v)) }));
    });
    finishOuts(outs, b, bs, r, 'night');
    // Investigator: how each one vanished
    const gone = outs.map(([id, how]) => ({ n: nm(id), how }));
    by('inv').forEach((id) => { if (!outs.some((o) => o[0] === id) && gone.length) note(b, id, { k: 'inv', list: gone, r }); });
    // Gatekeeper may not pick the same player tomorrow
    bg.lastGuard = chosenGuard;
    by('gate').forEach((id) => b.update(bs.collection('roles').doc(id), { noGuard: chosenGuard }));
    b.set(bs.collection('secret').doc('key'), { bg }, { merge: true });
    const news = { outs: outs.map(([id]) => nm(id)), saved, r };
    b.update(bs, { state: 'day', news, only: null });
    await b.commit();
    K().say(news.outs.length ? L(`Pagi tiba di Blackgate. Sel ${news.outs.join(' dan ')} kosong… mereka telah dibawa ke Sel Gelap.`, `Morning comes to Blackgate. ${news.outs.join(' and ')}'s cell is empty… they were taken into the Dark Cell.`) : saved ? L('Pagi tiba! Pemburu datang malam tadi, tetapi pintu sel tetap bertahan. Semua selamat!', 'Morning! The Stalkers came last night, but the cell doors held. Everyone is safe!') : L('Pagi tiba! Malam yang sunyi — semua banduan masih ada.', 'Morning! A quiet night — every prisoner is still here.'));
    setTimeout(win, 300);
  }

  // mark players out (and anyone soul-tethered to them); remembers how, for the Investigator and the end screen
  function finishOuts(outs, b, bs, r, when) {
    const bg = B();
    for (let k = 0; k < outs.length; k++) {
      const [id] = outs[k];
      if (bg.tether.includes(id)) { const o = bg.tether.find((x) => x !== id); if (o && (P()[o].status || 'awake') !== 'out' && !outs.some((x) => x[0] === o)) outs.push([o, 'tether']); }
    }
    outs.forEach(([id, how]) => { bg.outs[id] = { r, how }; P()[id].status = 'out'; b.update(bs.collection('players').doc(id), { status: 'out', out: { r, when } }); if (roleOf(id) === 'leech') bg.bitten = {}; });
  }

  // ---------- day vote: lock someone in the Tower ----------
  async function vote() {
    const h = H(), g = h.g, bg = B(), r = g.round, A = h.answers, b = h.db.batch(), bs = base();
    const al = alive(), only = g.only;
    const tally = {}, voters = {};
    let cancel = false;
    al.forEach((id) => {
      const a = A[id]; if (!a || !a.target || typeof a.target !== 'object') return;
      if (roleOf(id) === 'sapper' && a.c === 1 && !bg.used.sapper) { cancel = true; bg.used.sapper = true; b.update(bs.collection('roles').doc(id), { used: true }); }
      const t = a.target.vote; if (!t || t === id || !al.includes(t) || (only && !only.includes(t))) return;
      tally[t] = (tally[t] || 0) + 1; (voters[t] = voters[t] || []).push(id);
    });
    const list = Object.entries(tally).sort((p, q) => q[1] - p[1]);
    // how many go to the Tower: 1, or 2 on Days 1–3 with 20+ prisoners (Double Gallows). A revote fills only the spots still open.
    const slots = only ? (bg.slots || 1) : (al.length >= 20 && r <= 3 ? 2 : 1);
    let locked = [], tie = null;
    let k = 0;
    while (locked.length < slots && k < list.length) {
      const v = list[k][1], group = list.filter((x) => x[1] === v).map((x) => x[0]);
      if (locked.length + group.length <= slots) { locked.push(...group); k += group.length; continue; }
      tie = group; break; // more tied players than open spots
    }
    if (tie && only) tie = null; // still tied after the revote → none of the tied players is locked (a clear leader still goes)
    bg.slots = tie ? slots - locked.length : 0;
    if (cancel) { locked = []; tie = null; bg.slots = 0; }
    const outs = locked.map((id) => [id, 'vote']);
    let smoke = null;
    locked.forEach((id) => { if (roleOf(id) === 'smoke' && voters[id] && voters[id].length) { const v = pick(voters[id].filter((x) => !locked.includes(x))); if (v) { smoke = v; outs.push([v, 'smoke']); } } });
    if (locked.length) { const l = locked[0]; bg.lastLocked = { name: nm(l), t: hunter(l) ? 1 : 0 }; } else bg.lastLocked = null;
    finishOuts(outs, b, bs, r, 'vote');
    b.set(bs.collection('secret').doc('key'), { bg }, { merge: true });
    const verdict = { tally: list.map(([id, n]) => ({ name: nm(id), n })), locked: locked.map(nm), smoke: smoke ? nm(smoke) : null, cancel, tie: tie ? tie.map((id) => ({ id, name: nm(id) })) : null, extra: outs.filter((o) => o[1] === 'tether').map((o) => nm(o[0])) };
    b.update(bs, { state: 'verdict', verdict });
    await b.commit();
    K().say(cancel ? L('Terowong runtuh! Debu memenuhi bilik — hukuman Menara hari ini dibatalkan.', 'A tunnel collapses! Dust fills the room — today\'s Tower lock is cancelled.')
      : tie ? (locked.length ? L(`${verdict.locked.join(' dan ')} dikurung di Menara. `, `${verdict.locked.join(' and ')} is locked in the Tower. `) : '') + L('Undian seri! Setiap pemain yang seri, ada 15 saat untuk membela diri.', 'A tie! Each tied player gets 15 seconds to defend themselves.')
        : locked.length ? L(`${verdict.locked.join(' dan ')} dikurung di Menara.`, `${verdict.locked.join(' and ')} ${locked.length > 1 ? 'are' : 'is'} locked in the Tower.`) + (smoke ? L(` Perangkap asap! ${verdict.smoke} turut terperangkap!`, ` A smoke trap! ${verdict.smoke} is caught too!`) : '')
          : L('Tiada siapa dikurung hari ini.', 'Nobody is locked up today.'));
    setTimeout(win, 300);
  }

  // ---------- who wins? (solo Outcasts first, then the Stalkers, then the Condemned) ----------
  async function win() {
    const h = H(), bg = B(), g = h.g; if (!g || g.state === 'end') return;
    const al = alive(), has = (role) => al.find((id) => roleOf(id) === role);
    let w = null, winners = [];
    const pr = has('preacher'); if (pr && al.length > 1 && al.filter((x) => x !== pr).every((x) => bg.branded.includes(x))) { w = 'preacher'; winners = [pr]; }
    const fe = has('ferry'); if (!w && fe && bg.ferry.length === 2 && bg.ferry.every((x) => bg.outs[x] && bg.outs[x].r <= 4)) { w = 'ferry'; winners = [fe]; }
    if (!w && bg.tether.length === 2 && al.length === 2 && bg.tether.every((x) => al.includes(x))) { w = 'tether'; winners = bg.tether.slice(); }
    const le = has('leech'); if (!w && le && al.length <= 2) { w = 'leech'; winners = [le]; }
    if (!w) {
      const hunters = al.filter(hunter), stalk = al.filter((x) => teamOf(x) === 's');
      if (hunters.length && stalk.length >= al.length - stalk.length) { w = 's'; winners = Object.keys(h.players).filter((x) => teamOf(x) === 's'); }
      else if (!hunters.length && !le) { w = 'c'; winners = Object.keys(h.players).filter((x) => teamOf(x) === 'c'); }
    }
    if (!w) return;
    const reveal = Object.entries(h.players).map(([id, p]) => ({ name: p.name, role: roleOf(id), team: teamOf(id), out: bg.outs[id] || null, won: winners.includes(id) }));
    await base().update({ state: 'end', i: '', win: w, winners, reveal });
    K().say({ c: L('Semua Pemburu Bayang telah ditemui! Fajar menyinsing di Blackgate — Banduan menang!', 'Every Stalker has been found! Dawn breaks over Blackgate — the Condemned win!'), s: L('Bayang-bayang menguasai Blackgate… Pemburu menang!', 'The shadows rule Blackgate… the Stalkers win!'), preacher: L('Semua banduan bercahaya dengan rune! Pendakwah Rune menang seorang!', 'Every prisoner glows with the rune! The Rune-Preacher wins alone!'), ferry: L('Perahu belayar dengan dua tiketnya! Tukang Perahu menang!', 'The boat sails with both tickets! The Ferryman wins!'), tether: L('Dua jiwa terikat bertahan hingga akhir! Mereka menang bersama!', 'Two linked souls lasted to the end! They win together!'), leech: L('Lintah Sumpahan bertahan hingga akhir! Lintah menang!', 'The Leech lasted to the end! The Leech wins!') }[w]);
  }

  // ---------- host screens ----------
  const cellGrid = (g) => {
    const h = H(), P0 = h.players;
    return `<div class="bg-cells">${Object.entries(P0).sort((a, b) => (a[1].at || 0) - (b[1].at || 0)).map(([id, p], k) => { const out = (p.status || 'awake') === 'out'; return `<div class="bg-cell ${out ? 'out ' + (p.out && p.out.when) : ''}" style="--k:${k}"><span class="bg-no">${String(k + 1).padStart(2, '0')}</span><span class="bg-av">${out ? (p.out && p.out.when === 'vote' ? '🗼' : '🌑') : K().avatar(id)}</span><b>${esc(p.name)}</b></div>`; }).join('')}</div>`;
  };
  const deckChips = (g) => `<div class="bg-deck">${Object.entries(g.deck || {}).sort((a, b) => 'scoz'.indexOf(R[a[0]].f) - 'scoz'.indexOf(R[b[0]].f)).map(([r, n]) => `<button class="bg-dchip ${FACT[R[r].f].cls}" data-lv="bgshow" data-r="${r}">${R[r].i} ${L(R[r].ms, R[r].en)}${n > 1 ? ` ×${n}` : ''}</button>`).join('')}</div>`;
  const moon = (kind) => `<div class="bg-moon ${kind || ''}"><i class="bg-bars"></i><svg viewBox="0 0 40 60" class="bg-key"><path d="M20 4C11 4 4 11 4 20c0 6.5 4 12 9.5 14.5L9 56h22l-4.5-21.5C32 32 36 26.5 36 20 36 11 29 4 20 4z"/></svg></div>`;
  const dayMins = (n) => (n <= 6 ? 2 : n <= 15 ? 3 : 4);

  function hostBody(g, h) {
    MAT = !!g.mature;
    return (MAT ? FX(g) : '') + hostBody0(g, h) + (h.bgShow ? `<div class="bg-gal big" data-lv="bggalx"><div class="bg-galc one">${miniCard(h.bgShow, (g.deck || {})[h.bgShow], 0, true)}<button class="btn" data-lv="bggalx">✕ ${L('Tutup', 'Close')}</button></div></div>` : h.bgGal ? gallery(g, h.bgGal === 2) : '');
  }
  function hostBody0(g, h) {
    const n = alive().length, np = Object.keys(h.players).length;
    if (g.state === 'role') return `<div class="bg-scene"><div class="bg-fog"></div>${moon()}<h2 class="bg-title">BLACKGATE<small>${L('Perintah Berkurung Sumpahan', 'Curfew of the Cursed')}</small></h2>
      <p class="bg-lead">${L(`<b>${np}</b> banduan terperangkap di Blok Sel 13. Antara mereka ada <b>Pemburu Bayang</b> yang menyamar. Setiap malam mereka membawa seorang banduan ke <b>Sel Gelap</b>. Setiap siang, semua orang mengundi siapa yang dikurung di <b>Menara</b>.`, `<b>${np}</b> prisoners are trapped in Cellblock 13. Hidden among them are <b>Stalkers</b>. Each night they take one prisoner into the <b>Dark Cell</b>. Each day, everyone votes who gets locked in the <b>Tower</b>.`)}</p>
      <h3 class="bg-h">${L('Peranan dalam permainan ini', 'Roles in this game')}</h3>${deckChips(g)}
      <p class="fine">👆 ${L('Tekan mana-mana peranan untuk tunjuk kadnya di skrin.', 'Tap any role to show its card on the screen.')} <button class="btn sm" data-lv="bggal" data-all="0">📖 ${L('Tunjuk semua kad', 'Show all cards')}</button></p><p class="fine">📱 ${L('Semua: tekan kad di telefon untuk melihat peranan rahsia. Tutup skrin daripada kawan!', 'Everyone: tap the card on your phone to see your secret role. Hide your screen!')}</p>
      ${cellGrid(g)}<button class="btn primary big bg-go" data-lv="bgnight">🌙 ${L('Mula perintah berkurung (Malam 1)', 'Begin the curfew (Night 1)')}</button></div>`;
    if (g.state === 'night' || g.state === 'vote') {
      const N = g.state === 'night', humans = alive().filter((id) => !K().isBot(id)).length;
      return `<div class="bg-scene ${N ? 'night' : 'vote'}"><div class="bg-fog"></div>${N ? '<div class="bg-flash"></div>' : ''}
        <div class="lv-qhead"><span>${N ? `🌙 ${L('Malam', 'Night')} ${g.round}` : g.only ? `⚖️ ${L('Undian semula', 'Revote')}` : `🗼 ${L('Undian Menara', 'Tower vote')} · ${L('Hari', 'Day')} ${g.round}`}</span><span class="lv-time" id="lvTime">${g.dur}</span><span>📨 <b id="lvAns">${Object.keys(h.answers).length}/${humans}</b></span></div>
        ${N ? moon('pulse') : ''}
        <p class="bg-lead center">${N ? L('Semua banduan: <b>tutup mata</b> 🙈 dan guna telefon. Overseer memanggil peranan mengikut urutan — semuanya diselesaikan secara rahsia.', 'All prisoners: <b>close your eyes</b> 🙈 and use your phones. The Overseer calls every role in order — all resolved in secret.') : g.only ? L(`Pembelaan 15 saat setiap seorang, kemudian undi semula antara: <b>${g.only.map((x) => esc(nm(x))).join(', ')}</b>`, `15-second defence each, then revote between: <b>${g.only.map((x) => esc(nm(x))).join(', ')}</b>`) : L('Undi di telefon: siapa yang patut dikurung di Menara?', 'Vote on your phone: who should be locked in the Tower?')}${!N && n >= 20 && g.round <= 3 && !g.only ? `<br><b>🗼🗼 ${L('Tali Gantung Berganda: 2 undian tertinggi dikurung hari ini!', 'Double Gallows: the top 2 are locked up today!')}</b>` : ''}</p>
        ${N ? '' : cellGrid(g)}<div class="center"><button class="btn" data-lv="skip">⏭ ${L('Tamat masa sekarang', 'End time now')}</button></div></div>`;
    }
    if (g.state === 'day') {
      const nw = g.news || {}, m = dayMins(n);
      return `<div class="bg-scene day"><div class="bg-sun"></div><h2 class="bg-title sm">☀️ ${L('Pagi', 'Morning')} ${g.round}</h2>
        <div class="bg-news">${nw.outs && nw.outs.length ? nw.outs.map((x) => `<div class="bg-gone">🌑 <b>${esc(x)}</b> ${L('telah dibawa ke Sel Gelap.', 'was taken into the Dark Cell.')}</div>`).join('') : nw.saved ? `<div class="bg-safe">🛡️ ${L('Pemburu datang malam tadi… tetapi pintu sel tetap bertahan! Semua selamat.', 'The Stalkers came last night… but the cell doors held! Everyone is safe.')}</div>` : `<div class="bg-safe">🌫️ ${L('Malam yang sunyi. Semua banduan masih ada.', 'A quiet night. Every prisoner is still here.')}</div>`}</div>
        <p>💬 ${L(`Bincang: siapa Pemburu Bayang? (cadangan ${m} minit)`, `Discuss: who are the Stalkers? (suggested ${m} min)`)} <span class="bg-clock" id="bgClock" data-s="${m * 60}">${m}:00</span> <button class="btn sm" data-lv="bgclock">⏱️ ${L('Mula / henti', 'Start / stop')}</button></p>
        ${cellGrid(g)}<button class="btn primary big bg-go" data-lv="bgvote">🗼 ${L('Mula undian Menara', 'Start the Tower vote')}</button></div>`;
    }
    if (g.state === 'verdict') {
      const v = g.verdict || {}, max = Math.max(1, ...(v.tally || []).map((x) => x.n));
      return `<div class="bg-scene vote"><h2 class="bg-title sm">⚖️ ${L('Keputusan undian', 'Vote result')}</h2>
        ${(v.tally || []).length ? `<div class="bg-tally">${v.tally.map((t) => `<div class="bg-tbar"><span>${esc(t.name)}</span><i style="--w:${Math.round((t.n / max) * 100)}%"></i><b>${t.n}</b></div>`).join('')}</div>` : ''}
        <div class="bg-news">${v.cancel ? `<div class="bg-safe">👻 ${L('Terowong runtuh! Debu memenuhi bilik — <b>hukuman hari ini dibatalkan</b>.', 'A tunnel collapses! Dust fills the room — <b>today\'s lock is cancelled</b>.')}</div>`
          : v.tie ? `${(v.locked || []).map((x) => `<div class="bg-gone tower">🗼 <b>${esc(x)}</b> ${L('dikurung di Menara.', 'is locked in the Tower.')}</div>`).join('')}<div class="bg-safe">🤝 ${L('Undian seri antara', 'A tie between')} <b>${v.tie.map((x) => esc(x.name)).join(', ')}</b></div>`
            : (v.locked || []).length ? v.locked.map((x) => `<div class="bg-gone tower">🗼 <b>${esc(x)}</b> ${L('dikurung di Menara.', 'is locked in the Tower.')}</div>`).join('') : `<div class="bg-safe">🕊️ ${L('Tiada siapa dikurung hari ini.', 'Nobody is locked up today.')}</div>`}
          ${v.smoke ? `<div class="bg-gone">💨 ${L('Perangkap asap!', 'A smoke trap!')} <b>${esc(v.smoke)}</b> ${L('turut terperangkap.', 'is caught too.')}</div>` : ''}
          ${(v.extra || []).map((x) => `<div class="bg-gone">🔗 <b>${esc(x)}</b> ${L('pengsan bersama pasangan jiwanya.', 'faded away with their soul partner.')}</div>`).join('')}</div>
        <p class="fine">${L('Peranan banduan yang dikurung kekal rahsia sehingga tamat permainan.', 'The roles of locked-up prisoners stay secret until the game ends.')}</p>
        ${cellGrid(g)}${v.tie ? `<button class="btn primary big bg-go" data-lv="bgrevote">⚖️ ${L('Pembelaan 15 saat, kemudian undi semula', '15-second defence, then revote')}</button>` : `<button class="btn primary big bg-go" data-lv="bgnext">🌙 ${L('Malam seterusnya', 'Next night')}</button>`}</div>`;
    }
    if (g.state === 'end') {
      if (!h.confetti) { h.confetti = 1; window.MM.confetti(); }
      const title = { c: ['Fajar menyinsing — Banduan menang!', 'Dawn breaks — The Condemned win!'], s: ['Bayang menguasai Blackgate — Pemburu menang!', 'The shadows rule — The Stalkers win!'], preacher: ['Pendakwah Rune menang seorang!', 'The Rune-Preacher wins alone!'], ferry: ['Tukang Perahu menang!', 'The Ferryman wins!'], tether: ['Jiwa Terikat menang bersama!', 'The Soul-Tethered win together!'], leech: ['Lintah Sumpahan menang!', 'The Leech wins!'] }[g.win] || ['', ''];
      return `<div class="bg-scene ${g.win === 'c' ? 'day' : 'night'}">${g.win === 'c' ? '<div class="bg-sun"></div>' : moon()}<h2 class="bg-title sm">${L(...title)}</h2>
        <div class="bg-reveal">${(g.reveal || []).map((x, k) => `<div class="bg-mini ${FACT[x.team] ? FACT[x.team].cls : ''} ${x.won ? 'won' : ''} ${x.out ? 'gone' : ''}" style="--k:${k}"><span>${(PET[x.role] || [])[0] || ''}${R[x.role] ? R[x.role].i : ''}</span><b>${esc(x.name)}</b><small>${R[x.role] ? L(R[x.role].ms, R[x.role].en) : ''}</small>${x.out ? `<em>${L(...(HOW[x.out.how] || HOW.vote))}</em>` : ''}${x.won ? '<i>🏆</i>' : ''}</div>`).join('')}</div>
        <div class="actions-row center"><button class="btn primary" data-lv="again">🔁 ${L('Main lagi', 'Play again')}</button><button class="btn" data-lv="bgprint">🖨️ ${L('Cetak kad peranan', 'Print role cards')}</button></div></div>`;
    }
    return '';
  }

  // ---------- phone screens ----------
  const noteHtml = (x) => {
    if (x.k === 'seer') return `👁️ ${L('Malam', 'Night')} ${x.r}: <b>${esc(x.n)}</b> — ${x.v ? '🩸 ' + L('TERCEMAR', 'TAINTED') : '✨ ' + L('Bersih', 'Clean')}`;
    if (x.k === 'bone') return `🦴 ${L('Malam', 'Night')} ${x.r}: <b>${esc(x.n)}</b> ${L('(Menara) ialah', '(Tower) was')} ${x.v ? '🩸 ' + L('TERCEMAR', 'TAINTED') : '✨ ' + L('Bersih', 'Clean')}`;
    if (x.k === 'terror') return `😱 ${L('Malam', 'Night')} ${x.r}: <b>${x.ns.map(esc).join(', ')}</b> — ${L('sekurang-kurangnya seorang Tercemar', 'at least one is Tainted')}`;
    if (x.k === 'rat') return `🐀 <b>${esc(x.n)}</b> ${L('ialah', 'is')} ${rName(x.role)}`;
    if (x.k === 'ferry') return `⛵ ${L('Tiket rahsia kamu', 'Your secret tickets')}: <b>${x.ns.map(esc).join(' & ')}</b>`;
    if (x.k === 'inv') return `🔍 ${L('Pagi', 'Morning')} ${x.r}: ${x.list.map((y) => `<b>${esc(y.n)}</b> — ${L(...(HOW[y.how] || HOW.shadow))}`).join('; ')}`;
    if (x.k === 'turned') return `🐀➡️🌑 ${L('Pemburu menyerang kamu… kini kamu <b>sebahagian daripada Pemburu</b>! Berburu bersama mereka mulai malam ini.', 'The Stalkers attacked you… now you are <b>one of the Stalkers</b>! Hunt with them from tonight.')}`;
    return '';
  };
  function card(p, act) {
    const Rr = p.role; if (!Rr || !R[Rr.role]) return '';
    const d = R[Rr.role], fac = FACT[Rr.team || d.f], hunt = (Rr.team === 's' && Rr.role !== 'trick');
    const key = esc([Rr.role, Rr.team || '', (Rr.mates || []).join(','), (Rr.notes || []).length, MAT ? 1 : 0, window.LANG ? window.LANG() : ''].join('|'));
    return `<div class="bg-card ${p.flip ? 'flip' : ''} ${act ? 'act' : ''}" data-lv="flip" data-tilt data-k="${key}"><i class="bg-flash" ${p.flip && Date.now() - (p.flashAt || 0) < 900 ? '' : 'hidden'}></i><div class="bg-card-in">
      ${MAT ? `<div class="bg-face bg-back legend mat"><i class="bg-holo"></i><i class="bg-bborder"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><div class="bg-frame"><small class="bg-rar">BLACKGATE PENITENTIARY</small><div class="bg-emb"><i class="bg-orbit"></i><div class="bg-seal">B</div></div><b>${L('DOSIER', 'DOSSIER')} Ω</b><small class="bg-sub">${L('SULIT · HANYA UNTUK MATA KAMU', 'CLASSIFIED · FOR YOUR EYES ONLY')}</small><small class="bg-tap">👆 ${L('Tekan untuk buka fail (tutup skrin!)', 'Tap to open the file (hide your screen!)')}</small></div></div>` : `<div class="bg-face bg-back legend"><i class="bg-holo"></i><i class="bg-bborder"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><i class="bg-dust"></i><div class="bg-frame"><small class="bg-rar">★ ${L('LEGENDA', 'LEGENDARY')} ★</small><div class="bg-emb"><i class="bg-orbit"></i>${moon()}</div><b>BLACKGATE</b><small class="bg-sub">${L('Perintah Berkurung Sumpahan', 'Curfew of the Cursed')}</small><small class="bg-tap">👆 ${L('Tekan untuk lihat (tutup skrin!)', 'Tap to see (hide your screen!)')}</small></div></div>`}
      <div class="bg-face bg-front wow ${fac.cls} rar-${(PET[Rr.role] || [])[1] || 'common'}"><i class="bg-foil"></i>${sparks}${caseHead(Rr.role)}<span class="bg-badge ${fac.cls}">${L(fac.ms, fac.en)}</span>${petHtml(Rr.role)}<div class="bg-rname">${L(d.ms, d.en)}</div>
        <div class="bg-ability">${L(...d.d)}</div><div class="bg-quote">${L(...d.q)}</div>
        ${Rr.mates && Rr.mates.length ? `<div class="bg-info">${Rr.role === 'tether' ? '🔗 ' + L('Pasangan jiwa', 'Soul partner') : '🌑 ' + L('Rakan Pemburu', 'Fellow Stalkers')}: <b>${Rr.mates.map(esc).join(', ')}</b></div>` : hunt ? `<div class="bg-info">🌑 ${L('Kamu satu-satunya Pemburu!', 'You are the only Stalker!')}</div>` : ''}
        ${(Rr.notes || []).length ? `<div class="bg-notes">${Rr.notes.map((x) => `<div>${noteHtml(x)}</div>`).join('')}</div>` : ''}</div></div></div>`;
  }
  // every role card, face up — the roles in this game first, or all 20
  const miniCard = (r, n, k, big) => { const d = R[r], f = FACT[d.f], rar = (PET[r] || [])[1] || 'common'; return `<div class="bg-gcard wow ${f.cls} rar-${rar}${big ? ' big' : ''}" ${big ? 'data-tilt' : ''} style="--k:${k || 0}"><i class="bg-foil"></i>${big ? sparks : ''}${caseHead(r)}<span class="bg-badge ${f.cls}">${L(f.ms, f.en)}</span>${petHtml(r)}<div class="bg-rname">${L(d.ms, d.en)}${n > 1 ? ` <em>×${n}</em>` : ''}</div><div class="bg-ability">${L(...d.d)}</div><div class="bg-quote">${L(...d.q)}</div></div>`; };
  function gallery(g, all) {
    const order = Object.keys(R).sort((a, b) => 'sco'.indexOf(R[a].f) - 'sco'.indexOf(R[b].f)), inGame = g && g.deck ? order.filter((r) => g.deck[r]) : order;
    const list = all ? order : inGame;
    return `<div class="bg-gal" data-lv="bggalx"><div class="bg-stars-bg"></div><div class="bg-galc"><div class="bg-galh"><b>📖 ${all ? L('Semua 20 kad peranan', 'All 20 role cards') : L('Kad dalam permainan ini', 'Cards in this game')}</b><button class="btn sm" data-lv="bggalx">✕</button></div>
      ${g && g.deck ? `<div class="bg-galt"><button class="btn sm ${all ? '' : 'primary'}" data-lv="bggal" data-all="0">${L('Permainan ini', 'This game')} (${inGame.length})</button><button class="btn sm ${all ? 'primary' : ''}" data-lv="bggal" data-all="1">${L('Semua', 'All')} (20)</button></div>` : ''}
      <div class="bg-galg">${list.map((r, k) => miniCard(r, g && g.deck ? g.deck[r] : 0, k)).join('')}</div></div></div>`;
  }
  const plain = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  function speak(txt) { K().say(plain(txt)); }
  // ---------- background soundscape on phones (made live with WebAudio, no sound files) ----------
  const ambOn = () => { try { return localStorage.getItem('mm_bg_amb') !== '0'; } catch (e) { return true; } };
  const AMB = { ctx: null, master: null, nodes: [], timers: [], mode: '' };
  function ambUnlock() {
    if (AMB.ctx) { if (AMB.ctx.state === 'suspended') AMB.ctx.resume(); return; }
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AMB.ctx = new C(); AMB.master = AMB.ctx.createGain(); AMB.master.gain.value = 0.55; AMB.master.connect(AMB.ctx.destination); } catch (e) { AMB.ctx = null; }
  }
  function ambStop() {
    AMB.timers.forEach(clearInterval); AMB.timers = [];
    const c = AMB.ctx; AMB.nodes.forEach(({ n, g }) => { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.4); setTimeout(() => { try { n.stop(); } catch (e) { /* */ } }, 1800); } catch (e) { /* */ } }); AMB.nodes = []; AMB.mode = '';
  }
  function ambSet(state) {
    if (!ambOn() || !AMB.ctx) { if (AMB.ctx && AMB.mode) ambStop(); return; }
    const mode = { night: 'night', role: 'mystery', day: 'day', vote: 'vote', verdict: 'mystery', end: 'end', lobby: '' }[state] || '';
    const key = mode + (AMB.mat ? '+m' : '');
    if (key === AMB.mode) return; ambStop(); AMB.mode = mode ? key : ''; if (!mode) return;
    const c = AMB.ctx, t = c.currentTime, M = AMB.mat;
    const tone = (type, f, vol, det) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; g.gain.value = 0; g.gain.setTargetAtTime(vol, t, 1.2); o.connect(g).connect(AMB.master); o.start(); AMB.nodes.push({ n: o, g }); return o; };
    const noise = (vol, freq, q) => { const len = c.sampleRate * 2, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(vol, t, 1.5); const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.12; lg.gain.value = freq * 0.5; lfo.connect(lg).connect(f.frequency); lfo.start(); s.connect(f).connect(g).connect(AMB.master); s.start(); AMB.nodes.push({ n: s, g }, { n: lfo, g: lg }); };
    const blip = (f1, f2, dur, vol, type) => { const now = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f1, now); o.frequency.exponentialRampToValueAtTime(f2, now + dur); g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, now + dur); o.connect(g).connect(AMB.master); o.start(now); o.stop(now + dur + 0.05); };
    const every = (ms, f, chance) => AMB.timers.push(setInterval(() => { if (Math.random() < (chance || 1)) f(); }, ms));
    if (M) {
      // Mature: lower, colder, more cinematic
      const siren = () => { const o = tone('sine', 560, 0.011), l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.09; lg.gain.value = 150; l.connect(lg).connect(o.frequency); l.start(); AMB.nodes.push({ n: l, g: lg }); };
      const clank = () => { blip(190, 60, 0.3, 0.035, 'square'); setTimeout(() => blip(150, 50, 0.4, 0.025, 'square'), 180); };
      const bell = () => { blip(659, 655, 3, 0.03); blip(1318, 1310, 2.2, 0.012); };
      if (mode === 'night') { noise(0.45, 260, 0.7); tone('sine', 41.2, 0.07); tone('sawtooth', 55, 0.006, 6); siren(); every(6500, clank, 0.45); every(9000, () => blip(110, 70, 2.4, 0.05, 'triangle'), 0.5); }
      if (mode === 'mystery') { tone('sine', 73.4, 0.045); tone('sine', 110, 0.025, -6); tone('triangle', 155.6, 0.01, 5); every(5200, bell, 0.7); }
      if (mode === 'day') { noise(0.12, 900, 0.5); tone('sine', 220, 0.022); tone('sine', 261.6, 0.018); tone('sine', 329.6, 0.012, 4); every(4800, bell, 0.35); }
      if (mode === 'vote') { noise(0.16, 200, 0.8); tone('sine', 36.7, 0.05); every(1100, () => { blip(62, 38, 0.22, 0.14, 'sine'); setTimeout(() => blip(58, 36, 0.2, 0.1, 'sine'), 260); }); every(1000, () => blip(1800, 1750, 0.04, 0.025, 'square')); }
      if (mode === 'end') { [440, 523.3, 659.3, 880].forEach((f, k) => setTimeout(() => blip(f, f, 0.9, 0.05, 'triangle'), k * 220)); tone('sine', 110, 0.03); tone('sine', 164.8, 0.02); }
      return;
    }
    if (mode === 'night') { noise(0.5, 400, 0.6); tone('sine', 55, 0.05); tone('sine', 82.4, 0.03, 7); every(900, () => { for (let k = 0; k < 3; k++) setTimeout(() => blip(4200, 4000, 0.05, 0.015, 'square'), k * 70); }, 0.45); every(7000, () => blip(160, 90, 1.6, 0.05, 'triangle'), 0.5); }
    if (mode === 'mystery') { tone('sine', 110, 0.035); tone('sine', 164.8, 0.025, -5); tone('triangle', 220, 0.012, 4); every(2600, () => blip(880 + Math.random() * 440, 660, 0.9, 0.02), 0.6); }
    if (mode === 'day') { tone('sine', 261.6, 0.025); tone('sine', 329.6, 0.02); tone('sine', 392, 0.015); every(1300, () => { const b = 2200 + Math.random() * 1600; blip(b, b * 1.4, 0.12, 0.03); setTimeout(() => blip(b * 1.2, b * 0.9, 0.1, 0.025), 140); }, 0.6); }
    if (mode === 'vote') { noise(0.18, 300, 0.8); every(900, () => { blip(70, 45, 0.18, 0.12, 'sine'); setTimeout(() => blip(65, 42, 0.16, 0.08, 'sine'), 230); }); every(1000, () => blip(2600, 2500, 0.03, 0.02, 'square')); }
    if (mode === 'end') { [523, 659, 784, 1047, 1319].forEach((f, k) => setTimeout(() => blip(f, f, 0.5, 0.06, 'triangle'), k * 140)); tone('sine', 261.6, 0.02); tone('sine', 392, 0.015); }
  }
  // the first tap anywhere in the game is allowed to start sound (browsers require a tap)
  document.addEventListener('pointerdown', () => { const p = K() && K().LV.p; if (p && p.g && p.g.kind === 'blackgate') { ambUnlock(); AMB.mat = !!p.g.mature; ambSet(p.g.state); } }, true);
  const voiceOn = () => { try { return localStorage.getItem('mm_bg_voice') === '1'; } catch (e) { return false; } };
  // phone: a chime + buzz when the phase changes, and the narrator's short line if the player turned voice on
  function cue(g) {
    try { navigator.vibrate && navigator.vibrate(g.state === 'night' ? [120, 80, 120] : g.state === 'end' ? [200, 100, 200, 100, 300] : [90]); } catch (e) { /* */ }
    K().beep(g.state === 'end' ? 'win' : 'tick'); AMB.mat = !!g.mature; ambSet(g.state);
    if (!voiceOn()) return;
    const line = { role: L('Lihat kad peranan rahsia kamu. Jangan tunjuk kepada sesiapa.', 'Look at your secret role card. Don\'t show anyone.'), night: L('Malam tiba. Tutup mata dan gunakan kuasa kamu secara rahsia.', 'Night falls. Close your eyes and use your power in secret.'), day: L('Pagi tiba. Lihat skrin cikgu untuk berita.', 'Morning comes. Look at the teacher\'s screen for the news.'), vote: L('Masa mengundi. Siapa patut dikurung di Menara?', 'Time to vote. Who should be locked in the Tower?'), verdict: L('Keputusan undian ada di skrin.', 'The vote result is on the screen.'), end: L('Permainan tamat!', 'The game is over!') }[g.state];
    if (line) setTimeout(() => speak(line), 250);
  }
  const phoneBtns = (p) => `<div class="bg-pbtns"><button class="btn sm" data-lv="bggal" data-all="0">📖 ${L('Semua kad', 'All cards')}</button>${p.role ? `<button class="btn sm" data-lv="bgread">🔊 ${L('Dengar kad saya', 'Read my card')}</button>` : ''}<button class="btn sm ${ambOn() ? 'primary' : ''}" data-lv="bgamb">${ambOn() ? '🎵 ' + L('Latar: buka', 'Music: on') : '🔇 ' + L('Latar: tutup', 'Music: off')}</button><button class="btn sm ${voiceOn() ? 'primary' : ''}" data-lv="bgvoice">${voiceOn() ? '🔊 ' + L('Suara: buka', 'Voice: on') : '🔈 ' + L('Suara: tutup', 'Voice: off')}</button></div><p class="fine center">🎧 ${L('Guna fon telinga supaya rahsia kad kamu tidak didengar orang lain.', 'Use earphones so nobody else hears your secret card.')}</p>`;
  function playerBody(g, p, me) { MAT = !!g.mature; return (MAT ? FX(g) : '') + playerBody0(g, p, me); }
  function playerBody0(g, p, me) {
    const Rr = p.role, out = (me.status || 'awake') === 'out', mine = card(p) + phoneBtns(p) + (p.gal ? gallery(g, p.gal === 2) : '');
    const outNote = out ? `<p class="bg-outnote">${me.out && me.out.when === 'vote' ? '🗼 ' + L('Kamu dikurung di Menara.', 'You are locked in the Tower.') : '🌑 ' + L('Kamu telah dibawa ke Sel Gelap.', 'You were taken into the Dark Cell.')} ${L('Perhatikan sahaja — jangan dedahkan rahsia! 🤐', 'Just watch — don\'t give away any secrets! 🤐')}</p>` : '';
    if (g.state === 'role') return `<div class="bg-phone">${mine}<p class="fine center">${L('Tunggu Overseer memulakan malam…', 'Wait for the Overseer to begin the night…')}</p></div>`;
    if (g.state === 'night' || g.state === 'vote') {
      const sent = p.sent[g.i];
      if (out) return `<div class="bg-phone">${outNote}${mine}</div>`;
      if (sent) return `<div class="bg-phone"><div class="lv-wait">${sent === 'late' ? '⌛<h2>' + L('Masa tamat!', 'Time\'s up!') + '</h2>' : g.state === 'night' ? '🤫<h2>' + L('Dihantar!', 'Sent!') + '</h2><p>' + L('Tutup mata & tunggu pagi…', 'Close your eyes & wait for morning…') + '</p>' : '🗳️<h2>' + L('Undi dihantar!', 'Vote sent!') + '</h2>'}</div>${mine}</div>`;
      return `<div class="bg-phone"><div class="lv-qhead sm"><span>${g.state === 'night' ? '🌙 ' + L('Malam', 'Night') : '🗼 ' + L('Undi', 'Vote')} ${g.round}</span><span class="lv-time" id="lvTime">${g.dur}</span></div>${g.state === 'night' ? nightForm(g, p) : voteForm(g, p)}${card(p, true)}</div>`; // while choosing: a small card under the buttons
    }
    if (g.state === 'day') { const nw = g.news || {}; return `<div class="bg-phone"><div class="lv-wait">☀️<h2>${nw.outs && nw.outs.length ? '🌑 ' + nw.outs.map(esc).join(', ') : '🛡️ ' + L('Semua selamat!', 'Everyone is safe!')}</h2>${outNote}<p>💬 ${L('Bincang: siapa Pemburu Bayang?', 'Discuss: who are the Stalkers?')}</p></div>${mine}</div>`; }
    if (g.state === 'verdict') { const v = g.verdict || {}; return `<div class="bg-phone"><div class="lv-wait">⚖️<h2>${v.cancel ? '👻 ' + L('Hukuman dibatalkan!', 'Lock cancelled!') : v.tie ? '🤝 ' + L('Seri — undi semula', 'Tie — revote') : (v.locked || []).length ? '🗼 ' + v.locked.map(esc).join(', ') : L('Tiada siapa dikurung', 'Nobody locked up')}</h2>${v.smoke ? `<p>💨 ${esc(v.smoke)}</p>` : ''}${outNote}</div>${mine}</div>`; }
    if (g.state === 'end') { const won = (g.winners || []).includes(p.uid); return `<div class="bg-phone"><div class="lv-res ${won ? 'ok' : 'no'}"><div class="lv-big">${won ? '🏆' : '🌑'}</div><h2>${won ? L('Kamu menang!', 'You win!') : L('Kali ini pihak lain menang', 'The other side won this time')}</h2><p>${Rr ? rName(Rr.role) : ''}</p><a class="btn" href="#/" data-lv="forget">🏠 MateMagik</a></div>${mine}</div>`; }
    return `<div class="lv-wait">⏳</div>`;
  }
  // everyone taps something at night, so nobody can tell who has a power
  const VERB = { iron: ['Sel mana hendak dikunci?', 'Which cell will you lock?'], silence: ['Siapa hendak disumpah senyap?', 'Who will you hex?'], gate: ['Sel mana hendak dikawal?', 'Which cell will you guard?'], seer: ['Sel mana hendak diintai?', 'Which keyhole will you peek through?'], leech: ['Siapa hendak disumpah?', 'Who will you curse?'], preacher: ['Siapa hendak dilukis rune?', 'Who gets your rune?'] };
  function nightForm(g, p) {
    const Rr = p.role, r = Rr.role, d = R[r], st = p.bg || (p.bg = {}), all = Object.entries(p.all || {}).filter(([, x]) => (x.status || 'awake') !== 'out');
    const others = all.filter(([id]) => id !== p.uid), mates = Rr.mates || [], hunt = Rr.team === 's' && r !== 'trick';
    const list = (field, pool, label) => `<h3 class="center">${label}</h3><div class="lv-targets">${pool.map(([id, x]) => `<button class="btn ${st[field] === id ? 'primary' : ''}" data-lv="bgpick" data-f="${field}" data-id="${esc(id)}">${K().avatar(id)} ${esc(x.name)}</button>`).join('') || `<p class="fine">${L('Tiada pilihan.', 'No choices.')}</p>`}</div>`;
    let html = '', need = [];
    if (r === 'turncoat' && !Rr.used) {
      html += `<label class="check bg-toggle"><input type="checkbox" data-lv="bgc" ${st.c ? 'checked' : ''}> 🎭 ${L('Tukar 2 sel malam ini (sekali sahaja)', 'Swap 2 cells tonight (once only)')}</label>`;
      if (st.c) { html += list('a', others, L('Sel A', 'Cell A')) + list('b', others.filter(([id]) => id !== st.a), L('Sel B', 'Cell B')); need.push('a', 'b'); }
    }
    if (r === 'patriarch' && !Rr.used) html += `<label class="check bg-toggle"><input type="checkbox" data-lv="bgc" ${st.c ? 'checked' : ''}> 🔴 ${L('Isytihar Perintah Berkurung Merah (2 sasaran, sekali sahaja)', 'Declare a Crimson Curfew (2 targets, once only)')}</label>`;
    if (d.act) { const pool = r === 'gate' ? all.filter(([id]) => id !== Rr.noGuard) : others; html += list('act', pool, `${d.i} ${L(...VERB[r])}`); need.push('act'); }
    if (hunt) { html += list('kill', others.filter(([, x]) => !mates.includes(x.name)), `🌑 ${L('Kumpulan Pemburu: siapa dibawa ke Sel Gelap?', 'Stalker pack: who goes into the Dark Cell?')}`); need.push('kill'); }
    if (!html) return `<div class="bg-sleep"><p>${d.i} ${L('Tiada kuasa untuk digunakan malam ini.', 'No power to use tonight.')}</p><button class="btn primary big" data-lv="bgsend">😴 ${L('Tidur', 'Sleep')}</button></div>`;
    const ready = need.every((f) => st[f]);
    return `<div class="bg-form">${html}<button class="btn primary big" data-lv="bgsend" ${ready ? '' : 'disabled'}>🤫 ${L('Hantar secara rahsia', 'Send in secret')}</button></div>`;
  }
  function voteForm(g, p) {
    const Rr = p.role, st = p.bg || (p.bg = {}), only = g.only;
    const pool = Object.entries(p.all || {}).filter(([id, x]) => (x.status || 'awake') !== 'out' && id !== p.uid && (!only || only.includes(id)));
    const sap = Rr && Rr.role === 'sapper' && !Rr.used;
    return `<div class="bg-form"><h3 class="center">🗼 ${L('Siapa patut dikurung di Menara?', 'Who should be locked in the Tower?')}</h3><div class="lv-targets">${pool.map(([id, x]) => `<button class="btn ${st.vote === id ? 'primary' : ''}" data-lv="bgpick" data-f="vote" data-id="${esc(id)}">${K().avatar(id)} ${esc(x.name)}</button>`).join('')}<button class="btn ghost ${st.vote === '-' ? 'primary' : ''}" data-lv="bgpick" data-f="vote" data-id="-">🤐 ${L('Tidak mengundi', 'Skip vote')}</button></div>
      ${sap ? `<label class="check bg-toggle"><input type="checkbox" data-lv="bgc" ${st.c ? 'checked' : ''}> 👻 ${L('Runtuhkan terowong — batalkan hukuman hari ini (sekali sahaja)', 'Collapse a tunnel — cancel today\'s lock (once only)')}</label>` : ''}
      <button class="btn primary big" data-lv="bgsend" ${st.vote ? '' : 'disabled'}>🗳️ ${L('Hantar undi', 'Send vote')}</button></div>`;
  }

  // ---------- printable deck (kid-safe wording, 63.5 × 88.9 mm, with backs) ----------
  function printDeck() {
    const front = Object.keys(R).map((r) => { const d = R[r], f = FACT[d.f]; return `<div class="bgp-card"><small class="bg-case">BLACKGATE // CASE FILE</small><span class="bg-badge ${f.cls}">${L(f.ms, f.en)}</span><div class="bg-rolei">${(PET[r] || [])[0] || ''} ${d.i}</div><div class="bg-rname">${L(d.ms, d.en)}</div><div class="bg-ability">${L(...d.d)}</div><div class="bg-quote">${L(...d.q)}</div></div>`; }).join('');
    const back = Array.from({ length: 9 }, () => `<div class="bgp-card bgp-back legend"><small>★ ${L('LEGENDA', 'LEGENDARY')} ★</small>${moon()}<b>BLACKGATE</b><small class="bg-sub">${L('Perintah Berkurung Sumpahan', 'Curfew of the Cursed')}</small><small class="bgp-flip">CELLBLOCK // 13</small></div>`).join('');
    let el = document.getElementById('print'); if (!el) { el = document.createElement('div'); el.id = 'print'; document.body.appendChild(el); }
    el.innerHTML = `<div class="bgp">${front}</div><div class="bgp bgp-page">${back}</div>`;
    if (window.AndroidBridge) { window.AndroidBridge.print('Blackgate-kad'); return; }
    document.body.classList.add('printing'); setTimeout(() => { try { window.print(); } catch (e) { /* */ } setTimeout(() => document.body.classList.remove('printing'), 400); }, 300);
  }

  // the host is also a player and is looking at their own card (live.js shows one combined screen)
  const hostPlaying = () => { const V = K().LV; return !!(V.p && V.h && V.p.pin === V.h.pin && V.p.me && V.h.g && !['lobby', 'end'].includes(V.h.g.state)); };
  // ---------- clicks ----------
  async function click(a, b, e) {
    const h = H(), p = K().LV.p;
    if (a === 'bgnight') return phase('night');
    if (a === 'bgvote') return phase('vote');
    if (a === 'bgrevote') { const v = h.g.verdict || {}; return phase('vote', (v.tie || []).map((x) => x.id)); }
    if (a === 'bgnext') { await base().update({ round: h.g.round + 1 }); h.g.round++; return phase('night'); }
    if (a === 'bgprint') return printDeck();
    if (a === 'bggal') { const v = b.dataset.all === '1' ? 2 : 1; if (h && !(p && hostPlaying())) { h.bgGal = v; h.bgShow = null; } else if (p) p.gal = v; K().draw(); return; }
    if (a === 'bggalx') { if (e && e.target.closest('.bg-galc') && !e.target.closest('[data-lv="bggalx"].btn')) return; if (h && !(p && hostPlaying())) { h.bgGal = 0; h.bgShow = null; } else if (p) p.gal = 0; K().draw(); return; }
    if (a === 'bgshow') { if (h) { h.bgShow = b.dataset.r; h.bgGal = 0; K().draw(); } return; }
    if (a === 'bgread') { const Rr = p && p.role, d = Rr && R[Rr.role]; if (d) speak(`${L(d.ms, d.en)}. ${L(...d.d)}${Rr.mates && Rr.mates.length ? '. ' + (Rr.role === 'tether' ? L('Pasangan jiwa', 'Soul partner') : L('Rakan Pemburu', 'Fellow Stalkers')) + ': ' + Rr.mates.join(', ') : ''}`); return; }
    if (a === 'bgamb') { try { localStorage.setItem('mm_bg_amb', ambOn() ? '0' : '1'); } catch (x) { /* */ } ambUnlock(); if (ambOn()) { AMB.mode = ''; ambSet(p && p.g ? p.g.state : 'role'); } else ambStop(); K().draw(); return; }
    if (a === 'bgvoice') { try { localStorage.setItem('mm_bg_voice', voiceOn() ? '0' : '1'); } catch (x) { /* */ } if (voiceOn()) speak(L('Suara dibuka.', 'Voice on.')); else try { speechSynthesis.cancel(); } catch (x) { /* */ } K().draw(); return; }
    if (a === 'bgclock') { const el = document.getElementById('bgClock'); if (!el) return; if (h.clock) { clearInterval(h.clock); h.clock = null; return; } let s = +el.dataset.s; h.clock = setInterval(() => { const x = document.getElementById('bgClock'); if (!x || s <= 0) { clearInterval(h.clock); h.clock = null; if (x) x.classList.add('low'); K().beep('tick'); return; } s--; x.dataset.s = s; x.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; x.classList.toggle('low', s <= 15); }, 1000); return; }
    if (a === 'bgpick') { p.bg = p.bg || {}; p.bg[b.dataset.f] = b.dataset.id; K().draw(); return; }
    if (a === 'bgc') { p.bg = p.bg || {}; p.bg.c = b.checked ? 1 : 0; if (!p.bg.c) { delete p.bg.a; delete p.bg.b; } K().draw(); return; }
    if (a === 'bgsend') {
      const st = p.bg || {};
      const t = { act: st.act || '', kill: st.kill || '', a: st.a || '', b: st.b || '', vote: st.vote && st.vote !== '-' ? st.vote : '' };
      p.bg = {};
      return K().send(st.c ? 1 : 0, t);
    }
  }

  let tiltEl = null;
  const tilt = (e) => {
    // phones: no tilt — a finger drag tilted the card mid-flip and left it stuck at an angle (looked glitchy)
    const el = e.pointerType === 'touch' ? null : e.target.closest && e.target.closest('[data-tilt]');
    if (tiltEl && tiltEl !== el) { tiltEl.style.removeProperty('--rx'); tiltEl.style.removeProperty('--ry'); tiltEl.style.removeProperty('--mx'); tiltEl.classList.remove('tilting'); }
    tiltEl = el; if (!el) return;
    const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--ry', ((x - 0.5) * 22).toFixed(1) + 'deg'); el.style.setProperty('--rx', ((0.5 - y) * 18).toFixed(1) + 'deg'); el.style.setProperty('--mx', (x * 100).toFixed(0) + '%'); el.classList.add('tilting');
  };
  document.addEventListener('pointermove', tilt, { passive: true });
  document.addEventListener('pointerleave', () => { if (tiltEl) { tiltEl.classList.remove('tilting'); tiltEl = null; } });
  // ---------- auto-run (the host is playing too, so nobody has to press the big buttons) ----------
  function autoRun(g, h) {
    const key = g.state + ':' + g.round + ':' + (g.only ? 'r' : ''); if (h.autoKey === key) return; h.autoKey = key; clearTimeout(h.autoT);
    const n = alive().length, demo = !alive().some((id) => !K().isBot(id)), wait = g.state === 'day' && demo ? 12000 : g.state === 'role' ? 30000 : g.state === 'day' ? dayMins(n) * 60000 : g.state === 'verdict' ? ((g.verdict || {}).tie ? 15000 : 12000) : 0;
    if (!wait) return;
    if (g.state === 'day' && !demo) setTimeout(() => { if (!h.clock) click('bgclock'); }, 400); // start the visible discussion clock
    h.autoT = setTimeout(() => { const G = H() && H().g; if (!G || G.state !== g.state || G.round !== g.round) return;
      click(g.state === 'role' ? 'bgnight' : g.state === 'day' ? 'bgvote' : (G.verdict || {}).tie ? 'bgrevote' : 'bgnext').catch(() => {}); }, wait);
  }
  window.BG = { autoRun, _amb: { unlock: ambUnlock, set: ambSet, state: AMB }, R, PET, deck, start, cue, gallery, bots, resolve, hostBody, playerBody, click, printDeck, isBg: (g) => g && g.kind === 'blackgate' };
})();

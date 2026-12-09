/* Question engine: seeded random + generators (Bahasa Melayu / English).
   Every generator returns { q, choices, answer, steps[], kbat? }
   steps = skema jawapan / answer scheme (method flow). */
(function () {
  const L = (a, b) => window.L(a, b);
  // ---------- seeded random ----------
  function hashStr(s) { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let rnd = Math.random;
  const R = {
    seed(s) { rnd = s == null ? Math.random : mulberry32(hashStr(String(s))); },
    r: () => rnd(),
    int: (a, b) => Math.floor(rnd() * (b - a + 1)) + a,
    pick: (a) => a[Math.floor(rnd() * a.length)],
    chance: (p) => rnd() < p,
    shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };

  // ---------- formatting ----------
  const fmt = (n) => {
    if (typeof n !== 'number') return n;
    const s = String(Math.round(n * 1000) / 1000);
    const [i, d] = s.split('.');
    const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return d ? `${g}.${d}` : g;
  };
  const RM = (x) => { const v = Math.round(x * 100) / 100; const [i, d] = v.toFixed(2).split('.'); return `RM${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}.${d}`; };
  const pad = (n) => String(n).padStart(2, '0');
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const frac = (n, d) => { if (n === 0) return '0'; const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); if (n > d) return `${Math.floor(n / d)} ${n % d}/${d}`; return `${n}/${d}`; };
  const fracRaw = (n, d) => `${n}/${d}`;
  const SATU = ['kosong', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'lapan', 'sembilan'];
  function wordsMS(n) {
    if (n < 10) return SATU[n];
    if (n === 10) return 'sepuluh';
    if (n === 11) return 'sebelas';
    if (n < 20) return `${SATU[n - 10]} belas`;
    if (n < 100) { const t = Math.floor(n / 10), u = n % 10; return `${SATU[t]} puluh${u ? ' ' + SATU[u] : ''}`; }
    if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return `${h === 1 ? 'seratus' : SATU[h] + ' ratus'}${r ? ' ' + wordsMS(r) : ''}`; }
    if (n < 1e6) { const k = Math.floor(n / 1000), r = n % 1000; return `${k === 1 ? 'seribu' : wordsMS(k) + ' ribu'}${r ? ' ' + wordsMS(r) : ''}`; }
    const m = Math.floor(n / 1e6), r = n % 1e6; return `${m === 1 ? 'sejuta' : wordsMS(m) + ' juta'}${r ? ' ' + wordsMS(r) : ''}`;
  }
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function wordsEN(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + wordsEN(n % 100) : '');
    if (n < 1e6) return wordsEN(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? (n % 1000 < 100 ? ' and ' : ' ') + wordsEN(n % 1000) : '');
    return wordsEN(Math.floor(n / 1e6)) + ' million' + (n % 1e6 ? ' ' + wordsEN(n % 1e6) : '');
  }
  const words = (n) => L(wordsMS(n), wordsEN(n));
  const PLACE = () => L(['sa', 'puluh', 'ratus', 'ribu', 'puluh ribu', 'ratus ribu', 'juta'], ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions']);

  // ---------- context for word problems ----------
  const NAMA = ['Aiman', 'Mei Ling', 'Kumar', 'Siti', 'Daniel', 'Aisyah', 'Ravi', 'Nurul', 'Hafiz', 'Jia Hui', 'Priya', 'Farah', 'Wei Jie', 'Adam', 'Amira', 'Arjun'];
  const BENDA = [['guli', 'biji', 'marbles'], ['pensel', 'batang', 'pencils'], ['buku', 'buah', 'books'], ['kuih', 'biji', 'cakes'], ['setem', 'keping', 'stamps'], ['manik', 'biji', 'beads'], ['epal', 'biji', 'apples'], ['kad', 'keping', 'cards'], ['belon', 'biji', 'balloons'], ['gula-gula', 'biji', 'sweets'], ['pemadam', 'biji', 'erasers'], ['bola', 'biji', 'balls']];
  const nm = () => R.pick(NAMA);
  const two = () => { const a = nm(); let b; do b = nm(); while (b === a); return [a, b]; };
  const thing = () => { const [ms, u, en] = R.pick(BENDA); return { ms, u, en, t: L(ms, en) }; };

  // ---------- MCQ builder ----------
  const bad = (s) => /^-|RM-|NaN|undefined|Infinity/.test(s);
  function mcq(q, answer, distractors, steps, extra = {}) {
    const ans = String(answer);
    const seen = new Set([ans]);
    const out = [];
    for (const d of distractors) {
      const s = String(d);
      if (!seen.has(s) && !bad(s) && s !== '') { seen.add(s); out.push(s); }
      if (out.length === 3) break;
    }
    const num = parseFloat(String(answer).replace(/[^\d.]/g, ''));
    let k = 1;
    while (out.length < 3 && !isNaN(num) && k < 50) {
      const cand = String(answer).replace(/[\d.]+/, fmt(num + k * (k % 2 ? 1 : -1) * Math.max(1, Math.round(num / 10))));
      if (!seen.has(cand) && !bad(cand)) { seen.add(cand); out.push(cand); }
      k++;
    }
    return { q, choices: R.shuffle([ans, ...out]), answer: ans, steps: steps.filter(Boolean), ...extra };
  }
  const near = (n, steps = [1, -1, 10, -10, 2, -2]) => R.shuffle(steps.map((s) => n + s)).filter((x) => x >= 0 && x !== n);
  const OBJ = { objOnly: true }; // needs the choices to make sense (objective only)

  // ================= GENERATORS =================
  const G = {};

  // ----- NOMBOR / NUMBERS -----
  G.nilaiDigit = ({ max }) => {
    let n, s, pos, d;
    do { n = R.int(Math.max(11, Math.floor(max / 10)), max - 1); s = String(n); pos = R.int(0, s.length - 1); d = +s[pos]; } while (d === 0);
    const k = s.length - 1 - pos, val = d * 10 ** k, P = PLACE();
    const fs = fmt(n); let di = 0, html = '';
    for (const ch of fs) { if (ch === ' ') { html += '&thinsp;'; continue; } html += di === pos ? `<u>${ch}</u>` : ch; di++; }
    if (R.chance(0.5)) {
      const ds = []; for (let j = 0; j < s.length + 1; j++) if (j !== k) ds.push(fmt(d * 10 ** j));
      return mcq(L(`Apakah <b>nilai digit</b> yang bergaris?`, `What is the <b>value</b> of the underlined digit?`) + `<div class="bignum">${html}</div>`, fmt(val), R.shuffle(ds),
        [L(`Kenal pasti tempat digit ${d}: tempat <b>${P[k]}</b>.`, `Identify the place of digit ${d}: the <b>${P[k]}</b> place.`), L(`Nilai digit = ${d} × ${fmt(10 ** k)}`, `Digit value = ${d} × ${fmt(10 ** k)}`), `= <b>${fmt(val)}</b>`]);
    }
    const ds = P.slice(0, Math.max(4, s.length)).filter((p) => p !== P[k]);
    return mcq(L(`Apakah <b>nilai tempat</b> bagi digit yang bergaris?`, `What is the <b>place value</b> of the underlined digit?`) + `<div class="bignum">${html}</div>`, P[k], R.shuffle(ds),
      [L(`Kira dari kanan: sa, puluh, ratus, ribu, ...`, `Count from the right: ones, tens, hundreds, thousands, ...`), L(`Digit ${d} berada di kedudukan ke-${k + 1} dari kanan.`, `Digit ${d} is in position ${k + 1} from the right.`), L(`Nilai tempat = <b>${P[k]}</b>`, `Place value = <b>${P[k]}</b>`)]);
  };

  G.sebutNombor = ({ max }) => {
    const n = R.int(Math.max(11, Math.floor(max / 20)), max);
    const s = String(n);
    const sw = s.length > 1 ? +(s.slice(0, -2) + s.slice(-1) + s.slice(-2, -1)) : n + 1;
    const cands = [sw, n + 10, n - 10, n + 1, n - 1, n + 100, n - 100, n + 1000].filter((x) => x > 0 && x !== n && x <= max * 1.2);
    if (R.chance(0.5)) {
      return mcq(L(`Pilih perkataan yang betul bagi nombor`, `Choose the correct words for the number`) + ` <b class="hl">${fmt(n)}</b>.`, words(n), cands.map(words),
        [L(`Pecahkan nombor mengikut nilai tempat.`, `Break the number up by place value.`), `${fmt(n)} → ${words(n)}`], OBJ);
    }
    return mcq(L(`Tulis dalam angka:`, `Write in numerals:`) + `<div class="bigword">${words(n)}</div>`, fmt(n), cands.map(fmt),
      [L(`Baca setiap bahagian: ${words(n)}`, `Read each part: ${words(n)}`), L(`Tulis mengikut nilai tempat → <b>${fmt(n)}</b>`, `Write by place value → <b>${fmt(n)}</b>`)]);
  };

  G.bandingNombor = ({ max }) => {
    const lo = Math.max(10, Math.floor(max / 10)), base = R.int(lo, max - 1);
    const set = new Set([base]);
    while (set.size < 4) { const v = base + R.pick([-1, 1]) * R.pick([1, 9, 10, 90, 100, 900, 1000].filter((x) => x < max / 3 || x < 10)) * R.int(1, 3); if (v > 0 && v < max) set.add(v); }
    const arr = [...set], big = R.chance(0.5);
    const ans = big ? Math.max(...arr) : Math.min(...arr);
    return mcq(big ? L(`Nombor manakah yang <b>paling besar</b>?`, `Which number is the <b>greatest</b>?`) : L(`Nombor manakah yang <b>paling kecil</b>?`, `Which number is the <b>smallest</b>?`), fmt(ans), arr.filter((x) => x !== ans).map(fmt),
      [L(`Bandingkan bilangan digit dahulu.`, `Compare the number of digits first.`), L(`Jika sama, bandingkan digit dari kiri (nilai tempat tertinggi).`, `If equal, compare digits from the left (highest place value).`), L(`Jawapan: <b>${fmt(ans)}</b>`, `Answer: <b>${fmt(ans)}</b>`)], OBJ);
  };

  G.polaNombor = ({ max, steps }) => {
    const step = R.pick(steps), asc = R.chance(0.6), len = 5;
    const start = asc ? R.int(0, Math.max(0, max - step * len)) : R.int(step * len, max);
    const start2 = Math.round(start / step) * step;
    const terms = Array.from({ length: len }, (_, i) => start2 + (asc ? 1 : -1) * step * i);
    const blank = R.int(2, len - 1), ans = terms[blank];
    const show = terms.map((t, i) => (i === blank ? '<span class="blank">?</span>' : fmt(t))).join(', ');
    return mcq(L(`Lengkapkan pola nombor:`, `Complete the number pattern:`) + `<div class="bignum">${show}</div>`, fmt(ans), near(ans, [step, -step, 1, -1, step * 2, 10]).map(fmt),
      [L(`Cari beza antara dua nombor berturutan: ${fmt(Math.max(terms[0], terms[1]))} − ${fmt(Math.min(terms[0], terms[1]))} = ${fmt(step)}`, `Find the difference between consecutive numbers: ${fmt(Math.max(terms[0], terms[1]))} − ${fmt(Math.min(terms[0], terms[1]))} = ${fmt(step)}`),
        asc ? L(`Pola menaik ${fmt(step)}-${fmt(step)}.`, `The pattern goes up in ${fmt(step)}s.`) : L(`Pola menurun ${fmt(step)}-${fmt(step)}.`, `The pattern goes down in ${fmt(step)}s.`), `${fmt(terms[blank - 1])} ${asc ? '+' : '−'} ${fmt(step)} = <b>${fmt(ans)}</b>`]);
  };

  G.bundar = ({ max, places }) => {
    const ps = places.filter((p) => p * 10 <= max);
    const p = R.pick(ps);
    let n; do n = R.int(p + 1, max - 1); while (n % p === 0);
    const ans = Math.round(n / p) * p, down = Math.floor(n / p) * p, up = Math.ceil(n / p) * p;
    const pname = L({ 10: 'puluh', 100: 'ratus', 1000: 'ribu', 10000: 'puluh ribu', 100000: 'ratus ribu' }[p], { 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand', 100000: 'hundred thousand' }[p]);
    const check = Math.floor((n % p) / (p / 10));
    return mcq(L(`Bundarkan <b>${fmt(n)}</b> kepada <b>${pname}</b> yang terdekat.`, `Round off <b>${fmt(n)}</b> to the nearest <b>${pname}</b>.`), fmt(ans), [down === ans ? up : down, Math.round(n / (p * 10)) * p * 10, n, Math.round(n / (p / 10 || 1)) * (p / 10 || 1)].map(fmt),
      [L(`Tanda digit di tempat ${pname}. Lihat digit di sebelah kanannya: <b>${check}</b>.`, `Mark the digit in the ${pname}s place. Look at the digit to its right: <b>${check}</b>.`),
        check >= 5 ? L(`${check} ≥ 5 → tambah 1 pada digit ${pname}.`, `${check} ≥ 5 → add 1 to the ${pname}s digit.`) : L(`${check} < 5 → kekalkan digit ${pname}.`, `${check} < 5 → keep the ${pname}s digit.`),
        L(`Tukar digit di kanan kepada 0 → <b>${fmt(ans)}</b>`, `Change the digits on the right to 0 → <b>${fmt(ans)}</b>`)]);
  };

  const isP = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  function factorPair(n) { for (let i = 2; i * i <= n; i++) if (n % i === 0) return `${i} × ${n / i}`; return `1 × ${n}`; }
  G.perdana = ({ max }) => {
    const primes = []; for (let i = 2; i <= max; i++) if (isP(i)) primes.push(i);
    const p = R.pick(primes); const comps = []; for (let i = 4; i <= max; i++) if (!isP(i)) comps.push(i);
    const ds = R.shuffle(comps);
    return mcq(L(`Antara berikut, yang manakah <b>nombor perdana</b>?`, `Which of the following is a <b>prime number</b>?`), String(p), ds.map(String),
      [L(`Nombor perdana hanya boleh dibahagi tepat dengan <b>1</b> dan <b>nombor itu sendiri</b>.`, `A prime number can only be divided exactly by <b>1</b> and <b>itself</b>.`), L(`Pilihan lain ada faktor lain (contoh ${ds[0]} = ${factorPair(ds[0])}).`, `The other options have other factors (e.g. ${ds[0]} = ${factorPair(ds[0])}).`), L(`Jawapan: <b>${p}</b>`, `Answer: <b>${p}</b>`)], OBJ);
  };

  G.faktorGandaan = () => {
    const t = R.int(0, 3);
    if (t === 0) {
      const n = R.pick([12, 16, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48]);
      const fs = []; for (let i = 1; i <= n; i++) if (n % i === 0) fs.push(i);
      const f = R.pick(fs.filter((x) => x > 1 && x < n)); const non = []; for (let i = 2; i < n; i++) if (n % i) non.push(i);
      return mcq(L(`Antara berikut, yang manakah <b>faktor</b> bagi ${n}?`, `Which of the following is a <b>factor</b> of ${n}?`), String(f), R.shuffle(non).map(String),
        [L(`Faktor ialah nombor yang membahagi ${n} dengan tepat (tiada baki).`, `A factor divides ${n} exactly (no remainder).`), `${n} ÷ ${f} = ${n / f} ✔`, L(`Faktor ${n}: ${fs.join(', ')}`, `Factors of ${n}: ${fs.join(', ')}`)], OBJ);
    }
    if (t === 1) {
      const a = R.pick([2, 3, 4, 5, 6, 7, 8, 9]), k = R.int(3, 12), ans = a * k;
      return mcq(L(`Antara berikut, yang manakah <b>gandaan</b> ${a}?`, `Which of the following is a <b>multiple</b> of ${a}?`), String(ans), near(ans, [1, -1, 2, -2, 3]).filter((x) => x % a).map(String),
        [L(`Gandaan ${a} ialah hasil darab ${a} dengan 1, 2, 3, ...`, `Multiples of ${a} are ${a} × 1, ${a} × 2, ${a} × 3, ...`), `${a} × ${k} = <b>${ans}</b>`], OBJ);
    }
    if (t === 2) {
      const [a, b] = R.pick([[12, 18], [8, 12], [16, 24], [15, 20], [18, 27], [20, 30], [14, 21]]);
      const g = gcd(a, b);
      return mcq(L(`Apakah <b>faktor sepunya terbesar</b> (FSTB) bagi ${a} dan ${b}?`, `What is the <b>highest common factor</b> (HCF) of ${a} and ${b}?`), String(g), [g / 2 | 0 || 1, g * 2, a - b > 0 ? a - b : b - a, Math.min(a, b)].map(String),
        [L(`Faktor ${a}: ${[...Array(a)].map((_, i) => i + 1).filter((x) => a % x === 0).join(', ')}`, `Factors of ${a}: ${[...Array(a)].map((_, i) => i + 1).filter((x) => a % x === 0).join(', ')}`), L(`Faktor ${b}: ${[...Array(b)].map((_, i) => i + 1).filter((x) => b % x === 0).join(', ')}`, `Factors of ${b}: ${[...Array(b)].map((_, i) => i + 1).filter((x) => b % x === 0).join(', ')}`), L(`Faktor sepunya terbesar = <b>${g}</b>`, `Highest common factor = <b>${g}</b>`)]);
    }
    const [a, b] = R.pick([[4, 6], [6, 8], [3, 4], [4, 10], [6, 9], [8, 12], [5, 6]]);
    const Lc = lcm(a, b);
    return mcq(L(`Apakah <b>gandaan sepunya terkecil</b> (GSTK) bagi ${a} dan ${b}?`, `What is the <b>lowest common multiple</b> (LCM) of ${a} and ${b}?`), String(Lc), [a * b, Lc * 2, a + b, Math.max(a, b)].map(String),
      [L(`Gandaan ${a}: `, `Multiples of ${a}: `) + [1, 2, 3, 4, 5, 6].map((i) => a * i).join(', ') + ', ...', L(`Gandaan ${b}: `, `Multiples of ${b}: `) + [1, 2, 3, 4, 5].map((i) => b * i).join(', ') + ', ...', L(`Gandaan sepunya terkecil = <b>${Lc}</b>`, `Lowest common multiple = <b>${Lc}</b>`)]);
  };

  // ----- OPERASI ASAS / BASIC OPERATIONS -----
  function wordAdd(a, b) {
    const x = thing(), n = nm(), t = R.int(0, 2);
    return [
      L(`${n} mempunyai ${fmt(a)} ${x.u} ${x.ms}. Dia mendapat ${fmt(b)} ${x.u} ${x.ms} lagi. Berapakah jumlah ${x.ms} ${n} sekarang?`, `${n} has ${fmt(a)} ${x.en}. ${n} gets ${fmt(b)} more ${x.en}. How many ${x.en} does ${n} have now?`),
      L(`Sebuah kedai menjual ${fmt(a)} ${x.u} ${x.ms} pada hari Isnin dan ${fmt(b)} ${x.u} pada hari Selasa. Berapakah jumlah ${x.ms} yang dijual?`, `A shop sold ${fmt(a)} ${x.en} on Monday and ${fmt(b)} ${x.en} on Tuesday. How many ${x.en} were sold altogether?`),
      L(`Kelas 2 Cerdik mengumpul ${fmt(a)} ${x.u} ${x.ms} dan Kelas 2 Bestari mengumpul ${fmt(b)} ${x.u}. Berapakah jumlah ${x.ms} yang dikumpul?`, `Class A collected ${fmt(a)} ${x.en} and Class B collected ${fmt(b)} ${x.en}. How many ${x.en} were collected in total?`),
    ][t];
  }
  function wordSub(a, b) {
    const x = thing(), n = nm(), t = R.int(0, 2);
    return [
      L(`${n} mempunyai ${fmt(a)} ${x.u} ${x.ms}. Dia memberikan ${fmt(b)} ${x.u} kepada adiknya. Berapakah baki ${x.ms} ${n}?`, `${n} has ${fmt(a)} ${x.en}. ${n} gives ${fmt(b)} ${x.en} to a younger brother. How many ${x.en} are left?`),
      L(`Terdapat ${fmt(a)} ${x.u} ${x.ms} dalam kotak. ${fmt(b)} ${x.u} telah digunakan. Berapakah ${x.ms} yang tinggal?`, `There are ${fmt(a)} ${x.en} in a box. ${fmt(b)} ${x.en} are used. How many ${x.en} remain?`),
      L(`Beza bilangan ${x.ms} antara ${fmt(a)} dan ${fmt(b)} ialah berapa?`, `What is the difference between ${fmt(a)} ${x.en} and ${fmt(b)} ${x.en}?`),
    ][t];
  }
  G.tambah = ({ max, cerita = 0.35 }) => {
    const a = R.int(Math.floor(max / 20) || 1, Math.floor(max * 0.6)), b = R.int(1, max - a), s = a + b;
    const story = R.chance(cerita), w = wordAdd(a, b);
    const q = story ? w : `<div class="bignum">${fmt(a)} + ${fmt(b)} = <span class="blank">?</span></div>`;
    return mcq(q, fmt(s), near(s, [1, -1, 10, -10, 100, -100].filter((x) => Math.abs(x) < max)).map(fmt),
      [story ? L(`Kata kunci "jumlah / lagi" → operasi <b>tambah</b>: ${fmt(a)} + ${fmt(b)}`, `Key words "altogether / more" → <b>add</b>: ${fmt(a)} + ${fmt(b)}`) : L(`Susun mengikut nilai tempat (bentuk lazim).`, `Line up the digits by place value (column form).`),
        L(`Tambah dari tempat sa, kemudian puluh, ratus... Kumpul semula jika hasil ≥ 10.`, `Add the ones first, then tens, hundreds... Regroup when a column is 10 or more.`), `${fmt(a)} + ${fmt(b)} = <b>${fmt(s)}</b>`]);
  };
  G.tolak = ({ max, cerita = 0.35 }) => {
    const a = R.int(Math.floor(max / 5), max), b = R.int(1, a - 1), d = a - b;
    const story = R.chance(cerita), w = wordSub(a, b);
    const q = story ? w : `<div class="bignum">${fmt(a)} − ${fmt(b)} = <span class="blank">?</span></div>`;
    return mcq(q, fmt(d), [...near(d, [1, -1, 10, -10]), a + b].map(fmt),
      [story ? L(`Kata kunci "baki / tinggal / beza" → operasi <b>tolak</b>: ${fmt(a)} − ${fmt(b)}`, `Key words "left / remain / difference" → <b>subtract</b>: ${fmt(a)} − ${fmt(b)}`) : L(`Susun mengikut nilai tempat.`, `Line up the digits by place value.`),
        L(`Tolak dari tempat sa. Jika digit atas lebih kecil, cerakin (pinjam 1 dari tempat sebelah kiri).`, `Subtract the ones first. If the top digit is smaller, regroup (borrow 1 from the next place).`), `${fmt(a)} − ${fmt(b)} = <b>${fmt(d)}</b>`, L(`Semak: ${fmt(d)} + ${fmt(b)} = ${fmt(a)} ✔`, `Check: ${fmt(d)} + ${fmt(b)} = ${fmt(a)} ✔`)]);
  };
  G.darab = ({ tables, aMax, bMax }) => {
    let a, b;
    if (tables) { a = R.pick(tables); b = R.int(1, 10); } else { a = R.int(Math.floor(aMax / 10), aMax); b = R.int(2, bMax); }
    const p = a * b, x = thing(), story = R.chance(0.3);
    const q = story ? L(`Setiap kotak mengandungi ${fmt(a)} ${x.u} ${x.ms}. Berapakah jumlah ${x.ms} dalam ${b} kotak?`, `Each box holds ${fmt(a)} ${x.en}. How many ${x.en} are there in ${b} boxes?`) : `<div class="bignum">${fmt(a)} × ${fmt(b)} = <span class="blank">?</span></div>`;
    return mcq(q, fmt(p), [p + a, p - a, p + b, a + b, p + 10].map(fmt),
      tables ? [L(`Gunakan sifir ${a}.`, `Use the ${a} times table.`), L(`${a} × ${b} bermaksud ${b} kumpulan ${a}: `, `${a} × ${b} means ${b} groups of ${a}: `) + `${Array(Math.min(b, 6)).fill(a).join(' + ')}${b > 6 ? ' + ...' : ''}`, `= <b>${fmt(p)}</b>`]
        : [L(`Darab setiap digit ${fmt(a)} dengan ${b}, bermula dari tempat sa.`, `Multiply each digit of ${fmt(a)} by ${b}, starting from the ones.`), L(`Kumpul semula jika hasil ≥ 10.`, `Regroup when a product is 10 or more.`), `${fmt(a)} × ${b} = <b>${fmt(p)}</b>`]);
  };
  G.bahagi = ({ tables, qMax = 10, baki = false }) => {
    const b = R.pick(tables), qq = R.int(2, qMax), r = baki && R.chance(0.35) ? R.int(1, b - 1) : 0, a = b * qq + r;
    const rem = L('baki', 'remainder');
    const ans = r ? `${fmt(qq)} ${rem} ${r}` : fmt(qq);
    const x = thing(), story = !r && R.chance(0.3);
    const q = story ? L(`${fmt(a)} ${x.u} ${x.ms} dibahagikan sama banyak kepada ${b} orang murid. Berapakah ${x.ms} yang diterima oleh setiap murid?`, `${fmt(a)} ${x.en} are shared equally among ${b} pupils. How many ${x.en} does each pupil get?`) : `<div class="bignum">${fmt(a)} ÷ ${b} = <span class="blank">?</span></div>`;
    const ds = r ? [`${fmt(qq)} ${rem} ${r + 1}`, `${fmt(qq + 1)} ${rem} ${r}`, `${fmt(qq - 1)} ${rem} ${r}`, fmt(qq)] : near(qq, [1, -1, 2, 10]).map(fmt);
    return mcq(q, ans, ds, [L(`Cari nombor yang apabila didarab dengan ${b} hampir/sama dengan ${fmt(a)}.`, `Find the number that multiplied by ${b} gives ${fmt(a)} (or just below it).`), `${b} × ${fmt(qq)} = ${fmt(b * qq)}${r ? `, ${rem} ${fmt(a)} − ${fmt(b * qq)} = ${r}` : ''}`, `${fmt(a)} ÷ ${b} = <b>${ans}</b>`]);
  };
  G.bergabung = ({ max, all = false }) => {
    const t = all ? R.int(0, 3) : R.int(0, 1);
    let expr, ans, steps;
    const LR = L(`Kerjakan dari kiri ke kanan.`, `Work from left to right.`);
    if (t === 0) { const a = R.int(max / 10, max / 2 | 0), b = R.int(1, max / 3 | 0), c = R.int(1, a + b - 1); ans = a + b - c; expr = `${fmt(a)} + ${fmt(b)} − ${fmt(c)}`; steps = [LR, `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}`, `${fmt(a + b)} − ${fmt(c)} = <b>${fmt(ans)}</b>`]; }
    else if (t === 1) { const a = R.int(max / 4 | 0, max / 2 | 0), b = R.int(1, a - 1), c = R.int(1, max / 4 | 0); ans = a - b + c; expr = `${fmt(a)} − ${fmt(b)} + ${fmt(c)}`; steps = [LR, `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}`, `${fmt(a - b)} + ${fmt(c)} = <b>${fmt(ans)}</b>`]; }
    else if (t === 2) { const b = R.int(2, 9), c = R.int(2, 9), a = R.int(10, max / 10 | 0); ans = a + b * c; expr = `${fmt(a)} + ${b} × ${c}`; steps = [L(`Darab dan bahagi dikerjakan <b>dahulu</b> sebelum tambah dan tolak.`, `Multiply and divide <b>before</b> adding and subtracting.`), `${b} × ${c} = ${b * c}`, `${fmt(a)} + ${b * c} = <b>${fmt(ans)}</b>`]; }
    else { const a = R.int(2, 20), b = R.int(2, 20), c = R.int(2, 9); ans = (a + b) * c; expr = `(${a} + ${b}) × ${c}`; steps = [L(`Kerjakan operasi dalam <b>kurungan</b> dahulu.`, `Work out the <b>brackets</b> first.`), `${a} + ${b} = ${a + b}`, `${a + b} × ${c} = <b>${fmt(ans)}</b>`]; }
    const nums = expr.replace(/ /g, '').match(/\d+/g).map(Number);
    const ds = [...near(ans, [1, 10, -10, 2]), t === 2 ? (nums[0] + nums[1]) * nums[2] : ans + 100];
    return mcq(`<div class="bignum">${expr} = <span class="blank">?</span></div>`, fmt(ans), ds.map(fmt), steps);
  };

  // ----- PECAHAN, PERPULUHAN, PERATUS / FRACTIONS, DECIMALS, PERCENTAGES -----
  G.pecahanGambar = ({ dens }) => {
    const d = R.pick(dens), n = R.int(1, d - 1);
    const vis = R.chance(0.5) ? V.pie(n, d, R.pick(V.colors)) : V.fracBar(n, d, R.pick(V.colors));
    const ds = [fracRaw(d - n, d), fracRaw(n, d + 1), n + 1 < d ? fracRaw(n + 1, d) : fracRaw(n, d * 2), fracRaw(d, n === d ? d + 1 : d * 2), fracRaw(n, d - 1 || 3)];
    const name = L({ '1/2': ' (satu perdua)', '1/4': ' (satu perempat)', '3/4': ' (tiga perempat)', '1/3': ' (satu pertiga)' }, { '1/2': ' (one half)', '1/4': ' (one quarter)', '3/4': ' (three quarters)', '1/3': ' (one third)' })[`${n}/${d}`] || '';
    return mcq(L(`Apakah pecahan bagi bahagian <b>berwarna</b>?`, `What fraction of the shape is <b>shaded</b>?`) + `<div class="visbox">${vis}</div>`, fracRaw(n, d), ds,
      [L(`Kira jumlah bahagian sama besar: <b>${d}</b> (penyebut).`, `Count the equal parts: <b>${d}</b> (denominator).`), L(`Kira bahagian berwarna: <b>${n}</b> (pengangka).`, `Count the shaded parts: <b>${n}</b> (numerator).`), L(`Pecahan = ${n}/${d}${name}`, `Fraction = ${n}/${d}${name}`)]);
  };
  G.pecahanSetara = ({ dens }) => {
    const d = R.pick(dens.filter((x) => x <= 10)); let n; do n = R.int(1, d - 1); while (gcd(n, d) !== 1);
    const k = R.int(2, 5);
    if (R.chance(0.5)) {
      return mcq(L(`Lengkapkan pecahan setara:`, `Complete the equivalent fraction:`) + `<div class="bignum">${n}/${d} = <span class="blank">?</span>/${d * k}</div>`, String(n * k), near(n * k, [1, -1, k, -k, n]).map(String),
        [L(`Penyebut: ${d} × <b>${k}</b> = ${d * k}`, `Denominator: ${d} × <b>${k}</b> = ${d * k}`), L(`Darab pengangka dengan nombor yang sama: ${n} × ${k} = <b>${n * k}</b>`, `Multiply the numerator by the same number: ${n} × ${k} = <b>${n * k}</b>`)]);
    }
    return mcq(L(`Permudahkan pecahan <b>${n * k}/${d * k}</b> kepada sebutan terendah.`, `Simplify <b>${n * k}/${d * k}</b> to its simplest form.`), fracRaw(n, d), [fracRaw(n * k, d), fracRaw(n, d * k), fracRaw(n + 1, d), fracRaw(n * (k - 1) || 1, d * (k - 1) || 2)],
      [L(`Cari faktor sepunya terbesar bagi ${n * k} dan ${d * k}: <b>${k}</b>`, `Find the highest common factor of ${n * k} and ${d * k}: <b>${k}</b>`), `${n * k} ÷ ${k} = ${n}, ${d * k} ÷ ${k} = ${d}`, L(`Jawapan: <b>${n}/${d}</b>`, `Answer: <b>${n}/${d}</b>`)]);
  };
  G.pecahanOperasi = ({ dens, beza = false, campuran = false }) => {
    const plus = R.chance(0.55);
    let d1 = R.pick(dens), d2 = d1;
    if (beza) { const m = R.pick([2, 3]); d1 = R.pick(dens.filter((x) => x <= 6)); d2 = d1 * m; }
    let a = R.int(1, d1 - 1), b = R.int(1, d2 - 1);
    const Ld = d2, A = a * (Ld / d1);
    if (!plus && A <= b) { a = d1 - 1; if (a * (Ld / d1) <= b) b = 1; }
    const A2 = a * (Ld / d1);
    const resN = plus ? A2 + b : A2 - b;
    const w1 = campuran && plus ? R.int(1, 3) : 0;
    const totalN = resN + w1 * Ld;
    const ans = frac(totalN, Ld);
    const left = (w1 ? `${w1} ` : '') + `${a}/${d1}`;
    const steps = [];
    if (d1 !== d2) steps.push(L(`Samakan penyebut: ${a}/${d1} = ${A2}/${Ld}`, `Make the denominators the same: ${a}/${d1} = ${A2}/${Ld}`));
    if (w1) steps.push(L(`Tukar nombor bercampur: ${w1} ${a}/${d1} = ${A2 + w1 * Ld}/${Ld}`, `Change the mixed number: ${w1} ${a}/${d1} = ${A2 + w1 * Ld}/${Ld}`));
    steps.push(L(`${plus ? 'Tambah' : 'Tolak'} pengangka: `, `${plus ? 'Add' : 'Subtract'} the numerators: `) + `${w1 ? A2 + w1 * Ld : A2} ${plus ? '+' : '−'} ${b} = ${totalN}  → ${totalN}/${Ld}`);
    steps.push(L(`Permudahkan: <b>${ans}</b>`, `Simplify: <b>${ans}</b>`));
    return mcq(`<div class="bignum">${left} ${plus ? '+' : '−'} ${b}/${d2} = <span class="blank">?</span></div>`, ans,
      [frac(totalN + 1, Ld), frac(Math.max(1, totalN - 1), Ld), fracRaw(plus ? a + b : Math.abs(a - b) || 1, d1 + d2), fracRaw(totalN, Ld * 2), frac(totalN, Ld + 1)], steps);
  };
  G.pecahanKuantiti = ({ dens, kMax = 10 }) => {
    const d = R.pick(dens), n = R.int(1, d - 1), k = R.int(2, kMax), Q = d * k, ans = n * k;
    const x = thing(), who = nm(), story = R.chance(0.5);
    const q = !story ? L(`Hitung <b>${n}/${d} daripada ${Q}</b>.`, `Find <b>${n}/${d} of ${Q}</b>.`) : L(`${who} ada ${Q} ${x.u} ${x.ms}. Dia memberi ${n}/${d} daripadanya kepada rakan. Berapakah ${x.ms} yang diberi?`, `${who} has ${Q} ${x.en}. ${who} gives ${n}/${d} of them to a friend. How many ${x.en} are given away?`);
    return mcq(q, fmt(ans), [k, ans + k, Q - ans, ans + n, ans - 1].map(fmt),
      [L(`Bahagi ${Q} kepada ${d} bahagian sama: ${Q} ÷ ${d} = ${k}`, `Split ${Q} into ${d} equal parts: ${Q} ÷ ${d} = ${k}`), L(`Ambil ${n} bahagian: ${k} × ${n} = <b>${ans}</b>`, `Take ${n} parts: ${k} × ${n} = <b>${ans}</b>`)]);
  };
  G.perpuluhanNilai = ({ dp = 2 }) => {
    const t = R.int(0, 2);
    if (t === 0) {
      const d = R.pick([10, 100, 1000].slice(0, dp)), n = R.int(1, d - 1);
      const ans = fmt(n / d);
      return mcq(L(`Tukarkan <b>${n}/${d}</b> kepada nombor perpuluhan.`, `Convert <b>${n}/${d}</b> to a decimal.`), ans, [fmt(n / (d * 10)), fmt((n / d) * 10), `${n}.${d}`, fmt(n / d + 0.1)].filter((x) => x !== ans),
        [L(`Penyebut ${d} → ${String(d).length - 1} tempat perpuluhan.`, `Denominator ${d} → ${String(d).length - 1} decimal place(s).`), `${n}/${d} = <b>${ans}</b>`]);
    }
    const whole = R.int(0, 99), dec = R.int(1, 10 ** dp - 1);
    const s = `${whole}.${String(dec).padStart(dp, '0')}`, ds = s.split('.')[1];
    let pos; do pos = R.int(0, dp - 1); while (ds[pos] === '0');
    const digit = +ds[pos];
    const names = L(['persepuluh', 'perseratus', 'perseribu'], ['tenths', 'hundredths', 'thousandths']);
    const val = fmt(digit / 10 ** (pos + 1));
    const html = `${whole}.${ds.split('').map((c, i) => (i === pos ? `<u>${c}</u>` : c)).join('')}`;
    if (t === 1) return mcq(L(`Apakah <b>nilai tempat</b> digit bergaris?`, `What is the <b>place value</b> of the underlined digit?`) + `<div class="bignum">${html}</div>`, names[pos], [...names.filter((x, i) => i !== pos).slice(0, 2), L('sa', 'ones'), L('puluh', 'tens')],
      [L(`Selepas titik perpuluhan: persepuluh, perseratus, perseribu.`, `After the decimal point: tenths, hundredths, thousandths.`), L(`Digit ${digit} berada di kedudukan ke-${pos + 1} selepas titik → <b>${names[pos]}</b>`, `Digit ${digit} is in position ${pos + 1} after the point → <b>${names[pos]}</b>`)]);
    return mcq(L(`Apakah <b>nilai digit</b> bergaris?`, `What is the <b>value</b> of the underlined digit?`) + `<div class="bignum">${html}</div>`, val, [fmt(digit / 10 ** pos || digit), fmt(digit / 10 ** (pos + 2)), String(digit), fmt(digit * 10)],
      [L(`Digit ${digit} di tempat ${names[pos]}.`, `Digit ${digit} is in the ${names[pos]} place.`), L(`Nilai = ${digit} × ${fmt(1 / 10 ** (pos + 1))} = <b>${val}</b>`, `Value = ${digit} × ${fmt(1 / 10 ** (pos + 1))} = <b>${val}</b>`)]);
  };
  G.perpuluhanOperasi = ({ dp = 2, max = 100, darab = false }) => {
    const sc = 10 ** dp, t = darab ? R.int(0, 2) : R.int(0, 1);
    if (t === 2) { const a = R.int(11, max * sc / 10) / sc, b = R.int(2, 9), p = Math.round(a * b * sc) / sc; return mcq(`<div class="bignum">${fmt(a)} × ${b} = <span class="blank">?</span></div>`, fmt(p), [fmt(p * 10), fmt(p / 10), fmt(p + 1), fmt(a + b)], [L(`Darab seperti nombor bulat: `, `Multiply as whole numbers: `) + `${Math.round(a * sc)} × ${b} = ${Math.round(a * sc) * b}`, L(`Letak semula titik perpuluhan (${String(a).split('.')[1]?.length || 0} tempat) → <b>${fmt(p)}</b>`, `Put the decimal point back (${String(a).split('.')[1]?.length || 0} place(s)) → <b>${fmt(p)}</b>`)]); }
    const a = R.int(sc, max * sc), b = R.int(1, a - 1), plus = t === 0;
    const res = (plus ? a + b : a - b) / sc;
    return mcq(`<div class="bignum">${fmt(a / sc)} ${plus ? '+' : '−'} ${fmt(b / sc)} = <span class="blank">?</span></div>`, fmt(res), [fmt(res + 1), fmt(res + 0.1), fmt(res * 10), fmt(Math.abs(res - 0.01))],
      [L(`Susun nombor supaya <b>titik perpuluhan sebaris</b>.`, `Line up the <b>decimal points</b>.`), L(`${plus ? 'Tambah' : 'Tolak'} seperti nombor bulat bermula dari kanan.`, `${plus ? 'Add' : 'Subtract'} like whole numbers, starting from the right.`), L(`Jawapan: <b>${fmt(res)}</b>`, `Answer: <b>${fmt(res)}</b>`)]);
  };
  G.peratus = ({ level = 1 }) => {
    const t = level >= 2 ? R.int(0, 2) : R.int(0, 1);
    if (t === 0) {
      const [n, d] = R.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 10], [7, 10], [9, 20], [1, 25], [13, 50], [37, 100], [3, 5]]);
      const p = (n / d) * 100;
      return mcq(L(`Tukarkan <b>${n}/${d}</b> kepada peratus.`, `Convert <b>${n}/${d}</b> to a percentage.`), `${p}%`, [`${n * 10}%`, `${d}%`, `${p / 2}%`, `${100 - p}%`, `${n}%`],
        [L(`Peratus bermaksud "per 100".`, `Percent means "out of 100".`), `${n}/${d} × 100%`, `= <b>${p}%</b>`]);
    }
    if (t === 1) {
      const p = R.pick([10, 20, 25, 50, 75, 5, 15, 30, 40, 60]);
      const base = 100 / gcd(p, 100), N = base * R.int(1, level >= 2 ? 20 : 8), ans = (p * N) / 100;
      return mcq(L(`Hitung <b>${p}% daripada ${fmt(N)}</b>.`, `Find <b>${p}% of ${fmt(N)}</b>.`), fmt(ans), [fmt(ans * 2), fmt(N - ans), fmt(ans + p), fmt(ans / 2)],
        [`${p}% = ${p}/100`, `${p}/100 × ${fmt(N)} = ${fmt(p * N)} ÷ 100`, `= <b>${fmt(ans)}</b>`]);
    }
    const [a, b] = R.pick([[15, 60], [12, 48], [9, 36], [30, 120], [45, 90], [18, 72], [6, 24], [21, 30], [14, 40]]);
    const p = (a / b) * 100;
    return mcq(L(`${a} daripada ${b} orang murid memakai cermin mata. Berapakah peratus murid yang memakai cermin mata?`, `${a} out of ${b} pupils wear glasses. What percentage of the pupils wear glasses?`), `${p}%`, [`${a}%`, `${100 - p}%`, `${b - a}%`, `${p + 5}%`],
      [L(`Tulis sebagai pecahan: ${a}/${b}`, `Write as a fraction: ${a}/${b}`), `${a}/${b} × 100%`, `= <b>${p}%</b>`]);
  };

  // ----- WANG / MONEY -----
  G.wangSyiling = ({ maxSen = 100, notes = false }) => {
    const coins = [];
    let total = 0;
    const cnt = R.int(2, 5);
    for (let i = 0; i < cnt; i++) {
      const c = notes && R.chance(0.35) ? R.pick(['RM1', 'RM5', 'RM10']) : R.pick([5, 10, 20, 50]);
      const v = typeof c === 'number' ? c : +c.slice(2) * 100;
      if (total + v > maxSen) continue;
      coins.push(c); total += v;
    }
    if (!coins.length) { coins.push(20); total = 20; }
    coins.sort((a, b) => (typeof a === 'string' ? -1 : typeof b === 'string' ? 1 : b - a));
    const show = (s) => (s >= 100 ? RM(s / 100) : `${s} sen`);
    const parts = coins.map((c) => (typeof c === 'number' ? `${c} sen` : c));
    return mcq(L(`Berapakah jumlah nilai wang di bawah?`, `What is the total value of the money below?`) + `<div class="visbox">${V.coins(coins)}</div>`, show(total), near(total, [5, -5, 10, -10, 20, 50]).map(show),
      [L(`Mulakan dengan nilai yang paling besar.`, `Start with the biggest value.`), `${parts.join(' + ')}`, `= <b>${show(total)}</b>`, total >= 100 ? L(`Ingat: 100 sen = RM1`, `Remember: 100 sen = RM1`) : '']);
  };
  G.wangOperasi = ({ max = 100 }) => {
    const t = R.int(0, 2);
    if (t === 0) {
      const a = R.int(1, max * 20) * 5, b = R.int(1, max * 20 - a / 5) * 5;
      if (a + b > max * 100) return G.wangOperasi({ max });
      return mcq(`<div class="bignum">${RM(a / 100)} + ${RM(b / 100)} = <span class="blank">?</span></div>`, RM((a + b) / 100), [RM((a + b + 100) / 100), RM((a + b - 10) / 100), RM((a + b + 10) / 100), RM(Math.abs(a - b) / 100)],
        [L(`Susun mengikut titik perpuluhan (ringgit dan sen sebaris).`, `Line up the decimal points (ringgit and sen in columns).`), L(`Tambah sen dahulu, kemudian ringgit.`, `Add the sen first, then the ringgit.`), `= <b>${RM((a + b) / 100)}</b>`]);
    }
    if (t === 1) {
      const pay = R.pick([5, 10, 20, 50, 100].filter((x) => x <= max)), price = R.int(1, pay * 20 - 1) * 5;
      const ch = pay * 100 - price, who = nm();
      const item = R.pick([['sebuah buku cerita', 'a storybook'], ['sekotak pensel warna', 'a box of colour pencils'], ['sebotol air', 'a bottle of water'], ['sebiji bola', 'a ball'], ['sepasang stoking', 'a pair of socks'], ['sebuah beg', 'a bag']]);
      return mcq(L(`${who} membeli ${item[0]} berharga <b>${RM(price / 100)}</b>. Dia membayar dengan sekeping wang kertas <b>RM${pay}</b>. Berapakah baki wangnya?`, `${who} buys ${item[1]} for <b>${RM(price / 100)}</b> and pays with a <b>RM${pay}</b> note. How much change does ${who} get?`), RM(ch / 100),
        [RM((ch + 100) / 100), RM((ch - 10 > 0 ? ch - 10 : ch + 20) / 100), RM((pay * 100 + price) / 100), RM(price / 100)],
        [L(`Baki = wang dibayar − harga barang`, `Change = money paid − price`), `RM${pay}.00 − ${RM(price / 100)}`, `= <b>${RM(ch / 100)}</b>`]);
    }
    const unit = R.int(1, Math.max(2, Math.floor(max / 10))) * 100 + R.pick([0, 50, 20, 80]), k = R.int(2, 9);
    const tot = unit * k, item = R.pick([['buku latihan', 'exercise book'], ['botol air', 'water bottle'], ['pemadam', 'eraser'], ['kotak susu', 'carton of milk'], ['tiket', 'ticket']]);
    return mcq(L(`Harga sebuah ${item[0]} ialah <b>${RM(unit / 100)}</b>. Berapakah harga <b>${k}</b> buah ${item[0]}?`, `One ${item[1]} costs <b>${RM(unit / 100)}</b>. What is the price of <b>${k}</b> of them?`), RM(tot / 100), [RM((tot + unit) / 100), RM((tot - unit) / 100), RM((unit + k * 100) / 100), RM(tot / 1000)],
      [L(`Jumlah harga = harga seunit × bilangan`, `Total price = price of one × quantity`), `${RM(unit / 100)} × ${k}`, `= <b>${RM(tot / 100)}</b>`]);
  };
  G.wangKewangan = () => {
    const t = R.int(0, 3);
    if (t === 0) {
      const kos = R.int(10, 80) * 10, untung = R.int(2, 30) * 5, jual = kos + untung;
      return mcq(L(`Sebuah kedai membeli sebuah basikal dengan harga <b>${RM(kos)}</b> dan menjualnya dengan harga <b>${RM(jual)}</b>. Berapakah keuntungan kedai itu?`, `A shop buys a bicycle for <b>${RM(kos)}</b> and sells it for <b>${RM(jual)}</b>. How much profit does the shop make?`), RM(untung), [RM(untung + 10), RM(jual + kos), RM(untung * 2), RM(Math.max(5, untung - 5))],
        [L(`Untung = harga jual − harga kos`, `Profit = selling price − cost price`), `${RM(jual)} − ${RM(kos)}`, `= <b>${RM(untung)}</b>`]);
    }
    if (t === 1) {
      const harga = R.int(4, 40) * 20, p = R.pick([10, 20, 25, 50, 15, 30]), dis = (harga * p) / 100, akhir = harga - dis;
      return mcq(L(`Harga asal sepasang kasut ialah <b>${RM(harga)}</b>. Kedai memberi diskaun <b>${p}%</b>. Berapakah harga selepas diskaun?`, `A pair of shoes costs <b>${RM(harga)}</b>. The shop gives a <b>${p}%</b> discount. What is the price after the discount?`), RM(akhir), [RM(dis), RM(harga + dis), RM(harga - p), RM(akhir + 10)],
        [L(`Diskaun = ${p}% × ${RM(harga)} = ${RM(dis)}`, `Discount = ${p}% × ${RM(harga)} = ${RM(dis)}`), L(`Harga selepas diskaun = ${RM(harga)} − ${RM(dis)}`, `Price after discount = ${RM(harga)} − ${RM(dis)}`), `= <b>${RM(akhir)}</b>`]);
    }
    if (t === 2) {
      const P = R.pick([1000, 2000, 500, 5000, 1500, 3000]), r = R.pick([2, 3, 4, 5]), y = R.int(1, 3), I = (P * r * y) / 100;
      return mcq(L(`Puan Lim menyimpan <b>${RM(P)}</b> di bank dengan kadar faedah mudah <b>${r}%</b> setahun. Berapakah faedah yang diterima selepas <b>${y} tahun</b>?`, `Mrs Lim saves <b>${RM(P)}</b> in a bank at a simple interest rate of <b>${r}%</b> per year. How much interest does she receive after <b>${y} year(s)</b>?`), RM(I), [RM(I + P), RM((P * r) / 100 * (y + 1)), RM(r * y), RM(I * 10)],
        [L(`Faedah setahun = ${r}% × ${RM(P)} = ${RM((P * r) / 100)}`, `Interest per year = ${r}% × ${RM(P)} = ${RM((P * r) / 100)}`), L(`Faedah ${y} tahun = ${RM((P * r) / 100)} × ${y}`, `Interest for ${y} year(s) = ${RM((P * r) / 100)} × ${y}`), `= <b>${RM(I)}</b>`]);
    }
    const harga = R.int(5, 60) * 10, p = 6, cukai = (harga * p) / 100;
    return mcq(L(`Bil makan di sebuah restoran ialah <b>${RM(harga)}</b>. Cukai perkhidmatan <b>${p}%</b> dikenakan. Berapakah jumlah yang perlu dibayar?`, `A restaurant bill is <b>${RM(harga)}</b>. A <b>${p}%</b> service tax is charged. How much must be paid in total?`), RM(harga + cukai), [RM(cukai), RM(harga - cukai), RM(harga + p), RM(harga + cukai * 2)],
      [L(`Cukai = ${p}% × ${RM(harga)} = ${RM(cukai)}`, `Tax = ${p}% × ${RM(harga)} = ${RM(cukai)}`), L(`Jumlah = ${RM(harga)} + ${RM(cukai)}`, `Total = ${RM(harga)} + ${RM(cukai)}`), `= <b>${RM(harga + cukai)}</b>`]);
  };

  // ----- MASA / TIME -----
  G.jamBaca = ({ step = 30 }) => {
    const h = R.int(1, 12), m = step * R.int(0, 60 / step - 1);
    const ans = `${h}:${pad(m)}`;
    const mh = m === 0 ? 12 : m / 5;
    const ds = [`${mh}:${pad(h * 5 % 60)}`, `${h % 12 + 1}:${pad(m)}`, `${h === 1 ? 12 : h - 1}:${pad(m)}`, `${h}:${pad((m + 15) % 60)}`, `${h}:${pad((m + 30) % 60)}`];
    const extra = m === 30 ? L(` (pukul ${h} setengah)`, ` (half past ${h})`) : m === 0 ? L(` (pukul ${h} tepat)`, ` (${h} o'clock)`) : '';
    return mcq(L(`Apakah waktu yang ditunjukkan oleh jam ini?`, `What time does this clock show?`) + `<div class="visbox">${V.clock(h, m)}</div>`, ans, ds,
      [L(`Jarum <b style="color:#e4572e">pendek (jam)</b> menunjuk ${m ? 'antara ' + h + ' dan ' + (h % 12 + 1) : 'ke ' + h}.`, `The <b style="color:#e4572e">short (hour) hand</b> points ${m ? 'between ' + h + ' and ' + (h % 12 + 1) : 'to ' + h}.`),
        L(`Jarum <b>panjang (minit)</b> menunjuk ke ${m ? m / 5 : 12} → ${m} minit (kira 5-5).`, `The <b>long (minute) hand</b> points to ${m ? m / 5 : 12} → ${m} minutes (count in 5s).`), L(`Waktu: <b>${ans}</b>${extra}`, `Time: <b>${ans}</b>${extra}`)]);
  };
  const HARI = () => L(['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'], ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  const BULAN = () => L(['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
  G.hariBulan = () => {
    const t = R.int(0, 2), H = HARI(), B = BULAN();
    if (t === 0) { const i = R.int(0, 6), after = R.chance(0.5), k = R.int(1, 2), j = (i + (after ? k : -k) + 7) % 7;
      const word = k === 2 ? (after ? L('lusa', 'the day after tomorrow') : L('kelmarin', 'the day before yesterday')) : after ? L('esok', 'tomorrow') : L('semalam', 'yesterday');
      return mcq(L(`Hari ini ialah <b>${H[i]}</b>. Apakah hari ${word}?`, `Today is <b>${H[i]}</b>. What day is ${word}?`), H[j], R.shuffle(H.filter((x) => x !== H[j])),
        [L(`Susunan hari: `, `Order of days: `) + H.join(' → '), after ? L(`Kira ke hadapan ${k} hari dari ${H[i]}.`, `Count forward ${k} day(s) from ${H[i]}.`) : L(`Kira ke belakang ${k} hari dari ${H[i]}.`, `Count back ${k} day(s) from ${H[i]}.`), L(`Jawapan: <b>${H[j]}</b>`, `Answer: <b>${H[j]}</b>`)]); }
    if (t === 1) { const i = R.int(0, 11), after = R.chance(0.5), j = (i + (after ? 1 : -1) + 12) % 12;
      return mcq(after ? L(`Bulan selepas <b>${B[i]}</b> ialah ...`, `The month after <b>${B[i]}</b> is ...`) : L(`Bulan sebelum <b>${B[i]}</b> ialah ...`, `The month before <b>${B[i]}</b> is ...`), B[j], R.shuffle(B.filter((x) => x !== B[j])),
        [L(`Susunan bulan: Januari, Februari, Mac, ... Disember.`, `Order of months: January, February, March, ... December.`), L(`Jawapan: <b>${B[j]}</b>`, `Answer: <b>${B[j]}</b>`)]); }
    const i = R.int(0, 11);
    return mcq(L(`Apakah bulan yang <b>ke-${i + 1}</b> dalam setahun?`, `Which is month <b>number ${i + 1}</b> of the year?`), B[i], R.shuffle(B.filter((x) => x !== B[i])), [L(`Kira bulan bermula dari Januari (ke-1).`, `Count the months starting from January (1st).`), L(`Bulan ke-${i + 1}: <b>${B[i]}</b>`, `Month ${i + 1}: <b>${B[i]}</b>`)]);
  };
  const JAM = () => L('jam', 'hours'), MIN = () => L('minit', 'minutes');
  G.tukarMasa = ({ level = 1 }) => {
    const opts = [
      () => { const h = R.int(1, 5), m = R.pick([5, 10, 15, 20, 30, 45]); const a = h * 60 + m; return mcq(`<b>${h} ${JAM()} ${m} ${MIN()}</b> = ? ${MIN()}`, `${a} ${MIN()}`, [`${h * 100 + m} ${MIN()}`, `${a + 60} ${MIN()}`, `${h + m} ${MIN()}`, `${a - 10} ${MIN()}`], [L(`1 jam = 60 minit`, `1 hour = 60 minutes`), `${h} × 60 = ${h * 60} ${MIN()}`, `${h * 60} + ${m} = <b>${a} ${MIN()}</b>`]); },
      () => { const a = R.int(61, 300); const h = Math.floor(a / 60), m = a % 60; if (!m) return opts[0](); return mcq(`<b>${a} ${MIN()}</b> = ? ${JAM()} ? ${MIN()}`, `${h} ${JAM()} ${m} ${MIN()}`, [`${h + 1} ${JAM()} ${m} ${MIN()}`, `${Math.floor(a / 100)} ${JAM()} ${a % 100} ${MIN()}`, `${h} ${JAM()} ${m + 10} ${MIN()}`, `${h - 1 || 3} ${JAM()} ${m} ${MIN()}`], [L(`1 jam = 60 minit`, `1 hour = 60 minutes`), L(`${a} ÷ 60 = ${h} baki ${m}`, `${a} ÷ 60 = ${h} remainder ${m}`), `= <b>${h} ${JAM()} ${m} ${MIN()}</b>`]); },
      () => { const w = R.int(2, 9), D = L('hari', 'days'); return mcq(`<b>${w} ${L('minggu', 'weeks')}</b> = ? ${D}`, `${w * 7} ${D}`, [`${w * 5} ${D}`, `${w * 7 + 7} ${D}`, `${w + 7} ${D}`, `${w * 10} ${D}`], [L(`1 minggu = 7 hari`, `1 week = 7 days`), `${w} × 7 = <b>${w * 7} ${D}</b>`]); },
      () => { const y = R.int(2, 6), m = R.int(0, 11), Y = L('tahun', 'years'), M = L('bulan', 'months'); const a = y * 12 + m; return mcq(`<b>${y} ${Y}${m ? ' ' + m + ' ' + M : ''}</b> = ? ${M}`, `${a} ${M}`, [`${y * 10 + m} ${M}`, `${a + 12} ${M}`, `${y + m} ${M}`, `${a - 1} ${M}`], [L(`1 tahun = 12 bulan`, `1 year = 12 months`), `${y} × 12 = ${y * 12}${m ? ` ; ${y * 12} + ${m}` : ''}`, `= <b>${a} ${M}</b>`]); },
    ];
    if (level >= 2) opts.push(() => { const d = R.int(2, 9), isAbad = R.chance(0.5), Y = L('tahun', 'years'); const v = isAbad ? d * 100 : d * 10; return mcq(`<b>${d} ${isAbad ? L('abad', 'centuries') : L('dekad', 'decades')}</b> = ? ${Y}`, `${v} ${Y}`, [`${isAbad ? d * 10 : d * 100} ${Y}`, `${d * 12} ${Y}`, `${v + 10} ${Y}`, `${d * 1000} ${Y}`], [isAbad ? L(`1 abad = 100 tahun`, `1 century = 100 years`) : L(`1 dekad = 10 tahun`, `1 decade = 10 years`), `${d} × ${isAbad ? 100 : 10} = <b>${v} ${Y}</b>`]); });
    return R.pick(opts)();
  };
  const t12 = (min) => { const H = Math.floor(min / 60) % 24, M = min % 60; const h = H % 12 || 12; const lbl = L(H < 12 ? 'pagi' : H < 14 ? 'tengah hari' : H < 19 ? 'petang' : 'malam', H < 12 ? 'a.m.' : 'p.m.'); return `${h}:${pad(M)} ${lbl}`; };
  const durText = (m) => (m >= 60 ? `${Math.floor(m / 60)} ${JAM()}${m % 60 ? ' ' + (m % 60) + ' ' + MIN() : ''}` : `${m} ${MIN()}`);
  G.tempoh = ({ step = 5 }) => {
    const s = R.int(7 * 12, 15 * 12) * 5, d = R.int(2, 30) * step;
    const e = s + d, askEnd = R.chance(0.5);
    const act = R.pick([['Kelas pendidikan jasmani', 'A PE lesson'], ['Latihan bola sepak', 'Football practice'], ['Pertandingan bercerita', 'A storytelling contest'], ['Kelas tuisyen', 'A tuition class'], ['Lawatan ke muzium', 'A museum visit']]);
    if (askEnd) return mcq(L(`${act[0]} bermula pada <b>${t12(s)}</b> dan mengambil masa <b>${durText(d)}</b>. Pukul berapakah aktiviti itu tamat?`, `${act[1]} starts at <b>${t12(s)}</b> and lasts <b>${durText(d)}</b>. What time does it end?`), t12(e), [t12(e + 10), t12(e - 5 > s ? e - 5 : e + 15), t12(e + 60), t12(s + d * 2)],
      [L(`Masa tamat = masa mula + tempoh`, `End time = start time + duration`), `${t12(s)} + ${durText(d)}`, `= <b>${t12(e)}</b>`]);
    return mcq(L(`${act[0]} bermula pada <b>${t12(s)}</b> dan tamat pada <b>${t12(e)}</b>. Berapakah tempoh aktiviti itu?`, `${act[1]} starts at <b>${t12(s)}</b> and ends at <b>${t12(e)}</b>. How long does it last?`), durText(d), [durText(d + 10), durText(Math.abs(d - 5) || 15), durText(d + 60), durText(d * 2)],
      [L(`Tempoh = masa tamat − masa mula`, `Duration = end time − start time`), L(`Kira dari ${t12(s)} hingga ${t12(e)} (garis masa: jam penuh dahulu, kemudian minit).`, `Count on from ${t12(s)} to ${t12(e)} (timeline: whole hours first, then minutes).`), `= <b>${durText(d)}</b>`]);
  };
  G.sistem24 = () => {
    const min = R.int(0, 287) * 5, H = Math.floor(min / 60), M = min % 60, s24 = `${pad(H)}${pad(M)}`;
    if (R.chance(0.5)) return mcq(L(`Tukarkan <b>${t12(min)}</b> kepada sistem 24 jam.`, `Convert <b>${t12(min)}</b> to the 24-hour system.`), `${s24}`, [`${pad((H + 12) % 24)}${pad(M)}`, `${pad(H % 12)}${pad(M)}`, `${pad(H)}${pad((M + 30) % 60)}`, `${pad((H + 1) % 24)}${pad(M)}`],
      [H >= 12 ? L(`Waktu selepas tengah hari: tambah 12 pada jam (kecuali 12 tengah hari).`, `After noon: add 12 to the hour (except 12 noon).`) : L(`Waktu pagi: kekalkan jam, tulis 2 digit.`, `Morning: keep the hour, write it with 2 digits.`), L(`Jam: ${pad(H)}, minit: ${pad(M)}`, `Hours: ${pad(H)}, minutes: ${pad(M)}`), `= <b>${s24}</b>`]);
    return mcq(L(`Tukarkan <b>jam ${s24}</b> kepada sistem 12 jam.`, `Convert <b>${s24} hours</b> to the 12-hour system.`), t12(min), [t12((min + 720) % 1440), t12((min + 60) % 1440), t12((min + 30) % 1440), t12((min + 1380) % 1440)],
      [H >= 12 ? L(`Jam ${pad(H)} ≥ 12 → tolak 12 (jika lebih 12) dan guna petang/malam.`, `${pad(H)} ≥ 12 → subtract 12 (if more than 12) and use p.m.`) : L(`Jam kurang daripada 12 → waktu pagi.`, `Less than 12 → a.m.`), `= <b>${t12(min)}</b>`]);
  };

  // ----- UKURAN / MEASUREMENT -----
  const UNITS = { 'm-cm': ['m', 'cm', 100], 'cm-mm': ['cm', 'mm', 10], 'kg-g': ['kg', 'g', 1000], 'l-ml': ['ℓ', 'mℓ', 1000], 'km-m': ['km', 'm', 1000] };
  G.tukarUnit = ({ pairs, decimal = false }) => {
    const [B, S, f] = UNITS[R.pick(pairs)];
    const t = decimal ? R.int(0, 2) : R.int(0, 1);
    const rule = `1 ${B} = ${fmt(f)} ${S}`;
    if (t === 0) { const n = R.int(1, 9); return mcq(`<b>${n} ${B}</b> = ? ${S}`, `${fmt(n * f)} ${S}`, [`${fmt(n * f * 10)} ${S}`, `${fmt(n * f / 10)} ${S}`, `${n + f} ${S}`, `${n} ${S}`], [rule, L(`Unit besar → kecil: darab. `, `Big → small unit: multiply. `) + `${n} × ${fmt(f)} = <b>${fmt(n * f)} ${S}</b>`]); }
    if (t === 1) { const n = R.int(1, 9), r = R.int(1, f - 1), tot = n * f + r; return mcq(`<b>${n} ${B} ${fmt(r)} ${S}</b> = ? ${S}`, `${fmt(tot)} ${S}`, [`${fmt(n * 10 + r)} ${S}`, `${fmt(tot + f)} ${S}`, `${fmt(n + r)} ${S}`, `${fmt(n * f)} ${S}`], [L(`Tukar ${B} kepada ${S}: `, `Change ${B} to ${S}: `) + `${n} × ${fmt(f)} = ${fmt(n * f)} ${S}`, L(`Tambah: `, `Add: `) + `${fmt(n * f)} + ${fmt(r)} = <b>${fmt(tot)} ${S}</b>`]); }
    const v = R.int(1, 9 * f); const big = v / f;
    if (R.chance(0.5)) return mcq(`<b>${fmt(v)} ${S}</b> = ? ${B}`, `${fmt(big)} ${B}`, [`${fmt(big * 10)} ${B}`, `${fmt(big / 10)} ${B}`, `${fmt(v * f)} ${B}`, `${fmt(big + 1)} ${B}`], [rule, L(`Unit kecil → besar: bahagi. `, `Small → big unit: divide. `) + `${fmt(v)} ÷ ${fmt(f)} = <b>${fmt(big)} ${B}</b>`]);
    return mcq(`<b>${fmt(big)} ${B}</b> = ? ${S}`, `${fmt(v)} ${S}`, [`${fmt(v * 10)} ${S}`, `${fmt(v / 10)} ${S}`, `${fmt(big + f)} ${S}`, `${fmt(v + f)} ${S}`], [rule, `${fmt(big)} × ${fmt(f)} = <b>${fmt(v)} ${S}</b>`]);
  };
  G.bandingPanjang = () => {
    const labels = ['A', 'B', 'C', 'D'];
    const lens = R.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, labels.length);
    const items = labels.map((l, i) => ({ label: l, len: lens[i] }));
    const t = R.int(0, 2), mx = items.reduce((a, b) => (b.len > a.len ? b : a)), mn = items.reduce((a, b) => (b.len < a.len ? b : a));
    const vis = `<div class="visbox">${V.lengthBars(items)}</div>`, U = L('unit', 'units');
    if (t === 0) return mcq(L(`Reben manakah yang <b>paling panjang</b>?`, `Which ribbon is the <b>longest</b>?`) + vis, mx.label, labels.filter((x) => x !== mx.label), [L(`Semua reben bermula di garis yang sama — bandingkan hujung kanan.`, `All ribbons start at the same line — compare the right ends.`), L(`Reben ${mx.label} paling jauh: ${mx.len} unit.`, `Ribbon ${mx.label} reaches furthest: ${mx.len} units.`), L(`Jawapan: <b>${mx.label}</b>`, `Answer: <b>${mx.label}</b>`)]);
    if (t === 1) return mcq(L(`Reben manakah yang <b>paling pendek</b>?`, `Which ribbon is the <b>shortest</b>?`) + vis, mn.label, labels.filter((x) => x !== mn.label), [L(`Bandingkan panjang setiap reben.`, `Compare the length of each ribbon.`), L(`Reben ${mn.label} hanya ${mn.len} unit.`, `Ribbon ${mn.label} is only ${mn.len} units.`), L(`Jawapan: <b>${mn.label}</b>`, `Answer: <b>${mn.label}</b>`)]);
    const it = R.pick(items);
    return mcq(L(`Berapakah panjang reben <b>${it.label}</b> dalam unit petak?`, `How long is ribbon <b>${it.label}</b> in grid units?`) + vis, `${it.len} ${U}`, near(it.len, [1, -1, 2, -2]).map((x) => `${x} ${U}`), [L(`Kira petak dari garis permulaan hingga hujung reben ${it.label}.`, `Count the squares from the start line to the end of ribbon ${it.label}.`), `= <b>${it.len} ${U}</b>`]);
  };
  G.ukuranOperasi = () => {
    const t = R.int(0, 2), who = nm();
    if (t === 0) { const total = R.int(2, 5), used = R.int(1, total * 4 - 1) * 250; const left = total * 1000 - used; return mcq(L(`Sebotol jus mengandungi <b>${total} ℓ</b>. ${who} menuang <b>${fmt(used)} mℓ</b> ke dalam gelas. Berapakah isi padu jus yang tinggal dalam mℓ?`, `A bottle holds <b>${total} ℓ</b> of juice. ${who} pours <b>${fmt(used)} mℓ</b> into glasses. How much juice is left, in mℓ?`), `${fmt(left)} mℓ`, [`${fmt(left + 250)} mℓ`, `${fmt(total * 1000 + used)} mℓ`, `${fmt(Math.abs(total * 100 - used))} mℓ`, `${fmt(left - 100)} mℓ`], [L(`Tukar unit dahulu: `, `Change units first: `) + `${total} ℓ = ${fmt(total * 1000)} mℓ`, `${fmt(total * 1000)} − ${fmt(used)}`, `= <b>${fmt(left)} mℓ</b>`]); }
    if (t === 1) { const a = R.int(11, 49) / 10, b = R.int(100, 900); const tot = Math.round(a * 1000 + b); return mcq(L(`Jisim sebuah beg ialah <b>${fmt(a)} kg</b> dan jisim sebuah buku ialah <b>${b} g</b>. Berapakah jumlah jisim, dalam g?`, `A bag has a mass of <b>${fmt(a)} kg</b> and a book has a mass of <b>${b} g</b>. What is their total mass, in g?`), `${fmt(tot)} g`, [`${fmt(a * 100 + b)} g`, `${fmt(tot + 100)} g`, `${fmt(a + b)} g`, `${fmt(tot - 1000)} g`], [L(`Tukar kg kepada g: `, `Change kg to g: `) + `${fmt(a)} × 1 000 = ${fmt(a * 1000)} g`, `${fmt(a * 1000)} + ${b}`, `= <b>${fmt(tot)} g</b>`]); }
    const len = R.int(2, 9), pcs = R.pick([2, 4, 5, 10]); const each = (len * 100) / pcs;
    return mcq(L(`Seutas tali sepanjang <b>${len} m</b> dipotong kepada <b>${pcs}</b> bahagian sama panjang. Berapakah panjang setiap bahagian dalam cm?`, `A <b>${len} m</b> rope is cut into <b>${pcs}</b> equal pieces. How long is each piece, in cm?`), `${fmt(each)} cm`, [`${fmt(len / pcs)} cm`, `${fmt(each * 2)} cm`, `${fmt(len * pcs)} cm`, `${fmt(each + 10)} cm`], [`${len} m = ${len * 100} cm`, `${len * 100} ÷ ${pcs}`, `= <b>${fmt(each)} cm</b>`]);
  };

  // ----- RUANG / SPACE -----
  const SHAPES = () => [[3, L('segi tiga', 'triangle')], [4, L('segi empat sama', 'square')], ['rect', L('segi empat tepat', 'rectangle')], [5, L('pentagon', 'pentagon')], [6, L('heksagon', 'hexagon')], [8, L('oktagon', 'octagon')], [0, L('bulatan', 'circle')]];
  G.bentuk2D = ({ basic = false }) => {
    const all = SHAPES(), set = basic ? all.filter((s) => [3, 4, 'rect', 0].includes(s[0])) : all;
    const [k, name] = R.pick(set);
    const vis = `<div class="visbox">${V.polygon(k, R.pick(V.colors))}</div>`;
    const sides = k === 'rect' ? 4 : k;
    if (!basic && sides && R.chance(0.45)) { const isSisi = R.chance(0.5), what = isSisi ? L('sisi', 'sides') : L('bucu', 'vertices'); return mcq(L(`Berapakah bilangan <b>${what}</b> bagi bentuk ini?`, `How many <b>${what}</b> does this shape have?`) + vis, String(sides), near(sides, [1, -1, 2, -2]).map(String), [isSisi ? L('Sisi ialah garis lurus pada tepi bentuk.', 'A side is a straight edge of the shape.') : L('Bucu ialah titik di mana dua sisi bertemu.', 'A vertex is a corner where two sides meet.'), L(`Kira satu per satu: <b>${sides}</b>.`, `Count them one by one: <b>${sides}</b>.`), L(`Bagi poligon, bilangan sisi = bilangan bucu.`, `For a polygon, number of sides = number of vertices.`)]); }
    return mcq(L(`Apakah nama bentuk ini?`, `What is the name of this shape?`) + vis, name, R.shuffle(set.map((s) => s[1]).filter((x) => x !== name)), [sides ? L(`Kira sisi: ${sides} sisi`, `Count the sides: ${sides}`) + (k === 'rect' ? L(', sisi bertentangan sama panjang.', ', opposite sides are equal.') : k === 4 ? L(', semua sisi sama panjang.', ', all sides are equal.') : '.') : L('Tiada sisi lurus (melengkung).', 'No straight sides (curved).'), L(`Bentuk ini ialah <b>${name}</b>.`, `This shape is a <b>${name}</b>.`)]);
  };
  const SOLIDS = () => ({
    kubus: { n: L('kubus', 'cube'), muka: 6, tepi: 12, bucu: 8, desc: L('6 permukaan rata berbentuk segi empat sama', '6 flat square faces') },
    kuboid: { n: L('kuboid', 'cuboid'), muka: 6, tepi: 12, bucu: 8, desc: L('6 permukaan rata berbentuk segi empat tepat', '6 flat rectangular faces') },
    silinder: { n: L('silinder', 'cylinder'), muka: 3, tepi: 2, bucu: 0, desc: L('2 permukaan rata berbentuk bulatan dan 1 permukaan melengkung', '2 flat circular faces and 1 curved surface') },
    kon: { n: L('kon', 'cone'), muka: 2, tepi: 1, bucu: 1, desc: L('1 permukaan rata (bulatan), 1 permukaan melengkung dan 1 bucu', '1 flat circular face, 1 curved surface and 1 vertex') },
    sfera: { n: L('sfera', 'sphere'), muka: 1, tepi: 0, bucu: 0, desc: L('1 permukaan melengkung sahaja, tiada bucu', 'only 1 curved surface and no vertices') },
    piramid: { n: L('piramid', 'pyramid'), muka: 5, tepi: 8, bucu: 5, desc: L('tapak segi empat sama dan 4 permukaan segi tiga', 'a square base and 4 triangular faces') },
  });
  G.bentuk3D = ({ counts = true }) => {
    const S = SOLIDS(), keys = Object.keys(S), s = R.pick(keys), info = S[s], names = keys.map((k) => S[k].n);
    const t = counts ? R.int(0, 2) : R.int(0, 1);
    if (t === 0) return mcq(L(`Apakah nama bentuk 3D ini?`, `What is the name of this 3D shape?`) + `<div class="visbox">${V.solid(s)}</div>`, info.n, R.shuffle(names.filter((x) => x !== info.n)), [L(`Perhatikan permukaan: ${info.desc}.`, `Look at the faces: ${info.desc}.`), L(`Bentuk ini ialah <b>${info.n}</b>.`, `This shape is a <b>${info.n}</b>.`)]);
    if (t === 1) return mcq(L(`Bentuk 3D manakah yang mempunyai <b>${info.desc}</b>?`, `Which 3D shape has <b>${info.desc}</b>?`), info.n, R.shuffle(names.filter((x) => x !== info.n)), [L(`Bayangkan setiap bentuk dan kira permukaannya.`, `Picture each shape and count its faces.`), L(`Ciri ini milik <b>${info.n}</b>.`, `This describes a <b>${info.n}</b>.`)], OBJ);
    const sx = R.pick(['kubus', 'kuboid', 'piramid']), isB = R.chance(0.5), v = S[sx][isB ? 'bucu' : 'tepi'], what = isB ? L('bucu', 'vertices') : L('tepi', 'edges');
    return mcq(L(`Berapakah bilangan <b>${what}</b> bagi ${S[sx].n}?`, `How many <b>${what}</b> does a ${S[sx].n} have?`) + `<div class="visbox">${V.solid(sx)}</div>`, String(v), near(v, [1, -1, 2, 4, -2]).map(String), [isB ? L('Bucu = titik pertemuan tepi.', 'A vertex is where edges meet.') : L('Tepi = garis pertemuan dua permukaan.', 'An edge is where two faces meet.'), L(`Kira bahagian atas, tengah dan bawah.`, `Count the top, middle and bottom.`), `${S[sx].n}: <b>${v}</b> ${what}.`]);
  };
  G.perimeterLuas = ({ segitiga = false }) => {
    if (segitiga && R.chance(0.35)) { const b = R.int(2, 12) * 2, h = R.int(3, 12), A = (b * h) / 2; return mcq(L(`Hitung <b>luas</b> segi tiga ini.`, `Find the <b>area</b> of this triangle.`) + `<div class="visbox">${V.triangleDims(b, h)}</div>`, `${A} cm²`, [`${b * h} cm²`, `${b + h} cm²`, `${A + b} cm²`, `${A} cm`], [L(`Luas segi tiga = ½ × tapak × tinggi`, `Area of triangle = ½ × base × height`), `= ½ × ${b} × ${h}`, `= <b>${A} cm²</b>`]); }
    const w = R.int(3, 15), h = R.int(2, 10), sq = R.chance(0.25), H = sq ? w : h;
    const P = 2 * (w + H), A = w * H, shape = sq ? L('segi empat sama', 'square') : L('segi empat tepat', 'rectangle');
    const vis = `<div class="visbox">${V.rectDims(w, H)}</div>`;
    if (R.chance(0.5)) return mcq(L(`Hitung <b>perimeter</b> ${shape} ini.`, `Find the <b>perimeter</b> of this ${shape}.`) + vis, `${P} cm`, [`${A} cm`, `${w + H} cm`, `${P + 2} cm`, `${P} cm²`], [L(`Perimeter = jumlah panjang semua sisi`, `Perimeter = total length of all sides`), `= ${w} + ${H} + ${w} + ${H}`, `= <b>${P} cm</b>`]);
    return mcq(L(`Hitung <b>luas</b> ${shape} ini.`, `Find the <b>area</b> of this ${shape}.`) + vis, `${A} cm²`, [`${P} cm²`, `${A + w} cm²`, `${w + H} cm²`, `${A} cm`], [L(`Luas = panjang × lebar`, `Area = length × width`), `= ${w} × ${H}`, L(`= <b>${A} cm²</b> (unit persegi)`, `= <b>${A} cm²</b> (square units)`)]);
  };
  G.isipadu = () => {
    const l = R.int(2, 12), w = R.int(2, 8), h = R.int(2, 10), V3 = l * w * h;
    if (R.chance(0.3)) { const s = R.int(2, 9); return mcq(L(`Sebuah kubus mempunyai sisi <b>${s} cm</b>. Berapakah isi padunya?`, `A cube has sides of <b>${s} cm</b>. What is its volume?`), `${s ** 3} cm³`, [`${s * 3} cm³`, `${s * s} cm³`, `${s ** 3 + s} cm³`, `${6 * s * s} cm³`], [L(`Isi padu kubus = sisi × sisi × sisi`, `Volume of cube = side × side × side`), `= ${s} × ${s} × ${s}`, `= <b>${s ** 3} cm³</b>`]); }
    return mcq(L(`Hitung <b>isi padu</b> kuboid ini.`, `Find the <b>volume</b> of this cuboid.`) + `<div class="visbox">${V.cuboid(l, w, h)}</div>`, `${V3} cm³`, [`${l + w + h} cm³`, `${l * w} cm³`, `${2 * (l * w + l * h + w * h)} cm³`, `${V3 + l} cm³`], [L(`Isi padu kuboid = panjang × lebar × tinggi`, `Volume of cuboid = length × width × height`), `= ${l} × ${w} × ${h}`, `= <b>${V3} cm³</b>`]);
  };
  G.sudut = ({ level = 1 }) => {
    if (level === 1 || R.chance(0.3)) {
      const deg = R.pick([30, 45, 60, 90, 90, 120, 135, 150]);
      const types = L(['sudut tirus', 'sudut tegak', 'sudut cakah', 'sudut refleks'], ['acute angle', 'right angle', 'obtuse angle', 'reflex angle']);
      const ans = deg < 90 ? types[0] : deg === 90 ? types[1] : types[2];
      return mcq(L(`Apakah jenis sudut ini?`, `What type of angle is this?`) + `<div class="visbox">${V.angle(deg)}</div>`, ans, types.filter((x) => x !== ans), [L(`Sudut tegak = tepat 90° (seperti bucu buku).`, `A right angle is exactly 90° (like the corner of a book).`), L(`Kurang daripada 90° → tirus; antara 90° dan 180° → cakah.`, `Less than 90° → acute; between 90° and 180° → obtuse.`), L(`Sudut ini ialah <b>${ans}</b>.`, `This is an <b>${ans}</b>.`)]);
    }
    if (R.chance(0.5)) { const a = R.int(30, 80), b = R.int(30, 150 - a), c = 180 - a - b; return mcq(L(`Cari nilai sudut <b>?</b> dalam segi tiga ini.`, `Find the angle marked <b>?</b> in this triangle.`) + `<div class="visbox">${V.triangleAngles(a, b)}</div>`, `${c}°`, [`${360 - a - b}°`, `${a + b}°`, `${c + 10}°`, `${90 - Math.min(c, 89)}°`], [L(`Hasil tambah sudut dalam segi tiga = 180°`, `Angles in a triangle add up to 180°`), `? = 180° − ${a}° − ${b}°`, `= <b>${c}°</b>`]); }
    const a = R.int(25, 155), c = 180 - a;
    return mcq(L(`Dua sudut terletak pada satu <b>garis lurus</b>. Satu sudut ialah <b>${a}°</b>. Berapakah sudut yang satu lagi?`, `Two angles lie on a <b>straight line</b>. One angle is <b>${a}°</b>. What is the other angle?`), `${c}°`, [`${360 - a}°`, `${90 - (a % 90)}°`, `${c + 10}°`, `${a}°`], [L(`Sudut pada garis lurus = 180°`, `Angles on a straight line = 180°`), `180° − ${a}°`, `= <b>${c}°</b>`]);
  };
  G.bulatan = () => {
    const r = R.int(2, 15);
    if (R.chance(0.5)) return mcq(L(`Jejari sebuah bulatan ialah <b>${r} cm</b>. Berapakah diameternya?`, `The radius of a circle is <b>${r} cm</b>. What is its diameter?`) + `<div class="visbox">${V.circleParts(r + ' cm')}</div>`, `${2 * r} cm`, [`${r / 2} cm`, `${r} cm`, `${r * 3} cm`, `${2 * r + 1} cm`], [L(`Diameter = 2 × jejari`, `Diameter = 2 × radius`), `= 2 × ${r}`, `= <b>${2 * r} cm</b>`]);
    const d = r * 2; return mcq(L(`Diameter sebuah bulatan ialah <b>${d} cm</b>. Berapakah jejarinya?`, `The diameter of a circle is <b>${d} cm</b>. What is its radius?`), `${r} cm`, [`${d * 2} cm`, `${d} cm`, `${r + 1} cm`, `${r - 1} cm`], [L(`Jejari = diameter ÷ 2`, `Radius = diameter ÷ 2`), `= ${d} ÷ 2`, `= <b>${r} cm</b>`]);
  };

  // ----- KOORDINAT, NISBAH, KADARAN / COORDINATES, RATIO, PROPORTION -----
  G.koordinat = ({ size = 6 }) => {
    const labels = ['A', 'B', 'C', 'D'], pts = [], used = new Set();
    while (pts.length < 4) { const x = R.int(0, size), y = R.int(0, size), k = `${x},${y}`; if (!used.has(k) && !used.has(`${y},${x}`)) { used.add(k); pts.push({ l: labels[pts.length], x, y }); } }
    const p = R.pick(pts), vis = `<div class="visbox">${V.grid(pts, size)}</div>`;
    if (R.chance(0.6)) return mcq(L(`Apakah <b>koordinat</b> titik ${p.l}?`, `What are the <b>coordinates</b> of point ${p.l}?`) + vis, `(${p.x}, ${p.y})`, [`(${p.y}, ${p.x})`, ...pts.filter((q) => q !== p).map((q) => `(${q.x}, ${q.y})`), `(${p.x + 1}, ${p.y})`], [L(`Baca paksi mengufuk (x) dahulu: <b>${p.x}</b>`, `Read the horizontal axis (x) first: <b>${p.x}</b>`), L(`Kemudian paksi mencancang (y): <b>${p.y}</b>`, `Then the vertical axis (y): <b>${p.y}</b>`), L(`Koordinat = <b>(${p.x}, ${p.y})</b>`, `Coordinates = <b>(${p.x}, ${p.y})</b>`)]);
    return mcq(L(`Titik manakah berada pada koordinat <b>(${p.x}, ${p.y})</b>?`, `Which point is at <b>(${p.x}, ${p.y})</b>?`) + vis, p.l, labels.filter((x) => x !== p.l), [L(`Dari asalan (0, 0), gerak ${p.x} unit ke kanan.`, `From the origin (0, 0), move ${p.x} units right.`), L(`Kemudian ${p.y} unit ke atas.`, `Then ${p.y} units up.`), L(`Titik itu ialah <b>${p.l}</b>`, `The point is <b>${p.l}</b>`)]);
  };
  G.nisbah = ({ simplify = false }) => {
    const k = simplify ? R.int(2, 5) : 1; let a, b; do { a = R.int(1, 9); b = R.int(1, 9); } while (a === b || gcd(a, b) !== 1);
    const A = a * k, B = b * k, pair = R.pick([['epal', 'oren', 'apples', 'oranges'], ['murid lelaki', 'murid perempuan', 'boys', 'girls'], ['kereta merah', 'kereta biru', 'red cars', 'blue cars'], ['buku cerita', 'buku latihan', 'storybooks', 'exercise books'], ['ayam', 'itik', 'chickens', 'ducks']]);
    const x1 = L(pair[0], pair[2]), x2 = L(pair[1], pair[3]);
    const simp = simplify ? L(' dalam bentuk termudah', ' in its simplest form') : '';
    if (R.chance(0.7)) return mcq(L(`Terdapat <b>${A} ${x1}</b> dan <b>${B} ${x2}</b>. Apakah nisbah bilangan ${x1} kepada bilangan ${x2}${simp}?`, `There are <b>${A} ${x1}</b> and <b>${B} ${x2}</b>. What is the ratio of ${x1} to ${x2}${simp}?`), `${a} : ${b}`, [`${b} : ${a}`, `${a} : ${a + b}`, simplify ? `${A} : ${B}` : `${a + b} : ${b}`, `${b} : ${a + b}`],
      [L(`Nisbah ${x1} kepada ${x2} = ${A} : ${B} (ikut susunan soalan)`, `Ratio of ${x1} to ${x2} = ${A} : ${B} (keep the order in the question)`), simplify ? L(`Bahagi kedua-dua dengan ${k}`, `Divide both by ${k}`) : '', `= <b>${a} : ${b}</b>`]);
    return mcq(L(`Terdapat <b>${A} ${x1}</b> dan <b>${B} ${x2}</b>. Apakah nisbah bilangan ${x1} kepada <b>jumlah</b> semuanya${simp}?`, `There are <b>${A} ${x1}</b> and <b>${B} ${x2}</b>. What is the ratio of ${x1} to the <b>total</b>${simp}?`), `${a} : ${a + b}`, [`${a} : ${b}`, `${b} : ${a + b}`, `${a + b} : ${a}`, `${A} : ${A + B + 1}`],
      [L(`Jumlah = ${A} + ${B} = ${A + B}`, `Total = ${A} + ${B} = ${A + B}`), L(`Nisbah = ${A} : ${A + B}`, `Ratio = ${A} : ${A + B}`), simplify ? L(`Permudahkan (÷ ${k}) → <b>${a} : ${a + b}</b>`, `Simplify (÷ ${k}) → <b>${a} : ${a + b}</b>`) : `= <b>${a} : ${a + b}</b>`]);
  };
  G.kadaran = () => {
    const u = R.int(2, 9), n1 = R.int(2, 6), n2 = R.int(3, 12), item = R.pick([['buku', 'books'], ['pen', 'pens'], ['tiket wayang', 'movie tickets'], ['kotak susu', 'cartons of milk'], ['bekas air', 'water bottles']]);
    if (n1 === n2) return G.kadaran();
    return mcq(L(`Harga <b>${n1}</b> ${item[0]} ialah <b>${RM(u * n1)}</b>. Berapakah harga <b>${n2}</b> ${item[0]} yang sama?`, `<b>${n1}</b> ${item[1]} cost <b>${RM(u * n1)}</b>. How much do <b>${n2}</b> ${item[1]} cost?`), RM(u * n2), [RM(u * n1 + n2), RM(u * (n2 + 1)), RM(u * n2 * n1), RM(u)],
      [L(`Kaedah unitari — cari harga seunit: `, `Unitary method — find the price of one: `) + `${RM(u * n1)} ÷ ${n1} = ${RM(u)}`, `${RM(u)} × ${n2}`, `= <b>${RM(u * n2)}</b>`]);
  };

  // ----- PENGURUSAN DATA / DATA HANDLING -----
  const CAT = () => [[L('Buah kegemaran', 'Favourite fruit'), L(['Epal', 'Pisang', 'Durian', 'Mangga', 'Betik'], ['Apple', 'Banana', 'Durian', 'Mango', 'Papaya'])], [L('Sukan kegemaran', 'Favourite sport'), L(['Bola', 'Badminton', 'Renang', 'Larian', 'Ping pong'], ['Football', 'Badminton', 'Swimming', 'Running', 'Ping pong'])], [L('Warna kegemaran', 'Favourite colour'), L(['Merah', 'Biru', 'Hijau', 'Kuning', 'Ungu'], ['Red', 'Blue', 'Green', 'Yellow', 'Purple'])], [L('Haiwan peliharaan', 'Pets'), L(['Kucing', 'Ikan', 'Arnab', 'Burung', 'Kura-kura'], ['Cat', 'Fish', 'Rabbit', 'Bird', 'Tortoise'])]];
  G.piktograf = ({ per = 1 }) => {
    const [title, labs] = R.pick(CAT()), n = 4, labels = labs.slice(0, n);
    const vals = labels.map(() => R.int(1, 6) * per);
    const emoji = R.pick(['😀', '⭐', '🍎', '⚽', '🐱']);
    const vis = `<div class="visbox"><div class="picto-title">${title}</div>${V.pictograph(labels.map((l, i) => ({ label: l, count: vals[i] })), emoji, per)}</div>`;
    const t = R.int(0, 2), i = R.int(0, n - 1);
    if (t === 0) return mcq(L(`Berapakah bilangan murid yang memilih <b>${labels[i]}</b>?`, `How many pupils chose <b>${labels[i]}</b>?`) + vis, String(vals[i]), near(vals[i], [per, -per, 1, 2]).map(String), [L(`Kira simbol pada baris ${labels[i]}: ${vals[i] / per}`, `Count the symbols in the ${labels[i]} row: ${vals[i] / per}`), per > 1 ? L(`Setiap simbol = ${per}, jadi ${vals[i] / per} × ${per}`, `Each symbol = ${per}, so ${vals[i] / per} × ${per}`) : L(`Setiap simbol = 1`, `Each symbol = 1`), `= <b>${vals[i]}</b>`]);
    if (t === 1) { const mx = Math.max(...vals); if (vals.filter((v) => v === mx).length > 1) return G.piktograf({ per }); const Lb = labels[vals.indexOf(mx)]; return mcq(L(`Pilihan manakah yang <b>paling popular</b>?`, `Which choice is the <b>most popular</b>?`) + vis, Lb, labels.filter((x) => x !== Lb), [L(`Cari baris yang paling banyak simbol.`, `Find the row with the most symbols.`), `${Lb}: ${mx}`, L(`Jawapan: <b>${Lb}</b>`, `Answer: <b>${Lb}</b>`)]); }
    const tot = vals.reduce((a, b) => a + b, 0);
    return mcq(L(`Berapakah <b>jumlah</b> murid dalam piktograf ini?`, `How many pupils are shown <b>altogether</b>?`) + vis, String(tot), near(tot, [1, -1, per, 2]).map(String), [L(`Tambah semua nilai: `, `Add all the values: `) + vals.join(' + '), `= <b>${tot}</b>`]);
  };
  G.cartaPalang = ({ max = 20 }) => {
    const [title, labs] = R.pick(CAT()), n = R.int(4, 5), labels = labs.slice(0, n);
    const step = max > 50 ? 10 : max > 20 ? 5 : 1;
    let vals; do vals = labels.map(() => R.int(1, max / step) * step); while (new Set(vals).size < n);
    const vis = `<div class="visbox">${V.bar(labels, vals, title, L('Bilangan', 'Number'))}</div>`;
    const t = R.int(0, 3), i = R.int(0, n - 1), j = (i + R.int(1, n - 1)) % n;
    if (t === 0) return mcq(L(`Berapakah bilangan bagi <b>${labels[i]}</b>?`, `What is the number for <b>${labels[i]}</b>?`) + vis, String(vals[i]), near(vals[i], [step, -step, step * 2]).map(String), [L(`Cari palang ${labels[i]}.`, `Find the ${labels[i]} bar.`), L(`Baca nilai pada paksi mencancang di hujung palang.`, `Read the value on the vertical axis at the top of the bar.`), `= <b>${vals[i]}</b>`]);
    if (t === 1) { const mx = Math.max(...vals), Lb = labels[vals.indexOf(mx)]; return mcq(L(`Kategori manakah yang mempunyai bilangan <b>paling tinggi</b>?`, `Which category has the <b>highest</b> number?`) + vis, Lb, labels.filter((x) => x !== Lb), [L(`Cari palang yang paling tinggi.`, `Find the tallest bar.`), `${Lb} = ${mx}`, L(`Jawapan: <b>${Lb}</b>`, `Answer: <b>${Lb}</b>`)]); }
    if (t === 2) { const d = Math.abs(vals[i] - vals[j]); return mcq(L(`Berapakah <b>beza</b> bilangan antara ${labels[i]} dan ${labels[j]}?`, `What is the <b>difference</b> between ${labels[i]} and ${labels[j]}?`) + vis, String(d), [vals[i] + vals[j], ...near(d, [step, -step])].map(String), [`${labels[i]} = ${vals[i]}, ${labels[j]} = ${vals[j]}`, L(`Beza = `, `Difference = `) + `${Math.max(vals[i], vals[j])} − ${Math.min(vals[i], vals[j])}`, `= <b>${d}</b>`]); }
    const tot = vals.reduce((a, b) => a + b, 0);
    return mcq(L(`Berapakah <b>jumlah</b> keseluruhan?`, `What is the <b>total</b>?`) + vis, String(tot), near(tot, [step, -step, 10]).map(String), [L(`Baca setiap palang: `, `Read each bar: `) + vals.join(', '), L(`Tambah: `, `Add: `) + vals.join(' + '), `= <b>${tot}</b>`]);
  };
  G.statistik = ({ median = false }) => {
    const n = R.int(4, 6), mean = R.int(5, 40);
    let arr = Array.from({ length: n - 1 }, () => R.int(Math.max(1, mean - 10), mean + 10));
    const last = mean * n - arr.reduce((a, b) => a + b, 0);
    if (last < 1) return G.statistik({ median });
    arr.push(last); arr = R.shuffle(arr);
    const list = arr.join(', ');
    const opts = ['min', 'julat'];
    if (median) opts.push('median', 'mod');
    const t = R.pick(opts);
    const sorted = [...arr].sort((a, b) => a - b);
    const data = L('bagi data berikut:', 'of the data below:');
    if (t === 'min') return mcq(L(`Cari <b>min</b> (purata) `, `Find the <b>mean</b> (average) `) + data + `<div class="bignum small">${list}</div>`, String(mean), near(mean, [1, -1, 2, 5]).map(String), [L(`Jumlah = `, `Sum = `) + `${arr.join(' + ')} = ${mean * n}`, L(`Min = jumlah ÷ bilangan data = `, `Mean = sum ÷ number of data = `) + `${mean * n} ÷ ${n}`, `= <b>${mean}</b>`]);
    if (t === 'julat') { const j = sorted[n - 1] - sorted[0]; return mcq(L(`Cari <b>julat</b> `, `Find the <b>range</b> `) + data + `<div class="bignum small">${list}</div>`, String(j), [sorted[n - 1], sorted[0] + sorted[n - 1], j + 1, j - 1].map(String), [L(`Nilai terbesar = ${sorted[n - 1]}, nilai terkecil = ${sorted[0]}`, `Largest = ${sorted[n - 1]}, smallest = ${sorted[0]}`), L(`Julat = `, `Range = `) + `${sorted[n - 1]} − ${sorted[0]}`, `= <b>${j}</b>`]); }
    if (t === 'mod') { const m = R.pick(arr); const arr2 = R.shuffle([...arr.filter((x) => x !== m), m, m].slice(-7)); const cnt = {}; arr2.forEach((x) => (cnt[x] = (cnt[x] || 0) + 1)); const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]); if (top[1] && top[1][1] === top[0][1]) return G.statistik({ median }); return mcq(L(`Cari <b>mod</b> `, `Find the <b>mode</b> `) + data + `<div class="bignum small">${arr2.join(', ')}</div>`, top[0][0], arr2.filter((x) => String(x) !== top[0][0]).map(String), [L(`Mod = nilai yang paling kerap muncul.`, `Mode = the value that appears most often.`), L(`${top[0][0]} muncul ${top[0][1]} kali.`, `${top[0][0]} appears ${top[0][1]} times.`), L(`Mod = <b>${top[0][0]}</b>`, `Mode = <b>${top[0][0]}</b>`)]); }
    const odd = n % 2 === 1, med = odd ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    return mcq(L(`Cari <b>median</b> `, `Find the <b>median</b> `) + data + `<div class="bignum small">${list}</div>`, fmt(med), [arr[Math.floor(n / 2)], mean === med ? mean + 1 : mean, sorted[0], fmt(med + 1)].map(String),
      [L(`Susun menaik: `, `Arrange in ascending order: `) + sorted.join(', '), odd ? L(`Bilangan data ganjil (${n}) → nilai di tengah.`, `Odd number of data (${n}) → the middle value.`) : L(`Bilangan data genap (${n}) → purata dua nilai tengah: `, `Even number of data (${n}) → average of the two middle values: `) + (odd ? '' : `(${sorted[n / 2 - 1]} + ${sorted[n / 2]}) ÷ 2`), `Median = <b>${fmt(med)}</b>`]);
  };
  G.peluang = () => {
    const cols = L(['merah', 'biru', 'hijau', 'kuning'], ['red', 'blue', 'green', 'yellow']);
    const a = R.pick(cols), b = R.pick(cols.filter((x) => x !== a));
    const t = R.int(0, 3);
    const O = L(['pasti', 'mustahil', 'lebih berkemungkinan', 'kurang berkemungkinan', 'sama kemungkinan'], ['certain', 'impossible', 'more likely', 'less likely', 'equally likely']);
    let q, ans, why;
    if (t === 0) { const n = R.int(4, 10); q = L(`Sebuah beg mengandungi <b>${n} biji guli ${a}</b> sahaja. Sebiji guli diambil secara rawak. Apakah peluang mendapat guli <b>${b}</b>?`, `A bag holds only <b>${n} ${a} marbles</b>. One marble is picked at random. What is the chance of getting a <b>${b}</b> marble?`); ans = O[1]; why = L(`Tiada guli ${b} dalam beg → tidak mungkin berlaku.`, `There are no ${b} marbles → it cannot happen.`); }
    else if (t === 1) { const n = R.int(4, 10); q = L(`Sebuah beg mengandungi <b>${n} biji guli ${a}</b> sahaja. Apakah peluang mendapat guli <b>${a}</b>?`, `A bag holds only <b>${n} ${a} marbles</b>. What is the chance of getting a <b>${a}</b> marble?`); ans = O[0]; why = L(`Semua guli berwarna ${a} → pasti berlaku.`, `Every marble is ${a} → it will certainly happen.`); }
    else if (t === 2) { const x = R.int(6, 10), y = R.int(1, 3), pickA = R.chance(0.5); const c = pickA ? a : b; ans = pickA ? O[2] : O[3]; q = L(`Sebuah kotak mengandungi <b>${x} kad ${a}</b> dan <b>${y} kad ${b}</b>. Apakah peluang mendapat kad <b>${c}</b>?`, `A box has <b>${x} ${a} cards</b> and <b>${y} ${b} cards</b>. What is the chance of picking a <b>${c}</b> card?`); why = L(`Bandingkan bilangan: ${x} kad ${a}, ${y} kad ${b}.`, `Compare the numbers: ${x} ${a} cards, ${y} ${b} cards.`); }
    else { const x = R.int(3, 8); q = L(`Sebuah kotak mengandungi <b>${x} kad ${a}</b> dan <b>${x} kad ${b}</b>. Apakah peluang mendapat kad ${a}?`, `A box has <b>${x} ${a} cards</b> and <b>${x} ${b} cards</b>. What is the chance of picking a ${a} card?`); ans = O[4]; why = L(`Bilangan kad ${a} sama dengan kad ${b} (${x} : ${x}).`, `There are as many ${a} cards as ${b} cards (${x} : ${x}).`); }
    return mcq(q, ans, R.shuffle(O.filter((x) => x !== ans)), [why, L(`Peluang: <b>${ans}</b>`, `Chance: <b>${ans}</b>`)], OBJ);
  };
  G.cartaPai = () => {
    const sets = [[50, 25, 25], [40, 30, 20, 10], [25, 25, 50], [60, 20, 20], [30, 30, 40], [45, 35, 20]];
    const pcts = R.pick(sets), [title, labs] = R.pick(CAT()), labels = labs.slice(0, pcts.length);
    const total = R.pick([200, 400, 500, 800, 1000, 120, 60]);
    const i = R.int(0, pcts.length - 1), val = (pcts[i] * total) / 100;
    if (!Number.isInteger(val)) return G.cartaPai();
    return mcq(L(`Carta pai menunjukkan <b>${title.toLowerCase()}</b> bagi <b>${total}</b> orang murid. Berapakah bilangan murid yang memilih <b>${labels[i]}</b>?`, `The pie chart shows the <b>${title.toLowerCase()}</b> of <b>${total}</b> pupils. How many pupils chose <b>${labels[i]}</b>?`) + `<div class="visbox">${V.pieChart(labels.map((l, k) => ({ label: l, pct: pcts[k] })))}</div>`, fmt(val), [pcts[i], val * 2, total - val, val + 10].map(fmt),
      [L(`${labels[i]} = ${pcts[i]}% daripada ${total}`, `${labels[i]} = ${pcts[i]}% of ${total}`), `${pcts[i]}/100 × ${total}`, `= <b>${fmt(val)}</b>`]);
  };

  // ================= KBAT (Kemahiran Berfikir Aras Tinggi / Higher-Order Thinking) =================
  const K = (o) => ({ ...o, kbat: true });
  G.kbatNombor = ({ tahun }) => {
    const t = R.int(0, 2);
    if (t === 0 || tahun <= 2) {
      let tens, ones; do { tens = R.int(2, 9); ones = R.int(0, tens - 1); } while (tens - ones < 2);
      const diff = tens - ones, sum = tens + ones, n = tens * 10 + ones;
      const others = []; for (let x = 10; x < 100; x++) { const a = Math.floor(x / 10), b = x % 10; if (x !== n && (a + b === sum || a - b === diff)) others.push(x); }
      const pairs = Array.from({ length: 10 }, (_, a) => a).filter((a) => sum - a >= 0 && sum - a <= 9 && a > 0).map((a) => `${a}${sum - a}`).join(', ');
      return K(mcq(L(`🕵️ <b>Nombor misteri!</b> Saya nombor dua digit.<ul><li>Digit puluh saya <b>${diff} lebih</b> daripada digit sa.</li><li>Hasil tambah dua digit saya ialah <b>${sum}</b>.</li></ul>Siapakah saya?`, `🕵️ <b>Mystery number!</b> I am a 2-digit number.<ul><li>My tens digit is <b>${diff} more</b> than my ones digit.</li><li>My two digits add up to <b>${sum}</b>.</li></ul>Who am I?`), String(n), R.shuffle(others).map(String),
        [L(`Senaraikan nombor yang hasil tambah digitnya ${sum}: `, `List the numbers whose digits add up to ${sum}: `) + pairs, L(`Pilih yang digit puluhnya ${diff} lebih daripada digit sa: `, `Pick the one whose tens digit is ${diff} more than its ones digit: `) + `${tens} − ${ones} = ${diff} ✔`, L(`Nombor misteri = <b>${n}</b>`, `Mystery number = <b>${n}</b>`)]));
    }
    if (t === 1) {
      const digits = R.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]).slice(0, tahun >= 5 ? 5 : 4);
      const desc = [...digits].sort((a, b) => b - a), asc = [...digits].sort((a, b) => a - b);
      if (asc[0] === 0) { const k = asc.findIndex((x) => x > 0); [asc[0], asc[k]] = [asc[k], asc[0]]; }
      const big = +desc.join(''), small = +asc.join(''), d = big - small;
      return K(mcq(L(`Gunakan <b>semua</b> digit ${digits.join(', ')} sekali sahaja. Hitung <b>beza</b> antara nombor <b>terbesar</b> dan nombor <b>terkecil</b> yang boleh dibentuk.`, `Use <b>all</b> the digits ${digits.join(', ')} once each. Find the <b>difference</b> between the <b>largest</b> and the <b>smallest</b> number you can make.`), fmt(d), [fmt(big + small), fmt(d + 9), fmt(big - +[...digits].sort((a, b) => a - b).join('')), fmt(d - 90)],
        [L(`Nombor terbesar: susun digit menurun → `, `Largest: digits in descending order → `) + fmt(big), L(`Nombor terkecil: susun menaik (digit pertama bukan 0) → `, `Smallest: ascending order (first digit not 0) → `) + fmt(small), L(`Beza = `, `Difference = `) + `${fmt(big)} − ${fmt(small)} = <b>${fmt(d)}</b>`]));
    }
    const a = R.int(3, 9), b = R.int(2, Math.min(6, a - 1)), tot = R.int(20, 60);
    const x = R.int(5, 15), total = a * x + b * (tot - x);
    return K(mcq(L(`Sebuah kedai menjual guli dalam bungkusan <b>${a} biji</b> dan <b>${b} biji</b>. Encik Tan membeli <b>${tot} bungkusan</b> dan mendapat <b>${total} biji</b> guli kesemuanya. Berapakah bungkusan ${a} biji yang dibeli?`, `A shop sells marbles in packets of <b>${a}</b> and packets of <b>${b}</b>. Mr Tan buys <b>${tot} packets</b> and gets <b>${total} marbles</b> in all. How many packets of ${a} did he buy?`), String(x), near(x, [1, -1, 2, -2, 5]).map(String),
      [L(`Andaikan semua ${tot} bungkusan berisi ${b} biji: `, `Suppose all ${tot} packets had ${b}: `) + `${tot} × ${b} = ${tot * b}`, L(`Lebihan: `, `Extra: `) + `${total} − ${tot * b} = ${total - tot * b}`, L(`Setiap bungkusan ${a} biji memberi ${a - b} lebih: `, `Each packet of ${a} gives ${a - b} more: `) + `${total - tot * b} ÷ ${a - b} = <b>${x}</b>`, L(`Semak: `, `Check: `) + `${x} × ${a} + ${tot - x} × ${b} = ${total} ✔`]));
  };
  G.kbatWang = ({ tahun }) => {
    const m = tahun <= 2 ? 1 : tahun <= 4 ? 5 : 10;
    const [A] = two();
    if (R.chance(0.5) || tahun <= 3) {
      const pA = R.int(2, 9) * m, pB = R.int(2, 9) * m, qa = R.int(2, 4), qb = R.int(1, 3);
      const cost = pA * qa + pB * qb, pay = Math.ceil((cost + 1) / 10) * 10 + (tahun >= 4 ? 50 : 0), ch = pay - cost;
      return K(mcq(L(`${A} membeli <b>${qa}</b> buah buku berharga <b>RM${pA}</b> sebuah dan <b>${qb}</b> beg berharga <b>RM${pB}</b> sebuah. Dia membayar <b>RM${pay}</b>. Dia mahu membahagikan baki wangnya sama banyak dengan adiknya. Berapakah yang diterima oleh adiknya?`, `${A} buys <b>${qa}</b> books at <b>RM${pA}</b> each and <b>${qb}</b> bag(s) at <b>RM${pB}</b> each, and pays <b>RM${pay}</b>. The change is shared equally with a younger sister. How much does the sister get?`), RM(ch / 2), [RM(ch), RM(cost / 2), RM((ch + pA) / 2), RM(ch / 2 + 1)],
        [L(`Harga buku: `, `Books: `) + `${qa} × RM${pA} = RM${qa * pA}`, L(`Harga beg: `, `Bags: `) + `${qb} × RM${pB} = RM${qb * pB}`, L(`Jumlah = `, `Total = `) + `RM${qa * pA} + RM${qb * pB} = RM${cost}`, L(`Baki = `, `Change = `) + `RM${pay} − RM${cost} = RM${ch}`, L(`Dibahagi 2: `, `Shared by 2: `) + `RM${ch} ÷ 2 = <b>${RM(ch / 2)}</b>`]));
    }
    const save = R.int(2, 8) * (tahun >= 5 ? 5 : 1), target = save * R.int(6, 15) + R.int(1, save - 1), have = R.int(1, save) * 2;
    const weeks = Math.ceil((target - have) / save), W = L('minggu', 'weeks');
    return K(mcq(L(`${A} mahu membeli sebuah basikal berharga <b>RM${target}</b>. Dia sudah ada <b>RM${have}</b> dan menyimpan <b>RM${save}</b> setiap minggu. Selepas <b>berapa minggu</b> dia dapat membeli basikal itu buat kali pertama?`, `${A} wants a bicycle that costs <b>RM${target}</b>. ${A} already has <b>RM${have}</b> and saves <b>RM${save}</b> every week. After <b>how many weeks</b> can ${A} first buy the bicycle?`), `${weeks} ${W}`, [`${weeks - 1} ${W}`, `${weeks + 1} ${W}`, `${Math.ceil(target / save)} ${W}`, `${weeks + 2} ${W}`],
      [L(`Wang yang masih diperlukan: `, `Money still needed: `) + `RM${target} − RM${have} = RM${target - have}`, `RM${target - have} ÷ RM${save} = ${fmt((target - have) / save)}`, L(`Mesti cukup wang → bundarkan <b>ke atas</b>: `, `Must have enough → round <b>up</b>: `) + `<b>${weeks} ${W}</b>`, L(`Semak: `, `Check: `) + `RM${have} + ${weeks} × RM${save} = RM${have + weeks * save} ≥ RM${target} ✔`]));
  };
  G.kbatMasa = ({ tahun }) => {
    if (tahun <= 2) {
      const h = R.int(1, 9), d = R.pick([30, 60, 90]), e = h * 60 + d * 2, who = nm();
      return K(mcq(L(`${who} mula membaca buku pada pukul <b>${h}:00</b>. Dia membaca selama <b>${d} minit</b>, berehat <b>${d} minit</b>, kemudian main bola. Pukul berapakah dia mula main bola?`, `${who} starts reading at <b>${h}:00</b>, reads for <b>${d} minutes</b>, rests for <b>${d} minutes</b>, then plays football. What time does the football start?`), `${Math.floor(e / 60)}:${pad(e % 60)}`, [`${Math.floor((e - d) / 60)}:${pad((e - d) % 60)}`, `${Math.floor((e + 30) / 60)}:${pad((e + 30) % 60)}`, `${h + 1}:00`, `${h}:${pad(d % 60)}`],
        [L(`Jumlah masa sebelum main bola: `, `Total time before football: `) + `${d} + ${d} = ${d * 2} ${MIN()}`, `${h}:00 + ${d * 2} ${MIN()}`, `= <b>${Math.floor(e / 60)}:${pad(e % 60)}</b>`]));
    }
    const s = R.int(14, 18) * 30, acts = [R.int(3, 9) * 5, R.int(3, 9) * 5, R.int(2, 6) * 5], gap = R.pick([5, 10]);
    const tot = acts.reduce((a, b) => a + b, 0) + gap * 2, e = s + tot;
    return K(mcq(L(`Kelab Sains menjalankan 3 aktiviti berturut-turut selama <b>${acts.join(' minit, ')} minit</b>. Terdapat rehat <b>${gap} minit</b> antara setiap aktiviti. Jika kelab mula pada <b>${t12(s)}</b>, pukul berapakah kelab tamat?`, `The Science Club runs 3 activities in a row lasting <b>${acts.join(' min, ')} min</b>. There is a <b>${gap}-minute</b> break between activities. If the club starts at <b>${t12(s)}</b>, when does it end?`), t12(e), [t12(e - gap * 2), t12(e - gap), t12(e + gap), t12(e + 60)],
      [L(`Masa aktiviti: `, `Activity time: `) + `${acts.join(' + ')} = ${tot - gap * 2} ${MIN()}`, L(`Rehat: 3 aktiviti → 2 rehat × ${gap} = ${gap * 2} minit`, `Breaks: 3 activities → 2 breaks × ${gap} = ${gap * 2} min`), L(`Jumlah: `, `Total: `) + `${tot} ${MIN()}`, `${t12(s)} + ${tot} ${MIN()} = <b>${t12(e)}</b>`]));
  };
  G.kbatUkuran = ({ tahun }) => {
    if (tahun <= 3) {
      const cups = R.int(4, 9), each = R.pick([200, 250, 150]), bottle = R.pick([1, 2]) * 1000;
      const need = cups * each, bottles = Math.ceil(need / bottle);
      return K(mcq(L(`Cikgu mahu mengisi <b>${cups}</b> cawan dengan <b>${each} mℓ</b> air oren setiap satu. Air oren dijual dalam botol <b>${bottle / 1000} ℓ</b>. Berapakah bilangan botol <b>paling sedikit</b> yang perlu dibeli?`, `The teacher wants to fill <b>${cups}</b> cups with <b>${each} mℓ</b> of orange juice each. Juice is sold in <b>${bottle / 1000} ℓ</b> bottles. What is the <b>fewest</b> bottles she must buy?`), String(bottles), [bottles + 1, Math.max(1, bottles - 1), Math.floor(need / 100), cups].map(String),
        [L(`Isi padu diperlukan: `, `Juice needed: `) + `${cups} × ${each} = ${fmt(need)} mℓ`, L(`1 botol = ${fmt(bottle)} mℓ → `, `1 bottle = ${fmt(bottle)} mℓ → `) + `${fmt(need)} ÷ ${fmt(bottle)} = ${fmt(need / bottle)}`, L(`Mesti cukup → bundar ke atas: <b>${bottles}</b>`, `Must be enough → round up: <b>${bottles}</b>`)]));
    }
    const P = R.int(8, 20) * 2, w = R.int(2, P / 2 - 2), l = P / 2 - w;
    if (l === w) return G.kbatUkuran({ tahun });
    return K(mcq(L(`Sebuah kebun berbentuk segi empat tepat mempunyai <b>perimeter ${P} m</b>. Lebarnya ialah <b>${w} m</b>. Pak Ali mahu menanam rumput di seluruh kebun. Rumput berharga <b>RM3</b> bagi setiap 1 m². Berapakah kos rumput?`, `A rectangular garden has a <b>perimeter of ${P} m</b>. Its width is <b>${w} m</b>. Grass costs <b>RM3</b> per 1 m². How much does it cost to cover the whole garden with grass?`), RM(l * w * 3), [RM(P * 3), RM(l * w), RM((P - w) * w * 3), RM(l * w * 3 + 3)],
      [L(`Panjang + lebar = `, `Length + width = `) + `${P} ÷ 2 = ${P / 2} m`, L(`Panjang = `, `Length = `) + `${P / 2} − ${w} = ${l} m`, L(`Luas = `, `Area = `) + `${l} × ${w} = ${l * w} m²`, L(`Kos = `, `Cost = `) + `${l * w} × RM3 = <b>${RM(l * w * 3)}</b>`]));
  };
  G.kbatPecahan = ({ tahun }) => {
    if (tahun <= 2) {
      const n = R.pick([8, 12, 16, 20]); const half = n / 2, q = n / 4;
      return K(mcq(L(`Ibu membeli <b>${n}</b> biji kuih. Separuh (<b>1/2</b>) diberi kepada nenek. <b>1/4</b> daripada jumlah asal dimakan oleh adik. Berapakah kuih yang tinggal?`, `Mother buys <b>${n}</b> cakes. Half (<b>1/2</b>) go to Grandma. <b>1/4</b> of the original number is eaten by little brother. How many cakes are left?`), String(n - half - q), [half, q, n - q, n - half].map(String),
        [L(`1/2 daripada ${n} = ${half} (untuk nenek)`, `1/2 of ${n} = ${half} (for Grandma)`), L(`1/4 daripada ${n} = ${q} (adik makan)`, `1/4 of ${n} = ${q} (eaten)`), L(`Tinggal: `, `Left: `) + `${n} − ${half} − ${q} = <b>${n - half - q}</b>`]));
    }
    const d1 = R.pick([3, 4, 5]), total = d1 * R.pick([4, 6, 8, 10]) * 2, who = nm();
    const first = total / d1, rest = total - first, second = rest / 2, left = rest - second;
    return K(mcq(L(`${who} ada <b>${total}</b> keping setem. Dia memberi <b>1/${d1}</b> daripadanya kepada abang. Kemudian, dia memberi <b>separuh daripada baki</b> kepada kakak. Berapakah setem yang tinggal?`, `${who} has <b>${total}</b> stamps and gives <b>1/${d1}</b> of them to a brother, then gives <b>half of the remainder</b> to a sister. How many stamps are left?`), String(left), [first, total - first - total / 2, second + first, left + first].map(String),
      [L(`Kepada abang: `, `To brother: `) + `1/${d1} × ${total} = ${first}`, L(`Baki: `, `Remainder: `) + `${total} − ${first} = ${rest}`, L(`Kepada kakak: `, `To sister: `) + `1/2 × ${rest} = ${second}`, L(`Tinggal: `, `Left: `) + `${rest} − ${second} = <b>${left}</b>`, L(`⚠ "separuh daripada <i>baki</i>", bukan separuh daripada jumlah asal.`, `⚠ "half of the <i>remainder</i>", not half of the original total.`)]));
  };
  G.kbatPola = ({ tahun }) => {
    const a = R.int(1, 4), d = R.int(2, 4), k = tahun <= 3 ? R.int(6, 8) : R.int(10, 20);
    const term = (n) => a + d * (n - 1);
    const shape = R.pick([['batang mancis', 'matchsticks'], ['kiub', 'cubes'], ['manik', 'beads']]);
    return K(mcq(L(`Satu pola dibina menggunakan ${shape[0]}: Corak 1 guna <b>${term(1)}</b>, Corak 2 guna <b>${term(2)}</b>, Corak 3 guna <b>${term(3)}</b>, Corak 4 guna <b>${term(4)}</b>. Berapakah ${shape[0]} yang diperlukan untuk <b>Corak ${k}</b>?`, `A pattern is built with ${shape[1]}: Pattern 1 uses <b>${term(1)}</b>, Pattern 2 uses <b>${term(2)}</b>, Pattern 3 uses <b>${term(3)}</b>, Pattern 4 uses <b>${term(4)}</b>. How many ${shape[1]} does <b>Pattern ${k}</b> need?`), String(term(k)), [term(k) + d, term(k) - d, a * k, d * k].map(String),
      [L(`Beza setiap corak: `, `Difference each time: `) + `${term(2)} − ${term(1)} = <b>${d}</b>`, L(`Dari Corak 1 ke Corak ${k}, tambah ${d} sebanyak ${k - 1} kali.`, `From Pattern 1 to Pattern ${k}, add ${d} a total of ${k - 1} times.`), `${term(1)} + ${k - 1} × ${d} = ${term(1)} + ${(k - 1) * d}`, `= <b>${term(k)}</b>`]));
  };
  G.kbatData = ({ tahun }) => {
    if (tahun >= 5) {
      const n = R.int(4, 6), mean = R.int(60, 80), newMean = mean + R.int(1, 4), who = nm();
      const nextScore = newMean * (n + 1) - mean * n;
      if (nextScore > 100) return G.kbatData({ tahun });
      return K(mcq(L(`Min markah <b>${n}</b> ujian ${who} ialah <b>${mean}</b>. Berapakah markah yang perlu diperoleh dalam ujian ke-${n + 1} supaya min markahnya menjadi <b>${newMean}</b>?`, `${who}'s mean mark for <b>${n}</b> tests is <b>${mean}</b>. What mark is needed in test ${n + 1} to raise the mean to <b>${newMean}</b>?`), String(nextScore), [newMean, nextScore - n, nextScore + n, newMean + 10].map(String),
        [L(`Jumlah markah ${n} ujian = `, `Total for ${n} tests = `) + `${mean} × ${n} = ${mean * n}`, L(`Jumlah diperlukan bagi ${n + 1} ujian = `, `Total needed for ${n + 1} tests = `) + `${newMean} × ${n + 1} = ${newMean * (n + 1)}`, L(`Markah ujian ke-${n + 1} = `, `Mark for test ${n + 1} = `) + `${newMean * (n + 1)} − ${mean * n} = <b>${nextScore}</b>`]));
    }
    const vals = [R.int(3, 9), R.int(3, 9), R.int(3, 9)], labels = L(['Isnin', 'Selasa', 'Rabu'], ['Mon', 'Tue', 'Wed']);
    const sum3 = vals.reduce((a, b) => a + b, 0), total = sum3 + R.int(3, 9);
    return K(mcq(L(`Carta menunjukkan bilangan buku yang dibaca oleh sebuah kelas dari Isnin hingga Rabu. Jumlah buku dibaca dari Isnin hingga Khamis ialah <b>${total}</b>. Berapakah buku yang dibaca pada hari <b>Khamis</b>?`, `The chart shows the books a class read from Monday to Wednesday. From Monday to Thursday they read <b>${total}</b> books in total. How many books were read on <b>Thursday</b>?`) + `<div class="visbox">${V.bar(labels, vals, L('Buku dibaca', 'Books read'), L('Bil.', 'No.'))}</div>`, String(total - sum3), [sum3, total, total - sum3 + 1, vals[2]].map(String),
      [L(`Baca carta: `, `Read the chart: `) + labels.map((l, i) => `${l} ${vals[i]}`).join(', '), L(`Jumlah Isnin–Rabu = `, `Mon–Wed total = `) + `${vals.join(' + ')} = ${sum3}`, L(`Khamis = `, `Thursday = `) + `${total} − ${sum3} = <b>${total - sum3}</b>`]));
  };
  G.kbatRuang = ({ tahun }) => {
    if (tahun <= 3) {
      const n = R.int(2, 4); const sq = n * n;
      return K(mcq(L(`Sebuah segi empat sama besar dibina daripada segi empat sama kecil seperti papan dam. Setiap sisi mempunyai <b>${n}</b> segi empat sama kecil. Berapakah <b>jumlah</b> segi empat sama kecil yang digunakan?`, `A big square is made of small squares like a draughts board. Each side has <b>${n}</b> small squares. How many small squares are used <b>altogether</b>?`), String(sq), [n * 4, n * 2, sq + n, sq - 1].map(String),
        [L(`Bilangan baris = ${n}, bilangan dalam setiap baris = ${n}`, `Number of rows = ${n}, squares in each row = ${n}`), `${n} × ${n} = <b>${sq}</b>`, L(`Lukis untuk semak ✏️`, `Draw it to check ✏️`)]));
    }
    const s = R.int(2, 6), k = R.int(2, 4);
    return K(mcq(L(`Sebuah kotak kuboid berukuran <b>${s * k} cm × ${s * 2} cm × ${s * 3} cm</b>. Berapakah bilangan <b>maksimum</b> kiub bersisi <b>${s} cm</b> yang boleh dimuatkan ke dalam kotak itu?`, `A cuboid box measures <b>${s * k} cm × ${s * 2} cm × ${s * 3} cm</b>. What is the <b>greatest</b> number of <b>${s} cm</b> cubes that fit inside?`), String(k * 6), [s * k * s * 2 * s * 3, k + 2 + 3, k * 6 * s, k * 3].map((x) => String(fmt(x))),
      [L(`Kiub sepanjang panjang: `, `Cubes along the length: `) + `${s * k} ÷ ${s} = ${k}`, L(`Sepanjang lebar: ${s * 2} ÷ ${s} = 2 ; tinggi: ${s * 3} ÷ ${s} = 3`, `Along the width: ${s * 2} ÷ ${s} = 2 ; height: ${s * 3} ÷ ${s} = 3`), L(`Jumlah = `, `Total = `) + `${k} × 2 × 3 = <b>${k * 6}</b>`, L(`Cara lain: isi padu kotak ÷ isi padu kiub = `, `Another way: box volume ÷ cube volume = `) + `${fmt(s * k * s * 2 * s * 3)} ÷ ${fmt(s ** 3)} = ${k * 6}`]));
  };
  G.kbatNisbah = () => {
    const a = R.int(1, 4), b = R.int(a + 1, 6), k = R.int(3, 9), tot = (a + b) * k;
    const [A, B] = two();
    return K(mcq(L(`${A} dan ${B} berkongsi <b>${tot}</b> biji guli dengan nisbah <b>${a} : ${b}</b>. Berapakah <b>lebih</b> guli yang diterima oleh ${B} berbanding ${A}?`, `${A} and ${B} share <b>${tot}</b> marbles in the ratio <b>${a} : ${b}</b>. How many <b>more</b> marbles does ${B} get than ${A}?`), String((b - a) * k), [b * k, a * k, tot - a, b - a].map(String),
      [L(`Jumlah bahagian: `, `Total parts: `) + `${a} + ${b} = ${a + b}`, L(`Nilai 1 bahagian: `, `Value of 1 part: `) + `${tot} ÷ ${a + b} = ${k}`, `${A}: ${a} × ${k} = ${a * k} ; ${B}: ${b} × ${k} = ${b * k}`, L(`Beza: `, `Difference: `) + `${b * k} − ${a * k} = <b>${(b - a) * k}</b>`]));
  };

  window.ENGINE = { R, G, fmt, RM, words, frac, gcd };
})();

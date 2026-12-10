/* Tingkatan 1 — 13 bab (KSSM). Nota dwibahasa + penjana soalan + KBAT. */
(function () {
  const { R, fmt, frac, mixed, fr, sup, gcd, lcm, N, P, B, isP, factors, nm, two, mcq, K, OBJ, near, mean } = window.ENGINE;
  const { h4, p, ul, tip, ingat, rumus, salah, contoh, kbat, cuba, istilah, table, lab, fig } = window.NT;
  const V = window.V; const L = (a, b) => window.L(a, b);
  const add = (ch) => window.MM.add(1, ch);

  // ================= 1. NOMBOR NISBAH =================
  add({ id: 'c1', no: 1, icon: '±', color: '#5b5bd6', t: ['Nombor Nisbah', 'Rational Numbers'],
    notes: () => `
      ${p('<b>Integer</b> ialah nombor bulat positif, negatif dan sifar: …, −3, −2, −1, 0, 1, 2, 3, … Nombor <b>nisbah</b> ialah nombor yang boleh ditulis sebagai <b>p/q</b> (p, q integer, q ≠ 0) — termasuk integer, pecahan dan perpuluhan.', '<b>Integers</b> are positive and negative whole numbers and zero: …, −3, −2, −1, 0, 1, 2, 3, … A <b>rational number</b> can be written as <b>p/q</b> (p, q integers, q ≠ 0) — integers, fractions and decimals.')}
      ${V.ineqLine({ min: -5, max: 5, at: -2, at2: 3, closed: true, closed2: true })}
      ${h4('Operasi integer', 'Operations on integers')}
      ${table([L('Operasi', 'Operation'), L('Peraturan', 'Rule'), L('Contoh', 'Example')], [
        ['+ / −', L('Tambah nombor negatif = tolak', 'Adding a negative = subtracting'), '7 + (−3) = 4'],
        ['− (−)', L('Tolak negatif = tambah', 'Subtracting a negative = adding'), '5 − (−2) = 7'],
        ['× ÷', L('Tanda sama → positif', 'Same signs → positive'), '(−4) × (−3) = 12'],
        ['× ÷', L('Tanda berbeza → negatif', 'Different signs → negative'), '(−12) ÷ 4 = −3']])}
      ${ingat(L('Turutan operasi: <b>( )</b> → <b>× ÷</b> (kiri ke kanan) → <b>+ −</b> (kiri ke kanan).', 'Order of operations: <b>( )</b> → <b>× ÷</b> (left to right) → <b>+ −</b> (left to right).'))}
      ${contoh('−18 ÷ (4 − 7) + (−2) × 5', [L('Kurungan dahulu: 4 − 7 = −3', 'Brackets first: 4 − 7 = −3'), '−18 ÷ (−3) = 6 ; (−2) × 5 = −10', '6 + (−10) = <b>−4</b>'])}
      ${h4('Hukum operasi', 'Laws of operations')}
      ${ul([L('Kalis tukar tertib: a + b = b + a, a × b = b × a', 'Commutative: a + b = b + a, a × b = b × a'), L('Kalis sekutuan: (a + b) + c = a + (b + c)', 'Associative: (a + b) + c = a + (b + c)'), L('Kalis agihan: a × (b + c) = a × b + a × c', 'Distributive: a × (b + c) = a × b + a × c'), L('Identiti: a + 0 = a, a × 1 = a ; songsang: a + (−a) = 0', 'Identity: a + 0 = a, a × 1 = a ; inverse: a + (−a) = 0')])}
      ${tip(L('Kira cepat: 25 × 36 × 4 = (25 × 4) × 36 = 3 600 (kalis tukar tertib + sekutuan).', 'Quick maths: 25 × 36 × 4 = (25 × 4) × 36 = 3 600 (commutative + associative).'))}
      ${h4('Pecahan & perpuluhan positif dan negatif', 'Positive & negative fractions and decimals')}
      ${contoh('−2/3 + 5/6 × (−3/5)', [L('Darab dahulu: 5/6 × (−3/5) = −15/30 = −1/2', 'Multiply first: 5/6 × (−3/5) = −15/30 = −1/2'), L('Samakan penyebut: −4/6 + (−3/6)', 'Common denominator: −4/6 + (−3/6)'), '= <b>−7/6</b> = −1 1/6'])}
      ${contoh('−1.2 × 0.5 − (−3.4)', ['−1.2 × 0.5 = −0.6', '−0.6 + 3.4 = <b>2.8</b>'])}
      ${salah([L('−3² = −9 tetapi (−3)² = 9.', '−3² = −9 but (−3)² = 9.'), L('Membuat tolak sebelum darab — ikut turutan operasi.', 'Subtracting before multiplying — follow the order of operations.'), L('−5 &gt; −2? <b>Salah!</b> Pada garis nombor, −5 di sebelah kiri −2, jadi −5 &lt; −2.', '−5 &gt; −2? <b>Wrong!</b> −5 is left of −2 on the number line, so −5 &lt; −2.')])}
      ${kbat(L('Suhu di puncak gunung ialah −6 °C pada pukul 6 pagi. Suhu naik 3 °C setiap jam hingga tengah hari, kemudian turun 2 °C setiap jam. Cari suhu pada pukul 3 petang.', 'The temperature at a mountain peak is −6 °C at 6 a.m. It rises 3 °C every hour until noon, then falls 2 °C every hour. Find the temperature at 3 p.m.'), [L('6 pagi → 12 tgh: 6 jam × 3 = +18 → −6 + 18 = 12 °C', '6 a.m. → noon: 6 h × 3 = +18 → −6 + 18 = 12 °C'), L('12 tgh → 3 ptg: 3 jam × (−2) = −6', 'Noon → 3 p.m.: 3 h × (−2) = −6'), '12 − 6 = <b>6 °C</b>'])}
      ${cuba([['(−8) × 3 − (−20) ÷ 4', '−24 + 5 = −19'], [L('Susun menaik: −1.5, 2/3, −7/4, 0.5', 'Order ascending: −1.5, 2/3, −7/4, 0.5'), '−7/4, −1.5, 0.5, 2/3'], ['3/4 − (−1/2) ÷ 2', '3/4 + 1/4 = 1']])}
      ${istilah([['integer', 'integer'], ['nombor nisbah', 'rational number'], ['garis nombor', 'number line'], ['kalis tukar tertib', 'commutative law'], ['kalis sekutuan', 'associative law'], ['kalis agihan', 'distributive law'], ['songsangan tambah', 'additive inverse']])}`,
    gens: [
      [() => { // integer combined
        const a = R.nz(-20, 20), b = R.nz(-9, 9), c = R.nz(-9, 9), d = R.nz(2, 6);
        const t = R.int(0, 2);
        if (t === 0) { const v = a + b * c; return mcq(`${N(a)} + ${P(b)} × ${P(c)} = ?`, fmt(v), [fmt((a + b) * c), fmt(a - b * c), fmt(-v)], [L('Darab dahulu: ', 'Multiply first: ') + `${P(b)} × ${P(c)} = ${N(b * c)}`, `${N(a)} + ${P(b * c)} = <b>${fmt(v)}</b>`], { num: v }); }
        if (t === 1) { const q = R.nz(-8, 8), m = q * d * (R.chance(.5) ? 1 : -1), dv = m / (-d); const v = dv - c; return mcq(`${N(m)} ÷ (${N(-d)}) − ${P(c)} = ?`, fmt(v), [fmt(-dv - c), fmt(dv + c), fmt(-v)], [`${N(m)} ÷ (${N(-d)}) = ${N(dv)}`, `${N(dv)} − ${P(c)} = <b>${fmt(v)}</b>`], { num: v }); }
        const x = R.nz(-6, 6), y = R.nz(-6, 6), z = R.nz(-5, 5), v = z * (x - y);
        return mcq(`${P(z)} × (${N(x)} − ${P(y)}) = ?`, fmt(v), [fmt(z * (x + y)), fmt(z * x - y), fmt(-v)], [L('Kurungan dahulu: ', 'Brackets first: ') + `${N(x)} − ${P(y)} = ${N(x - y)}`, `${P(z)} × ${P(x - y)} = <b>${fmt(v)}</b>`], { num: v });
      }, 3],
      [() => { // fractions with negatives
        const d1 = R.pick([2, 3, 4, 5, 6]), d2 = R.pick([2, 3, 4, 6, 8]), n1 = R.nz(-5, 5), n2 = R.int(1, d2 - 1) * R.sign();
        const D = lcm(d1, d2), num = n1 * (D / d1) + n2 * (D / d2);
        return mcq(`${frac(n1, d1)} + (${frac(n2, d2)}) = ?`, frac(num, D), [frac(n1 + n2, d1 + d2), frac(-num, D), frac(n1 * (D / d1) - n2 * (D / d2), D)], [L('Samakan penyebut kepada ', 'Use the common denominator ') + D, `${n1 * (D / d1) < 0 ? '−' : ''}${Math.abs(n1 * (D / d1))}/${D} + (${n2 * (D / d2) < 0 ? '−' : ''}${Math.abs(n2 * (D / d2))}/${D}) = ${num < 0 ? '−' : ''}${Math.abs(num)}/${D}`, `= <b>${frac(num, D)}</b>`]);
      }, 2],
      [() => { // decimals
        const a = R.int(-50, 50) / 10, b = R.nz(-9, 9) / 10, c = R.int(2, 5);
        const v = Math.round((a - b * c) * 100) / 100;
        return mcq(`${fmt(a)} − ${P(b)} × ${c} = ?`, fmt(v), [fmt(Math.round((a - b) * c * 100) / 100), fmt(Math.round((a + b * c) * 100) / 100), fmt(-v)], [`${P(b)} × ${c} = ${fmt(Math.round(b * c * 100) / 100)}`, `${fmt(a)} − ${P(Math.round(b * c * 100) / 100)} = <b>${fmt(v)}</b>`], { num: v });
      }, 2],
      [() => { // ordering
        const pool = R.sample([-3.5, -2, -7 / 4, -1 / 2, 0, 0.75, 2 / 3, 1.2, -0.8, 5 / 2, -2.25], 4);
        const show = (x) => (Math.abs(x * 4 - Math.round(x * 4)) < 1e-9 && !Number.isInteger(x * 10) ? frac(Math.round(x * 12), 12) : Math.abs(x * 3 - Math.round(x * 3)) < 1e-9 && !Number.isInteger(x) && !Number.isInteger(x * 10) ? frac(Math.round(x * 3), 3) : fmt(x));
        const asc = [...pool].sort((a, b) => a - b).map(show).join(', ');
        const wrong1 = [...pool].sort((a, b) => Math.abs(a) - Math.abs(b)).map(show).join(', '), wrong2 = [...pool].sort((a, b) => b - a).map(show).join(', '), wrong3 = R.shuffle(pool).map(show).join(', ');
        return mcq(L('Antara berikut, yang manakah disusun dalam <b>tertib menaik</b>?', 'Which of the following is arranged in <b>ascending order</b>?'), asc, [wrong1, wrong2, wrong3], [L('Tukar semua kepada perpuluhan: ', 'Convert all to decimals: ') + pool.map((x) => fmt(Math.round(x * 1000) / 1000)).join(', '), L('Nombor negatif lebih jauh dari 0 adalah lebih kecil.', 'Negative numbers further from 0 are smaller.'), `<b>${asc}</b>`], OBJ);
      }, 1],
    ],
    kbat: [() => {
      const start = R.int(150, 900) * 10, dep = R.int(3, 8) * 100, wd = R.int(2, 6) * 50, n = R.int(3, 6), fee = R.int(1, 3) * 5;
      const end = start + dep - n * wd - n * fee;
      const A = nm();
      return K(mcq(L(`Akaun bank ${A} ada RM${fmt(start)}. Dia memasukkan RM${dep}, kemudian mengeluarkan RM${wd} sebanyak ${n} kali. Setiap pengeluaran dikenakan caj RM${fee}. Berapakah baki akhir?`, `${A}'s bank account has RM${fmt(start)}. She deposits RM${dep}, then withdraws RM${wd} ${n} times. Each withdrawal costs RM${fee}. What is the final balance?`), `RM${fmt(end)}`, [`RM${fmt(start + dep - n * wd)}`, `RM${fmt(start - n * wd - n * fee)}`, `RM${fmt(start + dep - n * (wd - fee))}`],
        [`${fmt(start)} + ${dep} = ${fmt(start + dep)}`, L('Jumlah keluar: ', 'Total out: ') + `${n} × (${wd} + ${fee}) = ${fmt(n * (wd + fee))}`, `${fmt(start + dep)} − ${fmt(n * (wd + fee))} = <b>RM${fmt(end)}</b>`], { num: end }));
    }],
  });

  // ================= 2. FAKTOR DAN GANDAAN =================
  const pf = (n) => { const out = []; let m = n; for (let d = 2; d * d <= m; d++) while (m % d === 0) { out.push(d); m /= d; } if (m > 1) out.push(m); return out; };
  const pfIdx = (n) => { const c = {}; pf(n).forEach((x) => (c[x] = (c[x] || 0) + 1)); return Object.entries(c).map(([b, e]) => (e > 1 ? sup(b, e) : b)).join(' × '); };
  add({ id: 'c2', no: 2, icon: '🧩', color: '#ff7a59', t: ['Faktor dan Gandaan', 'Factors and Multiples'],
    notes: () => `
      ${table([L('Istilah', 'Term'), L('Maksud', 'Meaning'), L('Contoh', 'Example')], [
        [L('Faktor', 'Factor'), L('Nombor yang membahagi tepat', 'Divides exactly'), L('Faktor 18: 1, 2, 3, 6, 9, 18', 'Factors of 18: 1, 2, 3, 6, 9, 18')],
        [L('Faktor perdana', 'Prime factor'), L('Faktor yang juga nombor perdana', 'A factor that is prime'), '18 = 2 × 3 × 3'],
        [L('Gandaan', 'Multiple'), L('Hasil darab dengan 1, 2, 3, …', 'Times 1, 2, 3, …'), L('Gandaan 6: 6, 12, 18, 24, …', 'Multiples of 6: 6, 12, 18, 24, …')],
        ['FSTB / HCF', L('Faktor sepunya terbesar', 'Highest common factor'), 'FSTB(12, 18) = 6'],
        ['GSTK / LCM', L('Gandaan sepunya terkecil', 'Lowest common multiple'), 'GSTK(4, 6) = 12']])}
      ${h4('Pemfaktoran perdana (pokok faktor / bahagi berulang)', 'Prime factorisation (factor tree / repeated division)')}
      ${contoh(L('Cari FSTB dan GSTK bagi 24, 36 dan 60.', 'Find the HCF and LCM of 24, 36 and 60.'), [`24 = ${pfIdx(24)} ; 36 = ${pfIdx(36)} ; 60 = ${pfIdx(60)}`, L('FSTB = hasil darab faktor sepunya dengan kuasa <b>terkecil</b>: 2² × 3 = <b>12</b>', 'HCF = product of common primes with the <b>lowest</b> powers: 2² × 3 = <b>12</b>'), L('GSTK = semua faktor perdana dengan kuasa <b>terbesar</b>: 2³ × 3² × 5 = <b>360</b>', 'LCM = every prime with the <b>highest</b> power: 2³ × 3² × 5 = <b>360</b>')])}
      ${tip(L('Kaedah bahagi berulang: bahagi semua nombor serentak dengan nombor perdana. FSTB = darab pembahagi yang membahagi <b>semua</b> nombor; GSTK = darab semua pembahagi dan baki.', 'Repeated division: divide all numbers together by primes. HCF = product of divisors that divide <b>all</b> numbers; LCM = product of all divisors and what is left.'))}
      ${h4('Bila guna FSTB, bila guna GSTK?', 'When to use HCF vs LCM?')}
      ${table(['FSTB / HCF', 'GSTK / LCM'], [[L('Bahagi kepada kumpulan <b>sama besar</b> yang <b>terbesar</b>', 'Split into the <b>largest</b> equal groups'), L('Peristiwa berulang berlaku <b>serentak</b> semula', 'Repeating events happen <b>together</b> again')], [L('Potong kepada kepingan sama panjang terpanjang', 'Cut into the longest equal pieces'), L('Bilangan <b>terkecil</b> yang boleh dibahagi semua', 'The <b>smallest</b> number divisible by all')]])}
      ${kbat(L('Tiga loceng berbunyi setiap 12, 18 dan 30 minit. Jika berbunyi serentak pada 8:00 pagi, bilakah ia berbunyi serentak lagi?', 'Three bells ring every 12, 18 and 30 minutes. If they ring together at 8:00 a.m., when do they next ring together?'), ['GSTK(12, 18, 30) = 2² × 3² × 5 = 180 ' + L('minit', 'minutes'), L('180 minit = 3 jam', '180 minutes = 3 hours'), L('<b>11:00 pagi</b>', '<b>11:00 a.m.</b>')])}
      ${salah([L('1 bukan nombor perdana dan bukan faktor perdana.', '1 is neither prime nor a prime factor.'), L('Tertukar FSTB dan GSTK: FSTB ≤ nombor terkecil; GSTK ≥ nombor terbesar.', 'Mixing up HCF and LCM: HCF ≤ the smallest number; LCM ≥ the largest number.')])}
      ${cuba([[L('FSTB bagi 42 dan 56', 'HCF of 42 and 56'), '14'], [L('GSTK bagi 8, 12 dan 20', 'LCM of 8, 12 and 20'), '120'], [L('Ungkapkan 84 sebagai hasil darab faktor perdana', 'Write 84 as a product of prime factors'), '2² × 3 × 7']])}
      ${istilah([['faktor', 'factor'], ['faktor perdana', 'prime factor'], ['gandaan', 'multiple'], ['faktor sepunya terbesar (FSTB)', 'highest common factor (HCF)'], ['gandaan sepunya terkecil (GSTK)', 'lowest common multiple (LCM)']])}`,
    gens: [
      [() => { const g = R.pick([2, 3, 4, 5, 6, 7, 8, 9, 12]); let a, b; do { a = g * R.int(2, 9); b = g * R.int(2, 9); } while (a === b || gcd(a, b) !== g); return mcq(L(`Cari FSTB bagi ${a} dan ${b}.`, `Find the HCF of ${a} and ${b}.`), String(g), [String(lcm(a, b)), String(g * 2), String(Math.min(a, b))], [`${a} = ${pfIdx(a)}`, `${b} = ${pfIdx(b)}`, L('FSTB = ', 'HCF = ') + `<b>${g}</b>`], { num: g }); }, 2],
      [() => { let a, b, c; do { a = R.pick([4, 6, 8, 9, 10, 12, 15]); b = R.pick([6, 8, 12, 14, 18, 20]); c = R.pick([3, 5, 9, 10, 15]); } while (a === b || b === c || a === c); const l = lcm(lcm(a, b), c); return mcq(L(`Cari GSTK bagi ${a}, ${b} dan ${c}.`, `Find the LCM of ${a}, ${b} and ${c}.`), fmt(l), [fmt(a * b * c), fmt(gcd(gcd(a, b), c)), fmt(l * 2)], [`${a} = ${pfIdx(a)} ; ${b} = ${pfIdx(b)} ; ${c} = ${pfIdx(c)}`, L('Ambil setiap faktor perdana dengan kuasa terbesar', 'Take every prime with its highest power'), `= <b>${fmt(l)}</b>`], { num: l }); }, 2],
      [() => { const n = R.pick([36, 48, 60, 72, 84, 90, 96, 108, 120, 126, 150, 180]); const right = pfIdx(n); const wrongs = [pfIdx(n * 2), pfIdx(n / 2), right.replace(/×\s*\d+$/, '× ' + R.pick([5, 7, 11]))]; return mcq(L(`Ungkapkan ${n} sebagai hasil darab faktor perdana.`, `Express ${n} as a product of prime factors.`), right, wrongs, [L('Bahagi berulang dengan nombor perdana: ', 'Divide repeatedly by primes: ') + pf(n).join(', '), `${n} = <b>${right}</b>`], OBJ); }, 1],
      [() => { const g = R.pick([6, 8, 9, 12, 15]); const a = g * R.int(3, 7), b = g * R.int(3, 8), c = g * R.int(2, 6); const G = gcd(gcd(a, b), c); const A = nm();
        return mcq(L(`${A} ada ${a} biji gula-gula oren, ${b} biji strawberi dan ${c} biji anggur. Dia mahu membungkus semuanya ke dalam beg yang sama kandungannya tanpa baki. Berapakah bilangan beg yang <b>maksimum</b>?`, `${A} has ${a} orange, ${b} strawberry and ${c} grape sweets. She packs them into identical bags with nothing left over. What is the <b>greatest</b> number of bags?`), String(G), [String(lcm(lcm(a, b), c)), String(G / (G % 2 === 0 ? 2 : 3)), String(a + b + c)], [L('Kumpulan sama besar terbanyak → FSTB', 'Greatest number of equal groups → HCF'), `FSTB(${a}, ${b}, ${c}) = <b>${G}</b>`], { num: G }); }, 2],
    ],
    kbat: [() => { const a = R.pick([12, 15, 20]), b = R.pick([18, 24, 30, 45]); const l = lcm(a, b); const h0 = R.int(7, 9);
      const t = h0 * 60 + l, hh = Math.floor(t / 60), mm = t % 60;
      return K(mcq(L(`Bas A bertolak setiap ${a} minit dan bas B setiap ${b} minit dari terminal yang sama. Kedua-duanya bertolak serentak pada ${h0}:00 pagi. Bilakah kali <b>pertama</b> mereka bertolak serentak semula?`, `Bus A leaves every ${a} minutes and bus B every ${b} minutes from the same terminal. Both leave together at ${h0}:00 a.m. When do they <b>next</b> leave together?`), `${hh}:${String(mm).padStart(2, '0')}`, [`${h0 + 1}:00`, `${Math.floor((h0 * 60 + gcd(a, b)) / 60)}:${String((h0 * 60 + gcd(a, b)) % 60).padStart(2, '0')}`, `${Math.floor((h0 * 60 + a * b) / 60) % 24}:${String((h0 * 60 + a * b) % 60).padStart(2, '0')}`],
        [L('Berlaku serentak semula → GSTK', 'Together again → LCM'), `GSTK(${a}, ${b}) = ${l} ${L('minit', 'minutes')}`, `${h0}:00 + ${l} min = <b>${hh}:${String(mm).padStart(2, '0')}</b>`]));
    }],
  });

  // ================= 3. KUASA DUA, PUNCA KUASA DUA, KUASA TIGA, PUNCA KUASA TIGA =================
  add({ id: 'c3', no: 3, icon: '²√', color: '#12a594', t: ['Kuasa Dua, Punca Kuasa Dua, Kuasa Tiga dan Punca Kuasa Tiga', 'Squares, Square Roots, Cubes and Cube Roots'],
    notes: () => `
      ${table([L('Konsep', 'Concept'), L('Tatatanda', 'Notation'), L('Contoh', 'Example')], [[L('Kuasa dua', 'Square'), 'a² = a × a', '7² = 49 ; (−7)² = 49'], [L('Punca kuasa dua', 'Square root'), '√a', '√49 = 7'], [L('Kuasa tiga', 'Cube'), 'a³ = a × a × a', '(−4)³ = −64'], [L('Punca kuasa tiga', 'Cube root'), '∛a', '∛(−64) = −4']])}
      ${ingat(L('Kuasa dua sesuatu nombor sentiasa <b>positif</b> (atau 0). Punca kuasa tiga nombor negatif ialah <b>negatif</b>. √ nombor negatif tiada dalam nombor nyata.', 'A square is always <b>positive</b> (or 0). The cube root of a negative number is <b>negative</b>. √ of a negative number is not a real number.'))}
      ${h4('Kuasa dua sempurna & kuasa tiga sempurna', 'Perfect squares & perfect cubes')}
      ${table(['n', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(String)], [['n²', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => x * x)], ['n³', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => fmt(x ** 3))]])}
      ${contoh(L('Adakah 324 kuasa dua sempurna?', 'Is 324 a perfect square?'), ['324 = 2 × 2 × 3 × 3 × 3 × 3', L('Boleh dikumpul kepada dua kumpulan sama: (2 × 3 × 3) × (2 × 3 × 3)', 'Can be split into two identical groups: (2 × 3 × 3) × (2 × 3 × 3)'), L('Ya, √324 = <b>18</b>', 'Yes, √324 = <b>18</b>')])}
      ${h4('Pecahan & perpuluhan', 'Fractions & decimals')}
      ${p('√(16/25) = √16 / √25 = 4/5 ; ∛0.008 = 0.2 ; (−2/3)³ = −8/27 ; √0.09 = 0.3', '√(16/25) = √16 / √25 = 4/5 ; ∛0.008 = 0.2 ; (−2/3)³ = −8/27 ; √0.09 = 0.3')}
      ${h4('Menganggar', 'Estimating')}
      ${p('√50 terletak antara √49 = 7 dan √64 = 8, lebih dekat kepada 7 → √50 ≈ 7.07.', '√50 lies between √49 = 7 and √64 = 8, closer to 7 → √50 ≈ 7.07.')}
      ${contoh('3 × ∛(−27) + √(1 9/16)', ['∛(−27) = −3 → 3 × (−3) = −9', L('1 9/16 = 25/16 → √(25/16) = 5/4', '1 9/16 = 25/16 → √(25/16) = 5/4'), '−9 + 5/4 = <b>−7 3/4</b>'])}
      ${salah([L('√(9 + 16) ≠ √9 + √16. √25 = 5, bukan 7!', '√(9 + 16) ≠ √9 + √16. √25 = 5, not 7!'), L('Tukar nombor bercampur kepada pecahan tak wajar sebelum mencari punca.', 'Change mixed numbers to improper fractions before taking roots.'), '0.4² = 0.16, ' + L('bukan', 'not') + ' 1.6'])}
      ${kbat(L('Sebuah taman berbentuk segi empat sama mempunyai luas 196 m². Pagar dipasang di sekelilingnya dengan kos RM15 semeter. Cari kos pagar.', 'A square garden has area 196 m². A fence costing RM15 per metre goes round it. Find the cost of the fence.'), [L('Sisi = √196 = 14 m', 'Side = √196 = 14 m'), L('Perimeter = 4 × 14 = 56 m', 'Perimeter = 4 × 14 = 56 m'), L('Kos = 56 × 15 = <b>RM840</b>', 'Cost = 56 × 15 = <b>RM840</b>')])}
      ${cuba([['√1.44', '1.2'], ['∛(−125/8)', '−5/2'], ['(−0.3)³', '−0.027']])}
      ${istilah([['kuasa dua', 'square'], ['punca kuasa dua', 'square root'], ['kuasa tiga', 'cube'], ['punca kuasa tiga', 'cube root'], ['kuasa dua sempurna', 'perfect square']])}`,
    gens: [
      [() => { const n = R.int(4, 25); const t = R.int(0, 3); const s = R.sign();
        if (t === 0) return mcq(`√${n * n} = ?`, String(n), [String(n * 2), String(n * n / 2), String(n + 1)], [`${n} × ${n} = ${n * n}`, `√${n * n} = <b>${n}</b>`], { num: n });
        if (t === 1) { const m = R.int(2, 10) * s; return mcq(`∛(${fmt(m ** 3)}) = ?`, fmt(m), [fmt(-m), fmt(m * 3), fmt(m ** 2)], [`${P(m)} × ${P(m)} × ${P(m)} = ${fmt(m ** 3)}`, `∛(${fmt(m ** 3)}) = <b>${fmt(m)}</b>`], { num: m }); }
        if (t === 2) { const m = R.int(2, 9), d = R.int(1, 3); const v = (m / 10 ** d) ** 2; const ds = m / 10 ** d; return mcq(`(${N(-ds)})² = ?`, fmt(Math.round(v * 1e8) / 1e8, 8), [fmt(-Math.round(v * 1e8) / 1e8, 8), fmt(Math.round(v * 10e8) / 1e8, 8), fmt(ds * 2)], [`(${N(-ds)}) × (${N(-ds)})`, L('Negatif × negatif = positif', 'Negative × negative = positive'), `= <b>${fmt(Math.round(v * 1e8) / 1e8, 8)}</b>`], { num: v }); }
        const a = R.int(2, 9), b = R.int(a + 1, 12); return mcq(`√(${a * a}/${b * b}) = ?`, frac(a, b), [frac(a * a, b), frac(a, b * b), frac(b, a)], [`√${a * a} / √${b * b}`, `= <b>${frac(a, b)}</b>`]);
      }, 3],
      [() => { const a = R.int(2, 5), b = R.int(2, 6), m = R.pick([8, 27, 64, 125]), r = Math.round(Math.cbrt(m)); const sq = R.pick([16, 25, 36, 49, 64, 81, 100]); const v = a * -r + Math.sqrt(sq) * b;
        return mcq(`${a} × ∛(−${m}) + ${b}√${sq} = ?`, fmt(v), [fmt(a * r + Math.sqrt(sq) * b), fmt(-v), fmt(a * -r + sq * b)], [`∛(−${m}) = ${N(-r)} ; √${sq} = ${Math.sqrt(sq)}`, `${a} × ${P(-r)} + ${b} × ${Math.sqrt(sq)} = ${N(-a * r)} + ${b * Math.sqrt(sq)}`, `= <b>${fmt(v)}</b>`], { num: v }); }, 2],
      [() => { const n = R.int(10, 99), lo = Math.floor(Math.sqrt(n)); if (lo * lo === n) return mcq(`√${n} = ?`, String(lo), near(lo).map(String), [`= <b>${lo}</b>`], { num: lo });
        return mcq(L(`√${n} terletak di antara dua integer berturutan yang manakah?`, `√${n} lies between which two consecutive integers?`), `${lo} ${L('dan', 'and')} ${lo + 1}`, [`${lo - 1} ${L('dan', 'and')} ${lo}`, `${lo + 1} ${L('dan', 'and')} ${lo + 2}`, `${Math.floor(n / 2)} ${L('dan', 'and')} ${Math.floor(n / 2) + 1}`], [`${lo}² = ${lo * lo} &lt; ${n} &lt; ${(lo + 1) ** 2} = ${lo + 1}²`, L(`Jadi √${n} di antara <b>${lo} dan ${lo + 1}</b>`, `So √${n} is between <b>${lo} and ${lo + 1}</b>`)], OBJ); }, 1],
    ],
    kbat: [() => { const s = R.int(3, 9); const vol = s ** 3; const big = s * R.int(2, 4);
      return K(mcq(L(`Sebuah kotak kubus mempunyai isi padu ${fmt(vol)} cm³. Berapakah bilangan kotak ini yang boleh disusun rapat di dalam sebuah kotak kubus bersisi ${big} cm?`, `A cube-shaped box has volume ${fmt(vol)} cm³. How many of these boxes can be packed into a cube-shaped crate of side ${big} cm?`), fmt((big / s) ** 3), [fmt(big / s), fmt((big / s) ** 2), fmt(big ** 3 / s)],
        [L('Sisi kotak = ', 'Box side = ') + `∛${fmt(vol)} = ${s} cm`, L('Bilangan sepanjang setiap sisi: ', 'Boxes along each edge: ') + `${big} ÷ ${s} = ${big / s}`, `${big / s}³ = <b>${fmt((big / s) ** 3)}</b>`], { num: (big / s) ** 3 })); }],
  });

  // ================= 4. NISBAH, KADAR DAN KADARAN =================
  add({ id: 'c4', no: 4, icon: '⚖️', color: '#f5a524', t: ['Nisbah, Kadar dan Kadaran', 'Ratios, Rates and Proportions'],
    notes: () => `
      ${table([L('Konsep', 'Concept'), L('Maksud', 'Meaning'), L('Contoh', 'Example')], [[L('Nisbah', 'Ratio'), L('Perbandingan kuantiti <b>sama unit</b>', 'Compares quantities with the <b>same unit</b>'), '40 cm : 1 m = 40 : 100 = 2 : 5'], [L('Kadar', 'Rate'), L('Perbandingan kuantiti <b>unit berbeza</b>', 'Compares quantities with <b>different units</b>'), '120 km / 2 j = 60 km/j'], [L('Kadaran', 'Proportion'), L('Dua nisbah/kadar yang sama', 'Two equal ratios/rates'), '2 : 3 = 8 : 12']])}
      ${h4('Nisbah setara & bentuk termudah', 'Equivalent ratios & simplest form')}
      ${p('Darab atau bahagi semua bahagian dengan nombor yang sama. 18 : 24 : 30 = 3 : 4 : 5 (bahagi dengan FSTB 6).', 'Multiply or divide all parts by the same number. 18 : 24 : 30 = 3 : 4 : 5 (divide by the HCF 6).')}
      ${h4('Menggabungkan nisbah', 'Combining ratios')}
      ${contoh('a : b = 2 : 3, b : c = 4 : 5. ' + L('Cari a : b : c.', 'Find a : b : c.'), [L('Samakan sebutan sepunya b: GSTK(3, 4) = 12', 'Make the common term b equal: LCM(3, 4) = 12'), 'a : b = 8 : 12 ; b : c = 12 : 15', 'a : b : c = <b>8 : 12 : 15</b>'])}
      ${h4('Kaedah unitari & kaedah kadaran', 'Unitary method & proportion method')}
      ${contoh(L('5 buah buku berharga RM35. Berapakah harga 8 buah buku?', '5 books cost RM35. How much do 8 books cost?'), [L('Unitari: 1 buku = 35 ÷ 5 = RM7', 'Unitary: 1 book = 35 ÷ 5 = RM7'), L('8 buku = 8 × 7 = <b>RM56</b>', '8 books = 8 × 7 = <b>RM56</b>'), L('Kadaran: 5/35 = 8/x → x = 56', 'Proportion: 5/35 = 8/x → x = 56')])}
      ${h4('Nisbah & peratus', 'Ratios & percentages')}
      ${contoh(L('Nisbah lelaki kepada perempuan ialah 3 : 5. Berapakah peratus murid lelaki?', 'Boys to girls is 3 : 5. What percentage are boys?'), [L('Jumlah bahagian = 8', 'Total parts = 8'), '3/8 × 100% = <b>37.5%</b>'])}
      ${rumus([[L('Laju', 'Speed'), L('jarak ÷ masa', 'distance ÷ time')], [L('Ketumpatan', 'Density'), L('jisim ÷ isi padu', 'mass ÷ volume')], [L('Bahagian x daripada jumlah T (nisbah a : b)', 'Share of x from total T (ratio a : b)'), 'a/(a + b) × T']])}
      ${salah([L('Lupa menukar unit sebelum menulis nisbah (cm dan m).', 'Forgetting to convert units before writing a ratio (cm and m).'), L('Nisbah a : b ≠ b : a — susunan penting!', 'a : b ≠ b : a — order matters!')])}
      ${kbat(L('Campuran konkrit menggunakan simen, pasir dan batu dengan nisbah 1 : 2 : 4. Jika 21 kg batu digunakan, berapakah jisim campuran?', 'Concrete uses cement, sand and stone in the ratio 1 : 2 : 4. If 21 kg of stone is used, what is the total mass?'), [L('4 bahagian = 21 kg → 1 bahagian = 5.25 kg', '4 parts = 21 kg → 1 part = 5.25 kg'), L('Jumlah = 7 bahagian = 7 × 5.25', 'Total = 7 parts = 7 × 5.25'), '= <b>36.75 kg</b>'])}
      ${cuba([[L('Permudahkan 1.2 kg : 800 g', 'Simplify 1.2 kg : 800 g'), '3 : 2'], [L('Kongsi RM240 dengan nisbah 3 : 5', 'Share RM240 in the ratio 3 : 5'), 'RM90, RM150'], [L('Kereta bergerak 270 km dalam 3 jam. Kadar?', 'A car travels 270 km in 3 hours. Rate?'), '90 km/j']])}
      ${istilah([['nisbah', 'ratio'], ['kadar', 'rate'], ['kadaran', 'proportion'], ['nisbah setara', 'equivalent ratio'], ['kaedah unitari', 'unitary method']])}`,
    gens: [
      [() => { const g = R.int(2, 12), a = R.int(1, 7), b = R.int(1, 9), c = R.int(1, 8); const k = gcd(gcd(a, b), c); const A = a / k, B = b / k, C = c / k; return mcq(L(`Ungkapkan ${a * g} : ${b * g} : ${c * g} dalam bentuk termudah.`, `Express ${a * g} : ${b * g} : ${c * g} in its simplest form.`), `${A} : ${B} : ${C}`, [`${C} : ${B} : ${A}`, `${A * 2} : ${B * 2} : ${C * 2}`, `${A} : ${C} : ${B}`], [L('Bahagi setiap sebutan dengan FSTB ', 'Divide each term by the HCF ') + g * k, `= <b>${A} : ${B} : ${C}</b>`], OBJ); }, 1],
      [() => { const a = R.int(1, 5), b = R.int(2, 7), b2 = R.int(2, 6), c = R.int(1, 7); const l = lcm(b, b2); const A = a * l / b, B = l, C = c * l / b2; const g = gcd(gcd(A, B), C);
        return mcq(`p : q = ${a} : ${b}, q : r = ${b2} : ${c}. ${L('Cari', 'Find')} p : q : r.`, `${A / g} : ${B / g} : ${C / g}`, [`${a} : ${b + b2} : ${c}`, `${a} : ${b} : ${c}`, `${A / g} : ${C / g} : ${B / g}`], [L('GSTK bagi q: ', 'LCM for q: ') + `GSTK(${b}, ${b2}) = ${l}`, `p : q = ${A} : ${B} ; q : r = ${B} : ${C}`, `p : q : r = <b>${A / g} : ${B / g} : ${C / g}</b>`], OBJ); }, 1],
      [() => { const a = R.int(1, 6), b = R.int(1, 7); if (a === b) return mcq('3 : 4 = 9 : ?', '12', ['16', '10', '7'], ['×3', '<b>12</b>'], { num: 12 }); const k = R.int(5, 40); const tot = (a + b) * k; const [A, B] = two(); const ask = R.chance(0.5);
        return mcq(L(`${A} dan ${B} berkongsi RM${tot} dengan nisbah ${a} : ${b}. Berapakah bahagian ${ask ? A : B}?`, `${A} and ${B} share RM${tot} in the ratio ${a} : ${b}. How much does ${ask ? A : B} get?`), `RM${fmt((ask ? a : b) * k)}`, [`RM${fmt((ask ? b : a) * k)}`, `RM${fmt(tot / 2)}`, `RM${fmt((ask ? a : b) * k + k)}`], [L('Jumlah bahagian = ', 'Total parts = ') + `${a} + ${b} = ${a + b}`, L('1 bahagian = ', '1 part = ') + `${tot} ÷ ${a + b} = ${k}`, `${ask ? a : b} × ${k} = <b>RM${fmt((ask ? a : b) * k)}</b>`], { num: (ask ? a : b) * k }); }, 2],
      [() => { const n1 = R.int(3, 8), price = R.int(2, 9) * n1 * (R.chance(.5) ? 1 : 1.5), n2 = R.int(n1 + 1, 15); const u = price / n1; const ans = u * n2; const item = L(R.pick(['buku nota', 'pen', 'tin minuman', 'roti']), R.pick(['notebooks', 'pens', 'drink cans', 'loaves']));
        return mcq(L(`${n1} ${item} berharga RM${fmt(price)}. Berapakah harga ${n2} ${item} yang sama?`, `${n1} ${item} cost RM${fmt(price)}. How much do ${n2} of them cost?`), `RM${ans.toFixed(2)}`, [`RM${(price * n2).toFixed(2)}`, `RM${(price + n2 - n1).toFixed(2)}`, `RM${(u * (n2 - 1)).toFixed(2)}`], [L('Harga seunit = ', 'Unit price = ') + `${fmt(price)} ÷ ${n1} = RM${u.toFixed(2)}`, `${n2} × ${u.toFixed(2)} = <b>RM${ans.toFixed(2)}</b>`], { num: ans }); }, 2],
      [() => { const sp = R.pick([60, 72, 80, 90, 100, 110]), t = R.pick([1.5, 2, 2.5, 3, 4]); const d = sp * t; const t2 = R.pick([0.5, 1.5, 2, 3.5, 5].filter((x) => x !== t)); const d2 = sp * t2;
        return mcq(L(`Sebuah kereta bergerak ${fmt(d)} km dalam ${fmt(t)} jam. Pada kadar yang sama, berapa jauh kereta itu bergerak dalam ${fmt(t2)} jam?`, `A car travels ${fmt(d)} km in ${fmt(t)} hours. At the same rate, how far does it travel in ${fmt(t2)} hours?`), `${fmt(d2)} km`, [`${fmt(d / t2)} km`, `${fmt(d * t2)} km`, `${fmt(d2 + sp)} km`], [L('Kadar = ', 'Rate = ') + `${fmt(d)} ÷ ${fmt(t)} = ${sp} km/j`, `${sp} × ${fmt(t2)} = <b>${fmt(d2)} km</b>`], { num: d2 }); }, 1],
    ],
    kbat: [() => { const a = R.int(2, 5), b = R.int(a + 1, 8), k = R.int(4, 12), give = R.int(1, a) * k / R.pick([1, 1]); const [A, B] = two(); const ga = a * k, gb = b * k; const t = R.int(1, Math.floor(ga / 2));
        const na = ga + t, nb = gb - t; const g = gcd(na, nb);
        return K(mcq(L(`Nisbah setem ${A} kepada ${B} ialah ${a} : ${b}. ${B} ada ${gb} keping setem. ${B} memberi ${t} keping kepada ${A}. Apakah nisbah baharu setem ${A} kepada ${B}?`, `The ratio of ${A}'s stamps to ${B}'s is ${a} : ${b}. ${B} has ${gb} stamps. ${B} gives ${t} stamps to ${A}. What is the new ratio of ${A}'s to ${B}'s stamps?`), `${na / g} : ${nb / g}`, [`${a + t} : ${b - t}`, `${nb / g} : ${na / g}`, `${a} : ${b}`],
          [L('1 bahagian = ', '1 part = ') + `${gb} ÷ ${b} = ${k} → ${A} = ${a} × ${k} = ${ga}`, `${A}: ${ga} + ${t} = ${na} ; ${B}: ${gb} − ${t} = ${nb}`, `${na} : ${nb} = <b>${na / g} : ${nb / g}</b>`], OBJ)); }],
  });

  // ================= 5. UNGKAPAN ALGEBRA =================
  add({ id: 'c5', no: 5, icon: '𝑥', color: '#8e4ec6', t: ['Ungkapan Algebra', 'Algebraic Expressions'],
    notes: () => `
      ${p('<b>Pemboleh ubah</b> ialah huruf yang mewakili nilai yang tidak diketahui. <b>Ungkapan algebra</b> menggabungkan nombor dan pemboleh ubah dengan operasi, cth. 3x − 2y + 5.', 'A <b>variable</b> is a letter standing for an unknown value. An <b>algebraic expression</b> combines numbers and variables with operations, e.g. 3x − 2y + 5.')}
      ${table([L('Istilah', 'Term'), L('Contoh dalam', 'Example in') + ' 4x² − 7xy + 9', ''], [[L('Sebutan', 'Term'), '4x², −7xy, 9', ''], [L('Pekali', 'Coefficient'), L('pekali x² ialah 4; pekali xy ialah −7', 'coefficient of x² is 4; of xy is −7'), ''], [L('Pemalar', 'Constant'), '9', ''], [L('Sebutan serupa', 'Like terms'), '3ab ' + L('dan', 'and') + ' −5ba', L('pemboleh ubah & kuasa sama', 'same variables & powers')]].map((r) => r.slice(0, 2)))}
      ${h4('Menambah & menolak — kumpul sebutan serupa', 'Adding & subtracting — collect like terms')}
      ${contoh('5x − 3y + 2 − 2x + 7y − 6', [L('Kumpul: (5x − 2x) + (−3y + 7y) + (2 − 6)', 'Group: (5x − 2x) + (−3y + 7y) + (2 − 6)'), '= <b>3x + 4y − 4</b>'])}
      ${h4('Mendarab & membahagi', 'Multiplying & dividing')}
      ${p('Darab pekali dengan pekali, pemboleh ubah dengan pemboleh ubah: 3a × (−4ab) = −12a²b. Bahagi: 18p²q ÷ 6pq = 3p.', 'Multiply coefficients, then variables: 3a × (−4ab) = −12a²b. Divide: 18p²q ÷ 6pq = 3p.')}
      ${h4('Menilai ungkapan (gantian)', 'Evaluating (substitution)')}
      ${contoh(L('Cari nilai 2x² − 3xy apabila x = −2, y = 3.', 'Find 2x² − 3xy when x = −2, y = 3.'), ['2(−2)² − 3(−2)(3)', '= 2(4) − (−18) = 8 + 18', '= <b>26</b>'])}
      ${salah([L('3x + 2y ≠ 5xy — sebutan tak serupa tidak boleh digabung.', '3x + 2y ≠ 5xy — unlike terms cannot be combined.'), L('−(2x − 5) = −2x <b>+</b> 5, bukan −2x − 5.', '−(2x − 5) = −2x <b>+</b> 5, not −2x − 5.'), L('Gantikan nombor negatif dalam kurungan: x² apabila x = −3 ialah (−3)² = 9.', 'Put negatives in brackets when substituting: x² at x = −3 is (−3)² = 9.')])}
      ${kbat(L('Harga sebatang pen ialah RMx dan sebuah buku RM(2x + 3). Ali membeli 4 batang pen dan 3 buah buku. Tulis ungkapan bagi jumlah bayaran dan nilaikannya jika x = 2.5.', 'A pen costs RMx and a book costs RM(2x + 3). Ali buys 4 pens and 3 books. Write an expression for the total and evaluate it when x = 2.5.'), ['4x + 3(2x + 3) = 4x + 6x + 9 = <b>10x + 9</b>', '10(2.5) + 9 = <b>RM34</b>'])}
      ${cuba([['7p − 3q − (2p − 5q)', '5p + 2q'], ['(−3m²n) × 4mn', '−12m³n²'], [L('Nilai 3a − b² jika a = −1, b = −2', 'Value of 3a − b² if a = −1, b = −2'), '−3 − 4 = −7']])}
      ${istilah([['pemboleh ubah', 'variable'], ['ungkapan algebra', 'algebraic expression'], ['sebutan serupa', 'like terms'], ['pekali', 'coefficient'], ['pemalar', 'constant']])}`,
    gens: [
      [() => { const a = R.nz(-9, 9), b = R.nz(-9, 9), c = R.nz(-9, 9), d = R.nz(-9, 9), e = R.nz(-9, 9), f = R.nz(-9, 9);
        const x = a + d, y = b + e, k = c + f; const ans = window.ENGINE.poly([[x, 'x'], [y, 'y'], [k, '']]);
        return mcq(L('Permudahkan: ', 'Simplify: ') + `${window.ENGINE.poly([[a, 'x'], [b, 'y'], [c, '']])} ${d < 0 ? '−' : '+'} (${window.ENGINE.poly([[Math.abs(d), 'x'], [d < 0 ? -e : e, 'y'], [d < 0 ? -f : f, '']])})`, ans, [window.ENGINE.poly([[a - d, 'x'], [b - e, 'y'], [c - f, '']]), window.ENGINE.poly([[x, 'x'], [b - e, 'y'], [k, '']]), window.ENGINE.poly([[x, 'x'], [y, 'y'], [-k, '']]), window.ENGINE.poly([[x + 1, 'x'], [y, 'y'], [k, '']]), window.ENGINE.poly([[x, 'x'], [y - 1, 'y'], [k + 2, '']])],
          [L('Buka kurungan (ubah tanda jika di hadapan ada −)', 'Remove brackets (change signs if preceded by −)'), L('Kumpul sebutan serupa', 'Collect like terms'), `= <b>${ans}</b>`], OBJ); }, 3],
      [() => { const a = R.nz(-6, 6), b = R.nz(-6, 6); const v = R.pick(['a', 'p', 'm']), w = R.pick(['b', 'q', 'n']); const e1 = R.int(1, 2), e2 = R.int(0, 2);
        const tm = (c, ex1, ex2) => `${window.ENGINE.coef(c, '', true) === '1' ? '' : window.ENGINE.coef(c, '', true) === '−1' ? '−' : window.ENGINE.coef(c, '', true)}${v}${ex1 > 1 ? `<sup>${ex1}</sup>` : ''}${ex2 ? w + (ex2 > 1 ? `<sup>${ex2}</sup>` : '') : ''}`;
        const ans = tm(a * b, e1 + 1, e2 + 1);
        return mcq(`(${tm(a, e1, e2)}) × (${tm(b, 1, 1)}) = ?`, ans, [tm(a + b, e1 + 1, e2 + 1), tm(a * b, e1, e2), tm(-a * b, e1 + 1, e2 + 1)], [L('Darab pekali: ', 'Multiply coefficients: ') + `${P(a)} × ${P(b)} = ${N(a * b)}`, L('Darab pemboleh ubah: tambah kuasa', 'Multiply variables: add the powers'), `= <b>${ans}</b>`], OBJ); }, 2],
      [() => { const x = R.nz(-5, 5), y = R.nz(-5, 5), a = R.nz(-4, 4), b = R.nz(-4, 4); const v = a * x * x + b * x * y;
        return mcq(L(`Diberi x = ${N(x)} dan y = ${N(y)}, cari nilai `, `Given x = ${N(x)} and y = ${N(y)}, find the value of `) + `${window.ENGINE.poly([[a, 'x²'], [b, 'xy']])}.`, fmt(v), [fmt(a * x * 2 + b * x * y), fmt(-a * x * x + b * x * y), fmt(a * x * x - b * x * y)], [`${N(a)}${B(x)}² ${b < 0 ? '−' : '+'} ${Math.abs(b)}${B(x)}${B(y)}`, `= ${N(a * x * x)} ${b * x * y < 0 ? '−' : '+'} ${fmt(Math.abs(b * x * y))}`, `= <b>${fmt(v)}</b>`], { num: v }); }, 2],
    ],
    kbat: [() => { const w = R.int(2, 6); const A = nm();
        return K(mcq(L(`Panjang sebuah segi empat tepat ialah (3x + ${w}) cm dan lebarnya (x − 1) cm. Ungkapkan perimeter dalam sebutan x, kemudian cari perimeter jika x = 5.`, `A rectangle has length (3x + ${w}) cm and width (x − 1) cm. Express the perimeter in terms of x, then find it when x = 5.`), `${2 * (4 * 5 + w - 1)} cm`, [`${(3 * 5 + w) * 4} cm`, `${4 * 5 + w - 1} cm`, `${2 * (4 * 5 + w + 1)} cm`],
          [`P = 2[(3x + ${w}) + (x − 1)]`, `= 2(4x + ${w - 1}) = 8x + ${2 * (w - 1)}`, `x = 5: 8(5) + ${2 * (w - 1)} = <b>${40 + 2 * (w - 1)} cm</b>`], { num: 40 + 2 * (w - 1) })); }],
  });

  // ================= 6. PERSAMAAN LINEAR =================
  add({ id: 'c6', no: 6, icon: '=', color: '#3e63dd', t: ['Persamaan Linear', 'Linear Equations'],
    notes: () => `
      ${p('<b>Persamaan linear</b> mempunyai pemboleh ubah berkuasa 1. Menyelesaikan bermaksud mencari nilai yang menjadikan kedua-dua belah <b>seimbang</b>.', 'A <b>linear equation</b> has variables with power 1. Solving means finding the value that keeps both sides <b>balanced</b>.')}
      ${ingat(L('Apa sahaja yang dibuat pada sebelah kiri mesti dibuat juga pada sebelah kanan (prinsip neraca).', 'Whatever you do to the left side you must do to the right side (balance principle).'))}
      ${contoh('5x − 7 = 2x + 8', [L('Tolak 2x kedua-dua belah: 3x − 7 = 8', 'Subtract 2x from both sides: 3x − 7 = 8'), L('Tambah 7: 3x = 15', 'Add 7: 3x = 15'), L('Bahagi 3: <b>x = 5</b>', 'Divide by 3: <b>x = 5</b>')])}
      ${contoh(`${fr('2x − 1', 3)} = ${fr('x + 4', 2)}`, [L('Darab silang: 2(2x − 1) = 3(x + 4)', 'Cross-multiply: 2(2x − 1) = 3(x + 4)'), '4x − 2 = 3x + 12', '<b>x = 14</b>'])}
      ${h4('Persamaan linear serentak dalam dua pemboleh ubah', 'Simultaneous linear equations in two variables')}
      ${p('Penyelesaian ialah pasangan (x, y) yang memuaskan kedua-dua persamaan — titik persilangan dua garis lurus.', 'The solution is the pair (x, y) satisfying both equations — the intersection of two straight lines.')}
      ${contoh('x + 2y = 8 … ①, 3x − y = 3 … ②', [L('Penghapusan: ② × 2 → 6x − 2y = 6 … ③', 'Elimination: ② × 2 → 6x − 2y = 6 … ③'), '① + ③: 7x = 14 → x = 2', L('Ganti dalam ①: 2 + 2y = 8 → y = 3', 'Substitute in ①: 2 + 2y = 8 → y = 3'), '<b>x = 2, y = 3</b>'])}
      ${V.axes({ xmin: -1, xmax: 6, ymin: -1, ymax: 6, w: 240, h: 240, fns: [{ f: (x) => (8 - x) / 2, label: 'x + 2y = 8' }, { f: (x) => 3 * x - 3, label: '3x − y = 3', lx: 2.6 }], pts: [{ x: 2, y: 3, label: '(2, 3)' }] })}
      ${tip(L('Kaedah penggantian sesuai apabila satu pemboleh ubah sudah berpekali 1 (cth. y = 3x − 3).', 'Substitution suits equations where one variable already has coefficient 1 (e.g. y = 3x − 3).'))}
      ${salah([L('Memindah sebutan tanpa menukar tanda: 3x + 5 = 11 → 3x = 11 <b>−</b> 5.', 'Moving a term without changing its sign: 3x + 5 = 11 → 3x = 11 <b>−</b> 5.'), L('Lupa mendarab semua sebutan apabila menghapuskan pecahan.', 'Not multiplying every term when clearing fractions.')])}
      ${kbat(L('Harga 2 buah buku dan 3 batang pen ialah RM19. Harga 1 buku dan 4 pen ialah RM17. Cari harga sebuah buku.', '2 books and 3 pens cost RM19. 1 book and 4 pens cost RM17. Find the price of a book.'), ['2b + 3p = 19 ; b + 4p = 17', L('Dari ②: b = 17 − 4p → 2(17 − 4p) + 3p = 19', 'From ②: b = 17 − 4p → 2(17 − 4p) + 3p = 19'), '34 − 5p = 19 → p = 3', 'b = 17 − 12 = <b>RM5</b>'])}
      ${cuba([['4(x − 3) = 2x + 6', 'x = 9'], [`${fr('x', 4)} + 3 = 7`, 'x = 16'], ['x + y = 10, x − y = 4', 'x = 7, y = 3']])}
      ${istilah([['persamaan linear', 'linear equation'], ['penyelesaian / punca', 'solution / root'], ['persamaan serentak', 'simultaneous equations'], ['kaedah penggantian', 'substitution method'], ['kaedah penghapusan', 'elimination method']])}`,
    gens: [
      [() => { const x = R.nz(-9, 12), a = R.nz(-6, 7), b = R.nz(-15, 15); if (a === 0) return mcq('x + 1 = 3, x = ?', '2', ['4', '3', '1'], ['x = 3 − 1 = <b>2</b>'], { num: 2 }); const c = a * x + b;
        return mcq(L('Selesaikan ', 'Solve ') + `${window.ENGINE.poly([[a, 'x'], [b, '']])} = ${fmt(c)}`, `x = ${fmt(x)}`, [`x = ${fmt(-x)}`, `x = ${fmt((c + b) / a)}`, `x = ${fmt(c - b)}`], [`${window.ENGINE.coef(a, 'x')} = ${fmt(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${fmt(c - b)}`, `x = ${fmt(c - b)} ÷ ${P(a)}`, `<b>x = ${fmt(x)}</b>`], { num: x }); }, 3],
      [() => { const x = R.int(-6, 10), a = R.int(2, 6), b = R.int(-5, 5), c = R.int(1, a - 1) || 1, d = a * (x + b) - c * x;
        return mcq(L('Selesaikan ', 'Solve ') + `${a}(x ${b < 0 ? '−' : '+'} ${Math.abs(b)}) = ${window.ENGINE.poly([[c, 'x'], [d, '']])}`, `x = ${fmt(x)}`, [`x = ${fmt(x + 1)}`, `x = ${fmt(-x)}`, `x = ${fmt(Math.round(d / (a - c) * 10) / 10)}`], [L('Kembangkan: ', 'Expand: ') + `${window.ENGINE.poly([[a, 'x'], [a * b, '']])} = ${window.ENGINE.poly([[c, 'x'], [d, '']])}`, `${window.ENGINE.coef(a - c, 'x')} = ${fmt(d - a * b)}`, `<b>x = ${fmt(x)}</b>`], { num: x }); }, 2],
      [() => { const x = R.int(-5, 8), y = R.int(-5, 8), a = R.nz(1, 3), b = R.nz(-3, 3), c = R.nz(1, 4), d = R.nz(-4, 4); if (a * d - b * c === 0) return mcq('x + y = 5, x − y = 1', 'x = 3, y = 2', ['x = 2, y = 3', 'x = 4, y = 1', 'x = 1, y = 4'], ['2x = 6 → x = 3', 'y = 2'], OBJ);
        const e = a * x + b * y, f = c * x + d * y;
        return mcq(L('Selesaikan persamaan serentak: ', 'Solve the simultaneous equations: ') + `${window.ENGINE.poly([[a, 'x'], [b, 'y']])} = ${fmt(e)} ; ${window.ENGINE.poly([[c, 'x'], [d, 'y']])} = ${fmt(f)}`, `x = ${fmt(x)}, y = ${fmt(y)}`, [`x = ${fmt(y)}, y = ${fmt(x)}`, `x = ${fmt(-x)}, y = ${fmt(y)}`, `x = ${fmt(x + 1)}, y = ${fmt(y - 1)}`],
          [L('Samakan pekali x dan hapuskan', 'Make the x coefficients equal and eliminate'), `${fmt(a * d - b * c)}y = ${fmt(a * f - c * e)} ${L('→', '→')} y = ${fmt(y)}`, L('Ganti semula: ', 'Substitute back: ') + `x = ${fmt(x)}`, `<b>x = ${fmt(x)}, y = ${fmt(y)}</b>`], OBJ); }, 2],
    ],
    kbat: [() => { const c = R.int(5, 12), a = R.int(c + 2, 25), tot = c + a; const pc = R.int(3, 8), pa = pc + R.int(3, 8); const money = c * pc + a * pa;
        return K(mcq(L(`Tiket wayang berharga RM${pc} untuk kanak-kanak dan RM${pa} untuk dewasa. ${tot} tiket dijual dengan kutipan RM${money}. Berapakah tiket dewasa yang dijual?`, `Cinema tickets cost RM${pc} for children and RM${pa} for adults. ${tot} tickets were sold, collecting RM${money}. How many adult tickets were sold?`), String(a), [String(c), String(Math.round(money / pa)), String(tot - c + 2)],
          [`k + d = ${tot} ; ${pc}k + ${pa}d = ${money}`, `${pc}(${tot} − d) + ${pa}d = ${money}`, `${pa - pc}d = ${money - pc * tot}`, `d = <b>${a}</b>`], { num: a })); }],
  });

  // ================= 7. KETAKSAMAAN LINEAR =================
  add({ id: 'c7', no: 7, icon: '≤', color: '#e5484d', t: ['Ketaksamaan Linear', 'Linear Inequalities'],
    notes: () => `
      ${table([L('Simbol', 'Symbol'), L('Maksud', 'Meaning'), L('Garis nombor', 'Number line')], [['&gt;', L('lebih besar daripada', 'greater than'), L('bulatan kosong ○', 'open circle ○')], ['&lt;', L('kurang daripada', 'less than'), '○'], ['≥', L('lebih besar daripada atau sama dengan', 'greater than or equal to'), L('bulatan penuh ●', 'solid dot ●')], ['≤', L('kurang daripada atau sama dengan', 'less than or equal to'), '●']])}
      ${V.ineqLine({ min: -3, max: 6, at: 2, dir: '>', closed: true })}
      <p class="cap">x ≥ 2</p>
      ${h4('Sifat ketaksamaan', 'Properties of inequalities')}
      ${ul([L('Tambah/tolak nombor yang sama kedua-dua belah → simbol <b>kekal</b>.', 'Add/subtract the same number on both sides → symbol <b>stays</b>.'), L('Darab/bahagi nombor <b>positif</b> → simbol kekal.', 'Multiply/divide by a <b>positive</b> number → symbol stays.'), L('Darab/bahagi nombor <b>negatif</b> → simbol <b>berbalik</b>! (&lt; jadi &gt;)', 'Multiply/divide by a <b>negative</b> number → symbol <b>flips</b>! (&lt; becomes &gt;)'), L('Akas: jika a &lt; b maka b &gt; a. Transitif: a &lt; b &lt; c ⇒ a &lt; c.', 'Converse: if a &lt; b then b &gt; a. Transitive: a &lt; b &lt; c ⇒ a &lt; c.')])}
      ${contoh('7 − 3x &gt; 19', ['−3x &gt; 12', L('Bahagi dengan −3, <b>balikkan simbol</b>: x &lt; −4', 'Divide by −3 and <b>flip the symbol</b>: x &lt; −4'), L('Integer terbesar: <b>−5</b>', 'Largest integer: <b>−5</b>')])}
      ${h4('Ketaksamaan linear serentak', 'Simultaneous linear inequalities')}
      ${contoh(L('Cari semua integer x yang memuaskan 2x − 1 ≥ −5 dan 3 − x &gt; 0.', 'Find all integers x satisfying 2x − 1 ≥ −5 and 3 − x &gt; 0.'), ['2x ≥ −4 → x ≥ −2', '3 &gt; x → x &lt; 3', L('Gabung: −2 ≤ x &lt; 3 → x = <b>−2, −1, 0, 1, 2</b>', 'Combine: −2 ≤ x &lt; 3 → x = <b>−2, −1, 0, 1, 2</b>')])}
      ${V.ineqLine({ min: -4, max: 5, at: -2, at2: 3, closed: true, closed2: false })}
      ${salah([L('Terlupa membalikkan simbol apabila membahagi dengan nombor negatif.', 'Forgetting to flip the symbol when dividing by a negative.'), L('Bulatan kosong vs penuh: ≥ dan ≤ guna bulatan penuh.', 'Open vs solid circles: ≥ and ≤ use solid dots.')])}
      ${kbat(L('Sebuah lif boleh membawa jisim maksimum 900 kg. Pengendali lif berjisim 75 kg membawa kotak yang setiap satunya berjisim 40 kg. Berapakah bilangan maksimum kotak?', 'A lift carries at most 900 kg. A 75 kg operator loads boxes of 40 kg each. What is the maximum number of boxes?'), ['75 + 40n ≤ 900', '40n ≤ 825 → n ≤ 20.625', L('Maksimum <b>20 kotak</b>', 'Maximum <b>20 boxes</b>')])}
      ${cuba([['5 − 2x ≤ 11', 'x ≥ −3'], [L('Integer terkecil: 3x + 4 &gt; 10', 'Smallest integer: 3x + 4 &gt; 10'), '3'], [L('Integer yang memuaskan −1 &lt; x ≤ 2', 'Integers with −1 &lt; x ≤ 2'), '0, 1, 2']])}
      ${istilah([['ketaksamaan', 'inequality'], ['lebih besar daripada', 'greater than'], ['kurang daripada', 'less than'], ['ketaksamaan serentak', 'simultaneous inequalities']])}`,
    gens: [
      [() => { const a = R.nz(-5, 5), x0 = R.int(-6, 6), b = R.int(-10, 10), sym = R.pick(['&gt;', '&lt;', '≥', '≤']); const c = a * x0 + b;
        const flip = { '&gt;': '&lt;', '&lt;': '&gt;', '≥': '≤', '≤': '≥' }; const s2 = a < 0 ? flip[sym] : sym;
        return mcq(L('Selesaikan ', 'Solve ') + `${window.ENGINE.poly([[a, 'x'], [b, '']])} ${sym} ${fmt(c)}`, `x ${s2} ${fmt(x0)}`, [`x ${a < 0 ? sym : flip[sym]} ${fmt(x0)}`, `x ${s2} ${fmt(-x0)}`, `x ${s2} ${fmt(x0 + 1)}`], [`${window.ENGINE.coef(a, 'x')} ${sym} ${fmt(c - b)}`, a < 0 ? L(`Bahagi dengan ${N(a)} → <b>balikkan simbol</b>`, `Divide by ${N(a)} → <b>flip the symbol</b>`) : L(`Bahagi dengan ${a}`, `Divide by ${a}`), `<b>x ${s2} ${fmt(x0)}</b>`], OBJ); }, 3],
      [() => { const lo = R.int(-5, 2), hi = lo + R.int(2, 5); const a = R.int(2, 4), b = R.int(-5, 5); const ints = []; for (let i = lo; i < hi; i++) ints.push(i);
        return mcq(L(`Senaraikan semua integer x yang memuaskan ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} ≥ ${fmt(a * lo + b)} dan x &lt; ${hi}.`, `List all integers x that satisfy ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} ≥ ${fmt(a * lo + b)} and x &lt; ${hi}.`), ints.map(fmt).join(', '), [[...ints, hi].map(fmt).join(', '), ints.slice(1).map(fmt).join(', '), [...ints.slice(1), hi].map(fmt).join(', ')],
          [`${a}x ≥ ${fmt(a * lo)} → x ≥ ${fmt(lo)}`, `${fmt(lo)} ≤ x &lt; ${hi}`, `<b>${ints.map(fmt).join(', ')}</b>`], OBJ); }, 2],
    ],
    kbat: [() => { const cap = R.pick([600, 750, 800, 1000]), m = R.int(55, 90), w = R.pick([20, 25, 30, 35]); const n = Math.floor((cap - m) / w);
        return K(mcq(L(`Sebuah bot boleh membawa beban tidak melebihi ${cap} kg. Pemandu bot berjisim ${m} kg. Setiap guni beras berjisim ${w} kg. Berapakah bilangan maksimum guni yang boleh dibawa?`, `A boat can carry no more than ${cap} kg. The driver has mass ${m} kg. Each sack of rice is ${w} kg. What is the maximum number of sacks?`), String(n), [String(n + 1), String(Math.floor(cap / w)), String(n - 1)],
          [`${m} + ${w}n ≤ ${cap}`, `n ≤ ${fmt(Math.round(((cap - m) / w) * 1000) / 1000)}`, L(`Integer terbesar → <b>${n}</b>`, `Largest integer → <b>${n}</b>`)], { num: n })); }],
  });

  // ================= 8. GARIS DAN SUDUT =================
  const angSvg = (kind, a, label) => { // simple angle diagrams
    const w = 260, h = 160;
    if (kind === 'parallel') return `<svg class="vis" viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg"><line x1="10" y1="45" x2="250" y2="45" stroke="#24304f" stroke-width="2"/><line x1="10" y1="115" x2="250" y2="115" stroke="#24304f" stroke-width="2"/><path d="M118,45 l-8,-5 m8,5 l-8,5 M128,45 l-8,-5 m8,5 l-8,5" stroke="#24304f" fill="none"/><path d="M118,115 l-8,-5 m8,5 l-8,5 M128,115 l-8,-5 m8,5 l-8,5" stroke="#24304f" fill="none"/><line x1="70" y1="150" x2="190" y2="10" stroke="#5b5bd6" stroke-width="2.4"/><text x="${a.p[0]}" y="${a.p[1]}" font-size="14" font-weight="800" fill="#ff7a59">${a.t1}</text><text x="${a.q[0]}" y="${a.q[1]}" font-size="14" font-weight="800" fill="#12a594">${a.t2}</text></svg>`;
    if (kind === 'line') return `<svg class="vis" viewBox="0 0 ${w} 120" width="${w}" xmlns="http://www.w3.org/2000/svg"><line x1="10" y1="95" x2="250" y2="95" stroke="#24304f" stroke-width="2"/><line x1="130" y1="95" x2="${130 + 100 * Math.cos(a.ang)}" y2="${95 - 100 * Math.sin(a.ang)}" stroke="#5b5bd6" stroke-width="2.4"/><text x="170" y="85" font-size="14" font-weight="800" fill="#ff7a59">${a.t1}</text><text x="70" y="85" font-size="14" font-weight="800" fill="#12a594">${a.t2}</text></svg>`;
    return '';
  };
  add({ id: 'c8', no: 8, icon: '∠', color: '#12a594', t: ['Garis dan Sudut', 'Lines and Angles'],
    notes: () => `
      ${table([L('Pasangan sudut', 'Angle pair'), L('Hubungan', 'Relationship')], [[L('Sudut pelengkap', 'Complementary angles'), 'a + b = 90°'], [L('Sudut penggenap', 'Supplementary angles'), 'a + b = 180°'], [L('Sudut konjugat', 'Conjugate angles'), 'a + b = 360°'], [L('Sudut bertentang bucu', 'Vertically opposite angles'), L('sama', 'equal')], [L('Sudut pada garis lurus', 'Angles on a straight line'), L('jumlah 180°', 'sum to 180°')], [L('Sudut di sekitar titik', 'Angles at a point'), L('jumlah 360°', 'sum to 360°')]])}
      ${h4('Garis selari dan garis rentas lintang', 'Parallel lines and a transversal')}
      ${angSvg('parallel', { p: [150, 40], q: [96, 112], t1: 'a', t2: 'b' })}
      ${table([L('Jenis', 'Type'), L('Bentuk', 'Shape'), L('Hubungan', 'Relationship')], [[L('Sudut sepadan', 'Corresponding'), L('bentuk F', 'F shape'), L('sama', 'equal')], [L('Sudut selang-seli', 'Alternate'), L('bentuk Z', 'Z shape'), L('sama', 'equal')], [L('Sudut pedalaman', 'Interior (co-interior)'), L('bentuk C/U', 'C/U shape'), L('jumlah 180°', 'sum to 180°')]])}
      ${contoh(L('Dalam rajah di atas, a = 62°. Cari b.', 'In the diagram above, a = 62°. Find b.'), [L('a dan sudut di bawahnya pada garis yang sama ialah sudut pada garis lurus', 'Use angles on a straight line and alternate angles'), L('b ialah sudut selang-seli dengan sudut (180° − a)? Semak: b ialah sudut pedalaman dengan a', 'b and a are co-interior (between the parallel lines, same side)'), 'b = 180° − 62° = <b>118°</b>'])}
      ${tip(L('Sudut <b>tirus</b> &lt; 90°, <b>tegak</b> = 90°, <b>cakah</b> 90°–180°, <b>refleks</b> 180°–360°.', '<b>Acute</b> &lt; 90°, <b>right</b> = 90°, <b>obtuse</b> 90°–180°, <b>reflex</b> 180°–360°.'))}
      ${h4('Sudut dongakan & tunduk', 'Angles of elevation & depression')}
      ${p('Sudut dongakan diukur <b>ke atas</b> dari garis mengufuk; sudut tunduk diukur <b>ke bawah</b>. Kedua-duanya sama (sudut selang-seli).', 'Elevation is measured <b>up</b> from the horizontal; depression is measured <b>down</b>. They are equal (alternate angles).')}
      ${salah([L('Tertukar pelengkap (90°) dan penggenap (180°).', 'Mixing up complementary (90°) and supplementary (180°).'), L('Menganggap garis selari tanpa tanda anak panah.', 'Assuming lines are parallel without arrow marks.')])}
      ${kbat(L('Sudut x dan y ialah sudut penggenap dengan x : y = 2 : 7. Cari sudut pelengkap bagi x.', 'Angles x and y are supplementary with x : y = 2 : 7. Find the complement of x.'), ['x = 2/9 × 180° = 40°', '90° − 40° = <b>50°</b>'])}
      ${cuba([[L('Pelengkap 37°', 'Complement of 37°'), '53°'], [L('Konjugat 125°', 'Conjugate of 125°'), '235°'], [L('Sudut sepadan dengan 74°', 'Corresponding angle to 74°'), '74°']])}
      ${istilah([['sudut pelengkap', 'complementary angle'], ['sudut penggenap', 'supplementary angle'], ['sudut konjugat', 'conjugate angle'], ['sudut bertentang bucu', 'vertically opposite angles'], ['garis rentas lintang', 'transversal'], ['sudut sepadan / selang-seli / pedalaman', 'corresponding / alternate / interior angles'], ['sudut dongakan / tunduk', 'angle of elevation / depression']])}`,
    gens: [
      [() => { const a = R.int(12, 78); const t = R.pick(['pel', 'gen', 'kon']); const map = { pel: [90, L('pelengkap', 'complement')], gen: [180, L('penggenap', 'supplement')], kon: [360, L('konjugat', 'conjugate')] }; const [tot, name] = map[t]; const v = tot - a;
        return mcq(L(`Cari sudut ${name} bagi ${a}°.`, `Find the ${name} of ${a}°.`), `${v}°`, [`${90 - a}°`, `${180 - a}°`, `${360 - a}°`].filter((x) => x !== `${v}°`).concat([`${v + 10}°`]), [L(`Sudut ${name}: jumlah ${tot}°`, `${name}: sum is ${tot}°`), `${tot}° − ${a}° = <b>${v}°</b>`], { num: v }); }, 2],
      [() => { const a = R.int(35, 145); const t = R.pick(['sel', 'pdl']);
        const ans = t === 'sel' ? a : 180 - a;
        return mcq(angSvg('parallel', { p: [150, 40], q: t === 'sel' ? [96, 132] : [96, 112], t1: `${a}°`, t2: 'x' }) + L(`<br>Dua garis mengufuk itu selari. Cari nilai x.`, `<br>The two horizontal lines are parallel. Find x.`), `${ans}°`, [`${180 - ans}°`, `${90 - (a % 90)}°`, `${ans + 10}°`],
          [t === 'sel' ? L('x dan ' + a + '° ialah sudut bertentang/selang-seli (sama)', 'x and ' + a + '° are alternate/opposite angles (equal)') : L('x dan ' + a + '° ialah sudut pedalaman (jumlah 180°)', 'x and ' + a + '° are co-interior (sum 180°)'), `<b>x = ${ans}°</b>`], { num: ans }); }, 2],
      [() => { const p1 = R.int(2, 5), p2 = R.int(2, 7); const tot = R.pick([90, 180]); const unit = tot / (p1 + p2); if (unit !== Math.round(unit * 100) / 100) return mcq(L('Sudut pada garis lurus: 3x + 2x = 180°. x = ?', 'Angles on a line: 3x + 2x = 180°. x = ?'), '36°', ['30°', '45°', '60°'], ['5x = 180°', 'x = <b>36°</b>'], { num: 36 });
        return mcq(L(`Dua sudut ${tot === 90 ? 'pelengkap' : 'penggenap'} berada dalam nisbah ${p1} : ${p2}. Cari sudut yang lebih besar.`, `Two ${tot === 90 ? 'complementary' : 'supplementary'} angles are in the ratio ${p1} : ${p2}. Find the larger angle.`), `${fmt(Math.max(p1, p2) * unit)}°`, [`${fmt(Math.min(p1, p2) * unit)}°`, `${fmt(tot - Math.max(p1, p2))}°`, `${fmt(Math.max(p1, p2) * unit + 10)}°`],
          [`${p1 + p2} ${L('bahagian', 'parts')} = ${tot}°`, `1 ${L('bahagian', 'part')} = ${fmt(unit)}°`, `${Math.max(p1, p2)} × ${fmt(unit)} = <b>${fmt(Math.max(p1, p2) * unit)}°</b>`], { num: Math.max(p1, p2) * unit }); }, 1],
    ],
    kbat: [() => { const x = R.int(10, 30); const k = 180 - 5 * x - 10; const t2 = `3x ${k < 0 ? '−' : '+'} ${Math.abs(k)}`;
        return K(mcq(L(`Pada garis lurus, dua sudut bersebelahan ialah (2x + 10)° dan (${t2})°. Cari nilai x.`, `On a straight line two adjacent angles are (2x + 10)° and (${t2})°. Find x.`), String(x), [String(x + 2), String(36), String(x - 3)].filter((v) => v !== String(x)).concat([String(x + 5)]),
          [`(2x + 10) + (${t2}) = 180`, `5x ${10 + k < 0 ? '−' : '+'} ${Math.abs(10 + k)} = 180`, `5x = ${180 - 10 - k}`, `<b>x = ${x}</b>`], { num: x })); }],
  });

  // ================= 9. POLIGON ASAS =================
  add({ id: 'c9', no: 9, icon: '🔺', color: '#ff5d8f', t: ['Poligon Asas', 'Basic Polygons'],
    notes: () => `
      ${p('<b>Poligon</b> ialah bentuk tertutup dengan sisi-sisi lurus. Poligon <b>sekata</b> mempunyai semua sisi dan sudut yang sama.', 'A <b>polygon</b> is a closed shape with straight sides. A <b>regular</b> polygon has all sides and angles equal.')}
      ${table([L('Bilangan sisi', 'Sides'), '3', '4', '5', '6', '7', '8', '9', '10'], [[L('Nama', 'Name'), L('segi tiga', 'triangle'), L('sisi empat', 'quadrilateral'), 'pentagon', L('heksagon', 'hexagon'), 'heptagon', L('oktagon', 'octagon'), 'nonagon', 'dekagon']])}
      ${h4('Segi tiga', 'Triangles')}
      ${table([L('Jenis', 'Type'), L('Sifat', 'Property')], [[L('Sama sisi', 'Equilateral'), L('3 sisi sama, setiap sudut 60°, 3 paksi simetri', '3 equal sides, each angle 60°, 3 lines of symmetry')], [L('Sama kaki', 'Isosceles'), L('2 sisi sama, 2 sudut tapak sama, 1 paksi simetri', '2 equal sides, 2 equal base angles, 1 line of symmetry')], [L('Tak sama kaki', 'Scalene'), L('tiada sisi sama', 'no equal sides')], [L('Bersudut tegak', 'Right-angled'), L('satu sudut 90°', 'one angle 90°')]])}
      ${ingat(L('Hasil tambah sudut pedalaman segi tiga = <b>180°</b>. Sudut peluaran = hasil tambah dua sudut pedalaman bertentangan.', 'Interior angles of a triangle sum to <b>180°</b>. An exterior angle = the sum of the two opposite interior angles.'))}
      ${h4('Sisi empat', 'Quadrilaterals')}
      ${table([L('Bentuk', 'Shape'), L('Sifat utama', 'Key properties')], [[L('Segi empat sama', 'Square'), L('4 sisi sama, 4 sudut tegak, pepenjuru sama & bersilang serenjang', '4 equal sides, 4 right angles, equal diagonals meeting at 90°')], [L('Segi empat tepat', 'Rectangle'), L('sisi bertentangan sama, 4 sudut tegak, pepenjuru sama', 'opposite sides equal, 4 right angles, equal diagonals')], [L('Rombus', 'Rhombus'), L('4 sisi sama, sudut bertentangan sama, pepenjuru serenjang', '4 equal sides, opposite angles equal, perpendicular diagonals')], [L('Segi empat selari', 'Parallelogram'), L('sisi bertentangan selari & sama, sudut bertentangan sama', 'opposite sides parallel & equal, opposite angles equal')], [L('Trapezium', 'Trapezium'), L('sepasang sisi selari', 'one pair of parallel sides')], [L('Lelayang', 'Kite'), L('2 pasang sisi bersebelahan sama, pepenjuru serenjang', '2 pairs of equal adjacent sides, perpendicular diagonals')]])}
      ${ingat(L('Hasil tambah sudut pedalaman sisi empat = <b>360°</b>. Dalam segi empat selari, sudut bersebelahan berjumlah 180°.', 'Interior angles of a quadrilateral sum to <b>360°</b>. In a parallelogram adjacent angles add up to 180°.'))}
      ${contoh(L('Segi tiga sama kaki mempunyai sudut puncak 40°. Cari sudut tapaknya.', 'An isosceles triangle has apex angle 40°. Find a base angle.'), ['180° − 40° = 140°', '140° ÷ 2 = <b>70°</b>'])}
      ${salah([L('Menganggap semua sisi empat bersudut tegak.', 'Assuming every quadrilateral has right angles.'), L('Lupa sudut tapak segi tiga sama kaki adalah sama.', 'Forgetting base angles of an isosceles triangle are equal.')])}
      ${kbat(L('Dalam segi empat selari PQRS, ∠P = (3x + 15)° dan ∠Q = (2x + 15)°. Cari ∠R.', 'In parallelogram PQRS, ∠P = (3x + 15)° and ∠Q = (2x + 15)°. Find ∠R.'), [L('Sudut bersebelahan: 5x + 30 = 180 → x = 30', 'Adjacent angles: 5x + 30 = 180 → x = 30'), L('∠R = ∠P (bertentangan) = 3(30) + 15 = <b>105°</b>', '∠R = ∠P (opposite) = 3(30) + 15 = <b>105°</b>')])}
      ${cuba([[L('Dua sudut segi tiga ialah 48° dan 67°. Sudut ketiga?', 'Two angles of a triangle are 48° and 67°. Third?'), '65°'], [L('Sisi empat: 85°, 110°, 95°, x', 'Quadrilateral: 85°, 110°, 95°, x'), 'x = 70°']])}
      ${istilah([['poligon sekata', 'regular polygon'], ['segi tiga sama kaki', 'isosceles triangle'], ['sudut pedalaman', 'interior angle'], ['sudut peluaran', 'exterior angle'], ['segi empat selari', 'parallelogram'], ['lelayang', 'kite'], ['pepenjuru', 'diagonal']])}`,
    gens: [
      [() => { const a = R.int(25, 80), b = R.int(25, 180 - a - 20); const c = 180 - a - b; return mcq(L(`Dua sudut pedalaman sebuah segi tiga ialah ${a}° dan ${b}°. Cari sudut ketiga.`, `Two interior angles of a triangle are ${a}° and ${b}°. Find the third angle.`), `${c}°`, [`${360 - a - b}°`, `${a + b}°`, `${c + 10}°`], [`180° − ${a}° − ${b}°`, `= <b>${c}°</b>`], { num: c }); }, 2],
      [() => { const a = R.int(30, 75), b = R.int(30, 75); const ext = a + b; return mcq(L(`Sudut pedalaman bertentangan bagi satu sudut peluaran segi tiga ialah ${a}° dan ${b}°. Cari sudut peluaran itu.`, `The two interior opposite angles of an exterior angle of a triangle are ${a}° and ${b}°. Find the exterior angle.`), `${ext}°`, [`${180 - ext}°`, `${360 - ext}°`, `${ext - 10}°`], [L('Sudut peluaran = hasil tambah dua sudut pedalaman bertentangan', 'Exterior angle = sum of the two interior opposite angles'), `${a}° + ${b}° = <b>${ext}°</b>`], { num: ext }); }, 1],
      [() => { const apex = R.int(10, 70) * 2; const base = (180 - apex) / 2; const ask = R.chance(0.5);
        return ask ? mcq(L(`Sudut puncak segi tiga sama kaki ialah ${apex}°. Cari sudut tapaknya.`, `The apex angle of an isosceles triangle is ${apex}°. Find a base angle.`), `${base}°`, [`${180 - apex}°`, `${apex}°`, `${base + 5}°`], [`(180° − ${apex}°) ÷ 2`, `= <b>${base}°</b>`], { num: base })
          : mcq(L(`Sudut tapak segi tiga sama kaki ialah ${base}°. Cari sudut puncaknya.`, `A base angle of an isosceles triangle is ${base}°. Find the apex angle.`), `${apex}°`, [`${180 - base}°`, `${base}°`, `${apex + 10}°`], [`180° − 2(${base}°)`, `= <b>${apex}°</b>`], { num: apex }); }, 1],
      [() => { const a = R.int(60, 120), b = R.int(60, 120), c = R.int(50, 110); const d = 360 - a - b - c; if (d <= 20) return mcq(L('Sudut sisi empat: 90°, 90°, 90°, x', 'Quadrilateral: 90°, 90°, 90°, x'), '90°', ['180°', '270°', '60°'], ['360° − 270° = <b>90°</b>'], { num: 90 });
        return mcq(L(`Tiga sudut pedalaman sebuah sisi empat ialah ${a}°, ${b}° dan ${c}°. Cari sudut keempat.`, `Three interior angles of a quadrilateral are ${a}°, ${b}° and ${c}°. Find the fourth.`), `${d}°`, [`${180 - (a + b + c) % 180}°`, `${d + 20}°`, `${Math.abs(d - 30)}°`], [`360° − (${a}° + ${b}° + ${c}°)`, `= <b>${d}°</b>`], { num: d }); }, 1],
    ],
    kbat: [() => { const x = R.int(15, 35); const P = 3 * x + 15, Q = 180 - P;
        return K(mcq(L(`Dalam segi empat selari ABCD, ∠A = (3x + 15)° dan ∠B = (2x + ${Q - 2 * x})°. Cari ∠C.`, `In parallelogram ABCD, ∠A = (3x + 15)° and ∠B = (2x + ${Q - 2 * x})°. Find ∠C.`), `${P}°`, [`${Q}°`, `${x}°`, `${180 - x}°`],
          [L('Sudut bersebelahan berjumlah 180°: ', 'Adjacent angles sum to 180°: ') + `5x + ${15 + Q - 2 * x} = 180`, `x = ${x}`, L('∠C = ∠A (sudut bertentangan) = ', '∠C = ∠A (opposite angles) = ') + `<b>${P}°</b>`], { num: P })); }],
  });

  // ================= 10. PERIMETER DAN LUAS =================
  add({ id: 'c10', no: 10, icon: '📐', color: '#3e63dd', t: ['Perimeter dan Luas', 'Perimeter and Area'],
    notes: () => `
      ${p('<b>Perimeter</b> = jumlah panjang sempadan (unit: cm, m). <b>Luas</b> = ruang yang diliputi (unit: cm², m²).', '<b>Perimeter</b> = total length of the boundary (units: cm, m). <b>Area</b> = space covered (units: cm², m²).')}
      ${rumus([[L('Segi empat tepat', 'Rectangle'), 'p × l'], [L('Segi tiga', 'Triangle'), '½ × tapak × tinggi'], [L('Segi empat selari', 'Parallelogram'), L('tapak × tinggi', 'base × height')], [L('Trapezium', 'Trapezium'), L('½ × (hasil tambah sisi selari) × tinggi', '½ × (sum of parallel sides) × height')], [L('Lelayang / rombus', 'Kite / rhombus'), L('½ × hasil darab pepenjuru', '½ × product of diagonals')]])}
      ${ingat(L('<b>Tinggi</b> mesti <b>serenjang</b> dengan tapak, bukan sisi condong!', 'The <b>height</b> must be <b>perpendicular</b> to the base, not the slanted side!'))}
      ${contoh(L('Trapezium dengan sisi selari 8 cm dan 14 cm, tinggi 6 cm. Cari luas.', 'A trapezium has parallel sides 8 cm and 14 cm and height 6 cm. Find its area.'), ['½ × (8 + 14) × 6', '= ½ × 22 × 6 = <b>66 cm²</b>'])}
      ${h4('Bentuk gubahan', 'Composite shapes')}
      ${p('Pecahkan kepada bentuk asas, kemudian tambah (atau tolak bahagian yang dipotong).', 'Split into basic shapes, then add (or subtract the cut-out parts).')}
      ${contoh(L('Segi empat tepat 12 cm × 8 cm dengan segi tiga (tapak 4 cm, tinggi 3 cm) dipotong keluar. Cari luas baki.', 'A 12 cm × 8 cm rectangle has a triangle (base 4 cm, height 3 cm) cut out. Find the remaining area.'), ['12 × 8 = 96 cm²', '½ × 4 × 3 = 6 cm²', '96 − 6 = <b>90 cm²</b>'])}
      ${tip(L('Bentuk berlainan boleh mempunyai luas sama tetapi perimeter berbeza. Untuk perimeter tetap, segi empat sama memberi luas terbesar.', 'Different shapes can have the same area but different perimeters. For a fixed perimeter, a square gives the largest area.'))}
      ${salah([L('Menggunakan sisi condong sebagai tinggi.', 'Using the slanted side as the height.'), L('Unit luas mesti persegi (cm²).', 'Area units must be squared (cm²).'), L('Lupa ½ dalam luas segi tiga/trapezium.', 'Forgetting the ½ for triangles/trapeziums.')])}
      ${kbat(L('Lantai bilik 6 m × 4.5 m hendak dipasang jubin segi empat sama bersisi 30 cm. Setiap kotak mengandungi 10 jubin dan berharga RM45. Cari kos minimum.', 'A 6 m × 4.5 m floor is to be tiled with 30 cm square tiles. A box of 10 tiles costs RM45. Find the minimum cost.'), [L('Jubin: (600 ÷ 30) × (450 ÷ 30) = 20 × 15 = 300', 'Tiles: (600 ÷ 30) × (450 ÷ 30) = 20 × 15 = 300'), L('Kotak: 300 ÷ 10 = 30', 'Boxes: 300 ÷ 10 = 30'), L('Kos: 30 × 45 = <b>RM1 350</b>', 'Cost: 30 × 45 = <b>RM1 350</b>')])}
      ${cuba([[L('Luas segi empat selari: tapak 9 cm, tinggi 5 cm', 'Parallelogram: base 9 cm, height 5 cm'), '45 cm²'], [L('Luas lelayang dengan pepenjuru 10 cm dan 7 cm', 'Kite with diagonals 10 cm and 7 cm'), '35 cm²']])}
      ${istilah([['perimeter', 'perimeter'], ['luas', 'area'], ['tapak', 'base'], ['tinggi serenjang', 'perpendicular height'], ['bentuk gubahan', 'composite shape']])}`,
    gens: [
      [() => { const t = R.int(0, 3); const a = R.int(4, 20), b = R.int(3, 15), c = R.int(2, 12);
        if (t === 0) { const v = (a * b) / 2; return mcq(L(`Cari luas segi tiga dengan tapak ${a} cm dan tinggi ${b} cm.`, `Find the area of a triangle with base ${a} cm and height ${b} cm.`), `${fmt(v)} cm²`, [`${a * b} cm²`, `${a + b} cm²`, `${fmt(v + a)} cm²`], [`½ × ${a} × ${b}`, `= <b>${fmt(v)} cm²</b>`], { num: v }); }
        if (t === 1) { const v = ((a + c) * b) / 2; return mcq(L(`Sebuah trapezium mempunyai sisi selari ${a} cm dan ${c} cm, dengan tinggi ${b} cm. Cari luasnya.`, `A trapezium has parallel sides ${a} cm and ${c} cm and height ${b} cm. Find its area.`), `${fmt(v)} cm²`, [`${(a + c) * b} cm²`, `${fmt(a * c * b / 2)} cm²`, `${fmt(v + b)} cm²`], [`½ × (${a} + ${c}) × ${b}`, `= ½ × ${a + c} × ${b}`, `= <b>${fmt(v)} cm²</b>`], { num: v }); }
        if (t === 2) { const v = (a * b) / 2; return mcq(L(`Pepenjuru sebuah lelayang ialah ${a} cm dan ${b} cm. Cari luasnya.`, `The diagonals of a kite are ${a} cm and ${b} cm. Find its area.`), `${fmt(v)} cm²`, [`${a * b} cm²`, `${2 * (a + b)} cm²`, `${fmt(v / 2)} cm²`], [`½ × ${a} × ${b}`, `= <b>${fmt(v)} cm²</b>`], { num: v }); }
        const v = a * b; return mcq(L(`Segi empat selari dengan tapak ${a} cm, tinggi serenjang ${b} cm dan sisi condong ${b + 2} cm. Cari luasnya.`, `A parallelogram has base ${a} cm, perpendicular height ${b} cm and slanted side ${b + 2} cm. Find its area.`), `${v} cm²`, [`${a * (b + 2)} cm²`, `${fmt(v / 2)} cm²`, `${2 * (a + b + 2)} cm²`], [L('Guna tinggi serenjang, bukan sisi condong', 'Use the perpendicular height, not the slanted side'), `${a} × ${b} = <b>${v} cm²</b>`], { num: v }); }, 3],
      [() => { const L1 = R.int(8, 20), W = R.int(5, 12), cut = R.int(2, Math.min(L1, W) - 2); const per = 2 * (L1 + W); const area = L1 * W - cut * cut;
        const ask = R.chance(0.5);
        return ask ? mcq(L(`Sebuah segi empat sama bersisi ${cut} cm dipotong dari satu bucu segi empat tepat ${L1} cm × ${W} cm. Cari luas yang tinggal.`, `A ${cut} cm square is cut from one corner of a ${L1} cm × ${W} cm rectangle. Find the remaining area.`), `${area} cm²`, [`${L1 * W} cm²`, `${L1 * W - 4 * cut} cm²`, `${area - cut * cut} cm²`], [`${L1} × ${W} = ${L1 * W}`, `${cut} × ${cut} = ${cut * cut}`, `${L1 * W} − ${cut * cut} = <b>${area} cm²</b>`], { num: area })
          : mcq(L(`Sebuah segi empat sama bersisi ${cut} cm dipotong dari satu bucu segi empat tepat ${L1} cm × ${W} cm. Cari perimeter bentuk yang tinggal.`, `A ${cut} cm square is cut from one corner of a ${L1} cm × ${W} cm rectangle. Find the perimeter of the remaining shape.`), `${per} cm`, [`${per - 2 * cut} cm`, `${per + 2 * cut} cm`, `${per - cut} cm`], [L('Dua sisi hilang tetapi dua sisi baharu yang sama panjang muncul', 'Two edges are removed but two new edges of the same length appear'), L('Perimeter tidak berubah = ', 'Perimeter unchanged = ') + `2(${L1} + ${W}) = <b>${per} cm</b>`], { num: per }); }, 2],
    ],
    kbat: [() => { const P = R.pick([24, 32, 36, 40, 48]); const s = P / 4; const w = s - R.int(1, s / 2);
        return K(mcq(L(`Seutas dawai ${P} cm dibengkokkan menjadi sebuah segi empat sama, kemudian dibengkokkan semula menjadi segi empat tepat dengan lebar ${w} cm. Berapakah perbezaan luas antara kedua-dua bentuk?`, `A ${P} cm wire is bent into a square, then re-bent into a rectangle of width ${w} cm. What is the difference in area between the two shapes?`), `${s * s - w * (P / 2 - w)} cm²`, [`${s * s} cm²`, `${w * (P / 2 - w)} cm²`, `${s * s - w * w} cm²`],
          [L('Segi empat sama: sisi = ', 'Square: side = ') + `${P} ÷ 4 = ${s} → ${s * s} cm²`, L('Segi empat tepat: panjang = ', 'Rectangle: length = ') + `${P} ÷ 2 − ${w} = ${P / 2 - w} → ${w * (P / 2 - w)} cm²`, `${s * s} − ${w * (P / 2 - w)} = <b>${s * s - w * (P / 2 - w)} cm²</b>`], { num: s * s - w * (P / 2 - w) })); }],
  });

  // ================= 11. PENGENALAN KEPADA SET =================
  add({ id: 'c11', no: 11, icon: '⭕', color: '#8e4ec6', t: ['Pengenalan kepada Set', 'Introduction to Sets'],
    notes: () => `
      ${p('<b>Set</b> ialah kumpulan objek yang ditakrif dengan jelas. Objek dalam set dipanggil <b>unsur</b>.', 'A <b>set</b> is a well-defined collection of objects. Objects in a set are <b>elements</b>.')}
      ${table([L('Tatatanda', 'Notation'), L('Maksud', 'Meaning'), L('Contoh', 'Example')], [['A = {2, 4, 6}', L('perihalan senarai', 'listing'), ''], ['A = {x : x ialah nombor genap, x &lt; 8}', L('tatatanda pembina set', 'set-builder notation'), ''], ['∈ / ∉', L('unsur / bukan unsur', 'is / is not an element'), '4 ∈ A, 5 ∉ A'], ['n(A)', L('bilangan unsur', 'number of elements'), 'n(A) = 3'], ['∅ atau { }', L('set kosong', 'empty set'), ''], ['ξ', L('set semesta', 'universal set'), ''], ["A'", L('pelengkap A (dalam ξ tetapi bukan dalam A)', 'complement of A (in ξ but not in A)'), ''], ['A ⊂ B', L('A subset B', 'A is a subset of B'), '{2} ⊂ {2, 4}']])}
      ${V.venn(['A', 'B'], { a: '1, 3', ab: '5', b: '7, 9', out: '2' }, [])}
      ${p('ξ = {1, 2, 3, 5, 7, 9}, A = {1, 3, 5}, B = {5, 7, 9}', 'ξ = {1, 2, 3, 5, 7, 9}, A = {1, 3, 5}, B = {5, 7, 9}')}
      ${ingat(L('Set dengan n unsur mempunyai <b>2ⁿ</b> subset (termasuk ∅ dan set itu sendiri).', 'A set with n elements has <b>2ⁿ</b> subsets (including ∅ and the set itself).'))}
      ${contoh(L('Senaraikan semua subset bagi {p, q, r}.', 'List all subsets of {p, q, r}.'), ['∅, {p}, {q}, {r}, {p, q}, {p, r}, {q, r}, {p, q, r}', L('Jumlah = 2³ = <b>8</b>', 'Total = 2³ = <b>8</b>')])}
      ${h4('Set sama', 'Equal sets')}
      ${p('A = B jika setiap unsur A berada dalam B dan sebaliknya. Susunan dan pengulangan tidak penting: {1, 2, 3} = {3, 1, 2}.', 'A = B if every element of A is in B and vice versa. Order and repetition do not matter: {1, 2, 3} = {3, 1, 2}.')}
      ${salah([L('{0} bukan set kosong — ia ada satu unsur, 0.', '{0} is not empty — it has one element, 0.'), L('Guna ∈ untuk unsur dan ⊂ untuk set: 2 ∈ A tetapi {2} ⊂ A.', 'Use ∈ for elements and ⊂ for sets: 2 ∈ A but {2} ⊂ A.')])}
      ${kbat(L('ξ = {x : 1 ≤ x ≤ 15, x integer}, P = {gandaan 3}. Cari n(P\').', 'ξ = {x : 1 ≤ x ≤ 15, x integer}, P = {multiples of 3}. Find n(P\').'), ['P = {3, 6, 9, 12, 15}, n(P) = 5', "n(P') = 15 − 5 = <b>10</b>"])}
      ${cuba([[L('n(A) jika A = {huruf dalam "MATEMATIK"}', 'n(A) if A = {letters in "MATEMATIK"}'), '6 (M, A, T, E, I, K)'], [L('Bilangan subset {1, 2, 3, 4}', 'Number of subsets of {1, 2, 3, 4}'), '16']])}
      ${istilah([['set', 'set'], ['unsur', 'element'], ['set kosong', 'empty set'], ['set semesta', 'universal set'], ['pelengkap', 'complement'], ['subset', 'subset'], ['gambar rajah Venn', 'Venn diagram']])}`,
    gens: [
      [() => { const lo = R.int(1, 10), hi = lo + R.int(10, 25); const k = R.pick([2, 3, 4, 5]); const kind = R.pick(['g', 'p']); const xs = []; for (let i = lo; i <= hi; i++) if (kind === 'g' ? i % k === 0 : isP(i)) xs.push(i);
        const nm2 = kind === 'g' ? L(`gandaan ${k}`, `multiples of ${k}`) : L('nombor perdana', 'prime numbers');
        return mcq(L(`A = {x : x ialah ${nm2}, ${lo} ≤ x ≤ ${hi}}. Cari n(A).`, `A = {x : x is ${nm2}, ${lo} ≤ x ≤ ${hi}}. Find n(A).`), String(xs.length), near(xs.length, [1, -1, 2]).filter((x) => x >= 0).map(String), [`A = {${xs.join(', ')}}`, `n(A) = <b>${xs.length}</b>`], { num: xs.length }); }, 2],
      [() => { const n = R.int(2, 6); return mcq(L(`Set Q mempunyai ${n} unsur. Berapakah bilangan subset bagi Q?`, `Set Q has ${n} elements. How many subsets does Q have?`), String(2 ** n), [String(2 * n), String(n * n), String(2 ** n - 1)], [L('Bilangan subset = 2ⁿ', 'Number of subsets = 2ⁿ'), `2<sup>${n}</sup> = <b>${2 ** n}</b>`], { num: 2 ** n }); }, 1],
      [() => { const N0 = R.int(10, 20); const k = R.pick([2, 3, 4]); const A = []; for (let i = 1; i <= N0; i++) if (i % k === 0) A.push(i); const c = N0 - A.length;
        return mcq(L(`ξ = {x : 1 ≤ x ≤ ${N0}, x integer}, A = {gandaan ${k}}. Cari n(A').`, `ξ = {x : 1 ≤ x ≤ ${N0}, x is an integer}, A = {multiples of ${k}}. Find n(A').`), String(c), [String(A.length), String(N0), String(c + 1)], [`n(A) = ${A.length}`, `n(A') = ${N0} − ${A.length} = <b>${c}</b>`], { num: c }); }, 2],
      [() => { const a = R.int(1, 6), ab = R.int(1, 5), b = R.int(1, 6), out = R.int(0, 5); const q = R.pick(['A', 'B', 'ξ', "A'"]); const val = { A: a + ab, B: b + ab, ξ: a + ab + b + out, "A'": b + out }[q];
        return mcq(V.venn(['A', 'B'], { a: `${a}`, ab: `${ab}`, b: `${b}`, out: `${out}` }) + L(`<br>Gambar rajah Venn menunjukkan bilangan unsur. Cari n(${q}).`, `<br>The Venn diagram shows the number of elements. Find n(${q}).`), String(val), near(val, [1, -1, 2, -2, a, -ab]).filter((x) => x >= 0).map(String), [L('Tambah nombor dalam kawasan yang berkaitan', 'Add the numbers in the relevant regions'), `n(${q}) = <b>${val}</b>`], { num: val }); }, 2],
    ],
    kbat: [() => { const tot = R.int(30, 45), f = R.int(12, 20), b = R.int(10, 18), both = R.int(3, 8); const none = tot - (f + b - both); if (none < 0) return K(mcq(L('ξ: 40 murid. 25 bola, 20 badminton, 10 kedua-dua. Berapa tidak main?', '40 pupils: 25 football, 20 badminton, 10 both. How many play neither?'), '5', ['15', '10', '0'], ['25 + 20 − 10 = 35', '40 − 35 = <b>5</b>'], { num: 5 }));
        return K(mcq(L(`Dalam kelas ${tot} murid, ${f} murid main bola sepak, ${b} murid main badminton dan ${both} murid main kedua-duanya. Berapakah murid yang tidak main kedua-dua sukan?`, `In a class of ${tot}, ${f} play football, ${b} play badminton and ${both} play both. How many play neither?`), String(none), [String(tot - f - b), String(tot - f - b + 2 * both), String(none + both)], [L('Hanya bola: ', 'Football only: ') + `${f} − ${both} = ${f - both} ; ${L('hanya badminton', 'badminton only')}: ${b - both}`, `${f - both} + ${both} + ${b - both} = ${f + b - both}`, `${tot} − ${f + b - both} = <b>${none}</b>`], { num: none })); }],
  });

  // ================= 12. PENGENDALIAN DATA =================
  add({ id: 'c12', no: 12, icon: '📊', color: '#f5a524', t: ['Pengendalian Data', 'Data Handling'],
    notes: () => `
      ${table([L('Jenis data', 'Data type'), L('Contoh', 'Example')], [[L('Kategori', 'Categorical'), L('warna, jenama, sukan kegemaran', 'colour, brand, favourite sport')], [L('Numerik diskret', 'Discrete numerical'), L('bilangan adik-beradik (dibilang)', 'number of siblings (counted)')], [L('Numerik selanjar', 'Continuous numerical'), L('tinggi, jisim, masa (diukur)', 'height, mass, time (measured)')]])}
      ${h4('Mewakilkan data', 'Representing data')}
      ${table([L('Perwakilan', 'Representation'), L('Sesuai untuk', 'Best for')], [[L('Carta palang', 'Bar chart'), L('membanding kategori', 'comparing categories')], [L('Carta pai', 'Pie chart'), L('bahagian daripada keseluruhan', 'parts of a whole')], [L('Graf garis', 'Line graph'), L('perubahan mengikut masa', 'change over time')], [L('Plot titik', 'Dot plot'), L('set data kecil', 'small data sets')], [L('Plot batang-dan-daun', 'Stem-and-leaf plot'), L('menyusun data numerik, melihat taburan', 'ordering numeric data, seeing distribution')], [L('Histogram / poligon kekerapan', 'Histogram / frequency polygon'), L('data selanjar berkumpulan', 'grouped continuous data')]])}
      ${V.bars([['Isn', 12], ['Sel', 18], ['Rab', 9], ['Kha', 15], ['Jum', 21]])}
      ${h4('Carta pai', 'Pie chart')}
      ${contoh(L('30 daripada 120 murid memilih bola jaring. Cari sudut sektor.', '30 of 120 pupils chose netball. Find the sector angle.'), ['30/120 × 360°', '= <b>90°</b>'])}
      ${h4('Plot batang-dan-daun', 'Stem-and-leaf plot')}
      ${table([L('Batang', 'Stem'), L('Daun', 'Leaf')], [['2', '3 5 8'], ['3', '0 1 4 4 9'], ['4', '2 6']])}
      ${p('Kunci: 3 | 4 bermaksud 34. Data: 23, 25, 28, 30, 31, 34, 34, 39, 42, 46.', 'Key: 3 | 4 means 34. Data: 23, 25, 28, 30, 31, 34, 34, 39, 42, 46.')}
      ${tip(L('Graf yang mengelirukan: paksi-y tidak bermula dari 0, skala tidak sekata, atau gambar 3D mengubah saiz.', 'Misleading graphs: y-axis not starting at 0, uneven scales, or 3D pictures distorting size.'))}
      ${salah([L('Sudut carta pai mesti berjumlah 360°.', 'Pie chart angles must add up to 360°.'), L('Histogram tiada ruang antara palang (data selanjar).', 'Histograms have no gaps between bars (continuous data).')])}
      ${kbat(L('Carta pai menunjukkan perbelanjaan bulanan. Sektor makanan bersudut 126° mewakili RM840. Cari jumlah perbelanjaan.', 'A pie chart shows monthly spending. The 126° food sector stands for RM840. Find total spending.'), ['126° → RM840', '360° → 840 × 360/126', '= <b>RM2 400</b>'])}
      ${cuba([[L('Sudut sektor bagi 45 daripada 180', 'Sector angle for 45 out of 180'), '90°'], [L('Data selanjar atau diskret: suhu harian?', 'Continuous or discrete: daily temperature?'), L('Selanjar', 'Continuous')]])}
      ${istilah([['data kategori', 'categorical data'], ['data diskret / selanjar', 'discrete / continuous data'], ['jadual kekerapan', 'frequency table'], ['carta pai', 'pie chart'], ['plot batang-dan-daun', 'stem-and-leaf plot'], ['poligon kekerapan', 'frequency polygon']])}`,
    gens: [
      [() => { const days = L(['Isn', 'Sel', 'Rab', 'Kha', 'Jum'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']); const v = days.map(() => R.int(3, 20)); const i = R.int(0, 4), j = (i + R.int(1, 4)) % 5; const t = R.pick(['diff', 'tot']); const ans = t === 'diff' ? Math.abs(v[i] - v[j]) : v.reduce((a, b) => a + b, 0);
        return mcq(V.bars(days.map((d, k) => [d, v[k]])) + (t === 'diff' ? L(`<br>Carta palang menunjukkan bilangan buku dipinjam. Berapakah beza antara ${days[i]} dan ${days[j]}?`, `<br>The bar chart shows books borrowed. What is the difference between ${days[i]} and ${days[j]}?`) : L('<br>Berapakah jumlah buku yang dipinjam dalam 5 hari?', '<br>How many books were borrowed in the 5 days altogether?')), String(ans), near(ans, [1, -1, 2, -2, 5]).filter((x) => x >= 0).map(String), [t === 'diff' ? `${Math.max(v[i], v[j])} − ${Math.min(v[i], v[j])}` : v.join(' + '), `= <b>${ans}</b>`], { num: ans }); }, 2],
      [() => { const tot = R.pick([36, 40, 60, 72, 90, 120, 180, 360]); const parts = [10, 15, 20, 30, 45, 60, 90, 120].filter((a) => (a * tot) % 360 === 0 && a < 360); const ang = R.pick(parts.length ? parts : [90]); const n = (ang * tot) / 360; const rev = R.chance(0.5);
        return rev ? mcq(L(`Dalam satu tinjauan terhadap ${tot} orang, ${n} orang memilih durian. Cari sudut sektor durian dalam carta pai.`, `In a survey of ${tot} people, ${n} chose durian. Find the durian sector angle in a pie chart.`), `${ang}°`, [`${n}°`, `${fmt(Math.round(n / tot * 100))}°`, `${ang + 30}°`], [`${n}/${tot} × 360°`, `= <b>${ang}°</b>`], { num: ang })
          : mcq(L(`Dalam carta pai bagi ${tot} murid, sektor "renang" bersudut ${ang}°. Berapakah murid yang memilih renang?`, `In a pie chart of ${tot} pupils the "swimming" sector is ${ang}°. How many pupils chose swimming?`), String(n), [String(ang), String(Math.round(tot * ang / 100)), String(n + 5)], [`${ang}/360 × ${tot}`, `= <b>${n}</b>`], { num: n }); }, 2],
      [() => { const stems = [R.int(1, 3)]; stems.push(stems[0] + 1, stems[0] + 2); const data = []; stems.forEach((s) => { const k = R.int(2, 4); for (let i = 0; i < k; i++) data.push(s * 10 + R.int(0, 9)); }); data.sort((a, b) => a - b); const t = R.pick(['range', 'max', 'n']);
        const rows = stems.map((s) => [String(s), data.filter((d) => Math.floor(d / 10) === s).map((d) => d % 10).join(' ')]);
        const ans = t === 'range' ? data[data.length - 1] - data[0] : t === 'max' ? data[data.length - 1] : data.length;
        const qs = { range: L('Cari julat data.', 'Find the range.'), max: L('Apakah nilai terbesar?', 'What is the largest value?'), n: L('Berapakah bilangan data?', 'How many data values are there?') };
        return mcq(table([L('Batang', 'Stem'), L('Daun', 'Leaf')], rows) + `<p class="fine">${L('Kunci', 'Key')}: ${stems[0]} | 2 = ${stems[0]}2</p>` + qs[t], String(ans), near(ans, [1, -1, 10, -10, 2]).filter((x) => x >= 0).map(String), [L('Data: ', 'Data: ') + data.join(', '), t === 'range' ? `${data[data.length - 1]} − ${data[0]} = <b>${ans}</b>` : `<b>${ans}</b>`], { num: ans }); }, 1],
    ],
    kbat: [() => { const ang = R.pick([72, 90, 108, 120, 144]), amt = R.int(3, 12) * ang / 6 * 10; const tot = (amt * 360) / ang;
        return K(mcq(L(`Carta pai menunjukkan perbelanjaan sebuah keluarga. Sektor sewa rumah bersudut ${ang}° dan mewakili RM${fmt(amt)}. Berapakah jumlah perbelanjaan keluarga itu?`, `A pie chart shows a family's spending. The rent sector is ${ang}° and stands for RM${fmt(amt)}. What is the total spending?`), `RM${fmt(tot)}`, [`RM${fmt(amt * 360 / 100)}`, `RM${fmt(amt + ang)}`, `RM${fmt(tot / 2)}`], [`${ang}° → RM${fmt(amt)}`, `1° → RM${fmt(amt / ang)}`, `360° → <b>RM${fmt(tot)}</b>`], { num: tot })); }],
  });

  // ================= 13. TEOREM PYTHAGORAS =================
  const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [9, 40, 41], [15, 20, 25]];
  add({ id: 'c13', no: 13, icon: '📏', color: '#e5484d', t: ['Teorem Pythagoras', 'Pythagoras\' Theorem'],
    notes: () => `
      ${p('Dalam segi tiga bersudut tegak, <b>hipotenus</b> ialah sisi terpanjang, bertentangan dengan sudut tegak.', 'In a right-angled triangle the <b>hypotenuse</b> is the longest side, opposite the right angle.')}
      ${V.rightTri('a', 'b', 'c', {})}
      ${rumus([[L('Teorem Pythagoras', 'Pythagoras\' theorem'), 'c² = a² + b²'], [L('Cari sisi pendek', 'Find a shorter side'), 'a² = c² − b²']])}
      ${lab('pythag')}
      ${contoh(L('Cari hipotenus jika dua sisi lain ialah 9 cm dan 12 cm.', 'Find the hypotenuse if the other sides are 9 cm and 12 cm.'), ['c² = 9² + 12² = 81 + 144 = 225', 'c = √225 = <b>15 cm</b>'])}
      ${contoh(L('Hipotenus 26 cm, satu sisi 10 cm. Cari sisi ketiga.', 'Hypotenuse 26 cm, one side 10 cm. Find the third side.'), ['a² = 26² − 10² = 676 − 100 = 576', 'a = <b>24 cm</b>'])}
      ${h4('Akas teorem Pythagoras', 'Converse of Pythagoras\' theorem')}
      ${p('Jika c² = a² + b² (c sisi terpanjang) → segi tiga bersudut tegak. Jika c² &lt; a² + b² → semua sudut tirus; jika c² &gt; a² + b² → ada sudut cakah.', 'If c² = a² + b² (c the longest) → right-angled. If c² &lt; a² + b² → all angles acute; if c² &gt; a² + b² → one obtuse angle.')}
      ${tip(L('Hafal tigaan Pythagoras: (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25) dan gandaannya seperti (6, 8, 10).', 'Memorise Pythagorean triples: (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25) and multiples like (6, 8, 10).'))}
      ${salah([L('Menambah kuasa dua apabila mencari sisi pendek — mesti <b>tolak</b>.', 'Adding squares when finding a shorter side — you must <b>subtract</b>.'), L('Lupa mencari punca kuasa dua di langkah akhir.', 'Forgetting the square root at the end.')])}
      ${kbat(L('Sebuah tangga 5 m disandarkan pada dinding. Kaki tangga 1.4 m dari dinding. Jika kaki tangga ditarik 1.6 m lagi menjauhi dinding, berapa jauh hujung atas tangga turun?', 'A 5 m ladder leans on a wall with its foot 1.4 m from the wall. The foot slides 1.6 m further away. How far does the top slide down?'), [L('Asal: tinggi = √(25 − 1.96) = √23.04 = 4.8 m', 'Before: height = √(25 − 1.96) = √23.04 = 4.8 m'), L('Baharu: kaki = 3 m → tinggi = √(25 − 9) = 4 m', 'After: foot = 3 m → height = √(25 − 9) = 4 m'), '4.8 − 4 = <b>0.8 m</b>'])}
      ${cuba([[L('Hipotenus bagi 8 cm dan 15 cm', 'Hypotenuse for 8 cm and 15 cm'), '17 cm'], [L('Adakah 7, 9, 12 segi tiga bersudut tegak?', 'Is 7, 9, 12 right-angled?'), L('Tidak: 144 ≠ 49 + 81 = 130', 'No: 144 ≠ 49 + 81 = 130')]])}
      ${istilah([['hipotenus', 'hypotenuse'], ['teorem Pythagoras', "Pythagoras' theorem"], ['akas', 'converse'], ['segi tiga bersudut tegak', 'right-angled triangle']])}`,
    gens: [
      [() => { const [a, b, c] = R.pick(triples); const k = R.pick([1, 1, 2]); const A = a * k, B = b * k, C = c * k; const t = R.int(0, 2);
        if (t === 0) return mcq(V.rightTri(`${A} cm`, `${B} cm`, 'x') + L('<br>Cari nilai x.', '<br>Find x.'), `${C} cm`, [`${A + B} cm`, `${C + k} cm`, `${fmt(Math.round(Math.sqrt(B * B - A * A) * 100) / 100)} cm`], [`x² = ${A}² + ${B}² = ${A * A} + ${B * B} = ${C * C}`, `x = √${C * C} = <b>${C} cm</b>`], { num: C });
        return mcq(V.rightTri(t === 1 ? 'x' : `${A} cm`, t === 1 ? `${B} cm` : 'x', `${C} cm`) + L('<br>Cari nilai x.', '<br>Find x.'), `${t === 1 ? A : B} cm`, [`${fmt(Math.round(Math.sqrt(C * C + (t === 1 ? B : A) ** 2) * 100) / 100)} cm`, `${C - (t === 1 ? B : A)} cm`, `${(t === 1 ? A : B) + 1} cm`], [`x² = ${C}² − ${t === 1 ? B : A}² = ${C * C} − ${(t === 1 ? B : A) ** 2} = ${(t === 1 ? A : B) ** 2}`, `x = <b>${t === 1 ? A : B} cm</b>`], { num: t === 1 ? A : B }); }, 3],
      [() => { const isR = R.chance(0.5); let a, b, c; if (isR) [a, b, c] = R.pick(triples); else { a = R.int(4, 12); b = R.int(a, 15); c = Math.round(Math.sqrt(a * a + b * b)) + R.pick([1, -1]); if (c * c === a * a + b * b) c++; }
        const yes = c * c === a * a + b * b;
        return mcq(L(`Sebuah segi tiga mempunyai sisi ${a} cm, ${b} cm dan ${c} cm. Adakah segi tiga ini bersudut tegak?`, `A triangle has sides ${a} cm, ${b} cm and ${c} cm. Is it right-angled?`), yes ? L('Ya', 'Yes') : L('Tidak', 'No'), [yes ? L('Tidak', 'No') : L('Ya', 'Yes'), L('Tidak dapat ditentukan', 'Cannot be determined'), L('Hanya jika sisi sama', 'Only if two sides are equal')], [`${c}² = ${c * c}`, `${a}² + ${b}² = ${a * a + b * b}`, yes ? L('Sama → <b>Ya</b>, bersudut tegak', 'Equal → <b>Yes</b>, right-angled') : L('Tidak sama → <b>Tidak</b>', 'Not equal → <b>No</b>')], OBJ); }, 1],
    ],
    kbat: [() => { const [a, b, c] = R.pick([[6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17]]); const A = nm();
        return K(mcq(L(`${A} berjalan ${a} km ke utara, kemudian ${b} km ke timur. Berapakah jarak terdekat dari tempat mula?`, `${A} walks ${a} km north, then ${b} km east. How far is she from the start in a straight line?`), `${c} km`, [`${a + b} km`, `${b - a} km`, `${c + 1} km`], [L('Laluan membentuk segi tiga bersudut tegak', 'The path forms a right-angled triangle'), `d² = ${a}² + ${b}² = ${a * a + b * b}`, `d = <b>${c} km</b>`], { num: c })); }],
  });
})();

/* Kurikulum Matematik KSSR (Semakan 2017) Tahun 1–6 — dwibahasa (BM / English).
   Struktur bab mengikut buku teks; nota + penjana soalan.
   gens: [namaPenjana, konfigurasi, pemberat] — penjana bermula "kbat" ialah soalan KBAT. */
(function () {
  const { fmt } = window.ENGINE;
  const L = (a, b) => window.L(a, b);
  const V = () => window.V;
  const box = (cls, title, html) => `<div class="nbox ${cls}"><div class="nbox-t">${title}</div>${html}</div>`;
  const tip = (h) => box('tip', L('💡 Tip', '💡 Tip'), h);
  const ingat = (h) => box('ingat', L('📌 Ingat!', '📌 Remember!'), h);
  const salah = (items) => box('salah', L('⚠️ Kesilapan lazim', '⚠️ Common mistakes'), `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`);
  const contoh = (q, steps) => box('contoh', L('✏️ Contoh', '✏️ Example'), `<div class="cq">${q}</div><ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`);
  const kbat = (q, steps) => box('kbatbox', L('🧠 Contoh KBAT', '🧠 HOTS example'), `<div class="cq">${q}</div><ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>`);
  const cuba = (items) => box('cuba', L('🎯 Cuba sendiri', '🎯 Try it yourself'), `<ol>${items.map(([q, a]) => `<li>${q} <details><summary>${L('Jawapan', 'Answer')}</summary>${a}</details></li>`).join('')}</ol>`);
  const istilah = (rows) => `<details class="glossary" open><summary>📖 ${L('Istilah (BM ↔ English)', 'Key terms (English ↔ BM)')}</summary><table class="ntable"><tr><th>Bahasa Melayu</th><th>English</th></tr>${rows.map(([m, e]) => `<tr><td>${m}</td><td>${e}</td></tr>`).join('')}</table></details>`;
  const table = (head, rows) => `<table class="ntable"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const placeNames = () => L(['sa', 'puluh', 'ratus', 'ribu', 'puluh ribu', 'ratus ribu', 'juta'], ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions']);
  const placeTable = (n) => { const s = String(n), names = placeNames(); const cols = s.split('').map((d, i) => [names[s.length - 1 - i], d]); return table(cols.map((c) => c[0]), [cols.map((c) => `<b>${c[1]}</b>`)]); };
  const h4 = (ms, en) => `<h4>${L(ms, en)}</h4>`;
  const p = (ms, en) => `<p>${L(ms, en)}</p>`;

  // ---------- NOMBOR / NUMBERS ----------
  const notaNombor = (max, lvl) => {
    const sample = max >= 1000000 ? 375248 : max >= 100000 ? 47253 : max >= 10000 ? 4725 : max >= 1000 ? 472 : 47;
    const ss = String(sample), i7 = ss.indexOf('7'), k = ss.length - 1 - i7, P = placeNames();
    return `
    ${p(`Kita belajar nombor bulat hingga <b>${fmt(max)}</b>. Setiap digit mempunyai <b>nilai tempat</b> (kedudukannya) dan <b>nilai digit</b> (nilai sebenar).`, `We learn whole numbers up to <b>${fmt(max)}</b>. Every digit has a <b>place value</b> (its position) and a <b>digit value</b> (what it is worth).`)}
    ${placeTable(sample)}
    ${contoh(L(`Apakah nilai digit 7 dalam ${fmt(sample)}?`, `What is the value of the digit 7 in ${fmt(sample)}?`), [L(`Digit 7 di tempat <b>${P[k]}</b>.`, `The 7 is in the <b>${P[k]}</b> place.`), L(`Nilai digit = 7 × ${fmt(10 ** k)} = <b>${fmt(7 * 10 ** k)}</b>`, `Digit value = 7 × ${fmt(10 ** k)} = <b>${fmt(7 * 10 ** k)}</b>`)])}
    ${h4('Menyebut & menulis nombor', 'Reading & writing numbers')}
    ${p(`${fmt(sample)} dibaca <i>${window.ENGINE.words(sample)}</i>. Tulis nombor besar dengan <b>ruang</b> setiap tiga digit dari kanan: 47 253, bukan 47253.`, `${fmt(sample)} is read <i>${window.ENGINE.words(sample)}</i>. Write big numbers with a <b>space</b> every three digits from the right: 47 253, not 47253.`)}
    ${h4('Cerakin nombor', 'Partitioning numbers')}
    ${p(`${fmt(sample)} = ${ss.split('').map((d, i) => fmt(+d * 10 ** (ss.length - 1 - i))).filter((x) => x !== '0').join(' + ')}`, `${fmt(sample)} = ${ss.split('').map((d, i) => fmt(+d * 10 ** (ss.length - 1 - i))).filter((x) => x !== '0').join(' + ')}`)}
    ${h4('Membanding & menyusun', 'Comparing & ordering')}
    ${p('1) Bandingkan <b>bilangan digit</b> — lebih banyak digit, lebih besar. 2) Jika sama, bandingkan digit dari <b>kiri</b>.', '1) Compare the <b>number of digits</b> — more digits means bigger. 2) If equal, compare digits from the <b>left</b>.')}
    ${contoh(L('Susun menaik: 4 520, 4 205, 4 502', 'Order from smallest: 4 520, 4 205, 4 502'), [L('Semua 4 digit, ribu sama (4).', 'All have 4 digits; thousands are the same (4).'), L('Ratus: 5, 2, 5 → 4 205 paling kecil.', 'Hundreds: 5, 2, 5 → 4 205 is smallest.'), L('Puluh: 0 &lt; 2, jadi 4 502 &lt; 4 520.', 'Tens: 0 &lt; 2, so 4 502 &lt; 4 520.'), '<b>4 205, 4 502, 4 520</b>'])}
    ${max >= 1000 ? `${h4('Membundar', 'Rounding off')}${p('Lihat digit di sebelah <b>kanan</b> tempat yang hendak dibundarkan: <b>0–4</b> → kekal, <b>5–9</b> → tambah 1. Semua digit di kanan menjadi 0.', 'Look at the digit to the <b>right</b> of the rounding place: <b>0–4</b> → stays, <b>5–9</b> → add 1. All digits to the right become 0.')}${contoh(L('Bundarkan 4 725 kepada ratus terdekat.', 'Round 4 725 to the nearest hundred.'), [L('Digit ratus = 7. Digit di kanannya = <b>2</b>.', 'Hundreds digit = 7. The digit to its right = <b>2</b>.'), L('2 &lt; 5 → kekalkan 7.', '2 &lt; 5 → keep 7.'), '<b>4 700</b>'])}` : ''}
    ${h4('Pola nombor', 'Number patterns')}
    ${p('Cari <b>beza tetap</b> antara nombor berturutan. Pola menaik → tambah; pola menurun → tolak.', 'Find the <b>constant difference</b> between neighbouring numbers. Going up → add; going down → subtract.')}
    ${V().numberLine(0, max >= 1000 ? 100 : 10, 8, { 5: '?' })}
    ${lvl >= 5 ? `${h4('Nombor perdana', 'Prime numbers')}${p('Nombor perdana hanya boleh dibahagi tepat dengan <b>1</b> dan <b>dirinya sendiri</b>: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47 ...', 'A prime number can only be divided exactly by <b>1</b> and <b>itself</b>: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47 ...')}${ingat(L('1 <b>bukan</b> nombor perdana. 2 ialah satu-satunya nombor perdana genap.', '1 is <b>not</b> prime. 2 is the only even prime number.'))}` : ''}
    ${lvl >= 6 ? `${h4('Faktor & gandaan', 'Factors & multiples')}${table([L('Istilah', 'Term'), L('Contoh', 'Example')], [[L('Faktor 12', 'Factors of 12'), '1, 2, 3, 4, 6, 12'], [L('Gandaan 4', 'Multiples of 4'), '4, 8, 12, 16, 20, ...'], [L('FSTB 12 dan 18', 'HCF of 12 and 18'), '6'], [L('GSTK 4 dan 6', 'LCM of 4 and 6'), '12']])}` : ''}
    ${salah([L('Terlupa nilai tempat <b>0</b>: 4 025 bukan 425.', 'Forgetting a <b>0</b> placeholder: 4 025 is not 425.'), L('Membundar dengan melihat digit yang salah — lihat digit di <b>kanan</b> tempat itu.', 'Rounding by looking at the wrong digit — look at the digit to the <b>right</b>.')])}
    ${cuba([[L(`Nilai digit 5 dalam ${fmt(max >= 10000 ? 35210 : 352)}?`, `Value of the 5 in ${fmt(max >= 10000 ? 35210 : 352)}?`), max >= 10000 ? '5 000' : '50'], [L('Nombor seterusnya: 20, 25, 30, __', 'Next number: 20, 25, 30, __'), '35'], [L(`Tulis dalam angka: ${window.ENGINE.words(max >= 1000 ? 608 : 64)}`, `Write in numerals: ${window.ENGINE.words(max >= 1000 ? 608 : 64)}`), max >= 1000 ? '608' : '64']])}
    ${istilah([['nilai tempat', 'place value'], ['nilai digit', 'digit value'], ['sa / puluh / ratus / ribu', 'ones / tens / hundreds / thousands'], ['menaik / menurun', 'ascending / descending'], ['membundar', 'round off'], ['pola nombor', 'number pattern'], ...(lvl >= 5 ? [['nombor perdana', 'prime number'], ['faktor / gandaan', 'factor / multiple']] : [])])}`;
  };

  // ---------- OPERASI / OPERATIONS ----------
  const notaTambahTolak = (max) => `
    ${h4('Tambah (+)', 'Addition (+)')}
    ${p('Perkataan kunci: <i>jumlah, semua, tambah, campur, lagi, kesemuanya</i>.', 'Key words: <i>total, altogether, add, plus, more, sum</i>.')}
    ${contoh(max > 100 ? '1 456 + 2 378 = ?' : '37 + 25 = ?', max > 100 ? [L('Susun lazim mengikut nilai tempat.', 'Write in columns by place value.'), L('Sa: 6 + 8 = 14 → tulis 4, kumpul semula 1 ke puluh.', 'Ones: 6 + 8 = 14 → write 4, regroup 1 ten.'), L('Puluh: 5 + 7 + 1 = 13 → tulis 3, kumpul semula 1.', 'Tens: 5 + 7 + 1 = 13 → write 3, regroup 1.'), L('Ratus: 4 + 3 + 1 = 8 ; Ribu: 1 + 2 = 3', 'Hundreds: 4 + 3 + 1 = 8 ; Thousands: 1 + 2 = 3'), '<b>3 834</b>'] : [L('Sa: 7 + 5 = 12 → tulis 2, kumpul semula 1 puluh.', 'Ones: 7 + 5 = 12 → write 2, regroup 1 ten.'), L('Puluh: 3 + 2 + 1 = 6', 'Tens: 3 + 2 + 1 = 6'), '<b>62</b>'])}
    ${h4('Tolak (−)', 'Subtraction (−)')}
    ${p('Perkataan kunci: <i>baki, tinggal, beza, kurang, beri, hilang</i>.', 'Key words: <i>left, remain, difference, less, give away, lost</i>.')}
    ${contoh(max > 100 ? '5 302 − 1 748 = ?' : '52 − 27 = ?', max > 100 ? [L('Sa: 2 &lt; 8 → cerakin dari ratus (puluh ialah 0).', 'Ones: 2 &lt; 8 → regroup from the hundreds (tens is 0).'), '12 − 8 = 4 ; 9 − 4 = 5', L('Ratus: 2 &lt; 7 → cerakin dari ribu: 12 − 7 = 5 ; 4 − 1 = 3', 'Hundreds: 2 &lt; 7 → regroup from thousands: 12 − 7 = 5 ; 4 − 1 = 3'), '<b>3 554</b>', L('Semak: 3 554 + 1 748 = 5 302 ✔', 'Check: 3 554 + 1 748 = 5 302 ✔')] : [L('Sa: 2 &lt; 7 → cerakin 1 puluh: 12 − 7 = 5', 'Ones: 2 &lt; 7 → regroup 1 ten: 12 − 7 = 5'), L('Puluh: 4 − 2 = 2', 'Tens: 4 − 2 = 2'), '<b>25</b>'])}
    ${h4('Strategi mental', 'Mental strategies')}
    ${table([L('Strategi', 'Strategy'), L('Contoh', 'Example')], [[L('Buat 10', 'Make 10'), '8 + 5 = 8 + 2 + 3 = 13'], [L('Gandaan dua', 'Doubles'), '6 + 7 = 6 + 6 + 1 = 13'], [L('Bundarkan & laraskan', 'Round & adjust'), '45 + 29 = 45 + 30 − 1 = 74'], [L('Kira ke atas', 'Count on'), '100 − 96: 96 → 100 = 4']])}
    ${tip(L('Semak jawapan tolak dengan operasi songsang: <b>jawapan + nombor ditolak = nombor asal</b>.', 'Check a subtraction with the inverse: <b>answer + number taken away = starting number</b>.'))}
    ${salah([L('Lupa kumpul semula (bawa) 1 ke tempat seterusnya.', 'Forgetting to carry the 1 to the next column.'), L('Menolak digit kecil daripada digit besar tanpa mengira kedudukan (cth 52 − 27: 7 − 2 = 5 ✗).', 'Taking the smaller digit from the bigger one regardless of position (e.g. 52 − 27: 7 − 2 = 5 ✗).')])}
    ${cuba([[max > 100 ? '2 345 + 1 678' : '46 + 38', max > 100 ? '4 023' : '84'], [max > 100 ? '6 000 − 2 450' : '70 − 26', max > 100 ? '3 550' : '44'], [L('Ali ada 45 guli dan dapat 18 lagi. Berapa semua?', 'Ali has 45 marbles and gets 18 more. How many altogether?'), '63']])}
    ${istilah([['tambah / jumlah', 'add / total, sum'], ['tolak / beza / baki', 'subtract / difference / remainder'], ['kumpul semula', 'regroup (carry)'], ['cerakin', 'regroup (borrow)'], ['bentuk lazim', 'column method']])}`;

  const notaDarabBahagi = (tables, lvl) => `
    ${h4('Darab (×) — penambahan berulang', 'Multiplication (×) — repeated addition')}
    ${p('3 × 4 bermaksud 3 kumpulan 4: 4 + 4 + 4 = 12.', '3 × 4 means 3 groups of 4: 4 + 4 + 4 = 12.')}
    ${table(['×', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], tables.map((t) => [`<b>${t}</b>`, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => t * k)]))}
    ${tip(L('Sifir 9: digit jawapan sentiasa tambah jadi 9 (18 → 1+8, 27 → 2+7). Sifir 5 berakhir dengan 0 atau 5.', '9 times table: the answer digits always add to 9 (18 → 1+8, 27 → 2+7). The 5 times table ends in 0 or 5.'))}
    ${h4('Bahagi (÷) — kongsi sama banyak', 'Division (÷) — sharing equally')}
    ${p('12 ÷ 3 = 4 kerana 3 × 4 = 12. Bahagi ialah <b>songsangan</b> darab.', '12 ÷ 3 = 4 because 3 × 4 = 12. Division is the <b>inverse</b> of multiplication.')}
    ${contoh(L('24 biji guli dikongsi sama banyak oleh 4 orang. Berapa seorang?', '24 marbles are shared equally by 4 children. How many each?'), [L('Ayat matematik: 24 ÷ 4', 'Number sentence: 24 ÷ 4'), L('Fikir sifir 4: 4 × <b>6</b> = 24', 'Think of the 4 times table: 4 × <b>6</b> = 24'), L('<b>6 biji</b> seorang', '<b>6</b> each')])}
    ${lvl >= 3 ? contoh(L('29 ÷ 4 = ?', '29 ÷ 4 = ?'), [L('4 × 7 = 28 (paling hampir tanpa melebihi 29)', '4 × 7 = 28 (closest without going over 29)'), L('Baki: 29 − 28 = 1', 'Remainder: 29 − 28 = 1'), L('<b>7 baki 1</b>', '<b>7 remainder 1</b>')]) : ''}
    ${lvl >= 4 ? contoh('245 × 6 = ?', [L('Sa: 5 × 6 = 30 → tulis 0, bawa 3', 'Ones: 5 × 6 = 30 → write 0, carry 3'), L('Puluh: 4 × 6 + 3 = 27 → tulis 7, bawa 2', 'Tens: 4 × 6 + 3 = 27 → write 7, carry 2'), L('Ratus: 2 × 6 + 2 = 14', 'Hundreds: 2 × 6 + 2 = 14'), '<b>1 470</b>']) : ''}
    ${ingat(L('Sebarang nombor × 0 = 0 ; × 1 = nombor itu sendiri ; × 10 = tambah satu sifar.', 'Any number × 0 = 0 ; × 1 = the same number ; × 10 = add a zero.'))}
    ${salah([L('Mengelirukan 6 × 8 = 48 dengan 6 × 9 = 54 — hafal sifir setiap hari!', 'Mixing up 6 × 8 = 48 and 6 × 9 = 54 — practise tables daily!'), L('Baki lebih besar daripada pembahagi (cth 29 ÷ 4 = 6 baki 5 ✗).', 'A remainder bigger than the divisor (e.g. 29 ÷ 4 = 6 r 5 ✗).')])}
    ${cuba([['7 × 8', '56'], ['63 ÷ 9', '7'], [L('5 kotak, setiap satu 6 pensel. Jumlah?', '5 boxes with 6 pencils each. Total?'), '30']])}
    ${istilah([['darab / hasil darab', 'multiply / product'], ['bahagi / hasil bahagi', 'divide / quotient'], ['baki', 'remainder'], ['sifir', 'times table'], ['kumpulan', 'group']])}`;

  const notaBergabung = () => `
    ${h4('Operasi bergabung', 'Mixed operations')}
    ${ingat(L('Susunan: (1) <b>kurungan</b> ( ) → (2) <b>darab / bahagi</b> dari kiri → (3) <b>tambah / tolak</b> dari kiri.', 'Order: (1) <b>brackets</b> ( ) → (2) <b>× and ÷</b> from the left → (3) <b>+ and −</b> from the left.'))}
    ${contoh('45 + 6 × 3 = ?', [L('Darab dahulu: 6 × 3 = 18', 'Multiply first: 6 × 3 = 18'), '45 + 18 = <b>63</b>', L('❌ Bukan (45 + 6) × 3 = 153', '❌ Not (45 + 6) × 3 = 153')])}
    ${contoh('(12 + 8) ÷ 4 = ?', [L('Kurungan dahulu: 12 + 8 = 20', 'Brackets first: 12 + 8 = 20'), '20 ÷ 4 = <b>5</b>'])}
    ${cuba([['20 − 3 × 4', '8'], ['(9 + 6) × 2', '30'], ['48 ÷ 6 + 7', '15']])}`;

  // ---------- PECAHAN / FRACTIONS ----------
  const notaPecahan = (lvl) => `
    ${p('Pecahan mewakili <b>bahagian daripada satu keseluruhan</b> yang dibahagi <b>sama besar</b>.', 'A fraction shows <b>part of a whole</b> that has been split into <b>equal parts</b>.')}
    <div class="nvis">${V().pie(1, 2)}${V().pie(1, 4, '#4c9aff')}${V().pie(3, 4, '#36b37e')}${lvl >= 2 ? V().pie(2, 3, '#ffab00') : ''}</div>
    <p class="cap">${L('1/2 (satu perdua) · 1/4 (satu perempat) · 3/4 (tiga perempat)', '1/2 (one half) · 1/4 (one quarter) · 3/4 (three quarters)')}${lvl >= 2 ? L(' · 2/3 (dua pertiga)', ' · 2/3 (two thirds)') : ''}</p>
    ${table([L('Bahagian', 'Part'), L('Maksud', 'Meaning')], [[L('Pengangka (atas)', 'Numerator (top)'), L('bilangan bahagian yang diambil / berwarna', 'how many parts are taken / shaded')], [L('Penyebut (bawah)', 'Denominator (bottom)'), L('jumlah bahagian sama besar', 'how many equal parts in the whole')]])}
    ${lvl >= 2 ? `${h4('Pecahan setara', 'Equivalent fractions')}${p('Darab atau bahagi pengangka <b>dan</b> penyebut dengan nombor yang sama.', 'Multiply or divide the numerator <b>and</b> the denominator by the same number.')}<div class="nvis">${V().fracBar(1, 2)}${V().fracBar(2, 4, '#36b37e')}${V().fracBar(4, 8, '#ff7a59')}</div><p class="cap">1/2 = 2/4 = 4/8</p>${contoh('1/2 = ?/8', ['2 × 4 = 8', '1 × 4 = 4', '<b>4/8</b>'])}${h4('Membanding pecahan', 'Comparing fractions')}${p('Penyebut sama → bandingkan pengangka (3/5 &gt; 2/5). Pengangka sama (1) → penyebut lebih kecil lebih besar (1/3 &gt; 1/4).', 'Same denominator → compare numerators (3/5 &gt; 2/5). Same numerator (1) → the smaller denominator is bigger (1/3 &gt; 1/4).')}` : ''}
    ${lvl >= 3 ? `${h4('Tambah & tolak pecahan', 'Adding & subtracting fractions')}${p('Penyebut mesti <b>sama</b> dahulu. Tambah/tolak pengangka sahaja, kemudian permudahkan.', 'Make the denominators <b>the same</b> first. Add/subtract the numerators only, then simplify.')}${contoh('1/3 + 1/6 = ?', [L('Samakan penyebut: 1/3 = 2/6', 'Same denominator: 1/3 = 2/6'), '2/6 + 1/6 = 3/6', L('Permudahkan: <b>1/2</b>', 'Simplify: <b>1/2</b>')])}
      ${h4('Pecahan daripada kuantiti', 'Fraction of a quantity')}${contoh(L('3/4 daripada 20 = ?', '3/4 of 20 = ?'), [L('20 ÷ 4 = 5 (satu bahagian)', '20 ÷ 4 = 5 (one part)'), '5 × 3 = <b>15</b>'])}
      ${h4('Perpuluhan', 'Decimals')}${table([L('Pecahan', 'Fraction'), L('Perpuluhan', 'Decimal'), L('Dibaca', 'Read as')], [['1/10', '0.1', L('satu persepuluh', 'one tenth')], ['23/100', '0.23', L('dua puluh tiga perseratus', 'twenty-three hundredths')], ['7/1000', '0.007', L('tujuh perseribu', 'seven thousandths')]])}
      ${tip(L('Semasa tambah/tolak perpuluhan, pastikan <b>titik perpuluhan sebaris</b>. Isi tempat kosong dengan 0: 3.5 − 1.25 → 3.50 − 1.25.', 'When adding/subtracting decimals, <b>line up the decimal points</b>. Fill gaps with 0: 3.5 − 1.25 → 3.50 − 1.25.'))}
      ${h4('Peratus (%)', 'Percentages (%)')}${p('Peratus bermaksud <b>per seratus</b>: 25% = 25/100 = 0.25 = 1/4.', 'Percent means <b>out of a hundred</b>: 25% = 25/100 = 0.25 = 1/4.')}${table([L('Pecahan', 'Fraction'), L('Perpuluhan', 'Decimal'), L('Peratus', 'Percent')], [['1/2', '0.5', '50%'], ['1/4', '0.25', '25%'], ['3/4', '0.75', '75%'], ['1/5', '0.2', '20%'], ['1/10', '0.1', '10%']])}${contoh(L('20% daripada 150 = ?', '20% of 150 = ?'), ['20/100 × 150', '= 3 000 ÷ 100', '= <b>30</b>'])}` : ''}
    ${lvl >= 5 ? `${h4('Nombor bercampur', 'Mixed numbers')}${contoh('2 1/2 + 1/4 = ?', [L('Tukar: 2 1/2 = 5/2 = 10/4', 'Change: 2 1/2 = 5/2 = 10/4'), '10/4 + 1/4 = 11/4', L('= <b>2 3/4</b>', '= <b>2 3/4</b>')])}` : ''}
    ${salah([L('Menambah penyebut: 1/4 + 1/4 = 2/8 ✗ (betul: 2/4 = 1/2).', 'Adding the denominators: 1/4 + 1/4 = 2/8 ✗ (correct: 2/4 = 1/2).'), L('Bahagian tidak sama besar — itu bukan pecahan yang betul.', 'Parts that are not equal — that is not a true fraction.'), ...(lvl >= 3 ? [L('Titik perpuluhan tidak sebaris semasa menambah.', 'Decimal points not lined up when adding.')] : [])])}
    ${cuba(lvl >= 3 ? [[L('Permudahkan 6/8', 'Simplify 6/8'), '3/4'], [L('2/5 daripada 30', '2/5 of 30'), '12'], [L('Tukar 0.6 kepada peratus', 'Change 0.6 to a percentage'), '60%']] : [[L('Sebiji pizza dipotong 4 sama besar. Ali makan 1. Pecahan?', 'A pizza is cut into 4 equal slices. Ali eats 1. What fraction?'), '1/4'], [L('Separuh juga ditulis sebagai?', 'A half is written as?'), '1/2'], ...(lvl >= 2 ? [['1/3 = ?/6', '2']] : [])])}
    ${istilah([['pecahan', 'fraction'], ['pengangka / penyebut', 'numerator / denominator'], ['pecahan setara', 'equivalent fraction'], ['sebutan terendah', 'simplest form'], ...(lvl >= 3 ? [['perpuluhan', 'decimal'], ['peratus', 'percentage'], ['persepuluh / perseratus', 'tenths / hundredths']] : []), ...(lvl >= 5 ? [['nombor bercampur', 'mixed number'], ['pecahan tak wajar', 'improper fraction']] : [])])}`;

  // ---------- WANG / MONEY ----------
  const notaWang = (lvl) => `
    ${p('Mata wang Malaysia ialah <b>Ringgit Malaysia (RM)</b> dan <b>sen</b>. <b>RM1 = 100 sen</b>.', 'Malaysian money is the <b>Ringgit Malaysia (RM)</b> and <b>sen</b>. <b>RM1 = 100 sen</b>.')}
    ${V().coins([5, 10, 20, 50, 'RM1', 'RM5', 'RM10'])}
    ${table([L('Syiling', 'Coins'), L('Wang kertas', 'Notes')], [['5 sen, 10 sen, 20 sen, 50 sen', 'RM1, RM5, RM10, RM20, RM50, RM100']])}
    ${contoh('RM4.50 + RM2.75 = ?', [L('Susun titik perpuluhan sebaris.', 'Line up the decimal points.'), L('Sen: 50 + 75 = 125 sen = RM1.25', 'Sen: 50 + 75 = 125 sen = RM1.25'), L('Ringgit: 4 + 2 + 1 = 7', 'Ringgit: 4 + 2 + 1 = 7'), '<b>RM7.25</b>'])}
    ${contoh(L('Beli buku RM6.80, bayar RM10. Baki?', 'A book costs RM6.80. You pay RM10. Change?'), [L('Baki = RM10.00 − RM6.80', 'Change = RM10.00 − RM6.80'), '= <b>RM3.20</b>', L('Kira ke atas: RM6.80 → RM7 (20 sen) → RM10 (RM3) = RM3.20', 'Count up: RM6.80 → RM7 (20 sen) → RM10 (RM3) = RM3.20')])}
    ${lvl >= 3 ? contoh(L('3 buah buku berharga RM4.50 sebuah. Jumlah?', '3 books cost RM4.50 each. Total?'), ['RM4.50 × 3', '= <b>RM13.50</b>']) : ''}
    ${lvl >= 5 ? `${h4('Kewangan', 'Financial literacy')}${table([L('Istilah', 'Term'), 'Formula'], [[L('Untung', 'Profit'), L('harga jual − harga kos', 'selling price − cost price')], [L('Rugi', 'Loss'), L('harga kos − harga jual', 'cost price − selling price')], [L('Diskaun', 'Discount'), L('peratus diskaun × harga asal', 'discount % × original price')], [L('Faedah mudah', 'Simple interest'), L('prinsipal × kadar × tempoh', 'principal × rate × time')], [L('Cukai', 'Tax'), L('peratus cukai × harga', 'tax % × price')]])}${contoh(L('Harga RM80, diskaun 25%. Harga baharu?', 'Price RM80, 25% discount. New price?'), [L('Diskaun = 25/100 × 80 = RM20', 'Discount = 25/100 × 80 = RM20'), 'RM80 − RM20 = <b>RM60</b>'])}${tip(L('Simpan dahulu, belanja kemudian! Bezakan <b>keperluan</b> dan <b>kehendak</b>.', 'Save first, spend later! Know the difference between <b>needs</b> and <b>wants</b>.'))}` : ''}
    ${salah([L('Menulis RM4.5 — tulis dua tempat perpuluhan: <b>RM4.50</b>.', 'Writing RM4.5 — always use two decimal places: <b>RM4.50</b>.'), L('Menulis 1 ringgit 20 sen sebagai RM1.2 atau RM1.02 — yang betul: <b>RM1.20</b>.', 'Writing 1 ringgit 20 sen as RM1.2 or RM1.02 — the correct form is <b>RM1.20</b>.')])}
    ${cuba([['RM2.50 + RM1.80', 'RM4.30'], [L('Bayar RM5 untuk barang RM3.40. Baki?', 'Pay RM5 for something costing RM3.40. Change?'), 'RM1.60'], ['150 sen = RM?', 'RM1.50']])}
    ${istilah([['wang / harga', 'money / price'], ['baki wang', 'change'], ['jumlah harga', 'total cost'], ['syiling / wang kertas', 'coins / notes'], ...(lvl >= 5 ? [['untung / rugi', 'profit / loss'], ['diskaun / cukai', 'discount / tax'], ['faedah / simpanan', 'interest / savings']] : [])])}`;

  // ---------- MASA / TIME ----------
  const notaMasa = (lvl) => `
    <div class="nvis">${V().clock(3, 0)}${V().clock(7, 30)}${lvl >= 2 ? V().clock(10, 15) : ''}${lvl >= 2 ? V().clock(4, 45) : ''}</div>
    <p class="cap">3:00 · 7:30 ${lvl >= 2 ? '· 10:15 · 4:45' : ''}</p>
    ${p('<b style="color:#e4572e">Jarum pendek</b> = jam. <b>Jarum panjang</b> = minit (setiap nombor = 5 minit).', 'The <b style="color:#e4572e">short hand</b> shows hours. The <b>long hand</b> shows minutes (each number = 5 minutes).')}
    ${table([L('Unit', 'Unit'), L('Bersamaan', 'Equals')], [[L('1 minit', '1 minute'), L('60 saat', '60 seconds')], [L('1 jam', '1 hour'), L('60 minit', '60 minutes')], [L('1 hari', '1 day'), L('24 jam', '24 hours')], [L('1 minggu', '1 week'), L('7 hari', '7 days')], [L('1 tahun', '1 year'), L('12 bulan', '12 months')], ...(lvl >= 5 ? [[L('1 dekad', '1 decade'), L('10 tahun', '10 years')], [L('1 abad', '1 century'), L('100 tahun', '100 years')]] : [])])}
    ${lvl >= 2 ? contoh(L('2 jam 15 minit = ? minit', '2 hours 15 minutes = ? minutes'), [L('2 × 60 = 120 minit', '2 × 60 = 120 minutes'), '120 + 15 = <b>135</b>']) : ''}
    ${lvl >= 3 ? contoh(L('Kelas bermula 9:45 pagi, berakhir 11:20 pagi. Tempoh?', 'A lesson starts at 9:45 a.m. and ends at 11:20 a.m. How long?'), [L('9:45 → 10:00 = 15 minit', '9:45 → 10:00 = 15 min'), L('10:00 → 11:00 = 1 jam', '10:00 → 11:00 = 1 hour'), L('11:00 → 11:20 = 20 minit', '11:00 → 11:20 = 20 min'), L('Jumlah = <b>1 jam 35 minit</b>', 'Total = <b>1 hour 35 minutes</b>')]) : ''}
    ${lvl >= 4 ? `${h4('Sistem 24 jam', 'The 24-hour system')}${table([L('Sistem 12 jam', '12-hour'), L('Sistem 24 jam', '24-hour')], [[L('7:05 pagi', '7:05 a.m.'), '0705'], [L('12:30 tengah hari', '12:30 p.m.'), '1230'], [L('3:45 petang', '3:45 p.m.'), '1545'], [L('11:00 malam', '11:00 p.m.'), '2300'], [L('12:00 tengah malam', '12:00 midnight'), '0000']])}${tip(L('Selepas 1:00 petang, <b>tambah 12</b> pada jam.', 'After 1:00 p.m., <b>add 12</b> to the hour.'))}` : ''}
    ${ingat(L('Hari: Isnin, Selasa, Rabu, Khamis, Jumaat, Sabtu, Ahad. Bulan 31 hari: Jan, Mac, Mei, Jul, Ogos, Okt, Dis.', 'Days: Monday to Sunday. Months with 31 days: Jan, Mar, May, Jul, Aug, Oct, Dec.'))}
    ${salah([L('Tertukar jarum jam dan jarum minit.', 'Mixing up the hour hand and the minute hand.'), L('Menganggap 1 jam = 100 minit (1 jam 30 minit ≠ 130 minit; = 90 minit).', 'Thinking 1 hour = 100 minutes (1 h 30 min is 90 min, not 130).')])}
    ${cuba([[L('Jarum panjang di 6, jarum pendek antara 2 dan 3. Waktu?', 'Long hand on 6, short hand between 2 and 3. Time?'), '2:30'], [L('3 minggu = ? hari', '3 weeks = ? days'), '21'], ...(lvl >= 4 ? [[L('4:20 petang dalam sistem 24 jam', '4:20 p.m. in the 24-hour system'), '1620']] : [[L('Bulan selepas Mac?', 'The month after March?'), L('April', 'April')]])])}
    ${istilah([['jam / minit / saat', 'hour / minute / second'], ['jarum pendek / panjang', 'short / long hand'], ['pagi / petang / malam', 'morning (a.m.) / afternoon, evening (p.m.)'], ['tempoh', 'duration'], ['minggu / bulan / tahun', 'week / month / year'], ...(lvl >= 5 ? [['dekad / abad', 'decade / century']] : [])])}`;

  // ---------- UKURAN / MEASUREMENT ----------
  const notaUkuran = (lvl) => `
    ${lvl === 1 ? `${p('Ukur panjang, jisim dan isi padu menggunakan <b>unit bukan piawai</b> (klip kertas, kiub, cawan). Bandingkan: <i>lebih panjang, lebih pendek, sama panjang</i>.', 'Measure length, mass and volume with <b>non-standard units</b> (paper clips, cubes, cups). Compare: <i>longer, shorter, the same length</i>.')}${V().lengthBars([{ label: 'A', len: 6 }, { label: 'B', len: 4 }, { label: 'C', len: 8 }])}<p class="cap">${L('C paling panjang, B paling pendek.', 'C is the longest, B is the shortest.')}</p>${table([L('Ukuran', 'Measure'), L('Perkataan', 'Words')], [[L('Panjang', 'Length'), L('panjang, pendek, tinggi, rendah', 'long, short, tall, low')], [L('Jisim', 'Mass'), L('berat, ringan', 'heavy, light')], [L('Isi padu', 'Volume'), L('penuh, kosong, banyak, sedikit', 'full, empty, more, less')]])}` : ''}
    ${lvl >= 2 ? table([L('Ukuran', 'Measure'), 'Unit', L('Penukaran', 'Conversion')], [[L('Panjang', 'Length'), 'mm, cm, m' + (lvl >= 4 ? ', km' : ''), '1 cm = 10 mm ; 1 m = 100 cm' + (lvl >= 4 ? ' ; 1 km = 1 000 m' : '')], [L('Jisim', 'Mass'), 'g, kg', '1 kg = 1 000 g'], [L('Isi padu cecair', 'Liquid volume'), 'mℓ, ℓ', '1 ℓ = 1 000 mℓ']]) : ''}
    ${lvl >= 2 ? contoh('3 m 45 cm = ? cm', ['3 m = 3 × 100 = 300 cm', '300 + 45 = <b>345 cm</b>']) : ''}
    ${lvl >= 3 ? contoh('2.5 kg = ? g', [L('Unit besar → kecil: <b>darab</b>', 'Big → small unit: <b>multiply</b>'), '2.5 × 1 000 = <b>2 500 g</b>']) : ''}
    ${lvl >= 3 ? contoh('1 750 mℓ = ? ℓ', [L('Unit kecil → besar: <b>bahagi</b>', 'Small → big unit: <b>divide</b>'), '1 750 ÷ 1 000 = <b>1.75 ℓ</b>']) : ''}
    ${lvl >= 2 ? tip(L('Besar → kecil: <b>darab</b>. Kecil → besar: <b>bahagi</b>. Selalu tukar ke unit yang sama sebelum tambah/tolak.', 'Big → small: <b>multiply</b>. Small → big: <b>divide</b>. Always change to the same unit before adding/subtracting.')) : ''}
    ${lvl >= 4 ? h4('Anggaran', 'Estimating') + p('Panjang pensel ≈ 15 cm · tinggi pintu ≈ 2 m · jisim sebiji epal ≈ 150 g · sekotak susu ≈ 1 ℓ.', 'A pencil ≈ 15 cm · a door ≈ 2 m tall · an apple ≈ 150 g · a carton of milk ≈ 1 ℓ.') : ''}
    ${salah([L('Menambah unit berbeza tanpa tukar: 2 kg + 300 g ≠ 302.', 'Adding different units without converting: 2 kg + 300 g ≠ 302.'), L('Mengukur tidak bermula dari 0 pada pembaris.', 'Not starting from 0 on the ruler.')])}
    ${cuba(lvl >= 2 ? [['4 m = ? cm', '400 cm'], ['3 000 g = ? kg', '3 kg'], [L('2 ℓ − 750 mℓ = ? mℓ', '2 ℓ − 750 mℓ = ? mℓ'), '1 250 mℓ']] : [[L('Pensel A = 5 klip, pensel B = 7 klip. Mana lebih panjang?', 'Pencil A = 5 clips, pencil B = 7 clips. Which is longer?'), 'B'], [L('Gajah atau kucing — mana lebih berat?', 'An elephant or a cat — which is heavier?'), L('gajah', 'the elephant')]])}
    ${istilah([['panjang / jisim / isi padu', 'length / mass / volume'], ['pembaris', 'ruler'], ['penimbang', 'weighing scale'], ['bikar / silinder penyukat', 'beaker / measuring cylinder'], ['anggaran', 'estimate']])}`;

  // ---------- RUANG / SPACE ----------
  const notaRuang = (lvl) => `
    ${h4('Bentuk 2D', '2D shapes')}
    <div class="nvis">${V().polygon(3)}${V().polygon(4, '#4c9aff')}${V().polygon('rect', '#ffab00')}${V().polygon(0, '#ff5d8f')}${lvl >= 2 ? V().polygon(5, '#6554c0') + V().polygon(6, '#00b8d9') + V().polygon(8, '#8bc34a') : ''}</div>
    <p class="cap">${L('segi tiga · segi empat sama · segi empat tepat · bulatan', 'triangle · square · rectangle · circle')}${lvl >= 2 ? L(' · pentagon · heksagon · oktagon', ' · pentagon · hexagon · octagon') : ''}</p>
    ${table([L('Bentuk', 'Shape'), L('Sisi', 'Sides'), L('Bucu', 'Vertices')], [[L('Segi tiga', 'Triangle'), 3, 3], [L('Segi empat sama', 'Square'), L('4 (semua sama)', '4 (all equal)'), 4], [L('Segi empat tepat', 'Rectangle'), L('4 (bertentangan sama)', '4 (opposite equal)'), 4], ['Pentagon', 5, 5], [L('Heksagon', 'Hexagon'), 6, 6], [L('Bulatan', 'Circle'), L('1 lengkung', '1 curved'), 0]])}
    ${h4('Bentuk 3D', '3D shapes')}
    <div class="nvis">${[['kubus', 'cube'], ['kuboid', 'cuboid'], ['silinder', 'cylinder'], ['kon', 'cone'], ['sfera', 'sphere'], ['piramid', 'pyramid']].map(([s, e]) => `<figure>${V().solid(s)}<figcaption>${L(s, e)}</figcaption></figure>`).join('')}</div>
    ${lvl >= 2 ? table([L('Bentuk', 'Shape'), L('Permukaan', 'Faces'), L('Tepi', 'Edges'), L('Bucu', 'Vertices')], [[L('Kubus', 'Cube'), 6, 12, 8], [L('Kuboid', 'Cuboid'), 6, 12, 8], [L('Piramid tapak segi empat', 'Square pyramid'), 5, 8, 5], [L('Silinder', 'Cylinder'), L('3 (2 rata, 1 melengkung)', '3 (2 flat, 1 curved)'), 2, 0], [L('Kon', 'Cone'), L('2 (1 rata, 1 melengkung)', '2 (1 flat, 1 curved)'), 1, 1], [L('Sfera', 'Sphere'), L('1 melengkung', '1 curved'), 0, 0]]) : ''}
    ${lvl >= 3 ? p('Contoh dalam kehidupan: kotak kasut (kuboid), tin susu (silinder), aiskrim kon (kon), bola (sfera), dadu (kubus).', 'Real-life examples: shoe box (cuboid), milk tin (cylinder), ice-cream cone (cone), ball (sphere), dice (cube).') : ''}
    ${lvl >= 4 ? `${h4('Sudut', 'Angles')}<div class="nvis">${V().angle(45)}${V().angle(90)}${V().angle(135)}</div><p class="cap">${L('tirus (&lt; 90°) · tegak (90°) · cakah (90°–180°)', 'acute (&lt; 90°) · right (90°) · obtuse (90°–180°)')}</p>
      ${h4('Garis selari & serenjang', 'Parallel & perpendicular lines')}${p('Garis <b>selari</b> tidak akan bertemu (seperti landasan kereta api). Garis <b>serenjang</b> bertemu pada sudut tegak (90°).', '<b>Parallel</b> lines never meet (like railway tracks). <b>Perpendicular</b> lines meet at a right angle (90°).')}
      ${h4('Perimeter & luas', 'Perimeter & area')}${table(['', 'Formula'], [[L('Perimeter', 'Perimeter'), L('jumlah panjang semua sisi', 'sum of all side lengths')], [L('Luas segi empat tepat', 'Area of rectangle'), L('panjang × lebar', 'length × width')], [L('Luas segi empat sama', 'Area of square'), L('sisi × sisi', 'side × side')], ...(lvl >= 5 ? [[L('Luas segi tiga', 'Area of triangle'), L('½ × tapak × tinggi', '½ × base × height')], [L('Isi padu kuboid', 'Volume of cuboid'), L('panjang × lebar × tinggi', 'length × width × height')], [L('Isi padu kubus', 'Volume of cube'), L('sisi × sisi × sisi', 'side × side × side')]] : [])])}
      ${V().rectDims(8, 5)}
      ${contoh(L('Segi empat tepat 8 cm × 5 cm. Perimeter dan luas?', 'A rectangle is 8 cm × 5 cm. Perimeter and area?'), ['Perimeter = 8 + 5 + 8 + 5 = <b>26 cm</b>', L('Luas = 8 × 5 = <b>40 cm²</b>', 'Area = 8 × 5 = <b>40 cm²</b>')])}` : ''}
    ${lvl >= 5 ? contoh(L('Isi padu kuboid 6 cm × 4 cm × 3 cm?', 'Volume of a 6 cm × 4 cm × 3 cm cuboid?'), ['6 × 4 × 3', '= <b>72 cm³</b>']) : ''}
    ${lvl >= 6 ? `${h4('Bulatan & sudut poligon', 'Circles & angles in polygons')}${V().circleParts(L('jejari', 'radius'))}${p('Diameter = 2 × jejari. Hasil tambah sudut segi tiga = <b>180°</b>, sisi empat = <b>360°</b>, garis lurus = <b>180°</b>, satu pusingan = <b>360°</b>.', 'Diameter = 2 × radius. Angles in a triangle = <b>180°</b>, in a quadrilateral = <b>360°</b>, on a straight line = <b>180°</b>, round a point = <b>360°</b>.')}` : ''}
    ${salah([L('Tertukar segi empat sama dan segi empat tepat.', 'Mixing up squares and rectangles.'), ...(lvl >= 4 ? [L('Menulis luas dalam cm, bukan cm² (unit persegi).', 'Writing area in cm instead of cm² (square units).'), L('Mengira perimeter dengan mendarab, bukan menambah semua sisi.', 'Finding perimeter by multiplying instead of adding all sides.')] : [])])}
    ${cuba([[L('Berapa sisi heksagon?', 'How many sides does a hexagon have?'), '6'], [L('Bentuk 3D apakah sebiji bola?', 'What 3D shape is a ball?'), L('sfera', 'sphere')], ...(lvl >= 4 ? [[L('Luas segi empat sama bersisi 7 cm?', 'Area of a square with 7 cm sides?'), '49 cm²']] : [])])}
    ${istilah([['sisi / bucu', 'side / vertex'], ['permukaan / tepi', 'face / edge'], ['segi empat sama / tepat', 'square / rectangle'], ...(lvl >= 4 ? [['sudut tirus / tegak / cakah', 'acute / right / obtuse angle'], ['perimeter / luas', 'perimeter / area'], ['selari / serenjang', 'parallel / perpendicular']] : []), ...(lvl >= 5 ? [['isi padu', 'volume']] : []), ...(lvl >= 6 ? [['jejari / diameter', 'radius / diameter']] : [])])}`;

  // ---------- KOORDINAT, NISBAH, KADARAN ----------
  const notaKNK = (lvl) => `
    ${h4('Koordinat', 'Coordinates')}
    ${p('Koordinat ditulis <b>(x, y)</b>: gerak <b>mengufuk</b> (ke kanan) dahulu, kemudian <b>mencancang</b> (ke atas). Titik (0, 0) dipanggil <b>asalan</b>.', 'Coordinates are written <b>(x, y)</b>: move <b>across</b> (right) first, then <b>up</b>. The point (0, 0) is the <b>origin</b>.')}
    ${V().grid([{ l: 'A', x: 2, y: 3 }, { l: 'B', x: 5, y: 1 }], 6)}
    <p class="cap">A (2, 3) · B (5, 1)</p>
    ${tip(L('Ingat: "<b>jalan dulu, baru naik tangga</b>" — x dahulu, kemudian y.', 'Remember: "<b>along the corridor, then up the stairs</b>" — x first, then y.'))}
    ${h4('Nisbah', 'Ratio')}
    ${p('Nisbah membandingkan dua kuantiti: 3 epal dan 5 oren → epal : oren = <b>3 : 5</b>. Susunan penting!', 'A ratio compares two amounts: 3 apples and 5 oranges → apples : oranges = <b>3 : 5</b>. The order matters!')}
    ${lvl >= 4 ? contoh(L('12 lelaki dan 18 perempuan. Nisbah lelaki kepada perempuan dalam bentuk termudah?', '12 boys and 18 girls. Ratio of boys to girls in simplest form?'), ['12 : 18', L('Bahagi dengan FSTB 6', 'Divide by the HCF, 6'), '= <b>2 : 3</b>']) : ''}
    ${h4('Kadaran', 'Proportion')}
    ${contoh(L('3 pen berharga RM6. Harga 7 pen?', '3 pens cost RM6. How much do 7 pens cost?'), [L('Harga 1 pen: RM6 ÷ 3 = RM2 (kaedah unitari)', 'Price of 1 pen: RM6 ÷ 3 = RM2 (unitary method)'), '7 × RM2 = <b>RM14</b>'])}
    ${lvl >= 5 ? kbat(L('Ali dan Bala berkongsi 48 guli dengan nisbah 1 : 3. Berapa guli Bala?', 'Ali and Bala share 48 marbles in the ratio 1 : 3. How many does Bala get?'), [L('Jumlah bahagian = 1 + 3 = 4', 'Total parts = 1 + 3 = 4'), L('1 bahagian = 48 ÷ 4 = 12', '1 part = 48 ÷ 4 = 12'), L('Bala = 3 × 12 = <b>36</b>', 'Bala = 3 × 12 = <b>36</b>')]) : ''}
    ${salah([L('Menulis koordinat terbalik (y, x).', 'Writing coordinates the wrong way round (y, x).'), L('Menukar susunan nisbah: "A kepada B" mesti A dahulu.', 'Swapping the ratio order: "A to B" means A first.')])}
    ${cuba([[L('Koordinat titik yang 4 ke kanan dan 1 ke atas?', 'Coordinates of the point 4 right and 1 up?'), '(4, 1)'], [L('5 kucing, 2 anjing. Nisbah kucing : anjing?', '5 cats, 2 dogs. Ratio of cats : dogs?'), '5 : 2'], [L('2 buku RM8. 5 buku?', '2 books cost RM8. 5 books?'), 'RM20']])}
    ${istilah([['koordinat', 'coordinates'], ['paksi mengufuk / mencancang', 'horizontal / vertical axis'], ['asalan', 'origin'], ['nisbah', 'ratio'], ['kadaran', 'proportion'], ['kaedah unitari', 'unitary method']])}`;

  // ---------- DATA ----------
  const notaData = (lvl) => `
    ${p('Data ialah maklumat yang dikumpul. Kita boleh menyusunnya dalam <b>jadual</b>, kemudian memaparkannya dalam <b>piktograf</b>, <b>carta palang</b>' + (lvl >= 6 ? ' atau <b>carta pai</b>' : '') + '.', 'Data is information we collect. We organise it in a <b>table</b>, then show it as a <b>pictograph</b>, <b>bar chart</b>' + (lvl >= 6 ? ' or <b>pie chart</b>' : '') + '.')}
    ${lvl <= 2 ? `${h4('Piktograf', 'Pictograph')}${p('Data diwakili oleh simbol. Baca <b>kunci</b> untuk tahu nilai setiap simbol.', 'Data is shown with symbols. Read the <b>key</b> to know what each symbol is worth.')}${V().pictograph([{ label: L('Epal', 'Apple'), count: 4 }, { label: L('Pisang', 'Banana'), count: 2 }, { label: 'Durian', count: 5 }], '🍎', 1)}` : ''}
    ${lvl >= 2 ? `${h4('Carta palang', 'Bar chart')}${p('Tinggi palang menunjukkan nilai. Baca pada paksi mencancang. Bandingkan palang untuk mencari paling banyak, paling sedikit dan beza.', 'The height of each bar shows its value. Read it on the vertical axis. Compare bars to find the most, the least and the difference.')}${V().bar(L(['Bola', 'Renang', 'Larian', 'Badminton'], ['Football', 'Swim', 'Run', 'Badminton']), [8, 5, 3, 6], L('Sukan kegemaran', 'Favourite sport'), L('Bil.', 'No.'))}${contoh(L('Berapa lebih murid suka bola berbanding larian?', 'How many more pupils like football than running?'), ['8 − 3 = <b>5</b>'])}` : ''}
    ${lvl >= 5 ? `${h4('Purata, mod, median, julat', 'Mean, mode, median, range')}${table([L('Istilah', 'Term'), L('Maksud', 'Meaning')], [[L('Min (purata)', 'Mean (average)'), L('jumlah semua data ÷ bilangan data', 'sum of all data ÷ number of data')], [L('Mod', 'Mode'), L('nilai paling kerap muncul', 'the most frequent value')], [L('Median', 'Median'), L('nilai di tengah selepas disusun', 'the middle value once sorted')], [L('Julat', 'Range'), L('nilai terbesar − nilai terkecil', 'largest − smallest')]])}${contoh(L('Data: 4, 9, 6, 9, 7. Cari min, mod, median, julat.', 'Data: 4, 9, 6, 9, 7. Find the mean, mode, median and range.'), [L('Min = 35 ÷ 5 = <b>7</b>', 'Mean = 35 ÷ 5 = <b>7</b>'), L('Mod = <b>9</b>', 'Mode = <b>9</b>'), L('Susun: 4, 6, 7, 9, 9 → median = <b>7</b>', 'Sorted: 4, 6, 7, 9, 9 → median = <b>7</b>'), L('Julat = 9 − 4 = <b>5</b>', 'Range = 9 − 4 = <b>5</b>')])}` : ''}
    ${lvl >= 6 ? `${h4('Carta pai & peluang', 'Pie charts & chance')}${V().pieChart([{ label: L('Merah', 'Red'), pct: 50 }, { label: L('Biru', 'Blue'), pct: 25 }, { label: L('Hijau', 'Green'), pct: 25 }])}${p('Bulatan penuh = 100%. Untuk mencari bilangan: peratus × jumlah.', 'A whole circle = 100%. To find a number: percentage × total.')}${p('Peluang sesuatu peristiwa: <b>mustahil</b> · <b>kurang berkemungkinan</b> · <b>sama kemungkinan</b> · <b>lebih berkemungkinan</b> · <b>pasti</b>.', 'The chance of an event: <b>impossible</b> · <b>less likely</b> · <b>equally likely</b> · <b>more likely</b> · <b>certain</b>.')}` : ''}
    ${salah([L('Tidak membaca kunci piktograf (setiap simbol mungkin = 2 atau 5).', 'Ignoring the pictograph key (each symbol may be worth 2 or 5).'), ...(lvl >= 5 ? [L('Mencari median tanpa menyusun data dahulu.', 'Finding the median without sorting the data first.')] : [])])}
    ${cuba(lvl >= 5 ? [[L('Min bagi 3, 5, 7?', 'Mean of 3, 5, 7?'), '5'], [L('Julat bagi 12, 4, 9?', 'Range of 12, 4, 9?'), '8'], [L('Mod bagi 2, 3, 3, 5?', 'Mode of 2, 3, 3, 5?'), '3']] : [[L('Setiap 🍎 = 2. Ada 4 🍎. Berapa?', 'Each 🍎 = 2. There are 4 🍎. How many?'), '8'], [L('Palang A = 6, palang B = 9. Beza?', 'Bar A = 6, bar B = 9. Difference?'), '3']])}
    ${istilah([['data / jadual', 'data / table'], ['piktograf / kunci', 'pictograph / key'], ['carta palang', 'bar chart'], ...(lvl >= 5 ? [['min / mod / median / julat', 'mean / mode / median / range']] : []), ...(lvl >= 6 ? [['carta pai', 'pie chart'], ['peluang', 'chance, probability'], ['pasti / mustahil', 'certain / impossible']] : [])])}`;

  const notaKBAT = (t) => `
    ${p('<b>KBAT</b> (Kemahiran Berfikir Aras Tinggi) melatih murid <b>mengaplikasi, menganalisis, menilai dan mencipta</b>. Soalan KBAT biasanya mempunyai <b>lebih daripada satu langkah</b>.', '<b>HOTS</b> (Higher-Order Thinking Skills) questions train pupils to <b>apply, analyse, evaluate and create</b>. They usually need <b>more than one step</b>.')}
    ${box('tip', L('🧭 Strategi 4 Langkah Polya', '🧭 Polya\'s 4 steps'), L('<ol><li><b>Fahami</b> soalan — garis maklumat penting & apa yang ditanya.</li><li><b>Rancang</b> — pilih strategi.</li><li><b>Laksana</b> — tunjukkan jalan kerja langkah demi langkah.</li><li><b>Semak</b> — adakah jawapan munasabah? Gantikan semula.</li></ol>', '<ol><li><b>Understand</b> — underline the key facts and what is asked.</li><li><b>Plan</b> — choose a strategy.</li><li><b>Do</b> — show your working step by step.</li><li><b>Check</b> — is the answer sensible? Substitute it back.</li></ol>'))}
    ${table([L('Strategi', 'Strategy'), L('Bila digunakan', 'When to use it')], [[L('Lukis gambar / model bar', 'Draw a picture / bar model'), L('perkongsian, pecahan, nisbah', 'sharing, fractions, ratio')], [L('Buat jadual / senarai', 'Make a table / list'), L('nombor misteri, gabungan', 'mystery numbers, combinations')], [L('Cari pola', 'Look for a pattern'), L('susunan berulang', 'repeating arrangements')], [L('Cuba jaya', 'Guess and check'), L('dua syarat sekali gus', 'two conditions at once')], [L('Kerja ke belakang', 'Work backwards'), L('nilai akhir diberi', 'when the final value is given')], [L('Andaian', 'Make an assumption'), L('dua jenis barang, jumlah diberi', 'two kinds of items with a given total')]])}
    ${t <= 2 ? kbat(L('Saya nombor dua digit. Digit puluh saya 3 lebih daripada digit sa. Hasil tambah digit saya ialah 11. Siapakah saya?', 'I am a 2-digit number. My tens digit is 3 more than my ones digit. My digits add up to 11. Who am I?'), [L('Pasangan hasil tambah 11: 29, 38, 47, 56, 65, 74, 83, 92', 'Digit pairs adding to 11: 29, 38, 47, 56, 65, 74, 83, 92'), L('Puluh − sa = 3: 7 − 4 = 3 ✔', 'Tens − ones = 3: 7 − 4 = 3 ✔'), L('Jawapan: <b>74</b>', 'Answer: <b>74</b>')]) : kbat(L('Ali dan Bala berkongsi 48 guli dengan nisbah 1 : 3. Berapa lebih guli Bala?', 'Ali and Bala share 48 marbles in the ratio 1 : 3. How many more does Bala get?'), [L('Jumlah bahagian = 1 + 3 = 4', 'Total parts = 1 + 3 = 4'), L('1 bahagian = 48 ÷ 4 = 12', '1 part = 48 ÷ 4 = 12'), L('Beza = (3 − 1) × 12 = <b>24</b>', 'Difference = (3 − 1) × 12 = <b>24</b>'), L('Semak: Ali 12, Bala 36 → 48 ✔', 'Check: Ali 12, Bala 36 → 48 ✔')])}
    ${kbat(L('Sebuah kedai menjual pensel 3 batang RM2. Aina ada RM10. Berapa batang pensel paling banyak boleh dibeli?', 'A shop sells 3 pencils for RM2. Aina has RM10. What is the greatest number of pencils she can buy?'), [L('RM10 ÷ RM2 = 5 set', 'RM10 ÷ RM2 = 5 sets'), L('5 set × 3 batang = <b>15 batang</b>', '5 sets × 3 pencils = <b>15 pencils</b>')])}
    ${tip(L('Jika soalan panjang, <b>lukis model bar</b> — ia membantu melihat hubungan antara kuantiti.', 'For long questions, <b>draw a bar model</b> — it shows how the amounts are related.'))}
    ${istilah([['KBAT', 'HOTS (higher-order thinking skills)'], ['menganalisis / menilai', 'analyse / evaluate'], ['strategi', 'strategy'], ['model bar', 'bar model'], ['cuba jaya', 'guess and check']])}`;

  // ---------- unit factory ----------
  const U = (id, t, icon, color, notes, gens) => ({ id, icon, color, notes, gens, get title() { return L(t[0], t[1]); } });
  const NUM = (max) => [`Nombor Bulat hingga ${fmt(max)}`, `Whole Numbers up to ${fmt(max)}`];
  const OPS = ['Operasi Asas', 'Basic Operations'], PPP = ['Pecahan, Perpuluhan dan Peratus', 'Fractions, Decimals and Percentages'], TIME = ['Masa dan Waktu', 'Time'], MEAS = ['Ukuran dan Sukatan', 'Measurement'], SPACE = ['Ruang', 'Space'], KNKT = ['Koordinat, Nisbah dan Kadaran', 'Coordinates, Ratio and Proportion'], DATA = ['Pengurusan Data', 'Data Handling'];
  const C = {
    1: { label: 'Tahun 1', units: [
      U('nombor', NUM(100), '🔢', '#ff7a59', () => notaNombor(100, 1), [['nilaiDigit', { max: 100 }, 2], ['sebutNombor', { max: 100 }, 2], ['bandingNombor', { max: 100 }, 2], ['polaNombor', { max: 100, steps: [1, 2, 5, 10] }, 2], ['kbatNombor', { tahun: 1 }, 1]]),
      U('operasi', ['Tambah dan Tolak', 'Addition and Subtraction'], '➕', '#4c9aff', () => notaTambahTolak(100), [['tambah', { max: 100 }, 3], ['tolak', { max: 100 }, 3], ['kbatPola', { tahun: 1 }, 1]]),
      U('pecahan', ['Pecahan', 'Fractions'], '🍕', '#36b37e', () => notaPecahan(1), [['pecahanGambar', { dens: [2, 4] }, 4], ['kbatPecahan', { tahun: 1 }, 1]]),
      U('wang', ['Wang', 'Money'], '💰', '#ffab00', () => notaWang(1), [['wangSyiling', { maxSen: 1000, notes: true }, 3], ['wangOperasi', { max: 10 }, 2], ['kbatWang', { tahun: 1 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(1), [['jamBaca', { step: 30 }, 3], ['hariBulan', {}, 3], ['kbatMasa', { tahun: 1 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(1), [['bandingPanjang', {}, 4], ['kbatUkuran', { tahun: 1 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(1), [['bentuk2D', { basic: true }, 3], ['bentuk3D', { counts: false }, 3], ['kbatRuang', { tahun: 1 }, 1]]),
      U('data', DATA, '📊', '#8bc34a', () => notaData(1), [['piktograf', { per: 1 }, 4], ['kbatData', { tahun: 1 }, 0]]),
    ] },
    2: { label: 'Tahun 2', units: [
      U('nombor', NUM(1000), '🔢', '#ff7a59', () => notaNombor(1000, 2), [['nilaiDigit', { max: 1000 }, 2], ['sebutNombor', { max: 1000 }, 2], ['bandingNombor', { max: 1000 }, 2], ['polaNombor', { max: 1000, steps: [2, 5, 10, 50, 100] }, 2], ['bundar', { max: 1000, places: [10, 100] }, 1], ['kbatNombor', { tahun: 2 }, 1]]),
      U('operasi', OPS, '➕', '#4c9aff', () => notaTambahTolak(1000) + notaDarabBahagi([2, 3, 4, 5, 10], 2), [['tambah', { max: 1000 }, 2], ['tolak', { max: 1000 }, 2], ['darab', { tables: [2, 3, 4, 5, 10] }, 2], ['bahagi', { tables: [2, 3, 4, 5, 10] }, 2], ['kbatPola', { tahun: 2 }, 1]]),
      U('pecahan', ['Pecahan', 'Fractions'], '🍕', '#36b37e', () => notaPecahan(2), [['pecahanGambar', { dens: [2, 3, 4, 5, 6, 8, 10] }, 3], ['pecahanSetara', { dens: [2, 3, 4, 5] }, 2], ['kbatPecahan', { tahun: 2 }, 1]]),
      U('wang', ['Wang hingga RM100', 'Money up to RM100'], '💰', '#ffab00', () => notaWang(2), [['wangSyiling', { maxSen: 2000, notes: true }, 2], ['wangOperasi', { max: 100 }, 3], ['kbatWang', { tahun: 2 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(2), [['jamBaca', { step: 5 }, 3], ['hariBulan', {}, 1], ['tukarMasa', { level: 1 }, 2], ['kbatMasa', { tahun: 2 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(2), [['tukarUnit', { pairs: ['m-cm', 'kg-g', 'l-ml'] }, 3], ['bandingPanjang', {}, 1], ['kbatUkuran', { tahun: 2 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(2), [['bentuk2D', {}, 3], ['bentuk3D', {}, 3], ['kbatRuang', { tahun: 2 }, 1]]),
      U('data', DATA, '📊', '#8bc34a', () => notaData(2), [['piktograf', { per: 2 }, 2], ['cartaPalang', { max: 10 }, 2], ['kbatData', { tahun: 2 }, 1]]),
    ] },
    3: { label: 'Tahun 3', units: [
      U('nombor', NUM(10000), '🔢', '#ff7a59', () => notaNombor(10000, 3), [['nilaiDigit', { max: 10000 }, 2], ['sebutNombor', { max: 10000 }, 2], ['bandingNombor', { max: 10000 }, 1], ['polaNombor', { max: 10000, steps: [10, 50, 100, 500, 1000] }, 1], ['bundar', { max: 10000, places: [10, 100, 1000] }, 2], ['kbatNombor', { tahun: 3 }, 1]]),
      U('operasi', OPS, '➕', '#4c9aff', () => notaTambahTolak(10000) + notaDarabBahagi([6, 7, 8, 9], 3), [['tambah', { max: 10000 }, 2], ['tolak', { max: 10000 }, 2], ['darab', { tables: [2, 3, 4, 5, 6, 7, 8, 9, 10] }, 2], ['bahagi', { tables: [2, 3, 4, 5, 6, 7, 8, 9], baki: true }, 2], ['kbatPola', { tahun: 3 }, 1]]),
      U('pecahan', PPP, '🍕', '#36b37e', () => notaPecahan(3), [['pecahanSetara', { dens: [2, 3, 4, 5, 6, 8, 10] }, 2], ['pecahanOperasi', { dens: [4, 5, 6, 8, 10] }, 2], ['pecahanKuantiti', { dens: [2, 3, 4, 5], kMax: 8 }, 1], ['perpuluhanNilai', { dp: 2 }, 2], ['peratus', { level: 1 }, 1], ['kbatPecahan', { tahun: 3 }, 1]]),
      U('wang', ['Wang hingga RM1 000', 'Money up to RM1 000'], '💰', '#ffab00', () => notaWang(3), [['wangOperasi', { max: 1000 }, 4], ['kbatWang', { tahun: 3 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(3), [['jamBaca', { step: 5 }, 2], ['tukarMasa', { level: 1 }, 2], ['tempoh', { step: 5 }, 2], ['kbatMasa', { tahun: 3 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(3), [['tukarUnit', { pairs: ['m-cm', 'cm-mm', 'kg-g', 'l-ml'], decimal: true }, 3], ['ukuranOperasi', {}, 2], ['kbatUkuran', { tahun: 3 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(3), [['bentuk2D', {}, 2], ['bentuk3D', {}, 2], ['kbatRuang', { tahun: 3 }, 1]]),
      U('knk', KNKT, '📍', '#e4572e', () => notaKNK(3), [['koordinat', { size: 6 }, 3], ['nisbah', {}, 2], ['kadaran', {}, 1], ['kbatNisbah', { tahun: 3 }, 1]]),
      U('data', DATA, '📊', '#8bc34a', () => notaData(3), [['cartaPalang', { max: 20 }, 4], ['kbatData', { tahun: 3 }, 1]]),
    ] },
    4: { label: 'Tahun 4', units: [
      U('nombor', NUM(100000), '🔢', '#ff7a59', () => notaNombor(100000, 4), [['nilaiDigit', { max: 100000 }, 2], ['sebutNombor', { max: 100000 }, 1], ['bandingNombor', { max: 100000 }, 1], ['polaNombor', { max: 100000, steps: [100, 500, 1000, 5000, 10000] }, 1], ['bundar', { max: 100000, places: [10, 100, 1000, 10000] }, 2], ['kbatNombor', { tahun: 4 }, 1]]),
      U('operasi', OPS, '➕', '#4c9aff', () => notaTambahTolak(100000) + notaDarabBahagi([6, 7, 8, 9], 4) + notaBergabung(), [['tambah', { max: 100000, cerita: 0.4 }, 2], ['tolak', { max: 100000, cerita: 0.4 }, 2], ['darab', { aMax: 9999, bMax: 9 }, 2], ['bahagi', { tables: [2, 3, 4, 5, 6, 7, 8, 9], qMax: 999, baki: true }, 2], ['bergabung', { max: 1000 }, 2], ['kbatPola', { tahun: 4 }, 1]]),
      U('pecahan', PPP, '🍕', '#36b37e', () => notaPecahan(4), [['pecahanOperasi', { dens: [2, 3, 4, 5, 6, 8, 10], beza: true }, 2], ['pecahanKuantiti', { dens: [2, 3, 4, 5, 6, 8], kMax: 20 }, 2], ['perpuluhanNilai', { dp: 3 }, 1], ['perpuluhanOperasi', { dp: 2, max: 100 }, 2], ['peratus', { level: 1 }, 2], ['kbatPecahan', { tahun: 4 }, 1]]),
      U('wang', ['Wang hingga RM100 000', 'Money up to RM100 000'], '💰', '#ffab00', () => notaWang(4), [['wangOperasi', { max: 10000 }, 4], ['kbatWang', { tahun: 4 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(4), [['sistem24', {}, 3], ['tempoh', { step: 5 }, 2], ['tukarMasa', { level: 1 }, 1], ['kbatMasa', { tahun: 4 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(4), [['tukarUnit', { pairs: ['m-cm', 'cm-mm', 'km-m', 'kg-g', 'l-ml'], decimal: true }, 3], ['ukuranOperasi', {}, 2], ['kbatUkuran', { tahun: 4 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(4), [['sudut', { level: 1 }, 2], ['perimeterLuas', {}, 3], ['bentuk3D', {}, 1], ['kbatRuang', { tahun: 4 }, 1]]),
      U('knk', KNKT, '📍', '#e4572e', () => notaKNK(4), [['koordinat', { size: 8 }, 2], ['nisbah', { simplify: true }, 2], ['kadaran', {}, 2], ['kbatNisbah', { tahun: 4 }, 1]]),
      U('data', DATA, '📊', '#8bc34a', () => notaData(4), [['cartaPalang', { max: 50 }, 4], ['kbatData', { tahun: 4 }, 1]]),
    ] },
    5: { label: 'Tahun 5', units: [
      U('nombor', NUM(1000000), '🔢', '#ff7a59', () => notaNombor(1000000, 5), [['nilaiDigit', { max: 1000000 }, 2], ['sebutNombor', { max: 1000000 }, 1], ['bundar', { max: 1000000, places: [100, 1000, 10000, 100000] }, 2], ['perdana', { max: 50 }, 2], ['kbatNombor', { tahun: 5 }, 1]]),
      U('operasi', OPS, '➕', '#4c9aff', () => notaDarabBahagi([6, 7, 8, 9], 5) + notaBergabung(), [['tambah', { max: 1000000, cerita: 0.4 }, 1], ['tolak', { max: 1000000, cerita: 0.4 }, 1], ['darab', { aMax: 99999, bMax: 99 }, 2], ['bahagi', { tables: [6, 7, 8, 9, 12, 15, 25], qMax: 9999, baki: true }, 2], ['bergabung', { max: 10000, all: true }, 3], ['kbatPola', { tahun: 5 }, 1]]),
      U('pecahan', PPP, '🍕', '#36b37e', () => notaPecahan(5), [['pecahanOperasi', { dens: [2, 3, 4, 5, 6, 8, 10], beza: true, campuran: true }, 2], ['pecahanKuantiti', { dens: [3, 4, 5, 6, 8, 10], kMax: 30 }, 1], ['perpuluhanOperasi', { dp: 3, max: 100, darab: true }, 2], ['peratus', { level: 2 }, 2], ['kbatPecahan', { tahun: 5 }, 1]]),
      U('wang', ['Wang', 'Money'], '💰', '#ffab00', () => notaWang(5), [['wangOperasi', { max: 100000 }, 2], ['wangKewangan', {}, 3], ['kbatWang', { tahun: 5 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(5), [['sistem24', {}, 2], ['tempoh', { step: 5 }, 2], ['tukarMasa', { level: 2 }, 2], ['kbatMasa', { tahun: 5 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(5), [['tukarUnit', { pairs: ['m-cm', 'km-m', 'kg-g', 'l-ml'], decimal: true }, 2], ['ukuranOperasi', {}, 3], ['kbatUkuran', { tahun: 5 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(5), [['perimeterLuas', { segitiga: true }, 3], ['isipadu', {}, 3], ['sudut', { level: 2 }, 1], ['kbatRuang', { tahun: 5 }, 1]]),
      U('knk', KNKT, '📍', '#e4572e', () => notaKNK(5), [['koordinat', { size: 8 }, 2], ['nisbah', { simplify: true }, 2], ['kadaran', {}, 2], ['kbatNisbah', { tahun: 5 }, 1]]),
      U('data', DATA, '📊', '#8bc34a', () => notaData(5), [['cartaPalang', { max: 100 }, 2], ['statistik', { median: false }, 3], ['kbatData', { tahun: 5 }, 1]]),
    ] },
    6: { label: 'Tahun 6', units: [
      U('nombor', ['Nombor dan Operasi', 'Numbers and Operations'], '🔢', '#ff7a59', () => notaNombor(1000000, 6) + notaBergabung(), [['bundar', { max: 1000000, places: [1000, 10000, 100000] }, 1], ['perdana', { max: 100 }, 1], ['faktorGandaan', { max: 100 }, 3], ['bergabung', { max: 100000, all: true }, 3], ['kbatNombor', { tahun: 6 }, 1]]),
      U('pecahan', PPP, '🍕', '#36b37e', () => notaPecahan(6), [['pecahanOperasi', { dens: [2, 3, 4, 5, 6, 8, 10], beza: true, campuran: true }, 2], ['perpuluhanOperasi', { dp: 3, max: 1000, darab: true }, 2], ['peratus', { level: 2 }, 3], ['kbatPecahan', { tahun: 6 }, 1]]),
      U('wang', ['Wang', 'Money'], '💰', '#ffab00', () => notaWang(6), [['wangKewangan', {}, 5], ['kbatWang', { tahun: 6 }, 1]]),
      U('masa', TIME, '⏰', '#6554c0', () => notaMasa(6), [['sistem24', {}, 2], ['tempoh', { step: 5 }, 2], ['tukarMasa', { level: 2 }, 2], ['kbatMasa', { tahun: 6 }, 1]]),
      U('ukuran', MEAS, '📏', '#00b8d9', () => notaUkuran(6), [['tukarUnit', { pairs: ['m-cm', 'km-m', 'kg-g', 'l-ml'], decimal: true }, 2], ['ukuranOperasi', {}, 3], ['kbatUkuran', { tahun: 6 }, 1]]),
      U('ruang', SPACE, '🔷', '#ff5d8f', () => notaRuang(6), [['sudut', { level: 2 }, 3], ['bulatan', {}, 2], ['perimeterLuas', { segitiga: true }, 2], ['isipadu', {}, 2], ['kbatRuang', { tahun: 6 }, 1]]),
      U('knk', KNKT, '📍', '#e4572e', () => notaKNK(6), [['koordinat', { size: 10 }, 1], ['nisbah', { simplify: true }, 2], ['kadaran', {}, 2], ['kbatNisbah', { tahun: 6 }, 2]]),
      U('data', ['Pengurusan Data dan Peluang', 'Data Handling and Chance'], '📊', '#8bc34a', () => notaData(6), [['statistik', { median: true }, 3], ['cartaPai', {}, 2], ['peluang', {}, 2], ['kbatData', { tahun: 6 }, 1]]),
    ] },
  };

  Object.entries(C).forEach(([t, y]) => {
    const kg = y.units.flatMap((u) => u.gens.filter((g) => g[0].startsWith('kbat')).map((g) => [g[0], g[1], 1]));
    const uniq = []; const seen = new Set(); kg.forEach((g) => { if (!seen.has(g[0])) { seen.add(g[0]); uniq.push(g); } });
    y.units.push(U('kbat', ['Cabaran KBAT', 'HOTS Challenge'], '🧠', '#24304f', () => notaKBAT(+t), uniq));
  });

  window.CURRICULUM = C;
})();

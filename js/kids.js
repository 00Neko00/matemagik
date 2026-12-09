/* MateMagik — "Belajar dengan Momo 🐱": child-friendly mini lessons for every topic.
   window.KIDS(tahun, unitId) -> [{ say, pic, try? }]  (say/pic are HTML; try = {q, c:[choices], a:index})
   Short sentences, one idea per screen, big pictures. Read-aloud is handled in app.js. */
(function () {
  const band = (t) => (t <= 2 ? 0 : t <= 4 ? 1 : 2);
  const V = () => window.V, SV = () => window.SV;
  const rep = (e, n) => Array.from({ length: n }, () => e).join('');
  const box = (inner, cls = '') => `<div class="k-pic ${cls}">${inner}</div>`;
  // base-ten blocks: hundreds (flats), tens (rods), ones (cubes)
  function blocks(n) {
    const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
    const grp = (k, cls, lab, col) => k ? `<div class="k-bgrp"><div class="k-bset">${rep(`<i class="${cls}"></i>`, k)}</div><div class="k-blab" style="color:${col}"><b>${k}</b> ${lab}</div></div>` : '';
    return box(`<div class="k-blocks">${grp(h, 'k-h', L('ratus', 'hundreds'), '#7c5cff')}${grp(t, 'k-t', L('puluh', 'tens'), '#18a9e6')}${grp(o, 'k-o', L('sa', 'ones'), '#ff2d87')}</div>`);
  }
  const groups = (g, k, e) => box(`<div class="k-groups">${rep(`<span class="k-grp">${rep(e, k)}</span>`, g)}</div>`);
  const plates = (total, g, e) => box(`<div class="k-groups">${rep(`<span class="k-grp k-plate">${rep(e, total / g)}</span>`, g)}</div>`);
  const big = (s) => `<div class="k-big">${s}</div>`;

  const T = {
    nombor: (b) => {
      const n = [47, 352, 352][b];
      return [
        { say: L('Hai! Saya <b>Momo</b> 🐱. Jom kenal nombor bersama-sama!', 'Hi! I am <b>Momo</b> 🐱. Let\'s learn about numbers together!'), pic: box(`<div class="k-momo">🐱</div>`) },
        { say: L(`Ini nombor <b>${n}</b>. Kita boleh tunjuk dengan blok!`, `This is the number <b>${n}</b>. We can show it with blocks!`), pic: blocks(n) },
        { say: L('Setiap digit duduk di <b>rumah</b> sendiri. Rumah paling kanan ialah rumah <b>sa</b>.', 'Every digit lives in its own <b>house</b>. The house on the right is the <b>ones</b> house.'), pic: SV() ? SV().placeChart(n, 0) : '' },
        { say: L(`Digit <b>${String(n)[0]}</b> di depan nilainya paling besar: <b>${String(n)[0]}${'0'.repeat(String(n).length - 1)}</b>.`, `The first digit <b>${String(n)[0]}</b> is worth the most: <b>${String(n)[0]}${'0'.repeat(String(n).length - 1)}</b>.`), pic: big(`${n} = ${String(n).split('').map((d, i, a) => d + '0'.repeat(a.length - 1 - i)).join(' + ')}`) },
        { say: L('Membundar = cari <b>kawan terdekat</b> di garis nombor. 🏃', 'Rounding = find the <b>nearest friend</b> on the number line. 🏃'), pic: SV() ? SV().roundLine([47, 352, 352][b], [10, 100, 100][b]) : '' },
        { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L(`Berapakah nilai digit <b>${String(n)[0]}</b> dalam ${n}?`, `What is the value of the digit <b>${String(n)[0]}</b> in ${n}?`), c: [String(n)[0], String(n)[0] + '0'.repeat(String(n).length - 1), String(n)[0] + '0'.repeat(String(n).length)], a: 1 } },
      ];
    },
    operasi: (b) => [
      { say: L('<b>Tambah</b> = gabungkan semua. 🍎🍎🍎 dan 🍎🍎 jadi 5 epal!', '<b>Add</b> = put them all together. 🍎🍎🍎 and 🍎🍎 make 5 apples!'), pic: box(`<div class="k-eq"><span>🍎🍎🍎</span><b>+</b><span>🍎🍎</span><b>=</b><span>🍎🍎🍎🍎🍎</span></div>`) },
      { say: L('<b>Tolak</b> = ambil keluar. 5 kek, makan 2, tinggal 3.', '<b>Subtract</b> = take away. 5 cakes, eat 2, 3 are left.'), pic: box(`<div class="k-eq"><span>🧁🧁🧁<s>🧁🧁</s></span><b>=</b><span>🧁🧁🧁</span></div>`) },
      ...(b >= 1 || true ? [{ say: L('<b>Darab</b> = kumpulan yang <b>sama banyak</b>. 3 kumpulan, setiap satu 4 bintang: 3 × 4 = 12.', '<b>Multiply</b> = groups of the <b>same size</b>. 3 groups of 4 stars: 3 × 4 = 12.'), pic: groups(3, 4, '⭐') + big('4 + 4 + 4 = 12') }] : []),
      { say: L('<b>Bahagi</b> = kongsi <b>sama rata</b>. 12 gula-gula untuk 3 kawan: setiap kawan dapat 4.', '<b>Divide</b> = share <b>equally</b>. 12 sweets for 3 friends: each friend gets 4.'), pic: plates(12, 3, '🍬') + big('12 ÷ 3 = 4') },
      { say: L('Nombor besar? Susun <b>sebaris</b>. Mula dari kanan. Jika lebih 9, <b>bawa 1</b> ke kiri (anak panah merah jambu)!', 'Big numbers? Line them up. Start from the right. If it is more than 9, <b>carry 1</b> to the left (pink arrow)!'), pic: SV() ? SV().colAdd([28, 256, 4785][b], [15, 178, 2346][b]) : '' },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Ada 4 pinggan. Setiap pinggan ada 2 kuih. Berapa kuih semuanya?', 'There are 4 plates with 2 cakes on each. How many cakes altogether?') + groups(4, 2, '🍪'), c: ['6', '8', '10'], a: 1 } },
    ],
    pecahan: (b) => [
      { say: L('Sebiji pizza 🍕 dipotong kepada <b>4 bahagian sama besar</b>.', 'A pizza 🍕 is cut into <b>4 equal pieces</b>.'), pic: V() ? box(V().pie(1, 4)) : '' },
      { say: L('Ali makan <b>1</b> keping. Itu <b>1/4</b> (satu per empat). Nombor bawah = semua kepingan. Nombor atas = yang diambil.', 'Ali eats <b>1</b> piece. That is <b>1/4</b> (one quarter). Bottom number = all the pieces. Top number = the pieces taken.'), pic: big('1/4') },
      { say: L('Kepingan mesti <b>sama besar</b>. Jika tidak sama, itu bukan pecahan!', 'The pieces must be <b>the same size</b>. If not, it is not a fraction!'), pic: V() ? box(V().fracBar(2, 4) + V().fracBar(1, 2, '#36b37e')) + big('2/4 = 1/2') : '' },
      ...(b >= 1 ? [{ say: L('“<b>Daripada</b>” bermaksud bahagi sama rata, kemudian ambil. 3/4 daripada 20 = 15.', '“<b>Of</b>” means share equally, then take. 3/4 of 20 = 15.'), pic: SV() ? SV().fracBar(20, 3, 4) : '' }] : []),
      ...(b === 2 ? [{ say: L('Peratus = “daripada 100”. 50% = separuh. 25% = suku. 💯', 'Percent = “out of 100”. 50% = half. 25% = a quarter. 💯'), pic: big('50% = 1/2 &nbsp; · &nbsp; 25% = 1/4') }] : []),
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Kek dipotong 8 sama besar. Adik makan 3. Pecahan apakah yang dimakan?', 'A cake is cut into 8 equal pieces. Little brother eats 3. What fraction did he eat?'), c: ['3/5', '3/8', '8/3'], a: 1 } },
    ],
    wang: (b) => [
      { say: L('Ini wang Malaysia. Kita guna <b>sen</b> dan <b>ringgit (RM)</b>.', 'This is Malaysian money. We use <b>sen</b> and <b>ringgit (RM)</b>.'), pic: V() ? box(V().coins([10, 20, 50, 'RM1', 'RM5', 'RM10'])) : '' },
      { say: L('<b>100 sen = RM1.</b> Dua syiling 50 sen sama dengan RM1!', '<b>100 sen = RM1.</b> Two 50 sen coins make RM1!'), pic: V() ? box(V().coins([50, 50])) + big('50 sen + 50 sen = RM1') : '' },
      { say: L('Di kedai: harga gula-gula RM3. Kamu beri RM5. <b>Baki</b> = wang yang dipulangkan.', 'At the shop: sweets cost RM3. You pay RM5. The <b>change</b> is the money you get back.'), pic: big('RM5 − RM3 = RM2') },
      { say: L('Ingat: sentiasa tulis <b>RM</b> pada jawapan. 💰', 'Remember: always write <b>RM</b> in your answer. 💰'), pic: big(['RM2', 'RM12.50', 'RM1 250.00'][b]) },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Pensel RM2 dan pemadam RM1. Berapa jumlah harga?', 'A pencil costs RM2 and an eraser RM1. What is the total?'), c: ['RM1', 'RM3', 'RM21'], a: 1 } },
    ],
    masa: (b) => [
      { say: L('Jam ada 2 jarum. Jarum <b>pendek</b> tunjuk <b>jam</b>. Jarum <b>panjang</b> tunjuk <b>minit</b>.', 'A clock has 2 hands. The <b>short</b> hand shows the <b>hour</b>. The <b>long</b> hand shows the <b>minutes</b>.'), pic: V() ? box(V().clock(3, 0)) + big(L('Pukul 3:00', '3 o\'clock')) : '' },
      { say: L('Jarum panjang di nombor 6 = <b>30 minit</b> (setengah jam).', 'Long hand on 6 = <b>30 minutes</b> (half past).'), pic: V() ? box(V().clock(7, 30)) + big('7:30') : '' },
      { say: L('<b>1 jam = 60 minit.</b> Bukan 100! ⏰', '<b>1 hour = 60 minutes.</b> Not 100! ⏰'), pic: big('60 min = 1 jam') },
      { say: L('Berapa lama? <b>Lompat</b> ke jam genap dahulu, kemudian ke masa akhir.', 'How long? <b>Jump</b> to the full hour first, then to the end time.'), pic: SV() ? SV().timeJumps(['8:45', '9:00', '10:00'], [L('15 min', '15 min'), L('1 jam', '1 h')]) : '' },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Rancangan TV mula pukul 4:00 dan tamat pukul 5:00. Berapa lama?', 'A TV show starts at 4:00 and ends at 5:00. How long is it?'), c: [L('30 minit', '30 minutes'), L('1 jam', '1 hour'), L('100 minit', '100 minutes')], a: 1 } },
    ],
    ukuran: (b) => [
      { say: L('Kita ukur <b>panjang</b> dengan pembaris 📏 (cm), <b>berat</b> dengan penimbang (kg, g), dan <b>air</b> dengan bikar (ℓ, mℓ).', 'We measure <b>length</b> with a ruler 📏 (cm), <b>weight</b> with scales (kg, g), and <b>liquid</b> with a jug (ℓ, mℓ).'), pic: box('<div class="k-eq"><span>📏 cm</span><span>⚖️ kg</span><span>🧃 ℓ</span></div>') },
      { say: L('Mula ukur dari angka <b>0</b> pada pembaris.', 'Start measuring from <b>0</b> on the ruler.'), pic: V() ? box(V().lengthBars([{ label: '✏️', len: 8 }, { label: '🖍️', len: 5 }], 'cm')) : '' },
      { say: L('Unit besar ke unit kecil: <b>darab</b>. Unit kecil ke unit besar: <b>bahagi</b>. Ikut anak panah!', 'Big unit to small unit: <b>multiply</b>. Small to big: <b>divide</b>. Follow the arrows!'), pic: SV() ? SV().unitLadder(['panjang', 'jisim', 'isipadu'][b]) : '' },
      { say: L('Sebelum tambah atau tolak, pastikan <b>unit sama</b>!', 'Before you add or subtract, make sure the <b>units are the same</b>!'), pic: big('1 kg 200 g = 1 200 g') },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('1 m sama dengan berapa cm?', 'How many cm are in 1 m?'), c: ['10 cm', '100 cm', '1 000 cm'], a: 1 } },
    ],
    ruang: (b) => [
      { say: L('Bentuk ada <b>sisi</b> (garis) dan <b>bucu</b> (penjuru). Segi tiga ada 3 sisi dan 3 bucu.', 'Shapes have <b>sides</b> (lines) and <b>corners</b>. A triangle has 3 sides and 3 corners.'), pic: V() ? box(V().polygon(3) + V().polygon(4, '#4c9aff') + V().polygon(6, '#ff7a59')) : '' },
      { say: L('Bentuk 3D boleh dipegang: kubus 🎲, silinder 🥫, sfera ⚽, kon 🍦.', '3D shapes can be held: cube 🎲, cylinder 🥫, sphere ⚽, cone 🍦.'), pic: V() ? box(V().solid('kubus') + V().solid('silinder') + V().solid('sfera') + V().solid('kon')) : '' },
      ...(b >= 1 ? [{ say: L('<b>Perimeter</b> = jalan mengelilingi bentuk. Tambah semua sisi! 🚶', '<b>Perimeter</b> = walking all the way round. Add every side! 🚶'), pic: V() ? box(V().rectDims(6, 3)) + big('6 + 3 + 6 + 3 = 18 cm') : '' },
        { say: L('<b>Luas</b> = berapa petak di dalam. Panjang × lebar.', '<b>Area</b> = how many squares fit inside. Length × width.'), pic: box(`<div class="k-area">${rep(`<div>${rep('<i></i>', 6)}</div>`, 3)}</div>`) + big('6 × 3 = 18 cm²') }] : []),
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Berapa bucu ada pada segi empat sama?', 'How many corners does a square have?'), c: ['3', '4', '5'], a: 1 } },
    ],
    knk: (b) => [
      { say: L('<b>Koordinat</b> seperti alamat rumah. (2, 3) = jalan <b>ke kanan 2</b>, kemudian <b>naik 3</b>.', '<b>Coordinates</b> are like a home address. (2, 3) = walk <b>right 2</b>, then <b>up 3</b>.'), pic: V() ? box(V().grid([{ x: 2, y: 3, l: '🏠 (2, 3)' }], 5)) : '' },
      { say: L('Ingat: “<b>Masuk rumah dahulu, baru naik tangga.</b>” Kanan dahulu, kemudian atas.', 'Remember: “<b>Walk in first, then go upstairs.</b>” Across first, then up.'), pic: big('(x, y) = (→, ↑)') },
      { say: L('<b>Nisbah</b> membandingkan. 2 epal merah : 3 epal hijau.', 'A <b>ratio</b> compares. 2 red apples : 3 green apples.'), pic: box('<div class="k-eq"><span>🍎🍎</span><b>:</b><span>🍏🍏🍏</span></div>') + big('2 : 3') },
      { say: L('Cari nilai <b>satu kotak</b> dahulu, kemudian darab!', 'Find the value of <b>one box</b> first, then multiply!'), pic: SV() ? SV().ratioBars(2, 3, 10, [L('Merah', 'Red'), L('Hijau', 'Green')]) : '' },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Koordinat (3, 1): gerak ke mana dahulu?', 'Coordinates (3, 1): which way do you move first?'), c: [L('Naik 3', 'Up 3'), L('Ke kanan 3', 'Right 3'), L('Ke kiri 1', 'Left 1')], a: 1 } },
    ],
    data: (b) => [
      { say: L('Data = maklumat yang kita kumpul. Kita susun dalam gambar supaya mudah dibaca. 📊', 'Data = information we collect. We put it in pictures so it is easy to read. 📊'), pic: box('<div class="k-momo">📊</div>') },
      { say: L('<b>Piktograf</b> guna gambar. Lihat <b>kekunci</b>: 1 gambar mungkin = 2 benda!', 'A <b>pictograph</b> uses pictures. Check the <b>key</b>: 1 picture might = 2 things!'), pic: V() ? box(V().pictograph([{ label: 'Ali', count: 6 }, { label: 'Siti', count: 4 }], '🍎', 2)) : '' },
      { say: L('<b>Carta palang</b>: palang paling tinggi = paling banyak.', 'A <b>bar chart</b>: the tallest bar = the most.'), pic: V() ? box(V().bar([L('Isnin', 'Mon'), L('Selasa', 'Tue'), L('Rabu', 'Wed')], [12, 18, 15])) : '' },
      ...(b === 2 ? [{ say: L('<b>Min (purata)</b>: tambah semua, kemudian bahagi dengan berapa banyak nombor.', '<b>Mean (average)</b>: add them all, then divide by how many numbers.'), pic: big('(4 + 6 + 8) ÷ 3 = 6') }] : []),
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Jika 1 🍎 = 2 epal, berapa epal untuk 🍎🍎🍎?', 'If 1 🍎 = 2 apples, how many apples are 🍎🍎🍎?'), c: ['3', '5', '6'], a: 2 } },
    ],
    kbat: (b) => [
      { say: L('Soalan KBAT seperti <b>teka-teki</b>. Jadilah detektif! 🕵️', 'HOTS questions are like <b>puzzles</b>. Be a detective! 🕵️'), pic: box('<div class="k-momo">🕵️</div>') },
      { say: L('Langkah 1: <b>Baca</b> 2 kali. Apa yang diberi? Apa yang ditanya?', 'Step 1: <b>Read</b> twice. What do you know? What is asked?'), pic: big('📖 → ❓') },
      { say: L('Langkah 2: <b>Lukis</b> gambar atau cari <b>pola</b>.', 'Step 2: <b>Draw</b> a picture or look for a <b>pattern</b>.'), pic: SV() ? SV().pattern([2, 4, 6, 8], 10) : '' },
      { say: L('Langkah 3: Kira satu-satu. Langkah 4: <b>Semak</b> — adakah jawapan masuk akal? ✅', 'Step 3: Work it out step by step. Step 4: <b>Check</b> — does the answer make sense? ✅'), pic: big('✏️ → ✅') },
      { say: L('Giliran kamu! 💪', 'Your turn! 💪'), try: { q: L('Apakah nombor seterusnya? 5, 10, 15, 20, …', 'What comes next? 5, 10, 15, 20, …'), c: ['21', '25', '30'], a: 1 } },
    ],
  };

  window.KIDS = (t, id) => (T[id] ? T[id](band(t)) : []);
})();

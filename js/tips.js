/* MateMagik — "Cara Menjawab & Dapat Markah" (how to answer & how to score) for every chapter.
   window.EXAMTIPS(tahun, unitId) -> HTML (bilingual through L()).
   Marking convention used in the app: K1 = method mark (a correct step / mathematical sentence),
   N1 = answer mark (correct final answer WITH the unit). */
(function () {
  const band = (t) => (t <= 2 ? 0 : t <= 4 ? 1 : 2); // 0 = Tahun 1–2, 1 = Tahun 3–4, 2 = Tahun 5–6
  const li = (a) => a.map((x) => `<li>${x}</li>`).join('');

  // a full-marks model answer: lines = [[text, mark]]
  function model(q, lines, ans) {
    const total = lines.filter((x) => x[1]).length;
    return `<div class="xm-model">
      <div class="xm-q"><b>${L('Soalan', 'Question')}:</b> ${q} <span class="xm-tot">[${total} ${L('markah', 'marks')}]</span></div>
      <div class="xm-work">${lines.map(([s, m]) => `<div class="xm-line"><span>${s}</span>${m ? `<span class="mk ${m === 'N1' ? 'n' : ''}">${m}</span>` : ''}</div>`).join('')}</div>
      <div class="xm-ans">${L('Jawapan', 'Answer')}: <b>${ans}</b></div>
    </div>`;
  }

  // ---------- topic content ----------
  const T = {
    nombor: {
      vis: (b) => [() => SV.roundLine(47, 10), () => SV.roundLine(36482, 1000), () => SV.placeChart(2735190, 1)][b](),
      steps: () => [
        L('Kenal pasti <b>tempat</b> digit dahulu (sa, puluh, ratus, ribu…).', 'Find the digit\'s <b>place</b> first (ones, tens, hundreds, thousands…).'),
        L('<b>Nilai tempat</b> = nama tempat (cth. ratus). <b>Nilai digit</b> = digit × nilai tempat (cth. 700).', '<b>Place value</b> = the name of the place (e.g. hundreds). <b>Digit value</b> = digit × place (e.g. 700).'),
        L('Membundar: lihat digit <b>di sebelah kanan</b> tempat yang diminta. 5 ke atas → naik; 4 ke bawah → kekal.', 'Rounding: look at the digit <b>just to the right</b> of the place asked. 5 or more → round up; 4 or less → stay.'),
        L('Tulis nombor dengan jarak setiap 3 digit (cth. 36 482) supaya mudah dibaca.', 'Write numbers with a space every 3 digits (e.g. 36 482) so they are easy to read.'),
      ],
      model: (b) => [
        () => model(L('Bundarkan 47 kepada puluh yang terdekat.', 'Round 47 to the nearest ten.'), [[L('Digit sa = 7, iaitu 5 atau lebih → bundar naik', 'The ones digit is 7, which is 5 or more → round up'), 'K1'], ['47 → <b>50</b>', 'N1']], '50'),
        () => model(L('Bundarkan 36 482 kepada ribu yang terdekat.', 'Round 36 482 to the nearest thousand.'), [[L('Digit ribu = 6. Digit di kanannya (ratus) = 4, kurang daripada 5 → kekal', 'Thousands digit = 6. The digit to its right (hundreds) = 4, less than 5 → stays'), 'K1'], [L('Tukar digit selepasnya kepada 0: <b>36 000</b>', 'Change the digits after it to 0: <b>36 000</b>'), 'N1']], '36 000'),
        () => model(L('Nyatakan nilai digit bagi digit 7 dalam 2 735 190.', 'State the digit value of 7 in 2 735 190.'), [[L('Digit 7 berada di tempat <b>ratus ribu</b>', 'The 7 is in the <b>hundred thousands</b> place'), 'K1'], ['7 × 100 000 = <b>700 000</b>', 'N1']], '700 000'),
      ][b](),
      keys: () => [[L('nilai tempat', 'place value'), L('nama tempat: sa, puluh, ratus…', 'name of the place: ones, tens…')], [L('nilai digit', 'digit value'), L('digit × tempatnya', 'digit × its place')], [L('terdekat', 'nearest'), L('membundar', 'rounding')], [L('menaik / menurun', 'ascending / descending'), L('kecil → besar / besar → kecil', 'small → big / big → small')]],
      lose: () => [
        L('Tertukar <b>nilai tempat</b> (ratus ribu) dengan <b>nilai digit</b> (700 000).', 'Mixing up <b>place value</b> (hundred thousands) with <b>digit value</b> (700 000).'),
        L('Melihat digit yang salah semasa membundar.', 'Looking at the wrong digit when rounding.'),
        L('Tertinggal sifar (cth. 36 00 ✗).', 'Missing zeros (e.g. 36 00 ✗).'),
      ],
    },
    operasi: {
      vis: (b) => [() => SV.colAdd(28, 15), () => SV.colMul(24, 6), () => SV.colSub(1250, 375) + SV.longDiv(875, 5)][b](),
      steps: () => [
        L('Garis <b>kata kunci</b> untuk pilih operasi (lihat jadual di bawah).', 'Underline the <b>key words</b> to choose the operation (see the table below).'),
        L('Tulis <b>ayat matematik</b> dahulu, cth. 1 250 − 375 = ___. Ini memberi <b>K1</b>.', 'Write the <b>mathematical sentence</b> first, e.g. 1 250 − 375 = ___. This earns <b>K1</b>.'),
        L('Kira secara <b>bentuk lazim</b>: susun digit sebaris (sa bawah sa, puluh bawah puluh).', 'Work it out in <b>column form</b>: line the digits up (ones under ones, tens under tens).'),
        L('Soalan 2 langkah: selesaikan langkah pertama dahulu, tulis jawapannya, kemudian langkah kedua.', '2-step questions: do the first step, write its answer, then do the second step.'),
        L('Semak: tambah ↔ tolak, darab ↔ bahagi (operasi songsang).', 'Check: add ↔ subtract, multiply ↔ divide (inverse operations).'),
      ],
      model: (b) => [
        () => model(L('Ali ada 28 biji guli. Dia mendapat 15 biji lagi. Berapakah jumlah guli Ali sekarang?', 'Ali has 28 marbles. He gets 15 more. How many marbles does Ali have now?'), [['28 + 15', 'K1'], ['= <b>43</b>', 'N1']], L('43 biji guli', '43 marbles')),
        () => model(L('Sebuah kotak berisi 24 biji telur. Berapakah bilangan telur dalam 6 buah kotak?', 'A box holds 24 eggs. How many eggs are in 6 boxes?'), [['24 × 6', 'K1'], ['= <b>144</b>', 'N1']], L('144 biji telur', '144 eggs')),
        () => model(L('Sekolah membeli 1 250 buah buku. 375 buah diberi kepada murid Tahun 6. Baki buku dibahagi sama rata kepada 5 kelas. Berapakah buku bagi setiap kelas?', 'A school buys 1 250 books. 375 are given to Year 6. The rest are shared equally among 5 classes. How many books does each class get?'), [['1 250 − 375 = 875', 'K1'], ['875 ÷ 5', 'K1'], ['= <b>175</b>', 'N1']], L('175 buah buku', '175 books')),
      ][b](),
      keys: () => [[L('jumlah, semua, lagi, dicampur', 'total, altogether, more, combined'), '+'], [L('baki, beza, tinggal, lebih … daripada', 'left, difference, remain, more … than'), '−'], [L('setiap … (banyak kumpulan), kali ganda', 'each … (many groups), times'), '×'], [L('dibahagi sama rata, setiap seorang dapat', 'shared equally, each one gets'), '÷']],
      lose: () => [
        L('Memilih operasi yang salah (baca semula kata kunci!).', 'Choosing the wrong operation (read the key words again!).'),
        L('Digit tidak sebaris dalam bentuk lazim.', 'Digits not lined up in column form.'),
        L('Lupa menulis <b>baki</b> dalam bahagi (cth. 17 ÷ 5 = 3 baki 2).', 'Forgetting the <b>remainder</b> in division (e.g. 17 ÷ 5 = 3 r 2).'),
        L('Hanya tulis jawapan tanpa jalan kira — hilang markah K1.', 'Writing only the answer with no working — K1 marks are lost.'),
      ],
    },
    pecahan: {
      vis: (b) => [() => SV.fracBar(12, 1, 2), () => SV.fracBar(20, 3, 4), () => SV.colMul(240, 35)][b](),
      steps: () => [
        L('<b>“daripada”</b> bermaksud <b>darab</b>: 3/4 daripada 20 = 20 ÷ 4 × 3.', '<b>“of”</b> means <b>multiply</b>: 3/4 of 20 = 20 ÷ 4 × 3.'),
        L('Tambah/tolak pecahan: <b>samakan penyebut</b> dahulu, kemudian tambah/tolak pengangka sahaja.', 'Add/subtract fractions: <b>make the denominators the same</b> first, then add/subtract only the numerators.'),
        L('Jawapan pecahan mesti dalam <b>bentuk termudah</b> (sebutan terendah) untuk dapat N1.', 'A fraction answer must be in its <b>simplest form</b> to earn N1.'),
        L('Perpuluhan: susun supaya <b>titik perpuluhan sebaris</b>.', 'Decimals: line up the <b>decimal points</b>.'),
        L('Peratus: % bermaksud “daripada 100” → bahagi dengan 100.', 'Percent: % means “out of 100” → divide by 100.'),
      ],
      model: (b) => [
        () => model(L('Berapakah 1/2 daripada 12 biji epal?', 'What is 1/2 of 12 apples?'), [['12 ÷ 2', 'K1'], ['= <b>6</b>', 'N1']], L('6 biji epal', '6 apples')),
        () => model(L('Hitung 3/4 daripada 20.', 'Find 3/4 of 20.'), [['20 ÷ 4 = 5', 'K1'], ['5 × 3 = <b>15</b>', 'N1']], '15'),
        () => model(L('Sebuah kedai ada 240 helai baju. 35% daripadanya telah dijual. Berapakah baju yang dijual?', 'A shop has 240 shirts. 35% of them were sold. How many shirts were sold?'), [['35/100 × 240', 'K1'], ['= <b>84</b>', 'N1']], L('84 helai', '84 shirts')),
      ][b](),
      keys: () => [[L('daripada', 'of'), '×'], [L('permudahkan / sebutan terendah', 'simplify / lowest terms'), L('bahagi atas & bawah dengan FSTB', 'divide top & bottom by the HCF')], [L('peratus (%)', 'percent (%)'), '÷ 100'], [L('perpuluhan', 'decimal'), L('titik sebaris', 'points lined up')]],
      lose: () => [
        L('Tidak permudahkan jawapan (6/8 sepatutnya 3/4) — boleh hilang N1.', 'Not simplifying (6/8 should be 3/4) — can lose N1.'),
        L('Menambah penyebut: 1/4 + 1/4 = 2/8 ✗.', 'Adding the denominators: 1/4 + 1/4 = 2/8 ✗.'),
        L('Titik perpuluhan tidak sebaris.', 'Decimal points not lined up.'),
      ],
    },
    wang: {
      vis: (b) => [() => SV.colSub(10, 8), () => SV.colMul(1250, 4), () => SV.colMul(1250, 12) + SV.colSub(15000, 4800)][b](),
      steps: () => [
        L('Tukar semua kepada unit yang <b>sama</b> dahulu (RM atau sen). RM1 = 100 sen.', 'Change everything to the <b>same</b> unit first (RM or sen). RM1 = 100 sen.'),
        L('Tulis <b>RM</b> di hadapan, dan 2 tempat perpuluhan: RM12.50 (bukan RM12.5).', 'Write <b>RM</b> in front, with 2 decimal places: RM12.50 (not RM12.5).'),
        L('“Baki” atau “wang tinggal” → tolak. “Jumlah harga” → tambah atau darab.', '“Change” or “money left” → subtract. “Total price” → add or multiply.'),
        L('Simpanan bulanan × 12 = setahun.', 'Monthly savings × 12 = one year.'),
      ],
      model: (b) => [
        () => model(L('Ibu membeli roti RM3 dan susu RM5. Ibu membayar RM10. Berapakah baki wang ibu?', 'Mother buys bread for RM3 and milk for RM5. She pays RM10. How much change does she get?'), [['RM3 + RM5 = RM8', 'K1'], ['RM10 − RM8 = <b>RM2</b>', 'N1']], 'RM2'),
        () => model(L('Harga sebuah buku ialah RM12.50. Berapakah harga 4 buah buku?', 'A book costs RM12.50. What is the price of 4 books?'), [['RM12.50 × 4', 'K1'], ['= <b>RM50.00</b>', 'N1']], 'RM50.00'),
        () => model(L('Encik Ali menyimpan RM1 250 setiap bulan selama setahun. Dia membelanjakan RM4 800. Berapakah baki simpanannya?', 'Mr Ali saves RM1 250 every month for a year. He spends RM4 800. How much of his savings is left?'), [['RM1 250 × 12 = RM15 000', 'K1'], ['RM15 000 − RM4 800', 'K1'], ['= <b>RM10 200</b>', 'N1']], 'RM10 200'),
      ][b](),
      keys: () => [[L('baki / wang kembali', 'change / money left'), '−'], [L('jumlah harga', 'total price'), '+ / ×'], [L('harga seunit', 'price of one'), '÷'], [L('simpanan setahun', 'savings for a year'), '× 12']],
      lose: () => [
        L('Tidak menulis <b>RM</b> pada jawapan.', 'Not writing <b>RM</b> in the answer.'),
        L('Mencampurkan sen dan RM tanpa menukar dahulu.', 'Mixing sen and RM without converting first.'),
        L('Menulis RM12.5 — tulis RM12.50.', 'Writing RM12.5 — write RM12.50.'),
      ],
    },
    masa: {
      vis: (b) => [() => SV.timeJumps(['9:00', '10:00', '11:00'], [L('1 jam', '1 h'), L('1 jam', '1 h')]), () => SV.timeJumps(['8:45', '9:00', '11:20'], [L('15 minit', '15 min'), L('2 jam 20 minit', '2 h 20 min')]), () => SV.timeJumps(['2215', '2400', '0140'], [L('1 j 45 min', '1 h 45 min'), L('1 j 40 min', '1 h 40 min')])][b](),
      steps: () => [
        L('Ingat: <b>1 jam = 60 minit</b> (bukan 100!). 1 hari = 24 jam. 1 minggu = 7 hari.', 'Remember: <b>1 hour = 60 minutes</b> (not 100!). 1 day = 24 hours. 1 week = 7 days.'),
        L('Tempoh masa: kira ke <b>jam genap</b> dahulu, kemudian ke masa akhir, dan tambah.', 'Duration: count up to the <b>next full hour</b> first, then to the end time, and add.'),
        L('Tulis a.m./p.m. (atau pagi/petang), atau guna sistem 24 jam dengan 4 digit (cth. 0745).', 'Write a.m./p.m., or use the 24-hour system with 4 digits (e.g. 0745).'),
        L('Melepasi tengah malam: kira hingga 2400, kemudian dari 0000.', 'Passing midnight: count to 2400, then from 0000.'),
      ],
      model: (b) => [
        () => model(L('Sekarang pukul 9:00 pagi. Kelas tamat 2 jam kemudian. Pukul berapakah kelas tamat?', 'It is 9:00 in the morning. Class ends 2 hours later. What time does class end?'), [['9 + 2 = 11', 'K1'], [L('Pukul <b>11:00 pagi</b>', '<b>11:00 a.m.</b>'), 'N1']], L('11:00 pagi', '11:00 a.m.')),
        () => model(L('Perjalanan bermula pukul 8:45 a.m. dan tamat pukul 11:20 a.m. Berapakah tempoh perjalanan?', 'A journey starts at 8:45 a.m. and ends at 11:20 a.m. How long is the journey?'), [[L('8:45 → 9:00 = 15 minit', '8:45 → 9:00 = 15 minutes'), 'K1'], [L('9:00 → 11:20 = 2 jam 20 minit', '9:00 → 11:20 = 2 hours 20 minutes'), 'K1'], [L('Jumlah: <b>2 jam 35 minit</b>', 'Total: <b>2 hours 35 minutes</b>'), 'N1']], L('2 jam 35 minit', '2 hours 35 minutes')),
        () => model(L('Sebuah bas bertolak pada jam 2215 dan tiba pada jam 0140 keesokan harinya. Berapakah tempoh perjalanan?', 'A bus leaves at 2215 and arrives at 0140 the next day. How long is the journey?'), [[L('2215 → 2400 = 1 jam 45 minit', '2215 → 2400 = 1 hour 45 minutes'), 'K1'], [L('0000 → 0140 = 1 jam 40 minit', '0000 → 0140 = 1 hour 40 minutes'), 'K1'], [L('Jumlah: <b>3 jam 25 minit</b>', 'Total: <b>3 hours 25 minutes</b>'), 'N1']], L('3 jam 25 minit', '3 hours 25 minutes')),
      ][b](),
      keys: () => [[L('tempoh / berapa lama', 'duration / how long'), L('masa akhir − masa mula', 'end − start')], [L('kemudian / selepas', 'later / after'), '+'], [L('sebelum / lebih awal', 'before / earlier'), '−'], ['1 jam', '60 minit']],
      lose: () => [
        L('Mengira minit seperti perpuluhan (8.45 + 0.20 = 8.65 ✗).', 'Treating minutes like decimals (8.45 + 0.20 = 8.65 ✗).'),
        L('Lupa a.m./p.m. atau unit (jam, minit).', 'Forgetting a.m./p.m. or the units (hours, minutes).'),
        L('Salah menukar sistem 24 jam (2.30 p.m. = 1430).', 'Converting to the 24-hour system wrongly (2.30 p.m. = 1430).'),
      ],
    },
    ukuran: {
      vis: (b) => [() => SV.colSub(12, 8), () => SV.unitLadder('jisim'), () => SV.unitLadder('isipadu') + SV.colSub(4500, 1800)][b](),
      steps: () => [
        L('Pastikan semua dalam unit yang <b>sama</b> sebelum mengira.', 'Make sure everything is in the <b>same</b> unit before calculating.'),
        L('Hafal: 1 m = 100 cm · 1 km = 1 000 m · 1 kg = 1 000 g · 1 ℓ = 1 000 mℓ.', 'Learn: 1 m = 100 cm · 1 km = 1 000 m · 1 kg = 1 000 g · 1 ℓ = 1 000 mℓ.'),
        L('Unit besar → kecil: <b>darab</b>. Unit kecil → besar: <b>bahagi</b>.', 'Big unit → small unit: <b>multiply</b>. Small → big: <b>divide</b>.'),
        L('Tulis unit pada jawapan akhir.', 'Write the unit in the final answer.'),
      ],
      model: (b) => [
        () => model(L('Pensel A panjangnya 12 cm. Pensel B panjangnya 8 cm. Berapakah beza panjang kedua-dua pensel?', 'Pencil A is 12 cm long. Pencil B is 8 cm long. What is the difference in length?'), [['12 − 8', 'K1'], ['= <b>4 cm</b>', 'N1']], '4 cm'),
        () => model(L('Tukarkan 3 kg 250 g kepada gram.', 'Convert 3 kg 250 g to grams.'), [['3 kg = 3 × 1 000 = 3 000 g', 'K1'], ['3 000 + 250 = <b>3 250 g</b>', 'N1']], '3 250 g'),
        () => model(L('Sebuah tangki berisi 4.5 ℓ air. 1 800 mℓ air digunakan. Berapakah isi padu air yang tinggal dalam mℓ?', 'A tank holds 4.5 ℓ of water. 1 800 mℓ is used. How much water is left, in mℓ?'), [['4.5 ℓ = 4 500 mℓ', 'K1'], ['4 500 − 1 800', 'K1'], ['= <b>2 700 mℓ</b>', 'N1']], '2 700 mℓ'),
      ][b](),
      keys: () => [[L('beza / lebih panjang', 'difference / longer by'), '−'], [L('jumlah / semua', 'total / altogether'), '+'], [L('setiap … sama', 'each … the same'), '× / ÷'], [L('tukar kepada', 'convert to'), L('× atau ÷ 10, 100, 1 000', '× or ÷ 10, 100, 1 000')]],
      lose: () => [
        L('Menolak 4.5 ℓ − 1 800 mℓ tanpa menukar unit.', 'Subtracting 4.5 ℓ − 1 800 mℓ without converting.'),
        L('Tiada unit pada jawapan (cm, kg, mℓ).', 'No unit in the answer (cm, kg, mℓ).'),
        L('Darab sedangkan sepatutnya bahagi semasa menukar unit.', 'Multiplying when you should divide when converting.'),
      ],
    },
    ruang: {
      vis: (b) => [() => '', () => (window.V ? `<div class="svbox">${V.rectDims(9, 4)}</div>` : ''), () => (window.V ? `<div class="svbox">${V.cuboid ? V.cuboid(12, 7, 5) : ''}</div>` : '') + SV.colMul(84, 5)][b](),
      steps: () => [
        L('Lukis atau tanda rajah — tulis ukuran pada setiap sisi.', 'Draw or mark the diagram — write the length on every side.'),
        L('<b>Perimeter</b> = jumlah semua sisi (unit: cm). <b>Luas</b> = panjang × lebar (cm²). <b>Isi padu</b> = panjang × lebar × tinggi (cm³).', '<b>Perimeter</b> = all sides added (unit: cm). <b>Area</b> = length × width (cm²). <b>Volume</b> = length × width × height (cm³).'),
        L('Tulis <b>rumus</b> dahulu, kemudian gantikan nombor — rumus + gantian biasanya dapat K1.', 'Write the <b>formula</b> first, then put in the numbers — formula + substitution usually earns K1.'),
        L('Sudut tegak = 90°. Sudut dalam segi tiga berjumlah 180°.', 'A right angle = 90°. Angles in a triangle add up to 180°.'),
      ],
      model: (b) => [
        () => model(L('Ada sebuah segi tiga dan sebuah segi empat. Berapakah jumlah bucu kedua-duanya?', 'There is a triangle and a square. How many corners (vertices) do they have altogether?'), [['3 + 4', 'K1'], [L('= <b>7 bucu</b>', '= <b>7 vertices</b>'), 'N1']], L('7 bucu', '7 vertices')),
        () => model(L('Hitung perimeter sebuah segi empat tepat berukuran 9 cm × 4 cm.', 'Find the perimeter of a 9 cm × 4 cm rectangle.'), [['9 + 4 + 9 + 4', 'K1'], ['= <b>26 cm</b>', 'N1']], '26 cm'),
        () => model(L('Tapak sebuah kuboid berukuran 12 cm × 7 cm dan tingginya 5 cm. Hitung isi padunya.', 'The base of a cuboid is 12 cm × 7 cm and it is 5 cm high. Find its volume.'), [[L('Luas tapak = 12 × 7 = 84 cm²', 'Base area = 12 × 7 = 84 cm²'), 'K1'], ['84 × 5', 'K1'], ['= <b>420 cm³</b>', 'N1']], '420 cm³'),
      ][b](),
      keys: () => [[L('perimeter / sempadan', 'perimeter / border'), L('tambah semua sisi · cm', 'add all sides · cm')], [L('luas / permukaan', 'area / surface'), L('p × l · cm²', 'l × w · cm²')], [L('isi padu / muatan', 'volume / capacity'), L('p × l × t · cm³', 'l × w × h · cm³')], [L('sudut tegak', 'right angle'), '90°']],
      lose: () => [
        L('Unit salah: perimeter dalam cm², luas dalam cm.', 'Wrong unit: perimeter in cm², area in cm.'),
        L('Tertinggal satu sisi semasa mengira perimeter.', 'Missing a side when adding the perimeter.'),
        L('Tertukar rumus perimeter dengan luas.', 'Mixing up the perimeter and area formulas.'),
      ],
    },
    knk: {
      vis: (b) => [() => SV.ratioBars(2, 3, 10, [L('Merah', 'Red'), L('Biru', 'Blue')]), () => SV.ratioBars(2, 3, 10, [L('Merah', 'Red'), L('Biru', 'Blue')]), () => SV.ratioBars(3, 7, 18, [L('3 buku', '3 books'), L('7 buku', '7 books')])][b](),
      steps: () => [
        L('<b>Koordinat (x, y)</b>: gerak <b>melintang</b> (x) dahulu, kemudian <b>menegak</b> (y). “Masuk rumah dahulu, kemudian naik tangga.”', '<b>Coordinates (x, y)</b>: move <b>across</b> (x) first, then <b>up</b> (y). “Walk into the house, then climb the stairs.”'),
        L('<b>Nisbah</b> a : b — cari nilai <b>satu bahagian</b> dahulu, kemudian darab.', '<b>Ratio</b> a : b — find the value of <b>one part</b> first, then multiply.'),
        L('<b>Kadaran</b> — cari nilai <b>satu unit</b> (harga sebuah, jarak sejam), kemudian darab.', '<b>Proportion</b> — find the value of <b>one unit</b> (price of one, distance in one hour), then multiply.'),
        L('Nisbah ditulis dalam bentuk termudah (6 : 9 = 2 : 3).', 'Write ratios in simplest form (6 : 9 = 2 : 3).'),
      ],
      model: (b) => [
        () => model(L('Nisbah guli merah kepada guli biru ialah 2 : 3. Ada 10 biji guli merah. Berapakah guli biru?', 'The ratio of red to blue marbles is 2 : 3. There are 10 red marbles. How many blue marbles are there?'), [[L('Satu bahagian = 10 ÷ 2 = 5', 'One part = 10 ÷ 2 = 5'), 'K1'], ['5 × 3 = <b>15</b>', 'N1']], L('15 biji', '15 marbles')),
        () => model(L('Nisbah guli merah kepada guli biru ialah 2 : 3. Ada 10 biji guli merah. Berapakah guli biru?', 'The ratio of red to blue marbles is 2 : 3. There are 10 red marbles. How many blue marbles are there?'), [[L('Satu bahagian = 10 ÷ 2 = 5', 'One part = 10 ÷ 2 = 5'), 'K1'], ['5 × 3 = <b>15</b>', 'N1']], L('15 biji', '15 marbles')),
        () => model(L('Harga 3 buah buku ialah RM18. Berapakah harga 7 buah buku yang sama?', '3 books cost RM18. What is the price of 7 of the same books?'), [[L('Harga sebuah = RM18 ÷ 3 = RM6', 'Price of one = RM18 ÷ 3 = RM6'), 'K1'], ['RM6 × 7', 'K1'], ['= <b>RM42</b>', 'N1']], 'RM42'),
      ][b](),
      keys: () => [[L('koordinat (x, y)', 'coordinates (x, y)'), L('melintang dahulu, kemudian menegak', 'across first, then up')], [L('nisbah a : b', 'ratio a : b'), L('satu bahagian dahulu', 'one part first')], [L('kadar / setiap', 'rate / each'), L('satu unit dahulu', 'one unit first')]],
      lose: () => [
        L('Menulis koordinat terbalik (y, x).', 'Writing coordinates the wrong way round (y, x).'),
        L('Menambah nisbah terus tanpa mencari satu bahagian.', 'Using the ratio numbers directly without finding one part.'),
        L('Tidak permudahkan nisbah.', 'Not simplifying the ratio.'),
      ],
    },
    data: {
      vis: (b) => [() => SV.colMul(4, 2) || '', () => SV.colAdd(30, 15), () => SV.longDiv(320, 4)][b](),
      steps: () => [
        L('Baca <b>tajuk</b>, <b>petunjuk/kekunci</b> dan <b>skala</b> dahulu (cth. 1 gambar = 2 biji).', 'Read the <b>title</b>, the <b>key</b> and the <b>scale</b> first (e.g. 1 picture = 2 items).'),
        L('Gunakan pembaris untuk membaca ketinggian palang dengan tepat.', 'Use a ruler to read the height of a bar exactly.'),
        L('<b>Min (purata)</b> = jumlah semua nilai ÷ bilangan nilai.', '<b>Mean (average)</b> = sum of all values ÷ number of values.'),
        L('Peluang: “pasti”, “mungkin”, “mustahil” — fikir berapa banyak cara ia boleh berlaku.', 'Chance: “certain”, “possible”, “impossible” — think about how many ways it can happen.'),
      ],
      model: (b) => [
        () => model(L('Dalam piktograf, setiap 🍎 mewakili 2 biji epal. Kelas A ada 4 🍎. Berapakah biji epal Kelas A?', 'In a pictograph, each 🍎 stands for 2 apples. Class A has 4 🍎. How many apples does Class A have?'), [['4 × 2', 'K1'], ['= <b>8</b>', 'N1']], L('8 biji epal', '8 apples')),
        () => model(L('Carta palang menunjukkan buku dibaca: Isnin 12, Selasa 18, Rabu 15. Berapakah jumlah buku dibaca?', 'A bar chart shows books read: Monday 12, Tuesday 18, Wednesday 15. How many books were read altogether?'), [['12 + 18 + 15', 'K1'], ['= <b>45</b>', 'N1']], L('45 buah buku', '45 books')),
        () => model(L('Markah 4 orang murid ialah 70, 85, 90 dan 75. Hitung min markah.', 'Four pupils scored 70, 85, 90 and 75. Find the mean score.'), [['70 + 85 + 90 + 75 = 320', 'K1'], ['320 ÷ 4', 'K1'], ['= <b>80</b>', 'N1']], '80'),
      ][b](),
      keys: () => [[L('jumlah', 'total'), '+'], [L('beza / lebih banyak', 'difference / how many more'), '−'], [L('min / purata', 'mean / average'), L('jumlah ÷ bilangan', 'sum ÷ count')], [L('mod', 'mode'), L('paling kerap', 'most often')]],
      lose: () => [
        L('Lupa skala/kekunci piktograf (kira gambar sahaja).', 'Forgetting the pictograph key (only counting pictures).'),
        L('Membaca palang yang salah atau garis skala yang salah.', 'Reading the wrong bar or the wrong scale line.'),
        L('Membahagi min dengan bilangan yang salah.', 'Dividing the mean by the wrong count.'),
      ],
    },
    kbat: {
      vis: (b) => [() => SV.colSub(12, 2), () => SV.colSub(50, 24) + SV.colSub(26, 6), () => SV.pattern([3, 7, 15, 31], 63)][b](),
      steps: () => [
        L('Fahami: apa yang <b>diberi</b>? Apa yang <b>ditanya</b>? Tulis kedua-duanya.', 'Understand: what is <b>given</b>? What is <b>asked</b>? Write both down.'),
        L('Pilih strategi: <b>lukis gambar rajah</b>, buat <b>jadual</b>, cari <b>pola</b>, <b>cuba jaya</b>, atau <b>kerja ke belakang</b>.', 'Choose a strategy: <b>draw a diagram</b>, make a <b>table</b>, find a <b>pattern</b>, <b>guess and check</b>, or <b>work backwards</b>.'),
        L('Selesaikan langkah demi langkah — setiap langkah betul boleh dapat <b>K1</b>.', 'Solve step by step — every correct step can earn <b>K1</b>.'),
        L('Semak: adakah jawapan masuk akal? Masukkan semula ke dalam soalan.', 'Check: does the answer make sense? Put it back into the question.'),
      ],
      model: (b) => [
        () => model(L('Ada 3 kotak. Setiap kotak berisi 4 biji kek. Ibu makan 2 biji. Berapakah kek yang tinggal?', 'There are 3 boxes with 4 cakes in each. Mother eats 2. How many cakes are left?'), [['3 × 4 = 12', 'K1'], ['12 − 2', 'K1'], ['= <b>10</b>', 'N1']], L('10 biji kek', '10 cakes')),
        () => model(L('Ahmad ada RM50. Dia membeli 3 buah buku berharga RM8 setiap satu dan sebuah beg. Bakinya RM6. Berapakah harga beg itu?', 'Ahmad has RM50. He buys 3 books at RM8 each and a bag. He has RM6 left. How much is the bag?'), [['3 × RM8 = RM24', 'K1'], ['RM50 − RM24 − RM6', 'K1'], ['= <b>RM20</b>', 'N1']], 'RM20'),
        () => model(L('Cari nombor seterusnya: 3, 7, 15, 31, …', 'Find the next number: 3, 7, 15, 31, …'), [[L('Beza: 4, 8, 16 → beza digandakan setiap kali', 'Differences: 4, 8, 16 → the difference doubles each time'), 'K1'], [L('Beza seterusnya = 32', 'Next difference = 32'), 'K1'], ['31 + 32 = <b>63</b>', 'N1']], '63'),
      ][b](),
      keys: () => [[L('pola / urutan', 'pattern / sequence'), L('cari beza', 'find the difference')], [L('baki … selepas', 'left … after'), L('kerja ke belakang', 'work backwards')], [L('paling banyak / sedikit', 'most / least'), L('buat jadual', 'make a table')]],
      lose: () => [
        L('Terus meneka jawapan tanpa jalan kira — markah K hilang.', 'Guessing the answer with no working — K marks are lost.'),
        L('Hanya menyelesaikan separuh soalan (soalan KBAT selalunya 2–3 langkah).', 'Solving only half the question (HOTS questions usually have 2–3 steps).'),
        L('Tidak menyemak sama ada jawapan munasabah.', 'Not checking if the answer is reasonable.'),
      ],
    },
  };

  window.EXAMTIPS = function (t, id) {
    const x = T[id]; if (!x) return '';
    const b = band(t);
    const keys = x.keys();
    return `<section class="xm" id="examTop">
      <h4 class="xm-h">🎯 ${L('Cara Menjawab & Dapat Markah', 'How to Answer & Score Marks')}</h4>
      <div class="xm-marks">
        <div><span class="mk">K1</span> ${L('<b>Markah kaedah</b> — untuk setiap langkah/ayat matematik yang betul.', '<b>Method mark</b> — for each correct step / mathematical sentence.')}</div>
        <div><span class="mk n">N1</span> ${L('<b>Markah jawapan</b> — jawapan akhir betul <b>beserta unit</b> (cm, RM, minit…).', '<b>Answer mark</b> — the correct final answer <b>with its unit</b> (cm, RM, minutes…).')}</div>
        <div class="fine">💡 ${L('Walaupun jawapan akhir salah, jalan kira yang betul masih boleh dapat markah K1. Jadi <b>sentiasa tunjukkan jalan kira</b>!', 'Even if the final answer is wrong, correct working can still earn K1 marks. So <b>always show your working</b>!')}</div>
      </div>
      <div class="nbox xm-steps"><div class="nbox-t">🪜 ${L('Langkah menjawab', 'Steps to answer')}</div><ol>${li(x.steps())}</ol></div>
      <div class="nbox xm-box"><div class="nbox-t">📝 ${L('Contoh jawapan penuh markah', 'A full-marks answer')}</div>${x.model(b)}${window.SV && x.vis ? `<div class="xm-vis"><div class="xm-vt">👀 ${L('Lihat bagaimana nombor bergerak', 'See how the numbers move')}</div>${x.vis(b)}</div>` : ''}</div>
      <div class="xm-grid">
        <div class="nbox xm-keys"><div class="nbox-t">🔑 ${L('Kata kunci', 'Key words')}</div><table class="ntable xm-t"><tr><th>${L('Jika soalan sebut…', 'If the question says…')}</th><th>${L('Maksudnya', 'It means')}</th></tr>${keys.map(([a, c]) => `<tr><td>${a}</td><td><b>${c}</b></td></tr>`).join('')}</table></div>
        <div class="nbox salah"><div class="nbox-t">⚠️ ${L('Markah hilang jika…', 'You lose marks if…')}</div><ul>${li(x.lose())}</ul></div>
      </div>
      <div class="nbox tip"><div class="nbox-t">✅ ${L('Tip soalan objektif (pilih A, B, C, D)', 'Objective question tips (choose A, B, C, D)')}</div><ul>${li([
        L('<b>Anggar</b> jawapan dahulu, kemudian pilih jawapan yang paling hampir.', '<b>Estimate</b> the answer first, then choose the closest option.'),
        L('<b>Buang</b> pilihan yang mustahil (unit salah, terlalu besar/kecil).', '<b>Cross out</b> impossible options (wrong unit, far too big/small).'),
        L('Jangan biarkan soalan kosong — pilih jawapan terbaik.', 'Don\'t leave a question blank — choose your best answer.'),
      ])}</ul></div>
      <div class="nbox ingat"><div class="nbox-t">⏱️ ${L('Sebelum hantar kertas', 'Before you hand in your paper')}</div><ul class="xm-check">${li([
        L('Sudah jawab semua soalan?', 'Answered every question?'),
        L('Jalan kira ditunjukkan untuk soalan subjektif?', 'Working shown for subjective questions?'),
        L('Unit ditulis (cm, kg, RM, minit…)?', 'Units written (cm, kg, RM, minutes…)?'),
        L('Pecahan/nisbah dalam bentuk termudah?', 'Fractions/ratios in simplest form?'),
        L('Semak semula dengan operasi songsang?', 'Checked again with the inverse operation?'),
      ])}</ul></div>
    </section>`;
  };
})();

/* Kad Legenda Matematik / Maths Legends card album — collectible rewards for secondary pupils.
   Famous numbers, ideas and mathematicians (emoji art, no photos) with a true fun fact. BM / EN. */
(function () {
  const L = (a, b) => window.L(a, b);
  // [id, art, accessory, rarity, nameMS, nameEN, factMS, factEN, sound]   rarity: 1 biasa, 2 jarang, 3 epik, 4 legenda
  const RAW = [
    ['sifar', '0️⃣', '✨', 1, 'Sifar', 'Zero', 'Brahmagupta (628 M) antara yang terawal menulis peraturan operasi dengan sifar.', 'Brahmagupta (628 CE) was among the first to write rules for calculating with zero.', 'boing'],
    ['pi', '🥧', 'π', 1, 'Pi', 'Pi', 'π = lilitan ÷ diameter ≈ 3.14159… dan digitnya tidak pernah berulang.', 'π = circumference ÷ diameter ≈ 3.14159… and its digits never repeat.', 'chomp'],
    ['infiniti', '♾️', '🌌', 1, 'Infiniti', 'Infinity', 'Ada lebih banyak nombor nyata daripada nombor bulat — kedua-duanya infinit!', 'There are more real numbers than whole numbers — yet both are infinite!', 'bubble'],
    ['perdana', '🔐', '7', 1, 'Nombor Perdana', 'Prime Numbers', 'Kata laluan bank dan WhatsApp dilindungi oleh nombor perdana yang sangat besar.', 'Bank and messaging encryption is protected by very large prime numbers.', 'kaching'],
    ['segitiga', '🔺', '📐', 1, 'Segi Tiga', 'Triangle', 'Segi tiga ialah bentuk paling kukuh — sebab itu jambatan penuh dengannya.', 'Triangles are the most rigid shape — that is why bridges are full of them.', 'honk'],
    ['bulatan', '⭕', '🎯', 1, 'Bulatan', 'Circle', 'Untuk perimeter yang sama, bulatan memberi luas paling besar.', 'For the same perimeter, a circle encloses the largest area.', 'boing'],
    ['kubus', '🧊', '🎲', 1, 'Kubus', 'Cube', 'Kiub Rubik mempunyai lebih 43 kuintilion susunan.', 'A Rubik\'s cube has over 43 quintillion arrangements.', 'squeak'],
    ['graf', '📈', '🚀', 1, 'Graf', 'Graph', 'Kecerunan graf jarak–masa memberitahu laju — itulah cara app peta mengira ETA.', 'The gradient of a distance–time graph is speed — how map apps estimate your ETA.', 'trumpet'],
    ['dadu', '🎲', '🍀', 1, 'Dadu', 'Dice', 'Jumlah 7 ialah hasil paling kerap apabila dua dadu dilambung (6 daripada 36).', 'A total of 7 is the most likely result with two dice (6 out of 36).', 'chirp'],
    ['peratus', '💯', '🏷️', 1, 'Peratus', 'Percent', '"Per cent" bermaksud "per seratus" dalam bahasa Latin.', '"Per cent" comes from the Latin for "per hundred".', 'kaching'],
    ['kalkulator', '🧮', '⚡', 1, 'Sempoa', 'Abacus', 'Sempoa telah digunakan lebih 2 000 tahun sebelum kalkulator elektronik.', 'The abacus was used for over 2 000 years before electronic calculators.', 'cluck'],
    ['venn', '🟣', '🔵', 1, 'Gambar Rajah Venn', 'Venn Diagram', 'Dinamakan sempena John Venn yang memperkenalkannya pada tahun 1880.', 'Named after John Venn, who introduced it in 1880.', 'bubble'],
    ['matriks', '🔢', '🎮', 1, 'Matriks', 'Matrix', 'Setiap kali watak permainan video berputar, komputer mendarab matriks.', 'Every time a game character turns, the computer multiplies matrices.', 'buzz'],
    ['sudut', '📐', '🧭', 1, 'Darjah', 'Degree', 'Bulatan dibahagi 360° mungkin kerana orang Babylon menggunakan asas 60.', 'Circles have 360° possibly because the Babylonians counted in base 60.', 'hoot'],
    ['heksagon', '🐝', '⬡', 2, 'Heksagon Lebah', 'Honeycomb Hexagon', 'Lebah membina sarang heksagon kerana ia menggunakan paling sedikit lilin.', 'Bees build hexagons because they use the least wax for the space.', 'buzz'],
    ['fibonacci', '🐚', '🌻', 2, 'Jujukan Fibonacci', 'Fibonacci Sequence', '1, 1, 2, 3, 5, 8, 13… muncul dalam biji bunga matahari dan sisik nanas.', '1, 1, 2, 3, 5, 8, 13… appears in sunflower seeds and pineapple scales.', 'chirp'],
    ['phi', '🌀', 'φ', 2, 'Nisbah Emas', 'Golden Ratio', 'φ ≈ 1.618. Nisbah dua nombor Fibonacci berturutan semakin hampir kepadanya.', 'φ ≈ 1.618. Ratios of consecutive Fibonacci numbers get closer and closer to it.', 'fanfare'],
    ['e', '📈', 'e', 2, 'Nombor e', 'The Number e', 'e ≈ 2.718 muncul dalam faedah kompaun yang dikompaun berterusan.', 'e ≈ 2.718 appears in interest compounded continuously.', 'kaching'],
    ['akar2', '⬛', '√2', 2, 'Punca Kuasa Dua 2', 'Square Root of 2', '√2 ialah pepenjuru segi empat sama bersisi 1 — dan ia tidak boleh ditulis sebagai pecahan.', '√2 is the diagonal of a unit square — and it cannot be written as a fraction.', 'squeak'],
    ['mobius', '♾️', '🎗️', 2, 'Jalur Möbius', 'Möbius Strip', 'Jalur dengan satu permukaan sahaja. Potong di tengah — ia tidak terbelah dua!', 'A strip with only one side. Cut it down the middle — it does not split in two!', 'splash'],
    ['koch', '❄️', '🔁', 2, 'Kepingan Salji Koch', 'Koch Snowflake', 'Perimeternya infinit tetapi luasnya terhingga.', 'Its perimeter is infinite but its area is finite.', 'chirp'],
    ['binari', '💻', '01', 2, 'Asas Dua', 'Binary', 'Semua foto, lagu dan mesej dalam telefon anda disimpan sebagai 0 dan 1.', 'Every photo, song and message on your phone is stored as 0s and 1s.', 'buzz'],
    ['googol', '🔟', '💥', 2, 'Googol', 'Googol', 'Googol = 10¹⁰⁰. Nama Google diilhamkan daripadanya.', 'A googol = 10¹⁰⁰. Google\'s name was inspired by it.', 'trumpet'],
    ['pascal3', '🔺', '🔢', 2, 'Segi Tiga Pascal', 'Pascal\'s Triangle', 'Setiap nombor ialah hasil tambah dua nombor di atasnya — ia menyorok jujukan Fibonacci!', 'Each number is the sum of the two above — it even hides the Fibonacci sequence!', 'honk'],
    ['khwarizmi', '📜', '🌙', 3, 'Al-Khwarizmi', 'Al-Khwarizmi', 'Perkataan "algebra" berasal daripada kitabnya al-Jabr, dan "algoritma" daripada namanya.', 'The word "algebra" comes from his book al-Jabr, and "algorithm" from his name.', 'fanfare'],
    ['pythagoras', '📐', '🏛️', 3, 'Pythagoras', 'Pythagoras', 'a² + b² = c² dinamakan sempenanya, walaupun orang Babylon sudah tahu lebih awal.', 'a² + b² = c² is named after him, though the Babylonians knew it earlier.', 'hoot'],
    ['euclid', '📘', '📏', 3, 'Euclid', 'Euclid', 'Bukunya "Elements" digunakan untuk mengajar geometri selama lebih 2 000 tahun.', 'His book "Elements" was used to teach geometry for over 2 000 years.', 'hoot'],
    ['hypatia', '🔭', '⭐', 3, 'Hypatia', 'Hypatia', 'Ahli matematik dan astronomi wanita terkenal di Alexandria sekitar tahun 400 M.', 'A famous woman mathematician and astronomer in Alexandria around 400 CE.', 'chirp'],
    ['leonardo', '🐇', '🔢', 3, 'Fibonacci (Leonardo)', 'Fibonacci (Leonardo)', 'Bukunya Liber Abaci (1202) memperkenalkan angka 0–9 kepada Eropah.', 'His book Liber Abaci (1202) introduced the digits 0–9 to Europe.', 'boing'],
    ['descartes', '🗺️', '✖️', 3, 'René Descartes', 'René Descartes', 'Satah Cartes (x, y) dinamakan sempenanya.', 'The Cartesian (x, y) plane is named after him.', 'snore'],
    ['pascal', '🎲', '🧮', 3, 'Blaise Pascal', 'Blaise Pascal', 'Bersama Fermat, dia mengasaskan teori kebarangkalian pada tahun 1654.', 'With Fermat, he founded probability theory in 1654.', 'chirp'],
    ['newton', '🍎', '🌍', 3, 'Isaac Newton', 'Isaac Newton', 'Mencipta kalkulus (bersama Leibniz) untuk menerangkan gerakan planet.', 'Invented calculus (as did Leibniz) to explain how planets move.', 'chomp'],
    ['ada', '💻', '⚙️', 3, 'Ada Lovelace', 'Ada Lovelace', 'Menulis algoritma komputer pertama yang diterbitkan, pada tahun 1843.', 'Wrote the first published computer algorithm, in 1843.', 'buzz'],
    ['khayyam', '🌙', '📅', 3, 'Omar Khayyam', 'Omar Khayyam', 'Menyelesaikan persamaan kubik secara geometri dan memperbaiki kalendar.', 'Solved cubic equations geometrically and reformed the calendar.', 'hoot'],
    ['biruni', '⛰️', '🌍', 3, 'Al-Biruni', 'Al-Biruni', 'Menganggar jejari Bumi menggunakan trigonometri dari puncak gunung.', 'Estimated the Earth\'s radius using trigonometry from a mountain top.', 'roar'],
    ['noether', '🔄', '⚛️', 3, 'Emmy Noether', 'Emmy Noether', 'Teoremnya menghubungkan simetri dengan hukum keabadian dalam fizik.', 'Her theorem links symmetry to conservation laws in physics.', 'bubble'],
    ['katherine', '🚀', '🛰️', 3, 'Katherine Johnson', 'Katherine Johnson', 'Pengiraannya membantu NASA menghantar John Glenn mengorbit Bumi pada 1962.', 'Her calculations helped NASA send John Glenn into orbit in 1962.', 'trumpet'],
    ['ramanujan', '🚕', '1729', 4, 'Srinivasa Ramanujan', 'Srinivasa Ramanujan', '1729 ialah nombor terkecil yang ialah hasil tambah dua kuasa tiga dalam dua cara.', '1729 is the smallest number that is a sum of two cubes in two ways.', 'fanfare'],
    ['gauss', '👑', '5050', 4, 'Carl Gauss', 'Carl Gauss', 'Semasa kecil, dia menjumlahkan 1 + 2 + … + 100 = 5050 dalam beberapa saat.', 'As a boy he added 1 + 2 + … + 100 = 5050 in moments.', 'fanfare'],
    ['archimedes', '🛁', 'π', 4, 'Archimedes', 'Archimedes', 'Membuktikan π terletak di antara 3 10/71 dan 3 1/7 menggunakan poligon 96 sisi.', 'Proved π lies between 3 10/71 and 3 1/7 using 96-sided polygons.', 'splash'],
    ['euler', '🧠', 'e^iπ', 4, 'Leonhard Euler', 'Leonhard Euler', 'e^(iπ) + 1 = 0 menghubungkan lima nombor terpenting dalam satu persamaan.', 'e^(iπ) + 1 = 0 links the five most important numbers in one equation.', 'fanfare'],
    ['mirzakhani', '🏅', '🌀', 4, 'Maryam Mirzakhani', 'Maryam Mirzakhani', 'Wanita pertama memenangi Pingat Fields (2014), "Hadiah Nobel" matematik.', 'The first woman to win the Fields Medal (2014), maths\' "Nobel Prize".', 'fanfare'],
    // 20 more (Dec 2026)
    ['samadengan', '🟰', '⚖️', 1, 'Tanda Sama Dengan', 'Equals Sign', 'Robert Recorde mencipta tanda = pada 1557: "tiada dua benda lebih sama daripada dua garis selari".', 'Robert Recorde invented the = sign in 1557: "no two things can be more equal than two parallel lines".', 'kaching'],
    ['negatif', '➖', '🌡️', 1, 'Nombor Negatif', 'Negative Numbers', 'Sekitar 2000 tahun lalu, ahli matematik China mengira dengan batang merah (positif) dan hitam (negatif).', 'About 2,000 years ago, Chinese mathematicians counted with red rods (positive) and black rods (negative).', 'boing'],
    ['pecahan', '🍕', '½', 1, 'Pecahan', 'Fractions', 'Orang Mesir purba menulis pecahan sebagai hasil tambah pecahan unit, contohnya 3/4 = 1/2 + 1/4.', 'Ancient Egyptians wrote fractions as sums of unit fractions, e.g. 3/4 = 1/2 + 1/4.', 'chomp'],
    ['piramid', '🏜️', '📏', 1, 'Piramid', 'Pyramid', 'Isipadu piramid = ⅓ × luas tapak × tinggi — tepat sepertiga prisma yang sama tapak dan tinggi.', 'A pyramid\'s volume = ⅓ × base area × height — exactly a third of the prism with the same base and height.', 'boing'],
    ['sfera', '🌐', '🫧', 1, 'Sfera', 'Sphere', 'Buih sabun berbentuk sfera kerana sfera memuatkan isipadu terbesar untuk luas permukaan terkecil.', 'Soap bubbles are spheres: a sphere holds the most volume for the least surface area.', 'bubble'],
    ['statistik', '📊', '🧮', 1, 'Min, Median, Mod', 'Mean, Median, Mode', 'Median tidak terjejas oleh nilai ekstrem — sebab itu gaji median sering dilaporkan.', 'The median is not pulled by extreme values — that is why median salaries are often reported.', 'kaching'],
    ['peluang', '🪙', '🎯', 1, 'Kebarangkalian', 'Probability', 'Syiling adil: peluang "kepala" tetap 1/2 walaupun "bunga" keluar 5 kali berturut-turut.', 'A fair coin: the chance of heads is still 1/2, even after five tails in a row.', 'kaching'],
    ['vektor', '➡️', '🧭', 1, 'Vektor', 'Vectors', 'Vektor ada magnitud dan arah — juruterbang menggunakannya untuk mengira kesan angin.', 'Vectors have size and direction — pilots use them to work out the effect of wind.', 'boing'],
    ['logaritma', '🪵', 'log', 2, 'Logaritma', 'Logarithms', 'John Napier menerbitkan logaritma pada 1614 untuk mempercepat pengiraan astronomi.', 'John Napier published logarithms in 1614 to speed up astronomical calculations.', 'chirp'],
    ['kalkulus', '📉', '∫', 2, 'Kalkulus', 'Calculus', 'Newton dan Leibniz membangunkan kalkulus secara berasingan pada abad ke-17.', 'Newton and Leibniz developed calculus independently in the 17th century.', 'fanfare'],
    ['khayalan', '👻', 'i', 2, 'Nombor Khayalan', 'Imaginary Numbers', 'i ialah punca kuasa dua −1; jurutera elektrik menggunakannya setiap hari untuk arus ulang-alik.', 'i is the square root of −1; electrical engineers use it every day for alternating current.', 'bubble'],
    ['sempurna', '💎', '6', 2, 'Nombor Sempurna', 'Perfect Numbers', '6 = 1 + 2 + 3 dan 28 = 1 + 2 + 4 + 7 + 14: jumlah faktornya sama dengan nombor itu sendiri.', '6 = 1 + 2 + 3 and 28 = 1 + 2 + 4 + 7 + 14: the factors add up to the number itself.', 'kaching'],
    ['fraktal', '🥦', '🔁', 2, 'Fraktal', 'Fractals', 'Brokoli Romanesco ialah fraktal semula jadi: setiap kuntum kecil menyerupai keseluruhannya.', 'Romanesco broccoli is a natural fractal: each little floret looks like the whole.', 'chirp'],
    ['teselasi', '🧩', '⬢', 2, 'Teselasi', 'Tessellation', 'Hanya segi tiga, segi empat sama dan heksagon sekata boleh menutup lantai tanpa ruang kosong.', 'Only regular triangles, squares and hexagons can tile a floor with no gaps.', 'boing'],
    ['kodqr', '🔳', '📱', 2, 'Kod QR', 'QR Codes', 'Kod QR masih boleh diimbas walaupun hampir 30% rosak, berkat matematik pembetulan ralat.', 'A QR code can still scan with nearly 30% damaged, thanks to error-correction maths.', 'kaching'],
    ['fermat', '📝', '🔢', 3, 'Pierre de Fermat', 'Pierre de Fermat', 'Dia menulis "teorem terakhir" di tepi buku pada 1637; buktinya hanya ditemui oleh Andrew Wiles pada 1994.', 'He scribbled his "last theorem" in a book margin in 1637; Andrew Wiles only proved it in 1994.', 'fanfare'],
    ['turing', '🔐', '💻', 3, 'Alan Turing', 'Alan Turing', 'Turing membantu memecahkan kod Enigma dalam Perang Dunia Kedua dan meletakkan asas sains komputer.', 'Turing helped break the Enigma code in World War II and laid the foundations of computer science.', 'kaching'],
    ['germain', '📚', '✉️', 3, 'Sophie Germain', 'Sophie Germain', 'Dia belajar matematik secara rahsia dan berutus surat dengan ahli matematik menggunakan nama "Monsieur LeBlanc".', 'She studied maths in secret and wrote to mathematicians under the name "Monsieur LeBlanc".', 'chirp'],
    ['aryabhata', '🪐', 'π', 3, 'Aryabhata', 'Aryabhata', 'Pada 499 M, Aryabhata menganggarkan π ≈ 3.1416 dan menyatakan bahawa Bumi berputar pada paksinya.', 'In 499 CE, Aryabhata estimated π ≈ 3.1416 and stated that the Earth spins on its axis.', 'fanfare'],
    ['alkashi', '🔭', 'π', 4, 'Jamshid al-Kashi', 'Jamshid al-Kashi', 'Pada 1424, al-Kashi mengira π tepat hingga 16 tempat perpuluhan — rekod dunia selama hampir 200 tahun.', 'In 1424, al-Kashi computed π correctly to 16 decimal places — a world record for nearly 200 years.', 'fanfare'],
  ];
  const RARITY = { 1: ['Biasa', 'Common', '#8aa0b8'], 2: ['Jarang', 'Rare', '#36b37e'], 3: ['Epik', 'Epic', '#6554c0'], 4: ['Legenda', 'Legend', '#ffab00'] };
  const list = RAW.map(([id, a, x, r, nm, ne, jm, je, snd]) => ({ id, a, x, r, snd, get name() { return L(nm, ne); }, get joke() { return L(jm, je); } }));
  const byId = Object.fromEntries(list.map((s) => [s.id, s]));
  const tilt = (id) => ((id.charCodeAt(0) + id.length * 7) % 7) - 3;
  function pick(luck = 0) {
    const w = { 1: 60 - luck * 12, 2: 28 + luck * 4, 3: 10 + luck * 5, 4: 2 + luck * 3 };
    let r = Math.random() * (w[1] + w[2] + w[3] + w[4]), rar = 1;
    for (const k of [1, 2, 3, 4]) { r -= w[k]; if (r <= 0) { rar = k; break; } }
    const pool = list.filter((s) => s.r === rar); return pool[Math.floor(Math.random() * pool.length)];
  }
  // ---- card tiers: the same card again upgrades it. Base (Common) → Silver (Rare) → Gold (Epic) → Prismatic (Legendary).
  // Rarer cards upgrade with fewer copies.
  const NEED = { 1: [1, 3, 6, 10], 2: [1, 3, 5, 8], 3: [1, 2, 4, 6], 4: [1, 2, 3, 5] };
  const STAGE = [['Asas', 'Base', '◆'], ['Perak', 'Silver', '🥈'], ['Emas', 'Gold', '🥇'], ['Prisma', 'Prismatic', '💎']];
  const stageOf = (s, n) => { const t = NEED[s.r] || NEED[1]; let k = 0; t.forEach((need, i) => { if (n >= need) k = i; }); return k; };
  const nextNeed = (s, n) => { const t = NEED[s.r] || NEED[1], k = stageOf(s, n); return k >= 3 ? 0 : t[k + 1]; };
  const num = (id) => String(list.findIndex((x) => x.id === id) + 1).padStart(3, '0');
  function html(s, { locked = false, count = 0, big = false } = {}) {
    if (locked) { const col = RARITY[s.r][2]; return `<div class="stk locked" style="--rc:${col};--tilt:${tilt(s.id)}deg"><span class="stk-no">#${num(s.id)}</span><div class="stk-art"><span class="stk-a">${s.a}</span></div><div class="stk-n">???</div><div class="stk-f">${L('Kekerapan', 'Rarity')}: ${'◆'.repeat(s.r)}${'◇'.repeat(4 - s.r)}</div></div>`; }
    const n = Math.max(1, count), k = stageOf(s, n), [sm, se, si] = STAGE[k], [rm, re, col] = RARITY[k + 1], nx = nextNeed(s, n), prev = k ? (NEED[s.r] || NEED[1])[k] : 0;
    const bar = nx ? `<div class="stk-grow" title="${L('Dapat kad sama untuk naik taraf', 'Get the same card to upgrade')}"><i style="width:${Math.round(((n - prev) / (nx - prev)) * 100)}%"></i><span>${n}/${nx} → ${STAGE[k + 1][2]} ${L(STAGE[k + 1][0], STAGE[k + 1][1])}</span></div>` : `<div class="stk-grow max"><i style="width:100%"></i><span>💎 ${L('Tahap tertinggi', 'Max tier')}</span></div>`;
    return `<div class="stk ${big ? 'big' : ''} t${k} r${k + 1}" data-act="stksnd" data-id="${s.id}" data-n="${n}" role="button" title="🔊" style="--rc:${col};--tilt:${tilt(s.id)}deg">
      <i class="stk-foil"></i>${k === 3 ? '<i class="stk-sp"></i><i class="stk-sp"></i><i class="stk-sp"></i>' : ''}<span class="stk-no">#${num(s.id)}</span><span class="stk-stage">${si} ${L(sm, se)}</span>${count > 1 ? `<span class="stk-c">×${count}</span>` : ''}
      <div class="stk-art"><span class="stk-a">${s.a}</span><span class="stk-x">${s.x}</span></div>
      <div class="stk-n">${s.name}</div><div class="stk-j">${s.joke}</div><div class="stk-r">${'★'.repeat(k + 1)} ${L(rm, re)}</div>${bar}</div>`;
  }
  const sound = (id, n) => { const s = byId[id]; if (s && window.SFX) SFX.animal(s.snd, stageOf(s, Math.max(1, +n || 1))); };
  window.STICKERS = { list, byId, pick, html, RARITY, sound, STAGE, NEED, stageOf, nextNeed };
})();

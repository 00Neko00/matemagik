/* Pelekat Haiwan / Animal Sticker Album — collectible rewards.
   Original funny maths animals (emoji art + captions), BM / EN. */
(function () {
  const L = (a, b) => window.L(a, b);
  // [id, animal, accessory, rarity, nameMS, nameEN, jokeMS, jokeEN]   rarity: 1 biasa, 2 jarang, 3 epik, 4 legenda
  const RAW = [
    ['kucing', '🐱', '🕶️', 1, 'Kucing Cool', 'Cool Cat', 'Sifir 9? Senang je, bro.', 'Nine times table? Easy, bro.'],
    ['ayam', '🐔', '🧮', 1, 'Ayam Kalkulator', 'Calculator Chicken', 'Kokok! 7 × 8 = 56!', 'Cluck! 7 × 8 = 56!'],
    ['katak', '🐸', '👑', 2, 'Raja Katak', 'Frog King', 'Lompat 5-5 sampai 100.', 'I hop in 5s all the way to 100.'],
    ['kambing', '🐐', '🏆', 3, 'Kambing GOAT', 'The GOAT', 'Greatest Of All Tahun.', 'Greatest Of All Time-tables.'],
    ['monyet', '🐒', '🍌', 1, 'Monyet Pecahan', 'Fraction Monkey', 'Separuh pisang untuk kamu. 1/2 je!', 'Half a banana for you. Just 1/2!'],
    ['siput', '🐌', '✅', 1, 'Siput Sabar', 'Patient Snail', 'Lambat tak apa, asal semak jawapan.', 'Slow is fine — just check your answer.'],
    ['itik', '🦆', '🔢', 1, 'Itik Ikut Tertib', 'Orderly Duck', 'Satu, dua, tiga… susun menaik!', 'One, two, three… ascending order!'],
    ['lembu', '🐄', '📏', 1, 'Lembu Ukur', 'Measuring Cow', 'Moo-lah besar, 1 m = 100 cm.', 'Moo-ve on: 1 m = 100 cm.'],
    ['anjing', '🐶', '🧢', 1, 'Anjing Kira', 'Counting Pup', 'Woof = 1, woof woof = 2.', 'Woof = 1, woof woof = 2.'],
    ['ketam', '🦀', '🗺️', 2, 'Ketam Koordinat', 'Coordinate Crab', 'Jalan tepi dulu (x), baru naik (y)!', 'Sideways first (x), then up (y)!'],
    ['gajah', '🐘', '🧠', 2, 'Gajah Ingat Sifir', 'Elephant Memory', 'Gajah tak pernah lupa sifir.', 'An elephant never forgets a times table.'],
    ['panda', '🐼', '•', 1, 'Panda Perpuluhan', 'Decimal Panda', 'Hitam, putih, titik sebaris.', 'Black, white, decimal points in line.'],
    ['penguin', '🐧', '🧊', 1, 'Penguin Peratus', 'Percent Penguin', '100% sejuk, 0% malas.', '100% cool, 0% lazy.'],
    ['burunghantu', '🦉', '🎓', 3, 'Burung Hantu KBAT', 'HOTS Owl', 'Fikir dulu, baru jawab. Hoo!', 'Think first, then answer. Hoo!'],
    ['musang', '🦊', '⏰', 1, 'Musang Jam', 'Clockwork Fox', 'Pukul berapa? Masa belajar!', 'What time is it? Study time!'],
    ['beruang', '🐻', '⭕', 1, 'Beruang Bundar', 'Round-off Bear', 'Saya suka nombor bulat-bulat.', 'I love nicely rounded numbers.'],
    ['koala', '🐨', '💤', 1, 'Koala Mengantuk', 'Sleepy Koala', 'Lima minit lagi… 300 saat je.', 'Five more minutes… only 300 seconds.'],
    ['singa', '🦁', '👑', 3, 'Singa Sifir', 'Times-Table Lion', 'Raja segala sifir. ROAR!', 'King of all times tables. ROAR!'],
    ['zirafah', '🦒', '📊', 2, 'Zirafah Carta', 'Bar-Chart Giraffe', 'Palang saya paling tinggi.', 'My bar is the tallest.'],
    ['kudabelang', '🦓', '〰️', 1, 'Kuda Belang Selari', 'Parallel Zebra', 'Belang saya garis selari.', 'My stripes are parallel lines.'],
    ['badakair', '🦛', '⚖️', 2, 'Badak Air Berat', 'Heavy Hippo', 'Jisim saya 1 500 kg. Bukan gram!', 'I weigh 1 500 kg. Not grams!'],
    ['unta', '🐫', '🔁', 1, 'Unta Unit', 'Unit Camel', 'Tukar unit dulu, baru kira.', 'Convert the units first, then count.'],
    ['kanggaru', '🦘', '➕', 1, 'Kanggaru Pola', 'Pattern Kangaroo', 'Lompat 3, lompat 3, lompat 3…', 'Hop 3, hop 3, hop 3…'],
    ['arnab', '🐰', '✖️', 2, 'Arnab Darab', 'Multiplying Bunny', 'Kami membiak cepat — macam darab!', 'We multiply fast!'],
    ['tupai', '🐿️', '💰', 2, 'Tupai Simpan', 'Saver Squirrel', 'Simpan duit, dapat faedah.', 'Save money, earn interest.'],
    ['landak', '🦔', '📐', 1, 'Landak Tirus', 'Acute Hedgehog', 'Sudut tirus di mana-mana!', 'Acute angles everywhere!'],
    ['kelawar', '🦇', '🌙', 2, 'Kelawar Jam 2300', 'Night Bat', 'Jam 2300 pun masih ulang kaji.', 'Still revising at 2300 hours.'],
    ['sotong', '🐙', '8️⃣', 2, 'Sotong Sifir 8', 'Eight-Times Octopus', '8 kaki, sifir 8 hafal.', '8 legs, 8 times table memorised.'],
    ['jerung', '🦈', '🍽️', 3, 'Jerung Soalan', 'Question Shark', 'Saya makan soalan susah.', 'I eat hard questions for lunch.'],
    ['paus', '🐳', '💯', 2, 'Paus Terbesar', 'Biggest Whale', 'Nombor paling besar? Saya!', 'The greatest number? Me!'],
    ['lumbalumba', '🐬', '🎯', 1, 'Lumba-lumba Tepat', 'Bullseye Dolphin', 'Lompat terus ke jawapan betul.', 'Jumps straight to the right answer.'],
    ['flamingo', '🦩', '⚖️', 2, 'Flamingo Seimbang', 'Balanced Flamingo', 'Kiri = kanan. Seimbang!', 'Left side = right side. Balanced!'],
    ['merak', '🦚', '✨', 3, 'Merak Perimeter', 'Perimeter Peacock', 'Bulu saya keliling penuh.', 'My feathers go all the way round.'],
    ['kakaktua', '🦜', '🔁', 1, 'Kakak Tua Ulang Kaji', 'Revision Parrot', 'Ulang kaji! Ulang kaji!', 'Revise! Revise!'],
    ['lebah', '🐝', '⬡', 2, 'Lebah Heksagon', 'Hexagon Bee', 'Rumah saya ada 6 sisi.', 'My house has 6 sides.'],
    ['kumbang', '🐞', '7️⃣', 2, 'Kumbang Perdana', 'Prime Ladybird', '7 titik — nombor perdana!', '7 spots — a prime number!'],
    ['ramarama', '🦋', '🪞', 1, 'Rama-rama Simetri', 'Symmetry Butterfly', 'Kiri sama dengan kanan.', 'My left matches my right.'],
    ['buaya', '🐊', '>', 3, 'Buaya Lebih Besar', 'Greater-Than Croc', 'Mulut saya makan nombor besar!', 'My jaws eat the bigger number!'],
    ['ikan', '🐟', '½', 1, 'Ikan Separuh', 'Half Fish', '1/2 goreng, 1/2 bakar.', '1/2 fried, 1/2 grilled.'],
    ['kancil', '🦌', '💡', 3, 'Sang Kancil Bijak', 'Clever Mousedeer', 'Akal lebih penting daripada saiz.', 'Brains beat size every time.'],
    ['harimau', '🐯', '🇲🇾', 4, 'Harimau Malaya', 'Malayan Tiger', 'Semangat juara! Rawr 100%!', 'Champion spirit! Rawr 100%!'],
    ['orangutan', '🦧', '📚', 4, 'Orang Utan Ulat Buku', 'Bookworm Orangutan', 'Hutan Borneo, otak pun hebat.', 'From Borneo, with a big brain.'],
    ['penyu', '🐢', '🚀', 4, 'Penyu Roket', 'Rocket Turtle', 'Perlahan tapi tak pernah salah.', 'Slow but never wrong.'],
    ['kenyalang', '🦤', '🏅', 4, 'Burung Kenyalang Emas', 'Golden Hornbill', 'Lencana emas untuk si pintar.', 'A gold medal for a bright mind.'],
    // 20 more (Dec 2026): Malaysian & sea animals
    ['kerbau', '🐃', '🌾', 1, 'Kerbau Kira Petak', 'Paddy Buffalo', 'Sawah 10 petak × 10 = 100 petak!', '10 rows of paddy × 10 = 100 plots!'],
    ['cicak', '🦎', '⏱️', 1, 'Cicak Pantas', 'Speedy Gecko', 'Cak cak! 60 saat = 1 minit.', 'Chik chik! 60 seconds = 1 minute.'],
    ['merpati', '🕊️', '✉️', 1, 'Merpati Pos', 'Postal Pigeon', 'Hantar jawapan ke kotak yang betul.', 'Delivering answers to the right box.'],
    ['ikanbadut', '🐠', '⬆️', 1, 'Ikan Badut Bundar', 'Round-up Clownfish', '4.6? Bundarkan jadi 5!', '4.6? Round it up to 5!'],
    ['semut', '🐜', '🔟', 1, 'Semut Kumpul Sepuluh', 'Grouping Ant', 'Kumpul 10-10, senang kira.', 'Group in tens, easy to count.'],
    ['cengkerik', '🦗', '🎵', 1, 'Cengkerik Irama', 'Rhythm Cricket', 'Krik-krik-krik: pola 3!', 'Chirp-chirp-chirp: a pattern of 3!'],
    ['kuda', '🐎', '🏁', 1, 'Kuda Laju', 'Speedy Horse', 'Laju = jarak ÷ masa. Yeehaa!', 'Speed = distance ÷ time. Yeehaa!'],
    ['biribiri', '🐑', '☁️', 1, 'Biri-biri Kira', 'Counting Sheep', 'Kira sampai 100 sebelum tidur.', 'Count to 100 before bed.'],
    ['ularsawa', '🐍', '📏', 2, 'Ular Sawa Panjang', 'Long Python', 'Panjang saya 6 m = 600 cm!', 'I am 6 m = 600 cm long!'],
    ['udanggalah', '🦞', '➗', 2, 'Udang Galah Bahagi', 'Dividing Prawn', 'Sepit saya bahagi sama rata.', 'My claws share things equally.'],
    ['sotongdakwat', '🦑', '✒️', 2, 'Sotong Dakwat', 'Inky Squid', 'Tulis jalan kerja dengan dakwat!', 'Show your working in ink!'],
    ['buntal', '🐡', '✖️2', 2, 'Buntal Ganda Dua', 'Doubling Puffer', 'Bila takut, saya jadi 2 kali ganda!', 'When scared, I double in size!'],
    ['angsa', '🦢', '2️⃣', 2, 'Angsa Nombor Dua', 'Number-Two Swan', 'Leher saya macam nombor 2.', 'My neck looks like a number 2.'],
    ['anjinglaut', '🦭', '⚽', 2, 'Anjing Laut Imbang', 'Balancing Seal', 'Imbang bola, imbang persamaan.', 'Balance the ball, balance the equation.'],
    ['helang', '🦅', '🔭', 3, 'Helang Pandangan Atas', 'Eagle-Eye', 'Saya nampak pelan dari atas!', 'I see the plan view from above!'],
    ['kongkang', '🦥', '🌙', 3, 'Kongkang Teliti', 'Careful Loris', 'Perlahan, teliti, tepat.', 'Slow, careful, correct.'],
    ['memerang', '🦦', '🪨', 3, 'Memerang Timbang Batu', 'Stone-Weighing Otter', '4 batu × 250 g = 1 kg.', 'Four 250 g stones = 1 kg.'],
    ['oborobor', '🪼', '💡', 3, 'Obor-obor Bercahaya', 'Glowing Jellyfish', 'Terang macam idea KBAT!', 'Bright like a HOTS idea!'],
    ['harimaubintang', '🐆', '🌟', 4, 'Harimau Dahan', 'Clouded Leopard', 'Senyap mencari, pantas mengira.', 'Silent searching, lightning counting.'],
    ['badaksumbu', '🦏', '🛡️', 4, 'Badak Sumbu Sumatera', 'Sumatran Rhino', 'Jarang macam nombor perdana gergasi!', 'As rare as a giant prime number!'],
  ];
  const SOUND = {"kerbau": "moo", "cicak": "chirp", "merpati": "coo", "ikanbadut": "bubble", "semut": "squeak", "cengkerik": "chirp", "kuda": "neigh", "biribiri": "baa", "ularsawa": "hiss", "udanggalah": "chomp", "sotongdakwat": "bubble", "buntal": "boing", "angsa": "honk", "anjinglaut": "woof", "helang": "screech", "kongkang": "snore", "memerang": "squeak", "oborobor": "bubble", "harimaubintang": "growl", "badaksumbu": "grunt", "kucing": "meow", "ayam": "cluck", "katak": "ribbit", "kambing": "baa", "monyet": "squeak", "siput": "boing", "itik": "quack", "lembu": "moo", "anjing": "woof", "ketam": "chomp", "gajah": "trumpet", "panda": "grunt", "penguin": "honk", "burunghantu": "hoot", "musang": "squeak", "beruang": "growl", "koala": "snore", "singa": "roar", "zirafah": "boing", "kudabelang": "honk", "badakair": "grunt", "unta": "grunt", "kanggaru": "boing", "arnab": "squeak", "tupai": "kaching", "landak": "squeak", "kelawar": "chirp", "sotong": "bubble", "jerung": "chomp", "paus": "splash", "lumbalumba": "chirp", "flamingo": "honk", "merak": "fanfare", "kakaktua": "chirp", "lebah": "buzz", "kumbang": "buzz", "ramarama": "chirp", "buaya": "chomp", "ikan": "bubble", "kancil": "squeak", "harimau": "roar", "orangutan": "trumpet", "penyu": "bubble", "kenyalang": "fanfare"};
  const RARITY = { 1: ['Biasa', 'Common', '#8bc34a'], 2: ['Jarang', 'Rare', '#4c9aff'], 3: ['Epik', 'Epic', '#a259ff'], 4: ['Legenda', 'Legendary', '#ffb300'] };
  const list = RAW.map(([id, a, x, r, nm, ne, jm, je]) => ({ id, a, x, r, snd: SOUND[id] || 'boing', get name() { return L(nm, ne); }, get joke() { return L(jm, je); } }));
  const byId = Object.fromEntries(list.map((s) => [s.id, s]));
  const tilt = (id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0; return ((h % 9) - 4) * 0.9; };

  function pick(luck = 0) {
    // luck 0..2 boosts the chance of rarer stickers
    const w = { 1: 60 - luck * 12, 2: 28 + luck * 4, 3: 10 + luck * 5, 4: 2 + luck * 3 };
    let r = Math.random() * (w[1] + w[2] + w[3] + w[4]), rar = 1;
    for (const k of [1, 2, 3, 4]) { r -= w[k]; if (r <= 0) { rar = k; break; } }
    const pool = list.filter((s) => s.r === rar);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---- growth: the same sticker again feeds the animal. Baby (Common) → Young (Rare) → Adult (Epic) → Legendary.
  // Rarer finds need fewer copies to grow.
  const NEED = { 1: [1, 3, 6, 10], 2: [1, 3, 5, 8], 3: [1, 2, 4, 6], 4: [1, 2, 3, 5] };
  const STAGE = [['Bayi', 'Baby', '🍼'], ['Remaja', 'Young', '🌱'], ['Dewasa', 'Adult', '💪'], ['Legenda', 'Legendary', '👑']];
  const BABY = { ayam: '🐣', ramarama: '🐛', kumbang: '🐛' };
  const stageOf = (s, n) => { const t = NEED[s.r] || NEED[1]; let k = 0; t.forEach((need, i) => { if (n >= need) k = i; }); return k; };
  const nextNeed = (s, n) => { const t = NEED[s.r] || NEED[1], k = stageOf(s, n); return k >= 3 ? 0 : t[k + 1]; };
  function html(s, { locked = false, count = 0, big = false } = {}) {
    if (locked) { const col = RARITY[s.r][2]; return `<div class="stk locked" style="--rc:${col};--tilt:${tilt(s.id)}deg"><div class="stk-art"><span class="stk-a">${s.a}</span><span class="stk-egg">🥚</span></div><div class="stk-n">???</div><div class="stk-f">${L('Peluang jumpa', 'Find chance')}: ${'💎'.repeat(s.r)}${'·'.repeat(4 - s.r)}</div><div class="stk-f">${L('Belum menetas', 'Not hatched yet')}</div></div>`; }
    const n = Math.max(1, count), k = stageOf(s, n), [sm, se, si] = STAGE[k], [rm, re, col] = RARITY[k + 1], nx = nextNeed(s, n);
    const face = k === 0 && BABY[s.id] ? BABY[s.id] : s.a, prev = k ? (NEED[s.r] || NEED[1])[k] : 0;
    const bar = nx ? `<div class="stk-grow" title="${L('Dapat pelekat sama untuk membesar', 'Get the same sticker to grow')}"><i style="width:${Math.round(((n - prev) / (nx - prev)) * 100)}%"></i><span>${n}/${nx} → ${STAGE[k + 1][2]} ${L(STAGE[k + 1][0], STAGE[k + 1][1])}</span></div>` : `<div class="stk-grow max"><i style="width:100%"></i><span>👑 ${L('Tahap maksimum!', 'Fully grown!')}</span></div>`;
    return `<div class="stk ${big ? 'big' : ''} g${k} r${k + 1}" data-act="stksnd" data-id="${s.id}" data-n="${n}" role="button" title="🔊" style="--rc:${col};--tilt:${tilt(s.id)}deg">
      <span class="stk-stage">${si} ${L(sm, se)}</span>${count > 1 ? `<span class="stk-c">×${count}</span>` : ''}
      <div class="stk-art">${k === 3 ? '<i class="stk-aura"></i><i class="stk-sp"></i><i class="stk-sp"></i><i class="stk-sp"></i>' : ''}<span class="stk-a">${face}</span>${k === 0 ? '<span class="stk-x baby">🍼</span>' : `<span class="stk-x">${s.x}</span>`}${k === 3 ? '<span class="stk-crown">👑</span>' : ''}</div>
      <div class="stk-n">${s.name}</div><div class="stk-j">“${s.joke}”</div><div class="stk-r">${'★'.repeat(k + 1)} ${L(rm, re)}</div>${bar}</div>`;
  }

  const sound = (id, n) => { const s = byId[id]; if (s && window.SFX) SFX.animal(s.snd, stageOf(s, Math.max(1, +n || 1))); };
  window.STICKERS = { list, byId, pick, html, RARITY, sound, STAGE, NEED, stageOf, nextNeed };
})();

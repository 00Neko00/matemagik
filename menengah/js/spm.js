/* Kertas gaya SPM (format 1449 mulai 2021) — soalan asal, BUKAN kertas sebenar LP.
   Kertas 1: 40 objektif, 1 j 30 min, 40 markah.
   Kertas 2: Bahagian A 10 soalan (40 m), B 5 soalan (45 m), C pilih 1 daripada 2 (15 m); 2 j 30 min.
   Bank soalan berstruktur ditulis tangan + soalan berstruktur dijana daripada penjana bab. */
(function () {
  const { R, fmt, RM, frac, fr, N, P, poly, mcq, round } = window.ENGINE;
  const V = window.V; const L = (a, b) => window.L(a, b);
  const mat = (rows) => `<span class="mat">${rows.map((r) => `<span>${r.map((x) => `<i>${typeof x === 'number' ? fmt(x) : x}</i>`).join('')}</span>`).join('')}</span>`;
  // part: { t, m, a, s: [[step, tag]] }
  const pt = (t, m, a, s) => ({ t, m, a, s });

  const BANK = [
    // ---------------- BAHAGIAN A (≈4 markah) ----------------
    { sec: 'A', ch: '4-c1', q: () => L('Selesaikan persamaan kuadratik berikut:', 'Solve the following quadratic equation:') + '<div class="bignum small">2x² + 5x = 12</div>', parts: [
      pt('', 4, 'x = 3/2, x = −4', [['2x² + 5x − 12 = 0', 'K1'], ['(2x − 3)(x + 4) = 0', 'K1'], ['x = 3/2', 'N1'], ['x = −4', 'N1']])] },
    { sec: 'A', ch: '4-c1', q: () => L('Panjang sebuah segi empat tepat ialah (2x + 1) cm dan lebarnya (x − 2) cm. Luasnya ialah 25 cm².', 'A rectangle has length (2x + 1) cm and width (x − 2) cm. Its area is 25 cm².'), parts: [
      pt(L('(a) Tunjukkan bahawa 2x² − 3x − 27 = 0.', '(a) Show that 2x² − 3x − 27 = 0.'), 1, L('terbukti', 'shown'), [['(2x + 1)(x − 2) = 25 → 2x² − 3x − 2 = 25 → 2x² − 3x − 27 = 0', 'K1']]),
      pt(L('(b) Seterusnya, cari panjang segi empat tepat itu.', '(b) Hence, find the length of the rectangle.'), 3, '10 cm', [['(2x − 9)(x + 3) = 0', 'K1'], [L('x = 9/2 (x = −3 ditolak)', 'x = 9/2 (x = −3 rejected)'), 'K1'], [L('Panjang = 2(4.5) + 1 = 10 cm', 'Length = 2(4.5) + 1 = 10 cm'), 'N1']])] },
    { sec: 'A', ch: '1-c6', q: () => L('Hitung nilai x dan y yang memuaskan persamaan linear serentak berikut:', 'Calculate the values of x and y that satisfy the simultaneous linear equations:') + '<div class="bignum small">3x − 2y = 14<br>x + 4y = −7</div>', parts: [
      pt('', 4, 'x = 3, y = −5/2', [[L('(1) × 2: 6x − 4y = 28', '(1) × 2: 6x − 4y = 28'), 'K1'], ['7x = 21', 'K1'], ['x = 3', 'N1'], ['y = −5/2', 'N1']])] },
    { sec: 'A', ch: '5-c2', q: () => L('Diberi matriks A = ', 'Given matrix A = ') + mat([[4, -3], [2, 1]]) + '.', parts: [
      pt(L('(a) Cari matriks songsang bagi A.', '(a) Find the inverse of A.'), 2, `1/10 ${mat([[1, 3], [-2, 4]])}`, [[L('Penentu = 4(1) − (−3)(2) = 10', 'Determinant = 4(1) − (−3)(2) = 10'), 'K1'], [`A⁻¹ = ${fr(1, 10)} ${mat([[1, 3], [-2, 4]])}`, 'N1']]),
      pt(L('(b) Seterusnya, dengan kaedah matriks, selesaikan 4x − 3y = 5 dan 2x + y = 5.', '(b) Hence, using matrices, solve 4x − 3y = 5 and 2x + y = 5.'), 3, 'x = 2, y = 1', [[`${mat([['x'], ['y']])} = ${fr(1, 10)} ${mat([[1, 3], [-2, 4]])} ${mat([[5], [5]])}`, 'K1'], ['= ' + fr(1, 10) + ' ' + mat([[20], [10]]), 'K1'], ['x = 2, y = 1', 'N1']])] },
    { sec: 'A', ch: '4-c4', q: () => L('Diberi set semesta ξ = {x : 1 ≤ x ≤ 15, x ialah integer}, set P = {gandaan 3}, set Q = {nombor perdana}.', 'Given ξ = {x : 1 ≤ x ≤ 15, x is an integer}, P = {multiples of 3}, Q = {prime numbers}.'), parts: [
      pt(L('(a) Senaraikan semua unsur P ∩ Q.', '(a) List all elements of P ∩ Q.'), 1, '{3}', [['P = {3, 6, 9, 12, 15}, Q = {2, 3, 5, 7, 11, 13} → P ∩ Q = {3}', 'P1']]),
      pt(L("(b) Cari n(P ∪ Q)'.", "(b) Find n((P ∪ Q)')."), 2, '5', [['n(P ∪ Q) = 5 + 6 − 1 = 10', 'K1'], ["n((P ∪ Q)') = 15 − 10 = 5", 'N1']]),
      pt(L('(c) Lukis gambar rajah Venn dan lorek P ∩ Q\'.', '(c) Draw a Venn diagram and shade P ∩ Q\'.'), 1, V.venn(['P', 'Q'], {}, ['a']), [[L('Kawasan P sahaja dilorek', 'Region P only shaded'), 'P1']])] },
    { sec: 'A', ch: '4-c3', q: () => L('(a) Tentukan sama ada pernyataan berikut benar atau palsu: <i>"Semua nombor perdana ialah nombor ganjil."</i>', '(a) State whether the statement is true or false: <i>"All prime numbers are odd."</i>'), parts: [
      pt('', 1, L('Palsu', 'False'), [[L('Palsu (2 ialah nombor perdana genap)', 'False (2 is an even prime)'), 'P1']]),
      pt(L('(b) Tulis kontrapositif bagi: <i>"Jika x = 5, maka 2x = 10."</i> Nyatakan nilai kebenarannya.', '(b) Write the contrapositive of: <i>"If x = 5, then 2x = 10."</i> State its truth value.'), 2, L('Jika 2x ≠ 10, maka x ≠ 5; Benar', 'If 2x ≠ 10, then x ≠ 5; True'), [[L('Jika 2x ≠ 10, maka x ≠ 5', 'If 2x ≠ 10, then x ≠ 5'), 'P1'], [L('Benar', 'True'), 'P1']]),
      pt(L('(c) Lengkapkan hujah. Premis 1: Jika ABC ialah segi tiga sama sisi, maka setiap sudutnya 60°. Premis 2: ______. Kesimpulan: ABC bukan segi tiga sama sisi.', '(c) Complete the argument. Premise 1: If ABC is equilateral, each angle is 60°. Premise 2: ______. Conclusion: ABC is not equilateral.'), 1, L('Bukan setiap sudut ABC ialah 60°', 'Not every angle of ABC is 60°'), [[L('Bukan setiap sudut ABC ialah 60°', 'Not every angle of ABC is 60°'), 'P1']])] },
    { sec: 'A', ch: '4-c2', q: () => L('(a) Ungkapkan 213<sub>5</sub> sebagai nombor dalam asas 10.', '(a) Express 213<sub>5</sub> as a number in base 10.'), parts: [
      pt('', 2, '58', [['2(25) + 1(5) + 3(1)', 'K1'], ['= 58', 'N1']]),
      pt(L('(b) Hitung 10111<sub>2</sub> + 1101<sub>2</sub>. Beri jawapan dalam asas 2.', '(b) Calculate 10111<sub>2</sub> + 1101<sub>2</sub>. Give the answer in base 2.'), 2, '100100<sub>2</sub>', [[L('23 + 13 = 36 (atau tambah lajur)', '23 + 13 = 36 (or column addition)'), 'K1'], ['100100<sub>2</sub>', 'N1']])] },
    { sec: 'A', ch: '5-c1', q: () => L('Diberi y berubah secara langsung dengan kuasa dua x dan secara songsang dengan z. y = 12 apabila x = 2 dan z = 3.', 'y varies directly as the square of x and inversely as z. y = 12 when x = 2 and z = 3.'), parts: [
      pt(L('(a) Ungkapkan y dalam sebutan x dan z.', '(a) Express y in terms of x and z.'), 2, `y = 9x²/z`, [[`y = ${fr('kx²', 'z')} → 12 = ${fr('k(4)', 3)}`, 'K1'], [`y = ${fr('9x²', 'z')}`, 'N1']]),
      pt(L('(b) Cari nilai z apabila y = 36 dan x = 4.', '(b) Find z when y = 36 and x = 4.'), 2, '4', [[`36 = ${fr('9(16)', 'z')}`, 'K1'], ['z = 4', 'N1']])] },
    { sec: 'A', ch: '4-c7', q: () => V.axes({ xmin: 0, xmax: 22, ymin: 0, ymax: 22, w: 280, h: 220, xstep: 2, xtick: 4, ystep: 2, ytick: 4, xlab: 't (s)', ylab: 'v (m/s)', segs: [{ x1: 0, y1: 8, x2: 6, y2: 20 }, { x1: 6, y1: 20, x2: 14, y2: 20, color: '#ff7a59' }, { x1: 14, y1: 20, x2: 20, y2: 0, color: '#12a594' }], pts: [{ x: 0, y: 8, label: '8' }, { x: 6, y: 20, label: '(6, 20)' }, { x: 14, y: 20, label: '(14, 20)' }, { x: 20, y: 0, label: '20', dy: -8 }] }) + L('Graf laju–masa menunjukkan gerakan sebuah zarah selama 20 saat.', 'The speed–time graph shows a particle\'s motion for 20 s.'), parts: [
      pt(L('(a) Nyatakan tempoh masa, dalam saat, zarah bergerak dengan laju seragam.', '(a) State the time, in seconds, the particle moves at uniform speed.'), 1, '8 s', [['14 − 6 = 8 s', 'P1']]),
      pt(L('(b) Hitung kadar perubahan laju dalam 6 saat pertama.', '(b) Calculate the rate of change of speed in the first 6 s.'), 2, '2 m/s²', [['(20 − 8) ÷ 6', 'K1'], ['= 2 m/s²', 'N1']]),
      pt(L('(c) Hitung jumlah jarak yang dilalui.', '(c) Calculate the total distance travelled.'), 2, '304 m', [['½(8 + 20)(6) + 8(20) + ½(6)(20)', 'K1'], ['84 + 160 + 60 = 304 m', 'N1']])] },
    { sec: 'A', ch: '3-c3', q: () => L('Puan Mei melabur RM20 000 dalam simpanan tetap pada kadar 3.5% setahun dikompaun setiap suku tahun.', 'Mrs Mei invests RM20 000 in a fixed deposit at 3.5% p.a. compounded quarterly.'), parts: [
      pt(L('(a) Hitung nilai matang selepas 3 tahun.', '(a) Calculate the maturity value after 3 years.'), 2, 'RM22 204.07', [['20 000(1 + 0.035/4)<sup>12</sup>', 'K1'], ['RM22 204.07', 'N1']]),
      pt(L('(b) Hitung jumlah faedah yang diperoleh.', '(b) Calculate the total interest earned.'), 1, 'RM2 204.07', [['22 204.07 − 20 000 = RM2 204.07', 'N1']])] },
    { sec: 'A', ch: '5-c3', q: () => L('Encik Hadi membeli polisi insurans perubatan dengan deduktibel RM400 setahun dan fasal ko-insurans 80/20. Kos rawatannya ialah RM12 400.', 'Mr Hadi has a medical policy with a RM400 annual deductible and an 80/20 co-insurance clause. His treatment costs RM12 400.'), parts: [
      pt(L('Hitung bayaran kos yang ditanggung oleh syarikat insurans dan oleh Encik Hadi.', 'Calculate the amount paid by the insurer and by Mr Hadi.'), 4, L('Syarikat RM9 600; Encik Hadi RM2 800', 'Insurer RM9 600; Mr Hadi RM2 800'), [['12 400 − 400 = 12 000', 'K1'], ['80% × 12 000', 'K1'], [L('Syarikat = RM9 600', 'Insurer = RM9 600'), 'N1'], [L('Encik Hadi = 400 + 2 400 = RM2 800', 'Mr Hadi = 400 + 2 400 = RM2 800'), 'N1']])] },
    { sec: 'A', ch: '3-c5', q: () => V.rightTri('12 cm', 'h', '', { angle: '35°', verts: ['Q', 'P', 'R'] }) + L('Rajah menunjukkan segi tiga bersudut tegak PQR.', 'The diagram shows a right-angled triangle PQR.'), parts: [
      pt(L('(a) Hitung tinggi h.', '(a) Calculate the height h.'), 2, '8.40 cm', [['tan 35° = h/12', 'K1'], ['h = 12 tan 35° = 8.40 cm', 'N1']]),
      pt(L('(b) Hitung panjang hipotenus PR.', '(b) Calculate the hypotenuse PR.'), 2, '14.65 cm', [['cos 35° = 12/PR', 'K1'], ['PR = 14.65 cm', 'N1']])] },
    { sec: 'A', ch: '4-c6', q: () => V.axes({ xmin: -1, xmax: 9, ymin: -1, ymax: 9, w: 260, h: 260, polys: [{ pts: [[0, 2], [0, 6], [4, 2]], fill: 'rgba(255,122,89,.35)' }], fns: [{ f: (x) => 6 - x, label: 'x + y = 6' }, { f: () => 2, label: 'y = 2', color: '#12a594', dash: true }] }) + L('Rajah menunjukkan rantau berlorek R.', 'The diagram shows a shaded region R.'), parts: [
      pt(L('(a) Tulis tiga ketaksamaan yang mentakrifkan rantau R.', '(a) Write three inequalities that define R.'), 3, 'y ≤ 6 − x, y &gt; 2, x ≥ 0', [['x + y ≤ 6', 'P1'], ['y &gt; 2', 'P1'], ['x ≥ 0', 'P1']]),
      pt(L('(b) Adakah titik (1, 4) berada dalam rantau R?', '(b) Is the point (1, 4) in R?'), 1, L('Ya', 'Yes'), [[L('1 + 4 = 5 ≤ 6, 4 &gt; 2, 1 ≥ 0 → Ya', '1 + 4 = 5 ≤ 6, 4 &gt; 2, 1 ≥ 0 → Yes'), 'P1']])] },
    { sec: 'A', ch: '3-c9', q: () => L('Garis lurus PQ melalui titik P(−2, 7) dan Q(4, −5).', 'The straight line PQ passes through P(−2, 7) and Q(4, −5).'), parts: [
      pt(L('(a) Cari persamaan garis lurus PQ.', '(a) Find the equation of PQ.'), 3, 'y = −2x + 3', [['m = (−5 − 7)/(4 + 2) = −2', 'K1'], ['7 = −2(−2) + c → c = 3', 'K1'], ['y = −2x + 3', 'N1']]),
      pt(L('(b) Nyatakan pintasan-x bagi PQ.', '(b) State the x-intercept of PQ.'), 1, '3/2', [['0 = −2x + 3 → x = 3/2', 'P1']])] },
    // ---------------- BAHAGIAN B (8–10 markah) ----------------
    { sec: 'B', ch: '4-c8', q: () => L('Data menunjukkan masa, dalam minit, yang diambil oleh 8 murid untuk menyiapkan teka silang kata:', 'The data show the time, in minutes, taken by 8 pupils to finish a crossword:') + '<div class="bignum small">12, 15, 9, 18, 14, 10, 16, 18</div>', parts: [
      pt(L('(a) Hitung min dan julat.', '(a) Calculate the mean and the range.'), 2, L('min = 14, julat = 9', 'mean = 14, range = 9'), [['112 ÷ 8 = 14', 'P1'], ['18 − 9 = 9', 'P1']]),
      pt(L('(b) Hitung varians dan sisihan piawai.', '(b) Calculate the variance and the standard deviation.'), 4, L('varians = 10.25, σ = 3.20', 'variance = 10.25, σ = 3.20'), [['Σx² = 1 650', 'K1'], ['σ² = 1 650/8 − 14²', 'K1'], ['= 10.25', 'N1'], ['σ = √10.25 = 3.20', 'N1']]),
      pt(L('(c) Setiap masa dikurangkan 2 minit. Nyatakan min dan sisihan piawai baharu.', '(c) Every time is reduced by 2 minutes. State the new mean and standard deviation.'), 2, L('min = 12, σ = 3.20', 'mean = 12, σ = 3.20'), [[L('min = 12', 'mean = 12'), 'P1'], [L('σ tidak berubah = 3.20', 'σ unchanged = 3.20'), 'P1']])] },
    { sec: 'B', ch: '4-c9', q: () => L('Kotak A mengandungi 3 kad merah dan 2 kad hijau. Kotak B mengandungi 4 kad merah dan 4 kad hijau. Sekeping kad dipilih secara rawak dari setiap kotak.', 'Box A has 3 red and 2 green cards. Box B has 4 red and 4 green cards. One card is picked at random from each box.'), parts: [
      pt(L('(a) Lukis gambar rajah pokok bagi peristiwa ini.', '(a) Draw a tree diagram for these events.'), 2, L('Cabang A: M 3/5, H 2/5; cabang B: M 1/2, H 1/2', 'A branches: R 3/5, G 2/5; B branches: R 1/2, G 1/2'), [[L('Cabang pertama betul', 'First branches correct'), 'P1'], [L('Cabang kedua betul', 'Second branches correct'), 'P1']]),
      pt(L('(b) Hitung kebarangkalian kedua-dua kad berwarna merah.', '(b) Find the probability that both cards are red.'), 2, '3/10', [['3/5 × 1/2', 'K1'], ['3/10', 'N1']]),
      pt(L('(c) Hitung kebarangkalian kedua-dua kad berlainan warna.', '(c) Find the probability that the cards are different colours.'), 3, '1/2', [['3/5 × 1/2 + 2/5 × 1/2', 'K2'], ['= 1/2', 'N1']]),
      pt(L('(d) Hitung kebarangkalian sekurang-kurangnya satu kad hijau.', '(d) Find the probability of at least one green card.'), 2, '7/10', [['1 − 3/10', 'K1'], ['7/10', 'N1']])] },
    { sec: 'B', ch: '5-c4', q: () => L('Encik Rahim menerima gaji tahunan RM78 000. Dia layak menuntut pelepasan: individu RM9 000, KWSP RM4 000, insurans hayat RM3 000, gaya hidup RM2 500. Dia membayar zakat RM600.', 'Mr Rahim earns RM78 000 a year. He may claim reliefs: individual RM9 000, EPF RM4 000, life insurance RM3 000, lifestyle RM2 500. He pays RM600 zakat.') + '<p class="fine">' + L('Guna jadual kadar cukai: 50 001 – 70 000 → RM1 500 + 11% atas baki.', 'Use the tax table: 50 001 – 70 000 → RM1 500 + 11% on the excess.') + '</p>', parts: [
      pt(L('(a) Hitung pendapatan bercukai.', '(a) Calculate the chargeable income.'), 2, 'RM59 500', [['9 000 + 4 000 + 3 000 + 2 500 = 18 500', 'K1'], ['78 000 − 18 500 = RM59 500', 'N1']]),
      pt(L('(b) Hitung cukai pendapatan sebelum zakat.', '(b) Calculate the income tax before zakat.'), 3, 'RM2 545', [['1 500 + 11% × (59 500 − 50 000)', 'K1'], ['1 500 + 1 045', 'K1'], ['= RM2 545', 'N1']]),
      pt(L('(c) Hitung cukai pendapatan yang perlu dibayar.', '(c) Calculate the income tax payable.'), 2, 'RM1 945', [['2 545 − 600', 'K1'], ['= RM1 945', 'N1']]),
      pt(L('(d) Nyatakan satu cara Encik Rahim boleh mengurangkan cukainya secara sah.', '(d) State one legal way for Mr Rahim to reduce his tax.'), 1, L('Tuntut pelepasan lain, cth. SSPN / pendidikan / derma diluluskan', 'Claim other reliefs, e.g. SSPN / education / approved donations'), [[L('Mana-mana jawapan munasabah', 'Any reasonable answer'), 'P1']])] },
    { sec: 'B', ch: '5-c5', q: () => V.grid({ min: -2, max: 10, size: 280, shapes: [{ pts: [[2, 2], [4, 2], [2, 4]], label: 'A' }, { pts: [[2, 2], [8, 2], [2, 8]], label: 'B' }], pts: [{ x: 2, y: 2, label: 'P(2, 2)', color: '#24304f' }] }) + L('Segi tiga B ialah imej segi tiga A di bawah satu pembesaran.', 'Triangle B is the image of triangle A under an enlargement.'), parts: [
      pt(L('(a) Huraikan selengkapnya pembesaran itu.', '(a) Describe the enlargement fully.'), 3, L('Pembesaran pada pusat (2, 2) dengan faktor skala 3', 'Enlargement about centre (2, 2), scale factor 3'), [[L('Pembesaran', 'Enlargement'), 'P1'], [L('pusat (2, 2)', 'centre (2, 2)'), 'P1'], [L('faktor skala 3', 'scale factor 3'), 'P1']]),
      pt(L('(b) Luas segi tiga A ialah 2 unit². Hitung luas kawasan B yang tidak bertindih dengan A.', '(b) The area of A is 2 unit². Find the area of B not covered by A.'), 3, L('16 unit²', '16 unit²'), [['3² × 2 = 18', 'K1'], ['18 − 2', 'K1'], ['= 16', 'N1']]),
      pt(L('(c) Nyatakan imej titik (4, 2) di bawah pantulan pada garis x = 2.', '(c) State the image of (4, 2) under reflection in x = 2.'), 2, '(0, 2)', [[L('jarak 2 unit di kanan → 2 unit di kiri', '2 units right → 2 units left'), 'K1'], ['(0, 2)', 'N1']])] },
    { sec: 'B', ch: '5-c6', q: () => L('(a) Lengkapkan jadual bagi y = 2 sin x + 1.', '(a) Complete the table for y = 2 sin x + 1.') + V.axes({ xmin: 0, xmax: 360, ymin: -1.5, ymax: 3.5, w: 300, h: 180, xstep: 45, xtick: 90, ystep: 0.5, ytick: 1, fns: [{ f: (x) => 2 * Math.sin((x * Math.PI) / 180) + 1 }] }), parts: [
      pt(L('Nilai y apabila x = 90°, 210°, 270°.', 'The values of y at x = 90°, 210°, 270°.'), 3, '3, 0, −1', [['x = 90°: 2(1) + 1 = 3', 'P1'], ['x = 210°: 2(−0.5) + 1 = 0', 'P1'], ['x = 270°: 2(−1) + 1 = −1', 'P1']]),
      pt(L('(b) Nyatakan amplitud dan kala graf.', '(b) State the amplitude and period of the graph.'), 2, L('amplitud 2, kala 360°', 'amplitude 2, period 360°'), [[L('amplitud = 2', 'amplitude = 2'), 'P1'], [L('kala = 360°', 'period = 360°'), 'P1']]),
      pt(L('(c) Cari nilai x apabila y = 0, 0° ≤ x ≤ 360°.', '(c) Find x when y = 0, 0° ≤ x ≤ 360°.'), 3, '210°, 330°', [['sin x = −0.5', 'K1'], [L('sudut rujukan 30°, sukuan III & IV', 'reference angle 30°, quadrants III & IV'), 'K1'], ['x = 210°, 330°', 'N1']])] },
    { sec: 'B', ch: '4-c5', q: () => V.network([['A', 5, 50], ['B', 35, 8], ['C', 35, 92], ['D', 70, 30], ['E', 95, 70]], [['A', 'B', 6], ['A', 'C', 4], ['B', 'C', 3], ['B', 'D', 5], ['C', 'D', 9], ['C', 'E', 12], ['D', 'E', 4]]) + L('Graf berpemberat menunjukkan jarak (km) antara lima kampung.', 'The weighted graph shows distances (km) between five villages.'), parts: [
      pt(L('(a) Nyatakan bilangan bucu dan tepi, dan hasil tambah darjah.', '(a) State the number of vertices, edges and the sum of degrees.'), 3, L('5 bucu, 7 tepi, 14', '5 vertices, 7 edges, 14'), [[L('5 bucu', '5 vertices'), 'P1'], [L('7 tepi', '7 edges'), 'P1'], ['2 × 7 = 14', 'P1']]),
      pt(L('(b) Cari laluan terpendek dari A ke E dan jaraknya.', '(b) Find the shortest route from A to E and its length.'), 3, 'A-B-D-E, 15 km', [[L('Senaraikan laluan, cth. A-C-E = 16, A-B-D-E = 15, A-C-B-D-E = 16', 'List routes, e.g. A-C-E = 16, A-B-D-E = 15, A-C-B-D-E = 16'), 'K2'], ['A-B-D-E = 15 km', 'N1']]),
      pt(L('(c) Lukis satu pokok yang merangkumi semua bucu dengan jumlah pemberat minimum. Nyatakan jumlahnya.', '(c) Draw a tree joining all vertices with minimum total weight. State the total.'), 3, '16 km', [[L('Pilih tepi terkecil tanpa litar: B-C 3, A-C 4, D-E 4, B-D 5', 'Pick smallest edges without cycles: B-C 3, A-C 4, D-E 4, B-D 5'), 'K2'], ['3 + 4 + 4 + 5 = 16 km', 'N1']])] },
    // ---------------- BAHAGIAN C (15 markah) ----------------
    { sec: 'C', ch: '4-c10', q: () => L('Cik Nadia, seorang pegawai muda, berpendapatan bersih RM4 500 sebulan. Perbelanjaan bulanannya: sewa RM900, ansuran kereta RM650, makanan RM800, utiliti RM250, petrol RM300, hiburan RM400, insurans RM150.', 'Ms Nadia, a young officer, earns RM4 500 net a month. Monthly spending: rent RM900, car instalment RM650, food RM800, utilities RM250, petrol RM300, entertainment RM400, insurance RM150.'), parts: [
      pt(L('(a) Kelaskan perbelanjaan kepada tetap dan tidak tetap, dan hitung jumlah setiap jenis.', '(a) Classify the expenses as fixed or variable and total each.'), 4, L('Tetap RM1 700; tidak tetap RM1 750', 'Fixed RM1 700; variable RM1 750'), [[L('Tetap: sewa, ansuran, insurans', 'Fixed: rent, instalment, insurance'), 'P1'], ['900 + 650 + 150 = RM1 700', 'N1'], [L('Tidak tetap: makanan, utiliti, petrol, hiburan', 'Variable: food, utilities, petrol, entertainment'), 'P1'], ['800 + 250 + 300 + 400 = RM1 750', 'N1']]),
      pt(L('(b) Hitung aliran tunai bulanan.', '(b) Calculate the monthly cash flow.'), 2, 'RM1 050', [['4 500 − 3 450', 'K1'], ['= RM1 050', 'N1']]),
      pt(L('(c) Dia mahu mengumpul dana kecemasan RM10 350 (3 bulan perbelanjaan) dalam 12 bulan. Adakah matlamat ini realistik? Tunjukkan pengiraan.', '(c) She wants a RM10 350 emergency fund (3 months of spending) in 12 months. Is this realistic? Show working.'), 3, L('Ya; perlu RM862.50 sebulan &lt; RM1 050', 'Yes; needs RM862.50 a month &lt; RM1 050'), [['10 350 ÷ 12 = 862.50', 'K1'], ['862.50 &lt; 1 050', 'K1'], [L('Realistik', 'Realistic'), 'N1']]),
      pt(L('(d) Jika dia mengurangkan hiburan sebanyak 25%, berapa bulan diperlukan untuk mencapai matlamat itu dengan menyimpan semua aliran tunai?', '(d) If she cuts entertainment by 25% and saves all her cash flow, how many months to reach the goal?'), 3, L('9 bulan', '9 months'), [['400 × 25% = 100 → ' + L('aliran tunai', 'cash flow') + ' = 1 150', 'K1'], ['10 350 ÷ 1 150 = 9', 'K1'], [L('9 bulan', '9 months'), 'N1']]),
      pt(L('(e) Cadangkan dua langkah lain untuk menambah baik pelan kewangannya.', '(e) Suggest two other steps to improve her financial plan.'), 3, L('cth. pendapatan sampingan; kurangkan perbelanjaan makanan; laburkan dalam ASB', 'e.g. side income; cut food spending; invest in a unit trust'), [[L('Cadangan 1 munasabah', 'Reasonable suggestion 1'), 'P1'], [L('Cadangan 2 munasabah', 'Reasonable suggestion 2'), 'P1'], [L('Justifikasi', 'Justification'), 'P1']])] },
    { sec: 'C', ch: '5-c7', q: () => L('Jadual menunjukkan jisim, dalam kg, 40 beg yang diperiksa di lapangan terbang.', 'The table shows the mass, in kg, of 40 bags checked at an airport.') + '<table class="ntable"><tr><th>' + L('Jisim (kg)', 'Mass (kg)') + '</th><th>5–9</th><th>10–14</th><th>15–19</th><th>20–24</th><th>25–29</th><th>30–34</th></tr><tr><td>' + L('Kekerapan', 'Frequency') + '</td><td>3</td><td>6</td><td>11</td><td>12</td><td>6</td><td>2</td></tr></table>', parts: [
      pt(L('(a) Nyatakan kelas mod.', '(a) State the modal class.'), 1, '20 – 24', [['20 – 24', 'P1']]),
      pt(L('(b) Hitung min anggaran jisim.', '(b) Calculate the estimated mean mass.'), 3, '18.75 kg', [[L('Titik tengah 7, 12, 17, 22, 27, 32', 'Midpoints 7, 12, 17, 22, 27, 32'), 'K1'], ['Σfx = 21 + 72 + 187 + 264 + 162 + 64 = 770', 'K1'], ['770 ÷ 40 = 19.25 kg', 'N1']]),
      pt(L('(c) Hitung sisihan piawai.', '(c) Calculate the standard deviation.'), 3, '6.06 kg', [['Σfx² = 147 + 864 + 3 179 + 5 808 + 4 374 + 2 048 = 16 420', 'K1'], ['σ² = 16 420/40 − 19.25² = 410.5 − 370.5625 = 39.94', 'K1'], ['σ = 6.32 kg', 'N1']]),
      pt(L('(d) Bina jadual kekerapan longgokan dan lukis ogif. Daripada ogif, anggarkan median.', '(d) Build a cumulative frequency table and draw an ogive. Estimate the median from it.'), 5, L('Median ≈ 19.5 kg', 'Median ≈ 19.5 kg'), [[L('Sempadan atas 9.5, 14.5, 19.5, 24.5, 29.5, 34.5', 'Upper boundaries 9.5, 14.5, 19.5, 24.5, 29.5, 34.5'), 'P1'], [L('Kekerapan longgokan 3, 9, 20, 32, 38, 40', 'Cumulative frequencies 3, 9, 20, 32, 38, 40'), 'P1'], [L('Skala & paksi betul', 'Correct scales & axes'), 'K1'], [L('Plot titik & lengkung licin', 'Points plotted & smooth curve'), 'K1'], [L('Median pada kekerapan 20 ≈ 19.5 kg', 'Median at cum. freq. 20 ≈ 19.5 kg'), 'N1']]),
      pt(L('(e) Syarikat penerbangan mengenakan caj untuk beg melebihi 25 kg. Anggarkan peratus beg yang dikenakan caj.', '(e) The airline charges for bags over 25 kg. Estimate the percentage of bags charged.'), 3, '≈ 17.5%', [[L('Daripada ogif, ≈ 33 beg ≤ 25 kg', 'From the ogive, ≈ 33 bags ≤ 25 kg'), 'K1'], ['40 − 33 = 7', 'K1'], ['7/40 × 100% ≈ 17.5%', 'N1']])] },
  ];

  // fix the (c) answer text of the grouped-data item to match its scheme
  BANK.forEach((it) => { if (it.ch === '5-c7') { it.parts[1].a = '19.25 kg'; it.parts[2].a = '6.32 kg'; } });

  const itemMarks = (it) => it.parts.reduce((a, p) => a + p.m, 0);

  // ---------- generated structured questions from chapter generators ----------
  function genStructured(chapters, target) {
    for (let tries = 0; tries < 40; tries++) {
      const ch = R.pick(chapters); const gens = ch.gens.map((g) => g[0]).concat(target >= 8 ? ch.kbat : []);
      const parts = []; const seen = new Set(); let m = 0, guard = 0;
      while (m < target && guard++ < 30) {
        let q; try { q = R.pick(gens)(); } catch (e) { continue; }
        if (q.objOnly || seen.has(q.q)) continue; seen.add(q.q);
        const mk = Math.min(target - m, Math.max(1, Math.min(q.kbat ? 4 : 3, q.steps.length)));
        const tags = q.steps.map(() => 'K1'); tags[tags.length - 1] = 'N1';
        let extra = q.steps.length - mk; for (let i = 0; i < tags.length - 1 && extra > 0; i++, extra--) tags[i] = '';
        parts.push(pt(q.q, mk, q.answer, q.steps.map((st, i) => [st, tags[i]]))); m += mk;
      }
      if (m === target && (parts.length >= 2 || target <= 3)) {
        if (parts.length > 1) parts.forEach((p, i) => { p.t = `<b>(${'abcdefg'[i]})</b> ` + p.t; });
        return { sec: target >= 12 ? 'C' : target >= 7 ? 'B' : 'A', ch: ch.key, gen: true, title: ch.title, q: () => '', parts };
      }
    }
    return null;
  }

  // ---------- paper builders ----------
  const chaptersFor = (forms) => forms.flatMap((f) => window.MM.forms[f]);
  function buildK1(forms, seed) {
    R.seed('K1|' + seed + '|' + forms.join(''));
    const chs = chaptersFor(forms); const out = []; const seen = new Set(); let g = 0;
    // weight upper forms more when the paper spans F1–F5 (like SPM)
    const pool = chs.flatMap((c) => Array(forms.length > 2 && c.form >= 4 ? 2 : 1).fill(c));
    while (out.length < 40 && g++ < 800) {
      const ch = R.pick(pool); const useK = out.length >= 32; // last questions harder
      const fn = useK && ch.kbat.length ? R.pick(ch.kbat) : R.pick(ch.gens)[0];
      let q; try { q = fn(); } catch (e) { continue; }
      const key = q.q.replace(/<svg[\s\S]*?<\/svg>/g, '') + q.answer; if (seen.has(key)) continue; seen.add(key);
      q.ch = ch.key; q.chTitle = ch.title; q.kbat = !!q.kbat || useK; out.push(q);
    }
    R.seed(null); return out;
  }
  function buildK2(forms, seed) {
    R.seed('K2|' + seed + '|' + forms.join(''));
    const keys = new Set(chaptersFor(forms).map((c) => c.key));
    const bank = BANK.filter((it) => keys.has(it.ch)).map((it) => (it.make ? Object.assign({ sec: it.sec, ch: it.ch, fresh: true }, it.make()) : it));
    const chs = chaptersFor(forms);
    // fill each section to its exact mark budget: some hand-written bank items + generated items
    const pickSec = (sec, n, budget, bankShare) => {
      let fromBank = R.shuffle(bank.filter((it) => it.sec === sec)).slice(0, Math.round(n * bankShare));
      const minEach = sec === 'C' ? 15 : sec === 'B' ? 6 : 3;
      while (fromBank.length && budget - fromBank.reduce((a, it) => a + itemMarks(it), 0) < (n - fromBank.length) * minEach) fromBank.pop();
      while (fromBank.length === n && fromBank.reduce((a, it) => a + itemMarks(it), 0) !== budget) fromBank.pop();
      let rest = budget - fromBank.reduce((a, it) => a + itemMarks(it), 0); const slots = n - fromBank.length; const out = [...fromBank];
      for (let k = 0; k < slots; k++) { const target = Math.floor(rest / (slots - k)); let g = null, guard = 0; while (!g && guard++ < 10) g = genStructured(chs, target); if (g) { out.push(g); rest -= target; } }
      return R.shuffle(out);
    };
    const C = pickSec('C', 2, 30, 0.5);
    const paper = { A: pickSec('A', 10, 40, 0.6), B: pickSec('B', 5, 45, 0.6), C };
    R.seed(null); return paper;
  }
  // SPM grade from percentage
  const GRADES = [[90, 'A+'], [80, 'A'], [70, 'A−'], [65, 'B+'], [60, 'B'], [55, 'C+'], [50, 'C'], [45, 'D'], [40, 'E'], [0, 'G']];
  const grade = (pc) => GRADES.find(([g]) => pc >= g)[1];

  window.SPM = { BANK, buildK1, buildK2, itemMarks, grade, GRADES, genStructured };
})();

/* MateMagik Menengah — more ORIGINAL SPM-style structured questions (Kertas 2).
   Written to follow the current SPM 1449 format and topic spread seen in recent state trial
   papers (consumer maths, sets & logic, networks, matrices, inequalities, data, transformations…).
   Every item draws fresh numbers each time; each part carries a K/N/P marking scheme.
   Nothing here is copied from any trial paper. */
(function () {
  const { R, fmt, round } = window.ENGINE;
  const L = (a, b) => window.L(a, b);
  const pt = (t, m, a, s) => ({ t, m, a, s });
  const n = (x, dp = 2) => fmt(round(x, dp));
  const rm = (x) => 'RM' + n(x);
  const big = (h) => `<div class="bignum small">${h}</div>`;
  const tbl = (head, rows) => `<table class="ntable"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const ITEMS = [];
  const add = (sec, ch, make) => ITEMS.push({ sec, ch, make: () => { const o = make(); return { q: () => o.q, parts: o.parts }; } });

  // ========================= BAHAGIAN A (3–5 markah) =========================
  // Quadratic: garden with a path
  add('A', '4-c1', () => {
    const w = R.pick([6, 8, 10, 12]), extra = R.pick([4, 6, 8]); const x = R.pick([4, 5, 6, 7, 8]);
    // rectangle (x + extra) by x  -> area A
    const A = (x + extra) * x;
    return { q: L(`Sebuah taman berbentuk segi empat tepat mempunyai panjang (x + ${extra}) m dan lebar x m. Luas taman itu ialah ${A} m². Encik Azman mahu memagar keliling taman itu.`, `A rectangular garden is (x + ${extra}) m long and x m wide. Its area is ${A} m². Mr Azman wants to fence round the garden.`), parts: [
      pt(L('(a) Bentukkan satu persamaan kuadratik dalam bentuk am.', '(a) Form a quadratic equation in general form.'), 2, `x² + ${extra}x − ${A} = 0`, [[`x(x + ${extra}) = ${A}`, 'K1'], [`x² + ${extra}x − ${A} = 0`, 'N1']]),
      pt(L('(b) Hitung panjang pagar yang diperlukan.', '(b) Calculate the length of fencing needed.'), 3, `${2 * (2 * x + extra)} m`, [[`(x − ${x})(x + ${x + extra}) = 0`, 'K1'], [L(`x = ${x} (x = −${x + extra} ditolak)`, `x = ${x} (x = −${x + extra} rejected)`), 'N1'], [`2(${x + extra} + ${x}) = ${2 * (2 * x + extra)} m`, 'N1']])] };
  });
  // Standard form + percentage judgement
  add('A', '3-c2', () => {
    const v = R.int(12, 48) / 10, e = R.pick([5, 6]); const views = v * 10 ** e; const likes = R.int(15, 60) * 100; const pc = (likes / views) * 100; const need = R.pick([1, 2, 3]);
    return { q: L(`Sebuah video sekolah ditonton sebanyak ${n(views, 0)} kali dan mendapat ${n(likes, 0)} tanda suka. Video layak ke peringkat akhir pertandingan jika peratus tanda suka sekurang-kurangnya ${need}% daripada tontonan.`, `A school video was watched ${n(views, 0)} times and received ${n(likes, 0)} likes. A video reaches the contest final if likes are at least ${need}% of views.`), parts: [
      pt(L('(a) Ungkapkan bilangan tontonan dalam bentuk piawai.', '(a) Write the number of views in standard form.'), 1, `${n(v, 1)} × 10<sup>${e}</sup>`, [[`${n(v, 1)} × 10<sup>${e}</sup>`, 'N1']]),
      pt(L('(b) Adakah video itu layak? Tunjukkan pengiraan anda.', '(b) Does the video qualify? Show your working.'), 3, pc >= need ? L('Layak', 'Qualifies') : L('Tidak layak', 'Does not qualify'), [[`${n(likes, 0)} / ${n(views, 0)} × 100`, 'K1'], [`${n(pc, 2)}%`, 'N1'], [pc >= need ? L(`${n(pc, 2)}% ≥ ${need}%, layak`, `${n(pc, 2)}% ≥ ${need}%, qualifies`) : L(`${n(pc, 2)}% < ${need}%, tidak layak`, `${n(pc, 2)}% < ${need}%, does not qualify`), 'P1']])] };
  });
  // Mean & median of 5 values
  add('A', '2-c12', () => {
    let d; do { d = Array.from({ length: 5 }, () => R.int(10, 30)); } while (d.reduce((a, b) => a + b) % 5);
    const s = [...d].sort((a, b) => a - b); const mean = d.reduce((a, b) => a + b) / 5; const add6 = R.int(31, 40);
    return { q: L(`Data berikut menunjukkan masa (minit) yang diambil oleh 5 orang murid untuk menyiapkan satu kuiz:`, `The data show the time (minutes) taken by 5 pupils to finish a quiz:`) + big(d.join(', ')), parts: [
      pt(L('(a) Nyatakan median.', '(a) State the median.'), 1, `${s[2]}`, [[`${s.join(', ')} → ${s[2]}`, 'N1']]),
      pt(L('(b) Hitung min.', '(b) Calculate the mean.'), 2, `${mean}`, [[`(${d.join(' + ')}) / 5`, 'K1'], [`${mean}`, 'N1']]),
      pt(L(`(c) Seorang murid lagi mengambil ${add6} minit. Adakah median berubah? Beri sebab.`, `(c) Another pupil took ${add6} minutes. Does the median change? Give a reason.`), 1, L('Ya', 'Yes'), [[L(`Ya; bilangan data menjadi genap, median = (${s[2]} + ${s[3]}) / 2 = ${n((s[2] + s[3]) / 2, 1)}`, `Yes; the number of data becomes even, median = (${s[2]} + ${s[3]}) / 2 = ${n((s[2] + s[3]) / 2, 1)}`), 'P1']])] };
  });
  // Logic: implication, converse, deduction
  add('A', '4-c3', () => {
    const k = R.pick([[L('x ialah gandaan 6', 'x is a multiple of 6'), L('x ialah gandaan 3', 'x is a multiple of 3'), 18, L('benar', 'true'), L('palsu', 'false')], [L('sisi empat ABCD ialah segi empat sama', 'quadrilateral ABCD is a square'), L('ABCD mempunyai empat sisi sama panjang', 'ABCD has four equal sides'), null, L('benar', 'true'), L('palsu', 'false')], [L('x > 5', 'x > 5'), L('x > 2', 'x > 2'), 7, L('benar', 'true'), L('palsu', 'false')]]);
    const [p, q, val] = k;
    return { q: L(`Diberi implikasi: <i>"Jika ${p}, maka ${q}."</i>`, `Given the implication: <i>"If ${p}, then ${q}."</i>`), parts: [
      pt(L('(a) Tulis akas bagi implikasi itu dan nyatakan sama ada akas itu benar atau palsu.', '(a) Write the converse of the implication and state whether it is true or false.'), 2, L(`Jika ${q}, maka ${p}. Palsu`, `If ${q}, then ${p}. False`), [[L(`Jika ${q}, maka ${p}.`, `If ${q}, then ${p}.`), 'N1'], [L('Palsu', 'False'), 'N1']]),
      pt(L('(b) Lengkapkan hujah berikut:<br>Premis 1: Jika ' + p + ', maka ' + q + '.<br>Premis 2: ________<br>Kesimpulan: Bukan ' + p + '.', '(b) Complete the argument:<br>Premise 1: If ' + p + ', then ' + q + '.<br>Premise 2: ________<br>Conclusion: Not ' + p + '.'), 1, L(`Bukan ${q}`, `Not ${q}`), [[L(`Premis 2: Bukan ${q} (modus tollens)`, `Premise 2: Not ${q} (modus tollens)`), 'N1']]),
      ...(val ? [pt(L(`(c) Diberi x = ${val}, iaitu ${p}. Dengan menggunakan Premis 1, buat satu kesimpulan.`, `(c) Given x = ${val}, so ${p}. Using Premise 1, write a conclusion.`), 1, q, [[L(`Kesimpulan: ${q} (modus ponens)`, `Conclusion: ${q} (modus ponens)`), 'N1']])] : [])] };
  });
  // Sets: list elements, complement
  add('A', '4-c4', () => {
    const a = R.int(30, 50), b = a + R.pick([9, 11, 14]);
    const U = []; for (let i = a; i <= b; i++) U.push(i);
    const isP = (x) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return x > 1; };
    const P = U.filter(isP), M = U.filter((x) => x % 4 === 0);
    const notP = U.filter((x) => !isP(x) && x % 4 !== 0);
    return { q: L(`Diberi set semesta ξ = {x : ${a} ≤ x ≤ ${b}, x ialah integer}, set P = {nombor perdana} dan set Q = {gandaan 4}.`, `Given ξ = {x : ${a} ≤ x ≤ ${b}, x is an integer}, P = {prime numbers} and Q = {multiples of 4}.`), parts: [
      pt(L('(a) Senaraikan semua unsur set P.', '(a) List all the elements of set P.'), 1, `{${P.join(', ')}}`, [[`P = {${P.join(', ')}}`, 'N1']]),
      pt(L('(b) Senaraikan semua unsur set Q.', '(b) List all the elements of set Q.'), 1, `{${M.join(', ')}}`, [[`Q = {${M.join(', ')}}`, 'N1']]),
      pt(L('(c) Cari n(P ∪ Q)\'.', '(c) Find n(P ∪ Q)\'.'), 2, `${notP.length}`, [[`n(ξ) − n(P) − n(Q) = ${U.length} − ${P.length} − ${M.length}`, 'K1'], [`${notP.length}`, 'N1']])] };
  });
  // Network: degrees
  add('A', '4-c5', () => {
    const V = ['A', 'B', 'C', 'D', 'E']; let edges; do { edges = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (R.chance(0.5)) edges.push([V[i], V[j]]); } while (edges.length < 5 || V.some((v) => !edges.some((e) => e.includes(v))));
    const deg = Object.fromEntries(V.map((v) => [v, edges.filter((e) => e.includes(v)).length]));
    const maxV = V.reduce((a, v) => (deg[v] > deg[a] ? v : a), 'A');
    return { q: L(`Lima orang pengawas, A, B, C, D dan E, berhubung melalui aplikasi mesej. Pasangan yang saling berhubung ialah:`, `Five prefects, A, B, C, D and E, keep in touch by a messaging app. The pairs who are connected are:`) + big(edges.map((e) => e.join('–')).join(', ')), parts: [
      pt(L('(a) Nyatakan bilangan tepi dan hasil tambah darjah semua bucu.', '(a) State the number of edges and the sum of the degrees of all vertices.'), 2, `${edges.length}; ${2 * edges.length}`, [[L(`Bilangan tepi = ${edges.length}`, `Edges = ${edges.length}`), 'N1'], [L(`Hasil tambah darjah = 2 × ${edges.length} = ${2 * edges.length}`, `Sum of degrees = 2 × ${edges.length} = ${2 * edges.length}`), 'N1']]),
      pt(L('(b) Siapakah yang paling sesuai menyampaikan maklumat penting dahulu? Beri sebab.', '(b) Who is the best person to pass on important news first? Give a reason.'), 2, maxV, [[`${maxV}`, 'N1'], [L(`darjah ${maxV} = ${deg[maxV]}, paling tinggi`, `degree of ${maxV} = ${deg[maxV]}, the highest`), 'P1']])] };
  });
  // Matrices: two-item purchase
  add('A', '5-c2', () => {
    const items = R.pick([[L('air kelapa', 'coconut drink'), L('kuih', 'cakes')], [L('pen', 'pens'), L('buku nota', 'notebooks')], [L('tiket dewasa', 'adult tickets'), L('tiket kanak-kanak', 'child tickets')]]);
    const x = R.int(3, 9) + R.pick([0, 0.5]), y = R.int(2, 8) + R.pick([0, 0.5]);
    let a, b, c, d; do { a = R.int(2, 6); b = R.int(1, 5); c = R.int(1, 5); d = R.int(2, 6); } while (a * d - b * c === 0);
    const e = a * x + b * y, f = c * x + d * y, det = a * d - b * c;
    return { q: L(`Kumpulan pertama membeli ${a} ${items[0]} dan ${b} ${items[1]} dengan harga ${rm(e)}. Kumpulan kedua membeli ${c} ${items[0]} dan ${d} ${items[1]} dengan harga ${rm(f)}. Dengan menggunakan kaedah matriks, hitung harga seunit bagi setiap barang.`, `Group one bought ${a} ${items[0]} and ${b} ${items[1]} for ${rm(e)}. Group two bought ${c} ${items[0]} and ${d} ${items[1]} for ${rm(f)}. Using the matrix method, find the price of one unit of each item.`), parts: [
      pt('', 5, `${items[0]} ${rm(x)}, ${items[1]} ${rm(y)}`, [[`[${a} ${b}; ${c} ${d}] [x; y] = [${n(e)}; ${n(f)}]`, 'K1'], [`[x; y] = 1/(${a}(${d}) − ${b}(${c})) [${d} −${b}; −${c} ${a}] [${n(e)}; ${n(f)}]`, 'K1'], [`1/${det} [${n(d * e - b * f)}; ${n(-c * e + a * f)}]`, 'K1'], [`x = ${n(x)}`, 'N1'], [`y = ${n(y)}`, 'N1']])] };
  });
  // Insurance: deductible + co-insurance
  add('A', '5-c3', () => {
    const ded = R.pick([300, 500, 1000]), co = R.pick([[80, 20], [75, 25], [90, 10]]), cost = R.int(40, 180) * 100;
    const ins = (cost - ded) * co[0] / 100, own = ded + (cost - ded) * co[1] / 100;
    return { q: L(`Puan Lina mempunyai polisi insurans perubatan dengan deduktibel ${rm(ded)} dan fasal ko-insurans ${co[0]}/${co[1]}. Kos rawatan di hospital ialah ${rm(cost)}.`, `Mrs Lina has a medical policy with a ${rm(ded)} deductible and an ${co[0]}/${co[1]} co-insurance clause. Her hospital bill is ${rm(cost)}.`), parts: [
      pt(L('(a) Hitung kos yang ditanggung oleh syarikat insurans.', '(a) Calculate the amount paid by the insurer.'), 2, rm(ins), [[`(${n(cost, 0)} − ${ded}) × ${co[0]}/100`, 'K1'], [rm(ins), 'N1']]),
      pt(L('(b) Hitung jumlah kos yang ditanggung oleh Puan Lina.', '(b) Calculate the total amount borne by Mrs Lina.'), 2, rm(own), [[`${ded} + (${n(cost, 0)} − ${ded}) × ${co[1]}/100`, 'K1'], [rm(own), 'N1']])] };
  });
  // Simple interest loan & monthly instalment
  add('A', '3-c3', () => {
    const P = R.int(10, 60) * 1000, r = R.pick([3, 3.5, 4, 4.5, 5]), t = R.pick([3, 5, 7, 9]);
    const A = P + P * r / 100 * t, inst = A / (12 * t);
    return { q: L(`Encik Farid meminjam ${rm(P)} untuk membeli kereta terpakai dengan kadar faedah sama rata ${r}% setahun selama ${t} tahun.`, `Mr Farid borrows ${rm(P)} for a used car at a flat interest rate of ${r}% per year for ${t} years.`), parts: [
      pt(L('(a) Hitung jumlah bayaran balik.', '(a) Calculate the total amount payable.'), 2, rm(A), [[`A = ${n(P, 0)} + ${n(P, 0)}(${r}/100)(${t})`, 'K1'], [rm(A), 'N1']]),
      pt(L('(b) Hitung ansuran bulanan.', '(b) Calculate the monthly instalment.'), 2, rm(inst), [[`${n(A)} ÷ (${t} × 12)`, 'K1'], [rm(inst), 'N1']])] };
  });
  // Joint variation
  add('A', '5-c1', () => {
    let k, x1, z1, y1; do { k = R.pick([2, 3, 4, 5, 6]); x1 = R.int(2, 6); z1 = R.pick([2, 3, 4, 6]); y1 = k * x1 * x1 / z1; } while (!Number.isInteger(y1));
    const x2 = R.int(2, 8), z2 = R.pick([2, 4, 8]); const y2 = k * x2 * x2 / z2;
    return { q: L(`Diberi P berubah secara langsung dengan kuasa dua Q dan secara songsang dengan R. P = ${y1} apabila Q = ${x1} dan R = ${z1}.`, `P varies directly as the square of Q and inversely as R. P = ${y1} when Q = ${x1} and R = ${z1}.`), parts: [
      pt(L('(a) Ungkapkan P dalam sebutan Q dan R.', '(a) Express P in terms of Q and R.'), 2, `P = ${k}Q²/R`, [[`${y1} = k(${x1})²/${z1}`, 'K1'], [`P = ${k}Q²/R`, 'N1']]),
      pt(L(`(b) Hitung nilai P apabila Q = ${x2} dan R = ${z2}.`, `(b) Calculate P when Q = ${x2} and R = ${z2}.`), 2, n(y2), [[`P = ${k}(${x2})²/${z2}`, 'K1'], [n(y2), 'N1']])] };
  });
  // Angle of elevation
  add('A', '3-c5', () => {
    const d = R.int(15, 60), h = R.int(8, 40), eye = R.pick([1.5, 1.6, 1.7]); const th = Math.atan((h - eye) / d) * 180 / Math.PI;
    return { q: L(`Aisyah berdiri ${d} m dari kaki sebuah tiang bendera setinggi ${h} m. Paras matanya ialah ${eye} m dari tanah.`, `Aisyah stands ${d} m from the foot of a ${h} m flagpole. Her eye level is ${eye} m above the ground.`), parts: [
      pt(L('Hitung sudut dongakan puncak tiang dari mata Aisyah.', 'Calculate the angle of elevation of the top of the pole from Aisyah\'s eyes.'), 3, `${n(th)}°`, [[`${h} − ${eye} = ${n(h - eye, 1)}`, 'K1'], [`tan θ = ${n(h - eye, 1)} / ${d}`, 'K1'], [`θ = ${n(th)}°`, 'N1']])] };
  });
  // Composite solid volume
  add('A', '2-c6', () => {
    const r = R.pick([3, 3.5, 4, 5, 6, 7]), t = R.int(8, 20), hc = R.int(3, 9);
    const V = Math.PI * r * r * t + Math.PI * r * r * hc / 3;
    return { q: L(`Sebuah bekas air berbentuk gabungan silinder dan kon. Jejari tapak ialah ${r} cm, tinggi silinder ${t} cm dan tinggi kon ${hc} cm. Guna π = 3.142.`, `A water container is a cylinder joined to a cone. The base radius is ${r} cm, the cylinder is ${t} cm tall and the cone is ${hc} cm tall. Use π = 3.142.`), parts: [
      pt(L('Hitung isi padu bekas itu dalam cm³.', 'Calculate the volume of the container in cm³.'), 4, `${n(3.142 * r * r * t + 3.142 * r * r * hc / 3)} cm³`, [[`3.142 × ${r}² × ${t}`, 'K1'], [`1/3 × 3.142 × ${r}² × ${hc}`, 'K1'], [`${n(3.142 * r * r * t)} + ${n(3.142 * r * r * hc / 3)}`, 'K1'], [`${n(3.142 * r * r * t + 3.142 * r * r * hc / 3)} cm³`, 'N1']])] };
  });
  // Number bases
  add('A', '4-c2', () => {
    const b = R.pick([5, 6, 7, 8]); const v = R.int(b * b, b * b * b - 1); const s = v.toString(b); const add2 = R.int(5, 40);
    return { q: L(`Kod loker sebuah kelab ditulis dalam asas ${b}: <b>${s}<sub>${b}</sub></b>.`, `A club's locker code is written in base ${b}: <b>${s}<sub>${b}</sub></b>.`), parts: [
      pt(L('(a) Tukarkan kod itu kepada asas 10.', '(a) Convert the code to base 10.'), 2, `${v}`, [[s.split('').map((dg, i) => `${dg}(${b}<sup>${s.length - 1 - i}</sup>)`).join(' + '), 'K1'], [`${v}`, 'N1']]),
      pt(L(`(b) Kod baharu ialah ${v} + ${add2}. Tulis kod baharu dalam asas ${b}.`, `(b) The new code is ${v} + ${add2}. Write it in base ${b}.`), 2, `${(v + add2).toString(b)}<sub>${b}</sub>`, [[L(`${v + add2} dibahagi berulang dengan ${b}`, `divide ${v + add2} repeatedly by ${b}`), 'K1'], [`${(v + add2).toString(b)}<sub>${b}</sub>`, 'N1']])] };
  });
  // Writing linear inequalities from a situation
  add('A', '4-c6', () => {
    const tot = R.pick([40, 50, 60]), minY = R.pick([10, 12, 15]), k = R.pick([2, 3]);
    return { q: L(`Sebuah koperasi sekolah menjual x buah buku latihan dan y batang pen sehari dengan syarat berikut:<br>• Jumlah barang dijual tidak melebihi ${tot}.<br>• Sekurang-kurangnya ${minY} batang pen dijual.<br>• Bilangan buku latihan sekurang-kurangnya ${k} kali bilangan pen.`, `A school co-op sells x exercise books and y pens a day with these conditions:<br>• Total items sold is at most ${tot}.<br>• At least ${minY} pens are sold.<br>• Exercise books are at least ${k} times the number of pens.`), parts: [
      pt(L('(a) Tulis tiga ketaksamaan linear yang memuaskan syarat di atas.', '(a) Write three linear inequalities that satisfy the conditions.'), 3, `x + y ≤ ${tot}, y ≥ ${minY}, x ≥ ${k}y`, [[`x + y ≤ ${tot}`, 'N1'], [`y ≥ ${minY}`, 'N1'], [`x ≥ ${k}y`, 'N1']]),
      pt(L(`(b) Adakah (x, y) = (${k * minY}, ${minY}) memuaskan semua syarat? Tunjukkan.`, `(b) Does (x, y) = (${k * minY}, ${minY}) satisfy all the conditions? Show it.`), 1, (k + 1) * minY <= tot ? L('Ya', 'Yes') : L('Tidak', 'No'), [[`${k * minY} + ${minY} = ${(k + 1) * minY} ${(k + 1) * minY <= tot ? '≤' : '>'} ${tot}`, 'P1']])] };
  });
  // Combined probability (simple)
  add('A', '4-c9', () => {
    const r1 = R.int(2, 6), g1 = R.int(2, 6), r2 = R.int(2, 6), g2 = R.int(2, 6);
    const pSame = (r1 * r2 + g1 * g2) / ((r1 + g1) * (r2 + g2));
    return { q: L(`Beg A mengandungi ${r1} guli merah dan ${g1} guli hijau. Beg B mengandungi ${r2} guli merah dan ${g2} guli hijau. Sebiji guli diambil secara rawak dari setiap beg.`, `Bag A has ${r1} red and ${g1} green marbles. Bag B has ${r2} red and ${g2} green marbles. One marble is taken at random from each bag.`), parts: [
      pt(L('Hitung kebarangkalian kedua-dua guli sama warna.', 'Calculate the probability that both marbles are the same colour.'), 4, `${r1 * r2 + g1 * g2}/${(r1 + g1) * (r2 + g2)}`, [[`(${r1}/${r1 + g1}) × (${r2}/${r2 + g2})`, 'K1'], [`(${g1}/${r1 + g1}) × (${g2}/${r2 + g2})`, 'K1'], [`${r1 * r2}/${(r1 + g1) * (r2 + g2)} + ${g1 * g2}/${(r1 + g1) * (r2 + g2)}`, 'K1'], [`${r1 * r2 + g1 * g2}/${(r1 + g1) * (r2 + g2)}  (≈ ${n(pSame, 4)})`, 'N1']])] };
  });
  // Indices equation
  add('A', '3-c1', () => {
    const b = R.pick([2, 3, 5]), a = R.int(1, 4), c = R.int(1, 5); // b^(x+a) = b^(2c) * b^... -> x = 2c - a
    const x = 2 * c - a;
    return { q: L(`Selesaikan persamaan berikut:`, `Solve the equation:`) + big(`${b}<sup>x + ${a}</sup> = ${b ** c} × ${b}<sup>${c}</sup>`), parts: [
      pt('', 3, `x = ${x}`, [[`${b}<sup>x + ${a}</sup> = ${b}<sup>${c}</sup> × ${b}<sup>${c}</sup>`, 'K1'], [`x + ${a} = ${2 * c}`, 'K1'], [`x = ${x}`, 'N1']])] };
  });
  // Distance-time comparison
  add('A', '4-c7', () => {
    const d = R.pick([6, 8, 10, 12]), t1 = R.pick([12, 15, 20, 30]), stop = R.pick([10, 15, 20]), t2 = R.pick([10, 12, 15]);
    const v1 = d / (t1 / 60), v2 = d / (t2 / 60);
    return { q: L(`Haikal berbasikal dari rumah ke sekolah sejauh ${d} km dalam masa ${t1} minit, berhenti di sekolah selama ${stop} minit, kemudian pulang ke rumah dalam masa ${t2} minit. (Graf jarak–masa boleh dilakar daripada maklumat ini.)`, `Haikal cycles ${d} km from home to school in ${t1} minutes, stays ${stop} minutes, then cycles home in ${t2} minutes. (A distance–time graph can be sketched from this.)`), parts: [
      pt(L('(a) Hitung laju perjalanan pergi dalam km/j.', '(a) Calculate the outward speed in km/h.'), 2, `${n(v1)} km/j`, [[`${d} ÷ (${t1}/60)`, 'K1'], [`${n(v1)} km/j`, 'N1']]),
      pt(L('(b) Perjalanan manakah lebih laju? Beri sebab berdasarkan kecerunan graf.', '(b) Which trip is faster? Give a reason using the gradient of the graph.'), 2, v2 > v1 ? L('Pulang', 'Return') : L('Pergi', 'Outward'), [[`${n(v2)} km/j ${v2 > v1 ? '>' : '<'} ${n(v1)} km/j`, 'K1'], [L(`${v2 > v1 ? 'Pulang' : 'Pergi'}: garis graf lebih curam (kecerunan lebih besar)`, `${v2 > v1 ? 'Return' : 'Outward'}: steeper line (larger gradient)`), 'P1']])] };
  });

  // ========================= BAHAGIAN B (9 markah) =========================
  // Monthly budget & savings goal
  add('B', '4-c10', () => {
    const inc = R.int(28, 60) * 100, saveP = R.pick([10, 15, 20]), fixed = [R.int(6, 12) * 100, R.int(3, 8) * 100], vari = [R.int(4, 9) * 100, R.int(2, 5) * 100];
    const save = inc * saveP / 100, spend = fixed[0] + fixed[1] + vari[0] + vari[1], surplus = inc - save - spend;
    const goal = R.int(3, 12) * 1000, months = Math.ceil(goal / (save + Math.max(surplus, 0)));
    return { q: L(`Cik Amira berpendapatan bersih ${rm(inc)} sebulan. Dia menyimpan ${saveP}% pendapatan terlebih dahulu. Perbelanjaan tetap: sewa ${rm(fixed[0])}, ansuran motosikal ${rm(fixed[1])}. Perbelanjaan tidak tetap: makanan ${rm(vari[0])}, pengangkutan ${rm(vari[1])}.`, `Ms Amira's net income is ${rm(inc)} a month. She saves ${saveP}% of her income first. Fixed expenses: rent ${rm(fixed[0])}, motorcycle instalment ${rm(fixed[1])}. Variable expenses: food ${rm(vari[0])}, transport ${rm(vari[1])}.`), parts: [
      pt(L('(a) Hitung simpanan bulanan.', '(a) Calculate her monthly savings.'), 2, rm(save), [[`${saveP}/100 × ${n(inc, 0)}`, 'K1'], [rm(save), 'N1']]),
      pt(L('(b) Hitung jumlah perbelanjaan bulanan.', '(b) Calculate her total monthly expenses.'), 2, rm(spend), [[`${fixed[0]} + ${fixed[1]} + ${vari[0]} + ${vari[1]}`, 'K1'], [rm(spend), 'N1']]),
      pt(L('(c) Adakah Cik Amira mempunyai lebihan atau defisit? Berapa?', '(c) Does Ms Amira have a surplus or a deficit? How much?'), 2, (surplus >= 0 ? L('Lebihan ', 'Surplus ') : L('Defisit ', 'Deficit ')) + rm(Math.abs(surplus)), [[`${n(inc, 0)} − ${n(save)} − ${n(spend, 0)}`, 'K1'], [(surplus >= 0 ? L('Lebihan ', 'Surplus ') : L('Defisit ', 'Deficit ')) + rm(Math.abs(surplus)), 'N1']]),
      pt(L(`(d) Dia mahu mengumpul ${rm(goal)} untuk dana kecemasan menggunakan simpanan dan lebihan setiap bulan. Berapakah bilangan bulan minimum diperlukan?`, `(d) She wants to build a ${rm(goal)} emergency fund from her savings plus any surplus each month. What is the minimum number of months?`), 2, `${months}`, [[`${n(goal, 0)} ÷ ${n(save + Math.max(surplus, 0))}`, 'K1'], [L(`${months} bulan`, `${months} months`), 'N1']]),
      pt(L('(e) Cadangkan satu cara untuk mempercepatkan matlamat itu.', '(e) Suggest one way to reach the goal sooner.'), 1, L('Kurangkan perbelanjaan tidak tetap', 'Cut variable expenses'), [[L('Kurangkan perbelanjaan tidak tetap / tambah pendapatan sampingan', 'Cut variable spending / earn side income'), 'P1']])] };
  });
  // Income tax, rebate, PCB
  add('B', '5-c4', () => {
    const sal = R.int(46, 60) * 100, rel = 9000 + R.pick([3000, 4000]) + R.pick([2500, 3000]);
    const ann = sal * 12, ci = ann - rel;
    // simplified table 35 001 – 50 000: RM600 + 6% ; 50 001 – 70 000: RM1 500 + 11%
    const tax = ci <= 50000 ? 600 + (ci - 35000) * 0.06 : 1500 + (ci - 50000) * 0.11;
    const pcb = R.int(15, 40) * 10; const paid = pcb * 12;
    return { q: L(`Encik Danial menerima gaji ${rm(sal)} sebulan. Jumlah pelepasan cukai yang layak dituntut ialah ${rm(rel)}. Majikannya memotong PCB ${rm(pcb)} sebulan.`, `Mr Danial earns ${rm(sal)} a month. His total eligible tax relief is ${rm(rel)}. His employer deducts PCB of ${rm(pcb)} a month.`) + '<p class="fine">' + L('Jadual cukai: 35 001 – 50 000 → RM600 + 6% atas baki 35 000; 50 001 – 70 000 → RM1 500 + 11% atas baki 50 000.', 'Tax table: 35 001 – 50 000 → RM600 + 6% on the excess over 35 000; 50 001 – 70 000 → RM1 500 + 11% on the excess over 50 000.') + '</p>', parts: [
      pt(L('(a) Hitung pendapatan tahunan.', '(a) Calculate his annual income.'), 1, rm(ann), [[`${n(sal, 0)} × 12 = ${rm(ann)}`, 'N1']]),
      pt(L('(b) Hitung pendapatan bercukai.', '(b) Calculate the chargeable income.'), 2, rm(ci), [[`${n(ann, 0)} − ${n(rel, 0)}`, 'K1'], [rm(ci), 'N1']]),
      pt(L('(c) Hitung cukai pendapatan.', '(c) Calculate the income tax.'), 3, rm(tax), [[ci <= 50000 ? `600 + 6/100 × (${n(ci, 0)} − 35 000)` : `1 500 + 11/100 × (${n(ci, 0)} − 50 000)`, 'K1'], [ci <= 50000 ? `600 + ${n((ci - 35000) * 0.06)}` : `1 500 + ${n((ci - 50000) * 0.11)}`, 'K1'], [rm(tax), 'N1']]),
      pt(L('(d) Adakah PCB setahun mencukupi? Nyatakan baki cukai yang perlu dibayar atau jumlah lebihan yang dikembalikan.', '(d) Is a year of PCB enough? State the balance to pay or the amount refunded.'), 3, paid >= tax ? L('Dikembalikan ', 'Refund ') + rm(paid - tax) : L('Bayar lagi ', 'Pay ') + rm(tax - paid), [[`${pcb} × 12 = ${n(paid, 0)}`, 'K1'], [`${n(paid, 0)} − ${n(tax)}`, 'K1'], [paid >= tax ? L(`Lebihan ${rm(paid - tax)} dikembalikan`, `${rm(paid - tax)} refunded`) : L(`Perlu bayar ${rm(tax - paid)} lagi`, `Must pay ${rm(tax - paid)} more`), 'N1']])] };
  });
  // Linear programming: max takings at vertices
  add('B', '4-c6', () => {
    const tot = R.pick([60, 80, 90, 100]), minY = R.pick([15, 20, 25]), pa = R.pick([8, 10, 12]), pb = R.pick([3, 4, 5]), target = R.pick([500, 600, 700, 800]);
    // region: x + y ≤ tot, y ≥ minY, x ≤ 2y ; vertices: (0,minY),(2minY,minY),(2tot/3, tot/3),(0,tot)
    const V = [[0, minY], [2 * minY, minY], [round(2 * tot / 3, 2), round(tot / 3, 2)], [0, tot]].filter(([x, y]) => x + y <= tot + 1e-9 && y >= minY && x <= 2 * y + 1e-9);
    const best = V.reduce((b, v) => (pa * v[0] + pb * v[1] > pa * b[0] + pb * b[1] ? v : b));
    let maxT = 0; for (let x = 0; x <= tot; x++) for (let y = minY; x + y <= tot; y++) if (x <= 2 * y) maxT = Math.max(maxT, pa * x + pb * y);
    return { q: L(`Kelab Rekreasi menyewakan x buah kayak (RM${pa} sejam) dan y buah basikal (RM${pb} sejam) pada hari terbuka. Syarat:<br>• Jumlah peralatan disewa tidak melebihi ${tot}.<br>• Sekurang-kurangnya ${minY} buah basikal disewa.<br>• Bilangan kayak tidak melebihi dua kali bilangan basikal.`, `The Recreation Club rents out x kayaks (RM${pa} an hour) and y bicycles (RM${pb} an hour) at an open day. Conditions:<br>• Total equipment rented is at most ${tot}.<br>• At least ${minY} bicycles are rented.<br>• Kayaks are at most twice the number of bicycles.`), parts: [
      pt(L('(a) Tulis tiga ketaksamaan linear selain x ≥ 0.', '(a) Write three linear inequalities other than x ≥ 0.'), 3, `x + y ≤ ${tot}; y ≥ ${minY}; x ≤ 2y`, [[`x + y ≤ ${tot}`, 'N1'], [`y ≥ ${minY}`, 'N1'], [`x ≤ 2y`, 'N1']]),
      pt(L('(b) Nyatakan koordinat bucu-bucu rantau yang memuaskan semua ketaksamaan.', '(b) State the coordinates of the vertices of the region that satisfies all the inequalities.'), 3, V.map((v) => `(${n(v[0])}, ${n(v[1])})`).join(', '), [[L('Lukis x + y = ' + tot + ', y = ' + minY + ', x = 2y', 'Draw x + y = ' + tot + ', y = ' + minY + ', x = 2y'), 'K1'], [L('Persilangan garis', 'Intersections of the lines'), 'K1'], [V.map((v) => `(${n(v[0])}, ${n(v[1])})`).join(', '), 'N1']]),
      pt(L(`(c) Kelab mensasarkan kutipan RM${target} sejam. Adakah sasaran itu boleh dicapai? Tunjukkan pengiraan.`, `(c) The club targets RM${target} an hour. Can the target be reached? Show your working.`), 3, maxT >= target ? L('Boleh', 'Yes') : L('Tidak boleh', 'No'), [[L(`Nilai di bucu: ${V.map((v) => `${pa}(${n(v[0])}) + ${pb}(${n(v[1])}) = ${n(pa * v[0] + pb * v[1])}`).join('; ')}`, `Value at vertices: ${V.map((v) => `${pa}(${n(v[0])}) + ${pb}(${n(v[1])}) = ${n(pa * v[0] + pb * v[1])}`).join('; ')}`), 'K1'], [L(`Kutipan maksimum (integer) ≈ RM${n(maxT, 0)}`, `Maximum takings (whole items) ≈ RM${n(maxT, 0)}`), 'K1'], [maxT >= target ? L(`RM${n(maxT, 0)} ≥ RM${target}, boleh dicapai`, `RM${n(maxT, 0)} ≥ RM${target}, achievable`) : L(`RM${n(maxT, 0)} < RM${target}, tidak boleh dicapai`, `RM${n(maxT, 0)} < RM${target}, not achievable`), 'P1']])] };
  });
  // Dispersion ungrouped: IQR, variance, SD, compare
  add('B', '4-c8', () => {
    const mk = () => { let d; do { d = Array.from({ length: 8 }, () => R.int(40, 90)); } while (new Set(d).size < 6); return d.sort((a, b) => a - b); };
    const A = mk(), sum = A.reduce((a, b) => a + b, 0), mean = sum / 8, sq = A.reduce((a, b) => a + b * b, 0), varr = sq / 8 - mean * mean, sd = Math.sqrt(varr);
    const q1 = (A[1] + A[2]) / 2, q3 = (A[5] + A[6]) / 2; const sdB = round(sd * R.pick([0.6, 0.8, 1.3, 1.5]), 2);
    return { q: L('Markah 8 orang murid Kelas 5 Bestari dalam satu ujian ialah:', 'The marks of 8 pupils of Class 5 Bestari in a test are:') + big(A.join(', ')), parts: [
      pt(L('(a) Hitung julat antara kuartil.', '(a) Calculate the interquartile range.'), 3, n(q3 - q1), [[`Q1 = (${A[1]} + ${A[2]})/2 = ${n(q1)}`, 'K1'], [`Q3 = (${A[5]} + ${A[6]})/2 = ${n(q3)}`, 'K1'], [`${n(q3)} − ${n(q1)} = ${n(q3 - q1)}`, 'N1']]),
      pt(L('(b) Hitung varians dan sisihan piawai.', '(b) Calculate the variance and standard deviation.'), 4, `σ² = ${n(varr)}, σ = ${n(sd)}`, [[`x̄ = ${sum}/8 = ${n(mean)}`, 'K1'], [`σ² = ${sq}/8 − ${n(mean)}²`, 'K1'], [`σ² = ${n(varr)}`, 'N1'], [`σ = ${n(sd)}`, 'N1']]),
      pt(L(`(c) Sisihan piawai markah Kelas 5 Cemerlang ialah ${n(sdB)}. Kelas manakah lebih konsisten? Beri sebab.`, `(c) The standard deviation for Class 5 Cemerlang is ${n(sdB)}. Which class is more consistent? Give a reason.`), 2, sdB < sd ? '5 Cemerlang' : '5 Bestari', [[sdB < sd ? '5 Cemerlang' : '5 Bestari', 'N1'], [L('sisihan piawai lebih kecil, markah lebih hampir dengan min', 'smaller standard deviation, marks are closer to the mean'), 'P1']])] };
  });
  // Grouped data: mean & variance
  add('B', '5-c7', () => {
    const lo = R.pick([10, 20, 30]), w = 10, f = Array.from({ length: 5 }, () => R.int(2, 12)); const mids = f.map((_, i) => lo + i * w + (w - 1) / 2);
    const sf = f.reduce((a, b) => a + b, 0), sfx = f.reduce((a, b, i) => a + b * mids[i], 0), sfx2 = f.reduce((a, b, i) => a + b * mids[i] * mids[i], 0);
    const mean = sfx / sf, varr = sfx2 / sf - mean * mean;
    const head = [L('Masa (minit)', 'Time (minutes)'), ...f.map((_, i) => `${lo + i * w} – ${lo + i * w + w - 1}`)];
    return { q: L('Jadual menunjukkan masa yang diluangkan oleh sekumpulan murid untuk mengulang kaji pada hujung minggu.', 'The table shows the time a group of pupils spent revising at the weekend.') + tbl(head, [[L('Kekerapan', 'Frequency'), ...f]]), parts: [
      pt(L('(a) Nyatakan kelas mod.', '(a) State the modal class.'), 1, (() => { const i = f.indexOf(Math.max(...f)); return `${lo + i * w} – ${lo + i * w + w - 1}`; })(), [[L('Kelas dengan kekerapan tertinggi', 'Class with the highest frequency'), 'N1']]),
      pt(L('(b) Hitung min anggaran.', '(b) Calculate the estimated mean.'), 3, n(mean), [[L(`Titik tengah: ${mids.join(', ')}`, `Midpoints: ${mids.join(', ')}`), 'K1'], [`${n(sfx, 1)} / ${sf}`, 'K1'], [n(mean), 'N1']]),
      pt(L('(c) Hitung sisihan piawai.', '(c) Calculate the standard deviation.'), 3, n(Math.sqrt(varr)), [[`Σfx² = ${n(sfx2, 2)}`, 'K1'], [`σ² = ${n(sfx2, 2)}/${sf} − ${n(mean)}²`, 'K1'], [`σ = ${n(Math.sqrt(varr))}`, 'N1']]),
      pt(L('(d) Seorang murid berkata kebanyakan murid mengulang kaji lebih daripada min. Adakah anda setuju? Beri sebab.', '(d) A pupil says most pupils revised for longer than the mean. Do you agree? Give a reason.'), 2, '—', [[L('Bandingkan bilangan murid di atas dan di bawah min', 'Compare the number of pupils above and below the mean'), 'K1'], [L('Jawapan dengan sebab berdasarkan jadual', 'Answer with a reason from the table'), 'P1']])] };
  });
  // Congruency + enlargement area
  add('B', '5-c5', () => {
    const k = R.pick([2, 3, -2, -3]), area = R.int(6, 30);
    const imgA = area * k * k;
    return { q: L(`Segi tiga ABC dipetakan kepada segi tiga A'B'C' oleh satu pembesaran pada pusat O dengan faktor skala ${k}. Luas segi tiga ABC ialah ${area} cm².`, `Triangle ABC is mapped onto triangle A'B'C' by an enlargement at centre O with scale factor ${k}. The area of ABC is ${area} cm².`), parts: [
      pt(L('(a) Adakah segi tiga ABC dan A\'B\'C\' kongruen? Beri sebab.', '(a) Are triangles ABC and A\'B\'C\' congruent? Give a reason.'), 2, L('Tidak', 'No'), [[L('Tidak kongruen', 'Not congruent'), 'N1'], [L('saiz berubah kerana |k| ≠ 1 (hanya serupa)', 'size changes because |k| ≠ 1 (similar only)'), 'P1']]),
      pt(L('(b) Hitung luas segi tiga A\'B\'C\'.', '(b) Calculate the area of A\'B\'C\'.'), 2, `${n(imgA)} cm²`, [[`${k}² × ${area}`, 'K1'], [`${n(imgA)} cm²`, 'N1']]),
      pt(L('(c) Hitung luas kawasan di antara kedua-dua segi tiga jika A\'B\'C\' melingkungi ABC.', '(c) Find the area between the two triangles if A\'B\'C\' encloses ABC.'), 2, `${n(Math.abs(imgA - area))} cm²`, [[`${n(imgA)} − ${area}`, 'K1'], [`${n(Math.abs(imgA - area))} cm²`, 'N1']]),
      pt(L('(d) Nyatakan sifat imej jika faktor skala negatif.', '(d) State a property of the image when the scale factor is negative.'), 1, L('Imej terbalik, di sebelah bertentangan pusat', 'Image is inverted, on the opposite side of the centre'), [[L('Imej songsang/terbalik dan berada di sebelah bertentangan pusat pembesaran', 'Image inverted and on the opposite side of the centre'), 'P1']]),
      pt(L('(e) Jika imej kemudian dipantulkan pada satu garis, adakah luasnya berubah? Beri sebab.', '(e) If the image is then reflected in a line, does its area change? Give a reason.'), 2, L('Tidak', 'No'), [[L('Tidak', 'No'), 'N1'], [L('pantulan ialah isometri', 'reflection is an isometry'), 'P1']])] };
  });

  // ========================= BAHAGIAN C (15 markah) =========================
  // Charity run: variation, network, probability, grouped mean
  add('C', '5-c8', () => {
    const k = R.pick([4, 5, 6]), pRun = R.int(80, 160), cost = k * pRun;
    const roads = [['S', 'A', R.int(2, 5)], ['A', 'B', R.int(2, 4)], ['B', 'F', R.int(2, 5)], ['S', 'C', R.int(3, 6)], ['C', 'F', R.int(3, 7)], ['A', 'C', R.int(1, 3)]];
    const g = {}; roads.forEach(([a, b, w]) => { (g[a] = g[a] || {})[b] = w; (g[b] = g[b] || {})[a] = w; });
    const paths = [['S', 'A', 'B', 'F'], ['S', 'C', 'F'], ['S', 'A', 'C', 'F'], ['S', 'C', 'A', 'B', 'F']].map((p) => [p, p.slice(1).reduce((s, v, i) => s + g[p[i]][v], 0)]);
    const sh = paths.reduce((a, b) => (b[1] < a[1] ? b : a));
    const t = R.int(4, 7), boys = R.int(2, t - 1);
    const f = [R.int(3, 8), R.int(5, 12), R.int(4, 10), R.int(2, 6)], mids = [24.5, 34.5, 44.5, 54.5]; const sf = f.reduce((a, b) => a + b, 0), m = f.reduce((a, b, i) => a + b * mids[i], 0) / sf;
    return { q: L('Persatuan Matematik menganjurkan larian amal di sekitar kampung.', 'The Mathematics Society organises a charity run around the village.'), parts: [
      pt(L(`(a) Kos baju (RM) berubah secara langsung dengan bilangan peserta. Kos bagi ${pRun} peserta ialah RM${cost}. (i) Ungkapkan kos C dalam sebutan bilangan peserta N. (ii) Hitung kos bagi ${pRun + 40} peserta.`, `(a) The T-shirt cost (RM) varies directly as the number of runners. The cost for ${pRun} runners is RM${cost}. (i) Express the cost C in terms of the number of runners N. (ii) Find the cost for ${pRun + 40} runners.`), 4, `C = ${k}N; RM${k * (pRun + 40)}`, [[`${cost} = k(${pRun})`, 'K1'], [`C = ${k}N`, 'N1'], [`${k}(${pRun + 40})`, 'K1'], [`RM${k * (pRun + 40)}`, 'N1']]),
      pt(L(`(b) Jalan antara lokasi (km): ${roads.map((r) => `${r[0]}–${r[1]} ${r[2]}`).join(', ')}. Laluan larian bermula di S dan tamat di F. Cari laluan terpendek dan jaraknya.`, `(b) Roads between places (km): ${roads.map((r) => `${r[0]}–${r[1]} ${r[2]}`).join(', ')}. The run starts at S and ends at F. Find the shortest route and its length.`), 3, `${sh[0].join('→')} = ${sh[1]} km`, [[L('Senaraikan laluan yang mungkin', 'List the possible routes'), 'K1'], [paths.map((p) => `${p[0].join('→')} = ${p[1]}`).join('; '), 'K1'], [`${sh[0].join('→')}, ${sh[1]} km`, 'N1']]),
      pt(L(`(c) ${t} orang sukarelawan (${boys} lelaki, ${t - boys} perempuan) dipilih. Dua orang dipilih secara rawak untuk menjaga meja minuman. Hitung kebarangkalian sekurang-kurangnya seorang perempuan dipilih.`, `(c) ${t} volunteers (${boys} boys, ${t - boys} girls) are available. Two are chosen at random to run the drinks table. Find the probability that at least one girl is chosen.`), 3, `${t * (t - 1) / 2 - boys * (boys - 1) / 2}/${t * (t - 1) / 2}`, [[L(`Jumlah pasangan = ${t * (t - 1) / 2}`, `Total pairs = ${t * (t - 1) / 2}`), 'K1'], [`1 − ${boys * (boys - 1) / 2}/${t * (t - 1) / 2}`, 'K1'], [`${t * (t - 1) / 2 - boys * (boys - 1) / 2}/${t * (t - 1) / 2}`, 'N1']]),
      pt(L(`(d) Masa tamat larian (minit): 20–29: ${f[0]}, 30–39: ${f[1]}, 40–49: ${f[2]}, 50–59: ${f[3]}. Hitung min masa dan nyatakan sama ada sasaran min di bawah 40 minit tercapai.`, `(d) Finishing times (minutes): 20–29: ${f[0]}, 30–39: ${f[1]}, 40–49: ${f[2]}, 50–59: ${f[3]}. Calculate the mean time and state whether the target mean of under 40 minutes is met.`), 5, `${n(m)} ${m < 40 ? L('tercapai', 'met') : L('tidak tercapai', 'not met')}`, [[L('Titik tengah 24.5, 34.5, 44.5, 54.5', 'Midpoints 24.5, 34.5, 44.5, 54.5'), 'K1'], [f.map((x, i) => `${x}(${mids[i]})`).join(' + '), 'K1'], [`÷ ${sf}`, 'K1'], [n(m), 'N1'], [m < 40 ? L(`${n(m)} < 40, sasaran tercapai`, `${n(m)} < 40, target met`) : L(`${n(m)} ≥ 40, sasaran tidak tercapai`, `${n(m)} ≥ 40, target not met`), 'P1']])] };
  });
  // Family trip: speed, savings, trig height, tide model
  add('C', '5-c6', () => {
    const d = R.int(180, 360), v = R.pick([80, 90, 100]), stop = R.pick([20, 30, 45]); const tt = d / v * 60 + stop;
    const fuel = R.pick([6, 7, 8]), price = R.pick([2.05, 2.6, 3.47]), lit = d * 2 / 100 * fuel, fcost = lit * price;
    const a = R.pick([2, 3]), c = R.pick([4, 5, 6]), b = R.pick([15, 30]), tq = R.pick([2, 4, 6]); const h = a * Math.cos((b * tq) * Math.PI / 180) + c; const need = R.pick([4, 5, 6]);
    const dist = R.int(20, 60), ang = R.int(20, 50); const ht = dist * Math.tan(ang * Math.PI / 180);
    return { q: L('Keluarga Encik Rizal merancang percutian ke sebuah pulau.', 'Mr Rizal\'s family plans a holiday to an island.'), parts: [
      pt(L(`(a) Jarak ke jeti ialah ${d} km. Mereka memandu dengan laju purata ${v} km/j dan berhenti rehat ${stop} minit. Jika bertolak jam 7:00 pagi, pukul berapakah mereka tiba?`, `(a) The jetty is ${d} km away. They drive at an average ${v} km/h and stop for ${stop} minutes. If they leave at 7:00 a.m., when do they arrive?`), 3, (() => { const tot = 7 * 60 + Math.round(tt); return `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}`; })(), [[`${d} ÷ ${v} = ${n(d / v)} j = ${n(d / v * 60, 0)} min`, 'K1'], [`${n(d / v * 60, 0)} + ${stop} = ${n(tt, 0)} min`, 'K1'], [(() => { const tot = 7 * 60 + Math.round(tt); return `${Math.floor(tot / 60)}:${String(tot % 60).padStart(2, '0')}`; })(), 'N1']]),
      pt(L(`(b) Kereta menggunakan ${fuel} liter petrol bagi setiap 100 km. Harga petrol RM${price} seliter. Hitung kos petrol pergi dan balik.`, `(b) The car uses ${fuel} litres per 100 km. Petrol costs RM${price} a litre. Find the petrol cost for the return trip.`), 3, rm(fcost), [[`${d} × 2 = ${2 * d} km`, 'K1'], [`${2 * d}/100 × ${fuel} = ${n(lit)} L`, 'K1'], [rm(fcost), 'N1']]),
      pt(L(`(c) Dari bot, sudut dongakan puncak rumah api ialah ${ang}°. Bot berada ${dist} m dari kaki rumah api. Hitung tinggi rumah api.`, `(c) From the boat, the angle of elevation of the top of a lighthouse is ${ang}°. The boat is ${dist} m from its foot. Find the height of the lighthouse.`), 3, `${n(ht)} m`, [[`tan ${ang}° = h / ${dist}`, 'K1'], [`h = ${dist} × tan ${ang}°`, 'K1'], [`${n(ht)} m`, 'N1']]),
      pt(L(`(d) Paras air di jeti, h meter, t jam selepas tengah malam diberi oleh h = ${a} kos ${b}t° + ${c}. (i) Nyatakan paras air maksimum dan minimum. (ii) Bot hanya boleh berlabuh jika paras air sekurang-kurangnya ${need} m. Bolehkah bot berlabuh pada jam ${tq}:00 pagi? Tunjukkan pengiraan.`, `(d) The water level at the jetty, h metres, t hours after midnight is h = ${a} cos ${b}t° + ${c}. (i) State the maximum and minimum water levels. (ii) The boat can dock only if the level is at least ${need} m. Can it dock at ${tq}:00 a.m.? Show your working.`), 6, `${a + c} m, ${c - a} m; ${h >= need ? L('Boleh', 'Yes') : L('Tidak', 'No')}`, [[L(`Maksimum = ${a} + ${c} = ${a + c} m`, `Maximum = ${a} + ${c} = ${a + c} m`), 'N1'], [L(`Minimum = −${a} + ${c} = ${c - a} m`, `Minimum = −${a} + ${c} = ${c - a} m`), 'N1'], [`h = ${a} kos ${b}(${tq})° + ${c}`, 'K1'], [`${a} kos ${b * tq}° + ${c}`, 'K1'], [`h = ${n(h)} m`, 'N1'], [h >= need ? L(`${n(h)} ≥ ${need}, boleh berlabuh`, `${n(h)} ≥ ${need}, can dock`) : L(`${n(h)} < ${need}, tidak boleh berlabuh`, `${n(h)} < ${need}, cannot dock`), 'P1']])] };
  });

  // marks must be fixed per item (they are: the shape never depends on the numbers, except logic item which may drop (c))
  window.SPM_EXTRA = ITEMS;
  if (window.SPM && window.SPM.BANK) ITEMS.forEach((it) => window.SPM.BANK.push(it));
})();

# MateMagik Menengah — Matematik KSSM Tingkatan 1–5

Aplikasi web pembelajaran Matematik untuk pelajar sekolah menengah Malaysia (KSSM Tingkatan 1 hingga 5), dwibahasa **Bahasa Melayu / English (DLP)**. Ia tidak memerlukan pelayan, akaun atau pemasangan: buka sahaja `index.html`.

*A bilingual (BM/EN) maths learning web app for Malaysian secondary students, KSSM Form 1–5. It needs no server, no account and no install: just open `index.html`.*

## Ciri-ciri / Features

| | |
|---|---|
| 📚 **53 bab** | Semua bab Tingkatan 1 (13), 2 (13), 3 (9), 4 (10), 5 (8) mengikut sukatan KSSM. Setiap bab ada nota, rumus, contoh, kesilapan lazim, contoh KBAT/SPM, "Cuba sendiri" dan istilah BM ↔ EN. |
| ✏️ **Latihan tanpa had** | Soalan dijana secara rawak (objektif & subjektif) dengan **skema jawapan langkah demi langkah** (K1/N1). |
| 🧠 **KBAT** | Soalan aras tinggi untuk setiap bab, dan Cabaran KBAT bagi setiap tingkatan. |
| 📝 **Ujian rawak** | Pilih bab, bilangan soalan, jenis (objektif/subjektif/campuran) dan pemasa. Setiap set mempunyai **kod** (cth. `F4-20-K-7QX2M`), jadi rakan atau guru boleh membuka soalan yang sama. |
| 🎓 **Kertas gaya SPM** | Kertas 1 (40 objektif, 90 min) dan Kertas 2 (Bahagian A/B/C, 100 markah) mengikut format 1449 mulai 2021, dengan tanda sendiri menggunakan skema. Ada juga pilihan peperiksaan akhir tahun bagi setiap tingkatan. |
| 🧪 **6 makmal interaktif** | Pemplot graf (linear, kuadratik, kubik, salingan, trigonometri), Pythagoras, simulasi kebarangkalian, transformasi, kalkulator statistik dan kalkulator faedah. |
| 🎮 **10 permainan** | Kilat Integer, Neraca Algebra, Kuasa & Punca, Padanan Indeks, Penembak Koordinat, Teka Sudut, Detektif Graf, Penukar Asas, Bulatan Trig, Matriks Pantas. |
| 🏅 **Lencana & laporan** | 12 lencana, XP, tahap, streak harian, laporan kemajuan mengikut bab dan cadangan ulang kaji. |
| 🖨️ **Cetak** | Lembaran kerja + skema, buku nota, Kertas 1/2 dan laporan (atau "Simpan sebagai PDF"). |
| 🃏 **Album Kad Legenda** | 42 kad tokoh, nombor dan idea matematik (dengan fakta benar) diperoleh melalui latihan, ujian, Cabaran Harian, kertas SPM dan rekod permainan. |
| 🎓 **Sijil Tamat Tingkatan** | Sijil boleh cetak apabila semua bab ≥ 70% dan satu ujian ≥ 60%. |
| ⚡ **Cabaran Harian** | 5 soalan baharu setiap hari (1 KBAT), dengan hadiah kad. |
| 🔍 **Nota interaktif** | Contoh langkah demi langkah, Semak Faham dalam nota, kad imbas rumus, kotak "Dunia Sebenar" + soalan fikir, dan 20 contoh tambahan berpenyelesaian bagi setiap bab. |
| 📂 **Kertas percubaan sebenar** | Pautan ke kertas percubaan SPM Matematik (EduKaji, trial.spmpaper.me) mengikut tahun dan negeri. Kertas rawak dalam app menggunakan muka depan, arahan dan senarai rumus gaya rasmi 1449. |
| 📱 **PWA** | Boleh dipasang pada telefon dan berfungsi pada skrin kecil. |

> **Nota tentang soalan "tahun lepas":** Semua soalan gaya SPM dalam aplikasi ini ialah **soalan asal** yang mengikut format SPM. Ia bukan salinan kertas peperiksaan sebenar Lembaga Peperiksaan, kerana kertas tersebut dilindungi hak cipta.
>
> *All SPM-style questions are **original** and follow the SPM format. They are not copies of real exam-board papers, which are copyrighted.*

## Struktur fail / File structure

```
index.html          halaman utama
config.js           nama app & nama sekolah (untuk cetakan)
manifest.json       tetapan PWA
css/style.css       gaya
icons/              ikon app
js/i18n.js          BM / EN
js/core.js          enjin: rawak bersemai, format nombor, pembina soalan objektif, rajah SVG
js/f1.js … f5.js    nota + penjana soalan bagi setiap tingkatan
js/spm.js           pembina Kertas 1 & Kertas 2 + bank soalan berstruktur
js/realworld.js     kotak "Dunia Sebenar" + soalan fikir bagi 53 bab
js/cards.js         kad koleksi Album
js/labs.js          makmal interaktif
js/games.js         permainan
js/sound.js         kesan bunyi (Web Audio, tiada fail bunyi)
js/app.js           penghala, profil, latihan, ujian, kertas SPM, laporan, cetak
```

## Menjalankan / Running

* **Terus:** buka `index.html` dalam pelayar.
* **Pelayan tempatan:** `python3 -m http.server 8000` kemudian buka <http://localhost:8000>.
* **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root.

## Menambah atau mengubah soalan / Adding questions

Setiap bab didaftarkan dengan `MM.add(tingkatan, { id, no, icon, color, t: [BM, EN], notes(), gens: [[fungsi, pemberat], …], kbat: [fungsi, …] })`. Setiap fungsi penjana memulangkan objek daripada `mcq(soalan, jawapan, [pengganggu], [langkah skema], { num })`. Lihat mana-mana bab dalam `js/f1.js` sebagai contoh.

## Data & privasi / Data & privacy

Kemajuan disimpan dalam `localStorage` pada peranti pengguna sahaja. Tiada data dihantar ke mana-mana pelayan. Pengguna boleh memuat turun dan memulihkan fail sandaran di halaman Profil.

*Progress is stored only in the browser's `localStorage`, and no data is sent anywhere. Users can download and restore a backup file from the Profile page.*

## Penghargaan / Credits

Reka bentuk berasaskan **MateMagik (Matematik Tahun 1–6)**. Kadar cukai pendapatan dalam Bab 4 Tingkatan 5 mengikut jadual LHDN bagi Tahun Taksiran 2025; semak hasil.gov.my untuk kadar terkini.

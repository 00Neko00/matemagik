/* =========================================================
   TETAPAN MATEMAGIK
   ---------------------------------------------------------
   Tanpa Firebase: data murid disimpan pada peranti ini dan
   diikat kepada e-mel (boleh eksport/import sandaran).

   Dengan Firebase (percuma): data disegerakkan ke awan dan
   boleh dibuka di mana-mana peranti dengan e-mel + kata laluan
   yang sama. Isi nilai di bawah daripada:
   Firebase Console → Project settings → Your apps → Web app.
   Lihat README.md untuk langkah penuh.
   ========================================================= */
window.MM_CONFIG = {
  appName: 'MateMagik',
  // Versi laman web (tukar setiap kali ada kemas kini; dipaparkan di Profil)
  webVersion: '2026.12.24c',
  // Alamat laman web (untuk pautan 'kembali ke app' selepas set semula kata laluan)
  siteUrl: 'https://00neko00.github.io/matemagik/rendah/',
  // Laman rasmi (harga, tentang kami, hubungi) & app Menengah
  homeUrl: 'https://00neko00.github.io/matemagik/',
  secondaryUrl: '../menengah/',
  // Pautan APK Android terkini (GitHub Release). Kosongkan jika tiada.
  apkUrl: 'https://00neko00.github.io/matemagik/download/MateMagik.apk',
  // Fail versi untuk semakan kemas kini APK (dalam repo GitHub, dipaparkan oleh GitHub Pages).
  versionUrl: 'https://00neko00.github.io/matemagik/version.json',
  schoolName: '', // contoh: 'SK Pangkalan TLDM Kota Kinabalu' (dipaparkan pada kertas cetakan)
  // Alamat program tetapan semula kata laluan ID murid (folder pelayan/), cth. 'https://matemagik-kata-laluan.nama.workers.dev'.
  // Kosong = cara lama (kata laluan disimpan). Diisi = kata laluan tidak lagi disimpan atau dipaparkan semula.
  kataLaluanUrl: '',
  // Admin (boleh urus pelan pengguna). Mesti sama dengan e-mel dalam firestore.rules.
  adminEmails: ['amirul12mukminin@gmail.com'],
  // Halaman Admin: 'pilih' = Google atau kata laluan; true = Google sahaja (pengesahan dua langkah ikut akaun Google anda).
  // Hidupkan Google dalam Firebase → Authentication → Sign-in method dahulu.
  adminGoogle: 'pilih',
  // Had pelan Percuma
  free: { practicePerDay: 10, games: ['belon', 'kad', 'bs'] },
  // Harga sebulan (RM). Pelan tahunan = bayar 11 bulan, dapat 12 bulan (1 bulan percuma).
  plans: { parent: 12.90, student: 7.90, teacher: 24.90 },
  // Pakej berasingan: Tahun 1–6 (plans di atas), Tingkatan 1–5, dan pakej kedua-dua (jimat). Harga sebulan (RM).
  plansMenengah: { parent: 12.90, student: 7.90, teacher: 24.90 },
  plansBoth: { parent: 19.90, student: 11.90, teacher: 39.90 },
  yearPayMonths: 11,
  // Hubungi kami (laman rasmi /laman/). WhatsApp: nombor penuh tanpa + (cth. '60123456789'), kosongkan jika tiada.
  contactEmail: 'amirul12mukminin@gmail.com',
  whatsapp: '',
  // Penerima bayaran (dipaparkan & disemak oleh AI pada resit), cth. 'MUHAMMAD AMIRUL BIN ...'
  payee: '',
  // Cara bayar (HTML ringkas). Contoh: 'DuitNow / Maybank 1234 5678 9012 (Nama). Hantar resit kepada admin.'
  payInfo: '',
  firebase: {
    apiKey: 'AIzaSyCTUenGNt_n02FvA226JezK9uT4HyOo_Xc',
    authDomain: 'matemagic-45e80.firebaseapp.com',
    projectId: 'matemagic-45e80',
    appId: '1:274829090403:web:5a3eb205b4c817857a2256',
  },
};

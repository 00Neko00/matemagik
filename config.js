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
  // Alamat laman web (untuk pautan 'kembali ke app' selepas set semula kata laluan)
  siteUrl: 'https://00neko00.github.io/matemagik/',
  // Pautan APK Android terkini (GitHub Release). Kosongkan jika tiada.
  apkUrl: 'https://github.com/00Neko00/matemagik/releases/download/v1.0.7/MateMagik.apk',
  // Fail versi untuk semakan kemas kini APK (dalam repo GitHub, dipaparkan oleh GitHub Pages).
  versionUrl: 'https://00neko00.github.io/matemagik/version.json',
  schoolName: '',
  // Admin (boleh urus pelan pengguna). Mesti sama dengan e-mel dalam firestore.rules.
  adminEmails: ['amirul12mukminin@gmail.com'],
  // Had pelan Percuma
  free: { practicePerDay: 10, games: ['belon', 'kad', 'bs'] },
  // Harga (kosongkan jika belum ditetapkan) — contoh: 'RM9.90/bulan'
  prices: { parentMonthly: '', parentYearly: '', teacherMonthly: '', teacherYearly: '' },
  // Cara bayar (HTML ringkas). Contoh: 'DuitNow / Maybank 1234 5678 9012 (Nama). Hantar resit kepada admin.'
  payInfo: '', // contoh: 'SK Pangkalan TLDM Kota Kinabalu' (dipaparkan pada kertas cetakan)
  firebase: {
    apiKey: 'AIzaSyCTUenGNt_n02FvA226JezK9uT4HyOo_Xc',
    authDomain: 'matemagic-45e80.firebaseapp.com',
    projectId: 'matemagic-45e80',
    appId: '1:274829090403:web:5a3eb205b4c817857a2256',
  },
};

/* =========================================================
   TETAPAN / SETTINGS — MateMagik Menengah (Tingkatan 1–5)
   ---------------------------------------------------------
   Tanpa Firebase: data pelajar disimpan pada peranti ini sahaja.
   Dengan Firebase: akaun (e-mel + kata laluan) menyegerakkan
   kemajuan ke awan — sama akaun dengan MateMagik Tahun 1–6.
   Lihat PANDUAN-DATABASE.md.
   ========================================================= */
window.MM_CONFIG = {
  appName: 'MateMagik Menengah',
  webVersion: '2026.12.24d', // versi laman web — naikkan setiap kali laman dikemas kini
  version: '1.1.1', // mesti sama dengan versionName dalam android-app/android/app/build.gradle
  // Alamat laman web (pautan selepas set semula kata laluan)
  siteUrl: 'https://00neko00.github.io/matemagik/menengah/',
  // Pautan APK Android terkini (GitHub Release). Kosongkan jika tiada.
  apkUrl: 'https://00neko00.github.io/matemagik/menengah/download/MateMagik-Menengah.apk',
  // Fail versi untuk semakan kemas kini APK
  versionUrl: 'https://00neko00.github.io/matemagik/menengah/version.json',
  // App Tahun 1–6 (pautan di skrin mula)
  primaryUrl: 'https://00neko00.github.io/matemagik/rendah/',
  schoolName: '', // contoh: 'SMK Taman Desa' (dipaparkan pada kertas cetakan / shown on printouts)
  // Projek Firebase yang sama dengan MateMagik Tahun 1–6. Data disimpan di users/{uid}/menengah.
  // Alamat program tetapan semula kata laluan ID murid (folder pelayan/), cth. 'https://matemagik-kata-laluan.nama.workers.dev'.
  // Kosong = cara lama (kata laluan disimpan). Diisi = kata laluan tidak lagi disimpan atau dipaparkan semula.
  kataLaluanUrl: '',
  // Admin (same as Tahun 1–6) — sees every account; pilot/Premium is managed in the Tahun 1–6 admin page
  adminEmails: ['amirul12mukminin@gmail.com'],
  // Langganan Premium dibuat dalam app Tahun 1–6 (akaun yang sama)
  premiumUrl: '../rendah/index.html#/premium',
  liveUrl: '../rendah/index.html#/live',
  joinUrl: '../rendah/index.html#/sertai',
  firebaseCollection: 'menengah',
  firebase: {
    apiKey: 'AIzaSyCTUenGNt_n02FvA226JezK9uT4HyOo_Xc',
    authDomain: 'matemagic-45e80.firebaseapp.com',
    projectId: 'matemagic-45e80',
    appId: '1:274829090403:web:5a3eb205b4c817857a2256',
  },
};

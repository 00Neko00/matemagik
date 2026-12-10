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
  version: '1.0.0', // mesti sama dengan versionName dalam android-app/android/app/build.gradle
  // Alamat laman web (pautan selepas set semula kata laluan)
  siteUrl: 'https://00neko00.github.io/matemagik/menengah/',
  // Pautan APK Android terkini (GitHub Release). Kosongkan jika tiada.
  apkUrl: 'https://github.com/00Neko00/matemagik/releases/download/menengah-v1.0.0/MateMagik-Menengah.apk',
  // Fail versi untuk semakan kemas kini APK
  versionUrl: 'https://00neko00.github.io/matemagik/menengah/version.json',
  // App Tahun 1–6 (pautan di skrin mula)
  primaryUrl: 'https://00neko00.github.io/matemagik/',
  schoolName: '', // contoh: 'SMK Taman Desa' (dipaparkan pada kertas cetakan / shown on printouts)
  // Projek Firebase yang sama dengan MateMagik Tahun 1–6. Data disimpan di users/{uid}/menengah.
  firebaseCollection: 'menengah',
  firebase: {
    apiKey: 'AIzaSyCTUenGNt_n02FvA226JezK9uT4HyOo_Xc',
    authDomain: 'matemagic-45e80.firebaseapp.com',
    projectId: 'matemagic-45e80',
    appId: '1:274829090403:web:5a3eb205b4c817857a2256',
  },
};

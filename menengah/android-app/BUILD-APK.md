# Bina APK Android — MateMagik Menengah

App web berada dalam folder `menengah/`. Untuk membina APK:

```bash
cd menengah/android-app
npm install
rm -rf www && mkdir www && cp -r ../index.html ../config.js ../manifest.json ../css ../js ../icons www/
npx cap sync android
cd android
# kunci tandatangan TIDAK ada dalam repo; simpan menengah-release.jks dengan selamat (luar talian)
MM_KEYSTORE=/path/to/menengah-release.jks MM_KEY_PASS=<kata-laluan> ./gradlew assembleRelease
```
Hasil: `android/app/build/outputs/apk/release/app-release.apk` → namakan semula `MateMagik-Menengah.apk`.

## Keluaran baharu
1. Naikkan `versionCode` (+1) dan `versionName` dalam `android/app/build.gradle`.
2. Samakan `version` dalam `../config.js` dan `../version.json`.
3. Muat naik APK ke GitHub Release bertag `menengah-vX.Y.Z`, kemas kini pautan `apk` dalam `version.json`.
4. App yang sudah dipasang akan menunjukkan "Versi baharu tersedia" dan boleh kemas kini sendiri.

> Guna kunci yang **sama** setiap kali. Jika kunci hilang, telefon tidak boleh mengemas kini app — pelajar terpaksa nyahpasang dan pasang semula.

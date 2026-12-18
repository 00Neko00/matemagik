# Bina APK Android — MateMagik Menengah

Sejak **1.1.0** app membuka laman web secara terus (`server.url` dalam `capacitor.config.json`:
https://00neko00.github.io/matemagik/menengah/), sama seperti app Tahun 1–6. Setiap kemas kini laman web
sampai ke app serta-merta; APK baharu hanya perlu untuk perubahan native (ikon, kebenaran, MainActivity.java).

APK dibina oleh GitHub Actions ("Build Android APK"), ditandatangani dengan kunci yang **sama** dengan app
Tahun 1–6 (`matemagik-release.jks`, rahsia repo `MM_KEYSTORE_B64` + `MM_KEY_PASS`).
Untuk menerbitkan: commit di cawangan (bukan main) dengan `[publish-apk-menengah]` dalam mesej commit;
GitHub akan meletakkan APK bertandatangan ke `menengah/download/MateMagik-Menengah.apk`. Kemudian naikkan
`menengah/version.json` dan `menengah/config.js` (version) serta `versionCode`/`versionName`.

Nota: 1.0.x ditandatangani dengan kunci lain (`menengah-release.jks`), jadi pengguna 1.0.x perlu buang app
lama sekali sebelum memasang 1.1.0. Versi seterusnya dikemas kini terus.

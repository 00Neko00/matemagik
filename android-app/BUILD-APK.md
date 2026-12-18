# Build the Android APK

Since **1.1.0** the app opens the live website (`server.url` in `capacitor.config.json`:
https://00neko00.github.io/matemagik/rendah/). Every website update reaches the app at once,
so a new APK is only needed for native changes (icon, permissions, MainActivity.java).
`www/` only holds `offline.html`, shown when there is no internet.

```bash
cd android-app
npm install
mkdir -p www && cp offline.html www/offline.html && cp offline.html www/index.html   # if www/ is missing
npx cap sync android
cd android
# signing key is NOT in this repository; keep matemagik-release-2026.jks + password safe offline
MM_KEYSTORE=/path/to/matemagik-release-2026.jks MM_KEY_PASS=<password> ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../../download/MateMagik.apk
```
Then raise `versionCode` / `versionName` in `android/app/build.gradle` and `version.json`
(the app shows an update prompt when `version.json` has a newer version).

Note: 1.1.0 is signed with a NEW key (`matemagik-release-2026.jks`). Phones with 1.0.x must
uninstall once before installing 1.1.0. Later versions signed with the same key update in place.

## 1.2.0 (Tahun 1–6) / Menengah 1.0.2
Adds `AndroidBridge.setOrientation('landscape' | 'auto')`: the games turn the phone to landscape
(full screen) while they are open and give rotation back when you leave. Build and sign as above,
upload the APKs to `download/`, then raise `version.json` (1.2.0) and `menengah/version.json` (1.0.2)
so phones are offered the update. Until then the website shows a "turn your phone" card instead.

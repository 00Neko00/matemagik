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

## 1.2.0 (source ready, not built yet)
- `AndroidBridge.setLandscape(true/false)` in `MainActivity.java`: the games Geng Haiwan Piksel and Kancil Kilat
  call it (from `rendah/js/landscape.js`) so phones turn to landscape and hide the system bars while a game is open.
  Tablets keep following rotation. `versionCode 11`, `versionName "1.2.0"` are already set in `build.gradle`.
- Build and sign it with the same `matemagik-release-2026.jks` as 1.1.0 so it updates in place, copy it to
  `download/MateMagik.apk`, then set `"version": "1.2.0"` in `version.json` (only after the new APK is uploaded,
  otherwise the update prompt offers the old file).
- The website change already works inside 1.1.0: when the phone stays upright, the game is turned sideways to fill the screen.

## Building on GitHub (no computer needed)
- **Build Android APK** (Actions tab → Run workflow) builds the app; the APK is attached to the run as `MateMagik-apk`.
  It signs with the repository secrets `MM_KEYSTORE_B64` + `MM_KEY_PASS` when they exist.
- **Create signing key** makes a new key once and saves it as those two secrets (needs a temporary `MM_ADMIN_TOKEN`
  secret: a fine-grained token for this repository with "Secrets: Read and write"; delete it afterwards).
  The key never leaves GitHub. A new key means phones must uninstall the old app once before installing.

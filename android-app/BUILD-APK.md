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
# signing key is NOT in this repository; keep matemagik-release.jks + password safe offline
MM_KEYSTORE=/path/to/matemagik-release.jks MM_KEY_PASS=<password> ./gradlew assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../../download/MateMagik.apk
```
Then raise `versionCode` / `versionName` in `android/app/build.gradle` and `version.json`
(the app shows an update prompt when `version.json` has a newer version).

Signing keys so far:
- 1.0.x: an older key. 1.1.0: `matemagik-release-2026.jks`. 1.2.0 and later: `matemagik-release.jks` (alias `matemagik`,
  one password for the keystore and the key).
- Each key change means phones must uninstall the old app once. From 1.2.0 on, keep using `matemagik-release.jks`
  so updates install in place.

## 1.2.0
- `AndroidBridge.setLandscape(true/false)` in `MainActivity.java`: the games Geng Haiwan Piksel and Kancil Kilat
  call it (from `rendah/js/landscape.js`) so phones turn to landscape and hide the system bars while a game is open.
  Tablets keep following rotation. `versionCode 11`, `versionName "1.2.0"`.
- Built and signed on GitHub with `matemagik-release.jks` (not the 1.1.0 key), so 1.1.0 users uninstall once.
- The website change also works inside 1.1.0: when the phone stays upright, the game is turned sideways to fill the screen.

## Building on GitHub (no computer needed)
- **Build Android APK** (Actions tab → Run workflow) builds the app; the APK is attached to the run as `MateMagik-apk`.
  It signs with the repository secrets `MM_KEYSTORE_B64` (the .jks file as base64) + `MM_KEY_PASS` (its password).
- To put the signed APK into `download/MateMagik.apk` on a branch, tick **publish** when running the workflow, or push
  a commit whose message contains `[publish-apk]`. The workflow commits the APK to that branch; it reaches users only
  after the branch is merged to main. It refuses to do this on main itself or when the APK is unsigned.

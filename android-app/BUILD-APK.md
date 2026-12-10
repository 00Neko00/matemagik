# Build the Android APK

The web app lives in the repository root. To build the APK:

```bash
cd android-app
npm install
rm -rf www && mkdir www && cp -r ../rendah/index.html ../rendah/config.js ../rendah/manifest.json ../rendah/css ../rendah/js ../rendah/icons www/
npx cap sync android
cd android
# signing key is NOT in this repository; keep matemagik-release.jks safe offline
MM_KEYSTORE=/path/to/matemagik-release.jks MM_KEY_PASS=<password> ./gradlew assembleRelease bundleRelease
```
Output: `android/app/build/outputs/apk/release/app-release.apk` and `bundle/release/app-release.aab`.
Increase `versionCode` / `versionName` in `android/app/build.gradle` for every new release.

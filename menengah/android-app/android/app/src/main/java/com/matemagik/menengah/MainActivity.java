package com.matemagik.menengah;

import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.ActivityInfo;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import android.view.View;
import android.view.ViewGroup;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {

    /** Downloaded update waiting for the "install unknown apps" permission. */
    private File pendingApk = null;
    private volatile boolean downloading = false;

    private void jsUpdate(String state, int pct) {
        runOnUiThread(() -> getBridge().getWebView().evaluateJavascript(
                "window.MM_onUpdate && window.MM_onUpdate('" + state + "'," + pct + ")", null));
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getPackageManager().canRequestPackageInstalls();
    }

    private void launchInstaller(File apk) {
        try {
            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", apk);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
            pendingApk = null;
            jsUpdate("install", 100);
        } catch (Exception e) {
            jsUpdate("error", 0);
        }
    }

    private void installOrAskPermission(File apk) {
        if (canInstall()) { launchInstaller(apk); return; }
        pendingApk = apk;
        jsUpdate("perm", 100);
        runOnUiThread(() -> {
            try {
                startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
            } catch (Exception e) { jsUpdate("error", 0); }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        // Back from the "allow install" settings screen: continue the update.
        if (pendingApk != null && pendingApk.exists() && canInstall()) launchInstaller(pendingApk);
    }

    private volatile boolean gameLand = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView wv = getBridge().getWebView();
        wv.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

        // Keep the app BELOW the status bar and ABOVE the navigation/gesture bar (Android 15 edge-to-edge).
        getWindow().getDecorView().setBackgroundColor(0xFFFEF8EE);
        WindowInsetsControllerCompat ctl = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        ctl.setAppearanceLightStatusBars(true);
        ctl.setAppearanceLightNavigationBars(true);
        ViewCompat.setOnApplyWindowInsetsListener(wv, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            ViewGroup.MarginLayoutParams lp = (ViewGroup.MarginLayoutParams) v.getLayoutParams();
            // In a game on a phone (landscape, bars hidden) the page fills the whole screen, camera notch included —
            // the game keeps its buttons clear of the notch itself (CSS safe-area). Otherwise a light strip showed beside the game.
            boolean full = gameLand;
            lp.topMargin = full ? 0 : bars.top;
            lp.leftMargin = full ? 0 : bars.left;
            lp.rightMargin = full ? 0 : bars.right;
            lp.bottomMargin = full ? ime.bottom : Math.max(bars.bottom, ime.bottom);
            v.setLayoutParams(lp);
            return WindowInsetsCompat.CONSUMED;
        });
        ViewCompat.requestApplyInsets(wv);
    }

    /** Exposed to JavaScript as window.AndroidBridge */
    public class AndroidBridge {

        /** Opens the Android print dialog for the current page (user can choose "Save as PDF"). */
        @JavascriptInterface
        public void print(final String title) {
            runOnUiThread(() -> {
                WebView wv = getBridge().getWebView();
                PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                String jobName = (title == null || title.isEmpty()) ? "MateMagik Menengah" : title;
                PrintDocumentAdapter adapter = wv.createPrintDocumentAdapter(jobName);
                pm.print(jobName, adapter, new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
            });
        }

        /**
         * Games (Geng Haiwan Piksel, Kancil Kilat) call setLandscape(true) when they open and false when they close.
         * Phones turn to landscape (either side, following the sensor) and hide the status/navigation bars;
         * tablets (smallest width 600 dp or more) keep following the user's rotation.
         */
        @JavascriptInterface
        public void setLandscape(final boolean on) {
            runOnUiThread(() -> {
                boolean phone = getResources().getConfiguration().smallestScreenWidthDp < 600;
                boolean land = on && phone;
                setRequestedOrientation(land ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                WindowInsetsControllerCompat ctl = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
                if (land) {
                    ctl.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    ctl.hide(WindowInsetsCompat.Type.systemBars());
                } else {
                    ctl.show(WindowInsetsCompat.Type.systemBars());
                }
                gameLand = land;
                if (Build.VERSION.SDK_INT >= 28) {
                    android.view.WindowManager.LayoutParams wl = getWindow().getAttributes();
                    wl.layoutInDisplayCutoutMode = land ? android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES : android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
                    getWindow().setAttributes(wl);
                }
                getWindow().getDecorView().setBackgroundColor(land ? 0xFF1B1530 : 0xFFFEF8EE);
                ViewCompat.requestApplyInsets(getBridge().getWebView());
            });
        }

        /** Installed app version, e.g. "1.0.8". */
        @JavascriptInterface
        public String appVersion() {
            try {
                PackageInfo pi = getPackageManager().getPackageInfo(getPackageName(), 0);
                return pi.versionName;
            } catch (Exception e) { return ""; }
        }

        /** Downloads the new APK inside the app (progress sent to window.MM_onUpdate) and opens the Android installer. */
        @JavascriptInterface
        public void installUpdate(final String url) {
            if (downloading) return;
            downloading = true;
            new Thread(() -> {
                HttpURLConnection c = null;
                try {
                    File dir = new File(getCacheDir(), "updates");
                    dir.mkdirs();
                    File out = new File(dir, "MateMagik-Menengah-update.apk");
                    URL u = new URL(url);
                    // follow redirects (GitHub release -> download server)
                    for (int hop = 0; hop < 6; hop++) {
                        c = (HttpURLConnection) u.openConnection();
                        c.setInstanceFollowRedirects(false);
                        c.setConnectTimeout(20000);
                        c.setReadTimeout(30000);
                        int code = c.getResponseCode();
                        if (code >= 300 && code < 400) {
                            String loc = c.getHeaderField("Location");
                            c.disconnect();
                            u = new URL(u, loc);
                            continue;
                        }
                        if (code != 200) throw new Exception("HTTP " + code);
                        break;
                    }
                    long total = c.getContentLengthLong();
                    long done = 0; int last = -1;
                    try (InputStream in = c.getInputStream(); FileOutputStream fos = new FileOutputStream(out)) {
                        byte[] buf = new byte[32768]; int n;
                        while ((n = in.read(buf)) > 0) {
                            fos.write(buf, 0, n); done += n;
                            int pct = total > 0 ? (int) (done * 100 / total) : 0;
                            if (pct != last) { last = pct; jsUpdate("progress", pct); }
                        }
                    }
                    if (done < 100000) throw new Exception("file too small");
                    runOnUiThread(() -> installOrAskPermission(out));
                } catch (Exception e) {
                    jsUpdate("error", 0);
                } finally {
                    if (c != null) c.disconnect();
                    downloading = false;
                }
            }).start();
        }

        /** Saves a text file (e.g. progress backup) into the Downloads folder. */
        @JavascriptInterface
        public boolean saveText(String fileName, String content) {
            try {
                byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, fileName);
                    v.put(MediaStore.Downloads.MIME_TYPE, "application/json");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return false;
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) { os.write(bytes); }
                } else {
                    File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (dir == null) return false;
                    try (FileOutputStream fos = new FileOutputStream(new File(dir, fileName))) { fos.write(bytes); }
                }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Disimpan dalam Downloads: " + fileName, Toast.LENGTH_LONG).show());
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }
}

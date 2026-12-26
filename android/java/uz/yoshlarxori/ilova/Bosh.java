package uz.yoshlarxori.ilova;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Yagona oyna: ilova sahifalari APK ichidan ochiladi, tashqi havolalar brauzerga ketadi. */
public class Bosh extends Activity {
    static final String XOST = "appassets.androidplatform.net";
    static final String ILDIZ = "https://" + XOST + "/";
    static final String BOSHI = ILDIZ + "ilova/index.html";
    private static final int MIKROFON = 1;
    static final int XABAR = 2;

    WebView veb;
    private FrameLayout asos;
    private View ustki, pastki;
    private PermissionRequest kutayotgan;

    @Override
    protected void onCreate(Bundle holat) {
        super.onCreate(holat);
        asos = new FrameLayout(this);
        asos.setBackgroundColor(Color.rgb(124, 15, 45));
        ustki = new View(this);
        pastki = new View(this);
        asos.addView(ustki, new FrameLayout.LayoutParams(-1, 0, Gravity.TOP));
        asos.addView(pastki, new FrameLayout.LayoutParams(-1, 0, Gravity.BOTTOM));
        setContentView(asos);
        chetlar();
        vebYasa();
        veb.loadUrl(BOSHI + yol(getIntent()));
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::orqaga);
    }

    /** Belgini bosib turganda chiqadigan tezkor yoʻllar: yoshlarxori://mashq/pianino */
    static String yol(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null || !"yoshlarxori".equals(u.getScheme())) return "";
        String y = u.getHost() + (u.getPath() == null ? "" : u.getPath());
        return y.matches("[a-z]{2,12}(/[a-z0-9]{1,12})?") ? "#/" + y : "";
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String y = yol(i);
        if (veb != null && !y.isEmpty()) veb.evaluateJavascript("location.hash='" + y + "'", null);
    }

    /** Android 11 dan boshlab ekran toʻliq bizniki: holat satri ostini oʻzimiz boʻyaymiz. */
    private void chetlar() {
        if (Build.VERSION.SDK_INT < 30) return;
        Window w = getWindow();
        w.setDecorFitsSystemWindows(false);
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        w.setNavigationBarContrastEnforced(false);
        asos.setOnApplyWindowInsetsListener((v, in) -> {
            Insets b = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            int k = Math.max(b.bottom, in.getInsets(WindowInsets.Type.ime()).bottom);
            balandlik(ustki, b.top);
            balandlik(pastki, b.bottom);
            if (veb != null) {
                FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) veb.getLayoutParams();
                p.setMargins(b.left, b.top, b.right, k);
                veb.setLayoutParams(p);
            }
            return WindowInsets.CONSUMED;
        });
    }

    private static void balandlik(View v, int h) {
        v.getLayoutParams().height = h;
        v.requestLayout();
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void vebYasa() {
        veb = new WebView(this);
        veb.setBackgroundColor(Color.rgb(124, 15, 45));
        veb.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = veb.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(kattalik(getResources().getConfiguration()));
        veb.addJavascriptInterface(new Koprik(this), "YXKoprik");
        veb.setWebViewClient(new Mijoz());
        veb.setWebChromeClient(new Ruxsat());
        asos.addView(veb, 0, new FrameLayout.LayoutParams(-1, -1));
        asos.requestApplyInsets();
    }

    /** Telefonda katta shrift tanlangan boʻlsa hurmat qilamiz, lekin tugmalar sigʻadigan darajada. */
    static int kattalik(Configuration c) {
        return Math.round(Math.max(85, Math.min(125, c.fontScale * 100)));
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        if (veb != null) veb.getSettings().setTextZoom(kattalik(c));
    }

    private String ustRang, pastRang;

    /** Ochilish ekrani yopilayotganda berilgan rang yoʻqolib qolishi mumkin, shuning uchun oyna faollashganda qayta qoʻyiladi. */
    @Override
    public void onWindowFocusChanged(boolean faol) {
        super.onWindowFocusChanged(faol);
        if (faol && ustRang != null) rang(ustRang, pastRang);
    }

    void rang(String ust, String past) {
        final int u, p;
        try {
            u = Color.parseColor(ust);
            p = Color.parseColor(past);
        } catch (RuntimeException e) {
            return;
        }
        ustRang = ust;
        pastRang = past;
        ustki.setBackgroundColor(u);
        pastki.setBackgroundColor(p);
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = w.getInsetsController();
            if (c == null) return;
            int t = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS, n = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            c.setSystemBarsAppearance((yorug(u) ? t : 0) | (yorug(p) ? n : 0), t | n);
            return;
        }
        int f = yorug(u) ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0;
        w.setStatusBarColor(u);
        if (Build.VERSION.SDK_INT >= 26) {
            w.setNavigationBarColor(p);
            if (yorug(p)) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        w.getDecorView().setSystemUiVisibility(f);
    }

    static boolean yorug(int c) {
        return 0.299 * Color.red(c) + 0.587 * Color.green(c) + 0.114 * Color.blue(c) > 150;
    }

    static boolean bizniki(Uri u) {
        return u != null && "https".equals(u.getScheme()) && XOST.equals(u.getHost());
    }

    /** Tashqi havola: brauzer, Telegram, xarita, telefon. */
    void tashqariga(Uri u) {
        String s = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
        if (!(s.equals("https") || s.equals("http") || s.equals("tg") || s.equals("tel") || s.equals("mailto") || s.equals("geo"))) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (ActivityNotFoundException | SecurityException e) {
            Toast.makeText(this, "Bu havolani ochadigan ilova topilmadi", Toast.LENGTH_LONG).show();
        }
    }

    private static final Map<String, String> TUR = new HashMap<>();
    static {
        TUR.put("html", "text/html");
        TUR.put("js", "text/javascript");
        TUR.put("css", "text/css");
        TUR.put("json", "application/json");
        TUR.put("png", "image/png");
        TUR.put("jpg", "image/jpeg");
        TUR.put("webp", "image/webp");
        TUR.put("svg", "image/svg+xml");
        TUR.put("woff2", "font/woff2");
        TUR.put("mp3", "audio/mpeg");
    }

    /** APK ichidagi faylni beradi. Topilmasa 404 qaytadi, internetga chiqmaydi. */
    WebResourceResponse ichkaridan(Uri u) {
        String y = u.getPath() == null ? "/" : u.getPath();
        if (y.endsWith("/")) y += "index.html";
        y = y.substring(1);
        String k = y.substring(y.lastIndexOf('.') + 1), tur = TUR.get(k);
        Map<String, String> bosh = new HashMap<>();
        bosh.put("Cache-Control", "no-store");
        bosh.put("X-Content-Type-Options", "nosniff");
        try {
            if (y.contains("..")) throw new IOException(y);
            InputStream in = getAssets().open(y);
            boolean matn = tur != null && (tur.startsWith("text/") || tur.contains("json"));
            return new WebResourceResponse(tur == null ? "application/octet-stream" : tur, matn ? "utf-8" : null, 200, "OK", bosh, in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", bosh, new ByteArrayInputStream(new byte[0]));
        }
    }

    class Mijoz extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            return bizniki(q.getUrl()) ? ichkaridan(q.getUrl()) : null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
            if (bizniki(q.getUrl())) return false;
            tashqariga(q.getUrl());
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            asos.removeView(v);
            v.destroy();
            veb = null;
            recreate();
            return true;
        }
    }

    class Ruxsat extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest q) {
            boolean ovoz = false;
            for (String r : q.getResources()) ovoz |= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r);
            if (!ovoz || !bizniki(q.getOrigin())) {
                q.deny();
            } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                if (kutayotgan != null) kutayotgan.deny();
                kutayotgan = q;
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIKROFON);
            }
        }

        @Override
        public void onPermissionRequestCanceled(PermissionRequest q) {
            if (q == kutayotgan) kutayotgan = null;
        }
    }

    @Override
    public void onRequestPermissionsResult(int kod, String[] nomlar, int[] javob) {
        super.onRequestPermissionsResult(kod, nomlar, javob);
        boolean ha = javob.length > 0 && javob[0] == PackageManager.PERMISSION_GRANTED;
        if (kod == MIKROFON && kutayotgan != null) {
            PermissionRequest q = kutayotgan;
            kutayotgan = null;
            if (ha) q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else q.deny();
        } else if (kod == XABAR && !ha) {
            Toast.makeText(this, "Bildirishnomaga ruxsat berilmasa, eslatma koʻrinmaydi", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        orqaga();
    }

    private void orqaga() {
        if (veb == null) {
            finish();
            return;
        }
        veb.evaluateJavascript("!!(window.yxOrqaga&&window.yxOrqaga())", r -> {
            if (!"true".equals(r)) finish();
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (veb != null) veb.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (veb != null) veb.onResume();
    }

    @Override
    protected void onDestroy() {
        if (veb != null) {
            asos.removeView(veb);
            veb.destroy();
            veb = null;
        }
        super.onDestroy();
    }
}

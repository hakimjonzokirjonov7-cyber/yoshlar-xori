package uz.yoshlarxori.ilova;

import static org.junit.Assert.*;
import static org.robolectric.Shadows.shadowOf;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import org.junit.*;
import org.junit.runner.RunWith;
import org.robolectric.*;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.*;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 29, 33, 35})
public class BoshTest {
    ActivityController<Bosh> c;
    Bosh b;

    @Before public void och() { c = Robolectric.buildActivity(Bosh.class).setup(); b = c.get(); }

    static WebResourceRequest sorov(final String u) {
        return new WebResourceRequest() {
            public Uri getUrl() { return Uri.parse(u); }
            public boolean isForMainFrame() { return true; }
            public boolean isRedirect() { return false; }
            public boolean hasGesture() { return true; }
            public String getMethod() { return "GET"; }
            public Map<String, String> getRequestHeaders() { return new HashMap<>(); }
        };
    }
    static byte[] hammasi(InputStream i) throws IOException { return i.readAllBytes(); }
    WebViewClient mijoz() { return shadowOf(b.veb).getWebViewClient(); }

    @Test public void ochiladi() {
        assertEquals("https://appassets.androidplatform.net/ilova/index.html", shadowOf(b.veb).getLastLoadedUrl());
        WebSettings s = b.veb.getSettings();
        assertTrue(s.getJavaScriptEnabled() && s.getDomStorageEnabled());
        assertFalse(s.getAllowFileAccess()); assertFalse(s.getAllowContentAccess());
        assertNotNull(shadowOf(b.veb).getJavascriptInterface("YXKoprik"));
    }

    @Test public void hammaFaylBeriladi() throws Exception {
        Path a = Paths.get(System.getProperty("yx.assets"));
        Map<String, String> tur = new HashMap<>();
        tur.put("html", "text/html"); tur.put("js", "text/javascript"); tur.put("css", "text/css"); tur.put("json", "application/json"); tur.put("png", "image/png"); tur.put("woff2", "font/woff2");
        int n = 0;
        for (Path f : (Iterable<Path>) Files.walk(a).filter(Files::isRegularFile)::iterator) {
            String y = a.relativize(f).toString().replace('\\', '/');
            WebResourceResponse r = mijoz().shouldInterceptRequest(b.veb, sorov("https://appassets.androidplatform.net/" + Uri.encode(y, "/") + "?x=1#/uy"));
            assertEquals(y, 200, r.getStatusCode());
            assertEquals(y, tur.get(y.substring(y.lastIndexOf('.') + 1)), r.getMimeType());
            assertArrayEquals(y, Files.readAllBytes(f), hammasi(r.getData()));
            n++;
        }
        assertTrue("fayllar: " + n, n > 30);
        assertEquals(200, b.ichkaridan(Uri.parse("https://appassets.androidplatform.net/ilova/")).getStatusCode());
        for (String y : new String[]{"yoʻq.js", "../AndroidManifest.xml", "ilova/../../x", ""}) assertEquals(y, 404, b.ichkaridan(Uri.parse("https://appassets.androidplatform.net/" + y)).getStatusCode());
        assertNull(mijoz().shouldInterceptRequest(b.veb, sorov("https://example.com/a.js")));
    }

    @Test public void tashqiHavola() {
        assertFalse(mijoz().shouldOverrideUrlLoading(b.veb, sorov("https://appassets.androidplatform.net/maxfiylik.html")));
        assertNull(shadowOf(b).getNextStartedActivity());
        for (String u : new String[]{"https://t.me/yoshlar_xori", "tel:+998000000000", "geo:41,69"}) {
            assertTrue(mijoz().shouldOverrideUrlLoading(b.veb, sorov(u)));
            Intent i = shadowOf(b).getNextStartedActivity();
            assertEquals(Intent.ACTION_VIEW, i.getAction()); assertEquals(u, i.getDataString());
        }
        for (String u : new String[]{"intent://x#Intent;end", "file:///data/x", "javascript:alert(1)", "http:", "content://a/b", "https.evil:x"}) {
            assertTrue(u, mijoz().shouldOverrideUrlLoading(b.veb, sorov(u)));
            Intent i = shadowOf(b).getNextStartedActivity();
            assertTrue(u, i == null || u.equals("http:"));
        }
        assertFalse(Bosh.bizniki(Uri.parse("http://appassets.androidplatform.net/")));
        assertFalse(Bosh.bizniki(Uri.parse("https://appassets.androidplatform.net.evil.uz/")));
    }

    static class Sorov extends PermissionRequest {
        final String o; final String[] r; int holat;
        Sorov(String o, String... r) { this.o = o; this.r = r; }
        public Uri getOrigin() { return Uri.parse(o); }
        public String[] getResources() { return r; }
        public void grant(String[] x) { assertArrayEquals(new String[]{RESOURCE_AUDIO_CAPTURE}, x); holat = 1; }
        public void deny() { holat = -1; }
    }
    static final String BIZ = "https://appassets.androidplatform.net/", OV = PermissionRequest.RESOURCE_AUDIO_CAPTURE;

    @Test public void mikrofon() {
        WebChromeClient w = shadowOf(b.veb).getWebChromeClient();
        Sorov a = new Sorov(BIZ, OV), v = new Sorov(BIZ, PermissionRequest.RESOURCE_VIDEO_CAPTURE), t = new Sorov("https://evil.uz/", OV);
        w.onPermissionRequest(v); assertEquals(-1, v.holat);
        w.onPermissionRequest(t); assertEquals(-1, t.holat);
        w.onPermissionRequest(a); assertEquals(0, a.holat);
        assertArrayEquals(new String[]{Manifest.permission.RECORD_AUDIO}, shadowOf(b).getLastRequestedPermission().requestedPermissions);
        b.onRequestPermissionsResult(1, new String[]{Manifest.permission.RECORD_AUDIO}, new int[]{-1}); assertEquals(-1, a.holat);
        och(); w = shadowOf(b.veb).getWebChromeClient();
        Sorov d = new Sorov(BIZ, OV); w.onPermissionRequest(d);
        b.onRequestPermissionsResult(1, new String[]{Manifest.permission.RECORD_AUDIO}, new int[]{0}); assertEquals(1, d.holat);
        och(); w = shadowOf(b.veb).getWebChromeClient();
        Sorov q = new Sorov(BIZ, OV); w.onPermissionRequest(q); w.onPermissionRequestCanceled(q);
        b.onRequestPermissionsResult(1, new String[0], new int[0]); assertEquals(0, q.holat);
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.RECORD_AUDIO);
        Sorov e = new Sorov(BIZ, OV); w.onPermissionRequest(e); assertEquals(1, e.holat);
    }

    @Test public void orqaga() {
        b.onBackPressed();
        ValueCallback<String> q = shadowOf(b.veb).getLastEvaluatedJavascriptCallback();
        q.onReceiveValue("true"); assertFalse(b.isFinishing());
        b.onBackPressed(); shadowOf(b.veb).getLastEvaluatedJavascriptCallback().onReceiveValue("false"); assertTrue(b.isFinishing());
    }

    @Test public void koprik() throws Exception {
        Koprik k = new Koprik(b);
        k.ekran(true); assertTrue((b.getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) != 0);
        k.ekran(false); assertEquals(0, b.getWindow().getAttributes().flags & WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        k.tebran(15); k.tebran(-5); k.tebran(100000);
        k.rang("#0f4b39", "#ffffff"); k.rang("#fff", ""); k.rang("rgb(1)", "#000000");
        k.ulash("Salom");
        Intent i = shadowOf(b).getNextStartedActivity(); assertEquals(Intent.ACTION_CHOOSER, i.getAction());
        assertEquals("Salom", ((Intent) i.getParcelableExtra(Intent.EXTRA_INTENT)).getStringExtra(Intent.EXTRA_TEXT));
        k.kalendar("Konsert", "1800000000000", "1800007200000", "Toshkent", "izoh");
        i = shadowOf(b).getNextStartedActivity(); assertEquals(Intent.ACTION_INSERT, i.getAction()); assertEquals(1800000000000L, i.getLongExtra("beginTime", 0)); assertEquals("Konsert", i.getStringExtra("title"));
        k.kalendar("K", "NaN", "x", "", ""); assertNull(shadowOf(b).getNextStartedActivity());
    }

    @Test public void yozuvUlashish() throws Exception {
        Koprik k = new Koprik(b);
        byte[] m = new byte[200000]; new Random(5).nextBytes(m);
        k.fayl("../yozuv 1.m4a", "audio/mp4", java.util.Base64.getEncoder().encodeToString(m));
        Intent i = shadowOf(b).getNextStartedActivity(), s = i.getParcelableExtra(Intent.EXTRA_INTENT);
        Uri u = s.getParcelableExtra(Intent.EXTRA_STREAM); assertEquals("audio/mp4", s.getType());
        assertTrue((s.getFlags() & Intent.FLAG_GRANT_READ_URI_PERMISSION) != 0);
        Fayl f = Robolectric.setupContentProvider(Fayl.class, Fayl.MANZIL);
        try (InputStream in = new ParcelFileDescriptor.AutoCloseInputStream(f.openFile(u, "r"))) { assertArrayEquals(m, hammasi(in)); }
        android.database.Cursor q = f.query(u, null, null, null, null); assertTrue(q.moveToFirst()); assertEquals(200000, q.getLong(1)); assertEquals("audio/mp4", f.getType(u));
        for (String x : new String[]{"w", "rw"}) try { f.openFile(u, x); fail(); } catch (FileNotFoundException ok) { }
        try { f.openFile(Uri.parse("content://" + Fayl.MANZIL + "/..%2F..%2Fshared_prefs%2Feslatma.xml"), "r"); fail(); } catch (FileNotFoundException ok) { }
        k.fayl("a.webm", "audio/webm", "%%%"); assertNull(shadowOf(b).getNextStartedActivity());
        File[] q2 = new File(b.getCacheDir(), "ulash").listFiles(); assertTrue(q2.length <= 1);
    }

    @Test public void eslatma() {
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Tashkent"));
        Calendar x = Calendar.getInstance(); x.clear(); x.set(2026, 11, 26, 19, 30);
        long h = x.getTimeInMillis();
        assertEquals(h, Eslatma.keyingi("19:30", h - 1)); assertEquals(h + 864e5, Eslatma.keyingi("19:30", h), 0); assertEquals(h + 45 * 6e4, Eslatma.keyingi("20:15", h), 0);
        for (String s : new String[]{"", null, "25:00", "7:5", "12:60", "aa:bb"}) assertEquals(-1, Eslatma.keyingi(s, h));
        Application a = RuntimeEnvironment.getApplication(); ShadowAlarmManager m = shadowOf((AlarmManager) a.getSystemService(Context.ALARM_SERVICE)); ShadowNotificationManager n = shadowOf((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE));
        new Koprik(b).eslatma("19:30"); assertEquals(1, m.getScheduledAlarms().size());
        new Koprik(b).eslatma("08:05"); assertEquals(1, m.getScheduledAlarms().size());
        if (Build.VERSION.SDK_INT >= 33) assertArrayEquals(new String[]{Manifest.permission.POST_NOTIFICATIONS}, shadowOf(b).getLastRequestedPermission().requestedPermissions);
        new Eslatma().onReceive(a, new Intent(Intent.ACTION_BOOT_COMPLETED)); assertEquals(0, n.size()); assertEquals(1, m.getScheduledAlarms().size());
        new Eslatma().onReceive(a, new Intent(Eslatma.ISH)); assertEquals(1, n.size()); assertEquals(1, m.getScheduledAlarms().size());
        Notification q = n.getAllNotifications().get(0); assertEquals("Bugungi mashq vaqti", shadowOf(q).getContentTitle()); assertEquals(Bosh.class.getName(), shadowOf(q.contentIntent).getSavedIntent().getComponent().getClassName());
        new Koprik(b).eslatma(""); assertEquals(0, m.getScheduledAlarms().size());
    }

    @Test @Config(sdk = {33, 35}) public void chetlar() {
        WindowInsets in = new WindowInsets.Builder().setInsets(WindowInsets.Type.statusBars(), android.graphics.Insets.of(0, 70, 0, 0)).setInsets(WindowInsets.Type.navigationBars(), android.graphics.Insets.of(0, 0, 0, 48)).build();
        View asos = (View) b.veb.getParent(); asos.dispatchApplyWindowInsets(in);
        FrameLayout.LayoutParams p = (FrameLayout.LayoutParams) b.veb.getLayoutParams(); assertEquals(70, p.topMargin); assertEquals(48, p.bottomMargin);
        in = new WindowInsets.Builder(in).setInsets(WindowInsets.Type.ime(), android.graphics.Insets.of(0, 0, 0, 800)).build(); asos.dispatchApplyWindowInsets(in);
        assertEquals(800, ((FrameLayout.LayoutParams) b.veb.getLayoutParams()).bottomMargin);
    }

    @Test public void hayotSikli() {
        c.pause().resume(); android.content.res.Configuration k = new android.content.res.Configuration(b.getResources().getConfiguration()); k.fontScale = 2f; assertEquals(125, Bosh.kattalik(k)); k.fontScale = 1f; assertEquals(100, Bosh.kattalik(k)); b.onConfigurationChanged(k);
        c.pause().stop().destroy(); assertNull(b.veb); b.onPause(); b.onResume();
    }

    @Test @Config(sdk = {29, 35}) public void vebQulasa() {
        assertTrue(mijoz().onRenderProcessGone(b.veb, new RenderProcessGoneDetail() { public boolean didCrash() { return true; } public int rendererPriorityAtExit() { return 0; } }));
        assertNull(b.veb);
    }
}

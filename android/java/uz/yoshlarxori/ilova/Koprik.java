package uz.yoshlarxori.ilova;

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.CalendarContract;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

/** Sahifadagi window.YXKoprik. Metodlar boshqa oqimda chaqiriladi, oynaga tegadigani UI oqimiga oʻtadi. */
class Koprik {
    private final Bosh b;

    Koprik(Bosh b) {
        this.b = b;
    }

    /** Qaysi doʻkondan oʻrnatilgan: "apk" yoki "play". Play ilovasi oʻzini oʻzi yangilashni taklif qilmaydi. */
    @JavascriptInterface
    public String tur() {
        return b.getString(R.string.tur);
    }

    @JavascriptInterface
    public String versiya() {
        try {
            return b.getPackageManager().getPackageInfo(b.getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "";
        }
    }

    @JavascriptInterface
    public void tebran(int ms) {
        Vibrator v = (Vibrator) b.getSystemService(Context.VIBRATOR_SERVICE);
        if (v == null || !v.hasVibrator()) return;
        int n = Math.max(1, Math.min(200, ms));
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(n, VibrationEffect.DEFAULT_AMPLITUDE));
        else v.vibrate(n);
    }

    @JavascriptInterface
    public void ekran(final boolean yoniq) {
        b.runOnUiThread(() -> {
            if (yoniq) b.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else b.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    @JavascriptInterface
    public void rang(final String ust, final String past) {
        b.runOnUiThread(() -> b.rang(ust, past));
    }

    @JavascriptInterface
    public void ulash(final String matn) {
        och(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, matn), "Ulashish"));
    }

    @JavascriptInterface
    public void kalendar(String nomi, String boshi, String oxiri, String joy, String izoh) {
        try {
            och(new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI)
                    .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, Long.parseLong(boshi))
                    .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, Long.parseLong(oxiri))
                    .putExtra(CalendarContract.Events.TITLE, nomi)
                    .putExtra(CalendarContract.Events.EVENT_LOCATION, joy)
                    .putExtra(CalendarContract.Events.DESCRIPTION, izoh));
        } catch (NumberFormatException e) {
            ayt("Konsert vaqti notoʻgʻri yozilgan");
        }
    }

    @JavascriptInterface
    public void eslatma(final String vaqt) {
        Eslatma.qoy(b.getApplicationContext(), vaqt);
        b.runOnUiThread(() -> {
            if (!vaqt.isEmpty() && Build.VERSION.SDK_INT >= 33 && b.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                b.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, Bosh.XABAR);
        });
    }

    @JavascriptInterface
    public void fayl(String nom, String tur, String base64) {
        File p = new File(b.getCacheDir(), Fayl.PAPKA);
        File[] eski = p.listFiles();
        if (eski != null) for (File f : eski) f.delete();
        File f = new File(p, nom.replaceAll("[^A-Za-z0-9._-]", "_"));
        p.mkdirs();
        try (FileOutputStream o = new FileOutputStream(f)) {
            byte[] m = Base64.decode(base64, Base64.DEFAULT);
            if (m.length == 0) throw new IOException("boʻsh");
            o.write(m);
        } catch (IOException | IllegalArgumentException e) {
            ayt("Faylni tayyorlab boʻlmadi. Telefonda joy borligini tekshiring.");
            return;
        }
        Uri u = Uri.parse("content://" + Fayl.MANZIL + "/" + Uri.encode(f.getName()));
        Intent i = new Intent(Intent.ACTION_SEND).setType(tur).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri("", u));
        och(Intent.createChooser(i, "Ulashish").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
    }

    private void och(final Intent i) {
        b.runOnUiThread(() -> {
            try {
                b.startActivity(i);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(b, "Buning uchun telefonda mos ilova topilmadi", Toast.LENGTH_LONG).show();
            }
        });
    }

    private void ayt(final String s) {
        b.runOnUiThread(() -> Toast.makeText(b, s, Toast.LENGTH_LONG).show());
    }
}

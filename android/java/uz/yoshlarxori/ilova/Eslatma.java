package uz.yoshlarxori.ilova;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;

import java.util.Calendar;

/** Kundalik mashq eslatmasi. Aniq soniya kerak emas, shuning uchun maxsus ruxsat soʻralmaydi. */
public class Eslatma extends BroadcastReceiver {
    static final String ISH = "uz.yoshlarxori.ilova.ESLATMA";
    private static final String KANAL = "eslatma", XOTIRA = "eslatma", KALIT = "vaqt";

    static void qoy(Context c, String vaqt) {
        c.getSharedPreferences(XOTIRA, Context.MODE_PRIVATE).edit().putString(KALIT, vaqt == null ? "" : vaqt).apply();
        rejala(c);
    }

    /** "19:30" uchun keyingi yaqin vaqt. Yaroqsiz boʻlsa -1. */
    static long keyingi(String vaqt, long hozir) {
        if (vaqt == null || !vaqt.matches("([01]\\d|2[0-3]):[0-5]\\d")) return -1;
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(hozir);
        k.set(Calendar.HOUR_OF_DAY, Integer.parseInt(vaqt.substring(0, 2)));
        k.set(Calendar.MINUTE, Integer.parseInt(vaqt.substring(3)));
        k.set(Calendar.SECOND, 0);
        k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= hozir) k.add(Calendar.DAY_OF_MONTH, 1);
        return k.getTimeInMillis();
    }

    static void rejala(Context c) {
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 0, new Intent(c, Eslatma.class).setAction(ISH), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        long t = keyingi(c.getSharedPreferences(XOTIRA, Context.MODE_PRIVATE).getString(KALIT, ""), System.currentTimeMillis());
        a.cancel(p);
        if (t > 0) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (ISH.equals(i.getAction())) korsat(c);
        rejala(c);
    }

    @SuppressWarnings("deprecation")
    private static void korsat(Context c) {
        NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder q;
        if (Build.VERSION.SDK_INT >= 26) {
            n.createNotificationChannel(new NotificationChannel(KANAL, "Kundalik mashq eslatmasi", NotificationManager.IMPORTANCE_DEFAULT));
            q = new Notification.Builder(c, KANAL);
        } else {
            q = new Notification.Builder(c);
        }
        PendingIntent och = PendingIntent.getActivity(c, 0, new Intent(c, Bosh.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        n.notify(1, q.setSmallIcon(R.drawable.nota).setColor(Color.rgb(124, 15, 45)).setContentTitle("Bugungi mashq vaqti").setContentText("Nafas, ovoz qizdirish va quloq mashqi sizni kutyapti.").setContentIntent(och).setAutoCancel(true).build());
    }
}

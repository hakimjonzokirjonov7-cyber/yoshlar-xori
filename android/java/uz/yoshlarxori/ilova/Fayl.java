package uz.yoshlarxori.ilova;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Ulashilayotgan bitta yozuvni boshqa ilovaga faqat oʻqish uchun beradi. */
public class Fayl extends ContentProvider {
    static final String MANZIL = "uz.yoshlarxori.ilova.fayl", PAPKA = "ulash";

    private File top(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        File f = new File(new File(getContext().getCacheDir(), PAPKA), n == null ? "" : new File(n).getName());
        if (!f.isFile()) throw new FileNotFoundException(String.valueOf(u));
        return f;
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String rejim) throws FileNotFoundException {
        if (!"r".equals(rejim)) throw new FileNotFoundException("Faqat oʻqish");
        return ParcelFileDescriptor.open(top(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String t) {
        String[] ustun = p == null ? new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : p;
        MatrixCursor c = new MatrixCursor(ustun, 1);
        try {
            File f = top(u);
            Object[] q = new Object[ustun.length];
            for (int i = 0; i < q.length; i++) q[i] = OpenableColumns.DISPLAY_NAME.equals(ustun[i]) ? f.getName() : OpenableColumns.SIZE.equals(ustun[i]) ? (Object) f.length() : null;
            c.addRow(q);
        } catch (FileNotFoundException e) {
            return c;
        }
        return c;
    }

    @Override
    public String getType(Uri u) {
        String n = String.valueOf(u.getLastPathSegment());
        return n.endsWith(".webm") ? "audio/webm" : n.endsWith(".m4a") || n.endsWith(".mp4") ? "audio/mp4" : n.endsWith(".ogg") ? "audio/ogg" : "application/octet-stream";
    }

    @Override
    public Uri insert(Uri u, ContentValues v) {
        return null;
    }

    @Override
    public int delete(Uri u, String s, String[] a) {
        return 0;
    }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) {
        return 0;
    }
}

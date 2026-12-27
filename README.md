# Yoshlar Xori: ommaviy ilova va sayt

- `web/` — sayt, `web/ilova/` — ilova (brauzerda, Android va iPhoneʼda ham shu)
- `web/kontent/malumot.json` — **hamma maʼlumot shu yerda**. Konsert, aloqa, rasm qoʻshish uchun faqat shu fayl oʻzgaradi
- `sahna3d/` — bosh sahifadagi 3D sahna manbasi. Oʻzgartirgach: `cd sahna3d && npm install && npm run yig` (natija `web/sahna3d.js`). Ilovaga kirmaydi, kuchsiz qurilmada oʻrnida suratlar turadi
- `sahna3d/xonandalar/` — 17 xonandaning surati (oʻylab topilgan obrazlar, jamoa aʼzolari emas) va oʻlchovlari. Almashtirgach: `python3 -I sinov/xonandalar.py`, keyin `npm run yig`
- `web/atlas.js` — har ovozning atlas naqshi (kutubxonasiz). Xorchilar suratini yangilash: `node sinov/suratlar.mjs /tmp/sur && python3 -I sinov/suratlar.py /tmp/sur`; ilova belgisi: `node sinov/belgi.mjs && python3 -I sinov/belgi.py`
- `web/ovoz/` — madhiya. Soprano, alt, tenor, bas: bitta xonanda aytgan, ovozi kompyuterda oʻzgartirilgan. Namuna ovozlar: [VocalSet](https://doi.org/10.5281/zenodo.1442513) (Wilkins, Seetharaman, Wahl, Pardo, 2018), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- `web/yuklash/Yoshlar-Xori.apk` — Android ilova
- `android/` — Android ilova manbasi (APK va Google Play uchun AAB), `ios/` — iPhone ilovasi va vidjet
- `dokon/` — App Store va Google Play uchun matnlar, anketa javoblari, qadamlar
- `sinov/` — sinovlar

Server yoʻq, hisob ochish yoʻq, foydalanuvchi haqida hech narsa yigʻilmaydi.

## Konsert qoʻshish

`malumot.json` dagi `"konsertlar": []` ichiga yoziladi:

```json
{
  "nomi": "Bahor konserti",
  "sana": "2027-03-21",
  "vaqt": "19:00",
  "joy": "Zal nomi",
  "manzil": "Koʻcha, uy",
  "kirish": "Bepul",
  "izoh": "",
  "dastur": ["Birinchi asar", "Ikkinchi asar"],
  "chipta": "https://...",
  "rasm": "afisha.webp"
}
```

Faqat `nomi` va `sana` shart. Oʻtgan konsert oʻzi «Oʻtgan chiqishlar»ga tushadi. Yashirish uchun `"korinsin": false`.
Oʻzgartirgach, yuqoridagi `"yangilangan"` sanasini ham bugungi kunga almashtiring: oʻrnatilgan ilovalar yangilikni shundan biladi.

## Boshqa maʼlumotlar

- `aloqa`: `telegram_kanal`, `instagram`, `youtube` (@ belgisisiz), `telegram_yozish` (arizalar boradigan odam), `telefon`, `pochta`
- `jamoa`: `tuzilgan_yil`, `rahbar`, `haqida` (har abzas alohida qoʻshtirnoqda)
- `rasmlar`: `{ "fayl": "sahna.webp", "izoh": "Nima tasvirlangan" }`, fayl `web/rasm/` ga qoʻyiladi
- `yozuvlar`: `{ "nomi": "Asar", "havola": "https://youtu.be/..." }` yoki `"fayl"`, fayl `web/yozuv/` ga qoʻyiladi

Boʻsh qoldirilgan boʻlim saytda ham, ilovada ham koʻrinmaydi. Aʼzolarning shaxsiy maʼlumoti va roziligi yoʻq odam surati bu yerga **qoʻyilmaydi**.

## Saytni chiqarish

GitHubʼda `main` ga yozilsa, sayt oʻzi yangilanadi (Settings → Pages → Source: **GitHub Actions**).

## Sinov va APK

```bash
node sinov/server.mjs 8123        # kompyuterda ochish: http://localhost:8123
node sinov/ilova-sinov.mjs        # ilova sinovlari (Playwright kerak)
node sinov/sayt-sinov.mjs         # sayt sinovlari
node sinov/dokon.mjs dokon-rasm     # doʻkon sahifasi rasmlari
KUTUBXONA=android.jar D8=r8.jar BUNDLETOOL=bundletool.jar android/yigish.sh   # APK va AAB
```

GitHub Actions har oʻzgarishda ilovani Android 11, 14, 16 emulyatorida va iPhone simulyatorida ochib tekshiradi.

APK kaliti (`android/kalit/`) GitHubʼga tushmaydi. **Kalit yoʻqolsa, oʻrnatilgan ilovani yangilab boʻlmaydi.**

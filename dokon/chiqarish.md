# Ilovani doʻkonlarga chiqarish

## Google Play
1. play.google.com/console da hisob oching (bir martalik toʻlov, shaxsni tasdiqlash kerak).
2. Create app: nom, til, App, Free.
3. Testing, Closed testing: `Yoshlar-Xori.aab` faylini yuklang, sinovchilar Gmail roʻyxatini kiriting.
4. `matnlar.md`, `anketa.md` va rasmlar bilan sahifani toʻldiring.
5. 14 kundan keyin Apply for production, keyin Production ga chiqaring.

## App Store
1. developer.apple.com/programs da hisob oching (yillik toʻlov).
2. App Store Connect, Users and Access, Integrations: App Manager yoki Admin rolida API kalit yarating, `.p8` faylni yuklab oling.
3. Kalitni **hech kimga, chatga ham yubormang**. GitHub repo, Settings, Secrets and variables, Actions boʻlimiga oʻzingiz kiriting:
   - `ASC_KEY_ID`
   - `ASC_ISSUER_ID`
   - `ASC_KEY` (.p8 faylning ichidagi matn)
   - `APPLE_TEAM_ID`
4. App Store Connect da yangi ilova yarating: Bundle ID `uz.yoshlarxori.ilova`.
5. GitHub, Actions, «App Store ga yuborish», Run workflow. Mac kerak emas.
6. Sahifani `matnlar.md` va `anketa.md` bilan toʻldirib, Submit for Review ni bosing.

## Yangi versiya chiqarish
Versiya raqami uch joyda oshiriladi: `android/AndroidManifest.xml` (versionCode va versionName), `ios/project.yml` (MARKETING_VERSION), `web/kontent/malumot.json` (apk.versiya).
Konsert, video va matn oʻzgarishi uchun yangi versiya kerak emas: `web/kontent/malumot.json` yangilansa, ilovalar uni oʻzi oladi.

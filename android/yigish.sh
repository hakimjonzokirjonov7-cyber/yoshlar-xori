#!/usr/bin/env bash
# APK yigʻish: android/yigish.sh   (JDK, aapt2, zipalign, apksigner kerak)
# KUTUBXONA: android.jar (SDK 35), D8: r8.jar. Imzo kaliti: android/kalit/ (git ga tushmaydi, yoʻqotmang!)
set -euo pipefail
cd "$(dirname "$0")"
: "${KUTUBXONA:?android.jar yoʻlini KUTUBXONA ga yozing}" "${D8:?r8.jar yoʻlini D8 ga yozing}"
B=qurish; rm -rf "$B"; mkdir -p "$B/klass" "$B/gen" "$B/dex" kalit
node ../sinov/yigish.mjs
aapt2 compile --dir res -o "$B/res.zip"
aapt2 link -I "${RESURS:-$KUTUBXONA}" --manifest AndroidManifest.xml -A assets --java "$B/gen" -o "$B/xom.apk" "$B/res.zip" --min-sdk-version 24 --target-sdk-version 35 --version-code "${KOD:-1}" --version-name "${VERSIYA:-1.0}"
javac -nowarn -Xlint:-options -encoding UTF-8 --release 8 -cp "$KUTUBXONA" -d "$B/klass" $(find java "$B/gen" -name '*.java')
java -cp "$D8" com.android.tools.r8.D8 --release --min-api 24 --lib "$KUTUBXONA" --output "$B/dex" $(find "$B/klass" -name '*.class')
cp "$B/xom.apk" "$B/toliq.apk"; (cd "$B/dex" && zip -q -X ../toliq.apk classes.dex)
zipalign -f -p 4 "$B/toliq.apk" "$B/tekis.apk"
if [ ! -f kalit/yoshlar-xori.keystore ]; then
  (umask 077; head -c 24 /dev/urandom | base64 | tr -d '/+=' > kalit/parol.txt)
  keytool -genkeypair -keystore kalit/yoshlar-xori.keystore -storetype PKCS12 -storepass:file kalit/parol.txt -alias yoshlar-xori -keyalg RSA -keysize 4096 -validity 11000 -dname "CN=Yoshlar Milliy Xori, C=UZ"
fi
mkdir -p ../web/yuklash
apksigner sign --ks kalit/yoshlar-xori.keystore --ks-pass file:kalit/parol.txt --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --out ../web/yuklash/Yoshlar-Xori.apk "$B/tekis.apk"
rm -f ../web/yuklash/*.idsig; ls -l ../web/yuklash/Yoshlar-Xori.apk

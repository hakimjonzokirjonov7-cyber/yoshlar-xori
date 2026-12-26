#!/usr/bin/env bash
# Android ilovasini yigʻish: android/yigish.sh   (JDK, aapt2, zipalign, apksigner kerak)
#   web/yuklash/Yoshlar-Xori.apk   saytdan yuklanadigan nusxa
#   android/qurish/Yoshlar-Xori.aab  Google Play uchun (BUNDLETOOL koʻrsatilsa)
# KUTUBXONA: android.jar, D8: r8.jar, BUNDLETOOL: bundletool.jar. Imzo kaliti: android/kalit/ (git ga tushmaydi, yoʻqotmang!)
set -euo pipefail
cd "$(dirname "$0")"
: "${KUTUBXONA:?android.jar yoʻlini KUTUBXONA ga yozing}" "${D8:?r8.jar yoʻlini D8 ga yozing}"
RESURS="${RESURS:-$KUTUBXONA}"; B=qurish; rm -rf "$B"; mkdir -p "$B/klass" "$B/gen" "$B/dex" kalit
node ../sinov/yigish.mjs
aapt2 compile --dir res -o "$B/res.zip"
for tur in apk play; do
  mkdir -p "$B/$tur/values"
  printf '<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="tur" translatable="false">%s</string></resources>\n' "$tur" > "$B/$tur/values/tur.xml"
  aapt2 compile --dir "$B/$tur" -o "$B/$tur.zip"
done
aapt2 link -I "$RESURS" --manifest AndroidManifest.xml -A assets --java "$B/gen" -o "$B/xom.apk" "$B/res.zip" "$B/apk.zip"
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
if [ -n "${BUNDLETOOL:-}" ]; then
  M="$B/modul"; mkdir -p "$M/manifest" "$M/dex"
  aapt2 link --proto-format -I "$RESURS" --manifest AndroidManifest.xml -A assets -o "$B/proto.apk" "$B/res.zip" "$B/play.zip"
  (cd "$M" && unzip -q ../proto.apk && mv AndroidManifest.xml manifest/ && cp ../dex/classes.dex dex/ && zip -q -X -r ../modul.zip manifest dex res assets resources.pb)
  java -jar "$BUNDLETOOL" build-bundle --modules="$B/modul.zip" --output="$B/Yoshlar-Xori.aab"
  jarsigner -keystore kalit/yoshlar-xori.keystore -storepass:file kalit/parol.txt -sigalg SHA256withRSA -digestalg SHA-256 "$B/Yoshlar-Xori.aab" yoshlar-xori > /dev/null
  ls -l "$B/Yoshlar-Xori.aab"
fi

#!/usr/bin/env bash
# Yigʻilgan APK ni emulyatorda oʻrnatib, haqiqiy telefondagidek ochib koʻradi
set -uo pipefail
P=uz.yoshlarxori.ilova; mkdir -p rasm; xato=0
adb install -r -g web/yuklash/Yoshlar-Xori.apk | tail -1
adb shell dumpsys webviewupdate | grep -m1 "Current WebView" || true
adb shell settings put system accelerometer_rotation 0
matn() { adb shell uiautomator dump /sdcard/m.xml >/dev/null 2>&1; adb shell cat /sdcard/m.xml | grep -oE '(text|content-desc)="[^"]+"' | tr '\n' ' '; }
kut() { for _ in $(seq 1 15); do m=$(matn); if echo "$m" | grep -q "$1"; then echo "OK  $2: «$1»"; return; fi; sleep 2; done; echo "XATO $2: «$1» topilmadi. ${m:0:400}"; xato=1; }
adb logcat -c
adb shell am start -W -n $P/.Bosh | grep -E "Status|TotalTime"; kut "Bugungi mashq" "bosh sahifa"; sleep 3; adb exec-out screencap -p > rasm/uy.png
# toʻq fonda soat va batareya belgilari oq boʻlishi kerak
och=$(convert rasm/uy.png -crop x50+0+20 +repage -colorspace Gray -format '%[fx:int(100*maxima)]' info: 2>/dev/null); if [ "${och:-0}" -ge 70 ]; then echo "OK  holat satri oʻqiladi: $och"; else echo "XATO holat satri koʻrinmaydi: $och"; xato=1; fi
for x in "mashq/pianino|Kamerton" "mashq/metronom|Metronom" "konsert|Konsertlar" "mashq/qatlam|Hali yozilmagan" "jamoa|Videolar" "sozlama|Kundalik mashq eslatmasi" "mashq/sozlagich|Sozlagich"; do
  y=${x%%|*}; adb shell am start -a android.intent.action.VIEW -d "yoshlarxori://$y" -n $P/.Bosh >/dev/null; kut "${x##*|}" "$y"; sleep 1; adb exec-out screencap -p > "rasm/$(echo $y | tr / -).png"
done
adb shell input keyevent 4; sleep 2; kut "Har kungi" "orqaga: mashqlar roʻyxatiga"
adb shell input keyevent 4; sleep 2; kut "Bugungi mashq" "orqaga: bosh sahifaga"
adb shell input keyevent 4; sleep 2; if adb shell dumpsys activity activities | grep -E "ResumedActivity" | grep -q $P; then echo "XATO orqaga: ilova yopilmadi"; xato=1; else echo "OK  orqaga: ilova yopildi"; fi
adb logcat -d | grep -E "FATAL EXCEPTION|ANR in $P|AndroidRuntime.*$P" && xato=1
adb logcat -d | grep -E "chromium.*(Uncaught|ERROR:CONSOLE)" | head -5
for f in rasm/*.png; do convert "$f" -resize 480x -quality 72 /tmp/r.jpg 2>/dev/null && { echo "RASM $f"; base64 -w 2000 /tmp/r.jpg; echo "RASM-OXIR"; }; done
exit $xato

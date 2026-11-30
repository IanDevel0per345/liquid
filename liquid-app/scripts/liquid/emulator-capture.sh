#!/usr/bin/env bash
# Installs the APK on the running emulator, signs in to the demo account and
# saves screenshots to emulator-shots/. Run by the emulator workflow.
set -u
APK="${LIQUID_APK:-liquid-app/android/app/build/outputs/apk/release/app-release.apk}"
OUT="emulator-shots"
TAP="python3 liquid-app/scripts/liquid/ui_tap.py"
mkdir -p "$OUT"

shot() { adb exec-out screencap -p > "$OUT/$1.png"; echo "shot $1"; }
step() { echo "== $1"; }

adb shell getprop ro.product.cpu.abilist > "$OUT/abis.txt" 2>&1 || true
adb install -r "$APK"

# Only the lines that explain why the app did or did not start.
dump_app_log() {
  adb logcat -d -b crash > "$OUT/crash.txt" 2>&1 || true
  adb logcat -d -s ReactNativeJS:V ReactNative:V ReactNativeBlob:V Hermes:V > "$OUT/rn-log.txt" 2>&1 || true
  adb logcat -d 2>&1 | grep -v AccessibilityNodeInfoDumper | grep -E "FATAL|Fatal signal|AndroidRuntime|ReactNativeJS|app\.liquid\.social|native_bridge|ndk_translation|ANR in|isn't responding|dlopen failed" | tail -300 > "$OUT/app-log.txt" || true
}
# Keep real animations: with the scale at 0 the app's enter animations can
# leave a screen blank, and the screenshots then show white pages.
adb shell settings put global window_animation_scale 1.0
adb shell settings put global transition_animation_scale 1.0
adb shell settings put global animator_duration_scale 1.0
adb shell cmd uimode night no

step launch
adb shell am start -n app.liquid.social/.MainActivity
sleep 35
# A loaded emulator can show "Pixel Launcher isn't responding"; keep waiting.
$TAP "^Wait$" --wait 4 || true
dump_app_log
# What the accessibility tree sees on the opening screen (to debug missing text).
adb shell uiautomator dump /sdcard/ui-open.xml > /dev/null 2>&1 || true
adb pull /sdcard/ui-open.xml "$OUT/ui-open.xml" > /dev/null 2>&1 || true
shot 01-opening

step legal-sheet
$TAP "Privacy Policy" --wait 150 || { dump_app_log; true; }
sleep 4
shot 01b-privacy-sheet
adb shell input keyevent KEYCODE_BACK
sleep 3

step sign-in
$TAP "Other Login Options" --wait 60 || { shot 99-failed-sign-in; dump_app_log; adb logcat -d | tail -80 > "$OUT/logcat.txt"; exit 0; }
# The emulator is slow: wait until the form is really on screen.
$TAP "Just looking around" --wait 90 --dry || true
sleep 3
adb shell uiautomator dump /sdcard/ui-login.xml > /dev/null 2>&1 || true
adb pull /sdcard/ui-login.xml "$OUT/ui-login.xml" > /dev/null 2>&1 || true
shot 02-login-form
$TAP "Just looking around" --wait 30
sleep 2
shot 03-demo-filled
$TAP "^Sign in$" --last --wait 30
sleep 25
# Android asks for notification permission right after sign-in.
$TAP "Don.t allow" --wait 25 || true
sleep 6
# The "Invite your friends" card opens a few seconds after the Home loads.
# Photograph it first, then dismiss it.
if $TAP "^Cancel$" --wait 30 --dry; then
  sleep 2
  shot 04a-invite-card
fi
$TAP "^Cancel$" --wait 5 || true
sleep 3
shot 04-home-light

step drawer
$TAP "Open drawer menu" --wait 20 || true
sleep 3
shot 04b-drawer-light
adb shell input keyevent KEYCODE_BACK
sleep 2

step reels
$TAP "^Reels$" --wait 30
sleep 25
shot 05-reels-light

step profile
$TAP "^Profile$" --wait 30
sleep 10
shot 06-profile-light

step settings-via-menu
adb shell input keyevent KEYCODE_BACK
sleep 2
$TAP "^Home$" --wait 20 || true
sleep 6

step dark
adb shell cmd uimode night yes
sleep 10
$TAP "^Cancel$" --wait 5 || true
shot 07-home-dark
$TAP "Open drawer menu" --wait 15 || true
sleep 3
shot 07b-drawer-dark
adb shell input keyevent KEYCODE_BACK
sleep 2
$TAP "^Reels$" --wait 30 || true
sleep 20
shot 08-reels-dark

adb logcat -d -s ReactNativeJS:V AndroidRuntime:E | tail -120 > "$OUT/logcat.txt" || true
echo done

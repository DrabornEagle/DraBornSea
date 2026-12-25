#!/usr/bin/env bash
# Standard Android SDK build-tools, no signing credentials in the project.
set -euo pipefail
cd "$(dirname "$0")/.."
BT="${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/36.0.0}"
JAR="${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-36/android.jar}"
out=android/out
rm -rf -- android/out
mkdir -p "$out/classes" "$out/dex"
test -s web/app.js && test -e "$JAR" && test -x "$BT/aapt2"
"$BT/aapt2" compile --dir android/res -o "$out/res.zip"
"$BT/aapt2" link --manifest android/AndroidManifest.xml -I "$JAR" -A web -o "$out/base.apk" "$out/res.zip"
javac -source 8 -target 8 -encoding UTF-8 -classpath "$JAR" -d "$out/classes" android/src/*.java
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$out/dex" "$out"/classes/com/draborneagle/drabornsea/*.class
(cd "$out/dex" && zip -q -0 ../base.apk classes.dex)
"$BT/zipalign" -f 4 "$out/base.apk" "$out/unsigned.apk"
if [[ -n "${SEA_KEYSTORE:-}" ]]; then
  : "${SEA_PASS_FILE:?Set SEA_PASS_FILE to a private password file}"
  "$BT/apksigner" sign --ks "$SEA_KEYSTORE" --ks-pass "file:$SEA_PASS_FILE" --v4-signing-enabled false --out "$out/DraBornSea.apk" "$out/unsigned.apk"
  "$BT/apksigner" verify --verbose --print-certs "$out/DraBornSea.apk"
  "$BT/zipalign" -c 4 "$out/DraBornSea.apk"
  "$BT/aapt" dump badging "$out/DraBornSea.apk" > "$out/info.txt"
  head -n 12 "$out/info.txt"
fi

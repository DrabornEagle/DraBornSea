#!/usr/bin/env bash
# Run after android/build.sh with the same web assets and signing identity.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to bundletool-all.jar}"
: "${SEA_KEYSTORE:?Set SEA_KEYSTORE to the release keystore path}"
: "${SEA_PASS_FILE:?Set SEA_PASS_FILE to a private password file path}"
BT="${BUILD_TOOLS:-${ANDROID_HOME:-}/build-tools/36.0.0}"
JAR="${ANDROID_JAR:-${ANDROID_HOME:-}/platforms/android-36/android.jar}"
out=android/out
test -s "$out/dex/classes.dex" && test -s "$out/res.zip"
temp="$(mktemp -d "$PWD/$out/module.XXXXXX")"
trap 'rm -rf -- "$temp"' EXIT
"$BT/aapt2" link --proto-format --manifest android/AndroidManifest.xml -I "$JAR" -A web -o "$temp/proto.apk" "$out/res.zip"
mkdir -p "$temp/base/manifest" "$temp/base/dex"
unzip -q "$temp/proto.apk" -d "$temp/base"
mv "$temp/base/AndroidManifest.xml" "$temp/base/manifest/"
cp "$out"/dex/*.dex "$temp/base/dex/"
(cd "$temp/base" && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$temp/base.zip" --output="$temp/app.aab"
alias_name="$(keytool -J-Duser.language=en -list -v -keystore "$SEA_KEYSTORE" -storepass:file "$SEA_PASS_FILE" | sed -n 's/^Alias name: //p')"
[[ -n "$alias_name" && "$alias_name" != *$'\n'* ]]
jarsigner -keystore "$SEA_KEYSTORE" -storepass:file "$SEA_PASS_FILE" -keypass:file "$SEA_PASS_FILE" -sigfile SEA -digestalg SHA-256 "$temp/app.aab" "$alias_name"
jarsigner -J-Duser.language=en -verify "$temp/app.aab" | grep 'jar verified'
java -jar "$BUNDLETOOL_JAR" validate --bundle="$temp/app.aab"
mv "$temp/app.aab" "$out/DraBornSea.aab"

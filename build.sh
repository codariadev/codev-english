#!/bin/bash
set -euo pipefail
TC=${CODEV_TOOLCHAIN:-$HOME/workspace/food-build-2026-12-28/toolchain}
export JAVA_HOME=$TC/jdk21
export PATH=$JAVA_HOME/bin:$PATH
BT=$TC/android-sdk/build-tools/35.0.0
AJAR=$TC/android-sdk/platforms/android-35/android.jar
P=${CODEV_APP_DIR:-$HOME/workspace/codev-english-app}
cd $P
rm -rf build && mkdir -p build/classes build/dex build/res-compiled
if [ ! -f res/drawable/icon.png ] && [ -f icon.png.b64 ]; then base64 -d icon.png.b64 > res/drawable/icon.png; fi
$BT/aapt2 compile --dir res -o build/res-compiled
$BT/aapt2 link -o build/unsigned.apk -I $AJAR --manifest AndroidManifest.xml -A assets --version-code 9 --version-name 1.1.1 build/res-compiled/*.flat
javac -source 17 -target 17 -cp $AJAR -d build/classes src/com/codaria/codevenglish/*.java
$BT/d8 --lib $AJAR --output build/dex build/classes/com/codaria/codevenglish/*.class
cp build/unsigned.apk build/with-dex.apk
(cd build/dex && zip -q ../with-dex.apk classes.dex)
$BT/zipalign -f -P 16 4 build/with-dex.apk build/aligned.apk
if [ ! -f codev-english.keystore ]; then
  PW=$(head -c 24 /dev/urandom | base64 | tr -d '/+=')
  echo "$PW" > .keystore-senha
  chmod 600 .keystore-senha
  keytool -genkeypair -v -keystore codev-english.keystore -alias codevenglish -keyalg RSA -keysize 2048 -validity 10000 -storepass "$PW" -keypass "$PW" -dname "CN=Codev English, O=CodariaDev, C=BR" >/dev/null
fi
PW=$(cat .keystore-senha)
mkdir -p $HOME/workspace/your_files/codev-english
OUT=$HOME/workspace/your_files/codev-english/codev-english-1.1.1.apk
$BT/apksigner sign --ks codev-english.keystore --ks-pass pass:$PW --key-pass pass:$PW --ks-key-alias codevenglish --out $OUT build/aligned.apk
$BT/apksigner verify --verbose --print-certs $OUT > build/verificacao.txt && head -8 build/verificacao.txt
$BT/aapt2 dump badging $OUT > build/badging.txt && head -5 build/badging.txt
ls -lh $OUT
sha256sum $OUT
unzip -l $OUT

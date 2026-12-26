#!/bin/bash
# Xcode loyihasini yaratadi. Dasturning tayyor nusxasi olinadi, nazorat yigʻindisi tekshiriladi
set -e; cd "$(dirname "$0")"; V=2.45.0; T=$(mktemp -d)
if ! command -v xcodegen >/dev/null; then
  curl -fsSL --retry 3 -o "$T/x.zip" "https://github.com/yonaskolb/XcodeGen/releases/download/$V/xcodegen.zip"
  echo "fb55d430229e0c00c4c354e682f2ac86f413f28468fbf83cd8b85d0a703a0fdb  $T/x.zip" | shasum -a 256 -c - >/dev/null
  unzip -q "$T/x.zip" -d "$T"; PATH="$T/xcodegen/bin:$PATH"
fi
rm -rf veb; cp -R ../android/assets veb # sahifalar (avval: node sinov/yigish.mjs)
xcodegen

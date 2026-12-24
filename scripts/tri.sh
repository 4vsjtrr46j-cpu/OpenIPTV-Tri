#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
version=2.3.9
npm run build
node scripts/stamp-version.mjs dist/config.xml "$version"
node --input-type=module <<'JS'
import {readFileSync,writeFileSync} from "node:fs";
for (const [file,changes] of [
  ["dist/config.xml", [
    ["5mzc7dQsGK", "TriQ60C234"],
    ["<name>OpenIPTV</name>", "<name>OpenIPTV Tri</name>"],
    ["openiptv.local/OpenIPTV", "openiptv.local/OpenIPTVTri"]
  ]],
  ["dist/index.html", [['<html lang=', '<html data-tri-home="true" lang=']]]
]) {
  let source=readFileSync(file,"utf8");
  for (const [from,to] of changes) {
    if (!source.includes(from)) throw new Error("Marqueur absent dans "+file+" — "+from);
    source=source.replaceAll(from,to);
  }
  writeFileSync(file,source);
}
JS
mkdir -p build
cp LICENSE dist/LICENSE.txt
out="OpenIPTV-Tri-$version.wgt"
temp=$(mktemp -d build/tri.XXXXXXXX)
(cd dist && zip -qr "../$temp/$out" .)
mv "$temp/$out" "build/$out"
rmdir "$temp"
echo "Paquet non signé créé dans build/$out"

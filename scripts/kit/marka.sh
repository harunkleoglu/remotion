#!/bin/bash
# Kanal görselleri → docs/marka (tek paketleme). Kullanım: bash scripts/kit/marka.sh
set -e
cd "$(dirname "$0")/../.."; mkdir -p docs/marka out
flock out/remotion.lock node - <<'N'
const path=require('path');const {bundle}=require('@remotion/bundler');const {selectComposition,renderStill,openBrowser}=require('@remotion/renderer');
(async()=>{const browserExecutable='/opt/pw-browsers/chromium';const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});const puppeteerInstance=await openBrowser('chrome',{browserExecutable});
for(const [id,ad] of [['MarkaProfil','profil'],['MarkaKapak','youtube-kapak'],['MarkaTanitim','instagram-tanitim']]){const composition=await selectComposition({serveUrl,id,puppeteerInstance,browserExecutable});await renderStill({composition,serveUrl,output:`docs/marka/${ad}.png`,imageFormat:'png',puppeteerInstance,browserExecutable,overwrite:true});}
await puppeteerInstance.close({silent:true});require('fs').rmSync(serveUrl,{recursive:true,force:true});process.exit(0);})().catch((e)=>{console.error(e);process.exit(1);});
N

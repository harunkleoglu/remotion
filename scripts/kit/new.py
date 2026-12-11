#!/usr/bin/env python3
"""Kanal kiti: yeni video iskeleti.

  npm run yeni -- <slug> <Klasor> <KompozisyonId> "<Konu başlığı>"
  örn: npm run yeni -- deja-vu DejaVu DejaVu "Déjà vu"

Oluşturur: prompts/<slug>.md (senaryo şablonu), public/<slug>/, src/<Klasor>/{Reel.tsx,Shots.tsx,timing.ts}
ve src/Root.tsx'e kompozisyon kaydı. Seslendirmeden sonra timing.ts, timing.py build ile yeniden üretilir.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

REEL = """import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../Kit/Look';
import {HookCard, NameCard, sec} from '../Kit/Scenes';
import {reelFrames, Shot, ShortReel} from '../Kit/ShortReel';
import {Placeholder} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

// __TITLE__. Senaryo: prompts/__SLUG__.md · Ses: public/__SLUG__/ · Sahne zamanları (T) senaryodaki {işaretlerden} üretilir.
export const DURATION = reelFrames(VO_END);
const at = (t: number) => t - 0.06; // sahne, kelimeden 2 kare önce açılır

// İlk kare: kanca metni + durum görseli. Döngünün son karesi de bu.
const FirstShot: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Placeholder label="İLK KARE: DURUM GÖRSELİ" />
			<HookCard lines={['SORU SATIRI 1', 'SORU SATIRI 2']} box="VURGU?" opacity={interpolate(f, [sec(3.6), sec(3.9)], [1, 0], clamp)} />
		</AbsoluteFill>
	);
};

const SHOTS: Shot[] = [
	{at: 0, node: <FirstShot />},
	{at: at(T.isim ?? 4), node: <NameCard title="ADI" accent="BURADA" sub="(isteğe bağlı alt yazı)" />},
	// {at: at(T.kapanis), fade: 10, node: <… />},
];

export const __COMP__Reel: React.FC = () => <ShortReel dir="__SLUG__" shots={SHOTS} chunks={CHUNKS} duration={DURATION} sfx={[]} />;
"""

SHOTS = """import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS} from '../Kit/Look';

// __TITLE__: bu videoya özel sahneler. Ortak sahneler (HookCard, NameCard, ListCard, Brain, simgeler) src/Kit'te.

export const Placeholder: React.FC<{label: string}> = ({label}) => (
	<AbsoluteFill style={{background: 'linear-gradient(180deg, #0b1228, #06080f)', alignItems: 'center', justifyContent: 'center'}}>
		<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.35)'}}>{label}</div>
	</AbsoluteFill>
);
"""

TIMING = """// Yer tutucu: seslendirmeden sonra scripts/kit/timing.py build ile üretilecek.
import type {Chunk} from '../Kit/types';
export const T = {hook: 0} as Record<string, number>;
export const VO_END = 40;
export const CHUNKS: Chunk[] = [];
"""


def main():
    if len(sys.argv) != 5:
        print(__doc__)
        sys.exit(1)
    slug, d, comp, title = sys.argv[1:5]
    src = os.path.join(ROOT, "src", d)
    if os.path.exists(src):
        sys.exit(f"src/{d} zaten var")
    os.makedirs(src)
    os.makedirs(os.path.join(ROOT, "public", slug), exist_ok=True)
    fill = lambda t: t.replace("__SLUG__", slug).replace("__COMP__", comp).replace("__TITLE__", title)
    open(os.path.join(src, "Reel.tsx"), "w").write(fill(REEL))
    open(os.path.join(src, "Shots.tsx"), "w").write(fill(SHOTS))
    open(os.path.join(src, "timing.ts"), "w").write(TIMING)
    p = os.path.join(ROOT, "prompts", f"{slug}.md")
    if not os.path.exists(p):
        t = open(os.path.join(ROOT, "prompts/_sablon.md")).read()
        open(p, "w").write(t.replace("{{BASLIK}}", title).replace("{{COMP}}", comp).replace("{{SLUG}}", slug).replace("{{DIR}}", d))
    root = os.path.join(ROOT, "src/Root.tsx")
    r = open(root).read()
    r = r.replace("// KIT:IMPORTS", f'import {{ {comp}Reel, DURATION as {comp.upper()}_DUR }} from "./{d}/Reel";\n// KIT:IMPORTS')
    r = r.replace("      {/* KIT:COMPOSITIONS", f'      <Composition id="{comp}" component={{{comp}Reel}} durationInFrames={{{comp.upper()}_DUR}} fps={{30}} width={{1080}} height={{1920}} />\n      {{/* KIT:COMPOSITIONS')
    open(root, "w").write(r)
    print(f"Hazır: prompts/{slug}.md, public/{slug}/, src/{d}/ ve Root.tsx'te '{comp}' kompozisyonu.")
    print(f"Sıradaki: senaryoyu yaz → npm run zamanlama -- text prompts/{slug}.md")


if __name__ == "__main__":
    main()

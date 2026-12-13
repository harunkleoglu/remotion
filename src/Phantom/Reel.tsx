import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../Kit/Look';
import {HookCard, NameCard, sec} from '../Kit/Scenes';
import {reelFrames, Shot, ShortReel} from '../Kit/ShortReel';
import {Placeholder} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

// Hayalet Titreşim. Senaryo: prompts/hayalet-titresim.md · Ses: public/hayalet-titresim/ · Sahne zamanları (T) senaryodaki {işaretlerden} üretilir.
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

export const HayaletTitresimReel: React.FC = () => <ShortReel dir="hayalet-titresim" shots={SHOTS} chunks={CHUNKS} duration={DURATION} sfx={[]} />;

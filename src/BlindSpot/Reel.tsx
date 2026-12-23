// "Gözündeki kör nokta": sahne listesi, müzikler ve efektler.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {clamp} from '../Kit/Look';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Beyin, BOYA1, BOYA2, Delik, Dene, Kafa, KAFA_BACK, KAFA_GONE, Kral, KRAL_GONE, Nasil, NASIL_AT, Son, SON_BACK, SON_GONE, SON_LAST, Tuhaf, TUHAF_AT} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

const DIR = 'kor-nokta';
export const KOR_FRAMES = reelFrames(VO_END);
const END = KOR_FRAMES / 30;

/** Ses parçası: sn cinsinden aç/kapa, kenarlarda yumuşatma */
export const Bed: React.FC<{dir?: string; src: string; from: number; to: number; v: number; fin?: number; fout?: number; skip?: number}> = ({dir = DIR, src, from, to, v, fin = 0.03, fout = 0.4, skip = 0}) => {
	const n = Math.round((to - from) * 30);
	return (
		<Sequence from={Math.round(from * 30)} durationInFrames={n} layout="none">
			<Audio src={staticFile(`${dir}/${src}`)} startFrom={Math.round(skip * 30)} volume={(f) => v * interpolate(f, [0, Math.max(1, fin * 30)], [0, 1], clamp) * interpolate(f, [n - Math.max(1, fout * 30), n], [1, 0], clamp)} />
		</Sequence>
	);
};
/** "Pıt": dosyadaki vuruş 0,54. saniyede */
const POFS = [KAFA_BACK / 30, KAFA_GONE / 30, ...KRAL_GONE, T.yorum + SON_GONE / 30, T.yorum + SON_BACK / 30, T.yorum + SON_LAST / 30];

export const KorNokta: React.FC = () => (
	<AbsoluteFill>
		<ShortReel
			dir={DIR}
			chunks={CHUNKS}
			duration={KOR_FRAMES}
			music={null}
			vignette={0.35}
			engage={[40.9, T.begen + 0.8, 44.6]}
			engageTop={1164}
			shots={[
				{at: 0, node: <Kafa />},
				{at: T.kral, node: <Kral />},
				{at: T.dene, node: <Dene />},
				{at: NASIL_AT, node: <Nasil />},
				{at: T.delik, node: <Delik />},
				{at: TUHAF_AT, node: <Tuhaf />},
				{at: T.beyin, node: <Beyin />},
				{at: T.yorum, node: <Son />},
			]}
		/>
		{POFS.map((t, i) => <Bed key={i} src="pof.mp3" from={t - 0.07} to={t + 0.5} skip={0.47} v={0.38} fout={0.2} />)}
		<Bed src="cay.mp3" from={0.3} to={0.95} skip={0.84} v={0.7} fout={0.15} />
		<Bed src="dalis.mp3" from={NASIL_AT + 0.75} to={NASIL_AT + 2.7} v={0.5} />
		<Bed src="firca.mp3" from={BOYA1[0]} to={BOYA1[1]} skip={2.0} v={0.24} fout={0.15} />
		<Bed src="firca.mp3" from={BOYA2[0]} to={BOYA2[1]} skip={3.0} v={0.24} fout={0.15} />
		<Bed src="muzik-numara.mp3" from={0} to={T.kral} v={0.12} fout={0.15} />
		<Bed src="muzik-saray.mp3" from={T.kral} to={T.dene} v={0.09} fout={0.25} />
		<Bed src="muzik-numara.mp3" from={T.dene} to={NASIL_AT} skip={3.3} v={0.065} fin={0.5} fout={0.2} />
		<Bed src="muzik-numara.mp3" from={T.delik + 0.3} to={T.yorum} skip={10} v={0.085} fin={0.5} fout={0.3} />
		<Bed src="muzik-numara.mp3" from={T.yorum} to={END} skip={0} v={0.1} fout={0.8} />
	</AbsoluteFill>
);

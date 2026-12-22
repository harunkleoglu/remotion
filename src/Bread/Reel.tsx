// "Ekmeği buzdolabına koyma": kanal kitinin üstünde sahne listesi, iki müzik ve efektler.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {clamp} from '../Kit/Look';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Buzluk, CHOPS, CIVI_HITS, Civi, Deney, Dilimle, Dolap, Dondur, DondurAt, EGG_HIT, Hizli, ICE_AT, Kir, KIR_AT, Kuf, Parti, POP_AT, Sira, SIRA_SFX, Son, TOST_AT, Tost} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

const DIR = 'ekmek-buzdolabi';
export const EKMEK_FRAMES = reelFrames(VO_END);
const END = EKMEK_FRAMES / 30;
const ICE = T.buzluk + ICE_AT / 30;
const POP = TOST_AT + POP_AT / 30;

/** Müzik parçası: sn cinsinden aç/kapa, kenarlarda yumuşatma */
const Bed: React.FC<{src: string; from: number; to: number; v: number; fin?: number; fout?: number; skip?: number}> = ({src, from, to, v, fin = 0.03, fout = 0.4, skip = 0}) => {
	const n = Math.round((to - from) * 30);
	return (
		<Sequence from={Math.round(from * 30)} durationInFrames={n} layout="none">
			<Audio src={staticFile(`${DIR}/${src}`)} startFrom={Math.round(skip * 30)} volume={(f) => v * interpolate(f, [0, Math.max(1, fin * 30)], [0, 1], clamp) * interpolate(f, [n - Math.max(1, fout * 30), n], [1, 0], clamp)} />
		</Sequence>
	);
};

export const EkmekBuzdolabi: React.FC = () => (
	<AbsoluteFill>
		<ShortReel
			dir={DIR}
			chunks={CHUNKS}
			duration={EKMEK_FRAMES}
			music={null}
			vignette={0.4}
			engage={[48.8, T.begen + 0.96, 52.72]}
			engageTop={1200}
			shots={[
				{at: 0, node: <Civi />},
				{at: T.dolap, node: <Dolap />},
				{at: T.kuf, node: <Kuf />},
				{at: T.deney, node: <Deney />, fade: 5},
				{at: KIR_AT, node: <Kir />},
				{at: T.parti, node: <Parti />},
				{at: T.sira, node: <Sira />},
				{at: T.hizli, node: <Hizli />},
				{at: T.buzluk, node: <Buzluk />},
				{at: T.kizart, node: <Dilimle />},
				{at: DondurAt, node: <Dondur />},
				{at: TOST_AT, node: <Tost />},
				{at: T.yorum, node: <Son />},
			]}
			sfx={[
				...CIVI_HITS.map((h) => ({at: h / 30 - 0.04, src: 'tak1.mp3', volume: 0.5})),
				{at: T.dolap - 0.06, src: 'dolap-ac.mp3', volume: 0.9},
				{at: T.dolap + 91 / 30 - 0.16, src: 'dolap-kapa.mp3', volume: 0.5},
				{at: T.kuf + EGG_HIT / 30 - 0.04, src: 'tak1.mp3', volume: 0.55},
				{at: T.deney + 34 / 30 - 0.04, src: 'tak1.mp3', volume: 0.16},
				{at: T.deney + 50 / 30 - 0.04, src: 'tak1.mp3', volume: 0.16},
				{at: KIR_AT, src: 'kabuk1.mp3', volume: 0.75},
				{at: T.sira + SIRA_SFX, src: 'dizil.mp3', volume: 0.4},
				{at: 35.0 - 0.16, src: 'dolap-kapa.mp3', volume: 0.55},
				{at: ICE - 1.05, src: 'buz.mp3', volume: 0.65},
				...CHOPS.map((h) => ({at: T.kizart + h / 30 - 0.04, src: 'tak1.mp3', volume: 0.2})),
				{at: POP - 0.24, src: 'tost.mp3', volume: 0.6},
				{at: T.yorum + 170 / 30 - 0.16, src: 'dolap-kapa.mp3', volume: 0.3},
			]}
		/>
		<Bed src="muzik-gizem.mp3" from={0} to={T.parti} v={0.2} fout={0.25} />
		<Bed src="muzik-parti.mp3" from={T.parti} to={T.sira + 0.35} v={0.24} fout={0.35} />
		<Bed src="muzik-gizem.mp3" from={T.sira + 0.1} to={T.buzluk} v={0.17} fin={0.4} fout={0.1} />
		<Bed src="muzik-parti.mp3" from={T.buzluk} to={ICE} v={0.24} fout={0.03} />
		<Bed src="muzik-gizem.mp3" from={T.kizart} to={POP} v={0.2} fout={0.08} />
		<Bed src="muzik-parti.mp3" from={POP + 0.1} to={END} v={0.22} fout={0.9} />
	</AbsoluteFill>
);

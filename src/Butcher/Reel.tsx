// "Otobüsteki kasap": sahne listesi, müzik ve efektler.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bed as B} from '../BlindSpot/Reel';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Cevap, CEVAP_AT, D, Dosya, HITS1, HITS7, IC_AT, Otobus, Panik, SLAM, Son, STEP, Tahta, Tanidik, Test, TIKS} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

const DIR = 'otobusteki-kasap';
export const KASAP_FRAMES = reelFrames(VO_END);
const END = KASAP_FRAMES / 30;
const Bed: React.FC<Omit<React.ComponentProps<typeof B>, 'dir'>> = (p) => <B {...p} dir={DIR} />;
/** satir.mp3 vuruşları 0,74 / 1,83 / 2,99. sn'de */
const CHOPS = [...HITS1.map((h) => h / 30), ...HITS7.map((h) => CEVAP_AT + h / 30)];

export const OtobustekiKasap: React.FC = () => (
	<AbsoluteFill>
		<ShortReel
			dir={DIR}
			chunks={CHUNKS}
			duration={KASAP_FRAMES}
			music={null}
			vignette={0.3}
			engage={[35.5, 37.6, 39.4]}
			engageTop={1164}
			shots={[
				{at: 0, node: <Tanidik />},
				{at: T.panik, node: <Panik />},
				{at: T.tahta, node: <Tahta />},
				{at: T.dosya, node: <Dosya />},
				{at: T.otobus, node: <Otobus />},
				{at: T.test, node: <Test />},
				{at: CEVAP_AT, node: <Cevap />},
				{at: T.yorum, node: <Son />},
			]}
		/>
		{CHOPS.map((t, i) => <Bed key={i} src="satir.mp3" from={t - 0.1} to={t + 0.3} skip={0.64} v={i < 3 ? 0.4 : 0.55} fout={0.1} />)}
		{[0, 1, 2, 3].map((i) => <Bed key={i} src="tik.mp3" from={T.panik + (IC_AT + 14 + i * STEP) / 30} to={T.panik + (IC_AT + 14 + i * STEP) / 30 + 0.3} v={0.22} fout={0.1} />)}
		<Bed src="tahta.mp3" from={T.tahta + SLAM / 30 - 0.7} to={T.tahta + SLAM / 30 + 0.6} v={0.5} />
		<Bed src="kagit.mp3" from={T.dosya + D.cek / 30 - 0.1} to={T.dosya + D.cek / 30 + 1.2} v={0.32} />
		{[D.foto, D.atas, D.etiket].map((k) => <Bed key={k} src="tik.mp3" from={T.dosya + k / 30} to={T.dosya + k / 30 + 0.3} v={0.25} fout={0.1} />)}
		<Bed src="otobus.mp3" from={T.otobus} to={CEVAP_AT} skip={0.5} v={0.1} fin={0.3} fout={0.1} />
		{TIKS.map((t) => <Bed key={t} src="tik.mp3" from={t} to={t + 0.5} v={0.5} fout={0.1} />)}
		<Bed src="gerisarma.mp3" from={CEVAP_AT} to={31.62} v={0.3} fout={0.1} />
		<Bed src="muzik.mp3" from={0} to={T.tahta + SLAM / 30} v={0.1} fout={0.1} />
		<Bed src="muzik.mp3" from={11.1} to={T.test} skip={11.1} v={0.08} fin={0.3} fout={0.5} />
		<Bed src="muzik.mp3" from={31.64} to={END} skip={2} v={0.09} fin={0.1} fout={0.8} />
	</AbsoluteFill>
);

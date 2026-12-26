// "Odada ne değişti?": sahne listesi. Ses karışımı ayrı: scripts/synth/oda_ses.py
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Ad, Begen, Bes, Geri, OyunSahne, Son, Soru, Yavas, Yorum} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const ODA_FRAMES = reelFrames(VO_END);

export const OdaDegisti: React.FC = () => (
	<ShortReel
		dir="oda-degisti"
		chunks={CHUNKS}
		duration={ODA_FRAMES}
		voice="karisim.mp3"
		music={null}
		vignette={0.3}
		engage={[T.yorum + 2.5, T.begen + 0.8, T.takip + 1.4]}
		engageTop={180}
		engageHide={ODA_FRAMES - 34}
		shots={[
			{at: 0, node: <OyunSahne />},
			{at: T.oda, node: <Soru />},
			{at: T.geri, node: <Geri />},
			{at: T.bes, node: <Bes />},
			{at: T.ad, node: <Ad />},
			{at: 32.48, node: <Yavas />},
			{at: T.yorum, node: <Yorum />},
			{at: T.begen, node: <Begen />},
			{at: T.takip, node: <Son />},
		]}
	/>
);

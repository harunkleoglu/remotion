// "Yıllar neden hızlanıyor?" (yılbaşı özel): sahne listesi. Ses karışımı ayrı: scripts/synth/yil_ses.py
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Gunler, Hatirla, Kutu, MUTLU, Son, Tuhaf, Yas, YeniAgac, YilAgaci} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const YIL_FRAMES = reelFrames(VO_END);

export const YillarHizlaniyor: React.FC = () => (
	<ShortReel
		dir="yillar-hizlaniyor"
		chunks={CHUNKS}
		duration={YIL_FRAMES}
		voice="karisim.mp3"
		music={null}
		vignette={0.35}
		engage={[T.yorum + 3.2, T.begen + 1.35, T.takip + 2.05]}
		engageTop={290}
		engageHide={Math.round(T.yorum * 30) + MUTLU - 8}
		shots={[
			{at: 0, node: <Kutu />},
			{at: T.test, node: <Hatirla />},
			{at: T.yas, node: <Yas />},
			{at: T.gunler, node: <Gunler />},
			{at: T.tuhaf, node: <Tuhaf />},
			{at: T.agac, node: <YilAgaci />},
			{at: T.yeni, node: <YeniAgac />},
			{at: T.yorum, node: <Son />},
		]}
	/>
);

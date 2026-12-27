// "Annen seni neden köpeğin adıyla çağırıyor?": sahne listesi. Ses: scripts/synth/isim_montaj.py → isim_ses.py
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Arastirma, Dolan, DumanSahne, Duyuyor, Gelir, Hook, Kedi, Kirgin, Kopek, Neden, Son, Soru, Topuz, Yorum, YumakSahne} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const ISIM_FRAMES = reelFrames(VO_END);

export const YanlisIsim: React.FC = () => (
	<ShortReel
		dir="yanlis-isim"
		chunks={CHUNKS}
		duration={ISIM_FRAMES}
		voice="karisim.mp3"
		music={null}
		vignette={0.3}
		engage={[T.yorum + 2.4, T.yorum + 2.9, T.yorum + 3.3]}
		engageTop={190}
		engageHide={Math.round(T.son * 30)}
		shots={[
			{at: 0, node: <Hook />},
			{at: T.soru, node: <Soru />},
			{at: T.kirgin, node: <Kirgin />},
			{at: T.gelir, node: <Gelir />},
			{at: T.topuz, node: <Topuz />},
			{at: T.yumak, node: <YumakSahne />},
			{at: T.dolan, node: <Dolan />},
			{at: T.arastirma, node: <Arastirma />},
			{at: T.kopek, node: <Kopek />},
			{at: T.kedi - 0.35, node: <Kedi />},
			{at: T.duman, node: <DumanSahne />},
			{at: T.neden, node: <Neden />},
			{at: T.duyuyor, node: <Duyuyor />},
			{at: T.yorum, node: <Yorum />},
			{at: T.son, node: <Son />},
		]}
	/>
);

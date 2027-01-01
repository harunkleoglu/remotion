// "Parmakların suda neden buruşur?" · sıralama. Zamanlar timing.ts'ten gelir.
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {BalonS, BilyeS, Damar, Doktor, Emir, Fark, Hook, Neden, Sis, Test, Yorum} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const DURATION = reelFrames(VO_END);
export const BurusukParmakReel: React.FC = () => (
	<ShortReel dir="burusuk-parmak" voice="voiceover.mp3" music={null} chunks={CHUNKS} duration={DURATION} vignette={0.25} shots={[
		{at: 0, node: <Hook />}, {at: T.sis, node: <Sis />}, {at: T.test, node: <Test />}, {at: T.doktor, node: <Doktor />}, {at: T.emir, node: <Emir />}, {at: T.damar, node: <Damar />},
		{at: T.balon, node: <BalonS />}, {at: T.neden, node: <Neden />}, {at: T.bilye, node: <BilyeS />}, {at: T.fark, node: <Fark />}, {at: T.yorum, node: <Yorum />},
	]} />
);

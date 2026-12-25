// "Çiğ tavuğa dokundun": sahne listesi. Ses karışımı ayrı: scripts/synth/tavuk_ses.py
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Ad, CanSahne, Deney, Gez, Isik, Sira, Son, Suclu} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const TAVUK_FRAMES = reelFrames(VO_END);

export const CigTavuk: React.FC = () => (
	<ShortReel
		dir="cig-tavuk"
		chunks={CHUNKS}
		duration={TAVUK_FRAMES}
		voice="voiceover.mp3"
		music={null}
		vignette={0.35}
		engage={[T.yorum + 1.85, T.begen + 0.5, T.takip + 0.2]}
		engageTop={250}
		shots={[
			{at: 0, node: <Isik />},
			{at: T.can, node: <CanSahne />},
			{at: T.deney, node: <Deney />},
			{at: T.suclu, node: <Suclu />},
			{at: T.gez, node: <Gez />},
			{at: T.ad, node: <Ad />},
			{at: T.sira, node: <Sira />},
			{at: T.yorum, node: <Son />},
		]}
	/>
);

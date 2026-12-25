// "Bu parmağını kaldıramazsın": sahne listesi. Ses karışımı ayrı: scripts/synth/yuzuk_ses.py
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Ac, Dene, Ip, Kilit, Piyano, Say, Son, Takildi, Yuzuk} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const YUZUK_FRAMES = reelFrames(VO_END);

export const YuzukParmagi: React.FC = () => (
	<ShortReel
		dir="yuzuk-parmagi"
		chunks={CHUNKS}
		duration={YUZUK_FRAMES}
		voice="karisim.mp3"
		music={null}
		vignette={0.35}
		engage={[T.yorum + 1.3, T.begen + 0.9, T.takip + 1.5]}
		engageTop={250}
		shots={[
			{at: 0, node: <Kilit />},
			{at: T.dene, node: <Dene />},
			{at: T.say, node: <Say />},
			{at: T.yuzuk, node: <Yuzuk />},
			{at: T.takildi, node: <Takildi />},
			{at: T.ip, node: <Ip />},
			{at: T.piyano, node: <Piyano />},
			{at: T.ac, node: <Ac />},
			{at: T.yorum, node: <Son />},
		]}
	/>
);

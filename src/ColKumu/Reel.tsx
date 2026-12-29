// "Çöller neden kumla kaplı?" · sıralama. Zamanlar timing.ts'ten gelir.
import React from 'react';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {Ama, Beste, Catlak, Gunduz, Hook, Iddia, Nehir, Piramitler, Ruzgar, Yesil, Yorum} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

export const COL_FRAMES = reelFrames(VO_END);
export const ColKumu: React.FC = () => (
	<ShortReel dir="col-kumu" voice="voiceover.mp3" music={null} chunks={CHUNKS} duration={COL_FRAMES} vignette={0.25} shots={[
		{at: 0, node: <Hook />}, {at: T.iddia, node: <Iddia />}, {at: T.gunduz, node: <Gunduz />}, {at: T.catlak, node: <Catlak />}, {at: T.ama, node: <Ama />}, {at: T.yesil, node: <Yesil />},
		{at: T.nehir, node: <Nehir />}, {at: T.ruzgar, node: <Ruzgar />}, {at: T.piramit, node: <Piramitler />}, {at: T.beste, node: <Beste />}, {at: T.yorum, node: <Yorum />},
	]} />
);

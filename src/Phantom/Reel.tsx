import React from 'react';
import {AbsoluteFill} from 'remotion';
import {reelFrames, ShortReel} from '../Kit/ShortReel';
import {PhantomFilm} from './Film';
import {CHUNKS, T, VO_END} from './timing';

// Hayalet Titreşim. Senaryo: prompts/hayalet-titresim.md · Ses: public/hayalet-titresim/
// Görüntü tek, sürekli bir 3D dünya (Film.tsx). Render: --gl=swangle
export const DURATION = reelFrames(VO_END);

export const HayaletTitresimReel: React.FC = () => (
	<AbsoluteFill>
		<ShortReel
			dir="hayalet-titresim"
			shots={[{at: 0, node: <PhantomFilm />}]}
			chunks={CHUNKS}
			duration={DURATION}
			engage={[T.yorum + 2.84, T.begen + 1.16, T.takip + 1.17]}
			engageTop={420}
			sfx={[{at: 0, src: 'fx.mp3', volume: 0.5}]}
		/>
	</AbsoluteFill>
);

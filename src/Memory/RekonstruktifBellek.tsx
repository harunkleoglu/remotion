// Rekonstrüktif Bellek — tam video: altı sahne art arda.
import React from 'react';
import {Series} from 'remotion';
import {BellekGiris, HOOK_FRAMES} from './Hook';
import {BELLEK2_FRAMES, BellekSahne2} from './Sahne2';
import {BELLEK3_FRAMES, BellekSahne3} from './Sahne3';
import {BELLEK4_FRAMES, BellekSahne4} from './Sahne4';
import {BELLEK5_FRAMES, BellekSahne5} from './Sahne5';
import {BELLEK6_FRAMES, BellekSahne6} from './Sahne6';

const PARTS: [React.FC, number][] = [
	[BellekGiris, HOOK_FRAMES],
	[BellekSahne2, BELLEK2_FRAMES],
	[BellekSahne3, BELLEK3_FRAMES],
	[BellekSahne4, BELLEK4_FRAMES],
	[BellekSahne5, BELLEK5_FRAMES],
	[BellekSahne6, BELLEK6_FRAMES],
];
export const BELLEK_FULL_FRAMES = PARTS.reduce((a, [, d]) => a + d, 0);
export const BELLEK_CUTS = PARTS.reduce<number[]>((a, [, d]) => [...a, (a[a.length - 1] ?? 0) + d], []);

export const RekonstruktifBellek: React.FC = () => (
	<Series>
		{PARTS.map(([C, d], i) => (
			<Series.Sequence key={i} durationInFrames={d}>
				<C />
			</Series.Sequence>
		))}
	</Series>
);

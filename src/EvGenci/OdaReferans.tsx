// Kerem'in odası · mekân referansı. Bölümlerdeki aynı çizim (Room + Desk), bulanıklık, yakınlaştırma ve ekran ışığı olmadan.
// Kare 0: gündüz, boş · 1: akşam, boş · 2: gündüz, Kerem masada (B1·S4'ün geniş planı)
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Actor, Layer} from './props';
import {Desk, FOCUS, Room, TYPE_BACK} from './Sahne4';

export const KeremOdasi: React.FC = () => {
	const k = useCurrentFrame();
	resetIds();
	const eve = k === 1 ? 1 : 0;
	return (
		<AbsoluteFill>
			<Layer><Room f={0} glow={0} eve={eve} /><Desk y={1430} screen f={0} eve={eve} /></Layer>
			{k === 2 ? <Actor c={KEREM_EV} pose={TYPE_BACK(0)} expr={FOCUS} x={430} y={640} s={1.75} rim="rgba(156,199,255,0.55)" /> : null}
			{k === 2 ? <Layer>
				<path d="M290 1150 Q430 1118 570 1150 L590 1600 Q430 1630 270 1600 Z" fill="#2c3036" />
				<path d="M290 1150 Q430 1118 570 1150" fill="none" stroke="#4a5058" strokeWidth={10} />
				<rect x={230} y={1600} width={400} height={70} rx={24} fill="#24282d" />
				<rect x={418} y={1668} width={26} height={200} fill="#1a1d21" />
				<path d="M250 1880 L431 1850 L612 1880" fill="none" stroke="#1a1d21" strokeWidth={22} strokeLinecap="round" />
			</Layer> : null}
		</AbsoluteFill>
	);
};

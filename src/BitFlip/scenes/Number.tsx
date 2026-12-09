import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CRT, ScreenUI} from '../components/CRT';
import {clamp, ease, Title} from '../components/Look';

// Sahne 1 (0–7.29 sn): karanlık seçim merkezinde CRT monitör; sayı aniden 4.096 artar.
export const JUMP = 138; // "4.096" kelimesi
export const FREEZE = 160;

// Sahne düzlemi: 1080x1920; monitör 1500 px genişlikte, ekran merkezi (540, 900).
export const CRT_STAGE = {left: -210, top: 315, width: 1500};

export const Keyboard: React.FC<{top: number}> = ({top}) => (
	<div style={{position: 'absolute', left: 40, top, width: 1000, height: 260, borderRadius: 26, background: 'linear-gradient(180deg, #4b483f, #23211d)', boxShadow: '0 -6px 40px rgba(0,0,0,0.8)', transform: 'perspective(900px) rotateX(48deg)', transformOrigin: '50% 0'}}>
		{new Array(4).fill(0).map((_, r) => (
			<div key={r} style={{display: 'flex', gap: 10, padding: '14px 30px 0'}}>
				{new Array(14).fill(0).map((__, c) => (
					<div key={c} style={{flex: 1, height: 44, borderRadius: 8, background: 'linear-gradient(180deg, #8a8476, #5c584e)', boxShadow: 'inset 0 -5px 0 rgba(0,0,0,0.35)'}} />
				))}
			</div>
		))}
	</div>
);

/** Masa üzerindeki CRT; kamera (cx, cy, s) sahne düzleminde. */
export const CrtDesk: React.FC<{cx: number; cy: number; s: number; frame: number; screen: React.ReactNode; mask?: number; power?: number}> = ({cx, cy, s, frame, screen, mask = 0, power = 1}) => (
	<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 45%, #0b1512 0%, #040706 60%, #000 100%)', overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - cx * s}px, ${960 - cy * s}px) scale(${s})`}}>
			{/* duvar ve masa */}
			<div style={{position: 'absolute', left: -600, top: 1560, width: 2300, height: 900, background: 'linear-gradient(180deg, #1a1712, #0a0907)'}} />
			<CRT width={CRT_STAGE.width} frame={frame} screen={screen} mask={mask} power={power} style={{left: CRT_STAGE.left, top: CRT_STAGE.top}} />
			<Keyboard top={1640} />
		</div>
	</AbsoluteFill>
);

export const NumberScene: React.FC = () => {
	const frame = useCurrentFrame();
	const pushT = ease(interpolate(frame, [JUMP + 2, FREEZE], [0, 1], clamp));
	const scale = frame < JUMP + 2 ? interpolate(frame, [0, 75, 100, JUMP + 2], [1, 1.08, 1.6, 1.74], clamp) : Math.exp(Math.log(1.74) + (Math.log(9) - Math.log(1.74)) * pushT);
	const cx = frame < JUMP + 2 ? interpolate(frame, [0, 75, 100, JUMP + 2], [540, 545, 740, 740], clamp) : interpolate(pushT, [0, 1], [740, 935]);
	const cy = frame < JUMP + 2 ? interpolate(frame, [0, 75, 100, JUMP + 2], [900, 895, 885, 890], clamp) : interpolate(pushT, [0, 1], [890, 866]);
	const sf = Math.min(frame, FREEZE);
	const flash = interpolate(frame, [JUMP, JUMP + 2, JUMP + 10], [0, 0.35, 0], clamp);
	return (
		<AbsoluteFill>
			<CrtDesk cx={cx} cy={cy} s={scale} frame={sf} screen={<ScreenUI frame={sf} jump={frame >= JUMP ? 1 : 0} />} mask={interpolate(pushT, [0.4, 1], [0, 0.85], clamp)} />
			<AbsoluteFill style={{background: '#d9ffe6', opacity: flash, mixBlendMode: 'screen'}} />
			{/* donma anı: hafif koyulaşma */}
			<AbsoluteFill style={{background: 'rgba(0,0,0,0.55)', opacity: interpolate(frame, [FREEZE, FREEZE + 8], [0, 1], clamp)}} />
			<Title text="4.096 FAZLADAN OY" start={FREEZE + 2} end={232} top={1160} size={86} />
		</AbsoluteFill>
	);
};

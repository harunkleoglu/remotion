import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CellMacro} from '../components/Cell';
import {fmt} from '../components/CRT';
import {clamp, ease, Tag, Title} from '../components/Look';
import {C, MONO, SANS} from '../constants';

// Sahne 5 (46.12–53.57 sn): ağır çekim; parçacık yarı iletkende yük oluşturur, hücre 0 → 1.
export const BIT_SHOTS = {track: 14, flip: 52, result: 89, title: 144};
const S = BIT_SHOTS;

export const BitScene: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const track = ease(interpolate(frame, [S.track, S.track + 50], [0, 1], clamp));
	const collect = ease(interpolate(frame, [S.track + 22, S.flip + 8], [0, 1], clamp));
	const level = 0.18 + collect * 0.56;
	const flipped = frame >= S.flip;
	const pop = flipped ? spring({frame: frame - S.flip, fps, config: {damping: 16, stiffness: 90}}) : 0;
	const cellO = interpolate(frame, [0, 10, S.result, S.result + 14], [0, 1, 1, 0.12], clamp);
	const push = interpolate(frame, [0, S.result], [1.12, 1.0], clamp) * interpolate(frame, [S.result, 223], [1, 0.9], clamp);
	const resA = interpolate(frame, [S.result + 4, S.result + 18, S.title - 6, S.title + 4], [0, 1, 1, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#030508'}}>
			<AbsoluteFill style={{opacity: cellO, transform: `scale(${push})`, transformOrigin: '540px 1000px'}}>
				<CellMacro frame={frame} level={level} track={track} collect={collect} value={flipped ? 1 : 0} valuePop={pop} labels={interpolate(frame, [S.result - 10, S.result], [1, 0], clamp)} />
			</AbsoluteFill>
			{/* elektriksel etkileşim anında yumuşak parıltı (patlama yok) */}
			<AbsoluteFill style={{background: `radial-gradient(40% 25% at 50% 55%, ${C.particle}22, rgba(0,0,0,0))`, opacity: interpolate(frame, [S.flip - 4, S.flip, S.flip + 20], [0, 1, 0], clamp)}} />
			{/* sonuç */}
			<AbsoluteFill style={{opacity: resA, alignItems: 'center', justifyContent: 'flex-start', top: 760}}>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: '0.35em', color: 'rgba(255,255,255,0.6)'}}>TEK BİT · FARKLI SONUÇ</div>
				<div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 40, fontFamily: MONO, fontWeight: 600, fontSize: 110}}>
					<span style={{color: '#c7d2dc'}}>{fmt(514)}</span>
					<span style={{color: 'rgba(255,255,255,0.5)', fontSize: 70}}>→</span>
					<span style={{color: C.accent, textShadow: `0 0 40px ${C.accent}77`}}>{fmt(4610)}</span>
				</div>
			</AbsoluteFill>
			<Title text="BIT FLIP" start={S.title} end={226} top={860} size={150} sub="bit değişimi" />
			<Tag text="Temsili görselleştirme" />
		</AbsoluteFill>
	);
};

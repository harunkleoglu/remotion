// Hareket testi: rig'in animasyonda kullanımı (dönme, el sallama, konuşma, göz kırpma, yürüme, düşünme).
// Döngü: son kare = ilk kare.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Character} from './Character';
import {ECE, EXPRESSIONS} from './characters';
import {resetIds} from './paint';
import {lerpPose, Pose, POSES, walkCycle} from './poses';

const ease = (t: number) => (1 - Math.cos(Math.min(1, Math.max(0, t)) * Math.PI)) / 2;

export const CAST_DEMO_FRAMES = 300;

export const CastDemo: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seg = (a: number, b: number) => ease((f - a) / (b - a));
	let pose: Pose = POSES.ayakta;
	let view = 0;
	let expr = EXPRESSIONS[0];
	let talk = 0;
	let x = 0;
	if (f < 30) {
		pose = POSES.ayakta;
	} else if (f < 60) {
		pose = lerpPose(POSES.ayakta, POSES.selam, seg(30, 56));
		view = interpolate(f, [30, 56], [0, 15], {extrapolateRight: 'clamp'});
		expr = f < 44 ? EXPRESSIONS[0] : EXPRESSIONS[1];
	} else if (f < 130) {
		const w = Math.sin((f - 60) * 0.32);
		const s = POSES.selam;
		pose = {...s, r: {...s.r, h: [s.r.h[0] + w * 0.09, s.r.h[1] + Math.abs(w) * 0.02, s.r.h[2]], dir: [0.12 + w * 0.35, -1, 0.05]}};
		view = 15;
		expr = EXPRESSIONS[1];
		talk = f > 78 && f < 124 ? Math.abs(Math.sin(f * 0.55) * Math.sin(f * 0.21 + 1)) : 0;
	} else if (f < 160) {
		pose = lerpPose(POSES.selam, walkCycle(0), seg(130, 156));
		view = interpolate(f, [130, 156], [15, 60], {extrapolateRight: 'clamp'});
	} else if (f < 220) {
		pose = walkCycle((f - 160) / 30);
		view = 60;
		x = interpolate(f, [160, 220], [0, 0]);
	} else if (f < 250) {
		pose = lerpPose(walkCycle(0), POSES.dusunme, seg(220, 246));
		view = interpolate(f, [220, 246], [60, 20], {extrapolateRight: 'clamp'});
		expr = f < 236 ? EXPRESSIONS[0] : EXPRESSIONS[3];
	} else if (f < 275) {
		pose = POSES.dusunme;
		view = 20;
		expr = EXPRESSIONS[3];
	} else {
		pose = lerpPose(POSES.dusunme, POSES.ayakta, seg(275, CAST_DEMO_FRAMES - 1));
		view = interpolate(f, [275, CAST_DEMO_FRAMES - 1], [20, 0]);
		expr = f < 287 ? EXPRESSIONS[3] : EXPRESSIONS[0];
	}
	// nefes ve göz kırpma
	const breath = Math.sin((f / CAST_DEMO_FRAMES) * Math.PI * 2 * 4) * 0.6;
	pose = {...pose, lean: (pose.lean ?? 0) + breath};
	const blinkAt = [22, 104, 200, 262];
	const blink = Math.max(0, ...blinkAt.map((b) => 1 - Math.abs(f - b) / 3));
	const sc = 2.05;
	const c = ECE;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #f6ead8 0%, #f1dcc2 62%, #e2c6a4 62.2%, #dcbc98 100%)'}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920">
				<g transform={`translate(${540 + x} ${1500 - c.body.H * sc}) scale(${sc})`}>
					<Character c={c} pose={pose} view={view} expr={expr} blink={blink} talk={talk} />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

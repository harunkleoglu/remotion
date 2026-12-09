import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BoardWorld, Cam, CELL, cellCenter, TARGET} from '../components/Board';
import {CellMacro} from '../components/Cell';
import {fmt, ScreenUI} from '../components/CRT';
import {clamp, ease, logLerp, Tag, Title} from '../components/Look';
import {C, MONO, SANS} from '../constants';
import {CrtDesk} from './Number';

// Sahne 3 (13.66–33.42 sn): ipucu → anakart → bellek çipi → 0/1 → tek bit → tek hücre
export const MACHINE_SHOTS = {clue: 0, dive: 70, die: 131, bits: 261, flip: 328, cell: 454, macro: 500, toStar: 562};
const S = MACHINE_SHOTS;

const tgt = cellCenter(TARGET.col, TARGET.row);
const camAt = (frame: number): Cam => {
	if (frame < S.die) {
		const t = ease(interpolate(frame, [S.dive, S.die], [0, 1], clamp));
		return {cx: interpolate(t, [0, 1], [500, 535]), cy: interpolate(t, [0, 1], [880, 1128]), w: logLerp(1150, 70, t)};
	}
	if (frame < S.cell) {
		const t = ease(interpolate(frame, [S.die, S.die + 90], [0, 1], clamp));
		return {cx: interpolate(t, [0, 1], [535, tgt.x]), cy: interpolate(t, [0, 1], [1128, tgt.y]), w: logLerp(70, 15, t) * (1 - 0.04 * interpolate(frame, [S.die + 90, S.cell], [0, 1], clamp))};
	}
	const t = ease(interpolate(frame, [S.cell, S.macro + 10], [0, 1], clamp));
	return {cx: tgt.x, cy: tgt.y, w: logLerp(14.4, CELL * 1.3, t)};
};

// 16 bitlik sayı: 514 → (2¹² biti 0→1) → 4.610
const BEFORE = 514;
const bitsOf = (n: number) => new Array(16).fill(0).map((_, i) => (n >> (15 - i)) & 1);

const BitRow: React.FC<{frame: number}> = ({frame}) => {
	const {fps} = useVideoConfig();
	const local = frame - S.bits;
	const a = interpolate(local, [0, 14], [0, 1], clamp);
	const flipL = S.flip - S.bits;
	const fl = spring({frame: local - flipL, fps, config: {damping: 14, stiffness: 120}});
	const flipped = local >= flipL;
	const bits = bitsOf(BEFORE);
	const value = flipped ? BEFORE + 4096 : BEFORE;
	const W = 52;
	const G = 6;
	const NG = 22;
	const xOf = (i: number) => 52 + i * (W + G) + Math.floor(i / 4) * NG;
	return (
		<AbsoluteFill style={{opacity: a}}>
			<div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: '0.35em', color: 'rgba(255,255,255,0.6)'}}>BELLEKTEKİ SAYI</div>
			<div style={{position: 'absolute', top: 520, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 150, color: flipped ? C.accent : '#e8f3ff', textShadow: flipped ? `0 0 40px ${C.accent}88` : '0 0 30px rgba(160,210,255,0.4)'}}>
				{fmt(value)}
			</div>
			{flipped ? (
				<div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 52, color: C.accent, opacity: interpolate(local, [flipL + 6, flipL + 16], [0, 1], clamp)}}>+4.096</div>
			) : null}
			{bits.map((b0, i) => {
				const isT = i === 3; // soldan 4. = 2¹²
				const b = isT && flipped ? 1 : b0;
				const rot = isT ? interpolate(fl, [0, 1], [0, 180]) : 0;
				const showBack = rot > 90;
				return (
					<div key={i} style={{position: 'absolute', left: xOf(i), top: 880, width: W, height: 86, perspective: 500}}>
						<div
							style={{
								width: '100%',
								height: '100%',
								borderRadius: 10,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								fontFamily: MONO,
								fontWeight: 600,
								fontSize: 50,
								transform: `rotateX(${showBack ? rot - 180 : rot}deg)`,
								background: b ? 'rgba(120,200,255,0.16)' : 'rgba(255,255,255,0.05)',
								border: `2px solid ${isT ? (flipped ? C.accent : 'rgba(255,207,90,0.7)') : 'rgba(170,200,230,0.35)'}`,
								color: isT && flipped ? C.accent : b ? '#d9f1ff' : '#7d8b99',
								boxShadow: isT && flipped ? `0 0 30px ${C.accent}88` : 'none',
							}}
						>
							{showBack || !isT ? b : b0}
						</div>
					</div>
				);
			})}
			{/* hedef bitin basamak değeri */}
			<div style={{position: 'absolute', left: xOf(3) - 40, top: 990, width: W + 80, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 36, color: C.accent, opacity: interpolate(local, [20, 34], [0, 1], clamp)}}>
				↑<br />2¹²
			</div>
			<Title text="2¹² = 4096" start={S.flip + 58} end={S.cell - 4} top={1150} size={84} color={C.accent} />
		</AbsoluteFill>
	);
};

export const Machine: React.FC = () => {
	const frame = useCurrentFrame();
	const cam = camAt(frame);
	const boardIn = interpolate(frame, [S.dive, S.dive + 14], [0, 1], clamp);
	const open = interpolate(frame, [S.die + 10, S.die + 50], [0, 1], clamp);
	const dimForBits = interpolate(frame, [S.bits, S.bits + 14, S.cell - 10, S.cell], [0, 1, 1, 0], clamp);
	const macroIn = interpolate(frame, [S.macro, S.macro + 14], [0, 1], clamp);
	const toBlack = interpolate(frame, [S.toStar, S.toStar + 22], [0, 1], clamp);
	const push = interpolate(frame, [S.macro, 593], [1, 1.18], clamp);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{frame < S.dive + 16 ? (
				<CrtDesk
					cx={interpolate(frame, [0, S.dive + 16], [740, 760], clamp)}
					cy={interpolate(frame, [0, S.dive + 16], [880, 900], clamp)}
					s={interpolate(frame, [0, S.dive + 16], [1.7, 2.6], clamp)}
					frame={160 + frame}
					screen={<ScreenUI frame={160} jump={1} mark={ease(interpolate(frame, [8, 36], [0, 1], clamp))} />}
				/>
			) : null}
			{frame >= S.dive && frame < S.macro + 16 ? (
				<AbsoluteFill style={{opacity: boardIn, filter: dimForBits > 0 ? `blur(${dimForBits * 8}px) brightness(${1 - dimForBits * 0.6})` : undefined}}>
					<BoardWorld cam={cam} frame={frame} open={open} scan={frame > S.die + 50 && frame < S.bits ? 1 : 0} highlight={interpolate(frame, [S.cell, S.cell + 16], [0, 1], clamp)} />
				</AbsoluteFill>
			) : null}
			{frame >= S.bits && frame < S.cell ? <BitRow frame={frame} /> : null}
			{frame >= S.macro ? (
				<AbsoluteFill style={{opacity: macroIn * (1 - toBlack), transform: `scale(${push})`, transformOrigin: '540px 1000px'}}>
					<CellMacro frame={frame} level={0.18} value={0} labels={interpolate(frame, [S.macro + 10, S.macro + 24], [0, 1], clamp)} />
				</AbsoluteFill>
			) : null}
			{/* eşleşen kesme: tek bir yük noktası → yıldız */}
			{frame >= S.toStar ? (
				<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 8, height: 8, borderRadius: 4, background: '#fff', boxShadow: `0 0 ${10 + toBlack * 30}px ${4 + toBlack * 8}px rgba(200,225,255,0.7)`, opacity: toBlack}} />
				</AbsoluteFill>
			) : null}
			{frame >= S.macro && frame < S.toStar + 10 ? <Tag opacity={macroIn} /> : null}
		</AbsoluteFill>
	);
};

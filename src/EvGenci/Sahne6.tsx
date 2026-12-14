// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 6 "Sonraki bölüme bağlantı" (8 sn).
// 6.1 ekran: bildirim "Yeni ilan" · 6.2 Kerem: "Aaa! Yeni mezun arıyorlar!" · 6.3 okur, kaydırır (ekran görünmez)
// 6.4 yüzü düşer → donma → karartma · 6.5 "Devam edecek..."
// Yüzün düşme sebebi bilerek gösterilmez: merak Bölüm 2'ye taşınır.
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {Room, TYPE_FRONT} from './Sahne4';

export const S6_LINES: Line[] = [{who: 'kerem', from: 41.81, to: 43.36, at: 1.25, text: 'Aaa! Yeni mezun arıyorlar!'}];
const L = S6_LINES;
const fr = (s: number) => Math.round(s * 30);

export const S6 = {
	bildirim: 0,
	yuz: fr(1.0),
	dus: fr(4.3), // yüz düşer
	don: fr(4.95), // donma
	kara: fr(5.2), // karartma başlar
	yazi: fr(5.9),
	son: fr(8.0),
};
export const SAHNE6_FRAMES = S6.son;

export const HOPEFUL: Expression = {name: 'Umutlu', eyeOpen: 1.18, look: [0, 0.5], brows: [-3, -3, 1, -0.5], mouth: 'neutral'};
export const READING: Expression = {name: 'Okuyor', eyeOpen: 1.0, look: [0, 1.1], brows: [-1.5, -1.5, 0.6, 0], mouth: 'smile'};
export const DROPPED: Expression = {name: 'Yüzü düştü', eyeOpen: 0.78, look: [0, 1.0], brows: [2.2, 2.2, -0.4, -3.2], mouth: 'neutral'};

/** 6.1 Ekran yakın: masaüstünde bildirim kartı kayarak gelir. Hızlı zoom. */
export const ShotNotif: React.FC = () => {
	const f = useCurrentFrame();
	const slide = easeOut(range(f, 5, 13));
	const z = 1 + easeOut(range(f, 8, 30)) * 0.18;
	return (
		<AbsoluteFill style={{background: '#0b0f16', transform: `scale(${z})`, transformOrigin: '540px 545px'}}>
			<Layer blur={3}>
				<rect x={40} y={300} width={1000} height={1300} rx={24} fill="#dfe6f1" />
				<rect x={40} y={300} width={1000} height={80} rx={24} fill="#3d6fb6" />
				<rect x={40} y={350} width={1000} height={30} fill="#3d6fb6" />
				{[0, 1, 2, 3, 4, 5].map((i) => (
					<rect key={i} x={90} y={440 + i * 170} width={900} height={130} rx={14} fill="#ffffff" opacity={0.85} />
				))}
			</Layer>
			<Layer>
				<g transform={`translate(${(1 - slide) * 560 - 140} 0)`} opacity={slide}>
					<rect x={330} y={430} width={680} height={230} rx={26} fill="#ffffff" />
					<rect x={330} y={430} width={680} height={230} rx={26} fill="none" stroke="#3d6fb6" strokeWidth={4} />
					<circle cx={415} cy={515} r={44} fill="#3d6fb6" />
					{/* zil */}
					<path d="M415 487 q-22 0 -22 26 l0 16 l-8 10 l60 0 l-8 -10 l0 -16 q0 -26 -22 -26 Z" fill="#ffffff" />
					<circle cx={415} cy={545} r={6} fill="#ffffff" />
					<text x={485} y={500} fontFamily={SANS} fontSize={26} fill="#6b7890">
						iş·ara · şimdi
					</text>
					<text x={485} y={552} fontFamily={SANS} fontSize={38} fontWeight={700} fill="#1f2a44">
						Yeni ilan
					</text>
					<text x={485} y={602} fontFamily={SANS} fontSize={32} fill="#2f3a52">
						Yeni mezun aranıyor
					</text>
				</g>
			</Layer>
		</AbsoluteFill>
	);
};

/** 6.2–6.4 Kerem yakın, ekran ışığı yüzünde. Ekran hiç görünmez. Sonda donar, renk çekilir, kararır. */
const ShotFace: React.FC = () => {
	const lf0 = useCurrentFrame();
	const lf = Math.min(lf0, S6.don - S6.yuz); // donma
	const f = lf + S6.yuz;
	const frozen = smooth01(range(lf0 + S6.yuz, S6.don, S6.don + 5));
	const black = smooth01(range(lf0 + S6.yuz, S6.kara, fr(5.75)));
	const push = 1.0 + easeInOut(range(f, S6.yuz, S6.dus)) * 0.07 + smooth01(range(f, S6.dus, S6.don)) * 0.03;
	const lineE = fr(lineEnd(L[0]));
	let expr: Expression;
	if (f < fr(L[0].at)) expr = {...HOPEFUL, eyeOpen: 0.9 + 0.28 * smooth01(range(f, S6.yuz, S6.yuz + 6))};
	else if (f < lineE) expr = HOPEFUL;
	else if (f < S6.dus) expr = {...READING, look: [0.9 * Math.sin((f - lineE) / 4.5), 0.7 + 0.2 * range(f, lineE, S6.dus)]};
	else {
		const k = smooth01(range(f, S6.dus, S6.dus + 7));
		expr = k < 0.5 ? {...READING, look: [0, 0.9], mouth: 'neutral'} : DROPPED;
	}
	const scroll = f >= lineE && f < S6.dus ? (f - lineE) * 9 : 0;
	const glow = 0.26 + 0.04 * Math.sin(f / 5);
	return (
		<AbsoluteFill style={{background: '#000', opacity: 1 - black}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px', filter: `saturate(${1 - 0.85 * frozen}) contrast(${1 + 0.1 * frozen})`}}>
				<Layer blur={14}>
					<Room f={f} glow={0.4} eve={1} />
					<circle cx={140} cy={900} r={340} fill="#ffcf7a" opacity={0.14} />
				</Layer>
				<Actor
					c={KEREM_EV}
					pose={{...TYPE_FRONT(0, 0), head: {pitch: 4}, r: {h: [-0.05, 0.78, 0.3], pole: [1, 0.5, -0.2], hand: 'relaxed'}, l: {h: [-0.05, 0.78, 0.3], pole: [1, 0.5, -0.2], hand: 'relaxed'}}}
					expr={expr}
					talk={talkAt(L, 'kerem', f)}
					blink={0}
					x={540}
					y={520}
					s={3.6}
					rim="rgba(150,195,255,0.55)"
				/>
				{/* ekranın soğuk ışığı yüze vurur; kaydırınca satırların yansıması yukarı akar */}
				<AbsoluteFill style={{background: `radial-gradient(55% 38% at 50% 42%, rgba(140,190,255,${glow}), rgba(0,0,0,0) 72%)`, mixBlendMode: 'screen'}} />
				{scroll > 0 ? (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: 0.07}}>
						<defs>
							<radialGradient id="s6-face">
								<stop offset="0.5" stopColor="#fff" />
								<stop offset="1" stopColor="#000" />
							</radialGradient>
							<mask id="s6-mask">
								<ellipse cx={540} cy={700} rx={210} ry={260} fill="url(#s6-face)" />
							</mask>
						</defs>
						<g mask="url(#s6-mask)">
							{[0, 1, 2, 3, 4].map((i) => (
								<rect key={i} x={330} y={((1000 - ((scroll + i * 130) % 650)) | 0)} width={420} height={26} rx={10} fill="#cfe2ff" />
							))}
						</g>
					</svg>
				) : null}
				<AbsoluteFill style={{background: 'radial-gradient(60% 42% at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)', opacity: 0.3 + 0.3 * smooth01(range(f, S6.dus, S6.don))}} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** 6.5 Siyah: "Devam edecek..." günlük el yazısıyla belirir */
const ShotDevam: React.FC = () => {
	const f = useCurrentFrame();
	const text = 'Devam edecek...';
	const n = Math.floor(range(f, 0, 24) * text.length);
	const fade = 1 - smooth01(range(f, S6.son - S6.yazi - 10, S6.son - S6.yazi));
	return (
		<AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: fade}}>
			<Img src={staticFile('ev-genci-1/logo.png')} style={{width: 520, marginBottom: 50, opacity: smooth01(range(f, 20, 34)), transform: `scale(${0.94 + 0.06 * easeOut(range(f, 20, 34))})`}} />
			<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, color: '#efe6d4', letterSpacing: '0.03em'}}>
				{text.slice(0, n)}
				<span style={{opacity: 0}}>{text.slice(n)}</span>
			</div>
		</AbsoluteFill>
	);
};

export const Sahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(S6.bildirim, S6.yuz, <ShotNotif />)}
			{seq(S6.yuz, S6.yazi, <ShotFace />)}
			{seq(S6.yazi, S6.son, <ShotDevam />)}
			{f < S6.kara ? <Grade vignette={0.6} /> : null}
			{f < S6.don ? <Subtitle lines={L} f={f} /> : null}
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

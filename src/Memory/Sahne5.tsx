// Rekonstrüktif Bellek · Sahne 5 — gerçek ortaya çıkıyor.
// G (0–2,0 sn): Can'ın telefonu: galeri hızla geriye kayar, yavaşlar, bir videoya dokunulur.
// V (2,0–6,2): ESKİ VİDEO: 4:3, düşük çözünürlük, takılan kareler, titrek el. İki lise öğrencisi küçücük bir tavuğa bakıyor;
//    tavuk bir adım atınca ikisi birden zıplayıp çığlıkla kaçıyor.
// S (6,2–8,0): sessizlik; ikisi masada ekrana bakıyor, kıpırdamadan. Yüzlerinde ekran ışığı.
// M (8,0–10,4): Mert, ciddi: "Ama saldırgan bir tavuktu."
// C (10,4–12,8): Can hiçbir şey demeden kameraya bakar; arka plan bulanıklaşır, ortam kısılır.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, CAN_LISE, MERT, MERT_LISE} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {DialogAudio, Line, Subtitle, talkAt} from '../EvGenci/dialog';
import {Actor, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {Cafe, CAFE_LIGHT} from './Cafe';
import {Chicken} from './Chicken';
import {ChaseBg, PANIC, runFront} from './Hook';
import {MERT_WORDS} from './words';

const fr = (s: number) => Math.round(s * 30);
export const S5 = {v: 2.0, s: 6.2, m: 8.0, c: 10.4, son: 12.8};
export const BELLEK5_FRAMES = fr(S5.son);
const L: Line[] = [{who: 'mert', src: 'rekonstruktif-bellek/mert.mp3', words: MERT_WORDS, from: 10.92, to: 12.76, at: 8.15, text: 'Ama saldırgan bir tavuktu.'}];
const A_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);

// ---------- G: galeri ----------
const THUMB_COLORS = ['#c98a6a', '#7fa3c4', '#d9c27a', '#8fb38a', '#b47a9a', '#6e8c9e', '#e0a87a', '#9a8ac4', '#7ab0a8', '#c4a07a'];
const ShotGallery: React.FC<{lf: number}> = ({lf}) => {
	const t = lf / 30;
	const p = easeOut(range(t, 0, 1.4));
	const scroll = 5200 * p; // geriye doğru kaydırma
	const tap = range(t, 1.55, 1.7);
	const open = smooth01(range(t, 1.7, 2.0));
	const cell = 250;
	const gap = 8;
	const targetRow = 21;
	const rows = Array.from({length: 26}, (_, r) => r);
	const scrBox = {x: 100, y: 150, w: 880, h: 1620};
	return (
		<AbsoluteFill style={{background: '#0b0b0e'}}>
			{/* telefon ekranı, kadrajı dolduruyor */}
			<div style={{position: 'absolute', left: 60, top: 90, width: 960, height: 1760, borderRadius: 70, background: '#141418', boxShadow: '0 0 120px rgba(120,170,255,0.25)'}} />
			<div style={{position: 'absolute', left: scrBox.x, top: scrBox.y, width: scrBox.w, height: scrBox.h, borderRadius: 46, overflow: 'hidden', background: '#f4f5f7'}}>
				<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 130, background: '#f4f5f7', zIndex: 2, display: 'flex', alignItems: 'flex-end', padding: '0 36px 18px', fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#16181c'}}>Galeri</div>
				<div style={{position: 'absolute', left: 12, top: 140 - (targetRow * (cell + gap) - 520) + (5200 - scroll), width: scrBox.w - 24, filter: `blur(${Math.max(0, (1 - p) * 10 - 1)}px)`}}>
					{rows.map((r) => (
						<div key={r} style={{display: 'flex', gap, marginBottom: gap}}>
							{[0, 1, 2].map((c) => {
								const k = r * 3 + c;
								const isVid = r === targetRow && c === 1;
								const col = THUMB_COLORS[(k * 7) % THUMB_COLORS.length];
								return (
									<div key={c} style={{width: (scrBox.w - 24 - 2 * gap) / 3, height: cell, background: isVid ? '#7d9a74' : col, position: 'relative', transform: isVid ? `scale(${1 - 0.06 * Math.sin(tap * Math.PI)})` : undefined}}>
										{isVid ? (
											<>
												<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '45%', background: '#b8cbd8'}} />
												<div style={{position: 'absolute', left: '42%', top: '58%', width: 14, height: 18, background: '#b5652e', borderRadius: 7}} />
												<div style={{position: 'absolute', right: 10, bottom: 8, fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#fff', textShadow: '0 1px 4px #000'}}>0:04</div>
												<div style={{position: 'absolute', left: 10, bottom: 8, width: 0, height: 0, borderTop: '10px solid transparent', borderBottom: '10px solid transparent', borderLeft: '16px solid #fff'}} />
											</>
										) : (
											<div style={{position: 'absolute', inset: 0, background: `linear-gradient(${(k * 37) % 180}deg, rgba(255,255,255,0.25), rgba(0,0,0,0.15))`}} />
										)}
									</div>
								);
							})}
						</div>
					))}
				</div>
				{/* video açılır */}
				<div style={{position: 'absolute', inset: 0, background: '#000', opacity: open, zIndex: 3}} />
			</div>
			{/* dokunan başparmak */}
			{t > 1.2 ? (
				<div style={{position: 'absolute', left: 520, top: 1020 + 60 * (1 - smooth01(range(t, 1.2, 1.55))) + 600 * smooth01(range(t, 1.75, 2.0)), width: 170, height: 420, borderRadius: '85px 85px 40px 40px', background: 'linear-gradient(90deg, #c98a66, #e2ab84 45%, #c98a66)', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', transform: 'rotate(-12deg)'}}>
					<div style={{position: 'absolute', left: 30, top: 20, width: 110, height: 90, borderRadius: '50px 50px 30px 30px', background: '#f0c9ae', opacity: 0.8}} />
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- V: eski video ----------
const STAND: Pose = {...POSES.ayakta, view: 14};
const ShotOldVideo: React.FC<{lf: number}> = ({lf}) => {
	// düşük kare hızı (10 fps) + iki kez takılma
	let vf = Math.floor(lf / 3) * 3;
	if (vf >= 51 && vf < 60) vf = 51;
	const vt = vf / 30;
	const shake = {x: Math.sin(vf * 0.7) * 10 + Math.sin(vf * 0.23) * 14, y: Math.cos(vf * 0.5) * 8, r: Math.sin(vf * 0.31) * 1.2};
	// tavuk yürür, gagalar; 1,3 sn'de çocuklara doğru tek adım
	const step = vt < 1.3 ? vt * 1.2 : 1.56 + range(vt, 1.3, 1.5) * 0.5;
	const cx = 900 - 30 * vt - 50 * easeOut(range(vt, 1.3, 1.5));
	const peck = vt < 1.25 ? Math.max(0, Math.sin(vt * 7)) * 0.8 : vt < 2.4 ? range(vt, 1.3, 1.45) * (1 - range(vt, 2.0, 2.3)) : Math.max(0, Math.sin((vt - 2.4) * 7)) * 0.8;
	// çocuklar: 1,5'te zıplar, 1,85'ten sonra sola kaçar
	const jump = Math.sin(range(vt, 1.5, 1.85) * Math.PI) * 130;
	const runK = range(vt, 1.85, 3.6);
	const scared = vt >= 1.45;
	const kid = (x0: number, k: number) => {
		const run = vt > 1.85;
		const x = x0 - 1100 * runK * runK - 260 * runK;
		const pose: Pose = run ? {...runFront(vt * 2.2 + k), view: -60} : scared ? {...STAND, view: 20, r: {h: [0.3, -0.35, 0.3], pole: [0.6, 0.6, -1], hand: 'open'}, l: {h: [0.3, -0.35, 0.3], pole: [0.6, 0.6, -1], hand: 'open'}} : {...STAND, head: {yaw: 30, pitch: 14}};
		return {x, pose};
	};
	const can = kid(330, 0.3);
	const mert = kid(560, 0);
	const Y0 = 600; // gösterilen pencere: dünyada y 600–1410
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<div style={{position: 'absolute', left: 0, top: 555, width: W, height: 810, overflow: 'hidden', filter: 'blur(2.4px) contrast(1.15) saturate(0.75) sepia(0.18) brightness(1.05)'}}>
				<div style={{position: 'absolute', left: 0, top: -Y0, width: W, height: H, transform: `translate(${shake.x}px, ${shake.y}px) rotate(${shake.r}deg) scale(1.08)`, transformOrigin: '540px 1000px'}}>
					<ChaseBg t={5} noon />
					<Layer>
						<g transform={`translate(${cx} 1345) scale(1.15)`}>
							<Chicken f={vf} peck={peck} step={step} flap={range(vt, 1.3, 1.6) > 0 && vt < 2 ? 1 : 0} />
						</g>
					</Layer>
					<Actor c={CAN_LISE} pose={can.pose} expr={scared ? PANIC : undefined} talk={scared ? 0.7 : 0} blink={0} x={can.x} y={1345 - 658 * 0.95 - jump} s={0.95} />
					<Actor c={MERT_LISE} pose={mert.pose} expr={scared ? PANIC : undefined} talk={scared ? 0.8 : 0} blink={0} x={mert.x} y={1345 - 658 * 0.95 - jump * 1.1} s={0.95} />
				</div>
				{/* sıkıştırma blokları + tarama çizgileri + parazit */}
				<div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0 2px, rgba(0,0,0,0) 2px 6px), repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 12px, rgba(0,0,0,0.035) 12px 24px)', mixBlendMode: 'multiply'}} />
				<div style={{position: 'absolute', left: 0, right: 0, top: (vf * 53) % 810, height: 24, background: 'rgba(255,255,255,0.12)', filter: 'blur(3px)'}} />
			</div>
			{/* kayıt arayüzü (keskin) */}
			<div style={{position: 'absolute', left: 40, top: 585, fontFamily: 'monospace', fontWeight: 700, fontSize: 34, color: '#fff', display: 'flex', alignItems: 'center', gap: 12, textShadow: '0 0 6px #000'}}>
				<div style={{width: 20, height: 20, borderRadius: 10, background: '#ff3030', opacity: Math.floor(lf / 15) % 2 ? 1 : 0.2}} />
				REC
			</div>
			<div style={{position: 'absolute', right: 40, top: 585, fontFamily: 'monospace', fontSize: 30, color: '#fff', textShadow: '0 0 6px #000'}}>VID_0347.3GP</div>
			<div style={{position: 'absolute', right: 40, top: 1310, fontFamily: 'monospace', fontSize: 32, color: '#fff', textShadow: '0 0 6px #000'}}>{`00:0${Math.min(4, Math.floor(vt))}`}</div>
			<div style={{position: 'absolute', left: 40, top: 1310, fontFamily: 'monospace', fontSize: 28, color: '#fff', textShadow: '0 0 6px #000'}}>240p</div>
		</AbsoluteFill>
	);
};

// ---------- S: sessizlik (iki çekim) ----------
const SIT_DOWN: Pose = {...POSES.oturma, id: 'bakis', name: 'Ekrana bakıyor', prop: undefined, lean: 14, head: {pitch: 22, yaw: 0}};
const BLANK: Expression = {name: 'Donuk', eyeOpen: 0.9, look: [0, 0.9], brows: [0, 0, 0, 0], mouth: 'neutral'};
const ShotSilence: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const z = 1.02 + 0.03 * easeInOut(range(t, 0, S5.m - S5.s));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 900px'}}>
				<Cafe f={f} blur={9} />
				<Actor c={MERT} pose={{...SIT_DOWN, head: {pitch: 22, yaw: 14}}} view={12} expr={BLANK} talk={0} blink={0} x={330} y={380} s={2.2} rim={CAFE_LIGHT.rim} />
				<Actor c={CAN} pose={{...SIT_DOWN, head: {pitch: 22, yaw: -14}}} view={-12} expr={BLANK} talk={0} blink={0} x={760} y={390} s={2.2} rim={CAFE_LIGHT.rim} />
				<Cafe f={f} part="table" />
				<Layer>
					{/* masadaki telefon, ekranı yukarı bakıyor */}
					<path d="M440 1420 L640 1416 L668 1520 L420 1526 Z" fill="#16161a" />
					<path d="M452 1426 L630 1423 L654 1512 L432 1516 Z" fill="#6f8fb8" opacity={0.9} />
				</Layer>
				{/* ekran ışığı yüzlerde */}
				<AbsoluteFill style={{background: 'radial-gradient(45% 30% at 50% 45%, rgba(130,170,240,0.28), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- M / C: yakın planlar ----------
const MERT_CLOSE: Pose = {...POSES.oturma, id: 'm-yakin5', name: 'Masada', prop: undefined, lean: 2, head: {pitch: 0, yaw: -8}};
const DEFENSIVE: Expression = {name: 'Savunmada', eyeOpen: 0.86, look: [-0.9, 0], brows: [-2.5, -2.5, -0.8, 0], mouth: 'neutral'};
const ShotMertClose: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const z = 1.02 + 0.04 * easeInOut(range(t, 0, S5.c - S5.m));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '560px 560px'}}>
				<Cafe f={f} blur={12} />
				<Actor c={MERT} pose={MERT_CLOSE} view={-16} expr={DEFENSIVE} talk={talkAt(L, 'mert', f)} blink={lf % 60 > 40 && lf % 60 < 44 ? 1 : 0} x={560} y={-560} s={4.4} rim={CAFE_LIGHT.rim} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 52% 36%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.6) 100%)'}} />
		</AbsoluteFill>
	);
};
const CAN_CLOSE: Pose = {...POSES.oturma, id: 'c-kamera', name: 'Kameraya bakar', prop: undefined, lean: 4, head: {pitch: 0, yaw: 0}};
const LOOK: Expression = {name: 'Kameraya', eyeOpen: 0.72, look: [0, 0], brows: [0.8, -0.6, -0.3, 0.4], mouth: 'neutral'};
const ShotCanLook: React.FC<{f: number; lf: number}> = ({f, lf}) => {
	const t = lf / 30;
	const turn = smooth01(range(t, 0.25, 0.7));
	const z = 1.0 + 0.08 * easeInOut(range(t, 0, S5.son - S5.c));
	const blur = 8 + 14 * smooth01(range(t, 0.4, 1.4));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 560px'}}>
				<AbsoluteFill style={{transform: 'scaleX(-1)'}}>
					<Cafe f={f} blur={blur} />
				</AbsoluteFill>
				<Actor c={CAN} pose={{...CAN_CLOSE, head: {pitch: 0, yaw: 22 * (1 - turn)}}} view={4} expr={{...LOOK, look: [1.2 * (1 - turn), 0.5 * (1 - turn)]}} talk={0} blink={lf > 50 && lf < 54 ? 1 : 0} x={540} y={-540} s={4.4} rim={CAFE_LIGHT.rim} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(60% 42% at 50% 34%, rgba(0,0,0,0) ${46 - 8 * turn}%, rgba(0,0,0,${0.6 + 0.2 * turn}) 100%)`}} />
		</AbsoluteFill>
	);
};

export const BellekSahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const lf = (s: number) => f - fr(s);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{t < S5.v ? <ShotGallery lf={f} /> : t < S5.s ? <ShotOldVideo lf={lf(S5.v)} /> : t < S5.m ? <ShotSilence f={f} lf={lf(S5.s)} /> : t < S5.c ? <ShotMertClose f={f} lf={lf(S5.m)} /> : <ShotCanLook f={f} lf={lf(S5.c)} />}
			<Subtitle lines={L} f={f} bottom={300} />
			<DialogAudio lines={L} />
			<Audio src={A_('kaydirma.mp3')} volume={0.5} />
			<Sequence from={fr(S5.v + 0.15)} durationInFrames={fr(S5.s - S5.v - 0.15)} layout="none">
				<Audio src={A_('tavuk-video.mp3')} volume={(k) => 0.75 * Math.min(1, (fr(S5.s - S5.v - 0.15) - k) / 4)} />
			</Sequence>
			{/* kafe ortamı: sessizlikte tek başına; Can kameraya bakınca kısılır */}
			<Sequence from={fr(S5.s)} layout="none">
				<Audio src={A_('kafe.mp3')} trimBefore={fr(12)} volume={(k) => 0.6 * Math.min(1, k / 6) * (k > fr(S5.c - S5.s + 0.3) ? Math.max(0.2, 1 - (k - fr(S5.c - S5.s + 0.3)) / 30) : 1)} />
			</Sequence>
			<AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
				<svg width={W} height={H}>
					<filter id="grain5">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 17} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={W} height={H} filter="url(#grain5)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

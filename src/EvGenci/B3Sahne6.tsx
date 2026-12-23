// Ev Genci Kerem · Bölüm 3 · Sahne 6 "Yağmur" + kapanış.
// 6.1 gök gürler, telefona damla düşer · 6.2 Kerem yavaşça ipe bakar · 6.3 sırılsıklam on dört çorap, Anne (içeriden): "Kerem! Çamaşırları topladın mı?"
// 6.4 kameraya, ıslak: "Bugün yağmur bana… kriz yönetimini öğretti." → karartma · 6.5 logo + "Devam edecek..."
import React from 'react';
import {AbsoluteFill, Img, interpolateColors, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {CharacterSpec, Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade, SERIF} from '../Kit/Look';
import {SCROLL, Sock, SOCKS} from './b3common';
import {KeremAksam, Sohbet} from './B3Sahne5';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';

const fr = (s: number) => Math.round(s * 30);
const DIR = 'ev-genci-3/sfx';
const BAK = 1.6; // Kerem
const IP = BAK + 1.75; // çoraplar
const ANNE_AT = IP + 0.2;
const KAM = ANNE_AT + 2.45; // kameraya
export const B3S6_LINES: Line[] = [
	{who: 'anne', ep: 3, from: 0.04, to: 2.4, at: ANNE_AT, text: 'Kerem! Çamaşırları topladın mı?', src: `${DIR}/s6-anne.wav`, words: []},
	{who: 'kerem', ep: 3, from: 29.46, to: 32.2, at: KAM + 0.6, text: 'Bugün yağmur bana… kriz yönetimini öğretti.'},
];
const L = B3S6_LINES;
const KARA = lineEnd(L[1]) + 0.5;
const DEVAM = KARA + 0.5;
const SON = DEVAM + 2.3;
export const B3SAHNE6_FRAMES = fr(SON);

// ---------- yağmur ----------
/** k: şiddet 0…1 */
const Rain: React.FC<{f: number; k: number; n?: number; op?: number; big?: number}> = ({f, k, n = 130, op = 0.5, big = 1}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
		{Array.from({length: Math.round(n * k)}, (_, i) => {
			const sp = 62 + random(`rs${i}`) * 40;
			const len = (60 + random(`rl${i}`) * 90) * big;
			const y = ((random(`ry${i}`) * 2300 + f * sp) % 2300) - 200;
			const x = random(`rx${i}`) * 1300 - 60 - y * 0.09;
			return <path key={i} d={`M${x} ${y} l${-len * 0.09} ${len}`} stroke="#d5e4f5" strokeWidth={(2 + random(`rw${i}`) * 2.5) * big} strokeLinecap="round" opacity={op * (0.35 + 0.65 * random(`ro${i}`))} />;
		})}
	</svg>
);
/** şimşek: iki kısa, yumuşak parlama (tek karelik yanıp sönme yok) */
const flash = (t: number, a: number) => 0.75 * Math.exp(-Math.max(0, t - a) * 7) * smooth01(range(t, a - 0.07, a)) + 0.4 * Math.exp(-Math.max(0, t - a - 0.3) * 6) * smooth01(range(t, a + 0.22, a + 0.3));

// ---------- 6.1 ekrana düşen damlalar ----------
const Drop: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => {
	if (t < 0) return null;
	const k = easeOut(range(t, 0, 0.16));
	const ring = range(t, 0, 0.4);
	return (
		<g transform={`translate(${x} ${y})`}>
			{ring < 1 ? <circle r={r * (1 + ring * 1.6)} fill="none" stroke="#fff" strokeWidth={8 * (1 - ring)} opacity={0.8 * (1 - ring)} /> : null}
			{ring < 1 ? [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={Math.cos(i * 0.9) * r * (0.8 + ring * 1.9)} cy={Math.sin(i * 0.9) * r * (0.8 + ring * 1.9)} r={9 * (1 - ring)} fill="#cfe0f2" />) : null}
			<path d={`M${-r * k} 0 C${-r * k} ${-r * 0.95 * k} ${r * 0.7 * k} ${-r * 1.05 * k} ${r * k} ${-r * 0.15 * k} C${r * 1.1 * k} ${r * 0.7 * k} ${r * 0.2 * k} ${r * 1.05 * k} ${-r * 0.4 * k} ${r * 0.9 * k} C${-r * 0.8 * k} ${r * 0.75 * k} ${-r * k} ${r * 0.45 * k} ${-r * k} 0 Z`} fill="#8fa9c9" opacity={0.42} stroke="#6f86a6" strokeWidth={3} />
			<ellipse cx={-r * 0.4 * k} cy={-r * 0.42 * k} rx={r * 0.24 * k} ry={r * 0.13 * k} fill="#fff" opacity={0.95} transform="rotate(-28)" />
			<path d={`M${r * 0.65 * k} ${r * 0.2 * k} Q${r * 0.5 * k} ${r * 0.7 * k} ${-r * 0.05 * k} ${r * 0.75 * k}`} stroke="#fff" strokeWidth={6 * k} strokeLinecap="round" fill="none" opacity={0.7} />
		</g>
	);
};

// ---------- 6.3 sırılsıklam çoraplar ----------
const Coraplar: React.FC<{f: number; lt: number}> = ({f, lt}) => {
	const ropeY = (x: number) => 640 + 105 * (1 - ((x - 540) / 600) ** 2) + Math.sin(f / 9) * 4;
	return (
		<AbsoluteFill style={{transform: `scale(${1 + 0.05 * range(lt, 0, 2.6)})`, transformOrigin: '540px 800px'}}>
			<Layer blur={7}>
				<defs>
					<linearGradient id="b6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#20273f" /><stop offset="1" stopColor="#4e5674" /></linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#b6sky)" />
				{[[-40, 760, 400, '#4a4a5e'], [330, 900, 360, '#41435a'], [670, 700, 460, '#50506a']].map(([x, y, w, c], b) => (
					<g key={b}>
						<rect x={x as number} y={y as number} width={w as number} height={1300} fill={c as string} />
						{Array.from({length: 21}, (_, i) => <rect key={i} x={(x as number) + 40 + (i % 3) * 120} y={(y as number) + 60 + Math.floor(i / 3) * 150} width={70} height={88} fill={random(`b6${b}${i}`) > 0.6 ? '#f2c777' : '#2b3148'} />)}
					</g>
				))}
			</Layer>
			<Rain f={f + 40} k={1} n={90} op={0.3} big={0.7} />
			<Layer>
				<path d={`M-20 ${ropeY(-20)} Q540 ${ropeY(540) * 2 - ropeY(-20)} 1100 ${ropeY(1100)}`} fill="none" stroke="#d8d6d2" strokeWidth={7} />
				{SOCKS.map((c, i) => {
					const x = 34 + i * 74;
					const y = ropeY(x);
					const per = 16 + (i % 4) * 5;
					const ph = (f + i * 11) % per;
					const dy = 345 + (ph / per) ** 2 * 560;
					return (
						<g key={i}>
							{/* su damlaları: burundan kesintisiz süzülür */}
							<path d={`M${x + 8} ${y + dy} q-7 13 0 19 q7 -6 0 -19 Z`} fill="#cfe2f5" opacity={0.95 * (1 - ph / per)} />
							<path d={`M${x + 24} ${y + 300 + ((ph * 1.7) % per) * 22} v26`} stroke="#cfe2f5" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
							<g transform={`translate(${x} ${y}) rotate(${Math.sin(f / 7 + i * 0.8) * 5 - 3}) scale(1.06 2.6) translate(${-x} ${-y})`}>
								<Sock c={c} k={i} x={x} y={y} s={1.08} rot={0} />
							</g>
						</g>
					);
				})}
			</Layer>
			<AbsoluteFill style={{background: '#7f8bb5', mixBlendMode: 'multiply', opacity: 0.5}} />
			<Rain f={f} k={1} n={110} op={0.55} />
		</AbsoluteFill>
	);
};

// ---------- 6.2 / 6.4 Kerem ----------
const DRY = KEREM_EV.colors;
/** k: 0 kuru … 1 sırılsıklam (renk yavaşça koyulaşır) */
const wet = (k: number): CharacterSpec => {
	const m = (a: string, b: string) => interpolateColors(k, [0, 1], [a, b]);
	return {...KEREM_EV, id: 'kerem-islak', colors: {...DRY, top: m(DRY.top, '#5f656e'), topSh: m(DRY.topSh, '#41464f'), hairHi: m(DRY.hairHi, '#75828f')}};
};
const DOWN: Pose = {...SCROLL, id: 'k6-ekran', name: 'Ekrana bakar', head: {pitch: 14, yaw: 6, roll: 2}};
const ROPE: Pose = {...SCROLL, id: 'k6-ip', name: 'İpe bakar', head: {pitch: -17, yaw: 20, roll: -3}, l: {h: [0.0, 0.62, 0.42], pole: [0.6, 0.8, -0.4], hand: 'phone', dir: [-0.45, -0.6, 0.6], palm: [0.15, 0.35, -1]}};
const CAM: Pose = {...ROPE, id: 'k6-kamera', name: 'Kameraya', head: {pitch: 3, yaw: -5, roll: 3}};
const SCREEN: Expression = {name: 'Ekrana', eyeOpen: 0.8, look: [-0.4, 1.4], brows: [-1, -1, 0.4, -1], mouth: 'neutral'};
const UH: Expression = {name: 'Eyvah', eyeOpen: 1.22, look: [0.8, -1.6], brows: [-6, -6, 2, -1.8], mouth: 'neutral'};
const FLAT: Expression = {...DEADPAN, name: 'Pes', eyeOpen: 0.74, look: [0, 0], mouth: 'neutral'};
/** yüze yapışan ıslak tutamlar ve süzülen damlalar (baş yerel koordinatı) */
const Wet: React.FC<{f: number; k: number}> = ({f, k}) => (
	<g>
		<g opacity={Math.min(1, k * 5)} transform={`translate(0 18) scale(1 ${0.15 + 0.85 * k}) translate(0 -18)`}>
		{[[-22, 20, 41, -3], [-9, 17, 47, 2], [5, 17, 43, -2], [18, 19, 49, 3]].map(([x, y, e, b]) => (
			<path key={x} d={`M${x - 6} ${y} C${x - 5} ${y + 11} ${x + b - 3} ${e - 9} ${x + b} ${e} C${x + b + 1} ${e - 11} ${x + 6} ${y + 10} ${x + 6} ${y} Z`} fill="#181210" />
		))}
		</g>
		<g opacity={k}>
		{[[-7, 47, 0], [21, 49, 13], [-25, 60, 7], [0, 101, 18], [-30, 210, 4], [24, 190, 15], [4, 232, 9]].map(([x, y, o]) => {
			const p = ((f + o) % 24) / 24;
			return <path key={o} d={`M${x} ${y + p * p * 34} q-2.4 4.4 0 6.4 q2.4 -2 0 -6.4 Z`} fill="#d5e8f8" opacity={0.95 * (1 - p)} />;
		})}
		</g>
	</g>
);
const STORM = 'linear-gradient(200deg, rgba(150,165,205,1), rgba(105,115,165,1))';

// ---------- 6.5 kapanış (Bölüm 2 ile aynı) ----------
export const ShotDevam: React.FC<{dur?: number}> = ({dur = fr(SON) - fr(DEVAM)}) => {
	const f = useCurrentFrame();
	const text = 'Devam edecek...';
	const n = Math.floor(range(f, 0, 24) * text.length);
	const fade = 1 - smooth01(range(f, dur - 10, dur));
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

export const B3Sahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const kb = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const fl = Math.min(0.8, flash(t, 0.3) + flash(t, KAM + 0.12) * 0.6);
	const look = smooth01(range(t, BAK + 0.3, BAK + 1.1));
	const wetK = smooth01(range(t, BAK + 0.45, BAK + 1.45));
	const p2 = lerpPose(DOWN, ROPE, look);
	const turn = smooth01(range(t, KAM + 0.1, KAM + 0.55));
	const p4 = lerpPose(ROPE, CAM, turn);
	const dark = smooth01(range(t, KARA, DEVAM - 0.1));
	const shot = [0, BAK, IP, KAM, DEVAM].filter((x) => f >= fr(x)).length - 1;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot === 0 ? (
				<AbsoluteFill>
					<Sohbet f={f} m={[1, 1, 1]} sent={1} keys={1} z={1.02 + 0.06 * range(t, 0, BAK)} />
					<AbsoluteFill style={{background: '#3a4266', mixBlendMode: 'multiply', opacity: 0.4 * smooth01(range(t, 0, 0.8))}} />
					<svg width={W} height={H} style={{position: 'absolute'}}>
						<Drop x={610} y={1230} r={74} t={t - 0.62} />
						<Drop x={300} y={760} r={46} t={t - 1.12} />
						<Drop x={820} y={640} r={56} t={t - 1.3} />
						<Drop x={440} y={1450} r={62} t={t - 1.46} />
						<Drop x={180} y={1130} r={40} t={t - 1.56} />
					</svg>
				</AbsoluteFill>
			) : null}
			{shot === 1 ? (
				<KeremAksam f={f} c={wet(wetK)} pose={p2} expr={look < 0.35 ? SCREEN : UH} blink={kb(BAK + 0.42)} glow={1 - look} push={1.24 + 0.05 * range(t, BAK, IP)} wash={STORM} over={<Rain f={f} k={0.15 + 0.85 * smooth01(range(t, BAK, BAK + 1.4))} />}>
					<Wet f={f} k={wetK} />
				</KeremAksam>
			) : null}
			{shot === 2 ? <Coraplar f={f} lt={t - IP} /> : null}
			{shot === 3 ? (
				<KeremAksam f={f} c={wet(1)} pose={{...p4, head: {...p4.head, roll: (p4.head?.roll ?? 0) + Math.sin(t * 1.4)}}} expr={turn < 0.5 ? {...UH, eyeOpen: 0.95} : FLAT} talk={talkAt([L[1]], 'kerem', f)} blink={kb(KAM + 0.25, KAM + 2.05, lineEnd(L[1]) + 0.2)} toCam={turn} push={1.28 + 0.16 * easeInOut(range(t, KAM, KARA + 0.4))} wash={STORM} over={<Rain f={f} k={1} />}>
					<Wet f={f} k={1} />
				</KeremAksam>
			) : null}
			{fl > 0.01 && shot < 4 ? <AbsoluteFill style={{background: '#e8efff', opacity: fl}} /> : null}
			{shot > 0 && shot < 4 ? <Grade vignette={0.35} /> : null}
			{shot < 4 ? <Subtitle lines={f < fr(KAM) ? [L[0]] : [L[1]]} f={f} bottom={330} /> : null}
			{shot < 4 ? <AbsoluteFill style={{background: '#000', opacity: dark}} /> : null}
			<Sequence from={fr(DEVAM)}>
				<ShotDevam />
			</Sequence>
			<DialogAudio lines={L} />
			{/* gök gürültüsü + yağmur; kayıt 9,4 sn'de bittiği için düz yağmur kısmı iki kez üst üste geçirilir */}
			<Bed dir={DIR} src="s6-yagmur.mp3" from={0} to={3.4} skip={0.56} v={0.2} fin={0.02} fout={1.4} />
			<Bed dir={DIR} src="s6-yagmur.mp3" from={1.3} to={6.7} skip={4.5} v={0.9} fin={1.4} fout={0.8} />
			<Bed dir={DIR} src="s6-yagmur.mp3" from={5.9} to={DEVAM + 0.9} skip={4.5} v={0.9} fin={0.8} fout={1.3} />
		</AbsoluteFill>
	);
};

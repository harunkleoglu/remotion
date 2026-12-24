// Ev Genci Kerem · Bölüm 4 · Sahne 1 "Üç şeker".
// 1.1 yakın: bardağa üç şeker düşer, üçüncüde çay taşar · 1.2 Kerem: "Üç şeker mi? Maaşın mı var?" · 1.3 Emre: "Hayatta bir şey tatlı olsun kanka."
// 1.4 ikili: "Evdekiler biliyor mu işsiz olduğunu?" · 1.5 Emre itiraf eder · 1.6 park bankı · 1.7 "Zor olmuyor mu?" · 1.8 "Akşam eve çok yorgun geliyorum."
// 1.9 Kerem kameraya bakar · 1.10 logo kartı (Bölüm 4)
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {CharacterSpec, Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, REST} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Balcony, Person, PUZZLED} from './b3common';
import {EMRE} from './b3cast';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, Layer, range, smooth01, Steam, W} from './props';
import {DEADPAN, TitleCard} from './Sahne2';

export const B4S1_LINES: Line[] = [
	{who: 'kerem', ep: 4, from: 0.06, to: 2.14, at: 2.75, text: 'Üç şeker mi? Maaşın mı var?'},
	{who: 'emre', ep: 4, from: 0.06, to: 2.04, at: 5.45, text: 'Hayatta bir şey tatlı olsun kanka.'},
	{who: 'kerem', ep: 4, from: 3.42, to: 5.22, at: 8.75, text: 'Evdekiler biliyor mu işsiz olduğunu?'},
	{who: 'emre', ep: 4, from: 3.14, to: 6.04, at: 11.25, text: 'Yok. Her sabah “işe gidiyorum” diyorum.'},
	{who: 'emre', ep: 4, from: 6.1, to: 7.1, at: 14.45, text: 'Parkta oturuyorum.'},
	{who: 'kerem', ep: 4, from: 6.28, to: 7.14, at: 16.75, text: 'Zor olmuyor mu?'},
	{who: 'emre', ep: 4, from: 8.12, to: 10.02, at: 18.8, text: 'Akşam eve çok yorgun geliyorum.'},
];
const L = B4S1_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B4S1 = {seker: 0, kerem1: fr(2.35), emre1: fr(5.2), ikili: fr(7.95), emre2: fr(10.95), park: fr(14.3), kerem2: fr(16.35), emre3: fr(17.95), bakis: fr(21.0), kart: fr(22.5), son: fr(24.8)};
export const B4SAHNE1_FRAMES = B4S1.son;
export const PLOP = [0.4, 1.0, 1.65]; // şekerlerin çaya değdiği anlar

export const TEA_R: Pose = {id: 'b-cay-r', name: 'Sağ elde çay', r: {h: [-0.2, 0.52, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}, l: REST};
export const TEA_L: Pose = {id: 'b-cay-l', name: 'Sol elde çay', r: REST, l: {h: [-0.2, 0.52, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}};
export const SIP_L: Pose = {...TEA_L, id: 'b-yudum', head: {pitch: -3}, l: {at: 'chin', h: [-4, 24, 45], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: 14}};

/** iki arkadaşın balkonu: tekli ve ikili çekimlerin ortak kurgusu */
export const Tekli: React.FC<{c: CharacterSpec; f: number; pose: Pose; expr: Expression; view: number; talk?: number; blink?: number; x?: number; y?: number; s?: number; push?: number}> = ({c, f, pose, expr, view, talk = 0, blink = 0, x = 540, y = 570, s = 3.35, push = 1}) => (
	<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
		<AbsoluteFill style={{transform: `translateX(${view > 0 ? 40 : -40}px) scale(1.12)`}}><Balcony f={f} blur={5} /></AbsoluteFill>
		<Person c={c} pose={pose} expr={expr} talk={talk} blink={blink} view={view} shadow={false} x={x} y={y + Math.sin(f / 24) * 3} s={s} />
	</AbsoluteFill>
);
export const Masa: React.FC<{y?: number}> = ({y = 1500}) => (
	<Layer>
		<path d={`M330 ${y + 40} L296 ${H} M750 ${y + 40} L784 ${H}`} stroke="#d8d0be" strokeWidth={22} />
		<rect x={250} y={y} width={580} height={34} rx={10} fill="#efe9dc" /><rect x={250} y={y + 30} width={580} height={12} fill="#b9ae98" />
		<g transform={`translate(540 ${y})`}><path d="M-76 -70 H76 L60 0 H-60 Z" fill="#e8f1f4" stroke="#b8c9cf" strokeWidth={4} />{[[-44, -72, 10], [-8, -84, -8], [32, -74, 14], [-22, -108, 5], [14, -112, -12]].map(([x, b, r], i) => <rect key={i} x={x - 18} y={b - 16} width={36} height={34} rx={4} fill="#fff" stroke="#d5d9da" strokeWidth={3} transform={`rotate(${r} ${x} ${b})`} />)}</g>
	</Layer>
);

// ---------- 1.1 ----------
const hw = (y: number) => 150 + 62 * Math.cos(((y + 40) / 700) * Math.PI * 2) + 12 * (y < 0 ? 0 : 0); // ince belli yarı genişlik (y: 0 ağız … 640 dip)
const glassPath = (y0: number, y1: number, inset = 0) => {
	const ys = Array.from({length: 33}, (_, i) => y0 + ((y1 - y0) * i) / 32);
	return 'M' + ys.map((y) => `${540 - hw(y) + inset} ${640 + y}`).join(' L') + ' L' + ys.reverse().map((y) => `${540 + hw(y) - inset} ${640 + y}`).join(' L') + ' Z';
};
const Seker: React.FC<{t: number}> = ({t}) => {
	const n = PLOP.filter((p) => t >= p).length;
	const last = n ? t - PLOP[n - 1] : 9;
	const surf = 118 - PLOP.reduce((a, p) => a + 34 * easeOut(range(t, p, p + 0.12)), 0) + (last < 0.8 ? Math.sin(last * 30) * 9 * Math.exp(-last * 5) : 0);
	const w = hw(surf) - 14;
	const over = range(t, PLOP[2] + 0.02, PLOP[2] + 0.65);
	return (
		<AbsoluteFill style={{transform: `scale(${1.02 + 0.07 * easeInOut(range(t, 0, 2.4))})`, transformOrigin: '540px 900px'}}>
			<AbsoluteFill style={{transform: 'translateY(-260px) scale(1.6)'}}><Balcony f={t * 30} blur={9} /></AbsoluteFill>
			<Layer>
				<defs>
					<linearGradient id="s1-tea" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a2a0c" /><stop offset="0.35" stopColor="#c4541c" /><stop offset="0.6" stopColor="#a53f12" /><stop offset="1" stopColor="#6b2209" /></linearGradient>
					<linearGradient id="s1-tbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4eee1" /><stop offset="1" stopColor="#cfc4ae" /></linearGradient>
				</defs>
				<rect x={-80} y={1230} width={W + 160} height={760} fill="url(#s1-tbl)" />
				<ellipse cx={560} cy={1350} rx={420} ry={78} fill="#000" opacity={0.16} />
				<ellipse cx={540} cy={1318} rx={372} ry={76} fill="#fff" stroke="#c94f4f" strokeWidth={9} /><ellipse cx={540} cy={1308} rx={210} ry={38} fill="#e4e8ea" />
				<path d="M770 1330 L960 1262" stroke="#a9afb3" strokeWidth={17} strokeLinecap="round" /><ellipse cx={742} cy={1338} rx={52} ry={24} fill="#c3c9cc" stroke="#92999d" strokeWidth={4} transform="rotate(-18 742 1338)" />
				{/* taşan çay */}
				{over > 0 ? <ellipse cx={540} cy={1310} rx={215 * easeOut(over)} ry={34 * easeOut(over)} fill="#b5481a" opacity={0.75} /> : null}
				<path d={glassPath(0, 660)} fill="#e9f5f8" opacity={0.3} />
				<path d={glassPath(surf, 632, 14)} fill="url(#s1-tea)" opacity={0.93} />
				{/* dipte eriyen şekerler */}
				{PLOP.map((p, i) => {
					const u = t - p;
					if (u < 0) {
						const yy = surf - 40 - 5200 * u * u * 0.5;
						return u > -0.7 ? <g key={i} transform={`translate(${540 + [-22, 26, 0][i]} ${640 + yy}) rotate(${u * [260, -320, 220][i]})`}><rect x={-37} y={-37} width={74} height={74} rx={8} fill="#fff" stroke="#d3d8da" strokeWidth={4} /><path d="M-37 14 H37 V29 Q37 37 29 37 H-29 Q-37 37 -37 29 Z" fill="#dfe5e8" /></g> : null;
					}
					const sink = easeOut(range(u, 0, 0.55));
					const k = 1 - 0.3 * range(u, 0.4, 1.8);
					const by = 640 + surf + 40 + (590 - [0, 6, 78][i] - surf - 40) * sink;
					return <g key={i} transform={`translate(${540 + [-52, 50, 0][i] * (0.4 + 0.6 * sink)} ${by}) rotate(${[12, -9, 24][i] * sink}) scale(${k})`} opacity={0.85}><rect x={-36} y={-36} width={72} height={72} rx={12} fill="#f1c9a4" /></g>;
				})}
				{Array.from({length: 9}, (_, i) => { const u = (t * 0.9 + i * 0.137) % 1; return n ? <circle key={i} cx={540 + Math.sin(i * 2.4) * 58} cy={640 + 600 - u * (600 - surf - 20)} r={4 + (i % 3) * 2} fill="#ffd9b0" opacity={0.5 * (1 - u)} /> : null; })}
				<ellipse cx={540} cy={640 + surf} rx={w} ry={25} fill="#cf6426" /><ellipse cx={540} cy={640 + surf} rx={w * Math.min(1, last * 2.4)} ry={25 * Math.min(1, last * 2.4)} fill="none" stroke="#ffbd86" strokeWidth={5} opacity={Math.max(0, 1 - last * 1.8)} />
				{/* sıçrama */}
				{n && last < 0.42 ? Array.from({length: 7 + n * 2}, (_, i) => { const a = -Math.PI / 2 + (i / (6 + n * 2) - 0.5) * 1.9; const v = 560 + (i % 3) * 190 + n * 90; return <circle key={i} cx={540 + Math.cos(a) * v * last * 0.75} cy={640 + surf + Math.sin(a) * v * last + 1700 * last * last} r={(11 - (i % 3) * 2) * (1 - last * 1.2)} fill="#c4541c" />; }) : null}
				{/* taşma: camdan süzülen damlalar */}
				{over > 0 ? [-1, 1].map((k) => { const m = 640 * easeInOut(over); const ys = Array.from({length: 20}, (_, i) => (m * i) / 19); return <path key={k} d={'M' + ys.map((y) => `${540 + k * (hw(y) + 3)} ${640 + y}`).join(' L')} stroke="#b5481a" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />; }) : null}
				<path d={glassPath(0, 660)} fill="none" stroke="#fff" strokeWidth={8} opacity={0.75} /><ellipse cx={540} cy={640} rx={hw(0)} ry={30} fill="none" stroke="#fff" strokeWidth={8} opacity={0.9} />
				<path d={'M' + Array.from({length: 20}, (_, i) => `${540 - hw(60 + i * 24) + 40} ${700 + i * 24}`).join(' L')} stroke="#fff" strokeWidth={13} strokeLinecap="round" fill="none" opacity={0.42} />
				<g opacity={0.7}><Steam x={540} y={600} f={t * 30} s={2.2} /></g>
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 1.6 ----------
const SIT: Pose = {...POSES.oturma, id: 'e-bank', name: 'Bankta oturur', prop: undefined, view: 0, lean: 2, r: {at: 'knee', h: [4, -34, 10], pole: [1, 0.3, -0.6], hand: 'relaxed', dir: [-0.6, 0.3, 0.7]}, l: {at: 'knee', h: [4, -34, 10], pole: [1, 0.3, -0.6], hand: 'relaxed', dir: [-0.6, 0.3, 0.7]}};
const Guvercin: React.FC<{x: number; y: number; s?: number; look?: number; flip?: boolean}> = ({x, y, s = 1, look = 0, flip}) => (
	<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
		<path d="M-12 -4 V22 M14 -4 V22 M-24 24 H-2 M2 24 H26" stroke="#d2685a" strokeWidth={6} strokeLinecap="round" />
		<path d="M-92 -16 Q-50 -76 14 -78 Q60 -76 58 -40 Q52 2 6 4 Q-40 6 -92 -16 Z" fill="#8b95a3" /><path d="M-86 -18 Q-36 -58 12 -48 Q8 -10 -34 -6 Z" fill="#6c7685" /><path d="M-52 -22 L-6 -16 M-40 -34 L4 -28" stroke="#474f5c" strokeWidth={6} />
		<g transform={`translate(${36 + look * 10} ${-70 - Math.abs(look) * 4})`}><path d="M-24 26 Q-26 -30 4 -34 Q30 -32 24 26 Z" fill="#5f8f86" /><circle cx={4} cy={-32} r={24} fill="#6f7a8a" /><circle cx={12} cy={-36} r={6.5} fill="#f08a3c" /><circle cx={13} cy={-36} r={3} fill="#1b1b1b" /><path d="M26 -34 L46 -26 L26 -22 Z" fill="#4a4a4a" /></g>
	</g>
);
const Park: React.FC<{f: number; t: number}> = ({f, t}) => {
	const lt = t - B4S1.park / 30;
	const turn = smooth01(range(lt, 1.25, 1.45));
	return (
		<AbsoluteFill style={{transform: `scale(${1.0 + 0.05 * easeInOut(range(lt, 0, 2.05))})`, transformOrigin: '540px 900px'}}>
			<Layer blur={3}>
				<defs><linearGradient id="s1-psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fb9c8" /><stop offset="1" stopColor="#dfe5df" /></linearGradient></defs>
				<rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#s1-psky)" />
				{[[60, 620, 230], [330, 560, 200], [760, 590, 220], [1040, 640, 240]].map(([x, y, r], i) => <g key={i}><rect x={x - 20} y={y} width={40} height={720} fill="#6d5a48" />{[[0, 0, 1], [-0.6, 0.35, 0.7], [0.6, 0.3, 0.72], [0.1, -0.5, 0.7]].map(([a, b, k], j) => <circle key={j} cx={x + a * r + Math.sin(f / 30 + i + j) * 4} cy={y + b * r} r={r * k} fill={['#7d9a68', '#6f8c5d', '#89a572'][(i + j) % 3]} />)}</g>)}
				<rect x={-60} y={1240} width={W + 120} height={800} fill="#93aa77" /><path d={`M-60 1560 Q540 1470 1140 1560 V${H + 60} H-60 Z`} fill="#cbbfa6" />
			</Layer>
			<Layer>
				<ellipse cx={540} cy={1862} rx={480} ry={44} fill="#000" opacity={0.2} />
				{[1200, 1282, 1364].map((y) => <rect key={y} x={90} y={y} width={900} height={62} rx={10} fill="#96653d" stroke="#6e4728" strokeWidth={4} />)}
				<path d="M160 1180 V1830 M920 1180 V1830" stroke="#33383d" strokeWidth={24} />
				{/* oturma yeri: diz hizasında, üstten az görünen tahtalar */}
				{[0, 1, 2].map((i) => <path key={i} d={`M${112 - i * 16} ${1482 + i * 25} H${968 + i * 16} L${976 + i * 16} ${1503 + i * 25} H${104 - i * 16} Z`} fill={['#8d5e39', '#9c6a42', '#ab764a'][i]} stroke="#6e4728" strokeWidth={3} />)}
				<rect x={70} y={1555} width={940} height={36} rx={8} fill="#93613b" stroke="#6e4728" strokeWidth={4} />
				<path d="M128 1590 V1866 M952 1590 V1866" stroke="#43494f" strokeWidth={30} strokeLinecap="round" />
			</Layer>
			<Person c={EMRE} pose={{...SIT, head: {pitch: 2, yaw: 24 * turn}}} expr={{...EXPRESSIONS[0], eyeOpen: 0.86, look: [turn * 2, 0.4 * turn]}} blink={lt > 0.7 && lt < 0.83 ? 1 : 0} shadow={false} x={500} y={560} s={1.75} />
			<Layer>
				<Guvercin x={870} y={1492} s={1.25} flip look={Math.sin(f / 5) > 0.3 ? 0.9 : 0} />
				<Guvercin x={250} y={1800} s={1.05} look={Math.sin(f / 4 + 1) > 0 ? 1 : -0.4} />
			</Layer>
		</AbsoluteFill>
	);
};

export const UP3: Expression = {...PUZZLED, name: 'Üç mü', eyeOpen: 1.12, look: [2, 0.6], brows: [-7, -3, 1.6, 0]};
export const SOFT: Expression = {...EXPRESSIONS[1], name: 'Buruk', eyeOpen: 0.86, look: [-1.6, 0], brows: [-1, -1, 0.6, -2]};
export const SHY: Expression = {...EXPRESSIONS[0], name: 'Mahcup', eyeOpen: 0.8, look: [-0.6, 1.8], brows: [-1, -1, 0, -3.5]};
export const CARE: Expression = {...EXPRESSIONS[0], name: 'Merak', eyeOpen: 1.04, look: [2, 0.2], brows: [-4, -4, 0.8, -3]};

export const B4Sahne1: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const at = (k: keyof typeof B4S1) => B4S1[k] / 30;
	const shot = (a: keyof typeof B4S1, b: keyof typeof B4S1) => f >= B4S1[a] && f < B4S1[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const kt = talkAt(L, 'kerem', f);
	const et = talkAt(L, 'emre', f);
	const push = (a: keyof typeof B4S1, b: keyof typeof B4S1, z = 0.05) => 1 + z * easeInOut(range(t, at(a), at(b)));
	const sway = Math.sin(t * 1.7);
	// 1.2: bardaktan yüze
	const up = smooth01(range(t, at('kerem1') + 0.12, at('kerem1') + 0.42));
	const maas = smooth01(range(t, L[0].at + 1.15, L[0].at + 1.35));
	// 1.3: söyler, sonra büyük bir yudum
	const sip = smooth01(range(t, lineEnd(L[1]) - 0.05, lineEnd(L[1]) + 0.3));
	// 1.4: Emre bardağı indirir, donar
	const freeze = smooth01(range(t, L[2].at + 1.35, L[2].at + 1.6));
	const down = smooth01(range(t, at('ikili'), at('ikili') + 0.55));
	const away = smooth01(range(t, at('emre3') + 0.15, at('emre3') + 0.5)) * (1 - smooth01(range(t, L[6].at + 1.0, L[6].at + 1.35)));
	const cam = smooth01(range(t, at('bakis') + 0.4, at('bakis') + 0.68));
	const kPose = (h: Pose['head'], lift = 0.2): Pose => ({...TEA_R, head: h, r: {...TEA_R.r, h: [-0.2, 0.52 - lift - 0.012 * sway, 0.6]}});
	const ePose = (h: Pose['head'], lift = 0.2): Pose => ({...TEA_L, head: h, l: {...TEA_L.l, h: [-0.2, 0.52 - lift + 0.012 * sway, 0.6]}});
	return (
		<AbsoluteFill style={{background: f < B4S1.kart ? '#000' : '#f1ead9'}}>
			{shot('seker', 'kerem1') ? <Seker t={t} /> : null}
			{shot('kerem1', 'emre1') ? <Tekli c={KEREM_EV} f={f} view={16} push={push('kerem1', 'emre1')} talk={kt} blink={bl(at('kerem1') + 0.18, L[0].at + 1.1)} pose={kPose({yaw: 14, pitch: 17 - 13 * up, roll: 2 + 4 * maas})} expr={up < 0.5 ? {...UP3, look: [2, 2]} : {...UP3, brows: [-7 - 2 * maas, -3, 1.6, 0]}} /> : null}
			{shot('emre1', 'ikili') ? <Tekli c={EMRE} f={f} view={-14} push={push('emre1', 'ikili', 0.04)} talk={et} blink={bl(5.9, lineEnd(L[1]) + 0.25)} pose={lerpPose(ePose({yaw: -8, pitch: 3 + 2 * sway, roll: -2}), SIP_L, sip)} expr={sip > 0.6 ? {...SOFT, eyeOpen: 0.5} : SOFT} /> : null}
			{shot('ikili', 'emre2') ? (
				<AbsoluteFill style={{transform: `scale(${push('ikili', 'emre2', 0.04)})`, transformOrigin: '540px 900px'}}>
					<Balcony f={f} blur={3} />
					<Person c={KEREM_EV} pose={kPose({yaw: 24, pitch: 5 + 2 * sway}, 0.04)} expr={CARE} talk={kt} blink={bl(8.4, 10.2)} view={16} shadow={false} x={262} y={660 + Math.sin(f / 24) * 3} s={2.2} />
					<Person c={EMRE} pose={lerpPose(SIP_L, ePose({yaw: -10 - 8 * freeze, pitch: 9 - 7 * freeze}, 0.04), down)} expr={freeze > 0.5 ? {...SHY, eyeOpen: 1.12, look: [-2, 0], brows: [-4, -4, 0, -2]} : {...EXPRESSIONS[1], look: [0, 1.6]}} blink={bl(8.75, 10.55)} view={-16} shadow={false} x={820} y={670 + Math.sin(f / 26 + 2) * 3} s={2.2} />
					<Masa />
				</AbsoluteFill>
			) : null}
			{shot('emre2', 'park') ? <Tekli c={EMRE} f={f} view={-12} push={push('emre2', 'park')} talk={et} blink={bl(11.95, 13.3)} pose={ePose({yaw: -6 + 6 * smooth01(range(t, 11.9, 12.2)), pitch: 9 - 4 * smooth01(range(t, 11.9, 12.2)) + 2 * sway, roll: 2})} expr={SHY} /> : null}
			{shot('park', 'kerem2') ? <Park f={f} t={t} /> : null}
			{shot('kerem2', 'emre3') ? <Tekli c={KEREM_EV} f={f} view={16} push={push('kerem2', 'emre3', 0.03)} talk={kt} blink={bl(16.6)} pose={kPose({yaw: 14, pitch: 3 + 3 * Math.sin(range(t, L[5].at, lineEnd(L[5])) * Math.PI), roll: 3})} expr={CARE} /> : null}
			{shot('emre3', 'bakis') ? <Tekli c={EMRE} f={f} view={-12} push={push('emre3', 'bakis', 0.06)} talk={et} blink={bl(18.5, 20.35)} pose={ePose({yaw: -8 + 26 * away, pitch: 4 + 5 * away, roll: -3 * (1 - away)})} expr={away > 0.5 ? {...SHY, look: [1.6, 1]} : {...SHY, eyeOpen: 0.84, look: [-1.6, 0]}} /> : null}
			{f >= B4S1.bakis && f < B4S1.kart + 16 ? <Tekli c={KEREM_EV} f={f} view={16 - 12 * cam} push={push('bakis', 'kart', 0.06)} blink={bl(at('bakis') + 0.46, at('bakis') + 1.1)} pose={kPose({yaw: 14 - 16 * cam, pitch: 4 - 2 * cam, roll: 2 * cam})} expr={cam < 0.5 ? CARE : {...DEADPAN, look: [0, 0]}} /> : null}
			{f < B4S1.kart + 16 ? <Grade vignette={0.35} /> : null}
			<Sequence from={B4S1.kart}><TitleCard ep={4} title="Tanıdık Bir Abi" /></Sequence>
			{f < B4S1.kart ? <Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B4S1)} /> : null}
			<DialogAudio lines={L} />
			{PLOP.map((p, i) => <Bed key={i} dir="ev-genci-4/sfx" src="seker.mp3" from={p - 0.03} to={p + 0.57} v={0.6 + 0.12 * i} fin={0.01} fout={0.1} />)}
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={0} to={at('ikili') + 0.05} v={0.4} fin={0.2} fout={0.15} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={at('ikili') - 0.1} to={at('park')} skip={0.6} v={0.4} fin={0.15} fout={0.08} />
			<Bed dir="ev-genci-4/sfx" src="park.mp3" from={at('park')} to={at('kerem2')} v={0.5} fin={0.06} fout={0.08} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={at('kerem2')} to={at('kart') + 0.3} skip={1.2} v={0.4} fin={0.08} fout={0.3} />
			<Bed dir="ev-genci-3/sfx" src="kart-imza.mp3" from={at('kart')} to={at('son')} v={0.8} />
		</AbsoluteFill>
	);
};

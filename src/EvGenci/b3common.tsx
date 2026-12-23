// Bölüm 3 ortak parçaları: iş·ağ arayüzü, balkon seti, dört paylaşımın görüntüleri.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Character, CharacterProps} from '../Cast/Character';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {lerpPose, Pose, REST} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {EMRE, GIRISIMCI, GURU, YONETICI} from './b3cast';
import {H, Layer, smooth01, W} from './props';

export const AG = '#7a3f8f'; // iş·ağ rengi (mor): iş·ara'nın mavisinden ve gerçek uygulamalardan ayrı
const INK = '#241b2b';

/** Karakter + aynı koordinatta üstüne çizilenler (kravat, çorap, yaka kartı…) */
export const Person: React.FC<CharacterProps & {x: number; y: number; s: number; rot?: number; blur?: number; under?: React.ReactNode; children?: React.ReactNode}> = ({x, y, s, rot = 0, blur, under, children, ...p}) => (
	<Layer blur={blur}>
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{under}
			<Character {...p} />
			{children}
		</g>
	</Layer>
);

/** gömlek yakası: boynun iki yanında katlanan uçlar */
export const Collar: React.FC<{c?: string; sh?: string}> = ({c = '#f7f5f0', sh = '#cfcabf'}) => (
	<g stroke={sh} strokeWidth={0.8} strokeLinejoin="round">
		<path d="M-22 111 C-20 117 -10 122 0 125 L-9 140 C-17 134 -24 126 -25 117 Z" fill={c} />
		<path d="M22 111 C20 117 10 122 0 125 L9 140 C17 134 24 126 25 117 Z" fill={c} />
	</g>
);
export const Tie: React.FC<{c: string; sh: string}> = ({c, sh}) => (
	<g>
		<path d="M-7 121 L7 121 L4.5 133 L-4.5 133 Z" fill={sh} />
		<path d="M-4.5 133 L4.5 133 L9 196 L0 208 L-9 196 Z" fill={c} />
		<path d="M1 133 L4.5 133 L9 196 L0 208 Z" fill={sh} opacity={0.55} />
		<Collar />
	</g>
);

// ---------- iş·ağ ----------
/** Gönderi çerçevesi: üstte uygulama çubuğu ve kişi, altta "ilham" sayacı. count: gösterilen sayı */
export const Post: React.FC<{name: string; title: string; ini: string; col: string; count?: number; countA?: number; sticker?: string; children: React.ReactNode}> = ({name, title, ini, col, count = 0, countA = 1, sticker, children}) => (
	<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
		{children}
		<AbsoluteFill style={{background: 'linear-gradient(rgba(15,8,20,.72) 0, rgba(15,8,20,0) 25%, rgba(0,0,0,0) 62%, rgba(10,5,14,.42) 92%)'}} />
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
			<rect x={60} y={170} width={132} height={58} rx={29} fill={AG} />
			<text x={126} y={210} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff">iş·ağ</text>
			<circle cx={110} cy={310} r={50} fill={col} stroke="#fff" strokeWidth={5} />
			<text x={110} y={325} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff">{ini}</text>
			<text x={184} y={302} fontSize={44} fontWeight={800} fill="#fff">{name}</text>
			<text x={184} y={346} fontSize={30} fontWeight={500} fill="#fff" opacity={0.85}>{title}</text>
			{count > 0 ? (
				<g opacity={countA} transform={`translate(0 ${(1 - countA) * 24})`}>
					<rect x={60} y={400} width={690} height={76} rx={38} fill="#fff" opacity={0.95} />
					<Bulb x={104} y={438} s={0.8} />
					<text x={140} y={450} fontSize={34} fontWeight={700} fill={INK}>{count.toLocaleString('tr-TR')} kişi bunu ilham verici buldu</text>
				</g>
			) : null}
			{sticker ? (
				<g transform="translate(540 1384) rotate(-3)">
					<rect x={-330} y={-82} width={660} height={164} rx={30} fill={AG} />
					<rect x={-318} y={-70} width={636} height={140} rx={22} fill="none" stroke="#ffd968" strokeWidth={4} />
					<text textAnchor="middle" y={22} fontSize={64} fontWeight={800} fill="#fff">{sticker}</text>
				</g>
			) : null}
		</svg>
	</AbsoluteFill>
);
/** "İlham verici" simgesi: ampul */
export const Bulb: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={30} fill={AG} />
		<path d="M-12 -4 A12 12 0 1 1 12 -4 C12 3 7 5 6 11 L-6 11 C-7 5 -12 3 -12 -4 Z" fill="#ffd968" />
		<path d="M-6 14 H6 M-4 18.5 H4" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
	</g>
);

// ---------- ifadeler ----------
export const PROUD: Expression = {name: 'Örnek gülüş', eyeOpen: 0.92, look: [0, 0], brows: [-3, -3, 1.2, 0.4], mouth: 'smile'};
export const SOB: Expression = {name: 'Üzgün ama bakımlı', eyeOpen: 0.72, look: [0, 0.2], brows: [-1, -1, 0, -4.5], mouth: 'neutral'};
export const FROZEN: Expression = {name: 'Donuyor', eyeOpen: 1.35, look: [0, 0], brows: [-5, -5, 0.5, -4], mouth: 'side'};
export const PUZZLED: Expression = {name: 'Ne diyor bu', eyeOpen: 0.95, look: [-0.7, 1.5], brows: [-6, -1, 1.2, -0.5], mouth: 'side'};

// ---------- 1 · merdivenden düşen girişimci ----------
const LIE: Pose = {id: 'g-yatar', name: 'Yan yatar', head: {roll: 9}, r: {at: 'chin', h: [47, 12, 2], pole: [1, 0.6, 0.1], hand: 'fist', dir: [-0.35, -1, 0]}, l: {h: [0.02, 0.72, 0.42], pole: [0.8, 0.4, -0.5], hand: 'relaxed', dir: [-0.6, 0.7, 0.3]}, legR: {out: 0.02}, legL: {out: 0.1, fwd: 0.1}};
/** yuvarlanırken savrulan kollar ve yüz */
const FLAIL = (t: number): Pose => ({id: 'g-savrul', name: 'Savrulur', head: {roll: Math.sin(t * 26) * 14}, r: {h: [0.62, -0.25 + 0.4 * Math.sin(t * 21), 0.25], pole: [1, 0.4, -0.3], hand: 'open'}, l: {h: [0.7, 0.1 + 0.45 * Math.cos(t * 19), 0.25], pole: [1, 0.4, -0.3], hand: 'open'}, legR: {out: 0.22, lift: 0.1}, legL: {out: 0.16, fwd: 0.2, lift: 0.16}});
const FALLING: Expression = {name: 'Düşüyor', eyeOpen: 1.4, look: [0, -0.6], brows: [-7, -7, 2.5, -1.5], mouth: 'o'};
const SHOW: Pose = {...LIE, id: 'g-anlatir', name: 'Elini açar', l: {h: [0.34, 0.42, 0.55], pole: [0.8, 0.5, -0.4], hand: 'open', dir: [0.5, -0.5, 0.6], flip: true}};
/** t: sahne saniyesi (yere çarpma: land) · show: serbest elin "anlatma" jesti 0…1 */
export const VideoDusus: React.FC<{f: number; talk?: number; blink?: number; push?: number; t?: number; land?: number; show?: number; wink?: number}> = ({f, talk = 0, blink = 0, push = 1, t = 99, land = 0.6, show = 0, wink = 0}) => {
	const S = 2.35;
	const q = Math.min(1, (t + 0.02) / (land + 0.02)); // 0…1 yuvarlanma
	const after = t - land;
	const pose01 = smooth01((after - 0.12) / 0.3);
	const rot = -90 + 332 * (1 - q) ** 1.1 + (after > 0 ? Math.exp(-after * 11) * Math.sin(after * 34) * 7 : 0);
	// gövde ortası: basamaklarda seke seke iner
	const hop = q < 1 ? Math.abs(Math.sin(q * Math.PI * 2)) * 110 * (1 - q * 0.5) : Math.abs(Math.sin(after * 15)) * 34 * Math.exp(-after * 9);
	const cx = 925 + 170 * (1 - q);
	const cy = 1130 - 720 * (1 - q) - hop;
	const a = (rot * Math.PI) / 180;
	const R = 330 * S;
	const shake = after > 0 && after < 0.4 ? Math.sin(after * 90) * 20 * (1 - after / 0.4) ** 2 : 0;
	return (
	<AbsoluteFill style={{transform: `translateY(${shake}px) scale(${push})`, transformOrigin: '380px 1080px'}}>
		<Layer>
			<defs>
				<linearGradient id="b3w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e6dfd3" /><stop offset="1" stopColor="#b5ab9b" /></linearGradient>
				<linearGradient id="b3fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a59a8a" /><stop offset="1" stopColor="#6e6458" /></linearGradient>
			</defs>
			<rect y={-60} width={W} height={H} fill="url(#b3w)" />
			<rect x={70} y={520} width={330} height={430} fill="#cfe2ee" stroke="#f7f4ee" strokeWidth={18} />
			<path d="M235 520 V950 M70 735 H400" stroke="#f7f4ee" strokeWidth={10} />
			<path d="M110 1000 L520 1000 L760 1240 L230 1240 Z" fill="#fff" opacity={0.16} />
			{Array.from({length: 13}, (_, i) => {
				const y = 1240 - i * 98;
				const x = 470 + i * 82;
				return (
					<g key={i}>
						<rect x={x} y={y - 98} width={900} height={98} fill={i % 2 ? '#d8cebd' : '#d1c6b4'} />
						<rect x={x - 14} y={y - 112} width={900} height={20} fill="#8a6547" />
						<rect x={x - 14} y={y - 94} width={900} height={8} fill="#000" opacity={0.16} />
					</g>
				);
			})}
			<path d="M430 1010 L1180 112" stroke="#6b4a32" strokeWidth={26} strokeLinecap="round" />
			{Array.from({length: 7}, (_, i) => <path key={i} d={`M${480 + i * 90} ${950 - i * 108} v${190}`} stroke="#4c4843" strokeWidth={9} />)}
			<rect y={1240} width={W} height={H - 1140} fill="url(#b3fl)" />
			{[1330, 1460, 1650].map((y) => <path key={y} d={`M0 ${y} H${W}`} stroke="#5e554a" strokeWidth={4} opacity={0.5} />)}
			<ellipse cx={600 + 260 * (1 - q)} cy={1372} rx={620} ry={46} fill="#000" opacity={0.3 * q * q} />
		</Layer>
		<Person c={GIRISIMCI} pose={after < 0.12 ? FLAIL(t) : lerpPose(FLAIL(land), lerpPose({...LIE, head: {roll: 9 + Math.sin(f / 24) * 1.5}}, SHOW, show), pose01)} expr={after < 0.2 ? FALLING : PROUD} talk={talk} blink={after > 0.16 && after < 0.28 ? 1 : blink} wink={wink > 0 ? {l: wink} : undefined} view={0} shadow={false} x={cx + R * Math.sin(a)} y={cy - R * Math.cos(a) + (after > 0.4 ? Math.sin(f / 20) * 1.5 : 0)} s={S} rot={rot}>
			<Tie c="#c43d3d" sh="#8f2626" />
		</Person>
		<Layer>
			{/* çarpma tozu */}
			{after > 0 && after < 0.7 ? [-1, -0.6, 0.5, 0.9].map((d, i) => <circle key={i} cx={560 + d * (300 + after * 420)} cy={1370 - after * 90 - (i % 2) * 24} r={34 + after * 90} fill="#e9e0d0" opacity={0.6 * (1 - after / 0.7)} />) : null}
			{/* kâğıtlar: havada savrulur, süzülerek yere konar */}
			{([[130, 1500, -18, 1.6], [420, 1540, 9, 2.1], [760, 1480, 24, 1.35], [905, 1590, -9, 2.7]] as const).map(([x, y, r, end], i) => {
				const p = Math.min(1, Math.max(0, t / end));
				const sway = Math.sin(t * 4.2 + i * 1.9) * (1 - p);
				const yy = 380 + i * 60 + (y - 380 - i * 60) * p ** 1.35 - (p < 0.2 ? Math.sin(p * 5 * Math.PI) * 60 : 0);
				return (
					<g key={i} transform={`translate(${x + sway * 150 + (1 - p) * 150} ${yy}) rotate(${r + sway * 55}) skewX(${-20 * p}) scale(1 ${1 + 0.35 * (1 - p) * Math.cos(t * 6 + i)})`}>
						<rect width={150} height={84} fill="#f8f6f1" />
						<path d="M18 22 H128 M18 40 H110 M18 58 H122" stroke="#a9a59c" strokeWidth={5} />
					</g>
				);
			})}
		</Layer>
	</AbsoluteFill>
	);
};

// ---------- 2 · arabada ağlayan yönetici ----------
const WIPE: Pose = {id: 'y-siler', name: 'Gözyaşı siler', head: {roll: -5, pitch: 5}, r: REST, l: {at: 'chin', h: [50, 14, 30], pole: [1, 0.7, 0], hand: 'point', dir: [-0.5, -1, 0.05]}};
export const VideoAraba: React.FC<{f: number; talk?: number; blink?: number; tear?: number; expr?: Expression; push?: number}> = ({f, talk = 0, blink = 0, tear = 0.4, expr = SOB, push = 1}) => (
	<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
		<Layer blur={5}>
			<rect width={W} height={H} fill="#8fb0c4" />
			{Array.from({length: 9}, (_, i) => <rect key={i} x={((i * 170 - f * 1.2) % 1500) - 160} y={420 + random(`b${i}`) * 180} width={130} height={600} fill={['#7d97a8', '#a7bcc8', '#6b8495'][i % 3]} />)}
		</Layer>
		<Layer>
			{/* tavan, direkler, koltuk */}
			<path d={`M0 0 H${W} V430 C760 360 320 360 0 430 Z`} fill="#c9c0b2" />
			<path d="M0 380 L120 400 L30 1250 L0 1250 Z M1080 380 L960 400 L1050 1250 L1080 1250 Z" fill="#aaa091" />
			<path d={`M0 1130 C240 1080 840 1080 ${W} 1130 V${H} H0 Z`} fill="#3b2b26" />
			<rect x={270} y={560} width={540} height={330} rx={90} fill="#6b4334" />
			<path d="M420 860 V1000 M660 860 V1000" stroke="#8c8c90" strokeWidth={26} />
			<path d="M170 1080 C200 940 330 930 540 930 C750 930 880 940 910 1080 L980 1920 H100 Z" fill="#7a4d3b" />
			<path d="M330 940 L290 1920 M750 940 L790 1920" stroke="#5a3427" strokeWidth={8} />
		</Layer>
		<Person c={YONETICI} pose={WIPE} expr={expr} talk={talk} blink={blink} view={0} shadow={false} x={540} y={610 + Math.sin(f / 26) * 3} s={4.1}>
			<Tie c="#3f5f86" sh="#2a4260" />
			<path d={`M-16 ${56 + tear * 28} q-4.5 7 0 10 q4.5 -3 0 -10 Z`} fill="#bfe8ff" stroke="#fff" strokeWidth={0.7} />
			<path d={`M-16 55 V${57 + tear * 28}`} stroke="#dff4ff" strokeWidth={1.6} opacity={0.7} />
		</Person>
		{/* emniyet kemeri ve halka ışığın yansıması */}
		<Layer>
			<path d="M860 1050 L350 1920 L450 1920 L910 1100 Z" fill="#24211f" />
		</Layer>
	</AbsoluteFill>
);

// ---------- 3 · buz küvetindeki guru ----------
const HUG: Pose = {id: 'g-sarilir', name: 'Kendine sarılır', shrug: 10, head: {pitch: 2}, r: {h: [-0.42, 0.34, 0.36], pole: [0.5, 1, 0.2], hand: 'open', dir: [-0.9, -0.4, 0.1]}, l: {h: [-0.38, 0.46, 0.44], pole: [0.5, 1, 0.2], hand: 'open', dir: [-0.9, -0.3, 0.1]}};
export const VideoBuz: React.FC<{f: number; talk?: number; blink?: number; expr?: Expression; push?: number}> = ({f, talk = 0, blink = 0, expr = FROZEN, push = 1}) => {
	const sh = Math.sin(f * 2.1) * 3.2;
	return (
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
			<Layer>
				<defs>
					<linearGradient id="b3dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e2c52" /><stop offset="0.55" stopColor="#5a6ea0" /><stop offset="1" stopColor="#f0a987" /></linearGradient>
				</defs>
				<rect width={W} height={H} fill="url(#b3dawn)" />
				<path d="M0 1010 L190 800 L330 920 L560 700 L760 900 L900 790 L1080 960 V1300 H0 Z" fill="#33416e" />
				<path d="M560 700 L500 762 L545 775 L580 750 L625 768 Z M190 800 L150 846 L195 838 L230 838 Z" fill="#dfe6f5" />
				{Array.from({length: 9}, (_, i) => <path key={i} d={`M${i * 140 - 20} 1230 l60 -${170 + (i % 3) * 50} l60 ${170 + (i % 3) * 50} Z`} fill="#1c2747" />)}
				<rect y={1220} width={W} height={700} fill="#cfd8e8" />
			</Layer>
			<Person c={GURU} pose={HUG} expr={expr} talk={talk} blink={blink} view={0} shadow={false} x={540 + sh} y={640} s={3.5}>
				<path d="M-37 29 C-20 23 20 23 37 29 L37 39 C20 33 -20 33 -37 39 Z" fill="#e2703a" />
				{/* kırağı: bantta, kaşlarda; burunda tek buz damlası */}
				<path d="M-37 29 C-20 23 20 23 37 29 L36 32 C20 26 -20 26 -36 32 Z" fill="#fff" opacity={0.85} />
				<path d="M-2 71 l2 9 l2.4 -9 Z" fill="#e8f7ff" />
				{[-33, -29, 30, 34].map((x, i) => <path key={x} d={`M${x} 38 l1.4 ${8 + (i % 2) * 4} l1.6 ${-8 - (i % 2) * 4} Z`} fill="#e8f7ff" opacity={0.95} />)}
			</Person>
			<Layer>
				{/* küvet, su ve buzlar */}
				<ellipse cx={540} cy={1230} rx={490} ry={92} fill="#8fc4dc" />
				<path d="M250 1230 C330 1130 760 1130 830 1230 C760 1290 330 1290 250 1230 Z" fill="#b9e0ee" opacity={0.65} />
				{Array.from({length: 17}, (_, i) => {
					const a = (i / 17) * Math.PI * 2;
					const x = 540 + Math.cos(a) * (330 + random(`i${i}`) * 110);
					const y = 1238 + Math.sin(a) * (34 + random(`k${i}`) * 26) + Math.sin(f / 9 + i) * 4;
					const r = 34 + random(`r${i}`) * 26;
					return y < 1212 && Math.abs(x - 540) < 230 ? null : (
						<g key={i} transform={`translate(${x} ${y}) rotate(${random(`t${i}`) * 60 + Math.sin(f / 11 + i) * 5})`}>
							<rect x={-r} y={-r * 0.7} width={r * 2} height={r * 1.4} rx={9} fill="#e9f7fd" opacity={0.93} />
							<path d={`M${-r * 0.7} ${-r * 0.35} H${r * 0.4}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
							<rect x={-r} y={r * 0.2} width={r * 2} height={r * 0.5} rx={9} fill="#8fbfd6" opacity={0.45} />
						</g>
					);
				})}
				<path d="M36 1226 C60 1330 1020 1330 1044 1226 L985 1920 H95 Z" fill="#f4f5f7" />
				<path d="M36 1226 C60 1330 1020 1330 1044 1226 L1036 1268 C1000 1370 80 1370 44 1268 Z" fill="#fff" />
				<path d="M44 1268 C80 1370 1000 1370 1036 1268 L1030 1300 C980 1396 100 1396 50 1300 Z" fill="#b9c0ce" opacity={0.6} />
			</Layer>
		</AbsoluteFill>
	);
};

// ---------- 5 · plaza önünde Emre ----------
const CROSS: Pose = {id: 'e-kavusuk', name: 'Kollar bağlı', head: {roll: 3, pitch: -3}, r: {h: [-0.42, 0.44, 0.42], pole: [0.8, 0.8, -0.1], hand: 'relaxed', dir: [-1, -0.12, 0.05]}, l: {h: [-0.36, 0.5, 0.5], pole: [0.8, 0.8, -0.1], hand: 'relaxed', dir: [-1, -0.15, 0]}};
export const VideoEmre: React.FC<{f: number; talk?: number; blink?: number; expr?: Expression; push?: number; origin?: string}> = ({f, talk = 0, blink = 0, expr = PROUD, push = 1, origin = '540px 800px'}) => (
	<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: origin}}>
		<Layer blur={4}>
			<rect width={W} height={H} fill="#a8d0ea" />
			<path d="M170 -100 L1010 -100 L1080 1500 H60 Z" fill="#4e86a8" />
			{Array.from({length: 11}, (_, r) => Array.from({length: 6}, (_, c) => <rect key={`${r}-${c}`} x={130 + c * 142 - r * 5 + 45} y={-60 + r * 130} width={122 + r * 1.2} height={112} fill={['#8ec3de', '#6fa9c8', '#b9deee', '#5c97b8'][(r * 3 + c * 5) % 4]} />))}
			<rect y={1370} width={W} height={560} fill="#b9bcc0" />
			<rect x={390} y={1130} width={300} height={250} fill="#24394a" />
			<path d="M540 1130 V1380" stroke="#a9c8d8" strokeWidth={8} />
		</Layer>
		<Person c={EMRE} pose={CROSS} expr={expr} talk={talk} blink={blink} view={0} shadow={false} x={540} y={560 + Math.sin(f / 25) * 3} s={3.7} under={null}>
			{/* ipi boyunda, kartı kolunun altından yarım görünen ziyaretçi kartı */}
			<path d="M-15 122 C-14 150 -8 190 -4 207 M15 122 C14 150 8 190 4 207" stroke="#e0503c" strokeWidth={4} fill="none" />
			<Collar />
			<g transform="translate(0 206) rotate(-4)">
				<rect x={-26} y={0} width={52} height={33} rx={4} fill="#fff" stroke="#c9c9c9" strokeWidth={0.8} />
				<rect x={-26} y={0} width={52} height={8} fill="#e0503c" />
				<text x={0} y={20} textAnchor="middle" fontFamily={SANS} fontSize={8.2} fontWeight={800} fill="#2a2a2a">ZİYARETÇİ</text>
				<path d="M-17 26 H17" stroke="#b7b7b7" strokeWidth={2} />
			</g>
		</Person>
	</AbsoluteFill>
);

// ---------- balkon ----------
export const SOCKS = ['#d9534a', '#4d7ea8', '#e3b448', '#6a8f5c', '#8a5a9c', '#e58f5a', '#5a5f6b', '#4fa39a', '#c7788f', '#dfe3e6', '#a0744e', '#36507a', '#b9c257', '#c94f7c'];
export const Sock: React.FC<{c: string; x: number; y: number; s?: number; rot?: number; k?: number; peg?: boolean}> = ({c, x, y, s = 1, rot = 0, k = 0, peg = true}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-17 0 H17 V66 C17 80 30 84 44 90 C58 97 54 117 36 117 H2 C-14 117 -17 104 -17 92 Z" fill={c} />
		<path d="M-17 0 H17 V15 H-17 Z" fill="#fff" opacity={0.5} />
		{k % 3 === 1 ? <path d="M-17 30 H17 M-17 46 H17 M-17 62 H17" stroke="#fff" strokeWidth={6} opacity={0.6} /> : null}
		{k % 3 === 2 ? [[-6, 32], [8, 46], [-6, 62], [6, 82]].map(([a, b]) => <circle key={b} cx={a} cy={b} r={4.5} fill="#fff" opacity={0.65} />) : null}
		<path d="M9 0 H17 V66 C17 80 30 84 44 90 C30 90 9 84 9 66 Z" fill="#000" opacity={0.12} />
		{peg ? <path d="M-5 -14 H5 L4 18 H-4 Z" fill="#d6a566" stroke="#8f6636" strokeWidth={1.5} /> : null}
	</g>
);
const ropeY = (x: number) => 455 + 46 * (1 - ((x - 540) / 620) ** 2);
/** tod: 0 gündüz, 1 akşam */
export const Balcony: React.FC<{f: number; tod?: number; socks?: number; blur?: number}> = ({f, tod = 0, socks = 14, blur = 0}) => (
	<Layer blur={blur}>
		<defs>
			<linearGradient id="b3sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fb4cf" /><stop offset="1" stopColor="#dbe5e8" /></linearGradient>
			<linearGradient id="b3eve" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#26305a" /><stop offset="1" stopColor="#e59a78" /></linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#b3sky)" />
		<rect width={W} height={H} fill="url(#b3eve)" opacity={tod} />
		{/* karşı apartmanlar */}
		{[[-60, 640, 420, '#c9b7a0'], [340, 780, 330, '#b7a9a4'], [650, 560, 480, '#cdbfae']].map(([x, y, w, c], b) => (
			<g key={b}>
				<rect x={x as number} y={y as number} width={w as number} height={1300} fill={c as string} />
				<rect x={(x as number) - 10} y={(y as number) - 16} width={(w as number) + 20} height={22} fill="#8d7a68" />
				{Array.from({length: 7}, (_, r) => Array.from({length: 3}, (_, i) => {
					const wx = (x as number) + 34 + i * ((w as number) / 3.1);
					const wy = (y as number) + 50 + r * 150;
					const lit = random(`w${b}${r}${i}`) > 0.55;
					return (
						<g key={`${r}${i}`}>
							<rect x={wx} y={wy} width={70} height={88} fill="#66798a" stroke="#efe8dc" strokeWidth={6} />
							{lit ? <rect x={wx} y={wy} width={70} height={88} fill="#ffd689" opacity={tod} /> : null}
							{(r + i) % 3 === 0 ? <path d={`M${wx - 14} ${wy + 92} h98 v26 h-98 Z`} fill="#8b8178" /> : null}
						</g>
					);
				}))}
			</g>
		))}
		<rect width={W} height={H} fill="#1c2348" opacity={0.42 * tod} />
		{/* yan duvar ve balkon tavanı */}
		<rect x={0} y={0} width={W} height={250} fill="#d5ccbd" />
		<rect x={0} y={240} width={W} height={18} fill="#a4998a" />
		{/* ip ve çoraplar */}
		<path d={`M-20 ${ropeY(-20)} Q540 ${ropeY(540) * 2 - ropeY(-20)} 1100 ${ropeY(1100)}`} fill="none" stroke="#f3f0ea" strokeWidth={6} />
		{SOCKS.slice(0, socks).map((c, i) => {
			const x = 50 + i * 75;
			return <Sock key={i} c={c} k={i} x={x} y={ropeY(x)} s={1.02} rot={Math.sin(f / 17 + i * 0.7) * 4} />;
		})}
		{/* korkuluk */}
		<rect y={1330} width={W} height={26} fill="#4b4f55" />
		{Array.from({length: 13}, (_, i) => <rect key={i} x={20 + i * 86} y={1350} width={13} height={600} fill="#5b6067" />)}
		<rect width={W} height={H} fill="#2a2f5a" opacity={0.18 * tod} />
	</Layer>
);

export const SCROLL: Pose = {id: 'k-kaydir', name: 'Balkonda telefona bakar', lean: 3, head: {pitch: 15, yaw: 7, roll: 2}, r: {h: [0.03, 0.9, 0.16], pole: [0.6, 0.2, -1], hand: 'relaxed'}, l: {h: [-0.16, 0.46, 0.5], pole: [0.5, 1, -0.3], hand: 'phone', dir: [-0.45, -0.8, 0.45], palm: [0.15, 0.35, -1]}};
export const KeremBalkon: React.FC<{f: number; expr?: Expression; pose?: Pose; talk?: number; blink?: number; tod?: number; socks?: number; view?: number; shoulder?: boolean; children?: React.ReactNode}> = ({f, expr = PUZZLED, pose = SCROLL, talk = 0, blink = 0, tod = 0, socks = 13, view = 8, shoulder = true, children}) => (
	<AbsoluteFill>
		<Balcony f={f} tod={tod} socks={socks} blur={3} />
		<Person c={KEREM_EV} pose={pose} expr={expr} talk={talk} blink={blink} view={view} shadow={false} x={540} y={680 + Math.sin(f / 24) * 3} s={3.1}>
			{/* omuzda unutulmuş ıslak çorap: on dördüncü (ipte 13 var) */}
			{shoulder ? <Sock c={SOCKS[13]} k={13} x={-47} y={126} s={0.62} rot={7} peg={false} /> : null}
			<path d={`M-34 ${203 + (f % 36) * 1.6} q-2.6 4 0 6 q2.6 -2 0 -6 Z`} fill="#bfe3f5" opacity={shoulder ? 1 - (f % 36) / 36 : 0} />
			{children}
		</Person>
	</AbsoluteFill>
);

// ---------- 4 · yazılı gönderi ----------
export const Yazili: React.FC<{f: number; push?: number}> = ({f, push = 1}) => (
	<AbsoluteFill style={{background: '#efeaf2'}}>
		<svg width={W} height={H} fontFamily={SANS} style={{transform: `scale(${push})`, transformOrigin: '540px 1060px'}}>
			<rect width={W} height={250} fill={AG} />
			<text x={60} y={208} fontSize={52} fontWeight={800} fill="#fff">iş·ağ</text>
			<rect x={40} y={290} width={1000} height={1210} rx={34} fill="#fff" />
			<circle cx={122} cy={380} r={50} fill="#c77a35" />
			<text x={122} y={395} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff">T</text>
			<text x={196} y={372} fontSize={42} fontWeight={800} fill={INK}>Tolga B.</text>
			<text x={196} y={415} fontSize={29} fill="#776d7e">Baba · Vizyoner · Baba</text>
			{['4 yaşındaki oğlum bugün bana sordu:', '“Baba, sürdürülebilir büyüme nedir?”', 'Gözlerim doldu.'].map((t, i) => <text key={t} x={80} y={510 + i * 64} fontSize={i === 1 ? 47 : 45} fontWeight={i === 1 ? 800 : 500} fill={INK}>{t}</text>)}
			<defs><clipPath id="b3ph"><rect x={80} y={690} width={920} height={650} rx={24} /></clipPath></defs>
			<g clipPath="url(#b3ph)">
				<rect x={80} y={690} width={920} height={650} fill="#f0d9a8" />
				<circle cx={860} cy={800} r={90} fill="#f7ebc9" />
				<path d="M80 1240 H1000 V1340 H80 Z" fill="#b98a5a" />
				{/* çocuk */}
				<path d="M340 1340 C340 1200 420 1165 540 1165 C660 1165 740 1200 740 1340 Z" fill="#4f9c6a" />
				<circle cx={362} cy={985} r={34} fill="#dfa57f" /><circle cx={718} cy={985} r={34} fill="#dfa57f" />
				<ellipse cx={540} cy={970} rx={178} ry={190} fill="#efbb95" />
				<path d="M362 950 C350 780 460 740 545 742 C660 744 735 800 718 950 C700 880 660 850 610 862 C560 872 480 846 440 866 C396 880 374 906 362 950 Z" fill="#6b3f24" />
				<circle cx={468} cy={965} r={27} fill="#fff" /><circle cx={612} cy={965} r={27} fill="#fff" />
				<circle cx={474} cy={967} r={15} fill="#2a1a12" /><circle cx={606} cy={967} r={15} fill="#2a1a12" />
				<circle cx={479} cy={961} r={5} fill="#fff" /><circle cx={611} cy={961} r={5} fill="#fff" />
				<path d="M438 918 q28 -18 56 -4 M586 914 q28 -14 56 4" stroke="#5a3420" strokeWidth={9} strokeLinecap="round" fill="none" />
				<circle cx={410} cy={1040} r={34} fill="#f08f78" opacity={0.5} /><circle cx={670} cy={1040} r={34} fill="#f08f78" opacity={0.5} />
				<ellipse cx={540} cy={1070} rx={56} ry={36} fill="#7a2f2c" />
				{/* ağızdaki oyuncak araba */}
				<g transform={`translate(560 1076) rotate(${-7 + Math.sin(f * 0.75) * 3.5})`}>
					<path d="M-40 -34 C-20 -76 70 -76 96 -34 H138 C158 -34 160 22 142 22 H-40 Z" fill="#e0402f" />
					<path d="M8 -36 C16 -62 60 -62 76 -36 Z" fill="#bfe3f5" />
					<circle cx={8} cy={24} r={23} fill="#25252a" /><circle cx={104} cy={24} r={23} fill="#25252a" />
					<circle cx={8} cy={24} r={9} fill="#d5d5d5" /><circle cx={104} cy={24} r={9} fill="#d5d5d5" />
				</g>
				<path d="M492 1068 C510 1048 532 1046 548 1054 L548 1066 C530 1062 512 1066 498 1078 Z" fill="#fff" />
				<path d={`M520 1112 q6 26 -4 ${40 + 9 * Math.sin(f / 7)}`} stroke="#cfeaf5" strokeWidth={9} strokeLinecap="round" fill="none" />
			</g>
			<Bulb x={112} y={1420} />
			<text x={160} y={1433} fontSize={36} fontWeight={700} fill={INK}>48.210 ilham</text>
			<text x={1000} y={1433} textAnchor="end" fontSize={33} fill="#776d7e">6.302 “Kesinlikle.”</text>
		</svg>
	</AbsoluteFill>
);

export const POSTS = {
	dusus: {name: 'Berk A.', title: 'Kurucu · Konuşmacı · Düşen', ini: 'B', col: '#27407a'},
	araba: {name: 'Levent K.', title: 'Yönetici · Önce insan', ini: 'L', col: '#4a4e57'},
	buz: {name: 'Guru Kaan', title: 'Uyku karşıtı', ini: 'G', col: '#e2703a'},
	emre: {name: 'Emre', title: 'Yeni yolculuk · 2. derece bağlantı', ini: 'E', col: '#8d7450'},
};

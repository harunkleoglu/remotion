// Otobüsteki kasap videosu · kapı 2: üç kanca için ilk kare taslakları ve ortak dekorlar.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {rnd} from '../Bread/parts';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {HOCA, KASAP} from './cast';

export const PANIC: Expression = {name: 'Çaktırma', eyeOpen: 1.25, look: [1.8, 0], brows: [-6, -3, 1, -2], mouth: 'side'};
export const WARM: Expression = {name: 'Sıcak', eyeOpen: 0.85, look: [-1.8, 0], brows: [-3, -3, 1, 0], mouth: 'smile'};

/** Pazar rafları: kasalar dolusu sebze meyve */
const Crates: React.FC<{y: number; n: number; seed: number}> = ({y, n, seed}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const w = 1120 / n;
			const col = ['#d8402f', '#f0a02c', '#6aa53c', '#f2cf3e', '#8b3f7c', '#e9692f'][(i + seed) % 6];
			return (
				<g key={i} transform={`translate(${-20 + i * w} ${y})`}>
					{Array.from({length: 15}, (_, k) => <circle key={k} cx={26 + (k % 5) * ((w - 52) / 4)} cy={6 - Math.floor(k / 5) * 26 + rnd(k + i, seed) * 8} r={25} fill={col} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />)}
					<rect x={4} y={10} width={w - 8} height={92} rx={5} fill="#b98550" /><rect x={4} y={40} width={w - 8} height={6} fill="#8a5c33" /><rect x={4} y={74} width={w - 8} height={6} fill="#8a5c33" />
				</g>
			);
		})}
	</g>
);
/** Arkadaki kasap tezgâhı; kasap sahnede görünür ama öne çıkmaz */
/** chop: satır yukarıda 1, tahtada 0 · up: satırla selam 0…1 · sharp: kasabın netliği 0…1 */
export const Market: React.FC<{chop?: number; kasap?: boolean; blur?: number; up?: number; sharp?: number; kE?: Expression; kBlink?: number; kYaw?: number}> = ({chop = 0, kasap = true, blur = 5, up = 0, sharp = 0, kE, kBlink, kYaw = 0}) => {
	const kb = blur * 0.35 * (1 - sharp);
	const K = reach(KASAP, {x: 560, y: 560, s: 1.05}, {...POSES.ayakta, view: 8, lean: 4, head: {pitch: kE ? 0 : 10, yaw: kYaw}}, {
		r: {p: [500 - up * 50, 806 - chop * 76 - up * 130], z: 90, hand: 'fist', pole: [1, 0.3, -0.5]},
		l: {p: [640, 850], z: 90, hand: 'relaxed', pole: [1, 0.4, -0.5]},
	});
	return (
		<>
			<Layer blur={blur}>
				<rect width={1080} height={1920} fill="#e9e2cf" /><rect width={1080} height={430} fill="#39584a" />
				{[0, 1, 2].map((i) => <rect key={i} x={90 + i * 330} y={70} width={240} height={26} rx={13} fill="#fff8dc" />)}
				<rect x={270} y={440} width={560} height={420} fill="#f7f3ea" />
				{Array.from({length: 24}, (_, i) => <rect key={i} x={276 + (i % 8) * 69} y={446 + Math.floor(i / 8) * 69} width={63} height={63} fill={i % 2 ? '#ffffff' : '#eef0ee'} />)}
				<rect x={270} y={470} width={560} height={12} fill="#8f979c" />
				{[320, 400, 710, 780].map((x, i) => <g key={x}><path d={`M${x} 480 v26`} stroke="#777" strokeWidth={5} /><path d={`M${x} 500 C${x + 46} 540 ${x + 40} 640 ${x + 4} 660 C${x - 40} 640 ${x - 40} 540 ${x} 500 Z`} fill={i % 2 ? '#a83a33' : '#bf4c40'} /><path d={`M${x - 14} 540 q14 40 4 90`} stroke="#f3cfc0" strokeWidth={8} fill="none" /></g>)}
			</Layer>
			{kasap ? <Actor c={KASAP} pose={K.pose} expr={kE ?? {...EXPRESSIONS[0], look: [0, 1.6]}} blink={kBlink} x={560} y={560} s={1.05} blur={kb} /> : null}
			<Layer blur={kb}>
				{kasap ? <><path d="M508 700 L616 700 L634 900 L490 900 Z" fill="#b5342c" /><g transform={`translate(${K.r[0]} ${K.r[1]}) rotate(${-6 + chop * 34 + up * 50})`}><rect x={-104} y={-32} width={86} height={58} rx={5} fill="#d5dade" /><rect x={-20} y={-10} width={44} height={16} rx={6} fill="#4a3226" /></g></> : null}
				<rect x={240} y={866} width={620} height={180} fill="#cfd8dc" /><rect x={240} y={858} width={620} height={18} fill="#f4f7f8" />
				<path d="M560 858 q30 -46 90 -34 q50 6 44 34 Z" fill="#c4483d" />
			</Layer>
			<Layer blur={blur}><rect x={-40} y={1010} width={1160} height={260} fill="#8a5c33" /><Crates y={980} n={6} seed={1} /><Crates y={1160} n={5} seed={3} /><rect y={1262} width={1080} height={700} fill="#b9a88c" /></Layer>
		</>
	);
};
export const Leek: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{[-22, 0, 22].map((d, i) => <g key={d} transform={`translate(${d} ${i === 1 ? -8 : 0}) rotate(${d * 0.35})`}>
			<path d="M-4 -120 C-60 -220 -46 -330 -64 -380 C-20 -330 -14 -250 0 -170 C8 -260 26 -340 58 -392 C54 -320 50 -210 8 -120 Z" fill={i === 1 ? '#3f8a45' : '#4f9c50'} />
			<path d="M-14 170 L-15 -60 Q-13 -130 0 -150 Q13 -130 15 -60 L14 170 Z" fill="#f2f4e2" /><path d="M-15 -30 Q-13 -130 0 -150 Q13 -130 15 -30 Z" fill="#a8cf83" />
			<path d="M-12 170 q-4 20 -12 30 M0 170 v32 M12 170 q4 20 12 30" stroke="#d9d3b4" strokeWidth={4} fill="none" />
		</g>)}
	</g>
);
export const Classroom: React.FC = () => (
	<Layer>
		<rect width={1080} height={1920} fill="#e8d9b0" /><rect y={1250} width={1080} height={700} fill="#a9794a" />
		<rect x={40} y={440} width={1000} height={620} fill="#8a5b33" /><rect x={66} y={466} width={948} height={568} fill="#1f4a3b" />
		<g fill="none" stroke="#e9f2ea" strokeWidth={7} strokeLinecap="round" opacity={0.85}><path d="M120 560 h180 M120 610 h130 M770 560 l70 120 h-140 Z M770 760 h190 M770 810 h140" /><path d="M120 760 q60 -90 120 0 t120 0" /></g>
	</Layer>
);

const heads = (mx: number, hx: number, cls?: boolean) => {
	const at = {x: hx, y: 640, s: 2.1};
	const H = reach(HOCA, at, {...POSES.ayakta, view: -28, head: {yaw: -8, roll: 3}}, {
		r: {p: [hx - 175, 1130], z: 110, hand: 'fist', pole: [1, 0.6, -0.3]},
		l: {p: [hx + 190, 1290], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	const mAt = {x: mx, y: 610, s: 2.15};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 28, head: {yaw: 10, pitch: -3}, shrug: 5}, {
		l: {p: [mx + 150, 1120], z: 110, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.3, -0.9, 0.2]},
		r: {p: [mx - 120, 1330], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	return {H, at, M, mAt, cls};
};
const Shade = <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,26,20,0.85) 0%, rgba(14,26,20,0.5) 22%, rgba(0,0,0,0) 34%)'}} />;

/** A · markette karşılaşma: adam sıcacık gülüyor, Mert kim olduğunu bilmiyor */
export const KasapKancaA: React.FC = () => {
	resetIds();
	const {H, at, M, mAt} = heads(250, 800);
	return (
		<AbsoluteFill>
			<Market />
			<Actor c={HOCA} pose={H.pose} expr={WARM} x={at.x} y={at.y} s={at.s} />
			<Layer><Leek x={H.r[0]} y={H.r[1] - 10} s={0.8} rot={-14} /></Layer>
			<Actor c={MERT} pose={M.pose} expr={PANIC} x={mAt.x} y={mAt.y} s={mAt.s} />
			{Shade}
			<Txt top={210} a="TANIYORSUN" b="AMA KİM?" size={122} />
		</AbsoluteFill>
	);
};
/** B · aynı adam ikiye bölünmüş: yarısı market, yarısı sınıf */
export const KasapKancaB: React.FC = () => {
	resetIds();
	const at = {x: 540, y: 600, s: 2.7};
	const H = reach(HOCA, at, POSES.ayakta, {r: {p: [300, 1230], z: 120, hand: 'fist', pole: [1, 0.6, -0.3]}, l: {p: [800, 1180], z: 120, hand: 'fist', pole: [1, 0.6, -0.3]}});
	const man = (k: string) => <Actor key={k} c={HOCA} pose={H.pose} expr={EXPRESSIONS[1]} x={at.x} y={at.y} s={at.s} />;
	return (
		<AbsoluteFill>
			<Market kasap={false} />{man('a')}<Layer><Leek x={H.r[0]} y={H.r[1] - 10} s={0.95} rot={-10} /></Layer>
			<AbsoluteFill style={{clipPath: 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)'}}><Classroom />{man('b')}<Layer><rect x={H.l[0] - 9} y={H.l[1] - 78} width={18} height={92} rx={6} fill="#fff" /></Layer></AbsoluteFill>
			<Layer><rect x={534} width={12} height={1920} fill="#fff" /></Layer>
			{Shade}
			<Txt top={210} a="BİRİNİ TANIDIN" b="DİĞERİNİ HAYIR" size={104} />
		</AbsoluteFill>
	);
};
/** C · yüzü belli, adı yok: isim etiketi boş */
export const KasapKancaC: React.FC = () => {
	resetIds();
	const at = {x: 540, y: 600, s: 2.7};
	const H = reach(HOCA, at, POSES.ayakta, {r: {p: [300, 1230], z: 120, hand: 'open', pole: [1, 0.6, -0.3], dir: [0.4, -0.9, 0.1]}});
	return (
		<AbsoluteFill>
			<Market kasap={false} blur={9} />
			<Actor c={HOCA} pose={H.pose} expr={EXPRESSIONS[1]} x={at.x} y={at.y} s={at.s} />
			<Layer><g transform="translate(610 1130) rotate(-3)"><rect x={-190} y={-84} width={380} height={168} rx={18} fill="#fff" stroke="#c23a2c" strokeWidth={12} /><rect x={-190} y={-84} width={380} height={52} rx={14} fill="#c23a2c" /><text y={62} textAnchor="middle" fontFamily="Inter, Arial" fontWeight={900} fontSize={84} fill="#222">? ? ?</text></g></Layer>
			{Shade}
			<Txt top={210} a="YÜZÜ TAMAM" b="ADI YOK" size={122} />
		</AbsoluteFill>
	);
};

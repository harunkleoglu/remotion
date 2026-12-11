// Alarmdan önce uyanmak: kanca atölyesi için üç ilk kare taslağı (A, B, C).
// Sinematik dil: tek motive ışık kaynağı (saatin kırmızı-kehribar ekranı), gece mavisi pencere, sığ alan derinliği, gren.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Grade} from '../Kit/Look';
import {Dust, HookLines} from '../Semantic/Hooks';

export const LED = '#ff6a4a';
export const DAWN = '#ffb86b';

// ---------- 7 parçalı dijital saat rakamları ----------
const SEG: Record<string, string> = {
	'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd',
};
const Digit: React.FC<{ch: string; x: number; w: number; h: number; t: number; on: string; off: string}> = ({ch, x, w, h, t, on, off}) => {
	const lit = SEG[ch] ?? '';
	const k = 0.1; // italik eğim
	const seg = (id: string, x1: number, y1: number, x2: number, y2: number) => {
		const sk = (y: number) => (h / 2 - y) * k;
		return <line key={id} x1={x + x1 + sk(y1)} y1={y1} x2={x + x2 + sk(y2)} y2={y2} stroke={lit.includes(id) ? on : off} strokeWidth={t} strokeLinecap="round" />;
	};
	const p = t * 0.9;
	return (
		<g>
			{seg('a', p, 0, w - p, 0)}
			{seg('b', w, p, w, h / 2 - p)}
			{seg('c', w, h / 2 + p, w, h - p)}
			{seg('d', p, h, w - p, h)}
			{seg('e', 0, h / 2 + p, 0, h - p)}
			{seg('f', 0, p, 0, h / 2 - p)}
			{seg('g', p, h / 2, w - p, h / 2)}
		</g>
	);
};
/** Ekran rakamları: "05:59". (x, y) sol üst. */
export const ClockDigits: React.FC<{time: string; x: number; y: number; h: number; color?: string; colon?: boolean; mirror?: boolean}> = ({time, x, y, h, color = LED, colon = true, mirror}) => {
	const w = h * 0.52;
	const t = h * 0.13;
	const gap = h * 0.24;
	const [hh, mm] = time.split(':');
	const total = 4 * w + 3 * gap + h * 0.18;
	const off = 'rgba(255,106,74,0.06)';
	return (
		<g transform={`translate(${x + (mirror ? total : 0)} ${y}) scale(${mirror ? -1 : 1} 1)`}>
			<Digit ch={hh[0]} x={0} w={w} h={h} t={t} on={color} off={off} />
			<Digit ch={hh[1]} x={w + gap} w={w} h={h} t={t} on={color} off={off} />
			{colon ? (
				<g fill={color}>
					<circle cx={2 * w + gap + gap * 0.5 + h * 0.09} cy={h * 0.3} r={t * 0.55} />
					<circle cx={2 * w + gap + gap * 0.5 + h * 0.03} cy={h * 0.7} r={t * 0.55} />
				</g>
			) : null}
			<Digit ch={mm[0]} x={2 * w + 2 * gap + h * 0.18} w={w} h={h} t={t} on={color} off={off} />
			<Digit ch={mm[1]} x={3 * w + 3 * gap + h * 0.18} w={w} h={h} t={t} on={color} off={off} />
		</g>
	);
};

/** Komodin saati: siyah gövde + parlayan ekran + ışığın çevreye yayılması. (x, y) gövdenin sol üstü. */
export const AlarmClock: React.FC<{x: number; y: number; s?: number; time: string; glow?: number; color?: string; colon?: boolean}> = ({x, y, s = 1, time, glow = 1, color = LED, colon = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<defs>
			<linearGradient id="ac-body" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#1d1a1c" />
				<stop offset="1" stopColor="#09080a" />
			</linearGradient>
		</defs>
		<ellipse cx={240} cy={258} rx={300} ry={28} fill="#000" opacity={0.7} style={{filter: 'blur(12px)'}} />
		<rect x={0} y={0} width={480} height={250} rx={34} fill="url(#ac-body)" />
		<rect x={4} y={4} width={472} height={30} rx={16} fill="#3a3436" opacity={0.35} />
		<rect x={34} y={40} width={412} height={170} rx={14} fill="#0b0405" />
		<g style={glow > 0 ? {filter: `drop-shadow(0 0 ${10 * glow}px ${color}) drop-shadow(0 0 ${28 * glow}px rgba(255,80,50,${0.55 * glow}))`} : undefined}>
			<ClockDigits time={time} x={62} y={62} h={126} color={color} colon={colon} />
		</g>
		{/* camın üstünde ince yansıma */}
		<path d="M 40 46 L 200 46 L 120 204 L 40 204 Z" fill="#fff" opacity={0.035} />
	</g>
);

// Gece penceresi: lacivert gökyüzü, alt kenarda şafaktan önceki çok soluk açılma
export const NightWindow: React.FC<{x: number; y: number; w: number; h: number; dawn?: number; blur?: number}> = ({x, y, w, h, dawn = 0.15, blur = 0}) => (
	<g style={blur ? {filter: `blur(${blur}px)`} : undefined}>
		<defs>
			<linearGradient id={`nw-${x}`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#0a1230" />
				<stop offset="0.7" stopColor="#13204a" />
				<stop offset="1" stopColor={`rgba(120,110,170,${0.4 + dawn})`} />
			</linearGradient>
		</defs>
		<rect x={x} y={y} width={w} height={h} fill={`url(#nw-${x})`} />
		{new Array(14).fill(0).map((_, i) => (
			<circle key={i} cx={x + random(`st${x}${i}`) * w} cy={y + random(`sy${x}${i}`) * h * 0.7} r={1.4 + random(`sr${i}`) * 1.4} fill="#e3ebff" opacity={0.3 + random(`so${i}`) * 0.5} />
		))}
		<rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#05070f" />
		<rect x={x} y={y + h * 0.48} width={w} height={12} fill="#05070f" />
		<rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} fill="none" stroke="#05070f" strokeWidth={28} />
	</g>
);

// ---------- A: "Saat 05:59. Alarm altıda. Ve sen… uyanıksın." ----------
// Karanlıkta açık bir gözün makrosu; gözbebeğinde saatin yansıması. Önde odak dışı saat ekranı.
export const Eye: React.FC<{cx: number; cy: number; w: number; open?: number; time?: string}> = ({cx, cy, w, open = 1, time = '05:59'}) => {
	const h = w * 0.36 * open;
	const L = cx - w / 2;
	const R = cx + w / 2;
	const upper = `M ${L} ${cy} C ${cx - w * 0.28} ${cy - h * 1.25}, ${cx + w * 0.22} ${cy - h * 1.3}, ${R} ${cy - h * 0.05}`;
	const lower = `C ${cx + w * 0.2} ${cy + h * 0.75}, ${cx - w * 0.3} ${cy + h * 0.8}, ${L} ${cy} Z`;
	const shape = `${upper} ${lower}`;
	const ir = w * 0.2;
	const icx = cx - w * 0.04;
	const icy = cy - h * 0.18;
	return (
		<g>
			<defs>
				<clipPath id="eye-clip">
					<path d={shape} />
				</clipPath>
				<radialGradient id="eye-sclera" cx="0.35" cy="0.7" r="0.8">
					<stop offset="0" stopColor="#5a4038" />
					<stop offset="0.6" stopColor="#2a1c19" />
					<stop offset="1" stopColor="#140c0b" />
				</radialGradient>
				<radialGradient id="eye-iris" cx="0.45" cy="0.6" r="0.6">
					<stop offset="0" stopColor="#8a5a2e" />
					<stop offset="0.55" stopColor="#4e2f18" />
					<stop offset="1" stopColor="#140a06" />
				</radialGradient>
				<linearGradient id="eye-lidshadow" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#000" stopOpacity={0.85} />
					<stop offset="0.45" stopColor="#000" stopOpacity={0.15} />
					<stop offset="1" stopColor="#000" stopOpacity={0} />
				</linearGradient>
			</defs>
			{/* göz kapağı kıvrımı ve kaş gölgesi */}
			<path d={`M ${L - w * 0.06} ${cy - h * 0.25} C ${cx - w * 0.3} ${cy - h * 1.75}, ${cx + w * 0.25} ${cy - h * 1.8}, ${R + w * 0.06} ${cy - h * 0.55}`} stroke="#1a0d0a" strokeWidth={14} fill="none" opacity={0.5} style={{filter: 'blur(6px)'}} />
			<g clipPath="url(#eye-clip)">
				<rect x={L} y={cy - h * 1.5} width={w} height={h * 3} fill="url(#eye-sclera)" />
				<circle cx={icx} cy={icy} r={ir} fill="url(#eye-iris)" />
				{new Array(48).fill(0).map((_, i) => {
					const a = (i / 48) * Math.PI * 2;
					const r0 = ir * (0.42 + random(`ir0${i}`) * 0.1);
					return <line key={i} x1={icx + Math.cos(a) * r0} y1={icy + Math.sin(a) * r0} x2={icx + Math.cos(a) * ir * 0.95} y2={icy + Math.sin(a) * ir * 0.95} stroke={random(`ic${i}`) > 0.5 ? '#a8723c' : '#2a170b'} strokeWidth={1.5} opacity={0.5} />;
				})}
				<circle cx={icx} cy={icy} r={ir} fill="none" stroke="#0a0503" strokeWidth={ir * 0.05} opacity={0.55} style={{filter: 'blur(2px)'}} />
				<circle cx={icx} cy={icy} r={ir * 0.42} fill="#030203" />
				{/* gözbebeğinde saatin yansıması (aynalanmış) */}
				<g opacity={0.95} style={{filter: `drop-shadow(0 0 6px ${LED})`}}>
					<ClockDigits time={time} x={icx - ir * 0.62} y={icy - ir * 0.56} h={ir * 0.3} colon />
				</g>
				<ellipse cx={icx + ir * 0.35} cy={icy - ir * 0.5} rx={ir * 0.09} ry={ir * 0.06} fill="#fff" opacity={0.55} />
				{/* üst kapak gölgesi */}
				<rect x={L} y={cy - h * 1.5} width={w} height={h * 2.2} fill="url(#eye-lidshadow)" />
				{/* alt kapağa vuran saat ışığı */}
				<path d={shape} fill="none" stroke={LED} strokeWidth={14} opacity={0.18} style={{filter: 'blur(6px)'}} />
			</g>
			{/* kapak kenarları */}
			<path d={upper} stroke="#120806" strokeWidth={9} fill="none" strokeLinecap="round" />
			<path d={`M ${R} ${cy - h * 0.05} ${lower.replace(' Z', '')}`} stroke="#c0503a" strokeWidth={3} fill="none" opacity={0.6} />
			{/* kirpikler */}
			{new Array(26).fill(0).map((_, i) => {
				const u = 0.08 + (i / 25) * 0.86;
				const x = L + u * w;
				const y = cy - h * 1.27 * Math.sin(Math.PI * Math.pow(u, 0.9)) * 0.78 - 2;
				const len = 26 + random(`la${i}`) * 26;
				const ang = -Math.PI / 2 - 0.6 + u * 0.9;
				return <path key={i} d={`M ${x} ${y} q ${Math.cos(ang) * len * 0.4} ${Math.sin(ang) * len * 0.6} ${Math.cos(ang) * len} ${Math.sin(ang) * len}`} stroke="#0b0504" strokeWidth={2.6} fill="none" strokeLinecap="round" />;
			})}
		</g>
	);
};

export const HookA: React.FC = () => (
	<AbsoluteFill style={{background: '#070405', overflow: 'hidden'}}>
		{/* ten: tamamen karanlık, alttan sol yandan saatin kırmızı ışığı */}
		<AbsoluteFill style={{background: 'radial-gradient(70% 40% at 30% 72%, #3a1a13 0%, #1c0d0a 45%, #070405 80%)'}} />
		<AbsoluteFill style={{background: 'radial-gradient(60% 25% at 50% 58%, rgba(255,106,74,0.16), rgba(0,0,0,0) 70%)'}} />
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<Eye cx={560} cy={1020} w={760} />
		</svg>
		{/* yüzün üst yarısı gölgede: ışık yalnızca alttan, saatten */}
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,4,5,0.95) 0%, rgba(7,4,5,0.75) 38%, rgba(7,4,5,0.15) 52%, rgba(7,4,5,0) 60%, rgba(7,4,5,0.35) 75%)'}} />
		<AbsoluteFill style={{background: 'radial-gradient(34% 12% at 50% 54%, rgba(0,0,0,0) 40%, rgba(7,4,5,0.6) 100%)'}} />
		{/* önde odak dışı saat ekranı (sol alt) */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(14px)', opacity: 0.9}}>
			<ClockDigits time="05:59" x={-60} y={1330} h={260} />
		</svg>
		<AbsoluteFill style={{background: 'radial-gradient(40% 18% at 22% 78%, rgba(255,90,60,0.28), rgba(0,0,0,0) 70%)'}} />
		<Grade vignette={0.9} />
		<HookLines pre="ALARM 06:00'DA" lines={['SAAT 05:59.']} accent="UYANIKSIN." top={260} size={110} />
	</AbsoluteFill>
);

// ---------- B: "Alarm çalmadan bir dakika önce… gözlerin açıldı mı?" ----------
// Komodin hizasından: önde net saat ve ters çevrilmiş telefon, arkada odak dışı yatak ve uyuyan kişi.
export const HookB: React.FC = () => (
	<AbsoluteFill style={{background: '#04050b', overflow: 'hidden'}}>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #060a1a 0%, #0a1028 50%, #05060d 100%)'}} />
		{/* arka plan: odak dışı */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(9px)'}}>
			<NightWindow x={620} y={560} w={380} h={480} dawn={0.2} />
			<polygon points="620,600 1000,600 820,1260 240,1260" fill="rgba(140,160,230,0.07)" />
			{/* yatak, yorgan, yastık, baş */}
			<path d="M 60 1180 Q 300 1040 620 1080 Q 880 1110 1100 1060 L 1100 1300 L 60 1300 Z" fill="#1c2a50" />
			<ellipse cx={240} cy={1120} rx={170} ry={52} fill="#5b6a92" opacity={0.7} />
			<ellipse cx={300} cy={1090} rx={74} ry={64} fill="#0d0a0c" />
			<path d="M 60 1180 Q 300 1040 620 1080 Q 880 1110 1100 1060" stroke="#7d93d0" strokeWidth={6} fill="none" opacity={0.25} />
		</svg>
		{/* komodin yüzeyi */}
		<div style={{position: 'absolute', left: 0, right: 0, top: 1290, bottom: 0, background: 'linear-gradient(180deg, #2a1d17 0%, #160e0b 35%, #070505 100%)'}} />
		<AbsoluteFill style={{background: 'radial-gradient(42% 10% at 40% 69%, rgba(255,106,74,0.32), rgba(0,0,0,0) 80%)'}} />
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<AlarmClock x={120} y={1060} s={1.05} time="05:59" />
			{/* yüzey yansıması */}
			<g transform="translate(0 2650) scale(1 -1)" opacity={0.22} style={{filter: 'blur(5px)'}}>
				<g transform="translate(120 1060) scale(1.05)">
					<rect x={34} y={40} width={412} height={170} rx={14} fill="#0b0405" />
					<g style={{filter: `drop-shadow(0 0 12px ${LED})`}}>
						<ClockDigits time="05:59" x={62} y={62} h={126} />
					</g>
				</g>
			</g>
			{/* ters çevrilmiş telefon */}
			<g transform="translate(700 1330) rotate(-8)">
				<rect x={0} y={0} width={300} height={150} rx={26} fill="#0c0c10" />
				<rect x={0} y={0} width={300} height={150} rx={26} fill="none" stroke={LED} strokeWidth={2} opacity={0.35} />
				<circle cx={60} cy={50} r={18} fill="#16161c" />
			</g>
		</svg>
		<Dust seed="wb" box={[80, 700, 900, 600]} n={26} color="#ffd2c0" />
		<Grade vignette={0.9} />
		<HookLines pre="ALARM ÇALMADAN" lines={['1 DAKİKA ÖNCE']} accent="UYANDIN MI?" top={260} size={104} />
	</AbsoluteFill>
);

// ---------- C: "Vücudun, alarmdan bir saat önce uyanmaya başlıyor." ----------
// Pencere hâlâ gece; uyuyan kişinin göğsünde içerideki şafak doğuyor. Komodinde 05:00.
export const InnerDawn: React.FC<{cx: number; cy: number; k: number}> = ({cx, cy, k}) => (
	<g>
		<circle cx={cx} cy={cy} r={260 * (0.5 + k)} fill={DAWN} opacity={0.18 * k} style={{filter: 'blur(60px)'}} />
		<circle cx={cx} cy={cy} r={120 * (0.5 + k)} fill="#ffc98a" opacity={0.45 * k} style={{filter: 'blur(28px)'}} />
		<circle cx={cx} cy={cy} r={34 * (0.6 + k)} fill="#fff0d6" opacity={0.85 * k} style={{filter: 'blur(8px)'}} />
		{new Array(12).fill(0).map((_, i) => {
			const a = (i / 12) * Math.PI * 2 + 0.2;
			const r1 = 60;
			const r2 = 60 + (200 + random(`dr${i}`) * 160) * k;
			return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={DAWN} strokeWidth={3} opacity={0.22 * k} strokeLinecap="round" style={{filter: 'blur(2px)'}} />;
		})}
	</g>
);

export const HookC: React.FC = () => (
	<AbsoluteFill style={{background: '#03050c', overflow: 'hidden'}}>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #050a1c 0%, #08102a 55%, #04060e 100%)'}} />
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<NightWindow x={160} y={560} w={420} h={430} dawn={0.05} />
			{/* yatak: yandan */}
			<rect x={40} y={1300} width={1000} height={120} rx={20} fill="#0f1326" />
			<ellipse cx={210} cy={1190} rx={170} ry={58} fill="#3b4870" />
			{/* baş (yan yatmış) */}
			<ellipse cx={250} cy={1150} rx={78} ry={70} fill="#0a080b" />
			<path d="M 186 1120 Q 230 1066 300 1092" stroke="#3a3346" strokeWidth={4} fill="none" opacity={0.6} />
			{/* yorgan: bedenin üstünde */}
			<path d="M 300 1300 L 300 1170 Q 420 1110 600 1140 Q 760 1170 880 1150 Q 1000 1140 1040 1200 L 1040 1300 Z" fill="#1b2546" />
		</svg>
		{/* içerideki şafak: yorganın altından sızan ışık (yorgan şekline kırpılı) + odaya yayılan çok soluk ısı */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
			<defs>
				<clipPath id="duvet">
					<path d="M 300 1300 L 300 1170 Q 420 1110 600 1140 Q 760 1170 880 1150 Q 1000 1140 1040 1200 L 1040 1300 Z" />
				</clipPath>
				<radialGradient id="dawn-in" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#ffd9a0" stopOpacity={0.95} />
					<stop offset="0.35" stopColor={DAWN} stopOpacity={0.55} />
					<stop offset="1" stopColor={DAWN} stopOpacity={0} />
				</radialGradient>
			</defs>
			<ellipse cx={500} cy={1180} rx={520} ry={360} fill={DAWN} opacity={0.12} style={{filter: 'blur(50px)'}} />
			<g clipPath="url(#duvet)">
				<ellipse cx={500} cy={1215} rx={300} ry={110} fill="url(#dawn-in)" />
			</g>
		</svg>
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<path d="M 300 1170 Q 420 1110 600 1140 Q 760 1170 880 1150 Q 1000 1140 1040 1200" stroke={DAWN} strokeWidth={5} fill="none" opacity={0.45} style={{filter: 'blur(2px)'}} />
			{/* komodin ve saat (05:00) */}
			<rect x={860} y={1080} width={220} height={240} fill="#0b0b12" />
			<AlarmClock x={880} y={985} s={0.36} time="05:00" />
		</svg>
		<Dust seed="wc" box={[300, 900, 500, 450]} n={30} color="#ffdcae" />
		<Grade vignette={0.85} />
		<HookLines pre="VÜCUDUN" lines={['ALARMDAN', '1 SAAT ÖNCE']} accent="UYANIYOR." top={230} size={104} />
	</AbsoluteFill>
);

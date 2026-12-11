// Kelimenin anlamsızlaşması: kanca atölyesi için üç ilk kare taslağı (A, B, C).
// Sinematik dil: motive ışık (sarkıt lamba, banyo ışığı, masa lambası), hacimsel huzme, toz, sığ alan derinliği, gren.
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Grade, Person, SANS} from '../Kit/Look';

export const HAND = '"Caveat", cursive';
export const WARM = '#ffcf8a';

// ---------- Kanca metni: büyük, sade, sıcak vurgu (renkli kutu yok) ----------
export const HookLines: React.FC<{pre?: string; lines: string[]; accent?: string; top?: number; size?: number}> = ({pre, lines, accent, top = 250, size = 96}) => {
	const stroke: React.CSSProperties = {WebkitTextStroke: '9px rgba(0,0,0,0.55)', paintOrder: 'stroke fill', textShadow: '0 8px 40px rgba(0,0,0,0.85)'};
	return (
		<AbsoluteFill style={{top, height: 'auto', alignItems: 'center', textAlign: 'center', pointerEvents: 'none'}}>
			{pre ? <div style={{...stroke, fontFamily: SANS, fontWeight: 600, fontSize: size * 0.36, letterSpacing: '0.32em', color: 'rgba(255,244,228,0.85)', marginBottom: 14, WebkitTextStroke: '5px rgba(0,0,0,0.5)'}}>{pre}</div> : null}
			{lines.map((l) => (
				<div key={l} style={{...stroke, fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.01em', color: '#fff8ee'}}>
					{l}
				</div>
			))}
			{accent ? <div style={{...stroke, fontFamily: SANS, fontWeight: 800, fontSize: size * 1.08, lineHeight: 1.1, color: WARM, textShadow: `0 0 40px ${WARM}55, 0 8px 40px rgba(0,0,0,0.85)`}}>{accent}</div> : null}
		</AbsoluteFill>
	);
};

// Havada asılı toz (ışık huzmesinin içinde)
export const Dust: React.FC<{n?: number; seed: string; box: [number, number, number, number]; color?: string}> = ({n = 60, seed, box, color = '#ffe2b8'}) => {
	const [x, y, w, h] = box;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{new Array(n).fill(0).map((_, i) => {
				const r = 0.8 + random(`${seed}r${i}`) * 2.6;
				const blur = random(`${seed}b${i}`) > 0.75;
				return <circle key={i} cx={x + random(`${seed}x${i}`) * w} cy={y + random(`${seed}y${i}`) * h} r={blur ? r * 2.4 : r} fill={color} opacity={(blur ? 0.18 : 0.55) * random(`${seed}o${i}`)} style={blur ? {filter: 'blur(3px)'} : undefined} />;
			})}
		</svg>
	);
};

// ---------- A: "İçinden 'kaşık' de. Durma." ----------
// Sarkıt lambanın altında masada bir kaşık; havada ışıklı el yazısı "kaşık"; aralarında anlam ipliği.
export const Spoon: React.FC<{x: number; y: number; rot: number; s?: number}> = ({x, y, rot, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<defs>
			<linearGradient id="sp-metal" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#fff6e6" />
				<stop offset="0.35" stopColor="#c9c2b6" />
				<stop offset="0.6" stopColor="#6d6860" />
				<stop offset="1" stopColor="#2c2a27" />
			</linearGradient>
			<radialGradient id="sp-bowl" cx="0.38" cy="0.35" r="0.75">
				<stop offset="0" stopColor="#fffaf0" />
				<stop offset="0.25" stopColor="#d8d0c2" />
				<stop offset="0.7" stopColor="#6f6a62" />
				<stop offset="1" stopColor="#2a2826" />
			</radialGradient>
		</defs>
		{/* gölge */}
		<ellipse cx={30} cy={34} rx={330} ry={34} fill="#000" opacity={0.55} style={{filter: 'blur(14px)'}} />
		{/* sap */}
		<path d="M -330 -6 Q -320 -22 -290 -20 L 40 -9 Q 70 -8 80 0 Q 70 8 40 9 L -290 20 Q -320 22 -330 6 Z" fill="url(#sp-metal)" />
		<path d="M -300 -12 L 30 -5" stroke="#fffaf0" strokeWidth={3} opacity={0.7} strokeLinecap="round" />
		{/* çanak */}
		<ellipse cx={170} cy={0} rx={112} ry={70} fill="url(#sp-bowl)" />
		<ellipse cx={150} cy={-22} rx={46} ry={16} fill="#fffaf0" opacity={0.55} style={{filter: 'blur(4px)'}} />
		<ellipse cx={170} cy={0} rx={112} ry={70} fill="none" stroke="#fff3dc" strokeWidth={2} opacity={0.5} />
	</g>
);

export const HookA: React.FC = () => (
	<AbsoluteFill style={{background: '#07060a', overflow: 'hidden'}}>
		{/* masa yüzeyi: koyu ahşap, lamba havuzu */}
		<AbsoluteFill style={{top: 1080, background: 'linear-gradient(180deg, #2a1d14 0%, #1a120c 40%, #0b0806 100%)'}} />
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35}}>
			{new Array(14).fill(0).map((_, i) => (
				<path key={i} d={`M -20 ${1110 + i * 60 + random(`w${i}`) * 20} Q 540 ${1100 + i * 62 + random(`q${i}`) * 30} 1100 ${1115 + i * 60}`} stroke="#4a3322" strokeWidth={2 + random(`s${i}`) * 3} fill="none" />
			))}
		</svg>
		{/* lamba ışık havuzu ve huzme */}
		<AbsoluteFill style={{background: 'radial-gradient(42% 14% at 52% 62%, rgba(255,196,120,0.55), rgba(255,160,80,0.18) 55%, rgba(0,0,0,0) 100%)'}} />
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,214,150,0.16), rgba(255,200,130,0.05) 60%, rgba(0,0,0,0))', clipPath: 'polygon(44% 0, 58% 0, 92% 64%, 12% 64%)', filter: 'blur(6px)'}} />
		{/* lamba: üstte, kadrajın içinde sarkıt */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<line x1={552} y1={0} x2={552} y2={70} stroke="#111" strokeWidth={4} />
			<path d="M 470 130 Q 552 50 634 130 Z" fill="#1b1713" />
			<ellipse cx={552} cy={132} rx={84} ry={12} fill="#ffe2b0" />
			<ellipse cx={552} cy={132} rx={130} ry={40} fill="#ffcf8a" opacity={0.35} style={{filter: 'blur(18px)'}} />
		</svg>
		<Dust seed="a" box={[200, 140, 680, 1000]} />
		{/* anlam ipliği: kelimeden kaşığa */}
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<path d="M 560 905 C 600 1000, 470 1060, 560 1150" stroke={WARM} strokeWidth={3} fill="none" opacity={0.9} style={{filter: `drop-shadow(0 0 10px ${WARM})`}} />
			<circle cx={560} cy={1150} r={5} fill="#fff2d6" style={{filter: `drop-shadow(0 0 12px ${WARM})`}} />
			<Spoon x={560} y={1220} rot={-8} />
		</svg>
		{/* ışıklı el yazısı kelime */}
		<div style={{position: 'absolute', top: 720, width: '100%', textAlign: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 190, color: '#fff1d8', textShadow: `0 0 30px ${WARM}, 0 0 80px rgba(255,170,80,0.6)`}}>kaşık</div>
		<Grade vignette={0.85} />
		<HookLines pre="İÇİNDEN" lines={['“KAŞIK” DE.']} accent="DURMA." top={250} size={104} />
	</AbsoluteFill>
);

// ---------- B: "Kendi adın hiç yabancı geldi mi?" ----------
// Buğulu banyo aynası; parmakla yazılmış isim buğuyu silmiş, arkada bulanık yansıma.
// "Deniz", parmakla yazılmış gibi (font yok: maske içinde font güvenilir yüklenmiyor)
const FINGER_NAME = [
	'M10,8 L6,182', 'M10,8 C170,0 175,190 6,182',
	'M155,128 L240,124 C245,62 152,58 150,132 C148,192 220,196 252,160',
	'M285,78 L282,184', 'M284,118 C302,62 372,60 376,112 L378,184',
	'M426,86 L424,184', 'M428,34 L428,36',
	'M468,84 L556,82 L466,182 L560,180',
].join(' ');

export const HookB: React.FC = () => {
	const M = {x: 70, y: 520, w: 940, h: 1180};
	const drips = [0.29, 0.37, 0.47, 0.6, 0.7];
	// Yansıma: sıcak tepe ışığı, karanlık banyo, ışığa sırtı dönük kişi (kenar ışığıyla)
	const scene = (
		<g>
			<rect width={M.w} height={M.h} fill="url(#rf-bg)" />
			<ellipse cx={M.w / 2} cy={380} rx={560} ry={380} fill="url(#rf-lamp)" />
			<rect x={40} y={180} width={120} height={700} fill="#3a2f26" opacity={0.6} />
			<rect x={780} y={140} width={140} height={760} fill="#2a221c" opacity={0.7} />
			<Person x={M.w / 2} y={M.h + 260} h={760} noArms fill="#130e0b" rim="#ffd7a0" rimO={0.9} width={1.18} />
		</g>
	);
	return (
		<AbsoluteFill style={{background: '#0a0b0d', overflow: 'hidden'}}>
			{/* fayans duvar, tepeden ışık */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{new Array(13).fill(0).map((_, r) => new Array(8).fill(0).map((__, c) => <rect key={`${r}-${c}`} x={c * 140 - 20} y={r * 150} width={136} height={146} fill="#15191e" />))}
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(70% 26% at 50% 18%, rgba(255,214,160,0.28), rgba(0,0,0,0) 70%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="rf-bg" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#b08f6c" />
						<stop offset="0.45" stopColor="#5e4a3a" />
						<stop offset="1" stopColor="#0f0c0a" />
					</linearGradient>
					<radialGradient id="rf-lamp">
						<stop offset="0" stopColor="#fff0d0" stopOpacity={0.95} />
						<stop offset="0.4" stopColor="#ffc98a" stopOpacity={0.45} />
						<stop offset="1" stopColor="#ffb070" stopOpacity={0} />
					</radialGradient>
					<filter id="rf-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={22} /></filter>
					<filter id="rf-sharp"><feGaussianBlur stdDeviation={2.5} /></filter>
					<filter id="fog-n" x="0" y="0" width="100%" height="100%">
						<feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={7} />
						<feColorMatrix type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.9  0 0 0 0 0.92  0 0 0 0.38 0.02" />
					</filter>
					{/* parmağın sildiği yerler: isim + damlalar */}
					<mask id="wiped">
						<rect width={M.w} height={M.h} fill="black" />
						{/* parmakla yazılmış isim: kalın, yuvarlak uçlu çizgiler */}
						<g transform="translate(185 300) scale(1.08) skewX(-8)" fill="none" stroke="white" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round">
							<path d={FINGER_NAME} />
						</g>
						{drips.map((p, i) => {
							const len = 90 + random(`d${i}`) * 170;
							return (
								<g key={i}>
									<rect x={M.w * p - 3} y={500} width={6} height={len} rx={3} fill="white" opacity={0.85} />
									<circle cx={M.w * p} cy={500 + len} r={9} fill="white" />
								</g>
							);
						})}
					</mask>
					<mask id="fogged">
						<rect width={M.w} height={M.h} fill="white" />
						<rect width={M.w} height={M.h} fill="black" mask="url(#wiped)" />
					</mask>
				</defs>
				<g transform={`translate(${M.x} ${M.y})`}>
					{/* çerçeve gölgesi */}
					<rect x={-12} y={-12} width={M.w + 24} height={M.h + 24} rx={20} fill="#1c2025" />
					<svg width={M.w} height={M.h} overflow="hidden">
						{/* buğunun arkasındaki bulanık yansıma */}
						<g filter="url(#rf-soft)">{scene}</g>
						{/* buğu: yarı saydam, dokulu */}
						<g mask="url(#fogged)">
							<rect width={M.w} height={M.h} fill="rgba(205,210,215,0.3)" />
							<rect width={M.w} height={M.h} filter="url(#fog-n)" />
						</g>
						{/* silinen harflerin içinden net yansıma */}
						<g mask="url(#wiped)">
							<g filter="url(#rf-sharp)">{scene}</g>
							<rect width={M.w} height={M.h} fill="rgba(255,236,205,0.14)" />
						</g>
					</svg>
					{/* ayna kenarında ince parıltı */}
					<rect x={0} y={0} width={M.w} height={M.h} rx={6} fill="none" stroke="rgba(255,235,210,0.35)" strokeWidth={3} />
				</g>
			</svg>
			<Grade vignette={0.85} />
			<HookLines pre="KENDİ ADIN HİÇ" lines={['YABANCI']} accent="GELDİ Mİ?" top={190} size={104} />
		</AbsoluteFill>
	);
};

// ---------- C: "Bu kelime hep böyle miydi?" ----------
// Gece masası, masa lambası; defterde satır satır "kalem"; alt satırlarda harfler çözülüyor.
export const HookC: React.FC = () => {
	const rows = 11;
	return (
		<AbsoluteFill style={{background: '#08070a', overflow: 'hidden'}}>
			{/* masa */}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #120d0a 0%, #1d1510 60%, #0a0706 100%)'}} />
			{/* masa lambası ışığı (sol üstten) */}
			<AbsoluteFill style={{background: 'radial-gradient(55% 35% at 30% 52%, rgba(255,200,130,0.45), rgba(255,160,80,0.12) 55%, rgba(0,0,0,0) 80%)'}} />
			{/* defter: hafif perspektifle */}
			<div style={{position: 'absolute', left: 120, top: 640, width: 840, height: 1080, transform: 'perspective(1600px) rotateX(18deg) rotateZ(-4deg)', transformOrigin: '50% 30%'}}>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #f3ead9 0%, #e6dac3 60%, #cdbfa6 100%)', borderRadius: 6, boxShadow: '0 40px 80px rgba(0,0,0,0.7)'}} />
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(60% 50% at 22% 18%, rgba(255,226,180,0.55), rgba(0,0,0,0) 70%), radial-gradient(90% 80% at 20% 15%, rgba(0,0,0,0) 40%, rgba(25,15,6,0.72) 100%)', borderRadius: 6}} />
				{/* satır çizgileri */}
				<svg width={840} height={1080} style={{position: 'absolute', inset: 0}}>
					<line x1={110} y1={0} x2={110} y2={1080} stroke="#e0807a" strokeWidth={2} opacity={0.6} />
					{new Array(rows + 2).fill(0).map((_, i) => (
						<line key={i} x1={0} y1={90 + i * 86} x2={840} y2={90 + i * 86} stroke="#8fa9c9" strokeWidth={2} opacity={0.45} />
					))}
				</svg>
				{/* el yazısı satırlar: aşağı indikçe harfler dağılıyor */}
				{new Array(rows).fill(0).map((_, i) => {
					const k = Math.max(0, (i - 5) / (rows - 6)); // 0 → 1 çözülme
					return (
						<div key={i} style={{position: 'absolute', left: 140, top: 18 + i * 86, display: 'flex', gap: 4 + k * 26, fontFamily: HAND, fontWeight: 600, fontSize: 74, color: '#1c2a55', opacity: 0.92 - k * 0.25}}>
							{'kalem'.split('').map((ch, j) => (
								<span key={j} style={{display: 'inline-block', transform: `translateY(${(random(`cy${i}${j}`) - 0.5) * 30 * k}px) rotate(${(random(`cr${i}${j}`) - 0.5) * 40 * k}deg)`, opacity: 1 - k * random(`co${i}${j}`) * 0.6}}>
									{ch}
								</span>
							))}
						</div>
					);
				})}
			</div>
			{/* kalem (nesne): sağ alttan defterin üstüne */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<g transform="translate(760 1560) rotate(-38)">
					<ellipse cx={20} cy={40} rx={260} ry={20} fill="#000" opacity={0.5} style={{filter: 'blur(10px)'}} />
					<rect x={-240} y={-14} width={420} height={28} rx={8} fill="#1f2a44" />
					<rect x={-240} y={-14} width={420} height={8} rx={4} fill="#5a6c94" opacity={0.7} />
					<path d="M 180 -14 L 240 0 L 180 14 Z" fill="#c9b48a" />
					<path d="M 226 -3 L 240 0 L 226 3 Z" fill="#222" />
				</g>
			</svg>
			<Dust seed="c" box={[80, 600, 700, 700]} n={40} />
			<Grade vignette={0.85} />
			<HookLines lines={['BU KELİME', 'HEP BÖYLE']} accent="MİYDİ?" top={230} size={108} />
		</AbsoluteFill>
	);
};

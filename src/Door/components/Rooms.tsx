import React from 'react';
import {random} from 'remotion';

// Ev içi mekânlar (1080x1920 vektör). Mutfak sıcak öğleden sonra ışığında, salon daha serin.

export const Kitchen: React.FC<{glass?: number; phone?: number; frame?: number}> = ({glass = 1, phone = 1, frame = 0}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		<defs>
			<linearGradient id="k-wall" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#f1e2c9" />
				<stop offset="1" stopColor="#c9b291" />
			</linearGradient>
			<linearGradient id="k-cab" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#9db096" />
				<stop offset="1" stopColor="#7e9178" />
			</linearGradient>
			<linearGradient id="k-counter" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#c99a64" />
				<stop offset="1" stopColor="#9a6e42" />
			</linearGradient>
			<linearGradient id="k-sky" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stopColor="#ffe9bf" />
				<stop offset="1" stopColor="#ffcf8f" />
			</linearGradient>
			<linearGradient id="k-beam" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stopColor="#fff1cc" stopOpacity={0.55} />
				<stop offset="1" stopColor="#fff1cc" stopOpacity={0} />
			</linearGradient>
			<linearGradient id="k-fridge" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stopColor="#e9e6df" />
				<stop offset="1" stopColor="#b9b4aa" />
			</linearGradient>
			<filter id="k-blur">
				<feGaussianBlur stdDeviation="18" />
			</filter>
			<pattern id="k-tile" width="70" height="36" patternUnits="userSpaceOnUse">
				<rect width="70" height="36" fill="#efe9de" />
				<rect x="0" y="0" width="70" height="2" fill="#d8cfbf" />
				<rect x="0" y="18" width="70" height="2" fill="#d8cfbf" />
				<rect x="34" y="0" width="2" height="18" fill="#d8cfbf" />
				<rect x="0" y="18" width="2" height="18" fill="#d8cfbf" />
			</pattern>
		</defs>
		<rect width="1080" height="1920" fill="url(#k-wall)" />
		{/* pencere */}
		<rect x="90" y="330" width="430" height="560" rx="6" fill="url(#k-sky)" />
		<rect x="90" y="330" width="430" height="560" rx="6" fill="none" stroke="#fbf6ee" strokeWidth="22" />
		<rect x="296" y="330" width="16" height="560" fill="#fbf6ee" />
		<rect x="90" y="600" width="430" height="14" fill="#fbf6ee" />
		<circle cx="200" cy="440" r="70" fill="#fff6dc" opacity={0.8} filter="url(#k-blur)" />
		{/* dış bitki silueti */}
		<path d="M 100 890 C 140 760, 180 720, 230 700 C 220 760, 200 820, 210 890 Z" fill="#c9a36a" opacity={0.35} />
		{/* üst dolaplar */}
		<rect x="580" y="280" width="470" height="420" rx="6" fill="url(#k-cab)" />
		<rect x="600" y="300" width="205" height="380" rx="4" fill="none" stroke="#6f8269" strokeWidth="4" />
		<rect x="825" y="300" width="205" height="380" rx="4" fill="none" stroke="#6f8269" strokeWidth="4" />
		<rect x="785" y="460" width="8" height="70" rx="4" fill="#d9c9a5" />
		<rect x="837" y="460" width="8" height="70" rx="4" fill="#d9c9a5" />
		{/* fayans */}
		<rect x="0" y="900" width="1080" height="300" fill="url(#k-tile)" opacity={0.95} />
		{/* tezgâh */}
		<rect x="0" y="1180" width="1080" height="40" fill="url(#k-counter)" />
		<rect x="0" y="1220" width="1080" height="700" fill="url(#k-cab)" />
		{new Array(4).fill(0).map((_, i) => (
			<g key={i}>
				<rect x={20 + i * 270} y="1250" width="240" height="560" rx="6" fill="none" stroke="#6f8269" strokeWidth="4" />
				<rect x={120 + i * 270} y="1280" width="40" height="8" rx="4" fill="#d9c9a5" />
			</g>
		))}
		{/* su ısıtıcı */}
		<path d="M 640 1180 L 650 1050 Q 700 1030 750 1050 L 760 1180 Z" fill="#ddd8cf" />
		<path d="M 755 1080 Q 800 1090 790 1140" stroke="#bdb6aa" strokeWidth="12" fill="none" />
		<rect x="672" y="1030" width="56" height="16" rx="8" fill="#6d6a64" />
		{/* saksı bitkisi */}
		<rect x="880" y="1100" width="110" height="80" rx="10" fill="#c46f4c" />
		{[[-40, -120], [0, -150], [40, -115], [-20, -90], [30, -80]].map(([dx, dy], i) => (
			<ellipse key={i} cx={935 + dx} cy={1100 + dy * 0.7} rx="22" ry="54" fill={i % 2 ? '#5f8a58' : '#4c7447'} transform={`rotate(${dx * 0.8} ${935 + dx} ${1100 + dy * 0.7})`} />
		))}
		{/* su bardağı */}
		<g opacity={glass}>
			<path d="M 430 1180 L 422 1070 L 488 1070 L 480 1180 Z" fill="#dff1f6" opacity={0.55} stroke="#fff" strokeWidth="3" />
			<path d="M 428 1110 L 482 1110 L 480 1180 L 430 1180 Z" fill="#9fd6e8" opacity={0.6} />
			<rect x="436" y="1078" width="6" height="90" fill="#fff" opacity={0.6} />
		</g>
		{/* telefon */}
		<g opacity={phone}>
			<rect x="230" y="1166" width="130" height="16" rx="6" fill="#1f2328" />
			<rect x="236" y="1164" width="118" height="5" rx="2" fill="#3b4048" />
		</g>
		{/* güneş huzmesi */}
		<polygon points="90,330 520,330 1080,1500 520,1920" fill="url(#k-beam)" opacity={0.55 + 0.05 * Math.sin(frame / 40)} />
		{/* toz zerreleri */}
		{new Array(40).fill(0).map((_, i) => {
			const x = 300 + random(`kd${i}`) * 600 + Math.sin(frame / 50 + i) * 12;
			const y = 500 + ((random(`ky${i}`) * 1100 + frame * 0.4) % 1100);
			return <circle key={i} cx={x} cy={y} r={1.5 + random(`kr${i}`) * 2} fill="#fff6dc" opacity={0.5} />;
		})}
	</svg>
);

export const LivingRoom: React.FC<{frame?: number; focus?: number[]}> = ({frame = 0, focus = []}) => {
	// focus: [kanepe, lamba, tv, pencere] vurgusu (0..1)
	const f = (i: number) => focus[i] ?? 0;
	return (
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="l-wall" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#cbd3d6" />
					<stop offset="1" stopColor="#8d989e" />
				</linearGradient>
				<linearGradient id="l-floor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#8a6b4f" />
					<stop offset="1" stopColor="#4f3b2a" />
				</linearGradient>
				<linearGradient id="l-sofa" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#5f7486" />
					<stop offset="1" stopColor="#40505e" />
				</linearGradient>
				<linearGradient id="l-sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#dbe9f4" />
					<stop offset="1" stopColor="#a9c6dd" />
				</linearGradient>
				<radialGradient id="l-lamp" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#ffd9a0" stopOpacity={0.7} />
					<stop offset="1" stopColor="#ffd9a0" stopOpacity={0} />
				</radialGradient>
				<filter id="l-glow">
					<feGaussianBlur stdDeviation="16" />
				</filter>
			</defs>
			<rect width="1080" height="1920" fill="url(#l-wall)" />
			{/* pencere ve perde */}
			<rect x="620" y="300" width="380" height="640" fill="url(#l-sky)" />
			<rect x="620" y="300" width="380" height="640" fill="none" stroke="#eef2f4" strokeWidth="18" />
			<rect x="804" y="300" width="12" height="640" fill="#eef2f4" />
			<path d="M 580 270 C 600 500, 590 800, 620 980 L 680 980 C 650 760, 660 480, 640 270 Z" fill="#e8e1d6" />
			<path d="M 1060 270 C 1040 500, 1050 800, 1020 980 L 960 980 C 990 760, 980 480, 1000 270 Z" fill="#e8e1d6" />
			<rect x="560" y="258" width="520" height="12" rx="6" fill="#6b625a" />
			{f(3) > 0 ? <rect x="600" y="280" width="420" height="680" fill="none" stroke="#fff" strokeWidth={6} opacity={f(3) * 0.8} filter="url(#l-glow)" /> : null}
			{/* raf ve kitaplar */}
			<rect x="80" y="420" width="380" height="16" fill="#6d5643" />
			<rect x="80" y="620" width="380" height="16" fill="#6d5643" />
			{[0, 1].map((r) =>
				new Array(9).fill(0).map((_, i) => (
					<rect key={`${r}${i}`} x={96 + i * 38} y={420 - 120 + r * 200 + (i % 3) * 8} width={30} height={120 - (i % 3) * 8} fill={['#b35d4c', '#3f6075', '#d3b46a', '#6e8a63', '#8a7f74'][(i + r) % 5]} />
				)),
			)}
			{/* zemin */}
			<rect x="0" y="1300" width="1080" height="620" fill="url(#l-floor)" />
			<ellipse cx="560" cy="1620" rx="480" ry="140" fill="#b9a993" opacity={0.6} />
			{/* TV ünitesi */}
			<rect x="60" y="1060" width="420" height="240" rx="8" fill="#5a4636" />
			<rect x="90" y="760" width="360" height="220" rx="10" fill="#15181b" />
			<rect x="104" y="774" width="332" height="192" rx="6" fill="#20262c" />
			<rect x="104" y="774" width="332" height="192" rx="6" fill="#9cc3e6" opacity={0.06 + f(2) * 0.25} />
			<rect x="255" y="980" width="30" height="80" fill="#2a2522" />
			{/* lambader */}
			<circle cx="560" cy="760" r="160" fill="url(#l-lamp)" opacity={0.6 + f(1) * 0.4} />
			<path d="M 500 700 L 620 700 L 600 800 L 520 800 Z" fill="#f2e2c4" />
			<rect x="556" y="800" width="8" height="500" fill="#3b342e" />
			<ellipse cx="560" cy="1300" rx="60" ry="12" fill="#2c2724" />
			{/* kanepe */}
			<rect x="180" y="1240" width="820" height="200" rx="40" fill="url(#l-sofa)" />
			<rect x="220" y="1150" width="740" height="150" rx="36" fill="#6a8091" />
			<rect x="150" y="1200" width="100" height="240" rx="40" fill="#53677a" />
			<rect x="930" y="1200" width="100" height="240" rx="40" fill="#53677a" />
			<rect x="300" y="1170" width="160" height="110" rx="22" fill="#d6b06a" transform="rotate(-6 380 1225)" />
			{f(0) > 0 ? <rect x="150" y="1140" width="880" height="310" rx="50" fill="none" stroke="#fff" strokeWidth={6} opacity={f(0) * 0.8} filter="url(#l-glow)" /> : null}
			{f(1) > 0 ? <circle cx="560" cy="750" r="90" fill="none" stroke="#fff" strokeWidth={6} opacity={f(1) * 0.8} filter="url(#l-glow)" /> : null}
			{f(2) > 0 ? <rect x="80" y="750" width="380" height="240" rx="14" fill="none" stroke="#fff" strokeWidth={6} opacity={f(2) * 0.8} filter="url(#l-glow)" /> : null}
			{/* pencereden serin ışık */}
			<polygon points="620,300 1000,300 700,1920 120,1920" fill="#e8f2fa" opacity={0.08 + 0.02 * Math.sin(frame / 50)} />
		</svg>
	);
};

// Salondan mutfağa bakan kapı eşiği: sıcak ışık eşikten taşar.
export const DOOR = {x: 300, y: 380, w: 480, h: 1120};
export const Doorway: React.FC<{frame?: number; kitchenGlow?: number; children?: React.ReactNode; inner?: React.ReactNode; threshold?: number}> = ({frame = 0, kitchenGlow = 1, children, inner, threshold = 0}) => (
	<div style={{position: 'absolute', inset: 0}}>
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			<defs>
				<linearGradient id="d-wall" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stopColor="#7f8b92" />
					<stop offset="0.5" stopColor="#a5afb4" />
					<stop offset="1" stopColor="#6f7a80" />
				</linearGradient>
				<linearGradient id="d-floor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#7d6048" />
					<stop offset="1" stopColor="#3b2c20" />
				</linearGradient>
				<linearGradient id="d-spill" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffcf8f" stopOpacity={0.55} />
					<stop offset="1" stopColor="#ffcf8f" stopOpacity={0} />
				</linearGradient>
				<filter id="d-glow">
					<feGaussianBlur stdDeviation="22" />
				</filter>
			</defs>
			<rect width="1080" height="1920" fill="url(#d-wall)" />
			<rect y={DOOR.y + DOOR.h} width="1080" height={1920 - DOOR.y - DOOR.h} fill="url(#d-floor)" />
			{/* tablo ve anahtar */}
			<rect x="850" y="620" width="160" height="210" fill="#e9e3d8" stroke="#3b342e" strokeWidth="8" />
			<path d="M 870 800 L 920 720 L 960 770 L 990 740 L 990 810 L 870 810 Z" fill="#9cb3c4" />
			<rect x="830" y="960" width="40" height="64" rx="6" fill="#e7e2da" />
		</svg>
		{/* kapı açıklığı: içeride mutfak */}
		<div style={{position: 'absolute', left: DOOR.x, top: DOOR.y, width: DOOR.w, height: DOOR.h, overflow: 'hidden', background: '#f1e2c9'}}>
			<div style={{position: 'absolute', left: -DOOR.x - 90, top: -DOOR.y + 40, width: 1080, height: 1920, transform: 'scale(0.82)', transformOrigin: `${DOOR.x + 330}px ${DOOR.y + 400}px`}}>
				<Kitchen frame={frame} />
			</div>
			{inner}
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(0,0,0,0.25), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.3))'}} />
		</div>
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
			{/* kasa */}
			<rect x={DOOR.x - 36} y={DOOR.y - 36} width={DOOR.w + 72} height={DOOR.h + 36} fill="none" stroke="#f1ede6" strokeWidth="36" />
			<rect x={DOOR.x - 56} y={DOOR.y - 56} width={DOOR.w + 112} height={DOOR.h + 56} fill="none" stroke="#000" strokeOpacity={0.15} strokeWidth="6" />
			{/* eşik */}
			<rect x={DOOR.x - 20} y={DOOR.y + DOOR.h - 6} width={DOOR.w + 40} height="22" fill="#c9b08a" />
			{/* sıcak ışık taşması */}
			<polygon points={`${DOOR.x},${DOOR.y + DOOR.h + 10} ${DOOR.x + DOOR.w},${DOOR.y + DOOR.h + 10} ${DOOR.x + DOOR.w + 260},1920 ${DOOR.x - 260},1920`} fill="url(#d-spill)" opacity={kitchenGlow} />
			<rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={DOOR.h} fill="#ffd9a0" opacity={0.12 * kitchenGlow} filter="url(#d-glow)" />
			{/* eşik çizgisi: zihinsel sınır metaforu */}
			{threshold > 0 ? (
				<g opacity={threshold}>
					<rect x={DOOR.x + 4} y={DOOR.y} width={DOOR.w - 8} height={DOOR.h} fill="#fff" opacity={0.06} />
					<rect x={DOOR.x - 20} y={DOOR.y + DOOR.h - 6} width={DOOR.w + 40} height="22" fill="#fff6dc" filter="url(#d-glow)" />
					<rect x={DOOR.x - 20} y={DOOR.y + DOOR.h - 2} width={DOOR.w + 40} height="6" fill="#fff6dc" />
				</g>
			) : null}
		</svg>
		{children}
	</div>
);

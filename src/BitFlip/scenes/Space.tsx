import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, ease, logLerp, Stars, Tag} from '../components/Look';
import {C, SANS} from '../constants';

// Sahne 4 (33.42–46.12 sn): uzay → Dünya → kozmik parçacık → ikincil parçacık sağanağı → yeryüzüne iniş
export const SPACE_SHOTS = {earth: 0, ray: 76, hit: 150, shower: 150, descend: 285, end: 381};
const S = SPACE_SHOTS;

const Earth: React.FC<{cx: number; cy: number; r: number; frame: number}> = ({cx, cy, r, frame}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
		<defs>
			<radialGradient id="sp-ocean" cx="0.62" cy="0.35" r="0.75">
				<stop offset="0" stopColor="#2f6fb0" />
				<stop offset="0.55" stopColor="#123a66" />
				<stop offset="1" stopColor="#030b18" />
			</radialGradient>
			<radialGradient id="sp-shade" cx="0.7" cy="0.2" r="0.9">
				<stop offset="0.35" stopColor="#000" stopOpacity={0} />
				<stop offset="1" stopColor="#000" stopOpacity={0.85} />
			</radialGradient>
			<clipPath id="sp-clip">
				<circle cx={cx} cy={cy} r={r} />
			</clipPath>
			<filter id="sp-land" x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.0016" numOctaves={4} seed={5} />
				<feColorMatrix type="matrix" values="0 0 0 0 0.20  0 0 0 0 0.27  0 0 0 0 0.16  0 0 0 9 -4.6" />
			</filter>
			<filter id="sp-cloud" x="0" y="0" width="100%" height="100%">
				<feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves={5} seed={11} />
				<feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 6 -3.1" />
			</filter>
			<filter id="sp-atmo" x="-20%" y="-20%" width="140%" height="140%">
				<feGaussianBlur stdDeviation="22" />
			</filter>
		</defs>
		{/* atmosfer parıltısı */}
		<circle cx={cx} cy={cy} r={r + 10} fill="none" stroke={C.atmo} strokeWidth={50} opacity={0.55} filter="url(#sp-atmo)" />
		<circle cx={cx} cy={cy} r={r} fill="url(#sp-ocean)" />
		<g clipPath="url(#sp-clip)">
			<rect x={cx - r - 400 + frame * 0.6} y={cy - r} width={2 * r + 800} height={2 * r} filter="url(#sp-land)" />
			<rect x={cx - r - 600 + frame * 0.9} y={cy - r} width={2 * r + 1200} height={2 * r} filter="url(#sp-cloud)" opacity={0.45} />
			<circle cx={cx} cy={cy} r={r} fill="url(#sp-shade)" />
		</g>
		{/* ince mavi atmosfer katmanı */}
		<circle cx={cx} cy={cy} r={r + 3} fill="none" stroke="#9fd0ff" strokeWidth={5} opacity={0.75} />
		<circle cx={cx} cy={cy} r={r + 12} fill="none" stroke="#5aa8ff" strokeWidth={14} opacity={0.25} />
	</svg>
);

// Sağanak: dallanan ikincil parçacık izleri (temsili). Yavaş çekimde büyür.
type Seg = {x1: number; y1: number; x2: number; y2: number; t0: number; d: number; depth: number; warm: boolean};
const buildShower = (): Seg[] => {
	const out: Seg[] = [];
	const grow = (x: number, y: number, a: number, depth: number, t0: number, id: string) => {
		const L = 300 * Math.pow(0.8, depth) * (0.8 + random(`L${id}`) * 0.4);
		const x2 = x + Math.sin(a) * L;
		const y2 = y + Math.cos(a) * L;
		const d = 0.16 + depth * 0.02;
		out.push({x1: x, y1: y, x2, y2, t0, d, depth, warm: random(`w${id}`) > 0.8});
		if (depth >= 6 || (depth >= 4 && random(`e${id}`) > 0.7)) return;
		const n = depth < 2 ? 3 : random(`n${id}`) > 0.5 ? 2 : 1;
		for (let k = 0; k < n; k++) {
			const spread = (k - (n - 1) / 2) * (0.3 + random(`s${id}${k}`) * 0.25) + (random(`j${id}${k}`) - 0.5) * 0.35;
			grow(x2, y2, a + spread, depth + 1, t0 + d, `${id}${k}`);
		}
	};
	grow(540, 330, 0, 0, 0, 'r');
	return out;
};

const Shower: React.FC<{t: number}> = ({t}) => {
	const segs = useMemo(buildShower, []);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<filter id="sh-glow" x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="5" />
				</filter>
			</defs>
			{segs.map((s, i) => {
				const p = Math.max(0, Math.min(1, (t - s.t0) / s.d));
				if (p <= 0) return null;
				const x = s.x1 + (s.x2 - s.x1) * p;
				const y = s.y1 + (s.y2 - s.y1) * p;
				const col = s.warm ? '#ffd7a8' : C.particle;
				const o = 0.8 - s.depth * 0.08;
				return (
					<g key={i}>
						<line x1={s.x1} y1={s.y1} x2={x} y2={y} stroke={col} strokeOpacity={o * 0.5} strokeWidth={1.6} />
						{p < 1 || s.depth >= 4 ? <circle cx={x} cy={y} r={3.5} fill="#fff" opacity={o} /> : null}
						{p < 1 ? <circle cx={x} cy={y} r={10} fill={col} opacity={o * 0.5} filter="url(#sh-glow)" /> : null}
					</g>
				);
			})}
		</svg>
	);
};

const Label: React.FC<{x: number; y: number; text: string; o: number; align?: 'left' | 'right'}> = ({x, y, text, o, align = 'left'}) => (
	<div style={{position: 'absolute', left: align === 'left' ? x : undefined, right: align === 'right' ? 1080 - x : undefined, top: y, opacity: o, fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', whiteSpace: 'nowrap', textShadow: '0 2px 12px #000'}}>
		{text}
	</div>
);

// Bulutlar, şehir ve bina katmanlarından geçerek iniş
const Descent: React.FC<{t: number; frame: number}> = ({t, frame}) => {
	const clouds = useMemo(() => new Array(26).fill(0).map((_, i) => ({x: random(`cx${i}`) * 1600 - 260, y: random(`cy${i}`) * 2400 - 240, r: 200 + random(`cr${i}`) * 380, z: random(`cz${i}`)})), []);
	const lights = useMemo(() => new Array(1400).fill(0).map((_, i) => ({x: (random(`lx${i}`) - 0.5) * 3000, y: (random(`ly${i}`) - 0.5) * 3000, w: random(`lw${i}`) > 0.85 ? '#ffd9a0' : '#cfe3ff'})), []);
	const cloudS = logLerp(0.6, 6, interpolate(t, [0, 0.5], [0, 1], clamp));
	const cloudO = interpolate(t, [0, 0.08, 0.4, 0.55], [0, 1, 1, 0], clamp);
	const cityS = logLerp(0.35, 4, interpolate(t, [0.35, 0.92], [0, 1], clamp));
	const cityO = interpolate(t, [0.35, 0.5, 0.85, 0.95], [0, 1, 1, 0], clamp);
	const winO = interpolate(t, [0.82, 0.95], [0, 1], clamp);
	const winS = logLerp(0.5, 3.2, interpolate(t, [0.82, 1], [0, 1], clamp));
	return (
		<AbsoluteFill style={{background: interpolate(t, [0, 0.5], [0, 1], clamp) > 0.5 ? '#04070b' : '#0a1626'}}>
			{/* şehir ışıkları (yukarıdan) */}
			<AbsoluteFill style={{opacity: cityO, transform: `scale(${cityS})`, transformOrigin: '540px 960px'}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{/* sokak ızgarası */}
					{new Array(30).fill(0).map((_, i) => (
						<g key={i} opacity={0.12}>
							<line x1={-1000} x2={2080} y1={-500 + i * 100} y2={-500 + i * 100} stroke="#ffcf8a" strokeWidth={2} />
							<line y1={-1000} y2={2920} x1={-1000 + i * 120} x2={-1000 + i * 120} stroke="#ffcf8a" strokeWidth={2} />
						</g>
					))}
					{lights.map((l, i) => (
						<circle key={i} cx={540 + l.x} cy={960 + l.y} r={2.4} fill={l.w} opacity={0.6 + 0.4 * Math.sin(i + frame / 9)} />
					))}
					{/* hedef bina */}
					<rect x={500} y={920} width={80} height={80} fill="#1c2630" stroke="#8fc5bb" strokeWidth={2} />
					<rect x={520} y={940} width={40} height={40} fill="#9fe0d0" opacity={0.7} />
				</svg>
			</AbsoluteFill>
			{/* bulutlar */}
			<AbsoluteFill style={{opacity: cloudO, transform: `scale(${cloudS})`, transformOrigin: '540px 960px'}}>
				{clouds.map((c, i) => (
					<div key={i} style={{position: 'absolute', left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 1.4, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(${150 + c.z * 60},${165 + c.z * 60},${190 + c.z * 40},0.55), rgba(0,0,0,0))`}} />
				))}
			</AbsoluteFill>
			{/* pencere: içeride bilgisayar ışığı */}
			<AbsoluteFill style={{opacity: winO, transform: `scale(${winS})`, transformOrigin: '540px 960px', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{width: 520, height: 640, background: `radial-gradient(60% 50% at 50% 60%, ${C.phosphor}55, #071510 70%)`, border: '18px solid #1a201f', boxShadow: '0 0 0 2000px #05080a'}} />
			</AbsoluteFill>
			{/* takip edilen parçacık */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
				<div style={{position: 'relative', width: 10, height: 10}}>
					<div style={{position: 'absolute', left: 3, bottom: 6, width: 4, height: 140, background: `linear-gradient(0deg, ${C.particle}, rgba(0,0,0,0))`, opacity: 0.55}} />
					<div style={{width: 10, height: 10, borderRadius: 5, background: '#fff', boxShadow: `0 0 18px 6px ${C.particle}88`}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const Space: React.FC = () => {
	const frame = useCurrentFrame();
	// A: yıldız → Dünya yükselir
	const rise = ease(interpolate(frame, [0, S.ray], [0, 1], clamp));
	const approach = ease(interpolate(frame, [S.ray, S.hit], [0, 1], clamp));
	const earthR = 1700 + approach * 900;
	const earthTop = interpolate(rise, [0, 1], [2100, 1220]) + approach * 160;
	const showerT = interpolate(frame, [S.shower, S.descend], [0, 1.25], clamp);
	const showerO = interpolate(frame, [S.shower, S.shower + 12, S.descend - 6, S.descend + 6], [0, 1, 1, 0], clamp);
	const rot = interpolate(frame, [S.shower, S.descend], [-22, 18], clamp);
	const descendT = interpolate(frame, [S.descend, S.end], [0, 1], clamp);
	// birincil parçacık (soluk, ince; lazer değil)
	const pp = interpolate(frame, [S.ray, S.hit], [0, 1], clamp);
	const px = interpolate(pp, [0, 1], [180, 560]);
	const py = interpolate(pp, [0, 1], [300, earthTop - 30]);
	const flash = interpolate(frame, [S.hit - 2, S.hit, S.hit + 14], [0, 1, 0], clamp);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{frame < S.shower + 12 ? (
				<AbsoluteFill>
					<Stars count={320} seed="sp" opacity={interpolate(frame, [0, 24], [0.2, 1], clamp)} />
					<div style={{position: 'absolute', left: 536, top: 956, width: 8, height: 8, borderRadius: 4, background: '#fff', boxShadow: '0 0 30px 10px rgba(200,225,255,0.6)', opacity: interpolate(frame, [0, 40], [1, 0.5], clamp)}} />
					<Earth cx={540} cy={earthTop + earthR} r={earthR} frame={frame} />
					{frame >= S.ray ? (
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
							<line x1={px - (px - 180) * 0.35} y1={py - (py - 300) * 0.35} x2={px} y2={py} stroke={C.particle} strokeOpacity={0.35} strokeWidth={2} />
							<circle cx={px} cy={py} r={5} fill="#fff" />
							<circle cx={px} cy={py} r={16} fill={C.particle} opacity={0.25 + flash * 0.6} />
						</svg>
					) : null}
					<Label x={px + 30} y={py - 60} text="kozmik parçacık" o={interpolate(frame, [S.ray + 10, S.ray + 22, S.hit - 6, S.hit], [0, 1, 1, 0], clamp)} />
				</AbsoluteFill>
			) : null}
			{/* sağanak: atmosferin yan kesiti */}
			{frame >= S.shower && frame < S.descend + 8 ? (
				<AbsoluteFill style={{opacity: showerO}}>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, #000 0%, #050d1c 20%, #0d2140 55%, #1b3a63 80%, #2a4a70 100%)'}} />
					<Stars count={120} seed="sh" opacity={0.5} h={700} />
					<AbsoluteFill style={{perspective: 1400}}>
						<AbsoluteFill style={{transform: `rotateY(${rot}deg) rotateX(8deg)`, transformOrigin: '540px 330px'}}>
							<Shower t={showerT} />
						</AbsoluteFill>
					</AbsoluteFill>
					{/* bulut tabanı */}
					<AbsoluteFill style={{top: 1500, background: 'radial-gradient(80% 60% at 50% 100%, rgba(180,195,215,0.35), rgba(0,0,0,0))'}} />
					<div style={{position: 'absolute', left: 520, top: 320, width: 40, height: 40, borderRadius: 20, background: '#fff', opacity: flash, boxShadow: '0 0 60px 30px rgba(200,225,255,0.6)'}} />
					<Label x={600} y={290} text="atmosferle etkileşim" o={interpolate(frame, [S.shower + 6, S.shower + 18, S.shower + 60, S.shower + 70], [0, 1, 1, 0], clamp)} />
					<Label x={540} y={1240} text="ikincil parçacıklar" o={interpolate(frame, [S.shower + 70, S.shower + 84, S.descend - 10, S.descend], [0, 1, 1, 0], clamp)} align="right" />
				</AbsoluteFill>
			) : null}
			{frame >= S.descend ? (
				<AbsoluteFill style={{opacity: interpolate(frame, [S.descend, S.descend + 8], [0, 1], clamp)}}>
					<Descent t={descendT} frame={frame} />
				</AbsoluteFill>
			) : null}
			<Tag text="Temsili görselleştirme" />
		</AbsoluteFill>
	);
};

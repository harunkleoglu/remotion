import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C, clamp, ease, Embers, lerp, mix, Person, SANS, SERIF} from './Look';

const F = (f: number) => f / 30;

// ---------- Tüyler diken diken ----------
export const Goosebumps: React.FC<{rise: (f: number) => number; push?: (f: number) => number}> = ({rise, push = () => 1}) => {
	const frame = useCurrentFrame();
	const r = rise(frame);
	const hairs = useMemo(
		() =>
			new Array(230).fill(0).map((_, i) => ({
				u: random(`hu${i}`),
				v: random(`hv${i}`),
				len: 26 + random(`hl${i}`) * 30,
				d: random(`hd${i}`) * 0.25,
			})),
		[],
	);
	// kol: sol alttan sağ üste uzanan geniş şerit
	const A = {x: -200, y: 1200};
	const B = {x: 1280, y: 780};
	const nx = -(B.y - A.y);
	const ny = B.x - A.x;
	const nl = Math.hypot(nx, ny);
	const N = {x: nx / nl, y: ny / nl}; // kolun üst yüzeyine dik
	const T = {x: (B.x - A.x) / Math.hypot(B.x - A.x, B.y - A.y), y: (B.y - A.y) / Math.hypot(B.x - A.x, B.y - A.y)};
	const W = 290;
	const shiver = r > 0.6 ? Math.sin(frame * 2.1) * 1.2 * (r - 0.6) : 0;
	return (
		<AbsoluteFill style={{background: '#05040a', overflow: 'hidden'}}>
			{/* bulanık stadyum ışıkları */}
			<svg width={1080} height={1920} style={{position: 'absolute', filter: 'blur(14px)'}}>
				{new Array(40).fill(0).map((_, i) => (
					<circle key={i} cx={random(`bk${i}`) * 1080} cy={150 + random(`bky${i}`) * 700} r={18 + random(`bkr${i}`) * 40} fill={random(`bkc${i}`) > 0.6 ? '#ffd9a0' : '#ff9a5a'} opacity={0.18 + 0.25 * random(`bko${i}`) * (0.6 + 0.4 * Math.sin(frame / 8 + i))} />
				))}
			</svg>
			<AbsoluteFill style={{transform: `scale(${push(frame)}) translate(${shiver}px, ${shiver * 0.6}px)`, transformOrigin: '50% 55%'}}>
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					<defs>
						<linearGradient id="gb-skin" x1="0.3" y1="0" x2="0.5" y2="1">
							<stop offset="0" stopColor="#e7b48c" />
							<stop offset="0.35" stopColor="#c98a62" />
							<stop offset="1" stopColor="#3a2116" />
						</linearGradient>
						<radialGradient id="gb-light" cx="0.55" cy="0.3" r="0.6">
							<stop offset="0" stopColor="#ffd7a8" stopOpacity={0.55} />
							<stop offset="1" stopColor="#ffd7a8" stopOpacity={0} />
						</radialGradient>
					</defs>
					<path d={`M ${A.x - N.x * W} ${A.y - N.y * W} Q ${(A.x + B.x) / 2 - N.x * W * 1.08} ${(A.y + B.y) / 2 - N.y * W * 1.08} ${B.x - N.x * W * 0.8} ${B.y - N.y * W * 0.8} L ${B.x + N.x * W * 0.8} ${B.y + N.y * W * 0.8} Q ${(A.x + B.x) / 2 + N.x * W * 0.95} ${(A.y + B.y) / 2 + N.y * W * 0.95} ${A.x + N.x * W} ${A.y + N.y * W} Z`} fill="url(#gb-skin)" />
					<path d={`M ${A.x - N.x * W} ${A.y - N.y * W} Q ${(A.x + B.x) / 2 - N.x * W * 1.08} ${(A.y + B.y) / 2 - N.y * W * 1.08} ${B.x - N.x * W * 0.8} ${B.y - N.y * W * 0.8} L ${B.x + N.x * W * 0.8} ${B.y + N.y * W * 0.8} Q ${(A.x + B.x) / 2 + N.x * W * 0.95} ${(A.y + B.y) / 2 + N.y * W * 0.95} ${A.x + N.x * W} ${A.y + N.y * W} Z`} fill="url(#gb-light)" />
					{/* kenar ışığı */}
					<path d={`M ${A.x - N.x * W} ${A.y - N.y * W} Q ${(A.x + B.x) / 2 - N.x * W * 1.08} ${(A.y + B.y) / 2 - N.y * W * 1.08} ${B.x - N.x * W * 0.8} ${B.y - N.y * W * 0.8}`} stroke="#ffe2bf" strokeWidth={6} fill="none" opacity={0.55} />
					{/* kabarcıklar ve tüyler */}
					{hairs.map((h, i) => {
						const w = mix(-0.95, 0.35, h.v); // üst yüzeye yakın
						const s = 1 - 0.18 * h.u;
						const px = A.x + T.x * (0.08 + h.u * 0.9) * 1540 + N.x * W * w * s;
						const py = A.y + T.y * (0.08 + h.u * 0.9) * 1540 + N.y * W * w * s;
						const rr = Math.max(0, Math.min(1, (r - h.d) / 0.6));
						// yatık (bileğe doğru) → dik (yüzeyden dışarı)
						const ang = mix(0.12, 1.25, ease(rr));
						const dx = T.x * Math.cos(ang) - N.x * Math.sin(ang);
						const dy = T.y * Math.cos(ang) - N.y * Math.sin(ang);
						return (
							<g key={i}>
								<circle cx={px} cy={py} r={3 + 5 * rr} fill="#f6cfa8" opacity={0.1 + 0.5 * rr} />
								<circle cx={px - N.x * 2} cy={py - N.y * 2} r={2 + 3 * rr} fill="#ffe3c4" opacity={0.35 * rr} />
								<line x1={px} y1={py} x2={px + dx * h.len} y2={py + dy * h.len} stroke="#2a170e" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
							</g>
						);
					})}
				</svg>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 55%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.7) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- 1912: Durkheim ----------
const Typed: React.FC<{text: string; at: number; cps?: number; style: React.CSSProperties}> = ({text, at, cps = 16, style}) => {
	const frame = useCurrentFrame();
	const n = Math.max(0, Math.floor(((frame - at) / 30) * cps));
	if (frame < at) return null;
	const caret = n < text.length || Math.floor(frame / 12) % 2 === 0;
	return (
		<div style={style}>
			{text.slice(0, n)}
			<span style={{opacity: caret && n < text.length + 8 ? 0.8 : 0}}>▌</span>
		</div>
	);
};

export const Paper1912: React.FC<{yearAt: number; nameAt: number; bookAt: number}> = ({yearAt, nameAt, bookAt}) => {
	const frame = useCurrentFrame();
	const s = 1.08 - 0.06 * ease(frame / 160);
	const ink = '#2b1d12';
	return (
		<AbsoluteFill style={{background: '#1a120a', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${s}) rotate(-1.5deg)`, transformOrigin: '50% 45%'}}>
				<AbsoluteFill style={{background: 'radial-gradient(80% 60% at 50% 42%, #efe2c4 0%, #dcc79e 55%, #a88a5c 100%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.35, mixBlendMode: 'multiply'}}>
					<filter id="pp-tex">
						<feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={4} seed={7} />
						<feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.18  0 0 0 0.9 0" />
					</filter>
					<rect width="100%" height="100%" filter="url(#pp-tex)" />
				</svg>
				{/* sayfa satırları (okunmayan, silik metin) */}
				<svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.18}}>
					{new Array(26).fill(0).map((_, i) => (
						<rect key={i} x={150} y={1060 + i * 30} width={780 - random(`ln${i}`) * (i % 7 === 6 ? 380 : 90)} height={9} rx={3} fill={ink} />
					))}
				</svg>
				<div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center'}}>
					<Typed text="1912" at={yearAt} cps={7} style={{fontFamily: SERIF, fontSize: 220, color: ink, letterSpacing: '0.06em', textShadow: '0 0 1px rgba(40,25,10,0.6)'}} />
				</div>
				<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center'}}>
					<Typed text="ÉMILE DURKHEIM" at={nameAt} cps={20} style={{fontFamily: SERIF, fontSize: 64, color: ink, letterSpacing: '0.18em'}} />
				</div>
				<div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', opacity: interpolate(frame, [bookAt, bookAt + 14], [0, 0.85], clamp)}}>
					<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 36, color: ink, lineHeight: 1.35}}>
						Les Formes élémentaires
						<br />
						de la vie religieuse
					</div>
					<div style={{margin: '26px auto 0', width: interpolate(frame, [bookAt + 6, bookAt + 26], [0, 360], clamp), height: 3, background: '#7a1f12', borderRadius: 2}} />
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 45%, rgba(0,0,0,0) 50%, rgba(20,10,0,0.65) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- Kolektif Coşku başlık kartı ----------
export const TitleCard: React.FC = () => {
	const frame = useCurrentFrame();
	const p = ease(interpolate(frame, [0, 26], [0, 1], clamp));
	const glow = 0.6 + 0.4 * Math.sin(frame / 9);
	return (
		<AbsoluteFill style={{background: '#050308', alignItems: 'center', justifyContent: 'center'}}>
			<AbsoluteFill style={{background: `radial-gradient(40% 22% at 50% 44%, rgba(255,170,80,${0.35 * p * glow}), rgba(0,0,0,0))`}} />
			<Embers count={46} seed="tc" from={1500} opacity={0.6 * p} />
			<div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 112, lineHeight: 1.0, color: '#fff', letterSpacing: `${0.02 + (1 - p) * 0.2}em`, filter: `blur(${(1 - p) * 12}px)`, textShadow: `0 0 60px rgba(255,170,80,${0.5 * p})`}}>
					KOLEKTİF
					<br />
					<span style={{color: C.gold}}>COŞKU</span>
				</div>
				<div style={{marginTop: 34, fontFamily: SERIF, fontStyle: 'italic', fontSize: 44, color: 'rgba(255,230,195,0.85)', opacity: interpolate(frame, [12, 30], [0, 1], clamp), letterSpacing: '0.03em'}}>collective effervescence</div>
			</div>
		</AbsoluteFill>
	);
};

// ---------- Ateş etrafında ritüel ----------
const Flame: React.FC<{x: number; y: number; s: number; frame: number}> = ({x, y, s, frame}) => {
	const tongues = [-1.4, -0.7, 0, 0.7, 1.4];
	return (
		<g>
			{tongues.map((k, i) => {
				const h = (220 - Math.abs(k) * 50) * s * (0.85 + 0.2 * Math.sin(frame / 3 + i * 1.7) + 0.1 * Math.sin(frame / 1.7 + i));
				const w = 70 * s;
				const sway = Math.sin(frame / 5 + i) * 18 * s;
				const bx = x + k * 42 * s;
				return (
					<g key={i}>
						<path d={`M ${bx - w} ${y} Q ${bx - w * 0.6} ${y - h * 0.55} ${bx + sway} ${y - h} Q ${bx + w * 0.6} ${y - h * 0.55} ${bx + w} ${y} Z`} fill="#ff7a2a" opacity={0.85} />
						<path d={`M ${bx - w * 0.55} ${y} Q ${bx - w * 0.3} ${y - h * 0.4} ${bx + sway * 0.7} ${y - h * 0.7} Q ${bx + w * 0.3} ${y - h * 0.4} ${bx + w * 0.55} ${y} Z`} fill="#ffd27a" opacity={0.9} />
					</g>
				);
			})}
		</g>
	);
};

export const FireRitual: React.FC<{sync: (f: number) => number; push?: (f: number) => number; sepia?: (f: number) => number}> = ({sync, push = () => 1, sepia = () => 0}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const sy = sync(frame);
	const cx = 540;
	const cy = 1080;
	const people = useMemo(
		() =>
			new Array(16)
				.fill(0)
				.map((_, i) => {
					const a = (i / 16) * Math.PI * 2 + 0.2;
					return {a, ph: random(`fp${i}`) * Math.PI * 2, rate: 0.7 + random(`fr${i}`) * 0.9, h: 0.9 + random(`fh${i}`) * 0.2};
				})
				.sort((p, q) => Math.sin(p.a) - Math.sin(q.a)),
		[],
	);
	const flick = 0.85 + 0.15 * Math.sin(frame / 2.3) * Math.sin(frame / 3.7);
	return (
		<AbsoluteFill style={{background: '#03040a', overflow: 'hidden', filter: `sepia(${sepia(frame)}) contrast(${1 + 0.1 * sepia(frame)})`}}>
			<AbsoluteFill style={{transform: `scale(${push(frame)})`, transformOrigin: '50% 62%'}}>
				{/* yıldızlar */}
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{new Array(90).fill(0).map((_, i) => (
						<circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sty${i}`) * 900} r={0.8 + random(`str${i}`) * 1.8} fill="#dfe8ff" opacity={0.25 + 0.5 * random(`sto${i}`) * (0.7 + 0.3 * Math.sin(frame / 10 + i))} />
					))}
				</svg>
				{/* zemin */}
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 46%, #120a06 52%, #070403 100%)'}} />
				<AbsoluteFill style={{background: `radial-gradient(60% 28% at 50% 54%, rgba(255,140,50,${0.45 * flick}), rgba(255,90,20,0.08) 55%, rgba(0,0,0,0) 80%)`}} />
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{/* arka sıra (ateşin arkasında) */}
					{people.filter((p) => Math.sin(p.a) < 0).map((p, i) => {
						const own = Math.sin(t * Math.PI * 2 * p.rate + p.ph);
						const com = Math.sin(t * Math.PI * 2 * 1.1);
						const b = mix(own, com, sy);
						const depth = 0.8 + 0.2 * (Math.sin(p.a) + 1);
						const x = cx + Math.cos(p.a) * 420;
						const y = cy + Math.sin(p.a) * 130 - b * 16 * depth;
						return <Person key={`b${i}`} x={x} y={y + 40} h={380 * depth * p.h} arms={0.35 + 0.35 * (b + 1) / 2 * sy + 0.1} fill="#1a0d07" rim="#ffb060" rimO={0.75} />;
					})}
					{/* odun ve ateş */}
					<path d={`M ${cx - 190} ${cy + 50} L ${cx + 190} ${cy + 10}`} stroke="#2a1508" strokeWidth={34} strokeLinecap="round" />
					<path d={`M ${cx - 180} ${cy + 10} L ${cx + 190} ${cy + 52}`} stroke="#331a0a" strokeWidth={30} strokeLinecap="round" />
					<Flame x={cx} y={cy + 30} s={1.9} frame={frame} />
					{/* ön sıra (bize yakın, karanlık) */}
					{people.filter((p) => Math.sin(p.a) >= 0).map((p, i) => {
						const own = Math.sin(t * Math.PI * 2 * p.rate + p.ph);
						const com = Math.sin(t * Math.PI * 2 * 1.1);
						const b = mix(own, com, sy);
						const depth = 1 + 0.35 * Math.sin(p.a);
						const x = cx + Math.cos(p.a) * 470;
						const y = cy + 40 + Math.sin(p.a) * 200 - b * 18 * depth;
						return <Person key={`f${i}`} x={x} y={y + 200} h={420 * depth * p.h} arms={0.3 + 0.4 * (b + 1) / 2 * sy} fill="#050302" rim="#ff9a4a" rimO={0.5} />;
					})}
				</svg>
				<Embers count={70} seed="fire" from={1080} color="#ffc070" opacity={0.85} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Senkron alanı: dağınık ışıklar aynı ritme kilitlenir ----------
export const SyncField: React.FC<{sync: (f: number) => number; glow: (f: number) => number; links: (f: number) => number; scale?: (f: number) => number}> = ({sync, glow, links, scale = () => 1}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const sy = sync(frame);
	const g = glow(frame);
	const lk = links(frame);
	const pts = useMemo(() => {
		const out: {x: number; y: number; ph: number; rate: number}[] = [];
		const n = 110;
		for (let i = 0; i < n; i++) {
			const r = 400 * Math.sqrt((i + 0.5) / n);
			const a = i * 2.39996;
			out.push({x: 540 + Math.cos(a) * r, y: 900 + Math.sin(a) * r * 1.05, ph: random(`sp${i}`) * Math.PI * 2, rate: 0.6 + random(`sr${i}`) * 1.4});
		}
		return out;
	}, []);
	const com = Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)) ** 2;
	return (
		<AbsoluteFill style={{background: '#04050b', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${scale(frame)})`, transformOrigin: '50% 47%'}}>
				<AbsoluteFill style={{background: `radial-gradient(${18 + 30 * g}% ${11 + 18 * g}% at 50% 47%, rgba(255,200,120,${0.75 * g}), rgba(255,140,60,${0.25 * g}) 45%, rgba(0,0,0,0) 100%)`}} />
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{lk > 0
						? pts.map((p, i) => {
								const on = Math.max(0, Math.min(1, lk * 1.6 - (i / pts.length) * 0.6));
								return <line key={`l${i}`} x1={540} y1={900} x2={mix(540, p.x, on)} y2={mix(900, p.y, on)} stroke="#ffcf8a" strokeWidth={1.4} opacity={0.35 * on} />;
							})
						: null}
					{lk > 0.4
						? pts.map((p, i) => {
								const q = pts[(i * 7 + 3) % pts.length];
								return <line key={`m${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#ffcf8a" strokeWidth={1} opacity={0.18 * (lk - 0.4) / 0.6} />;
							})
						: null}
					{pts.map((p, i) => {
						const own = Math.max(0, Math.sin(t * Math.PI * 2 * p.rate + p.ph)) ** 2;
						const b = mix(own, com, sy);
						return (
							<g key={i}>
								<circle cx={p.x} cy={p.y} r={14 + 12 * b} fill="#ffb060" opacity={0.12 * b + 0.03} />
								<circle cx={p.x} cy={p.y} r={5 + 3 * b} fill="#ffe7c2" opacity={0.35 + 0.65 * b} />
							</g>
						);
					})}
					{/* ortak ritimde dışarı yayılan halka */}
					{sy > 0.5
						? [0, 1].map((k) => {
								const ph = ((t * 1.1 + k * 0.5) % 1);
								return <circle key={k} cx={540} cy={900} r={60 + ph * 520} fill="none" stroke="#ffd59a" strokeWidth={4 * (1 - ph)} opacity={(sy - 0.5) * 2 * (1 - ph) * 0.6} />;
							})
						: null}
					{/* merkez çekirdek */}
					<circle cx={540} cy={900} r={20 + 70 * g + 8 * com * g} fill="#fff4dc" opacity={g} style={{filter: 'blur(6px)'}} />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Konser ----------
export const Concert: React.FC<{out: number}> = ({out}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const lights = 1 - ease(interpolate(frame, [out, out + 8], [0, 1], clamp));
	const phones = ease(interpolate(frame, [out + 6, out + 30], [0, 1], clamp));
	const beams = [
		{x: 260, c: '#ff3fa8', ph: 0},
		{x: 420, c: '#46c8ff', ph: 1.3},
		{x: 660, c: '#ffb43c', ph: 2.1},
		{x: 820, c: '#9a5cff', ph: 0.6},
	];
	return (
		<AbsoluteFill style={{background: '#030308', overflow: 'hidden'}}>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{/* sahne çatısı */}
				<rect x={120} y={360} width={840} height={16} fill="#111" />
				{[160, 300, 440, 640, 780, 920].map((x, i) => (
					<circle key={i} cx={x} cy={385} r={11} fill="#fff" opacity={0.2 + 0.8 * lights} />
				))}
				<rect x={80} y={980} width={920} height={40} fill="#0a0a10" />
			</svg>
			{/* ışık huzmeleri */}
			<svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'screen', opacity: lights}}>
				{beams.map((b, i) => {
					const ang = Math.sin(t * 1.3 + b.ph) * 0.45;
					const L = 1500;
					const x2 = b.x + Math.sin(ang) * L;
					const y2 = 385 + Math.cos(ang) * L;
					return (
						<g key={i}>
							<polygon points={`${b.x - 6},385 ${b.x + 6},385 ${x2 + 160},${y2} ${x2 - 160},${y2}`} fill={b.c} opacity={0.22} style={{filter: 'blur(10px)'}} />
							<polygon points={`${b.x - 3},385 ${b.x + 3},385 ${x2 + 50},${y2} ${x2 - 50},${y2}`} fill={b.c} opacity={0.35} />
						</g>
					);
				})}
			</svg>
			<AbsoluteFill style={{background: `radial-gradient(50% 20% at 50% 36%, rgba(255,120,200,${0.25 * lights}), rgba(0,0,0,0))`}} />
			{/* tek beyaz spot (ışıklar sönünce) */}
			<AbsoluteFill style={{background: `radial-gradient(14% 30% at 50% 45%, rgba(255,245,225,${0.18 * phones}), rgba(0,0,0,0))`}} />
			{/* telefon ışıkları */}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{new Array(140).fill(0).map((_, i) => {
					const u = random(`cp${i}`);
					const y = 1000 + u * 520;
					const x = random(`cx${i}`) * 1080 + Math.sin(t * 1.2 + i) * 6;
					const on = phones * (random(`co${i}`) < 0.85 ? 1 : 0);
					return <circle key={i} cx={x} cy={y} r={3 + u * 7} fill="#f3f6ff" opacity={on * (0.6 + 0.4 * Math.sin(t * 3 + i))} style={{filter: 'blur(1px)'}} />;
				})}
			</svg>
			{/* kalabalık silüeti */}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{new Array(9).fill(0).map((_, i) => {
					const x = -20 + i * 140;
					const sway = Math.sin(t * Math.PI * 2 * 1.0 + i * 0.4) * 10;
					return <Person key={i} x={x + sway} y={2020 + (i % 3) * 30} h={560 + (i % 3) * 50} armL={i % 4 === 1 ? 1 : 0.05} armR={i % 4 === 3 ? 1 : 0.05} fill="#020205" rim={lights > 0.5 ? '#ff7ac4' : '#dfe6ff'} rimO={0.45} />;
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Düğün halayı ----------
export const Halay: React.FC = () => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const n = 6;
	const floor = 1420;
	const ppl = new Array(n).fill(0).map((_, i) => {
		const ph = t * Math.PI * 2 * 0.9; // herkes aynı adımda
		const x = 110 + i * 172 + t * 22;
		const step = Math.sin(ph);
		const bob = Math.abs(Math.sin(ph)) * 12;
		const hip = floor - 250 - bob;
		return {x, hip, step, lean: step * 4};
	});
	const ink = '#0b0504';
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #1a0e14 0%, #2e1610 52%, #120806 100%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(70% 30% at 50% 52%, rgba(255,170,90,0.4), rgba(0,0,0,0))'}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{[0, 1].map((k) => {
					const y0 = 420 + k * 170;
					const pts = new Array(13).fill(0).map((_, i) => ({x: -40 + i * 97, y: y0 + Math.sin((i / 12) * Math.PI) * 90}));
					return (
						<g key={k}>
							<path d={`M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')}`} stroke="#2a1a10" strokeWidth={3} fill="none" />
							{pts.map((p, i) => (
								<g key={i}>
									<circle cx={p.x} cy={p.y + 14} r={26} fill="#ffcc80" opacity={0.18} style={{filter: 'blur(6px)'}} />
									<circle cx={p.x} cy={p.y + 14} r={9} fill="#ffe6b0" opacity={0.75 + 0.25 * Math.sin(frame / 6 + i + k)} />
								</g>
							))}
						</g>
					);
				})}
				<rect x={0} y={floor} width={1080} height={500} fill="#090403" />
				{/* bacaklar */}
				{ppl.map((p, i) => (
					<g key={`g${i}`} stroke={ink} strokeWidth={30} strokeLinecap="round">
						<line x1={p.x - 18} y1={p.hip} x2={p.x - 30 + p.step * 34} y2={floor} />
						<line x1={p.x + 18} y1={p.hip} x2={p.x + 30 - p.step * 34} y2={floor} />
					</g>
				))}
				{/* omuz hizasında birleşen eller (serçe parmak) */}
				{ppl.map((p, i) => {
					if (i === n - 1) return null;
					const q = ppl[i + 1];
					const sy = p.hip - 200;
					const hy = sy + 40;
					const mx = (p.x + q.x) / 2;
					return <path key={`h${i}`} d={`M ${p.x + 40} ${sy} Q ${p.x + 70} ${hy + 30} ${mx} ${hy} Q ${q.x - 70} ${hy + 30} ${q.x - 40} ${q.hip - 200}`} stroke={ink} strokeWidth={22} strokeLinecap="round" fill="none" />;
				})}
				{ppl.map((p, i) => (
					<Person key={i} x={p.x} y={p.hip + 10} h={300} noArms lean={p.lean} width={0.72} fill={ink} rim="#ffbe78" rimO={0.6} />
				))}
				{/* başçeken: mendil */}
				{(() => {
					const p = ppl[n - 1];
					const sx = p.x + 40;
					const sy = p.hip - 200;
					const ex = sx + 90;
					const ey = sy - 150;
					const wv = Math.sin(t * 9) * 16;
					return (
						<g>
							<path d={`M ${sx} ${sy} Q ${sx + 70} ${sy - 40} ${ex} ${ey}`} stroke={ink} strokeWidth={22} strokeLinecap="round" fill="none" />
							<path d={`M ${ex} ${ey} q 30 ${-20 + wv} 70 ${-6 + wv} q -10 30 -40 60 z`} fill="#f4eee6" opacity={0.95} />
						</g>
					);
				})()}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Bayram sabahı ----------
export const Bayram: React.FC = () => {
	const frame = useCurrentFrame();
	const p = frame / 80;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #0d1a33 0%, #2b3554 35%, #a8664a 62%, #f0a566 72%, #2a1a14 73%, #0a0706 100%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: `radial-gradient(30% 12% at 50% 71%, rgba(255,220,160,${0.6 + 0.2 * p}), rgba(0,0,0,0))`}} />
			<AbsoluteFill style={{transform: `scale(${1.02 + 0.04 * ease(p)})`, transformOrigin: '50% 70%'}}>
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{/* uzakta cami silüeti */}
					<g fill="#120c10">
						<path d="M 380 1400 L 380 1260 Q 540 1110 700 1260 L 700 1400 Z" />
						<circle cx={540} cy={1112} r={9} />
						<path d="M 536 1120 L 544 1120 L 544 1140 L 536 1140 Z" />
						<path d="M 300 1290 Q 330 1240 360 1290 L 360 1400 L 300 1400 Z" />
						<path d="M 720 1290 Q 750 1240 780 1290 L 780 1400 L 720 1400 Z" />
						{[260, 820].map((x) => (
							<g key={x}>
								<rect x={x - 11} y={960} width={22} height={440} />
								<path d={`M ${x - 11} 960 L ${x} 880 L ${x + 11} 960 Z`} />
								<rect x={x - 18} y={1090} width={36} height={10} />
							</g>
						))}
						<rect x={-20} y={1395} width={1120} height={20} />
					</g>
					{/* kuşlar */}
					{new Array(6).fill(0).map((_, i) => {
						const x = 300 + i * 70 + frame * 2.2 + Math.sin(i) * 30;
						const y = 700 + Math.sin(i * 2) * 60 - frame * 0.4;
						const w = Math.sin(frame / 3 + i) * 8;
						return <path key={i} d={`M ${x - 16} ${y + w} Q ${x - 8} ${y - 6} ${x} ${y} Q ${x + 8} ${y - 6} ${x + 16} ${y + w}`} stroke="#1a1218" strokeWidth={3} fill="none" />;
					})}
				</svg>
				{/* omuz omuza saf */}
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{new Array(9).fill(0).map((_, i) => {
						const x = -40 + i * 145;
						return <Person key={i} x={x} y={2160} h={760} noArms width={1.05} fill="#07050a" rim="#ffc890" rimO={0.55} />;
					})}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Araştırma: iki dalga senkrona girer ----------
export const Waves: React.FC<{align: (f: number) => number}> = ({align}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const al = align(frame);
	const wave = (ph: number, amp: number, y0: number) => {
		const pts: string[] = [];
		for (let x = 0; x <= 1080; x += 12) {
			const y = y0 + Math.sin(x / 70 - t * 4 + ph) * amp;
			pts.push(`${x},${y}`);
		}
		return pts.join(' ');
	};
	const yA = mix(780, 900, ease(al));
	const yB = mix(1020, 900, ease(al));
	return (
		<AbsoluteFill style={{background: '#04060c'}}>
			<AbsoluteFill style={{background: `radial-gradient(60% 14% at 50% 47%, rgba(255,190,110,${0.3 * al}), rgba(0,0,0,0))`}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{new Array(9).fill(0).map((_, i) => (
					<line key={i} x1={0} y1={600 + i * 75} x2={1080} y2={600 + i * 75} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
				))}
				<polyline points={wave(0, 90, yA)} fill="none" stroke="#7fc4ff" strokeWidth={6} opacity={0.9} style={{filter: 'drop-shadow(0 0 10px rgba(127,196,255,0.8))'}} />
				<polyline points={wave(mix(2.6, 0, ease(al)), 90, yB)} fill="none" stroke={C.gold} strokeWidth={6} opacity={0.9} style={{filter: 'drop-shadow(0 0 10px rgba(255,200,110,0.8))'}} />
			</svg>
			<div style={{position: 'absolute', top: 640 - 0, left: 80, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: '#7fc4ff', opacity: 1 - al}}>SEN</div>
			<div style={{position: 'absolute', top: 1110, right: 80, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: C.gold, opacity: 1 - al}}>YANINDAKİ</div>
		</AbsoluteFill>
	);
};

// ---------- Bağ: insanlar arasında ışık ipleri ----------
export const Bond: React.FC<{links: (f: number) => number}> = ({links}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const lk = links(frame);
	const ppl = [140, 330, 540, 750, 940];
	const beat = Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)) ** 2;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #05060c, #0c0a12 60%, #050406)'}}>
			<AbsoluteFill style={{background: `radial-gradient(60% 20% at 50% 56%, rgba(255,170,90,${0.22 * lk}), rgba(0,0,0,0))`}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{ppl.map((x, i) => (
					<Person key={i} x={x} y={1460 - Math.sin(t * Math.PI * 2 * 1.1) * 8} h={600} arms={0.08} fill="#0b0a10" rim="#ffcf8f" rimO={0.5} />
				))}
				{/* göğüslerdeki ışık ve aralarındaki ipler */}
				{ppl.map((x, i) => {
					if (i === ppl.length - 1) return null;
					const on = Math.max(0, Math.min(1, lk * 1.4 - i * 0.12));
					const x2 = mix(x, ppl[i + 1], on);
					return <path key={`l${i}`} d={`M ${x} 1060 Q ${(x + x2) / 2} ${1010 - 20 * beat} ${x2} 1060`} stroke={C.gold} strokeWidth={4} fill="none" opacity={0.85 * on} style={{filter: 'drop-shadow(0 0 8px rgba(255,200,110,0.9))'}} />;
				})}
				{ppl.map((x, i) => (
					<circle key={`c${i}`} cx={x} cy={1060} r={12 + 6 * beat * lk} fill="#ffe3b0" opacity={0.3 + 0.7 * lk} style={{filter: 'drop-shadow(0 0 12px rgba(255,190,100,0.9))'}} />
				))}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Senkron kürek ----------
export const Rowers: React.FC = () => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const st = Math.sin(t * Math.PI * 2 * 0.75);
	const n = 6;
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #1b2a3e 0%, #50607a 45%, #9aa3a8 56%, #1a2530 57%, #0a1018 100%)', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'radial-gradient(40% 10% at 70% 52%, rgba(255,220,180,0.45), rgba(0,0,0,0))'}} />
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{/* su yansımaları */}
				{new Array(24).fill(0).map((_, i) => (
					<rect key={i} x={((random(`w${i}`) * 1300 - frame * 3) % 1300) - 100} y={1110 + random(`wy${i}`) * 700} width={60 + random(`ww${i}`) * 140} height={3} fill="#c8d4e0" opacity={0.15} />
				))}
				{/* tekne */}
				<path d="M 40 1250 L 1040 1250 Q 1000 1290 900 1296 L 160 1296 Q 70 1290 40 1250 Z" fill="#0b0e14" />
				{new Array(n).fill(0).map((_, i) => {
					const x = 180 + i * 140;
					const lean = st * 22; // hep birlikte
					const hx = x + Math.sin((lean * Math.PI) / 180) * 120;
					// kürek
					const ox = hx + 40;
					const oy = 1170;
					const bx = ox + 70 + st * 90;
					const by = 1360;
					return (
						<g key={i}>
							<line x1={ox} y1={oy} x2={bx} y2={by} stroke="#0b0e14" strokeWidth={8} strokeLinecap="round" />
							<ellipse cx={bx} cy={by} rx={22} ry={8} fill="#0b0e14" />
							{st < -0.6 ? <ellipse cx={bx} cy={by + 4} rx={40} ry={6} fill="#dfe8f0" opacity={0.4 * (-st - 0.6) / 0.4} /> : null}
							<Person x={x} y={1250} h={210} noArms lean={lean} width={0.55} fill="#0b0e14" rim="#ffd9b0" rimO={0.6} />
							<line x1={x + Math.sin((lean * Math.PI) / 180) * 150} y1={1250 - Math.cos((lean * Math.PI) / 180) * 150} x2={ox} y2={oy} stroke="#0b0e14" strokeWidth={12} strokeLinecap="round" />
						</g>
					);
				})}
			</svg>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(200,210,220,0.15), rgba(0,0,0,0) 40%)'}} />
		</AbsoluteFill>
	);
};

// ---------- Kalabalığın içindeki sen ----------
export const NotAlone: React.FC<{links: (f: number) => number; zoom: (f: number) => number}> = ({links, zoom}) => {
	const frame = useCurrentFrame();
	const t = F(frame);
	const lk = links(frame);
	const pts = useMemo(
		() =>
			new Array(150).fill(0).map((_, i) => {
				const a = random(`na${i}`) * Math.PI * 2;
				const r = 120 + Math.sqrt(random(`nr${i}`)) * 900;
				return {x: 540 + Math.cos(a) * r * 0.75, y: 900 + Math.sin(a) * r, d: r, ph: random(`np${i}`) * 6.28};
			}),
		[],
	);
	const beat = Math.max(0, Math.sin(t * Math.PI * 2 * 1.1)) ** 2;
	return (
		<AbsoluteFill style={{background: '#040509', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${zoom(frame)})`, transformOrigin: '50% 47%'}}>
				<AbsoluteFill style={{background: `radial-gradient(${20 + 40 * lk}% ${12 + 25 * lk}% at 50% 47%, rgba(255,180,100,${0.12 + 0.3 * lk}), rgba(0,0,0,0))`}} />
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					{pts.map((p, i) => {
						const on = Math.max(0, Math.min(1, (lk * 1100 - p.d) / 200));
						return on > 0 ? <line key={`l${i}`} x1={540} y1={900} x2={mix(540, p.x, on)} y2={mix(900, p.y, on)} stroke="#ffcf8a" strokeWidth={1.3} opacity={0.4 * on} /> : null;
					})}
					{pts.map((p, i) => {
						const on = Math.max(0, Math.min(1, (lk * 1100 - p.d) / 200));
						return <circle key={i} cx={p.x} cy={p.y} r={5 + 3 * on * beat} fill={on > 0 ? '#ffe2b4' : '#8a8f9e'} opacity={0.3 + 0.6 * on} />;
					})}
					<circle cx={540} cy={900} r={34} fill="#ffb060" opacity={0.25} style={{filter: 'blur(8px)'}} />
					<circle cx={540} cy={900} r={11 + 3 * beat} fill="#fff4dc" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export {lerp};

import React from 'react';
import {AbsoluteFill, Freeze, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Walker} from '../Door/components/Person';
import {DOOR} from '../Door/components/Rooms';
import {Face} from '../MirrorReel/components/Face';
import {clamp, Dust, DoorwayDusk, ease, KitchenLit, lerp, LivingDusk, Orb, Title} from './Look';

const Cam: React.FC<{s?: number; x?: number; y?: number; ox?: number; oy?: number; blur?: number; children: React.ReactNode}> = ({s = 1, x = 0, y = 0, ox = 540, oy = 960, blur = 0, children}) => (
	<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: `${ox}px ${oy}px`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>
);

// ---------- Gözler: aşırı yakın plan ----------
export const Eyes: React.FC<{warm: boolean; gaze: (f: number) => [number, number]; orb?: (f: number) => number; push?: number}> = ({warm, gaze, orb, push = 0.04}) => {
	const frame = useCurrentFrame();
	const [gx, gy] = gaze(frame);
	const blink = frame % 90 > 84 ? 0.9 : 0;
	const o = orb ? orb(frame) : 0;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam blur={14} s={1.3}>{warm ? <KitchenLit frame={frame} /> : <LivingDusk frame={frame} lamp={0.8} tv={0.8} win={0.8} />}</Cam>
			<Cam s={1 + (frame / 60) * push} oy={900}>
				<Face style={{position: 'absolute', left: -660, top: -495, width: 2400}} gazeX={gx} gazeY={gy} blink={blink} smile={0.2} lightSide={warm ? 0.55 : 0.85} />
			</Cam>
			<AbsoluteFill style={{background: warm ? 'linear-gradient(100deg, rgba(255,170,80,0.28), rgba(40,20,10,0.55))' : 'linear-gradient(260deg, rgba(110,160,230,0.3), rgba(10,20,40,0.6))', mixBlendMode: 'soft-light'}} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.7))'}} />
			{o > 0 ? <Orb x={880} y={560} r={30} on={o} /> : null}
		</AbsoluteFill>
	);
};

// ---------- Yer seviyesi: ayaklar eşikten geçer ----------
export const Feet: React.FC<{len: number; near: 'kitchen' | 'living'; orbOn?: (f: number) => number}> = ({len, near, orbOn}) => {
	const frame = useCurrentFrame();
	const t = ease(lerp(frame, 0, len, 0, 1));
	const h = interpolate(t, [0, 1], [3200, 1500]);
	const fy = interpolate(t, [0, 1], [2050, 1330]);
	const warmNear = near === 'kitchen';
	const o = orbOn ? orbOn(frame) : 0;
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			{/* uzaktaki oda (kapı aralığından) */}
			<Cam blur={7} s={1.25} y={-260}>
				{warmNear ? <LivingDusk frame={frame} lamp={0.7} tv={0.5} win={0.6} /> : <KitchenLit frame={frame} />}
			</Cam>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="ft-near" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={warmNear ? '#8a6038' : '#3a2f2a'} />
						<stop offset="1" stopColor={warmNear ? '#3d2614' : '#120e0c'} />
					</linearGradient>
					<linearGradient id="ft-spill" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={warmNear ? '#9cc3e6' : '#ffcf8f'} stopOpacity={0.45} />
						<stop offset="1" stopColor={warmNear ? '#9cc3e6' : '#ffcf8f'} stopOpacity={0} />
					</linearGradient>
				</defs>
				{/* kasa ve duvar */}
				<rect x={0} y={0} width={130} height={1300} fill="#1a1714" />
				<rect x={950} y={0} width={130} height={1300} fill="#1a1714" />
				<rect x={110} y={0} width={44} height={1300} fill={warmNear ? '#d9c7a8' : '#5d6b78'} />
				<rect x={926} y={0} width={44} height={1300} fill={warmNear ? '#d9c7a8' : '#5d6b78'} />
				{/* yakın zemin (perspektif) */}
				<rect x={0} y={1290} width={1080} height={630} fill="url(#ft-near)" />
				{new Array(14).fill(0).map((_, i) => (
					<line key={i} x1={540 + (i - 6.5) * 60} y1={1290} x2={540 + (i - 6.5) * 260} y2={1920} stroke="#000" strokeOpacity={0.25} strokeWidth={3} />
				))}
				{/* eşik */}
				<rect x={110} y={1268} width={860} height={26} fill={warmNear ? '#c9b08a' : '#7f6a52'} />
				<polygon points="154,1294 926,1294 1080,1700 0,1700" fill="url(#ft-spill)" />
			</svg>
			<AbsoluteFill style={{filter: `brightness(${interpolate(t, [0, 1], [0.8, 0.45])})`}}>
				<Walker view="back" phase={frame * 0.32} stride={1} x={540} y={fy} height={h} rim={warmNear ? '#9cc3e6' : '#ffcf8f'} />
			</AbsoluteFill>
			{o > 0 ? <Orb x={interpolate(t, [0, 0.5, 1], [600, 560, 540])} y={interpolate(t, [0, 0.5, 1], [1450, 1250, 1240])} r={24} on={o} /> : null}
			<Dust count={30} seed="ft" opacity={0.4} />
		</AbsoluteFill>
	);
};

// ---------- Kapının önünde siluet ----------
export const Silhouette: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 60, 1.05, 1.12)} oy={900}>
				<DoorwayDusk frame={frame} />
			</Cam>
			<AbsoluteFill style={{filter: 'brightness(0.18)'}}>
				<Walker view="back" stride={0} x={540} y={1800} height={1300} headTurn={Math.sin(frame / 10) * 0.7} />
			</AbsoluteFill>
			<Dust count={40} seed="si" opacity={0.5} />
		</AbsoluteFill>
	);
};

// ---------- Anı: tezgâhtaki bardak ----------
export const MemoryGlass: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const on = spring({frame: frame - 4, fps, config: {damping: 20}});
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<AbsoluteFill style={{filter: 'sepia(0.35) saturate(0.9)'}}>
				<Cam s={2.7 + frame * 0.004} ox={455} oy={1125} x={85} y={-125} blur={1.2}>
					<KitchenLit frame={frame} />
				</Cam>
			</AbsoluteFill>
			{/* sığ alan derinliği: kenarlar bulanık */}
			<AbsoluteFill style={{backdropFilter: 'blur(10px)', WebkitMaskImage: 'radial-gradient(35% 22% at 50% 52%, transparent 40%, black 100%)'}} />
			<Orb x={540} y={760} r={34} on={on} icon="water" iconO={on * 0.6} />
			<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 50% 50%, rgba(255,240,210,0) 50%, rgba(255,220,170,0.28) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- Kapıdan geçiş: ışık eşikte kalır ----------
const DOOR_RIGHT = DOOR.x + DOOR.w - 220;
export const PassOrb: React.FC<{len: number}> = ({len}) => {
	const frame = useCurrentFrame();
	const t = lerp(frame, 0, len, 0, 1);
	const wx = interpolate(t, [0, 1], [250, 900]);
	const ox = Math.min(wx - 90, DOOR_RIGHT - 40);
	const stuck = wx - 90 > DOOR_RIGHT - 40;
	const over = Math.max(0, wx - 90 - (DOOR_RIGHT - 40));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg, #1b2333 0%, #161c28 76%, #120e0c 76%)'}}>
			<Cam s={lerp(frame, 0, len, 1.06, 1.12)} x={-220} oy={1100}>
				<DoorwayDusk frame={frame} threshold={0.5} />
			</Cam>
			<AbsoluteFill style={{filter: `brightness(${interpolate(t, [0, 0.4, 1], [0.9, 0.55, 0.35])})`}}>
				<Walker view="side" dir={1} phase={frame * 0.3} stride={1} x={wx} y={1700} height={1180} rim="#ffcf8f" />
			</AbsoluteFill>
			<Orb x={ox} y={stuck ? 760 + over * 0.3 : 760} r={26} on={stuck ? Math.max(0.25, 1 - over / 220) : 1} />
		</AbsoluteFill>
	);
};

// ---------- Yakın plan yüz (salon, serin) ----------
export const FaceBlank: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam blur={12} s={1.2}>
				<LivingDusk frame={frame} lamp={0.4} tv={0.6} win={0.7} />
			</Cam>
			<Orb x={250} y={560} r={30} on={lerp(frame, 4, 24, 0.8, 0)} blur={6} />
			<Cam s={lerp(frame, 0, 40, 1.08, 1.14)} oy={900}>
				<Face style={{position: 'absolute', left: 140, top: 540, width: 820}} gazeX={-0.15} gazeY={0} surprise={0.12} smile={0.05} lightSide={0.9} />
			</Cam>
			<AbsoluteFill style={{background: 'linear-gradient(260deg, rgba(110,160,230,0.35), rgba(10,20,40,0.65))', mixBlendMode: 'soft-light'}} />
			<AbsoluteFill style={{background: 'rgba(20,30,50,0.25)', mixBlendMode: 'multiply'}} />
		</AbsoluteFill>
	);
};

// ---------- Omuz üstü: dönüp kapıya bakar; zaman yavaşlar ----------
export const LookBack: React.FC = () => {
	const frame = useCurrentFrame();
	const turn = ease(lerp(frame, 4, 40, 0, 1));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 90, 1.0, 1.07)} oy={900} blur={1.5}>
				<DoorwayDusk frame={frame * 0.3} />
			</Cam>
			<Dust count={50} seed="lb" speed={lerp(frame, 0, 60, 1, 0.08)} opacity={0.55} />
			<AbsoluteFill style={{filter: 'brightness(0.3) blur(2px)'}}>
				<Walker view="back" stride={0} x={840} y={2050} height={1700} headTurn={-turn} rim="#ffcf8f" />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Simetrik kapı, eşikte ışık çizgisi, başlık ----------
export const ThresholdTitle: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 60, 1.12, 1.2)} oy={1400}>
				<DoorwayDusk frame={frame * 0.3} threshold={lerp(frame, 0, 18, 0, 1)} />
			</Cam>
			<Dust count={40} seed="tt" speed={0.1} opacity={0.5} />
			<Title text="KAPI EŞİĞİ ETKİSİ" start={8} end={70} top={330} size={62} sub="1" />
		</AbsoluteFill>
	);
};

// ---------- Mutfak: niyet ışığından ortama uzanan ışık iplikleri ----------
const CTX = [
	{x: 300, y: 610},
	{x: 700, y: 1100},
	{x: 455, y: 1125},
	{x: 935, y: 1050},
];
const ORB = {x: 560, y: 520};
export const Threads: React.FC<{links: (f: number) => number; s: (f: number) => number; glass?: boolean}> = ({links, s, glass = false}) => {
	const frame = useCurrentFrame();
	const L = links(frame);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={s(frame)} oy={900}>
				<KitchenLit frame={frame} />
				<AbsoluteFill style={{filter: 'brightness(0.55)'}}>
					<Walker view="side" dir={-1} stride={0} x={840} y={1760} height={1150} rim="#ffd9a0" />
				</AbsoluteFill>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<defs>
						<filter id="th-glow" x="-50%" y="-50%" width="200%" height="200%">
							<feGaussianBlur stdDeviation="5" />
						</filter>
					</defs>
					{CTX.map((c, i) => {
						const p = ease(interpolate(L, [i * 0.2, i * 0.2 + 0.4], [0, 1], clamp));
						if (p <= 0) return null;
						const ex = ORB.x + (c.x - ORB.x) * p;
						const ey = ORB.y + (c.y - ORB.y) * p;
						const d = `M ${ORB.x} ${ORB.y} Q ${(ORB.x + ex) / 2 + 80} ${(ORB.y + ey) / 2 - 40} ${ex} ${ey}`;
						return (
							<g key={i}>
								<path d={d} stroke="#ffd9a0" strokeWidth={8} fill="none" opacity={0.35} filter="url(#th-glow)" />
								<path d={d} stroke="#fff3dc" strokeWidth={1.8} fill="none" opacity={0.9} />
								<circle cx={ex} cy={ey} r={7 * p} fill="#fff3dc" />
								<circle cx={ex} cy={ey} r={22 * p} fill="#ffd9a0" opacity={0.35} filter="url(#th-glow)" />
							</g>
						);
					})}
				</svg>
				<Orb x={ORB.x} y={ORB.y} r={30} on={1} icon={glass ? 'water' : undefined} iconO={glass ? 0.7 : 0} />
			</Cam>
			<Dust count={40} seed="kt" opacity={0.5} />
		</AbsoluteFill>
	);
};

// ---------- Film karesi gibi "kaydedilir" ----------
export const FilmStill: React.FC = () => {
	const frame = useCurrentFrame();
	const k = ease(lerp(frame, 6, 34, 0, 1));
	const flash = interpolate(frame, [4, 6, 16], [0, 0.55, 0], clamp);
	return (
		<AbsoluteFill style={{background: 'radial-gradient(60% 50% at 50% 50%, #241a12, #080605)'}}>
			<AbsoluteFill style={{transform: `scale(${1 - k * 0.3}) rotate(${-k * 2.5}deg) translateY(${-k * 40}px)`, transformOrigin: '540px 900px'}}>
				<AbsoluteFill style={{outline: `${k * 26}px solid #f4efe6`, boxShadow: `0 50px 120px rgba(0,0,0,${0.7 * k})`, overflow: 'hidden'}}>
					<Freeze frame={72}>
						<Threads links={() => 1} s={() => 1.04} />
					</Freeze>
					<AbsoluteFill style={{background: `rgba(255,220,170,${0.12 * k})`, mixBlendMode: 'soft-light'}} />
				</AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};

// ---------- Işığın içinde mutfak ----------
export const OrbLens: React.FC = () => {
	const frame = useCurrentFrame();
	const R = 300 * lerp(frame, 0, 66, 0.92, 1.05);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: 'radial-gradient(60% 45% at 50% 50%, #2a1a0c, #050302)'}}>
			<Dust count={60} seed="ol" color="#ffcf8f" opacity={0.5} />
			<div style={{position: 'absolute', left: 540 - R * 2.2, top: 900 - R * 2.2, width: R * 4.4, height: R * 4.4, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,190,110,0.35), rgba(0,0,0,0))'}} />
			<div style={{position: 'absolute', left: 540 - R, top: 900 - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 0 80px 20px rgba(255,200,130,0.5), inset 0 0 60px rgba(255,230,190,0.9)'}}>
				<div style={{position: 'absolute', left: R - 540, top: R - 900, width: 1080, height: 1920, transform: `scale(${0.75 + frame * 0.002}) rotate(${frame * 0.1}deg)`, transformOrigin: '540px 900px', filter: 'saturate(1.2) brightness(1.15)'}}>
					<KitchenLit frame={frame} />
				</div>
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.45), rgba(255,255,255,0) 35%), radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 60%, rgba(255,190,110,0.55) 100%)'}} />
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 898, height: 4, background: 'linear-gradient(90deg, rgba(255,210,150,0), rgba(255,230,190,0.6), rgba(255,210,150,0))'}} />
		</AbsoluteFill>
	);
};

// ---------- Salon: ışıklar sırayla canlanır ----------
export const NewRoom: React.FC = () => {
	const frame = useCurrentFrame();
	const wx = interpolate(ease(lerp(frame, 0, 40, 0, 1)), [0, 1], [-60, 420]);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 70, 1.0, 1.05)}>
				<LivingDusk frame={frame} lamp={lerp(frame, 10, 20, 0.1, 1)} tv={lerp(frame, 26, 34, 0.05, 1)} win={lerp(frame, 42, 54, 0.2, 1)} />
			</Cam>
			<AbsoluteFill style={{filter: 'brightness(0.35)'}}>
				<Walker view="side" dir={1} phase={frame * 0.3} stride={1 - ease(lerp(frame, 30, 44, 0, 1))} x={wx} y={1760} height={1150} />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Kapının öbür yanında sönen ışık; odak kayması ----------
export const OrbBehind: React.FC<{focus?: (f: number) => number; dim: (f: number) => number; walkIn?: (f: number) => number}> = ({focus, dim, walkIn}) => {
	const frame = useCurrentFrame();
	const fc = focus ? focus(frame) : 0.5;
	const w = walkIn ? walkIn(frame) : 0;
	const on = dim(frame);
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 100, 1.0, 1.05)} oy={900} blur={1 + (1 - fc) * 9}>
				<DoorwayDusk
					frame={frame}
					inner={<Orb x={DOOR.w / 2 - 60} y={560} r={40} on={0.35 + on * 0.65} blur={2 + (1 - on) * 3} />}
				/>
			</Cam>
			<AbsoluteFill style={{filter: `brightness(${0.25 + w * 0.25}) blur(${fc * 10 * (1 - w)}px)`}}>
				<Walker view="back" phase={frame * 0.28} stride={w > 0 && w < 1 ? 1 : 0} x={interpolate(w, [0, 1], [860, 560])} y={interpolate(w, [0, 1], [2050, 1520])} height={interpolate(w, [0, 1], [1700, 860])} headTurn={w > 0 ? 0 : -0.5} rim="#ffcf8f" />
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Fark ediş ----------
export const Aha: React.FC = () => {
	const frame = useCurrentFrame();
	const a = ease(lerp(frame, 2, 18, 0, 1));
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam blur={12} s={1.2}>
				<KitchenLit frame={frame} />
			</Cam>
			<Cam s={lerp(frame, 0, 100, 1.05, 1.13)} oy={900}>
				<Face style={{position: 'absolute', left: 140, top: 540, width: 820}} gazeX={lerp(frame, 0, 20, -0.2, 0.5)} gazeY={-0.25} surprise={0.35 * a * (1 - lerp(frame, 26, 50, 0, 0.7))} smile={0.15 + a * 0.6} tilt={a * 3} lightSide={0.5} />
			</Cam>
			<AbsoluteFill style={{background: 'linear-gradient(100deg, rgba(255,170,80,0.3), rgba(40,20,10,0.45))', mixBlendMode: 'soft-light'}} />
			<Orb x={860} y={600} r={lerp(frame, 0, 20, 26, 40)} on={1} icon="water" iconO={lerp(frame, 8, 30, 0, 0.8)} />
		</AbsoluteFill>
	);
};

// ---------- Pencere önünde, elinde bardak ----------
export const GlassWindow: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, 90, 1.05, 1.12)} oy={800}>
				<KitchenLit frame={frame} glass={0} />
				<AbsoluteFill style={{filter: 'brightness(0.4)'}}>
					<Walker view="side" dir={-1} stride={0} x={560} y={1760} height={1150} rim="#ffe2b5" />
				</AbsoluteFill>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<path d="M 536 1150 L 532 1215 L 568 1215 L 564 1150 Z" fill="#dff1f6" opacity={0.75} stroke="#fff" strokeWidth={2} />
					<path d="M 534 1175 L 566 1175 L 568 1215 L 532 1215 Z" fill="#9fd6e8" opacity={0.7} />
				</svg>
			</Cam>
			<Dust count={60} seed="gw" opacity={0.6} />
		</AbsoluteFill>
	);
};

// ---------- Kapıya yavaş yaklaşma (final) ----------
export const DoorEnd: React.FC<{s: [number, number]; len: number}> = ({s, len}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<Cam s={lerp(frame, 0, len, s[0], s[1])} oy={1380}>
				<DoorwayDusk frame={frame * 0.4} threshold={0.8} />
			</Cam>
			<Dust count={40} seed="de" speed={0.4} opacity={0.5} />
		</AbsoluteFill>
	);
};

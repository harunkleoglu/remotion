import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C, clamp, mix, Person, SANS} from '../Kit/Look';
import {Brain, impulse as jolt, outline} from '../Kit/Scenes';

// Hipnik sarsılmaya özel sahneler. Ortak sahneler (kanca, isim kartı, liste, beyin) src/Kit'te.

// ---------- Yatak odası (yandan) ----------
export const Bedroom: React.FC<{j?: number; push?: number; lamp?: number}> = ({j = 0, push = 1, lamp = 0}) => {
	const frame = useCurrentFrame();
	const shake = j * 14;
	const sx = Math.sin(frame * 2.3) * shake;
	const sy = Math.cos(frame * 1.9) * shake * 0.6;
	const lift = Math.max(0, j) * 46;
	return (
		<AbsoluteFill style={{background: '#070b18', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${push})`, transformOrigin: '38% 66%'}}>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #0b1228 0%, #101a36 55%, #0a0f20 70%, #06080f 100%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					<defs>
						<linearGradient id="hb-moon" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#b9d0ff" stopOpacity={0.32} />
							<stop offset="1" stopColor="#b9d0ff" stopOpacity={0} />
						</linearGradient>
					</defs>
					{/* pencere */}
					<rect x={640} y={760} width={300} height={360} rx={8} fill="#0e1b3a" stroke="#1d2a4a" strokeWidth={14} />
					<line x1={790} y1={760} x2={790} y2={1120} stroke="#1d2a4a" strokeWidth={10} />
					<line x1={640} y1={940} x2={940} y2={940} stroke="#1d2a4a" strokeWidth={10} />
					<circle cx={870} cy={830} r={34} fill="#f3f0dc" />
					<circle cx={884} cy={822} r={30} fill="#0e1b3a" />
					{new Array(10).fill(0).map((_, i) => (
						<circle key={i} cx={660 + random(`ws${i}`) * 260} cy={780 + random(`wsy${i}`) * 320} r={1.6} fill="#dfe8ff" opacity={0.4 + 0.5 * Math.sin(frame / 9 + i) ** 2} />
					))}
					{/* ay ışığı huzmesi */}
					<polygon points="640,780 940,780 760,1420 160,1420" fill="url(#hb-moon)" />
					{/* yatak */}
					<rect x={110} y={1040} width={40} height={420} rx={10} fill="#1a1a2a" />
					<rect x={130} y={1300} width={840} height={90} rx={22} fill="#20283f" />
					<rect x={150} y={1390} width={24} height={60} fill="#141826" />
					<rect x={930} y={1390} width={24} height={60} fill="#141826" />
					<g transform={`translate(0 ${-lift})`}>
						{/* yastık */}
						<ellipse cx={265} cy={1288} rx={110} ry={36} fill="#c9d3ea" opacity={0.85} />
						{/* baş */}
						<circle cx={275} cy={1236} r={56} fill="#d8a47e" />
						<path d={`M 222 1210 Q 250 1160 312 1180 Q 330 1196 326 1230 Q 300 1196 262 1206 Z`} fill="#2a1a12" />
						<path d="M 288 1240 Q 300 1246 312 1240" stroke="#3a2418" strokeWidth={4} fill="none" strokeLinecap="round" />
						{/* yorgan */}
						<path d={`M 320 1300 L 320 ${1214 - j * 20} Q 520 ${1180 - j * 50} 720 ${1206 - j * 20} Q 880 ${1200 - j * 40} 940 ${1236} L 950 1300 Z`} fill="#3c5a9a" />
						<path d={`M 320 ${1214 - j * 20} Q 520 ${1180 - j * 50} 720 ${1206 - j * 20} Q 880 ${1200 - j * 40} 940 1236`} stroke="#8fb0ee" strokeWidth={4} fill="none" opacity={0.5} />
					</g>
					{/* irkilme çizgileri */}
					{j > 0.1
						? [0, 1, 2].map((k) => {
								const a = -2.4 + k * 0.5;
								return <line key={k} x1={275 + Math.cos(a) * 90} y1={1236 - lift + Math.sin(a) * 90} x2={275 + Math.cos(a) * (140 + 40 * j)} y2={1236 - lift + Math.sin(a) * (140 + 40 * j)} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={j} />;
							})
						: null}
				</svg>
				<AbsoluteFill style={{background: `radial-gradient(30% 16% at 25% 66%, rgba(255,190,120,${0.25 * lamp}), rgba(0,0,0,0))`}} />
			</AbsoluteFill>
			{j > 0.5 ? <AbsoluteFill style={{background: `rgba(255,255,255,${(j - 0.5) * 0.35})`}} /> : null}
		</AbsoluteFill>
	);
};

// ---------- Karanlıkta düşüş ----------
export const Fall: React.FC<{speed?: (f: number) => number; catchLight?: (f: number) => number; tilt?: number}> = ({speed = () => 1, catchLight = () => 0, tilt = 1}) => {
	const frame = useCurrentFrame();
	const sp = speed(frame);
	const cl = catchLight(frame);
	// kat edilen yol (hız değişse de akıcı)
	let dist = 0;
	for (let i = 0; i < frame; i++) dist += speed(i);
	const flail = Math.sin(frame / 3) * 0.12 * sp;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 45%, #121a36 0%, #05070f 70%)', overflow: 'hidden'}}>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{new Array(70).fill(0).map((_, i) => {
					const x = random(`fx${i}`) * 1080;
					const len = 60 + random(`fl${i}`) * 220;
					const y = ((random(`fy${i}`) * 2400 - dist * (28 + random(`fv${i}`) * 30)) % 2400 + 2400) % 2400 - 240;
					return <line key={i} x1={x} y1={y} x2={x} y2={y + len * Math.max(0.05, sp)} stroke="#9fb6ff" strokeWidth={2 + random(`fw${i}`) * 3} opacity={0.15 + 0.35 * random(`fo${i}`)} strokeLinecap="round" />;
				})}
			</svg>
			{/* yakalayan ışık */}
			{cl > 0 ? (
				<>
					<AbsoluteFill style={{background: `radial-gradient(45% 22% at 50% ${mix(80, 62, cl)}%, rgba(255,200,120,${0.65 * cl}), rgba(255,150,60,${0.2 * cl}) 50%, rgba(0,0,0,0) 100%)`}} />
					<svg width={1080} height={1920} style={{position: 'absolute', opacity: cl}}>
						<path d={`M 260 ${mix(1500, 1250, cl)} Q 540 ${mix(1700, 1440, cl)} 820 ${mix(1500, 1250, cl)}`} stroke="#ffd59a" strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 18px rgba(255,200,120,0.9))'}} />
						<path d={`M 300 ${mix(1540, 1290, cl)} Q 540 ${mix(1720, 1470, cl)} 780 ${mix(1540, 1290, cl)}`} stroke="#fff0d0" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
					</svg>
				</>
			) : null}
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<g transform={`rotate(${(Math.sin(frame / 14) * 12 + 8) * tilt} 540 1000)`}>
					<Person x={540} y={1260} h={520} armL={0.75 + flail} armR={0.7 - flail} fill="#d9e2ff" />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Çoğu insan yaşıyor: uyuyan şehir ----------
export const ManySleepers: React.FC = () => {
	const frame = useCurrentFrame();
	const cols = 4;
	const rows = 6;
	return (
		<AbsoluteFill style={{background: '#060912'}}>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				{new Array(cols * rows).fill(0).map((_, i) => {
					const c = i % cols;
					const r = Math.floor(i / cols);
					const x = 70 + c * 245;
					const y = 330 + r * 190;
					const at = 4 + Math.floor(random(`ms${i}`) * 80);
					const j = Math.max(0, jolt(frame, at));
					const hit = frame >= at;
					return (
						<g key={i} transform={`translate(${x} ${y - j * 18})`}>
							<rect x={0} y={70} width={200} height={34} rx={10} fill="#1c2440" />
							<ellipse cx={42} cy={68} rx={30} ry={11} fill="#a9b6d4" opacity={0.7} />
							<circle cx={46} cy={50} r={20} fill={hit ? '#f2c27a' : '#c8946e'} />
							<path d={`M 70 72 L 70 ${46 - j * 10} Q 130 ${36 - j * 16} 196 54 L 196 72 Z`} fill={hit ? '#4a6bb0' : '#33497a'} />
							{j > 0.2 ? <circle cx={46} cy={50} r={36 + 30 * (1 - j)} fill="none" stroke={C.accent} strokeWidth={4} opacity={j} /> : null}
						</g>
					);
				})}
			</svg>
			<AbsoluteFill style={{background: 'radial-gradient(70% 50% at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7) 100%)'}} />
		</AbsoluteFill>
	);
};

// ---------- Kaslar gevşer, beyin yarı uyanık ----------
export const RelaxBody: React.FC<{relax: (f: number) => number; brain: (f: number) => number}> = ({relax, brain}) => {
	const frame = useCurrentFrame();
	const tension = 1 - relax(frame);
	const lit = brain(frame);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(180deg, #070a16, #0c1226 60%, #070a12)'}}>
			<svg width={1080} height={1920} style={{position: 'absolute'}}>
				<Brain x={540} y={640} s={1.1} lit={lit * (0.7 + 0.3 * Math.sin(frame / 6))} />
				{/* yatan beden */}
				<circle cx={200} cy={1150} r={60} fill="#c99a78" />
				<rect x={270} y={1110} width={620} height={90} rx={45} fill="#2b3556" />
				{/* kas bölümleri */}
				{[0, 1, 2, 3, 4, 5].map((k) => (
					<rect key={k} x={300 + k * 98} y={1125} width={80} height={60} rx={20} fill="#ff9a4a" opacity={0.15 + 0.8 * tension * (0.85 + 0.15 * Math.sin(frame / 5 + k))} />
				))}
				{/* gerginlik göstergesi */}
				<rect x={240} y={1300} width={600} height={22} rx={11} fill="#1a2038" />
				<rect x={240} y={1300} width={600 * tension} height={22} rx={11} fill="#ff9a4a" />
			</svg>
			<div style={{position: 'absolute', top: 1340, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,220,190,0.85)'}}>KASLAR GEVŞİYOR</div>
			<div style={{position: 'absolute', top: 870, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.2em', color: 'rgba(255,200,170,0.9)', opacity: interpolate(lit, [0.3, 0.8], [0, 1], clamp)}}>BEYİN: YARI UYANIK</div>
		</AbsoluteFill>
	);
};

// ---------- Alarm: "düşüyorum!" → bütün kaslar kasılır ----------
export const Alarm: React.FC<{alarmAt: number; fireAt: number}> = ({alarmAt, fireAt}) => {
	const frame = useCurrentFrame();
	const al = interpolate(frame, [alarmAt, alarmAt + 8], [0, 1], clamp);
	const fire = interpolate(frame, [fireAt, fireAt + 4], [0, 1], clamp);
	const j = Math.max(0, jolt(frame, fireAt));
	const shake = j * 16;
	return (
		<AbsoluteFill style={{background: '#08070f', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${Math.sin(frame * 2.1) * shake}px, ${Math.cos(frame * 1.7) * shake}px)`}}>
				<AbsoluteFill style={{background: `radial-gradient(50% 30% at 50% 33%, rgba(255,80,60,${0.25 * al}), rgba(0,0,0,0))`}} />
				<svg width={1080} height={1920} style={{position: 'absolute'}}>
					<Brain x={540} y={640} s={1.25} lit={1} alarm={al} />
					{/* sinyal şimşekleri */}
					{fire > 0
						? [-1, 0, 1].map((k) => {
								const x0 = 540 + k * 60;
								const pts = [
									[x0, 790],
									[x0 + 40 * k + 30, 900],
									[x0 + 80 * k - 20, 990],
									[x0 + 140 * k + 20, 1100],
								];
								return <polyline key={k} points={pts.map((p) => p.join(',')).join(' ')} stroke="#ffd27a" strokeWidth={8} fill="none" strokeLinejoin="round" opacity={fire * (0.6 + 0.4 * Math.sin(frame * 3 + k))} style={{filter: 'drop-shadow(0 0 12px rgba(255,200,100,0.9))'}} />;
							})
						: null}
					{/* beden: kaslar bir anda yanar */}
					<g transform={`translate(0 ${-j * 40})`}>
						<circle cx={200} cy={1200} r={60} fill="#c99a78" />
						<rect x={270} y={1160} width={620} height={90} rx={45} fill="#2b3556" />
						{[0, 1, 2, 3, 4, 5].map((k) => (
							<rect key={k} x={300 + k * 98} y={1175} width={80} height={60} rx={20} fill="#ff9a4a" opacity={0.12 + 0.88 * fire} />
						))}
					</g>
				</svg>
				<div style={{position: 'absolute', top: 360, width: '100%', textAlign: 'center', opacity: al, transform: `scale(${1 + 0.06 * Math.sin(frame / 3) * al})`}}>
					<span style={{...outline, fontSize: 76, color: '#ff6a55'}}>“DÜŞÜYORUM!”</span>
				</div>
			</AbsoluteFill>
			{j > 0.4 ? <AbsoluteFill style={{background: `rgba(255,240,220,${(j - 0.4) * 0.4})`}} /> : null}
		</AbsoluteFill>
	);
};

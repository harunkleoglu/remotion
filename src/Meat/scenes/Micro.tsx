import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, Sequence, useCurrentFrame} from 'remotion';
import {Label} from '../../CarGlass/components/Text';
import {Bokeh, Flash} from '../../MirrorReel/components/Atmosphere';
import {Bacterium, Grinder, GrinderPlate, PattySlice, SteakTop, Studio} from '../components/Food';
import {C, SANS} from '../constants';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Representative: React.FC = () => (
	<div style={{position: 'absolute', right: 40, top: 230, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.6)', letterSpacing: 1}}>Temsili görsel</div>
);

// Kas lifleri dokusu (mikroskobik kesit)
const Fibers: React.FC<{top: number}> = ({top}) => (
	<svg width={1080} height={1920 - top} style={{position: 'absolute', left: 0, top}}>
		<defs>
			<linearGradient id="fib" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#c23a4a" />
				<stop offset="100%" stopColor="#6e1622" />
			</linearGradient>
		</defs>
		<rect width={1080} height={1920} fill="url(#fib)" />
		{new Array(26).fill(0).map((_, i) => (
			<g key={i}>
				<path d={`M -20 ${30 + i * 48} C 300 ${20 + i * 48}, 700 ${44 + i * 48}, 1100 ${28 + i * 48}`} stroke="#5a0f1a" strokeOpacity={0.5} strokeWidth={4} fill="none" />
				<path d={`M -20 ${42 + i * 48} C 300 ${34 + i * 48}, 700 ${56 + i * 48}, 1100 ${40 + i * 48}`} stroke="#ff9aa6" strokeOpacity={0.12} strokeWidth={10} fill="none" />
			</g>
		))}
		{/* çizgilenme (sarkomer) */}
		{new Array(60).fill(0).map((_, i) => (
			<line key={i} x1={i * 20} y1={0} x2={i * 20 + 6} y2={1920} stroke="#000" strokeOpacity={0.05} strokeWidth={3} />
		))}
	</svg>
);

// ---------------- SAHNE 3: YÜZEY (12.9–17.92 sn) ----------------
export const SURFACE_SHOTS = {zoom: 0, micro: 50};

const ZoomShot: React.FC = () => {
	const frame = useCurrentFrame();
	const z = Math.exp(interpolate(frame, [0, 50], [0, Math.log(9)], {...clamp, easing: Easing.in(Easing.cubic)}));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 640px'}}>
				<Studio />
				<div style={{position: 'absolute', left: 40, top: 560}}>
					<SteakTop width={1000} />
				</div>
			</AbsoluteFill>
			<AbsoluteFill style={{background: '#fff', opacity: interpolate(frame, [40, 50], [0, 0.7], clamp)}} />
		</AbsoluteFill>
	);
};

const SURFACE_Y = 820;
const MicroSurface: React.FC = () => {
	const frame = useCurrentFrame();
	const pan = frame * 0.8;
	const appear = interpolate(frame, [4, 30], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#0b0a10'}}>
			<Bokeh seed="air" count={10} color="#9ad8ff" opacity={0.15} />
			<AbsoluteFill style={{transform: `translateX(${-pan}px) scale(1.06)`}}>
				<Fibers top={SURFACE_Y} />
				<svg width={1300} height={1920} style={{position: 'absolute', inset: 0}}>
					{/* yüzeydeki bakteriler */}
					{new Array(26).fill(0).map((_, i) => (
						<g key={i} opacity={appear}>
							<Bacterium x={20 + i * 50 + random(`sb${i}`) * 30} y={SURFACE_Y - 14 + random(`sy${i}`) * 26} size={1.3 + random(`ss${i}`) * 0.6} angle={(random(`sa${i}`) - 0.5) * 60} seed={i} />
						</g>
					))}
				</svg>
			</AbsoluteFill>
			{/* etiketler */}
			<div style={{position: 'absolute', left: 60, top: 620, opacity: interpolate(frame, [20, 32], [0, 1], clamp)}}>
				<Label text="DIŞ YÜZEY: BAKTERİLER" color={C.bact} />
			</div>
			<div style={{position: 'absolute', left: 60, top: 1110, opacity: interpolate(frame, [44, 56], [0, 1], clamp)}}>
				<Label text="İÇ KISIM: DAHA DÜŞÜK RİSK" color={C.ok} />
				<div style={{marginTop: 12, marginLeft: 8, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,0.75)'}}>bütün ve delinmemiş et parçası</div>
			</div>
			<Representative />
		</AbsoluteFill>
	);
};

export const Surface: React.FC = () => (
	<AbsoluteFill>
		<Sequence durationInFrames={SURFACE_SHOTS.micro}>
			<ZoomShot />
		</Sequence>
		<Sequence from={SURFACE_SHOTS.micro}>
			<MicroSurface />
		</Sequence>
	</AbsoluteFill>
);

// ---------------- SAHNE 4: KIYMA (17.92–27.77 sn) ----------------
export const GRIND_SHOTS = {machine: 0, plate: 70, mix: 140, center: 203};

const MachineShot: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: 20, top: 520, transform: `scale(${1 + frame / 600})`, transformOrigin: '60% 50%'}}>
				<Grinder feed={interpolate(frame, [0, 50], [0, 1], clamp)} extrude={interpolate(frame, [20, 70], [0, 0.8], clamp)} shake={1} />
			</div>
		</AbsoluteFill>
	);
};

const PlateShot: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#0d0c0c'}}>
			<AbsoluteFill style={{transform: `scale(${1.05 + frame / 250}) rotate(${frame * 0.05}deg)`}}>
				<GrinderPlate extrude={interpolate(frame, [0, 60], [0.05, 1], clamp)} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8))'}} />
		</AbsoluteFill>
	);
};

// Kesit: yüzeyinde bakteri olan dilim parçalanır, karışır ve köfteye dönüşür.
// Parçaların başlangıç (dilim ızgarası) ve bitiş (köfte içi rastgele) konumları sabittir.
const COLS = 12;
const ROWS = 6;
type Piece = {sx: number; sy: number; ex: number; ey: number; surface: boolean; k: number};
const pieces: Piece[] = [];
for (let r = 0; r < ROWS; r++) {
	for (let c = 0; c < COLS; c++) {
		const k = r * COLS + c;
		// köfte kesiti içinde rastgele konum (elips)
		const a = random(`pa${k}`) * Math.PI * 2;
		const rr = Math.sqrt(random(`pr${k}`));
		pieces.push({
			sx: 120 + c * 70,
			sy: 760 + r * 70,
			ex: 540 + Math.cos(a) * rr * 400,
			ey: 1000 + Math.sin(a) * rr * 150,
			surface: r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1,
			k,
		});
	}
}

const MixShot: React.FC = () => {
	const frame = useCurrentFrame();
	const p = interpolate(frame, [8, 56], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const swirl = Math.sin(p * Math.PI);
	return (
		<AbsoluteFill style={{background: '#0b0a10'}}>
			<Bokeh seed="mix" count={8} color="#ff9aa6" opacity={0.12} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{pieces.map((pc) => {
					const ang = swirl * (1.4 + (pc.k % 5) * 0.2);
					const cx = 540;
					const cy = 980;
					const x0 = pc.sx + (pc.ex - pc.sx) * p;
					const y0 = pc.sy + (pc.ey - pc.sy) * p;
					const x = cx + (x0 - cx) * Math.cos(ang) - (y0 - cy) * Math.sin(ang) * 0.5;
					const y = cy + (x0 - cx) * Math.sin(ang) * 0.5 + (y0 - cy) * Math.cos(ang);
					const z = 1 + 0.35 * swirl * Math.sin(pc.k);
					const size = 66 * (1 - p * 0.35) * z;
					return (
						<g key={pc.k} transform={`translate(${x} ${y}) rotate(${(pc.k * 37 + frame * 3 * swirl) % 360})`}>
							<rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * (0.15 + p * 0.3)} fill={pc.k % 3 ? '#b8404f' : '#c9566a'} stroke="#6e1622" strokeWidth={2} />
							<rect x={-size / 2 + 6} y={-size / 2 + 6} width={size * 0.5} height={size * 0.2} rx={4} fill="#fff" opacity={0.18} />
							{pc.surface ? <Bacterium x={0} y={0} size={0.75 * z} angle={pc.k * 23} seed={pc.k} /> : null}
						</g>
					);
				})}
			</svg>
			<div style={{position: 'absolute', top: 470, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [0, 10], [0, 1], clamp)}}>
				<Label text={p < 0.5 ? 'YÜZEY BAKTERİLERİ…' : '…HER YERE KARIŞIYOR'} color={C.bact} />
			</div>
			<Representative />
		</AbsoluteFill>
	);
};

// Köfte kesiti: bakteriler artık merkezde de (müzikte değişim anı)
export const pattyBacteria = new Array(34).fill(0).map((_, i) => {
	const a = random(`cb${i}`) * Math.PI * 2;
	const rr = Math.sqrt(random(`cr${i}`));
	return {x: 300 + Math.cos(a) * rr * 230, y: 146 + Math.sin(a) * rr * 66, angle: random(`ca${i}`) * 180, center: rr < 0.4};
});

const CenterShot: React.FC = () => {
	const frame = useCurrentFrame();
	const ring = 1 + 0.08 * Math.sin(frame / 4);
	const zoom = interpolate(frame, [0, 93], [1, 1.18], {easing: Easing.out(Easing.quad)});
	return (
		<AbsoluteFill>
			<Studio warm={0.4} />
			<div style={{position: 'absolute', left: -110, top: 600, transform: `scale(${zoom})`, transformOrigin: '650px 300px'}}>
				<PattySlice width={1300}>
					{pattyBacteria.map((b, i) => (
						<Bacterium key={i} x={b.x} y={b.y} size={0.55} angle={b.angle} seed={i} />
					))}
					<ellipse cx={300} cy={146} rx={90 * ring} ry={40 * ring} fill="none" stroke={C.danger} strokeWidth={4} strokeDasharray="10 6" />
				</PattySlice>
			</div>
			<AbsoluteFill style={{background: 'radial-gradient(70% 55% at 50% 50%, rgba(0,0,0,0), rgba(90,0,10,0.55))'}} />
			<div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<Label text="MERKEZDE BİLE!" color={C.danger} style={{fontSize: 44}} />
			</div>
			<Flash at={0} duration={10} strength={0.6} color="#ffd0d0" />
			<Representative />
		</AbsoluteFill>
	);
};

export const Grind: React.FC = () => {
	const s = GRIND_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.plate}>
				<MachineShot />
			</Sequence>
			<Sequence from={s.plate} durationInFrames={s.mix - s.plate}>
				<PlateShot />
			</Sequence>
			<Sequence from={s.mix} durationInFrames={s.center - s.mix}>
				<MixShot />
			</Sequence>
			<Sequence from={s.center}>
				<CenterShot />
			</Sequence>
		</AbsoluteFill>
	);
};


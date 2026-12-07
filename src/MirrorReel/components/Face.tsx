import React, {useId} from 'react';

// Stilize, sinematik ışıklı bir portre. viewBox: 400 x 500.
// Yüz bilerek ASİMETRİKTİR (gerçek yüzler gibi):
//  - izleyicinin solundaki kaş daha yüksek
//  - sağ yanakta bir ben
//  - gülüşün sağ köşesi daha yukarıda
//  - saç ayrımı sağda, perçem sola taranmış
// `flip` = 1 → aynadaki görüntü, -1 → fotoğraf (başkalarının gördüğü).
export type FaceProps = {
	flip?: number; // -1..1 arası, yatay ölçek (animasyonlu çevirme için)
	smile?: number; // 0..1
	surprise?: number; // 0..1
	blink?: number; // 0 açık .. 1 kapalı
	gazeX?: number; // -1..1
	gazeY?: number; // -1..1
	tilt?: number; // derece
	hairSway?: number; // -1..1
	lightSide?: number; // 0..1, yan ışığın şiddeti
	style?: React.CSSProperties;
	showAxis?: number; // 0..1 simetri ekseni opaklığı
};

// Asimetri noktaları (çevrilmemiş, aynadaki görüntü koordinatları)
export const FEATURES = {
	brow: {x: 154, y: 190, label: 'Kaş'},
	mole: {x: 262, y: 318, label: 'Ben'},
	smile: {x: 236, y: 326, label: 'Gülüş'},
	part: {x: 252, y: 104, label: 'Saç ayrımı'},
} as const;

export const featureX = (x: number, flip: number) => (flip < 0 ? 400 - x : x);

export const Face: React.FC<FaceProps> = ({
	flip = 1,
	smile = 0.35,
	surprise = 0,
	blink = 0,
	gazeX = 0,
	gazeY = 0,
	tilt = 0,
	hairSway = 0,
	lightSide = 0.7,
	style,
	showAxis = 0,
}) => {
	const id = useId().replace(/[^a-zA-Z0-9]/g, '');
	const u = (n: string) => `${n}-${id}`;

	const browLift = surprise * 12;
	const ly = 336 - smile * 9; // sol ağız köşesi
	const ry = 330 - smile * 15; // sağ köşe (daha yukarı: asimetrik gülüş)
	const lx = 166 - smile * 4;
	const rx = 236 + smile * 6;
	const openY = surprise * 15;
	const eyeOpen = Math.max(0.05, 1 - blink);
	const sway = hairSway * 8;

	const eye = (cx: number, cy: number, side: 'l' | 'r') => {
		const shape = `M ${cx - 25} ${cy} Q ${cx} ${cy - 17 - surprise * 4} ${cx + 25} ${cy} Q ${cx} ${cy + 13 + surprise * 2} ${cx - 25} ${cy} Z`;
		return (
			<g transform={`translate(0 ${cy}) scale(1 ${eyeOpen}) translate(0 ${-cy})`}>
				<clipPath id={u(`eye${side}`)}>
					<path d={shape} />
				</clipPath>
				<path d={shape} fill="#f3ece6" />
				<g clipPath={`url(#${u(`eye${side}`)})`}>
					<circle cx={cx + gazeX * 7} cy={cy + gazeY * 4} r={11.5} fill={`url(#${u('iris')})`} />
					<circle cx={cx + gazeX * 7} cy={cy + gazeY * 4} r={5} fill="#120b08" />
					<circle cx={cx + gazeX * 7 + 3.5} cy={cy + gazeY * 4 - 4} r={2.6} fill="#fff" opacity={0.95} />
					<path d={`M ${cx - 25} ${cy - 2} Q ${cx} ${cy - 18} ${cx + 25} ${cy - 2}`} stroke="#000" strokeOpacity={0.25} strokeWidth={8} fill="none" />
				</g>
				<path d={`M ${cx - 26} ${cy + 1} Q ${cx} ${cy - 18 - surprise * 4} ${cx + 26} ${cy + 1}`} stroke="#2a1812" strokeWidth={3.2} fill="none" strokeLinecap="round" />
				<path d={`M ${cx - 22} ${cy + 5} Q ${cx} ${cy + 14} ${cx + 22} ${cy + 5}`} stroke="#8a5a45" strokeOpacity={0.5} strokeWidth={1.4} fill="none" />
			</g>
		);
	};

	return (
		<svg viewBox="0 0 400 500" style={{overflow: 'visible', ...style}}>
			<defs>
				<radialGradient id={u('skin')} cx="42%" cy="40%" r="70%">
					<stop offset="0%" stopColor="#f4c9a8" />
					<stop offset="55%" stopColor="#dba07c" />
					<stop offset="100%" stopColor="#9c6248" />
				</radialGradient>
				<radialGradient id={u('iris')}>
					<stop offset="0%" stopColor="#6b4a22" />
					<stop offset="60%" stopColor="#4a3014" />
					<stop offset="100%" stopColor="#1d1208" />
				</radialGradient>
				<linearGradient id={u('hair')} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="#3b2417" />
					<stop offset="100%" stopColor="#120a06" />
				</linearGradient>
				<linearGradient id={u('shade')} x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stopColor="#fff2df" stopOpacity={0.18 * lightSide} />
					<stop offset="45%" stopColor="#000" stopOpacity={0} />
					<stop offset="100%" stopColor="#2a0f05" stopOpacity={0.55 * lightSide} />
				</linearGradient>
				<linearGradient id={u('shirt')} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="#2c3c55" />
					<stop offset="100%" stopColor="#0d1420" />
				</linearGradient>
				<filter id={u('soft')} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="9" />
				</filter>
				<filter id={u('soft2')} x="-50%" y="-50%" width="200%" height="200%">
					<feGaussianBlur stdDeviation="2.2" />
				</filter>
				<clipPath id={u('faceClip')}>
					<path d="M 84 230 C 84 120, 316 120, 316 230 C 316 330, 268 402, 200 406 C 132 402, 84 330, 84 230 Z" />
				</clipPath>
			</defs>

			<g transform={`translate(200 0) scale(${flip} 1) translate(-200 0)`}>
				{/* omuzlar */}
				<path d="M 20 520 C 40 440, 120 418, 168 408 L 232 408 C 280 418, 360 440, 380 520 Z" fill={`url(#${u('shirt')})`} />
				<path d="M 168 360 L 232 360 L 238 420 C 220 440, 180 440, 162 420 Z" fill="#b97a5b" />
				<path d="M 168 380 C 190 400, 214 400, 232 384 L 232 360 L 168 360 Z" fill="#000" opacity={0.25} />

				<g transform={`rotate(${tilt} 200 320)`}>
					{/* arka saç */}
					<path d={`M 72 250 C 52 120, 120 56, 200 54 C 292 54, 352 120, 334 262 C 332 300, 328 330, 320 352 L 316 240 C 300 180, 108 180, 86 240 L 82 344 C 72 312, 68 282, 72 250 Z`} fill={`url(#${u('hair')})`} />
					{/* kulaklar */}
					<ellipse cx={86} cy={262} rx={15} ry={30} fill="#c98a68" />
					<ellipse cx={314} cy={262} rx={15} ry={30} fill="#a8694d" />
					{/* yüz */}
					<path d="M 84 230 C 84 120, 316 120, 316 230 C 316 330, 268 402, 200 406 C 132 402, 84 330, 84 230 Z" fill={`url(#${u('skin')})`} />
					<g clipPath={`url(#${u('faceClip')})`}>
						<ellipse cx={138} cy={296} rx={30} ry={20} fill="#e0786a" opacity={0.22} filter={`url(#${u('soft')})`} />
						<ellipse cx={264} cy={296} rx={30} ry={20} fill="#e0786a" opacity={0.18} filter={`url(#${u('soft')})`} />
						<rect x={0} y={0} width={400} height={500} fill={`url(#${u('shade')})`} />
						<ellipse cx={200} cy={400} rx={110} ry={28} fill="#3a160a" opacity={0.35} filter={`url(#${u('soft')})`} />
					</g>

					{/* kaşlar (asimetrik) */}
					<path d={`M 126 ${202 - browLift} Q 152 ${180 - browLift} 182 ${196 - browLift}`} stroke="#2b1a10" strokeWidth={8} fill="none" strokeLinecap="round" />
					<path d={`M 220 ${203 - browLift * 0.8} Q 246 ${195 - browLift * 0.8} 274 ${205 - browLift * 0.8}`} stroke="#2b1a10" strokeWidth={8} fill="none" strokeLinecap="round" />

					{eye(155, 232, 'l')}
					{eye(245, 233, 'r')}

					{/* burun */}
					<path d="M 204 236 C 200 262, 192 282, 188 292" stroke="#7a442e" strokeOpacity={0.45} strokeWidth={3} fill="none" strokeLinecap="round" filter={`url(#${u('soft2')})`} />
					<path d="M 182 294 C 188 304, 212 304, 218 294" stroke="#6b3a26" strokeOpacity={0.6} strokeWidth={3} fill="none" strokeLinecap="round" />
					<ellipse cx={191} cy={297} rx={5} ry={2.6} fill="#4d2618" opacity={0.65} />
					<ellipse cx={210} cy={297} rx={5} ry={2.6} fill="#4d2618" opacity={0.65} />
					<ellipse cx={196} cy={272} rx={5} ry={14} fill="#fff" opacity={0.12} filter={`url(#${u('soft2')})`} />

					{/* ağız */}
					{openY > 0.5 ? (
						<ellipse cx={201} cy={338} rx={15 - surprise * 2} ry={3 + openY} fill="#3a0f12" />
					) : null}
					<path
						d={`M ${lx} ${ly} Q 184 ${322 - smile * 3} 200 ${326 - smile * 2} Q 216 ${320 - smile * 3} ${rx} ${ry} Q ${203} ${346 + smile * 10 + openY} ${lx} ${ly} Z`}
						fill="#b25a5f"
						opacity={openY > 0.5 ? 0.75 : 1}
					/>
					<path d={`M ${lx} ${ly} Q 201 ${334 + smile * 9 + openY * 0.5} ${rx} ${ry}`} stroke="#5e1f23" strokeWidth={2.6} fill="none" strokeLinecap="round" />
					<path d={`M ${190} ${341 + smile * 8} Q 203 ${345 + smile * 9} 214 ${340 + smile * 8}`} stroke="#fff" strokeOpacity={0.25} strokeWidth={2} fill="none" />

					{/* ben */}
					<circle cx={FEATURES.mole.x} cy={FEATURES.mole.y} r={3.8} fill="#4a2a1a" />

					{/* ön saç: sağdan ayrılıp sola taranmış perçem */}
					<path
						d={`M 84 236 C 78 140, 140 82, 222 84 C 284 86, 322 128, 318 222 C 306 170, 282 132, 252 ${104 + sway * 0.3} C 226 ${150 + sway}, ${160 + sway} 176, 102 ${236 + sway * 0.5} Z`}
						fill={`url(#${u('hair')})`}
					/>
					<path d={`M 252 ${106} C 232 ${146 + sway}, ${180 + sway} 170, 120 ${214}`} stroke="#6a4430" strokeOpacity={0.5} strokeWidth={2} fill="none" />
					<path d={`M 236 96 C 200 120, ${150 + sway} 150, 108 200`} stroke="#7a5038" strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
				</g>
			</g>

			{showAxis > 0 ? (
				<line x1={200} y1={40} x2={200} y2={440} stroke="#ffd54a" strokeWidth={2.5} strokeDasharray="10 8" opacity={showAxis} />
			) : null}
		</svg>
	);
};

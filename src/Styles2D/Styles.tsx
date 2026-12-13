// 2D stil denemeleri: aynı sahne (kanepede oturan kişi, cepte parlayan hayalet, sehpada sessiz telefon)
// beş farklı çizim diliyle. Geometri ortak; her stil renk, çizgi, doku ve filtreyi kendisi uygular.
// Tamamı kodla (SVG) çizilir; dış görsel yok.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {SANS} from '../Kit/Look';

// ---------- ortak sahne ----------
type Role =
	| 'window' | 'moon' | 'frame' | 'pole' | 'shade'
	| 'couch' | 'couch2' | 'couchDark'
	| 'jeans' | 'jeansDark' | 'shoe'
	| 'hoodie' | 'hoodieDark' | 'skin' | 'skinDark' | 'hair'
	| 'wood' | 'woodDark' | 'phone';
type Part =
	| {k: 'line'; a: [number, number]; b: [number, number]; w: number; r: Role}
	| {k: 'path'; d: string; r: Role}
	| {k: 'circle'; c: [number, number]; rad: number; r: Role}
	| {k: 'ellipse'; c: [number, number]; rx: number; ry: number; r: Role; rot?: number}
	| {k: 'rect'; x: number; y: number; w: number; h: number; rx: number; r: Role};

const FLOOR = 1500;
const PARTS: Part[] = [
	// pencere ve ay
	{k: 'rect', x: 640, y: 420, w: 320, h: 360, rx: 10, r: 'window'},
	{k: 'circle', c: [870, 510], rad: 40, r: 'moon'},
	{k: 'line', a: [800, 420], b: [800, 780], w: 12, r: 'frame'},
	{k: 'line', a: [640, 600], b: [960, 600], w: 12, r: 'frame'},
	// lamba
	{k: 'line', a: [150, 650], b: [150, FLOOR], w: 10, r: 'pole'},
	{k: 'path', d: 'M95 560 L205 560 L232 652 L68 652 Z', r: 'shade'},
	// kanepe
	{k: 'rect', x: 110, y: 860, w: 220, h: 470, rx: 50, r: 'couch2'},
	{k: 'rect', x: 110, y: 1190, w: 610, h: 160, rx: 40, r: 'couch'},
	{k: 'rect', x: 135, y: 1345, w: 560, h: 75, rx: 14, r: 'couchDark'},
	{k: 'rect', x: 150, y: 1418, w: 22, h: 42, rx: 6, r: 'couchDark'},
	{k: 'rect', x: 660, y: 1418, w: 22, h: 42, rx: 6, r: 'couchDark'},
	// arka bacak
	{k: 'line', a: [335, 1150], b: [600, 1142], w: 112, r: 'jeansDark'},
	{k: 'line', a: [600, 1142], b: [640, 1440], w: 90, r: 'jeansDark'},
	{k: 'ellipse', c: [690, 1468], rx: 62, ry: 26, r: 'shoe'},
	// gövde
	{k: 'path', d: 'M262 1200 C240 1060 240 930 282 852 C312 800 404 790 436 832 C466 900 468 1060 458 1200 Z', r: 'hoodie'},
	{k: 'line', a: [378, 806], b: [390, 752], w: 46, r: 'skin'},
	{k: 'ellipse', c: [362, 826], rx: 84, ry: 30, r: 'hoodieDark', rot: -6},
	// baş: hafifçe öne eğik, cebe bakıyor
	{k: 'circle', c: [398, 686], rad: 80, r: 'skin'},
	{k: 'circle', c: [474, 716], rad: 15, r: 'skin'},
	{k: 'path', d: 'M318 706 C296 600 384 572 452 610 C474 628 470 646 446 648 C404 642 366 664 356 724 Z', r: 'hair'},
	{k: 'circle', c: [382, 700], rad: 15, r: 'skinDark'},
	// ön bacak
	{k: 'line', a: [330, 1180], b: [622, 1170], w: 122, r: 'jeans'},
	{k: 'line', a: [628, 1176], b: [676, 1458], w: 98, r: 'jeans'},
	{k: 'ellipse', c: [730, 1486], rx: 66, ry: 28, r: 'shoe'},
	// kol: el dizde (cep açıkta kalsın)
	{k: 'line', a: [362, 862], b: [404, 1058], w: 66, r: 'hoodie'},
	{k: 'line', a: [404, 1058], b: [590, 1104], w: 56, r: 'hoodie'},
	{k: 'ellipse', c: [622, 1108], rx: 36, ry: 25, r: 'skin', rot: 12},
	// sehpa ve telefon
	{k: 'rect', x: 805, y: 1240, w: 235, h: 24, rx: 6, r: 'wood'},
	{k: 'line', a: [835, 1264], b: [835, FLOOR], w: 14, r: 'woodDark'},
	{k: 'line', a: [1010, 1264], b: [1010, FLOOR], w: 14, r: 'woodDark'},
	{k: 'rect', x: 868, y: 1226, w: 104, h: 14, rx: 5, r: 'phone'},
];
const GHOST_C: [number, number] = [470, 1176];

type Palette = Record<Role, string>;
type Look = {
	card?: string;
	pal: Palette;
	wall: React.ReactNode; // arka plan
	outline?: {color: string; w: number};
	partFilter?: string; // her parçaya uygulanan filtre id
	sceneFilter?: string;
	ghost: React.ReactNode;
	defs?: React.ReactNode;
	over?: React.ReactNode; // doku vb.
	labelColor: string;
};

const PartEl: React.FC<{p: Part; fill: string; outline?: {color: string; w: number}; filter?: string}> = ({p, fill, outline, filter}) => {
	const f = filter ? `url(#${filter})` : undefined;
	const sw = outline?.w ?? 0;
	const st = outline?.color;
	switch (p.k) {
		case 'line':
			return (
				<g filter={f}>
					{outline ? <line x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]} stroke={st} strokeWidth={p.w + sw * 2} strokeLinecap="round" /> : null}
					<line x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]} stroke={fill} strokeWidth={p.w} strokeLinecap="round" />
				</g>
			);
		case 'path':
			return <path d={p.d} fill={fill} stroke={st} strokeWidth={sw * 2} strokeLinejoin="round" filter={f} paintOrder="stroke" />;
		case 'circle':
			return <circle cx={p.c[0]} cy={p.c[1]} r={p.rad} fill={fill} stroke={st} strokeWidth={sw * 2} filter={f} paintOrder="stroke" />;
		case 'ellipse':
			return <ellipse cx={p.c[0]} cy={p.c[1]} rx={p.rx} ry={p.ry} fill={fill} stroke={st} strokeWidth={sw * 2} filter={f} paintOrder="stroke" transform={p.rot ? `rotate(${p.rot} ${p.c[0]} ${p.c[1]})` : undefined} />;
		case 'rect':
			return <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.rx} fill={fill} stroke={st} strokeWidth={sw * 2} filter={f} paintOrder="stroke" />;
	}
};

const Scene: React.FC<{look: Look; parts?: Part[]; fillOf?: (r: Role) => string}> = ({look, parts = PARTS, fillOf}) => (
	<g filter={look.sceneFilter ? `url(#${look.sceneFilter})` : undefined}>
		{parts.map((p, i) => (
			<React.Fragment key={i}>
				<PartEl p={p} fill={fillOf ? fillOf(p.r) : look.pal[p.r]} outline={look.outline} filter={look.partFilter} />
				{/* hayalet: ön uyluk çizildikten hemen sonra, koldan önce */}
				{i === 23 ? look.ghost : null}
			</React.Fragment>
		))}
	</g>
);

const Label: React.FC<{n: number; name: string; note: string; color: string; card?: string}> = ({n, name, note, color, card}) => (
	<div style={{position: 'absolute', top: 210, left: card ? 170 : 0, right: card ? 170 : 0, textAlign: 'center', color, fontFamily: SANS, background: card, padding: card ? '18px 0 22px' : undefined, borderRadius: 16}}>
		<div style={{fontSize: 30, fontWeight: 600, letterSpacing: '0.3em', opacity: 0.75}}>STİL {n}</div>
		<div style={{fontSize: 66, fontWeight: 800, marginTop: 6}}>{name}</div>
		<div style={{fontSize: 30, fontWeight: 500, marginTop: 8, opacity: 0.7}}>{note}</div>
	</div>
);

const Frame: React.FC<{look: Look; n: number; name: string; note: string; bg: string; children?: React.ReactNode}> = ({look, n, name, note, bg, children}) => (
	<AbsoluteFill style={{background: bg}}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
			<defs>{look.defs}</defs>
			{look.wall}
			{children ?? <Scene look={look} />}
			{look.over}
		</svg>
		<Label n={n} name={name} note={note} color={look.labelColor} card={look.card} />
	</AbsoluteFill>
);

const rings = (stroke: string, base = 1, dash?: string) =>
	[0, 1, 2, 3].map((k) => (
		<ellipse key={k} cx={GHOST_C[0]} cy={GHOST_C[1]} rx={95 + k * 55} ry={(95 + k * 55) * 0.42} fill="none" stroke={stroke} strokeWidth={5 - k} strokeDasharray={dash} opacity={base * (0.85 - k * 0.2)} />
	));
const ghostPhone = (stroke: string, w: number, fill = 'none') => <rect x={GHOST_C[0] - 66} y={GHOST_C[1] - 32} width={132} height={64} rx={14} fill={fill} stroke={stroke} strokeWidth={w} transform={`rotate(-3 ${GHOST_C[0]} ${GHOST_C[1]})`} />;
const noise = (id: string, freq: number, oct: number, alpha: number, seed = 3) => (
	<filter id={id} x="0" y="0" width="100%" height="100%">
		<feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={oct} seed={seed} />
		<feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${alpha} 0`} />
	</filter>
);

// ================= 1. Düz vektör =================
const FLAT: Palette = {
	window: '#24305c', moon: '#fff3c4', frame: '#151b36', pole: '#2c2540', shade: '#ffcf7a',
	couch: '#d77a5f', couch2: '#c0664d', couchDark: '#8e4636',
	jeans: '#3e6fd8', jeansDark: '#2d55ab', shoe: '#f4f1ea',
	hoodie: '#f2b84b', hoodieDark: '#d99a2e', skin: '#f1b48e', skinDark: '#d9946d', hair: '#2a1d2e',
	wood: '#8a5a3c', woodDark: '#6b432c', phone: '#1a1d2b',
};
export const StilDuz: React.FC = () => (
	<Frame
		n={1}
		name="Düz vektör"
		note="sade şekiller, yumuşak gölge, parlak renk"
		bg="#141a33"
		look={{
			pal: FLAT,
			labelColor: '#fff',
			defs: (
				<>
					<linearGradient id="d-wall" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#1d2547" />
						<stop offset="1" stopColor="#121733" />
					</linearGradient>
					<radialGradient id="d-lamp">
						<stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
						<stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
					</radialGradient>
					<filter id="d-glow" x="-50%" y="-50%" width="200%" height="200%">
						<feGaussianBlur stdDeviation="10" result="b" />
						<feMerge>
							<feMergeNode in="b" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</>
			),
			wall: (
				<>
					<rect width={1080} height={FLOOR} fill="url(#d-wall)" />
					<rect y={FLOOR} width={1080} height={420} fill="#0d1126" />
					<circle cx={150} cy={650} r={420} fill="url(#d-lamp)" />
					<ellipse cx={560} cy={FLOOR + 8} rx={520} ry={26} fill="#000" opacity={0.35} />
				</>
			),
			ghost: (
				<g filter="url(#d-glow)">
					{rings('#5ff2ff')}
					{ghostPhone('#5ff2ff', 7, 'rgba(95,242,255,0.18)')}
				</g>
			),
		}}
	/>
);

// ================= 2. Mürekkep çizgi =================
const INK = '#1b1b1d';
const PAPER = '#f4efe4';
const inkPal = Object.fromEntries(
	(Object.keys(FLAT) as Role[]).map((r) => [r, ['hair', 'phone', 'frame', 'pole'].includes(r) ? INK : r === 'moon' ? PAPER : '#fbf8f1']),
) as Palette;
export const StilCizgi: React.FC = () => (
	<Frame
		n={2}
		name="Mürekkep çizgi"
		note="el çizimi kontur, tek vurgu rengi"
		bg={PAPER}
		look={{
			pal: inkPal,
			outline: {color: INK, w: 3.5},
			sceneFilter: 'i-wobble',
			labelColor: INK,
			defs: (
				<>
					<filter id="i-wobble">
						<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" />
						<feDisplacementMap in="SourceGraphic" scale="5" />
					</filter>
					<pattern id="i-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
						<line x1="0" y1="0" x2="0" y2="14" stroke={INK} strokeWidth="2" opacity="0.5" />
					</pattern>
					{noise('i-grain', 0.9, 2, 0.12)}
				</>
			),
			wall: (
				<>
					<rect width={1080} height={1920} fill={PAPER} />
					<rect x={640} y={420} width={320} height={360} fill="url(#i-hatch)" />
					<line x1={0} y1={FLOOR} x2={1080} y2={FLOOR} stroke={INK} strokeWidth={4} filter="url(#i-wobble)" />
					<path d={`M120 ${FLOOR + 18} Q560 ${FLOOR + 40} 1000 ${FLOOR + 16}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
				</>
			),
			ghost: (
				<g>
					{rings('#00a9c7', 1, '14 10')}
					{ghostPhone('#00a9c7', 6, 'rgba(0,169,199,0.12)')}
				</g>
			),
			over: <rect width={1080} height={1920} filter="url(#i-grain)" />,
		}}
	/>
);

// ================= 3. Kâğıt kesik =================
const CUT: Palette = {
	window: '#33467a', moon: '#f6ecc9', frame: '#22305a', pole: '#3a3048', shade: '#f2c98a',
	couch: '#b5654a', couch2: '#a05640', couchDark: '#7a3f30',
	jeans: '#4c6fa8', jeansDark: '#3b5a8c', shoe: '#efe9dc',
	hoodie: '#e3a857', hoodieDark: '#c68c3f', skin: '#e9b597', skinDark: '#cf987a', hair: '#3a2a2a',
	wood: '#9b6b4a', woodDark: '#7d5539', phone: '#232533',
};
export const StilKagit: React.FC = () => (
	<Frame
		n={3}
		name="Kâğıt kesik"
		note="katman katman kâğıt, gerçek gölge, lif dokusu"
		bg="#263453"
		look={{
			pal: CUT,
			partFilter: 'k-cut',
			labelColor: '#f6ecc9',
			defs: (
				<>
					<filter id="k-cut" x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="11" result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale="3" result="d" />
						<feDropShadow in="d" dx="0" dy="7" stdDeviation="6" floodColor="#0a0f1e" floodOpacity="0.55" />
					</filter>
					{noise('k-fiber', 0.55, 4, 0.22, 5)}
					<radialGradient id="k-lamp">
						<stop offset="0" stopColor="#f2c98a" stopOpacity="0.35" />
						<stop offset="1" stopColor="#f2c98a" stopOpacity="0" />
					</radialGradient>
				</>
			),
			wall: (
				<>
					<rect width={1080} height={1920} fill="#263453" />
					{/* arkadaki kâğıt katmanları: duvar ve zemin */}
					<path d={`M0 0 H1080 V${FLOOR - 40} Q540 ${FLOOR - 70} 0 ${FLOOR - 30} Z`} fill="#2d3d61" filter="url(#k-cut)" />
					<circle cx={150} cy={650} r={380} fill="url(#k-lamp)" />
					<path d={`M0 ${FLOOR} Q540 ${FLOOR - 20} 1080 ${FLOOR + 10} V1920 H0 Z`} fill="#1c2640" filter="url(#k-cut)" />
				</>
			),
			ghost: (
				<g filter="url(#k-cut)">
					{[3, 2, 1, 0].map((k) => (
						<ellipse key={k} cx={GHOST_C[0]} cy={GHOST_C[1]} rx={95 + k * 55} ry={(95 + k * 55) * 0.42} fill={['#bff8ff', '#8ef0ff', '#5fe1f5', '#3cc9e3'][k]} opacity={0.5 - k * 0.08} />
					))}
					{ghostPhone('#effdff', 6, '#5fe1f5')}
				</g>
			),
			over: <rect width={1080} height={1920} filter="url(#k-fiber)" style={{mixBlendMode: 'multiply'}} />,
		}}
	/>
);

// ================= 4. Risograf =================
// İki mürekkep: floresan pembe ve mavi. Açık tonlar yarım ton nokta, koyular düz; baskı kayması var.
const PINK = '#ff48b0';
const BLUE = '#0078bf';
const RISO: Record<Role, [number, number]> = {
	// [mavi, pembe] ton (0 yok … 1 düz)
	window: [1, 0], moon: [0, 0], frame: [1, 0.6], pole: [1, 1], shade: [0, 0.6],
	couch: [0.35, 0.8], couch2: [0.6, 0.8], couchDark: [1, 0.8],
	jeans: [1, 0], jeansDark: [1, 0.35], shoe: [0, 0],
	hoodie: [0, 1], hoodieDark: [0.35, 1], skin: [0, 0.35], skinDark: [0, 0.6], hair: [1, 1],
	wood: [0.35, 0.6], woodDark: [0.6, 1], phone: [1, 1],
};
const dotFill = (ink: 'b' | 'p', tone: number) => (tone <= 0 ? 'none' : tone >= 0.99 ? (ink === 'b' ? BLUE : PINK) : `url(#r-${ink}${Math.round(tone * 100)})`);
const halftones = [0.18, 0.35, 0.6, 0.8].flatMap((tn) =>
	(['b', 'p'] as const).map((ink) => (
		<pattern key={ink + tn} id={`r-${ink}${Math.round(tn * 100)}`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform={`rotate(${ink === 'b' ? 15 : 75})`}>
			<circle cx="5.5" cy="5.5" r={Math.sqrt(tn) * 5.6} fill={ink === 'b' ? BLUE : PINK} />
		</pattern>
	)),
);
export const StilRiso: React.FC = () => {
	const look: Look = {pal: FLAT, labelColor: BLUE, ghost: null, wall: <rect width={1080} height={1920} fill="#f2ecdf" />};
	const layer = (ink: 'b' | 'p', dx: number, dy: number) => (
		<g transform={`translate(${dx} ${dy})`} style={{mixBlendMode: 'multiply'}}>
			<rect width={1080} height={FLOOR} fill={dotFill(ink, ink === 'b' ? 0.18 : 0)} />
			<rect y={FLOOR} width={1080} height={420} fill={dotFill(ink, ink === 'b' ? 0.35 : 0.18)} />
			{ink === 'p' ? <circle cx={150} cy={650} r={300} fill="url(#r-p18)" /> : null}
			{PARTS.map((p, i) => (
				<React.Fragment key={i}>
					<PartEl p={p} fill={dotFill(ink, RISO[p.r][ink === 'b' ? 0 : 1])} />
					{i === 23 && ink === 'b' ? ghostPhone('#f2ecdf', 0, '#f2ecdf') : null}
					{/* açık renkli parçalar kâğıdı örtsün diye alttan kâğıt rengi */}
					{i === 23 && ink === 'p' ? (
						<g>
							{rings(PINK, 1.3)}
							{ghostPhone(PINK, 10, PINK)}
						</g>
					) : null}
				</React.Fragment>
			))}
		</g>
	);
	return (
		<Frame n={4} name="Risograf" note="iki mürekkep, yarım ton nokta, baskı kayması" bg="#f2ecdf" look={{...look, card: '#f2ecdf', defs: <>{halftones}{noise('r-grain', 0.75, 3, 0.28, 9)}</>, over: <rect width={1080} height={1920} filter="url(#r-grain)" style={{mixBlendMode: 'multiply'}} />}}>
			{/* kâğıt rengi taban: önde duran parçalar arkadakini örtsün */}
			<g>
				{PARTS.map((p, i) => (
					<PartEl key={i} p={p} fill="#f2ecdf" />
				))}
			</g>
			{layer('b', 0, 0)}
			{layer('p', 5, -3)}
		</Frame>
	);
};

// ================= 5. Suluboya =================
const WC: Palette = {
	window: '#3b4f8f', moon: '#fbf0c8', frame: '#2b3768', pole: '#3c3350', shade: '#f7c77e',
	couch: '#c97b63', couch2: '#b86a55', couchDark: '#8c4d3f',
	jeans: '#4f7ac2', jeansDark: '#3d629f', shoe: '#efe6d6',
	hoodie: '#e7b465', hoodieDark: '#c99446', skin: '#efbf9d', skinDark: '#d59f80', hair: '#3b2c35',
	wood: '#a47253', woodDark: '#82593f', phone: '#2a2c3c',
};
export const StilSuluboya: React.FC = () => (
	<Frame
		n={5}
		name="Suluboya"
		note="yumuşak kenar, boya birikmesi, kâğıt dokusu"
		bg="#efe6d6"
		look={{
			pal: WC,
			partFilter: 'w-paint',
			labelColor: '#fbf0c8',
			defs: (
				<>
					<filter id="w-paint" x="-20%" y="-20%" width="140%" height="140%">
						<feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="4" result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale="14" result="d" />
						<feGaussianBlur in="d" stdDeviation="1.6" result="s" />
						{/* kenarda boya birikmesi: içi biraz açık, kenar koyu */}
						<feMorphology in="s" operator="erode" radius="5" result="in" />
						<feGaussianBlur in="in" stdDeviation="6" result="inb" />
						<feComponentTransfer in="inb" result="light">
							<feFuncA type="linear" slope="0.16" />
						</feComponentTransfer>
						<feFlood floodColor="#ffffff" result="w" />
						<feComposite in="w" in2="light" operator="in" result="wl" />
						<feComposite in="wl" in2="s" operator="atop" result="lit" />
						<feComponentTransfer in="lit">
							<feFuncA type="linear" slope="0.97" />
						</feComponentTransfer>
					</filter>
					<filter id="w-wash" x="-30%" y="-30%" width="160%" height="160%">
						<feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="2" result="n" />
						<feDisplacementMap in="SourceGraphic" in2="n" scale="60" result="d" />
						<feGaussianBlur in="d" stdDeviation="18" />
					</filter>
					{noise('w-paper', 0.65, 4, 0.18, 12)}
				</>
			),
			wall: (
				<g filter="url(#w-wash)">
					<rect x={-40} y={-40} width={1160} height={FLOOR + 30} fill="#33437a" opacity={0.85} />
					<circle cx={170} cy={660} r={300} fill="#f7c77e" opacity={0.55} />
					<rect x={-40} y={FLOOR} width={1160} height={460} fill="#2a3158" opacity={0.85} />
					{Array.from({length: 7}).map((_, k) => (
						<circle key={k} cx={random(`wx${k}`) * 1080} cy={300 + random(`wy${k}`) * 1100} r={60 + random(`wr${k}`) * 120} fill="#1f2a55" opacity={0.25} />
					))}
				</g>
			),
			ghost: (
				<g filter="url(#w-wash)">
					<ellipse cx={GHOST_C[0]} cy={GHOST_C[1]} rx={210} ry={95} fill="#7ff0ff" opacity={0.45} />
					<ellipse cx={GHOST_C[0]} cy={GHOST_C[1]} rx={120} ry={60} fill="#c9fbff" opacity={0.6} />
				</g>
			),
			over: (
				<>
					<g filter="url(#w-paint)">{ghostPhone('#e9fdff', 6, 'rgba(201,251,255,0.35)')}</g>
					<rect width={1080} height={1920} filter="url(#w-paper)" style={{mixBlendMode: 'multiply'}} />
				</>
			),
		}}
	/>
);

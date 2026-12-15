// Rekonstrüktif Bellek · Köpek, ÖNDEN (kameraya doğru dörtnala). Mastifin ön görünüşü:
// kesik dik kulaklar, ağır kaş, sarı öfkeli gözler, geniş kutu burun, sonuna kadar açık ağız (dişeti, köpek dişleri, dil),
// sarkık dudaklar, çivili tasma + halka, geniş göğüs ve omuzlar, sırayla kalkan ön bacaklar, arkada kalça ve kuyruk.
// Birim: köpek birimi; zemin y=0, yukarı −y; genişlik ~±110. Işık arkadan (gün batımı) → kenarlarda turuncu kenar ışığı.
import React from 'react';
import {nextId, S} from '../Cast/paint';

const C = {
	coat: '#4a3d36',
	coatSh: '#1e1714',
	far: '#2a221e',
	mask: '#231b18',
	maskSh: '#0e0a09',
	gum: '#8a3a42',
	mouth: '#2a0c0e',
	tongue: '#b85a6a',
	tongueSh: '#7a3044',
	tooth: '#f1e8d8',
	toothSh: '#b9ab94',
	eye: '#f0b52a',
	leather: '#5a3020',
	leatherSh: '#2e170c',
	metal: '#c8ccd2',
	metalSh: '#6a6e76',
	sheen: '#8a7a6e',
};

const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0 Z`;

/** Ön bacak: omuzdan patiye; lift 0 (yerde) … 1 (kalkık, pati kameraya yakın) */
const ForeLeg: React.FC<{x: number; lift: number; side: 1 | -1}> = ({x, lift, side}) => {
	const top = -190;
	const pawY = -lift * 95;
	const elbowY = -110 - lift * 25;
	const kx = x + side * 6 * lift;
	const w0 = 46;
	const w1 = 34;
	const ps = 1 + 0.28 * lift; // kalkan pati kameraya yaklaşır → büyür
	const d = `M${x - w0 / 2} ${top} C${x - w0 / 2 - 4} ${elbowY - 30} ${kx - w1 / 2 - 6} ${elbowY} ${kx - w1 / 2} ${elbowY + 20} L${kx - 15 * ps} ${pawY - 18} L${kx + 15 * ps} ${pawY - 18} L${kx + w1 / 2} ${elbowY + 20} C${kx + w1 / 2 + 6} ${elbowY} ${x + w0 / 2 + 4} ${elbowY - 30} ${x + w0 / 2} ${top} Z`;
	return (
		<g>
			<S d={d} fill={C.coat} sh={C.coatSh} off={[-5, -4]} blur={5} />
			{/* pati: önden üç parmak + tırnaklar */}
			<S d={ell(kx, pawY - 10, 22 * ps, 15 * ps)} fill={C.coat} sh={C.coatSh} off={[-3, -3]} blur={3} />
			{[-1, 0, 1].map((k) => (
				<g key={k}>
					<path d={`M${kx + k * 11 * ps} ${pawY - 20 * ps} l0 ${14 * ps}`} stroke={C.coatSh} strokeWidth={2} />
					<path d={`M${kx + k * 11 * ps - 2} ${pawY - 2} l2 ${6 * ps} l2 ${-6 * ps} Z`} fill="#141010" />
				</g>
			))}
		</g>
	);
};

/** glow: 0…1 gözlerde kızıl parıltı (Mert'in abartılı versiyonu) */
export const DogFront: React.FC<{ph: number; f?: number; rim?: string; glow?: number}> = ({ph, f = 0, rim = '#ffab66', glow = 0}) => {
	const a = ph * Math.PI * 2;
	const liftL = Math.max(0, Math.sin(a));
	const liftR = Math.max(0, Math.sin(a + Math.PI * 0.85));
	const bob = -14 * Math.abs(Math.sin(a));
	const roll = 3 * Math.sin(a);
	const hb = 4 * Math.sin(a + 1.2);
	const fid = nextId('dfrim');
	const gid = nextId('dfglow');
	const tail = 10 * Math.sin(a * 2);
	return (
		<g>
			<defs>
				<radialGradient id={gid}>
					<stop offset="0" stopColor="#ffd08a" stopOpacity={1} />
					<stop offset="0.35" stopColor="#ff5a20" stopOpacity={0.75} />
					<stop offset="1" stopColor="#ff2a10" stopOpacity={0} />
				</radialGradient>
				<filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
					<feColorMatrix in="SourceGraphic" type="matrix" values="0.86 0 0 0 0.02  0 0.8 0 0 0.01  0 0 0.78 0 0  0 0 0 1 0" result="dark" />
					<feOffset in="SourceAlpha" dx={-5} dy={6} result="sh" />
					<feComposite in="SourceAlpha" in2="sh" operator="out" result="edge" />
					<feGaussianBlur in="edge" stdDeviation={1.8} result="edgeb" />
					<feFlood floodColor={rim} result="c" />
					<feComposite in="c" in2="edgeb" operator="in" result="rimc" />
					<feMerge>
						<feMergeNode in="dark" />
						<feMergeNode in="rimc" />
					</feMerge>
				</filter>
			</defs>
			{/* zemin gölgesi */}
			<ellipse cx={0} cy={2} rx={120} ry={16} fill="#000" opacity={0.35} />
			<g filter={`url(#${fid})`} transform={`translate(0 ${bob}) rotate(${roll} 0 -150)`}>
				{/* arkada: kalça, kuyruk, arka bacaklar (ön bacakların arasından görünür) */}
				<S d={ell(0, -250, 92, 58)} fill={C.far} sh={C.coatSh} off={[-6, -6]} blur={6} />
				<path d={`M50 -276 C78 -300 ${92 + tail} -318 ${96 + tail} -346`} fill="none" stroke={C.far} strokeWidth={13} strokeLinecap="round" />
				{[-1, 1].map((k) => (
					<g key={k}>
						<path d={`M${k * 30} -170 C${k * 32} -110 ${k * 26} -60 ${k * 24} ${-8 - (k > 0 ? liftL : liftR) * 30}`} fill="none" stroke={C.far} strokeWidth={26} strokeLinecap="round" />
						<ellipse cx={k * 24} cy={-6 - (k > 0 ? liftL : liftR) * 30} rx={16} ry={9} fill={C.far} />
					</g>
				))}
				{/* göğüs ve omuzlar */}
				<S d={ell(0, -200, 88, 104)} fill={C.coat} sh={C.coatSh} off={[-10, -10]} blur={10} />
				{[-1, 1].map((k) => (
					<S key={k} d={ell(k * 66, -226, 48, 72)} fill={C.coat} sh={C.coatSh} off={[-8, -8]} blur={8} />
				))}
				{/* göğüs kası ayrımı ve parıltı */}
				<path d="M0 -250 C-6 -200 -4 -160 0 -120" fill="none" stroke={C.coatSh} strokeWidth={4} opacity={0.55} />
				<path d="M-50 -250 C-64 -210 -58 -170 -44 -140" fill="none" stroke={C.sheen} strokeWidth={6} opacity={0.25} strokeLinecap="round" />
				{/* ön bacaklar: sırayla kalkar */}
				<ForeLeg x={-44} lift={liftL} side={-1} />
				<ForeLeg x={44} lift={liftR} side={1} />
				{/* boyun */}
				<S d={ell(0, -292, 78, 58)} fill={C.coat} sh={C.coatSh} off={[-8, -8]} blur={8} />
				{/* çivili tasma */}
				<path d="M-78 -282 Q0 -246 78 -282 L76 -262 Q0 -226 -76 -262 Z" fill={C.leather} />
				<path d="M-78 -282 Q0 -246 78 -282" fill="none" stroke={C.leatherSh} strokeWidth={3} />
				{[-60, -36, -12, 12, 36, 60].map((x) => {
					const y = -272 + 26 * (1 - (x / 80) ** 2);
					return (
						<g key={x}>
							<path d={`M${x - 6} ${y} L${x} ${y + 15} L${x + 6} ${y} Z`} fill={C.metal} />
							<path d={`M${x} ${y} L${x} ${y + 15} L${x + 6} ${y} Z`} fill={C.metalSh} />
						</g>
					);
				})}
				<circle cx={0} cy={-236} r={10} fill="none" stroke={C.metal} strokeWidth={4} />
				<ellipse cx={0} cy={-216} rx={6} ry={11} fill="none" stroke={C.metalSh} strokeWidth={4} />
				{/* baş */}
				<g transform={`translate(0 ${hb})`}>
					{/* kulaklar: kesik, dik, sivri */}
					{[-1, 1].map((k) => (
						<g key={k}>
							<S d={`M${k * 40} -400 L${k * 78} -462 L${k * 82} -392 Z`} fill={C.coat} sh={C.coatSh} off={[-3, -3]} blur={3} />
							<path d={`M${k * 52} -402 L${k * 74} -446 L${k * 74} -400 Z`} fill="#6a3a34" opacity={0.6} />
						</g>
					))}
					{/* kafatası ve yanaklar */}
					<S d="M-74 -380 C-78 -430 -40 -446 0 -446 C40 -446 78 -430 74 -380 C80 -350 70 -320 54 -300 L-54 -300 C-70 -320 -80 -350 -74 -380 Z" fill={C.coat} sh={C.coatSh} off={[-6, -7]} blur={6} />
					{/* alın kırışıkları (öfke) */}
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M${-16 + i * 2} ${-420 + i * 8} q16 ${8 - i * 2} 32 0`} fill="none" stroke={C.coatSh} strokeWidth={3} opacity={0.7} />
					))}
					{/* koyu maske: burun ve dudaklar */}
					<S d="M-40 -372 C-50 -350 -58 -322 -54 -300 L54 -300 C58 -322 50 -350 40 -372 C20 -380 -20 -380 -40 -372 Z" fill={C.mask} sh={C.maskSh} off={[-4, -4]} blur={4} />
					{/* ağız: sonuna kadar açık */}
					<path d="M-44 -316 C-48 -290 -40 -262 -26 -252 C-10 -244 10 -244 26 -252 C40 -262 48 -290 44 -316 C20 -306 -20 -306 -44 -316 Z" fill={C.mouth} />
					<S d="M-24 -264 C-20 -282 20 -282 24 -264 C14 -254 -14 -254 -24 -264 Z" fill={C.tongue} sh={C.tongueSh} off={[-2, -2]} blur={2} />
					{/* üst dişeti + dişler */}
					<path d="M-44 -316 C-20 -306 20 -306 44 -316 L42 -308 C20 -298 -20 -298 -42 -308 Z" fill={C.gum} />
					{[-1, 1].map((k) => (
						<g key={k}>
							<S d={`M${k * 34 - 6} -310 L${k * 32} -284 L${k * 34 + 6} -308 Z`} fill={C.tooth} sh={C.toothSh} off={[-1, -1]} blur={1} />
							<S d={`M${k * 30 - 5} -254 L${k * 28} -276 L${k * 30 + 5} -256 Z`} fill={C.tooth} sh={C.toothSh} off={[-1, -1]} blur={1} />
						</g>
					))}
					{[-18, -9, 0, 9, 18].map((x) => (
						<path key={x} d={`M${x - 4} -306 L${x} -296 L${x + 4} -306 Z`} fill={C.tooth} />
					))}
					{[-14, -5, 5, 14].map((x) => (
						<path key={x} d={`M${x - 4} -250 L${x} -258 L${x + 4} -250 Z`} fill={C.tooth} />
					))}
					{/* sarkık dudak kenarları */}
					{[-1, 1].map((k) => (
						<path key={k} d={`M${k * 44} -318 C${k * 56} -300 ${k * 52} -276 ${k * 40} -262`} fill="none" stroke={C.maskSh} strokeWidth={6} strokeLinecap="round" />
					))}
					{/* burun */}
					<S d="M-22 -356 C-22 -372 22 -372 22 -356 C22 -342 8 -336 0 -336 C-8 -336 -22 -342 -22 -356 Z" fill="#2a2524" sh="#0a0808" off={[-2, -3]} blur={2} />
					<ellipse cx={-9} cy={-347} rx={4} ry={3} fill="#000" />
					<ellipse cx={9} cy={-347} rx={4} ry={3} fill="#000" />
					<ellipse cx={-6} cy={-363} rx={6} ry={2.4} fill="#8a8480" opacity={0.6} />
					{/* burun sırtı hırlama kırışıkları */}
					{[-1, 1].map((k) => (
						<path key={`w${k}`} d={`M${k * 18} -376 q${k * 8} 6 ${k * 4} 14 M${k * 30} -372 q${k * 8} 6 ${k * 4} 14`} fill="none" stroke={C.maskSh} strokeWidth={2.5} opacity={0.8} />
					))}
					{/* gözler: sarı, öfkeli, ağır kaş */}
					{[-1, 1].map((k) => (
						<g key={`e${k}`}>
							<path d={`M${k * 18} -392 C${k * 26} -400 ${k * 44} -398 ${k * 52} -388 C${k * 42} -380 ${k * 26} -382 ${k * 18} -392 Z`} fill={C.eye} />
							<circle cx={k * 35} cy={-390} r={4.5} fill="#120806" />
							<circle cx={k * 33} cy={-392} r={1.5} fill="#fff6dc" />
							<path d={`M${k * 12} -398 C${k * 26} -408 ${k * 44} -410 ${k * 58} -396`} fill="none" stroke={C.coatSh} strokeWidth={7} strokeLinecap="round" />
						</g>
					))}
					{glow > 0
						? [-1, 1].map((k) => (
								<g key={`g${k}`} opacity={glow}>
									<circle cx={k * 35} cy={-390} r={24} fill={`url(#${gid})`} />
									<circle cx={k * 35} cy={-390} r={4} fill="#fff0c0" />
								</g>
							))
						: null}
					{/* salya */}
					<path d={`M-30 -262 q-2 ${10 + 6 * Math.sin(f * 0.3)} 2 ${18 + 8 * Math.sin(f * 0.3)}`} fill="none" stroke="#f2e8dc" strokeWidth={2} opacity={0.55} />
				</g>
			</g>
		</g>
	);
};

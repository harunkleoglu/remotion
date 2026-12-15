// Rekonstrüktif Bellek hayvanları (kodla çizilir).
// Dog: Mert'in anısındaki devasa köpek (mastif yapılı). Kas kütleleri (elips) + kalın, sivrilen bacaklar tek siluette birleşir;
//      gün batımına karşı: sırt çizgisinde turuncu kenar ışığı, gövde koyu. Parlayan göz, açık çene, dişler, salya.
//      Sola doğru atılış; `gait` 0…1 bacakların uzanma/toplanma fazı.
import React from 'react';
import {nextId} from '../Cast/paint';

type P = [number, number];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** sivrilen kalın uzuv: noktalar boyunca kalınlığı w0→w1 olan dolu şekil (daireler + birleştirici dörtgenler) */
const Limb: React.FC<{pts: P[]; w: number[]; fill: string}> = ({pts, w, fill}) => (
	<g fill={fill}>
		{pts.map((p, i) => (
			<circle key={i} cx={p[0]} cy={p[1]} r={w[i] / 2} />
		))}
		{pts.slice(1).map((b, i) => {
			const a = pts[i];
			const dx = b[0] - a[0];
			const dy = b[1] - a[1];
			const L = Math.hypot(dx, dy) || 1;
			const nx = -dy / L;
			const ny = dx / L;
			const ra = w[i] / 2;
			const rb = w[i + 1] / 2;
			return <path key={i} d={`M${a[0] + nx * ra} ${a[1] + ny * ra} L${b[0] + nx * rb} ${b[1] + ny * rb} L${b[0] - nx * rb} ${b[1] - ny * rb} L${a[0] - nx * ra} ${a[1] - ny * ra} Z`} />;
		})}
	</g>
);

const Silhouette: React.FC<{fill: string; gait: number; near: boolean}> = ({fill, gait, near}) => {
	const g = gait;
	// yakın taraf bacaklar
	const fShoulder: P = [-48, 18];
	const fElbow = lerp([-92, 58], [-70, 66], g);
	const fPaw = lerp([-160, 70], [-118, 100], g);
	const hHip: P = [128, 6];
	const hHock = lerp([186, 44], [160, 52], g);
	const hPaw = lerp([246, 40], [200, 66], g);
	return (
		<g fill={fill}>
			{/* gövde kütleleri */}
			<ellipse cx={128} cy={-12} rx={60} ry={56} />
			<ellipse cx={46} cy={-8} rx={92} ry={54} />
			<ellipse cx={-34} cy={2} rx={74} ry={68} />
			<ellipse cx={-82} cy={-40} rx={56} ry={46} transform="rotate(-32 -82 -40)" />
			{/* baş: geniş kafatası + kalın burun */}
			<ellipse cx={-128} cy={-74} rx={46} ry={40} />
			<path d="M-150 -104 C-170 -102 -200 -96 -222 -86 C-230 -80 -230 -66 -222 -62 C-200 -58 -172 -56 -150 -52 Z" />
			{/* alt çene: açık */}
			<path d="M-150 -46 C-170 -40 -196 -30 -214 -20 C-220 -14 -216 -6 -208 -8 C-188 -14 -166 -22 -146 -26 Z" />
			{/* kulaklar: kısa, geriye yatık */}
			<path d="M-112 -108 C-104 -124 -92 -132 -80 -134 C-82 -120 -88 -108 -96 -100 Z" />
			{/* kuyruk */}
			<Limb pts={[[168, -30], [196, -46], [222, -70]]} w={[20, 12, 6]} fill={fill} />
			{/* bacaklar (yakın taraf) */}
			{near ? (
				<>
					<Limb pts={[fShoulder, fElbow, fPaw]} w={[44, 26, 20]} fill={fill} />
					<ellipse cx={fPaw[0] - 8} cy={fPaw[1] + 4} rx={18} ry={10} />
					<Limb pts={[hHip, hHock, hPaw]} w={[56, 24, 18]} fill={fill} />
					<ellipse cx={hPaw[0] + 8} cy={hPaw[1] + 4} rx={17} ry={9} />
				</>
			) : (
				<>
					<Limb pts={[[-20, 26], lerp([-60, 80], [-40, 82], g), lerp([-124, 104], [-92, 116], g)]} w={[40, 24, 18]} fill={fill} />
					<Limb pts={[[110, 16], lerp([162, 60], [140, 66], g), lerp([220, 66], [178, 84], g)]} w={[48, 22, 16]} fill={fill} />
				</>
			)}
		</g>
	);
};

export const Dog: React.FC<{f: number; slow?: number; gait?: number; rim?: string; body?: string}> = ({f, slow = 1, gait, rim = '#ffa45e', body = '#150b0a'}) => {
	const id = nextId('dog');
	const t = f * slow;
	const g = gait ?? 0.5 + 0.5 * Math.sin(t * 0.25);
	return (
		<g>
			<defs>
				<mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-400} y={-300} width={800} height={600}>
					<Silhouette fill="#fff" gait={g} near />
				</mask>
				<radialGradient id={`${id}e`}>
					<stop offset="0" stopColor="#fff2b0" />
					<stop offset="0.4" stopColor="#ffb340" />
					<stop offset="1" stopColor="#ff6a20" stopOpacity={0} />
				</radialGradient>
			</defs>
			{/* uzak bacaklar, koyu */}
			<Silhouette fill="#0b0605" gait={1 - g} near={false} />
			{/* kenar ışığı: turuncu siluet + aşağı-sola kaydırılmış koyu siluet */}
			<Silhouette fill={rim} gait={g} near />
			<g mask={`url(#${id}m)`}>
				<g transform="translate(-6 8)">
					<Silhouette fill={body} gait={g} near />
				</g>
				{/* kas çizgileri: omuz ve kalça */}
				<path d="M-70 -20 C-50 10 -40 30 -44 50" stroke="#2c1713" strokeWidth={4} fill="none" opacity={0.8} />
				<path d="M100 -40 C120 -10 130 10 124 30" stroke="#2c1713" strokeWidth={4} fill="none" opacity={0.8} />
				<path d="M-120 -40 C-110 -28 -100 -20 -86 -14" stroke="#2c1713" strokeWidth={3} fill="none" opacity={0.7} />
			</g>
			{/* ağız içi ve dişler */}
			<path d="M-150 -52 C-172 -52 -200 -56 -220 -62 C-216 -44 -214 -30 -212 -20 C-192 -30 -170 -40 -150 -46 Z" fill="#4a1414" />
			{[-216, -206, -196, -186, -176].map((x, i) => (
				<path key={`u${i}`} d={`M${x} ${-61 + i * 1.2} l4 ${i < 2 ? 12 : 7} l4 ${i < 2 ? -12 : -7} Z`} fill="#f1e7d8" />
			))}
			{[-210, -200, -190, -180].map((x, i) => (
				<path key={`l${i}`} d={`M${x} ${-20 - i * 3.4} l4 ${i < 1 ? -11 : -6} l4 ${i < 1 ? 11 : 6} Z`} fill="#f1e7d8" />
			))}
			{/* kaş çıkıntısı ve göz */}
			<path d="M-150 -92 C-140 -100 -124 -100 -114 -94" stroke="#3a1c14" strokeWidth={5} fill="none" strokeLinecap="round" />
			<circle cx={-133} cy={-84} r={18} fill={`url(#${id}e)`} />
			<ellipse cx={-133} cy={-84} rx={5.5} ry={4} fill="#fff1c2" />
			{/* burun ucu */}
			<ellipse cx={-224} cy={-80} rx={9} ry={7} fill="#060303" />
			{/* salya: ağız köşesinden geriye savrulan damlalar */}
			{[0, 1, 2, 3, 4].map((i) => {
				const p = (((t * 0.015 + i * 0.2) % 1) + 1) % 1;
				return <ellipse key={i} cx={-196 + p * 90 + i * 3} cy={-14 + p * 40 + i * 2} rx={3.2 - p * 1.5} ry={4.4 - p * 2} fill="#ffe7c4" opacity={0.8 * (1 - p)} />;
			})}
		</g>
	);
};

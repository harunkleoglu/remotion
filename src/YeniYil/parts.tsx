// "Yıllar neden hızlanıyor?" · yılbaşı gecesi salonu, çam ağacı, süsler, kutu ve takvim yaprağı.
import React from 'react';
import {rnd} from '../Bread/parts';
import {CharacterSpec} from '../Cast/characters';
import {MERT} from '../Cast/memory';
import {Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';

/** Mert'in yılbaşı hâli: kırmızı örgü kazak */
export const MERT_KIS: CharacterSpec = {
	...MERT, id: 'mert-kis', inner: undefined, rib: true, seams: undefined,
	colors: {...MERT.colors, top: '#a8323a', topSh: '#741f29', innerSh: '#741f29', bottom: '#3d4660', bottomSh: '#272e43'},
};

const BULB = ['#ffd36b', '#ff7a5c', '#7fd6a0', '#7cc4ff'];
/** Tel ışıklar: iki nokta arasında sarkan dizi. f ile göz kırpar. */
export const Isiklar: React.FC<{x0: number; y0: number; x1: number; y1: number; sag?: number; n?: number; f?: number; r?: number}> = ({x0, y0, x1, y1, sag = 70, n = 9, f = 0, r = 11}) => {
	const at = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
	return (
		<g>
			<path d={`M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`} fill="none" stroke="#16261f" strokeWidth={5} />
			{Array.from({length: n}, (_, i) => {
				const [x, y] = at((i + 0.5) / n);
				const on = 0.65 + 0.35 * Math.sin(f / 7 + i * 2.1);
				return <g key={i}><circle cx={x} cy={y + r} r={r * 3.2} fill={BULB[i % 4]} opacity={0.2 * on} /><rect x={x - 4} y={y - 2} width={8} height={9} fill="#16261f" /><ellipse cx={x} cy={y + r + 3} rx={r * 0.75} ry={r} fill={BULB[i % 4]} opacity={0.55 + 0.45 * on} /><circle cx={x - 2} cy={y + r - 1} r={r * 0.25} fill="#fff" opacity={0.85} /></g>;
			})}
		</g>
	);
};

/** Gece salonu: karlı pencere, sıcak duvar, ahşap zemin */
export const Salon: React.FC<{f?: number; blur?: number; children?: React.ReactNode}> = ({f = 0, blur = 6, children}) => (
	<Layer blur={blur}>
		<defs>
			<linearGradient id="yy-duvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2436" /><stop offset="0.6" stopColor="#5b3d3f" /><stop offset="1" stopColor="#6d4a40" /></linearGradient>
			<linearGradient id="yy-gece" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f1c3c" /><stop offset="1" stopColor="#3b5a86" /></linearGradient>
			<radialGradient id="yy-lamba" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffcf87" stopOpacity={0.75} /><stop offset="1" stopColor="#ffcf87" stopOpacity={0} /></radialGradient>
		</defs>
		<rect x={-40} y={-40} width={1160} height={2000} fill="url(#yy-duvar)" />
		<rect x={-40} y={1480} width={1160} height={500} fill="#5a3a28" /><rect x={-40} y={1450} width={1160} height={34} fill="#3c2620" />
		{[1560, 1660, 1790].map((y) => <path key={y} d={`M-40 ${y} H1120`} stroke="#452b1e" strokeWidth={5} />)}
		<g>
			<rect x={600} y={470} width={420} height={560} fill="#e9dccb" /><rect x={624} y={494} width={372} height={512} fill="url(#yy-gece)" />
			{children}
			<path d="M624 1006 V900 l60 -30 l50 24 l70 -52 l66 40 l60 -28 l66 40 V1006 Z" fill="#1b2b4c" />
			{[[660, 930], [700, 950], [790, 900], [846, 920], [930, 915], [964, 945]].map(([x, y], i) => <rect key={i} x={x} y={y} width={14} height={18} fill="#ffd36b" opacity={0.9} />)}
			{Array.from({length: 38}, (_, i) => <circle key={i} cx={630 + ((rnd(i, 3) * 360 + Math.sin(f / 30 + i) * 14 + 360) % 360)} cy={500 + ((rnd(i, 7) * 500 + f * (0.9 + rnd(i, 5))) % 500)} r={2.5 + rnd(i, 9) * 4} fill="#fff" opacity={0.85} />)}
			<path d="M810 494 V1006 M624 750 H996" stroke="#e9dccb" strokeWidth={16} /><rect x={580} y={1020} width={460} height={30} fill="#d6c6b2" /><path d="M590 1022 q60 -26 130 -8 q90 -22 170 0 q80 -16 142 8 Z" fill="#fff" />
		</g>
		<circle cx={90} cy={760} r={430} fill="url(#yy-lamba)" /><path d="M96 830 V1470" stroke="#2b1f1c" strokeWidth={14} /><path d="M20 830 L52 680 H140 L172 830 Z" fill="#ffdca3" /><ellipse cx={96} cy={1474} rx={80} ry={14} fill="#2b1f1c" />
	</Layer>
);

/** g: büyüklük (beliriş), r: üstündeki küçük resim (Resim) */
export type Sus = {t: number; u: number; c: string; g?: number; r?: number};
/** Günün küçük resmi; 0 her günkü ekran, 1 deniz, 2 dağ, 3 pasta, 4 nota, 5 güneş, 6 kalp. ~100×100, merkez (0,85) */
export const Resim: React.FC<{k: number}> = ({k}) => (
	<g transform="translate(0 86)" strokeLinejoin="round" strokeLinecap="round">
		{k === 0 ? <><rect x={-46} y={-38} width={92} height={62} rx={6} fill="#7f7b74" /><rect x={-38} y={-30} width={76} height={46} fill="#aeb4b4" /><path d="M-26 -16 H22 M-26 -4 H10" stroke="#8b9191" strokeWidth={5} /><path d="M-58 36 H58" stroke="#7f7b74" strokeWidth={11} /></> : null}
		{k === 1 ? <><circle cx={22} cy={-22} r={17} fill="#ffc83d" /><path d="M-54 4 q14 -18 27 0 t27 0 t27 0 t27 0 V44 H-54 Z" fill="#3f9bd8" /><path d="M-54 24 q14 -14 27 0 t27 0 t27 0 t27 0" stroke="#fff" strokeWidth={5} fill="none" /></> : null}
		{k === 2 ? <><path d="M-56 42 L-14 -40 L14 10 L28 -14 L56 42 Z" fill="#4f8a5d" /><path d="M-14 -40 L-29 -11 L-17 -17 L-9 -8 L0 -15 Z" fill="#fff" /></> : null}
		{k === 3 ? <><rect x={-44} y={2} width={88} height={42} rx={6} fill="#e98aa0" /><path d="M-44 14 q11 14 22 0 t22 0 t22 0 t22 0 V2 H-44 Z" fill="#fff" />{[-22, 0, 22].map((x) => <g key={x}><path d={`M${x} 0 V-22`} stroke="#4a8fd0" strokeWidth={7} /><path d={`M${x} -44 q9 13 0 18 q-9 -5 0 -18 Z`} fill="#ffb02e" /></g>)}</> : null}
		{k === 4 ? <g fill="#5a3f8f"><path d="M-22 26 V-34 L34 -44 V16" stroke="#5a3f8f" strokeWidth={9} fill="none" /><ellipse cx={-35} cy={28} rx={17} ry={13} /><ellipse cx={21} cy={18} rx={17} ry={13} /></g> : null}
		{k === 5 ? <><circle r={24} fill="#ffb02e" />{Array.from({length: 8}, (_, i) => <path key={i} d="M0 -34 V-48" stroke="#ffb02e" strokeWidth={8} transform={`rotate(${i * 45})`} />)}</> : null}
		{k === 6 ? <path d="M0 40 C-70 -6 -44 -52 0 -18 C44 -52 70 -6 0 40 Z" fill="#e0453f" /> : null}
	</g>
);
/** Ağaç üstünde bir süsün yeri: t 0 tepe … 1 etek, u -1 sol … 1 sağ */
export const susYeri = (t: number, u: number): [number, number] => [u * (26 + t * 205), 70 + t * 560];
/** Çam ağacı: tepe (0,0), etek y≈660, saksı altı y≈790 */
export const Agac: React.FC<{x: number; y: number; s?: number; rot?: number; sus?: Sus[]; isik?: boolean; f?: number; yildiz?: boolean; sway?: number; saksi?: boolean}> = ({x, y, s = 1, rot = 0, sus = [], isik = true, f = 0, yildiz = true, sway = 0, saksi = true}) => {
	const kat = (y0: number, y1: number, w: number, col: string, i: number) => {
		const n = 7 + i;
		const pts = Array.from({length: n + 1}, (_, k) => {
			const u = 1 - (2 * k) / n;
			return `Q${u * w + w / n} ${y1 + 34 + 8 * rnd(k, i + 2)} ${u * w} ${y1 - Math.abs(u) * 22}`;
		}).join(' ');
		return <path key={i} d={`M0 ${y0} Q${w * 0.42} ${y0 + (y1 - y0) * 0.55} ${w} ${y1 - 22} ${pts} Q${-w * 0.42} ${y0 + (y1 - y0) * 0.55} 0 ${y0} Z`} fill={col} />;
	};
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
			{saksi ? <><rect x={-20} y={620} width={40} height={90} fill="#5b3b27" /><path d="M-74 690 H74 L58 790 H-58 Z" fill="#b5443c" /><rect x={-82} y={680} width={164} height={28} rx={8} fill="#cf5a4e" /></> : null}
			<g transform={`skewX(${sway})`}>
				{kat(380, 660, 262, '#1c4a37', 0)}{kat(250, 510, 212, '#24593f', 1)}{kat(120, 360, 158, '#2c6947', 2)}{kat(0, 220, 104, '#357a52', 3)}
				{Array.from({length: 46}, (_, i) => { const [a, b] = susYeri(rnd(i, 4), (rnd(i, 6) * 2 - 1) * 0.85); return <path key={i} d={`M${a - 11} ${b + 5} q11 10 22 0`} stroke="#14382a" strokeWidth={3.5} fill="none" opacity={0.6} strokeLinecap="round" />; })}
				{isik ? [[0.2, 0.75], [0.45, 0.85], [0.72, 0.9]].map(([t, u], i) => { const [a, b] = susYeri(t, -u); const [c, d] = susYeri(t + 0.12, u); return <Isiklar key={i} x0={a} y0={b} x1={c} y1={d} sag={18} n={4 + i * 2} f={f + i * 9} r={7} />; }) : null}
				{sus.map((q, i) => {
					const [a, b] = susYeri(q.t, q.u);
					return <g key={i} transform={`translate(${a} ${b}) rotate(${Math.sin(f / 11 + i) * 4}) scale(${q.g ?? 1})`}><path d="M0 -14 V4" stroke="#e8c877" strokeWidth={3} /><rect x={-6} y={0} width={12} height={9} fill="#e8c877" /><circle cy={30} r={24} fill={q.c} /><path d="M-22 34 A24 24 0 0 0 22 34 A30 30 0 0 1 -22 34 Z" fill="#000" opacity={0.2} />{q.r ? <><circle cy={31} r={17} fill="#fff8ea" /><g transform="translate(0 2.5) scale(0.33)"><Resim k={q.r} /></g></> : null}<ellipse cx={-11} cy={17} rx={5} ry={7} fill="#fff" opacity={0.65} transform="rotate(30 -11 17)" /></g>;
				})}
				{yildiz ? <><circle r={70} fill="#ffd36b" opacity={0.2} /><path d="M0 -46 L13 -14 L46 -12 L20 10 L29 43 L0 24 L-29 43 L-20 10 L-46 -12 L-13 -14 Z" fill="#ffd34f" stroke="#e0a22a" strokeWidth={4} strokeLinejoin="round" /></> : null}
			</g>
		</g>
	);
};

/** Karton kutu; arka yüz ve ön yüz ayrı, arasına ağaç girer. (0,0) ağız ortası */
export const KutuArka: React.FC<{x: number; y: number; s?: number; ac?: number}> = ({x, y, s = 1, ac = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-250 0 L-210 -56 H210 L250 0 Z" fill="#6f4c2d" /><path d={`M-210 -56 H210 L${220 + 30 * ac} ${-56 - 110 * ac} H${-220 - 30 * ac} Z`} fill="#a87946" /></g>
);
export const KutuOn: React.FC<{x: number; y: number; s?: number; t?: string; ac?: number}> = ({x, y, s = 1, t = 'YILBAŞI', ac = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d={`M-250 0 L${-250 - 120 * ac} ${70 * ac} L${-240 - 110 * ac} ${8 + 116 * ac} L-250 40 Z M250 0 L${250 + 120 * ac} ${70 * ac} L${240 + 110 * ac} ${8 + 116 * ac} L250 40 Z`} fill="#b98a55" />
		<rect x={-250} y={0} width={500} height={330} fill="#c69763" /><rect x={-250} y={0} width={500} height={14} fill="#dcb481" /><rect x={-34} y={0} width={68} height={330} fill="#d9b98a" opacity={0.55} /><path d="M-250 330 H250 V300 H-250 Z" fill="#8f673c" opacity={0.5} />
		<g transform="rotate(-3 0 170)"><rect x={-190} y={96} width={380} height={136} rx={8} fill="#fbf6ea" /><text x={0} y={192} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={80} fill="#a8323a">{t}</text></g>
	</g>
);

/** Kapalı kutunun kapağı; içerideki ağaç zorladıkça zıplar */
export const KutuKapak: React.FC<{x: number; y: number; s?: number; k: number; zipla?: number}> = ({x, y, s = 1, k, zipla = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><path d={`M-250 4 L-214 ${-54 * k - zipla} H214 L250 4 Z`} fill="#dcb481" stroke="#b98a55" strokeWidth={4} strokeLinejoin="round" /><path d={`M-34 4 L-30 ${-54 * k - zipla} H30 L34 4 Z`} fill="#e9d3ad" /></g>
);
/** Pencerede uzak havai fişekler (salonun camı içinde) */
export const Fisek: React.FC<{f: number}> = ({f}) => (
	<g>{Array.from({length: 9}, (_, i) => {
		const t = (f - 6 - i * 34) / 40;
		if (t < 0 || t > 1) return null;
		const x = 670 + rnd(i, 12) * 280, y = 560 + rnd(i, 14) * 190;
		const r = (1 - (1 - Math.min(1, t * 1.4)) ** 3) * (90 + rnd(i, 15) * 40);
		return <g key={i} opacity={1 - t ** 2}><circle cx={x} cy={y} r={r * 1.2} fill={BULB[i % 4]} opacity={0.14} />{Array.from({length: 16}, (_, k) => { const a = (k / 16) * Math.PI * 2; return <path key={k} d={`M${x + Math.cos(a) * r * 0.55} ${y + Math.sin(a) * r * 0.55 + t * 18} L${x + Math.cos(a) * r} ${y + Math.sin(a) * r + t * 26}`} stroke={BULB[(i + (k % 2)) % 4]} strokeWidth={7 * (1 - t) + 2} strokeLinecap="round" />; })}</g>;
	})}</g>
);

/** Duvar takvimi yaprağı */
export const Yaprak: React.FC<{x: number; y: number; s?: number; rot?: number; gun: string; ay: string; alt?: string; c?: string}> = ({x, y, s = 1, rot = 0, gun, ay, alt, c = '#c23a3a'}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fontFamily={SANS} textAnchor="middle">
		<rect x={-110} y={-140} width={220} height={280} rx={8} fill="#fbf7ee" stroke="#d8cfbd" strokeWidth={3} /><rect x={-110} y={-140} width={220} height={62} rx={8} fill={c} /><text y={-95} fontSize={40} fontWeight={900} fill="#fff">{ay}</text>
		<text y={56} fontSize={150} fontWeight={900} fill="#2a2522" letterSpacing={-6}>{gun}</text>{alt ? <text y={112} fontSize={30} fontWeight={700} fill="#8a8178">{alt}</text> : null}
	</g>
);

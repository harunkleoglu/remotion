// "Annen seni neden köpeğin adıyla çağırıyor?" · örgü dünyası: ilmek dokusu, yumak, örme isimler, Boncuk (köpek), Duman (kedi), yemek odası.
import React from 'react';
import {rnd} from '../Bread/parts';
import {Layer} from '../EvGenci/props';
import {SANS} from '../Kit/Look';

export type Yun = {c: string; d: string; l: string};
export const YUN = {
	kirmizi: {c: '#c8443f', d: '#8e2a2c', l: '#ea7a68'}, hardal: {c: '#dda23a', d: '#a87320', l: '#f6cd74'}, yesil: {c: '#4f9468', d: '#2f6646', l: '#86c198'},
	mavi: {c: '#4a7fb5', d: '#2c5582', l: '#86b2dc'}, krem: {c: '#f3e6cc', d: '#cdb994', l: '#fffaf0'}, gri: {c: '#7f8796', d: '#565d6b', l: '#adb5c2'},
	lila: {c: '#8f7bb0', d: '#67558a', l: '#b9a7d6'}, gumus: {c: '#cfd1d8', d: '#999ca8', l: '#f4f5f8'}, gece: {c: '#4b3a63', d: '#35284a', l: '#66527f'},
} satisfies Record<string, Yun>;

/** Düz örgü ilmeği deseni; s: ilmek genişliği (px) */
export const Ilmek: React.FC<{id: string; y: Yun; s?: number}> = ({id, y, s = 30}) => (
	<pattern id={id} width={s} height={s * 0.78} patternUnits="userSpaceOnUse">
		<rect width={s} height={s * 0.78} fill={y.d} />
		{[-1, 0, 1].map((k) => <g key={k} transform={`translate(0 ${k * s * 0.78})`}>
			{[1, -1].map((e) => <g key={e} transform={`translate(${s / 2 + e * s * 0.235} ${s * 0.4}) rotate(${e * 27})`}><ellipse rx={s * 0.2} ry={s * 0.5} fill={y.c} /><ellipse cx={-s * 0.05} cy={-s * 0.04} rx={s * 0.07} ry={s * 0.36} fill={y.l} opacity={0.6} /></g>)}
		</g>)}
	</pattern>
);

/** Bükümlü yün ip */
export const Ip: React.FC<{d: string; y: Yun; w?: number; dash?: number; off?: number}> = ({d, y, w = 14, dash, off}) => {
	const k = dash ? {strokeDasharray: dash, strokeDashoffset: off} : {};
	return (
		<g fill="none" strokeLinecap="round" strokeLinejoin="round">
			<path d={d} stroke="#1a0f1c" strokeOpacity={0.28} strokeWidth={w + 5} transform="translate(4 9)" {...k} />
			<path d={d} stroke={y.d} strokeWidth={w} {...k} /><path d={d} stroke={y.c} strokeWidth={w * 0.74} {...k} />
			{dash ? null : <path d={d} stroke={y.l} strokeWidth={w * 0.42} strokeDasharray={`${w * 0.5} ${w * 0.62}`} strokeLinecap="butt" opacity={0.75} />}
		</g>
	);
};

/** Yumak: katman katman sarılmış ip */
export const Yumak: React.FC<{x: number; y: number; r: number; c: Yun; rot?: number; uid: string; karisik?: Yun[]}> = ({x, y, r, c, rot = 0, uid, karisik}) => (
	<g transform={`translate(${x} ${y})`}>
		<defs>
			<clipPath id={`yk-${uid}`}><circle r={r} /></clipPath>
			<radialGradient id={`yg-${uid}`} cx="0.34" cy="0.28" r="0.85"><stop offset="0" stopColor="#fff" stopOpacity={0.42} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#1a0f1c" stopOpacity={0.6} /></radialGradient>
		</defs>
		<circle r={r} fill={c.d} />
		<g clipPath={`url(#yk-${uid})`} transform={`rotate(${rot})`} fill="none" strokeLinecap="round">
			{[-58, 20, 74, -14, 48].map((a, b) => <g key={a} transform={`rotate(${a}) translate(${(rnd(b, 3) - 0.5) * r * 0.5} 0)`}>
				{Array.from({length: 9}, (_, i) => {
					const u = (i - 4) / 4.5, yy = karisik ? karisik[(b * 2 + (i >> 1)) % karisik.length] : c, w = r * 0.105;
					const d = `M${u * r * 0.55} ${-r * 1.05} Q${u * r * 1.15 + r * 0.1} 0 ${u * r * 0.55} ${r * 1.05}`;
					if (b > 0 && Math.abs(i - 4) > 5 - b * 0.6) return null;
					return <g key={i}><path d={d} stroke={yy.d} strokeWidth={w * 1.25} /><path d={d} stroke={yy.c} strokeWidth={w * 0.9} /><path d={d} stroke={yy.l} strokeWidth={w * 0.4} strokeDasharray={`${w * 0.55} ${w * 0.6}`} strokeLinecap="butt" opacity={0.7} /></g>;
				})}
			</g>)}
		</g>
		<g transform={`rotate(${rot})`} fill="none">{[0.95, 0.86].map((q, b) => Array.from({length: 7}, (_, i) => { const yy = karisik ? karisik[(i * 3 + b) % karisik.length] : c, a0 = i * 0.9 + b * 0.5, a1 = a0 + 0.94, R = r * q; const d = `M${Math.cos(a0) * R} ${Math.sin(a0) * R} A${R} ${R} 0 0 1 ${Math.cos(a1) * R} ${Math.sin(a1) * R}`; return <g key={`${b}${i}`}><path d={d} stroke={yy.d} strokeWidth={r * 0.115} /><path d={d} stroke={yy.c} strokeWidth={r * 0.085} /><path d={d} stroke={yy.l} strokeWidth={r * 0.036} strokeDasharray={`${r * 0.05} ${r * 0.055}`} opacity={0.7} /></g>; }))}</g>
		<circle r={r} fill={`url(#yg-${uid})`} />
		{Array.from({length: 34}, (_, i) => { const a = rnd(i, 21) * 6.28; return <path key={i} d={`M${Math.cos(a) * r * 0.98} ${Math.sin(a) * r * 0.98} q${Math.cos(a + 0.8) * r * 0.05} ${Math.sin(a + 0.8) * r * 0.05} ${Math.cos(a) * r * 0.07} ${Math.sin(a) * r * 0.07}`} stroke={c.l} strokeWidth={1.8} fill="none" opacity={0.7} />; })}
	</g>
);

/** Örme isim yaması: ilmekli kumaş, ilmekli harfler, kenar dikişi */
export const Isim: React.FC<{x: number; y: number; t: string; c: Yun; h?: number; rot?: number; uid: string}> = ({x, y, t, c, h = 130, rot = 0, uid}) => {
	const w = t.length * h * 0.62 + h * 0.62;
	return (
		<g transform={`translate(${x} ${y}) rotate(${rot})`}>
			<defs><Ilmek id={`iz-${uid}`} y={c} s={h * 0.16} /><Ilmek id={`ih-${uid}`} y={YUN.krem} s={h * 0.115} /></defs>
			<rect x={-w / 2 + 5} y={-h / 2 + 13} width={w} height={h} rx={h * 0.2} fill="#1a0f1c" opacity={0.36} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.2} fill={`url(#iz-${uid})`} stroke={c.d} strokeWidth={h * 0.05} />
			<rect x={-w / 2 + h * 0.08} y={-h / 2 + h * 0.08} width={w - h * 0.16} height={h * 0.84} rx={h * 0.14} fill="none" stroke={YUN.krem.c} strokeWidth={h * 0.032} strokeDasharray={`${h * 0.1} ${h * 0.075}`} strokeLinecap="round" />
			<text y={h * 0.235} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={h * 0.66} letterSpacing={h * 0.045} fill={`url(#ih-${uid})`} stroke={c.d} strokeWidth={h * 0.075} paintOrder="stroke" strokeLinejoin="round">{t}</text>
		</g>
	);
};

/** Tüy: elips içini, merkezden dışa ve aşağı yatan kısa tutamlarla doldurur */
const Tuy: React.FC<{cx: number; cy: number; rx: number; ry: number; n: number; len: number; cs: string[]; k: number; w?: number; down?: number}> = ({cx, cy, rx, ry, n, len, cs, k, w = 7, down = 0.5}) => (
	<g fill="none" strokeLinecap="round">
		{Array.from({length: n}, (_, i) => {
			const q = Math.sqrt((i + 0.5) / n), a = i * 2.39996 + k;
			const px = cx + Math.cos(a) * rx * q, py = cy + Math.sin(a) * ry * q;
			const dx = Math.cos(a) * q, dy = Math.sin(a) * q + down, m = Math.hypot(dx, dy) || 1, L = len * (0.7 + 0.6 * rnd(i, k + 2)), cv = (rnd(i, k + 5) - 0.5) * L * 0.9;
			return <path key={i} d={`M${px} ${py} q${(dx / m) * L * 0.5 - (dy / m) * cv} ${(dy / m) * L * 0.5 + (dx / m) * cv} ${(dx / m) * L} ${(dy / m) * L}`} stroke={cs[Math.floor(rnd(i, k + 9) * cs.length)]} strokeWidth={w * (0.7 + 0.5 * rnd(i, k + 11))} />;
		})}
	</g>
);
const Goz: React.FC<{x: number; y: number; r: number; look?: [number, number]; iris: string; slit?: boolean; acik?: number; uid: string}> = ({x, y, r, look = [0, 0], iris, slit, acik = 1, uid}) => (
	<g transform={`translate(${x} ${y})`}>
		<defs><clipPath id={`gz-${uid}`}><ellipse rx={r} ry={r * 0.98} /></clipPath></defs>
		<ellipse rx={r * 1.13} ry={r * 1.1} fill="#1b1210" />
		<g clipPath={`url(#gz-${uid})`}><circle r={r} fill={iris} /><g transform={`translate(${look[0] * r * 0.28} ${look[1] * r * 0.28})`}>{slit ? <ellipse rx={r * 0.24} ry={r * 0.72} fill="#0d0a0a" /> : <circle r={r * 0.68} fill="#0d0a0a" />}<circle cx={-r * 0.3} cy={-r * 0.36} r={r * 0.24} fill="#fff" /><circle cx={r * 0.28} cy={r * 0.3} r={r * 0.1} fill="#fff" opacity={0.8} /></g></g>
		{acik < 1 ? <g clipPath={`url(#gz-${uid})`}><rect x={-r * 1.3} y={-r * 1.3} width={r * 2.6} height={r * 2.6 * (1 - acik)} fill={slit ? '#79808f' : '#d9b98d'} /><path d={`M${-r * 1.3} ${-r * 1.3 + r * 2.6 * (1 - acik)} h${r * 2.6}`} stroke="#1b1210" strokeWidth={r * 0.18} /></g> : null}
	</g>
);

/** Boncuk: krem tüylü ev köpeği, önden oturur. (0,0) çene altı/tasma; baş ~±150, gövde aşağı 330 */
export const Boncuk: React.FC<{x: number; y: number; s?: number; look?: [number, number]; egim?: number; dil?: number; kulak?: number; pecete?: boolean; govde?: boolean; tasma?: boolean; kirp?: number; pati?: [number, number]; kuyruk?: number}> = ({x, y, s = 1, look = [0, 0], egim = 0, dil = 1, kulak = 0, pecete, govde = true, tasma = true, kirp = 0, pati, kuyruk}) => {
	const T = ['#f4e3c4', '#ead3ab', '#fff4dd', '#dcc093'];
	const K = ['#a8713f', '#8a5830', '#c18a55', '#74451f'];
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<defs><radialGradient id="bn-g" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.6" stopColor="#7a4b20" stopOpacity={0} /><stop offset="1" stopColor="#5a3214" stopOpacity={0.4} /></radialGradient></defs>
			{govde && kuyruk !== undefined ? <g transform={`translate(112 300) rotate(${kuyruk})`}><path d="M0 0 C60 -10 96 -60 84 -120" stroke="#dcc093" strokeWidth={54} fill="none" strokeLinecap="round" /><Tuy cx={70} cy={-70} rx={36} ry={64} n={110} len={34} cs={T} k={23} w={8} down={-0.7} /></g> : null}
			{govde ? <>
				<ellipse cy={190} rx={138} ry={210} fill="#dcc093" /><Tuy cx={0} cy={180} rx={138} ry={200} n={420} len={40} cs={T} k={3} w={9} down={1.1} />
				{(pati ? [62] : [-62, 62]).map((e) => <g key={e}><rect x={e - 40} y={250} width={80} height={150} rx={40} fill="#ead3ab" /><Tuy cx={e} cy={315} rx={36} ry={68} n={70} len={24} cs={T} k={7 + e} w={8} down={1.4} /><ellipse cx={e} cy={392} rx={48} ry={26} fill="#f4e3c4" /><path d={`M${e - 14} 384 v18 M${e + 14} 384 v18`} stroke="#b08d5c" strokeWidth={5} strokeLinecap="round" /></g>)}
				<ellipse cy={190} rx={150} ry={220} fill="url(#bn-g)" />
			</> : null}
			{/* uzatılan pati: omuzdan hedefe */}
			{pati && govde ? <g><path d={`M-70 190 Q${(pati[0] - 70) / 2 - 10} ${Math.max(190, pati[1]) + 46} ${pati[0]} ${pati[1]}`} stroke="#ead3ab" strokeWidth={76} fill="none" strokeLinecap="round" />{[0, 0.2, 0.4, 0.6, 0.8].map((q) => { const u = 1 - q, mx = (pati[0] - 70) / 2 - 10, my = Math.max(190, pati[1]) + 46; return <Tuy key={q} cx={u * u * -70 + 2 * u * q * mx + q * q * pati[0]} cy={u * u * 190 + 2 * u * q * my + q * q * pati[1]} rx={34} ry={32} n={40} len={24} cs={T} k={51 + q * 10} w={8} down={0.6} />; })}<ellipse cx={pati[0] - 6} cy={pati[1]} rx={46} ry={36} fill="#f4e3c4" /><path d={`M${pati[0] - 40} ${pati[1] - 14} h20 M${pati[0] - 42} ${pati[1] + 8} h20`} stroke="#b08d5c" strokeWidth={5} strokeLinecap="round" /></g> : null}
			<g transform={`rotate(${egim} 0 -20)`}>
				{[-1, 1].map((e) => <g key={e} transform={`translate(${e * 116} ${-188}) rotate(${e * (-14 - kulak * 38)}) scale(${e} 1)`}><path d="M-34 -14 C22 -44 74 10 66 104 C62 158 14 168 -8 126 C-28 86 -50 30 -34 -14 Z" fill="#8a5830" /><Tuy cx={16} cy={66} rx={42} ry={82} n={150} len={32} cs={K} k={12 + e} w={8} down={1.5} /></g>)}
				<ellipse cy={-118} rx={134} ry={122} fill="#ead3ab" /><Tuy cx={0} cy={-122} rx={128} ry={114} n={360} len={30} cs={T} k={5} w={8} down={-0.15} />
				<g><ellipse cx={66} cy={-138} rx={50} ry={54} fill="#c18a55" opacity={0.5} /><Tuy cx={68} cy={-140} rx={46} ry={50} n={90} len={22} cs={K} k={15} w={6} down={-0.1} /></g>
				<ellipse cy={-118} rx={138} ry={126} fill="url(#bn-g)" />
				<Goz x={-56} y={-138} r={27} look={look} iris="#4a2a14" acik={1 - kirp} uid={`bn1${kirp.toFixed(2)}`} /><Goz x={56} y={-138} r={27} look={look} iris="#4a2a14" acik={1 - kirp} uid={`bn2${kirp.toFixed(2)}`} />
				<Tuy cx={-58} cy={-186} rx={30} ry={8} n={18} len={26} cs={T} k={31} w={8} down={-0.8} /><Tuy cx={58} cy={-186} rx={30} ry={8} n={18} len={26} cs={K} k={33} w={7} down={-0.8} />
				{dil > 0 ? <g><path d={`M-28 -34 C-32 ${4 + dil * 30} -16 ${22 + dil * 34} 2 ${22 + dil * 34} C20 ${22 + dil * 34} 32 ${4 + dil * 30} 28 -34 Z`} fill="#e8717c" /><path d={`M1 -28 V${6 + dil * 28}`} stroke="#c14f60" strokeWidth={5} strokeLinecap="round" /></g> : null}
				<ellipse cx={-34} cy={-62} rx={48} ry={38} fill="#fff4dd" /><ellipse cx={34} cy={-62} rx={48} ry={38} fill="#fff4dd" />
				<Tuy cx={-38} cy={-60} rx={44} ry={32} n={70} len={24} cs={['#fff4dd', '#f4e3c4', '#ffffff']} k={41} w={7} down={0.9} /><Tuy cx={38} cy={-60} rx={44} ry={32} n={70} len={24} cs={['#fff4dd', '#f4e3c4', '#ffffff']} k={43} w={7} down={0.9} />
				<path d="M0 -76 V-46 M0 -46 q-22 26 -50 8 M0 -46 q22 26 50 8" stroke="#3a2216" strokeWidth={6.5} fill="none" strokeLinecap="round" />
				<path d="M-34 -104 Q0 -124 34 -104 Q36 -76 0 -70 Q-36 -76 -34 -104 Z" fill="#221614" /><ellipse cx={-10} cy={-104} rx={12} ry={6} fill="#fff" opacity={0.5} />
			</g>
			{pecete ? <g><path d="M-92 6 Q0 44 92 6 L58 150 Q0 214 -58 150 Z" fill="#fbf4e6" /><path d="M-92 6 Q0 44 92 6 L87 28 Q0 66 -87 28 Z" fill="#c8443f" />{[-40, 0, 40].map((k) => <path key={k} d={`M${k} 60 V${168 - Math.abs(k) * 0.5}`} stroke="#c8443f" strokeWidth={5} opacity={0.5} />)}</g>
				: !tasma ? null : <g><path d="M-100 0 Q0 52 100 0 L98 28 Q0 80 -98 28 Z" fill="#c8443f" /><g transform="translate(0 66)"><circle r={28} fill="#1f4fa8" /><circle r={17} fill="#fff" /><circle r={11} fill="#6fc0ee" /><circle r={5.5} fill="#101426" /><ellipse cx={-10} cy={-13} rx={7} ry={4} fill="#fff" opacity={0.6} /></g></g>}
		</g>
	);
};

/** Duman: gri tekir ev kedisi, önden oturur. (0,0) çene altı; kus: küskünlük 0…1 */
export const Duman: React.FC<{x: number; y: number; s?: number; look?: [number, number]; egim?: number; kus?: number; kuyruk?: number; kulak?: [number, number]; kirp?: number; arka?: boolean; govde?: boolean; kofte?: boolean; yatay?: number}> = ({x, y, s = 1, look = [0, 0], egim = 0, kus = 1, kuyruk = 0, kulak = [0, 0], kirp = 0, arka, govde = true, kofte, yatay = 1}) => {
	const T = ['#8a91a0', '#757c8b', '#a3aab7', '#666d7b'];
	const A = ['#f1f1ef', '#ffffff', '#dcdee2'];
	return (
		<g transform={`translate(${x} ${y}) scale(${s * yatay} ${s})`}>
			<defs><radialGradient id="dm-g" cx="0.4" cy="0.28" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity={0.28} /><stop offset="0.6" stopColor="#20242e" stopOpacity={0} /><stop offset="1" stopColor="#20242e" stopOpacity={0.5} /></radialGradient></defs>
			{govde ? <>
			<g transform={`rotate(${kuyruk} 90 350)`}><path d="M84 356 C210 372 246 280 196 206" stroke="#666d7b" strokeWidth={50} fill="none" strokeLinecap="round" /><path d="M84 356 C210 372 246 280 196 206" stroke="#4d5361" strokeWidth={50} strokeDasharray="14 34" fill="none" /></g>
			<path d="M-70 -10 C-140 120 -156 280 -118 376 H118 C156 280 140 120 70 -10 Z" fill="#757c8b" />
			<Tuy cx={0} cy={190} rx={122} ry={184} n={400} len={26} cs={T} k={4} w={6.5} down={1.6} />
			{[-1, 1].map((e) => [90, 150, 210, 270].map((q) => <path key={`${e}${q}`} d={`M${e * (106 + q * 0.09)} ${q} q${-e * 30} 6 ${-e * 52} 26`} stroke="#4d5361" strokeWidth={15} fill="none" strokeLinecap="round" opacity={0.75} />))}
			{arka ? null : <><ellipse cy={92} rx={58} ry={96} fill="#f1f1ef" /><Tuy cx={0} cy={86} rx={54} ry={88} n={130} len={24} cs={A} k={8} w={6} down={1.6} />
			{[-46, 46].map((e) => <g key={e}><rect x={e - 34} y={230} width={68} height={150} rx={32} fill="#8a91a0" /><Tuy cx={e} cy={296} rx={28} ry={62} n={60} len={18} cs={T} k={9 + e} w={5.5} down={1.6} /><ellipse cx={e} cy={374} rx={42} ry={23} fill="#f6f6f4" /><path d={`M${e - 12} 368 v14 M${e + 12} 368 v14`} stroke="#a9adb6" strokeWidth={4.5} strokeLinecap="round" /></g>)}</>}
			<path d="M-70 -10 C-140 120 -156 280 -118 376 H118 C156 280 140 120 70 -10 Z" fill="url(#dm-g)" />
				{arka ? <path d="M0 20 V300 M-34 60 V230 M34 60 V230" stroke="#4d5361" strokeWidth={14} strokeLinecap="round" opacity={0.7} /> : null}
			</> : null}
			<g transform={`rotate(${egim} 0 0)`}>
				{[-1, 1].map((e) => <g key={e} transform={`scale(${e} 1) rotate(${kus * 13 + kulak[e < 0 ? 0 : 1]} 80 -150)`}><path d="M26 -178 Q92 -262 116 -270 Q134 -204 126 -118 Z" fill="#757c8b" strokeLinejoin="round" stroke="#666d7b" strokeWidth={8} />{arka ? null : <path d="M56 -176 Q92 -226 106 -234 Q114 -190 108 -140 Z" fill="#dba6a4" />}<Tuy cx={74} cy={-160} rx={24} ry={22} n={16} len={30} cs={A} k={17} w={4} down={-1.1} /></g>)}
				<path d="M0 -206 C84 -206 136 -158 134 -92 C132 -22 66 14 0 14 C-66 14 -132 -22 -134 -92 C-136 -158 -84 -206 0 -206 Z" fill="#8a91a0" />
				<Tuy cx={0} cy={-98} rx={122} ry={98} n={330} len={20} cs={T} k={6} w={6} down={-0.1} />
				<path d="M0 -196 V-152 M-30 -190 L-22 -154 M30 -190 L22 -154 M-126 -92 L-92 -84 M126 -92 L92 -84 M-120 -56 L-90 -58 M120 -56 L90 -58" stroke="#4d5361" strokeWidth={12} strokeLinecap="round" />
				<path d="M0 -206 C84 -206 136 -158 134 -92 C132 -22 66 14 0 14 C-66 14 -132 -22 -134 -92 C-136 -158 -84 -206 0 -206 Z" fill="url(#dm-g)" />
				{arka ? null : <>
				<Goz x={-56} y={-104} r={31} look={look} iris="#b9c94a" slit acik={(1 - kus * 0.36) * (1 - kirp)} uid={`dm1${kus.toFixed(2)}${kirp.toFixed(2)}`} /><Goz x={56} y={-104} r={31} look={look} iris="#b9c94a" slit acik={(1 - kus * 0.36) * (1 - kirp)} uid={`dm2${kus.toFixed(2)}${kirp.toFixed(2)}`} />
				<ellipse cx={-26} cy={-38} rx={36} ry={28} fill="#f6f6f4" /><ellipse cx={26} cy={-38} rx={36} ry={28} fill="#f6f6f4" /><ellipse cy={-12} rx={28} ry={18} fill="#f6f6f4" />
				<path d="M-15 -66 H15 L0 -48 Z" fill="#d98a8a" stroke="#b86a6c" strokeWidth={3} strokeLinejoin="round" />
				<path d={`M0 -48 V-34 M0 -34 Q-14 ${-24 - kus * 12} -30 ${-28 + kus * 9} M0 -34 Q14 ${-24 - kus * 12} 30 ${-28 + kus * 9}`} stroke="#4b3436" strokeWidth={5} fill="none" strokeLinecap="round" />
				{[-1, 1].map((e) => [-10, 4, 18].map((q) => <path key={`${e}${q}`} d={`M${e * 44} ${-40 + q * 0.5} Q${e * 110} ${-52 + q} ${e * 168} ${-46 + q * 2.1}`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.85} strokeLinecap="round" />))}
				{kofte ? <g transform="translate(0 -14)"><ellipse rx={62} ry={34} fill="#7a3d20" /><ellipse cx={-12} cy={-10} rx={38} ry={13} fill="#b56a3a" opacity={0.85} /><path d="M-26 -30 L-20 -10 L-12 -30 M26 -30 L20 -10 L12 -30" fill="#fff" stroke="#d9dbe0" strokeWidth={2} /></g> : null}
				</>}
			</g>
		</g>
	);
};

/** Akşam yemek odası: çiçekli duvar kâğıdı, tül perde, alacakaranlık, sarkıt lamba */
export const YemekOdasi: React.FC<{blur?: number; lamba?: number}> = ({blur = 5, lamba = 540}) => (
	<>
		<Layer blur={blur}>
			<defs>
				<linearGradient id="yo-d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5c3b3a" /><stop offset="0.55" stopColor="#b9785a" /><stop offset="1" stopColor="#8a5140" /></linearGradient>
				<linearGradient id="yo-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22315f" /><stop offset="0.7" stopColor="#7a6a9a" /><stop offset="1" stopColor="#e09a78" /></linearGradient>
				<pattern id="yo-k" width={110} height={130} patternUnits="userSpaceOnUse"><g fill="#f2c9a0" opacity={0.22}>{[[28, 34], [83, 99]].map(([a, b]) => <g key={a} transform={`translate(${a} ${b})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy={-11} rx={6} ry={10} transform={`rotate(${r})`} />)}<path d="M0 12 q8 20 -4 34" stroke="#f2c9a0" strokeWidth={3} fill="none" /></g>)}</g></pattern>
			</defs>
			<rect x={-40} y={-40} width={1160} height={2000} fill="url(#yo-d)" /><rect x={-40} y={-40} width={1160} height={2000} fill="url(#yo-k)" />
			<rect x={620} y={380} width={400} height={600} fill="#f0dfc6" /><rect x={644} y={404} width={352} height={552} fill="url(#yo-g)" />
			<path d="M644 956 V850 l54 -22 l44 26 l60 -60 l62 44 l54 -20 l78 34 V956 Z" fill="#2c2a4c" />{[[672, 880], [712, 900], [800, 846], [850, 880], [930, 872]].map(([a, b], i) => <rect key={i} x={a} y={b} width={13} height={18} fill="#ffd36b" />)}
			<path d="M820 404 V956" stroke="#f0dfc6" strokeWidth={14} />
			{[0, 1].map((e) => <path key={e} d={e ? 'M1050 350 H880 Q930 620 900 1010 H1050 Z' : 'M590 350 H760 Q710 620 740 1010 H590 Z'} fill="#fff6e6" opacity={0.72} />)}
			<rect x={560} y={330} width={520} height={20} rx={10} fill="#7a4a30" />
			{/* aile çerçeveleri */}
			{[[92, 470, 150, 190], [286, 430, 190, 150], [270, 620, 130, 160]].map(([a, b, w, h], i) => <g key={i}><rect x={a} y={b} width={w} height={h} fill="#6b4128" /><rect x={a + 14} y={b + 14} width={w - 28} height={h - 28} fill={['#d8c9a8', '#c9d3c4', '#e0c4b4'][i]} /><circle cx={a + w / 2} cy={b + h * 0.42} r={h * 0.13} fill="#8a6a58" /><path d={`M${a + w * 0.28} ${b + h - 14} q${w * 0.22} ${-h * 0.5} ${w * 0.44} 0 Z`} fill={['#8f7bb0', '#4f9468', '#c8443f'][i]} /></g>)}
		</Layer>
		<Layer blur={2}>
			<defs><radialGradient id="yo-l" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe0a0" stopOpacity={0.75} /><stop offset="1" stopColor="#ffb860" stopOpacity={0} /></radialGradient></defs>
			<ellipse cx={lamba} cy={420} rx={620} ry={640} fill="url(#yo-l)" />
		</Layer>
	</>
);

/** Dantel örtülü sofra; y: masa üstünün arka kenarı */
export const Sofra: React.FC<{y: number}> = ({y}) => (
	<g>
		<defs><linearGradient id="sf-u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8ecd6" /><stop offset="1" stopColor="#e2c9a4" /></linearGradient><linearGradient id="sf-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9bd96" /><stop offset="1" stopColor="#a27a58" /></linearGradient></defs>
		<path d={`M-20 ${y} H1100 V${y + 250} H-20 Z`} fill="url(#sf-u)" /><rect x={-20} y={y + 250} width={1120} height={600} fill="url(#sf-o)" />
		{Array.from({length: 13}, (_, i) => { const a = i * 92 - 12; return <g key={i}><path d={`M${a} ${y + 250} a46 62 0 0 0 92 0 Z`} fill="#fffaf0" />{[-24, 0, 24].map((k) => <circle key={k} cx={a + 46 + k} cy={y + 268 + (k ? 0 : 18)} r={6.5} fill="#d9bd96" />)}</g>; })}
		<path d={`M-20 ${y + 250} H1100`} stroke="#fffaf0" strokeWidth={10} />
	</g>
);
export const Tabak: React.FC<{x: number; y: number; s?: number; dolu?: boolean}> = ({x, y, s = 1, dolu = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cy={16} rx={172} ry={52} fill="#7a5236" opacity={0.35} /><ellipse rx={168} ry={50} fill="#fdfaf4" /><ellipse cy={-2} rx={166} ry={47} fill="none" stroke="#4a7fb5" strokeWidth={5} /><ellipse cy={2} rx={118} ry={33} fill="#ece4d6" />
		{dolu ? <g>{[[-52, -8], [-6, -20], [44, -10], [-26, 8], [22, 8]].map(([a, b], i) => <g key={i} transform={`translate(${a} ${b}) rotate(${i * 23 - 40})`}><ellipse rx={36} ry={19} fill="#7a3d20" /><ellipse cx={-6} cy={-6} rx={22} ry={8} fill="#b56a3a" opacity={0.8} /></g>)}{[[70, 16], [-78, 12], [4, 22]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={15} ry={8} fill="#5e9a4a" />)}</g> : null}
	</g>
);
/** Köpek maması kabı */
export const MamaKabi: React.FC<{x: number; y: number; s?: number; t?: string; golge?: boolean}> = ({x, y, s = 1, t = 'BONCUK', golge = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{golge ? <ellipse cy={96} rx={190} ry={36} fill="#7a5236" opacity={0.4} /> : null}<path d="M-140 -26 H140 L178 78 Q0 128 -178 78 Z" fill="#4a7fb5" /><path d="M-140 -26 H-92 L-116 98 Q-150 92 -178 78 Z" fill="#fff" opacity={0.2} /><ellipse cy={-26} rx={140} ry={34} fill="#2c5582" />
		{Array.from({length: 26}, (_, i) => <ellipse key={i} cx={(rnd(i, 3) - 0.5) * 220} cy={-34 - rnd(i, 5) * 26 * (1 - Math.abs(rnd(i, 3) - 0.5) * 1.6)} rx={17} ry={12} fill={['#8a5830', '#a8713f', '#74451f'][i % 3]} />)}
		<text y={64} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={58} letterSpacing={3} fill="#fff">{t}</text>
	</g>
);

/** Yandan koşan gövde (kafa önden, kameraya bakar). faz: 0…1 dörtnala döngü; sağa koşar. (0,0) gövdenin ortası */
const KosanGovde: React.FC<{faz: number; T: string[]; koyu: string; acik: string; pati: string; kalin: number; tuy: number; cizgi?: boolean; fren?: number}> = ({faz, T, koyu, acik, pati, kalin, tuy, cizgi, fren = 0}) => {
	const a = faz * Math.PI * 2;
	const bacak = (x0: number, p: number, arka: boolean) => {
		const u = Math.sin(a + p) * (1 - fren), v = Math.max(0, Math.cos(a + p)) * (1 - fren);
		const ax = x0 + u * 108 + fren * 74, ay = 168 - v * 62;
		return <g opacity={arka ? 0.82 : 1}><path d={`M${x0} 40 Q${x0 + u * 30 + (x0 < 0 ? -34 : 22)} ${112 - v * 20} ${ax} ${ay}`} stroke={arka ? koyu : acik} strokeWidth={kalin} fill="none" strokeLinecap="round" /><ellipse cx={ax + 12} cy={ay + 8} rx={kalin * 0.62} ry={kalin * 0.4} fill={pati} /></g>;
	};
	return <g>{bacak(-108, 2.6, true)}{bacak(104, 0.5, true)}<ellipse rx={176} ry={84 + Math.sin(a) * 6} fill={koyu} /><Tuy cx={0} cy={-4} rx={168} ry={74} n={330} len={tuy} cs={T} k={61} w={tuy * 0.24} down={0.5} />{cizgi ? [-120, -70, -20, 30, 80].map((q) => <path key={q} d={`M${q} -78 q16 44 -6 82`} stroke="#4d5361" strokeWidth={15} fill="none" strokeLinecap="round" opacity={0.75} />) : null}{bacak(-128, 3.4, false)}{bacak(84, 0, false)}</g>;
};
export const KosanBoncuk: React.FC<{x: number; y: number; s?: number; faz: number; fren?: number}> = ({x, y, s = 1, faz, fren = 0}) => {
	const a = faz * Math.PI * 2, z = Math.sin(a + 0.6) * (1 - fren);
	return <g transform={`translate(${x} ${y - Math.max(0, z) * 34 * s}) scale(${s}) rotate(${z * 7 - fren * 9})`}>
		<g transform={`translate(-160 -30) rotate(${Math.sin(a * 2) * 22 - 20})`}><path d="M0 0 C-60 -10 -110 -60 -96 -120" stroke="#dcc093" strokeWidth={50} fill="none" strokeLinecap="round" /><Tuy cx={-78} cy={-70} rx={38} ry={60} n={100} len={34} cs={['#f4e3c4', '#ead3ab', '#fff4dd']} k={71} w={8} down={-0.6} /></g>
		<KosanGovde faz={faz} fren={fren} T={['#f4e3c4', '#ead3ab', '#fff4dd', '#dcc093']} koyu="#d6b987" acik="#ead3ab" pati="#f4e3c4" kalin={62} tuy={36} />
		<Boncuk x={196} y={6} s={0.92} govde={false} tasma look={[0.7, 0]} egim={z * -8 + fren * 6} kulak={0.75 + Math.sin(a + 2) * 0.55 * (1 - fren)} dil={1} />
	</g>;
};
export const KosanDuman: React.FC<{x: number; y: number; s?: number; faz: number; kofte?: boolean}> = ({x, y, s = 1, faz, kofte}) => {
	const a = faz * Math.PI * 2, z = Math.sin(a + 0.6);
	return <g transform={`translate(${x} ${y - Math.max(0, z) * 30 * s}) scale(${s}) rotate(${z * 6})`}>
		<path d={`M-160 -20 C-250 -40 -270 ${-130 + z * 30} -350 ${-120 + z * 50}`} stroke="#666d7b" strokeWidth={46} fill="none" strokeLinecap="round" /><path d={`M-160 -20 C-250 -40 -270 ${-130 + z * 30} -350 ${-120 + z * 50}`} stroke="#4d5361" strokeWidth={46} strokeDasharray="14 34" fill="none" />
		<KosanGovde faz={faz} T={['#8a91a0', '#757c8b', '#a3aab7', '#666d7b']} koyu="#6d7483" acik="#8a91a0" pati="#f6f6f4" kalin={50} tuy={26} cizgi />
		<Duman x={190} y={-6} s={0.86} govde={false} kus={0.15} look={[0.8, -0.2]} egim={z * -6} kulak={[18, 18]} kofte={kofte} />
	</g>;
};

/** Örgü gökyüzü, tepeler ve düğme yıldızlar. kay: tepelerin dikey kayması; isik: aile yumağının ışığı 0…1 */
export const OrguDunya: React.FC<{f: number; isik?: number; ix?: number; iy?: number; kay?: number}> = ({f, isik = 1, ix = 540, iy = 760, kay = 0}) => (
	<Layer>
		<defs><Ilmek id="dn-a" y={YUN.gece} s={44} /><Ilmek id="dn-b" y={YUN.lila} s={58} /><Ilmek id="dn-c" y={{c: '#7a3f55', d: '#552a3e', l: '#a4627a'}} s={76} />
			<radialGradient id="dn-i" gradientUnits="userSpaceOnUse" cx={ix} cy={iy} r={1150}><stop offset="0" stopColor="#ffdca0" stopOpacity={0.62 * isik} /><stop offset="0.45" stopColor="#ff9c6a" stopOpacity={0.14 * isik} /><stop offset="1" stopColor="#120a1c" stopOpacity={0.74} /></radialGradient></defs>
		<rect x={-300} y={-600} width={1700} height={3200} fill="url(#dn-a)" />
		{Array.from({length: 40}, (_, i) => <g key={i} transform={`translate(${(i * 397) % 1240 - 80} ${(i * 271) % 1050 - 60}) scale(${1 + (i % 4) * 0.35})`} opacity={0.45 + 0.4 * Math.sin(f / 9 + i * 1.9)}><circle r={7} fill="#ffe6b0" /><circle cx={-2.2} r={1.3} fill="#a8782e" /><circle cx={2.2} r={1.3} fill="#a8782e" /></g>)}
		<g transform={`translate(0 ${kay})`}>
			<path d="M-320 1240 Q-120 1130 -20 1180 Q260 1040 560 1150 T1100 1090 T1420 1160 V2700 H-320 Z" fill="#1a0f1c" opacity={0.4} transform="translate(0 -22)" /><path d="M-320 1240 Q-120 1130 -20 1180 Q260 1040 560 1150 T1100 1090 T1420 1160 V2700 H-320 Z" fill="url(#dn-b)" />
			<path d="M-320 1560 Q-120 1470 -20 1520 Q330 1390 700 1500 T1420 1440 V2700 H-320 Z" fill="#1a0f1c" opacity={0.45} transform="translate(0 -26)" /><path d="M-320 1560 Q-120 1470 -20 1520 Q330 1390 700 1500 T1420 1440 V2700 H-320 Z" fill="url(#dn-c)" />
		</g>
		<rect x={-300} y={-600} width={1700} height={3200} fill="url(#dn-i)" />
	</Layer>
);

/** Küçük, ucuz yumak (kalabalık için). yan: 0 sönük … 1 ışıklı */
export const MiniYumak: React.FC<{x: number; y: number; r: number; cs: Yun[]; yan: number; rot?: number}> = ({x, y, r, cs, yan, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		{yan > 0.05 ? <circle r={r * 1.9} fill="#ffcf80" opacity={0.2 * yan} /> : null}
		<circle cx={r * 0.1} cy={r * 0.2} r={r} fill="#1a0f1c" opacity={0.4} /><circle r={r} fill={yan > 0.5 ? cs[0].c : '#4a3b58'} />
		{[-0.62, -0.2, 0.22, 0.64].map((u, i) => <path key={u} d={`M${u * r} ${-Math.sqrt(1 - u * u) * r} Q${u * r + r * 0.5} 0 ${u * r} ${Math.sqrt(1 - u * u) * r}`} stroke={yan > 0.5 ? cs[(i + 1) % cs.length].c : '#66527f'} strokeWidth={r * 0.2} fill="none" />)}
		{[-0.4, 0.1, 0.55].map((u, i) => <path key={u} d={`M${-Math.sqrt(1 - u * u) * r} ${u * r} Q0 ${u * r + r * 0.45} ${Math.sqrt(1 - u * u) * r} ${u * r}`} stroke={yan > 0.5 ? cs[(i + 2) % cs.length].l : '#7b6896'} strokeWidth={r * 0.17} fill="none" />)}
	</g>
);

/** Akşam salonu: aynı duvar kâğıdı, ahşap zemin, koltuk ve kilim. ufuk: zeminin başladığı y */
export const Salon: React.FC<{ufuk?: number; koltuk?: boolean}> = ({ufuk = 1180, koltuk}) => (
	<>
		<YemekOdasi blur={6} lamba={300} />
		<Layer>
			<defs><linearGradient id="sl-z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5234" /><stop offset="1" stopColor="#5a3020" /></linearGradient><Ilmek id="sl-k" y={YUN.yesil} s={46} /></defs>
			<rect x={-20} y={ufuk - 34} width={1120} height={36} fill="#f0dfc6" /><rect x={-20} y={ufuk} width={1120} height={800} fill="url(#sl-z)" />
			{Array.from({length: 7}, (_, i) => <path key={i} d={`M-20 ${ufuk + 28 + i * i * 15} H1100`} stroke="#4a2616" strokeWidth={3} opacity={0.5} />)}
			{koltuk ? <g><rect x={-60} y={ufuk - 330} width={1200} height={480} rx={90} fill="#3f6f86" /><rect x={-60} y={ufuk - 330} width={1200} height={110} rx={55} fill="#5588a0" opacity={0.7} /><rect x={-80} y={ufuk + 40} width={1240} height={240} rx={64} fill="url(#sl-k)" /><rect x={-80} y={ufuk + 40} width={1240} height={240} rx={64} fill="#1a0f1c" opacity={0.12} /></g> : null}
		</Layer>
	</>
);

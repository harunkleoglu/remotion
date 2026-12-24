// Bölüm 4 ortak parçaları: mekânlar (cam ofis, iş hanı, Tayfun'un ofisi, akşam sokağı) ve nesneler.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CharacterProps} from '../Cast/Character';
import {Expression} from '../Cast/characters';
import {SANS} from '../Kit/Look';
import {Person} from './b3common';
import {TAYFUN} from './b4cast';
import {Bokeh, Confetti, H, Layer, Rays, W} from './props';

// ---------- Tayfun ----------
/** 3B dağınık saç ve göz altı morlukları karakter tanımında; burada yalnız boynundaki el yazması kart */
export const Tayfun: React.FC<Omit<CharacterProps, 'c'> & {x: number; y: number; s: number; rot?: number; blur?: number; card?: boolean}> = ({card = true, view = 0, ...p}) => {
	// kart göğüsle birlikte döner: yandan daralır, arkadayken görünmez
	const a = (view * Math.PI) / 180;
	const on = Math.cos(a) > 0.12;
	return (
		<Person {...p} c={TAYFUN} view={view}>
			{card && on ? (
				<g transform={`translate(${Math.sin(a) * 30} 0) scale(${Math.cos(a)} 1)`}>
					<path d="M-17 122 C-15 150 -7 180 -3 196 M17 122 C15 150 7 180 3 196" stroke="#5fc9b0" strokeWidth={3.4} fill="none" />
					<g transform="translate(0 195) rotate(3)">
						<rect x={-27} y={0} width={54} height={42} rx={4} fill="#fff" stroke="#c9c9c9" strokeWidth={0.8} />
						<text textAnchor="middle" fontFamily={SANS} fontSize={8} fontWeight={800} fill="#2a2a2a"><tspan x={0} y={13}>CEO</tspan><tspan x={0} y={24}>CTO</tspan><tspan x={0} y={35}>ÇAYCI</tspan></text>
					</g>
				</g>
			) : null}
		</Person>
	);
};

// ---------- 2 · hayal ofisi ----------
export const DreamOffice: React.FC<{f: number; blur?: number}> = ({f, blur = 3}) => (
	<Layer blur={blur}>
		<defs>
			<linearGradient id="b4-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fc4ec" /><stop offset="0.6" stopColor="#ffe2b4" /><stop offset="1" stopColor="#ffc68a" /></linearGradient>
			<linearGradient id="b4-flr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9c8" /><stop offset="1" stopColor="#d3a672" /></linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#b4-sky)" />
		{Array.from({length: 10}, (_, i) => {
			const h = 260 + random(`b4t${i}`) * 420;
			return <g key={i}><rect x={-30 + i * 118} y={1180 - h} width={96} height={h} fill={['#86a5c4', '#9db6cd', '#7694b6'][i % 3]} opacity={0.85} />{Array.from({length: Math.floor(h / 60)}, (_, r) => <rect key={r} x={-14 + i * 118} y={1200 - h + r * 58} width={64} height={22} fill="#fff3d6" opacity={0.5} />)}</g>;
		})}
		<path d={`M0 1180 H${W} V${H} H0 Z`} fill="url(#b4-flr)" />
		{[0, 270, 540, 810, 1080].map((x) => <g key={x}><rect x={x - 7} y={150} width={14} height={1035} fill="#fff" /><path d={`M${x} 1185 L${540 + (x - 540) * 2.6} ${H}`} stroke="#fff" strokeWidth={5} opacity={0.5} /></g>)}
		<rect y={140} width={W} height={18} fill="#fff" /><rect y={1172} width={W} height={18} fill="#fff" />
		<rect width={W} height={142} fill="#fdf3e2" />
		{[210, 540, 870].map((x) => <g key={x}><path d={`M${x} 0 V250`} stroke="#c9a45c" strokeWidth={5} /><path d={`M${x - 62} 312 Q${x} 190 ${x + 62} 312 Z`} fill="#e9b94e" /><ellipse cx={x} cy={312} rx={62} ry={13} fill="#fff6d8" /></g>)}
		<Rays x={540} y={120} f={f} opacity={0.2} />
		<Bokeh n={22} seed="b4" f={f} colors={['#fff7e6', '#ffe0a0']} y0={200} y1={1500} r0={12} r1={40} opacity={0.5} />
	</Layer>
);
export const YemekKarti: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g>
		<defs><linearGradient id="b4-kart" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b0" /><stop offset="0.45" stopColor="#e8b53c" /><stop offset="1" stopColor="#b87d1c" /></linearGradient></defs>
		<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fontFamily={SANS}>
			<rect x={-190} y={-118} width={380} height={236} rx={26} fill="#8a5a12" transform="translate(6 10)" />
			<rect x={-190} y={-118} width={380} height={236} rx={26} fill="url(#b4-kart)" stroke="#fff3c4" strokeWidth={5} />
			<text x={-158} y={-54} fontSize={42} fontWeight={900} fill="#5c3a08">YEMEK KARTI</text>
			<rect x={-158} y={-24} width={62} height={46} rx={8} fill="#fff3c4" stroke="#8a5a12" strokeWidth={3} /><path d="M-158 -1 H-96 M-127 -24 V22" stroke="#8a5a12" strokeWidth={3} />
			<g transform="translate(118 26)" stroke="#5c3a08" strokeWidth={8} strokeLinecap="round" fill="none"><path d="M-26 -36 V44 M-40 -36 V-14 Q-40 0 -26 0 Q-12 0 -12 -14 V-36 M26 44 V-34" /><path d="M24 -36 Q48 -26 42 10 H24 Z" fill="#5c3a08" stroke="none" /></g>
			<text x={-158} y={84} fontSize={27} fontWeight={700} fill="#5c3a08">Tatlı dâhil</text>
		</g>
	</g>
);

// ---------- 3 · iş hanı, eksi iki ----------
export const IsHani: React.FC<{f: number; lit?: number; blur?: number; open?: number}> = ({f, lit = 1, blur = 0, open = 0.12}) => (
	<Layer blur={blur}>
		<defs>
			<linearGradient id="b4-han" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8d9682" /><stop offset="1" stopColor="#5d6557" /></linearGradient>
			<radialGradient id="b4-flo" cx="0.5" cy="0.08" r="0.95"><stop offset="0" stopColor="#eaffd8" stopOpacity={0.55} /><stop offset="0.5" stopColor="#cfe8bd" stopOpacity={0.08} /><stop offset="1" stopColor="#0b0f0c" stopOpacity={0.62} /></radialGradient>
		</defs>
		<rect width={W} height={H} fill="url(#b4-han)" />
		{/* alt boya kuşağı ve nem lekeleri */}
		<rect y={960} width={W} height={560} fill="#5c7568" /><rect y={952} width={W} height={12} fill="#3f5248" />
		{[[90, 330, 130, 170], [1000, 480, 150, 230], [60, 820, 90, 80]].map(([x, y, a, b], i) => <g key={i}><ellipse cx={x} cy={y} rx={a} ry={b} fill="#5a5d42" opacity={0.35} /><ellipse cx={x} cy={y} rx={a * 0.7} ry={b * 0.72} fill="#4d5038" opacity={0.3} /></g>)}
		<path d="M870 160 l-26 90 l34 60 l-30 100 l22 50 M150 1010 l30 80 l-22 70 l26 90" stroke="#3c4239" strokeWidth={4} fill="none" />
		<rect y={1500} width={W} height={420} fill="#6e6a5e" /><rect y={1490} width={W} height={22} fill="#47443b" />
		{Array.from({length: 7}, (_, i) => <path key={i} d={`M${540 + (i - 3) * 190} 1512 L${540 + (i - 3) * 380} ${H}`} stroke="#4d4a40" strokeWidth={4} />)}
		{[1600, 1740].map((y) => <path key={y} d={`M0 ${y} H${W}`} stroke="#4d4a40" strokeWidth={4} />)}
		{/* borular ve floresan */}
		<path d={`M0 70 H${W}`} stroke="#7a5b43" strokeWidth={30} /><path d={`M0 63 H${W}`} stroke="#a8815f" strokeWidth={6} /><path d="M205 70 V600 H0" stroke="#7a5b43" strokeWidth={24} fill="none" />
		<rect x={330} y={128} width={420} height={26} rx={5} fill="#c8c9bf" /><rect x={345} y={150} width={390} height={18} rx={9} fill={lit > 0.5 ? '#f6ffe9' : '#8f998a'} style={{filter: lit > 0.5 ? 'drop-shadow(0 0 26px #e6ffd0)' : undefined}} />
		{/* kapı */}
		<rect x={300} y={470} width={480} height={1034} fill="#3c3128" />
		<rect x={330} y={500} width={420} height={1004} fill="#0c1519" />
		<rect x={330} y={500} width={420} height={1004} fill="#4fd6e8" opacity={0.35 * open * 4} />
		<g transform={`translate(330 0) scale(${1 - open} 1)`}>
			<rect y={500} width={420} height={1004} fill="#7c6047" />
			<rect x={40} y={950} width={340} height={480} fill="#6b513b" stroke="#533d2b" strokeWidth={6} /><rect x={40} y={550} width={340} height={350} fill="#6b513b" stroke="#533d2b" strokeWidth={6} />
			<circle cx={30} cy={1010} r={17} fill="#b9a26a" />
			{/* eski tabela + bantlı kâğıt */}
			<g fontFamily={SANS} textAnchor="middle">
				<rect x={52} y={590} width={316} height={150} fill="#2f4a3c" stroke="#c7b27a" strokeWidth={5} />
				<text x={210} y={634} fontSize={34} fontWeight={800} fill="#e0cc94">TERZİ</text>
				<g transform="rotate(-3 210 730)">
					<rect x={34} y={650} width={352} height={170} fill="#fbfaf4" />
					<text x={210} y={728} fontSize={58} fontWeight={900} fill="#1f2a30">TAYFUN</text><text x={210} y={788} fontSize={52} fontWeight={900} fill="#1f2a30">GLOBAL</text>
					{[[30, 646, -35], [390, 646, 35], [30, 824, 35], [390, 824, -35]].map(([x, y, r], i) => <rect key={i} x={x - 34} y={y - 11} width={68} height={22} fill="#d9c98a" opacity={0.85} transform={`rotate(${r} ${x} ${y})`} />)}
				</g>
			</g>
		</g>
		{/* asansör düğmesi, kat numarası ve "cam" */}
		<text x={910} y={760} textAnchor="middle" fontFamily={SANS} fontSize={150} fontWeight={900} fill="#31443a">−2</text>
		<rect x={866} y={820} width={88} height={130} rx={10} fill="#a9aca4" stroke="#6d7069" strokeWidth={4} /><circle cx={910} cy={885} r={22} fill="#ff9c4a" />
		<g><rect x={862} y={232} width={150} height={104} fill="#d9d9cf" /><rect x={874} y={244} width={126} height={80} fill="#8d5b48" />{[264, 284, 304].map((y, r) => <path key={y} d={`M874 ${y} H1000 ${[0, 1, 2].filter((i) => i < 2 || r % 2 === 0).map((i) => `M${896 + i * 42 + (r % 2) * 20} ${y - 20} V${y}`).join(' ')}`} stroke="#c0a08d" strokeWidth={3} />)}<path d="M937 244 V324" stroke="#d9d9cf" strokeWidth={8} /></g>
		<rect width={W} height={H} fill="url(#b4-flo)" opacity={0.55 + 0.45 * lit} />
		<rect width={W} height={H} fill="#060a0c" opacity={0.5 * (1 - lit)} />
		<circle cx={390 + Math.sin(f / 5) * 40} cy={210 + Math.cos(f / 4) * 24} r={5} fill="#1c1c18" />
	</Layer>
);

// ---------- 4 · Tayfun'un ofisi ----------
export const AJAN = [
	{ad: 'AJAN 1', is: 'Yazıyor', c: '#46d6c4', t: 'Harika bir fikir!'},
	{ad: 'AJAN 2', is: 'Kontrol ediyor', c: '#ffb648', t: 'Kesinlikle harika bir fikir!'},
	{ad: 'AJAN 3', is: 'Motive ediyor', c: '#c58bff', t: 'Muhteşemsiniz!'},
] as const;
/** Ajan ekranı: her ajan basit bir yüz (iki göz + ışık halkası) */
export const Ekran: React.FC<{i: number; x: number; y: number; w: number; f: number; text?: string; big?: boolean}> = ({i, x, y, w, f, text, big}) => {
	const a = AJAN[i];
	const h = w * 0.68;
	const bl = (f + i * 23) % 90 < 4 ? 0.12 : 1;
	return (
		<g transform={`translate(${x} ${y}) scale(${w / 400})`} fontFamily={SANS}>
			<rect x={-14} y={-14} width={428} height={(h / w) * 400 + 28} rx={16} fill="#17191d" stroke="#30343b" strokeWidth={4} />
			<rect width={400} height={(h / w) * 400} rx={6} fill="#0d1a22" />
			<rect width={400} height={(h / w) * 400} rx={6} fill={a.c} opacity={0.14} />
			<circle cx={74} cy={76} r={44} fill={a.c} opacity={0.22} /><circle cx={74} cy={76} r={44} fill="none" stroke={a.c} strokeWidth={6} />
			{[58, 90].map((cx) => <ellipse key={cx} cx={cx} cy={72} rx={7} ry={11 * bl} fill="#fff" />)}
			<path d="M58 94 Q74 106 90 94" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
			<text x={136} y={70} fontSize={34} fontWeight={900} fill={a.c}>{a.ad}</text><text x={136} y={104} fontSize={25} fontWeight={600} fill="#fff" opacity={0.75}>{a.is}…</text>
			<rect x={22} y={142} width={356} height={big ? 104 : 92} rx={16} fill={a.c} opacity={0.95} />
			<text x={200} y={big ? 204 : 198} textAnchor="middle" fontSize={(text ?? a.t).length > 20 ? 25 : 34} fontWeight={800} fill="#0d1a22">{text ?? a.t}</text>
		</g>
	);
};
const Bardak: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 0.2}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-17 -64 Q-9 -34 -15 0 H15 Q9 -34 17 -64 Z" fill="#cfe4ea" opacity={0.45} stroke="#e8f6fa" strokeWidth={2} /><path d={`M-14 ${-28 * k - 4} Q-13 -10 -14 -2 H14 Q13 -10 14 ${-28 * k - 4} Z`} fill="#8c3b17" /><ellipse cy={2} rx={27} ry={5} fill="#dfe7ea" opacity={0.7} /></g>
);
export const TayfunOfis: React.FC<{f: number; blur?: number; bag?: boolean}> = ({f, blur = 0, bag = true}) => (
	<Layer blur={blur}>
		<defs>
			<radialGradient id="b4-glow" cx="0.5" cy="0.42" r="0.62"><stop offset="0" stopColor="#3f8f9c" /><stop offset="0.55" stopColor="#1d3540" /><stop offset="1" stopColor="#0a1015" /></radialGradient>
			<linearGradient id="b4-of" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#243640" /><stop offset="1" stopColor="#0b1116" /></linearGradient>
		</defs>
		<rect width={W} height={H} fill="url(#b4-glow)" />
		<rect y={1400} width={W} height={520} fill="url(#b4-of)" />
		{/* duvarda oklu şema: hepsi birbirine çıkar */}
		<g transform="translate(540 330) rotate(-1.5)" fontFamily={SANS} opacity={0.95}>
			<rect x={-330} y={-130} width={660} height={270} fill="#dfe5e2" stroke="#8c979a" strokeWidth={10} />
			{[[-200, -40, 'FİKİR'], [200, -40, 'BÜYÜME'], [0, 84, 'PROJE ?']].map(([x, y, t]) => <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fontSize={44} fontWeight={900} fill="#26343a">{t}</text>)}
			<g stroke="#d0463a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M-118 -55 H88 M68 -71 L90 -55 L68 -39" /><path d="M200 -16 Q196 62 112 70 M134 52 L110 71 L136 84" /><path d="M-112 70 Q-196 62 -200 -16 M-216 6 L-200 -18 L-182 4" /></g>
		</g>
		{/* kablolar */}
		{[60, 200, 880, 1020].map((x, i) => <path key={x} d={`M${x} 0 C${x + 60} ${300 + i * 40} ${x - 90} ${620} ${540 + (x - 540) * 0.7} 1010`} stroke={['#0e1418', '#26180f', '#101b22', '#241018'][i]} strokeWidth={11} fill="none" />)}
		{/* masa ve ekranlar */}
		{[0, 1, 2].map((i) => <rect key={i} x={170 + i * 350} y={870} width={40} height={130} fill="#15181c" />)}
		<Ekran i={0} x={30} y={640} w={320} f={f} /><Ekran i={1} x={380} y={620} w={320} f={f} /><Ekran i={2} x={730} y={640} w={320} f={f} />
		<rect x={-20} y={985} width={W + 40} height={36} fill="#5a4636" /><rect x={-20} y={1018} width={W + 40} height={18} fill="#2f241b" />
		<path d="M70 1030 V1500 M1010 1030 V1500" stroke="#2f241b" strokeWidth={34} />
		{[60, 118, 175, 905, 962, 1022].map((x, i) => <Bardak key={x} x={x} y={984} s={0.95} k={(i % 3) * 0.4} />)}
		{/* uyku tulumu ve yastık */}
		{bag ? <g><path d="M-40 1640 Q-10 1520 170 1530 L330 1580 Q380 1660 300 1720 L-40 1760 Z" fill="#46608a" /><path d="M-40 1690 Q160 1690 312 1640" stroke="#d9b34a" strokeWidth={7} strokeDasharray="13 7" fill="none" /><path d="M120 1532 Q200 1600 206 1732 M220 1548 Q290 1600 290 1722" stroke="#2f4464" strokeWidth={8} fill="none" /><rect x={-30} y={1492} width={190} height={92} rx={34} fill="#cfd5d6" stroke="#9aa3a6" strokeWidth={5} transform="rotate(5 60 1540)" /></g> : null}
		<g><circle cx={540} cy={598} r={9} fill="#20262b" /><circle cx={540} cy={598} r={5} fill="#ff3b30" opacity={0.6 + 0.4 * Math.sin(f / 8)} /></g>
	</Layer>
);
/** döner sandalyenin sırtı */
export const Koltuk: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<Layer><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 300 V430 M0 430 L-150 480 M0 430 L150 480 M0 430 V492" stroke="#0c0f12" strokeWidth={24} strokeLinecap="round" /><rect x={-160} y={-20} width={320} height={300} rx={46} fill="#23282e" /><rect x={-130} y={8} width={260} height={240} rx={34} fill="#2d343b" /><path d="M40 60 l36 60 l-20 16 l30 46" stroke="#d6c37a" strokeWidth={15} fill="none" opacity={0.75} /><rect x={-175} y={270} width={350} height={46} rx={20} fill="#181c20" /></g></Layer>
);

// ---------- ofisin kapı duvarı (içeriden) ----------
/** kapı boşluğu; duvar düzlemi bu ölçüde. Kaçış noktası (540, 800). */
export const KAPI = {x0: 320, x1: 760, y0: 560, y1: 1560, ufuk: 800, D: 1300};
/** koridor: kapı boşluğundan görünen yeşil duvar, floresan ve kat numarası */
export const Koridor: React.FC = () => (
	<Layer>
		<defs>
			<linearGradient id="b4-kd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a3b08f" /><stop offset="1" stopColor="#66735f" /></linearGradient>
			<radialGradient id="b4-kf" cx="0.5" cy="0.34" r="0.4"><stop offset="0" stopColor="#f2ffe2" stopOpacity={0.5} /><stop offset="1" stopColor="#16201a" stopOpacity={0.35} /></radialGradient>
		</defs>
		<rect x={300} y={540} width={480} height={860} fill="url(#b4-kd)" /><rect x={300} y={1010} width={480} height={370} fill="#647f70" /><rect x={300} y={1004} width={480} height={9} fill="#42574b" />
		<rect x={300} y={1376} width={480} height={200} fill="#77725f" /><rect x={300} y={1370} width={480} height={12} fill="#4a473d" />
		{[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M${540 + i * 110} 1382 L${540 + i * 150} 1576`} stroke="#565243" strokeWidth={3} />)}<path d="M300 1450 H780" stroke="#565243" strokeWidth={3} />
		<rect x={410} y={602} width={260} height={15} rx={7} fill="#f6ffe9" style={{filter: 'drop-shadow(0 0 20px #e6ffd0)'}} />
		<text x={680} y={960} textAnchor="middle" fontFamily={SANS} fontSize={96} fontWeight={900} fill="#3a4e43">−2</text>
		<rect x={300} y={540} width={480} height={1040} fill="url(#b4-kf)" />
	</Layer>
);
/** kapı kanadı: menteşe sağda, açı (derece) 0 kapalı … 100 ofisin içine açık; perspektifle çizilir */
export const Kanat: React.FC<{aci: number}> = ({aci}) => {
	const a = (aci * Math.PI) / 180;
	const {x0, x1, y0, y1, ufuk, D} = KAPI;
	const w = x1 - x0;
	const q = (u: number, y: number): string => {
		const k = D / (D - w * u * Math.sin(a));
		const X = x1 - w * u * Math.cos(a);
		return `${(540 + (X - 540) * k).toFixed(1)} ${(ufuk + (y - ufuk) * k).toFixed(1)}`;
	};
	const quad = (u0: number, u1: number, a0: number, a1: number) => `M${q(u0, a0)} L${q(u1, a0)} L${q(u1, a1)} L${q(u0, a1)} Z`;
	const kn = q(0.9, 1090).split(' ').map(Number);
	const kk = D / (D - w * 0.9 * Math.sin(a));
	const dark = 0.12 + 0.38 * Math.sin(Math.min(a, Math.PI / 2));
	return (
		<g strokeLinejoin="round">
			<path d={quad(0, 1, y0, y1)} fill="#6f5640" stroke="#33271d" strokeWidth={7} />
			{[[y0 + 70, y0 + 420], [y0 + 500, y1 - 80]].map(([p0, p1], i) => <g key={i}><path d={quad(0.13, 0.87, p0, p1)} fill="#5e4833" stroke="#453424" strokeWidth={6} /><path d={quad(0.18, 0.82, p0 + 24, p1 - 24)} fill="#66503a" /></g>)}
			<ellipse cx={kn[0]} cy={kn[1]} rx={17 * kk * Math.max(0.35, Math.abs(Math.cos(a)))} ry={17 * kk} fill="#c4ac70" stroke="#6d5c33" strokeWidth={3} />
			<path d={quad(0, 1, y0, y1)} fill="#05090c" opacity={dark} />
		</g>
	);
};
/** ofis duvarı: ortası boş; koridor ve kapıdan çıkanlar arkasında kalır */
export const KapiDuvari: React.FC = () => {
	const {x0, x1, y0, y1} = KAPI;
	return (
		<g>
			<defs><linearGradient id="b4-dv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22343c" /><stop offset="0.6" stopColor="#2f4a52" /><stop offset="1" stopColor="#1c2b32" /></linearGradient><linearGradient id="b4-dz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#263239" /><stop offset="1" stopColor="#0d1318" /></linearGradient><linearGradient id="b4-is" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dff0c8" stopOpacity={0.4} /><stop offset="1" stopColor="#dff0c8" stopOpacity={0} /></linearGradient></defs>
			<path fillRule="evenodd" d={`M-60 -60 H${W + 60} V${y1} H-60 Z M${x0} ${y0} H${x1} V${y1} H${x0} Z`} fill="url(#b4-dv)" />
			<rect x={-60} y={y1} width={W + 120} height={H - y1 + 60} fill="url(#b4-dz)" />
			<path d={`M-60 ${y1 - 34} H${x0 - 30} M${x1 + 30} ${y1 - 34} H${W + 60}`} stroke="#16232a" strokeWidth={36} />
			<path d={`M${x0 - 16} ${y1} V${y0 - 16} H${x1 + 16} V${y1}`} fill="none" stroke="#4a3a2b" strokeWidth={34} /><path d={`M${x0} ${y1} V${y0} H${x1} V${y1}`} fill="none" stroke="#2b2119" strokeWidth={6} />
			{/* askıda ceket, priz, duvara bantlı kâğıtlar */}
			<path d="M96 760 V730 M96 760 Q30 800 24 1010 Q96 1040 168 1010 Q162 800 96 760 Z" fill="#1a262c" stroke="#121b20" strokeWidth={6} /><circle cx={96} cy={724} r={11} fill="#8d7b52" />
			{[[905, 640, -5], [975, 790, 6], [890, 850, 3]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-46} y={-58} width={92} height={116} fill="#aeb9b4" /><path d="M-30 -30 H30 M-30 -8 H22 M-30 14 H28" stroke="#6b7a78" strokeWidth={6} /><rect x={-20} y={-68} width={40} height={16} fill="#c9b77a" opacity={0.8} /></g>)}
			<path d={`M540 60 V190`} stroke="#0f181d" strokeWidth={8} /><path d="M490 190 H590 L616 236 H464 Z" fill="#0f181d" />
		</g>
	);
};
/** yere düşen koridor ışığı; kapı kapandıkça daralır (k: 1 açık … 0 kapalı) */
export const KapiIsigi: React.FC<{k: number}> = ({k}) => k > 0.01 ? <path d={`M${KAPI.x0} ${KAPI.y1} H${KAPI.x0 + 440 * k} L${KAPI.x0 + 640 * k - 60} ${H} H${KAPI.x0 - 170} Z`} fill="url(#b4-is)" opacity={0.75 * k} /> : null;
/** duran fon: açık kapılı ofis duvarı */
export const KapiFon: React.FC<{blur?: number}> = ({blur = 9}) => (
	<AbsoluteFill style={{filter: `blur(${blur}px)`, transform: 'scale(1.03)'}}><Koridor /><Layer><KapiDuvari /><KapiIsigi k={1} /><Kanat aci={100} /></Layer></AbsoluteFill>
);

// ---------- 5 · akşam sokağı ----------
export const Sokak: React.FC<{f: number; d?: number; lamp?: number; blur?: number}> = ({f, d = 0, lamp = 1, blur = 2}) => (
	<Layer blur={blur}>
		<defs>
			<linearGradient id="b4-ak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b4a7c" /><stop offset="0.5" stopColor="#c98a93" /><stop offset="0.75" stopColor="#f5b682" /></linearGradient>
			<radialGradient id="b4-lm"><stop offset="0" stopColor="#ffe7a8" stopOpacity={0.85} /><stop offset="1" stopColor="#ffd27a" stopOpacity={0} /></radialGradient>
		</defs>
		<rect width={W} height={H} fill="url(#b4-ak)" />
		{/* sokağın iki yanı: kaçış noktası (540, 900) */}
		{[-1, 1].map((k) => [0, 1, 2, 3].map((i) => {
			const j = 3 - i;
			const near = 900 / (1 + j * 1.0);
			const far = 900 / (1 + (j + 1) * 1.0);
			const X = (z: number) => 540 + k * z * (k < 0 ? 0.92 : 0.98);
			const top = (z: number) => 900 - z * (1.35 + 0.25 * random(`sk${k}${j}`));
			const bot = (z: number) => 900 + z * 0.62;
			return (
				<g key={`${k}${j}`}>
					<path d={`M${X(near)} ${top(near)} L${X(far)} ${top(far)} V${bot(far)} L${X(near)} ${bot(near)} Z`} fill={['#8a6a66', '#a07a68', '#75607a', '#94706c'][(j + (k > 0 ? 1 : 0)) % 4]} />
					{Array.from({length: 4}, (_, r) => [0.25, 0.68].map((u) => {
						const z = near + (far - near) * u;
						const w = (near - far) * 0.2;
						const yy = top(z) + ((bot(z) - top(z)) * (r + 0.35)) / 4.6;
						const hh = z * 0.2;
						return <path key={`${r}${u}`} d={`M${X(z)} ${yy} L${X(z - w)} ${yy + w * 0.5} V${yy + hh} L${X(z)} ${yy + hh} Z`} fill={random(`pw${k}${j}${r}${u}`) > 0.5 ? '#ffd98a' : '#4a4766'} />;
					}))}
				</g>
			);
		}))}
		<path d={`M540 900 L-420 ${H} H1500 Z`} fill="#5d5566" /><path d={`M540 900 L-60 ${H} H1140 Z`} fill="#4b4656" />
		{Array.from({length: 6}, (_, i) => { const z = ((((i + d) % 6) + 6) % 6) / 6; const y = 900 + 1020 * z ** 2.2; return <path key={i} d={`M540 ${y} V${y + 10 + 110 * z ** 2}`} stroke="#d8c9b4" strokeWidth={3 + 14 * z} opacity={0.5} />; })}
		<g><path d="M905 1420 V470 Q905 400 835 400 H800" stroke="#2b2a38" strokeWidth={20} fill="none" /><path d="M750 396 H830 L812 430 H768 Z" fill="#2b2a38" />{lamp > 0 ? <g opacity={lamp}><ellipse cx={790} cy={434} rx={26} ry={9} fill="#fff4cf" /><circle cx={790} cy={440} r={330} fill="url(#b4-lm)" /></g> : null}</g>
		<path d="M150 700 Q540 780 930 640" stroke="#2b2a38" strokeWidth={4} fill="none" />
	</Layer>
);

export const NERVOUS: Expression = {name: 'Sahte gülüş', eyeOpen: 1.28, look: [0, 0], brows: [-6, -6, 0.6, -3], mouth: 'smile'};
export const MANIC: Expression = {name: 'Fazla geniş gülüş', eyeOpen: 1.42, look: [0, 0], brows: [-7, -4, 2, 0.5], mouth: 'smile'};
export const Alkis: React.FC<{f: number}> = ({f}) => <Layer><Confetti n={46} seed="b4c" f={f} colors={['#f4c542', '#fff', '#ef8d5b', '#7fb6d9']} size={1.7} /></Layer>;
export const Isik: React.FC<{c: string; a?: number; at?: string}> = ({c, a = 0.5, at = '50% 35%'}) => <AbsoluteFill style={{background: `radial-gradient(70% 50% at ${at}, ${c}, transparent)`, opacity: a, mixBlendMode: 'screen'}} />;

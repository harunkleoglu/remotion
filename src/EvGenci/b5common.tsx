// Bölüm 5 ortak parçaları: doğrulama ekranı, soru kareleri, imleç, Ajan 3 balonu, web kamerası, masa (önden) ve yakın yüz.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Character, CharacterProps} from '../Cast/Character';
import {CharacterSpec, Expression} from '../Cast/characters';
import {KEREM_CUBBE, KEREM_DIS, KEREM_EV} from '../Cast/evgenci';
import {Pose, POSES, REST} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {EMRE} from './b3cast';
import {AG, KeremBalkon, Person, Sock, SOCKS, VideoEmre} from './b3common';
import {Sokak} from './b4common';
import {HANDS_LOW} from './b2common';
import {Line} from './dialog';
import {easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {TopDown} from './Sahne2';
import {Desk, FOCUS, Room, TYPE_BACK, TYPE_FRONT} from './Sahne4';

export const fr = (s: number) => Math.round(s * 30);
export const LILA = '#c58bff';
const INK = '#241b2b';
const KOYU = '#3c2358';

/** kısa replik yazımı */
export const K = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 5, from, to, at, text});
export const A3 = (from: number, to: number, at: number, text: string): Line => ({who: 'ajan3', ep: 5, from, to, at, text});

// ---------- laptop ekranı ----------
export const SCR = {x: 70, y: 232, w: 940, h: 1258};
/** iş·ağ penceresi. kam: web kamerasının kırmızı ışığı (0…1) · sars: ekran titremesi (0…1) · rot: laptop çevrilirse derece */
export const Ekran5: React.FC<{f: number; z?: number; origin?: string; kam?: number; sars?: number; rot?: number; hak?: number; children?: React.ReactNode}> = ({f, z = 1, origin = '540px 900px', kam = 0, sars = 0, rot = 0, hak, children}) => {
	const j = sars > 0 ? [Math.sin(f * 2.7) * 16 * sars, Math.cos(f * 3.9) * 9 * sars] : [0, 0];
	return (
		<AbsoluteFill style={{background: 'radial-gradient(80% 60% at 50% 45%, #232634, #0b0d13)', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${j[0]}px, ${j[1]}px) scale(${z}) rotate(${rot}deg)`, transformOrigin: origin}}>
				{/* klavye gövdesi */}
				<svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<path d="M60 1520 H1020 L1150 1990 H-70 Z" fill="#3b404a" /><path d="M60 1520 H1020 L1024 1536 H56 Z" fill="#0b0c10" />
					{Array.from({length: 5}, (_, r) => Array.from({length: 12}, (_, c) => { const y0 = 1562 + r * 62; const k = (y0 - 1520) / 470; const w = (900 + 200 * k) / 12; return <rect key={`${r}-${c}`} x={540 - 6 * w + c * w + 4} y={y0} width={w - 9} height={50} rx={8} fill="#1b1e24" />; }))}
				</svg>
				<div style={{position: 'absolute', left: 36, top: 160, width: 1008, height: 1366, borderRadius: 44, background: '#16181d', boxShadow: '0 0 0 3px #343842, 0 40px 90px rgba(0,0,0,.6)'}} />
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<circle cx={540} cy={196} r={11} fill="#05060a" stroke="#3a3f49" strokeWidth={3} />
					<circle cx={582} cy={196} r={7} fill="#ff3b30" opacity={0.12 + 0.88 * kam} />
					{kam > 0 ? <circle cx={582} cy={196} r={30} fill="#ff3b30" opacity={0.35 * kam * (0.7 + 0.3 * Math.sin(f / 4))} /> : null}
				</svg>
				<div style={{position: 'absolute', left: SCR.x, top: SCR.y, width: SCR.w, height: SCR.h, borderRadius: 18, overflow: 'hidden', background: '#f1ebf5'}}>
					<div style={{position: 'absolute', left: -SCR.x, top: -SCR.y, width: W, height: H}}>
						{children}
						<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
							<rect x={SCR.x} y={SCR.y} width={SCR.w} height={76} fill={AG} />
							<text x={104} y={284} fontSize={40} fontWeight={800} fill="#fff">iş·ağ</text>
							{hak !== undefined ? <text x={976} y={282} textAnchor="end" fontSize={32} fontWeight={700} fill={hak === 1 ? '#ffd968' : '#fff'}>Kalan hak: {hak}</text> : null}
						</svg>
						{sars > 0.02 ? (
							<svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
								{Array.from({length: 9}, (_, i) => <rect key={i} x={70 + ((i * 211 + f * 53) % 300) - 150} y={SCR.y + ((i * 331 + Math.floor(f / 2) * 173) % 1230)} width={940} height={10 + (i % 4) * 14} fill={i % 2 ? LILA : '#5ff0dc'} opacity={0.4 * sars} />)}
							</svg>
						) : null}
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** İmleç; rob: Ajan 3 yönetiyor (mor ışıltı) */
export const Imlec: React.FC<{x: number; y: number; bas?: number; rob?: number; s?: number}> = ({x, y, bas = 0, rob = 0, s = 1.35}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
		{rob > 0 ? <circle cx={x + 18} cy={y + 26} r={62} fill={LILA} opacity={0.35 * rob} /> : null}
		{bas > 0 ? <circle cx={x} cy={y} r={20 + 46 * bas} fill="none" stroke={rob ? LILA : '#4d7ea8'} strokeWidth={6} opacity={1 - bas} /> : null}
		<g transform={`translate(${x} ${y}) scale(${s * (bas > 0 && bas < 0.6 ? 0.88 : 1)})`}>
			<path d="M0 0 L0 52 L14 40 L24 62 L34 57 L24 36 L42 36 Z" fill={rob ? '#f0e2ff' : '#fff'} stroke={rob ? KOYU : '#1f2a44'} strokeWidth={4} strokeLinejoin="round" />
		</g>
	</svg>
);
/** Yol: [saniye, x, y] noktaları arasında yumuşak hareket */
export const yol = (t: number, p: [number, number, number][]): {x: number; y: number} => {
	if (t <= p[0][0]) return {x: p[0][1], y: p[0][2]};
	for (let i = 1; i < p.length; i++)
		if (t < p[i][0]) {
			const k = easeInOut(range(t, p[i - 1][0], p[i][0]));
			return {x: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k, y: p[i - 1][2] + (p[i][2] - p[i - 1][2]) * k};
		}
	const l = p[p.length - 1];
	return {x: l[1], y: l[2]};
};

// ---------- soru ----------
const G = {x: 112, y: 536, s: 280, p: 288};
/** i. karenin ortası (imleç için) */
export const kare = (i: number, dx = 0, dy = 0) => ({x: G.x + (i % 3) * G.p + G.s / 2 + dx, y: G.y + Math.floor(i / 3) * G.p + G.s / 2 + dy});
export type Sonuc = {tip: 'yanlis' | 'dogru'; k: number; yazi?: string};
export const Baslik: React.FC<{no?: string; satir: string[]; boy?: number}> = ({no, satir, boy = 56}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		<rect x={SCR.x} y={308} width={SCR.w} height={210} fill={KOYU} />
		{no ? <text x={112} y={358} fontSize={30} fontWeight={600} fill="#d9c4ee">{no}</text> : null}
		{satir.map((s, i) => <text key={s} x={112} y={(satir.length === 1 ? 446 : 422) + i * (boy + 10)} fontSize={boy} fontWeight={800} fill="#fff">{s}</text>)}
	</svg>
);
/** alttaki düğme + sonuç */
export const Alt: React.FC<{t: number; sonuc?: Sonuc; bas?: number; dugme?: string}> = ({t, sonuc, bas = 0, dugme = 'Doğrula'}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		<g transform={`translate(858 1442) scale(${1 - 0.06 * bas})`}><rect x={-118} y={-36} width={236} height={72} rx={14} fill={AG} /><text textAnchor="middle" y={13} fontSize={38} fontWeight={800} fill="#fff">{dugme}</text></g>
		{sonuc && sonuc.k > 0 ? (
			<g transform={`translate(${sonuc.tip === 'yanlis' ? Math.sin(t * 60) * 14 * (1 - range(sonuc.k, 0, 1)) : 0} 0)`} opacity={Math.min(1, sonuc.k * 4)}>
				<circle cx={140} cy={1442} r={30} fill={sonuc.tip === 'yanlis' ? '#d8382c' : '#2b9a4b'} />
				<path d={sonuc.tip === 'yanlis' ? 'M129 1431 L151 1453 M151 1431 L129 1453' : 'M126 1443 L137 1454 L155 1431'} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
				<text x={188} y={1459} fontSize={48} fontWeight={900} fill={sonuc.tip === 'yanlis' ? '#d8382c' : '#2b9a4b'}>{sonuc.yazi ?? (sonuc.tip === 'yanlis' ? 'Yanlış.' : 'Doğru.')}</text>
			</g>
		) : null}
	</svg>
);
/** 3×3 kareler. ic(i): 280×280 içerik · sec: seçilme (0…1) */
export const Kareler: React.FC<{ic: (i: number) => React.ReactNode; sec?: (i: number) => number; sonuc?: Sonuc; gel?: (i: number) => number}> = ({ic, sec = () => 0, sonuc, gel = () => 1}) => (
	<>
		{Array.from({length: 9}, (_, i) => {
			const k = sec(i);
			const g = gel(i);
			const c = sonuc && sonuc.k > 0 ? (sonuc.tip === 'yanlis' ? '#d8382c' : '#2b9a4b') : '#3b78d8';
			return (
				<div key={i} style={{position: 'absolute', left: G.x + (i % 3) * G.p, top: G.y + Math.floor(i / 3) * G.p, width: G.s, height: G.s, background: '#d9cfe2', opacity: g}}>
					<div style={{position: 'absolute', inset: 0, overflow: 'hidden', transform: `scale(${1 - 0.14 * k})`}}>{ic(i)}</div>
					{k > 0 ? (
						<svg width={280} height={280} style={{position: 'absolute', inset: 0}}>
							<rect x={20} y={20} width={240} height={240} fill="none" stroke={c} strokeWidth={9} opacity={k} />
							<g transform={`translate(38 38) scale(${k})`}><circle r={33} fill={c} stroke="#fff" strokeWidth={5} /><path d="M-14 1 L-4 12 L15 -11" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
						</svg>
					) : null}
				</div>
			);
		})}
	</>
);
/** Tam sahneyi (1080×1920) kareye sığdırır: genişliği doldurur, dikeyde y'den başlar */
export const Foto: React.FC<{children: React.ReactNode; y?: number; x?: number; z?: number; boy?: number; f?: number}> = ({children, y = 400, x = 0, z = 1, boy = 280, f = 0}) => (
	<div style={{position: 'absolute', left: 0, top: 0, width: boy, height: boy, overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `scale(${(boy / W) * z}) translate(${-x}px, ${-y}px)`}}>
			<Freeze frame={f}><AbsoluteFill style={{width: W, height: H}}>{children}</AbsoluteFill></Freeze>
		</div>
	</div>
);

// ---------- 2 · trafik ışığı ----------
/** tek fotoğraf dokuz kareye bölünür; direk orta sütundan sağ sütuna taşar */
const Trafik: React.FC = () => (
	<g>
		<defs><linearGradient id="b5-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8db7d6" /><stop offset="1" stopColor="#e9dcc6" /></linearGradient></defs>
		<rect width={860} height={860} fill="url(#b5-gok)" />
		{[[-20, 180, 210, '#b99a83'], [175, 90, 190, '#a9aeb6'], [640, 150, 260, '#c2a58a']].map(([x, y, w, c], b) => (
			<g key={b}><rect x={x as number} y={y as number} width={w as number} height={520} fill={c as string} />
				{Array.from({length: 15}, (_, i) => <rect key={i} x={(x as number) + 24 + (i % 3) * ((w as number) / 3.2)} y={(y as number) + 34 + Math.floor(i / 3) * 88} width={36} height={52} fill="#5c6c7c" />)}</g>
		))}
		<path d="M0 640 H860 V860 H0 Z" fill="#6d6f75" /><path d="M0 628 H860 V654 H0 Z" fill="#b9b4aa" />
		{[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 230} y={745} width={130} height={16} fill="#eee6d2" />)}
		{/* minibüs: gerçek marka yok */}
		<g transform="translate(30 560)"><path d="M0 30 Q0 0 30 0 H170 Q196 2 206 40 L218 72 V126 H0 Z" fill="#e8b23a" /><path d="M16 16 H70 V60 H16 Z M80 16 H134 V60 H80 Z M144 16 H172 Q186 20 192 60 H144 Z" fill="#40566b" /><circle cx={48} cy={128} r={23} fill="#25272c" /><circle cx={170} cy={128} r={23} fill="#25272c" /></g>
		{/* direk ve ışık */}
		<rect x={557} y={250} width={34} height={560} fill="#3a3f46" /><rect x={557} y={250} width={10} height={560} fill="#575e68" /><rect x={536} y={790} width={76} height={26} rx={6} fill="#2b2f35" />
		<path d="M560 316 H520 M560 520 H520" stroke="#3a3f46" strokeWidth={14} />
		<rect x={418} y={296} width={112} height={258} rx={20} fill="#23262b" />
		{['#e2493c', '#4a3a1c', '#1f3d2a'].map((c, i) => <g key={c}><circle cx={474} cy={342 + i * 84} r={34} fill={c} />{i === 0 ? <circle cx={464} cy={332} r={10} fill="#ffb0a4" /> : null}<path d={`M440 ${330 + i * 84} Q474 ${292 + i * 84} 508 ${330 + i * 84}`} stroke="#111318" strokeWidth={8} fill="none" /></g>)}
	</g>
);
export const TrafikKare: React.FC<{i: number}> = ({i}) => (
	<svg width={280} height={280} viewBox={`${(i % 3) * 290} ${Math.floor(i / 3) * 290} 280 280`}><Trafik /></svg>
);

// ---------- 2 · yazı ----------
/** "ğ mi, dokuz mu": gövdesi dokuz, başında yumuşak g'nin şapkası */
export const Yazi: React.FC<{f: number; girilen?: string}> = ({f, girilen = ''}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		<defs><clipPath id="b5-yz"><rect x={112} y={560} width={856} height={470} rx={14} /></clipPath></defs>
		<rect x={112} y={560} width={856} height={470} rx={14} fill="#e7e0d2" />
		<g clipPath="url(#b5-yz)">
			{Array.from({length: 26}, (_, i) => <circle key={i} cx={130 + ((i * 197) % 830)} cy={580 + ((i * 131) % 430)} r={6 + (i % 5) * 5} fill={['#b8a7c9', '#c9b68f', '#a9bcae'][i % 3]} opacity={0.6} />)}
			<g fontWeight={900} fontSize={260} fill="#4a3a63">
				<text transform="translate(178 885) rotate(-14) skewX(12)" fontFamily="Georgia, serif">S</text>
				<text transform="translate(330 860) rotate(17) scale(.8 1.15)" fill="#5c4a35">ı</text>
				{/* ortadaki muamma */}
				<g transform="translate(520 810) rotate(-6)" fill="none" stroke="#2f4a5c" strokeWidth={34} strokeLinecap="round">
					<circle cx={0} cy={-18} r={58} />
					<path d="M58 -18 C62 60 50 118 -34 122" />
					<path d="M-42 -128 Q0 -92 42 -128" strokeWidth={22} />
				</g>
				<text transform="translate(628 900) rotate(12) skewX(-16)" fontFamily="Georgia, serif" fill="#6b3f4a">m</text>
				<text transform="translate(836 850) rotate(-18) scale(.6 .9)">z</text>
			</g>
			{[0, 1, 2, 3].map((i) => <path key={i} d={`M100 ${640 + i * 95} C330 ${560 + i * 120} 560 ${820 + i * 40} 990 ${620 + i * 88}`} fill="none" stroke={['#4a3a63', '#6b3f4a', '#2f4a5c', '#5c4a35'][i]} strokeWidth={9} opacity={0.75} />)}
		</g>
		<rect x={112} y={1080} width={856} height={150} rx={14} fill="#fff" stroke="#a98fc0" strokeWidth={5} />
		<text x={146} y={1180} fontSize={76} fontWeight={700} fill={INK}>{girilen}</text>
		{girilen === '' && f % 24 < 13 ? <rect x={150} y={1112} width={6} height={86} fill={INK} /> : null}
	</svg>
);

// ---------- 3 · pazartesi duvarları ----------
export const Duvar: React.FC<{i: number}> = ({i}) => {
	const c = ['#8e9196', '#9a9a98', '#85898f', '#94979c', '#7f8388', '#a0a1a0', '#8a8d90', '#979b9f', '#82868b'][i];
	return (
		<svg width={280} height={280}>
			<rect width={280} height={280} fill={c} />
			{i === 0 ? Array.from({length: 7}, (_, r) => <path key={r} d={`M0 ${r * 42} H280 ${[0, 1, 2, 3].map((k) => `M${k * 84 + (r % 2) * 42} ${r * 42} v42`).join(' ')}`} stroke="#74777c" strokeWidth={5} />) : null}
			{i === 1 ? <path d="M150 0 L138 70 L165 120 L140 190 L158 280" stroke="#6d6e6c" strokeWidth={5} fill="none" /> : null}
			{i === 2 ? <path d="M0 196 H280 V280 H0 Z" fill="#70747a" /> : null}
			{i === 3 ? <><path d="M140 0 V280 M0 140 H280" stroke="#7d8085" strokeWidth={6} />{[[20, 20], [260, 20], [20, 260], [260, 260], [120, 120], [160, 160]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#6e7176" />)}</> : null}
			{i === 4 ? <><rect x={92} y={78} width={96} height={124} rx={8} fill="#c9c9c4" /><rect x={112} y={104} width={56} height={72} rx={6} fill="#efefe9" /><path d="M128 116 v48 M112 140" stroke="#9a9a94" strokeWidth={4} /></> : null}
			{i === 5 ? <path d="M40 0 V280 M120 0 V280 M200 0 V280" stroke="#8a8b8a" strokeWidth={8} /> : null}
			{i === 6 ? <path d="M60 0 C40 90 90 120 70 280 H130 C120 160 150 90 126 0 Z" fill="#787b7f" opacity={0.8} /> : null}
			{i === 7 ? <><rect x={186} y={150} width={56} height={74} rx={6} fill="#dcdcd6" /><circle cx={203} cy={187} r={5} fill="#66686b" /><circle cx={225} cy={187} r={5} fill="#66686b" /></> : null}
			{i === 8 ? <><path d="M0 0 H280 V34 H0 Z" fill="#6c7075" /><path d="M30 34 v60 M96 34 v110 M210 34 v80" stroke="#73777c" strokeWidth={9} strokeLinecap="round" /></> : null}
		</svg>
	);
};

// ---------- 5 · hayattan kareler ----------
const GULER: Expression = {name: 'Güler', eyeOpen: 0.55, look: [0, 0], brows: [-3, -3, 0.6, 0], mouth: 'smile'};
/** Bölüm 4 · Sahne 5'teki an: akşam sokağı, Kerem ile Emre gülüyor */
export const MutluAn: React.FC<{blur?: number}> = ({blur = 4}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{transform: 'scale(1.27)', transformOrigin: '540px 900px'}}><Sokak f={300} d={-15} lamp={0} blur={blur} /></AbsoluteFill>
		<Person c={KEREM_DIS} pose={{...POSES.ayakta, shrug: 0.25, head: {yaw: 8, pitch: -5, roll: -4}}} expr={GULER} talk={0.55} view={-4} shadow={false} x={300} y={660} s={2.15} />
		<Person c={EMRE} pose={{...POSES.ayakta, shrug: 0.25, head: {yaw: -10, pitch: 6, roll: 5}}} expr={GULER} talk={0.3} view={5} shadow={false} x={780} y={672} s={2.12} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(60,50,110,.12), rgba(50,30,80,.28))'}} />
	</AbsoluteFill>
);
const Diploma: React.FC = () => (
	<svg width={280} height={280} fontFamily="Georgia, serif">
		<rect width={280} height={280} fill="#a9b3bd" /><path d="M0 214 H280 V280 H0 Z" fill="#8a6a4e" />
		<g transform="translate(140 132) rotate(-3)"><rect x={-116} y={-88} width={232} height={176} fill="#5f412b" /><rect x={-100} y={-72} width={200} height={144} fill="#f6f1e2" />
			<text y={-30} textAnchor="middle" fontSize={32} fontWeight={700} fill="#5a4a34">DİPLOMA</text><path d="M-70 -8 H70 M-58 10 H58 M-64 28 H20" stroke="#c4b593" strokeWidth={6} /><circle cx={62} cy={42} r={18} fill="#b9402f" /><path d="M52 54 l-6 26 l16 -10 l14 12 l-4 -28 Z" fill="#8e2b3a" /></g>
	</svg>
);
const Mezuniyet: React.FC = () => (
	<AbsoluteFill style={{background: 'linear-gradient(#8fc0e4 0 45%, #7fa267 45% 100%)'}}>
		<Person c={KEREM_CUBBE} pose={{...POSES.ayakta, head: {roll: 3}}} expr={{...GULER, eyeOpen: 0.75}} view={-6} shadow={false} x={540} y={620} s={2.7} />
	</AbsoluteFill>
);
const SOLUK: Expression = {name: 'Dalgın', eyeOpen: 0.7, look: [0, 1.2], brows: [1, 1, 0, -2.5], mouth: 'neutral'};
const Mutfak: React.FC = () => (
	<svg width={280} height={280}>
		<rect width={280} height={280} fill="#d9c7a8" /><rect y={30} width={280} height={70} fill="#8d6d50" /><path d="M94 30 V100 M188 30 V100" stroke="#6f543c" strokeWidth={5} /><rect y={178} width={280} height={102} fill="#b98a5a" /><rect y={170} width={280} height={14} fill="#d2a673" />
		<ellipse cx={92} cy={206} rx={62} ry={17} fill="#f3f0ea" /><path d="M52 200 q40 -40 80 0 Z" fill="#c98a4a" />
		<path d="M186 120 q8 34 2 62 h46 q-6 -28 2 -62 Z" fill="#f3f7f8" opacity={0.55} /><path d="M188 138 q6 22 1 42 h43 q-5 -20 1 -42 Z" fill="#a8401a" /><ellipse cx={211} cy={186} rx={40} ry={8} fill="#ece7dc" />
	</svg>
);
/** Dokuz kare: 7'si mutlu an */
export const MUTLU = 7;
export const Hayat: React.FC<{i: number}> = ({i}) => (
	<>
		{i === 0 ? <Foto y={170}><TopDown /></Foto> : null}
		{i === 1 ? <Mutfak /> : null}
		{i === 2 ? <Foto y={560}><Layer><Room f={0} glow={1} eve={1} /><Desk y={1430} screen f={0} eve={1} /></Layer><Person c={KEREM_EV} pose={TYPE_BACK(0)} expr={FOCUS} x={430} y={640} s={1.75} /></Foto> : null}
		{i === 3 ? <Foto y={540}><Mezuniyet /></Foto> : null}
		{i === 4 ? <Diploma /> : null}
		{i === 5 ? <Foto y={440}><KeremBalkon f={0} /></Foto> : null}
		{i === 6 ? <Foto y={620} z={1.15} x={70}><VideoEmre f={0} /></Foto> : null}
		{i === 7 ? <Foto y={560}><MutluAn blur={0} /></Foto> : null}
		{i === 8 ? <Foto y={470} f={30}><Yuz f={0} expr={SOLUK} /></Foto> : null}
	</>
);

// ---------- Ajan 3 ----------
export const AjanYuz: React.FC<{x: number; y: number; r: number; f: number; goz?: number}> = ({x, y, r, f, goz = 0}) => {
	const b = f % 84 < 4 ? 0.15 : 1;
	return (
		<g transform={`translate(${x} ${y}) scale(${r / 52})`}>
			<circle r={52} fill="#efe2ff" stroke={LILA} strokeWidth={7} />
			{goz ? <path d="M-28 -4 Q-18 -12 -8 -4" stroke={KOYU} strokeWidth={6} fill="none" strokeLinecap="round" /> : <ellipse cx={-18} cy={-6} rx={8} ry={12 * b} fill={KOYU} />}
			<ellipse cx={18} cy={-6} rx={8} ry={12 * b} fill={KOYU} /><path d="M-18 20 Q0 34 18 20" stroke={KOYU} strokeWidth={6} fill="none" strokeLinecap="round" />
		</g>
	);
};
/** Ekranın üstüne açılan yazışma balonu. n: görünen harf oranı (0…1) · yazar: "yazıyor…" noktaları */
export const Balon: React.FC<{f: number; k: number; satir: string[]; n?: number; y?: number; ek?: string; ekK?: number; yaziyor?: boolean; boy?: number; goz?: number}> = ({f, k, satir, n = 1, y = 860, ek, ekK = 0, yaziyor, boy = 66, goz}) => {
	const h = 150 + satir.length * (boy + 14);
	const all = satir.join('').length * n;
	let c = 0;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
			<g transform={`translate(540 ${y}) scale(${0.7 + 0.3 * easeOut(k)}) translate(-540 ${-y})`} opacity={Math.min(1, k * 2.5)}>
				<rect x={128} y={y - h / 2 + 10} width={824} height={h} rx={44} fill="#000" opacity={0.28} />
				<rect x={128} y={y - h / 2} width={824} height={h} rx={44} fill="#fff" stroke={LILA} strokeWidth={8} />
				<AjanYuz x={208} y={y - h / 2 + 76} r={46} f={f} goz={goz} /><text x={276} y={y - h / 2 + 92} fontSize={44} fontWeight={900} fill={AG}>Ajan 3</text>
				{yaziyor ? [0, 1, 2].map((i) => <circle key={i} cx={196 + i * 52} cy={y + h / 2 - 66 - 12 * Math.max(0, Math.sin(f / 4 - i * 0.9))} r={15} fill={LILA} />) : satir.map((s, i) => {
					const a = Math.max(0, Math.min(s.length, Math.round(all - c)));
					c += s.length;
					return <text key={s} x={176} y={y - h / 2 + 156 + boy * 0.62 + i * (boy + 14)} fontSize={boy} fontWeight={800} fill={INK}>{s.slice(0, a)}{ek && i === satir.length - 1 ? <tspan fill={AG} opacity={ekK}>{ek}</tspan> : null}</text>;
				})}
			</g>
		</svg>
	);
};

// ---------- Kerem ----------
export const TABAN: Pose = {...TYPE_FRONT(0, 0), head: {pitch: 4}, r: HANDS_LOW, l: HANDS_LOW};
/** Omuza ve başa takılı kalmış çoraplar (Kerem'in yerel koordinatı) */
export const Takili: React.FC<{n?: number}> = ({n = 3}) => (
	<g>
		{n > 0 ? <Sock c={SOCKS[0]} k={0} x={-58} y={128} s={0.62} rot={9} peg={false} /> : null}
		{n > 1 ? <Sock c={SOCKS[2]} k={2} x={62} y={132} s={0.6} rot={-12} peg={false} /> : null}
		{n > 2 ? <Sock c={SOCKS[7]} k={1} x={-14} y={-9} s={0.42} rot={-72} peg={false} /> : null}
	</g>
);
/** Yakın yüz. kirmizi: web kamerası ışığının yansıması · ajan: ekrandaki mor ışık */
export const Yuz: React.FC<{f: number; expr: Expression; c?: CharacterSpec; talk?: number; blink?: number; view?: number; pose?: Pose; push?: number; x?: number; y?: number; s?: number; toCam?: number; glow?: number; ajan?: number; kirmizi?: number; saat?: number; children?: React.ReactNode; on?: React.ReactNode}> = ({f, expr, c = KEREM_EV, talk = 0, blink = 0, view = 0, pose = TABAN, push = 1, x = 540, y = 520, s = 3.6, toCam = 0, glow = 0.24, ajan = 0, kirmizi = 0, saat, children, on}) => (
	<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px'}}>
			<Layer blur={9 + toCam * 11}>
				<Room f={f} glow={0.4} eve={1} clock={saat} />
				<circle cx={140} cy={900} r={340} fill="#ffcf7a" opacity={0.14} />
			</Layer>
			<Layer filter={`drop-shadow(0 0 12px ${ajan > 0.5 ? 'rgba(197,139,255,.55)' : 'rgba(150,195,255,.5)'})`}>
				<Kisi c={c} pose={pose} expr={expr} talk={talk} blink={blink} view={view} x={x} y={y + 2.5 * Math.sin(f / 21)} s={s}>{children}</Kisi>
			</Layer>
			{on}
			<AbsoluteFill style={{background: `radial-gradient(55% 38% at 50% 42%, rgba(140,190,255,${glow * (1 - ajan * 0.7)}), rgba(0,0,0,0) 72%)`, mixBlendMode: 'screen'}} />
			{ajan > 0 ? <AbsoluteFill style={{background: `radial-gradient(58% 40% at 50% 46%, rgba(180,110,255,${0.26 * ajan}), rgba(0,0,0,0) 74%)`, mixBlendMode: 'screen'}} /> : null}
			{kirmizi > 0 ? <AbsoluteFill style={{background: `radial-gradient(26% 18% at 50% 40%, rgba(255,50,40,${0.16 * kirmizi}), rgba(0,0,0,0) 75%)`, mixBlendMode: 'screen'}} /> : null}
			<AbsoluteFill style={{background: 'radial-gradient(60% 42% at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.88) 100%)', opacity: 0.25 + 0.4 * toCam}} />
		</AbsoluteFill>
	</AbsoluteFill>
);
/** Katman açmadan karakter (aynı svg içinde önü arkası dizilsin diye) */
export const Kisi: React.FC<CharacterProps & {x: number; y: number; s: number; children?: React.ReactNode}> = ({x, y, s, children, ...p}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><Character shadow={false} {...p} />{children}</g>
);

// ---------- masa, önden ----------
/** Çorap yığını: taban (x, y); n adet */
export const Yigin: React.FC<{x: number; y: number; n?: number; s?: number; en?: number}> = ({x, y, n = 14, s = 1, en = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{Array.from({length: n}, (_, i) => {
			const r = Math.floor(i / 5);
			const k = i % 5;
			return <Sock key={i} c={SOCKS[(i * 5 + 3) % 14]} k={i} x={(-190 + k * 88 + r * 34) * en} y={-62 - r * 44 + (k % 2) * 14} s={1.05} rot={[-74, 38, 96, -38, 64, 112, -96][i % 7]} peg={false} />;
		})}
	</g>
);
export const MASA_Y = 1350;
/**
 * Kerem masada, laptopun arkasından bakış. kx/lx: Kerem'in ve laptopun yatay kayması · kapak: açıklık (0 kapalı … 1 açık)
 * isik: ekran ışığı · ters: laptop baş aşağı tutuluyor · parmak: kapağın üst kenarını tutan el (kapağa göre x)
 */
export const MasaOn: React.FC<{f: number; pose: Pose; expr: Expression; c?: CharacterSpec; talk?: number; blink?: number; view?: number; kx?: number; lx?: number; ly?: number; kapak?: number; lrot?: number; isik?: number; ajan?: number; saat?: number; corap?: number; takili?: number; parmak?: number[]; push?: number; ky?: number; on?: React.ReactNode; titre?: number; yan?: number}> = ({yan = 0, f, pose, expr, c = KEREM_EV, talk = 0, blink = 0, view = 0, kx = 0, lx = 0, ly = 0, kapak = 1, lrot = 0, isik = 1, ajan = 0, saat, corap = 0, takili = 0, parmak = [], push = 1, ky = 0, on, titre = 0}) => {
	const h = 26 + 276 * kapak;
	const L = 540 + lx;
	const by = MASA_Y + 12 + ly;
	const renk = ajan > 0.5 ? '#c08bff' : '#9cc7ff';
	const is = isik * Math.min(1, kapak * 1.6);
	return (
		<AbsoluteFill style={{background: '#10131b', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 900px'}}>
				<Layer blur={5}><Room f={f} glow={0.5 * is} eve={1} clock={saat} /></Layer>
				<Layer>
					<defs>
						<radialGradient id="b5-isik"><stop offset="0" stopColor={renk} stopOpacity={0.55} /><stop offset="1" stopColor={renk} stopOpacity={0} /></radialGradient>
						<linearGradient id="b5-kapak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#aab0ba" /><stop offset="1" stopColor="#6c727d" /></linearGradient>
						<linearGradient id="b5-masa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f6d50" /><stop offset="1" stopColor="#5e4734" /></linearGradient>
					</defs>
					{/* sandalye sırtı */}
					<path d={`M${330 + kx} 1000 Q${540 + kx} 940 ${750 + kx} 1000 L${770 + kx} 1420 H${310 + kx} Z`} fill="#22262c" />
					<g filter={`drop-shadow(0 0 ${8 + 8 * is}px ${renk})`}>
						<Kisi c={c} pose={pose} expr={expr} talk={talk} blink={blink} view={view} x={540 + kx} y={560 + ky + 2 * Math.sin(f / 21)} s={2.3}>{takili ? <Takili n={takili} /> : null}</Kisi>
					</g>
					<rect x={-20} y={300} width={W + 40} height={1200} fill="url(#b5-isik)" opacity={0} />
					<ellipse cx={(540 + kx + L) / 2} cy={930} rx={400} ry={430} fill="url(#b5-isik)" opacity={0.75 * is} style={{mixBlendMode: 'screen'}} />
					<rect x={-40} y={0} width={W + 80} height={H} fill="#070a14" opacity={0.42 * (1 - is)} />
				</Layer>
				<Layer>
					{/* masa: önden */}
					<path d={`M-40 ${MASA_Y - 34} H${W + 40} V${MASA_Y + 34} H-40 Z`} fill="#a88263" /><rect x={-40} y={MASA_Y + 34} width={W + 80} height={700} fill="url(#b5-masa)" /><rect x={-40} y={MASA_Y + 34} width={W + 80} height={10} fill="#000" opacity={0.22} />
					{/* kupa */}
					<g transform={`translate(900 ${MASA_Y + 8})`}><rect x={-38} y={-84} width={76} height={84} rx={10} fill="#e8d9c2" /><path d="M38 -66 q36 0 36 28 q0 28 -36 28" fill="none" stroke="#e8d9c2" strokeWidth={11} /></g>
					{corap > 0 ? <Yigin x={190} y={MASA_Y + 30} n={Math.min(9, corap)} s={0.95} /> : null}
					{corap > 9 ? <Yigin x={900} y={MASA_Y + 34} n={corap - 9} s={0.85} en={0.8} /> : null}
					<ellipse cx={L} cy={MASA_Y + 22} rx={300} ry={16} fill="#000" opacity={0.3 * Math.max(0, 1 + ly / 200)} />
				</Layer>
				<Layer>
					<g transform={`translate(${L + titre * Math.sin(f * 2.6) * 7} ${by}) rotate(${lrot} 0 ${-h / 2})`}>
						{is > 0 ? <path d={`M-252 ${-h} L252 ${-h}`} stroke={renk} strokeWidth={10} opacity={0.9 * is} filter="blur(5px)" /> : null}
						{lrot > 90 ? <path d="M-262 0 H262 L232 46 H-232 Z" fill="#40454f" /> : <rect x={-262} y={-14} width={524} height={22} rx={8} fill="#50565f" />}
						<path d={`M-250 -10 L-${244 - 12 * (1 - kapak)} ${-h + 14} Q-244 ${-h} -230 ${-h} H230 Q244 ${-h} ${244 - 12 * (1 - kapak)} ${-h + 14} L250 -10 Z`} fill="url(#b5-kapak)" />
						{kapak > 0.25 ? <g transform={`translate(0 ${-h / 2 - 4}) scale(1 ${kapak})`}><circle r={30} fill="#dfe3ea" opacity={0.75} /><path d="M-13 12 V-10 M-13 -10 L0 4 L13 -10 M13 -10 V12" stroke="#7b818c" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
						{/* yan kenarı iten el */}
						{yan ? <g transform={`translate(${yan * 246} ${-h * 0.5})`}>{[-33, -11, 11, 33].map((o) => <rect key={o} x={-30} y={o - 11} width={62} height={22} rx={11} fill={c.colors.skin} stroke={c.colors.skinSh} strokeWidth={2.5} />)}</g> : null}
						{parmak.map((px) => (
							<g key={px} transform={`translate(${px} ${-h})`}>
								{[-33, -11, 11, 33].map((o, i) => <g key={o}><rect x={o - 11} y={-26} width={22} height={62 - Math.abs(i - 1.4) * 7} rx={11} fill={c.colors.skin} stroke={c.colors.skinSh} strokeWidth={2.5} /></g>)}
							</g>
						))}
					</g>
				</Layer>
				{on}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- web kamerası ----------
/** Ekranda canlı görüntü: Kerem laptop kamerasından */
export const Kamera: React.FC<{f: number; children: React.ReactNode; sure?: number; cerceve?: string; yazi?: string}> = ({f, children, sure, cerceve = '#fff', yazi}) => (
	<>
		<div style={{position: 'absolute', left: 112, top: 540, width: 856, height: 850, borderRadius: 18, overflow: 'hidden', background: '#222'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: 'scale(.7926) translate(0px, -330px)'}}>{children}</div>
		</div>
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
			{[[250, 640, 1, 1], [830, 640, -1, 1], [250, 1200, 1, -1], [830, 1200, -1, -1]].map(([x, y, a, b]) => <path key={`${x}${y}`} d={`M${x} ${y + 60 * b} V${y} H${x + 60 * a}`} stroke={cerceve} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
			<g opacity={f % 30 < 18 ? 1 : 0.35}><circle cx={156} cy={584} r={13} fill="#ff3b30" /></g><text x={182} y={596} fontSize={32} fontWeight={800} fill="#fff">CANLI</text>
			{sure !== undefined ? <g><rect x={748} y={556} width={200} height={92} rx={20} fill={sure <= 5 ? '#d8382c' : KOYU} /><text x={848} y={624} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff" style={{fontVariantNumeric: 'tabular-nums'}}>0:{String(sure).padStart(2, '0')}</text></g> : null}
			{yazi ? <g><rect x={142} y={1286} width={796} height={84} rx={18} fill="#d8382c" /><text x={540} y={1343} textAnchor="middle" fontSize={44} fontWeight={800} fill="#fff">{yazi}</text></g> : null}
		</svg>
	</>
);
/** Kamera görüntüsündeki oda: net */
export const KamOda: React.FC<{f: number; saat?: number}> = ({f, saat}) => (
	<Layer blur={2}><Room f={f} glow={0.3} eve={1} clock={saat} /><circle cx={140} cy={900} r={340} fill="#ffcf7a" opacity={0.16} /></Layer>
);
export const s01 = (t: number, a: number, d = 0.3) => smooth01(range(t, a, a + d));
export const goz = (t: number, ...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
export {REST};

// ---------- iş·ağ: takip ve engelleme ----------
/** Ajan 3'ün profil kartı. ustu: "Engelle" düğmesinin üstünde mi (0…1) */
export const TakipKart: React.FC<{f: number; ustu?: number}> = ({f, ustu = 0}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		{[0, 1].map((i) => <g key={i} transform={`translate(0 ${i * 900})`}><rect x={100} y={336} width={880} height={i ? 260 : 120} rx={20} fill="#fff" /><circle cx={160} cy={396} r={34} fill="#d9cfe2" /><rect x={214} y={372} width={300} height={18} rx={9} fill="#d9cfe2" /><rect x={214} y={404} width={200} height={14} rx={7} fill="#e6dfec" /></g>)}
		<rect x={100} y={486} width={880} height={720} rx={28} fill="#fff" stroke={LILA} strokeWidth={6} />
		<rect x={103} y={489} width={874} height={150} rx={25} fill="#e3d0f5" />
		<AjanYuz x={540} y={640} r={104} f={f} />
		<text x={540} y={828} textAnchor="middle" fontSize={76} fontWeight={900} fill={INK}>Ajan 3</text>
		<text x={540} y={910} textAnchor="middle" fontSize={56} fontWeight={700} fill={AG}>sizi takip ediyor.</text>
		<circle cx={400} cy={966} r={11} fill="#2b9a4b" /><text x={422} y={978} fontSize={36} fill="#776d7e">Şu an çevrimiçi</text>
		<rect x={150} y={1050} width={370} height={106} rx={53} fill={AG} /><text x={335} y={1119} textAnchor="middle" fontSize={46} fontWeight={800} fill="#fff">Selam ver</text>
		<rect x={560} y={1050} width={370} height={106} rx={53} fill={ustu > 0.5 ? '#fbe1de' : '#fff'} stroke="#d8382c" strokeWidth={5} /><text x={745} y={1119} textAnchor="middle" fontSize={46} fontWeight={800} fill="#d8382c">Engelle</text>
	</svg>
);
/** "Ajan 3 engellensin mi?" penceresi; Evet ortası (340, 1070) */
export const EngelSoru: React.FC<{f: number; k?: number; ustu?: number; bas?: number; yaziyor?: number}> = ({f, k = 1, ustu = 0, bas = 0, yaziyor = 0}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		<rect width={W} height={H} fill="#1c1226" opacity={0.55 * k} />
		<g transform={`translate(540 860) scale(${0.85 + 0.15 * easeOut(k)}) translate(-540 -860)`} opacity={Math.min(1, k * 2)}>
			<rect x={128} y={600} width={824} height={570 + 80 * yaziyor} rx={34} fill="#fff" />
			<AjanYuz x={540} y={712} r={66} f={f} />
			<text x={540} y={868} textAnchor="middle" fontSize={62} fontWeight={900} fill={INK}>Ajan 3</text>
			<text x={540} y={944} textAnchor="middle" fontSize={62} fontWeight={900} fill={INK}>engellensin mi?</text>
			<g transform={`translate(340 1070) scale(${1 - 0.06 * bas})`}><rect x={-160} y={-56} width={320} height={112} rx={24} fill={ustu > 0.5 ? '#b92a1f' : '#d8382c'} /><text textAnchor="middle" y={18} fontSize={52} fontWeight={800} fill="#fff">Evet</text></g>
			<g transform="translate(740 1070)"><rect x={-160} y={-56} width={320} height={112} rx={24} fill="#ece5f1" /><text textAnchor="middle" y={18} fontSize={52} fontWeight={800} fill={INK}>Hayır</text></g>
			<g opacity={yaziyor}><text x={500} y={1200} textAnchor="middle" fontSize={40} fontStyle="italic" fontWeight={600} fill={AG}>Ajan 3 yazıyor</text>{[0, 1, 2].map((i) => <circle key={i} cx={660 + i * 26} cy={1192 - 8 * Math.max(0, Math.sin(f / 4 - i * 0.9))} r={8} fill={AG} />)}</g>
		</g>
	</svg>
);
/** "Ben robot değilim" kutusu; kutunun ortası (212, 990) */
export const RobotKutu: React.FC<{f: number; k?: number; tik?: number; don?: number}> = ({f, k = 1, tik = 0, don = 0}) => (
	<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
		<rect width={W} height={H} fill="#1c1226" opacity={0.55 * k} />
		<g transform={`translate(540 860) scale(${0.85 + 0.15 * easeOut(k)}) translate(-540 -860)`} opacity={Math.min(1, k * 2)}>
			<rect x={108} y={560} width={864} height={600} rx={34} fill="#fff" />
			<path d="M540 598 L586 616 V652 Q586 690 540 708 Q494 690 494 652 V616 Z" fill={AG} /><path d="M518 652 L534 668 L564 634" stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
			<text x={540} y={786} textAnchor="middle" fontSize={54} fontWeight={800} fill={INK}>Güvenliğiniz için robot</text>
			<text x={540} y={854} textAnchor="middle" fontSize={54} fontWeight={800} fill={INK}>olmadığınızı doğrulayın.</text>
			<rect x={150} y={910} width={780} height={170} rx={18} fill="#f7f3fa" stroke="#cdbbdc" strokeWidth={4} />
			{don > 0 ? <circle cx={222} cy={995} r={36} fill="none" stroke={AG} strokeWidth={10} strokeDasharray="150 80" transform={`rotate(${f * 14} 222 995)`} /> : <rect x={182} y={955} width={80} height={80} rx={12} fill="#fff" stroke={INK} strokeWidth={6} />}
			{tik > 0 && !don ? <path d="M198 996 L216 1014 L248 974" stroke="#2b9a4b" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - tik)} /> : null}
			<text x={300} y={1015} fontSize={56} fontWeight={700} fill={INK}>Ben robot değilim</text>
		</g>
	</svg>
);

/** Elde tutulan çorap (Kerem'in yerel koordinatı): çorap yumruktan sarkar, parmaklar üstünde */
export const EldeCorap: React.FC<{x: number; y: number; i: number; rot?: number; s?: number; ten?: string; tenSh?: string}> = ({x, y, i, rot = 0, s = 0.62, ten = '#e0a27c', tenSh = '#b97a58'}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot})`}>
		<Sock c={SOCKS[i]} k={i} x={0} y={-9} s={s} peg={false} />
		{[-7.5, -2.5, 2.5, 7.5].map((o) => <rect key={o} x={o - 2.7} y={-7} width={5.4} height={14} rx={2.7} fill={ten} stroke={tenSh} strokeWidth={0.6} />)}
	</g>
);

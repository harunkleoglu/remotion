// Ev Genci Kerem · Bölüm 3 · Sahne 3 "Kerem de paylaşır" (balkon, gündüz).
// 3.1 omzundaki çorabı ipe asar (on dördüncü) · yazar: "Bugün… çamaşır astım." · "Gönderiniz fazla gerçek…" [EVET]
// 3.2 metin kendini yeniden yazar: "Bugün on dört farklı paydaşı… aynı ipte buluşturdum." → geri çekilme: on dört tek çorap
// 3.3 yorum yağmuru → kameraya: "Hayatımda ilk kez takdir edildim. Çoraplar sayesinde."
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {ArmPose, lerpPose, Pose, REST} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {AG, Balcony, Bulb, Person, PUZZLED, SCROLL, Sock, SOCKS} from './b3common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, H, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';
import {KEREM3_WORDS} from './words3';

const INK = '#241b2b';
const A1 = 2.15; // "Bugün… çamaşır astım."
const A2 = 7.05; // "Bugün on dört farklı paydaşı…"
const A3 = 12.95; // "Hayatımda ilk kez…"
export const B3S3_LINES: Line[] = [
	{who: 'kerem', ep: 3, from: 9.2, to: 11.3, at: A1, text: '', noSub: true}, // ekranda harf harf yazılıyor
	{who: 'kerem', ep: 3, from: 12.07, to: 15.5, at: A2, text: '', noSub: true}, // ilk yarısı ekranda, ikinci yarısı altyazıda
	{who: 'kerem', ep: 3, from: 14.16, to: 15.5, at: A2 + 14.16 - 12.07, text: '…aynı ipte buluşturdum.', mute: true},
	{who: 'kerem', ep: 3, from: 16.03, to: 17.95, at: A3, text: 'Hayatımda ilk kez takdir edildim.'},
	{who: 'kerem', ep: 3, from: 18.42, to: 19.8, at: A3 + 18.42 - 16.03, text: 'Çoraplar sayesinde.'},
];
const L = B3S3_LINES;
/** kesmeler (sn) */
const C = {yaz: 2.0, uyari: 4.4, tereddut: 5.6, onay: 6.4, bas: 6.78, ip: 9.03, yorum: 10.95, kamera: 12.8, son: 17.35};
const fr = (s: number) => Math.round(s * 30);
export const B3SAHNE3_FRAMES = fr(C.son);
const pulse = (t: number, a: number, d = 0.13) => (t >= a && t < a + d ? 1 : 0);

// ---------- 3.1 çorabı asma ----------
const PX = 590;
const PY = 640;
const PS = 3.1;
const AL = 214; // kol boyu (yerel birim)
const SHO = [81, 153];
const GRAB: ArmPose = {h: [-0.47, -0.14, 0.42], pole: [0.7, 1, 0.1], hand: 'fist', dir: [-1, -0.15, 0.1]};
const CARRY: ArmPose = {h: [0.1, 0.0, 0.55], pole: [1, 0.8, -0.1], hand: 'fist', dir: [-0.05, -1, 0.1]};
const PEG: ArmPose = {h: [0.28, -0.84, 0.14], pole: [1, 0.1, -0.2], hand: 'fist', dir: [0, -1, 0.05]};
const DOWN: ArmPose = {h: [0.12, 0.6, 0.4], pole: [0.8, 0.4, -0.6], hand: 'relaxed'};
const hang = (l: ArmPose, head: Pose['head']): Pose => ({id: 'k-asar', name: 'Çorap asar', r: REST, l, head});
const P0 = hang(GRAB, {pitch: 9, yaw: -10, roll: -5});
const P1 = hang(CARRY, {pitch: -4, yaw: 8, roll: 2});
const P2: Pose = {...hang(PEG, {pitch: -15, yaw: 14, roll: 4}), lean: -2, shrug: 2};
const P3 = hang(DOWN, {pitch: -8, yaw: 9, roll: 5});
const FOCUS: Expression = {name: 'Dikkatli', eyeOpen: 0.95, look: [1.6, -1.4], brows: [-3, -3, 1, -0.5], mouth: 'side'};
const PLEASED: Expression = {name: 'Memnun', eyeOpen: 0.85, look: [1.2, -1.2], brows: [-2, -2, 1, 0], mouth: 'smile'};
/** elin tuttuğu nokta (yerel) */
const palmAt = (a: ArmPose): [number, number] => {
	const d = a.dir ?? [0, -1, 0];
	return [SHO[0] + a.h[0] * AL + d[0] * 26, SHO[1] + a.h[1] * AL + d[1] * 26];
};
const ROPE: [number, number] = [1025, 455 + 46 * (1 - ((1025 - 540) / 620) ** 2)];

const ShotAs: React.FC<{f: number; t: number}> = ({f, t}) => {
	const k1 = smooth01(range(t, 0.2, 0.68));
	const k2 = smooth01(range(t, 0.68, 1.12));
	const k3 = smooth01(range(t, 1.42, 1.9));
	let pose = lerpPose(P0, P1, k1);
	pose = lerpPose(pose, P2, k2);
	pose = lerpPose(pose, P3, k3);
	const [hx, hy] = palmAt(pose.l);
	const bob = Math.sin(f / 24) * 3;
	const on = t >= 1.34; // mandal takıldı
	const settle = smooth01(range(t, 1.2, 1.34));
	const sx = (PX + hx * PS) * (1 - settle) + ROPE[0] * settle;
	const sy = (PY + bob + hy * PS + 14) * (1 - settle) + ROPE[1] * settle;
	const sc = 1.92 + (1.02 - 1.92) * smooth01(range(t, 0.55, 1.2));
	const lag = (k1 * (1 - k1) + k2 * (1 - k2)) * 46;
	const swing = on ? Math.exp(-(t - 1.34) * 3.2) * Math.sin((t - 1.34) * 17) * 20 + Math.sin(f / 17 + 9.1) * 4 : lag + 5 * (1 - settle);
	const sock = <Layer1><Sock c={SOCKS[13]} k={13} x={sx} y={sy} s={sc} rot={swing} peg={on} /></Layer1>;
	return (
		<AbsoluteFill style={{transform: `scale(${1.03 + 0.05 * easeInOut(range(t, 0, C.yaz))})`, transformOrigin: '1080px 620px'}}>
			<Balcony f={f} socks={13} blur={2.2} />
			<Person c={KEREM_EV} pose={pose} expr={t > 1.45 ? PLEASED : t > 0.42 ? FOCUS : {...PUZZLED, look: [-1.8, 1.2]}} blink={pulse(t, 0.36, 0.1) || pulse(t, 1.4, 0.1)} view={0} shadow={false} x={PX} y={PY + bob} s={PS} />
			{sock}
		</AbsoluteFill>
	);
};
const Layer1: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill>
		<svg width={W} height={H} style={{overflow: 'visible'}}>
			{children}
		</svg>
	</AbsoluteFill>
);

// ---------- telefon ekranı ----------
const Finger: React.FC<{x: number; y: number; press?: number; rot?: number}> = ({x, y, press = 0, rot = -16}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 - 0.05 * press})`}>
		<path d="M-62 34 C-66 -40 -34 -62 0 -62 C34 -62 66 -40 62 34 L92 900 H-104 Z" fill="#000" opacity={0.16} transform="translate(16 20)" />
		<path d="M-60 34 C-64 -38 -32 -60 0 -60 C32 -60 64 -38 60 34 L90 900 H-100 Z" fill={KEREM_EV.colors.skin} />
		<path d="M24 -52 C48 -40 62 -16 60 34 L90 900 H30 C44 500 48 200 38 60 C36 10 34 -26 24 -52 Z" fill={KEREM_EV.colors.skinSh} opacity={0.55} />
		<path d="M-34 -4 C-36 -38 -18 -50 0 -50 C18 -50 36 -38 34 -4 C22 6 -22 6 -34 -4 Z" fill="#edc4a8" />
		<path d="M-46 118 Q0 132 46 118 M-44 136 Q0 148 46 134" stroke={KEREM_EV.colors.skinSh} strokeWidth={4} fill="none" opacity={0.7} />
	</g>
);
const ROWS = ['QWERTYUIOPĞÜ', 'ASDFGHJKLŞİ', 'ZCVBNMÖÇ'];
const keyPos = (r: number, c: number) => {
	const n = ROWS[r].length;
	const w = 1048 / 12;
	return [540 - (n * w) / 2 + c * w + w / 2, 1330 + r * 118] as const;
};
const TAPS: [number, number][] = [[2, 3], [0, 6], [1, 4], [0, 11], [2, 4], [2, 7], [1, 0], [2, 5], [1, 9], [1, 10], [0, 3], [1, 1], [0, 4], [2, 5]];
const OLD = 'Bugün… çamaşır astım.';
const NEW1 = KEREM3_WORDS.filter((w) => w.start > 12.2 && w.start < 14.1);

const ShotEkran: React.FC<{t: number}> = ({t}) => {
	// yazma sese eş: "Bugün…" 9,3–9,85 · "çamaşır" 10,1–10,55 · "astım" 10,6–11,1
	const s = t - A1 + 9.2;
	const n = t < C.uyari ? Math.round(range(s, 9.3, 9.8) * 6 + range(s, 10.05, 10.55) * 8 + range(s, 10.62, 11.0) * 7) : OLD.length;
	const typing = n > 0 && n < OLD.length;
	const modal = easeOut(range(t, C.uyari, C.uyari + 0.28)) * (1 - easeIn(range(t, C.bas + 0.1, C.bas + 0.26)));
	const re = smooth01(range(t, C.bas + 0.12, C.bas + 0.42)); // eski metin çözülür
	const press = Math.max(0, 1 - Math.abs(t - C.bas) / 0.1);
	const kb = Math.floor(t * 9) % TAPS.length;
	const [kx, ky] = keyPos(...TAPS[kb]);
	const tapPh = (t * 9) % 1;
	const rs = t - A2 + 12.07;
	const glow = range(t, C.bas + 0.12, C.bas + 1.1);
	const pushZ = t < C.tereddut ? 1 + 0.045 * range(t, C.yaz, C.tereddut) : 1.02 + 0.05 * range(t, C.onay, C.ip);
	const finX = t < C.tereddut ? 0 : 540 + 260 * (1 - easeOut(range(t, C.onay, C.bas - 0.05))) + 420 * easeIn(range(t, C.bas + 0.12, C.bas + 0.5));
	const finY = 1212 + 420 * (1 - easeOut(range(t, C.onay, C.bas))) + 1000 * easeIn(range(t, C.bas + 0.12, C.bas + 0.5));
	return (
		<AbsoluteFill style={{background: '#efeaf2', transform: `scale(${pushZ})`, transformOrigin: '540px 800px'}}>
			<svg width={W} height={H} fontFamily={SANS} style={{overflow: 'visible'}}>
				<defs>
					<linearGradient id="b3s3g" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#8a3fa8" /><stop offset="0.55" stopColor="#d2703a" /><stop offset="1" stopColor="#e3a92f" /></linearGradient>
				</defs>
				<rect x={-60} y={-60} width={W + 120} height={310} fill={AG} />
				<text x={60} y={208} fontSize={52} fontWeight={800} fill="#fff">iş·ağ</text>
				<rect x={820} y={156} width={200} height={72} rx={36} fill="#fff" opacity={0.95} />
				<text x={920} y={204} textAnchor="middle" fontSize={34} fontWeight={800} fill={AG}>Paylaş</text>
				<rect x={40} y={290} width={1000} height={870} rx={34} fill="#fff" />
				<circle cx={122} cy={390} r={50} fill="#8d939b" />
				<text x={122} y={405} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff">K</text>
				<text x={196} y={382} fontSize={42} fontWeight={800} fill={INK}>Kerem</text>
				<text x={196} y={425} fontSize={29} fill="#776d7e">Yeni mezun</text>
				{/* ilk metin */}
				<g opacity={1 - re} transform={`translate(0 ${-30 * re})`}>
					<text x={84} y={590} fontSize={72} fontWeight={600} fill={INK}>
						{OLD.slice(0, n)}
						{re === 0 && (typing || Math.floor(t * 2.4) % 2 === 0) ? <tspan fill={AG}>|</tspan> : null}
					</text>
					{n === 0 ? <text x={104} y={590} fontSize={52} fill="#b9b0c0">Ne öğrendin?</text> : null}
				</g>
				{/* yeniden yazılan metin: okundukça belirir */}
				{t > C.bas ? (
					<g>
						<rect x={64} y={490} width={952} height={450} rx={30} fill="#fff4dc" opacity={0.75 * smooth01(range(t, C.bas + 0.2, C.bas + 0.6))} />
						{[['Bugün', 'on', 'dört'], ['farklı', 'paydaşı…']].map((row, r) => (
							<text key={r} x={104} y={625 + r * 122} fontSize={104} fontWeight={800} fill="url(#b3s3g)">
								{row.map((w, i) => {
									const st = NEW1[r * 3 + i].start;
									return <tspan key={w} fillOpacity={easeOut(range(rs, st - 0.12, st + 0.1))}>{(i ? ' ' : '') + w}</tspan>;
								})}
							</text>
						))}
					</g>
				) : null}
				{/* klavye */}
				<rect x={-60} y={1262} width={W + 120} height={760} fill="#d5cedb" />
				{ROWS.map((r, ri) => [...r].map((ch, ci) => {
					const [x, y] = keyPos(ri, ci);
					const hit = typing && TAPS[kb][0] === ri && TAPS[kb][1] === ci;
					return (
						<g key={ch}>
							<rect x={x - 40} y={y - 48} width={80} height={98} rx={14} fill={hit ? '#b79ac6' : '#fff'} />
							<text x={x} y={y + 14} textAnchor="middle" fontSize={40} fontWeight={600} fill={INK}>{ch}</text>
						</g>
					);
				}))}
				<rect x={250} y={1636} width={580} height={96} rx={16} fill="#fff" />
				{t < C.uyari + 0.1 ? <Finger x={typing ? kx : 760} y={(typing ? ky + 34 + 34 * Math.sin(tapPh * Math.PI) : 1650) + 500 * easeIn(range(t, C.uyari - 0.15, C.uyari + 0.1))} press={typing ? 1 - Math.sin(tapPh * Math.PI) : 0} rot={-14} /> : null}
				{/* uyarı */}
				<rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#1a0f22" opacity={0.55 * Math.min(1, modal)} />
				{modal > 0 ? (
					<g opacity={Math.min(1, modal * 1.4)} transform={`translate(540 900) scale(${0.8 + 0.2 * modal}) translate(-540 -900)`}>
						<rect x={90} y={560} width={900} height={760} rx={48} fill="#fff" />
						<Bulb x={540} y={690} s={2.1} />
						<text x={540} y={860} textAnchor="middle" fontSize={62} fontWeight={800} fill={INK}>Gönderiniz fazla gerçek.</text>
						<text x={540} y={960} textAnchor="middle" fontSize={46} fontWeight={500} fill="#4a3f52">İlham verici hâle getirelim mi?</text>
						<g transform={`translate(540 1150) scale(${1 - 0.07 * press + 0.02 * Math.sin(t * 7)})`}>
							<rect x={-300} y={-70} width={600} height={140} rx={70} fill={press > 0.4 ? '#5c2c6e' : AG} />
							<text y={24} textAnchor="middle" fontSize={66} fontWeight={800} fill="#fff">EVET</text>
						</g>
					</g>
				) : null}
				{t >= C.bas && t < C.bas + 0.45 ? <circle cx={540} cy={1160} r={60 + 700 * easeOut(range(t, C.bas, C.bas + 0.45))} fill="none" stroke="#ffd968" strokeWidth={26 * (1 - range(t, C.bas, C.bas + 0.45))} /> : null}
				{t >= C.onay ? <Finger x={finX} y={finY} press={press} /> : null}
				{glow > 0 && glow < 1 ? [[170, 520], [880, 540], [520, 930], [930, 800], [110, 860], [660, 500]].map(([x, y], i) => {
					const p = range(glow, i * 0.1, i * 0.1 + 0.45);
					return <g key={i} style={{filter: 'drop-shadow(0 0 8px #ffb52e)'}}><path transform={`translate(${x} ${y}) scale(${Math.sin(p * Math.PI) * 1.2}) rotate(${p * 60})`} d="M0 -46 Q5 -5 46 0 Q5 5 0 46 Q-5 5 -46 0 Q-5 -5 0 -46 Z" fill="#ffc94a" /></g>;
				}) : null}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- Kerem telefonla ----------
const TEMPT: Expression = {name: 'Kararsız', eyeOpen: 1.0, look: [0.4, 1.5], brows: [-6, 0.5, 1.4, -0.5], mouth: 'side'};
const TOUCHED: Expression = {name: 'İçi ısınır', eyeOpen: 0.95, look: [0.2, 1.3], brows: [-5, -5, 1.6, -2], mouth: 'smile'};
const Portre: React.FC<{f: number; pose: Pose; expr: Expression; talk?: number; blink?: number; blur?: number; s?: number; y?: number; view?: number; children?: React.ReactNode}> = ({f, pose, expr, talk, blink, blur = 4, s = 3.7, y = 560, view = 8}) => (
	<AbsoluteFill>
		<Balcony f={f} socks={14} blur={blur} />
		<Person c={KEREM_EV} pose={pose} expr={expr} talk={talk} blink={blink} view={view} shadow={false} x={540} y={y + Math.sin(f / 24) * 3} s={s} />
	</AbsoluteFill>
);

// ---------- 3.3 yorumlar ----------
const COMMENTS: {t: number; who: string; ini: string; col: string; text: string}[] = [
	{t: 0.1, who: 'Berk A.', ini: 'B', col: '#27407a', text: 'Kesinlikle.'},
	{t: 0.42, who: 'Levent K.', ini: 'L', col: '#4a4e57', text: 'Kesinlikle katılıyorum.'},
	{t: 0.82, who: 'Guru Kaan', ini: 'G', col: '#e2703a', text: 'Kesinlikle katılmana katılıyorum.'},
	{t: 1.4, who: 'Tolga B.', ini: 'T', col: '#c77a35', text: 'Kesinlikle.'},
	{t: 1.58, who: 'Tolga B.’nin oğlu', ini: 'A', col: '#4f9c6a', text: 'Kesinlikle.'},
];
const Yorumlar: React.FC<{t: number}> = ({t}) => {
	const u = t - C.yorum;
	const slots = COMMENTS.map((c) => easeOut(range(u, c.t, c.t + 0.18)));
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
			<g>
				<rect x={60} y={250} width={690} height={82} rx={41} fill="#fff" opacity={0.96} />
				<Bulb x={108} y={291} s={0.9} />
				<text x={148} y={304} fontSize={36} fontWeight={700} fill={INK}>{Math.round(3 + 9411 * easeIn(range(u, 0, 1.75))).toLocaleString('tr-TR')} kişi bunu ilham verici buldu</text>
			</g>
			{COMMENTS.map((c, i) => {
				if (slots[i] <= 0) return null;
				const above = slots.slice(i + 1).reduce((a, b) => a + b, 0); // kendinden sonra gelenler yukarı iter
				const y = 1440 - above * 152;
				const w = Math.max(400, c.text.length * 24.5 + 190);
				return (
					<g key={i} opacity={slots[i] * (1 - range(above, 3.05, 3.7))} transform={`translate(${60} ${y + (1 - slots[i]) * 70}) scale(${0.9 + 0.1 * slots[i]})`}>
						<rect width={w} height={136} rx={34} fill="#fff" />
						<rect width={w} height={136} rx={34} fill="none" stroke={AG} strokeWidth={3} opacity={0.35} />
						<circle cx={70} cy={68} r={42} fill={c.col} />
						<text x={70} y={83} textAnchor="middle" fontSize={42} fontWeight={800} fill="#fff">{c.ini}</text>
						<text x={132} y={52} fontSize={28} fontWeight={600} fill="#776d7e">{c.who}</text>
						<text x={132} y={102} fontSize={43} fontWeight={800} fill={INK}>{c.text}</text>
					</g>
				);
			})}
		</svg>
	);
};

const BACK: Pose = {id: 'k-sirt', name: 'İpe bakar', r: REST, l: {h: [0.02, 0.62, 0.36], pole: [0.8, 0.4, -0.6], hand: 'phone', dir: [-0.2, -0.6, 0.7]}, head: {pitch: -16, roll: 3}};
const LOWER: Pose = {id: 'k-kameraya', name: 'Kameraya döner', head: {pitch: 1, yaw: -8, roll: 2}, r: REST, l: {h: [0.02, 0.62, 0.42], pole: [0.8, 0.5, -0.5], hand: 'phone', dir: [-0.45, -0.8, 0.45], palm: [0.15, 0.35, -1]}};
const HUMBLE: Expression = {name: 'Ağırbaşlı gurur', eyeOpen: 0.85, look: [0, 0], brows: [-4, -4, 1.4, -1.8], mouth: 'smile'};

export const B3Sahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const talk = talkAt(L, 'kerem', f);
	const cam = t >= C.kamera;
	const corap = L[4].at;
	const turn = smooth01(range(t, C.kamera, C.kamera + 0.22));
	const glance = smooth01(range(t, L[4].at + 1.42, L[4].at + 1.62));
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			{t < C.yaz ? <ShotAs f={f} t={t} /> : null}
			{(t >= C.yaz && t < C.tereddut) || (t >= C.onay && t < C.ip) ? <ShotEkran t={t} /> : null}
			{t >= C.tereddut && t < C.onay ? (
				<AbsoluteFill style={{transform: `scale(${1.05 + 0.06 * range(t, C.tereddut, C.onay)})`, transformOrigin: '540px 760px'}}>
					<Portre f={f} pose={{...SCROLL, head: {pitch: 13, yaw: 7 - 5 * smooth01(range(t, C.tereddut + 0.1, C.tereddut + 0.5)), roll: 1 + 6 * smooth01(range(t, C.tereddut + 0.1, C.tereddut + 0.5))}}} expr={TEMPT} blink={pulse(t, C.tereddut + 0.2, 0.1)} />
				</AbsoluteFill>
			) : null}
			{t >= C.ip && t < C.yorum ? (
				<AbsoluteFill style={{transform: `scale(${1 + 1.5 * (1 - easeInOut(range(t, C.ip, C.ip + 1.5)))})`, transformOrigin: '700px 470px'}}>
					<Balcony f={f} socks={14} blur={0.6} />
					<Person c={KEREM_EV} pose={{...BACK, head: {pitch: -16, roll: 3, yaw: 14 * Math.sin((t - C.ip) * 2.6)}}} view={180} shadow={false} x={540} y={800 + Math.sin(f / 24) * 3} s={2.7} />
				</AbsoluteFill>
			) : null}
			{t >= C.yorum && t < C.kamera ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: `scale(${1 + 0.05 * range(t, C.yorum, C.kamera)})`, transformOrigin: '540px 700px'}}>
						<Portre f={f} pose={{...SCROLL, head: {pitch: 14 - 5 * range(t, C.yorum + 0.5, C.kamera), yaw: 6, roll: 2 + 3 * Math.sin(t * 5)}}} expr={t < C.yorum + 0.5 ? {...TEMPT, eyeOpen: 1.25, brows: [-6, -6, 2, -1]} : TOUCHED} blink={pulse(t, C.yorum + 0.48, 0.1)} s={3.4} y={420} />
					</AbsoluteFill>
					<Yorumlar t={t} />
				</AbsoluteFill>
			) : null}
			{cam ? (
				<AbsoluteFill style={{transform: `scale(${1.02 + 0.12 * easeInOut(range(t, C.kamera, C.son))})`, transformOrigin: '540px 800px'}}>
					<Portre
						f={f}
						pose={{...lerpPose(SCROLL, LOWER, turn), head: lerpPose(SCROLL, {...LOWER, head: {pitch: 1 + 3 * Math.sin(range(t, A3 + 0.9, A3 + 1.7) * Math.PI) - 9 * glance, yaw: -8 + 16 * glance, roll: 2 - 5 * smooth01(range(t, corap - 0.2, corap + 0.15))}}, turn).head}}
						expr={glance > 0.5 ? {...DEADPAN, look: [1.6, -1.6]} : t < corap - 0.15 ? HUMBLE : {...DEADPAN, look: [0, 0]}}
						talk={talk}
						blink={pulse(t, C.kamera + 0.04, 0.1) || pulse(t, corap - 0.3, 0.12) || pulse(t, corap + 1.45, 0.1)}
						blur={12}
						s={4.0}
						y={520}
					/>
				</AbsoluteFill>
			) : null}
			{t < C.yaz || (t >= C.tereddut && t < C.onay) || (t >= C.ip && t < C.kamera) ? <Grade vignette={0.4} /> : null}
			{cam ? <Grade vignette={0.4 + 0.35 * turn} /> : null}
			<Subtitle lines={L} f={f} bottom={330} />
			<DialogAudio lines={L} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={0} to={C.ip} v={0.5} fin={0.1} fout={0.4} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={C.kamera} to={C.son} skip={1} v={0.3} fin={0.4} fout={0.1} />
			<Bed dir="ev-genci-1/sfx" src="klavye.mp3" from={A1 + 0.05} to={A1 + 1.9} v={0.3} fout={0.1} />
			<Bed dir="rekonstruktif-bellek" src="ding.mp3" from={C.uyari} to={C.uyari + 1} v={0.4} />
			<Bed dir="otobusteki-kasap" src="tik.mp3" from={1.33} to={1.75} v={0.35} fin={0.001} fout={0.1} />
			<Bed dir="otobusteki-kasap" src="tik.mp3" from={C.bas - 0.02} to={C.bas + 0.4} v={0.3} fin={0.001} fout={0.1} />
			{COMMENTS.map((c, i) => <Bed key={i} dir="rekonstruktif-bellek" src="ding.mp3" from={C.yorum + c.t} to={C.yorum + c.t + 0.6} v={0.2} fin={0.001} fout={0.3} />)}
			<Bed dir="ev-genci-3/sfx" src="ilham.mp3" from={C.bas + 0.15} to={C.kamera + 0.1} v={0.2} fin={0.1} fout={0.35} />
		</AbsoluteFill>
	);
};

// Ev Genci Kerem · Bölüm 5 · Sahne 3 "Zor sorular" (hızlanan kurgu).
// 3.1 pazartesi: düşünmeden seçer, doğru · 3.2 şaşırır · 3.3 komşunun oğlu: kareler boş · 3.4 "Bu ağır oldu." · 3.5 doğal gülümseme (canlı kamera)
// 3.6 çorabın eşi: fırlar, kucak dolusu çorapla döner · 3.7 on dört çorap, on dört renk · 3.8 kapıda Baba · 3.9 "İnsan olduğumu kanıtlıyorum baba." · 3.10 "Kolay gelsin."
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {BABA, KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, REST} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Sock, SOCKS} from './b3common';
import {Alt, Baslik, Duvar, Ekran5, EldeCorap, fr, goz, Imlec, K, Kamera, KamOda, kare, Kareler, Kisi, s01, TABAN, Takili, yol, Yuz} from './b5common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, H, Layer, range, W} from './props';
import {AnneDoor, DEADPAN} from './Sahne2';

export const B5S3_LINES: Line[] = [
	K(8.58, 9.42, 7.75, 'Bu ağır oldu.'),
	{who: 'baba', ep: 5, from: 0.2, to: 1.22, at: 25.85, text: 'Ne yapıyorsun oğlum?'},
	K(10.34, 12.04, 27.95, 'İnsan olduğumu kanıtlıyorum baba.'),
	{who: 'baba', ep: 5, from: 3.36, to: 4.34, at: 32.4, text: 'Kolay gelsin.'},
];
const L = B5S3_LINES;
export const B5S3 = {pzt: 0, yuz1: fr(2.7), komsu: fr(4.1), yuz2: fr(7.3), gul: fr(9.3), corap: fr(16.2), masa: fr(22.4), baba1: fr(25.4), kerem: fr(27.6), baba2: fr(30.1), son: fr(34.6)};
export const B5SAHNE3_FRAMES = B5S3.son;
const at = (k: keyof typeof B5S3) => B5S3[k] / 30;

const SASKIN: Expression = {...EXPRESSIONS[0], name: 'Doğru mu', eyeOpen: 1.28, look: [0, 0.5], brows: [-6, -4, 1.5, -1]};
const KIRIK: Expression = {name: 'Ağrına gitti', eyeOpen: 0.72, look: [0, 0.8], brows: [1.5, 1.5, 0, -3.6], mouth: 'neutral'};
const G1: Expression = {name: 'Fazla gülüş', eyeOpen: 1.34, look: [0, 0], brows: [-5, -5, 1.6, 0], mouth: 'smile'};
const G2: Expression = {name: 'Misafir gülüşü', eyeOpen: 0.66, look: [0, 0], brows: [-4, -4, 1.8, -2.5], mouth: 'smile'};
const YORGUN: Expression = {name: 'Bitkin', eyeOpen: 0.6, look: [1.7, 0], brows: [1.5, 1.5, 0, -2], mouth: 'neutral'};
const MERAK: Expression = {name: 'Merak', eyeOpen: 0.95, look: [-1.2, 0.8], brows: [-3.5, -1, 0.6, 0.5], mouth: 'neutral'};
const DUSUN: Expression = {name: 'Tartıyor', eyeOpen: 0.7, look: [0.6, -1.2], brows: [-2.5, 0.8, 0.8, 0.5], mouth: 'side'};
const YUDUM: Expression = {name: 'Yudum', eyeOpen: 0.35, look: [0, 1], brows: [0, 0, 0, 0], mouth: 'neutral'};
const B_TUT: Pose = {id: 'b-kapi', name: 'Kapıda, elde çay', view: 8, head: {pitch: 6, yaw: -6}, r: {h: [-0.2, 0.42, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}, l: {...REST, h: [0.12, 0.9, -0.12]}};
const B_YUDUM: Pose = {...B_TUT, id: 'b-kapi-yudum', head: {pitch: 0, yaw: -2}, r: {at: 'chin', h: [-2, 6, 50], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: -30}};
const KUCAK: Pose = {...TABAN, id: 'k-kucak', name: 'Kucak dolusu', lean: -3, head: {pitch: 2}, r: {h: [-0.3, 0.52, 0.6], pole: [1, 0.7, -0.2], hand: 'open', dir: [-1, -0.1, 0.2]}, l: {h: [-0.3, 0.6, 0.6], pole: [1, 0.7, -0.2], hand: 'open', dir: [-1, -0.1, 0.2]}};
const IKI: Pose = {...TABAN, id: 'k-iki', name: 'İki elde iki çorap', head: {pitch: 2, yaw: 24}, r: {h: [0.02, 0.22, 0.55], pole: [1, 0.9, -0.2], hand: 'fist', dir: [0, -1, 0.3]}, l: {h: [0.02, 0.22, 0.55], pole: [1, 0.9, -0.2], hand: 'fist', dir: [0, -1, 0.3]}};

/** boş sandalye (kamera görüntüsünde) */
const Sandalye5: React.FC<{rot?: number; en?: number}> = ({rot = 0, en = 1}) => (
	<Layer><g transform={`translate(540 1500) rotate(${rot}) scale(${en} 1)`}><path d="M-250 -560 Q0 -640 250 -560 L270 300 H-270 Z" fill="#23272d" /><path d="M-250 -560 Q0 -640 250 -560" fill="none" stroke="#474d55" strokeWidth={14} /></g></Layer>
);
/** Masa tepeden: on dört çorap yan yana; iki el iki çorabı tutup karşılaştırır */
const MasaTepe: React.FC<{u: number; sure: number}> = ({u, sure}) => {
	const DUR = [[0, 3], [9, 6], [9, 11]]; // karşılaştırılan çiftler
	const d = Math.min(2, Math.floor(u / 0.95));
	const k = easeInOut(range(u - d * 0.95, 0, 0.32));
	const yer = (i: number): [number, number] => [150 + (i % 4) * 236 + (i > 11 ? 236 : 0), 300 + Math.floor(i / 4) * 300];
	const el = (j: 0 | 1) => {
		const a = yer(DUR[Math.max(0, d - 1)][j]);
		const b = yer(DUR[d][j]);
		return d === 0 ? b : [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	};
	const red = d < 2 ? range(u - d * 0.95, 0.45, 0.55) * (1 - range(u - d * 0.95, 0.88, 0.95)) : range(u - 1.9, 0.45, 0.55);
	return (
		<Layer>
			<defs><radialGradient id="b5-mt" cx="0.2" cy="0.1" r="1.1"><stop offset="0" stopColor="#ffcf86" stopOpacity={0.4} /><stop offset="1" stopColor="#05070f" stopOpacity={0.5} /></radialGradient></defs>
			<rect width={W} height={H} fill="#7a5a41" />{Array.from({length: 9}, (_, i) => <path key={i} d={`M0 ${i * 230 + 60} C300 ${i * 230 + 30} 700 ${i * 230 + 110} ${W} ${i * 230 + 70}`} fill="none" stroke="#654a35" strokeWidth={4} />)}
			{SOCKS.map((c, i) => { const [x, y] = yer(i); return <g key={i}><ellipse cx={x + 14} cy={y + 130} rx={86} ry={118} fill="#000" opacity={0.13} /><Sock c={c} k={i} x={x} y={y} s={2} rot={[-5, 4, -3, 6][i % 4]} peg={false} /></g>; })}
			<rect width={W} height={H} fill="url(#b5-mt)" />
			{([0, 1] as const).map((j) => {
				const [x, y] = el(j);
				const ex = j ? 900 : 180;
				return (
					<g key={j}>
						<path d={`M${ex} 2050 Q${ex + (x - ex) * 0.3} ${y + 700} ${x} ${y + 285}`} fill="none" stroke="#b97a58" strokeWidth={104} strokeLinecap="round" /><path d={`M${ex} 2050 Q${ex + (x - ex) * 0.3} ${y + 700} ${x} ${y + 285}`} fill="none" stroke="#e0a27c" strokeWidth={96} strokeLinecap="round" />
						<rect x={x - 60} y={y + 196} width={120} height={120} rx={46} fill="#e0a27c" />
						{[-42, -14, 14, 42].map((o, i) => <rect key={o} x={x + o - 14} y={y + 158 + Math.abs(i - 1.5) * 8} width={28} height={92} rx={14} fill="#e0a27c" stroke="#b97a58" strokeWidth={3} />)}
						<rect x={j ? x - 78 : x + 46} y={y + 218} width={32} height={78} rx={16} fill="#e0a27c" stroke="#b97a58" strokeWidth={3} transform={`rotate(${j ? -28 : 28} ${x} ${y + 260})`} />
					</g>
				);
			})}
			<g transform="translate(540 1660)">
				<rect x={-190} y={-100} width={380} height={190} rx={40} fill={sure <= 3 ? '#d8382c' : '#3c2358'} stroke="#fff" strokeWidth={6} />
				<text textAnchor="middle" y={42} fontFamily="Inter, sans-serif" fontSize={sure === 0 ? 62 : 120} fontWeight={900} fill="#fff">{sure === 0 ? 'Süre doldu.' : `0:${String(sure).padStart(2, '0')}`}</text>
			</g>
			{red > 0 ? <g transform="translate(540 1495)" opacity={red}><circle r={62} fill="#d8382c" stroke="#fff" strokeWidth={8} /><path d="M-24 -24 L24 24 M24 -24 L-24 24" stroke="#fff" strokeWidth={16} strokeLinecap="round" /></g> : null}
		</Layer>
	);
};

export const B5Sahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S3, b: keyof typeof B5S3) => f >= B5S3[a] && f < B5S3[b];
	const kt = talkAt(L, 'kerem', f);
	const N = at('komsu');
	const U = t - at('gul');
	const C = t - at('corap');
	const git = easeIn(range(C, 1.55, 2.0));
	const gel = easeOut(range(C, 4.1, 4.65));
	const sure = C < 0.8 ? 30 : C < 2.0 ? 30 - Math.floor((C - 0.8) * 1.7) : C < 4.1 ? Math.round(28 - 15 * range(C, 2.0, 4.1)) : 13 - Math.floor((C - 4.1) * 1.2);
	const M = t - at('masa');
	const B2 = t - at('baba2');
	const yud = s01(B2, 0.1, 0.4) * (1 - s01(B2, 1.15, 0.4));
	const dogru = {tip: 'dogru' as const, k: range(t, 1.45, 1.8)};
	const gulus: Expression = U < 1.55 ? {...DEADPAN, eyeOpen: 0.8} : U < 3.3 ? G1 : U < 3.65 ? {...DEADPAN, eyeOpen: 0.9} : U < 5.35 ? G2 : {...DEADPAN, eyeOpen: 0.86, look: [0, 0.4]};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('pzt', 'yuz1') ? <Ekran5 f={f} hak={2} z={1 + 0.04 * range(t, 0, 2.7)}><Baslik no="Soru 3" satir={['Pazartesiye benzeyen', 'kareleri seçin.']} /><Kareler ic={(i) => <Duvar i={i} />} sec={(i) => (i === 5 ? s01(t, 1.15, 0.1) : 0)} sonuc={dogru} /><Alt t={t} sonuc={dogru} /><Imlec {...yol(t, [[0.75, 760, 1440], [1.1, kare(5).x, kare(5).y]])} bas={range(t, 1.13, 1.45)} /></Ekran5> : null}
			{shot('yuz1', 'komsu') ? <Yuz f={f} expr={SASKIN} pose={{...TABAN, lean: -4 * s01(t, 2.7, 0.25), head: {pitch: -1}}} blink={goz(t, 3.4, 3.65)} push={1.06} saat={21.5} /> : null}
			{shot('komsu', 'yuz2') ? <Ekran5 f={f} hak={2} z={1 + 0.06 * easeInOut(range(t, N, N + 3.2))}><Baslik no="Soru 4" satir={['Komşunun oğlundan başarılı', 'olduğunuz kareleri seçin.']} /><Kareler ic={() => <div style={{position: 'absolute', inset: 0, background: '#fbf9fd', border: '4px dashed #cdbbdc'}} />} /><Alt t={t} /><Imlec {...yol(t, [[N + 0.9, 860, 1440], [N + 1.35, kare(4).x, kare(4).y], [N + 1.6, kare(4).x, kare(4).y], [N + 1.95, kare(2).x, kare(2).y], [N + 2.15, kare(2).x, kare(2).y], [N + 2.55, kare(6).x, kare(6).y], [N + 3.2, kare(6, 20, 14).x, kare(6, 20, 14).y]])} /></Ekran5> : null}
			{shot('yuz2', 'gul') ? <Yuz f={f} expr={{...KIRIK, look: [0, 0.8 - 0.4 * s01(t, 8.6)]}} talk={kt} blink={goz(t, 7.5, 8.95)} pose={{...TABAN, lean: 2, shrug: -2 * s01(t, 7.4), head: {pitch: 6, roll: -3}}} push={1.08 + 0.05 * range(t, 7.3, 9.3)} saat={21.6} /> : null}
			{shot('gul', 'corap') ? (
				<Ekran5 f={f} hak={2} kam={0.5} z={(U < 1.5 ? 1.02 : U < 3.6 ? 1.13 : 1.04) + 0.006 * U} origin="540px 960px">
					<Baslik no="Soru 5" satir={['Kameraya doğal bir', 'şekilde gülümseyin.']} />
					<Kamera f={f} cerceve={U > 5.35 || (U > 2.45 && U < 3.6) ? '#ff5a4d' : '#fff'} yazi={U > 5.35 ? 'Bunu misafire yapıyorsunuz.' : U > 2.45 && U < 4.1 ? 'Daha doğal.' : undefined}>
						<KamOda f={f} saat={21.7} /><Sandalye5 />
						<Layer><Kisi c={KEREM_EV} pose={{...TABAN, lean: 4 * s01(U, 1.5) - 3 * s01(U, 3.6), head: {pitch: -3 * s01(U, 1.5) + 5 * s01(U, 3.65) - 4 * s01(U, 5.4), roll: 9 * s01(U, 3.65, 0.35) - 9 * s01(U, 5.5, 0.35)}}} expr={gulus} talk={U >= 1.55 && U < 3.3 ? 0.62 * s01(U, 1.55, 0.2) : 0} blink={goz(U, 1.4, 3.35, 5.7, 6.2)} x={540} y={640 - 95 * s01(U, 3.55, 0.45) + 2 * Math.sin(f / 20)} s={3.2 + 1.5 * s01(U, 3.55, 0.45)} /></Layer>
					</Kamera>
				</Ekran5>
			) : null}
			{shot('corap', 'masa') ? (
				<Ekran5 f={f} hak={2} kam={0.5} z={C < 2.1 ? 1.02 : C < 4.05 ? 1.1 + 0.12 * easeInOut(range(C, 2.1, 4.05)) : 1.04 + 0.03 * range(C, 4.05, 6.2)} origin="540px 960px">
					<Baslik no="Soru 6" satir={['Bir çorabın eşini', 'gösterin. 30 saniye.']} />
					<Kamera f={f} sure={sure}>
						<KamOda f={f} saat={21.75} />
						<Sandalye5 rot={C > 2 ? Math.sin((C - 2) * 5) * 7 * Math.exp(-(C - 2) * 0.9) : 0} en={C > 1.9 ? 0.82 + 0.18 * Math.abs(Math.cos((C - 1.9) * 3.2 * Math.exp(-(C - 1.9) * 0.7))) : 1} />
						{C < 2.05 ? <Layer><Kisi c={KEREM_EV} pose={{...TABAN, lean: 14 * git, bend: 8 * git, head: {pitch: 4 - 4 * s01(C, 1.2), yaw: 38 * s01(C, 1.25, 0.25)}}} view={50 * git} expr={{...EXPRESSIONS[0], eyeOpen: 0.85 + 0.45 * s01(C, 0.85, 0.15), look: [2 * s01(C, 1.2, 0.15), 0.5 - 0.5 * s01(C, 1.2, 0.15)], brows: [-5 * s01(C, 0.85), -5 * s01(C, 0.85), 1, 0]}} x={540 + 1000 * git} y={640 - 110 * Math.sin(git * Math.PI * 0.6)} s={3.2} /></Layer> : null}
						{C > 4.05 ? <Layer><Kisi c={KEREM_EV} pose={{...KUCAK, lean: -3 + 8 * (1 - gel), head: {pitch: 2, yaw: -20 * (1 - gel)}}} view={-34 * (1 - gel)} expr={{...EXPRESSIONS[0], eyeOpen: 1.25, look: [0, 0.4], brows: [-5, -5, 1, -2]}} talk={0.26 + 0.16 * Math.sin(C * 9)} x={540 + 1000 * (1 - gel)} y={640 - 18 * Math.abs(Math.sin(C * 9)) * (1 - 0.6 * gel)} s={3.2}>
							<g>{SOCKS.map((c, i) => <Sock key={i} c={c} k={i} x={-78 + (i % 5) * 34 + (i > 9 ? 16 : 0)} y={252 - Math.floor(i / 5) * 34 - (i % 2) * 6} s={0.62} rot={[-70, 40, 100, -35, 62, 118, -98][i % 7]} peg={false} />)}</g><Takili n={3} />
						</Kisi></Layer> : null}
					</Kamera>
				</Ekran5>
			) : null}
			{shot('masa', 'baba1') ? <AbsoluteFill style={{transform: `scale(${1.02 + 0.05 * range(M, 0, 3)})`, transformOrigin: '540px 900px'}}><MasaTepe u={M} sure={Math.max(0, 5 - Math.floor(M * 2.4))} /></AbsoluteFill> : null}
			{shot('baba1', 'kerem') ? <AnneDoor start={B5S3.baba1} c={BABA} who="baba" lines={L} pose={B_TUT} expr={() => MERAK} push={0.05} /> : null}
			{shot('kerem', 'baba2') ? <Yuz f={f} expr={{...YORGUN, look: [1.7 * (1 - s01(t, 29.75, 0.15)), 0]}} talk={kt} blink={goz(t, 27.8, 29.7)} pose={{...IKI, head: {pitch: 2, yaw: 24, roll: -2}}} s={3.25} push={1 + 0.03 * range(t, 27.6, 30.1)} saat={22.2}><Takili n={3} /><EldeCorap x={-85} y={206} i={4} rot={4} /><EldeCorap x={85} y={206} i={8} rot={-4} /></Yuz> : null}
			{f >= B5S3.baba2 ? <AnneDoor start={B5S3.baba2} c={BABA} who="baba" lines={L} pose={{...lerpPose(B_TUT, B_YUDUM, yud), view: 8}} expr={() => (yud > 0.5 ? YUDUM : B2 < 2.2 ? DUSUN : {...MERAK, brows: [0, 0, 0.3, 0.5]})} exit={easeInOut(range(B2, 3.35, 4.5))} /> : null}
			<Grade vignette={0.35} />
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B5S3)} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

// Ev Genci Kerem · Bölüm 5 · Sahne 2 "Kolay sorular".
// 2.1 trafik ışığı: ışığı seçer, direğin taştığı karede durur · 2.2 "Direği de sayılıyor mu?" · 2.3 seçer: yanlış; bırakır: yanlış · 2.4 bakakalır
// 2.5 yamuk yazı · 2.6 "Bu ğ mi, dokuz mu?" · 2.7 laptopu ters çevirir (önden) · 2.8 ekran baş aşağı · 2.9 yazar: yanlış
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Alt, Baslik, Ekran5, fr, goz, Imlec, K, kare, Kareler, MasaOn, s01, TABAN, TrafikKare, Yazi, yol, Yuz} from './b5common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeInOut, range} from './props';
import {DEADPAN} from './Sahne2';

export const B5S2_LINES: Line[] = [
	K(3.84, 5.0, 3.6, 'Direği de sayılıyor mu?'),
	K(5.95, 7.72, 13.1, 'Bu ğ mi, dokuz mu?'),
];
const L = B5S2_LINES;
export const B5S2 = {isik: 0, yuz1: fr(3.4), sec: fr(5.2), yuz2: fr(9.3), yazi: fr(10.6), yuz3: fr(12.8), ters: fr(15.2), bas: fr(17.2), gir: fr(18.9), son: fr(21.4)};
export const B5SAHNE2_FRAMES = B5S2.son;
const at = (k: keyof typeof B5S2) => B5S2[k] / 30;

const CIDDI: Expression = {name: 'İnce hesap', eyeOpen: 0.7, look: [0, 0.6], brows: [2.4, -2.5, -0.2, 2], mouth: 'neutral'};
const KISIK: Expression = {name: 'Kısık göz', eyeOpen: 0.5, look: [0, 0.5], brows: [3, 3, -0.6, 2], mouth: 'side'};
const KAL: Expression = {...DEADPAN, name: 'Bakakaldı', eyeOpen: 1.12, look: [0, 0.5], brows: [-3, -3, 0.5, 0]};

export const B5Sahne2: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S2, b: keyof typeof B5S2) => f >= B5S2[a] && f < B5S2[b];
	const kt = talkAt(L, 'kerem', f);
	const k4 = kare(4, 20, 10);
	const k5 = kare(5, -110, 20);
	const k8 = kare(8, -100, -20);
	const im1 = yol(t, [[0.3, 760, 1430], [0.95, k4.x, k4.y], [1.4, k4.x, k4.y], [2.1, k5.x, k5.y], [2.5, k5.x, k5.y], [2.85, k5.x + 26, k5.y + 14], [3.2, k5.x, k5.y]]);
	const T = at('sec');
	const im2 = yol(t, [[T, k5.x, k5.y], [T + 0.3, k5.x, k5.y], [T + 0.65, k8.x, k8.y], [T + 0.85, k8.x, k8.y], [T + 1.15, 860, 1446], [T + 1.95, 860, 1446], [T + 2.25, k8.x, k8.y], [T + 2.4, k8.x, k8.y], [T + 2.65, k5.x, k5.y], [T + 2.8, k5.x, k5.y], [T + 3.1, 860, 1446]]);
	const bas = (...a: number[]) => { const x = a.find((b) => t >= b && t < b + 0.35); return x === undefined ? 0 : range(t, x, x + 0.35); };
	const pick = (i: number) => {
		if (i === 4) return s01(t, 0.98, 0.12);
		if (i === 5) return s01(t, T + 0.15, 0.12) * (1 - s01(t, T + 2.7, 0.12));
		if (i === 8) return s01(t, T + 0.72, 0.12) * (1 - s01(t, T + 2.3, 0.12));
		return 0;
	};
	const y1 = range(t, T + 1.25, T + 1.7) * (t < T + 2.3 ? 1 : 0);
	const y2 = range(t, T + 3.2, T + 3.65);
	// 2.7 laptop döner
	const B = at('ters');
	const don = easeInOut(range(t, B + 0.45, B + 1.15));
	const TUT: Pose = {...TABAN, lean: 3, head: {pitch: 7}, r: {h: [0.12, 0.3, 0.6], pole: [1, 0.5, -0.2], hand: 'fist'}, l: {h: [0.12, 0.3, 0.6], pole: [1, 0.5, -0.2], hand: 'fist'}};
	const G = at('gir');
	const txt = 'Sığ9mz'.slice(0, Math.floor(range(t, G + 0.1, G + 0.95) * 6));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('isik', 'yuz1') ? (
				<Ekran5 f={f} hak={5} z={1 + 0.55 * easeInOut(range(t, 1.7, 2.7))} origin="800px 1010px">
					<Baslik no="Soru 1" satir={['Trafik ışığı olan', 'kareleri seçin.']} /><Kareler ic={(i) => <TrafikKare i={i} />} sec={pick} /><Alt t={t} />
					<Imlec {...im1} bas={bas(0.96)} />
				</Ekran5>
			) : null}
			{shot('yuz1', 'sec') ? <Yuz f={f} expr={CIDDI} talk={kt} blink={goz(t, 5.0)} pose={{...TABAN, lean: 6 * s01(t, 3.4, 0.6), head: {pitch: 3, roll: 3}}} push={1.04 + 0.16 * easeInOut(range(t, 3.4, 5.2))} saat={19.7} /> : null}
			{shot('sec', 'yuz2') ? (
				<Ekran5 f={f} hak={t < T + 1.3 ? 5 : t < T + 3.25 ? 4 : 3} z={1.02}>
					<Baslik no="Soru 1" satir={['Trafik ışığı olan', 'kareleri seçin.']} /><Kareler ic={(i) => <TrafikKare i={i} />} sec={pick} sonuc={{tip: 'yanlis', k: Math.max(y1, y2)}} />
					<Alt t={t} sonuc={{tip: 'yanlis', k: Math.max(y1, y2), yazi: y2 > 0 ? 'Bu da yanlış.' : 'Yanlış.'}} bas={bas(T + 1.18, T + 3.13) > 0 ? 1 : 0} />
					<Imlec {...im2} bas={bas(T + 0.13, T + 0.7, T + 1.18, T + 2.28, T + 2.68, T + 3.13)} />
				</Ekran5>
			) : null}
			{shot('yuz2', 'yazi') ? <Yuz f={f} expr={{...KAL, look: [0, 0.5]}} blink={goz(t, 9.75, 10.05)} push={1.12 + 0.03 * range(t, 9.3, 10.6)} saat={19.8} /> : null}
			{shot('yazi', 'yuz3') ? <Ekran5 f={f} hak={3} z={1 + 0.14 * easeInOut(range(t, 11.2, 12.8))} origin="540px 800px"><Baslik no="Soru 2" satir={['Gördüğünüz yazıyı', 'girin.']} /><Yazi f={f} /><Alt t={t} /></Ekran5> : null}
			{shot('yuz3', 'ters') ? <Yuz f={f} expr={{...KISIK, eyeOpen: 0.62 - 0.16 * s01(t, 13.6)}} talk={kt} pose={{...TABAN, lean: 5, head: {pitch: 2, roll: 16 * s01(t, 13.0, 0.5) - 30 * s01(t, 14.05, 0.5)}}} blink={goz(t, 14.95)} push={1.08} saat={19.9} /> : null}
			{shot('ters', 'bas') ? <MasaOn f={f} pose={{...lerpPose({...TABAN, head: {pitch: 7}}, TUT, s01(t, B, 0.35)), head: {pitch: 7, roll: -14 + 26 * don}}} expr={KISIK} ly={-125 * s01(t, B + 0.2, 0.3)} lrot={180 * don} saat={19.9} push={1.04} blink={goz(t, B + 1.4)} on={<Tutan k={s01(t, B + 0.1, 0.2)} ly={-125 * s01(t, B + 0.2, 0.3)} don={don} />} /> : null}
			{shot('bas', 'gir') ? <Ekran5 f={f} hak={3} rot={180 - 7 * (1 - s01(t, at('bas'), 0.5))} z={1.05}><Baslik no="Soru 2" satir={['Gördüğünüz yazıyı', 'girin.']} /><Yazi f={f} /><Alt t={t} /></Ekran5> : null}
			{shot('gir', 'son') ? <Ekran5 f={f} hak={t < G + 1.3 ? 3 : 2} z={1.02}><Baslik no="Soru 2" satir={['Gördüğünüz yazıyı', 'girin.']} /><Yazi f={f} girilen={txt} /><Alt t={t} bas={t > G + 1.1 && t < G + 1.25 ? 1 : 0} sonuc={{tip: 'yanlis', k: range(t, G + 1.3, G + 1.7)}} /><Imlec {...yol(t, [[G + 0.6, 700, 1300], [G + 1.1, 860, 1446]])} bas={bas(G + 1.12)} /></Ekran5> : null}
			<Grade vignette={0.35} />
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B5S2)} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};
/** Laptopu iki yanından tutan parmaklar: dönerken ellerin yeri değişmez, laptop avuçta döner */
const Tutan: React.FC<{k: number; ly: number; don: number}> = ({k, ly, don}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		{[-1, 1].map((s) => {
			const rx = s * (252 - 90 * Math.sin(don * Math.PI));
			return <g key={s} opacity={k > 0.5 ? 1 : 0} transform={`translate(${540 + rx} ${1211 + ly}) scale(${s} 1)`}>{[-33, -11, 11, 33].map((o) => <rect key={o} x={-44} y={o - 11} width={64} height={22} rx={11} fill="#e0a27c" stroke="#b97a58" strokeWidth={2.5} />)}</g>;
		})}
	</svg>
);

// Ev Genci Kerem · Bölüm 5 · Sahne 4 "Yardımcı olmamı ister misin?"
// 4.1 kalan hak 1 · 4.2 kapağa uzanır, ışık mora döner · 4.3 sızma: imleç kendi kendine, kırmızı ışık, Ajan 3 · 4.4–4.7 inatlaşma · 4.8 kollar kavuşur
// 4.9 son soru: hayattan dokuz kare · 4.10 "Bunu ben de bilmiyorum." · 4.11 yana çekilir, laptopu iter: "Buyur." · 4.12 "Muhteşemsiniz!" · 4.13 kameraya
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {A3, Alt, Balon, Baslik, Duvar, Ekran5, fr, goz, Hayat, Imlec, K, kare, Kareler, MasaOn, s01, TABAN, Takili, yol, Yuz} from './b5common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeInOut, range, smooth01} from './props';
import {DEADPAN} from './Sahne2';

export const B5S4_LINES: Line[] = [
	{...A3(0.05, 1.74, 6.7, 'Yardımcı olmamı ister misin?'), noSub: true},
	K(12.88, 13.76, 9.5, 'Sen robotsun.'),
	{...A3(2.92, 4.32, 11.05, 'Harika bir tespit!'), noSub: true},
	K(14.54, 16.6, 13.2, 'Bu test robot olmadığımı kanıtlamak için.'),
	{...A3(5.1, 6.66, 15.9, 'Biliyorum. Çok kolay.'), noSub: true},
	K(17.34, 18.08, 18.45, 'Kendim yaparım.'),
	K(18.88, 19.88, 27.0, 'Bunu ben de bilmiyorum.'),
	K(20.62, 21.12, 33.4, 'Buyur.'),
	{...A3(7.45, 8.75, 34.95, 'Muhteşemsiniz!'), noSub: true},
];
const L = B5S4_LINES;
export const B5S4 = {hak: 0, pes: fr(1.7), siz: fr(4.7), y1: fr(9.1), a2: fr(10.75), y2: fr(12.9), a3: fr(15.6), y3: fr(17.9), soru: fr(20.1), y4: fr(25.8), it: fr(29.4), a5: fr(34.6), kam: fr(36.7), son: fr(38.6)};
export const B5SAHNE4_FRAMES = B5S4.son;
const at = (k: keyof typeof B5S4) => B5S4[k] / 30;

const BITKIN: Expression = {name: 'Bitkin', eyeOpen: 0.5, look: [0, 0.9], brows: [2, 2, 0, -2.5], mouth: 'neutral'};
const SUPHE: Expression = {name: 'Şüpheli', eyeOpen: 0.7, look: [0, 0.5], brows: [2.5, -3.5, 0, 1.5], mouth: 'side'};
const SABIR: Expression = {name: 'Sabır', eyeOpen: 0.82, look: [0, 0.5], brows: [2.5, 2.5, -0.6, 2.8], mouth: 'neutral'};
const INAT: Expression = {name: 'İnat', eyeOpen: 0.62, look: [0, 0.6], brows: [3, 3, -0.8, 3], mouth: 'side'};
const SONUK: Expression = {name: 'Söner', eyeOpen: 0.78, look: [0, 0.8], brows: [0, 0, 0.3, -4.2], mouth: 'neutral'};
const KAVUS: Pose = {...TABAN, id: 'k-kavus', name: 'Kollar kavuşuk', lean: -2, head: {pitch: 1, roll: 0}, r: {h: [-0.52, 0.44, 0.42], pole: [1, 0.7, 0], hand: 'relaxed', dir: [-1, -0.25, 0.1]}, l: {h: [-0.52, 0.53, 0.34], pole: [1, 0.8, 0], hand: 'relaxed', dir: [-1, -0.1, 0.1]}};
const UZAN: Pose = {...TABAN, id: 'k-uzan', name: 'Kapağa uzanır', lean: 6, head: {pitch: 10}, l: {h: [-0.2, 0.28, 0.72], pole: [1, 0.6, -0.2], hand: 'relaxed'}};

/** Arkadaki soru ekranı + Ajan 3 balonu */
const Sizinti: React.FC<{f: number; kam?: number; sars?: number; z?: number; children: React.ReactNode}> = ({f, kam = 1, sars = 0, z = 1.02, children}) => (
	<Ekran5 f={f} hak={1} kam={kam} sars={sars} z={z} origin="540px 860px">
		<Baslik no="Uyarı" satir={['Son hakkınız.', 'İyi düşünün.']} /><Kareler ic={(i) => <Duvar i={i} />} /><Alt t={f / 30} />
		{children}
	</Ekran5>
);

export const B5Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S4, b: keyof typeof B5S4) => f >= B5S4[a] && f < B5S4[b];
	const kt = talkAt(L, 'kerem', f);
	const P = t - at('pes');
	const titre = P > 1.85 ? Math.exp(-(P - 1.85) * 2.2) : 0;
	const uz = s01(P, 0.95, 0.45) * (1 - s01(P, 1.95, 0.18));
	const Z = t - at('siz');
	const Q = t - at('soru');
	const I = t - at('it');
	const cek = easeInOut(range(I, 1.35, 2.35));
	const it = easeInOut(range(I, 3.0, 3.75));
	const lx = 200 * it;
	const kx = -215 * cek;
	const elx = (290 + lx - 540 - kx) / 2.3;
	const ITER: Pose = {...TABAN, lean: 4 + 3 * it, head: {pitch: 6, yaw: 12 * s01(I, 2.6)}, l: {h: [(elx - 81) / 214 - 0.04, 0.5, 0.62], pole: [1, 0.6, -0.2], hand: 'open', dir: [-0.5, -0.8, 0.3]}};
	const n = (i: number, d = 0.9) => range(t, L[i].at - 0.05, L[i].at + d);
	const im = yol(Z, [[0.2, 850, 1440], [0.7, 850, 1440], [0.95, 640, 1180], [1.15, 300, 1250], [1.4, 260, 700], [1.6, 800, 640], [1.85, 700, 1130], [2.2, 760, 1160]]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('hak', 'pes') ? <Ekran5 f={f} hak={1} kam={0.5} z={1.02 + 0.05 * range(t, 0, 1.7)}><Baslik no="Soru 6" satir={['Bir çorabın eşini', 'gösterin. 30 saniye.']} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fontFamily="Inter, sans-serif"><g transform={`translate(${540 + Math.sin(t * 50) * 16 * (1 - range(t, 0, 0.4))} 960)`}><circle cy={-190} r={120} fill="#d8382c" /><path d="M-48 -238 L48 -142 M48 -238 L-48 -142" stroke="#fff" strokeWidth={30} strokeLinecap="round" /><text textAnchor="middle" y={60} fontSize={120} fontWeight={900} fill="#d8382c">Yanlış.</text><text textAnchor="middle" y={180} fontSize={72} fontWeight={800} fill="#241b2b" opacity={s01(t, 0.5, 0.15)}>Kalan hak: 1</text></g></svg></Ekran5> : null}
			{shot('pes', 'siz') ? <MasaOn f={f} corap={14} takili={3} saat={23.4} titre={titre} ajan={P > 1.85 ? 1 : 0} isik={P > 1.85 ? 0.6 + 0.4 * Math.abs(Math.sin(P * 22)) : 0.8} kapak={1 - 0.34 * uz} parmak={uz > 0.82 ? [120] : []} pose={{...lerpPose({...TABAN, lean: 5, shrug: -3, head: {pitch: 11, roll: -5}}, UZAN, uz), ...(P > 1.95 ? {lean: -5 * s01(P, 1.95, 0.2), head: {pitch: 2}} : {})}} expr={P > 1.95 ? {...EXPRESSIONS[0], eyeOpen: 1.3, look: [0, 1], brows: [-6, -6, 1.5, -1]} : BITKIN} blink={goz(P, 0.5, 0.95)} push={1.02 + 0.06 * range(P, 0, 3)} /> : null}
			{shot('siz', 'y1') ? (
				<Sizinti f={f} kam={Z > 1.0 ? 1 : 0} sars={(1 - s01(Z, 0.5, 0.3)) + 0.7 * s01(Z, 0.9, 0.05) * (1 - s01(Z, 1.0, 0.25))} z={1.02 + 0.05 * range(Z, 1, 4.4)}>
					{Z > 1.55 ? <Balon f={f} k={range(Z, 1.55, 1.8)} satir={['Yardımcı olmamı', 'ister misin?']} n={n(0, 1.35)} goz={Z > 3.95 && Z < 4.15 ? 1 : 0} /> : null}
					<Imlec {...im} rob={s01(Z, 0.7, 0.2)} bas={range(Z, 1.62, 1.95)} />
				</Sizinti>
			) : null}
			{shot('y1', 'a2') ? <Yuz f={f} expr={SUPHE} talk={kt} ajan={1} kirmizi={1} blink={goz(t, 9.3)} pose={{...TABAN, lean: 5 * s01(t, 9.1, 0.4), head: {pitch: 3, roll: -5}}} push={1.06 + 0.06 * range(t, 9.1, 10.7)} saat={23.5}><Takili n={3} /></Yuz> : null}
			{shot('a2', 'y2') ? <Sizinti f={f}><Balon f={f} k={range(t, 10.8, 11.0)} satir={['Harika bir', 'tespit!']} n={n(2)} boy={84} /><Imlec x={760} y={1190 + 10 * Math.sin(t * 5)} rob={1} /></Sizinti> : null}
			{shot('y2', 'a3') ? <Yuz f={f} expr={SABIR} talk={kt} ajan={1} kirmizi={1} blink={goz(t, 14.6)} pose={{...TABAN, head: {pitch: 4 - 5 * s01(t, 13.9), yaw: 5 * Math.sin((t - 12.9) * 4) * s01(t, 13.2)}}} push={1.05 + 0.05 * range(t, 12.9, 15.6)} saat={23.5}><Takili n={3} /></Yuz> : null}
			{shot('a3', 'y3') ? <Sizinti f={f}><Balon f={f} k={range(t, 15.65, 15.85)} satir={['Biliyorum.', 'Çok kolay.']} n={n(4, 1.3)} boy={84} goz={t > 17.3 && t < 17.55 ? 1 : 0} /><Imlec x={760} y={1190 + 10 * Math.sin(t * 5)} rob={1} /></Sizinti> : null}
			{shot('y3', 'soru') ? <Yuz f={f} s={3.05} y={540} pose={lerpPose(TABAN, KAVUS, s01(t, 17.95, 0.4))} expr={INAT} talk={kt} ajan={1} kirmizi={1} blink={goz(t, 18.2)} push={1.04 + 0.04 * range(t, 17.9, 20.1)} saat={23.55}><Takili n={3} /></Yuz> : null}
			{shot('soru', 'y4') ? (
				<Ekran5 f={f} hak={1} kam={1} z={1.02 + 0.1 * easeInOut(range(Q, 1.6, 5.4))} origin="540px 960px">
					<Baslik no="Son soru" satir={['En son ne zaman', 'mutluydunuz?']} /><Kareler ic={(i) => <Hayat i={i} />} gel={(i) => smooth01(range(Q, 0.25 + i * 0.07, 0.5 + i * 0.07))} /><Alt t={t} />
					<Imlec {...yol(Q, [[1.9, 860, 1440], [2.9, kare(4, 20, 40).x, kare(4, 20, 40).y], [3.8, kare(4, 20, 40).x, kare(4, 20, 40).y], [5.0, 700, 1440]])} />
				</Ekran5>
			) : null}
			{shot('y4', 'it') ? <Yuz f={f} expr={{...SONUK, look: [0.9 * Math.sin((t - 25.8) * 1.6) * (1 - s01(t, 26.5)), 0.9 - 0.2 * s01(t, 28.2)]}} talk={kt} blink={goz(t, 26.45, 28.6)} pose={{...TABAN, shrug: -2, head: {pitch: 5 + 3 * s01(t, 28.1, 0.6), roll: -2}}} push={1.04 + 0.1 * easeInOut(range(t, 25.8, 29.4))} glow={0.3} saat={23.6}><Takili n={3} /></Yuz> : null}
			{shot('it', 'a5') ? <MasaOn f={f} corap={14} takili={3} saat={23.6} kx={kx} lx={lx} isik={1} ajan={it > 0.5 ? 1 : 0} pose={lerpPose({...TABAN, shrug: -2, head: {pitch: 8}}, ITER, s01(I, 2.5, 0.4))} expr={{...SONUK, look: [1.2 * s01(I, 2.5), 0.8]}} talk={kt} blink={goz(I, 0.8, 2.3, 4.7)} push={1.02 + 0.04 * range(I, 0, 5)} yan={I > 2.82 ? -1 : 0} /> : null}
			{shot('a5', 'kam') ? <Ekran5 f={f} hak={1} kam={1} z={1.02}><Baslik no="Son soru" satir={['En son ne zaman', 'mutluydunuz?']} /><Kareler ic={(i) => <Hayat i={i} />} /><Alt t={t} /><Balon f={f} k={range(t, 34.65, 34.85)} satir={['Muhteşemsiniz!']} n={n(8, 0.8)} boy={92} /><Imlec x={760 + 60 * Math.sin(t * 7)} y={1150 + 40 * Math.cos(t * 7)} rob={1} /></Ekran5> : null}
			{f >= B5S4.kam ? <Yuz f={f} expr={{...DEADPAN, eyeOpen: 0.7, look: [1.6 * (1 - s01(t, 36.95)), 0.5 * (1 - s01(t, 36.95))]}} ajan={0.7} pose={{...TABAN, head: {pitch: 2, yaw: 16 * (1 - s01(t, 36.9, 0.35))}}} toCam={s01(t, 36.95)} blink={goz(t, 36.9, 38.1)} push={1.04 + 0.08 * range(t, 36.7, 38.6)} saat={23.6}><Takili n={3} /></Yuz> : null}
			<Grade vignette={0.35} />
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B5S4)} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

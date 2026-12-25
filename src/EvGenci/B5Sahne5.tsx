// Ev Genci Kerem · Bölüm 5 · Sahne 5 "İnsansınız".
// 5.1 imleç tek hamlede seçer · 5.2 fotoğraf büyür: "Tebrikler. İnsansınız." · 5.3 doğal gülümseme, sonra donar: "Bunu kim çekti?" · 5.4 "Takip ediyorum. :)"
// 5.5 Anne içeriden · 5.6 "Robotla anne." "İyi. Selam söyle." · 5.7 "Ajan 3 engellensin mi?" · 5.8 laptop kapanır: "Yarın bakarım."
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {A3, Alt, Balon, Baslik, Ekran5, EngelSoru, Foto, fr, goz, Hayat, Imlec, K, kare, Kareler, MasaOn, MutluAn, s01, TABAN, TakipKart, Takili, yol, Yuz} from './b5common';
import {DialogAudio, Line, Subtitle, talkAt} from './dialog';
import {easeInOut, range} from './props';

export const B5S5_LINES: Line[] = [
	K(21.8, 22.7, 8.35, 'Bunu kim çekti?'),
	{...A3(9.38, 10.44, 10.15, 'Takip ediyorum.'), noSub: true},
	{who: 'anne', ep: 5, from: 0.04, to: 2.04, at: 12.55, text: 'Kerem! Kiminle konuşuyorsun?', ds: true, gain: 0.6},
	K(23.42, 24.3, 15.15, 'Robotla anne.'),
	{who: 'anne', ep: 5, from: 3.24, to: 4.88, at: 16.35, text: 'İyi. Selam söyle.', ds: true, gain: 0.6},
	K(25.14, 25.84, 26.0, 'Yarın bakarım.'),
];
const L = B5S5_LINES;
export const B5S5 = {sec: 0, yuz: fr(4.9), takip: fr(9.65), anne: fr(12.1), cevap: fr(14.85), engel: fr(18.5), kapat: fr(22.9), son: fr(27.5)};
export const B5SAHNE5_FRAMES = B5S5.son;
const at = (k: keyof typeof B5S5) => B5S5[k] / 30;

const DALGIN: Expression = {name: 'Yaklaşır', eyeOpen: 0.95, look: [0, 0.5], brows: [-3, -3, 1, -2], mouth: 'neutral'};
const DOGAL: Expression = {name: 'Doğal gülümseme', eyeOpen: 0.74, look: [0, 0.4], brows: [-2, -2, 0.8, -1], mouth: 'smile'};
const DONUK: Expression = {name: 'Donar', eyeOpen: 1.2, look: [0, 0.4], brows: [-5.5, -3, 1, -1.5], mouth: 'neutral'};
const KAPIYA: Expression = {...EXPRESSIONS[0], name: 'Kapıya', eyeOpen: 1.12, look: [1.8, 0], brows: [-3, -3, 1, -0.5]};
const YORGUN: Expression = {name: 'Yorgun', eyeOpen: 0.62, look: [0, 0.8], brows: [1, 1, 0, -2], mouth: 'neutral'};
const KAPA: Pose = {...TABAN, id: 'k-kapa', name: 'Kapağı indirir', lean: 5, head: {pitch: 9}, r: {h: [-0.2, 0.3, 0.72], pole: [1, 0.6, -0.2], hand: 'relaxed'}, l: {h: [-0.2, 0.3, 0.72], pole: [1, 0.6, -0.2], hand: 'relaxed'}};

export const B5Sahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S5, b: keyof typeof B5S5) => f >= B5S5[a] && f < B5S5[b];
	const kt = talkAt(L, 'kerem', f);
	const k7 = kare(7);
	const buyu = easeInOut(range(t, 1.35, 2.0));
	const boy = 280 + (856 - 280) * buyu;
	const fx = 400 + (112 - 400) * buyu;
	const fy = 1112 + (536 - 1112) * buyu;
	const A = t - at('takip');
	const E = t - at('engel');
	const C = t - at('kapat');
	const kap = easeInOut(range(C, 1.0, 2.7));
	const kapak = 1 - kap;
	const kapaPose: Pose = {...KAPA, r: {...KAPA.r, h: [-0.2, 0.3 + 0.44 * kap, 0.72]}, l: {...KAPA.l, h: [-0.2, 0.3 + 0.44 * kap, 0.72]}};
	const tut = s01(C, 0.55, 0.35) * (1 - s01(C, 2.85, 0.3));
	const foto = (
		<div style={{position: 'absolute', left: fx, top: fy, width: boy, height: boy, borderRadius: 18 * buyu, overflow: 'hidden', boxShadow: buyu > 0 ? '0 14px 50px rgba(20,8,30,.45)' : undefined}}>
			<Foto y={560} boy={boy}><MutluAn blur={0} /></Foto>
		</div>
	);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('sec', 'yuz') ? (
				<Ekran5 f={f} kam={1} z={1.02 + 0.04 * range(t, 2, 4.9)}>
					<Baslik no="Son soru" satir={['En son ne zaman', 'mutluydunuz?']} /><Kareler ic={(i) => <Hayat i={i} />} sec={(i) => (i === 7 ? s01(t, 0.72, 0.1) : 0)} sonuc={{tip: 'dogru', k: range(t, 0.95, 1.2)}} /><Alt t={t} sonuc={{tip: 'dogru', k: range(t, 0.95, 1.2)}} />
					{t > 1.35 ? foto : null}
					{t > 2.1 ? (
						<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}} fontFamily={SANS}>
							<g transform={`translate(540 1330) scale(${0.8 + 0.2 * s01(t, 2.1, 0.2)}) translate(-540 -1330)`} opacity={s01(t, 2.1, 0.15)}>
								<rect x={96} y={1226} width={888} height={236} rx={32} fill="#2b9a4b" stroke="#fff" strokeWidth={7} /><circle cx={204} cy={1344} r={62} fill="#fff" /><path d="M174 1346 L196 1370 L238 1318" stroke="#2b9a4b" strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />
								<text x={300} y={1326} fontSize={62} fontWeight={800} fill="#fff">Tebrikler.</text><text x={300} y={1414} fontSize={84} fontWeight={900} fill="#fff" opacity={s01(t, 2.75, 0.15)}>İnsansınız.</text>
							</g>
						</svg>
					) : null}
					{t < 1.6 ? <Imlec {...yol(t, [[0.35, 760, 1430], [0.66, k7.x, k7.y]])} rob={1} bas={range(t, 0.7, 1.05)} /> : null}
				</Ekran5>
			) : null}
			{shot('yuz', 'takip') ? <Yuz f={f} expr={t < 5.7 ? DALGIN : t < 7.55 ? DOGAL : DONUK} talk={kt} glow={0.3} ajan={0.5 * s01(t, 7.6)} blink={goz(t, 5.3, 6.6)} pose={{...TABAN, lean: 7 * s01(t, 5.0, 0.8) - 5 * s01(t, 7.9, 0.4), head: {pitch: 3, roll: 4 * s01(t, 5.7, 0.5) - 4 * s01(t, 7.9, 0.3)}}} push={1.04 + 0.12 * easeInOut(range(t, 4.9, 7.5))} saat={23.7}><Takili n={3} /></Yuz> : null}
			{shot('takip', 'anne') ? (
				<Ekran5 f={f} kam={1} z={1.02 + 0.05 * range(A, 0, 2.4)}>
					<Baslik no="Doğrulama tamam" satir={['İnsansınız.']} boy={72} /><div style={{position: 'absolute', left: 112, top: 536, width: 856, height: 856, borderRadius: 18, overflow: 'hidden'}}><Foto y={560} boy={856}><MutluAn blur={0} /></Foto></div>
					<Balon f={f} k={range(A, 0.1, 0.35)} y={1240} satir={['Takip ediyorum.']} n={range(A, 0.45, 1.35)} boy={80} ek=" :)" ekK={A > 1.75 ? 1 : 0} goz={A > 1.8 && A < 2.05 ? 1 : 0} />
				</Ekran5>
			) : null}
			{shot('anne', 'cevap') ? <Yuz f={f} expr={t < 12.7 ? DONUK : KAPIYA} blink={goz(t, 12.65, 14.4)} ajan={0.4} pose={{...TABAN, lean: 2, head: {pitch: 2, yaw: 30 * s01(t, 12.7, 0.25)}}} push={1.05 + 0.03 * range(t, 12.1, 14.8)} saat={23.7}><Takili n={3} /></Yuz> : null}
			{shot('cevap', 'engel') ? <MasaOn f={f} corap={14} takili={3} saat={23.7} ajan={0} isik={0.9} pose={{...TABAN, head: {pitch: 5, yaw: 28 * (1 - s01(t, 17.5, 0.4))}}} expr={t < 17.55 ? {...KAPIYA, eyeOpen: 0.82, brows: [1, 1, 0, 0]} : {...YORGUN, eyeOpen: 0.8}} talk={kt} blink={goz(t, 15.0, 17.5)} push={1.1 + 0.05 * range(t, 14.8, 18.5)} /> : null}
			{shot('engel', 'kapat') ? <Ekran5 f={f} kam={1} z={1.02 + 0.07 * easeInOut(range(E, 0.5, 4))}><TakipKart f={f} /><EngelSoru f={f} k={range(E, 0.05, 0.25)} ustu={s01(E, 0.95, 0.1)} yaziyor={s01(E, 1.5, 0.2) * (1 - s01(E, 3.2, 0.25))} /><Imlec {...yol(E, [[0.3, 700, 1380], [1.0, 345, 1075], [2.2, 345, 1075], [2.6, 318, 1062], [3.1, 318, 1062], [3.5, 335, 1070]])} /></Ekran5> : null}
			{f >= B5S5.kapat ? <MasaOn f={f} corap={14} takili={3} saat={23.8} kapak={kapak} isik={1 - s01(C, 2.5, 0.2)} pose={lerpPose({...TABAN, head: {pitch: 6}}, kapaPose, C < 2.8 ? s01(C, 0.4, 0.4) : 1 - s01(C, 2.85, 0.5))} expr={{...YORGUN, look: [0, 0.9 - 0.3 * kap]}} parmak={tut > 0.8 ? [-115, 115] : []} talk={kt} blink={goz(C, 0.6, 2.9)} push={1.02 + 0.06 * range(C, 0, 4.6)} /> : null}
			<Grade vignette={0.35} />
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B5S5).filter((x) => x !== B5S5.engel)} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

// Ev Genci Kerem · Bölüm 4 · Sahne 4 "Ekip" (Tayfun'un ofisi).
// geniş: "Şşt. Çalışıyorlar." · "Kim abi?" · koltuk döner: "Ekibim." · ekranları tanıtır · üç ekran · "Peki… proje ne?" · Tayfun donar: "Onu da onlar buluyor."
// Kerem kameraya · Tayfun yaklaşır: "Siz… uyuyor musunuz?" · "Bazen." · "Yazık." · Ajan 3 gerginliği görür · "Gergin misiniz?" "Yoo."
// "Abi… maaş ne kadar?" · yazar · "Harika bir soru!" · kaçış · "Yine gittiler."
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {Person} from './b3common';
import {EMRE} from './b3cast';
import {Ekran, Isik, KAPI, KapiDuvari, KapiFon, KapiIsigi, Kanat, Koltuk, Koridor, MANIC, NERVOUS, Tayfun, TayfunOfis} from './b4common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';

const T = (from: number, to: number, at: number, text: string): Line => ({who: 'tayfun', ep: 4, from, to, at, text});
export const B4S4_LINES: Line[] = [
	T(0.2, 2.0, 1.1, 'Şşt. Çalışıyorlar.'),
	{who: 'kerem', ep: 4, from: 13.54, to: 14.2, at: 3.6, text: 'Kim abi?'},
	T(2.92, 3.6, 6.1, 'Ekibim.'),
	T(4.7, 5.66, 7.4, 'Bu yazıyor.'),
	T(5.7, 6.9, 8.7, 'Bu kontrol ediyor.'),
	T(6.98, 8.52, 10.2, 'Bu da ikisini motive ediyor.'),
	{who: 'kerem', ep: 4, from: 15.26, to: 16.84, at: 15.0, text: 'Peki… proje ne?'},
	T(9.38, 10.98, 19.0, 'Onu da onlar buluyor.'),
	T(11.92, 13.8, 24.0, 'Siz… uyuyor musunuz?'),
	{who: 'emre', ep: 4, from: 26.08, to: 26.74, at: 26.75, text: 'Bazen.'},
	T(14.7, 15.44, 28.3, 'Yazık.'),
	T(16.44, 17.52, 33.6, 'Gergin misiniz?'),
	{who: 'kerem', ep: 4, from: 17.82, to: 18.48, at: 35.4, text: 'Yoo.'},
	{who: 'emre', ep: 4, from: 27.42, to: 28.1, at: 35.42, text: 'Yoo.', noSub: true},
	{who: 'emre', ep: 4, from: 28.9, to: 30.62, at: 37.5, text: 'Abi… maaş ne kadar?'},
	{who: 'kerem', ep: 4, from: 19.54, to: 21.44, at: 44.3, text: 'Abi, bizim ocakta yemek vardı.'},
	{who: 'emre', ep: 4, from: 31.44, to: 33.28, at: 46.5, text: 'Benim de… çoraplar ipte.'},
	T(18.48, 19.6, 51.2, 'Yine gittiler.'),
];
const L = B4S4_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B4S4 = {
	genis: 0, kim: fr(3.25), don: fr(4.65), tanit: fr(7.15), ekranlar: fr(12.05), proje: fr(14.7), donma: fr(16.95), kamera: fr(20.95), yakin: fr(22.75), bazen: fr(26.2),
	yazik: fr(27.75), kirmizi: fr(29.45), gergin: fr(32.2), yoo: fr(35.05), yaz: fr(39.5), soru: fr(41.6), kacis: fr(43.2), yalniz: fr(49.4), son: fr(54.9),
};
export const B4SAHNE4_FRAMES = B4S4.son;
type K = keyof typeof B4S4;
const at = (k: K) => B4S4[k] / 30;
const PING = [12.3, 13.0, 13.7, 30.0, 42.0, 52.9];

const HUSH: Pose = {id: 't-sus', name: 'Elini kaldırır', r: {h: [0.42, -0.42, 0.1], pole: [1, 0.8, -0.3], hand: 'open', dir: [0.1, -1, 0.05]}, l: {h: [-0.25, 0.62, 0.5], pole: [1, 0.6, -0.4], hand: 'relaxed'}};
export const TYPE: Pose = {id: 't-yaz', name: 'Yazar', lean: 5, r: {h: [-0.25, 0.62, 0.5], pole: [1, 0.6, -0.4], hand: 'relaxed'}, l: {h: [-0.25, 0.62, 0.5], pole: [1, 0.6, -0.4], hand: 'relaxed'}};
const LAP: Pose = {id: 't-kucak', name: 'Eller kucakta', r: {h: [-0.18, 0.66, 0.5], pole: [1, 0.6, -0.4], hand: 'relaxed'}, l: {h: [-0.18, 0.66, 0.5], pole: [1, 0.6, -0.4], hand: 'relaxed'}};
const OUT_R: Pose['r'] = {h: [0.62, 0.02, 0.45], pole: [0.8, 1, -0.4], hand: 'open', dir: [0.6, -0.7, 0.4], flip: true};
const G1: Pose = {...LAP, id: 't-1', head: {yaw: -16, roll: -5, pitch: 2}, r: OUT_R};
const G2: Pose = {...LAP, id: 't-2', head: {yaw: 0, roll: 0, pitch: -3}, r: {h: [0.28, -0.5, 0.3], pole: [1, 0.8, -0.3], hand: 'point', dir: [-0.1, -1, 0]}};
const G3: Pose = {...LAP, id: 't-3', head: {yaw: 14, roll: 6, pitch: 3}, l: OUT_R};
const STARE: Expression = {name: 'Dondu', eyeOpen: 1.5, look: [0, 0], brows: [-7, -7, 0, 0], mouth: 'smile'};
const PITY: Expression = {...EXPRESSIONS[0], name: 'Acır', eyeOpen: 0.86, look: [0, 0.4], brows: [0, 0, 0, -5]};

/** ekrana yazılan metin: harf harf */
const Bubble: React.FC<{i: number; lines: string[]; x: number; y: number; w: number; f: number; k: number; size?: number}> = ({i, lines, x, y, w, f, k, size = 34}) => {
	const all = lines.join('').length;
	let left = Math.round(all * k);
	return (
		<g>
			<Ekran i={i} x={x} y={y} w={w} f={f} text=" " big />
			<g transform={`translate(${x} ${y}) scale(${w / 400})`} fontFamily={SANS}>
				{k <= 0 ? [0, 1, 2].map((d) => <circle key={d} cx={176 + d * 24} cy={194 - 6 * Math.max(0, Math.sin(f / 4 - d))} r={7} fill="#0d1a22" opacity={0.75} />) : lines.map((s, n) => { const c = s.slice(0, Math.max(0, left)); left -= s.length; return <text key={n} x={200} y={(lines.length > 1 ? 185 : 206) + n * 36} textAnchor="middle" fontSize={size} fontWeight={800} fill="#0d1a22">{c}</text>; })}
			</g>
		</g>
	);
};
/** Tayfun yakın: arkada bulanık ofis, yüzde ekran ışığı */
const Yakin: React.FC<{f: number; bg?: number; red?: number; children: React.ReactNode; push?: number; y0?: number}> = ({f, bg = 1.5, red = 0, children, push = 1, y0 = 110}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{transform: `scale(${bg}) translateY(${y0}px)`}}><TayfunOfis f={f} blur={5} /></AbsoluteFill>
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 850px', filter: 'drop-shadow(0 0 18px rgba(95,226,232,.6)) brightness(.95)'}}>{children}</AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(70,214,196,.3), transparent 38%, transparent 62%, rgba(197,139,255,.32))'}} />
		{red > 0 ? <AbsoluteFill style={{background: 'radial-gradient(80% 60% at 100% 30%, rgba(255,50,40,.55), transparent)', opacity: red, mixBlendMode: 'screen'}} /> : null}
	</AbsoluteFill>
);
const SOFT_ISIK = 'linear-gradient(90deg, rgba(70,214,196,.55), rgba(120,170,190,.35) 50%, rgba(197,139,255,.6))';
/** Kerem ile Emre kapının önünde */
const Ikili: React.FC<{f: number; ke: Expression; ee: Expression; kh?: Pose['head']; eh?: Pose['head']; kt?: number; et?: number; kb?: number; eb?: number; shrug?: number; red?: number; push?: number}> = ({f, ke, ee, kh, eh, kt = 0, et = 0, kb = 0, eb = 0, shrug = 0.3, red = 0, push = 1}) => {
	const br = Math.sin(f / 17);
	return (
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
			<AbsoluteFill style={{filter: 'brightness(.72)'}}><KapiFon /></AbsoluteFill>
			<AbsoluteFill style={{filter: 'brightness(.93)'}}>
				<Person c={EMRE} pose={{...POSES.ayakta, view: 0, shrug, head: {roll: 5, ...eh}}} expr={ee} talk={et} blink={eb} view={8} shadow={false} x={735} y={660 - br * 3} s={2.9} />
				<Person c={KEREM_DIS} pose={{...POSES.ayakta, view: 0, shrug, head: {roll: -4, ...kh}}} expr={ke} talk={kt} blink={kb} view={-8} shadow={false} x={350} y={630 + br * 3} s={2.9} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: SOFT_ISIK, mixBlendMode: 'soft-light'}} />
			{red > 0 ? <Isik c="rgba(255,60,45,.8)" a={red} at="50% 45%" /> : null}
		</AbsoluteFill>
	);
};
/** geri geri çıkış: ikisi gerçek perspektifle küçülür, eşiği geçince duvarın arkasında kalır, kapı menteşesinden döner */
const Kacis: React.FC<{f: number; t: number; ke: Expression; ee: Expression; look: number; kt: number; et: number; kb: number; eb: number}> = ({f, t, ke, ee, look, kt, et, kb, eb}) => {
	const br = Math.sin(f / 17);
	const S_ESIK = 1.086; // duvar düzleminde kişi ölçeği
	const kisi = (t0: number, d: number) => {
		const u = easeInOut(range(t, t0, t0 + d));
		const z = 1 / 2.9 + (1 / 0.86 - 1 / 2.9) * u;
		return {u, s: 1 / z};
	};
	const K = kisi(45.95, 2.45);
	const E = kisi(46.2, 2.45);
	const adim = (k: {u: number}, o: number): Pose => { const m = smooth01(range(k.u, 0, 0.06)) * (1 - smooth01(range(k.u, 0.95, 1))); return lerpPose({...POSES.ayakta, view: 0}, {...walkCycle(-k.u * 3 + o), view: 0}, m); };
	const kerem = <Person key="k" c={KEREM_DIS} pose={{...adim(K, 0), shrug: 0.4, head: {roll: -4, yaw: 26 * look}}} expr={ke} talk={kt} blink={kb} view={-8} shadow={false} x={540 - 65.5 * K.s} y={KAPI.ufuk - 58.6 * K.s + br * 3 * (1 - K.u)} s={K.s} />;
	const emre = <Person key="e" c={EMRE} pose={{...adim(E, 0.5), shrug: 0.4, head: {roll: 5, yaw: -26 * look}}} expr={ee} talk={et} blink={eb} view={8} shadow={false} x={540 + 67.2 * E.s} y={KAPI.ufuk - 50 * E.s - br * 3 * (1 - E.u)} s={E.s} />;
	const list = [{s: K.s, el: kerem}, {s: E.s, el: emre}].sort((a, b) => a.s - b.s);
	// kapı: hızla kapanır, çerçeveye çarpınca bir kez hafif geri sekip oturur
	const c = range(t, 48.62, 49.05);
	const aci = 100 * (1 - easeIn(c)) + (t > 49.05 ? 3.5 * Math.sin(range(t, 49.05, 49.22) * Math.PI) : 0);
	const blur = 9 * (1 - smooth01(range(t, 46.4, 47.7))); // netlik kişilerle birlikte kapıya kayar
	const fon = blur > 0.2 ? {filter: `blur(${blur}px)`} : undefined;
	const {x0, x1, y0, y1} = KAPI;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: 'brightness(.8)'}}>
				<AbsoluteFill style={{...fon, transform: 'scale(1.03)', transformOrigin: '540px 800px'}}><Koridor /></AbsoluteFill>
				<AbsoluteFill style={{clipPath: `inset(${y0}px ${W - x1}px ${H - y1}px ${x0}px)`}}>{list.filter((p) => p.s < S_ESIK).map((p) => p.el)}</AbsoluteFill>
				<AbsoluteFill style={{...fon, transform: 'scale(1.03)', transformOrigin: '540px 800px'}}><Layer><KapiDuvari /><KapiIsigi k={Math.max(0, Math.min(1, aci / 90))} /><Kanat aci={aci} /></Layer></AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{filter: 'brightness(.93)'}}>{list.filter((p) => p.s >= S_ESIK).map((p) => p.el)}</AbsoluteFill>
			<AbsoluteFill style={{background: SOFT_ISIK, mixBlendMode: 'soft-light'}} />
		</AbsoluteFill>
	);
};
/** Tayfun sırttan, masada */
export const Sirt: React.FC<{f: number; pose: Pose; y?: number}> = ({f, pose, y = 830}) => (
	<>
		<TayfunOfis f={f} />
		<AbsoluteFill style={{filter: 'brightness(.72)', clipPath: 'inset(0 0 600px 0)'}}><Tayfun pose={pose} view={180} shadow={false} x={540} y={y} s={1.45} /></AbsoluteFill>
		<Koltuk x={540} y={1100} s={1.12} />
	</>
);

export const B4Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: K, b: K) => f >= B4S4[a] && f < B4S4[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const push = (a: K, b: K, z = 0.05) => 1 + z * easeInOut(range(t, at(a), at(b)));
	const kt = talkAt(L, 'kerem', f);
	const et = talkAt(L, 'emre', f);
	const tt = talkAt(L, 'tayfun', f);
	const br = Math.sin(t * 1.9);
	const s01 = (a: number, d = 0.3) => smooth01(range(t, a, a + d));
	// tanıtım jestleri
	const g = () => { const a = lerpPose(LAP, G1, easeInOut(range(t, 7.2, 7.5))); const b = lerpPose(a, G2, easeInOut(range(t, 8.45, 8.8))); return lerpPose(b, G3, easeInOut(range(t, 9.95, 10.3))); };
	const turn = easeInOut(range(t, 4.95, 6.0)); // koltuk döner
	const look2 = s01(43.35) * (1 - s01(44.0)); // göz göze
	const sag = easeInOut(range(t, 50.1, 50.8)); // omuzlar düşer
	return (
		<AbsoluteFill style={{background: '#070c10'}}>
			{shot('genis', 'kim') ? (
				<AbsoluteFill style={{transform: `scale(${push('genis', 'kim', 0.06)})`, transformOrigin: '540px 850px'}}>
					<Sirt f={f} pose={lerpPose({...TYPE, r: {...TYPE.r, h: [-0.25, 0.62 + 0.03 * Math.sin(t * 22), 0.5]}}, HUSH, easeOut(range(t, 0.75, 1.05)))} />
					<AbsoluteFill style={{filter: 'blur(3px) brightness(.42) saturate(.8)'}}>
						<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: -8 * s01(1.2)}}} view={172} shadow={false} x={150} y={1010 + 3 * br} s={2.5} />
						<Person c={EMRE} pose={{...POSES.ayakta, head: {yaw: 14 * s01(2.0)}}} view={188} shadow={false} x={945} y={1030 - 3 * br} s={2.5} />
					</AbsoluteFill>
					<Isik c="#58d8e0" a={0.28} at="50% 40%" />
				</AbsoluteFill>
			) : null}
			{shot('kim', 'don') ? <Ikili f={f} push={push('kim', 'don', 0.03)} ke={{...EXPRESSIONS[0], eyeOpen: 1.1, look: [1.2, 0], brows: [-6, -3, 1, 0]}} ee={{...EXPRESSIONS[0], eyeOpen: 1.2, look: [-0.8, 0], brows: [-4, -4, 0, -2]}} kh={{pitch: 4, yaw: 5}} kt={kt} eb={bl(3.75)} kb={bl(4.4)} /> : null}
			{shot('don', 'tanit') ? (
				<Yakin f={f} push={1 + 0.06 * easeInOut(range(t, 4.65, 7.1))}>
					<Tayfun pose={{...LAP, head: {pitch: 4 - 6 * turn, yaw: 0, roll: -5 * s01(6.05)}}} expr={MANIC} talk={tt} blink={bl(6.75)} view={180 * (1 - turn)} shadow={false} x={540} y={650 + 3 * br} s={3.1} />
				</Yakin>
			) : null}
			{shot('tanit', 'ekranlar') ? (
				<Yakin f={f}>
					<Tayfun pose={{...g(), lean: 3 + 2 * br}} expr={{...MANIC, look: [t < 8.5 ? -1.8 * (1 - s01(8.1)) : t < 9.9 ? 0 : 1.8 * (1 - s01(11.2)), t > 8.5 && t < 9.2 ? -1.6 : 0]}} talk={tt} blink={bl(8.35, 9.85)} view={0} shadow={false} x={540} y={650 + 3 * br} s={3.1} />
				</Yakin>
			) : null}
			{shot('ekranlar', 'proje') ? (
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1f4652, #070c10)', transform: `scale(${push('ekranlar', 'proje', 0.04)})`}}>
					<Layer>{['Harika bir fikir!', 'Kesinlikle harika bir fikir!', 'Muhteşemsiniz!'].map((s, i) => <Bubble key={i} i={i} lines={[s]} x={190} y={210 + 525 * i} w={700} f={f} k={range(t, PING[i], PING[i] + 0.3)} size={i === 1 ? 25 : 38} />)}</Layer>
				</AbsoluteFill>
			) : null}
			{shot('proje', 'donma') ? <Ikili f={f} push={push('proje', 'donma', 0.04)} ke={{...EXPRESSIONS[0], eyeOpen: 0.95, look: [0.8, 0], brows: [-6, 0, 0.8, -1]}} ee={{...NERVOUS, look: [t > 15.7 ? -2 : 0.5, 0]}} kh={{pitch: 3, yaw: 4, roll: 4}} eh={{yaw: -16 * s01(15.7)}} kt={kt} kb={bl(14.95)} eb={bl(15.7)} /> : null}
			{shot('donma', 'kamera') ? (
				<Yakin f={f} push={1.02 + 0.16 * easeInOut(range(t, 16.95, 19.0))}>
					<Tayfun pose={{...G3, l: LAP.l, lean: 3, head: {yaw: 0, pitch: 0, roll: 7 - 12 * s01(18.75, 0.25)}}} expr={t < 18.8 ? {...STARE, eyeOpen: 1.5 - (Math.abs(t - 17.75) < 0.05 || Math.abs(t - 18.05) < 0.05 ? 0.35 : 0)} : {...MANIC, look: [0, 0]}} talk={tt} blink={bl(18.72, 20.6)} view={0} shadow={false} x={540} y={650} s={3.1} />
				</Yakin>
			) : null}
			{shot('kamera', 'yakin') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{filter: 'brightness(.72)', transform: 'scale(1.25)', transformOrigin: '540px 800px'}}><KapiFon blur={10} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: 20 - 20 * smooth01(range(t, 21.25, 21.75)), pitch: 1, roll: -3 * s01(21.6)}}} expr={{...DEADPAN, look: [1.8 * (1 - s01(21.2, 0.4)), 0], eyeOpen: 0.78}} blink={bl(21.35, 22.25)} view={4} shadow={false} x={540} y={600 + 3 * br} s={3.7 * push('kamera', 'yakin', 0.05)} />
					<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(70,214,196,.55), rgba(120,170,190,.35) 50%, rgba(197,139,255,.6))', mixBlendMode: 'soft-light'}} />
				</AbsoluteFill>
			) : null}
			{shot('yakin', 'bazen') ? (
				<Yakin f={f} bg={1.7}>
					{(() => { const c = easeInOut(range(t, 22.85, 24.0)); return <Tayfun pose={{...LAP, lean: 4 + 6 * c, head: {pitch: 2 + 3 * c, yaw: t < 24.9 ? 0 : 9 * Math.sin((t - 24.9) * 2.6), roll: 6 * c}}} expr={{...MANIC, eyeOpen: 1.3 + 0.15 * c, look: [1.6 * Math.sin(Math.max(0, t - 24.6) * 2.6), 0]}} talk={tt} blink={bl(23.4)} view={0} shadow={false} x={540} y={680 - 120 * c + 3 * br} s={2.9 + 1.5 * c} />; })()}
				</Yakin>
			) : null}
			{shot('bazen', 'yazik') ? <Ikili f={f} ke={{...NERVOUS, look: [1.5, 0]}} ee={{...NERVOUS, eyeOpen: 1.35, look: [-0.4, 0]}} kh={{yaw: 10 * s01(27.2)}} eh={{pitch: 3}} et={et} eb={bl(26.45, 27.45)} shrug={0.55} /> : null}
			{shot('yazik', 'kirmizi') ? (
				<Yakin f={f} bg={1.7}><Tayfun pose={{...LAP, lean: 9, head: {pitch: 5, roll: 6 - 14 * s01(28.0, 0.4), yaw: 9 * Math.sin((t - 28.5) * 6.5) * range(t, 28.4, 28.6) * (1 - s01(29.1))}}} expr={PITY} talk={tt} blink={bl(28.05)} view={0} shadow={false} x={540} y={560 + 3 * br} s={4.4} /></Yakin>
			) : null}
			{shot('kirmizi', 'gergin') ? (
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #2a2346, #070c10)'}}>
					<AbsoluteFill style={{transform: `scale(${push('kirmizi', 'gergin', 0.08)})`}}>
						<Layer>
							<Bubble i={2} lines={['Tayfun Bey, adaylar', 'gergin görünüyor.']} x={120} y={640} w={840} f={f} k={range(t, 30.0, 31.1)} />
							{/* kamera ışığı: yumuşak yanar */}
							{(() => { const r = s01(31.2, 0.2) * (0.82 + 0.18 * Math.sin(t * 7)); return <g><rect x={470} y={556} width={140} height={58} rx={22} fill="#17191d" stroke="#30343b" strokeWidth={4} /><circle cx={540} cy={585} r={19} fill="#05080a" /><circle cx={540} cy={585} r={8} fill="#33506b" /><circle cx={584} cy={585} r={90 * r} fill="#ff3b30" opacity={0.25} /><circle cx={584} cy={585} r={11} fill={r > 0.02 ? '#ff3b30' : '#3a1512'} opacity={r > 0.02 ? 0.4 + 0.6 * r : 1} /></g>; })()}
						</Layer>
					</AbsoluteFill>
				</AbsoluteFill>
			) : null}
			{shot('gergin', 'yoo') ? (
				<Yakin f={f} red={0.8}>
					{(() => { const c = easeInOut(range(t, 32.55, 33.45)); return <Tayfun pose={{...LAP, lean: 3, head: {yaw: 40 * (1 - c), pitch: 2, roll: -6 * c}}} expr={{...MANIC, eyeOpen: 1.35, look: [1.8 * (1 - c), 0], mouth: c < 0.3 ? 'neutral' : 'smile'}} talk={tt} blink={bl(32.5)} view={14 * (1 - c)} shadow={false} x={540} y={610 + 2 * br} s={3.5 * push('gergin', 'yoo', 0.06)} />; })()}
				</Yakin>
			) : null}
			{shot('yoo', 'yaz') ? (
				<Ikili f={f} red={0.22 * (1 - s01(37))} push={push('yoo', 'yaz', 0.05)} shrug={0.75 - 0.3 * s01(37.2)} ke={t < 37.3 ? {...NERVOUS, eyeOpen: 1.4} : {...NERVOUS, eyeOpen: 1.2, look: [2, 0]}} ee={t < 36.6 ? {...NERVOUS, eyeOpen: 1.4} : t < lineEnd(L[14]) ? {...EXPRESSIONS[0], eyeOpen: 1.05, look: [0, 0.4], brows: [-3, -3, 0, -4]} : {...NERVOUS, eyeOpen: 1.3}} kh={{yaw: 18 * s01(37.4)}} eh={{pitch: -2 + 6 * s01(36.6) - 5 * s01(37.4)}} kt={kt} et={et} kb={bl(36.7, 39.0)} eb={bl(36.62, 38.5)} />
			) : null}
			{shot('yaz', 'soru') ? (
				<AbsoluteFill style={{transform: `scale(${1.5 + 0.08 * range(t, 39.5, 41.6)})`, transformOrigin: '540px 780px'}}>
					<Sirt f={f} pose={{...TYPE, head: {pitch: 3 * Math.sin(t * 5)}, r: {...TYPE.r, h: [-0.12 + 0.05 * Math.sin(t * 17), 0.55 + 0.06 * Math.sin(t * 29), 0.45]}, l: {...TYPE.l, h: [-0.12 - 0.05 * Math.sin(t * 15), 0.55 + 0.06 * Math.cos(t * 26), 0.45]}, shrug: 0.12 * Math.sin(t * 14)}} />
					<Isik c="#58d8e0" a={0.28} at="50% 40%" />
				</AbsoluteFill>
			) : null}
			{shot('soru', 'kacis') ? (
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1f4652, #070c10)'}}><AbsoluteFill style={{transform: `scale(${push('soru', 'kacis', 0.05)})`}}><Layer><Bubble i={0} lines={['Harika bir soru!']} x={120} y={640} w={840} f={f} k={range(t, PING[4], PING[4] + 0.35)} size={42} /></Layer></AbsoluteFill></AbsoluteFill>
			) : null}
			{shot('kacis', 'yalniz') ? (
				<Kacis f={f} t={t} look={look2} ke={{...NERVOUS, look: [2 * look2, 0]}} ee={{...NERVOUS, look: [-2 * look2, 0]}} kt={kt} et={et} kb={bl(44.05, 46.1)} eb={bl(43.95, 47.7)} />
			) : null}
			{f >= B4S4.yalniz ? (
				<AbsoluteFill style={{transform: `scale(${1.42 - 0.3 * easeInOut(range(t, 49.4, 54.6))})`, transformOrigin: '540px 800px'}}>
					<Sirt f={f} y={830 + 26 * sag} pose={{...LAP, shrug: 0.35 * (1 - sag) - 0.25 * sag, lean: 8 * sag, head: {pitch: 16 * sag - 14 * s01(53.2, 0.5), roll: 4 * sag}}} />
					{/* Ajan 3 ışığı */}
					<Layer><g opacity={s01(PING[5], 0.15)}><rect x={724} y={634} width={332} height={230} rx={14} fill="none" stroke="#e2c4ff" strokeWidth={8 + 4 * Math.sin(t * 6)} /></g>{t > 49 && t < PING[5] ? <g transform="translate(730 640) scale(.8)"><rect x={22} y={142} width={356} height={92} rx={16} fill="#c58bff" />{[0, 1, 2].map((d) => <circle key={d} cx={176 + d * 24} cy={188 - 6 * Math.max(0, Math.sin(f / 4 - d))} r={7} fill="#0d1a22" opacity={0.75} />)}</g> : null}</Layer>
					<Isik c="#58d8e0" a={0.22} at="50% 40%" />
				</AbsoluteFill>
			) : null}
			<Grade vignette={0.4} />
			<Subtitle lines={L} f={f} bottom={shot('yakin', 'bazen') || shot('yazik', 'kirmizi') ? 170 : 330} cuts={Object.values(B4S4)} />
			<DialogAudio lines={L} />
			{[0, 1, 2, 3, 4, 5].map((i) => <Bed key={i} dir="ev-genci-4/sfx" src="pervane.mp3" from={i * 9.4} to={Math.min(i * 9.4 + 9.9, at('son'))} v={0.35} fin={i ? 0.5 : 0.03} fout={0.5} />)}
			<Bed dir="ev-genci-4/sfx" src="pervane.mp3" from={16.95} to={19.1} skip={3} v={0.45} fin={0.4} fout={0.4} />
			<Bed dir="ev-genci-4/sfx" src="koltuk.mp3" from={4.85} to={6.3} v={0.45} fout={0.3} />
			{PING.map((p) => <Bed key={p} dir="ev-genci-4/sfx" src="ping.mp3" from={p - 0.03} to={p + 0.9} v={0.45} fout={0.2} />)}
			<Bed dir="ev-genci-1/sfx" src="klavye.mp3" from={0} to={0.8} v={0.35} fout={0.08} />
			<Bed dir="ev-genci-1/sfx" src="klavye.mp3" from={at('yaz') + 0.05} to={at('soru') - 0.1} v={0.5} fout={0.1} />
			<Bed dir="ev-genci-1/sfx" src="kapi-acilis.mp3" from={48.95} to={50.4} v={0.6} fout={0.3} />
		</AbsoluteFill>
	);
};

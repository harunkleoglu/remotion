// Ev Genci Kerem · Bölüm 4 · Sahne 5 "Durum değerlendirmesi" (akşam sokağı; müzik yok).
// 5.1 uzun sessizlik, "Bence iyi geçti." · 5.2 Kerem yalnızca bakar · 5.3 "Yapay zekâ işimizi elimizden alacakmış." "Hangi işi?" ikisi de güler
// 5.4 "Kanka… O plaza fotoğrafı var ya…" · 5.5 ZİYARETÇİ kartı (Kerem'in aklından) · 5.6 "Güzel çıkmışsın." · 5.7 Emre başını eğer, anlar
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {CharacterSpec, Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose, walkCycle} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {Person, VideoEmre} from './b3common';
import {EMRE} from './b3cast';
import {Sokak} from './b4common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, range, smooth01} from './props';

export const B4S5_LINES: Line[] = [
	{who: 'emre', ep: 4, from: 34.02, to: 35.12, at: 2.5, text: 'Bence iyi geçti.'},
	{who: 'emre', ep: 4, from: 35.86, to: 38.18, at: 5.75, text: 'Yapay zekâ işimizi elimizden alacakmış.'},
	{who: 'kerem', ep: 4, from: 22.28, to: 22.98, at: 8.55, text: 'Hangi işi?'},
	{who: 'emre', ep: 4, from: 39.0, to: 39.78, at: 12.7, text: 'Kanka…'},
	{who: 'emre', ep: 4, from: 39.8, to: 41.46, at: 13.95, text: 'O plaza fotoğrafı var ya…'},
	{who: 'kerem', ep: 4, from: 24.02, to: 25.08, at: 18.45, text: 'Güzel çıkmışsın.'},
];
const L = B4S5_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B4S5 = {genis: 0, bakis: fr(3.95), ikili: fr(5.4), emre: fr(12.0), kart: fr(15.8), kerem: fr(17.1), anlar: fr(19.9), son: fr(23.2)};
export const B4SAHNE5_FRAMES = B4S5.son;
const at = (k: keyof typeof B4S5) => B4S5[k] / 30;
export const HIZ = 0.86; // adım çevrimi / sn (iki adım = 1 çevrim)
/** ayağın yere değdiği anlar (her yarım çevrim) */
export const STEPS = (a: number, b: number) => Array.from({length: 80}, (_, i) => i / (2 * HIZ)).filter((x) => x >= a && x < b);

const BLANK: Expression = {name: 'Düz', eyeOpen: 0.76, look: [1.7, 0], brows: [1, 1, 0, 0], mouth: 'neutral'};
const HOPE: Expression = {...EXPRESSIONS[1], name: 'İyimser', eyeOpen: 0.98, look: [0, 0], brows: [-3, -3, 0.4, -1.5]};
const LAUGH: Expression = {name: 'Güler', eyeOpen: 0.55, look: [0, 0], brows: [-3, -3, 0.6, 0], mouth: 'smile'};
const SERIOUS: Expression = {...EXPRESSIONS[0], name: 'Ciddi', eyeOpen: 0.88, look: [0, 1.2], brows: [-1, -1, 0.4, -4]};
const WARM: Expression = {...EXPRESSIONS[1], name: 'Sıcak', eyeOpen: 0.84, look: [1.8, 0], brows: [-1, -1, 0, -1]};
const DUSK = 'linear-gradient(rgba(60,50,110,.12), rgba(50,30,80,.28))';

/** yakın yürüyüş: gövde adımla iner çıkar, arka plan geride kalır */
const Yakin: React.FC<{c: CharacterSpec; t: number; ph?: number; head: Pose['head']; expr: Expression; talk?: number; blink?: number; view: number; lamp?: number; push?: number}> = ({c, t, ph = 0, head, expr, talk, blink, view, lamp = 0, push = 1}) => {
	const w = walkCycle(t * HIZ + ph);
	return (
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
			<AbsoluteFill style={{transform: `scale(${1.55 - 0.02 * (t % 6)}) translateX(${view > 0 ? 60 : -60}px)`}}><Sokak f={t * 30} d={-t * 1.5} lamp={lamp} blur={8} /></AbsoluteFill>
			<Person c={c} pose={{...w, view: 0, head}} expr={expr} talk={talk} blink={blink} view={view} shadow={false} x={540 + 7 * Math.sin((t * HIZ + ph) * Math.PI * 2)} y={590 - 9 * Math.abs(Math.sin((t * HIZ + ph) * Math.PI * 2))} s={3.35} />
			<AbsoluteFill style={{background: DUSK}} />
		</AbsoluteFill>
	);
};

export const B4Sahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B4S5, b: keyof typeof B4S5) => f >= B4S5[a] && f < B4S5[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const s01 = (a: number, d = 0.3) => smooth01(range(t, a, a + d));
	const kt = talkAt(L, 'kerem', f);
	const et = talkAt(L, 'emre', f);
	const push = (a: keyof typeof B4S5, b: keyof typeof B4S5, z = 0.05) => 1 + z * easeInOut(range(t, at(a), at(b)));
	const laugh = s01(9.75, 0.35) * (1 - 0.35 * s01(11.3, 0.6));
	const shake = laugh * Math.sin(t * 24) * (1 - s01(10.9, 0.6)); // sessiz gülüş: omuzlar sarsılır
	const bow = s01(20.35, 0.7) * (1 - s01(21.9, 0.5));
	return (
		<AbsoluteFill style={{background: '#2b2a38'}}>
			{shot('genis', 'bakis') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: `scale(${1.1 - 0.08 * range(t, 0, 4)})`, transformOrigin: '540px 900px'}}><Sokak f={f} d={-t * 1.5} lamp={0} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...walkCycle(t * HIZ), view: 0, head: {yaw: 4 + 16 * s01(3.4), pitch: 5 * (1 - s01(2.6))}}} expr={{...BLANK, look: [1.7 * s01(3.35), 0.6 * (1 - s01(3.3))]}} view={-6} blink={bl(1.2, 3.35)} x={350} y={640} s={1.65} />
					<Person c={EMRE} pose={{...walkCycle(t * HIZ + 0.5), view: 0, head: {yaw: -4 - 14 * s01(2.3), pitch: 6 * (1 - s01(2.2))}}} expr={{...HOPE, look: [-1.4 * s01(2.2), 0]}} talk={et} blink={bl(0.6, 2.2)} view={6} x={740} y={655} s={1.65} />
					<AbsoluteFill style={{background: DUSK}} />
				</AbsoluteFill>
			) : null}
			{shot('bakis', 'ikili') ? <Yakin c={KEREM_DIS} t={t} head={{yaw: 20, pitch: 2}} expr={BLANK} blink={bl(4.65)} view={10} push={push('bakis', 'ikili', 0.05)} /> : null}
			{shot('ikili', 'emre') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: `scale(${1.32 - 0.1 * range(t, 5.4, 12)})`, transformOrigin: '540px 900px'}}><Sokak f={f} d={-t * 1.5} lamp={0} blur={5} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...walkCycle(t * HIZ), view: 0, shrug: 0.25 * laugh + 0.12 * shake, head: {yaw: 14 * s01(6.0) - 10 * s01(9.7), pitch: 2 - 7 * laugh, roll: -3 * laugh}}} expr={t < 9.6 ? {...BLANK, look: [1.5 * s01(6.0), 0], eyeOpen: 0.85, brows: [-3 * s01(8.4), 1, 0, 0]} : LAUGH} talk={kt} blink={bl(6.05, 8.2, 9.55)} view={-4} shadow={false} x={285} y={660 + 4 * shake} s={2.15} />
					<Person c={EMRE} pose={{...walkCycle(t * HIZ + 0.5), view: 0, shrug: 0.25 * laugh - 0.12 * shake, head: {yaw: -12 * s01(5.6) * (1 - s01(10.6)), pitch: 3 + 7 * laugh, roll: 3 * laugh}}} expr={t < 8.5 ? {...SERIOUS, eyeOpen: 1, look: [-0.8, 0]} : t < 9.65 ? {...HOPE, eyeOpen: 1.15, look: [-1.6, 0], mouth: 'neutral'} : LAUGH} talk={et} blink={bl(7.2, 9.5)} view={5} shadow={false} x={795} y={672 - 4 * shake} s={2.12} />
					<AbsoluteFill style={{background: DUSK}} />
				</AbsoluteFill>
			) : null}
			{shot('emre', 'kart') ? <Yakin c={EMRE} t={t} ph={0.5} head={{yaw: -2 - 14 * s01(13.8), pitch: 9 - 5 * s01(13.8), roll: 2}} expr={{...SERIOUS, look: [-1.6 * s01(13.7), 1.5 - 1.4 * s01(13.7)]}} talk={et} blink={bl(12.4, 13.65, 15.2)} view={-6} push={push('emre', 'kart', 0.09)} /> : null}
			{shot('kart', 'kerem') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{filter: 'saturate(.55) sepia(.25) brightness(1.05)'}}><VideoEmre f={f} push={1.9 + 0.75 * easeInOut(range(t, at('kart'), at('kerem')))} origin="540px 1660px" /></AbsoluteFill>
					<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 58%, transparent 45%, rgba(255,246,228,.72))'}} />
				</AbsoluteFill>
			) : null}
			{shot('kerem', 'anlar') ? <Yakin c={KEREM_DIS} t={t} head={{yaw: 2 + 16 * s01(17.95, 0.35), pitch: 6 - 4 * s01(17.9)}} expr={t < 17.9 ? {...BLANK, look: [0, 1.2]} : WARM} talk={kt} blink={bl(17.8, 19.65)} view={9} push={push('kerem', 'anlar', 0.05)} /> : null}
			{f >= B4S5.anlar ? <Yakin c={EMRE} t={t} ph={0.5} head={{yaw: -14 + 12 * s01(20.3), pitch: 3 + 14 * bow - 3 * s01(22.0), roll: -4 * bow}} expr={t < 20.35 ? {...SERIOUS, eyeOpen: 1.12, look: [-1.8, 0], brows: [-4, -4, 0, -3]} : {...WARM, eyeOpen: 0.8 - 0.12 * bow, look: [0, 1.4 * bow]}} blink={bl(20.35, 22.05)} view={-6} push={push('anlar', 'son', 0.06)} /> : null}
			{shot('kart', 'kerem') ? null : <Grade vignette={0.35} />}
			<Subtitle lines={L} f={f} bottom={330} cuts={Object.values(B4S5)} />
			<DialogAudio lines={L} />
			<Bed dir="ev-genci-4/sfx" src="sokak.mp3" from={0} to={11.7} v={0.5} fin={0.3} fout={0.8} />
			<Bed dir="ev-genci-4/sfx" src="sokak.mp3" from={10.9} to={at('son') + 0} skip={0.2} v={0.5} fin={0.8} fout={0.05} />
			{STEPS(0.1, lineEnd(L[5]) + 4).filter((x) => x < at('son') - 0.3 && !(x > at('kart') - 0.1 && x < at('kerem'))).map((x, i) => <Bed key={x} dir="ev-genci-4/sfx" src="adim.mp3" from={x} to={x + 0.4} v={(i % 2 ? 0.95 : 0.78) * (x < at('bakis') ? 1.05 : 0.8)} fin={0.001} fout={0.1} />)}
		</AbsoluteFill>
	);
};

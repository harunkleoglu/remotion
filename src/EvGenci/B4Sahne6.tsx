// Ev Genci Kerem · Bölüm 4 · Sahne 6 "Bağ" + kapanış.
// 6.1 yürürken telefon titrer · 6.2 iş·ağ: "Ajan 3 sizi takip etmeye başladı." · 6.3 bakışırlar, arkadaki lamba yanar · 6.4 Kerem kameraya
// 6.5 hiçbir şey olmamış gibi yürür, hızlanır, koşarlar · karartma · logo + "Devam edecek..."
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, REST, walkCycle} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {runFront} from '../Memory/Hook';
import {AG, Person} from './b3common';
import {EMRE} from './b3cast';
import {NERVOUS, Sokak} from './b4common';
import {ShotDevam} from './B3Sahne6';
import {HIZ, STEPS} from './B4Sahne5';
import {easeIn, easeInOut, easeOut, Layer, range, smooth01} from './props';
import {DEADPAN} from './Sahne2';

const fr = (s: number) => Math.round(s * 30);
export const B4S6 = {yuru: 0, tel: fr(2.5), bakis: fr(5.1), kamera: fr(8.0), kacis: fr(9.6), devam: fr(15.5), son: fr(18.0)};
export const B4SAHNE6_FRAMES = B4S6.son;
const at = (k: keyof typeof B4S6) => B4S6[k] / 30;
const BUZZ = 0.75;
const LAMP = 6.85;
const DUSK = 'linear-gradient(rgba(60,50,110,.12), rgba(50,30,80,.28))';
const PHONE: Pose = {id: 'k-tel', name: 'Telefona bakar', head: {pitch: 13, yaw: 6}, r: {h: [-0.12, 0.42, 0.55], pole: [0.8, 0.8, -0.3], hand: 'phone', dir: [-0.4, -0.65, 0.6], palm: [0.15, 0.35, -1]}, l: REST};
/** arka cep: el gövdenin arkasında kalır, telefon burada görünmeden girer ve çıkar */
const CEP: Pose = {id: 'k-cep', name: 'Arka cepte', head: {}, r: {h: [-0.14, 0.86, -0.34], pole: [1, 0.1, -0.7], hand: 'phone', dir: [-0.2, 1, 0], palm: [0, 0, 1]}, l: REST};
const BOS: Pose = {...CEP, r: {...CEP.r, hand: 'relaxed'}};
const READ: Expression = {name: 'Okur', eyeOpen: 0.8, look: [-0.4, 1.4], brows: [-1, -1, 0.4, -1], mouth: 'neutral'};
const UH: Expression = {...EXPRESSIONS[0], name: 'Eyvah', eyeOpen: 1.32, look: [0, 0], brows: [-6, -6, 1, -2]};

/** önden koşu: yumruklar göğüs önünde sırayla iner çıkar, dirsekler aşağı-geri bakar */
const kos = (ph: number): Pose => {
	const sw = Math.sin(ph * Math.PI * 2);
	const arm = (k: number): Pose['r'] => ({h: [0.02, 0.3 - 0.26 * k, 0.4 + 0.16 * k], pole: [0.45, 1, -0.5], hand: 'fist'});
	return {...runFront(ph), view: 0, lean: 5, r: arm(sw), l: arm(-sw)};
};

const Bildirim: React.FC<{t: number}> = ({t}) => {
	const u = t - at('tel');
	const inn = easeOut(range(u, 0.12, 0.45));
	const bub = 1 + 0.03 * Math.sin(range(u, 0.45, 0.75) * Math.PI);
	const wink = u > 1.75 && u < 1.95; // Ajan 3 göz kırpar
	const b = u % 2.6 < 0.12 && u > 0.5 ? 0.15 : 1;
	return (
		<AbsoluteFill style={{transform: `scale(${1.04 + 0.1 * easeInOut(range(u, 0, 2.6))})`, transformOrigin: '540px 820px'}}>
			<Sokak f={t * 30} blur={14} lamp={0} d={0} />
			<Layer><g transform={`translate(${540 + 4 * Math.sin(t * 2.1)} ${980 + 5 * Math.sin(t * 1.7)}) rotate(-4)`} fontFamily={SANS}>
				<rect x={-330} y={-640} width={660} height={1280} rx={76} fill="#111318" /><rect x={-306} y={-616} width={612} height={1232} rx={56} fill="#2a2140" />
				<text y={-390} textAnchor="middle" fontSize={150} fontWeight={300} fill="#fff">18.47</text>
				<g transform={`translate(0 ${-90 * (1 - inn)}) scale(${bub})`} opacity={inn}>
					<rect x={-274} y={-250} width={548} height={270} rx={36} fill="#fff" />
					<rect x={-242} y={-220} width={104} height={48} rx={24} fill={AG} /><text x={-190} y={-187} textAnchor="middle" fontSize={27} fontWeight={800} fill="#fff">iş·ağ</text><text x={242} y={-187} textAnchor="end" fontSize={25} fill="#7a7385">şimdi</text>
					<circle cx={-190} cy={-88} r={52} fill="#efe2ff" stroke="#c58bff" strokeWidth={7} />
					{wink ? <path d="M-218 -92 Q-208 -100 -198 -92" stroke="#3c2358" strokeWidth={6} fill="none" strokeLinecap="round" /> : <ellipse cx={-208} cy={-94} rx={8} ry={12 * b} fill="#3c2358" />}
					<ellipse cx={-172} cy={-94} rx={8} ry={12 * b} fill="#3c2358" /><path d="M-208 -68 Q-190 -54 -172 -68" stroke="#3c2358" strokeWidth={6} fill="none" strokeLinecap="round" />
					<text x={-112} y={-104} fontSize={42} fontWeight={900} fill="#241b2b">Ajan 3</text><text x={-112} y={-60} fontSize={32} fontWeight={600} fill="#241b2b">sizi takip etmeye</text><text x={-112} y={-20} fontSize={32} fontWeight={600} fill="#241b2b">başladı.</text>
				</g>
			</g></Layer>
		</AbsoluteFill>
	);
};

export const B4Sahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B4S6, b: keyof typeof B4S6) => f >= B4S6[a] && f < B4S6[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const s01 = (a: number, d = 0.3) => smooth01(range(t, a, a + d));
	const br = Math.sin(t * 1.9);
	// 6.1: iki adım sonra dururlar
	const stop = smooth01(range(t, 1.05, 1.45));
	const tw = Math.min(t, 1.25);
	const lamp = s01(LAMP, 0.12) * (0.88 + 0.12 * Math.sin(t * 11) * Math.exp(-Math.max(0, t - LAMP) * 2));
	// 6.5: yürüyüş → hızlı yürüyüş → koşu (adım evresi hızın integrali)
	const cep = t - at('kacis'); // önce telefon cebe
	const u = Math.max(0, cep - 1.0);
	const gider = smooth01(range(u, 0, 0.22));
	const run = smooth01(range(u, 2.15, 2.5));
	const phase = 0.8 * Math.min(u, 1.2) + (u > 1.2 ? 0.8 * (u - 1.2) + 0.45 * Math.min(1, u - 1.2) ** 2 : 0) + (u > 2.2 ? 1.1 * (u - 2.2) : 0);
	const near = easeIn(range(u, 2.4, 4.1));
	const gait = (o: number): Pose => { const w = lerpPose({...POSES.ayakta, view: 0}, {...walkCycle(phase + o), view: 0}, gider); return run > 0 ? lerpPose(w, kos(phase + o), run) : w; };
	const dark = smooth01(range(t, at('devam') - 0.75, at('devam') - 0.15));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('yuru', 'tel') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: `scale(${1.06 - 0.03 * range(t, 0, 1.3)})`, transformOrigin: '540px 900px'}}><Sokak f={f} d={-tw * 1.5} lamp={0} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={(() => { const p = lerpPose({...walkCycle(tw * HIZ), view: 0}, {...POSES.ayakta}, stop); return t < 1.62 ? lerpPose(p, BOS, easeInOut(range(t, 1.25, 1.62))) : lerpPose(CEP, PHONE, easeInOut(range(t, 1.62, 2.1))); })()} expr={t < 1.1 ? {...EXPRESSIONS[1], look: [0, 0]} : READ} blink={bl(1.0)} view={-6} x={350} y={640} s={1.65} />
					<Person c={EMRE} pose={{...lerpPose({...walkCycle(tw * HIZ + 0.5), view: 0}, {...POSES.ayakta}, stop), head: {yaw: -20 * s01(1.3), pitch: 6 * s01(1.9)}}} expr={{...EXPRESSIONS[1], look: [-1.8 * s01(1.25), 1.2 * s01(1.9)]}} blink={bl(1.3)} view={6} x={740} y={655} s={1.65} />
					<AbsoluteFill style={{background: DUSK}} />
				</AbsoluteFill>
			) : null}
			{shot('tel', 'bakis') ? <Bildirim t={t} /> : null}
			{shot('bakis', 'kamera') ? (
				<AbsoluteFill style={{transform: `scale(${1 + 0.05 * range(t, 5.1, 8)})`, transformOrigin: '540px 800px'}}>
					<Sokak f={f} d={0} lamp={lamp} blur={4} />
					<Person c={KEREM_DIS} pose={{...PHONE, head: {pitch: 12 * (1 - s01(5.75)), yaw: 6 + 20 * s01(5.75) - 10 * s01(LAMP + 0.12, 0.2)}}} expr={t < 5.75 ? READ : {...UH, look: [2 - 1.4 * s01(LAMP + 0.1, 0.15), -0.8 * s01(LAMP + 0.1, 0.15)]}} blink={bl(5.7, 7.45)} view={2} shadow={false} x={285} y={660 + 3 * br} s={2.15} />
					<Person c={EMRE} pose={{...POSES.ayakta, shrug: 0.35 * s01(LAMP + 0.08, 0.15), head: {pitch: 9 * (1 - s01(5.95)), yaw: -26 + 12 * s01(LAMP + 0.14, 0.2)}}} expr={t < 5.95 ? {...READ, look: [-2, 1.2]} : {...UH, look: [-2 + 1.5 * s01(LAMP + 0.1, 0.15), -0.8 * s01(LAMP + 0.1, 0.15)]}} blink={bl(5.9, 7.6)} view={-2} shadow={false} x={795} y={672 - 3 * br} s={2.12} />
					<AbsoluteFill style={{background: DUSK}} />
					<AbsoluteFill style={{background: 'radial-gradient(60% 50% at 78% 22%, rgba(255,222,150,.45), transparent)', opacity: lamp}} />
				</AbsoluteFill>
			) : null}
			{shot('kamera', 'kacis') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: 'scale(1.5) translateX(-60px)'}}><Sokak f={f} d={0} lamp={1} blur={9} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...PHONE, head: {yaw: 18 - 18 * s01(8.2, 0.35), pitch: 1, roll: -3 * s01(8.5)}}} expr={{...DEADPAN, eyeOpen: 0.82, look: [1.6 * (1 - s01(8.2)), 0]}} blink={bl(8.25, 9.2)} view={4} shadow={false} x={540} y={600 + 3 * br} s={3.6 * (1 + 0.05 * range(t, 8, 9.6))} />
					<AbsoluteFill style={{background: DUSK}} />
				</AbsoluteFill>
			) : null}
			{shot('kacis', 'devam') ? (
				<AbsoluteFill>
					<AbsoluteFill style={{transform: `scale(${1.12 - 0.12 * range(u, 0, 4)})`, transformOrigin: '540px 900px'}}><Sokak f={f} d={-phase * 1.7} lamp={1} /></AbsoluteFill>
					<Person c={KEREM_DIS} pose={{...(cep < 0.5 ? lerpPose(PHONE, CEP, easeInOut(range(cep, 0.12, 0.5))) : cep < 1 ? lerpPose(BOS, {...POSES.ayakta, view: 0}, easeInOut(range(cep, 0.56, 0.95))) : gait(0)), head: {yaw: 3 * s01(at('kacis') + 0.4) - 24 * s01(at('kacis') + 3.6, 0.2) * (1 - s01(at('kacis') + 4.1, 0.2)), pitch: 0}}} expr={u < 1.3 ? {...NERVOUS, look: [0, 0]} : u < 2.2 ? {...NERVOUS, eyeOpen: 1.4, look: [1.8 * Math.sin(u * 5), 0]} : UH} blink={bl(at('kacis') + 0.5)} view={-6} x={330 - 150 * near} y={650 - 260 * near} s={1.6 + 2.1 * near} />
					<Person c={EMRE} pose={{...gait(0.5), head: {yaw: -22 * (1 - s01(at('kacis') + 0.55)) + 26 * s01(at('kacis') + 3.4, 0.2) * (1 - s01(at('kacis') + 3.95, 0.2)), pitch: 4 * (1 - s01(at('kacis') + 0.55))}}} expr={u < 1.3 ? {...NERVOUS, look: [-1.8 * (1 - s01(at('kacis') + 0.5)), 0]} : u < 2.2 ? {...NERVOUS, eyeOpen: 1.4, look: [-1.8 * Math.sin(u * 5), 0]} : {...UH, eyeOpen: 1.42}} blink={bl(at('kacis') + 0.9)} view={6} x={755 + 170 * near} y={665 - 270 * near} s={1.6 + 2.2 * near} />
					<AbsoluteFill style={{background: DUSK}} />
				</AbsoluteFill>
			) : null}
			{f < B4S6.devam ? <Grade vignette={0.35} /> : null}
			{f < B4S6.devam ? <AbsoluteFill style={{background: '#000', opacity: dark}} /> : null}
			<Sequence from={B4S6.devam}><ShotDevam dur={B4S6.son - B4S6.devam} /></Sequence>
			<Bed dir="ev-genci-4/sfx" src="sokak.mp3" from={0} to={11.5} skip={0.4} v={0.5} fin={0.05} fout={0.8} />
			<Bed dir="ev-genci-4/sfx" src="sokak.mp3" from={10.7} to={at('devam') + 0.4} skip={0.2} v={0.5} fin={0.8} fout={1.2} />
			<Bed dir="ev-genci-3/sfx" src="s5-titresim.mp3" from={BUZZ} to={BUZZ + 1.4} v={0.2} fout={0.2} />
			<Bed dir="ev-genci-4/sfx" src="ping.mp3" from={at('tel') + 0.1} to={at('tel') + 1} v={0.4} fout={0.2} />
			<Bed dir="ev-genci-4/sfx" src="ping.mp3" from={at('tel') + 1.72} to={at('tel') + 2.3} v={0.18} fout={0.2} />
			<Bed dir="ev-genci-1/sfx" src="anahtar.mp3" from={LAMP - 0.05} to={LAMP + 0.7} v={0.35} fout={0.3} />
			<Bed dir="ev-genci-3/sfx" src="kart-imza.mp3" from={at('devam')} to={at('devam') + 2.4} v={0.5} fout={0.4} />
			{STEPS(0.1, 1.2).map((x) => <Bed key={x} dir="ev-genci-4/sfx" src="adim.mp3" from={x} to={x + 0.4} v={0.95} fin={0.001} fout={0.1} />)}
			{ADIM.map((x) => <Bed key={x} dir="ev-genci-4/sfx" src="adim.mp3" from={at('kacis') + 1 + x} to={at('kacis') + 1.35 + x} v={0.9 * (1 - 0.6 * range(x, 3.6, 4.6))} fin={0.001} fout={0.1} />)}
		</AbsoluteFill>
	);
};
/** koşu dâhil adım anları: evre her yarım çevrimi geçtiğinde */
const ADIM = (() => {
	const ph = (u: number) => 0.8 * Math.min(u, 1.2) + (u > 1.2 ? 0.8 * (u - 1.2) + 0.45 * Math.min(1, u - 1.2) ** 2 : 0) + (u > 2.2 ? 1.1 * (u - 2.2) : 0);
	const out: number[] = [];
	for (let i = 1; i < 150; i++) if (Math.floor(ph(i / 30) * 2) > Math.floor(ph((i - 1) / 30) * 2)) out.push(i / 30);
	return out;
})();

// Ev Genci Kerem · Bölüm 4 · Sahne 2 "Hayal".
// 2.1 Emre sokulur: "Benim tanıdık bir abi var." · 2.2 Emre yakın · 2.3 "Ne yapıyorlar?" · 2.4 "Bilmiyorum. Ama çok büyüyorlarmış." ışık ısınır
// 2.5 cam ofiste ağır çekim yürüyüş · 2.6 masa: isimlik ve bitmeyen kahve · 2.7 yemek kartı iner · 2.8 Anne: hayal patlar · 2.9 "Ne zaman gidiyoruz?"
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, walkCycle} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {Balcony, Person, Tie} from './b3common';
import {EMRE} from './b3cast';
import {EMRE_SIK, KEREM_TAKIM} from './b4cast';
import {Alkis, DreamOffice, Isik, YemekKarti} from './b4common';
import {CARE, Masa, TEA_L, TEA_R, Tekli} from './B4Sahne1';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, Layer, range, Rays, smooth01, Steam, W} from './props';

export const B4S2_LINES: Line[] = [
	{who: 'emre', ep: 4, from: 11.12, to: 12.64, at: 0.85, text: 'Benim tanıdık bir abi var.'},
	{who: 'emre', ep: 4, from: 12.66, to: 15.12, at: 2.6, text: 'Tayfun Abi. Teknoloji şirketi kurmuş.'},
	{who: 'kerem', ep: 4, from: 8.1, to: 8.88, at: 5.45, text: 'Ne yapıyorlar?'},
	{who: 'emre', ep: 4, from: 16.0, to: 18.38, at: 6.95, text: 'Bilmiyorum. Ama çok büyüyorlarmış.'},
	{who: 'emre', ep: 4, from: 19.34, to: 20.6, at: 10.7, text: 'Cam ofis…', ds: true},
	{who: 'emre', ep: 4, from: 20.66, to: 22.0, at: 13.3, text: 'Sınırsız kahve…', ds: true},
	{who: 'emre', ep: 4, from: 22.8, to: 23.7, at: 18.35, text: '…Yemek kartı.', ds: true},
	{who: 'anne', ep: 4, from: 0.1, to: 2.18, at: 20.0, text: 'Kerem! Şekeri kim bitirdi?'},
	{who: 'kerem', ep: 4, from: 9.84, to: 10.82, at: 23.75, text: 'Ne zaman gidiyoruz?'},
];
const L = B4S2_LINES;
const fr = (s: number) => Math.round(s * 30);
export const B4S2 = {ikili: 0, emre1: fr(2.5), kerem1: fr(5.2), emre2: fr(6.65), yuru: fr(9.6), masa: fr(12.7), kart: fr(15.7), patla: fr(20.55), kerem2: fr(20.8), son: fr(25.4)};
export const B4SAHNE2_FRAMES = B4S2.son;
const at = (k: keyof typeof B4S2) => B4S2[k] / 30;

const PLOT: Expression = {...EXPRESSIONS[1], name: 'Sır verir', eyeOpen: 0.92, look: [-2, 0], brows: [-4, -6, 0.6, 0]};
const DREAM: Expression = {name: 'Mutlu', eyeOpen: 0.85, look: [0, 0], brows: [-2, -2, 1, 0], mouth: 'smile'};
const AWE: Expression = {name: 'Gözleri dolar', eyeOpen: 1.3, look: [0, -2], brows: [-6, -6, 1, -3], mouth: 'smile'};
const SIP_R: Pose = {...TEA_R, id: 'b-yudum-r', head: {pitch: -3, yaw: 6}, r: {at: 'chin', h: [-4, 24, 45], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: 14}};
const HOPE: Pose = {id: 'k-dua', name: 'Avuçları kavuşuk', head: {pitch: -6}, r: {h: [-0.1, 0.42, 0.6], pole: [0.8, 1, -0.3], hand: 'open', dir: [-0.4, -0.5, 0.6], palm: [0, -1, 0.3]}, l: {h: [-0.1, 0.42, 0.6], pole: [0.8, 1, -0.3], hand: 'open', dir: [-0.4, -0.5, 0.6], palm: [0, -1, 0.3]}};
const CATCH: Pose = {id: 'k-avuc', name: 'Kartı karşılar', head: {pitch: -4}, r: {h: [-0.02, -0.28 , 0.5], pole: [0.9, 1, -0.3], hand: 'open', dir: [0.12, -0.75, 0.6], palm: [-0.5, -0.4, 0.8]}, l: {h: [-0.02, -0.28 , 0.5], pole: [0.9, 1, -0.3], hand: 'open', dir: [0.12, -0.75, 0.6], palm: [-0.5, -0.4, 0.8]}};

const Calisan: React.FC<{x: number; y: number; k: number; t: number}> = ({x, y, k, t}) => {
	const c = Math.abs(Math.sin(t * 7 + k * 1.3)); // alkış
	const arm = {h: [-0.44 + 0.16 * c, 0.26, 0.58] as [number, number, number], pole: [1, 0.8, -0.2] as [number, number, number], hand: 'open' as const, dir: [-0.3, -0.9, 0.2] as [number, number, number]};
	return (
		<Person c={k % 2 ? {...EMRE_SIK, id: 'cal-a', glasses: undefined, colors: {...EMRE_SIK.colors, top: '#b8d3e2', topSh: '#8fb0c4'}} : {...KEREM_TAKIM, id: 'cal-b', stubble: 0, colors: {...KEREM_TAKIM.colors, hair: '#7a5236', hairSh: '#533420', hairHi: '#a87850', top: '#e6c9a0', topSh: '#c09f72'}}}
			pose={{id: 'alkis', name: 'Alkışlar', head: {pitch: 3 * Math.sin(t * 3 + k)}, r: arm, l: arm}} expr={DREAM} view={x < 540 ? 38 : -38} x={x} y={y + 4 * Math.sin(t * 7 + k)} s={1.02} blur={2.5} />
	);
};
const Yuruyus: React.FC<{t: number}> = ({t}) => {
	const u = range(t, at('yuru'), at('masa'));
	const lt = t - at('yuru');
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${1.02 + 0.07 * u})`, transformOrigin: '540px 1100px'}}>
				<DreamOffice f={t * 30} />
				{[[250, 600], [110, 640], [830, 600], [970, 640]].map(([x, y], i) => <Calisan key={i} x={x} y={y} k={i} t={lt} />)}
			</AbsoluteFill>
			<Person c={KEREM_TAKIM} pose={{...walkCycle(lt * 0.62), view: 0, head: {yaw: 4 * Math.sin(lt * 1.4), pitch: -3}}} expr={DREAM} view={-6} x={360} y={580 - 40 * u} s={1.48 + 0.24 * u}><Tie c="#b8402f" sh="#7f2a1f" /></Person>
			<Person c={EMRE_SIK} pose={{...walkCycle(lt * 0.62 + 0.5), view: 0, head: {yaw: -10 * smooth01(range(lt, 1.2, 1.7)), pitch: -3}}} expr={DREAM} view={6} x={725 + 10 * u} y={590 - 40 * u} s={1.48 + 0.24 * u}><Tie c="#3f7f8c" sh="#2a5762" /></Person>
			<Alkis f={lt * 26 + 34} />
			<Isik c="#ffdf9e" a={0.4} at="50% 10%" />
		</AbsoluteFill>
	);
};
/** masa: isimlik + tavandan akan bitmeyen kahve */
const MasaPlan: React.FC<{t: number}> = ({t}) => {
	const lt = t - at('masa');
	const f = t * 30;
	const pour = easeIn(range(lt, 0.35, 0.6));
	const fill = easeOut(range(lt, 0.6, 1.5));
	const over = easeOut(range(lt, 1.55, 2.6));
	const surf = 1220 - 170 * fill;
	return (
		<AbsoluteFill style={{transform: `scale(${1.04 + 0.05 * easeInOut(range(lt, 0, 3))})`, transformOrigin: '540px 1200px'}}>
			<DreamOffice f={f} blur={8} />
			<Layer>
				<defs>
					<linearGradient id="s2-dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9794a" /><stop offset="1" stopColor="#74431f" /></linearGradient>
					<linearGradient id="s2-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b0" /><stop offset="0.5" stopColor="#e3ae38" /><stop offset="1" stopColor="#a8701a" /></linearGradient>
				</defs>
				<g transform="translate(540 1200) scale(0.9) translate(-548 -1200)">
				<rect x={-60} y={1270} width={W + 140} height={860} fill="url(#s2-dsk)" /><rect x={-60} y={1270} width={W + 140} height={14} fill="#e0a673" />
				{/* isimlik */}
				<ellipse cx={400} cy={1392} rx={370} ry={26} fill="#3b1f0c" opacity={0.35} />
				<path d="M60 1386 L96 1120 H704 L740 1386 Z" fill="url(#s2-gold)" stroke="#fff3c4" strokeWidth={5} /><path d="M92 1364 L122 1142 H678 L708 1364 Z" fill="#2b2119" />
				<g fontFamily={SANS} textAnchor="middle"><text x={400} y={1240} fontSize={92} fontWeight={900} fill="#ffe08a" letterSpacing={6}>KEREM</text><text x={400} y={1318} fontSize={44} fontWeight={700} fill="#fff6da">Müdür Gibi Bir Şey</text></g>
				<g transform={`translate(${-420 + 1400 * range(lt, 0.3, 1.1)} 0)`} opacity={0.35}><path d="M60 1386 L150 1120 H210 L120 1386 Z" fill="#fff" /></g>
				{/* kupa */}
				{over > 0 ? <ellipse cx={890} cy={1420} rx={190 * over} ry={36 * over} fill="#5a2f14" opacity={0.85} /> : null}
				<path d="M980 1090 Q1064 1090 1056 1170 Q1050 1244 972 1244" stroke="#fffaf0" strokeWidth={28} fill="none" />
				<path d="M780 1030 H1000 L984 1392 Q980 1412 960 1412 H820 Q800 1412 796 1392 Z" fill="#fffaf0" /><path d="M930 1030 H1000 L984 1392 Q980 1412 960 1412 H910 Z" fill="#e8d9bd" opacity={0.7} />
				<text x={888} y={1262} textAnchor="middle" fontFamily={SANS} fontSize={62} fontWeight={900} fill="#d98a2e">∞</text>
				<ellipse cx={890} cy={1030} rx={110} ry={26} fill="#e4d3b4" />
				{fill > 0.55 ? <ellipse cx={890} cy={1030 + (surf - 1050) * 0.12} rx={104} ry={23} fill="#4a2510" /> : null}
				{over > 0 ? [-1, 1].map((k) => <path key={k} d={`M${890 + k * 98} 1036 Q${890 + k * 104} ${1036 + 190 * over} ${890 + k * 88} ${1036 + 366 * over}`} stroke="#5a2f14" strokeWidth={20} strokeLinecap="round" fill="none" />) : null}
				{pour > 0 ? <path d={`M${878} -260 C${868 + 6 * Math.sin(f / 3)} 300 ${892 + 6 * Math.cos(f / 4)} 700 880 ${-60 + 1092 * pour} H904 C${914 + 6 * Math.cos(f / 4)} 700 ${890 + 6 * Math.sin(f / 3)} 300 906 -260 Z`} fill="#5a2f14" /> : null}
				{pour >= 1 ? <path d="M886 -260 C878 300 896 700 888 1028" stroke="#a8683a" strokeWidth={5} fill="none" opacity={0.7} /> : null}
				<g opacity={0.6 * fill}><Steam x={890} y={1000} f={f} s={1.7} /></g>
				</g>
			</Layer>
			<Isik c="#ffdf9e" a={0.35} at="50% 10%" />
		</AbsoluteFill>
	);
};
const KartPlan: React.FC<{t: number}> = ({t}) => {
	const lt = t - at('kart');
	const f = t * 30;
	const down = easeOut(range(lt, 0.2, 3.3));
	const open = smooth01(range(lt, 0.5, 1.5));
	const wet = smooth01(range(lt, 2.6, 4.1));
	const y = -190 + 750 * down + 8 * Math.sin(lt * 2.6) * down;
	return (
		<AbsoluteFill style={{transform: `scale(${1.03 + 0.09 * easeInOut(range(lt, 0, 4.9))})`, transformOrigin: '540px 800px'}}>
			<DreamOffice f={f} blur={9} />
			<Layer><Rays x={540} y={y} f={f} n={14} len={1100} color="#ffe08a" opacity={0.42} /></Layer>
			<Person c={KEREM_TAKIM} pose={{...lerpPose(HOPE, CATCH, open), head: {pitch: -9 + 2 * down}}} expr={{...AWE, look: [0, -2.4 + 0.8 * down], eyeOpen: 1.3 - 0.1 * wet}} blink={lt > 2.3 && lt < 2.43 ? 1 : 0} view={0} shadow={false} x={540} y={860 + 6 * Math.sin(lt * 1.6)} s={2.75}><Tie c="#b8402f" sh="#7f2a1f" /></Person>
			{/* iki sevinç yaşı (yüzün önünde) */}
			<Layer><g opacity={0.9}>{[-1, 1].map((k) => { const d = range(lt, 3.1 + (k > 0 ? 0.35 : 0), 4.6); return d > 0 ? <path key={k} d={`M${540 + k * 50} ${1002 + 44 * d} q-9 16 0 22 q9 -6 0 -22 Z`} fill="#dff4ff" stroke="#8fc3dd" strokeWidth={2} /> : null; })}</g>
				<YemekKarti x={540} y={y} rot={-7 + 5 * Math.sin(lt * 1.9) * (1 - 0.6 * down)} s={0.98} />
				{Array.from({length: 12}, (_, i) => { const u = (lt * 0.5 + i * 0.083) % 1; const a = i * 2.4; return <path key={i} transform={`translate(${540 + Math.cos(a) * (230 + 90 * u)} ${y + Math.sin(a) * (150 + 70 * u)}) scale(${1.5 * Math.sin(u * Math.PI)})`} d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill="#fff6cf" />; })}
			</Layer>
			<Isik c="#ffe9a8" a={0.22} at="50% 20%" />
		</AbsoluteFill>
	);
};

export const B4Sahne2: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B4S2, b: keyof typeof B4S2) => f >= B4S2[a] && f < B4S2[b];
	const bl = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const kt = talkAt(L, 'kerem', f);
	const et = talkAt(L, 'emre', f);
	const push = (a: keyof typeof B4S2, b: keyof typeof B4S2, z = 0.05) => 1 + z * easeInOut(range(t, at(a), at(b)));
	const sway = Math.sin(t * 1.7);
	const lean = smooth01(range(t, 0.2, 0.8));
	const side = smooth01(range(t, 0.05, 0.25)) * (1 - smooth01(range(t, 0.55, 0.8))); // etrafı kollar
	const warm = easeIn(range(t, lineEnd(L[3]) - 0.9, at('yuru')));
	const flash = Math.max(easeIn(range(t, at('yuru') - 0.35, at('yuru'))) * (t < at('yuru') ? 1 : 0), t >= at('yuru') ? 1 - easeOut(range(t, at('yuru'), at('yuru') + 0.5)) : 0);
	const ePose = (h: Pose['head']): Pose => ({...TEA_L, head: h, l: {...TEA_L.l, h: [-0.2, 0.32 + 0.012 * sway, 0.6]}});
	const kPose = (h: Pose['head']): Pose => ({...TEA_R, head: h, r: {...TEA_R.r, h: [-0.2, 0.32 - 0.012 * sway, 0.6]}});
	const dream = f >= B4S2.yuru && f < B4S2.kerem2;
	const pop = easeIn(range(t, at('patla'), at('kerem2'))); // hayal balonu söner
	const real2 = f >= B4S2.patla;
	const k2 = t - at('patla');
	const lower = easeInOut(range(k2, 1.75, 2.35));
	const toEmre = smooth01(range(k2, 2.5, 2.8));
	const smile = lineEnd(L[8]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('ikili', 'emre1') ? (
				<AbsoluteFill style={{transform: `scale(${push('ikili', 'emre1', 0.05)})`, transformOrigin: '540px 900px'}}>
					<Balcony f={f} blur={3} />
					<Person c={KEREM_EV} pose={{...TEA_R, head: {yaw: 24, pitch: 5 + 2 * sway}}} expr={CARE} blink={bl(0.95)} view={16} shadow={false} x={262} y={660 + Math.sin(f / 24) * 3} s={2.2} />
					<Person c={EMRE} pose={{...TEA_L, lean: -5 * lean, head: {yaw: -12 + 44 * side, pitch: 6, roll: -5 * lean}}} expr={side > 0.5 ? {...PLOT, look: [2, 0]} : PLOT} talk={et} blink={bl(1.7)} view={-16} shadow={false} x={820 - 80 * lean} y={670 + 14 * lean + Math.sin(f / 26 + 2) * 3} s={2.2} />
					<Masa />
				</AbsoluteFill>
			) : null}
			{shot('emre1', 'kerem1') ? <Tekli c={EMRE} f={f} view={-14} push={push('emre1', 'kerem1', 0.07)} talk={et} blink={bl(3.35, 4.7)} pose={ePose({yaw: -8, pitch: 4 + 2 * sway, roll: -4})} expr={PLOT} /> : null}
			{shot('kerem1', 'emre2') ? <Tekli c={KEREM_EV} f={f} view={16} push={push('kerem1', 'emre2', 0.03)} talk={kt} blink={bl(6.4)} pose={kPose({yaw: 14, pitch: 4, roll: 4 * smooth01(range(t, 5.4, 5.7))})} expr={CARE} /> : null}
			{shot('emre2', 'yuru') ? (
				<AbsoluteFill>
					<Tekli c={EMRE} f={f} view={-14 + 10 * smooth01(range(t, 7.7, 8.1))} push={push('emre2', 'yuru', 0.12)} talk={et} blink={bl(6.85, 7.85)} pose={ePose({yaw: -8 + 8 * smooth01(range(t, 7.7, 8.1)), pitch: 4 - 9 * smooth01(range(t, 7.8, 8.4)), roll: 3 * sway})} expr={t < 7.75 ? {...PLOT, brows: [-7, -7, 0, 0]} : {...DREAM, look: [0, -1.6], eyeOpen: 1.05}} />
					<Isik c="#ffcf7a" a={0.75 * warm} at="50% 15%" />
				</AbsoluteFill>
			) : null}
			{real2 ? (
				<Tekli c={KEREM_EV} f={f} view={16 - 6 * lower} push={1 + 0.07 * easeInOut(range(k2, 0.3, 4.8))} talk={kt} blink={bl(at('patla') + 1.3, at('patla') + 2.55)}
					pose={{...lerpPose({...SIP_R, head: {pitch: -3, yaw: 2 - 26 * smooth01(range(k2, 0.45, 0.7)) * (1 - toEmre)}}, kPose({yaw: 14 * toEmre - 24 * (1 - toEmre), pitch: 4}), lower), head: {yaw: 2 - 26 * smooth01(range(k2, 0.45, 0.7)) * (1 - toEmre) + 12 * toEmre, pitch: -2 + 5 * toEmre}}}
					expr={k2 < 1.7 ? {...CARE, eyeOpen: 1.42, look: [k2 > 0.5 ? -1.6 : 0, 0], brows: [-8, -8, 0, 0]} : toEmre < 0.5 ? {...CARE, eyeOpen: 0.95, look: [-1, 1]} : t < smile + 0.1 ? {...CARE, eyeOpen: 0.95, look: [2, 0], brows: [2, 2, 0, 1.5]} : {...CARE, eyeOpen: 1, look: [2, 0], brows: [1, -2, 0, 1]}} />
			) : null}
			{dream ? (
				<AbsoluteFill style={real2 ? {clipPath: `circle(${1120 * (1 - pop)}px at 540px 780px)`} : undefined}>
					{shot('yuru', 'masa') ? <Yuruyus t={t} /> : null}
					{shot('masa', 'kart') ? <MasaPlan t={t} /> : null}
					{f >= B4S2.kart ? <KartPlan t={t} /> : null}
				</AbsoluteFill>
			) : null}
			{flash > 0 ? <AbsoluteFill style={{background: '#fff3d2', opacity: flash}} /> : null}
			{f < B4S2.yuru || f >= B4S2.patla ? <Grade vignette={0.35} /> : null}
			<Subtitle lines={L} f={f} bottom={330} cuts={[B4S2.emre1, B4S2.kerem1, B4S2.emre2, B4S2.yuru, B4S2.masa, B4S2.kart, B4S2.son]} />
			<DialogAudio lines={L} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={0} to={7.9} v={0.4} fin={0.05} fout={0.3} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={7.6} to={at('yuru') + 0.1} skip={1} v={0.4} fin={0.3} fout={0.5} />
			<Bed dir="ev-genci-3/sfx" src="epik.mp3" from={at('yuru') - 0.35} to={at('patla') + 0.03} v={0.2} fin={0.3} fout={0.04} />
			<Bed dir="ev-genci-1/sfx" src="mezuniyet-alkis.mp3" from={at('yuru')} to={at('masa') + 0.1} v={0.22} fin={0.3} fout={0.2} />
			<Bed dir="ev-genci-1/sfx" src="cay-dokme.mp3" from={at('masa') + 0.45} to={at('kart') + 0.05} v={0.4} fin={0.05} fout={0.15} />
			<Bed dir="ev-genci-3/sfx" src="plak.mp3" skip={0.25} from={at('patla') - 0.02} to={at('patla') + 0.7} v={0.3} />
			<Bed dir="ev-genci-3/sfx" src="balkon.mp3" from={at('patla') + 0.1} to={at('son')} skip={2.5} v={0.4} fin={0.1} fout={0.05} />
		</AbsoluteFill>
	);
};

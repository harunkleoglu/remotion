// "Yıllar neden hızlanıyor?" · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop, Puff} from '../BlindSpot/Shots';
import {Txt} from '../Bread/Hooks';
import {rnd} from '../Bread/parts';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {CAN} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {Pose, POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Confetti, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {YINE} from './Hooks';
import {Agac, Fisek, Isiklar, KutuArka, KutuKapak, KutuOn, MERT_KIS, Resim, Salon, Sus, susYeri, Yaprak} from './parts';

const SMILE = EXPRESSIONS[1];
const RENK = ['#e8b23c', '#d8433f', '#4a8fd0', '#f3efe6'];
const KONFETI = ['#ffd34f', '#ff6b5e', '#7fd6a0', '#7cc4ff', '#fff'];
const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
export const Shade: React.FC<{a?: number}> = ({a = 1}) => <AbsoluteFill style={{opacity: a, background: 'linear-gradient(180deg, rgba(16,14,30,0.88) 0%, rgba(16,14,30,0.55) 22%, rgba(0,0,0,0) 36%)'}} />;
const Tel: React.FC<{f: number}> = ({f}) => <Layer><Isiklar x0={-20} y0={60} x1={560} y1={50} n={8} f={f} r={13} /><Isiklar x0={540} y0={50} x1={1100} y1={70} n={8} f={f + 20} r={13} /></Layer>;
const KUTU_SUS: Sus[] = [{t: 0.3, u: -0.3, c: RENK[1]}, {t: 0.5, u: 0.5, c: RENK[0]}, {t: 0.62, u: -0.5, c: RENK[2]}, {t: 0.78, u: 0.1, c: RENK[1]}];

/** Sahne içi kesmeler: [başlangıç, bitiş, ölçek, odak x, odak y, ekrandaki y, bitiş ölçeği]. Aralık dışında geniş plan. Sahnenin kenarı görünmez. */
export type Kesme = [number, number, number, number, number, number, number?];
export const Kadraj: React.FC<{f: number; plan: Kesme[]; children: React.ReactNode}> = ({f, plan, children}) => {
	const k = plan.find(([a, b]) => f >= a && f < b);
	const z = k ? mix(k[2], k[6] ?? k[2] + 0.06, (f - k[0]) / (k[1] - k[0])) : 1;
	const sinir = (v: number, boy: number) => Math.min(0, Math.max(boy - boy * z, v));
	const x = k ? sinir(540 - k[3] * z, 1080) : 0;
	const y = k ? sinir(k[5] - k[4] * z, 1920) : 0;
	return <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${z})`}}>{children}</AbsoluteFill>;
};

// ---------------------------------------------------------------- 1 · ağaç kutuya sığmıyor
const M1 = {x: 290, y: 600, s: 2.2};
export const PAT = 70; // ağacın geri fırladığı kare ("Nasıl")
export const KAPAN = 33;
/** Ağacın kutudaki yüksekliği: 0 dışarıda … 1 içeride */
const batma = (f: number) => (f < PAT ? easeInOut(range(f, 11, 29)) : 1 - easeOut(range(f, PAT, PAT + 5)));
const mertAt = (f: number, l: [number, number], r: [number, number], o: Pose, hl: 'open' | 'relaxed' = 'open') => reach(MERT_KIS, M1, o, {
	l: {p: l, z: 110, hand: hl, pole: [0.8, 1, -0.3], dir: [0.3, -0.9, 0.2]}, r: {p: r, z: 110, hand: 'open', pole: [1, 0.6, -0.3], dir: [0.2, -0.9, 0.2]},
});
// kapanan kutu yakından zorlanıyor → geniş planda patlıyor → kamera Mert ile ağacın tepesine hızla yaklaşıyor
const KUTU_PLAN: Kesme[] = [[42, PAT - 1, 1.6, 750, 1450, 1350, 1.7], [PAT + 5, PAT + 11, 1, 480, 830, 860, 1.42], [PAT + 11, 200, 1.42, 480, 830, 860, 1.5]];
export const Kutu: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const d = batma(f);
	const kapak = f < PAT ? easeIn(range(f, 27, KAPAN)) : 0;
	const titre = range(f, 52, PAT - 1) * (f < PAT ? 1 : 0);
	const kx = Math.sin(f * 2.6) * 7 * titre;
	const wob = impulse(f, PAT + 5) * 9;
	const it = range(f, 5, 11) * (1 - range(f, 34, 42)); // eller tepede: iter
	const sil = range(f, 38, 46) * (1 - range(f, PAT - 4, PAT)); // ellerini çırpar
	const sok = f >= PAT ? 1 : 0;
	const yStar = 700 + d * 700;
	const clap = Math.abs(Math.sin((f - 40) / 2.6)) * 26;
	const base = {l: [545, 1105] as [number, number], r: [100, 1120] as [number, number]};
	const go = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
	let l = go(base.l, [716, yStar - 30], easeInOut(it));
	let r = go(base.r, [610, yStar + 30], easeInOut(it));
	l = go(l, [350 + clap, 1090], easeInOut(sil)); r = go(r, [300 - clap, 1096], easeInOut(sil));
	if (sok) { const j = impulse(f, PAT) * 60; l = [560 + j * 0.3, 1060 - j]; r = [96, 1080 - j]; }
	const M = mertAt(f, l, r, {...POSES.ayakta, view: 24 + it * 10, lean: it * (4 + d * 9) - (sok ? 5 * Math.exp(-(f - PAT) / 14) : 0), head: {yaw: 12 - sil * 26, pitch: 2 + it * d * 12, roll: -4 + sil * 6 + (sok ? Math.sin(f / 9) * 2 : 0)}, shrug: f < 6 || sok ? 7 : 0});
	const expr = f < 8 ? YINE : f < 36 ? E('İtiyor', 0.8, [2, 2], [3, 3, -2, 0], 'side') : f < 56 ? {...SMILE, look: [0, 0] as [number, number]} : f < PAT ? E('Şüphe', 1.05, [3, 1], [-4, 2, 0, 0], 'side') : YINE;
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Kadraj f={f} plan={KUTU_PLAN}><Cam z={1 + 0.0004 * f + impulse(f, PAT) * 0.025} cx={620} cy={1000}>
				<Salon f={f} />
				<Layer>
					<defs><clipPath id="yy-agiz"><rect x={-60} y={-60} width={1200} height={1515} /></clipPath></defs>
					<KutuArka x={750 + kx} y={1450} s={1.08} ac={1 - kapak} />
					<g clipPath="url(#yy-agiz)"><Agac x={752 + kx} y={690 + d * 800 - impulse(f, PAT + 3) * 34} s={1.16} rot={5 * (1 - d) + wob * 0.6} sway={wob} saksi={false} f={f} isik={f < 9 || f > PAT + 3} sus={KUTU_SUS} /></g>
				</Layer>
				<Actor c={MERT_KIS} pose={M.pose} expr={expr} blink={blinkAt(f, 39, 100)} x={M1.x} y={M1.y} s={M1.s} />
				<Layer>
					<KutuOn x={750 + kx} y={1450} s={1.08} ac={1 - kapak} />{kapak > 0.5 ? <KutuKapak x={750 + kx} y={1450} s={1.08} k={range(kapak, 0.5, 1)} zipla={titre * Math.abs(Math.sin(f * 1.7)) * 14} /> : null}
				</Layer>
				{f >= PAT ? <Confetti n={46} seed="pat" f={(f - PAT) * 5 + 40} colors={KONFETI} fall={3} size={1.1} /> : null}
			</Cam></Kadraj>
			<Shade /><Tel f={f} />
			{cover ? null : <Txt top={210} a="YİNE Mİ" b="YILBAŞI?" size={140} />}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · geçen yılbaşı var, 11 Mart yok
export const FOTO = 19, TAKVIM = 88, DURDU = 124, BOSLUK = 150;
const Sapka: React.FC<{c: string}> = ({c}) => <g transform="rotate(-9)"><path d="M-27 12 L0 -66 L27 12 Q0 22 -27 12 Z" fill={c} /><path d="M-19 -8 Q0 0 18 -10 M-11 -32 Q0 -26 10 -34" stroke="#fff" strokeWidth={5} fill="none" /><circle cy={-68} r={10} fill="#fff" /></g>;
const AYLAR = ['ARALIK', 'OCAK', 'ŞUBAT', 'MART'];
const Cerceve: React.FC<{x: number; y: number; s?: number; rot?: number; children?: React.ReactNode; bos?: boolean; alt?: string; q?: number}> = ({x, y, s = 1, rot = 0, children, bos, alt, q = 0}) => (
	<div style={{position: 'absolute', left: x - 330, top: y - 320, width: 660, height: 640, transform: `rotate(${rot}deg) scale(${s})`, background: '#fbf7ee', borderRadius: 14, boxShadow: '0 24px 60px rgba(0,0,0,.5)'}}>
		<div style={{position: 'absolute', left: 34, top: 34, width: 592, height: 486, overflow: 'hidden', background: bos ? '#d9d2c4' : '#2b2436'}}>
			{children}
			{bos ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 330, color: '#a59c8b', transform: `scale(${q})`}}>?</div> : null}
		</div>
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#3a322c'}}>{alt}</div>
	</div>
);
export const Hatirla: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const git = easeIn(range(f, TAKVIM - 7, TAKVIM));
	const gun = Math.min(1, (f - TAKVIM - 4) / (DURDU - TAKVIM - 4));
	const n = Math.max(0, Math.round(easeOut(gun) * 70)); // 31 Aralık'tan 11 Mart'a 70 gün
	const dt = new Date(Date.UTC(2025, 11, 31 + n));
	const gunAdi = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'][dt.getUTCDay()];
	const ay = AYLAR[(dt.getUTCMonth() + 1) % 12];
	const donuyor = f >= TAKVIM + 4 && f < DURDU;
	const bos = pop(f, BOSLUK);
	const dusun = f >= DURDU + 6;
	const el = reach(MERT_KIS, {x: 540, y: 1010, s: 2.35}, {...POSES.ayakta, view: 0, head: {pitch: f < 14 ? 0 : -9, yaw: f < 14 ? 0 : f < TAKVIM ? 0 : dusun ? 14 + Math.sin(f / 13) * 5 : -12, roll: Math.sin(f / 11) * 3 + (dusun ? 5 : 0)}, }, {
		r: f < 16 ? {p: [300, mix(1500, 1190, easeOut(range(f, 0, 4)))], z: 170, hand: 'open', pole: [1, 0.6, -0.3], dir: [0, -1, 0.1]} : dusun ? {p: [525, 1290], z: 95, hand: 'fist', pole: [1, 0.9, -0.2]} : {p: [330, 1560], z: 70, hand: 'relaxed'},
		l: {p: [750, 1560], z: 70, hand: 'relaxed'},
	});
	const kol = {h: [0.16, 0.2, 0.5], pole: [0.6, 1, -0.4], hand: 'open', dir: [0.75, -0.5, 0.3], palm: [0, -0.6, 1]} as const;
	const silk: Pose = {...POSES.omuz, r: {...kol, h: [...kol.h], pole: [...kol.pole], dir: [...kol.dir], palm: [...kol.palm]}, l: {...kol, h: [...kol.h], pole: [...kol.pole], dir: [...kol.dir], palm: [...kol.palm]}, head: {roll: 7 + Math.sin(f / 7) * 2, yaw: 8}, shrug: 9 + Math.sin(f / 5) * 1.5};
	const parti = Math.sin(f / 4);
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Cam z={1 + f * 0.00035} cy={900}>
				<Salon f={f + 130} blur={10} />
				<Actor c={MERT_KIS} pose={f > 180 ? silk : el.pose} expr={f < 16 ? E('Dur', 1.15, [0, 0], [-3, -3, 0, 0], 'neutral') : f < TAKVIM ? {...SMILE, look: [0, -2]} : f < DURDU ? E('Takip', 1.2, [-1.6, -2], [-5, -5, 1, 0], 'side') : f < 180 ? E('Arıyor', 1, [f % 50 < 25 ? 2.2 : -2, -2], [-5, 2, 1, 2], 'side') : E('Bilmiyor', 1.2, [0, 0], [-6, -6, 2, -3], 'side')} blink={blinkAt(f, 40, 132, 176)} x={540} y={1010} s={2.35} />
			</Cam>
			<Shade a={0.75} /><Tel f={f + 130} />
			{f >= FOTO && f < TAKVIM ? (
				<Cerceve x={540 - git * 900} y={590 + (1 - easeOut(range(f, FOTO, FOTO + 7))) * -900} rot={-3 + Math.sin(f / 16) * 1.2 - git * 12} alt="Geçen yılbaşı">
					<div style={{position: 'absolute', left: -244, top: -330, width: 1080, height: 1920, transform: 'scale(.86)', transformOrigin: '540px 560px'}}>
						<Salon f={f * 2} blur={8} />
						<Actor c={CAN} pose={{...POSES.ayakta, view: -10, head: {roll: -5 + parti * 5, yaw: -6}, l: {h: [0.25, -0.62 + parti * 0.08, 0.3], pole: [1, 0.3, -0.4], hand: 'fist'}}} expr={SMILE} blink={blinkAt(f, 60)} headFront={<Sapka c="#4a8fd0" />} x={705} y={470 + parti * 9} s={2.3} />
						<Actor c={MERT_KIS} pose={{...POSES.ayakta, view: 10, head: {roll: 5 - parti * 5, yaw: 6}, r: {h: [0.25, -0.6 - parti * 0.08, 0.3], pole: [1, 0.3, -0.4], hand: 'fist'}}} expr={{...SMILE, eyeOpen: 0.9}} talk={0.4 + parti * 0.3} headFront={<Sapka c="#ffd34f" />} x={385} y={470 - parti * 9} s={2.3} />
						<Confetti n={60} seed="foto" f={f * 2} colors={KONFETI} fall={3} />
					</div>
				</Cerceve>
			) : null}
			{f >= TAKVIM ? (
				<Layer>
					<g transform={`translate(${mix(540, 292, easeInOut(range(f, BOSLUK - 12, BOSLUK)))} ${570 - (1 - easeOut(range(f, TAKVIM, TAKVIM + 6))) * 800}) scale(${1 + impulse(f, DURDU) * 0.1})`}>
						<Yaprak x={10} y={12} s={1.75} gun="" ay="" /><Yaprak x={0} y={0} s={1.75} gun={String(dt.getUTCDate())} ay={ay} alt={gunAdi} />
						{donuyor ? [0, 1].map((i) => { const k = ((f * 0.34 + i * 0.5) % 1); return <g key={i} transform={`translate(0 ${-250}) scale(1 ${1 - k * 1.9})`} opacity={0.9}><rect x={-192} y={105} width={384} height={385} rx={14} fill="#fbf7ee" stroke="#d8cfbd" strokeWidth={4} /></g>; }) : null}
						<rect x={-205} y={-262} width={410} height={26} rx={10} fill="#3c2620" />{[-120, 120].map((x) => <circle key={x} cx={x} cy={-249} r={9} fill="#cbb894" />)}
					</g>
				</Layer>
			) : null}
			{f >= BOSLUK - 1 ? <Cerceve bos x={770} y={600} s={0.72 * bos} rot={4} alt="11 Mart" q={1 + Math.sin(f / 6) * 0.05} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · pamuk sakal
export const SAKAL = 44;
export const Yas: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const t = Math.max(0, f - SAKAL);
	const fall = Math.min(230, t * t * 0.85);
	const sakal = (
		<g transform={`translate(${t * 0.8} ${fall}) rotate(${t * 2.2} 0 90)`}>
			{Array.from({length: 38}, (_, i) => { const a = (i / 37) * Math.PI; const k = i % 3; return <circle key={i} cx={Math.cos(a) * (35 - k * 11)} cy={72 + Math.sin(a) * (54 - k * 15)} r={12 + rnd(i, 3) * 5} fill={['#ffffff', '#f1f0ec', '#e6e4df'][k]} />; })}
			<path d="M-17 76 Q-8 68 0 75 Q8 68 17 76 Q9 82 0 78 Q-9 82 -17 76 Z" fill="#fff" />
		</g>
	);
	const bak = f >= SAKAL;
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Cam z={1.02 + f * 0.0007} cy={820}>
				<Salon f={f} blur={12} />
				<Actor c={CAN} pose={{...POSES.ayakta, view: -26, lean: 4, head: {yaw: -16, roll: 5 + Math.sin(f / 6) * 3}}} expr={{...SMILE, look: [-2, 0]}} blink={blinkAt(f, 30, 70)} x={905 + (1 - easeOut(range(f, 26, 38))) * 520} y={690} s={2.9} />
				<Actor c={MERT_KIS} pose={{...POSES.ayakta, view: 4, bend: bak ? 0 : 3, head: {pitch: bak ? 14 * easeOut(range(t, 0, 7)) - 14 * easeInOut(range(t, 18, 26)) : 4, roll: bak ? 0 : Math.sin(f / 9) * 4, yaw: easeInOut(range(t, 18, 26)) * 20}, shrug: bak ? 5 : 0}} expr={bak ? (t < 20 ? E('Düştü', 1.25, [0, 2], [-6, -6, 2, 0], 'o') : E('Ayıp', 0.75, [2.4, 0], [2, 2, 0, 0], 'side')) : E('Yaşlı', 0.6, [0, 1.2], [-2, -2, 1, -5], 'side')} blink={blinkAt(f, 16, 58)} headFront={fall < 229 ? sakal : undefined} x={400} y={560} s={4} />
			</Cam>
			<Shade a={0.7} /><Tel f={f} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · iki ip: farklı günler, aynı günler
export const AS = [8, 17, 26, 35, 44, 53];
export const SIKIS = 132; // "daha kısa"
const GUNLER = ['PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT'];
export const Gunler: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k = easeInOut(range(f, SIKIS, SIKIS + 12));
	const kart = (i: number, y: number, same: boolean) => {
		const a = pop(f, AS[i] + (same ? 3 : 0));
		if (a <= 0) return null;
		const x0 = 122 + i * 167;
		const x = same ? mix(x0, 130 + i * 15, k) : x0;
		const rot = Math.sin(f / 13 + i * 1.7) * 2.2 + (same ? impulse(f, SIKIS + 11) * 6 : 0);
		return (
			<g key={i} transform={`translate(${x} ${y + Math.sin(((x - 0) / 1080) * Math.PI) * 26}) rotate(${rot}) scale(${a}) translate(0 ${same ? 0 : -Math.abs(impulse(f, 74 + i * 9)) * 26})`}>
				<rect x={-72} y={8} width={144} height={206} rx={10} fill={same ? '#d3d0c9' : '#fff8ea'} stroke={same ? '#98948b' : '#e0c79a'} strokeWidth={3} /><Resim k={same ? 0 : i + 1} /><text y={194} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={36} fill={same ? '#6e6a63' : '#a8323a'}>{GUNLER[i]}</text>
				<rect x={-9} y={-16} width={18} height={44} rx={4} fill="#c69763" stroke="#8a5c33" strokeWidth={2} />
			</g>
		);
	};
	const ip = (y: number) => <path d={`M-20 ${y} Q540 ${y + 54} 1100 ${y}`} stroke="#e9dccb" strokeWidth={5} fill="none" />;
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Cam z={1 + f * 0.0006} cy={760}>
			<Salon f={f} blur={12} />
			<Shade a={0.9} />
			<Actor c={MERT_KIS} pose={{...POSES.ayakta, view: -6, head: {pitch: -10, yaw: f < 70 ? Math.sin(f / 14) * 16 : -14, roll: k * 6}}} expr={k > 0.6 ? E('Bu kadar mı', 1.3, [-1.4, -1.4], [-7, -7, 2, 0], 'o') : E('Bakıyor', 1, [f < 70 ? Math.sin(f / 14) * 2 : -1.4, -2], [-3, -3, 1, 0], 'neutral')} blink={blinkAt(f, 60, 118)} x={620} y={1130} s={2.2} />
			<Layer>
				{ip(430)}{GUNLER.map((_, i) => kart(i, 430, false))}
				{ip(800)}{GUNLER.map((_, i) => kart(i, 800, true))}
			</Layer>
			<Pill y={330} t="HER GÜN FARKLI" bg="#ffd34f" size={46} a={pop(f, 30)} />
			<Pill y={704} t="HEP AYNI" bg="#c9c6bf" size={46} a={pop(f, 60)} />
			{k > 0.4 ? <Pill y={905} x={610} t="kısacık hatırlanıyor" bg="#a8323a" ink="#fff" size={44} a={pop(f, SIKIS + 12)} /> : null}
			</Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · bitmeyen gün, kalmayan gün
export const GERI = 127, YOK = 184;
// geniş → tekleyen saniye ibresi → kapanan göz → geniş: saat uzuyor
const OFIS_PLAN: Kesme[] = [[34, 65, 1.95, 540, 540, 880, 2.1], [65, 94, 1.75, 520, 1010, 900, 1.95]];
const Ofis: React.FC<{f: number}> = ({f}) => {
	const esne = easeInOut(range(f, 94, 124)); // saat sakız gibi uzar
	const tik = Math.floor(f / 30);
	const geri = Math.exp(-((f % 30) / 5)) * Math.cos((f % 30) * 0.9);
	const sn = tik * 6 - geri * 6 * (f % 60 < 30 ? 1 : 1.9);
	const at = {x: 540, y: 840, s: 2.6};
	const dus = easeInOut(range(f, 20, 110));
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: -8, lean: 10 + dus * 6, bend: -5, head: {pitch: 12 + dus * 6 + Math.sin(f / 15) * 2, roll: -13, yaw: 6}}, {
		r: {p: [455, 1130 + dus * 26], z: 118, hand: 'fist', pole: [1, 0.9, -0.1]}, l: {p: [770, 1365], z: 130, hand: Math.floor(f / 5) % 3 ? 'relaxed' : 'open', pole: [1, 0.6, -0.3], dir: [-0.7, 0.2, 0.6]},
	});
	return (
		<AbsoluteFill style={{background: '#7d8688'}}><Kadraj f={f} plan={OFIS_PLAN}>
			<Layer>
				<defs><linearGradient id="yy-ofis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b7478" /><stop offset="1" stopColor="#9aa19f" /></linearGradient></defs>
				<rect width={1080} height={1920} fill="url(#yy-ofis)" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 300 + 90} 0 V1400`} stroke="#5f686b" strokeWidth={5} opacity={0.5} />)}
				<g transform={`translate(540 540) scale(${1 + esne * 0.62} ${1 - esne * 0.2})`}>
					<ellipse cx={8} cy={14} rx={226} ry={226} fill="#000" opacity={0.2} /><circle r={222} fill="#2e3436" /><circle r={198} fill="#f3f1ea" />
					{Array.from({length: 12}, (_, i) => <path key={i} d="M0 -180 V-154" stroke="#2e3436" strokeWidth={i % 3 ? 6 : 13} transform={`rotate(${i * 30})`} />)}
					<path d="M0 22 V-96" stroke="#2e3436" strokeWidth={16} strokeLinecap="round" transform="rotate(68)" /><path d="M0 26 V-146" stroke="#2e3436" strokeWidth={11} strokeLinecap="round" transform="rotate(96)" /><path d="M0 40 V-164" stroke="#c23a3a" strokeWidth={6} strokeLinecap="round" transform={`rotate(${200 + sn})`} /><circle r={14} fill="#c23a3a" />
				</g>
			</Layer>
			<Actor c={MERT_KIS} pose={M.pose} expr={E('Sıkıldı', 0.55 - dus * 0.14, [0, -1.4 + dus * 2], [2, 2, 0, -3], 'side')} blink={Math.max(blinkAt(f, 22), range(f, 74, 84) * (1 - range(f, 88, 90)), range(f, 106, 118))} x={at.x} y={at.y} s={at.s} />
			<Layer><rect x={-20} y={1400} width={1120} height={60} fill="#a08a6d" /><rect x={-20} y={1456} width={1120} height={500} fill="#7c6950" />
				{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={70 + rnd(i, 3) * 14} y={1378 - i * 20} width={230} height={20} fill={i % 2 ? '#f0ece1' : '#dcd6c8'} stroke="#b9b2a2" strokeWidth={2} />)}
			</Layer>
		</Kadraj></AbsoluteFill>
	);
};
export const Tuhaf: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k = easeInOut(range(f, GERI, GERI + 26));
	const at = {x: 540, y: 640, s: 3};
	const ufle = f >= YOK - 6;
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: 6, head: {pitch: 16 - (f > YOK + 6 ? 14 : 0), yaw: 4, roll: 4}}, {
		l: {p: [660, 1330], z: 150, hand: 'open', pole: [1, 0.9, -0.2], dir: [-0.85, -0.1, 0.4], palm: [0, -1, 0.3]}, r: {p: [250, 1540], z: 70, hand: 'relaxed'},
	});
	const s = mix(1, 0.13, k);
	const cx = mix(540, M.l[0] - 24, k);
	const cy = mix(960, M.l[1] - 128, k);
	const yok = easeIn(range(f, YOK, YOK + 8));
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			{k > 0 ? <><Salon f={f} blur={12} /><Shade a={0.6} /><Tel f={f} /><Actor c={MERT_KIS} pose={M.pose} expr={f > YOK + 6 ? E('Gitti', 1.35, [0, 0], [-7, -7, 2, 0], 'o') : ufle ? E('Üfle', 0.8, [0.6, 2], [0, 0, 0, 0], 'o') : E('Minicik', 0.95, [0.8, 2.2], [-3, 1, 0, 0], 'side')} blink={blinkAt(f, GERI + 34, YOK + 14)} x={at.x} y={at.y} s={at.s} /></> : null}
			{yok < 1 ? <AbsoluteFill style={{transform: `translate(${cx - 540 + yok * 200}px, ${cy - 960 - yok * 160}px) scale(${s * (1 - yok * 0.7)}) rotate(${k * -6 + yok * 60}deg)`, opacity: 1 - yok, borderRadius: k * 60, overflow: 'hidden', boxShadow: k > 0 ? '0 0 0 34px #fbf7ee, 0 60px 120px rgba(0,0,0,.6)' : undefined}}><Ofis f={Math.min(f, GERI + 10)} /></AbsoluteFill> : null}
			<Layer><Puff f={f} at={YOK + 3} x={M.l[0] + 60} y={M.l[1] - 190} s={0.7} /></Layer>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · yılın ağacı
export const ASILAN = [62, 71, 80, 89, 98];
export const BOS_DAL = 131;
const YIL: Sus[] = [{t: 0.24, u: 0.2, c: RENK[1], r: 6}, {t: 0.4, u: -0.45, c: RENK[0], r: 1}, {t: 0.55, u: 0.1, c: RENK[2], r: 4}, {t: 0.66, u: -0.62, c: RENK[3], r: 2}, {t: 0.84, u: -0.3, c: RENK[1], r: 3}];
const KANCA: [number, number, string][] = [[0.36, 0.62, 'PZT'], [0.47, 0.2, 'SAL'], [0.53, 0.78, 'ÇAR'], [0.67, 0.42, 'PER'], [0.7, 0.88, 'CUM']];
export const YilAgaci: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const z = easeInOut(range(f, BOS_DAL - 6, BOS_DAL + 22));
	const T = {x: 670, y: 560, s: 1.42};
	const n = ASILAN.filter((a) => f >= a).length;
	const at = {x: 235, y: 690, s: 2.05};
	const hedef = YIL[Math.min(4, Math.max(0, n - (n && f - ASILAN[n - 1] > 4 ? 0 : 1)))];
	const [hx, hy] = susYeri(hedef.t, hedef.u);
	const uzan = range(f, 52, 60) * (1 - range(f, 104, 116));
	const M = reach(MERT_KIS, at, {...POSES.ayakta, view: 28, lean: uzan * 4, head: {yaw: 4 - (f < 40 ? 14 : 0), pitch: -3 + z * 10}}, {
		l: {p: [mix(430, Math.min(610, T.x + hx * T.s - 60), easeInOut(uzan)), mix(1300, T.y + hy * T.s + 40, easeInOut(uzan)) + Math.sin(f / 9) * 5], z: 120, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.6, -0.6, 0.3]},
	});
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Cam z={1 + f * 0.0002 + z * 0.62} cx={900} cy={1320}>
				<Salon f={f} blur={7} />
				<Layer>
					<Agac x={T.x} y={T.y} s={T.s} f={f} isik={f > 100 && z < 0.4} yildiz={f > 20} sway={Math.sin(f / 22) * 0.6 + ASILAN.reduce((q, a) => q + impulse(f, a) * 1.4, 0)} sus={YIL.slice(0, n).map((q, i) => ({...q, g: pop(f, ASILAN[i])}))} />
				</Layer>
				<Actor c={MERT_KIS} pose={M.pose} expr={f < BOS_DAL ? {...SMILE, look: [2, -1]} : E('Buruk', 0.95, [2.4, 1.6], [-3, -3, 1, -4], 'side')} blink={blinkAt(f, 24, 92, 150)} x={at.x} y={at.y} s={at.s} />
				<AbsoluteFill style={{background: 'rgba(12,16,34,.42)', opacity: z * 0.7}} />
				<Layer>
					{f >= BOS_DAL - 6 ? KANCA.map(([t, u, d], i) => { const [a, b] = susYeri(t, u); const g = pop(f, BOS_DAL + 2 + i * 6); return <g key={i} transform={`translate(${T.x + a * T.s} ${T.y + b * T.s}) rotate(${Math.sin(f / 9 + i * 2) * 9}) scale(${g})`}><path d="M0 -20 V10 q0 16 14 10" stroke="#cfd3cf" strokeWidth={5} fill="none" strokeLinecap="round" /><rect x={-32} y={34} width={64} height={38} rx={5} fill="#e6e3da" /><path d="M0 10 V34" stroke="#cfd3cf" strokeWidth={3} /><text y={62} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={25} fill="#4b524c">{d}</text></g>; }) : null}
				</Layer>
			</Cam>
			<Shade a={0.75} /><Tel f={f} />
			{f < BOS_DAL ? <Pill y={250} t="BU YIL" bg="#ffd34f" size={84} a={pop(f, 8)} /> : null}
			{f >= BOS_DAL + 40 ? <Pill y={330} t="BOŞ DAL" bg="#8d948d" ink="#fff" size={84} a={pop(f, BOS_DAL + 48)} /> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · daha çok süs
export const ILK = 34, YAGMUR = 92;
const COK: Sus[] = Array.from({length: 17}, (_, i) => ({t: 0.16 + 0.78 * ((i * 0.618) % 1), u: ((i * 0.382 * 2 + 0.3) % 1.7) - 0.85, c: RENK[i % 4], r: (i % 6) + 1}));
export const YeniAgac: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const boy = easeInOut(range(f, YAGMUR, YAGMUR + 26));
	const T = {x: 540, y: 640 - boy * 90, s: 1.32};
	const [ax, ay] = susYeri(0.5, -0.5);
	const el: [number, number] = [T.x + ax * T.s - 44, T.y + ay * T.s + 30];
	const ver = easeInOut(range(f, 12, ILK - 2));
	const birak = easeInOut(range(f, ILK + 6, ILK + 20));
	const mAt = {x: 175, y: 700, s: 2};
	const kol = Math.sin(f / 3.4);
	const sen = f >= YAGMUR ? 1 : 0;
	const M = reach(MERT_KIS, mAt, {...POSES.ayakta, view: 28, lean: ver * (1 - birak) * 5, head: {yaw: 0, pitch: -4 - sen * 5, roll: sen * kol * 3}}, {
		l: {p: sen ? [370, 960 + kol * 26] : [mix(mix(330, el[0], ver), 340, birak), mix(mix(1320, el[1], ver), 1330, birak)], z: 120, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.4, -0.8, 0.3]},
	});
	const cAt = {x: 920, y: 720, s: 2};
	const kald = easeOut(range(f, YAGMUR - 18, YAGMUR - 2));
	const C = reach(CAN, cAt, {...POSES.ayakta, view: -28, head: {yaw: 0, pitch: -4 - sen * 5, roll: -sen * kol * 3}}, {
		r: {p: [730 + kald * 20, mix(1200, 1010, kald) + sen * kol * 14], z: 130, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.2, -0.6, 0.5], palm: [0, -1, 0]}, l: {p: [850 + kald * 30, mix(1210, 1010, kald) + sen * kol * 14], z: 130, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.2, -0.6, 0.5], palm: [0, -1, 0]},
	});
	const kx = (C.r[0] + C.l[0]) / 2, ky = (C.r[1] + C.l[1]) / 2 - 20;
	const sus = COK.map((q, i) => ({...q, g: pop(f, YAGMUR + 6 + i * 1.8)})).filter((q) => q.g > 0);
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Cam z={1.01 + f * 0.0004} cy={1000}>
				<Salon f={f} blur={7} />
				<Layer>
					<g transform={`translate(${T.x} ${T.y + 790 * T.s}) scale(1 ${1 + boy * 0.1}) translate(${-T.x} ${-(T.y + 790 * T.s) + boy * 90})`}>
						<Agac x={T.x} y={T.y} s={T.s} f={f} isik={f > YAGMUR + 10} yildiz sway={Math.sin(f / 20) * 0.6 + impulse(f, ILK) * 1.5 + impulse(f, YAGMUR + 8) * 3} sus={[...(f >= ILK ? [{t: 0.5, u: -0.5, c: RENK[1], r: 6}] : []), ...sus]} />
					</g>
				</Layer>
				<Actor c={MERT_KIS} pose={M.pose} expr={{...SMILE, look: [2, sen ? -2 : -0.5]}} talk={sen * 0.5} blink={blinkAt(f, 50)} x={mAt.x} y={mAt.y} s={mAt.s} />
				{f < ILK ? <Layer><g transform={`translate(${M.l[0] + 26} ${M.l[1] - 40})`}><path d="M0 -20 V4" stroke="#e8c877" strokeWidth={4} /><circle cy={34} r={32} fill={RENK[1]} /><ellipse cx={-10} cy={22} rx={8} ry={12} fill="#fff" opacity={0.65} /></g></Layer> : null}
				<Actor c={CAN} pose={C.pose} expr={f < ILK + 8 ? {...EXPRESSIONS[0], look: [-2, 0]} : {...SMILE, look: [-2, sen ? -2 : 0]}} blink={blinkAt(f, 28, 80)} x={cAt.x} y={cAt.y} s={cAt.s} />
				<Layer>
					<g transform={`translate(${kx} ${ky}) rotate(${-kald * 26 - sen * 8})`}>
						{f < YAGMUR + 26 ? Array.from({length: 9}, (_, i) => <circle key={i} cx={-86 + i * 21} cy={-22 - (i % 3) * 20} r={23} fill={RENK[i % 4]} stroke="#000" strokeOpacity={0.12} strokeWidth={3} />) : null}
						<rect x={-118} y={-22} width={236} height={104} rx={8} fill="#c69763" /><rect x={-118} y={-22} width={236} height={14} fill="#dcb481" /><text y={56} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={48} fill="#7a4d25">SÜS</text>
					</g>
					{sen ? Array.from({length: 20}, (_, i) => { const t0 = YAGMUR + i * 1.7; const t = (f - t0) / 13; if (t < 0 || t > 1) return null; const [a, b] = susYeri(COK[i % 17].t, COK[i % 17].u); return <circle key={i} cx={mix(kx - 90, T.x + a * T.s, t)} cy={mix(ky - 40, T.y + b * T.s, t) - Math.sin(t * Math.PI) * 260} r={28} fill={RENK[i % 4]} />; }) : null}
				</Layer>
			</Cam>
			<Shade a={0.75} /><Tel f={f} />
			<Pill y={250} t="YENİ YIL" bg="#ffd34f" size={84} a={pop(f, 6)} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · kapanış: ilk sahnenin kadrajı
export const MUTLU = 266, FIRLA = 200;
// soru süsü → havai fişek ve Can → geniş → ağacı bastıran eller → patlama → gülen Can → geniş, ilk kareye döngü
const SON_PLAN: Kesme[] = [[42, 84, 1.45, 440, 850, 900], [84, 115, 1.7, 850, 800, 860, 1.85], [166, 199, 1.7, 610, 1230, 960, 1.8], [213, 242, 1.75, 900, 830, 880, 1.85]];
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const goster = easeInOut(range(f, 8, 22)) * (1 - easeInOut(range(f, 96, 112)));
	const bas = easeInOut(range(f, 146, 170)) * (1 - easeOut(range(f, FIRLA, FIRLA + 5))) * 0.4;
	const tut = easeInOut(range(f, 134, 146)) * (1 - easeOut(range(f, FIRLA, FIRLA + 8)));
	const zip = impulse(f, FIRLA + 4);
	const yakin = easeInOut(range(f, 112, 160)) * (1 - easeInOut(range(f, MUTLU - 24, MUTLU + 6)));
	const salla = f >= MUTLU ? Math.sin(f / 3) : 0;
	const son = easeInOut(range(f, MUTLU + 22, MUTLU + 32));
	const up = f >= MUTLU ? easeOut(range(f, MUTLU, MUTLU + 5)) * (1 - son) : 0;
	const ys = 690 + bas * 800;
	const M = mertAt(f, [mix(mix(mix(545, 520, goster), 520, up) + salla * 18 * (1 - son), 706, tut), mix(mix(mix(1105, 1010, goster), 860, up) + Math.sin(f / 10) * 5 * (1 - son), ys - 20, tut)], [mix(100, 86, up), mix(1120, 900, up)], {...POSES.ayakta, view: 24 - goster * 14 - up * 12 + tut * 6, lean: bas * 14, head: {yaw: 12 - 24 * (1 - son) * (1 - tut), pitch: 2 + bas * 16, roll: -4 + Math.sin(f / 13) * 4 * (1 - son)}, shrug: 7 * son});
	const cik = easeOut(range(f, 60, 72)) * (1 - easeIn(range(f, MUTLU + 20, MUTLU + 30)));
	return (
		<AbsoluteFill style={{background: '#2b2436'}}>
			<Kadraj f={f} plan={SON_PLAN}><Cam z={1 + yakin * 0.09} cx={620} cy={1000}>
				<Salon f={f} blur={f >= 84 && f < 115 ? 1 : 5}><Fisek f={f} /></Salon>
				<Actor c={CAN} pose={{...POSES.ayakta, view: -16, head: {yaw: -4, roll: 5 + Math.sin(f / 9) * 4}, l: {h: [0.3, -0.5 + Math.sin(f / 4) * 0.05, 0.3], pole: [1, 0.3, -0.4], hand: 'open', dir: [0.1 + Math.sin(f / 4) * 0.3, -1, 0.1]}}} expr={SMILE} blink={blinkAt(f, 110, 190)} x={960 + (1 - cik) * 480} y={690} s={2.05} headFront={<Sapka c="#4a8fd0" />} />
				<Layer>
					<defs><clipPath id="yy-agiz2"><rect x={-60} y={-60} width={1200} height={1515} /></clipPath></defs>
					<KutuArka x={750} y={1450} s={1.08} /><g clipPath="url(#yy-agiz2)"><Agac x={752} y={ys - zip * 34} s={1.16} rot={5 * (1 - bas) + zip * 6} sway={zip * 9} saksi={false} f={f} sus={KUTU_SUS} /></g>
				</Layer>
				<Actor c={MERT_KIS} pose={M.pose} expr={son > 0.5 ? YINE : tut > 0.5 ? E('İtiyor', 0.8, [2, 2], [3, 3, -2, 0], 'side') : f >= FIRLA && f < FIRLA + 28 ? E('Şaş', 1.25, [2, 0], [-6, -6, 1, 0], 'o') : {...SMILE, look: [0, 0]}} talk={f >= MUTLU && son < 0.2 ? 0.5 + salla * 0.3 : 0} blink={blinkAt(f, 34, 98, 150, 214)} x={M1.x} y={M1.y} s={M1.s} />
				{goster > 0.05 ? <Layer><g transform={`translate(${M.l[0] + 8} ${M.l[1] - 96}) rotate(${Math.sin(f / 7) * 7}) scale(${goster})`}><path d="M0 -36 V-4" stroke="#e8c877" strokeWidth={5} /><rect x={-12} y={-10} width={24} height={16} fill="#e8c877" /><circle cy={62} r={62} fill={RENK[1]} /><path d="M-58 72 A62 62 0 0 0 58 72 A80 80 0 0 1 -58 72 Z" opacity={0.2} /><text y={92} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={84} fill="#fff">?</text><ellipse cx={-28} cy={34} rx={12} ry={18} fill="#fff" opacity={0.6} transform="rotate(30 -28 34)" /></g></Layer> : null}
				<Layer><KutuOn x={750} y={1450} s={1.08} /></Layer>
				{f >= MUTLU - 2 ? <Confetti n={80} seed="mutlu" f={(f - MUTLU) * 4 + 20} colors={KONFETI} fall={3} size={1.2} /> : null}
			</Cam></Kadraj>
			<Shade a={1} /><Tel f={f} />
			{f < 84 ? <AbsoluteFill style={{opacity: 1 - range(f, 77, 83)}}><Txt top={210} a="AĞACINA İLK" b="HANGİ GÜN?" size={116} /></AbsoluteFill> : null}
			{f >= MUTLU ? <AbsoluteFill style={{opacity: 1 - range(f, MUTLU + 26, MUTLU + 34), transform: `scale(${pop(f, MUTLU)})`, transformOrigin: '540px 330px'}}><Txt top={210} a="MUTLU" b="YILLAR!" size={150} /></AbsoluteFill> : null}
		</AbsoluteFill>
	);
};

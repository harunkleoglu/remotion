// "Annen seni neden köpeğin adıyla çağırıyor?" · sahneler. Kareler sahne içi yereldir; anlar timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop} from '../BlindSpot/Shots';
import {rnd} from '../Bread/parts';
import {Txt} from '../Bread/Hooks';
import {Expression, NERMIN} from '../Cast/characters';
import {CAN} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES, walkCycle} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, clamp01, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {impulse} from '../Kit/Scenes';
import {SANS} from '../Kit/Look';
import {Kadraj} from '../YeniYil/Shots';
import {AGIZ} from './agiz';
import {Boncuk, Duman, Ilmek, Ip, Isim, KosanBoncuk, KosanDuman, MamaKabi, MiniYumak, OrguDunya, Salon, Sofra, Tabak, YemekOdasi, Yun, YUN, Yumak} from './parts';
import {T} from './timing';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const TATLI = E('Tatlı', 0.82, [-1.6, 0.8], [-3, -3, 1, 0], 'smile');
const SESLEN = E('Sesleniyor', 1.1, [0.6, -0.4], [-5, -5, 2, 0], 'neutral');
const HAH = E('Hah', 0.95, [2, 0.6], [-5, -5, 1, 0], 'smile');
const DONUK = E('Donuk', 1.25, [0, 0], [-5, -5, 2, -1], 'side');
const YOKARTIK = E('Yok artık', 1.32, [-0.6, 1.2], [-7, -3, 1, -3], 'o');
const KIRGIN = E('Kırgın', 1.05, [-2, -0.6], [-7, -7, 5, 4], 'neutral');
const COKTU = E('Çöktü', 0.7, [0, 1.4], [-3, -3, 4, 3], 'side');
const KIZGIN = E('Kızgın', 1.2, [2, 0], [4, 4, -5, -4], 'neutral');
const k30 = (t: number, a: number) => Math.round((t - a) * 30);
const konus = (kim: 'nermin' | 'can', t: number) => (AGIZ[kim].some(([a, b]) => t >= a - 0.03 && t <= b) ? 0.45 + 0.55 * Math.abs(Math.sin(t * 19)) : 0);
const Ust: React.FC<{o?: number}> = ({o = 1}) => <AbsoluteFill style={{opacity: o, background: 'linear-gradient(180deg, rgba(34,16,26,0.92) 0%, rgba(34,16,26,0.62) 18%, rgba(34,16,26,0) 31%)'}} />;
const GOLGE = 'drop-shadow(0 14px 12px rgba(50,20,10,.4))';
const RIM = 'rgba(255,220,160,0.32)';

/** Sallanarak yerine oturan isim yaması: (x0,y0)'dan (x1,y1)'e uçar, varınca esner */
const Ucan: React.FC<{f: number; at: number; sure?: number; a: [number, number]; b: [number, number]; yay?: number; t: string; c: Yun; h: number; rot: number; uid: string; ip?: boolean}> = ({f, at, sure = 9, a, b, yay = 160, t, c, h, rot, uid, ip}) => {
	if (f < at) return null;
	const u = easeOut(range(f, at, at + sure)), x = mix(a[0], b[0], u), y = mix(a[1], b[1], u) - Math.sin(u * Math.PI) * yay;
	const v = impulse(f, at + sure - 2), s = mix(0.25, 1, u) * (1 + v * 0.18);
	return <g>{ip ? <Ip d={`M${a[0]} ${a[1]} Q${(a[0] + x) / 2 + 40} ${(a[1] + y) / 2 + 90 * u} ${x} ${y}`} y={c} w={12} /> : null}<g transform={`translate(${x} ${y}) scale(${s})`}><Isim uid={uid} x={0} y={0} t={t} c={c} h={h} rot={rot + (1 - u) * 70 + Math.sin(f / 7 + at) * 2.4 + v * 9} /></g></g>;
};

// ---------------------------------------------------------------- sofra: 1–3. sahnelerin ortak kurulumu
type SofraP = {f: number; t: number; nExpr?: Expression; cExpr?: Expression; bas?: number; kulak?: number; canBas?: {pitch?: number; yaw?: number; roll?: number}; omuz?: number; kap?: {y: number; rot: number} | null; bak?: [number, number]; oksa?: boolean; ust?: React.ReactNode; onde?: React.ReactNode; kofte?: boolean};
const SofraSahne: React.FC<SofraP> = ({f, t, nExpr = TATLI, cExpr = YOKARTIK, bas = -5, kulak = 0, canBas = {pitch: 14, roll: 6}, omuz = 6, kap, bak = [0.6, 0.2], oksa = true, ust, onde, kofte = true}) => {
	const n = {x: 530, y: 610 + Math.sin(f / 13) * 2, s: 2};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: -16, lean: 4, bend: -3, head: {pitch: nExpr === TATLI ? 8 : 0, yaw: nExpr === HAH ? 14 : nExpr === TATLI ? -10 : 2, roll: -6 + Math.sin(f / 11) * 2}}, {
		r: {p: [214 + (oksa ? Math.sin(f / 4.5) * 24 : 0), 934 - Math.abs(Math.cos(f / 4.5)) * 7], z: 125, hand: 'relaxed', pole: [0.4, -1, 0], dir: [0.8, 0.5, 0.3], palm: [0, 1, -0.2]},
	});
	const c = {x: 838, y: 770 + Math.sin(f / 12 + 1) * 2.5, s: 2.25}, ky = kap ? kap.y : 0;
	const el = kap ? 146 : 212;
	const C = reach(CAN, c, {...POSES.ayakta, view: -10, lean: 6 - (kap ? 6 : 0), head: canBas, shrug: omuz}, {
		r: {p: [818 - el, 1590 + ky], z: 130, hand: kap ? 'relaxed' : 'open', pole: [1, 0.2, -0.4], dir: kap ? [-0.5, 0.2, 0.8] : [0.1, 0.5, 0.8]}, l: {p: [818 + el, 1590 + ky], z: 130, hand: kap ? 'relaxed' : 'open', pole: [1, 0.2, -0.4], dir: kap ? [-0.5, 0.2, 0.8] : [0.1, 0.5, 0.8]},
	});
	return (
		<>
			<YemekOdasi />
			<Actor c={NERMIN} pose={N.pose} expr={nExpr} talk={konus('nermin', t)} blink={blinkAt(f, 34, 72)} x={n.x} y={n.y} s={n.s} />
			<Layer filter={GOLGE}><Boncuk x={238} y={1220} s={1.3} pecete egim={bas} look={bak} kulak={kulak} dil={0.8 + Math.sin(f / 2.6) * 0.3} kirp={blinkAt(f, 22, 66)} /></Layer>
			<AbsoluteFill style={{clipPath: 'inset(0px 560px 760px 0px)'}}><Actor c={NERMIN} pose={N.pose} x={n.x} y={n.y} s={n.s} only="arms" /></AbsoluteFill>
			<Actor c={CAN} pose={C.pose} expr={cExpr} talk={konus('can', t)} blink={blinkAt(f, 48, 90)} x={c.x} y={c.y} s={c.s} rim={RIM} />
			{ust}
			<Layer><Sofra y={1500} /></Layer>
			<Layer filter={GOLGE}><Tabak x={262} y={1610} s={1.25} dolu={kofte} />{kap ? <g transform={`translate(818 ${1600 + ky}) rotate(${kap.rot})`}><MamaKabi x={0} y={0} s={0.98} golge={kap.y > -6} /></g> : null}</Layer>
			<AbsoluteFill style={kap ? undefined : {clipPath: 'inset(1460px 0px 0px 0px)'}}><Actor c={CAN} pose={C.pose} x={c.x} y={c.y} s={c.s} only="arms" /></AbsoluteFill>
			{kap ? null : <Layer filter={GOLGE}><MamaKabi x={818} y={1600 - Math.abs(impulse(f, 97)) * 10} s={0.98} /></Layer>}
			{onde}
		</>
	);
};

// ---------------------------------------------------------------- 1 · "Ece! Arda! Boncuk!… Hah, Can!"
export const Hook: React.FC = () => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const ece = 3, arda = 27, bon = 51, hah = 82, can = 96, yazi = 1 - range(f, 46, 51);
	const agiz: [number, number] = [470, 760];
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[bon, hah, 1.34, 330, 1000, 960, 1.44], [hah, 200, 1.42, 760, 1010, 940, 1.5]]}>
				<SofraSahne f={f} t={f / 30} nExpr={f < 2 ? TATLI : f < hah ? {...SESLEN, mouth: konus('nermin', f / 30) ? 'o' : 'neutral'} : HAH} bas={f < bon + 6 ? -5 : -5 + 12 * easeOut(range(f, bon + 6, bon + 13))} kulak={Math.max(0, impulse(f, bon + 6)) * 1.2 + (f > bon ? 0.35 : 0)} bak={f > bon ? [0.5, -0.9] : [0.6, 0.2]}
					cExpr={f < can ? YOKARTIK : DONUK} canBas={f < can ? {pitch: 14, roll: 6, yaw: Math.sin(f / 9) * 4} : {pitch: 2 + impulse(f, can + 5) * 12, roll: 3}}
					onde={<Layer>
						<Ucan uid="h1" f={f} at={ece} a={agiz} b={[852, 640]} t="ECE" c={YUN.hardal} h={116} rot={7} />
						{f < hah ? <><Ucan uid="h2" f={f} at={arda} a={agiz} b={[196, 700]} t="ARDA" c={YUN.yesil} h={116} rot={-8} />
						<Ucan uid="h3" f={f} at={bon} a={agiz} b={[330, 880]} yay={60} t="BONCUK" c={YUN.kirmizi} h={136} rot={-5} /></> : null}
						<Ucan uid="h4" f={f} at={can} sure={7} a={agiz} b={[836, 1230]} yay={90} t="CAN" c={YUN.mavi} h={128} rot={-5} />
					</Layer>} />
			</Kadraj>
			{yazi > 0 ? <AbsoluteFill style={{opacity: yazi}}><Ust /><Txt top={200} a="ANNEM BENİ" b="KÖPEKLE KARIŞTIRDI" size={92} /></AbsoluteFill> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · soru: ikisi aynı anda aynı yana eğilir
export const Soru: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const a = k30(5.03, T.soru), b = k30(5.83, T.soru);
	const e = 15 * easeInOut(range(f, a, a + 9)) - 30 * easeInOut(range(f, b, b + 10));
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, a - 2, 1.02, 540, 1000, 960, 1.05], [a - 2, 200, 1.12, 545, 1080, 960, 1.2]]}>
				<SofraSahne f={f + 120} t={T.soru + f / 30} oksa={f < a} nExpr={TATLI} bas={e} kulak={0.3 + Math.abs(impulse(f, a) + impulse(f, b)) * 0.8} bak={[0, 0]} cExpr={{...DONUK, look: [0, 0]}} canBas={{pitch: 2, yaw: 8, roll: e}}
					onde={<Layer><Ucan uid="s1" f={f + 40} at={0} a={[836, 1230]} b={[836, 1230]} t="CAN" c={YUN.mavi} h={128} rot={-5} /></Layer>} />
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · "Anne, beni köpekle mi karıştırdın?"
export const Kirgin: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const k = easeInOut(range(f, 4, 22)), salla = Math.sin(f / 2.3) * 7 * range(f, 24, 30) * (1 - range(f, 60, 70));
	const kap = {y: -420 * k + salla * 2, rot: -4 * k + salla};
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 34, 1.5, 790, 1090, 960, 1.6], [34, 300, 1.62, 810, 1010, 820, 1.7]]}>
				<SofraSahne f={f + 210} t={T.kirgin + f / 30} nExpr={{...HAH, look: [2, 0.2]}} oksa={false} cExpr={KIRGIN} canBas={{pitch: -2, yaw: -16 + Math.sin(f / 6) * 3, roll: 7}} omuz={6 + 5 * range(f, 36, 44)} kap={kap} ust={<Layer>{f < 26 ? <Isim uid="k1" x={836 + Math.max(0, f - 3) * 3} y={1230 + Math.max(0, f - 3) ** 2 * 1.5} t="CAN" c={YUN.mavi} h={128} rot={-5 + Math.max(0, f - 3) * 5} /> : null}</Layer>}
					onde={<Layer>{Array.from({length: 16}, (_, i) => { const at = 24 + i * 2.6, q = f - at; if (q < 0 || q > 30) return null; return <ellipse key={i} cx={818 + (i % 2 ? 1 : -1) * (30 + rnd(i, 4) * 50 + q * (2 + rnd(i, 6) * 3))} cy={1570 + kap.y - 26 - q * 9 + q * q * 0.95} rx={17} ry={12} fill={['#8a5830', '#a8713f', '#74451f'][i % 3]} transform={undefined} />; })}</Layer>} />
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · "O, çağırınca geliyor."
export const Gelir: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const u = easeInOut(range(f, 8, 20)), yer: [number, number] = [566, 1170 + Math.sin(f / 5) * 5 * u];
	const n = {x: 300, y: 500, s: 2.75};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: 28, lean: 6, head: {pitch: 10, yaw: 12, roll: 5}}, {l: {p: [540, 1212], z: 110, hand: 'open', pole: [1, 0.5, -0.4], dir: [0.5, -0.1, 0.8], palm: [0, -1, 0.2]}});
	const c = {x: 640, y: 590 + 22 * easeOut(range(f, 30, 42)), s: 1.45};
	const bs = 1.18, bx = 830, by = 1080;
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 200, 1, 540, 900, 900, 1.09]]}>
				<Salon ufuk={1330} />
				<Actor c={CAN} pose={{...POSES.ayakta, view: -14, lean: 10 * range(f, 30, 42), shrug: -8 * range(f, 30, 42), head: {pitch: 4 + 20 * easeOut(range(f, 30, 42)), roll: 6}}} expr={f < 30 ? KIRGIN : COKTU} x={c.x} y={c.y} s={c.s} blur={3} />
				<Actor c={NERMIN} pose={N.pose} expr={{...TATLI, look: [1.8, 1]}} talk={konus('nermin', T.gelir + f / 30)} blink={blinkAt(f, 28)} x={n.x} y={n.y} s={n.s} rim={RIM} />
				<Layer filter={GOLGE}><Boncuk x={bx} y={by} s={bs} look={[-0.8, -0.5]} egim={-6 + Math.sin(f / 5) * 4 * u} kulak={0.3 + 0.2 * Math.sin(f / 4)} dil={0.8 + Math.sin(f / 2.6) * 0.3} kuyruk={Math.sin(f / 1.9) * 24} pati={[mix(-70, (yer[0] + 26 - bx) / bs, u), mix(350, (yer[1] - by) / bs, u)]} kirp={blinkAt(f, 38)} /></Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · topuz yumağa döner, kamera içine dalar
const NC = {...NERMIN, id: 'nermin-topuz', hair: NERMIN.hair.slice(0, 3)};
const RENK = [YUN.hardal, YUN.yesil, YUN.mavi, YUN.kirmizi, YUN.krem];
/** İç içe ip halkalarından tünel. p: ilerleme; ic: ortadaki açıklığın yarıçapı */
const Tunel: React.FC<{p: number; ic: number}> = ({p, ic}) => (
	<g>{Array.from({length: 15}, (_, i) => 14 - i).map((i) => {
		const q = i + (p % 1), r = 40 * 1.38 ** q, j = ((i - Math.floor(p)) % 5 + 5) % 5, y = RENK[j]; if (r < ic || r > 2600) return null;
		return <g key={i} transform={`translate(540 860) rotate(${j * 40 + p * 14}) scale(1 ${0.93 + 0.05 * Math.sin(j * 2)})`}><circle r={r} fill="none" stroke={y.d} strokeWidth={r * 0.34} /><circle r={r} fill="none" stroke={y.c} strokeWidth={r * 0.24} /><circle r={r} fill="none" stroke={y.l} strokeWidth={r * 0.1} strokeDasharray={`${r * 0.13} ${r * 0.14}`} opacity={0.75} /></g>;
	})}<circle cx={540} cy={860} r={2400} fill="none" /></g>
);
export const Topuz: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const n = {x: 540, y: 860, s: 3.5}, sis = easeInOut(range(f, 4, 20)), dal = range(f, 24, 44), tun = f >= 40;
	const r = mix(84, 270, sis), cy = n.y + mix(74, 62, sis) - r;
	const z = 1 + 0.12 * range(f, 0, 24) + easeIn(dal) * 9;
	const ic = 1500 * easeIn(range(f, 54, 65)) ** 1.6;
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			{!tun ? <Cam z={z} cx={540} cy={cy}>
				<YemekOdasi blur={10} />
				<Layer><Yumak uid="tz" x={540} y={cy} r={r} c={YUN.gumus} karisik={sis > 0.2 ? [YUN.gumus, YUN.hardal, YUN.gumus, YUN.yesil, YUN.kirmizi, YUN.gumus, YUN.mavi] : undefined} rot={12 + f * 2.2} />
					{sis > 0.12 ? <Ip d={`M${540 + r * 0.8} ${cy - r * 0.4} C${760 + r * 0.6} ${cy - 220 * sis} ${900} ${cy + 260 * sis} ${mix(620, 1010, sis)} ${cy + 60 + 190 * Math.sin(f / 9) * 0.2}`} y={YUN.kirmizi} w={14 * sis} /> : null}</Layer>
				<Actor c={NC} pose={{...POSES.ayakta, head: {pitch: -6, roll: Math.sin(f / 7) * 3}}} expr={E('Yukarı', 1.15, [0.4, -2.2], [-6, -6, 2, 0], 'o')} x={n.x} y={n.y} s={n.s} rim={RIM} />
			</Cam> : <>
				{ic > 0 ? <DunyaGenis f={0} /> : null}
				<Layer filter="drop-shadow(0 0 30px rgba(20,8,26,.7))"><Tunel p={(f - 40) * 0.3} ic={ic} /></Layer>
				{ic <= 0 ? <Layer><defs><radialGradient id="tn-i"><stop offset="0" stopColor="#ffe6b0" /><stop offset="0.35" stopColor="#ffb870" stopOpacity={0.6} /><stop offset="1" stopColor="#ffb870" stopOpacity={0} /></radialGradient></defs><circle cx={540} cy={860} r={260 + (f - 40) * 16} fill="url(#tn-i)" /></Layer> : null}
			</>}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · örgü dünya açılır
/** Üstünde isim yamaları olan aile yumağı */
const AileYumagi: React.FC<{x: number; y: number; r: number; f: number; uid: string; isimler?: string[]; can?: number}> = ({x, y, r, f, uid, isimler = ['ECE', 'ARDA', 'CAN', 'BONCUK'], can = 0}) => {
	const k = r / 318, Y: Record<string, [number, number, Yun, number]> = {ECE: [-80, -200, YUN.hardal, -12], ARDA: [130, -90, YUN.yesil, 9], CAN: [-90, 20, YUN.mavi, -6], BONCUK: [70, 170, YUN.kirmizi, 5]};
	return <g><circle cx={x} cy={y} r={r * 1.5} fill="#ffcf80" opacity={0.1} /><circle cx={x} cy={y} r={r * 1.22} fill="#ffcf80" opacity={0.14} /><Yumak uid={uid} x={x} y={y} r={r} c={YUN.krem} karisik={RENK} rot={-10 + f * 0.35} />
		{isimler.map((t, i) => { const [a, b, c, q] = Y[t]; return <Isim key={t} uid={`${uid}${i}`} x={x + a * k + (t === 'CAN' ? Math.sin(f * 1.5) * can * 9 : 0)} y={y + b * k} t={t} c={c} h={122 * k} rot={q + Math.sin(f / 10 + i * 2) * 2.5 + (t === 'CAN' ? Math.sin(f * 1.3) * can * 6 : 0)} />; })}</g>;
};
const DunyaGenis: React.FC<{f: number}> = ({f}) => {
	const u = easeOut(range(f, 0, 60));
	const n = {x: mix(130, 270, range(f, 0, 74)), y: 1010, s: 0.72};
	return (
		<Cam z={mix(1.34, 1, u)} cx={820} cy={860}>
			<OrguDunya f={f} ix={640} iy={850} kay={mix(140, 0, u)} />
			<Layer filter="drop-shadow(0 26px 22px rgba(20,8,26,.6))"><AileYumagi uid="gy" x={640} y={mix(900, 850, u) + Math.sin(f / 14) * 8} r={318} f={f} /></Layer>
			<Actor c={NERMIN} pose={{...walkCycle(f / 26), view: 48, head: {pitch: -20, yaw: 6}}} expr={E('Hayran', 1.3, [1, -1.6], [-7, -7, 2, 0], 'o')} x={n.x} y={n.y} s={n.s} rim="rgba(255,220,160,0.6)" />
		</Cam>
	);
};
export const YumakSahne: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	return <AbsoluteFill style={{background: YUN.gece.d}}><DunyaGenis f={f} /></AbsoluteFill>;
};

// ---------------------------------------------------------------- 7 · "Can"ı çeker, bütün aile gelir
export const Dolan: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const ece = k30(17.6, T.dolan), arda = k30(18.84, T.dolan), son = k30(19.5, T.dolan);
	const cek = Math.max(0, Math.sin((f - 4) / 5.2)) * (f < ece ? 1 : 0.55), guc = f < ece ? 1 : 0.5;
	const n = {x: 330 - cek * 34, y: 700, s: 1.55};
	const el: [number, number] = [n.x + 178 - cek * 74, 1010 + Math.sin(f / 6) * 6];
	const vur = impulse(f, ece + 7) + impulse(f, arda + 7);
	const N = reach(NERMIN, n, {...POSES.ayakta, view: 38, lean: -6 - cek * 12, head: {pitch: vur * 16 - 4, yaw: 4, roll: vur * 14}, legR: {fwd: 0.28, out: 0.05}, legL: {fwd: -0.24, out: 0.05}}, {
		r: {p: el, z: 80, hand: 'fist', pole: [0.6, 1, -0.2]}, l: {p: [el[0] + 46, el[1] - 26], z: 90, hand: 'fist', pole: [0.6, 1, -0.2]},
	});
	const bx = 716, by = 640, ip = `M${N.r[0]} ${N.r[1]} Q${(N.l[0] + bx) / 2} ${mix(1010, 860, cek)} ${bx - 90} ${by + 40}`;
	const sar = (at: number, y: number, c: Yun, k: number) => { const u = easeInOut(range(f, at, at + 16)); return u > 0 ? <Ip d={`M${n.x - 150} ${y} Q${n.x + 10} ${y + 84} ${n.x + 168} ${y - 14 + k}`} y={c} w={17} dash={400} off={400 * (1 - u)} /> : null; };
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			<Kadraj f={f} plan={[[0, ece, 1.04, 540, 900, 900, 1.12], [ece, arda, 1.3, 430, 860, 860, 1.38], [arda, 400, 1.02, 540, 900, 900, 1.1]]}>
				<Cam dx={vur * 8} dy={Math.abs(vur) * 10}>
					<OrguDunya f={f + 74} ix={bx} iy={by} />
					<Layer filter="drop-shadow(0 26px 22px rgba(20,8,26,.6))"><AileYumagi uid="dy" x={bx} y={by - cek * 6} r={312} f={f + 74} isimler={(['ECE', 'ARDA', 'CAN', 'BONCUK'] as const).filter((t) => !(t === 'ECE' && f >= ece) && !(t === 'ARDA' && f >= arda))} can={cek * guc} /></Layer>
					<Actor c={NERMIN} pose={N.pose} expr={vur > 0.15 ? E('Aa', 0.3, [0, 0], [-6, -6, 2, 0], 'o') : f < ece ? E('Zor', 0.75, [1.6, -1], [4, 4, -4, -3], 'side') : E('Şaşkın', 1.35, [0.6, 1], [-7, -5, 2, 0], 'o')} x={n.x} y={n.y} s={n.s} rim="rgba(255,220,160,0.5)" />
					<Layer>
						<Ip d={ip} y={YUN.mavi} w={15} />
						{sar(ece + 6, 960, YUN.hardal, 0)}{sar(arda + 4, 1080, YUN.yesil, 20)}{sar(son, 1190, YUN.krem, -10)}{sar(son + 6, 900, YUN.kirmizi, 30)}
						<Ucan uid="d1" f={f} at={ece} sure={9} a={[bx - 80, by - 200]} b={[n.x + 14, 668 + vur * 14]} yay={200} t="ECE" c={YUN.hardal} h={122} rot={-11} />
						<Ucan uid="d2" f={f} at={arda} sure={9} a={[bx + 130, by - 90]} b={[n.x + 40, 1150]} yay={420} t="ARDA" c={YUN.yesil} h={126} rot={9} />
					</Layer>
					<Actor c={NERMIN} pose={N.pose} x={n.x} y={n.y} s={n.s} only="arms" />
				</Cam>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 8 · 1.700 kişi, isimler aile içinde
const Kalabalik: React.FC<{f: number}> = ({f}) => (
	<Cam z={mix(1.25, 1, easeOut(range(f, 0, 70)))} cy={900} dy={mix(0, -60, range(f, 0, 77))}>
		<Layer>
			<defs><Ilmek id="kb-a" y={YUN.lila} s={52} /><Ilmek id="kb-b" y={{c: '#7a3f55', d: '#552a3e', l: '#a4627a'}} s={52} /><radialGradient id="kb-i" cx="0.5" cy="0.42" r="0.7"><stop offset="0" stopColor="#1a0f1c" stopOpacity={0.12} /><stop offset="1" stopColor="#120a1c" stopOpacity={0.78} /></radialGradient></defs>
			<rect x={-100} y={-100} width={1300} height={2200} fill="url(#kb-a)" />
			{[0, 1, 2, 3].map((i) => <path key={i} d={`M-100 ${220 + i * 520} Q300 ${80 + i * 520} 640 ${240 + i * 520} T1200 ${160 + i * 520} V${430 + i * 520} Q800 ${540 + i * 520} 420 ${400 + i * 520} T-100 ${480 + i * 520} Z`} fill="url(#kb-b)" />)}
			<rect x={-100} y={-100} width={1300} height={2200} fill="url(#kb-i)" />
			{Array.from({length: 187}, (_, i) => { const x = (i % 11) * 108 + ((Math.floor(i / 11) % 2) * 54) - 20 + (rnd(i, 3) - 0.5) * 36, y = Math.floor(i / 11) * 118 + 20 + (rnd(i, 5) - 0.5) * 36, d = Math.hypot(x - 540, y - 860) / 26; return <MiniYumak key={i} x={x} y={y} r={33 + rnd(i, 8) * 9} cs={[0, 1, 2].map((k) => RENK[(i + k * 2) % 5])} yan={easeOut(range(f, d, 6 + d))} rot={rnd(i, 9) * 180} />; })}
		</Layer>
	</Cam>
);
const EV: Array<[string, Yun]> = [['ECE', YUN.hardal], ['CAN', YUN.mavi], ['ARDA', YUN.yesil]];
const AileEvi: React.FC<{f: number}> = ({f}) => {
	// isimler evin içinde yer değiştirir, dışarı çıkmaz
	const tur = f / 21, k = Math.floor(tur), u = easeInOut(clamp01((tur - k) * 1.7));
	const yer: Array<[number, number]> = [[540, 650], [320, 930], [760, 930]];
	const g = easeOut(range(f, 0, 9));
	const komsu = (x: number, y: number, s: number, c: Yun, uid: string) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.75}><defs><Ilmek id={uid} y={c} s={40} /></defs><path d="M-200 0 L0 -190 L200 0 V260 H-200 Z" fill={`url(#${uid})`} stroke={c.d} strokeWidth={14} strokeLinejoin="round" /><rect x={-50} y={90} width={100} height={170} rx={16} fill={YUN.gece.d} /><rect x={-150} y={60} width={70} height={70} rx={12} fill="#ffd88a" /><rect x={80} y={60} width={70} height={70} rx={12} fill="#ffd88a" /></g>;
	return (
		<Cam z={mix(1.18, 1, g) + f * 0.0006} cy={860}>
			<OrguDunya f={f} ix={540} iy={860} isik={0.8} />
			<Layer filter="drop-shadow(0 22px 20px rgba(20,8,26,.55))">{komsu(60, 640, 0.62, YUN.gri, 'ev-k1')}{komsu(1030, 600, 0.6, YUN.lila, 'ev-k2')}</Layer>
			<Layer filter="drop-shadow(0 26px 24px rgba(20,8,26,.6))">
				<defs><Ilmek id="ev-d" y={YUN.krem} s={42} /><Ilmek id="ev-c" y={YUN.kirmizi} s={42} /></defs>
				<path d="M130 690 H950 V1230 Q540 1262 130 1230 Z" fill="url(#ev-d)" stroke={YUN.krem.d} strokeWidth={12} strokeLinejoin="round" /><path d="M60 720 L540 350 L1020 720 L944 756 L540 446 L136 756 Z" fill="url(#ev-c)" stroke={YUN.kirmizi.d} strokeWidth={12} strokeLinejoin="round" />
				<path d="M200 760 L540 500 L880 760 V1180 H200 Z" fill="#fff" opacity={0.18} />
				<path d="M462 1244 V1110 Q462 1050 540 1050 T618 1110 V1244 Z" fill={YUN.gece.d} stroke={YUN.krem.d} strokeWidth={10} /><circle cx={594} cy={1160} r={9} fill="#ffd36b" />
				{[230, 710].map((x) => <g key={x}><rect x={x} y={1066} width={140} height={112} rx={16} fill="#ffd88a" stroke={YUN.kirmizi.d} strokeWidth={10} /><path d={`M${x + 70} 1066 v112 M${x} 1122 h140`} stroke={YUN.kirmizi.d} strokeWidth={7} /></g>)}
			</Layer>
			<Layer>
				{EV.map(([t, c], i) => { const a = yer[(i + k) % 3], b = yer[(i + k + 1) % 3], x = mix(a[0], b[0], u), y = mix(a[1], b[1], u); return <Ip key={t} d={`M540 860 Q${mix(540, x, 0.4) + 50} ${mix(860, y, 0.7)} ${x} ${y}`} y={c} w={13} />; })}
				<Yumak uid="ev" x={540} y={836} r={92} c={YUN.krem} karisik={RENK} rot={f * 5} />
				{EV.map(([t, c], i) => { const a = yer[(i + k) % 3], b = yer[(i + k + 1) % 3]; return <Isim key={t} uid={`ev${i}`} x={mix(a[0], b[0], u)} y={mix(a[1], b[1], u) - Math.sin(u * Math.PI) * 30} t={t} c={c} h={118} rot={Math.sin(u * Math.PI) * 12 * (i - 1) + Math.sin(f / 9 + i) * 3} />; })}
			</Layer>
		</Cam>
	);
};
export const Arastirma: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const ev = k30(22.76, T.arastirma);
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			{f < ev ? <><Kalabalik f={f} /><AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, rgba(26,12,28,0.82) 0%, rgba(26,12,28,0.5) 24%, rgba(26,12,28,0) 42%)', opacity: range(f, 0, 6)}} />
				<Cam z={pop(f, 3)} cy={800}><AbsoluteFill style={{top: 640, height: 'auto', alignItems: 'center', fontFamily: SANS, fontWeight: 900, color: '#ffd23f', textShadow: '0 6px 0 rgba(0,0,0,0.45), 0 0 44px rgba(0,0,0,0.8)'}}><div style={{fontSize: 216, lineHeight: 1, letterSpacing: '-0.03em'}}>{Math.round(1700 * easeOut(range(f, 3, 36))).toLocaleString('tr-TR')}+</div><div style={{fontSize: 92, color: '#fff'}}>KİŞİ</div><div style={{fontSize: 34, fontWeight: 700, color: '#ffe9c4', marginTop: 14}}>Deffler ve ark., 2016 · beş çalışma</div></AbsoluteFill></Cam></>
				: <AileEvi f={f - ev} />}
			{f < ev ? null : <div style={{position: 'absolute', top: 176, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#ffe9c4', opacity: 0.9, textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>Deffler ve ark., 2016 · beş çalışma</div>}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 9 · Boncuk yumağın içinden çıkar
/** Yumağın içinden bakan Boncuk ve sallanan yaması. u: çıkma 0…1 */
const YumaktakiKopek: React.FC<{X: number; Y: number; u: number; f: number; sall: number}> = ({X, Y, u, f, sall}) => (
	<><ellipse cx={X} cy={Y + 40} rx={250 * u} ry={236 * u} fill="#2a1626" />
						<Boncuk x={X} y={Y + mix(230, 150, u)} s={1.62 * u} govde={false} tasma={false} egim={Math.sin(f / 4) * 7} kulak={0.35 + Math.sin(f / 3) * 0.3} dil={0.9 + Math.sin(f / 2.5) * 0.3} kirp={blinkAt(f, 44)} />
						<Ip d={`M${X - 268} ${Y + 130} Q${X} ${Y + 330} ${X + 268} ${Y + 120}`} y={YUN.hardal} w={38} /><Ip d={`M${X - 250} ${Y + 190} Q${X - 20} ${Y + 372} ${X + 250} ${Y + 186}`} y={YUN.mavi} w={38} /><Ip d={`M${X - 214} ${Y + 250} Q${X} ${Y + 404} ${X + 220} ${Y + 240}`} y={YUN.yesil} w={38} />
						<g transform={`translate(${X} ${Y + 296}) rotate(${sall})`}><Ip d="M0 0 V110" y={YUN.kirmizi} w={14} /><Isim uid="kp1" x={0} y={170} t="BONCUK" c={YUN.kirmizi} h={148 * Math.min(1, u)} rot={-3} /></g></>
);
export const Kopek: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const cik = 10, u = f < cik ? 0 : Math.min(1.08, easeOut(range(f, cik, cik + 9)) + impulse(f, cik + 6) * 0.12);
	const X = 540, Y = 800, sall = Math.sin((f - cik) / 5) * 12 * Math.exp(-Math.max(0, f - cik - 8) / 40);
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			<Cam z={mix(0.72, 1, easeOut(range(f, 0, 9))) + f * 0.0012} cx={X} cy={Y} dy={-Math.abs(impulse(f, cik + 2)) * 18}>
				<Cam z={1.3} cy={Y}><OrguDunya f={f} ix={X} iy={Y} /></Cam>
				<Layer filter="drop-shadow(0 26px 22px rgba(20,8,26,.6))"><g transform={`translate(${f < cik ? Math.sin(f * 2.4) * 9 : 0} 0)`}><Yumak uid="kp" x={X} y={Y} r={440} c={YUN.krem} karisik={RENK} rot={f < cik ? Math.sin(f * 1.7) * 4 : 0} /></g></Layer>
				<Layer>
					{u > 0 ? <YumaktakiKopek X={X} Y={Y} u={u} f={f} sall={sall} /> : null}
				</Layer>
				<Layer>{f >= cik ? Array.from({length: 22}, (_, i) => { const q = f - cik, a = rnd(i, 2) * 6.28, v = 16 + rnd(i, 4) * 22; const o = 1 - q / 24; return o > 0 ? <path key={i} transform={`translate(${X + Math.cos(a) * (200 + q * v)} ${Y + Math.sin(a) * (200 + q * v) + q * q * 0.7}) rotate(${q * 14 + i * 40})`} d="M-26 0 q13 -16 26 0 t26 0" fill="none" stroke={RENK[i % 5].c} strokeWidth={9} strokeLinecap="round" opacity={o} /> : null; }) : null}</Layer>
			</Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 10–11 · kedi: aşağı iniş, sonra iki yumak
const KediYumagi: React.FC<{x: number; y: number; s?: number; rot?: number; uid: string}> = ({x, y, s = 1, rot = 0, uid}) => <g transform={`translate(${x} ${y}) scale(${s})`}><Yumak uid={uid} x={0} y={-74} r={78} c={YUN.gri} rot={rot} /><Ip d="M64 -36 C130 20 170 -30 128 -72" y={YUN.gri} w={10} /><Isim uid={`${uid}i`} x={-10} y={46} t="DUMAN" c={YUN.gri} h={100} rot={-3} /></g>;
export const Kedi: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const u = easeInOut(range(f, 0, 24)), dy = -1250 * u;
	return (
		<AbsoluteFill style={{background: '#1d1428'}}>
			<Cam dy={dy * 0.35}><OrguDunya f={f} isik={1 - 0.85 * u} ix={540} iy={760} /></Cam>
			<Layer><g transform={`translate(0 ${dy})`}><Yumak uid="ky" x={540} y={800} r={440} c={YUN.krem} karisik={RENK} /><YumaktakiKopek X={540} Y={800} u={1} f={f + 59} sall={Math.sin((f + 49) / 5) * 4} /><path d="M540 1240 V1960" stroke={YUN.gri.c} strokeWidth={5} strokeDasharray="16 18" opacity={0.5} /></g></Layer>
			<Layer><defs><radialGradient id="kd-s"><stop offset="0" stopColor="#cfe0ff" stopOpacity={0.42} /><stop offset="1" stopColor="#cfe0ff" stopOpacity={0} /></radialGradient></defs><ellipse cx={560} cy={2150 + dy} rx={560} ry={520} fill="url(#kd-s)" />
				<g transform={`translate(0 ${dy})`}><ellipse cx={560} cy={2470} rx={420} ry={52} fill="#0d0814" opacity={0.45} /><Duman x={690} y={2080} s={1.06} look={[-0.3 + 0.3 * range(f, 30, 36), 0]} egim={-3} kus={0.8} kuyruk={Math.sin(f / 7) * 7} kirp={blinkAt(f, 34)} kulak={[0, impulse(f, 30) * 16]} /><KediYumagi uid="kd1" x={330} y={2420} s={1.15} /></g></Layer>
		</AbsoluteFill>
	);
};
export const DumanSahne: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const hic = k30(30.47, T.duman), don = easeInOut(range(f, hic, hic + 9)), it = range(f, 14, 26);
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			<Cam z={mix(1.12, 1, easeOut(range(f, 0, 40)))} cx={540} cy={900}>
				<OrguDunya f={f} ix={300} iy={600} />
				<Layer filter="drop-shadow(0 26px 22px rgba(20,8,26,.6))"><AileYumagi uid="du" x={340} y={600 + Math.sin(f / 14) * 7} r={335} f={f} /></Layer>
				{/* ışığın dışında kalan köşe */}
				<AbsoluteFill style={{background: 'radial-gradient(circle at 86% 62%, rgba(20,16,44,0.62) 0%, rgba(20,16,44,0.4) 26%, rgba(20,16,44,0) 46%)'}} />
				<Layer filter="drop-shadow(0 18px 16px rgba(20,8,26,.55))"><ellipse cx={800} cy={1262} rx={250} ry={34} fill="#0d0814" opacity={0.4} /><Duman x={840} y={890} s={0.96} look={[mix(-0.9, 0.9, don), mix(-0.7, -0.2, don)]} egim={mix(-7, 9, don)} kus={mix(0.7, 1, don)} kuyruk={Math.sin(f / 5) * 9} kulak={[-6 * don, 8 * don]} kirp={blinkAt(f, 6, hic + 16)} />
					<KediYumagi uid="du2" x={mix(500, 440, it)} y={1236} s={0.96} rot={-it * 60} /></Layer>
			</Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 12 · tahmin: aynı çağrı, iki hayvan
const Cagri: React.FC<{x: number; y: number; q: number; t: string; c: Yun; uid: string; yon?: number}> = ({x, y, q, t, c, uid, yon = 1}) => (q < 0 ? null : <g>{[0, 1, 2].map((i) => { const r = 60 + q * 15 - i * 80; return r > 40 && r < 900 ? <path key={i} d={`M${x + yon * r * 0.72} ${y - r * 0.6} Q${x + yon * r * 1.12} ${y} ${x + yon * r * 0.72} ${y + r * 0.6}`} fill="none" stroke="#fff3d6" strokeWidth={9} strokeLinecap="round" opacity={0.75 * (1 - r / 900)} /> : null; })}<g transform={`translate(${x} ${y}) scale(${pop(q, 0)})`}><Isim uid={uid} x={0} y={0} t={t} c={c} h={90} rot={-4 + Math.sin(q / 6) * 3} /></g></g>);
const Panel: React.FC<{y: number; h: number; children: React.ReactNode}> = ({y, h, children}) => <AbsoluteFill style={{clipPath: `inset(${y}px 26px ${1920 - y - h}px 26px round 40px)`}}>{children}</AbsoluteFill>;
export const Neden: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kos = k30(33.87, T.neden), q = f - kos;
	if (q < 0) {
		const a = easeOut(range(f, 0, 9)), cag = 30;
		return (
			<AbsoluteFill style={{background: '#3a2030'}}>
				<Cam dx={(1 - a) * -1080}><Panel y={300} h={540}><Cam dy={-560}><Salon /></Cam><Layer filter={GOLGE}><Boncuk x={760} y={540} s={0.84} look={[-0.8, 0]} egim={f > cag + 6 ? -9 : 4} kulak={f > cag + 6 ? 0.55 + impulse(f, cag + 6) * 0.6 : 0} dil={f > cag + 6 ? 1 : 0} kuyruk={f > cag + 6 ? Math.sin(f / 1.8) * 26 : 0} kirp={blinkAt(f, 14)} /><Cagri uid="n1" x={292} y={560} q={f - cag} t="BONCUK!" c={YUN.kirmizi} /></Layer></Panel></Cam>
				<Cam dx={(1 - a) * 1080}><Panel y={864} h={500}><Cam dy={-40}><Salon koltuk ufuk={1240} /></Cam><Layer filter={GOLGE}><Duman x={770} y={1080} s={0.78} look={[-0.3, 0]} kus={0.7} kuyruk={Math.sin(f / 8) * 7} kirp={blinkAt(f, 22, 48)} /><Cagri uid="n2" x={280} y={1090} q={f - cag - 5} t="DUMAN!" c={YUN.gri} /></Layer></Panel></Cam>
				<Pill y={196} t="ARAŞTIRMACININ TAHMİNİ" bg="#ffd23f" a={pop(f, 5)} size={50} />
			</AbsoluteFill>
		);
	}
	const fren = easeOut(range(q, 34, 44)), x = q < 34 ? mix(-260, 470, q / 34) : mix(470, 575, fren), kay = q < 34 ? 0 : 130 * fren;
	const n = {x: 935, y: 560, s: 1.75};
	const vur = impulse(q, 42);
	const N = reach(NERMIN, n, {...POSES.ayakta, view: -34, lean: 14 - vur * 8, head: {pitch: 12, yaw: -8, roll: -5}}, {r: {p: [810, 1010], z: 90, hand: 'open', pole: [1, 0.4, -0.4], dir: [-0.1, 0.3, 0.9], palm: [0, -1, 0]}, l: {p: [900, 1040], z: 100, hand: 'open', pole: [1, 0.4, -0.4], dir: [0.3, 0.3, 0.9], palm: [0, -1, 0]}});
	return (
		<AbsoluteFill>
			<Kadraj f={q} plan={[[0, 30, 1.36, 392, 1100, 960, 1.4], [30, 300, 1.05, 620, 1000, 940, 1.12]]}>
				<Cam dx={q < 30 ? -((q * 5) % 40) : 0}><Salon ufuk={1130} /></Cam>
				<Layer><defs><Ilmek id="kl" y={YUN.kirmizi} s={44} /></defs>
					{/* kilim: fren yaparken önünde kırışır */}
					<path d={`M${40 + kay} 1270 H${780 + kay * 0.5} ${fren > 0 ? `q30 ${-70 * fren} 60 0 q30 ${-54 * fren} 60 0` : 'h120'} L${960 + kay * 0.4} 1430 H${-60 + kay} Z`} fill="url(#kl)" stroke={YUN.krem.c} strokeWidth={12} strokeLinejoin="round" /></Layer>
				<Actor c={NERMIN} pose={N.pose} expr={{...TATLI, look: [-1.8, 1]}} x={n.x} y={n.y} s={n.s} rim={RIM} />
				<Layer filter={GOLGE}>{q < 36 ? [0, 1, 2, 3].map((i) => <path key={i} d={`M${x - 330 - i * 46} ${1030 + i * 62} h${-150 + i * 14}`} stroke="#fff3d6" strokeWidth={10} strokeLinecap="round" opacity={0.6} />) : null}
					{q > 34 && q < 54 ? [0, 1, 2].map((i) => <circle key={i} cx={x + 160 + i * 40} cy={1350 - (q - 34) * (2 + i)} r={18 + (q - 34) * 1.6} fill="#f6e2c4" opacity={0.5 * (1 - (q - 34) / 20)} />) : null}
					<KosanBoncuk x={x} y={1140} s={0.98} faz={q / 11} fren={fren} /></Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 13 · "Kedi… sadece duyuyor."
export const Duyuyor: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kul = k30(37.03, T.duyuyor), don = k30(37.62, T.duyuyor), d = range(f, don, don + 9);
	const yatay = d < 0.5 ? 1 - d * 1.84 : (d - 0.5) * 1.84 + 0.08, arka = d >= 0.5;
	const kulak: [number, number] = [f >= kul - 14 && f < kul ? 0 : impulse(f, kul) * 10, f < kul ? 0 : 46 * easeOut(range(f, kul, kul + 5)) * (arka ? 0.6 : 1)];
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, kul - 2, 1, 540, 960, 960, 1.05], [kul - 2, don - 1, 1.46, 670, 760, 760, 1.54], [don - 1, 300, 1, 540, 960, 960, 1.05]]}>
				<Salon koltuk ufuk={1250} />
				<Layer filter={GOLGE}><ellipse cx={660} cy={1302} rx={230} ry={30} fill="#1a0f1c" opacity={0.4} />
					<Duman x={660} y={870} s={1.14} yatay={yatay} arka={arka} look={[f < kul ? 0 : -0.7, 0]} kus={arka ? 0.3 : 0.75} egim={f < kul ? 0 : arka ? -4 : 3} kulak={kulak} kirp={blinkAt(f, 10)} kuyruk={arka ? Math.sin(f / 3) * 12 : Math.sin(f / 7) * 6} /></Layer>
				{f < kul - 2 ? <Layer><Cagri uid="dy1" x={240} y={600} q={f - 4} t="DUMAN!" c={YUN.gri} /></Layer> : null}
			</Kadraj>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 14 · yorum: boş yama örülür
export const Yorum: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const u = easeInOut(range(f, 2, 40)), Y = 655, H = 330, sag = Math.sin(f * 0.9) > 0, cy = Y + H * u, yanip = Math.floor(f / 9) % 2 === 0;
	return (
		<AbsoluteFill>
			<Cam z={1 + f * 0.0007}>
				<YemekOdasi blur={16} />
				<AbsoluteFill style={{background: 'rgba(34,16,26,0.34)'}} />
				<Layer filter="drop-shadow(0 22px 20px rgba(30,10,20,.5))">
					<defs><Ilmek id="yr" y={YUN.kirmizi} s={56} /><clipPath id="yr-c"><rect x={130} y={Y - 20} width={820} height={H * u + 20} /></clipPath></defs>
					<g clipPath="url(#yr-c)"><rect x={150} y={Y} width={780} height={H} rx={60} fill="url(#yr)" stroke={YUN.kirmizi.d} strokeWidth={16} /><rect x={184} y={Y + 34} width={712} height={H - 68} rx={40} fill="none" stroke={YUN.krem.c} strokeWidth={12} strokeDasharray="40 28" strokeLinecap="round" /></g>
				</Layer>
				<Layer>
					{u < 1 ? <g><Ip d={`M${sag ? 930 : 150} ${cy} C1010 ${cy + 130} 860 ${cy + 210} 880 1250`} y={YUN.kirmizi} w={14} />{[1, -1].map((e) => <g key={e} transform={`translate(${540 + e * 40} ${cy}) rotate(${e * (-11 - Math.sin(f * 0.9 + (e > 0 ? 0 : 1.6)) * 5)})`}><rect x={e > 0 ? -60 : -470} y={-12} width={530} height={24} rx={12} fill="#d9a86a" /><rect x={e > 0 ? -60 : -470} y={-9} width={530} height={6} rx={3} fill="#fff" opacity={0.45} /><circle cx={e > 0 ? 476 : -476} r={25} fill="#4a7fb5" /></g>)}</g> : null}
					<Sofra y={1330} />
					<Boncuk x={230} y={1175} s={0.52} look={[0.7, -0.9]} egim={Math.sin(f / 6) * 9} kulak={0.3 + Math.sin(f / 4) * 0.2} dil={0.9} kirp={blinkAt(f, 30, 78)} />
					<Duman x={600} y={1185} s={0.52} look={[0.9, 0.2]} egim={5 + Math.sin(f / 9) * 4} kus={0.35} kuyruk={Math.sin(f / 5) * 12} kirp={blinkAt(f, 52)} kulak={[0, impulse(f, 44) * 18]} />
					<Yumak uid="yr1" x={850 + Math.sin(f / 6) * 14} y={1310} r={74} c={YUN.kirmizi} rot={-f * 6 * (1 - range(f, 34, 44))} />
					{f >= 40 ? <g transform={`translate(540 ${Y + H / 2}) scale(${pop(f, 40)})`}><text y={52} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={190} fill={YUN.krem.c}>?</text><rect x={-250} y={86} width={500} height={16} rx={8} fill={YUN.krem.c} opacity={yanip ? 1 : 0.35} /></g> : null}
				</Layer>
			</Cam>
			<Ust /><Cam z={pop(f, 3) || 0.001} cy={480}><Txt top={400} a="ÖNCE KİMİN" b="ADI ÇIKIYOR?" size={100} /></Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 15 · köfte hırsızı → döngü
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const kap = 7, x = f < kap ? mix(-80, 250, easeOut(f / kap)) : mix(250, 1500, easeIn(range(f, kap + 1, 34)));
	const n = {x: 520, y: 620, s: 2};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: mix(-10, 26, range(f, 4, 14)), lean: 8, head: {yaw: mix(-14, 12, range(f, 4, 16)), pitch: 2}}, {
		l: {p: [mix(760, 880, range(f, 6, 16)), 1000 + Math.sin(f / 2.2) * 14], z: 100, hand: 'point', pole: [0.4, 1, -0.3]}, r: {p: [300, 1190 + Math.sin(f / 2.2 + 1) * 10], z: 60, hand: 'fist', pole: [1, 0.5, -0.3]},
	});
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 200, 1.12, 540, 1000, 960, 1.04]]}>
				<YemekOdasi />
				<Actor c={NERMIN} pose={N.pose} expr={{...KIZGIN, mouth: konus('nermin', T.son + f / 30) ? 'o' : 'neutral'}} talk={konus('nermin', T.son + f / 30)} x={n.x} y={n.y} s={n.s} rim={RIM} />
				<Layer><Sofra y={1500} /></Layer>
				<Layer filter={GOLGE}><g transform={`translate(262 1610) rotate(${impulse(f, kap) * 9})`}><Tabak x={0} y={0} s={1.25} dolu={f < kap} /></g>
					{f >= kap && f < 26 ? [0, 1, 2, 3].map((i) => { const q = f - kap; return <ellipse key={i} cx={300 + q * (4 + i * 5)} cy={1580 - q * (13 - i * 2) + q * q * 0.95} rx={34} ry={19} fill="#7a3d20" transform={`rotate(${0})`} />; }) : null}
					<KosanDuman x={x} y={1385} s={0.92} faz={f / 10} kofte={f >= kap} /></Layer>
			</Kadraj>
		</AbsoluteFill>
	);
};

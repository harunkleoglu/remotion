// "Odada ne değişti?" · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'e göre.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {blinkAt, Cam, mix, Pill, pop} from '../BlindSpot/Shots';
import {Txt} from '../Bread/Hooks';
import {Expression} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {lerpPose, mirrorPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Confetti, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {impulse} from '../Kit/Scenes';
import {Kadraj} from '../YeniYil/Shots';
import {degis, DUR, El, HANDS, HEPSI, Oyun, X} from './oyun';
import {AskidaCeket, Bitki, Degisim, EskiPerde, EskiTablo, mertCeket, Oda} from './parts';
import {T} from './timing';

const E = (name: string, eyeOpen: number, look: [number, number], brows: [number, number, number, number], mouth: Expression['mouth']): Expression => ({name, eyeOpen, look, brows, mouth});
const MASUM = E('Masum', 1.05, [0, 0], [-5, -5, 1, -1], 'smile');
const SORU = E('Soru', 1.1, [0, 0], [-7, -1, 1, 0], 'smile');
const DONUK = E('Donuk', 1.3, [2.2, -0.6], [-7, -7, 3, -1], 'side');
const SOK = E('Şok', 1.4, [0, 0], [-8, -8, 3, -2], 'o');
const SASKIN = E('Şaşkın', 1.3, [0, 0.4], [-7, -4, 2, -2], 'o');
const YAKALANDI = E('Yakalandı', 1.3, [0, 0], [-6, -6, 2, -2], 'side');
const RAHAT = E('Rahat', 0.85, [0, 1.6], [-1, -1, 0.5, 0], 'neutral');
const k30 = (t: number, a: number) => Math.round((t - a) * 30);
const Ust: React.FC<{o?: number}> = ({o = 1}) => <AbsoluteFill style={{opacity: o, background: 'linear-gradient(180deg, rgba(8,20,30,0.9) 0%, rgba(8,20,30,0.62) 17%, rgba(0,0,0,0) 27%)'}} />;

// ---------------------------------------------------------------- 1 · oyun (0 – "Bildin, değil mi?")
export const OyunSahne: React.FC = () => {
	const f = useCurrentFrame();
	const ac = Math.round(15.84 * 30), yuz = Math.round(16.68 * 30);
	const expr = f >= 432 && f < ac ? SORU : f >= 122 && f < 170 ? MASUM : undefined;
	const yazi = 1 - range(f, 50, 57);
	return (
		<AbsoluteFill>
			{/* deney boyunca (4. sn'den sonra) kadraj sabit: göz bilyede kalsın, oda hep görünsün */}
			<Kadraj f={f} plan={[[58, 122, 1.34, 560, 1300, 1230, 1.4], [ac, yuz, 1.75, 300, 1330, 1100, 1.9], [yuz, 999, 1.7, 540, 620, 760, 1.8]]}>
				<Oyun g={f} expr={f >= yuz ? E('Sevinç', 0.8, [0, 0.2], [-4, -4, 1, 0], 'smile') : expr} bas={f >= yuz ? {pitch: 2, yaw: 0, roll: -6 + Math.sin((f - yuz) / 3) * 3} : f >= 432 && f < ac ? {pitch: 0, yaw: 0, roll: 5} : undefined} />
			</Kadraj>
			{f >= ac + 8 && f < yuz ? <Layer><g transform="translate(0 -300)"><Confetti n={46} seed="oda" f={(f - ac - 8) * 7} colors={['#ffd34f', '#ff6b5e', '#7fd6a0', '#7cc4ff', '#fff']} /></g></Layer> : null}
			{yazi > 0 ? <AbsoluteFill style={{opacity: yazi}}><Ust /><Txt top={175} a="BİLYEDEN" b="GÖZÜNÜ AYIRMA" size={104} /></AbsoluteFill> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 2 · "Peki… odada ne değişti?"
export const Soru: React.FC = () => {
	const f = useCurrentFrame();
	const gen = k30(18.7, T.oda);
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, gen, 1.95, 540, 620, 800, 2.15]]}>
				<Oyun g={545 + f} d={HEPSI} kalkis={0} expr={f < 9 ? E('Sevinç', 0.8, [0, 0.2], [-4, -4, 1, 0], 'smile') : f < gen ? {...DONUK, look: [mix(0, 2.6, easeOut(range(f, 9, 16))), -0.5]} : SASKIN} bas={f < gen ? {pitch: 2, yaw: mix(0, 10, range(f, 10, 20)), roll: 0} : {pitch: -2, yaw: Math.sin((f - gen) / 7) * 24, roll: 0}} />
			</Kadraj>
			{f >= gen ? <><Ust /><Cam z={pop(f, gen)} cy={270}><Txt top={175} a="ODADA NE" b="DEĞİŞTİ?" size={104} /></Cam></> : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · geri sarma: Can suçüstü
const KosanCan: React.FC<{f: number}> = ({f}) => {
	// tabloyla sağdan sola, saksıyla geri, perdeyle yine sola
	const tur = Math.min(2, Math.floor(f / 13)), t = (f - tur * 13) / 13;
	const x = tur % 2 ? mix(60, 1040, t) : mix(1040, 60, t);
	const at = {x, y: 700 + Math.abs(Math.sin(f / 1.6)) * -16, s: 1.35};
	const yon = tur % 2 ? 1 : -1;
	const C = reach(CAN, at, {...walkCycle((f / 9) % 1), view: 40 * yon, lean: 12, head: {yaw: -18 * yon}}, {r: {p: [x - 80, 1065], z: 90, hand: 'fist', pole: [1, 0.6, -0.3]}, l: {p: [x + 80, 1065], z: 90, hand: 'fist', pole: [1, 0.6, -0.3]}});
	return (
		<>
			<Actor c={CAN} pose={C.pose} expr={SOK} x={at.x} y={at.y} s={at.s} />
			<Layer><g transform={`translate(${x} ${1070}) rotate(${Math.sin(f / 1.6) * 7})`}>{tur === 0 ? <EskiTablo /> : tur === 1 ? <g transform="translate(0 0) scale(1.1)"><Bitki k={0} /></g> : <g transform="scale(0.75)"><EskiPerde /></g>}</g></Layer>
			<Actor c={CAN} pose={C.pose} only="arms" x={at.x} y={at.y} s={at.s} />
		</>
	);
};
export const Geri: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: 'saturate(0.8) contrast(1.05)'}}><Oyun g={mix(DUR + 14, 170, range(f, 0, 38))} f={f} expr={RAHAT} arka={<KosanCan f={f} />} /></AbsoluteFill>
			<Layer>
				{[0, 1, 2].map((i) => <rect key={i} y={((i * 700 - f * 62) % 2100 + 2100) % 2100 - 90} width={1080} height={64} fill="#fff" opacity={0.09} />)}
				{Array.from({length: 96}, (_, i) => <rect key={i} y={i * 20} width={1080} height={3} fill="#000" opacity={0.12} />)}
				<g transform={`translate(540 270) scale(${1 + impulse(f, 0) * 0.15})`}><rect x={-150} y={-78} width={300} height={156} rx={34} fill="#0d1f2b" opacity={0.85} /><path d="M-6 -44 V44 L-86 0 Z M84 -44 V44 L4 0 Z" fill="#ffd23f" /></g>
			</Layer>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · beş değişiklik
/** Can, eski eşya elinde, yakalanmış. x: durduğu yer */
const Hirsiz: React.FC<{f: number; x: number; y?: number; gen?: number; esya: React.ReactNode; dy?: number; bas?: React.ReactNode; bak?: number}> = ({f, x, y = 700, gen = 100, esya, dy = 0, bas, bak = 0}) => {
	const donus = easeOut(range(f, 8, 14)); // önce arkadaki eşyaya bakar, sonra kameraya
	const at = {x, y: y + Math.sin(f / 5) * 2, s: 1.35};
	const C = reach(CAN, at, {...POSES.ayakta, view: 0, shrug: 3 + 5 * donus, head: {yaw: mix(bak, 0, donus), pitch: 2, roll: donus * 4}}, {r: {p: [x - gen, 1062 + dy], z: 95, hand: 'fist', pole: [1, 0.6, -0.3]}, l: {p: [x + gen, 1062 + dy], z: 95, hand: 'fist', pole: [1, 0.6, -0.3]}});
	return (
		<>
			<Actor c={CAN} pose={C.pose} expr={donus > 0.5 ? YAKALANDI : RAHAT} x={at.x} y={at.y} s={at.s} blink={blinkAt(f, 20)} />
			<Layer><g transform={`translate(${x} 1070)`}>{esya}</g>{bas ? <g transform={`translate(${x} ${at.y})`}>{bas}</g> : null}</Layer>
			<Actor c={CAN} pose={C.pose} only="arms" x={at.x} y={at.y} s={at.s} />
		</>
	);
};
const kP = k30(T.bes, T.bes), kT = k30(22.4, T.bes), kS = k30(23.36, T.bes), kL = k30(24.32, T.bes), kC = k30(25.2, T.bes), kB = k30(26.96, T.bes);
const No: React.FC<{f: number; at: number; t: string}> = ({f, at, t}) => <Pill y={250} t={t} bg="#ffd23f" a={pop(f, at + 1)} size={76} />;
const Halka: React.FC<{f: number; at: number; x: number; y: number; rx: number; ry: number}> = ({f, at, x, y, rx, ry}) => { const a = pop(f, at); return a ? <ellipse cx={x} cy={y} rx={rx * a} ry={ry * a} fill="none" stroke="#ffd23f" strokeWidth={11} strokeDasharray="34 16" strokeDashoffset={-f * 2} /> : null; };

export const Bes: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const yeni = (at: number) => easeInOut(range(f, at + 5, at + 10));
	const d: Degisim = {perde: yeni(kP), tablo: yeni(kT), bitki: yeni(kS), lamba: yeni(kL), ceket: yeni(kC + 4)};
	if (f >= kB) {
		// önce/sonra iki kez: hepsi halkalı
		const g = f - kB;
		const v = easeInOut(range(g, 10, 15)) - easeInOut(range(g, 26, 31)) + easeInOut(range(g, 42, 47));
		return (
			<AbsoluteFill>
				<Oyun g={545 + g} f={f} d={{perde: v, tablo: v, bitki: v, lamba: v, ceket: v}} kalkis={0} expr={SOK} bas={{pitch: 0, roll: 0, yaw: Math.sin(g / 6) * 18}} />
				<Cam dy={-180}><Layer><Halka f={g} at={1} x={196} y={800} rx={215} ry={300} /><Halka f={g} at={4} x={884} y={675} rx={185} ry={165} /><Halka f={g} at={7} x={196} y={960} rx={92} ry={125} /><Halka f={g} at={10} x={900} y={990} rx={125} ry={105} /><Halka f={g} at={13} x={540} y={1090} rx={205} ry={215} /></Layer></Cam>
				<Ust /><Pill y={210} t={v > 0.5 ? 'SONRA' : 'ÖNCE'} bg={v > 0.5 ? '#ffd23f' : '#ffffff'} size={84} />
			</AbsoluteFill>
		);
	}
	if (f >= kC) {
		const g = f - kC;
		const a = {x: 360, y: 640, s: 1.85};
		const M = reach(MERT, a, {...POSES.ayakta, view: 8, head: {pitch: mix(0, 24, easeOut(range(g, 10, 17))) - 26 * easeOut(range(g, 32, 38)), yaw: 6}, shrug: 7 * easeOut(range(g, 12, 18))}, {
			r: {p: [215, 1130], z: 90, hand: 'open', pole: [0.4, 1, -0.4], dir: [0.5, -0.5, 0.5], palm: [0, -0.7, 0.7]}, l: {p: [520, 1130], z: 90, hand: 'open', pole: [0.4, 1, -0.4], dir: [0.5, -0.5, 0.5], palm: [0, -0.7, 0.7]},
		});
		const cy = Math.sin(g / 5) * 4;
		const c = {x: 800, y: 730, s: 1.6};
		const C = reach(CAN, c, {...POSES.ayakta, view: -8, shrug: 6, head: {yaw: mix(-24, 4, range(g, 26, 32)), roll: 5}}, {l: {p: [905, 985 + cy], z: 110, hand: 'fist', pole: [1, 0.7, -0.3]}, r: {p: [690, 1330], z: 40, hand: 'relaxed'}});
		return (
			<AbsoluteFill>
				<Kadraj f={g} plan={[[0, 28, 1.62, 335, 900, 900, 1.68], [28, 60, 1.08, 560, 900, 900, 1.13]]}>
					<Oda d={d} />
					<Actor c={mertCeket(d.ceket)} pose={M.pose} expr={g < 12 ? RAHAT : g < 32 ? {...SASKIN, look: [0, 2]} : SOK} x={a.x} y={a.y} s={a.s} />
					<Actor c={CAN} pose={C.pose} expr={g < 26 ? {...YAKALANDI, look: [-2, 0]} : YAKALANDI} x={c.x} y={c.y} s={c.s} />
					<Layer><g transform={`translate(${C.l[0]} ${C.l[1] + 20}) rotate(${Math.sin(g / 6) * 4}) scale(0.95)`}><AskidaCeket /></g></Layer>
					<Actor c={CAN} pose={{...C.pose}} only="arms" x={c.x} y={c.y} s={c.s} />
				</Kadraj>
				<No f={f} at={kC} t="5 · CEKET" />
			</AbsoluteFill>
		);
	}
	const sol = f < kT || (f >= kS && f < kL);
	const at = f < kT ? kP : f < kS ? kT : f < kL ? kS : kL;
	const g = f - at;
	const shade = <g><path d="M-68 -70 H68 L112 62 H-112 Z" fill="#f2e2bd" /><path d="M-112 62 H112 L107 46 H-107 Z" fill="#000" opacity={0.14} /></g>;
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[kP, kT, 1.7, 300, 860, 900, 1.78], [kT, kS, 1.7, 800, 850, 900, 1.78], [kS, kL, 1.95, 300, 960, 960, 2.05], [kL, kC, 1.8, 790, 900, 900, 1.9]]}>
				<Oda d={d} />
				{at === kP ? <Hirsiz f={g} x={478} bak={-30} gen={104} esya={<g transform="scale(0.8)"><EskiPerde /></g>} /> : null}
				{at === kT ? <Hirsiz f={g} x={600} bak={30} gen={108} esya={<EskiTablo />} /> : null}
				{at === kS ? <Hirsiz f={g} x={440} bak={-30} gen={52} dy={36} esya={<Bitki k={0} />} /> : null}
				{at === kL ? <Hirsiz f={g} x={640} bak={30} gen={84} dy={90} esya={null} bas={<g transform={`translate(0 -10) rotate(${Math.sin(g / 4) * 3})`}>{shade}</g>} /> : null}
			</Kadraj>
			<No f={f} at={at} t={at === kP ? '1 · PERDE' : at === kT ? '2 · TABLO' : sol ? '3 · SAKSI' : '4 · LAMBA'} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · değişim körlüğü: dikkat bir spot ışığı
export const Ad: React.FC = () => {
	const f = useCurrentFrame();
	const spot = k30(30.4, T.ad), ad = k30(30.8, T.ad);
	const g = 326 + Math.max(0, f - spot) * 1.35;
	const kar = easeInOut(range(f, spot, spot + 8)) * 0.4 + (f >= spot ? 0.6 : 0);
	const d = f < spot ? HEPSI : {perde: range(f, 40, 90), tablo: range(f, 40, 90), bitki: range(f, 40, 90), lamba: range(f, 40, 90), ceket: range(f, 40, 90)};
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, spot, 1.7, 540, 640, 800, 1.8]]}>
				<Cam dy={f < spot ? 0 : -80}><Oyun g={f < spot ? 545 : g} f={f} d={d} kalkis={0} expr={f < spot ? SASKIN : undefined} bas={f < spot ? {roll: mix(-5, 7, easeInOut(range(f, 3, 14))), yaw: 0, pitch: 0} : undefined} /></Cam>
			</Kadraj>
			<AbsoluteFill style={{opacity: kar, background: `radial-gradient(ellipse 520px 250px at ${540 + Math.sin(f / 8) * 30}px 1210px, rgba(4,10,18,0) 55%, rgba(4,10,18,0.84) 100%)`}} />
			{f >= ad ? <Cam z={pop(f, ad)} cy={330}><Txt top={210} a="DEĞİŞİM" b="KÖRLÜĞÜ" size={130} /></Cam> : null}
		</AbsoluteFill>
	);
};

/** Kocaman duvar yavaşça renk değiştirir; ikisi de telefondan başını kaldırmaz */
export const Yavas: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const yakin = k30(35.32, 32.48);
	const duvar = easeInOut(range(f, 4, yakin - 4)) * 0.6 + range(f, 4, yakin - 4) * 0.4;
	const tel = (p: Pose, n: number): Pose => ({...p, shrug: Math.sin((f + n) / 11), head: {...p.head, pitch: 22 + Math.sin((f + n) / 14) * 3}});
	const m = tel({...POSES.telefon, view: 28}, 0);
	const bakis = easeInOut(range(f, yakin + 10, yakin + 17)) - easeInOut(range(f, yakin + 38, yakin + 45));
	const c0 = tel(mirrorPose({...POSES.telefon, view: 28}), 9);
	const c = lerpPose(c0, {...c0, head: {pitch: -4, yaw: 24, roll: -6}}, bakis);
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, yakin, 1.0, 540, 960, 960, 1.05], [yakin, 200, 1.5, 560, 800, 800, 1.58]]}>
				<Oda d={{...HEPSI, duvar}} />
				<Actor c={mertCeket(1)} pose={m} x={335} y={690} s={1.75} blink={blinkAt(f, 30, 90)} />
				<Actor c={CAN} pose={c} expr={bakis > 0.4 ? E('Hmm', 1.05, [mix(-2, 2, range(f, yakin + 18, yakin + 34)), -1], [-6, 0, 1, 0], 'side') : undefined} x={760} y={720} s={1.75} blink={blinkAt(f, 44, 120)} />
			</Kadraj>
			<Pill y={250} t={f < yakin ? 'YAVAŞ YAVAŞ…' : 'KOCAMAN DUVAR!'} bg="#ffd23f" a={pop(f, f < yakin ? 6 : yakin + 1)} size={72} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · kapanış; bardakların rengi gizlice değişir (6. değişim)
const morluk = (g: number) => range(g, T.yorum * 30, 42.9 * 30);
export const Yorum: React.FC = () => {
	const f = useCurrentFrame();
	const bes: El = {p: [842, 900 + Math.sin(f / 5) * 5], hand: 'open', dir: [0.12, -1, 0.05], palm: [0, 0, 1], pole: [0.8, 1, -0.3]};
	const t = easeOut(range(f, 2, 12));
	const son: El = {...bes, p: [mix(850, bes.p[0], t), mix(1200, bes.p[1], t)]};
	const om = easeInOut(range(f, 40, 48)) - easeInOut(range(f, 74, 82));
	const c = lerpPose({...POSES.ayakta, view: 14, head: {yaw: 16}}, {...POSES.omuz, view: 6}, om);
	return (
		<AbsoluteFill>
			<Oyun g={545} f={f} d={HEPSI} kalkis={0} mor={morluk(f + T.yorum * 30)} expr={MASUM} bas={{pitch: 1, yaw: 0, roll: 4 + Math.sin(f / 9) * 3}} eller={{r: HANDS.ustunde(X[0], 1570), l: son}} arka={<Actor c={CAN} pose={c} expr={om > 0.4 ? E('Bilmem', 1.05, [0, 0], [-5, -5, 2, -1], 'side') : RAHAT} x={196} y={730} s={1.3} blink={blinkAt(f, 30)} />} />
			<Ust /><Cam z={pop(f, 8)} cy={250}><Pill a={1 - easeInOut(range(f, 54, 60))} y={200} t="5'TE KAÇ?" bg="#ffd23f" size={72} /></Cam>
		</AbsoluteFill>
	);
};
/** Can tablonun yerine beğeni kalbini asar */
export const Begen: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const vur = k30(41.12, T.begen);
	const w = f < vur ? 4 * Math.sin(f / 3) : Math.sin((f - vur) / 2.2) * 5 * Math.exp(-(f - vur) / 9);
	const at = {x: 640, y: 720, s: 1.45};
	const as = easeInOut(range(f, 0, 9));
	const py = mix(840, 675, as);
	const C = reach(CAN, at, {...POSES.ayakta, view: 26, head: {yaw: f < vur ? 14 : -20, pitch: -4}}, {l: {p: [760, py + 70], z: 60, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.7, -0.6, 0.3]}});
	return (
		<AbsoluteFill>
			<Kadraj f={f} plan={[[0, 60, 1.6, 790, 800, 900, 1.7]]}>
				<Oda d={HEPSI} />
				<Layer><g transform={`translate(884 ${py}) rotate(${w})`}><rect x={-156} y={-131} width={312} height={262} fill="#5a3b27" /><rect x={-130} y={-105} width={260} height={210} fill="#fff4e4" /><path transform={`scale(${1.9 + impulse(f, vur) * 0.7})`} d="M0 40 C-70 -6 -44 -52 0 -18 C44 -52 70 -6 0 40 Z" fill={f < vur ? '#c9bfb2' : '#e8362f'} /></g></Layer>
				<Actor c={CAN} pose={C.pose} expr={f < vur ? RAHAT : MASUM} x={at.x} y={at.y} s={at.s} />
			</Kadraj>
		</AbsoluteFill>
	);
};
/** Oyun yeniden kurulur: oda ilk hâlinde, bilye sağda; yalnız bardaklar başka renkte */
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	return <Oyun g={0} f={f} d={degis(0)} kalkis={easeOut(range(f, 10, 20))} mor={morluk(f + T.takip * 30)} />;
};
export const OdaKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#14222c'}}>
		<Cam dy={200}><Oyun g={0} /></Cam>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,18,26,0.97) 0%, rgba(8,18,26,0.92) 24%, rgba(8,18,26,0) 36%)'}} />
		<Txt top={290} a="BİLYE" b="HANGİ BARDAKTA?" size={104} />
	</AbsoluteFill>
);

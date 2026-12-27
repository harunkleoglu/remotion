// Yanlış isim · kapı 2: üç kanca taslağı ve kafanın içindeki örgü dünyasından bir kare.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Expression, NERMIN} from '../Cast/characters';
import {CAN} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, Layer} from '../EvGenci/props';
import {Boncuk, Duman, Ilmek, Ip, Isim, MamaKabi, Sofra, Tabak, YemekOdasi, YUN, Yumak} from './parts';

const SESLEN: Expression = {name: 'Sesleniyor', eyeOpen: 1.05, look: [0, 0], brows: [-4, -4, 2, 0], mouth: 'o'};
const TATLI: Expression = {name: 'Tatlı', eyeOpen: 0.82, look: [-1.6, 0.8], brows: [-3, -3, 1, 0], mouth: 'smile'};
const YOKARTIK: Expression = {name: 'Yok artık', eyeOpen: 1.32, look: [-0.6, 1.2], brows: [-7, -3, 1, -3], mouth: 'o'};
const Ust: React.FC<{c?: string}> = ({c = '34,16,26'}) => <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(${c},0.92) 0%, rgba(${c},0.62) 21%, rgba(${c},0) 36%)`}} />;
const GOLGE = 'drop-shadow(0 14px 12px rgba(50,20,10,.4))';

/** Kollar sofranın önünde: verilen dikdörtgen içi ikinci kez, masanın üstüne çizilir */
const Onde: React.FC<{x0: number; x1: number; y: number; children: React.ReactNode}> = ({x0, x1, y, children}) => <AbsoluteFill style={{clipPath: `inset(${y}px ${1080 - x1}px 0px ${x0}px)`}}>{children}</AbsoluteFill>;

/** A · sofrada köpeğe tabak, oğluna mama kabı */
const Sahne: React.FC<{ust?: number}> = ({ust = 200}) => {
	resetIds();
	const n = {x: 530, y: 610, s: 2};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: -16, lean: 4, bend: -3, head: {pitch: 8, yaw: -10, roll: -6}}, {
		r: {p: [214, 934], z: 125, hand: 'relaxed', pole: [0.4, -1, 0], dir: [0.8, 0.5, 0.3], palm: [0, 1, -0.2]},
	});
	const c = {x: 838, y: 770, s: 2.25};
	const C = reach(CAN, c, {...POSES.ayakta, view: -10, lean: 6, head: {pitch: 14, roll: 6}, shrug: 6}, {
		r: {p: [606, 1590], z: 130, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.1, 0.5, 0.8]}, l: {p: [1030, 1590], z: 130, hand: 'open', pole: [1, 0.2, -0.4], dir: [0.1, 0.5, 0.8]},
	});
	const nermin = <Actor c={NERMIN} pose={N.pose} expr={TATLI} x={n.x} y={n.y} s={n.s} />;
	const can = <Actor c={CAN} pose={C.pose} expr={YOKARTIK} x={c.x} y={c.y} s={c.s} rim="rgba(255,220,160,0.4)" />;
	return (
		<AbsoluteFill>
			<YemekOdasi />
			{nermin}
			<Layer filter={GOLGE}><Boncuk x={238} y={1220} s={1.3} pecete egim={-5} look={[0.6, 0.2]} /></Layer>
			{/* Nermin Teyze'nin eli köpeğin başında */}
			<AbsoluteFill style={{clipPath: 'inset(0px 560px 760px 0px)'}}><Actor c={NERMIN} pose={N.pose} x={n.x} y={n.y} s={n.s} only="arms" /></AbsoluteFill>
			{can}
			<Layer><Sofra y={1500} /></Layer>
			<Layer filter={GOLGE}><Tabak x={262} y={1610} s={1.25} /></Layer>
			<Onde x0={0} x1={1080} y={1460}><Actor c={CAN} pose={C.pose} x={c.x} y={c.y} s={c.s} only="arms" /></Onde>
			<Layer filter={GOLGE}><MamaKabi x={818} y={1600} s={0.98} /></Layer>
			<Ust /><Txt top={ust} a="ANNEM BENİ" b="KÖPEKLE KARIŞTIRDI" size={92} />
		</AbsoluteFill>
	);
};

export const IsimKancaA: React.FC = () => <Sahne />;
/** Kapak: başlık 4:5 ve 3:4 kırpmanın içinde kalır */
export const IsimKapak: React.FC = () => <Sahne ust={318} />;

/** B · Nermin Teyze sesleniyor; isimler ağzından örgü ipiyle dizi dizi çıkıyor */
export const IsimKancaB: React.FC = () => {
	resetIds();
	const n = {x: 300, y: 560, s: 3.5};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: 26, lean: 4, head: {pitch: -4}}, {});
	return (
		<AbsoluteFill>
			<YemekOdasi blur={9} lamba={300} />
			<Actor c={NERMIN} pose={N.pose} expr={SESLEN} talk={1} x={n.x} y={n.y} s={n.s} rim="rgba(255,220,160,0.28)" />
			<Layer>
				<Ip d="M424 868 C580 850 640 700 800 720 C1010 750 1000 940 830 980 C660 1020 600 1120 720 1200 C860 1290 960 1330 880 1450" y={YUN.kirmizi} w={17} />
				<Isim uid="ece" x={780} y={716} t="ECE" c={YUN.hardal} h={136} rot={-7} /><Isim uid="arda" x={790} y={968} t="ARDA" c={YUN.yesil} h={150} rot={6} /><Isim uid="bon" x={700} y={1226} t="BONCUK" c={YUN.kirmizi} h={158} rot={-6} />
			</Layer>
			<Layer filter={GOLGE}><Boncuk x={800} y={1650} s={1.08} look={[-0.7, -0.8]} egim={9} kulak={0.5} /></Layer>
			<Ust /><Txt top={200} a="ÖNCE KÖPEK," b="SONRA BEN" size={124} />
		</AbsoluteFill>
	);
};

const NC = {...NERMIN, id: 'nermin-topuz', hair: NERMIN.hair.slice(0, 3)};
/** C · topuzu dev bir yumak: bütün aile aynı ipe sarılı */
export const IsimKancaC: React.FC = () => {
	resetIds();
	const n = {x: 540, y: 1240, s: 4.3};
	return (
		<AbsoluteFill>
			<YemekOdasi blur={12} />
			<Layer filter={GOLGE}><Yumak uid="tpz" x={540} y={960} r={330} c={YUN.gumus} karisik={[YUN.gumus, YUN.hardal, YUN.gumus, YUN.yesil, YUN.kirmizi, YUN.gumus, YUN.mavi]} rot={12} /></Layer>
			<Actor c={NC} pose={{...POSES.ayakta, head: {pitch: 2, roll: -3}}} expr={{name: 'Yukarı', eyeOpen: 1.1, look: [0.6, -2], brows: [-5, -5, 2, 0], mouth: 'side'}} x={n.x} y={n.y} s={n.s} rim="rgba(255,220,160,0.28)" />
			<Layer>
				<Ip d="M330 700 C200 560 80 760 170 880 C230 960 330 940 400 900" y={YUN.hardal} w={15} /><Ip d="M760 720 C900 560 1060 700 960 850 C900 940 800 930 720 960" y={YUN.yesil} w={15} /><Ip d="M260 1090 C80 1080 90 1230 240 1220" y={YUN.mavi} w={15} /><Ip d="M820 1090 C1010 1060 1040 1200 880 1230" y={YUN.kirmizi} w={15} />
				<Isim uid="c1" x={226} y={770} t="ECE" c={YUN.hardal} h={124} rot={-12} /><Isim uid="c2" x={836} y={772} t="ARDA" c={YUN.yesil} h={124} rot={10} /><Isim uid="c3" x={214} y={1150} t="CAN?" c={YUN.mavi} h={118} rot={7} /><Isim uid="c4" x={778} y={1140} t="BONCUK" c={YUN.kirmizi} h={118} rot={-7} />
			</Layer>
			<Ust /><Txt top={200} a="ANNEN NEDEN" b="ADINI KARIŞTIRIR?" size={104} />
		</AbsoluteFill>
	);
};

/** Büyük an: kafanın içi. Aile tek yumakta; Duman'ın adı ayrı, küçük bir yumakta */
export const IsimDunya: React.FC = () => {
	resetIds();
	const n = {x: 236, y: 1016, s: 0.72};
	const N = reach(NERMIN, n, {...POSES.ayakta, view: 40, lean: -8, head: {pitch: -14}}, {
		r: {p: [350, 1180], z: 60, hand: 'fist', pole: [0.6, 1, -0.2]}, l: {p: [388, 1160], z: 70, hand: 'fist', pole: [0.6, 1, -0.2]},
	});
	return (
		<AbsoluteFill style={{background: YUN.gece.d}}>
			<Layer>
				<defs><Ilmek id="dn-a" y={YUN.gece} s={44} /><Ilmek id="dn-b" y={YUN.lila} s={58} /><Ilmek id="dn-c" y={{c: '#7a3f55', d: '#552a3e', l: '#a4627a'}} s={76} />
					<radialGradient id="dn-i" cx="0.52" cy="0.38" r="0.62"><stop offset="0" stopColor="#ffdca0" stopOpacity={0.6} /><stop offset="0.5" stopColor="#ff9c6a" stopOpacity={0.14} /><stop offset="1" stopColor="#120a1c" stopOpacity={0.72} /></radialGradient></defs>
				<rect width={1080} height={1920} fill="url(#dn-a)" />
				{Array.from({length: 26}, (_, i) => <circle key={i} cx={(i * 397) % 1080} cy={(i * 271) % 1000} r={5 + (i % 4) * 2} fill="#ffe6b0" opacity={0.65} />)}
				<path d="M-20 1180 Q260 1040 560 1150 T1100 1090 V1920 H-20 Z" fill="#1a0f1c" opacity={0.4} transform="translate(0 -22)" /><path d="M-20 1180 Q260 1040 560 1150 T1100 1090 V1920 H-20 Z" fill="url(#dn-b)" />
				<path d="M-20 1520 Q330 1390 700 1500 T1100 1460 V1920 H-20 Z" fill="#1a0f1c" opacity={0.45} transform="translate(0 -26)" /><path d="M-20 1520 Q330 1390 700 1500 T1100 1460 V1920 H-20 Z" fill="url(#dn-c)" />
				<rect width={1080} height={1920} fill="url(#dn-i)" />
			</Layer>
			<Layer filter="drop-shadow(0 26px 22px rgba(20,8,26,.6))"><Yumak uid="aile" x={640} y={850} r={318} c={YUN.krem} karisik={[YUN.hardal, YUN.yesil, YUN.mavi, YUN.kirmizi, YUN.krem]} rot={-10} /></Layer>
			<Layer>
				<Ip d="M388 1164 C470 1220 420 1040 470 930 C520 840 620 900 700 850" y={YUN.mavi} w={13} />
				<Isim uid="d1" x={560} y={650} t="ECE" c={YUN.hardal} h={122} rot={-12} /><Isim uid="d2" x={790} y={756} t="ARDA" c={YUN.yesil} h={122} rot={9} /><Isim uid="d3" x={560} y={870} t="CAN" c={YUN.mavi} h={122} rot={-6} /><Isim uid="d4" x={716} y={1016} t="BONCUK" c={YUN.kirmizi} h={128} rot={5} />
			</Layer>
			<Actor c={NERMIN} pose={N.pose} expr={SESLEN} x={n.x} y={n.y} s={n.s} rim="rgba(255,220,160,0.6)" />
			<Layer filter="drop-shadow(0 18px 16px rgba(20,8,26,.55))">
				<Yumak uid="kedi" x={436} y={1610} r={74} c={YUN.gri} /><Ip d="M500 1650 C560 1700 600 1650 560 1610" y={YUN.gri} w={10} /><Isim uid="d5" x={372} y={1716} t="DUMAN" c={YUN.gri} h={104} rot={-3} />
				<Duman x={800} y={1360} s={0.92} look={[-0.9, -0.6]} egim={-4} />
			</Layer>
		</AbsoluteFill>
	);
};

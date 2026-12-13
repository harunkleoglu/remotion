// Ev Gencinin Günlüğü · Bölüm 1 · Sahne 5 "Beklenmedik gelişme" (yaklaşık 16 sn).
// Kerem'in odası, akşam: pencere lacivert, masa lambası sıcak, monitör mavi.
// 5.1 zaman geçişi (gündüz → akşam) · 5.2 kapıda Anne, elinde temiz çarşaf · 5.3 Kerem: "Peki ben nerede yatacağım?"
// 5.4 Anne çarşafı bırakıp çıkar · 5.4b yatağa düşen çarşaf, kapı kapanır · 5.5 kameraya dönüş (2.8 ile aynı imza)
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeIn, easeInOut, H, Layer, range, smooth01, W} from './props';
import {ANNE_DOOR, AnneDoor, DEADPAN, SKEPTIC, STERN} from './Sahne2';
import {DEFLATED, Desk, FOCUS, Room, ShotChair, TYPE_BACK, TYPE_FRONT} from './Sahne4';

// ---------- diyalog ----------
const K2 = 10.4; // kameraya konuşma başlangıcı
export const S5_LINES: Line[] = [
	{who: 'anne', from: 12.08, to: 15.2, at: 2.0, text: 'Akşam misafir gelecek. Odanı hazırla, onlar burada yatacak.'},
	{who: 'kerem', from: 35.75, to: 36.89, at: 5.5, text: 'Peki ben nerede yatacağım?'},
	{who: 'anne', from: 15.6, to: 17.4, at: 7.0, text: 'Salonda yatarsın. Ne olacak?'},
	{who: 'kerem', from: 37.15, to: 39.55, at: K2, text: '26 yaşında kendi evime çıkmayı planlıyordum.'},
	{who: 'kerem', from: 39.85, to: 41.43, at: K2 + (39.85 - 37.15), text: 'Şu an kendi odamdan çıkarılıyorum.'},
];
const L = S5_LINES;
const fr = (s: number) => Math.round(s * 30);

export const S5 = {
	aksam: 0,
	anne1: fr(L[0].at - 0.2),
	kerem1: fr(L[1].at - 0.2),
	anne2: fr(L[2].at - 0.15),
	yatak: fr(lineEnd(L[2]) + 0.15),
	kamera: fr(K2 - 0.4),
	son: fr(lineEnd(L[4]) + 1.2),
};
export const SAHNE5_FRAMES = S5.son;

// Anne "Ne olacak?" derken çarşafı bırakır
const DROP = fr(L[2].at + (16.693 - 15.6)); // "Ne" kelimesi
const LAND = S5.yatak + 9;

// ---------- ifadeler / pozlar ----------
const PUZZLED: Expression = {name: 'Şaşkın', eyeOpen: 1.0, look: [2, -0.3], brows: [-2.5, -2.5, 0.8, 0.3], mouth: 'neutral'};
const BRISK: Expression = {...STERN, name: 'Pratik', eyeOpen: 0.9, brows: [0.6, 0.6, -0.3, 1.2]};
const SHEETS: Pose = {
	...ANNE_DOOR,
	id: 'carsaf',
	name: 'Kucağında çarşaf',
	r: {h: [-0.18, 0.6, 0.5], pole: [1, 0.4, -0.2], hand: 'open', dir: [-0.6, -0.1, 0.8]},
	l: {h: [-0.18, 0.6, 0.5], pole: [1, 0.4, -0.2], hand: 'open', dir: [-0.6, -0.1, 0.8]},
};
const SHEETS_LET = (k: number): Pose => ({
	...SHEETS,
	r: {...SHEETS.r, h: [-0.1 + 0.1 * k, 0.6 + 0.25 * k, 0.5 - 0.2 * k]},
	l: {...SHEETS.l, h: [-0.1 + 0.1 * k, 0.6 + 0.25 * k, 0.5 - 0.2 * k]},
});

/** Katlanmış temiz çarşaf yığını (açık mavi + beyaz) */
const SheetStack: React.FC<{x: number; y: number; s?: number; rot?: number; sq?: number}> = ({x, y, s = 1, rot = 0, sq = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + sq * 0.12)} ${s * (1 - sq * 0.2)})`}>
		<rect x={-120} y={-12} width={240} height={46} rx={14} fill="#c7d6e6" />
		<rect x={-120} y={-12} width={240} height={46} rx={14} fill="#000" opacity={0.08} />
		<rect x={-114} y={-50} width={228} height={44} rx={14} fill="#f6f4ef" />
		<rect x={-110} y={-86} width={220} height={40} rx={13} fill="#dde7f1" />
		<path d="M-100 -70 L100 -70 M-104 -30 L104 -30 M-108 10 L108 10" stroke="#b5c3d3" strokeWidth={3} opacity={0.7} />
	</g>
);

// ---------- çekimler ----------
/** 5.1 Zaman geçişi: aynı geniş kadraj, gündüz → akşam. Pencere lacivert olur, lamba yanar. */
const ShotEvening: React.FC = () => {
	const f = useCurrentFrame();
	const eve = smooth01(range(f, 4, 34));
	const z = 1.1 + easeInOut(f / (S5.anne1 - S5.aksam)) * 0.03;
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '600px 1000px'}}>
			<Layer blur={2}>
				<Room f={f} eve={eve} />
				<Desk y={1240} screen f={f} eve={eve} />
			</Layer>
			<Actor c={KEREM_EV} pose={TYPE_BACK(f / 2.2)} expr={FOCUS} x={430} y={640} s={1.75} rim={`rgba(${156 + 99 * eve},${199 + 8 * eve},${255 - 133 * eve},0.5)`} />
			<Layer>
				<path d="M290 1150 Q430 1118 570 1150 L590 1600 Q430 1630 270 1600 Z" fill="#2c3036" />
				<path d="M290 1150 Q430 1118 570 1150" fill="none" stroke="#4a5058" strokeWidth={10} />
				<rect x={230} y={1600} width={400} height={70} rx={24} fill="#24282d" />
				<rect x={418} y={1668} width={26} height={200} fill="#1a1d21" />
				<path d="M250 1880 L431 1850 L612 1880" fill="none" stroke="#1a1d21" strokeWidth={22} strokeLinecap="round" />
				<rect width={W} height={H} fill="#141a2b" opacity={0.25 * eve} />
			</Layer>
		</AbsoluteFill>
	);
};

/** 5.4b Yatağın üstü: çarşaf düşer, koridordan gelen ışık şeridi daralır (kapı kapanır) */
const ShotBed: React.FC = () => {
	const lf = useCurrentFrame();
	const f = lf + S5.yatak;
	const t = range(f, S5.yatak, LAND);
	const y = -300 + easeIn(t) * 1260;
	const sq = f >= LAND ? Math.max(0, 1 - (f - LAND) / 6) * Math.cos((f - LAND) / 1.5) : 0;
	const door = 1 - smooth01(range(f, LAND + 4, LAND + 16)); // 1 açık, 0 kapalı
	return (
		<AbsoluteFill style={{background: '#10131b'}}>
			<Layer>
				{/* yatak: yorgan, yastık köşesi; akşam karanlığı */}
				<rect x={-50} y={-50} width={W + 100} height={H + 100} fill="#3f546b" />
				<path d="M-40 260 Q300 200 640 250 Q760 270 760 380 L740 640 Q700 700 560 700 L-40 720 Z" fill="#e7e4de" />
				<path d="M-40 330 Q300 280 640 320" fill="none" stroke="#c9c4ba" strokeWidth={6} />
				{[0, 1, 2, 3].map((i) => (
					<path key={i} d={`M${-60 + i * 280} 820 C${40 + i * 280} 1100 ${-20 + i * 280} 1500 ${80 + i * 280} 1980`} fill="none" stroke="#33465a" strokeWidth={10} opacity={0.6} />
				))}
				{/* koridor ışığı şeridi */}
				<path
					d={`M${1180} -40 L${1180 - 560 * door} -40 L${760 - 520 * door} ${H + 40} L${1180} ${H + 40} Z`}
					fill="#ffcf8a"
					opacity={0.32 * Math.min(1, door * 3)}
					style={{mixBlendMode: 'screen'}}
				/>
				{/* çarşafın gölgesi */}
				<ellipse cx={480} cy={1040} rx={180 + 140 * t} ry={34 + 26 * t} fill="#000" opacity={0.08 + 0.3 * t} />
				<SheetStack x={480} y={y} s={2.2} rot={-8 + 10 * t} sq={sq} />
				<rect width={W} height={H} fill="#0c1220" opacity={0.18} />
			</Layer>
		</AbsoluteFill>
	);
};

/** 5.5 Kameraya dönüş: kapıya bakan Kerem yavaşça kameraya döner. Arka plan bulanıklaşır, kenarlar kararır. */
const ShotCamera: React.FC = () => {
	const lf = useCurrentFrame();
	const f = lf + S5.kamera;
	const turn = smooth01(range(lf, 2, 14));
	const push = 1.02 + easeInOut(lf / (S5.son - S5.kamera)) * 0.16;
	const expr: Expression = turn < 0.5 ? {...DEFLATED, look: [2, 0.2]} : {...DEADPAN, look: [0, 0], eyeOpen: 0.6};
	const blink = (lf > 6 && lf < 10) || (lf > 120 && lf < 124) ? 1 : 0;
	const bg = 8 + turn * 12;
	const dim = turn * 0.38;
	return (
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px'}}>
			<Layer blur={bg}>
				<Room f={f} glow={0.5} eve={1} />
				<rect x={800} y={1240} width={400} height={30} fill="#8a6a4e" />
				<circle cx={140} cy={900} r={340} fill="#ffcf7a" opacity={0.18} />
			</Layer>
			<Actor
				c={KEREM_EV}
				pose={{...TYPE_FRONT(0, 34 * (1 - turn)), r: {h: [-0.05, 0.78, 0.3], pole: [1, 0.5, -0.2], hand: 'relaxed'}, l: {h: [-0.05, 0.78, 0.3], pole: [1, 0.5, -0.2], hand: 'relaxed'}}}
				expr={expr}
				talk={talkAt(L, 'kerem', f)}
				blink={blink}
				x={540}
				y={520}
				s={3.6}
				rim="rgba(255,205,140,0.45)"
			/>
			{/* solda lambanın sıcak ışığı, sağda monitörün mavisi */}
			<AbsoluteFill style={{background: 'radial-gradient(50% 45% at 25% 40%, rgba(255,200,120,0.18), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			<AbsoluteFill style={{background: 'radial-gradient(45% 40% at 80% 45%, rgba(140,190,255,0.12), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			<AbsoluteFill style={{background: 'radial-gradient(55% 40% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.9) 100%)', opacity: dim}} />
		</AbsoluteFill>
	);
};

const ANNE_EXPR = (f: number): Expression => (f >= DROP - 4 ? BRISK : f >= fr(L[2].at) - 3 ? {...SKEPTIC, mouth: 'neutral'} : BRISK);

export const Sahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	// Anne çarşafı bırakır (aşağı, kadraj dışına) ve kapıdan çekilir
	const let_ = smooth01(range(f, DROP, DROP + 6));
	const fall = easeIn(range(f, DROP + 3, DROP + 14));
	const exit = smooth01(range(f, DROP + 8, S5.yatak + 2));
	const stack = (k: number, dy: number) => <SheetStack x={600 - 30 * k} y={1045 + dy} s={1.05} rot={-4 - 20 * k} />;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(S5.aksam, S5.anne1, <ShotEvening />)}
			{seq(S5.anne1, S5.kerem1, <AnneDoor start={S5.anne1} lines={L} expr={ANNE_EXPR} pose={SHEETS} push={0.03} front={stack(0, 0)} />)}
			{seq(S5.kerem1, S5.anne2, <ShotChair start={S5.kerem1} expr={PUZZLED} lines={L} eve={1} />)}
			{seq(
				S5.anne2,
				S5.yatak,
				<AnneDoor start={S5.anne2} lines={L} expr={ANNE_EXPR} pose={f < DROP ? SHEETS : SHEETS_LET(let_)} exit={exit} front={fall < 1 ? stack(fall, fall * 1100) : null} />,
			)}
			{seq(S5.yatak, S5.kamera, <ShotBed />)}
			{seq(S5.kamera, S5.son, <ShotCamera />)}
			<Grade vignette={0.65} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

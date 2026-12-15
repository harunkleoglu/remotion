// Ev Genci Kerem · Bölüm 2 · Sahne 6 "Yeni sektör" (Kerem'in odası, akşam).
// 6.1 Kerem sonunda çayını ağzına götürür; tam o anda koridordan Anne: "Kerem! Madem boşsun, bir markete git, sonra çamaşırları as!"
//     bardak çenede donar, kafa kapıya döner, bardak yine yudumsuz iner
// 6.2 laptop kapağı kapanır: "tak", ekran ışığı söner · 6.3 lamba ışığında kameraya, hafif gülümseme:
//     "Sonunda deneyim kazanabileceğim bir sektör buldum." → karartma · 6.4 logo + "Devam edecek..."
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {V3} from '../Cast/geom';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade, SERIF} from '../Kit/Look';
import {Face, HANDS_LOW} from './b2common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, H, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';
import {TYPE_FRONT} from './Sahne4';
import {DROPPED} from './Sahne6';

const ANNE_SRC = 'ev-genci-2/anne-koridor.wav';
const ANNE_AT = 0.55;
export const B2S6_LINES: Line[] = [
	// ses tek parça (koridor yankılı); altyazı iki satıra bölünür
	{who: 'anne', ep: 2, from: 0.04, to: 4.75, at: ANNE_AT, text: '', src: ANNE_SRC, noSub: true},
	{who: 'anne', ep: 2, from: 0.04, to: 1.7, at: ANNE_AT, text: 'Kerem! Madem boşsun,', mute: true},
	{who: 'anne', ep: 2, from: 1.74, to: 4.0, at: ANNE_AT + 1.7, text: 'bir markete git, sonra çamaşırları as!', mute: true},
	{who: 'kerem', ep: 2, from: 53.5, to: 56.12, at: 6.4, text: 'Sonunda deneyim kazanabileceğim bir sektör buldum.'},
];
const L = B2S6_LINES;
const fr = (s: number) => Math.round(s * 30);
const ANNE_END = ANNE_AT + 4.0 - 0.04;

export const B2S6 = {
	oda: 0,
	kapak: fr(5.05),
	kamera: fr(5.85),
	kara: fr(lineEnd(L[3]) + 0.75),
	devam: fr(lineEnd(L[3]) + 1.35),
	son: fr(lineEnd(L[3]) + 1.35 + 2.3),
};
export const B2SAHNE6_FRAMES = B2S6.son;
/** ses betiği için (sn) */
export const B2S6_EVENTS = {anne: ANNE_AT, tak: 5.62, cam: B2S6.kamera / 30, kara: B2S6.kara / 30, devam: B2S6.devam / 30};
const E = B2S6_EVENTS;

// ---------- ifadeler ----------
const ABOUT: Expression = {name: 'Nihayet', eyeOpen: 0.7, look: [0, 0.5], brows: [-1, -1, 0.4, 0], mouth: 'neutral'};
const STARTLED: Expression = {name: 'İrkilir', eyeOpen: 1.3, look: [0, 0], brows: [-6, -6, 2.2, -1], mouth: 'neutral'};
const TO_DOOR: Expression = {name: 'Kapıya', eyeOpen: 1.1, look: [1.8, 0], brows: [-3, -3, 1.2, -0.5], mouth: 'neutral'};
const RESIGNED: Expression = {...DROPPED, name: 'Pes', look: [0, 1.0]};
const WRY: Expression = {...DEADPAN, name: 'Hafif gülümseme', eyeOpen: 0.7, brows: [0, 0, 0.2, 0.3], mouth: 'smile'};

// ---------- pozlar ----------
const BASE: Pose = {...TYPE_FRONT(0, 0), head: {pitch: 4}, r: HANDS_LOW, l: HANDS_LOW};
const HOLD: Pose = {...BASE, id: 'k-bardak', name: 'Elde çay', r: {h: [-0.22, 0.55, 0.62], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}};
const SIP: Pose = {...HOLD, id: 'k-yudum', name: 'Bardak çenede', head: {pitch: 2}, r: {at: 'chin', h: [-6, 26, 46], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: -12}};
const DOOR: Pose = {...SIP, id: 'k-kapiya', name: 'Kapıya döner', head: {yaw: 34, pitch: 0}};
const CLOSE: Pose = {...HOLD, id: 'k-kapak', name: 'Kapağı kapatır', lean: 4, head: {pitch: 8}, l: {h: [0.05, 0.2, 0.95], pole: [1, 0.3, -0.3], hand: 'open', dir: [-0.1, -0.2, 1]}};

// ---------- 6.2 laptop kapağı ----------
type P2 = [number, number];
const LCAM = {pos: [0.3, 0.42, -0.62] as V3, at: [0.02, 0.07, -0.03] as V3, f: 1700, cx: 540, cy: 1000};
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
	const n = Math.hypot(...a);
	return [a[0] / n, a[1] / n, a[2] / n];
};
const FWD = unit(sub3(LCAM.at, LCAM.pos));
const RIGHT = unit(cross3([0, 1, 0], FWD));
const UP = cross3(FWD, RIGHT);
const pj = (p: V3): P2 => {
	const d = sub3(p, LCAM.pos);
	const z = dot3(d, FWD);
	return [LCAM.cx + (LCAM.f * dot3(d, RIGHT)) / z, LCAM.cy - (LCAM.f * dot3(d, UP)) / z];
};
const poly = (pts: V3[]) => 'M' + pts.map((p) => pj(p).map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z';
const facing = (n: V3, p: V3) => dot3(n, sub3(LCAM.pos, p)) > 0;

const BW = 0.32; // genişlik
const BD = 0.22; // derinlik
const BT = 0.016; // gövde kalınlığı
const LT = 0.007; // kapak kalınlığı

const ShotLid: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S6.kapak / 30;
	const k = easeIn(range(t, E.tak - 0.42, E.tak));
	const bounce = t > E.tak ? Math.exp(-(t - E.tak) * 26) * Math.sin((t - E.tak) * 60) * 2.2 : 0;
	const a = ((104 * (1 - k) + Math.max(0, bounce)) * Math.PI) / 180;
	const on = t < E.tak ? 1 : 0;
	const z = 1 + 0.05 * easeInOut(range(t, B2S6.kapak / 30, B2S6.kamera / 30));
	const x0 = -BW / 2;
	const x1 = BW / 2;
	// kapak: menteşe (z=0, y=BT), yön (0, sin a, -cos a)
	const dir: V3 = [0, Math.sin(a), -Math.cos(a)];
	const nScr: V3 = [0, -Math.cos(a), -Math.sin(a)];
	const h0: V3 = [0, BT, 0];
	const lp = (x: number, u: number, o = 0): V3 => [x, h0[1] + dir[1] * u * BD - nScr[1] * o, h0[2] + dir[2] * u * BD - nScr[2] * o];
	const scr = [lp(x0, 0), lp(x1, 0), lp(x1, 1), lp(x0, 1)];
	const back = [lp(x0, 0, LT), lp(x1, 0, LT), lp(x1, 1, LT), lp(x0, 1, LT)];
	const showScreen = facing(nScr, lp(0, 0.5));
	const ins = (m: number, mu: number) => [lp(x0 + m, mu), lp(x1 - m, mu), lp(x1 - m, 1 - mu * 0.6), lp(x0 + m, 1 - mu * 0.6)];
	const screenLight = on * Math.max(0, Math.sin(a)) * 0.55;
	const baseTop: V3[] = [[x0, BT, 0], [x1, BT, 0], [x1, BT, -BD], [x0, BT, -BD]];
	const baseFront: V3[] = [[x0, 0, -BD], [x1, 0, -BD], [x1, BT, -BD], [x0, BT, -BD]];
	const baseSide: V3[] = [[x1, 0, 0], [x1, 0, -BD], [x1, BT, -BD], [x1, BT, 0]];
	const keys: React.ReactNode[] = [];
	for (let r = 0; r < 5; r++)
		for (let c = 0; c < 12; c++) {
			const kx = x0 + 0.03 + c * 0.0217;
			const kz = -0.035 - r * 0.02;
			keys.push(<path key={`${r}-${c}`} d={poly([[kx, BT + 0.0005, kz], [kx + 0.017, BT + 0.0005, kz], [kx + 0.017, BT + 0.0005, kz - 0.016], [kx, BT + 0.0005, kz - 0.016]])} fill="#1b1e23" />);
		}
	const [gx, gy] = pj([0, 0, -0.2]);
	return (
		<AbsoluteFill style={{background: '#20160f', transform: `scale(${z})`, transformOrigin: '540px 980px'}}>
			<svg width={W} height={H}>
				<defs>
					<radialGradient id="b6-lamp" cx="0.1" cy="0.15" r="1">
						<stop offset="0" stopColor="#ffcf86" stopOpacity={0.42} />
						<stop offset="1" stopColor="#000000" stopOpacity={0.45} />
					</radialGradient>
					<radialGradient id="b6-scr">
						<stop offset="0" stopColor="#9cc7ff" stopOpacity={1} />
						<stop offset="1" stopColor="#9cc7ff" stopOpacity={0} />
					</radialGradient>
				</defs>
				<rect x={0} y={0} width={W} height={H} fill="#6d4f38" />
				{Array.from({length: 9}, (_, i) => (
					<path key={i} d={`M0 ${i * 230 + 60} C300 ${i * 230 + 30} 700 ${i * 230 + 110} ${W} ${i * 230 + 70}`} fill="none" stroke="#5a412e" strokeWidth={3} opacity={0.5} />
				))}
				<rect x={0} y={0} width={W} height={H} fill="url(#b6-lamp)" />
				<ellipse cx={gx} cy={gy} rx={620} ry={420} fill="url(#b6-scr)" opacity={screenLight} />
				{/* gölge */}
				<path d={poly([[x0 - 0.01, 0, 0.02], [x1 + 0.03, 0, 0.02], [x1 + 0.03, 0, -BD - 0.01], [x0 - 0.01, 0, -BD - 0.01]])} fill="#000" opacity={0.35} />
				<path d={poly(baseFront)} fill="#3a3f47" />
				<path d={poly(baseSide)} fill="#30343b" />
				<path d={poly(baseTop)} fill="#565c66" />
				{keys}
				<path d={poly([[-0.05, BT + 0.0005, -0.15], [0.05, BT + 0.0005, -0.15], [0.05, BT + 0.0005, -0.2], [-0.05, BT + 0.0005, -0.2]])} fill="#4a4f58" />
				{showScreen ? (
					<g>
						<path d={poly(back)} fill="#6f7681" />
						<path d={poly(scr)} fill="#14171b" />
						<path d={poly(ins(0.012, 0.05))} fill={on ? '#e9eff8' : '#0a0c10'} />
						{on ? (
							<g>
								<path d={poly([lp(x0 + 0.012, 0.84), lp(x1 - 0.012, 0.84), lp(x1 - 0.012, 0.97), lp(x0 + 0.012, 0.97)])} fill="#3d6fb6" />
								{[0.66, 0.54, 0.42].map((u, i) => (
									<path key={i} d={poly([lp(x0 + 0.04, u), lp(x0 + 0.04 + [0.2, 0.15, 0.18][i], u), lp(x0 + 0.04 + [0.2, 0.15, 0.18][i], u + 0.04), lp(x0 + 0.04, u + 0.04)])} fill="#c4cfdf" />
								))}
							</g>
						) : null}
					</g>
				) : (
					<path d={poly(back)} fill="#8a919c" />
				)}
				{/* kapak kenarı */}
				<path d={poly([lp(x0, 1), lp(x1, 1), lp(x1, 1, LT), lp(x0, 1, LT)])} fill="#4d535c" />
			</svg>
			{/* ekran söndü: oda kararır */}
			<AbsoluteFill style={{background: '#000', opacity: 0.25 * smooth01(range(t, E.tak, E.tak + 0.15))}} />
		</AbsoluteFill>
	);
};

// ---------- 6.4 kapanış ----------
const ShotDevam: React.FC = () => {
	const f = useCurrentFrame();
	const text = 'Devam edecek...';
	const n = Math.floor(range(f, 0, 24) * text.length);
	const dur = B2S6.son - B2S6.devam;
	const fade = 1 - smooth01(range(f, dur - 10, dur));
	return (
		<AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: fade}}>
			<Img src={staticFile('ev-genci-1/logo.png')} style={{width: 520, marginBottom: 50, opacity: smooth01(range(f, 20, 34)), transform: `scale(${0.94 + 0.06 * easeOut(range(f, 20, 34))})`}} />
			<div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, color: '#efe6d4', letterSpacing: '0.03em'}}>
				{text.slice(0, n)}
				<span style={{opacity: 0}}>{text.slice(n)}</span>
			</div>
		</AbsoluteFill>
	);
};

export const B2Sahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	const talk = talkAt(L, 'kerem', f);
	// 6.1 bardak çeneye gelir, "Kerem!" ile donar; kafa kapıya; bardak yudumsuz iner; kapağa uzanır
	const up = smooth01(range(t, 0.1, 0.62));
	const turn = smooth01(range(t, ANNE_AT + 0.22, ANNE_AT + 0.5));
	const back = smooth01(range(t, ANNE_END - 0.9, ANNE_END - 0.45));
	const down = smooth01(range(t, ANNE_END - 0.55, ANNE_END + 0.05));
	const reach = smooth01(range(t, ANNE_END + 0.1, 5.05));
	let pose = lerpPose(HOLD, SIP, up);
	pose = lerpPose(pose, DOOR, turn * (1 - back));
	pose = lerpPose(pose, HOLD, down);
	pose = lerpPose(pose, CLOSE, reach);
	const expr61 = t < ANNE_AT + 0.08 ? ABOUT : t < ANNE_AT + 0.4 ? STARTLED : t < ANNE_END - 0.7 ? TO_DOOR : RESIGNED;
	// 6.3 karanlık oda, kameraya: el iner, hafif gülümser
	const settle = smooth01(range(t, B2S6.kamera / 30, B2S6.kamera / 30 + 0.45));
	const smile = t > L[3].at + 0.5;
	const dark = smooth01(range(f, B2S6.kara, B2S6.devam - 4));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(
				B2S6.oda,
				B2S6.kapak,
				<Face f={f} expr={expr61} talk={0} eve={1} pose={pose} push={1.1 + 0.03 * easeInOut(range(t, 0, 5))} glow={0.26} blink={t > 3.2 && t < 3.33 ? 1 : 0} />,
			)}
			{seq(B2S6.kapak, B2S6.kamera, <ShotLid />)}
			{seq(
				B2S6.kamera,
				B2S6.devam,
				<AbsoluteFill>
					<Face
						f={f}
						expr={smile ? WRY : {...DEADPAN, look: [0, 0]}}
						talk={talk}
						eve={1}
						toCam={1}
						roomGlow={0}
						pose={lerpPose(CLOSE, HOLD, settle)}
						push={1.1 + 0.05 * easeInOut(range(t, B2S6.kamera / 30, B2S6.kara / 30))}
						glow={0}
						blink={f >= fr(L[3].at - 0.2) && f < fr(L[3].at - 0.2) + 4 ? 1 : 0}
					/>
					<AbsoluteFill style={{background: '#000', opacity: dark}} />
				</AbsoluteFill>,
			)}
			{seq(B2S6.devam, B2S6.son, <ShotDevam />)}
			{f < B2S6.kara ? <Grade vignette={0.6} /> : null}
			{f < B2S6.devam ? <Subtitle lines={L} f={f} /> : null}
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

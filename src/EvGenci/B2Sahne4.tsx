// Ev Genci Kerem · Bölüm 2 · Sahne 4 "Babadan kariyer tavsiyesi" (salon, akşam).
// Salon tek bir perspektif sahne olarak kurulur (space.tsx): geniş plan ve karşılıklı çekimler aynı odayı farklı kameralardan görür.
// 4.1 geniş: Baba berjerde çay, sol duvardaki TV'ye bakar; Kerem koridordan kapıya gelir · 4.2–4.6 karşılıklı, kesmeler hızlanır
// 4.7 Baba düşünür, çaydan yudum · 4.8 "Senin bu bölümde hiç mi tanıdığın yok?" mini yaklaşma · 4.9 Kerem döner, koridordan odasına gider
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Character} from '../Cast/Character';
import {Expression} from '../Cast/characters';
import {BABA, KEREM_EV} from '../Cast/evgenci';
import {V3} from '../Cast/geom';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES, walkCycle} from '../Cast/poses';
import {Grade} from '../Kit/Look';
import {useArmchair} from './Armchair';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {Actor, easeInOut, Layer, range, smooth01} from './props';
import {box, Cam, Face, Faces, heading, place, Poly, polyPath, proj, pxPerM, Seg, shade} from './space';

const b = (from: number, to: number, at: number, text: string): Line => ({who: 'baba', ep: 2, from, to, at, text});
const k = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 2, from, to, at, text});
export const B2S4_LINES: Line[] = [
	b(0.1, 1.77, 1.5, 'Ne yaptın oğlum, iş buldun mu?'),
	k(36.92, 38.8, 3.45, 'Baba, herkes tecrübe istiyor.'),
	b(2.16, 3.84, 5.6, 'E çalışıp tecrübe kazan o zaman.'),
	k(39.11, 41.22, 7.45, 'Çalışabilmek için tecrübe istiyorlar zaten.'),
	b(4.16, 5.87, 9.7, 'E tecrübe kazanacağın bir iş bul.'),
	k(41.5, 42.92, 11.5, 'Onlar da tecrübe istiyor!'),
	b(6.42, 8.74, 16.35, 'Senin bu bölümde hiç mi tanıdığın yok?'),
];
const L = B2S4_LINES;
const fr = (s: number) => Math.round(s * 30);

export const B2S4 = {
	genis: 0,
	k1: fr(L[1].at - 0.2),
	b1: fr(L[2].at - 0.2),
	k2: fr(L[3].at - 0.15),
	b2: fr(L[4].at - 0.12),
	k3: fr(L[5].at - 0.08),
	yudum: fr(lineEnd(L[5]) + 0.1),
	son2: fr(lineEnd(L[6]) + 0.35),
	son: fr(lineEnd(L[6]) + 0.35 + 4.8),
};
export const B2SAHNE4_FRAMES = B2S4.son;
/** ses betiği için (sn): Kerem kapıya varır, yudum, gidiş, kapı */
export const B2S4_EVENTS = {arrive: 1.45, sip: B2S4.yudum / 30 + 1.0, leave: B2S4.son2 / 30 + 0.5, door: B2S4.son2 / 30 + 4.0};
const EV = B2S4_EVENTS;

// ---------- oda ölçüleri (metre) ----------
const XL = -1.75; // sol duvar
const XR = 2.45; // sağ duvar
const ZB = 5.5; // arka duvar
const ZF = -0.6; // ön duvar (görünmez)
const CEIL = 2.7;
const WAIN = 0.9; // lambri yüksekliği
const T = 0.12; // duvar kalınlığı
const DOOR = {x0: -1.35, x1: -0.45, h: 2.05};
const HALL = {x0: -2.0, x1: 0.25, z1: 8.3, h: 2.5};
const ROOMDOOR = {z0: 7.15, z1: 7.95}; // koridorun sağ duvarında Kerem'in oda kapısı
const BABA_AT = {x: 1.05, z: 3.65};
const TV = {x: -1.68, z0: 4.1, z1: 5.0, y0: 0.62, y1: 1.12};
const KEREM_DOOR = {x: -0.9, z: 5.42};

// ---------- kameralar ----------
const CAM_W: Cam = {x: 0.1, y: 1.3, z: -0.45, yaw: 0, f: 1450, cx: 540, cy: 900};
const CAM_K: Cam = {x: 0.75, y: 1.3, z: 3.2, yaw: -33, f: 2150, cx: 540, cy: 640};
const CAM_B: Cam = {x: -0.55, y: 1.2, z: 3.1, yaw: 70, f: 2300, cx: 540, cy: 560};

// ---------- ifadeler ----------
const BABA_TV: Expression = {name: 'TV izliyor', eyeOpen: 0.85, look: [-1.2, 0.2], brows: [0, 0, 0, 0], mouth: 'neutral'};
const BABA_ASK: Expression = {name: 'Gözlük üstünden', eyeOpen: 0.95, look: [-1.2, -1.4], brows: [-3, 0.5, 0.6, 0.5], mouth: 'neutral'};
const BABA_SURE: Expression = {name: 'Çok emin', eyeOpen: 0.9, look: [-1.3, -0.6], brows: [-1.5, -1.5, 0.3, 2], mouth: 'neutral'};
const BABA_THINK: Expression = {name: 'Düşünüyor', eyeOpen: 0.7, look: [-0.4, -1.4], brows: [-2.5, 0.8, 0.8, 0.5], mouth: 'side'};
const BABA_SIP: Expression = {name: 'Yudum', eyeOpen: 0.35, look: [0, 1], brows: [0, 0, 0, 0], mouth: 'neutral'};
const BABA_SERIOUS: Expression = {name: 'Ciddi', eyeOpen: 0.95, look: [-1.4, -1.2], brows: [-3.5, -3.5, 0.8, 2.5], mouth: 'neutral'};
const K_TIRED: Expression = {name: 'Yorgun', eyeOpen: 0.72, look: [1.2, -0.2], brows: [0.6, 0.6, 0.2, -1.5], mouth: 'neutral'};
const K_EXPLAIN: Expression = {name: 'Anlatıyor', eyeOpen: 0.95, look: [1.2, -0.2], brows: [-2, -2, 0.6, -1], mouth: 'neutral'};
const K_LOUD: Expression = {name: 'Sesi yükseliyor', eyeOpen: 1.15, look: [1.2, -0.3], brows: [-4, -4, 1.2, -2], mouth: 'neutral'};
const K_BLANK: Expression = {name: 'Söndü', eyeOpen: 0.55, look: [1, 0.3], brows: [1, 1, -0.3, -2], mouth: 'neutral'};

// ---------- pozlar ----------
const BABA_HOLD: Pose = {
	...POSES.oturma,
	id: 'b-koltuk',
	name: 'Berjerde, elde çay',
	prop: undefined,
	lean: 4,
	head: {pitch: 4, yaw: 0},
	r: {h: [-0.22, 0.5, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'},
	l: {at: 'knee', h: [0, -10, 6], pole: [0.5, 0.2, -1], hand: 'relaxed', dir: [0, 0.35, 1]},
};
const headTo = (p: Pose, yaw: number): Pose => ({...p, head: {...p.head, yaw}});
const BABA_RAISE: Pose = {...BABA_HOLD, id: 'b-yudum', name: 'Bardak ağızda', r: {at: 'chin', h: [-2, 6, 50], pole: [1, 0.8, -0.2], hand: 'fist', prop: 'glass', propTilt: -30}};
const BABA_OPEN: Pose = {...BABA_HOLD, id: 'b-acik', name: 'Avuç açık', l: {h: [0.45, 0.35, 0.55], pole: [1, 0.5, -0.3], hand: 'open', dir: [-0.3, -0.4, 1]}};
const BABA_POINT: Pose = {...BABA_HOLD, id: 'b-isaret', name: 'İşaret parmağı', l: {h: [0.38, -0.05, 0.5], pole: [1, 0.8, -0.2], hand: 'point', dir: [-0.1, -1, 0.3]}};

const K_STAND: Pose = {...POSES.ayakta, id: 'k-kapi', name: 'Kapıda', head: {pitch: 2}, shrug: -1};
const K_ARMS: Pose = {
	...K_STAND,
	id: 'k-anlatir',
	name: 'Eller açık',
	r: {h: [0.35, 0.45, 0.45], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.4, -0.5, 0.7]},
	l: {h: [0.3, 0.5, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.4, -0.5, 0.7]},
};
const K_LOUD_P: Pose = {...K_ARMS, id: 'k-yuksek', name: 'Kollar havada', shrug: 4, r: {h: [0.5, 0.1, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.3, -0.8, 0.5]}, l: {h: [0.45, 0.15, 0.4], pole: [0.3, 1, -0.6], hand: 'open', dir: [0.3, -0.8, 0.5]}};

/** TV titreşimi (0…1) */
const tvFlicker = (f: number) => 0.55 + 0.25 * Math.sin(f * 0.37) + 0.2 * Math.sin(f * 1.13 + 1) * Math.sin(f * 0.21);

// ---------- Kerem'in yolu: adım fazı alınan yola bağlı, durunca adım da durur ----------
type KState = {x: number; z: number; face: number; pose: Pose; inHall: boolean};
const FACE_BABA = heading(BABA_AT.x - KEREM_DOOR.x, BABA_AT.z - KEREM_DOOR.z);
const STRIDE = 1.25; // bir adım çifti (m)
type Pt = [number, number];
const pathLen = (pts: Pt[]) => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const walkTo = (pts: Pt[], d: number) => {
	let rest = d;
	for (let i = 1; i < pts.length; i++) {
		const [ax, az] = pts[i - 1];
		const [bx, bz] = pts[i];
		const len = Math.hypot(bx - ax, bz - az);
		if (rest <= len || i === pts.length - 1) {
			const t = Math.min(1, rest / len);
			return {x: ax + (bx - ax) * t, z: az + (bz - az) * t, face: heading(bx - ax, bz - az)};
		}
		rest -= len;
	}
	return {x: pts[0][0], z: pts[0][1], face: 0};
};
const IN_PATH: Pt[] = [
	[KEREM_DOOR.x, 7.2],
	[KEREM_DOOR.x, KEREM_DOOR.z],
];
const OUT_PATH: Pt[] = [
	[KEREM_DOOR.x, KEREM_DOOR.z],
	[KEREM_DOOR.x, 7.55],
	[0.7, 7.55],
];
const keremAt = (t: number, pose: Pose): KState => {
	if (t < EV.arrive) {
		const u = Math.min(1, t / EV.arrive);
		const dist = pathLen(IN_PATH) * (1 - (1 - u) ** 1.6); // sabit hızla gelir, sona doğru yavaşlar
		const p = walkTo(IN_PATH, dist);
		const stop = smooth01(range(t, EV.arrive - 0.25, EV.arrive));
		return {x: p.x, z: p.z, face: p.face, pose: lerpPose(walkCycle(dist / STRIDE), K_STAND, stop), inHall: p.z > ZB + 0.02};
	}
	if (t < EV.leave) {
		const turn = smooth01(range(t, EV.arrive, EV.arrive + 0.45));
		return {x: KEREM_DOOR.x, z: KEREM_DOOR.z, face: turn * FACE_BABA, pose, inHall: false};
	}
	const lt = t - EV.leave;
	if (lt < 0.55) return {x: KEREM_DOOR.x, z: KEREM_DOOR.z, face: FACE_BABA + (180 - FACE_BABA) * smooth01(lt / 0.55), pose: K_STAND, inHall: false};
	const dist = (lt - 0.55) * 1.3;
	const p = walkTo(OUT_PATH, dist);
	const done = dist >= pathLen(OUT_PATH);
	return {x: p.x, z: p.z, face: p.face, pose: done ? K_STAND : walkCycle(dist / STRIDE), inHall: true};
};

// ---------- set ----------
const V = (x: number, y: number, z: number): V3 => [x, y, z];
const rectZ = (z: number, x0: number, x1: number, y0: number, y1: number) => [V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z)];
const rectX = (x: number, z0: number, z1: number, y0: number, y1: number) => [V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0)];
const rectY = (y: number, x0: number, x1: number, z0: number, z1: number) => [V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1)];

const WALL = '#a8927a';
const WAIN_C = '#6e5846';
const TRIM = '#e4d6bf';

/** Koridor (kapı boşluğundan görünür) */
const Hall: React.FC<{cam: Cam}> = ({cam}) => {
	const z0 = ZB + T;
	return (
		<g>
			<Poly cam={cam} pts={rectY(0, HALL.x0, HALL.x1, z0, HALL.z1)} fill="#4a372a" />
			<Poly cam={cam} pts={rectY(HALL.h, HALL.x0, HALL.x1, z0, HALL.z1)} fill="#4b4038" />
			<Poly cam={cam} pts={rectX(HALL.x0, z0, HALL.z1, 0, HALL.h)} fill="#7d6a58" />
			<Poly cam={cam} pts={rectX(HALL.x1, z0, HALL.z1, 0, HALL.h)} fill="#8a7662" />
			<Poly cam={cam} pts={rectZ(HALL.z1, HALL.x0, HALL.x1, 0, HALL.h)} fill="#806c59" />
			<Poly cam={cam} pts={rectX(HALL.x1 - 0.005, ROOMDOOR.z0, ROOMDOOR.z1, 0, 2.0)} fill="#2a2420" />
			<Poly cam={cam} pts={rectX(HALL.x1 - 0.01, ROOMDOOR.z0 - 0.06, ROOMDOOR.z0, 0, 2.06)} fill={TRIM} />
			<Poly cam={cam} pts={rectX(HALL.x1 - 0.01, ROOMDOOR.z1, ROOMDOOR.z1 + 0.06, 0, 2.06)} fill={TRIM} />
			<Poly cam={cam} pts={rectY(HALL.h - 0.01, -1.05, -0.75, 6.9, 7.2)} fill="#fff1cf" />
		</g>
	);
};

const RoomShell: React.FC<{cam: Cam; seam?: boolean}> = ({cam, seam = false}) => {
	const z0 = ZB;
	const dikis = seam ? {stroke: WALL, sw: 2} : {}; // duvar parçalarının arasındaki ince çizgiyi kapatır
	return (
		<g>
			<Poly cam={cam} pts={rectY(CEIL, XL, XR, ZF, ZB)} fill="#9c8b77" />
			<Poly cam={cam} pts={rectY(0, XL, XR, ZF, ZB)} fill="#6b4c36" />
			<Poly cam={cam} pts={rectX(XL, ZF, ZB, 0, CEIL)} fill={shade(WALL, 0.86)} />
			<Poly cam={cam} pts={rectX(XR, ZF, ZB, 0, CEIL)} fill={shade(WALL, 0.95)} />
			{/* arka duvar: kapı boşluğu çevresinde üç parça */}
			<Poly cam={cam} pts={rectZ(z0, XL, DOOR.x0, 0, CEIL)} fill={WALL} {...dikis} />
			<Poly cam={cam} pts={rectZ(z0, DOOR.x1, XR, 0, CEIL)} fill={WALL} {...dikis} />
			<Poly cam={cam} pts={rectZ(z0, DOOR.x0, DOOR.x1, DOOR.h, CEIL)} fill={WALL} {...dikis} />
			{/* söveler (duvar kalınlığı): yalnız kameradan görünen yüzler */}
			{cam.x > DOOR.x0 ? <Poly cam={cam} pts={rectX(DOOR.x0, z0, z0 + T, 0, DOOR.h)} fill="#c9b8a0" /> : null}
			{cam.x < DOOR.x1 ? <Poly cam={cam} pts={rectX(DOOR.x1, z0, z0 + T, 0, DOOR.h)} fill="#c9b8a0" /> : null}
			<Poly cam={cam} pts={rectY(DOOR.h, DOOR.x0, DOOR.x1, z0, z0 + T)} fill="#b8a68e" />
			{/* lambri ve çıtası */}
			<Poly cam={cam} pts={rectZ(z0 - 0.002, XL, DOOR.x0 - 0.08, 0, WAIN)} fill={WAIN_C} />
			<Poly cam={cam} pts={rectZ(z0 - 0.002, DOOR.x1 + 0.08, XR, 0, WAIN)} fill={WAIN_C} />
			<Poly cam={cam} pts={rectX(XL + 0.002, ZF, ZB, 0, WAIN)} fill={shade(WAIN_C, 0.85)} />
			<Poly cam={cam} pts={rectX(XR - 0.002, ZF, ZB, 0, WAIN)} fill={WAIN_C} />
			<Seg cam={cam} a={V(XL, WAIN, ZB - 0.003)} b={V(DOOR.x0 - 0.08, WAIN, ZB - 0.003)} stroke="#5a4636" sw={4} />
			<Seg cam={cam} a={V(DOOR.x1 + 0.08, WAIN, ZB - 0.003)} b={V(XR, WAIN, ZB - 0.003)} stroke="#5a4636" sw={4} />
			<Seg cam={cam} a={V(XL + 0.003, WAIN, ZF)} b={V(XL + 0.003, WAIN, ZB)} stroke="#5a4636" sw={4} />
			<Seg cam={cam} a={V(XR - 0.003, WAIN, ZF)} b={V(XR - 0.003, WAIN, ZB)} stroke="#5a4636" sw={4} />
			{/* tavan pervazı */}
			<Seg cam={cam} a={V(XL, CEIL - 0.02, ZB - 0.003)} b={V(XR, CEIL - 0.02, ZB - 0.003)} stroke={TRIM} sw={5} />
			<Seg cam={cam} a={V(XL + 0.003, CEIL - 0.02, ZF)} b={V(XL + 0.003, CEIL - 0.02, ZB)} stroke={TRIM} sw={5} />
			<Seg cam={cam} a={V(XR - 0.003, CEIL - 0.02, ZF)} b={V(XR - 0.003, CEIL - 0.02, ZB)} stroke={TRIM} sw={5} />
			{/* kapı pervazı */}
			<Poly cam={cam} pts={rectZ(z0 - 0.01, DOOR.x0 - 0.08, DOOR.x0, 0, DOOR.h + 0.08)} fill={TRIM} />
			<Poly cam={cam} pts={rectZ(z0 - 0.01, DOOR.x1, DOOR.x1 + 0.08, 0, DOOR.h + 0.08)} fill={TRIM} />
			<Poly cam={cam} pts={rectZ(z0 - 0.01, DOOR.x0 - 0.08, DOOR.x1 + 0.08, DOOR.h, DOOR.h + 0.08)} fill={TRIM} />
			{/* parke ve halı */}
			{Array.from({length: 20}, (_, i) => XL + 0.2 * (i + 1)).map((x, i) => (
				<Seg key={i} cam={cam} a={V(x, 0.001, ZF)} b={V(x, 0.001, ZB)} stroke="#5a3f2d" sw={1.2} />
			))}
			<Poly cam={cam} pts={rectY(0.004, -0.9, 2.05, 2.2, 5.0)} fill="#8a3e34" />
			<Poly cam={cam} pts={rectY(0.005, -0.78, 1.93, 2.32, 4.88)} fill="none" stroke="#d1a46a" sw={3} />
			<Poly cam={cam} pts={rectY(0.005, -0.55, 1.7, 2.6, 4.6)} fill="#7a3530" />
			{/* arka duvarda tablo ve aile fotoğrafı */}
			<Poly cam={cam} pts={rectZ(z0 - 0.02, 0.15, 1.25, 1.3, 2.0)} fill="#6b4a32" />
			<Poly cam={cam} pts={rectZ(z0 - 0.025, 0.21, 1.19, 1.36, 1.94)} fill="#8fb0c4" />
			<Poly cam={cam} pts={[V(0.21, 1.36, z0 - 0.03), V(0.55, 1.68, z0 - 0.03), V(0.8, 1.5, z0 - 0.03), V(0.98, 1.64, z0 - 0.03), V(1.19, 1.36, z0 - 0.03)]} fill="#5d7a52" />
			<Poly cam={cam} pts={rectZ(z0 - 0.02, 1.5, 1.85, 1.42, 1.86)} fill="#6b4a32" />
			<Poly cam={cam} pts={rectZ(z0 - 0.025, 1.54, 1.81, 1.46, 1.82)} fill="#e8dcc6" />
			{/* sağ duvarda pencere (akşam) ve perdeler */}
			<Poly cam={cam} pts={rectX(XR - 0.01, 3.6, 5.0, 0.95, 2.25)} fill="#1c2742" />
			{[
				[3.62, 0.85],
				[3.95, 0.75],
				[4.3, 0.9],
				[4.62, 0.8],
			].map(([z, y], i) => (
				<Poly key={i} cam={cam} pts={rectX(XR - 0.012, z, z + 0.12, y + 0.4, y + 0.55)} fill="#f3c46e" opacity={0.7} />
			))}
			<Poly cam={cam} pts={rectX(XR - 0.03, 3.35, 3.75, 0.2, 2.45)} fill="#b5654a" />
			<Poly cam={cam} pts={rectX(XR - 0.03, 4.85, 5.25, 0.2, 2.45)} fill="#b5654a" />
			<Seg cam={cam} a={V(XR - 0.04, 2.5, 3.3)} b={V(XR - 0.04, 2.5, 5.3)} stroke="#3a2f27" sw={3} />
		</g>
	);
};

/** TV (sol duvarda, ekranı odaya bakar) ve sehpası */
const tvFaces = (): Face[] => [
	...box({x: XL + 0.22, y: 0, z: 4.55, w: 0.42, h: 0.5, d: 1.3, color: '#4a3628', top: '#5a4232'}),
	...box({x: XL + 0.12, y: 0.55, z: 4.55, w: 0.06, h: 0.6, d: 1.0, color: '#1b1d22'}),
	...box({x: XL + 0.12, y: 0.5, z: 4.55, w: 0.18, h: 0.05, d: 0.28, color: '#1b1d22'}),
];
const TvScreen: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
	const k = tvFlicker(f);
	return <Poly cam={cam} pts={rectX(XL + 0.155, TV.z0, TV.z1, TV.y0, TV.y1)} fill={`rgb(${Math.round(110 + 40 * k)},${Math.round(150 + 40 * k)},${Math.round(220 + 25 * k)})`} />;
};
/** Abajur (sağ arka köşe) */
const lampFaces = (): Face[] => [
	...box({x: 2.05, y: 0, z: 4.7, w: 0.3, h: 0.03, d: 0.3, color: '#2f2a25'}),
	...box({x: 2.05, y: 0.03, z: 4.7, w: 0.035, h: 1.28, d: 0.035, color: '#3a2f27'}),
	...box({x: 2.05, y: 1.3, z: 4.7, w: 0.44, h: 0.36, d: 0.44, color: '#f2dcb0', top: '#fff3d6'}),
];
/** Yan sehpa (Baba'nın önünde): demlik, şekerlik */
const sideFaces = (): Face[] => [
	...box({x: 0.15, y: 0, z: 3.25, w: 0.08, h: 0.52, d: 0.08, color: '#4a3628'}),
	...box({x: 0.15, y: 0.52, z: 3.25, w: 0.5, h: 0.04, d: 0.5, color: '#7a5a40', top: '#8a6a4e'}),
	...box({x: 0.05, y: 0.56, z: 3.2, w: 0.16, h: 0.14, d: 0.16, color: '#c8452e'}),
	...box({x: 0.3, y: 0.56, z: 3.32, w: 0.1, h: 0.07, d: 0.1, color: '#e8e1d4'}),
];
/** Orta sehpa (ön planda): tepsi, çerez kâsesi, kumanda */
const coffeeFaces = (): Face[] => [
	...(
		[
			[-0.32, 2.25],
			[0.52, 2.25],
			[-0.32, 2.65],
			[0.52, 2.65],
		] as const
	).flatMap(([x, z]) => box({x, y: 0, z, w: 0.05, h: 0.4, d: 0.05, color: '#4a3628'})),
	...box({x: 0.1, y: 0.4, z: 2.45, w: 1.0, h: 0.05, d: 0.55, color: '#6b4a32', top: '#7d5a3e'}),
	...box({x: 0.25, y: 0.45, z: 2.45, w: 0.42, h: 0.02, d: 0.3, color: '#b9a27a', top: '#d8c49a'}),
	...box({x: -0.2, y: 0.45, z: 2.5, w: 0.2, h: 0.06, d: 0.2, color: '#e8e1d4', top: '#c9944e'}),
	...box({x: 0.45, y: 0.45, z: 2.6, w: 0.05, h: 0.02, d: 0.16, color: '#22252a'}),
];

/** Oturan karakter + berjer (aynı izdüşüm) */
const SeatedActor: React.FC<{p: ReturnType<typeof place>; pose: Pose; expr: Expression; talk: number; blink: number; rim?: string}> = ({p, pose, expr, talk, blink, rim}) => {
	const chair = useArmchair(BABA, pose, p.view, p.cam);
	return (
		<Layer filter={rim ? `drop-shadow(0 0 ${3 * p.s}px ${rim}) drop-shadow(0 0 ${10 * p.s}px ${rim})` : undefined}>
			<g transform={`translate(${p.x} ${p.y}) scale(${p.s})`}>
				{chair.back}
				<Character c={BABA} pose={pose} expr={expr} view={p.view} cam={p.cam} talk={talk} blink={blink} shadow={false} />
				{chair.front}
			</g>
		</Layer>
	);
};

/** Işık: abajurun sıcak havuzu, TV'nin mavi titreşimi */
const Lights: React.FC<{cam: Cam; f: number}> = ({cam, f}) => {
	const lampP: V3 = [2.05, 1.45, 4.7];
	const tvP: V3 = [XL + 0.4, 0.9, 4.55];
	const lamp = proj(cam, lampP);
	const tv = proj(cam, tvP);
	return (
		<g style={{mixBlendMode: 'screen'}}>
			<defs>
				<radialGradient id="b4-lampg">
					<stop offset="0" stopColor="#ffcf86" stopOpacity={0.55} />
					<stop offset="1" stopColor="#ffcf86" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="b4-tvg">
					<stop offset="0" stopColor="#7fb0ff" stopOpacity={0.4 * tvFlicker(f)} />
					<stop offset="1" stopColor="#7fb0ff" stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={lamp[0]} cy={lamp[1]} r={pxPerM(cam, lampP) * 1.9} fill="url(#b4-lampg)" />
			<circle cx={tv[0]} cy={tv[1]} r={pxPerM(cam, tvP) * 2.6} fill="url(#b4-tvg)" />
		</g>
	);
};

type Look = {baba: {pose: Pose; expr: Expression}; kerem: {pose: Pose; expr: Expression}};
/** Salon, verilen kameradan. bgBlur: yakın çekimde arka planın (oda + Kerem) bulanıklığı */
const Salon: React.FC<{cam: Cam; f: number; look: Look; bgBlur?: number}> = ({cam, f, look, bgBlur = 0}) => {
	const t = f / 30;
	const ks = keremAt(t, look.kerem.pose);
	const kp = place(cam, {x: ks.x, z: ks.z, H: KEREM_EV.body.H, m: 1.8, face: ks.face});
	// Baba TV'ye bakar; Kerem gelince başını ona çevirir
	const faceTV = heading(TV.x - BABA_AT.x, (TV.z0 + TV.z1) / 2 - BABA_AT.z);
	const toK = heading(ks.x - BABA_AT.x, ks.z - BABA_AT.z) - faceTV;
	const attend = smooth01(range(t, L[0].at - 0.5, L[0].at - 0.1)) * (1 - 0.7 * smooth01(range(t, EV.leave + 0.8, EV.leave + 1.6)));
	const bp = place(cam, {x: BABA_AT.x, z: BABA_AT.z, H: BABA.body.H, m: 1.75, face: faceTV, mid: 0.85});
	const babaPose = headTo(look.baba.pose, Math.max(-38, Math.min(38, toK * attend)));
	const blur = bgBlur ? `blur(${bgBlur}px)` : undefined;
	const doorClip = polyPath(cam, rectZ(ZB, DOOR.x0, DOOR.x1, 0, DOOR.h));
	const kerem = (
		<Actor c={KEREM_EV} pose={ks.pose} expr={look.kerem.expr} view={kp.view} cam={kp.cam} talk={talkAt(L, 'kerem', f)} blink={(f % 97) < 4 ? 1 : 0} x={kp.x} y={kp.y} s={kp.s} rim="rgba(255,214,150,0.35)" />
	);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{filter: blur}}>
				<Layer>
					<Hall cam={cam} />
				</Layer>
			</AbsoluteFill>
			{ks.inHall ? <AbsoluteFill style={{clipPath: doorClip ? `path('${doorClip}')` : undefined}}>{kerem}</AbsoluteFill> : null}
			<AbsoluteFill style={{filter: blur}}>
				<Layer>
					<RoomShell cam={cam} />
					<Faces cam={cam} faces={[...tvFaces(), ...lampFaces()]} />
					<TvScreen cam={cam} f={f} />
				</Layer>
			</AbsoluteFill>
			{!ks.inHall ? kerem : null}
			<SeatedActor p={bp} pose={babaPose} expr={look.baba.expr} talk={talkAt(L, 'baba', f)} blink={(f % 89) < 4 ? 1 : 0} rim="rgba(150,190,255,0.45)" />
			<Layer>
				<Faces cam={cam} faces={[...sideFaces(), ...coffeeFaces()]} />
				<Lights cam={cam} f={f} />
			</Layer>
		</AbsoluteFill>
	);
};

/** Salon, kimse yokken (mekân referansı): aynı oda, aynı kameralar. aci: geniş (kapı tarafı) ya da berjer tarafı */
export const SalonBos: React.FC<{aci: 'genis' | 'berjer'}> = ({aci}) => {
	const yakin = aci === 'berjer'; // yakın açıda sehpaların üstü boş
	const cam: Cam = aci === 'genis' ? CAM_W : {x: -1.35, y: 1.35, z: 1.5, yaw: 48, f: 1180, cx: 540, cy: 860};
	const faceTV = heading(TV.x - BABA_AT.x, (TV.z0 + TV.z1) / 2 - BABA_AT.z);
	const bp = place(cam, {x: BABA_AT.x, z: BABA_AT.z, H: BABA.body.H, m: 1.75, face: faceTV, mid: 0.85});
	const chair = useArmchair(BABA, BABA_HOLD, bp.view, bp.cam);
	return (
		<Layer>
			<Hall cam={cam} />
			<Poly cam={cam} pts={rectY(0, DOOR.x0, DOOR.x1, ZB - 0.01, ZB + T + 0.01)} fill="#4a372a" />
			<RoomShell cam={cam} seam />
			<Faces cam={cam} faces={[...tvFaces(), ...lampFaces()]} />
			<TvScreen cam={cam} f={0} />
			<g transform={`translate(${bp.x} ${bp.y}) scale(${bp.s})`}>
				{chair.back}
				{chair.front}
			</g>
			{yakin ? (
				<>
					<Faces cam={cam} faces={sideFaces().slice(0, 12)} />
					<Faces cam={cam} faces={coffeeFaces().slice(0, 24)} />
					<Faces cam={cam} faces={coffeeFaces().slice(24, 30)} />
				</>
			) : <Faces cam={cam} faces={[...sideFaces(), ...coffeeFaces()]} />}
			<Lights cam={cam} f={0} />
		</Layer>
	);
};

const Shot: React.FC<{start: number; cam: Cam | ((f: number) => Cam); look: (f: number) => Look; bgBlur?: number}> = ({start, cam, look, bgBlur = 0}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	return <Salon cam={typeof cam === 'function' ? cam(f) : cam} f={f} look={look(f)} bgBlur={bgBlur} />;
};

/** Yakın çekimde hafif yaklaşma (odak uzaklığı artar) */
const zoom = (c: Cam, kk: number): Cam => ({...c, f: c.f * (1 + kk)});

export const B2Sahne4: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const seq = (a: number, z: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={z - a}>
			{node}
		</Sequence>
	);
	const sipUp = smooth01(range(t, EV.sip - 0.45, EV.sip)) * (1 - smooth01(range(t, EV.sip + 0.9, EV.sip + 1.35)));
	const sipExpr = t < EV.sip - 0.3 ? BABA_THINK : t < EV.sip + 1.0 ? BABA_SIP : t < L[6].at - 0.3 ? BABA_THINK : BABA_SERIOUS;
	const babaWide = t < L[0].at - 0.3 ? BABA_TV : t < EV.leave + 0.8 ? BABA_ASK : BABA_TV;
	const look = (bp: Pose, be: Expression, kpz: Pose, ke: Expression): (() => Look) => () => ({baba: {pose: bp, expr: be}, kerem: {pose: kpz, expr: ke}});
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(B2S4.genis, B2S4.k1, <Shot start={B2S4.genis} cam={(ff) => zoom(CAM_W, 0.05 * easeInOut(ff / B2S4.k1))} look={look(BABA_HOLD, babaWide, K_STAND, K_TIRED)} />)}
			{seq(B2S4.k1, B2S4.b1, <Shot start={B2S4.k1} cam={CAM_K} bgBlur={4} look={look(BABA_HOLD, BABA_ASK, K_STAND, K_TIRED)} />)}
			{seq(B2S4.b1, B2S4.k2, <Shot start={B2S4.b1} cam={CAM_B} bgBlur={5} look={look(BABA_OPEN, BABA_SURE, K_STAND, K_TIRED)} />)}
			{seq(B2S4.k2, B2S4.b2, <Shot start={B2S4.k2} cam={zoom(CAM_K, 0.04)} bgBlur={4} look={look(BABA_OPEN, BABA_SURE, K_ARMS, K_EXPLAIN)} />)}
			{seq(B2S4.b2, B2S4.k3, <Shot start={B2S4.b2} cam={zoom(CAM_B, 0.06)} bgBlur={5} look={look(BABA_POINT, BABA_SURE, K_ARMS, K_EXPLAIN)} />)}
			{seq(B2S4.k3, B2S4.yudum, <Shot start={B2S4.k3} cam={zoom(CAM_K, 0.1)} bgBlur={4} look={look(BABA_POINT, BABA_SURE, K_LOUD_P, K_LOUD)} />)}
			{seq(
				B2S4.yudum,
				B2S4.son2,
				<Shot
					start={B2S4.yudum}
					cam={(ff) => zoom(CAM_B, 0.02 + 0.12 * easeInOut(range(ff, fr(L[6].at - 0.6), fr(L[6].at + 1.4))))}
					bgBlur={5}
					look={() => ({baba: {pose: lerpPose(BABA_HOLD, BABA_RAISE, sipUp), expr: sipExpr}, kerem: {pose: K_STAND, expr: K_BLANK}})}
				/>,
			)}
			{seq(B2S4.son2, B2S4.son, <Shot start={B2S4.son2} cam={CAM_W} look={look(BABA_HOLD, babaWide, K_STAND, K_BLANK)} />)}
			<Grade vignette={0.65} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

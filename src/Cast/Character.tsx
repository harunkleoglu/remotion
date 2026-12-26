// Kanal karakterleri için 2.5B rig: 3B iskelet + kesitler → ortografik izdüşüm → yarı gerçekçi SVG.
// Her açıdan (0 ön, 90 profil, 180 arka) ve her pozda aynı karakter çizilir; animasyonda kare kare değişebilir.
// Birim: baş yüksekliği = 100. Ayakta: başın tepesi y=0, zemin y=H. Çıktı bu koordinatlarda (x=0 gövde ekseni).
import React from 'react';
import {CharacterSpec, Expression, EXPRESSIONS} from './characters';
import {Eye, Mouth} from './face';
import {add, circlePts, cross, dot, scl, ellipsoidPts, hull, hullPath, ik, mix, mm, mv, norm, rotX, rotY, rotZ, smooth, smoothClosed, sub, sub2, V2, V3, warpPath} from './geom';
import {Hand3D, handFrame, phoneFrame} from './hand3d';
import {ArmPose, LegPose, Pose, POSES, TelAyar} from './poses';
import {nextId, rr, S} from './paint';

export type CharacterProps = {
	c: CharacterSpec;
	pose?: Pose;
	/** ifade; verilmezse pozun ifadesi */
	expr?: Expression;
	/** bakış açısı (derece); verilmezse pozun önerdiği */
	view?: number;
	/** kamera yukarıdan bakış açısı */
	cam?: number;
	/** 0 açık … 1 kapalı göz (kırpma) */
	blink?: number;
	/** Tek göz kırpma 0…1: r = karakterin sağ gözü (önden bakınca solda), l = sol gözü */
	wink?: {r?: number; l?: number};
	/** başın görünürlüğü: 0 = baş ve boyun yok (yaka kalır) */
	headA?: number;
	/** başın önüne / arkasına çizilenler (taç, peruk); baş yerel koordinatı, önden */
	headFront?: React.ReactNode;
	headBack?: React.ReactNode;
	/** 0 … 1 ağız açıklığı (konuşma) */
	talk?: number;
	/** zemin gölgesi */
	shadow?: boolean;
	/** yalnız kollar ve eller (gövde masanın arkasında, kollar önünde kalan sahneler için ikinci katman) */
	only?: 'arms';
};

type Part = {k: number; el: React.ReactNode};
type Sec = {y: number; rx: number; rz: number; zc: number};

const HEAD_PIVOT: V3 = [0, 88, -8];

/** a→b doğrultusunda, dik yönde half genişliğe yayılmış paralel çizgiler (desen için; şekle kırpılır) */
const stripesAlong = (a: V2, b: V2, half: number, gap: number, ext = 0): string => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const L = Math.hypot(dx, dy) || 1;
	const u: V2 = [dx / L, dy / L];
	const n: V2 = [-u[1], u[0]];
	let d = '';
	for (let o = -half; o <= half + 0.01; o += gap) {
		const p0: V2 = [a[0] + n[0] * o - u[0] * ext, a[1] + n[1] * o - u[1] * ext];
		const p1: V2 = [b[0] + n[0] * o + u[0] * ext, b[1] + n[1] * o + u[1] * ext];
		d += `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} `;
	}
	return d;
};

/** Baş kesitleri: [y, genişlik oranı, ön z, arka z] */
const headSections = (W: number, jaw: number) => {
	const k = W / 36;
	const rows: [number, number, number, number][] = [
		[-2.5, 0.3, 4, -18],
		[6, 0.74, 20, -34],
		[20, 0.93, 30, -43],
		[36, 1.0, 35, -46],
		[44, 1.0, 37, -45],
		[56, 1.0, 35, -42],
		[68, 0.96, 36, -34],
		[78, 0.82 + 0.2 * jaw, 36, -22],
		[86, 0.62 + 0.32 * jaw, 33, -12],
		[94, 0.38 + 0.3 * jaw, 31, -2],
		[98, 0.24 + 0.2 * jaw, 29, 6],
		[101, 0.1 + 0.1 * jaw, 25, 13],
	];
	return rows.map(([y, f, zf, zb]) => ({y, w: f * W, zf: zf * k, zb: zb * k}));
};

const interp = <T extends {y: number}>(rows: T[], y: number, get: (r: T) => number) => {
	if (y <= rows[0].y) return get(rows[0]);
	for (let i = 1; i < rows.length; i++) {
		if (y <= rows[i].y) {
			const t = (y - rows[i - 1].y) / (rows[i].y - rows[i - 1].y);
			return get(rows[i - 1]) + (get(rows[i]) - get(rows[i - 1])) * t;
		}
	}
	return get(rows[rows.length - 1]);
};

export const Character: React.FC<CharacterProps> = ({c, pose = POSES.ayakta, expr, view, cam = 6, blink = 0, wink, headA = 1, headFront, headBack, talk = 0, shadow = true, only}) => {
	const b = c.body;
	const col = c.colors;
	const e = expr ?? pose.expr ?? EXPRESSIONS[0];
	const yaw = view ?? pose.view ?? 0;
	const W = b.headW / 2;

	// ---------- kamera ----------
	const Rv = mm(rotX(-cam), rotY(yaw));
	const pv = b.H * 0.5;
	const toV = (p: V3): V3 => {
		const q = mv(Rv, [p[0], p[1] - pv, p[2]]);
		return [q[0], q[1] + pv, q[2]];
	};
	const P = (p: V3): V2 => {
		const q = toV(p);
		return [q[0], q[1]];
	};
	const Z = (p: V3) => toV(p)[2];
	const dirV = (d: V3) => mv(Rv, d);

	// ---------- iskelet ----------
	const hipY = b.hip + 8;
	const LL = b.ankle - hipY;
	const TL = b.knee - hipY;
	const SL = b.ankle - b.knee;
	const rootA: V3 = (pose.root ?? [0, 0, 0]).map((v: number) => v * LL) as V3;
	const waistP: V3 = [0, b.waist, 0];
	const Rc = mm(rotY(pose.twist ?? 0), mm(rotX(-(pose.lean ?? 0)), rotZ(pose.bend ?? 0)));
	const pelvis = (p: V3): V3 => add(p, rootA);
	const chest = (p: V3): V3 => add(add(mv(Rc, sub(p, waistP)), waistP), rootA);
	const hp = pose.head ?? {};
	const Rhl = mm(rotY(hp.yaw ?? 0), mm(rotX(-(hp.pitch ?? 0)), rotZ(hp.roll ?? 0)));
	const Rh = mm(Rc, Rhl);
	const headO = chest(HEAD_PIVOT);
	const head = (q: V3): V3 => add(mv(Rh, sub(q, HEAD_PIVOT)), headO);
	const shr = pose.shrug ?? 0;

	const parts: Part[] = [];
	const push = (k: number, el: React.ReactNode) => parts.push({k, el});

	// ---------- gövde kesitleri ----------
	const nk = b.neckW + 6;
	const hemW = b.hipW + 4;
	const up: Sec[] = [
		{y: b.sh - 6, rx: nk, rz: nk * 0.85, zc: -3},
		{y: b.sh + 10 - shr, rx: b.shW * 0.9, rz: b.shW * 0.3, zc: -4},
		{y: b.sh + 30 - shr * 0.6, rx: b.shW, rz: b.shW * 0.36, zc: -2},
		{y: b.arm, rx: b.shW - 8, rz: b.shW * 0.42, zc: 0},
		{y: b.waist, rx: b.waistW + 2, rz: (b.waistW + 2) * 0.72, zc: 0},
	];
	const low: Sec[] = [
		{y: b.arm + (b.waist - b.arm) * 0.6, rx: b.waistW + 2, rz: (b.waistW + 2) * 0.72, zc: 0},
		{y: b.waist, rx: b.waistW + 2, rz: (b.waistW + 2) * 0.72, zc: 0},
		{y: b.hem, rx: hemW, rz: hemW * 0.66, zc: 0},
	];
	const ring = (s: Sec, fr: (p: V3) => V3, n = 28): V3[] =>
		Array.from({length: n}, (_, i) => {
			const a = (i / n) * Math.PI * 2;
			return fr([Math.cos(a) * s.rx, s.y, s.zc + Math.sin(a) * s.rz]);
		});
	const secHull = (secs: Sec[], fr: (p: V3) => V3) => hullPath(secs.flatMap((s) => ring(s, fr).map(P)));
	const torsoD = secHull(up, chest) + ' ' + secHull(low, pelvis);
	const torsoK = Z(chest([0, b.arm, 0]));
	const allSecs = [...up, ...low.slice(2)];
	const torsoSurf = (x: number, y: number, lift = 1): V3 => {
		const rx = interp(allSecs, y, (s) => s.rx);
		const rz = interp(allSecs, y, (s) => s.rz);
		const zc = interp(allSecs, y, (s) => s.zc);
		const z = zc + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + lift;
		return (y <= b.waist ? chest : pelvis)([x, y, z]);
	};
	const frontFacing = smooth(-0.05, 0.3, dirV(mv(Rc, [0, 0, 1]))[2]);

	// ---------- bacaklar ----------
	const legs = ([-1, 1] as const).map((s) => {
		const lp: LegPose = (s < 0 ? pose.legR : pose.legL) ?? {};
		const hipJ = pelvis([s * (b.ankleX + 3), hipY, 0]);
		const ankleT: V3 = [s * (b.ankleX + (lp.out ?? 0) * LL), b.ankle - (lp.lift ?? 0) * LL, (lp.fwd ?? 0) * LL];
		const pole = lp.pole ?? [0, 0, 1];
		const {mid: knee, end: ankle} = ik(hipJ, ankleT, TL, SL, [pole[0] * s, pole[1], pole[2]]);
		const toe = ((lp.toe ?? 8) * s * Math.PI) / 180;
		const f: V3 = [Math.sin(toe), 0, Math.cos(toe)];
		return {s, hipJ, knee, ankle, f};
	});
	const rThigh = b.kneeW * 0.7;
	const rKnee = b.kneeW * 0.5;
	const rAnk = b.ankleW * 0.5;
	const legColor = c.skirt ? col.legs ?? col.skin : col.bottom;
	const legShade = c.skirt ? col.legsSh ?? col.skinSh : col.bottomSh;
	const footDrop = b.H - b.ankle;
	const rh = b.shoeW * 0.4;
	const rt = b.shoeW * 0.33;
	const footL = b.shoeW * 1.45;
	let maxLegK = -1e9;
	for (const g of legs) {
		const heel = add(add(g.ankle, [0, footDrop - rh, 0]), mix([0, 0, 0], g.f, -rh * 0.4));
		const toe = add(add(g.ankle, [0, footDrop - rt, 0]), mix([0, 0, 0], g.f, footL));
		const instep = add(add(g.ankle, [0, footDrop * 0.3, 0]), mix([0, 0, 0], g.f, footL * 0.38));
		const upper = hullPath([...circlePts(P(heel), rh), ...circlePts(P(toe), rt), ...circlePts(P(instep), rt * 1.05), ...circlePts(P(g.ankle), rAnk + 2)]);
		const sole = hullPath([...circlePts(P(add(heel, [0, 2.5, 0])), rh + 1.6), ...circlePts(P(add(toe, [0, 2.5, 0])), rt + 1.6)]);
		const legD =
			hullPath([...circlePts(P(g.hipJ), rThigh, 22), ...circlePts(P(g.knee), rKnee, 22)]) + ' ' + hullPath([...circlePts(P(g.knee), rKnee, 22), ...circlePts(P(g.ankle), rAnk, 22)]);
		// Uyluk öne az çıkıyorsa (ayakta, yürürken) tişört eteği uyluğun üstünde kalır; oturunca (uyluk öne uzanır) bacak öne geçer.
		const thighFwd = (g.knee[2] - g.hipJ[2]) / TL;
		const k = thighFwd < 0.6 ? Math.min(Z(g.knee) - 40, torsoK - 1) : Z(g.knee) - 40;
		maxLegK = Math.max(maxLegK, k);
		const lsId = nextId('cls');
		push(
			k,
			<g key={`leg${g.s}`}>
				<path d={sole} fill={c.sneakers ? col.sole : col.shoeSh} />
				<S d={upper} fill={col.shoe} sh={col.shoeSh} off={[-5, -5]} blur={3} />
				<S d={legD} fill={legColor} sh={legShade} off={[-10, -7]} blur={7} />
				{c.stripes && !c.skirt ? (
					<>
						<clipPath id={lsId}>
							<path d={legD} />
						</clipPath>
						<path
							clipPath={`url(#${lsId})`}
							d={stripesAlong(P(g.hipJ), P(g.knee), rThigh + 6, 11, rKnee) + stripesAlong(P(g.knee), P(g.ankle), rKnee + 6, 11, rAnk)}
							stroke={c.stripes}
							strokeWidth={2.6}
							opacity={0.7}
						/>
					</>
				) : null}
				{c.skirt ? null : (
					<path
						d={`M${P(mix(g.knee, g.hipJ, 0.18))[0] - 6} ${P(mix(g.knee, g.hipJ, 0.18))[1]} q6 5 12 1`}
						fill="none"
						stroke={col.bottomSh}
						strokeWidth={1.5}
						opacity={0.8 * frontFacing}
					/>
				)}
			</g>,
		);
	}
	// leğen (pantolon üstü)
	if (!c.skirt) {
		const pel: Sec[] = [
			{y: b.waist, rx: b.waistW, rz: b.waistW * 0.72, zc: 0},
			{y: b.hip, rx: b.hipW, rz: b.hipW * 0.64, zc: 0},
			{y: b.crotch - 6, rx: b.hipW * 0.78, rz: b.hipW * 0.55, zc: 0},
		];
		const pelD = secHull(pel, pelvis);
		const pcId = nextId('cpc');
		push(
			Math.min(-6, torsoK - 6),
			<g key="pelvis">
				<S d={pelD} fill={col.bottom} sh={col.bottomSh} off={[-12, -8]} blur={8} />
				{c.stripes ? (
					<>
						<clipPath id={pcId}>
							<path d={pelD} />
						</clipPath>
						<path clipPath={`url(#${pcId})`} d={stripesAlong(P(pelvis([0, b.waist - 20, 0])), P(pelvis([0, b.crotch + 20, 0])), b.hipW + 10, 11)} stroke={c.stripes} strokeWidth={2.6} opacity={0.7} />
					</>
				) : null}
			</g>,
		);
	} else {
		const skHem = c.skirt;
		const skTop: Sec[] = [
			{y: b.waist, rx: b.waistW, rz: b.waistW * 0.72, zc: 0},
			{y: b.hip, rx: b.hipW + 4, rz: (b.hipW + 4) * 0.66, zc: 0},
			{y: b.hem + 6, rx: b.hipW + 8, rz: (b.hipW + 8) * 0.66, zc: 0},
		];
		const along = (g: (typeof legs)[number], dist: number): V3 => {
			if (dist <= TL) return mix(g.hipJ, g.knee, dist / TL);
			return mix(g.knee, g.ankle, Math.min(1, (dist - TL) / SL));
		};
		const dropD = skHem - hipY;
		const rr2 = b.hipW * 0.62;
		const qs = legs.map((g) => along(g, dropD - 4));
		const qc = mix(qs[0], qs[1], 0.5);
		const hemRx = Math.max(Math.abs(qs[0][0] - qs[1][0]) / 2 + rr2 * 0.8, b.hipW + 14);
		const hemRz = Math.max(Math.abs(qs[0][2] - qs[1][2]) / 2 + rr2 * 0.6, (b.hipW + 14) * 0.62);
		const hemRing = (dy: number) => ring({y: qc[1] + dy, rx: hemRx, rz: hemRz, zc: 0}, (p) => [p[0] + qc[0], p[1], p[2] + qc[2]]).map(P);
		const drapePts = [
			...ring({y: b.hem + 6, rx: b.hipW + 8, rz: (b.hipW + 8) * 0.66, zc: 0}, pelvis).map(P),
			...legs.flatMap((g, i) => [
				...circlePts(P(qs[i]), rr2 * 0.7, 22),
				...circlePts(P(g.hipJ), rThigh + 6, 22),
				...circlePts(P(mix(g.hipJ, g.knee, 0.5)), rThigh + 5, 22),
				...circlePts(P(g.knee), rKnee + 7, 22),
			]),
			...hemRing(0),
		];
		push(torsoK - 3, <S key="skirtTop" d={secHull(skTop, pelvis)} fill={col.bottom} sh={col.bottomSh} off={[-14, -8]} blur={9} />);
		const drapeD = hullPath(drapePts);
		push(
			Math.max(maxLegK + 1, torsoK - 2.5),
			<g key="skirt">
				<S d={drapeD} fill={col.bottom} sh={col.bottomSh} off={[-14, -8]} blur={9} />
				<g opacity={0.8 * frontFacing} fill="none" stroke={col.bottomSh} strokeWidth={1.8}>
					{legs.map((g) => {
						const a = P(pelvis([g.s * b.hipW * 0.45, b.hip + 20, b.hipW * 0.6]));
						const q = P(along(g, dropD - 2));
						return <path key={g.s} d={`M${a[0]} ${a[1]} Q${(a[0] + q[0]) / 2 + g.s * 2} ${(a[1] + q[1]) / 2} ${q[0] + g.s * 4} ${q[1] + rr2 * 0.5}`} />;
					})}
				</g>
			</g>,
		);
	}

	// ---------- gövde ----------
	const tid = nextId('ct');
	const kenar = (sd: number) => `${c.stole ? `L${sd * (nk - 4)} ${b.sh - 4}` : `L${sd * (nk - 1)} ${b.sh + 6}`} L${sd * b.waistW * 0.32} ${b.hem}`;
	const kenarGeri = c.stole ? `L${-(nk - 4)} ${b.sh - 4}` : `L${-(nk - 1)} ${b.sh + 6}`;
	const det = (d: string) => warpPath(d, (x, y) => P(torsoSurf(x, y)));
	push(
		torsoK,
		<g key="torso">
			<S d={torsoD} fill={col.top} sh={col.topSh} off={[-14, -9]} blur={9} />
			<clipPath id={tid}>
				<path d={torsoD} />
			</clipPath>
			<g clipPath={`url(#${tid})`}>
				{c.stripes ? (
					<path
						d={det(Array.from({length: Math.round((hemW * 2) / 11) + 1}, (_, i) => `M${-hemW + i * 11} ${b.sh - 14} V${b.hem + 6}`).join(' '))}
						fill="none"
						stroke={c.stripes}
						strokeWidth={2.6}
						opacity={0.7 * frontFacing}
					/>
				) : null}
				{c.inner ? (
					<g opacity={frontFacing}>
						{/* içteki tişört: yaka halkasının altından kesintisiz iner; ceketin ön kenarı boyundan eteğe tek çizgi */}
						<S d={det(`M${-nk} ${b.sh - 8} L${nk} ${b.sh - 8} ${kenar(1)} Q0 ${b.hem + 6} ${-b.waistW * 0.32} ${b.hem} ${kenarGeri} Z`)} fill={c.inner} sh={col.innerSh} off={[-4, -4]} />
						{c.stole ? null : [-1, 1].map((sd) => (
							<path key={sd} d={det(`M${sd * nk} ${b.sh - 8} ${kenar(sd)}`)} fill="none" stroke={col.topSh} strokeWidth={1.6} strokeLinejoin="round" opacity={0.8} />
						))}
						{[0, 1, 2, 3].map((k) => {
							const q = P(torsoSurf(b.waistW * 0.34 + 2, b.sh + 50 + k * 46, 2));
							return <circle key={k} cx={q[0]} cy={q[1]} r={2.6} fill={col.topSh} />;
						})}
					</g>
				) : null}
				{c.hood ? (
					<g opacity={frontFacing}>
						<path d={det(rr(-b.waistW * 0.72, b.waist - 22, b.waistW * 1.44, 56, 12))} fill={col.topSh} opacity={0.55} />
						<path d={det(`M-8 ${b.sh + 6} V${b.sh + 52} M8 ${b.sh + 6} V${b.sh + 46}`)} stroke={col.sole} strokeWidth={2.2} strokeLinecap="round" fill="none" />
					</g>
				) : null}
				{c.stole ? (
					<g opacity={frontFacing}>
						{[-1, 1].map((sd) => (
							<S
								key={sd}
								d={det(`M${sd * (nk - 3)} ${b.sh - 8} L${sd * (nk + 13)} ${b.sh - 4} L${sd * 30} ${b.hem + 10} L${sd * 10} ${b.hem + 10} Z`)}
								fill={c.stole!}
								sh={col.topSh}
								off={[-3, -3]}
								blur={3}
							/>
						))}
					</g>
				) : null}
				{c.rib ? <path d={secHull([{y: b.hem - 12, rx: hemW + 1, rz: hemW * 0.66 + 1, zc: 0}, {y: b.hem + 1, rx: hemW + 1, rz: hemW * 0.66 + 1, zc: 0}], pelvis)} fill={col.topSh} opacity={0.7} /> : null}
				<path
					d={det(`M${-b.waistW + 8} ${b.arm + 30} Q${-b.waistW + 18} ${b.waist - 20} ${-b.waistW + 10} ${b.waist + 16} M${b.waistW - 12} ${b.arm + 50} Q${b.waistW - 22} ${b.waist - 10} ${b.waistW - 14} ${b.waist + 20}`)}
					fill="none"
					stroke={col.topSh}
					strokeWidth={1.6}
					opacity={0.8 * frontFacing}
				/>
			</g>
		</g>,
	);
	if (c.hood) {
		const hc = chest([0, b.sh + 2, -26]);
		push(
			Z(hc) + 5,
			<S key="hood" d={hullPath(ellipsoidPts([0, b.sh + 2, -26], [b.shW * 0.56, 26, 13]).map((p) => P(chest(p))))} fill={col.top} sh={col.topSh} off={[-8, -6]} blur={6} />,
		);
	}

	// ---------- kollar ----------
	/** telefonun ekranı hep yüze bakar; tamamen yatmasın diye biraz gövdeye doğrultulur */
	const telFrame = (w: V3, s: 1 | -1, t?: TelAyar) => {
		if (t?.goster) {
			const a = ((t.egim ?? 0) * Math.PI) / 180;
			const ters = (v: V3): V3 => [dot(v, dirV([1, 0, 0])), dot(v, dirV([0, 1, 0])), dot(v, dirV([0, 0, 1]))];
			return phoneFrame(w, ters([0, -0.08, 1]), ters([Math.sin(a), -Math.cos(a), 0]), s);
		}
		const yuz = chest([0, 62, 22]);
		const orta = add(w, mv(Rc, [-s * b.handL * 0.2, -b.handL * 0.35, 0]));
		return phoneFrame(w, add(norm(sub(yuz, orta)), mv(Rc, [0, 0, -0.75])), mv(Rc, [0, -1, 0.15]), s);
	};
	const UA = b.waist - 6 - (b.sh + 22) + 4;
	const FA = b.crotch - 8 - (b.waist - 6) + 2;
	const AL = UA + FA;
	for (const s of [-1, 1] as const) {
		const ap: ArmPose = s < 0 ? pose.r : pose.l;
		const vs = (v: V3): V3 => [v[0] * s, v[1], v[2]];
		const shRef: V3 = [s * (b.shW - 17), b.sh + 25 - shr, -2];
		const sh = chest(shRef);
		let target: V3;
		if (ap.at === 'chin') target = add(head([0, 102, 24]), mv(Rc, vs(ap.h)));
		else if (ap.at === 'knee') target = add(legs[s < 0 ? 0 : 1].knee, vs(ap.h));
		else target = chest(add(shRef, vs(ap.h).map((v) => v * AL) as V3));
		const pole = mv(Rc, vs(ap.pole ?? [0.3, 0, -1]));
		const {mid: el, end: wr} = ik(sh, target, UA, FA, pole);
		const rS = b.armW * 0.47;
		const rE = b.armW * 0.42;
		const rW = b.armW * 0.35;
		const armD =
			hullPath([...circlePts(P(sh), rS, 22), ...circlePts(P(el), rE, 22)]) + ' ' + hullPath([...circlePts(P(el), rE, 22), ...circlePts(P(wr), rW, 22)]);
		const hd = ap.dir ? mv(Rc, vs(ap.dir)) : norm(sub(wr, el));
		const cuff = mix(wr, el, 0.12);
		const sleeveC = col.sleeve ?? col.top;
		const sleeveSh = col.sleeveSh ?? col.topSh;
		const asId = nextId('cas');
		const upperEnd = mix(sh, el, 0.55);
		const sleeveD = c.shortSleeve ? hullPath([...circlePts(P(sh), rS + 3, 22), ...circlePts(P(upperEnd), rE + 4, 22)]) : armD;
		push(
			Z(wr) + 8,
			<g key={`arm${s}`}>
				{c.shortSleeve ? <S d={armD} fill={col.skin} sh={col.skinSh} off={[-6, -6]} blur={5} /> : null}
				<S d={sleeveD} fill={sleeveC} sh={sleeveSh} off={[-6, -6]} blur={5} />
				{c.stripes ? (
					<>
						<clipPath id={asId}>
							<path d={sleeveD} />
						</clipPath>
						<path
							clipPath={`url(#${asId})`}
							d={stripesAlong(P(sh), P(el), rS + 4, 11, rE) + (c.shortSleeve ? '' : stripesAlong(P(el), P(wr), rE + 4, 11, rW))}
							stroke={c.stripes}
							strokeWidth={2.6}
							opacity={0.7}
						/>
					</>
				) : null}
				{c.rib && !c.shortSleeve ? <path d={hullPath([...circlePts(P(wr), rW + 0.5), ...circlePts(P(cuff), rW + 1)])} fill={sleeveSh} opacity={0.65} /> : null}
				<Hand3D
					c={c}
					fr={ap.hand === 'phone' && !ap.prop ? telFrame(wr, s, ap.tel) : handFrame(wr, hd, scl(mv(Rc, vs(ap.palm ?? [-1, 0, 0.15])), ap.flip ? -1 : 1), s, ap.prop === 'glass' ? {tilt: ap.propTilt ?? 0} : undefined)}
					pr={{P, Z, dv: dirV}}
					shape={ap.hand ?? 'relaxed'}
					prop={ap.prop}
					propTilt={ap.propTilt}
					tel={ap.tel}
				/>
			</g>,
		);
	}

	// ---------- boyun ----------
	const neckRing = (y: number, zc: number, k: number, fr: (p: V3) => V3) =>
		Array.from({length: 24}, (_, i) => {
			const a = (i / 24) * Math.PI * 2;
			return P(fr([Math.cos(a) * b.neckW * k, y, zc + Math.sin(a) * b.neckW * 1.25 * k]));
		});
	const neckD = hullPath([...neckRing(b.sh - 2, -6, 1, chest), ...neckRing(b.sh - 18, -6, 1, chest), ...neckRing(84, -6, 0.95, head)]);

	// ---------- baş ----------
	const hs = headSections(W, c.jaw ?? 0.3);
	const headPts: V2[] = hs.flatMap((r) =>
		Array.from({length: 26}, (_, i) => {
			const a = (i / 26) * Math.PI * 2;
			const zc = (r.zf + r.zb) / 2;
			const rz = (r.zf - r.zb) / 2;
			return P(head([Math.cos(a) * r.w, r.y, zc + Math.sin(a) * rz]));
		}),
	);
	const headHull = hull(headPts);
	const headD = smoothClosed(headHull);
	const faceZ = (x: number, y: number) => {
		const w = interp(hs, y, (r) => r.w);
		const zf = interp(hs, y, (r) => r.zf);
		const zb = interp(hs, y, (r) => r.zb);
		return (zf + zb) / 2 + ((zf - zb) / 2) * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
	};
	const facePt = (x: number, y: number, dz = 0): V3 => [x, y, faceZ(x, y) + dz];
	const faceAt = (x0: number, y0: number, dz = 0) => {
		const p = facePt(x0, y0, dz);
		const pu = facePt(x0 + 1, y0, dz);
		const pvv = facePt(x0, y0 + 1, dz);
		const A = P(head(p));
		const U = sub2(P(head(pu)), A);
		const V = sub2(P(head(pvv)), A);
		const n = norm(cross(sub(pu, p), sub(pvv, p)));
		const nz = dirV(mv(Rh, n))[2];
		return {m: `matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${A[0] - U[0] * x0 - V[0] * y0} ${A[1] - U[1] * x0 - V[1] * y0})`, vis: smooth(-0.05, 0.3, nz), nz};
	};
	const fw = (x: number, y: number): V2 => P(head(facePt(x, y, 0.4)));
	const headK = Z(head([0, 50, -4])) + 2;
	const hcZ = Z(head([0, 45, -5]));

	// saç: yakın/uzak yarılar
	const hairNear: string[] = [];
	const hairFar: string[] = [];
	for (const hpz of c.hair) {
		const rot = hpz.rot ? mm(rotY(hpz.rot[0]), mm(rotX(hpz.rot[1]), rotZ(hpz.rot[2]))) : undefined;
		const pts = ellipsoidPts(hpz.c, hpz.r, rot, hpz.keep, 26, 16).map((q) => toV(head(q)));
		const near = pts.filter((q) => q[2] >= hcZ).map((q): V2 => [q[0], q[1]]);
		const far = pts.filter((q) => q[2] < hcZ).map((q): V2 => [q[0], q[1]]);
		if (near.length > 2) hairNear.push(hullPath(near));
		if (far.length > 2) hairFar.push(hullPath(far));
	}
	const curls = (c.curls?.pts ?? []).map((q) => ({p: P(head(q)), z: Z(head(q))})).sort((a, b2) => a.z - b2.z);
	const curl = (q: {p: V2}, i: number) => <S key={i} d={smoothClosed(circlePts(q.p, c.curls!.r, 16))} fill={col.hair} sh={col.hairSh} off={[-4, -5]} blur={3.5} />;
	const spikes = (c.spikes ?? []).map((q) => ({...q, B: P(head(q.b)), T: P(head(q.t)), z: Z(head(q.b)), zt: Z(head(q.t))})).sort((a, b2) => a.zt - b2.zt);
	const spike = (q: (typeof spikes)[number], i: number) => {
		const dx = q.T[0] - q.B[0];
		const dy = q.T[1] - q.B[1];
		const l = Math.hypot(dx, dy) || 1;
		const [nx, ny] = [(-dy / l) * q.w, (dx / l) * q.w];
		const bend = q.k * Math.min(1, l / 14);
		const [mx, my] = [q.B[0] + dx * 0.55, q.B[1] + dy * 0.55];
		const d = `M${q.B[0] + nx} ${q.B[1] + ny} Q${mx + nx * (0.62 + bend)} ${my + ny * (0.62 + bend)} ${q.T[0]} ${q.T[1]} Q${mx - nx * (0.62 - bend)} ${my - ny * (0.62 - bend)} ${q.B[0] - nx} ${q.B[1] - ny}`;
		return <path key={i} d={d} fill={col.hair} stroke={col.hairSh} strokeWidth={1.3} strokeLinejoin="round" />;
	};
	if (hairFar.length || curls.length || spikes.length) {
		push(
			Math.min(hcZ - 30, torsoK - 1),
			<g key="hairFar">
				{hairFar.length ? <S d={hairFar.join(' ')} fill={col.hair} sh={col.hairSh} off={[-6, -8]} /> : null}
				{spikes.filter((q) => q.z < hcZ).map(spike)}
				{curls.filter((q) => q.z < hcZ).map(curl)}
			</g>,
		);
	}

	// kulaklar
	const ear = (s: number) => {
		const pE: V3 = [s * (interp(hs, 54, (r) => r.w) - 1), 54, -2];
		const a: V3 = [s * Math.sin((25 * Math.PI) / 180), 0, -Math.cos((25 * Math.PI) / 180)];
		const n: V3 = [s * Math.cos((25 * Math.PI) / 180), 0, Math.sin((25 * Math.PI) / 180)];
		const A = P(head(pE));
		const U = sub2(P(head(add(pE, a))), A);
		const V = sub2(P(head(add(pE, [0, 1, 0]))), A);
		const nz = dirV(mv(Rh, n))[2];
		const el = (
			<g key={`ear${s}`}>
				<g transform={`matrix(${U[0]} ${U[1]} ${V[0]} ${V[1]} ${A[0]} ${A[1]})`}>
					<S d={smoothClosed(circlePts([5, 0], 1).map(([x, y]) => [5 + (x - 5) * 7.5, y * 12.5] as V2))} fill={col.skin} sh={col.skinSh} off={[-2, -2]} blur={2.5} />
					<path d="M2 -7 Q10 -6.5 9.5 1 Q9 7.5 3.5 9" fill="none" stroke={col.skinSh} strokeWidth={1.4} />
				</g>
			</g>
		);
		const lobe = P(head([s * (interp(hs, 68, (r) => r.w) - 0.5), 67, -1]));
		return {el, nz, lobe};
	};
	const ears = [ear(-1), ear(1)];

	// burun profili
	const tip = head(facePt(0, 70, 11));
	const tipBase = head(facePt(0, 70, 0));
	const ndx = P(tip)[0] - P(tipBase)[0];
	const noseOp = smooth(1.2, 5, Math.abs(ndx));
	const alars = [-1, 1].map((s) => head(facePt(s * 7, 72.5, 1.5)));
	const alar = Z(alars[0]) > Z(alars[1]) ? alars[0] : alars[1];
	const noseD = smoothClosed([P(head(facePt(0, 50, -1))), P(head(facePt(0, 62, 5))), P(tip), P(head(facePt(0, 75, 2.5))), P(alar), P(head(facePt(Math.sign(ndx) * 3, 60, 0)))], 0.28);

	const fid = nextId('cfc');
	const softId = nextId('csf');
	const featuresOp = smooth(-0.6, -0.25, dirV(mv(Rh, [0, 0, 1]))[2]);
	const eyeR = faceAt(-17, 50);
	const eyeL = faceAt(17, 50);
	const browR = faceAt(-17, 39);
	const browL = faceAt(17, 39);
	const mouth = faceAt(0, 82);
	const noseF = faceAt(0, 64);
	const bl = e.brows;
	const capR = c.hair[0];
	const capZ = (x: number, y: number) => {
		const u = 1 - ((x - capR.c[0]) / capR.r[0]) ** 2 - ((y - capR.c[1]) / capR.r[1]) ** 2;
		return capR.c[2] + capR.r[2] * Math.sqrt(Math.max(0, u)) + 0.5;
	};
	const glassesEl = c.glasses
		? (() => {
				const gy = c.glassesLow ? 58 : 51;
				const gr = c.glassesLow ? 10.5 : 12.5;
				const lensR = faceAt(-17, gy, 5);
				const lensL = faceAt(17, gy, 5);
				const g = c.glasses;
				const bridge = warpPath(`M-6.5 ${gy - 1} Q0 ${gy - 4} 6.5 ${gy - 1}`, (x, y) => P(head(facePt(x, y, 6))));
				return (
					<g fill="none" stroke={g} strokeWidth={2.2}>
						{[lensR, lensL].map((ln, i) => (
							<g key={i} transform={ln.m} opacity={ln.vis}>
								<circle cx={i ? 17 : -17} cy={gy} r={gr} fill="#ffffff" fillOpacity={0.08} />
							</g>
						))}
						<path d={bridge} opacity={featuresOp} />
						{ears.map((er, i) => {
							const s = i ? 1 : -1;
							if (er.nz < -0.1) return null;
								const a = P(head(facePt(s * (17 + gr), gy - 2, 4)));
							const z = P(head([s * (interp(hs, 50, (r) => r.w) + 0.5), 50, -6]));
							return <path key={s} d={`M${a[0]} ${a[1]} L${z[0]} ${z[1]}`} />;
						})}
					</g>
				);
			})()
		: null;

	const neckShadowId = nextId('cns');
	// mezuniyet kepi: kafatası takkesi + kare tabla + püskül
	const capEl = c.cap
		? (() => {
				const [cc, tc] = c.cap;
				const r0 = c.hair[0].r;
				const skull = hullPath(ellipsoidPts([0, 40, -5], [r0[0] + 2.5, r0[1], r0[2] + 2.5], undefined, (p) => p[1] < 24, 26, 16).map((q) => P(head(q))));
				const yb = -5;
				const sq = (y: number) => ([[-56, -56], [56, -56], [56, 56], [-56, 56]] as const).map(([x, z]): V2 => P(head([x, y, -5 + z])));
				const top = sq(yb);
				const slab = hullPath([...top, ...sq(yb + 5)]);
				const topD = 'M' + top.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L') + ' Z';
				const t0 = P(head([0, yb - 1, -5]));
				const t1 = P(head([52, yb - 0.5, 0]));
				const t2 = P(head([54, yb + 30, 4]));
				return (
					<g key="cap">
						<S d={skull} fill={cc} sh="#000000" off={[-6, -6]} blur={5} />
						<path d={slab} fill="#000000" opacity={0.85} />
						<path d={topD} fill={cc} />
						<path d={topD} fill="#ffffff" opacity={0.06} />
						<path d={`M${t0[0]} ${t0[1]} L${t1[0]} ${t1[1]} L${t2[0]} ${t2[1]}`} fill="none" stroke={tc} strokeWidth={2.6} strokeLinejoin="round" />
						<path d={hullPath([...circlePts([t2[0], t2[1] - 2], 3), ...circlePts([t2[0], t2[1] + 9], 4.5)])} fill={tc} />
						<circle cx={t0[0]} cy={t0[1]} r={3.5} fill={tc} />
					</g>
				);
			})()
		: null;
	const fwdZ = dirV(mv(Rh, [0, 0, 1]))[2];
	const earringsEl = ears.map((er, i) => (er.nz > -0.25 ? <circle key={`er${i}`} cx={er.lobe[0]} cy={er.lobe[1] + 1} r={2.4} fill={c.earrings} /> : null));
	const headEl = (
		<g key="head">
			{ears.filter((x) => x.nz < 0.5).map((x) => x.el)}
			<S d={headD} fill={col.skin} sh={col.skinSh} off={[-8, -6]} blur={7} />
			{ears.filter((x) => x.nz >= 0.5).map((x) => x.el)}
			<clipPath id={fid}>
				<path d={headD} />
			</clipPath>
			<filter id={softId} x="-20%" y="-20%" width="140%" height="140%">
				<feGaussianBlur stdDeviation={1.6} />
			</filter>
			<g clipPath={`url(#${fid})`} opacity={featuresOp}>
				{[-21, 21].map((x) => {
					const f = faceAt(x, 70);
					return (
						<g key={x} transform={f.m} opacity={f.vis}>
							<ellipse cx={x} cy={70} rx={9} ry={5.5} fill={col.blush} opacity={e.mouth === 'smile' ? 0.4 : 0.22} />
						</g>
					);
				})}
				{c.freckles
					? [[-24, 64], [-19, 67], [-15, 63], [-22, 70], [15, 63], [20, 66], [24, 63], [18, 70], [-3, 62], [3, 63]].map(([x, y], i) => {
							const q = fw(x, y);
							return <circle key={i} cx={q[0]} cy={q[1]} r={1} fill={col.skinSh} opacity={0.9 * faceAt(x, y).vis} />;
						})
					: null}
				{c.stubble
					? [-1, 1].map((sd) => (
							<g key={sd} fill={col.hair} opacity={(typeof c.stubble === 'number' ? c.stubble : 0.17) * faceAt(sd * 22, 84).vis} filter={`url(#${softId})`}>
								<path d={warpPath(`M${sd * (W - 2)} 62 C${sd * (W - 4)} 88 ${sd * 16} 101 0 101 L0 93 C${sd * 16} 93 ${sd * (W - 8)} 82 ${sd * (W - 2)} 62 Z`, fw)} />
								<path d={warpPath(`M${sd * 13} 77.5 Q${sd * 6} 74.5 0 74.8 L0 78.6 Q${sd * 6} 79 ${sd * 13} 77.5 Z`, fw)} />
							</g>
						))
					: null}
				{c.wrinkles
					? [-1, 1].map((sd) => (
							<g key={sd} fill="none" stroke={col.skinSh} strokeWidth={1.1} opacity={0.8 * faceAt(sd * 20, 70).vis} strokeLinecap="round">
								<path d={warpPath(`M${sd * 14} 73 Q${sd * 19} 79 ${sd * 16} 88`, fw)} />
								<path d={warpPath(`M${sd * 26} 54 Q${sd * 29} 56 ${sd * 30} 59`, fw)} />
								<path d={warpPath(`M${sd * 12} 24 Q${sd * 6} 22 0 22`, fw)} opacity={0.5} />
							</g>
						))
					: null}
				{c.bags
					? [-1, 1].map((sd) => (
							<g key={`bag${sd}`} opacity={faceAt(sd * 17, 63).vis}>
								<path d={warpPath(`M${sd * 7.5} 60.5 Q${sd * 17} 69 ${sd * 26} 60.5 Q${sd * 17} 65 ${sd * 7.5} 60.5 Z`, fw)} fill={c.bags} opacity={0.72} />
								<path d={warpPath(`M${sd * 9.5} 66 Q${sd * 17} 71.5 ${sd * 25} 65.5`, fw)} stroke={col.skinSh} strokeWidth={1} fill="none" opacity={0.75} />
							</g>
						))
					: null}
				<g transform={noseF.m} opacity={noseF.vis * (1 - noseOp * 0.6)}>
					<path d="M-5 68 C-9 72 -4 76 0 75 C4 76 9 72 5 68" fill={col.skinSh} opacity={0.35} />
					<path d="M-2.5 55 C-3.5 63 -6.5 67 -5.5 71 C-4 74 -1 73.5 0 72.5" fill="none" stroke={col.skinSh} strokeWidth={1.8} strokeLinecap="round" />
					<path d="M-5.5 71.5 Q-8 72 -8.5 70 M5.5 71.5 Q8 72 8.5 70" fill="none" stroke={col.skinSh} strokeWidth={1.4} strokeLinecap="round" />
				</g>
				<g transform={eyeR.m} opacity={eyeR.vis}>
					<Eye x={-17} c={c} e={e} side={-1} blink={Math.max(blink, wink?.r ?? 0)} />
				</g>
				<g transform={eyeL.m} opacity={eyeL.vis}>
					<Eye x={17} c={c} e={e} side={1} blink={Math.max(blink, wink?.l ?? 0)} />
				</g>
				<g transform={browR.m} opacity={browR.vis}>
					<path d={`M-27 ${41 + bl[0]} Q-18 ${35 + bl[0] - bl[2]} -8 ${39 + bl[0] + bl[3]}`} fill="none" stroke={col.brow} strokeWidth={c.browW} strokeLinecap="round" />
				</g>
				<g transform={browL.m} opacity={browL.vis}>
					<path d={`M8 ${39 + bl[1] + bl[3]} Q18 ${35 + bl[1] - bl[2]} 27 ${41 + bl[1]}`} fill="none" stroke={col.brow} strokeWidth={c.browW} strokeLinecap="round" />
				</g>
				<g transform={mouth.m} opacity={mouth.vis}>
					<Mouth c={c} e={e} talk={talk} />
				</g>
				{c.mustache
					? [-1, 1].map((sd) => (
							<g key={`mu${sd}`} opacity={faceAt(sd * 8, 77).vis}>
								<S
									d={warpPath(`M0 74.6 C${sd * 6} 73.4 ${sd * 13} 74.4 ${sd * 16} 80.5 C${sd * 13} 79.6 ${sd * 7} 79.2 0 79.6 Z`, (x, y) => P(head(facePt(x, y, 1.2))))}
									fill={c.mustache!}
									sh={col.hairSh}
									off={[-1.5, -1.5]}
									blur={1.2}
								/>
							</g>
						))
					: null}
			</g>
			{noseOp > 0.01 ? (
				<g opacity={noseOp * featuresOp}>
					<S d={noseD} fill={col.skin} sh={col.skinSh} off={[-3, -3]} blur={2.5} />
				</g>
			) : null}
			{c.earrings && fwdZ <= 0.8 ? earringsEl : null}
			{hairNear.length ? <S d={hairNear.join(' ')} fill={col.hair} sh={col.hairSh} off={[-6, -7]} blur={5} /> : null}
			{curls.filter((q) => q.z >= hcZ).map(curl)}
			{spikes.filter((q) => q.z >= hcZ).map(spike)}
			{c.hairLines ? (
				<path
					d={warpPath(c.hairLines, (x, y) => P(head([x, y, capZ(x, y)])))}
					fill="none"
					stroke={col.hairHi}
					strokeWidth={1.6}
					strokeLinecap="round"
					opacity={0.75 * smooth(0.05, 0.45, dirV(mv(Rh, [0, -0.3, 1]))[2])}
				/>
			) : null}
			{capEl}
			{glassesEl}
			{c.earrings && fwdZ > 0.8 ? earringsEl : null}
		</g>
	);

	// boyun + yaka, sonra baş
	const icli = Boolean(c.inner) && !c.hood;
	const ctrZ = Z(chest([0, b.sh - 5, -3]));
	/** Boynu saran halkanın izleyiciye bakan yarısı. sarkma: önde aşağı iniş; */
	const yaka = (rx: number, y: number, sarkma: number): string => {
		const n = 40;
		const at = Array.from({length: n}, (_, i) => {
			const a = (i / n) * Math.PI * 2;
			const q = chest([Math.cos(a) * rx, y + sarkma * Math.max(0, Math.sin(a)), -3 + Math.sin(a) * rx * 0.85]);
			return {q, vis: Z(q) >= ctrZ - 0.01};
		});
		let d = '';
		const bas = at.findIndex((v, i) => v.vis && !at[(i - 1 + n) % n].vis);
		let acik = false;
		for (let i = 0; i < n; i++) {
			const v = at[(Math.max(0, bas) + i) % n];
			if (v.vis) d += `${acik ? 'L' : 'M'}${P(v.q)[0].toFixed(1)} ${P(v.q)[1].toFixed(1)} `;
			acik = v.vis;
		}
		return d;
	};
	const collarD = icli ? yaka(nk - 2.5, b.sh - 7, 5) : yaka(nk + 1, b.sh - 5, 0);
	const ceketYaka = icli ? yaka(nk + 1.5, b.sh - 4, 0) : '';
	push(
		torsoK + 0.5,
		<g key="neck">
			<S d={neckD} fill={col.skin} sh={col.skinSh} off={[-5, -4]} blur={4} />
			<clipPath id={neckShadowId}>
				<path d={neckD} />
			</clipPath>
			<g clipPath={`url(#${neckShadowId})`}>
				<path d={headD} transform="translate(1.5 9)" fill={col.skinSh} opacity={0.75} />
			</g>
			{collarD ? (
				<>
					<path d={collarD} fill="none" stroke={icli ? c.inner : col.top} strokeWidth={icli ? 6 : 7} strokeLinecap="round" strokeLinejoin="round" />
					<path d={collarD} fill="none" stroke={icli ? col.innerSh ?? col.topSh : col.topSh} strokeWidth={1.2} opacity={icli ? frontFacing : 0.7} transform={`translate(0 ${icli ? 3.4 : 3})`} />
					{ceketYaka ? <path d={ceketYaka} fill="none" stroke={col.top} strokeWidth={8} strokeLinejoin="round" opacity={1 - frontFacing} /> : null}
				</>
			) : null}
		</g>,
	);
	const ha = P(head([0, 50, 0]));
	const headT = `translate(${ha[0]} ${ha[1]}) rotate(${hp.roll ?? 0}) translate(0 -50)`;
	push(headK, headEl);
	if (headFront) push(headK + 0.1, <g key="headFront" transform={headT}>{headFront}</g>);
	if (headBack) push(-400, <g key="headBack" transform={headT}>{headBack}</g>);

	// ---------- tabure ----------
	const back: React.ReactNode[] = [];
	if (pose.prop === 'tabure') {
		const seatY = b.crotch + rootA[1] + 2;
		const sz = rootA[2] - 6;
		const rs = b.hipW * 0.95;
		const top = {y: seatY, rx: rs, rz: rs * 0.9, zc: sz};
		const bot = {y: seatY + 14, rx: rs, rz: rs * 0.9, zc: sz};
		const fr = (p: V3) => p;
		const legsD = [0, 1, 2, 3]
			.map((i) => {
				const a = ((i + 0.5) / 4) * Math.PI * 2;
				const t: V3 = [Math.cos(a) * rs * 0.75, seatY + 14, sz + Math.sin(a) * rs * 0.68];
				const g: V3 = [Math.cos(a) * rs * 0.95, b.H, sz + Math.sin(a) * rs * 0.86];
				return hullPath([...circlePts(P(t), 5), ...circlePts(P(g), 4)]);
			})
			.join(' ');
		back.push(
			<g key="stool">
				<S d={legsD} fill="#a87a50" sh="#7a5536" off={[-3, -3]} blur={2} />
				<S d={secHull([top, bot], fr)} fill="#c49468" sh="#8e6440" off={[-8, -6]} blur={6} />
			</g>,
		);
	}

	// ---------- zemin gölgesi ----------
	const feet = legs.map((g) => P([g.ankle[0], b.H, g.ankle[2] + footL * 0.3]));
	const gx = (feet[0][0] + feet[1][0]) / 2;
	const gy = (feet[0][1] + feet[1][1]) / 2;
	const grx = Math.max(b.shW * 1.1, Math.abs(feet[0][0] - feet[1][0]) * 0.5 + b.shoeW * 1.2);

	parts.sort((a, b2) => a.k - b2.k);
	if (only) return <g>{parts.filter((p) => String((p.el as React.ReactElement | null)?.key ?? '').startsWith('arm')).map((p) => p.el)}</g>;
	return (
		<g>
			{shadow ? <ellipse cx={gx} cy={gy + 2} rx={grx} ry={12 + 6 * Math.abs(Math.sin((yaw * Math.PI) / 180))} fill="#000" opacity={0.09} /> : null}
			{back}
			{headA >= 1
				? parts.map((p) => p.el)
				: parts.map((p, i) => {
						const key = String((p.el as React.ReactElement | null)?.key ?? '');
						return /^(head|hairFar|ear|cap|neck)/.test(key) ? (headA > 0.01 ? <g key={`f${i}`} opacity={headA}>{p.el}</g> : null) : p.el;
					})}
			{headA < 1 ? (
				<g opacity={1 - headA}>
					{/* boş yaka: içi karanlık, kenarı kıyafetin yakası */}
					<g transform={`translate(${P(chest([0, b.sh - 1, 2]))[0]} ${P(chest([0, b.sh - 1, 2]))[1]}) rotate(${pose.bend ?? 0})`}>
						<ellipse rx={b.neckW * 1.75} ry={9.5} fill={col.topSh} />
						<ellipse rx={b.neckW * 1.6} ry={7.6} fill={c.inner ?? col.top} />
						<ellipse cy={-0.6} rx={b.neckW * 1.32} ry={5} fill="#1a1013" />
					</g>
				</g>
			) : null}
		</g>
	);
};

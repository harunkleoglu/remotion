// Berjer koltuk, karakterin kendi uzayında (birim = karakter birimi, y aşağı, +z izleyiciye) modellenir ve
// karakterle aynı izdüşümle (kamera yükseltisi + bakış açısı) çizilir: oturan karakterin kalçası tam minderin üstüne gelir.
import {mm, mv, rotX, rotY, V3} from '../Cast/geom';
import {CharacterSpec} from '../Cast/characters';
import {Pose} from '../Cast/poses';
import {shade} from './space';

type Box = {x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; color: string; part: 'back' | 'seat' | 'armL' | 'armR' | 'leg'; tilt?: number};

const FABRIC = '#6f7d5a';
const FABRIC_D = '#5d6a4a';
const WOOD = '#5a3e2b';

/** Koltuğun parçaları, oturan pozun kökünden (root) türetilir */
const parts = (b: CharacterSpec['body'], root: V3): Box[] => {
	const LL = b.ankle - (b.hip + 8);
	const ry = root[1] * LL;
	const rz = root[2] * LL;
	const seat = b.crotch + ry + 4; // minder üstü
	const hw = b.hipW * 1.55; // oturma genişliği (yarı)
	const aw = 52; // kolçak kalınlığı
	const back = rz - 118; // sırtın önü
	const front = rz + 150; // minderin önü
	const floor = b.H;
	const legH = 34;
	return [
		// gövde (taban) ve oturma minderi
		{x0: -hw, x1: hw, y0: seat + 38, y1: floor - legH, z0: back - 10, z1: front + 6, color: FABRIC_D, part: 'seat'},
		{x0: -hw + 6, x1: hw - 6, y0: seat, y1: seat + 42, z0: back, z1: front, color: FABRIC, part: 'seat'},
		// sırt: dış kabuk ve yastık
		{x0: -hw - aw, x1: hw + aw, y0: seat - 330, y1: floor - legH, z0: back - 62, z1: back - 8, color: FABRIC_D, part: 'back', tilt: 6},
		{x0: -hw + 4, x1: hw - 4, y0: seat - 280, y1: seat + 4, z0: back - 14, z1: back + 22, color: FABRIC, part: 'back', tilt: 6},
		// kolçaklar
		{x0: -hw - aw, x1: -hw + 4, y0: seat - 112, y1: floor - legH, z0: back - 30, z1: front + 10, color: FABRIC, part: 'armR'},
		{x0: hw - 4, x1: hw + aw, y0: seat - 112, y1: floor - legH, z0: back - 30, z1: front + 10, color: FABRIC, part: 'armL'},
		// ahşap ayaklar
		...([
			[-hw - aw + 8, back - 52],
			[hw + aw - 24, back - 52],
			[-hw - aw + 8, front - 10],
			[hw + aw - 24, front - 10],
		] as const).map(([x, z]) => ({x0: x, x1: x + 18, y0: floor - legH, y1: floor, z0: z, z1: z + 18, color: WOOD, part: 'leg' as const})),
	];
};

const LIGHT: V3 = [0.35, -0.75, 0.55];

export const useArmchair = (c: CharacterSpec, pose: Pose, view: number, cam = 6) => {
	const b = c.body;
	const root = (pose.root ?? [0, 0.58, -0.05]) as V3;
	const Rv = mm(rotX(-cam), rotY(view));
	const pv = b.H * 0.5;
	const toV = (p: V3): V3 => {
		const q = mv(Rv, [p[0], p[1] - pv, p[2]]);
		return [q[0], q[1] + pv, q[2]];
	};
	const boxes = parts(b, root);
	const faces: {d: string; z: number; fill: string; part: Box['part']}[] = [];
	for (const bx of boxes) {
		// sırt hafifçe geriye yatık: üst kenar −z yönünde kayar
		const tz = (y: number) => (bx.tilt ? -Math.tan((bx.tilt * Math.PI) / 180) * (bx.y1 - y) : 0);
		const P = (x: number, y: number, z: number): V3 => [x, y, z + tz(y)];
		const {x0, x1, y0, y1, z0, z1} = bx;
		const quads: {pts: V3[]; n: V3}[] = [
			{pts: [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], n: [0, -1, 0]},
			{pts: [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], n: [0, 0, 1]},
			{pts: [P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), P(x1, y0, z0)], n: [0, 0, -1]},
			{pts: [P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], n: [-1, 0, 0]},
			{pts: [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], n: [1, 0, 0]},
		];
		for (const q of quads) {
			const n = mv(Rv, q.n);
			if (n[2] <= 0.001) continue;
			const vs = q.pts.map(toV);
			const z = vs.reduce((a, v) => a + v[2], 0) / vs.length;
			const k = 0.66 + 0.4 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
			faces.push({d: 'M' + vs.map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(' L') + ' Z', z, fill: shade(bx.color, k), part: bx.part});
		}
	}
	// kapitone düğmeler: sırt yastığının ön yüzünde
	const seat = b.crotch + root[1] * (b.ankle - (b.hip + 8)) + 4;
	const bz = root[2] * (b.ankle - (b.hip + 8)) - 118 + 22;
	const buttons = [-1, 0, 1].flatMap((i) => [0, 1].map((j) => toV([i * b.hipW * 0.75 + (j ? b.hipW * 0.37 : 0) * (i < 1 ? 1 : 0), seat - 220 + j * 90, bz + 2])));
	const nearArm: Box['part'] = toV([b.hipW * 2, seat, 0])[2] > toV([-b.hipW * 2, seat, 0])[2] ? 'armL' : 'armR';
	const draw = (keep: (p: Box['part']) => boolean) =>
		faces
			.filter((fc) => keep(fc.part))
			.sort((a, b2) => a.z - b2.z)
			.map((fc, i) => <path key={i} d={fc.d} fill={fc.fill} stroke={fc.fill} strokeWidth={10} strokeLinejoin="round" />);
	const backBtn = mv(Rv, [0, 0, 1])[2] > 0.05;
	return {
		back: (
			<g>
				{draw((p) => p !== nearArm)}
				{backBtn ? buttons.map((v, i) => <circle key={i} cx={v[0]} cy={v[1]} r={5} fill={shade(FABRIC, 0.6)} />) : null}
			</g>
		),
		front: <g>{draw((p) => p === nearArm)}</g>,
	};
};

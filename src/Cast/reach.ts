// Elin ekrandaki bir noktaya oturması: istenen (x, y) için kol hedefini bulur, avucun gerçekten vardığı yeri döndürür.
// Eşyayı bu dönen noktaya çizince el ile eşya hiç ayrılmaz.
import {CharacterSpec} from './characters';
import {add, ik, M3, mm, mv, norm, rotX, rotY, rotZ, scl, sub, V2, V3} from './geom';
import {ArmPose, Pose} from './poses';

const inv = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
/** p: avucun ekrandaki yeri (px). z: gövdenin önüne uzaklık (karakter birimi, baş = 100). */
export type Reach = {p: V2; z?: number; hand?: ArmPose['hand']; pole?: V3; dir?: V3; palm?: V3; flip?: boolean; tel?: ArmPose['tel']};

export const reach = (c: CharacterSpec, at: {x: number; y: number; s: number}, pose: Pose, to: {r?: Reach; l?: Reach}): {pose: Pose; r: V2; l: V2} => {
	const b = c.body;
	const Rv = mm(rotX(-6), rotY(pose.view ?? 0));
	const pv = b.H * 0.5;
	const LL = b.ankle - (b.hip + 8);
	const root = scl(pose.root ?? [0, 0, 0], LL);
	const waist: V3 = [0, b.waist, 0];
	const Rc = mm(rotY(pose.twist ?? 0), mm(rotX(-(pose.lean ?? 0)), rotZ(pose.bend ?? 0)));
	const chest = (p: V3): V3 => add(add(mv(Rc, sub(p, waist)), waist), root);
	const unchest = (p: V3): V3 => add(mv(inv(Rc), sub(sub(p, root), waist)), waist);
	const toV = (p: V3): V3 => add(mv(Rv, sub(p, [0, pv, 0])), [0, pv, 0]);
	const unV = (q: V3): V3 => add(mv(inv(Rv), sub(q, [0, pv, 0])), [0, pv, 0]);
	const UA = b.waist - 6 - (b.sh + 22) + 4;
	const FA = b.crotch - 8 - (b.waist - 6) + 2;
	const solve = (side: -1 | 1, base: ArmPose, t?: Reach): {arm: ArmPose; p: V2} => {
		const vs = (v: V3): V3 => [v[0] * side, v[1], v[2]];
		const shRef: V3 = [side * (b.shW - 17), b.sh + 25 - (pose.shrug ?? 0), -2];
		const sh = chest(shRef);
		const arm: ArmPose = t ? {hand: t.hand ?? base.hand, pole: t.pole ?? base.pole, dir: t.dir, palm: t.palm, flip: t.flip, tel: t.tel, h: [0, 0, 0]} : base;
		const pole = mv(Rc, vs(arm.pole ?? [0.3, 0, -1]));
		const palmOf = (target: V3) => {
			const {mid, end} = ik(sh, target, UA, FA, pole);
			const hd = arm.dir ? norm(mv(Rc, vs(arm.dir))) : norm(sub(end, mid));
			return toV(add(end, scl(hd, b.handL * 0.4)));
		};
		const scr = (q: V3): V2 => [at.x + q[0] * at.s, at.y + q[1] * at.s];
		if (!t) return {arm, p: scr(palmOf(chest(add(shRef, scl(vs(arm.h), UA + FA)))))};
		const goal: V3 = [(t.p[0] - at.x) / at.s, (t.p[1] - at.y) / at.s, t.z ?? 60];
		let q = goal;
		for (let i = 0; i < 8; i++) q = add(q, scl(sub(goal, palmOf(unV(q))), 0.8));
		const target = unV(q);
		return {arm: {...arm, h: vs(scl(sub(unchest(target), shRef), 1 / (UA + FA)))}, p: scr(palmOf(target))};
	};
	const r = solve(-1, pose.r, to.r);
	const l = solve(1, pose.l, to.l);
	return {pose: {...pose, r: r.arm, l: l.arm}, r: r.p, l: l.p};
};

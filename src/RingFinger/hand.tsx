// Büyük el: ekranı dolduran sağ el, sırtı yukarıda. Eklem yapısı src/Cast/hand3d ile aynı;
// parmakların her biri kendi açısıyla kıvrılır (canlandırma için `fingers` kare kare verilebilir).
import React from 'react';
import {add, circlePts, cross, dot, hullPath, mix, norm, scl, smoothClosed, sub, V2, V3} from '../Cast/geom';
import {fingerChain, Finger, handFrame, Pt, ShapeDef, sideLines, thumbChain} from '../Cast/hand3d';
import {nextId, S} from '../Cast/paint';

const c = (a: number, b: number, d: number, spread: number): Finger => ({curl: [a, b, d], spread});
export type HandDef = ShapeDef;
/** Deneme duruşu: orta parmak içe kıvrık, öteki parmak uçları masada */
export const KILITLI: HandDef = {fingers: [c(14, 16, 8, 8), c(96, 100, 40, 0), c(14, 16, 8, -4), c(16, 18, 9, -15)], thumb: {opp: 0.5, curl: [4, 8], out: -0.17}};
export const DUZ: HandDef = {fingers: [c(2, 4, 2, 8), c(2, 4, 2, 1), c(2, 4, 2, -6), c(2, 5, 3, -15)], thumb: {opp: 0.1, curl: [2, 6], out: -0.22}};

export type HandAt = {x: number; y: number; L: number; elev: number; pitch?: number; yaw?: number; def: HandDef};
/** İzdüşüm: x, y bileğin ekrandaki yeri; elev kameranın yüksekliği (90 tam tepeden) */
export const handGeo = ({x, y, L, elev, pitch = 14, yaw = 0, def}: HandAt) => {
	const e = (elev * Math.PI) / 180;
	const p = (pitch * Math.PI) / 180;
	const w = (yaw * Math.PI) / 180;
	const away: V3 = [0, -Math.sin(e), -Math.cos(e)];
	const up: V3 = [0, -Math.cos(e), Math.sin(e)];
	const fwd = add(scl(away, Math.cos(w)), [Math.sin(w), 0, 0]);
	const Y = add(scl(fwd, Math.cos(p)), scl(up, Math.sin(p)));
	const fr = handFrame([x, y, 0], Y, scl(up, -1), -1);
	const W = (q: V3): V3 => add(fr.o, add(add(scl(fr.X, q[0] * L), scl(fr.Y, q[1] * L)), scl(fr.N, q[2] * L)));
	const P = (q: V3): V2 => {
		const v = W(q);
		return [v[0], v[1]];
	};
	const chains = def.fingers.map((f, i) => fingerChain(i, f));
	/** parmak üzerinde nokta: j eklem (0 kök … 3 uç), t bir sonrakine oran */
	const on = (i: number, j: number, t = 0): V2 => P(mix(chains[i][j].p, chains[i][Math.min(3, j + 1)].p, t));
	/** başparmağın ucu */
	const bas = P(thumbChain(def.thumb)[3].p);
	return {fr, W, P, chains, on, bas, L};
};

export const BigHand: React.FC<HandAt & {skin?: string; sh?: string; sleeve?: string; sleeveSh?: string; glow?: string; glassy?: number}> = ({skin = '#eab58f', sh = '#c98862', sleeve = '#f2b632', sleeveSh = '#cf8d1c', glow, glassy = 0, ...at}) => {
	const g = handGeo(at);
	const {W, P, L, chains} = g;
	const thc = thumbChain(at.def.thumb);
	const caps = (pts: Pt[]) =>
		pts.slice(0, -1).map((a, j) => hullPath([...circlePts(P(a.p), a.r * L, 20), ...circlePts(P(pts[j + 1].p), pts[j + 1].r * L, 20)])).join(' ');
	const palmPts: V3[] = [[0.075, 0.03, 0], [-0.07, 0.03, 0], [0.15, 0.41, 0], [0.055, 0.45, 0], [-0.047, 0.44, 0], [-0.135, 0.4, 0], [-0.125, 0.2, 0], mix(thc[0].p, thc[1].p, 0.3)];
	const palm = hullPath(palmPts.flatMap((p) => [...circlePts(P([p[0], p[1], 0.03]), 0.052 * L, 16), ...circlePts(P([p[0], p[1], -0.03]), 0.052 * L, 16)]));
	const armPts = [...circlePts(P([0.0, 0.07, 0]), 0.12 * L, 20), ...circlePts([at.x, at.y + L * 0.5], 0.135 * L, 20)];
	const arm = hullPath(armPts);
	const parts: {k: number; d: string; line: string; nail?: React.ReactNode}[] = [];
	const nail = (a: Pt, b: Pt, back: V3) => {
		const d = norm(sub(b.p, a.p));
		const n = norm(sub(back, scl(d, dot(back, d))));
		const s = norm(cross(d, n));
		const vis = (W(n)[2] - W([0, 0, 0])[2]) / L;
		if (vis < 0.15) return null;
		const cen = add(mix(a.p, b.p, 0.86), scl(n, b.r * 0.93));
		const pts = Array.from({length: 18}, (_, i): V2 => {
			const t = (i / 18) * Math.PI * 2;
			const cx = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.7;
			return P(add(cen, add(scl(s, cx * b.r * 0.66), add(scl(d, Math.sin(t) * b.r * 0.98), scl(n, -Math.abs(cx) * b.r * 0.22)))));
		});
		const path = smoothClosed(pts);
		const o = pts.reduce((q, v): V2 => [q[0] + v[0] / 18, q[1] + v[1] / 18], [0, 0] as V2);
		const parla = smoothClosed(pts.map((v): V2 => [o[0] + (v[0] - o[0]) * 0.42 - b.r * L * 0.16, o[1] + (v[1] - o[1]) * 0.6 - b.r * L * 0.1]));
		return <g><path d={path} fill="#f8d6c4" stroke={sh} strokeWidth={L * 0.0035} /><path d={parla} fill="#fff" opacity={0.35} /></g>;
	};
	chains.forEach((ch, i) => {
		const k = ch.reduce((t, q) => t + W(q.p)[2], 0) / 4;
		const back: V3 = [0, 0, -1];
		// boğum kırışıkları
		const kir = [1, 2].map((j) => {
			const s: V3 = [ch[j].r * 0.5, 0, 0];
			const o = add(ch[j].p, [0, 0, -ch[j].r]);
			const a = P(sub(o, s));
			const b = P(add(o, s));
			const m = P(add(o, [0, 0.012, 0]));
			return `M${a[0]} ${a[1]} Q${m[0]} ${m[1]} ${b[0]} ${b[1]}`;
		}).join(' ');
		const folded = at.def.fingers[i].curl[0] > 60;
		parts.push({
			k, d: caps(ch), line: sideLines(ch.map((q) => P(q.p)), ch.map((q) => q.r * L), true),
			nail: folded ? null : <g><path d={kir} fill="none" stroke={sh} strokeWidth={L * 0.006} strokeLinecap="round" opacity={0.55 * Math.max(0, 1 - Math.abs(at.def.fingers[i].curl[0]) / 45)} />{nail(ch[2], ch[3], back)}</g>,
		});
	});
	const tp = thc.slice(1);
	parts.push({k: tp.reduce((t, q) => t + W(q.p)[2], 0) / tp.length, d: caps(thc), line: sideLines(tp.map((q) => P(q.p)), tp.map((q) => q.r * L), true), nail: nail(thc[2], thc[3], [0.55, 0.1, -0.85])});
	parts.sort((a, b) => a.k - b.k);
	const all = [...parts.map((p) => p.d), palm, arm].join(' ');
	const id = nextId('bh');
	const pc = nextId('bp');
	const cuffY = at.y + L * 0.13;
	return (
		<g filter={glow ? `drop-shadow(0 0 ${L * 0.03}px ${glow})` : undefined}>
			<defs>
				<g id={id}><S d={all} fill={skin} sh={sh} off={[-0.028 * L, -0.034 * L]} blur={0.026 * L} /></g>
				<clipPath id={pc}><path d={palm} /><path d={arm} /></clipPath>
			</defs>
			<g opacity={1 - glassy}>
				{parts.map((p, i) => {
					const cid = nextId('bc');
					return (
						<g key={i}>
							<clipPath id={cid}><path d={p.d} /></clipPath>
							<use href={`#${id}`} clipPath={`url(#${cid})`} />
							<path d={p.line} fill="none" stroke={sh} strokeWidth={L * 0.007} strokeLinecap="round" opacity={0.7} />
							{p.nail}
						</g>
					);
				})}
				<use href={`#${id}`} clipPath={`url(#${pc})`} />
				<filter id={`${pc}f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={L * 0.0065} /></filter>
				<g filter={`url(#${pc}f)`}>
				{/* el sırtında kirişlerin hafif kabartısı */}
				{chains.map((ch, i) => {
					const a = P([ch[0].p[0], ch[0].p[1] - 0.05, -0.08]);
					const b = P([ch[0].p[0] * 0.5, 0.14, -0.08]);
					return <g key={i} strokeLinecap="round"><path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="#fff" strokeWidth={L * 0.012} opacity={0.13} /><path d={`M${a[0] + L * 0.013} ${a[1]} L${b[0] + L * 0.011} ${b[1]}`} stroke={sh} strokeWidth={L * 0.009} opacity={0.2} /></g>;
				})}
				{/* kök boğumları */}
				{chains.map((ch, i) => {
					const q = P([ch[0].p[0], ch[0].p[1] - 0.005, -0.075]);
					const big = at.def.fingers[i].curl[0] > 60;
					return <g key={i}><ellipse cx={q[0]} cy={q[1]} rx={L * (big ? 0.05 : 0.036)} ry={L * (big ? 0.034 : 0.022)} fill="#fff" opacity={big ? 0.16 : 0.2} /><path d={`M${q[0] - L * 0.026} ${q[1] + L * 0.02} q${L * 0.026} ${L * 0.012} ${L * 0.052} 0`} fill="none" stroke={sh} strokeWidth={L * 0.005} strokeLinecap="round" opacity={0.5} /></g>;
				})}
				</g>
			</g>
			<S d={hullPath([...circlePts([at.x - L * 0.1, cuffY + L * 0.05], L * 0.07, 16), ...circlePts([at.x + L * 0.1, cuffY + L * 0.05], L * 0.07, 16), [at.x - L * 0.25, cuffY + L * 0.9], [at.x + L * 0.25, cuffY + L * 0.9]])} fill={sleeve} sh={sleeveSh} off={[-L * 0.05, -L * 0.02]} blur={L * 0.03} />
			<path d={`M${at.x - L * 0.165} ${cuffY + L * 0.08} Q${at.x} ${cuffY + L * 0.15} ${at.x + L * 0.165} ${cuffY + L * 0.08}`} fill="none" stroke={sleeveSh} strokeWidth={L * 0.012} />
		</g>
	);
};

/** Kalın örgü halat: verilen noktalardan geçer */
export const Rope: React.FC<{d: string; w: number; color?: string; dark?: string}> = ({d, w, color = '#e6c48a', dark = '#94652f'}) => (
	<g fill="none" strokeLinecap="round" strokeLinejoin="round">
		<path d={d} stroke={dark} strokeWidth={w} />
		<path d={d} stroke={color} strokeWidth={w * 0.74} />
		<path d={d} stroke={dark} strokeWidth={w * 0.6} strokeDasharray={`${w * 0.16} ${w * 0.62}`} strokeLinecap="butt" opacity={0.6} />
	</g>
);

export const lerpDef = (a: HandDef, b: HandDef, t: number): HandDef => {
	const m = (x: number, y: number) => x + (y - x) * t;
	return {
		fingers: a.fingers.map((f, i) => ({curl: f.curl.map((v, j) => m(v, b.fingers[i].curl[j])), spread: m(f.spread, b.fingers[i].spread)})) as HandDef['fingers'],
		thumb: {opp: m(a.thumb.opp, b.thumb.opp), curl: [m(a.thumb.curl[0], b.thumb.curl[0]), m(a.thumb.curl[1], b.thumb.curl[1])], out: m(a.thumb.out ?? 0, b.thumb.out ?? 0)},
	};
};
/** Parmakları kaldırır: k = [başparmak, işaret, orta, yüzük, serçe], 0 yerde … 1 havada */
export const lift = (d: HandDef, k: [number, number, number, number, number]): HandDef => ({
	fingers: d.fingers.map((f, i) => ({curl: [f.curl[0] - 44 * k[i + 1], f.curl[1] - 8 * k[i + 1], f.curl[2] - 4 * k[i + 1]], spread: f.spread})) as HandDef['fingers'],
	thumb: {opp: d.thumb.opp - 0.95 * k[0], curl: [d.thumb.curl[0], d.thumb.curl[1]], out: (d.thumb.out ?? 0) - 0.22 * k[0]},
});

/** Elin masaya düşen gerçek gölgesi: her nokta yüksekliği kadar kayar; kalkan parmağın gölgesi parmaktan ayrılır. h: elin tamamının ek yüksekliği */
export const HandShadow: React.FC<{at: HandAt; h?: number}> = ({at, h = 0}) => {
	const g = handGeo(at);
	const e = (at.elev * Math.PI) / 180;
	const up: V3 = [0, -Math.cos(e), Math.sin(e)];
	const near: V3 = [0, Math.sin(e), Math.cos(e)];
	const ref = handGeo({...at, def: KILITLI});
	const zemin = dot(ref.W(ref.chains[0][3].p), up) - 0.05 * at.L;
	const Q = (p: V3): V2 => {
		const w = g.W(p);
		const y = Math.max(0, dot(w, up) - zemin) + h;
		const q = add(sub(w, scl(up, y - h)), add([y * 0.42, 0, 0], scl(near, y * 0.2)));
		return [q[0], q[1]];
	};
	const caps = (pts: Pt[]) => pts.slice(0, -1).map((a, j) => hullPath([...circlePts(Q(a.p), a.r * at.L, 12), ...circlePts(Q(pts[j + 1].p), pts[j + 1].r * at.L, 12)])).join(' ');
	const palm = hullPath(([[0.08, 0.0, 0], [-0.07, 0.0, 0], [0.15, 0.41, 0], [-0.135, 0.4, 0]] as V3[]).flatMap((p) => circlePts(Q(p), 0.055 * at.L, 12)));
	const b = Q([0, 0, 0]);
	const arm = hullPath([...circlePts(b, 0.13 * at.L, 14), ...circlePts([b[0], b[1] + at.L * 0.6], 0.2 * at.L, 14)]);
	return (
		<div style={{position: 'absolute', inset: 0, filter: `blur(${16 + h * 0.06}px)`, opacity: 0.5 - Math.min(0.25, h / 900)}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{overflow: 'visible'}}><path d={[...g.chains.map(caps), caps(thumbChain(at.def.thumb)), palm, arm].join(' ')} fill="#1c0b03" /></svg>
		</div>
	);
};

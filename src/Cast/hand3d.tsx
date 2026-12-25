// 3B el: avuç + beş parmak, eklem eklem. Karakterin kamerasıyla izdüşülür, parçalar derinliğe göre sıralanır.
// Böylece aynı el şekli el sırtından, avuç içinden, yandan ve kısalmış (perspektif) doğru görünür.
//
// El çerçevesi (karakter uzayında, birim vektörler):
//   X: başparmak tarafı · Y: parmakların uzandığı yön · N: avuç içinin baktığı yön.
// Yerel ölçüler el boyuna (L = body.handL ≈ bilekten orta parmak ucuna) göre; bilek (0,0,0).
//
// Yeni el şekli: SHAPES'e eklem açılarını (derece) yaz.
// Yeni tutulan eşya: HOLDS'a tutuş biçimini (el şekli + eşyanın parmaklara göre yeri) yaz.
import React from 'react';
import {CharacterSpec} from './characters';
import {add, circlePts, cross, dot, hullPath, mix, norm, scl, sub, sub2, V2, V3} from './geom';
import {GLASS, HandShape, HeldProp, PROP_ART} from './hands';
import {nextId, S} from './paint';

export type HandFrame = {o: V3; X: V3; Y: V3; N: V3};
export type Proj = {P: (p: V3) => V2; Z: (p: V3) => number; dv: (d: V3) => V3};

export type Finger = {curl: [number, number, number]; spread: number};
export type ShapeDef = {fingers: [Finger, Finger, Finger, Finger]; thumb: {opp: number; curl: [number, number]; out?: number}};

/** işaret, orta, yüzük, serçe: taban (x, y), boğum boyları, kalınlık */
export const BASE: {x: number; y: number; seg: [number, number, number]; r: number}[] = [
	{x: 0.14, y: 0.45, seg: [0.2, 0.125, 0.09], r: 0.056},
	{x: 0.047, y: 0.47, seg: [0.22, 0.14, 0.1], r: 0.058},
	{x: -0.047, y: 0.46, seg: [0.2, 0.13, 0.095], r: 0.054},
	{x: -0.135, y: 0.43, seg: [0.155, 0.1, 0.085], r: 0.047},
];
const fg = (a: number, b: number, c: number, spread: number): Finger => ({curl: [a, b, c], spread});

export const SHAPES: Record<HandShape, ShapeDef> = {
	relaxed: {fingers: [fg(12, 20, 10, 3), fg(16, 26, 12, 0), fg(20, 30, 14, -3), fg(24, 34, 16, -7)], thumb: {opp: 0.3, curl: [8, 14]}},
	open: {fingers: [fg(0, 4, 2, 8), fg(0, 3, 2, 2), fg(0, 4, 2, -5), fg(2, 5, 3, -13)], thumb: {opp: 0, curl: [0, 4], out: 0.3}},
	point: {fingers: [fg(0, 3, 0, 2), fg(85, 100, 50, 0), fg(88, 100, 50, -3), fg(90, 100, 50, -6)], thumb: {opp: 0.85, curl: [25, 20]}},
	fist: {fingers: [fg(85, 100, 55, 2), fg(88, 100, 55, 0), fg(90, 100, 55, -3), fg(92, 100, 55, -6)], thumb: {opp: 0.9, curl: [30, 20]}},
	phone: {fingers: [fg(14, 85, 40, 2), fg(14, 88, 40, 0), fg(16, 88, 40, -2), fg(20, 85, 40, -4)], thumb: {opp: 0.35, curl: [10, 8]}},
};

/**
 * Elde eşya tutuşları. Silindir biçimli eşya el çerçevesinde X (başparmak yönü) ekseninde durur;
 * wrap: bu eşyayı saran parmaklar (0 işaret … 3 serçe), sarmayanlar avuca kıvrılır.
 * r: sarılan yerin yarıçapı (L biriminde), at: eşya merkezinin yerel konumu (x: yükseklik, y: avuçtan uzaklık).
 */
type Hold = {r: number; wrap: number[]; thumb: ShapeDef['thumb']; at: [number, number]};
const HOLDS: Partial<Record<HeldProp, Hold>> = {
	// ince belli çay bardağı belinden: başparmak bir yanda, işaret + orta parmak beli sarar, yüzük ve serçe avuçta
	glass: {r: GLASS.waist + 0.012, wrap: [0, 1], thumb: {opp: 0.62, curl: [18, 14]}, at: [0.09, 0.5]},
};
/** silindiri saran parmağın eklem açıları: her boğum kendi boyu kadar yay çizer */
const wrapFinger = (i: number, r: number): Finger => {
	const b = BASE[i];
	const R = r + b.r;
	const a = (len: number) => Math.min(100, (len / R) * (180 / Math.PI) * 0.92);
	return fg(22 + a(b.seg[0]) * 0.5, a(b.seg[1]) + 10, a(b.seg[2]) + 6, [1, 0, -2, -4][i]);
};
const holdShape = (h: Hold): ShapeDef => ({
	fingers: [0, 1, 2, 3].map((i) => (h.wrap.includes(i) ? wrapFinger(i, h.r) : fg(80, 100, 60, [2, 0, -3, -6][i]))) as ShapeDef['fingers'],
	thumb: h.thumb,
});

/**
 * Parmak kenar çizgisi: kapsül zincirinin iki yanı (eklem halkaları çizilmez) ve istenirse yuvarlak uç.
 * Böylece parmaklar ayrı çubuklar değil, elin devamı gibi okunur.
 */
export const sideLines = (ps: V2[], rs: number[], tip: boolean): string => {
	const n = ps.length;
	const nrm = (i: number): V2 => {
		const a = ps[Math.max(0, i - 1)];
		const b = ps[Math.min(n - 1, i + 1)];
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const l = Math.hypot(dx, dy) || 1;
		return [-dy / l, dx / l];
	};
	// çok kısalmış (izleyiciye bakan) parçada yan çizgi anlamsız
	const span = Math.hypot(ps[n - 1][0] - ps[0][0], ps[n - 1][1] - ps[0][1]);
	if (span < rs[0] * 0.6) return '';
	const left = ps.map((p, i) => [p[0] + nrm(i)[0] * rs[i], p[1] + nrm(i)[1] * rs[i]]);
	const right = ps.map((p, i) => [p[0] - nrm(i)[0] * rs[i], p[1] - nrm(i)[1] * rs[i]]);
	const pl = (pts: number[][]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
	let d = pl(left) + ' ' + pl(right);
	if (tip) {
		const r = rs[n - 1];
		const a = left[n - 1];
		const b = right[n - 1];
		// uç: soldan sağa, ileri doğru yarım daire
		d += ` M${a[0].toFixed(1)} ${a[1].toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
	}
	return d;
};

type Item = {k: number; el?: React.ReactNode; skin?: string; line?: string};
export type Pt = {p: V3; r: number};

/** Parmak zinciri: eklem noktaları ve kalınlıklar (yerel) */
export const fingerChain = (i: number, f: Finger): Pt[] => {
	const b = BASE[i];
	const sp = (f.spread * Math.PI) / 180;
	const dir0: V3 = [Math.sin(sp), Math.cos(sp), 0];
	let p: V3 = [b.x, b.y, 0];
	const pts: Pt[] = [{p, r: b.r}];
	let phi = 0;
	b.seg.forEach((len, j) => {
		phi += (f.curl[j] * Math.PI) / 180;
		const d: V3 = [dir0[0] * Math.cos(phi), dir0[1] * Math.cos(phi), Math.sin(phi)];
		p = add(p, scl(d, len));
		pts.push({p, r: b.r * (1 - 0.07 * (j + 1)) * (j === 2 ? 0.94 : 1)});
	});
	return pts;
};
export const thumbChain = (t: ShapeDef['thumb']): Pt[] => {
	const o = t.opp;
	const out = t.out ?? 0;
	const d0 = norm([0.72 + out - 0.45 * o, 0.62 - 0.1 * out, 0.8 * o]);
	const bendRef: V3 = [-0.75, 0.15, 0.65];
	const bend = norm(sub(bendRef, scl(d0, dot(bendRef, d0))));
	let p: V3 = [0.1, 0.1, 0.02];
	const pts: Pt[] = [{p, r: 0.075}];
	const segs: [number, number, number][] = [
		[0.2, 0.068, 0],
		[0.15, 0.061, t.curl[0]],
		[0.12, 0.054, t.curl[1]],
	];
	let phi = 0;
	for (const [len, r, a] of segs) {
		phi += (a * Math.PI) / 180;
		const d = norm(add(scl(d0, Math.cos(phi)), scl(bend, Math.sin(phi))));
		p = add(p, scl(d, len));
		pts.push({p, r});
	}
	return pts;
};

/**
 * Eli çizer (derinliğe göre sıralanmış tek grup).
 * shape: el şekli; prop: elde eşya. propTilt: eşyanın dünyada eğimi (derece, saat yönü +).
 */
export const Hand3D: React.FC<{c: CharacterSpec; fr: HandFrame; pr: Proj; shape: HandShape; prop?: HeldProp; propTilt?: number}> = ({c, fr, pr, shape, prop, propTilt = 0}) => {
	const L = c.body.handL;
	const col = c.colors;
	const hold = prop ? HOLDS[prop] : undefined;
	const def = hold ? holdShape(hold) : SHAPES[shape];
	const W = (p: V3): V3 => add(fr.o, add(add(scl(fr.X, p[0] * L), scl(fr.Y, p[1] * L)), scl(fr.N, p[2] * L)));
	const items: Item[] = [];
	/** kapsüller dizisini tek parça (birleşik yol) olarak çizer */
	const part = (pts: Pt[], key: string, kBias = 0, tipCap = true) => {
		const d = pts
			.slice(0, -1)
			.map((a, j) => {
				const b = pts[j + 1];
				return hullPath([...circlePts(pr.P(W(a.p)), a.r * L, 14), ...circlePts(pr.P(W(b.p)), b.r * L, 14)]);
			})
			.join(' ');
		const k = pts.reduce((s, q) => s + pr.Z(W(q.p)), 0) / pts.length + kBias;
		items.push({k, skin: d, line: sideLines(pts.map((q) => pr.P(W(q.p))), pts.map((q) => q.r * L), tipCap)});
	};
	const towardViewer = (dLocal: V3) => pr.dv(sub(W(dLocal), fr.o))[2] / L;
	const backVis = towardViewer([0, 0, -1]); // el sırtı izleyiciye ne kadar dönük

	// ---------- avuç (başparmak kökünün kası dahil) ----------
	const th = thumbChain(def.thumb);
	const thenar = mix(th[0].p, th[1].p, 0.45);
	const palmPts: V3[] = [
		[0.13, 0.05, 0],
		[-0.11, 0.05, 0],
		[0.19, 0.43, 0],
		[0.06, 0.47, 0],
		[-0.05, 0.46, 0],
		[-0.16, 0.41, 0],
		thenar,
	];
	const pT = 0.035;
	const palm2D = palmPts.flatMap((p) => [...circlePts(pr.P(W([p[0], p[1], p[2] + pT])), 0.052 * L, 12), ...circlePts(pr.P(W([p[0], p[1], p[2] - pT])), 0.052 * L, 12)]);
	const palmC = W([0.01, 0.26, 0]);
	const palmK = pr.Z(palmC);
	const palmD = hullPath(palm2D);
	items.push({k: palmK, skin: palmD, line: palmD});
	if (backVis > 0.35) {
		// el sırtı: parmak kökü boğumları
		items.push({
			k: palmK + 0.01,
			el: (
				<g key="knuckles" opacity={0.5 * Math.min(1, (backVis - 0.35) * 3)}>
					{BASE.map((b, i) => {
						const q = pr.P(W([b.x, b.y - 0.01, -pT - 0.03]));
						return <ellipse key={i} cx={q[0]} cy={q[1]} rx={b.r * L * 0.62} ry={b.r * L * 0.45} fill="#ffffff" opacity={0.28} />;
					})}
				</g>
			),
		});
	} else if (backVis < -0.4) {
		// avuç içi: iki çizgi
		const l1 = [W([0.17, 0.33, pT + 0.05]), W([0.02, 0.29, pT + 0.05]), W([-0.15, 0.33, pT + 0.05])].map(pr.P);
		const l2 = [W([0.07, 0.1, pT + 0.05]), W([0.03, 0.22, pT + 0.05]), W([0.07, 0.38, pT + 0.05])].map(pr.P);
		items.push({
			k: palmK + 0.01,
			el: (
				<g key="lines" fill="none" stroke={col.skinSh} strokeWidth={1} opacity={0.75 * Math.min(1, (-backVis - 0.4) * 3)}>
					<path d={`M${l1[0][0]} ${l1[0][1]} Q${l1[1][0]} ${l1[1][1]} ${l1[2][0]} ${l1[2][1]}`} />
					<path d={`M${l2[0][0]} ${l2[0][1]} Q${l2[1][0]} ${l2[1][1]} ${l2[2][0]} ${l2[2][1]}`} />
				</g>
			),
		});
	}

	// ---------- parmaklar: kök boğumu ve uç (iki parça), tırnak ----------
	const chains = def.fingers.map((f, i) => fingerChain(i, f));
	chains.forEach((ch, i) => {
		part(ch.slice(0, 2), `f${i}a`, -0.012 * L, false);
		part(ch.slice(1), `f${i}b`);
		const tip = ch[3];
		const pre = ch[2];
		const d = norm(sub(tip.p, pre.p));
		// tırnak: uç boğumun sırt yüzü
		const side = norm(cross(d, [1, 0, 0]));
		const dorsal: V3 = dot(side, [0, 0, -1]) >= 0 ? side : scl(side, -1);
		const vis = towardViewer(dorsal);
		if (vis > 0.3) {
			const nc = pr.P(W(add(mix(pre.p, tip.p, 0.62), scl(dorsal, tip.r * 0.7))));
			const ax = sub2(pr.P(W(tip.p)), pr.P(W(pre.p)));
			const ang = (Math.atan2(ax[1], ax[0]) * 180) / Math.PI;
			const len = Math.hypot(ax[0], ax[1]);
			items.push({
				k: pr.Z(W(tip.p)) + 0.02,
				el: <ellipse key={`n${i}`} cx={nc[0]} cy={nc[1]} rx={Math.max(tip.r * L * 0.35, len * 0.28)} ry={tip.r * L * 0.5} transform={`rotate(${ang} ${nc[0]} ${nc[1]})`} fill="#ffffff" opacity={0.25 * Math.min(1, (vis - 0.3) * 3)} />,
			});
		}
	});

	// ---------- başparmak ----------
	part([{p: thenar, r: 0.072}, th[2]], 'ta', 0, false);
	part(th.slice(2), 'tb');

	// ---------- eşya ----------
	if (hold && prop) {
		// eşya dik: ekseni X (el çerçevesi upright kurulduğu için dünyada yukarı, propTilt kadar eğik)
		const cen = W([hold.at[0], hold.at[1], 0.05 + hold.r]);
		const c2 = pr.P(cen);
		items.push({k: pr.Z(cen), el: <g key="prop" transform={`translate(${c2[0]} ${c2[1]}) rotate(${propTilt})`}>{PROP_ART[prop](L)}</g>});
	} else if (prop) {
		// avuca bağlı eşyalar: demlik, poşet dik durur (sapından); ekmek, bıçak elle döner
		const upright = prop === 'teapot' || prop === 'bag';
		const anchor = W(upright ? [0.0, 0.5, 0.08] : [0.0, 0.0, 0.08]);
		const a2 = pr.P(anchor);
		const yv = sub2(pr.P(add(anchor, scl(fr.Y, 10))), a2);
		const handAng = (Math.atan2(yv[1], yv[0]) * 180) / Math.PI - 90;
		items.push({k: pr.Z(anchor) + (upright ? -1 : 1), el: <g key="prop" transform={`translate(${a2[0]} ${a2[1]}) rotate(${upright ? propTilt : handAng})`}>{PROP_ART[prop](L)}</g>});
	}
	if (shape === 'phone' && !prop) {
		// telefon avuçta, uzun kenarı başparmak yönünde; ekranı avucun baktığı yöne
		const cen = W([0.0, 0.42, 0.06]);
		const c2 = pr.P(cen);
		const xv = sub2(pr.P(add(cen, scl(fr.X, 10))), c2);
		const ang = (Math.atan2(xv[1], xv[0]) * 180) / Math.PI + 90;
		const sq = Math.max(0.15, Math.abs(pr.dv(fr.N)[2])); // yandan görünürken incelir
		items.push({
			k: pr.Z(cen),
			el: (
				<g key="phone" transform={`translate(${c2[0]} ${c2[1]}) rotate(${ang}) scale(${sq} 1)`}>
					{PROP_ART.phone(L, backVis > 0)}
				</g>
			),
		});
	}

	items.sort((a, b) => a.k - b.k);
	// El tek parça: bütün deri parçalarının birleşimi tek ışıkla gölgelenir (shade).
	// Her parça derinlik sırasıyla bu ortak dokuyu kendi sınırında gösterir; arkadaki parçaların kenarlarını örter,
	// kendi kenarı ince bir çizgi olarak kalır (parmak araları, boğumlar).
	const skinD = items.filter((it) => it.skin).map((it) => it.skin).join(' ');
	const shadeId = nextId('hs');
	const lw = L * 0.011;
	return (
		<g>
			<defs>
				<g id={shadeId}>
					<S d={skinD} fill={col.skin} sh={col.skinSh} off={[-0.05 * L, -0.05 * L]} blur={0.045 * L} />
				</g>
			</defs>
			{items.map((it, i) => {
				if (!it.skin) return <React.Fragment key={i}>{it.el}</React.Fragment>;
				const cid = nextId('hc');
				return (
					<g key={i}>
						<clipPath id={cid}>
							<path d={it.skin} />
						</clipPath>
						<use href={`#${shadeId}`} clipPath={`url(#${cid})`} />
						{it.line ? <path d={it.line} fill="none" stroke={col.skinSh} strokeWidth={lw} strokeLinecap="round" opacity={0.5} /> : null}
					</g>
				);
			})}
		</g>
	);
};

/**
 * El çerçevesini kurar.
 * fingers: parmak yönü, palm: avuç normali isteği (parmaklara dik bileşeni alınır), s: -1 sağ el, +1 sol el.
 * upright: eşya dik tutulacaksa (çay bardağı): başparmak yukarı (tilt kadar eğik), parmaklar ona dik sarılır.
 */
export const handFrame = (o: V3, fingers: V3, palm: V3, s: number, upright?: {tilt: number}): HandFrame => {
	const Y0 = norm(fingers);
	if (upright) {
		const t = (upright.tilt * Math.PI) / 180;
		const X: V3 = [Math.sin(t), -Math.cos(t), 0]; // başparmak yukarı
		let y = sub(Y0, scl(X, dot(Y0, X)));
		if (Math.hypot(...y) < 0.2) y = sub([0, 0, -1], scl(X, dot([0, 0, -1], X)));
		const Y = norm(y);
		const N = norm(scl(cross(Y, X), -s));
		return {o, X, Y, N};
	}
	let N = sub(palm, scl(Y0, dot(palm, Y0)));
	if (Math.hypot(...N) < 0.2) {
		const alt: V3 = [0, 0, 1];
		N = sub(alt, scl(Y0, dot(alt, Y0)));
	}
	N = norm(N);
	const X = norm(scl(cross(N, Y0), -s));
	return {o, X, Y: Y0, N};
};

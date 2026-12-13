// Karakter rig'i için küçük 3B/2B geometri araçları.
// Koordinatlar: x sağ, y aşağı, z izleyiciye doğru. Ortografik izdüşüm.

export type V2 = [number, number];
export type V3 = [number, number, number];
export type M3 = number[];

const DEG = Math.PI / 180;

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scl = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
	const l = len(a) || 1;
	return [a[0] / l, a[1] / l, a[2] / l];
};
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];

export const rotX = (deg: number): M3 => {
	const c = Math.cos(deg * DEG);
	const s = Math.sin(deg * DEG);
	return [1, 0, 0, 0, c, -s, 0, s, c];
};
export const rotY = (deg: number): M3 => {
	const c = Math.cos(deg * DEG);
	const s = Math.sin(deg * DEG);
	return [c, 0, s, 0, 1, 0, -s, 0, c];
};
export const rotZ = (deg: number): M3 => {
	const c = Math.cos(deg * DEG);
	const s = Math.sin(deg * DEG);
	return [c, -s, 0, s, c, 0, 0, 0, 1];
};
export const mm = (A: M3, B: M3): M3 => {
	const r = [0, 0, 0, 0, 0, 0, 0, 0, 0];
	for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += A[i * 3 + k] * B[k * 3 + j];
	return r;
};
export const mv = (A: M3, v: V3): V3 => [
	A[0] * v[0] + A[1] * v[1] + A[2] * v[2],
	A[3] * v[0] + A[4] * v[1] + A[5] * v[2],
	A[6] * v[0] + A[7] * v[1] + A[8] * v[2],
];

export const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};

/** İki kemikli IK: a kökü, t hedefi, pole dirseğin/dizin bakacağı yön. */
export const ik = (a: V3, t: V3, l1: number, l2: number, pole: V3) => {
	const d = sub(t, a);
	const dir = norm(d);
	let dist = len(d);
	dist = Math.min(dist, (l1 + l2) * 0.9995);
	dist = Math.max(dist, Math.abs(l1 - l2) + 0.01);
	const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
	const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
	let pp = sub(pole, scl(dir, dot(pole, dir)));
	if (len(pp) < 1e-4) pp = Math.abs(dir[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
	pp = norm(pp);
	return {mid: add(add(a, scl(dir, x)), scl(pp, h)), end: add(a, scl(dir, dist))};
};

/** Andrew monotone chain dışbükey zarf (tutarlı yönelim: birleşimler nonzero ile çalışır). */
export const hull = (pts: V2[]): V2[] => {
	const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	if (p.length < 3) return p;
	const cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
	const lo: V2[] = [];
	for (const q of p) {
		while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
		lo.push(q);
	}
	const up: V2[] = [];
	for (let i = p.length - 1; i >= 0; i--) {
		const q = p[i];
		while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
		up.push(q);
	}
	up.pop();
	lo.pop();
	return lo.concat(up);
};

const r1 = (x: number) => Math.round(x * 10) / 10;

/** Kapalı, yumuşatılmış yol (kardinal eğri; tutamaklar komşu kenarla sınırlı, taşma yapmaz). */
export const smoothClosed = (pts: V2[], k = 0.36): string => {
	const p: V2[] = [];
	for (const q of pts) {
		const last = p[p.length - 1];
		if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > 0.8) p.push(q);
	}
	while (p.length > 2 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.8) p.pop();
	const n = p.length;
	if (n < 3) return '';
	const nrm = (v: V2): V2 => {
		const l = Math.hypot(v[0], v[1]) || 1;
		return [v[0] / l, v[1] / l];
	};
	let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
	for (let i = 0; i < n; i++) {
		const p0 = p[(i - 1 + n) % n];
		const p1 = p[i];
		const p2 = p[(i + 1) % n];
		const p3 = p[(i + 2) % n];
		const seg0 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
		// uzun düz kenarlarda tutamakları sınırla: köşeler şişmesin
		const seg = Math.min(seg0, 16 / k);
		const t1 = nrm(sub2(p2, p0));
		const t2 = nrm(sub2(p3, p1));
		d += ` C${r1(p1[0] + t1[0] * seg * k)} ${r1(p1[1] + t1[1] * seg * k)} ${r1(p2[0] - t2[0] * seg * k)} ${r1(p2[1] - t2[1] * seg * k)} ${r1(p2[0])} ${r1(p2[1])}`;
	}
	return d + 'Z';
};

export const hullPath = (pts: V2[]) => smoothClosed(hull(pts));

export const circlePts = (c: V2, r: number, n = 18): V2[] =>
	Array.from({length: n}, (_, i) => {
		const a = (i / n) * Math.PI * 2;
		return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r] as V2;
	});

/** Elipsoit yüzeyinden örnek noktalar (yerel). keep ile düzlem kesimleri uygulanır. */
export const ellipsoidPts = (c: V3, r: V3, rot?: M3, keep?: (p: V3) => boolean, nu = 22, nv = 14): V3[] => {
	const out: V3[] = [];
	for (let j = 0; j <= nv; j++) {
		const ph = (j / nv) * Math.PI;
		for (let i = 0; i < nu; i++) {
			const th = (i / nu) * Math.PI * 2;
			let d: V3 = [Math.sin(ph) * Math.cos(th) * r[0], -Math.cos(ph) * r[1], Math.sin(ph) * Math.sin(th) * r[2]];
			if (rot) d = mv(rot, d);
			const p = add(c, d);
			if (!keep || keep(p)) out.push(p);
		}
	}
	return out;
};

/** SVG yolunun (M L H V Q C Z, mutlak/göreli) noktalarını fn ile dönüştürür. */
export const warpPath = (d: string, fn: (x: number, y: number) => V2): string => {
	const tok = d.match(/[MLHVQCZmlhvqcz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
	let i = 0;
	let cmd = '';
	let x = 0;
	let y = 0;
	let sx = 0;
	let sy = 0;
	let out = '';
	const isCmd = (t: string) => /^[A-Za-z]$/.test(t);
	const num = () => parseFloat(tok[i++]);
	const P = (px: number, py: number) => {
		const q = fn(px, py);
		return `${r1(q[0])} ${r1(q[1])}`;
	};
	while (i < tok.length) {
		if (isCmd(tok[i])) cmd = tok[i++];
		const rel = cmd !== cmd.toUpperCase();
		const C = cmd.toUpperCase();
		if (C === 'Z') {
			out += 'Z';
			x = sx;
			y = sy;
			if (i < tok.length && !isCmd(tok[i])) i++;
			continue;
		}
		if (C === 'M' || C === 'L') {
			let nx = num();
			let ny = num();
			if (rel) {
				nx += x;
				ny += y;
			}
			x = nx;
			y = ny;
			if (C === 'M') {
				sx = x;
				sy = y;
				out += `M${P(x, y)}`;
				cmd = rel ? 'l' : 'L';
			} else out += `L${P(x, y)}`;
		} else if (C === 'H') {
			x = rel ? x + num() : num();
			out += `L${P(x, y)}`;
		} else if (C === 'V') {
			y = rel ? y + num() : num();
			out += `L${P(x, y)}`;
		} else if (C === 'Q') {
			let a = num();
			let b = num();
			let nx = num();
			let ny = num();
			if (rel) {
				a += x;
				b += y;
				nx += x;
				ny += y;
			}
			out += `Q${P(a, b)} ${P(nx, ny)}`;
			x = nx;
			y = ny;
		} else if (C === 'C') {
			const v = [num(), num(), num(), num(), num(), num()];
			if (rel) for (let k = 0; k < 6; k++) v[k] += k % 2 ? y : x;
			out += `C${P(v[0], v[1])} ${P(v[2], v[3])} ${P(v[4], v[5])}`;
			x = v[4];
			y = v[5];
		} else i++;
	}
	return out;
};

// Basit perspektif sahne: dünya koordinatı metre (x sağ, y yukarı, z ileri), kamera iğne deliği.
// Duvarlar, mobilya kutuları ve karakter yerleşimi aynı kameradan izdüşürülür; böylece oran ve perspektif tutarlı kalır.
import React from 'react';
import {V3} from '../Cast/geom';

export type Cam = {x: number; y: number; z: number; yaw: number; f: number; cx: number; cy: number};
const D = Math.PI / 180;
const NEAR = 0.08;

/** Dünya → kamera uzayı (kamera +z'ye bakar; yaw derece, +x'e doğru dönüş) */
export const toCam = (c: Cam, p: V3): V3 => {
	const dx = p[0] - c.x;
	const dy = p[1] - c.y;
	const dz = p[2] - c.z;
	const s = Math.sin(c.yaw * D);
	const co = Math.cos(c.yaw * D);
	return [dx * co - dz * s, dy, dx * s + dz * co];
};
export const projC = (c: Cam, q: V3): [number, number] => [c.cx + (c.f * q[0]) / q[2], c.cy - (c.f * q[1]) / q[2]];
export const proj = (c: Cam, p: V3): [number, number] => projC(c, toCam(c, p));
/** Kameraya uzaklık (derinlik) */
export const depth = (c: Cam, p: V3) => toCam(c, p)[2];
/** Bu derinlikte 1 metre kaç piksel */
export const pxPerM = (c: Cam, p: V3) => c.f / depth(c, p);

/** Yakın düzleme göre kırpılmış çokgen yolu (kamera arkasında kalan kısım atılır) */
export const polyPath = (c: Cam, pts: V3[]): string | null => {
	const q = pts.map((p) => toCam(c, p));
	const out: V3[] = [];
	for (let i = 0; i < q.length; i++) {
		const a = q[i];
		const b = q[(i + 1) % q.length];
		const ina = a[2] > NEAR;
		const inb = b[2] > NEAR;
		if (ina) out.push(a);
		if (ina !== inb) {
			const t = (NEAR - a[2]) / (b[2] - a[2]);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
		}
	}
	if (out.length < 3) return null;
	return 'M' + out.map((p) => projC(c, p).map((v) => v.toFixed(1)).join(' ')).join(' L') + ' Z';
};

// ---------- renk ----------
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const shade = (h: string, k: number) =>
	'#' +
	hex(h)
		.map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, '0'))
		.join('');

// ---------- kutular ----------
export type Face = {pts: V3[]; fill: string; n: V3; c: V3; stroke?: string; opacity?: number};
const LIGHT: V3 = (() => {
	const l: V3 = [0.45, 0.75, -0.48];
	const m = Math.hypot(...l);
	return l.map((v) => v / m) as V3;
})();
const lambert = (n: V3) => 0.62 + 0.42 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);

/**
 * Kutu: tabanın ortası (x, y, z), genişlik w (yerel x), yükseklik h, derinlik d (yerel z), yaw (derece) çevresinde.
 * Yüzler ışığa göre gölgelenir; arka yüzler kameradan bakınca elenir.
 */
export const box = (o: {x: number; y: number; z: number; w: number; h: number; d: number; yaw?: number; color: string; top?: string}): Face[] => {
	const s = Math.sin((o.yaw ?? 0) * D);
	const co = Math.cos((o.yaw ?? 0) * D);
	const P = (lx: number, ly: number, lz: number): V3 => [o.x + lx * co + lz * s, o.y + ly, o.z - lx * s + lz * co];
	const R = (lx: number, ly: number, lz: number): V3 => [lx * co + lz * s, ly, -lx * s + lz * co];
	const w = o.w / 2;
	const d = o.d / 2;
	const h = o.h;
	const f = (pts: V3[], n: V3, top = false): Face => {
		const c: V3 = [0, 1, 2].map((i) => pts.reduce((a, p) => a + p[i], 0) / pts.length) as V3;
		return {pts, n, c, fill: shade(top && o.top ? o.top : o.color, lambert(n))};
	};
	return [
		f([P(-w, h, -d), P(w, h, -d), P(w, h, d), P(-w, h, d)], R(0, 1, 0), true),
		f([P(-w, 0, -d), P(-w, 0, d), P(w, 0, d), P(w, 0, -d)], R(0, -1, 0)),
		f([P(-w, 0, -d), P(w, 0, -d), P(w, h, -d), P(-w, h, -d)], R(0, 0, -1)),
		f([P(-w, 0, d), P(-w, h, d), P(w, h, d), P(w, 0, d)], R(0, 0, 1)),
		f([P(-w, 0, -d), P(-w, h, -d), P(-w, h, d), P(-w, 0, d)], R(-1, 0, 0)),
		f([P(w, 0, -d), P(w, 0, d), P(w, h, d), P(w, h, -d)], R(1, 0, 0)),
	];
};

/** Görünen yüzleri uzaktan yakına sıralayıp çizer */
export const Faces: React.FC<{cam: Cam; faces: Face[]; edge?: number}> = ({cam, faces, edge = 1.5}) => {
	const vis = faces
		.filter((fc) => {
			const v: V3 = [cam.x - fc.c[0], cam.y - fc.c[1], cam.z - fc.c[2]];
			return v[0] * fc.n[0] + v[1] * fc.n[1] + v[2] * fc.n[2] > 0;
		})
		.map((fc) => ({fc, z: Math.hypot(fc.c[0] - cam.x, fc.c[1] - cam.y, fc.c[2] - cam.z), d: polyPath(cam, fc.pts)}))
		.filter((x) => x.d)
		.sort((a, b) => b.z - a.z);
	return (
		<>
			{vis.map(({fc, d}, i) => (
				<path key={i} d={d!} fill={fc.fill} stroke={fc.stroke ?? fc.fill} strokeWidth={edge} strokeLinejoin="round" opacity={fc.opacity} />
			))}
		</>
	);
};

/** Düz çokgen (duvar, halı, tablo…) */
export const Poly: React.FC<{cam: Cam; pts: V3[]; fill: string; opacity?: number; stroke?: string; sw?: number}> = ({cam, pts, fill, opacity, stroke, sw}) => {
	const d = polyPath(cam, pts);
	return d ? <path d={d} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /> : null;
};
/** Çizgi */
export const Seg: React.FC<{cam: Cam; a: V3; b: V3; stroke: string; sw: number; opacity?: number}> = ({cam, a, b, stroke, sw, opacity}) => {
	const qa = toCam(cam, a);
	const qb = toCam(cam, b);
	if (qa[2] < NEAR || qb[2] < NEAR) return null;
	const [x1, y1] = projC(cam, qa);
	const [x2, y2] = projC(cam, qb);
	return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={sw * (cam.f / ((qa[2] + qb[2]) / 2)) * 0.01} opacity={opacity} strokeLinecap="round" />;
};

// ---------- karakter yerleşimi ----------
/** Yatay vektörün açısı: 0 = geniş plan kamerasına (−z) doğru, + = sağa (+x) */
export const heading = (vx: number, vz: number) => Math.atan2(vx, -vz) / D;
/**
 * Karakteri dünyaya yerleştirir: zemindeki nokta (x, z), boy (metre), karakter birimiyle boy (H).
 * face: dünyadaki bakış yönü (heading). Döner: Actor için x, y, s, view ve kameranın yükseklik açısı (cam).
 */
export const place = (c: Cam, o: {x: number; z: number; H: number; m: number; face: number; mid?: number}) => {
	const [X, Yf] = proj(c, [o.x, 0, o.z]);
	const s = (pxPerM(c, [o.x, 0, o.z]) * o.m) / o.H;
	const toCamH = heading(c.x - o.x, c.z - o.z);
	let view = o.face - toCamH;
	view = ((((view + 180) % 360) + 360) % 360) - 180;
	const dist = Math.hypot(c.x - o.x, c.z - o.z);
	const cam = Math.atan2(c.y - (o.mid ?? o.m * 0.55), dist) / D;
	return {x: X, y: Yf - o.H * s, s, view, cam};
};

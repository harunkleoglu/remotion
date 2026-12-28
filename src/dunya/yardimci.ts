import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export type V3 = [number, number, number];

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** Tohumlu rastgele: her karede ve her render sürecinde aynı sonucu verir. */
export const rastgele = (seed: number) => () => {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const DOKULAR = [
	'asfalt_c', 'asfalt_n', 'siva_c', 'siva_n', 'tugla_c', 'tugla_n', 'kaldirim_c', 'kaldirim_n',
	'damla_n', 'gurultu', 'kumas_n', 'ahsap_c', 'ahsap_n', 'taksi', 'plaka', 'tabela',
	'kagit_c', 'kagit_n', 'hali_c', 'gazete', 'kadran', 'no307',
	'yuz_c', 'yuz_n', 'yuz_gurultu', 'kulak_c', 'goz',
] as const;
export type Dokular = Record<(typeof DOKULAR)[number], THREE.Texture>;

/** (u,v) -> nokta fonksiyonundan yüzey. UV birimi 0..1 */
export const yuzey = (nu: number, nv: number, fn: (u: number, v: number) => V3) => {
	const p: number[] = [], uv: number[] = [], idx: number[] = [];
	for (let j = 0; j <= nv; j++)
		for (let i = 0; i <= nu; i++) {
			p.push(...fn(i / nu, j / nv));
			uv.push(i / nu, j / nv);
		}
	for (let j = 0; j < nv; j++)
		for (let i = 0; i < nu; i++) {
			const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
			idx.push(a, b, d, a, d, c);
		}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.computeVertexNormals();
	// kapalı yüzeylerde dikiş çizgisini yok et
	const P = g.attributes.position, n = g.attributes.normal;
	for (let j = 0; j <= nv; j++) {
		const a = j * (nu + 1), b = a + nu;
		if (Math.hypot(P.getX(a) - P.getX(b), P.getY(a) - P.getY(b), P.getZ(a) - P.getZ(b)) > 1e-5) continue;
		const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
		n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
	}
	// kutup noktaları (tek noktaya çöken satır) ve sıfır normaller NaN üretmesin
	for (let j = 0; j <= nv; j++) {
		const a = j * (nu + 1);
		if (Math.hypot(P.getX(a) - P.getX(a + 1), P.getY(a) - P.getY(a + 1), P.getZ(a) - P.getZ(a + 1)) > 1e-6) continue;
		const v = new THREE.Vector3();
		for (let i = 0; i <= nu; i++) v.add(new THREE.Vector3(n.getX(a + i), n.getY(a + i), n.getZ(a + i)));
		if (v.length() < 1e-4) v.set(0, 1, 0);
		v.normalize();
		for (let i = 0; i <= nu; i++) n.setXYZ(a + i, v.x, v.y, v.z);
	}
	return g;
};

/** Baskın normale göre metre ölçekli UV */
export const kutuUV = (src: THREE.BufferGeometry, metre: number) => {
	const g = src.index ? src.toNonIndexed() : src;
	const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
	for (let i = 0; i < p.count; i += 3) {
		let x = 0, y = 0, z = 0;
		for (let k = 0; k < 3; k++) { x += n.getX(i + k); y += n.getY(i + k); z += n.getZ(i + k); }
		x = Math.abs(x); y = Math.abs(y); z = Math.abs(z);
		for (let k = i; k < i + 3; k++) {
			const P = [p.getX(k), p.getY(k), p.getZ(k)];
			const [a, b] = y > x && y > z ? [P[0], P[2]] : x > z ? [P[2], P[1]] : [P[0], P[1]];
			uv[k * 2] = a / metre;
			uv[k * 2 + 1] = b / metre;
		}
	}
	g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
	return g;
};

/** Geometrileri malzemeye göre toplayıp tek mesh hâline getirir (az draw call). */
export class Yigin {
	private m = new Map<THREE.Material, THREE.BufferGeometry[]>();
	constructor(private uvMetre = 0) {}
	ekle(mat: THREE.Material, g: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]) {
		let h = g.index ? g.toNonIndexed() : g.clone();
		h.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)).setPosition(...pos));
		if (this.uvMetre) h = kutuUV(h, this.uvMetre);
		for (const k of Object.keys(h.attributes)) if (!['position', 'normal', 'uv'].includes(k)) h.deleteAttribute(k);
		if (!this.m.has(mat)) this.m.set(mat, []);
		this.m.get(mat)!.push(h);
		return this;
	}
	kutu(mat: THREE.Material, boyut: V3, pos: V3, rot?: V3) {
		return this.ekle(mat, new THREE.BoxGeometry(...boyut), pos, rot);
	}
	/** İki nokta arası silindir */
	cubuk(mat: THREE.Material, a: V3, b: V3, r0: number, r1 = r0, seg = 8) {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
		const g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1);
		g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
		const c = A.add(B).multiplyScalar(0.5);
		return this.ekle(mat, g, [c.x, c.y, c.z]);
	}
	bitir(golge = true) {
		const grup = new THREE.Group();
		for (const [mat, gs] of this.m) {
			const me = new THREE.Mesh(mergeGeometries(gs), mat);
			me.castShadow = golge && !mat.transparent;
			me.receiveShadow = golge;
			grup.add(me);
		}
		return grup;
	}
}

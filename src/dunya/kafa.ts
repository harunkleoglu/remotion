import * as THREE from 'three';
import veri from './keller.json';
import {Dokular, V3} from './yardimci';

/* Keller'in başı. Geometri tools/yuz_uret.py çıktısıdır; yüz −Z'ye bakar, göz hizası y=0.02. Birim metre. */
const K = 0.00036, nokta = (x: number, y: number, z: number): V3 => [-x * K, (323 - y) * K + 0.02, (z - 195) * K];

const izgara = (nu: number, nv: number, p: (i: number, j: number) => V3, uv: (i: number, j: number) => [number, number], ters = false) => {
	const P: number[] = [], U: number[] = [], I: number[] = [];
	for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...p(i, j)); U.push(...uv(i, j)); }
	for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
		const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
		if (ters) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
	g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
	g.setIndex(I);
	g.computeVertexNormals();
	return g;
};

/** `golgede`: yüz şapkanın gölgesinde kalır, seçilmez */
export const kafaYap = (T: Dokular, golgede = false) => {
	const kok = new THREE.Group(), golge = (m: THREE.Mesh) => { m.castShadow = m.receiveShadow = true; kok.add(m); return m; };
	const {nu, nv, e0, e1, cy, cz, r} = veri;
	const ten = new THREE.MeshPhysicalMaterial({map: T.yuz_c, normalMap: T.yuz_n, normalScale: new THREE.Vector2(0.75, 0.75), roughnessMap: T.yuz_gurultu, roughness: 1, sheen: 0.25, sheenRoughness: 0.5, sheenColor: 0x6b2a1c});
	ten.onBeforeCompile = (s) => { // göz açıklığı
		s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `float acik = texture2D(roughnessMap, vRoughnessMapUv).r;
	if (acik < 0.5) discard;
	#include <map_fragment>
	diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(0.5, 0.95, acik));`);
	};
	const g = izgara(nu, nv, (i, j) => {
		const q = (2 * i) / nu - 1, a = Math.PI * (0.45 * q + 0.55 * q ** 3), e = e0 + ((e1 - e0) * j) / nv, R = r[j * (nu + 1) + i] / 10;
		return nokta(Math.sin(a) * Math.cos(e) * R, cy - Math.sin(e) * R, cz - Math.cos(a) * Math.cos(e) * R);
	}, (i, j) => [i / nu, j / nv]);
	const n = g.attributes.normal; // arkadaki dikiş
	for (let j = 0; j <= nv; j++) {
		const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
		n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
	}
	golge(new THREE.Mesh(g, ten));

	const kulakM = new THREE.MeshPhysicalMaterial({map: T.kulak_c, roughness: 0.55, side: THREE.DoubleSide, sheen: 0.25, sheenColor: 0x6b2a1c});
	const {na, nr, p: kp, uv: ku} = veri.kulak;
	for (const s of [-1, 1]) golge(new THREE.Mesh(izgara(na, nr, (i, j) => {
		const o = (j * (na + 1) + i) * 3;
		return nokta(s * (188 + kp[o] / 10), kp[o + 1] / 10, kp[o + 2] / 10);
	}, (i, j) => { const o = (j * (na + 1) + i) * 2; return [ku[o], ku[o + 1]]; }, s > 0), kulakM));

	const boyun = golge(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.16, 40, 1, true).scale(1, 1, 1.05), new THREE.MeshStandardMaterial({color: 0xa27660, roughness: 0.6})));
	boyun.rotation.x = 0.12;

	// gözler: iris dokusu küre üzerinde açıya göre; kapaklar göz küresinin üstünde döner
	const RG = 0.0142;
	const kure = new THREE.SphereGeometry(RG, 48, 32), kp2 = kure.attributes.position, kuv = kure.attributes.uv;
	for (let i = 0; i < kp2.count; i++) {
		const x = kp2.getX(i), y = kp2.getY(i), z = kp2.getZ(i), a = Math.acos(THREE.MathUtils.clamp(-z / RG, -1, 1)) / (Math.PI / 2) / 1.0, h = Math.hypot(x, y) || 1;
		const q = Math.min(a, 0.99) * Math.sin(Math.min(1, a) * Math.PI / 2) ** 0; // eşit açılı izdüşüm
		kuv.setXY(i, 0.5 - (x / h) * q * 0.5, 0.5 + (y / h) * q * 0.5);
	}
	const gozM = new THREE.MeshPhysicalMaterial({map: T.goz, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.03});
	const kapakM = new THREE.MeshStandardMaterial({color: 0xb9826a, roughness: 0.5, side: THREE.DoubleSide});
	const kirpikM = new THREE.MeshStandardMaterial({color: 0x120c09, roughness: 0.8, side: THREE.DoubleSide});
	const golgeG = new THREE.SphereGeometry(RG * 1.012, 32, 24), renk: number[] = [];
	for (let i = 0; i < golgeG.attributes.position.count; i++) { // üst kapağın göz üstündeki yumuşak gölgesi
		const y = golgeG.attributes.position.getY(i) / RG, x = Math.abs(golgeG.attributes.position.getX(i)) / RG;
		renk.push(0.05, 0.02, 0.015, THREE.MathUtils.clamp(0.62 * THREE.MathUtils.smoothstep(y, 0.05, 0.38) + 0.45 * THREE.MathUtils.smoothstep(x, 0.5, 0.95) + 0.3 * THREE.MathUtils.smoothstep(-y, 0.2, 0.42), 0, 0.92));
	}
	golgeG.setAttribute('color', new THREE.Float32BufferAttribute(renk, 4));
	const golgeM = new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false});
	const gozler = veri.goz.map(([x, y, z]) => {
		const o = new THREE.Group(), top = new THREE.Mesh(kure, gozM), kapak = new THREE.Group();
		o.position.set(...nokta(x, y, z + 3));
		o.position.z += RG;
		top.receiveShadow = true;
		const k = new THREE.Mesh(new THREE.SphereGeometry(RG * 1.035, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), kapakM);
		const t = new THREE.Mesh(new THREE.TorusGeometry(RG * 1.04, 0.00045, 6, 48).rotateX(Math.PI / 2), kirpikM);
		k.receiveShadow = true;
		kapak.add(k, t);
		o.add(top, new THREE.Mesh(golgeG, golgeM), kapak);
		kok.add(o);
		return {top, kapak};
	});
	if (golgede) kok.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined; if (m?.color) { m.color.multiplyScalar(0.045); m.envMapIntensity = 0.1; if (m.clearcoat) m.clearcoat = 0; if (m.sheen) m.sheen = 0; } });
	return {
		kok,
		boyun, // başla dönmez, gövdeye bağlanır
		/** yatay/dikey bakış (radyan; + sağa, + yukarı), kirp 0 açık … 1 kapalı */
		goz(yatay: number, dikey: number, kirp: number) {
			const kap = Math.max(kirp, Math.max(0, -dikey) * 0.8);
			for (const {top, kapak} of gozler) {
				top.rotation.set(dikey, -yatay, 0, 'YXZ');
				kapak.rotation.x = THREE.MathUtils.lerp(0.4, -0.25, kap); // yarım küre öne doğru iner
			}
		},
	};
};

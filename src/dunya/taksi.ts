import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {clamp, Dokular, lerp, ss, V3, yuzey, Yigin} from './yardimci';

/*
 * 80'lerden kalma köşeli bir sedan. Yerel eksen: ön = -Z, sağ = +X, zemin y=0.
 * Gövde; yan kesit fonksiyonundan türetilen panellerden oluşur, sağ arka kapı ayrı gruptur.
 */
const ON = -1.28, ARKA = 1.2, TEKER = 0.3, KEMER = 0.365, UC = 2.1;

const kemerHizasi = (z: number) =>
	z < -0.75 ? lerp(0.79, 0.9, ss(-2.3, -0.75, z)) : z < 1.3 ? lerp(0.9, 0.92, (z + 0.75) / 2.05) : lerp(0.92, 0.89, (z - 1.3) / 0.8);
const yariEn = (z: number) => {
	let w = 0.81 - 0.035 * clamp((-z - 0.8) / 1.3) ** 2 - 0.03 * clamp((z - 1) / 1.1) ** 2;
	const e = UC - Math.abs(z);
	if (e < 0.1) w -= 0.1 - Math.sqrt(Math.max(0, 0.01 - (0.1 - e) ** 2));
	return w;
};
const yanX = (z: number, y: number) => {
	const k = kemerHizasi(z), t = clamp((y - 0.2) / (k - 0.2)), d = k - y;
	let x = yariEn(z) - 0.06 * (1 - t) ** 3 - 0.03 * ss(0.72, 1, t) + 0.01 * ss(0.69, 0.7, y) - 0.008 * ss(0.4, 0.38, y);
	if (d < 0.035) x -= 0.035 - Math.sqrt(Math.max(0, 0.035 ** 2 - (0.035 - d) ** 2));
	return x;
};
const altSinir = (z: number) => {
	let y = 0.21;
	for (const a of [ON, ARKA]) {
		const d = Math.abs(z - a);
		if (d < KEMER) y = Math.max(y, TEKER + Math.sqrt(KEMER * KEMER - d * d));
	}
	return y;
};
const yanPanel = (z0: number, z1: number, s: number) =>
	yuzey(Math.ceil((z1 - z0) / 0.018), 26, (u, v) => {
		const z = lerp(z0, z1, u), y = lerp(altSinir(z), kemerHizasi(z), 1 - (1 - v) ** 1.7);
		return [s * yanX(z, y), y, z];
	});
const serit = (z0: number, z1: number, s: number, y0: number, y1: number, cikinti: number) => {
	const g = yuzey(24, 3, (u, v) => {
		const z = lerp(z0, z1, u), y = lerp(y0, y1, v);
		return [s * (yanX(z, y) + cikinti), y, z];
	});
	const uv = g.attributes.uv;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(z0, z1, uv.getX(i)) / (y1 - y0), uv.getY(i));
	return g;
};
// Kabin yan düzlemi: q=0 kemer hizası, q=1 tavan
const kabin = (z: number, q: number, s: number, ic = 0): V3 => [
	s * (lerp(0.765, 0.59, q) + 0.022 * Math.sin(Math.PI * q) - ic), lerp(0.89, 1.345, q), z,
];
const zA = (q: number) => -0.78 + 0.6 * q;
const zC = (q: number) => 1.42 - 0.52 * q;
const zCic = (q: number) => 1.06 - 0.34 * q;
const kabinSerit = (a: (q: number) => number, b: (q: number) => number, q0: number, q1: number, s: number, ic = 0) =>
	yuzey(6, 10, (u, v) => {
		const q = lerp(q0, q1, v);
		return kabin(lerp(a(q), b(q), u), q, s, ic);
	});

export type Taksi = ReturnType<typeof taksiYap>;

export const taksiYap = (T: Dokular) => {
	const damla = T.damla_n.clone();
	damla.repeat.set(2.2, 1.4);
	const D = THREE.DoubleSide;
	const boya = new THREE.MeshPhysicalMaterial({
		color: 0xd08a08, roughness: 0.38, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.06,
		clearcoatNormalMap: damla, clearcoatNormalScale: new THREE.Vector2(0.55, 0.55), side: D, envMapIntensity: 1.5,
	});
	// etek ve kemerlerde yol kiri, genelde ince toz lekesi
	boya.onBeforeCompile = (s) => {
		s.uniforms.uKir = {value: T.gurultu};
		s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=position;');
		s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK; uniform sampler2D uKir; float gK;')
			.replace('#include <map_fragment>', `vec2 kp=vec2(vK.z+vK.x*.7,vK.y); vec3 kn=texture2D(uKir,kp*vec2(.45,.35)).rgb; float ka=texture2D(uKir,vec2(kp.x*1.6,kp.y*.12)).g;
gK=smoothstep(.62,.18,vK.y+(kn.g-.5)*.5)*.85+smoothstep(.52,.75,ka)*.3+smoothstep(.55,.8,kn.r)*.25; gK=clamp(gK,0.,.9);
diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.4*kn.g),vec3(.035,.028,.02),gK);`)
			.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.8,gK);')
			.replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>');
	};
	const cam = new THREE.MeshPhysicalMaterial({
		color: 0x05080a, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.5, side: D,
		normalMap: damla, normalScale: new THREE.Vector2(0.7, 0.7), envMapIntensity: 2.2, depthWrite: false,
	});
	const krom = new THREE.MeshStandardMaterial({color: 0xb8bcc0, roughness: 0.16, metalness: 1, envMapIntensity: 1.6, side: D});
	const siyah = new THREE.MeshStandardMaterial({color: 0x0a0a0b, roughness: 0.45, side: D});
	const mat = new THREE.MeshStandardMaterial({color: 0x050505, roughness: 0.95, side: D});
	const lastik = new THREE.MeshStandardMaterial({color: 0x0c0c0d, roughness: 0.6, side: D});
	const deri = new THREE.MeshStandardMaterial({color: 0x2c1d14, roughness: 0.6, side: D});
	const far = new THREE.MeshStandardMaterial({color: 0xffffff, emissive: 0xffdfae, emissiveIntensity: 1});
	const stop = new THREE.MeshStandardMaterial({color: 0x5a0505, emissive: 0xff1408, emissiveIntensity: 1, roughness: 0.2});
	const sinyal = new THREE.MeshStandardMaterial({color: 0x6a3000, emissive: 0xff7a10, emissiveIntensity: 0, roughness: 0.2});
	const beyazLens = new THREE.MeshStandardMaterial({color: 0x8a8a88, roughness: 0.2});
	const plaka = new THREE.MeshStandardMaterial({map: T.plaka, roughness: 0.5, emissive: 0xffffff, emissiveMap: T.plaka, emissiveIntensity: 0.12});
	const tepe = new THREE.MeshStandardMaterial({map: T.taksi, color: 0x444444, emissive: 0xffc25a, emissiveMap: T.taksi, emissiveIntensity: 0.75, roughness: 0.4});

	const dc = new Uint8Array([12, 12, 12, 255, 205, 160, 40, 255, 205, 160, 40, 255, 12, 12, 12, 255]);
	const dama = new THREE.DataTexture(dc, 2, 2);
	dama.wrapS = dama.wrapT = THREE.RepeatWrapping;
	dama.colorSpace = THREE.SRGBColorSpace;
	dama.needsUpdate = true;
	const damaMat = new THREE.MeshStandardMaterial({map: dama, roughness: 0.25, side: D, envMapIntensity: 1.4});

	const govde = new THREE.Group();
	const y = new Yigin();
	const YS = 0.6, YE = 0.685;

	const panel = (hedef: Yigin, z0: number, z1: number, s: number, damali = true) => {
		hedef.ekle(boya, yanPanel(z0, z1, s));
		if (damali) hedef.ekle(damaMat, serit(z0 + 0.012, z1 - 0.012, s, YS, YE, 0.0025));
	};
	for (const s of [-1, 1]) {
		panel(y, -UC, -0.725, s, false);
		panel(y, -0.717, 0.236, s);
		if (s < 0) panel(y, 0.244, 1.0, s);
		panel(y, 1.008, UC, s, false);
		y.ekle(damaMat, serit(1.02, 2.0, s, YS, YE, 0.0025));
		y.ekle(damaMat, serit(-2.0, -0.74, s, YS, YE, 0.0025));
		// kabin çerçevesi
		y.ekle(boya, kabinSerit(zA, (q) => zA(q) + 0.055, 0, 1, s));
		y.ekle(boya, kabinSerit(zCic, zC, 0, 1, s));
		y.ekle(boya, kabinSerit(zA, zC, 0.93, 1, s));
		y.ekle(siyah, kabinSerit(() => 0.19, () => (s < 0 ? 0.285 : 0.238), 0, 0.95, s, 0.004));
		y.ekle(krom, kabinSerit((q) => zA(q) + 0.05, () => 0.238, 0, 0.05, s, -0.003));
		y.ekle(cam, kabinSerit((q) => zA(q) + 0.05, () => 0.2, 0.03, 0.94, s, 0.006));
		if (s < 0) {
			y.ekle(krom, kabinSerit(() => 0.244, zCic, 0, 0.05, s, -0.003));
			y.ekle(cam, kabinSerit(() => 0.28, zCic, 0.03, 0.94, s, 0.006));
		}
		// kapı kolları, ayna, sinyal, çamurluk ağızları
		for (const z of s < 0 ? [0.12, 0.86] : [0.12]) y.ekle(krom, new RoundedBoxGeometry(0.025, 0.022, 0.13, 2, 0.008), [s * (yanX(z, 0.78) + 0.012), 0.785, z]);
		y.ekle(siyah, new RoundedBoxGeometry(0.17, 0.1, 0.07, 3, 0.025), [s * 0.9, 0.98, -0.56]);
		y.ekle(siyah, new THREE.PlaneGeometry(0.14, 0.075), [s * 0.9, 0.98, -0.523]);
		for (const a of [ON, ARKA]) {
			const k = new THREE.TorusGeometry(KEMER, 0.006, 6, 40, Math.PI);
			y.ekle(boya, k, [s * (yanX(a, 0.62) - 0.004), TEKER, a], [0, Math.PI / 2, 0]);
			y.ekle(mat, new THREE.CylinderGeometry(KEMER, KEMER, 0.3, 28, 1, true), [s * 0.62, TEKER, a], [0, 0, Math.PI / 2]);
			y.ekle(mat, new THREE.CircleGeometry(KEMER, 28), [s * 0.48, TEKER, a], [0, Math.PI / 2, 0]);
		}
		// farlar (çift yuvarlak) ve stoplar
		for (const x of [0.6, 0.4]) {
			y.ekle(krom, new THREE.TorusGeometry(0.083, 0.012, 8, 28), [s * x, 0.635, -2.125]);
			y.ekle(far, new THREE.SphereGeometry(0.16, 20, 10, 0, 6.3, 0, 0.52), [s * x, 0.635, -1.985], [-Math.PI / 2, 0, 0]);
		}
		y.ekle(sinyal, new RoundedBoxGeometry(0.12, 0.055, 0.03, 2, 0.01), [s * 0.6, 0.35, -2.13]);
		y.ekle(krom, new RoundedBoxGeometry(0.4, 0.17, 0.03, 2, 0.01), [s * 0.52, 0.675, 2.095]);
		y.ekle(stop, new RoundedBoxGeometry(0.2, 0.14, 0.03, 2, 0.008), [s * 0.445, 0.675, 2.106]);
		y.ekle(sinyal, new RoundedBoxGeometry(0.1, 0.14, 0.03, 2, 0.008), [s * 0.6, 0.675, 2.106]);
		y.ekle(beyazLens, new RoundedBoxGeometry(0.055, 0.14, 0.03, 2, 0.008), [s * 0.682, 0.675, 2.104]);
	}
	// kaput, bagaj, tavan, ön/arka yüz
	const kapak = (z0: number, z1: number, bomb: number) =>
		yuzey(28, 24, (u, v) => {
			const z = lerp(z0, z1, v), w = yanX(z, kemerHizasi(z) - 0.0005), x = (u * 2 - 1) * w, n = Math.abs(u * 2 - 1);
			return [x, kemerHizasi(z) + bomb * (1 - n ** 4) + 0.008 * ss(0.42, 0.36, n), z];
		});
	y.ekle(boya, kapak(-2.095, -0.7, 0.022));
	y.ekle(boya, kapak(1.3, 2.095, 0.016));
	y.ekle(boya, yuzey(28, 28, (u, v) => {
		const n = Math.abs(u * 2 - 1), e = Math.min(1, Math.min(v, 1 - v) * 7);
		const z = lerp(-0.18 - 0.05 * (1 - n * n), 0.9 + 0.03 * (1 - n * n), v);
		return [(u * 2 - 1) * 0.59, 1.345 + 0.05 * (1 - n ** 3.2) * (0.45 + 0.55 * Math.sqrt(e)), z];
	}));
	for (const [z, a, b] of [[-UC, 0.28, 0.82], [UC, 0.28, 0.9]] as V3[])
		y.ekle(boya, yuzey(12, 6, (u, v) => {
			const w = yariEn(z) + 0.012;
			return [(u * 2 - 1) * w, lerp(a, Math.min(b, kemerHizasi(z) + 0.012), v), z];
		}));
	y.kutu(siyah, [1.46, 0.2, 0.02], [0, 0.635, -2.108]);
	for (let i = 0; i < 6; i++) y.kutu(krom, [0.6, 0.006, 0.012], [0, 0.56 + i * 0.03, -2.12]);
	y.kutu(krom, [1.48, 0.012, 0.02], [0, 0.738, -2.116]).kutu(krom, [1.48, 0.012, 0.02], [0, 0.532, -2.116]);
	for (const k of [-1, 1]) {
		y.ekle(krom, new RoundedBoxGeometry(1.64, 0.105, 0.13, 4, 0.04), [0, 0.455, k * 2.17]);
		y.ekle(siyah, new RoundedBoxGeometry(1.655, 0.03, 0.135, 2, 0.012), [0, 0.455, k * 2.176]);
		for (const s of [-1, 1]) y.ekle(krom, new RoundedBoxGeometry(0.06, 0.105, 0.36, 3, 0.025), [s * 0.795, 0.455, k * 2.03]);
	}
	y.ekle(plaka, new THREE.PlaneGeometry(0.5, 0.11), [0, 0.35, -2.205], [0, Math.PI, 0]);
	y.ekle(plaka, new THREE.PlaneGeometry(0.5, 0.11), [0, 0.7, 2.108]);
	y.kutu(siyah, [0.54, 0.15, 0.012], [0, 0.7, 2.098]);
	y.cubuk(siyah, [-0.45, 0.24, 1.9], [-0.45, 0.24, 2.2], 0.022);
	// camlar
	const onCam = (u: number, v: number, o = 0): V3 => {
		const n = u * 2 - 1;
		return [n * lerp(0.735, 0.575, v), lerp(0.895, 1.35, v) + o, lerp(-0.78, -0.18, v) - 0.07 * (1 - n * n) - o];
	};
	y.ekle(cam, yuzey(20, 10, (u, v) => onCam(u, v)));
	y.ekle(cam, yuzey(20, 10, (u, v) => {
		const n = u * 2 - 1;
		return [n * lerp(0.735, 0.575, v), lerp(0.915, 1.35, v), lerp(1.4, 0.9, v) + 0.05 * (1 - n * n)];
	}));
	// alt gövde ve iç mekân
	y.kutu(mat, [1.0, 0.16, 4.0], [0, 0.24, 0]).kutu(mat, [1.44, 0.06, 1.7], [0, 0.29, 0.02]);
	y.kutu(mat, [1.4, 0.5, 0.05], [0, 0.6, -0.76]).kutu(mat, [1.4, 0.55, 0.05], [0, 0.62, 1.12]).kutu(mat, [1.4, 0.03, 0.3], [0, 0.89, 1.24]);
	y.ekle(siyah, new RoundedBoxGeometry(1.4, 0.16, 0.3, 3, 0.05), [0, 0.84, -0.62]);
	for (const s of [-1, 1]) {
		y.ekle(deri, new RoundedBoxGeometry(0.52, 0.16, 0.5, 4, 0.06), [s * 0.35, 0.47, -0.12]);
		y.ekle(deri, new RoundedBoxGeometry(0.5, 0.56, 0.13, 4, 0.06), [s * 0.35, 0.78, 0.17], [0.16, 0, 0]);
		y.ekle(deri, new RoundedBoxGeometry(0.24, 0.13, 0.08, 3, 0.03), [s * 0.35, 1.13, 0.24], [0.1, 0, 0]);
	}
	y.ekle(deri, new RoundedBoxGeometry(1.3, 0.17, 0.5, 4, 0.06), [0, 0.46, 0.8]);
	y.ekle(deri, new RoundedBoxGeometry(1.3, 0.55, 0.14, 4, 0.06), [0, 0.74, 1.05], [0.2, 0, 0]);
	y.ekle(siyah, new THREE.TorusGeometry(0.18, 0.013, 8, 30), [-0.35, 0.86, -0.42], [-0.45, 0, 0]);
	// şoför
	const ten = new THREE.MeshStandardMaterial({color: 0x6b4836, roughness: 0.7});
	const kazak = new THREE.MeshStandardMaterial({color: 0x15181d, roughness: 0.95});
	y.ekle(kazak, new THREE.CapsuleGeometry(0.17, 0.3, 6, 16), [-0.35, 0.78, 0.02], [0.1, 0, 0]);
	y.ekle(ten, new THREE.SphereGeometry(0.1, 20, 16).scale(0.85, 1.15, 0.98), [-0.35, 1.17, -0.02]);
	y.ekle(kazak, new THREE.SphereGeometry(0.112, 20, 12, 0, 6.3, 0, 1.45).scale(0.9, 0.95, 1.05), [-0.35, 1.2, -0.01]);
	for (const s of [-1, 1]) y.cubuk(kazak, [-0.35 + s * 0.18, 0.92, 0], [-0.35 + s * 0.13, 0.9, -0.4], 0.055, 0.042, 12);
	// tavan lambası, anten
	y.ekle(siyah, new RoundedBoxGeometry(0.46, 0.03, 0.15, 2, 0.01), [0, 1.405, 0.12]);
	const lamba = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.11), [mat, mat, tepe, mat, tepe, tepe]);
	lamba.position.set(0, 1.48, 0.12);
	y.cubuk(krom, [0.66, 0.85, -0.85], [0.7, 1.7, -0.6], 0.003);
	govde.add(y.bitir(), lamba);

	// SAĞ ARKA KAPI
	const kapi = new THREE.Group();
	const k = new Yigin();
	const zk = 0.244;
	panel(k, zk, 1.0, 1);
	k.ekle(siyah, kabinSerit(() => zk, () => 0.285, 0, 0.93, 1, 0.002));
	k.ekle(siyah, kabinSerit((q) => zCic(q) - 0.035, (q) => zCic(q) - 0.003, 0, 0.93, 1, 0.002));
	k.ekle(siyah, kabinSerit(() => zk, (q) => zCic(q), 0.885, 0.925, 1, 0.002));
	k.ekle(krom, kabinSerit(() => zk, zCic, 0, 0.05, 1, -0.003));
	k.ekle(cam, kabinSerit(() => 0.28, zCic, 0.03, 0.9, 1, 0.006));
	k.ekle(krom, new RoundedBoxGeometry(0.025, 0.022, 0.13, 2, 0.008), [yanX(0.86, 0.78) + 0.012, 0.785, 0.86]);
	// kapı iç döşemesi
	k.ekle(deri, yuzey(24, 8, (u, v) => {
		const z = lerp(zk + 0.01, 0.99, u), yy = lerp(altSinir(z) + 0.01, 0.89, v);
		return [yanX(z, yy) - 0.07, yy, z];
	}));
	k.ekle(siyah, new RoundedBoxGeometry(0.05, 0.05, 0.36, 2, 0.02), [0.7, 0.66, 0.6]);
	const kapiIc = k.bitir();
	kapiIc.position.set(-0.78, 0, -zk);
	kapi.add(kapiIc);
	kapi.position.set(0.78, 0, zk);
	govde.add(kapi);

	// silecekler
	const silecek = [-0.42, 0.12].map((x) => {
		const g = new THREE.Group();
		const kol = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.012, 0.012), siyah);
		kol.position.x = 0.22;
		const ic = new THREE.Group();
		ic.add(kol);
		g.add(ic);
		g.position.set(x, 0.915, -0.845);
		g.rotation.x = -0.92;
		govde.add(g);
		return ic;
	});

	// tekerlekler
	const kok = new THREE.Group();
	const tekerler: THREE.Group[] = [];
	const pr = [[0.185, -0.085], [0.21, -0.095], [0.27, -0.092], [0.292, -0.075], [0.3, -0.045], [0.3, 0.045], [0.292, 0.075], [0.27, 0.092], [0.21, 0.095], [0.185, 0.085]];
	const jant = [[0.0, 0.055], [0.05, 0.075], [0.075, 0.062], [0.09, 0.03], [0.14, 0.025], [0.165, 0.05], [0.185, 0.085], [0.195, 0.088]];
	for (const [s, z] of [[-1, ON], [1, ON], [-1, ARKA], [1, ARKA]]) {
		const w = new Yigin();
		w.ekle(lastik, new THREE.LatheGeometry(pr.map((p) => new THREE.Vector2(p[0], p[1])), 40));
		w.ekle(krom, new THREE.LatheGeometry(jant.map((p) => new THREE.Vector2(p[0], p[1])), 32));
		for (let i = 0; i < 8; i++) w.ekle(mat, new THREE.CircleGeometry(0.013, 10), [Math.cos(i * 0.785) * 0.118, 0.0285, Math.sin(i * 0.785) * 0.118], [-Math.PI / 2, 0, 0]);
		const ic = w.bitir();
		ic.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
		const g = new THREE.Group();
		g.add(ic);
		g.position.set(s * 0.7, TEKER, z);
		kok.add(g);
		tekerler.push(g);
	}
	kok.add(govde);

	return {
		kok, govde, far, stop, sinyal, tepe,
		guncelle(o: {yol: number; kapi: number; fren: number; sinyalAcik: boolean; dalma: number; t: number}) {
			tekerler.forEach((g) => (g.rotation.x = o.yol / TEKER));
			kapi.rotation.y = o.kapi * 1.12; // önden menteşeli
			stop.emissiveIntensity = lerp(0.6, 1.9, o.fren);
			sinyal.emissiveIntensity = o.sinyalAcik ? 2.4 : 0;
			govde.rotation.x = o.dalma;
			govde.position.y = Math.sin(o.t * 90) * 0.0006;
			const a = 0.5 - 0.5 * Math.cos(o.t * 5.2);
			silecek.forEach((g) => (g.rotation.z = 0.06 + a * 1.55));
		},
	};
};

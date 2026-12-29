import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {kafaYap} from './kafa';
import {clamp, Dokular, lerp, ss, V3, yuzey, Yigin} from './yardimci';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Her karede yeniden hesaplanan elips kesitli tüp (palto, kol, pantolon) */
class Loft {
	mesh: THREE.Mesh;
	private p: Float32Array;
	constructor(private halka: number, private dilim: number, mat: THREE.Material, uvS = [2, 3]) {
		const g = yuzey(dilim, halka - 1, (u, v) => [u, v, 0]);
		const uv = g.attributes.uv;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvS[0], uv.getY(i) * uvS[1]);
		this.p = g.attributes.position.array as Float32Array;
		this.mesh = new THREE.Mesh(g, mat);
		this.mesh.castShadow = this.mesh.receiveShadow = true;
		this.mesh.frustumCulled = false;
	}
	kesit(i: number, c: THREE.Vector3, sag: THREE.Vector3, on: THREE.Vector3, a: number, b: number, kivrim?: (th: number) => number) {
		for (let k = 0; k <= this.dilim; k++) {
			const th = (k / this.dilim) * Math.PI * 2, f = kivrim ? kivrim(th) : 1, C = Math.cos(th) * a * f, S = Math.sin(th) * b * f, o = (i * (this.dilim + 1) + k) * 3;
			this.p[o] = c.x + sag.x * C + on.x * S;
			this.p[o + 1] = c.y + sag.y * C + on.y * S;
			this.p[o + 2] = c.z + sag.z * C + on.z * S;
		}
	}
	bitir() {
		const g = this.mesh.geometry;
		g.attributes.position.needsUpdate = true;
		g.computeVertexNormals();
		const n = g.attributes.normal as THREE.BufferAttribute, d = this.dilim;
		for (let i = 0; i < this.halka; i++) { // dikiş yerini yumuşat
			const a = i * (d + 1), b = a + d, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
			n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
		}
	}
}

const eklem = (A: THREE.Vector3, B: THREE.Vector3, l1: number, l2: number, kutup: THREE.Vector3) => {
	const d = B.clone().sub(A), D = Math.min(d.length(), (l1 + l2) * 0.999);
	d.normalize();
	const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
	const k = kutup.clone().addScaledVector(d, -kutup.dot(d)).normalize();
	return A.clone().addScaledVector(d, a).addScaledVector(k, h);
};

export type Poz = {
	kalca: THREE.Vector3; yon: number; egik: number; bas: number; basYon: number;
	ayak: [THREE.Vector3, THREE.Vector3]; ayakYon: number | [number, number]; topuk: [number, number];
	el: [THREE.Vector3, THREE.Vector3]; bavulEgik: number; t: number;
	govde?: number; yat?: number; basYat?: number; bavulSal?: number; // omuzların kalçaya göre dönüşü, yana eğim
	solEl?: {parmak: THREE.Vector3; avuc: THREE.Vector3; k: number}; // sol elin yönü: parmak ucu, avuç içi, ne kadar
	goz?: [number, number]; kirp?: number; // bakış (yatay, dikey) ve göz kapağı
};

// gövde kesitleri: kalçadan yükseklik, yarı en, yarı derinlik, öne kayma
const ust: [number, number, number, number][] = [
	[0.59, 0.08, 0.08, -0.01], [0.572, 0.125, 0.094, -0.01], [0.552, 0.172, 0.108, -0.008], [0.522, 0.207, 0.12, 0], [0.475, 0.221, 0.13, 0.004],
	[0.42, 0.219, 0.14, 0.008], [0.35, 0.212, 0.144, 0.01], [0.27, 0.204, 0.142, 0.008], [0.19, 0.194, 0.136, 0.004], [0.135, 0.184, 0.13, 0], [0.105, 0.177, 0.126, 0], [0.075, 0.187, 0.133, 0], [0.03, 0.2, 0.143, 0],
];

/** `albay`: açık gri palto, yakada kırmızı karanfil, bavul yerine şemsiye */
export const yolcuYap = (T: Dokular, albay = false) => {
	const kok = new THREE.Group();
	const D = THREE.DoubleSide;
	const kumas = new THREE.MeshPhysicalMaterial({color: albay ? 0x5d5953 : 0x1d1a17, roughness: 0.62, normalMap: T.kumas_n, normalScale: new THREE.Vector2(0.5, 0.5), side: D, sheen: 0.35, sheenRoughness: 0.5, sheenColor: 0x57606a});
	const pant = new THREE.MeshStandardMaterial({color: albay ? 0x5d5953 : 0x0d0e11, roughness: 0.7, normalMap: T.kumas_n, side: D});
	const deri = new THREE.MeshStandardMaterial({color: 0x0b0908, roughness: 0.22, side: D});
	const sapkaM = new THREE.MeshStandardMaterial({color: albay ? 0x45423d : 0x17130f, roughness: 0.75, normalMap: T.kumas_n, side: D});
	const bavulM = new THREE.MeshStandardMaterial({color: 0x24140c, roughness: 0.42, normalMap: T.kumas_n, normalScale: new THREE.Vector2(0.35, 0.35)});
	const pirinc = new THREE.MeshStandardMaterial({color: 0xa07c3c, roughness: 0.3, metalness: 1});

	const palto = new Loft(34, 72, kumas, [7, 9]);
	const kol = [new Loft(15, 18, kumas, [2, 4]), new Loft(15, 18, kumas, [2, 4])];
	const bacak = [new Loft(12, 18, pant, [1, 3]), new Loft(12, 18, pant, [1, 3])];
	const kemer = new Loft(4, 40, deri);
	[palto, kemer, ...kol, ...bacak].forEach((l) => kok.add(l.mesh));

	// baş ve şapka
	const kafa = kafaYap(T, albay), bas = kafa.kok;
	const b = new Yigin();
	const egr = (th: number) => 0.022 * Math.cos(2 * th); // kenar kıvrımı
	b.ekle(sapkaM, yuzey(48, 8, (u, v) => {
		const th = u * Math.PI * 2, r = lerp(0.082, 0.14, v);
		return [Math.cos(th) * r * 0.94, 0.058 + egr(th) * v * v - 0.012 * v * (Math.sin(th) > 0 ? 1 : 0), -Math.sin(th) * r * 1.1];
	}));
	b.ekle(sapkaM, yuzey(48, 16, (u, v) => {
		const th = u * Math.PI * 2, q = v < 0.7 ? v / 0.7 : 1, ic = v < 0.7 ? 1 : 1 - (v - 0.7) / 0.3, r = (0.0835 - 0.012 * q * q) * Math.sqrt(Math.max(0, ic));
		const x = Math.cos(th) * r * 0.94, z = -Math.sin(th) * r * 1.12;
		return [x, 0.057 + 0.096 * q ** 0.9 - (v > 0.6 ? 0.03 * Math.exp(-((x / 0.022) ** 2)) * ss(0.6, 0.8, v) : 0) + (v >= 0.7 ? 0.006 * (1 - ic) : 0), z];
	}));
	b.ekle(deri, yuzey(40, 2, (u, v) => { const th = u * Math.PI * 2; return [Math.cos(th) * 0.0845 * 0.94, 0.062 + v * 0.026, -Math.sin(th) * 0.0845 * 1.12]; }));
	const sapka = b.bitir();
	sapka.position.set(0, -0.004, 0.013);
	sapka.scale.set(1.03, 1, 1.05);
	sapka.rotation.x = 0.03;
	bas.add(sapka);
	kok.add(bas);
	const yaka = new THREE.Mesh(yuzey(36, 6, (u, v) => {
		const th = lerp(-1.15, Math.PI + 1.15, u), r = lerp(0.088, 0.104, v) * (1 + 0.03 * Math.sin(th * 5)) + 0.014 * ss(0.75, 1, v), uc = Math.sin(clamp(u, 0, 1) * Math.PI) ** 0.4;
		return [Math.cos(th) * r * 1.05, lerp(-0.035, 0.118 * lerp(0.45, 1, uc), v), Math.sin(th) * r];
	}), kumas);
	yaka.castShadow = true;
	kafa.boyun.position.set(0, -0.012, 0.012);
	yaka.add(kafa.boyun);
	kok.add(yaka);

	// göğüs: klapalar, gömlek, kravat ve düğmeler; gövdenin eğimiyle birlikte döner
	const gogus = new THREE.Group();
	{
		const uzeri = (x: number, h: number, pay: number): V3 => {
			let i = 0;
			while (i < ust.length - 2 && ust[i + 1][0] > h) i++;
			const [h0, a0, b0, f0] = ust[i], [h1, a1, b1, f1] = ust[i + 1], q = clamp((h0 - h) / (h0 - h1));
			const a = lerp(a0, a1, q), bb = lerp(b0, b1, q);
			return [x, h, -(lerp(f0, f1, q) + bb * 1.03 * Math.sqrt(Math.max(0.05, 1 - (x / a) ** 2)) + pay)];
		};
		const gomlek = new THREE.MeshStandardMaterial({color: 0xaaa497, roughness: 0.85, side: D, normalMap: T.kumas_n, normalScale: new THREE.Vector2(0.25, 0.25)});
		const kravat = new THREE.MeshPhysicalMaterial({color: albay ? 0x0c0d10 : 0x2a0d10, roughness: 0.45, sheen: 0.6, sheenColor: 0x7a3a3a, side: D});
		const ic = (h: number) => lerp(-0.012, 0.062, ss(0.29, 0.6, h)); // V açıklığının kenarı
		const g = new Yigin();
		g.ekle(gomlek, yuzey(14, 20, (u, v) => { const h = lerp(0.375, 0.585, v), w = Math.max(0, ic(h)) + 0.008; return uzeri(lerp(-w, w, u), Math.min(h, 0.578), 0.004); }));
		g.ekle(kravat, yuzey(8, 20, (u, v) => { const h = lerp(0.345, 0.562, v), w = Math.min(lerp(0.03, 0.016, v), Math.max(0, ic(h) + 0.006)), x = (u * 2 - 1); return uzeri(x * w, h, 0.009 + 0.006 * (1 - x * x)); }));
		g.ekle(kravat, yuzey(16, 8, (u, v) => { const th = u * Math.PI * 2, w = lerp(0.013, 0.021, v), p = uzeri(0, 0.556, 0.012); return [Math.cos(th) * w, 0.553 + v * 0.036, lerp(p[2], -0.078, v) + Math.sin(th) * 0.011 * Math.sin(Math.PI * lerp(0.15, 0.85, v))]; }));
		g.ekle(gomlek, yuzey(32, 5, (u, v) => { // boyun ile göğüs arası
			const th = lerp(-1.7, 1.7, u), r = lerp(0.1, 0.064, v);
			return [Math.sin(th) * r, lerp(0.553, 0.602, v), -Math.cos(th) * r * 1.08 + 0.004];
		}));
		for (const s of [-1, 1]) {
			g.ekle(gomlek, yuzey(8, 6, (u, v) => { // gömlek yakası
				const th = lerp(0.1 + 0.25 * (1 - v), 1.6, u), r = lerp(0.09, 0.067, v);
				return [s * Math.sin(th) * r, lerp(0.572 - 0.022 * (1 - ss(0, 0.5, u)), 0.607, v), -Math.cos(th) * r * 1.1 + 0.002];
			}));
			const klapa = (v: number): [number, number, number] => { // iç kenar, dış kenar, yükseklik
				const h = lerp(0.275, 0.588, v), cent = 0.022 * (ss(0.66, 0.68, v) * (1 - ss(0.7, 0.8, v)));
				return [ic(h), ic(h) + 0.006 + 0.078 * ss(0, 0.62, v) - 0.03 * ss(0.68, 1, v) - 0.04 * ss(0.84, 1, v) - cent, h];
			};
			const yuz = (u: number, v: number, k: number): V3 => {
				const [a, c, h] = klapa(v), x = lerp(a, c, u), kiv = 0.009 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + 0.004;
				return uzeri(s * x, Math.min(h, 0.586), 0.006 + kiv * k + (s > 0 ? 0.003 : 0));
			};
			g.ekle(kumas, yuzey(12, 46, (u, v) => yuz(u, v, 1)));
			for (const h of [0.255, 0.185]) {
				const p = uzeri(s * 0.062, h, 0.003);
				g.ekle(deri, new THREE.CylinderGeometry(0.0125, 0.0135, 0.006, 24), p, [Math.PI / 2, 0, 0]);
				g.ekle(deri, new THREE.TorusGeometry(0.0105, 0.0022, 8, 24), [p[0], p[1], p[2] - 0.003]);
			}
		}
		// ön kapanma çizgisi
		g.ekle(kumas, yuzey(4, 14, (u, v) => uzeri(lerp(0.004, 0.024, u), lerp(0.14, 0.29, v), 0.004 * (1 - u))));
		if (albay) { // karanfil: iç içe, kenarı dişli taç yapraklar
			const kirmizi = new THREE.MeshPhysicalMaterial({color: 0x8c0509, roughness: 0.75, side: D, sheen: 0.5, sheenColor: 0xd83a30}), yesil = new THREE.MeshStandardMaterial({color: 0x24401f, roughness: 0.7});
			const [cx, cy, cz] = uzeri(-0.082, 0.468, 0.022);
			for (let k = 0; k < 9; k++) g.ekle(kirmizi, yuzey(220, 14, (u, v) => {
				const th = u * Math.PI * 2, R = 0.0275 - k * 0.0024, dal = Math.sin(th * 6 + k * 1.9 + 1.1 * Math.sin(th * 3 + k * 2.3)) + 0.35 * Math.sin(th * 13 + k * 3.1 + Math.sin(th * 4)), r = R * v * (1 + 0.1 * v * v * Math.sin(th * 5 + k * 2.4 + 0.6 * Math.sin(th * 2 + k))) + v ** 8 * 0.0005 * Math.sin(th * 47 + k);
				return [cx + Math.cos(th) * r, cy + Math.sin(th) * r, cz - 0.004 - k * 0.0019 - v * v * (0.0005 + k * 0.0019) - dal * v ** 2.4 * 0.0032];
			}));
			g.cubuk(yesil, [cx, cy, cz + 0.004], [cx + 0.008, cy - 0.07, cz + 0.002], 0.0055, 0.0022, 10);
			g.ekle(yesil, new THREE.SphereGeometry(0.0095, 14, 10).scale(1, 1.3, 0.8), [cx + 0.001, cy - 0.012, cz + 0.003]);
		}
		gogus.add(g.bitir());
		kok.add(gogus);
	}

	const ayakkabi = [0, 1].map(() => {
		const y = new Yigin();
		y.ekle(deri, yuzey(24, 14, (u, v) => {
			const th = u * Math.PI * 2, z = lerp(0.075, -0.205, v), k = Math.sqrt(Math.max(0, 1 - Math.abs(v * 2 - 1) ** 5));
			const w = lerp(0.036, 0.047, ss(0.2, 0.75, v)) * k, h = lerp(0.105, 0.042, ss(0.1, 0.72, v)) * k;
			return [Math.cos(th) * w, -0.075 + Math.max(0, Math.sin(th)) * h, z];
		}));
		y.ekle(deri, new RoundedBoxGeometry(0.08, 0.018, 0.2, 2, 0.006), [0, -0.08, -0.095]).kutu(deri, [0.068, 0.03, 0.07], [0, -0.075, 0.035]);
		const g = y.bitir();
		kok.add(g);
		return g;
	});
	const eldiven = [-1, 1].map((s) => {
		const y = new Yigin();
		y.ekle(deri, new RoundedBoxGeometry(0.036, 0.105, 0.084, 5, 0.017), [0, -0.0525, 0]);
		const parmak = (n: V3[], r: number) => n.forEach((q, j) => { // boğumlu, içe kıvrık
			y.ekle(deri, new THREE.SphereGeometry(r * (1.06 - j * 0.08), 14, 10), q);
			if (j) y.cubuk(deri, n[j - 1], q, r * (1.03 - j * 0.08), r * (0.97 - j * 0.08), 14);
		});
		for (let i = 0; i < 4; i++) {
			const z = -0.0305 + i * 0.0203, l = [0.92, 1, 0.95, 0.76][i];
			parmak([[0, -0.098, z], [-s * 0.007, -0.098 - 0.03 * l, z * 1.03], [-s * 0.021, -0.098 - 0.052 * l, z * 1.0], [-s * 0.037, -0.098 - 0.063 * l, z * 0.96]], 0.0106);
		}
		parmak([[-s * 0.004, -0.035, -0.036], [-s * 0.012, -0.07, -0.055], [-s * 0.02, -0.1, -0.058]], 0.0122);
		const g = y.bitir();
		kok.add(g);
		return g;
	});
	const bavul = new THREE.Group();
	const y = new Yigin();
	if (albay) { // kapalı, ıslak şemsiye
		const kat = new THREE.MeshStandardMaterial({color: 0x08090b, roughness: 0.28, normalMap: T.kumas_n, side: D});
		y.ekle(kat, yuzey(40, 24, (u, v) => { const th = u * Math.PI * 2, r = lerp(0.034, 0.007, v ** 1.2) * (1 + 0.16 * Math.sin(th * 8 + v * 5)) * ss(-0.02, 0.05, v); return [Math.cos(th) * r, lerp(-0.13, -0.78, v), Math.sin(th) * r]; }));
		y.cubuk(pirinc, [0, -0.78, 0], [0, -0.835, 0], 0.005, 0.003, 10).cubuk(deri, [0, -0.13, 0], [0, 0.0, 0], 0.0085, 0.0085, 14);
		y.ekle(deri, new THREE.TorusGeometry(0.034, 0.0095, 10, 24, Math.PI).rotateY(Math.PI / 2), [0, 0, -0.034]).ekle(deri, new THREE.TorusGeometry(0.03, 0.006, 8, 24).rotateX(Math.PI / 2), [0, -0.3, 0]);
	} else {
	y.ekle(bavulM, new RoundedBoxGeometry(0.155, 0.34, 0.5, 5, 0.022), [0, -0.31, 0]);
	for (const z of [-0.17, 0.17]) y.ekle(deri, new RoundedBoxGeometry(0.163, 0.348, 0.034, 2, 0.006), [0, -0.31, z]).kutu(pirinc, [0.012, 0.05, 0.045], [-0.082, -0.22, z]).kutu(pirinc, [0.012, 0.05, 0.045], [0.082, -0.22, z]);
	y.ekle(deri, new THREE.TorusGeometry(0.06, 0.011, 8, 20, Math.PI).scale(1, 0.75, 1), [0, -0.135, 0], [0, Math.PI / 2, 0]);
	for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) y.ekle(pirinc, new RoundedBoxGeometry(0.04, 0.045, 0.045, 3, 0.014), [a * 0.0605, -0.31 + c * 0.15, e * 0.2305]);
	}
	bavul.add(y.bitir());
	kok.add(bavul);

	const guncelle = (p: Poz) => {
		const uzan = (o: THREE.Vector3, e: THREE.Vector3) => { const d = e.clone().sub(o); return o.clone().add(d.clampLength(0, 0.572)); };
		const Y = V(0, 1, 0);
		const on = V(Math.sin(p.yon), 0, -Math.cos(p.yon)), sag = on.clone().cross(Y);
		const govU = Y.clone().multiplyScalar(Math.cos(p.egik)).addScaledVector(on, Math.sin(p.egik));
		govU.addScaledVector(sag, p.yat ?? 0).normalize();
		const don = p.govde ?? 0, cevir = (d: THREE.Vector3, h: number) => d.clone().applyAxisAngle(govU, -don * ss(-0.1, 0.32, h)); // bel burulması
		const govO = sag.clone().cross(govU).negate().normalize(); // gövdenin önü
		const sagU = cevir(sag.clone().addScaledVector(govU, -sag.dot(govU)).normalize(), 1), onU = cevir(govO, 1);
		const nefes = 1 + 0.008 * Math.sin(p.t * 1.7);
		const at = (h: number, f = 0) => p.kalca.clone().addScaledVector(govU, h).addScaledVector(cevir(govO, h), f);
		const uyluk = [-1, 1].map((s) => p.kalca.clone().addScaledVector(sag, s * 0.095).addScaledVector(Y, -0.02));
		const diz = [0, 1].map((i) => eklem(uyluk[i], p.ayak[i], 0.445, 0.44, on.clone().addScaledVector(Y, 0.25)));

		// palto: omuzlardan bele, belden diz altına
		ust.forEach(([h, a, bb, f], i) => palto.kesit(i, at(h, f), cevir(sag, h), cevir(govO, h), a * nefes, bb * nefes, (th) => 1 + 0.014 * Math.sin(th * 7 + i * 0.9) + 0.02 * Math.sin(th * 9 + 2) * ss(4, 10, i) * (1 - ss(10, 11, i)) + (i > 10 ? 0.03 * Math.sin(th * 6 + 1) : 0)));
		const orta = diz[0].clone().add(diz[1]).multiplyScalar(0.5);
		const acik = diz[0].clone().sub(diz[1]).length();
		const c0 = p.kalca.clone(), dY = orta.clone().sub(c0), otur = clamp((dY.dot(on) - 0.1) / 0.3);
		const c1 = c0.clone().addScaledVector(govU, -0.2), c2 = orta.clone().addScaledVector(Y, lerp(-0.27, -0.24, otur)).addScaledVector(on, otur * 0.06);
		const n = 34 - ust.length;
		let on0 = govO;
		for (let i = 0; i < n; i++) {
			const q = (i + 1) / n, c = c0.clone().multiplyScalar((1 - q) ** 2).addScaledVector(c1, 2 * q * (1 - q)).addScaledVector(c2, q * q);
			const te = c1.clone().sub(c0).multiplyScalar(1 - q).addScaledVector(c2.clone().sub(c1), q).normalize();
			const o = te.clone().cross(sag).negate();
			if (o.dot(on0) < 0) o.negate();
			on0 = o;
			const sal = 0.012 * Math.sin(p.t * 2.1 + q * 2) * q;
			palto.kesit(ust.length + i, c.addScaledVector(sag, sal), sag, o, lerp(0.202, 0.245 + acik * 0.12, q), lerp(0.145, 0.215 + acik * 0.2, q) * lerp(1, 0.72, otur),
				(th) => 1 + q * (0.075 * Math.sin(th * 6 + 1 + q) + 0.045 * Math.sin(th * 11 + 2)) - 0.12 * q * Math.exp(-(((th - Math.PI / 2) / 0.09) ** 2)));
		}
		palto.bitir();
		[0.13, 0.12, 0.09, 0.08].forEach((h, i) => kemer.kesit(i, at(h), cevir(sag, h), cevir(govO, h), (0.186 + (i % 3 ? 0.006 : -0.004)) * nefes, (0.133 + (i % 3 ? 0.006 : -0.004)) * nefes));
		kemer.bitir();

		[0, 1].forEach((i) => {
			const s = i ? 1 : -1;
			const boru = (l: Loft, N: number, A: THREE.Vector3, B: THREE.Vector3, C: THREE.Vector3, r: [number, number, number], ref: THREE.Vector3, kir: number) => {
				for (let k = 0; k < N; k++) {
					const q = k / (N - 1), m = q * 2;
					const c = m < 1 ? A.clone().lerp(B, m) : B.clone().lerp(C, m - 1);
					const d1 = B.clone().sub(A).normalize(), d2 = C.clone().sub(B).normalize(), d = d1.lerp(d2, ss(0.36, 0.64, q)).normalize();
					const f = ref.clone().addScaledVector(d, -ref.dot(d)).normalize(), g = d.clone().cross(f);
					const R = (m < 1 ? lerp(r[0], r[1], m) : lerp(r[1], r[2], m - 1)) * (l === kol[i] ? [0.05, 0.72, 0.95][k] ?? 1 : 1); // omuz başı kapalı
					l.kesit(k, c, g, f, R, R * 1.06, (th) => 1 + kir * Math.sin(k * 2.3 + th * 2) + kir * 0.6 * Math.sin(k * 3.7 - th));
				}
				l.bitir();
			};
			boru(bacak[i], 12, uyluk[i], diz[i], p.ayak[i].clone().addScaledVector(Y, 0.0), [0.082, 0.066, 0.062], on, 0.03);
			const omuz = at(0.495).addScaledVector(sagU, s * 0.172);
			p.el[i] = uzan(omuz, p.el[i]); // kol boyunu aşma
			const dir = eklem(omuz, p.el[i], 0.3, 0.275, on.clone().negate().addScaledVector(Y, -0.4).addScaledVector(sagU, s * 0.35));
			boru(kol[i], 15, omuz, dir, p.el[i], [0.074, 0.062, 0.053], on, 0.035);
			const M = new THREE.Matrix4(), dd = p.el[i].clone().sub(dir).normalize().negate(), ff = on.clone().addScaledVector(dd, -on.dot(dd)).normalize().negate();
			M.makeBasis(dd.clone().cross(ff), dd, ff);
			eldiven[i].quaternion.setFromRotationMatrix(M);
			if (!i && p.solEl) {
				const yu = p.solEl.parmak.clone().normalize().negate(), x = p.solEl.avuc.clone().addScaledVector(yu, -p.solEl.avuc.dot(yu)).normalize();
				eldiven[i].quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, yu, x.clone().cross(yu))), p.solEl.k);
			}
			eldiven[i].position.copy(p.el[i]);
			ayakkabi[i].position.copy(p.ayak[i]);
			ayakkabi[i].rotation.set(p.topuk[i], -(typeof p.ayakYon === 'number' ? p.ayakYon : p.ayakYon[i]) - s * 0.13, 0, 'YXZ');
		});
		const boyun = at(0.6, 0);
		yaka.position.copy(at(0.575, -0.005));
		yaka.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sagU, govU, onU.clone().negate()));
		bas.position.copy(boyun).addScaledVector(govU, 0.098).addScaledVector(on, 0.022 + Math.sin(p.egik) * 0.06);
		bas.rotation.set(p.bas - p.egik * 0.45, -p.yon - p.basYon, (p.basYat ?? 0) - 0.3 * (p.yat ?? 0), 'YXZ');
		kafa.goz(p.goz?.[0] ?? 0, p.goz?.[1] ?? 0, p.kirp ?? 0);
		gogus.position.copy(p.kalca);
		gogus.quaternion.copy(yaka.quaternion);
		gogus.scale.set(nefes, 1, nefes);
		bavul.position.copy(p.el[1]);
		bavul.rotation.set(p.bavulSal ?? 0, -p.yon, p.bavulEgik, 'YXZ');
	};
	return {kok, guncelle, bavul};
};

import * as THREE from 'three';
import {Dokular, lerp, rastgele, V3, Yigin} from './yardimci';

/** Terk edilmiş hissi veren komşu bina. Yerel z=0 cephe, x cephe boyunca. */
const bina = (T: Dokular, seed: number, en: number, kat: number, tugla: boolean) => {
	const r = rastgele(seed), y = new Yigin(tugla ? 3 : 4), d = new Yigin();
	const duvar = new THREE.MeshStandardMaterial({
		map: tugla ? T.tugla_c : T.siva_c, normalMap: tugla ? T.tugla_n : T.siva_n,
		color: tugla ? 0xbbaaa0 : [0x8d8f92, 0x9a8f80, 0x7f8a86][seed % 3], roughness: 0.6,
	});
	const koyu = new THREE.MeshStandardMaterial({color: 0x050607, roughness: 0.12, envMapIntensity: 1.3});
	const cer = new THREE.MeshStandardMaterial({color: 0x24221f, roughness: 0.7});
	const kepenk = new THREE.MeshStandardMaterial({color: 0x23272a, roughness: 0.5, metalness: 0.4});
	const H = 3.8 + kat * 3.1;
	y.kutu(duvar, [en, H, 9], [0, H / 2, -4.5]);
	y.kutu(duvar, [en + 0.2, 0.3, 0.3], [0, H - 0.1, 0.1]).kutu(duvar, [en + 0.1, 0.16, 0.16], [0, 3.7, 0.06]);
	const n = Math.floor(en / 2.3);
	for (let i = 0; i < n; i++) {
		const x = (i - (n - 1) / 2) * (en / n);
		for (let k = 0; k < kat; k++) {
			const yy = 3.8 + k * 3.1 + 1.55;
			d.kutu(koyu, [1.1, 1.7, 0.02], [x, yy, 0.005]).kutu(cer, [0.06, 1.7, 0.06], [x, yy, 0.02]).kutu(cer, [1.1, 0.05, 0.06], [x, yy + 0.35, 0.02]);
			for (const q of [-1, 1]) y.kutu(duvar, [0.12, 1.9, 0.12], [x + q * 0.61, yy, 0.05]);
			y.kutu(duvar, [1.5, 0.1, 0.24], [x, yy - 0.92, 0.1]).kutu(duvar, [1.4, 0.14, 0.16], [x, yy + 0.95, 0.06]);
			if (r() < 0.16) for (let q = 0; q < 4; q++) d.kutu(cer, [1.3, 0.16, 0.03], [x, yy - 0.6 + q * 0.4, 0.07], [0, 0, (r() - 0.5) * 0.25]);
			else if (r() < 0.12) d.kutu(kepenk, [0.8, 0.55, 0.35], [x + 0.2, yy - 1.3, 0.22]);
		}
		// dükkân kepenkleri
		const kap = r() < 0.85;
		for (let q = 0; q < 26; q++) if (kap) d.kutu(kepenk, [en / n - 0.5, 0.075, 0.05], [x, 0.15 + q * 0.1, 0.02], [0.35, 0, 0]);
		if (!kap) d.kutu(koyu, [1, 2.4, 0.04], [x, 1.2, 0.01]);
		d.kutu(cer, [en / n - 0.35, 0.45, 0.14], [x, 3.05, 0.07]);
	}
	const g = new THREE.Group();
	g.add(y.bitir(), d.bitir());
	return g;
};

const agac = (seed: number, mat: THREE.Material, boy = 1) => {
	const r = rastgele(seed), y = new Yigin();
	const dal = (p: THREE.Vector3, yon: THREE.Vector3, uz: number, kal: number, sev: number) => {
		let a = p, d = yon.clone();
		const n = 3;
		for (let i = 0; i < n; i++) {
			d = d.clone().add(new THREE.Vector3(r() - 0.5, r() * 0.35 - 0.05, r() - 0.5).multiplyScalar(0.38)).normalize();
			const b = a.clone().addScaledVector(d, uz / n), k0 = kal * (1 - i * 0.12), k1 = kal * (1 - (i + 1) * 0.12);
			y.cubuk(mat, a.toArray() as V3, b.toArray() as V3, k0, k1, sev < 2 ? 9 : 4);
			a = b;
			if (sev < 5 && (i > 0 || sev > 0)) {
				const yan = new THREE.Vector3(r() - 0.5, r() * 0.35, r() - 0.5).normalize();
				dal(a, d.clone().lerp(yan, 0.55).normalize(), uz * (0.6 + r() * 0.2), k1 * 0.55, sev + 1);
			}
		}
		if (sev < 5) dal(a, d, uz * 0.72, kal * 0.62, sev + 1);
	};
	dal(new THREE.Vector3(), new THREE.Vector3(0, 1, 0), 2.2 * boy, 0.15 * boy, 0);
	return y.bitir();
};

export const LAMBALAR: V3[] = [[-2.9, 6.6, 8.5], [2.9, 6.6, -20], [-2.9, 6.6, 42], [-2.9, 6.6, -46]];

export const sokakYap = (T: Dokular) => {
	const kok = new THREE.Group();
	// sağ: otelin olduğu taraf (cephe x=6.6, -X'e bakar), sol: x=-6.4
	const koy = (g: THREE.Group, x: number, z: number, sag: boolean) => {
		g.position.set(x, 0.15, z);
		g.rotation.y = sag ? -Math.PI / 2 : Math.PI / 2;
		kok.add(g);
	};
	([[1, 11, 3, true, -12.2], [2, 13, 2, false, -24.5], [3, 14, 4, true, -38.5], [8, 14, 3, false, -53], [4, 12, 2, true, 21.5], [5, 15, 3, false, 35.5], [6, 14, 3, true, 50.5], [7, 16, 4, false, 66]] as const)
		.forEach(([s, e, k, t, z]) => koy(bina(T, s, e, k, t), 6.6, z, true));
	([[20, 14, 3, true, -39.5], [21, 13, 4, false, -53.5], [11, 12, 3, false, -26], [12, 13, 3, true, -13], [13, 10, 2, true, -1], [14, 14, 3, false, 11.2], [15, 13, 4, true, 25], [16, 15, 2, false, 39.5], [17, 14, 3, true, 54.5], [18, 14, 4, true, 69]] as const)
		.forEach(([s, e, k, t, z]) => koy(bina(T, s, e, k, t), -6.4, z, false));

	// sokağın iki ucunu kapatan karanlık yapılar
	for (const [s, z, yon] of [[40, -72, 0], [41, 88, Math.PI]] as const) { const g = bina(T, s, 22, 3, s === 40); g.position.set(-4, 0.1, z); g.rotation.y = yon; kok.add(g); }

	const demir = new THREE.MeshStandardMaterial({color: 0x121314, roughness: 0.45, metalness: 0.5});
	const ahsap = new THREE.MeshStandardMaterial({map: T.ahsap_c, color: 0xbbbbbb, roughness: 0.75});
	const beton = new THREE.MeshStandardMaterial({map: T.siva_c, normalMap: T.siva_n, color: 0x77746c, roughness: 0.7});
	const kabuk = new THREE.MeshStandardMaterial({color: 0x100d0b, roughness: 0.7});
	const plastik = new THREE.MeshStandardMaterial({color: 0x07080a, roughness: 0.25});
	const y = new Yigin(), b = new Yigin(3);

	// sokak lambaları
	for (const [lx, ly, lz] of LAMBALAR) {
		const s = Math.sign(lx), kx = s * 4.35;
		y.cubuk(demir, [kx, 0.1, lz], [kx, 1.2, lz], 0.1, 0.08, 14).cubuk(demir, [kx, 1.2, lz], [kx, 6.3, lz], 0.065, 0.045, 12);
		y.cubuk(demir, [kx, 6.3, lz], [kx - s * 0.4, 6.72, lz], 0.04, 0.035).cubuk(demir, [kx - s * 0.4, 6.72, lz], [lx, ly + 0.14, lz], 0.035, 0.03);
		y.ekle(demir, new THREE.SphereGeometry(0.24, 18, 8, 0, 6.3, 0, 1.5).scale(1.25, 0.6, 0.75), [lx, ly + 0.03, lz]);
	}
	// ahşap direkler ve sarkan teller
	const direk = [-58, -34, -9, 17, 45, 72];
	direk.forEach((z) => {
		y.cubuk(ahsap, [-4.7, 0, z], [-4.62, 8.6, z], 0.13, 0.09, 10).kutu(ahsap, [1.6, 0.1, 0.1], [-4.62, 8.1, z]);
		for (const q of [-0.7, 0, 0.7]) y.cubuk(demir, [-4.62 + q, 8.15, z], [-4.62 + q, 8.3, z], 0.03);
	});
	const tel = (a: V3, c: V3, s: number) => {
		const p = Array.from({length: 13}, (_, i) => { const t = i / 12; return new THREE.Vector3(lerp(a[0], c[0], t), lerp(a[1], c[1], t) - s * 4 * t * (1 - t), lerp(a[2], c[2], t)); });
		y.ekle(demir, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 24, 0.012, 4));
	};
	for (let i = 1; i < direk.length; i++) for (const q of [-0.7, 0, 0.7]) tel([-4.62 + q, 8.3, direk[i - 1]], [-4.62 + q, 8.3, direk[i]], 0.9 + q * 0.15);
	tel([-4.62, 8.2, -9], [6.5, 7.4, -6], 0.7);
	tel([-4.62, 8.2, 17], [6.5, 7.6, 6.2], 0.8);

	// boş arsa: yıkık duvar, tel örgü, kuru ağaçlar
	for (let i = 0; i < 9; i++) { const h = [1.9, 2.0, 1.7, 1.1, 0.6, 0.9, 1.6, 1.95, 1.9][i]; b.kutu(beton, [0.22, h, 1.02], [6.6, 0.15 + h / 2, 7.1 + i]); }
	const agaclar: [number, number, number, number][] = [[31, 8.8, 9.2, 1.25], [32, 9.8, 13, 1.1], [33, -4.9, -5.2, 0.85], [34, 5.2, -28, 0.9], [35, 5.1, 30, 1]];
	for (const [s, x, z, h] of agaclar) { const a = agac(s, kabuk, h); a.position.set(x, 0.1, z); a.rotation.y = s; kok.add(a); }

	// çöp poşetleri, kasalar, konteyner
	const r = rastgele(77);
	const poset = (x: number, z: number, s: number) => {
		const g = new THREE.IcosahedronGeometry(s, 4), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const X = p.getX(i) / s, Y = p.getY(i) / s, Z = p.getZ(i) / s;
			const f = 1 + 0.1 * Math.sin(X * 7 + s * 40) * Math.sin(Z * 8) + 0.06 * Math.sin(Y * 15 + X * 9) + (Y > 0.8 ? (Y - 0.8) * 1.6 : 0);
			p.setXYZ(i, X * s * f, Math.max(-0.7, Y) * s * f * 0.85, Z * s * f);
		}
		g.computeVertexNormals();
		y.ekle(plastik, g, [x, 0.15 + s * 0.58, z], [0, r() * 6, 0]);
	};
	([[5.9, 7.6, 0.33], [6.1, 8.2, 0.27], [5.5, 8.0, 0.24], [-5.6, 2.6, 0.32], [-5.9, 3.3, 0.36], [5.9, -8.1, 0.3]] as V3[]).forEach((p) => poset(...p));
	for (let i = 0; i < 5; i++) y.kutu(ahsap, [0.5, 0.05, 0.34], [-5.7, 0.2 + i * 0.09, 4.3], [0, i * 0.12, 0.02]);
	kok.add(y.bitir(), b.bitir());

	// dökülmüş yapraklar
	const yg = new THREE.PlaneGeometry(0.075, 0.05), ym = new THREE.MeshStandardMaterial({color: 0x3a2411, roughness: 0.35, side: THREE.DoubleSide});
	const yap = new THREE.InstancedMesh(yg, ym, 700), M = new THREE.Matrix4(), E = new THREE.Euler();
	for (let i = 0; i < 700; i++) {
		const sag = r() < 0.62, u = r() ** 2 * 1.5;
		const x = r() < 0.6 ? (sag ? 3.62 - u : -3.62 + u) : lerp(-6, 6.4, r());
		const zem = Math.abs(x) > 3.7 ? 0.15 : 0;
		M.makeRotationFromEuler(E.set(-Math.PI / 2 + (r() - 0.5) * 0.35, (r() - 0.5) * 0.35, r() * 6.3)).setPosition(x, zem + 0.008 + r() * 0.012, lerp(-16, 26, r()));
		yap.setMatrixAt(i, M);
	}
	yap.receiveShadow = true;
	kok.add(yap);
	return {kok};
};

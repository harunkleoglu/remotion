import * as THREE from 'three';
import {Dokular, lerp, rastgele, V3, Yigin} from './yardimci';

/* Otel yerel ekseni: x cephe boyunca (dünya +Z), y yukarı, z sokağa doğru. Cephe düzlemi z=0. */
export const EN = 13, ZEMIN = 4.2, KAT = 3.3, KAT_SAYISI = 3;
const YUKSEK = ZEMIN + KAT * KAT_SAYISI;
const AKSLAR = [-5, -2.5, 0, 2.5, 5];

/** Perdeli, içeriden aydınlanan pencere dokusu */
const isikliPencere = (seed: number, siluet: boolean) => {
	const c = document.createElement('canvas');
	c.width = 128; c.height = 200;
	const g = c.getContext('2d')!, r = rastgele(seed);
	const gr = g.createRadialGradient(64, 60, 5, 64, 90, 150);
	gr.addColorStop(0, '#ffd58a'); gr.addColorStop(0.4, '#c27a2c'); gr.addColorStop(1, '#3a1c08');
	g.fillStyle = gr; g.fillRect(0, 0, 128, 200);
	for (const s of [0, 1]) for (let i = 0; i < 46; i++) {
		const x = s ? 128 - i : i, a = 0.35 + 0.3 * Math.sin(i * 0.9 + r() * 1.2);
		g.fillStyle = `rgba(46,20,8,${a * (1 - i / 60)})`; g.fillRect(x, 0, 1.2, 200);
	}
	if (siluet) {
		g.filter = 'blur(2.5px)'; g.fillStyle = 'rgba(14,7,4,.94)';
		g.beginPath(); g.ellipse(68, 92, 12, 16, 0, 0, 7); g.fill();
		g.beginPath(); g.moveTo(60, 104); g.quadraticCurveTo(34, 118, 32, 200); g.lineTo(104, 200); g.quadraticCurveTo(102, 118, 76, 104); g.fill();
	}
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	return t;
};

export type Otel = ReturnType<typeof otelYap>;

export const otelYap = (T: Dokular) => {
	const kok = new THREE.Group();
	const siva = new THREE.MeshStandardMaterial({map: T.siva_c, normalMap: T.siva_n, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.62});
	const tas = new THREE.MeshStandardMaterial({map: T.siva_c, normalMap: T.siva_n, color: 0x9a9488, roughness: 0.55});
	const ahsap = new THREE.MeshStandardMaterial({map: T.ahsap_c, normalMap: T.ahsap_n, roughness: 0.4});
	const panjur = new THREE.MeshStandardMaterial({map: T.ahsap_c, color: 0x8fae9c, normalMap: T.ahsap_n, roughness: 0.7});
	const cerceve = new THREE.MeshStandardMaterial({map: T.ahsap_c, color: 0xffffff, roughness: 0.6});
	const demir = new THREE.MeshStandardMaterial({color: 0x0d0d0e, roughness: 0.42, metalness: 0.6});
	const karanlik = new THREE.MeshStandardMaterial({color: 0x040506, roughness: 1});
	const cam = new THREE.MeshStandardMaterial({color: 0x07090c, roughness: 0.08, transparent: true, opacity: 0.55, envMapIntensity: 1.6, depthWrite: false});
	const pirinc = new THREE.MeshStandardMaterial({color: 0x8a6a30, roughness: 0.3, metalness: 1});
	const lobi = new THREE.MeshBasicMaterial({map: isikliPencere(5, false)});
	const oda = new THREE.MeshBasicMaterial({map: isikliPencere(9, true)});
	const ampul = new THREE.MeshBasicMaterial({color: 0xffffff});
	const tabela = new THREE.MeshStandardMaterial({map: T.tabela, roughness: 0.5, emissive: 0xffffff, emissiveMap: T.tabela, emissiveIntensity: 0.1});

	const y = new Yigin(4), d = new Yigin(); // y: duvar ölçekli UV, d: kendi UV'si
	const w1 = {w: 1.2, h: 2.05};

	// cephe duvarı: pencere boşlukları gerçek delik
	const s = new THREE.Shape();
	s.moveTo(-EN / 2, 0); s.lineTo(EN / 2, 0); s.lineTo(EN / 2, YUKSEK); s.lineTo(-EN / 2, YUKSEK); s.closePath();
	const delik = (cx: number, y0: number, w: number, h: number) => {
		const p = new THREE.Path();
		p.moveTo(cx - w / 2, y0); p.lineTo(cx - w / 2, y0 + h); p.lineTo(cx + w / 2, y0 + h); p.lineTo(cx + w / 2, y0); p.closePath();
		s.holes.push(p);
	};
	delik(0, 0.45, 1.9, 3.15);
	for (const x of [-4.6, -2.45, 2.45, 4.6]) delik(x, 1.1, 1.35, 2.35);
	for (let k = 0; k < KAT_SAYISI; k++) for (const x of AKSLAR) delik(x, ZEMIN + k * KAT + 0.55, w1.w, w1.h);
	y.ekle(siva, new THREE.ExtrudeGeometry(s, {depth: 0.4, bevelEnabled: false}), [0, 0, -0.4]);
	y.kutu(siva, [EN, YUKSEK, 0.1], [0, YUKSEK / 2, -9]);
	for (const k of [-1, 1]) y.kutu(siva, [0.3, YUKSEK, 9], [k * (EN / 2 - 0.15), YUKSEK / 2, -4.5]);
	y.kutu(siva, [EN, 0.2, 9], [0, YUKSEK, -4.5]);

	// saçak, silmeler, diş dizisi, köşe taşları, süpürgelik
	const silme = (yy: number, prof: [number, number][]) => prof.forEach(([h, z], i) => {
		const alt = yy + prof.slice(0, i).reduce((a, p) => a + p[0], 0);
		y.kutu(tas, [EN + z * 2, h, z + 0.1], [0, alt + h / 2, z / 2 - 0.05]);
	});
	silme(ZEMIN - 0.12, [[0.07, 0.07], [0.12, 0.14], [0.06, 0.2]]);
	for (const k of [1, 2]) silme(ZEMIN + k * KAT - 0.05, [[0.08, 0.05], [0.05, 0.1]]);
	silme(YUKSEK - 0.35, [[0.14, 0.08], [0.18, 0.16], [0.1, 0.42], [0.12, 0.55], [0.06, 0.6]]);
	y.kutu(siva, [EN, 0.8, 0.25], [0, YUKSEK + 0.6, -0.1]).kutu(tas, [EN + 0.12, 0.1, 0.4], [0, YUKSEK + 1.05, -0.1]);
	for (let x = -EN / 2 + 0.2; x < EN / 2; x += 0.34) y.kutu(tas, [0.15, 0.16, 0.26], [x, YUKSEK - 0.12, 0.26]);
	for (let i = 0; i < 24; i++) for (const k of [-1, 1]) {
		const w = i % 2 ? 0.55 : 0.36;
		if (ZEMIN + 0.3 + i * 0.42 < YUKSEK - 0.5) y.kutu(tas, [w, 0.38, 0.09], [k * (EN / 2 - w / 2 + 0.03), ZEMIN + 0.4 + i * 0.42, 0.025]);
	}
	for (const k of [-1, 1]) y.kutu(tas, [EN / 2 - 1.25, 0.75, 0.12], [k * (EN / 4 + 0.62), 0.37, 0.04]);

	// pencereler
	const r = rastgele(3);
	const pencere = (cx: number, y0: number, w: number, h: number, ust: boolean, isik?: THREE.Material) => {
		d.ekle(isik ?? karanlik, new THREE.PlaneGeometry(w, h), [cx, y0 + h / 2, -0.36]);
		d.ekle(cam, new THREE.PlaneGeometry(w, h), [cx, y0 + h / 2, -0.24]);
		const c = (bw: number, bh: number, x: number, yy: number) => d.kutu(cerceve, [bw, bh, 0.06], [x, yy, -0.21]);
		c(0.07, h, cx - w / 2 + 0.035, y0 + h / 2); c(0.07, h, cx + w / 2 - 0.035, y0 + h / 2); c(0.09, h, cx, y0 + h / 2);
		c(w, 0.08, cx, y0 + 0.04); c(w, 0.07, cx, y0 + h - 0.035); c(w, 0.06, cx, y0 + h * 0.7); c(w, 0.03, cx, y0 + h * 0.36);
		// söve, denizlik, alınlık
		for (const k of [-1, 1]) y.kutu(tas, [0.14, h + 0.1, 0.09], [cx + k * (w / 2 + 0.07), y0 + h / 2, 0.03]);
		y.kutu(tas, [w + 0.5, 0.1, 0.26], [cx, y0 - 0.05, 0.08]).kutu(tas, [w + 0.34, 0.2, 0.1], [cx, y0 + h + 0.12, 0.04]);
		y.kutu(tas, [w + 0.56, 0.08, 0.26], [cx, y0 + h + 0.26, 0.1]).kutu(tas, [0.2, 0.3, 0.17], [cx, y0 + h + 0.1, 0.06]);
		if (!ust) return;
		// panjurlar: kimi açık, kimi kopmuş
		for (const k of [-1, 1]) {
			const z = r();
			if (z < 0.22 || isik) continue;
			const kapali = z > 0.8, sark = z > 0.7 && z < 0.8 ? 0.12 * k : 0;
			const pw = w / 2, px = kapali ? cx + k * pw / 2 : cx + k * (w / 2 + 0.16 + pw / 2), pz = kapali ? -0.05 : 0.12;
			const g = new Yigin();
			for (const q of [-1, 1]) g.kutu(panjur, [0.06, h, 0.045], [q * (pw / 2 - 0.03), 0, 0]);
			for (const q of [-0.5, 0, 0.5]) g.kutu(panjur, [pw, 0.07, 0.045], [0, q * (h - 0.07), 0]);
			for (let i = 0; i < 26; i++) if (r() > 0.05) g.kutu(panjur, [pw - 0.1, 0.055, 0.012], [0, -h / 2 + 0.1 + i * (h - 0.2) / 25, 0], [0.6, 0, 0]);
			const gg = g.bitir().children[0] as THREE.Mesh;
			d.ekle(panjur, gg.geometry, [px, y0 + h / 2 - Math.abs(sark) * 0.8, pz], [0, kapali ? 0 : -k * (0.08 + r() * 0.25), sark]);
		}
	};
	for (const x of [-4.6, -2.45, 2.45, 4.6]) {
		pencere(x, 1.1, 1.35, 2.35, false, x === 2.45 ? lobi : undefined);
		for (let i = 0; i <= 8; i++) d.cubuk(demir, [x - 0.6 + i * 0.15, 1.1, -0.06], [x - 0.6 + i * 0.15, 3.45, -0.06], 0.009);
		for (const h of [1.5, 2.3, 3.1]) d.kutu(demir, [1.35, 0.03, 0.012], [x, h, -0.06]);
	}
	let odaMesh!: THREE.Mesh;
	for (let k = 0; k < KAT_SAYISI; k++) AKSLAR.forEach((x, i) => {
		const y0 = ZEMIN + k * KAT + 0.55, sahip = k === 1 && i === 1;
		pencere(x, y0, w1.w, w1.h, true);
		if (sahip) {
			odaMesh = new THREE.Mesh(new THREE.PlaneGeometry(w1.w, w1.h), oda);
			odaMesh.position.set(x, y0 + w1.h / 2, -0.35);
			kok.add(odaMesh);
		}
		// Fransız balkon demirleri
		if (k === 0 || i === 2) {
			const der = k === 0 && i === 2 ? 0.9 : 0.34, bw = der > 0.5 ? 2.5 : 1.7, a = y0 - 0.08;
			y.kutu(tas, [bw + 0.1, 0.12, der + 0.06], [x, a - 0.06, der / 2]);
			for (const h of [0.08, 0.92]) {
				d.kutu(demir, [bw, 0.03, 0.03], [x, a + h, der]);
				for (const q of [-1, 1]) d.kutu(demir, [0.03, 0.03, der], [x + q * bw / 2, a + h, der / 2]);
			}
			const n = Math.round(bw / 0.115);
			for (let j = 0; j <= n; j++) {
				const xx = x - bw / 2 + (j * bw) / n;
				d.cubuk(demir, [xx, a, der], [xx, a + 0.92, der], 0.008, 0.008, 6);
				if (j % 2) d.ekle(demir, new THREE.TorusGeometry(0.05, 0.006, 5, 14), [xx, a + 0.72, der]);
			}
			for (const q of [-1, 1]) for (let zz = 0.1; zz < der; zz += 0.115) d.cubuk(demir, [x + q * bw / 2, a, zz], [x + q * bw / 2, a + 0.92, zz], 0.008, 0.008, 6);
			if (der > 0.5) for (const q of [-1, 1]) y.kutu(tas, [0.18, 0.4, 0.7], [x + q * 0.9, a - 0.3, 0.33]);
		}
	});

	// giriş: basamaklar, çift kanatlı kapı, vitray üst pencere, sundurma
	for (let i = 0; i < 3; i++) y.kutu(tas, [3.0 - i * 0.3, 0.15, 1.1 - i * 0.32], [0, 0.075 + i * 0.15, (1.1 - i * 0.32) / 2]);
	for (const k of [-1, 1]) {
		y.kutu(tas, [0.3, 3.3, 0.22], [k * 1.1, 2.1, 0.06]).kutu(tas, [0.42, 0.18, 0.3], [k * 1.1, 3.75, 0.08]).kutu(tas, [0.4, 0.25, 0.3], [k * 1.1, 0.57, 0.08]);
		const c = k * 0.475;
		d.kutu(ahsap, [0.13, 2.4, 0.07], [k * 0.88, 1.65, -0.2]).kutu(ahsap, [0.12, 2.4, 0.07], [k * 0.065, 1.65, -0.2]);
		for (const [yy, h] of [[0.52, 0.16], [1.35, 0.12], [2.78, 0.14]]) d.kutu(ahsap, [0.95, h, 0.07], [c, yy, -0.2]);
		d.kutu(ahsap, [0.8, 0.75, 0.04], [c, 0.95, -0.21]).kutu(ahsap, [0.5, 0.45, 0.07], [c, 0.95, -0.2]);
		d.ekle(lobi, new THREE.PlaneGeometry(0.72, 1.36), [c, 2.05, -0.24]);
		d.ekle(cam, new THREE.PlaneGeometry(0.72, 1.36), [c, 2.05, -0.2]);
		for (const q of [-0.16, 0, 0.16]) d.cubuk(demir, [c + q, 1.4, -0.17], [c + q, 2.72, -0.17], 0.008);
		d.cubuk(pirinc, [k * 0.09, 1.45, -0.1], [k * 0.09, 1.85, -0.1], 0.014);
		// kapı fenerleri
		d.cubuk(demir, [k * 1.5, 2.75, 0], [k * 1.5, 2.75, 0.2], 0.014);
		d.kutu(demir, [0.2, 0.03, 0.2], [k * 1.5, 2.72, 0.24]).ekle(demir, new THREE.ConeGeometry(0.15, 0.12, 4), [k * 1.5, 2.79, 0.24], [0, 0.785, 0]);
		for (const a of [-1, 1]) for (const b of [-1, 1]) d.cubuk(demir, [k * 1.5 + a * 0.08, 2.4, 0.24 + b * 0.08], [k * 1.5 + a * 0.09, 2.72, 0.24 + b * 0.09], 0.007);
		d.kutu(demir, [0.17, 0.02, 0.17], [k * 1.5, 2.4, 0.24]);
	}
	d.kutu(ahsap, [1.9, 0.1, 0.09], [0, 2.9, -0.2]).ekle(lobi, new THREE.PlaneGeometry(1.8, 0.62), [0, 3.27, -0.24]);
	for (const q of [-0.6, -0.2, 0.2, 0.6]) d.kutu(ahsap, [0.035, 0.65, 0.05], [q, 3.27, -0.21]);
	const fener = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), ampul);
	fener.position.set(-1.5, 2.54, 0.24);
	kok.add(fener);
	// sundurma: demir kafes ve kirli cam
	const sc = new THREE.MeshStandardMaterial({color: 0x1a211f, roughness: 0.15, transparent: true, opacity: 0.72, side: THREE.DoubleSide});
	d.ekle(sc, new THREE.PlaneGeometry(3.4, 1.62), [0, 4.02, 0.8], [-Math.PI / 2 + 0.14, 0, 0]);
	for (let i = 0; i <= 6; i++) d.cubuk(demir, [-1.7 + i * 0.567, 4.13, 0], [-1.7 + i * 0.567, 3.9, 1.62], 0.018);
	d.kutu(demir, [3.46, 0.14, 0.03], [0, 3.88, 1.62]);
	for (const k of [-1, 1]) d.cubuk(demir, [k * 1.6, 5.1, 0], [k * 1.6, 3.95, 1.5], 0.012).kutu(demir, [0.03, 0.12, 1.62], [k * 1.72, 3.98, 0.81]);
	d.ekle(tabela, new THREE.PlaneGeometry(3.3, 0.32), [0, 3.72, 1.6]).kutu(demir, [3.4, 0.4, 0.04], [0, 3.72, 1.57]);

	// yağmur oluğu, kablolar
	d.cubuk(demir, [6.1, 0.2, 0.12], [6.1, YUKSEK - 0.3, 0.12], 0.05, 0.05, 12);
	for (let i = 0; i < 7; i++) d.kutu(demir, [0.16, 0.04, 0.14], [6.1, 1 + i * 2, 0.09]);
	const kablo = (a: V3, b: V3, sark: number) => {
		const c = new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map((t) => new THREE.Vector3(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sark * 4 * t * (1 - t), lerp(a[2], b[2], t))));
		d.ekle(demir, new THREE.TubeGeometry(c, 20, 0.009, 5));
	};
	kablo([-6.4, 7.4, 0.05], [6.4, 7.2, 0.05], 0.18);
	kablo([-3.75, 8.0, 0.1], [6.1, 7.9, 0.1], 0.25);
	kok.add(y.bitir(), d.bitir());

	// NEON TABELA: cepheye dik, iki yüzlü, düşey "OTEL"
	const neon = new THREE.Group();
	neon.position.set(-3.75, 0, 0);
	const n = new Yigin();
	n.kutu(demir, [0.16, 4.6, 0.98], [0, 7.4, 0.95]);
	for (const h of [5.4, 7.4, 9.4]) n.cubuk(demir, [0, h, 0], [0, h, 0.5], 0.025);
	n.cubuk(demir, [0, 11, 0], [0, 9.7, 1.3], 0.01);
	neon.add(n.bitir());
	const L: Record<string, number[][][]> = {
		O: [Array.from({length: 25}, (_, i) => [0.3 * Math.cos((i / 24) * 6.2832), 0.42 * Math.sin((i / 24) * 6.2832)])],
		T: [[[-0.3, 0.4], [0.3, 0.4]], [[0, 0.4], [0, -0.42]]],
		E: [[[0.27, 0.4], [-0.25, 0.4], [-0.25, -0.4], [0.27, -0.4]], [[-0.25, 0], [0.2, 0]]],
		L: [[[-0.25, 0.42], [-0.25, -0.4], [0.27, -0.4]]],
	};
	const harfler = [...'OTEL'].map((h, i) => {
		const m = new THREE.MeshBasicMaterial({color: 0xff2a14});
		const yg = new Yigin();
		for (const yuz of [-1, 1]) for (const p of L[h]) {
			const pts = p.map(([a, b]) => new THREE.Vector3(yuz * 0.125, 9.05 - i * 1.1 + b, 0.95 - yuz * a));
			const path = new THREE.CurvePath<THREE.Vector3>();
			for (let q = 1; q < pts.length; q++) path.add(new THREE.LineCurve3(pts[q - 1], pts[q]));
			yg.ekle(m, new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, pts.length * 6, 0.022, 8));
		}
		const g = yg.bitir(false);
		neon.add(g);
		return m;
	});
	kok.add(neon);

	return {
		kok,
		guncelle(o: {neon: number[]; oda: number; fener: number}) {
			harfler.forEach((m, i) => m.color.setRGB(0.12 + 9 * o.neon[i], 0.02 + 0.75 * o.neon[i], 0.02 + 0.35 * o.neon[i]));
			odaMesh.visible = o.oda > 0.01;
			oda.color.setScalar(o.oda * 1.5);
			lobi.color.setScalar(0.75 * (0.85 + 0.15 * o.fener));
			ampul.color.setRGB(9 * o.fener, 5.2 * o.fener, 2 * o.fener);
		},
	};
};

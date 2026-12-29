import * as THREE from 'three';
import {otur, salin, yuru} from './hareket';
import {icMekanYap} from './icmekan';
import {clamp, Dokular, lerp, ss, V3} from './yardimci';
import {yolcuYap} from './yolcu';

/* 2. BÖLÜM: MİSAFİR. Tek mekân: 307. Planların başlangıcı, bölümün başından itibaren saniye.
   Albay'ın yüzü bilinçli olarak gösterilmez: ters ışık, şapka gölgesi ya da kadraj dışı. */
export const P2 = {kapi: 0, bavul: 9, giris: 13, karanfil: 21, masa: 26, kose: 35, yuz: 39, omuz: 46, kirik: 56, esik: 61, kaldir: 70, son: 76};
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const bolum2Yap = (gl: THREE.WebGLRenderer, T: Dokular, W: number, H: number) => {
	const ic = icMekanYap(gl, T, W, H), {sahne, kam, zincir, kapi, yolcu: keller, ibre, disari, bardak, isik, yer} = ic.oda;
	const {PX, MX, MZ, MY, LX, LZ, GX, GZ} = yer, B = Math.PI; // B: kapıdan masaya bakış
	ic.hazirla();
	bardak.visible = false;
	const albay = yolcuYap(T, true);
	sahne.add(albay.kok, keller.kok);

	// yerdeki kırıklar: bardak masadan odanın içine düşmüş
	const KX = 0.3, KZ = 0.12;
	{
		const cam = new THREE.MeshPhysicalMaterial({color: 0xc4d4d0, roughness: 0.03, transparent: true, opacity: 0.13, side: THREE.DoubleSide, envMapIntensity: 5, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, flatShading: true});
		const r = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
		const g = new THREE.Group();
		for (let i = 0; i < 70; i++) {
			const buyuk = i < 13, a = r(i, 1) * 6.283, d = (buyuk ? 0.1 : 0.3) * Math.sqrt(r(i, 2)), n = 3 + Math.floor(r(i, 3) * 3), o = buyuk ? 0.015 + 0.022 * r(i, 4) : 0.002 + 0.007 * r(i, 4);
			const s = new THREE.Shape(Array.from({length: n}, (_, k) => { const t = ((k + 0.7 * r(i, 5 + k)) / n) * 6.283; return new THREE.Vector2(Math.cos(t) * o, Math.sin(t) * o * (0.5 + 0.5 * r(i, 12))); }));
			const e = new THREE.ExtrudeGeometry(s, {depth: 0.0022, bevelEnabled: false, steps: 1});
			if (buyuk) { const p = e.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) + 12 * p.getX(k) ** 2); e.computeVertexNormals(); }
			const m = new THREE.Mesh(e, cam);
			m.position.set(KX + Math.cos(a) * d * 1.3, 0.002, KZ + Math.sin(a) * d);
			m.rotation.set(-Math.PI / 2 + (r(i, 13) - 0.5) * (buyuk ? 0.9 : 0.4), 0, r(i, 14) * 6.283);
			g.add(m);
		}
		const taban = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.03, 0.012, 32), cam); // kalın dip sağlam kalır
		taban.position.set(KX - 0.05, 0.03, KZ + 0.03); taban.rotation.z = 1.25;
		g.add(taban);
		sahne.add(g);
	}
	// yakın plan ışığı: karanfil, ayakkabı ve yüz için
	const yan = new THREE.SpotLight(0xffb878, 0, 4, 0.7, 0.8, 1.6);
	yan.castShadow = true; yan.shadow.mapSize.set(1024, 1024); yan.shadow.bias = -0.0006; yan.shadow.normalBias = 0.006; yan.shadow.radius = 4; yan.shadow.camera.near = 0.05;
	sahne.add(yan, yan.target);
	const isikla = (k: number, p: V3, h: V3, renk = 0xffb878) => { yan.intensity = k; yan.position.set(...p); yan.target.position.set(...h); yan.color.set(renk); };

	/** bavul masanın üstünde, gazeteyi örter; yalnız bir köşe açıkta. q: kaldırma */
	const bavulMasada = (q: number) => { const a = 0.05; keller.bavul.rotation.set(-0.35 * q, a, Math.PI / 2, 'YXZ'); keller.bavul.position.set(GX + 0.055 - 0.31 * Math.cos(a), MY + 0.092 + 0.42 * q, GZ - 0.06 - 0.3 * q); };
	/** Keller bavulu sapından tutar; kay: yana çekme, birak: elini geri alma */
	const bavulTut = (p: ReturnType<typeof yuru>, q: number, kay = 0, birak = 0) => {
		bavulMasada(q);
		keller.bavul.position.add(v(0, 0.05 * Math.sin(Math.PI * kay), -0.62 * kay));
		const b = keller.bavul.position.clone(), r = keller.bavul.rotation.clone();
		p.el[1].lerp(b.clone().add(v(0.075, 0.075, -0.06)), 1 - birak);
		keller.guncelle(p); keller.bavul.position.copy(b); keller.bavul.rotation.copy(r);
	};
	const bak = (p: ReturnType<typeof yuru>, t: number) => { const sek = (k: number) => 0.02 * Math.sin(Math.floor(t * 2.3 + k) * 12.9 + k); p.goz = [sek(0), sek(3) * 0.5]; return p; };

	const kur = (t: number) => {
		const e = (x: number, h = 1) => (Math.sin(t * 0.9 * h + x) * 0.6 + Math.sin(t * 2.1 * h + x * 3) * 0.4) * 0.006;
		const cam = (p: V3, b: V3, fov: number) => { kam.position.set(p[0] + e(1), p[1] + e(2), p[2] + e(3)); kam.fov = fov; kam.updateProjectionMatrix(); kam.lookAt(b[0] + e(4), b[1] + e(5), b[2]); kam.updateMatrixWorld(); };
		const tit = Math.sin(t * 17) * Math.sin(t * 41) * Math.sin(t * 5.3) > 0.28 ? 0.15 : 1, u = (disari.material as THREE.ShaderMaterial).uniforms;
		u.uT.value = t + 90; u.uN.value = tit; u.uF.value = 0;
		isik.neon.intensity = 11 * tit; isik.dolgu.intensity = 1.9; isik.yayilan.intensity = 3.6; isik.kapidan.intensity = 0; isik.sekme.intensity = 0; yan.intensity = 0;
		const dk = 30 + t / 60;
		ibre[0].rotation.z = ((20 + dk / 60) / 12) * Math.PI * 2; ibre[1].rotation.z = (dk / 60) * Math.PI * 2; ibre[2].rotation.z = ((Math.floor(t) + ss(0, 0.12, t % 1)) / 60) * Math.PI * 2;
		albay.kok.visible = keller.kok.visible = true;
		kapi.rotation.y = -0.02;
		let odak = 3, acik = 0.006, poz = 1.7;
		// Keller masanın önünde, kapıya dönük; Albay odanın ortasında
		const K = () => bak(yuru(t, [-0.28, 0, 0.42], -0.18), t), A = () => yuru(t + 5, [0.18, 0, -0.95], B + 0.28);

		if (t < P2.bavul) { // kapı kendiliğinden açılır, eşikte ters ışıkta bir adam
			const ac = ss(4.2, 6.6, t);
			kapi.rotation.y = -0.02 - 1.75 * ac; isik.kapidan.intensity = 85 * ac;
			isik.dolgu.intensity = 1.3;
			keller.guncelle(yuru(t, [0.2, 0, 0.3], -0.3)); bavulMasada(0);
			const p = yuru(t + 5, [PX + 0.04, 0, -2.92], B); p.bas -= 0.06; albay.guncelle(p); albay.kok.visible = ac > 0.01;
			const q = ss(0, P2.bavul, t);
			cam([lerp(0.1, 0.02, q), 1.4, lerp(2.25, 2.05, q)], [lerp(-0.72, -0.8, q), 1.12, -2.5], 44);
			odak = lerp(1.9, 5.0, ss(3.6, 5, t)); acik = 0.011;
		} else if (t < P2.giris) { // bavul gazetenin üstüne iner
			albay.kok.visible = keller.kok.visible = false;
			keller.kok.visible = true;
			const in_ = 1 - otur(9.3, 10.7, t, 0.02), p = yuru(t, [GX + 0.02, 0, MZ - 0.78], B);
			bavulTut(p, in_, 0, ss(11.4, 12.4, t));
			cam([GX - 0.62, MY + 0.52, GZ - 0.42], [GX + 0.02, MY + 0.02, GZ + 0.02], 40);
			odak = 0.85; acik = 0.006; poz = 1.5;
		} else if (t < P2.karanfil) { // içeri girer; önde bavul ve lamba, yüz kadrajın üstünde
			kapi.rotation.y = lerp(-1.77, -0.04, ss(13, 15.2, t)); isik.kapidan.intensity = 85 * (1 - ss(13.2, 15.2, t));
			const p = yuru(t, [PX + 0.05, 0, -2.4], B - 0.62, 1.75, 14.2, 17.6);
			albay.guncelle(p); keller.guncelle(yuru(t, [-0.62, 0, 0.72], 0.25)); bavulMasada(0);
			const q = ss(P2.giris, P2.karanfil, t);
			cam([lerp(-0.12, -0.08, q), 1.12, 2.36], [lerp(-0.22, -0.04, q), 0.24, -1.2], 38);
			odak = lerp(4.4, 3.2, ss(14.5, 17.4, t)); acik = 0.01;
		} else if (t < P2.masa) { // karanfil
			keller.kok.visible = false; albay.guncelle(A());
			isikla(4.5, [0.75, 1.75, -0.2], [0.18, 1.4, -0.95]);
			const q = ss(P2.karanfil, P2.masa, t);
			cam([lerp(0.12, 0.13, q), 1.4, lerp(-0.3, -0.38, q)], [lerp(0.23, 0.245, q), 1.385, -0.95], 23);
			odak = lerp(0.62, 0.55, q); acik = 0.004; poz = 1.5;
		} else if (t < P2.kose) { // ikili: önde bavul, iki yanda iki palto
			const k = yuru(t, [-0.37, 0, 0.42], 0.55), a = yuru(t + 5, [0.36, 0, -0.45], B + 0.55);
			keller.guncelle(k); albay.guncelle(a); bavulMasada(0);
			const q = ss(P2.masa, P2.kose, t);
			cam([lerp(0.0, -0.03, q), 1.12, lerp(2.4, 2.3, q)], [-0.02, 0.49, 0], 44);
			odak = 1.9; acik = 0.009;
		} else if (t < P2.yuz) { // bavulun altından çıkan köşe
			keller.kok.visible = true; keller.guncelle(yuru(t, [-0.62, 0, 0.6], 0.3)); bavulMasada(0); albay.guncelle(yuru(t + 5, [0.3, 0, 0.1], B));
			const q = ss(P2.kose, P2.yuz, t);
			cam([GX - 0.08, MY + lerp(0.33, 0.27, q), GZ + 0.75], [GX - 0.02, MY + 0.03, GZ + 0.12], 32);
			odak = lerp(0.72, 0.62, q); acik = 0.007; poz = 1.5;
		} else if (t < P2.omuz) { // Keller'in yüzü: ilk yalan
			const p = K(); albay.kok.visible = false;
			p.bas = 0.0 + 0.012 * salin(t, 8); p.basYon = 0.1 + 0.015 * salin(t, 9);
			p.goz = [lerp(0.0, 0.3, ss(40.6, 40.7, t) * (1 - ss(41.9, 42.0, t))), lerp(0, -0.22, ss(40.6, 40.7, t) * (1 - ss(41.9, 42, t)))]; // bir an bavula kayar
			p.kirp = Math.max(0, 1 - (t < 42 ? (42 - t) / 0.09 : (t - 42) / 0.17));
			keller.guncelle(p);
			isik.yayilan.intensity = 0.5; isik.dolgu.intensity = 0.8; isikla(2.6, [0.7, 1.5, -0.15], [-0.28, 1.6, 0.4], 0xffbf85);
			const q = ss(P2.yuz, P2.omuz, t);
			cam([-0.33, 1.62, lerp(-0.52, -0.42, q)], [-0.27, 1.655, 0.4], 25);
			odak = lerp(0.8, 0.7, q); acik = 0.004; poz = 1.55;
		} else if (t < P2.kirik) { // Albay'ın omzundan Keller
			const a = yuru(t + 5, [0.34, 0, -0.9], B + 0.3), k = K(); albay.guncelle(a); keller.guncelle(k); bavulMasada(0);
			isikla(4, [-1.2, 2.0, -0.4], [-0.28, 1.5, 0.4], 0xffbf85);
			const q = ss(P2.omuz, P2.kirik, t);
			cam([lerp(0.16, 0.12, q), 1.62, lerp(-2.15, -2.05, q)], [lerp(-0.14, -0.16, q), 1.36, 0.4], 38);
			odak = 2.25; acik = 0.011;
		} else if (t < P2.esik) { // ayakkabı kırıkların üstünden geçer
			keller.kok.visible = false;
			const p = yuru(t, [KX - 0.02, 0, KZ + 0.62], 0.05, 1.7, 56.6, 60.2); albay.guncelle(p);
			isikla(5, [1.2, 0.9, 0.5], [KX, 0, KZ], 0xffb070);
			cam([KX - 0.42, 0.12, KZ - 0.85], [KX - 0.02, 0.1, KZ + 0.05], 34);
			odak = 0.9; acik = 0.008; poz = 1.8;
		} else if (t < P2.kaldir) { // eşikte durur, odaya bakar
			const kp = ss(68.3, 69.6, t); kapi.rotation.y = lerp(-1.77, -0.02, kp); isik.kapidan.intensity = 85 * (1 - ss(0.75, 1, kp)); isik.dolgu.intensity = 1.3;
			const p = yuru(t + 5, [PX + 0.05, 0, -2.88], B); albay.kok.visible = kp < 0.98; p.basYon += -0.45 * otur(62, 63.2, t) + 0.75 * otur(63.8, 65.4, t) - 0.3 * otur(66, 66.8, t); albay.guncelle(p);
			keller.guncelle(yuru(t, [0.12, 0, 0.55], -0.4)); bavulMasada(0);
			const q = ss(P2.esik, P2.kaldir, t);
			cam([lerp(-0.3, -0.45, q), 0.42, lerp(1.0, 0.55, q)], [lerp(-0.85, -0.93, q), 1.25, -2.7], 42);
			odak = lerp(3.9, 3.3, q); acik = 0.008;
		} else { // yalnız: bavulu kaldırır
			albay.kok.visible = false;
			bavulTut(yuru(t, [GX, 0, MZ - 0.78], B), 0.12 * ss(71, 71.5, t), ss(71.3, 73, t), 1 - ss(70.2, 70.9, t));
			cam([GX - 0.1, MY + 0.85, GZ - 0.42], [GX, MY, GZ + 0.03], 40);
			odak = 0.95; acik = 0.005; poz = 1.4;
		}
		gl.toneMappingExposure = poz;
		zincir.ayar(t, odak, acik, ss(-0.02, 0.6, t) * (1 - clamp((t - P2.son + 0.1) / 0.1)));
	};
	return {
		ciz(t: number) { kur(t); gl.shadowMap.needsUpdate = true; zincir.ciz(); },
		birak: ic.birak,
	};
};

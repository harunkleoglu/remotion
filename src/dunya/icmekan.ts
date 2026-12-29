import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {filmZinciri} from './son_islem';
import {haleYap, huzme} from './yagmur';
import {clamp, Dokular, lerp, ss, V3, yuzey, Yigin} from './yardimci';
import {otur, salin, yuru} from './hareket';
import {yolcuYap} from './yolcu';

/* 1. bölümün otel içi sahneleri. Süreler bölümün başından itibaren saniye. */
export const IC = {koridor: 22.4, levha: 31, oda: 34.5, gazete: 43, yuz: 51.5, saat: 55, pencere: 58.5, son: 65};
const TUNGSTEN = 0xffa85c, NEON = 0xff2412;
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const icMekanYap = (gl: THREE.WebGLRenderer, T: Dokular, W: number, H: number) => {
	const D = THREE.DoubleSide;
	const tekrar = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); return c; };
	const kagit = new THREE.MeshStandardMaterial({map: T.kagit_c, normalMap: T.kagit_n, roughness: 0.72});
	kagit.color.setScalar(1.7);
	const siva = new THREE.MeshStandardMaterial({map: T.siva_c, normalMap: T.siva_n, color: 0x8a8272, roughness: 0.85});
	const ahsap = new THREE.MeshStandardMaterial({map: T.ahsap_c, normalMap: T.ahsap_n, normalScale: new THREE.Vector2(0.05, 0.05), roughness: 0.4});
	ahsap.color.setRGB(3.4, 3.0, 2.6);
	const parke = new THREE.MeshStandardMaterial({map: tekrar(T.ahsap_c, 1, 1), normalMap: T.ahsap_n, normalScale: new THREE.Vector2(0.16, 0.16), roughness: 0.45});
	parke.color.setRGB(2.4, 1.9, 1.5);
	const pirinc = new THREE.MeshStandardMaterial({color: 0x9a7434, roughness: 0.32, metalness: 1});
	const demir = new THREE.MeshStandardMaterial({color: 0x0e0e0f, roughness: 0.4, metalness: 0.5});
	const abajur = new THREE.MeshStandardMaterial({color: 0x9c7a4a, emissive: 0xff8f35, emissiveIntensity: 0.9, side: D, roughness: 0.9});
	const ampul = new THREE.MeshBasicMaterial({color: new THREE.Color(TUNGSTEN).multiplyScalar(6)});
	const carsaf = new THREE.MeshStandardMaterial({color: 0x6e675a, roughness: 0.95, normalMap: T.kumas_n});
	const battaniye = new THREE.MeshStandardMaterial({color: 0x23303a, roughness: 1, normalMap: T.kumas_n});
	const cevreOrt = (s: THREE.Scene, p: THREE.Vector3) => {
		gl.shadowMap.needsUpdate = true;
		s.environment = new THREE.PMREMGenerator(gl).fromScene(s, 0.02, 0.05, 60, {size: 128, position: p}).texture;
	};
	// kapı kanadı: menteşe x=0, genişlik +x yönünde, ön yüz +z
	const kapiKanadi = (levha: boolean) => {
		const y = new Yigin(1.2), d = new Yigin();
		y.kutu(ahsap, [0.9, 2.08, 0.04], [0.45, 1.04, 0]);
		for (const k of [-1, 1]) for (const [a, h] of [[0.5, 0.62], [1.42, 0.92]]) for (const x of [0.255, 0.645]) {
			y.kutu(ahsap, [0.3, h, 0.012], [x, a, k * 0.022]);
			y.ekle(ahsap, new RoundedBoxGeometry(0.22, h - 0.1, 0.02, 2, 0.008), [x, a, k * 0.03]);
		}
		for (const k of [-1, 1]) {
			d.ekle(pirinc, new RoundedBoxGeometry(0.045, 0.2, 0.008, 2, 0.003), [0.83, 1.02, k * 0.024]);
			d.ekle(pirinc, new THREE.SphereGeometry(0.03, 20, 14), [0.83, 1.05, k * 0.072]).cubuk(pirinc, [0.83, 1.05, k * 0.02], [0.83, 1.05, k * 0.06], 0.011);
			d.ekle(demir, new THREE.CircleGeometry(0.007, 12), [0.83, 0.96, k * 0.0285], [0, k < 0 ? Math.PI : 0, 0]);
		}
		if (levha) {
			d.ekle(new THREE.MeshStandardMaterial({map: T.no307, roughness: 0.35, metalness: 0.55}), new THREE.PlaneGeometry(0.17, 0.095), [0.45, 1.66, 0.033]);
			d.ekle(pirinc, new RoundedBoxGeometry(0.176, 0.101, 0.008, 2, 0.003), [0.45, 1.66, 0.0275]);
			for (const x of [-0.077, 0.077]) d.ekle(demir, new THREE.SphereGeometry(0.004, 8, 6), [0.45 + x, 1.66, 0.034]);
		}
		const g = new THREE.Group();
		g.add(y.bitir(), d.bitir());
		return g;
	};
	const kasa = (y: Yigin, x: number, z: number, rot: number) => {
		const c = Math.cos(rot), s = Math.sin(rot);
		for (const k of [-1, 1]) y.kutu(ahsap, [0.11, 2.16, 0.09], [x + c * k * 0.505, 1.08, z - s * k * 0.505], [0, rot, 0]);
		y.kutu(ahsap, [1.16, 0.13, 0.1], [x, 2.16, z], [0, rot, 0]);
	};

	/* ---------- KORİDOR: -Z yönünde uzar, 307 sağda z=-8 ---------- */
	const kor = new THREE.Scene();
	kor.fog = new THREE.FogExp2(0x0b0907, 0.035);
	const KX = 0.88, KZ = -8, UZUN = 14, KH = 2.75;
	{
		const y = new Yigin(1.7), a = new Yigin(1.4), d = new Yigin();
		const duvar = (x: number, z0: number, z1: number, y0 = 1.02, y1 = KH) => y.kutu(kagit, [0.1, y1 - y0, z1 - z0], [x + Math.sign(x) * 0.05, (y0 + y1) / 2, (z0 + z1) / 2]);
		const lambri = (x: number, z0: number, z1: number) => {
			a.kutu(ahsap, [0.1, 1.02, z1 - z0], [x + Math.sign(x) * 0.05, 0.51, (z0 + z1) / 2]);
			for (const [h, yy, c] of [[0.05, 1.02, 0.035], [0.15, 0.075, 0.02]]) a.kutu(ahsap, [c * 2, h, z1 - z0], [x, yy, (z0 + z1) / 2]);
			for (let z = z0 + 0.35; z < z1 - 0.2; z += 0.62) a.kutu(ahsap, [0.024, 0.62, 0.46], [x, 0.56, z]);
		};
		const bosluk = 0.46;
		for (const [x, z0, z1] of [[-KX, -UZUN, 3], [KX, -UZUN, KZ - bosluk], [KX, KZ + bosluk, 3]] as V3[]) { duvar(x, z0, z1); lambri(x, z0, z1); }
		duvar(KX, KZ - bosluk, KZ + bosluk, 2.1);
		kasa(a, KX - 0.01, KZ, Math.PI / 2);
		for (const k of [-1, 1]) a.kutu(ahsap, [0.13, 2.1, 0.02], [KX + 0.05, 1.05, KZ + k * 0.458]);
		a.kutu(ahsap, [0.13, 0.02, 0.92], [KX + 0.05, 2.095, KZ]);
		for (const [x, z] of [[KX, -3.4], [KX, -12], [-KX, -1.4], [-KX, -5.6], [-KX, -10.2]]) {
			kasa(a, x - Math.sign(x) * 0.01, z, Math.PI / 2);
			const k = kapiKanadi(false);
			k.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
			k.position.set(x - Math.sign(x) * 0.012, 0, z + (x > 0 ? -0.45 : 0.45));
			kor.add(k);
		}
		y.kutu(siva, [2, 0.1, UZUN + 3], [0, KH + 0.05, -5.5]).kutu(kagit, [2, KH, 0.1], [0, KH / 2, -UZUN - 0.05]);
		for (const x of [-1, 1]) a.kutu(ahsap, [0.07, 0.09, UZUN + 3], [x * (KX - 0.03), KH - 0.045, -5.5]);
		a.kutu(parke, [2, 0.1, UZUN + 3], [0, -0.05, -5.5]);
		const hm = new THREE.MeshStandardMaterial({map: tekrar(T.hali_c, 1, 12), roughness: 0.95, normalMap: T.kumas_n});
		d.ekle(hm, new THREE.PlaneGeometry(1.1, UZUN + 3, 1, 1), [0, 0.006, -5.5], [-Math.PI / 2, 0, 0]);
		kor.add(y.bitir(), a.bitir(), d.bitir());
	}
	const aplikler = ([[-KX, -3.5], [KX, -5.7], [-KX, -12.2]] as const).map(([x, z]) => {
		const s = Math.sign(x), y = new Yigin();
		const m = new THREE.MeshStandardMaterial({color: 0xa08050, emissive: 0xffa050, emissiveIntensity: 2, side: D});
		y.ekle(pirinc, new THREE.SphereGeometry(0.06, 16, 10).scale(0.4, 1.3, 1), [x, 1.72, z]).cubuk(pirinc, [x, 1.7, z], [x - s * 0.11, 1.74, z], 0.01);
		y.ekle(m, new THREE.CylinderGeometry(0.05, 0.085, 0.14, 24, 1, true), [x - s * 0.12, 1.86, z]);
		const l = new THREE.PointLight(TUNGSTEN, 4.5, 9, 1.7);
		l.position.set(x - s * 0.2, 1.9, z);
		const h = haleYap(TUNGSTEN, 0.8, 0.13);
		h.position.set(x - s * 0.13, 1.86, z);
		kor.add(y.bitir(false), l, h);
		return {m, l, h};
	});
	const korKapi = kapiKanadi(true);
	korKapi.position.set(KX + 0.03, 0, KZ - 0.45);
	kor.add(korKapi);
	kor.add(new THREE.HemisphereLight(0x3a4250, 0x2a1a10, 1.3));
	const sizan = new THREE.SpotLight(0xffb468, 55, 6, 0.75, 0.5, 1.6); // odadan sızan ışık
	sizan.position.set(KX + 2.3, 1.5, KZ + 0.5);
	sizan.target.position.set(-KX, 0.7, KZ - 0.1);
	const arka = new THREE.SpotLight(TUNGSTEN, 24, 14, 0.6, 0.9, 1.6);
	arka.position.set(0.2, 2.6, 2.5);
	arka.target.position.set(0, 0.6, -5);
	for (const l of [sizan, arka]) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.015; l.shadow.radius = 4; l.shadow.camera.near = 0.1; kor.add(l, l.target); }
	const levhaIsik = new THREE.PointLight(TUNGSTEN, 0.9, 3, 1.8); // levha planında koridor aplikinin payı
	levhaIsik.position.set(-0.3, 2.1, KZ - 0.9);
	kor.add(levhaIsik);
	const odaIsik = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.75), new THREE.MeshBasicMaterial({map: tekrar(T.kagit_c, 5, 1.6), color: new THREE.Color(0xffa860).multiplyScalar(1.1)}));
	odaIsik.position.set(KX + 2.5, 1.375, KZ + 2);
	odaIsik.rotation.y = -Math.PI / 2;
	kor.add(odaIsik);

	/* ---------- ODA 307: kapı z=-2.5 duvarında, pencere z=+2.5 duvarında ---------- */
	const oda = new THREE.Scene();
	oda.fog = new THREE.FogExp2(0x0a0908, 0.03);
	const PX = -0.95, MX = 0.05, MZ = 0.95, MY = 0.74; // kapı x, masa merkezi
	const odaKapi = kapiKanadi(false);
	{
		const y = new Yigin(1.7), a = new Yigin(1.4), s = new Yigin(3), d = new Yigin();
		const h = 2.75;
		y.kutu(kagit, [0.1, h, 5], [-2.25, h / 2, 0]).kutu(kagit, [0.1, h, 5], [2.25, h / 2, 0]);
		y.kutu(kagit, [2.2 + PX - 0.45, h, 0.1], [(-2.2 + PX - 0.45) / 2, h / 2, -2.55]).kutu(kagit, [2.2 - PX - 0.45, h, 0.1], [(2.2 + PX + 0.45) / 2, h / 2, -2.55]).kutu(kagit, [0.9, h - 2.1, 0.1], [PX, (h + 2.1) / 2, -2.55]);
		// pencereli duvar: boşluk x -0.25..1.05, y 0.75..2.25
		y.kutu(kagit, [1.95, h, 0.1], [-1.225, h / 2, 2.55]).kutu(kagit, [1.15, h, 0.1], [1.625, h / 2, 2.55]).kutu(kagit, [1.3, 0.75, 0.1], [0.4, 0.375, 2.55]).kutu(kagit, [1.3, 0.5, 0.1], [0.4, 2.5, 2.55]);
		for (const x of [-0.25, 0.4, 1.05]) a.kutu(ahsap, [0.07, 1.5, 0.07], [x, 1.5, 2.53]);
		for (const yy of [0.77, 1.8, 2.24]) a.kutu(ahsap, [1.36, 0.06, 0.07], [0.4, yy, 2.53]);
		a.kutu(ahsap, [1.55, 0.05, 0.2], [0.4, 0.73, 2.44]);
		for (const [x, z, bx, bz] of [[-2.19, 0, 0.03, 5], [2.19, 0, 0.03, 5], [0.4, 2.49, 4.4, 0.03], [0.85, -2.49, 2.7, 0.03]]) a.kutu(ahsap, [bx, 0.16, bz], [x, 0.08, z]);
		kasa(a, PX, -2.49, 0);
		for (let i = 0; i < 28; i++) a.kutu(parke, [0.154, 0.04, 5.2], [-2.15 + i * 0.16, -0.02 - (i % 3) * 0.0012, 0]);
		s.kutu(siva, [4.6, 0.1, 5.2], [0, h + 0.05, 0]);
		// yatak
		d.ekle(battaniye, new RoundedBoxGeometry(1.0, 0.24, 1.95, 5, 0.09), [1.62, 0.5, -1.35]).ekle(carsaf, new RoundedBoxGeometry(1.03, 0.1, 0.5, 4, 0.045), [1.62, 0.6, -0.72]);
		d.ekle(carsaf, new RoundedBoxGeometry(0.72, 0.17, 0.4, 6, 0.08), [1.62, 0.7, -2.12], [0.2, 0, 0]);
		for (const z of [-2.4, -0.33]) {
			for (const x of [1.1, 2.12]) d.cubuk(pirinc, [x, 0, z], [x, z < -1 ? 1.2 : 0.85, z], 0.02, 0.02, 12).ekle(pirinc, new THREE.SphereGeometry(0.035, 14, 10), [x, z < -1 ? 1.22 : 0.87, z]);
			d.cubuk(pirinc, [1.1, z < -1 ? 1.1 : 0.78, z], [2.12, z < -1 ? 1.1 : 0.78, z], 0.014);
			for (let i = 1; i < 6; i++) d.cubuk(pirinc, [1.1 + i * 0.17, 0.35, z], [1.1 + i * 0.17, z < -1 ? 1.1 : 0.78, z], 0.008);
		}
		// masa, sandalye
		a.ekle(ahsap, new RoundedBoxGeometry(1.25, 0.04, 0.72, 3, 0.012), [MX, MY - 0.02, MZ]).kutu(ahsap, [1.12, 0.09, 0.6], [MX, MY - 0.085, MZ]);
		for (const x of [-0.55, 0.55]) for (const z of [-0.29, 0.29]) a.cubuk(ahsap, [MX + x, 0, MZ + z], [MX + x, MY - 0.04, MZ + z], 0.02, 0.032, 12);
		oda.add(y.bitir(), a.bitir(), s.bitir(), d.bitir());
	}
	odaKapi.position.set(PX - 0.45, 0, -2.5);
	oda.add(odaKapi);

	// gazete: Keller'in bakış yönüne (+Z) düz durur
	const GX = MX - 0.04, GZ = MZ - 0.05, GW = 0.4, GH = 0.56;
	const gazM = new THREE.MeshStandardMaterial({map: T.gazete, roughness: 0.9, side: D});
	const gaz = new THREE.Mesh(yuzey(40, 50, (u, w) => {
		const kiv = 0.006 * Math.sin(u * 5 + 0.6) * Math.sin(w * 4) + 0.0035 * Math.abs(w - 0.5) + 0.02 * ss(0.9, 1.05, u) * (1 - w) + 0.002 * Math.sin(u * 23 + w * 9);
		return [-(u - 0.5) * GW, 0.004 + Math.max(0, kiv + 0.004), (w - 0.5) * GH];
	}), gazM);
	gaz.position.set(GX, MY, GZ);
	gaz.rotation.y = 0.06;
	gaz.castShadow = gaz.receiveShadow = true;
	oda.add(gaz);

	// masa lambası, bardak, küllük, çalar saat, telefon
	const LX = MX + 0.44, LZ = MZ + 0.16;
	const saat = new THREE.Group(), bardakM = new THREE.Group(); // bardak ayrı durur: 1. bölümün sonunda kırılır
	const ibre: THREE.Object3D[] = [];
	{
		const d = new Yigin();
		d.ekle(pirinc, new THREE.CylinderGeometry(0.075, 0.085, 0.025, 28), [LX, MY + 0.0125, LZ]).cubuk(pirinc, [LX, MY, LZ], [LX, MY + 0.33, LZ], 0.011, 0.009, 14);
		d.ekle(pirinc, new THREE.SphereGeometry(0.028, 18, 12), [LX, MY + 0.12, LZ]);
		d.ekle(abajur, new THREE.CylinderGeometry(0.075, 0.155, 0.19, 40, 1, true), [LX, MY + 0.4, LZ]);
		d.ekle(ampul, new THREE.SphereGeometry(0.026, 14, 10), [LX, MY + 0.37, LZ]);
		// telefon (çevirmeli)
		const tel = new THREE.MeshStandardMaterial({color: 0x060606, roughness: 0.18}), tx = MX - 0.42, tz = MZ + 0.14;
		d.ekle(tel, new THREE.CylinderGeometry(0.075, 0.125, 0.09, 4, 1).rotateY(Math.PI / 4), [tx, MY + 0.05, tz], [0, 0.25, 0]);
		d.ekle(tel, new THREE.CapsuleGeometry(0.017, 0.17, 6, 14), [tx, MY + 0.128, tz + 0.03], [0, 0.25, Math.PI / 2]);
		for (const k of [-1, 1]) d.ekle(tel, new THREE.CylinderGeometry(0.03, 0.026, 0.035, 18), [tx + k * 0.093 * 0.97, MY + 0.113, tz + 0.03 - k * 0.093 * 0.25]);
		d.ekle(pirinc, new THREE.TorusGeometry(0.038, 0.004, 8, 30), [tx - 0.015, MY + 0.082, tz - 0.07], [-0.75, 0.25, 0]);
		// küllük ve sönmüş izmarit
		const cam = new THREE.MeshPhysicalMaterial({color: 0xaab8b4, roughness: 0.05, transparent: true, opacity: 0.12, side: D, envMapIntensity: 2.5, depthWrite: false});
		const by = new Yigin();
		by.ekle(cam, new THREE.LatheGeometry([[0, 0.004], [0.03, 0.004], [0.034, 0.02], [0.036, 0.1], [0.033, 0.1], [0.031, 0.02], [0, 0.014]].map(([a, b]) => new THREE.Vector2(a, b)), 32), [MX + 0.27, MY, MZ - 0.17]);
		bardakM.add(by.bitir());
		oda.add(d.bitir(), bardakM);
		const s = new Yigin();
		s.ekle(pirinc, new THREE.CylinderGeometry(0.058, 0.058, 0.04, 40, 1, false).rotateX(Math.PI / 2), [0, 0.075, 0.002]);
		s.ekle(pirinc, new THREE.TorusGeometry(0.056, 0.006, 10, 40), [0, 0.075, -0.02]);
		s.ekle(new THREE.MeshStandardMaterial({map: T.kadran, roughness: 0.6}), new THREE.CircleGeometry(0.053, 40), [0, 0.075, -0.0195], [0, Math.PI, 0]);
		for (const k of [-1, 1]) s.cubuk(pirinc, [k * 0.03, 0.03, 0], [k * 0.045, 0, 0], 0.006).ekle(pirinc, new THREE.SphereGeometry(0.022, 18, 10, 0, 6.3, 0, 1.5), [k * 0.03, 0.135, 0], [0, 0, -k * 0.5]);
		saat.add(s.bitir());
		for (const [b, e, z] of [[0.026, 0.0052, -0.021], [0.04, 0.0036, -0.022], [0.042, 0.0013, -0.0235]] as V3[]) {
			const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(e, b * 1.2, 0.0008), demir);
			m.position.y = b * 0.45;
			g.add(m);
			g.position.set(0, 0.075, z);
			saat.add(g);
			ibre.push(g);
		}
		saat.position.set(MX + 0.27, MY, MZ + 0.2);
		saat.rotation.y = 0.12;
		oda.add(saat);
	}
	// pencerenin dışı: yağmurlu cam ve neon
	const disari = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.ShaderMaterial({
		uniforms: {uT: {value: 0}, uN: {value: 1}, uF: {value: 0}, uD: {value: T.damla_n}, uG: {value: T.gurultu}},
		vertexShader: 'varying vec2 vU; void main(){vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
		fragmentShader: `varying vec2 vU; uniform float uT,uN,uF; uniform sampler2D uD,uG;
void main(){ vec2 d=texture2D(uD,vU*vec2(1.3,1.5)).xy*2.-1.;
 float yol=texture2D(uG,vec2(vU.x*2.2,.3)).b; float ak=smoothstep(.62,.75,texture2D(uG,vec2(vU.x*3.1+.02*sin(vU.y*16.),vU.y*.22+uT*(.05+.12*yol))).g);
 vec2 u=vU+d*.16+ak*.03; float n=exp(-pow(length((u-vec2(.93,.62))*vec2(1.,.7))*2.6,2.));
 vec3 c=mix(vec3(.010,.014,.022),vec3(.020,.028,.042),u.y);
 c+=vec3(1.,.05,.03)*n*.5*uN; c+=vec3(1.,.55,.2)*.22*exp(-pow(length((u-vec2(.25,.2))*vec2(1.,1.3))*5.,2.));
 c+=vec3(1.,.9,.7)*uF*(.12+.9*exp(-pow((u.x-(1.2-uF*.9))*3.,2.)))*smoothstep(1.,.1,u.y);
 c*=1.+ak*.5; c+=c*max(d.x+d.y,0.)*2.2; gl_FragColor=vec4(c,1.); }`,
	}));
	disari.position.set(0.4, 1.5, 2.56);
	disari.rotation.y = Math.PI;
	oda.add(disari);
	// kapının ardındaki koridor
	const korDuvar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.75), new THREE.MeshStandardMaterial({map: T.kagit_c, emissive: 0xffa050, emissiveMap: T.kagit_c, emissiveIntensity: 3.2}));
	korDuvar.position.set(PX, 1.375, -4.2);
	oda.add(korDuvar);

	const dolgu = new THREE.HemisphereLight(0x38424f, 0x2a1c12, 1.9);
	oda.add(dolgu);
	const lamba = new THREE.SpotLight(0xffb066, 1.7, 5, 0.95, 0.6, 1.6);
	lamba.position.set(LX, MY + 0.44, LZ);
	lamba.target.position.set(LX - 0.28, 0, LZ - 0.22);
	const tavan = new THREE.SpotLight(0xffa860, 7, 5, 0.6, 0.9, 1.6);
	tavan.position.set(LX, MY + 0.35, LZ);
	tavan.target.position.set(LX, 3, LZ);
	const yayilan = new THREE.PointLight(0xff9c50, 3.6, 7, 1.6);
	yayilan.position.set(LX + 0.1, 1.8, LZ - 0.1);
	const kapidan = new THREE.SpotLight(0xffb06a, 75, 9, 0.42, 0.7, 1.6);
	kapidan.position.set(PX - 0.1, 2.35, -4.1);
	kapidan.target.position.set(PX - 0.1, 0, -1.3);
	const neon = new THREE.SpotLight(NEON, 11, 8, 0.8, 0.8, 1.5);
	neon.position.set(1.0, 1.75, 3.2);
	neon.target.position.set(-0.3, 0.9, -1.5);
	const sekme = new THREE.PointLight(0xffc890, 0, 2.5, 1.8); // gazeteden yüze vuran ışık
	sekme.position.set(GX + 0.12, MY + 0.12, GZ - 0.05);
	oda.add(sekme);
	const farI = new THREE.SpotLight(0xffe2b0, 0, 12, 0.65, 0.5, 1.2);
	farI.position.set(0.4, 1.75, 5);
	oda.add(lamba, lamba.target, tavan, tavan.target, yayilan, kapidan, kapidan.target, neon, neon.target, farI, farI.target);
	for (const l of [lamba, kapidan, neon, farI]) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.01; l.shadow.radius = 4; l.shadow.camera.near = 0.06; }
	const konik = huzme(0xffa860, 0.45, 0.14, 0.42, 0.045);
	konik.position.set(LX, MY + 0.4, LZ);
	const lH = haleYap(TUNGSTEN, 1.0, 0.09);
	lH.position.set(LX, MY + 0.4, LZ);
	oda.add(konik, lH);

	const yolcu = yolcuYap(T);
	const kam = new THREE.PerspectiveCamera(45, W / H, 0.04, 60);
	const zincir = {kor: filmZinciri(gl, kor, kam, W, H), oda: filmZinciri(gl, oda, kam, W, H)};
	let hazir = false;

	const kur = (t: number) => {
		const e = (x: number, h = 1) => (Math.sin(t * 0.9 * h + x) * 0.6 + Math.sin(t * 2.1 * h + x * 3) * 0.4) * 0.006;
		const cam = (p: V3, b: V3, fov: number) => {
			kam.position.set(p[0] + e(1), p[1] + e(2), p[2] + e(3));
			kam.fov = fov;
			kam.updateProjectionMatrix();
			kam.lookAt(b[0] + e(4), b[1] + e(5), b[2]);
			kam.updateMatrixWorld();
		};
		const tit = Math.sin(t * 17) * Math.sin(t * 41) * Math.sin(t * 5.3) > 0.28 ? 0.15 : 1;
		const S = t < IC.oda ? kor : oda;
		if (yolcu.kok.parent !== S) S.add(yolcu.kok);
		yolcu.kok.visible = true;
		let odak = 3, acik = 0.006, poz = 1.5;
		if (S === kor) {
			aplikler.forEach((a, i) => { const k = i === 1 ? tit : 1; a.l.intensity = 4.5 * k; a.m.emissiveIntensity = 2 * k; a.h.visible = k > 0.5; });
			levhaIsik.intensity = t < IC.levha ? 0 : 0.9;
			if (t < IC.levha) {
				const q = ss(IC.koridor, IC.levha, t);
				const p = yuru(t, [-0.12, 0, -1.9], 0, 5.35, IC.koridor - 0.6, 29.6);
				// kapıya dönüş: önce baş, sonra omuzlar, kalça ve sırayla ayaklar
				const h = 0.8, ay = (a: number) => ss(a, a + 0.32, t);
				p.basYon += 0.5 * otur(29.0, 29.6, t) * (1 - ss(29.7, 30.6, t) * 0.6);
				p.govde = p.govde! + 0.3 * otur(29.35, 29.95, t) * (1 - ss(29.9, 30.7, t));
				const dy = h * ss(29.55, 30.65, t);
				p.yon += dy;
				p.el.forEach((e) => e.sub(p.kalca).applyAxisAngle(v(0, 1, 0), -dy).add(p.kalca)); // kollar ve bavul gövdeyle döner
				p.ayakYon = [h * ay(30.15), h * ay(29.7)];
				p.ayak[1].y += 0.035 * Math.sin(Math.PI * clamp((t - 29.7) / 0.32));
				p.ayak[0].y += 0.035 * Math.sin(Math.PI * clamp((t - 30.15) / 0.32));
				p.ayak[1].z += 0.05 * ay(29.7); p.ayak[0].z -= 0.06 * ay(30.15);
				yolcu.guncelle(p);
				korKapi.rotation.y = -Math.PI / 2 + 0.2;
				cam([lerp(-0.32, -0.4, q), lerp(0.95, 1.2, q), lerp(1.0, -2.6, q)], [lerp(0.05, 0.12, q), lerp(1.2, 1.25, q), -9], 44);
				odak = lerp(3.2, 4.8, q);
			} else {
				const it = 0.18 * ss(32.35, 32.75, t) + 0.82 * ss(33.0, 34.5, t); // kapı önce takılır, sonra açılır
				korKapi.rotation.y = -Math.PI / 2 + 0.2 + it * 0.45;
				const p = yuru(t, [0.5 + 0.3 * it, 0, KZ + 0.4], 1.35);
				p.egik += 0.05 * it; // iterken ağırlığını verir
				korKapi.updateMatrixWorld();
				const n = v(0.73, 1.36, 0.062).applyMatrix4(korKapi.matrixWorld);
				p.el[0].lerp(n, otur(31.35, 32.25, t, 0.03)); p.el[0].y += 0.05 * Math.sin(Math.PI * clamp((t - 31.35) / 0.9));
				const kn = v(0, 0, 1).transformDirection(korKapi.matrixWorld); // avuç kapıya dayanır
				if (kn.x < 0) kn.negate();
				p.solEl = {parmak: v(0, 1, 0).addScaledVector(kn, 0.12).add(v(0, 0, 0.22)), avuc: kn, k: ss(31.4, 32.1, t)};
				yolcu.guncelle(p);
				cam([-0.4, 1.66, KZ - 0.5 + 0.05 * it], [KX, 1.5, KZ + 0.1], 36);
				odak = 1.35; acik = 0.005; poz = 1.9;
			}
		} else {
			const u = disari.material as THREE.ShaderMaterial;
			const ge = clamp((t - 61.1) / 2.6), gec = Math.sin(Math.PI * ge);
			u.uniforms.uT.value = t; u.uniforms.uN.value = tit; u.uniforms.uF.value = gec * 0.45;
			const yuzde = t >= IC.yuz && t < IC.saat; // yakın plan: ışık tek yandan, öbür yanak karanlıkta
			sekme.intensity = yuzde ? 0.05 : 0;
			dolgu.intensity = yuzde ? 0.9 : t < IC.pencere ? 1.9 : 5;
			yayilan.intensity = yuzde ? 1.7 : 3.6;
			yayilan.color.set(yuzde ? 0xffbf85 : 0xff9c50);
			yayilan.position.set(yuzde ? 0.78 : LX + 0.1, yuzde ? 1.52 : 1.8, yuzde ? 0.62 : LZ - 0.1);
			neon.intensity = (yuzde ? 5 : 11) * tit;
			farI.intensity = 2 * gec;
			farI.target.position.set(lerp(-2.4, 2.2, ge), 1.9, -1.5);
			const kapan = ss(41.6, 43, t);
			odaKapi.rotation.y = -lerp(0.65, 1.9, ss(34.6, 36.2, t)) * (1 - kapan * 0.97);
			ibre[0].rotation.z = ((20 + 10 / 60) / 12) * Math.PI * 2;
			ibre[1].rotation.z = ((10 + (t - 50) / 60) / 60) * Math.PI * 2;
			ibre[2].rotation.z = ((Math.floor(t) + ss(0, 0.12, t % 1)) / 60) * Math.PI * 2;
			kapidan.intensity = 75 * (1 - kapan);
			if (t < IC.gazete) {
				const p = yuru(t, [PX, 0, -2.96], Math.PI - 0.27, 3.3, 37, 41.7);
				// eşikte durup odaya bakar, yürürken gözü gazeteye takılır
				p.basYon += 0.32 * otur(35.1, 35.7, t) * (1 - ss(36.1, 36.8, t)) - 0.22 * otur(36.1, 36.8, t) * (1 - ss(37.2, 38.2, t));
				p.bas -= 0.24 * otur(39.6, 40.6, t);
				p.egik += 0.05 * ss(41.3, 42.4, t);
				yolcu.guncelle(p);
				const q = ss(38.2, 41.2, t); // adam yaklaşırken bakış gazeteye iner, yüz kadraj dışında kalır
				cam([lerp(0.14, 0.12, q), lerp(1.18, 1.26, q), lerp(2.44, 2.34, q)], [lerp(-0.2, 0.06, q), lerp(1.02, 0.5, q), lerp(-2.4, 0.5, q)], 52);
				odak = lerp(4.6, 1.35, ss(40.4, 42, t)); acik = 0.012; poz = 1.7;
			} else if (t < IC.yuz) {
				yolcu.kok.visible = false;
				const a = ss(43.2, 46.2, t), b = ss(47.2, 50.8, t), F = (x: number, y: number): V3 => [GX - (x - 0.5) * GW, MY, GZ + (0.5 - y) * GH];
				const h1 = F(0.5, 0.3), h2 = F(0.5, 0.2), h3 = F(0.72, 0.37);
				const hx = lerp(lerp(h1[0], h2[0], a), h3[0], b), hz = lerp(lerp(h1[2], h2[2], a), h3[2], b), r = lerp(lerp(1.3, 1.06, a), 0.6, b);
				cam([hx, MY + r, hz - r * 0.3], [hx, MY, hz], 38);
				odak = r * 1.044; acik = 0.004; poz = 1.25;
			} else if (t < IC.saat) {
				// yüz: gazeteyi okur, bir kez kırpar, başını kaldırır, gözleri saate kayar
				const p = yuru(t, [-0.06, 0, 0.2], Math.PI - 0.1), kalk = otur(52.95, 53.7, t, 0.05), kay = ss(54.02, 54.1, t);
				const irkil = ss(52.75, 53.0, t) * (1 - ss(53.3, 54.6, t)); // kısa nefes: omuzlar kalkar
				const sek = (k: number) => 0.022 * Math.sin(Math.floor(t * 2.3 + k) * 12.9 + k); // gözün küçük sıçramaları
				p.kalca.y += 0.007 * irkil; p.egik += 0.05 * (1 - kalk) - 0.02 * irkil;
				p.bas = lerp(-0.27, 0.02, kalk) + 0.012 * salin(t, 8);
				p.basYon = 0.13 * otur(54.12, 54.75, t) + 0.015 * salin(t, 9);
				p.basYat = 0.025 * ss(54.1, 54.9, t) + 0.01 * salin(t, 10);
				p.goz = [0.25 * kay - 0.09 * ss(54.2, 54.8, t) + sek(0), lerp(-0.3, -0.03, ss(52.85, 53.15, t)) + (1 - kalk) * 0.1 * ss(52.85, 53.1, t) - 0.12 * kay + sek(3) * 0.5];
				p.kirp = Math.max(0, 1 - (t < 53.8 ? (53.8 - t) / 0.09 : (t - 53.8) / 0.17)); // hızlı kapanır, yavaş açılır
				yolcu.guncelle(p);
				const q = ss(IC.yuz, IC.saat, t);
				cam([0.04, 1.585, lerp(1.16, 1.06, q)], [-0.045, 1.655, 0.25], 25);
				odak = lerp(0.8, 0.7, q); acik = 0.004; poz = 1.55;
			} else if (t < IC.pencere) {
				yolcu.kok.visible = false;
				const q = ss(IC.saat, IC.pencere, t);
				cam([MX + 0.2, MY + lerp(0.15, 0.13, q), MZ - lerp(0.24, 0.17, q)], [MX + 0.262, MY + 0.082, MZ + 0.2], 36);
				odak = lerp(0.4, 0.34, q); acik = 0.006; poz = 1.35;
			} else {
				const p = yuru(t, [-0.1, 0, 0.18], Math.PI - 0.1);
				p.bas = lerp(-0.3, 0.02, otur(60, 61, t)) + 0.012 * salin(t, 8);
				p.basYon += 0.22 * otur(61.3, 62.2, t) * (1 - ss(62.9, 64, t)); // geçen farı izler
				p.egik += 0.07 * (1 - ss(60.1, 61.3, t)); p.govde = 0.05 * ss(61.6, 62.6, t); // gazeteden pencereye başını kaldırır
				yolcu.guncelle(p);
				const q = ss(IC.pencere, IC.son, t);
				cam([lerp(-1.0, -0.85, q), 1.32, lerp(-2.3, -1.95, q)], [0.12, 1.22, 1.2], 45);
				odak = 2.4; acik = 0.006; poz = 1.8;
			}
		}
		gl.toneMappingExposure = poz;
		const z = S === kor ? zincir.kor : zincir.oda;
		z.ayar(t, odak, acik, ss(IC.koridor - 0.02, IC.koridor + 0.35, t) * (1 - ss(IC.son - 0.7, IC.son, t)));
		return z;
	};
	return {
		ciz(t: number) {
			if (!hazir) {
				hazir = true;
				kur(33); yolcu.kok.visible = false; cevreOrt(kor, v(0, 1.3, -6));
				kur(45); yolcu.kok.visible = false; cevreOrt(oda, v(0, 1.3, 0));
			}
			const z = kur(t);
			gl.shadowMap.needsUpdate = true;
			z.ciz();
		},
		birak() { zincir.kor.birak(); zincir.oda.birak(); },
		/** Sonraki bölümler odayı kendi kurucularıyla kullanır (bkz. bolum2.ts) */
		oda: {sahne: oda, kam, zincir: zincir.oda, kapi: odaKapi, yolcu, ibre, disari, bardak: bardakM, isik: {lamba, tavan, yayilan, kapidan, neon, dolgu, sekme}, yer: {PX, MX, MZ, MY, LX, LZ, GX, GZ, GW, GH}},
		hazirla() { if (hazir) return; hazir = true; kur(45); yolcu.kok.visible = false; cevreOrt(oda, v(0, 1.3, 0)); },
	};
};

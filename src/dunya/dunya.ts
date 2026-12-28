import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {isikDurum, kamera, KESIM, SURE, TAKSI_X, taksiDurum, yolcuPoz} from './kurgu';
import {otelYap} from './otel';
import {LAMBALAR, sokakYap} from './sokak';
import {taksiYap} from './taksi';
import {haleYap, huzme, isikListesi, yagmurYap} from './yagmur';
import {Dokular, ss} from './yardimci';
import {yolcuYap} from './yolcu';
import {zeminYap} from './zemin';

const SODYUM = 0xff9a45, TUNGSTEN = 0xffb163, FARR = 0xffdcae, NEON = 0xff2412;

export const dunyaYap = (gl: THREE.WebGLRenderer, T: Dokular, W: number, H: number) => {
	gl.shadowMap.enabled = true;
	gl.shadowMap.type = THREE.PCFShadowMap;
	gl.shadowMap.autoUpdate = false;
	gl.toneMapping = THREE.ACESFilmicToneMapping;
	gl.toneMappingExposure = 1.25;
	const sahne = new THREE.Scene();
	sahne.fog = new THREE.FogExp2(0x0c121a, 0.026);

	// kapalı akşam göğü
	const gok = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 24), new THREE.ShaderMaterial({
		side: THREE.BackSide, depthWrite: false, uniforms: {uG: {value: T.gurultu}},
		vertexShader: 'varying vec3 vP; void main(){vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
		fragmentShader: `varying vec3 vP; uniform sampler2D uG; void main(){ vec3 d=normalize(vP); float h=max(d.y,0.);
vec2 p=d.xz/(h+.22); float n=texture2D(uG,p*.09).r*.65+texture2D(uG,p*.23).g*.35;
vec3 c=mix(vec3(.0145,.0205,.029),vec3(.0045,.0075,.0135),smoothstep(0.,.75,h)); c*=mix(.5,1.75,smoothstep(.32,.7,n));
c=mix(vec3(.0125,.0165,.0225),c,smoothstep(0.,.22,h)); gl_FragColor=vec4(c,1.);} `,
	}));
	sahne.add(gok);

	const zemin = zeminYap(T, W / 2, H / 2), otel = otelYap(T), sokak = sokakYap(T), taksi = taksiYap(T), yolcu = yolcuYap(T);
	otel.kok.position.set(6.6, 0.15, 0);
	otel.kok.rotation.y = -Math.PI / 2;
	taksi.kok.position.x = TAKSI_X;
	sahne.add(zemin.grup, otel.kok, sokak.kok, taksi.kok, yolcu.kok);

	// --- ışıklar ---
	sahne.add(new THREE.HemisphereLight(0x4a6484, 0x14110e, 0.42));
	const ay = new THREE.DirectionalLight(0x5f7fa8, 0.3);
	ay.position.set(-20, 40, -12);
	sahne.add(ay);
	const L = isikListesi();
	const kayit = (i: number, p: THREE.Vector3, renk: number, g: number, yon?: THREE.Vector3, cos = -2) => {
		const c = new THREE.Color(renk);
		L.uLP.value[i].copy(p);
		L.uLC.value[i].set(c.r, c.g, c.b).multiplyScalar(g);
		if (yon) L.uLD.value[i].set(yon.x, yon.y, yon.z, cos);
	};
	const efekt = new THREE.Group(); // yansımaya girmeyen saçılım katmanı
	sahne.add(efekt);
	const ampuller = LAMBALAR.map(([x, y, z], i) => {
		const m = new THREE.MeshBasicMaterial({color: new THREE.Color(SODYUM).multiplyScalar(14)});
		const a = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10).scale(1.3, 0.45, 0.8), m);
		a.position.set(x, y - 0.04, z);
		const h = haleYap(SODYUM, 5.5, 0.55), k = huzme(SODYUM, 6.5, 0.2, 3.9, 0.085);
		h.position.copy(a.position);
		k.position.copy(a.position);
		sahne.add(a);
		efekt.add(h, k);
		return {m, h, k};
	});
	const spot = (i: number, guc: number, golge: boolean) => {
		const [x, y, z] = LAMBALAR[i], s = new THREE.SpotLight(SODYUM, guc, 45, 1.12, 0.75, 1.9);
		s.position.set(x, y - 0.12, z);
		s.target.position.set(x + Math.sign(-x) * 0.5, 0, z + (i === 1 ? 4 : -2.2));
		s.castShadow = golge;
		s.shadow.mapSize.set(2048, 2048);
		s.shadow.camera.near = 0.6;
		s.shadow.bias = -0.0006;
		s.shadow.normalBias = 0.02;
		s.shadow.radius = 3;
		sahne.add(s, s.target);
		kayit(i, s.position, SODYUM, guc * 0.045, s.target.position.clone().sub(s.position).normalize(), 0.42);
	};
	spot(0, 330, true);
	spot(1, 380, true);
	kayit(2, new THREE.Vector3(...LAMBALAR[2]), SODYUM, 9);

	const nokta = (renk: number, g: number, d: number, p: [number, number, number]) => {
		const l = new THREE.PointLight(renk, g, d, 1.8);
		l.position.set(...p);
		sahne.add(l);
		return l;
	};
	const fener = nokta(TUNGSTEN, 13, 14, [6.05, 2.62, -1.45]);
	const kapiIsik = nokta(TUNGSTEN, 11, 11, [5.55, 3.35, 0.1]);
	const neon = nokta(NEON, 26, 17, [5.35, 7.4, -3.75]);
	const kabinI = nokta(TUNGSTEN, 0, 3, [TAKSI_X, 1.1, 0.45]);
	const arkaI = nokta(0xff1a08, 0, 7, [TAKSI_X, 0.62, 2.5]);
	const far = new THREE.SpotLight(FARR, 150, 60, 0.42, 0.8, 1.7);
	sahne.add(far, far.target);
	const feH = haleYap(TUNGSTEN, 1.9, 0.5);
	feH.position.set(6.3, 2.69, -1.5);
	const neH = haleYap(NEON, 8.5, 0.16);
	neH.position.set(5.3, 7.55, -3.75);
	efekt.add(feH, neH);
	const farlar = [-0.6, -0.4, 0.4, 0.6].map((x) => {
		const h = haleYap(FARR, 1.5, 0.9);
		h.userData.x = x;
		efekt.add(h);
		return h;
	});
	const farK = [-0.5, 0.5].map((x) => {
		const k = huzme(FARR, 11, 0.07, 1.5, 0.05);
		k.rotation.x = Math.PI / 2 - 0.035;
		k.userData.x = x;
		efekt.add(k);
		return k;
	});
	const stopH = [-0.445, 0.445].map((x) => {
		const h = haleYap(0xff1a08, 1.2, 0.5);
		h.userData.x = x;
		efekt.add(h);
		return h;
	});
	// egzoz buharı
	const duman = Array.from({length: 16}, (_, i) => {
		const s = haleYap(0xffffff, 1, 1);
		s.userData.i = i;
		efekt.add(s);
		return s;
	});
	// taksinin altındaki temas gölgesi
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g2 = c.getContext('2d')!;
	g2.filter = 'blur(9px)';
	g2.fillStyle = '#000';
	g2.fillRect(22, 16, 84, 96);
	const temas = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5.4), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.8, depthWrite: false, fog: false}));
	temas.rotation.x = -Math.PI / 2;
	temas.position.y = 0.006;
	sahne.add(temas);

	const yagmur = yagmurYap(L);
	efekt.add(yagmur.grup);

	const kam = new THREE.PerspectiveCamera(50, W / H, 0.08, 260);

	// --- son işlem ---
	const rt = new THREE.WebGLRenderTarget(W, H, {type: THREE.HalfFloatType, samples: 4});
	rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
	const comp = new EffectComposer(gl, rt);
	comp.setPixelRatio(1);
	comp.setSize(W, H);
	comp.addPass(new RenderPass(sahne, kam));
	const dof = new ShaderPass(new THREE.ShaderMaterial({
		uniforms: {tDiffuse: {value: null}, tD: {value: null}, uO: {value: 5}, uA: {value: 0.01}, uN: {value: kam.near}, uF: {value: kam.far}, uR: {value: new THREE.Vector2(1 / W, 1 / H)}},
		vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
		fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse,tD; uniform float uO,uA,uN,uF; uniform vec2 uR;
float coc(vec2 u){ float z=texture2D(tD,u).r*2.-1.; z=2.*uN*uF/(uF+uN-z*(uF-uN)); return min(uA*abs(z-uO)/z*1920.,11.); }
void main(){ float c=coc(vUv); vec3 a=min(texture2D(tDiffuse,vUv).rgb,vec3(6.)); float w=1.;
 float jt=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832; float mx=max(c,uA*1920.*.55);
 if(mx>.7) for(int i=1;i<56;i++){ float r=sqrt(float(i)/56.)*min(mx,11.); float t=float(i)*2.39996+jt; vec2 u=vUv+vec2(cos(t),sin(t))*r*uR; float s=coc(u); float k=smoothstep(r-1.,r+1.,max(min(s,c*2.),0.)); a+=min(texture2D(tDiffuse,u).rgb,vec3(6.))*k; w+=k; }
 gl_FragColor=vec4(a/w,1.); }`,
	}));
	const dofRender = dof.render.bind(dof);
	dof.render = (r, w, rd, dt, m) => { dof.uniforms.tD.value = rd.depthTexture; dofRender(r, w, rd, dt, m); };
	comp.addPass(dof);
	comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.26, 0.7, 1.05));
	comp.addPass(new OutputPass());
	const film = new ShaderPass(new THREE.ShaderMaterial({
		uniforms: {tDiffuse: {value: null}, uT: {value: 0}, uK: {value: 1}},
		vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
		fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uT,uK;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){ vec2 d=vUv-.5; float r2=dot(d,d);
 vec3 c=vec3(texture2D(tDiffuse,vUv-d*r2*.006).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+d*r2*.006).b);
 float l=dot(c,vec3(.3,.59,.11));
 c=mix(vec3(l),c,.9); c+=vec3(-.006,.004,.013)*(1.-smoothstep(0.,.45,l)); c=mix(c,c*c*(3.-2.*c),.22);
 c*=1.-r2*.85;
 float g=h(gl_FragCoord.xy+fract(uT*7.31)*911.)+h(gl_FragCoord.xy*.5+fract(uT*3.17)*577.)-1.;
 c+=g*.028*(1.-l*.7);
 gl_FragColor=vec4(c*uK,1.); }`,
	}));
	comp.addPass(film);

	let cevre: THREE.Texture | null = null;
	const kur = (t: number) => {
		const d = taksiDurum(t), i = isikDurum(t), k = kamera(t);
		taksi.kok.position.z = d.z;
		taksi.guncelle({yol: d.z, kapi: d.kapi, fren: d.fren, sinyalAcik: d.sinyal, dalma: d.dalma, t});
		taksi.far.emissiveIntensity = 9;
		otel.guncelle(i);
		yolcu.kok.visible = t > KESIM.inis;
		if (yolcu.kok.visible) yolcu.guncelle(yolcuPoz(t));

		fener.intensity = 13 * i.fener;
		kapiIsik.intensity = 11 * i.fener;
		const nn = i.neon.reduce((a, b) => a + b, 0) / 4;
		neon.intensity = 26 * nn;
		neH.material.color.set(NEON).multiplyScalar(0.16 * nn);
		kabinI.intensity = 0.15 + 1.5 * d.icLamba;
		kabinI.position.z = d.z + 0.45;
		arkaI.intensity = 0.7 + 4.2 * d.fren;
		arkaI.position.z = d.z + 2.45;
		far.position.set(TAKSI_X, 0.66, d.z - 2.2);
		far.target.position.set(TAKSI_X, 0.1, d.z - 14);
		const kz = kam.position;
		kam.position.set(...k.pos);
		kam.fov = k.fov;
		kam.updateProjectionMatrix();
		kam.lookAt(...k.bak);
		kam.updateMatrixWorld();
		for (const h of farlar) {
			h.position.set(TAKSI_X + h.userData.x, 0.635, d.z - 2.2);
			const yuz = Math.max(0, h.position.z - kz.z) / h.position.distanceTo(kz), u = h.position.distanceTo(kz);
			h.scale.setScalar(0.9 + u * 0.085);
			h.material.color.set(FARR).multiplyScalar(0.42 * yuz ** 6);
		}
		for (const h of farK) { h.position.set(TAKSI_X + h.userData.x, 0.635, d.z - 2.15); h.rotation.x = Math.PI / 2 - 0.035; }
		for (const h of stopH) {
			h.position.set(TAKSI_X + h.userData.x, 0.675, d.z + 2.2);
			h.material.color.set(0xff1a08).multiplyScalar(kz.z > d.z + 2.2 ? 0.1 + 0.25 * d.fren : 0);
		}
		ampuller[2].m.color.set(SODYUM).multiplyScalar(14 * i.lamba3);
		ampuller[2].h.visible = ampuller[2].k.visible = i.lamba3 > 0.5;
		for (const s of duman) {
			const ph = t * 0.55 + s.userData.i / 16, y = ph % 1, n = Math.floor(ph) * 16 + s.userData.i, a = Math.sin(n * 12.9);
			s.visible = t > 9 && t < 18.5;
			s.position.set(TAKSI_X - 0.45 + a * 0.12 * y + 0.35 * y, 0.24 + y * 0.5, d.z + 2.25 + y * (0.9 + 0.3 * a));
			s.scale.setScalar(0.25 + y * 1.1);
			s.material.color.setRGB(0.1, 0.055, 0.045).multiplyScalar((1 - y) * ss(0, 0.12, y) * 0.75);
		}
		temas.position.set(TAKSI_X, 0.006, d.z);

		kayit(3, fener.position, TUNGSTEN, 1.6 * i.fener);
		kayit(4, neon.position, NEON, 2.4 * nn);
		kayit(5, new THREE.Vector3(TAKSI_X, 0.64, d.z - 2.3), FARR, 7, new THREE.Vector3(0, -0.035, -1), 0.93);
		kayit(6, arkaI.position, 0xff1a08, 0.25 + 1.1 * d.fren);
		const u = yagmur.u, yon = new THREE.Vector3();
		kam.getWorldDirection(yon);
		u.uT.value = t + 20;
		u.uPx.value = (2 * Math.tan((k.fov * Math.PI) / 360)) / H;
		u.uTaksi.value.set(TAKSI_X, 0, d.z);
		u.uMerkez.value.set(k.pos[0] + yon.x * 7, 4.2, k.pos[2] + yon.z * 7);
		zemin.ortak.uZaman.value = t + 20;
		dof.uniforms.uO.value = k.odak;
		dof.uniforms.uA.value = k.acik;
		gl.toneMappingExposure = t < KESIM.yaklasma ? 1.75 : t < KESIM.inis ? 1.25 : 1.6;
		film.uniforms.uT.value = t;
		film.uniforms.uK.value = ss(0, 0.9, t) * (1 - ss(SURE - 1.1, SURE - 0.1, t));
		return k;
	};

	const cevreYap = () => {
		// Sahnenin kendisi, metal ve camlar için ışık küresi olur
		kur(3);
		taksi.kok.visible = efekt.visible = temas.visible = false;
		gl.shadowMap.needsUpdate = true;
		const p = new THREE.PMREMGenerator(gl);
		cevre = p.fromScene(sahne, 0, 0.1, 250, {size: 256, position: new THREE.Vector3(TAKSI_X, 1.1, 0)}).texture;
		sahne.environment = cevre;
		sahne.environmentIntensity = 1;
		taksi.kok.visible = efekt.visible = temas.visible = true;
	};

	return {
		ciz(t: number) {
			if (!cevre) cevreYap();
			const k = kur(t);
			gl.shadowMap.needsUpdate = true;
			efekt.visible = temas.visible = false;
			zemin.yansit(gl, sahne, kam, k.yansimaY);
			efekt.visible = temas.visible = true;
			comp.render(1 / 24);
		},
		birak() {
			comp.dispose();
			sahne.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); });
		},
	};
};

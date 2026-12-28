import * as THREE from 'three';
import {rastgele} from './yardimci';

export const ISIK_N = 8;
/** Yağmur, sıçrama ve sis hüzmelerinin paylaştığı sahne ışığı listesi */
export const isikListesi = () => ({
	uLP: {value: Array.from({length: ISIK_N}, () => new THREE.Vector3(0, -99, 0))},
	uLC: {value: Array.from({length: ISIK_N}, () => new THREE.Vector3())},
	uLD: {value: Array.from({length: ISIK_N}, () => new THREE.Vector4(0, -1, 0, -2))},
});
const ISIK = `
uniform vec3 uLP[${ISIK_N}],uLC[${ISIK_N}]; uniform vec4 uLD[${ISIK_N}];
vec3 aydinlat(vec3 p,vec3 V){ vec3 c=vec3(.010,.014,.021);
  for(int i=0;i<${ISIK_N};i++){ vec3 L=p-uLP[i]; float d2=dot(L,L); vec3 l=L/sqrt(d2);
    float k=uLD[i].w<-1.?1.:smoothstep(uLD[i].w,mix(uLD[i].w,1.,.45),dot(l,uLD[i].xyz));
    float g=.35+2.2*pow(max(dot(l,V),0.),6.); // ileri saçılım
    c+=uLC[i]*k*g/(d2+.6);} return c; }`;
const HASH = 'vec3 h31(float p){vec3 a=fract(vec3(p)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xxy+a.yzz)*a.zyx);}';

export const yagmurYap = (L: ReturnType<typeof isikListesi>) => {
	const grup = new THREE.Group();
	const u = {...L, uT: {value: 0}, uPx: {value: 0.001}, uTaksi: {value: new THREE.Vector3()}, uMerkez: {value: new THREE.Vector3()}};
	const r = rastgele(5);
	const N = 11000;
	const g = new THREE.InstancedBufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
	g.setIndex([0, 1, 2, 0, 2, 3]);
	g.instanceCount = N;
	g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(N * 4).map(() => r()), 4));
	const damla = new THREE.Mesh(g, new THREE.ShaderMaterial({
		uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
		vertexShader: `${ISIK} attribute vec4 aS; uniform float uT,uPx; uniform vec3 uMerkez; varying vec4 vC; varying vec2 vU;
void main(){ vec3 B=vec3(15.,9.,17.); vec3 v=vec3(.75+aS.w*.3,-(8.+aS.w*2.),-.45);
  vec3 p=aS.xyz*B+v*uT; vec3 o=uMerkez-B*.5; p=mod(p-o,B)+o;
  vec3 V=p-cameraPosition; float d=length(V); V/=d;
  vec3 e=normalize(v); vec3 yan=normalize(cross(e,V));
  float w=max(.0011,uPx*d*.62); float a=.0011/w;
  vec3 q=p+yan*position.x*w-v*position.y*.019;
  vC=vec4(aydinlat(p,-V),a*smoothstep(.5,1.6,d)*exp(-d*.05)); vU=vec2(position.x,position.y);
  if(p.x>6.4||p.y<.0) vC=vec4(0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
		fragmentShader: `varying vec4 vC; varying vec2 vU; void main(){ float k=(1.-vU.x*vU.x)*sin(vU.y*3.1416); gl_FragColor=vec4(vC.rgb*1.5*k*vC.a,1.); }`,
	}));
	damla.frustumCulled = false;

	// sıçramalar: zemin + taksinin üstü
	const M = 1700;
	const s = new THREE.InstancedBufferGeometry();
	s.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
	s.setIndex([0, 1, 2, 0, 2, 3]);
	s.instanceCount = M;
	s.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(M).map((_, i) => i), 1));
	const sic = new THREE.Mesh(s, new THREE.ShaderMaterial({
		uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
		vertexShader: `${ISIK}${HASH} attribute float aI; uniform float uT; uniform vec3 uTaksi,uMerkez; varying vec4 vC; varying vec3 vU; varying float vS;
void main(){ vec3 h0=h31(aI+1.); float ph=uT*(4.2+h0.x*2.)+h0.y*9.; float k=floor(ph),f=ph-k; vec3 h=h31(aI*3.7+k*17.3);
  vec3 p; float b=1.;
  if(aI<340.){ vec2 q=h.xy*2.-1.; float y=abs(q.y+.05)<.27?1.40:(q.y<-.4?.84:.92); p=uTaksi+vec3(q.x*(y>1.?.56:.74),y,q.y*2.05); b=.75; }
  else { p=vec3(uMerkez.x+(h.x-.5)*11.,0.,uMerkez.z+(h.y-.5)*13.); if(abs(p.x)>3.55)p.y=.15; }
  vec3 V=normalize(p-cameraPosition); float d=distance(p,cameraPosition);
  vec3 yan=normalize(cross(V,vec3(0,1,0))); float bo=(.016+.03*h.z*h.z)*b;
  vec3 q=p+yan*position.x*bo*1.2+vec3(0,1,0)*position.y*bo*1.6;
  vC=vec4(aydinlat(p+vec3(0,.05,0),-V),exp(-d*.07)*(p.x>6.4?0.:1.)); vU=vec3(position.x,position.y,f); vS=h.x;
  gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
		fragmentShader: `varying vec4 vC; varying vec3 vU; varying float vS; void main(){ float f=vU.z; float h=4.*f*(1.-f); float a=0.;
  for(int i=0;i<6;i++){ float e=fract(sin(float(i)*12.99+vS*78.2)*437.5), e2=fract(e*91.7); float s=(float(i)-2.5)*.36+(e-.5)*.3; vec2 c=vec2(s*f*1.2,h*(.25+.6*e2)+.05); vec2 q=vU.xy-c; q.y*=.8; a+=smoothstep(.1,.0,length(q))*(.35+.65*e); }
  a+=.55*smoothstep(.09,.0,abs(length(vec2(vU.x,(vU.y-.04)*5.))-f*.95))*(1.-f);
  gl_FragColor=vec4(vC.rgb*a*(1.-f*.7)*vC.a*1.5,1.); }`,
	}));
	sic.frustumCulled = false;
	grup.add(damla, sic);
	return {grup, u};
};

/** Işık hüzmesi: yağmurlu havada saçılan koni */
export const huzme = (renk: THREE.ColorRepresentation, boy: number, r0: number, r1: number, guc: number) => {
	const g = new THREE.CylinderGeometry(r0, r1, boy, 40, 1, true).translate(0, -boy / 2, 0);
	const m = new THREE.ShaderMaterial({
		uniforms: {uR: {value: new THREE.Color(renk)}, uG: {value: guc}, uB: {value: boy}},
		transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
		vertexShader: 'varying vec3 vN,vV; varying float vY; void main(){ vY=-position.y; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
		fragmentShader: 'varying vec3 vN,vV; varying float vY; uniform vec3 uR; uniform float uG,uB; void main(){ float k=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float d=vY/uB; gl_FragColor=vec4(uR*uG*k*pow(1.-d,1.6)/(.35+d*3.),1.); }',
	});
	return new THREE.Mesh(g, m);
};

let hale: THREE.Texture | null = null;
export const haleYap = (renk: THREE.ColorRepresentation, boy: number, guc: number) => {
	if (!hale) {
		const n = 128, d = new Float32Array(n * n * 4);
		for (let i = 0; i < n * n; i++) {
			const x = ((i % n) + 0.5) / n * 2 - 1, y = (Math.floor(i / n) + 0.5) / n * 2 - 1, k = Math.max(0, 1 - Math.hypot(x, y));
			const v = k * k * 0.25 + k ** 7;
			d.set([v, v, v, 1], i * 4);
		}
		hale = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType);
		hale.magFilter = hale.minFilter = THREE.LinearFilter;
		hale.needsUpdate = true;
	}
	const s = new THREE.Sprite(new THREE.SpriteMaterial({map: hale, color: new THREE.Color(renk).multiplyScalar(guc), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false}));
	s.scale.setScalar(boy);
	return s;
};

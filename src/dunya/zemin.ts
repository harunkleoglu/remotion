import * as THREE from 'three';
import {Dokular, Yigin} from './yardimci';

/** Islak zemin: düzlemsel yansıma + su birikintisi maskesi + yağmur halkaları. */
export const zeminYap = (T: Dokular, en: number, boy: number) => {
	const hedef = new THREE.WebGLRenderTarget(en, boy, {
		type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
	});
	const ortak = {
		uYansima: {value: hedef.texture}, uMat: {value: new THREE.Matrix4()}, uZaman: {value: 0},
		uGurultu: {value: T.gurultu}, uYagmur: {value: 1},
	};
	const malzeme = (renk: THREE.Texture, nrm: THREE.Texture, metre: number, yol: boolean) => {
		const m = new THREE.MeshStandardMaterial({map: renk, roughness: 1, envMapIntensity: 0.25});
		m.onBeforeCompile = (s) => {
			Object.assign(s.uniforms, ortak, {uNrm: {value: nrm}, uMetre: {value: metre}});
			s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
				.replace('#include <fog_vertex>', '#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
			s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW; uniform sampler2D uYansima,uGurultu,uNrm; uniform mat4 uMat; uniform float uZaman,uMetre,uYagmur;
float gSu, gUst; vec3 gN;
vec2 h22(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
vec2 halka(vec2 p,float t){ // yağmur damlası halkaları
  vec2 n=vec2(0.); vec2 c=floor(p);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 g=c+vec2(i,j); vec2 h=h22(g); float ph=t*1.6+h.x*17.; float k=floor(ph), f=ph-k;
    vec2 q=g+h22(g+k*7.13)-p; float d=length(q); float r=f*1.15;
    float w=sin((d-r)*34.)*smoothstep(.13,0.,abs(d-r))*(1.-f)*(1.-f);
    n+=w*q/max(d,1e-3);
  } return n;}`)
			.replace('#include <map_fragment>', `
vec2 P=vW.xz; gUst=smoothstep(.5,.9,normalize(cross(dFdx(vW),dFdy(vW))).y*sign(1.));
gUst=1.;
vec3 taban=texture2D(map,P/uMetre).rgb;
float n1=texture2D(uGurultu,P*.052+.13).r, n2=texture2D(uGurultu,P*.21).g, n3=texture2D(uGurultu,P*.9).b;
float egim=${yol ? 'smoothstep(1.9,3.5,abs(P.x))*.17+smoothstep(.25,.0,abs(abs(P.x-2.1)-.7))*.05' : 'smoothstep(5.2,3.8,P.x)*.05'};
gSu=smoothstep(${yol ? '.53,.60' : '.58,.65'},n1*.75+n2*.22+n3*.05+egim);
${yol ? `float ser=smoothstep(.075,.06,abs(P.x))*step(fract(P.y/6.),.5)*smoothstep(.42,.56,n2*.5+n3*.5);
taban=mix(taban,vec3(.42,.41,.37),ser*.75);
float yama=smoothstep(.004,.0,abs(max(abs(P.x+1.4)-1.1,abs(P.y+1.)-1.9)));
taban*=mix(1.,.62,step(max(abs(P.x+1.4)-1.1,abs(P.y+1.)-1.9),0.))*(1.-.5*yama);` : ''}
taban*=mix(.62,.3,gSu);
diffuseColor.rgb*=taban;`)
			.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.42+.22*(n3-.5),.07,gSu);')
			.replace('#include <normal_fragment_maps>', `
vec2 nm=(texture2D(uNrm,P/uMetre).xy*2.-1.)*vec2(1.,-1.);
float yk=smoothstep(26.,5.,length(vW-cameraPosition));
vec2 hl=(halka(P*3.2,uZaman)+halka(P*5.1+4.7,uZaman*1.2)*.6)*yk*uYagmur;
gN=normalize(vec3(mix(nm*.85,hl*.34,gSu)+hl*.07,1.).xzy);
normal=normalize((viewMatrix*vec4(gN,0.)).xyz);`)
			.replace('#include <opaque_fragment>', `
{ vec4 q=uMat*vec4(vW,1.); vec2 uv=q.xy/q.w; float uzak=length(vW-cameraPosition);
  vec3 V=normalize(cameraPosition-vW); float r=mix(.5,.045,gSu);
  float ct=clamp(dot(V,normalize(mix(vec3(0,1,0),gN,.5))),0.,1.);
  float F=.022+.978*pow(1.-ct,5.);
  uv+=gN.xz*vec2(.09,.16)*mix(.55,1.,gSu)/(1.+uzak*.06);
  vec3 a=vec3(0.); float w=0.; float jit=h22(gl_FragCoord.xy).x;
  for(int i=0;i<9;i++){ float k=(float(i)+jit)/9.*2.-1.; float g=exp(-k*k*2.2);
    a+=textureLod(uYansima,uv+vec2(k*.006*sin(float(i)*2.4),k*.17)*r,r*5.+.2).rgb*g; w+=g; }
  outgoingLight+=min(a/w,vec3(14.))*F*mix(.62,1.,gSu);
}
#include <opaque_fragment>`);
		};
		m.customProgramCacheKey = () => 'zemin' + yol;
		return m;
	};
	const grup = new THREE.Group();
	const duz = (g: THREE.BufferGeometry, m: THREE.Material, p: [number, number, number]) => {
		const x = new THREE.Mesh(g, m);
		x.rotation.x = -Math.PI / 2;
		x.position.set(...p);
		x.receiveShadow = true;
		grup.add(x);
	};
	const yol = malzeme(T.asfalt_c, T.asfalt_n, 2.2, true), kal = malzeme(T.kaldirim_c, T.kaldirim_n, 2.4, false);
	duz(new THREE.PlaneGeometry(7.1, 170), yol, [0, 0, 10]);
	duz(new THREE.PlaneGeometry(12, 170), kal, [9.7, 0.15, 10]);
	duz(new THREE.PlaneGeometry(6, 170), kal, [-6.7, 0.15, 10]);
	const tas = new THREE.MeshStandardMaterial({map: T.siva_c, normalMap: T.siva_n, color: 0x8a8880, roughness: 0.4});
	const y = new Yigin(3);
	for (let z = -72; z < 90; z += 0.9) for (const s of [-1, 1]) y.kutu(tas, [0.17, 0.2, 0.888], [s * 3.62, 0.052 + 0.004 * Math.sin(z * 9), z]);
	grup.add(y.bitir());

	// Aynalanmış kamera
	const sanal = new THREE.PerspectiveCamera();
	const vp = new THREE.Vector4(), duzlem = new THREE.Plane(), q = new THREE.Vector4();
	const yansit = (gl: THREE.WebGLRenderer, sahne: THREE.Scene, kam: THREE.PerspectiveCamera, h: number) => {
		const w = kam.matrixWorld.elements;
		sanal.position.set(w[12], 2 * h - w[13], w[14]);
		const yon = new THREE.Vector3(-w[8], w[9], -w[10]), ust = new THREE.Vector3(w[4], -w[5], w[6]);
		sanal.up.copy(ust);
		sanal.lookAt(sanal.position.clone().add(yon));
		sanal.updateMatrixWorld();
		sanal.projectionMatrix.copy(kam.projectionMatrix);
		ortak.uMat.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
			.multiply(sanal.projectionMatrix).multiply(sanal.matrixWorldInverse);
		// eğik kırpma: zeminin altını çizme
		duzlem.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, h - 0.01, 0)).applyMatrix4(sanal.matrixWorldInverse);
		const c = new THREE.Vector4(duzlem.normal.x, duzlem.normal.y, duzlem.normal.z, duzlem.constant), pe = sanal.projectionMatrix.elements;
		q.set((Math.sign(c.x) + pe[8]) / pe[0], (Math.sign(c.y) + pe[9]) / pe[5], -1, (1 + pe[10]) / pe[14]);
		c.multiplyScalar(2 / c.dot(q));
		pe[2] = c.x; pe[6] = c.y; pe[10] = c.z + 1; pe[14] = c.w;
		sanal.projectionMatrixInverse.copy(sanal.projectionMatrix).invert();
		grup.visible = false;
		gl.getViewport(vp);
		const eski = gl.getRenderTarget();
		gl.setRenderTarget(hedef);
		gl.clear();
		gl.render(sahne, sanal);
		gl.setRenderTarget(eski);
		grup.visible = true;
	};
	return {grup, yansit, ortak};
};

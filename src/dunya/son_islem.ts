import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';

/** Alan derinliği, bloom, renk ve gren: bütün mekânlar aynı film görünümünü paylaşır. */
export const filmZinciri = (gl: THREE.WebGLRenderer, sahne: THREE.Scene, kam: THREE.PerspectiveCamera, W: number, H: number) => {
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
	return {
		ayar(t: number, odak: number, acik: number, parlaklik: number) {
			dof.uniforms.uO.value = odak;
			dof.uniforms.uA.value = acik;
			dof.uniforms.uN.value = kam.near;
			dof.uniforms.uF.value = kam.far;
			film.uniforms.uT.value = t;
			film.uniforms.uK.value = parlaklik;
		},
		ciz: () => comp.render(1 / 24),
		birak: () => comp.dispose(),
	};
};

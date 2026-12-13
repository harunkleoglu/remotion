// Render: npx remotion render Alarm3D out/alarm-3d-deneme.mp4 --gl=swangle (ekran kartı yok; WebGL yazılımla çizilir, ~0,5 sn/kare)
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {HookLines} from '../Semantic/Hooks';
import {SANS} from '../Kit/Look';

// 3D deneme (Three.js): "içerideki şafak". Kanaldaki Alarm videosunun dünyası, gerçek 3D olarak.
// Birimler metre. Komodin başlangıçta (0,0,0); yatak solda (−x), arka duvar z = −1.55.
export const SCENE3D_DUR = 18 * 30;

const ease = Easing.bezier(0.45, 0, 0.25, 1);
type V3 = [number, number, number];
type Key = [number, V3, V3]; // [t, kamera, bakış noktası]
const CAM: Key[] = [
	[0, [0.13, 0.72, 0.52], [-0.01, 0.645, 0.03]],
	[3, [0.1, 0.705, 0.44], [-0.01, 0.645, 0.03]],
	[7.5, [0.62, 0.98, 0.82], [-0.25, 0.62, -0.3]],
	[12, [1.0, 1.5, 2.6], [-0.68, 0.74, -0.6]],
	[14.6, [0.82, 1.44, 2.42], [-0.72, 0.76, -0.6]],
	[17.3, [0.13, 0.72, 0.52], [-0.01, 0.645, 0.03]],
];
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const camAt = (t: number): [V3, V3] => {
	if (t <= CAM[0][0]) return [CAM[0][1], CAM[0][2]];
	for (let i = 0; i < CAM.length - 1; i++) {
		const [t0, p0, l0] = CAM[i];
		const [t1, p1, l1] = CAM[i + 1];
		if (t <= t1) {
			const k = ease((t - t0) / (t1 - t0));
			return [lerp3(p0, p1, k), lerp3(l0, l1, k)];
		}
	}
	const last = CAM[CAM.length - 1];
	return [last[1], last[2]];
};
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** İçerideki şafak: 8,5 sn'de doğar, 15,5 sn'den sonra döngü için söner. */
const dawnAt = (t: number) => ramp(t, 8.5, 12.5) * (1 - ramp(t, 15.4, 17.2));

const CameraRig: React.FC<{t: number}> = ({t}) => {
	const camera = useThree((s) => s.camera);
	const [p, l] = camAt(t);
	camera.position.set(...p);
	camera.lookAt(...l);
	camera.updateMatrixWorld();
	return null;
};

// ---------- Dokular (canvas) ----------
const useCanvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) =>
	useMemo(() => {
		const cv = document.createElement('canvas');
		cv.width = w;
		cv.height = h;
		draw(cv.getContext('2d')!);
		const tex = new THREE.CanvasTexture(cv);
		tex.colorSpace = THREE.SRGBColorSpace;
		return tex;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

const radial = (c: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, r: number, stops: [number, string][]) => {
	const g = c.createRadialGradient(cx, cy, 0, cx, cy, r);
	stops.forEach(([o, col]) => g.addColorStop(o, col));
	c.fillStyle = g;
	c.fillRect(0, 0, w, h);
};

// ---------- 7 segmentli saat ----------
const SEG: Record<string, string> = {'0': 'abcdef', '5': 'acdfg', '9': 'abcdfg', '6': 'acdefg'};
const DW = 0.026;
const DH = 0.05;
const ST = 0.0058;
const SEGS: Record<string, [number, number, number, number]> = {
	a: [0, DH / 2 - ST / 2, DW - ST, ST],
	g: [0, 0, DW - ST, ST],
	d: [0, -DH / 2 + ST / 2, DW - ST, ST],
	f: [-DW / 2 + ST / 2, DH / 4, ST, DH / 2 - ST],
	b: [DW / 2 - ST / 2, DH / 4, ST, DH / 2 - ST],
	e: [-DW / 2 + ST / 2, -DH / 4, ST, DH / 2 - ST],
	c: [DW / 2 - ST / 2, -DH / 4, ST, DH / 2 - ST],
};
const LIT = new THREE.MeshBasicMaterial({color: new THREE.Color('#ff2a12').multiplyScalar(1.15), toneMapped: false});
const UNLIT = new THREE.MeshBasicMaterial({color: '#160405'});

const Digit: React.FC<{ch: string; x: number}> = ({ch, x}) => (
	<group position={[x, 0, 0]} rotation={[0, 0, 0]}>
		{Object.entries(SEGS).map(([k, [sx, sy, w, h]]) => (
			<mesh key={k} position={[sx + sy * 0.1, sy, 0]} material={SEG[ch].includes(k) ? LIT : UNLIT} visible={SEG[ch].includes(k)}>
				<boxGeometry args={[w, h, 0.0012]} />
			</mesh>
		))}
	</group>
);

const AlarmClock: React.FC<{t: number}> = ({t}) => {
	const body = useMemo(() => new RoundedBoxGeometry(0.22, 0.09, 0.08, 4, 0.016), []);
	const glow = useCanvasTex(256, 128, (c) => radial(c, 256, 128, 128, 64, 128, [[0, 'rgba(255,70,30,0.9)'], [0.35, 'rgba(255,50,20,0.35)'], [1, 'rgba(255,40,10,0)']]));
	const colon = (t % 1) < 0.5;
	return (
		<group position={[0.0, 0.645, 0.02]} rotation={[0, -0.18, 0]}>
			<mesh geometry={body} castShadow receiveShadow>
				<meshStandardMaterial color="#17171b" roughness={0.45} metalness={0.1} />
			</mesh>
			{/* ekran camı */}
			<mesh position={[0, 0, 0.0402]}>
				<planeGeometry args={[0.19, 0.064]} />
				<meshStandardMaterial color="#070304" roughness={0.55} metalness={0} />
			</mesh>
			<group position={[0, 0, 0.0412]}>
				<Digit ch="0" x={-0.07} />
				<Digit ch="5" x={-0.038} />
				<mesh position={[0, 0.011, 0]} material={colon ? LIT : UNLIT}>
					<boxGeometry args={[0.0058, 0.0058, 0.0012]} />
				</mesh>
				<mesh position={[-0.002, -0.011, 0]} material={colon ? LIT : UNLIT}>
					<boxGeometry args={[0.0058, 0.0058, 0.0012]} />
				</mesh>
				<Digit ch="5" x={0.038} />
				<Digit ch="9" x={0.07} />
			</group>
			{/* ekran parıltısı */}
			<mesh position={[0, 0, 0.046]}>
				<planeGeometry args={[0.36, 0.16]} />
				<meshBasicMaterial map={glow} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
			</mesh>
			{/* saatin kırmızısı komodine ve çevreye düşer */}
			<pointLight position={[0, -0.01, 0.2]} color="#ff3a1a" intensity={0.12} distance={1.6} decay={2} />
		</group>
	);
};

// ---------- Mobilya ----------
const Nightstand: React.FC = () => {
	const g = useMemo(() => new RoundedBoxGeometry(0.5, 0.6, 0.42, 4, 0.02), []);
	return (
		<group position={[0, 0.3, 0]}>
			<mesh geometry={g} castShadow receiveShadow>
				<meshStandardMaterial color="#4a3a2e" roughness={0.75} />
			</mesh>
			<mesh position={[0, 0.06, 0.211]}>
				<boxGeometry args={[0.44, 0.006, 0.004]} />
				<meshStandardMaterial color="#1a130e" />
			</mesh>
			<mesh position={[0, -0.02, 0.22]} castShadow>
				<sphereGeometry args={[0.014, 16, 12]} />
				<meshStandardMaterial color="#b49a78" roughness={0.3} metalness={0.7} />
			</mesh>
		</group>
	);
};

// Yorgan: altındaki beden, nefes, kenarlardan sarkma; içeriden doğan kehribar ışık (emissiveMap)
const DX0 = -1.98;
const DX1 = -0.42;
const DZ0 = -1.03;
const DZ1 = 0.62;
const Duvet: React.FC<{t: number; dawn: number}> = ({t, dawn}) => {
	const N = 56;
	const geom = useMemo(() => {
		const g = new THREE.BufferGeometry();
		const pos = new Float32Array((N + 1) * (N + 1) * 3);
		const uv = new Float32Array((N + 1) * (N + 1) * 2);
		const idx: number[] = [];
		for (let j = 0; j <= N; j++)
			for (let i = 0; i <= N; i++) {
				const k = j * (N + 1) + i;
				uv[k * 2] = i / N;
				uv[k * 2 + 1] = j / N;
				if (i < N && j < N) {
					const a = k;
					const b = k + 1;
					const c = k + N + 1;
					const d = c + 1;
					idx.push(a, c, b, b, c, d);
				}
			}
		g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
		g.setIndex(idx);
		return g;
	}, []);
	// her karede yüzeyi yeniden kur (nefes)
	const breath = Math.sin((t / 4.2) * Math.PI * 2);
	const pos = geom.getAttribute('position') as THREE.BufferAttribute;
	for (let j = 0; j <= N; j++)
		for (let i = 0; i <= N; i++) {
			const x = DX0 + ((DX1 - DX0) * i) / N;
			const z = DZ0 + ((DZ1 - DZ0) * j) / N;
			const cx = -1.2;
			const along = interpolate(z, [DZ0, -0.75, 0.25, 0.5], [0.55, 1, 0.75, 0.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
			const chest = Math.exp(-((z + 0.6) ** 2) / 0.05) * (1 + 0.06 * breath);
			const knee = Math.exp(-((z - 0.05) ** 2) / 0.02);
			const shoulder = Math.exp(-((z + 0.88) ** 2) / 0.012);
			const body = Math.exp(-((x - cx - 0.03 * Math.sin(z * 3)) ** 2) / (2 * 0.21 ** 2)) * (0.1 * along + 0.05 * chest + 0.035 * knee + 0.03 * shoulder);
			const fold = 0.011 * Math.sin(x * 15 + z * 5) * Math.sin(z * 8 - x * 3);
			const side = Math.max(0, Math.abs(x - cx) - 0.68);
			const front = Math.max(0, z - 0.52);
			let y = 0.515 + body + fold;
			y -= Math.min(0.28, side * 2.6) + Math.min(0.28, front * 2.6);
			const k = j * (N + 1) + i;
			pos.setXYZ(k, x - Math.sign(x - cx) * Math.min(0.06, side * 0.4), y, z);
		}
	pos.needsUpdate = true;
	geom.computeVertexNormals();

	const glow = useCanvasTex(256, 256, (c) => {
		c.fillStyle = '#000';
		c.fillRect(0, 0, 256, 256);
		const u = (-1.2 - DX0) / (DX1 - DX0);
		const v = (-0.5 - DZ0) / (DZ1 - DZ0);
		radial(c, 256, 256, u * 256, v * 256, 150, [[0, '#ffffff'], [0.25, '#c8c8c8'], [0.6, '#3a3a3a'], [1, '#000000']]);
	});
	glow.flipY = false;
	return (
		<mesh geometry={geom} castShadow receiveShadow>
			<meshStandardMaterial color="#b9b6c8" roughness={0.95} emissive="#ff9a4a" emissiveMap={glow} emissiveIntensity={dawn * 0.9} side={THREE.DoubleSide} />
		</mesh>
	);
};

const Bed: React.FC<{t: number; dawn: number}> = ({t, dawn}) => {
	const matt = useMemo(() => new RoundedBoxGeometry(1.42, 0.2, 2.0, 4, 0.05), []);
	const pillow = useMemo(() => new RoundedBoxGeometry(0.62, 0.12, 0.36, 6, 0.06), []);
	return (
		<group>
			<mesh position={[-1.2, 0.15, -0.5]} castShadow receiveShadow>
				<boxGeometry args={[1.52, 0.3, 2.1]} />
				<meshStandardMaterial color="#2f2620" roughness={0.8} />
			</mesh>
			<mesh geometry={matt} position={[-1.2, 0.4, -0.5]} castShadow receiveShadow>
				<meshStandardMaterial color="#cfcbc4" roughness={0.9} />
			</mesh>
			<mesh position={[-1.2, 0.55, -1.48]} castShadow receiveShadow>
				<boxGeometry args={[1.6, 1.1, 0.08]} />
				<meshStandardMaterial color="#2c241e" roughness={0.7} />
			</mesh>
			<mesh geometry={pillow} position={[-1.2, 0.565, -1.17]} rotation={[0.18, 0, 0]} castShadow receiveShadow>
				<meshStandardMaterial color="#dcd8d0" roughness={0.95} />
			</mesh>
			{/* yastıktaki baş: saçın yalnızca arkası görünür */}
			<mesh position={[-1.22, 0.625, -1.1]} scale={[1, 0.8, 1.05]} castShadow>
				<sphereGeometry args={[0.095, 32, 24]} />
				<meshStandardMaterial color="#2a1e16" roughness={0.85} />
			</mesh>
			<Duvet t={t} dawn={dawn} />
		</group>
	);
};

// Pencereli arka duvar (gerçek açıklık: ay ışığı içeri girer, kayıtların gölgesi yatağa düşer)
const WX0 = -1.05;
const WX1 = -0.15;
const WY0 = 1.05;
const WY1 = 2.15;
const WZ = -1.55;
const WallBox: React.FC<{x0: number; x1: number; y0: number; y1: number}> = ({x0, x1, y0, y1}) => (
	<mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, WZ]} receiveShadow castShadow>
		<boxGeometry args={[x1 - x0, y1 - y0, 0.1]} />
		<meshStandardMaterial color="#3a3e52" roughness={0.95} />
	</mesh>
);
const Room: React.FC = () => {
	const sky = useCanvasTex(256, 320, (c) => {
		const g = c.createLinearGradient(0, 0, 0, 320);
		g.addColorStop(0, '#060a1c');
		g.addColorStop(0.7, '#162048');
		g.addColorStop(1, '#2c2c62');
		c.fillStyle = g;
		c.fillRect(0, 0, 256, 320);
		for (let i = 0; i < 70; i++) {
			c.fillStyle = `rgba(220,228,255,${0.3 + random(`s${i}`) * 0.7})`;
			const r = random(`r${i}`) < 0.85 ? 0.8 : 1.6;
			c.beginPath();
			c.arc(random(`x${i}`) * 256, random(`y${i}`) * 230, r, 0, Math.PI * 2);
			c.fill();
		}
	});
	const mull = '#1c1d27';
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[9, 9]} />
				<meshStandardMaterial color="#2a2320" roughness={0.9} />
			</mesh>
			<WallBox x0={-3.5} x1={WX0} y0={0} y1={3.2} />
			<WallBox x0={WX1} x1={2.5} y0={0} y1={3.2} />
			<WallBox x0={WX0} x1={WX1} y0={0} y1={WY0} />
			<WallBox x0={WX0} x1={WX1} y0={WY1} y1={3.2} />
			{/* gece göğü */}
			<mesh position={[(WX0 + WX1) / 2, (WY0 + WY1) / 2, WZ - 0.6]}>
				<planeGeometry args={[2.2, 2.6]} />
				<meshBasicMaterial map={sky} toneMapped={false} />
			</mesh>
			{/* kayıtlar ve pervaz */}
			{[
				[(WX0 + WX1) / 2, (WY0 + WY1) / 2, 0.035, WY1 - WY0],
				[(WX0 + WX1) / 2, (WY0 + WY1) / 2, WX1 - WX0, 0.035],
				[(WX0 + WX1) / 2, WY0 + 0.02, WX1 - WX0 + 0.12, 0.05],
			].map(([x, y, w, h], i) => (
				<mesh key={i} position={[x, y, WZ + 0.03]} castShadow>
					<boxGeometry args={[w, h, 0.05]} />
					<meshStandardMaterial color={mull} roughness={0.8} />
				</mesh>
			))}
		</group>
	);
};

// Ay ışığı huzmesi + havada toz
const BEAM_FROM = new THREE.Vector3(-0.6, 1.6, -1.5);
const BEAM_TO = new THREE.Vector3(-1.05, 0.5, 0.05);
// Yumuşak huzme: kenarlarda (görüş açısına göre) ve boy boyunca sönümlenir.
const BEAM_MAT: THREE.ShaderMaterialParameters = {
	transparent: true,
	depthWrite: false,
	blending: THREE.AdditiveBlending,
	side: THREE.DoubleSide,
	vertexColors: true,
	uniforms: {uColor: {value: new THREE.Color('#5d78ff')}, uStrength: {value: 0.32}},
	vertexShader: `varying vec3 vN; varying vec3 vV; varying float vK;
		void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vK = color.r; gl_Position = projectionMatrix*mv; }`,
	fragmentShader: `uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vV; varying float vK;
		void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.5); gl_FragColor = vec4(uColor * f * vK * vK * uStrength, 1.0); }`,
};
const Beam: React.FC<{t: number}> = ({t}) => {
	const {geo, quat, mid} = useMemo(() => {
		const dir = new THREE.Vector3().subVectors(BEAM_TO, BEAM_FROM);
		const l = dir.length();
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
		const g = new THREE.CylinderGeometry(0.42, 0.7, l, 48, 1, true);
				// boy boyunca sönümlenen opaklık
		const colors = new Float32Array(g.getAttribute('position').count * 3);
		const p = g.getAttribute('position');
		for (let i = 0; i < p.count; i++) {
			const k = (p.getY(i) + l / 2) / l; // 0: hedef, 1: pencere
			const v = 0.25 + 0.75 * k;
			colors.set([v, v, v], i * 3);
		}
		g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
		return {geo: g, quat: q, mid: new THREE.Vector3().addVectors(BEAM_FROM, BEAM_TO).multiplyScalar(0.5)};
	}, []);
	const dust = useMemo(() => {
		const n = 320;
		const arr = new Float32Array(n * 3);
		return {n, arr};
	}, []);
	for (let i = 0; i < dust.n; i++) {
		const s = random(`d${i}`);
		const along = (s + t * 0.006 * (0.5 + random(`v${i}`))) % 1;
		const p = new THREE.Vector3().lerpVectors(BEAM_FROM, BEAM_TO, along);
		const r = 0.45 + 0.25 * along;
		p.x += (random(`x${i}`) - 0.5) * r * 1.3 + 0.03 * Math.sin(t * 0.4 + i);
		p.y += (random(`y${i}`) - 0.5) * r * 0.9 + 0.02 * Math.sin(t * 0.33 + i * 1.7);
		p.z += (random(`z${i}`) - 0.5) * r * 0.9;
		dust.arr.set([p.x, p.y, p.z], i * 3);
	}
	return (
		<group>
			<mesh geometry={geo} position={mid} quaternion={quat} renderOrder={2}>
				<shaderMaterial args={[BEAM_MAT]} />
			</mesh>
			<points renderOrder={3} key={Math.floor(t * 30)}>
				<bufferGeometry>
					<bufferAttribute attach="attributes-position" args={[dust.arr.slice(), 3]} />
				</bufferGeometry>
				<pointsMaterial size={0.007} color="#b8c6ff" transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation />
			</points>
		</group>
	);
};

const World: React.FC<{t: number}> = ({t}) => {
	const dawn = dawnAt(t);
	const moonTarget = useMemo(() => {
		const o = new THREE.Object3D();
		o.position.set(-1.1, 0.5, -0.2);
		return o;
	}, []);
	return (
		<>
			<color attach="background" args={['#04050b']} />
			<fog attach="fog" args={['#04050b', 3.2, 8]} />
			<CameraRig t={t} />
			<hemisphereLight args={['#2b3766', '#0b0807', 0.32]} />
			<primitive object={moonTarget} />
			<spotLight position={[-0.35, 2.75, -3.4]} target={moonTarget} color="#8aa2ff" intensity={38} angle={0.34} penumbra={0.55} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
			{/* içerideki şafak */}
			<pointLight position={[-1.2, 0.86, -0.5]} color="#ffa654" intensity={dawn * 1.6} distance={3.5} decay={2} />
			<pointLight position={[-1.2, 0.95, -1.0]} color="#ff9a50" intensity={dawn * 0.35} distance={2.5} decay={2} />
			<Room />
			<Bed t={t} dawn={dawn} />
			<Nightstand />
			<AlarmClock t={t} />
			<Beam t={t} />
		</>
	);
};

export const AlarmScene3D: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height, fps} = useVideoConfig();
	const t = frame / fps;
	const hook = 1 - ramp(t, 2.2, 2.7);
	const cap = ramp(t, 9.6, 10.2) * (1 - ramp(t, 13.8, 14.4));
	return (
		<AbsoluteFill style={{background: '#04050b'}}>
			<ThreeCanvas width={width} height={height} shadows camera={{fov: 40, near: 0.01, far: 30, position: [0.13, 0.72, 0.52]}} gl={{antialias: true}}>
				<World t={t} />
			</ThreeCanvas>
			{/* vinyet + gren */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.62) 100%)'}} />
			<AbsoluteFill style={{opacity: hook}}>
				<HookLines pre="ALARM 06:00'DA" lines={['SAAT 05:59.']} accent="UYANIKSIN." top={260} size={110} />
			</AbsoluteFill>
			<AbsoluteFill style={{opacity: cap, top: 1330, height: 'auto', alignItems: 'center'}}>
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 54, color: '#fff8ee', textShadow: '0 4px 24px rgba(0,0,0,0.9)', WebkitTextStroke: '6px rgba(0,0,0,0.5)', paintOrder: 'stroke fill'}}>
					<span style={{color: '#ffb86b'}}>İçeride</span> sabah çoktan başlıyor.
				</div>
			</AbsoluteFill>
			<Audio src={staticFile('alarm-oncesi/music.mp3')} volume={(f) => 0.7 * interpolate(f, [0, 10, SCENE3D_DUR - 30, SCENE3D_DUR], [0, 1, 1, 0], {extrapolateRight: 'clamp'})} />
		</AbsoluteFill>
	);
};

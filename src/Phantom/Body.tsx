// Kanepede oturan insan: kalça, gövde (kapüşonlu), boyun, baş, saç ve iki eklemli kol.
// Kişi +x yönüne bakar (sağ eli +z tarafında, kameraya yakın). Uyluklar World3D/Thigh'tan gelir.
// Kollar iki kemikli IK ile bilek hedefine uzanır; baş bakış noktasına döner.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {canvasTex, V3} from './World3D';

/** Kalça merkezi (iki uyluğun arası, oturağın üstü) */
export const HIP: V3 = [-0.27, 0.6, -0.61];
const SHOULDER_L: V3 = [0.0, 0.5, 0.2]; // gövde yerel; z işareti kola göre
const HEAD_L: V3 = [0.03, 0.715, 0];
const UPPER = 0.29;
const FORE = 0.27;

const v = (a: V3) => new THREE.Vector3(...a);
const torsoMatrix = (lean: number) => new THREE.Matrix4().makeRotationZ(lean).setPosition(...HIP);
const at = (lean: number, local: V3): V3 => {
	const p = v(local).applyMatrix4(torsoMatrix(lean));
	return [p.x, p.y, p.z];
};
export const shoulderAt = (lean: number, side: 1 | -1): V3 => at(lean, [SHOULDER_L[0], SHOULDER_L[1], SHOULDER_L[2] * side]);
export const headAt = (lean: number): V3 => at(lean, HEAD_L);

/** İki kemikli IK: omuz S, bilek hedefi W, dirsek yönü pole → [dirsek, ulaşılan bilek] */
const ik = (S: THREE.Vector3, W: THREE.Vector3, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] => {
	const d = W.clone().sub(S);
	const L = d.length();
	const dir = d.divideScalar(L || 1);
	const Lc = THREE.MathUtils.clamp(L, Math.abs(UPPER - FORE) + 0.01, UPPER + FORE - 0.002);
	const cosA = (UPPER * UPPER + Lc * Lc - FORE * FORE) / (2 * UPPER * Lc);
	const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
	const q = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
	const E = S.clone().add(dir.clone().multiplyScalar(UPPER * cosA)).add(q.multiplyScalar(UPPER * sinA));
	return [E, S.clone().add(dir.clone().multiplyScalar(Lc))];
};

const Y = new THREE.Vector3(0, 1, 0);
/** a'dan b'ye uzanan, uçları farklı kalınlıkta silindir */
const Seg: React.FC<{a: THREE.Vector3; b: THREE.Vector3; ra: number; rb: number; mat: THREE.Material}> = ({a, b, ra, rb, mat}) => {
	const geo = useMemo(() => new THREE.CylinderGeometry(rb, ra, 1, 24, 1, true), [ra, rb]);
	const d = b.clone().sub(a);
	const len = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(Y, d.normalize());
	const m = a.clone().add(b).multiplyScalar(0.5);
	return <mesh geometry={geo} material={mat} position={m} quaternion={q} scale={[1, len, 1]} castShadow receiveShadow />;
};
const Ball: React.FC<{p: THREE.Vector3 | V3; r: number; mat: THREE.Material; s?: V3}> = ({p, r, mat, s = [1, 1, 1]}) => (
	<mesh position={p instanceof THREE.Vector3 ? p : v(p)} material={mat} scale={s} castShadow receiveShadow>
		<sphereGeometry args={[r, 28, 20]} />
	</mesh>
);

// ---------- dokular ----------
const knitTex = (base: string) =>
	canvasTex(512, 512, (c) => {
		c.fillStyle = base;
		c.fillRect(0, 0, 512, 512);
		for (let y = 0; y < 512; y += 4)
			for (let x = 0; x < 512; x += 4) {
				const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
				const r = n - Math.floor(n);
				c.fillStyle = r > 0.5 ? `rgba(255,255,255,${(r - 0.5) * 0.09})` : `rgba(0,0,0,${(0.5 - r) * 0.16})`;
				c.fillRect(x, y, 4, 4);
			}
		// örgü sırası
		c.strokeStyle = 'rgba(0,0,0,0.12)';
		c.lineWidth = 1;
		for (let x = 0; x < 512; x += 6) {
			c.beginPath();
			c.moveTo(x, 0);
			c.lineTo(x, 512);
			c.stroke();
		}
	});

const useMats = () =>
	useMemo(() => {
		const k = knitTex('#5b3b44');
		k.wrapS = k.wrapT = THREE.RepeatWrapping;
		k.repeat.set(3, 3);
		return {
			hoodie: new THREE.MeshStandardMaterial({map: k, roughness: 0.97}),
			hoodieDark: new THREE.MeshStandardMaterial({color: '#3f2930', roughness: 0.97}),
			skin: new THREE.MeshStandardMaterial({color: '#a9735a', roughness: 0.55}),
			hair: new THREE.MeshStandardMaterial({color: '#17110e', roughness: 0.75}),
			denim: new THREE.MeshStandardMaterial({color: '#2b3f63', roughness: 0.92}),
		};
	}, []);

const Hand: React.FC<{wrist: THREE.Vector3; elbow: THREE.Vector3; side: 1 | -1; mat: THREE.Material}> = ({wrist, elbow, side, mat}) => {
	const palm = useMemo(() => {
		const g = new THREE.CapsuleGeometry(0.036, 0.075, 8, 20);
		g.rotateX(Math.PI / 2);
		return g;
	}, []);
	const thumb = useMemo(() => new THREE.CapsuleGeometry(0.0125, 0.035, 6, 12), []);
	const z = wrist.clone().sub(elbow).normalize();
	let x = new THREE.Vector3().crossVectors(Y, z);
	if (x.lengthSq() < 1e-4) x = new THREE.Vector3(1, 0, 0);
	x.normalize();
	const y = new THREE.Vector3().crossVectors(z, x);
	const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
	return (
		<group position={wrist} quaternion={q}>
			<mesh geometry={palm} material={mat} position={[0, 0, 0.065]} scale={[1.1, 0.48, 1]} castShadow receiveShadow />
			<mesh geometry={thumb} material={mat} position={[0.034 * side, -0.006, 0.045]} rotation={[Math.PI / 2 - 0.15, 0, -0.35 * side]} castShadow />
		</group>
	);
};

const Arm: React.FC<{lean: number; side: 1 | -1; wrist: V3; mats: ReturnType<typeof useMats>}> = ({lean, side, wrist, mats}) => {
	const S = v(shoulderAt(lean, side));
	const [E, W] = ik(S, v(wrist), new THREE.Vector3(-0.45, -1, 0.55 * side));
	return (
		<group>
			<Ball p={S} r={0.062} mat={mats.hoodie} />
			<Seg a={S} b={E} ra={0.058} rb={0.05} mat={mats.hoodie} />
			<Ball p={E} r={0.05} mat={mats.hoodie} />
			<Seg a={E} b={W} ra={0.049} rb={0.043} mat={mats.hoodie} />
			{/* manşet */}
			<Seg a={W.clone().lerp(E, 0.12)} b={W} ra={0.046} rb={0.046} mat={mats.hoodieDark} />
			<Hand wrist={W} elbow={E} side={side} mat={mats.skin} />
		</group>
	);
};

export const Body: React.FC<{lean: number; rw: V3; lw: V3; look: V3}> = ({lean, rw, lw, look}) => {
	const mats = useMats();
	const torso = useMemo(() => {
		const prof: [number, number][] = [
			[0.0, -0.03], [0.12, -0.02], [0.158, 0.04], [0.162, 0.12], [0.154, 0.2], [0.162, 0.28], [0.176, 0.36], [0.18, 0.43], [0.168, 0.49], [0.13, 0.535], [0.075, 0.565], [0.0, 0.575],
		];
		const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48);
		g.computeVertexNormals();
		return g;
	}, []);
	const collar = useMemo(() => new THREE.TorusGeometry(0.075, 0.032, 14, 40), []);
	const head = v(headAt(lean));
	const hq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(v(look), head, Y));
	// baş çok sert dönmesin: gövde yönüyle yarı yarıya karıştır
	const bodyQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(head.clone().add(new THREE.Vector3(1, -0.25, 0)), head, Y));
	const q = bodyQ.clone().slerp(hq, 0.85);
	return (
		<group>
			<group position={HIP} rotation={[0, 0, lean]}>
				{/* kalça (kot) */}
				<Ball p={[0, 0.02, 0]} r={0.17} mat={mats.denim} s={[0.9, 0.62, 1.12]} />
				{/* gövde (kapüşonlu): yumuşak torna profili, yanlara geniş */}
				<mesh geometry={torso} material={mats.hoodie} scale={[0.74, 1, 1.14]} castShadow receiveShadow />
				{/* kapüşon yakası ve sırttaki kapüşon */}
				<mesh geometry={collar} material={mats.hoodieDark} position={[-0.01, 0.56, 0]} rotation={[Math.PI / 2, 0.12, 0]} scale={[1, 1.15, 1]} castShadow />
				<Ball p={[-0.1, 0.5, 0]} r={0.1} mat={mats.hoodieDark} s={[0.6, 0.75, 1.3]} />
				{/* boyun */}
				<mesh material={mats.skin} position={[0.012, 0.6, 0]} castShadow>
					<cylinderGeometry args={[0.044, 0.05, 0.09, 20]} />
				</mesh>
			</group>
			{/* baş: yüz +z yönünde, bakış noktasına döner */}
			<group position={head} quaternion={q}>
				<Ball p={[0, 0, 0]} r={0.095} mat={mats.skin} s={[0.9, 1.1, 1]} />
				<Ball p={[0, -0.055, 0.035]} r={0.06} mat={mats.skin} s={[0.95, 0.75, 1]} />
				<Ball p={[0, -0.005, 0.093]} r={0.016} mat={mats.skin} s={[0.8, 1.3, 1]} />
				<Ball p={[0.087, 0, -0.008]} r={0.02} mat={mats.skin} s={[0.5, 1, 0.8]} />
				<Ball p={[-0.087, 0, -0.008]} r={0.02} mat={mats.skin} s={[0.5, 1, 0.8]} />
				{/* saç: üst ve arka */}
				<mesh material={mats.hair} position={[0, 0.012, -0.012]} rotation={[-0.55, 0, 0]} scale={[0.95, 1.12, 1.05]} castShadow>
					<sphereGeometry args={[0.1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
				</mesh>
				<Ball p={[0, 0.005, -0.035]} r={0.09} mat={mats.hair} s={[0.95, 1.06, 0.9]} />
			</group>
			{/* yüze yumuşak dolgu (televizyon / ekran yansıması) */}
			<pointLight position={[head.x + 0.45, head.y + 0.1, head.z + 0.25]} color="#8fa2ff" intensity={0.09} distance={1.0} decay={2} />
			<Arm lean={lean} side={1} wrist={rw} mats={mats} />
			<Arm lean={lean} side={-1} wrist={lw} mats={mats} />
		</group>
	);
};

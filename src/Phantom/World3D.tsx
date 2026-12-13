// Hayalet Titreşim: 3D dünya (Three.js). Render: --gl=swangle.
// Gece, loş oturma odası. Kanepede oturan birinin uyluğu (kot), önde sehpa ve üstünde telefon.
// Metafor "cepteki hayalet": kumaşın altında, telefonun yerinde parlayan camgöbeği silüet ve titreşim halkaları.
import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, random} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type V3 = [number, number, number];
export const GHOST = '#5ff2ff';

// ---------- yardımcılar ----------
export const useFontsReady = () => {
	const [ready, setReady] = useState(false);
	const [handle] = useState(() => delayRender('fontlar'));
	useEffect(() => {
		Promise.all([document.fonts.load('400 160px Inter'), document.fonts.load('600 40px Inter')]).then(() => {
			setReady(true);
			continueRender(handle);
		});
	}, [handle]);
	return ready;
};

export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!);
	const t = new THREE.CanvasTexture(cv);
	if (srgb) t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};

export const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
	c.beginPath();
	c.moveTo(x + r, y);
	c.arcTo(x + w, y, x + w, y + h, r);
	c.arcTo(x + w, y + h, x, y + h, r);
	c.arcTo(x, y + h, x, y, r);
	c.arcTo(x, y, x + w, y, r);
	c.closePath();
};

export const CameraRig: React.FC<{pos: V3; look: V3; fov?: number}> = ({pos, look, fov}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	camera.position.set(...pos);
	camera.lookAt(...look);
	if (fov && camera.fov !== fov) {
		camera.fov = fov;
		camera.updateProjectionMatrix();
	}
	camera.updateMatrixWorld();
	return null;
};

// ---------- telefon ----------
export const PHONE = {w: 0.074, h: 0.158, d: 0.0085};

const lockTex = (time: string, date: string, note: string) =>
	canvasTex(740, 1580, (c) => {
		const g = c.createLinearGradient(0, 0, 740, 1580);
		g.addColorStop(0, '#0b1230');
		g.addColorStop(0.55, '#141032');
		g.addColorStop(1, '#05050c');
		c.fillStyle = g;
		c.fillRect(0, 0, 740, 1580);
		const r = c.createRadialGradient(560, 1150, 0, 560, 1150, 700);
		r.addColorStop(0, 'rgba(90,70,200,0.35)');
		r.addColorStop(1, 'rgba(0,0,0,0)');
		c.fillStyle = r;
		c.fillRect(0, 0, 740, 1580);
		c.textAlign = 'center';
		c.fillStyle = 'rgba(235,240,255,0.92)';
		c.font = '400 40px Inter';
		c.fillText(date, 370, 250);
		c.font = '400 200px Inter';
		c.fillText(time, 370, 450);
		// boş bildirim alanı
		c.font = '600 34px Inter';
		c.fillStyle = 'rgba(235,240,255,0.55)';
		c.fillText(note, 370, 820);
		c.strokeStyle = 'rgba(235,240,255,0.18)';
		c.lineWidth = 2;
		rr(c, 70, 740, 600, 130, 36);
		c.stroke();
		// alt çubuk
		c.fillStyle = 'rgba(235,240,255,0.7)';
		rr(c, 250, 1520, 240, 10, 5);
		c.fill();
	});

export const Phone: React.FC<{
	position: V3;
	rotation?: V3;
	screen?: 'off' | 'lock';
	lock?: {time: string; date: string; note: string};
	/** Ekran dokusu (verilirse screen/lock yok sayılır) ve parlaklığı 0–1 */
	tex?: THREE.Texture | null;
	glow?: number;
	glowColor?: string;
}> = ({position, rotation = [0, 0, 0], screen = 'off', lock, tex: given, glow = 1, glowColor = '#9fb4ff'}) => {
	const body = useMemo(() => new RoundedBoxGeometry(PHONE.w, PHONE.d, PHONE.h, 6, 0.0035), []);
	const own = useMemo(() => (screen === 'lock' && lock ? lockTex(lock.time, lock.date, lock.note) : null), [screen, lock]);
	const tex = given !== undefined ? given : own;
	return (
		<group position={position} rotation={rotation}>
			<mesh geometry={body} castShadow receiveShadow>
				<meshStandardMaterial color="#1b1c22" roughness={0.35} metalness={0.6} />
			</mesh>
			{/* ekran: üst yüz (+y) */}
			<mesh position={[0, PHONE.d / 2 + 0.0002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<planeGeometry args={[PHONE.w - 0.004, PHONE.h - 0.004]} />
				<meshStandardMaterial color="#030306" roughness={0.08} metalness={0.2} />
			</mesh>
			{tex && glow > 0.001 ? (
				<mesh position={[0, PHONE.d / 2 + 0.0004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<planeGeometry args={[PHONE.w - 0.004, PHONE.h - 0.004]} />
					<meshBasicMaterial map={tex} transparent opacity={glow} toneMapped={false} />
				</mesh>
			) : null}
			{tex && glow > 0.001 ? <pointLight position={[0, 0.06, 0]} color={glowColor} intensity={0.12 * glow} distance={1.2} decay={2} /> : null}
		</group>
	);
};

// ---------- kot uyluk ----------
const denimTex = () =>
	canvasTex(1024, 1024, (c) => {
		c.fillStyle = '#2b3f63';
		c.fillRect(0, 0, 1024, 1024);
		// dimi örgü: çapraz ince çizgiler
		for (let i = -1024; i < 1024; i += 3) {
			c.strokeStyle = `rgba(${random(`a${i}`) > 0.5 ? '190,205,235' : '10,18,40'},${0.025 + random(`b${i}`) * 0.04})`;
			c.lineWidth = 2;
			c.beginPath();
			c.moveTo(i, 0);
			c.lineTo(i + 1024, 1024);
			c.stroke();
		}
		// soluk lekeler
		for (let i = 0; i < 160; i++) {
			const x = random(`x${i}`) * 1024;
			const y = random(`y${i}`) * 1024;
			const r = 20 + random(`r${i}`) * 90;
			const g = c.createRadialGradient(x, y, 0, x, y, r);
			g.addColorStop(0, `rgba(170,190,225,${0.05 + random(`o${i}`) * 0.07})`);
			g.addColorStop(1, 'rgba(170,190,225,0)');
			c.fillStyle = g;
			c.fillRect(x - r, y - r, r * 2, r * 2);
		}
		// cep dikişi (turuncu iplik, kesikli)
		c.strokeStyle = 'rgba(214,150,70,0.85)';
		c.lineWidth = 5;
		c.setLineDash([14, 9]);
		c.beginPath();
		c.moveTo(300, 120);
		c.bezierCurveTo(420, 300, 560, 360, 760, 330);
		c.stroke();
		c.beginPath();
		c.moveTo(285, 150);
		c.bezierCurveTo(405, 330, 545, 392, 760, 362);
		c.stroke();
		c.setLineDash([]);
	});

/** Uyluk: x ekseni boyunca uzanan kapsül (kalça −x, diz +x). */
export const THIGH = {pos: [0.1, 0.56, -0.5] as V3, r: 0.09, len: 0.42};
export const Thigh: React.FC = () => {
	const tex = useMemo(() => {
		const t = denimTex();
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		return t;
	}, []);
	const geo = useMemo(() => {
		const g = new THREE.CapsuleGeometry(THIGH.r, THIGH.len, 12, 48);
		g.rotateZ(Math.PI / 2);
		// biraz yassılt (oturan uyluk)
		const p = g.getAttribute('position');
		for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 0.82);
		g.computeVertexNormals();
		return g;
	}, []);
	const shin = useMemo(() => new THREE.CapsuleGeometry(0.068, 0.42, 10, 32), []);
	const shoe = useMemo(() => new RoundedBoxGeometry(0.1, 0.08, 0.26, 4, 0.035), []);
	const knee = THIGH.len / 2 + 0.03;
	const Leg: React.FC<{dz: number; main?: boolean}> = ({dz, main}) => (
		<group position={[THIGH.pos[0], THIGH.pos[1], THIGH.pos[2] + dz]}>
			<mesh geometry={geo} castShadow receiveShadow rotation={[main ? 0.25 : 0.1, 0, 0]}>
				<meshStandardMaterial map={tex} roughness={0.92} />
			</mesh>
			{/* baldır: dizden yere */}
			<mesh geometry={shin} position={[knee + 0.04, -0.27, 0.02]} rotation={[0, 0, 0.12]} castShadow receiveShadow>
				<meshStandardMaterial map={tex} roughness={0.92} />
			</mesh>
			<mesh geometry={shoe} position={[knee + 0.1, -0.52, 0.06]} castShadow receiveShadow>
				<meshStandardMaterial color="#1a1a1d" roughness={0.6} />
			</mesh>
		</group>
	);
	return (
		<group>
			<Leg dz={0} main />
			<Leg dz={-0.22} />
		</group>
	);
};

// ---------- cepteki hayalet ----------
const ghostTex = () =>
	canvasTex(256, 512, (c) => {
		c.clearRect(0, 0, 256, 512);
		c.shadowColor = 'rgba(255,255,255,1)';
		for (const [blur, a, lw] of [
			[40, 0.5, 16],
			[18, 0.8, 8],
			[0, 1, 4],
		] as [number, number, number][]) {
			c.shadowBlur = blur;
			c.strokeStyle = `rgba(255,255,255,${a})`;
			c.lineWidth = lw;
			rr(c, 48, 48, 160, 416, 26);
			c.stroke();
		}
		c.shadowBlur = 0;
		const g = c.createRadialGradient(128, 256, 0, 128, 256, 230);
		g.addColorStop(0, 'rgba(255,255,255,0.3)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = g;
		rr(c, 48, 48, 160, 416, 26);
		c.fill();
	});
const ringTex = () =>
	canvasTex(512, 512, (c) => {
		const g = c.createRadialGradient(256, 256, 200, 256, 256, 256);
		g.addColorStop(0, 'rgba(255,255,255,0)');
		g.addColorStop(0.55, 'rgba(255,255,255,0.9)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		c.fillStyle = g;
		c.fillRect(0, 0, 512, 512);
	});
let GT: THREE.Texture | null = null;
let RT: THREE.Texture | null = null;
export const ghostTexture = () => (GT ??= ghostTex());
export const ringTexture = () => (RT ??= ringTex());

export type Pulse = {t: number; s?: number};
/** Bir titreşim anından yayılan halka(lar): [yarıçap, opaklık][] */
export const ringsAt = (t: number, pulses: Pulse[], speed = 0.13, life = 1.4): [number, number][] => {
	const out: [number, number][] = [];
	for (const p of pulses) {
		const a = t - p.t;
		if (a < 0 || a > life) continue;
		const s = p.s ?? 1;
		for (const lag of [0, 0.22]) {
			const b = a - lag;
			if (b < 0) continue;
			out.push([0.04 + b * speed * (0.6 + 0.4 * s), Math.pow(1 - b / life, 1.6) * s * (lag ? 0.5 : 1)]);
		}
	}
	return out;
};
export const flashAt = (t: number, pulses: Pulse[]) => pulses.reduce((m, p) => (t >= p.t ? Math.max(m, Math.exp(-(t - p.t) * 4) * (p.s ?? 1)) : m), 0);

/** Uyluğun üst yüzü: yerel düzlem (x: uyluk boyunca, y: enine). Cep, x ≈ −0.06. */
export const THIGH_TOP: {pos: V3; rot: V3} = {pos: [THIGH.pos[0], THIGH.pos[1] + THIGH.r * 0.82 + 0.004, THIGH.pos[2] + 0.012], rot: [-Math.PI / 2 + 0.25, 0, 0]};

const ADD = {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false} as const;
export const SurfaceRing: React.FC<{x: number; y: number; r: number; o: number; color?: string}> = ({x, y, r, o, color = GHOST}) => (
	<mesh position={[x, y, 0]} renderOrder={6}>
		<planeGeometry args={[r * 2, r * 2]} />
		<meshBasicMaterial map={ringTexture()} color={color} opacity={o} {...ADD} />
	</mesh>
);

/** Uyluğun üstündeki hayalet telefon + halkalar. strength 0–1; color: camgöbeği → kehribar */
export const Ghost: React.FC<{strength: number; rings?: [number, number][]; color?: string; light?: boolean}> = ({strength, rings = [], color = GHOST, light = true}) => (
	<group position={THIGH_TOP.pos} rotation={THIGH_TOP.rot}>
		<group position={[-0.06, 0, 0]} rotation={[0, 0, 0.35]}>
			{strength > 0.001 ? (
				<mesh renderOrder={5}>
					<planeGeometry args={[0.1, 0.2]} />
					<meshBasicMaterial map={ghostTexture()} color={color} opacity={Math.min(1, strength)} {...ADD} />
				</mesh>
			) : null}
			{rings.map(([r, o], i) => (
				<SurfaceRing key={i} x={0} y={0} r={r} o={o * Math.min(1, Math.max(strength, 0.6))} color={color} />
			))}
			{light ? <pointLight position={[0, 0, 0.05]} color={color} intensity={0.05 * strength} distance={0.6} decay={2} /> : null}
		</group>
	</group>
);

// ---------- oda ----------
const woodTex = () =>
	canvasTex(1024, 512, (c) => {
		c.fillStyle = '#3d2a1e';
		c.fillRect(0, 0, 1024, 512);
		for (let i = 0; i < 90; i++) {
			const y = random(`w${i}`) * 512;
			c.strokeStyle = `rgba(${random(`c${i}`) > 0.5 ? '90,62,42' : '25,16,10'},${0.25 + random(`o${i}`) * 0.4})`;
			c.lineWidth = 1 + random(`l${i}`) * 3;
			c.beginPath();
			c.moveTo(0, y);
			for (let x = 0; x <= 1024; x += 32) c.lineTo(x, y + Math.sin(x * 0.01 + i) * 6);
			c.stroke();
		}
	});

const COUCH = {
	seat: new RoundedBoxGeometry(0.8, 0.2, 1.4, 4, 0.05),
	back: new RoundedBoxGeometry(0.24, 0.72, 1.4, 4, 0.08),
	arm: new RoundedBoxGeometry(0.9, 0.42, 0.18, 4, 0.07),
};
export const TABLE = {y: 0.45, x0: -0.25, x1: 0.85, z0: -0.32, z1: 0.32};
export const Room: React.FC<{bulb?: boolean}> = ({bulb = true}) => {
	const wood = useMemo(woodTex, []);
	return (
		<group>
			<color attach="background" args={['#05060a']} />
			<fog attach="fog" args={['#05060a', 1.6, 4.5]} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[8, 8]} />
				<meshStandardMaterial color="#1e1a18" roughness={0.95} />
			</mesh>
			{/* sehpa */}
			<mesh position={[(TABLE.x0 + TABLE.x1) / 2, TABLE.y - 0.02, 0]} castShadow receiveShadow>
				<boxGeometry args={[TABLE.x1 - TABLE.x0, 0.04, TABLE.z1 - TABLE.z0]} />
				<meshStandardMaterial map={wood} roughness={0.55} />
			</mesh>
			{[
				[TABLE.x0 + 0.05, TABLE.z0 + 0.05],
				[TABLE.x1 - 0.05, TABLE.z0 + 0.05],
				[TABLE.x0 + 0.05, TABLE.z1 - 0.05],
				[TABLE.x1 - 0.05, TABLE.z1 - 0.05],
			].map(([x, z], i) => (
				<mesh key={i} position={[x, (TABLE.y - 0.04) / 2, z]} castShadow>
					<boxGeometry args={[0.04, TABLE.y - 0.04, 0.04]} />
					<meshStandardMaterial color="#2a1c14" roughness={0.6} />
				</mesh>
			))}
			{/* kanepe: kişi +x yönüne bakar; arkalık −x'te, kanepe z boyunca uzanır */}
			<mesh position={[-0.2, 0.38, -1.05]} castShadow receiveShadow>
				<primitive object={COUCH.seat} attach="geometry" />
				<meshStandardMaterial color="#3b3a40" roughness={0.95} />
			</mesh>
			<mesh position={[-0.64, 0.74, -1.05]} rotation={[0, 0, 0.12]} castShadow receiveShadow>
				<primitive object={COUCH.back} attach="geometry" />
				<meshStandardMaterial color="#35343a" roughness={0.95} />
			</mesh>
			<mesh position={[-0.24, 0.58, -1.82]} castShadow receiveShadow>
				<primitive object={COUCH.arm} attach="geometry" />
				<meshStandardMaterial color="#323137" roughness={0.95} />
			</mesh>
			{/* sıcak abajur (kanepenin uzak ucu) + televizyonun soğuk ışığı (sağ ön) */}
			<pointLight position={[-0.5, 1.45, -1.7]} color="#ffb070" intensity={4.2} distance={4.5} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
			{bulb ? (
				<mesh position={[-0.5, 1.45, -1.7]}>
					<sphereGeometry args={[0.05, 16, 12]} />
					<meshBasicMaterial color="#ffd2a0" toneMapped={false} />
				</mesh>
			) : null}
			<directionalLight position={[1.5, 1.2, 2]} color="#6f86ff" intensity={0.9} />
			<hemisphereLight args={['#2c3858', '#0a0807', 0.45]} />
		</group>
	);
};

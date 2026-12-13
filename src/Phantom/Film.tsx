// Hayalet Titreşim: tek, sürekli 3D dünya. Her çekim aynı odaya farklı bir kameradan bakar.
// Zamanlar timing.ts'teki {işaretlerden}; hikâye: prompts/hayalet-titresim.md (Kapı 3).
import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {HookLines} from '../Semantic/Hooks';
import {SANS} from '../Kit/Look';
import {SmallLabel} from '../Wake/Shots';
import {T, VO_END} from './timing';
import {CameraRig, canvasTex, flashAt, Ghost, GHOST, ghostTexture, Phone, PHONE, Pulse, ringsAt, ringTexture, Room, rr, SurfaceRing, TABLE, Thigh, THIGH_TOP, useFontsReady, V3} from './World3D';

export const END = Math.round((VO_END + 0.98) * 30) / 30;
const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clampI = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clampI, easing: ease});
const win = (t: number, a: number, b: number, f = 0.3) => Math.min(ramp(t, a, a + f), 1 - ramp(t, b - f, b));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- dünyadaki sabit noktalar ----------
const PHONE_TABLE: V3 = [0.45, TABLE.y + PHONE.d / 2, -0.12];
const PHONE_TABLE_ROT: V3 = [0, 0.5, 0];
const PHONE_HAND: V3 = [0.4, 0.72, 0.05];
const PHONE_HAND_ROT: V3 = [0.95, 0.15, 0];
// cep (dünya koordinatı, yaklaşık)
const POCKET: V3 = (() => {
	const o = new THREE.Object3D();
	o.position.set(...THIGH_TOP.pos);
	o.rotation.set(...THIGH_TOP.rot);
	o.updateMatrixWorld();
	const v = new THREE.Vector3(-0.06, 0, 0).applyMatrix4(o.matrixWorld);
	return [v.x, v.y, v.z];
})();
const SKY: V3 = [0, 10, 0]; // takımyıldız sahnesi (odadan uzakta, karanlıkta)

// ---------- çekimler: [başlangıç, anahtarlar [t, kamera, bakış]] ----------
type Key = [number, V3, V3];
const A_POS: V3 = [0.78, 0.66, 0.2];
const A_LOOK: V3 = [0.18, 0.6, -0.38];
const handNormal: V3 = [0, Math.cos(0.95), Math.sin(0.95)];
const SHOTS: [number, Key[]][] = [
	// kanca: taslak A, çok ağır itme
	[0, [[0, A_POS, A_LOOK], [T.gece, [0.72, 0.645, 0.14], [0.16, 0.6, -0.4]]]],
	// "Gece yarısı. Ondan bir cevap bekliyorsun.": elde mesaj ekranı
	[T.gece - 0.06, [[T.gece, add3(PHONE_HAND, [0.012, handNormal[1] * 0.26, handNormal[2] * 0.26]), PHONE_HAND], [T.masa, add3(PHONE_HAND, [0.006, handNormal[1] * 0.215, handNormal[2] * 0.215]), PHONE_HAND]]],
	// "Bakmamak için telefonu masaya bıraktın.": alçak açı, telefon iner
	[T.masa - 0.06, [[T.masa, [0.66, 0.6, 0.26], [0.44, 0.55, -0.08]], [T.bzz, [0.62, 0.56, 0.2], [0.44, 0.49, -0.12]]]],
	// "Ve cebinde… bir titreşim.": cep yakın
	[T.bzz - 0.06, [[T.bzz, add3(POCKET, [0.14, 0.34, 0.25]), POCKET], [T.bos, add3(POCKET, [0.09, 0.24, 0.17]), POCKET]]],
	// "Cebin boş.": geniş; sehpada karanlık telefon
	[T.bos - 0.06, [[T.bos, [1.25, 1.02, 0.92], [0.25, 0.5, -0.35]], [T.yalniz, [1.4, 1.1, 1.06], [0.25, 0.5, -0.35]]]],
	// "Yalnız değilsin… üçte ikisi": karanlıkta asılı hayaletler
	[T.yalniz, [[T.yalniz, add3(SKY, [0.04, 0.02, 2.25]), add3(SKY, [0, 0, -0.6])], [T.ogrendin, add3(SKY, [-0.05, -0.02, 1.75]), add3(SKY, [0, 0, -0.6])]]],
	// "…aylar sonra başlamış": üstten cep, hızlandırılmış zaman
	[T.ogrendin, [[T.ogrendin, add3(POCKET, [0.02, 0.36, 0.12]), POCKET], [T.sen, add3(POCKET, [0.02, 0.44, 0.15]), POCKET]]],
	// "Yani bu hayaleti… sen yetiştirdin.": itme
	[T.sen - 0.06, [[T.sen, add3(POCKET, [0.08, 0.48, 0.22]), POCKET], [T.aciklama, add3(POCKET, [0.05, 0.4, 0.18]), POCKET]]],
	// "her kıpırtıyı dinlemeyi öğreniyor": uyluk boyunca yan bakış
	[T.aciklama - 0.06, [[T.aciklama, [0.55, 0.8, -0.14], [0.0, 0.62, -0.5]], [T.kacirma, [0.46, 0.76, -0.18], [-0.02, 0.62, -0.5]]]],
	// "Bir mesajı kaçırmaktansa": sehpadaki telefon, cevapsız arama hayali
	[T.kacirma - 0.06, [[T.kacirma, add3(PHONE_TABLE, [0.1, 0.22, 0.17]), PHONE_TABLE], [30.96, add3(PHONE_TABLE, [0.07, 0.17, 0.13]), PHONE_TABLE]]],
	// "yanlış alarm vermeyi seçiyor": cebe hızlı kesme, büyük halka
	[30.9, [[30.9, add3(POCKET, [0.22, 0.2, 0.32]), POCKET], [T.bekle, add3(POCKET, [0.27, 0.24, 0.4]), POCKET]]],
	// "Sanki beklediğin şey…": telefon ve bacak aynı karede, ağır itme
	[T.bekle - 0.06, [[T.bekle, [0.78, 1.0, 0.5], [0.3, 0.44, -0.26]], [T.donus, [0.7, 0.92, 0.4], [0.31, 0.45, -0.26]]]],
	// "O gece telefon sonunda gerçekten titriyor.": sehpada telefon
	[T.donus - 0.06, [[T.donus, add3(PHONE_TABLE, [0.2, 0.1, 0.24]), PHONE_TABLE], [T.gulumse, add3(PHONE_TABLE, [0.14, 0.12, 0.18]), PHONE_TABLE]]],
	// "Beynin bozuk değil…": geniş, sıcak
	[T.gulumse - 0.06, [[T.gulumse, [1.15, 0.98, 0.84], [0.22, 0.52, -0.35]], [T.yorum, [1.32, 1.06, 1.0], [0.22, 0.52, -0.35]]]],
	// etkileşim + döngü: taslak A'ya geri; son kare = ilk kare
	[T.yorum - 0.06, [[T.yorum, [0.9, 0.7, 0.32], [0.2, 0.6, -0.36]], [END - 0.6, A_POS, A_LOOK]]],
];
const camAt = (t: number): [V3, V3] => {
	let shot = SHOTS[0][1];
	for (const [s, keys] of SHOTS) if (t >= s) shot = keys;
	if (t <= shot[0][0]) return [shot[0][1], shot[0][2]];
	for (let i = 0; i < shot.length - 1; i++) {
		const [t0, p0, l0] = shot[i];
		const [t1, p1, l1] = shot[i + 1];
		if (t <= t1) {
			const k = ease((t - t0) / (t1 - t0));
			return [lerp3(p0, p1, k), lerp3(l0, l1, k)];
		}
	}
	const last = shot[shot.length - 1];
	return [last[1], last[2]];
};
/** "titreşim" anında kamera sarsıntısı */
const shake = (t: number): V3 => {
	const k = win(t, 10.38, 10.75, 0.05) + 0.6 * win(t, 30.98, 31.25, 0.05);
	if (k <= 0) return [0, 0, 0];
	const f = Math.floor(t * 30);
	return [(random(`sx${f}`) - 0.5) * 0.008 * k, (random(`sy${f}`) - 0.5) * 0.008 * k, 0];
};

// ---------- hayaletin hikâyesi ----------
const HOOK_PULSES: Pulse[] = [{t: -0.6, s: 0.9}, {t: T.beyin + 0.55, s: 1.2}];
const END_PULSES: Pulse[] = [44.6, 46.7, 48.8, 50.9, END - 0.6].map((t) => ({t, s: 0.9}));
const REAL: number[] = [18.3, 18.9, 19.4, 19.8, 20.15, 20.45, 20.7, 20.92, 21.12, 21.3, 21.46, 21.6];
const ghostState = (t: number): {strength: number; pulses: Pulse[]; color: string} => {
	if (t < T.gece) return {strength: 1, pulses: HOOK_PULSES, color: GHOST};
	if (t < T.bzz) return {strength: 0, pulses: [], color: GHOST};
	if (t < T.yalniz) {
		const p = [{t: 10.42, s: 1.1}];
		return {strength: Math.max(flashAt(t, p) * 1.2, 0.18 * win(t, 10.42, T.yalniz, 0.6)), pulses: p, color: GHOST};
	}
	if (t < T.ogrendin) return {strength: 0, pulses: [], color: GHOST};
	if (t < T.sen) {
		const n = REAL.filter((r) => t >= r + 0.15).length;
		return {strength: Math.min(0.85, n * 0.075), pulses: REAL.map((r) => ({t: r, s: 0.55})), color: GHOST};
	}
	if (t < T.aciklama) return {strength: 1, pulses: [{t: 22.55, s: 0.6}, {t: 23.55, s: 1.1}], color: GHOST};
	if (t < T.kacirma) {
		const p = [26.62, 27.5, 28.62].map((x) => ({t: x, s: 0.7}));
		return {strength: 0.3 + 0.7 * flashAt(t, p), pulses: p, color: GHOST};
	}
	if (t < 30.9) return {strength: 0, pulses: [], color: GHOST};
	if (t < T.bekle) {
		const p = [{t: 31.0, s: 1.4}];
		return {strength: 0.4 + flashAt(t, p), pulses: p, color: GHOST};
	}
	if (t < T.donus) {
		const p: Pulse[] = [];
		for (let x = 33.0; x < 36.9; x += 1.05) p.push({t: x, s: 0.45});
		return {strength: 0.55 + 0.3 * flashAt(t, p), pulses: p, color: GHOST};
	}
	if (t < T.gulumse) return {strength: 0.5 * (1 - ramp(t, 37.6, 39.4)), pulses: [], color: GHOST};
	if (t < T.yorum) {
		const c = new THREE.Color(GHOST).lerp(new THREE.Color('#ffb46a'), ramp(t, T.gulumse, T.gulumse + 1.2));
		return {strength: 0.85 * (1 - ramp(t, 41.6, 43.4)), pulses: [{t: T.gulumse + 0.2, s: 0.6}], color: '#' + c.getHexString()};
	}
	return {strength: 1, pulses: END_PULSES, color: GHOST};
};

// ---------- telefonun hikâyesi ----------
type PhoneState = {pos: V3; rot: V3; screen: 'chat' | 'notif' | 'missed' | null; glow: number};
const phoneState = (t: number): PhoneState => {
	if (t >= T.gece && t < T.masa + 0.2) return {pos: PHONE_HAND, rot: PHONE_HAND_ROT, screen: 'chat', glow: 1};
	if (t >= T.masa && t < T.bzz) {
		const k = ramp(t, T.masa + 0.25, 7.95);
		const pos = lerp3(PHONE_HAND, PHONE_TABLE, k);
		pos[1] += Math.sin(k * Math.PI) * 0.04;
		return {pos, rot: lerp3(PHONE_HAND_ROT, PHONE_TABLE_ROT, k), screen: 'chat', glow: 1 - ramp(t, 8.35, 8.75)};
	}
	if (t >= T.kacirma && t < 30.9) {
		const flick = 0.55 + 0.45 * Math.sin(t * 11) * Math.sin(t * 3.7);
		return {pos: PHONE_TABLE, rot: PHONE_TABLE_ROT, screen: 'missed', glow: win(t, 29.5, 30.8, 0.25) * 0.5 * flick};
	}
	if (t >= T.donus && t < T.yorum) {
		const buzz = win(t, 37.62, 38.35, 0.04) + win(t, 38.75, 39.5, 0.04);
		const f = Math.floor(t * 30);
		const j = buzz > 0 ? buzz : 0;
		return {
			pos: add3(PHONE_TABLE, [(random(`px${f}`) - 0.5) * 0.004 * j, 0, (random(`pz${f}`) - 0.5) * 0.004 * j]),
			rot: add3(PHONE_TABLE_ROT, [0, (random(`pr${f}`) - 0.5) * 0.05 * j, 0]),
			screen: 'notif',
			glow: ramp(t, 37.5, 37.75),
		};
	}
	return {pos: PHONE_TABLE, rot: PHONE_TABLE_ROT, screen: null, glow: 0};
};

// ---------- ekran dokuları ----------
const W = 740;
const H = 1580;
const wallpaper = (c: CanvasRenderingContext2D) => {
	const g = c.createLinearGradient(0, 0, W, H);
	g.addColorStop(0, '#0b1230');
	g.addColorStop(0.55, '#141032');
	g.addColorStop(1, '#05050c');
	c.fillStyle = g;
	c.fillRect(0, 0, W, H);
	const r = c.createRadialGradient(560, 1150, 0, 560, 1150, 700);
	r.addColorStop(0, 'rgba(90,70,200,0.35)');
	r.addColorStop(1, 'rgba(0,0,0,0)');
	c.fillStyle = r;
	c.fillRect(0, 0, W, H);
};
const avatar = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
	const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
	g.addColorStop(0, '#f0a36b');
	g.addColorStop(1, '#c4607a');
	c.fillStyle = g;
	c.beginPath();
	c.arc(x, y, r, 0, Math.PI * 2);
	c.fill();
	c.fillStyle = '#fff';
	c.font = `600 ${r}px Inter`;
	c.textAlign = 'center';
	c.textBaseline = 'middle';
	c.fillText('D', x, y + 2);
	c.textBaseline = 'alphabetic';
};
const chatTex = () =>
	canvasTex(W, H, (c) => {
		c.fillStyle = '#0d0f16';
		c.fillRect(0, 0, W, H);
		// durum çubuğu
		c.fillStyle = 'rgba(240,242,255,0.9)';
		c.font = '600 34px Inter';
		c.textAlign = 'left';
		c.fillText('23:47', 52, 70);
		// başlık
		c.fillStyle = '#151824';
		c.fillRect(0, 100, W, 140);
		c.fillStyle = 'rgba(240,242,255,0.8)';
		c.font = '400 60px Inter';
		c.fillText('‹', 30, 190);
		avatar(c, 140, 170, 44);
		c.textAlign = 'left';
		c.fillStyle = '#f2f3fa';
		c.font = '600 40px Inter';
		c.fillText('Deniz', 205, 165);
		c.fillStyle = 'rgba(240,242,255,0.45)';
		c.font = '400 28px Inter';
		c.fillText('son görülme 23:31', 205, 205);
		// gelen balon
		c.fillStyle = '#232735';
		rr(c, 40, 760, 470, 110, 40);
		c.fill();
		c.fillStyle = '#e9ebf5';
		c.font = '400 36px Inter';
		c.fillText('Bugün çok güzeldi.', 80, 828);
		// giden balon
		c.fillStyle = '#3b5bdb';
		rr(c, 300, 930, 400, 110, 40);
		c.fill();
		c.fillStyle = '#fff';
		c.fillText('Yarın konuşalım mı?', 330, 998);
		c.fillStyle = 'rgba(240,242,255,0.45)';
		c.font = '400 26px Inter';
		c.textAlign = 'right';
		c.fillText('Görüldü 23:31', 696, 1085);
		// yazı alanı
		c.fillStyle = '#151824';
		rr(c, 40, 1420, 660, 96, 48);
		c.fill();
		c.fillStyle = 'rgba(240,242,255,0.35)';
		c.textAlign = 'left';
		c.font = '400 32px Inter';
		c.fillText('Mesaj yaz…', 84, 1480);
	});
const lockBase = (c: CanvasRenderingContext2D, time: string, date: string) => {
	wallpaper(c);
	c.textAlign = 'center';
	c.fillStyle = 'rgba(235,240,255,0.92)';
	c.font = '400 40px Inter';
	c.fillText(date, W / 2, 250);
	c.font = '400 200px Inter';
	c.fillText(time, W / 2, 450);
	c.fillStyle = 'rgba(235,240,255,0.7)';
	rr(c, 250, 1520, 240, 10, 5);
	c.fill();
};
const notifCard = (c: CanvasRenderingContext2D, title: string, body: string, when: string, alpha = 1) => {
	c.globalAlpha = alpha;
	c.fillStyle = 'rgba(245,240,235,0.16)';
	rr(c, 50, 700, 640, 170, 40);
	c.fill();
	avatar(c, 125, 785, 42);
	c.textAlign = 'left';
	c.fillStyle = '#fff';
	c.font = '600 34px Inter';
	c.fillText(title, 190, 770);
	c.fillStyle = 'rgba(255,255,255,0.85)';
	c.font = '400 34px Inter';
	c.fillText(body, 190, 820);
	c.textAlign = 'right';
	c.fillStyle = 'rgba(255,255,255,0.5)';
	c.font = '400 26px Inter';
	c.fillText(when, 660, 765);
	c.globalAlpha = 1;
};
const notifTex = () =>
	canvasTex(W, H, (c) => {
		lockBase(c, '00:14', 'Çarşamba, 16 Aralık');
		notifCard(c, 'Deniz', 'Uyudun mu?', 'şimdi');
	});
const missedTex = () =>
	canvasTex(W, H, (c) => {
		lockBase(c, '23:58', 'Salı, 15 Aralık');
		notifCard(c, 'Deniz', 'Cevapsız arama', 'şimdi', 0.9);
	});

// ---------- takımyıldız: "üçte ikisi" ----------
const STARS = Array.from({length: 30}, (_, i) => {
	const col = i % 6;
	const row = Math.floor(i / 6);
	return {
		pos: add3(SKY, [(col - 2.5) * 0.19 + (random(`gx${i}`) - 0.5) * 0.08, (row - 2) * 0.3 + (random(`gy${i}`) - 0.5) * 0.1, -0.2 - random(`gz${i}`) * 0.9]) as V3,
		rot: (random(`gr${i}`) - 0.5) * 0.5,
	};
});
// 30'un 20'si sırayla yanar (rastgele sıra)
const LIT = (() => {
	const idx = STARS.map((_, i) => i).sort((a, b) => random(`o${a}`) - random(`o${b}`)).slice(0, 20);
	return new Map(idx.map((v, k) => [v, 14.2 + k * 0.1 + (k > 13 ? 0.2 : 0)]));
})();
const Constellation: React.FC<{t: number}> = ({t}) => {
	if (t < T.yalniz - 0.1 || t >= T.ogrendin) return null;
	const appear = ramp(t, T.yalniz, T.yalniz + 0.9);
	return (
		<group>
			{STARS.map((s, i) => {
				const lt = LIT.get(i);
				const on = lt !== undefined ? ramp(t, lt, lt + 0.15) : 0;
				const p: Pulse[] = lt !== undefined ? [{t: lt, s: 0.8}] : [];
				const strength = appear * (0.13 + 0.75 * on + 0.3 * flashAt(t, p));
				return (
					<group key={i} position={s.pos} rotation={[0, 0, s.rot]}>
						<mesh>
							<planeGeometry args={[0.1, 0.2]} />
							<meshBasicMaterial map={ghostTexture()} color={GHOST} opacity={strength} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
						</mesh>
						{ringsAt(t, p, 0.16).map(([r, o], k) => (
							<SurfaceRing key={k} x={0} y={0} r={r} o={o * appear} />
						))}
					</group>
				);
			})}
		</group>
	);
};

// ---------- "her kıpırtı": uyluk üstünde minik, sönük halkalar ----------
const MICRO = Array.from({length: 46}, (_, i) => ({t: T.aciklama + 0.3 + random(`mt${i}`) * 4.1, x: -0.3 + random(`mx${i}`) * 0.56, y: (random(`my${i}`) - 0.5) * 0.13}));
const Micro: React.FC<{t: number}> = ({t}) => {
	if (t < T.aciklama || t >= T.kacirma) return null;
	return (
		<group position={THIGH_TOP.pos} rotation={THIGH_TOP.rot}>
			{MICRO.map((m, i) =>
				ringsAt(t, [{t: m.t, s: 0.5}], 0.05, 0.9).map(([r, o], k) => <SurfaceRing key={`${i}-${k}`} x={m.x} y={m.y} r={r * 0.6} o={o * 0.45} color="#8fb8ff" />),
			)}
		</group>
	);
};

// ---------- "gerçek" titreşim: cepteki gerçek telefonun sıcak beyaz silüeti ----------
const RealPhone: React.FC<{t: number}> = ({t}) => {
	if (t < T.ogrendin || t >= T.sen) return null;
	const p = REAL.map((r) => ({t: r, s: 1}));
	const f = flashAt(t, p);
	return (
		<group position={THIGH_TOP.pos} rotation={THIGH_TOP.rot}>
			<group position={[-0.06, 0, 0.001]} rotation={[0, 0, 0.35]}>
				<mesh renderOrder={7}>
					<planeGeometry args={[0.1, 0.2]} />
					<meshBasicMaterial map={ghostTexture()} color="#fff1dc" opacity={f * 0.9} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
				</mesh>
				{ringsAt(t, p, 0.12, 0.8).map(([r, o], k) => (
					<SurfaceRing key={k} x={0} y={0} r={r} o={o * 0.5} color="#ffe6c4" />
				))}
			</group>
		</group>
	);
};

// ---------- dünya ----------
const World: React.FC<{t: number; tex: Record<string, THREE.Texture> | null}> = ({t, tex}) => {
	const [p, l] = camAt(t);
	const sh = shake(t);
	const g = ghostState(t);
	const ph = phoneState(t);
	const warm = ph.screen === 'notif' ? ph.glow : 0;
	return (
		<>
			<CameraRig pos={add3(p, sh)} look={l} fov={40} />
			<Room />
			<Thigh />
			<Ghost strength={g.strength} rings={ringsAt(t, g.pulses)} color={g.color} />
			<RealPhone t={t} />
			<Micro t={t} />
			<Phone position={ph.pos} rotation={ph.rot} tex={tex && ph.screen ? tex[ph.screen] : null} glow={ph.glow} glowColor={ph.screen === 'notif' ? '#ffd7a8' : '#9fb4ff'} />
			{/* bildirim gelince ekranın sıcak ışığı odayı aydınlatır */}
			<pointLight position={add3(PHONE_TABLE, [0, 0.18, 0.05])} color="#ffc890" intensity={warm * 0.9} distance={2.2} decay={2} />
			<Constellation t={t} />
		</>
	);
};

export const PhantomFilm: React.FC = () => {
	const frame = useCurrentFrame();
	const t = frame / 30;
	const ready = useFontsReady();
	const tex = useMemo(() => (ready ? {chat: chatTex(), notif: notifTex(), missed: missedTex()} : null), [ready]);
	// ringTexture ve ghostTexture önceden hazırlansın
	useMemo(() => {
		ghostTexture();
		ringTexture();
	}, []);
	const hook = 1 - ramp(t, T.gece - 0.35, T.gece - 0.05);
	const dip = Math.max(win(t, T.yalniz - 0.22, T.yalniz + 0.18, 0.2), win(t, T.ogrendin - 0.18, T.ogrendin + 0.14, 0.16));
	const month = Math.min(6, Math.max(1, Math.floor(interpolate(t, [18.2, 21.5], [1, 6.99], clampI))));
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			<ThreeCanvas width={1080} height={1920} shadows camera={{fov: 40, near: 0.01, far: 30, position: A_POS}} gl={{antialias: true}} onCreated={({gl}) => {
					gl.toneMappingExposure = 1.35;
				}}>
				<World t={t} tex={tex} />
			</ThreeCanvas>
			<AbsoluteFill style={{background: '#000', opacity: dip}} />
			{hook > 0 ? (
				<AbsoluteFill style={{opacity: hook}}>
					<HookLines lines={['TELEFON TİTREMEDİ.']} accent="TİTREYEN BEYNİNDİ." top={250} size={96} />
				</AbsoluteFill>
			) : null}
			<SmallLabel text="BMJ · 2010" top={300} opacity={win(t, 13.9, T.ogrendin - 0.25, 0.4)} />
			{t >= T.ogrendin && t < T.sen ? (
				<div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', opacity: win(t, T.ogrendin + 0.1, T.sen, 0.3)}}>
					<span style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, letterSpacing: '0.3em', color: '#fff3e0', padding: '16px 34px', background: 'rgba(6,8,16,0.55)', borderRadius: 10}}>{month}. AY</span>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

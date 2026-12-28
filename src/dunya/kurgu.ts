import * as THREE from 'three';
import type {Poz} from './yolcu';
import {clamp, lerp, ss, V3} from './yardimci';

/* Bölümün zaman çizelgesi. Bütün hareket yalnızca t'nin (saniye) fonksiyonudur. */
export const FPS = 24;
export const SURE = 64;
export const DIS_SON = 22.4; // sokak sahnesinin bitişi, sonrası otelin içi
export const KESIM = {genis: 0, yaklasma: 6, inis: 10.6, otel: 16.6};
export const TAKSI_X = 2.1;

export const taksiDurum = (t: number) => {
	let z = 0, v = 0;
	if (t < 6) { z = 24 + 12 * (6 - t); v = 12; }
	else if (t < 10) { const q = t - 6; z = 24 - (12 * q - 1.5 * q * q); v = 12 - 3 * q; }
	else if (t > 17.5) { const q = t - 17.5; z = -(0.75 * q * q); v = 1.5 * q; }
	const fren = t < 6.4 ? 0 : t < 17.2 ? ss(6.4, 6.7, t) : 1 - ss(17.2, 17.4, t);
	const yay = t > 10 ? Math.exp(-(t - 10) * 4.5) * Math.cos((t - 10) * 11) : t > 6 ? ss(6.4, 7.2, t) : 0;
	const kalkis = ss(17.5, 17.9, t) * (1 - ss(18.5, 20, t));
	const cokme = -0.012 * ss(12.6, 13.6, t); // yolcu inince hafif yükselir
	return {
		z, v, fren, dalma: -0.017 * yay + 0.009 * kalkis + cokme * 0.15,
		kapi: ss(11.1, 12.0, t) * (1 - ss(15.15, 15.62, t) ** 1.6),
		sinyal: t > 4 && t < 16.2 && (t * 1.45) % 1 < 0.52,
		icLamba: ss(11.1, 11.3, t) * (1 - ss(15.6, 16.3, t)),
	};
};

const titre = (t: number, tohum: number) => {
	const x = Math.sin(t * 13.7 + tohum) * Math.sin(t * 31.3 + tohum * 2) * Math.sin(t * 7.1);
	return x > 0.33 ? 0.12 : 1;
};
export const isikDurum = (t: number) => ({
	neon: [1, titre(t, 1.3), 1, t > 21.4 && t < 21.6 ? 0.05 : 1].map((x, i) => x * (0.95 + 0.05 * Math.sin(t * 60 + i))),
	oda: t < 19.6 ? 0 : t < 19.75 ? 0.5 : t < 19.95 ? 0.08 : ss(19.95, 20.3, t), // üst katta biri ışığı yakar
	fener: 0.93 + 0.07 * Math.sin(t * 9) * Math.sin(t * 23),
	lamba3: titre(t * 0.8, 4),
});

const v = (a: V3) => new THREE.Vector3(...a);
type Anahtar<T> = [number, T][];
const ara = (k: Anahtar<V3>, t: number, yay = 0) => {
	if (t <= k[0][0]) return v(k[0][1]);
	for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
		const q = ss(k[i - 1][0], k[i][0], t), r = v(k[i - 1][1]).lerp(v(k[i][1]), q);
		if (v(k[i - 1][1]).distanceTo(v(k[i][1])) > 0.1) r.y += yay * Math.sin(Math.PI * q);
		return r;
	}
	return v(k[k.length - 1][1]);
};
const say = (k: Anahtar<number>, t: number) => ara(k.map(([a, b]) => [a, [b, 0, 0]]), t).x;

export const yolcuPoz = (t: number): Poz => {
	const kalca = ara([[12.0, [2.42, 0.43, 0.8]], [12.75, [2.7, 0.45, 0.72]], [13.2, [2.86, 0.52, 0.72]], [13.95, [3.2, 0.95, 0.8]], [14.25, [3.35, 0.97, 0.84]], [14.95, [3.68, 1.08, 0.98]], [15.35, [3.7, 1.08, 0.94]], [16.1, [3.9, 1.115, 1.0]]], t);
	const yon = say([[12.0, 0], [12.8, 1.35], [14.2, 1.55], [14.9, 1.2], [15.2, 0.3], [15.6, 0.25], [16.4, 1.75], [16.6, 1.8]], t);
	const egik = say([[12.0, 0.32], [12.75, 0.62], [13.2, 0.98], [13.95, 0.32], [14.4, 0.05], [14.8, 0.08], [15.2, 0.3], [15.45, 0.34], [15.9, 0.02]], t);
	const sagA = ara([[12.1, [2.6, 0.42, 0.42]], [12.75, [3.2, 0.09, 0.66]], [14.45, [3.2, 0.09, 0.66]], [14.95, [3.9, 0.24, 1.12]]], t, 0.2);
	const solA = ara([[12.75, [2.42, 0.42, 0.42]], [13.4, [3.18, 0.09, 0.95]], [13.98, [3.18, 0.09, 0.95]], [14.5, [3.86, 0.24, 0.86]]], t, 0.17);
	const on = new THREE.Vector3(Math.sin(yon), 0, -Math.cos(yon)), sag = new THREE.Vector3(-on.z, 0, on.x);
	const omuz = kalca.clone().add(new THREE.Vector3(0, Math.cos(egik) * 0.495, 0)).addScaledVector(on, Math.sin(egik) * 0.495);
	const sark = (s: number, f: number, y: number) => omuz.clone().addScaledVector(sag, s).addScaledVector(on, f).add(new THREE.Vector3(0, y, 0));
	// sağ el: bavulu önce koltuktan çeker, sonra yanında taşır
	const elS = sark(0.29, 0.02, -0.555).lerp(new THREE.Vector3(2.45, 0.92, 0.95), 1 - ss(13.7, 14.4, t));
	// sol el: önce kapı çerçevesine tutunur, sonra kapıyı iter
	const kapiAci = taksiDurum(t).kapi * 1.12, kz = 0.6;
	const kapiKenar = new THREE.Vector3(TAKSI_X + 0.79 + Math.sin(kapiAci) * kz, 0.95, 0.244 + Math.cos(kapiAci) * kz);
	const elL = sark(-0.24, 0.04, -0.555).lerp(kapiKenar, Math.max(ss(12.2, 12.8, t) * (1 - ss(13.9, 14.3, t)), ss(14.9, 15.2, t) * (1 - ss(15.42, 15.95, t))));
	const kalk = t > 16;
	return {
		kalca, yon, egik, ayak: [solA, sagA], ayakYon: kalk ? 1.75 : lerp(yon, 1.3, 0.5), topuk: [0, 0], el: [elL, elS],
		bas: t < 16 ? 0 : say([[18.6, -0.04], [20.6, 0.3]], t), basYon: t < 16 ? 0 : say([[17.6, -0.75], [19, -0.1]], t),
		bavulEgik: 0.03 * Math.sin(t * 2.3) * Math.exp(-Math.max(0, t - 15)), t,
	};
};

export type Kamera = {pos: V3; bak: V3; fov: number; odak: number; acik: number; yansimaY: number};
export const kamera = (t: number): Kamera => {
	const e = (x: number, h: number) => (Math.sin(t * 0.9 * h + x) * 0.6 + Math.sin(t * 2.1 * h + x * 3) * 0.4) * 0.012;
	const L = (a: V3, b: V3, q: number): V3 => [lerp(a[0], b[0], q) + e(1, 1), lerp(a[1], b[1], q) + e(2, 1.1), lerp(a[2], b[2], q) + e(3, 0.9)];
	if (t < KESIM.yaklasma) {
		const q = t / 6;
		return {pos: L([-3.7, 1.5, -24], [-3.5, 1.6, -22.4], q), bak: L([2.4, 5.0, 4], [2.4, 4.7, 4], q), fov: 58, odak: 24, acik: 0.004, yansimaY: 0};
	}
	if (t < KESIM.inis) {
		const q = ss(6, 10.6, t);
		return {pos: L([4.3, 0.42, -7.6], [4.5, 0.5, -6.9], q), bak: L([1.7, 1.3, 4], [2.45, 1.15, 0], q), fov: 50, odak: lerp(14, 5.2, ss(6.5, 9.6, t)), acik: 0.012, yansimaY: 0};
	}
	if (t < KESIM.otel) {
		const q = ss(10.6, 16.6, t);
		return {pos: L([5.2, 1.12, 6.9], [5.3, 1.25, 6.4], q), bak: L([3.0, 0.92, 0.3], [3.45, 1.12, 0.6], q), fov: 41, odak: 5.9, acik: 0.009, yansimaY: 0};
	}
	const q = clamp((t - 16.6) / 6.4);
	return {pos: L([-3.4, 0.75, 6.9], [-2.2, 0.85, 6.0], q), bak: L([5.2, 2.9, -0.5], [5.2, 4.4, -0.5], ss(0.15, 1, q)), fov: 56, odak: lerp(9.5, 8.6, q), acik: 0.006, yansimaY: 0.15};
};

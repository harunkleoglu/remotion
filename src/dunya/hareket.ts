import * as THREE from 'three';
import {clamp, lerp, ss, V3} from './yardimci';
import type {Poz} from './yolcu';

/* Doğal hareketin ortak parçaları. Hepsi yalnızca zamana bağlıdır. */
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Yavaş, tekrarı fark edilmeyen salınım (yaklaşık −1…1) */
export const salin = (t: number, k: number) => 0.5 * Math.sin(t * 0.83 + k * 2.1) + 0.32 * Math.sin(t * 1.37 + k * 4.7) + 0.18 * Math.sin(t * 2.61 + k * 1.3);

/** Anahtarlar arasında durmadan akan eğri (monoton kübik) */
export const akis = (k: [number, number][], t: number) => {
	const n = k.length;
	if (t <= k[0][0]) return k[0][1];
	if (t >= k[n - 1][0]) return k[n - 1][1];
	const e = (i: number) => (k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]);
	const m = (i: number) => {
		if (i === 0 || i === n - 1) return 0;
		const a = e(i - 1), b = e(i);
		return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
	};
	let i = 0;
	while (t > k[i + 1][0]) i++;
	const h = k[i + 1][0] - k[i][0], q = (t - k[i][0]) / h, q2 = q * q, q3 = q2 * q;
	return (2 * q3 - 3 * q2 + 1) * k[i][1] + (q3 - 2 * q2 + q) * h * m(i) + (3 * q2 - 2 * q3) * k[i + 1][1] + (q3 - q2) * h * m(i + 1);
};

/** Hedefe hafifçe aşıp oturan dönüş: canlı bir baş ya da gövde hareketi */
export const otur = (a: number, b: number, t: number, asma = 0.07) => {
	const q = clamp((t - a) / (b - a)), s = ss(0, 1, q);
	return s + asma * Math.sin(Math.PI * clamp((t - a) / (b - a) - 0.55, 0, 1)) * (t > a ? 1 : 0) * Math.exp(-3 * Math.max(0, (t - b) / (b - a)));
};

const hizli = (q: number, r = 0.12) => { // kalkış ve duruşu yumuşak yol oranı (tools/ses_uret.py ile aynı)
	q = clamp(q);
	return (q < r ? (q * q) / (2 * r) : q > 1 - r ? 1 - r - ((1 - q) ** 2) / (2 * r) : q - r / 2) / (1 - r);
};

/** a–b saniyeleri arasında D metre yürür; D=0 ise olduğu yerde canlı durur.
 *  Her adımın basacağı yer önceden bellidir: basan ayak kaymaz, topuk basar, parmak ucundan kalkar. */
export const yuru = (t: number, bas: V3, yon: number, D = 0, a = 0, b = 1): Poz => {
	const on = v(Math.sin(yon), 0, -Math.cos(yon)), sag = v(-on.z, 0, on.x), o = v(...bas);
	const N = D ? Math.round(D / 0.57 + 1.5) : 0, L = D ? D / (N - 1.5) : 0;
	const d = (n: number) => (n <= 0 ? 0 : n >= N - 1 ? D : (n - 0.5) * L + 0.012 * Math.sin(n * 5.3));
	const fi = N * hizli((t - a) / (b - a)), adim = Math.min(Math.floor(fi), Math.max(0, N - 1)), f = N ? fi - adim : 0, n = adim + 1;
	const canli = N ? ss(0, 0.9, fi) * (1 - ss(N - 1.2, N, fi)) : 0, dur = 1 - canli;
	const B = (i: number) => (d(i) + d(i - 1)) / 2, p0 = B(n - 2), p1 = B(n - 1), p2 = B(n), p3 = B(n + 1);
	const s = p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0)));

	const topuk: [number, number] = [0, 0];
	const ayak = [0, 1].map((i) => {
		const sal = N > 0 && fi < N && n % 2 === i, yer = sal ? d(n - 2) : d(n - 1), boy = sal ? d(n) - yer : 0;
		let x = yer, y = 0, eg = 0;
		if (sal) {
			const q = clamp((f - 0.1) / 0.8), git = q < 1 ? q * q * (3 - 2 * q) * 0.55 + 0.45 * Math.sin((q * Math.PI) / 2) ** 2 : 1, g = clamp(boy / 0.9);
			x += boy * git;
			eg = g * (-0.62 * ss(-0.12, 0.12, f) * (1 - ss(0.14, 0.52, f)) + 0.34 * ss(0.5, 0.86, f) * (1 - ss(0.9, 1, f) * (n === N ? 1 : 0.35)));
			y = g * 0.05 * Math.sin(Math.PI * q) ** 1.2 + 0.012 * Math.sin(Math.PI * q);
		} else if (N) {
			const buyuk = clamp((d(n - 1) - d(n - 3)) / 0.9), sonraki = clamp((d(n + 1) - d(n - 1)) / 0.9);
			eg = 0.22 * buyuk * (1 - ss(0, 0.16, f)) - 0.31 * sonraki * ss(0.72, 1, f); // topuk iner … topuk kalkar
			if (fi >= N) eg = 0;
		}
		y += eg < 0 ? 0.135 * Math.sin(-eg) : 0.075 * Math.sin(eg);
		x += eg < 0 ? 0.135 * (1 - Math.cos(eg)) : 0;
		topuk[i] = eg;
		const yan = (i ? 1 : -1) * lerp(0.115, 0.078, canli);
		return o.clone().addScaledVector(on, x + dur * (i ? 0.035 : -0.03)).addScaledVector(sag, yan).setY(o.y + 0.09 + y);
	}) as [THREE.Vector3, THREE.Vector3];

	const G = (ge = 0) => Math.cos(Math.PI * (fi - ge)) * canli, destek = n % 2 ? -1 : 1; // salınan ayak sağsa ağırlık solda
	const yana = destek * 0.024 * Math.sin(Math.PI * f) * canli + dur * (0.014 + 0.008 * salin(t, 1));
	const kalca = o.clone().addScaledVector(on, s + 0.02 * canli + dur * 0.006 * salin(t, 2)).addScaledVector(sag, yana)
		.setY(o.y + 0.94 + canli * 0.0085 * (1 - Math.cos(2 * Math.PI * (f - 0.04))) + dur * 0.012);
	const govde = -0.12 * G(0.05) + dur * 0.02 * salin(t, 3), yat = -destek * 0.018 * Math.sin(Math.PI * f) * canli - 0.022 + dur * 0.008 * salin(t, 4);
	const omuzYon = yon + 0.045 * G() + govde, so = v(Math.cos(omuzYon), 0, Math.sin(omuzYon));
	const egik = 0.045 + 0.03 * canli + 0.008 * Math.cos(2 * Math.PI * (f + 0.15)) * canli + dur * 0.006 * salin(t, 5);
	const omuz = kalca.clone().addScaledVector(on, Math.sin(egik) * 0.5).setY(kalca.y + 0.495);
	// kollar omuzdan sarkan sarkaç gibi, adımın biraz gerisinden gelir; öne gelirken dirsek bükülür
	const kol = (i: number, gen: number, faz: number) => {
		const w = gen * faz + 0.035 + dur * 0.008 * salin(t - 0.2, 6 + i);
		return omuz.clone().addScaledVector(so, i * (0.245 + 0.012 * canli)).addScaledVector(on, w).add(v(0, -0.556 + 0.5 * w * w + Math.max(0, w) * 0.1, 0));
	};
	return {
		kalca, yon: yon + 0.045 * G(), egik, govde, yat,
		bas: -0.05 + 0.012 * Math.cos(2 * Math.PI * (f - 0.2)) * canli + 0.012 * salin(t, 8), basYon: -0.045 * G() + 0.03 * salin(t * 0.8, 9), basYat: 0.012 * salin(t, 10),
		ayak, ayakYon: yon, topuk, el: [kol(-1, 0.17, -G(0.1)), kol(1, 0.05, G(0.12))],
		bavulEgik: 0.02 * destek * Math.sin(Math.PI * (f - 0.15)) * canli, bavulSal: 0.07 * G(0.28), t,
	};
};

// Kelimenin anlamsızlaşması: sahneler.
// Tek mekân (gece mutfak masası), tek metafor (anlam ipliği). Bütün durum (ışık, iplik, harfler) mutlak zamana
// bağlı saf fonksiyonlardır; her çekim aynı dünyaya farklı bir kamerayla bakar. Böylece kesmeler arasında süreklilik bozulmaz.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, Person, SANS} from '../Kit/Look';
import {Dust, HAND, HookLines, Spoon, WARM} from './Hooks';
import {T} from './timing';

// ---------- zaman ----------
/** Sequence içindeki kareden mutlak saniye. */
const useT = (t0: number) => t0 + useCurrentFrame() / 30;
const ez = Easing.bezier(0.45, 0, 0.25, 1);
const ramp = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], {...clamp, easing: ez});
const mixc = (a: string, b: string, k: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [p(a), p(b)];
	return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`;
};

// "Kaşık" tekrarlarının başladığı anlar (public/kelime/words.json)
const REPS = [2.88, 3.84, 4.8, 5.84];
/** İpliğin koptuğu an: "boşalıyor" kelimesinin ortası. */
export const SNAP = 11.75;
/** Yeniden örülme: "anlam yavaşça geri geliyor". */
const WEAVE_A = T.geri + 0.1;
const WEAVE_B = T.geri + 1.75;
/** Sinyal boncukları (açıklama). */
export const BEAD_START = T.neden + 0.5;
export const BEAD_GAP = 0.62;
export const BEAD_N = Math.floor((T.deney - 0.6 - BEAD_START) / BEAD_GAP);
const BEAD_TRAVEL = 1.15;

const pulse = (t: number, at: number, k = 5) => (t >= at ? Math.exp(-(t - at) * k) : 0);

/** Kelimenin ışığı 0..1 */
const glowAt = (t: number) => {
	let g = 1;
	REPS.forEach((r, i) => {
		if (t >= r) g -= 0.12;
		g += 0.32 * (1 - i * 0.22) * pulse(t, r, 4);
	});
	g *= ramp(t, T.bos + 0.9, SNAP + 0.15, 1, 0);
	return Math.max(g, ramp(t, WEAVE_A + 0.5, WEAVE_B + 0.3));
};
/** İpliğin gücü 0..1 (kalınlık, parlaklık) */
const strandAt = (t: number) => {
	let s = 1;
	REPS.forEach((r) => {
		if (t >= r) s -= 0.17 * ramp(t, r, r + 0.35);
	});
	return Math.max(0.18, s - ramp(t, T.tuhaf, SNAP, 0, 0.12));
};
/** Lif açılması (titreme genliği, px) */
const frayAt = (t: number) => ramp(t, T.tuhaf - 0.4, SNAP, 0, 1) * 16 + REPS.reduce((a, r) => a + 4 * pulse(t, r, 6), 0);
/** Harflerin ayrılması 0..1 */
const spreadAt = (t: number) => Math.min(ramp(t, T.sekil, T.sekil + 1.7), ramp(t, WEAVE_A + 0.2, WEAVE_B + 0.4, 1, 0));

// ---------- iplik geometrisi ----------
const P = [
	[560, 905],
	[600, 1000],
	[470, 1060],
	[560, 1150],
];
const bez = (u: number) => {
	const v = 1 - u;
	const c = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
	return [0, 1].map((k) => c.reduce((a, ci, i) => a + ci * P[i][k], 0)) as [number, number];
};
const strandPath = (u0: number, u1: number, t: number, amp: number, phase: number) => {
	const pts: string[] = [];
	const n = 48;
	for (let i = 0; i <= n; i++) {
		const u = u0 + ((u1 - u0) * i) / n;
		const [x, y] = bez(u);
		const [x2, y2] = bez(Math.min(1, u + 0.01));
		const len = Math.hypot(x2 - x, y2 - y) || 1;
		const nx = -(y2 - y) / len;
		const ny = (x2 - x) / len;
		const o = amp * Math.sin(u * Math.PI * 7 + t * 8 + phase) * Math.sin(u * Math.PI);
		pts.push(`${(x + nx * o).toFixed(1)},${(y + ny * o).toFixed(1)}`);
	}
	return `M ${pts.join(' L ')}`;
};

const Thread: React.FC<{t: number}> = ({t}) => {
	const s = strandAt(t);
	const amp = frayAt(t);
	const glow = `drop-shadow(0 0 ${6 + 8 * s}px ${WARM})`;
	// kopma sonrası: iki yarım geri çekilir ve söner
	const after = ramp(t, SNAP, SNAP + 0.9);
	const gone = ramp(t, SNAP + 0.3, SNAP + 1.4);
	const weave = ramp(t, WEAVE_A, WEAVE_B);
	if (t >= SNAP && weave <= 0) {
		if (gone >= 1) return null;
		const cut = 0.5;
		return (
			<g opacity={(1 - gone) * 0.8} style={{filter: glow}}>
				<path d={strandPath(0, cut - 0.02 - after * 0.3, t, amp * (1 - after), 0)} stroke={WARM} strokeWidth={1.6} fill="none" strokeLinecap="round" />
				<path d={strandPath(cut + 0.02 + after * 0.3, 1, t, amp * (1 - after), 1.3)} stroke={WARM} strokeWidth={1.6} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	if (weave > 0) {
		// kaşıktan kelimeye doğru yeniden örülür
		const u0 = 1 - weave;
		const [hx, hy] = bez(u0);
		return (
			<g style={{filter: `drop-shadow(0 0 12px ${WARM})`}}>
				<path d={strandPath(u0, 1, t, 3 * (1 - weave), 0)} stroke={WARM} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.95} />
				{weave < 1 ? <circle cx={hx} cy={hy} r={6} fill="#fff6e2" /> : null}
				<circle cx={P[3][0]} cy={P[3][1]} r={5} fill="#fff2d6" />
			</g>
		);
	}
	const strands = amp > 2 ? [0, 2.1, 4.2] : [0];
	return (
		<g style={{filter: glow}}>
			{strands.map((ph, i) => (
				<path key={i} d={strandPath(0, 1, t, i === 0 ? amp * 0.35 : amp, ph)} stroke={WARM} strokeWidth={(i === 0 ? 3 : 1.2) * (0.45 + 0.55 * s)} fill="none" opacity={(i === 0 ? 0.9 : 0.55) * (0.35 + 0.65 * s)} strokeLinecap="round" />
			))}
			<circle cx={P[3][0]} cy={P[3][1]} r={3 + 2 * s} fill="#fff2d6" opacity={0.4 + 0.6 * s} />
		</g>
	);
};

/** Açıklama: kelimeden kaşığa giden, her biri bir öncekinin aynısı ama daha sönük sinyal boncukları. */
const Signals: React.FC<{t: number}> = ({t}) => {
	const vis = Math.min(ramp(t, T.neden - 0.2, T.neden + 0.6), ramp(t, T.deney - 0.5, T.deney + 0.2, 1, 0));
	if (vis <= 0) return null;
	return (
		<g opacity={vis}>
			<path d={strandPath(0, 1, 0, 0, 0)} stroke="#d9c3a0" strokeWidth={1.4} strokeDasharray="4 10" fill="none" opacity={0.5} />
			{new Array(BEAD_N).fill(0).map((_, k) => {
				const st = BEAD_START + k * BEAD_GAP;
				const u = (t - st) / BEAD_TRAVEL;
				if (u < 0 || u > 1.15) return null;
				const b = Math.exp(-k * 0.3);
				const [x, y] = bez(Math.min(1, u));
				const fade = u > 1 ? 1 - (u - 1) / 0.15 : 1;
				return (
					<g key={k} opacity={fade}>
						<circle cx={x} cy={y} r={30} fill={WARM} opacity={0.55 * b} style={{filter: 'blur(10px)'}} />
						<circle cx={x} cy={y} r={10} fill="#fff4de" opacity={0.12 + 0.88 * b} />
					</g>
				);
			})}
		</g>
	);
};

const Word: React.FC<{t: number}> = ({t}) => {
	const g = glowAt(t);
	const sp = spreadAt(t);
	const col = mixc('#7d746a', '#fff1d8', g);
	return (
		<div style={{position: 'absolute', top: 720, width: '100%', display: 'flex', justifyContent: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 190, color: col}}>
			{'kaşık'.split('').map((ch, j) => {
				const dx = (j - 2) * 46 * sp + (random(`wx${j}`) - 0.5) * 18 * sp;
				const dy = (random(`wy${j}`) - 0.5) * 70 * sp + Math.sin(t * 0.9 + j) * 4 * sp;
				const r = (random(`wr${j}`) - 0.5) * 26 * sp;
				return (
					<span key={j} style={{display: 'inline-block', transform: `translate(${dx}px, ${dy}px) rotate(${r}deg)`, opacity: 1 - 0.25 * sp, textShadow: g > 0.02 ? `0 0 ${30 * g}px rgba(255,207,138,${g}), 0 0 ${80 * g}px rgba(255,170,80,${0.6 * g})` : 'none'}}>
						{ch}
					</span>
				);
			})}
		</div>
	);
};

// ---------- mutfak dünyası (1080×1920 dünya koordinatı; kanca A ile birebir aynı ilk kare) ----------
export const Kitchen: React.FC<{t: number; word?: React.ReactNode}> = ({t, word}) => {
	// lamba: hep çok hafif, sessizlikte belirgin salınım
	const sway = Math.sin(t * 1.3) * (0.25 + 1.1 * Math.min(ramp(t, T.sessizlik, T.sessizlik + 0.8), ramp(t, T.geri + 1, T.geri + 3, 1, 0)));
	const g = glowAt(t);
	// kelimenin ışığı masaya da düşer
	const wordLight = 0.25 * g;
	return (
		<AbsoluteFill style={{background: '#07060a', overflow: 'hidden'}}>
			<AbsoluteFill style={{top: 1080, background: 'linear-gradient(180deg, #2a1d14 0%, #1a120c 40%, #0b0806 100%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35}}>
				{new Array(14).fill(0).map((_, i) => (
					<path key={i} d={`M -20 ${1110 + i * 60 + random(`w${i}`) * 20} Q 540 ${1100 + i * 62 + random(`q${i}`) * 30} 1100 ${1115 + i * 60}`} stroke="#4a3322" strokeWidth={2 + random(`s${i}`) * 3} fill="none" />
				))}
			</svg>
			<AbsoluteFill style={{transform: `rotate(${sway}deg)`, transformOrigin: '552px 0px'}}>
				<AbsoluteFill style={{background: 'radial-gradient(42% 14% at 52% 62%, rgba(255,196,120,0.55), rgba(255,160,80,0.18) 55%, rgba(0,0,0,0) 100%)'}} />
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,214,150,0.16), rgba(255,200,130,0.05) 60%, rgba(0,0,0,0))', clipPath: 'polygon(44% 0, 58% 0, 92% 64%, 12% 64%)', filter: 'blur(6px)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<line x1={552} y1={-200} x2={552} y2={70} stroke="#111" strokeWidth={4} />
					<path d="M 470 130 Q 552 50 634 130 Z" fill="#1b1713" />
					<ellipse cx={552} cy={132} rx={84} ry={12} fill="#ffe2b0" />
					<ellipse cx={552} cy={132} rx={130} ry={40} fill="#ffcf8a" opacity={0.35} style={{filter: 'blur(18px)'}} />
				</svg>
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(22% 8% at 52% 58%, rgba(255,214,160,${wordLight}), rgba(0,0,0,0) 100%)`}} />
			<DriftDust t={t} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<Thread t={t} />
				<Signals t={t} />
				<Spoon x={560} y={1220} rot={-8} />
			</svg>
			{word ?? <Word t={t} />}
		</AbsoluteFill>
	);
};

const DriftDust: React.FC<{t: number}> = ({t}) => (
	<div style={{position: 'absolute', inset: 0, transform: `translate(${Math.sin(t * 0.21) * 14}px, ${-t * 3.2}px)`}}>
		<Dust seed="a" box={[200, 140, 680, 1200]} />
	</div>
);

// ---------- kamera ----------
type Key = [number, number, number, number]; // [t, zoom, odakX, odakY]
const camAt = (t: number, keys: Key[]) => {
	const ts = keys.map((k) => k[0]);
	return [1, 2, 3].map((i) => interpolate(t, ts, keys.map((k) => k[i]), {...clamp, easing: ez})) as [number, number, number];
};
const Cam: React.FC<{t: number; keys: Key[]; children: React.ReactNode}> = ({t, keys, children}) => {
	const [z, fx, fy] = keys.length > 1 ? camAt(t, keys) : [keys[0][1], keys[0][2], keys[0][3]];
	// odak noktası ekranın ortasına gelir; kenar dışına taşmayacak şekilde sınırla
	const x = Math.min(0, Math.max(1080 - 1080 * z, 540 - fx * z));
	const y = Math.min(0, Math.max(1920 - 1920 * z, 960 - fy * z));
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** Mutfak çekimi: t0 = çekimin başladığı mutlak saniye. */
export const KitchenShot: React.FC<{t0: number; keys: Key[]; children?: React.ReactNode}> = ({t0, keys, children}) => {
	const t = useT(t0);
	return (
		<AbsoluteFill>
			<Cam t={t} keys={keys}>
				<Kitchen t={t} />
			</Cam>
			{children}
		</AbsoluteFill>
	);
};

// 1) Kanca: ilk kare = taslak A. Her "kaşık"ta minik bir itme.
export const HookShot: React.FC = () => {
	const t = useT(0);
	const z = 1 + 0.14 * ramp(t, 0, T.tuhaf) + REPS.reduce((a, r) => a + 0.012 * pulse(t, r, 5), 0);
	return (
		<AbsoluteFill>
			<Cam t={t} keys={[[0, z, 540 + 8 * ramp(t, 0, T.tuhaf), 960 - 30 * ramp(t, 0, T.tuhaf)]]}>
				<Kitchen t={t} />
			</Cam>
			<div style={{position: 'absolute', inset: 0, opacity: interpolate(t, [T.tekrar + 2.6, T.tekrar + 3.4], [1, 0], clamp)}}>
				<HookLines pre="İÇİNDEN" lines={['“KAŞIK” DE.']} accent="DURMA." top={250} size={104} />
			</div>
		</AbsoluteFill>
	);
};

// 5) "İlk fark ettiğimde ben de ürpermiştim": arkadan geniş plan, masada tek başına biri.
export const BehindShot: React.FC<{t0: number}> = ({t0}) => {
	const t = useT(t0);
	const z = interpolate(t, [t0, t0 + 2.6], [1.0, 1.07], clamp);
	const shiver = 2 * pulse(t, 15.6, 3) * Math.sin(t * 40);
	return (
		<AbsoluteFill style={{background: '#050407', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
				{/* duvar ve uzak pencere */}
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #0c0a10 0%, #0a0809 60%, #050405 100%)'}} />
				<div style={{position: 'absolute', left: 760, top: 420, width: 190, height: 300, background: 'linear-gradient(180deg, #121a2a, #0b101c)', boxShadow: 'inset 0 0 0 8px #07060a', opacity: 0.8}} />
				{/* masa düzlemi + ışık havuzu */}
				<div style={{position: 'absolute', left: 90, top: 1020, width: 900, height: 230, background: 'linear-gradient(180deg, #2a1c12, #140d08)', clipPath: 'polygon(14% 0, 86% 0, 100% 100%, 0 100%)'}} />
				<AbsoluteFill style={{background: 'radial-gradient(30% 9% at 50% 56%, rgba(255,196,120,0.55), rgba(0,0,0,0) 100%)'}} />
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,214,150,0.12), rgba(0,0,0,0) 70%)', clipPath: 'polygon(46% 0, 54% 0, 74% 57%, 26% 57%)', filter: 'blur(8px)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<line x1={540} y1={0} x2={540} y2={380} stroke="#111" strokeWidth={3} />
					<path d="M 486 420 Q 540 360 594 420 Z" fill="#1b1713" />
					<ellipse cx={540} cy={421} rx={55} ry={8} fill="#ffe2b0" />
					<ellipse cx={540} cy={421} rx={90} ry={26} fill="#ffcf8a" opacity={0.35} style={{filter: 'blur(14px)'}} />
					{/* masadaki küçük kaşık ve sönük kelime */}
					<g transform="translate(540 1085) scale(0.28)">
						<Spoon x={0} y={0} rot={-8} />
					</g>
				</svg>
				<div style={{position: 'absolute', top: 905, width: '100%', textAlign: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 64, color: '#7d746a', letterSpacing: '0.18em'}}>kaşık</div>
				{/* ön planda oturan kişi: sıcak kenar ışığı */}
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `translateX(${shiver}px)`}}>
					<Person x={540} y={1990} h={780} noArms fill="#030305" rim="#ffcf8a" rimO={0.85} width={1.3} />
				</svg>
			</AbsoluteFill>
			<Dust seed="be" box={[300, 380, 480, 700]} n={30} />
		</AbsoluteFill>
	);
};

// 6) İsim: geniş plan + ince başlık
export const NameOverlay: React.FC<{t0: number}> = ({t0}) => {
	const t = useT(t0);
	const a = Math.min(ramp(t, T.isim - 0.15, T.isim + 0.5), ramp(t, T.neden - 0.35, T.neden, 1, 0));
	const ls = interpolate(t, [T.isim, T.neden], [0.42, 0.5], clamp);
	return (
		<AbsoluteFill style={{top: 470, height: 'auto', alignItems: 'center', opacity: a, pointerEvents: 'none'}}>
			<div style={{fontFamily: SANS, fontWeight: 300, fontSize: 84, letterSpacing: `${ls}em`, color: '#fff3e0', textShadow: '0 6px 30px rgba(0,0,0,0.9)', paddingLeft: '0.45em'}}>ANLAMSAL</div>
			<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: `${ls * 0.7}em`, color: WARM, textShadow: `0 0 30px ${WARM}55, 0 6px 30px rgba(0,0,0,0.9)`, paddingLeft: '0.3em'}}>DOYUM</div>
			<div style={{marginTop: 18, fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: '0.3em', color: 'rgba(255,240,220,0.65)'}}>SEMANTIC SATIATION</div>
		</AbsoluteFill>
	);
};

// 9–10) Deney: aynı masada defter; satırlar aşağı indikçe harfler çözülür
const ROWS = 11;
export const NotebookShot: React.FC<{t0: number; keys: Key[]}> = ({t0, keys}) => {
	const t = useT(t0);
	const loosen = 1 + 0.8 * ramp(t, T.cogu, T.sessizlik);
	const label = Math.min(ramp(t, 30.85, 31.3), ramp(t, T.cogu + 1.6, T.cogu + 2.2, 1, 0));
	const write = ramp(t, T.deney, T.cogu + 3); // kalem son satırda yazıyor
	return (
		<AbsoluteFill style={{background: '#08070a'}}>
			<Cam t={t} keys={keys}>
				<AbsoluteFill style={{background: '#08070a', overflow: 'hidden'}}>
					<AbsoluteFill style={{background: 'linear-gradient(180deg, #120d0a 0%, #1d1510 60%, #0a0706 100%)'}} />
					<AbsoluteFill style={{background: 'radial-gradient(55% 35% at 40% 40%, rgba(255,200,130,0.45), rgba(255,160,80,0.12) 55%, rgba(0,0,0,0) 80%)'}} />
					<div style={{position: 'absolute', left: 120, top: 520, width: 840, height: 1180, transform: 'perspective(1600px) rotateX(18deg) rotateZ(-4deg)', transformOrigin: '50% 30%'}}>
						<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #f3ead9 0%, #e6dac3 60%, #cdbfa6 100%)', borderRadius: 6, boxShadow: '0 40px 80px rgba(0,0,0,0.7)'}} />
						<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(60% 45% at 40% 12%, rgba(255,226,180,0.5), rgba(0,0,0,0) 70%), radial-gradient(90% 80% at 40% 10%, rgba(0,0,0,0) 45%, rgba(25,15,6,0.7) 100%)', borderRadius: 6}} />
						<svg width={840} height={1180} style={{position: 'absolute', inset: 0}}>
							<line x1={110} y1={0} x2={110} y2={1180} stroke="#e0807a" strokeWidth={2} opacity={0.6} />
							{new Array(ROWS + 3).fill(0).map((_, i) => (
								<line key={i} x1={0} y1={90 + i * 86} x2={840} y2={90 + i * 86} stroke="#8fa9c9" strokeWidth={2} opacity={0.45} />
							))}
						</svg>
						{new Array(ROWS + 1).fill(0).map((_, i) => {
							const k = Math.min(1.6, Math.max(0, (i - 4) / (ROWS - 5)) * loosen);
							const last = i === ROWS;
							const letters = 'kalem'.split('');
							const shown = last ? Math.floor(write * 5.99) : 5;
							return (
								<div key={i} style={{position: 'absolute', left: 140, top: 18 + i * 86, display: 'flex', gap: 4 + k * 24, fontFamily: HAND, fontWeight: 600, fontSize: 74, color: '#1c2a55', opacity: 0.92 - Math.min(0.4, k * 0.25)}}>
									{letters.slice(0, shown).map((ch, j) => {
										const wob = Math.sin(t * 1.2 + i + j * 1.7) * 3 * k;
										return (
											<span key={j} style={{display: 'inline-block', transform: `translateY(${(random(`cy${i}${j}`) - 0.5) * 30 * k + wob}px) rotate(${(random(`cr${i}${j}`) - 0.5) * 40 * k}deg)`, opacity: 1 - Math.min(0.7, k * random(`co${i}${j}`) * 0.6)}}>
												{ch}
											</span>
										);
									})}
								</div>
							);
						})}
					</div>
					{/* kalem: son satırın ucunda, yazarken hafif kıpırdar */}
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<g transform={`translate(${640 + write * 150 + Math.sin(t * 9) * 4} ${1560 + Math.cos(t * 7) * 3}) rotate(-38)`}>
							<ellipse cx={20} cy={40} rx={260} ry={20} fill="#000" opacity={0.5} style={{filter: 'blur(10px)'}} />
							<rect x={-240} y={-14} width={420} height={28} rx={8} fill="#1f2a44" />
							<rect x={-240} y={-14} width={420} height={8} rx={4} fill="#5a6c94" opacity={0.7} />
							<path d="M 180 -14 L 240 0 L 180 14 Z" fill="#c9b48a" />
							<path d="M 226 -3 L 240 0 L 226 3 Z" fill="#222" />
						</g>
					</svg>
					<div style={{position: 'absolute', inset: 0, transform: `translateY(${-(t - t0) * 4}px)`}}>
						<Dust seed="nb" box={[80, 500, 760, 900]} n={36} />
					</div>
				</AbsoluteFill>
			</Cam>
			<AbsoluteFill style={{top: 250, height: 'auto', alignItems: 'center', opacity: label}}>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: '0.34em', color: '#fff3e0', padding: '16px 34px', background: 'rgba(10,8,6,0.72)', borderRadius: 8, backdropFilter: 'blur(4px)'}}>IG NOBEL · EDEBİYAT · 2023</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};


// Rekonstrüktif Bellek · Sahne 4 — anlatıcı, soyut "kurgu masası".
// 0–4,4: karanlık masada iki fotoğraf karesi süzülür: Mert'in köpekli karesi, Can'ın kazlı karesi (aynı kadraj).
// 4,4–6,0: köpekli kare ortaya gelir; vizör (● REC) belirir: "beyin kamera gibi…" · 6,0: "…kaydetmez" → cam gibi kırılır.
// 8,4–10,6: parçalar dönerek yerine oturur, ama bazıları artık KAZLI karenin parçası (gün batımı öğleye, köpeğin gövdesi kaza döner).
// 11,8–16,9: DUYGU (turuncu: korku köpeği büyütür) · BEKLENTİ (altın: kahraman Mert) · SONRADAN DUYULAN ("Kazdı o!" birkaç parçayı çevirir).
// 17,2–20,2: REKONSTRÜKTİF BELLEK · 20,3–: karanlıkta telefon yanar: "Peki ya o video?"
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {DialogAudio, Line, Subtitle} from '../EvGenci/dialog';
import {Bokeh, clamp01, easeInOut, easeOut, H, Layer, range, smooth01, W} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {ANLATICI_WORDS} from './words';

const fr = (s: number) => Math.round(s * 30);
const NAR = 0.4; // anlatıcı dosyasının sahnedeki başlangıcı
const at = (fileT: number) => NAR + fileT; // dosya zamanı → sahne zamanı
export const BELLEK4_FRAMES = fr(at(21.32) + 1.3);
const T = {
	center: at(4.0),
	crack: at(5.58),
	gather: at(8.0),
	duygu: at(11.36),
	beklenti: at(12.32),
	sonradan: at(13.56),
	karisir: at(15.28),
	baslik: at(17.92),
	video: at(20.08),
};

const N = (from: number, to: number, text: string): Line => ({who: 'anlatici', src: 'rekonstruktif-bellek/anlatici.mp3', words: ANLATICI_WORDS, from, to, at: at(from), text});
const L: Line[] = [
	N(0, 3.8, 'Peki aynı anı nasıl bu kadar farklı hatırlıyorlar?'),
	N(4.0, 6.56, 'Çünkü beyin, kamera gibi kaydetmez.'),
	N(6.72, 11.2, 'Bir anıyı her hatırladığında, kalan parçalardan onu yeniden kurar.'),
	N(11.36, 16.52, 'Duyguların, beklentilerin, sonradan duyduğun şeyler… hepsi araya karışır.'),
	N(16.8, 19.64, 'Psikolojide buna, rekonstrüktif bellek deniyor.'),
	N(20.08, 21.4, 'Peki ya o video?'),
];
const A_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);
const IMG_A = A_('kare/kopek.jpg');
const IMG_B = A_('kare/kaz.jpg');

// ---------- kart ve parçalar ----------
const CW = 600;
const CH = 1067;
const CX = 540;
const CY = 880;
const COLS = 5;
const ROWS = 8;
const rnd = (i: number, k: number) => Math.abs((Math.sin((i + 1) * 12.9898 * k + k * 4.1) * 43758.5453) % 1);
type Piece = {pts: [number, number][]; c: [number, number]; i: number; u: number; v: number};
/** titreşimli ızgara → üçgen parçalar (cam kırığı gibi) */
const PIECES: Piece[] = (() => {
	const vx = (cI: number, rI: number): [number, number] => {
		const inner = cI > 0 && cI < COLS && rI > 0 && rI < ROWS;
		const j = inner ? 0.36 : 0;
		const k = cI * 31 + rI * 7;
		return [(cI + (rnd(k, 1.3) - 0.5) * j) * (CW / COLS), (rI + (rnd(k, 2.7) - 0.5) * j) * (CH / ROWS)];
	};
	const out: Piece[] = [];
	for (let r = 0; r < ROWS; r++)
		for (let c = 0; c < COLS; c++) {
			const a = vx(c, r);
			const b = vx(c + 1, r);
			const d = vx(c + 1, r + 1);
			const e = vx(c, r + 1);
			const tris: [number, number][][] = (r + c) % 2 ? [[a, b, d], [a, d, e]] : [[a, b, e], [b, d, e]];
			for (const p of tris) {
				const cx = (p[0][0] + p[1][0] + p[2][0]) / 3;
				const cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
				out.push({pts: p, c: [cx, cy], i: out.length, u: cx / CW, v: cy / CH});
			}
		}
	return out;
})();
const inBox = (p: Piece, u0: number, u1: number, v0: number, v1: number) => p.u > u0 && p.u < u1 && p.v > v0 && p.v < v1;
/** yeniden kurulurken kazlı kareden gelen parçalar: kazın yeri ve gökyüzünün sağ üstü */
const SWAP1 = (p: Piece) => inBox(p, 0.3, 0.66, 0.52, 0.76) || inBox(p, 0.55, 1.01, -0.01, 0.17);
/** "sonradan duyulan": birkaç parça daha döner */
const SWAP2 = (p: Piece) => !SWAP1(p) && (inBox(p, 0.0, 0.45, 0.0, 0.2) || inBox(p, 0.66, 1.01, 0.6, 0.8));
const DUYGU = (p: Piece) => inBox(p, 0.3, 0.7, 0.0, 0.32); // köpeğin başı
const BEKLENTI = (p: Piece) => inBox(p, 0.68, 1.01, 0.28, 0.95); // Mert

const COLORS = {duygu: '#ff8a3a', beklenti: '#ffd25a', sonradan: '#7fd0ff'};

const PieceView: React.FC<{p: Piece; src: string; tx: number; ty: number; rot: number; sc: number; flip: number; glow?: string; glowK?: number}> = ({p, src, tx, ty, rot, sc, flip, glow, glowK = 0}) => {
	const poly = p.pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				top: 0,
				width: CW,
				height: CH,
				transformOrigin: `${p.c[0]}px ${p.c[1]}px`,
				transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${sc * flip}, ${sc})`,
				clipPath: `polygon(${poly})`,
				filter: glow && glowK > 0 ? `brightness(${1 + 0.35 * glowK}) drop-shadow(0 0 0 ${glow})` : undefined,
			}}
		>
			<Img src={src} style={{width: CW, height: CH, display: 'block'}} />
			{glow && glowK > 0 ? <div style={{position: 'absolute', inset: 0, background: glow, opacity: 0.32 * glowK, mixBlendMode: 'screen'}} /> : null}
		</div>
	);
};

/** Kart: tam fotoğraf (kırılmadan önce) */
const Card: React.FC<{src: string; x: number; y: number; s: number; rot: number; opacity?: number; children?: React.ReactNode}> = ({src, x, y, s, rot, opacity = 1, children}) => (
	<div style={{position: 'absolute', left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, transform: `rotate(${rot}deg) scale(${s})`, opacity, boxShadow: '0 30px 80px rgba(0,0,0,0.6)', outline: '6px solid #f4efe6'}}>
		<Img src={src} style={{width: CW, height: CH, display: 'block'}} />
		{children}
	</div>
);

const Chip: React.FC<{text: string; color: string; k: number; y: number; extra?: React.ReactNode}> = ({text, color, k, y, extra}) =>
	k <= 0 ? null : (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 30px', borderRadius: 40, background: 'rgba(16,14,20,0.78)', border: `2px solid ${color}`, boxShadow: `0 0 30px ${color}55`}}>
				<div style={{width: 18, height: 18, borderRadius: 9, background: color, boxShadow: `0 0 14px ${color}`}} />
				<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: '0.12em', color: '#fff6ea'}}>{text}</div>
				{extra}
			</div>
		</div>
	);

export const BellekSahne4: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	// --- kartlar (kırılmadan önce) ---
	const toCenter = easeInOut(range(t, T.center, T.center + 1.0));
	const bob = (k: number) => Math.sin(t * 1.1 + k) * 10;
	const pull = 1.06 - 0.08 * easeInOut(range(t, 0, T.center));
	const ax = 300 + (CX - 300) * toCenter;
	const as = 0.7 * pull + (1 - 0.7 * pull) * toCenter;
	const arot = -4 * (1 - toCenter);
	const bx = 780 + 420 * toCenter;
	const rec = smooth01(range(t, T.center + 0.5, T.center + 0.8)) * (t < T.crack ? 1 : 0);
	const crackK = range(t, T.crack, T.crack + 0.14);
	const broken = t >= T.crack + 0.12;
	// --- parçalar ---
	const dim = smooth01(range(t, at(16.8), at(17.6)));
	const out = smooth01(range(t, T.video - 0.3, T.video + 0.2));
	const pieces = PIECES.map((p) => {
		const dx = p.c[0] - CW / 2;
		const dy = p.c[1] - CH / 2;
		const len = Math.hypot(dx, dy) + 1;
		const burst = easeOut(range(t, T.crack + 0.1, T.crack + 1.3));
		const drift = range(t, T.crack + 0.1, T.gather + 2.6);
		const ex = (dx / len) * (70 + 170 * rnd(p.i, 3.1)) + (rnd(p.i, 5.3) - 0.5) * 120 + Math.sin(t * 0.9 + p.i) * 14 + drift * (rnd(p.i, 9.1) - 0.5) * 60;
		const ey = (dy / len) * (70 + 170 * rnd(p.i, 4.7)) + (rnd(p.i, 6.1) - 0.5) * 120 + Math.cos(t * 0.8 + p.i) * 14;
		const er = (rnd(p.i, 7.7) - 0.5) * 140;
		const es = 1 + 0.25 * rnd(p.i, 8.3);
		const start = T.gather + 0.4 + rnd(p.i, 11.1) * 1.8;
		const back = easeInOut(range(t, start, start + 0.5));
		const k = burst * (1 - back);
		// "hepsi araya karışır": hafif dönen karışma
		const mix = Math.sin(range(t, T.karisir, T.karisir + 1.2) * Math.PI);
		const mx = mix * (rnd(p.i, 13.3) - 0.5) * 70;
		const my = mix * (rnd(p.i, 14.9) - 0.5) * 70;
		const mr = mix * (rnd(p.i, 15.1) - 0.5) * 40;
		// kaynak: köpek → yer değiştiren parçalar kaz
		let src = IMG_A;
		let flip = 1;
		if (SWAP1(p) && t >= start) src = IMG_B;
		if (SWAP2(p)) {
			const fs = T.sonradan + 0.35 + rnd(p.i, 17.7) * 0.7;
			const fk = range(t, fs, fs + 0.3);
			flip = Math.abs(Math.cos(fk * Math.PI));
			if (fk >= 0.5) src = IMG_B;
		}
		// vurgu
		const kD = smooth01(range(t, T.duygu, T.duygu + 0.35)) * (1 - smooth01(range(t, T.karisir, T.karisir + 0.5)));
		const kB = smooth01(range(t, T.beklenti, T.beklenti + 0.35)) * (1 - smooth01(range(t, T.karisir, T.karisir + 0.5)));
		const kS = SWAP2(p) ? smooth01(range(t, T.sonradan, T.sonradan + 0.35)) * (1 - smooth01(range(t, T.karisir, T.karisir + 0.5))) : 0;
		let glow: string | undefined;
		let gk = 0;
		let grow = 0;
		if (DUYGU(p) && kD > 0) {
			glow = COLORS.duygu;
			gk = kD;
			grow = 0.1 * kD;
		}
		if (BEKLENTI(p) && kB > 0) {
			glow = COLORS.beklenti;
			gk = kB;
		}
		if (kS > 0) {
			glow = COLORS.sonradan;
			gk = kS;
		}
		const growX = (p.c[0] - CW * 0.5) * grow;
		const growY = (p.c[1] - CH * 0.15) * grow;
		return <PieceView key={p.i} p={p} src={src} tx={ex * k + mx + growX} ty={ey * k + my + growY} rot={er * k + mr} sc={(1 + (es - 1) * k) * (1 + grow)} flip={flip} glow={glow} glowK={gk} />;
	});
	// kenar parlaklıkları (kırılma anı)
	const cracks = PIECES.map((p) => <polygon key={p.i} points={p.pts.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={crackK * (1 - range(t, T.crack + 0.12, T.crack + 0.4))} />);
	const titleK = smooth01(range(t, T.baslik, T.baslik + 0.5)) * (1 - smooth01(range(t, T.video - 0.5, T.video)));
	const phone = smooth01(range(t, T.video + 0.25, T.video + 0.6));
	const chipOut = 1 - smooth01(range(t, at(16.6), at(17.0)));
	return (
		<AbsoluteFill style={{background: '#0f0d12'}}>
			{/* kurgu masası: koyu yüzey, üstten tek ışık, süzülen toz */}
			<AbsoluteFill style={{background: 'radial-gradient(60% 45% at 50% 42%, #2a2430 0%, #15121a 60%, #0b0a0e 100%)'}} />
			<Layer opacity={0.6 * (1 - out)}>
				<Bokeh n={22} seed="bellek4" f={f} colors={['#ffd9a8', '#a8c8ff']} r0={6} r1={26} drift={0.25} opacity={0.18} />
			</Layer>
			<AbsoluteFill style={{opacity: 1 - out, filter: `blur(${8 * dim}px) brightness(${1 - 0.55 * dim})`}}>
				{!broken ? (
					<>
						<Card src={IMG_B} x={bx} y={CY + bob(2)} s={0.7 * pull} rot={4} opacity={1 - toCenter} />
						<Card src={IMG_A} x={ax} y={CY + bob(0) * (1 - toCenter)} s={as} rot={arot}>
							{/* vizör: kamera kaydı */}
							{rec > 0 ? (
								<div style={{position: 'absolute', inset: 0, opacity: rec}}>
									{[
										[30, 30, 1, 1],
										[CW - 30, 30, -1, 1],
										[30, CH - 30, 1, -1],
										[CW - 30, CH - 30, -1, -1],
									].map(([x, y, sx, sy], i) => (
										<div key={i} style={{position: 'absolute', left: sx > 0 ? x : x - 70, top: sy > 0 ? y : y - 70, width: 70, height: 70, borderLeft: sx > 0 ? '5px solid #fff' : undefined, borderRight: sx < 0 ? '5px solid #fff' : undefined, borderTop: sy > 0 ? '5px solid #fff' : undefined, borderBottom: sy < 0 ? '5px solid #fff' : undefined}} />
									))}
									<div style={{position: 'absolute', left: 60, top: 60, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#fff', display: 'flex', alignItems: 'center', gap: 12, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
										<div style={{width: 22, height: 22, borderRadius: 11, background: '#ff3b3b', opacity: Math.floor(f / 10) % 2 ? 1 : 0.3}} />
										REC
									</div>
								</div>
							) : null}
							<svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
								{cracks}
							</svg>
						</Card>
					</>
				) : (
					<div style={{position: 'absolute', left: CX - CW / 2, top: CY - CH / 2, width: CW, height: CH}}>
						{pieces}
						<svg width={CW} height={CH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
							{cracks}
						</svg>
					</div>
				)}
			</AbsoluteFill>
			{/* kırılma flaşı */}
			<AbsoluteFill style={{background: '#ffffff', opacity: 0.55 * crackK * (1 - range(t, T.crack + 0.14, T.crack + 0.45))}} />
			{/* etkenler */}
			<div style={{position: 'absolute', inset: 0, opacity: chipOut}}>
				<Chip text="DUYGU" color={COLORS.duygu} k={smooth01(range(t, T.duygu, T.duygu + 0.3))} y={150} />
				<Chip text="BEKLENTİ" color={COLORS.beklenti} k={smooth01(range(t, T.beklenti, T.beklenti + 0.3))} y={240} />
				<Chip
					text="SONRADAN DUYULAN"
					color={COLORS.sonradan}
					k={smooth01(range(t, T.sonradan, T.sonradan + 0.3))}
					y={330}
					extra={<div style={{marginLeft: 8, padding: '4px 14px', borderRadius: 18, background: '#f4f8fb', color: '#1b2a36', fontFamily: SANS, fontWeight: 700, fontSize: 28}}>“Kazdı o!”</div>}
				/>
			</div>
			{/* başlık */}
			{titleK > 0 ? (
				<AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: titleK}}>
					<div style={{textAlign: 'center', transform: `scale(${1.04 - 0.04 * easeOut(range(t, T.baslik, T.baslik + 1.5))})`}}>
						<div style={{fontFamily: SANS, fontWeight: 300, fontSize: 70, letterSpacing: '0.24em', color: '#fff6ea', lineHeight: 1.25, textShadow: '0 0 30px rgba(255,200,140,0.35)'}}>
							REKONSTRÜKTİF
							<br />
							BELLEK
						</div>
						<div style={{margin: '26px auto 0', width: 420 * easeOut(range(t, T.baslik + 0.2, T.baslik + 0.9)), height: 2, background: '#ffcf9a'}} />
					</div>
				</AbsoluteFill>
			) : null}
			{/* karanlıkta telefon yanar */}
			{phone > 0 ? (
				<AbsoluteFill>
					<AbsoluteFill style={{background: `radial-gradient(40% 25% at 50% 58%, rgba(140,190,255,${0.28 * phone}), rgba(0,0,0,0) 70%)`}} />
					<div style={{position: 'absolute', left: CX - 130, top: 860, width: 260, height: 520, borderRadius: 34, background: '#141418', boxShadow: `0 0 ${80 * phone}px rgba(140,190,255,${0.5 * phone})`, transform: `translateY(${(1 - phone) * 30}px)`}}>
						<div style={{position: 'absolute', inset: 12, borderRadius: 26, background: `linear-gradient(180deg, rgba(60,80,110,${phone}), rgba(30,40,60,${phone}))`}} />
						<div style={{position: 'absolute', left: 26, right: 26, top: 40, height: 70, borderRadius: 16, background: `rgba(240,246,252,${0.92 * phone})`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', opacity: smooth01(range(t, T.video + 0.45, T.video + 0.7))}}>
							<div style={{width: 34, height: 34, borderRadius: 8, background: '#3a7bd5'}} />
							<div style={{fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#1b2a36'}}>Galeri · 1 video</div>
						</div>
						<div style={{position: 'absolute', left: 90, top: 220, width: 80, height: 80, borderRadius: 40, background: `rgba(255,255,255,${0.85 * phone})`}} />
						<div style={{position: 'absolute', left: 120, top: 244, width: 0, height: 0, borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderLeft: '26px solid #2b3440', opacity: phone}} />
					</div>
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
			<Subtitle lines={L} f={f} bottom={300} />
			<DialogAudio lines={L} />
			<Audio src={A_('bilim-pad.mp3')} volume={(k) => 0.32 * Math.min(1, k / 20) * (1 - clamp01((k - fr(T.video - 0.5)) / 15))} />
			<Sequence from={fr(T.crack - 0.12)} layout="none">
				<Audio src={A_('cam-kirilma.mp3')} volume={0.75} />
			</Sequence>
			<Sequence from={fr(T.gather + 0.2)} layout="none">
				<Audio src={A_('parca-tik.mp3')} volume={0.45} />
			</Sequence>
			<Sequence from={fr(T.baslik)} layout="none">
				<Audio src={A_('darbe.mp3')} volume={0.35} endAt={fr(1.4)} />
			</Sequence>
			<Sequence from={fr(T.video + 0.42)} layout="none">
				<Audio src={A_('ding.mp3')} volume={0.7} />
			</Sequence>
			{/* film greni */}
			<AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay'}}>
				<svg width={W} height={H}>
					<filter id="grain4">
						<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 17} />
						<feColorMatrix type="saturate" values="0" />
					</filter>
					<rect width={W} height={H} filter="url(#grain4)" />
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

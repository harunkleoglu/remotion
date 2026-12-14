// Ev Genci Kerem · Bölüm 2 · Sahne 1 "Yeni mezun aranıyor!" (gece, Bölüm 1'in kaldığı an).
// 1.0 Bölüm 1'deki bildirim ("Yeni ilan") · 1.1 donmuş yüz (Bölüm 1'in son karesi), renk geri gelir · 1.1b geri sarma · 1.2 ilan: "Yeni mezun…" · 1.2b "İşte bu benim!"
// 1.3 ilan kayar: nitelikler · 1.4 gülümseme söner · 1.5–1.6 kameraya · 1.7 logo kartı (Bölüm 2)
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {Grade, SANS} from '../Kit/Look';
import {Face, Rewind, Screen} from './b2common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, range, smooth01} from './props';
import {DEADPAN, TitleCard} from './Sahne2';
import {DROPPED, HOPEFUL, READING, ShotNotif} from './Sahne6';
import {KEREM2_WORDS} from './words2';

/** Bildirim girişi süresi (sn): sahnedeki tüm anlar bu kadar kayar */
const O = 1.3;
const k = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 2, from, to, at: at + O, text});
export const B2S1_LINES: Line[] = [
	k(0.08, 3.5, 3.1, 'Yeni mezun, öğrenmeye açık, dinamik ekip arkadaşı arıyoruz…'),
	k(3.72, 4.96, 6.8, 'İşte bu benim!'),
	{...k(5.28, 10.56, 8.35, ''), noSub: true},
	k(10.76, 14.64, 14.66, 'Ben üniversitedeyken gizlice başka bir hayat mı yaşamam gerekiyordu?'),
	k(14.84, 17.16, 18.92, 'Keşke anaokulunda staja başlasaydım.'),
	// L2'nin altyazısı iki parça (ses tek parça çalar)
	{...k(5.28, 7.24, 8.35, 'En az üç yıl sektör deneyimi,'), mute: true},
	{...k(7.28, 10.56, 8.35 + 2.0, 'ileri düzey İngilizce, tercihen ikinci yabancı dil…'), mute: true},
];
const L = B2S1_LINES;
const fr = (s: number) => Math.round(s * 30);
/** Ses dosyasındaki t anı, sahnede hangi saniyeye denk gelir (replik i için) */
const at = (i: number, t: number) => L[i].at + (t - L[i].from);
const word = (w: string, after = 0) => KEREM2_WORDS.find((x) => x.w.startsWith(w) && x.start >= after)!;

export const B2S1 = {
	bildirim: 0,
	donuk: fr(O),
	geri: fr(O + 2.5),
	ekran1: fr(O + 3.0),
	yuz1: fr(L[1].at - 0.12),
	ekran2: fr(L[2].at - 0.15),
	yuz2: fr(lineEnd(L[2]) + 0.12),
	kamera: fr(L[3].at - 0.25),
	baslik: fr(lineEnd(L[4]) + 0.4),
	son: fr(lineEnd(L[4]) + 0.4 + 2.2),
};
export const B2SAHNE1_FRAMES = B2S1.son;

const SMILE: Expression = {...HOPEFUL, mouth: 'smile', eyeOpen: 1.05};

// ---------- ekran içerikleri ----------
const DESC = 'Yeni mezun, öğrenmeye açık, dinamik ekip arkadaşı arıyoruz.';
const REQS: {text: string; t: number}[] = [
	{text: 'En az 3 yıl sektör deneyimi', t: at(2, word('En', 5).start)},
	{text: 'İleri düzey İngilizce', t: at(2, word('ileri').start)},
	{text: 'Tercihen ikinci yabancı dil', t: at(2, word('tercihen').start)},
];

/** İlan detayı. read: açıklamada okunan kısım (0…1) · scroll: aşağı kayma (px) · tf: sahne saniyesi (nitelik maddeleri için) */
const JobPage: React.FC<{read: number; scroll: number; tf: number}> = ({read, scroll, tf}) => {
	const words = DESC.split(' ');
	const n = read * words.length;
	return (
		<g transform={`translate(0 ${-scroll})`}>
			<rect x={80} y={420} width={920} height={250} rx={18} fill="#ffffff" />
			<rect x={110} y={450} width={120} height={120} rx={20} fill="#d9e3f2" />
			<path d="M140 540 l30 -50 l30 50 Z" fill="#7f9cc4" />
			<text x={260} y={500} fontFamily={SANS} fontSize={40} fontWeight={800} fill="#1f2a44">
				Junior Uzman
			</text>
			<text x={260} y={550} fontFamily={SANS} fontSize={28} fill="#6b7890">
				İstanbul · Tam zamanlı
			</text>
			<rect x={260} y={580} width={170} height={44} rx={22} fill="#d8f0de" />
			<text x={345} y={610} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={700} fill="#2f7a46">
				Yeni mezun
			</text>
			<text x={110} y={740} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#3d6fb6">
				İlan açıklaması
			</text>
			{/* okunan kelimeler fosforlu kalemle işaretlenir */}
			<foreignObject x={100} y={760} width={880} height={260}>
				<div style={{fontFamily: SANS, fontSize: 44, lineHeight: 1.45, color: '#1f2a44', fontWeight: 600}}>
					{words.map((w, i) => (
						<span key={i} style={{background: i < n - 0.3 ? 'rgba(255,214,90,0.85)' : 'transparent', borderRadius: 6, padding: '0 4px'}}>
							{w}{' '}
						</span>
					))}
				</div>
			</foreignObject>
			<text x={110} y={1110} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#3d6fb6">
				Aranan nitelikler
			</text>
			{REQS.map((r, i) => {
				const p = easeOut(range(tf, r.t - 0.05, r.t + 0.25));
				const big = 1 + i * 0.07;
				return (
					<g key={i} opacity={p} transform={`translate(${110 + (1 - p) * 40} ${1180 + i * 130}) scale(${big})`}>
						<circle cx={16} cy={-14} r={11} fill={i === 0 ? '#d6453d' : '#3d6fb6'} />
						<text x={42} y={0} fontFamily={SANS} fontSize={42} fontWeight={i === 0 ? 800 : 700} fill={i === 0 ? '#b8332c' : '#1f2a44'}>
							{r.text}
						</text>
					</g>
				);
			})}
		</g>
	);
};

const ShotScreen: React.FC<{start: number; second: boolean}> = ({start, second}) => {
	const lf = useCurrentFrame();
	const f = lf + start;
	const tf = f / 30;
	const tl = tf - L[0].at + L[0].from; // L0 ses zamanı
	const nWords = KEREM2_WORDS.filter((w) => w.start >= L[0].from - 0.01 && w.end <= L[0].to + 0.01);
	const read = second ? 1 : nWords.filter((w) => tl >= w.start + 0.1).length / nWords.length;
	const scroll = second ? 380 * easeInOut(range(tf, L[2].at - 0.1, REQS[0].t + 0.1)) : 0;
	// her maddede mini sarsıntı
	const hit = REQS.reduce((s, r) => s + Math.max(0, 1 - Math.abs(tf - r.t - 0.12) * 8), 0);
	const z = second ? 1.32 + 0.08 * range(tf, L[2].at, lineEnd(L[2])) : 1.3 + 0.06 * (lf / 110);
	return (
		<AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * 6 * hit}px, ${Math.cos(f * 1.9) * 5 * hit}px)`}}>
			<Screen z={z} origin={second ? '540px 820px' : '540px 700px'} right="İlan detayı">
				<JobPage read={read} scroll={scroll} tf={tf} />
			</Screen>
		</AbsoluteFill>
	);
};

export const B2Sahne1: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	const talk = talkAt(L, 'kerem', f);

	// 1.1 donmuş yüz → 1.1b geri sarma
	const rw = range(f, B2S1.geri, B2S1.ekran1); // 0…1 geri sarma
	const freezeExpr: Expression = rw <= 0 ? DROPPED : rw < 0.45 ? {...READING, mouth: 'neutral'} : SMILE;
	const desat = rw > 0 ? 0 : 1 - smooth01(range(f, B2S1.donuk + 12, B2S1.donuk + 66));
	const jitter = rw > 0 ? Math.sin(f * 7.1) * 14 * (1 - Math.abs(rw - 0.5) * 1.2) : 0;

	// 1.4 gülümseme söner
	const fade = smooth01(range(f, B2S1.yuz2 + 4, B2S1.yuz2 + 26));
	const fadeExpr: Expression = fade < 0.5 ? {...READING, look: [0, 0.8]} : {...DROPPED, look: [0, 0.6]};

	// 1.5–1.6 kameraya
	const turn = smooth01(range(f, B2S1.kamera, B2S1.kamera + 10));
	const camExpr: Expression = turn < 0.5 ? DROPPED : {...DEADPAN, look: [0, 0], eyeOpen: 0.62};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(B2S1.bildirim, B2S1.donuk, <ShotNotif />)}
			{seq(
				B2S1.donuk,
				B2S1.ekran1,
				<AbsoluteFill style={{transform: `translateX(${jitter}px)`}}>
					<Face f={B2S1.donuk + Math.min(f, B2S1.geri) - B2S1.donuk} expr={freezeExpr} push={1.1 + 0.05 * easeInOut(range(f, B2S1.donuk, B2S1.geri))} desat={desat} blink={f >= B2S1.donuk + 52 && f < B2S1.donuk + 56 ? 1 : 0} glow={0.24} />
					<Rewind f={f} k={rw > 0 ? 1 - Math.abs(rw - 0.5) * 1.6 : 0} />
				</AbsoluteFill>,
			)}
			{seq(B2S1.ekran1, B2S1.yuz1, <ShotScreen start={B2S1.ekran1} second={false} />)}
			{seq(B2S1.yuz1, B2S1.ekran2, <Face f={f} expr={t < lineEnd(L[1]) ? HOPEFUL : SMILE} talk={talk} push={1.06 + 0.04 * range(f, B2S1.yuz1, B2S1.ekran2)} glow={0.3} />)}
			{seq(B2S1.ekran2, B2S1.yuz2, <ShotScreen start={B2S1.ekran2} second />)}
			{seq(B2S1.yuz2, B2S1.kamera, <Face f={f} expr={fadeExpr} push={1.06 + 0.06 * easeInOut(range(f, B2S1.yuz2, B2S1.kamera))} glow={0.26} />)}
			{seq(
				B2S1.kamera,
				B2S1.baslik,
				<Face
					f={f}
					expr={camExpr}
					talk={talk}
					toCam={turn}
					push={1.04 + 0.14 * easeInOut(range(f, B2S1.kamera, B2S1.baslik))}
					blink={f > fr(lineEnd(L[3]) + 0.15) && f < fr(lineEnd(L[3]) + 0.15) + 4 ? 1 : 0}
					glow={0.18}
				/>,
			)}
			{seq(B2S1.baslik, B2S1.son, <TitleCard ep={2} title="Tecrübesiz Ama Tecrübeli" />)}
			{f < B2S1.baslik ? <Grade vignette={0.6} /> : null}
			{f < B2S1.baslik ? <Subtitle lines={L} f={f} /> : null}
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

// Ev Genci Kerem · Bölüm 2 · Sahne 5 "Beklenen e-posta" (Kerem'in odası, akşam).
// 5.1 ekran: "Başvurunuz başarıyla alındı." · 5.2 "Sonunda!" arkasına yaslanır, çayına uzanır
// 5.3 masada telefon titrer: "iş·ara · Başvurunuz hakkında" · 5.4 "Bu kadar hızlı mı döndüler?"
// 5.5 telefon ekranı: e-posta okunur ↔ yüz · 5.6 okumayı bırakır, telefon iner
// 5.7 kameraya, elinde hâlâ dolu çay bardağı: "İnsan bir düşünür ya… Çayımdan bir yudum bile alamadım."
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {Face, HANDS_LOW, Screen} from './b2common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, range, smooth01, W, H} from './props';
import {DEADPAN} from './Sahne2';
import {TYPE_FRONT} from './Sahne4';
import {DROPPED, HOPEFUL, READING} from './Sahne6';

const k = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 2, from, to, at, text});
export const B2S5_LINES: Line[] = [
	k(43.2, 44.06, 2.2, 'Sonunda!'),
	k(44.25, 45.62, 6.3, 'Bu kadar hızlı mı döndüler?'),
	k(45.82, 47.56, 8.1, 'Başvurunuz için teşekkür ederiz.'),
	k(47.76, 49.92, 10.05, 'Ancak değerlendirmelerimiz sonucunda…'),
	k(50.14, 51.43, 13.75, 'İnsan bir düşünür ya…'),
	k(51.62, 53.28, 15.4, 'Çayımdan bir yudum bile alamadım.'),
];
const L = B2S5_LINES;
const fr = (s: number) => Math.round(s * 30);

export const B2S5 = {
	onay: 0,
	sonunda: fr(1.95),
	telefon: fr(4.45),
	hizli: fr(6.1),
	posta: fr(7.9),
	okur: fr(10.9),
	kamera: fr(13.35),
	son: fr(lineEnd(L[5]) + 0.95),
};
export const B2SAHNE5_FRAMES = B2S5.son;
/** ses betiği için (sn) */
export const B2S5_EVENTS = {ding: 0.45, reach: 3.35, buzz: [4.65, 5.3], lower: 12.55, cam: B2S5.kamera / 30};
const E = B2S5_EVENTS;

// ---------- ifadeler ----------
const RELIEF: Expression = {name: 'Oh be', eyeOpen: 0.55, look: [0, -0.6], brows: [-1, -1, 0.4, -1], mouth: 'smile'};
const PLEASED: Expression = {...HOPEFUL, name: 'Keyifli', eyeOpen: 0.95, look: [-0.8, 0.2], mouth: 'smile'};
const ALERT: Expression = {...HOPEFUL, name: 'Telefona bakar', eyeOpen: 1.2, look: [0.9, 1.1], brows: [-3, -3, 1.2, -0.5], mouth: 'neutral'};
const EAGER: Expression = {...HOPEFUL, name: 'Heyecan', eyeOpen: 1.3, look: [0.3, 0.9], brows: [-4, -4, 1.4, -0.5], mouth: 'smile'};
const CAM: Expression = {...DEADPAN, look: [0, 0]};

// ---------- pozlar ----------
const BASE = (view = 0): Pose => ({...TYPE_FRONT(0, view), head: {pitch: 4}, r: HANDS_LOW, l: HANDS_LOW});
const LEAN_BACK: Pose = {...BASE(), id: 'k-yaslan', name: 'Arkasına yaslanır', lean: -7, head: {pitch: -4}};
const REACH: Pose = {...LEAN_BACK, id: 'k-uzan', name: 'Çaya uzanır', r: {h: [0.05, 0.85, 0.5], pole: [1, 0.4, -0.2], hand: "open", dir: [0.2, 0.6, 0.8]}};
const HOLD: Pose = {...BASE(), id: 'k-bardak', name: 'Elde çay', r: {h: [-0.22, 0.55, 0.62], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}};
const HOLD_BACK: Pose = {...HOLD, lean: -7, head: {pitch: -2}};
const SHOW: Pose = {...HOLD, id: 'k-goster', name: 'Bardağı gösterir', r: {h: [-0.3, 0.3, 0.7], pole: [1, 0.7, -0.2], hand: 'fist', prop: 'glass'}};

// ---------- 5.1 onay ekranı ----------
const ShotOnay: React.FC = () => {
	const f = useCurrentFrame();
	const t = f / 30;
	const ok = easeOut(range(t, E.ding, E.ding + 0.25));
	return (
		<Screen z={1.15 + 0.03 * t} origin="540px 900px" right="Adım 14 / 14">
			<text x={80} y={450} fontFamily={SANS} fontSize={30} fill="#6b7890">
				Başvuru formu
			</text>
			<text x={80} y={505} fontFamily={SANS} fontSize={42} fontWeight={800} fill="#1f2a44">
				Müşteri İlişkileri Asistanı
			</text>
			{ok <= 0 ? (
				<g>
					<circle cx={540} cy={870} r={60} fill="none" stroke="#c9d3e2" strokeWidth={12} />
					<path d={`M540 810 A60 60 0 0 1 ${540 + 60 * Math.sin(t * 9)} ${870 - 60 * Math.cos(t * 9)}`} fill="none" stroke="#3d6fb6" strokeWidth={12} strokeLinecap="round" />
					<text x={540} y={1010} textAnchor="middle" fontFamily={SANS} fontSize={30} fill="#5a6a85">
						Gönderiliyor…
					</text>
				</g>
			) : (
				<g opacity={ok} transform={`translate(540 900) scale(${0.85 + 0.15 * ok}) translate(-540 -900)`}>
					<circle cx={540} cy={840} r={100} fill="#2f9a57" />
					<path d="M490 842 L527 879 L596 808" fill="none" stroke="#ffffff" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
					<text x={540} y={1020} textAnchor="middle" fontFamily={SANS} fontSize={44} fontWeight={800} fill="#2f7a46">
						Başvurunuz başarıyla alındı.
					</text>
				</g>
			)}
		</Screen>
	);
};

// ---------- 5.3 masada telefon ----------
const Wood: React.FC = () => (
	<g>
		<rect x={0} y={0} width={W} height={H} fill="#7a5a40" />
		{Array.from({length: 9}, (_, i) => (
			<g key={i}>
				<rect x={0} y={i * 230 - 40} width={W} height={4} fill="#5e4430" opacity={0.6} />
				<path d={`M0 ${i * 230 + 60} C300 ${i * 230 + 30} 700 ${i * 230 + 110} ${W} ${i * 230 + 70}`} fill="none" stroke="#6b4e37" strokeWidth={3} opacity={0.5} />
			</g>
		))}
	</g>
);
const buzzAt = (t: number) => E.buzz.some((b) => t >= b && t < b + 0.42);
const ShotPhoneDesk: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S5.telefon / 30;
	const buzz = buzzAt(t);
	const sx = buzz ? Math.sin(lf * 2.9) * 7 : 0;
	const sy = buzz ? Math.cos(lf * 3.7) * 4 : 0;
	const lit = easeOut(range(t, E.buzz[0], E.buzz[0] + 0.15));
	const card = easeOut(range(t, E.buzz[0] + 0.1, E.buzz[0] + 0.4));
	const z = 1 + 0.06 * easeInOut(range(t, B2S5.telefon / 30, B2S5.hizli / 30));
	return (
		<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 860px'}}>
			<svg width={W} height={H}>
				<Wood />
				{/* sıcak lamba ışığı masada */}
				<defs>
					<radialGradient id="b5-lamp" cx="0.15" cy="0.2" r="0.9">
						<stop offset="0" stopColor="#ffd08a" stopOpacity={0.35} />
						<stop offset="1" stopColor="#000000" stopOpacity={0.35} />
					</radialGradient>
				</defs>
				<rect x={0} y={0} width={W} height={H} fill="url(#b5-lamp)" />
				{/* defter köşesi */}
				<g transform="rotate(12 900 1500)">
					<rect x={700} y={1300} width={520} height={680} rx={8} fill="#e9e3d6" />
					{Array.from({length: 10}, (_, i) => (
						<rect key={i} x={740} y={1360 + i * 50} width={420} height={3} fill="#b9c6da" />
					))}
				</g>
				<g transform={`translate(${540 + sx} ${860 + sy}) rotate(-8)`}>
					<rect x={-215} y={-445} width={430} height={890} rx={56} fill="#000000" opacity={0.35} transform="translate(14 18)" />
					<rect x={-215} y={-445} width={430} height={890} rx={56} fill="#15181d" />
					<rect x={-196} y={-426} width={392} height={852} rx={42} fill={lit > 0 ? '#1c2f52' : '#06070a'} />
					<g opacity={lit}>
						<rect x={-196} y={-426} width={392} height={852} rx={42} fill="#24406e" />
						<text x={0} y={-250} textAnchor="middle" fontFamily={SANS} fontSize={92} fontWeight={300} fill="#ffffff">
							20:14
						</text>
						<g opacity={card} transform={`translate(0 ${(1 - card) * 30})`}>
							<rect x={-176} y={-130} width={352} height={170} rx={26} fill="#ffffff" opacity={0.95} />
							<rect x={-156} y={-110} width={52} height={52} rx={12} fill="#3d6fb6" />
							<text x={-130} y={-75} textAnchor="middle" fontFamily={SANS} fontSize={22} fontWeight={800} fill="#ffffff">
								iş
							</text>
							<text x={-90} y={-88} fontFamily={SANS} fontSize={22} fill="#6b7890">
								iş·ara · şimdi
							</text>
							<text x={-156} y={-12} fontFamily={SANS} fontSize={28} fontWeight={800} fill="#1f2a44">
								Başvurunuz hakkında
							</text>
						</g>
					</g>
					<rect x={-50} y={-414} width={100} height={22} rx={11} fill="#000000" />
				</g>
				{/* titreşim çizgileri */}
				{buzz
					? [-1, 1].map((s) => (
							<g key={s} stroke="#fff3d6" strokeWidth={6} strokeLinecap="round" opacity={0.7}>
								<path d={`M${540 + s * 290} 700 l${s * 30} -14`} />
								<path d={`M${540 + s * 300} 860 l${s * 36} 0`} />
								<path d={`M${540 + s * 290} 1020 l${s * 30} 14`} />
							</g>
						))
					: null}
			</svg>
		</AbsoluteFill>
	);
};

// ---------- 5.5 e-posta ----------
const BODY: string[][] = [['Başvurunuz', 'için', 'teşekkür', 'ederiz.'], ['Ancak', 'değerlendirmelerimiz'], ['sonucunda…']];
const ShotMail: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S5.posta / 30;
	// okunan kelime sayısı: ses satırlarına göre
	const s1 = range(t, L[2].at, lineEnd(L[2]) - 0.15) * 4;
	const s2 = range(t, L[3].at, lineEnd(L[3]) - 0.2) * 3;
	const read = Math.floor(Math.min(4, s1 + 0.6)) + (t >= L[3].at ? Math.floor(Math.min(3, s2 + 0.6)) : 0);
	const z = 1 + 0.09 * easeInOut(range(t, B2S5.posta / 30, B2S5.okur / 30));
	let idx = 0;
	return (
		<AbsoluteFill style={{background: '#0b0d11', transform: `scale(${z})`, transformOrigin: '540px 700px'}}>
			<svg width={W} height={H}>
				<rect x={110} y={180} width={860} height={1700} rx={90} fill="#15181d" />
				<rect x={130} y={200} width={820} height={1660} rx={74} fill="#f6f7fa" />
				<text x={190} y={262} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#1f2a44">
					20:14
				</text>
				<rect x={490} y={226} width={100} height={30} rx={15} fill="#15181d" />
				<text x={180} y={350} fontFamily={SANS} fontSize={32} fill="#3d6fb6">
					‹ Gelen kutusu
				</text>
				<text x={180} y={450} fontFamily={SANS} fontSize={48} fontWeight={800} fill="#1f2a44">
					Başvurunuz hakkında
				</text>
				<circle cx={222} cy={540} r={42} fill="#3d6fb6" />
				<text x={222} y={552} textAnchor="middle" fontFamily={SANS} fontSize={32} fontWeight={800} fill="#ffffff">
					iş
				</text>
				<text x={286} y={532} fontFamily={SANS} fontSize={34} fontWeight={700} fill="#1f2a44">
					iş·ara
				</text>
				<text x={286} y={572} fontFamily={SANS} fontSize={26} fill="#6b7890">
					bana · 1 dk önce
				</text>
				<rect x={180} y={620} width={720} height={2} fill="#dde3ec" />
				<text x={180} y={705} fontFamily={SANS} fontSize={40} fill="#1f2a44">
					Merhaba Kerem,
				</text>
				{BODY.map((row, r) => (
					<text key={r} x={180} y={800 + r * 66} fontFamily={SANS} fontSize={44} fontWeight={600}>
						{row.map((w, j) => {
							const on = idx++ < read;
							return (
								<tspan key={j} fill={on ? '#1f2a44' : '#aab3c2'}>
									{(j ? ' ' : '') + w}
								</tspan>
							);
						})}
					</text>
				))}
				{/* okunmayan devamı */}
				{[0, 1, 2, 3].map((i) => (
					<rect key={i} x={180} y={1010 + i * 58} width={[700, 640, 690, 380][i]} height={26} rx={13} fill="#dde3ec" />
				))}
			</svg>
		</AbsoluteFill>
	);
};

export const B2Sahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	const talk = talkAt(L, 'kerem', f);
	// 5.2: yaslanır, uzanır, bardağı alıp göğsüne getirir
	const back = smooth01(range(t, 1.95, 2.5));
	const reach = smooth01(range(t, E.reach, E.reach + 0.45));
	const bring = smooth01(range(t, E.reach + 0.55, E.reach + 1.0));
	const pose52 = bring > 0 ? lerpPose(REACH, HOLD_BACK, bring) : lerpPose(lerpPose(BASE(), LEAN_BACK, back), REACH, reach);
	const expr52 = t < 2.1 ? PLEASED : t < lineEnd(L[0]) + 0.1 ? RELIEF : PLEASED;
	// 5.5 okurken yüz: "sonucunda…" ile düşer, telefon iner, ışığı söner
	const drop = smooth01(range(t, lineEnd(L[3]) - 0.5, lineEnd(L[3]) + 0.1));
	const lower = smooth01(range(t, E.lower, E.lower + 0.5));
	const readExpr: Expression = drop < 0.5 ? {...READING, mouth: 'neutral', look: [0.2, 1.1]} : {...DROPPED, look: [0.2 - 0.2 * lower, 1.0 + 0.3 * lower]};
	// 5.7 bardağı kameraya kaldırır
	const show = smooth01(range(t, L[5].at - 0.2, L[5].at + 0.35));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(B2S5.onay, B2S5.sonunda, <ShotOnay />)}
			{seq(
				B2S5.sonunda,
				B2S5.telefon,
				<Face f={f} expr={expr52} talk={talk} eve={1} pose={pose52} push={1.04 - 0.03 * back} glow={0.22} />,
			)}
			{seq(B2S5.telefon, B2S5.hizli, <ShotPhoneDesk />)}
			{seq(
				B2S5.hizli,
				B2S5.posta,
				<Face f={f} expr={t < L[1].at - 0.1 ? ALERT : EAGER} talk={talk} eve={1} pose={HOLD} push={1.08 + 0.05 * easeOut(range(t, B2S5.hizli / 30, B2S5.hizli / 30 + 0.3))} glow={0.3} />,
			)}
			{seq(B2S5.posta, B2S5.okur, <ShotMail />)}
			{seq(
				B2S5.okur,
				B2S5.kamera,
				<Face f={f} expr={readExpr} talk={talk} eve={1} pose={HOLD} push={1.12 + 0.05 * easeInOut(range(t, B2S5.okur / 30, B2S5.kamera / 30))} glow={0.34 * (1 - 0.75 * lower)} />,
			)}
			{seq(
				B2S5.kamera,
				B2S5.son,
				<Face
					f={f}
					expr={CAM}
					talk={talk}
					eve={1}
					toCam={1}
					pose={lerpPose(HOLD, SHOW, show)}
					push={1.1 + 0.04 * easeInOut(range(t, B2S5.kamera / 30, B2S5.son / 30))}
					blink={f >= fr(lineEnd(L[4]) + 0.05) && f < fr(lineEnd(L[4]) + 0.05) + 4 ? 1 : 0}
					glow={0.12}
				/>,
			)}
			<Grade vignette={0.6} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

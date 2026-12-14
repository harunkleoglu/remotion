// Ev Genci Kerem · Bölüm 2 · Sahne 3 "Bitmeyen başvuru formu" (gün boyu: geç sabahtan akşama).
// 3.1 "Hah! Bu gerçekten deneyim istemiyor." hızlı yaklaşma · 3.2 ekran: CV sürükle-bırak, yükleme, yeşil onay
// 3.3 ekran: form başlıkları tek tek, kaydırma çubuğu küçülür · 3.4 yakın: "Bunların hepsi zaten CV'de yazıyor!"
// 3.5 kameraya: "CV'yi niye yükledim peki? Hatıra olsun diye mi?" · 3.6 hızlandırma: çay biter, kâğıtlar birikir, akşam olur
// 3.7 ekran: "Başvur" → "Oturum süreniz dolmuştur." · 3.8 sessiz, kameraya uzun bakış
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {resetIds} from '../Cast/paint';
import {Grade, SANS} from '../Kit/Look';
import {Face, Screen} from './b2common';
import {Wide} from './B2Sahne2';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeIn, easeInOut, easeOut, range, smooth01} from './props';
import {DEADPAN} from './Sahne2';
import {BLANK, FRUSTRATED} from './Sahne4';
import {HOPEFUL} from './Sahne6';

const k = (from: number, to: number, at: number, text: string): Line => ({who: 'kerem', ep: 2, from, to, at, text});
// Form başlıkları tek ses parçası çalar; altyazı başlık başlık bölünür (ses dosyasındaki gerçek başlangıçlar)
const B_AT = 5.1;
const B_FROM = 26.75;
const HEAD_SRC = [26.75, 28.04, 29.11, 30.12];
const D_AT = 12.05;
export const B2S3_LINES: Line[] = [
	k(24.3, 26.3, 0.3, 'Hah! Bu gerçekten deneyim istemiyor.'),
	{...k(B_FROM, 30.92, B_AT, ''), noSub: true},
	{...k(26.75, 28.0, B_AT, 'Eğitim bilgileri…'), mute: true},
	{...k(28.04, 29.08, B_AT + (28.04 - B_FROM), 'İş deneyimi…'), mute: true},
	{...k(29.11, 30.08, B_AT + (29.11 - B_FROM), 'Yetenekler…'), mute: true},
	{...k(30.12, 30.92, B_AT + (30.12 - B_FROM), 'Sertifikalar…'), mute: true},
	k(31.28, 33.41, 9.55, "Bunların hepsi zaten CV'de yazıyor!"),
	{...k(33.85, 36.52, D_AT, ''), noSub: true},
	{...k(33.85, 35.27, D_AT, "CV'yi niye yükledim peki?"), mute: true},
	{...k(35.57, 36.52, D_AT + (35.57 - 33.85), 'Hatıra olsun diye mi?'), mute: true},
];
const L = B2S3_LINES;
const fr = (s: number) => Math.round(s * 30);
const HEAD_T = HEAD_SRC.map((t) => B_AT + (t - B_FROM)); // başlıkların sahnede belirdiği anlar

export const B2S3 = {
	hah: 0,
	yukle: fr(lineEnd(L[0]) + 0.1),
	form: fr(B_AT - 0.1),
	sitem: fr(L[6].at - 0.2),
	kamera: fr(D_AT - 0.2),
	hizli: fr(lineEnd(L[7]) + 0.55),
	oturum: fr(lineEnd(L[7]) + 0.55 + 4.0),
	bakis: fr(lineEnd(L[7]) + 0.55 + 4.0 + 2.4),
	son: fr(lineEnd(L[7]) + 0.55 + 4.0 + 2.4 + 3.0),
};
export const B2SAHNE3_FRAMES = B2S3.son;
// ekran olayları (sahne saniyesi): ses betiği de bunları kullanır
export const B2S3_EVENTS = {
	drop: B2S3.yukle / 30 + 0.85,
	done: B2S3.yukle / 30 + 1.95,
	click: B2S3.oturum / 30 + 1.0,
	expire: B2S3.oturum / 30 + 1.12,
};
const E = B2S3_EVENTS;
const H0 = 11.2; // hızlandırma başı (saat)
const H1 = 19.6; // akşam

const EXCITED: Expression = {...HOPEFUL, eyeOpen: 1.28, brows: [-4, -4, 1.4, -0.5], mouth: 'smile'};

// ---------- ekran ortakları ----------
const JobHeader: React.FC = () => (
	<g>
		<text x={80} y={450} fontFamily={SANS} fontSize={30} fill="#6b7890">
			Başvuru formu
		</text>
		<text x={80} y={505} fontFamily={SANS} fontSize={42} fontWeight={800} fill="#1f2a44">
			Müşteri İlişkileri Asistanı
		</text>
		<rect x={80} y={530} width={240} height={46} rx={23} fill="#d8f0de" />
		<text x={200} y={561} textAnchor="middle" fontFamily={SANS} fontSize={24} fontWeight={700} fill="#2f7a46">
			✓ Deneyim aranmaz
		</text>
	</g>
);
const Cursor: React.FC<{x: number; y: number; press?: boolean}> = ({x, y, press}) => (
	<g transform={`translate(${x} ${y}) scale(${press ? 0.9 : 1})`}>
		<path d="M0 0 L0 52 L14 40 L24 62 L34 57 L24 36 L42 36 Z" fill="#ffffff" stroke="#1f2a44" strokeWidth={4} strokeLinejoin="round" />
	</g>
);
const PdfIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M0 0 L70 0 L95 25 L95 120 L0 120 Z" fill="#ffffff" stroke="#c9d3e2" strokeWidth={3} />
		<rect x={0} y={70} width={95} height={30} fill="#d6453d" />
		<text x={47} y={92} textAnchor="middle" fontFamily={SANS} fontSize={20} fontWeight={800} fill="#ffffff">
			PDF
		</text>
	</g>
);

// ---------- 3.2 CV yükleme ----------
const ShotUpload: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S3.yukle / 30;
	const drag = easeInOut(range(t, E.drop - 0.7, E.drop));
	const fx = 780 - drag * 330;
	const fy = 1190 - drag * 240;
	const prog = easeIn(range(t, E.drop + 0.15, E.done - 0.05));
	const ok = easeOut(range(t, E.done, E.done + 0.25));
	const hover = drag > 0.6 && prog <= 0;
	return (
		<Screen z={1.15} origin="540px 900px" right="Başvuru">
			<JobHeader />
			<rect x={80} y={640} width={920} height={500} rx={22} fill={hover ? '#e3ecfb' : '#f4f7fc'} stroke="#7f9cc4" strokeWidth={4} strokeDasharray="18 12" />
			{prog <= 0 && ok <= 0 ? (
				<text x={540} y={1060} textAnchor="middle" fontFamily={SANS} fontSize={32} fill="#5a6a85">
					CV'nizi buraya sürükleyin
				</text>
			) : null}
			{ok <= 0 ? (
				<g>
					<PdfIcon x={fx} y={fy} s={1.3} />
					<text x={fx + 62} y={fy + 200} textAnchor="middle" fontFamily={SANS} fontSize={24} fill="#1f2a44">
						ozgecmis_kerem.pdf
					</text>
					{prog <= 0 ? <Cursor x={fx + 90} y={fy + 110} press={drag > 0} /> : null}
				</g>
			) : null}
			{prog > 0 ? (
				<g opacity={1 - ok}>
					<rect x={180} y={1200} width={720} height={26} rx={13} fill="#d3dcea" />
					<rect x={180} y={1200} width={720 * prog} height={26} rx={13} fill="#3d6fb6" />
					<text x={540} y={1280} textAnchor="middle" fontFamily={SANS} fontSize={28} fill="#5a6a85">
						Yükleniyor… %{Math.round(prog * 100)}
					</text>
				</g>
			) : null}
			{ok > 0 ? (
				<g opacity={ok} transform={`translate(540 890) scale(${0.85 + 0.15 * ok}) translate(-540 -890)`}>
					<circle cx={540} cy={820} r={90} fill="#2f9a57" />
					<path d="M495 822 L528 855 L590 790" fill="none" stroke="#ffffff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
					<text x={540} y={990} textAnchor="middle" fontFamily={SANS} fontSize={42} fontWeight={800} fill="#2f7a46">
						CV'niz başarıyla yüklendi.
					</text>
				</g>
			) : null}
		</Screen>
	);
};

// ---------- 3.3 bitmeyen form ----------
const SECTIONS: {title: string; fields: string[]}[] = [
	{title: 'Eğitim bilgileri', fields: ['Üniversite', 'Bölüm', 'Mezuniyet yılı']},
	{title: 'İş deneyimi', fields: ['Şirket', 'Pozisyon', 'Başlangıç – bitiş']},
	{title: 'Yetenekler', fields: ['Yetenek ekle +', 'Seviye']},
	{title: 'Sertifikalar', fields: ['Sertifika adı', 'Kurum', 'Tarih']},
];
const SEC_H = 360;
const SEC_Y0 = 680;
const Section: React.FC<{i: number; p: number; filled?: boolean}> = ({i, p, filled}) => {
	const s = SECTIONS[i % SECTIONS.length];
	const y = SEC_Y0 + i * SEC_H;
	return (
		<g opacity={p} transform={`translate(0 ${(1 - p) * 60})`}>
			<rect x={70} y={y} width={900} height={SEC_H - 30} rx={20} fill="#ffffff" />
			<text x={100} y={y + 62} fontFamily={SANS} fontSize={40} fontWeight={800} fill="#3d6fb6">
				{i + 1}. {s.title}
			</text>
			{s.fields.map((fl, j) => (
				<g key={j}>
					<rect x={100} y={y + 92 + j * 76} width={840} height={60} rx={10} fill="#f1f4f9" stroke="#d3dcea" strokeWidth={2} />
					<text x={122} y={y + 132 + j * 76} fontFamily={SANS} fontSize={28} fill={filled ? '#1f2a44' : '#9aa6b8'}>
						{fl}
					</text>
				</g>
			))}
		</g>
	);
};
const ShotForm: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S3.form / 30;
	const shown = HEAD_T.map((h) => easeOut(range(t, h - 0.05, h + 0.25)));
	const n = HEAD_T.filter((h) => t >= h - 0.05).length; // görünen bölüm sayısı
	// en son bölüm görünür kalsın diye sayfa kayar
	const target = (i: number) => Math.max(0, SEC_Y0 + (i + 1) * SEC_H - 1480);
	let scroll = 0;
	HEAD_T.forEach((h, i) => {
		const p = easeInOut(range(t, h - 0.15, h + 0.3));
		scroll += p * (target(i) - (i > 0 ? target(i - 1) : 0));
	});
	// kaydırma çubuğu: sayfa uzadıkça küçülür
	const thumb = 900 / (1 + 0.9 * (n + 3 * range(t, HEAD_T[3], HEAD_T[3] + 0.8)));
	const thumbY = 420 + (1060 - thumb) * Math.min(1, scroll / 1500 + 0.15);
	return (
		<Screen z={1.15} origin="540px 900px" right={`Adım ${1 + n} / 14`}>
			<g transform={`translate(0 ${-scroll})`}>
				<JobHeader />
				<rect x={70} y={600} width={460} height={56} rx={28} fill="#d8f0de" />
				<text x={300} y={638} textAnchor="middle" fontFamily={SANS} fontSize={26} fontWeight={700} fill="#2f7a46">
					✓ ozgecmis_kerem.pdf yüklendi
				</text>
				{SECTIONS.map((_, i) => (shown[i] > 0 ? <Section key={i} i={i} p={shown[i]} /> : null))}
			</g>
			<rect x={1000} y={420} width={16} height={1060} rx={8} fill="#d3dcea" />
			<rect x={1000} y={thumbY} width={16} height={thumb} rx={8} fill="#7f9cc4" />
		</Screen>
	);
};

// ---------- 3.7 oturum süresi ----------
const ShotExpire: React.FC = () => {
	const lf = useCurrentFrame();
	const t = lf / 30 + B2S3.oturum / 30;
	const t0 = B2S3.oturum / 30;
	const move = easeInOut(range(t, t0 + 0.2, E.click - 0.1));
	const cx = 300 + move * 260;
	const cy = 760 + move * 520;
	const pressed = t >= E.click && t < E.click + 0.12;
	const modal = easeOut(range(t, E.expire, E.expire + 0.18));
	const shake = modal > 0 ? Math.sin(lf * 2.6) * 10 * (1 - range(t, E.expire, E.expire + 0.35)) : 0;
	return (
		<AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
			<Screen z={1.15} origin="540px 900px" right="Adım 14 / 14">
				<g>
					<rect x={70} y={420} width={900} height={640} rx={20} fill="#ffffff" />
					<text x={100} y={482} fontFamily={SANS} fontSize={40} fontWeight={800} fill="#3d6fb6">
						14. Ek belgeler
					</text>
					{[0, 1, 2, 3, 4].map((j) => (
						<g key={j}>
							<rect x={100} y={512 + j * 100} width={840} height={70} rx={10} fill="#f1f4f9" stroke="#d3dcea" strokeWidth={2} />
							<rect x={122} y={538 + j * 100} width={260 + ((j * 97) % 300)} height={18} rx={9} fill="#7f8ca3" opacity={0.75} />
						</g>
					))}
					<rect x={340} y={1180} width={400} height={110} rx={55} fill={pressed ? '#2c5592' : '#3d6fb6'} />
					<text x={540} y={1250} textAnchor="middle" fontFamily={SANS} fontSize={44} fontWeight={800} fill="#ffffff">
						Başvur
					</text>
					{modal <= 0 ? <Cursor x={cx} y={cy} press={pressed} /> : null}
				</g>
				{modal > 0 ? (
					<g opacity={modal}>
						<rect x={0} y={300} width={1080} height={1300} fill="#0d1117" opacity={0.55} />
						<g transform={`translate(540 900) scale(${0.85 + 0.15 * modal}) translate(-540 -900)`}>
							<rect x={110} y={660} width={860} height={480} rx={28} fill="#ffffff" />
							<circle cx={540} cy={770} r={62} fill="#fde3e1" />
							<path d="M540 730 L540 780" stroke="#d6453d" strokeWidth={14} strokeLinecap="round" />
							<circle cx={540} cy={808} r={9} fill="#d6453d" />
							<text x={540} y={910} textAnchor="middle" fontFamily={SANS} fontSize={46} fontWeight={800} fill="#1f2a44">
								Oturum süreniz dolmuştur.
							</text>
							<text x={540} y={968} textAnchor="middle" fontFamily={SANS} fontSize={30} fill="#6b7890">
								Lütfen tekrar giriş yapın.
							</text>
							<rect x={370} y={1010} width={340} height={90} rx={45} fill="#3d6fb6" />
							<text x={540} y={1068} textAnchor="middle" fontFamily={SANS} fontSize={34} fontWeight={700} fill="#ffffff">
								Giriş yap
							</text>
						</g>
					</g>
				) : null}
			</Screen>
		</AbsoluteFill>
	);
};

// ---------- 3.6 hızlandırma ----------
const noise = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const ShotTimelapse: React.FC = () => {
	const lf = useCurrentFrame();
	const n = B2S3.oturum - B2S3.hizli;
	const u = lf / n;
	const h = H0 + (H1 - H0) * u;
	const step = Math.floor(lf / 3); // duraklı (stop-motion) hareket
	const tea = Math.max(0, 0.85 - 0.85 * Math.min(1, Math.floor(u * 7) / 4)); // yudum yudum biter
	return (
		<AbsoluteFill>
			<Wide f={lf + B2S3.hizli} h={h} slump={0.15 + 0.35 * u + 0.12 * noise(step)} speed={6} z={1.04} tea={tea} papers={u * 16} dx={(noise(step + 7) - 0.5) * 40} />
			<div style={{position: 'absolute', left: 90, top: 330, fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#ffffff', opacity: 0.85, textShadow: '0 0 12px rgba(0,0,0,0.7)'}}>▶▶</div>
		</AbsoluteFill>
	);
};

const SITEM: Expression = {...FRUSTRATED, look: [0, 0.7]};
const CAM: Expression = {...DEADPAN, look: [0, 0]};

export const B2Sahne3: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const seq = (a: number, b: number, node: React.ReactNode) => (
		<Sequence from={a} durationInFrames={b - a}>
			{node}
		</Sequence>
	);
	const talk = talkAt(L, 'kerem', f);
	const lean = easeOut(range(f, 4, 14)); // "Hah!" ile öne eğilir: hızlı yaklaşma
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{seq(
				B2S3.hah,
				B2S3.yukle,
				<Face f={f} expr={t < 0.35 ? {...HOPEFUL, look: [0, 0.9]} : EXCITED} talk={talk} eve={0} push={1.02 + 0.16 * lean + 0.03 * range(f, 14, B2S3.yukle)} glow={0.3} />,
			)}
			{seq(B2S3.yukle, B2S3.form, <ShotUpload />)}
			{seq(B2S3.form, B2S3.sitem, <ShotForm />)}
			{seq(B2S3.sitem, B2S3.kamera, <Face f={f} expr={SITEM} talk={talk} eve={0} push={1.06 + 0.05 * easeInOut(range(f, B2S3.sitem, B2S3.kamera))} glow={0.26} />)}
			{seq(
				B2S3.kamera,
				B2S3.hizli,
				<Face
					f={f}
					expr={CAM}
					talk={talk}
					eve={0}
					toCam={1}
					push={1.1 + 0.06 * easeInOut(range(f, B2S3.kamera, B2S3.hizli))}
					blink={f > fr(lineEnd(L[7]) + 0.15) && f < fr(lineEnd(L[7]) + 0.15) + 4 ? 1 : 0}
					glow={0.16}
				/>,
			)}
			{seq(B2S3.hizli, B2S3.oturum, <ShotTimelapse />)}
			{seq(B2S3.oturum, B2S3.bakis, <ShotExpire />)}
			{seq(
				B2S3.bakis,
				B2S3.son,
				<Face
					f={f}
					expr={BLANK}
					eve={0.75}
					toCam={1}
					push={1.12 + 0.025 * smooth01(range(f, B2S3.bakis, B2S3.son))}
					blink={f >= B2S3.bakis + 42 && f < B2S3.bakis + 46 ? 1 : 0}
					glow={0.3}
				/>,
			)}
			<Grade vignette={0.6} />
			<Subtitle lines={L} f={f} />
			<DialogAudio lines={L} />
		</AbsoluteFill>
	);
};

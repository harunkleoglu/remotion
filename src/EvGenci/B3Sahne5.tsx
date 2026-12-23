// Ev Genci Kerem · Bölüm 3 · Sahne 5 "Gerçek" (balkon, akşam; müzik yok).
// 5.1 kameraya: "Herkesin hayatı bir başarı hikâyesi. Bir tek benimki… hayat." → telefon titrer
// 5.2 Emre'den mesaj → Emre'nin gönderisi → fotoğraf açılır, ZİYARETÇİ kartı → Kerem'in yüzü → cevap: "Bende de yok kanka. Çaya gel."
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bed} from '../BlindSpot/Reel';
import {CharacterSpec, Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {AG, Balcony, Person, Post, POSTS, SCROLL, VideoEmre} from './b3common';
import {DialogAudio, Line, lineEnd, Subtitle, talkAt} from './dialog';
import {easeInOut, easeOut, H, range, smooth01, W} from './props';
import {DEADPAN} from './Sahne2';

const AT = 0.75;
const VOICE: Line = {who: 'kerem', ep: 3, from: 24.66, to: 28.64, at: AT, text: '', noSub: true};
export const B3S5_LINES: Line[] = [
	VOICE,
	{who: 'kerem', ep: 3, from: 24.7, to: 26.5, at: AT + 0.04, text: 'Herkesin hayatı bir başarı hikâyesi.', mute: true},
	{who: 'kerem', ep: 3, from: 26.94, to: 28.62, at: AT + 2.28, text: 'Bir tek benimki… hayat.', mute: true},
];
const L = B3S5_LINES;
const fr = (s: number) => Math.round(s * 30);
const BUZZ = lineEnd(VOICE) + 0.5;
const MSG = BUZZ + 0.95;
const M = [MSG + 0.1, MSG + 0.65, MSG + 1.45];
const POST = MSG + 2.95;
const OPEN = POST + 0.85;
const FACE = OPEN + 2.4;
const REPLY = FACE + 1.45;
const SENT = REPLY + 1.75;
const END = SENT + 0.85;
const DIR = 'ev-genci-3/sfx';
export const B3SAHNE5_FRAMES = fr(END);

// ---------- Kerem, akşam ----------
export const EVE_LIGHT = 'linear-gradient(205deg, rgba(255,190,140,0.95) 0%, rgba(176,160,205,0.95) 60%, rgba(120,120,180,0.95) 100%)';
/** Balkonda Kerem, yakın plan. toCam: imza vuruşu · glow: telefon ışığı yüzünde */
export const KeremAksam: React.FC<{f: number; pose: Pose; expr: Expression; talk?: number; blink?: number; view?: number; toCam?: number; glow?: number; push?: number; tod?: number; c?: CharacterSpec; over?: React.ReactNode; wash?: string; children?: React.ReactNode}> = ({f, pose, expr, talk = 0, blink = 0, view = 6, toCam = 0, glow = 0, push = 1, tod = 1, c = KEREM_EV, over, wash = EVE_LIGHT, children}) => (
	<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 800px'}}>
		<Balcony f={f} tod={tod} socks={14} blur={3 + toCam * 9} />
		<AbsoluteFill>
			<Person c={c} pose={pose} expr={expr} talk={talk} blink={blink} view={view} shadow={false} x={540} y={680 + Math.sin(f / 24) * 3} s={3.1}>
				{children}
			</Person>
		</AbsoluteFill>
		<AbsoluteFill style={{background: wash, mixBlendMode: 'multiply', opacity: 0.55}} />
		<AbsoluteFill style={{background: 'radial-gradient(34% 26% at 55% 50%, rgba(200,170,255,0.85), rgba(0,0,0,0) 75%)', mixBlendMode: 'screen', opacity: glow * 0.35}} />
		{wash === EVE_LIGHT ? <AbsoluteFill style={{background: 'radial-gradient(70% 45% at 0% 42%, rgba(255,140,60,0.9), rgba(0,0,0,0) 80%)', mixBlendMode: 'screen', opacity: 0.3}} /> : null}
		{over}
		<AbsoluteFill style={{background: 'radial-gradient(60% 46% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)', opacity: 0.15 + 0.5 * toCam}} />
	</AbsoluteFill>
);

// ---------- pozlar ve ifadeler ----------
const LOWER: Pose = {...SCROLL, id: 'k-indirir', name: 'Telefonu indirir', lean: 1, head: {pitch: 2, yaw: -4, roll: 3}, l: {h: [0.02, 0.68, 0.4], pole: [0.6, 0.8, -0.4], hand: 'phone', dir: [-0.45, -0.6, 0.6], palm: [0.15, 0.35, -1]}};
const AWAY: Pose = {...LOWER, id: 'k-uzak', name: 'Uzağa bakar', head: {pitch: 4, yaw: 26, roll: 2}};
const READ: Pose = {...SCROLL, id: 'k-okur', name: 'Mesajı okur', head: {pitch: 13, yaw: 6, roll: 2}};
const DIST: Expression = {name: 'Dalgın', eyeOpen: 0.78, look: [1.2, 0.2], brows: [-1, -1, 0.4, -1.5], mouth: 'neutral'};
const SINCERE: Expression = {...DEADPAN, name: 'İçten', eyeOpen: 0.86, look: [0, 0], brows: [-2, -2, 0.6, -2.4], mouth: 'neutral'};
const LOOKP: Expression = {name: 'Ekrana', eyeOpen: 0.8, look: [-0.5, 1.4], brows: [-2, -2, 0.8, -0.8], mouth: 'neutral'};
const SOFT: Expression = {name: 'Yumuşar', eyeOpen: 0.72, look: [-0.3, 2.2], brows: [-2, -2, 0.2, -6.5], mouth: 'neutral'};

// ---------- mesajlaşma ekranı ----------
const Wrap: React.FC<{x: number; y: number; w: number; text: string; a: number; me?: boolean}> = ({x, y, w, text, a, me}) => (
	<g opacity={Math.min(1, a * 2)} transform={`translate(${me ? x - w : x} ${y + (1 - a) * 34}) scale(${0.92 + 0.08 * a})`}>
		<rect width={w} height={124} rx={48} fill={me ? AG : '#ffffff'} />
		<text x={46} y={80} fontSize={50} fontWeight={600} fill={me ? '#ffffff' : '#241b2b'}>{text}</text>
	</g>
);
const REPLY_TEXT = 'Bende de yok kanka. Çaya gel.';
/** m: Emre'nin üç satırının girişi (0…1) · typed: yazılan harf · sent: gönderilme (0…1) · tap: avatara dokunma (0…1) */
export const Sohbet: React.FC<{m: [number, number, number]; typed?: number; sent?: number; tap?: number; keys?: number; f: number; z?: number}> = ({m, typed = 0, sent = 0, tap = 0, keys = 0, f, z = 1}) => {
	const ky = 1500 + (1 - keys) * 350; // klavyenin üstü
	const iy = ky - 150; // yazı kutusu
	const draft = sent > 0 ? '' : REPLY_TEXT.slice(0, typed);
	return (
		<AbsoluteFill style={{background: '#efeaf2', transform: `scale(${z})`, transformOrigin: '540px 760px'}}>
			<svg width={W} height={H} fontFamily={SANS}>
				<rect width={W} height={H} fill="#efeaf2" />
				<rect width={W} height={400} fill={AG} />
				<text x={62} y={318} fontSize={64} fontWeight={500} fill="#fff">‹</text>
				<circle cx={186} cy={296} r={62} fill={POSTS.emre.col} stroke="#fff" strokeWidth={5} />
				<text x={186} y={315} textAnchor="middle" fontSize={54} fontWeight={800} fill="#fff">E</text>
				<circle cx={232} cy={338} r={15} fill="#6fce7c" stroke={AG} strokeWidth={5} />
				<text x={276} y={288} fontSize={52} fontWeight={800} fill="#fff">Emre</text>
				<text x={276} y={336} fontSize={32} fill="#fff" opacity={0.85}>özel mesaj</text>
				{tap > 0 && tap < 1 ? <circle cx={186} cy={296} r={40 + tap * 80} fill="#fff" opacity={0.55 * (1 - tap)} /> : null}
				<text x={540} y={486} textAnchor="middle" fontSize={30} fill="#8b8092">Bugün 19.42</text>
				{m[0] > 0 ? <Wrap x={60} y={540} w={410} text="Kanka naber?" a={m[0]} /> : null}
				{m[1] > 0 ? <Wrap x={60} y={690} w={730} text="Sizin orada iş var mı ya?" a={m[1]} /> : null}
				{m[2] > 0 ? <Wrap x={60} y={840} w={585} text="Üç aydır işsizim." a={m[2]} /> : null}
				{/* yazıyor… */}
				{m[2] <= 0 && m[0] >= 1 ? (
					<g transform={`translate(60 ${m[1] > 0 ? 840 : 690})`}>
						<rect width={170} height={90} rx={45} fill="#fff" opacity={0.9} />
						{[0, 1, 2].map((i) => <circle key={i} cx={50 + i * 35} cy={45 - 8 * Math.max(0, Math.sin(f / 4 - i * 0.9))} r={10} fill="#a99db1" />)}
					</g>
				) : null}
				{sent > 0 ? <Wrap x={1020} y={1010 + (1 - sent) * 260} w={820} text={REPLY_TEXT} a={sent} me /> : null}
				{/* yazı kutusu + klavye */}
				<rect y={iy - 24} width={W} height={H} fill="#e2dbe7" />
				<rect x={40} y={iy} width={860} height={104} rx={52} fill="#fff" />
				<text x={84} y={iy + 68} fontSize={46} fontWeight={draft ? 600 : 400} fill={draft ? '#241b2b' : '#a99db1'}>{draft || 'Mesaj yaz'}</text>
				<circle cx={978} cy={iy + 52} r={52 + (sent > 0 && sent < 1 ? 8 * Math.sin(sent * Math.PI) : 0)} fill={AG} opacity={draft || sent > 0 ? 1 : 0.4} />
				<path d={`M${956} ${iy + 28} L${1008} ${iy + 52} L${956} ${iy + 76} L${965} ${iy + 52} Z`} fill="#fff" />
				{(keys > 0 ? [10, 9, 7] : []).map((n, r) => Array.from({length: n}, (_, i) => {
					const kw = 92;
					const x = 540 - (n * 104) / 2 + i * 104 + 6;
					const hot = keys >= 1 && sent <= 0 && typed > 0 && (typed * 7 + 3) % 26 === r * 10 + i;
					return <rect key={`${r}-${i}`} x={x} y={ky + 6 + r * 122} width={kw} height={106} rx={14} fill={hot ? '#c9a8d6' : '#fff'} />;
				}))}
			</svg>
		</AbsoluteFill>
	);
};

/** Açılan fotoğraf: etiket ve arayüz gider, kamera karta iner */
const Foto: React.FC<{f: number; k: number}> = ({f, k}) => (
	<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
		<VideoEmre f={f} push={1 + 1.6 * k} origin={`540px ${800 + 880 * smooth01(k * 2)}px`} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,0) 22%)'}} />
		<svg width={W} height={H} style={{position: 'absolute'}} fontFamily={SANS}>
			<path d="M70 200 l44 44 M114 200 l-44 44" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
			<text x={160} y={238} fontSize={42} fontWeight={700} fill="#fff">Fotoğraf</text>
		</svg>
	</AbsoluteFill>
);

export const B3Sahne5: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const kb = (...a: number[]) => (a.some((x) => t >= x && t < x + 0.13) ? 1 : 0);
	const inn = (a: number, d = 0.25) => easeOut(range(t, a, a + d));
	// 5.1
	const turn = smooth01(range(t, 0.3, 0.75));
	const down = smooth01(range(t, BUZZ + 0.25, BUZZ + 0.7));
	const buzz = t >= BUZZ + 0.05 && t < BUZZ + 0.9;
	const p1 = lerpPose(lerpPose(AWAY, LOWER, turn), READ, down);
	const jit = buzz ? Math.sin(f * 2.9) * 0.012 : 0;
	const pose1: Pose = {...p1, head: {...p1.head, roll: (p1.head?.roll ?? 0) + 1.6 * Math.sin(t * 1.3)}, l: {...p1.l, h: [p1.l.h[0] + jit, p1.l.h[1] + jit * 0.6, p1.l.h[2]]}};
	const expr1 = turn < 0.5 ? DIST : t < BUZZ + 0.2 ? SINCERE : t < BUZZ + 0.4 ? {...SINCERE, eyeOpen: 1, look: [-0.4, 0.8] as [number, number]} : LOOKP;
	// 5.2 yüz
	const soft = smooth01(range(t, FACE + 0.35, FACE + 0.85));
	const mix = (a: number, b: number) => a + (b - a) * soft;
	const faceExpr: Expression = {...SOFT, eyeOpen: mix(0.98, SOFT.eyeOpen), brows: [mix(-3, -2.5), mix(-3, -2.5), mix(1.2, 0.6), mix(-0.8, SOFT.brows[3])], look: [mix(-0.4, -0.3), mix(1.6, 2.2)]};
	const pose2: Pose = {...READ, head: {pitch: 13 + 3 * soft, yaw: 6, roll: 2 + 4 * soft}};
	const shots = [0, MSG, POST, OPEN, FACE, REPLY].filter((x) => f >= fr(x)).length - 1;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shots === 0 ? <KeremAksam f={f} pose={pose1} expr={expr1} talk={talkAt([VOICE], 'kerem', f)} blink={kb(0.35, 2.95, BUZZ + 0.42)} view={6} toCam={turn * (1 - down)} glow={down} push={1.22 + 0.16 * easeInOut(range(t, 0.2, BUZZ))} /> : null}
			{shots === 1 ? <Sohbet f={f} m={[inn(M[0]), inn(M[1]), inn(M[2])]} tap={range(t, POST - 0.3, POST + 0.05)} z={1 + 0.035 * range(t, MSG, POST)} /> : null}
			{shots === 2 ? <Post {...POSTS.emre} count={214} sticker="YENİ YOLCULUK!"><VideoEmre f={f} /></Post> : null}
			{shots === 3 ? <Foto f={f} k={easeInOut(range(t, OPEN + 0.25, OPEN + 1.25))} /> : null}
			{shots === 4 ? <KeremAksam f={f} pose={pose2} expr={faceExpr} blink={kb(FACE + 0.4)} view={6} glow={1} push={1.42 + 0.05 * range(t, FACE, REPLY)} /> : null}
			{shots === 5 ? <Sohbet f={f} m={[1, 1, 1]} keys={1} typed={Math.floor(range(t, REPLY + 0.2, SENT - 0.2) * REPLY_TEXT.length)} sent={inn(SENT, 0.3)} z={1 + 0.02 * range(t, REPLY, END)} /> : null}
			{shots === 0 || shots === 4 ? <Grade vignette={0.35} /> : null}
			{f < fr(MSG) ? <Subtitle lines={L} f={f} bottom={330} /> : null}
			<DialogAudio lines={L} />
			<Bed dir={DIR} src="balkon.mp3" from={0} to={7.4} v={0.5} fin={0.3} fout={0.6} />
			<Bed dir={DIR} src="balkon.mp3" from={6.9} to={14.7} v={0.5} fin={0.6} fout={0.6} />
			<Bed dir={DIR} src="balkon.mp3" from={14.2} to={END} v={0.5} fin={0.6} fout={0.1} />
			<Bed dir={DIR} src="s5-titresim.mp3" from={BUZZ} to={MSG + 0.05} v={0.04} fout={0.15} />
			<Bed dir={DIR} src="s5-yaz.mp3" from={REPLY + 0.01} to={SENT + 0.09} v={2} fout={0.05} />
		</AbsoluteFill>
	);
};

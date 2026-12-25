// Ev Genci Kerem · Bölüm 5 · Sahne 6 "Bağ" + kapanış (konuşma yok).
// 6.1 karanlıkta yatakta, gözü açık · 6.2 "Ajan 3 artık doğrulanmış bir insan. ✓" · 6.3 doğrulur · 6.4 "Kerem, hesabınızda robot etkinliği tespit edildi."
// 6.5 kameraya · kararma · logo + "Devam edecek..."
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_PIJAMA} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, REST} from '../Cast/poses';
import {Grade, SANS} from '../Kit/Look';
import {AG} from './b3common';
import {ShotDevam} from './B3Sahne6';
import {AjanYuz, fr, goz, Kisi, s01} from './b5common';
import {easeInOut, easeOut, H, Layer, range, smooth01, W} from './props';
import {DEADPAN, KeremPillow} from './Sahne2';
import {Room} from './Sahne4';

export const B5S6 = {yatak: 0, tel1: fr(2.9), kalk: fr(5.9), tel2: fr(8.0), kamera: fr(11.8), devam: fr(14.6), son: fr(17.1)};
export const B5SAHNE6_FRAMES = B5S6.son;
const at = (k: keyof typeof B5S6) => B5S6[k] / 30;
/** titreşim anları (ses karışımı da bunu kullanır) */
export const TITRE = [1.75, 8.15];
const INK = '#241b2b';
const TAVAN: Expression = {name: 'Uykusuz', eyeOpen: 0.85, look: [0.4, -0.6], brows: [-1, -1, 0.4, -1.5], mouth: 'neutral'};
const OKUR: Expression = {name: 'Okur', eyeOpen: 0.8, look: [0.5, 1.4], brows: [-1, -1, 0.4, -1], mouth: 'neutral'};
const EYVAH: Expression = {...EXPRESSIONS[0], name: 'Eyvah', eyeOpen: 1.34, look: [0.5, 1.3], brows: [-6, -6, 1, -2]};
const TEL: Pose = {id: 'k-yt', name: 'Yatakta telefona bakar', lean: 2, head: {pitch: 13, yaw: 6}, r: {...REST, h: [0.1, 0.85, 0.3], hand: 'relaxed'}, l: {h: [-0.16, 0.44, 0.56], pole: [0.7, 1, -0.3], hand: 'phone', dir: [-0.4, -0.75, 0.5], palm: [0.15, 0.35, -1]}};

const Telefon: React.FC<{t: number; ilk: boolean}> = ({t, ilk}) => {
	const inn = easeOut(range(t, 0.15, 0.45));
	const f = t * 30;
	const tit = t < 0.9 ? Math.sin(t * 90) * 5 * (1 - range(t, 0.5, 0.9)) : 0;
	return (
		<AbsoluteFill style={{background: '#0a0e1c', transform: `scale(${1.02 + 0.08 * easeInOut(range(t, 0, 3.2))})`, transformOrigin: '540px 860px'}}>
			<Layer blur={16}><rect width={W} height={H} fill="#24344e" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-50 ${300 + i * 460} C300 ${180 + i * 460} 700 ${480 + i * 460} 1130 ${280 + i * 460}`} stroke="#17233a" strokeWidth={70} fill="none" />)}<circle cx={540} cy={900} r={620} fill="#8a6fc0" opacity={0.28} /></Layer>
			<Layer><g transform={`translate(${540 + tit} 930) rotate(${ilk ? -3 : 3})`} fontFamily={SANS}>
				<rect x={-370} y={-690} width={740} height={1380} rx={84} fill="#0d0f14" /><rect x={-344} y={-664} width={688} height={1328} rx={62} fill="#241b3a" />
				<text y={-440} textAnchor="middle" fontSize={150} fontWeight={300} fill="#fff">{ilk ? '02.14' : '02.15'}</text>
				<g transform={`translate(0 ${-80 * (1 - inn)})`} opacity={inn}>
					<rect x={-316} y={-330} width={632} height={ilk ? 450 : 620} rx={42} fill="#fff" />
					<rect x={-282} y={-298} width={124} height={56} rx={28} fill={AG} /><text x={-220} y={-259} textAnchor="middle" fontSize={32} fontWeight={800} fill="#fff">iş·ağ</text><text x={282} y={-259} textAnchor="end" fontSize={29} fill="#7a7385">şimdi</text>
					{ilk ? (
						<g><AjanYuz x={-214} y={-146} r={58} f={f} goz={t > 2.1 && t < 2.35 ? 1 : 0} /><text x={-130} y={-126} fontSize={62} fontWeight={900} fill={INK}>Ajan 3</text>
							<g transform={`translate(110 -148) scale(${0.4 + 0.6 * easeOut(range(t, 0.9, 1.15))})`} opacity={s01(t, 0.9, 0.1)}><circle r={30} fill="#2b9a4b" /><path d="M-13 1 L-4 11 L14 -10" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
							<text x={-276} y={-20} fontSize={52} fontWeight={700} fill={INK}>artık doğrulanmış</text><text x={-276} y={52} fontSize={52} fontWeight={700} fill={INK}>bir insan.</text></g>
					) : (
						<g><text x={-280} y={-160} fontSize={56} fontWeight={900} fill={INK}>Kerem,</text><text x={-280} y={-88} fontSize={48} fontWeight={700} fill={INK}>hesabınızda robot</text><text x={-280} y={-26} fontSize={48} fontWeight={700} fill={INK}>etkinliği tespit edildi.</text>
							<g opacity={s01(t, 1.35, 0.15)}><rect x={-282} y={40} width={564} height={170} rx={20} fill="#f7f3fa" stroke="#cdbbdc" strokeWidth={4} /><rect x={-252} y={88} width={74} height={74} rx={11} fill="#fff" stroke={INK} strokeWidth={6} /><text x={-152} y={142} fontSize={46} fontWeight={700} fill={INK}>Ben robot değilim</text></g></g>
					)}
				</g>
			</g></Layer>
		</AbsoluteFill>
	);
};

/** Yatakta oturur; arkada başlık ve gece odası, önde yorgan */
const Yatakta: React.FC<{f: number; pose: Pose; expr: Expression; blink?: number; dy?: number; push?: number; cam?: number}> = ({f, pose, expr, blink = 0, dy = 0, push = 1, cam = 0}) => (
	<AbsoluteFill style={{background: '#070a14', overflow: 'hidden'}}>
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px'}}>
			<Layer blur={8 + 9 * cam}><Room f={f} glow={0} eve={1} /><rect width={W} height={H} fill="#070b1a" opacity={0.6} /></Layer>
			<Layer><rect x={90} y={820} width={900} height={900} rx={46} fill="#3b2d25" /><rect x={130} y={860} width={820} height={800} rx={30} fill="#4a392e" /><path d="M200 1080 Q190 930 340 920 H740 Q890 930 880 1080 V1400 H200 Z" fill="#aab3c2" /></Layer>
			<Layer filter="drop-shadow(0 0 10px rgba(150,175,255,.35))"><Kisi c={KEREM_PIJAMA} pose={pose} expr={expr} blink={blink} view={4} x={540} y={560 + dy + 2 * Math.sin(f / 22)} s={3.2} /></Layer>
			<Layer><path d="M-40 1560 C200 1480 420 1540 620 1500 C820 1470 960 1540 1120 1500 V1960 H-40 Z" fill="#4c6684" /><path d="M-40 1560 C200 1480 420 1540 620 1500 C820 1470 960 1540 1120 1500" fill="none" stroke="#6d8aa9" strokeWidth={14} /></Layer>
			<AbsoluteFill style={{background: '#0a1030', opacity: 0.46, mixBlendMode: 'multiply'}} />
			<AbsoluteFill style={{background: 'radial-gradient(46% 30% at 54% 46%, rgba(170,150,255,.42), rgba(0,0,0,0) 78%)', mixBlendMode: 'screen'}} />
			<AbsoluteFill style={{background: 'radial-gradient(62% 44% at 50% 44%, rgba(0,0,0,0) 40%, rgba(2,4,12,.86) 100%)'}} />
		</AbsoluteFill>
	</AbsoluteFill>
);

export const B5Sahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const shot = (a: keyof typeof B5S6, b: keyof typeof B5S6) => f >= B5S6[a] && f < B5S6[b];
	const isik = s01(t, TITRE[0], 0.08);
	const kalk = easeOut(range(t, at('kalk'), at('kalk') + 0.55));
	const M = t - at('kamera');
	const dark = smooth01(range(t, at('devam') - 0.8, at('devam') - 0.2));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{shot('yatak', 'tel1') ? (
				<AbsoluteFill>
					<KeremPillow start={0} mode="konus" ov={isik ? {...TAVAN, eyeOpen: 1.02, look: [2.2, 0.6]} : {...TAVAN, eyeOpen: t < 0.35 ? 0.3 : 0.85}} />
					<AbsoluteFill style={{background: '#0b1230', opacity: 0.84 - 0.16 * isik, mixBlendMode: 'multiply'}} />
					<AbsoluteFill style={{background: '#03050d', opacity: 0.3 * (1 - isik)}} />
					<AbsoluteFill style={{background: 'radial-gradient(70% 46% at 34% 78%, rgba(168,140,255,.62), rgba(0,0,0,0) 78%)', mixBlendMode: 'screen', opacity: isik}} />
				</AbsoluteFill>
			) : null}
			{shot('tel1', 'kalk') ? <Telefon t={t - at('tel1')} ilk /> : null}
			{shot('kalk', 'tel2') ? <Yatakta f={f} dy={330 * (1 - kalk)} pose={{...TEL, lean: 2 + 14 * (1 - kalk)}} expr={{...OKUR, eyeOpen: 0.8 + 0.3 * s01(t, 6.7)}} blink={goz(t, 6.55, 7.3)} push={1.02 + 0.05 * range(t, 5.9, 8)} /> : null}
			{shot('tel2', 'kamera') ? <Telefon t={t - at('tel2')} ilk={false} /> : null}
			{shot('kamera', 'devam') ? <Yatakta f={f} cam={s01(M, 0.7)} pose={lerpPose(TEL, {...TEL, head: {pitch: 1, yaw: -4, roll: 2}}, s01(M, 0.65, 0.35))} expr={M < 0.72 ? EYVAH : {...DEADPAN, eyeOpen: 0.78, look: [0, 0]}} blink={goz(M, 0.68, 1.6)} push={1.05 + 0.1 * easeInOut(range(M, 0.4, 2.8))} /> : null}
			{f < B5S6.devam ? <Grade vignette={0.35} /> : null}
			{f < B5S6.devam ? <AbsoluteFill style={{background: '#000', opacity: Math.max(dark, 1 - s01(t, 0, 0.35))}} /> : null}
			<Sequence from={B5S6.devam}><ShotDevam dur={B5S6.son - B5S6.devam} /></Sequence>
		</AbsoluteFill>
	);
};

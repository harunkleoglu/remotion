// Rekonstrüktif Bellek · Sahne 6 — kapanış.
// Akşam ışığında kafe, geniş plan; kamera yavaşça geri çekilir. Mert hâlâ (sessizce) kendi versiyonunu savunuyor,
// Can gülmekten masaya yığılıyor; sonunda Mert de gülmeye başlıyor. Anlatıcı kapanışı yapar,
// "Yorumlara yaz / takip et" sırasında etkileşim simgeleri ve kanal adı belirir.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Expression} from '../Cast/characters';
import {CAN, MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {lerpPose, Pose, POSES} from '../Cast/poses';
import {DialogAudio, Line, Subtitle} from '../EvGenci/dialog';
import {Actor, easeInOut, easeOut, range, smooth01} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {Engage} from '../Kit/Scenes';
import {Cafe, CAFE_LIGHT} from './Cafe';
import {ANLATICI_WORDS} from './words';

const fr = (s: number) => Math.round(s * 30);
const NAR = 0.5; // anlatıcı dosyasının 21,6. saniyesi sahnenin 0,5. saniyesine denk gelir
const OFF = 21.6;
const at = (fileT: number) => NAR + fileT - OFF;
export const BELLEK6_FRAMES = fr(at(33.36) + 1.7);
const N = (from: number, to: number, text: string): Line => ({who: 'anlatici', src: 'rekonstruktif-bellek/anlatici.mp3', words: ANLATICI_WORDS, from, to, at: at(from), text});
const L: Line[] = [
	N(21.6, 25.44, 'Bir anıdan çok emin olman, doğru olduğu anlamına gelmez.'),
	N(25.76, 28.72, 'Senin de arkadaşınla farklı hatırladığın bir an var mı?'),
	N(29.04, 30.08, 'Yorumlara yaz;'),
	N(30.16, 31.68, 'böyle şeyleri seviyorsan,'),
	N(31.72, 33.36, "Nasıl Yani'yi takip et."),
];
const A_ = (p: string) => staticFile(`rekonstruktif-bellek/${p}`);

const MERT_SIT: Pose = {...POSES.oturma, id: 'm-aksam', name: 'Masada', prop: undefined, lean: 6, head: {pitch: 2, yaw: 10}};
const MERT_ARGUE = (k: number): Pose => ({
	...MERT_SIT,
	id: 'm-savun',
	name: 'Savunuyor',
	lean: 9,
	r: {h: [0.12, 0.1 - 0.08 * Math.sin(k), 0.62], pole: [0.6, 0.6, -0.5], hand: 'open', dir: [0.1, -0.6, 0.8], palm: [-0.4, 0, 1]},
	l: {h: [0.3, 0.06 + 0.07 * Math.sin(k * 1.3 + 1), 0.6], pole: [0.6, 0.6, -0.5], hand: 'open', dir: [0.2, -0.5, 0.8], palm: [-0.4, 0, 1]},
});
const CAN_SIT: Pose = {...POSES.oturma, id: 'c-aksam', name: 'Gülüyor', prop: undefined, lean: 6, head: {pitch: 0, yaw: -10}};
const ARGUE: Expression = {name: 'Savunuyor', eyeOpen: 1.05, look: [1, 0], brows: [-3.5, -3.5, 1.2, -0.4], mouth: 'neutral'};
const LAUGH: Expression = {name: 'Gülüyor', eyeOpen: 0.28, look: [0, 0], brows: [2, 2, -1, 0.6], mouth: 'smile'};

export const BellekSahne6: React.FC = () => {
	resetIds();
	const f = useCurrentFrame();
	const t = f / 30;
	const END = BELLEK6_FRAMES / 30;
	// yavaş geri çekilme
	const z = 1.22 - 0.22 * easeInOut(range(t, 0, END - 0.6));
	// Mert: ilk yarıda savunuyor, sonra o da gülmeye başlıyor
	const crack = smooth01(range(t, 6.2, 7.0));
	const gesture = smooth01(range(t, 0.2, 0.6)) * (1 - crack);
	const mPose = lerpPose(MERT_SIT, MERT_ARGUE(f / 5), gesture);
	const mTalk = (1 - crack) * Math.max(0, Math.sin(f * 0.55) * 0.7 + Math.sin(f * 0.21) * 0.25);
	const laughM = crack * Math.max(0, Math.sin(f * 0.9));
	const mertPose: Pose = {...mPose, lean: (mPose.lean ?? 0) - 6 * crack + 2 * laughM, head: {pitch: 2 - 8 * crack + 3 * laughM, yaw: 10}};
	const mertExpr: Expression = crack < 0.5 ? ARGUE : LAUGH;
	// Can: gülmekten sarsılıyor
	const shake = Math.sin(f * 0.95);
	const canPose: Pose = {...CAN_SIT, lean: 10 + 6 * Math.max(0, shake), head: {pitch: 6 + 5 * Math.max(0, shake), yaw: -10}};
	// akşam ışığı
	const dusk = 0.55 + 0.25 * smooth01(range(t, 0, END));
	// etkileşim
	const eAt: [number, number, number] = [fr(at(29.04)), fr(at(30.16)), fr(at(32.48))];
	const brand = easeOut(range(t, at(31.72) - 0.2, at(31.72) + 0.35));
	const out = smooth01(range(t, END - 0.5, END));
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 860px'}}>
				<Cafe f={f} blur={6} />
				{/* akşam: pencere turuncuya döner */}
				<AbsoluteFill style={{background: `linear-gradient(200deg, rgba(255,150,70,${0.45 * dusk}), rgba(120,60,90,${0.35 * dusk}) 60%, rgba(30,20,40,${0.4 * dusk}))`, mixBlendMode: 'multiply'}} />
				<AbsoluteFill style={{background: 'radial-gradient(40% 30% at 82% 28%, rgba(255,180,110,0.45), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
				<Actor c={MERT} pose={mertPose} view={26} expr={mertExpr} talk={crack < 0.5 ? mTalk : 0.35 + 0.3 * laughM} blink={crack < 0.5 && f % 71 < 3 ? 1 : 0} x={320} y={385} s={2.2} rim={CAFE_LIGHT.rim} />
				<Actor c={CAN} pose={canPose} view={-26} expr={LAUGH} talk={0.35 + 0.35 * Math.max(0, shake)} blink={0} x={770} y={392} s={2.2} rim={CAFE_LIGHT.rim} />
				<Cafe f={f} part="table" />
				{/* masa lambası sıcaklığı */}
				<AbsoluteFill style={{background: 'radial-gradient(50% 30% at 50% 52%, rgba(255,200,130,0.22), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
			</AbsoluteFill>
			{/* alt kısım: simgeler ve altyazı okunabilsin */}
			<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,${0.35 + 0.3 * smooth01(range(t, at(28.9), at(29.4)))}) 85%)`}} />
			<AbsoluteFill style={{background: `linear-gradient(0deg, rgba(0,0,0,0) 55%, rgba(0,0,0,${0.55 * smooth01(range(t, at(28.7), at(29.2)))}) 100%)`}} />
			<AbsoluteFill style={{background: 'radial-gradient(75% 55% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
			{/* kanal adı */}
			<AbsoluteFill style={{top: 190, height: 'auto', alignItems: 'center', opacity: brand * (1 - out)}}>
				<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: '-0.01em', textShadow: '0 4px 30px rgba(0,0,0,0.6)', transform: `translateY(${20 * (1 - brand)}px)`}}>Nasıl Yani?</div>
				<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.24em', textTransform: 'uppercase', color: 'rgba(255,236,210,0.85)', marginTop: 10}}>Günlük Farkındalıklar</div>
			</AbsoluteFill>
			<Engage at={eAt} hideAt={BELLEK6_FRAMES - 10} top={470} />
			<Subtitle lines={L} f={f} bottom={300} />
			<DialogAudio lines={L} />
			<Audio src={A_('kapanis-muzik.mp3')} volume={(k) => 0.16 * Math.min(1, k / 20) * Math.min(1, (BELLEK6_FRAMES - k) / 25)} />
			<Sequence layout="none">
				<Audio src={A_('kafe.mp3')} trimBefore={fr(4)} volume={(k) => 0.22 * Math.min(1, k / 15) * Math.min(1, (BELLEK6_FRAMES - k) / 30)} />
			</Sequence>
			<AbsoluteFill style={{background: '#000', opacity: out}} />
		</AbsoluteFill>
	);
};

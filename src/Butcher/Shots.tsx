// Otobüsteki kasap · sahneler. Kareler sahne içi yereldir; konuşma anları timing.ts'ten hesaplanır.
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {blinkAt, Brain, Cam, mix, Pill, pop, Puff} from '../BlindSpot/Shots';
import {Txt} from '../Bread/Hooks';
import {CharacterSpec, Expression, EXPRESSIONS} from '../Cast/characters';
import {MERT} from '../Cast/memory';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {reach} from '../Cast/reach';
import {Actor, easeIn, easeInOut, easeOut, Layer, range} from '../EvGenci/props';
import {SANS} from '../Kit/Look';
import {impulse} from '../Kit/Scenes';
import {HOCA, KASAP} from './cast';
import {Classroom, Leek, Market, PANIC, WARM} from './Hooks';
import {reelFrames} from '../Kit/ShortReel';
import {T, VO_END} from './timing';

const SMILE = EXPRESSIONS[1];
const SURPRISE = EXPRESSIONS[2];
const FAKE: Expression = {name: 'Zoraki', eyeOpen: 1.2, look: [1.6, 0], brows: [-7, -7, 3, -2], mouth: 'smile'};
/** Satır: vuruştan önce kalkar, vuruş karesinde iner */
const chopAt = (f: number, hits: number[]) => Math.max(0, ...hits.map((h) => (f >= h ? 0 : easeInOut(range(f, h - 16, h - 5)) * (1 - easeIn(range(f, h - 4, h))))));

// ---------------------------------------------------------------- market: ortak sahne
type St = {
	f: number; mE: Expression; hE: Expression; hits?: number[]; mBlink?: number; hBlink?: number; hTalk?: number;
	/** Mert'in açık elinin selamı, başının kameraya dönüşü, omuz */
	mWave?: number; mYaw?: number; shrug?: number; hLean?: number;
	/** ön plandakiler kenara çekilir 0…1 */
	part?: number; sharp?: number; up?: number; kE?: Expression; kYaw?: number; kBlink?: number;
	z?: number; cx?: number; cy?: number;
};
const Pazar: React.FC<{st: St; children?: React.ReactNode}> = ({st, children}) => {
	const {f, part = 0} = st;
	const sway = Math.sin(f / 5);
	const hx = 800 + part * 620;
	const mx = 250 - part * 620;
	const hAt = {x: hx, y: 640 + Math.sin(f / 9) * 4, s: 2.1};
	const H = reach(HOCA, hAt, {...POSES.ayakta, view: -28, lean: 3 + (st.hLean ?? 0), head: {yaw: -8, roll: 3 + Math.sin(f / 8) * 3}}, {
		r: {p: [hx - 175 + sway * 14, 1120 - Math.abs(sway) * 26], z: 110, hand: 'fist', pole: [1, 0.6, -0.3]},
		l: {p: [hx + 190, 1290 + Math.sin(f / 7) * 8], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	const mAt = {x: mx, y: 610 + Math.sin(f / 10 + 1) * 3, s: 2.15};
	const w = st.mWave ?? 0;
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 28, head: {yaw: st.mYaw ?? 10, pitch: -3, roll: Math.sin(f / 12) * 2}, shrug: 5 + (st.shrug ?? 0)}, {
		l: {p: [mx + 150 + w * Math.sin(f / 3) * 16, 1120 - w * 40], z: 110, hand: 'open', pole: [0.8, 1, -0.3], dir: [0.3 + w * Math.sin(f / 3) * 0.25, -0.9, 0.2]},
		r: {p: [mx - 120, 1330 + Math.sin(f / 8) * 6], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	return (
		<AbsoluteFill style={{background: '#e9e2cf'}}>
			<Cam z={st.z ?? 1.01} cx={st.cx ?? 540} cy={st.cy ?? 900}>
				<Market chop={chopAt(f, st.hits ?? [])} sharp={st.sharp} up={st.up} kE={st.kE} kYaw={st.kYaw} kBlink={st.kBlink} />
				<Actor c={HOCA} pose={H.pose} expr={st.hE} blink={st.hBlink} talk={st.hTalk} x={hAt.x} y={hAt.y} s={hAt.s} />
				<Layer><Leek x={H.r[0]} y={H.r[1] - 10} s={0.8} rot={-14 + sway * 9} /></Layer>
				<Actor c={MERT} pose={M.pose} expr={st.mE} blink={st.mBlink} x={mAt.x} y={mAt.y} s={mAt.s} />
			</Cam>
			{children}
		</AbsoluteFill>
	);
};
export const Shade: React.FC<{a?: number}> = ({a = 1}) => <AbsoluteFill style={{opacity: a, background: 'linear-gradient(180deg, rgba(14,26,20,0.85) 0%, rgba(14,26,20,0.5) 22%, rgba(0,0,0,0) 34%)'}} />;

// ---------------------------------------------------------------- 1 · tanıyorsun ama kim
export const HITS1 = [9, 42, 77];
export const Tanidik: React.FC<{cover?: boolean}> = ({cover}) => {
	const f = useCurrentFrame();
	resetIds('ilk');
	const think = range(f, 68, 74);
	return (
		<Pazar st={{f, hits: HITS1, hE: WARM, hBlink: blinkAt(f, 34, 92), hTalk: f > 14 && f < 60 ? Math.max(0, Math.sin(f / 2.2)) * 0.5 : 0, hLean: easeInOut(range(f, 4, 26)) * 3,
			mE: think > 0.5 ? {name: 'Arıyor', eyeOpen: 1, look: [f < 96 ? -1.8 : 1.4, -1.8], brows: [-6, 1, 1, 2], mouth: 'side'} : PANIC, mBlink: blinkAt(f, 20, 27, 95), mYaw: 10 - think * 14, shrug: impulse(f, 98) * 8, z: 1.01 + f * 0.0005}}>
			<Layer>{[0, 1, 2].map((i) => { const a = pop(f, 98 + i * 5); const [qx, qy] = [[62, 740], [112, 600], [400, 600]][i]; return <text key={i} x={qx} y={qy} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={130 * a} fill="#ffd23f" stroke="#1c2a22" strokeWidth={14} paintOrder="stroke" transform={`rotate(${[-18, -8, 14][i]} ${qx} ${qy})`}>?</text>; })}</Layer>
			<Shade />
			{cover ? null : <Txt top={210} a="TANIYORSUN" b="AMA KİM?" size={122} />}
		</Pazar>
	);
};

// ---------------------------------------------------------------- 2 · zoraki gülümseme ve içindeki panik
export const MERT_AT = Math.round((5.5 - T.panik) * 30);
export const IC_AT = Math.round((6.5 - T.panik) * 30);
const GUESS = ['DİŞÇİM Mİ?', 'ESKİ KOMŞU?', 'KUZENİN EŞİ?', 'KARGOCU?'];
export const STEP = 15;
export const Panik: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	if (f < MERT_AT) {
		const gl = range(f, 14, 26);
		return (
			<AbsoluteFill style={{background: '#e9e2cf'}}>
				<Cam z={1 + f * 0.0016}>
					<Market kasap={false} blur={14} />
					<Actor c={HOCA} pose={{...POSES.ayakta, view: -12, head: {yaw: -6, roll: Math.sin(f / 5) * 5}}} expr={{...WARM, look: [-0.6, 0]}} blink={blinkAt(f, 22)} x={540} y={520} s={4.7} />
					<Layer>
						{gl > 0 && gl < 1 ? <path transform={`translate(590 928) rotate(${gl * 90}) scale(${Math.sin(gl * Math.PI) * 1.5})`} d="M0 -60 L10 -10 L60 0 L10 10 L0 60 L-10 10 L-60 0 L-10 -10 Z" fill="#fff" /> : null}
						<Leek x={160} y={1190 + Math.sin(f / 4) * 24} s={1.7} rot={-16 + Math.sin(f / 4) * 9} />
					</Layer>
				</Cam>
			</AbsoluteFill>
		);
	}
	const g = f - MERT_AT;
	const ic = range(f, IC_AT, IC_AT + 5);
	const k = f - IC_AT - 6;
	const n = Math.max(0, Math.min(GUESS.length - 1, Math.floor(k / STEP)));
	const loc = k - n * STEP;
	const drop = ((g * 1.3) % 60) / 60;
	const dart = Math.sin(k / 3.2) * 2.4;
	return (
		<AbsoluteFill style={{background: '#e9e2cf'}}>
			<Cam z={1 + g * 0.0012} cy={1000}>
				<Market kasap={false} blur={14} />
				<AbsoluteFill style={{opacity: ic, background: 'radial-gradient(circle at 50% 55%, #2f5b68 0%, #10232b 70%)'}} />
				<Actor c={MERT} pose={{...POSES.ayakta, view: 8, head: {yaw: 6 - ic * 6, roll: Math.sin(f / 7) * 2}, shrug: 6}} expr={{...FAKE, look: [ic ? dart : 1.6, ic ? -1 : 0], eyeOpen: 1.15 + ic * 0.15}} blink={blinkAt(f, MERT_AT + 12)} x={540 + ic * Math.sin(f * 2.1) * 2} y={mix(520, 760, easeInOut(range(f, IC_AT - 2, IC_AT + 8)))} s={mix(4.7, 4, easeInOut(range(f, IC_AT - 2, IC_AT + 8)))} />
				<Layer><path transform={`translate(${ic > 0.5 ? 700 : 728} ${(ic > 0.5 ? 900 : 690) + drop * 190}) scale(${1.5 * Math.min(1, drop * 6)})`} opacity={1 - range(drop, 0.8, 1)} d="M0 -26 C16 -4 18 4 18 12 A18 18 0 0 1 -18 12 C-18 4 -16 -4 0 -26 Z" fill="#8fd3f5" stroke="#4b9cc6" strokeWidth={3} /></Layer>
			</Cam>
			{k >= 0 ? (
				<AbsoluteFill style={{transform: `translateY(${mix(-90, 0, easeOut(range(loc, 0, 4)))}px) rotate(${n % 2 ? 2 : -2}deg)`, transformOrigin: '540px 460px'}}>
					<div style={{position: 'absolute', left: 190, top: 240, width: 700, height: 420, borderRadius: 26, background: '#fff6e0', boxShadow: '0 18px 50px rgba(0,0,0,0.45)'}} />
					<AbsoluteFill style={{clipPath: 'inset(268px 382px 1390px 382px round 18px)', background: '#a9c8c2'}}><Actor c={HOCA} pose={{...POSES.ayakta}} expr={SMILE} x={540} y={290} s={1.9} /></AbsoluteFill>
					<div style={{position: 'absolute', left: 190, width: 700, top: 550, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 78, color: '#24333a'}}>{GUESS[n]}</div>
					<Layer>{loc >= 8 ? <g stroke="#d8342b" strokeWidth={34} strokeLinecap="round" transform={`translate(540 398) scale(${1 + impulse(loc, 8) * 0.3})`}><path d="M-104 -104 L104 104 M104 -104 L-104 104" /></g> : null}</Layer>
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 3 · kara tahta
export const SLAM = Math.round((10.2 - T.tahta) * 30);
const HOCAM = Math.round((11.16 - T.tahta) * 30);
const NASIL = Math.round((12.2 - T.tahta) * 30);
export const Tahta: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const y = f < SLAM - 8 ? -1960 : f < SLAM ? mix(-1960, 0, easeIn(range(f, SLAM - 8, SLAM))) : -Math.abs(Math.sin((f - SLAM) / 3)) * 34 * Math.exp(-(f - SLAM) / 5);
	const sh = f >= SLAM ? Math.exp(-(f - SLAM) / 5) * 22 : 0;
	const cls = f >= SLAM;
	const up = range(f, SLAM - 14, SLAM - 8) * (1 - range(f, SLAM + 2, SLAM + 6));
	const at = {x: 640, y: 610 + Math.sin(f / 10) * 3 + impulse(f, SLAM) * 16, s: 2.3};
	const write = cls ? Math.sin(f / 4) : 0;
	const H = reach(HOCA, at, {...POSES.ayakta, view: cls ? -16 : -6, head: {yaw: cls ? -14 * range(f, SLAM + 6, SLAM + 14) : 0, pitch: -up * 16, roll: Math.sin(f / 9) * 2}}, {
		r: {p: [cls ? 450 + write * 12 : 455, cls ? 1010 + Math.cos(f / 4) * 14 : 1130 + Math.sin(f / 5) * 12], z: 110, hand: 'fist', pole: [1, 0.6, -0.3]},
		l: {p: [860, 1290], z: 80, hand: 'relaxed', pole: [1, 0.4, -0.4]},
	});
	const jump = range(f, HOCAM - 6, HOCAM + 4);
	const cam = range(f, NASIL - 2, NASIL + 6);
	const mAt = {x: 235 + cam * 45, y: mix(1950, 800, easeOut(jump)) - Math.sin(Math.min(1, jump) * Math.PI) * 60, s: 1.95};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 26 - cam * 22, lean: -3 * (1 - cam), head: {yaw: mix(14, -4, cam), pitch: mix(-6, 0, cam), roll: cam * 5}, shrug: cam * 10}, {
		l: {p: [mAt.x + mix(120, 185, cam), mAt.y + mix(790, 470, cam)], z: mix(20, 90, cam), hand: 'open', pole: [1, 0.6, -0.3], dir: cam > 0.5 ? [0.8, -0.5, 0.4] : [0, 1, 0]},
		r: {p: [mAt.x - mix(130, 165, cam), mAt.y + mix(790, 480, cam)], z: mix(20, 90, cam), hand: 'open', pole: [1, 0.6, -0.3], dir: cam > 0.5 ? [0.8, -0.5, 0.4] : [0, 1, 0]},
	});
	return (
		<AbsoluteFill style={{background: '#e8d9b0'}}>
			<Cam z={1.03 + f * 0.0004} dx={Math.sin(f * 2.3) * sh * 0.5} dy={Math.cos(f * 2.9) * sh}>
				<Market kasap={false} />
				{y > -1950 ? <AbsoluteFill style={{transform: `translateY(${y}px)`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)'}}><Classroom /></AbsoluteFill> : null}
				<Actor c={HOCA} pose={H.pose} expr={up > 0.5 ? {...SURPRISE, look: [0, -2.4]} : cls ? {...SMILE, look: [-1.4, 0.2]} : {...SMILE, look: [0, 0]}} blink={blinkAt(f, 14, SLAM + 30)} x={at.x} y={at.y} s={at.s} talk={f > HOCAM + 24 ? Math.max(0, Math.sin(f / 2.4)) * 0.4 : 0} />
				<Layer>
					{f < SLAM + 1 ? <Leek x={H.r[0]} y={H.r[1] - 10} s={0.88} rot={-12 + Math.sin(f / 5) * 8} /> : <g transform={`translate(${H.r[0]} ${H.r[1]}) rotate(${-14 + write * 8})`}><rect x={-10} y={-92} width={20} height={84} rx={7} fill="#fff" stroke="#c9cfd2" strokeWidth={3} /></g>}
					<Puff f={f} at={SLAM} x={H.r[0]} y={H.r[1] - 60} s={1} />
					{[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = range(f, SLAM, SLAM + 22); return t > 0 && t < 1 ? <circle key={i} cx={60 + i * 165} cy={1290 - easeOut(t) * (90 + (i % 3) * 50)} r={40 + t * 70} fill="#fff" opacity={(1 - t) * 0.6} /> : null; })}
				</Layer>
				{jump > 0 ? <Actor c={MERT} pose={M.pose} expr={cam > 0.5 ? {name: 'Omuz', eyeOpen: 1.15, look: [0, 0], brows: [-6, -6, 2, -1], mouth: 'side'} : {...SURPRISE, look: [1.6, -0.8]}} blink={blinkAt(f, NASIL + 12)} x={mAt.x} y={mAt.y} s={mAt.s} /> : null}
			</Cam>
			<Pill y={300} x={330} t="HOCAAAM!" bg="#fff" size={86} a={f < NASIL ? pop(f, HOCAM + 1) : 0} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 4 · arşiv: yüz yeriyle birlikte saklanıyor
const d = (s: number) => Math.round((s - T.dosya) * 30);
export const D = {foto: d(14.04), atas: d(15.25), etiket: d(16.1), cek: d(17.3), tanidik: d(18.45), isim: d(19.76), yok: d(20.48)};
const Mini: React.FC<{x: number; rot: number; children: React.ReactNode; label: string}> = ({x, rot, children, label}) => (
	<div style={{position: 'absolute', left: 150 + x, top: 330, width: 780, height: 640, transform: `rotate(${rot}deg)`, background: '#fffaf0', borderRadius: 20, boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
		<div style={{position: 'absolute', left: 24, top: 24, width: 732, height: 520, overflow: 'hidden', borderRadius: 10}}><div style={{position: 'absolute', width: 1080, height: 1920, transform: 'scale(0.68) translateY(-380px)', transformOrigin: '0 0'}}>{children}</div></div>
		<div style={{position: 'absolute', left: 34, bottom: 18, fontFamily: SANS, fontWeight: 900, fontSize: 54, color: '#5a4632'}}>{label}</div>
	</div>
);
export const Dosya: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const inn = easeOut(range(f, 0, 10));
	const pull = easeIn(range(f, D.cek, D.cek + 14));
	const mar = easeOut(range(f, D.cek + 8, D.cek + 22));
	const ph = pop(f, D.foto);
	const clip = easeOut(range(f, D.atas - 5, D.atas));
	const jolt = impulse(f, D.cek + 4);
	const swing = Math.sin((f - D.etiket) / 5) * 16 * Math.exp(-Math.max(0, f - D.etiket) / 26) + Math.sin(f / 13) * 3;
	const sad = f >= D.isim;
	const hand: [number, number] = [mix(330, 420, range(f, 0, 10)) + pull * (1 - mar) * 60, mix(1240, 1010, inn) + Math.sin(f / 9) * 8 + (sad ? 90 * easeInOut(range(f, D.isim, D.isim + 12)) : 0)];
	const look: [number, number] = f < D.cek ? [0.6, -0.8] : f < D.cek + 20 ? [1, -0.3] : sad ? [Math.sin((f - D.isim) / 6), 0.2] : [0.6, -0.8];
	return (
		<AbsoluteFill style={{background: '#4c3524'}}>
			<Cam z={1.01 + f * 0.0003}>
				<Layer blur={3}>
					<rect width={1080} height={1920} fill="#5d412b" />
					{Array.from({length: 24}, (_, i) => <g key={i} transform={`translate(${(i % 3) * 360 + 10} ${Math.floor(i / 3) * 240 + 10})`}><rect width={340} height={220} rx={10} fill="#8a623f" stroke="#3a2718" strokeWidth={6} /><rect x={90} y={50} width={160} height={54} rx={6} fill="#f3e6c8" /><rect x={120} y={140} width={100} height={24} rx={12} fill="#d8b04c" /></g>)}
				</Layer>
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, rgba(255,214,140,0.35), rgba(20,10,4,0.6) 75%)'}} />
				{mar > 0 ? <Mini x={mix(-1000, 0, mar)} rot={2 * mar} label="MARKET"><Market kasap={false} blur={2} /></Mini> : null}
				{pull < 1 ? (
					<AbsoluteFill style={{transform: `translate(${pull * 1250}px, ${mix(-1200, 0, inn)}px)`}}>
						<Mini x={0} rot={-2} label="SINIF"><Classroom /></Mini>
						{/* isim etiketi sınıf kartına bağlı: sınıf gidince o da gider */}
						{f >= D.etiket ? <Layer><g transform={`translate(770 940) rotate(${swing - pull * 40})`}><path d="M0 0 V80" stroke="#c8323c" strokeWidth={8} /><g transform={`translate(0 130) scale(${pop(f, D.etiket)})`}><rect x={-190} y={-58} width={380} height={116} rx={18} fill="#ffd23f" stroke="#8a5a12" strokeWidth={6} /><circle cy={-42} r={9} fill="#5a3a0c" /><text y={26} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={52} fill="#3a2608">HÜSNÜ HOCA</text></g><circle r={15} fill="#c8323c" /></g></Layer> : null}
					</AbsoluteFill>
				) : null}
				{/* fotoğraf yerinde kalır */}
				<AbsoluteFill style={{transform: `rotate(${3 + jolt * 9}deg) scale(${ph || 0.001})`, transformOrigin: '540px 640px', opacity: ph ? 1 : 0}}>
					<div style={{position: 'absolute', left: 380, top: 430, width: 320, height: 400, background: '#fff', borderRadius: 8, boxShadow: `0 14px 34px rgba(0,0,0,0.45), 0 0 ${60 * range(f, D.tanidik, D.tanidik + 6)}px 14px rgba(120,230,130,${0.85 * range(f, D.tanidik, D.tanidik + 6)})`}} />
					<AbsoluteFill style={{clipPath: 'inset(450px 400px 1160px 400px)', background: '#bcd3cf'}}><Actor c={HOCA} pose={POSES.ayakta} expr={{...SMILE, look: [0, 0]}} blink={blinkAt(f, 60, 130, 200)} x={540} y={480} s={2.2} /></AbsoluteFill>
					{clip > 0 ? <Layer opacity={clip}><path transform={`translate(600 ${mix(330, 415, clip)}) rotate(8)`} d="M-16 60 V-20 a22 22 0 0 1 44 0 V78 a32 32 0 0 1 -64 0 V-6" stroke="#7f8c96" strokeWidth={9} fill="none" strokeLinecap="round" /></Layer> : null}
				</AbsoluteFill>
				<Layer>
					<g transform={`translate(${sad ? Math.sin(f / 5) * 4 : 0} 0)`}><Brain x={220} y={1190} f={f} look={look} brush={[hand[0] - 92, hand[1] + 64]} col="" happy={f > D.foto && f < D.cek} /></g>
					{sad ? <g transform={`translate(730 1080) rotate(${Math.sin(f / 6) * 3}) scale(${pop(f, D.isim)})`}><rect x={-200} y={-66} width={400} height={132} rx={20} fill="rgba(30,18,10,0.75)" stroke="#ffd23f" strokeWidth={8} strokeDasharray="26 18" /><text y={28} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={82} fill="#ffd23f">{f >= D.yok ? '? ? ?' : 'İSİM…'}</text></g> : null}
				</Layer>
			</Cam>
			<Pill y={222} t="YÜZ: TANIDIK ✓" bg="#8be08f" size={66} a={pop(f, D.tanidik)} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 5 · otobüs dışarıdan
const o = (s: number) => Math.round((s - T.otobus) * 30);
const LED = o(23.44);
export const Otobus: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const x = mix(-1500, 0, easeOut(range(f, 0, 34)));
	const roll = (x + f * 14) * 0.9;
	const by = Math.abs(Math.sin(f / 3.5)) * -6;
	const on = f >= LED && !(f - LED > 2 && f - LED < 5);
	return (
		<AbsoluteFill style={{background: '#9fd3ee'}}>
			<Cam z={1.02 + 0.06 * easeInOut(range(f, LED - 4, LED + 30))} cx={540} cy={760}>
				<Layer blur={2}>
					<rect x={-60} width={1200} height={1920} fill="#a9dbf2" />
					{Array.from({length: 9}, (_, i) => { const w = 230; const px = ((i * w - f * 9) % (9 * w) + 9 * w) % (9 * w) - 400; const h = 380 + ((i * 137) % 260); return <g key={i} transform={`translate(${px} ${1180 - h})`}><rect width={w - 14} height={h} fill={['#e6b98a', '#d98f78', '#cfd6c2', '#e8cf9a', '#b7c6d8'][i % 5]} />{Array.from({length: 12}, (_, k) => <rect key={k} x={26 + (k % 3) * 62} y={36 + Math.floor(k / 3) * 86} width={40} height={52} fill="#5f7f92" />)}</g>; })}
				</Layer>
				<Layer>
					<rect x={-60} y={1180} width={1200} height={60} fill="#c9c3b6" /><rect x={-60} y={1240} width={1200} height={740} fill="#565b61" />
					{Array.from({length: 6}, (_, i) => <rect key={i} x={((i * 280 - f * 26) % 1680 + 1680) % 1680 - 280} y={1500} width={150} height={16} fill="#f0ead8" />)}
					<ellipse cx={540 + x} cy={1352} rx={520} ry={28} fill="#000" opacity={0.3} />
					<g transform={`translate(${x} ${by})`}>
						<rect x={40} y={560} width={1000} height={740} rx={56} fill="#d9382e" /><rect x={40} y={1060} width={1000} height={70} fill="#fff" />
						<rect x={84} y={596} width={912} height={128} rx={18} fill="#14100c" stroke="#7c1b15" strokeWidth={8} />
						<text x={540} y={686} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={82} letterSpacing={2} fill={f < LED ? '#c08a34' : on ? '#ffb52e' : '#3a2a14'} style={{filter: on ? 'drop-shadow(0 0 14px rgba(255,170,40,0.9))' : undefined}}>{f >= LED ? 'OTOBÜSTEKİ KASAP' : 'BİLİM HATTI'}</text>
						{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${90 + i * 228} 752)`}>
							<rect width={212} height={270} rx={22} fill="#cfeaf2" stroke="#7c1b15" strokeWidth={8} />
							{i === 2 ? null : <g fill="#33424c"><circle cx={106} cy={148 + Math.sin(f / 5 + i) * 4} r={46} /><path d="M26 266 Q30 196 106 196 Q182 196 186 266 Z" /></g>}
							{i === 2 ? <g><g fill="#33424c"><circle cx={96} cy={140 + Math.sin(f / 5) * 4} r={48} /><path d="M16 266 Q20 190 96 190 Q172 190 176 266 Z" /><path d="M160 262 L178 170" stroke="#33424c" strokeWidth={28} strokeLinecap="round" /></g><g transform={`translate(176 160) rotate(${Math.sin(f / 4) * 14})`}><rect x={-8} y={-34} width={16} height={46} rx={6} fill="#4a3226" /><rect x={-52} y={-104} width={62} height={74} rx={6} fill="#eef2f4" stroke="#8b979d" strokeWidth={4} /></g></g> : null}
							<path d="M18 40 L70 16" stroke="#fff" strokeWidth={14} strokeLinecap="round" opacity={0.6} />
						</g>)}
						<rect x={1002} y={1080} width={34} height={54} rx={10} fill="#fff2b0" /><rect x={44} y={1080} width={26} height={54} rx={8} fill="#7c1b15" />
						{[250, 830].map((cx) => <g key={cx} transform={`translate(${cx} ${1290 - by}) rotate(${roll})`}><circle r={86} fill="#1f2226" /><circle r={46} fill="#b9c0c5" />{[0, 60, 120].map((a) => <rect key={a} x={-40} y={-6} width={80} height={12} fill="#6d757b" transform={`rotate(${a})`} />)}</g>)}
					</g>
				</Layer>
			</Cam>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 6 · test: bu adamı da gördün
const SIVIL: CharacterSpec = {...KASAP, id: 'kasapsivil', inner: '#d9cdb8', colors: {...KASAP.colors, top: '#5b4a7a', topSh: '#3f3258', sleeve: '#5b4a7a', sleeveSh: '#3f3258', innerSh: '#b7aa92'}};
const t6 = (s: number) => Math.round((s - T.test) * 30);
export const NEREDE = t6(28.64);
export const TIKS = [29.35, 30.0, 30.65];
export const Test: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	const pan = easeInOut(range(f, 12, 28));
	const face = easeInOut(range(f, t6(26.4), t6(26.7)));
	const jig = Math.sin(f / 4) * 3;
	const lean = Math.sin(f / 17) * 3;
	const kAt = {x: 640, y: 560 + jig, s: 2.45};
	const K = reach(SIVIL, kAt, {...POSES.ayakta, view: mix(-34, -4, face), bend: lean, head: {yaw: mix(-20, 0, face), roll: lean * 0.6}}, {
		l: {p: [930, 800], z: 90, hand: 'fist', pole: [1, 0.4, -0.3]},
		r: {p: [470, 1370 + jig], z: 60, hand: 'relaxed', pole: [1, 0.3, -0.5]},
	});
	const mAt = {x: 150, y: 690 - jig, s: 1.95};
	const M = reach(MERT, mAt, {...POSES.ayakta, view: 26, bend: lean, head: {yaw: 14, roll: lean}}, {
		r: {p: [36, 830], z: 70, hand: 'fist', pole: [1, 0.4, -0.3]},
		l: {p: [270, 1330 - jig], z: 60, hand: 'relaxed', pole: [1, 0.3, -0.5]},
	});
	const big = easeInOut(range(f, NEREDE, NEREDE + 90));
	const rod = (px: number) => <g><rect x={px - 13} y={-40} width={26} height={2000} fill="#e9b93a" /><rect x={px - 8} y={-40} width={7} height={2000} fill="#fbe08a" /></g>;
	return (
		<AbsoluteFill style={{background: '#8d98a0'}}>
			<Cam z={mix(1.16, 1.04, pan) + big * 0.14} cx={mix(150, 600, pan)} cy={900} dx={mix(260, 0, pan)}>
				<Layer blur={3}>
					<rect x={-300} y={-60} width={1700} height={2050} fill="#c3ccd1" /><rect x={-300} y={-60} width={1700} height={420} fill="#e4e8ea" /><rect x={-300} y={300} width={1700} height={26} fill="#9aa6ad" />
					{[-1, 0, 1, 2].map((i) => <g key={i} transform={`translate(${-20 + i * 390} 420)`}>
						<clipPath id={`bw${i + 1}`}><rect width={350} height={560} rx={34} /></clipPath>
						<rect x={-12} y={-12} width={374} height={584} rx={44} fill="#5b676f" />
						<g clipPath={`url(#bw${i + 1})`}><rect width={350} height={560} fill="#aedbf0" />{Array.from({length: 7}, (_, k) => { const w = 260; const wx = ((k * w - f * 11 - i * 390) % (7 * w) + 14 * w) % (7 * w) - 300; const h = 250 + ((k * 97) % 190); return <g key={k}><rect x={wx} y={560 - h} width={w - 30} height={h} fill={['#d99a7c', '#c9d0bd', '#e3c790', '#a9bccf'][k % 4]} /><rect x={wx + 40} y={600 - h} width={40} height={56} fill="#6e8899" /><rect x={wx + 130} y={600 - h} width={40} height={56} fill="#6e8899" /></g>; })}<path d="M40 560 L190 0 H260 L110 560 Z" fill="#fff" opacity={0.18} /></g>
					</g>)}
					<rect x={-300} y={1060} width={1700} height={900} fill="#7f8b93" /><rect x={-300} y={1060} width={1700} height={24} fill="#5b676f" />
					{[-60, 330, 720].map((s) => <g key={s}><rect x={s} y={1130} width={320} height={300} rx={40} fill="#2f6f9c" /><rect x={s} y={1400} width={320} height={120} rx={30} fill="#255a80" /></g>)}
				</Layer>
				<Layer>
					<rect x={-300} y={372} width={1700} height={20} rx={10} fill="#e9b93a" />
					{[60, 330, 540, 1010].map((hx, i) => <g key={hx} transform={`translate(${hx} 384) rotate(${Math.sin(f / 9 + i * 0.4) * 11})`}><rect x={-7} width={14} height={90} fill="#39434a" /><path d="M-40 150 L-22 92 H22 L40 150 Z" fill="none" stroke="#f4f4f0" strokeWidth={15} strokeLinejoin="round" /></g>)}
					{rod(36)}{rod(930)}
				</Layer>
				<Actor c={MERT} pose={M.pose} expr={{name: 'Yan bakış', eyeOpen: 0.95, look: [2.2, 0], brows: [-5, 1, 1, 0], mouth: 'side'}} blink={blinkAt(f, 24, 70, 130)} x={mAt.x} y={mAt.y} s={mAt.s} />
				<Actor c={SIVIL} pose={K.pose} expr={{name: 'Düz', eyeOpen: 0.95, look: [mix(-1.8, 0, face), 0], brows: [f > NEREDE ? -7 : 0, 0, 0, 0], mouth: 'neutral'}} blink={blinkAt(f, 34, 82, 138)} x={kAt.x} y={kAt.y} s={kAt.s} />
			</Cam>
			<Shade a={range(f, NEREDE - 3, NEREDE + 3)} />
			{f >= NEREDE ? <AbsoluteFill style={{transform: `scale(${pop(f, NEREDE)})`, transformOrigin: '540px 300px'}}><Txt top={200} a="BU ADAMI" b="NEREDE GÖRDÜN?" size={104} /></AbsoluteFill> : null}
			<Layer>{TIKS.map((s, i) => { const at = t6(s); return f >= NEREDE + 8 ? <circle key={i} cx={440 + i * 100} cy={490} r={30 * (1 + impulse(f, at) * 0.5)} fill={f >= at ? '#ffd23f' : 'rgba(255,255,255,0.3)'} stroke="#fff" strokeWidth={6} /> : null; })}</Layer>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- 7 · geri sarma ve cevap
export const CEVAP_AT = 31.0;
const c7 = (s: number) => Math.round((s - CEVAP_AT) * 30);
export const HITS7 = [c7(32.55), c7(33.64)];
const REW = c7(31.64);
const Vhs: React.FC<{f: number}> = ({f}) => (
	<>
		<Layer>{Array.from({length: 7}, (_, i) => { const y = ((i * 311 + f * 173) % 2000) - 40; return <rect key={i} x={-20} y={y} width={1120} height={14 + (i % 3) * 16} fill="#fff" opacity={0.28} />; })}<g fill="#fff"><path d="M560 900 L380 1010 L560 1120 Z" /><path d="M740 900 L560 1010 L740 1120 Z" /></g></Layer>
		<AbsoluteFill style={{background: 'rgba(40,70,120,0.22)'}} />
	</>
);
export const Cevap: React.FC = () => {
	const f = useCurrentFrame();
	const [node, at] = f < 4 ? [<Otobus key="o" />, 60 - f * 6] : f < 8 ? [<Dosya key="d" />, 160 - f * 12] : f < 12 ? [<Tahta key="t" />, 100 - (f - 8) * 8] : [<Tanidik key="p" />, Math.max(24, 110 - (f - 12) * 12)];
	if (f < REW) return <AbsoluteFill style={{transform: `translateX(${Math.sin(f * 3) * 14}px)`}}><Freeze frame={at as number}>{node}</Freeze><Vhs f={f} /></AbsoluteFill>;
	resetIds();
	const g = easeInOut(range(f, REW + 2, REW + 18));
	const seen = f > HITS7[1] + 3;
	return (
		<Pazar st={{f, hits: HITS7, hE: WARM, mE: PANIC, part: g, sharp: g, z: mix(1.01, 2.15, g), cx: 560, cy: mix(900, 700, g), kE: seen ? {...SMILE, look: [0, 0], brows: [-6, -6, 1, 0]} : undefined, kBlink: blinkAt(f, REW + 26)}}>
			<AbsoluteFill style={{opacity: g, background: 'radial-gradient(circle 470px at 550px 690px, rgba(0,0,0,0) 78%, rgba(12,20,16,0.72) 100%)'}} />
			<Layer opacity={g}><circle cx={550} cy={690} r={455} fill="none" stroke="#ffd23f" strokeWidth={14} strokeDasharray={`${g * 2860} 2860`} transform="rotate(-90 550 690)" /></Layer>
		</Pazar>
	);
};

// ---------------------------------------------------------------- 8 · kapanış
const s8 = (s: number) => Math.round((s - T.yorum) * 30);
const LOOP = reelFrames(VO_END) - 29 - Math.round(T.yorum * 30) + 6;
export const Son: React.FC = () => {
	const f = useCurrentFrame();
	resetIds();
	// döngü: salınımlar ilk karenin duruşunda biter
	const g = Math.min(0, f - LOOP);
	const again = range(f, s8(39.1), s8(39.3));
	const up = easeInOut(range(f, 2, 14)) * (1 - easeInOut(range(f, s8(38.6), s8(39.2))));
	return (
		<Pazar st={{f: g, hits: HITS1, hE: WARM, hBlink: blinkAt(f, 46, 120), hTalk: f > 30 && f < 90 ? Math.max(0, Math.sin(f / 2.2)) * 0.4 : 0,
			mE: again > 0.5 ? PANIC : {...SMILE, look: [f < 40 ? 1.8 : 1.2, f < 40 ? -0.8 : 0]}, mBlink: blinkAt(f, 24, 88, s8(39.1)), mWave: 1 - again, mYaw: 10,
			up: up * (0.85 + Math.sin(f / 3.2) * 0.15), kE: f < s8(39.0) ? {...SMILE, look: [0, 0]} : undefined, kBlink: blinkAt(f, 60), kYaw: Math.sin(f / 9) * 5, sharp: 1 - again, z: 1.01}}>
			<div style={{position: 'absolute', left: 250, top: 1140, width: 580, height: 156, borderRadius: 40, background: 'rgba(14,26,20,0.66)', opacity: range(f, 26, 34) * (1 - range(f, s8(40.1), s8(40.4)))}} />
		</Pazar>
	);
};

// Alarmdan önce uyanmak: sahneler.
// Tek mekân (kış sabahı, küçük yatak odası), tek metafor (içerideki şafak). Saat, yıldızlar ve şafak mutlak zamana bağlı
// saf fonksiyonlardır; her çekim aynı dünyaya farklı bir kamerayla bakar.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, Grade, SANS} from '../Kit/Look';
import {Dust, HookLines} from '../Semantic/Hooks';
import {AlarmClock, ClockDigits, DAWN, Eye, LED} from './Hooks';
import {T} from './timing';

// ---------- zaman ----------
const useT = (t0: number) => t0 + useCurrentFrame() / 30;
const ez = Easing.bezier(0.45, 0, 0.25, 1);
const ramp = (t: number, a: number, b: number, from = 0, to = 1) => interpolate(t, [a, b], [from, to], {...clamp, easing: ez});
const pulse = (t: number, at: number, k = 4) => (t >= at ? Math.exp(-(t - at) * k) : 0);
const hhmm = (m: number) => {
	const mm = Math.max(0, Math.floor(m));
	return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
};

/** Komodin saatinin gösterdiği dakika (gece yarısından). Araştırma anlatılırken zaman 04:30'a geri sarılır ve ileri akar. */
const REWIND_END = T.deney + 1.0;
export const clockMin = (t: number) => {
	const m559 = 5 * 60 + 59;
	if (t < T.deney) return m559;
	if (t < REWIND_END) return interpolate(t, [T.deney, REWIND_END], [m559, 270], {...clamp, easing: Easing.in(Easing.quad)});
	if (t < T.hormon) return interpolate(t, [REWIND_END, T.hormon], [270, 300], clamp);
	if (t < T.kapanis) return interpolate(t, [T.hormon, T.kapanis - 0.3], [300, 358], clamp);
	return m559;
};
/** İçerideki şafak 0..1: 05:00'te doğar, kapanışta yüze ulaşır. "Sanki"de bir kez kalp atışı gibi ön işaret. */
export const dawnAt = (t: number) => {
	const pre = 0.55 * pulse(t, 7.55, 3.2) + 0.25 * pulse(t, 8.05, 4);
	if (t < T.deney) return pre;
	if (t < T.akilda) return Math.max(0, ramp(t, T.hormon, T.iceride, 0, 0.55) + ramp(t, T.iceride, T.saat, 0, 0.3));
	return Math.max(0.85, ramp(t, T.kapanis, T.kapanis + 2.5, 0.85, 1));
};
/** Gökyüzü dönüşü (yıldızların kayması), zaman akışını gösterir. */
const skyShift = (t: number) => (clockMin(t) - 270) * 3.2;

// ---------- kamera ----------
type Key = [number, number, number, number]; // [t, zoom, odakX, odakY]
const Cam: React.FC<{t: number; keys: Key[]; children: React.ReactNode}> = ({t, keys, children}) => {
	const ts = keys.map((k) => k[0]);
	const [z, fx, fy] = keys.length > 1 ? ([1, 2, 3].map((i) => interpolate(t, ts, keys.map((k) => k[i]), {...clamp, easing: ez})) as number[]) : keys[0].slice(1);
	const x = Math.min(0, Math.max(1080 - 1080 * z, 540 - fx * z));
	const y = Math.min(0, Math.max(1920 - 1920 * z, 960 - fy * z));
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${z})`, transformOrigin: '0 0'}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- yatak odası dünyası (yandan; taslak C'nin kadrajı) ----------
const DUVET = 'M 330 1300 L 330 1168 Q 440 1112 610 1140 Q 770 1170 885 1150 Q 1000 1140 1040 1200 L 1040 1300 Z';
const DUVET_TOP = 'M 330 1168 Q 440 1112 610 1140 Q 770 1170 885 1150 Q 1000 1140 1040 1200';
// sırtüstü yatan başın profili (yüz yukarı bakıyor): alın, burun, dudaklar, çene, boyun
const PROFILE = 'M 95 1180 C 88 1130, 120 1092, 170 1084 C 188 1081, 196 1076, 200 1068 C 204 1076, 210 1080, 216 1078 C 226 1070, 232 1056, 238 1046 C 244 1050, 246 1062, 244 1070 C 250 1074, 256 1074, 262 1072 C 268 1074, 268 1080, 266 1083 C 272 1084, 276 1086, 274 1090 C 284 1090, 292 1090, 298 1094 C 306 1104, 312 1120, 322 1140 L 340 1170 L 340 1226 L 95 1226 Z';
const PROFILE_EDGE = 'M 120 1094 C 140 1086, 160 1084, 170 1084 C 188 1081, 196 1076, 200 1068 C 204 1076, 210 1080, 216 1078 C 226 1070, 232 1056, 238 1046 C 244 1050, 246 1062, 244 1070 C 250 1074, 256 1074, 262 1072 C 268 1074, 268 1080, 266 1083 C 272 1084, 276 1086, 274 1090 C 284 1090, 292 1090, 298 1094 C 306 1104, 312 1120, 322 1140';

const Room: React.FC<{t: number; eye?: number}> = ({t, eye = 0}) => {
	const k = dawnAt(t);
	const breath = Math.sin(t * 1.25) * 5;
	const sh = skyShift(t);
	return (
		<AbsoluteFill style={{background: '#03050c', overflow: 'hidden'}}>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, #050a1c 0%, #08102a 55%, #04060e 100%)'}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#0a1230" />
						<stop offset="0.7" stopColor="#13204a" />
						<stop offset="1" stopColor="#4a4a78" />
					</linearGradient>
					<clipPath id="rm-win">
						<rect x={160} y={560} width={420} height={430} />
					</clipPath>
					<clipPath id="rm-duvet">
						<path d={DUVET} transform={`translate(0 ${-breath * 0.4})`} />
					</clipPath>
					<radialGradient id="rm-dawn" cx="0.5" cy="0.5" r="0.5">
						<stop offset="0" stopColor="#ffe2b0" stopOpacity={0.95} />
						<stop offset="0.35" stopColor={DAWN} stopOpacity={0.55} />
						<stop offset="1" stopColor={DAWN} stopOpacity={0} />
					</radialGradient>
				</defs>
				{/* pencere: gece; yıldızlar zamanla kayar */}
				<rect x={160} y={560} width={420} height={430} fill="url(#rm-sky)" />
				<g clipPath="url(#rm-win)">
					{new Array(40).fill(0).map((_, i) => {
						const x0 = 100 + random(`sx${i}`) * 600;
						const y0 = 540 + random(`sy${i}`) * 330;
						const x = 160 + ((((x0 - sh * (0.6 + random(`sv${i}`) * 0.4)) % 540) + 540) % 540) - 60;
						return <circle key={i} cx={x} cy={y0 + sh * 0.05} r={1.3 + random(`sr${i}`) * 1.4} fill="#e3ebff" opacity={(0.3 + random(`so${i}`) * 0.5) * (0.75 + 0.25 * Math.sin(t * 2 + i))} />;
					})}
				</g>
				<rect x={364} y={560} width={12} height={430} fill="#05070f" />
				<rect x={160} y={766} width={420} height={12} fill="#05070f" />
				<rect x={146} y={546} width={448} height={458} fill="none" stroke="#05070f" strokeWidth={28} />
				{/* ay ışığı: soğuk */}
				<polygon points="160,990 580,990 760,1300 120,1300" fill="rgba(140,160,230,0.05)" />
				{/* yatak */}
				<rect x={40} y={1300} width={1000} height={120} rx={20} fill="#0f1326" />
				<ellipse cx={205} cy={1196} rx={175} ry={56} fill="#3b4870" />
				<ellipse cx={220} cy={1060} rx={170} ry={70} fill={DAWN} opacity={0.3 * ramp(k, 0.55, 1)} style={{filter: 'blur(34px)'}} />
				<path d={PROFILE} fill="#0a080b" />
				<ellipse cx={200} cy={1226} rx={200} ry={30} fill="#33406a" />
				{/* yüze vuran içerideki şafak (kenar ışığı) */}
				<path d={PROFILE_EDGE} stroke={DAWN} strokeWidth={4} fill="none" opacity={Math.min(1, k * 1.1) * ramp(t, T.sessiz - 1, T.sessiz + 2, 0.25, 1)} style={{filter: 'blur(1.2px)'}} />
				{/* göz: kapanışta açılır (ışıkta küçük bir parıltı) */}
				{eye > 0 ? <ellipse cx={209} cy={1083} rx={6 * eye} ry={2.6 * eye} fill="#fff4e0" opacity={0.9 * eye} style={{filter: `drop-shadow(0 0 6px ${DAWN})`}} /> : null}
				<path d={DUVET} fill="#1b2546" transform={`translate(0 ${-breath * 0.4})`} />
			</svg>
			{/* içerideki şafak: yorganın altından */}
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
				<ellipse cx={520} cy={1180} rx={540} ry={380} fill={DAWN} opacity={0.14 * k} style={{filter: 'blur(50px)'}} />
				<g clipPath="url(#rm-duvet)">
					<ellipse cx={520} cy={1215} rx={170 + 170 * k} ry={70 + 50 * k} fill="url(#rm-dawn)" opacity={Math.min(1, k * 1.3)} />
				</g>
			</svg>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<path d={DUVET_TOP} stroke={DAWN} strokeWidth={5} fill="none" opacity={0.55 * k} transform={`translate(0 ${-breath * 0.4})`} style={{filter: 'blur(2px)'}} />
				{/* komodin ve saat */}
				<rect x={860} y={1080} width={220} height={240} fill="#0b0b12" />
				<AlarmClock x={880} y={985} s={0.36} time={hhmm(clockMin(t))} />
				<ellipse cx={965} cy={1078} rx={110} ry={14} fill={LED} opacity={0.18} style={{filter: 'blur(8px)'}} />
			</svg>
			<div style={{position: 'absolute', inset: 0, transform: `translateY(${-t * 2}px)`}}>
				<Dust seed="rm" box={[300, 860, 560, 520]} n={30} color="#ffdcae" />
			</div>
		</AbsoluteFill>
	);
};

/** Yatak odası çekimi. t0: çekimin mutlak başlangıcı. */
export const RoomShot: React.FC<{t0: number; keys: Key[]; eye?: (t: number) => number; children?: (t: number) => React.ReactNode}> = ({t0, keys, eye, children}) => {
	const t = useT(t0);
	return (
		<AbsoluteFill>
			<Cam t={t} keys={keys}>
				<Room t={t} eye={eye ? eye(t) : 0} />
			</Cam>
			{children ? children(t) : null}
		</AbsoluteFill>
	);
};

// ---------- göz makrosu (taslak A) ----------
export const EyeShot: React.FC<{t0: number; hook?: boolean; blinkAt?: number; push?: [number, number]; warm?: number; open?: (t: number) => number}> = ({t0, hook, blinkAt, push = [1, 1.04], warm = 0, open}) => {
	const t = useT(t0);
	const f = useCurrentFrame();
	const blink = (blinkAt !== undefined ? 1 - 0.92 * Math.max(0, 1 - Math.abs(t - blinkAt) / 0.14) : 1) * (open ? Math.max(0.06, open(t)) : 1);
	const z = interpolate(f, [0, 90], push, {...clamp, easing: ez});
	return (
		<AbsoluteFill style={{background: '#070405', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '540px 1020px'}}>
				<AbsoluteFill style={{background: 'radial-gradient(70% 40% at 30% 72%, #3a1a13 0%, #1c0d0a 45%, #070405 80%)'}} />
				<AbsoluteFill style={{background: 'radial-gradient(60% 25% at 50% 58%, rgba(255,106,74,0.16), rgba(0,0,0,0) 70%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<Eye cx={560} cy={1020} w={760} open={blink} />
				</svg>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,4,5,0.95) 0%, rgba(7,4,5,0.75) 38%, rgba(7,4,5,0.15) 52%, rgba(7,4,5,0) 60%, rgba(7,4,5,0.35) 75%)'}} />
				<AbsoluteFill style={{background: 'radial-gradient(34% 12% at 50% 54%, rgba(0,0,0,0) 40%, rgba(7,4,5,0.6) 100%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(14px)', opacity: 0.9}}>
					<ClockDigits time="05:59" x={-60} y={1330} h={260} colon={hook ? true : Math.floor(t * 2) % 2 === 0} />
				</svg>
				<AbsoluteFill style={{background: 'radial-gradient(40% 18% at 22% 78%, rgba(255,90,60,0.28), rgba(0,0,0,0) 70%)'}} />
				{warm > 0 ? <AbsoluteFill style={{background: `radial-gradient(80% 40% at 50% 75%, rgba(255,184,107,${0.45 * warm}), rgba(255,160,80,${0.12 * warm}) 55%, rgba(0,0,0,0) 85%)`, mixBlendMode: 'screen'}} /> : null}
			</AbsoluteFill>
			{hook ? (
				<div style={{position: 'absolute', inset: 0, opacity: interpolate(t, [T.alarm - 0.25, T.alarm], [1, 0], clamp)}}>
					<Grade vignette={0.9} />
					<HookLines pre="ALARM 06:00'DA" lines={['SAAT 05:59.']} accent="UYANIKSIN." top={260} size={110} />
				</div>
			) : null}
		</AbsoluteFill>
	);
};

// ---------- komodin saatinin yakını ----------
const Bell: React.FC<{x: number; y: number; s: number; color: string}> = ({x, y, s, color}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
		<path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5z" />
		<path d="M10.5 19.5a1.6 1.6 0 0 0 3 0" />
	</g>
);
export const ClockShot: React.FC<{t0: number; day?: (t: number) => string | null; push?: [number, number]}> = ({t0, day, push = [1, 1.05]}) => {
	const t = useT(t0);
	const f = useCurrentFrame();
	const z = interpolate(f, [0, 150], push, {...clamp, easing: ez});
	const colon = Math.floor(t * 2) % 2 === 0;
	const d = day ? day(t) : null;
	return (
		<AbsoluteFill style={{background: '#04050b', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 62%'}}>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #060a1a 0%, #0a1028 50%, #05060d 100%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(10px)'}}>
					<rect x={620} y={560} width={380} height={480} fill="#0e1838" />
					<rect x={800} y={560} width={12} height={480} fill="#05070f" />
					<path d="M 60 1180 Q 300 1040 620 1080 Q 880 1110 1100 1060 L 1100 1300 L 60 1300 Z" fill="#1c2a50" />
					<ellipse cx={240} cy={1120} rx={170} ry={52} fill="#5b6a92" opacity={0.7} />
					<ellipse cx={300} cy={1090} rx={74} ry={64} fill="#0d0a0c" />
				</svg>
				<div style={{position: 'absolute', left: 0, right: 0, top: 1290, bottom: 0, background: 'linear-gradient(180deg, #2a1d17 0%, #160e0b 35%, #070505 100%)'}} />
				<AbsoluteFill style={{background: 'radial-gradient(42% 10% at 50% 69%, rgba(255,106,74,0.32), rgba(0,0,0,0) 80%)'}} />
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<AlarmClock x={288} y={1060} s={1.05} time="05:59" colon={colon} />
					{/* alarm simgesi ve saati: ekranın üst köşesinde */}
					<g opacity={0.85} style={{filter: `drop-shadow(0 0 6px ${LED})`}}>
						<Bell x={340} y={1100} s={1.6} color={LED} />
						<text x={385} y={1128} fill={LED} style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.08em'}}>
							06:00
						</text>
					</g>
					{d ? (
						<text x={758} y={1128} textAnchor="end" fill={LED} opacity={0.9} style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.18em', filter: `drop-shadow(0 0 6px ${LED})`}}>
							{d}
						</text>
					) : null}
					<g transform="translate(0 2650) scale(1 -1)" opacity={0.2} style={{filter: 'blur(5px)'}}>
						<g transform="translate(288 1060) scale(1.05)">
							<rect x={34} y={40} width={412} height={170} rx={14} fill="#0b0405" />
							<ClockDigits time="05:59" x={62} y={62} h={126} colon={colon} />
						</g>
					</g>
				</svg>
			</AbsoluteFill>
			<Dust seed="cs" box={[80, 700, 900, 600]} n={22} color="#ffd2c0" />
		</AbsoluteFill>
	);
};
const DAYS = ['PZT', 'SAL', 'ÇAR', 'PER', 'CUM', 'CMT', 'PAZ'];
/** "Hep aynı saatte kalkıyorsan": gün yazısı değişir, saat hep 05:59. */
export const dayAt = (t: number) => DAYS[Math.min(6, Math.max(0, Math.floor((t - T.saat - 0.3) / 0.6)))];

// ---------- hafıza duvarı: yüzlerce sabah (gri, 06:00 çalıyor) ve tek sıcak 05:59 ----------
const COLS = 5;
const ROWS = 9;
const KEEP = 22; // kalan tek saat (merkeze yakın)
export const MemoryWall: React.FC<{t0: number}> = ({t0}) => {
	const t = useT(t0);
	const z = interpolate(t, [T.durust, T.unutma, T.akilda, T.kapanis], [1.25, 1.0, 1.0, 2.6], {...clamp, easing: ez});
	return (
		<AbsoluteFill style={{background: '#030306', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '539px 960px'}}>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{new Array(COLS * ROWS).fill(0).map((_, i) => {
						const c = i % COLS;
						const r = Math.floor(i / COLS);
						const x = 70 + c * 196 + (r % 2) * 20;
						const y = 280 + r * 160;
						const keep = i === KEEP;
						// sönme sırası: rastgele, "unutma" boyunca
						const off = T.unutma + 0.2 + random(`mw${i}`) * (T.akilda - T.unutma - 0.4);
						const fade = keep ? 1 : ramp(t, off, off + 0.35, 1, 0);
						if (fade <= 0) return null;
						const ring = !keep && t < off ? Math.sin(t * 60 + i) * 2.2 : 0;
						const warm = keep ? ramp(t, T.akilda - 0.2, T.akilda + 0.6) : 0;
						const time = keep && warm > 0.5 ? '05:59' : '06:00';
						const col = warm > 0.5 ? LED : '#77727e';
						return (
							<g key={i} opacity={fade * (keep ? 1 : 0.85)} transform={`translate(${ring} 0)`}>
								<AlarmClock x={x} y={y} s={0.32} time={time} glow={warm} color={col} />
							</g>
						);
					})}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- ince bilgi etiketleri ----------
export const SmallLabel: React.FC<{text: string; top: number; opacity: number; left?: number}> = ({text, top, opacity, left}) => (
	<div style={{position: 'absolute', top, left: left ?? 0, right: left === undefined ? 0 : undefined, textAlign: 'center', opacity, pointerEvents: 'none'}}>
		<span style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: '0.34em', color: '#fff3e0', padding: '14px 30px', background: 'rgba(6,8,16,0.6)', borderRadius: 8}}>{text}</span>
	</div>
);
export const fadeWin = (t: number, a: number, b: number) => Math.min(ramp(t, a, a + 0.4), ramp(t, b - 0.4, b, 1, 0));
export {ramp};

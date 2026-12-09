import React from 'react';
import {AbsoluteFill, Freeze, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BoardWorld} from '../components/Board';
import {clamp, ease, Rain, Stars} from '../components/Look';
import {C, SANS} from '../constants';
import {NumberScene} from './Number';

// Sahne 7 (61.74–73.64 sn): karanlık odada modern bilgisayar → pencereden yıldızlar → CTA → döngü
export const FINAL_SHOTS = {comment: 183, like: 215, sub: 264, loop: 322};
const S = FINAL_SHOTS;
export const FINAL_LEN = 358;

// Oda sahnesi (1080x1920 düzlem). Kasa camının arkasında anakart.
const TOWER = {x: 600, y: 980, w: 360, h: 620};
const WIN = {x: 90, y: 160, w: 560, h: 700};

const RoomStage: React.FC<{frame: number}> = ({frame}) => (
	<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}}>
		<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #06080c, #0b0f15 60%, #040506)'}} />
		{/* pencere ve gece göğü */}
		<div style={{position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, overflow: 'hidden', background: 'linear-gradient(180deg, #02040a, #0a1426)'}}>
			<Stars count={140} seed="fin" w={WIN.w} h={WIN.h} />
			<div style={{position: 'absolute', left: -100, bottom: -60, width: WIN.w + 200, height: 160, background: 'radial-gradient(closest-side, rgba(255,200,140,0.12), rgba(0,0,0,0))'}} />
		</div>
		<div style={{position: 'absolute', left: WIN.x - 16, top: WIN.y - 16, width: WIN.w + 32, height: WIN.h + 32, border: '16px solid #14181d', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8)'}} />
		<div style={{position: 'absolute', left: WIN.x + WIN.w / 2 - 6, top: WIN.y, width: 12, height: WIN.h, background: '#14181d'}} />
		{/* masa */}
		<div style={{position: 'absolute', left: -40, top: 1600, width: 1160, height: 40, background: 'linear-gradient(180deg, #2a2520, #15120f)'}} />
		{/* monitör */}
		<div style={{position: 'absolute', left: 40, top: 1080, width: 520, height: 330, borderRadius: 10, background: '#090b0e', boxShadow: '0 0 0 3px #1d2229, 0 0 120px rgba(90,140,220,0.25)'}}>
			<div style={{position: 'absolute', inset: 10, borderRadius: 4, background: 'linear-gradient(160deg, #13233a, #08101c)'}}>
				{new Array(7).fill(0).map((_, i) => (
					<div key={i} style={{position: 'absolute', left: 26, top: 26 + i * 38, width: 120 + ((i * 97) % 280), height: 10, borderRadius: 5, background: i === 2 ? 'rgba(140,190,255,0.6)' : 'rgba(200,220,255,0.2)'}} />
				))}
			</div>
		</div>
		<div style={{position: 'absolute', left: 280, top: 1410, width: 40, height: 190, background: '#15181d'}} />
		<div style={{position: 'absolute', left: 200, top: 1586, width: 200, height: 16, borderRadius: 8, background: '#1c2026'}} />
		{/* kasa: cam yan panel arkasında anakart */}
		<div style={{position: 'absolute', left: TOWER.x, top: TOWER.y, width: TOWER.w, height: TOWER.h, borderRadius: 14, background: '#0c0e11', boxShadow: '0 0 0 4px #1b1f25, 0 30px 80px rgba(0,0,0,0.8)', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${TOWER.w / 1080})`, transformOrigin: '0 0', opacity: 0.85}}>
				<BoardWorld cam={{cx: 500, cy: 900, w: 1000}} frame={frame} />
			</div>
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 40%), linear-gradient(0deg, rgba(0,0,0,0.5), rgba(0,0,0,0))'}} />
			<div style={{position: 'absolute', left: 16, right: 16, top: 12, height: 4, borderRadius: 2, background: 'rgba(200,225,255,0.5)'}} />
		</div>
	</div>
);

const Icon: React.FC<{kind: 'comment' | 'like' | 'sub'; at: number; label: string}> = ({kind, at, label}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - at, fps, config: {damping: 18, stiffness: 120}});
	const a = interpolate(frame, [at - 18, at - 6], [0, 1], clamp) * interpolate(frame, [S.loop - 8, S.loop + 8], [1, 0], clamp);
	const fill = frame >= at ? 'rgba(255,255,255,0.95)' : 'none';
	const st = 'rgba(255,255,255,0.9)';
	return (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: a}}>
			<svg width={76} height={76} viewBox="0 0 24 24" style={{transform: `scale(${1 + 0.12 * Math.sin(Math.min(1, p) * Math.PI)})`}}>
				{kind === 'comment' ? <path d="M4 5h16v11H9l-5 4z" fill={fill === 'none' ? 'none' : 'rgba(255,255,255,0.15)'} stroke={st} strokeWidth={1.4} strokeLinejoin="round" /> : null}
				{kind === 'like' ? <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={fill} stroke={st} strokeWidth={1.4} strokeLinejoin="round" /> : null}
				{kind === 'sub' ? (
					<g fill={fill} stroke={st} strokeWidth={1.4} strokeLinejoin="round">
						<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
						<path d="M10 20a2 2 0 0 0 4 0" fill="none" />
					</g>
				) : null}
			</svg>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase'}}>{label}</div>
		</div>
	);
};

export const Final: React.FC = () => {
	const frame = useCurrentFrame();
	// kamera: anakarttan geri çekil → odayı göster → pencereye kay
	const back = ease(interpolate(frame, [0, 110], [0, 1], clamp));
	const toWin = ease(interpolate(frame, [110, 200], [0, 1], clamp));
	const s0 = Math.exp(Math.log(3.4) + (Math.log(1.0) - Math.log(3.4)) * back);
	const s = s0 + toWin * 0.55;
	const cx = interpolate(back, [0, 1], [TOWER.x + TOWER.w / 2, 540]) + toWin * (WIN.x + WIN.w / 2 - 540);
	const cy = interpolate(back, [0, 1], [TOWER.y + TOWER.h / 2, 960]) + toWin * (WIN.y + WIN.h / 2 + 120 - 960);
	const loopA = interpolate(frame, [S.loop, FINAL_LEN - 2], [0, 1], clamp);
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `translate(${540 - cx * s}px, ${960 - cy * s}px) scale(${s})`}}>
				<RoomStage frame={frame} />
			</div>
			<Rain count={40} opacity={0.08} seed="fin" />
			<AbsoluteFill style={{background: `radial-gradient(50% 30% at 50% 100%, rgba(90,140,220,0.10), rgba(0,0,0,0))`}} />
			{/* minimalist CTA */}
			<div style={{position: 'absolute', top: 1180, width: '100%', display: 'flex', justifyContent: 'center', gap: 110}}>
				<Icon kind="comment" at={S.comment} label="yorum" />
				<Icon kind="like" at={S.like} label="beğen" />
				<Icon kind="sub" at={S.sub} label="abone ol" />
			</div>
			{/* döngü: monitör ışığıyla eşleşerek ilk kareye dön */}
			{frame >= S.loop ? (
				<AbsoluteFill style={{opacity: loopA}}>
					<Freeze frame={0}>
						<NumberScene />
					</Freeze>
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{background: `radial-gradient(40% 30% at 50% 47%, ${C.phosphor}22, rgba(0,0,0,0))`, opacity: Math.sin(loopA * Math.PI) * 0.8}} />
		</AbsoluteFill>
	);
};

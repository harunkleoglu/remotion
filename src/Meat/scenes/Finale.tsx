import React from 'react';
import {AbsoluteFill, Freeze, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Label, Punch} from '../../CarGlass/components/Text';
import {Bacterium, PattySlice, Studio} from '../components/Food';
import {C, SANS} from '../constants';
import {pattyBacteria, Representative} from './Micro';
import {SplitHero} from './Opening';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 49.39–62.43 sn. Planlar (yerel kare):
export const FINALE_SHOTS = {diff: 0, ask: 123, loop: 252};
const LOOP = {heart: 36, heartOut: 70, bell: 98, bellOut: 126, toFirst: 112, end: 139};

// Biftekte bakteriler yalnızca dış yüzeyde (kabuk çizgisi boyunca), köftede her yerde
const steakEdge = new Array(22).fill(0).map((_, i) => {
	const t = i / 21;
	const top = i % 2 === 0;
	return {x: 50 + t * 500, y: top ? 34 + random(`se${i}`) * 6 : 236 + random(`se${i}`) * 6, angle: random(`sa${i}`) * 60 - 30};
});

const DiffShot: React.FC = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [4, 24], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<SplitHero
				push={1}
				labels={false}
				left={
					<svg viewBox="0 0 600 330" width={1280} style={{position: 'absolute', left: 0, top: 0, opacity: a, overflow: 'visible'}}>
						{steakEdge.map((b, i) => (
							<Bacterium key={i} x={b.x} y={b.y} size={0.55} angle={b.angle} seed={i} />
						))}
					</svg>
				}
				right={
					<svg viewBox="0 0 600 300" width={1280} style={{position: 'absolute', left: 0, top: 0, opacity: a, overflow: 'visible'}}>
						{pattyBacteria.map((b, i) => (
							<Bacterium key={i} x={b.x} y={b.y} size={0.5} angle={b.angle} seed={i} />
						))}
					</svg>
				}
			/>
			<div style={{position: 'absolute', left: 0, width: 540, top: 1180, display: 'flex', justifyContent: 'center', opacity: a}}>
				<Label text="YÜZEYDE" color={C.bact} />
			</div>
			<div style={{position: 'absolute', left: 540, width: 540, top: 1180, display: 'flex', justifyContent: 'center', opacity: a}}>
				<Label text="HER YERDE" color={C.danger} />
			</div>
			<div style={{position: 'absolute', top: 1260, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,0.7)', opacity: a}}>pişirmeden önce bakterilerin bulunabileceği yerler</div>
			<Representative />
		</AbsoluteFill>
	);
};

const Bubble: React.FC<{start: number}> = ({start}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - start, fps, config: {damping: 9, stiffness: 180}});
	if (frame < start) return null;
	return (
		<div style={{position: 'absolute', left: 760, top: 860, transform: `scale(${s}) rotate(6deg)`, transformOrigin: '20% 100%'}}>
			<div style={{background: '#fff', borderRadius: 36, padding: '22px 34px', fontFamily: SANS, fontWeight: 800, fontSize: 54, color: '#111', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'}}>💬 …</div>
			<div style={{position: 'absolute', left: 40, bottom: -26, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: '34px solid #fff'}} />
		</div>
	);
};

const AskShot: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const chips = ['Orta', 'İyi pişmiş', 'Az pişmiş'];
	return (
		<AbsoluteFill>
			<Studio />
			<div style={{position: 'absolute', left: -120, top: 420, transform: `scale(${1 + frame / 700})`, transformOrigin: '660px 300px'}}>
				<PattySlice width={1320} pink={0.25} />
			</div>
			<Punch text="Köfteni nasıl seversin?" start={4} end={128} top={300} size={84} />
			<div style={{position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', gap: 20}}>
				{chips.map((c, i) => {
					const s = spring({frame: frame - 20 - i * 8, fps, config: {damping: 12}});
					return (
						<div key={c} style={{fontFamily: SANS, fontWeight: 800, fontSize: 38, padding: '12px 26px', borderRadius: 999, background: 'rgba(255,255,255,0.12)', border: '3px solid rgba(255,255,255,0.6)', color: '#fff', transform: `scale(${s})`}}>
							{c}?
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', top: 1250, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.ok, opacity: interpolate(frame, [40, 54], [0, 1], clamp)}}>
				güvenli köfte: iç sıcaklık en az 71°C
			</div>
			<Bubble start={98} />
		</AbsoluteFill>
	);
};

const Pop: React.FC<{start: number; end: number; icon: string; color: string}> = ({start, end, icon, color}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (frame < start || frame > end) return null;
	const s = spring({frame: frame - start, fps, config: {damping: 8, stiffness: 200}});
	const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
	return (
		<div style={{position: 'absolute', left: 540 - 110, top: 330, width: 220, height: 220, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, transform: `scale(${s * out})`, boxShadow: `0 0 60px ${color}`}}>
			{icon}
		</div>
	);
};

// Döngü: başlangıçtaki bölünmüş ekrana dönüş; son karelerde 0. karenin aynısına geçer.
const LoopShot: React.FC = () => {
	const frame = useCurrentFrame();
	const toFirst = interpolate(frame, [LOOP.toFirst, LOOP.end - 2], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<SplitHero push={interpolate(frame, [0, LOOP.end], [1, 0.2])} />
			<AbsoluteFill style={{opacity: toFirst}}>
				<Freeze frame={0}>
					<SplitHero push={0} />
				</Freeze>
			</AbsoluteFill>
			<Pop start={LOOP.heart} end={LOOP.heartOut} icon="❤️" color="#ff4d6d" />
			<Pop start={LOOP.bell} end={LOOP.bellOut} icon="🔔" color={C.accent} />
		</AbsoluteFill>
	);
};

export const Finale: React.FC = () => {
	const s = FINALE_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.ask}>
				<DiffShot />
			</Sequence>
			<Sequence from={s.ask} durationInFrames={s.loop - s.ask}>
				<AskShot />
			</Sequence>
			<Sequence from={s.loop}>
				<LoopShot />
			</Sequence>
		</AbsoluteFill>
	);
};

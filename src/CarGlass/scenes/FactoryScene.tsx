import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {FactoryHall, Furnace, HazeFilter, RobotArm, Rollers, Thermal, ThermalScale, Windshield} from '../components/Factory';
import {Label} from '../components/Text';
import {C, SANS} from '../constants';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// 12.87–23.85 sn. Planlar (yerel kare):
export const FACTORY_SHOTS = {wide: 0, print: 61, furnace: 117, thermal: 216};

// 3a: Noktanın içinden fabrikaya açılış (iris) + robot kol camı taşır
const WideShot: React.FC = () => {
	const frame = useCurrentFrame();
	const iris = interpolate(frame, [0, 22], [0, 1300], {...clamp, easing: Easing.out(Easing.cubic)});
	const a1 = interpolate(frame, [0, 61], [-40, -18]);
	const a2 = interpolate(frame, [0, 61], [70, 40]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{clipPath: `circle(${iris}px at 50% 50%)`, transform: `scale(${1.12 - frame / 600})`}}>
				<FactoryHall seed="w" />
				<Rollers y={1430} />
				<RobotArm x={120} y={1180} a1={a1} a2={a2} scale={0.9}>
					<div style={{transform: 'translate(-260px, 0)'}}>
						<Windshield width={520} />
					</div>
				</RobotArm>
				<div style={{position: 'absolute', left: 760, top: 980, width: 340, height: 420, borderRadius: 24, background: 'linear-gradient(180deg, #333941, #15181c)', boxShadow: '0 0 80px rgba(255,110,30,0.4)'}}>
					<div style={{position: 'absolute', left: 30, top: 80, width: 280, height: 260, borderRadius: 14, background: 'radial-gradient(circle at 40% 55%, #fff0b8, #ff8a1a 45%, #7a1800)'}} />
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// 3b: Serigrafi: rakle siyah seramik boyayı cama basar, desen bilinçli olarak oluşturulur
const PrintShot: React.FC = () => {
	const frame = useCurrentFrame();
	const printed = interpolate(frame, [4, 48], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	const sqX = 90 + printed * 1000 * 1.0;
	return (
		<AbsoluteFill>
			<FactoryHall seed="p" glow={0.5} sparks={false} />
			<AbsoluteFill style={{transform: `scale(${1.9 + frame / 300}) translate(${-printed * 60}px, 40px)`, transformOrigin: '50% 45%'}}>
				<div style={{position: 'absolute', left: 40, top: 680}}>
					<Windshield width={1000} printed={printed} />
				</div>
				{/* elek çerçevesi */}
				<div style={{position: 'absolute', left: 20, top: 640, width: 1040, height: 640, border: '22px solid #8a939e', borderRadius: 8, background: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 6px)'}} />
				{/* rakle */}
				<div style={{position: 'absolute', left: sqX - 18, top: 600, width: 36, height: 720, borderRadius: 10, background: 'linear-gradient(90deg, #2a2f36, #59636f, #2a2f36)', boxShadow: '0 0 30px rgba(0,0,0,0.6)'}}>
					<div style={{position: 'absolute', left: 30, top: 0, width: 26, height: 720, background: 'linear-gradient(90deg, #050506, rgba(5,5,6,0))'}} />
				</div>
			</AbsoluteFill>
			<div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center'}}>
				<Label text="SİYAH SERAMİK BOYA" />
			</div>
		</AbsoluteFill>
	);
};

// 3c: Cam fırına girer, kızarır ve kalıp üzerinde bükülür
const FurnaceShot: React.FC = () => {
	const frame = useCurrentFrame();
	const x = interpolate(frame, [0, 60], [-200, 330], {...clamp, easing: Easing.out(Easing.cubic)});
	const glow = interpolate(frame, [30, 90], [0, 1], clamp);
	const sag = interpolate(frame, [50, 99], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
	return (
		<AbsoluteFill>
			<HazeFilter id="hazeF" scale={10 + glow * 14} />
			<AbsoluteFill style={{filter: 'url(#hazeF)'}}>
				<FactoryHall seed="fu" glow={1.3} />
				<Furnace />
				<AbsoluteFill style={{transform: `scale(${1 + frame / 500})`, transformOrigin: '60% 60%'}}>
					<div style={{position: 'absolute', left: x, top: 1080}}>
						<Windshield width={560} glow={glow} sag={sag} />
					</div>
				</AbsoluteFill>
				<Rollers y={1430} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(60% 40% at 70% 65%, rgba(255,120,40,${0.25 * glow}), rgba(0,0,0,0) 70%)`, mixBlendMode: 'screen'}} />
			<div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', justifyContent: 'center', opacity: interpolate(frame, [20, 34], [0, 1], clamp)}}>
				<Label text="≈ 600 °C · ŞEKİLLENDİRME" color={C.warm} />
			</div>
		</AbsoluteFill>
	);
};

// 3d: Termal kamera: siyah bölge şeffaf bölgeden daha fazla ısı emer
const ThermalShot: React.FC = () => {
	const frame = useCurrentFrame();
	const reveal = interpolate(frame, [0, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const heat = interpolate(frame, [10, 70], [3, 7], clamp);
	return (
		<AbsoluteFill style={{background: '#05060a'}}>
			<div style={{position: 'absolute', left: 40, top: 540, width: 1000, height: 760, borderRadius: 28, overflow: 'hidden', border: '4px solid #2b3440', transform: `scale(${1 + frame / 900})`}}>
				<Thermal width={1000} height={760} mode="edge" reveal={reveal} diffusion={heat} id="th1" />
				{/* kamera arayüzü */}
				<div style={{position: 'absolute', left: 24, top: 20, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: 3}}>● TERMAL</div>
				<div style={{position: 'absolute', inset: 18, border: '3px solid rgba(255,255,255,0.35)', borderRadius: 16}} />
			</div>
			<div style={{position: 'absolute', left: 80, top: 590, opacity: interpolate(frame, [30, 42], [0, 1], clamp)}}>
				<Label text="SİYAH: DAHA FAZLA ISI" color={C.warm} />
			</div>
			<div style={{position: 'absolute', left: 80, top: 1130, opacity: interpolate(frame, [48, 60], [0, 1], clamp)}}>
				<Label text="ŞEFFAF: DAHA AZ ISI" color={C.cool} />
			</div>
			<ThermalScale style={{position: 'absolute', left: 150, top: 1330}} />
		</AbsoluteFill>
	);
};

export const Factory: React.FC = () => {
	const s = FACTORY_SHOTS;
	return (
		<AbsoluteFill>
			<Sequence durationInFrames={s.print}>
				<WideShot />
			</Sequence>
			<Sequence from={s.print} durationInFrames={s.furnace - s.print}>
				<PrintShot />
			</Sequence>
			<Sequence from={s.furnace} durationInFrames={s.thermal - s.furnace}>
				<FurnaceShot />
			</Sequence>
			<Sequence from={s.thermal}>
				<ThermalShot />
			</Sequence>
		</AbsoluteFill>
	);
};

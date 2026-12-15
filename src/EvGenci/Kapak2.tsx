// Ev Genci Kerem · Bölüm 2 kapağı (1080×1920, tek kare) "Tecrübesiz Ama Tecrübeli".
// Çelişki tek bakışta: ilanda "Yeni mezun" (sarı) ve hemen altında kırmızı halkalı "En az 3 yıl sektör deneyimi";
// yanında akşam odasında, elinde hâlâ dolu çay bardağıyla kameraya düz bakan Kerem.
// Önemli her şey ortadaki 1080×1350 (4:5) alanda kalır.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {HANDS_LOW} from './b2common';
import {Actor, Layer} from './props';
import {Room, TYPE_FRONT} from './Sahne4';

const DEADPAN: Expression = {name: 'İfadesiz', eyeOpen: 0.62, look: [0, 0], brows: [1.5, 1.5, -0.6, 0.5], mouth: 'neutral'};
const HOLD: Pose = {...TYPE_FRONT(0, -14), head: {pitch: 2, yaw: 10}, l: HANDS_LOW, r: {h: [-0.22, 0.55, 0.62], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}};

const AdCard: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			left: 46,
			top: 700,
			width: 560,
			transform: 'rotate(-5deg)',
			background: '#f6f8fc',
			borderRadius: 26,
			overflow: 'hidden',
			boxShadow: '0 22px 40px rgba(0,0,0,0.5)',
			fontFamily: SANS,
		}}
	>
		<div style={{background: '#3d6fb6', color: '#fff', fontWeight: 800, fontSize: 30, padding: '16px 28px'}}>iş·ara · İlan</div>
		<div style={{padding: '26px 30px 34px'}}>
			<div style={{fontWeight: 800, fontSize: 64, color: '#1f2a44'}}>
				<span style={{background: 'rgba(255,214,90,0.95)', borderRadius: 10, padding: '0 10px'}}>Yeni mezun</span>
			</div>
			<div style={{fontSize: 30, color: '#5a6a85', marginTop: 8, fontWeight: 600}}>aranıyor</div>
			<div style={{height: 2, background: '#dde3ec', margin: '24px 0'}} />
			<div style={{position: 'relative', fontSize: 38, fontWeight: 800, color: '#b8332c', lineHeight: 1.2, padding: '8px 0'}}>
				En az 3 yıl
				<br />
				sektör deneyimi
				<svg width={560} height={170} style={{position: 'absolute', left: -38, top: -30, overflow: 'visible'}}>
					<ellipse cx={186} cy={86} rx={196} ry={74} transform="rotate(-4 186 86)" fill="none" stroke="#d6453d" strokeWidth={7} />
					<path d="M300 22 C 340 30, 372 44, 390 60" fill="none" stroke="#d6453d" strokeWidth={6} strokeLinecap="round" />
				</svg>
			</div>
			<div style={{fontSize: 32, color: '#1f2a44', fontWeight: 700, marginTop: 22}}>• İleri düzey İngilizce</div>
			<div style={{fontSize: 32, color: '#1f2a44', fontWeight: 700, marginTop: 10}}>• Tercihen ikinci yabancı dil</div>
		</div>
	</div>
);

export const Kapak2: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<Layer blur={14}>
				<Room f={40} glow={0.5} eve={1} />
				<circle cx={140} cy={900} r={360} fill="#ffcf7a" opacity={0.16} />
			</Layer>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,14,24,0.35) 0%, rgba(10,14,24,0) 30%, rgba(10,14,24,0) 70%, rgba(10,14,24,0.5) 100%)'}} />
			<Actor c={KEREM_EV} pose={HOLD} expr={DEADPAN} blink={0} x={760} y={640} s={2.55} rim="rgba(150,195,255,0.55)" />
			<AbsoluteFill style={{background: 'radial-gradient(50% 30% at 70% 42%, rgba(140,190,255,0.16), rgba(0,0,0,0) 72%)', mixBlendMode: 'screen'}} />
			<AdCard />
			<Grade vignette={0.5} />
			<Img src={staticFile('ev-genci-1/logo.png')} style={{position: 'absolute', left: 540 - 210, top: 290, width: 420, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}} />
			<div style={{position: 'absolute', left: 70, top: 620, transform: 'rotate(-5deg)', background: '#f2552c', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', padding: '8px 20px', borderRadius: 12, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>BÖLÜM 2</div>
			<AbsoluteFill style={{top: 1380, background: 'linear-gradient(180deg, rgba(10,10,16,0) 0%, rgba(10,10,16,0.85) 45%)'}} />
			<AbsoluteFill style={{top: 1520, height: 110, alignItems: 'center'}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 66, color: '#fff6e6', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>Tecrübesiz Ama Tecrübeli</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

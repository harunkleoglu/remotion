// Ev Genci Kerem · Bölüm 5 kapağı (1080×1920, tek kare) "Robot Değilim".
// Arkada mor ışıkla gülümseyen dev Ajan 3; önde başında ve omuzlarında çorapla kameraya düz bakan Kerem; üstte doğrulama kutusu.
// Önemli her şey ortadaki 1080×1350 (4:5) alanda kalır.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {AjanYuz, Kisi, TABAN, Takili} from './b5common';
import {H, Layer, W} from './props';
import {DEADPAN} from './Sahne2';
import {Room} from './Sahne4';

export const Kapak5: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: 'translateY(240px) scale(1.2)'}}><Layer blur={12}><Room f={20} glow={0.2} eve={1} clock={23.6} /></Layer></AbsoluteFill>
			<Layer><rect width={W} height={H} fill="#1a0f33" opacity={0.55} /></Layer>
			<AbsoluteFill style={{background: 'radial-gradient(60% 38% at 50% 58%, rgba(180,110,255,.75), rgba(0,0,0,0) 75%)', mixBlendMode: 'screen'}} />
			<Layer filter="drop-shadow(0 0 40px rgba(197,139,255,.9))"><AjanYuz x={540} y={1060} r={410} f={0} /></Layer>
			<Layer filter="drop-shadow(0 0 16px rgba(20,8,40,.8))"><Kisi c={KEREM_EV} pose={{...TABAN, head: {pitch: 1, roll: -2}}} expr={{...DEADPAN, eyeOpen: 0.72}} view={0} x={540} y={1130} s={2.9}><Takili n={3} /></Kisi></Layer>
			<Grade vignette={0.35} />
			<Img src={staticFile('ev-genci-1/logo.png')} style={{position: 'absolute', left: 540 - 120, top: 290, width: 240, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}} />
			<div style={{position: 'absolute', left: 60, top: 540, width: 960, transform: 'rotate(-2deg)', background: '#fff', borderRadius: 18, padding: '24px 44px 26px', boxSizing: 'border-box', fontFamily: SANS, fontWeight: 900, color: '#241b2b', boxShadow: '0 18px 34px rgba(0,0,0,.5)'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 30, fontSize: 80, lineHeight: 1.1, whiteSpace: 'nowrap'}}>
					<svg width={92} height={92} viewBox="0 0 92 92" style={{flex: 'none'}}><rect x={5} y={5} width={82} height={82} rx={13} fill="#fff" stroke="#241b2b" strokeWidth={8} /><path d="M25 25 L67 67 M67 25 L25 67" stroke="#d8382c" strokeWidth={13} strokeLinecap="round" /></svg>
					Ben robot değilim
				</div>
				<div style={{fontSize: 62, marginTop: 10, color: '#d2381f', textAlign: 'center'}}>Kanıtlayamadım.</div>
			</div>
			<div style={{position: 'absolute', left: 74, top: 494, transform: 'rotate(-2deg)', background: '#f2552c', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', padding: '8px 20px', borderRadius: 12, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>BÖLÜM 5</div>
			<AbsoluteFill style={{top: 1440, background: 'linear-gradient(180deg, rgba(10,10,16,0) 0%, rgba(10,10,16,0.85) 40%)'}} />
			<AbsoluteFill style={{top: 1530, height: 110, alignItems: 'center'}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 72, color: '#fff6e6', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>Robot Değilim</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

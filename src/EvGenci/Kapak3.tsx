// Ev Genci Kerem · Bölüm 3 kapağı (1080×1920, tek kare) "İlham Verici Düşüş".
// Çelişki tek bakışta: gönderide yerde yatıp gülümseyen Berk ve "Bu bana liderliği öğretti.";
// hemen altında, omzunda ıslak çorapla kameraya düz bakan Kerem.
// Önemli her şey ortadaki 1080×1350 (4:5) alanda kalır.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {AG, Balcony, Bulb, Person, SCROLL, Sock, SOCKS, VideoDusus} from './b3common';

const INK = '#241c2b';
const DEADPAN: Expression = {name: 'İfadesiz', eyeOpen: 0.66, look: [0, 0], brows: [1.5, 1.5, -0.6, 0.5], mouth: 'neutral'};
const POSE: Pose = {...SCROLL, head: {pitch: 1, yaw: 3, roll: -3}};

export const Kapak3: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: 'translateY(-60px) scale(1.12)'}}><Balcony f={20} socks={13} blur={9} /></AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(16,14,30,0.55) 0%, rgba(16,14,30,0.12) 45%, rgba(16,14,30,0) 70%, rgba(10,10,16,0.5) 100%)'}} />
			<Person c={KEREM_EV} pose={POSE} expr={DEADPAN} blink={0} shadow={false} x={540} y={1128} s={2.1}>
				<Sock c={SOCKS[13]} k={13} x={-47} y={126} s={0.62} rot={7} peg={false} />
			</Person>
			<div style={{position: 'absolute', left: 60, top: 580, width: 960, height: 540, transform: 'rotate(-3deg)', background: '#fff', borderRadius: 30, overflow: 'hidden', boxShadow: '0 24px 44px rgba(0,0,0,0.5)', fontFamily: SANS}}>
				<div style={{height: 160, background: AG, color: '#fff', padding: '17px 34px', boxSizing: 'border-box', fontWeight: 800, fontSize: 49, lineHeight: 1.26}}>
					Merdivenden düştüm.
					<br />
					Bu bana <span style={{color: '#ffd968'}}>liderliği</span> öğretti.
				</div>
				<div style={{position: 'relative', height: 380, overflow: 'hidden'}}>
					<div style={{position: 'absolute', left: -44, top: -838, width: 1080, height: 1920, transform: 'scale(0.97)', transformOrigin: '0 860px'}}><VideoDusus f={0} /></div>
					<div style={{position: 'absolute', right: 26, bottom: 22, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,0.96)', borderRadius: 40, padding: '10px 26px 10px 14px', fontWeight: 800, fontSize: 33, color: INK}}>
						<svg width={52} height={52}><Bulb x={26} y={26} s={0.86} /></svg>
						12.408 kişi ilham aldı
					</div>
				</div>
			</div>
			<Grade vignette={0.4} />
			<Img src={staticFile('ev-genci-1/logo.png')} style={{position: 'absolute', left: 540 - 155, top: 287, width: 310, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}} />
			<div style={{position: 'absolute', left: 74, top: 524, transform: 'rotate(-3deg)', background: '#f2552c', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', padding: '8px 20px', borderRadius: 12, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>BÖLÜM 3</div>
			<AbsoluteFill style={{top: 1440, background: 'linear-gradient(180deg, rgba(10,10,16,0) 0%, rgba(10,10,16,0.85) 40%)'}} />
			<AbsoluteFill style={{top: 1540, height: 110, alignItems: 'center'}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 72, color: '#fff6e6', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>İlham Verici Düşüş</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

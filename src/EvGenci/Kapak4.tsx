// Ev Genci Kerem · Bölüm 4 kapağı (1080×1920, tek kare) "Tanıdık Bir Abi".
// Arkada kollarını açmış, fazla geniş gülen Tayfun Abi (CEO, CTO, ÇAYCI) ve ekranları; önde kameraya düz bakan Kerem, sahte gülen Emre.
// Önemli her şey ortadaki 1080×1350 (4:5) alanda kalır.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {POSES} from '../Cast/poses';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {Person} from './b3common';
import {EMRE} from './b3cast';
import {MANIC, NERVOUS, Tayfun, TayfunOfis} from './b4common';
import {TYPE} from './B4Sahne4';
import {DEADPAN} from './Sahne2';

const WIDE = {h: [0.62, 0.02, 0.45], pole: [0.8, 1, -0.4], hand: 'open', dir: [0.6, -0.7, 0.4], flip: true} as (typeof TYPE)['r'];

export const Kapak4: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AbsoluteFill style={{transform: 'translateY(250px) scale(1.25)'}}><TayfunOfis f={20} blur={5} /></AbsoluteFill>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,16,24,.78) 0%, rgba(6,16,24,.6) 38%, rgba(6,16,24,0) 52%)'}} />
			<AbsoluteFill style={{filter: 'drop-shadow(0 0 20px rgba(95,226,232,.75))'}}>
				<Tayfun pose={{...TYPE, lean: 0, head: {roll: -5, pitch: -2}, r: WIDE, l: WIDE}} expr={MANIC} shadow={false} x={540} y={800} s={2.55} />
			</AbsoluteFill>
			<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: 4, roll: -3, pitch: 1}}} expr={DEADPAN} blink={0} shadow={false} x={225} y={1140} s={2.1} />
			<Person c={EMRE} pose={{...POSES.ayakta, shrug: 0.4, head: {yaw: -6, roll: 3}}} expr={NERVOUS} blink={0} shadow={false} x={855} y={1140} s={2.1} />
			<Grade vignette={0.35} />
			<Img src={staticFile('ev-genci-1/logo.png')} style={{position: 'absolute', left: 540 - 140, top: 290, width: 280, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}} />
			<div style={{position: 'absolute', left: 60, top: 566, width: 960, transform: 'rotate(-2deg)', background: '#f4f1e6', borderRadius: 14, padding: '20px 0 24px', textAlign: 'center', fontFamily: SANS, fontWeight: 900, color: '#1c2a30', boxShadow: '0 18px 34px rgba(0,0,0,.5)'}}>
				<div style={{fontSize: 56, lineHeight: 1.15}}>İş görüşmesine gittik.</div>
				<div style={{fontSize: 66, lineHeight: 1.15}}>Ekip: <span style={{color: '#7a3fd0'}}>3 yapay zekâ</span>, <span style={{color: '#d2481f'}}>1 çaycı</span></div>
			</div>
			<div style={{position: 'absolute', left: 74, top: 522, transform: 'rotate(-2deg)', background: '#f2552c', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', padding: '8px 20px', borderRadius: 12, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>BÖLÜM 4</div>
			<AbsoluteFill style={{top: 1440, background: 'linear-gradient(180deg, rgba(10,10,16,0) 0%, rgba(10,10,16,0.85) 40%)'}} />
			<AbsoluteFill style={{top: 1530, height: 110, alignItems: 'center'}}>
				<div style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 72, color: '#fff6e6', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>Tanıdık Bir Abi</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

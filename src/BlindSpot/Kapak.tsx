// Kapak: Mert tek gözünü kapatmış, Can'ın kafası yok. Yazı 3:4 kırpmanın içinde.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Kafa} from './Shots';

export const KorKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#3a2115'}}>
		<AbsoluteFill style={{transform: 'translateY(130px) scale(1.12)', transformOrigin: '540px 900px'}}><Kafa cover /></AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,12,4,0.92) 0%, rgba(30,12,4,0.8) 24%, rgba(0,0,0,0) 38%)'}} />
		<Txt top={270} a="TEK GÖZLE" b="KAFA YOK ET" size={132} />
	</AbsoluteFill>
);

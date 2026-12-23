// Kapak: marketteki karşılaşma. Yazı 3:4 kırpmanın içinde.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Txt} from '../Bread/Hooks';
import {Tanidik} from './Shots';

export const KasapKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#16261f'}}>
		<AbsoluteFill style={{transform: 'translateY(120px) scale(1.06)', transformOrigin: '540px 900px'}}><Tanidik cover /></AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,26,20,0.95) 0%, rgba(14,26,20,0.85) 24%, rgba(0,0,0,0) 36%)'}} />
		<Txt top={270} a="BU ADAM" b="KİMDİ YA?" size={148} />
	</AbsoluteFill>
);

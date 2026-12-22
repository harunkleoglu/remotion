// Kapak: dolabın içinden Mert gururlu, ekmeğin içindekiler hiç memnun değil. Yazı 3:4 kırpmanın içinde.
import React from 'react';
import {AbsoluteFill, Freeze} from 'remotion';
import {Layer} from '../EvGenci/props';
import {Txt} from './Hooks';
import {Starch} from './parts';
import {Dolap} from './Shots';

export const EkmekKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#a9c4d6'}}>
		<AbsoluteFill style={{transform: 'translateY(190px) scale(1.04)', transformOrigin: '540px 900px'}}>
			<Freeze frame={48}><Dolap /></Freeze>
			<Layer>
				<clipPath id="kp"><ellipse cx={540} cy={1136} rx={196} ry={54} /></clipPath>
				<ellipse cx={540} cy={1136} rx={196} ry={54} fill="#0a1c2e" stroke="#8fd0ff" strokeWidth={9} />
				<g clipPath="url(#kp)">{[-122, -41, 41, 122].map((d, i) => <Starch key={d} x={540 + d} y={1150} s={0.95} mood="sira" k={i} />)}</g>
			</Layer>
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,14,28,0.92) 0%, rgba(5,14,28,0.78) 22%, rgba(0,0,0,0) 34%)'}} />
		<Txt top={262} a="EKMEĞİ BURAYA" b="KOYMA!" size={122} />
	</AbsoluteFill>
);

// Yılbaşı özel kapağı: kancanın karesi; yazı 3:4 ve 4:5 kırpmanın içinde kalır.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam} from '../BlindSpot/Shots';
import {Txt} from '../Bread/Hooks';
import {Grade} from '../Kit/Look';
import {Kutu} from './Shots';

export const YilKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#14111f'}}>
		<Cam z={1.1} cx={600} dy={96}><Kutu cover /></Cam>
		<Grade vignette={0.3} />
		<Txt top={312} a="YİNE Mİ" b="YILBAŞI?" size={146} />
	</AbsoluteFill>
);

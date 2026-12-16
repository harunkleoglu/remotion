// Rekonstrüktif Bellek · kapak (9:16): kullanıcının görseli + başlık.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {SANS} from '../Kit/Look';

const stroke = '0 6px 0 rgba(60,20,10,0.55), 0 0 40px rgba(0,0,0,0.45)';

export const BellekKapak: React.FC = () => (
	<AbsoluteFill style={{background: '#000'}}>
		<Img src={staticFile('rekonstruktif-bellek/kapak-kaynak.jpg')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
		{/* üstte başlık için koyulaşma */}
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,12,8,0.72) 0%, rgba(40,12,8,0.35) 17%, rgba(0,0,0,0) 26%)'}} />
		<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(20,8,6,0.75) 0%, rgba(20,8,6,0.3) 12%, rgba(0,0,0,0) 20%)'}} />
		<AbsoluteFill style={{top: 70, height: 'auto', alignItems: 'center'}}>
			<div style={{fontFamily: SANS, fontWeight: 900, fontSize: 150, lineHeight: 0.92, color: '#fff', textAlign: 'center', letterSpacing: '-0.02em', textShadow: stroke}}>
				ÖYLE
				<br />
				<span style={{color: '#ffd23f'}}>OLMAMIŞTI!</span>
			</div>
		</AbsoluteFill>
		<AbsoluteFill style={{top: 'auto', bottom: 110, height: 'auto', alignItems: 'center'}}>
			<div style={{fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#1b1208', background: '#ffd23f', padding: '14px 34px', borderRadius: 18, transform: 'rotate(-2deg)', boxShadow: '0 10px 30px rgba(0,0,0,0.45)'}}>
				Aynı anı, iki farklı hikâye
			</div>
		</AbsoluteFill>
	</AbsoluteFill>
);

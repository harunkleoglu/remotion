import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Grade, SANS} from '../Kit/Look';
import {HAND, WARM} from './Hooks';
import {Kitchen} from './Shots';

// Kapak (1080×1920). Önemli içerik ortadaki güvenli alanda (y: 285–1635).
// Görsel: kelimenin yarısı hâlâ ışıklı, yarısı sönmüş ve dağılıyor; anlam ipliği kopmak üzere.
const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.8)', paintOrder: 'stroke fill'};

const SplitWord: React.FC = () => (
	<div style={{position: 'absolute', top: 720, width: '100%', display: 'flex', justifyContent: 'center', fontFamily: HAND, fontWeight: 700, fontSize: 190, transform: 'translateX(-36px)'}}>
		{'kaşık'.split('').map((ch, j) => {
			const k = Math.max(0, (j - 1.5) / 2.5); // 0: ışıklı … 1: sönük ve dağılmış
			const lit = 1 - Math.min(1, k * 1.6);
			const col = lit > 0.5 ? '#fff1d8' : '#7d746a';
			return (
				<span
					key={j}
					style={{
						display: 'inline-block',
						color: col,
						transform: `translate(${k * 40 * (j - 1.5)}px, ${(random(`th${j}`) - 0.3) * 80 * k}px) rotate(${(random(`tr${j}`) - 0.5) * 34 * k}deg)`,
						opacity: 1 - 0.2 * k,
						textShadow: lit > 0.5 ? `0 0 30px ${WARM}, 0 0 80px rgba(255,170,80,0.6)` : 'none',
					}}
				>
					{ch}
				</span>
			);
		})}
	</div>
);

export const KelimeThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: '#000'}}>
		{/* iplik en çok açıldığı anda (kopmadan hemen önce) */}
		<AbsoluteFill style={{transform: 'scale(1.18)', transformOrigin: '548px 700px'}}>
			<Kitchen t={11.55} word={<SplitWord />} />
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.1) 28%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.75) 100%)'}} />
		<AbsoluteFill style={{top: 290, alignItems: 'center'}}>
			<div style={{...outline, fontSize: 74, lineHeight: 1.05, textAlign: 'center'}}>
				BİR KELİMEYİ
				<br />
				ÇOK SÖYLEYİNCE
			</div>
			<div
				style={{
					marginTop: 14,
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 96,
					lineHeight: 1,
					color: '#1b1612',
					background: WARM,
					padding: '12px 30px 18px',
					borderRadius: 20,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 60px ${WARM}77, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				ANLAMI GİDER
			</div>
		</AbsoluteFill>
		<AbsoluteFill style={{top: 1470, alignItems: 'center'}}>
			<div style={{fontFamily: SANS, fontWeight: 600, fontSize: 44, letterSpacing: '0.22em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.9)'}}>ANLAMSAL DOYUM</div>
			<div style={{marginTop: 16, width: 140, height: 3, background: WARM}} />
		</AbsoluteFill>
		<Grade vignette={0.7} />
	</AbsoluteFill>
);

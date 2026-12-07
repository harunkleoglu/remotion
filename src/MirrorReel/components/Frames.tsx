import React from 'react';
import {AbsoluteFill} from 'remotion';

// Pirinç çerçeveli, kemerli banyo aynası. İçerik çocuk olarak verilir.
export const Mirror: React.FC<{
	width: number;
	height: number;
	children: React.ReactNode;
	glare?: number; // 0..1 yansıma çizgisinin konumu
	style?: React.CSSProperties;
}> = ({width, height, children, glare = 0.3, style}) => {
	const radius = `${width / 2}px ${width / 2}px 36px 36px`;
	return (
		<div
			style={{
				position: 'relative',
				width,
				height,
				borderRadius: radius,
				padding: 18,
				background: 'linear-gradient(135deg, #f5d79a 0%, #a77a35 30%, #f8e3b0 55%, #7a5320 80%, #d8b06a 100%)',
				boxShadow: '0 40px 120px rgba(0,0,0,0.65), 0 0 60px rgba(255,190,120,0.18)',
				...style,
			}}
		>
			<div
				style={{
					position: 'relative',
					width: '100%',
					height: '100%',
					borderRadius: `${width / 2 - 18}px ${width / 2 - 18}px 22px 22px`,
					overflow: 'hidden',
					background: 'radial-gradient(90% 70% at 50% 35%, #2a3f55 0%, #142131 60%, #0a121c 100%)',
					boxShadow: 'inset 0 0 60px rgba(0,0,0,0.8)',
				}}
			>
				{children}
				<AbsoluteFill
					style={{
						background: `linear-gradient(115deg, rgba(255,255,255,0) ${glare * 100 - 12}%, rgba(255,255,255,0.16) ${glare * 100}%, rgba(255,255,255,0) ${glare * 100 + 6}%, rgba(255,255,255,0.08) ${glare * 100 + 14}%, rgba(255,255,255,0) ${glare * 100 + 18}%)`,
						mixBlendMode: 'screen',
					}}
				/>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(190,230,255,0.07), rgba(0,0,0,0.15))'}} />
			</div>
		</div>
	);
};

// Akıllı telefon. İçerik ekranda gösterilir.
export const Phone: React.FC<{
	width: number;
	children: React.ReactNode;
	style?: React.CSSProperties;
	glare?: number;
}> = ({width, children, style, glare = 0.25}) => {
	const height = width * 2.06;
	return (
		<div
			style={{
				position: 'relative',
				width,
				height,
				borderRadius: width * 0.14,
				padding: width * 0.035,
				background: 'linear-gradient(145deg, #4a4f58 0%, #15171c 40%, #2c3038 100%)',
				boxShadow: '0 50px 120px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.12)',
				...style,
			}}
		>
			<div
				style={{
					position: 'relative',
					width: '100%',
					height: '100%',
					borderRadius: width * 0.11,
					overflow: 'hidden',
					background: '#000',
				}}
			>
				{children}
				<div
					style={{
						position: 'absolute',
						top: width * 0.03,
						left: '50%',
						width: width * 0.3,
						height: width * 0.075,
						transform: 'translateX(-50%)',
						borderRadius: 999,
						background: '#000',
					}}
				/>
				<AbsoluteFill
					style={{
						background: `linear-gradient(125deg, rgba(255,255,255,0) ${glare * 100 - 10}%, rgba(255,255,255,0.14) ${glare * 100}%, rgba(255,255,255,0) ${glare * 100 + 10}%)`,
					}}
				/>
			</div>
		</div>
	);
};

// Telefonun fotoğraf ekranı (üst bilgi çubuğu, alt galeri çubuğu).
export const PhotoScreen: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 40%, #31465c 0%, #121c28 70%, #0a0f16 100%)'}}>
		{children}
		<div
			style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				right: 0,
				height: '11%',
				background: 'rgba(0,0,0,0.55)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-around',
			}}
		>
			{[0, 1, 2, 3].map((i) => (
				<div key={i} style={{width: '9%', aspectRatio: '1', borderRadius: 6, background: 'rgba(255,255,255,0.55)'}} />
			))}
		</div>
	</AbsoluteFill>
);

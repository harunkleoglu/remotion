// Köpek referans sayfası: ayakta (gün ışığı), atılış (gün ışığı), baş yakın plan, ters ışık (gün batımı).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {resetIds} from '../Cast/paint';
import {SANS} from '../Kit/Look';
import {DOG_STAND, dogGallop, dogLeap, dogLowest, gallopBody, MastiffDog} from './Dog';

const Panel: React.FC<{x: number; y?: number; w: number; h?: number; label: string; bg: string; children: React.ReactNode}> = ({x, y = 80, w, h = 940, label, bg, children}) => (
	<g>
		<clipPath id={`clip${x}_${y}`}>
			<rect x={x} y={y} width={w} height={h} rx={18} />
		</clipPath>
		<g clipPath={`url(#clip${x}_${y})`}>
			<rect x={x} y={y} width={w} height={h} fill={bg} />
			{children}
		</g>
		<text x={x + 24} y={y + 44} fontFamily={SANS} fontSize={26} fontWeight={700} fill="#f1e9df" opacity={0.9}>
			{label}
		</text>
	</g>
);

export const DogSheet: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#1b1716'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<text x={40} y={56} fontFamily={SANS} fontSize={34} fontWeight={800} fill="#f1e9df">
					KÖPEK · Mert'in anısındaki canavar (mastif / Cane Corso tipi)
				</text>
				<defs>
					<linearGradient id="dayBg" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#8a9aa6" />
						<stop offset="1" stopColor="#c9c2b4" />
					</linearGradient>
					<linearGradient id="sunBg" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor="#3a2240" />
						<stop offset="0.6" stopColor="#d9643a" />
						<stop offset="1" stopColor="#ffb469" />
					</linearGradient>
				</defs>
				<Panel x={30} w={600} label="Ayakta · hırlama" bg="url(#dayBg)">
					<rect x={30} y={900} width={600} height={120} fill="#9b9384" />
					<g transform="translate(392 900) scale(0.88)">
						<MastiffDog p={DOG_STAND} f={8} />
					</g>
				</Panel>
				<Panel x={650} w={640} label="Atılış · ağız açık" bg="url(#dayBg)">
					<rect x={650} y={900} width={640} height={120} fill="#9b9384" />
					<g transform="translate(985 840) scale(0.68) rotate(-6)">
						<MastiffDog p={dogLeap(0.2)} f={20} />
					</g>
				</Panel>
				<Panel x={1310} w={580} h={520} label="Baş · yakın" bg="url(#dayBg)">
					<g transform="translate(2150 1190) scale(2.1)">
						<MastiffDog p={DOG_STAND} f={8} />
					</g>
				</Panel>
				<Panel x={1310} y={620} w={580} h={400} label="Ters ışık · gün batımı" bg="url(#sunBg)">
					<rect x={1310} y={960} width={580} height={60} fill="#2a1410" />
					<g transform="translate(1640 950) scale(0.5) rotate(-4)">
						<MastiffDog p={dogLeap(0.4)} f={30} light="back" />
					</g>
				</Panel>
			</svg>
		</AbsoluteFill>
	);
};

/** Dörtnal döngüsü: 8 faz, patiler yere oturtulmuş */
export const DogGallopSheet: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#c9c2b4'}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				{Array.from({length: 8}, (_, i) => {
					const ph = i / 8;
					const p = dogGallop(ph);
					const b = gallopBody(ph);
					const x = 260 + (i % 4) * 460;
					const gy = i < 4 ? 500 : 1020;
					return (
						<g key={i}>
							<rect x={x - 230} y={gy} width={460} height={4} fill="#6a6256" />
							<text x={x - 210} y={gy - 400} fontFamily={SANS} fontSize={24} fill="#3a342c">
								{ph.toFixed(3)}
							</text>
							<g transform={`translate(${x} ${gy + b.lift * 0.6}) scale(0.6) rotate(${b.pitch} 0 ${-dogLowest(p)}) translate(0 ${-dogLowest(p)})`}>
								<MastiffDog p={p} f={i * 4} />
							</g>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

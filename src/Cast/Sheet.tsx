// Karakter referans sayfaları (1920×1080): tam boy önden, 4 ifade, renk paleti, kişilik ve kullanım notları.
// Ayrıca kadro sayfası: dört karakter yan yana, boy karşılaştırması.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS} from '../Kit/Look';
import {ARDA, CAST, CharacterSpec, ECE, EXPRESSIONS, KEREM, NERMIN} from './characters';
import {Figure, Head, resetIds} from './Figure';

const INK = '#2a2430';
const PAPER = '#f5f0e7';
const SCALE = 1.2;
const GROUND = 1010;

const Grid: React.FC = () => (
	<g opacity={0.5}>
		{Array.from({length: 40}).map((_, i) => (
			<line key={`v${i}`} x1={i * 50} y1={0} x2={i * 50} y2={1080} stroke="#e6dfd2" strokeWidth={1} />
		))}
		{Array.from({length: 22}).map((_, i) => (
			<line key={`h${i}`} x1={0} y1={i * 50} x2={1920} y2={i * 50} stroke="#e6dfd2" strokeWidth={1} />
		))}
	</g>
);

const Swatch: React.FC<{x: number; y: number; color: string; label: string}> = ({x, y, color, label}) => (
	<g>
		<rect x={x} y={y} width={62} height={62} rx={12} fill={color} stroke="rgba(0,0,0,0.12)" />
		<text x={x + 31} y={y + 88} textAnchor="middle" fontFamily={SANS} fontSize={17} fontWeight={600} fill={INK} opacity={0.75}>
			{label}
		</text>
		<text x={x + 31} y={y + 108} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK} opacity={0.5}>
			{color.toUpperCase()}
		</text>
	</g>
);

export const CharacterSheet: React.FC<{c: CharacterSpec}> = ({c}) => {
	resetIds();
	const H = c.body.H;
	const top = GROUND - H * SCALE;
	const fx = 360;
	const col = c.colors;
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				{/* ölçek cetveli: baş birimi */}
				<g>
					{Array.from({length: Math.ceil(H / 100) + 1}).map((_, k) => {
						const y = top + Math.min(k * 100, H) * SCALE;
						return (
							<g key={k}>
								<line x1={70} y1={y} x2={k * 100 > H ? 70 : 96} y2={y} stroke={INK} strokeWidth={1.5} opacity={0.5} />
								{k * 100 <= H ? (
									<text x={60} y={y + 5} textAnchor="end" fontFamily={SANS} fontSize={14} fill={INK} opacity={0.5}>
										{k}
									</text>
								) : null}
							</g>
						);
					})}
					<line x1={70} y1={top} x2={70} y2={GROUND} stroke={INK} strokeWidth={1.5} opacity={0.5} />
					<text x={70} y={top - 16} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK} opacity={0.5}>
						BAŞ
					</text>
				</g>
				<ellipse cx={fx} cy={GROUND + 4} rx={c.body.shW * SCALE * 1.15} ry={14} fill="#000" opacity={0.08} />
				<line x1={120} y1={GROUND} x2={640} y2={GROUND} stroke={INK} strokeWidth={1.5} opacity={0.25} />
				<g transform={`translate(${fx} ${top}) scale(${SCALE})`}>
					<Figure c={c} e={EXPRESSIONS[0]} />
				</g>
				<text x={fx} y={GROUND + 46} textAnchor="middle" fontFamily={SANS} fontSize={18} fontWeight={600} letterSpacing="0.2em" fill={INK} opacity={0.55}>
					ÖNDEN · TAM BOY
				</text>
				{/* ifadeler */}
				{EXPRESSIONS.map((e, i) => {
					const cx = 860 + (i % 2) * 330;
					const cy = 120 + Math.floor(i / 2) * 470;
					const hs = 2.3;
					return (
						<g key={e.name}>
							<rect x={cx - 150} y={cy - 40} width={300} height={420} rx={26} fill="#fffdf8" stroke="#e4dccd" />
							<clipPath id={`clip${i}`}>
								<rect x={cx - 150} y={cy - 40} width={300} height={360} rx={26} />
							</clipPath>
							<g clipPath={`url(#clip${i})`}>
								<g transform={`translate(${cx} ${cy + 34}) scale(${hs})`}>
									{/* omuz başlangıcı (ifade karesinde) */}
									<path d={`M${-c.body.shW} ${c.body.sh + 40} Q${-c.body.shW} ${c.body.sh - 6} ${-c.body.neckW - 5} ${c.body.sh - 6} Q0 ${c.body.sh + 10} ${c.body.neckW + 5} ${c.body.sh - 6} Q${c.body.shW} ${c.body.sh - 6} ${c.body.shW} ${c.body.sh + 40} Z`} fill={col.top} />
									{c.inner ? <path d={`M${-c.body.neckW - 1} ${c.body.sh - 4} Q0 ${c.body.sh + 14} ${c.body.neckW + 1} ${c.body.sh - 4} L8 ${c.body.sh + 40} L-8 ${c.body.sh + 40} Z`} fill={c.inner} /> : null}
									<Head c={c} e={e} />
								</g>
							</g>
							<text x={cx} y={cy + 360} textAnchor="middle" fontFamily={SANS} fontSize={24} fontWeight={700} fill={INK}>
								{e.name}
							</text>
						</g>
					);
				})}
				{/* sağ sütun */}
				<g fontFamily={SANS} fill={INK}>
					<text x={1420} y={150} fontSize={c.name.length > 8 ? 70 : 88} fontWeight={800}>
						{c.name}
					</text>
					<foreignObject x={1420} y={168} width={480} height={70}>
						<div style={{fontFamily: SANS, fontSize: 24, fontWeight: 600, lineHeight: 1.3, color: INK, opacity: 0.6}}>
							{c.age} yaş · {c.role}
						</div>
					</foreignObject>
					<text x={1424} y={268} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KİŞİLİK
					</text>
					{c.about.map((t, i) => (
						<text key={i} x={1424} y={306 + i * 36} fontSize={25}>
							• {t}
						</text>
					))}
					<text x={1424} y={438} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KULLANIM
					</text>
					{c.use.map((t, i) => (
						<text key={i} x={1424} y={476 + i * 36} fontSize={25}>
							• {t}
						</text>
					))}
					<text x={1424} y={608} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						KIYAFET
					</text>
					<foreignObject x={1420} y={620} width={460} height={90}>
						<div style={{fontFamily: SANS, fontSize: 23, lineHeight: 1.35, color: INK}}>{c.outfit}</div>
					</foreignObject>
					<text x={1424} y={760} fontSize={18} fontWeight={700} letterSpacing="0.22em" opacity={0.5}>
						RENK PALETİ
					</text>
				</g>
				{(
					[
						[col.skin, 'Ten'],
						[col.hair, 'Saç'],
						[col.iris, 'Göz'],
						[col.top, 'Üst'],
						[col.bottom, 'Alt'],
						[col.shoe, 'Ayakkabı'],
					] as [string, string][]
				).map(([color, label], i) => (
					<Swatch key={label} x={1424 + (i % 3) * 150} y={782 + Math.floor(i / 3) * 140} color={color} label={label} />
				))}
				<text x={60} y={36} fontFamily={SANS} fontSize={16} fill={INK} opacity={0.45}>
					Nasıl Yani? · Karakter referansı v1 · yarı gerçekçi stil · ışık sol üstten · ölçü: 1 baş = 100 birim
				</text>
			</svg>
		</AbsoluteFill>
	);
};

export const SheetEce: React.FC = () => <CharacterSheet c={ECE} />;
export const SheetKerem: React.FC = () => <CharacterSheet c={KEREM} />;
export const SheetNermin: React.FC = () => <CharacterSheet c={NERMIN} />;
export const SheetArda: React.FC = () => <CharacterSheet c={ARDA} />;

export const CastLineup: React.FC = () => {
	resetIds();
	const sc = 1.08;
	const ground = 960;
	const xs = [330, 750, 1170, 1560];
	const exprs = [2, 0, 1, 3];
	return (
		<AbsoluteFill style={{background: PAPER}}>
			<svg width={1920} height={1080} viewBox="0 0 1920 1080">
				<Grid />
				<text x={960} y={96} textAnchor="middle" fontFamily={SANS} fontSize={58} fontWeight={800} fill={INK}>
					Nasıl Yani? · Karakter kadrosu
				</text>
				{[0, 200, 400, 600, 800].map((u) => (
					<g key={u}>
						<line x1={80} y1={ground - u * sc} x2={1860} y2={ground - u * sc} stroke={INK} strokeWidth={1} strokeDasharray="6 8" opacity={0.18} />
					</g>
				))}
				<line x1={80} y1={ground} x2={1860} y2={ground} stroke={INK} strokeWidth={1.5} opacity={0.3} />
				{CAST.map((c, i) => (
					<g key={c.id}>
						<ellipse cx={xs[i]} cy={ground + 4} rx={c.body.shW * sc * 1.1} ry={12} fill="#000" opacity={0.08} />
						<g transform={`translate(${xs[i]} ${ground - c.body.H * sc}) scale(${sc})`}>
							<Figure c={c} e={EXPRESSIONS[exprs[i]]} />
						</g>
						<text x={xs[i]} y={ground + 52} textAnchor="middle" fontFamily={SANS} fontSize={34} fontWeight={800} fill={INK}>
							{c.name}
						</text>
						<text x={xs[i]} y={ground + 84} textAnchor="middle" fontFamily={SANS} fontSize={20} fontWeight={600} fill={INK} opacity={0.55}>
							{c.age} yaş
						</text>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};

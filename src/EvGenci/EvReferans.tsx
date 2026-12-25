// Evin diğer köşeleri · mekân referansı. Bölümlerdeki aynı çizimler; karakter, bulanıklık ve altyazı yok.
// Kare sırası EV_REFERANS ile aynıdır (dosya adları da buradan gelir).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {resetIds} from '../Cast/paint';
import {SalonBos} from './B2Sahne4';
import {Koridor, Sandalye, Stove} from './B3Sahne4';
import {Masa} from './B4Sahne1';
import {Balcony} from './b3common';
import {H, Layer, W} from './props';
import {AnneDoor, TopDown} from './Sahne2';
import {Kitchen, TableFront, TopTable} from './Sahne3';
import {KapiOnu} from './Sahne4';

const MutfakSandalye: React.FC = () => (
	<>
		<AbsoluteFill style={{transform: 'translateX(150px) scale(1.3)'}}><Layer><Kitchen f={0} glow={false} /></Layer></AbsoluteFill>
		<Layer>
			<defs><linearGradient id="er-fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a88b68" /><stop offset="1" stopColor="#7a6146" /></linearGradient></defs>
			<rect x={-60} y={1500} width={W + 120} height={600} fill="url(#er-fl)" />
			{[1560, 1650, 1780].map((y) => <path key={y} d={`M-60 ${y} H${W + 60}`} stroke="#6a5139" strokeWidth={4} opacity={0.5} />)}
			<ellipse cx={600} cy={1690} rx={330} ry={40} fill="#000" opacity={0.28} />
			<Sandalye />
		</Layer>
	</>
);
/** Koridor geniş: portmanto, resim ve mutfak kapısı aynı karede */
const KoridorGenis: React.FC = () => {
	const z = 0.47;
	return (
		<AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 - 449 * z}px, ${960 - 570 * z}px) scale(${z})`}}>
			<Koridor f={0} />
		</AbsoluteFill>
	);
};

/** Hafif büyütülür: karşı binaların alt kenarı kadrajın dışında kalır */
const Balkon: React.FC<{tod?: number}> = ({tod = 0}) => (
	<AbsoluteFill style={{transform: 'scale(1.045)', transformOrigin: '50% 0'}}><Balcony f={0} tod={tod} /></AbsoluteFill>
);

export const EV_REFERANS: [string, React.ReactNode][] = [
	['mutfak-masa', <Layer key="0"><Kitchen f={0} glow={false} /><TableFront y={1430} items="baba" /></Layer>],
	['mutfak-masa-tepeden', <TopTable key="1" />],
	['mutfak-ocak', <Layer key="2"><Kitchen f={0} window="right" glow={false} /><Stove y={1390} f={0} x={330} on={false} /></Layer>],
	['mutfak-sandalye', <MutfakSandalye key="3" />],
	['salon-genis', <SalonBos key="4" aci="genis" />],
	['salon-berjer', <SalonBos key="5" aci="berjer" />],
	['koridor', <KoridorGenis key="6" />],
	['balkon-gunduz', <Balkon key="7" />],
	['balkon-aksam', <Balkon key="8" tod={1} />],
	['balkon-masa', <React.Fragment key="9"><Balkon /><Masa /></React.Fragment>],
	['kapi-onu', <KapiOnu key="10" />],
	['kerem-odasi-kapi', <AnneDoor key="11" start={0} empty />],
	['kerem-odasi-yatak', <AbsoluteFill key="12" style={{transform: 'scale(1.07)'}}><TopDown empty /></AbsoluteFill>],
];
export const EvReferans: React.FC = () => {
	resetIds();
	const k = useCurrentFrame();
	return <AbsoluteFill style={{background: '#000', overflow: 'hidden', width: W, height: H}}>{EV_REFERANS[k][1]}</AbsoluteFill>;
};

// Hayalet Titreşim: Kapı 2 ilk kare taslakları (3D). Render: npx remotion still HayaletKancaA … --gl=swangle
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HookLines} from '../Semantic/Hooks';
import {CameraRig, Ghost, Phone, PHONE, Room, TABLE, Thigh, useFontsReady, V3} from './World3D';

const PHONE_ON_TABLE: V3 = [0.45, TABLE.y + PHONE.d / 2, -0.12];

const Frame: React.FC<{cam: [V3, V3]; fov?: number; children?: React.ReactNode; text: React.ReactNode}> = ({cam, fov = 40, children, text}) => (
	<AbsoluteFill style={{background: '#05060a'}}>
		<ThreeCanvas width={1080} height={1920} shadows camera={{fov, near: 0.01, far: 20, position: cam[0]}} gl={{antialias: true}}>
			<CameraRig pos={cam[0]} look={cam[1]} fov={fov} />
			<Room />
			<Thigh />
			{children}
		</ThreeCanvas>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)'}} />
		{text}
	</AbsoluteFill>
);

// A (#3 ters köşe): masada ekranı karanlık telefon; arkada kumaşın altında parlayan hayalet
export const HookA: React.FC = () => (
	<Frame cam={[[0.78, 0.66, 0.2], [0.18, 0.6, -0.38]]} text={<HookLines lines={['TELEFON TİTREMEDİ.']} accent="TİTREYEN BEYNİNDİ." top={250} size={96} />}>
		<Phone position={PHONE_ON_TABLE} rotation={[0, 0.5, 0]} />
		<Ghost strength={1} rings={[[0.09, 0.7], [0.15, 0.4], [0.22, 0.18]]} />
	</Frame>
);

// B (#7 görsel sürpriz): yukarıdan cep; kumaşın altındaki silüet; telefon köşede masada
export const HookB: React.FC = () => (
	<Frame cam={[[0.4, 1.36, 0.2], [0.14, 0.66, -0.44]]} text={<HookLines lines={['CEBİN BOŞ.']} accent="AMA TİTREDİ." top={250} size={110} />}>
		<Phone position={PHONE_ON_TABLE} rotation={[0, 0.5, 0]} />
		<Ghost strength={1} rings={[[0.065, 0.8], [0.1, 0.45], [0.14, 0.2]]} />
	</Frame>
);

// C (#1 an): elde kilit ekranı, bildirim yok; arkada uyluk
export const HookC: React.FC = () => {
	const ready = useFontsReady();
	return (
		<Frame cam={[[0.12, 0.9, 0.5], [0.1, 0.82, 0.18]]} text={<HookLines pre="BZZT…" lines={['TİTREDİ.']} accent="BİLDİRİM YOK." top={230} size={104} />}>
			{ready ? <Phone position={[0.1, 0.8, 0.18]} rotation={[Math.PI / 2 - 0.25, 0.12, 0]} screen="lock" lock={{time: '23:47', date: 'Salı, 15 Aralık', note: 'Bildirim yok'}} /> : null}
			<Ghost strength={0.8} rings={[[0.09, 0.6], [0.15, 0.3]]} />
		</Frame>
	);
};

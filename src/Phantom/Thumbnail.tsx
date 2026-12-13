// Kapak (1080×1920): telefon masada karanlık, cep parlıyor; kişi cebine bakıyor.
// Önemli içerik ortadaki güvenli alanda (y: 285–1635). Render: --gl=swangle.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Grade, SANS} from '../Kit/Look';
import {Body} from './Body';
import {PHONE_TABLE, phoneState, poseAt, Q_TABLE} from './Film';
import {CameraRig, Ghost, GHOST, Phone, Room, Thigh, V3} from './World3D';

const outline: React.CSSProperties = {fontFamily: SANS, fontWeight: 800, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.9)', WebkitTextStroke: '10px rgba(0,0,0,0.8)', paintOrder: 'stroke fill'};
const CAM: V3 = [0.7, 1.2, 1.75];
const LOOK: V3 = [-0.02, 1.0, -0.45];

const Scene: React.FC = () => {
	const ph = phoneState(11.0);
	const pose = poseAt(11.0, ph);
	const rot = new THREE.Euler().setFromQuaternion(Q_TABLE);
	return (
		<>
			<CameraRig pos={CAM} look={LOOK} fov={40} />
			<Room bulb={false} />
			<Thigh />
			<Body {...pose} rw={[-0.4, 0.56, -0.37]} lw={[-0.3, 0.56, -0.86]} look={[0.06, 0.6, -0.48]} />
			<Ghost strength={1.25} rings={[[0.07, 0.85], [0.12, 0.55], [0.18, 0.3], [0.25, 0.14]]} />
			{/* kapak için yumuşak dolgu: yüz ve masa okunsun */}
			<pointLight position={[0.9, 1.3, 0.6]} color="#9fb0ff" intensity={0.5} distance={3} decay={2} />
			{/* cepteki hayaletin yüze vuran camgöbeği ışığı */}
			<pointLight position={[0.02, 0.75, -0.48]} color={GHOST} intensity={0.35} distance={1.2} decay={2} />
			<Phone position={PHONE_TABLE} rotation={[rot.x, rot.y, rot.z]} />
		</>
	);
};

export const PhantomThumbnail: React.FC = () => (
	<AbsoluteFill lang="tr" style={{background: '#05060a'}}>
		<ThreeCanvas width={1080} height={1920} shadows camera={{fov: 40, near: 0.01, far: 30, position: CAM}} gl={{antialias: true}} onCreated={({gl}) => {
				gl.toneMappingExposure = 1.7;
			}}>
			<Scene />
		</ThreeCanvas>
		<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.12) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.7) 100%)'}} />
		<AbsoluteFill style={{top: 300, alignItems: 'center'}}>
			<div style={{...outline, fontSize: 78, lineHeight: 1.05, textAlign: 'center'}}>
				TELEFON MASADA.
				<br />
				CEBİN TİTRİYOR?
			</div>
		</AbsoluteFill>
		<AbsoluteFill style={{top: 1480, alignItems: 'center'}}>
			<div
				style={{
					fontFamily: SANS,
					fontWeight: 800,
					fontSize: 92,
					lineHeight: 1,
					color: '#04161a',
					background: GHOST,
					padding: '12px 30px 18px',
					borderRadius: 20,
					transform: 'rotate(-2deg)',
					boxShadow: `0 0 70px ${GHOST}88, 0 20px 50px rgba(0,0,0,0.6)`,
				}}
			>
				TİTREYEN BEYNİN
			</div>
		</AbsoluteFill>
		<Grade vignette={0.65} />
	</AbsoluteFill>
);

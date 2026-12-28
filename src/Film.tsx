import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useDelayRender, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {dunyaYap} from './dunya/dunya';
import {Dokular, DOKULAR} from './dunya/yardimci';

const dokulariYukle = async (gl: THREE.WebGLRenderer) => {
	const l = new THREE.TextureLoader();
	const e = await Promise.all(DOKULAR.map(async (ad) => {
		const t = await l.loadAsync(staticFile(`textures/${ad}.jpg`));
		t.wrapS = t.wrapT = THREE.RepeatWrapping;
		t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
		if (!ad.endsWith('_n') && ad !== 'gurultu') t.colorSpace = THREE.SRGBColorSpace;
		return [ad, t] as const;
	}));
	return Object.fromEntries(e) as Dokular;
};

const Sahne: React.FC = () => {
	const {gl, invalidate} = useThree();
	const {width, height, fps} = useVideoConfig();
	const frame = useCurrentFrame();
	const {delayRender, continueRender, cancelRender} = useDelayRender();
	const [bekle] = useState(() => delayRender('Dokular ve sahne hazırlanıyor'));
	const [dunya, setDunya] = useState<ReturnType<typeof dunyaYap> | null>(null);
	const kare = useRef(frame);
	kare.current = frame;

	useEffect(() => {
		let iptal = false, d: ReturnType<typeof dunyaYap> | null = null;
		dokulariYukle(gl).then((T) => {
			if (iptal) return;
			d = dunyaYap(gl, T, width, height);
			setDunya(d);
		}).catch(cancelRender);
		return () => { iptal = true; d?.birak(); };
	}, [gl, width, height, cancelRender]);

	useLayoutEffect(() => {
		if (!dunya) return;
		invalidate();
		continueRender(bekle);
	}, [dunya, invalidate, continueRender, bekle]);

	// öncelik 1: çizimi R3F yerine kendi efekt zincirimiz yapar
	useFrame(() => dunya?.ciz(kare.current / fps), 1);
	return null;
};

/** [dosya, başlangıç sn, ses düzeyi, giriş sn, çıkış başlangıcı sn, çıkış bitişi sn] — görüntüdeki anlarla eşli */
const SESLER: [string, number, number, number, number, number][] = [
	['yagmur', 0, 0.75, 1.2, 21.6, 23],
	['taksi_gelis', 4, 0.85, 0.5, 10.5, 11],
	['kapi_ac', 11.05, 0.55, 0, 1.3, 1.5],
	['kapi_kapa', 15.56, 0.7, 0, 0.9, 1],
	['taksi_gidis', 17.3, 0.9, 0.2, 5, 5.7],
	['gerilim', 13, 0.6, 3, 8.6, 10],
];

const Sesler: React.FC = () => {
	const {fps} = useVideoConfig();
	return SESLER.map(([ad, bas, duzey, gir, c0, c1]) => (
		<Sequence key={ad} from={Math.round(bas * fps)} layout="none" name={ad}>
			<Audio
				src={staticFile(`ses/${ad}.mp3`)}
				volume={(f) => duzey * Math.min(gir ? interpolate(f / fps, [0, gir], [0, 1], {extrapolateRight: 'clamp'}) : 1, interpolate(f / fps, [c0, c1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}
			/>
		</Sequence>
	));
};

export const Film: React.FC = () => {
	const {width, height} = useVideoConfig();
	return (
		<AbsoluteFill style={{backgroundColor: 'black'}}>
			<ThreeCanvas width={width} height={height} dpr={1} gl={{antialias: false, powerPreference: 'high-performance'}}>
				<Sahne />
			</ThreeCanvas>
			<Sesler />
		</AbsoluteFill>
	);
};

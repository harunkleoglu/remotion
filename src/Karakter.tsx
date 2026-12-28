import {useFrame, useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useEffect, useRef, useState} from 'react';
import {useCurrentFrame, useDelayRender, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {dokulariYukle} from './Film';
import {yolcuYap} from './dunya/yolcu';

/** Karakter masası: Keller stüdyo ışığında, bir turda her yandan. Yalnızca modeli denetlemek için. */
const Masa: React.FC = () => {
	const {gl, invalidate} = useThree();
	const {width, height} = useVideoConfig();
	const kare = useCurrentFrame();
	const {delayRender, continueRender, cancelRender} = useDelayRender();
	const [bekle] = useState(() => delayRender('Karakter'));
	const ciz = useRef<((f: number) => void) | null>(null);
	useEffect(() => {
		dokulariYukle(gl).then((T) => {
			const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(24, width / height, 0.05, 30), y = yolcuYap(T), V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c);
			s.background = new THREE.Color(0x1a1c1f);
			s.add(y.kok, new THREE.HemisphereLight(0x8fa3b8, 0x3a2a20, 0.9));
			for (const [r, g, p] of [[0xffd2a0, 16, V(-1.3, 2.3, -1.7)], [0x88a8d0, 5, V(1.8, 1.7, -1.2)], [0xffffff, 14, V(0.8, 2.4, 1.8)]] as const) {
				const l = new THREE.SpotLight(r, g, 8, 0.6, 0.6, 2);
				l.position.copy(p); l.target.position.set(0, 1.55, 0); l.castShadow = true;
				l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0003; l.shadow.normalBias = 0.002; l.shadow.radius = 3; l.shadow.camera.near = 0.3;
				s.add(l, l.target);
			}
			gl.shadowMap.enabled = true;
			gl.shadowMap.type = THREE.PCFShadowMap;
			gl.toneMapping = THREE.ACESFilmicToneMapping;
			ciz.current = (f) => {
				const yakin = f < 120, q = (yakin ? f : f - 120) / 120, a = q * Math.PI * 2;
				const goz = f >= 240 ? [[0, -0.4, 0], [0.45, 0, 0], [0, 0, 1], [0, 0, 0]][(f - 240) % 4] : [0, 0, 0];
				y.guncelle({kalca: V(0, 0.965, 0), yon: 0, egik: 0.03, bas: 0, basYon: 0, ayak: [V(-0.095, 0.09, 0), V(0.095, 0.09, 0)], ayakYon: 0, topuk: [0, 0], el: [V(-0.27, 0.9, 0), V(0.27, 0.9, 0)], bavulEgik: 0, t: 0, goz: [goz[0], goz[1]], kirp: goz[2]});
				const yk = f >= 240, m = yk ? 1.665 : yakin ? 1.64 : 1.0, d = yk ? 0.75 : yakin ? 1.35 : 5, b = yk ? (f === 243 ? 0.6 : 0) : a;
				k.position.set(Math.sin(b) * d, m + 0.02, -Math.cos(b) * d);
				k.lookAt(0, m, 0);
				gl.render(s, k);
			};
			invalidate();
			continueRender(bekle);
		}).catch(cancelRender);
	}, [gl, invalidate, width, height, bekle, continueRender, cancelRender]);
	useFrame(() => ciz.current?.(kare), 1);
	return null;
};

export const Karakter: React.FC = () => {
	const {width, height} = useVideoConfig();
	return <ThreeCanvas width={width} height={height}><Masa /></ThreeCanvas>;
};

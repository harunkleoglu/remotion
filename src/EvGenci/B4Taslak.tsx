// Bölüm 4 görsel taslağı: 0 Tayfun tasarımı, 1–10 anahtar kareler (prompts/ev-genci-kerem-b4.md).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Expression, EXPRESSIONS} from '../Cast/characters';
import {KEREM_DIS, KEREM_EV} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Pose, POSES, REST, walkCycle} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {AG, Balcony, Person, PUZZLED, Tie} from './b3common';
import {EMRE} from './b3cast';
import {EMRE_SIK, KEREM_TAKIM} from './b4cast';
import {Alkis, DreamOffice, Ekran, Isik, IsHani, Koltuk, MANIC, NERVOUS, Sokak, Tayfun, TayfunOfis, YemekKarti} from './b4common';
import {H, Layer, Rays, W} from './props';

const TEA = (o: Partial<Pose> = {}): Pose => ({id: 't-cay', name: 'Elde çay', r: {h: [-0.2, 0.52, 0.6], pole: [1, 0.6, -0.2], hand: 'fist', prop: 'glass'}, l: REST, ...o});
const EXPLAIN: Pose = {id: 't-anlat', name: 'Ekibini tanıtır', lean: 5, head: {roll: -6, pitch: 3}, r: {h: [0.62, 0.02, 0.45], pole: [0.8, 1, -0.4], hand: 'open', dir: [0.6, -0.7, 0.4], flip: true}, l: {h: [0.5, 0.3, 0.5], pole: [0.4, 1, -0.5], hand: 'open', dir: [0.4, -0.7, 0.6], flip: true}};
const HUSH: Pose = {id: 't-sus', name: 'Elini kaldırır', r: {h: [0.42, -0.42, 0.1], pole: [1, 0.8, -0.3], hand: 'open', dir: [0.1, -1, 0.05]}, l: REST};
const CATCH: Pose = {id: 'k-avuc', name: 'Avuçlarını açar', head: {pitch: -5}, r: {h: [-0.12, 0.2, 0.62], pole: [0.7, 1, -0.3], hand: 'open', dir: [-0.75, -0.5, 0.4], palm: [0, -1, 0.35]}, l: {h: [-0.12, 0.2, 0.62], pole: [0.7, 1, -0.3], hand: 'open', dir: [-0.75, -0.5, 0.4], palm: [0, -1, 0.35]}};
const DREAM: Expression = {name: 'Mutlu', eyeOpen: 0.85, look: [0, 0], brows: [-2, -2, 1, 0], mouth: 'smile'};
const AWE: Expression = {name: 'Gözleri dolar', eyeOpen: 1.3, look: [0, -2], brows: [-6, -6, 1, -3], mouth: 'smile'};
const FLAT: Expression = {name: 'Düz', eyeOpen: 0.72, look: [1.5, 0], brows: [1, 1, 0, 0], mouth: 'neutral'};

const Tasarim: React.FC = () => (
	<AbsoluteFill style={{background: '#e9e4da'}}>
		<Layer><g fontFamily={SANS} fill="#2a2a30"><text x={70} y={130} fontSize={74} fontWeight={900}>Tayfun Abi</text><text x={70} y={182} fontSize={34} fontWeight={600} opacity={0.65}>Tayfun Global · kurucu, müdür ve tek çalışan</text><rect y={1330} width={W} height={590} fill="#d9d2c4" /></g></Layer>
		<Tayfun pose={{...POSES.ayakta}} expr={{...EXPRESSIONS[0], eyeOpen: 1.1}} x={270} y={330} s={1.3} />
		<Tayfun pose={EXPLAIN} expr={MANIC} view={-14} x={770} y={330} s={1.3} />
		<div style={{position: 'absolute', left: 0, top: 1400, width: W, height: 520, overflow: 'hidden', background: '#24343c'}}>
			<div style={{position: 'absolute', top: -1400, left: 0, width: W, height: H}}>
				<Tayfun card={false} pose={{...POSES.ayakta, head: {roll: -5}}} expr={MANIC} x={190} y={1510} s={2.5} />
				<Tayfun card={false} pose={{...POSES.ayakta, head: {pitch: 4}}} expr={{...EXPRESSIONS[0], eyeOpen: 1.5, brows: [-2, -2, 0, 0]}} x={540} y={1510} s={2.5} />
				<Tayfun card={false} pose={{...POSES.ayakta, head: {pitch: 12, roll: 5}}} expr={{...EXPRESSIONS[0], eyeOpen: 0.62, look: [0, 1.6], brows: [0, 0, 0, -4]}} x={890} y={1510} s={2.5} />
			</div>
		</div>
	</AbsoluteFill>
);

const Balkon: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<Balcony f={f} blur={3} />
		<Person c={KEREM_EV} pose={TEA({head: {yaw: 24, pitch: 6}})} expr={{...PUZZLED, look: [2, 1.4]}} view={16} shadow={false} x={262} y={660} s={2.2} />
		<Person c={EMRE} pose={{...TEA({head: {yaw: -12, pitch: 12}}), r: REST, l: TEA().r}} expr={{...EXPRESSIONS[1], look: [0, 2]}} view={-16} shadow={false} x={820} y={670} s={2.2} />
		<Layer>
			<rect x={250} y={1500} width={580} height={34} rx={10} fill="#efe9dc" /><rect x={250} y={1530} width={580} height={12} fill="#b9ae98" /><path d="M330 1540 L300 1920 M750 1540 L780 1920" stroke="#d8d0be" strokeWidth={22} />
			<g transform="translate(540 1500)"><path d="M-76 -70 H76 L60 0 H-60 Z" fill="#e8f1f4" stroke="#b8c9cf" strokeWidth={4} />{[[-44, -72, 10], [-8, -84, -8], [32, -74, 14], [-22, -108, 5], [14, -112, -12]].map(([x, y, r], i) => <rect key={i} x={x - 18} y={y - 16} width={36} height={34} rx={4} fill="#fff" stroke="#d5d9da" strokeWidth={3} transform={`rotate(${r} ${x} ${y})`} />)}</g>
		</Layer>
	</AbsoluteFill>
);

const Calisan: React.FC<{x: number; y: number; k: number; f: number}> = ({x, y, k, f}) => (
	<Person c={k % 2 ? {...EMRE_SIK, glasses: undefined, colors: {...EMRE_SIK.colors, top: '#b8d3e2', topSh: '#8fb0c4'}} : {...KEREM_TAKIM, stubble: 0, colors: {...KEREM_TAKIM.colors, hair: '#7a5236', hairSh: '#533420', hairHi: '#a87850', top: '#e6c9a0', topSh: '#c09f72'}}}
		pose={{id: 'alkis', name: 'Alkışlar', r: {h: [-0.32 - 0.05 * Math.sin(f), 0.3, 0.58], pole: [1, 0.8, -0.2], hand: 'open', dir: [-0.35, -0.9, 0.2]}, l: {h: [-0.32 - 0.05 * Math.sin(f), 0.3, 0.58], pole: [1, 0.8, -0.2], hand: 'open', dir: [-0.35, -0.9, 0.2]}}}
		expr={DREAM} view={x < 540 ? -38 : 38} x={x} y={y} s={1.02} blur={2.5} />
);
const HayalYuruyus: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<DreamOffice f={f} />
		{[[110, 640], [250, 600], [970, 640], [830, 600]].map(([x, y], i) => <Calisan key={i} x={x} y={y} k={i} f={f} />)}
		<Person c={KEREM_TAKIM} pose={{...walkCycle(0.02), view: 0}} expr={DREAM} view={-6} x={360} y={560} s={1.62}><Tie c="#b8402f" sh="#7f2a1f" /></Person>
		<Person c={EMRE_SIK} pose={{...walkCycle(0.52), view: 0}} expr={DREAM} view={6} x={725} y={570} s={1.62}><Tie c="#3f7f8c" sh="#2a5762" /></Person>
		<Alkis f={f + 40} />
		<Isik c="#ffdf9e" a={0.4} at="50% 10%" />
	</AbsoluteFill>
);
const HayalKart: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<DreamOffice f={f} blur={9} />
		<Layer><Rays x={540} y={500} f={f} n={14} len={1100} color="#ffe08a" opacity={0.42} /></Layer>
		<Person c={KEREM_TAKIM} pose={CATCH} expr={AWE} view={0} shadow={false} x={540} y={840} s={2.7}><Tie c="#b8402f" sh="#7f2a1f" /></Person>
		<Layer><YemekKarti x={540} y={510} rot={-7} s={1.25} /></Layer>
		<Isik c="#ffe9a8" a={0.22} at="50% 20%" />
	</AbsoluteFill>
);

const Kapi: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<IsHani f={f} />
		<Person c={KEREM_DIS} pose={{...POSES.ayakta, head: {yaw: -20, pitch: -6}}} view={168} x={235} y={860} s={1.75} />
		<Person c={EMRE} pose={{id: 'e-cam', name: 'Camı gösterir', head: {yaw: -10, pitch: -2}, r: REST, l: {h: [0.3, -0.8, 0.1], pole: [1, 0.5, -0.2], hand: 'point', dir: [0.1, -1, 0]}}} expr={{...EXPRESSIONS[1], look: [-1.5, 0]}} view={4} x={745} y={870} s={1.7} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(10,20,14,0) 50%, rgba(8,14,10,.45))'}} />
	</AbsoluteFill>
);

const OfisGenis: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<TayfunOfis f={f} />
		<AbsoluteFill style={{filter: 'brightness(.72)', clipPath: 'inset(0 0 600px 0)'}}><Tayfun pose={HUSH} view={180} shadow={false} x={540} y={830} s={1.45} /></AbsoluteFill>
		<Koltuk x={540} y={1100} s={1.12} />
		<AbsoluteFill style={{filter: 'blur(3px) brightness(.42) saturate(.8)'}}>
			<Person c={KEREM_DIS} pose={POSES.ayakta} view={172} shadow={false} x={150} y={1010} s={2.5} />
			<Person c={EMRE} pose={POSES.ayakta} view={188} shadow={false} x={945} y={1030} s={2.5} />
		</AbsoluteFill>
		<Isik c="#58d8e0" a={0.28} at="50% 40%" />
	</AbsoluteFill>
);
const OfisTayfun: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{transform: 'scale(1.5) translateY(110px)'}}><TayfunOfis f={f} blur={5} /></AbsoluteFill>
		<AbsoluteFill style={{filter: 'drop-shadow(0 0 18px rgba(95,226,232,.65)) brightness(.95)'}}><Tayfun pose={EXPLAIN} expr={MANIC} view={0} shadow={false} x={540} y={650} s={3.1} /></AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(70,214,196,.3), transparent 38%, transparent 62%, rgba(197,139,255,.32))'}} />
	</AbsoluteFill>
);
const OfisIkili: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<AbsoluteFill style={{filter: 'brightness(.5)'}}><IsHani f={f} blur={9} open={0.5} /></AbsoluteFill>
		<AbsoluteFill style={{filter: 'brightness(.93)'}}>
			<Person c={EMRE} pose={{...POSES.ayakta, shrug: 0.5, head: {roll: 5}}} expr={NERVOUS} view={8} shadow={false} x={735} y={660} s={2.9} />
			<Person c={KEREM_DIS} pose={{...POSES.ayakta, shrug: 0.5, head: {roll: -4}}} expr={{...NERVOUS, brows: [-3, -7, 0.4, -3]}} view={-8} shadow={false} x={350} y={630} s={2.9} />
		</AbsoluteFill>
		<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(70,214,196,.55), rgba(120,170,190,.35) 50%, rgba(197,139,255,.6))', mixBlendMode: 'soft-light'}} />
	</AbsoluteFill>
);
const Ekranlar: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #1f4652, #070c10)'}}>
		<Layer><Ekran i={0} x={190} y={210} w={700} f={f} /><Ekran i={1} x={190} y={735} w={700} f={f} /><Ekran i={2} x={190} y={1260} w={700} f={f} /></Layer>
	</AbsoluteFill>
);
const Yuruyus: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<Sokak f={f} />
		<Person c={KEREM_DIS} pose={{...walkCycle(0.05), head: {yaw: 26}}} expr={FLAT} view={-6} x={350} y={640} s={1.65} />
		<Person c={EMRE} pose={{...walkCycle(0.55), head: {yaw: -6, pitch: -3}}} expr={EXPRESSIONS[1]} view={6} x={740} y={655} s={1.65} />
		<AbsoluteFill style={{background: 'linear-gradient(rgba(60,50,110,.12), rgba(50,30,80,.28))'}} />
	</AbsoluteFill>
);
const Bildirim: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill>
		<Sokak f={f} blur={14} />
		<Layer><g transform="translate(540 960) rotate(-4)" fontFamily={SANS}>
			<rect x={-330} y={-640} width={660} height={1280} rx={76} fill="#111318" /><rect x={-306} y={-616} width={612} height={1232} rx={56} fill="#2a2140" />
			<text y={-390} textAnchor="middle" fontSize={150} fontWeight={300} fill="#fff">18.47</text>
			<rect x={-274} y={-250} width={548} height={270} rx={36} fill="#fff" />
			<rect x={-242} y={-220} width={104} height={48} rx={24} fill={AG} /><text x={-190} y={-187} textAnchor="middle" fontSize={27} fontWeight={800} fill="#fff">iş·ağ</text><text x={242} y={-187} textAnchor="end" fontSize={25} fill="#7a7385">şimdi</text>
			<circle cx={-190} cy={-88} r={52} fill="#efe2ff" stroke="#c58bff" strokeWidth={7} />{[-208, -172].map((x) => <ellipse key={x} cx={x} cy={-94} rx={8} ry={12} fill="#3c2358" />)}<path d="M-208 -68 Q-190 -54 -172 -68" stroke="#3c2358" strokeWidth={6} fill="none" strokeLinecap="round" />
			<text x={-112} y={-104} fontSize={42} fontWeight={900} fill="#241b2b">Ajan 3</text><text x={-112} y={-60} fontSize={32} fontWeight={600} fill="#241b2b">sizi takip etmeye</text><text x={-112} y={-20} fontSize={32} fontWeight={600} fill="#241b2b">başladı.</text>
		</g></Layer>
	</AbsoluteFill>
);

export const B4Taslak: React.FC = () => {
	resetIds();
	const i = useCurrentFrame();
	const C = [Tasarim, Balkon, HayalYuruyus, HayalKart, Kapi, OfisGenis, OfisTayfun, OfisIkili, Ekranlar, Yuruyus, Bildirim][i] as React.FC<{f: number}>;
	return <C f={12} />;
};

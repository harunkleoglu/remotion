// Ev Gencinin Günlüğü · Bölüm 1 kapağı (1080×1920, tek kare).
// Hayal / Gerçek ikiliği: solda cübbeli, sevinçli Kerem (sıcak gün batımı), sağda poşetli, ifadesiz Kerem (soğuk oda).
// Önemli her şey ortadaki 1080×1350 (4:5) alanda kalır: Instagram profil ızgarası kırpsa da okunur.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_CUBBE, KEREM_DIS} from '../Cast/evgenci';
import {resetIds} from '../Cast/paint';
import {Grade, SANS, SERIF} from '../Kit/Look';
import {Actor, Bokeh, Confetti, H, Layer, Rays, W} from './props';
import {ARMS_OPEN, Campus, GOLD, LAUGH} from './Sahne1';
import {BAGS} from './Sahne4';

const F = 40; // konfeti/bokeh için sabit "an"
const SPLIT = 'polygon(0 0, 600px 0, 480px 1920px, 0 1920px)';
const SPLIT_R = 'polygon(600px 0, 1080px 0, 1080px 1920px, 480px 1920px)';
const DEADPAN: Expression = {name: 'İfadesiz', eyeOpen: 0.6, look: [0, 0], brows: [1.4, 1.4, -0.6, 0.6], mouth: 'neutral'};

const Tag: React.FC<{x: number; y: number; text: string; bg: string; fg: string; rot: number}> = ({x, y, text, bg, fg, rot}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) rotate(${rot}deg)`, background: bg, color: fg, fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: '0.14em', padding: '10px 26px', borderRadius: 14, boxShadow: '0 8px 18px rgba(0,0,0,0.35)'}}>
		{text}
	</div>
);

export const Kapak1: React.FC = () => {
	resetIds();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{/* HAYAL: gün batımı, kampüs, konfeti */}
			<AbsoluteFill style={{clipPath: SPLIT}}>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #3b2350 0%, #c4506a 45%, #ffb25e 75%, #ffd88f 100%)'}} />
				<Layer>
					<Rays x={260} y={1500} f={F} opacity={0.18} />
					<Campus y={1720} f={F} />
					<Bokeh n={14} seed="k1" f={F} colors={['#ffd9a0', '#fff3dd', '#ffb46a']} y0={600} y1={1500} r0={16} r1={44} opacity={0.5} />
				</Layer>
				<Actor c={KEREM_CUBBE} pose={ARMS_OPEN} expr={LAUGH} talk={0.4} x={300} y={690} s={2.0} rim="rgba(255,196,120,0.6)" />
				<Layer>
					<Confetti n={36} seed="kc" f={F} colors={GOLD} fall={1.4} size={1.4} />
				</Layer>
			</AbsoluteFill>
			{/* GERÇEK: soğuk oda, apartman kapısı ışığı */}
			<AbsoluteFill style={{clipPath: SPLIT_R}}>
				<AbsoluteFill style={{background: 'linear-gradient(180deg, #2a3546 0%, #46566c 55%, #2b323d 100%)'}} />
				<Layer>
					<rect x={640} y={520} width={380} height={1100} fill="#5c4a3c" opacity={0.55} />
					<rect x={670} y={560} width={320} height={1060} fill="#4b3c31" opacity={0.55} />
					<circle cx={830} cy={380} r={260} fill="#ffd98a" opacity={0.1} />
				</Layer>
				<Actor c={KEREM_DIS} pose={BAGS} expr={DEADPAN} blink={0} x={790} y={690} s={2.0} rim="rgba(160,190,230,0.35)" />
			</AbsoluteFill>
			{/* ayırıcı çizgi */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<line x1={600} y1={0} x2={480} y2={H} stroke="#fff6e6" strokeWidth={10} />
			</svg>
			<Grade vignette={0.55} />
			{/* logo + etiketler + bölüm adı (4:5 güvenli alan içinde) */}
			<Img src={staticFile('ev-genci-1/logo.png')} style={{position: 'absolute', left: 540 - 220, top: 290, width: 440, filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.45))'}} />
			<Tag x={240} y={1110} text="HAYAL" bg="#ffd27a" fg="#3b2350" rot={-6} />
			<Tag x={850} y={1110} text="GERÇEK" bg="#e8eef6" fg="#2a3546" rot={5} />
			<div style={{position: 'absolute', left: 690, top: 640, transform: 'rotate(6deg)', background: '#f2552c', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: '0.16em', padding: '8px 20px', borderRadius: 12, boxShadow: '0 6px 14px rgba(0,0,0,0.4)'}}>BÖLÜM 1</div>
			<AbsoluteFill style={{top: 1560, background: 'linear-gradient(180deg, rgba(10,10,16,0) 0%, rgba(10,10,16,0.88) 40%)'}} />
			<AbsoluteFill style={{top: 1680, height: 200, alignItems: 'center'}}>
				<div style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 700, fontSize: 62, color: '#fff6e6', textShadow: '0 4px 14px rgba(0,0,0,0.7)'}}>Ben Böyle Hayal Etmemiştim</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

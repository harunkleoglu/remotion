// Bölüm 2 ortak çekimleri: Kerem'in odasında yakın yüz planı ve iş·ara ekran çerçevesi.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Expression} from '../Cast/characters';
import {KEREM_EV} from '../Cast/evgenci';
import {Pose} from '../Cast/poses';
import {SANS} from '../Kit/Look';
import {Actor, H, Layer, W} from './props';
import {Room, TYPE_FRONT} from './Sahne4';

export const HANDS_LOW: Pose['r'] = {h: [-0.05, 0.78, 0.3], pole: [1, 0.5, -0.2], hand: 'relaxed'};

/**
 * Kerem yakın (masada, ekran ışığı yüzünde).
 * eve: 0 gündüz, 1 gece · view: kameraya göre dönüş (0 = kameraya) · toCam: kameraya dönüş imzası (arka plan bulanıklaşır, kenarlar kararır)
 * desat: renk çekilmesi (donmuş kare) · glow: ekranın yüze vuran ışığı
 */
export const Face: React.FC<{
	f: number;
	expr: Expression;
	talk?: number;
	eve?: number;
	view?: number;
	push?: number;
	toCam?: number;
	desat?: number;
	blink?: number;
	glow?: number;
	pose?: Pose;
	/** odadaki monitör ışığı (laptop kapanınca 0) */
	roomGlow?: number;
	children?: React.ReactNode;
}> = ({f, expr, talk = 0, eve = 1, view = 0, push = 1, toCam = 0, desat = 0, blink = 0, glow = 0.26, pose, roomGlow = 0.4, children}) => (
	<AbsoluteFill style={{background: '#000'}}>
		<AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px', filter: desat > 0 ? `saturate(${1 - 0.85 * desat}) contrast(${1 + 0.1 * desat})` : undefined}}>
			<Layer blur={12 + toCam * 10}>
				<Room f={f} glow={roomGlow} eve={eve} />
				{eve > 0 ? <circle cx={140} cy={900} r={340} fill="#ffcf7a" opacity={0.14 * eve} /> : null}
			</Layer>
			<Actor
				c={KEREM_EV}
				pose={pose ?? {...TYPE_FRONT(0, view), head: {pitch: 4}, r: HANDS_LOW, l: HANDS_LOW}}
				expr={expr}
				talk={talk}
				blink={blink}
				x={540}
				y={520}
				s={3.6}
				rim={eve > 0.5 ? 'rgba(150,195,255,0.55)' : 'rgba(200,220,255,0.45)'}
			/>
			<AbsoluteFill style={{background: `radial-gradient(55% 38% at 50% 42%, rgba(140,190,255,${glow}), rgba(0,0,0,0) 72%)`, mixBlendMode: 'screen'}} />
			{children}
			<AbsoluteFill style={{background: 'radial-gradient(60% 42% at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.88) 100%)', opacity: 0.25 + 0.4 * toCam}} />
		</AbsoluteFill>
	</AbsoluteFill>
);

/** iş·ara ekranı: koyu çerçeve, üst çubuk. İçerik 40–1040 × 380–1600 alanına çizilir; tamamı güvenli alana sığsın diye 0,82 ölçekli. */
export const Screen: React.FC<{z?: number; origin?: string; title?: string; right?: string; children: React.ReactNode; bg?: string}> = ({z = 1, origin = '540px 960px', title = 'iş·ara', right = '', children, bg = '#e9eff8'}) => (
	<AbsoluteFill style={{background: '#0d1117'}}>
		<AbsoluteFill style={{transform: `scale(${z * 0.82})`, transformOrigin: origin}}>
			<svg width={W} height={H}>
				<defs>
					<clipPath id="b2-scr">
						<rect x={40} y={300} width={1000} height={1300} rx={24} />
					</clipPath>
				</defs>
				<rect x={40} y={300} width={1000} height={1300} rx={24} fill={bg} />
				<g clipPath="url(#b2-scr)">{children}</g>
				<rect x={40} y={300} width={1000} height={80} rx={24} fill="#3d6fb6" />
				<rect x={40} y={350} width={1000} height={30} fill="#3d6fb6" />
				<text x={80} y={352} fontFamily={SANS} fontSize={30} fontWeight={700} fill="#ffffff">
					{title}
				</text>
				<text x={1000} y={352} textAnchor="end" fontFamily={SANS} fontSize={24} fill="#dbe7fa">
					{right}
				</text>
			</svg>
		</AbsoluteFill>
	</AbsoluteFill>
);

/** Ekran tarama çizgileri + yatay titreme: geri sarma efekti (k: 0…1 şiddet) */
export const Rewind: React.FC<{f: number; k: number}> = ({f, k}) =>
	k <= 0 ? null : (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.35 * k, mixBlendMode: 'overlay'}}>
				{Array.from({length: 48}, (_, i) => (
					<rect key={i} x={0} y={((i * 40 + f * 37) % H) | 0} width={W} height={6 + (i % 3) * 3} fill={i % 2 ? '#ffffff' : '#000000'} />
				))}
			</svg>
			<div style={{position: 'absolute', left: 80, top: 330, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#ffffff', opacity: k, textShadow: '0 0 12px rgba(0,0,0,0.8)'}}>◀◀</div>
		</AbsoluteFill>
	);

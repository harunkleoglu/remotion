import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/700-italic.css';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FilmLook, Flash} from './components/Atmosphere';
import {Captions} from './components/Text';
import {SCENES, SceneKey, sec} from './constants';
import {Brain, PART_B, PART_C} from './scenes/Brain';
import {ANNOTATION_TIMES, Compare} from './scenes/Compare';
import {DIAGRAM_AT, DIAGRAM_SWAP, FLIP_END, FLIP_START, Flip} from './scenes/Flip';
import {Hook, SHUTTER_AT} from './scenes/Hook';
import {Outro} from './scenes/Outro';
import {PREP_CUTS, Prep} from './scenes/Prep';

const TRANSITION = 10; // kare: bir sonraki sahne üstte belirir

const start = (k: SceneKey) => sec(SCENES[k].from);
const length = (k: SceneKey) => sec(SCENES[k].to) - sec(SCENES[k].from);

// Sahne girişi: zoom-blur ile dinamik geçiş.
const SceneIn: React.FC<{children: React.ReactNode; first?: boolean}> = ({children, first}) => {
	const frame = useCurrentFrame();
	if (first) return <>{children}</>;
	const p = interpolate(frame, [0, TRANSITION], [0, 1], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill
			style={{
				opacity: p,
				transform: `scale(${1.18 - p * 0.18})`,
				filter: p < 1 ? `blur(${(1 - p) * 24}px)` : undefined,
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

const SCENE_COMPONENTS: Record<SceneKey, React.FC> = {
	hook: Hook,
	prep: Prep,
	compare: Compare,
	flip: Flip,
	brain: Brain,
	outro: Outro,
};

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.5}) => (
	<Sequence from={at} layout="none">
		<Audio src={staticFile(`sfx/${src}`)} volume={volume} />
	</Sequence>
);

export const MirrorReel: React.FC = () => {
	const keys = Object.keys(SCENES) as SceneKey[];
	return (
		<AbsoluteFill style={{background: '#000'}} lang="tr">
			{keys.map((k, i) => {
				const C = SCENE_COMPONENTS[k];
				return (
					<Sequence key={k} from={start(k)} durationInFrames={length(k) + (i < keys.length - 1 ? TRANSITION : 0)} name={k}>
						<SceneIn first={i === 0}>
							<C />
						</SceneIn>
					</Sequence>
				);
			})}

			{/* sahne geçişlerinde kısa parlama */}
			{keys.slice(1).map((k) => (
				<Flash key={k} at={start(k) - 2} duration={12} strength={0.35} color="#ffe2bf" />
			))}

			<FilmLook />
			<Captions />

			{/* SES */}
			<Audio src={staticFile('voiceover.mp3')} volume={1} />
			<Audio src={staticFile('sfx/drone.mp3')} volume={0.22} />

			{/* 1 · Açılış */}
			<Sfx at={SHUTTER_AT} src="shutter.wav" volume={0.7} />
			<Sfx at={SHUTTER_AT + 18} src="glitch.wav" volume={0.35} />
			<Sfx at={SHUTTER_AT + 22} src="boom.wav" volume={0.5} />
			{/* 2 · Hazırlanma: kesmelerde whoosh */}
			{[0, ...PREP_CUTS].map((c) => (
				<Sfx key={c} at={start('prep') + c - 8} src="whoosh.wav" volume={0.35} />
			))}
			{/* 3 · Karşılaştırma */}
			<Sfx at={start('compare') - 8} src="whoosh.wav" volume={0.4} />
			{ANNOTATION_TIMES.map((t) => (
				<Sfx key={t} at={start('compare') + t} src="pop.wav" volume={0.45} />
			))}
			{/* 4 · Yön farkı */}
			<Sfx at={start('flip') - 8} src="whoosh.wav" volume={0.4} />
			<Sfx at={start('flip') + FLIP_START - 60} src="riser.wav" volume={0.22} />
			<Sfx at={start('flip') + FLIP_START} src="whoosh.wav" volume={0.45} />
			<Sfx at={start('flip') + FLIP_END} src="boom.wav" volume={0.55} />
			<Sfx at={start('flip') + DIAGRAM_AT - 8} src="whoosh.wav" volume={0.3} />
			<Sfx at={start('flip') + DIAGRAM_SWAP} src="glitch.wav" volume={0.3} />
			{/* 5 · Beyin */}
			<Sfx at={start('brain') - 8} src="whoosh.wav" volume={0.4} />
			<Sfx at={start('brain') + 20} src="shimmer.wav" volume={0.3} />
			<Sfx at={start('brain') + 96} src="glitch.wav" volume={0.3} />
			<Sfx at={start('brain') + PART_B} src="boom.wav" volume={0.35} />
			<Sfx at={start('brain') + PART_C + 32} src="pop.wav" volume={0.45} />
			<Sfx at={start('brain') + PART_C + 68} src="pop.wav" volume={0.45} />
			{/* 6 · Kapanış */}
			<Sfx at={start('outro') - 8} src="whoosh.wav" volume={0.35} />
			<Sfx at={start('outro') + 50} src="ding.wav" volume={0.35} />
			<Sfx at={start('outro') + 64} src="shimmer.wav" volume={0.3} />
		</AbsoluteFill>
	);
};

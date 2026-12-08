import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../CarGlass/components/Text';
import {FilmLook} from '../MirrorReel/components/Atmosphere';
import {CUES} from './captions';
import {DURATION_IN_FRAMES, SCENES, SceneKey, sec} from './constants';
import {COOK_SHOTS, Cook} from './scenes/Cook';
import {FINALE_SHOTS, Finale} from './scenes/Finale';
import {GRIND_SHOTS, Grind, SURFACE_SHOTS, Surface} from './scenes/Micro';
import {BUTCHER_SHOTS, Butcher, HOOK_SHOTS, Hook} from './scenes/Opening';

const WHIP = 8;
const start = (k: SceneKey) => sec(SCENES[k].from);
const length = (k: SceneKey) => sec(SCENES[k].to) - sec(SCENES[k].from);

const WhipIn: React.FC<{children: React.ReactNode; enabled: boolean}> = ({children, enabled}) => {
	const frame = useCurrentFrame();
	if (!enabled) return <>{children}</>;
	const p = interpolate(frame, [0, WHIP], [0, 1], {extrapolateRight: 'clamp'});
	if (p >= 1) return <>{children}</>;
	return <AbsoluteFill style={{transform: `translateX(${(1 - p) * 220}px) scale(${1.1 - p * 0.1})`, filter: `blur(${(1 - p) * 28}px)`, opacity: 0.4 + p * 0.6}}>{children}</AbsoluteFill>;
};

const SCENE_LIST: {key: SceneKey; C: React.FC; whip: boolean}[] = [
	{key: 'hook', C: Hook, whip: false},
	{key: 'butcher', C: Butcher, whip: false}, // geri sarmadan doğrudan
	{key: 'surface', C: Surface, whip: true},
	{key: 'grind', C: Grind, whip: true},
	{key: 'cook', C: Cook, whip: true},
	{key: 'finale', C: Finale, whip: true},
];

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.5}) => (
	<Sequence from={Math.max(0, at)} layout="none">
		<Audio src={staticFile(`meat/${src}`)} volume={volume} />
	</Sequence>
);

export const MeatReel: React.FC = () => {
	const bu = start('butcher');
	const su = start('surface');
	const gr = start('grind');
	const co = start('cook');
	const fi = start('finale');
	return (
		<AbsoluteFill style={{background: '#000'}} lang="tr">
			{SCENE_LIST.map(({key, C, whip}, i) => (
				<Sequence key={key} name={key} from={start(key)} durationInFrames={i === SCENE_LIST.length - 1 ? DURATION_IN_FRAMES - start(key) : length(key) + 1}>
					<WhipIn enabled={whip}>
						<C />
					</WhipIn>
				</Sequence>
			))}
			<FilmLook />
			<Captions cues={CUES} />

			{/* SES */}
			<Audio src={staticFile('meat/voiceover.mp3')} volume={1} />
			<Audio src={staticFile('meat/music.mp3')} volume={0.3} />

			{/* 1 · Hook */}
			<Sfx at={8} src="tension.wav" volume={0.5} />
			<Sfx at={HOOK_SHOTS.split + 4} src="sizzle.wav" volume={0.12} />
			<Sfx at={HOOK_SHOTS.steak - 6} src="whoosh.wav" volume={0.35} />
			<Sfx at={HOOK_SHOTS.patty - 6} src="whoosh.wav" volume={0.35} />
			<Sfx at={HOOK_SHOTS.rewind} src="rewind.wav" volume={0.5} />
			{/* 2 · Kasap */}
			<Sfx at={bu + 16} src="knife.wav" volume={0.7} />
			<Sfx at={bu + BUTCHER_SHOTS.paths} src="whoosh.wav" volume={0.35} />
			{/* 3 · Yüzey */}
			<Sfx at={su} src="zoom.wav" volume={0.45} />
			<Sfx at={su + SURFACE_SHOTS.micro + 10} src="pop.wav" volume={0.35} />
			{/* 4 · Kıyma */}
			<Sfx at={gr} src="grinder.wav" volume={0.45} />
			<Sfx at={gr + 22} src="squelch.mp3" volume={0.9} />
			<Sfx at={gr + GRIND_SHOTS.plate} src="squelch.mp3" volume={1} />
			<Sfx at={gr + GRIND_SHOTS.mix} src="whoosh.wav" volume={0.4} />
			{/* GRIND_SHOTS.center = müzikteki değişim anı (vuruş müzikte) */}
			{/* 5 · Pişirme */}
			<Sfx at={co} src="sizzle.wav" volume={0.45} />
			<Sfx at={co + COOK_SHOTS.heat - 6} src="whoosh.wav" volume={0.3} />
			<Sfx at={co + COOK_SHOTS.probe + 14} src="beep.wav" volume={0.45} />
			<Sfx at={co + COOK_SHOTS.steak + 76} src="beep.wav" volume={0.5} />
			<Sfx at={co + COOK_SHOTS.steak + 30} src="pop.wav" volume={0.35} />
			<Sfx at={co + COOK_SHOTS.patty + 76} src="beep.wav" volume={0.5} />
			<Sfx at={co + COOK_SHOTS.patty + 20} src="pop.wav" volume={0.35} />
			<Sfx at={co + COOK_SHOTS.color} src="knife.wav" volume={0.4} />
			<Sfx at={co + COOK_SHOTS.color + 40} src="wrong.wav" volume={0.35} />
			{/* 6 · Final */}
			<Sfx at={fi + 4} src="shimmer.wav" volume={0.35} />
			<Sfx at={fi + FINALE_SHOTS.ask + 4} src="pop.wav" volume={0.4} />
			<Sfx at={fi + FINALE_SHOTS.ask + 98} src="pop.wav" volume={0.45} />
			<Sfx at={fi + FINALE_SHOTS.loop + 36} src="ding.wav" volume={0.35} />
			<Sfx at={fi + FINALE_SHOTS.loop + 98} src="ding.wav" volume={0.35} />
		</AbsoluteFill>
	);
};

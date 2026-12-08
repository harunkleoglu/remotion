import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FilmLook} from '../MirrorReel/components/Atmosphere';
import {Captions} from './components/Text';
import {DURATION_IN_FRAMES, SCENES, SceneKey, sec} from './constants';
import {FACTORY_SHOTS, Factory} from './scenes/FactoryScene';
import {FINALE_SHOTS, Finale} from './scenes/Finale';
import {DIVE_AT, HOOK_PULL, Hook, STORY_SHOTS, Story} from './scenes/Opening';
import {REVEAL_SHOTS, Reveal} from './scenes/Reveal';
import {UV_SHOTS, UV} from './scenes/UV';

const WHIP = 8;
const start = (k: SceneKey) => sec(SCENES[k].from);
const length = (k: SceneKey) => sec(SCENES[k].to) - sec(SCENES[k].from);

// Hızlı "whip" geçişi: yeni sahne bulanık ve kaymış hâlde gelir.
const WhipIn: React.FC<{children: React.ReactNode; enabled: boolean}> = ({children, enabled}) => {
	const frame = useCurrentFrame();
	if (!enabled) return <>{children}</>;
	const p = interpolate(frame, [0, WHIP], [0, 1], {extrapolateRight: 'clamp'});
	if (p >= 1) return <>{children}</>;
	return <AbsoluteFill style={{transform: `translateX(${(1 - p) * 220}px) scale(${1.1 - p * 0.1})`, filter: `blur(${(1 - p) * 28}px)`, opacity: 0.4 + p * 0.6}}>{children}</AbsoluteFill>;
};

const SCENE_LIST: {key: SceneKey; C: React.FC; whip: boolean}[] = [
	{key: 'hook', C: Hook, whip: false},
	{key: 'story', C: Story, whip: true},
	{key: 'factory', C: Factory, whip: false}, // noktanın içinden iris ile açılır
	{key: 'reveal', C: Reveal, whip: true},
	{key: 'uv', C: UV, whip: true},
	{key: 'finale', C: Finale, whip: true},
];

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.5}) => (
	<Sequence from={Math.max(0, at)} layout="none">
		<Audio src={staticFile(`car/${src}`)} volume={volume} />
	</Sequence>
);

export const CarReel: React.FC = () => {
	const st = start('story');
	const fa = start('factory');
	const rv = start('reveal');
	const uv = start('uv');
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
			<Captions />

			{/* SES */}
			<Audio src={staticFile('car/voiceover.mp3')} volume={1} />
			<Audio src={staticFile('car/music.mp3')} volume={0.32} />

			{/* 1 · Hook */}
			<Sfx at={0} src="sting.wav" volume={0.45} />
			<Sfx at={HOOK_PULL - 6} src="whoosh.wav" volume={0.5} />
			{/* 2 · Hikâye */}
			<Sfx at={st - 6} src="whoosh.wav" volume={0.4} />
			<Sfx at={st + 8} src="door.wav" volume={0.55} />
			<Sfx at={st + STORY_SHOTS.rub + 4} src="squeak.wav" volume={0.35} />
			<Sfx at={st + STORY_SHOTS.rub + 34} src="squeak.wav" volume={0.3} />
			<Sfx at={st + STORY_SHOTS.pov + DIVE_AT - 4} src="whoosh.wav" volume={0.5} />
			{/* 3 · Fabrika */}
			<Sfx at={fa} src="clank.wav" volume={0.45} />
			<Sfx at={fa + FACTORY_SHOTS.print} src="clank.wav" volume={0.35} />
			<Sfx at={fa + FACTORY_SHOTS.furnace} src="furnace.wav" volume={0.35} />
			<Sfx at={fa + FACTORY_SHOTS.furnace + 40} src="sizzle.wav" volume={0.3} />
			<Sfx at={fa + FACTORY_SHOTS.thermal} src="pop.wav" volume={0.4} />
			{/* 4 · Gerçek */}
			<Sfx at={rv - 6} src="whoosh.wav" volume={0.4} />
			<Sfx at={rv + REVEAL_SHOTS.distortClose} src="sizzle.wav" volume={0.25} />
			<Sfx at={rv + REVEAL_SHOTS.blueprint} src="riser.wav" volume={0.4} />
			<Sfx at={rv + REVEAL_SHOTS.reveal} src="reveal.wav" volume={0.7} />
			<Sfx at={rv + REVEAL_SHOTS.compare} src="pop.wav" volume={0.4} />
			<Sfx at={rv + REVEAL_SHOTS.compare + 8} src="pop.wav" volume={0.4} />
			<Sfx at={rv + REVEAL_SHOTS.compare + 34} src="shimmer.wav" volume={0.35} />
			{/* 5 · UV */}
			<Sfx at={uv - 6} src="whoosh.wav" volume={0.4} />
			<Sfx at={uv} src="sunhum.wav" volume={0.3} />
			<Sfx at={uv + UV_SHOTS.section - 4} src="whoosh.wav" volume={0.3} />
			<Sfx at={uv + UV_SHOTS.section + 34} src="shimmer.wav" volume={0.35} />
			{/* 6 · Final */}
			<Sfx at={fi - 6} src="whoosh.wav" volume={0.4} />
			<Sfx at={fi + FINALE_SHOTS.two + 6} src="pop.wav" volume={0.4} />
			<Sfx at={fi + FINALE_SHOTS.two + 30} src="pop.wav" volume={0.4} />
			<Sfx at={fi + FINALE_SHOTS.ask + 6} src="pop.wav" volume={0.45} />
			<Sfx at={fi + FINALE_SHOTS.ask + 89} src="pop.wav" volume={0.45} />
			<Sfx at={fi + FINALE_SHOTS.loop + 68} src="shimmer.wav" volume={0.35} />
			<Sfx at={fi + FINALE_SHOTS.loop + 128} src="shimmer.wav" volume={0.35} />
			<Sfx at={fi + FINALE_SHOTS.loop + 141} src="pop.wav" volume={0.4} />
			<Sfx at={fi + FINALE_SHOTS.loop + 147} src="whoosh.wav" volume={0.35} />
		</AbsoluteFill>
	);
};

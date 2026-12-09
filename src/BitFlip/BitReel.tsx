import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions, Grade} from './components/Look';
import {DURATION_IN_FRAMES, SCENES, SceneKey, sec} from './constants';
import {BIT_SHOTS, BitScene} from './scenes/Bit';
import {FINAL_SHOTS, Final} from './scenes/Final';
import {INV_SHOTS, Investigation} from './scenes/Investigation';
import {MACHINE_SHOTS, Machine} from './scenes/Machine';
import {FREEZE, JUMP, NumberScene} from './scenes/Number';
import {REVEAL_SHOTS, Reveal} from './scenes/Reveal';
import {SPACE_SHOTS, Space} from './scenes/Space';

const X = 10; // sahneler arası çapraz geçiş
const start = (k: SceneKey) => sec(SCENES[k].from);
const length = (k: SceneKey) => sec(SCENES[k].to) - sec(SCENES[k].from);

const FadeIn: React.FC<{children: React.ReactNode; frames: number}> = ({children, frames}) => {
	const frame = useCurrentFrame();
	if (frames === 0) return <>{children}</>;
	return <AbsoluteFill style={{opacity: interpolate(frame, [0, frames], [0, 1], {extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};

const SCENE_LIST: {key: SceneKey; C: React.FC; fade: number}[] = [
	{key: 'number', C: NumberScene, fade: 0},
	{key: 'investigation', C: Investigation, fade: X},
	{key: 'machine', C: Machine, fade: X},
	{key: 'space', C: Space, fade: 4},
	{key: 'bit', C: BitScene, fade: X},
	{key: 'reveal', C: Reveal, fade: X},
	{key: 'final', C: Final, fade: X},
];

const Sfx: React.FC<{at: number; src: string; volume?: number; dur?: number}> = ({at, src, volume = 0.5, dur}) => (
	<Sequence from={Math.max(0, at)} durationInFrames={dur} layout="none">
		<Audio src={staticFile(`bitflip/${src}`)} volume={(f) => (dur ? volume * interpolate(f, [dur - 20, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : volume)} />
	</Sequence>
);

export const BitReel: React.FC = () => {
	const iv = start('investigation');
	const ma = start('machine');
	const sp = start('space');
	const bi = start('bit');
	const re = start('reveal');
	const fi = start('final');
	return (
		<AbsoluteFill style={{background: '#000'}} lang="tr">
			{SCENE_LIST.map(({key, C, fade}, i) => {
				const next = SCENE_LIST[i + 1];
				const dur = i === SCENE_LIST.length - 1 ? DURATION_IN_FRAMES - start(key) : length(key) + (next ? next.fade : 0);
				return (
					<Sequence key={key} name={key} from={start(key)} durationInFrames={dur}>
						<FadeIn frames={fade}>
							<C />
						</FadeIn>
					</Sequence>
				);
			})}
			<Grade />
			<Captions />

			{/* SES: seslendirme her zaman önde */}
			<Audio src={staticFile('bitflip/voiceover.mp3')} volume={1} />
			<Audio src={staticFile('bitflip/music.mp3')} volume={0.2} />

			{/* 1 · İmkânsız sayı */}
			<Sfx at={0} src="crt_hum.wav" volume={0.22} dur={iv + 10} />
			<Sfx at={24} src="keys.wav" volume={0.25} />
			<Sfx at={JUMP} src="beep.wav" volume={0.25} />
			<Sfx at={FREEZE - 4} src="boom.wav" volume={0.8} />
			{/* 2 · Soruşturma */}
			<Sfx at={iv} src="rain.wav" volume={0.3} dur={ma - iv} />
			<Sfx at={iv + INV_SHOTS.inside} src="keys.wav" volume={0.15} />
			<Sfx at={iv + INV_SHOTS.window} src="whoosh.wav" volume={0.1} />
			{/* 3 · Makinenin içi */}
			<Sfx at={ma + MACHINE_SHOTS.dive} src="dive.wav" volume={0.3} />
			<Sfx at={ma + MACHINE_SHOTS.die} src="elec.wav" volume={0.22} />
			<Sfx at={ma + MACHINE_SHOTS.bits} src="elec.wav" volume={0.15} />
			<Sfx at={ma + MACHINE_SHOTS.flip} src="flip.wav" volume={0.3} />
			<Sfx at={ma + MACHINE_SHOTS.cell} src="dive.wav" volume={0.2} />
			{/* 4 · Dünya'nın ötesi */}
			<Sfx at={sp} src="shimmer.wav" volume={0.3} />
			<Sfx at={sp + SPACE_SHOTS.shower - 10} src="shower.wav" volume={0.4} />
			<Sfx at={sp + SPACE_SHOTS.descend} src="descent.wav" volume={0.4} />
			{/* 5 · Tek bit (müzik kesik; sessizlikte tek elektronik ses) */}
			<Sfx at={bi + BIT_SHOTS.flip} src="flip.wav" volume={0.55} />
			<Sfx at={bi + BIT_SHOTS.title} src="boom.wav" volume={0.35} />
			{/* 6 · Gerçek */}
			<Sfx at={re} src="crt_hum.wav" volume={0.15} dur={REVEAL_SHOTS.laptop} />
			<Sfx at={re + 6} src="keys.wav" volume={0.2} />
			<Sfx at={re + 18} src="beep.wav" volume={0.2} />
			<Sfx at={re + REVEAL_SHOTS.laptop} src="whoosh.wav" volume={0.08} />
			<Sfx at={re + REVEAL_SHOTS.servers} src="whoosh.wav" volume={0.08} />
			{/* 7 · Son soru + döngü */}
			<Sfx at={fi + FINAL_SHOTS.comment} src="click.wav" volume={0.25} />
			<Sfx at={fi + FINAL_SHOTS.like} src="click.wav" volume={0.25} />
			<Sfx at={fi + FINAL_SHOTS.sub} src="click.wav" volume={0.25} />
			<Sfx at={fi + FINAL_SHOTS.loop} src="crt_hum.wav" volume={0.18} />
		</AbsoluteFill>
	);
};

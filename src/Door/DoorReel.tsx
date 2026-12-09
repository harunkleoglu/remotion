import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../CarGlass/components/Text';
import {FilmLook} from '../MirrorReel/components/Atmosphere';
import {CUES} from './captions';
import {DURATION_IN_FRAMES, SCENES, SceneKey, sec} from './constants';
import {EXPLAIN_SHOTS, Explain, FINAL_SHOTS, Final, SOLVE_SHOTS, Solve} from './scenes/Explain';
import {HOOK_SHOTS, Hook, NAME_SHOTS, NameScene, STORY_SHOTS, Story} from './scenes/Story';

const X = 8;
const start = (k: SceneKey) => sec(SCENES[k].from);
const length = (k: SceneKey) => sec(SCENES[k].to) - sec(SCENES[k].from);

const FadeIn: React.FC<{children: React.ReactNode; on: boolean}> = ({children, on}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: on ? interpolate(frame, [0, X], [0, 1], {extrapolateRight: 'clamp'}) : 1}}>{children}</AbsoluteFill>;
};

const SCENE_LIST: {key: SceneKey; C: React.FC}[] = [
	{key: 'hook', C: Hook},
	{key: 'story', C: Story},
	{key: 'name', C: NameScene},
	{key: 'explain', C: Explain},
	{key: 'solve', C: Solve},
	{key: 'final', C: Final},
];

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.4}) => (
	<Sequence from={Math.max(0, at)} layout="none">
		<Audio src={staticFile(`door/${src}`)} volume={volume} />
	</Sequence>
);

export const DoorReel: React.FC = () => {
	const st = start('story');
	const na = start('name');
	const ex = start('explain');
	const so = start('solve');
	const fi = start('final');
	return (
		<AbsoluteFill style={{background: '#000'}} lang="tr">
			{SCENE_LIST.map(({key, C}, i) => (
				<Sequence key={key} name={key} from={start(key)} durationInFrames={i === SCENE_LIST.length - 1 ? DURATION_IN_FRAMES - start(key) : length(key) + X}>
					<FadeIn on={i > 0}>
						<C />
					</FadeIn>
				</Sequence>
			))}
			<FilmLook />
			<Captions cues={CUES} />

			<Audio src={staticFile('door/voiceover.mp3')} volume={1} />
			<Audio src={staticFile('door/music.mp3')} volume={0.18} />
			<Audio src={staticFile('door/room.wav')} volume={0.12} loop />

			{/* 1 · Hook */}
			<Sfx at={8} src="pop.wav" volume={0.3} />
			<Sfx at={HOOK_SHOTS.walk} src="steps.wav" volume={0.45} />
			<Sfx at={HOOK_SHOTS.walk + 16} src="threshold.wav" volume={0.25} />
			{/* 2 · Hikâye */}
			<Sfx at={st + STORY_SHOTS.water} src="glass.wav" volume={0.3} />
			<Sfx at={st + STORY_SHOTS.phone + 2} src="pop.wav" volume={0.22} />
			<Sfx at={st + STORY_SHOTS.book + 2} src="pop.wav" volume={0.22} />
			<Sfx at={st + STORY_SHOTS.pass} src="steps.wav" volume={0.4} />
			<Sfx at={st + STORY_SHOTS.pass + 14} src="threshold.wav" volume={0.3} />
			<Sfx at={st + STORY_SHOTS.gone} src="dissolve.wav" volume={0.35} />
			{/* 3 · Kapı eşiği */}
			<Sfx at={na + NAME_SHOTS.door} src="whoosh.wav" volume={0.15} />
			{/* 4 · Açıklama */}
			<Sfx at={ex + EXPLAIN_SHOTS.snap + 34} src="click.wav" volume={0.35} />
			<Sfx at={ex + EXPLAIN_SHOTS.tether + 8} src="pop.wav" volume={0.18} />
			<Sfx at={ex + EXPLAIN_SHOTS.room} src="steps.wav" volume={0.35} />
			<Sfx at={ex + EXPLAIN_SHOTS.fog} src="whoosh.wav" volume={0.12} />
			{/* 5 · Çözüm */}
			<Sfx at={so + SOLVE_SHOTS.back + 4} src="steps.wav" volume={0.4} />
			<Sfx at={so + SOLVE_SHOTS.back + 40} src="threshold.wav" volume={0.25} />
			<Sfx at={so + SOLVE_SHOTS.aha + 12} src="ding.wav" volume={0.3} />
			<Sfx at={so + SOLVE_SHOTS.link + 8} src="pop.wav" volume={0.18} />
			{/* 6 · Final */}
			<Sfx at={fi + FINAL_SHOTS.door} src="whoosh.wav" volume={0.12} />
			<Sfx at={fi + FINAL_SHOTS.comment} src="click.wav" volume={0.3} />
			<Sfx at={fi + FINAL_SHOTS.like} src="click.wav" volume={0.3} />
			<Sfx at={fi + FINAL_SHOTS.follow} src="click.wav" volume={0.3} />
		</AbsoluteFill>
	);
};

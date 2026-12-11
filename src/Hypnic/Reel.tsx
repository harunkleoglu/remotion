import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions, clamp, Grade, lerp} from '../Effer/Look';
import {CHUNKS} from './captions';
import {Alarm, Bedroom, Factors, Fall, HookText, jolt, ManySleepers, NameCard, RelaxBody} from './Shots';

// Seslendirme: public/hypnic/voiceover.mp3 (ElevenLabs, 37,88 sn). Zamanlar kelime hizalamasından.
export const DURATION = 1167; // 38,9 sn
const s = (x: number) => Math.round(x * 30);
const LOOP = 1138;

// İlk kare: yatak odası + soru (döngünün de son karesi)
const FirstShot: React.FC = () => {
	const f = useCurrentFrame();
	const j = jolt(f, s(3.04));
	return (
		<AbsoluteFill>
			<Bedroom j={j} push={lerp(f, 0, s(4), 1.14, 1.22)} />
			<HookText opacity={interpolate(f, [s(3.7), s(4.0)], [1, 0], clamp)} />
		</AbsoluteFill>
	);
};

const SHOTS: {at: number; node: React.ReactNode; fade?: number}[] = [
	{at: 0, node: <FirstShot />},
	// "Bunun bir adı var:" — düşüş hissi
	{at: s(4.0), node: <Fall />},
	// "hipnik sarsılma."
	{at: s(5.35), node: <NameCard />},
	// "Ve insanların çoğu bunu yaşıyor."
	{at: s(6.7), node: <ManySleepers />, fade: 5},
	// kaslar gevşer, beyin yarı uyanık
	{at: s(8.95), node: <RelaxBody relax={(f) => lerp(f, 0, s(3.4), 0, 1)} brain={(f) => lerp(f, s(3.5), s(5.4), 0, 1)} />, fade: 6},
	// "beyin bu gevşemeyi düşmek sanıyor… bütün kaslarını bir anda kasıyor"
	{at: s(15.4), node: <Alarm alarmAt={s(18.1 - 15.4)} fireAt={s(21.45 - 15.4)} />, fade: 6},
	// "İşte o sıçrama bu."
	{at: s(22.6), node: <BedJolt />},
	// "Tam nedeni hâlâ kesin bilinmiyor… kafein, stres ve uykusuzluk"
	{at: s(24.3), node: <Factors at={[s(26.8 - 24.3), s(27.6 - 24.3), s(28.24 - 24.3)]} />, fade: 6},
	// "Yani o an düşmüyorsun. Beynin seni yakalamaya çalışıyor."
	{at: s(30.9), node: <Fall speed={(f) => interpolate(f, [0, s(2.6)], [1, 0.04], clamp)} catchLight={(f) => lerp(f, s(1.6), s(3.0), 0, 1)} tilt={0.4} />, fade: 6},
	// "Sen en son ne zaman böyle sıçrayarak uyandın?"
	{at: s(35.15), node: <EndBed />, fade: 10},
];

function BedJolt() {
	const f = useCurrentFrame();
	return <Bedroom j={jolt(f, s(23.12 - 22.6))} push={lerp(f, 0, 51, 1.4, 1.45)} />;
}
function EndBed() {
	const f = useCurrentFrame();
	return <Bedroom push={lerp(f, 0, LOOP - s(35.15), 1.3, 1.14)} lamp={lerp(f, 0, 20, 0.6, 0)} />;
}

const Shot: React.FC<{children: React.ReactNode; fade: number}> = ({children, fade}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: fade ? interpolate(frame, [0, fade], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.4}) => (
	<Sequence from={Math.max(0, Math.round(at * 30))} layout="none">
		<Audio src={staticFile(`hypnic/${src}`)} volume={volume} />
	</Sequence>
);

export const HypnicReel: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((sh, i) => {
				const next = SHOTS[i + 1];
				const end = next ? next.at + (next.fade ?? 0) : DURATION;
				return (
					<Sequence key={i} from={sh.at} durationInFrames={end - sh.at}>
						<Shot fade={sh.fade ?? 0}>{sh.node}</Shot>
					</Sequence>
				);
			})}
			<Sequence from={LOOP}>
				<AbsoluteFill style={{opacity: interpolate(frame, [LOOP, DURATION - 4], [0, 1], clamp)}}>
					<Freeze frame={0}>
						<FirstShot />
					</Freeze>
				</AbsoluteFill>
			</Sequence>
			<Grade vignette={0.6} />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 84%, rgba(0,0,0,0.3) 100%)', pointerEvents: 'none'}} />
			<Captions chunks={CHUNKS} hideFrom={LOOP - 6} />
			<Audio src={staticFile('hypnic/voiceover.mp3')} />
			<Audio src={staticFile('hypnic/music.mp3')} volume={0.22} />
			<Sfx at={3.02} src="jolt.wav" volume={0.5} />
			<Sfx at={3.95} src="fall.wav" volume={0.22} />
			<Sfx at={5.35} src="hit.wav" volume={0.3} />
			<Sfx at={18.1} src="alarm.wav" volume={0.18} />
			<Sfx at={21.42} src="jolt.wav" volume={0.45} />
			<Sfx at={23.1} src="jolt.wav" volume={0.4} />
			<Sfx at={26.8} src="pop.wav" volume={0.22} />
			<Sfx at={27.6} src="pop.wav" volume={0.22} />
			<Sfx at={28.24} src="pop.wav" volume={0.22} />
			<Sfx at={30.85} src="fall.wav" volume={0.14} />
			<Sfx at={32.5} src="catch.wav" volume={0.25} />
		</AbsoluteFill>
	);
};

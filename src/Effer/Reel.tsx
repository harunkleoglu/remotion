import React from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Captions, clamp, Grade, Label, lerp, Title} from './Look';
import {Bayram, Bond, Concert, FireRitual, Goosebumps, Halay, NotAlone, Paper1912, Rowers, SyncField, TitleCard, Waves} from './Shots';
import {Stadium} from './Stadium';

// Seslendirme: public/effer/voiceover.mp3 (ElevenLabs, 78,52 sn). Tüm zamanlar kelime hizalamasından.
export const FPS = 30;
export const DURATION = 2394; // 79,8 sn: ses + kısa kuyruk + döngü geçişi
const s = (x: number) => Math.round(x * FPS);
const LOOP = 2352;

// Döngü için ilk kare: geniş stadyum, herkes kendi ritminde
const FirstShot: React.FC = () => {
	const f = useCurrentFrame();
	return <Stadium push={lerp(f, 0, 102, 1.0, 1.08)} sync={0} beams={1} />;
};

type ShotDef = {at: number; node: React.ReactNode; fade?: number};
const SHOTS: ShotDef[] = [
	{at: 0, node: <FirstShot />},
	// "Ve aynı saniyede… aynı şarkıyı bağırıyorsunuz."
	{at: s(3.4), node: <SyncStadium />, fade: 8},
	// "Tüylerin diken diken oluyor. Boğazın düğümleniyor."
	{at: s(7.3), node: <Goosebumps rise={(f) => lerp(f, 6, 46, 0, 1)} push={(f) => lerp(f, 0, 111, 1.0, 1.12)} />, fade: 6},
	// "Peki… neden?"
	{at: s(11.0), node: <QuestionShot />, fade: 10},
	// 1912, Durkheim
	{at: s(12.87), node: <Paper1912 yearAt={s(14.64 - 12.87)} nameAt={s(16.96 - 12.87)} bookAt={s(17.4 - 12.87)} />, fade: 6},
	// "kolektif coşku"
	{at: s(18.0), node: <TitleCard />},
	// Ritüel kayıtları: sepya → renk
	{at: s(20.0), node: <FireRitual sync={() => 0} push={(f) => lerp(f, 0, 210, 1.0, 1.08)} sepia={(f) => lerp(f, 40, 110, 1, 0)} />, fade: 10},
	// "aynı ritimde hareket ettiğinde… enerji"
	{at: s(27.0), node: <SyncField sync={(f) => lerp(f, s(1.5), s(3.0), 0, 1)} glow={(f) => lerp(f, s(3.5), s(7.4), 0, 0.6)} links={() => 0} scale={(f) => lerp(f, 0, s(7.4), 1.15, 1.0)} />, fade: 10},
	// "tek tek kişilerden daha büyük bir şey"
	{at: s(34.4), node: <SyncField sync={() => 1} glow={(f) => lerp(f, 0, s(3), 0.6, 1)} links={(f) => lerp(f, s(0.3), s(3.6), 0, 1)} scale={(f) => lerp(f, 0, s(4.6), 1.0, 0.78)} />},
	// "Bugün bunu her yerde görüyoruz."
	{at: s(38.95), node: <WaveStadium />, fade: 10},
	// "Stadyumda, gol anında."
	{at: s(41.0), node: <GoalShot />},
	// "Bir konserde, ışıklar söndüğünde."
	{at: s(42.97), node: <Concert out={s(44.35 - 42.97)} />},
	// "Bir düğünde, halay başladığında."
	{at: s(45.5), node: <Halay />},
	// "Bir bayram sabahı, omuz omuza."
	{at: s(47.95), node: <Bayram />, fade: 8},
	// Araştırmalar: senkron
	{at: s(50.6), node: <Waves align={(f) => lerp(f, s(53.6 - 50.6), s(56.2 - 50.6), 0, 1)} />, fade: 12},
	// "bağ hissini güçlendirebiliyor"
	{at: s(57.1), node: <Bond links={(f) => lerp(f, 0, s(2.4), 0, 1)} />, fade: 8},
	// "senkron hareket edenler… daha dayanıklı"
	{at: s(60.15), node: <Rowers />, fade: 8},
	// "Yani o an hissettiğin şey, bir tesadüf değil." → "Yalnız değilsin."
	{at: s(65.88), node: <NotAlone links={(f) => interpolate(f, [0, s(3.2), s(6.7), s(8.1)], [0, 0.12, 0.6, 1], clamp)} zoom={(f) => lerp(f, 0, s(8.2), 1.35, 1.0)} />, fade: 10},
	// "Bir dahaki sefere… o titremeyi hatırla." → stadyuma dönüş
	{at: s(74.05), node: <EndStadium />, fade: 14},
];

function SyncStadium() {
	const f = useCurrentFrame();
	const sync = lerp(f, s(5.2 - 3.4), s(5.9 - 3.4), 0, 1);
	return <Stadium push={lerp(f, 0, 117, 1.18, 1.3)} sync={sync} rings={sync} flash={sync * 0.6} />;
}
function QuestionShot() {
	const f = useCurrentFrame();
	return <Stadium push={lerp(f, 0, 56, 1.5, 1.6)} dim={0.82} beams={0.2} originY={52} />;
}
function WaveStadium() {
	const f = useCurrentFrame();
	return <Stadium push={lerp(f, 0, 62, 1.02, 1.08)} wave={lerp(f, 0, 62, -0.1, 1.1)} sync={0.2} />;
}
function GoalShot() {
	const f = useCurrentFrame();
	return <Stadium push={lerp(f, 0, 60, 1.12, 1.18)} sync={1} arms={lerp(f, 0, 8, 0, 1)} flash={1} tint={lerp(f, 0, 10, 0, 1)} rings={1} />;
}
function EndStadium() {
	const f = useCurrentFrame();
	// son bölüm: senkron → dağınık, kamera geri çekilip ilk kareye oturuyor
	return <Stadium push={interpolate(f, [0, LOOP - s(74.05)], [1.3, 1.0], clamp)} sync={lerp(f, s(1.6), s(4.4), 1, 0)} rings={lerp(f, s(1.6), s(3.6), 1, 0)} />;
}

const Shot: React.FC<{children: React.ReactNode; fade: number}> = ({children, fade}) => {
	const frame = useCurrentFrame();
	return <AbsoluteFill style={{opacity: fade ? interpolate(frame, [0, fade], [0, 1], clamp) : 1}}>{children}</AbsoluteFill>;
};

const Sfx: React.FC<{at: number; src: string; volume?: number}> = ({at, src, volume = 0.4}) => (
	<Sequence from={Math.max(0, Math.round(at * FPS))} layout="none">
		<Audio src={staticFile(`effer/${src}`)} volume={volume} />
	</Sequence>
);

export const EfferReel: React.FC = () => {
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
			{/* döngü: ilk karenin donmuş hâline çapraz geçiş */}
			<Sequence from={LOOP}>
				<AbsoluteFill style={{opacity: interpolate(frame, [LOOP, DURATION - 6], [0, 1], clamp)}}>
					<Freeze frame={0}>
						<FirstShot />
					</Freeze>
				</AbsoluteFill>
			</Sequence>
			{/* başlıklar */}
			<Title text="50.000" start={2} end={s(3.35)} top={300} size={150} sub="yabancı" subSize={52} />
			<Title text={'PEKİ\nNEDEN?'} start={s(11.15)} end={s(12.85)} top={640} size={120} />
			<Label text="bağ hissi ↑" start={s(58.2)} end={s(60.15)} y={560} size={40} />
			<Label text="acıya dayanıklılık ↑" start={s(62.9)} end={s(65.9)} y={520} size={40} />
			<Label text="bazı deneylerde" start={s(60.3)} end={s(65.9)} y={590} size={26} italic color="rgba(255,240,215,0.7)" />
			<Title text={'YALNIZ\nDEĞİLSİN'} start={s(72.55)} end={s(74.9)} top={330} size={110} />
			<Grade />
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 68%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
			<Captions hideFrom={LOOP - 10} />
			{/* ses */}
			<Audio src={staticFile('effer/voiceover.mp3')} />
			<Audio src={staticFile('effer/music.mp3')} volume={0.2} />
			<Sfx at={0} src="crowd.wav" volume={0.16} />
			<Sfx at={5.1} src="chant.wav" volume={0.2} />
			<Sfx at={7.4} src="shiver.wav" volume={0.22} />
			<Sfx at={11.0} src="whoosh.wav" volume={0.12} />
			{[0, 1, 2, 3].map((k) => (
				<Sfx key={k} at={14.64 + k * 0.14} src="type.wav" volume={0.14} />
			))}
			{new Array(14).fill(0).map((_, k) => (
				<Sfx key={`n${k}`} at={16.96 + k * 0.05} src="type.wav" volume={0.1} />
			))}
			<Sfx at={19.9} src="fire.wav" volume={0.2} />
			<Sfx at={38.9} src="crowd.wav" volume={0.12} />
			<Sfx at={41.0} src="roar.wav" volume={0.18} />
			<Sfx at={44.35} src="lightsoff.wav" volume={0.22} />
			<Sfx at={45.5} src="davul.wav" volume={0.18} />
			<Sfx at={46.6} src="davul.wav" volume={0.16} />
			<Sfx at={47.9} src="wind.wav" volume={0.16} />
			{[0, 1, 2, 3].map((k) => (
				<Sfx key={`r${k}`} at={60.15 + 0.9 + k * 1.333} src="splash.wav" volume={0.12} />
			))}
			<Sfx at={74.0} src="chant.wav" volume={0.1} />
		</AbsoluteFill>
	);
};

import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CoffeeIcon, StressIcon, TiredEyeIcon} from '../Kit/Icons';
import {clamp, lerp} from '../Kit/Look';
import {HookCard, impulse, ListCard, NameCard, sec} from '../Kit/Scenes';
import {reelFrames, Shot, ShortReel} from '../Kit/ShortReel';
import {Alarm, Bedroom, Fall, ManySleepers, RelaxBody} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

// Seslendirme: public/hypnic/voiceover.mp3. Sahne zamanları (T) prompts/hipnik-sarsilma.md'deki {işaretlerden} üretilir.
export const DURATION = reelFrames(VO_END); // 1167 kare = 38,9 sn
const LEAD = 0.06; // sahne, kelimeden 2 kare önce açılır
const at = (t: number) => t - LEAD;

// İlk kare: yatak odası + soru (döngünün de son karesi)
const FirstShot: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill>
			<Bedroom j={impulse(f, sec(T.sicrama))} push={lerp(f, 0, sec(T.dusus), 1.14, 1.22)} />
			<HookCard lines={['UYKUYA DALARKEN', 'NEDEN DÜŞÜYORMUŞ']} box="GİBİ OLURSUN?" opacity={interpolate(f, [sec(T.dusus - 0.38), sec(T.dusus - 0.08)], [1, 0], clamp)} />
		</AbsoluteFill>
	);
};

const BedJolt: React.FC = () => {
	const f = useCurrentFrame();
	return <Bedroom j={impulse(f, sec(0.48))} push={lerp(f, 0, 51, 1.4, 1.45)} />;
};
const EndBed: React.FC = () => {
	const f = useCurrentFrame();
	return <Bedroom push={lerp(f, 0, DURATION - 29 - sec(at(T.kapanis)), 1.3, 1.14)} lamp={lerp(f, 0, 20, 0.6, 0)} />;
};

const SHOTS: Shot[] = [
	{at: 0, node: <FirstShot />},
	{at: at(T.dusus), node: <Fall />},
	{at: at(T.isim), node: <NameCard title="HİPNİK" accent="SARSILMA" sub="hypnic jerk" />},
	{at: at(T.cogu), node: <ManySleepers />, fade: 5},
	{at: at(T.gevseme), node: <RelaxBody relax={(f) => lerp(f, 0, sec(3.4), 0, 1)} brain={(f) => lerp(f, sec(3.5), sec(5.4), 0, 1)} />, fade: 6},
	{at: at(T.alarm), node: <Alarm alarmAt={sec(T.dusmek - 0.11 - at(T.alarm))} fireAt={sec(T.kasilma - 0.07 - at(T.alarm))} />, fade: 6},
	{at: at(T.isteo), node: <BedJolt />},
	{
		at: at(T.neden),
		fade: 6,
		node: (
			<ListCard
				header="KESİN NEDENİ BİLİNMİYOR"
				sub="SIKLIĞI ARTIRABİLENLER"
				items={[
					{icon: <CoffeeIcon />, label: 'KAFEİN'},
					{icon: <StressIcon />, label: 'STRES'},
					{icon: <TiredEyeIcon />, label: 'UYKUSUZLUK'},
				]}
				at={[T.kafein, T.stres, T.uykusuzluk].map((t) => sec(t - at(T.neden)))}
			/>
		),
	},
	{at: at(T.yakalama), fade: 6, node: <Fall speed={(f) => interpolate(f, [0, sec(2.6)], [1, 0.04], clamp)} catchLight={(f) => lerp(f, sec(1.6), sec(3.0), 0, 1)} tilt={0.4} />},
	{at: at(T.kapanis), fade: 10, node: <EndBed />},
];

export const HypnicReel: React.FC = () => (
	<ShortReel
		dir="hypnic"
		shots={SHOTS}
		chunks={CHUNKS}
		duration={DURATION}
		sfx={[
			{at: T.sicrama - 0.02, src: 'jolt.wav', volume: 0.5},
			{at: T.dusus - 0.13, src: 'fall.wav', volume: 0.22},
			{at: T.isim - 0.05, src: 'hit.wav', volume: 0.3},
			{at: T.dusmek - 0.11, src: 'alarm.wav', volume: 0.18},
			{at: T.kasilma - 0.1, src: 'jolt.wav', volume: 0.45},
			{at: T.isteo + 0.46, src: 'jolt.wav', volume: 0.4},
			{at: T.kafein, src: 'pop.wav', volume: 0.22},
			{at: T.stres, src: 'pop.wav', volume: 0.22},
			{at: T.uykusuzluk, src: 'pop.wav', volume: 0.22},
			{at: T.yakalama - 0.11, src: 'fall.wav', volume: 0.14},
			{at: T.yakalama + 1.54, src: 'catch.wav', volume: 0.25},
		]}
	/>
);

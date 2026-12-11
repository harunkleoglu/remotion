import React from 'react';
import {AbsoluteFill} from 'remotion';
import {reelFrames, Shot, ShortReel} from '../Kit/ShortReel';
import {ClockShot, dayAt, EyeShot, fadeWin, MemoryWall, ramp, RoomShot, SmallLabel} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

// Alarmdan Önce Uyanmak. Senaryo: prompts/alarm-oncesi.md · Ses: public/alarm-oncesi/ · Sahne zamanları (T) senaryodaki {işaretlerden} üretilir.
export const DURATION = reelFrames(VO_END);
const LEAD = 0.06;
const at = (t: number) => t - LEAD;
/** "Sen uyurken bile" (words.json) */
const KAPANIS_EYE = 43.16;

// Yatak odası dünyası (1080×1920): baş ≈ (240, 1110), göğüs/yorgan ≈ (520, 1190), pencere ≈ (370, 775), saat ≈ (965, 1030)
const SHOTS: Shot[] = [
	{at: 0, node: <EyeShot t0={0} hook />},
	{at: at(T.alarm), node: <ClockShot t0={at(T.alarm)} />},
	{at: at(T.uyanik), node: <EyeShot t0={at(T.uyanik)} blinkAt={4.55} push={[1.06, 1.1]} />},
	// "Tesadüf mü?": geniş, yandan
	{at: at(T.tesaduf), fade: 8, node: <RoomShot t0={at(T.tesaduf)} keys={[[T.tesaduf, 1.12, 470, 1050], [T.sanki, 1.12, 560, 1050]]} />},
	// "Sanki içinde biri saati biliyormuş gibi": göğüs; tek bir kehribar nabız
	{at: at(T.sanki), node: <RoomShot t0={at(T.sanki)} keys={[[T.sanki, 1.9, 520, 1160], [T.ben, 2.1, 510, 1170]]} />},
	// "Ben de bunu yaşadığımda…": gece penceresi
	{at: at(T.ben), fade: 8, node: <RoomShot t0={at(T.ben)} keys={[[T.ben, 1.8, 380, 800], [T.deney, 1.9, 360, 800]]} />},
	// Araştırma: geniş, hızlandırılmış zaman (saat geri sarılır, sonra ileri akar)
	{
		at: at(T.deney),
		fade: 8,
		node: (
			<RoomShot t0={at(T.deney)} keys={[[T.deney, 1.0, 540, 960], [T.hormon, 1.04, 560, 980]]}>
				{(t) => <SmallLabel text="NATURE · 1999" top={300} opacity={fadeWin(t, T.deney + 1.0, T.hormon + 0.2)} />}
			</RoomShot>
		),
	},
	// Hormon: yorganın altında şafak doğar; ince etiket
	{
		at: at(T.hormon),
		node: (
			<RoomShot t0={at(T.hormon)} keys={[[T.hormon, 1.75, 540, 1170], [T.iceride, 1.95, 530, 1180]]}>
				{(t) => <SmallLabel text="ACTH" top={620} opacity={fadeWin(t, T.hormon + 1.4, T.iceride - 0.3) * 0.9} />}
			</RoomShot>
		),
	},
	// "Dışarısı hâlâ gece, içeride sabah": pencere + yatak birlikte, geri çekilme
	{at: at(T.iceride), fade: 8, node: <RoomShot t0={at(T.iceride)} keys={[[T.iceride, 1.45, 470, 1000], [T.sessiz, 1.08, 540, 1000]]} />},
	// "Sen uyurken…": yüz, ışık yüze tırmanıyor
	{at: at(T.sessiz), fade: 8, node: <RoomShot t0={at(T.sessiz)} keys={[[T.sessiz, 1.7, 560, 1170], [T.saat, 1.55, 420, 1140]]} />},
	// "Hep aynı saatte kalkıyorsan": günler değişir, saat hep 05:59
	{at: at(T.saat), fade: 6, node: <ClockShot t0={at(T.saat)} day={dayAt} push={[1.08, 1.0]} />},
	// Dürüst itiraf: hafıza duvarı
	{at: at(T.durust), fade: 10, node: <MemoryWall t0={at(T.durust)} />},
	// Kapanış: geniş plan, şafak yüze ulaşır; pencere hâlâ gece
	{at: at(T.kapanis), fade: 12, node: <RoomShot t0={at(T.kapanis)} keys={[[T.kapanis, 1.1, 520, 1020], [KAPANIS_EYE, 1.3, 420, 1080]]} />},
	// "Sen uyurken bile…": şafak gözlere ulaşır, göz kehribar ışıkta açılır
	{at: at(KAPANIS_EYE), fade: 10, node: <EyeShot t0={at(KAPANIS_EYE)} warm={1} open={(t) => ramp(t, KAPANIS_EYE + 0.5, KAPANIS_EYE + 1.5)} push={[1.12, 1.04]} />},
	// Etkileşim: göz makrosu, ilk kareye dönüş
	{at: at(T.yorum), fade: 12, node: <EyeShot t0={at(T.yorum)} push={[1.1, 1.0]} />},
];

export const AlarmdanOnceReel: React.FC = () => (
	<AbsoluteFill>
		<ShortReel dir="alarm-oncesi" shots={SHOTS} chunks={CHUNKS} duration={DURATION} engage={[T.yorum + 2.9, T.begen + 1.3, T.takip + 2.48]} engageTop={420} sfx={[{at: 0, src: 'fx.mp3', volume: 0.5}]} />
	</AbsoluteFill>
);

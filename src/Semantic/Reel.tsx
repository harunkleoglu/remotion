import React from 'react';
import {AbsoluteFill} from 'remotion';
import {reelFrames, Shot, ShortReel} from '../Kit/ShortReel';
import {BehindShot, HookShot, KitchenShot, NameOverlay, NotebookShot} from './Shots';
import {CHUNKS, T, VO_END} from './timing';

// Seslendirme: public/kelime/voiceover.mp3. Sahne zamanları (T) prompts/kelime-anlamsizlasma.md'deki {işaretlerden} üretilir.
export const DURATION = reelFrames(VO_END);
const LEAD = 0.06;
const at = (t: number) => t - LEAD;

// Kameralar: [mutlak sn, yakınlık, odak x, odak y] (dünya: 1080×1920, kelime ≈ (545, 820), iplik ortası ≈ (540, 1030), kaşık ≈ (560, 1220))
const SHOTS: Shot[] = [
	{at: 0, node: <HookShot />},
	// "Bir noktada… tuhaf bir şey oluyor": ipliğin üstünde yanal kayma
	{at: at(T.tuhaf), node: <KitchenShot t0={at(T.tuhaf)} keys={[[T.tuhaf, 2.3, 610, 960], [T.bos, 2.3, 520, 1080]]} />},
	// "Kelime hâlâ orada, ama içi boşalıyor": kelime + iplik, kopma
	{at: at(T.bos), fade: 5, node: <KitchenShot t0={at(T.bos)} keys={[[T.bos, 1.85, 548, 930], [T.sekil, 1.95, 548, 945]]} />},
	// "Sadece bir ses kalıyor geriye": harfler, makrodan geri çekilme
	{at: at(T.sekil), node: <KitchenShot t0={at(T.sekil)} keys={[[T.sekil, 2.7, 545, 820], [T.ben, 1.9, 545, 860]]} />},
	// "İlk fark ettiğimde ben de ürpermiştim": arkadan geniş plan
	{at: at(T.ben), fade: 10, node: <BehindShot t0={at(T.ben)} />},
	// "Meğer bir adı varmış: anlamsal doyum"
	{
		at: at(T.adi),
		fade: 10,
		node: (
			<KitchenShot t0={at(T.adi)} keys={[[T.adi, 1.0, 540, 980], [T.neden, 1.1, 545, 990]]}>
				<NameOverlay t0={at(T.adi)} />
			</KitchenShot>
		),
	},
	// Açıklama: aynı sinyal, her seferinde daha sönük
	{at: at(T.neden), node: <KitchenShot t0={at(T.neden)} keys={[[T.neden, 1.9, 575, 985], [T.degismeyen, 1.75, 555, 1010], [T.deney, 1.62, 550, 1010]]} />},
	// Deney: defter
	{at: at(T.deney), fade: 10, node: <NotebookShot t0={at(T.deney)} keys={[[T.deney, 1.2, 540, 900], [T.cogu, 1.32, 540, 1120]]} />},
	{at: at(T.cogu), node: <NotebookShot t0={at(T.cogu)} keys={[[T.cogu, 1.75, 500, 1330], [T.sessizlik, 1.95, 500, 1400]]} />},
	// Sessizlik: kamera durur, yalnız lamba salınır
	{at: at(T.sessizlik), fade: 14, node: <KitchenShot t0={at(T.sessizlik)} keys={[[0, 1.04, 540, 990]]} />},
	// Geri geliyor → kapanış: geniş plana ve ilk kareye dönüş
	{at: at(T.geri), node: <KitchenShot t0={at(T.geri)} keys={[[T.geri, 1.55, 550, 1000], [T.bozuk, 1.45, 550, 990], [T.yorum, 1.1, 540, 975], [VO_END + 0.9, 1.0, 540, 960]]} />},
];

export const KelimeReel: React.FC = () => (
	<AbsoluteFill>
		<ShortReel dir="kelime" shots={SHOTS} chunks={CHUNKS} duration={DURATION} engage={[T.yorum + 1.5, T.begen + 1.0, T.takip + 1.95]} engageTop={500} music="music.mp3" sfx={[{at: 0, src: 'fx.mp3', volume: 0.5}]} />
	</AbsoluteFill>
);
